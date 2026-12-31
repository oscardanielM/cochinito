/* ============================================================
   Pintado de las vistas.
   ============================================================ */
import { $, esc, pl, uid, dinero, fecha, fechaHora } from './util.js';
import { app, saldo, avance, activas, cumplidas, enMetas, boveda, patrimonio,
         historial, flujo, guardar, metasUnidas, aportaciones, formateaCodigo,
         listaUsuarios, borraUsuario, borraDatosDe, daDeBaja, reactiva, jsonSinUsuario,
         desbloquea, MAX_INTENTOS } from './datos.js';
import { ponNivel } from './alcancia.js';
import { icono, montaAnimados } from './iconos.js';
import { graf, RANGOS, dibujaGrafica } from './grafica.js';
import { abrirMeta, abrirDetalle, abrirCompartida } from './modales.js';

const CAMPO = 'w-full rounded-xl border-2 border-humo bg-humo px-3.5 py-2.5 text-nieve outline-none transition placeholder:text-ceniza/60 focus:border-acento';
const ETIQ  = 'mb-1.5 block text-xs font-bold uppercase tracking-wider text-ceniza';

function anillo(p, color){
  const c = 2 * Math.PI * 29;
  return `<svg viewBox="0 0 64 64" class="absolute inset-0 -rotate-90">
    <circle cx="32" cy="32" r="29" fill="none" stroke="#1B3346" stroke-width="4"/>
    <circle cx="32" cy="32" r="29" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.min(1, p))}"/></svg>`;
}

function filaMovimiento(v){
  const esMeta = !!v.meta, salida = v.tipo === 'retiro';
  const ico = esMeta ? icono(v.meta) : (salida ? '🏦' : '🏅');
  const titulo = esMeta ? v.meta.nombre + (v.nota ? ' · ' + v.nota : '')
                        : (salida ? 'Retiro de la bóveda' : v.nota || 'Meta cumplida');
  return `<div class="flex items-center gap-3 rounded-2xl px-2 py-2.5 transition hover:bg-humo/60">
    <span class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-acento/15 text-lg ring-1 ring-acento/30">${ico}</span>
    <span class="min-w-0 flex-1">
      <span class="block truncate text-sm font-bold">${esc(titulo)}</span>
      <span class="block text-xs text-ceniza">${fechaHora(v.fecha)}</span></span>
    <span class="text-sm font-extrabold ${salida ? 'text-ceniza' : 'text-verde'}">${salida ? '−' : '+'}${esc(dinero(v.monto))}</span>
  </div>`;
}

const tarjetaMeta = m => {
  const p = avance(m), pausa = m.estado === 'pausada';
  return `<button data-id="${m.id}" class="rounded-[1.5rem] bg-carbon p-5 text-left transition hover:bg-humo/50 active:scale-[.98] ${pausa ? 'opacity-60' : ''}">
    <span class="flex items-center gap-3">
      <span class="relative grid h-14 w-14 shrink-0 place-items-center">
        ${anillo(p, m.color)}
        <span class="grid h-11 w-11 place-items-center rounded-full bg-humo text-lg">${icono(m)}</span></span>
      <span class="min-w-0 flex-1">
        <span class="block truncate font-extrabold">${esc(m.nombre)}</span>
        <span class="block text-xs text-ceniza">${pausa ? 'En pausa' : Math.round(p*100) + '% de ' + dinero(m.objetivo)}</span></span>
      ${pausa ? '<span class="text-sm">⏸</span>' : ''}
    </span>
    <span class="mt-4 block text-2xl font-extrabold">${esc(dinero(saldo(m)))}</span>
    <span class="mt-3 block h-1.5 overflow-hidden rounded-full bg-humo">
      <span class="block h-full rounded-full" style="width:${Math.min(100,p*100)}%;background:${m.color}"></span></span>
    <span class="mt-2 flex items-center justify-between gap-2 text-[11px] text-ceniza">
      <span class="font-mono tracking-wider">${formateaCodigo(m.codigo)}</span>
      ${m.fechaLimite ? `<span>Para el ${fecha(m.fechaLimite + 'T12:00:00')}</span>` : ''}</span>
  </button>`;
};

