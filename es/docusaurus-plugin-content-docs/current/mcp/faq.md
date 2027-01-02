---
id: faq
title: Preguntas frecuentes
description: "Encuentra respuestas a preguntas comunes sobre la instalación, el uso y la resolución de problemas del servidor MCP de WebdriverIO para la automatización de navegadores y dispositivos móviles."
---

Preguntas frecuentes sobre WebdriverIO MCP.

## General {#general}

### ¿Qué es MCP? {#what-is-mcp}

MCP (Model Context Protocol) es un protocolo abierto que permite a asistentes de IA como Claude interactuar con herramientas y servicios externos. WebdriverIO MCP implementa este protocolo para proporcionar capacidades de automatización de navegadores y dispositivos móviles a Claude Desktop y Claude Code.

### ¿Qué puedo automatizar con WebdriverIO MCP? {#what-can-i-automate-with-webdriverio-mcp}

Puedes automatizar:
-   **Navegadores de escritorio** (Chrome, Firefox, Edge, Safari): navegación, clics, escritura, capturas de pantalla
-   **Aplicaciones iOS**: en simuladores o dispositivos reales
-   **Aplicaciones Android**: en emuladores o dispositivos reales
-   **Aplicaciones híbridas**: cambiando entre contextos nativos y web
-   **Dispositivos en la nube**: mediante las nubes de dispositivos de BrowserStack, Sauce Labs, TestMu, TestingBot y Digital.ai

### ¿Necesito escribir código? {#do-i-need-to-write-code}

¡No! Esa es la principal ventaja de MCP. Puedes describir lo que quieres hacer en lenguaje natural y Claude utilizará las herramientas adecuadas para realizar la tarea.

**Ejemplos de prompts:**
-   "Abre Chrome y navega a webdriver.io"
-   "Haz clic en el botón Get Started"
-   "Toma una captura de pantalla de la página actual"
-   "Inicia mi aplicación iOS e inicia sesión como usuario de prueba"

## Instalación y configuración {#installation--setup}

### ¿Cómo instalo WebdriverIO MCP? {#how-do-i-install-webdriverio-mcp}

No necesitas instalarlo por separado. El servidor MCP se ejecuta automáticamente mediante npx cuando lo configuras en tu entorno. Añade esto a tu configuración:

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

### ¿Dónde está el archivo de configuración de Claude Desktop? {#where-is-the-claude-desktop-config-file}

-   **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
-   **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

### ¿Necesito Appium para la automatización de navegadores? {#do-i-need-appium-for-browser-automation}

No. La automatización de navegadores solo requiere que el navegador de destino esté instalado. WebdriverIO gestiona los drivers automáticamente.

### ¿Necesito Appium para la automatización móvil? {#do-i-need-appium-for-mobile-automation}

Sí. La automatización móvil requiere:
1. Un servidor Appium en ejecución (`npm install -g appium && appium`)
2. Drivers de plataforma instalados (`appium driver install xcuitest` para iOS, `appium driver install uiautomator2` para Android)
3. Las herramientas de desarrollo adecuadas (Xcode para iOS, Android SDK para Android)

## Automatización de navegadores {#browser-automation}

### ¿Qué navegadores son compatibles? {#which-browsers-are-supported}

Chrome, Firefox, Edge y Safari son compatibles. Usa el parámetro `browser` en `start_session`:

```text
"Start a Firefox session"
"Start Chrome in headless mode"
```

### ¿Puedo ejecutar el navegador en modo headless? {#can-i-run-the-browser-in-headless-mode}

Sí. El modo headless es el predeterminado (`headless: true`). Pídele a Claude que lo ejecute en modo con interfaz si quieres ver el navegador:

"Inicia Chrome en modo con interfaz (no headless)"

### ¿Puedo establecer el tamaño de la ventana del navegador? {#can-i-set-the-browser-window-size}

Sí. Puedes especificar las dimensiones al iniciar el navegador:

"Inicia Chrome con un tamaño de ventana de 1920x1080"

Dimensiones admitidas: de 400 a 3840 píxeles de ancho y de 400 a 2160 píxeles de alto. El valor predeterminado es 1280×800.

