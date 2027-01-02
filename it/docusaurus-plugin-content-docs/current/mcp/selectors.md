---
id: selectors
title: Selettori
description: "Scegli i selettori per individuare gli elementi nelle pagine web e nelle app mobili durante l'automazione con il server MCP di WebdriverIO."
---

Il server MCP di WebdriverIO supporta diverse strategie di selezione per individuare gli elementi nelle pagine web e nelle app mobili.

:::info

Per una documentazione completa sui selettori, incluse tutte le strategie di selezione di WebdriverIO, consulta la guida principale [Selettori](/docs/selectors). Questa pagina si concentra sui selettori comunemente utilizzati con il server MCP.

:::

## Selettori Web {#web-selectors}

Per l'automazione del browser, il server MCP supporta tutti i selettori standard di WebdriverIO. I più utilizzati includono:

| Selettore | Esempio                        | Descrizione                          |
| --------- | ------------------------------ | ------------------------------------ |
| CSS       | `#login-button`, `.submit-btn` | Selettori CSS standard               |
| XPath     | `//button[@id='submit']`       | Espressioni XPath                    |
| Testo     | `button=Submit`, `a*=Click`    | Selettori di testo di WebdriverIO    |
| ARIA      | `aria/Submit Button`           | Selettori per nome di accessibilità  |
| Test ID   | `[data-testid="submit"]`       | Consigliati per i test               |

Per esempi dettagliati e best practice, consulta la documentazione sui [Selettori](/docs/selectors).

## Selettori Mobile {#mobile-selectors}

I selettori mobile funzionano sia con la piattaforma iOS che con Android tramite Appium.

### Accessibility ID (Consigliato) {#accessibility-id-recommended}

Gli Accessibility ID sono il **selettore multipiattaforma più affidabile**. Funzionano sia su iOS che su Android e rimangono stabili tra un aggiornamento dell'app e l'altro.

```text
# Sintassi
~accessibilityId

# Esempi
~loginButton
~submitForm
~usernameField
```

:::tip Best Practice
Preferisci sempre gli accessibility ID quando disponibili. Offrono:
- Compatibilità multipiattaforma (iOS + Android)
- Stabilità in caso di modifiche all'interfaccia utente
- Migliore manutenibilità dei test
- Maggiore accessibilità della tua app
:::

### Selettori Android {#android-selectors}

#### UiAutomator {#uiautomator}

I selettori UiAutomator sono potenti e veloci su Android.

```text
# Per testo
android=new UiSelector().text("Login")

# Per testo parziale
android=new UiSelector().textContains("Log")

# Per Resource ID
android=new UiSelector().resourceId("com.example:id/login_button")

# Per nome della classe
android=new UiSelector().className("android.widget.Button")

# Per descrizione (accessibilità)
android=new UiSelector().description("Login button")

# Condizioni combinate
android=new UiSelector().className("android.widget.Button").text("Login")

# Contenitore scorrevole
android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().text("Item"))
```

#### Resource ID {#resource-id}

I Resource ID forniscono un'identificazione stabile degli elementi su Android.

```text
# Resource ID completo
id=com.example.app:id/login_button

# ID parziale (package dell'app dedotto)
id=login_button
```

#### XPath (Android) {#xpath-android}

XPath funziona su Android ma è più lento di UiAutomator.

```text
# Per classe e testo
//android.widget.Button[@text='Login']

# Per Resource ID
//android.widget.EditText[@resource-id='com.example:id/username']

# Per Content Description
//android.widget.ImageButton[@content-desc='Menu']

# Gerarchico
//android.widget.LinearLayout/android.widget.Button[1]
```

### Selettori iOS {#ios-selectors}

#### Predicate String {#predicate-string}

Le Predicate String di iOS sono veloci e potenti per l'automazione su iOS.

```text
# Per label
-ios predicate string:label == "Login"

# Per label parziale
-ios predicate string:label CONTAINS "Log"

# Per nome
-ios predicate string:name == "loginButton"

# Per tipo
-ios predicate string:type == "XCUIElementTypeButton"

# Per valore
-ios predicate string:value == "ON"

# Condizioni combinate
-ios predicate string:type == "XCUIElementTypeButton" AND label == "Login"

# Visibilità
-ios predicate string:label == "Login" AND visible == 1

# Senza distinzione tra maiuscole e minuscole
-ios predicate string:label ==[c] "login"
```

