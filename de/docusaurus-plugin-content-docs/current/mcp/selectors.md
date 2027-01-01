---
id: selectors
title: Selektoren
description: "Wähle Selektoren, um Elemente auf Webseiten und in mobilen Apps zu finden, wenn du mit dem WebdriverIO MCP-Server automatisierst."
---

Der WebdriverIO MCP-Server unterstützt mehrere Selektorstrategien, um Elemente auf Webseiten und in mobilen Apps zu finden.

:::info

Eine umfassende Dokumentation zu Selektoren, einschließlich aller WebdriverIO-Selektorstrategien, findest du im Hauptleitfaden [Selektoren](/docs/selectors). Diese Seite konzentriert sich auf Selektoren, die häufig mit dem MCP-Server verwendet werden.

:::

## Web-Selektoren

Für die Browserautomatisierung unterstützt der MCP-Server alle standardmäßigen WebdriverIO-Selektoren. Zu den am häufigsten verwendeten gehören:

| Selektor | Beispiel                       | Beschreibung                     |
| -------- | ------------------------------ | -------------------------------- |
| CSS      | `#login-button`, `.submit-btn` | Standard-CSS-Selektoren          |
| XPath    | `//button[@id='submit']`       | XPath-Ausdrücke                  |
| Text     | `button=Submit`, `a*=Click`    | WebdriverIO-Textselektoren       |
| ARIA     | `aria/Submit Button`           | Selektoren für barrierefreie Namen |
| Test ID  | `[data-testid="submit"]`       | Empfohlen für Tests              |

Ausführliche Beispiele und Best Practices findest du in der Dokumentation zu [Selektoren](/docs/selectors).

## Mobile Selektoren

Mobile Selektoren funktionieren über Appium sowohl auf iOS- als auch auf Android-Plattformen.

### Accessibility ID (empfohlen)

Accessibility IDs sind der **zuverlässigste plattformübergreifende Selektor**. Sie funktionieren sowohl auf iOS als auch auf Android und bleiben über App-Updates hinweg stabil.

```text
# Syntax
~accessibilityId

# Examples
~loginButton
~submitForm
~usernameField
```

:::tip Best Practice
Bevorzuge immer Accessibility IDs, wenn sie verfügbar sind. Sie bieten:
- Plattformübergreifende Kompatibilität (iOS + Android)
- Stabilität bei UI-Änderungen
- Bessere Wartbarkeit der Tests
- Verbesserte Barrierefreiheit deiner App
:::

### Android-Selektoren

#### UiAutomator

UiAutomator-Selektoren sind leistungsstark und schnell für Android.

```text
# Nach Text
android=new UiSelector().text("Login")

# Nach Teiltext
android=new UiSelector().textContains("Log")

# Nach Resource ID
android=new UiSelector().resourceId("com.example:id/login_button")

# Nach Klassenname
android=new UiSelector().className("android.widget.Button")

# Nach Beschreibung (Barrierefreiheit)
android=new UiSelector().description("Login button")

# Kombinierte Bedingungen
android=new UiSelector().className("android.widget.Button").text("Login")

# Scrollbarer Container
android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().text("Item"))
```

#### Resource ID

Resource IDs ermöglichen eine stabile Identifizierung von Elementen auf Android.

```text
# Vollständige Resource ID
id=com.example.app:id/login_button

# Teil-ID (App-Paket wird abgeleitet)
id=login_button
```

#### XPath (Android)

XPath funktioniert auf Android, ist aber langsamer als UiAutomator.

```text
# Nach Klasse und Text
//android.widget.Button[@text='Login']

# Nach Resource ID
//android.widget.EditText[@resource-id='com.example:id/username']

# Nach Content Description
//android.widget.ImageButton[@content-desc='Menu']

# Hierarchisch
//android.widget.LinearLayout/android.widget.Button[1]
```

### iOS-Selektoren

#### Predicate String

iOS Predicate Strings sind schnell und leistungsstark für die iOS-Automatisierung.

```text
# Nach Label
-ios predicate string:label == "Login"

# Nach Teil-Label
-ios predicate string:label CONTAINS "Log"

# Nach Name
-ios predicate string:name == "loginButton"

# Nach Typ
-ios predicate string:type == "XCUIElementTypeButton"

# Nach Wert
-ios predicate string:value == "ON"

# Kombinierte Bedingungen
-ios predicate string:type == "XCUIElementTypeButton" AND label == "Login"

# Sichtbarkeit
-ios predicate string:label == "Login" AND visible == 1

# Groß-/Kleinschreibung ignorieren
-ios predicate string:label ==[c] "login"
```

