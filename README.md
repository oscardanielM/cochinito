# Cochinito — metas de ahorro

Sitio estático. No necesita servidor, backend ni base de datos.

```
/
├── index.html            ← sólo el marcado
├── css/
│   └── estilos.css       ← lo que Tailwind no cubre, y los íconos animados
├── js/
│   ├── app.js            ← arranque: conecta todo
│   ├── util.js           ← $, formato de dinero y fechas, localStorage tolerante
│   ├── datos.js          ← modelo: metas, bóveda, migración, persistencia
│   ├── login.js          ← entrada y cuentas
│   ├── vistas.js         ← navegación lateral y cambio de sección
│   ├── tablero.js        ← pintado de las vistas
│   ├── modales.js        ← meta, detalle, bóveda, mis datos, celebración
│   ├── grafica.js        ← la gráfica de área
│   ├── iconos.js         ← emojis, íconos animados propios y Lottie
│   └── alcancia.js       ← la alcancía que se llena (SVG + CSS)
├── iconos/
│   └── manifiesto.json   ← íconos Lottie que agregues tú
├── datos/
│   └── usuarios.json     ← "base de datos" de usuarios
├── .nojekyll             ← le dice a GitHub Pages que no procese nada
├── .gitignore
└── README.md
```

> **Ojo:** son módulos ES, así que **no funciona abriendo `index.html` de un
> doble clic** (`file://` bloquea los `import`). En GitHub Pages va perfecto.
> Para probar en local, levanta cualquier servidor estático:
> `python3 -m http.server` y entra a `http://localhost:8000`.

## Subirlo a GitHub Pages

El contenido de esta carpeta va **en la raíz del repositorio**, no dentro de otra
carpeta: `index.html` tiene que quedar arriba del todo.

1. Crea un repositorio (por ejemplo `cochinito`). Puede ser público o privado;
   para Pages gratis tiene que ser **público**.
2. Sube estos archivos a la raíz. Por web: *Add file → Upload files*, arrastra
   todo y confirma. Por consola:

   ```bash
   cd cochinito
   git init -b main
   git add .
   git commit -m "Cochinito"
   git remote add origin https://github.com/TU_USUARIO/cochinito.git
   git push -u origin main
   ```
3. En el repositorio: *Settings → Pages*. En **Source** elige *Deploy from a
   branch*, rama `main`, carpeta `/ (root)`, y guarda.
4. Un par de minutos después queda en `https://TU_USUARIO.github.io/cochinito/`.

Las rutas del proyecto son relativas (`./css/…`, `./js/…`), así que funciona
igual en la raíz del dominio que dentro de una subcarpeta como `/cochinito/`.

Si arrastras los archivos por la web y no ves `.nojekyll`, es porque el sistema
esconde los archivos que empiezan con punto. No pasa nada: ningún archivo del
proyecto empieza con `_`, que es lo único que Jekyll se saltaría.

### Antes de que lo use alguien más

El archivo `datos/usuarios.json` queda **público**: cualquiera con la dirección del
repositorio puede leerlo. Ahí no hay contraseñas, sólo sus hashes con PBKDF2, pero
conviene que cambies las tres cuentas de prueba por las tuyas antes de compartir el
enlace. El generador al pie de la pantalla de entrada te escribe la línea lista
para pegar.

Y lo de siempre, que no se te olvide: cada quien guarda sus ahorros en **su propio
navegador**. Si entra desde otro equipo, empieza en blanco. Eso se arregla con un
servidor detrás, no aquí.

## Publicar en GitHub Pages

1. Sube estos archivos a la raíz del repo (o a `/docs`).
2. *Settings → Pages → Source*: rama `main`, carpeta `/ (root)`.
3. En un minuto queda en `https://TU-USUARIO.github.io/TU-REPO/`.

Todas las rutas del proyecto son relativas, así que funciona igual en la raíz
del dominio o dentro de una subcarpeta. No hay ruteo por URL, así que tampoco
hace falta `404.html`.

## Usuarios

`datos/usuarios.json`:

```json
{
  "usuarios": {
    "demo": { "nombre": "Demo", "hash": "7b11eed5..." }
  }
}
```

El `hash` es **SHA-256 de `usuario_en_minúsculas + ":" + contraseña`**.

Para agregar a alguien, abre la app, despliega *"Generar hash para el archivo de
usuarios"* al pie del login, escribe usuario y contraseña, y pega la línea que
te devuelve dentro de `"usuarios"`. Luego haz commit del JSON.

Usuarios de ejemplo que vienen incluidos:

