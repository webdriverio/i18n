---
id: desktop
title: டெஸ்க்டாப் ஆப்கள்
description: நேட்டிவ் macOS ஆப்களுக்கும், macOS, Windows மற்றும் Linux-இல் இயங்கும் Electron, Tauri மற்றும் Dioxus ஆப்களுக்கும் சரியான WebdriverIO அமைப்பைத் தேர்ந்தெடுத்து, முதல் டெஸ்டை இயக்குங்கள்.
---

ஒரு டெஸ்க்டாப் ஆப்பை WebdriverIO எவ்வாறு ஆட்டோமேட் செய்கிறது என்பது அந்த ஆப் எவ்வாறு உருவாக்கப்பட்டுள்ளது என்பதைப் பொறுத்தது. நேட்டிவ் macOS ஆப்கள் Mac2 டிரைவருடன் (`'appium:automationName': 'Mac2'`) [Appium](/docs/appium) மூலம் ஆட்டோமேட் செய்யப்படுகின்றன, இதற்கு Xcode தேவை. வெப் அடிப்படையிலான ஃப்ரேம்வொர்க் மூலம் உருவாக்கப்பட்ட ஆப்கள், ஒரு பிரத்யேக WebdriverIO சர்வீஸ் மூலம் அவற்றின் உட்பொதிக்கப்பட்ட பிரவுசர் இஞ்சின் வழியாக இயக்கப்படுகின்றன. [Electron சர்வீஸ்](/docs/desktop-testing/electron) தானாக நிறுவப்படும் Chromedriver வழியாக Chromium-ஐப் பயன்படுத்துகிறது, மேலும் Electron main-process API-களையும் அழைக்க முடியும். [Tauri சர்வீஸ்](/docs/desktop-testing/tauri) மற்றும் [Dioxus சர்வீஸ்](/docs/desktop-testing/dioxus) ஆப்பரேட்டிங் சிஸ்டம் webview-ஐ இயக்குகின்றன: Windows-இல் WebView2, macOS-இல் WKWebView மற்றும் Linux-இல் WebKitGTK. இந்த மூன்று சர்வீஸ்களும் ஒரே டெஸ்ட் தொகுப்பை Windows, macOS மற்றும் Linux-இல் இயக்குகின்றன. நேட்டிவ் Windows ஆப்களுக்கு இன்று பரிந்துரைக்கப்பட்ட டிரைவர் எதுவும் இல்லை: Appium-இன் Windows Driver, Microsoft-இன் WinAppDriver மீது கட்டமைக்கப்பட்டுள்ளது, அது இனி பராமரிக்கப்படுவதில்லை. தன்னிச்சையான நேட்டிவ் Linux ஆப்களை ஆட்டோமேட் செய்வதற்கு ஆவணப்படுத்தப்பட்ட ஆதரவு எதுவும் இல்லை.

| ஆப் வகை | macOS | Windows | Linux | எப்படி |
|----------|-------|---------|-------|-----|
| நேட்டிவ் ஆப் | ஆம் | பரிந்துரைக்கப்படவில்லை | ஆவணப்படுத்தப்படவில்லை | Appium Mac2 டிரைவர் |
| Electron | ஆம் | ஆம் | ஆம் | `@wdio/electron-service` (Chromedriver) |
| Tauri | ஆம் | ஆம் | ஆம் | `@wdio/tauri-service` (உட்பொதிக்கப்பட்ட பிளகின், `tauri-driver` அல்லது CrabNebula) |
| Dioxus | ஆம் | ஆம் | ஆம் | `@wdio/dioxus-service` (உட்பொதிக்கப்பட்ட டிரைவர்; வெளிப்புற டிரைவர் Windows-இல் மட்டும்) |

## விரைவுத் தொடக்கம் {#quick-start}

`npm create wdio@latest ./` இவை அனைத்தையும் ஸ்கேஃபோல்ட் செய்கிறது. "Desktop Testing - of Electron, Tauri, Dioxus, or macOS Applications" என்பதைத் தேர்ந்தெடுத்து, பின்னர் உங்கள் ஃப்ரேம்வொர்க்கைத் தேர்ந்தெடுங்கள். கீழே உள்ள ஒவ்வொரு அமைப்பிற்கும் `@wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter tsx` மற்றும் `"types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]` உடன் கூடிய `tsconfig.json` தேவை.

### Electron (macOS, Windows, Linux) {#electron-macos-windows-linux}

```sh
npm install --save-dev @wdio/electron-service
```

