---
id: debug-nightwatch-tests
title: Depurar pruebas de Nightwatch
description: "Depura pruebas de Nightwatch.js sin modificarlas, reproduciendo la página, la captura de pantalla, las solicitudes de red y la salida de consola de cada comando, en tu máquina y en CI."
---

Una prueba de Nightwatch que falla te dice qué comando o aserción se rompió, pero no cómo se veía la página, qué solicitud falló ni qué decía la consola del navegador en ese momento. [WebdriverIO DevTools](/docs/devtools) registra todo eso para cada comando de Nightwatch, con una sola entrada en tu configuración de Nightwatch y sin cambios en tus archivos de prueba. Usa el **modo en vivo** para observar una prueba que falla, inspeccionar cada paso y volver a ejecutarla en tu máquina, y el **modo de traza** para conservar un archivo reproducible de los fallos en CI. Funciona con las interfaces `describe`/`it` y de objeto de exportaciones de Nightwatch y con Cucumber, en navegadores de escritorio y móviles y en aplicaciones de Appium. Una aplicación nativa no tiene página ni consola de navegador, así que en ese caso DevTools registra la captura de pantalla y el árbol de elementos de cada paso; consulta [Pruebas móviles](/docs/devtools/mobile).

## Configurar DevTools {#set-up-devtools}

Instala el adaptador:

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

Agrégalo a tu configuración como `globals`:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools()
    }
  }
}
```

`'goog:loggingPrefs'` permite que el adaptador lea las solicitudes de red de Chrome. `webSocketUrl: true` le permite cargar su grabador de página antes de que se ejecuten los propios scripts de cada página, de modo que la página reproducida sea precisa justo después de una navegación. El adaptador necesita Node.js 22.23.4+, 24.22.1+ o 26.15.1+ y Nightwatch 3 o posterior. Para Cucumber, registra también sus hooks como se muestra en la página [Nightwatch DevTools](/docs/devtools/nightwatch#cucumber--bdd).

Tus pruebas se quedan como están. Esta es una prueba normal de Nightwatch:

```js title="tests/login.js"
describe('login', function () {
  it('logs in with valid credentials', function (browser) {
    browser
      .navigateTo('https://the-internet.herokuapp.com/login')
      .setValue('#username', 'tomsmith')
      .setValue('#password', 'SuperSecretPassword!')
      .click('button[type="submit"]')
      .assert.textContains('#flash', 'You logged into a secure area')
  })
})
```

## Depurar una prueba que falla en tu máquina {#debug-a-failing-test-on-your-machine}

Ejecuta la prueba que falla:

```sh
npx nightwatch tests/login.js
```

El panel de DevTools se abre en una nueva ventana del navegador y se va completando a medida que se ejecuta la prueba. La ejecución permanece abierta después de que terminan las pruebas para que puedas revisar los resultados; cierra la ventana del panel para finalizarla. Luego:

1. Selecciona la prueba fallida en la barra lateral. La lista **Actions** muestra sus comandos en el orden en que se ejecutaron, y el que falló aparece marcado.
2. Selecciona un comando. El panel del navegador muestra la página tal como estaba después de ese comando, para que puedas ver si el elemento que esperabas estaba ahí, oculto o tapado.
3. Usa las pestañas inferiores para encontrar la causa:

| Quieres saber | Consulta |
| --- | --- |
| El error y la línea que lo generó | **Errors**, y luego **Source** para ver el código de la prueba |
| Con qué se llamó el comando seleccionado y qué devolvió | **Log** |
| Si una llamada a la API falló o devolvió algo inesperado | **Network**, y luego selecciona una solicitud para ver sus encabezados, estado y tiempos |
| Si la aplicación registró un error o lanzó una excepción | **Console** |

4. Corrige la prueba o la aplicación y luego haz clic en ▶ en la fila de la prueba para volver a ejecutar solo esa prueba. La nueva ejecución inicia Nightwatch otra vez con tu configuración, por lo que ejecuta tu código editado, e informa en la misma ventana.

Las comprobaciones `browser.assert` y `browser.verify`, incluidas las `.not`, son filas propias que incluyen los valores esperados y reales.

## Depurar una prueba que pasa localmente pero falla en CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI no tiene una pantalla en la que abrir un panel, así que graba una traza en su lugar. Cambia al modo de traza solo en CI:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools(process.env.CI ? { mode: 'trace' } : {})
    }
  }
}
```

Esto escribe una traza por sesión del navegador en una carpeta `test-results/` junto a tus pruebas. Para escenarios de Cucumber y la interfaz de objeto de exportaciones, puedes escribir una traza por prueba y conservar solo las fallidas:

```js
globals: nightwatchDevtools(process.env.CI
  ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
  : {})
```

