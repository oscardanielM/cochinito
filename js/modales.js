/* ============================================================
   Diálogos: meta, detalle, bóveda, datos y celebración.
   ============================================================ */
import { $, esc, pl, uid, dinero, fecha, fechaHora, confeti } from './util.js';
import { app, saldo, avance, guardar, cumple, migra, limpiaTodo, aportaciones,
         nuevoCodigo, formateaCodigo, registra, resuelve, metaAjena, liberaAlaBoveda } from './datos.js';
import { alcanciaHTML, ponNivel, animaMoneda } from './alcancia.js';
import { grupos, icono, montaAnimados, podaAnimados } from './iconos.js';
import { render } from './tablero.js';

export const COLORES = ['#22D3EE','#F5A524','#34D399','#7A93A8'];
const CAMPO = 'w-full rounded-xl border-2 border-humo bg-humo px-3.5 py-2.5 text-nieve outline-none transition placeholder:text-ceniza/60 focus:border-acento';
const ETIQ  = 'mb-1.5 block text-xs font-bold uppercase tracking-wider text-ceniza';
const HOJA  = 'hoja max-h-[90dvh] w-full overflow-auto rounded-[1.75rem] bg-carbon p-6 shadow-2xl';
const BTN   = 'rounded-2xl bg-acento py-3 font-extrabold text-[#04121A] transition active:scale-[.985]';

export const cerrarModal = () => { $('#modales').innerHTML = ''; document.onkeydown = null; podaAnimados(); };
function abrirModal(html){
  $('#modales').innerHTML = `<div class="velo fixed inset-0 z-[70] grid place-items-center bg-black/75 p-4 backdrop-blur-sm">${html}</div>`;
  $('.velo').onclick = ev => { if (ev.target.classList.contains('velo')) cerrarModal(); };
  document.onkeydown = ev => { if (ev.key === 'Escape') cerrarModal(); };
  montaAnimados();
}
const cabecera = (titulo, id) => `<div class="mb-4 flex items-center justify-between gap-3">
    <h2 class="flex min-w-0 items-center gap-2 text-lg font-extrabold">${titulo}</h2>
    <button id="${id}" class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-humo text-lg transition hover:bg-acento">✕</button></div>`;

