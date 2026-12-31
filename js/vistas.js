/* ============================================================
   Navegación: una sola ventana con barra lateral y vistas que
   se intercambian. El hash manda, para que se pueda volver y
   compartir un enlace directo a una sección.
   ============================================================ */
import { $ } from './util.js';
import { app } from './datos.js';

export const VISTAS = [
  {id:'inicio',      nombre:'Inicio',      d:'<path d="M3.5 11.5 12 4l8.5 7.5"/><path d="M6 10.5V20h12v-9.5"/><path d="M10 20v-5h4v5"/>'},
  {id:'metas',       nombre:'Metas',       d:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>'},
  {id:'boveda',      nombre:'Bóveda',      d:'<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="12" cy="12" r="3.4"/><path d="M12 8.6V5M12 19v-3.6"/>'},
  {id:'medallas',    nombre:'Medallas',    d:'<circle cx="12" cy="14.5" r="5.5"/><path d="M8.5 3.5 11 9M15.5 3.5 13 9"/>'},
  {id:'movimientos', nombre:'Movimientos', d:'<path d="M4 7h11M4 12h16M4 17h8"/><path d="M18 5l3 2-3 2"/>'},
  {id:'usuarios', nombre:'Usuarios', admin:true,
   d:'<circle cx="9" cy="8" r="3.4"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><path d="M16.5 7.2a3 3 0 0 1 0 5.6M18 19c-.2-1.8-.8-3.3-1.7-4.3"/>'}
];

const ICO = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"
  stroke-linecap="round" stroke-linejoin="round" class="h-[18px] w-[18px] shrink-0">${d}</svg>`;

export let vistaActual = 'inicio';
const oyentes = [];
export const alCambiar = f => oyentes.push(f);

export function muestra(id){
  const v = VISTAS.find(x => x.id === id);
  if (!v || (v.admin && !app.admin)) id = 'inicio';
  vistaActual = id;
  document.querySelectorAll('[data-panel]').forEach(p => p.hidden = p.dataset.panel !== id);
  /* sólo los botones de navegación marcan la sección activa; otros
     elementos con data-ir (tarjetas, enlaces) sólo llevan a ella */
  document.querySelectorAll('#nav [data-ir], #navMovil [data-ir]').forEach(b => {
    const act = b.dataset.ir === id, tile = b.querySelector('.tile');
    b.classList.toggle('bg-humo', act);
    b.classList.toggle('text-nieve', act);
    b.classList.toggle('text-ceniza', !act);
    if (tile) {
      tile.classList.toggle('bg-acento', act);
      tile.classList.toggle('text-[#04121A]', act);
      tile.classList.toggle('bg-humo', !act);
    }
  });
  $('#tituloVista').textContent = VISTAS.find(v => v.id === id).nombre;
  $('#panelScroll').scrollTop = 0;
  if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id);
  oyentes.forEach(f => f(id));
}

/* el menú se vuelve a montar al entrar, porque el rol se sabe hasta ahí */
export function montaNav(){
  const visibles = VISTAS.filter(v => !v.admin || app.admin);
  $('#nav').innerHTML = visibles.map(v =>
    `<button data-ir="${v.id}" class="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-sm font-bold text-ceniza transition hover:text-nieve">
       <span class="tile grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-humo transition">${ICO(v.d)}</span>
       <span class="lateral-txt truncate">${v.nombre}</span></button>`).join('');
  $('#navMovil').innerHTML = visibles.map(v =>
    `<button data-ir="${v.id}" class="flex flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-[10px] font-bold text-ceniza transition">
       <span class="tile grid h-8 w-8 place-items-center rounded-lg bg-humo transition">${ICO(v.d)}</span>
       <span>${v.nombre}</span></button>`).join('');
  document.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => muestra(b.dataset.ir));
  addEventListener('hashchange', () => muestra(location.hash.slice(1) || 'inicio'));
  muestra(location.hash.slice(1) || 'inicio');
}
