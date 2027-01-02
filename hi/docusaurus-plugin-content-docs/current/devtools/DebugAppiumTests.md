---
id: debug-appium-tests
title: Appium टेस्ट डीबग करें
description: "Android और iOS पर, अपनी मशीन और CI में, किसी Appium टेस्ट रन को चरण-दर-चरण रिकॉर्ड करें, स्क्रीन बदलने वाले हर चरण के बाद एक स्क्रीनशॉट और ऐप के element tree के साथ, और टेस्ट फ़ेल होने के बाद उसे रीप्ले करें।"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

फ़ेल होने वाला Appium टेस्ट आपको एक error देता है, जैसे `NoSuchElementError` या टाइम-आउट हुआ wait, लेकिन यह नहीं बताता कि उस समय स्क्रीन पर क्या दिख रहा था या उस पर कौन-से elements थे। [WebdriverIO DevTools](/docs/devtools) किसी Appium टेस्ट रन को चरण-दर-चरण रिकॉर्ड करता है: हर command उसके arguments और result के साथ, और स्क्रीन बदल सकने वाले हर command (tap, टाइपिंग, swipe) के बाद एक स्क्रीनशॉट और, native ऐप में, उस समय ऐप का element tree। आप रन के बाद रिकॉर्डिंग को रीप्ले करते हैं, ताकि आप टेस्ट को दोबारा चलाए बिना देख सकें कि वह क्यों फ़ेल हुआ। यह WebdriverIO, Selenium (JavaScript), Nightwatch और Appium client के साथ Python पर, Android और iOS पर, native ऐप्स, hybrid ऐप्स और मोबाइल ब्राउज़र के लिए काम करता है। यह आपकी मशीन पर और आपके CI में चलता है, और रिकॉर्डिंग एक फ़ाइल होती है जिसे आप रख सकते हैं।

## एक रिकॉर्डिंग में क्या होता है {#what-a-recording-contains}

| Session | हर चरण में होता है |
| --- | --- |
| **Native ऐप** | command, उसका स्क्रीनशॉट, और ऐप के page source से पढ़ा गया element tree और accessibility tree |
| **मोबाइल ब्राउज़र** (Android पर Chrome, iOS पर Safari) | command, उसका स्क्रीनशॉट, पेज का DOM, console और network requests |
| **Hybrid ऐप** | native चरण एक ऐप के रूप में। WebdriverIO के अंतर्गत, webview चरण एक पेज के रूप में, प्रति-चरण element डेटा के बिना; अन्य adapters webview चरणों को native के रूप में रिकॉर्ड करते हैं |

Native ऐप में कोई DOM या console नहीं होता, और Appium कोई network events उपलब्ध नहीं कराता। किसी native Android ऐप की requests सूचीबद्ध करने के लिए, [Native app network](/docs/devtools/mobile#native-app-network) में बताए अनुसार appium-interceptor plugin जोड़ें। [Mobile Testing](/docs/devtools/mobile) पेज पर हर adapter द्वारा कैप्चर की जाने वाली चीज़ों की पूरी सूची है।

## DevTools सेट अप करें {#set-up-devtools}

नीचे दिया गया सेटअप **trace mode** में रिकॉर्ड करता है: यह हर टेस्ट के लिए एक रीप्ले करने योग्य trace लिखता है और केवल फ़ेल हुए टेस्ट रखता है (Nightwatch हर session के लिए एक trace लिखता है और सभी को रखता है)। Trace mode में ही native चरणों को उनका element tree मिलता है। Appium को हमेशा की तरह शुरू करें; उदाहरण मानते हैं कि यह `127.0.0.1:4723` पर सुन रहा है।

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npm install @wdio/devtools-service --save-dev
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    hostname: '127.0.0.1',
    port: 4723,
    capabilities: [{
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:app': '/path/to/app.apk',
        'wdio:enforceWebDriverClassic': true
    }],
    services: [
        ['devtools', { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }]
    ]
}
```

`'wdio:enforceWebDriverClassic': true` की आवश्यकता है क्योंकि Appium का BiDi सपोर्ट DevTools द्वारा उपयोग किए जाने वाले हर command को implement नहीं करता। सभी options [WebdriverIO DevTools](/docs/devtools/wdio) पेज पर हैं।

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npm install @wdio/selenium-devtools --save-dev
```

Adapter को एक ऐसे module में कॉन्फ़िगर करें जिसे आपकी टेस्ट फ़ाइलें driver बनाने से पहले import करती हैं:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
    mode: 'trace',
    traceGranularity: 'test',
    tracePolicy: 'retain-on-failure'
})
```

```js title="test/app.test.js"
import './devtools.js'
import { Builder, By } from 'selenium-webdriver'