/* ---------- crear / editar ---------- */
export function abrirMeta(id){
  const m = id ? app.datos.metas.find(x => x.id === id) : null;
  const G = grupos();
  let color = m ? m.color : COLORES[0], emoji = m ? m.emoji : 'mov:alcancia';
  let grupo = Object.keys(G).find(g => G[g].includes(emoji)) || 'Animados';

  abrirModal(`<div class="${HOJA} max-w-md">
    ${cabecera(m ? 'Editar meta' : 'Nueva meta', 'x1')}
    <p id="avisoMeta" class="mb-3 hidden rounded-xl border-l-4 border-acento bg-acento/15 px-3 py-2 text-sm font-semibold"></p>
    <div class="space-y-3">
      <div><label for="mNombre" class="${ETIQ}">¿Para qué ahorras?</label>
        <input id="mNombre" class="${CAMPO}" placeholder="Viaje a Japón" value="${m ? esc(m.nombre) : ''}"></div>
      <div class="flex gap-3">
        <div class="min-w-0 flex-1"><label for="mObjetivo" class="${ETIQ}">Meta (MXN)</label>
          <input id="mObjetivo" type="number" min="1" step="any" class="${CAMPO}" placeholder="50000" value="${m ? m.objetivo : ''}"></div>
        <div class="min-w-0 flex-1"><label for="mFecha" class="${ETIQ}">Fecha límite</label>
          <input id="mFecha" type="date" class="${CAMPO}" value="${m && m.fechaLimite ? m.fechaLimite : ''}"></div>
      </div>
      <div><span class="${ETIQ}">Ícono</span>
        <div id="mGrupos" class="sinbarra mb-2 flex gap-1.5 overflow-x-auto pb-1"></div>
        <div id="mEmojis" class="grid grid-cols-8 gap-1.5"></div></div>
      <div><span class="${ETIQ}">Color</span>
        <div id="mColores" class="flex gap-2">${COLORES.map(c => `<button type="button" data-c="${c}" style="background:${c}"
          class="h-8 w-8 rounded-full border-[3px] transition ${c===color?'border-nieve scale-110':'border-transparent'}"></button>`).join('')}</div></div>
    </div>
    <button id="mGuardar" class="${BTN} mt-5 w-full">${m ? 'Guardar cambios' : 'Crear meta'}</button>
  </div>`);

  function pintaIconos(){
    $('#mGrupos').innerHTML = Object.keys(G).map(g =>
      `<button type="button" data-g="${esc(g)}" class="shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${g===grupo?'bg-acento text-nieve':'bg-humo text-ceniza'}">${esc(g)}</button>`).join('');
    $('#mEmojis').innerHTML = G[grupo].map(e =>
      `<button type="button" data-e="${esc(e)}" class="grid aspect-square place-items-center rounded-xl border-2 p-1.5 text-lg transition ${e===emoji?'border-acento bg-acento/20':'border-humo bg-humo'}">${icono({emoji:e})}</button>`).join('');
    $('#mGrupos').querySelectorAll('[data-g]').forEach(b => {
      b.onclick = () => { grupo = b.dataset.g; pintaIconos(); };
      /* la tira de categorías se desplaza: que la activa se vea */
      if (b.dataset.g === grupo) b.scrollIntoView({block:'nearest', inline:'center'});
    });
    $('#mEmojis').querySelectorAll('[data-e]').forEach(b => b.onclick = () => { emoji = b.dataset.e; pintaIconos(); });
    montaAnimados();
  }
  pintaIconos();

  $('#x1').onclick = cerrarModal;
  $('#mColores').onclick = ev => {
    const b = ev.target.closest('[data-c]'); if (!b) return;
    color = b.dataset.c;
    $('#mColores').querySelectorAll('[data-c]').forEach(x => {
      x.classList.toggle('border-nieve', x === b); x.classList.toggle('scale-110', x === b);
      x.classList.toggle('border-transparent', x !== b);
    });
  };
  $('#mGuardar').onclick = () => {
    const nombre = $('#mNombre').value.trim(), objetivo = parseFloat($('#mObjetivo').value), av = $('#avisoMeta');
    const falla = t => { av.textContent = t; av.classList.remove('hidden'); };
    if (!nombre) return falla('Ponle nombre a la meta.');
    if (!(objetivo > 0)) return falla('La meta debe ser mayor a cero.');
    if (m && saldo(m) >= objetivo) return falla('Esa meta quedaría cumplida al instante. Sube el monto.');
    if (m) Object.assign(m, {nombre, objetivo, color, emoji, fechaLimite: $('#mFecha').value || null});
    else {
      const meta = {id:uid('m_'), nombre, objetivo, color, emoji, estado:'activa',
        codigo:nuevoCodigo(), dueno:app.usuario,
        fechaLimite: $('#mFecha').value || null, creada:new Date().toISOString(), movimientos:[]};
      app.datos.metas.push(meta);
      registra(meta.codigo, app.usuario, meta.id);
    }
    guardar(); cerrarModal(); render();
  };
  setTimeout(() => $('#mNombre').focus(), 60);
}

/* ---------- celebración ---------- */
function celebra(m){
  const dias = Math.max(1, Math.round((new Date(m.completada) - new Date(m.creada)) / 864e5));
  abrirModal(`<div class="${HOJA} max-w-sm text-center">
    <div class="mx-auto grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-ambar to-[#C27C0E] text-5xl">🏅</div>
    <h2 class="mt-4 text-2xl font-extrabold">¡Meta cumplida!</h2>
    <p class="mt-1 flex items-center justify-center gap-1.5 text-sm text-ceniza">${icono(m)} ${esc(m.nombre)}</p>
    <p class="mt-5 text-3xl font-extrabold">${esc(dinero(saldo(m)))}</p>
    <p class="mt-1 text-xs text-ceniza">en ${pl(dias,'día','días')}</p>
    <p class="mt-5 rounded-2xl bg-humo px-4 py-3 text-sm text-ceniza">
      La meta queda bloqueada y su dinero pasó a tu <strong class="text-nieve">bóveda</strong>, de donde sí puedes retirar.</p>
    <button id="cOk" class="${BTN} mt-5 w-full">Listo</button>
  </div>`);
  $('#cOk').onclick = cerrarModal;
}

