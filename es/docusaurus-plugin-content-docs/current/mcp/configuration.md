---
id: configuration
title: Configuración
description: "Configura el servidor MCP de WebdriverIO, incluidas las opciones de sesión, navegador, móvil, proveedor en la nube, detección de elementos y Appium."
---

Esta página documenta todas las opciones de configuración del servidor MCP de WebdriverIO.

## Configuración del servidor MCP {#mcp-server-configuration}

El servidor MCP se configura mediante archivos de configuración o comandos.

### Configuración básica {#basic-configuration}

Edita tu archivo de configuración de MCP (p. ej., `./.mcp.json`) y añade lo siguiente:

```json
{
    "mcpServers": {
        "wdio-mcp": {
            "command": "npx",
            "args": ["-y", "@wdio/mcp"]
        }
    }
}
```

## Variables de entorno {#environment-variables}

El servidor lee estas variables del entorno que lo inicia.

| Variable                | Valor predeterminado | Descripción                                                                                                                                                                                                                                                                                  |
| ----------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WDIO_MCP_TOOLS`        | sin definir   | Establécela en `all` para listar todas las herramientas desde el inicio. De forma predeterminada, las herramientas que no se aplican a la plataforma de la sesión actual, y las herramientas de grupos opcionales, permanecen ocultas hasta que se inicia una sesión compatible o el cliente llama a `enable_tools`. Usa `all` para clientes que ignoran los cambios en la lista de herramientas.    |
| `WDIO_MCP_NETWORK_LOGS` | `none`        | Valor predeterminado de `networkLogs` para `start_session`: `none`, `failures` o `all`. Un argumento `networkLogs` en la llamada lo sobrescribe. Un valor no válido hace que falle el inicio del servidor.                                                                                                                           |
| `WDIO_MCP_CACHE_DIR`    | `~/.wdio-mcp` | Directorio para el corpus de documentación de WebdriverIO en caché utilizado por `query_docs` y los recursos `wdio://docs/*`.                                                                                                                                                                                     |
| `APPIUM_URL`            | `127.0.0.1`   | Nombre de host del servidor Appium local, sin esquema.                                                                                                                                                                                                                                       |
| `APPIUM_URL_PORT`       | `4723`        | Puerto del servidor Appium local.                                                                                                                                                                                                                                                             |
| `APPIUM_PATH`           | `/`           | Ruta base del servidor Appium local.                                                                                                                                                                                                                                                        |
| `APPIUM_PROTOCOL`       | `http`        | Protocolo del servidor Appium local.                                                                                                                                                                                                                                                         |

`appiumConfig` en `start_session` sobrescribe los valores `APPIUM_*` para esa sesión.

## Opciones de sesión {#session-options}

Todas las opciones de sesión se pasan a la herramienta `start_session`. Existe una única herramienta unificada para sesiones de navegador y móviles; el parámetro `platform` determina el tipo de sesión.

### Opciones comunes {#common-options}

#### `platform` {#platform}

<Option type={`"browser" | "electron" | "ios" | "android"`} required="Yes">

