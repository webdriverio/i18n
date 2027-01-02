---
id: web-extensions
title: வெப் எக்ஸ்டென்ஷன் சோதனை
description: "WebdriverIO அமர்வுக்காக Chrome அல்லது Firefox-இல் ஒரு வெப் எக்ஸ்டென்ஷனை ஏற்றுதல், அமர்வின் நடுவே BiDi மூலம் நிறுவுதல் மற்றும் நீக்குதல் உட்பட."
---

உலாவியை தானியக்கமாக்க WebdriverIO ஒரு சிறந்த கருவியாகும். வெப் எக்ஸ்டென்ஷன்கள் உலாவியின் ஒரு பகுதியாகும், அவற்றையும் அதே முறையில் தானியக்கமாக்கலாம். உங்கள் வெப் எக்ஸ்டென்ஷன் இணையதளங்களில் JavaScript-ஐ இயக்க content scripts-ஐப் பயன்படுத்தும்போதோ அல்லது ஒரு popup modal-ஐ வழங்கும்போதோ, WebdriverIO-வைப் பயன்படுத்தி அதற்கு e2e சோதனையை இயக்கலாம்.

கீழே உள்ள capability அமைப்பின் மூலம் முதல் navigation-க்கு முன் எக்ஸ்டென்ஷனை ஏற்றவும். ஒரு [WebDriver BiDi](https://w3c.github.io/webdriver-bidi/#module-webExtension) அமர்வின் நடுவே ஒன்றை நிறுவவும் நீக்கவும், [`installExtension`](/docs/api/browser/installExtension) மற்றும் [`uninstallExtension`](/docs/api/browser/uninstallExtension) ஐப் பயன்படுத்தவும்.

## உலாவியில் ஒரு வெப் எக்ஸ்டென்ஷனை ஏற்றுதல் {#loading-a-web-extension-into-the-browser}

முதல் படியாக, சோதிக்கப்படும் எக்ஸ்டென்ஷனை நமது அமர்வின் ஒரு பகுதியாக உலாவியில் ஏற்ற வேண்டும். இது Chrome மற்றும் Firefox-இல் வெவ்வேறு விதமாகச் செயல்படுகிறது.

:::info

Safari வெப் எக்ஸ்டென்ஷன்களுக்கான ஆதரவு மிகவும் பின்தங்கியிருப்பதாலும் பயனர் தேவை அதிகமாக இல்லாததாலும் இந்த ஆவணங்கள் அவற்றைச் சேர்க்கவில்லை. Safari-யில் WebDriver BiDi அமர்வும் இல்லை, எனவே [`installExtension`](/docs/api/browser/installExtension) Safari-ஐ உள்ளடக்காது. நீங்கள் Safari-க்காக ஒரு வெப் எக்ஸ்டென்ஷனை உருவாக்குகிறீர்கள் என்றால், தயவுசெய்து [ஒரு issue-ஐ எழுப்பி](https://github.com/webdriverio/webdriverio/issues/new?assignees=&labels=Docs+%F0%9F%93%96%2CNeeds+Triaging+%E2%8F%B3&template=documentation.yml&title=%5B%F0%9F%93%96+Docs%5D%3A+%3Ctitle%3E) அதையும் இங்கே சேர்ப்பதில் ஒத்துழைக்கவும்.

:::

### Chrome {#chrome}

Chrome-இல் ஒரு வெப் எக்ஸ்டென்ஷனை ஏற்றுவது, `crx` கோப்பின் `base64` குறியாக்கம் செய்யப்பட்ட string-ஐ வழங்குவதன் மூலமோ அல்லது வெப் எக்ஸ்டென்ஷன் கோப்புறைக்கான பாதையை வழங்குவதன் மூலமோ செய்யலாம். உங்கள் Chrome capabilities-ஐ பின்வருமாறு வரையறுத்து இரண்டாவது முறையைப் பின்பற்றுவதே எளிதானது:

```js wdio.conf.js
import path from 'node:path'
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))

export const config = {
    // ...
    capabilities: [{
        browserName,
        'goog:chromeOptions': {
            // உங்கள் wdio.conf.js ரூட் கோப்பகத்தில் உள்ளது என்றும், தொகுக்கப்பட்ட
            // வெப் எக்ஸ்டென்ஷன் கோப்புகள் `./dist` கோப்புறையில் உள்ளன என்றும் கொண்டால்
            args: [`--load-extension=${path.join(__dirname, '..', '..', 'dist')}`]
        }
    }]
}
```

:::info

Chrome அல்லாத வேறு உலாவியை, எ.கா. Brave, Edge அல்லது Opera-வை நீங்கள் தானியக்கமாக்கினால், உலாவி விருப்பங்கள் மேலே உள்ள உதாரணத்துடன் ஒத்துப்போக வாய்ப்புள்ளது, வேறு capability பெயரை மட்டும் பயன்படுத்த வேண்டும், எ.கா. `ms:edgeOptions`.

:::

எ.கா. [crx](https://www.npmjs.com/package/crx) NPM package-ஐப் பயன்படுத்தி உங்கள் எக்ஸ்டென்ஷனை `.crx` கோப்பாகத் தொகுத்தால், தொகுக்கப்பட்ட எக்ஸ்டென்ஷனை இவ்வாறும் செலுத்தலாம்:

```js wdio.conf.js
import path from 'node:path'
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))
const extPath = path.join(__dirname, `web-extension-chrome.crx`)
const chromeExtension = (await fs.readFile(extPath)).toString('base64')

export const config = {
    // ...
    capabilities: [{
        browserName,
        'goog:chromeOptions': {
            extensions: [chromeExtension]
        }
    }]
}
```

### Firefox {#firefox}

எக்ஸ்டென்ஷன்களை உள்ளடக்கிய ஒரு Firefox profile-ஐ உருவாக்க, உங்கள் அமர்வை அதற்கேற்ப அமைக்க [Firefox Profile Service](/docs/firefox-profile-service)-ஐப் பயன்படுத்தலாம். இருப்பினும், signing சிக்கல்களால் உள்ளூரில் உருவாக்கப்பட்ட உங்கள் எக்ஸ்டென்ஷனை ஏற்ற முடியாத சிக்கல்களை நீங்கள் சந்திக்கக்கூடும். அப்படியானால், [`installAddOn`](/docs/api/gecko#installaddon) கட்டளை மூலம் `before` hook-இலும் ஒரு எக்ஸ்டென்ஷனை ஏற்றலாம், எ.கா.:

```js wdio.conf.js
import path from 'node:path'
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))
const extensionPath = path.resolve(__dirname, `web-extension.xpi`)

export const config = {
    // ...
    before: async (capabilities) => {
        const browserName = (capabilities as WebdriverIO.Capabilities).browserName
        if (browserName === 'firefox') {
            const extension = await fs.readFile(extensionPath)
            await browser.installAddOn(extension.toString('base64'), true)
        }
    }
}
```

ஒரு `.xpi` கோப்பை உருவாக்க, [`web-ext`](https://www.npmjs.com/package/web-ext) NPM package-ஐப் பயன்படுத்த பரிந்துரைக்கப்படுகிறது. பின்வரும் உதாரணக் கட்டளையைப் பயன்படுத்தி உங்கள் எக்ஸ்டென்ஷனைத் தொகுக்கலாம்:

```sh
npx web-ext build -s dist/ -a . -n web-extension-firefox.xpi
```

## அமர்வின்போது ஒரு எக்ஸ்டென்ஷனை நிறுவுதல் {#install-an-extension-during-the-session}

v10 முதல், [`browser.installExtension`](/docs/api/browser/installExtension) மற்றும் [`browser.uninstallExtension`](/docs/api/browser/uninstallExtension) ஒரு WebDriver BiDi அமர்வின் நடுவே ஒரு வெப் எக்ஸ்டென்ஷனை நிறுவி அதன் id-ஐத் திருப்பித் தருகின்றன. தொடக்கத்தில் எக்ஸ்டென்ஷன் இருக்கக்கூடாத நிலையிலோ, அல்லது அதே சோதனை அதை நிறுவி, பயன்படுத்தி, நீக்கும் நிலையிலோ இவற்றைப் பயன்படுத்தவும்.

முதல் navigation-க்கு முன் ஒரு எக்ஸ்டென்ஷனை ஏற்றுவதற்கு மேலே உள்ள capability அமைப்பும் `installAddOn`-உம் தொடர்ந்து வழியாக இருக்கும். `installExtension` அவற்றை மாற்றாது. [spec payload](https://w3c.github.io/webdriver-bidi/#command-webExtension-install)-ஐ நீங்களே வழங்க விரும்பும்போது `browser.webExtensionInstall` மற்றும் `browser.webExtensionUninstall` தொடர்ந்து கிடைக்கும்.

```ts title="test/specs/extension.e2e.ts"
import path from 'node:path'
import url from 'node:url'
import { browser, expect } from '@wdio/globals'

const extensionPath = path.resolve(
    path.dirname(url.fileURLToPath(import.meta.url)),
    '../../dist'
)

describe('web extension', () => {
    it('installs and removes the extension', async () => {
        const extensionId = await browser.installExtension(extensionPath)
        expect(extensionId).not.toEqual('')

        await browser.url('https://webdriver.io')
        await browser.uninstallExtension(extensionId)
    })
})
```

`installExtension` மூன்று உள்ளீடுகளை ஏற்கிறது:

| உள்ளீடு | உலாவிக்கு அனுப்பப்படும் payload |
| --- | --- |
| ஒரு கோப்பகப் பாதை | `path.resolve`-க்குப் பிறகு `{ type: 'path', path }`. உலாவி அந்தக் கோப்பகத்தைப் படிக்க முடிய வேண்டும். |
| ஒரு `.zip`, `.xpi`, அல்லது `.crx` பாதை | `path.resolve`-க்குப் பிறகு `{ type: 'archivePath', path }`. |
| `{ base64: string }` | `{ type: 'base64', value }`. Archive bytes. வேறு எந்த object-உம் நிராகரிக்கப்படும். |

ஒரு string பாதை எப்போதும் test runner-இல் resolve செய்யப்படுகிறது. ஒரு remote அமர்வில் — `localhost`, `127.0.0.1`, அல்லது `::1` அல்லாத hostname, அல்லது cloud `user` மற்றும் `key` — அந்தப் பாதை உலாவி இயந்திரத்தில் உள்ள பாதை அல்ல. கட்டளை ஒரு archive-ஐப் படிக்கிறது, அல்லது ஒரு கோப்பகத்தை நினைவகத்தில் zip செய்கிறது, பின்னர் `base64`-ஐ அனுப்புகிறது. local மற்றும் remote என நீங்களே பிரித்துக் கையாள வேண்டியதில்லை. Local அமர்வுகள் `path` அல்லது `archivePath`-ஐ அனுப்புகின்றன, bytes-ஐப் படிப்பதில்லை.

கோப்பகத்தை எக்ஸ்டென்ஷன் ரூட்டுக்கு, அதாவது `manifest.json` உள்ள கோப்புறைக்குச் சுட்டவும்.

அமர்வு WebDriver BiDi-ஐப் பேச வேண்டும். ஒரு classic அமர்வு `installExtension requires a WebDriver BiDi session (webExtension.install)` என்ற பிழையை எறியும். BiDi-ஐச் செயல்படுத்தி ஆனால் இந்த module-ஐச் செயல்படுத்தாத உலாவி `unsupported operation` உடன் கட்டளையைத் தோல்வியடையச் செய்யும் (module இல்லாதபோது `unknown command`). தவறான archive `invalid web extension` உடன் தோல்வியடையும். உலாவிக்குத் தெரியாத ஒரு id-ஐ uninstall செய்வது `no such web extension` உடன் தோல்வியடையும்.

`uninstallExtension`, `installExtension` திருப்பித் தந்த id string-ஐ எடுத்துக்கொள்கிறது.

### Chromium {#chromium}

Chrome மற்றும் Edge `webExtension.install`-ஐச் செயல்படுத்துகின்றன, ஆனால் `--enable-unsafe-extension-debugging` மற்றும் `--remote-debugging-pipe` உடன் உலாவியைத் தொடங்கும் வரை அதை முடக்கியே வைத்திருக்கின்றன. Chrome 136 மற்றும் புதியவற்றுக்கு `--remote-debugging-pipe` அமைக்கப்படும்போதெல்லாம் `--user-data-dir`-உம் தேவைப்படுகிறது. அந்த arguments இல்லாமல் கட்டளை `unknown error - Method not available` உடன் தோல்வியடையும்.

`--remote-debugging-pipe` என்பது driver மற்றும் உலாவிக்கு இடையிலான pipe ஆகும். BiDi அமர்வு இன்னும் `webSocketUrl`-ஐயே பயன்படுத்துகிறது.

```ts title="wdio.conf.ts"
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wdio-chrome-'))

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
            args: [
                '--enable-unsafe-extension-debugging',
                '--remote-debugging-pipe',
                `--user-data-dir=${userDataDir}`
            ]
        }
    }]
}
```

Edge-க்கு `ms:edgeOptions`-ஐப் பயன்படுத்தவும். Firefox ஒரு சாதாரண BiDi அமர்விலேயே எக்ஸ்டென்ஷனை ஏற்றுகிறது, இந்த arguments தேவையில்லை.

## குறிப்புகள் & உத்திகள் {#tips--tricks}

ஒரு வெப் எக்ஸ்டென்ஷனைச் சோதிக்கும்போது உதவியாக இருக்கக்கூடிய பயனுள்ள குறிப்புகள் மற்றும் உத்திகளின் தொகுப்பை பின்வரும் பகுதி கொண்டுள்ளது.

### Chrome-இல் Popup Modal-ஐச் சோதித்தல் {#test-popup-modal-in-chrome}

உங்கள் [extension manifest](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/browser_action)-இல் ஒரு `default_popup` browser action உள்ளீட்டை வரையறுத்தால், அந்த HTML பக்கத்தை நேரடியாகச் சோதிக்கலாம், ஏனெனில் உலாவியின் மேல் பட்டியில் உள்ள எக்ஸ்டென்ஷன் ஐகானைக் கிளிக் செய்வது வேலை செய்யாது. அதற்குப் பதிலாக, popup html கோப்பை நேரடியாகத் திறக்க வேண்டும்.

Chrome-இல், எக்ஸ்டென்ஷன் ID-ஐப் பெற்று `browser.url('...')` மூலம் popup பக்கத்தைத் திறப்பதன் மூலம் இது செயல்படுகிறது. அந்தப் பக்கத்தின் நடத்தை popup-க்குள் இருப்பதைப் போலவே இருக்கும். இதைச் செய்ய, பின்வரும் custom command-ஐ எழுத பரிந்துரைக்கிறோம்:

```ts customCommand.ts
export async function openExtensionPopup (this: WebdriverIO.Browser, extensionName: string, popupUrl = 'index.html') {
  if ((this.capabilities as WebdriverIO.Capabilities).browserName !== 'chrome') {
    throw new Error('This command only works with Chrome')
  }
  await this.url('chrome://extensions/')

  const extensions = await this.$$('extensions-item')
  const extension = await extensions.find(async (ext) => (
    await ext.$('#name').getText()) === extensionName
  )

  if (!extension) {
    const installedExtensions = await extensions.map((ext) => ext.$('#name').getText())
    throw new Error(`Couldn't find extension "${extensionName}", available installed extensions are "${installedExtensions.join('", "')}"`)
  }

  const extId = await extension.getAttribute('id')
  await this.url(`chrome-extension://${extId}/popup/${popupUrl}`)
}

declare global {
  namespace WebdriverIO {
      interface Browser {
        openExtensionPopup: typeof openExtensionPopup
      }
  }
}
```

உங்கள் `wdio.conf.js`-இல் இந்தக் கோப்பை import செய்து, உங்கள் `before` hook-இல் custom command-ஐப் பதிவு செய்யலாம், எ.கா.:

```ts wdio.conf.ts
import { browser } from '@wdio/globals'

import { openExtensionPopup } from './support/customCommands'

export const config: WebdriverIO.Config = {
  // ...
  before: () => {
    browser.addCommand('openExtensionPopup', openExtensionPopup)
  }
}
```

இப்போது, உங்கள் சோதனையில், popup பக்கத்தை இவ்வாறு அணுகலாம்:

```ts
await browser.openExtensionPopup('My Web Extension')
```