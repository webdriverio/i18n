---
id: debug-appium-tests
title: Depurar pruebas de Appium
description: "Graba paso a paso una ejecución de pruebas de Appium, con una captura de pantalla y el árbol de elementos de la app después de cada paso que cambia la pantalla, y reprodúcela cuando falle, en Android e iOS, en tu máquina y en CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Una prueba de Appium que falla te da un error, como un `NoSuchElementError` o una espera que agotó el tiempo, pero no lo que mostraba la pantalla ni qué elementos había en ella en ese momento. [WebdriverIO DevTools](/docs/devtools) graba paso a paso una ejecución de pruebas de Appium: cada comando con sus argumentos y su resultado y, después de cada comando que puede cambiar la pantalla (un toque, escribir texto, un deslizamiento), una captura de pantalla y, en una app nativa, el árbol de elementos que tenía la app en ese punto. Reproduces la grabación después de la ejecución, así que puedes ver por qué falló una prueba sin volver a ejecutarla. Funciona con WebdriverIO, Selenium (JavaScript), Nightwatch y Python con el cliente de Appium, en Android e iOS, para apps nativas, apps híbridas y navegadores móviles. Se ejecuta en tu máquina y en tu CI, y la grabación es un archivo que conservas.

## Qué contiene una grabación {#what-a-recording-contains}

| Sesión | Cada paso tiene |
| --- | --- |
| **App nativa** | el comando, su captura de pantalla, y el árbol de elementos y el árbol de accesibilidad leídos del page source de la app |
| **Navegador móvil** (Chrome en Android, Safari en iOS) | el comando, su captura de pantalla, el DOM de la página, la consola y las peticiones de red |
| **App híbrida** | los pasos nativos como una app. Con WebdriverIO, los pasos en el webview como una página, sin datos de elementos por paso; los demás adaptadores graban los pasos en el webview como nativos |

Una app nativa no tiene DOM ni consola, y Appium no ofrece eventos de red. Para listar las peticiones de una app nativa de Android, añade el plugin appium-interceptor como se describe en [Red de apps nativas](/docs/devtools/mobile#native-app-network). La página [Pruebas móviles](/docs/devtools/mobile) tiene la lista completa de lo que captura cada adaptador.

## Configurar DevTools {#set-up-devtools}

La configuración siguiente graba en **modo trace**: escribe un trace reproducible por prueba y conserva solo las pruebas que fallaron (Nightwatch escribe uno por sesión y los conserva todos). El modo trace es donde los pasos nativos obtienen su árbol de elementos. Inicia Appium como lo haces normalmente; los ejemplos suponen que escucha en `127.0.0.1:4723`.

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npm install @wdio/devtools-service --save-dev
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    hostname: '127.0.0.1',
    port: 4723,
    capabilities: [{
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:app': '/path/to/app.apk',
        'wdio:enforceWebDriverClassic': true
    }],
    services: [
        ['devtools', { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }]
    ]
}
```

`'wdio:enforceWebDriverClassic': true` es necesario porque el soporte de BiDi de Appium no implementa todos los comandos que usa DevTools. Todas las opciones están en la página [WebdriverIO DevTools](/docs/devtools/wdio).

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npm install @wdio/selenium-devtools --save-dev
```

Configura el adaptador en un módulo que tus archivos de prueba importen antes de crear un driver:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
    mode: 'trace',
    traceGranularity: 'test',
    tracePolicy: 'retain-on-failure'
})
```

```js title="test/app.test.js"
import './devtools.js'
import { Builder, By } from 'selenium-webdriver'

