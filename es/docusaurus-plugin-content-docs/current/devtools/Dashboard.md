---
id: dashboard
title: El panel
description: "Observa las ejecuciones de pruebas en directo en el panel de DevTools, vuelve a ejecutar pruebas o suites individuales y configura la ventana del panel y el backend."
---

El modo en vivo abre la interfaz de DevTools en una ventana de navegador externa y transmite la ejecución de tus pruebas en tiempo real. Es la contraparte interactiva del [Modo de traza](/docs/devtools/wdio/trace-mode), que omite la interfaz y, en su lugar, escribe un artefacto portátil sin conexión. El modo en vivo está habilitado de forma predeterminada (`mode: 'live'`), por lo que basta con ejecutar tus pruebas de WebdriverIO para abrir el panel.

Cuando ejecutas tus pruebas, la interfaz de DevTools se abre automáticamente en una ventana de navegador externa y las pruebas empiezan a ejecutarse de inmediato con visualización en tiempo real. Una vez finalizada la ejecución inicial, usa los botones de reproducción para volver a ejecutar pruebas o suites individuales, y el botón de detener para terminar las pruebas en ejecución en cualquier momento.

## Qué muestra el panel {#what-the-dashboard-shows}

- **Vista previa del navegador en vivo**: observa el navegador bajo prueba mientras se ejecutan los comandos.
- **Progreso de las pruebas**: las suites y las pruebas se actualizan a medida que se ejecutan.
- **Ejecución de comandos**: cada acción aparece en cuanto sucede. Una espera aparece en cuanto empieza, como una fila con los comandos que emite su condición anidados debajo; consulta [Esperas](/docs/devtools/wdio/trace-mode#waits). En WebdriverIO, una carga de página o un clic (`url`, `navigateTo`, `click`, `elementClick`) también aparece en cuanto empieza, de modo que una primera página lenta no deja la lista vacía. Una fila que todavía está en ejecución muestra "running" en lugar de su duración hasta que termina.
- **Pestañas del área de trabajo**: Actions y Metadata, además de Source, Log, Console, Network y Errors (cada una con un contador), y Compare tras un [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun).

## Funciones del modo en vivo {#live-mode-features}

- **[Reejecución y visualización interactiva de pruebas](/docs/devtools/wdio/interactive-test-rerunning)**: vistas previas del navegador en tiempo real con reejecución de pruebas
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)**: captura una prueba que falla, vuelve a ejecutarla y compara ambas ejecuciones lado a lado
- **[Registros de consola](/docs/devtools/wdio/console-logs)**: captura e inspecciona la salida de la consola del navegador
- **[Registros de red](/docs/devtools/wdio/network-logs)**: supervisa las llamadas a la API y la actividad de red
- **[Metadatos](/docs/devtools/wdio/metadata)**: capacidades de la sesión, entorno y tiempos por sesión de navegador
- **[TestLens](/docs/devtools/wdio/testlens)**: navega al código fuente con navegación de código inteligente
- **[Compatibilidad con múltiples frameworks](/docs/devtools/wdio/multi-framework-support)**: funciona con Mocha, Jasmine y Cucumber
- **[Screencast de la sesión](/docs/devtools/wdio/screencast)**: grabación automática de vídeo de las sesiones del navegador

## Enmascaramiento de contraseñas {#password-masking}

La página que reproduce una ejecución nunca muestra lo que se escribió en un campo de contraseña, tanto en el modo en vivo como en el modo de traza, en los cuatro adaptadores. El recolector sustituye el valor de cada `<input type="password">` por `••••`, un marcador fijo que oculta su longitud, antes de que salga del navegador: en el ancla del DOM, en los registros de estado de los campos y en cada mutación del atributo `value`, pulsación a pulsación. Un campo que un interruptor de mostrar contraseña convirtió en un campo de texto sigue enmascarado. Un campo vacío sigue vacío, y todos los demás campos (texto, correo electrónico, búsqueda, áreas de texto, regiones editables) se registran tal como se escribieron.

