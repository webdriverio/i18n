---
id: selectors
title: செலக்டர்கள்
description: "WebdriverIO MCP சர்வர் மூலம் ஆட்டோமேஷன் செய்யும்போது வலைப்பக்கங்கள் மற்றும் மொபைல் ஆப்களில் உள்ள எலிமென்ட்களைக் கண்டறிய செலக்டர்களைத் தேர்ந்தெடுக்கவும்."
---

WebdriverIO MCP சர்வர், வலைப்பக்கங்கள் மற்றும் மொபைல் ஆப்களில் உள்ள எலிமென்ட்களைக் கண்டறிய பல செலக்டர் உத்திகளை ஆதரிக்கிறது.

:::info

அனைத்து WebdriverIO செலக்டர் உத்திகள் உட்பட விரிவான செலக்டர் ஆவணங்களுக்கு, முதன்மை [Selectors](/docs/selectors) வழிகாட்டியைப் பார்க்கவும். இந்தப் பக்கம் MCP சர்வருடன் பொதுவாகப் பயன்படுத்தப்படும் செலக்டர்களில் கவனம் செலுத்துகிறது.

:::

## வெப் செலக்டர்கள் {#web-selectors}

பிரவுசர் ஆட்டோமேஷனுக்கு, MCP சர்வர் அனைத்து நிலையான WebdriverIO செலக்டர்களையும் ஆதரிக்கிறது. பொதுவாகப் பயன்படுத்தப்படுபவை:

| செலக்டர் | உதாரணம்                        | விளக்கம்                  |
| -------- | ------------------------------ | ---------------------------- |
| CSS      | `#login-button`, `.submit-btn` | நிலையான CSS செலக்டர்கள்       |
| XPath    | `//button[@id='submit']`       | XPath எக்ஸ்பிரஷன்கள்            |
| Text     | `button=Submit`, `a*=Click`    | WebdriverIO டெக்ஸ்ட் செலக்டர்கள்   |
| ARIA     | `aria/Submit Button`           | அணுகல்தன்மை (accessibility) பெயர் செலக்டர்கள் |
| Test ID  | `[data-testid="submit"]`       | டெஸ்டிங்கிற்குப் பரிந்துரைக்கப்படுகிறது      |

விரிவான உதாரணங்கள் மற்றும் சிறந்த நடைமுறைகளுக்கு, [Selectors](/docs/selectors) ஆவணத்தைப் பார்க்கவும்.

## மொபைல் செலக்டர்கள் {#mobile-selectors}

மொபைல் செலக்டர்கள் Appium மூலம் iOS மற்றும் Android ஆகிய இரண்டு தளங்களிலும் செயல்படுகின்றன.

### Accessibility ID (பரிந்துரைக்கப்படுகிறது) {#accessibility-id-recommended}

Accessibility ID-கள் **மிகவும் நம்பகமான கிராஸ்-பிளாட்ஃபார்ம் செலக்டர்** ஆகும். அவை iOS மற்றும் Android இரண்டிலும் செயல்படுகின்றன, மேலும் ஆப் அப்டேட்களுக்கு இடையிலும் நிலையாக இருக்கின்றன.

```text
# Syntax
~accessibilityId

# Examples
~loginButton
~submitForm
~usernameField
```

:::tip சிறந்த நடைமுறை
கிடைக்கும்போதெல்லாம் எப்போதும் accessibility ID-களையே முன்னுரிமையாகத் தேர்ந்தெடுக்கவும். அவை வழங்குபவை:
- கிராஸ்-பிளாட்ஃபார்ம் இணக்கத்தன்மை (iOS + Android)
- UI மாற்றங்களுக்கு இடையிலும் நிலைத்தன்மை
- சிறந்த டெஸ்ட் பராமரிப்புத்தன்மை
- உங்கள் ஆப்பின் மேம்பட்ட அணுகல்தன்மை
:::

### Android செலக்டர்கள் {#android-selectors}

#### UiAutomator {#uiautomator}

UiAutomator செலக்டர்கள் Android-க்கு சக்திவாய்ந்தவை மற்றும் வேகமானவை.

```text
# By Text
android=new UiSelector().text("Login")

# By Partial Text
android=new UiSelector().textContains("Log")

# By Resource ID
android=new UiSelector().resourceId("com.example:id/login_button")

# By Class Name
android=new UiSelector().className("android.widget.Button")

# By Description (Accessibility)
android=new UiSelector().description("Login button")

# Combined Conditions
android=new UiSelector().className("android.widget.Button").text("Login")

# Scrollable Container
android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().text("Item"))
```

