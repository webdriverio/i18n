---
id: selenium
title: Selenium DevTools
description: "Añade la interfaz de depuración de DevTools a las pruebas de Selenium WebDriver en JavaScript o Python con cualquier test runner, y activa el modo trace."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Adaptador de Selenium WebDriver para [WebdriverIO DevTools](https://github.com/webdriverio/devtools), para depurar pruebas de Selenium en **JavaScript** o **Python** con cualquier test runner: un dashboard en vivo y archivos de trace reproducibles con la captura de pantalla, la página, las solicitudes de red y la consola de cada paso.

JavaScript funciona con **Mocha**, **Jest**, **Cucumber** o un script simple: el plugin detecta automáticamente el runner y conecta los límites de las pruebas en consecuencia. Python funciona con **pytest** o un script simple y, con pytest, no requiere ningún cambio en tus archivos de prueba.

Para averiguar por qué falla una prueba, en tu máquina o solo en CI, sigue [Depurar pruebas de Selenium](/docs/devtools/debug-selenium-tests). Esta página es la referencia de cada configuración y opción.

Elige tu lenguaje en las pestañas de abajo; la elección se mantiene a lo largo de la página.

## Instalación {#installation}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```bash
npm install @wdio/selenium-devtools
```

Requiere Node.js 22.23.4+, 24.22.1+ o 26.15.1+ y `selenium-webdriver` 4.8 o posterior. Codificar un screencast `.webm` requiere `ffmpeg` en el `PATH`.

</TabItem>
<TabItem value="python" label="Python">

```bash
pip install selenium-devtools-py
```

**Requiere Python 3.10+ y `selenium>=4.44`.** Ambos están declarados en los metadatos del paquete, así que pip los exige en lugar de dejar que te encuentres una pestaña Network vacía en tiempo de ejecución. La captura de red se suscribe a través de la API pública de eventos BiDi que selenium regeneró en la 4.44; la conexión privada a la que reemplazó se eliminó en esa misma versión, y la 4.44 es lo que fija el mínimo de Python.

Después instala el backend, una sola vez:

```bash
selenium-devtools install-backend
```

pip no puede hacerlo por ti: un wheel no tiene hook de instalación, y el backend es un paquete de Node. Si lo omites, las ejecuciones siguen funcionando y recurren a obtener `@wdio/devtools-backend` con `npx` en el primer uso. Ese fallback cuesta un viaje de ida y vuelta al registro en cada ejecución y falla a mitad de sesión si un proxy rechaza el paquete. `selenium-devtools backend-path` indica si el backend está instalado, `install-backend --force` reinstala uno roto y `uninstall-backend` lo elimina. La instalación va en `$XDG_CACHE_HOME` (por defecto `~/.cache`).

Un `chromedriver` en el `PATH` que no coincida con tu Chrome rompe todas las ejecuciones de Selenium; si no hay ninguno en el `PATH`, Selenium Manager resuelve uno compatible.

</TabItem>
</Tabs>

## Configuración {#setup}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Lo mínimo es un import, `import '@wdio/selenium-devtools'`, en tu archivo de prueba. Con Mocha, Jest y Cucumber no se necesita nada más; `DevTools.configure(...)` es opcional y solo cambia los valores por defecto.

Cada bloque de abajo es un **ejemplo completo, listo para copiar y pegar**, que incluye la llamada a `DevTools.configure(...)`. Elige el runner que usas, coloca el fragmento en tu proyecto y ejecútalo.

### Mocha {#mocha}

```js
// tests/example.test.js
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('smoke test', function () {
  let driver

  before(async function () {
    driver = await new Builder().forBrowser('chrome').build()
  })

  after(async function () {
    if (driver) {
      await driver.quit()
    }
  })

  it('loads the login page and reads the heading', async function () {
    await driver.get('https://the-internet.herokuapp.com/login')
    const heading = await driver.wait(until.elementLocated(By.css('h2')), 10000)
    assert.equal(await heading.getText(), 'Login Page')
  })
})
```

Ejecútalo:

```bash
mocha --timeout 60000 tests/example.test.js
```

> Alternativa: omite el import por archivo y usa `mocha --require @wdio/selenium-devtools` para cargar el plugin una sola vez para toda la ejecución. Aun así necesitas una llamada única a `DevTools.configure(...)` en algún sitio si quieres opciones distintas de las predeterminadas.

### Jest {#jest}

```js
// test/example.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('login flow', () => {
  let driver

  beforeEach(async () => {
    driver = await new Builder().forBrowser('chrome').build()
  }, 60000)

  afterEach(async () => {
    if (driver) {
      await driver.quit()
    }
  })

  test('logs in with valid credentials', async () => {
    await driver.get('https://the-internet.herokuapp.com/login')
    await driver.findElement(By.id('username')).sendKeys('tomsmith')
    await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
    await driver.findElement(By.css('button[type="submit"]')).click()

    await driver.wait(until.urlContains('/secure'), 10000)
    const flash = await driver.findElement(By.id('flash'))
    expect(await flash.getText()).toMatch(/You logged into a secure area/i)
  }, 60000)
})
```

`jest.config.json`:

```json
{
  "testEnvironment": "node",
  "testMatch": ["<rootDir>/test/example.js"],
  "testTimeout": 60000,
  "transform": {}
}
```

Ejecútalo (ESM necesita el flag experimental):

```bash
NODE_OPTIONS=--experimental-vm-modules jest --config jest.config.json
```

### Cucumber {#cucumber}

La estructura dividida de Cucumber implica tres archivos pequeños: uno para cargar el plugin, otro para World/hooks y otro para las definiciones de pasos.

`features/support/setup.js` - carga el plugin y configúralo una vez:

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})
```

`features/support/world.js` - ciclo de vida del driver:

```js
import {
  setWorldConstructor,
  World,
  Before,
  After,
  setDefaultTimeout
} from '@cucumber/cucumber'
import { Builder } from 'selenium-webdriver'

setDefaultTimeout(60000)

class CustomWorld extends World {
  constructor (options) {
    super(options)
    this.driver = null
  }
}

setWorldConstructor(CustomWorld)

Before(async function () {
  this.driver = await new Builder().forBrowser('chrome').build()
})

After(async function () {
  if (this.driver) {
    await this.driver.quit()
    this.driver = null
  }
})
```

`cucumber.json` - conecta el archivo de setup **primero** para que el plugin parchee Selenium antes de que se ejecute cualquier paso:

```json
{
  "default": {
    "import": [
      "features/support/setup.js",
      "features/support/world.js",
      "features/support/steps.js"
    ],
    "paths": ["features/*.feature"],
    "format": ["progress"]
  }
}
```

Ejecútalo:

```bash
cucumber-js --config cucumber.json
```

### Script de Node simple (sin test runner) {#plain-node-script-no-test-runner}

Si ejecutas `node tests/google.test.js` directamente, no hay ningún runner al que el plugin pueda engancharse automáticamente. Por defecto obtienes una única prueba "Selenium Session" en el dashboard, que representa todo el script: cuando el script termina, se cierra como aprobada (o conserva el estado que ya tenía) y su suite se finaliza, de modo que el dashboard muestra la ejecución como terminada. Un script que cierra su driver y construye otro sigue siendo esa misma prueba. Para obtener un límite de prueba con nombre, llama a `DevTools.startTest` / `endTest` alrededor de tu código; una prueba abierta con `startTest` la cierra tu propio `endTest`, no el final del script:

```js
// tests/google.test.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until, Key } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 },
  headless: false
})

async function run () {
  DevTools.startTest('search Google for Selenium')   // opcional - da nombre a la fila de la prueba

  const driver = await new Builder().forBrowser('chrome').build()
  try {
    await driver.get('https://www.google.com')
    const searchBox = await driver.findElement(By.name('q'))
    await searchBox.sendKeys('Selenium WebDriver JavaScript', Key.ENTER)
    await driver.wait(until.titleContains('Selenium'), 10000)
    DevTools.endTest('passed')
  } catch (err) {
    DevTools.endTest('failed')
    throw err
  } finally {
    await driver.quit()
  }
}

run()
```