**Predicate-Operatoren:**

| Operator     | Beschreibung              |
| ------------ | ------------------------- |
| `==`         | Gleich                    |
| `!=`         | Ungleich                  |
| `CONTAINS`   | Enthält Teilzeichenkette  |
| `BEGINSWITH` | Beginnt mit               |
| `ENDSWITH`   | Endet mit                 |
| `LIKE`       | Platzhalter-Übereinstimmung |
| `MATCHES`    | Regex-Übereinstimmung     |
| `AND`        | Logisches UND             |
| `OR`         | Logisches ODER            |

#### Class Chain

iOS Class Chains ermöglichen eine hierarchische Elementsuche mit guter Performance.

```text
# Direktes Kind
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# Beliebiger Nachfahre
-ios class chain:**/XCUIElementTypeButton

# Nach Index
-ios class chain:**/XCUIElementTypeCell[3]

# Kombiniert mit Predicate
-ios class chain:**/XCUIElementTypeButton[`name == "submit" AND visible == 1`]

# Hierarchisch
-ios class chain:**/XCUIElementTypeTable/XCUIElementTypeCell[`label == "Settings"`]

# Letztes Element
-ios class chain:**/XCUIElementTypeButton[-1]
```

#### XPath (iOS)

XPath funktioniert auf iOS, ist aber langsamer als Predicate Strings.

```text
# Nach Typ und Label
//XCUIElementTypeButton[@label='Login']

# Nach Name
//XCUIElementTypeTextField[@name='username']

# Nach Wert
//XCUIElementTypeSwitch[@value='1']

# Hierarchisch
//XCUIElementTypeTable/XCUIElementTypeCell[1]
```

## Plattformübergreifende Selektorstrategie

Wenn du Tests schreibst, die sowohl auf iOS als auch auf Android funktionieren müssen, verwende diese Prioritätsreihenfolge:

### 1. Accessibility ID (am besten)

```text
# Funktioniert auf beiden Plattformen
~loginButton
```

### 2. Plattformspezifisch mit bedingter Logik

Wenn keine Accessibility IDs verfügbar sind, verwende plattformspezifische Selektoren:

**Android:**
```text
android=new UiSelector().text("Login")
```

**iOS:**
```text
-ios predicate string:label == "Login"
```

### 3. XPath (letzter Ausweg)

XPath funktioniert auf beiden Plattformen, jedoch mit unterschiedlichen Elementtypen:

**Android:**
```text
//android.widget.Button[@text='Login']
```

**iOS:**
```text
//XCUIElementTypeButton[@label='Login']
```

## Referenz der Elementtypen

### Android-Elementtypen

| Typ                           | Beschreibung       |
| ----------------------------- | ------------------ |
| `android.widget.Button`       | Button             |
| `android.widget.EditText`     | Texteingabe        |
| `android.widget.TextView`     | Textlabel          |
| `android.widget.ImageView`    | Bild               |
| `android.widget.ImageButton`  | Bild-Button        |
| `android.widget.CheckBox`     | Checkbox           |
| `android.widget.RadioButton`  | Radio-Button       |
| `android.widget.Switch`       | Umschalter         |
| `android.widget.Spinner`      | Dropdown           |
| `android.widget.ListView`     | Listenansicht      |
| `android.widget.RecyclerView` | Recycler View      |
| `android.widget.ScrollView`   | Scroll-Container   |

### iOS-Elementtypen

| Typ                              | Beschreibung       |
| -------------------------------- | ------------------ |
| `XCUIElementTypeButton`          | Button             |
| `XCUIElementTypeTextField`       | Texteingabe        |
| `XCUIElementTypeSecureTextField` | Passworteingabe    |
| `XCUIElementTypeStaticText`      | Textlabel          |
| `XCUIElementTypeImage`           | Bild               |
| `XCUIElementTypeSwitch`          | Umschalter         |
| `XCUIElementTypeSlider`          | Schieberegler      |
| `XCUIElementTypePicker`          | Auswahlrad         |
| `XCUIElementTypeTable`           | Tabellenansicht    |
| `XCUIElementTypeCell`            | Tabellenzelle      |
| `XCUIElementTypeCollectionView`  | Collection View    |
| `XCUIElementTypeScrollView`      | Scroll View        |

