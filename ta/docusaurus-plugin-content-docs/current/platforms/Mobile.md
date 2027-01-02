---
id: mobile
title: மொபைல் ஆப்கள்
description: Android மற்றும் iOS எமுலேட்டர்கள், சிமுலேட்டர்கள், உண்மையான சாதனங்கள் மற்றும் சாதன கிளவுட்களில் நேட்டிவ், ஹைப்ரிட் மற்றும் மொபைல் வெப் ஆப்களுக்கான WebdriverIO சோதனைகளை அமைத்து இயக்குங்கள்.
---

WebdriverIO, WebDriver புரோட்டோகாலைப் பயன்படுத்தும் [Appium](/docs/appium) மூலம் Android மற்றும் iOS-ஐ தானியக்கமாக்குகிறது. உங்கள் சோதனைகள் பிரவுசர் சோதனைகளைப் போலவே அதே `browser` ஆப்ஜெக்ட் (`driver` என்ற மாற்றுப் பெயருடன்), `$`/`$$` செலக்டர்கள் மற்றும் `expect` மேட்சர்களைப் பயன்படுத்துகின்றன. Appium ஒவ்வொரு செஷனையும் `appium:automationName` மூலம் தேர்ந்தெடுக்கப்பட்ட பிளாட்ஃபார்ம் டிரைவருக்கு அனுப்புகிறது. Android-க்கு அது `UiAutomator2` ஆகும், கூடுதல் செலக்டர் உத்திகளைத் திறக்கும் மாற்றாக Espresso உள்ளது. iOS மற்றும் iPadOS-க்கு அது `XCUITest` ஆகும். இந்த டிரைவர்களைக் கொண்டு நீங்கள் நேட்டிவ் ஆப்களையும், Android-இல் Chrome அல்லது iOS-இல் Safari-இல் மொபைல் வெப்பையும் சோதிக்கலாம். நேட்டிவ் கான்டெக்ஸ்ட் மற்றும் உட்பொதிக்கப்பட்ட வெப்வியூக்களுக்கு இடையே மாறி ஹைப்ரிட் ஆப்களையும் சோதிக்கலாம். செஷன்கள் Android எமுலேட்டர்கள், iOS சிமுலேட்டர்கள், உண்மையான சாதனங்கள் அல்லது Sauce Labs, BrowserStack, TestingBot மற்றும் TestMu AI போன்ற சாதன கிளவுட்களில் இயங்கலாம். [`@wdio/appium-service`](/docs/appium-service) உங்களுக்காக ஒரு லோக்கல் Appium சர்வரைத் தொடங்கி நிறுத்துகிறது. மூல Appium API-க்கு மேலாக, WebdriverIO `tap`, `swipe`, `longPress`, `scrollIntoView` மற்றும் `switchContext` போன்ற கிராஸ்-பிளாட்ஃபார்ம் [மொபைல் கட்டளைகளைச்](/docs/api/mobile) சேர்க்கிறது.

## விரைவுத் தொடக்கம் {#quick-start}

முன்தேவைகள்: Android-க்கு, Android SDK மற்றும் ஒரு எமுலேட்டருடன் கூடிய Android Studio; iOS-க்கு, macOS-இல் Xcode மற்றும் ஒரு சிமுலேட்டர். `npx appium-installer` சூழல் அமைப்பின் வழியாக உங்களுக்கு வழிகாட்டுகிறது, மேலும் `npm init wdio@latest .` ஒரு மொபைல் ப்ராஜெக்டை உருவாக்குகிறது (Android அல்லது iOS-ஐத் தேர்ந்தெடுக்கவும்). கைமுறையாக அமைக்க:

```sh
npm install --save-dev @wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter @wdio/appium-service appium tsx
npx appium driver install uiautomator2   # Android
npx appium driver install xcuitest       # iOS
```

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    port: 4723,
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        platformName: 'Android',
        'appium:deviceName': 'Android GoogleAPI Emulator',
        'appium:platformVersion': '12.0',
        'appium:automationName': 'UiAutomator2',
        'appium:app': './path/to/app.apk'
    }],
    services: ['appium'],
    logLevel: 'info',
    waitforTimeout: 10000,
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/app.e2e.ts"
import { expect, driver, $ } from '@wdio/globals'