Con la interfaz `describe`/`it`, Nightwatch señala el inicio de una prueba solo una vez por archivo, por lo que una traza por prueba abarca el archivo completo y lleva el nombre de su primera prueba. En ese caso, mantén la opción predeterminada de una traza por sesión.

Sube las carpetas como artefacto de compilación. En GitHub Actions:

```yaml title=".github/workflows/test.yml"
      - name: Upload DevTools traces
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v4
        with:
          name: devtools-traces
          path: |
            **/test-results/
            !**/node_modules/**
          if-no-files-found: ignore
```

Para abrir las trazas, descarga el artefacto, descomprímelo y ejecuta:

```sh
npx show-trace test-results/
```

El [reproductor de trazas](/docs/devtools/trace-player) lista cada traza con su resultado, con los fallos primero. Tiene las mismas pestañas que el panel, además de viaje en el tiempo del DOM, la pestaña **A11y** y la superposición de elementos, que copian un localizador CSS que puedes pegar en un comando de Nightwatch, y una tira de fotogramas desplazable de la ejecución. Para abrir una traza sin instalar nada, arrastra la carpeta a [trace.webdriver.io](https://trace.webdriver.io); el archivo se lee en la pestaña de tu navegador y no se sube a ningún sitio.

Las trazas ocultan de forma predeterminada los campos de contraseña y los encabezados `Authorization`, `Cookie` y `Set-Cookie`. Agrega la opción [`secrets`](/docs/devtools/dashboard#secret-redaction) para otros valores, como tokens de API, antes de compartir una traza.

## Depurar una prueba inestable {#debug-a-flaky-test}

Una prueba inestable falla en una ejecución y pasa en la siguiente. Compara las dos ejecuciones en lugar de leer dos registros uno al lado del otro.

En tu máquina, pasa el cursor sobre la fila de la prueba fallida y haz clic en el icono de insecto y reproducción junto a ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) conserva la ejecución fallida, vuelve a ejecutar la prueba y abre la pestaña **Compare** con ambas ejecuciones alineadas comando por comando. Se resalta el primer comando en el que difieren, junto con los valores esperados y recibidos de la aserción.

En CI, `--retries` de Nightwatch vuelve a ejecutar una prueba dentro de la misma ejecución sin avisar al adaptador, por lo que no se puede conservar una traza solo porque una prueba necesitó un reintento: una prueba que falló y luego pasó cuenta como aprobada. Para detectar una inestabilidad en CI, conserva todas las trazas en las ejecuciones en las que la buscas: omite `tracePolicy`, para que el modo de traza lo conserve todo, como en la primera configuración de CI anterior.

## Entregar un fallo a un agente de programación {#hand-a-failure-to-a-coding-agent}

Cada traza contiene `transcript.md`, un resumen en Markdown de los comandos de la prueba con sus selectores, valores y errores. Indica a tu agente la traza de la prueba fallida y pídele que lea primero `transcript.md`, o haz clic en **Copy** en la pestaña **Transcript** del reproductor para pegar la transcripción y los errores del fallo en un chat.

## Solución de problemas {#troubleshooting}

**La pestaña Network está vacía.** Agrega `'goog:loggingPrefs': { performance: 'ALL' }` a `desiredCapabilities` como se muestra en la configuración. Para ver los mensajes de consola y las solicitudes de red en tiempo real, pasa también `bidi: true` a `nightwatchDevtools()` con `webSocketUrl: true` en las capacidades.

**El registro dice `Could not find nightwatch config` y `test rerun will be unavailable`.** Los botones ▶ y Preserve & Rerun inician Nightwatch de nuevo con tu archivo de configuración, por lo que el adaptador tiene que encontrarlo. Usa el archivo pasado con `--config` (o `-c`), o en su defecto el primer `nightwatch.conf.*` en la carpeta actual o en una carpeta superior. Pasa `--config` o ejecuta Nightwatch desde la carpeta del archivo de configuración o desde una carpeta inferior.

**La ejecución no termina después de que finalizan las pruebas.** En el modo en vivo, la ejecución espera a que cierres la ventana del panel. Pulsa Ctrl+C para finalizarla y dejar la ventana abierta, o usa el modo de traza en CI.

## Próximos pasos {#next-steps}

- [Nightwatch DevTools](/docs/devtools/nightwatch): todas las opciones, configuración de Cucumber, grabaciones de pantalla y captura con BiDi.
- [Modo de traza](/docs/devtools/wdio/trace-mode): qué contiene una traza y cómo funcionan la granularidad y la retención.
- [Reproductor de trazas](/docs/devtools/trace-player): las pestañas del reproductor, los atajos de teclado y los enlaces compartibles.
- [Pruebas móviles](/docs/devtools/mobile): depura pruebas de Appium en Android e iOS.