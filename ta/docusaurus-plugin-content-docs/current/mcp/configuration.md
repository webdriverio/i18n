---
id: configuration
title: உள்ளமைவு
description: "WebdriverIO MCP சேவையகத்தை உள்ளமைக்கவும்: session, browser, mobile, cloud provider, element கண்டறிதல் மற்றும் Appium விருப்பங்கள் உட்பட."
---

இந்தப் பக்கம் WebdriverIO MCP சேவையகத்திற்கான அனைத்து உள்ளமைவு விருப்பங்களையும் ஆவணப்படுத்துகிறது.

## MCP சேவையக உள்ளமைவு {#mcp-server-configuration}

MCP சேவையகம் உள்ளமைவுக் கோப்புகள் அல்லது கட்டளைகள் மூலம் உள்ளமைக்கப்படுகிறது.

### அடிப்படை உள்ளமைவு {#basic-configuration}

உங்கள் MCP உள்ளமைவுக் கோப்பைத் (எ.கா. `./.mcp.json`) திருத்தி, பின்வருவனவற்றைச் சேர்க்கவும்:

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

## சூழல் மாறிகள் {#environment-variables}

சேவையகம் தன்னைத் தொடங்கும் சூழலிலிருந்து இந்த மாறிகளைப் படிக்கிறது.

| மாறி                    | இயல்புநிலை    | விளக்கம்                                                                                                                                                                                                                                                                                  |
| ----------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WDIO_MCP_TOOLS`        | அமைக்கப்படவில்லை | தொடக்கத்திலிருந்தே ஒவ்வொரு tool-ஐயும் பட்டியலிட `all` என அமைக்கவும். இயல்பாக, தற்போதைய session-இன் platform-க்குப் பொருந்தாத tools-உம், விருப்பக் குழுக்களில் உள்ள tools-உம், பொருந்தும் session தொடங்கும் வரை அல்லது client `enable_tools`-ஐ அழைக்கும் வரை மறைக்கப்பட்டிருக்கும். tool பட்டியல் மாற்றங்களைப் புறக்கணிக்கும் clients-க்கு `all`-ஐப் பயன்படுத்தவும்.    |
| `WDIO_MCP_NETWORK_LOGS` | `none`        | `start_session`-க்கான இயல்புநிலை `networkLogs`: `none`, `failures`, அல்லது `all`. அழைப்பில் உள்ள `networkLogs` argument இதை மேலெழுதும். தவறான மதிப்பு சேவையகத் தொடக்கத்தைத் தோல்வியடையச் செய்யும்.                                                                                                                           |
| `WDIO_MCP_CACHE_DIR`    | `~/.wdio-mcp` | `query_docs` மற்றும் `wdio://docs/*` resources பயன்படுத்தும், cache செய்யப்பட்ட WebdriverIO ஆவணத் தொகுப்பிற்கான கோப்பகம்.                                                                                                                                                                                     |
| `APPIUM_URL`            | `127.0.0.1`   | உள்ளூர் Appium சேவையகத்தின் hostname, scheme இல்லாமல்.                                                                                                                                                                                                                                       |
| `APPIUM_URL_PORT`       | `4723`        | உள்ளூர் Appium சேவையகத்தின் port.                                                                                                                                                                                                                                                             |
| `APPIUM_PATH`           | `/`           | உள்ளூர் Appium சேவையகத்தின் அடிப்படைப் பாதை.                                                                                                                                                                                                                                                        |
| `APPIUM_PROTOCOL`       | `http`        | உள்ளூர் Appium சேவையகத்தின் protocol.                                                                                                                                                                                                                                                         |

`start_session`-இல் உள்ள `appiumConfig` அந்த session-க்கான `APPIUM_*` மதிப்புகளை மேலெழுதும்.

## Session விருப்பங்கள் {#session-options}

அனைத்து session விருப்பங்களும் `start_session` tool-க்கு அனுப்பப்படுகின்றன. browser மற்றும் mobile sessions இரண்டிற்கும் ஒரே ஒருங்கிணைந்த tool உள்ளது; `platform` அளவுரு session வகையைத் தீர்மானிக்கிறது.

### பொதுவான விருப்பங்கள் {#common-options}

#### `platform` {#platform}