El mismo interruptor oculta la contraseña escrita de las filas, la red, la consola y la traza, sin necesidad de listarla: consulta [Ocultación de secretos](#secret-redaction). La fila que la escribió muestra `setValue("#password", "••••")`.

`maskSelectors` enmascara más partes de la página reproducida: el texto, el valor y los atributos `aria-label`, `title`, `alt` y `placeholder` de cada elemento que coincida con un selector CSS, y de todo lo que contenga, sea o no una contraseña (un número de cuenta, una dirección). La pestaña A11y nombra ese elemento como `••••`, el nombre de un ancestro muestra `••••` donde estaba el texto enmascarado, y ni la pestaña A11y ni la lista de elementos localizan ninguno de ellos por su texto. `maskInputs: false` desactiva el enmascaramiento de contraseñas y la ocultación automática; los selectores indicados en `maskSelectors` y los valores listados en `secrets` se siguen aplicando.

| Opción | Valores | Predeterminado | Descripción |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | Enmascara los campos de contraseña en la página reproducida y oculta lo que se escribió en ellos, así como los valores de cabeceras y cookies de credenciales, de lo que el adaptador envía y escribe. `false` los registra tal como se escribieron (el valor en vivo de una contraseña sigue quedando fuera del ancla del DOM). |
| `maskSelectors` | `string[]` | `[]` | Selectores CSS cuyas coincidencias también tienen su texto y valor enmascarados en la página reproducida. |

El adaptador de Python acepta las mismas opciones mediante `enable(mask_inputs=..., mask_selectors=[...])`, `--devtools-no-mask-inputs` / `--devtools-mask-selector`, las claves ini `devtools_mask_inputs` / `devtools_mask_selectors`, o `DEVTOOLS_MASK_INPUTS=0` / `DEVTOOLS_MASK_SELECTORS=".a,.b"`.

**No cubierto** por el enmascaramiento de la página: el texto que la propia página muestra, a menos que una entrada de `maskSelectors` lo cubra (bajo un selector, los atributos distintos de `value`, `aria-label`, `title`, `alt` y `placeholder`, como `data-*` o `href`, se reproducen tal cual); un campo que la página crea como `type="password"` y convierte en un campo de texto antes de que el recolector lo lea; una política cambiada mediante `configure()` de Selenium después de construir un driver, que se aplica a partir de la siguiente sesión; y las aplicaciones nativas, que no tienen DOM. Lo que la ocultación deja sin cubrir se enumera más abajo.

## Ocultación de secretos {#secret-redaction}

**Las contraseñas y credenciales se ocultan de forma predeterminada.** Antes de que una prueba escriba en un `<input type="password">` (WebdriverIO `setValue` / `addValue`, Selenium `sendKeys`, Nightwatch `setValue` / `setPassword` / `sendKeys` / `updateValue`, Python `send_keys`), el adaptador lee el tipo del campo y, si se trata de un campo de contraseña, añade el valor escrito al conjunto de ocultación de la ejecución, de modo que la fila que lo escribe ya muestra `••••`, un marcador fijo que oculta su longitud. A partir de entonces, el valor se sustituye en todo lo que el adaptador envía o escribe: cada fila, resultado y error (la lista Actions, los títulos de los pasos una vez reenviados, las secciones Log y Errors), `transcript.md` y los eventos de acción de la traza, las líneas de consola y la stdout capturada, las URL, cabeceras y cuerpos de red, el ancla del DOM y cada mutación, las capturas de elementos y de accesibilidad, el código fuente de la prueba, el árbol de suites y los metadatos de la ejecución. Independientemente de cualquier escritura, los valores de `Authorization`, `Proxy-Authorization`, `Cookie` y `Set-Cookie` se sustituyen en las `headers`, `requestHeaders` y `responseHeaders` de cada fila de red y, por tanto, en el HAR de la traza, conservando los nombres de las cabeceras; el valor de cada cookie en las `cookies` (`document.cookie`) de una fila de navegación se sustituye, conservando su nombre, y lo mismo ocurre con el `value` de cada objeto cookie que devuelve un comando (`getCookies`). Todo esto sigue a `maskInputs`: `maskInputs: false` lo desactiva junto con el enmascaramiento de la página.

La lectura del tipo de campo supone un viaje de ida y vuelta al driver por cada comando de escritura cuyo valor tenga 4 caracteres o más y no se conozca ya, y se realiza antes de enviar las teclas. WebdriverIO la inicia en el `beforeCommand` del `elementSendKeys` que emiten `setValue` / `addValue` (leyendo la propiedad `type` del elemento) sin bloquear ese hook, y solo la espera antes de registrar la fila; Selenium espera `getProperty('type')` sobre el elemento antes de que `sendKeys` llegue al driver; Nightwatch encola un `perform` antes del comando de escritura que ejecuta un script a través del transporte WebDriver sin procesar, resolviendo el selector como lo hace una búsqueda de WebDriver: su primera coincidencia, según el argumento `using` de la llamada o el `locateStrategy` de la definición, o en su defecto la estrategia del cliente (`useXpath()` / `useCss()` según la última llamada de la prueba, y después el ajuste `use_xpath`), solo CSS o XPath; Python lee `getElementProperty` antes de que se ejecute `sendKeysToElement`. Cada lectura está limitada a 2 s. Los frames que los adaptadores de JavaScript envían mientras hay una lectura en curso se retienen hasta que todas las lecturas en curso se hayan resuelto, de modo que ninguno pueda llevar una contraseña antes de que se conozca. Una lectura retiene los frames como máximo 2 s; las lecturas solapadas los retienen hasta que se resuelve la última. Superados los 1000 frames retenidos, los frames adicionales se descartan en lugar de retenerse. La retención reside en la capa de captura que comparten los tres adaptadores de JavaScript, y es relevante allí donde la lectura se ejecuta en paralelo a la escritura (WebdriverIO). Selenium espera su lectura antes de que `sendKeys` llegue al driver. Python no tiene retención: su lectura se ejecuta de forma síncrona antes de `sendKeysToElement` a través del `execute` sin parchear, y su capturador no retiene frames. Una lectura que falla o agota el tiempo, o un campo que el adaptador no puede localizar para leerlo (en Nightwatch, uno localizado mediante una estrategia distinta de CSS o XPath, o sin selector), se considera un campo de contraseña: el valor escrito se oculta, ya que ocultar un valor que no era una contraseña es el error más seguro, y la ejecución registra una advertencia que no menciona ningún valor. El `setPassword` de Nightwatch se considera una contraseña sin necesidad de lectura. En Python, una sesión cuya lectura agotó el tiempo no realiza más lecturas, ya que la lectura abandonada sigue en la sesión, y lo que escriba a continuación se oculta de la misma manera. Un campo que no responde con ningún tipo (un elemento que no es un control de formulario) no es un campo de contraseña, salvo en una sesión web móvil de Appium con WebdriverIO, cuya lectura directa no puede distinguir esa respuesta de una fallida y, por tanto, oculta. Las sesiones de aplicaciones nativas la omiten en todos los adaptadores; en una sesión web móvil de Appium, WebdriverIO lee directamente del driver en lugar de a través de `browser`, como hacen sus otras sondas dentro de hooks.

**`secrets` cubre cualquier otro valor**: un token de API, un nombre de usuario, un id de sesión, texto escrito en un campo que no es de contraseña.

```ts
secrets: ['SuperSecretPassword!', { env: 'LOGIN_PASSWORD' }]
```

Una cadena es el propio valor. `{ env: 'NAME' }` lee el valor de esa variable de entorno cuando se inicia el adaptador, de modo que una configuración versionada nombra la variable en lugar de contener el valor. Un valor listado se oculta desde el inicio de la ejecución, no solo una vez que se escribe. `DevTools.configure()` de Selenium vuelve a leer `secrets` y conserva las contraseñas ya aprendidas, a menos que establezca `maskInputs: false`.

Ambos tipos se comparan de la misma manera: se sustituye un valor contenido dentro de una cadena más larga, así como sus formas escapadas en JSON, codificadas en URL, codificadas como formulario y escapadas en XML (`SuperSecretPassword!` en el cuerpo de un POST de inicio de sesión es `SuperSecretPassword%21`, y `token&1234` en el código fuente de la página de una aplicación nativa es `token&amp;1234`), una carga útil de W3C Send Keys escrita con un carácter por elemento (ocultada como el texto que forma, por lo que el array toma los cuatro elementos del marcador) y un valor escrito con teclas especiales, como Shift, pulsadas entre sus partes (`sendKeys('Super', Key.SHIFT, 'Secret')`), cuya fila se sustituye por completo. Un prefijo de un valor nunca se sustituye: las pulsaciones de una contraseña escrita están en su propio campo, cuyo valor el recolector de la página ya enmascara pulsación a pulsación, por lo que se conservan un atributo como `type="password"`, un `id`, un nombre de usuario o una URL que empiecen de la misma forma. Un valor de menos de 4 caracteres tras eliminar los espacios nunca se oculta, ya que sustituirlo reescribiría texto no relacionado en toda la traza; uno listado se omite, al igual que una variable que no esté definida, y una advertencia indica el número de entradas omitidas, nunca un valor ni un nombre de variable. La ocultación se ejecuta en el adaptador sobre la copia que se envía o escribe, por lo que la prueba y el driver siguen viendo el valor real; el panel en vivo, un zip de traza o `ndjson-directory` y el archivo del adaptador de Python (construido por el backend a partir de lo que envió el adaptador) están todos cubiertos. Un archivo por spec o por prueba escrito antes de que una prueba posterior escribiera una contraseña se reescribe sin ella cuando se finalizan las trazas de la ejecución, ya que cada fragmento contiene todo el código fuente del spec. Un frame sin nada que ocultar no se copia: el recorrido solo asigna los contenedores en la ruta hacia un valor que modifica.

| Opción | Valores | Predeterminado | Descripción |
|---|---|---|---|
| `secrets` | `Array<string \| { env: string }>` | `[]` | Valores sustituidos por `••••` en todo lo que reciben el panel y la traza, además de lo que oculta `maskInputs`. |

El adaptador de Python acepta `enable(secrets=["...", {"env": "LOGIN_PASSWORD"}])`, `--devtools-secret VALUE` y `--devtools-secret-env NAME` (ambos repetibles), la clave ini `devtools_secret_envs` (nombres de variables, uno por línea) o `DEVTOOLS_SECRET_ENVS=LOGIN_PASSWORD,API_TOKEN`. Un valor de `--devtools-secret` se elimina de los comandos Run-all y de reejecución que guarda el panel, por lo que una reejecución lanzada desde el panel no lo oculta: usa `--devtools-secret-env`, que una reejecución hereda a través del entorno, cuando las reejecuciones sean importantes. Los adaptadores de JavaScript envían sus comandos Run-all y de reejecución en los metadatos de la ejecución, que se ocultan como cualquier frame, de modo que un secreto en su línea de comandos llega a Run-all y Rerun como `••••`: pásalo mediante una variable de entorno en su lugar.

**No cubierto:**

- **Píxeles.** Las capturas de pantalla, el screencast, la tira de fotogramas y el vídeo muestran lo que el navegador pintó.
- **Lo que una ejecución en vivo envió antes de que se escribiera la contraseña.** El panel ya tiene esos frames: el código fuente del spec (enviado cuando se ejecuta el primer comando de la prueba, por lo que una contraseña escrita como literal se muestra en la pestaña Source en vivo), un árbol de suites que contenga código de prueba o un título de paso que la mencione hasta que se reenvíe, y el propio texto de la página de inicio de sesión. Una traza se escribe al final y no contiene nada de esto.
- **Entrada de teclado sin procesar sin elemento de destino**: WebdriverIO `browser.keys()`, Selenium `actions().sendKeys()`, Nightwatch `keys()` y Python `ActionChains`, que no indican ningún campo que leer. Lista el valor en `secrets`.
- **Valores escritos en campos que no son de contraseña**, un campo de contraseña que la página convierte en un campo de texto antes de que la prueba escriba y, en Nightwatch, un campo cuyo selector coincide primero con otro elemento. Lista el valor en `secrets`; ningún valor se sustituye como prefijo de pulsaciones, por lo que los valores parciales escritos en un campo que la página no enmascara permanecen en sus mutaciones de valor.
- **Una contraseña escrita por partes en el código fuente de la prueba**, como `sendKeys('Super', Key.SHIFT, 'Secret')`: la fila escrita se oculta, pero el código fuente conserva cada literal, y ninguno de ellos por separado es el valor. Lista el valor en `secrets` y escríbelo desde esa variable, o léelo del entorno.
- **Una contraseña escrita en una aplicación nativa**, que no tiene un tipo de campo que leer.
- **Un adjunto de Allure creado antes de que una prueba posterior escribiera la contraseña.** La traza, la captura de pantalla y el vídeo de una prueba se adjuntan cuando esa prueba termina; el archivo en disco se reescribe al final de la ejecución, pero la copia en los resultados de Allure no. Lista el valor en `secrets` para que se oculte desde el inicio.
- **Datos binarios y base64**: una imagen, una fuente, un cuerpo base64 de 256 caracteres o más, y cualquier cadena bajo una clave `screenshot` o bajo una clave `data` junto a un `mimeType` (una hoja de estilos almacenada), por corta que sea, que se dejan intactos salvo que uno sea exactamente el secreto, porque un secreto corto aparece por casualidad en base64 y reescribirlo corrompería el archivo.
- **Otras codificaciones** del valor distintas de las anteriores, como base64 dentro de una cabecera distinta de las cuatro de credenciales, o entidades HTML.
- **Claves de objetos** en los datos capturados (la clave de un cuerpo JSON) y nombres de archivo, que se conservan para que los datos mantengan su estructura.
- **La terminal.** Lo que imprime el propio ejecutor de pruebas pertenece al ejecutor, no al adaptador.

## Configurar la ventana del panel {#configuring-the-dashboard-window}

Las opciones `port`, `hostname` y `devtoolsCapabilities` controlan el servidor de la interfaz de DevTools y la ventana en la que se abre. Consulta la [Referencia de configuración](/docs/devtools/reference) para obtener más detalles. En WebdriverIO, el lanzador inicia primero el servidor y abre la ventana junto con la primera prueba, de modo que las pruebas no esperan a que se inicie el navegador de la ventana; lo que envían antes de que la ventana se conecte se muestra en cuanto lo hace.

## Ejecutar el backend por separado {#running-the-backend-on-its-own}

Los adaptadores inician el servidor del panel dentro del mismo proceso, por lo que normalmente nunca tendrás que tocarlo. También se distribuye como un binario independiente, que es lo que necesitas cuando el panel debe sobrevivir a una sola ejecución, o cuando las pruebas no son de JavaScript, como ocurre con el adaptador de Python (consulta la página de [Selenium](/docs/devtools/selenium)).

```bash
npx @wdio/devtools-backend
```

```
Usage: devtools-backend [options]

Options:
  --port <number>     Preferred port; a free one is chosen if it is taken
  --hostname <host>   Host to bind (default: localhost)
  -h, --help          Show this message
```

Se aceptan las formas `--port 8080` y `--port=8080`. `--port` es una *preferencia*, no una garantía: si ese puerto está ocupado, el servidor se vincula a uno libre en lugar de fallar. Imprime el puerto al que realmente se vinculó, que es la línea que debes leer en lugar del puerto que solicitaste:

```
devtools-backend listening at http://localhost:3000
```

El adaptador de Python se conecta a un servidor que ya esté escuchando cuando se establece `DEVTOOLS_PORT`, en lugar de iniciar un segundo servidor. Los adaptadores de JavaScript inician su backend dentro del mismo proceso; usa su opción `port` para elegir el puerto.

Un segundo binario, `show-trace`, abre un archivo de traza en el reproductor sin conexión; el mismo reproductor también funciona como página web en [trace.webdriver.io](https://trace.webdriver.io). Consulta [Trace Player](/docs/devtools/trace-player).