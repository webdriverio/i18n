---
id: vscode-extensions
title: VS Code நீட்டிப்பு சோதனை
description: "WebdriverIO மற்றும் VS Code சேவையுடன் VS Code நீட்டிப்புகளை டெஸ்க்டாப் IDE-யில் அல்லது வலை நீட்டிப்புகளாக முழுமையாக (end to end) சோதிக்கவும்."
---

WebdriverIO உங்கள் [VS Code](https://code.visualstudio.com/) நீட்டிப்புகளை VS Code Desktop IDE-யில் அல்லது வலை நீட்டிப்பாக தொடக்கம் முதல் இறுதி வரை (end to end) தடையின்றி சோதிக்க உங்களை அனுமதிக்கிறது. உங்கள் நீட்டிப்புக்கான பாதையை மட்டும் வழங்கினால் போதும், மீதியை framework பார்த்துக்கொள்ளும். [`wdio-vscode-service`](https://www.npmjs.com/package/wdio-vscode-service) மூலம் அனைத்தும் கவனித்துக்கொள்ளப்படுகிறது, மேலும் பல:

- 🏗️ VSCode-ஐ நிறுவுதல் (stable, insiders அல்லது குறிப்பிட்ட பதிப்பு)
- ⬇️ கொடுக்கப்பட்ட VSCode பதிப்புக்கு ஏற்ற Chromedriver-ஐப் பதிவிறக்குதல்
- 🚀 உங்கள் சோதனைகளிலிருந்து VSCode API-ஐ அணுக உதவுகிறது
- 🖥️ தனிப்பயன் பயனர் அமைப்புகளுடன் VSCode-ஐத் தொடங்குதல் (Ubuntu, MacOS மற்றும் Windows-இல் VSCode-க்கான ஆதரவு உட்பட)
- 🌐 அல்லது வலை நீட்டிப்புகளைச் சோதிக்க எந்த உலாவியாலும் அணுகக்கூடிய வகையில் ஒரு சர்வரிலிருந்து VSCode-ஐ வழங்குதல்
- 📔 உங்கள் VSCode பதிப்புக்குப் பொருந்தும் locators-உடன் page objects-ஐ bootstrap செய்தல்

## தொடங்குதல் {#getting-started}

புதிய WebdriverIO திட்டத்தைத் தொடங்க, இயக்கவும்:

```sh
npm create wdio@latest ./
```

ஒரு நிறுவல் வழிகாட்டி (installation wizard) இந்த செயல்முறையில் உங்களை வழிநடத்தும். நீங்கள் எந்த வகையான சோதனையைச் செய்ய விரும்புகிறீர்கள் என்று கேட்கும்போது _"VS Code Extension Testing"_ என்பதைத் தேர்ந்தெடுப்பதை உறுதிசெய்யவும், அதன் பிறகு இயல்புநிலைகளை அப்படியே வைத்திருக்கவும் அல்லது உங்கள் விருப்பத்திற்கேற்ப மாற்றவும்.

## எடுத்துக்காட்டு உள்ளமைவு {#example-configuration}

இந்த சேவையைப் பயன்படுத்த, உங்கள் சேவைகளின் பட்டியலில் `vscode`-ஐச் சேர்க்க வேண்டும், விருப்பமாக அதைத் தொடர்ந்து ஒரு உள்ளமைவு object-ஐயும் சேர்க்கலாம். இது WebdriverIO கொடுக்கப்பட்ட VSCode binaries மற்றும் பொருத்தமான Chromedriver பதிப்பைப் பதிவிறக்கச் செய்யும்:

```js
// wdio.conf.ts
export const config = {
    outputDir: 'trace',
    // ...
    capabilities: [{
        browserName: 'vscode',
        browserVersion: '1.71.0', // "insiders" or "stable" for latest VSCode version
        'wdio:vscodeOptions': {
            extensionPath: __dirname,
            userSettings: {
                "editor.fontSize": 14
            }
        }
    }],
    services: ['vscode'],
    /**
     * optionally you can define the path WebdriverIO stores all
     * VSCode and Chromedriver binaries, e.g.:
     * services: [['vscode', { cachePath: __dirname }]]
     */
    // ...
};
```

நீங்கள் `wdio:vscodeOptions`-ஐ `vscode` தவிர வேறு ஏதேனும் `browserName`-உடன் வரையறுத்தால், எ.கா. `chrome`, சேவை நீட்டிப்பை வலை நீட்டிப்பாக வழங்கும். நீங்கள் Chrome-இல் சோதித்தால் கூடுதல் driver சேவை எதுவும் தேவையில்லை, எ.கா.:

```js
// wdio.conf.ts
export const config = {
    outputDir: 'trace',
    // ...
    capabilities: [{
        browserName: 'chrome',
        'wdio:vscodeOptions': {
            extensionPath: __dirname
        }
    }],
    services: ['vscode'],
    // ...
};
```

_குறிப்பு:_ வலை நீட்டிப்புகளைச் சோதிக்கும்போது `browserVersion`-ஆக `stable` அல்லது `insiders` ஆகியவற்றுக்கு இடையே மட்டுமே நீங்கள் தேர்வு செய்ய முடியும்.

### TypeScript அமைப்பு {#typescript-setup}

உங்கள் `tsconfig.json`-இல் உங்கள் types பட்டியலில் `wdio-vscode-service`-ஐச் சேர்ப்பதை உறுதிசெய்யவும்:

```json
{
    "compilerOptions": {
        "types": [
            "node",
            "webdriverio/async",
            "@wdio/mocha-framework",
            "expect-webdriverio",
            "wdio-vscode-service"
        ],
        "target": "es2020",
        "moduleResolution": "node16"
    }
}
```

## பயன்பாடு {#usage}

அதன் பிறகு, நீங்கள் விரும்பும் VSCode பதிப்புக்குப் பொருந்தும் locators-க்கான page objects-ஐ அணுக `getWorkbench` method-ஐப் பயன்படுத்தலாம்:

```ts
describe('WDIO VSCode Service', () => {
    it('should be able to load VSCode', async () => {
        const workbench = await browser.getWorkbench()
        expect(await workbench.getTitleBar().getTitle())
            .toBe('[Extension Development Host] - README.md - wdio-vscode-service - Visual Studio Code')
    })
})
```

அங்கிருந்து, சரியான page object methods-ஐப் பயன்படுத்தி அனைத்து page objects-ஐயும் அணுகலாம். கிடைக்கக்கூடிய அனைத்து page objects மற்றும் அவற்றின் methods பற்றி [page object ஆவணங்களில்](https://webdriverio-community.github.io/wdio-vscode-service/) மேலும் அறியவும்.

### VSCode APIs-ஐ அணுகுதல் {#accessing-vscode-apis}

[VSCode API](https://code.visualstudio.com/api/references/vscode-api) மூலம் குறிப்பிட்ட தானியக்கத்தை (automation) இயக்க விரும்பினால், தனிப்பயன் `executeWorkbench` கட்டளை வழியாக remote கட்டளைகளை இயக்குவதன் மூலம் அதைச் செய்யலாம். இந்தக் கட்டளை உங்கள் சோதனையிலிருந்து VSCode சூழலுக்குள் குறியீட்டை remote ஆக இயக்க அனுமதிக்கிறது மற்றும் VSCode API-ஐ அணுக உதவுகிறது. நீங்கள் function-க்குள் தன்னிச்சையான அளவுருக்களை (parameters) அனுப்பலாம், அவை பின்னர் function-க்குள் கடத்தப்படும். `vscode` object எப்போதும் முதல் argument-ஆக அனுப்பப்படும், அதைத் தொடர்ந்து வெளிப்புற function அளவுருக்கள் வரும். callback remote ஆக இயக்கப்படுவதால், function scope-க்கு வெளியே உள்ள variables-ஐ நீங்கள் அணுக முடியாது என்பதைக் கவனத்தில் கொள்ளவும். இதோ ஒரு எடுத்துக்காட்டு:

```ts
const workbench = await browser.getWorkbench()
await browser.executeWorkbench((vscode, param1, param2) => {
    vscode.window.showInformationMessage(`I am an ${param1} ${param2}!`)
}, 'API', 'call')

const notifs = await workbench.getNotifications()
console.log(await notifs[0].getMessage()) // outputs: "I am an API call!"
```

முழுமையான page object ஆவணங்களுக்கு, [ஆவணங்களைப்](https://webdriverio-community.github.io/wdio-vscode-service/modules.html) பார்க்கவும். பல்வேறு பயன்பாட்டு எடுத்துக்காட்டுகளை இந்த [திட்டத்தின் test suite-இல்](https://github.com/webdriverio-community/wdio-vscode-service/blob/main/test/specs) காணலாம்.

## மேலும் தகவல் {#more-information}

[`wdio-vscode-service`](https://www.npmjs.com/package/wdio-vscode-service)-ஐ எவ்வாறு உள்ளமைப்பது மற்றும் தனிப்பயன் page objects-ஐ எவ்வாறு உருவாக்குவது என்பது பற்றி [சேவை ஆவணங்களில்](/docs/wdio-vscode-service) மேலும் அறியலாம். [_Testing Complex VSCode Extensions With the Power of Web Standards_](https://www.youtube.com/watch?v=PhGNTioBUiU) குறித்த [Christian Bromann](https://twitter.com/bromann) அவர்களின் பின்வரும் உரையையும் நீங்கள் பார்க்கலாம்:

<LiteYouTubeEmbed
    id="PhGNTioBUiU"
    title="Testing Complex VSCode Extensions With the Power of Web Standards"
/>