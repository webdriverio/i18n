---
id: selectors
title: Selectores
description: "Elige selectores para localizar elementos en páginas web y aplicaciones móviles al automatizar con el servidor MCP de WebdriverIO."
---

El servidor MCP de WebdriverIO admite múltiples estrategias de selectores para localizar elementos en páginas web y aplicaciones móviles.

:::info

Para consultar la documentación completa sobre selectores, incluidas todas las estrategias de selectores de WebdriverIO, consulta la guía principal de [Selectores](/docs/selectors). Esta página se centra en los selectores más utilizados con el servidor MCP.

:::

## Selectores web {#web-selectors}

Para la automatización de navegadores, el servidor MCP admite todos los selectores estándar de WebdriverIO. Los más utilizados incluyen:

| Selector | Ejemplo                        | Descripción                  |
| -------- | ------------------------------ | ---------------------------- |
| CSS      | `#login-button`, `.submit-btn` | Selectores CSS estándar       |
| XPath    | `//button[@id='submit']`       | Expresiones XPath            |
| Texto    | `button=Submit`, `a*=Click`    | Selectores de texto de WebdriverIO   |
| ARIA     | `aria/Submit Button`           | Selectores por nombre accesible |
| Test ID  | `[data-testid="submit"]`       | Recomendado para pruebas      |

Para ver ejemplos detallados y buenas prácticas, consulta la documentación de [Selectores](/docs/selectors).

## Selectores móviles {#mobile-selectors}

Los selectores móviles funcionan tanto en plataformas iOS como Android a través de Appium.

### Accessibility ID (recomendado) {#accessibility-id-recommended}

Los Accessibility IDs son el **selector multiplataforma más fiable**. Funcionan tanto en iOS como en Android y se mantienen estables entre actualizaciones de la aplicación.

```text
# Sintaxis
~accessibilityId

# Ejemplos
~loginButton
~submitForm
~usernameField
```

:::tip Buena práctica
Prefiere siempre los Accessibility IDs cuando estén disponibles. Ofrecen:
- Compatibilidad multiplataforma (iOS + Android)
- Estabilidad frente a cambios en la interfaz
- Mejor mantenibilidad de las pruebas
- Mejor accesibilidad de tu aplicación
:::

### Selectores de Android {#android-selectors}

#### UiAutomator {#uiautomator}

Los selectores UiAutomator son potentes y rápidos en Android.

```text
# Por texto
android=new UiSelector().text("Login")

# Por texto parcial
android=new UiSelector().textContains("Log")

# Por Resource ID
android=new UiSelector().resourceId("com.example:id/login_button")

# Por nombre de clase
android=new UiSelector().className("android.widget.Button")

# Por descripción (accesibilidad)
android=new UiSelector().description("Login button")

# Condiciones combinadas
android=new UiSelector().className("android.widget.Button").text("Login")

# Contenedor desplazable
android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().text("Item"))
```

#### Resource ID {#resource-id}

Los Resource IDs proporcionan una identificación estable de elementos en Android.

```text
# Resource ID completo
id=com.example.app:id/login_button

# ID parcial (se infiere el paquete de la aplicación)
id=login_button
```

#### XPath (Android) {#xpath-android}

XPath funciona en Android, pero es más lento que UiAutomator.

```text
# Por clase y texto
//android.widget.Button[@text='Login']

# Por Resource ID
//android.widget.EditText[@resource-id='com.example:id/username']

# Por Content Description
//android.widget.ImageButton[@content-desc='Menu']

# Jerárquico
//android.widget.LinearLayout/android.widget.Button[1]
```

### Selectores de iOS {#ios-selectors}

#### Predicate String {#predicate-string}

Los Predicate Strings de iOS son rápidos y potentes para la automatización en iOS.

```text
# Por label
-ios predicate string:label == "Login"

# Por label parcial
-ios predicate string:label CONTAINS "Log"

# Por name
-ios predicate string:name == "loginButton"

# Por tipo
-ios predicate string:type == "XCUIElementTypeButton"

# Por value
-ios predicate string:value == "ON"

# Condiciones combinadas
-ios predicate string:type == "XCUIElementTypeButton" AND label == "Login"

# Visibilidad
-ios predicate string:label == "Login" AND visible == 1

# Sin distinguir mayúsculas y minúsculas
-ios predicate string:label ==[c] "login"
```