| usuario    | contraseña |
|------------|------------|
| `demo`     | `demo1234` |
| `invitado` | `1234`     |

Bórralos antes de usar esto en serio.

> **Esto no es seguridad.** En un sitio estático el archivo de usuarios es
> público: cualquiera puede abrir `datos/usuarios.json` y ver los hashes, y
> cualquiera puede leer el JavaScript y saltarse la pantalla de login. Sirve
> como puerta para que cada quien tenga su espacio, no para proteger nada.
> No pongas aquí contraseñas que uses en otro lado.

## Estructura de pantalla

Una sola ventana: barra lateral fija a la izquierda y el contenido a la
derecha, con cinco secciones que se intercambian sin recargar.

| sección | qué trae |
|---|---|
| Inicio | ahorro total, las dos bolsas, accesos a metas, gráfica y últimos movimientos |
| Metas | todas las metas activas en rejilla, con pausar todas |
| Bóveda | el disponible, el formulario de retiro y su historial |
| Medallas | las metas cumplidas |
| Movimientos | el historial completo, metas y bóveda juntos |

La sección vive en el hash (`#metas`, `#boveda`…), así que el botón de atrás
del navegador funciona y puedes mandar un enlace a una sección concreta. En
pantallas menores a `lg` la barra lateral se esconde y aparece una barra
inferior con los mismos cinco accesos.

### La barra lateral

Es un panel flotante con esquinas redondeadas, no una columna pegada al borde.
De arriba abajo: ficha del usuario, los cinco accesos con su ícono en tile
propio, la lista de metas activas con su avance, una cajita que dice cuál está
más cerca, el botón de nueva meta y al pie Mis datos / Salir.

Se pliega a sólo íconos con el botón redondo del borde, y recuerda cómo la
dejaste (`cochinito:menu-plegado`). El estado plegado es CSS puro: `#barraLat.plegado`
cambia el ancho y esconde todo lo que lleve la clase `lateral-txt`.

Un detalle que costó un intento: el panel hace scroll él mismo
(`overflow-y-auto`) en vez de dejar que la lista de metas se estire con
`flex-1`. Con `flex-1`, en pantallas bajas el resto del contenido se come el
espacio y la lista queda con cero de alto — se veía como si no existiera.

## Administrador

Una cuenta con `"admin": true` en `datos/usuarios.json` ve una sección más,
**Usuarios**, con todas las cuentas: su origen (del archivo o creadas en este
navegador), cuánto lleva ahorrado cada una, cuántas metas y medallas tiene y
cuándo fue su último movimiento.

Qué puede borrar:

- **Cuentas creadas en el navegador**: se eliminan completas, con sus ahorros y
  sus códigos de meta.
- **Cuentas del archivo** (`demo`, `invitado`…): se dan de baja. Dejan de poder
  entrar, se les borran los ahorros y quedan marcadas en la lista; se pueden
  reactivar. La cuenta en sí vive en `datos/usuarios.json`, que es parte del
  repositorio, así que para quitarla del proyecto hay un botón que **copia el
  JSON ya sin ella**: lo pegas en el archivo y haces commit. También está la
  opción de sólo borrarle los ahorros y dejarla activa.
- Su propia cuenta, no. Evita quedarse fuera por un clic.

La lista de bajas vive en `cochinito:bajas` y es por navegador, como todo lo
demás.

Viene uno de ejemplo: **admin** / `admin1234`. Cámbialo o bórralo.

> **Esto no es seguridad.** El rol sale de un archivo público y todo corre en
> el navegador de cada quien: cualquiera que tenga el repositorio puede darse
> el rol, y cualquiera con las herramientas del navegador puede saltárselo.
> Sirve para ordenar el trabajo. Una barrera de verdad necesita que un servidor
> decida quién puede qué, y eso va de la mano del backend que menciona la
> sección anterior. El aviso también está dentro de la app, no sólo aquí.

## Códigos de meta y aportaciones

Cada meta tiene un **código de 10 dígitos** (se ve en su tarjeta y en su
detalle, con botón de copiar). Con ese código, otra cuenta entra a la meta
desde *Metas → Entrar con código*: la ve en "Compartidas conmigo" y puede
**aportar**, pero no retirar, editar ni pausar. Eso es cosa del dueño.

Cada movimiento guarda quién lo hizo, así que el detalle de la meta y la
sección **Aportaciones** de la bóveda muestran cuánto puso cada persona. Un
retiro se le descuenta a quien lo hizo, no al bote común.

