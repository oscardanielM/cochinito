/* ============================================================
   Modelo y persistencia.

   El dinero vive en dos bolsas y nunca en las dos a la vez:
     metas activas : lo que sigues juntando. Se retira meta por meta.
     bóveda        : lo que liberó una meta cumplida. De aquí sí se retira.
   Una meta cumplida se bloquea, deja medalla y manda su saldo a la
   bóveda; por eso deja de contar en "en metas", o el mismo dinero
   aparecería dos veces.
   ============================================================ */
import { LS, uid } from './util.js';

export const K_LOCALES = 'cochinito:locales';
export const K_DATOS = u => 'cochinito:datos:' + u;
export const K_CODIGOS = 'cochinito:codigos';   // código -> {dueno, metaId}
export const K_BAJAS = 'cochinito:bajas';       // cuentas del archivo dadas de baja aquí
export const K_INTENTOS = 'cochinito:intentos'; // fallos de contraseña y bloqueos

const USUARIOS_SEMILLA = {
  admin:    {nombre:'Admin', admin:true, iter:210000, sal:'5c9dd50146e2e05af43fd32c78f4051a',
             hash:'6c6c5907805b13d5f8e533924762bd78a5301811c706d4a3b1ca3614248a6cf5'},
  demo:     {nombre:'Demo', iter:210000, sal:'348b67fc6ba9a82cf4ee5564e8612657',
             hash:'2c40fa9372429cef8e6932fc5dffa73b0d3ca79d593cbd470560c42cedb6c204'},
  invitado: {nombre:'Invitado', iter:210000, sal:'7ca21bb5a153d4e23f194350582d278c',
             hash:'5510eb8c75fd6543751a1bb80f32be25e8bbb87fe73637fc365f1e0e6e24b0cc'}
};

/* estado compartido: un solo objeto para no pasarlo por todos lados */
export const app = { usuario: null, admin: false, datos: vacio() };

export function vacio(){ return {version:3, metas:[], boveda:{movimientos:[]}, unidas:[]}; }

/* ---------- código de meta ----------
   Diez dígitos para compartir una meta. El registro vive a nivel de
   navegador, no de cuenta, porque lo consultan otras cuentas.          */
export function nuevoCodigo(){
  const n = new Uint32Array(2);
  crypto.getRandomValues(n);
  return String(n[0] % 100000).padStart(5,'0') + String(n[1] % 100000).padStart(5,'0');
}
export const formateaCodigo = c => String(c || '').replace(/(\d{5})(\d{5})/, '$1-$2');

const leeRegistro = () => { try { return JSON.parse(LS.get(K_CODIGOS) || '{}'); } catch(e) { return {}; } };
export function registra(codigo, dueno, metaId){
  const r = leeRegistro();
  r[codigo] = {dueno, metaId};
  LS.set(K_CODIGOS, JSON.stringify(r));
}
export const resuelve = codigo => leeRegistro()[String(codigo).replace(/\D/g,'')] || null;

/* Una meta de otra cuenta del mismo navegador. Devuelve la meta y una
   función para guardar los cambios en el almacén de su dueño.          */
export function metaAjena(ref){
  try {
    const d = JSON.parse(LS.get(K_DATOS(ref.dueno)) || 'null');
    const m = d && Array.isArray(d.metas) && d.metas.find(x => x.id === ref.metaId);
    if (!m) return null;
    return {meta:m, datos:d, dueno:ref.dueno, guarda: () => LS.set(K_DATOS(ref.dueno), JSON.stringify(d))};
  } catch(e) { return null; }
}
export const metasUnidas = () => (app.datos.unidas || [])
  .map(ref => { const r = metaAjena(ref); return r && {...r, ref}; })
  .filter(Boolean);

/* Quién puso cuánto en una meta. Los retiros se restan a quien los hizo. */
export function aportaciones(m){
  const por = new Map();
  for (const v of m.movimientos) {
    const quien = v.autor || m.dueno || '—';
    por.set(quien, (por.get(quien) || 0) + (v.tipo === 'retiro' ? -v.monto : v.monto));
  }
  return [...por].map(([quien, monto]) => ({quien, monto})).sort((a,b) => b.monto - a.monto);
}

export const saldo  = m => m.movimientos.reduce((a,v) => a + (v.tipo === 'retiro' ? -v.monto : v.monto), 0);
export const avance = m => m.objetivo > 0 ? saldo(m) / m.objetivo : 0;

export const activas    = () => app.datos.metas.filter(m => m.estado !== 'cumplida');
export const cumplidas  = () => app.datos.metas.filter(m => m.estado === 'cumplida')
                                  .sort((a,b) => new Date(b.completada) - new Date(a.completada));
export const enMetas    = () => activas().reduce((a,m) => a + saldo(m), 0);
export const boveda     = () => app.datos.boveda.movimientos.reduce((a,v) => a + (v.tipo === 'retiro' ? -v.monto : v.monto), 0);
export const patrimonio = () => enMetas() + boveda();

