/* ============================================================
   Arranque: conecta los módulos y levanta la app.
   ============================================================ */
import { $, leeSesion } from './util.js';
import { app } from './datos.js';
import { alcanciaHTML, ponNivel } from './alcancia.js';
import { cargaManifiesto, montaAnimados } from './iconos.js';
import { graf } from './grafica.js';
import { render, pausarTodas } from './tablero.js';
import { conectaLogin, entrar } from './login.js';
import { abrirMeta, abrirDatos, abrirUnirse } from './modales.js';
import { montaNav } from './vistas.js';

conectaLogin();
montaNav();
import { LS } from './util.js';
const K_PLEGADO = 'cochinito:menu-plegado';
for (const id of ['#btnNueva', '#btnNuevaTop', '#btnNuevaLat'])
  $(id).onclick = () => abrirMeta();

/* el menú recuerda si lo dejaste plegado */
const barra = $('#barraLat');
if (LS.get(K_PLEGADO) === '1') barra.classList.add('plegado');
$('#btnPlegar').onclick = () => {
  const plegado = barra.classList.toggle('plegado');
  LS.set(K_PLEGADO, plegado ? '1' : '0');
  $('#btnPlegar').title = plegado ? 'Desplegar el menú' : 'Plegar el menú';
};
$('#btnRespaldo').onclick = abrirDatos;
$('#btnDatosMovil').onclick = abrirDatos;
$('#btnPausarTodas').onclick = pausarTodas;
$('#btnUnirse').onclick = abrirUnirse;

document.querySelectorAll('[data-vista]').forEach(b => b.onclick = () => {
  graf.vista = b.dataset.vista;
  document.querySelectorAll('[data-vista]').forEach(x => {
    x.classList.toggle('bg-acento', x === b);
    x.classList.toggle('text-nieve', x === b);
    x.classList.toggle('text-ceniza', x !== b);
  });
  graf.marca = -1; render();
});
document.querySelector('[data-vista="ahorro"]').classList.add('bg-acento','text-nieve');
document.querySelector('[data-vista="retiros"]').classList.add('text-ceniza');

function pinta(){
  $('#pigLogin').innerHTML  = alcanciaHTML('#22D3EE', 'login');
  $('#pigHeader').innerHTML = alcanciaHTML('#22D3EE', 'header');
  $('#pigMovil').innerHTML  = alcanciaHTML('#22D3EE', 'movil');
  $('#pigHero').innerHTML   = alcanciaHTML('#22D3EE', 'hero');
  ponNivel($('#pigLogin'),  'login',  .58);
  ponNivel($('#pigHeader'), 'header', .72);
  ponNivel($('#pigMovil'),  'movil',  .72);
  if (app.usuario) render();
}

pinta();
const sesion = leeSesion();
if (sesion && sesion.usuario) entrar(sesion.usuario, sesion.nombre, sesion.admin);

cargaManifiesto().then(() => montaAnimados());