El dinero no se cuenta dos veces: lo que aportas a la meta de alguien más
**no** es tu patrimonio, es de la meta; y cuando esa meta se cumple, su dinero
cae en la bóveda **del dueño**, no en la tuya.

> ### Hasta dónde llega esto
>
> El código funciona **entre cuentas del mismo navegador**, porque todas leen
> el mismo `localStorage`. Sirve para una tablet o computadora que comparten
> varias personas de una casa.
>
> **No cruza dispositivos.** Si la otra persona abre la app en su celular, su
> navegador no tiene manera de ver tus datos: la app no tiene servidor. Un
> código por sí solo no transporta nada.
>
> Para que sí funcione entre dispositivos hace falta un backend. Lo mínimo
> sería una base con dos tablas (`metas` y `movimientos`) y un endpoint que
> resuelva el código; con un servicio como Supabase o Firebase en su capa
> gratuita se resuelve sin servidor propio. En el código, lo único que habría
> que reemplazar son `metaAjena()`, `resuelve()` y `guardar()` en
> `js/datos.js`: el resto de la app no se entera de dónde vienen los datos.

## Empezar de cero

En **Mis datos**, al final, hay una caja marcada en naranja: borra todas las
metas, las medallas y el contenido de la bóveda, y deja la cuenta como recién
creada. La sesión no se cierra; los datos sí se van.

El botón nace apagado y sólo se enciende si escribes `BORRAR`. No es por
ceremonia: es irreversible y está a dos centímetros del botón de copiar
respaldo, así que un clic mal dado te costaría todo el historial. Por eso el
respaldo está arriba en el mismo diálogo, para copiarlo antes.

## Reglas del dinero

El dinero vive en **dos bolsas** y nunca en las dos a la vez:

- **En metas** — lo que sigues juntando. No se retira desde aquí: se retira meta
  por meta, y sólo mientras la meta no esté cumplida. La tarjeta es de sólo
  lectura a propósito.
- **Bóveda** — lo que ya liberó una meta cumplida. De aquí sí se retira libre,
  en parte o todo.

Al tocar el objetivo, la meta se cierra sola en el mismo abono: queda
**bloqueada** (ni abonos ni retiros), deja una **medalla** con su nombre, el monto
y los días que tomó, y su saldo pasa a la bóveda como un ingreso.

El detalle que importa en el código: una meta cumplida **deja de contar** en "en
metas". Si contara, el mismo dinero aparecería en las dos bolsas y el patrimonio
saldría al doble. Por eso:

```js
enMetas    = Σ saldo(meta)  donde estado ≠ 'cumplida'
boveda     = Σ ingresos − Σ retiros
patrimonio = enMetas + boveda
```

Y por lo mismo, la gráfica de ahorro ignora los ingresos a la bóveda: son
traspasos internos, no dinero nuevo. Si los sumara, el patrimonio daría un salto
falso cada vez que cumples una meta.

`liberaAlaBoveda()` es idempotente (comprueba `origen === meta.id` antes de
escribir), así que migrar, restaurar un respaldo o recargar no duplican nada.
Hay pruebas de todo esto; si tocas el modelo, vale la pena repetirlas a mano.

**Pausa.** Una meta en pausa no acepta abonos pero sí permite retirar —la pausas
justamente cuando necesitas el dinero—. Hay pausa individual en el detalle y
"Pausar todas" / "Reanudar todas" junto a la lista de metas.

**Datos viejos.** `migra()` convierte el formato anterior al vuelo: marca como
cumplidas las metas ya rebasadas, les pone fecha a partir de su último
movimiento y libera su dinero a la bóveda. Correr `migra()` dos veces no cambia
nada.

## Paleta y tipografía

Azul marino casi negro con cian como color de dato, al estilo de un panel de
analítica. En `tailwind.config` dentro de `index.html`:

| token | valor | uso |
|---|---|---|
| `noche` | `#050B14` | fondo de la ventana |
| `carbon` | `#0A1724` | paneles y tarjetas |
| `humo` | `#122636` | campos, píldoras, tiles |
| `linea` | `#1B3346` | el borde fino de los paneles |
| `acento` | `#22D3EE` | cifras importantes y lo accionable |
| `acento2` | `#67E8F9` | realces |
| `ambar` | `#F5A524` | **logro**: medallas y metas cumplidas |
| `verde` | `#34D399` | **entra dinero**: abonos e ingresos |
| `rosa` | `#F43F5E` | **cuidado**: sólo la zona de borrado |
| `nieve` | `#E6F1F8` | texto principal |
| `ceniza` | `#7A93A8` | texto secundario y salidas de dinero |