/* ---------- detalle de meta ---------- */
export function abrirDetalle(id){
  const m = app.datos.metas.find(x => x.id === id);
  if (!m) return;
  const lista = m.estado === 'cumplida', pausa = m.estado === 'pausada';
  const s = saldo(m), p = avance(m), falta = Math.max(0, m.objetivo - s);
  const dias = lista ? Math.max(1, Math.round((new Date(m.completada) - new Date(m.creada)) / 864e5)) : 0;
  const aportes = aportaciones(m);

  abrirModal(`<div class="${HOJA} max-w-lg">
    ${cabecera(`<span class="shrink-0">${icono(m)}</span><span class="truncate">${esc(m.nombre)}</span>${lista ? '<span>🏅</span>' : pausa ? '<span>⏸</span>' : ''}`, 'x2')}
    <div class="mx-auto w-52" id="dPig"></div>
    <p id="dSaldo" class="mt-1 text-center text-3xl font-extrabold tracking-tight">${esc(dinero(s))}</p>
    <p id="dSub" class="mt-1 text-center text-sm text-ceniza">de ${esc(dinero(m.objetivo))} · ${Math.round(p*100)}%${falta ? ' · faltan ' + esc(dinero(falta)) : ''}</p>
    <div class="mt-4 h-2.5 overflow-hidden rounded-full bg-humo">
      <div id="dBarra" class="h-full rounded-full transition-[width] duration-700" style="width:${Math.min(100,p*100)}%;background:${m.color}"></div></div>
    ${m.fechaLimite && !lista ? `<p class="mt-2 text-center text-xs text-ceniza">Fecha límite: ${fecha(m.fechaLimite + 'T12:00:00')}</p>` : ''}

    ${lista ? `
    <div class="mt-5 rounded-2xl bg-gradient-to-br from-ambar to-[#C27C0E] p-4 text-center text-[#241D08]">
      <p class="text-3xl">🏅</p>
      <p class="mt-1 text-sm font-extrabold">Medalla obtenida</p>
      <p class="mt-1 text-xs text-black/60">${fecha(m.completada)} · ${pl(dias,'día','días')}</p></div>
    <p class="mt-3 rounded-2xl bg-humo px-4 py-3 text-center text-sm text-ceniza">
      Meta bloqueada. Su dinero está en la <strong class="text-nieve">bóveda</strong>; retira desde ahí.</p>`
    : `
    ${pausa ? `<p class="mt-4 rounded-2xl bg-humo px-4 py-3 text-center text-sm text-ceniza">
      Meta en pausa: no acepta abonos. Retirar sí puedes.</p>` : `
    <div class="mt-5 flex gap-2" id="dRapidos">
      ${[100,200,500,1000].map(v => `<button type="button" data-v="${v}"
        class="flex-1 rounded-xl border-2 border-humo bg-humo py-2 text-sm font-bold transition hover:border-acento">+${v}</button>`).join('')}</div>`}
    <div class="mt-3 flex gap-3">
      <div class="min-w-0 flex-1"><label for="dMonto" class="${ETIQ}">Monto</label>
        <input id="dMonto" type="number" min="0" step="any" class="${CAMPO}" placeholder="0.00"></div>
      <div class="min-w-0 flex-1"><label for="dNota" class="${ETIQ}">Nota (opcional)</label>
        <input id="dNota" class="${CAMPO}" placeholder="aguinaldo"></div>
    </div>
    <div class="mt-3 flex gap-2.5">
      ${pausa ? '' : `<button id="dAbonar" class="${BTN} flex-1">Abonar</button>`}
      <button id="dRetirar" class="${pausa ? 'flex-1' : 'w-28'} rounded-2xl border-2 border-humo py-3 font-extrabold transition hover:border-acento">Retirar</button>
    </div>
    <button id="dPausa" class="mt-3 w-full rounded-2xl bg-humo py-2.5 text-sm font-bold text-ceniza transition hover:text-nieve">${pausa ? '▶ Reanudar esta meta' : '⏸ Pausar esta meta'}</button>`}

    <div class="mt-6 border-t border-white/10 pt-4">
      <h3 class="mb-2 text-xs font-extrabold uppercase tracking-wider text-ceniza">Código de la meta</h3>
      <div class="flex items-center gap-2.5 rounded-2xl bg-humo p-3">
        <code class="flex-1 text-center font-mono text-lg font-extrabold tracking-[.18em] text-acento">${formateaCodigo(m.codigo)}</code>
        <button id="dCopiar" class="shrink-0 rounded-xl bg-acento px-3 py-2 text-xs font-extrabold text-[#04121A]">Copiar</button>
      </div>
      <p class="mt-2 text-[11px] leading-snug text-ceniza">Con este código otra cuenta <strong class="text-nieve">de este mismo navegador</strong> puede entrar a la meta y aportar. Entre dispositivos no funciona: la app no tiene servidor.</p>
    </div>

    ${aportes.length > 1 ? `
    <div class="mt-5 border-t border-white/10 pt-4">
      <h3 class="mb-2 text-xs font-extrabold uppercase tracking-wider text-ceniza">Quién ha aportado</h3>
      ${aportes.map(a => `<div class="flex items-center gap-3 py-1.5">
        <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-humo text-xs font-extrabold uppercase">${esc(a.quien.slice(0,2))}</span>
        <span class="min-w-0 flex-1 truncate text-sm font-bold">${esc(a.quien)}${a.quien === m.dueno ? ' <span class="text-[10px] font-bold text-ceniza">· dueño</span>' : ''}</span>
        <span class="text-sm font-extrabold text-verde">${esc(dinero(a.monto))}</span></div>`).join('')}
    </div>` : ''}

    <div class="mt-5 border-t border-white/10 pt-4">
      <h3 class="mb-2 text-xs font-extrabold uppercase tracking-wider text-ceniza">Movimientos</h3>
      <div id="dLista"></div></div>
    <div class="mt-4 flex justify-between border-t border-white/10 pt-3 text-sm font-bold text-ceniza">
      <button id="dEditar" class="transition hover:text-nieve" ${lista ? 'hidden' : ''}>Editar meta</button>
      <button id="dBorrar" class="transition hover:text-nieve hover:underline">Eliminar</button>
    </div>
  </div>`);

  $('#dPig').innerHTML = alcanciaHTML(m.color, 'd:' + m.id);
  const cont = $('#dPig'), clave = 'd:' + m.id;
  ponNivel(cont, clave, p);

  function pintaLista(){
    const movs = [...m.movimientos].reverse();
    $('#dLista').innerHTML = movs.length ? movs.map(v => `
      <div class="flex items-center gap-3 border-b border-white/5 py-2 last:border-0">
        <span class="min-w-0 flex-1">
          <span class="block text-sm font-bold">${v.tipo === 'retiro' ? 'Retiro' : 'Abono'}${v.nota ? ' · ' + esc(v.nota) : ''}</span>
          <span class="block text-xs text-ceniza">${fechaHora(v.fecha)}${v.autor && v.autor !== m.dueno ? ' · ' + esc(v.autor) : ''}</span></span>
        <span class="text-sm font-extrabold ${v.tipo === 'retiro' ? 'text-ceniza' : 'text-verde'}">${v.tipo === 'retiro' ? '−' : '+'}${esc(dinero(v.monto))}</span>
        ${lista ? '' : `<button data-del="${v.id}" class="grid h-7 w-7 place-items-center rounded-lg text-ceniza transition hover:bg-humo hover:text-nieve" title="Eliminar movimiento">✕</button>`}
      </div>`).join('')
      : '<p class="text-sm text-ceniza">Aún no registras nada en esta meta.</p>';
    $('#dLista').querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
      m.movimientos = m.movimientos.filter(x => x.id !== b.dataset.del);
      guardar(); refresca(); render();
    });
  }
  function refresca(anim){
    const s2 = saldo(m), p2 = avance(m), f2 = Math.max(0, m.objetivo - s2);
    $('#dSaldo').textContent = dinero(s2);
    $('#dSub').textContent = `de ${dinero(m.objetivo)} · ${Math.round(p2*100)}%` + (f2 ? ' · faltan ' + dinero(f2) : '');
    $('#dBarra').style.width = Math.min(100, p2*100) + '%';
    ponNivel(cont, clave, p2);
    if (anim) animaMoneda(cont, clave);
    pintaLista();
  }
  function mueve(tipo){
    const monto = parseFloat($('#dMonto').value);
    if (!(monto > 0)) { $('#dMonto').focus(); return; }
    if (tipo === 'retiro' && monto > saldo(m)) { $('#dMonto').value = saldo(m); return; }
    m.movimientos.push({id:uid('v_'), tipo, monto, autor:app.usuario, nota:$('#dNota').value.trim(), fecha:new Date().toISOString()});
    guardar();
    $('#dMonto').value = ''; $('#dNota').value = '';
    if (saldo(m) >= m.objetivo) {   /* al tocar el objetivo se cierra sola */
      cumple(m); render(); confeti(m.color);
      setTimeout(() => celebra(m), 350);
      return;
    }
    refresca(tipo === 'abono');
    render();
  }

  $('#x2').onclick = cerrarModal;
  $('#dCopiar').onclick = async () => {
    try { await navigator.clipboard.writeText(m.codigo); $('#dCopiar').textContent = '¡Copiado!'; }
    catch(e) { $('#dCopiar').textContent = m.codigo; }
    setTimeout(() => { const b = $('#dCopiar'); if (b) b.textContent = 'Copiar'; }, 1800);
  };
  if (!lista) {
    if (!pausa) {
      $('#dRapidos').onclick = ev => {
        const b = ev.target.closest('[data-v]'); if (!b) return;
        $('#dMonto').value = (parseFloat($('#dMonto').value) || 0) + parseFloat(b.dataset.v);
      };
      $('#dAbonar').onclick = () => mueve('abono');
    }
    $('#dRetirar').onclick = () => mueve('retiro');
    $('#dEditar').onclick = () => { cerrarModal(); abrirMeta(m.id); };
    $('#dPausa').onclick = () => {
      m.estado = pausa ? 'activa' : 'pausada';
      guardar(); cerrarModal(); render();
    };
  }
  let armado = false;   /* borrado en dos pasos, sin confirm() del navegador */
  $('#dBorrar').onclick = () => {
    if (!armado) {
      armado = true;
      $('#dBorrar').textContent = lista ? '¿Borrar la medalla? Toca otra vez' : '¿Seguro? Toca otra vez';
      setTimeout(() => { armado = false; const b = $('#dBorrar'); if (b) b.textContent = 'Eliminar'; }, 4000);
      return;
    }
    app.datos.metas = app.datos.metas.filter(x => x.id !== m.id);
    guardar(); cerrarModal(); render();
  };
  pintaLista();
}

