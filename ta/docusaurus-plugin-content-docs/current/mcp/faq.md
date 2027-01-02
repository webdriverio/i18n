---
id: faq
title: அடிக்கடி கேட்கப்படும் கேள்விகள்
description: "உலாவி மற்றும் மொபைல் ஆட்டோமேஷனுக்கான WebdriverIO MCP சர்வரை நிறுவுதல், பயன்படுத்துதல் மற்றும் சிக்கல்களைத் தீர்த்தல் பற்றிய பொதுவான கேள்விகளுக்கான பதில்களைக் கண்டறியுங்கள்."
---

WebdriverIO MCP பற்றி அடிக்கடி கேட்கப்படும் கேள்விகள்.

## பொதுவானவை {#general}

### MCP என்றால் என்ன? {#what-is-mcp}

MCP (Model Context Protocol) என்பது Claude போன்ற AI உதவியாளர்கள் வெளிப்புறக் கருவிகள் மற்றும் சேவைகளுடன் தொடர்பு கொள்ள உதவும் ஒரு திறந்த நெறிமுறை ஆகும். Claude Desktop மற்றும் Claude Code-க்கு உலாவி மற்றும் மொபைல் ஆட்டோமேஷன் திறன்களை வழங்க WebdriverIO MCP இந்த நெறிமுறையைச் செயல்படுத்துகிறது.

### WebdriverIO MCP மூலம் நான் எதை ஆட்டோமேட் செய்ய முடியும்? {#what-can-i-automate-with-webdriverio-mcp}

நீங்கள் ஆட்டோமேட் செய்யக்கூடியவை:
-   **டெஸ்க்டாப் உலாவிகள்** (Chrome, Firefox, Edge, Safari) - வழிசெலுத்தல், கிளிக் செய்தல், தட்டச்சு செய்தல், ஸ்கிரீன்ஷாட்கள்
-   **iOS செயலிகள்** - சிமுலேட்டர்கள் அல்லது உண்மையான சாதனங்களில்
-   **Android செயலிகள்** - எமுலேட்டர்கள் அல்லது உண்மையான சாதனங்களில்
-   **ஹைப்ரிட் செயலிகள்** - நேட்டிவ் மற்றும் வெப் சூழல்களுக்கு இடையே மாறுதல்
-   **கிளவுட் சாதனங்கள்** - BrowserStack, Sauce Labs, TestMu, TestingBot மற்றும் Digital.ai சாதன கிளவுடுகள் வழியாக

### நான் குறியீடு எழுத வேண்டுமா? {#do-i-need-to-write-code}

இல்லை! அதுதான் MCP-யின் முக்கிய நன்மை. நீங்கள் என்ன செய்ய விரும்புகிறீர்கள் என்பதை இயல்பான மொழியில் விவரிக்கலாம், Claude அந்தப் பணியை நிறைவேற்ற பொருத்தமான கருவிகளைப் பயன்படுத்தும்.

**எடுத்துக்காட்டு ப்ராம்ப்ட்கள்:**
-   "Open Chrome and navigate to webdriver.io"
-   "Click the Get Started button"
-   "Take a screenshot of the current page"
-   "Start my iOS app and log in as test user"

## நிறுவுதல் & அமைப்பு {#installation--setup}

### WebdriverIO MCP-ஐ எப்படி நிறுவுவது? {#how-do-i-install-webdriverio-mcp}

இதைத் தனியாக நிறுவ வேண்டிய அவசியமில்லை. உங்கள் ஹார்னஸில் கட்டமைக்கும்போது MCP சர்வர் npx வழியாகத் தானாகவே இயங்கும். இதை உங்கள் config-இல் சேர்க்கவும்:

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

### Claude Desktop config கோப்பு எங்கே உள்ளது? {#where-is-the-claude-desktop-config-file}

-   **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
-   **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

### உலாவி ஆட்டோமேஷனுக்கு Appium தேவையா? {#do-i-need-appium-for-browser-automation}