<Option type={`"browser" | "electron" | "ios" | "android"`} required="Yes">

தானியக்கமாக்க வேண்டிய platform. `"electron"`-க்கு [Electron Session விருப்பங்கள்](#electron-session-options) பார்க்கவும்.

</Option>
#### `provider` {#provider}

<Option type={`"local" | "browserstack" | "saucelabs" | "testmu" | "testingbot" | "digitalai" | "external"`} default={`"local"`} required="No">

Session எங்கு இயங்குகிறது. தொலை சாதனங்களுக்கு cloud provider பெயரைப் பயன்படுத்தவும்; ஒவ்வொன்றிற்கும் அதற்கான சொந்த சூழல் மாறிகள் தேவை. எந்தவொரு W3C WebDriver endpoint-க்கும் `external`-ஐப் பயன்படுத்தவும். விவரங்களுக்கு [Cloud Providers](./cloud-providers) பார்க்கவும்.

</Option>
## Browser Session விருப்பங்கள் {#browser-session-options}

`platform: "browser"` sessions-க்கான விருப்பங்கள்.

### `browser` {#browser}

<Option type={`"chrome" | "firefox" | "edge" | "safari"`} required="Yes (for browser platform)">

தொடங்க வேண்டிய browser.

</Option>
### `browserVersion` {#browserversion}

<Option type="string" default={`"latest"`} required="No">

Browser பதிப்பு. Cloud providers-க்கு மட்டும் (இயல்புநிலை: latest).

</Option>
### `os` / `osVersion` {#os--osversion}

<Option type="string" required="No">

Cloud provider browser sessions-க்கான இயங்குதளம். மதிப்புகள் provider-க்கே உரியவை, மாற்றமின்றி அனுப்பப்படுகின்றன; [இயங்குதள மதிப்புகள்](./cloud-providers#operating-system-values) பார்க்கவும்.

</Option>
### `headless` {#headless}

<Option type="boolean" default="true" required="No">

Browser-ஐ headless பயன்முறையில் (தெரியும் சாளரம் இல்லாமல்) இயக்கவும். Browser-ஐப் பார்க்க `false` என அமைக்கவும்.

</Option>
### `windowWidth` {#windowwidth}

<Option type="number" default="1280" required="No">

-   **வரம்பு:** `400` - `3840`

Pixels-இல் ஆரம்ப browser சாளர அகலம்.

</Option>
### `windowHeight` {#windowheight}

<Option type="number" default="800" required="No">

-   **வரம்பு:** `400` - `2160`

Pixels-இல் ஆரம்ப browser சாளர உயரம்.

</Option>
### `navigationUrl` {#navigationurl}

<Option type="string" required="No">

Browser-ஐத் தொடங்கிய உடனேயே செல்ல வேண்டிய URL. `start_session`-ஐ அழைத்து, பின்னர் தனியாக `navigate`-ஐ அழைப்பதை விட அதிகத் திறன் வாய்ந்தது.

</Option>
### `attach` {#attach}

<Option type="boolean" default="false" required="No">

புதிய Chrome instance-ஐத் தொடங்குவதற்குப் பதிலாக ஏற்கனவே உள்ள ஒன்றுடன் இணைக்கவும். CDP வழியாக இணைக்க `launch_chrome`-க்குப் பிறகு பயன்படுத்தவும்.

</Option>
### `attachConfig` {#attachconfig}

<Option type={`{ port?: number; host?: string }`} default={`{ port: 9222, host: "localhost" }`} required="No">

Chrome remote debugging இணைப்பு உள்ளமைவு. `attach: true` ஆக இருக்கும்போது மட்டுமே பொருந்தும்.

</Option>
## Mobile Session விருப்பங்கள் {#mobile-session-options}

`platform: "ios"` அல்லது `platform: "android"` sessions-க்கான விருப்பங்கள்.

### `deviceName` {#devicename}

<Option type="string" required="Yes (for mobile platforms)">

சாதனம், simulator அல்லது emulator-இன் பெயர்.

**எடுத்துக்காட்டுகள்:**
-   iOS Simulator: `"iPhone 16"`, `"iPad Air (5th generation)"`
-   Android Emulator: `"Pixel 7"`, `"Nexus 5X"`
-   உண்மையான சாதனம்: உங்கள் கணினியில் காட்டப்படும் சாதனப் பெயர்

</Option>
### `platformVersion` {#platformversion}

<Option type="string" required="No">

சாதனம்/simulator/emulator-இன் OS பதிப்பு (எ.கா., iOS-க்கு `"18.0"`, Android-க்கு `"14"`).

</Option>
### `automationName` {#automationname}

<Option type={`"XCUITest" | "UiAutomator2"`} required="No">

Automation driver. iOS-க்கு இயல்பாக `XCUITest`, Android-க்கு `UiAutomator2`.

</Option>
### `udid` {#udid}

<Option type="string" required="No (Required for real iOS devices)">

தனித்துவ சாதன அடையாளங்காட்டி (Unique Device Identifier). உண்மையான iOS சாதனங்களுக்குத் தேவை (40-எழுத்து அடையாளங்காட்டி).

**UDID-ஐக் கண்டறிதல்:**
-   **iOS:** சாதனத்தை இணைத்து, Finder-ஐத் திறந்து, சாதனத்தைக் கிளிக் செய்யவும் → Serial Number (UDID-ஐக் காட்டக் கிளிக் செய்யவும்)
-   **Android:** terminal-இல் `adb devices`-ஐ இயக்கவும்

</Option>
### `appPath` {#apppath}

<Option type="string" required="No">

நிறுவி தொடங்க வேண்டிய application கோப்பிற்கான பாதை.

**ஆதரிக்கப்படும் வடிவங்கள்:**
-   iOS Simulator: `.app` கோப்பகம்
-   iOS உண்மையான சாதனம்: `.ipa` கோப்பு
-   Android: `.apk` கோப்பு

`appPath` வழங்கப்பட வேண்டும், அல்லது ஏற்கனவே இயங்கும் app-உடன் இணைக்க `noReset: true` அமைக்கப்பட வேண்டும்.

</Option>
### `app` {#app}

<Option type="string" required="No">

Cloud provider app URL (BrowserStack-க்கு `bs://...`, Sauce Labs-க்கு `storage:filename=`, TestMu-க்கு `lt://...`, TestingBot app_url, Digital.ai-க்கு `cloud:<name>`) அல்லது `customId`. Cloud mobile sessions-க்கு `appPath`-க்குப் பதிலாகப் பயன்படுத்தப்படுகிறது.

</Option>
### `appWaitActivity` {#appwaitactivity}

<Option type="string" required="No (Android only)">

App தொடங்கும்போது காத்திருக்க வேண்டிய activity. குறிப்பிடப்படவில்லை எனில், app-இன் main/launcher activity பயன்படுத்தப்படும்.

**எடுத்துக்காட்டு:** `"com.example.app.MainActivity"`

</Option>
### Session நிலை விருப்பங்கள் {#session-state-options}

#### `noReset` {#noreset}

<Option type="boolean" required="No">

Sessions-க்கு இடையே app நிலையைப் பாதுகாக்கவும். `true` ஆக இருக்கும்போது:
-   App தரவு பாதுகாக்கப்படும் (login நிலை, விருப்பத்தேர்வுகள் போன்றவை)
-   Session மூடப்படுவதற்குப் பதிலாக **detach** செய்யப்படும் (app இயங்கிக்கொண்டே இருக்கும்)
-   ஏற்கனவே இயங்கும் app-உடன் இணைக்க `appPath` இல்லாமலேயே பயன்படுத்தலாம்

</Option>
#### `fullReset` {#fullreset}

<Option type="boolean" required="No">

Session-க்கு முன் app-ஐ முழுமையாக மீட்டமைக்கவும்:
-   iOS: App-ஐ நீக்கி மீண்டும் நிறுவும்
-   Android: App தரவையும் cache-ஐயும் அழிக்கும்

App நிலையை முழுமையாகப் பாதுகாக்க `noReset: true` உடன் `fullReset: false` அமைக்கவும்.

</Option>
### Session காலாவதி {#session-timeout}

#### `newCommandTimeout` {#newcommandtimeout}

<Option type="number" default="300" required="No">

Session-ஐ முடிப்பதற்கு முன் Appium புதிய கட்டளைக்காக எவ்வளவு நேரம் (வினாடிகளில்) காத்திருக்கும் என்பது. நீண்ட debugging sessions-க்கு இதை அதிகரிக்கவும்.

</Option>
### தானியங்கு கையாளுதல் {#automatic-handling}

#### `autoGrantPermissions` {#autograntpermissions}

<Option type="boolean" default="true" required="No">

நிறுவும்போது/தொடங்கும்போது app அனுமதிகளைத் தானாக வழங்கவும் (camera, microphone, location போன்றவை).

:::note Android மட்டும்
இந்த விருப்பம் முதன்மையாக Android-ஐப் பாதிக்கிறது. கணினிக் கட்டுப்பாடுகள் காரணமாக iOS அனுமதிகள் வேறு விதமாகக் கையாளப்பட வேண்டும்.
:::

</Option>
#### `autoAcceptAlerts` {#autoacceptalerts}

<Option type="boolean" default="true" required="No">

Automation-இன் போது கணினி alerts-ஐ (dialogs) தானாக ஏற்கவும் ("Allow notifications?" போன்றவை).

</Option>
#### `autoDismissAlerts` {#autodismissalerts}

<Option type="boolean" default="false" required="No">

கணினி alerts-ஐ ஏற்பதற்குப் பதிலாக நிராகரிக்கவும். `true` ஆக இருக்கும்போது `autoAcceptAlerts`-ஐ விட முன்னுரிமை பெறும்.

</Option>
### Appium சேவையக இணைப்பு {#appium-server-connection}

`appiumConfig`-ஐப் பயன்படுத்தி ஒவ்வொரு session-க்கும் தனித்தனியாக Appium சேவையக இணைப்பை மேலெழுதவும்:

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

Appium சேவையக இணைப்பு. இயல்பாக `APPIUM_*` சூழல் மாறிகளைப் பயன்படுத்தும்; அவை அமைக்கப்படவில்லை எனில் `{ host: "127.0.0.1", port: 4723, path: "/" }`.

</Option>
## Electron Session விருப்பங்கள் {#electron-session-options}

`platform: "electron"` sessions-க்கான விருப்பங்கள். Electron உள்ளூரில் மட்டுமே இயங்கும் (`provider: "local"`), மேலும் சேவையகம் அதன் வாழ்க்கைச் சுழற்சியை நிர்வகிக்கிறது: Electron sessions-ஐ attach செய்ய முடியாது, `close_session` அவற்றை detach செய்ய முடியாது.

`electronRootDir` மூலமாகவோ, அல்லது `appBinaryPath` அல்லது `appEntryPoint` உடன் `wdio:electronServiceOptions` கொண்ட `capabilities` மூலமாகவோ session-ஐ app-க்குச் சுட்டவும்.

### `electronRootDir` {#electronrootdir}

<Option type="string" required="Conditional">

Electron Builder அல்லது Forge உள்ளமைவைக் கண்டறியப் பயன்படும் project root. `capabilities` ஆனது `appBinaryPath` அல்லது `appEntryPoint` உடன் `wdio:electronServiceOptions`-ஐ அமைக்காவிட்டால் இது தேவை.

</Option>
### `electronDeeplinkScheme` {#electrondeeplinkscheme}

<Option type="string" required="No">

`trigger_electron_deeplink` பயன்படுத்தும், colon இல்லாத URI scheme (எடுத்துக்காட்டாக `myapp`). சிற்றெழுத்தில் (lowercase) சேமிக்கப்படும்.

</Option>
## Cloud Provider விருப்பங்கள் {#cloud-provider-options}

### நற்சான்றுகள் {#credentials}

ஒவ்வொரு cloud provider-க்கும் அதற்கான சொந்த சூழல் மாறிகள் தேவை:

| Provider     | Username மாறி                | Access Key மாறி           |
| ------------ | ---------------------------- | ------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (host) | `DIGITALAI_ACCESS_KEY`    |

MCP சேவையகத்தைத் தொடங்கும் முன் இவற்றை அமைக்கவும்.

### `region` {#region}

<Option type={`"us-west-1" | "eu-central-1" | "apac-southeast-1"`} default={`"eu-central-1"`} required="No">

Sauce Labs data center பகுதி. பிற providers-க்குப் புறக்கணிக்கப்படும்.

</Option>
### `tunnel` {#tunnel}

<Option type={`boolean | "external"`} default="false" required="No">

Cloud provider sessions-க்கு உள்ளூர் tunnel routing-ஐ இயக்கவும் (localhost, staging சூழல்கள், உள் சேவைகளை அணுக). BrowserStack, Sauce Labs, TestMu மற்றும் TestingBot மட்டுமே tunnels-ஐத் தொடங்கும்; Digital.ai-க்கு tunnel ஆதரவு இல்லை, எனவே அங்கு இந்த flag-க்கு எந்த விளைவும் இல்லை.

-   `true` — Session-க்கு முன் tunnel-ஐத் தானாகத் தொடங்கி, மூடும்போது நிறுத்தும்
-   `"external"` — Tunnel ஏற்கனவே வெளிப்புறமாக இயங்குகிறது; provider-க்குப் பொருத்தமான flags-ஐ மட்டும் அமைக்கும்

`true`-ஐப் பயன்படுத்தும் முன், உங்கள் OS மற்றும் architecture-க்கு உரிய அமைவு வழிமுறைகளுக்கு provider-இன் local-binary resource-ஐப் (`wdio://browserstack/local-binary`, `wdio://saucelabs/local-binary`, `wdio://testmu/local-binary`, அல்லது `wdio://testingbot/local-binary`) படிக்கவும்.

</Option>
### `tunnelName` {#tunnelname}

<Option type="string" required="No">

Tunnel அடையாளப் பெயர். இயங்கும் tunnel-உடன் பொருந்த `tunnel: "external"` ஆக இருக்கும்போது தேவை. `tunnel: true` ஆக இருக்கும்போது, வழங்கப்படாவிட்டால் தனித்துவமான பெயர் தானாக உருவாக்கப்படும்.

</Option>
### `reporting` {#reporting}

<Option type={`{ project?: string; build?: string; session?: string }`} required="No">

Provider-இன் dashboard-இல் தெரியும் cloud provider session labels. BrowserStack, Sauce Labs, TestMu மற்றும் TestingBot முழுவதும் ஒரே மாதிரியாகச் செயல்படும். Digital.ai ஆனது session label-ஐ, அல்லது அது அமைக்கப்படாவிட்டால் project label-ஐ, தனது test பெயராகப் பயன்படுத்தும்; `build` அனுப்பப்படாது.

</Option>
### `trace` {#trace}

<Option type="boolean" default="false" required="No">

Trace பதிவை இயக்கவும். Session மூடப்படும்போது, அல்லது பின்வரும் `start_session` அதை மாற்றும்போது, சேவையகம் Playwright-இணக்கமான zip-ஐ வேலை கோப்பகத்தில் உள்ள `.trace/`-இல் `<timestamp>-<id8>.zip` எனும் பெயரில் எழுதும். `<timestamp>` என்பது `:` மற்றும் `.` ஆகியவை `-` ஆல் மாற்றப்பட்ட ISO நேரம், `<id8>` என்பது session ID-இன் முதல் எட்டு எழுத்துகள். [Traces-ஐப் பார்த்தல்](#viewing-traces) பார்க்கவும்.

</Option>
## Element கண்டறிதல் விருப்பங்கள் {#element-detection-options}

`get_elements` tool-க்கான விருப்பங்கள்.

### `inViewportOnly` {#inviewportonly}

<Option type="boolean" default="false" required="No">

தற்போதைய viewport-இல் தெரியும் elements-ஐ மட்டும் திருப்பி அனுப்பவும். நீண்ட பக்கங்களில் முடிவுகளைக் குறைக்க `true` என அமைக்கவும்.

</Option>
### `includeContainers` {#includecontainers}

<Option type="boolean" default="false" required="No">

முடிவுகளில் container/layout elements-ஐச் சேர்க்கவும்:

**Android containers:** `ViewGroup`, `FrameLayout`, `LinearLayout`, `RelativeLayout`, `ConstraintLayout`, `ScrollView`, `RecyclerView`

**iOS containers:** `View`, `StackView`, `CollectionView`, `ScrollView`, `TableView`

</Option>
### `includeBounds` {#includebounds}

<Option type="boolean" default="false" required="No">

பதிலில் element bounding box ஆயத்தொலைவுகளைச் (x, y, width, height) சேர்க்கவும்.

</Option>
### Pagination {#pagination}

#### `limit` {#limit}

<Option type="number" default="0 (unlimited)" required="No">

திருப்பி அனுப்ப வேண்டிய அதிகபட்ச elements எண்ணிக்கை.

</Option>
#### `offset` {#offset}

<Option type="number" default="0" required="No">

முடிவுகளைத் திருப்பி அனுப்பும் முன் தவிர்க்க வேண்டிய elements எண்ணிக்கை.

**எடுத்துக்காட்டு:** elements 21–40-ஐப் பெற:
```text
Get elements with limit 20 and offset 20
```

</Option>
## Accessibility Tree விருப்பங்கள் {#accessibility-tree-options}

`get_accessibility_tree` tool-க்கான விருப்பங்கள்; இது Electron sessions-க்கு மட்டுமே பட்டியலிடப்படும். Browsers `snapshot`-ஐப் பயன்படுத்துகின்றன.

### `limit` {#limit-1}

<Option type="number" default="0 (unlimited)" required="No">

திருப்பி அனுப்ப வேண்டிய அதிகபட்ச nodes எண்ணிக்கை.

</Option>
### `offset` {#offset-1}

<Option type="number" default="0" required="No">

Pagination-க்காகத் தவிர்க்க வேண்டிய nodes எண்ணிக்கை.

</Option>
### `roles` {#roles}

<Option type="string[]" default="All roles" required="No">

குறிப்பிட்ட accessibility roles-க்கு வடிகட்டவும்.

**பொதுவான roles:** `button`, `link`, `textbox`, `checkbox`, `radio`, `heading`, `img`, `listitem`

**எடுத்துக்காட்டு:** buttons மற்றும் links-ஐ மட்டும் பெற:
```text
Get accessibility tree filtered to button and link roles
```

</Option>
## Screenshot {#screenshot}

`get_screenshot` tool எந்த அளவுருக்களையும் ஏற்காது. Screenshots தானாகச் செயலாக்கப்படுகின்றன:

| மேம்படுத்தல்   | மதிப்பு   | விளக்கம்                                       |
| ------------- | -------- | ------------------------------------------------- |
| அதிகபட்ச பரிமாணம் | 2000px   | 2000px-ஐ விடப் பெரிய படங்கள் சிறிதாக்கப்படும்         |
| அதிகபட்ச கோப்பு அளவு | 1MB      | படங்கள் 1MB-க்குக் கீழ் இருக்கும்படி சுருக்கப்படும்           |
| வடிவம்        | PNG/JPEG | அதிகபட்ச சுருக்கத்துடன் PNG; அளவிற்குத் தேவைப்பட்டால் JPEG |

## Traces-ஐப் பார்த்தல் {#viewing-traces}

`wdio-show-trace` என்பது `@wdio/mcp` package-இன் ஒரு bin ஆகும். இது ஒரு trace zip-ஐ உள்ளூர் port-இல் வழங்கி, [player.vibium.dev](https://player.vibium.dev)-இல் உள்ள trace viewer-இல் திறக்கும்.

```sh
# ./.trace-இல் உள்ள புதிய zip
npx -p @wdio/mcp wdio-show-trace

# ஒரு குறிப்பிட்ட zip
npx -p @wdio/mcp wdio-show-trace path/to/trace.zip
```

பாதை இல்லாமல், மாற்ற நேரத்தின் அடிப்படையில் `./.trace`-இல் உள்ள புதிய `.zip`-ஐத் திறக்கும். சேவையகத்தை நிறுத்த Ctrl+C அழுத்தவும்.

## Session நடத்தை {#session-behavior}

### Session வகைகள் {#session-types}

| வகை       | விளக்கம்          | தானியங்கு Detach                              |
| ---------- | -------------------- | ---------------------------------------- |
| `browser`  | Browser session      | இல்லை                                       |
| `electron` | Electron app session | இல்லை                                       |
| `ios`      | iOS app session      | ஆம் (`noReset: true` அல்லது `appPath` இல்லையெனில்) |
| `android`  | Android app session  | ஆம் (`noReset: true` அல்லது `appPath` இல்லையெனில்) |

### பெயரிடப்பட்ட Sessions {#named-sessions}

சேவையகம் ஒரே நேரத்தில் பல sessions-ஐ இயக்க முடியும். ஒவ்வொரு session-க்கும் ஒரு session ID உண்டு, அதற்கு ஒரு பெயரும் இருக்கலாம்.

-   `start_session` அல்லது `attach_session`-இல் session-க்கு ஒரு `name` கொடுக்கவும். இயங்கும் sessions-இடையே பெயர்கள் தனித்துவமாக இருக்க வேண்டும்.
-   `onExisting: "close"` (இயல்புநிலை) செயலில் உள்ள session-ஐ மாற்றும். `onExisting: "keep"` ஏற்கனவே உள்ள sessions-ஐ இயங்க விடும். இயல்புநிலை session ஏற்கனவே இருந்தால், வைத்திருக்கப்படும் session இயல்புநிலையாக மாறாது, எனவே அதைப் பெயர் மூலம் குறிவைக்கவும்.
-   ஒரு session-ஐக் குறிவைக்க எந்தவொரு tool-க்கும் `session`-ஐ (பெயர் அல்லது session ID) அனுப்பவும். அது இல்லாமல், tool இயல்புநிலை session-இல் செயல்படும்.
-   குறிவைக்கப்பட்ட அழைப்பின் முடிவுகள், அல்லது ஒன்றுக்கு மேற்பட்ட sessions இயங்கும்போது எந்தவொரு அழைப்பின் முடிவுகளும், `[session: <name> (<id8>)]` என்று தொடங்கும். பெயரிடப்படாத sessions `[session: <id8>]` எனக் காட்டும்.
-   ஒரு session-இன் platform-க்குப் பொருந்தாத tool அந்த session-க்குப் பிழையைத் திருப்பி அனுப்பும்.
-   சேவையகச் செயல்முறை இயங்கும் வரை மட்டுமே பெயர்கள் நீடிக்கும்.

```js
start_session({ name: "shop", platform: "browser", browser: "chrome", navigationUrl: "https://example.com" })
start_session({ name: "admin", onExisting: "keep", platform: "browser", browser: "firefox" })
snapshot({ session: "admin" })
```

### Detach vs Close {#detach-vs-close}

| செயல்     | `detach: false` (Close)      | `detach: true` (Detach)                      |
| ---------- | ---------------------------- | -------------------------------------------- |
| Browser    | Browser-ஐ முழுமையாக மூடும்    | Browser-ஐ இயங்க வைத்து, WebDriver-ஐத் துண்டிக்கும் |
| Mobile App | App-ஐ நிறுத்தும்               | App-ஐ தற்போதைய நிலையில் இயங்க வைக்கும்           |
| பயன்பாடு   | அடுத்த session-க்குச் சுத்தமான தொடக்கம் | நிலையைப் பாதுகாத்தல், கைமுறை ஆய்வு            |

## செயல்திறன் கருத்தில் கொள்ள வேண்டியவை {#performance-considerations}

### Browser Automation {#browser-automation}

-   **Headless பயன்முறை** வேகமானது, ஆனால் காட்சி elements-ஐ render செய்யாது
-   **சிறிய சாளர அளவுகள்** screenshot எடுக்கும் நேரத்தைக் குறைக்கின்றன
-   **Element கண்டறிதல்** ஒரே script செயலாக்கத்துடன் மேம்படுத்தப்பட்டுள்ளது
-   **Screenshot மேம்படுத்தல்** திறமையான செயலாக்கத்திற்காகப் படங்களை 1MB-க்குக் கீழ் வைத்திருக்கிறது

### Mobile Automation {#mobile-automation}

-   **XML page source parsing** 2 HTTP அழைப்புகளை மட்டுமே பயன்படுத்துகிறது (பாரம்பரிய element queries-க்கு 600+)
-   **Accessibility ID selectors** மிக வேகமானவை, மிக நம்பகமானவை
-   **XPath selectors** மிக மெதுவானவை; கடைசி வழியாக மட்டுமே பயன்படுத்தவும்
-   **Pagination** (`limit` மற்றும் `offset`) பல elements உள்ள திரைகளுக்கு token பயன்பாட்டைக் குறைக்கிறது

### Token பயன்பாட்டு உதவிக்குறிப்புகள் {#token-usage-tips}

| அமைப்பு                    | தாக்கம்                                              |
| -------------------------- | --------------------------------------------------- |
| `inViewportOnly: true`     | திரைக்கு வெளியே உள்ள elements-ஐ வடிகட்டி, பதில் அளவைக் குறைக்கிறது |
| `includeContainers: false` | Layout elements-ஐ விலக்குகிறது (ViewGroup, போன்றவை)          |
| `includeBounds: false`     | x/y/width/height தரவைத் தவிர்க்கிறது                         |
| Pagination உடன் `limit`    | அனைத்தையும் ஒரே நேரத்தில் அல்லாமல் தொகுதிகளாக elements-ஐச் செயலாக்குகிறது  |

## Appium சேவையக அமைவு {#appium-server-setup}

Mobile automation-ஐப் பயன்படுத்தும் முன், Appium சரியாக உள்ளமைக்கப்பட்டுள்ளதா என உறுதிசெய்யவும்.

### அடிப்படை அமைவு {#basic-setup}

```sh
# Appium-ஐ global ஆக நிறுவவும்
npm install -g appium

# Drivers-ஐ நிறுவவும்
appium driver install xcuitest    # iOS
appium driver install uiautomator2  # Android

# சேவையகத்தைத் தொடங்கவும்
appium
```

### தனிப்பயன் சேவையக உள்ளமைவு {#custom-server-configuration}

```sh
# தனிப்பயன் host மற்றும் port உடன் தொடங்கவும்
appium --address 0.0.0.0 --port 4724

# Logging உடன் தொடங்கவும்
appium --log-level debug

# குறிப்பிட்ட base path உடன் தொடங்கவும்
appium --base-path /wd/hub
```

### நிறுவலைச் சரிபார்த்தல் {#verify-installation}

```sh
# நிறுவப்பட்ட drivers-ஐச் சரிபார்க்கவும்
appium driver list --installed

# Appium பதிப்பைச் சரிபார்க்கவும்
appium --version

# இணைப்பைச் சோதிக்கவும்
curl http://localhost:4723/status
```

## உள்ளமைவுச் சிக்கல்களைத் தீர்த்தல் {#troubleshooting-configuration}

### MCP சேவையகம் தொடங்கவில்லை {#mcp-server-not-starting}

1. npm/npx நிறுவப்பட்டுள்ளதா எனச் சரிபார்க்கவும்: `npm --version`
2. கைமுறையாக இயக்கிப் பார்க்கவும்: `npx @wdio/mcp`
3. பிழைகளுக்கு உங்கள் harness-இன் logs-ஐச் சரிபார்க்கவும்

### Appium இணைப்புச் சிக்கல்கள் {#appium-connection-issues}

1. Appium இயங்குகிறதா எனச் சரிபார்க்கவும்: `curl http://localhost:4723/status`
2. `start_session`-இல் உள்ள `appiumConfig` Appium சேவையக அமைப்புகளுடன் பொருந்துகிறதா எனச் சரிபார்க்கவும்
3. Appium port-இல் இணைப்புகளை firewall அனுமதிக்கிறதா என உறுதிசெய்யவும்

### Session தொடங்கவில்லை {#session-wont-start}

1. **Browser:** இலக்கு browser நிறுவப்பட்டுள்ளதா என உறுதிசெய்யவும்
2. **iOS:** Xcode மற்றும் simulators கிடைக்கின்றனவா எனச் சரிபார்க்கவும்
3. **Android:** `ANDROID_HOME`-ஐயும், emulator இயங்குகிறதா என்பதையும் சரிபார்க்கவும்
4. விரிவான பிழைச் செய்திகளுக்கு Appium சேவையக logs-ஐ மதிப்பாய்வு செய்யவும்

### Session காலாவதிகள் {#session-timeouts}

Debugging-இன் போது sessions காலாவதியானால்:
1. Session-ஐத் தொடங்கும்போது `newCommandTimeout`-ஐ அதிகரிக்கவும்
2. Sessions-க்கு இடையே நிலையைப் பாதுகாக்க `noReset: true`-ஐப் பயன்படுத்தவும்
3. App-ஐ இயங்க வைக்க மூடும்போது `detach: true`-ஐப் பயன்படுத்தவும்