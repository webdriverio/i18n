---
id: selectors
title: Selektory
description: "Wybierz selektory do lokalizowania elementów na stronach internetowych i w aplikacjach mobilnych podczas automatyzacji z serwerem WebdriverIO MCP."
---

Serwer WebdriverIO MCP obsługuje wiele strategii selektorów do lokalizowania elementów na stronach internetowych i w aplikacjach mobilnych.

:::info

Pełną dokumentację selektorów, obejmującą wszystkie strategie selektorów WebdriverIO, znajdziesz w głównym przewodniku [Selektory](/docs/selectors). Ta strona koncentruje się na selektorach najczęściej używanych z serwerem MCP.

:::

## Selektory webowe {#web-selectors}

W automatyzacji przeglądarki serwer MCP obsługuje wszystkie standardowe selektory WebdriverIO. Najczęściej używane to:

| Selektor | Przykład                       | Opis                              |
| -------- | ------------------------------ | --------------------------------- |
| CSS      | `#login-button`, `.submit-btn` | Standardowe selektory CSS         |
| XPath    | `//button[@id='submit']`       | Wyrażenia XPath                   |
| Text     | `button=Submit`, `a*=Click`    | Selektory tekstowe WebdriverIO    |
| ARIA     | `aria/Submit Button`           | Selektory nazw dostępności        |
| Test ID  | `[data-testid="submit"]`       | Zalecane do testowania            |

Szczegółowe przykłady i dobre praktyki znajdziesz w dokumentacji [Selektory](/docs/selectors).

## Selektory mobilne {#mobile-selectors}

Selektory mobilne działają zarówno na platformie iOS, jak i Android za pośrednictwem Appium.

### Accessibility ID (zalecane) {#accessibility-id-recommended}

Accessibility ID to **najbardziej niezawodny selektor wieloplatformowy**. Działają zarówno na iOS, jak i na Androidzie oraz pozostają stabilne między aktualizacjami aplikacji.

```text
# Składnia
~accessibilityId

# Przykłady
~loginButton
~submitForm
~usernameField
```

:::tip Dobra praktyka
Zawsze preferuj accessibility ID, gdy są dostępne. Zapewniają one:
- Kompatybilność wieloplatformową (iOS + Android)
- Stabilność przy zmianach interfejsu
- Łatwiejsze utrzymanie testów
- Lepszą dostępność Twojej aplikacji
:::

### Selektory Android {#android-selectors}

#### UiAutomator {#uiautomator}

Selektory UiAutomator są wydajne i szybkie na Androidzie.

```text
# Po tekście
android=new UiSelector().text("Login")

# Po fragmencie tekstu
android=new UiSelector().textContains("Log")

# Po Resource ID
android=new UiSelector().resourceId("com.example:id/login_button")

# Po nazwie klasy
android=new UiSelector().className("android.widget.Button")

# Po opisie (dostępność)
android=new UiSelector().description("Login button")

# Połączone warunki
android=new UiSelector().className("android.widget.Button").text("Login")

# Przewijalny kontener
android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().text("Item"))
```

#### Resource ID {#resource-id}

Resource ID zapewniają stabilną identyfikację elementów na Androidzie.

```text
# Pełny Resource ID
id=com.example.app:id/login_button

# Częściowy ID (pakiet aplikacji ustalany automatycznie)
id=login_button
```

#### XPath (Android) {#xpath-android}

XPath działa na Androidzie, ale jest wolniejszy niż UiAutomator.

```text
# Po klasie i tekście
//android.widget.Button[@text='Login']

# Po Resource ID
//android.widget.EditText[@resource-id='com.example:id/username']

# Po Content Description
//android.widget.ImageButton[@content-desc='Menu']

# Hierarchicznie
//android.widget.LinearLayout/android.widget.Button[1]
```

### Selektory iOS {#ios-selectors}

#### Predicate String {#predicate-string}

iOS Predicate Strings są szybkie i wydajne w automatyzacji iOS.

```text
# Po etykiecie
-ios predicate string:label == "Login"

# Po fragmencie etykiety
-ios predicate string:label CONTAINS "Log"

# Po nazwie
-ios predicate string:name == "loginButton"

# Po typie
-ios predicate string:type == "XCUIElementTypeButton"

# Po wartości
-ios predicate string:value == "ON"

# Połączone warunki
-ios predicate string:type == "XCUIElementTypeButton" AND label == "Login"

# Widoczność
-ios predicate string:label == "Login" AND visible == 1

# Bez rozróżniania wielkości liter
-ios predicate string:label ==[c] "login"
```