```ts title="wdio.conf.ts"
/// <reference types="@wdio/electron-service" />
export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        browserName: 'electron',
        'wdio:electronServiceOptions': {
            // Electron Forge / electron-builder அவுட்புட்டின் தானியங்கி கண்டறிதல் தோல்வியடைந்தால் மட்டுமே தேவை
            // appBinaryPath: './dist-electron/linux-unpacked/myApp',
            appArgs: []
        }
    }],
    services: ['electron'],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/app.e2e.ts"
import { browser } from '@wdio/globals'

describe('Electron Testing', () => {
    it('should print application title', async () => {
        console.log('Hello', await browser.getTitle(), 'application!')
    })
})
```

main process-இல் கோடை இயக்க `browser.electron.execute((electron, ...args) => { ... })`-ஐயும், Electron API-களை மாக் செய்ய `browser.electron.mock()`-ஐயும் பயன்படுத்துங்கள்.

### நேட்டிவ் macOS ஆப் (Appium Mac2) {#native-macos-app-appium-mac2}

```sh
npm install --save-dev @wdio/appium-service appium appium-mac2-driver
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    port: 4723,
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        platformName: 'Mac',
        'appium:automationName': 'Mac2',
        'appium:bundleId': 'com.apple.calculator'
    }],
    services: ['appium'],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/calculator.e2e.ts"
import { expect, $ } from '@wdio/globals'

describe('MacOS Testing', () => {
    it('should calculate the meaning of life', async function () {
        await $('//XCUIElementTypeButton[@label="seven"]').click()
        await $('//XCUIElementTypeButton[@label="multiply"]').click()
        await $('//XCUIElementTypeButton[@label="six"]').click()
        await $('//XCUIElementTypeButton[@title="="]').click()
        await expect($('//XCUIElementTypeStaticText[@label="main display"]')).toHaveText('42')
    })
})
```

செஷன் தொடக்கத்தில் தொடங்க வேண்டிய ஆப்பை `appium:bundleId` தேர்ந்தெடுக்கிறது.

### Tauri மற்றும் Dioxus {#tauri-and-dioxus}

இரண்டிற்கும் உங்கள் ஆப்பில் Rust பக்கச் சேர்க்கை தேவை, எனவே அவற்றின் விரைவுத் தொடக்க வழிகாட்டிகளைப் பின்பற்றுங்கள்:

- Tauri: `tauri-plugin-wdio-webdriver` crate-ஐ (உட்பொதிக்கப்பட்ட provider) சேர்த்து, பின்னர் `services: [['tauri', { appBinaryPath: './src-tauri/target/release/my-tauri-app', driverProvider: 'embedded' }]]`-ஐப் பயன்படுத்துங்கள். [Tauri விரைவுத் தொடக்கம்](/docs/desktop-testing/tauri/quick-start) பார்க்கவும்.
- Dioxus: `wdio-dioxus-bridge` crate-ஐச் சேர்த்து ஒரு debug build-ஐ (`cargo build`) உருவாக்குங்கள். பின்னர் `browserName: 'dioxus'` மற்றும் `'dioxus:options': { application: './target/debug/my-app' }` உடன் `services: [['dioxus', { driverProvider: 'embedded' }]]`-ஐப் பயன்படுத்துங்கள். [Dioxus விரைவுத் தொடக்கம்](/docs/desktop-testing/dioxus/quick-start) பார்க்கவும்.

## உங்கள் பாதையைத் தேர்ந்தெடுங்கள் {#choose-your-path}

- [macOS](/docs/desktop-testing/macos): Appium மற்றும் Mac2 டிரைவருடன் நேட்டிவ் macOS ஆப்கள்.
- [Windows](/docs/desktop-testing/windows): நேட்டிவ் Windows ஆப் ஆட்டோமேஷனின் தற்போதைய நிலை.
- [Electron](/docs/desktop-testing/electron): அமைப்பு, பின்னர் [கான்ஃபிகரேஷன்](/docs/desktop-testing/electron/configuration) (ஒவ்வொரு OS-க்குமான பைனரி பாதைகள் உட்பட), [Electron API-களை அணுகுதல்](/docs/desktop-testing/electron/api), [API குறிப்பு மற்றும் மாக்கிங்](/docs/desktop-testing/electron/api-reference), [விண்டோ மேலாண்மை](/docs/desktop-testing/electron/window-management), [டீப்லிங்க்கள்](/docs/desktop-testing/electron/deeplink-testing), [ஸ்டாண்ட்அலோன் மோட்](/docs/desktop-testing/electron/standalone) மற்றும் [டீபக்கிங்](/docs/desktop-testing/electron/debugging).
- [Tauri](/docs/desktop-testing/tauri): [பிளாட்ஃபார்ம் ஆதரவு](/docs/desktop-testing/tauri/platform-support), [கான்ஃபிகரேஷன்](/docs/desktop-testing/tauri/configuration), [பிளகின் அமைப்பு](/docs/desktop-testing/tauri/plugin-setup), [CrabNebula](/docs/desktop-testing/tauri/crabnebula-setup), [Windows-இல் Edge WebDriver](/docs/desktop-testing/tauri/edge-webdriver-windows), [பயன்பாட்டு உதாரணங்கள்](/docs/desktop-testing/tauri/usage-examples) மற்றும் [API குறிப்பு](/docs/desktop-testing/tauri/api).
- [Dioxus](/docs/desktop-testing/dioxus): [பிளாட்ஃபார்ம் ஆதரவு](/docs/desktop-testing/dioxus/platform-support), [கான்ஃபிகரேஷன்](/docs/desktop-testing/dioxus/configuration), [bridge அமைப்பு](/docs/desktop-testing/dioxus/plugin-setup), [பிரவுசர் மோட்](/docs/desktop-testing/dioxus/browser-mode) (மாக் செய்யப்பட்ட கமாண்டுகளுடன் Chrome-இல் frontend-மட்டும் டெஸ்ட்கள்), [பயன்பாட்டு உதாரணங்கள்](/docs/desktop-testing/dioxus/usage-examples) மற்றும் [API குறிப்பு](/docs/desktop-testing/dioxus/api).
- [Multi-remote](/docs/multiremote): Electron, Tauri மற்றும் Dioxus சர்வீஸ்கள் multi-remote செஷன்களை ஆதரிக்கின்றன, எ.கா. ஒரே டெஸ்டில் இரண்டு ஆப் இன்ஸ்டன்ஸ்கள்.