#### Resource ID {#resource-id}

Resource ID-கள் Android-இல் நிலையான எலிமென்ட் அடையாளத்தை வழங்குகின்றன.

```text
# Full Resource ID
id=com.example.app:id/login_button

# Partial ID (app package inferred)
id=login_button
```

#### XPath (Android) {#xpath-android}

XPath Android-இல் செயல்படுகிறது, ஆனால் UiAutomator-ஐ விட மெதுவானது.

```text
# By Class and Text
//android.widget.Button[@text='Login']

# By Resource ID
//android.widget.EditText[@resource-id='com.example:id/username']

# By Content Description
//android.widget.ImageButton[@content-desc='Menu']

# Hierarchical
//android.widget.LinearLayout/android.widget.Button[1]
```

### iOS செலக்டர்கள் {#ios-selectors}

#### Predicate String {#predicate-string}

iOS Predicate String-கள் iOS ஆட்டோமேஷனுக்கு வேகமானவை மற்றும் சக்திவாய்ந்தவை.

```text
# By Label
-ios predicate string:label == "Login"

# By Partial Label
-ios predicate string:label CONTAINS "Log"

# By Name
-ios predicate string:name == "loginButton"

# By Type
-ios predicate string:type == "XCUIElementTypeButton"

# By Value
-ios predicate string:value == "ON"

# Combined Conditions
-ios predicate string:type == "XCUIElementTypeButton" AND label == "Login"

# Visibility
-ios predicate string:label == "Login" AND visible == 1

# Case Insensitive
-ios predicate string:label ==[c] "login"
```

**Predicate ஆப்பரேட்டர்கள்:**

| ஆப்பரேட்டர்     | விளக்கம்        |
| ------------ | ------------------ |
| `==`         | சமம்             |
| `!=`         | சமமில்லை         |
| `CONTAINS`   | துணைச்சரத்தைக் கொண்டுள்ளது |
| `BEGINSWITH` | இதில் தொடங்குகிறது        |
| `ENDSWITH`   | இதில் முடிகிறது          |
| `LIKE`       | வைல்ட்கார்டு பொருத்தம்     |
| `MATCHES`    | Regex பொருத்தம்        |
| `AND`        | லாஜிக்கல் AND        |
| `OR`         | லாஜிக்கல் OR         |

#### Class Chain {#class-chain}

iOS Class Chain-கள் நல்ல செயல்திறனுடன் படிநிலை (hierarchical) எலிமென்ட் இருப்பிடத்தை வழங்குகின்றன.

```text
# Direct Child
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# Any Descendant
-ios class chain:**/XCUIElementTypeButton

# By Index
-ios class chain:**/XCUIElementTypeCell[3]

# Combined with Predicate
-ios class chain:**/XCUIElementTypeButton[`name == "submit" AND visible == 1`]

# Hierarchical
-ios class chain:**/XCUIElementTypeTable/XCUIElementTypeCell[`label == "Settings"`]

# Last Element
-ios class chain:**/XCUIElementTypeButton[-1]
```

#### XPath (iOS) {#xpath-ios}

XPath iOS-இல் செயல்படுகிறது, ஆனால் predicate string-களை விட மெதுவானது.

```text
# By Type and Label
//XCUIElementTypeButton[@label='Login']

# By Name
//XCUIElementTypeTextField[@name='username']

# By Value
//XCUIElementTypeSwitch[@value='1']

# Hierarchical
//XCUIElementTypeTable/XCUIElementTypeCell[1]
```

## கிராஸ்-பிளாட்ஃபார்ம் செலக்டர் உத்தி {#cross-platform-selector-strategy}

iOS மற்றும் Android இரண்டிலும் செயல்பட வேண்டிய டெஸ்ட்களை எழுதும்போது, இந்த முன்னுரிமை வரிசையைப் பயன்படுத்தவும்:

### 1. Accessibility ID (சிறந்தது) {#1-accessibility-id-best}

```text
# Works on both platforms
~loginButton
```

### 2. நிபந்தனை லாஜிக்குடன் பிளாட்ஃபார்ம்-சார்ந்த செலக்டர்கள் {#2-platform-specific-with-conditional-logic}

Accessibility ID-கள் கிடைக்காதபோது, பிளாட்ஃபார்ம்-சார்ந்த செலக்டர்களைப் பயன்படுத்தவும்:

