---
id: trace-player
title: Reproductor de trazas
description: "Abre los artefactos del modo de traza en el reproductor show-trace o en el reproductor alojado en trace.webdriver.io para reproducirlos y revisarlos, enlazar a ellos o cargarlos en otros visores de trazas."
---

El reproductor `show-trace` abre cualquier traza generada en [Modo de traza](/docs/devtools/wdio/trace-mode) dentro de la propia interfaz de WebdriverIO DevTools: un modo **reproductor** dedicado y de solo lectura para la reproducción sin conexión, la revisión y la comparación por parte de agentes de IA.

El mismo reproductor también se ejecuta como página web en [trace.webdriver.io](https://trace.webdriver.io), sin nada que instalar; consulta [Reproductor alojado](#hosted-player).

## Demostración {#demo}

![Trace Player Demo](/img/devtools/trace-player.gif)

## `show-trace`: el reproductor propio {#show-trace--the-first-party-player}

Abre una traza en la interfaz de DevTools:

```sh
show-trace trace-<sessionId>.zip          # bin on PATH after install
npx show-trace trace-<sessionId>.zip      # or via npx
pnpm show-trace trace-<sessionId>.zip     # from the devtools monorepo
npx show-trace test-results/              # a folder of per-test zips opens as a list of tests
```

El bin `show-trace` se incluye con cada adaptador (`@wdio/devtools-service`, `@wdio/nightwatch-devtools`, `@wdio/selenium-devtools`), por lo que está disponible en cualquier proyecto que instale uno, sin dependencias adicionales. También es un bin del propio `@wdio/devtools-backend`, de modo que un proyecto sin un adaptador de JavaScript (por ejemplo, uno de Python) puede ejecutar `npx -p @wdio/devtools-backend show-trace <trace.zip>`. Arranca la misma interfaz de DevTools en un modo **reproductor** dedicado y la abre en tu navegador:

- **Lista de acciones** (izquierda): los comandos capturados, con una pestaña **Metadata** al lado. Una espera es una sola fila con los comandos que emitió su condición anidados debajo, contraída salvo que la espera haya fallado o contenga la fila seleccionada; consulta [Esperas](/docs/devtools/wdio/trace-mode#waits).
- **Panel del navegador** (centro): la página reconstruida para la acción seleccionada (consulta [Viaje en el tiempo del DOM](#trace-player-features) más abajo). Cuando la traza incluye una tira de fotogramas o un vídeo, un selector **Snapshot / Screencast** cambia al vídeo grabado.
- **Franja de la línea de tiempo** (arriba): una tira de miniaturas en sus posiciones de tiempo real, además de una barra de desplazamiento con un cabezal arrastrable. Haz clic en una miniatura o arrastra en cualquier punto para buscar.
- **Barra de controles**: reproducir/pausar, avanzar paso a paso y velocidad.
- **Pestañas del panel** (abajo): **Source**, **Log**, **Console**, **Network**, **Errors** (cada una con una insignia que indica su recuento), además de las pestañas exclusivas del reproductor **A11y** y **Transcript**. Haz clic en una fila de **Network** para ver el detalle de la solicitud (cabeceras, tiempos, estado).
- **Atajos de teclado**: `Space` reproducir/pausar, `←`/`→` avanzar entre acciones, `Home`/`End` saltar a la primera/última, `,`/`.` cambiar la velocidad, `/` enfocar el filtro, `?` mostrar todos los atajos.

> Acepta archivos `.zip` o carpetas en las que se buscan; comprime primero una traza `ndjson-directory` en un zip, o ábrela en otro visor compatible. Los mismos atajos funcionan en el panel en vivo (`←`/`→` recorren la lista de comandos, `?` muestra la ayuda).

### Abrir una ejecución completa {#opening-a-whole-run}

Con [`traceGranularity: 'test'`](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) cada prueba escribe su propio `trace.zip`, por lo que una ejecución es una carpeta de ellos. Pasa a `show-trace` la carpeta, o varios zips, y el reproductor lista todas las trazas junto a la línea de tiempo: una fila por prueba con su resultado, primero los fallos y luego en el orden en que se ejecutaron. Al elegir una fila se reproduce esa traza sin recargar (`↑`/`↓` se mueven entre filas, `Enter` abre una).

```sh
npx show-trace test-results/                     # every zip under the folder, subfolders included
npx show-trace a/trace.zip b/trace.zip           # several zips
```

- Cada zip se lee una sola vez, a medida que se rellena la lista, y se conserva para cuando se elija.
- Todo lo que hay en la carpeta que no sea un `.zip` (capturas de pantalla, vídeos, el manifiesto de artefactos) se omite. Un zip que no se puede abrir permanece en la lista con el motivo, y el resto se abre con normalidad.
- Un zip no registra el estado de la prueba, así que el resultado se lee de la propia traza: **failed** cuando una acción o un paso en ella falló, **passed** cuando contiene acciones y ninguna falló, **unknown** cuando no contiene ninguna. Una aserción que no registra ninguna fila (la API `expect` de Nightwatch, o un `expect` que un spec importa de `@jest/globals` en lugar de usar el global de jest) puede hacer fallar una prueba cuya traza aun así aparezca como superada.
- Un solo zip se abre exactamente igual que antes, sin lista.

### Abrir una traza grabada por otra persona {#opening-a-trace-someone-else-recorded}

Una traza reproducida no ejecuta ningún script. La página que registró una traza se renderiza en un marco aislado (sandbox), y sus scripts, manejadores de eventos en línea, `srcdoc` y URL `javascript:` se descartan en cada actualización, tanto en `show-trace` como en el panel en vivo, por lo que una traza de otra persona se puede abrir de forma segura. Sus hojas de estilo y fuentes se reproducen desde la traza cuando esta las almacenó (`traceResources`, activado por defecto); sus imágenes, y las hojas de estilo que la traza no almacenó, se siguen cargando desde el sitio bajo prueba.

Abrir una traza sigue siendo abrir una grabación de esa ejecución: contiene todo lo que la ejecución mostró o escribió (consulta [Limitaciones del modo de traza](/docs/devtools/limitations)).

### Funciones del reproductor de trazas {#trace-player-features}

Más allá de avanzar fotograma a fotograma de forma estática, el reproductor reconstruye la ejecución y establece referencias cruzadas:

- **Viaje en el tiempo del DOM**: el panel del navegador reproduce el flujo de mutaciones del DOM capturado (y el estado de los campos de formulario: `value` de los input, `checked` de las casillas, incluidos los campos que se vaciaron) para reconstruir el DOM *real* en el momento de la acción seleccionada, no solo una captura de pantalla. Los puntos que no llevan un fotograma capturado (aserciones, esperas estáticas) siguen mostrando el estado real de la página.
- **Hojas de estilo y fuentes almacenadas**: la página reproducida se renderiza con las hojas de estilo y fuentes que usó la ejecución, servidas desde el archivo en lugar del sitio bajo prueba, por lo que se renderiza igual después de que el sitio cambie y para un sitio al que no puedas acceder. Las imágenes se siguen cargando desde el sitio. Consulta [`traceResources`](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources).
- **Pestaña A11y + superposición de elementos ("pick locator")**: la pestaña **A11y** muestra el árbol de accesibilidad (roles + nombres accesibles) capturado para el comando seleccionado. Activa la superposición de elementos en la barra del navegador para resaltar el contorno de cada elemento con el que interactuó la prueba; **pasa el cursor** sobre un recuadro para resaltar su fila en el árbol A11y, **haz clic** para copiar un localizador robusto. Los localizadores se escriben en el dialecto del runner que grabó: `a*=Logout` en WebdriverIO, `//a[contains(., "Logout")]` con una leyenda `By.xpath()` en Selenium, y CSS simple en Nightwatch con XPath como alternativa. En una sesión nativa de Appium se leen como `android=new UiSelector()…` o `-ios predicate string:…`. El vínculo es bidireccional: al pasar el cursor sobre una fila del árbol se resalta el elemento en la instantánea.
- **Pestaña Transcript + Copy-for-LLM**: la pestaña **Transcript** renderiza el `transcript.md` de la ejecución (un resumen legible por humanos/LLM en orden de ejecución). Un botón **Copy** de un solo clic agrupa la transcripción con los errores de cualquier comando fallido como contexto listo para pegar en un LLM.
- **Marcadores de entrada en la línea de tiempo**: cada acción se marca en la barra de desplazamiento según su tipo: las acciones de teclado como una barra verde, las acciones de puntero (que llevan un punto de impacto) como un punto azul y las demás como una marca simple, para que puedas leer el ritmo de interacción de un vistazo.
- **Anidamiento de Cucumber**: las ejecuciones de Cucumber se anidan bajo su escenario en el árbol de acciones. La profundidad varía según el adaptador (Selenium anida Feature → Scenario → Step, WebdriverIO Scenario → Step, Nightwatch Feature → Scenario); consulta [Compatibilidad entre frameworks](/docs/devtools/cross-framework).
- **Desplazamiento por tira de fotogramas densa**: con [`filmstrip`](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) activado, la línea de tiempo agrupa los fotogramas densos para un desplazamiento fluido en lugar de saltos de un fotograma por acción.
- **Hojas de estilo y fuentes almacenadas**: la página reproducida se renderiza con las hojas de estilo y fuentes que usó la ejecución, servidas desde el archivo en lugar del sitio bajo prueba, por lo que se renderiza igual después de que el sitio cambie, para un sitio al que el visor no pueda acceder y desde una página `https` que reproduce un sitio `http`. Las imágenes se siguen cargando desde el sitio. La opción del adaptador `traceResources` decide qué almacena una traza: `'styles'` (el valor por defecto) almacena hojas de estilo y fuentes, `'none'` no almacena nada.

## Reproductor alojado {#hosted-player}

[trace.webdriver.io](https://trace.webdriver.io) es el mismo reproductor como página web, para abrir una traza sin instalar nada. Elige uno o varios archivos `.zip` con su botón Open, o arrastra zips o una carpeta de ellos a la página; varios zips se abren como una ejecución, listados por prueba, igual que en `show-trace`. El diálogo de archivos de un navegador permite elegir archivos o carpetas, nunca ambos, así que arrastra una carpeta en lugar de seleccionarla.

- **No se sube nada.** El archivo se analiza en la pestaña del navegador y no se envía a ninguna parte, lo cual es importante porque una traza registra todo lo que la ejecución mostró o escribió.
- **Solo lectura.** No hay controles de ejecución, igual que en `show-trace`.
- **Las trazas no confiables se pueden abrir de forma segura.** Una traza de otra persona no ejecuta ningún script: su página reproducida se renderiza sin ninguno de sus scripts, tanto en el reproductor alojado como en `show-trace` y en el panel en vivo.
- **Los estilos provienen del archivo.** Una página reproducida toma sus hojas de estilo y fuentes de la traza y carga sus imágenes desde el sitio bajo prueba, igual que en `show-trace`. Desde una página `https`, el navegador bloquea las imágenes `http` y cualquier hoja de estilo que la traza no haya almacenado, por lo que una traza de un sitio `http` escrita con `traceResources: 'none'` puede renderizarse sin estilos en el reproductor alojado y completa en `show-trace`.

### Abrir una traza desde una URL {#opening-a-trace-from-a-url}

Añade `?trace=<url>` para descargar un zip y abrirlo, de modo que un trabajo de CI o un informe de error pueda enlazar directamente a una traza:

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip
```

- La URL debe ser `https`, o una ruta en el propio origen del reproductor.
- Su host debe enviar una cabecera `Access-Control-Allow-Origin` que admita el reproductor (`*` o `https://trace.webdriver.io`). Sin ella, el navegador rechaza la descarga y el reproductor lo indica.
- La solicitud no lleva cookies, credenciales ni referrer, así que un artefacto privado necesita una URL que sea su propia credencial, como un enlace prefirmado. El reproductor nombra una descarga solo por su host y su ruta, nunca por su query.
- Una URL con su propia query, como un enlace firmado, se puede pegar tal cual cuando `trace` es el último parámetro: todo lo que va después de `trace=` se toma entonces como la URL, incluidos los parámetros `&`. En cualquier otra posición, codifícala con porcentajes; una URL codificada termina en el primer `&` sin codificar, por lo que pueden seguirla otros parámetros.
- Se rechaza un `trace=` vacío, así como un zip de más de 512 MB (abrir uno ocupa varias veces su tamaño en memoria) y un cuerpo que no empiece como un zip. Se abandona un host que no envía nada durante 30 segundos.

El zip descargado se analiza luego en la pestaña como un archivo elegido y no se envía a ninguna parte.

## Enlaces {#links}

La parte de la dirección después de `#` indica una posición en la traza, tanto en el reproductor alojado como en `show-trace`:

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip#action=call@12&tab=network
```

- `action=<callId>` abre la traza en esa acción, según su `callId` en el zip (`call@12`, estable durante toda la vida del zip).
- `tab=<tab>` abre esa pestaña inferior: `source`, `log`, `console`, `network`, `errors`, `a11y` o `transcript`.

El reproductor reescribe la dirección a medida que eliges acciones y pestañas, sin añadir entradas al historial, de modo que la barra de direcciones siempre enlaza a lo que estás viendo; cópiala para compartir esa vista. Un enlace se aplica a la traza con la que se abrió la página, y de nuevo cada vez que editas tú mismo la parte después de `#`. Abrir otra traza manualmente borra el enlace y la URL `?trace=`, ya que la dirección ya no indica lo que hay en pantalla. Se ignora una acción o pestaña que la traza no tenga. Cuando hay varias trazas abiertas como una ejecución, el enlace solo lleva la pestaña, ya que no indica ninguna entrada de la ejecución.

Al abrir una traza se mantiene la pestaña inferior que tenías abierta por última vez en lugar de cambiar a **Log**; el `tab=` de un enlace tiene prioridad. Al elegir una acción se muestra entonces su detalle en **Log**.

## Otros visores de trazas {#other-trace-viewers}

Como el artefacto usa un formato en disco de visor de trazas estándar y portable, el mismo `.zip` (o directorio) también se abre en **visores de trazas independientes** compatibles y, al compartir ese formato, dentro del **visor de trazas integrado de un informe de Allure** (Allure ≥ 2.35). Estos muestran:
- Línea de tiempo de acciones con sus tiempos
- Capturas de pantalla por acción
- Instantáneas de elementos
- Cascada de red
- Eventos de consola

Para el consumo por parte de LLM o agentes, lee `transcript.md` directamente: es una representación compacta en Markdown de las acciones con selectores y valores.

El pipeline de trazas (mapeo de acciones, serializadores de instantáneas, escritor NDJSON, escritor de zip / directorio) se comparte entre adaptadores mediante [`@wdio/devtools-trace`](https://github.com/webdriverio/devtools/tree/main/packages/trace), por lo que la estructura del artefacto es idéntica sin importar qué adaptador lo haya generado; consulta [Compatibilidad entre frameworks](/docs/devtools/cross-framework).