இல்லை. உலாவி ஆட்டோமேஷனுக்கு இலக்கு உலாவி நிறுவப்பட்டிருந்தால் மட்டுமே போதும். WebdriverIO டிரைவர் நிர்வாகத்தைத் தானாகவே கையாளுகிறது.

### மொபைல் ஆட்டோமேஷனுக்கு Appium தேவையா? {#do-i-need-appium-for-mobile-automation}

ஆம். மொபைல் ஆட்டோமேஷனுக்குத் தேவையானவை:
1. Appium சர்வர் இயங்கிக்கொண்டிருக்க வேண்டும் (`npm install -g appium && appium`)
2. பிளாட்ஃபார்ம் டிரைவர்கள் நிறுவப்பட்டிருக்க வேண்டும் (iOS-க்கு `appium driver install xcuitest`, Android-க்கு `appium driver install uiautomator2`)
3. பொருத்தமான டெவலப்மென்ட் கருவிகள் (iOS-க்கு Xcode, Android-க்கு Android SDK)

## உலாவி ஆட்டோமேஷன் {#browser-automation}

### எந்த உலாவிகள் ஆதரிக்கப்படுகின்றன? {#which-browsers-are-supported}

Chrome, Firefox, Edge மற்றும் Safari அனைத்தும் ஆதரிக்கப்படுகின்றன. `start_session`-இல் `browser` அளவுருவைப் பயன்படுத்தவும்:

```text
"Start a Firefox session"
"Start Chrome in headless mode"
```

### உலாவியை headless பயன்முறையில் இயக்க முடியுமா? {#can-i-run-the-browser-in-headless-mode}

ஆம். Headless என்பதே இயல்புநிலை (`headless: true`). உலாவியைப் பார்க்க விரும்பினால், headed பயன்முறையில் இயக்குமாறு Claude-இடம் கேளுங்கள்:

"Start Chrome in headed mode (not headless)"

### உலாவி சாளரத்தின் அளவை அமைக்க முடியுமா? {#can-i-set-the-browser-window-size}

ஆம். உலாவியைத் தொடங்கும்போது பரிமாணங்களைக் குறிப்பிடலாம்:

"Start Chrome with a window size of 1920x1080"

ஆதரிக்கப்படும் பரிமாணங்கள்: அகலம் 400–3840 பிக்சல்கள், உயரம் 400–2160 பிக்சல்கள். இயல்புநிலை 1280×800.

### உலாவியைத் தொடங்கி ஒரே படியில் வழிசெலுத்த முடியுமா? {#can-i-start-the-browser-and-navigate-in-one-step}

ஆம்! `navigationUrl` அளவுருவைப் பயன்படுத்தவும்:

"Start Chrome and navigate to https://webdriver.io"

உலாவியைத் தொடங்கிவிட்டுத் தனியாக வழிசெலுத்துவதை விட இது அதிகத் திறன் வாய்ந்தது.

### ஸ்கிரீன்ஷாட்களை எப்படி எடுப்பது? {#how-do-i-take-screenshots}

வெறுமனே கேளுங்கள்:

"Take a screenshot of the current page"

ஸ்கிரீன்ஷாட்கள் தானாகவே மேம்படுத்தப்படுகின்றன:
- அதிகபட்சம் 2000px பரிமாணத்திற்கு அளவிடப்படுகிறது
- அதிகபட்சம் 1MB கோப்பு அளவிற்குச் சுருக்கப்படுகிறது
- வடிவம்: PNG அல்லது JPEG (சிறந்த தரத்திற்காகத் தானாகத் தேர்ந்தெடுக்கப்படுகிறது)

### iframe-களுடன் தொடர்பு கொள்ள முடியுமா? {#can-i-interact-with-iframes}

ஆம். CSS அல்லது XPath செலக்டர் மூலம் ஒரு iframe-க்குள் மாற `switch_frame` கருவியைப் பயன்படுத்தவும். நீங்கள் மீண்டும் மாறும் வரை அடுத்தடுத்த கருவிகள் மாற்றப்பட்ட ஃப்ரேமுக்குள் செயல்படும். மேல்நிலை ஃப்ரேமுக்குத் திரும்ப, செலக்டரைத் தவிர்க்கவும். iframe-கள் முதன்மைப் பக்கத்தின் அதே origin-இல் இருக்க வேண்டும்.

