---
id: apps-and-extensions
title: நீட்டிப்புகள் & எடிட்டர்கள்
description: ஒரு உலாவி நீட்டிப்பு அல்லது VS Code நீட்டிப்பை WebdriverIO அமர்வில் ஏற்றி, அதை முழுமையாக (end to end) சோதிக்கவும்.
---

WebdriverIO உலாவி நீட்டிப்புகளையும் எடிட்டர் நீட்டிப்புகளையும் உண்மையான ஹோஸ்ட் பயன்பாட்டில் ஏற்றிச் சோதிக்கிறது. உலாவி (web) நீட்டிப்புகள் Chrome அல்லது Firefox-க்குள் இயங்குகின்றன. அவற்றை உலாவி capabilities மூலம் ஏற்றலாம்: Chrome-இல் `--load-extension` அல்லது `goog:chromeOptions` வழியாக base64 `.crx`, அல்லது Firefox-இல் `.xpi`-க்கு `browser.installAddOn()`. WebDriver BiDi அமர்வில், `browser.installExtension()` மற்றும் `browser.uninstallExtension()` மூலம் அமர்வின் நடுவே ஒரு நீட்டிப்பை நிறுவவும் அகற்றவும் முடியும். Safari-க்கு BiDi அமர்வு இல்லை, எனவே அந்தக் கட்டளை Safari-ஐ உள்ளடக்காது. அதன் பிறகு, content scripts மற்றும் popup பக்கங்களை வழக்கமான WebDriver கட்டளைகளுடன் சோதிக்கலாம். VS Code நீட்டிப்புகள் சமூகம் உருவாக்கிய [`wdio-vscode-service`](/docs/wdio-vscode-service) மூலம் சோதிக்கப்படுகின்றன. இது VS Code-ஐ (stable, insiders அல்லது ஒரு குறிப்பிட்ட பதிப்பு) மற்றும் அதற்குப் பொருந்தும் Chromedriver-ஐப் பதிவிறக்கி, பின்னர் உங்கள் நீட்டிப்பு மற்றும் தனிப்பயன் பயனர் அமைப்புகளுடன் VS Code-ஐத் தொடங்குகிறது. workbench-க்கான page objects `browser.getWorkbench()` மூலம் கிடைக்கின்றன, மேலும் `browser.executeWorkbench()` VS Code API-க்கு எதிராகக் குறியீட்டை இயக்குகிறது. web நீட்டிப்புகளைச் சோதிக்க, இதே சேவை VS Code-ஐ ஒரு உலாவியிலும் வழங்க முடியும். Obsidian plugins-க்கும் ஒரு சமூகச் சேவை உள்ளது.

## விரைவுத் தொடக்கம் {#quick-start}

முதலில் testrunner மற்றும் TypeScript ஆதரவை நிறுவவும்:

```sh
npm install --save-dev @wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter tsx
```

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

### Chrome நீட்டிப்பு {#chrome-extension}

உங்கள் நீட்டிப்பை ஒரு கோப்புறையில் (இங்கே `./dist`) build செய்து, `--load-extension` Chrome argument மூலம் ஏற்றவும்:

```ts title="wdio.conf.ts"
import path from 'node:path'
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))

export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
            args: [`--load-extension=${path.join(__dirname, 'dist')}`]
        }
    }],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/extension.e2e.ts"
import { expect, browser, $ } from '@wdio/globals'

describe('My Web Extension', () => {
    it('should inject its content script', async () => {
        await browser.url('https://webdriver.io')
        // உங்கள் content script பக்கத்தில் சேர்க்கும் ஒரு element-ஆல் மாற்றவும்
        await expect($('#my-extension-root')).toBeExisting()
    })
})
```

