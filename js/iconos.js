/* ============================================================
   Íconos de meta. Tres sabores:
     "🐷"          emoji suelto
     "mov:<id>"    ícono animado propio (SVG + CSS, sin dependencias)
     "anim:<id>"   archivo Lottie puesto en iconos/ por el usuario
   ============================================================ */
import { esc } from './util.js';

export const EMOJIS = {
  'Viajes':    ['✈️','🏝️','🗺️','🚆','⛺','🗼','🚢','🎒','🧳','🏔️'],
  'Casa':      ['🏠','🛋️','🛏️','🚿','🪴','🧱','🔧','🧺','🪑','🖼️'],
  'Transporte':['🚗','🏍️','🚲','🛵','⛽','🛞','🚐','🛻'],
  'Estudio':   ['🎓','📚','💻','🧪','🎹','🗣️','✏️','🔬'],
  'Salud':     ['🏥','🦷','👓','🧘','🏋️','💊','🩺','🥗'],
  'Gustos':    ['🎸','🎮','📷','🎧','👟','👜','💍','🎁','🎬','🍣','🐶','🐱'],
  'Dinero':    ['🐷','💰','🏦','📈','🛡️','🎯','💳','🧾']
};

const T = 'fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"';
const svg = c => `<svg class="ic" viewBox="0 0 48 48" aria-hidden="true">${c}</svg>`;

/* Cada ícono es SVG plano con clases de animación; el color lo hereda
   del texto, así se ve bien lo mismo sobre gris que sobre naranja. */
export const MOVS = {
  alcancia: {nombre:'Alcancía', svg: svg(`
    <g class="ic-entra"><circle cx="24" cy="8" r="4" ${T}/></g>
    <g class="ic-bote">
      <path d="M8 26c0-6 6-10 13-10 3 0 5 .5 7 1.5L34 15l1 5c2 1.5 3.5 4 3.5 6 0 6-6.5 10-14.5 10S8 32 8 26Z" ${T}/>
      <path d="M13 34v4M33 34v4M20 16.5l-.5-3.5" ${T}/>
      <circle cx="31" cy="24" r="1.6" fill="currentColor"/></g>`)},

  moneda: {nombre:'Moneda', svg: svg(`
    <g class="ic-bote"><circle cx="24" cy="24" r="13" ${T}/>
    <path d="M24 17v14M27.5 20h-5a2.8 2.8 0 0 0 0 5.6h3a2.8 2.8 0 0 1 0 5.6h-5.5" ${T}/></g>`)},

  meta: {nombre:'Meta', svg: svg(`
    <circle cx="24" cy="24" r="15" ${T} stroke-opacity=".25"/>
    <circle class="ic-dibuja" style="--l:94" cx="24" cy="24" r="15" ${T} transform="rotate(-90 24 24)"/>
    <path class="ic-aparece" d="M17 24.5l5 5 10-11" ${T}/>`)},

  avion: {nombre:'Avión', svg: svg(`
    <path class="ic-estela" d="M6 36c6-2 10-4 13-7" ${T} stroke-width="2.6" stroke-opacity=".6"/>
    <g class="ic-vuela"><path d="M9 28l30-16-9 20-5-6-4 8-2-9-10-1Z" ${T}/></g>`)},

  casa: {nombre:'Casa', svg: svg(`
    <g class="ic-bote"><path d="M9 22L24 10l15 12" ${T}/>
    <path d="M13 21v16h22V21" ${T}/></g>
    <path class="ic-pulso" d="M20 37v-9h8v9" ${T}/>`)},

  auto: {nombre:'Auto', svg: svg(`
    <g class="ic-bote"><path d="M8 29v-5l4-9h24l4 9v5" ${T}/><path d="M8 29h32v5H8z" ${T}/>
    <path d="M14 15v9M34 15v9M12 24h24" ${T} stroke-opacity=".45"/></g>
    <g class="ic-gira"><circle cx="15" cy="35" r="4" ${T}/></g>
    <g class="ic-gira ic-d2"><circle cx="33" cy="35" r="4" ${T}/></g>`)},

  grado: {nombre:'Graduación', svg: svg(`
    <path d="M4 20l20-9 20 9-20 9-20-9Z" ${T}/>
    <path d="M12 24v9c0 3 5.5 5 12 5s12-2 12-5v-9" ${T}/>
    <g class="ic-columpio"><path d="M41 21v9" ${T}/><circle cx="41" cy="32" r="2.4" fill="currentColor"/></g>`)},

  regalo: {nombre:'Regalo', svg: svg(`
    <path d="M10 22h28v16H10z" ${T}/><path d="M24 22v16" ${T}/>
    <g class="ic-tapa"><path d="M7 15h34v7H7z" ${T}/>
    <path d="M24 15c-5 0-8-2-8-4.5S19 7 24 15Zm0 0c5 0 8-2 8-4.5S29 7 24 15Z" ${T}/></g>`)},

  corazon: {nombre:'Corazón', svg: svg(`
    <g class="ic-late"><path d="M24 38S8 29 8 19a8 8 0 0 1 16-3 8 8 0 0 1 16 3c0 10-16 19-16 19Z" ${T}/></g>`)},

  cohete: {nombre:'Cohete', svg: svg(`
    <g class="ic-despega"><path d="M24 6c6 5 9 12 9 19l-4 6h-10l-4-6c0-7 3-14 9-19Z" ${T}/>
    <circle cx="24" cy="20" r="3.4" ${T}/>
    <path d="M15 27l-5 5 1 6 5-4M33 27l5 5-1 6-5-4" ${T}/></g>
    <g class="ic-llama"><path d="M24 33c2.5 2.5 2.5 6 0 9-2.5-3-2.5-6.5 0-9Z" ${T}/></g>`)},

  trofeo: {nombre:'Trofeo', svg: svg(`
    <path d="M14 8h20v10a10 10 0 0 1-20 0V8Z" ${T}/>
    <path d="M14 11H8v3a7 7 0 0 0 6 7M34 11h6v3a7 7 0 0 1-6 7M20 28h8v6h-8zM14 40h20" ${T}/>
    <path d="M18 34h12l2 6H16l2-6Z" ${T}/>
    <g class="ic-brillo"><path d="M19 12v8" ${T} stroke-width="2.6" stroke-opacity=".75"/></g>`)},

  grafica: {nombre:'Gráfica', svg: svg(`
    <path d="M8 40h32" ${T}/>
    <g class="ic-barra"><path d="M14 36V26" ${T} stroke-width="5"/></g>
    <g class="ic-barra ic-d2"><path d="M24 36V16" ${T} stroke-width="5"/></g>
    <g class="ic-barra ic-d3"><path d="M34 36V22" ${T} stroke-width="5"/></g>`)}
};