### தனிப்பயன் JavaScript-ஐ இயக்க முடியுமா? {#can-i-execute-custom-javascript}

ஆம்! `execute_script` கருவியைப் பயன்படுத்தவும்:

"Execute script to get the page title"
"Execute script: return document.querySelectorAll('button').length"

### ஏற்கனவே உள்ள Chrome அமர்வுடன் இணைக்க முடியுமா? {#can-i-attach-to-an-existing-chrome-session}

ஆம். முதலில் `launch_chrome`-ஐப் பயன்படுத்தவும் (ரிமோட் டீபக்கிங்குடன் Chrome-ஐத் திறக்கும்), பின்னர் `attach: true` உடன் `start_session`-ஐப் பயன்படுத்தவும்.

"Launch Chrome with remote debugging, then attach to it"

### பல டேப்களுடன் வேலை செய்ய முடியுமா? {#can-i-work-with-multiple-tabs}

ஆம். திறந்துள்ள டேப்களைப் பட்டியலிட `get_tabs`-ஐயும், குறிப்பிட்ட ஒன்றில் கவனம் செலுத்த `switch_tab`-ஐயும் பயன்படுத்தவும்:

"Get all open tabs"
"Switch to the tab at index 1"

## மொபைல் ஆட்டோமேஷன் {#mobile-automation}

### iOS அல்லது Android அமர்வை எப்படித் தொடங்குவது? {#how-do-i-start-an-ios-or-android-session}

பொருத்தமான பிளாட்ஃபார்முடன் `start_session`-ஐப் பயன்படுத்தவும்:

"Start my iOS app located at /path/to/MyApp.app on the iPhone 15 simulator"

"Start my Android app at /path/to/app.apk on the Pixel 7 emulator"

அல்லது ஏற்கனவே நிறுவப்பட்ட செயலிக்கு:

"Start the app with noReset enabled on the iPhone 15 simulator"

### உண்மையான சாதனங்களில் சோதிக்க முடியுமா? {#can-i-test-on-real-devices}

ஆம்! உண்மையான சாதனங்களுக்கு, சாதனத்தின் UDID தேவைப்படும்:

-   **iOS:** சாதனத்தை இணைத்து, Finder-ஐத் திறந்து, சாதனத்தைக் கிளிக் செய்து, UDID-ஐக் காண serial number-ஐக் கிளிக் செய்யவும்
-   **Android:** டெர்மினலில் `adb devices`-ஐ இயக்கவும்

பின்னர் கேளுங்கள்:

"Start my iOS app on the real device with UDID abc123..."

### அனுமதி உரையாடல்களை எப்படிக் கையாள்வது? {#how-do-i-handle-permission-dialogs}

இயல்பாக, அனுமதிகள் தானாகவே வழங்கப்படுகின்றன (`autoGrantPermissions: true`). அனுமதி ஓட்டங்களைச் சோதிக்க வேண்டுமெனில், இதை முடக்கலாம்:

"Start my app without automatically granting permissions"

### எந்தச் சைகைகள் ஆதரிக்கப்படுகின்றன? {#what-gestures-are-supported}

-   **Tap:** எலிமென்ட்கள் அல்லது ஆயத்தொலைவுகளில் தட்டுதல் (`tap_element`)
-   **Swipe:** மேலே, கீழே, இடது அல்லது வலதுபுறம் ஸ்வைப் செய்தல் (`swipe`)
-   **Drag and Drop:** ஒரு எலிமென்டிலிருந்து மற்றொன்றுக்கு அல்லது ஆயத்தொலைவுகளுக்கு இழுத்தல் (`drag_and_drop`)

`long_press` ஒரு கருவி அல்ல. Appium `mobile:` long-press கட்டளையை `execute_script` மூலம் இயக்கவும்.

### மொபைல் செயலிகளில் எப்படி ஸ்க்ரோல் செய்வது? {#how-do-i-scroll-in-mobile-apps}

