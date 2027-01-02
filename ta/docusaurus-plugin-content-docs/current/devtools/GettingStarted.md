---
id: getting-started
title: தொடங்குதல்
description: "WebdriverIO DevTools-ஐ நிறுவி, DOM, ஸ்கிரீன்ஷாட்கள், நெட்வொர்க் மற்றும் கன்சோல் வெளியீட்டை மீண்டும் இயக்க உங்கள் முதல் சோதனையை live mode அல்லது trace mode-இல் இயக்குங்கள்."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

WebdriverIO DevTools உங்கள் end-to-end உலாவி சோதனைகளுக்கு, ஆட்டோமேஷனை இயக்க, பிழைத்திருத்தம் செய்ய மற்றும் ஆய்வு செய்ய ஒரு developer-tools UI-ஐ வழங்குகிறது — DOM replay, ஒவ்வொரு கட்டளைக்குமான ஸ்கிரீன்ஷாட்கள், நெட்வொர்க் மற்றும் கன்சோல் பதிவு, மற்றும் session screencasts. இது இரண்டு முறைகளில் இயங்குகிறது. **Live mode** உங்கள் சோதனைகள் இயங்கும்போது ஒரு உலாவி சாளரத்தில் ஊடாடும் [dashboard](/docs/devtools/dashboard)-ஐத் திறக்கிறது, இதனால் நீங்கள் அவற்றை நிகழ்நேரத்தில் பார்க்கவும் மீண்டும் இயக்கவும் முடியும். **Trace mode** UI-ஐத் தவிர்த்து, பின்னர் `show-trace` player-இல் திறக்கக்கூடிய, எங்கும் எடுத்துச் செல்லக்கூடிய, ஆஃப்லைன் [trace artifact](/docs/devtools/wdio/trace-mode) (`trace.zip`)-ஐ எழுதுகிறது — CI-க்கு மிகவும் ஏற்றது. இந்தப் பக்கம் உங்களை விரைவாக live mode-க்குக் கொண்டு செல்கிறது; trace mode ஒரே ஒரு option தொலைவில் உள்ளது.

## நிறுவுதல் & முதல் இயக்கம் {#install--first-run}

உங்கள் adapter-ஐத் தேர்ந்தெடுத்து, அதை நிறுவி, கீழே உள்ள குறைந்தபட்ச அமைப்பைச் சேர்க்கவும். வழக்கம்போல் உங்கள் சோதனைகளை இயக்குங்கள் — DevTools dashboard ஒரு புதிய உலாவி சாளரத்தில் தானாகவே திறக்கும்.

<Tabs
defaultValue="wdio"
values={[
{label: 'WebdriverIO', value: 'wdio'},
{label: 'Selenium', value: 'selenium'},
{label: 'Nightwatch', value: 'nightwatch'},
{label: 'Python', value: 'python'},
]}
>
<TabItem value="wdio">

service-ஐ நிறுவவும்:

```sh
npm install @wdio/devtools-service --save-dev
```

அதை உங்கள் test-runner config-இல் சேர்க்கவும்:

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

உங்கள் WebdriverIO சோதனைகளை வழக்கம்போல் இயக்குங்கள் — DevTools UI தானாகவே திறக்கும், சோதனைகள் உடனடியாகக் காட்சிப்படுத்தப்படத் தொடங்கும்.

</TabItem>
<TabItem value="selenium">

Mocha, Jest, Cucumber, அல்லது ஒரு சாதாரண `node` script உடன் வேலை செய்கிறது — plugin தானாகவே runner-ஐக் கண்டறிகிறது. அதை நிறுவவும்:

```bash
npm install @wdio/selenium-devtools
```

உங்கள் சோதனைக் கோப்பின் மேற்பகுதியில் ஒரு import மற்றும் ஒரு `configure` அழைப்பைச் சேர்க்கவும் (Mocha காட்டப்பட்டுள்ளது):

