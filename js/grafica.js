/* ============================================================
   Gráfica de área, SVG a mano. Curva Catmull-Rom pasada a bézier.
   ============================================================ */
import { $, esc, corto } from './util.js';
import { flujo } from './datos.js';

export const graf = { vista:'ahorro', rango:'semana', marca:-1 };
export const RANGOS = {semana:'Semana', mes:'Mes', anio:'Año'};
const DIAS = ['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'];
const MESES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

function serie(){
  const f = flujo();
  const n = graf.rango === 'semana' ? 7 : graf.rango === 'mes' ? 30 : 12;
  const cortes = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    if (graf.rango === 'anio') { d.setDate(1); d.setMonth(d.getMonth() - i + 1); d.setDate(0); }
    else d.setDate(d.getDate() - i);
    d.setHours(23,59,59,999);
    cortes.push(d);
  }
  return cortes.map((d, i) => {
    const hasta = f.filter(v => v.t <= +d);
    const valor = graf.vista === 'retiros'
      ? hasta.reduce((a,v) => a + v.salida, 0)
      : hasta.reduce((a,v) => a + v.neto, 0);
    const et = graf.rango === 'anio' ? MESES[d.getMonth()] : graf.rango === 'mes' ? String(d.getDate()) : DIAS[d.getDay()];
    return {etiqueta: et, valor, mostrar: graf.rango === 'mes' ? i % 6 === 0 || i === 29 : true};
  });
}

function suave(p){
  if (p.length < 2) return '';
  let d = `M${p[0][0]},${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i-1] || p[i], b = p[i], c = p[i+1], e = p[i+2] || c;
    d += ` C${b[0]+(c[0]-a[0])/6},${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6},${c[1]-(e[1]-b[1])/6} ${c[0]},${c[1]}`;
  }
  return d;
}

export function dibujaGrafica(){
  const d = serie(), W = 380, H = 150, px = 10;
  const max = Math.max(1, ...d.map(p => p.valor)), min = Math.min(0, ...d.map(p => p.valor));
  const X = i => px + i * (W - 2*px) / Math.max(1, d.length - 1);
  const Y = v => H - 16 - (v - min) / ((max - min) || 1) * (H - 44);
  const pts = d.map((p,i) => [X(i), Y(p.valor)]);
  if (graf.marca < 0 || graf.marca >= d.length) graf.marca = d.length - 1;
  const m = graf.marca, linea = suave(pts);

  $('#grafica').innerHTML = `
    <svg id="svgGraf" viewBox="0 0 ${W} ${H+22}" class="w-full touch-none select-none" role="img" aria-label="Evolución">
      <defs><linearGradient id="gArea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#22D3EE" stop-opacity=".45"/>
        <stop offset="1" stop-color="#22D3EE" stop-opacity="0"/></linearGradient></defs>
      <path d="${linea} L${X(d.length-1)},${H} L${X(0)},${H} Z" fill="url(#gArea)"/>
      <path d="${linea}" fill="none" stroke="#22D3EE" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="${X(m)}" y1="22" x2="${X(m)}" y2="${H}" stroke="#E6F1F8" stroke-opacity=".22" stroke-width="1" stroke-dasharray="3 4"/>
      <circle cx="${X(m)}" cy="${Y(d[m].valor)}" r="5" fill="#FFFFFF" stroke="#22D3EE" stroke-width="2.5"/>
      <g transform="translate(${Math.max(34, Math.min(W-34, X(m)))},12)">
        <rect x="-33" y="-11" width="66" height="22" rx="11" fill="#122636"/>
        <text x="0" y="4" text-anchor="middle" font-size="11" font-weight="800" fill="#E6F1F8">${esc(corto(d[m].valor))}</text>
      </g>
      ${d.map((p,i) => p.mostrar ? `<text x="${X(i)}" y="${H+16}" text-anchor="middle" font-size="10" font-weight="700"
         fill="${i===m?'#22D3EE':'#FFFFFF'}" fill-opacity="${i===m?1:.45}">${esc(p.etiqueta)}</text>` : '').join('')}
    </svg>`;

  const svg = $('#svgGraf');
  const sigue = ev => {
    const r = svg.getBoundingClientRect(), u = (ev.clientX - r.left) / r.width * W;
    let mejor = 0;
    d.forEach((_,i) => { if (Math.abs(X(i) - u) < Math.abs(X(mejor) - u)) mejor = i; });
    if (mejor !== graf.marca) { graf.marca = mejor; dibujaGrafica(); }
  };
  svg.addEventListener('pointermove', sigue);
  svg.addEventListener('pointerdown', sigue);
}