ஸ்வைப் சைகைகளைப் பயன்படுத்தவும்:

"Swipe up to scroll down"
"Swipe down to scroll up"

### சாதனத்தைச் சுழற்ற முடியுமா? {#can-i-rotate-the-device}

ஆம்:

"Rotate the device to landscape"
"Rotate the device to portrait"

### ஹைப்ரிட் செயலிகளை எப்படிக் கையாள்வது? {#how-do-i-handle-hybrid-apps}

webview-கள் கொண்ட செயலிகளுக்கு, நீங்கள் சூழல்களை மாற்றலாம்:

"Get available contexts"
"Switch to the webview context"
"Switch back to native context"

### Appium மொபைல் கட்டளைகளை இயக்க முடியுமா? {#can-i-execute-appium-mobile-commands}

ஆம்! `execute_script` கருவியைப் பயன்படுத்தவும்:

```text
Execute script "mobile: pressKey" with args [{ keycode: 4 }]  // Android-இல் BACK-ஐ அழுத்தவும்
Execute script "mobile: activateApp" with args [{ bundleId: "com.example.app" }]
Execute script "mobile: terminateApp" with args [{ bundleId: "com.example.app" }]
```

## எலிமென்ட் தேர்வு {#element-selection}

### எந்த எலிமென்டுடன் தொடர்பு கொள்ள வேண்டும் என்பது AI உதவியாளருக்கு எப்படித் தெரியும்? {#how-does-the-ai-assistant-know-which-element-to-interact-with}

பக்கம்/திரையில் உள்ள ஊடாடும் எலிமென்ட்களை அடையாளம் காண இது `wdio://session/current/elements` resource-ஐ அல்லது, மொபைல் மற்றும் Electron-இல், `get_elements` கருவியைப் பயன்படுத்துகிறது. ஒவ்வொரு எலிமென்டும் பயன்படுத்தத் தயாரான செலக்டர்களுடன் வருகிறது. உலாவிகளில், `snapshot` அதே காட்சியை refs கொண்ட accessibility tree-ஆக வழங்குகிறது.

### பக்கத்தில் அதிகமான எலிமென்ட்கள் இருந்தால் என்ன செய்வது? {#what-if-there-are-too-many-elements-on-the-page}

பெரிய எலிமென்ட் பட்டியல்களை நிர்வகிக்க pagination-ஐப் பயன்படுத்தவும்:

"Get the first 20 elements"
"Get elements with offset 20 and limit 20"

எலிமென்ட்களில் வழிசெலுத்த உதவ, பதிலில் `total`, `showing` மற்றும் `hasMore` அடங்கும்.

### Claude தவறான எலிமென்டைக் கிளிக் செய்தால் என்ன செய்வது? {#what-if-claude-clicks-the-wrong-element}

நீங்கள் இன்னும் குறிப்பாகக் கூறலாம்:

-   சரியான உரையை வழங்கவும்: "Click the button that says 'Submit Order'"
-   செலக்டரை வழங்கவும்: "Click the element with selector #submit-btn"
-   accessibility ID-ஐ வழங்கவும்: "Click the element with accessibility ID loginButton"

### மொபைலுக்குச் சிறந்த செலக்டர் உத்தி எது? {#whats-the-best-selector-strategy-for-mobile}

1. **Accessibility ID** (சிறந்தது) - `~loginButton`
2. **Resource ID** (Android) - `id=login_button`
3. **Predicate String** (iOS) - `-ios predicate string:label == "Login"`
4. **XPath** (கடைசி வழி) - மெதுவானது, ஆனால் எல்லா இடங்களிலும் வேலை செய்யும்

### accessibility tree என்றால் என்ன, அதை எப்போது பயன்படுத்த வேண்டும்? {#what-is-the-accessibility-tree-and-when-should-i-use-it}