/* ---------- datos: respaldo, restaurar y empezar de cero ---------- */
export function abrirDatos(){
  abrirModal(`<div class="${HOJA} max-w-lg">
    ${cabecera('Mis datos', 'x3')}
    <h3 class="mb-2 text-xs font-extrabold uppercase tracking-wider text-ceniza">Respaldo</h3>
    <p class="mb-2 text-sm text-ceniza">Tus metas viven en este navegador. Copia este JSON para guardarlo o pasarlo a otro equipo.</p>
    <textarea id="rOut" readonly class="${CAMPO} h-32 resize-y font-mono text-[11px]"></textarea>
    <div class="mt-3 flex gap-2.5">
      <button id="rCopiar" class="${BTN} flex-1">Copiar</button>
      <button id="rBajar" class="w-32 rounded-2xl border-2 border-humo py-3 font-extrabold">Descargar</button></div>

    <div class="mt-6 border-t border-white/10 pt-4">
      <h3 class="mb-2 text-xs font-extrabold uppercase tracking-wider text-ceniza">Restaurar</h3>
      <textarea id="rIn" placeholder="Pega aquí un respaldo…" class="${CAMPO} h-24 resize-y font-mono text-[11px]"></textarea>
      <button id="rCargar" class="mt-2.5 w-full rounded-2xl bg-humo py-3 font-extrabold text-nieve">Restaurar (reemplaza todo)</button>
      <p id="avisoResp" class="mt-3 hidden rounded-xl border-l-4 border-acento bg-acento/15 px-3 py-2 text-sm font-semibold"></p></div>

    <div class="mt-6 rounded-2xl border-2 border-rosa/40 p-4">
      <h3 class="text-xs font-extrabold uppercase tracking-wider text-rosa">Empezar de cero</h3>
      <p class="mt-2 text-sm text-ceniza">Borra <strong class="text-nieve">todas</strong> tus metas, medallas y el contenido de la bóveda. La cuenta se queda; los datos no. Esto no se puede deshacer, así que copia tu respaldo antes si te sirve de algo.</p>
      <label for="rPalabra" class="${ETIQ} mt-3">Escribe BORRAR para confirmar</label>
      <input id="rPalabra" class="${CAMPO}" placeholder="BORRAR" spellcheck="false" autocomplete="off">
      <button id="rLimpiar" class="mt-2.5 w-full rounded-2xl border-2 border-rosa py-3 font-extrabold text-rosa opacity-40 transition" disabled>Dejarlo como nuevo</button>
    </div></div>`);

  $('#rOut').value = JSON.stringify(app.datos, null, 2);
  $('#x3').onclick = cerrarModal;
  $('#rCopiar').onclick = async () => {
    try { await navigator.clipboard.writeText($('#rOut').value); $('#rCopiar').textContent = '¡Copiado!'; }
    catch(e) { $('#rOut').select(); $('#rCopiar').textContent = 'Copia manual (Ctrl+C)'; }
    setTimeout(() => { const b = $('#rCopiar'); if (b) b.textContent = 'Copiar'; }, 1800);
  };
  $('#rBajar').onclick = () => {
    if (self.claude) {   /* el visor de Claude bloquea descargas; en tu sitio sí funcionan */
      $('#rBajar').textContent = 'Aquí no, usa Copiar';
      setTimeout(() => { const b = $('#rBajar'); if (b) b.textContent = 'Descargar'; }, 2600);
      return;
    }
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([$('#rOut').value], {type:'application/json'}));
      a.download = `cochinito-${app.usuario}.json`;
      a.click(); URL.revokeObjectURL(a.href);
    } catch(e) { $('#rBajar').textContent = 'No disponible aquí'; }
  };
  $('#rCargar').onclick = () => {
    const av = $('#avisoResp');
    try {
      const d = JSON.parse($('#rIn').value);
      if (!d || !Array.isArray(d.metas)) throw 0;
      app.datos = migra(d, app.usuario);
      guardar(); cerrarModal(); render();
    } catch(e) { av.textContent = 'Ese texto no es un respaldo válido.'; av.classList.remove('hidden'); }
  };
  /* el botón sólo despierta si escribes la palabra: es irreversible */
  $('#rPalabra').oninput = ev => {
    const listo = ev.target.value.trim().toUpperCase() === 'BORRAR';
    const b = $('#rLimpiar');
    b.disabled = !listo;
    b.classList.toggle('opacity-40', !listo);
    b.classList.toggle('hover:bg-rosa', listo);
    b.classList.toggle('hover:text-[#04121A]', listo);
  };
  $('#rLimpiar').onclick = () => {
    if ($('#rPalabra').value.trim().toUpperCase() !== 'BORRAR') return;
    limpiaTodo(); cerrarModal(); render();
  };
}