toolbar-இல் உள்ள நீட்டிப்பு ஐகானைக் கிளிக் செய்வது வேலை செய்யாது. ஒரு `default_popup`-ஐச் சோதிக்க, `chrome://extensions/`-இல் நீட்டிப்பு id-ஐக் கண்டறிந்து, `browser.url()` மூலம் `chrome-extension://<id>/<popup>.html`-ஐத் திறக்கவும். இதற்காக [Web Extension வழிகாட்டி](/docs/extension-testing/web-extensions#test-popup-modal-in-chrome)-இல் தயாராக உள்ள `openExtensionPopup` தனிப்பயன் கட்டளை உள்ளது.

### VS Code நீட்டிப்பு {#vs-code-extension}

```sh
npm install --save-dev wdio-vscode-service
```

`tsconfig.json`-இல் உள்ள `types` array-இல் `"wdio-vscode-service"`-ஐச் சேர்க்கவும்.

```ts title="wdio.conf.ts"
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))

export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        browserName: 'vscode',
        browserVersion: 'stable', // இதுவும் சாத்தியம்: "insiders" அல்லது ஒரு குறிப்பிட்ட பதிப்பு, எ.கா. "1.80.0"
        'wdio:vscodeOptions': {
            // நீட்டிப்பின் package.json அமைந்துள்ள கோப்பகத்தைக் குறிக்கிறது
            extensionPath: __dirname,
            userSettings: {
                'editor.fontSize': 14
            }
        }
    }],
    services: ['vscode'],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/vscode.e2e.ts"
import { browser, expect } from '@wdio/globals'

describe('VS Code Extension Testing', () => {
    it('should be able to load VSCode', async () => {
        const workbench = await browser.getWorkbench()
        expect(await workbench.getTitleBar().getTitle())
            .toContain('[Extension Development Host]')
    })
})
```

நீட்டிப்பை VS Code web நீட்டிப்பாகச் சோதிக்க, `browserName: 'chrome'` என அமைத்து `wdio:vscodeOptions`-ஐ அப்படியே வைத்திருக்கவும். அந்த முறையில், `browserVersion` என்பது `stable` அல்லது `insiders` ஆக மட்டுமே இருக்க முடியும். "VS Code Extension Testing" தேர்வுடன் `npm create wdio@latest ./` இந்த அமைப்பை உங்களுக்காக உருவாக்குகிறது.

## உங்கள் பாதையைத் தேர்வு செய்யவும் {#choose-your-path}

- [Web Extension Testing](/docs/extension-testing/web-extensions): Chrome-இல் (கோப்புறை அல்லது `.crx`) மற்றும் Firefox-இல் ([`installAddOn`](/docs/api/gecko#installaddon) வழியாக `.xpi`) நீட்டிப்புகளை ஏற்றவும், அல்லது [`installExtension`](/docs/api/browser/installExtension) மூலம் அமர்வின் நடுவே ஒன்றை நிறுவி அகற்றவும். Safari web நீட்டிப்புகள் உள்ளடக்கப்படவில்லை.
- [Firefox Profile Service](/docs/firefox-profile-service): நீட்டிப்புகளை உள்ளடக்கிய ஒரு Firefox profile-ஐ உருவாக்கவும்.
- [VS Code Extension Testing](/docs/extension-testing/vscode-extensions): கட்டமைப்பு, TypeScript அமைப்பு, workbench page objects மற்றும் `executeWorkbench`.
- [VS Code Service](/docs/wdio-vscode-service): `cachePath` போன்ற அனைத்து சேவை விருப்பங்களும், தனிப்பயன் page objects-ஐ எவ்வாறு எழுதுவது என்பதும்.
- [Obsidian Plugin Testing Service](/docs/wdio-obsidian-service): Windows, macOS, Linux மற்றும் Android-இல் பல Obsidian பதிப்புகளில் Obsidian plugins-ஐச் சோதிக்கும் ஒரு சமூகச் சேவை.
- [Custom Commands](/docs/customcommands): `openExtensionPopup` போன்ற உதவிக் கருவிகளை மீண்டும் பயன்படுத்துவதற்காகத் தொகுக்கவும்.

Web நீட்டிப்புச் சோதனைகள் வழக்கமான Chrome அல்லது Firefox அமர்வில் இயங்குவதால், selectors, network mocking மற்றும் visual testing உட்பட [Web Browsers](/docs/platforms/web)-இல் உள்ள அனைத்தும் பொருந்தும்.

## சிக்கல் தீர்த்தல் {#troubleshooting}

- signing காரணமாக Firefox உள்ளூரில் build செய்யப்பட்ட நீட்டிப்பை நிராகரித்தால்: அதை profile மூலம் நிறுவுவதற்குப் பதிலாக `before` hook-இல் `browser.installAddOn(extension.toString('base64'), true)` மூலம் நிறுவவும். `.xpi`-ஐ `npx web-ext build` மூலம் build செய்யவும்.
- Chrome-க்குப் பதிலாக Edge, Brave அல்லது Opera பயன்படுத்தினால்: அதே arguments பொதுவாக அந்த உலாவியின் options capability-உடன் வேலை செய்யும், எ.கா. `ms:edgeOptions`.
- VS Code மற்றும் Chromedriver binaries ஒரு cache கோப்பகத்தில் பதிவிறக்கப்படுகின்றன. அவை எங்கே சேமிக்கப்படுகின்றன என்பதைக் கட்டுப்படுத்த, எ.கா. CI-இல் cache செய்ய, `services: [['vscode', { cachePath: __dirname }]]` என அமைக்கவும்.
- TypeScript-ஆல் `getWorkbench` அல்லது `executeWorkbench`-ஐக் கண்டறிய முடியவில்லை என்றால்: `compilerOptions.types`-இல் `wdio-vscode-service`-ஐச் சேர்க்கவும்.

## அடுத்த படிகள் {#next-steps}

- ஒவ்வொரு `wdio.conf.ts` விருப்பத்திற்குமான [Configuration](/docs/configuration) குறிப்பு.
- Chromium அடிப்படையில் உருவாக்கப்பட்ட முழு desktop பயன்பாடுகளைச் சோதிக்க [Electron](/docs/desktop-testing/electron).
- பிற தளங்கள்: [Web Browsers](/docs/platforms/web), [Mobile Apps](/docs/platforms/mobile), [Desktop Apps](/docs/platforms/desktop).