describe('My app', () => {
    it('should open the contacts screen', async () => {
        await $('~Contacts').click()
        await expect($('~Add contact')).toBeDisplayed()
    })

    it('should interact with a webview', async () => {
        await driver.switchContext({ title: 'My Webview Title' })
        await expect($('h1')).toBeDisplayed()
    })
})
```

```sh
npx wdio run ./wdio.conf.ts
```

`~` என்பது accessibility id செலக்டர் ஆகும்: இது Android-இல் `content-description`-க்கும் iOS-இல் `accessibilityIdentifier`-க்கும் பொருந்துகிறது, மேலும் இதுவே பரிந்துரைக்கப்படும் கிராஸ்-பிளாட்ஃபார்ம் உத்தியாகும். எடுத்துக்காட்டு id-கள், வெப்வியூ தலைப்பு மற்றும் ஆப் பாதையை உங்களுடையவற்றைக் கொண்டு மாற்றவும்.

மற்ற இலக்குகளுக்கு கேபபிலிட்டிகளை மட்டும் மாற்றினால் போதும்:

```ts title="iOS simulator (native app)"
{
    platformName: 'iOS',
    'appium:deviceName': 'iPhone Simulator',
    'appium:platformVersion': '16.4',
    'appium:automationName': 'XCUITest',
    'appium:app': './path/to/MyApp.app' // சிமுலேட்டர்களுக்கு .app, உண்மையான சாதனங்களுக்கு கையொப்பமிடப்பட்ட .ipa
}
```

```ts title="Mobile web (Chrome on an Android emulator)"
{
    platformName: 'Android',
    browserName: 'Chrome',
    'appium:deviceName': 'Android GoogleAPI Emulator',
    'appium:platformVersion': '12.0',
    'appium:automationName': 'UiAutomator2'
}
```

iOS மொபைல் வெப்பிற்கு, `platformName: 'iOS'`, `browserName: 'Safari'` மற்றும் `'appium:automationName': 'XCUITest'` ஆகியவற்றைப் பயன்படுத்தவும்.

## உங்கள் பாதையைத் தேர்ந்தெடுங்கள் {#choose-your-path}

- [Appium அமைப்பு](/docs/appium): Appium எந்த பிளாட்ஃபார்ம்களை உள்ளடக்குகிறது (iOS, Android, Tizen, TV ஆப்கள்) மற்றும் டூல்செயினை எவ்வாறு நிறுவுவது.
- [Appium சர்வீஸ்](/docs/appium-service): சர்வீஸ் விருப்பங்கள் (`args`, `command`, `logPath`), Appium Inspector-ஐத் திறக்க `npx start-appium-inspector`, மற்றும் மெதுவான XPath செலக்டர்களுக்கான பீட்டா ஆப்டிமைசர்.
- [மொபைல் கட்டளைகள்](/docs/api/mobile): கிராஸ்-பிளாட்ஃபார்ம் சைகைகள் மற்றும் உதவிக் கருவிகள். [`getContexts`](/docs/api/mobile/getContexts) மற்றும் [`switchContext`](/docs/api/mobile/switchContext) மூலம் ஹைப்ரிட் ஆப்களையும், iOS-க்கான வெப்வியூ கேபபிலிட்டிகளையும் உள்ளடக்குகிறது.
- [மொபைல் செலக்டர்கள்](/docs/selectors#mobile-selectors): accessibility id, Android UiAutomator, Espresso data/view மேட்சர்கள் மற்றும் iOS predicate strings மற்றும் class chains.
- [Appium புரோட்டோகால் கட்டளைகள்](/docs/api/appium): `driver`-இல் கிடைக்கும் மூல Appium எண்ட்பாயின்ட்கள்.
- [Flutter ஆப்கள்](/docs/flutter-testing/introduction): Flutter-க்கு ஏன் Appium Flutter Driver தேவை, பின்னர் [ஆப்பைத் தயார் செய்யுங்கள்](/docs/flutter-testing/preparing-flutter-application), [Appium-ஐ கட்டமைக்கவும்](/docs/flutter-testing/base-appium-configuration), [WebdriverIO-வை அமைக்கவும்](/docs/flutter-testing/setting-up-webdriverio) மற்றும் [சோதனைகளை எழுதுங்கள்](/docs/flutter-testing/writing-tests).
- [கிளவுட் சேவைகள்](/docs/cloudservices): ஹோஸ்ட் செய்யப்பட்ட உண்மையான சாதனங்களில் இயக்க Sauce Labs, BrowserStack, TestingBot, TestMu AI, Perfecto அல்லது RobotActions உடன் இணைக்கவும்.
- [விஷுவல் டெஸ்டிங்](/docs/visual-testing): நேட்டிவ் ஆப்கள், ஹைப்ரிட் ஆப்கள் மற்றும் மொபைல் பிரவுசர்களுக்கான பட ஒப்பீடு. மொபைலில் Percy-க்கு, [App Percy](/docs/visual-testing/integrate-with-app-percy)-ஐப் பார்க்கவும்.
- [மல்டி-ரிமோட்](/docs/multiremote): ஒரே சோதனையில் பல சாதனங்கள் அல்லது பிரவுசர்களை ஒருங்கிணைக்கவும்.

[`browser.emulate('device', ...)`](/docs/emulation) மூலம் டெஸ்க்டாப் பிரவுசரில் ஒரு சாதன வியூபோர்ட்டை எமுலேட் செய்வது மொபைல் சோதனை அல்ல. டெஸ்க்டாப் பிரவுசர் எஞ்சின்கள் மொபைல் எஞ்சின்களிலிருந்து வேறுபடுகின்றன, எனவே அதற்குப் பதிலாக உண்மையான மொபைல் பிரவுசருடன் Appium-ஐப் பயன்படுத்தவும்.

## சிக்கல் தீர்வு {#troubleshooting}

- செஷன் தொடங்கவில்லை: உங்கள் `appium:automationName`-க்கான Appium டிரைவர் நிறுவப்பட்டுள்ளதா என்பதையும், எமுலேட்டர் அல்லது சிமுலேட்டர் இயங்குகிறதா என்பதையும் உறுதிப்படுத்தவும். நீங்கள் Appium போர்ட்டை மாற்றவில்லை என்றால் `port: 4723`-ஐப் பயன்படுத்தவும்.
- iOS-ஆல் வெப்வியூவைக் கண்டுபிடிக்க முடியவில்லை: `appium:webviewConnectRetries`, `appium:webviewConnectTimeout` அல்லது `appium:includeSafariInWebviews`-ஐ முயற்சிக்கவும் ([ஹைப்ரிட் ஆப்கள்](/docs/api/mobile#hybrid-apps) பார்க்கவும்).
- Android வெப்வியூ தோன்ற தாமதமாகிறது: `getContexts`/`switchContext`-இல் `androidWebviewConnectionRetryTime` மற்றும் `androidWebviewConnectTimeout`-ஐ சரிசெய்யவும்.
- நேட்டிவ் செலக்டர்களால் Flutter விட்ஜெட்கள் கண்டுபிடிக்கப்படவில்லை: இது எதிர்பார்க்கப்படுவதே. [Flutter வழிகாட்டியில்](/docs/flutter-testing/introduction) விவரிக்கப்பட்டுள்ள Flutter டிரைவர் மற்றும் ஃபைண்டர்களைப் பயன்படுத்தவும்.

## அடுத்த படிகள் {#next-steps}

- [கட்டமைப்பு](/docs/configuration) மற்றும் [கேபபிலிட்டிகள்](/docs/capabilities) குறிப்புகள்.
- Android மற்றும் iOS ஸ்பெக்களுக்கு இடையே திரைகளைப் பகிர [Page Object Pattern](/docs/pageobjects).
- Appium மூலம் iOS மற்றும் Android செஷன்களை ஒரு AI ஏஜென்ட் இயக்க அனுமதிக்க [MCP](/docs/mcp).
- மற்ற பிளாட்ஃபார்ம்கள்: [வெப் பிரவுசர்கள்](/docs/platforms/web), [டெஸ்க்டாப் ஆப்கள்](/docs/platforms/desktop), [எக்ஸ்டென்ஷன்கள் & எடிட்டர்கள்](/docs/platforms/apps-and-extensions).