export function render(){
  const metas = activas(), medallas = cumplidas();
  const total = patrimonio(), objetivo = metas.reduce((a,m) => a + m.objetivo, 0);
  const global = objetivo > 0 ? enMetas() / objetivo : 0;
  const pausadas = metas.filter(m => m.estado === 'pausada').length;
  const orden = [...metas].sort((a,b) => (a.estado === 'pausada') - (b.estado === 'pausada') || avance(b) - avance(a));
  const todos = historial().sort((a,b) => b.t - a.t);

  /* ---------- Inicio ---------- */
  $('#heroTotal').textContent = dinero(total);
  $('#heroSub').textContent = metas.length || medallas.length
    ? `En metas ${dinero(enMetas())} · Bóveda ${dinero(boveda())}`
    : 'Crea tu primera meta';
  $('#heroBarra').style.width = Math.min(100, global*100) + '%';
  ponNivel($('#pigHero'), 'hero', global);
  $('#statMetas').textContent = dinero(enMetas());
  $('#statBoveda').textContent = dinero(boveda());
  $('#btnRetirarBoveda').textContent = boveda() > 0 ? 'Retirar →' : 'Sin fondos aún';

  $('#filaMetas').innerHTML = `
    <button id="btnNueva2" class="flex w-16 shrink-0 flex-col items-center gap-2">
      <span class="grid h-16 w-16 place-items-center rounded-full bg-acento text-2xl font-bold text-[#04121A] transition active:scale-95">+</span>
      <span class="text-[11px] font-bold">Nueva</span></button>` + orden.map(m => {
    const pausa = m.estado === 'pausada';
    return `<button data-id="${m.id}" class="flex w-16 shrink-0 flex-col items-center gap-2 ${pausa ? 'opacity-50' : ''}">
      <span class="relative grid h-16 w-16 place-items-center">
        ${anillo(avance(m), m.color)}
        <span class="grid h-[52px] w-[52px] place-items-center rounded-full bg-humo text-xl">${icono(m)}</span>
        ${pausa ? '<span class="absolute -right-0.5 -top-0.5 grid h-5 w-5 place-items-center rounded-full bg-noche text-[9px] ring-1 ring-ceniza/40">⏸</span>' : ''}
      </span>
      <span class="w-full truncate text-center text-[11px] font-bold">${esc(m.nombre)}</span></button>`;
  }).join('');
  $('#btnNueva2').onclick = () => abrirMeta();

  $('#listaMov').innerHTML = todos.length ? todos.slice(0,5).map(filaMovimiento).join('')
    : `<p class="rounded-2xl border-2 border-dashed border-humo px-4 py-8 text-center text-sm text-ceniza">Todavía no registras nada.</p>`;

  $('#darkRotulo').textContent = graf.vista === 'retiros' ? 'Retirado en total' : 'Ahorro acumulado';
  $('#darkTotal').textContent = dinero(graf.vista === 'retiros'
    ? flujo().reduce((a,v) => a + v.salida, 0) : total);
  $('#periodos').innerHTML = Object.entries(RANGOS).map(([k,v]) =>
    `<button data-r="${k}" class="rounded-full px-4 py-1.5 transition ${k===graf.rango ? 'bg-acento text-nieve' : 'bg-humo text-ceniza'}">${v}</button>`).join('');
  $('#periodos').querySelectorAll('[data-r]').forEach(b => b.onclick = () => { graf.rango = b.dataset.r; graf.marca = -1; render(); });
  dibujaGrafica();

  /* ---------- Metas ---------- */
  $('#subMetas').textContent = metas.length
    ? `${pl(metas.length,'meta activa','metas activas')}${pausadas ? ` · ${pausadas} en pausa` : ''}`
    : 'Sin metas activas';
  $('#btnPausarTodas').textContent = metas.length && pausadas === metas.length ? 'Reanudar todas' : 'Pausar todas';
  $('#btnPausarTodas').hidden = !metas.length;
  $('#rejillaMetas').innerHTML = metas.length ? orden.map(tarjetaMeta).join('')
    : `<button id="btnVacio" class="rounded-[1.5rem] border-2 border-dashed border-humo px-6 py-12 text-center text-sm text-ceniza transition hover:border-acento hover:text-nieve">
         Todavía no tienes metas.<br><span class="font-bold text-acento">Crea la primera →</span></button>`;
  if ($('#btnVacio')) $('#btnVacio').onclick = () => abrirMeta();

  const unidas = metasUnidas();
  $('#bloqueUnidas').hidden = !unidas.length;
  $('#rejillaUnidas').innerHTML = unidas.map(({meta:m}) => {
    const p = avance(m), mio = aportaciones(m).find(a => a.quien === app.usuario);
    return `<button data-unida="${m.id}" class="rounded-[1.5rem] border border-linea bg-carbon p-5 text-left transition hover:bg-humo/50 active:scale-[.98]">
      <span class="flex items-center gap-3">
        <span class="relative grid h-14 w-14 shrink-0 place-items-center">
          ${anillo(p, m.color)}
          <span class="grid h-11 w-11 place-items-center rounded-full bg-humo text-lg">${icono(m)}</span></span>
        <span class="min-w-0 flex-1">
          <span class="block truncate font-extrabold">${esc(m.nombre)}</span>
          <span class="block text-xs text-ceniza">de ${esc(m.dueno)} · ${Math.round(p*100)}%</span></span>
        ${m.estado === 'cumplida' ? '<span class="text-sm">🏅</span>' : ''}
      </span>
      <span class="mt-4 block text-2xl font-extrabold">${esc(dinero(saldo(m)))}</span>
      <span class="mt-3 block h-1.5 overflow-hidden rounded-full bg-humo">
        <span class="block h-full rounded-full" style="width:${Math.min(100,p*100)}%;background:${m.color}"></span></span>
      <span class="mt-2 block text-[11px] text-ceniza">${mio ? 'Has aportado ' + esc(dinero(mio.monto)) : 'Aún no aportas nada'}</span>
    </button>`;
  }).join('');
  $('#rejillaUnidas').querySelectorAll('[data-unida]').forEach(b => b.onclick = () => abrirCompartida(b.dataset.unida));

  /* ---------- Bóveda ---------- */
  const disp = boveda();
  $('#bovTotal').textContent = dinero(disp);
  $('#bovCaja').innerHTML = disp > 0 ? `
    <h2 class="mb-3 text-sm font-extrabold uppercase tracking-wider text-ceniza">Retirar</h2>
    <div class="flex flex-col gap-3 sm:flex-row">
      <div class="min-w-0 flex-1"><label for="bMonto" class="${ETIQ}">Monto</label>
        <input id="bMonto" type="number" min="0" step="any" class="${CAMPO}" placeholder="0.00"></div>
      <div class="min-w-0 flex-1"><label for="bNota" class="${ETIQ}">Nota (opcional)</label>
        <input id="bNota" class="${CAMPO}" placeholder="pago del viaje"></div>
    </div>
    <div class="mt-3 flex gap-2.5">
      <button id="bRetirar" class="flex-1 rounded-2xl bg-acento py-3 font-extrabold text-[#04121A] transition active:scale-[.985]">Retirar</button>
      <button id="bTodo" class="w-28 rounded-2xl border-2 border-humo py-3 font-extrabold transition hover:border-acento">Todo</button>
    </div>
    <p id="bAviso" class="mt-3 hidden rounded-xl border-l-4 border-acento bg-acento/15 px-3 py-2 text-sm font-semibold"></p>`
    : `<p class="text-center text-sm text-ceniza">Todavía no hay nada aquí. Cumple una meta y su dinero aparecerá en la bóveda.</p>`;
  if (disp > 0) {
    $('#bTodo').onclick = () => { $('#bMonto').value = disp; };
    $('#bRetirar').onclick = () => {
      const monto = parseFloat($('#bMonto').value), av = $('#bAviso');
      if (!(monto > 0)) return $('#bMonto').focus();
      if (monto > disp) { av.textContent = 'No puedes retirar más de lo que hay en la bóveda.'; av.classList.remove('hidden'); return; }
      app.datos.boveda.movimientos.push({id:uid('b_'), tipo:'retiro', monto, autor:app.usuario,
        nota:$('#bNota').value.trim() || 'Retiro', fecha:new Date().toISOString()});
      guardar(); render();
    };
  }
  /* de dónde salió el dinero de la bóveda, persona por persona */
  const porPersona = new Map();
  for (const m of medallas)
    for (const a of aportaciones(m)) porPersona.set(a.quien, (porPersona.get(a.quien) || 0) + a.monto);
  const gente = [...porPersona].map(([quien, monto]) => ({quien, monto})).sort((a,b) => b.monto - a.monto);
  const sumaG = gente.reduce((a,p) => a + p.monto, 0) || 1;
  $('#bovAportes').innerHTML = gente.length ? `
    <h2 class="mb-1 text-sm font-extrabold uppercase tracking-wider text-ceniza">Aportaciones</h2>
    <p class="mb-4 text-xs text-ceniza">Quién puso el dinero que hoy está en la bóveda.</p>
    ${gente.map(p => `<div class="py-2">
      <div class="flex items-center gap-3">
        <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-humo text-xs font-extrabold uppercase">${esc(p.quien.slice(0,2))}</span>
        <span class="min-w-0 flex-1 truncate text-sm font-bold">${esc(p.quien)}${p.quien === app.usuario ? ' <span class="text-[10px] font-bold text-ceniza">· tú</span>' : ''}</span>
        <span class="text-sm font-extrabold text-verde">${esc(dinero(p.monto))}</span></div>
      <div class="mt-1.5 ml-12 h-1 overflow-hidden rounded-full bg-humo">
        <div class="h-full rounded-full bg-verde" style="width:${Math.max(4, p.monto / sumaG * 100)}%"></div></div>
    </div>`).join('')}`
    : `<h2 class="mb-1 text-sm font-extrabold uppercase tracking-wider text-ceniza">Aportaciones</h2>
       <p class="text-sm text-ceniza">Cuando se cumpla una meta aparecerá aquí quién puso cuánto.</p>`;

  const movB = [...app.datos.boveda.movimientos].sort((a,b) => new Date(b.fecha) - new Date(a.fecha));
  $('#bovLista').innerHTML = movB.length ? movB.map(v => `
    <div class="flex items-center gap-3 border-b border-white/5 py-2.5 last:border-0">
      <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-acento/15 text-base ring-1 ring-acento/30">${v.tipo === 'retiro' ? '🏦' : '🏅'}</span>
      <span class="min-w-0 flex-1">
        <span class="block truncate text-sm font-bold">${esc(v.nota || (v.tipo === 'retiro' ? 'Retiro' : 'Ingreso'))}</span>
        <span class="block text-xs text-ceniza">${fechaHora(v.fecha)}</span></span>
      <span class="text-sm font-extrabold ${v.tipo === 'retiro' ? 'text-ceniza' : 'text-verde'}">${v.tipo === 'retiro' ? '−' : '+'}${esc(dinero(v.monto))}</span>
    </div>`).join('') : '<p class="text-sm text-ceniza">Sin movimientos todavía.</p>';

  /* ---------- Medallas ---------- */
  $('#subMedallas').textContent = medallas.length
    ? pl(medallas.length, 'medalla ganada', 'medallas ganadas') : 'Aún no tienes medallas';
  $('#medallas').innerHTML = medallas.length ? medallas.map(m => `
    <button data-med="${m.id}" class="rounded-[1.5rem] bg-gradient-to-br from-ambar to-[#C27C0E] p-5 text-left text-[#2A1C02] transition active:scale-[.97]">
      <span class="flex items-center justify-between">
        <span class="grid h-11 w-11 place-items-center rounded-full bg-black/15 text-lg">${icono(m)}</span>
        <span class="text-2xl">🏅</span></span>
      <span class="mt-4 block truncate text-xs font-bold text-black/60">${esc(m.nombre)}</span>
      <span class="block text-2xl font-extrabold">${esc(dinero(saldo(m)))}</span>
      <span class="mt-1 block text-[11px] text-black/55">Cumplida el ${fecha(m.completada)}</span></button>`).join('')
    : `<p class="rounded-[1.5rem] border-2 border-dashed border-humo px-6 py-12 text-center text-sm text-ceniza sm:col-span-2 xl:col-span-3">Cumple una meta y aquí aparece su medalla.</p>`;
  $('#medallas').querySelectorAll('[data-med]').forEach(b => b.onclick = () => abrirDetalle(b.dataset.med));

  /* ---------- Movimientos ---------- */
  $('#subMov').textContent = todos.length ? pl(todos.length, 'movimiento', 'movimientos') : 'Sin movimientos';
  $('#listaTodo').innerHTML = todos.length ? todos.map(filaMovimiento).join('')
    : '<p class="py-6 text-center text-sm text-ceniza">Todavía no registras nada.</p>';

  /* ---------- menú lateral: acceso directo a cada meta ---------- */
  $('#navMetas').innerHTML = orden.length ? orden.map(m => `
    <button data-id="${m.id}" class="flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition hover:bg-humo ${m.estado === 'pausada' ? 'opacity-55' : ''}">
      <span class="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-humo text-[13px]"
            style="box-shadow:0 0 0 1.5px ${m.color}">${icono(m)}</span>
      <span class="lateral-txt min-w-0 flex-1 truncate text-xs font-bold">${esc(m.nombre)}</span>
      <span class="lateral-txt shrink-0 text-[10px] font-bold text-ceniza">${Math.round(avance(m)*100)}%</span>
    </button>`).join('')
    : '<p class="lateral-txt px-2 py-1 text-[11px] leading-snug text-ceniza">Todavía no tienes metas.</p>';

  /* la cajita de abajo dice qué sigue, no sólo saluda */
  const cerca = orden.filter(m => m.estado !== 'pausada').sort((a,b) => avance(b) - avance(a))[0];
  if (cerca) {
    $('#ctaTitulo').textContent = 'Ya casi: ' + cerca.nombre;
    $('#ctaTexto').textContent = `Te faltan ${dinero(Math.max(0, cerca.objetivo - saldo(cerca)))} para cumplirla.`;
  } else if (medallas.length) {
    $('#ctaTitulo').textContent = '¡Bien hecho!';
    $('#ctaTexto').textContent = `${pl(medallas.length,'medalla ganada','medallas ganadas')}. Abre otra meta cuando quieras.`;
  } else {
    $('#ctaTitulo').textContent = '¡Vamos!';
    $('#ctaTexto').textContent = 'Crea tu primera meta y empieza a llenar el cochinito.';
  }

  document.querySelectorAll('[data-id]').forEach(b => b.onclick = () => abrirDetalle(b.dataset.id));
  montaAnimados();
  if (app.admin) pintaUsuarios();
}