/* ============================================================
   Metas compartidas por código.

   Importante: esto funciona entre cuentas DEL MISMO NAVEGADOR,
   porque todas leen el mismo localStorage. No cruza dispositivos:
   para eso haría falta un servidor, y la app no tiene.
   ============================================================ */
export function abrirUnirse(){
  abrirModal(`<div class="${HOJA} max-w-md">
    ${cabecera('Entrar a una meta', 'x5')}
    <p class="mb-4 text-sm text-ceniza">Pide el código de 10 dígitos a quien creó la meta. Al entrar podrás aportar, pero no retirar ni editarla.</p>
    <label for="uCodigo" class="${ETIQ}">Código</label>
    <input id="uCodigo" inputmode="numeric" autocomplete="off" placeholder="12345-67890"
           class="${CAMPO} text-center font-mono text-xl tracking-[.18em]">
    <p id="uAviso" class="mt-3 hidden rounded-xl border-l-4 border-acento bg-acento/15 px-3 py-2 text-sm font-semibold"></p>
    <button id="uEntrar" class="${BTN} mt-4 w-full">Entrar a la meta</button>
    <p class="mt-4 rounded-2xl bg-humo px-4 py-3 text-[11px] leading-snug text-ceniza">
      El código sólo sirve en este navegador. Si la otra persona usa su propio equipo, no hay manera de conectarlos sin un servidor.</p>
  </div>`);

  $('#x5').onclick = cerrarModal;
  $('#uEntrar').onclick = () => {
    const av = $('#uAviso');
    const falla = t => { av.textContent = t; av.classList.remove('hidden'); };
    const codigo = $('#uCodigo').value.replace(/\D/g, '');
    if (codigo.length !== 10) return falla('El código son 10 dígitos.');
    const ref = resuelve(codigo);
    if (!ref) return falla('No encontré esa meta en este navegador.');
    if (ref.dueno === app.usuario) return falla('Esa meta ya es tuya.');
    const r = metaAjena(ref);
    if (!r) return falla('La meta existía, pero ya no está disponible.');
    app.datos.unidas = app.datos.unidas || [];
    if (app.datos.unidas.some(u => u.metaId === ref.metaId)) return falla('Ya estás en esa meta.');
    app.datos.unidas.push({codigo, dueno:ref.dueno, metaId:ref.metaId});
    guardar(); cerrarModal(); render();
  };
  setTimeout(() => $('#uCodigo').focus(), 60);
}