Dos decisiones que vienen de la referencia y conviene respetar:

- **Las cifras grandes van en color sobre tarjeta oscura**, no en tarjetas
  rellenas de color. Así el ahorro total y el disponible de la bóveda saltan a
  la vista sin que la pantalla se vuelva un bloque de color.
- **Cada color significa algo** y no se reparte por gusto: cian lo accionable y
  los datos, ámbar los logros, verde lo que entra, rosa sólo el borrado
  irreversible. El día que uses cian para algo decorativo, deja de señalar.

Sobre cian o ámbar el texto va en `#04121A`, nunca en blanco: blanco sobre
`#22D3EE` da 2:1 de contraste y no pasa ningún criterio de legibilidad.

Los cuatro colores que puede tomar una meta son `#22D3EE`, `#F5A524`, `#34D399`
y `#7A93A8` (`COLORES` en `js/modales.js`).

La tipografía es **Manrope**, de Google Fonts, cargada en el `<head>` con
`preconnect` a `fonts.gstatic.com` para que la fuente empiece a bajar sin
esperar al CSS. Está declarada como la familia `sans` de Tailwind, así que
aplica a todo sin clases extra; detrás quedan las de sistema por si no carga.

## Íconos

Tres tipos, todos en `js/iconos.js`:

- **Emojis**, agrupados por categoría (Viajes, Casa, Transporte, Estudio, Salud,
  Gustos, Dinero). Agregar uno es meterlo al arreglo que toque.
- **Animados propios**, en la categoría *Animados*: doce íconos de línea hechos
  con SVG y `@keyframes` de CSS, sin ninguna dependencia. Heredan el color del
  texto, así que se ven bien lo mismo sobre gris que sobre naranja, y se apagan
  solos con `prefers-reduced-motion`. Una meta los guarda como `mov:<id>`.
- **Lottie importados**, si los pones tú. Ver abajo.

### Lottie (opcional)

Además de los emojis, una meta puede usar un ícono animado. La app lee
`iconos/manifiesto.json`:

```json
{ "iconos": [ { "id": "ahorro", "nombre": "Ahorro", "archivo": "ahorro.json" } ] }
```

Con al menos una entrada aparece la categoría **Animados** en el selector de
íconos, y la meta guarda `anim:<id>` en lugar del emoji.

