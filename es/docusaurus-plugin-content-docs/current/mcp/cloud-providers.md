---
id: cloud-providers
title: Proveedores en la nube
description: "Ejecuta sesiones de navegador y móviles de WebdriverIO MCP en granjas de dispositivos en la nube, incluyendo credenciales, subida de apps, túneles e informes."
---

El servidor MCP de WebdriverIO tiene soporte nativo para ejecutar sesiones de automatización de navegador y móviles en granjas de dispositivos en la nube. No se requieren drivers locales, emuladores ni simuladores. Se admiten cinco proveedores en la nube:

- **BrowserStack** — [Automate](https://www.browserstack.com/automate) (navegadores) y [App Automate](https://www.browserstack.com/app-automate) (aplicaciones móviles)
- **Sauce Labs** — nube de dispositivos reales y navegadores virtuales de [Sauce Labs](https://saucelabs.com)
- **TestMu AI (anteriormente LambdaTest)** — nube de dispositivos reales y navegadores de [TestMu AI](https://www.testmuai.com)
- **TestingBot** — nube de dispositivos reales y grid de navegadores de [TestingBot](https://testingbot.com)
- **Digital.ai Testing** — sesiones de navegador y móviles en tu propio host en la nube de Digital.ai

Los cinco proveedores comparten el mismo flujo de trabajo: configura las credenciales, opcionalmente sube una app móvil y luego llama a `start_session` con el nombre del proveedor. Las diferencias, como el soporte de túneles y las etiquetas de informes, se enumeran en Notas específicas por proveedor. Para cualquier otro endpoint W3C WebDriver, consulta [Proveedor externo](#external-provider).

## Requisitos previos {#prerequisites}

Configura tus credenciales como variables de entorno antes de iniciar el servidor MCP:

```bash
# BrowserStack
export BROWSERSTACK_USERNAME="your_username"
export BROWSERSTACK_ACCESS_KEY="your_access_key"

# Sauce Labs
export SAUCE_USERNAME="your_username"
export SAUCE_ACCESS_KEY="your_access_key"

# TestMu
export TESTMU_USERNAME="your_username"
export TESTMU_ACCESS_KEY="your_access_key"

# TestingBot
export TESTINGBOT_KEY="your_key"
export TESTINGBOT_SECRET="your_secret"

# Digital.ai
export DIGITALAI_CLOUD_URL="https://cloud.example.com"
export DIGITALAI_ACCESS_KEY="your_access_key"
```

| Proveedor    | Variable de usuario          | Variable de clave de acceso | Dónde encontrarla                                                       |
| ------------ | ---------------------------- | --------------------------- | ----------------------------------------------------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY`   | [Configuración de la cuenta](https://www.browserstack.com/accounts/settings) |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`          | [Configuración de usuario](https://app.saucelabs.com/user-settings)     |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`         | [Configuración de la cuenta](https://accounts.lambdatest.com/detail/profile) |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`         | [Configuración de la cuenta](https://testingbot.com/membership)         |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (host) | `DIGITALAI_ACCESS_KEY`      | Tu cuenta de Digital.ai Testing                                         |

## Automatización de navegador {#browser-automation}

Ejecuta una sesión de navegador en cualquier proveedor en la nube configurando `provider` en `start_session`:

```js
// BrowserStack — Windows + Chrome
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})

// Sauce Labs — macOS + Safari
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "safari",
  browserVersion: "latest",
  os: "macOS",
  osVersion: "15"
})

// TestMu — Linux + Firefox
start_session({
  provider: "testmu",
  platform: "browser",
  browser: "firefox",
  browserVersion: "latest",
  os: "Linux"
})

// TestingBot — Windows + Chrome
start_session({
  provider: "testingbot",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})
```

Todos los proveedores admiten `browser`: `"chrome"`, `"firefox"`, `"edge"`, `"safari"`. Si omites `os` / `osVersion`, el proveedor usa valores predeterminados razonables (normalmente la última versión de Linux para sesiones de navegador).

### Valores del sistema operativo {#operating-system-values}

`os` y `osVersion` se pasan al proveedor sin cambios, así que usa los nombres que utilizan la API y la documentación de ese proveedor. Los valores son nativos de cada proveedor y no están normalizados entre proveedores:

| Proveedor    | macOS                                          | Windows                            |
| ------------ | ---------------------------------------------- | ---------------------------------- |
| BrowserStack | `os: "OS X"`, `osVersion: "Sequoia"`           | `os: "Windows"`, `osVersion: "11"` |
| Sauce Labs   | `os: "macOS"`, `osVersion: "15"`               | `os: "Windows"`, `osVersion: "11"` |
| TestMu       | `os: "macOS"`, `osVersion: "Sequoia"`          | `os: "Windows"`, `osVersion: "11"` |
| TestingBot   | `os: "SEQUOIA"`                                | `os: "WIN11"`                      |
| Digital.ai   | Usa los nombres que lista tu nube de Digital.ai | `os: "Windows"`, `osVersion: "11"` |

BrowserStack envía `os` y `osVersion` como capabilities separadas. Sauce Labs, TestMu, TestingBot y Digital.ai los unen con un espacio en un único nombre de plataforma, de modo que `macOS` y `15` se convierten en `macOS 15`. Un `osVersion` vacío se descarta.

### Regiones de Sauce Labs {#sauce-labs-regions}

Sauce Labs admite varias regiones de centros de datos. Configura el parámetro `region` en `start_session`:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  region: "us-west-1"
})
```

Valores admitidos: `"us-west-1"`, `"eu-central-1"` (predeterminado), `"apac-southeast-1"`.

## Automatización de apps móviles {#mobile-app-automation}

El flujo de trabajo móvil tiene tres pasos, idénticos en todos los proveedores:

### Paso 1: Sube tu app {#step-1-upload-your-app}

```js
upload_app({ provider: "browserstack", path: "/absolute/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

Cada uno devuelve una referencia de la app que usarás en `start_session`:
- BrowserStack: `bs://abc123...`
- Sauce Labs: `storage:filename=MyApp.ipa`
- TestMu: `lt://abc123...`
- TestingBot: el `app_url` `tb://…` devuelto por la subida, usado tal cual
- Digital.ai: `cloud:<name>`

Opcionalmente puedes establecer un `customId` para tener referencias estables entre subidas:

```js
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", customId: "MyApp-v2.1" })
```

Para Sauce Labs, añade `region` para que coincida con tu región de almacenamiento (predeterminado `"eu-central-1"`).

### Paso 2: Lista las apps disponibles {#step-2-list-available-apps}

```js
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

Parámetros opcionales para todos los proveedores:
- `sortBy`: `"app_name"` o `"uploaded_at"` (predeterminado)
- `limit`: número máximo de resultados (predeterminado 20)

BrowserStack también admite `organizationWide: true` para listar todas las subidas de la organización. Sauce Labs acepta `region`.

### Paso 3: Inicia la sesión {#step-3-start-the-session}

Usa la referencia de la app de `upload_app`, o un `customId`:

```js
// BrowserStack — Android
start_session({
  provider: "browserstack",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "bs://abc123..."
})

// Sauce Labs — iOS
start_session({
  provider: "saucelabs",
  platform: "ios",
  deviceName: "iPhone 15",
  platformVersion: "17.0",
  app: "storage:filename=MyApp.ipa"
})

// TestMu — Android
start_session({
  provider: "testmu",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "lt://abc123..."
})

// TestingBot — Android
start_session({
  provider: "testingbot",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "<app_url from upload_app>"
})
```

## Túnel local {#local-tunnel}

BrowserStack, Sauce Labs, TestMu y TestingBot admiten un túnel local para que las sesiones en la nube puedan acceder a servidores en tu máquina (localhost, entornos de staging, servicios internos). Digital.ai no tiene soporte de túnel, y `tunnel` no tiene efecto con `provider: "digitalai"` ni con `provider: "external"`.

El servidor MCP usa un **parámetro `tunnel` unificado** que funciona de forma idéntica en todos los proveedores:

### Túnel gestionado automáticamente (recomendado) {#auto-managed-tunnel-recommended}

El servidor MCP inicia y detiene el túnel automáticamente:

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  tunnel: true
})
```

Antes de tu primera sesión con `tunnel: true`, el servidor MCP se encarga de descargar e iniciar el binario del túnel. Si quieres verificar la configuración manualmente, lee el recurso local-binary del proveedor:

- `wdio://browserstack/local-binary`
- `wdio://saucelabs/local-binary`
- `wdio://testmu/local-binary`
- `wdio://testingbot/local-binary`

El túnel se detiene automáticamente cuando cierras la sesión.

### Túnel externo {#external-tunnel}

Si ya estás ejecutando el túnel en un proceso separado:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  tunnel: "external",
  tunnelName: "my-sauce-tunnel"
})
```

`"external"` le indica al servidor MCP que ya hay un túnel en ejecución; establece los flags de capability apropiados, pero no inicia ni detiene ningún proceso. Configura `tunnelName` para que coincida con el túnel en ejecución.

### Configuración manual del túnel {#manual-tunnel-setup}

Si prefieres ejecutar el túnel manualmente, lee las instrucciones de configuración del recurso MCP para tu proveedor y plataforma. Por ejemplo:

```text
// Read setup instructions (from your AI client)
wdio://saucelabs/local-binary
wdio://testingbot/local-binary
```

Cada recurso devuelve la URL de descarga, los comandos específicos de la plataforma y las instrucciones para ejecutarlo como daemon.

## Informes {#reporting}

Etiqueta las sesiones con etiquetas de proyecto, build y sesión para el panel del proveedor. Esto funciona de forma idéntica en BrowserStack, Sauce Labs, TestMu y TestingBot. Digital.ai usa la etiqueta de sesión, o la etiqueta de proyecto si no se establece ninguna, como nombre de la prueba; `build` no se envía.

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  reporting: {
    project: "My Project",
    build: "v2.1.0",
    session: "Login flow test"
  }
})
```

Las sesiones aparecen en el panel del proveedor bajo el proyecto y la build especificados:
- BrowserStack: [Panel de Automate](https://automate.browserstack.com)
- Sauce Labs: [Resultados de pruebas](https://app.saucelabs.com/dashboard/builds)
- TestMu: [Panel de automatización](https://automation.lambdatest.com)
- TestingBot: [Resultados de pruebas](https://testingbot.com/members)

## Notas específicas por proveedor {#provider-specific-notes}

### BrowserStack {#browserstack}

- Sesiones de navegador: `os` acepta `"Windows"` o `"OS X"`. Versiones de Windows: `"10"`, `"11"`. Versiones de macOS: `"Ventura"`, `"Sonoma"`, `"Sequoia"`.
- API de gestión de apps: `organizationWide: true` en `list_apps` lista todas las subidas del equipo.

### Sauce Labs {#sauce-labs}

- **Las regiones importan.** La región predeterminada es `eu-central-1`. Si tu cuenta está en una región diferente, configura `region` en `start_session`, `list_apps` y `upload_app` para que coincida.
- Las sesiones móviles admiten `automationName` (`"XCUITest"` o `"UiAutomator2"`); los valores predeterminados son razonables para cada plataforma.
- `SAUCE_REGION` solo cambia la región en el comando de inicio devuelto por `wdio://saucelabs/local-binary` (predeterminado `eu-central-1`). No establece la región para `start_session`; para eso, pasa `region`.
- El túnel de Sauce Connect se gestiona automáticamente mediante el paquete npm `saucelabs`. No se necesita ningún binario externo para `tunnel: true`.

### TestMu {#testmu}

- El nombre del proveedor es `"testmu"` en `start_session`, `list_apps` y `upload_app`.
- Las sesiones de navegador se conectan a `hub.lambdatest.com`; las sesiones móviles se conectan a `mobile-hub.lambdatest.com`; esto se gestiona automáticamente.
- El túnel se gestiona automáticamente mediante el paquete npm `@lambdatest/node-tunnel`.
- La gestión de apps móviles obtiene las apps de Android e iOS mediante llamadas a la API separadas y luego combina los resultados.

### TestingBot {#testingbot}

- El nombre del proveedor es `"testingbot"` en `start_session`, `list_apps` y `upload_app`.
- Tanto las sesiones de navegador como las móviles se conectan a `hub.testingbot.com` en el puerto 443 (se gestiona automáticamente).
- Las credenciales usan `TESTINGBOT_KEY` y `TESTINGBOT_SECRET` (no un par de usuario/clave de acceso como los demás proveedores).
- El túnel se gestiona automáticamente mediante el paquete npm `testingbot-tunnel-launcher` (requiere Java 11+).
- No hay parámetro de región: el hub de TestingBot es global.
- Se admite el modo de navegador móvil/emulador: configura `platform: "android"` o `"ios"` con un nombre de `browser` (p. ej., `"chrome"`) en lugar de `app`.

### Digital.ai {#digitalai}

- **Host.** `DIGITALAI_CLOUD_URL` es tu host en la nube. Se eliminan el esquema, un `/wd/hub` final y las barras finales, por lo que tanto `https://cloud.example.com` como `cloud.example.com` funcionan. Las sesiones se conectan a `https://<host>/wd/hub` en el puerto 443.
- **Credenciales.** Las sesiones envían `DIGITALAI_ACCESS_KEY` como la capability de clave de acceso. `list_apps` y `upload_app` la envían como token Bearer.
- **Sesiones de navegador.** Las capabilities son planas: `digitalai:accessKey`, `browserName` y `digitalai:osName`. `edge` se envía como `MicrosoftEdge`. `digitalai:osName` une `os` y `osVersion`, de modo que `os: "Windows"` con `osVersion: "11"` se convierte en `Windows 11`. `digitalai:testName` proviene de `reporting.session`, con `reporting.project` como alternativa.
- **Sesiones móviles.** Las capabilities de Digital.ai están anidadas bajo `digitalai:options` (`accessKey`, `testName`, `deviceQuery`). El proveedor establece `platformName`, `appium:automationName` (`XCUITest` para iOS, `UiAutomator2` para Android, a menos que pases `automationName`) y `appium:newCommandTimeout` (300 por defecto). La versión de Appium se establece en el proyecto de Digital.ai, no en `start_session`.
- **Dispositivos.** Pasa `deviceQuery` para seleccionar un dispositivo. Sin él, el proveedor construye una consulta a partir de `platformVersion` y `deviceName`, por ejemplo `@os='android' and @version='14' and @name='Pixel 7'`. Si no se proporciona ninguno, no se envía ninguna consulta. Por defecto se seleccionan dispositivos reales; `deviceQuery: "@emulator='true'"` selecciona un emulador.
- **Apps.** Pasa `app: "cloud:<name>"` obtenido de `upload_app` o `list_apps`. Con `browser` configurado en una plataforma móvil, la sesión se ejecuta en modo de navegador móvil y no se necesita ninguna app.
- **Apps y listado.** `list_apps` y `upload_app` admiten `provider: "digitalai"`. `organizationWide` y `region` no aplican.
- **Sin túnel.** `tunnel` no tiene efecto con Digital.ai.
- **Informes.** Al cerrar, el proveedor marca la prueba como Passed o Failed en la nube. Si Digital.ai devuelve una URL de informe, `start_session` la muestra como `Report: <url>`.
- **Cierre.** Las sesiones nunca se desacoplan automáticamente; `close_session` las finaliza.

```js
start_session({
  provider: "digitalai",
  platform: "browser",
  browser: "edge",
  os: "Windows",
  osVersion: "11",
  reporting: { project: "Checkout", session: "Login flow" }
})

start_session({
  provider: "digitalai",
  platform: "android",
  deviceName: "Pixel 7",
  platformVersion: "14",
  app: "cloud:com.example.app"
})
```

## Proveedor externo {#external-provider}

`provider: "external"` ejecuta una sesión de navegador en cualquier endpoint W3C WebDriver, como un Selenium Grid o un driver independiente. El servidor se conecta al endpoint y envía tus `capabilities`. No inicia, detiene ni crea túneles para nada.

```js
start_session({
  provider: "external",
  platform: "browser",
  browser: "firefox",
  webdriverConfig: { hostname: "grid.internal", port: 4444, path: "/wd/hub" }
})
```

- **Endpoint.** Por defecto es `http://127.0.0.1:4445/`. Cada campo de `webdriverConfig` recurre a su propio valor predeterminado: `protocol` `http`, `hostname` `127.0.0.1`, `port` `4445`, `path` `/`.
- **Navegador.** `browser` es `chrome` por defecto, enviado como `browserName`.
- **Capabilities.** Las `capabilities` se combinan sobre los valores predeterminados, por lo que tus valores prevalecen.
- **Plataforma.** Solo navegador. Las solicitudes de móvil y Electron devuelven un error.
- **Cierre.** `close_session` se desacopla por defecto, por lo que la sesión remota sigue ejecutándose. Pasa `detach: false` para finalizarla.