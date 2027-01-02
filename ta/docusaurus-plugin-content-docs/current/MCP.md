---
id: mcp
title: MCP (Model Context Protocol)
description: "WebdriverIO MCP சர்வர் மூலம் AI உதவியாளர்கள் உலாவிகளையும் மொபைல் செயலிகளையும் தானியக்கமாக்க உதவுங்கள். நிறுவல், Claude உடன் பயன்பாடு மற்றும் கிடைக்கும் கருவிகள் இதில் அடங்கும்."
---

## இது என்ன செய்யும்? {#what-can-it-do}

WebdriverIO MCP என்பது ஒரு **Model Context Protocol (MCP) சர்வர்**. இது AI உதவியாளர்கள் வலை உலாவிகளையும் மொபைல் செயலிகளையும் தானியக்கமாக்கவும் அவற்றுடன் ஊடாடவும் உதவுகிறது.

### ஏன் WebdriverIO MCP? {#why-webdriverio-mcp}

-   **மொபைலுக்கு முன்னுரிமை**: உலாவிக்கு மட்டுமான MCP சர்வர்களைப் போலன்றி, WebdriverIO MCP ஆனது Appium வழியாக iOS மற்றும் Android நேட்டிவ் செயலி தானியக்கத்தை ஆதரிக்கிறது
-   **பல்தள செலக்டர்கள்**: ஸ்மார்ட் எலிமெண்ட் கண்டறிதல் பல லொகேட்டர் உத்திகளை (accessibility ID, XPath, UiAutomator, iOS predicates) தானாக உருவாக்குகிறது
-   **WebdriverIO சூழலமைப்பு**: பரவலாகச் சோதிக்கப்பட்டு நிரூபிக்கப்பட்ட WebdriverIO கட்டமைப்பின் மீது உருவாக்கப்பட்டது. சர்வீசஸ் மற்றும் ரிப்போர்ட்டர்களின் வளமான சூழலமைப்பும் இதனுடன் கிடைக்கிறது

இது பின்வருவனவற்றுக்கு ஒருங்கிணைந்த இடைமுகத்தை வழங்குகிறது:

-   🖥️ **டெஸ்க்டாப் உலாவிகள்** (Chrome, Firefox, Edge, Safari, headed அல்லது headless)
-   **Electron செயலிகள்** (renderer தானியக்கம், main-process ஸ்கிரிப்ட்கள் மற்றும் deeplinks)
-   📱 **நேட்டிவ் மொபைல் செயலிகள்** (Appium வழியாக iOS Simulators / Android Emulators / உண்மையான சாதனங்கள்)
-   📳 **ஹைப்ரிட் மொபைல் செயலிகள்** (Appium வழியாக Native + WebView context மாற்றம்)
-   ☁️ **கிளவுட் சாதனங்கள்** (BrowserStack, Sauce Labs, TestMu, TestingBot மற்றும் Digital.ai உண்மையான சாதன மற்றும் உலாவி கிளவுட்கள்)