```bash
node tests/google.test.js
```

> Usa `startTest` / `endTest` solo en scripts de Node simples. Con Mocha / Jest / Cucumber el plugin ya sabe cuándo empieza y termina cada prueba; llamarlos manualmente crearía filas duplicadas.

</TabItem>
<TabItem value="python" label="Python">

### pytest {#pytest}

No hay que poner nada en tus archivos de prueba: el plugin se descubre automáticamente y un flag lo activa para la ejecución:

```bash
pytest --devtools tests/              # dashboard en vivo
pytest --devtools-trace tests/        # escribe un archivo de trace en su lugar (implica --devtools)
```

O deja la elección fijada en el repositorio, para que nadie tenga que acordarse del flag:

```toml title="pyproject.toml"
[tool.pytest.ini_options]
devtools = true
# devtools_trace = true                          # archivo de trace en lugar de un dashboard
# devtools_trace_granularity = "test"            # ... un archivo por prueba
# devtools_trace_policy = "retain-on-failure"    # ... conservando solo lo que falló
```

Un `pytest.ini` con una sección `[pytest]` acepta las mismas claves. Los dos ajustes de trace se explican en [Cuántos archivos y cuáles conservar](#how-many-archives-and-which-ones-to-keep).

La captura siempre es opcional (opt-in): instalar el paquete nunca debe cambiar el comportamiento de una suite existente. Lo único que varía es *cómo* dices que sí:

| Cómo lo activas | Alcance |
|---|---|
| `--devtools` / `--devtools-trace` | esta ejecución |
| `devtools` / `devtools_trace` en `[tool.pytest.ini_options]` | este proyecto |
| `DEVTOOLS_ENABLE=1` (o `DEVTOOLS_PORT=<n>`, que además se conecta a un dashboard que ya esté en ejecución) | esta shell - para CI |

Gana el de mayor prioridad: CLI, luego ini y luego entorno. `pytest -o devtools=false` desactiva el valor por defecto del proyecto para una sola ejecución, por eso no existe `--no-devtools`. `DEVTOOLS_TRACE=1` elige el modo trace pero **no** activa la captura por sí solo, así que exportarlo para tus propios scripts nunca captura una ejecución de pytest que no hayas pedido.

En modo en vivo, el dashboard se abre en una ventana de navegador dedicada y **permanece abierto después de la ejecución** para que puedas inspeccionar lo que ocurrió; ciérralo (o pulsa `Ctrl-C`) para terminar. Dos tipos de ejecución quedan sin capturar aunque lo actives: `--collect-only`, donde no se ejecuta nada, y una ejecución que no recopiló ninguna prueba; de lo contrario, una ruta mal escrita dejaría tu terminal parada en un dashboard vacío.

### Script de Python simple (sin test runner) {#plain-python-script-no-test-runner}

Dos líneas alrededor de tu código de Selenium existente:

```python title="login.py"
import selenium_devtools as devtools
from selenium import webdriver

devtools.enable()                     # abre el dashboard, captura cada comando
# devtools.enable(trace=True)         # o: escribe un trace.zip y no abre ninguna ventana

driver = webdriver.Chrome()
driver.get('https://the-internet.herokuapp.com/login')
driver.find_element('id', 'username').send_keys('tomsmith')
driver.quit()

devtools.wait_for_dashboard_close()   # mantiene la UI abierta para inspeccionar (no hace nada si no hay ventana abierta)
devtools.disable()
```

Si no se puede lanzar ni alcanzar el backend, `enable()` registra una advertencia y devuelve `None`. La captura se omite y tus pruebas se ejecutan igualmente: la falta de dashboard nunca hace fallar una suite.

### Ejecuciones en paralelo (`pytest -n`) {#parallel-runs-pytest--n}

**pytest-xdist funciona sin configuración adicional.** Todos los procesos que informan a una misma ejecución tienen que coincidir en un run id; de lo contrario, el backend trata cada conexión como una ejecución nueva y borra lo que capturó la anterior. Con xdist sí coinciden: el plugin también se carga en el **controlador**, y al activar la captura allí se resuelve el id antes de que xdist lance cualquier worker; los workers son procesos hijos, así que lo heredan.

Lo que realmente se interpreta como ejecuciones separadas: dos invocaciones independientes de `pytest`, o un worker iniciado sin el entorno. Exporta tú mismo `DEVTOOLS_RUN_ID` para unir esos procesos en una sola ejecución.

### Controles de ejecución (Run, Rerun, Run-all) {#run-controls-run-rerun-run-all}

Los tres funcionan con pytest y con un script simple. Una re-ejecución no es un mensaje al proceso en marcha: el backend lanza uno nuevo a partir de un comando que el adaptador publica al arrancar, y un control que no puede atender queda deshabilitado con un motivo.

- Con pytest, cada control selecciona su fila por **nodeid** (`file.py`, `file.py::Class`, `file.py::Class::test`), usando el intérprete que ejecutó tus pruebas. En un script simple, los tres vuelven a lanzar el script.
- Las opciones que acotan una ejecución se descartan en una re-ejecución dirigida: `-k`, `-m`, `--deselect`, `--lf`/`--ff`/`--sw` y `-n`/`--dist`. Un filtro que se mantuviera solo podría acotar la prueba nombrada a nada, lo que pytest reporta como una salida limpia.
- La re-ejecución se lanza en el **rootdir** de pytest, y las rutas posicionales del comando Run-all se convierten en absolutas. Una opción que lleve una ruta *relativa* (`-c`, `--junitxml`) se resuelve respecto al rootdir en una re-ejecución.
- Una re-ejecución informa al **dashboard en el que pulsaste el botón** y no abre una segunda ventana. Run-all mantiene tu invocación original incluso después de una re-ejecución dirigida.

Dos límites: un dashboard que ya estaba en ejecución cuando te conectaste conserva el directorio en el que se inició, y con `pytest -n` el estado del dashboard pertenece al worker que se conectó en último lugar.

### Preserve & Rerun {#preserve--rerun}

Una fila fallida lleva un segundo botón junto a Rerun. Toma una instantánea del intento, vuelve a ejecutar la prueba y la pestaña **Compare** muestra las diferencias entre ambos: comandos, consola y red lado a lado. La instantánea se toma antes de que empiece la re-ejecución; preservar después de que se haya conectado una nueva ejecución se rechaza (HTTP 409). Un Rerun normal descarta todas las líneas base, así que la pestaña Compare desaparece tras una re-ejecución ordinaria.

</TabItem>
</Tabs>

## Opciones de configuración {#configuration-options}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| Opción | Tipo | Por defecto | Descripción |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | Puerto del servidor backend de DevTools. Se incrementa automáticamente si ya está en uso. |
| `hostname` | `string` | `'localhost'` | Hostname al que se vincula el servidor backend. |
| `openUi` | `boolean` | `true` | Abre automáticamente la UI de DevTools en una nueva ventana de Chrome. Usa `false` para CI. |
| `captureScreenshots` | `boolean` | `true` | Captura una pantalla después de cada comando WebDriver exitoso. |
| `headless` | `boolean` | `false` | Ejecuta el navegador de **prueba** en modo headless (inyecta `--headless=old`). La ventana de la UI de DevTools no se ve afectada. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Grabación de vídeo `.webm` por sesión. Las opciones coinciden con la página [WebdriverIO Screencast](/docs/devtools/wdio/screencast). |
| `rerunCommand` | `string` | auto | Plantilla de comando para re-ejecutar cada prueba. Se sustituye `{{testName}}`. Si se omite, se deriva automáticamente del argv del runner. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` abre la UI de DevTools; `trace` la omite y escribe un artefacto portable en su lugar; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) escribe solo el manifiesto de artefactos, sin trace. Consulta [Modo trace](/docs/devtools/wdio/trace-mode). Tiene prioridad sobre `openUi`. |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Estructura del artefacto de trace. Solo se aplica cuando `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Un trace por sesión / archivo spec / prueba. `'test'` escribe cada uno en `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Solo se aplica cuando `mode: 'trace'`. Consulta [Modo trace](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Qué traces conservar. Se combina con `traceGranularity: 'test'`. Solo se aplica cuando `mode: 'trace'`. |
| `filmstrip` | `boolean` | `true` | Graba un screencast denso y continuo en el trace para recorrerlo fotograma a fotograma en el reproductor. Solo se aplica cuando `mode: 'trace'`. El grabador por sondeo se salta un ciclo mientras un comando o una captura por acción ocupa el driver (una vez que el fotograma más reciente tiene tres intervalos de antigüedad, sondea de todos modos, así que el mayor hueco es de unos tres intervalos más una captura; nunca durante un clic, la escritura o una captura), y conserva la captura de pantalla de cada captura por acción como fotograma, de modo que sus sondeos no se ponen en cola delante de la prueba. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Almacena las hojas de estilo y fuentes que usaron las páginas, para que el reproductor las reproduzca desde el archivo en lugar del sitio; `'none'` no almacena nada. Las imágenes siempre se reproducen desde el sitio. Solo se aplica cuando `mode: 'trace'`. Consulta [Modo trace](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Modo trace + `traceGranularity: 'test'`. Captura de pantalla por prueba, adjuntada en línea a Allure (`image/png`) mediante `allure-js-commons` cuando hay un adaptador de runner de Allure activo. |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Modo trace + `traceGranularity: 'test'`. Vídeo de screencast por prueba, conservado según la política indicada, adjuntado en línea a Allure (`video/webm`) mediante `allure-js-commons` cuando hay un adaptador de runner de Allure activo. |
| `emitArtifactsManifest` | `boolean` | auto | Escribe el manifiesto `devtools-artifacts-<sessionId>.json` —el índice genérico que consumen los reporters/CI para descubrir los artefactos producidos— junto al trace. Desactivado por defecto; **se activa automáticamente** cuando hay un runtime de `allure-js-commons` activo. Solo en modo trace. |
| `captureAssertions` | `boolean` | `true` | Captura las aserciones de `node:assert`, `expect` de jest y chai (aprobadas y fallidas) como filas de acción del trace. Consulta [Aserciones](#assertions). Usa `false` para desactivarlo. |
| `recordOrder` | `boolean` | `false` | Registra el orden en que cada página vio sus respuestas `fetch`/XHR, temporizadores, animation frames y eventos de entrada, y dónde cayó cada comando en ese orden (una llamada extra a la página por comando), conservado con una prueba preservada y en los archivos de trace. Replay network reproduce entonces en ese orden. Consulta [Registrar el orden de los eventos de la página](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | Sustituye el valor de los campos de contraseña por `••••` en la página reproducida, y oculta lo que se escribió en ellos y los valores de las cabeceras `Authorization`, `Proxy-Authorization`, `Cookie` y `Set-Cookie` en las filas de comandos, la red, la consola y el trace, tanto en modo en vivo como en modo trace. `false` desactiva ambas cosas ([consulta Enmascaramiento de contraseñas](/docs/devtools/dashboard#password-masking) y [Ocultación de secretos](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Enmascara además el texto y el valor de cada elemento que coincida con estos selectores CSS, y todo lo que contenga, en la página reproducida. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Valores sustituidos por `••••` en todo lo que reciben el dashboard y el trace, además de las contraseñas escritas que oculta `maskInputs`: filas de comandos, consola, red, DOM, fuentes. `{ env: 'NAME' }` lee el valor de esa variable al arrancar; un valor de menos de 4 caracteres se ignora con una advertencia ([consulta Ocultación de secretos](/docs/devtools/dashboard#secret-redaction)) |

```js
DevTools.configure({
  port: 3000,
  hostname: 'localhost',
  headless: false,
  openUi: true
})
```

> `port` y `hostname` solo surten efecto antes de que arranque el backend, lo cual ocurre cuando se construye el primer driver, así que llama a `DevTools.configure(...)` antes de eso; una llamada posterior los ignora con una advertencia. Una re-ejecución mantiene el backend de su padre, digan lo que digan.

> **Para CI**, establece tanto `headless: true` (oculta el navegador de prueba) como `openUi: false` (no intenta abrir la ventana del dashboard; los entornos de CI no tienen pantalla). El backend sigue ejecutándose en el puerto configurado, así que puedes abrir la UI más tarde si lo necesitas.

### Aserciones {#assertions}

Las aserciones aprobadas y fallidas aparecen como filas en la lista Actions y en el trace, y los fallos llegan a la pestaña Errors:

- **`node:assert`:** `assert.equal(actual, expected)` es una fila `assert.equal` que lleva **expected** y **actual**.
- **`expect` global de jest:** cada llamada a un matcher es una fila con el nombre de la llamada, como `expect.toBe`, `expect.not.toBe` o `expect.resolves.toEqual`. Una fila fallida lleva el mensaje de jest y los valores que comparó el matcher. Un `expect` que un spec importa (`import { expect } from '@jest/globals'`) es propio y no se captura.
- **chai:** `expect(x).to.equal(y)` y `x.should.equal(y)` son filas `expect.equal` (`expect.not.equal` cuando se niegan), y `assert.equal(a, b)` es una fila `assert.equal`. Se captura la copia de chai que resuelven tus specs; un plugin de chai registrado después de que se cargue el adaptador no.

Una aserción sobre un valor leído de la página nombra el elemento del que se leyó, de modo que al seleccionar la fila se recuadra ese elemento: `expect(await heading.getText()).toBe('Secure Area')` lleva el localizador con el que se encontró `heading`. Los errores y la salida propios de jest y chai no cambian.

</TabItem>
<TabItem value="python" label="Python">

No hay objeto de opciones: nada específico de devtools tiene que aparecer en tu código de prueba. Con pytest configuras el adaptador del mismo modo que configuras pytest; un script pasa argumentos con nombre a `enable()`; todo lo que no tiene flag es una variable de entorno.

| Flag de pytest | `[tool.pytest.ini_options]` | Efecto |
|---|---|---|
| `--devtools` | `devtools = true` | Captura esta ejecución y abre el dashboard. |
| `--devtools-trace` | `devtools_trace = true` | Captura esta ejecución y escribe un archivo de trace en lugar de abrir un dashboard. Implica `--devtools`. |
| `--devtools-trace-resources <styles\|none>` | `devtools_trace_resources = none` | Modo trace: almacena las hojas de estilo y fuentes que usaron las páginas (`styles`, el valor por defecto) o nada (`none`). Consulta [Hojas de estilo y fuentes](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `--devtools-trace-granularity <session\|test>` | `devtools_trace_granularity = test` | Un archivo para toda la ejecución (`session`, el valor por defecto) o uno por prueba. Implica `--devtools-trace`, salvo que un valor explícito de `devtools_trace` tenga prioridad (consulta [la tabla de precedencia](#how-many-archives-and-which-ones-to-keep)). |
| `--devtools-trace-policy <policy>` | `devtools_trace_policy = "retain-on-failure"` | Qué archivos merece la pena conservar. Implica `--devtools-trace` de la misma manera. Consulta [Cuántos archivos y cuáles conservar](#how-many-archives-and-which-ones-to-keep). |
| `--devtools-no-mask-inputs` | `devtools_mask_inputs = false` | Registra los campos de contraseña tal como se escribieron en la página reproducida, y deja de ocultar las contraseñas escritas y las cabeceras de credenciales en lo que envía el adaptador. Consulta [Enmascaramiento de contraseñas](/docs/devtools/dashboard#password-masking). |
| `--devtools-mask-selector <css>` (repetible) | `devtools_mask_selectors` (uno por línea) | Enmascara además el texto y el valor de cada elemento que coincida con el selector en la página reproducida. |
| `--devtools-record-order` | `devtools_record_order = true` | Registra el orden de las respuestas, temporizadores, frames y eventos de entrada de cada página y sitúa cada comando en él, para que Replay network reproduzca en ese orden. También `record_order=True` en `enable()` y `DEVTOOLS_RECORD_ORDER=1`. Consulta [Registrar el orden de los eventos de la página](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `--devtools-secret <value>` (repetible) | | Oculta este valor en todo lo que envía el adaptador, desde el inicio de la ejecución. Se elimina de los comandos Run-all y de re-ejecución que guarda el dashboard, así que una re-ejecución desde el dashboard no lo oculta; es preferible `--devtools-secret-env`. Consulta [Ocultación de secretos](/docs/devtools/dashboard#secret-redaction). |
| `--devtools-secret-env <NAME>` (repetible) | `devtools_secret_envs` (nombres de variables, uno por línea) | Oculta el valor de esta variable de entorno, leído al arrancar; una re-ejecución lo hereda. `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` hace lo mismo. |

Gana el de mayor prioridad: CLI, luego ini y luego el entorno de abajo. `pytest -o devtools=false` desactiva un valor por defecto del proyecto para una ejecución, y `pytest -o devtools_trace_policy=on` hace lo mismo con cualquiera de los demás.

| Variable | Efecto |
|---|---|
| `DEVTOOLS_ENABLE=1` | Activa la captura, si ningún flag u opción ini lo ha hecho ya. |
| `DEVTOOLS_PORT=<n>` | Se conecta a un dashboard que ya escucha en este puerto; también activa la captura. |
| `DEVTOOLS_HOST=<host>` | Host en el que se accede al dashboard (por defecto `localhost`). |
| `DEVTOOLS_TRACE=1` | Escribe un archivo de trace en lugar de abrir un dashboard. Selecciona el modo en un script simple; con pytest no activa la ejecución por sí sola. |
| `DEVTOOLS_TRACE_GRANULARITY=<session\|test>` | Modo trace: un archivo para toda la ejecución, o uno por prueba. Es ambiental, así que nunca selecciona el modo trace por sí sola; combínala con `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_TRACE_RESOURCES=none` | Modo trace: no almacena hojas de estilo ni fuentes en el archivo. |
| `DEVTOOLS_TRACE_POLICY=<policy>` | Modo trace: qué archivos merece la pena conservar. Es ambiental, así que nunca selecciona el modo trace por sí sola; combínala con `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_FILMSTRIP=0` | Modo trace: deja fuera del archivo el filmstrip denso. |
| `DEVTOOLS_A11Y=0` | Modo trace: omite el árbol A11y y los rectángulos de elementos por acción. |
| `DEVTOOLS_MASK_INPUTS=0` | Registra los campos de contraseña tal como se escribieron en la página reproducida, y deja de ocultar las contraseñas escritas y las cabeceras de credenciales en lo que envía el adaptador. |
| `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` | Oculta los valores de estas variables de entorno, leídos al arrancar, en todo lo que envía el adaptador. |
| `DEVTOOLS_MASK_SELECTORS=.a,.b` | Selectores CSS separados por comas cuyas coincidencias también se enmascaran en la página reproducida. |
| `DEVTOOLS_OPEN=0` | No abre la ventana del dashboard (CI). |
| `DEVTOOLS_BIDI=0` | Desactiva BiDi y, con él, la captura de consola y red. |
| `DEVTOOLS_RUN_ID=<id>` | Une varios procesos en una sola ejecución. |
| `DEVTOOLS_BACKEND_CMD=<cmd>` | Inicia el backend con un comando explícito en lugar del resuelto. |

Se establecen por ti en lugar de por ti mismo (se listan para que un valor inesperado sea reconocible): `DEVTOOLS_RUNNER_CWD`, `DEVTOOLS_APP_REUSE` / `DEVTOOLS_APP_HOST` / `DEVTOOLS_APP_PORT` y `DEVTOOLS_RERUN_LAUNCH_COMMAND`.

El backend es una aplicación de Node, así que **Node.js 22.23.4+, 24.22.1+ o 26.15.1+ debe estar disponible en todos los modos** (las primeras versiones con la corrección del almacén de CA para el compromiso de la CA intermedia de eMudhra y, en la 26, la primera con la corrección de `JSON.parse` para CVE-2026-143945; las líneas impares 23 y 25 se rechazan), incluso en modo trace, donde nunca se abre una ventana de dashboard. No es solo la UI: el recolector de la página lo sirve el backend, todo el flujo de eventos viaja por su WebSocket y, en modo trace, también es lo que construye el archivo. `enable()` comprueba Node de antemano y nombra lo que falta en lugar de fallar más tarde con un timeout de arranque. El adaptador encuentra o lanza el backend por ti, en este orden: un backend que lanzó esta ejecución como re-ejecución, luego `DEVTOOLS_PORT` (conexión), luego `DEVTOOLS_BACKEND_CMD`, luego el backend instalado con `selenium-devtools install-backend` y luego `npx @wdio/devtools-backend@<pinned version>`. La versión fijada es la misma para cada versión del adaptador, de modo que el backend siempre habla el contrato de comunicación del adaptador. El backend también sirve los scripts de página que el adaptador ejecuta después de cada comando (la comprobación de disponibilidad del recolector, su inyección y vaciado, y la lectura de los tiempos de navegación), así que los scripts son los mismos que ejecutan los adaptadores de JavaScript. Un backend que inicies tú mismo o al que te conectes con `DEVTOOLS_PORT` o `DEVTOOLS_BACKEND_CMD` debe ser al menos tan reciente como la versión fijada del adaptador: con uno más antiguo, la ejecución registra una advertencia y continúa con la reproducción del DOM y los tiempos de navegación desactivados. Consulta [ejecutar el backend por separado](/docs/devtools/dashboard#running-the-backend-on-its-own) si prefieres gestionarlo tú mismo, o apunta `DEVTOOLS_PORT` a uno que ya tengas en ejecución, en cuyo caso no se necesita Node local.

### Aserciones {#assertions-1}

Las sentencias `assert` aprobadas y fallidas aparecen como filas con **expected** y **actual**, y los fallos llegan a la pestaña Errors. En Python, `assert` es una sentencia y no una llamada, así que, a diferencia del parcheo de `node:assert` del adaptador de Node, no hay nada que envolver: el resultado lo proporciona el runner.

Una fila de aserción también nombra el elemento del que se leyó su valor, de modo que al seleccionar la fila se recuadra ese elemento: `assert heading.text == "Secure Area"` lleva el localizador con el que se encontró `heading`, y lo mismo ocurre con un valor de `get_attribute`, `is_displayed` o cualquier otra lectura de elemento. Solo cuenta una lectura hecha antes en la misma prueba. Un valor leído de la propia página, como `driver.title` o `driver.current_url`, no nombra ningún elemento, aunque el texto de algún elemento sea el mismo.

**Con pytest**, los valores provienen del reescritor de aserciones, así que cada fila lleva operandos reales. Capturar las aserciones *aprobadas* requiere el `enable_assertion_pass_hook` de pytest, que el plugin activa por sí mismo. Una salvedad: pytest decide por módulo, *mientras lo reescribe*, si emitir ese hook, así que un módulo cuyo bytecode reescrito se cacheó antes de instalar el plugin sigue informando solo de fallos. El adaptador lo indica una vez durante la recolección y nombra la caché que hay que borrar, que **no** siempre es el `__pycache__` junto a tus pruebas, ya que `sys.pycache_prefix` (establecido por defecto en el Python del sistema de macOS) envía todos los módulos reescritos a un único árbol central.

**En un script simple** no hay reescritor, así que los resultados provienen de los eventos de línea del intérprete y los valores se leen del frame que está a punto de ejecutar el assert. Solo se resuelven las lecturas que no pueden ejecutar tu código: un literal o una variable local se resuelven, un atributo o una llamada no, porque evaluar `driver.current_url` una segunda vez emitiría otro comando WebDriver. Una aserción cuyo valor observado no pudo leerse de esta manera no nombra ningún elemento, ya que adivinar solo a partir del valor esperado podría recuadrar un elemento que en algún momento tuvo el mismo texto.

</TabItem>
</Tabs>

## Modo trace {#trace-mode}

Vía de captura headless, en **ambos lenguajes**: no se abre ninguna ventana de la UI de DevTools y la ejecución escribe un archivo de trace portable en una carpeta `test-results/`, con la misma forma que el artefacto de trace de WebdriverIO. Los dos solo se diferencian en cuánto del artefacto puedes ajustar y en quién lo construye.

`DEVTOOLS_CAPTURE_TIMING=1` en una ejecución en modo trace, en cualquiera de los dos lenguajes, cronometra cada captura por acción. Cuando se escribe el trace, la ejecución imprime una tabla por sonda en stderr y añade los registros en bruto a `capture-timing-<pid>.ndjson` junto al trace. Solo mide; consulta [Medir el coste de la captura](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Al final de la sesión, el propio adaptador escribe `trace-<sessionId>.zip` (o un directorio) en `test-results/`, junto al directorio de prueba / configuración resuelto.

```js
DevTools.configure({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // opcional; por defecto 'zip'
})
```

En modo trace se omiten la vinculación del puerto del backend, la ventana de la UI y la opción `screencast`. Para la referencia completa de funcionalidades (contenido del artefacto, visor, pruebas móviles, cuándo elegir `zip` o `ndjson-directory`), consulta la [página de Modo trace](/docs/devtools/wdio/trace-mode).

### Artefactos por prueba y retención {#per-test-artifacts-and-retention}

Con `traceGranularity: 'test'` cada prueba obtiene su propia carpeta de artefactos, y `tracePolicy` decide cuáles se conservan (p. ej. `retain-on-failure`). En ese modo también puedes capturar un `screenshot` (PNG) y un `video` (`.webm`) por prueba, y activar un `filmstrip` denso grabado en el trace para recorrerlo fotograma a fotograma. Cuando hay un adaptador de runner `allure-js-commons` activo, los traces / capturas / vídeos por prueba se adjuntan en línea al informe de Allure (y `emitArtifactsManifest` se activa automáticamente); de lo contrario, se escriben en `test-results/` y se registran en el manifiesto.

```js
DevTools.configure({
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure',
  filmstrip: true,
  screenshot: 'only-on-failure',
  video: 'retain-on-failure'
})
```

</TabItem>
<TabItem value="python" label="Python">

No hay objeto de opciones que configurar: un flag con pytest, un argumento con nombre en un script:

```bash
pytest --devtools-trace tests/        # implica --devtools
DEVTOOLS_TRACE=1 python3 login.py     # script simple; igual que devtools.enable(trace=True)
```

```python title="login.py"
devtools.enable(trace=True)           # escribe un trace.zip en lugar de abrir un dashboard
```

El archivo se guarda en `test-results/` junto al archivo de prueba del que procede el primer comando capturado (el mismo directorio en el que ya se escriben los vídeos de screencast), con el nombre `trace-<sessionId>.zip`, o con el nombre de cada prueba cuando pides [un archivo por prueba](#how-many-archives-and-which-ones-to-keep). Cuando ningún comando llevaba una ubicación de código fuente tuya, recurre a `test-results/` en el directorio actual.

**No se abre ninguna ventana de dashboard.** El artefacto es la salida, y una ejecución en vivo se bloquea en la ventana hasta que la cierras: una ventana convertiría la escritura de un archivo en una sesión interactiva. El backend sigue arrancando, porque es lo que *construye* el archivo: las transformaciones del trace están en TypeScript, así que una ejecución de Python se las pide al backend en lugar de incluir una segunda copia. Esa es la única diferencia con el modo trace sin backend del adaptador de JavaScript, y el motivo por el que [se requiere Node.js 22.23.4+, 24.22.1+ o 26.15.1+ en todos los modos](#configuration-options).

El modo trace captura la página (una captura de pantalla, más el árbol A11y en una página) solo después de un comando que pueda cambiarla, como hace el adaptador de JavaScript. Una lectura, espera o búsqueda (`find_element`, `.text`, `is_displayed()`, `is_enabled()`, `current_url`, `title`, `get_attribute`, ...) no toma captura, y su fila muestra la captura del último comando que tomó una. Un comando que el adaptador no sabe que es una lectura se captura, así que un script o una cadena de `actions` que mueva la página también. El primer comando de cada prueba con fila en el trace se captura aunque sea una lectura, para que una prueba que empieza con lecturas tenga un fotograma, y cuando hay lecturas después de la última captura de una prueba, el final de la prueba toma una más, con la marca de tiempo de esa captura y reemplazándola. En una app nativa, la captura es la captura de pantalla y el page source.

Sin un screencast enviado por el navegador (una app nativa, Safari, Firefox), el filmstrip se construye a partir de estas capturas, así que un comando que no toma captura puede tomar una solo para el filmstrip, sin captura en la fila ni árbol A11y: cada comando que emite un `WebDriverWait` y que retorna (un sondeo que lanza una excepción, como `NoSuchElementException`, no toma ninguna), y cualquier otra lectura una vez que han pasado 200 ms (el intervalo de sondeo del adaptador de JavaScript) desde el último fotograma. La captura de fin de prueba también es un fotograma, así que el filmstrip termina donde terminó la prueba.

Además de las filas de comandos, capturas y selectores, consola y red descritos arriba, el archivo contiene:

| En el archivo | Por defecto | Desactivar |
|---|---|---|
| DOM time-travel - el flujo de mutaciones que el reproductor reproduce paso a paso | activado | - |
| Filmstrip denso - los fotogramas del screencast, incluidos en el trace en lugar de un `.webm` | activado | `DEVTOOLS_FILMSTRIP=0` |
| Árbol A11y y superposición de elementos - leídos junto a cada comando capturado, con dos viajes de ida y vuelta extra cada uno | activado | `DEVTOOLS_A11Y=0` |

El modo trace no codifica ningún `.webm`, así que no necesita `ffmpeg`: los fotogramas *son* el filmstrip.

**La exportación se solicita cuando termina la ejecución, no cuando sale el proceso**: pytest la pide en `sessionfinish` y el `disable()` de un script exporta antes de cerrar el transporte, así que CI obtiene el artefacto tanto si hubo una ventana como si no.

### Cuántos archivos y cuáles conservar {#how-many-archives-and-which-ones-to-keep}

Dos ajustes lo deciden, y ninguno significa nada fuera del modo trace.

**Granularidad** - cuántos archivos escribe la ejecución:

| `--devtools-trace-granularity` | Resultado |
|---|---|
| `session` (por defecto) | Un archivo para toda la ejecución. |
| `test` | Un archivo por prueba, cada uno con solo los comandos, consola, red, mutaciones del DOM, árboles a11y y fotogramas de screencast de esa prueba. |

Aquí no hay, deliberadamente, un valor `spec`. El spec de este adaptador *es* su archivo de prueba, así que un tercer nombre solo podría significar silenciosamente uno de los dos anteriores.

**Política** - cuáles de esos archivos se conservan:

| `--devtools-trace-policy` | Resultado |
|---|---|
| `on` (por defecto) | Conserva todo. |
| `retain-on-failure` | Conserva solo lo que falló. |
| `retain-on-first-failure`, `on-first-retry`, `on-all-retries`, `retain-on-failure-and-retries` | Se aceptan, pero hoy se comportan **exactamente igual que `retain-on-failure`**. |

Esos cuatro últimos aún no tienen en cuenta los reintentos, y vale la pena decirlo claramente en lugar de que lo descubras por un archivo que esperabas: nada de lo que este adaptador envía lleva un número de intento, así que una prueba reintentada sobrescribe su propio resultado anterior y la pregunta sobre reintentos no se puede plantear en absoluto. El backend registra esta degradación en lugar de fingir lo contrario. Elige uno solo si quieres `retain-on-failure` con un nombre que significará más en el futuro.

Los dos se combinan:

| Granularidad | Política | Lo que obtienes |
|---|---|---|
| `test` | `retain-on-failure` | Solo las pruebas que fallaron. |
| `session` | `retain-on-failure` | El archivo de toda la ejecución, si algo en él falló. |
| cualquiera | `on` | Todo. |

Cada archivo conservado con granularidad `test` lleva el nombre de su prueba (`trace-<test>-<hash>.zip`, con el hash tomado del nodeid de la prueba para que dos casos parametrizados que comparten título no se sobrescriban). Una ejecución que no conserva nada no escribe nada, y esa es la idea: los archivos que te quedan son los que merece la pena abrir, y una exportación rechazada es la política funcionando, no un fallo.

Establécelos para una ejecución:

```bash
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

O déjalos fijados en el repositorio, para que un colaborador que clone el proyecto capture de la misma forma sin que se lo digan:

```ini title="pytest.ini"
[pytest]
devtools_trace = true
devtools_trace_granularity = test
devtools_trace_policy = retain-on-failure
```

`[tool.pytest.ini_options]` en `pyproject.toml` acepta las mismas claves, y `pytest -o devtools_trace_policy=on tests/` sobrescribe una de ellas para una sola ejecución sin editar el archivo. Una versión completamente comentada (cada ajuste y cada variable de entorno, con para qué sirve cada uno) está en el repositorio en [`examples/selenium-py/pytest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py/pytest).

Un script simple pasa los mismos dos como argumentos con nombre:

```python title="login.py"
devtools.enable(trace_granularity='test', trace_policy='retain-on-failure')
```

**Nombrar cualquiera de los dos explícitamente selecciona el modo trace.** El flag de CLI, la opción ini y el argumento de `enable()` lo implican, ya que una política o una granularidad no significan nada en modo en vivo, y respetarlas sin el modo descartaría en silencio lo que pediste. `DEVTOOLS_TRACE_POLICY` y `DEVTOOLS_TRACE_GRANULARITY` deliberadamente **no** lo hacen: una variable exportada es ambiental y puede haberse establecido para otro script en la misma shell, así que cambiar una ejecución en vivo a modo trace por ese motivo quitaría el dashboard que nadie pidió perder; combínalas con `DEVTOOLS_TRACE=1`. Una ejecución que acaba ignorando un ajuste de trace exportado registra una advertencia, en lugar de dejar que notes un archivo que nunca apareció.

Con pytest, un valor explícito de `devtools_trace` tiene prioridad sobre esa implicación en su propio nivel y por debajo, así que `pytest -o devtools_trace=false` obtiene una ejecución en vivo de un proyecto cuyo archivo ini fija una política o una granularidad. La línea de comandos (los flags `--devtools-trace*` y `-o`) es un nivel, el archivo ini el siguiente, y decide la primera fila de abajo que se aplique:

| El modo trace lo decide | Resultado |
|---|---|
| `--devtools-trace` | activado |
| `-o devtools_trace=<bool>` | ese valor |
| `--devtools-trace-policy` / `--devtools-trace-granularity`, o `-o` para cualquiera de ellos | activado |
| `devtools_trace` en el archivo ini | ese valor |
| una política o granularidad en el archivo ini | activado |
| `DEVTOOLS_TRACE` | lo lee `enable()` cuando nada de lo anterior decidió |

No hay flag para "trace desactivado", así que `-o devtools_trace=false` es la forma de decirlo desde la línea de comandos. Una política o granularidad sin modo trace no tiene efecto, no activa la captura por sí sola, y la ejecución registra una advertencia que la nombra.

</TabItem>
</Tabs>

### Ver el trace {#viewing-the-trace}

Abre cualquier `.zip` de trace en el reproductor propio: la misma UI de DevTools en un modo **player** dedicado:

```bash
npx show-trace path/to/trace.zip      # en un proyecto que instala el adaptador
npx show-trace test-results/          # una carpeta de zips por prueba, listados por prueba
pnpm show-trace path/to/trace.zip     # desde el monorepo de devtools
```

El bin `show-trace` se incluye en `@wdio/selenium-devtools`, así que está disponible en cualquier proyecto que lo instale, sin dependencias adicionales. Un proyecto de Python no instala ningún adaptador de JavaScript, pero el mismo reproductor viene con el backend que el adaptador ya obtiene por ti: `npx -p @wdio/devtools-backend show-trace path/to/trace.zip`.

Como el adaptador de Selenium captura el **flujo de mutaciones del DOM** de la página y una instantánea de elementos / accesibilidad por comando junto a cada captura de pantalla, un trace de Selenium aprovecha todo el conjunto de funcionalidades del reproductor: DOM time-travel, la pestaña A11y y la superposición para elegir localizadores, la pestaña Transcript con Copy-for-LLM, el anidamiento Feature → Scenario → Step de Cucumber y la línea de tiempo desplazable. Un trace de Python lleva el mismo flujo de mutaciones y la instantánea por acción (allí la lectura de elementos / a11y es solo en modo trace, y está activada por defecto); el anidamiento Gherkin es lo único que no tiene equivalente en pytest.

El trace usa un esquema NDJSON portable, así que el mismo `.zip` (o directorio) también se abre en otros visores de trace compatibles. Consulta la página **[Trace Player](/docs/devtools/trace-player)** para ver la guía completa.

Para abrir un trace sin instalar nada, o para compartir un enlace a uno, usa el [reproductor alojado](/docs/devtools/trace-player#hosted-player) en [trace.webdriver.io](https://trace.webdriver.io): analiza el zip en la pestaña de tu navegador y no sube nada, abre un zip desde una URL con `?trace=<url>`, y un [enlace](/docs/devtools/trace-player#links) puede indicar la acción y la pestaña en la que abrirse.

## API pública {#public-api}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure(opts)             // establece opciones de ejecución (ver arriba)
DevTools.startTest(name, meta?)      // marca un límite de prueba con nombre (solo scripts de Node simples)
DevTools.endTest('passed'|'failed'|'skipped'|'pending')
```

Con Mocha / Jest / Cucumber el plugin se engancha automáticamente al ciclo de vida del runner, así que no necesitas llamar a `startTest` / `endTest` manualmente; hacerlo crearía filas duplicadas.

</TabItem>
<TabItem value="python" label="Python">

```python
import selenium_devtools as devtools

devtools.enable()                     # conecta e instrumenta; idempotente
devtools.disable()                    # desmonta; se puede llamar dos veces sin problema
devtools.wait_for_dashboard_close()   # bloquea hasta que se cierra la ventana
devtools.get_capturer()               # el SessionCapturer activo, o None
devtools.dashboard_url()              # la URL en la que se sirve el dashboard
devtools.export_trace()               # escribe el archivo de trace ahora (solo modo trace)
```

`enable()` acepta un `host` y un `port` opcionales, además de argumentos con nombre:

```python
devtools.enable(trace=True)                            # escribe un trace.zip; no abre ninguna ventana
devtools.enable(trace=True, filmstrip=False)           # ... sin el filmstrip denso
devtools.enable(trace=True, a11y=False)                # ... sin la lectura de elementos / a11y por acción
devtools.enable(trace_granularity='test')              # ... un archivo por prueba (implica trace=True)
devtools.enable(trace_policy='retain-on-failure')      # ... conserva solo lo que falló (implica trace=True)
```

`filmstrip` y `a11y` se aplican solo al modo trace, y ambos están activados por defecto (`DEVTOOLS_FILMSTRIP` / `DEVTOOLS_A11Y` establecen lo mismo desde el entorno). `trace` recurre a `DEVTOOLS_TRACE`. `trace_granularity` y `trace_policy` recurren a `DEVTOOLS_TRACE_GRANULARITY` / `DEVTOOLS_TRACE_POLICY`, y pasar cualquiera de los dos activa el modo trace por sí solo; consulta [Cuántos archivos y cuáles conservar](#how-many-archives-and-which-ones-to-keep). Un valor fuera del conjunto aceptado genera una advertencia y recurre al valor por defecto, en lugar de descubrirse más tarde como un archivo que falta.

Con pytest, el plugin controla todo esto a partir de `--devtools` / `--devtools-trace` (o la opción ini correspondiente, o `DEVTOOLS_ENABLE=1`), y los límites de las pruebas provienen de los propios hooks de pytest: no hay equivalente de `startTest` / `endTest` al que llamar.

</TabItem>
</Tabs>

## Ejemplos {#examples}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Hay ejemplos funcionales en el directorio `examples/` de la raíz del repositorio. Construye el workspace una vez (`pnpm install && pnpm build`) y luego ejecuta desde la raíz del repositorio. `pnpm demo:selenium` ejecuta el ejemplo por defecto (Cucumber); las variantes por runner son:

| Directorio | Runner | Comando |
|-----------|--------|---------|
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha | `pnpm --filter @wdio/selenium-devtools example:mocha` |
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha + allure-mocha | `pnpm --filter @wdio/selenium-devtools example:mocha:allure` |
| [`examples/selenium-js/jest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/jest) | Jest | `pnpm --filter @wdio/selenium-devtools example:jest` |
| [`examples/selenium-js/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/cucumber) | Cucumber | `pnpm demo:selenium` |
| [`examples/selenium-js/mobile/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mobile) | Mocha sobre Appium | `pnpm demo:selenium:mobile` |

</TabItem>
<TabItem value="python" label="Python">

Los ejemplos de Python están en [`examples/selenium-py/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py). Instala el adaptador y construye el workspace una vez (`pnpm install && pnpm build`, para que exista el backend) y luego ejecuta desde la raíz del repositorio. Las demos ejecutan `python3` directamente, así que el adaptador debe estar instalado en ese intérprete: `python3 -m venv .venv && source .venv/bin/activate && pip install -e packages/selenium-devtools-py`.

| Ejemplo | Qué muestra | Comando |
|---|---|---|
| `scripts/web_form.py` | La configuración de tres líneas para un script simple | `pnpm demo:python` |
| `scripts/login.py` | Un script más largo: navegación, rellenado de formulario, aserciones | `pnpm demo:python:login` |
| `mobile/android/`, `mobile/ios/` | Appium: la app Reloj de Android, o Ajustes de iOS con `DEVTOOLS_MOBILE_PLATFORM=ios` (primero `pip install -r examples/selenium-py/requirements-mobile.txt`) | `pnpm demo:python:mobile` |
| `pytest/` | pytest con una clase y una prueba a nivel de módulo, más un `pytest.ini` que fija `devtools = true` y comenta todos los demás ajustes con lo que hacen. Se ejecuta en vivo; `DEVTOOLS_MODE=trace` lo cambia a un archivo por prueba fallida mediante el propio `conftest.py` del ejemplo (el adaptador en sí no lee `DEVTOOLS_MODE`) | `pnpm demo:python:pytest` |

</TabItem>
</Tabs>

## Funcionalidades {#features}

El adaptador de Selenium ofrece la misma experiencia de UI de DevTools que WebdriverIO, en ambos lenguajes. Todas las funcionalidades de abajo se capturan automáticamente sin configuración específica: basta con el `DevTools.configure({})` base en JavaScript, o `pytest --devtools` en Python. La consola y la red se transmiten mediante los handlers BiDi de Selenium, con un recolector inyectado como alternativa en JavaScript. Los enlaces llevan a la referencia completa de cada funcionalidad.

- **[Re-ejecución interactiva de pruebas y visualización](/docs/devtools/wdio/interactive-test-rerunning)** - Vistas previas del navegador en vivo, capturas de pantalla por comando y re-ejecución de pruebas/suites con un clic
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** - Toma una instantánea de una prueba fallida, vuelve a ejecutarla y compara ambas ejecuciones lado a lado
- **[Soporte multi-framework](/docs/devtools/wdio/multi-framework-support)** - Detecta automáticamente Mocha, Jest, Cucumber o un script simple en JavaScript; pytest o un script simple en Python
- **[Logs de consola](/docs/devtools/wdio/console-logs)** - Captura e inspecciona la salida de la consola del navegador
- **[Logs de red](/docs/devtools/wdio/network-logs)** - Supervisa las llamadas a API y la actividad de red
- **[Metadatos](/docs/devtools/wdio/metadata)** - Capabilities de la sesión, entorno y tiempos por sesión de navegador
- **[TestLens](/docs/devtools/wdio/testlens)** - Salta de cualquier comando a la línea de código fuente que lo desencadenó
- **[Screencast de sesión](/docs/devtools/wdio/screencast)** - Grabación automática de vídeo de las sesiones del navegador
- **Tiempos de navegación** - Después de cada comando de navegación, los tiempos de carga / DOM listo / respuesta, el número de recursos, las cookies y la información del documento se adjuntan a la fila de ese comando. El resumen de la fila muestra el tiempo de carga en milisegundos con dos decimales, como `246.40 ms`; los tiempos con precisión completa se mantienen en los datos de rendimiento de la fila
- **[Modo trace](/docs/devtools/wdio/trace-mode)** - Captura headless que produce un `trace.zip` portable (sin ventana de UI), en ambos lenguajes, con división por prueba y retención en ambos (`traceGranularity` / `tracePolicy` en JavaScript; `--devtools-trace-granularity` / `--devtools-trace-policy` en Python). El `screenshot` / `video` por prueba y el adjunto en línea a Allure siguen siendo solo de JavaScript; consulta [Modo trace](#trace-mode)

En JavaScript, el screencast es la única funcionalidad con opciones propias (consulta [Opciones de configuración](#configuration-options)):

```js
DevTools.configure({ screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 } })
```

En Python, la propia salida de la ejecución también llega a la pestaña Console: los registros de `logging` de Python (los de selenium y los del adaptador) y la salida de `print()` de la prueba, que se duplica para que tu terminal la siga mostrando.

En Python, el screencast no necesita configuración: Chrome transmite fotogramas por CDP, los demás navegadores recurren a la captura de pantalla de cada comando, y codificar el `.webm` requiere `ffmpeg` en el `PATH`. En modo trace, esos mismos fotogramas se convierten en el filmstrip denso del archivo en lugar de un `.webm`, así que no se codifica nada y no se necesita `ffmpeg`; sin un flujo enviado por el navegador, ese filmstrip se construye a partir de las capturas de los comandos capturados más los sondeos de espera y las lecturas, como máximo cada 200 ms (consulta [Modo trace](#trace-mode)).

## Cómo funciona {#how-it-works}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

El plugin parchea los prototipos `Builder`, `WebDriver` y `WebElement` de `selenium-webdriver` en el momento del import:

- **`Builder.build()`** - después de la construcción, el driver se registra en el capturador de sesión y el backend de DevTools se inicia en un proceso hijo desvinculado.
- **Cada método público de `WebDriver` / `WebElement`** - se envuelve con captura de comandos (argumentos + resultado + captura de pantalla + origen de la llamada).
- **`WebDriver.quit()`** - un hook de limpieza esperado (awaited) vacía la codificación del screencast, el buffer del WebSocket y los metadatos finales antes de que se ejecute el quit original.

Cuando BiDi está disponible (Chrome ≥114), los logs de consola, las excepciones de JavaScript y los eventos de red se transmiten directamente a través de los handlers BiDi de Selenium. En caso contrario, el plugin recurre a un script recolector inyectado en el navegador, de modo que una sesión de Safari o Appium sigue listando cada solicitud, a partir de dos fuentes propias de la página. Una llamada `fetch` / `XMLHttpRequest` pasa por el parche del recolector y lleva su método, cabeceras, estado y cuerpo. Cualquier otra carga (el documento, scripts, estilos, imágenes, fuentes) proviene del buffer de Resource Timing de la página con sus tiempos y tamaño, pero sin cabeceras ni cuerpo y, en Safari, sin estado; la pestaña Network lo indica en cada una de esas filas.

Un `driver.wait()` es una fila con el nombre de lo que esperaba, con los comandos que emitió su condición anidados debajo en lugar de una fila por sondeo; consulta [Esperas](/docs/devtools/wdio/trace-mode#waits).

El recolector del lado de la página se registra al inicio del documento mediante BiDi (`script.addPreloadScript`), de modo que cada página se instrumenta a sí misma antes de que se ejecute cualquiera de sus propios scripts; sin BiDi, recurre a inyectar un `<script>` después de cada navegación. Registra el **flujo de mutaciones del DOM** de la página y una instantánea de elementos / accesibilidad por comando, así que un trace contiene lo suficiente para reconstruir el DOM en vivo en cada paso (mapeo por navegación): esto es lo que impulsa el DOM time-travel y la pestaña A11y del reproductor, en lugar de una reproducción solo con capturas de pantalla.

</TabItem>
<TabItem value="python" label="Python">

No hay prototipos que parchear, así que el adaptador de Python envuelve el único método por el que pasan todos los comandos, además del bucle de espera de selenium:

- **`WebDriver.execute()`** - el único punto de paso de todos los comandos. Los métodos de elemento también delegan en él (`self._parent.execute`), así que `click`, `send_keys` y `text` se capturan con el mismo envoltorio sin tocar las clases de elemento.
- **`WebDriverWait.until()` / `until_not()`** - una espera es un bucle del lado del cliente que `execute` solo ve como sus sondeos, así que también se parchea: se convierte en una fila con el nombre de lo que esperaba, con los comandos que emitió su condición anidados debajo, y una espera que agota el tiempo es una fila fallida que lleva la `TimeoutException`. Consulta [Esperas](/docs/devtools/wdio/trace-mode#waits).
- **Inicio de sesión** - en el primer comando real se registra el driver, se envían los metadatos y se preparan BiDi, el recolector y el screencast.
- **`quit()`** - se intercepta antes de que se desmonte la sesión, de modo que el screencast se codifica y los fotogramas finales se vacían mientras el driver aún existe.

La consola, las excepciones de JavaScript y la red se transmiten por la capa BiDi de selenium (4.44+), que el adaptador activa por ti inyectando la capability `webSocketUrl` en la solicitud `newSession`. Donde el driver no expone BiDi en absoluto (Safari, y todas las sesiones que sirve Appium), el recolector inyectado en la página rellena la pestaña Network en su lugar, a partir de dos fuentes propias de la página. Una llamada `fetch` / `XMLHttpRequest` pasa por su parche y lleva método, cabeceras, estado y cuerpo. Cualquier otra carga proviene del buffer de Resource Timing del documento con sus tiempos y tamaño, pero sin cabeceras ni cuerpo y, en Safari, sin estado.

El **flujo de mutaciones del DOM** proviene del mismo recolector del lado del navegador que en JavaScript, registrado al inicio del documento mediante BiDi para que una página se instrumente antes de que se ejecute cualquiera de sus propios scripts. Con BiDi desactivado (`DEVTOOLS_BIDI=0`), el recolector se inyecta por documento con un `<script>`. En Chrome, el navegador envía el screencast por un websocket CDP propio, separado del canal de comandos de la sesión, lo que hace seguro un flujo real de fotogramas cuando una sesión de Selenium no es thread-safe.

</TabItem>
</Tabs>

## Móvil (Appium) {#mobile-appium}

Las sesiones de Appium se capturan en modo en vivo y en modo trace, en ambos lenguajes. Una sesión de navegador móvil se captura como una de escritorio; una app nativa obtiene comandos, capturas de pantalla y datos de elementos a partir del árbol XML de la plataforma, sin DOM: en modo trace, la lista de elementos y el árbol de accesibilidad de cada acción se construyen a partir del page source de la app, leído junto a su captura de pantalla, lo que en iOS supone la mayor parte del coste de la captura. El adaptador de Python envía el page source al backend del dashboard, que los construye al escribir el trace. Este adaptador decide a partir de las capabilities de inicio, así que la parte webview de una app híbrida se captura como si siguiera siendo nativa (solo el servicio de WebdriverIO sigue los cambios de contexto).

Pruébalo con `pnpm demo:selenium:mobile` (JavaScript) o `pnpm demo:python:mobile` (Python), ejecutado desde la raíz de una copia construida del repositorio de devtools (pasos de configuración en [Ejecutar un ejemplo](/docs/devtools/mobile#running-an-example)). `DEVTOOLS_MOBILE_PLATFORM=ios` ejecuta el spec de iOS, y `DEVTOOLS_MOBILE=web` controla el propio navegador del dispositivo. Los requisitos previos están en [`examples/MOBILE.md`](https://github.com/webdriverio/devtools/blob/main/examples/MOBILE.md); consulta la [página de Pruebas móviles](/docs/devtools/mobile) para la referencia móvil completa. La red de una app nativa se captura cuando la sesión establece `appium:intercept: true` y Appium ejecuta el plugin appium-interceptor; consulta [Red de apps nativas](/docs/devtools/mobile#native-app-network).

## Limitaciones {#limitations}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| Limitación | Detalle |
|-----------|--------|
| Re-ejecución de pasos individuales en Cucumber | El filtro `--name` de Cucumber apunta a escenarios, no a pasos Gherkin individuales. La re-ejecución por paso del dashboard está deshabilitada con Cucumber. |
| Salvedad del modo headless | `headless: true` inyecta `--headless=old`; `--headless=new` produce fotogramas CDP completamente negros en el screencast. |
| Viewport inicial | El iframe de instantáneas del dashboard usa 1280×800 hasta que se completa la primera navegación y el recolector del lado del navegador informa del viewport real. |
| Workers en paralelo | Los procesos worker de Jest/Vitest cargan cada uno el plugin e informan como una ejecución separada, así que el dashboard conserva solo el estado del último worker. Ejecuta en serie (`--runInBand`) para tener una sola ejecución en el dashboard. |
| Safari en modo en vivo | Safari entrega la entrada sintetizada solo a su ventana en primer plano y aun así informa de éxito, así que la entrada emitida mientras otra ventana está delante no llega a ninguna parte. En Safari, el plugin abre el dashboard detrás del navegador y trae al frente la ventana propia de la sesión antes de cada clic en un elemento, entrada de teclado, clear o submit. El modo trace no abre ninguna ventana y no se ve afectado. |

</TabItem>
<TabItem value="python" label="Python">

| Limitación | Detalle |
|-----------|--------|
| Sin captura de pantalla, vídeo ni adjunto de Allure por prueba | Se admiten **archivos de trace** por prueba (`--devtools-trace-granularity test`), pero las opciones `screenshot` y `video` por prueba del adaptador de JavaScript y su adjunto en línea de `allure-js-commons` no tienen equivalente en Python: los archivos son los artefactos. |
| La retención con reintentos se degrada | `retain-on-first-failure`, `on-first-retry`, `on-all-retries` y `retain-on-failure-and-retries` se aceptan pero se comportan exactamente igual que `retain-on-failure`: nada de lo que se envía lleva un número de intento, así que una prueba reintentada sobrescribe su propio resultado anterior. El backend registra la degradación. |
| Node es necesario en todos los modos | El backend es una aplicación de Node (sirve el recolector de la página, transporta el flujo de eventos y construye el archivo de trace), así que Node.js 22.23.4+, 24.22.1+ o 26.15.1+ debe estar presente incluso en modo trace, donde no se abre ninguna ventana. El adaptador lo encuentra o lo lanza por ti. |
| Las opciones del navegador son cosa tuya | No hay opción `headless`; configura Chrome mediante el propio objeto `Options` de selenium como harías normalmente. |
| El vídeo en modo en vivo necesita ffmpeg | Sin `ffmpeg` en el `PATH`, la codificación del `.webm` se omite con una advertencia en lugar de un error. El modo trace no codifica nada (sus fotogramas van al filmstrip), así que nunca necesita ffmpeg. |

</TabItem>
</Tabs>