/* ============================================================
   Vista de administración de cuentas.
   ============================================================ */
async function pintaUsuarios(){
  const lista = await listaUsuarios();
  const caja = $('#listaUsuarios');
  if (!caja) return;

  caja.innerHTML = lista.map(u => {
    const yo = u.usuario === app.usuario;
    return `<div class="rounded-[1.5rem] border border-linea bg-carbon p-5 ${u.baja ? 'opacity-60' : ''}">
      <div class="flex flex-wrap items-center gap-3">
        <span class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-humo text-sm font-extrabold uppercase">${esc(u.usuario.slice(0,2))}</span>
        <span class="min-w-0 flex-1">
          <span class="flex flex-wrap items-center gap-2">
            <span class="truncate font-extrabold">${esc(u.nombre)}</span>
            ${u.admin ? '<span class="rounded bg-acento px-1.5 py-px text-[9px] font-extrabold text-[#04121A]">ADMIN</span>' : ''}
            ${yo ? '<span class="rounded bg-humo px-1.5 py-px text-[9px] font-extrabold text-ceniza">TÚ</span>' : ''}
            ${u.baja ? '<span class="rounded bg-rosa/20 px-1.5 py-px text-[9px] font-extrabold text-rosa">DADA DE BAJA</span>' : ''}
            ${u.bloqueada ? '<span class="rounded bg-rosa px-1.5 py-px text-[9px] font-extrabold text-[#04121A]">BLOQUEADA</span>' : ''}
          </span>
          <span class="block text-xs text-ceniza">${esc(u.usuario)} · ${u.origen === 'archivo' ? 'del archivo usuarios.json' : 'creada en este navegador'}</span>
        </span>
        <span class="text-right">
          <span class="block text-lg font-extrabold">${esc(dinero(u.ahorro))}</span>
          <span class="block text-[11px] text-ceniza">${u.sinDatos ? 'nunca ha entrado' : pl(u.metas,'meta','metas') + ' · ' + pl(u.medallas,'medalla','medallas')}</span>
        </span>
      </div>
      ${u.ultimo ? `<p class="mt-2 text-[11px] text-ceniza">Último movimiento: ${fechaHora(u.ultimo)}</p>` : ''}
      ${u.bloqueada ? `<p class="mt-2 text-[11px] text-rosa">Bloqueada desde ${fechaHora(u.desde)} tras ${MAX_INTENTOS} intentos fallidos.</p>`
        : u.fallos ? `<p class="mt-2 text-[11px] text-ceniza">${u.fallos} ${u.fallos === 1 ? 'intento fallido' : 'intentos fallidos'}.</p>` : ''}
      ${u.bloqueada ? `<div class="mt-3 border-t border-linea pt-3">
        <button data-abre="${esc(u.usuario)}" class="rounded-xl bg-acento px-3 py-1.5 text-xs font-extrabold text-[#04121A]">Desbloquear cuenta</button></div>` : ''}
      ${yo ? '<p class="mt-3 text-[11px] text-ceniza">Tu propia cuenta no se puede borrar desde aquí.</p>' : `
      <div class="mt-3 flex flex-wrap items-center gap-2 border-t border-linea pt-3">
        ${u.origen === 'navegador' ? `
          <button data-borra="${esc(u.usuario)}" class="rounded-xl border-2 border-rosa/50 px-3 py-1.5 text-xs font-bold text-rosa transition hover:bg-rosa hover:text-[#04121A]">Eliminar cuenta</button>`
        : u.baja ? `
          <button data-revive="${esc(u.usuario)}" class="rounded-xl border-2 border-linea px-3 py-1.5 text-xs font-bold text-ceniza transition hover:text-nieve">Reactivar</button>
          <button data-json="${esc(u.usuario)}" class="rounded-xl bg-humo px-3 py-1.5 text-xs font-bold text-ceniza transition hover:text-nieve">Copiar usuarios.json sin ella</button>
          <span class="text-[11px] text-ceniza">Para quitarla del proyecto, pega ese JSON en <code class="text-nieve">datos/usuarios.json</code> y haz commit.</span>`
        : `
          <button data-baja="${esc(u.usuario)}" class="rounded-xl border-2 border-rosa/50 px-3 py-1.5 text-xs font-bold text-rosa transition hover:bg-rosa hover:text-[#04121A]">Eliminar cuenta</button>
          <button data-limpia="${esc(u.usuario)}" class="rounded-xl border-2 border-linea px-3 py-1.5 text-xs font-bold text-ceniza transition hover:text-nieve">Sólo borrar sus ahorros</button>`}
      </div>`}
    </div>`;
  }).join('');

  /* mismo borrado en dos pasos que en el resto de la app */
  const dosPasos = (b, aviso, accion) => {
    let armado = false, t;
    const original = b.textContent;
    b.onclick = () => {
      if (!armado) {
        armado = true; b.textContent = aviso;
        t = setTimeout(() => { armado = false; b.textContent = original; }, 4000);
        return;
      }
      clearTimeout(t); accion(); pintaUsuarios();
    };
  };
  caja.querySelectorAll('[data-borra]').forEach(b =>
    dosPasos(b, '¿Seguro? Toca otra vez', () => borraUsuario(b.dataset.borra)));
  caja.querySelectorAll('[data-limpia]').forEach(b =>
    dosPasos(b, '¿Seguro? Toca otra vez', () => borraDatosDe(b.dataset.limpia)));
  caja.querySelectorAll('[data-baja]').forEach(b =>
    dosPasos(b, '¿Seguro? Toca otra vez', () => daDeBaja(b.dataset.baja)));
  caja.querySelectorAll('[data-abre]').forEach(b => b.onclick = () => { desbloquea(b.dataset.abre); pintaUsuarios(); });
  caja.querySelectorAll('[data-revive]').forEach(b => b.onclick = () => { reactiva(b.dataset.revive); pintaUsuarios(); });
  caja.querySelectorAll('[data-json]').forEach(b => b.onclick = async () => {
    const txt = await jsonSinUsuario(b.dataset.json);
    try { await navigator.clipboard.writeText(txt); b.textContent = '¡Copiado!'; }
    catch(e) { b.textContent = 'No se pudo copiar'; }
    setTimeout(() => { b.textContent = 'Copiar usuarios.json sin ella'; }, 2200);
  });
}

export function pausarTodas(){
  const metas = activas();
  const reanudar = metas.length && metas.every(m => m.estado === 'pausada');
  metas.forEach(m => m.estado = reanudar ? 'activa' : 'pausada');
  guardar(); render();
}