### ¿Puedo iniciar el navegador y navegar en un solo paso? {#can-i-start-the-browser-and-navigate-in-one-step}

¡Sí! Usa el parámetro `navigationUrl`:

"Inicia Chrome y navega a https://webdriver.io"

Esto es más eficiente que iniciar el navegador y luego navegar por separado.

### ¿Cómo tomo capturas de pantalla? {#how-do-i-take-screenshots}

Simplemente pídelo:

"Toma una captura de pantalla de la página actual"

Las capturas de pantalla se optimizan automáticamente:
- Escaladas a una dimensión máxima de 2000px
- Comprimidas a un tamaño máximo de archivo de 1MB
- Formato: PNG o JPEG (seleccionado automáticamente para una calidad óptima)

### ¿Puedo interactuar con iframes? {#can-i-interact-with-iframes}

Sí. Usa la herramienta `switch_frame` para cambiar a un iframe mediante un selector CSS o XPath. Las herramientas posteriores actúan dentro del frame seleccionado hasta que vuelvas a cambiar. Omite el selector para volver al frame de nivel superior. Los iframes deben ser del mismo origen que la página principal.

### ¿Puedo ejecutar JavaScript personalizado? {#can-i-execute-custom-javascript}

¡Sí! Usa la herramienta `execute_script`:

"Ejecuta un script para obtener el título de la página"
"Ejecuta el script: return document.querySelectorAll('button').length"

### ¿Puedo conectarme a una sesión de Chrome existente? {#can-i-attach-to-an-existing-chrome-session}

Sí. Usa primero `launch_chrome` (abre Chrome con depuración remota) y luego `start_session` con `attach: true`.

"Lanza Chrome con depuración remota y luego conéctate a él"

### ¿Puedo trabajar con varias pestañas? {#can-i-work-with-multiple-tabs}

Sí. Usa `get_tabs` para listar las pestañas abiertas y `switch_tab` para enfocar una específica:

"Obtén todas las pestañas abiertas"
"Cambia a la pestaña con índice 1"

## Automatización móvil {#mobile-automation}

### ¿Cómo inicio una sesión de iOS o Android? {#how-do-i-start-an-ios-or-android-session}

Usa `start_session` con la plataforma adecuada:

"Inicia mi aplicación iOS ubicada en /path/to/MyApp.app en el simulador de iPhone 15"

"Inicia mi aplicación Android en /path/to/app.apk en el emulador Pixel 7"

O para una aplicación ya instalada:

"Inicia la aplicación con noReset habilitado en el simulador de iPhone 15"

### ¿Puedo probar en dispositivos reales? {#can-i-test-on-real-devices}

¡Sí! Para dispositivos reales, necesitarás el UDID del dispositivo:

-   **iOS:** Conecta el dispositivo, abre Finder, haz clic en el dispositivo y haz clic en el número de serie para mostrar el UDID
-   **Android:** Ejecuta `adb devices` en la terminal

Luego pide:

"Inicia mi aplicación iOS en el dispositivo real con UDID abc123..."

### ¿Cómo manejo los diálogos de permisos? {#how-do-i-handle-permission-dialogs}

De forma predeterminada, los permisos se conceden automáticamente (`autoGrantPermissions: true`). Si necesitas probar flujos de permisos, puedes desactivar esto:

"Inicia mi aplicación sin conceder permisos automáticamente"

### ¿Qué gestos son compatibles? {#what-gestures-are-supported}

-   **Tocar:** Toca elementos o coordenadas (`tap_element`)
-   **Deslizar:** Desliza hacia arriba, abajo, izquierda o derecha (`swipe`)
-   **Arrastrar y soltar:** Arrastra de un elemento a otro o a coordenadas (`drag_and_drop`)

`long_press` no es una herramienta. Ejecuta el comando `mobile:` de pulsación larga de Appium mediante `execute_script`.

### ¿Cómo me desplazo en aplicaciones móviles? {#how-do-i-scroll-in-mobile-apps}

Usa gestos de deslizamiento:

