---
id: debug-webdriverio-tests
title: Depurar pruebas de WebdriverIO
description: "Descubre por qué falla una prueba de WebdriverIO, en tu máquina o solo en CI, reproduciendo la página, la captura de pantalla, las solicitudes de red y la salida de la consola de cada paso con DevTools."
---

Una prueba de WebdriverIO que falla te dice qué comando o aserción se rompió, pero no cómo se veía la página, qué solicitud falló o qué decía la consola del navegador en ese momento. [WebdriverIO DevTools](/docs/devtools) registra todo eso para cada comando. Usa el **modo en vivo** para observar una prueba que falla, inspeccionar cada paso y volver a ejecutarla en tu máquina, y el **modo de traza** para conservar un archivo reproducible de cada fallo en CI. Funciona con Mocha, Jasmine y Cucumber, en navegadores de escritorio y móviles, y en aplicaciones de Appium. Una aplicación nativa no tiene página ni consola del navegador, así que en ese caso DevTools registra la captura de pantalla y el árbol de elementos de cada paso; consulta [Pruebas móviles](/docs/devtools/mobile).

## Configurar DevTools {#set-up-devtools}

Instala el servicio:

```sh
npm install @wdio/devtools-service --save-dev
```

Agrégalo a tu configuración:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: ['devtools'],
}
```

El servicio necesita Node.js 22.23.4+, 24.22.1+ o 26.15.1+ y una sesión de navegador con WebDriver BiDi (Chrome 114+, Firefox 130+), que WebdriverIO habilita automáticamente. Todas las opciones están en la página de [WebdriverIO DevTools](/docs/devtools/wdio).

## Depurar una prueba que falla en tu máquina {#debug-a-failing-test-on-your-machine}

Ejecuta la especificación que falla:

```sh
npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts
```

El panel de DevTools se abre en una nueva ventana del navegador y se va completando a medida que se ejecuta la prueba. Cuando termina la ejecución:

1. Selecciona la prueba fallida en la barra lateral. La lista **Actions** muestra sus comandos en el orden en que se ejecutaron, y el que falló aparece marcado.
2. Selecciona un comando. El panel del navegador muestra la página tal como estaba después de ese comando, para que puedas ver si el elemento que esperabas estaba presente, oculto o tapado.
3. Usa las pestañas inferiores para encontrar la causa:

| Quieres saber | Consulta |
| --- | --- |
| El error y la línea que lo provocó | **Errors**, luego **Source** para ver el código de la prueba |
| Con qué argumentos se llamó al comando seleccionado y qué devolvió | **Log** |
| Si una llamada a la API falló o devolvió algo inesperado | **Network**, luego selecciona una solicitud para ver sus encabezados, estado y tiempos |
| Si la aplicación registró un error o lanzó una excepción | **Console** |

4. Corrige la prueba o la aplicación y luego haz clic en ▶ en la fila de la prueba para volver a ejecutar solo esa prueba. La nueva ejecución inicia un proceso de prueba nuevo, por lo que ejecuta tu código editado, y se transmite en la misma ventana.

Para detenerte en un punto de la prueba y probar comandos manualmente, usa [`browser.debug()`](/docs/debugging#the-debug-command).

## Depurar una prueba que pasa localmente pero falla en CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI no tiene una pantalla en la que abrir un panel, así que registra una traza en su lugar. Cambia al modo de traza solo en CI y conserva únicamente las pruebas que fallaron:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
            : {}
        ]
    ]
}
```

Al final de cada worker, el servicio imprime la ruta de cada traza que conservó:

```text
DevTools trace saved to /path/to/project/test-results/login_e2e-logs-in-chrome/trace.zip
```

Las trazas se escriben en una carpeta `test-results/` junto a tu configuración de WebdriverIO, o dentro de tu `outputDir` si has definido uno. Una prueba que pasa no escribe nada, así que una ejecución exitosa no deja nada que subir. Sube la carpeta como artefacto de compilación. En GitHub Actions:

```yaml title=".github/workflows/test.yml"
      - name: Run tests
        run: npx wdio run wdio.conf.ts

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

El [reproductor de trazas](/docs/devtools/trace-player) lista cada prueba con su resultado, con los fallos primero. Tiene las mismas pestañas que el panel, además de viaje en el tiempo del DOM, la pestaña **A11y** para copiar un selector que funcione y una tira de imágenes de la ejecución que se puede recorrer. Para abrir una traza sin instalar nada, arrastra la carpeta a [trace.webdriver.io](https://trace.webdriver.io); el archivo se lee en la pestaña de tu navegador y no se sube a ningún sitio.

Las trazas ocultan por defecto los campos de contraseña y los encabezados `Authorization`, `Cookie` y `Set-Cookie`. Agrega la opción [`secrets`](/docs/devtools/dashboard#secret-redaction) para otros valores, como tokens de API, antes de compartir una traza.

## Depurar una prueba inestable {#debug-a-flaky-test}

Una prueba inestable falla en una ejecución y pasa en la siguiente. Compara las dos ejecuciones en lugar de leer dos registros uno al lado del otro.

En tu máquina, pasa el cursor sobre la fila de la prueba fallida y haz clic en el icono de insecto y reproducción junto a ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) conserva la ejecución fallida, vuelve a ejecutar la prueba y abre la pestaña **Compare** con ambas ejecuciones alineadas comando por comando. Se resalta el primer comando en el que difieren, junto con los valores esperado y recibido de la aserción.

En CI, reintenta las pruebas fallidas una vez y cambia la política de la sección anterior para que también conserve cada prueba que necesitó un reintento:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    mochaOpts: {
        retries: 1
    },
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
            : {}
        ]
    ]
}
```

Cada intento escribe su propia carpeta, por ejemplo `test-results/login_e2e-logs-in-chrome/trace.zip` para el primer intento y `test-results/login_e2e-logs-in-chrome-retry1/trace.zip` para el reintento, de modo que puedes abrir el intento fallido junto al que pasó. Los reintentos configurados con `specFileRetries` se ejecutan en un nuevo worker y no se registran como reintentos; usa los reintentos propios del framework (`mochaOpts.retries` o `cucumberOpts.retry`). Las demás políticas se enumeran en [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy).

## Entregar un fallo a un agente de programación {#hand-a-failure-to-a-coding-agent}

Cada traza contiene `transcript.md`, un resumen en Markdown de los comandos de la prueba con sus selectores, valores y errores. Dirige a tu agente a la carpeta de la prueba fallida y pídele que lea primero `transcript.md`, o haz clic en **Copy** en la pestaña **Transcript** del reproductor para pegar la transcripción y los errores del fallo en un chat. Establece `traceFormat: 'ndjson-directory'` para escribir la traza como archivos planos que el agente puede leer sin descomprimir. [Agentes de IA](/docs/ai-agents) cubre el resto de esa configuración.

## Solución de problemas {#troubleshooting}

**`test-results/` está vacío después de una ejecución que falló.** Comprueba que el job se ejecuta con `CI` definido, para que la configuración anterior elija el modo de traza, y busca la línea `DevTools trace saved to` en la salida. Con `tracePolicy: 'retain-on-failure'`, una prueba que falló y luego pasó en un reintento cuenta como aprobada y no se conserva; usa `'retain-on-failure-and-retries'` para conservarla.

**La pestaña Network está vacía para una aplicación nativa.** Una aplicación nativa no tiene una página de la que leer las solicitudes, y Appium no ofrece WebDriver BiDi. Captura el tráfico de la aplicación con el plugin appium-interceptor, que funciona en Android con Appium 3, como se describe en [Native app network](/docs/devtools/mobile#native-app-network). Para sesiones de Appium, establece también `'wdio:enforceWebDriverClassic': true` en el bloque de capabilities.

## Próximos pasos {#next-steps}

- [Modo de traza](/docs/devtools/wdio/trace-mode): todas las opciones de traza, incluidas la granularidad, la retención, las capturas de pantalla y el video.
- [Reproductor de trazas](/docs/devtools/trace-player): las pestañas del reproductor, los atajos de teclado y los enlaces para compartir.
- [Pruebas móviles](/docs/devtools/mobile): depura pruebas de Appium en Android e iOS.
- [Integración con Allure](/docs/devtools/allure): adjunta trazas a un informe de Allure.
- [Depuración](/docs/debugging): `browser.debug()`, puntos de interrupción del IDE y perfilado.