**Operatori dei predicati:**

| Operatore    | Descrizione                  |
| ------------ | ---------------------------- |
| `==`         | Uguale a                     |
| `!=`         | Diverso da                   |
| `CONTAINS`   | Contiene la sottostringa     |
| `BEGINSWITH` | Inizia con                   |
| `ENDSWITH`   | Termina con                  |
| `LIKE`       | Corrispondenza con wildcard  |
| `MATCHES`    | Corrispondenza con regex     |
| `AND`        | AND logico                   |
| `OR`         | OR logico                    |

#### Class Chain {#class-chain}

Le Class Chain di iOS forniscono una localizzazione gerarchica degli elementi con buone prestazioni.

```text
# Figlio diretto
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# Qualsiasi discendente
-ios class chain:**/XCUIElementTypeButton

# Per indice
-ios class chain:**/XCUIElementTypeCell[3]

# Combinato con un predicato
-ios class chain:**/XCUIElementTypeButton[`name == "submit" AND visible == 1`]

# Gerarchico
-ios class chain:**/XCUIElementTypeTable/XCUIElementTypeCell[`label == "Settings"`]

# Ultimo elemento
-ios class chain:**/XCUIElementTypeButton[-1]
```

#### XPath (iOS) {#xpath-ios}

XPath funziona su iOS ma è più lento delle predicate string.

```text
# Per tipo e label
//XCUIElementTypeButton[@label='Login']

# Per nome
//XCUIElementTypeTextField[@name='username']

# Per valore
//XCUIElementTypeSwitch[@value='1']

# Gerarchico
//XCUIElementTypeTable/XCUIElementTypeCell[1]
```

## Strategia di selezione multipiattaforma {#cross-platform-selector-strategy}

Quando scrivi test che devono funzionare sia su iOS che su Android, usa questo ordine di priorità:

### 1. Accessibility ID (Migliore) {#1-accessibility-id-best}

```text
# Funziona su entrambe le piattaforme
~loginButton
```

### 2. Specifici per piattaforma con logica condizionale {#2-platform-specific-with-conditional-logic}

Quando gli accessibility ID non sono disponibili, usa selettori specifici per piattaforma:

**Android:**
```text
android=new UiSelector().text("Login")
```

**iOS:**
```text
-ios predicate string:label == "Login"
```

### 3. XPath (Ultima risorsa) {#3-xpath-last-resort}

XPath funziona su entrambe le piattaforme, ma con tipi di elementi diversi:

**Android:**
```text
//android.widget.Button[@text='Login']
```

**iOS:**
```text
//XCUIElementTypeButton[@label='Login']
```

## Riferimento ai tipi di elementi {#element-types-reference}

### Tipi di elementi Android {#android-element-types}

| Tipo                          | Descrizione              |
| ----------------------------- | ------------------------ |
| `android.widget.Button`       | Pulsante                 |
| `android.widget.EditText`     | Campo di testo           |
| `android.widget.TextView`     | Etichetta di testo       |
| `android.widget.ImageView`    | Immagine                 |
| `android.widget.ImageButton`  | Pulsante con immagine    |
| `android.widget.CheckBox`     | Casella di controllo     |
| `android.widget.RadioButton`  | Pulsante di opzione      |
| `android.widget.Switch`       | Interruttore             |
| `android.widget.Spinner`      | Menu a discesa           |
| `android.widget.ListView`     | Vista elenco             |
| `android.widget.RecyclerView` | Recycler view            |
| `android.widget.ScrollView`   | Contenitore scorrevole   |

### Tipi di elementi iOS {#ios-element-types}

| Tipo                             | Descrizione             |
| -------------------------------- | ----------------------- |
| `XCUIElementTypeButton`          | Pulsante                |
| `XCUIElementTypeTextField`       | Campo di testo          |
| `XCUIElementTypeSecureTextField` | Campo password          |
| `XCUIElementTypeStaticText`      | Etichetta di testo      |
| `XCUIElementTypeImage`           | Immagine                |
| `XCUIElementTypeSwitch`          | Interruttore            |
| `XCUIElementTypeSlider`          | Cursore                 |
| `XCUIElementTypePicker`          | Selettore a rotella     |
| `XCUIElementTypeTable`           | Vista tabella           |
| `XCUIElementTypeCell`            | Cella di tabella        |
| `XCUIElementTypeCollectionView`  | Collection view         |
| `XCUIElementTypeScrollView`      | Vista scorrevole        |