/* idempotente: una meta sólo libera una vez, aunque migres o restaures */
export function liberaAlaBoveda(d, m){
  if (d.boveda.movimientos.some(v => v.origen === m.id)) return;
  d.boveda.movimientos.push({
    id: uid('b_'), tipo:'ingreso', monto: saldo(m), origen: m.id,
    nota: 'Meta cumplida: ' + m.nombre, fecha: m.completada
  });
}

export function migra(d, dueno){
  if (!d || !Array.isArray(d.metas)) return vacio();
  d.version = 3;
  d.boveda = d.boveda && Array.isArray(d.boveda.movimientos) ? d.boveda : {movimientos:[]};
  d.unidas = Array.isArray(d.unidas) ? d.unidas : [];
  d.metas.forEach(m => {
    /* las metas de antes no tenían código ni autor en sus movimientos */
    if (!m.codigo) m.codigo = nuevoCodigo();
    if (!m.dueno && dueno) m.dueno = dueno;
    m.movimientos.forEach(v => { if (!v.autor) v.autor = m.dueno || dueno || '—'; });
    if (dueno) registra(m.codigo, dueno, m.id);
    if (!m.estado) m.estado = avance(m) >= 1 ? 'cumplida' : 'activa';
    if (m.estado === 'cumplida') {
      if (!m.completada) {
        const u = m.movimientos[m.movimientos.length - 1];
        m.completada = u ? u.fecha : (m.creada || new Date().toISOString());
      }
      liberaAlaBoveda(d, m);
    }
  });
  return d;
}

export function leerDatos(u){
  try { return migra(JSON.parse(LS.get(K_DATOS(u)) || 'null'), u); } catch(e) {}
  return vacio();
}
export const guardar = () => LS.set(K_DATOS(app.usuario), JSON.stringify(app.datos));

/* deja la cuenta como recién creada: metas, bóveda y medallas */
export function limpiaTodo(){
  app.datos = vacio();
  guardar();
}

export function cumple(m){
  m.estado = 'cumplida';
  m.completada = new Date().toISOString();
  liberaAlaBoveda(app.datos, m);
  guardar();
}

export async function cargarUsuarios(){
  let remotos = {};
  try {
    const r = await fetch('./datos/usuarios.json?v=1', {cache:'no-store'});
    if (r.ok) { const j = await r.json(); remotos = j.usuarios || j || {}; }
  } catch(e) {}
  const base = Object.keys(remotos).length ? remotos : USUARIOS_SEMILLA;
  let locales = {};
  try { locales = JSON.parse(LS.get(K_LOCALES) || '{}'); } catch(e) {}
  const todos = {...base, ...locales};
  for (const u of bajas()) delete todos[u];   // dadas de baja: no entran
  return todos;
}

export function bajas(){
  try { const b = JSON.parse(LS.get(K_BAJAS) || '[]'); return Array.isArray(b) ? b : []; }
  catch(e) { return []; }
}

/* movimientos de metas y bóveda juntos, como los ve el usuario */
export function historial(){
  const dm = app.datos.metas.flatMap(m => m.movimientos.map(v => ({...v, meta:m, t:+new Date(v.fecha)})));
  const db = app.datos.boveda.movimientos.map(v => ({...v, t:+new Date(v.fecha)}));
  return [...dm, ...db];
}
/* flujo de dinero real: los ingresos a la bóveda son traspasos internos
   y no suman, o contaríamos dos veces lo que ya aportó la meta */
export function flujo(){
  const dm = app.datos.metas.flatMap(m => m.movimientos.map(v =>
    ({t:+new Date(v.fecha), neto: v.tipo === 'retiro' ? -v.monto : v.monto, salida: v.tipo === 'retiro' ? v.monto : 0})));
  const db = app.datos.boveda.movimientos.filter(v => v.tipo === 'retiro')
    .map(v => ({t:+new Date(v.fecha), neto:-v.monto, salida:v.monto}));
  return [...dm, ...db].sort((a,b) => a.t - b.t);
}


/* ============================================================
   Administración de cuentas.

   Ojo con el alcance: el rol sale de un JSON público y el código
   corre en el navegador de cada quien, así que esto ordena el
   trabajo, no protege nada. Para una barrera de verdad hace falta
   que un servidor decida quién puede qué.
   ============================================================ */

/* Las cuentas del archivo no se pueden borrar desde aquí: viven en
   datos/usuarios.json, que es parte del repositorio. */
export async function listaUsuarios(){
  let delArchivo = {};
  try {
    const r = await fetch('./datos/usuarios.json?v=1', {cache:'no-store'});
    if (r.ok) { const j = await r.json(); delArchivo = j.usuarios || {}; }
  } catch(e) {}
  if (!Object.keys(delArchivo).length) delArchivo = USUARIOS_SEMILLA;
  let locales = {};
  try { locales = JSON.parse(LS.get(K_LOCALES) || '{}'); } catch(e) {}

  const fuera = bajas();
  const unir = (reg, origen) => Object.entries(reg).map(([usuario, d]) => ({
    usuario, nombre: d.nombre || usuario, admin: !!d.admin, origen,
    baja: fuera.includes(usuario), ...estadoCuenta(usuario), ...resumenDe(usuario)
  }));
  return [...unir(delArchivo, 'archivo'), ...unir(locales, 'navegador')]
    .sort((a,b) => Number(b.admin) - Number(a.admin) || a.usuario.localeCompare(b.usuario));
}

