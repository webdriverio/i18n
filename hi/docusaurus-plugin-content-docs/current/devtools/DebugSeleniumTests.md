---
id: debug-selenium-tests
title: Selenium टेस्ट डीबग करें
description: "JavaScript या pytest के साथ Python में Selenium WebDriver टेस्ट डीबग करें, हर कमांड का पेज, स्क्रीनशॉट, नेटवर्क रिक्वेस्ट और कंसोल आउटपुट रीप्ले करके, अपनी मशीन पर और CI में।"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

एक फ़ेल होता Selenium टेस्ट आपको एक स्टैक ट्रेस देता है, जैसे `NoSuchElementException` या टाइम-आउट हुआ wait, लेकिन यह नहीं बताता कि उस समय पेज कैसा दिख रहा था, कौन-सी रिक्वेस्ट फ़ेल हुई या ब्राउज़र कंसोल ने क्या कहा। [WebdriverIO DevTools](/docs/devtools) Selenium टेस्ट की हर WebDriver कमांड के लिए यह सब रिकॉर्ड करता है, JavaScript (Mocha, Jest, Cucumber या एक साधारण स्क्रिप्ट) और Python (pytest या एक साधारण स्क्रिप्ट) दोनों में। फ़ेल होते टेस्ट को देखने, हर स्टेप की जाँच करने और उसे अपनी मशीन पर दोबारा चलाने के लिए **live mode** का उपयोग करें, और CI में हर फ़ेलियर की एक रीप्ले करने योग्य फ़ाइल रखने के लिए **trace mode** का उपयोग करें। आपको अपने टेस्ट दोबारा लिखने या WebdriverIO पर स्विच करने की ज़रूरत नहीं है।

## pytest के साथ Python में फ़ेल होते Selenium टेस्ट को डीबग करें {#debug-a-failing-selenium-test-in-python-with-pytest}

Python उपयोगकर्ता PyPI से `selenium-devtools-py` इंस्टॉल करते हैं, npm पैकेज `@wdio/selenium-devtools` नहीं। पूरी प्रक्रिया तीन कमांड की है, और आपकी टेस्ट फ़ाइलें जैसी हैं वैसी ही रहती हैं:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
pytest --devtools tests/test_login.py
```

`--devtools` टेस्ट चलते समय डैशबोर्ड खोलता है। CI में, हर फ़ेल हुए टेस्ट का रीप्ले करने योग्य ट्रेस रखने के लिए इसके बजाय `--devtools-trace-granularity test --devtools-trace-policy retain-on-failure` जोड़ें। हर स्टेप का विवरण देखने के लिए नीचे के टैब में **Python** चुनें।

## DevTools सेट अप करें {#set-up-devtools}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

एडेप्टर इंस्टॉल करें:

```sh
npm install @wdio/selenium-devtools --save-dev
```

इसे अपनी टेस्ट फ़ाइल के शीर्ष पर इम्पोर्ट करें। Mocha, Jest और Cucumber में बस यही एक लाइन पूरा सेटअप है; एडेप्टर रनर और उसके टेस्ट अपने आप ढूँढ लेता है।

```js title="test/login.test.js"
import '@wdio/selenium-devtools'
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'