accessibility tree பக்க எலிமென்ட்கள் பற்றிய சொற்பொருள் தகவல்களை (roles, names, states) வழங்குகிறது. உலாவிகளில், `snapshot` அதை refs உடன் வழங்குகிறது. இதைப் பயன்படுத்த வேண்டிய சந்தர்ப்பங்கள்:
- உரை அல்லது accessibility role (button, link, textbox போன்றவை) மூலம் எலிமென்ட்களைக் கண்டறிய வேண்டியிருக்கும்போது
- எலிமென்ட்கள் பற்றிய விரிவான சொற்பொருள் தகவல்கள் தேவைப்படும்போது

`get_accessibility_tree` Electron அமர்வுகளுக்கு மட்டுமே பட்டியலிடப்பட்டுள்ளது. role மூலம் வடிகட்ட அங்கே இதைப் பயன்படுத்தவும்:

"Get accessibility tree filtered to button and link roles"

## அமர்வு நிர்வாகம் {#session-management}

### ஒரே நேரத்தில் பல அமர்வுகளை வைத்திருக்க முடியுமா? {#can-i-have-multiple-sessions-at-once}

ஆம். ஒவ்வொரு அமர்வுக்கும் ஒரு `name` கொடுங்கள், மேலும் இயல்புநிலை அமர்வு தொடர்ந்து இயங்கும்படி கூடுதல் அமர்வுகளை `onExisting: "keep"` உடன் தொடங்குங்கள். எந்தக் கருவியிலும் `session: "<name>"` மூலம் ஒரு அமர்வை இலக்காகக் கொள்ளுங்கள். பெயரிடப்பட்ட அமர்வை நீங்கள் இலக்காகக் கொள்ளும்போது அல்லது ஒன்றுக்கு மேற்பட்ட அமர்வுகள் இயங்கும்போது, அதன் முடிவுகள் `[session: <name> (<id8>)]` உடன் தொடங்கும்.

"Start a Firefox session named admin and keep the Chrome session running"

### ஒரு அமர்வை மூடும்போது என்ன நடக்கும்? {#what-happens-when-i-close-a-session}

இது அமர்வு வகை மற்றும் அமைப்புகளைப் பொறுத்தது:

-   **உலாவி:** உலாவி முழுமையாக மூடப்படும்
-   **`noReset: false` உடன் மொபைல்:** செயலி நிறுத்தப்படும்
-   **`noReset: true` உடன் அல்லது `appPath` இல்லாத மொபைல்:** செயலி திறந்தே இருக்கும் (அமர்வு தானாகவே detach ஆகும்)

### அமர்வுகளுக்கு இடையே செயலியின் நிலையைப் பாதுகாக்க முடியுமா? {#can-i-preserve-app-state-between-sessions}

ஆம்! `noReset` விருப்பத்தைப் பயன்படுத்தவும்:

"Start my app with noReset enabled"

இது உள்நுழைவு நிலை, விருப்பத்தேர்வுகள் மற்றும் பிற செயலித் தரவைப் பாதுகாக்கிறது.

### close மற்றும் detach இடையே உள்ள வேறுபாடு என்ன? {#whats-the-difference-between-close-and-detach}

-   **Close:** உலாவி/செயலியை முழுமையாக நிறுத்துகிறது
-   **Detach:** ஆட்டோமேஷனைத் துண்டிக்கிறது, ஆனால் உலாவி/செயலியை இயக்கத்தில் வைத்திருக்கிறது

ஆட்டோமேஷனுக்குப் பிறகு நிலையை நீங்களே கைமுறையாக ஆய்வு செய்ய விரும்பும்போது Detach பயனுள்ளதாக இருக்கும்.

### டீபக்கிங்கின்போது எனது அமர்வு தொடர்ந்து timeout ஆகிறது {#my-session-keeps-timing-out-during-debugging}

கட்டளை timeout-ஐ அதிகரிக்கவும்:

"Start my app with newCommandTimeout of 300 seconds"

இயல்புநிலை 300 வினாடிகள். மிக நீண்ட டீபக்கிங் அமர்வுகளுக்கு, 600 வினாடிகளை முயற்சிக்கவும்.

## சிக்கல் தீர்த்தல் {#troubleshooting}

