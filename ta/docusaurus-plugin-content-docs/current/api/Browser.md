---
id: browser
title: பிரவுசர் ஆப்ஜெக்ட்
description: WebdriverIO-வில் பிரவுசர் அல்லது மொபைல் சாதனத்தைக் கட்டுப்படுத்தப் பயன்படும் பிரவுசர் ஆப்ஜெக்ட்டின் பண்புகள், மெத்தட்கள் மற்றும் நிகழ்வுகள் பற்றிய விளக்கம்.
---

__நீட்டிக்கிறது:__ [EventEmitter](https://nodejs.org/api/events.html#class-eventemitter)

பிரவுசர் ஆப்ஜெக்ட் என்பது பிரவுசர் அல்லது மொபைல் சாதனத்தைக் கட்டுப்படுத்த நீங்கள் பயன்படுத்தும் செஷன் இன்ஸ்டன்ஸ் ஆகும். நீங்கள் WDIO டெஸ்ட் ரன்னரைப் பயன்படுத்தினால், குளோபல் `browser` அல்லது `driver` ஆப்ஜெக்ட் மூலம் WebDriver இன்ஸ்டன்ஸை அணுகலாம் அல்லது [`@wdio/globals`](/docs/api/globals) பயன்படுத்தி இம்போர்ட் செய்யலாம். நீங்கள் WebdriverIO-வை ஸ்டாண்ட்அலோன் முறையில் பயன்படுத்தினால், பிரவுசர் ஆப்ஜெக்ட் [`remote`](/docs/api/modules#remoteoptions-modifier) மெத்தட் மூலம் திருப்பி அளிக்கப்படும்.

செஷன் டெஸ்ட் ரன்னரால் துவக்கப்படுகிறது. செஷனை முடிப்பதும் அவ்வாறே. இதுவும் டெஸ்ட் ரன்னர் செயல்முறையால் செய்யப்படுகிறது.

## பண்புகள் {#properties}

ஒரு பிரவுசர் ஆப்ஜெக்ட் பின்வரும் பண்புகளைக் கொண்டுள்ளது:

| பெயர் | வகை | விவரங்கள் |
| ---- | ---- | ------- |
| `capabilities` | `Object` | ரிமோட் சர்வரிலிருந்து ஒதுக்கப்பட்ட கேபபிலிட்டீஸ்.<br /><b>உதாரணம்:</b><pre>\{<br />  acceptInsecureCerts: false,<br />  browserName: 'chrome',<br />  browserVersion: '105.0.5195.125',<br />  chrome: \{<br />    chromedriverVersion: '105.0.5195.52',<br />    userDataDir: '/var/folders/3_/pzc_f56j15vbd9z3r0j050sh0000gn/T/.com.google.Chrome.76HD3S'<br />  \},<br />  'goog:chromeOptions': \{ debuggerAddress: 'localhost:64679' \},<br />  networkConnectionEnabled: false,<br />  pageLoadStrategy: 'normal',<br />  platformName: 'mac os x',<br />  proxy: \{},<br />  setWindowRect: true,<br />  strictFileInteractability: false,<br />  timeouts: \{ implicit: 0, pageLoad: 300000, script: 30000 \},<br />  unhandledPromptBehavior: 'dismiss and notify',<br />  'webauthn:extension:credBlob': true,<br />  'webauthn:extension:largeBlob': true,<br />  'webauthn:virtualAuthenticators': true<br />\}</pre> |
| `requestedCapabilities` | `Object` | ரிமோட் சர்வரிடம் கோரப்பட்ட கேபபிலிட்டீஸ்.<br /><b>உதாரணம்:</b><pre>\{ browserName: 'chrome' \}</pre>
| `sessionId` | `String` | ரிமோட் சர்வரிலிருந்து ஒதுக்கப்பட்ட செஷன் ஐடி. |
| `options` | `Object` | பிரவுசர் ஆப்ஜெக்ட் எவ்வாறு உருவாக்கப்பட்டது என்பதைப் பொறுத்து WebdriverIO [ஆப்ஷன்கள்](/docs/configuration). மேலும் [செட்அப் வகைகளைப்](/docs/setuptypes) பார்க்கவும். |
| `commandList` | `String[]` | பிரவுசர் இன்ஸ்டன்ஸில் பதிவுசெய்யப்பட்ட கமாண்டுகளின் பட்டியல் |
| `isChrome` | `Boolean` | இது Chrome இன்ஸ்டன்ஸா என்பதைக் குறிக்கிறது |
| `isFirefox` | `Boolean` | இது Firefox இன்ஸ்டன்ஸா என்பதைக் குறிக்கிறது |
| `isBidi` | `Boolean` | இந்த செஷன் Bidi-ஐப் பயன்படுத்துகிறதா என்பதைக் குறிக்கிறது |
| `isSauce` | `Boolean` | இந்த செஷன் Sauce Labs-இல் இயங்குகிறதா என்பதைக் குறிக்கிறது |
| `isMacApp` | `Boolean` | இந்த செஷன் நேட்டிவ் Mac ஆப்பிற்காக இயங்குகிறதா என்பதைக் குறிக்கிறது |
| `isWindowsApp` | `Boolean` | இந்த செஷன் நேட்டிவ் Windows ஆப்பிற்காக இயங்குகிறதா என்பதைக் குறிக்கிறது |
| `isMobile` | `Boolean` | மொபைல் செஷனைக் குறிக்கிறது. மேலும் [மொபைல் ஃபிளாக்குகள்](#mobile-flags) பகுதியில் பார்க்கவும். |
| `isAppium` | `Boolean` | Appium-ஆல் இயக்கப்படும் செஷனைக் குறிக்கிறது, இதில் ஒவ்வொரு மொபைல் செஷனும், மொபைல் அல்லாத Appium டிரைவரின் ஒவ்வொரு செஷனும் அடங்கும், எ.கா. Appium `safari`, `gecko` அல்லது `chromium` டிரைவர். மேலும் [Appium ஃபிளாக்](#appium-flag) பகுதியில் பார்க்கவும். |
| `isIOS` | `Boolean` | iOS செஷனைக் குறிக்கிறது. மேலும் [மொபைல் ஃபிளாக்குகள்](#mobile-flags) பகுதியில் பார்க்கவும். |
| `isAndroid` | `Boolean` | Android செஷனைக் குறிக்கிறது. மேலும் [மொபைல் ஃபிளாக்குகள்](#mobile-flags) பகுதியில் பார்க்கவும். |
| `isNativeContext` | `Boolean`  | மொபைல் `NATIVE_APP` கான்டெக்ஸ்டில் உள்ளதா என்பதைக் குறிக்கிறது. மேலும் [மொபைல் ஃபிளாக்குகள்](#mobile-flags) பகுதியில் பார்க்கவும். |
| `mobileContext` | `string`  | டிரைவர் இருக்கும் **தற்போதைய** கான்டெக்ஸ்டை இது வழங்கும், உதாரணமாக `NATIVE_APP`, Android-க்கு `WEBVIEW_<packageName>` அல்லது iOS-க்கு `WEBVIEW_<pid>`. இது `driver.getContext()`-க்கான கூடுதல் WebDriver அழைப்பைச் சேமிக்கும். மேலும் [மொபைல் ஃபிளாக்குகள்](#mobile-flags) பகுதியில் பார்க்கவும். |


## மெத்தட்கள் {#methods}

உங்கள் செஷனுக்குப் பயன்படுத்தப்படும் ஆட்டோமேஷன் பேக்எண்டின் அடிப்படையில், எந்த [புரோட்டோகால் கமாண்டுகள்](/docs/api/protocols) [பிரவுசர் ஆப்ஜெக்ட்டுடன்](/docs/api/browser) இணைக்கப்படும் என்பதை WebdriverIO அடையாளம் காண்கிறது. உதாரணமாக, நீங்கள் Chrome-இல் ஒரு ஆட்டோமேட்டட் செஷனை இயக்கினால், [`elementHover`](/docs/api/chromium#elementhover) போன்ற Chromium-க்கு குறிப்பிட்ட கமாண்டுகளை அணுகலாம், ஆனால் [Appium கமாண்டுகள்](/docs/api/appium) எதையும் அணுக முடியாது. இவை Appium-ஆல் இயக்கப்படும் ஒவ்வொரு செஷனுடனும் இணைக்கப்படுகின்றன, [Appium ஃபிளாக்](#appium-flag) பார்க்கவும்.

மேலும், பக்கத்தில் உள்ள [பிரவுசர்](/docs/api/browser) அல்லது [எலிமெண்டுகளுடன்](/docs/api/element) தொடர்புகொள்ள பயன்படுத்த பரிந்துரைக்கப்படும் வசதியான மெத்தட்களின் தொகுப்பை WebdriverIO வழங்குகிறது.

அதுமட்டுமின்றி, பின்வரும் கமாண்டுகளும் கிடைக்கின்றன:

| பெயர் | பாராமீட்டர்கள் | விவரங்கள் |
| ---- | ---------- | ------- |
| `addCommand` | - `commandName` (வகை: `String`)<br />- `fn` (வகை: `Function`)<br />- `attachToElement` (வகை: `boolean`) | கம்போசிஷன் நோக்கங்களுக்காக பிரவுசர் ஆப்ஜெக்ட்டிலிருந்து அழைக்கக்கூடிய கஸ்டம் கமாண்டுகளை வரையறுக்க அனுமதிக்கிறது. மேலும் [கஸ்டம் கமாண்ட்](/docs/customcommands) வழிகாட்டியில் படிக்கவும். |
| `overwriteCommand` | - `commandName` (வகை: `String`)<br />- `fn` (வகை: `Function`)<br />- `attachToElement` (வகை: `boolean`) | எந்தவொரு பிரவுசர் கமாண்டையும் கஸ்டம் செயல்பாட்டுடன் ஓவர்ரைட் செய்ய அனுமதிக்கிறது. இது ஃபிரேம்வொர்க் பயனர்களைக் குழப்பக்கூடும் என்பதால் கவனமாகப் பயன்படுத்தவும். மேலும் [கஸ்டம் கமாண்ட்](/docs/customcommands#overwriting-native-commands) வழிகாட்டியில் படிக்கவும். |
| `addLocatorStrategy` | - `strategyName` (வகை: `String`)<br />- `fn` (வகை: `Function`) | கஸ்டம் செலக்டர் ஸ்ட்ராடஜியை வரையறுக்க அனுமதிக்கிறது, மேலும் [செலக்டர்கள்](/docs/selectors#custom-selector-strategies) வழிகாட்டியில் படிக்கவும். |

## குறிப்புகள் {#remarks}

### மொபைல் ஃபிளாக்குகள் {#mobile-flags}

உங்கள் செஷன் மொபைல் சாதனத்தில் இயங்குகிறதா இல்லையா என்பதைப் பொறுத்து உங்கள் டெஸ்டை மாற்ற வேண்டுமெனில், சரிபார்க்க மொபைல் ஃபிளாக்குகளை அணுகலாம்.

உதாரணமாக, இந்த கான்ஃபிக் கொடுக்கப்பட்டால்:

```js
// wdio.conf.js
export const config = {
    // ...
    capabilities: \\{
        platformName: 'iOS',
        app: 'net.company.SafariLauncher',
        udid: '123123123123abc',
        deviceName: 'iPhone',
        // ...
    }
    // ...
}
```

உங்கள் டெஸ்டில் இந்த ஃபிளாக்குகளை இவ்வாறு அணுகலாம்:

```js
// குறிப்பு: `driver` என்பது `browser` ஆப்ஜெக்ட்டுக்குச் சமமானது, ஆனால் சொற்பொருள் ரீதியாக மிகவும் சரியானது
// எந்த குளோபல் வேரியபிளைப் பயன்படுத்த வேண்டும் என்பதை நீங்கள் தேர்வு செய்யலாம்
console.log(driver.isMobile) // வெளியீடு: true
console.log(driver.isIOS) // வெளியீடு: true
console.log(driver.isAndroid) // வெளியீடு: false
```

உதாரணமாக, சாதன வகையின் அடிப்படையில் உங்கள் [பேஜ் ஆப்ஜெக்ட்டுகளில்](../pageobjects) செலக்டர்களை வரையறுக்க விரும்பினால் இது பயனுள்ளதாக இருக்கும், இவ்வாறு:

```js
// mypageobject.page.js
import Page from './page'

class LoginPage extends Page {
    // ...
    get username() {
        const selectorAndroid = 'new UiSelector().text("Cancel").className("android.widget.Button")'
        const selectorIOS = 'UIATarget.localTarget().frontMostApp().mainWindow().buttons()[0]'
        const selectorType = driver.isAndroid ? 'android' : 'ios'
        const selector = driver.isAndroid ? selectorAndroid : selectorIOS
        return $(`${selectorType}=${selector}`)
    }
    // ...
}
```

குறிப்பிட்ட சாதன வகைகளுக்கு மட்டும் சில டெஸ்டுகளை இயக்கவும் இந்த ஃபிளாக்குகளைப் பயன்படுத்தலாம்:

```js
// mytest.e2e.js
describe('my test', () => {
    // ...
    // Android சாதனங்களில் மட்டும் டெஸ்டை இயக்கவும்
    if (driver.isAndroid) {
        it('tests something only for Android', () => {
            // ...
        })
    }
    // ...
})
```

### Appium ஃபிளாக் {#appium-flag}

Appium-ஆல் இயக்கப்படும் ஒவ்வொரு செஷனுக்கும் `isAppium` ஃபிளாக் `true` ஆக இருக்கும். இதில் அனைத்து மொபைல் செஷன்களும், மொபைல் சாதனத்தை ஆட்டோமேட் செய்யாத மற்றும் `isMobile` `false` ஆக உள்ள Appium டிரைவர்களின் செஷன்களும் அடங்கும், எ.கா. Appium `safari`, `gecko` அல்லது `chromium` டிரைவர்:

```js
// wdio.conf.js
export const config = {
    // ...
    capabilities: {
        platformName: 'mac',
        'appium:automationName': 'safari'
    }
    // ...
}
```

```js
console.log(driver.isMobile) // வெளியீடு: false
console.log(driver.isAppium) // வெளியீடு: true
```

WebdriverIO இந்த அனைத்து செஷன்களுடனும் [Appium கமாண்டுகளை](/docs/api/appium) இணைக்கிறது. எந்த Appium டிரைவர் எந்த கமாண்டை ஆதரிக்கிறது என்பது அதற்குத் தெரியாது: ஒரு டிரைவர் ஒரு கமாண்டைச் செயல்படுத்தவில்லை என்றால், டிரைவர் பதிலளிக்கும் பிழையுடன் அந்த கமாண்ட் தோல்வியடையும்.

```js
if (driver.isAppium) {
    console.log(await driver.getAppiumCommands())
}
```

### நிகழ்வுகள் {#events}
பிரவுசர் ஆப்ஜெக்ட் ஒரு EventEmitter ஆகும், மேலும் உங்கள் பயன்பாட்டு நிகழ்வுகளுக்காக சில நிகழ்வுகள் வெளியிடப்படுகின்றன.

நிகழ்வுகளின் பட்டியல் இதோ. இது இன்னும் கிடைக்கக்கூடிய நிகழ்வுகளின் முழுமையான பட்டியல் அல்ல என்பதை நினைவில் கொள்ளவும்.
மேலும் பல நிகழ்வுகளின் விளக்கங்களை இங்கே சேர்த்து ஆவணத்தைப் புதுப்பிக்க தயங்காமல் பங்களிக்கவும்.

#### `command` {#command}

WebdriverIO ஒரு WebDriver Classic கமாண்டை அனுப்பும் போதெல்லாம் இந்த நிகழ்வு வெளியிடப்படுகிறது. இது பின்வரும் தகவல்களைக் கொண்டுள்ளது:

- `command`: கமாண்ட் பெயர், எ.கா. `navigateTo`
- `method`: கமாண்ட் கோரிக்கையை அனுப்பப் பயன்படுத்தப்பட்ட HTTP மெத்தட், எ.கா. `POST`
- `endpoint`: கமாண்ட் எண்ட்பாயிண்ட், எ.கா. `/session/fc8dbda381a8bea36a225bd5fd0c069b/url`
- `body`: கமாண்ட் பேலோட், எ.கா. `{ url: 'https://webdriver.io' }`

#### `result` {#result}

WebdriverIO ஒரு WebDriver Classic கமாண்டின் முடிவைப் பெறும் போதெல்லாம் இந்த நிகழ்வு வெளியிடப்படுகிறது. இது `command` நிகழ்வில் உள்ள அதே தகவல்களுடன் பின்வரும் கூடுதல் தகவலையும் கொண்டுள்ளது:

- `result`: கமாண்ட் முடிவு

#### `bidiCommand` {#bidicommand}

WebdriverIO பிரவுசர் டிரைவருக்கு ஒரு WebDriver Bidi கமாண்டை அனுப்பும் போதெல்லாம் இந்த நிகழ்வு வெளியிடப்படுகிறது. இது பின்வருவன பற்றிய தகவல்களைக் கொண்டுள்ளது:

- `method`: WebDriver Bidi கமாண்ட் மெத்தட்
- `params`: தொடர்புடைய கமாண்ட் பாராமீட்டர் ([API](/docs/api/webdriverBidi) பார்க்கவும்)
- `id`: கமாண்ட் ஐடி, இந்த கமாண்டின் `bidiResult` நிகழ்வில் உள்ளதைப் போன்றதே

#### `bidiResult` {#bidiresult}

கமாண்ட் வெற்றிகரமாகச் செயல்படுத்தப்பட்டால், நிகழ்வு பேலோட் இவ்வாறு இருக்கும்:

- `type`: `success`
- `id`: கமாண்ட் ஐடி
- `result`: கமாண்ட் முடிவு ([API](/docs/api/webdriverBidi) பார்க்கவும்)

கமாண்ட் பிழை ஏற்பட்டால், நிகழ்வு பேலோட் இவ்வாறு இருக்கும்:

- `type`: `error`
- `id`: கமாண்ட் ஐடி
- `error`: பிழைக் குறியீடு, எ.கா. `invalid argument`
- `message`: பிழை பற்றிய விவரங்கள்
- `stacktrace`: ஒரு ஸ்டாக் ட்ரேஸ்

#### `request.start` {#requeststart}
ஒரு WebDriver கோரிக்கை டிரைவருக்கு அனுப்பப்படுவதற்கு முன் இந்த நிகழ்வு தூண்டப்படுகிறது. இது கோரிக்கை மற்றும் அதன் பேலோட் பற்றிய தகவல்களைக் கொண்டுள்ளது.

```ts
browser.on('request.start', (ev: RequestInit) => {
    // ...
})
```

#### `request.end` {#requestend}
டிரைவருக்கு அனுப்பப்பட்ட கோரிக்கைக்கு பதில் கிடைத்தவுடன் இந்த நிகழ்வு தூண்டப்படுகிறது. நிகழ்வு ஆப்ஜெக்ட் ரெஸ்பான்ஸ் பாடியை முடிவாகக் கொண்டிருக்கும், அல்லது WebDriver கமாண்ட் தோல்வியடைந்தால் ஒரு பிழையைக் கொண்டிருக்கும்.

```ts
browser.on('request.end', (ev: { result: unknown, error?: Error }) => {
    // ...
})
```

#### `request.retry` {#requestretry}
உதாரணமாக நெட்வொர்க் சிக்கல் காரணமாக, WebdriverIO கமாண்டை மீண்டும் இயக்க முயற்சிக்கும் போது ரீட்ரை நிகழ்வு உங்களுக்குத் தெரிவிக்கும். இது ரீட்ரைக்குக் காரணமான பிழை மற்றும் ஏற்கனவே செய்யப்பட்ட ரீட்ரைகளின் எண்ணிக்கை பற்றிய தகவல்களைக் கொண்டுள்ளது.

```ts
browser.on('request.retry', (ev: { error: Error, retryCount: number }) => {
    // ...
})
```

#### `request.performance` {#requestperformance}
இது WebDriver நிலை செயல்பாடுகளை அளவிடுவதற்கான ஒரு நிகழ்வு. WebdriverIO, WebDriver பேக்எண்டுக்கு ஒரு கோரிக்கையை அனுப்பும் போதெல்லாம், சில பயனுள்ள தகவல்களுடன் இந்த நிகழ்வு வெளியிடப்படும்:

- `durationMillisecond`: மில்லிவினாடியில் கோரிக்கையின் கால அளவு.
- `error`: கோரிக்கை தோல்வியடைந்தால் பிழை ஆப்ஜெக்ட்.
- `request`: கோரிக்கை ஆப்ஜெக்ட். இதில் url, method, headers போன்றவற்றைக் காணலாம்.
- `retryCount`: இது `0` ஆக இருந்தால், கோரிக்கை முதல் முயற்சியாகும். WebDriverIO பின்னணியில் ரீட்ரை செய்யும் போது இது அதிகரிக்கும்.
- `success`: கோரிக்கை வெற்றியடைந்ததா இல்லையா என்பதைக் குறிக்கும் Boolean. இது `false` ஆக இருந்தால், `error` பண்பும் வழங்கப்படும்.

ஒரு உதாரண நிகழ்வு:
```js
Object {
  "durationMillisecond": 0.01770925521850586,
  "error": [Error: Timeout],
  "request": Object { ... },
  "retryCount": 0,
  "success": false,
},
```

### கஸ்டம் கமாண்டுகள் {#custom-commands}

பொதுவாகப் பயன்படுத்தப்படும் வொர்க்ஃப்ளோக்களை எளிமைப்படுத்த, பிரவுசர் ஸ்கோப்பில் கஸ்டம் கமாண்டுகளை அமைக்கலாம். மேலும் தகவலுக்கு எங்கள் [கஸ்டம் கமாண்டுகள்](/docs/customcommands#adding-custom-commands) வழிகாட்டியைப் பார்க்கவும்.