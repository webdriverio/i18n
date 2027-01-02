---
id: tools
title: Herramientas
description: "Consulta las herramientas que expone el servidor MCP de WebdriverIO para sesiones, navegación, instantáneas de página, interacción con elementos, Electron, mocks, capturas de pantalla, gestos y ciclo de vida de apps."
---

El servidor MCP de WebdriverIO expone 42 herramientas organizadas por función. Cuáles de ellas ve tu cliente depende de la sesión activa y de los grupos que habilites, así que lee [Visibilidad de herramientas](#tool-visibility) antes de dar por hecho que una herramienta aparecerá en la lista. Cada sección indica cualquier restricción de plataforma o de grupo que se aplique a sus herramientas.

Todas las herramientas excepto `start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs` y `enable_tools` aceptan además un argumento opcional `session`. Este identifica una sesión activa, ya sea por el `name` con el que se inició o por su ID de sesión, y puedes omitirlo para usar la sesión predeterminada. Cuando pasas `session`, o cuando hay más de una sesión activa, el resultado comienza con una línea como `[session: admin (1a2b3c4d)]` para que sepas qué sesión respondió. Las herramientas sin sesión no aceptan `session`, porque o bien crean una sesión o no usan ninguna.

## Visibilidad de herramientas {#tool-visibility}

Cada definición de herramienta se envía con cada solicitud al modelo, por lo que el servidor oculta las herramientas que todavía no pueden aplicarse. Tres factores deciden qué se lista.

**Plataforma.** Algunas herramientas solo funcionan en determinadas plataformas. Solo se listan mientras haya activa una sesión de una plataforma compatible. Sin ninguna sesión activa, se aplica el conjunto de navegador. Las herramientas restringidas son:

| Plataforma    | Herramientas                                                                                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `browser`     | `select_option`, `press_key`                                                                                                                                       |
| `electron`    | `execute_electron_script`, `trigger_electron_deeplink`, `get_accessibility_tree`, `get_elements`                                                                   |
| `ios`, `android` | `tap_element`, `swipe`, `drag_and_drop`, `switch_context`, `get_contexts`, `rotate_device`, `hide_keyboard`, `get_app_state`, `get_elements`                    |

Todas las demás herramientas se listan en todas las plataformas. `get_elements` no se lista en sesiones de navegador, así que en ellas lee el recurso `wdio://session/current/elements` en su lugar. Llamar a una herramienta que no se aplica a la sesión activa devuelve un error en lugar de ejecutarse.

**Grupos.** Las herramientas que los agentes rara vez necesitan permanecen ocultas hasta que su grupo se habilita con `enable_tools`. Las herramientas de un grupo también deben coincidir con la plataforma actual para aparecer.

| Grupo        | Herramientas                                             | Cubre                                                                                   |
| ------------ | -------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `mocks`      | `mock`, `get_mock_calls`, `manage_mock`                  | Simular solicitudes de red o APIs de Electron                                           |
| `cookies`    | `get_cookies`, `set_cookie`, `delete_cookies`            | Leer, establecer y eliminar cookies                                                     |
| `device`     | `emulate_device`, `set_geolocation`                      | Emular un teléfono o tableta, falsear la ubicación                                      |
| `extensions` | `open_web_extension`                                     | Instalar y abrir una extensión del navegador                                            |
| `attach`     | `launch_chrome`, `attach_session`                        | Lanzar Chrome con depuración remota, conectarse a una sesión de WebDriver o Appium en ejecución |
| `elements`   | `get_elements`                                           | Lista sin procesar de elementos con sus límites                                         |
| `cloud-apps` | `list_apps`, `upload_app`                                | Subir y listar apps móviles en BrowserStack, Sauce Labs, TestMu, TestingBot y Digital.ai |

**Todo desde el principio.** Algunos clientes ignoran las notificaciones de cambio en la lista de herramientas. Para ellos, establece `WDIO_MCP_TOOLS=all` en el entorno del servidor. Así, todas las herramientas se listan desde el inicio y las reglas de plataforma y grupo anteriores ya no ocultan nada. En este modo `enable_tools` no se registra en absoluto, por lo que el servidor expone 41 herramientas en lugar de 42. Las llamadas a una herramienta que no se aplica a la sesión activa siguen devolviendo un error.

### `enable_tools` {#enable_tools}

Añade a la lista las herramientas de uno o más grupos. Los grupos habilitados permanecen habilitados durante el resto del proceso del servidor, y las herramientas aparecen de inmediato en los clientes que respetan los cambios en la lista de herramientas. De solo lectura y sin sesión.

| Parámetro | Tipo                                                                                              | Obligatorio | Descripción                                            |
| --------- | ------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------ |
| `groups`  | array of `"mocks" \| "cookies" \| "device" \| "extensions" \| "attach" \| "elements" \| "cloud-apps"` | ✓        | Grupos a habilitar. Pasa al menos uno.                 |

El resultado indica las herramientas que se añadieron. Si ninguna de las herramientas de los grupos solicitados se aplica a la sesión actual, lo indica en su lugar, por ejemplo cuando habilitas `elements` en una sesión de navegador.

```js
// Mocks y cookies, para una sesión de navegador
enable_tools({ groups: ["mocks", "cookies"] })
```

## Gestión de sesiones {#session-management}

### `start_session` {#start_session}

Inicia una sesión de navegador, de app de Electron o de app móvil. De forma predeterminada, cierra primero la sesión activa. Con `onExisting: "keep"` la nueva sesión se ejecuta junto a las sesiones ya activas, y la seleccionas por su `name` mediante el argumento `session`. Los navegadores se ejecutan en modo headless a 1280×800 de forma predeterminada; pasa `navigationUrl` para abrir una página de inmediato.

| Parámetro              | Tipo                                                                                                   | Obligatorio  | Predeterminado   | Descripción                                                                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------ | ------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`                 | string                                                                                                 | —            | —                | Nombre de esta sesión, único entre las sesiones activas. Selecciónala desde otras herramientas con `session: <name>`                                          |
| `onExisting`           | `"close" \| "keep"`                                                                                    | —            | `"close"`        | `close` reemplaza la sesión activa. `keep` ejecuta la nueva sesión junto a las existentes y no la convierte en la predeterminada                              |
| `platform`             | `"browser" \| "electron" \| "ios" \| "android"`                                                        | ✓            | —                | Plataforma de la sesión                                                                                                                                      |
| `provider`             | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"`    | —            | `"local"`        | Proveedor de la sesión. Los proveedores en la nube leen las credenciales del entorno. `external` se conecta a un endpoint W3C WebDriver establecido con `webdriverConfig` |
| `browser`              | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                          | solo navegador | —              | Navegador a lanzar                                                                                                                                           |
| `browserVersion`       | string                                                                                                 | —            | —                | Versión del navegador en proveedores en la nube; versión de Electron en sesiones `electron`                                                                  |
| `os`                   | string                                                                                                 | —            | —                | Sistema operativo (solo proveedores en la nube). Nativo del proveedor; consulta [Cloud Providers](./cloud-providers#operating-system-values)                  |
| `osVersion`            | string                                                                                                 | —            | —                | Versión del SO (solo proveedores en la nube). Nativo del proveedor; consulta [Cloud Providers](./cloud-providers#operating-system-values)                    |
| `headless`             | boolean                                                                                                | —            | `true`           | Ejecutar el navegador en modo headless                                                                                                                       |
| `windowWidth`          | number                                                                                                 | —            | `1280`           | Ancho de la ventana del navegador (400–3840)                                                                                                                 |
| `windowHeight`         | number                                                                                                 | —            | `800`            | Alto de la ventana del navegador (400–2160)                                                                                                                  |
| `navigationUrl`        | string                                                                                                 | —            | —                | URL a abrir tras el inicio                                                                                                                                   |
| `electronRootDir`      | string                                                                                                 | condicional  | —                | Raíz del proyecto de la app de Electron, usada para encontrar la configuración de Electron Builder o Forge. Las sesiones de Electron necesitan esto o `capabilities["wdio:electronServiceOptions"].appBinaryPath` / `.appEntryPoint` |
| `electronDeeplinkScheme` | string                                                                                               | —            | —                | Esquema URI sin los dos puntos, como `"myapp"`. Necesario para que `trigger_electron_deeplink` pueda ejecutarse. Se guarda en minúsculas                     |
| `deviceName`           | string                                                                                                 | solo móvil   | —                | Nombre del dispositivo, emulador o simulador                                                                                                                 |
| `deviceQuery`          | string                                                                                                 | —            | —                | Consulta de dispositivo móvil de Digital.ai                                                                                                                  |
| `platformVersion`      | string                                                                                                 | —            | —                | Versión del SO móvil (p. ej. `"17.0"`, `"14"`)                                                                                                               |
| `appPath`              | string                                                                                                 | —            | —                | `.app`, `.apk` o `.ipa` local a instalar                                                                                                                     |
| `app`                  | string                                                                                                 | —            | —                | URL de app en la nube obtenida de `upload_app`: `bs://…` (BrowserStack), `storage:filename=…` (Sauce Labs), `lt://…` (TestMu), `tb://…` (TestingBot) o `cloud:<name>` (Digital.ai) |
| `automationName`       | `"XCUITest" \| "UiAutomator2"`                                                                         | —            | —                | Driver de automatización (solo móvil)                                                                                                                        |
| `autoGrantPermissions` | boolean                                                                                                | —            | `true`           | Conceder automáticamente los permisos de la app (solo móvil)                                                                                                 |
| `autoAcceptAlerts`     | boolean                                                                                                | —            | `true`           | Aceptar alertas automáticamente (solo móvil)                                                                                                                 |
| `autoDismissAlerts`    | boolean                                                                                                | —            | —                | Descartar alertas automáticamente (solo móvil)                                                                                                               |
| `appWaitActivity`      | string                                                                                                 | —            | —                | Activity de Android a esperar al iniciar                                                                                                                     |
| `udid`                 | string                                                                                                 | —            | —                | UDID de dispositivo real iOS                                                                                                                                 |
| `noReset`              | boolean                                                                                                | —            | —                | Conservar los datos de la app entre sesiones                                                                                                                 |
| `fullReset`            | boolean                                                                                                | —            | —                | Desinstalar la app antes y después de la sesión                                                                                                              |
| `newCommandTimeout`    | number                                                                                                 | —            | `300`            | Tiempo de espera de comandos de Appium (segundos)                                                                                                            |
| `attach`               | boolean                                                                                                | —            | `false`          | Conectarse a un Chrome en ejecución mediante CDP, usando `attachConfig`. Ejecuta `launch_chrome` primero                                                     |
| `attachConfig`         | object                                                                                                 | —            | `{ port: 9222, host: "localhost" }` | Conexión CDP. Las claves ausentes usan estos valores predeterminados                                                                      |
| `webdriverConfig`      | object                                                                                                 | solo `external` | `{ protocol: "http", hostname: "127.0.0.1", port: 4445, path: "/" }` | Endpoint W3C WebDriver para `provider: "external"`. Las claves ausentes usan estos valores predeterminados        |
| `appiumConfig`         | object                                                                                                 | —            | —                | Servidor Appium local: `{ host, port, path, protocol }`                                                                                                      |
| `tunnel`               | `boolean \| "external"`                                                                                | —            | `false`          | Proveedores en la nube. `true` inicia un túnel, `"external"` usa uno que ya esté en ejecución                                                                |
| `tunnelName`           | string                                                                                                 | —            | —                | Nombre identificador del túnel                                                                                                                               |
| `reporting`            | object                                                                                                 | —            | —                | Etiquetas de informes del proveedor en la nube: `{ project, build, session }`                                                                                |
| `trace`                | boolean                                                                                                | —            | `false`          | Guardar un zip de traza compatible con Playwright en `.trace/` al ejecutar `close_session`                                                                   |
| `networkLogs`          | `"none" \| "failures" \| "all"`                                                                        | —            | `"none"`         | Captura de logs de rendimiento de Chromium local. El valor predeterminado proviene de `WDIO_MCP_NETWORK_LOGS` cuando está definido                          |
| `region`               | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                                  | —            | `"eu-central-1"` | Región del centro de datos de Sauce Labs                                                                                                                     |
| `capabilities`         | object                                                                                                 | —            | —                | Capabilities adicionales sin procesar a combinar, p. ej. `"wdio:electronServiceOptions"`                                                                     |

```js
// Navegador Chrome local
start_session({ platform: "browser", browser: "chrome" })

// Una sesión de navegador con nombre que se ejecuta junto a la activa
start_session({ platform: "browser", browser: "chrome", name: "admin", onExisting: "keep" })

// Sesión de navegador con WebDriver BiDi, necesaria para mocks, emulate_device y open_web_extension
start_session({ platform: "browser", browser: "chrome", capabilities: { webSocketUrl: true } })

// App de Electron, con un esquema de deeplink para trigger_electron_deeplink
start_session({ platform: "electron", electronRootDir: "/path/to/app", electronDeeplinkScheme: "myapp" })

// Simulador de iOS
start_session({ platform: "ios", deviceName: "iPhone 16", platformVersion: "18.0", appPath: "/path/to/app.app" })

// Android en BrowserStack
start_session({ platform: "android", provider: "browserstack", deviceName: "Samsung Galaxy S24", app: "bs://abc123" })

// iOS en Sauce Labs
start_session({ platform: "ios", provider: "saucelabs", deviceName: "iPhone 15", platformVersion: "17.0", app: "storage:filename=MyApp.ipa" })

// Navegador en TestMu
start_session({ platform: "browser", provider: "testmu", browser: "chrome", os: "Windows", osVersion: "11" })

// Navegador en TestingBot
start_session({ platform: "browser", provider: "testingbot", browser: "chrome", os: "Windows", osVersion: "11" })

// Android en Digital.ai
start_session({ platform: "android", provider: "digitalai", app: "cloud:<name>" })

// Proveedor en la nube con túnel
start_session({ platform: "browser", provider: "browserstack", browser: "chrome", tunnel: true })

// Conectarse a un Chrome existente (tras launch_chrome; el grupo attach debe estar habilitado)
start_session({ platform: "browser", browser: "chrome", attach: true })
```

---

### `attach_session` {#attach_session}

Se conecta a una sesión remota existente de WebDriver o Appium por su ID, sin crear una nueva sesión. Cierra la sesión activa a menos que pases `onExisting: "keep"`. Si solo se proporciona un `name`, sin `sessionId`, busca una sesión que ya esté activa con ese nombre. Los nombres tienen como ámbito este proceso del servidor. De forma predeterminada, una sesión gestionada externamente se desconecta en lugar de terminarse al cerrarse. Sin sesión y oculta hasta `enable_tools({ groups: ["attach"] })`. No es posible conectarse a sesiones de Electron.

| Parámetro       | Tipo                                                                                           | Obligatorio | Predeterminado | Descripción                                                                                                                                  |
| --------------- | ---------------------------------------------------------------------------------------------- | -------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `sessionId`     | string                                                                                         | —        | —         | ID de la sesión remota existente de WebDriver o Appium. Obligatorio a menos que solo busques una sesión activa por `name`                     |
| `name`          | string                                                                                         | —        | —         | Nombre con el que registrar la sesión, o el nombre de una sesión activa a buscar cuando se omite `sessionId`                                 |
| `onExisting`    | `"close" \| "keep"`                                                                            | —        | `"close"` | `close` reemplaza la sesión activa. `keep` ejecuta la sesión conectada junto a las existentes                                               |
| `provider`      | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"` | —        | `"local"` | Proveedor que aloja la sesión existente. Usa `"external"` para un endpoint W3C WebDriver personalizado                                      |
| `platform`      | `"browser" \| "ios" \| "android"`                                                              | con `sessionId` | —    | Plataforma de la sesión existente                                                                                                            |
| `browser`       | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                  | —        | `"chrome"` | Navegador para el registro local de comandos (solo plataforma de navegador)                                                                 |
| `automationName` | `"XCUITest" \| "UiAutomator2"`                                                                | —        | —         | Driver de automatización de Appium para el registro local de comandos (solo móvil)                                                          |
| `webdriverConfig` | object                                                                                        | —        | `{ hostname: "127.0.0.1", port: 4445, path: "/", protocol: "http" }` | Endpoint W3C WebDriver, con `provider: "external"`                                                     |
| `appiumConfig`  | object                                                                                         | —        | —         | Conexión al servidor Appium (solo proveedor local): `{ host, port, path, protocol }`                                                        |
| `region`        | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                          | —        | `"eu-central-1"` | Región de Sauce Labs, con `provider: "saucelabs"`                                                                                     |
| `trace`         | boolean                                                                                        | —        | `false`   | Registrar una traza de los comandos posteriores, guardada en `.trace/` al ejecutar `close_session`                                          |
| `capabilities`  | object                                                                                         | —        | —         | Capabilities usadas para registrar localmente la superficie de comandos correcta de navegador o Appium. No se envían al endpoint remoto      |

```js
// Conectarse a una sesión que ya se está ejecutando en un servidor Appium local
attach_session({ sessionId: "abc123", platform: "android", automationName: "UiAutomator2", name: "device" })

// Buscar una sesión que ya está activa con un nombre
attach_session({ name: "device" })
```

---

### `close_session` {#close_session}

Cierra la sesión actual o se desconecta de ella.

| Parámetro | Tipo    | Obligatorio | Predeterminado | Descripción                                                    |
| --------- | ------- | -------- | ------- | -------------------------------------------------------------- |
| `detach`  | boolean | —        | `false` | Desconectar sin terminar (conserva el estado de la app en Appium) |

Las sesiones iniciadas con `noReset: true` se desconectan automáticamente de forma predeterminada.

---

### `launch_chrome` {#launch_chrome}

Prepara una instancia de Chrome con la depuración remota habilitada para que `start_session({ attach: true })` pueda conectarse. Sin sesión y oculta hasta `enable_tools({ groups: ["attach"] })`. Dos modos:

- `newInstance` (predeterminado): abre Chrome junto a tu instancia existente usando un directorio de perfil separado; tu sesión actual no se ve afectada.
- `freshSession`: lanza Chrome con un perfil vacío (sin cookies ni inicios de sesión). Usa `copyProfileFiles: true` para trasladar cookies e inicios de sesión.

| Parámetro          | Tipo                              | Obligatorio | Predeterminado  | Descripción                                                      |
| ------------------ | --------------------------------- | -------- | --------------- | ---------------------------------------------------------------- |
| `port`             | number                            | —        | `9222`          | Puerto de depuración remota                                      |
| `mode`             | `"newInstance" \| "freshSession"` | —        | `"newInstance"` | Modo de lanzamiento                                              |
| `copyProfileFiles` | boolean                           | —        | `false`         | Copiar el perfil Default de Chrome (cookies, inicios de sesión) en la sesión de depuración |

Cuando esta herramienta tenga éxito, llama a `start_session({ platform: "browser", browser: "chrome", attach: true })`.

## Navegación y pestañas {#navigation--tabs}

### `navigate` {#navigate}

Carga una URL en la pestaña actual y espera al evento de carga de la página. Restablece el estado de la página (DOM, entorno de ejecución de JS). **Solo navegador.**

| Parámetro | Tipo   | Obligatorio | Descripción        |
| --------- | ------ | -------- | ------------------ |
| `url`     | string | ✓        | URL a la que navegar |

---

### `get_tabs` {#get_tabs}

Lista todas las pestañas del navegador con su handle, título, URL y cuál está activa. Úsala antes de `switch_tab` para encontrar el handle de destino. **Solo navegador.**

Sin parámetros.

---

### `switch_tab` {#switch_tab}

Enfoca una pestaña del navegador por handle de ventana o por índice empezando en 0. Todas las llamadas posteriores a herramientas operan sobre la pestaña recién activada. **Solo navegador.**

| Parámetro | Tipo   | Obligatorio | Descripción                |
| --------- | ------ | -------- | -------------------------- |
| `handle`  | string | —        | Handle de la ventana a la que cambiar |
| `index`   | number | —        | Índice de pestaña empezando en 0 (≥ 0) |

Proporciona `handle` o `index`. Obtén los handles desde `get_tabs` o `wdio://session/current/tabs`.

---

### `switch_frame` {#switch_frame}

Cambia el contexto de frame de WebDriver a un iframe mediante un selector CSS/XPath, o de vuelta al nivel superior si se omite el selector. Los cambios persisten; todas las llamadas posteriores a `click_element`, `set_value` y `get_elements` operan dentro del frame seleccionado hasta que vuelvas a cambiar. Espera hasta 5 s a que aparezca el iframe. **Solo navegador.**

| Parámetro  | Tipo   | Obligatorio | Descripción                                                                            |
| ---------- | ------ | -------- | -------------------------------------------------------------------------------------- |
| `selector` | string | —        | Selector CSS/XPath del elemento iframe. Omítelo para volver al frame de nivel superior. |

```js
// Cambiar a un iframe
switch_frame({ selector: "#my-iframe" })

// Interactuar con elementos dentro del iframe
click_element({ selector: "button.submit" })

// Volver al nivel superior
switch_frame()
```

## Interacción con elementos {#element-interaction}

### `click_element` {#click_element}

Hace clic en un elemento. En páginas web, el resultado indica qué cambió: nuevos elementos con refs, o la nueva página. En apps no lo hace, así que toma una instantánea para ver la nueva pantalla. Varios pasos seguidos deben ir en una sola llamada a `perform_actions`.

| Parámetro  | Tipo   | Obligatorio | Predeterminado | Descripción                                                                                            |
| ---------- | ------ | -------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —       | Ref de `snapshot` (p. ej. `e12`), o un selector CSS, XPath, `button=Exact text` o `a*=Partial text`   |

---

### `set_value` {#set_value}

Reemplaza el texto de un input o textarea. En páginas web, el resultado indica qué cambió. En apps no lo hace, así que toma una instantánea para ver la nueva pantalla. Para rellenar varios campos, o rellenar y luego hacer clic, usa una sola llamada a `perform_actions`.

| Parámetro  | Tipo   | Obligatorio | Predeterminado | Descripción                                                                                            |
| ---------- | ------ | -------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —       | Ref de `snapshot` (p. ej. `e12`), o un selector CSS, XPath, `button=Exact text` o `a*=Partial text`   |
| `value`    | string | ✓        | —       | Texto a introducir en el elemento                                                                      |

---

### `select_option` {#select_option}

Selecciona una opción de un `<select>` por su texto. El resultado indica qué cambió en la página. **Solo navegador.**

| Parámetro  | Tipo   | Obligatorio | Descripción                                                       |
| ---------- | ------ | -------- | ----------------------------------------------------------------- |
| `selector` | string | ✓        | Ref de `snapshot` (p. ej. `e12`), o un selector del `<select>`    |
| `value`    | string | ✓        | Texto de la opción a seleccionar                                  |

---

### `press_key` {#press_key}

Pulsa una tecla o combinación en el elemento enfocado, como `Enter`, `Tab`, `Escape` o `Control+a`. El resultado indica qué cambió en la página. **Solo navegador.**

| Parámetro | Tipo    | Obligatorio | Predeterminado | Descripción                                                  |
| --------- | ------- | -------- | ------- | ------------------------------------------------------------ |
| `keys`    | string  | ✓        | —       | Tecla o combinación                                          |
| `times`   | number  | —        | —       | Pulsarla este número de veces, p. ej. para mover un slider (1–100) |

---

### `perform_actions` {#perform_actions}

Ejecuta varias acciones en una sola llamada, como rellenar un formulario y luego enviarlo, en la página o en la pantalla de la app. En páginas web devuelve lo que cambió cada paso. Pon todos los pasos de una secuencia en una sola llamada en lugar de enviar una llamada a herramienta por paso.

Cada entrada de `actions` indica uno de estos valores de `action`: `click`, `fill`, `select`, `check`, `uncheck` o `press`. `value` es el texto para `fill`, la opción para `select` y las teclas para `press`. `times` solo se aplica a `press`.

La ejecución se detiene en el primer fallo, cuando un paso carga una nueva página, o antes de una pulsación de tecla que sigue a un click, select, check o uncheck que cambió la página. Continúa con las refs del nuevo resultado. Los pasos que la sesión actual no admite se rechazan antes de que se ejecute ningún paso.

| Parámetro           | Tipo     | Obligatorio | Predeterminado | Descripción                                                                 |
| ------------------- | -------- | -------- | ------- | --------------------------------------------------------------------------- |
| `actions`           | object[] | ✓        | —       | Pasos a ejecutar en orden. Al menos uno                                     |
| `actions[].action`  | string   | ✓        | —       | `"click" \| "fill" \| "select" \| "check" \| "uncheck" \| "press"`          |
| `actions[].selector` | string  | —        | —       | Ref (p. ej. `e12`) o selector. No lo usa `press`                            |
| `actions[].value`   | string   | —        | —       | Texto para `fill`, opción para `select`, teclas para `press`                |
| `actions[].times`   | number   | —        | —       | Solo `press`: número de repeticiones (1–100)                                |

```js
perform_actions({ actions: [
  { action: "fill", selector: "e4", value: "ada@example.com" },
  { action: "fill", selector: "e5", value: "correct horse" },
  { action: "click", selector: "e6" },
] })
```

---

### `scroll` {#scroll}

Desplaza la página un número de píxeles. **Solo navegador.** En móvil, usa `swipe`.

| Parámetro   | Tipo             | Obligatorio | Predeterminado | Descripción      |
| ----------- | ---------------- | -------- | ------- | ---------------- |
| `direction` | `"up" \| "down"` | ✓        | —       | Dirección del desplazamiento |
| `pixels`    | number           | —        | `500`   | Píxeles a desplazar |

## Análisis de elementos {#element-analysis}

### `snapshot` {#snapshot}

Devuelve la página o la pantalla de la app como un árbol de accesibilidad con refs, como `button "Save" [ref=e3]`. Esta es la forma principal de leer una página: toma una instantánea y luego pasa una ref como `e12` a `click_element`, `set_value`, `select_option` o `perform_actions`. Las refs del último resultado siguen siendo válidas hasta que la página cambie.

De forma predeterminada, la instantánea lista solo los elementos interactivos y descarta el texto plano. Pasa `full: true` para incluir texto. Pasa `find` para devolver solo las partes de la página que contienen el texto, con sus refs. Pasa `viewport: true` para limitar la instantánea a lo que está en pantalla. `find` no puede combinarse con `viewport`. Las instantáneas tienen un límite de 12.000 caracteres, así que usa `find` o `scope` para acotar una página grande.

| Parámetro  | Tipo    | Obligatorio | Predeterminado | Descripción                                                                    |
| ---------- | ------- | -------- | ------- | ------------------------------------------------------------------------------ |
| `find`     | string  | —        | —       | Texto a buscar. Devuelve solo las partes coincidentes de la página, con refs   |
| `full`     | boolean | —        | `false` | Incluir texto, no solo elementos interactivos                                  |
| `scope`    | string  | —        | —       | Solo la parte bajo esta ref o selector                                         |
| `viewport` | boolean | —        | `false` | Solo lo que está en pantalla (no junto con `find`)                             |

```js
// Leer la página y luego actuar sobre una ref del resultado
snapshot()
click_element({ selector: "e12" })

// Encontrar la parte de la página que menciona un término
snapshot({ find: "Shipping address" })
```

---

### `get_elements` {#get_elements}

Devuelve los elementos interactuables de la página actual con selectores listos para usar. Prefiere el recurso `wdio://session/current/elements` para tener conocimiento del contexto; usa esta herramienta cuando necesites filtrado o paginación.

**Plataforma:** solo se lista en sesiones `ios`, `android` y `electron`. No se lista en sesiones de navegador. **Grupo:** `elements`, así que habilítalo primero con `enable_tools({ groups: ["elements"] })`.

| Parámetro           | Tipo    | Obligatorio | Predeterminado | Descripción                                 |
| ------------------- | ------- | -------- | ------- | ------------------------------------------- |
| `inViewportOnly`    | boolean | —        | `false` | Devolver solo los elementos visibles en el viewport |
| `includeContainers` | boolean | —        | `false` | Incluir elementos contenedores (divs, sections) |
| `includeBounds`     | boolean | —        | `false` | Incluir coordenadas del bounding box        |
| `limit`             | number  | —        | `0`     | Máximo de elementos a devolver (0 = ilimitado) |
| `offset`            | number  | —        | `0`     | Elementos a omitir (paginación)             |

---

### `get_accessibility_tree` {#get_accessibility_tree}

Devuelve el árbol de accesibilidad con roles, nombres y selectores. Admite filtrado y paginación. **Listada en sesiones de Electron:** la restricción por plataforma de [Visibilidad de herramientas](#tool-visibility) la lista solo en sesiones `electron`. Funciona en cualquier contexto web, por lo que con `WDIO_MCP_TOOLS=all` también se ejecuta en sesiones de navegador; rechaza iOS y Android nativos.

| Parámetro | Tipo     | Obligatorio | Predeterminado | Descripción                                                |
| --------- | -------- | -------- | ------- | ---------------------------------------------------------- |
| `limit`   | number   | —        | `0`     | Máximo de nodos a devolver (0 = ilimitado)                 |
| `offset`  | number   | —        | `0`     | Nodos a omitir (paginación)                                |
| `roles`   | string[] | —        | —       | Filtrar por roles ARIA, p. ej. `["button", "link", "heading"]` |

## Capturas de pantalla {#screenshots}

### `get_screenshot` {#get_screenshot}

Toma una captura de pantalla de la página o pantalla actual. Devuelve una imagen codificada en base64, redimensionada y comprimida automáticamente para mantenerse dentro de los límites de contexto del modelo (máx. 1 MB, máx. 2000px).

Sin parámetros. Prefiere `wdio://session/current/elements` en lugar de capturas de pantalla para descubrir elementos; es más rápido y usa muchos menos tokens. Usa capturas de pantalla para verificación visual o para depurar el diseño.

## Gestión de cookies {#cookie-management}

Las herramientas de cookies permanecen ocultas hasta `enable_tools({ groups: ["cookies"] })`.

### `get_cookies` {#get_cookies}

Devuelve todas las cookies de la sesión actual, o una sola cookie por nombre. **Solo navegador.**

| Parámetro | Tipo   | Obligatorio | Descripción                              |
| --------- | ------ | -------- | ---------------------------------------- |
| `name`    | string | —        | Nombre de la cookie. Omítelo para devolver todas las cookies. |

---

### `set_cookie` {#set_cookie}

Establece una cookie del navegador. El navegador ya debe estar en el dominio de destino: no se pueden establecer cookies entre dominios. Úsala para inyectar tokens de sesión o feature flags sin pasar por los flujos de inicio de sesión. **Solo navegador.**

| Parámetro  | Tipo                          | Obligatorio | Descripción                                |
| ---------- | ----------------------------- | -------- | ------------------------------------------ |
| `name`     | string                        | ✓        | Nombre de la cookie                        |
| `value`    | string                        | ✓        | Valor de la cookie                         |
| `domain`   | string                        | —        | Dominio de la cookie (por defecto, el dominio actual) |
| `path`     | string                        | —        | Ruta de la cookie (por defecto, `/`)       |
| `expiry`   | number                        | —        | Caducidad como timestamp Unix (segundos)   |
| `httpOnly` | boolean                       | —        | Flag HttpOnly                              |
| `secure`   | boolean                       | —        | Flag Secure                                |
| `sameSite` | `"strict" \| "lax" \| "none"` | —        | Atributo SameSite                          |

---

### `delete_cookies` {#delete_cookies}

Elimina todas las cookies o una cookie específica por nombre. **Solo navegador.**

| Parámetro | Tipo   | Obligatorio | Descripción                                        |
| --------- | ------ | -------- | -------------------------------------------------- |
| `name`    | string | —        | Nombre de la cookie a eliminar. Omítelo para eliminar todas las cookies. |

## Gestos táctiles (móvil) {#touch-gestures-mobile}

### `tap_element` {#tap_element}

Llama a `element.tap()` sobre un elemento coincidente o toca en coordenadas absolutas de la pantalla. Úsala en iOS cuando `click_element` se ignore; el toque es el gesto nativo al que responde iOS. **Solo móvil.**

| Parámetro  | Tipo   | Obligatorio | Descripción                                  |
| ---------- | ------ | -------- | -------------------------------------------- |
| `selector` | string | —        | Selector del elemento                        |
| `x`        | number | —        | Coordenada X para tocar la pantalla (si no hay selector) |
| `y`        | number | —        | Coordenada Y para tocar la pantalla (si no hay selector) |

Proporciona `selector` o las coordenadas `x`/`y`.

---

### `swipe` {#swipe}

Realiza un gesto de deslizamiento a pantalla completa. La dirección es la dirección de movimiento del contenido (p. ej. `"up"` desplaza una lista hacia arriba). Úsala para desplazarte más allá de los límites visibles. Para mover un elemento específico, usa `drag_and_drop`. **Solo móvil.** En navegadores, usa `scroll`.

| Parámetro   | Tipo                                  | Obligatorio | Predeterminado | Descripción                       |
| ----------- | ------------------------------------- | -------- | -------------- | --------------------------------- |
| `direction` | `"up" \| "down" \| "left" \| "right"` | ✓        | —              | Dirección del deslizamiento       |
| `duration`  | number                                | —        | `500`          | Duración del deslizamiento (ms, 100–5000) |
| `percent`   | number                                | —        | `0.5` / `0.95` | Fracción de la pantalla a deslizar (0–1) |

---

### `drag_and_drop` {#drag_and_drop}

Arrastra un elemento hasta otro elemento o unas coordenadas. **Solo móvil.**

| Parámetro        | Tipo   | Obligatorio | Predeterminado | Descripción                            |
| ---------------- | ------ | -------- | ------- | -------------------------------------- |
| `sourceSelector` | string | ✓        | —       | Elemento de origen a arrastrar         |
| `targetSelector` | string | —        | —       | Elemento de destino sobre el que soltar |
| `x`              | number | —        | —       | Desplazamiento X de destino (si no hay targetSelector) |
| `y`              | number | —        | —       | Desplazamiento Y de destino (si no hay targetSelector) |
| `duration`       | number | —        | —       | Duración del arrastre (ms, 100–5000)   |

## Cambio de contexto (móvil) {#context-switching-mobile}

### `get_contexts` {#get_contexts}

Devuelve los contextos de automatización disponibles y el que está activo actualmente. Úsala antes de `switch_context` para descubrir los destinos `NATIVE_APP` y `WEBVIEW_*`. **Solo móvil.**

Sin parámetros.

---

### `switch_context` {#switch_context}

Cambia entre los contextos de automatización nativo y webview en una app móvil híbrida. Necesario antes de usar selectores CSS/XPath dentro de una webview incrustada. **Solo móvil.**

| Parámetro | Tipo   | Obligatorio | Descripción                                                    |
| --------- | ------ | -------- | -------------------------------------------------------------- |
| `context` | string | ✓        | Nombre del contexto, p. ej. `"NATIVE_APP"`, `"WEBVIEW_com.example.app"` |

Obtén los nombres de contexto disponibles desde `get_contexts` o `wdio://session/current/contexts`.

```js
// 1. Comprobar qué hay disponible
get_contexts()
// → { contexts: ["NATIVE_APP", "WEBVIEW_com.example.app"], currentContext: "NATIVE_APP" }

// 2. Cambiar a la webview para usar CSS/XPath
switch_context({ context: "WEBVIEW_com.example.app" })

// 3. Interactuar con elementos de la webview usando selectores CSS
click_element({ selector: "#login-button" })

// 4. Volver al contexto nativo para la UI nativa
switch_context({ context: "NATIVE_APP" })
```

## Control del dispositivo (móvil) {#device-control-mobile}

### `rotate_device` {#rotate_device}

Rota el dispositivo a vertical u horizontal y espera a que el SO complete la rotación. Úsala para probar diseños que dependen de la orientación. **Solo móvil.**

| Parámetro     | Tipo                        | Obligatorio | Descripción        |
| ------------- | --------------------------- | -------- | ------------------ |
| `orientation` | `"PORTRAIT" \| "LANDSCAPE"` | ✓        | Orientación de destino |

---

### `hide_keyboard` {#hide_keyboard}

Oculta el teclado en pantalla. Llámala tras introducir texto cuando el teclado tape elementos que necesites a continuación. No hace nada si ya está oculto. **Solo móvil.**

Sin parámetros.

---

### `set_geolocation` {#set_geolocation}

Sobrescribe las coordenadas GPS del dispositivo para la sesión. Afecta a `navigator.geolocation` en la web y a los servicios de ubicación en móvil. Los permisos de ubicación deben haberse concedido previamente a la app. Oculta hasta `enable_tools({ groups: ["device"] })`.

| Parámetro   | Tipo   | Obligatorio | Descripción             |
| ----------- | ------ | -------- | ----------------------- |
| `latitude`  | number | ✓        | Latitud (−90 a 90)      |
| `longitude` | number | ✓        | Longitud (−180 a 180)   |
| `altitude`  | number | —        | Altitud en metros       |

## Ciclo de vida de la app (móvil) {#app-lifecycle-mobile}

### `get_app_state` {#get_app_state}

Devuelve el estado actual del ciclo de vida de una app móvil. **Solo móvil.**

| Parámetro  | Tipo   | Obligatorio | Descripción                                                     |
| ---------- | ------ | -------- | --------------------------------------------------------------- |
| `bundleId` | string | ✓        | Bundle ID de iOS o nombre de paquete de Android, p. ej. `"com.example.app"` |

Devuelve uno de: `not installed`, `not running`, `background (suspended)`, `background`, `foreground`.

## Utilidades del navegador {#browser-utilities}

### `emulate_device` {#emulate_device}

Emula un dispositivo móvil o tableta en la sesión de navegador actual (establece el viewport, el DPR, el user-agent y los eventos táctiles). Requiere una sesión con BiDi habilitado: `start_session({ capabilities: { webSocketUrl: true } })`. **Solo navegador.** Oculta hasta `enable_tools({ groups: ["device"] })`.

| Parámetro | Tipo   | Obligatorio | Descripción                                                                                                             |
| --------- | ------ | -------- | ----------------------------------------------------------------------------------------------------------------------- |
| `device`  | string | —        | Nombre del preset de dispositivo (p. ej. `"iPhone 15"`, `"Pixel 7"`). Omítelo para listar los presets. Pasa `"reset"` para restaurar los valores de escritorio. |

---

### `execute_script` {#execute_script}

Ejecuta JavaScript en el navegador o comandos móviles mediante Appium.

| Parámetro | Tipo   | Obligatorio | Descripción                                                   |
| --------- | ------ | -------- | ------------------------------------------------------------- |
| `script`  | string | ✓        | Código JS (navegador) o comando de Appium como `"mobile: pressKey"` |
| `args`    | any[]  | —        | Argumentos que se pasan al script o comando                   |

**Navegador:** usa `return` para obtener valores de vuelta.

```javascript
// Obtener el título de la página
execute_script({ script: "return document.title" })

// Desplazar el elemento hasta que sea visible
execute_script({ script: "arguments[0].scrollIntoView()", args: ["#my-element"] })
```

**Móvil (Appium):** usa la sintaxis `mobile: <command>`.

```javascript
// Pulsar la tecla de retroceso de Android
execute_script({ script: "mobile: pressKey", args: [{ keycode: 4 }] })

// Activar la app (iOS/Android)
execute_script({ script: "mobile: activateApp", args: [{ bundleId: "com.example.app" }] })

// Deep link (iOS)
execute_script({ script: "mobile: deepLink", args: [{ url: "myapp://route", bundleId: "com.example.app" }] })
```

---

### `open_web_extension` {#open_web_extension}

Instala una extensión web mediante WebDriver BiDi y abre una de sus páginas de extensión, para que las demás herramientas puedan inspeccionar y controlar su UI. **Solo navegador.** Requiere una sesión con BiDi habilitado: `start_session({ capabilities: { webSocketUrl: true } })`. Oculta hasta `enable_tools({ groups: ["extensions"] })`.

Usa la forma `base64` para sesiones en la nube o remotas en las que el driver del navegador no puede leer el sistema de archivos del servidor MCP.

| Parámetro               | Tipo                                                  | Obligatorio | Descripción                                                                                  |
| ----------------------- | ----------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------- |
| `extensionData`         | object                                                | ✓        | Uno de `{ type: "path", path }` (directorio desempaquetado), `{ type: "archivePath", path }` (archivo empaquetado) o `{ type: "base64", value }` (archivo codificado en base64). Las rutas se refieren al extremo remoto |
| `path`                  | string                                                | ✓        | Página dentro de la extensión, como `options.html` o `popup.html`. Las barras iniciales se ignoran |

```js
// Instalar una extensión desempaquetada y abrir su página de opciones
open_web_extension({ extensionData: { type: "path", path: "/tmp/my-extension" }, path: "options.html" })
```

## Electron {#electron}

Las herramientas de Electron solo se ejecutan en sesiones de Electron, iniciadas con `start_session({ platform: "electron" })`. Solo se listan mientras una sesión de este tipo está activa.

### `execute_electron_script` {#execute_electron_script}

Ejecuta JavaScript en el proceso principal de Electron, con acceso a las APIs de Electron. Se trata de ejecución de código privilegiada, así que úsala solo con scripts de confianza. **Solo Electron.**

| Parámetro | Tipo   | Obligatorio | Descripción                                                                                                  |
| --------- | ------ | -------- | ------------------------------------------------------------------------------------------------------------ |
| `script`  | string | ✓        | Cuerpo de JavaScript. `electron` da acceso a las APIs de Electron, `args` a los valores proporcionados, y `return` devuelve un resultado |
| `args`    | any[]  | —        | Valores disponibles para el script como `args[0]`, `args[1]`, etc.                                           |

```js
execute_electron_script({ script: "return electron.app.getName()" })

execute_electron_script({ script: "return args[0] + 1", args: [41] })
```

---

### `trigger_electron_deeplink` {#trigger_electron_deeplink}

Dispara un deeplink a través de la app de Electron en ejecución. La sesión debe haberse iniciado con `electronDeeplinkScheme`, y el esquema de la URL debe coincidir con él. Se requieren binarios empaquetados para los deeplinks en Windows y Linux. **Solo Electron.**

| Parámetro | Tipo   | Obligatorio | Descripción                                                                        |
| --------- | ------ | -------- | ---------------------------------------------------------------------------------- |
| `url`     | string | ✓        | URI del deeplink, como `myapp://route/settings`. Debe ser una URL válida con el esquema de la sesión |

## Mocks {#mocking}

Los mocks tienen como ámbito la sesión que los creó. Las tres herramientas de mocks permanecen ocultas hasta `enable_tools({ groups: ["mocks"] })`. Un mock apunta al navegador o a una API de Electron, seleccionado con `mockType`. `mockType` tiene como valor predeterminado `browser` en sesiones de WebDriver y es obligatorio en sesiones de Electron. Las sesiones de Appium no admiten mocks.

| Parámetro    | Tipo                    | Obligatorio               | Descripción                                                                       |
| ------------ | ----------------------- | ------------------------- | --------------------------------------------------------------------------------- |
| `mockType`   | `"browser" \| "electron"` | Sesiones de Electron      | Qué tipo de mock crear o leer. Por defecto `browser` en sesiones de WebDriver     |
| `apiName`    | string                  | mocks `electron`          | Módulo de API de Electron, como `dialog`, `app` o `clipboard`                     |
| `funcName`   | string                  | mocks `electron`          | Función de la API, como `showOpenDialog` o `getName`                              |
| `url`        | string                  | mocks `browser`           | Glob de URL a interceptar, como `**/api/todos`                                    |
| `method`     | string                  | —                         | Solo mocks de navegador: filtro por método de solicitud, como `get`               |

### `mock` {#mock}

Configura un mock con ámbito de sesión. Los mocks de navegador interceptan las solicitudes de red que coinciden con `url`. Necesitan una sesión con BiDi habilitado, iniciada con `capabilities: { webSocketUrl: true }`. Los mocks de Electron reemplazan una función de la API de Electron en el proceso principal y necesitan una sesión de Electron.

Omite `behavior` para observar. El mock registra entonces las solicitudes coincidentes sin alterarlas, y las lees con `get_mock_calls`. Un mock existente conserva su comportamiento configurado cuando vuelves a llamar a `mock` sin uno, así que usa `manage_mock` con `action: "reset"` para devolverlo al modo de solo observación.

| Parámetro    | Tipo                                                                                                              | Obligatorio | Predeterminado                                       | Descripción                                                                                                                                           |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `behavior`   | `"mockReturnValue" \| "mockReturnValueOnce" \| "mockResolvedValue" \| "mockResolvedValueOnce" \| "mockRejectedValue" \| "mockRejectedValueOnce"` (Electron), or `"respond" \| "respondOnce" \| "abort" \| "abortOnce" \| "redirect" \| "redirectOnce"` (browser) | — | Electron: `mockReturnValue`. Navegador: ninguno (observar) | Lo que hace el mock. Los comportamientos `Once` se aplican solo a la siguiente llamada coincidente |
| `value`      | any JSON                                                                                                          | —        | —                                                    | Electron: el valor a devolver, con el que resolver o rechazar. Navegador `respond`: el cuerpo de la respuesta, obligatorio (`""` para un cuerpo vacío). Navegador `redirect`: la URL de destino, obligatoria. Omítelo para `abort` y para observar |
| `statusCode` | number                                                                                                            | —        | —                                                    | Solo comportamientos `respond` de navegador: código de estado de la respuesta                                                                        |
| `headers`    | object of strings                                                                                                 | —        | —                                                    | Solo comportamientos `respond` de navegador: sobrescritura de cabeceras de la respuesta                                                             |

Las llamadas repetidas conservan el historial de llamadas. Los valores `Once` en cola sobreviven a nuevas llamadas `Once`, pero un comportamiento persistente posterior (un comportamiento que no es `Once`, como `respond`, `abort`, `redirect` o `mockResolvedValue`) reemplaza la cola.

```js
// Observar todas las solicitudes a la API sin modificarlas
mock({ url: "**/api/**" })
get_mock_calls({ url: "**/api/**" })

// Responder a las solicitudes GET a la API con una lista vacía
mock({ url: "**/api/todos", method: "get", behavior: "respond", value: "[]", statusCode: 200, headers: { "content-type": "application/json" } })

// Hacer que la siguiente llamada a dialog.showOpenDialog se resuelva como cancelada, en una sesión de Electron
mock({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog", behavior: "mockResolvedValueOnce", value: { canceled: true, filePaths: [] } })
```

---

### `get_mock_calls` {#get_mock_calls}

Lee los argumentos de cada llamada registrada para un mock, con los mismos campos de destino que `mock`. Devuelve `{ "calls": [...], "callCount": n }` como JSON. Falla si todavía no existe ningún mock para ese destino. **Solo lectura.**

```js
get_mock_calls({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog" })
```

---

### `manage_mock` {#manage_mock}

Gestiona un mock existente, con los mismos campos de destino que `mock`. El valor de `action` decide el alcance de la limpieza:

| `action`  | Efecto                                                                                                    |
| --------- | --------------------------------------------------------------------------------------------------------- |
| `clear`   | Elimina el historial de llamadas. El comportamiento configurado se mantiene                               |
| `reset`   | Elimina el historial de llamadas, el comportamiento configurado y cualquier valor `Once` en cola. El mock sigue observando |
| `restore` | Restablece el comportamiento original y libera el mock. Una llamada posterior a `mock` lo vuelve a crear  |

```js
manage_mock({ url: "**/api/todos", action: "restore" })
```

## Proveedores en la nube {#cloud-providers}

### `list_apps` {#list_apps}

Lista las apps subidas a un proveedor en la nube (BrowserStack App Automate, Sauce Labs App Storage, TestMu, TestingBot Storage o Digital.ai Applications). Lee las credenciales específicas del proveedor desde el entorno. Sin sesión y oculta hasta `enable_tools({ groups: ["cloud-apps"] })`.

| Parámetro          | Tipo                                                                                       | Obligatorio | Predeterminado   | Descripción                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------ | -------- | ---------------- | --------------------------------------------------------------------------- |
| `provider`         | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | Proveedor en la nube                                                        |
| `sortBy`           | `"app_name" \| "uploaded_at"`                                                               | —        | `"uploaded_at"`  | Orden de clasificación                                                      |
| `organizationWide` | boolean                                                                                    | —        | `false`          | (Solo BrowserStack) Listar las apps subidas por todos los usuarios de la organización |
| `limit`            | number                                                                                     | —        | `20`             | Máximo de resultados. Se aplica cuando `organizationWide` es `true`         |
| `region`           | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Región de Sauce Labs                                                        |

```js
// Listar las apps en cada proveedor
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs", region: "us-west-1" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

---

### `upload_app` {#upload_app}

Sube un `.apk` o `.ipa` local a un proveedor en la nube (BrowserStack, Sauce Labs, TestMu, TestingBot o Digital.ai). Devuelve la URL de la app para usarla en `start_session`. Sin sesión y oculta hasta `enable_tools({ groups: ["cloud-apps"] })`.

| Parámetro  | Tipo                                                                                       | Obligatorio | Predeterminado   | Descripción                                      |
| ---------- | ------------------------------------------------------------------------------------------ | -------- | ---------------- | ------------------------------------------------ |
| `provider` | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | Proveedor en la nube                             |
| `path`     | string                                                                                     | ✓        | —                | Ruta absoluta al archivo `.apk` o `.ipa`         |
| `customId` | string                                                                                     | —        | —                | ID personalizado opcional para referenciar la app más adelante |
| `region`   | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Región de Sauce Labs                             |

```js
// Subir a cada proveedor
upload_app({ provider: "browserstack", path: "/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", region: "us-west-1" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

## Documentación {#documentation}

### `query_docs` {#query_docs}

Busca en la documentación oficial de WebdriverIO y devuelve los fragmentos más relevantes, cada uno con el título de su página, la ruta de secciones, el `path` y la puntuación. El corpus se descarga en el primer uso y se almacena en caché localmente. Sin sesión, de solo lectura y listada en todas las plataformas. Los resultados se devuelven en formato TOON.

Realiza la consulta con 2 o 3 palabras clave distintivas, no con una frase. `appium setup`, `devtools trace.zip` y `allure reporter` devuelven cada una la página correcta en primer lugar, mientras que una pregunta completa diluye la clasificación. Una palabra también puede coincidir con una página no relacionada: `wire` coincide con Wire Protocol, así que si una consulta no acierta, vuelve a intentarlo con el título exacto de la página. Para explorar en lugar de buscar, lee el recurso `wdio://docs/index` para obtener el título y el slug de cada página, y luego `wdio://docs/page/{slug}` para una página completa.

Cita el `path` de cualquier página en la que te bases.

| Parámetro  | Tipo    | Obligatorio | Predeterminado | Descripción                                                                        |
| ---------- | ------- | -------- | ------- | ---------------------------------------------------------------------------------- |
| `query`    | string  | ✓        | —       | 2–3 palabras clave distintivas: un nombre de API, una clave de configuración, un título de página o una funcionalidad |
| `limit`    | number  | —        | `5`     | Número de resultados (1–20)                                                        |
| `fullPage` | boolean | —        | `false` | Devolver las páginas coincidentes completas en lugar de fragmentos                 |

```js
query_docs({ query: "appium setup" })
query_docs({ query: "devtools trace.zip", fullPage: true, limit: 3 })
```