### "Session not found" பிழை {#session-not-found-error}

செயலில் உள்ள அமர்வு எதுவும் இல்லை என்பதை இது குறிக்கிறது. முதலில் ஒரு உலாவி அல்லது செயலி அமர்வைத் தொடங்கவும்:

"Start Chrome and navigate to google.com"

### "Element not found" பிழை {#element-not-found-error}

எலிமென்ட் தெரியாமல் இருக்கலாம் அல்லது வேறு செலக்டரைக் கொண்டிருக்கலாம். இவற்றை முயற்சிக்கவும்:

1. முதலில் தெரியும் அனைத்து எலிமென்ட்களையும் பெறுமாறு Claude-இடம் கேட்பது
2. இன்னும் குறிப்பான செலக்டரை வழங்குவது
3. பக்கம்/செயலி முழுமையாக ஏற்றப்படும் வரை காத்திருப்பது
4. திரைக்கு வெளியே உள்ள எலிமென்ட்களைத் தேடுவது: மொபைல் அல்லது Electron-இல், `inViewportOnly: false` உடன் `get_elements`-ஐப் பயன்படுத்தவும். உலாவிகளில், நீங்கள் `viewport: true` அனுப்பாத வரை `snapshot` viewport-க்கு மட்டுப்படுத்தப்படாது.

### உலாவி தொடங்கவில்லை {#browser-wont-start}

1. இலக்கு உலாவி நிறுவப்பட்டுள்ளதா என உறுதிசெய்யவும்
2. வேறு ஏதேனும் செயல்முறை டீபக்கிங் போர்ட்டை (9222) பயன்படுத்துகிறதா எனச் சரிபார்க்கவும்
3. headless பயன்முறையை முயற்சிக்கவும்

### Appium இணைப்பு தோல்வியடைந்தது {#appium-connection-failed}

மொபைல் ஆட்டோமேஷனைத் தொடங்கும்போது இதுவே மிகவும் பொதுவான சிக்கல்.

1. **Appium இயங்குகிறதா எனச் சரிபார்க்கவும்**: `curl http://localhost:4723/status`
2. தேவைப்பட்டால் Appium-ஐத் தொடங்கவும்: `appium`
3. உங்கள் Appium இணைப்பு சர்வருடன் பொருந்துகிறதா எனச் சரிபார்க்கவும் (`start_session`-இல் `appiumConfig`-ஐப் பயன்படுத்தவும்)
4. டிரைவர்கள் நிறுவப்பட்டுள்ளதா என உறுதிசெய்யவும்: `appium driver list --installed`

:::tip
மொபைல் அமர்வுகளைத் தொடங்குவதற்கு முன் Appium இயங்கிக்கொண்டிருப்பது MCP சர்வருக்குத் தேவை. முதலில் Appium-ஐத் தொடங்குவதை உறுதிசெய்யவும்:
```sh
appium
```
எதிர்காலப் பதிப்புகளில் தானியங்கி Appium சேவை நிர்வாகம் சேர்க்கப்படலாம்.
:::

### iOS Simulator தொடங்கவில்லை {#ios-simulator-wont-start}

1. Xcode நிறுவப்பட்டுள்ளதா என உறுதிசெய்யவும்: `xcode-select --install`
2. கிடைக்கும் சிமுலேட்டர்களைப் பட்டியலிடவும்: `xcrun simctl list devices`
3. Console.app-இல் குறிப்பிட்ட சிமுலேட்டர் பிழைகளைச் சரிபார்க்கவும்

### Android Emulator தொடங்கவில்லை {#android-emulator-wont-start}

1. `ANDROID_HOME`-ஐ அமைக்கவும்: `export ANDROID_HOME=$HOME/Library/Android/sdk`
2. எமுலேட்டர்களைச் சரிபார்க்கவும்: `emulator -list-avds`
3. எமுலேட்டரைக் கைமுறையாகத் தொடங்கவும்: `emulator -avd <avd-name>`
4. சாதனம் இணைக்கப்பட்டுள்ளதா எனச் சரிபார்க்கவும்: `adb devices`