/* Detalle de una meta de alguien más: sólo se puede aportar. */
export function abrirCompartida(metaId){
  const ref = (app.datos.unidas || []).find(u => u.metaId === metaId);
  const r = ref && metaAjena(ref);
  if (!r) return;
  const m = r.meta, s = saldo(m), p = avance(m), falta = Math.max(0, m.objetivo - s);
  const lista = m.estado === 'cumplida', aportes = aportaciones(m);
  const mio = aportes.find(a => a.quien === app.usuario);

  abrirModal(`<div class="${HOJA} max-w-lg">
    ${cabecera(`<span class="shrink-0">${icono(m)}</span><span class="truncate">${esc(m.nombre)}</span>
      <span class="shrink-0 rounded-full bg-humo px-2 py-0.5 text-[10px] font-bold text-ceniza">de ${esc(m.dueno)}</span>`, 'x6')}
    <div class="mx-auto w-52" id="dPig"></div>
    <p id="cSaldo" class="mt-1 text-center text-3xl font-extrabold tracking-tight">${esc(dinero(s))}</p>
    <p id="cSub" class="mt-1 text-center text-sm text-ceniza">de ${esc(dinero(m.objetivo))} · ${Math.round(p*100)}%${falta ? ' · faltan ' + esc(dinero(falta)) : ''}</p>
    <div class="mt-4 h-2.5 overflow-hidden rounded-full bg-humo">
      <div id="cBarra" class="h-full rounded-full transition-[width] duration-700" style="width:${Math.min(100,p*100)}%;background:${m.color}"></div></div>

    <p class="mt-4 rounded-2xl bg-humo px-4 py-3 text-center text-sm text-ceniza">
      ${lista ? 'Esta meta ya se cumplió. Su dinero pasó a la bóveda de <strong class="text-nieve">' + esc(m.dueno) + '</strong>.'
              : 'Puedes aportar. Retirar y editar son cosa de <strong class="text-nieve">' + esc(m.dueno) + '</strong>.'}
      ${mio ? `<br><span class="text-[11px]">Llevas aportado <strong class="text-verde">${esc(dinero(mio.monto))}</strong>.</span>` : ''}</p>

    ${lista ? '' : `
    <div class="mt-4 flex gap-3">
      <div class="min-w-0 flex-1"><label for="cMonto" class="${ETIQ}">Monto</label>
        <input id="cMonto" type="number" min="0" step="any" class="${CAMPO}" placeholder="0.00"></div>
      <div class="min-w-0 flex-1"><label for="cNota" class="${ETIQ}">Nota (opcional)</label>
        <input id="cNota" class="${CAMPO}" placeholder="mi parte"></div>
    </div>
    <button id="cAportar" class="${BTN} mt-3 w-full">Aportar</button>`}

    <div class="mt-6 border-t border-white/10 pt-4">
      <h3 class="mb-2 text-xs font-extrabold uppercase tracking-wider text-ceniza">Quién ha aportado</h3>
      ${aportes.map(a => `<div class="flex items-center gap-3 py-1.5">
        <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-humo text-xs font-extrabold uppercase">${esc(a.quien.slice(0,2))}</span>
        <span class="min-w-0 flex-1 truncate text-sm font-bold">${esc(a.quien)}${a.quien === m.dueno ? ' <span class="text-[10px] font-bold text-ceniza">· dueño</span>' : ''}</span>
        <span class="text-sm font-extrabold text-verde">${esc(dinero(a.monto))}</span></div>`).join('')}
    </div>
    <div class="mt-4 border-t border-white/10 pt-3 text-right">
      <button id="cSalir" class="text-sm font-bold text-ceniza transition hover:text-nieve hover:underline">Salirme de esta meta</button>
    </div>
  </div>`);

  $('#dPig').innerHTML = alcanciaHTML(m.color, 'c:' + m.id);
  const cont = $('#dPig');
  ponNivel(cont, 'c:' + m.id, p);
  $('#x6').onclick = cerrarModal;

  if (!lista) $('#cAportar').onclick = () => {
    const monto = parseFloat($('#cMonto').value);
    if (!(monto > 0)) { $('#cMonto').focus(); return; }
    m.movimientos.push({id:uid('v_'), tipo:'abono', monto, autor:app.usuario,
      nota:$('#cNota').value.trim(), fecha:new Date().toISOString()});
    /* si con esto se llegó al objetivo, la meta se cierra en el almacén
       de su dueño y el dinero cae en la bóveda de él, no en la mía */
    if (saldo(m) >= m.objetivo) {
      m.estado = 'cumplida';
      m.completada = new Date().toISOString();
      liberaAlaBoveda(r.datos, m);
    }
    r.guarda();
    animaMoneda(cont);
    cerrarModal(); render();
    if (m.estado === 'cumplida') { confeti(m.color); setTimeout(() => abrirCompartida(metaId), 400); }
  };

  let armado = false;
  $('#cSalir').onclick = () => {
    if (!armado) {
      armado = true;
      $('#cSalir').textContent = '¿Seguro? Toca otra vez';
      setTimeout(() => { armado = false; const b = $('#cSalir'); if (b) b.textContent = 'Salirme de esta meta'; }, 4000);
      return;
    }
    app.datos.unidas = app.datos.unidas.filter(u => u.metaId !== metaId);
    guardar(); cerrarModal(); render();
  };
}