## Best practice {#best-practices}

### Da fare {#do}

- **Usa gli accessibility ID** per selettori stabili e multipiattaforma
- **Aggiungi attributi data-testid** agli elementi web per i test
- **Usa i resource ID** su Android quando gli accessibility ID non sono disponibili
- **Preferisci le predicate string** a XPath su iOS
- **Mantieni i selettori semplici** e specifici

### Da evitare {#dont}

- **Evita espressioni XPath lunghe** - sono lente e fragili
- **Non fare affidamento sugli indici** per elenchi dinamici
- **Evita selettori basati sul testo** per app localizzate
- **Non usare XPath assoluti** (che partono dalla radice)

### Esempi di selettori buoni e cattivi {#examples-of-good-vs-bad-selectors}

```text
# Buono - Accessibility ID stabile
~loginButton

# Cattivo - XPath fragile con indici
//div[3]/form/button[2]

# Buono - CSS specifico con test ID
[data-testid="submit-button"]

# Cattivo - Classe che potrebbe cambiare
.btn-primary-lg-v2

# Buono - UiAutomator con resource ID
android=new UiSelector().resourceId("com.app:id/submit")

# Cattivo - Testo che potrebbe essere localizzato
android=new UiSelector().text("Submit")
```

## Debug dei selettori {#debugging-selectors}

### Web (Chrome DevTools) {#web-chrome-devtools}

1. Apri Chrome DevTools (F12)
2. Usa il pannello Elements per ispezionare gli elementi
3. Fai clic con il tasto destro su un elemento → Copy → Copy selector
4. Testa i selettori nella Console: `document.querySelector('your-selector')`

### Mobile (Appium Inspector) {#mobile-appium-inspector}

1. Avvia Appium Inspector
2. Connettiti alla sessione in esecuzione
3. Fai clic sugli elementi per vedere tutti gli attributi disponibili
4. Usa la funzione "Search for element" per testare i selettori

### Utilizzo di `get_elements` {#using-get_elements}

Nelle sessioni iOS, Android ed Electron, lo strumento `get_elements` restituisce più strategie di selezione per ciascun elemento:

```text
Ask: "Get all visible elements on the screen"
```

Questo restituisce elementi con selettori pre-generati che puoi usare direttamente.

#### Opzioni avanzate {#advanced-options}

Per un maggiore controllo sull'individuazione degli elementi:

```text
# Ottieni gli elementi con le loro coordinate per il debug del layout
Get visible elements with includeBounds enabled

# Ottieni i 20 elementi successivi (paginazione)
Get visible elements with limit 20 and offset 20

# Includi i contenitori di layout per il debug
Get visible elements with includeContainers enabled
```

La risposta è paginata: un oggetto con i campi `total`, `showing`, `hasMore` ed `elements`, codificato in TOON anziché in JSON.

### Utilizzo di `snapshot` (Browser) {#using-snapshot-browser}

Nei browser, `get_elements` non è elencato, quindi usa `snapshot`. Restituisce la pagina come albero di accessibilità con ref, come `button "Save" [ref=e3]`. Passa un ref a `click_element`, `set_value` o `select_option`, oppure più ref a `perform_actions`.

```text
# Elementi interattivi (predefinito)
Take a snapshot

# Solo le parti della pagina che contengono "Save"
Take a snapshot with find "Save"

# Includi il testo oltre agli elementi interattivi
Take a snapshot with full enabled
```

### Utilizzo di `get_accessibility_tree` (Sessioni Electron) {#using-get_accessibility_tree-electron-sessions}

`get_accessibility_tree` è elencato solo per le sessioni Electron. Filtra per ruolo ARIA e supporta la paginazione:

```text
# Ottieni tutti i nodi di accessibilità con nome
Get accessibility tree

# Filtra solo pulsanti e link
Get accessibility tree filtered to button and link roles

# Ottieni la pagina successiva dei risultati
Get accessibility tree with limit 50 and offset 50
```