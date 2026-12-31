/* ============================================================
   Entrada: usuarios del JSON público + cuentas locales.
   Esto es una puerta, no seguridad: en un sitio estático el archivo
   de usuarios se puede abrir y el JS se puede saltar.
   ============================================================ */
import { $, LS, verificaClave, nuevoRegistro, derivaClave, nuevaSal,
         guardaSesion, borraSesion, ITERACIONES } from './util.js';
import { app, K_LOCALES, cargarUsuarios, leerDatos, guardar,
         estadoCuenta, sumaFallo, limpiaFallos, MAX_INTENTOS } from './datos.js';
import { montaNav } from './vistas.js';
import { render } from './tablero.js';

let modo = 'entrar';
const ACT = ['bg-acento','text-nieve'], INACT = ['text-ceniza'];

export function setModo(m){
  modo = m;
  const e = $('#tabEntrar'), c = $('#tabCrear');
  e.classList.remove(...ACT, ...INACT); c.classList.remove(...ACT, ...INACT);
  (m === 'entrar' ? e : c).classList.add(...ACT);
  (m === 'entrar' ? c : e).classList.add(...INACT);
  $('#grupoClave2').hidden = m === 'entrar';
  $('#btnEnviar').textContent = m === 'entrar' ? 'Entrar' : 'Crear cuenta';
  $('#inClave').autocomplete = m === 'entrar' ? 'current-password' : 'new-password';
  $('#pieLogin').innerHTML = m === 'entrar'
    ? 'Prueba con <strong class="text-nieve">demo</strong> / <strong class="text-nieve">demo1234</strong>'
    : 'Se guarda solo en este navegador, no se sube a ningún lado.';
  avisar('');
}
function avisar(txt){
  const a = $('#avisoLogin');
  a.textContent = txt;
  a.classList.toggle('hidden', !txt);
}

export function entrar(u, nombre, admin){
  app.usuario = u;
  app.admin = !!admin;
  guardaSesion({usuario:u, nombre, admin: app.admin}, $('#inRecordar').checked);
  app.datos = leerDatos(u);
  guardar();
  $('#inClave').value = ''; $('#inClave2').value = '';
  $('#login').hidden = true;
  $('#app').hidden = false;
  $('#saludo').textContent = 'Hola, ' + (nombre || u);
  $('#rolAdmin').hidden = !app.admin;
  montaNav();
  render();
}

export function conectaLogin(){
  $('#tabEntrar').onclick = () => setModo('entrar');
  $('#tabCrear').onclick  = () => setModo('crear');
  $('#btnSalir').onclick = () => {
    borraSesion(); app.usuario = null; app.admin = false;
    $('#app').hidden = true; $('#login').hidden = false;
    setModo('entrar');
  };
  $('#btnGen').onclick = async () => {
    const u = $('#genUser').value.trim().toLowerCase(), p = $('#genPass').value;
    if (!u || !p) { $('#genOut').textContent = 'Llena usuario y contraseña.'; return; }
    $('#btnGen').textContent = '…';
    const sal = nuevaSal(), hash = await derivaClave(u, p, sal);
    $('#genOut').textContent = `"${u}": { "nombre": "${$('#genUser').value.trim()}", "sal": "${sal}", "iter": ${ITERACIONES}, "hash": "${hash}" }`;
    $('#btnGen').textContent = 'Generar';
  };
  $('#formLogin').addEventListener('submit', async ev => {
    ev.preventDefault();
    const u = $('#inUsuario').value.trim().toLowerCase(), c = $('#inClave').value;
    if (!u || !c) return avisar('Escribe usuario y contraseña.');
    const todos = await cargarUsuarios();

    const btn = $('#btnEnviar'), etiqueta = btn.textContent;
    btn.disabled = true; btn.textContent = 'Un momento…';   /* PBKDF2 tarda a propósito */
    try {
      if (modo === 'crear') {
        if (c !== $('#inClave2').value) return avisar('Las contraseñas no coinciden.');
        if (c.length < 6) return avisar('Usa al menos 6 caracteres.');
        if (todos[u]) return avisar('Ese usuario ya existe.');
        let locales = {};
        try { locales = JSON.parse(LS.get(K_LOCALES) || '{}'); } catch(err) {}
        locales[u] = await nuevoRegistro(u, c, {nombre: $('#inUsuario').value.trim()});
        LS.set(K_LOCALES, JSON.stringify(locales));
        await ofreceGuardar(u, c, locales[u].nombre);
        return entrar(u, locales[u].nombre);
      }
      const reg = todos[u];
      /* el bloqueo se revisa antes de la contraseña: una cuenta cerrada
         no se abre ni con la correcta */
      if (reg && estadoCuenta(u).bloqueada)
        return avisar('Cuenta bloqueada por intentos fallidos. Sólo un administrador puede reabrirla.');
      if (!await verificaClave(u, c, reg)) {
        /* sólo se cuentan los fallos de cuentas que existen, para no
           llenar el registro con usuarios mal escritos */
        if (!reg) return avisar('Usuario o contraseña incorrectos.');
        const e = sumaFallo(u);
        const quedan = MAX_INTENTOS - e.fallos;
        return avisar(e.bloqueada
          ? `Cuenta bloqueada tras ${MAX_INTENTOS} intentos. Sólo un administrador puede reabrirla.`
          : `Usuario o contraseña incorrectos. ${quedan === 1 ? 'Queda 1 intento' : 'Quedan ' + quedan + ' intentos'} antes de bloquear la cuenta.`);
      }
      limpiaFallos(u);
      /* una cuenta local con el formato viejo se actualiza al entrar */
      if (!reg.sal) await actualizaFormato(u, c);
      await ofreceGuardar(u, c, reg.nombre || u);
      entrar(u, reg.nombre || u, reg.admin);
    } finally {
      btn.disabled = false; btn.textContent = etiqueta;
    }
  });
  setModo('entrar');
}


/* Pasa una cuenta de este navegador del hash viejo al nuevo, sin que
   el usuario tenga que hacer nada. Las del archivo no se tocan: viven
   en el repositorio y las actualiza quien lo edite. */
async function actualizaFormato(u, clave){
  try {
    const locales = JSON.parse(LS.get(K_LOCALES) || '{}');
    if (!locales[u] || locales[u].sal) return;
    locales[u] = await nuevoRegistro(u, clave, {nombre: locales[u].nombre});
    LS.set(K_LOCALES, JSON.stringify(locales));
  } catch(e) {}
}

/* Le ofrece la contraseña al gestor del navegador. Sólo existe en
   algunos (Chrome) y sólo en https; donde no, el formulario ya trae
   los autocomplete correctos y el navegador decide por su cuenta. */
async function ofreceGuardar(usuario, clave, nombre){
  try {
    if (!window.PasswordCredential || !navigator.credentials) return;
    await navigator.credentials.store(new PasswordCredential({id: usuario, password: clave, name: nombre}));
  } catch(e) {}
}