**Android:**
```text
android=new UiSelector().text("Login")
```

**iOS:**
```text
-ios predicate string:label == "Login"
```

### 3. XPath (கடைசி வழி) {#3-xpath-last-resort}

XPath இரண்டு தளங்களிலும் செயல்படுகிறது, ஆனால் வெவ்வேறு எலிமென்ட் வகைகளுடன்:

**Android:**
```text
//android.widget.Button[@text='Login']
```

**iOS:**
```text
//XCUIElementTypeButton[@label='Login']
```

## எலிமென்ட் வகைகள் குறிப்பு {#element-types-reference}

### Android எலிமென்ட் வகைகள் {#android-element-types}

| வகை                          | விளக்கம்      |
| ----------------------------- | ---------------- |
| `android.widget.Button`       | பட்டன்           |
| `android.widget.EditText`     | டெக்ஸ்ட் உள்ளீடு       |
| `android.widget.TextView`     | டெக்ஸ்ட் லேபிள்       |
| `android.widget.ImageView`    | படம்            |
| `android.widget.ImageButton`  | பட பட்டன்     |
| `android.widget.CheckBox`     | செக்பாக்ஸ்         |
| `android.widget.RadioButton`  | ரேடியோ பட்டன்     |
| `android.widget.Switch`       | டாகிள் சுவிட்ச்    |
| `android.widget.Spinner`      | டிராப்டவுன்         |
| `android.widget.ListView`     | லிஸ்ட் வியூ        |
| `android.widget.RecyclerView` | ரீசைக்ளர் வியூ    |
| `android.widget.ScrollView`   | ஸ்க்ரோல் கண்டெய்னர் |

### iOS எலிமென்ட் வகைகள் {#ios-element-types}

| வகை                             | விளக்கம்     |
| -------------------------------- | --------------- |
| `XCUIElementTypeButton`          | பட்டன்          |
| `XCUIElementTypeTextField`       | டெக்ஸ்ட் உள்ளீடு      |
| `XCUIElementTypeSecureTextField` | கடவுச்சொல் உள்ளீடு  |
| `XCUIElementTypeStaticText`      | டெக்ஸ்ட் லேபிள்      |
| `XCUIElementTypeImage`           | படம்           |
| `XCUIElementTypeSwitch`          | டாகிள் சுவிட்ச்   |
| `XCUIElementTypeSlider`          | ஸ்லைடர்          |
| `XCUIElementTypePicker`          | பிக்கர் வீல்    |
| `XCUIElementTypeTable`           | டேபிள் வியூ      |
| `XCUIElementTypeCell`            | டேபிள் செல்      |
| `XCUIElementTypeCollectionView`  | கலெக்ஷன் வியூ |
| `XCUIElementTypeScrollView`      | ஸ்க்ரோல் வியூ     |

## சிறந்த நடைமுறைகள் {#best-practices}

### செய்ய வேண்டியவை {#do}

- நிலையான, கிராஸ்-பிளாட்ஃபார்ம் செலக்டர்களுக்கு **accessibility ID-களைப் பயன்படுத்தவும்**
- டெஸ்டிங்கிற்காக வெப் எலிமென்ட்களில் **data-testid ஆட்ரிபியூட்களைச் சேர்க்கவும்**
- Accessibility ID-கள் கிடைக்காதபோது Android-இல் **resource ID-களைப் பயன்படுத்தவும்**
- iOS-இல் XPath-ஐ விட **predicate string-களுக்கு முன்னுரிமை கொடுக்கவும்**
- **செலக்டர்களை எளிமையாகவும்** குறிப்பிட்டதாகவும் வைத்திருங்கள்

### செய்யக்கூடாதவை {#dont}

- **நீண்ட XPath எக்ஸ்பிரஷன்களைத் தவிர்க்கவும்** - அவை மெதுவானவை மற்றும் எளிதில் உடையக்கூடியவை
- டைனமிக் லிஸ்ட்களுக்கு **இன்டெக்ஸ்களைச் சார்ந்திருக்க வேண்டாம்**
- லோக்கலைஸ் செய்யப்பட்ட ஆப்களுக்கு **டெக்ஸ்ட் அடிப்படையிலான செலக்டர்களைத் தவிர்க்கவும்**
- **முழுமையான (absolute) XPath-ஐப் பயன்படுத்த வேண்டாம்** (ரூட்டிலிருந்து தொடங்குவது)

### நல்ல மற்றும் மோசமான செலக்டர்களின் உதாரணங்கள் {#examples-of-good-vs-bad-selectors}