**Operatory predykatów:**

| Operator     | Opis                          |
| ------------ | ----------------------------- |
| `==`         | Równa się                     |
| `!=`         | Nie równa się                 |
| `CONTAINS`   | Zawiera podciąg               |
| `BEGINSWITH` | Zaczyna się od                |
| `ENDSWITH`   | Kończy się na                 |
| `LIKE`       | Dopasowanie z symbolami wieloznacznymi |
| `MATCHES`    | Dopasowanie wyrażenia regularnego |
| `AND`        | Logiczne AND                  |
| `OR`         | Logiczne OR                   |

#### Class Chain {#class-chain}

iOS Class Chains zapewniają hierarchiczne lokalizowanie elementów z dobrą wydajnością.

```text
# Bezpośredni potomek
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# Dowolny potomek
-ios class chain:**/XCUIElementTypeButton

# Po indeksie
-ios class chain:**/XCUIElementTypeCell[3]

# W połączeniu z predykatem
-ios class chain:**/XCUIElementTypeButton[`name == "submit" AND visible == 1`]

# Hierarchicznie
-ios class chain:**/XCUIElementTypeTable/XCUIElementTypeCell[`label == "Settings"`]

# Ostatni element
-ios class chain:**/XCUIElementTypeButton[-1]
```

#### XPath (iOS) {#xpath-ios}

XPath działa na iOS, ale jest wolniejszy niż predicate strings.

```text
# Po typie i etykiecie
//XCUIElementTypeButton[@label='Login']

# Po nazwie
//XCUIElementTypeTextField[@name='username']

# Po wartości
//XCUIElementTypeSwitch[@value='1']

# Hierarchicznie
//XCUIElementTypeTable/XCUIElementTypeCell[1]
```

## Strategia selektorów wieloplatformowych {#cross-platform-selector-strategy}

Pisząc testy, które mają działać zarówno na iOS, jak i na Androidzie, stosuj następującą kolejność priorytetów:

### 1. Accessibility ID (najlepszy) {#1-accessibility-id-best}

```text
# Działa na obu platformach
~loginButton
```

### 2. Selektory specyficzne dla platformy z logiką warunkową {#2-platform-specific-with-conditional-logic}

Gdy accessibility ID nie są dostępne, użyj selektorów specyficznych dla platformy:

**Android:**
```text
android=new UiSelector().text("Login")
```

**iOS:**
```text
-ios predicate string:label == "Login"
```

### 3. XPath (ostateczność) {#3-xpath-last-resort}

XPath działa na obu platformach, ale z różnymi typami elementów:

**Android:**
```text
//android.widget.Button[@text='Login']
```

**iOS:**
```text
//XCUIElementTypeButton[@label='Login']
```

## Przegląd typów elementów {#element-types-reference}

### Typy elementów Android {#android-element-types}

| Typ                           | Opis                  |
| ----------------------------- | --------------------- |
| `android.widget.Button`       | Przycisk              |
| `android.widget.EditText`     | Pole tekstowe         |
| `android.widget.TextView`     | Etykieta tekstowa     |
| `android.widget.ImageView`    | Obraz                 |
| `android.widget.ImageButton`  | Przycisk z obrazem    |
| `android.widget.CheckBox`     | Pole wyboru           |
| `android.widget.RadioButton`  | Przycisk opcji        |
| `android.widget.Switch`       | Przełącznik           |
| `android.widget.Spinner`      | Lista rozwijana       |
| `android.widget.ListView`     | Widok listy           |
| `android.widget.RecyclerView` | Recycler view         |
| `android.widget.ScrollView`   | Kontener przewijany   |

### Typy elementów iOS {#ios-element-types}

| Typ                              | Opis                  |
| -------------------------------- | --------------------- |
| `XCUIElementTypeButton`          | Przycisk              |
| `XCUIElementTypeTextField`       | Pole tekstowe         |
| `XCUIElementTypeSecureTextField` | Pole hasła            |
| `XCUIElementTypeStaticText`      | Etykieta tekstowa     |
| `XCUIElementTypeImage`           | Obraz                 |
| `XCUIElementTypeSwitch`          | Przełącznik           |
| `XCUIElementTypeSlider`          | Suwak                 |
| `XCUIElementTypePicker`          | Koło wyboru (picker)  |
| `XCUIElementTypeTable`           | Widok tabeli          |
| `XCUIElementTypeCell`            | Komórka tabeli        |
| `XCUIElementTypeCollectionView`  | Widok kolekcji        |
| `XCUIElementTypeScrollView`      | Widok przewijany      |

