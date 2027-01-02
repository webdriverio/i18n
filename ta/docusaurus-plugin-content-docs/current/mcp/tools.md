---
id: tools
title: கருவிகள்
description: "அமர்வுகள், வழிசெலுத்தல், பக்க snapshot-கள், உறுப்பு ஊடாடல், Electron, mocking, திரைப்பிடிப்புகள், சைகைகள் மற்றும் ஆப் வாழ்க்கைச் சுழற்சிக்காக WebdriverIO MCP சர்வர் வழங்கும் கருவிகளைப் பாருங்கள்."
---

WebdriverIO MCP சர்வர் செயல்பாட்டின் அடிப்படையில் ஒழுங்கமைக்கப்பட்ட 42 கருவிகளை வழங்குகிறது. அவற்றில் எவை உங்கள் client-க்குத் தெரியும் என்பது செயலில் உள்ள அமர்வையும் நீங்கள் இயக்கும் குழுக்களையும் பொறுத்தது. எனவே ஒரு கருவி பட்டியலில் இருக்கும் என்று நம்புவதற்கு முன் [கருவிகளின் தெரிவுநிலை](#tool-visibility) பகுதியைப் படியுங்கள். ஒவ்வொரு பகுதியும் அதன் கருவிகளுக்குப் பொருந்தும் தளம் அல்லது குழுக் கட்டுப்பாடுகளைக் குறிப்பிடுகிறது.

`start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs` மற்றும் `enable_tools` தவிர மற்ற எல்லாக் கருவிகளும் விருப்பத்தேர்வான `session` argument-ஐயும் ஏற்கின்றன. இது ஒரு நேரடி அமர்வை, அது தொடங்கப்பட்ட `name` மூலமாகவோ அல்லது அதன் session ID மூலமாகவோ குறிக்கிறது. இயல்புநிலை அமர்வைப் பயன்படுத்த இதைத் தவிர்க்கலாம். நீங்கள் `session`-ஐ அனுப்பும்போது, அல்லது ஒன்றுக்கு மேற்பட்ட அமர்வுகள் நேரடியாக இருக்கும்போது, முடிவு `[session: admin (1a2b3c4d)]` போன்ற ஒரு வரியுடன் தொடங்கும்; இதன் மூலம் எந்த அமர்வு பதிலளித்தது என்பதை அறியலாம். அமர்வு இல்லாத கருவிகள் `session`-ஐ ஏற்பதில்லை, ஏனெனில் அவை ஒரு அமர்வை உருவாக்குகின்றன அல்லது எதையும் பயன்படுத்துவதில்லை.

## கருவிகளின் தெரிவுநிலை {#tool-visibility}

ஒவ்வொரு model கோரிக்கையுடனும் ஒவ்வொரு கருவி வரையறையும் அனுப்பப்படுகிறது, எனவே இன்னும் பொருந்த முடியாத கருவிகளை சர்வர் மறைக்கிறது. எவை பட்டியலிடப்படும் என்பதை மூன்று விஷயங்கள் தீர்மானிக்கின்றன.

**தளம்.** சில கருவிகள் குறிப்பிட்ட தளங்களில் மட்டுமே செயல்படும். பொருந்தும் தளத்தின் அமர்வு செயலில் இருக்கும்போது மட்டுமே அவை பட்டியலிடப்படும். எந்த அமர்வும் செயலில் இல்லாதபோது, browser தொகுப்பு பொருந்தும். கட்டுப்படுத்தப்பட்ட கருவிகள்:

| தளம்      | கருவிகள்                                                                                                                                                              |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `browser`     | `select_option`, `press_key`                                                                                                                                       |
| `electron`    | `execute_electron_script`, `trigger_electron_deeplink`, `get_accessibility_tree`, `get_elements`                                                                   |
| `ios`, `android` | `tap_element`, `swipe`, `drag_and_drop`, `switch_context`, `get_contexts`, `rotate_device`, `hide_keyboard`, `get_app_state`, `get_elements`                    |

மற்ற எல்லாக் கருவிகளும் எல்லாத் தளங்களிலும் பட்டியலிடப்படும். browser அமர்வுகளில் `get_elements` பட்டியலிடப்படாது, எனவே அங்கு அதற்குப் பதிலாக `wdio://session/current/elements` resource-ஐப் படியுங்கள். செயலில் உள்ள அமர்வுக்குப் பொருந்தாத கருவியை அழைத்தால், அது இயங்குவதற்குப் பதிலாக பிழையைத் தரும்.

**குழுக்கள்.** agent-களுக்கு அரிதாகவே தேவைப்படும் கருவிகள், அவற்றின் குழு `enable_tools` மூலம் இயக்கப்படும் வரை மறைக்கப்படும். ஒரு குழுவின் கருவிகள் தோன்ற, அவை தற்போதைய தளத்துடனும் பொருந்த வேண்டும்.

| குழு        | கருவிகள்                                                    | உள்ளடக்கம்                                                                                  |
| ------------ | -------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `mocks`      | `mock`, `get_mock_calls`, `manage_mock`                  | network கோரிக்கைகள் அல்லது Electron API-களை mock செய்தல்                                                  |
| `cookies`    | `get_cookies`, `set_cookie`, `delete_cookies`            | cookie-களைப் படித்தல், அமைத்தல் மற்றும் நீக்குதல்                                                            |
| `device`     | `emulate_device`, `set_geolocation`                      | தொலைபேசி அல்லது tablet-ஐ emulate செய்தல், இருப்பிடத்தைப் போலியாக்குதல்                                            |
| `extensions` | `open_web_extension`                                     | browser extension-ஐ நிறுவித் திறத்தல்                                                    |
| `attach`     | `launch_chrome`, `attach_session`                        | remote debugging உடன் Chrome-ஐத் தொடங்குதல், இயங்கும் WebDriver அல்லது Appium அமர்வுடன் இணைதல்    |
| `elements`   | `get_elements`                                           | எல்லைகளுடன் கூடிய மூல உறுப்புப் பட்டியல்                                                            |
| `cloud-apps` | `list_apps`, `upload_app`                                | BrowserStack, Sauce Labs, TestMu, TestingBot மற்றும் Digital.ai-இல் mobile ஆப்களைப் பதிவேற்றுதல் மற்றும் பட்டியலிடுதல் |

**அனைத்தும் தொடக்கத்திலேயே.** சில client-கள் கருவிப் பட்டியல் மாற்ற அறிவிப்புகளைப் புறக்கணிக்கின்றன. அவற்றுக்கு, சர்வர் சூழலில் `WDIO_MCP_TOOLS=all` என அமையுங்கள். அப்போது ஒவ்வொரு கருவியும் தொடக்கத்திலிருந்தே பட்டியலிடப்படும், மேலும் மேலே உள்ள தள மற்றும் குழு விதிகள் எதையும் மறைக்காது. இந்த முறையில் `enable_tools` பதிவு செய்யப்படுவதே இல்லை, எனவே சர்வர் 42-க்குப் பதிலாக 41 கருவிகளை வழங்குகிறது. செயலில் உள்ள அமர்வுக்குப் பொருந்தாத கருவிக்கான அழைப்புகள் இன்னும் பிழையையே தரும்.

### `enable_tools` {#enable_tools}

ஒன்று அல்லது அதற்கு மேற்பட்ட குழுக்களின் கருவிகளைப் பட்டியலில் சேர்க்கிறது. இயக்கப்பட்ட குழுக்கள் சர்வர் process-இன் மீதமுள்ள காலம் முழுவதும் இயக்கத்திலேயே இருக்கும், மேலும் கருவிப் பட்டியல் மாற்றங்களை மதிக்கும் client-களில் கருவிகள் உடனடியாகத் தோன்றும். படிக்க மட்டும், அமர்வு தேவையில்லை.

| அளவுரு | வகை                                                                                              | தேவை | விளக்கம்                                            |
| --------- | ------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------ |
| `groups`  | array of `"mocks" \| "cookies" \| "device" \| "extensions" \| "attach" \| "elements" \| "cloud-apps"` | ✓        | இயக்க வேண்டிய குழுக்கள். குறைந்தது ஒன்றை அனுப்புங்கள்.                   |

சேர்க்கப்பட்ட கருவிகளை முடிவு பெயரிடுகிறது. கோரப்பட்ட குழுக்களில் உள்ள எந்தக் கருவியும் தற்போதைய அமர்வுக்குப் பொருந்தவில்லை என்றால், அதற்குப் பதிலாக அதையே தெரிவிக்கும்; எடுத்துக்காட்டாக browser அமர்வில் `elements`-ஐ இயக்கும்போது.

```js
// browser அமர்வுக்கான mocks மற்றும் cookies
enable_tools({ groups: ["mocks", "cookies"] })
```

## அமர்வு மேலாண்மை {#session-management}

### `start_session` {#start_session}

browser, Electron ஆப் அல்லது mobile ஆப் அமர்வைத் தொடங்குகிறது. இயல்பாக, இது முதலில் செயலில் உள்ள அமர்வை மூடுகிறது. `onExisting: "keep"` உடன், புதிய அமர்வு ஏற்கனவே நேரடியாக உள்ள அமர்வுகளுடன் சேர்ந்து இயங்கும், மேலும் `session` argument மூலம் அதன் `name`-ஐக் கொண்டு அதைக் குறிவைக்கலாம். browser-கள் இயல்பாக 1280×800 அளவில் headless ஆக இயங்கும்; உடனடியாக ஒரு பக்கத்தைத் திறக்க `navigationUrl`-ஐ அனுப்புங்கள்.

| அளவுரு              | வகை                                                                                                   | தேவை     | இயல்புநிலை          | விளக்கம்                                                                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------ | ------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`                 | string                                                                                                 | —            | —                | இந்த அமர்வுக்கான பெயர், நேரடி அமர்வுகளிடையே தனித்துவமானது. மற்ற கருவிகளிலிருந்து `session: <name>` மூலம் இதைக் குறிவையுங்கள்                                                         |
| `onExisting`           | `"close" \| "keep"`                                                                                    | —            | `"close"`        | `close` செயலில் உள்ள அமர்வை மாற்றுகிறது. `keep` புதிய அமர்வை ஏற்கனவே உள்ளவற்றுடன் சேர்த்து இயக்குகிறது, அதை இயல்புநிலையாக்குவதில்லை                                |
| `platform`             | `"browser" \| "electron" \| "ios" \| "android"`                                                        | ✓            | —                | அமர்வுத் தளம்                                                                                                                                             |
| `provider`             | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"`    | —            | `"local"`        | அமர்வு வழங்குநர். Cloud வழங்குநர்கள் credentials-ஐச் சூழலிலிருந்து படிக்கின்றனர். `external` என்பது `webdriverConfig` மூலம் அமைக்கப்பட்ட W3C WebDriver endpoint-உடன் இணைகிறது           |
| `browser`              | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                          | browser மட்டும் | —                | தொடங்க வேண்டிய browser                                                                                                                                            |
| `browserVersion`       | string                                                                                                 | —            | —                | Cloud வழங்குநர்களில் browser பதிப்பு; `electron` அமர்வுகளில் Electron பதிப்பு                                                                                                                       |
| `os`                   | string                                                                                                 | —            | —                | இயக்க முறைமை (cloud வழங்குநர்கள் மட்டும்). வழங்குநருக்குரிய மதிப்பு; [Cloud Providers](./cloud-providers#operating-system-values) பார்க்கவும்                                   |
| `osVersion`            | string                                                                                                 | —            | —                | OS பதிப்பு (cloud வழங்குநர்கள் மட்டும்). வழங்குநருக்குரிய மதிப்பு; [Cloud Providers](./cloud-providers#operating-system-values) பார்க்கவும்                                         |
| `headless`             | boolean                                                                                                | —            | `true`           | browser-ஐ headless ஆக இயக்குதல்                                                                                                                                       |
| `windowWidth`          | number                                                                                                 | —            | `1280`           | browser சாளர அகலம் (400–3840)                                                                                                                              |
| `windowHeight`         | number                                                                                                 | —            | `800`            | browser சாளர உயரம் (400–2160)                                                                                                                             |
| `navigationUrl`        | string                                                                                                 | —            | —                | தொடங்கிய பின் திறக்க வேண்டிய URL                                                                                                                                   |
| `electronRootDir`      | string                                                                                                 | நிபந்தனைக்குட்பட்டது  | —                | Electron ஆப்பின் project root, Electron Builder அல்லது Forge கட்டமைப்பைக் கண்டறியப் பயன்படுகிறது. Electron அமர்வுகளுக்கு இது அல்லது `capabilities["wdio:electronServiceOptions"].appBinaryPath` / `.appEntryPoint` தேவை                                                                       |
| `electronDeeplinkScheme` | string                                                                                               | —            | —                | `"myapp"` போன்ற, colon இல்லாத URI scheme. `trigger_electron_deeplink` இயங்குவதற்கு முன் தேவை. சிறிய எழுத்துகளில் சேமிக்கப்படும்                                   |
| `deviceName`           | string                                                                                                 | mobile மட்டும்  | —                | சாதனம், emulator அல்லது simulator பெயர்                                                                                                                           |
| `deviceQuery`          | string                                                                                                 | —            | —                | Digital.ai mobile சாதன query                                                                                                                               |
| `platformVersion`      | string                                                                                                 | —            | —                | Mobile OS பதிப்பு (எ.கா. `"17.0"`, `"14"`)                                                                                                                    |
| `appPath`              | string                                                                                                 | —            | —                | நிறுவ வேண்டிய உள்ளூர் `.app`, `.apk` அல்லது `.ipa`                                                                                                                    |
| `app`                  | string                                                                                                 | —            | —                | `upload_app`-இலிருந்து பெறப்பட்ட Cloud ஆப் URL: `bs://…` (BrowserStack), `storage:filename=…` (Sauce Labs), `lt://…` (TestMu), `tb://…` (TestingBot), அல்லது `cloud:<name>` (Digital.ai) |
| `automationName`       | `"XCUITest" \| "UiAutomator2"`                                                                         | —            | —                | Automation driver (mobile மட்டும்)                                                                                                                              |
| `autoGrantPermissions` | boolean                                                                                                | —            | `true`           | ஆப் அனுமதிகளைத் தானாக வழங்குதல் (mobile மட்டும்)                                                                                                                     |
| `autoAcceptAlerts`     | boolean                                                                                                | —            | `true`           | alert-களைத் தானாக ஏற்றல் (mobile மட்டும்)                                                                                                                             |
| `autoDismissAlerts`    | boolean                                                                                                | —            | —                | alert-களைத் தானாக நிராகரித்தல் (mobile மட்டும்)                                                                                                                            |
| `appWaitActivity`      | string                                                                                                 | —            | —                | தொடக்கத்தில் காத்திருக்க வேண்டிய Android activity                                                                                                                       |
| `udid`                 | string                                                                                                 | —            | —                | iOS உண்மையான சாதன UDID                                                                                                                                         |
| `noReset`              | boolean                                                                                                | —            | —                | அமர்வுகளுக்கிடையே ஆப் தரவைப் பாதுகாத்தல்                                                                                                                           |
| `fullReset`            | boolean                                                                                                | —            | —                | அமர்வுக்கு முன்னும் பின்னும் ஆப்பை நீக்குதல்                                                                                                                   |
| `newCommandTimeout`    | number                                                                                                 | —            | `300`            | Appium கட்டளை timeout (வினாடிகள்)                                                                                                                             |
| `attach`               | boolean                                                                                                | —            | `false`          | `attachConfig`-ஐப் பயன்படுத்தி, CDP வழியாக இயங்கும் Chrome-உடன் இணைதல். முதலில் `launch_chrome`-ஐ இயக்குங்கள்                                                                         |
| `attachConfig`         | object                                                                                                 | —            | `{ port: 9222, host: "localhost" }` | CDP இணைப்பு. இல்லாத keys இந்த இயல்புநிலைகளுக்குத் திரும்பும்                                                                                    |
| `webdriverConfig`      | object                                                                                                 | `external` மட்டும் | `{ protocol: "http", hostname: "127.0.0.1", port: 4445, path: "/" }` | `provider: "external"`-க்கான W3C WebDriver endpoint. இல்லாத keys இந்த இயல்புநிலைகளுக்குத் திரும்பும்                       |
| `appiumConfig`         | object                                                                                                 | —            | —                | உள்ளூர் Appium சர்வர்: `{ host, port, path, protocol }`                                                                                                        |
| `tunnel`               | `boolean \| "external"`                                                                                | —            | `false`          | Cloud வழங்குநர்கள். `true` ஒரு tunnel-ஐத் தொடங்குகிறது, `"external"` ஏற்கனவே இயங்கும் ஒன்றைப் பயன்படுத்துகிறது                                                                       |
| `tunnelName`           | string                                                                                                 | —            | —                | Tunnel அடையாளப் பெயர்                                                                                                                                       |
| `reporting`            | object                                                                                                 | —            | —                | Cloud வழங்குநர் அறிக்கை labels: `{ project, build, session }`                                                                                              |
| `trace`                | boolean                                                                                                | —            | `false`          | `close_session`-இல் Playwright-இணக்கமான trace zip-ஐ `.trace/`-இல் சேமித்தல்                                                                                       |
| `networkLogs`          | `"none" \| "failures" \| "all"`                                                                        | —            | `"none"`         | உள்ளூர் Chromium performance log பிடிப்பு. `WDIO_MCP_NETWORK_LOGS` அமைக்கப்பட்டிருந்தால் இயல்புநிலை அதிலிருந்து வரும்                                                             |
| `region`               | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                                  | —            | `"eu-central-1"` | Sauce Labs தரவு மைய region                                                                                                                                |
| `capabilities`         | object                                                                                                 | —            | —                | இணைக்க வேண்டிய கூடுதல் மூல capabilities, எ.கா. `"wdio:electronServiceOptions"`                                                                                   |

```js
// உள்ளூர் Chrome browser
start_session({ platform: "browser", browser: "chrome" })

// செயலில் உள்ள அமர்வுடன் சேர்ந்து இயங்கும் பெயரிடப்பட்ட browser அமர்வு
start_session({ platform: "browser", browser: "chrome", name: "admin", onExisting: "keep" })

// WebDriver BiDi உடன் browser அமர்வு, mocks, emulate_device மற்றும் open_web_extension-க்குத் தேவை
start_session({ platform: "browser", browser: "chrome", capabilities: { webSocketUrl: true } })

// trigger_electron_deeplink-க்கான deeplink scheme உடன் Electron ஆப்
start_session({ platform: "electron", electronRootDir: "/path/to/app", electronDeeplinkScheme: "myapp" })

// iOS simulator
start_session({ platform: "ios", deviceName: "iPhone 16", platformVersion: "18.0", appPath: "/path/to/app.app" })

// BrowserStack Android
start_session({ platform: "android", provider: "browserstack", deviceName: "Samsung Galaxy S24", app: "bs://abc123" })

// Sauce Labs iOS
start_session({ platform: "ios", provider: "saucelabs", deviceName: "iPhone 15", platformVersion: "17.0", app: "storage:filename=MyApp.ipa" })

// TestMu browser
start_session({ platform: "browser", provider: "testmu", browser: "chrome", os: "Windows", osVersion: "11" })

// TestingBot browser
start_session({ platform: "browser", provider: "testingbot", browser: "chrome", os: "Windows", osVersion: "11" })

// Digital.ai Android
start_session({ platform: "android", provider: "digitalai", app: "cloud:<name>" })

// tunnel உடன் Cloud வழங்குநர்
start_session({ platform: "browser", provider: "browserstack", browser: "chrome", tunnel: true })

// ஏற்கனவே உள்ள Chrome-உடன் இணைதல் (launch_chrome-க்குப் பிறகு; attach குழு இயக்கப்பட்டிருக்க வேண்டும்)
start_session({ platform: "browser", browser: "chrome", attach: true })
```

---

### `attach_session` {#attach_session}

புதிய அமர்வை உருவாக்காமல், ID மூலம் ஏற்கனவே உள்ள தொலை WebDriver அல்லது Appium அமர்வுடன் இணைகிறது. நீங்கள் `onExisting: "keep"` அனுப்பாவிட்டால், இது செயலில் உள்ள அமர்வை மூடும். `sessionId` இல்லாமல் `name` மட்டும் கொடுக்கப்பட்டால், அந்தப் பெயரில் ஏற்கனவே நேரடியாக உள்ள அமர்வைத் தேடும். பெயர்கள் இந்த சர்வர் process-க்குள் மட்டுமே செல்லுபடியாகும். வெளிப்புறமாக நிர்வகிக்கப்படும் அமர்வு மூடப்படும்போது, இயல்பாக அது நிறுத்தப்படாமல் பிரிக்கப்படும். அமர்வு தேவையில்லை, மேலும் `enable_tools({ groups: ["attach"] })` வரை மறைக்கப்பட்டிருக்கும். Electron அமர்வுகளுடன் இணைய முடியாது.

| அளவுரு       | வகை                                                                                           | தேவை | இயல்புநிலை   | விளக்கம்                                                                                                                                  |
| --------------- | ---------------------------------------------------------------------------------------------- | -------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `sessionId`     | string                                                                                         | —        | —         | ஏற்கனவே உள்ள தொலை WebDriver அல்லது Appium session ID. `name` மூலம் நேரடி அமர்வை மட்டும் தேடினால் தவிர இது தேவை                                   |
| `name`          | string                                                                                         | —        | —         | அமர்வைப் பதிவு செய்ய வேண்டிய பெயர், அல்லது `sessionId` தவிர்க்கப்படும்போது தேட வேண்டிய நேரடி அமர்வின் பெயர்                                    |
| `onExisting`    | `"close" \| "keep"`                                                                            | —        | `"close"` | `close` செயலில் உள்ள அமர்வை மாற்றுகிறது. `keep` இணைக்கப்பட்ட அமர்வை ஏற்கனவே உள்ளவற்றுடன் சேர்த்து இயக்குகிறது                                           |
| `provider`      | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"` | —        | `"local"` | ஏற்கனவே உள்ள அமர்வை வழங்கும் வழங்குநர். தனிப்பயன் W3C WebDriver endpoint-க்கு `"external"`-ஐப் பயன்படுத்துங்கள்                                                 |
| `platform`      | `"browser" \| "ios" \| "android"`                                                              | `sessionId` உடன் | —    | ஏற்கனவே உள்ள அமர்வின் தளம்                                                                                                             |
| `browser`       | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                  | —        | `"chrome"` | உள்ளூர் கட்டளைப் பதிவுக்கான browser (browser தளம் மட்டும்)                                                                              |
| `automationName` | `"XCUITest" \| "UiAutomator2"`                                                                | —        | —         | உள்ளூர் கட்டளைப் பதிவுக்கான Appium automation driver (mobile மட்டும்)                                                                        |
| `webdriverConfig` | object                                                                                        | —        | `{ hostname: "127.0.0.1", port: 4445, path: "/", protocol: "http" }` | W3C WebDriver endpoint, `provider: "external"` உடன்                                                    |
| `appiumConfig`  | object                                                                                         | —        | —         | Appium சர்வர் இணைப்பு (உள்ளூர் வழங்குநர் மட்டும்): `{ host, port, path, protocol }`                                                            |
| `region`        | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                          | —        | `"eu-central-1"` | Sauce Labs region, `provider: "saucelabs"` உடன்                                                                                       |
| `trace`         | boolean                                                                                        | —        | `false`   | அடுத்தடுத்த கட்டளைகளுக்கு trace பதிவு செய்தல், `close_session`-இல் `.trace/`-இல் சேமிக்கப்படும்                                                               |
| `capabilities`  | object                                                                                         | —        | —         | சரியான browser அல்லது Appium கட்டளைப் பரப்பை உள்ளூரில் பதிவு செய்யப் பயன்படும் capabilities. அவை தொலை endpoint-க்கு அனுப்பப்படுவதில்லை                |

```js
// உள்ளூர் Appium சர்வரில் ஏற்கனவே இயங்கும் அமர்வுடன் இணைதல்
attach_session({ sessionId: "abc123", platform: "android", automationName: "UiAutomator2", name: "device" })

// ஒரு பெயரில் ஏற்கனவே நேரடியாக உள்ள அமர்வைத் தேடுதல்
attach_session({ name: "device" })
```

---

### `close_session` {#close_session}

தற்போதைய அமர்வை மூடுகிறது அல்லது அதிலிருந்து பிரிகிறது.

| அளவுரு | வகை    | தேவை | இயல்புநிலை | விளக்கம்                                                    |
| --------- | ------- | -------- | ------- | -------------------------------------------------------------- |
| `detach`  | boolean | —        | `false` | நிறுத்தாமல் இணைப்பைத் துண்டித்தல் (Appium-இல் ஆப் நிலையைப் பாதுகாக்கிறது) |

`noReset: true` உடன் தொடங்கப்பட்ட அமர்வுகள் இயல்பாகத் தானாகவே பிரிக்கப்படும்.

---

### `launch_chrome` {#launch_chrome}

`start_session({ attach: true })` இணைய முடியும் வகையில், remote debugging இயக்கப்பட்ட Chrome instance-ஐத் தயார் செய்கிறது. அமர்வு தேவையில்லை, மேலும் `enable_tools({ groups: ["attach"] })` வரை மறைக்கப்பட்டிருக்கும். இரண்டு முறைகள்:

- `newInstance` (இயல்புநிலை): தனி profile கோப்பகத்தைப் பயன்படுத்தி, உங்கள் தற்போதைய Chrome-உடன் சேர்த்து Chrome-ஐத் திறக்கிறது; உங்கள் தற்போதைய அமர்வு பாதிக்கப்படாது.
- `freshSession`: வெற்று profile உடன் Chrome-ஐத் தொடங்குகிறது (cookies இல்லை, logins இல்லை). cookies மற்றும் logins-ஐக் கொண்டு செல்ல `copyProfileFiles: true` பயன்படுத்துங்கள்.

| அளவுரு          | வகை                              | தேவை | இயல்புநிலை         | விளக்கம்                                                      |
| ------------------ | --------------------------------- | -------- | --------------- | ---------------------------------------------------------------- |
| `port`             | number                            | —        | `9222`          | Remote debugging port                                            |
| `mode`             | `"newInstance" \| "freshSession"` | —        | `"newInstance"` | தொடக்க முறை                                                      |
| `copyProfileFiles` | boolean                           | —        | `false`         | Chrome Default profile-ஐ (cookies, logins) debug அமர்வுக்கு நகலெடுத்தல் |

இந்தக் கருவி வெற்றி பெற்ற பிறகு, `start_session({ platform: "browser", browser: "chrome", attach: true })`-ஐ அழையுங்கள்.

## வழிசெலுத்தல் & Tabs {#navigation--tabs}

### `navigate` {#navigate}

தற்போதைய tab-இல் ஒரு URL-ஐ ஏற்றி, page load நிகழ்வுக்காகக் காத்திருக்கிறது. பக்க நிலையை (DOM, JS runtime) மீட்டமைக்கிறது. **Browser மட்டும்.**

| அளவுரு | வகை   | தேவை | விளக்கம்        |
| --------- | ------ | -------- | ------------------ |
| `url`     | string | ✓        | செல்ல வேண்டிய URL |

---

### `get_tabs` {#get_tabs}

எல்லா browser tab-களையும் handle, தலைப்பு, URL மற்றும் எது செயலில் உள்ளது என்பதுடன் பட்டியலிடுகிறது. இலக்கு handle-ஐக் கண்டறிய `switch_tab`-க்கு முன் பயன்படுத்துங்கள். **Browser மட்டும்.**

அளவுருக்கள் இல்லை.

---

### `switch_tab` {#switch_tab}

window handle அல்லது 0-அடிப்படையிலான index மூலம் ஒரு browser tab-இல் கவனம் செலுத்துகிறது. அடுத்தடுத்த எல்லாக் கருவி அழைப்புகளும் புதிதாகச் செயலில் உள்ள tab-இல் செயல்படும். **Browser மட்டும்.**

| அளவுரு | வகை   | தேவை | விளக்கம்                |
| --------- | ------ | -------- | -------------------------- |
| `handle`  | string | —        | மாற வேண்டிய window handle |
| `index`   | number | —        | 0-அடிப்படையிலான tab index (≥ 0)    |

`handle` அல்லது `index` இரண்டில் ஒன்றை வழங்குங்கள். `get_tabs` அல்லது `wdio://session/current/tabs`-இலிருந்து handles-ஐப் பெறுங்கள்.

---

### `switch_frame` {#switch_frame}

CSS/XPath selector மூலம் WebDriver frame context-ஐ ஒரு iframe-க்குள் மாற்றுகிறது, அல்லது selector தவிர்க்கப்பட்டால் மேல்நிலைக்குத் திரும்புகிறது. மாற்றங்கள் நீடிக்கும்; நீங்கள் திரும்ப மாறும் வரை அடுத்தடுத்த எல்லா `click_element`, `set_value`, `get_elements` அழைப்புகளும் மாற்றப்பட்ட frame-க்குள் செயல்படும். iframe-க்காக 5 வினாடிகள் வரை காத்திருக்கும். **Browser மட்டும்.**

| அளவுரு  | வகை   | தேவை | விளக்கம்                                                                            |
| ---------- | ------ | -------- | -------------------------------------------------------------------------------------- |
| `selector` | string | —        | iframe உறுப்புக்கான CSS/XPath selector. மேல்நிலை frame-க்குத் திரும்ப இதைத் தவிர்க்கவும். |

```js
// ஒரு iframe-க்குள் மாறுதல்
switch_frame({ selector: "#my-iframe" })

// iframe-க்குள் உள்ள உறுப்புகளுடன் ஊடாடுதல்
click_element({ selector: "button.submit" })

// மேல்நிலைக்குத் திரும்புதல்
switch_frame()
```

## உறுப்பு ஊடாடல் {#element-interaction}

### `click_element` {#click_element}

ஒரு உறுப்பைக் கிளிக் செய்கிறது. வலைப்பக்கங்களில், என்ன மாறியது என்பதை முடிவு பட்டியலிடுகிறது: refs உடன் புதிய உறுப்புகள், அல்லது புதிய பக்கம். ஆப்களில் அப்படிச் செய்யாது, எனவே புதிய திரையைக் காண snapshot எடுங்கள். தொடர்ச்சியான பல படிகள் ஒரே `perform_actions` அழைப்பில் இருக்க வேண்டும்.

| அளவுரு  | வகை   | தேவை | இயல்புநிலை | விளக்கம்                                                                                            |
| ---------- | ------ | -------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —       | `snapshot`-இலிருந்து ref (எ.கா. `e12`), அல்லது CSS, XPath, `button=Exact text` அல்லது `a*=Partial text` selector  |

---

### `set_value` {#set_value}

input அல்லது textarea-வின் உரையை மாற்றுகிறது. வலைப்பக்கங்களில், என்ன மாறியது என்பதை முடிவு பட்டியலிடுகிறது. ஆப்களில் அப்படிச் செய்யாது, எனவே புதிய திரையைக் காண snapshot எடுங்கள். பல புலங்களை நிரப்ப, அல்லது நிரப்பிவிட்டுக் கிளிக் செய்ய, ஒரே `perform_actions` அழைப்பைப் பயன்படுத்துங்கள்.

| அளவுரு  | வகை   | தேவை | இயல்புநிலை | விளக்கம்                                                                                            |
| ---------- | ------ | -------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —       | `snapshot`-இலிருந்து ref (எ.கா. `e12`), அல்லது CSS, XPath, `button=Exact text` அல்லது `a*=Partial text` selector  |
| `value`    | string | ✓        | —       | உறுப்பில் உள்ளிட வேண்டிய உரை                                                                         |

---

### `select_option` {#select_option}

`<select>`-இன் ஒரு option-ஐ அதன் உரை மூலம் தேர்ந்தெடுக்கிறது. பக்கத்தில் என்ன மாறியது என்பதை முடிவு பட்டியலிடுகிறது. **Browser மட்டும்.**

| அளவுரு  | வகை   | தேவை | விளக்கம்                                                       |
| ---------- | ------ | -------- | ----------------------------------------------------------------- |
| `selector` | string | ✓        | `snapshot`-இலிருந்து ref (எ.கா. `e12`), அல்லது `<select>`-இன் selector |
| `value`    | string | ✓        | தேர்ந்தெடுக்க வேண்டிய option உரை                                             |

---

### `press_key` {#press_key}

கவனத்தில் உள்ள உறுப்பில் `Enter`, `Tab`, `Escape` அல்லது `Control+a` போன்ற ஒரு விசையை அல்லது விசைச் சேர்க்கையை அழுத்துகிறது. பக்கத்தில் என்ன மாறியது என்பதை முடிவு பட்டியலிடுகிறது. **Browser மட்டும்.**

| அளவுரு | வகை    | தேவை | இயல்புநிலை | விளக்கம்                                                  |
| --------- | ------- | -------- | ------- | ------------------------------------------------------------ |
| `keys`    | string  | ✓        | —       | விசை அல்லது விசைச் சேர்க்கை                                           |
| `times`   | number  | —        | —       | இத்தனை முறை அழுத்துதல், எ.கா. slider-ஐ நகர்த்த (1–100)      |

---

### `perform_actions` {#perform_actions}

பக்கம் அல்லது ஆப் திரையில், படிவத்தை நிரப்பிவிட்டு அதைச் சமர்ப்பிப்பது போன்ற பல செயல்களை ஒரே அழைப்பில் இயக்குகிறது. வலைப்பக்கங்களில், ஒவ்வொரு படியும் என்ன மாற்றியது என்பதைத் தருகிறது. ஒவ்வொரு படிக்கும் ஒரு கருவி அழைப்பை அனுப்புவதற்குப் பதிலாக, ஒரு வரிசையின் எல்லாப் படிகளையும் ஒரே அழைப்பில் வையுங்கள்.

`actions`-இல் உள்ள ஒவ்வொரு உள்ளீடும் இந்த `action` மதிப்புகளில் ஒன்றைக் குறிப்பிடுகிறது: `click`, `fill`, `select`, `check`, `uncheck` அல்லது `press`. `value` என்பது `fill`-க்கான உரை, `select`-க்கான option மற்றும் `press`-க்கான விசைகள். `times` `press`-க்கு மட்டுமே பொருந்தும்.

முதல் தோல்வியில், ஒரு படி புதிய பக்கத்தை ஏற்றும்போது, அல்லது பக்கத்தை மாற்றிய click, select, check அல்லது uncheck-ஐத் தொடர்ந்து வரும் விசை அழுத்தத்திற்கு முன், இயக்கம் நின்றுவிடும். புதிய முடிவிலிருந்து கிடைக்கும் refs உடன் தொடருங்கள். தற்போதைய அமர்வு ஆதரிக்காத படிகள் எந்தப் படியும் இயங்குவதற்கு முன்பே நிராகரிக்கப்படும்.

| அளவுரு           | வகை     | தேவை | இயல்புநிலை | விளக்கம்                                                                 |
| ------------------- | -------- | -------- | ------- | --------------------------------------------------------------------------- |
| `actions`           | object[] | ✓        | —       | வரிசையாக இயக்க வேண்டிய படிகள். குறைந்தது ஒன்று                                         |
| `actions[].action`  | string   | ✓        | —       | `"click" \| "fill" \| "select" \| "check" \| "uncheck" \| "press"`          |
| `actions[].selector` | string  | —        | —       | Ref (எ.கா. `e12`) அல்லது selector. `press` இதைப் பயன்படுத்தாது                           |
| `actions[].value`   | string   | —        | —       | `fill`-க்கான உரை, `select`-க்கான option, `press`-க்கான விசைகள்                      |
| `actions[].times`   | number   | —        | —       | `press` மட்டும்: மீண்டும் செய்யும் எண்ணிக்கை (1–100)                                          |

```js
perform_actions({ actions: [
  { action: "fill", selector: "e4", value: "ada@example.com" },
  { action: "fill", selector: "e5", value: "correct horse" },
  { action: "click", selector: "e6" },
] })
```

---

### `scroll` {#scroll}

பக்கத்தைக் குறிப்பிட்ட pixels அளவுக்கு scroll செய்கிறது. **Browser மட்டும்.** mobile-க்கு `swipe` பயன்படுத்துங்கள்.

| அளவுரு   | வகை             | தேவை | இயல்புநிலை | விளக்கம்      |
| ----------- | ---------------- | -------- | ------- | ---------------- |
| `direction` | `"up" \| "down"` | ✓        | —       | Scroll திசை |
| `pixels`    | number           | —        | `500`   | Scroll செய்ய வேண்டிய pixels |

## உறுப்பு பகுப்பாய்வு {#element-analysis}

### `snapshot` {#snapshot}

பக்கம் அல்லது ஆப் திரையை, `button "Save" [ref=e3]` போன்ற refs உடன் கூடிய accessibility tree ஆகத் தருகிறது. பக்கத்தைப் படிக்க இதுவே முதன்மையான வழி: snapshot எடுத்து, பின்னர் `e12` போன்ற ref-ஐ `click_element`, `set_value`, `select_option` அல்லது `perform_actions`-க்கு அனுப்புங்கள். சமீபத்திய முடிவிலிருந்து கிடைக்கும் refs, பக்கம் மாறும் வரை செல்லுபடியாகும்.

இயல்பாக, snapshot ஊடாடும் உறுப்புகளை மட்டுமே பட்டியலிட்டு, சாதாரண உரையை விட்டுவிடுகிறது. உரையைச் சேர்க்க `full: true` அனுப்புங்கள். உரையைக் கொண்ட பக்கப் பகுதிகளை மட்டும், அவற்றின் refs உடன் பெற `find` அனுப்புங்கள். திரையில் உள்ளவற்றுக்கு மட்டும் snapshot-ஐக் கட்டுப்படுத்த `viewport: true` அனுப்புங்கள். `find`-ஐ `viewport` உடன் சேர்க்க முடியாது. Snapshot-கள் 12,000 எழுத்துகளுக்குள் வரம்பிடப்படுகின்றன, எனவே பெரிய பக்கத்தைச் சுருக்க `find` அல்லது `scope` பயன்படுத்துங்கள்.

| அளவுரு  | வகை    | தேவை | இயல்புநிலை | விளக்கம்                                                                    |
| ---------- | ------- | -------- | ------- | ------------------------------------------------------------------------------ |
| `find`     | string  | —        | —       | தேட வேண்டிய உரை. பக்கத்தின் பொருந்தும் பகுதிகளை மட்டும் refs உடன் தருகிறது       |
| `full`     | boolean | —        | `false` | ஊடாடும் உறுப்புகள் மட்டுமல்லாமல் உரையையும் சேர்த்தல்                                    |
| `scope`    | string  | —        | —       | இந்த ref அல்லது selector-க்குக் கீழே உள்ள பகுதி மட்டும்                                       |
| `viewport` | boolean | —        | `false` | திரையில் உள்ளவை மட்டும் (`find` உடன் சேர்த்து அல்ல)                              |

```js
// பக்கத்தைப் படித்து, முடிவிலிருந்து கிடைக்கும் ref-இல் செயல்படுதல்
snapshot()
click_element({ selector: "e12" })

// ஒரு சொல்லைக் குறிப்பிடும் பக்கப் பகுதியைக் கண்டறிதல்
snapshot({ find: "Shipping address" })
```

---

### `get_elements` {#get_elements}

தற்போதைய பக்கத்தில் உள்ள ஊடாடக்கூடிய உறுப்புகளை, பயன்படுத்தத் தயாரான selectors உடன் தருகிறது. பொதுவான விழிப்புணர்வுக்கு `wdio://session/current/elements` resource-ஐ விரும்புங்கள்; வடிகட்டுதல் அல்லது pagination தேவைப்படும்போது இந்தக் கருவியைப் பயன்படுத்துங்கள்.

**தளம்:** `ios`, `android` மற்றும் `electron` அமர்வுகளில் மட்டுமே பட்டியலிடப்படும். browser அமர்வுகளில் பட்டியலிடப்படாது. **குழு:** `elements`, எனவே முதலில் `enable_tools({ groups: ["elements"] })` மூலம் இதை இயக்குங்கள்.

| அளவுரு           | வகை    | தேவை | இயல்புநிலை | விளக்கம்                                 |
| ------------------- | ------- | -------- | ------- | ------------------------------------------- |
| `inViewportOnly`    | boolean | —        | `false` | viewport-இல் தெரியும் உறுப்புகளை மட்டும் தருதல்       |
| `includeContainers` | boolean | —        | `false` | container உறுப்புகளைச் சேர்த்தல் (divs, sections) |
| `includeBounds`     | boolean | —        | `false` | bounding box ஆயத்தொலைவுகளைச் சேர்த்தல்            |
| `limit`             | number  | —        | `0`     | தர வேண்டிய அதிகபட்ச உறுப்புகள் (0 = வரம்பற்றது)      |
| `offset`            | number  | —        | `0`     | தவிர்க்க வேண்டிய உறுப்புகள் (pagination)               |

---

### `get_accessibility_tree` {#get_accessibility_tree}

roles, பெயர்கள் மற்றும் selectors உடன் accessibility tree-ஐத் தருகிறது. வடிகட்டுதல் மற்றும் pagination-ஐ ஆதரிக்கிறது. **Electron அமர்வுகளில் பட்டியலிடப்படும்:** [கருவிகளின் தெரிவுநிலை](#tool-visibility) பகுதியில் உள்ள தளக் கட்டுப்பாடு இதை `electron` அமர்வுகளில் மட்டுமே பட்டியலிடுகிறது. இது எந்த web context-இலும் செயல்படும், எனவே `WDIO_MCP_TOOLS=all` உடன் browser அமர்வுகளிலும் இயங்கும்; native iOS மற்றும் Android-ஐ நிராகரிக்கிறது.

| அளவுரு | வகை     | தேவை | இயல்புநிலை | விளக்கம்                                                |
| --------- | -------- | -------- | ------- | ---------------------------------------------------------- |
| `limit`   | number   | —        | `0`     | தர வேண்டிய அதிகபட்ச nodes (0 = வரம்பற்றது)                        |
| `offset`  | number   | —        | `0`     | தவிர்க்க வேண்டிய nodes (pagination)                                 |
| `roles`   | string[] | —        | —       | ARIA roles மூலம் வடிகட்டுதல், எ.கா. `["button", "link", "heading"]` |

## திரைப்பிடிப்புகள் {#screenshots}

### `get_screenshot` {#get_screenshot}

தற்போதைய பக்கம் அல்லது திரையின் screenshot-ஐ எடுக்கிறது. model context வரம்புகளுக்குள் இருக்கும்படி தானாக அளவு மாற்றப்பட்டு சுருக்கப்பட்ட (அதிகபட்சம் 1 MB, அதிகபட்சம் 2000px) base64-குறியாக்கப்பட்ட படத்தைத் தருகிறது.

அளவுருக்கள் இல்லை. உறுப்புகளைக் கண்டறிய screenshot-களை விட `wdio://session/current/elements`-ஐ விரும்புங்கள்; அது வேகமானது, மிகக் குறைவான tokens-ஐப் பயன்படுத்துகிறது. காட்சிச் சரிபார்ப்பு அல்லது layout பிழைத்திருத்தத்திற்கு screenshot-களைப் பயன்படுத்துங்கள்.

## Cookie மேலாண்மை {#cookie-management}

Cookie கருவிகள் `enable_tools({ groups: ["cookies"] })` வரை மறைக்கப்பட்டிருக்கும்.

### `get_cookies` {#get_cookies}

தற்போதைய அமர்வுக்கான எல்லா cookie-களையும், அல்லது பெயர் மூலம் ஒரு cookie-ஐத் தருகிறது. **Browser மட்டும்.**

| அளவுரு | வகை   | தேவை | விளக்கம்                              |
| --------- | ------ | -------- | ---------------------------------------- |
| `name`    | string | —        | Cookie பெயர். எல்லா cookie-களையும் பெற இதைத் தவிர்க்கவும். |

---

### `set_cookie` {#set_cookie}

ஒரு browser cookie-ஐ அமைக்கிறது. browser ஏற்கனவே இலக்கு domain-இல் இருக்க வேண்டும் — cookie-களை cross-domain ஆக அமைக்க முடியாது. login செயல்முறைகளைக் கடக்காமல் session tokens அல்லது feature flags-ஐ உட்செலுத்தப் பயன்படுத்துங்கள். **Browser மட்டும்.**

| அளவுரு  | வகை                          | தேவை | விளக்கம்                                |
| ---------- | ----------------------------- | -------- | ------------------------------------------ |
| `name`     | string                        | ✓        | Cookie பெயர்                                |
| `value`    | string                        | ✓        | Cookie மதிப்பு                               |
| `domain`   | string                        | —        | Cookie domain (இயல்பாகத் தற்போதைய domain) |
| `path`     | string                        | —        | Cookie path (இயல்பாக `/`)              |
| `expiry`   | number                        | —        | Unix timestamp ஆகக் காலாவதி (வினாடிகள்)         |
| `httpOnly` | boolean                       | —        | HttpOnly flag                              |
| `secure`   | boolean                       | —        | Secure flag                                |
| `sameSite` | `"strict" \| "lax" \| "none"` | —        | SameSite attribute                         |

---

### `delete_cookies` {#delete_cookies}

எல்லா cookie-களையும் அல்லது பெயர் மூலம் ஒரு குறிப்பிட்ட cookie-ஐ நீக்குகிறது. **Browser மட்டும்.**

| அளவுரு | வகை   | தேவை | விளக்கம்                                        |
| --------- | ------ | -------- | -------------------------------------------------- |
| `name`    | string | —        | நீக்க வேண்டிய Cookie பெயர். எல்லா cookie-களையும் நீக்க இதைத் தவிர்க்கவும். |

## தொடு சைகைகள் (Mobile) {#touch-gestures-mobile}

### `tap_element` {#tap_element}

பொருந்தும் உறுப்பில் `element.tap()`-ஐ அழைக்கிறது, அல்லது முழுமையான திரை ஆயத்தொலைவுகளில் தட்டுகிறது. iOS-இல் `click_element` புறக்கணிக்கப்படும்போது பயன்படுத்துங்கள்; iOS பதிலளிக்கும் native சைகை tap ஆகும். **Mobile மட்டும்.**

| அளவுரு  | வகை   | தேவை | விளக்கம்                                  |
| ---------- | ------ | -------- | -------------------------------------------- |
| `selector` | string | —        | உறுப்பு selector                             |
| `x`        | number | —        | திரை tap-க்கான X ஆயத்தொலைவு (selector இல்லையெனில்) |
| `y`        | number | —        | திரை tap-க்கான Y ஆயத்தொலைவு (selector இல்லையெனில்) |

`selector` அல்லது `x`/`y` ஆயத்தொலைவுகள் இரண்டில் ஒன்றை வழங்குங்கள்.

---

### `swipe` {#swipe}

முழுத்திரை swipe சைகையைச் செய்கிறது. திசை என்பது உள்ளடக்கம் நகரும் திசை (எ.கா. `"up"` ஒரு பட்டியலை மேல்நோக்கி scroll செய்கிறது). தெரியும் எல்லைகளுக்கு அப்பால் scroll செய்யப் பயன்படுத்துங்கள். குறிப்பிட்ட உறுப்பை நகர்த்த `drag_and_drop` பயன்படுத்துங்கள். **Mobile மட்டும்.** browser-களுக்கு `scroll` பயன்படுத்துங்கள்.

| அளவுரு   | வகை                                  | தேவை | இயல்புநிலை        | விளக்கம்                       |
| ----------- | ------------------------------------- | -------- | -------------- | --------------------------------- |
| `direction` | `"up" \| "down" \| "left" \| "right"` | ✓        | —              | Swipe திசை                   |
| `duration`  | number                                | —        | `500`          | Swipe கால அளவு (ms, 100–5000)     |
| `percent`   | number                                | —        | `0.5` / `0.95` | Swipe செய்ய வேண்டிய திரையின் பின்னம் (0–1) |

---

### `drag_and_drop` {#drag_and_drop}

ஒரு உறுப்பை மற்றொரு உறுப்புக்கோ ஆயத்தொலைவுகளுக்கோ இழுக்கிறது. **Mobile மட்டும்.**

| அளவுரு        | வகை   | தேவை | இயல்புநிலை | விளக்கம்                            |
| ---------------- | ------ | -------- | ------- | -------------------------------------- |
| `sourceSelector` | string | ✓        | —       | இழுக்க வேண்டிய மூல உறுப்பு                 |
| `targetSelector` | string | —        | —       | விட வேண்டிய இலக்கு உறுப்பு            |
| `x`              | number | —        | —       | இலக்கு X offset (targetSelector இல்லையெனில்) |
| `y`              | number | —        | —       | இலக்கு Y offset (targetSelector இல்லையெனில்) |
| `duration`       | number | —        | —       | இழுக்கும் கால அளவு (ms, 100–5000)           |

## Context மாற்றுதல் (Mobile) {#context-switching-mobile}

### `get_contexts` {#get_contexts}

கிடைக்கும் automation contexts-ஐயும் தற்போது செயலில் உள்ளதையும் தருகிறது. `NATIVE_APP` மற்றும் `WEBVIEW_*` இலக்குகளைக் கண்டறிய `switch_context`-க்கு முன் பயன்படுத்துங்கள். **Mobile மட்டும்.**

அளவுருக்கள் இல்லை.

---

### `switch_context` {#switch_context}

hybrid mobile ஆப்பில் native மற்றும் webview automation contexts-க்கு இடையே மாறுகிறது. உட்பொதிக்கப்பட்ட webview-க்குள் CSS/XPath selectors-ஐப் பயன்படுத்துவதற்கு முன் தேவை. **Mobile மட்டும்.**

| அளவுரு | வகை   | தேவை | விளக்கம்                                                    |
| --------- | ------ | -------- | -------------------------------------------------------------- |
| `context` | string | ✓        | Context பெயர், எ.கா. `"NATIVE_APP"`, `"WEBVIEW_com.example.app"` |

கிடைக்கும் context பெயர்களை `get_contexts` அல்லது `wdio://session/current/contexts`-இலிருந்து பெறுங்கள்.

```js
// 1. என்ன கிடைக்கிறது என்று சரிபார்த்தல்
get_contexts()
// → { contexts: ["NATIVE_APP", "WEBVIEW_com.example.app"], currentContext: "NATIVE_APP" }

// 2. CSS/XPath-க்காக webview-க்குள் மாறுதல்
switch_context({ context: "WEBVIEW_com.example.app" })

// 3. CSS selectors-ஐப் பயன்படுத்தி webview உறுப்புகளுடன் ஊடாடுதல்
click_element({ selector: "#login-button" })

// 4. native UI-க்காக native-க்குத் திரும்புதல்
switch_context({ context: "NATIVE_APP" })
```

## சாதனக் கட்டுப்பாடு (Mobile) {#device-control-mobile}

### `rotate_device` {#rotate_device}

சாதனத்தை portrait அல்லது landscape-க்குச் சுழற்றி, OS சுழற்சி முடியும் வரை காத்திருக்கிறது. நோக்குநிலையைச் சார்ந்த layouts-ஐச் சோதிக்கப் பயன்படுத்துங்கள். **Mobile மட்டும்.**

| அளவுரு     | வகை                        | தேவை | விளக்கம்        |
| ------------- | --------------------------- | -------- | ------------------ |
| `orientation` | `"PORTRAIT" \| "LANDSCAPE"` | ✓        | இலக்கு நோக்குநிலை |

---

### `hide_keyboard` {#hide_keyboard}

software keyboard-ஐ மூடுகிறது. அடுத்து உங்களுக்குத் தேவையான உறுப்புகளை keyboard மறைக்கும்போது, உரை உள்ளீட்டுக்குப் பிறகு அழையுங்கள். ஏற்கனவே மறைக்கப்பட்டிருந்தால் எதுவும் செய்யாது. **Mobile மட்டும்.**

அளவுருக்கள் இல்லை.

---

### `set_geolocation` {#set_geolocation}

அமர்வுக்கான சாதன GPS ஆயத்தொலைவுகளை மேலெழுதுகிறது. web-இல் `navigator.geolocation`-ஐயும் mobile-இல் location services-ஐயும் பாதிக்கிறது. இருப்பிட அனுமதிகள் முன்கூட்டியே ஆப்புக்கு வழங்கப்பட்டிருக்க வேண்டும். `enable_tools({ groups: ["device"] })` வரை மறைக்கப்பட்டிருக்கும்.

| அளவுரு   | வகை   | தேவை | விளக்கம்             |
| ----------- | ------ | -------- | ----------------------- |
| `latitude`  | number | ✓        | அட்சரேகை (−90 முதல் 90)    |
| `longitude` | number | ✓        | தீர்க்கரேகை (−180 முதல் 180) |
| `altitude`  | number | —        | மீட்டர்களில் உயரம்      |

## ஆப் வாழ்க்கைச் சுழற்சி (Mobile) {#app-lifecycle-mobile}

### `get_app_state` {#get_app_state}

mobile ஆப்பின் தற்போதைய வாழ்க்கைச் சுழற்சி நிலையைத் தருகிறது. **Mobile மட்டும்.**

| அளவுரு  | வகை   | தேவை | விளக்கம்                                                     |
| ---------- | ------ | -------- | --------------------------------------------------------------- |
| `bundleId` | string | ✓        | iOS bundle ID அல்லது Android package பெயர், எ.கா. `"com.example.app"` |

இவற்றில் ஒன்றைத் தருகிறது: `not installed`, `not running`, `background (suspended)`, `background`, `foreground`.

## Browser பயன்பாடுகள் {#browser-utilities}

### `emulate_device` {#emulate_device}

தற்போதைய browser அமர்வில் mobile அல்லது tablet சாதனத்தை emulate செய்கிறது (viewport, DPR, user-agent, touch events-ஐ அமைக்கிறது). BiDi-இயக்கப்பட்ட அமர்வு தேவை: `start_session({ capabilities: { webSocketUrl: true } })`. **Browser மட்டும்.** `enable_tools({ groups: ["device"] })` வரை மறைக்கப்பட்டிருக்கும்.

| அளவுரு | வகை   | தேவை | விளக்கம்                                                                                                             |
| --------- | ------ | -------- | ----------------------------------------------------------------------------------------------------------------------- |
| `device`  | string | —        | சாதன preset பெயர் (எ.கா. `"iPhone 15"`, `"Pixel 7"`). presets-ஐப் பட்டியலிட இதைத் தவிர்க்கவும். desktop இயல்புநிலைகளை மீட்டெடுக்க `"reset"` அனுப்புங்கள். |

---

### `execute_script` {#execute_script}

browser-இல் JavaScript-ஐ அல்லது Appium வழியாக mobile கட்டளைகளை இயக்குகிறது.

| அளவுரு | வகை   | தேவை | விளக்கம்                                                   |
| --------- | ------ | -------- | ------------------------------------------------------------- |
| `script`  | string | ✓        | JS குறியீடு (browser) அல்லது `"mobile: pressKey"` போன்ற Appium கட்டளை |
| `args`    | any[]  | —        | script அல்லது கட்டளைக்கு அனுப்பப்படும் arguments                     |

**Browser:** மதிப்புகளைத் திரும்பப் பெற `return` பயன்படுத்துங்கள்.

```javascript
// பக்கத் தலைப்பைப் பெறுதல்
execute_script({ script: "return document.title" })

// உறுப்பைப் பார்வைக்குள் scroll செய்தல்
execute_script({ script: "arguments[0].scrollIntoView()", args: ["#my-element"] })
```

**Mobile (Appium):** `mobile: <command>` தொடரியலைப் பயன்படுத்துகிறது.

```javascript
// Android back விசையை அழுத்துதல்
execute_script({ script: "mobile: pressKey", args: [{ keycode: 4 }] })

// ஆப்பைச் செயல்படுத்துதல் (iOS/Android)
execute_script({ script: "mobile: activateApp", args: [{ bundleId: "com.example.app" }] })

// Deep link (iOS)
execute_script({ script: "mobile: deepLink", args: [{ url: "myapp://route", bundleId: "com.example.app" }] })
```

---

### `open_web_extension` {#open_web_extension}

WebDriver BiDi மூலம் ஒரு web extension-ஐ நிறுவி, அதன் extension பக்கங்களில் ஒன்றைத் திறக்கிறது; இதனால் மற்ற கருவிகள் அதன் UI-ஐ ஆய்வு செய்து இயக்க முடியும். **Browser மட்டும்.** BiDi-இயக்கப்பட்ட அமர்வு தேவை: `start_session({ capabilities: { webSocketUrl: true } })`. `enable_tools({ groups: ["extensions"] })` வரை மறைக்கப்பட்டிருக்கும்.

browser driver-ஆல் MCP சர்வரின் கோப்பு முறைமையைப் படிக்க முடியாத cloud அல்லது தொலை அமர்வுகளுக்கு `base64` வடிவத்தைப் பயன்படுத்துங்கள்.

| அளவுரு               | வகை                                                  | தேவை | விளக்கம்                                                                                  |
| ----------------------- | ----------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------- |
| `extensionData`         | object                                                | ✓        | `{ type: "path", path }` (unpacked கோப்பகம்), `{ type: "archivePath", path }` (packaged archive), அல்லது `{ type: "base64", value }` (base64-குறியாக்கப்பட்ட archive) இவற்றில் ஒன்று. Paths தொலை முனையில் உள்ளவை |
| `path`                  | string                                                | ✓        | `options.html` அல்லது `popup.html` போன்ற, extension-க்குள் உள்ள பக்கம். முன்னணி slashes புறக்கணிக்கப்படும் |

```js
// unpacked extension-ஐ நிறுவி அதன் options பக்கத்தைத் திறத்தல்
open_web_extension({ extensionData: { type: "path", path: "/tmp/my-extension" }, path: "options.html" })
```

## Electron {#electron}

Electron கருவிகள், `start_session({ platform: "electron" })` மூலம் தொடங்கப்பட்ட Electron அமர்வுகளில் மட்டுமே இயங்கும். அத்தகைய அமர்வு செயலில் இருக்கும்போது மட்டுமே அவை பட்டியலிடப்படும்.

### `execute_electron_script` {#execute_electron_script}

Electron APIs அணுகலுடன், Electron main process-இல் JavaScript-ஐ இயக்குகிறது. இது சிறப்புரிமை கொண்ட குறியீடு இயக்கம், எனவே நம்பகமான scripts உடன் மட்டுமே பயன்படுத்துங்கள். **Electron மட்டும்.**

| அளவுரு | வகை   | தேவை | விளக்கம்                                                                                                  |
| --------- | ------ | -------- | ------------------------------------------------------------------------------------------------------------ |
| `script`  | string | ✓        | JavaScript உடல். `electron` Electron APIs-ஐயும், `args` வழங்கப்பட்ட மதிப்புகளையும் தருகிறது, `return` ஒரு முடிவைத் திருப்பி அனுப்புகிறது |
| `args`    | any[]  | —        | script-க்கு `args[0]`, `args[1]` எனக் கிடைக்கச் செய்யப்படும் மதிப்புகள்                                        |

```js
execute_electron_script({ script: "return electron.app.getName()" })

execute_electron_script({ script: "return args[0] + 1", args: [41] })
```

---

### `trigger_electron_deeplink` {#trigger_electron_deeplink}

இயங்கும் Electron ஆப் மூலம் ஒரு deeplink-ஐத் தூண்டுகிறது. அமர்வு `electronDeeplinkScheme` உடன் தொடங்கப்பட்டிருக்க வேண்டும், மேலும் URL-இன் scheme அதனுடன் பொருந்த வேண்டும். Windows மற்றும் Linux-இல் deeplinks-க்கு packaged binaries தேவை. **Electron மட்டும்.**

| அளவுரு | வகை   | தேவை | விளக்கம்                                                                        |
| --------- | ------ | -------- | ---------------------------------------------------------------------------------- |
| `url`     | string | ✓        | `myapp://route/settings` போன்ற Deeplink URI. அமர்வின் scheme உடன் கூடிய செல்லுபடியான URL ஆக இருக்க வேண்டும் |

## Mocking {#mocking}

Mocks அவற்றை உருவாக்கிய அமர்வுக்குள் மட்டுமே செல்லுபடியாகும். மூன்று mock கருவிகளும் `enable_tools({ groups: ["mocks"] })` வரை மறைக்கப்பட்டிருக்கும். ஒரு mock, `mockType` மூலம் தேர்ந்தெடுக்கப்பட்டபடி, browser அல்லது Electron API-ஐக் குறிவைக்கிறது. WebDriver அமர்வுகளில் `mockType` இயல்பாக `browser` ஆகும், Electron அமர்வுகளில் அது தேவை. Appium அமர்வுகள் mocks-ஐ ஆதரிப்பதில்லை.

| அளவுரு    | வகை                    | தேவை                  | விளக்கம்                                                                       |
| ------------ | ----------------------- | ------------------------- | --------------------------------------------------------------------------------- |
| `mockType`   | `"browser" \| "electron"` | Electron அமர்வுகள்         | உருவாக்க அல்லது படிக்க வேண்டிய mock வகை. WebDriver அமர்வுகளில் இயல்பாக `browser` |
| `apiName`    | string                  | `electron` mocks          | `dialog`, `app` அல்லது `clipboard` போன்ற Electron API module                       |
| `funcName`   | string                  | `electron` mocks          | `showOpenDialog` அல்லது `getName` போன்ற API செயல்பாடு                               |
| `url`        | string                  | `browser` mocks           | இடைமறிக்க வேண்டிய URL glob, எ.கா. `**/api/todos`                                      |
| `method`     | string                  | —                         | Browser mocks மட்டும்: `get` போன்ற request method வடிகட்டி                          |

### `mock` {#mock}

அமர்வுக்குள் செல்லுபடியாகும் mock-ஐக் கட்டமைக்கிறது. Browser mocks `url`-உடன் பொருந்தும் network கோரிக்கைகளை இடைமறிக்கின்றன. அவற்றுக்கு `capabilities: { webSocketUrl: true }` உடன் தொடங்கப்பட்ட BiDi-இயக்கப்பட்ட அமர்வு தேவை. Electron mocks main process-இல் ஒரு Electron API செயல்பாட்டை மாற்றுகின்றன, மேலும் அவற்றுக்கு Electron அமர்வு தேவை.

கண்காணிக்க மட்டும் `behavior`-ஐத் தவிர்க்கவும். அப்போது mock பொருந்தும் கோரிக்கைகளை மாற்றாமல் பதிவு செய்யும், அவற்றை `get_mock_calls` மூலம் படிக்கலாம். ஏற்கனவே உள்ள mock-ஐ behavior இல்லாமல் மீண்டும் `mock` அழைக்கும்போது, அது கட்டமைக்கப்பட்ட behavior-ஐயே வைத்திருக்கும், எனவே அதைக் கண்காணிப்பு-மட்டும் நிலைக்குத் திருப்ப `action: "reset"` உடன் `manage_mock` பயன்படுத்துங்கள்.

| அளவுரு    | வகை                                                                                                              | தேவை | இயல்புநிலை                                              | விளக்கம்                                                                                                                                           |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `behavior`   | `"mockReturnValue" \| "mockReturnValueOnce" \| "mockResolvedValue" \| "mockResolvedValueOnce" \| "mockRejectedValue" \| "mockRejectedValueOnce"` (Electron), அல்லது `"respond" \| "respondOnce" \| "abort" \| "abortOnce" \| "redirect" \| "redirectOnce"` (browser) | — | Electron: `mockReturnValue`. Browser: இல்லை (கண்காணிப்பு) | mock என்ன செய்கிறது. `Once` behaviors அடுத்த பொருந்தும் அழைப்புக்கு மட்டுமே பொருந்தும்          |
| `value`      | any JSON                                                                                                          | —        | —                                                    | Electron: திருப்ப, resolve அல்லது reject செய்ய வேண்டிய மதிப்பு. Browser `respond`: response body, தேவை (வெற்று body-க்கு `""`). Browser `redirect`: இலக்கு URL, தேவை. `abort` மற்றும் கண்காணிப்புக்குத் தவிர்க்கவும் |
| `statusCode` | number                                                                                                            | —        | —                                                    | Browser `respond` behaviors மட்டும்: response status code                                                                                                 |
| `headers`    | object of strings                                                                                                 | —        | —                                                    | Browser `respond` behaviors மட்டும்: response header மேலெழுதல்கள்                                                                                            |

மீண்டும் மீண்டும் அழைப்பது அழைப்பு வரலாற்றை வைத்திருக்கும். வரிசையில் உள்ள `Once` மதிப்புகள் மேலும் `Once` அழைப்புகளுக்குப் பிறகும் நீடிக்கும், ஆனால் பின்னர் வரும் நிலையான behavior (`respond`, `abort`, `redirect` அல்லது `mockResolvedValue` போன்ற `Once` அல்லாத behavior) வரிசையை மாற்றிவிடும்.

```js
// API-க்கான ஒவ்வொரு கோரிக்கையையும் மாற்றாமல் கண்காணித்தல்
mock({ url: "**/api/**" })
get_mock_calls({ url: "**/api/**" })

// API-க்கான GET கோரிக்கைகளுக்கு வெற்றுப் பட்டியலுடன் பதிலளித்தல்
mock({ url: "**/api/todos", method: "get", behavior: "respond", value: "[]", statusCode: 200, headers: { "content-type": "application/json" } })

// Electron அமர்வில், அடுத்த dialog.showOpenDialog அழைப்பை ரத்து செய்யப்பட்டதாக resolve செய்தல்
mock({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog", behavior: "mockResolvedValueOnce", value: { canceled: true, filePaths: [] } })
```

---

### `get_mock_calls` {#get_mock_calls}

`mock`-இன் அதே இலக்குப் புலங்களுடன், ஒரு mock-க்காகப் பதிவு செய்யப்பட்ட ஒவ்வொரு அழைப்பின் arguments-ஐயும் படிக்கிறது. `{ "calls": [...], "callCount": n }`-ஐ JSON ஆகத் தருகிறது. அந்த இலக்குக்கு இன்னும் mock இல்லையெனில் தோல்வியடையும். **படிக்க மட்டும்.**

```js
get_mock_calls({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog" })
```

---

### `manage_mock` {#manage_mock}

`mock`-இன் அதே இலக்குப் புலங்களுடன், ஏற்கனவே உள்ள mock-ஐ நிர்வகிக்கிறது. சுத்தம் செய்தல் எவ்வளவு தூரம் செல்லும் என்பதை `action` தீர்மானிக்கிறது:

| `action`  | விளைவு                                                                                                    |
| --------- | --------------------------------------------------------------------------------------------------------- |
| `clear`   | அழைப்பு வரலாற்றை நீக்குகிறது. கட்டமைக்கப்பட்ட behavior அப்படியே இருக்கும்                                          |
| `reset`   | அழைப்பு வரலாறு, கட்டமைக்கப்பட்ட behavior மற்றும் வரிசையில் உள்ள `Once` மதிப்புகளை நீக்குகிறது. mock தொடர்ந்து கண்காணிக்கும்  |
| `restore` | அசல் behavior-ஐ மீட்டெடுத்து mock-ஐ விடுவிக்கிறது. பின்னர் வரும் `mock` அழைப்பு அதை மீண்டும் உருவாக்கும்              |

```js
manage_mock({ url: "**/api/todos", action: "restore" })
```

## Cloud வழங்குநர்கள் {#cloud-providers}

### `list_apps` {#list_apps}

ஒரு cloud வழங்குநரில் (BrowserStack App Automate, Sauce Labs App Storage, TestMu, TestingBot Storage அல்லது Digital.ai Applications) பதிவேற்றப்பட்ட ஆப்களைப் பட்டியலிடுகிறது. வழங்குநருக்குரிய credentials-ஐச் சூழலிலிருந்து படிக்கிறது. அமர்வு தேவையில்லை, மேலும் `enable_tools({ groups: ["cloud-apps"] })` வரை மறைக்கப்பட்டிருக்கும்.

| அளவுரு          | வகை                                                                                       | தேவை | இயல்புநிலை          | விளக்கம்                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------ | -------- | ---------------- | --------------------------------------------------------------------------- |
| `provider`         | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | Cloud வழங்குநர்                                                              |
| `sortBy`           | `"app_name" \| "uploaded_at"`                                                               | —        | `"uploaded_at"`  | வரிசைப்படுத்தும் முறை                                                                  |
| `organizationWide` | boolean                                                                                    | —        | `false`          | (BrowserStack மட்டும்) நிறுவனத்தின் எல்லாப் பயனர்களும் பதிவேற்றிய ஆப்களைப் பட்டியலிடுதல்      |
| `limit`            | number                                                                                     | —        | `20`             | அதிகபட்ச முடிவுகள். `organizationWide` `true` ஆக இருக்கும்போது பொருந்தும்                      |
| `region`           | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Sauce Labs region                                                           |

```js
// ஒவ்வொரு வழங்குநரிலும் ஆப்களைப் பட்டியலிடுதல்
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs", region: "us-west-1" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

---

### `upload_app` {#upload_app}

உள்ளூர் `.apk` அல்லது `.ipa`-ஐ ஒரு cloud வழங்குநருக்கு (BrowserStack, Sauce Labs, TestMu, TestingBot அல்லது Digital.ai) பதிவேற்றுகிறது. `start_session`-இல் பயன்படுத்துவதற்கான ஆப் URL-ஐத் தருகிறது. அமர்வு தேவையில்லை, மேலும் `enable_tools({ groups: ["cloud-apps"] })` வரை மறைக்கப்பட்டிருக்கும்.

| அளவுரு  | வகை                                                                                       | தேவை | இயல்புநிலை          | விளக்கம்                                      |
| ---------- | ------------------------------------------------------------------------------------------ | -------- | ---------------- | ------------------------------------------------ |
| `provider` | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | Cloud வழங்குநர்                                   |
| `path`     | string                                                                                     | ✓        | —                | `.apk` அல்லது `.ipa` கோப்புக்கான முழுமையான path       |
| `customId` | string                                                                                     | —        | —                | பின்னர் ஆப்பைக் குறிப்பிட விருப்பத்தேர்வான தனிப்பயன் ID |
| `region`   | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Sauce Labs region                                |

```js
// ஒவ்வொரு வழங்குநருக்கும் பதிவேற்றுதல்
upload_app({ provider: "browserstack", path: "/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", region: "us-west-1" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

## ஆவணங்கள் {#documentation}

### `query_docs` {#query_docs}

அதிகாரப்பூர்வ WebdriverIO ஆவணங்களைத் தேடி, மிகவும் பொருத்தமான பகுதிகளை, ஒவ்வொன்றையும் அதன் பக்கத் தலைப்பு, பிரிவுப் பாதை, `path` மற்றும் மதிப்பெண்ணுடன் தருகிறது. corpus முதல் பயன்பாட்டில் பெறப்பட்டு உள்ளூரில் cache செய்யப்படுகிறது. அமர்வு தேவையில்லை, படிக்க மட்டும், மேலும் எல்லாத் தளங்களிலும் பட்டியலிடப்படும். முடிவுகள் TOON வடிவத்தில் வரும்.

ஒரு வாக்கியத்தை அல்ல, 2 முதல் 3 தனித்துவமான முக்கியச் சொற்களைக் கொண்டு தேடுங்கள். `appium setup`, `devtools trace.zip` மற்றும் `allure reporter` ஒவ்வொன்றும் சரியான பக்கத்தை முதலில் தருகின்றன, அதேசமயம் முழுக் கேள்வி தரவரிசையை நீர்த்துப்போகச் செய்கிறது. ஒரு சொல் தொடர்பில்லாத பக்கத்துடனும் மோதலாம்: `wire` Wire Protocol-உடன் பொருந்துகிறது, எனவே ஒரு query தவறினால், சரியான பக்கத் தலைப்புடன் மீண்டும் முயலுங்கள். தேடுவதற்குப் பதிலாக உலாவ, ஒவ்வொரு பக்கத் தலைப்பு மற்றும் slug-க்காக `wdio://docs/index` resource-ஐப் படியுங்கள், பின்னர் ஒரு பக்கத்தை முழுமையாகப் படிக்க `wdio://docs/page/{slug}`.

நீங்கள் சார்ந்திருக்கும் எந்தப் பக்கத்தின் `path`-ஐயும் மேற்கோள் காட்டுங்கள்.

| அளவுரு  | வகை    | தேவை | இயல்புநிலை | விளக்கம்                                                                        |
| ---------- | ------- | -------- | ------- | ---------------------------------------------------------------------------------- |
| `query`    | string  | ✓        | —       | 2–3 தனித்துவமான முக்கியச் சொற்கள்: API பெயர், config key, பக்கத் தலைப்பு அல்லது அம்சம்           |
| `limit`    | number  | —        | `5`     | முடிவுகளின் எண்ணிக்கை (1–20)                                                           |
| `fullPage` | boolean | —        | `false` | பகுதிகளுக்குப் பதிலாக பொருந்திய முழுப் பக்கங்களைத் தருதல்                                  |

```js
query_docs({ query: "appium setup" })
query_docs({ query: "devtools trace.zip", fullPage: true, limit: 3 })
```