---
id: debug-selenium-tests
title: Depurar pruebas de Selenium
description: "Depura pruebas de Selenium WebDriver en JavaScript o en Python con pytest reproduciendo la página, la captura de pantalla, las solicitudes de red y la salida de consola de cada comando, en tu máquina y en CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Una prueba de Selenium que falla te da un stack trace, como una `NoSuchElementException` o una espera que agotó el tiempo, pero no cómo se veía la página, qué solicitud falló ni qué decía la consola del navegador en ese momento. [WebdriverIO DevTools](/docs/devtools) registra todo eso para cada comando WebDriver de una prueba de Selenium, en JavaScript (Mocha, Jest, Cucumber o un script simple) y Python (pytest o un script simple). Usa el **modo en vivo** para observar una prueba que falla, inspeccionar cada paso y volver a ejecutarla en tu máquina, y el **modo de traza** para conservar un archivo reproducible de cada fallo en CI. No necesitas reescribir tus pruebas ni cambiar a WebdriverIO.

## Depurar una prueba de Selenium que falla en Python con pytest {#debug-a-failing-selenium-test-in-python-with-pytest}

Los usuarios de Python instalan `selenium-devtools-py` desde PyPI, no el paquete npm `@wdio/selenium-devtools`. Todo el ciclo son tres comandos, y tus archivos de prueba quedan tal como están:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
pytest --devtools tests/test_login.py
```

`--devtools` abre el panel mientras se ejecutan las pruebas. En CI, añade en su lugar `--devtools-trace-granularity test --devtools-trace-policy retain-on-failure` para conservar una traza reproducible de cada prueba fallida. Elige **Python** en las pestañas de abajo para ver los detalles de cada paso.

## Configurar DevTools {#set-up-devtools}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Instala el adaptador:

```sh
npm install @wdio/selenium-devtools --save-dev
```

Impórtalo al principio de tu archivo de prueba. Con Mocha, Jest y Cucumber, esa única línea es toda la configuración; el adaptador encuentra el runner y sus pruebas por sí mismo.

```js title="test/login.test.js"
import '@wdio/selenium-devtools'
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'