describe('app', function () {
    let driver

    before(async function () {
        driver = await new Builder()
            .usingServer('http://127.0.0.1:4723')
            .withCapabilities({
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            })
            .build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('opens the login screen', async function () {
        await driver.findElement(By.xpath('//*[@content-desc="Login"]')).click()
    })
})
```

Mocha, Jest और Cucumber बिना किसी अतिरिक्त सेटअप के काम करते हैं। सभी options [Selenium DevTools](/docs/devtools/selenium) पेज पर हैं।

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
    selenium: {
        start_process: false,
        use_appium: true,
        host: '127.0.0.1',
        port: 4723,
        default_path_prefix: ''
    },
    test_settings: {
        default: {
            desiredCapabilities: {
                browserName: null,
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            },
            globals: nightwatchDevtools({ mode: 'trace', bidi: false })
        }
    }
}
```

Native ऐप के लिए `browserName: null` सेट करें, अन्यथा Nightwatch Firefox भर देता है। यह हर session के लिए एक trace लिखता है; प्रति-टेस्ट traces और retention का वर्णन [Debug Nightwatch Tests](/docs/devtools/debug-nightwatch-tests) में है। सभी options [Nightwatch DevTools](/docs/devtools/nightwatch) पेज पर हैं।

</TabItem>
<TabItem value="python" label="Python">

```sh
pip install selenium-devtools-py Appium-Python-Client
selenium-devtools install-backend
```

pytest के अंतर्गत आपकी टेस्ट फ़ाइलों में कुछ भी नहीं जाता। एक सामान्य Appium टेस्ट:

```python title="tests/test_app.py"
import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy


@pytest.fixture
def driver():
    options = UiAutomator2Options()
    options.app = "/path/to/app.apk"
    driver = webdriver.Remote("http://127.0.0.1:4723", options=options)
    yield driver
    driver.quit()


def test_open_login(driver):
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Login").click()
```

Trace options अगले सेक्शन में command line पर दिए जाते हैं। Adapter को Python 3.10+ और trace writer के लिए `PATH` पर Node.js की आवश्यकता होती है। सभी options [Selenium DevTools](/docs/devtools/selenium) पेज पर हैं।

</TabItem>
</Tabs>

iOS के लिए, `'appium:automationName': 'XCUITest'` और अपने ऐप का `.app` या bundle id उपयोग करें। डिवाइस सेटअप, driver versions और Appium 3 या 4 को [Prerequisites](/docs/devtools/mobile#prerequisites) के अंतर्गत कवर किया गया है।

## फ़ेल हुए Appium टेस्ट को चरण-दर-चरण रीप्ले करें {#replay-a-failed-appium-test-step-by-step}

फ़ेल होने वाला टेस्ट चलाएँ:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx wdio run wdio.conf.ts --spec test/specs/app.e2e.ts
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx mocha --timeout 120000 test/app.test.js
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx nightwatch tests/app.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/test_app.py
```

</TabItem>
</Tabs>

हर फ़ेल हुए टेस्ट का trace एक `test-results/` फ़ोल्डर में लिखा जाता है: आपके WebdriverIO config के बगल में (या `outputDir` के अंदर, यदि आपने उसे सेट किया है), और अन्य adapters के लिए टेस्ट फ़ाइलों के बगल में। ऊपर दिए गए उदाहरणों के साथ, इसे प्रोजेक्ट root से trace player में खोलें:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx show-trace test/test-results/
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx show-trace tests/test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace tests/test-results/
```

</TabItem>
</Tabs>

Player रिकॉर्डिंग को उसी डिवाइस के फ़्रेम में दिखाता है जिस पर वह चली थी:

![A test of Android's Clock app in the trace player: the test's Appium commands on the left, the phone's screen in the middle, and the test code beside it](/img/devtools/mobile-tests.gif)

फिर:

1. फ़ेल हुआ टेस्ट चुनें। उसके Appium commands उसके नीचे उसी क्रम में सूचीबद्ध होते हैं जिसमें वे चले थे, और जो फ़ेल हुआ वह चिह्नित होता है।
2. Commands में एक-एक करके आगे बढ़ें, या स्क्रीन के नीचे timeline पर drag करें। स्क्रीन चुने गए command के बाद लिया गया स्क्रीनशॉट दिखाती है। Reads, waits और element lookups का अपना कोई capture नहीं होता: वे स्क्रीन बदल सकने वाले पिछले command का capture दिखाते हैं। इसलिए टाइम-आउट हुआ wait ऐप को वैसा दिखाता है जैसा वह wait शुरू होने पर था, न कि तब जब उसने हार मानी।
3. कारण खोजने के लिए दाहिने किनारे के panels का उपयोग करें:

| आप जानना चाहते हैं | देखें |
| --- | --- |
| Error और वह line जिसने उसे raise किया | **Errors**, फिर टेस्ट कोड देखने के लिए **Source** |
| क्या जिस element को आप खोज रहे थे वह स्क्रीन पर था, और किस id या label के अंतर्गत | **A11y**, चुने गए command पर ऐप का element tree |
| Command किन arguments के साथ call हुआ और उसने क्या return किया | **Log** |
| ऐप ने कौन-सी requests कीं (मोबाइल ब्राउज़र, या appium-interceptor के साथ native Android ऐप) | **Network** |

यदि कोई selector "element not found" के साथ फ़ेल होता है जबकि स्क्रीनशॉट में element दिख रहा है, तो इसका आमतौर पर मतलब है कि element का id, label या text selector से अलग है; **A11y** tab दिखाता है कि ऐप वास्तव में क्या expose करता है। वहाँ locators Appium के रूप में लिखे होते हैं, जैसे `android=new UiSelector()…` या `-ios predicate string:…`।

बिना कुछ install किए trace खोलने के लिए, फ़ोल्डर को [trace.webdriver.io](https://trace.webdriver.io) पर drop करें; फ़ाइल आपके ब्राउज़र tab में पढ़ी जाती है और कहीं भी upload नहीं होती।

## केवल CI में फ़ेल होने वाले टेस्ट को रीप्ले करें {#replay-a-test-that-fails-only-in-ci}

यही configuration CI में काम करता है, जहाँ कोई window नहीं खुल सकती। `test-results/` फ़ोल्डरों को build artifact के रूप में upload करें और ऊपर बताए अनुसार खोलें; `retain-on-failure` के साथ, सफल रन upload करने के लिए कुछ नहीं छोड़ता। GitHub Actions पर:

```yaml title=".github/workflows/test.yml"
      - name: Upload DevTools traces
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v4
        with:
          name: devtools-traces
          path: |
            **/test-results/
            !**/node_modules/**
          if-no-files-found: ignore
```

Trace शेयर करने से पहले passwords, API tokens और अन्य values के लिए [secrets](/docs/devtools/dashboard#secret-redaction) जोड़ें।

## Flaky Appium टेस्ट डीबग करें {#debug-a-flaky-appium-test}

Flaky टेस्ट एक रन में फ़ेल होता है और अगले में पास हो जाता है, अक्सर इसलिए कि कोई element अभी स्क्रीन पर नहीं था, कोई animation अभी चल रहा था या keyboard ने target को ढक दिया था। फ़ेल हुए प्रयास को पास हुए प्रयास के साथ रखें और उनके चरणों की तुलना करें।

Mocha के अंतर्गत WebdriverIO या Selenium के साथ, फ़ेल हुए टेस्ट को एक बार retry करें और policy बदलें ताकि retry की आवश्यकता वाले हर टेस्ट को रखा जाए:

```ts
{ mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
```

हर प्रयास अपना अलग फ़ोल्डर लिखता है, retry पर `-retry1` suffix के साथ। दोनों को खोलें और वह पहला चरण खोजें जहाँ स्क्रीनशॉट या element tree अलग हैं। Python और Nightwatch adapters नहीं जानते कि वे कौन-सा प्रयास रिकॉर्ड कर रहे हैं, इसलिए जिन रन में आप flake खोज रहे हैं उनमें हर trace रखें: pytest के अंतर्गत `--devtools-trace-policy on`। ऊपर दिया गया Nightwatch configuration पहले से ही हर trace रखता है।

## रन को live देखें {#watch-a-run-live}

टेस्ट चलते समय DevTools dashboard खोलने के लिए `mode: 'trace'` हटा दें (या pytest के अंतर्गत `--devtools-trace-*` options हटाकर इसके बजाय `--devtools` पास करें)। यह हर command और उसके स्क्रीनशॉट को होते ही दिखाता है। प्रति चरण element tree केवल trace mode में रिकॉर्ड होता है।

## किसी failure को coding agent को सौंपें {#hand-a-failure-to-a-coding-agent}

हर trace में `transcript.md` होता है, जो टेस्ट के commands का उनके selectors, values और errors के साथ एक Markdown सारांश है। अपने agent को फ़ेल हुए टेस्ट के trace की ओर इंगित करें और उसे पहले `transcript.md` पढ़ने के लिए कहें, या player के **Transcript** tab पर **Copy** पर क्लिक करें। [AI Agents](/docs/ai-agents) उस सेटअप का बाकी हिस्सा कवर करता है।

## अगले चरण {#next-steps}

- [Mobile Testing](/docs/devtools/mobile): Android और iOS पर हर adapter क्या कैप्चर करता है, native app network, और चलाए जा सकने वाले मोबाइल उदाहरण।
- [Trace Mode](/docs/devtools/wdio/trace-mode): हर trace option, granularity और retention सहित।
- [Trace Player](/docs/devtools/trace-player): player के tabs, keyboard shortcuts और शेयर करने योग्य links।