"Desliza hacia arriba para desplazarte hacia abajo"
"Desliza hacia abajo para desplazarte hacia arriba"

### ¿Puedo rotar el dispositivo? {#can-i-rotate-the-device}

Sí:

"Rota el dispositivo a horizontal"
"Rota el dispositivo a vertical"

### ¿Cómo manejo las aplicaciones híbridas? {#how-do-i-handle-hybrid-apps}

Para aplicaciones con webviews, puedes cambiar de contexto:

"Obtén los contextos disponibles"
"Cambia al contexto webview"
"Vuelve al contexto nativo"

### ¿Puedo ejecutar comandos móviles de Appium? {#can-i-execute-appium-mobile-commands}

¡Sí! Usa la herramienta `execute_script`:

```text
Execute script "mobile: pressKey" with args [{ keycode: 4 }]  // Pulsa ATRÁS en Android
Execute script "mobile: activateApp" with args [{ bundleId: "com.example.app" }]
Execute script "mobile: terminateApp" with args [{ bundleId: "com.example.app" }]
```

## Selección de elementos {#element-selection}

### ¿Cómo sabe el asistente de IA con qué elemento interactuar? {#how-does-the-ai-assistant-know-which-element-to-interact-with}

Utiliza el recurso `wdio://session/current/elements` o, en móvil y Electron, la herramienta `get_elements` para identificar los elementos interactivos de la página/pantalla. Cada elemento incluye selectores listos para usar. En navegadores, `snapshot` ofrece la misma vista como un árbol de accesibilidad con referencias.

### ¿Qué pasa si hay demasiados elementos en la página? {#what-if-there-are-too-many-elements-on-the-page}

Usa la paginación para gestionar listas grandes de elementos:

"Obtén los primeros 20 elementos"
"Obtén elementos con offset 20 y limit 20"

La respuesta incluye `total`, `showing` y `hasMore` para ayudarte a navegar por los elementos.

### ¿Qué pasa si Claude hace clic en el elemento equivocado? {#what-if-claude-clicks-the-wrong-element}

Puedes ser más específico:

-   Proporciona el texto exacto: "Haz clic en el botón que dice 'Submit Order'"
-   Proporciona un selector: "Haz clic en el elemento con el selector #submit-btn"
-   Proporciona un ID de accesibilidad: "Haz clic en el elemento con el ID de accesibilidad loginButton"

### ¿Cuál es la mejor estrategia de selectores para móvil? {#whats-the-best-selector-strategy-for-mobile}

1. **Accessibility ID** (la mejor) - `~loginButton`
2. **Resource ID** (Android) - `id=login_button`
3. **Predicate String** (iOS) - `-ios predicate string:label == "Login"`
4. **XPath** (último recurso) - más lento, pero funciona en todas partes

### ¿Qué es el árbol de accesibilidad y cuándo debo usarlo? {#what-is-the-accessibility-tree-and-when-should-i-use-it}

El árbol de accesibilidad proporciona información semántica sobre los elementos de la página (roles, nombres, estados). En navegadores, `snapshot` lo devuelve con referencias. Úsalo cuando:
- Necesites encontrar elementos por texto o por rol de accesibilidad (button, link, textbox, etc.)
- Necesites información semántica detallada sobre los elementos

`get_accessibility_tree` solo está disponible para sesiones de Electron. Úsalo allí para filtrar por rol:

"Obtén el árbol de accesibilidad filtrado a los roles button y link"

## Gestión de sesiones {#session-management}

### ¿Puedo tener varias sesiones a la vez? {#can-i-have-multiple-sessions-at-once}

Sí. Asigna un `name` a cada sesión e inicia las sesiones adicionales con `onExisting: "keep"` para que la sesión predeterminada siga ejecutándose. Dirígete a una sesión con `session: "<name>"` en cualquier herramienta. Los resultados de una sesión con nombre comienzan con `[session: <name> (<id8>)]` cuando la seleccionas o cuando hay más de una sesión activa.

"Inicia una sesión de Firefox llamada admin y mantén en ejecución la sesión de Chrome"

### ¿Qué pasa cuando cierro una sesión? {#what-happens-when-i-close-a-session}