**Operadores de predicados:**

| Operador     | Descripción        |
| ------------ | ------------------ |
| `==`         | Igual a             |
| `!=`         | Distinto de         |
| `CONTAINS`   | Contiene la subcadena |
| `BEGINSWITH` | Empieza por        |
| `ENDSWITH`   | Termina en          |
| `LIKE`       | Coincidencia con comodines     |
| `MATCHES`    | Coincidencia con expresión regular        |
| `AND`        | AND lógico        |
| `OR`         | OR lógico         |

#### Class Chain {#class-chain}

Los Class Chains de iOS permiten localizar elementos de forma jerárquica con un buen rendimiento.

```text
# Hijo directo
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# Cualquier descendiente
-ios class chain:**/XCUIElementTypeButton

# Por índice
-ios class chain:**/XCUIElementTypeCell[3]

# Combinado con predicado
-ios class chain:**/XCUIElementTypeButton[`name == "submit" AND visible == 1`]

# Jerárquico
-ios class chain:**/XCUIElementTypeTable/XCUIElementTypeCell[`label == "Settings"`]

# Último elemento
-ios class chain:**/XCUIElementTypeButton[-1]
```

#### XPath (iOS) {#xpath-ios}

XPath funciona en iOS, pero es más lento que los Predicate Strings.

```text
# Por tipo y label
//XCUIElementTypeButton[@label='Login']

# Por name
//XCUIElementTypeTextField[@name='username']

# Por value
//XCUIElementTypeSwitch[@value='1']

# Jerárquico
//XCUIElementTypeTable/XCUIElementTypeCell[1]
```

## Estrategia de selectores multiplataforma {#cross-platform-selector-strategy}

Al escribir pruebas que deban funcionar tanto en iOS como en Android, utiliza este orden de prioridad:

### 1. Accessibility ID (la mejor opción) {#1-accessibility-id-best}

```text
# Funciona en ambas plataformas
~loginButton
```

### 2. Selectores específicos de plataforma con lógica condicional {#2-platform-specific-with-conditional-logic}

Cuando no haya Accessibility IDs disponibles, utiliza selectores específicos de cada plataforma:

**Android:**
```text
android=new UiSelector().text("Login")
```

**iOS:**
```text
-ios predicate string:label == "Login"
```

### 3. XPath (último recurso) {#3-xpath-last-resort}

XPath funciona en ambas plataformas, pero con distintos tipos de elementos:

**Android:**
```text
//android.widget.Button[@text='Login']
```

**iOS:**
```text
//XCUIElementTypeButton[@label='Login']
```

## Referencia de tipos de elementos {#element-types-reference}

### Tipos de elementos de Android {#android-element-types}

| Tipo                          | Descripción      |
| ----------------------------- | ---------------- |
| `android.widget.Button`       | Botón           |
| `android.widget.EditText`     | Campo de texto       |
| `android.widget.TextView`     | Etiqueta de texto       |
| `android.widget.ImageView`    | Imagen            |
| `android.widget.ImageButton`  | Botón de imagen     |
| `android.widget.CheckBox`     | Casilla de verificación         |
| `android.widget.RadioButton`  | Botón de opción     |
| `android.widget.Switch`       | Interruptor    |
| `android.widget.Spinner`      | Lista desplegable         |
| `android.widget.ListView`     | Vista de lista        |
| `android.widget.RecyclerView` | Vista recycler    |
| `android.widget.ScrollView`   | Contenedor desplazable |

### Tipos de elementos de iOS {#ios-element-types}

| Tipo                             | Descripción     |
| -------------------------------- | --------------- |
| `XCUIElementTypeButton`          | Botón          |
| `XCUIElementTypeTextField`       | Campo de texto      |
| `XCUIElementTypeSecureTextField` | Campo de contraseña  |
| `XCUIElementTypeStaticText`      | Etiqueta de texto      |
| `XCUIElementTypeImage`           | Imagen           |
| `XCUIElementTypeSwitch`          | Interruptor   |
| `XCUIElementTypeSlider`          | Control deslizante          |
| `XCUIElementTypePicker`          | Selector de rueda    |
| `XCUIElementTypeTable`           | Vista de tabla      |
| `XCUIElementTypeCell`            | Celda de tabla      |
| `XCUIElementTypeCollectionView`  | Vista de colección |
| `XCUIElementTypeScrollView`      | Vista desplazable     |