La plataforma que se va a automatizar. Consulta [Opciones de sesión de Electron](#electron-session-options) para `"electron"`.

</Option>
#### `provider` {#provider}

<Option type={`"local" | "browserstack" | "saucelabs" | "testmu" | "testingbot" | "digitalai" | "external"`} default={`"local"`} required="No">

Dónde se ejecuta la sesión. Usa el nombre de un proveedor en la nube para dispositivos remotos; cada uno requiere sus propias variables de entorno. Usa `external` para cualquier endpoint W3C WebDriver. Consulta [Proveedores en la nube](./cloud-providers) para más detalles.

</Option>
## Opciones de sesión de navegador {#browser-session-options}

Opciones para sesiones con `platform: "browser"`.

### `browser` {#browser}

<Option type={`"chrome" | "firefox" | "edge" | "safari"`} required="Yes (for browser platform)">

Navegador que se va a iniciar.

</Option>
### `browserVersion` {#browserversion}

<Option type="string" default={`"latest"`} required="No">

Versión del navegador. Solo para proveedores en la nube (predeterminado: latest).

</Option>
### `os` / `osVersion` {#os--osversion}

<Option type="string" required="No">

Sistema operativo para sesiones de navegador en proveedores en la nube. Los valores son nativos del proveedor y se transmiten sin cambios; consulta [Valores del sistema operativo](./cloud-providers#operating-system-values).

</Option>
### `headless` {#headless}

<Option type="boolean" default="true" required="No">

Ejecuta el navegador en modo headless (sin ventana visible). Establécelo en `false` para ver el navegador.

</Option>
### `windowWidth` {#windowwidth}

<Option type="number" default="1280" required="No">

-   **Rango:** `400` - `3840`

Ancho inicial de la ventana del navegador en píxeles.

</Option>
### `windowHeight` {#windowheight}

<Option type="number" default="800" required="No">

-   **Rango:** `400` - `2160`

Alto inicial de la ventana del navegador en píxeles.

</Option>
### `navigationUrl` {#navigationurl}

<Option type="string" required="No">

URL a la que navegar inmediatamente después de iniciar el navegador. Es más eficiente que llamar a `start_session` y luego a `navigate` por separado.

</Option>
### `attach` {#attach}

<Option type="boolean" default="false" required="No">

Se conecta a una instancia de Chrome existente en lugar de iniciar una nueva. Úsalo después de `launch_chrome` para conectarte mediante CDP.

</Option>
### `attachConfig` {#attachconfig}

<Option type={`{ port?: number; host?: string }`} default={`{ port: 9222, host: "localhost" }`} required="No">

Configuración de conexión de depuración remota de Chrome. Solo se aplica cuando `attach: true`.

</Option>
## Opciones de sesión móvil {#mobile-session-options}

Opciones para sesiones con `platform: "ios"` o `platform: "android"`.

### `deviceName` {#devicename}

<Option type="string" required="Yes (for mobile platforms)">

Nombre del dispositivo, simulador o emulador.

**Ejemplos:**
-   Simulador de iOS: `"iPhone 16"`, `"iPad Air (5th generation)"`
-   Emulador de Android: `"Pixel 7"`, `"Nexus 5X"`
-   Dispositivo real: el nombre del dispositivo tal como se muestra en tu sistema

</Option>
### `platformVersion` {#platformversion}

<Option type="string" required="No">

Versión del sistema operativo del dispositivo/simulador/emulador (p. ej., `"18.0"` para iOS, `"14"` para Android).

</Option>
### `automationName` {#automationname}

<Option type={`"XCUITest" | "UiAutomator2"`} required="No">

Driver de automatización. De forma predeterminada es `XCUITest` para iOS y `UiAutomator2` para Android.

</Option>
### `udid` {#udid}

<Option type="string" required="No (Required for real iOS devices)">

Identificador único del dispositivo (Unique Device Identifier). Obligatorio para dispositivos iOS reales (identificador de 40 caracteres).

**Cómo encontrar el UDID:**
-   **iOS:** Conecta el dispositivo, abre Finder, haz clic en el dispositivo → Número de serie (haz clic para mostrar el UDID)
-   **Android:** Ejecuta `adb devices` en la terminal

</Option>
### `appPath` {#apppath}

<Option type="string" required="No">

Ruta al archivo de la aplicación que se va a instalar e iniciar.

**Formatos compatibles:**
-   Simulador de iOS: directorio `.app`
-   Dispositivo iOS real: archivo `.ipa`
-   Android: archivo `.apk`

Se debe proporcionar `appPath`, o bien `noReset: true` para conectarse a una aplicación que ya se está ejecutando.

</Option>
### `app` {#app}

<Option type="string" required="No">

URL de la aplicación en el proveedor en la nube (`bs://...` para BrowserStack, `storage:filename=` para Sauce Labs, `lt://...` para TestMu, app_url de TestingBot, `cloud:<name>` para Digital.ai) o `customId`. Se usa en lugar de `appPath` para sesiones móviles en la nube.

</Option>
### `appWaitActivity` {#appwaitactivity}

<Option type="string" required="No (Android only)">

Activity que se debe esperar al iniciar la aplicación. Si no se especifica, se usa la activity principal/de inicio de la aplicación.

**Ejemplo:** `"com.example.app.MainActivity"`

</Option>
### Opciones de estado de sesión {#session-state-options}

#### `noReset` {#noreset}

<Option type="boolean" required="No">

Conserva el estado de la aplicación entre sesiones. Cuando es `true`:
-   Se conservan los datos de la aplicación (estado de inicio de sesión, preferencias, etc.)
-   La sesión se **desconectará** en lugar de cerrarse (mantiene la aplicación en ejecución)
-   Se puede usar sin `appPath` para conectarse a una aplicación que ya se está ejecutando

</Option>
#### `fullReset` {#fullreset}

<Option type="boolean" required="No">

Restablece completamente la aplicación antes de la sesión:
-   iOS: desinstala y reinstala la aplicación
-   Android: borra los datos y la caché de la aplicación

Establece `fullReset: false` con `noReset: true` para conservar por completo el estado de la aplicación.

</Option>
### Tiempo de espera de la sesión {#session-timeout}

#### `newCommandTimeout` {#newcommandtimeout}

<Option type="number" default="300" required="No">

Cuánto tiempo (en segundos) esperará Appium un nuevo comando antes de finalizar la sesión. Auméntalo para sesiones de depuración más largas.

</Option>
### Gestión automática {#automatic-handling}

#### `autoGrantPermissions` {#autograntpermissions}

<Option type="boolean" default="true" required="No">

Concede automáticamente los permisos de la aplicación al instalarla/iniciarla (cámara, micrófono, ubicación, etc.).

:::note Solo Android
Esta opción afecta principalmente a Android. Los permisos de iOS deben gestionarse de otra forma debido a restricciones del sistema.
:::

</Option>
#### `autoAcceptAlerts` {#autoacceptalerts}

<Option type="boolean" default="true" required="No">

Acepta automáticamente las alertas del sistema (diálogos) durante la automatización ("¿Permitir notificaciones?", etc.).

</Option>
#### `autoDismissAlerts` {#autodismissalerts}

<Option type="boolean" default="false" required="No">

Descarta las alertas del sistema en lugar de aceptarlas. Tiene prioridad sobre `autoAcceptAlerts` cuando es `true`.

</Option>
### Conexión con el servidor Appium {#appium-server-connection}

Sobrescribe la conexión con el servidor Appium por sesión usando `appiumConfig`:

```js
start_session({
  platform: "ios",
  deviceName: "iPhone 16",
  appPath: "/path/to/app.app",
  appiumConfig: { host: "192.168.1.100", port: 4724, path: "/wd/hub" }
})
```

#### `appiumConfig` {#appiumconfig}

<Option type={`{ host?: string; port?: number; path?: string; protocol?: string }`} required="No">

Conexión con el servidor Appium. De forma predeterminada usa las variables de entorno `APPIUM_*`, o `{ host: "127.0.0.1", port: 4723, path: "/" }` cuando no están definidas.

</Option>
## Opciones de sesión de Electron {#electron-session-options}

Opciones para sesiones con `platform: "electron"`. Electron solo se ejecuta localmente (`provider: "local"`), y el servidor gestiona su ciclo de vida: las sesiones de Electron no se pueden adjuntar y `close_session` no puede desconectarlas.

Indica a la sesión la aplicación con `electronRootDir`, o con `capabilities` que contengan `wdio:electronServiceOptions` con `appBinaryPath` o `appEntryPoint`.

### `electronRootDir` {#electronrootdir}

<Option type="string" required="Conditional">

Raíz del proyecto utilizada para descubrir la configuración de Electron Builder o Forge. Obligatorio a menos que `capabilities` establezca `wdio:electronServiceOptions` con `appBinaryPath` o `appEntryPoint`.

</Option>
### `electronDeeplinkScheme` {#electrondeeplinkscheme}

<Option type="string" required="No">

Esquema URI sin los dos puntos (por ejemplo, `myapp`) que utiliza `trigger_electron_deeplink`. Se almacena en minúsculas.

</Option>
## Opciones de proveedores en la nube {#cloud-provider-options}

### Credenciales {#credentials}

Cada proveedor en la nube requiere sus propias variables de entorno:

| Proveedor    | Variable de usuario          | Variable de clave de acceso |
| ------------ | ---------------------------- | ------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (host) | `DIGITALAI_ACCESS_KEY`    |

Defínelas antes de iniciar el servidor MCP.

### `region` {#region}

<Option type={`"us-west-1" | "eu-central-1" | "apac-southeast-1"`} default={`"eu-central-1"`} required="No">

Región del centro de datos de Sauce Labs. Se ignora para otros proveedores.

</Option>
### `tunnel` {#tunnel}

<Option type={`boolean | "external"`} default="false" required="No">

Habilita el enrutamiento mediante túnel local para sesiones en proveedores en la nube (acceso a localhost, entornos de staging, servicios internos). Solo BrowserStack, Sauce Labs, TestMu y TestingBot inician túneles; Digital.ai no admite túneles, por lo que la opción no tiene efecto allí.

-   `true` — Inicia automáticamente el túnel antes de la sesión y lo detiene al cerrarla
-   `"external"` — El túnel ya se está ejecutando externamente; solo establece las opciones adecuadas para el proveedor

Antes de usar `true`, lee el recurso local-binary del proveedor (`wdio://browserstack/local-binary`, `wdio://saucelabs/local-binary`, `wdio://testmu/local-binary` o `wdio://testingbot/local-binary`) para obtener instrucciones de configuración específicas para tu sistema operativo y arquitectura.

</Option>
### `tunnelName` {#tunnelname}

<Option type="string" required="No">

Nombre identificador del túnel. Obligatorio cuando `tunnel: "external"` para coincidir con el túnel en ejecución. Cuando `tunnel: true`, se genera automáticamente un nombre único si no se proporciona.

</Option>
### `reporting` {#reporting}

<Option type={`{ project?: string; build?: string; session?: string }`} required="No">

Etiquetas de sesión del proveedor en la nube visibles en el panel del proveedor. Funciona de forma idéntica en BrowserStack, Sauce Labs, TestMu y TestingBot. Digital.ai usa la etiqueta de sesión, o la etiqueta de proyecto cuando no se define ninguna, como nombre de la prueba; `build` no se envía.

</Option>
### `trace` {#trace}

<Option type="boolean" default="false" required="No">

Habilita la grabación de trazas. Cuando la sesión se cierra, o un `start_session` posterior la reemplaza, el servidor escribe un zip compatible con Playwright en `.trace/` dentro del directorio de trabajo, con el nombre `<timestamp>-<id8>.zip`. `<timestamp>` es la hora ISO con `:` y `.` reemplazados por `-`, y `<id8>` son los primeros ocho caracteres del ID de sesión. Consulta [Visualización de trazas](#viewing-traces).

</Option>
## Opciones de detección de elementos {#element-detection-options}

Opciones para la herramienta `get_elements`.

### `inViewportOnly` {#inviewportonly}

<Option type="boolean" default="false" required="No">

Devuelve solo los elementos visibles en el viewport actual. Establécelo en `true` para reducir los resultados en páginas largas.

</Option>
### `includeContainers` {#includecontainers}

<Option type="boolean" default="false" required="No">

Incluye elementos contenedores/de diseño en los resultados:

**Contenedores de Android:** `ViewGroup`, `FrameLayout`, `LinearLayout`, `RelativeLayout`, `ConstraintLayout`, `ScrollView`, `RecyclerView`

**Contenedores de iOS:** `View`, `StackView`, `CollectionView`, `ScrollView`, `TableView`

</Option>
### `includeBounds` {#includebounds}

<Option type="boolean" default="false" required="No">

Incluye las coordenadas del cuadro delimitador del elemento (x, y, ancho, alto) en la respuesta.

</Option>
### Paginación {#pagination}

#### `limit` {#limit}

<Option type="number" default="0 (unlimited)" required="No">

Número máximo de elementos a devolver.

</Option>
#### `offset` {#offset}

<Option type="number" default="0" required="No">

Número de elementos que se omiten antes de devolver resultados.

**Ejemplo:** obtener los elementos 21–40:
```text
Get elements with limit 20 and offset 20
```

</Option>
## Opciones del árbol de accesibilidad {#accessibility-tree-options}

Opciones para la herramienta `get_accessibility_tree`, que solo aparece para sesiones de Electron. Los navegadores usan `snapshot`.

### `limit` {#limit-1}

<Option type="number" default="0 (unlimited)" required="No">

Número máximo de nodos a devolver.

</Option>
### `offset` {#offset-1}

<Option type="number" default="0" required="No">

Número de nodos que se omiten para la paginación.

</Option>
### `roles` {#roles}

<Option type="string[]" default="All roles" required="No">

Filtra por roles de accesibilidad específicos.

**Roles comunes:** `button`, `link`, `textbox`, `checkbox`, `radio`, `heading`, `img`, `listitem`

**Ejemplo:** obtener solo botones y enlaces:
```text
Get accessibility tree filtered to button and link roles
```

</Option>
## Captura de pantalla {#screenshot}

La herramienta `get_screenshot` no acepta parámetros. Las capturas de pantalla se procesan automáticamente:

| Optimización        | Valor    | Descripción                                       |
| ------------------- | -------- | ------------------------------------------------- |
| Dimensión máxima    | 2000px   | Las imágenes de más de 2000px se reducen          |
| Tamaño máximo       | 1MB      | Las imágenes se comprimen para quedar por debajo de 1MB |
| Formato             | PNG/JPEG | PNG con compresión máxima; JPEG si es necesario por tamaño |

## Visualización de trazas {#viewing-traces}

`wdio-show-trace` es un ejecutable (bin) del paquete `@wdio/mcp`. Sirve un zip de trazas en un puerto local y lo abre en el visor de trazas en [player.vibium.dev](https://player.vibium.dev).

```sh
# Newest zip in ./.trace
npx -p @wdio/mcp wdio-show-trace

# A specific zip
npx -p @wdio/mcp wdio-show-trace path/to/trace.zip
```

Sin una ruta, abre el `.zip` más reciente en `./.trace` según la fecha de modificación. Pulsa Ctrl+C para detener el servidor.

## Comportamiento de la sesión {#session-behavior}

### Tipos de sesión {#session-types}

| Tipo       | Descripción                   | Desconexión automática                   |
| ---------- | ----------------------------- | ---------------------------------------- |
| `browser`  | Sesión de navegador           | No                                       |
| `electron` | Sesión de aplicación Electron | No                                       |
| `ios`      | Sesión de aplicación iOS      | Sí (si `noReset: true` o no hay `appPath`) |
| `android`  | Sesión de aplicación Android  | Sí (si `noReset: true` o no hay `appPath`) |

### Sesiones con nombre {#named-sessions}

El servidor puede ejecutar varias sesiones a la vez. Cada sesión tiene un ID de sesión y también puede tener un nombre.

-   Asigna un `name` a una sesión en `start_session` o `attach_session`. Los nombres deben ser únicos entre las sesiones activas.
-   `onExisting: "close"` (predeterminado) reemplaza la sesión activa. `onExisting: "keep"` mantiene en ejecución las sesiones existentes. Una sesión conservada no se convierte en la predeterminada cuando ya existe una, así que diríjete a ella por su nombre.
-   Pasa `session` (un nombre o un ID de sesión) a cualquier herramienta para dirigirla a esa sesión. Sin él, la herramienta actúa sobre la sesión predeterminada.
-   Los resultados de una llamada dirigida, o de cualquier llamada mientras haya más de una sesión activa, comienzan con `[session: <name> (<id8>)]`. Las sesiones sin nombre muestran `[session: <id8>]`.
-   Una herramienta que no se aplica a la plataforma de una sesión devuelve un error para esa sesión.
-   Los nombres solo duran mientras se ejecuta el proceso del servidor.

```js
start_session({ name: "shop", platform: "browser", browser: "chrome", navigationUrl: "https://example.com" })
start_session({ name: "admin", onExisting: "keep", platform: "browser", browser: "firefox" })
snapshot({ session: "admin" })
```

### Desconectar frente a cerrar {#detach-vs-close}

| Acción          | `detach: false` (Cerrar)              | `detach: true` (Desconectar)                      |
| --------------- | ------------------------------------- | ------------------------------------------------- |
| Navegador       | Cierra el navegador por completo      | Mantiene el navegador en ejecución, desconecta WebDriver |
| App móvil       | Finaliza la aplicación                | Mantiene la aplicación en ejecución en su estado actual |
| Caso de uso     | Empezar desde cero en la siguiente sesión | Conservar el estado, inspección manual        |

## Consideraciones de rendimiento {#performance-considerations}

### Automatización de navegador {#browser-automation}

-   **El modo headless** es más rápido, pero no renderiza los elementos visuales
-   **Los tamaños de ventana más pequeños** reducen el tiempo de captura de pantalla
-   **La detección de elementos** está optimizada con una única ejecución de script
-   **La optimización de capturas de pantalla** mantiene las imágenes por debajo de 1MB para un procesamiento eficiente

### Automatización móvil {#mobile-automation}

-   **El análisis del código fuente XML de la página** usa solo 2 llamadas HTTP (frente a más de 600 con las consultas de elementos tradicionales)
-   **Los selectores Accessibility ID** son los más rápidos y fiables
-   **Los selectores XPath** son los más lentos; úsalos solo como último recurso
-   **La paginación** (`limit` y `offset`) reduce el uso de tokens en pantallas con muchos elementos

### Consejos sobre el uso de tokens {#token-usage-tips}

| Ajuste                     | Impacto                                                          |
| -------------------------- | ---------------------------------------------------------------- |
| `inViewportOnly: true`     | Filtra los elementos fuera de pantalla, reduciendo el tamaño de la respuesta |
| `includeContainers: false` | Excluye los elementos de diseño (ViewGroup, etc.)                |
| `includeBounds: false`     | Omite los datos x/y/ancho/alto                                   |
| `limit` con paginación     | Procesa los elementos por lotes en lugar de todos a la vez       |

## Configuración del servidor Appium {#appium-server-setup}

Antes de usar la automatización móvil, asegúrate de que Appium esté configurado correctamente.

### Configuración básica {#basic-setup}

```sh
# Instalar Appium globalmente
npm install -g appium

# Instalar drivers
appium driver install xcuitest    # iOS
appium driver install uiautomator2  # Android

# Iniciar el servidor
appium
```

### Configuración personalizada del servidor {#custom-server-configuration}

```sh
# Iniciar con host y puerto personalizados
appium --address 0.0.0.0 --port 4724

# Iniciar con registro
appium --log-level debug

# Iniciar con una ruta base específica
appium --base-path /wd/hub
```

### Verificar la instalación {#verify-installation}

```sh
# Comprobar los drivers instalados
appium driver list --installed

# Comprobar la versión de Appium
appium --version

# Probar la conexión
curl http://localhost:4723/status
```

## Solución de problemas de configuración {#troubleshooting-configuration}

### El servidor MCP no se inicia {#mcp-server-not-starting}

1. Verifica que npm/npx esté instalado: `npm --version`
2. Intenta ejecutarlo manualmente: `npx @wdio/mcp`
3. Revisa los registros de tu harness en busca de errores

### Problemas de conexión con Appium {#appium-connection-issues}

1. Verifica que Appium se esté ejecutando: `curl http://localhost:4723/status`
2. Comprueba que `appiumConfig` en `start_session` coincida con la configuración del servidor Appium
3. Asegúrate de que el firewall permita conexiones en el puerto de Appium

### La sesión no se inicia {#session-wont-start}

1. **Navegador:** asegúrate de que el navegador de destino esté instalado
2. **iOS:** verifica que Xcode y los simuladores estén disponibles
3. **Android:** comprueba `ANDROID_HOME` y que el emulador se esté ejecutando
4. Revisa los registros del servidor Appium para obtener mensajes de error detallados

### Tiempos de espera de sesión {#session-timeouts}

Si las sesiones agotan el tiempo de espera durante la depuración:
1. Aumenta `newCommandTimeout` al iniciar la sesión
2. Usa `noReset: true` para conservar el estado entre sesiones
3. Usa `detach: true` al cerrar para mantener la aplicación en ejecución