describe('app', function () {
    let driver

    before(async function () {
        driver = await new Builder()
            .usingServer('http://127.0.0.1:4723')
            .withCapabilities({
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            })
            .build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('opens the login screen', async function () {
        await driver.findElement(By.xpath('//*[@content-desc="Login"]')).click()
    })
})
```

Mocha, Jest y Cucumber funcionan sin configuración adicional. Todas las opciones están en la página [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
    selenium: {
        start_process: false,
        use_appium: true,
        host: '127.0.0.1',
        port: 4723,
        default_path_prefix: ''
    },
    test_settings: {
        default: {
            desiredCapabilities: {
                browserName: null,
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            },
            globals: nightwatchDevtools({ mode: 'trace', bidi: false })
        }
    }
}
```

Establece `browserName: null` para una app nativa; de lo contrario, Nightwatch rellena Firefox. Esto escribe un trace por sesión; los traces por prueba y la retención se describen en [Depurar pruebas de Nightwatch](/docs/devtools/debug-nightwatch-tests). Todas las opciones están en la página [Nightwatch DevTools](/docs/devtools/nightwatch).

</TabItem>
<TabItem value="python" label="Python">

```sh
pip install selenium-devtools-py Appium-Python-Client
selenium-devtools install-backend
```

Con pytest no hay que añadir nada en tus archivos de prueba. Una prueba de Appium normal:

```python title="tests/test_app.py"
import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy


@pytest.fixture
def driver():
    options = UiAutomator2Options()
    options.app = "/path/to/app.apk"
    driver = webdriver.Remote("http://127.0.0.1:4723", options=options)
    yield driver
    driver.quit()


def test_open_login(driver):
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Login").click()
```

Las opciones de trace se pasan en la línea de comandos en la siguiente sección. El adaptador necesita Python 3.10+ y Node.js en el `PATH` para el escritor de traces. Todas las opciones están en la página [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
</Tabs>

Para iOS, usa `'appium:automationName': 'XCUITest'` y el `.app` o el bundle id de tu app. La configuración del dispositivo, las versiones de drivers y Appium 3 o 4 se tratan en [Requisitos previos](/docs/devtools/mobile#prerequisites).

## Reproducir paso a paso una prueba de Appium fallida {#replay-a-failed-appium-test-step-by-step}

Ejecuta la prueba que falla:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx wdio run wdio.conf.ts --spec test/specs/app.e2e.ts
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx mocha --timeout 120000 test/app.test.js
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx nightwatch tests/app.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/test_app.py
```

</TabItem>
</Tabs>

El trace de cada prueba fallida se escribe en una carpeta `test-results/`: junto a tu configuración de WebdriverIO (o dentro de `outputDir` si estableces uno), y junto a los archivos de prueba para los demás adaptadores. Con los ejemplos anteriores, ábrelo en el reproductor de traces desde la raíz del proyecto:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx show-trace test/test-results/
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx show-trace tests/test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace tests/test-results/
```

</TabItem>
</Tabs>

El reproductor enmarca la grabación como el dispositivo en el que se ejecutó:

![A test of Android's Clock app in the trace player: the test's Appium commands on the left, the phone's screen in the middle, and the test code beside it](/img/devtools/mobile-tests.gif)

Después:

1. Selecciona la prueba fallida. Sus comandos de Appium aparecen debajo en el orden en que se ejecutaron, y el que falló está marcado.
2. Recorre los comandos uno a uno, o arrastra a lo largo de la línea de tiempo bajo la pantalla. La pantalla muestra la captura tomada después del comando seleccionado. Las lecturas, esperas y búsquedas de elementos no hacen captura propia: muestran la del último comando que podía cambiar la pantalla. Por tanto, una espera que agotó el tiempo muestra la app tal como estaba cuando empezó la espera, no cuando se rindió.
3. Usa los paneles del borde derecho para encontrar la causa:

| Quieres saber | Consulta |
| --- | --- |
| El error y la línea que lo lanzó | **Errors**, y luego **Source** para ver el código de la prueba |
| Si el elemento que buscabas estaba en pantalla, y con qué id o etiqueta | **A11y**, el árbol de elementos de la app en el comando seleccionado |
| Con qué se llamó el comando y qué devolvió | **Log** |
| Qué peticiones hizo la app (navegador móvil, o una app nativa de Android con appium-interceptor) | **Network** |

Un selector que falla con "element not found" mientras la captura muestra el elemento suele significar que el id, la etiqueta o el texto del elemento difieren del selector; la pestaña **A11y** muestra lo que la app expone realmente. Los localizadores aparecen allí en el formato de Appium, como `android=new UiSelector()…` o `-ios predicate string:…`.

Para abrir un trace sin instalar nada, arrastra la carpeta a [trace.webdriver.io](https://trace.webdriver.io); el archivo se lee en la pestaña de tu navegador y no se sube a ningún sitio.

## Reproducir una prueba que solo falla en CI {#replay-a-test-that-fails-only-in-ci}

La misma configuración funciona en CI, donde no se puede abrir ninguna ventana. Sube las carpetas `test-results/` como artefacto de la build y ábrelo como se indica arriba; con `retain-on-failure`, una ejecución exitosa no deja nada que subir. En GitHub Actions:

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

Añade [secretos](/docs/devtools/dashboard#secret-redaction) para contraseñas, tokens de API y otros valores antes de compartir un trace.

## Depurar una prueba de Appium inestable {#debug-a-flaky-appium-test}

Una prueba inestable falla en una ejecución y pasa en la siguiente, a menudo porque un elemento aún no estaba en pantalla, una animación seguía en curso o el teclado tapaba el objetivo. Conserva el intento fallido junto a uno que pasó y compara sus pasos.

Con WebdriverIO o Selenium bajo Mocha, reintenta una vez las pruebas fallidas y cambia la política para conservar todas las pruebas que necesitaron un reintento:

```ts
{ mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
```

Cada intento escribe su propia carpeta, con el sufijo `-retry1` en el reintento. Abre ambas y busca el primer paso en el que difieran las capturas o el árbol de elementos. Los adaptadores de Python y Nightwatch no saben qué intento están grabando, así que conserva todos los traces en las ejecuciones en las que busques la inestabilidad: `--devtools-trace-policy on` con pytest. La configuración de Nightwatch anterior ya conserva todos los traces.

## Ver una ejecución en directo {#watch-a-run-live}

Omite `mode: 'trace'` (o las opciones `--devtools-trace-*` con pytest, y pasa `--devtools` en su lugar) para abrir el panel de DevTools mientras se ejecuta la prueba. Muestra cada comando y su captura a medida que ocurren. El árbol de elementos por paso solo se graba en modo trace.

## Pasar un fallo a un agente de programación {#hand-a-failure-to-a-coding-agent}

Cada trace contiene `transcript.md`, un resumen en Markdown de los comandos de la prueba con sus selectores, valores y errores. Indica a tu agente el trace de la prueba fallida y pídele que lea primero `transcript.md`, o haz clic en **Copy** en la pestaña **Transcript** del reproductor. [Agentes de IA](/docs/ai-agents) cubre el resto de esa configuración.

## Próximos pasos {#next-steps}

- [Pruebas móviles](/docs/devtools/mobile): lo que captura cada adaptador en Android e iOS, la red de apps nativas y los ejemplos móviles ejecutables.
- [Modo trace](/docs/devtools/wdio/trace-mode): todas las opciones de trace, incluidas la granularidad y la retención.
- [Reproductor de traces](/docs/devtools/trace-player): las pestañas del reproductor, los atajos de teclado y los enlaces para compartir.