export function resumenDe(u){
  let d = null;
  try { d = JSON.parse(LS.get(K_DATOS(u)) || 'null'); } catch(e) {}
  if (!d || !Array.isArray(d.metas)) return {metas:0, medallas:0, ahorro:0, ultimo:null, sinDatos:true};
  const suma = m => m.movimientos.reduce((a,v) => a + (v.tipo === 'retiro' ? -v.monto : v.monto), 0);
  const cum = d.metas.filter(m => m.estado === 'cumplida');
  const act = d.metas.filter(m => m.estado !== 'cumplida');
  const bov = (d.boveda && d.boveda.movimientos || [])
    .reduce((a,v) => a + (v.tipo === 'retiro' ? -v.monto : v.monto), 0);
  const fechas = d.metas.flatMap(m => m.movimientos.map(v => +new Date(v.fecha)));
  return {
    metas: act.length, medallas: cum.length,
    ahorro: act.reduce((a,m) => a + suma(m), 0) + bov,
    ultimo: fechas.length ? new Date(Math.max(...fechas)).toISOString() : null,
    sinDatos: false
  };
}

/* Borra los ahorros de una cuenta, sin tocar la cuenta misma. */
export function borraDatosDe(u){
  LS.del(K_DATOS(u));
  const r = (() => { try { return JSON.parse(LS.get(K_CODIGOS) || '{}'); } catch(e) { return {}; } })();
  for (const c of Object.keys(r)) if (r[c].dueno === u) delete r[c];
  LS.set(K_CODIGOS, JSON.stringify(r));
}

/* Una cuenta del archivo no se puede borrar desde aquí —vive en el
   repositorio—, pero sí darse de baja: deja de poder entrar y
   desaparece de la lista. Para quitarla de verdad hay que editar
   datos/usuarios.json, y para eso está jsonSinUsuario().           */
export function daDeBaja(u){
  const b = bajas();
  if (!b.includes(u)) b.push(u);
  LS.set(K_BAJAS, JSON.stringify(b));
  borraDatosDe(u);
}
export function reactiva(u){
  LS.set(K_BAJAS, JSON.stringify(bajas().filter(x => x !== u)));
}

/* El contenido de datos/usuarios.json sin esa cuenta, listo para pegar. */
export async function jsonSinUsuario(u){
  let j = null;
  try {
    const r = await fetch('./datos/usuarios.json?v=1', {cache:'no-store'});
    if (r.ok) j = await r.json();
  } catch(e) {}
  if (!j || !j.usuarios) j = {usuarios: {...USUARIOS_SEMILLA}};
  delete j.usuarios[u];
  return JSON.stringify(j, null, 2);
}

/* Borra una cuenta creada en este navegador, con todo y ahorros. */
export function borraUsuario(u){
  let locales = {};
  try { locales = JSON.parse(LS.get(K_LOCALES) || '{}'); } catch(e) {}
  delete locales[u];
  LS.set(K_LOCALES, JSON.stringify(locales));
  borraDatosDe(u);
}


/* ============================================================
   Bloqueo por intentos fallidos.

   Tres fallos y la cuenta se bloquea; sólo un administrador la
   reabre. Como todo aquí, vive en localStorage: quien sepa abrir
   las herramientas del navegador puede borrar la llave y quitarse
   el bloqueo. Sirve contra el que prueba contraseñas a mano, no
   contra alguien decidido. Eso también lo arregla el backend.
   ============================================================ */
export const MAX_INTENTOS = 3;

function registroIntentos(){
  try { const r = JSON.parse(LS.get(K_INTENTOS) || '{}'); return r && typeof r === 'object' ? r : {}; }
  catch(e) { return {}; }
}
const guardaIntentos = r => LS.set(K_INTENTOS, JSON.stringify(r));

export const estadoCuenta = u => registroIntentos()[u] || {fallos:0, bloqueada:false, desde:null};

/* Devuelve el estado ya actualizado, para poder avisar cuántos quedan. */
export function sumaFallo(u){
  const r = registroIntentos();
  const e = r[u] || {fallos:0, bloqueada:false, desde:null};
  e.fallos++;
  if (e.fallos >= MAX_INTENTOS) { e.bloqueada = true; e.desde = e.desde || new Date().toISOString(); }
  r[u] = e;
  guardaIntentos(r);
  return e;
}
export function limpiaFallos(u){
  const r = registroIntentos();
  delete r[u];
  guardaIntentos(r);
}
export const desbloquea = limpiaFallos;