### ஸ்கிரீன்ஷாட்கள் வேலை செய்யவில்லை {#screenshots-arent-working}

1. மொபைலுக்கு, அமர்வு செயலில் உள்ளதா என உறுதிசெய்யவும்
2. உலாவிக்கு, வேறு பக்கத்தை முயற்சிக்கவும் (சில பக்கங்கள் ஸ்கிரீன்ஷாட்களைத் தடுக்கின்றன)
3. பிழைகளுக்கு Claude Desktop பதிவுகளைச் சரிபார்க்கவும்

ஸ்கிரீன்ஷாட்கள் தானாகவே அதிகபட்சம் 1MB-க்குச் சுருக்கப்படுகின்றன, எனவே பெரிய ஸ்கிரீன்ஷாட்கள் வேலை செய்யும், ஆனால் தரம் குறைவாக இருக்கலாம்.

## செயல்திறன் {#performance}

### மொபைல் ஆட்டோமேஷன் ஏன் மெதுவாக உள்ளது? {#why-is-mobile-automation-slow}

மொபைல் ஆட்டோமேஷனில் அடங்குபவை:
1. Appium சர்வருடன் நெட்வொர்க் தொடர்பு
2. Appium சாதனம்/சிமுலேட்டருடன் தொடர்பு கொள்வது
3. சாதனத்தின் ரெண்டரிங் மற்றும் பதில்

வேகமான ஆட்டோமேஷனுக்கான குறிப்புகள்:
-   டெவலப்மென்டுக்கு உண்மையான சாதனங்களுக்குப் பதிலாக எமுலேட்டர்கள்/சிமுலேட்டர்களைப் பயன்படுத்தவும்
-   XPath-க்குப் பதிலாக accessibility ID-களைப் பயன்படுத்தவும்
-   எலிமென்ட் கண்டறிதலுக்கு `inViewportOnly: true`-ஐ இயக்கவும்
-   token பயன்பாட்டைக் குறைக்க pagination-ஐ (`limit`) பயன்படுத்தவும்

### எலிமென்ட் கண்டறிதலை எப்படி வேகப்படுத்துவது? {#how-can-i-speed-up-element-detection}

MCP சர்வர் ஏற்கனவே XML page source parsing-ஐப் பயன்படுத்தி எலிமென்ட் கண்டறிதலை மேம்படுத்துகிறது (பாரம்பரிய எலிமென்ட் வினவல்களுக்கான 600+ உடன் ஒப்பிடும்போது 2 HTTP அழைப்புகள்). கூடுதல் குறிப்புகள்:

-   திரைக்கு வெளியே உள்ள எலிமென்ட்களை வடிகட்ட `inViewportOnly: true`-ஐ அமைக்கவும்
-   `includeContainers: false`-ஐ அமைக்கவும் (இயல்புநிலை)
-   பெரிய திரைகளில் pagination-க்கு `limit` மற்றும் `offset`-ஐப் பயன்படுத்தவும்
-   அனைத்து எலிமென்ட்களையும் கண்டறிவதற்குப் பதிலாகக் குறிப்பிட்ட செலக்டர்களைப் பயன்படுத்தவும்

### ஸ்கிரீன்ஷாட்கள் மெதுவாக உள்ளன அல்லது தோல்வியடைகின்றன {#screenshots-are-slow-or-failing}

ஸ்கிரீன்ஷாட்கள் தானாகவே மேம்படுத்தப்படுகின்றன:
- 2000px-ஐ விடப் பெரியதாக இருந்தால் அளவு மாற்றப்படுகிறது
- 1MB-க்குக் கீழ் இருக்கும்படி சுருக்கப்படுகிறது
- PNG மிகப் பெரியதாக இருந்தால் JPEG-ஆக மாற்றப்படுகிறது

இந்த மேம்படுத்தல் செயலாக்க நேரத்தைக் குறைப்பதுடன், Claude படத்தைக் கையாள முடிவதை உறுதிசெய்கிறது.

## வரம்புகள் {#limitations}

### தற்போதைய வரம்புகள் என்ன? {#what-are-the-current-limitations}

