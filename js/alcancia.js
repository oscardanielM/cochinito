/* From Uiverse.io by Juanes200122 - https://uiverse.io/Juanes200122/great-starfish-26
   MIT License, Copyright (c) Juanes200122 (Juan Esteban)

   Adaptado: del loader original se conservan la caja isométrica, los aros
   que rebotan y las partículas; lo que era un degradado fijo ahora es un
   montón de monedas cuya altura sigue el avance de la meta. Al llegar al
   tope sale copete y destello.                                            */
import { esc } from './util.js';

const FONDO = 60;          // profundidad de la caja, en unidades del viewBox
let n = 0;

export function alcanciaHTML(tono, clave){
  const id = 'a' + (++n);
  return `
<div class="alcancia" data-k="${esc(clave)}" style="--tono:${esc(tono)}">
  <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <clipPath id="hueco${id}"><polygon points="100,70 150,100 100,130 50,100"/></clipPath>
      <linearGradient id="fondo${id}" x1="0" y1="0" x2=".2" y2="1">
        <stop offset=".2" stop-color="#0A1724"/><stop offset="1" stop-color="#1B3346"/>
      </linearGradient>
      <linearGradient id="luz${id}" x1="0" y1="0" x2=".1" y2="1">
        <stop class="luz0" offset=".2"/><stop class="luz1 umbral" offset="1"/>
      </linearGradient>
    </defs>

    <!-- los aros que rebotan del original, aquí como base -->
    <polygon class="aro aro1" points="100,158 156,180 100,202 44,180"/>
    <polygon class="aro aro2" points="100,150 172,180 100,210 28,180"/>

    <!-- interior visto por el hueco -->
    <polygon fill="url(#fondo${id})" points="100,70 150,100 100,130 50,100"/>

    <!-- el montón de monedas: sube y baja con el avance -->
    <g clip-path="url(#hueco${id})">
      <g class="monton">
        <polygon class="cara" points="100,-30 150,0 100,30 50,0"/>
        <g class="monedas">
          <ellipse cx="100" cy="-12" rx="10" ry="5.5"/>
          <ellipse cx="78"  cy="2"   rx="9"  ry="5"/>
          <ellipse cx="122" cy="2"   rx="9"  ry="5"/>
          <ellipse cx="100" cy="16"  rx="8"  ry="4.5"/>
          <ellipse cx="86"  cy="-20" rx="6"  ry="3.5"/>
        </g>
      </g>
    </g>

    <!-- copete: sólo cuando la meta está llena -->
    <g class="copete">
      <ellipse cx="100" cy="64" rx="11" ry="6"/>
      <ellipse cx="84"  cy="72" rx="9"  ry="5"/>
      <ellipse cx="116" cy="72" rx="9"  ry="5"/>
      <ellipse cx="100" cy="56" rx="7"  ry="4"/>
    </g>

    <!-- paredes de enfrente -->
    <polygon fill="#0D1B2A" points="50,100 100,130 100,190 50,160"/>
    <polygon fill="#060F1A" points="100,130 150,100 150,160 100,190"/>
    <polygon fill="url(#luz${id})" points="50,100 100,130 100,190 50,160"/>
    <polygon class="canto" points="100,130 100,190"/>

    <!-- borde del hueco -->
    <polygon class="borde" points="100,70 150,100 100,130 50,100"/>

    <!-- partículas, del original -->
    <rect class="chispa ch1" x="62" y="58" width="5" height="5"/>
    <rect class="chispa ch2" x="138" y="66" width="6" height="6"/>
    <rect class="chispa ch3" x="118" y="44" width="3" height="3"/>

    <!-- moneda que entra al abonar -->
    <g class="entrante"><ellipse cx="100" cy="46" rx="11" ry="6"/></g>
  </svg>
</div>`;
}

/* 0 = vacía, 1 = al tope. El montón se traslada; la transición hace el resto. */
export function ponNivel(cont, clave, p){
  const el = cont && cont.querySelector('.alcancia');
  if (!el) return;
  const v = Math.max(0, Math.min(1, p));
  el.classList.toggle('lleno', v >= 1);
  const monton = el.querySelector('.monton');
  /* un cuadro de espera para que el elemento recién creado anime desde
     vacío en vez de aparecer ya lleno */
  requestAnimationFrame(() => {
    monton.style.transform = `translateY(${100 + FONDO * (1 - v)}px)`;
  });
}

export function animaMoneda(cont){
  const el = cont && cont.querySelector('.alcancia');
  if (!el) return;
  el.classList.remove('cae');
  void el.offsetWidth;
  el.classList.add('cae');
  setTimeout(() => el.classList.remove('cae'), 1100);
}
