---
id: getting-started
title: शुरुआत करें
description: "WebdriverIO DevTools इंस्टॉल करें और DOM, स्क्रीनशॉट, नेटवर्क और कंसोल आउटपुट को रीप्ले करने के लिए अपना पहला टेस्ट live mode या trace mode में चलाएं।"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

WebdriverIO DevTools आपके end-to-end ब्राउज़र टेस्ट को ऑटोमेशन चलाने, डीबग करने और जांचने के लिए एक developer-tools UI देता है — DOM रीप्ले, हर कमांड के स्क्रीनशॉट, नेटवर्क और कंसोल कैप्चर, और सेशन स्क्रीनकास्ट। यह दो मोड में चलता है। **Live mode** आपके टेस्ट चलने के दौरान एक ब्राउज़र विंडो में इंटरैक्टिव [dashboard](/docs/devtools/dashboard) खोलता है, ताकि आप उन्हें रियल टाइम में देख सकें और दोबारा चला सकें। **Trace mode** UI को छोड़ देता है और एक पोर्टेबल, ऑफ़लाइन [trace artifact](/docs/devtools/wdio/trace-mode) (`trace.zip`) लिखता है, जिसे आप बाद में `show-trace` प्लेयर में खोल सकते हैं — यह CI के लिए आदर्श है। यह पेज आपको तेज़ी से live mode में ले जाता है; trace mode बस एक विकल्प की दूरी पर है।

## इंस्टॉल करें और पहली बार चलाएं {#install--first-run}

अपना adapter चुनें, उसे इंस्टॉल करें, और नीचे दी गई न्यूनतम वायरिंग जोड़ें। अपने टेस्ट हमेशा की तरह चलाएं — DevTools dashboard अपने आप एक नई ब्राउज़र विंडो में खुल जाता है।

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

सर्विस इंस्टॉल करें:

```sh
npm install @wdio/devtools-service --save-dev
```

इसे अपने test-runner config में जोड़ें:

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

अपने WebdriverIO टेस्ट सामान्य रूप से चलाएं — DevTools UI अपने आप खुल जाता है और टेस्ट तुरंत विज़ुअलाइज़ होने लगते हैं।

</TabItem>
<TabItem value="selenium">

Mocha, Jest, Cucumber, या एक साधारण `node` स्क्रिप्ट के साथ काम करता है — प्लगइन runner को अपने आप पहचान लेता है। इसे इंस्टॉल करें:

```bash
npm install @wdio/selenium-devtools
```

अपनी टेस्ट फ़ाइल के शीर्ष पर एक import और एक `configure` कॉल जोड़ें (Mocha दिखाया गया है):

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

इसे चलाएं — DevTools UI एक नई Chrome विंडो में खुल जाता है:

```bash
mocha --timeout 60000 tests/example.test.js
```

Jest, Cucumber और plain-Node सेटअप के लिए [Selenium पेज](/docs/devtools/selenium) देखें।

</TabItem>
<TabItem value="nightwatch">

Adapter इंस्टॉल करें:

```bash
npm install @wdio/nightwatch-devtools
```

इसे `globals` के ज़रिए अपने Nightwatch config में जोड़ें — टेस्ट फ़ाइलों में किसी बदलाव की ज़रूरत नहीं:

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // नेटवर्क अनुरोध कैप्चर के लिए आवश्यक
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

अपने टेस्ट सामान्य रूप से चलाएं — DevTools UI अपने आप खुल जाता है:

```bash
nightwatch
```

Cucumber/BDD सेटअप के लिए [Nightwatch पेज](/docs/devtools/nightwatch) देखें।

</TabItem>
<TabItem value="python">

Python 3.10+, `selenium>=4.44`, और `PATH` पर Node.js 22.23.4+, 24.22.1+ या 26.15.1+ आवश्यक है (dashboard backend एक Node एप्लिकेशन है)। Adapter इंस्टॉल करें, फिर backend को एक बार इंस्टॉल करें:

```bash
pip install selenium-devtools-py
selenium-devtools install-backend
```

pytest के साथ आपकी टेस्ट फ़ाइलों में कुछ भी जोड़ने की ज़रूरत नहीं है। एक flag के साथ कैप्चर चालू करें:

```bash
pytest --devtools tests/          # लाइव dashboard
pytest --devtools-trace tests/    # इसके बजाय एक trace archive लिखें
```

साधारण स्क्रिप्ट, ini विकल्पों और environment variables के लिए [Selenium पेज](/docs/devtools/selenium) पर Python टैब देखें।

</TabItem>
</Tabs>

## अगले कदम {#next-steps}

- **फ़ेल हो रहे टेस्ट को डीबग करें**: आपकी मशीन पर और CI में, [WebdriverIO](/docs/devtools/debug-webdriverio-tests), [Selenium](/docs/devtools/debug-selenium-tests) और [Nightwatch](/docs/devtools/debug-nightwatch-tests) के लिए चरण-दर-चरण गाइड।
- **[Trace Mode](/docs/devtools/wdio/trace-mode)** — UI को छोड़ने और CI के लिए एक पोर्टेबल, ऑफ़लाइन trace artifact बनाने के लिए `mode: 'trace'` सेट करें।
- **[Configuration Reference](/docs/devtools/reference)**: सभी adapters के हर विकल्प।
- **[Mobile Testing](/docs/devtools/mobile)**: Appium सेशन कैप्चर करें।
- **Frameworks** — हर adapter के लिए पूरी गाइड: [WebdriverIO](/docs/devtools/wdio), [Selenium](/docs/devtools/selenium), [Nightwatch](/docs/devtools/nightwatch)।