-   **அமர்வுப் பெயர்கள்:** சர்வர் செயல்முறை இயங்கும் வரை மட்டுமே பெயரிடப்பட்ட அமர்வுகள் இருக்கும்
-   **iframe ஆதரவு:** same-origin iframe-கள் `switch_frame` வழியாக ஆதரிக்கப்படுகின்றன; உலாவி பாதுகாப்புக் கட்டுப்பாடுகள் காரணமாக cross-origin iframe-களை அணுக முடியாது
-   **கோப்புப் பதிவேற்றங்கள்:** கருவிகள் வழியாக நேரடியாக ஆதரிக்கப்படவில்லை
-   **ஆடியோ/வீடியோ:** மீடியா இயக்கத்துடன் தொடர்பு கொள்ள முடியாது
-   **உலாவி நீட்டிப்புகள்:** ஆதரிக்கப்படவில்லை

### இதை production சோதனைக்குப் பயன்படுத்த முடியுமா? {#can-i-use-this-for-production-testing}

WebdriverIO MCP ஊடாடும் AI-உதவியுடனான ஆட்டோமேஷனுக்காக வடிவமைக்கப்பட்டுள்ளது. production CI/CD சோதனைக்கு, முழுமையான நிரல் கட்டுப்பாட்டுடன் கூடிய WebdriverIO-வின் பாரம்பரிய test runner-ஐப் பயன்படுத்துவதைக் கருத்தில் கொள்ளுங்கள்.

## பாதுகாப்பு {#security}

### எனது தரவு பாதுகாப்பாக உள்ளதா? {#is-my-data-secure}

MCP சர்வர் உங்கள் கணினியில் உள்ளூரில் இயங்குகிறது. அனைத்து ஆட்டோமேஷனும் உள்ளூர் உலாவி/Appium இணைப்புகள் மூலம் நடைபெறுகிறது. நீங்கள் வெளிப்படையாக வழிசெலுத்துவதைத் தவிர வேறு எந்தத் தரவும் வெளிப்புற சர்வர்களுக்கு அனுப்பப்படுவதில்லை.

HTTP transport பயன்முறையைப் (`--http`) பயன்படுத்தும்போது, சர்வர் இயல்பாக `localhost`-இலிருந்து வரும் இணைப்புகளை மட்டுமே ஏற்கும்; அணுகலைக் கட்டுப்படுத்த `--allowedHosts` மற்றும் `--allowedOrigins`-ஐப் பயன்படுத்தவும். விவரங்களுக்கு [Transport](./transport)-ஐப் பார்க்கவும்.

### Claude எனது கடவுச்சொற்களை அணுக முடியுமா? {#can-claude-access-my-passwords}

Claude பக்க உள்ளடக்கத்தைப் பார்க்கவும் எலிமென்ட்களுடன் தொடர்பு கொள்ளவும் முடியும், ஆனால்:
-   `<input type="password">` புலங்களில் உள்ள கடவுச்சொற்கள் மறைக்கப்படுகின்றன
-   முக்கியமான நற்சான்றுகளை ஆட்டோமேட் செய்வதைத் தவிர்க்க வேண்டும்
-   ஆட்டோமேஷனுக்குச் சோதனைக் கணக்குகளைப் பயன்படுத்தவும்

## பங்களிப்பு {#contributing}

### நான் எப்படிப் பங்களிக்க முடியும்? {#how-can-i-contribute}

பின்வருவனவற்றுக்கு [GitHub repository](https://github.com/webdriverio/mcp)-ஐப் பார்வையிடவும்:
-   பிழைகளைப் புகாரளிக்க
-   அம்சங்களைக் கோர
-   pull requests-ஐச் சமர்ப்பிக்க

### எனக்கு எங்கே உதவி கிடைக்கும்? {#where-can-i-get-help}

-   [WebdriverIO Discord](https://discord.webdriver.io/)
-   [GitHub Issues](https://github.com/webdriverio/mcp/issues)
-   [WebdriverIO Documentation](https://webdriver.io/)