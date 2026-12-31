/* ============================================================
   Utilidades sueltas
   ============================================================ */
export const $ = (s, r=document) => r.querySelector(s);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const pl = (n, s, p) => n + ' ' + (n === 1 ? s : p);
export const uid = p => p + Math.random().toString(36).slice(2, 9);

export const dinero = n => {
  const dec = Math.abs(n % 1) > 0.004 ? 2 : 0;
  return new Intl.NumberFormat('es-MX', {style:'currency', currency:'MXN', minimumFractionDigits:dec, maximumFractionDigits:dec}).format(n);
};
export const corto = n => Math.abs(n) >= 1000 ? '$' + (n/1000).toFixed(n % 1000 ? 1 : 0) + 'k' : dinero(n);
export const fecha = iso => new Date(iso).toLocaleDateString('es-MX', {day:'numeric', month:'short', year:'numeric'});
export const fechaHora = iso => new Date(iso).toLocaleString('es-MX', {day:'numeric', month:'short', hour:'numeric', minute:'2-digit'});

const memoria = {};

const aHex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2,'0')).join('');
const deHex = h => new Uint8Array((h.match(/../g) || []).map(x => parseInt(x,16)));

export async function sha256(txt){
  return aHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)));
}
export const nuevaSal = () => aHex(crypto.getRandomValues(new Uint8Array(16)));

/* PBKDF2 en vez de un hash suelto: el archivo de usuarios es público, y
   con SHA-256 a secas se pueden probar millones de contraseñas por
   segundo. Con 210 mil iteraciones cada intento cuesta, que es justo lo
   que se busca. La sal evita que dos contraseñas iguales se vean igual
   y que sirvan las tablas precalculadas.                               */
export const ITERACIONES = 210000;
export async function derivaClave(usuario, clave, sal, iter = ITERACIONES){
  const base = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(usuario.toLowerCase() + ':' + clave), 'PBKDF2', false, ['deriveBits']);
  return aHex(await crypto.subtle.deriveBits(
    {name:'PBKDF2', salt: deHex(sal), iterations: iter, hash:'SHA-256'}, base, 256));
}

/* Acepta también el formato viejo (SHA-256 sin sal) para no dejar fuera
   a quien ya tenía cuenta. */
export async function verificaClave(usuario, clave, reg){
  if (!reg) return false;
  if (reg.sal) return await derivaClave(usuario, clave, reg.sal, reg.iter || ITERACIONES) === reg.hash;
  return await sha256(usuario.toLowerCase() + ':' + clave) === reg.hash;
}
export async function nuevoRegistro(usuario, clave, extra = {}){
  const sal = nuevaSal();
  return {...extra, sal, iter: ITERACIONES, hash: await derivaClave(usuario, clave, sal)};
}

/* La sesión: en localStorage si pidió que la recuerden, y si no en
   sessionStorage, que se vacía al cerrar la pestaña. */
export const SESION = 'cochinito:sesion';
export function guardaSesion(obj, recordar){
  const txt = JSON.stringify(obj);
  try {
    if (recordar) { localStorage.setItem(SESION, txt); sessionStorage.removeItem(SESION); }
    else { sessionStorage.setItem(SESION, txt); localStorage.removeItem(SESION); }
  } catch(e) { memoria[SESION] = txt; }
}
export function leeSesion(){
  try { return JSON.parse(sessionStorage.getItem(SESION) || localStorage.getItem(SESION) || 'null'); }
  catch(e) { try { return JSON.parse(memoria[SESION] || 'null'); } catch(x) { return null; } }
}
export function borraSesion(){
  try { localStorage.removeItem(SESION); sessionStorage.removeItem(SESION); } catch(e) {}
  delete memoria[SESION];
}

/* localStorage tolerante: si el navegador lo bloquea, la app sigue viva en memoria */
export const LS = {
  get(k){ try { return localStorage.getItem(k); } catch(e) { return memoria[k] ?? null; } },
  set(k,v){ try { localStorage.setItem(k,v); } catch(e) { memoria[k] = v; } },
  del(k){ try { localStorage.removeItem(k); } catch(e) { delete memoria[k]; } }
};

export function confeti(color){
  const cols = [color, '#22D3EE', '#F5A524', '#E6F1F8'], c = $('#confeti');
  for (let i = 0; i < 80; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + 'vw';
    p.style.top = '-20px';
    p.style.background = cols[i % cols.length];
    p.style.animationDuration = (1.6 + Math.random() * 1.4) + 's';
    p.style.animationDelay = (Math.random() * .35) + 's';
    c.appendChild(p);
    setTimeout(() => p.remove(), 3400);
  }
}