இவை அனைத்தும் [`@wdio/mcp`](https://www.npmjs.com/package/@wdio/mcp) பேக்கேஜ் மூலம் கிடைக்கின்றன.

இதன் மூலம் AI உதவியாளர்கள் பின்வருவனவற்றைச் செய்ய முடியும்:

-   **உலாவிகளைத் தொடங்கி கட்டுப்படுத்துதல்**: கட்டமைக்கக்கூடிய அளவுகள், headless முறை மற்றும் விருப்பத்தேர்வான தொடக்க வழிசெலுத்தலுடன்
-   **இணையதளங்களில் வழிசெலுத்துதல்** மற்றும் எலிமெண்ட்களுடன் ஊடாடுதல் (click, type, scroll)
-   **பக்க உள்ளடக்கத்தைப் பகுப்பாய்தல்**: accessibility tree மற்றும் தெரியும் எலிமெண்ட்களைக் கண்டறிதல் வழியாக, pagination ஆதரவுடன்
-   **ஸ்கிரீன்ஷாட்கள் எடுத்தல்**: தானாக மேம்படுத்தப்படும் (அளவு மாற்றப்பட்டு, அதிகபட்சம் 1MB ஆகச் சுருக்கப்படும்)
-   **Cookies-ஐ நிர்வகித்தல்**: session கையாளுதலுக்காக
-   **மொபைல் சாதனங்களைக் கட்டுப்படுத்துதல்**: சைகைகள் உட்பட (tap, swipe, drag and drop)
-   **Contexts-ஐ மாற்றுதல்**: ஹைப்ரிட் செயலிகளில் native மற்றும் webview இடையே
-   **ஸ்கிரிப்ட்களை இயக்குதல்**: உலாவிகளில் JavaScript, சாதனங்களில் Appium மொபைல் கட்டளைகள்
-   **சாதன அம்சங்களைக் கையாளுதல்**: சுழற்சி, விசைப்பலகை, புவியிருப்பிடம் போன்றவை
-   மேலும் பல. [Tools](./mcp/tools) மற்றும் [Configuration](./mcp/configuration) விருப்பங்களைப் பார்க்கவும்

:::info

மொபைல் செயலிகளுக்கான குறிப்பு
மொபைல் தானியக்கத்திற்கு, பொருத்தமான டிரைவர்கள் நிறுவப்பட்ட Appium சர்வர் இயங்கிக்கொண்டிருக்க வேண்டும். அமைவு வழிமுறைகளுக்கு [முன்தேவைகள்](#prerequisites) பகுதியைப் பார்க்கவும்.

:::

## நிறுவல் {#installation}

`@wdio/mcp`-ஐப் பயன்படுத்த எளிதான வழி, உள்ளூர் நிறுவல் எதுவுமின்றி npx வழியாக இயக்குவதாகும்:

```sh
npx @wdio/mcp
```

அல்லது அதை உலகளாவிய முறையில் நிறுவவும்:

```sh
npm install -g @wdio/mcp
```

## Claude உடன் பயன்பாடு {#usage-with-claude}

Claude உடன் WebdriverIO MCP-ஐப் பயன்படுத்த, கட்டமைப்பு கோப்பைப் பின்வருமாறு மாற்றவும்:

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

கட்டமைப்பைச் சேர்த்த பிறகு, உங்கள் harness-ஐ மறுதொடக்கம் செய்யவும். அதன் பின் உலாவி மற்றும் மொபைல் தானியக்கப் பணிகளுக்கு WebdriverIO MCP கருவிகள் கிடைக்கும்.

### Claude Code உடன் பயன்பாடு {#usage-with-claude-code}

Claude Code, MCP சர்வர்களைத் தானாகக் கண்டறிகிறது. உங்கள் திட்டத்தின் `.claude/settings.json` அல்லது `.mcp.json` கோப்பில் இதைக் கட்டமைக்கலாம்.

அல்லது பின்வரும் கட்டளையை இயக்கி .claude.json-இல் உலகளாவிய முறையில் சேர்க்கலாம்:
```bash
claude mcp add --transport stdio wdio-mcp -- npx -y @wdio/mcp
```
Claude Code-க்குள் `/mcp` கட்டளையை இயக்கி இதைச் சரிபார்க்கவும்.

## விரைவுத் தொடக்க எடுத்துக்காட்டுகள் {#quick-start-examples}

### உலாவி தானியக்கம் {#browser-automation}

உலாவிப் பணிகளைத் தானியக்கமாக்க Claude-இடம் கேளுங்கள்:

```
"Open Chrome and navigate to https://webdriver.io"
"Click the 'Get Started' button"
"Take a screenshot of the page"
"Find all visible links on the page"
```

### மொபைல் செயலி தானியக்கம் {#mobile-app-automation}

மொபைல் செயலிகளைத் தானியக்கமாக்க Claude-இடம் கேளுங்கள்:

```
"Start my iOS app on the iPhone 15 simulator"
"Tap the login button"
"Swipe up to scroll down"
"Take a screenshot of the current screen"
```

## திறன்கள் {#capabilities}

### உலாவி தானியக்கம் {#browser-automation-1}

| அம்சம் | விளக்கம் |
|---------|-------------|
| **Session நிர்வாகம்** | Chrome, Firefox, Edge அல்லது Safari-ஐ தனிப்பயன் அளவுகளுடன் headed/headless முறையில் தொடங்குதல்; CDP வழியாக ஏற்கனவே இயங்கும் Chrome instance-உடன் இணைதல் |
| **வழிசெலுத்தல்** | URL-களுக்குச் செல்லுதல்; பல tabs-ஐ நிர்வகித்தல் |
| **எலிமெண்ட் ஊடாடல்** | எலிமெண்ட்களை click செய்தல், உரையை type செய்தல், பல்வேறு செலக்டர்கள் மூலம் எலிமெண்ட்களைக் கண்டறிதல் |
| **பக்கப் பகுப்பாய்வு** | ஊடாடக்கூடிய எலிமெண்ட்கள் (pagination உடன்), accessibility tree (role வடிகட்டலுடன்) பெறுதல் |
| **ஸ்கிரீன்ஷாட்கள்** | ஸ்கிரீன்ஷாட்களைப் பிடித்தல் (அதிகபட்சம் 1MB ஆகத் தானாக மேம்படுத்தப்படும்) |
| **ஸ்க்ரோலிங்** | கட்டமைக்கக்கூடிய பிக்சல் அளவுகளில் மேலே/கீழே ஸ்க்ரோல் செய்தல் |
| **Cookie நிர்வாகம்** | Cookies-ஐப் பெறுதல், அமைத்தல் மற்றும் நீக்குதல் |
| **சாதன எமுலேஷன்** | உலாவியில் மொபைல்/டேப்லெட் viewports-ஐ எமுலேட் செய்தல் (BiDi தேவை) |
| **ஸ்கிரிப்ட் இயக்கம்** | உலாவி context-இல் தனிப்பயன் JavaScript-ஐ இயக்குதல் |

### Electron தானியக்கம் {#electron-automation}

| அம்சம் | விளக்கம் |
|---------|-------------|
| **Session நிர்வாகம்** | `platform: "electron"` உடன் Electron செயலியைத் தொடங்குதல்; deeplink scheme மற்றும் project root தொடக்கத்திலேயே அமைக்கப்படும் |
| **Renderer தானியக்கம்** | செயலியின் renderer UI-ஐத் தானியக்கமாக்குதல் |
| **Main-Process ஸ்கிரிப்ட்கள்** | Main process-இல் Electron APIs-க்கான அணுகலுடன் JavaScript-ஐ இயக்குதல் |
| **Deeplinks** | இயங்கும் செயலி வழியாக deeplinks-ஐத் தூண்டுதல் |
| **Mocking** | Electron API functions-ஐ mock செய்தல் (`mocks` குழுவுக்கு `enable_tools` தேவை) |

### மொபைல் செயலி தானியக்கம் (iOS/Android) {#mobile-app-automation-iosandroid}

| அம்சம் | விளக்கம் |
|---------|-------------|
| **Session நிர்வாகம்** | Simulators, emulators அல்லது உண்மையான சாதனங்களில் செயலிகளைத் தொடங்குதல் |
| **தொடு சைகைகள்** | Tap (எலிமெண்ட் அல்லது ஆயத்தொலைவுகள்), swipe, drag and drop |
| **எலிமெண்ட் கண்டறிதல்** | பல லொகேட்டர் உத்திகள் மற்றும் pagination உடன் ஸ்மார்ட் எலிமெண்ட் கண்டறிதல் |
| **செயலி வாழ்க்கைச் சுழற்சி** | செயலியின் நிலையைப் பெறுதல் (foreground, background, இயங்கவில்லை, நிறுவப்படவில்லை) |
| **Context மாற்றம்** | ஹைப்ரிட் செயலிகளில் native மற்றும் webview contexts இடையே மாறுதல் |
| **சாதனக் கட்டுப்பாடு** | சாதனத்தைச் சுழற்றுதல், விசைப்பலகைக் கட்டுப்பாடு, GPS மேலெழுதல் |
| **அனுமதிகள்** | அனுமதிகள் மற்றும் alerts-ஐத் தானாகக் கையாளுதல் |
| **ஸ்கிரிப்ட் இயக்கம்** | Appium மொபைல் கட்டளைகளை இயக்குதல் (pressKey, deepLink, shell போன்றவை) |

### கிளவுட் வழங்குநர்கள் {#cloud-providers}

| அம்சம் | விளக்கம் |
|---------|-------------|
| **உலாவி Sessions** | BrowserStack, Sauce Labs, TestMu, TestingBot அல்லது Digital.ai-இல் உலாவி sessions-ஐ இயக்குதல் (Windows, macOS, Linux) |
| **மொபைல் Sessions** | BrowserStack, Sauce Labs, TestMu, TestingBot அல்லது Digital.ai வழியாக உண்மையான சாதனங்களில் செயலி sessions-ஐ இயக்குதல் |
| **செயலி நிர்வாகம்** | `.apk`/`.ipa` கோப்புகளைப் பதிவேற்றுதல்; ஐந்து வழங்குநர்களிலும் முன்பு பதிவேற்றப்பட்ட செயலிகளைப் பட்டியலிடுதல் |
| **Local Tunnel** | localhost-ஐ அணுகுவதற்கான வழங்குநர்-குறிப்பிட்ட tunnel binaries-ஐத் தானாக நிர்வகித்தல் |
| **அறிக்கையிடல்** | Sessions-க்கு project/build/session லேபிள்களை இடுதல் (அனைத்து வழங்குநர்களிலும் ஒரே மாதிரி செயல்படும்) |

## முன்தேவைகள் {#prerequisites}

### உலாவி தானியக்கம் {#browser-automation-2}

-   **Chrome, Firefox, Edge அல்லது Safari** நிறுவப்பட்டிருக்க வேண்டும்
-   டிரைவர் நிர்வாகத்தை WebdriverIO தானாகக் கையாளுகிறது

### மொபைல் தானியக்கம் {#mobile-automation}

#### iOS {#ios}

1. Mac App Store-இலிருந்து **Xcode-ஐ நிறுவவும்**
2. **Xcode Command Line Tools-ஐ நிறுவவும்**:
   ```sh
   xcode-select --install
   ```
3. **Appium-ஐ நிறுவவும்**:
   ```sh
   npm install -g appium
   ```
4. **XCUITest டிரைவரை நிறுவவும்**:
   ```sh
   appium driver install xcuitest
   ```
5. **Appium சர்வரைத் தொடங்கவும்**:
   ```sh
   appium
   ```
6. **Simulators-க்கு**: Simulators-ஐ உருவாக்க/நிர்வகிக்க Xcode → Window → Devices and Simulators-ஐத் திறக்கவும்
7. **உண்மையான சாதனங்களுக்கு**: சாதனத்தின் UDID (40-எழுத்து தனித்துவ அடையாளங்காட்டி) தேவைப்படும்

#### Android {#android}

1. **Android Studio-ஐ நிறுவி** Android SDK-ஐ அமைக்கவும்
2. **சூழல் மாறிகளை அமைக்கவும்**:
   ```sh
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   ```
3. **Appium-ஐ நிறுவவும்**:
   ```sh
   npm install -g appium
   ```
4. **UiAutomator2 டிரைவரை நிறுவவும்**:
   ```sh
   appium driver install uiautomator2
   ```
5. **Appium சர்வரைத் தொடங்கவும்**:
   ```sh
   appium
   ```
6. Android Studio → Virtual Device Manager வழியாக **ஒரு emulator-ஐ உருவாக்கவும்**
7. சோதனைகளை இயக்கும் முன் **emulator-ஐத் தொடங்கவும்**

## கட்டமைப்பு வடிவமைப்பு {#architecture}

### இது எப்படி வேலை செய்கிறது {#how-it-works}

WebdriverIO MCP, AI உதவியாளர்களுக்கும் உலாவி/மொபைல் தானியக்கத்திற்கும் இடையே ஒரு பாலமாகச் செயல்படுகிறது:

```
┌─────────────────┐     MCP Protocol      ┌─────────────────┐
│  Claude Desktop │ ◄──────────────────►  │    @wdio/mcp    │
│  or Claude Code │   (stdio or HTTP)     │     Server      │
└─────────────────┘                       └────────┬────────┘
                                                   │
                                             WebDriverIO API
                                                   │
                    ┌──────────────────────────────┼──────────────────────────────┐
                    │                              │                              │
            ┌───────▼───────┐             ┌───────▼───────┐             ┌───────▼───────┐
            │    Browser    │             │    Appium     │             │   Cloud        │
            │ (local/CDP)   │             │  (iOS/Android)│             │   Providers    │
            └───────────────┘             └───────────────┘             └───────────────┘
```

### Session நிர்வாகம் {#session-management}

-   **பெயரிடப்பட்ட பல sessions**: `start_session` அல்லது `attach_session`-இல் ஒரு session-க்கு `name` கொடுக்கவும். `onExisting: "keep"` உடன் தொடங்கப்பட்டால், அது மற்ற sessions-உடன் சேர்ந்து இயங்கும். `keep` இல்லையெனில், புதிய session செயலில் உள்ள session-ஐ மாற்றிவிடும்
-   **இலக்கிடுதல்**: session தேவையில்லாத கருவிகள் (`start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs`, `enable_tools`) தவிர மற்ற ஒவ்வொரு கருவியும் session பெயர் அல்லது ID கொண்ட `session` argument-ஐ ஏற்கிறது. அது இல்லையெனில், கருவி இயல்புநிலை session-ஐப் பயன்படுத்தும். இலக்கு குறிப்பிடப்படும்போது அல்லது ஒன்றுக்கு மேற்பட்ட sessions இயங்கும்போது, முடிவுகளுக்கு முன்னொட்டாக `[session: name (id8)]` சேர்க்கப்படும்
-   **Session நிலை** கருவி அழைப்புகள் முழுவதும் உலகளாவிய முறையில் பராமரிக்கப்படுகிறது
-   **தானியங்கி detach**: பாதுகாக்கப்பட்ட நிலை (`noReset: true`) கொண்ட sessions மூடப்படும்போது தானாகவே detach ஆகும்

### எலிமெண்ட் கண்டறிதல் {#element-detection}

#### உலாவி (Web) {#browser-web}

-   தெரியும், ஊடாடக்கூடிய அனைத்து எலிமெண்ட்களையும் கண்டறிய மேம்படுத்தப்பட்ட உலாவி ஸ்கிரிப்டைப் பயன்படுத்துகிறது
-   CSS selectors, IDs, classes மற்றும் ARIA தகவல்களுடன் எலிமெண்ட்களைத் திருப்பி அனுப்புகிறது
-   Viewport வடிகட்டல் மற்றும் pagination-ஐ ஆதரிக்கிறது

#### மொபைல் (நேட்டிவ் செயலிகள்) {#mobile-native-apps}

-   திறமையான XML page source பாகுபடுத்தலைப் பயன்படுத்துகிறது (பாரம்பரிய queries-க்கான 600+ அழைப்புகளுடன் ஒப்பிடும்போது 2 HTTP அழைப்புகள் மட்டுமே)
-   Android மற்றும் iOS-க்கான தளம்-சார்ந்த எலிமெண்ட் வகைப்படுத்தல்
-   ஒவ்வொரு எலிமெண்ட்டுக்கும் பல லொகேட்டர் உத்திகளை உருவாக்குகிறது:
    -   Accessibility ID (பல்தளம், மிகவும் நிலையானது)
    -   Resource ID / Name attribute
    -   Text / Label பொருத்துதல்
    -   XPath (முழுமையானது மற்றும் எளிமைப்படுத்தப்பட்டது)
    -   UiAutomator (Android) / Predicates (iOS)

## செலக்டர் தொடரியல் {#selector-syntax}

MCP சர்வர் பல செலக்டர் உத்திகளை ஆதரிக்கிறது. விரிவான ஆவணங்களுக்கு [Selectors](./mcp/selectors) பார்க்கவும்.

### Web (CSS/XPath) {#web-cssxpath}

```
# CSS செலக்டர்கள்
button.my-class
#element-id
[data-testid="login"]

# XPath
//button[@class='submit']
//a[contains(text(), 'Click')]

# உரை செலக்டர்கள் (WebdriverIO-க்கு உரியவை)
button=Exact Button Text
a*=Partial Link Text
```

### மொபைல் (பல்தளம்) {#mobile-cross-platform}

```
# Accessibility ID (பரிந்துரைக்கப்படுகிறது - iOS & Android இரண்டிலும் செயல்படும்)
~loginButton

# Android UiAutomator
android=new UiSelector().text("Login")

# iOS Predicate String
-ios predicate string:label == "Login"

# iOS Class Chain
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# XPath (இரு தளங்களிலும் செயல்படும்)
//android.widget.Button[@text="Login"]
//XCUIElementTypeButton[@label="Login"]
```

## கிடைக்கும் கருவிகள் {#available-tools}

உலாவி, Electron மற்றும் மொபைல் தானியக்கத்திற்காக MCP சர்வர் 42 கருவிகளை வழங்குகிறது. முழுமையான குறிப்புக்கு [Tools](./mcp/tools) பார்க்கவும். ஒரு குழு `enable_tools` மூலம் இயக்கப்படும் வரை எந்தக் கருவிகள் மறைக்கப்பட்டிருக்கும் என்பதும் அதில் உள்ளது ([Tool visibility](./mcp/tools#tool-visibility) பார்க்கவும்).

### பரிந்துரைக்கப்பட்ட பணிப்பாய்வு {#recommended-workflow}

1. பக்கத்தைப் படிக்க ஒரு `snapshot` எடுக்கவும். அதிலுள்ள `e12` போன்ற refs-ஐயே மற்ற கருவிகள் செலக்டர்களாக ஏற்கின்றன.
2. அந்த refs மீது `click_element`, `set_value` அல்லது `select_option` மூலம் செயல்படவும்.
3. ஒரு படிவத்தை நிரப்பி அதைச் சமர்ப்பிப்பது போன்ற தொடர்ச்சியான பல படிகளுக்கு, ஒவ்வொரு படிக்கும் ஒரு அழைப்பு அனுப்புவதற்குப் பதிலாக ஒரே ஒரு `perform_actions` அழைப்பை அனுப்பவும்.

சமீபத்திய முடிவிலிருந்து கிடைத்த refs, பக்கம் மாறும் வரை செல்லுபடியாகும். அதன் பிறகு, புதிய snapshot எடுக்கவும்.

| கருவி | தளம் | விளக்கம் |
|------|----------|-------------|
| `start_session` | all | உலாவி, Electron அல்லது மொபைல் session-ஐத் தொடங்குதல் (உள்ளூர் அல்லது கிளவுட் வழங்குநர்) |
| `attach_session` | all | ID அல்லது பெயர் மூலம் ஏற்கனவே உள்ள WebDriver அல்லது Appium session-உடன் இணைதல் (`attach` குழு) |
| `close_session` | all | Session-ஐ மூடுதல் அல்லது அதிலிருந்து detach செய்தல் |
| `launch_chrome` | browser | CDP attach-க்காக remote debugging உடன் Chrome-ஐத் திறத்தல் (`attach` குழு) |
| `navigate` | browser | தற்போதைய tab-இல் ஒரு URL-ஐ ஏற்றுதல் |
| `get_tabs` | browser | திறந்திருக்கும் அனைத்து tabs-ஐயும் பட்டியலிடுதல் |
| `switch_tab` | browser | Handle அல்லது index மூலம் ஒரு tab-க்கு focus செய்தல் |
| `switch_frame` | browser | செலக்டர் மூலம் ஒரு iframe-க்குள் மாறுதல், அல்லது top-level-க்குத் திரும்புதல் |
| `scroll` | browser | பக்கத்தை மேலே அல்லது கீழே ஸ்க்ரோல் செய்தல் |
| `click_element` | all | ஒரு எலிமெண்ட்டை click செய்தல் (ref அல்லது செலக்டர்) |
| `set_value` | all | ஒரு input-இன் உரையை மாற்றுதல் (ref அல்லது செலக்டர்) |
| `select_option` | browser | ஒரு `<select>` option-ஐ அதன் உரை மூலம் தேர்ந்தெடுத்தல் |
| `press_key` | browser | Focus செய்யப்பட்ட எலிமெண்ட்டில் ஒரு விசை அல்லது விசைச் சேர்க்கையை அழுத்துதல் |
| `perform_actions` | all | பல click, fill, select, check, uncheck அல்லது press படிகளை ஒரே அழைப்பில் இயக்குதல் |
| `snapshot` | all | பக்கம் அல்லது செயலித் திரைக்கான refs உடன் கூடிய accessibility tree |
| `get_elements` | ios, android, electron | ஊடாடக்கூடிய எலிமெண்ட்களைப் பெறுதல் (வடிகட்டல் + pagination உடன்) (`elements` குழு) |
| `get_accessibility_tree` | electron | Accessibility tree-ஐப் பெறுதல் (role வடிகட்டலுடன்) |
| `get_screenshot` | all | ஸ்கிரீன்ஷாட் பிடித்தல் (தானாக மேம்படுத்தப்படும்) |
| `get_cookies` | browser | அனைத்து cookies அல்லது ஒரு குறிப்பிட்ட cookie-ஐப் பெறுதல் (`cookies` குழு) |
| `set_cookie` | browser | ஒரு உலாவி cookie-ஐ அமைத்தல் (`cookies` குழு) |
| `delete_cookies` | browser | அனைத்து அல்லது ஒரு cookie-ஐ நீக்குதல் (`cookies` குழு) |
| `emulate_device` | browser | மொபைல்/டேப்லெட் சாதன viewport-ஐ எமுலேட் செய்தல் (`device` குழு) |
| `set_geolocation` | all | சாதன GPS ஆயத்தொலைவுகளை மேலெழுதுதல் (`device` குழு) |
| `execute_script` | all | JavaScript (உலாவி) அல்லது Appium கட்டளைகளை (மொபைல்) இயக்குதல் |
| `execute_electron_script` | electron | Electron main process-இல் JavaScript-ஐ இயக்குதல் |
| `trigger_electron_deeplink` | electron | இயங்கும் Electron செயலி வழியாக ஒரு deeplink-ஐத் தூண்டுதல் |
| `mock` | all | உலாவி requests அல்லது Electron APIs-ஐ mock செய்தல் (`mocks` குழு) |
| `get_mock_calls` | all | ஒரு mock-இன் பதிவுசெய்யப்பட்ட அழைப்புகளைப் படித்தல் (`mocks` குழு) |
| `manage_mock` | all | ஒரு mock-ஐ clear, reset அல்லது restore செய்தல் (`mocks` குழு) |
| `open_web_extension` | browser | ஒரு web extension-ஐ நிறுவி அதன் பக்கங்களில் ஒன்றைத் திறத்தல் (`extensions` குழு) |
| `query_docs` | all | முக்கியச்சொல் மூலம் WebdriverIO ஆவணங்களைத் தேடுதல் |
| `tap_element` | mobile | ஒரு எலிமெண்ட் அல்லது திரை ஆயத்தொலைவுகளை tap செய்தல் |
| `swipe` | mobile | ஒரு திசையில் swipe சைகை |
| `drag_and_drop` | mobile | எலிமெண்ட்கள் அல்லது ஆயத்தொலைவுகளுக்கு இடையே இழுத்தல் |
| `get_contexts` | mobile | கிடைக்கும் native/webview contexts-ஐப் பட்டியலிடுதல் |
| `switch_context` | mobile | Native மற்றும் webview contexts இடையே மாறுதல் |
| `rotate_device` | mobile | Portrait அல்லது landscape-க்குச் சுழற்றுதல் |
| `hide_keyboard` | mobile | மென்பொருள் விசைப்பலகையை மூடுதல் |
| `get_app_state` | mobile | செயலியின் வாழ்க்கைச் சுழற்சி நிலையைப் பெறுதல் |
| `list_apps` | cloud | பதிவேற்றப்பட்ட செயலிகளைப் பட்டியலிடுதல் (BrowserStack, Sauce Labs, TestMu, TestingBot, Digital.ai) (`cloud-apps` குழு) |
| `upload_app` | cloud | ஒரு `.apk`/`.ipa`-ஐ கிளவுட் வழங்குநருக்குப் பதிவேற்றுதல் (`cloud-apps` குழு) |
| `enable_tools` | all | ஒன்று அல்லது அதற்கு மேற்பட்ட குழுக்களின் மறைக்கப்பட்ட கருவிகளைக் காட்டுதல் |

## MCP Resources {#mcp-resources}

கருவிகளுடன் கூடுதலாக, சர்வர் நேரடி session நிலையை MCP resources ஆகவும் வெளிப்படுத்துகிறது. முழுமையான குறிப்புக்கு [Resources](./mcp/resources) பார்க்கவும்.

| Resource URI | விளக்கம் |
|-------------|-------------|
| `wdio://sessions` | அனைத்து sessions-இன் அட்டவணை |
| `wdio://session/current/elements` | ஊடாடக்கூடிய எலிமெண்ட்கள் (ஸ்கிரீன்ஷாட்டை விட இதற்கு முன்னுரிமை தரவும்) |
| `wdio://session/current/screenshot` | base64 வடிவில் ஸ்கிரீன்ஷாட் |
| `wdio://session/current/accessibility` | Accessibility tree |
| `wdio://session/current/cookies` | உலாவி cookies |
| `wdio://session/current/tabs` | திறந்திருக்கும் உலாவி tabs |
| `wdio://session/current/contexts` | கிடைக்கும் மொபைல் contexts |
| `wdio://session/current/context` | செயலில் உள்ள மொபைல் context |
| `wdio://session/current/app-state/{bundleId}` | மொபைல் செயலியின் வாழ்க்கைச் சுழற்சி நிலை |
| `wdio://session/current/geolocation` | தற்போதைய GPS மேலெழுதல் |
| `wdio://session/current/logs` | Session logs (browser console, logcat, crashlog) |
| `wdio://session/current/capabilities` | மூல WebDriver capabilities |
| `wdio://session/current/code` | உருவாக்கப்பட்ட WebdriverIO JS |
| `wdio://session/current/steps` | Session படிகளின் பதிவு |
| `wdio://session/{sessionId}/code` | முந்தைய session-க்காக உருவாக்கப்பட்ட JS |
| `wdio://session/{sessionId}/steps` | முந்தைய session-இன் படிகள் |
| `wdio://browserstack/local-binary` | BrowserStack Local அமைவு வழிமுறைகள் |
| `wdio://saucelabs/local-binary` | Sauce Connect Proxy அமைவு வழிமுறைகள் |
| `wdio://testmu/local-binary` | TestMu Tunnel அமைவு வழிமுறைகள் |
| `wdio://testingbot/local-binary` | TestingBot Tunnel அமைவு வழிமுறைகள் |

## தானியங்கி கையாளுதல் {#automatic-handling}

### அனுமதிகள் {#permissions}

இயல்பாக, MCP சர்வர் செயலி அனுமதிகளைத் தானாக வழங்குகிறது (`autoGrantPermissions: true`). இதனால் தானியக்கத்தின் போது அனுமதி உரையாடல்களைக் கைமுறையாகக் கையாள வேண்டிய அவசியம் இல்லை.

### கணினி Alerts {#system-alerts}

கணினி alerts ("Allow notifications?" போன்றவை) இயல்பாகத் தானாக ஏற்றுக்கொள்ளப்படுகின்றன (`autoAcceptAlerts: true`). அதற்குப் பதிலாக அவற்றை நிராகரிக்க `autoDismissAlerts: true` மூலம் கட்டமைக்கலாம்.

## Transport {#transport}

இயல்பாக, சர்வர் **stdio** வழியாக இயங்குகிறது (AI client-ஆல் subprocess ஆகத் தொடங்கப்படுகிறது). Subprocess-அடிப்படையிலான MCP-ஐ ஆதரிக்காத clients-க்கு (llama.cpp, Codex secure mode), **HTTP transport**-ஐப் பயன்படுத்தவும்:

```bash
npx @wdio/mcp --http --port 3000
```

`--allowedHosts` மற்றும் `--allowedOrigins` உட்பட முழு விருப்பங்களுக்கு [Transport](./mcp/transport) பார்க்கவும்.

## செயல்திறன் மேம்படுத்தல் {#performance-optimization}

திறமையான AI உதவியாளர் தொடர்புக்காக MCP சர்வர் மேம்படுத்தப்பட்டுள்ளது:

-   **TOON வடிவம்**: குறைந்தபட்ச token பயன்பாட்டிற்காக Token-Oriented Object Notation-ஐப் பயன்படுத்துகிறது
-   **XML பாகுபடுத்தல்**: மொபைல் எலிமெண்ட் கண்டறிதல் 2 HTTP அழைப்புகளை மட்டுமே பயன்படுத்துகிறது (பாரம்பரிய முறையில் 600+)
-   **ஸ்கிரீன்ஷாட் சுருக்கம்**: படங்கள் அதிகபட்சம் 1MB ஆகத் தானாகச் சுருக்கப்படுகின்றன
-   **Viewport வடிகட்டல்**: இயல்பாகத் தெரியும் எலிமெண்ட்கள் மட்டுமே திருப்பி அனுப்பப்படுகின்றன
-   **Pagination**: பதில் அளவைக் குறைக்கப் பெரிய எலிமெண்ட் பட்டியல்களை pagination செய்யலாம்

## பிழை கையாளுதல் {#error-handling}

அனைத்து கருவிகளும் வலுவான பிழை கையாளுதலுடன் வடிவமைக்கப்பட்டுள்ளன:

-   பிழைகள் உரை உள்ளடக்கமாகத் திருப்பி அனுப்பப்படுகின்றன (ஒருபோதும் throw செய்யப்படுவதில்லை), இதனால் MCP protocol நிலைத்தன்மை பராமரிக்கப்படுகிறது
-   விளக்கமான பிழைச் செய்திகள் சிக்கல்களைக் கண்டறிய உதவுகின்றன
-   தனிப்பட்ட செயல்பாடுகள் தோல்வியடைந்தாலும் session நிலை பாதுகாக்கப்படுகிறது

## பயன்பாட்டுச் சூழல்கள் {#use-cases}

### தர உறுதி {#quality-assurance}

-   AI-இயக்கப்படும் சோதனை வழக்கு இயக்கம்
-   ஸ்கிரீன்ஷாட்கள் மூலம் காட்சி regression சோதனை
-   Accessibility tree பகுப்பாய்வு மூலம் அணுகல்தன்மை தணிக்கை

### வலை Scraping & தரவுப் பிரித்தெடுத்தல் {#web-scraping--data-extraction}

-   சிக்கலான பல-பக்க ஓட்டங்களில் வழிசெலுத்துதல்
-   மாறும் உள்ளடக்கத்திலிருந்து கட்டமைக்கப்பட்ட தரவைப் பிரித்தெடுத்தல்
-   அங்கீகாரம் மற்றும் session நிர்வாகத்தைக் கையாளுதல்

### மொபைல் செயலி சோதனை {#mobile-app-testing}

-   பல்தள சோதனை தானியக்கம் (iOS + Android)
-   Onboarding ஓட்டச் சரிபார்ப்பு
-   Deep linking மற்றும் வழிசெலுத்தல் சோதனை

### ஒருங்கிணைப்புச் சோதனை {#integration-testing}

-   முழுமையான (end-to-end) பணிப்பாய்வுச் சோதனை
-   API + UI ஒருங்கிணைப்புச் சரிபார்ப்பு
-   பல்தள நிலைத்தன்மைச் சோதனைகள்

## சிக்கல் தீர்வு {#troubleshooting}

### உலாவி தொடங்கவில்லை {#browser-wont-start}

-   இலக்கு உலாவி நிறுவப்பட்டுள்ளதா என்பதை உறுதிசெய்யவும்
-   இயல்புநிலை debugging port-ஐ (9222) வேறு எந்த process-உம் பயன்படுத்தவில்லை என்பதைச் சரிபார்க்கவும்
-   காட்சிச் சிக்கல்கள் ஏற்பட்டால் headless முறையை முயற்சிக்கவும்

### Appium இணைப்பு தோல்வியடைந்தது {#appium-connection-failed}

-   Appium சர்வர் இயங்குகிறதா என்பதைச் சரிபார்க்கவும் (`appium`)
-   `appiumConfig`-இல் உள்ள Appium host மற்றும் port-ஐச் சரிபார்க்கவும்
-   பொருத்தமான டிரைவர் நிறுவப்பட்டுள்ளதா என்பதை உறுதிசெய்யவும் (`appium driver list`)

### iOS Simulator சிக்கல்கள் {#ios-simulator-issues}

-   Xcode நிறுவப்பட்டு, புதுப்பித்த நிலையில் உள்ளதா என்பதை உறுதிசெய்யவும்
-   Simulators கிடைக்கின்றனவா என்பதைச் சரிபார்க்கவும் (`xcrun simctl list devices`)
-   உண்மையான சாதனங்களுக்கு, UDID சரியானதா என்பதைச் சரிபார்க்கவும்

### Android Emulator சிக்கல்கள் {#android-emulator-issues}

-   Android SDK சரியாகக் கட்டமைக்கப்பட்டுள்ளதா என்பதை உறுதிசெய்யவும்
-   Emulator இயங்குகிறதா என்பதைச் சரிபார்க்கவும் (`adb devices`)
-   `ANDROID_HOME` சூழல் மாறி அமைக்கப்பட்டுள்ளதா என்பதைச் சரிபார்க்கவும்

## ஆதாரங்கள் {#resources}

-   [Tools Reference](./mcp/tools) - கிடைக்கும் கருவிகளின் முழுமையான பட்டியல்
-   [Resources Reference](./mcp/resources) - நேரடி session நிலைக்கான MCP resources
-   [Selectors Guide](./mcp/selectors) - செலக்டர் தொடரியல் ஆவணங்கள்
-   [Configuration](./mcp/configuration) - கட்டமைப்பு விருப்பங்கள்
-   [Transport](./mcp/transport) - HTTP transport அமைவு
-   [Cloud Providers](./mcp/cloud-providers) - BrowserStack, Sauce Labs, TestMu மற்றும் TestingBot கிளவுட் ஒருங்கிணைப்பு
-   [FAQ](./mcp/faq) - அடிக்கடி கேட்கப்படும் கேள்விகள்
-   [GitHub Repository](https://github.com/webdriverio/mcp) - மூலக் குறியீடு மற்றும் issues
-   [NPM Package](https://www.npmjs.com/package/@wdio/mcp) - npm-இல் உள்ள பேக்கேஜ்
-   [Model Context Protocol](https://modelcontextprotocol.io/) - MCP விவரக்குறிப்பு