Depende del tipo de sesión y de la configuración:

-   **Navegador:** El navegador se cierra por completo
-   **Móvil con `noReset: false`:** La aplicación se termina
-   **Móvil con `noReset: true` o sin `appPath`:** La aplicación permanece abierta (la sesión se desconecta automáticamente)

### ¿Puedo conservar el estado de la aplicación entre sesiones? {#can-i-preserve-app-state-between-sessions}

¡Sí! Usa la opción `noReset`:

"Inicia mi aplicación con noReset habilitado"

Esto conserva el estado de inicio de sesión, las preferencias y otros datos de la aplicación.

### ¿Cuál es la diferencia entre cerrar y desconectar? {#whats-the-difference-between-close-and-detach}

-   **Cerrar:** Termina el navegador/aplicación por completo
-   **Desconectar:** Desconecta la automatización pero mantiene el navegador/aplicación en ejecución

Desconectar es útil cuando quieres inspeccionar manualmente el estado después de la automatización.

### Mi sesión sigue agotando el tiempo de espera durante la depuración {#my-session-keeps-timing-out-during-debugging}

Aumenta el tiempo de espera de los comandos:

"Inicia mi aplicación con un newCommandTimeout de 300 segundos"

El valor predeterminado es de 300 segundos. Para sesiones de depuración muy largas, prueba con 600 segundos.

## Solución de problemas {#troubleshooting}

### Error "Session not found" {#session-not-found-error}

Esto significa que no existe ninguna sesión activa. Inicia primero una sesión de navegador o de aplicación:

"Inicia Chrome y navega a google.com"

### Error "Element not found" {#element-not-found-error}

Es posible que el elemento no sea visible o que tenga un selector diferente. Prueba lo siguiente:

1. Pedirle a Claude que obtenga primero todos los elementos visibles
2. Proporcionar un selector más específico
3. Esperar a que la página/aplicación se cargue por completo
4. Buscar elementos fuera de la pantalla: en móvil o Electron, usa `get_elements` con `inViewportOnly: false`. En navegadores, `snapshot` no está limitado al viewport a menos que pases `viewport: true`.

### El navegador no se inicia {#browser-wont-start}

1. Asegúrate de que el navegador de destino esté instalado
2. Comprueba si otro proceso está usando el puerto de depuración (9222)
3. Prueba el modo headless

### Error de conexión con Appium {#appium-connection-failed}

Este es el problema más común al iniciar la automatización móvil.

1. **Verifica que Appium esté en ejecución**: `curl http://localhost:4723/status`
2. Inicia Appium si es necesario: `appium`
3. Comprueba que tu conexión de Appium coincida con el servidor (usa `appiumConfig` en `start_session`)
4. Asegúrate de que los drivers estén instalados: `appium driver list --installed`

:::tip
El servidor MCP requiere que Appium esté en ejecución antes de iniciar sesiones móviles. Asegúrate de iniciar Appium primero:
```sh
appium
```
Las versiones futuras podrían incluir la gestión automática del servicio de Appium.
:::

### El simulador de iOS no se inicia {#ios-simulator-wont-start}

1. Asegúrate de que Xcode esté instalado: `xcode-select --install`
2. Lista los simuladores disponibles: `xcrun simctl list devices`
3. Busca errores específicos del simulador en Console.app

### El emulador de Android no se inicia {#android-emulator-wont-start}

1. Configura `ANDROID_HOME`: `export ANDROID_HOME=$HOME/Library/Android/sdk`
2. Comprueba los emuladores: `emulator -list-avds`
3. Inicia el emulador manualmente: `emulator -avd <avd-name>`
4. Verifica que el dispositivo esté conectado: `adb devices`

### Las capturas de pantalla no funcionan {#screenshots-arent-working}

1. En móvil, asegúrate de que la sesión esté activa
2. En navegador, prueba con otra página (algunas páginas bloquean las capturas de pantalla)
3. Revisa los registros de Claude Desktop en busca de errores

Las capturas de pantalla se comprimen automáticamente a un máximo de 1MB, por lo que las capturas grandes funcionarán, aunque pueden tener menor calidad.

