---
id: integrate-with-percy
title: Para aplicaciones web
description: "Integra las pruebas de WebdriverIO para aplicaciones web con BrowserStack Percy para pruebas visuales, desde la creación de un proyecto hasta la ejecución de builds."
---

## Integra tus pruebas de WebdriverIO con Percy {#integrate-your-webdriverio-tests-with-percy}

Antes de la integración, puedes explorar el [tutorial de build de ejemplo de Percy para WebdriverIO](https://www.browserstack.com/docs/percy/sample-build/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation).
Integra tus pruebas automatizadas de WebdriverIO con BrowserStack Percy. Este es un resumen de los pasos de integración:

### Paso 1: Crea un proyecto de Percy {#step-1-create-a-percy-project}
[Inicia sesión](https://percy.io/signup/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation) en Percy. En Percy, crea un proyecto de tipo Web y luego asígnale un nombre. Una vez creado el proyecto, Percy genera un token. Anótalo. Tendrás que usarlo para configurar tu variable de entorno en el siguiente paso.

Para más detalles sobre cómo crear un proyecto, consulta [Crear un proyecto de Percy](https://www.browserstack.com/docs/percy/get-started/create-project/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation).

### Paso 2: Configura el token del proyecto como variable de entorno {#step-2-set-the-project-token-as-an-environment-variable}

Ejecuta el comando indicado para configurar PERCY_TOKEN como variable de entorno:

```sh
export PERCY_TOKEN="<your token here>"   // macOS o Linux
$Env:PERCY_TOKEN="<your token here>"   // Windows PowerShell
set PERCY_TOKEN="<your token here>"    // Windows CMD
```

### Paso 3: Instala las dependencias de Percy {#step-3-install-percy-dependencies}

Instala los componentes necesarios para establecer el entorno de integración de tu suite de pruebas.

Para instalar las dependencias, ejecuta el siguiente comando:

```sh
npm install --save-dev @percy/cli @percy/webdriverio
```

### Paso 4: Actualiza tu script de pruebas {#step-4-update-your-test-script}

Importa la biblioteca de Percy para usar el método y los atributos necesarios para tomar capturas de pantalla.
El siguiente ejemplo utiliza la función percySnapshot() en modo asíncrono:

```sh
import percySnapshot from '@percy/webdriverio';
describe('webdriver.io page', () => {
  it('should have the right title', async () => {
    await browser.url('https://webdriver.io');
    await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js');
    await percySnapshot('webdriver.io page');
  });
});
```

Cuando uses WebdriverIO en [modo standalone](https://webdriver.io/docs/setuptypes.html/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation), proporciona el objeto browser como primer argumento de la función `percySnapshot`:

```sh
import { remote } from 'webdriverio'

import percySnapshot from '@percy/webdriverio';

const browser = await remote({
  logLevel: 'trace',
  capabilities: {
    browserName: 'chrome'
  }
});

await browser.url('https://duckduckgo.com');
const inputElem = await browser.$('#search_form_input_homepage');
await inputElem.setValue('WebdriverIO');
const submitBtn = await browser.$('#search_button_homepage');
await submitBtn.click();
// el objeto browser es obligatorio en modo standalone
percySnapshot(browser, 'WebdriverIO at DuckDuckGo');
await browser.deleteSession();
```
Los argumentos del método snapshot son:

```sh
percySnapshot(name[, options])
```
### Modo standalone {#standalone-mode}

```sh
percySnapshot(browser, name[, options])
```

- browser (obligatorio) - El objeto browser de WebdriverIO
- name (obligatorio) - El nombre de la captura; debe ser único para cada captura
- options - Consulta las opciones de configuración por captura

Para obtener más información, consulta [Percy snapshot](https://www.browserstack.com/docs/percy/take-percy-snapshots/overview/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation).

### Paso 5: Ejecuta Percy {#step-5-run-percy}
Ejecuta tus pruebas usando el comando `percy exec` como se muestra a continuación:

Si no puedes usar el comando `percy:exec` o prefieres ejecutar tus pruebas usando las opciones de ejecución del IDE, puedes usar los comandos `percy:exec:start` y `percy:exec:stop`. Para obtener más información, visita [Ejecutar Percy](https://www.browserstack.com/docs/percy/integrate/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation).

```sh
percy exec -- wdio wdio.conf.js
```

```sh
[percy] Percy has started!
[percy] Created build #1: https://percy.io/[your-project]
[percy] Running "wdio wdio.conf.js"
...
[...] webdriver.io page
[percy] Snapshot taken "webdriver.io page"
[...]    ✓ should have the right title
...
[percy] Stopping percy...
[percy] Finalized build #1: https://percy.io/[your-project]
[percy] Done!

```

## Visita las siguientes páginas para más detalles: {#visit-the-following-pages-for-more-details}
- [Integra tus pruebas de WebdriverIO con Percy](https://www.browserstack.com/docs/percy/integrate/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)
- [Página de variables de entorno](https://www.browserstack.com/docs/percy/get-started/set-env-var/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)
- [Integra usando el SDK de BrowserStack](https://www.browserstack.com/docs/percy/integrate-bstack-sdk/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation) si utilizas BrowserStack Automate.


| Recurso                                                                                                                                                            | Descripción                       |
|---------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------|
| [Documentación oficial](https://www.browserstack.com/docs/percy/integrate/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)             | Documentación de WebdriverIO de Percy |
| [Build de ejemplo - Tutorial](https://www.browserstack.com/docs/percy/sample-build/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation) | Tutorial de WebdriverIO de Percy      |
| [Video oficial](https://youtu.be/1Sr_h9_3MI0/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)                                              | Pruebas visuales con Percy         |
| [Blog](https://www.browserstack.com/blog/introducing-visual-reviews-2-0/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)                    | Presentamos Visual Reviews 2.0    |