```js
// tests/example.test.js
import { Builder, By, until } from 'selenium-webdriver'
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('smoke test', function () {
  let driver

  before(async function () {
    driver = await new Builder().forBrowser('chrome').build()
  })

  after(async function () {
    if (driver) {
      await driver.quit()
    }
  })

  it('loads example.com', async function () {
    await driver.get('https://example.com')
    await driver.wait(until.elementLocated(By.css('h1')), 10000)
  })
})
```

அதை இயக்குங்கள் — DevTools UI ஒரு புதிய Chrome சாளரத்தில் திறக்கும்:

```bash
mocha --timeout 60000 tests/example.test.js
```

Jest, Cucumber, மற்றும் சாதாரண Node அமைப்புகளுக்கு [Selenium பக்கத்தைப்](/docs/devtools/selenium) பார்க்கவும்.

</TabItem>
<TabItem value="nightwatch">

adapter-ஐ நிறுவவும்:

```bash
npm install @wdio/nightwatch-devtools
```

`globals` வழியாக அதை உங்கள் Nightwatch config-இல் இணைக்கவும் — சோதனைக் கோப்புகளில் எந்த மாற்றமும் தேவையில்லை:

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // நெட்வொர்க் கோரிக்கைகளைப் பதிவு செய்ய தேவை
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

உங்கள் சோதனைகளை வழக்கம்போல் இயக்குங்கள் — DevTools UI தானாகவே திறக்கும்:

```bash
nightwatch
```

Cucumber/BDD அமைப்புக்கு [Nightwatch பக்கத்தைப்](/docs/devtools/nightwatch) பார்க்கவும்.

</TabItem>
<TabItem value="python">

Python 3.10+, `selenium>=4.44`, மற்றும் `PATH`-இல் Node.js 22.23.4+, 24.22.1+ அல்லது 26.15.1+ தேவை (dashboard backend ஒரு Node பயன்பாடு). adapter-ஐ நிறுவவும், பின்னர் backend-ஐ ஒருமுறை நிறுவவும்:

```bash
pip install selenium-devtools-py
selenium-devtools install-backend
```

pytest-இன் கீழ் உங்கள் சோதனைக் கோப்புகளில் எதையும் சேர்க்க வேண்டியதில்லை. ஒரு flag மூலம் பதிவைச் செயல்படுத்தவும்:

```bash
pytest --devtools tests/          # live dashboard
pytest --devtools-trace tests/    # அதற்குப் பதிலாக trace archive-ஐ எழுதவும்
```

சாதாரண scripts, ini options மற்றும் environment variables-க்கு [Selenium பக்கத்தில்](/docs/devtools/selenium) உள்ள Python tabs-ஐப் பார்க்கவும்.

</TabItem>
</Tabs>

## அடுத்த படிகள் {#next-steps}

- **தோல்வியடையும் சோதனையைப் பிழைத்திருத்தம் செய்யுங்கள்**: உங்கள் கணினியிலும் CI-யிலும் [WebdriverIO](/docs/devtools/debug-webdriverio-tests), [Selenium](/docs/devtools/debug-selenium-tests) மற்றும் [Nightwatch](/docs/devtools/debug-nightwatch-tests)-க்கான படிப்படியான வழிகாட்டிகள்.
- **[Trace Mode](/docs/devtools/wdio/trace-mode)** — UI-ஐத் தவிர்த்து CI-க்காக எங்கும் எடுத்துச் செல்லக்கூடிய, ஆஃப்லைன் trace artifact-ஐ உருவாக்க `mode: 'trace'` என அமைக்கவும்.
- **[Configuration Reference](/docs/devtools/reference)**: அனைத்து adapters-இலும் உள்ள ஒவ்வொரு option-உம்.
- **[Mobile Testing](/docs/devtools/mobile)**: Appium sessions-ஐப் பதிவு செய்யுங்கள்.
- **Frameworks** — ஒவ்வொரு adapter-க்குமான முழு வழிகாட்டிகள்: [WebdriverIO](/docs/devtools/wdio), [Selenium](/docs/devtools/selenium), [Nightwatch](/docs/devtools/nightwatch).