describe('login', function () {
    let driver

    before(async function () {
        driver = await new Builder().forBrowser('chrome').build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('logs in with valid credentials', async function () {
        await driver.get('https://the-internet.herokuapp.com/login')
        await driver.findElement(By.id('username')).sendKeys('tomsmith')
        await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
        await driver.findElement(By.css('button[type="submit"]')).click()
        const flash = await driver.wait(until.elementLocated(By.id('flash')), 10000)
        assert.match(await flash.getText(), /You logged into a secure area/)
    })
})
```

एडेप्टर को Node.js 22.23.4+, 24.22.1+ या 26.15.1+ और `selenium-webdriver` 4.8 या उसके बाद का संस्करण चाहिए। Jest, Cucumber और साधारण स्क्रिप्ट के सेटअप [Selenium DevTools](/docs/devtools/selenium#setup) पेज पर हैं।

</TabItem>
<TabItem value="python" label="Python">

एडेप्टर इंस्टॉल करें, फिर एक बार डैशबोर्ड बैकएंड इंस्टॉल करें:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
```

pytest में आपकी टेस्ट फ़ाइलों में कुछ भी नहीं जोड़ना होता। यह एक सामान्य Selenium टेस्ट है:

```python title="tests/test_login.py"
import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


@pytest.fixture
def driver():
    driver = webdriver.Chrome()
    yield driver
    driver.quit()


def test_login(driver):
    driver.get("https://the-internet.herokuapp.com/login")
    driver.find_element(By.ID, "username").send_keys("tomsmith")
    driver.find_element(By.ID, "password").send_keys("SuperSecretPassword!")
    driver.find_element(By.CSS_SELECTOR, 'button[type="submit"]').click()
    flash = WebDriverWait(driver, 10).until(EC.visibility_of_element_located((By.ID, "flash")))
    assert "You logged into a secure area" in flash.text
```

एडेप्टर को Python 3.10+, `selenium>=4.44`, और `PATH` पर Node.js 22.23.4+, 24.22.1+ या 26.15.1+ चाहिए, क्योंकि डैशबोर्ड बैकएंड एक Node एप्लिकेशन है। साधारण स्क्रिप्ट का सेटअप [Selenium DevTools](/docs/devtools/selenium#setup) पेज पर है।

</TabItem>
</Tabs>

## अपनी मशीन पर फ़ेल होते टेस्ट को डीबग करें {#debug-a-failing-test-on-your-machine}

फ़ेल होने वाला टेस्ट चलाएँ:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx mocha --timeout 60000 test/login.test.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools tests/test_login.py
```

</TabItem>
</Tabs>

DevTools डैशबोर्ड एक नई ब्राउज़र विंडो में खुलता है और टेस्ट चलने के साथ भरता जाता है। रन समाप्त होने पर:

1. साइडबार में फ़ेल हुआ टेस्ट चुनें। **Actions** सूची उसकी WebDriver कमांड उसी क्रम में दिखाती है जिसमें वे चलीं, और जो फ़ेल हुई वह चिह्नित होती है।
2. एक कमांड चुनें। ब्राउज़र पेन उस कमांड के बाद पेज जैसा था वैसा दिखाता है, ताकि आप देख सकें कि जिस एलिमेंट का आप इंतज़ार कर रहे थे वह मौजूद था, छिपा हुआ था या ढका हुआ था।
3. कारण ढूँढने के लिए नीचे के टैब का उपयोग करें:

| आप जानना चाहते हैं | यहाँ देखें |
| --- | --- |
| एरर और वह लाइन जिसने इसे उत्पन्न किया | **Errors**, फिर टेस्ट कोड देखने के लिए **Source** |
| चुनी गई कमांड किन मानों के साथ कॉल हुई और उसने क्या लौटाया | **Log** |
| क्या कोई API कॉल फ़ेल हुई या उसने कुछ अप्रत्याशित लौटाया | **Network**, फिर उसके हेडर, स्टेटस और टाइमिंग के लिए एक रिक्वेस्ट चुनें |
| क्या ऐप ने कोई एरर लॉग किया या कोई exception फेंका | **Console** |

4. टेस्ट या ऐप को ठीक करें, फिर केवल उसी टेस्ट को दोबारा चलाने के लिए टेस्ट की पंक्ति पर ▶ पर क्लिक करें। रीरन एक नई प्रोसेस शुरू करता है, इसलिए यह आपका संपादित कोड चलाता है, और उसी विंडो में रिपोर्ट करता है।

Assertions, JavaScript में `node:assert` से और pytest में साधारण `assert` से, अपनी अलग पंक्तियों के रूप में दिखते हैं जिनमें अपेक्षित और वास्तविक मान होते हैं, इसलिए गलत मान सूची में उन कमांड के बगल में दिखता है जिन्होंने उसे पढ़ा।

## ऐसे टेस्ट को डीबग करें जो लोकल पर पास होता है लेकिन CI में फ़ेल होता है {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI में डैशबोर्ड खोलने के लिए कोई स्क्रीन नहीं होती, इसलिए इसके बजाय एक ट्रेस रिकॉर्ड करें, और केवल फ़ेल हुए टेस्ट रखें।

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

एडेप्टर को एक ऐसे मॉड्यूल में एक बार कॉन्फ़िगर करें जिसे आपकी टेस्ट फ़ाइलें इम्पोर्ट करती हैं, और केवल CI में trace mode पर स्विच करें:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure'
    })
}
```

हर टेस्ट फ़ाइल में, `@wdio/selenium-devtools` की जगह उस मॉड्यूल को इम्पोर्ट करें:

```js title="test/login.test.js"
import './devtools.js'
import { Builder, By, until } from 'selenium-webdriver'
// ... बाकी टेस्ट ऊपर जैसा ही
```

मॉड्यूल केवल एक बार चलता है, चाहे कितनी भी टेस्ट फ़ाइलें उसे इम्पोर्ट करें, और पहला ड्राइवर बनने से पहले चलता है, जो वह समय है जब एडेप्टर अपने विकल्प पढ़ता है।

</TabItem>
<TabItem value="python" label="Python">

CI कमांड लाइन पर ट्रेस विकल्प पास करें। granularity या policy निर्दिष्ट करने से trace mode अपने आप चालू हो जाता है:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

</TabItem>
</Tabs>

ट्रेस टेस्ट फ़ाइलों के बगल में एक `test-results/` फ़ोल्डर में लिखे जाते हैं। पास होने वाला टेस्ट कुछ नहीं लिखता, इसलिए सफल रन के बाद अपलोड करने के लिए कुछ नहीं बचता। फ़ोल्डरों को बिल्ड आर्टिफ़ैक्ट के रूप में अपलोड करें। GitHub Actions पर:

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

ट्रेस खोलने के लिए, आर्टिफ़ैक्ट डाउनलोड करें, उसे अनज़िप करें और चलाएँ:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace test-results/
```

</TabItem>
</Tabs>

[trace player](/docs/devtools/trace-player) हर टेस्ट को उसके परिणाम के साथ सूचीबद्ध करता है, फ़ेलियर सबसे पहले। इसमें डैशबोर्ड जैसे ही टैब हैं, साथ ही DOM टाइम-ट्रैवल, **A11y** टैब और एलिमेंट ओवरले, जो टेस्ट द्वारा छुए गए किसी भी एलिमेंट के लिए एक काम करने वाला locator कॉपी करते हैं, और रन की एक स्क्रब करने योग्य फ़िल्मस्ट्रिप भी है। बिना कुछ इंस्टॉल किए ट्रेस खोलने के लिए, फ़ोल्डर को [trace.webdriver.io](https://trace.webdriver.io) पर ड्रॉप करें; फ़ाइल आपके ब्राउज़र टैब में पढ़ी जाती है और कहीं अपलोड नहीं होती।

ट्रेस डिफ़ॉल्ट रूप से पासवर्ड फ़ील्ड और `Authorization`, `Cookie` और `Set-Cookie` हेडर को मास्क करते हैं। ट्रेस साझा करने से पहले API टोकन जैसे अन्य मानों के लिए [secrets](/docs/devtools/dashboard#secret-redaction) जोड़ें: JavaScript में `secrets` विकल्प, pytest में `--devtools-secret-env <NAME>`।

## फ़्लेकी टेस्ट को डीबग करें {#debug-a-flaky-test}

एक फ़्लेकी टेस्ट एक रन में फ़ेल होता है और अगले में पास हो जाता है। दो लॉग साथ-साथ पढ़ने के बजाय दोनों रन की तुलना करें।

अपनी मशीन पर, फ़ेल हुए टेस्ट की पंक्ति पर होवर करें और ▶ के बगल में bug-and-play आइकन पर क्लिक करें। [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) फ़ेल हुए रन को रखता है, टेस्ट को दोबारा चलाता है, और **Compare** टैब खोलता है जिसमें दोनों रन कमांड-दर-कमांड संरेखित होते हैं, उनके कंसोल और नेटवर्क सहित। पहली कमांड जहाँ वे अलग होते हैं, हाइलाइट की जाती है। यह JavaScript और Python दोनों के लिए समान रूप से काम करता है।

CI में, फ़ेल हुए टेस्ट को retry करें और हर उस टेस्ट का ट्रेस रखें जिसे retry की ज़रूरत पड़ी:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

पिछले सेक्शन की `test/devtools.js` में policy बदलें:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure-and-retries'
    })
}
```

फिर retries के साथ Mocha चलाएँ:

```sh
npx mocha --retries 1 --timeout 60000 test/
```

हर प्रयास अपना अलग फ़ोल्डर लिखता है, retry पर `-retry1` प्रत्यय के साथ, ताकि आप फ़ेल हुए प्रयास को पास हुए प्रयास के बगल में खोल सकें। Retry-aware retention को Mocha के साथ सत्यापित किया गया है; अन्य policies [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy) के अंतर्गत सूचीबद्ध हैं।

</TabItem>
<TabItem value="python" label="Python">

Python एडेप्टर यह नहीं जानता कि वह किसी टेस्ट का कौन-सा प्रयास रिकॉर्ड कर रहा है, इसलिए retry-aware policies `retain-on-failure` की तरह व्यवहार करती हैं: जो टेस्ट फ़ेल हुआ और फिर retry पर पास हो गया, उसे नहीं रखा जाता। CI में फ़्लेक पकड़ने के लिए, जिन रन में आप उसे खोज रहे हैं उनमें हर टेस्ट का ट्रेस रखें:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy on tests/
```

</TabItem>
</Tabs>

## फ़ेलियर को कोडिंग एजेंट को सौंपें {#hand-a-failure-to-a-coding-agent}

हर ट्रेस में `transcript.md` होता है, जो टेस्ट की कमांड का उनके selectors, मानों और एरर के साथ एक Markdown सारांश है। अपने एजेंट को फ़ेल हुए टेस्ट के ट्रेस की ओर इंगित करें और उससे पहले `transcript.md` पढ़ने को कहें, या ट्रांसक्रिप्ट और फ़ेल होने वाले एरर को किसी चैट में पेस्ट करने के लिए प्लेयर के **Transcript** टैब पर **Copy** पर क्लिक करें।

## समस्या निवारण {#troubleshooting}

**`Chrome binary not found. Open manually: <url>`** (JavaScript)। एडेप्टर को डैशबोर्ड विंडो खोलने के लिए Chrome नहीं मिला। रन जारी रहता है; प्रिंट किया गया URL किसी भी ब्राउज़र में खोलें।

**डैशबोर्ड विंडो CI में खुलने की कोशिश करती है।** ऊपर दिखाए अनुसार CI में trace mode का उपयोग करें। बिना विंडो के live mode रखने के लिए, `DevTools.configure()` में `openUi: false` (JavaScript) या `DEVTOOLS_OPEN=0` (Python) सेट करें।

**Python रन कुछ भी कैप्चर नहीं करता।** कैप्चर opt-in है: `--devtools` या `--devtools-trace` पास करें, या अपने pytest कॉन्फ़िगरेशन में `devtools = true` सेट करें। जाँचें कि Node.js `PATH` पर है, क्योंकि trace mode में भी बैकएंड की ज़रूरत होती है, और यह देखने के लिए कि बैकएंड इंस्टॉल है या नहीं, `selenium-devtools backend-path` चलाएँ।

**एक टेस्ट के लिए दो पंक्तियाँ दिखाई देती हैं।** `DevTools.startTest()` और `DevTools.endTest()` केवल साधारण स्क्रिप्ट के लिए हैं। Mocha, Jest या Cucumber में एडेप्टर पहले से जानता है कि हर टेस्ट कहाँ शुरू और समाप्त होता है; इन कॉल को हटा दें।

## अगले कदम {#next-steps}

- [Selenium DevTools](/docs/devtools/selenium): JavaScript और Python के लिए हर विकल्प, और Jest, Cucumber और साधारण स्क्रिप्ट के सेटअप।
- [Trace Mode](/docs/devtools/wdio/trace-mode): एक ट्रेस में क्या होता है और granularity व retention कैसे काम करते हैं।
- [Trace Player](/docs/devtools/trace-player): प्लेयर के टैब, कीबोर्ड शॉर्टकट और साझा करने योग्य लिंक।
- [Mobile Testing](/docs/devtools/mobile): Android और iOS पर Appium टेस्ट डीबग करें।
- [Allure Integration](/docs/devtools/allure): ट्रेस को Allure रिपोर्ट में अटैच करें।