## Buenas prácticas {#best-practices}

### Qué hacer {#do}

- **Usa Accessibility IDs** para obtener selectores estables y multiplataforma
- **Añade atributos data-testid** a los elementos web para las pruebas
- **Usa Resource IDs** en Android cuando no haya Accessibility IDs disponibles
- **Prefiere los Predicate Strings** frente a XPath en iOS
- **Mantén los selectores simples** y específicos

### Qué no hacer {#dont}

- **Evita expresiones XPath largas**: son lentas y frágiles
- **No dependas de índices** en listas dinámicas
- **Evita los selectores basados en texto** en aplicaciones localizadas
- **No uses XPath absolutos** (que empiezan desde la raíz)

### Ejemplos de selectores buenos y malos {#examples-of-good-vs-bad-selectors}

```text
# Bueno - Accessibility ID estable
~loginButton

# Malo - XPath frágil con índices
//div[3]/form/button[2]

# Bueno - CSS específico con test ID
[data-testid="submit-button"]

# Malo - Clase que podría cambiar
.btn-primary-lg-v2

# Bueno - UiAutomator con Resource ID
android=new UiSelector().resourceId("com.app:id/submit")

# Malo - Texto que podría estar localizado
android=new UiSelector().text("Submit")
```

## Depuración de selectores {#debugging-selectors}

### Web (Chrome DevTools) {#web-chrome-devtools}

1. Abre Chrome DevTools (F12)
2. Usa el panel Elements para inspeccionar elementos
3. Haz clic derecho en un elemento → Copy → Copy selector
4. Prueba los selectores en la consola: `document.querySelector('your-selector')`

### Móvil (Appium Inspector) {#mobile-appium-inspector}

1. Inicia Appium Inspector
2. Conéctate a tu sesión en ejecución
3. Haz clic en los elementos para ver todos los atributos disponibles
4. Usa la función "Search for element" para probar selectores

### Uso de `get_elements` {#using-get_elements}

En sesiones de iOS, Android y Electron, la herramienta `get_elements` devuelve múltiples estrategias de selectores para cada elemento:

```text
Ask: "Get all visible elements on the screen"
```

Esto devuelve los elementos con selectores pregenerados que puedes usar directamente.

#### Opciones avanzadas {#advanced-options}

Para tener más control sobre el descubrimiento de elementos:

```text
# Obtener elementos con sus coordenadas para depurar el diseño
Get visible elements with includeBounds enabled

# Obtener los siguientes 20 elementos (paginación)
Get visible elements with limit 20 and offset 20

# Incluir contenedores de diseño para depuración
Get visible elements with includeContainers enabled
```

La respuesta está paginada: un objeto con los campos `total`, `showing`, `hasMore` y `elements`, codificado como TOON en lugar de JSON.

### Uso de `snapshot` (navegador) {#using-snapshot-browser}

En los navegadores, `get_elements` no aparece en la lista, así que utiliza `snapshot`. Devuelve la página como un árbol de accesibilidad con refs, como `button "Save" [ref=e3]`. Pasa una ref a `click_element`, `set_value` o `select_option`, o varias refs a `perform_actions`.

```text
# Elementos interactivos (por defecto)
Take a snapshot

# Solo las partes de la página que contienen "Save"
Take a snapshot with find "Save"

# Incluir texto además de los elementos interactivos
Take a snapshot with full enabled
```

### Uso de `get_accessibility_tree` (sesiones de Electron) {#using-get_accessibility_tree-electron-sessions}

`get_accessibility_tree` solo aparece en la lista para sesiones de Electron. Filtra por rol ARIA y pagina los resultados:

```text
# Obtener todos los nodos de accesibilidad con nombre
Get accessibility tree

# Filtrar solo botones y enlaces
Get accessibility tree filtered to button and link roles

# Obtener la siguiente página de resultados
Get accessibility tree with limit 50 and offset 50
```