## Best Practices

### Empfohlen

- **Verwende Accessibility IDs** für stabile, plattformübergreifende Selektoren
- **Füge data-testid-Attribute** zu Webelementen für Tests hinzu
- **Verwende Resource IDs** auf Android, wenn keine Accessibility IDs verfügbar sind
- **Bevorzuge Predicate Strings** gegenüber XPath auf iOS
- **Halte Selektoren einfach** und spezifisch

### Nicht empfohlen

- **Vermeide lange XPath-Ausdrücke** – sie sind langsam und fehleranfällig
- **Verlasse dich nicht auf Indizes** bei dynamischen Listen
- **Vermeide textbasierte Selektoren** bei lokalisierten Apps
- **Verwende kein absolutes XPath** (beginnend beim Root)

### Beispiele für gute und schlechte Selektoren

```text
# Gut - Stabile Accessibility ID
~loginButton

# Schlecht - Fehleranfälliges XPath mit Indizes
//div[3]/form/button[2]

# Gut - Spezifisches CSS mit Test-ID
[data-testid="submit-button"]

# Schlecht - Klasse, die sich ändern könnte
.btn-primary-lg-v2

# Gut - UiAutomator mit Resource ID
android=new UiSelector().resourceId("com.app:id/submit")

# Schlecht - Text, der lokalisiert werden könnte
android=new UiSelector().text("Submit")
```

## Debugging von Selektoren

### Web (Chrome DevTools)

1. Öffne die Chrome DevTools (F12)
2. Verwende das Elements-Panel, um Elemente zu untersuchen
3. Rechtsklick auf ein Element → Copy → Copy selector
4. Teste Selektoren in der Konsole: `document.querySelector('your-selector')`

### Mobil (Appium Inspector)

1. Starte den Appium Inspector
2. Verbinde dich mit deiner laufenden Session
3. Klicke auf Elemente, um alle verfügbaren Attribute zu sehen
4. Verwende die Funktion „Search for element“, um Selektoren zu testen

### Verwendung von `get_elements`

In iOS-, Android- und Electron-Sessions gibt das Tool `get_elements` für jedes Element mehrere Selektorstrategien zurück:

```text
Ask: "Get all visible elements on the screen"
```

Dies liefert Elemente mit vorgenerierten Selektoren, die du direkt verwenden kannst.

#### Erweiterte Optionen

Für mehr Kontrolle bei der Elementsuche:

```text
# Elemente mit ihren Koordinaten für das Layout-Debugging abrufen
Get visible elements with includeBounds enabled

# Die nächsten 20 Elemente abrufen (Paginierung)
Get visible elements with limit 20 and offset 20

# Layout-Container für das Debugging einbeziehen
Get visible elements with includeContainers enabled
```

Die Antwort ist paginiert: ein Objekt mit den Feldern `total`, `showing`, `hasMore` und `elements`, kodiert als TOON statt als JSON.

### Verwendung von `snapshot` (Browser)

In Browsern wird `get_elements` nicht aufgeführt, daher verwendest du `snapshot`. Es gibt die Seite als Barrierefreiheitsbaum mit Refs zurück, wie z. B. `button "Save" [ref=e3]`. Übergib eine Ref an `click_element`, `set_value` oder `select_option` oder mehrere Refs an `perform_actions`.

```text
# Interaktive Elemente (Standard)
Take a snapshot

# Nur die Teile der Seite, die "Save" enthalten
Take a snapshot with find "Save"

# Text sowie interaktive Elemente einbeziehen
Take a snapshot with full enabled
```

### Verwendung von `get_accessibility_tree` (Electron-Sessions)

`get_accessibility_tree` wird nur für Electron-Sessions aufgeführt. Es filtert nach ARIA-Rolle und unterstützt Paginierung:

```text
# Alle benannten Barrierefreiheitsknoten abrufen
Get accessibility tree

# Nur nach Buttons und Links filtern
Get accessibility tree filtered to button and link roles

# Nächste Ergebnisseite abrufen
Get accessibility tree with limit 50 and offset 50
```