## Linux {#linux}

Linux-இல், WebdriverIO Electron, Tauri மற்றும் Dioxus ஆப்களை இயக்குகிறது. தெரிந்துகொள்ள வேண்டியவை:

- Headless CI: இந்த ஆப்களுக்கு ஒரு டிஸ்ப்ளே சர்வர் தேவை. டிஸ்ப்ளே எதுவும் இல்லாதபோது, testrunner Weston-ஐயோ, மாற்றாக Xvfb-ஐயோ தொடங்குகிறது. இரண்டும் நிறுவப்படவில்லை என்றால் ஒன்றை நிறுவ `displayServerAutoInstall: true` என அமைக்கவும். மாற்றாக, testrunner-ஐ xvfb-run மூலம் இயக்குங்கள், எ.கா. `xvfb-run -a npx wdio run wdio.conf.ts`. [Headless & டிஸ்ப்ளே சர்வர்கள்](/docs/headless-and-display-servers) பார்க்கவும்.
- `official` provider உடன் Tauri-க்கு WebKitWebDriver (`webkit2gtk-driver` பேக்கேஜ்) தேவை. `embedded` provider-க்கு வெளிப்புற டிரைவர் தேவையில்லை.
- Linux-இல் Dioxus `embedded` provider-ஐ மட்டுமே ஆதரிக்கிறது, மேலும் Dioxus ஆப்களை build செய்ய WebKitGTK டெவலப்மென்ட் லைப்ரரிகள் தேவை.
- Ubuntu 24.04+ மற்றும் AppArmor இயக்கப்பட்ட பிற டிஸ்ட்ரிபியூஷன்களில் Electron: Electron தொடங்கத் தவறினால் `apparmorAutoInstall` சர்வீஸ் ஆப்ஷனை அமைக்கவும்.

## சிக்கல் தீர்த்தல் {#troubleshooting}

- Electron: [பொதுவான சிக்கல்கள்](/docs/desktop-testing/electron/common-issues), எ.கா. CI-இல் "DevToolsActivePort file doesn't exist".
- Tauri: [சிக்கல் தீர்த்தல்](/docs/desktop-testing/tauri/troubleshooting), Edge WebDriver மற்றும் WebView2 பதிப்பு பொருந்தாமைகள் உட்பட.
- Dioxus: [சிக்கல் தீர்த்தல்](/docs/desktop-testing/dioxus/troubleshooting).
- macOS: Xcode போன்ற டிரைவர்-குறிப்பிட்ட அமைப்புகளுக்கு [Appium Mac2 Driver](https://appium.github.io/appium-mac2-driver/) திட்டத்தைப் பார்க்கவும்.

## அடுத்த படிகள் {#next-steps}

- ஒவ்வொரு `wdio.conf.ts` ஆப்ஷனுக்குமான [கான்ஃபிகரேஷன்](/docs/configuration) குறிப்பு.
- Mac2 அமைப்பிற்கான [Appium Service](/docs/appium-service) ஆப்ஷன்கள்.
- பிற பிளாட்ஃபார்ம்கள்: [வெப் பிரவுசர்கள்](/docs/platforms/web), [மொபைல் ஆப்கள்](/docs/platforms/mobile), [எக்ஸ்டென்ஷன்கள் & எடிட்டர்கள்](/docs/platforms/apps-and-extensions).