## Rendimiento {#performance}

### ¿Por qué la automatización móvil es lenta? {#why-is-mobile-automation-slow}

La automatización móvil implica:
1. Comunicación de red con el servidor Appium
2. Comunicación de Appium con el dispositivo/simulador
3. Renderizado y respuesta del dispositivo

Consejos para una automatización más rápida:
-   Usa emuladores/simuladores en lugar de dispositivos reales durante el desarrollo
-   Usa accessibility IDs en lugar de XPath
-   Habilita `inViewportOnly: true` para la detección de elementos
-   Usa la paginación (`limit`) para reducir el uso de tokens

### ¿Cómo puedo acelerar la detección de elementos? {#how-can-i-speed-up-element-detection}

El servidor MCP ya optimiza la detección de elementos mediante el análisis del código fuente XML de la página (2 llamadas HTTP frente a más de 600 con las consultas de elementos tradicionales). Consejos adicionales:

-   Establece `inViewportOnly: true` para filtrar los elementos fuera de la pantalla
-   Establece `includeContainers: false` (predeterminado)
-   Usa `limit` y `offset` para paginar en pantallas grandes
-   Usa selectores específicos en lugar de buscar todos los elementos

### Las capturas de pantalla son lentas o fallan {#screenshots-are-slow-or-failing}

Las capturas de pantalla se optimizan automáticamente:
- Se redimensionan si superan los 2000px
- Se comprimen para mantenerse por debajo de 1MB
- Se convierten a JPEG si el PNG es demasiado grande

Esta optimización reduce el tiempo de procesamiento y garantiza que Claude pueda manejar la imagen.

## Limitaciones {#limitations}

### ¿Cuáles son las limitaciones actuales? {#what-are-the-current-limitations}

-   **Nombres de sesión:** Las sesiones con nombre solo existen mientras el proceso del servidor está en ejecución
-   **Compatibilidad con iframes:** Los iframes del mismo origen son compatibles mediante `switch_frame`; los iframes de origen cruzado no son accesibles debido a las restricciones de seguridad del navegador
-   **Carga de archivos:** No es compatible directamente mediante herramientas
-   **Audio/Vídeo:** No se puede interactuar con la reproducción multimedia
-   **Extensiones del navegador:** No son compatibles

### ¿Puedo usar esto para pruebas en producción? {#can-i-use-this-for-production-testing}

WebdriverIO MCP está diseñado para la automatización interactiva asistida por IA. Para pruebas de CI/CD en producción, considera usar el test runner tradicional de WebdriverIO con control programático completo.

## Seguridad {#security}

### ¿Están seguros mis datos? {#is-my-data-secure}

El servidor MCP se ejecuta localmente en tu máquina. Toda la automatización se realiza a través de conexiones locales del navegador/Appium. No se envía ningún dato a servidores externos más allá de los sitios a los que navegues explícitamente.

Al usar el modo de transporte HTTP (`--http`), el servidor acepta de forma predeterminada solo conexiones desde `localhost`; usa `--allowedHosts` y `--allowedOrigins` para controlar el acceso. Consulta [Transport](./transport) para más detalles.

### ¿Puede Claude acceder a mis contraseñas? {#can-claude-access-my-passwords}

Claude puede ver el contenido de la página e interactuar con los elementos, pero:
-   Las contraseñas en los campos `<input type="password">` están enmascaradas
-   Deberías evitar automatizar credenciales sensibles
-   Usa cuentas de prueba para la automatización

## Contribuir {#contributing}

### ¿Cómo puedo contribuir? {#how-can-i-contribute}

Visita el [repositorio de GitHub](https://github.com/webdriverio/mcp) para:
-   Informar de errores
-   Solicitar funcionalidades
-   Enviar pull requests

### ¿Dónde puedo obtener ayuda? {#where-can-i-get-help}

-   [Discord de WebdriverIO](https://discord.webdriver.io/)
-   [GitHub Issues](https://github.com/webdriverio/mcp/issues)
-   [Documentación de WebdriverIO](https://webdriver.io/)