describe('login', function () {
    let driver

    before(async function () {
        driver = await new Builder().forBrowser('chrome').build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('logs in with valid credentials', async function () {
        await driver.get('https://the-internet.herokuapp.com/login')
        await driver.findElement(By.id('username')).sendKeys('tomsmith')
        await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
        await driver.findElement(By.css('button[type="submit"]')).click()
        const flash = await driver.wait(until.elementLocated(By.id('flash')), 10000)
        assert.match(await flash.getText(), /You logged into a secure area/)
    })
})
```

El adaptador necesita Node.js 22.23.4+, 24.22.1+ o 26.15.1+ y `selenium-webdriver` 4.8 o posterior. Las configuraciones para Jest, Cucumber y scripts simples están en la página [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
<TabItem value="python" label="Python">

Instala el adaptador y, una sola vez, el backend del panel:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
```

Con pytest no hay que añadir nada a tus archivos de prueba. Esta es una prueba de Selenium normal:

```python title="tests/test_login.py"
import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


@pytest.fixture
def driver():
    driver = webdriver.Chrome()
    yield driver
    driver.quit()


def test_login(driver):
    driver.get("https://the-internet.herokuapp.com/login")
    driver.find_element(By.ID, "username").send_keys("tomsmith")
    driver.find_element(By.ID, "password").send_keys("SuperSecretPassword!")
    driver.find_element(By.CSS_SELECTOR, 'button[type="submit"]').click()
    flash = WebDriverWait(driver, 10).until(EC.visibility_of_element_located((By.ID, "flash")))
    assert "You logged into a secure area" in flash.text
```

El adaptador necesita Python 3.10+, `selenium>=4.44` y Node.js 22.23.4+, 24.22.1+ o 26.15.1+ en el `PATH`, porque el backend del panel es una aplicación Node. La configuración para scripts simples está en la página [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
</Tabs>

## Depurar una prueba que falla en tu máquina {#debug-a-failing-test-on-your-machine}

Ejecuta la prueba que falla:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx mocha --timeout 60000 test/login.test.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools tests/test_login.py
```

</TabItem>
</Tabs>

El panel de DevTools se abre en una nueva ventana del navegador y se va completando a medida que se ejecuta la prueba. Cuando termina la ejecución:

1. Selecciona la prueba fallida en la barra lateral. La lista **Actions** muestra sus comandos WebDriver en el orden en que se ejecutaron, y el que falló aparece marcado.
2. Selecciona un comando. El panel del navegador muestra la página tal como estaba después de ese comando, para que veas si el elemento que esperabas estaba presente, oculto o tapado.
3. Usa las pestañas inferiores para encontrar la causa:

| Quieres saber | Consulta |
| --- | --- |
| El error y la línea que lo provocó | **Errors** y luego **Source** para ver el código de la prueba |
| Con qué argumentos se llamó el comando seleccionado y qué devolvió | **Log** |
| Si una llamada a la API falló o devolvió algo inesperado | **Network** y luego selecciona una solicitud para ver sus cabeceras, estado y tiempos |
| Si la aplicación registró un error o lanzó una excepción | **Console** |

4. Corrige la prueba o la aplicación y luego haz clic en ▶ en la fila de la prueba para volver a ejecutar solo esa prueba. La nueva ejecución inicia un proceso nuevo, por lo que ejecuta tu código editado, y muestra los resultados en la misma ventana.

Las aserciones, de `node:assert` en JavaScript y de `assert` simple con pytest, son filas propias que incluyen los valores esperado y real, así que un valor incorrecto aparece en la lista junto a los comandos que lo leyeron.

## Depurar una prueba que pasa en local pero falla en CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

En CI no hay pantalla donde abrir un panel, así que graba una traza en su lugar y conserva solo las pruebas que fallaron.

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Configura el adaptador una vez en un módulo que importen tus archivos de prueba, y cambia al modo de traza solo en CI:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure'
    })
}
```

En cada archivo de prueba, importa ese módulo en lugar de `@wdio/selenium-devtools`:

```js title="test/login.test.js"
import './devtools.js'
import { Builder, By, until } from 'selenium-webdriver'
// ... the rest of the test as above
```

El módulo se ejecuta una sola vez sin importar cuántos archivos de prueba lo importen, y antes de que se construya el primer driver, que es cuando el adaptador lee sus opciones.

</TabItem>
<TabItem value="python" label="Python">

Pasa las opciones de traza en la línea de comandos de CI. Indicar una granularidad o una política activa el modo de traza por sí solo:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

</TabItem>
</Tabs>

Las trazas se escriben en una carpeta `test-results/` junto a los archivos de prueba. Una prueba que pasa no escribe nada, así que una ejecución en verde no deja nada que subir. Sube las carpetas como artefacto de compilación. En GitHub Actions:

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

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace test-results/
```

</TabItem>
</Tabs>

El [reproductor de trazas](/docs/devtools/trace-player) enumera cada prueba con su resultado, con los fallos primero. Tiene las mismas pestañas que el panel, además de viaje en el tiempo por el DOM, la pestaña **A11y** y la superposición de elementos, que copian un localizador funcional para cualquier elemento con el que interactuó la prueba, y una tira de fotogramas desplazable de la ejecución. Para abrir una traza sin instalar nada, arrastra la carpeta a [trace.webdriver.io](https://trace.webdriver.io); el archivo se lee en la pestaña de tu navegador y no se sube a ningún sitio.

Las trazas ocultan por defecto los campos de contraseña y las cabeceras `Authorization`, `Cookie` y `Set-Cookie`. Añade [secretos](/docs/devtools/dashboard#secret-redaction) para otros valores, como tokens de API, antes de compartir una traza: la opción `secrets` en JavaScript, `--devtools-secret-env <NAME>` con pytest.

## Depurar una prueba inestable {#debug-a-flaky-test}

Una prueba inestable falla en una ejecución y pasa en la siguiente. Compara las dos ejecuciones en lugar de leer dos registros uno al lado del otro.

En tu máquina, pasa el cursor sobre la fila de la prueba fallida y haz clic en el icono de bicho y reproducción junto a ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) conserva la ejecución fallida, vuelve a ejecutar la prueba y abre la pestaña **Compare** con ambas ejecuciones alineadas comando a comando, incluidas su consola y su red. Se resalta el primer comando en el que difieren. Esto funciona tanto en JavaScript como en Python.

En CI, reintenta las pruebas fallidas y conserva la traza de cada prueba que necesitó un reintento:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Cambia la política en `test/devtools.js` de la sección anterior:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure-and-retries'
    })
}
```

Luego ejecuta Mocha con reintentos:

```sh
npx mocha --retries 1 --timeout 60000 test/
```

Cada intento escribe su propia carpeta, con el sufijo `-retry1` en el reintento, para que puedas abrir el intento fallido junto al que pasó. La retención con reconocimiento de reintentos está verificada con Mocha; las demás políticas se enumeran en [Retención](/docs/devtools/wdio/trace-mode#retention--tracepolicy).

</TabItem>
<TabItem value="python" label="Python">

El adaptador de Python no sabe qué intento de una prueba está grabando, así que las políticas con reconocimiento de reintentos se comportan como `retain-on-failure`: una prueba que falló y luego pasó en un reintento no se conserva. Para atrapar una inestabilidad en CI, conserva la traza de cada prueba en las ejecuciones en las que la estés buscando:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy on tests/
```

</TabItem>
</Tabs>

## Entregar un fallo a un agente de programación {#hand-a-failure-to-a-coding-agent}

Cada traza contiene `transcript.md`, un resumen en Markdown de los comandos de la prueba con sus selectores, valores y errores. Dirige a tu agente a la traza de la prueba fallida y pídele que lea primero `transcript.md`, o haz clic en **Copy** en la pestaña **Transcript** del reproductor para pegar la transcripción y los errores del fallo en un chat.

## Solución de problemas {#troubleshooting}

**`Chrome binary not found. Open manually: <url>`** (JavaScript). El adaptador no pudo encontrar Chrome para abrir la ventana del panel. La ejecución continúa; abre la URL mostrada en cualquier navegador.

**La ventana del panel intenta abrirse en CI.** Usa el modo de traza en CI como se muestra arriba. Para mantener el modo en vivo sin ventana, establece `openUi: false` en `DevTools.configure()` (JavaScript) o `DEVTOOLS_OPEN=0` (Python).

**Una ejecución de Python no captura nada.** La captura es opcional: pasa `--devtools` o `--devtools-trace`, o establece `devtools = true` en tu configuración de pytest. Comprueba que Node.js esté en el `PATH`, ya que el backend también se necesita en modo de traza, y ejecuta `selenium-devtools backend-path` para ver si el backend está instalado.

**Aparecen dos filas para una prueba.** `DevTools.startTest()` y `DevTools.endTest()` son solo para scripts simples. Con Mocha, Jest o Cucumber, el adaptador ya sabe dónde empieza y termina cada prueba; elimina esas llamadas.

## Próximos pasos {#next-steps}

- [Selenium DevTools](/docs/devtools/selenium): todas las opciones para JavaScript y Python, y las configuraciones para Jest, Cucumber y scripts simples.
- [Modo de traza](/docs/devtools/wdio/trace-mode): qué contiene una traza y cómo funcionan la granularidad y la retención.
- [Reproductor de trazas](/docs/devtools/trace-player): las pestañas del reproductor, los atajos de teclado y los enlaces para compartir.
- [Pruebas móviles](/docs/devtools/mobile): depura pruebas de Appium en Android e iOS.
- [Integración con Allure](/docs/devtools/allure): adjunta trazas a un informe de Allure.