/* ---------- Lottie opcional: archivos que el usuario pone en iconos/ ---------- */
let LOTTIE = null;
export let IMPORTADOS = null;
const animaciones = new Set();

export async function cargaManifiesto(){
  if (IMPORTADOS) return IMPORTADOS;
  try {
    const r = await fetch('./iconos/manifiesto.json?v=1', {cache:'no-store'});
    const j = r.ok ? await r.json() : null;
    IMPORTADOS = Array.isArray(j && j.iconos) ? j.iconos : [];
  } catch(e) { IMPORTADOS = []; }
  return IMPORTADOS;
}
async function cargaLottie(){
  if (LOTTIE !== null) return LOTTIE;
  if (!(await cargaManifiesto()).length) return (LOTTIE = false);
  await new Promise(ok => {
    const sc = document.createElement('script');
    sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie.min.js';
    sc.onload = ok; sc.onerror = ok;
    document.head.appendChild(sc);
  });
  return (LOTTIE = self.lottie || false);
}

/* ---------- lo que usa el resto de la app ---------- */
export const grupos = () => ({
  ...EMOJIS,
  'Animados': Object.keys(MOVS).map(k => 'mov:' + k),
  ...(IMPORTADOS && IMPORTADOS.length ? {'Importados': IMPORTADOS.map(i => 'anim:' + i.id)} : {})
});

export function icono(m){
  const e = m && m.emoji;
  if (typeof e !== 'string') return '';
  if (e.startsWith('mov:')) {
    const d = MOVS[e.slice(4)];
    return d ? `<span class="inline-block h-[1.5em] w-[1.5em] align-middle">${d.svg}</span>` : '🐷';
  }
  if (e.startsWith('anim:'))
    return `<span class="inline-block h-[1.6em] w-[1.6em] align-middle" data-anim="${esc(e.slice(5))}"></span>`;
  return esc(e);
}

/* las instancias que ya salieron de pantalla se destruyen: si no, cada
   render deja una animación viva corriendo en memoria */
export function podaAnimados(){
  for (const a of [...animaciones])
    if (!a.wrapper || !document.body.contains(a.wrapper)) {
      try { a.destroy(); } catch(e) {}
      animaciones.delete(a);
    }
}
export async function montaAnimados(){
  podaAnimados();
  if (!document.querySelector('[data-anim]:not([data-listo])')) return;
  const L = await cargaLottie(), man = await cargaManifiesto();
  for (const n of document.querySelectorAll('[data-anim]:not([data-listo])')) {
    const def = man.find(i => i.id === n.dataset.anim);
    if (!L || !def) { n.textContent = '🐷'; n.removeAttribute('data-anim'); continue; }
    n.dataset.listo = '1';
    try {
      const a = L.loadAnimation({container:n, renderer:'svg', loop:true, autoplay:true,
        path:'./iconos/' + def.archivo});
      a.addEventListener('data_failed', () => { n.textContent = '🐷'; });
      animaciones.add(a);
    } catch(e) { n.textContent = '🐷'; }
  }
}