## Dobre praktyki {#best-practices}

### Rób {#do}

- **Używaj accessibility ID** dla stabilnych, wieloplatformowych selektorów
- **Dodawaj atrybuty data-testid** do elementów webowych na potrzeby testów
- **Używaj resource ID** na Androidzie, gdy accessibility ID nie są dostępne
- **Preferuj predicate strings** zamiast XPath na iOS
- **Utrzymuj selektory proste** i konkretne

### Nie rób {#dont}

- **Unikaj długich wyrażeń XPath** – są wolne i kruche
- **Nie polegaj na indeksach** w przypadku dynamicznych list
- **Unikaj selektorów tekstowych** w aplikacjach lokalizowanych
- **Nie używaj bezwzględnych ścieżek XPath** (zaczynających się od korzenia)

### Przykłady dobrych i złych selektorów {#examples-of-good-vs-bad-selectors}

```text
# Dobrze – stabilny accessibility ID
~loginButton

# Źle – kruchy XPath z indeksami
//div[3]/form/button[2]

# Dobrze – konkretny CSS z test ID
[data-testid="submit-button"]

# Źle – klasa, która może się zmienić
.btn-primary-lg-v2

# Dobrze – UiAutomator z resource ID
android=new UiSelector().resourceId("com.app:id/submit")

# Źle – tekst, który może być lokalizowany
android=new UiSelector().text("Submit")
```

## Debugowanie selektorów {#debugging-selectors}

### Web (Chrome DevTools) {#web-chrome-devtools}

1. Otwórz Chrome DevTools (F12)
2. Użyj panelu Elements, aby zbadać elementy
3. Kliknij element prawym przyciskiem → Copy → Copy selector
4. Przetestuj selektory w konsoli: `document.querySelector('your-selector')`

### Mobile (Appium Inspector) {#mobile-appium-inspector}

1. Uruchom Appium Inspector
2. Połącz się z działającą sesją
3. Klikaj elementy, aby zobaczyć wszystkie dostępne atrybuty
4. Użyj funkcji „Search for element”, aby przetestować selektory

### Używanie `get_elements` {#using-get_elements}

W sesjach iOS, Android i Electron narzędzie `get_elements` zwraca wiele strategii selektorów dla każdego elementu:

```text
Ask: "Get all visible elements on the screen"
```

Zwraca to elementy z wygenerowanymi selektorami, których możesz użyć bezpośrednio.

#### Opcje zaawansowane {#advanced-options}

Aby uzyskać większą kontrolę nad wyszukiwaniem elementów:

```text
# Pobierz elementy wraz ze współrzędnymi do debugowania układu
Get visible elements with includeBounds enabled

# Pobierz kolejne 20 elementów (paginacja)
Get visible elements with limit 20 and offset 20

# Uwzględnij kontenery układu do debugowania
Get visible elements with includeContainers enabled
```

Odpowiedź jest stronicowana: jest to obiekt z polami `total`, `showing`, `hasMore` i `elements`, zakodowany w formacie TOON zamiast JSON.

### Używanie `snapshot` (przeglądarka) {#using-snapshot-browser}

W przeglądarkach narzędzie `get_elements` nie jest dostępne, więc użyj `snapshot`. Zwraca ono stronę jako drzewo dostępności z referencjami, np. `button "Save" [ref=e3]`. Przekaż referencję do `click_element`, `set_value` lub `select_option` albo kilka referencji do `perform_actions`.

```text
# Elementy interaktywne (domyślnie)
Take a snapshot

# Tylko fragmenty strony zawierające "Save"
Take a snapshot with find "Save"

# Uwzględnij tekst oraz elementy interaktywne
Take a snapshot with full enabled
```

### Używanie `get_accessibility_tree` (sesje Electron) {#using-get_accessibility_tree-electron-sessions}

Narzędzie `get_accessibility_tree` jest dostępne tylko w sesjach Electron. Filtruje według roli ARIA i obsługuje paginację:

```text
# Pobierz wszystkie nazwane węzły dostępności
Get accessibility tree

# Filtruj tylko do przycisków i linków
Get accessibility tree filtered to button and link roles

# Pobierz następną stronę wyników
Get accessibility tree with limit 50 and offset 50
```