```text
# Good - Stable accessibility ID
~loginButton

# Bad - Fragile XPath with indices
//div[3]/form/button[2]

# Good - Specific CSS with test ID
[data-testid="submit-button"]

# Bad - Class that might change
.btn-primary-lg-v2

# Good - UiAutomator with resource ID
android=new UiSelector().resourceId("com.app:id/submit")

# Bad - Text that might be localized
android=new UiSelector().text("Submit")
```

## செலக்டர்களை டீபக் செய்தல் {#debugging-selectors}

### வெப் (Chrome DevTools) {#web-chrome-devtools}

1. Chrome DevTools-ஐத் திறக்கவும் (F12)
2. எலிமென்ட்களை ஆய்வு செய்ய Elements பேனலைப் பயன்படுத்தவும்
3. ஒரு எலிமென்ட்டின் மீது ரைட்-கிளிக் செய்யவும் → Copy → Copy selector
4. Console-இல் செலக்டர்களைச் சோதிக்கவும்: `document.querySelector('your-selector')`

### மொபைல் (Appium Inspector) {#mobile-appium-inspector}

1. Appium Inspector-ஐத் தொடங்கவும்
2. இயங்கிக்கொண்டிருக்கும் உங்கள் செஷனுடன் இணைக்கவும்
3. கிடைக்கக்கூடிய அனைத்து ஆட்ரிபியூட்களையும் காண எலிமென்ட்களின் மீது கிளிக் செய்யவும்
4. செலக்டர்களைச் சோதிக்க "Search for element" அம்சத்தைப் பயன்படுத்தவும்

### `get_elements`-ஐப் பயன்படுத்துதல் {#using-get_elements}

iOS, Android மற்றும் Electron செஷன்களில், `get_elements` டூல் ஒவ்வொரு எலிமென்ட்டிற்கும் பல செலக்டர் உத்திகளைத் தருகிறது:

```text
Ask: "Get all visible elements on the screen"
```

இது நீங்கள் நேரடியாகப் பயன்படுத்தக்கூடிய முன்கூட்டியே உருவாக்கப்பட்ட செலக்டர்களுடன் எலிமென்ட்களைத் தருகிறது.

#### மேம்பட்ட விருப்பங்கள் {#advanced-options}

எலிமென்ட் கண்டறிதலில் கூடுதல் கட்டுப்பாட்டிற்கு:

```text
# Get elements with their coordinates for layout debugging
Get visible elements with includeBounds enabled

# Get the next 20 elements (pagination)
Get visible elements with limit 20 and offset 20

# Include layout containers for debugging
Get visible elements with includeContainers enabled
```

பதில் பக்கங்களாகப் பிரிக்கப்பட்டுள்ளது (paginated): `total`, `showing`, `hasMore` மற்றும் `elements` புலங்களைக் கொண்ட ஒரு ஆப்ஜெக்ட், JSON-க்குப் பதிலாக TOON ஆக என்கோட் செய்யப்பட்டுள்ளது.

### `snapshot`-ஐப் பயன்படுத்துதல் (பிரவுசர்) {#using-snapshot-browser}

பிரவுசர்களில், `get_elements` பட்டியலிடப்படவில்லை, எனவே `snapshot`-ஐப் பயன்படுத்தவும். இது பக்கத்தை `button "Save" [ref=e3]` போன்ற ref-களுடன் கூடிய accessibility tree ஆகத் தருகிறது. ஒரு ref-ஐ `click_element`, `set_value` அல்லது `select_option`-க்கு அனுப்பவும், அல்லது பல ref-களை `perform_actions`-க்கு அனுப்பவும்.

```text
# Interactive elements (default)
Take a snapshot

# Only the parts of the page that contain "Save"
Take a snapshot with find "Save"

# Include text as well as interactive elements
Take a snapshot with full enabled
```

### `get_accessibility_tree`-ஐப் பயன்படுத்துதல் (Electron செஷன்கள்) {#using-get_accessibility_tree-electron-sessions}

`get_accessibility_tree` Electron செஷன்களுக்கு மட்டுமே பட்டியலிடப்பட்டுள்ளது. இது ARIA role அடிப்படையில் வடிகட்டி, பக்கங்களாகப் பிரிக்கிறது:

```text
# Get all named accessibility nodes
Get accessibility tree

# Filter to only buttons and links
Get accessibility tree filtered to button and link roles

# Get next page of results
Get accessibility tree with limit 50 and offset 50
```