Para agregar uno, por ejemplo de [Lordicon](https://lordicon.com/free-pro):

1. Descarga el ícono en formato **Lottie (.json)** — no GIF ni SVG.
2. Guárdalo en `iconos/`, digamos `ahorro.json`.
3. Agrega su línea al arreglo `iconos` del manifiesto.
4. Entra a la app, crea o edita una meta y elígelo en **Animados**.

Detalles de cómo está armado:

- El reproductor (`lottie-web`, desde cdnjs) **sólo se descarga si el manifiesto
  trae entradas**. Si la carpeta no existe o la lista está vacía, no se pide
  nada a la red y todo sigue igual con emojis.
- Si un archivo falta o no carga, ese ícono cae a 🐷 en vez de dejar un hueco.
- Todos corren en bucle. Probé a dejarlos quietos en un cuadro fijo y no
  funciona de forma general: depende de cómo exportó cada quien su archivo y
  varios terminan en blanco.
- Al redibujar se destruyen las instancias que ya no están en pantalla
  (`podaAnimados`), porque si no cada render deja una animación viva corriendo.

> **Sobre la licencia.** No pude revisar los términos de Lordicon: en la sesión
> donde se armó esto no había acceso a internet. Su nivel gratuito
> históricamente pide atribución con enlace, pero eso puede haber cambiado.
> Léelo antes de subir sus archivos a un repo público: la app queda lista, la
> decisión sobre qué archivos distribuyes es tuya.

## La alcancía

Es una caja isométrica que se llena de monedas conforme avanza la meta: vacía
al 0%, al ras del borde al 100%, y con copete de monedas asomando cuando está
cumplida. Al abonar cae una moneda por el hueco y el borde da un golpe de luz.

Está adaptada del loader **great-starfish-26** de
[Juanes200122](https://uiverse.io/Juanes200122/great-starfish-26) (licencia MIT,
el crédito va en la cabecera de `js/alcancia.js`). Del original se conservan la
caja isométrica, los aros que rebotan y las partículas; lo que era un degradado
fijo pasó a ser el montón de monedas.

Cómo funciona el llenado, por si lo tocas:

- El hueco superior es un rombo y hace de `clipPath`. Dentro va el montón, cuya
  cara superior es otro rombo del mismo tamaño. Subir el nivel es **trasladar
  ese grupo hacia arriba**: al 100% coincide exacto con el borde, al 0% queda
  60 unidades más abajo y el recorte lo esconde entero. No hay que recalcular
  puntos, así que la transición es una sola propiedad CSS.
- El color lo pone la meta, por la variable `--tono`. Las monedas son elipses
  blancas a baja opacidad encima, así que funcionan con cualquier color sin
  tener que definir tonos aparte.
- Hay un cuadro de espera (`requestAnimationFrame`) antes de aplicar el nivel,
  para que un elemento recién creado anime desde vacío en vez de aparecer lleno.

### Nota: esto reemplazó al cochinito 3D

Antes esta pieza era un cochinito modelado con three.js. Se quitó, y con él la
dependencia del CDN y el `<canvas>` a pantalla completa. La versión en SVG pesa
unos pocos kilobytes, no necesita WebGL y se puede revisar mirándola. Si lo
quieres de vuelta, está en `js/cochinito3d.js` de la entrega anterior.

## Dónde se guardan los ahorros## Dónde se guardan los ahorros

En `localStorage` del navegador, con la llave `cochinito:datos:<usuario>`:

- Son por navegador y por dispositivo: lo que registres en el celular no
  aparece en la laptop.
- Se borran si limpias los datos del sitio.
- Usa el botón **Respaldo** para copiar o descargar el JSON y restaurarlo en
  otro equipo.

Las cuentas creadas con *"Crear cuenta"* también viven solo en ese navegador
(llave `cochinito:locales`); las del archivo JSON sirven en cualquiera.

## Si algún día necesitas más

El día que quieras que los datos se compartan entre dispositivos o que varias
personas escriban lo mismo, lo único que cambia es la capa de datos: hay que
sustituir `leerDatos` / `guardar` por llamadas a una API. El resto de la app
—el cochinito, las metas, el historial— se queda igual.


## Contraseñas

No se guarda la contraseña, sino el resultado de pasarla por **PBKDF2-SHA256 con
sal propia y 210 000 iteraciones**. La sal hace que dos personas con la misma
contraseña tengan hashes distintos, y las iteraciones hacen que cada intento de
adivinarla cueste tiempo: es lo que protege un archivo que, como `usuarios.json`,
está publicado en el repositorio. Un SHA-256 a secas —que es lo que había antes—
se prueba a razón de millones por segundo.

Las cuentas con el formato viejo (`hash` sin `sal`) siguen entrando; si son de
este navegador, se actualizan solas la primera vez que la persona entra bien.

El generador al pie de la pantalla de entrada escribe la línea ya con el formato
nuevo, lista para pegar en `datos/usuarios.json`.

## Bloqueo por intentos

Tres contraseñas equivocadas y la cuenta queda bloqueada: ya no entra ni con la
correcta. Sólo un administrador la reabre, desde *Usuarios*. Entrar bien borra los
fallos acumulados, y los usuarios mal escritos no cuentan, para que el registro no
se llene de nombres que no existen.

El registro vive en `cochinito:intentos`, en el navegador. Dos consecuencias que
conviene tener presentes:

- Quien sepa abrir las herramientas del navegador puede borrar esa llave y quitarse
  el bloqueo. Sirve contra quien prueba contraseñas a mano, no contra alguien
  decidido.
- **Si se bloquean todas las cuentas de administrador, nadie puede reabrirlas desde
  la aplicación.** La salida es borrar esa misma llave desde las herramientas del
  navegador. Con un servidor detrás esto deja de ser un problema.

## Mantener la sesión

La casilla de la pantalla de entrada decide dónde se guarda la sesión: en
`localStorage` si se marca (sigue abierta al volver) o en `sessionStorage` si no
(se cierra al cerrar la pestaña). Además, donde el navegador lo permite, la app le
ofrece la contraseña a su gestor para que la guarde; el formulario trae los
`autocomplete` correctos para que el resto de los navegadores lo propongan solos.

## Cifrado de los datos: por qué no (todavía)

Se evaluó cifrar `localStorage`. En un sitio estático la única llave real es la
derivada de la contraseña, y eso rompe dos cosas que ya funcionan: el panel de
administrador —que suma lo de todos— y las metas compartidas por código. Además,
contraseña perdida sería datos perdidos. Cualquier otra variante deja la llave
dentro del JavaScript, a la vista. El cifrado entra junto con el backend, donde
además arregla las metas entre dispositivos y vuelve el rol de administrador una
barrera de verdad.
