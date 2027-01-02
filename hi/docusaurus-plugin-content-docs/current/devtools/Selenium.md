---
id: selenium
title: Selenium DevTools
description: "JavaScript या Python में Selenium WebDriver टेस्ट में किसी भी टेस्ट रनर के साथ DevTools डिबगिंग UI जोड़ें, और ट्रेस मोड सक्षम करें।"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

[WebdriverIO DevTools](https://github.com/webdriverio/devtools) के लिए Selenium WebDriver एडैप्टर, जो किसी भी टेस्ट रनर के साथ **JavaScript** या **Python** में Selenium टेस्ट डिबग करने के लिए है: एक लाइव डैशबोर्ड और रीप्ले करने योग्य ट्रेस फ़ाइलें, जिनमें हर स्टेप का स्क्रीनशॉट, पेज, नेटवर्क रिक्वेस्ट और कंसोल होते हैं।

JavaScript **Mocha**, **Jest**, **Cucumber**, या एक साधारण स्क्रिप्ट के साथ काम करता है - प्लगइन रनर को अपने-आप पहचानता है और उसी के अनुसार टेस्ट की सीमाएँ जोड़ता है। Python **pytest** या एक साधारण स्क्रिप्ट के साथ काम करता है, और pytest के अंतर्गत आपकी टेस्ट फ़ाइलों में किसी भी बदलाव की आवश्यकता नहीं होती।

यह पता लगाने के लिए कि कोई टेस्ट क्यों विफल होता है, आपकी मशीन पर या केवल CI में, [Selenium टेस्ट डिबग करें](/docs/devtools/debug-selenium-tests) का पालन करें। यह पेज हर सेटअप और विकल्प के लिए संदर्भ है।

नीचे दिए गए टैब में अपनी भाषा चुनें; आपका चुनाव पूरे पेज पर लागू रहता है।

## इंस्टॉलेशन {#installation}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```bash
npm install @wdio/selenium-devtools
```

Node.js 22.23.4+, 24.22.1+ या 26.15.1+ और `selenium-webdriver` 4.8 या उसके बाद का संस्करण आवश्यक है। स्क्रीनकास्ट `.webm` एन्कोड करने के लिए `PATH` पर `ffmpeg` होना चाहिए।

</TabItem>
<TabItem value="python" label="Python">

```bash
pip install selenium-devtools-py
```

**Python 3.10+ और `selenium>=4.44` आवश्यक हैं।** दोनों पैकेज मेटाडेटा में घोषित हैं, इसलिए pip इन्हें लागू करता है, बजाय इसके कि आपको रनटाइम पर एक खाली Network टैब मिले। नेटवर्क कैप्चर उस सार्वजनिक BiDi इवेंट API के माध्यम से सब्सक्राइब करता है जिसे selenium ने 4.44 में पुनः जनरेट किया; जिस निजी कनेक्शन को इसने बदला, वह उसी रिलीज़ में हटा दिया गया, और 4.44 ही Python की न्यूनतम सीमा तय करता है।

फिर बैकएंड को एक बार इंस्टॉल करें:

```bash
selenium-devtools install-backend
```

pip यह आपके लिए नहीं कर सकता: wheel में कोई इंस्टॉल हुक नहीं होता, और बैकएंड एक Node पैकेज है। इसे छोड़ देने पर भी रन काम करते हैं, और पहली बार उपयोग पर `npx` के साथ `@wdio/devtools-backend` प्राप्त करने पर वापस चले जाते हैं। इस फ़ॉलबैक में हर रन पर एक रजिस्ट्री राउंड ट्रिप लगती है और यदि कोई प्रॉक्सी पैकेज को अस्वीकार कर दे तो यह सेशन के बीच में विफल हो जाता है। `selenium-devtools backend-path` बताता है कि बैकएंड इंस्टॉल है या नहीं, `install-backend --force` टूटे हुए बैकएंड को फिर से इंस्टॉल करता है, और `uninstall-backend` उसे हटा देता है। इंस्टॉलेशन `$XDG_CACHE_HOME` (डिफ़ॉल्ट `~/.cache`) के अंतर्गत होता है।

`PATH` पर मौजूद ऐसा `chromedriver` जो आपके Chrome से मेल नहीं खाता, हर Selenium रन को तोड़ देता है; यदि `PATH` पर कोई नहीं है, तो Selenium Manager एक मेल खाने वाला ढूँढ लेता है।

</TabItem>
</Tabs>

## सेटअप {#setup}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

न्यूनतम आवश्यकता आपकी टेस्ट फ़ाइल में एक इम्पोर्ट है, `import '@wdio/selenium-devtools'`। Mocha, Jest और Cucumber के अंतर्गत और कुछ भी आवश्यक नहीं है; `DevTools.configure(...)` वैकल्पिक है और केवल डिफ़ॉल्ट बदलता है।

नीचे दिया गया हर ब्लॉक `DevTools.configure(...)` कॉल सहित एक **पूर्ण, कॉपी-पेस्ट के लिए तैयार उदाहरण** है। जिस रनर का आप उपयोग करते हैं उसे चुनें, स्निपेट को अपने प्रोजेक्ट में डालें, और चलाएँ।

### Mocha {#mocha}

```js
// tests/example.test.js
import { strict as assert } from 'node:assert'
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

  it('loads the login page and reads the heading', async function () {
    await driver.get('https://the-internet.herokuapp.com/login')
    const heading = await driver.wait(until.elementLocated(By.css('h2')), 10000)
    assert.equal(await heading.getText(), 'Login Page')
  })
})
```

इसे चलाएँ:

```bash
mocha --timeout 60000 tests/example.test.js
```

> विकल्प: प्रति-फ़ाइल इम्पोर्ट छोड़ दें और पूरे रन के लिए प्लगइन को एक बार लोड करने के लिए `mocha --require @wdio/selenium-devtools` का उपयोग करें। यदि आप गैर-डिफ़ॉल्ट विकल्प चाहते हैं तो आपको फिर भी कहीं एक बार `DevTools.configure(...)` कॉल करना होगा।

### Jest {#jest}

```js
// test/example.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('login flow', () => {
  let driver

  beforeEach(async () => {
    driver = await new Builder().forBrowser('chrome').build()
  }, 60000)

  afterEach(async () => {
    if (driver) {
      await driver.quit()
    }
  })

  test('logs in with valid credentials', async () => {
    await driver.get('https://the-internet.herokuapp.com/login')
    await driver.findElement(By.id('username')).sendKeys('tomsmith')
    await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
    await driver.findElement(By.css('button[type="submit"]')).click()

    await driver.wait(until.urlContains('/secure'), 10000)
    const flash = await driver.findElement(By.id('flash'))
    expect(await flash.getText()).toMatch(/You logged into a secure area/i)
  }, 60000)
})
```

`jest.config.json`:

```json
{
  "testEnvironment": "node",
  "testMatch": ["<rootDir>/test/example.js"],
  "testTimeout": 60000,
  "transform": {}
}
```

इसे चलाएँ (ESM के लिए experimental फ़्लैग आवश्यक है):

```bash
NODE_OPTIONS=--experimental-vm-modules jest --config jest.config.json
```

### Cucumber {#cucumber}

Cucumber की विभाजित संरचना का अर्थ है तीन छोटी फ़ाइलें - एक प्लगइन लोड करने के लिए, एक World/hooks के लिए, और एक स्टेप परिभाषाओं के लिए।

`features/support/setup.js` - प्लगइन लोड करें और एक बार कॉन्फ़िगर करें:

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})
```

`features/support/world.js` - ड्राइवर लाइफ़साइकल:

```js
import {
  setWorldConstructor,
  World,
  Before,
  After,
  setDefaultTimeout
} from '@cucumber/cucumber'
import { Builder } from 'selenium-webdriver'

setDefaultTimeout(60000)

class CustomWorld extends World {
  constructor (options) {
    super(options)
    this.driver = null
  }
}

setWorldConstructor(CustomWorld)

Before(async function () {
  this.driver = await new Builder().forBrowser('chrome').build()
})

After(async function () {
  if (this.driver) {
    await this.driver.quit()
    this.driver = null
  }
})
```

`cucumber.json` - सेटअप फ़ाइल को **सबसे पहले** जोड़ें ताकि कोई भी स्टेप चलने से पहले प्लगइन Selenium को पैच कर दे:

```json
{
  "default": {
    "import": [
      "features/support/setup.js",
      "features/support/world.js",
      "features/support/steps.js"
    ],
    "paths": ["features/*.feature"],
    "format": ["progress"]
  }
}
```

इसे चलाएँ:

```bash
cucumber-js --config cucumber.json
```

### साधारण Node स्क्रिप्ट (बिना टेस्ट रनर) {#plain-node-script-no-test-runner}

यदि आप सीधे `node tests/google.test.js` चलाते हैं तो प्लगइन के अपने-आप हुक करने के लिए कोई रनर नहीं होता। डिफ़ॉल्ट रूप से आपको डैशबोर्ड में एक "Selenium Session" टेस्ट मिलता है, जो पूरी स्क्रिप्ट का प्रतिनिधित्व करता है: स्क्रिप्ट समाप्त होने पर इसे passed के रूप में बंद कर दिया जाता है (या यह वही स्थिति बनाए रखता है जो इसकी पहले से थी) और इसका सुइट अंतिम रूप दे दिया जाता है, ताकि डैशबोर्ड रन को समाप्त दिखाए। एक स्क्रिप्ट जो अपना ड्राइवर बंद करके दूसरा बनाती है, वह भी वही एक टेस्ट रहती है। नामित टेस्ट सीमा पाने के लिए, अपने काम के चारों ओर `DevTools.startTest` / `endTest` कॉल करें; `startTest` से खोला गया टेस्ट आपके अपने `endTest` से बंद होता है, स्क्रिप्ट के अंत में नहीं:

```js
// tests/google.test.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until, Key } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 },
  headless: false
})

async function run () {
  DevTools.startTest('search Google for Selenium')   // वैकल्पिक - टेस्ट पंक्ति को नाम देता है

  const driver = await new Builder().forBrowser('chrome').build()
  try {
    await driver.get('https://www.google.com')
    const searchBox = await driver.findElement(By.name('q'))
    await searchBox.sendKeys('Selenium WebDriver JavaScript', Key.ENTER)
    await driver.wait(until.titleContains('Selenium'), 10000)
    DevTools.endTest('passed')
  } catch (err) {
    DevTools.endTest('failed')
    throw err
  } finally {
    await driver.quit()
  }
}

run()
```

```bash
node tests/google.test.js
```

> `startTest` / `endTest` का उपयोग केवल साधारण Node स्क्रिप्ट के लिए करें। Mocha / Jest / Cucumber के अंतर्गत प्लगइन पहले से जानता है कि प्रत्येक टेस्ट कब शुरू और समाप्त होता है - इन्हें मैन्युअल रूप से कॉल करने से डुप्लिकेट पंक्तियाँ बनेंगी।

</TabItem>
<TabItem value="python" label="Python">

### pytest {#pytest}

आपकी टेस्ट फ़ाइलों में कुछ भी नहीं जाता - प्लगइन अपने-आप खोजा जाता है, और एक फ़्लैग इसे रन के लिए चालू करता है:

```bash
pytest --devtools tests/              # लाइव डैशबोर्ड
pytest --devtools-trace tests/        # इसके बजाय एक ट्रेस आर्काइव लिखें (--devtools निहित है)
```

या चुनाव को कमिट कर दें, ताकि किसी को फ़्लैग याद न रखना पड़े:

```toml title="pyproject.toml"
[tool.pytest.ini_options]
devtools = true
# devtools_trace = true                          # डैशबोर्ड के बजाय ट्रेस आर्काइव
# devtools_trace_granularity = "test"            # ... प्रति टेस्ट एक आर्काइव
# devtools_trace_policy = "retain-on-failure"    # ... केवल विफल को रखते हुए
```

`[pytest]` सेक्शन वाली `pytest.ini` वही कुंजियाँ स्वीकार करती है। दोनों ट्रेस सेटिंग्स [कितने आर्काइव, और कौन-से रखें](#how-many-archives-and-which-ones-to-keep) के अंतर्गत वर्णित हैं।

कैप्चर हमेशा opt-in होता है - पैकेज इंस्टॉल करने से किसी मौजूदा सुइट का व्यवहार कभी नहीं बदलना चाहिए। अंतर केवल इसमें है कि आप *कैसे* हाँ कहते हैं:

| आप कैसे opt in करते हैं | दायरा |
|---|---|
| `--devtools` / `--devtools-trace` | यह रन |
| `[tool.pytest.ini_options]` में `devtools` / `devtools_trace` | यह प्रोजेक्ट |
| `DEVTOOLS_ENABLE=1` (या `DEVTOOLS_PORT=<n>`, जो पहले से चल रहे डैशबोर्ड से भी जुड़ता है) | यह शेल - CI के लिए |

सबसे ऊँचा जीतता है: CLI, फिर ini, फिर एनवायरनमेंट। `pytest -o devtools=false` एक ही रन के लिए प्रोजेक्ट डिफ़ॉल्ट को बंद कर देता है, इसी कारण कोई `--no-devtools` नहीं है। `DEVTOOLS_TRACE=1` ट्रेस मोड चुनता है लेकिन अपने-आप कैप्चर को चालू **नहीं** करता, इसलिए अपनी स्क्रिप्ट के लिए इसे एक्सपोर्ट करने से कभी कोई ऐसा pytest रन कैप्चर नहीं होता जिसके लिए आपने नहीं कहा।

लाइव मोड में डैशबोर्ड एक समर्पित ब्राउज़र विंडो में खुलता है और **रन के बाद भी खुला रहता है** ताकि आप देख सकें कि क्या हुआ; समाप्त करने के लिए इसे बंद करें (या `Ctrl-C`)। दो प्रकार के रन opt in करने पर भी कैप्चर नहीं होते: `--collect-only`, जहाँ कुछ भी निष्पादित नहीं होता, और ऐसा रन जिसने कोई टेस्ट एकत्र नहीं किया - अन्यथा गलत टाइप किया गया पाथ आपके टर्मिनल को एक खाली डैशबोर्ड पर अटका देता।

### साधारण Python स्क्रिप्ट (बिना टेस्ट रनर) {#plain-python-script-no-test-runner}

आपके मौजूदा Selenium कोड के चारों ओर दो पंक्तियाँ:

```python title="login.py"
import selenium_devtools as devtools
from selenium import webdriver

devtools.enable()                     # डैशबोर्ड खोलें, हर कमांड कैप्चर करें
# devtools.enable(trace=True)         # या: एक trace.zip लिखें और कोई विंडो न खोलें

driver = webdriver.Chrome()
driver.get('https://the-internet.herokuapp.com/login')
driver.find_element('id', 'username').send_keys('tomsmith')
driver.quit()

devtools.wait_for_dashboard_close()   # निरीक्षण के लिए UI खुला रखें (कोई विंडो खुली न होने पर no-op)
devtools.disable()
```

यदि बैकएंड लॉन्च या उस तक पहुँचा नहीं जा सकता, तो `enable()` एक चेतावनी लॉग करता है और `None` लौटाता है। कैप्चर छोड़ दिया जाता है और आपके टेस्ट फिर भी चलते हैं - डैशबोर्ड का न होना कभी किसी सुइट को विफल नहीं करता।

### समानांतर रन (`pytest -n`) {#parallel-runs-pytest--n}

**pytest-xdist बिना किसी अतिरिक्त कॉन्फ़िगरेशन के काम करता है।** एक रन में रिपोर्ट करने वाली हर प्रक्रिया को एक run id पर सहमत होना पड़ता है, अन्यथा बैकएंड हर कनेक्शन को एक नया रन मानता है और पिछले द्वारा कैप्चर की गई चीज़ें मिटा देता है। xdist के साथ वे सहमत होती हैं: प्लगइन **controller** में भी लोड होता है, और वहाँ कैप्चर सक्षम करने से xdist किसी भी worker को स्पॉन करने से पहले id तय हो जाती है - workers चाइल्ड प्रोसेस हैं, इसलिए वे इसे विरासत में पाते हैं।

जो वास्तव में अलग रन के रूप में दिखता है: दो स्वतंत्र `pytest` इनवोकेशन, या एनवायरनमेंट के बिना शुरू किया गया worker। ऐसी प्रक्रियाओं को एक रन में जोड़ने के लिए स्वयं `DEVTOOLS_RUN_ID` एक्सपोर्ट करें।

### रन नियंत्रण (Run, Rerun, Run-all) {#run-controls-run-rerun-run-all}

तीनों pytest के अंतर्गत और साधारण स्क्रिप्ट के लिए काम करते हैं। रीरन चल रही प्रक्रिया को भेजा गया संदेश नहीं है: बैकएंड एक ऐसी कमांड से नई प्रक्रिया स्पॉन करता है जिसे एडैप्टर स्टार्टअप पर प्रकाशित करता है, और जो नियंत्रण यह पूरा नहीं कर सकता वह एक कारण के साथ अक्षम रहता है।

- pytest के अंतर्गत हर नियंत्रण अपनी पंक्ति को **nodeid** (`file.py`, `file.py::Class`, `file.py::Class::test`) द्वारा चुनता है, उसी इंटरप्रेटर का उपयोग करते हुए जिसने आपके टेस्ट चलाए। साधारण स्क्रिप्ट के लिए तीनों स्क्रिप्ट को फिर से लॉन्च करते हैं।
- रन को सीमित करने वाले विकल्प लक्षित रीरन से हटा दिए जाते हैं: `-k`, `-m`, `--deselect`, `--lf`/`--ff`/`--sw`, और `-n`/`--dist`। बचा हुआ फ़िल्टर नामित टेस्ट को केवल शून्य तक सीमित कर सकता था, जिसे pytest एक साफ़ exit के रूप में रिपोर्ट करता है।
- रीरन pytest के **rootdir** में स्पॉन होता है, और Run-all कमांड में positional पाथ absolute बना दिए जाते हैं। *relative* पाथ वाला विकल्प (`-c`, `--junitxml`) रीरन पर rootdir के सापेक्ष रिज़ॉल्व होता है।
- रीरन **उसी डैशबोर्ड में रिपोर्ट करता है जिसमें आपने बटन दबाया** और कोई दूसरी विंडो नहीं खोलता। Run-all लक्षित रीरन के बाद भी आपका मूल इनवोकेशन बनाए रखता है।

दो सीमाएँ: जो डैशबोर्ड आपके कनेक्ट होने के समय पहले से चल रहा था वह उसी डायरेक्टरी को रखता है जिसमें वह शुरू हुआ था, और `pytest -n` के अंतर्गत डैशबोर्ड की स्थिति उस worker की होती है जो अंत में कनेक्ट हुआ।

### Preserve & Rerun {#preserve--rerun}

विफल पंक्ति में Rerun के बगल में एक दूसरा बटन होता है। यह प्रयास का स्नैपशॉट लेता है, टेस्ट को फिर से चलाता है, और **Compare** टैब दोनों का अंतर दिखाता है: कमांड, कंसोल और नेटवर्क अगल-बगल। स्नैपशॉट रीरन शुरू होने से पहले लिया जाता है; नए रन के कनेक्ट हो जाने के बाद preserve करना अस्वीकार कर दिया जाता है (HTTP 409)। एक साधारण Rerun हर बेसलाइन को हटा देता है, इसलिए सामान्य रीरन के बाद Compare टैब गायब हो जाता है।

</TabItem>
</Tabs>

## कॉन्फ़िगरेशन विकल्प {#configuration-options}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| विकल्प | प्रकार | डिफ़ॉल्ट | विवरण |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | DevTools बैकएंड सर्वर के लिए पोर्ट। यदि पहले से उपयोग में है तो अपने-आप बढ़ा दिया जाता है। |
| `hostname` | `string` | `'localhost'` | वह hostname जिससे बैकएंड सर्वर बाइंड होता है। |
| `openUi` | `boolean` | `true` | DevTools UI को एक नई Chrome विंडो में अपने-आप खोलें। CI के लिए `false` सेट करें। |
| `captureScreenshots` | `boolean` | `true` | हर सफल WebDriver कमांड के बाद एक स्क्रीनशॉट कैप्चर करें। |
| `headless` | `boolean` | `false` | **टेस्ट** ब्राउज़र को headless चलाएँ (`--headless=old` इंजेक्ट करता है)। DevTools UI विंडो प्रभावित नहीं होती। |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | प्रति-सेशन `.webm` वीडियो रिकॉर्डिंग। विकल्प [WebdriverIO Screencast](/docs/devtools/wdio/screencast) पेज से मेल खाते हैं। |
| `rerunCommand` | `string` | auto | प्रति-टेस्ट रीरन के लिए कमांड टेम्पलेट। `{{testName}}` प्रतिस्थापित किया जाता है। छोड़े जाने पर रनर argv से अपने-आप व्युत्पन्न होता है। |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` DevTools UI खोलता है; `trace` इसे छोड़ देता है और इसके बजाय एक पोर्टेबल आर्टिफ़ैक्ट लिखता है; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) केवल आर्टिफ़ैक्ट मैनिफ़ेस्ट लिखता है, कोई ट्रेस नहीं। देखें [Trace Mode](/docs/devtools/wdio/trace-mode)। `openUi` को ओवरराइड करता है। |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | ट्रेस आर्टिफ़ैक्ट की संरचना। केवल `mode: 'trace'` होने पर लागू होता है। |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | प्रति सेशन / spec फ़ाइल / टेस्ट एक ट्रेस। `'test'` प्रत्येक को `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip` में लिखता है। केवल `mode: 'trace'` होने पर लागू होता है। देखें [Trace Mode](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)। |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | कौन-से ट्रेस रखने हैं। `traceGranularity: 'test'` के साथ जोड़ें। केवल `mode: 'trace'` होने पर लागू होता है। |
| `filmstrip` | `boolean` | `true` | प्लेयर में फ़्रेम-दर-फ़्रेम स्क्रबिंग के लिए ट्रेस में एक सघन, निरंतर स्क्रीनकास्ट रिकॉर्ड करें। केवल `mode: 'trace'` होने पर लागू होता है। पोलिंग रिकॉर्डर उस tick को छोड़ देता है जब कोई कमांड या प्रति-एक्शन कैप्चर ड्राइवर को पकड़े रहता है (जब नवीनतम फ़्रेम तीन अंतराल पुराना हो जाता है तो यह फिर भी पोल करता है, इसलिए सबसे लंबा अंतर लगभग तीन अंतराल और एक स्क्रीनशॉट होता है; क्लिक, टाइपिंग या कैप्चर के दौरान कभी नहीं), और हर प्रति-एक्शन कैप्चर के स्क्रीनशॉट को एक फ़्रेम के रूप में रखता है, ताकि इसके पोल टेस्ट के आगे कतार में न लगें। |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | पेजों द्वारा उपयोग की गई स्टाइलशीट और फ़ॉन्ट संग्रहीत करें, ताकि प्लेयर उन्हें साइट के बजाय आर्काइव से रीप्ले करे; `'none'` कुछ भी संग्रहीत नहीं करता। इमेज हमेशा साइट से रीप्ले होती हैं। केवल `mode: 'trace'` होने पर लागू होता है। देखें [Trace Mode](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)। |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | ट्रेस मोड + `traceGranularity: 'test'`। प्रति-टेस्ट स्क्रीनशॉट, जो Allure रनर एडैप्टर सक्रिय होने पर `allure-js-commons` के माध्यम से Allure से inline (`image/png`) संलग्न होता है। |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | ट्रेस मोड + `traceGranularity: 'test'`। प्रति-टेस्ट स्क्रीनकास्ट वीडियो, दी गई नीति के अनुसार रखा गया, जो Allure रनर एडैप्टर सक्रिय होने पर `allure-js-commons` के माध्यम से Allure से inline (`video/webm`) संलग्न होता है। |
| `emitArtifactsManifest` | `boolean` | auto | ट्रेस के बगल में `devtools-artifacts-<sessionId>.json` मैनिफ़ेस्ट लिखें — वह सामान्य इंडेक्स जिसे रिपोर्टर/CI उत्पन्न आर्टिफ़ैक्ट खोजने के लिए उपयोग करते हैं। डिफ़ॉल्ट रूप से बंद; `allure-js-commons` रनटाइम सक्रिय होने पर **अपने-आप सक्षम** होता है। केवल ट्रेस मोड। |
| `captureAssertions` | `boolean` | `true` | `node:assert`, jest `expect` और chai assertions (पास और फ़ेल दोनों) को ट्रेस एक्शन पंक्तियों के रूप में कैप्चर करें। देखें [Assertions](#assertions)। opt out करने के लिए `false` सेट करें। |
| `recordOrder` | `boolean` | `false` | उस क्रम को रिकॉर्ड करें जिसमें हर पेज ने अपने `fetch`/XHR उत्तर, टाइमर, एनिमेशन फ़्रेम और इनपुट इवेंट देखे, और हर कमांड उसमें कहाँ आई (प्रति कमांड एक अतिरिक्त पेज कॉल), जो preserved टेस्ट के साथ और ट्रेस फ़ाइलों में रखा जाता है। तब Replay network उसी क्रम में रीप्ले करता है। देखें [पेज इवेंट का क्रम रिकॉर्ड करना](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)। |
| `maskInputs` | `boolean` | `true` | रीप्ले किए गए पेज में पासवर्ड फ़ील्ड के मान को `••••` से बदलें, और उनमें टाइप की गई चीज़ों तथा `Authorization`, `Proxy-Authorization`, `Cookie` और `Set-Cookie` हेडर के मानों को कमांड पंक्तियों, नेटवर्क, कंसोल और ट्रेस से redact करें, लाइव और ट्रेस मोड दोनों में। `false` दोनों को बंद कर देता है ([देखें Password masking](/docs/devtools/dashboard#password-masking) और [Secret redaction](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | रीप्ले किए गए पेज में इन CSS सेलेक्टर से मेल खाने वाले हर एलिमेंट का टेक्स्ट और मान, और उसके अंदर की हर चीज़, भी मास्क करें। |
| `secrets` | `Array<string \| { env: string }>` | `[]` | वे मान जो डैशबोर्ड और ट्रेस को मिलने वाली हर चीज़ में `••••` से बदल दिए जाते हैं, `maskInputs` द्वारा redact किए जाने वाले टाइप किए गए पासवर्ड के अतिरिक्त: कमांड पंक्तियाँ, कंसोल, नेटवर्क, DOM, sources। `{ env: 'NAME' }` शुरुआत में उस वेरिएबल से मान पढ़ता है; 4 अक्षरों से कम का मान एक चेतावनी के साथ अनदेखा कर दिया जाता है ([देखें Secret redaction](/docs/devtools/dashboard#secret-redaction)) |

```js
DevTools.configure({
  port: 3000,
  hostname: 'localhost',
  headless: false,
  openUi: true
})
```

> `port` और `hostname` केवल बैकएंड शुरू होने से पहले प्रभावी होते हैं, जो पहला ड्राइवर बनने पर होता है, इसलिए उससे पहले `DevTools.configure(...)` कॉल करें; बाद की कॉल एक चेतावनी के साथ उन्हें अनदेखा कर देती है। रीरन अपने पैरेंट का बैकएंड रखता है, चाहे वे कुछ भी कहें।

> **CI के लिए**, `headless: true` (टेस्ट ब्राउज़र छिपाएँ) और `openUi: false` (डैशबोर्ड विंडो खोलने का प्रयास न करें - CI एनवायरनमेंट में कोई डिस्प्ले नहीं होता) दोनों सेट करें। बैकएंड कॉन्फ़िगर किए गए पोर्ट पर चलता रहता है ताकि ज़रूरत पड़ने पर आप बाद में भी UI खोल सकें।

### Assertions {#assertions}

पास और फ़ेल होने वाले assertions Actions सूची और ट्रेस में पंक्तियों के रूप में दिखाई देते हैं, और विफलताएँ Errors टैब तक पहुँचती हैं:

- **`node:assert`:** `assert.equal(actual, expected)` एक `assert.equal` पंक्ति है जिसमें **expected** और **actual** होते हैं।
- **jest का global `expect`:** हर matcher कॉल कॉल के नाम वाली एक पंक्ति है, जैसे `expect.toBe`, `expect.not.toBe` या `expect.resolves.toEqual`। विफल पंक्ति में jest का संदेश और वे मान होते हैं जिनकी matcher ने तुलना की। कोई spec जो `expect` इम्पोर्ट करता है (`import { expect } from '@jest/globals'`) वह उसका अपना है और कैप्चर नहीं होता।
- **chai:** `expect(x).to.equal(y)` और `x.should.equal(y)` `expect.equal` पंक्तियाँ हैं (नकारात्मक होने पर `expect.not.equal`), और `assert.equal(a, b)` एक `assert.equal` पंक्ति है। आपके specs जिस chai की प्रति को रिज़ॉल्व करते हैं वह कैप्चर होती है; एडैप्टर लोड होने के बाद रजिस्टर किया गया chai प्लगइन कैप्चर नहीं होता।

पेज से पढ़े गए मान पर किया गया assertion उस एलिमेंट का नाम देता है जिससे वह पढ़ा गया था, इसलिए पंक्ति चुनने पर वह एलिमेंट बॉक्स में दिखता है: `expect(await heading.getText()).toBe('Secure Area')` उस लोकेटर को रखता है जिससे `heading` मिला था। jest और chai की अपनी त्रुटियाँ और आउटपुट अपरिवर्तित रहते हैं।

</TabItem>
<TabItem value="python" label="Python">

कोई options ऑब्जेक्ट नहीं है - आपके टेस्ट कोड में कुछ भी devtools-विशिष्ट दिखाई देने की आवश्यकता नहीं है। pytest के अंतर्गत आप एडैप्टर को उसी तरह कॉन्फ़िगर करते हैं जैसे pytest को करते हैं; एक स्क्रिप्ट `enable()` को keyword arguments देती है; जिस चीज़ के लिए कोई फ़्लैग नहीं है वह एक एनवायरनमेंट वेरिएबल है।

| pytest फ़्लैग | `[tool.pytest.ini_options]` | प्रभाव |
|---|---|---|
| `--devtools` | `devtools = true` | इस रन को कैप्चर करें और डैशबोर्ड खोलें। |
| `--devtools-trace` | `devtools_trace = true` | इस रन को कैप्चर करें और डैशबोर्ड खोलने के बजाय ट्रेस आर्काइव लिखें। `--devtools` निहित है। |
| `--devtools-trace-resources <styles\|none>` | `devtools_trace_resources = none` | ट्रेस मोड: पेजों द्वारा उपयोग की गई स्टाइलशीट और फ़ॉन्ट (`styles`, डिफ़ॉल्ट) या कुछ भी नहीं (`none`) संग्रहीत करें। देखें [Stylesheets and fonts](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)। |
| `--devtools-trace-granularity <session\|test>` | `devtools_trace_granularity = test` | पूरे रन के लिए एक आर्काइव (`session`, डिफ़ॉल्ट) या प्रति टेस्ट एक। `--devtools-trace` निहित है, जब तक कि कोई स्पष्ट `devtools_trace` मान इससे ऊपर न हो (देखें [प्राथमिकता तालिका](#how-many-archives-and-which-ones-to-keep))। |
| `--devtools-trace-policy <policy>` | `devtools_trace_policy = "retain-on-failure"` | कौन-से आर्काइव रखने योग्य हैं। उसी तरह `--devtools-trace` निहित है। देखें [कितने आर्काइव, और कौन-से रखें](#how-many-archives-and-which-ones-to-keep)। |
| `--devtools-no-mask-inputs` | `devtools_mask_inputs = false` | रीप्ले किए गए पेज में पासवर्ड फ़ील्ड को टाइप किए अनुसार रिकॉर्ड करें, और एडैप्टर द्वारा भेजी गई चीज़ों से टाइप किए गए पासवर्ड और क्रेडेंशियल हेडर को redact करना बंद करें। देखें [Password masking](/docs/devtools/dashboard#password-masking)। |
| `--devtools-mask-selector <css>` (दोहराने योग्य) | `devtools_mask_selectors` (प्रति पंक्ति एक) | रीप्ले किए गए पेज में सेलेक्टर से मेल खाने वाले हर एलिमेंट का टेक्स्ट और मान भी मास्क करें। |
| `--devtools-record-order` | `devtools_record_order = true` | हर पेज के उत्तर, टाइमर, फ़्रेम और इनपुट इवेंट का क्रम रिकॉर्ड करें और हर कमांड को उसमें रखें, ताकि Replay network उसी क्रम में रीप्ले करे। `enable()` में `record_order=True` और `DEVTOOLS_RECORD_ORDER=1` भी। देखें [पेज इवेंट का क्रम रिकॉर्ड करना](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)। |
| `--devtools-secret <value>` (दोहराने योग्य) | | रन की शुरुआत से एडैप्टर द्वारा भेजी गई हर चीज़ से इस मान को redact करें। इसे डैशबोर्ड द्वारा रखी गई Run-all और रीरन कमांड से हटा दिया जाता है, इसलिए डैशबोर्ड रीरन इसे redact नहीं करता; `--devtools-secret-env` को प्राथमिकता दें। देखें [Secret redaction](/docs/devtools/dashboard#secret-redaction)। |
| `--devtools-secret-env <NAME>` (दोहराने योग्य) | `devtools_secret_envs` (वेरिएबल नाम, प्रति पंक्ति एक) | इस एनवायरनमेंट वेरिएबल का मान, जो शुरुआत में पढ़ा जाता है, redact करें; रीरन इसे विरासत में पाता है। `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` भी यही करता है। |

सबसे ऊँचा जीतता है: CLI, फिर ini, फिर नीचे दिया गया एनवायरनमेंट। `pytest -o devtools=false` एक रन के लिए प्रोजेक्ट डिफ़ॉल्ट को बंद कर देता है, और `pytest -o devtools_trace_policy=on` किसी भी अन्य के लिए यही करता है।

| वेरिएबल | प्रभाव |
|---|---|
| `DEVTOOLS_ENABLE=1` | कैप्चर चालू करें, जब किसी फ़्लैग या ini विकल्प ने पहले से ऐसा न किया हो। |
| `DEVTOOLS_PORT=<n>` | इस पोर्ट पर पहले से सुन रहे डैशबोर्ड से जुड़ें; opt in भी करता है। |
| `DEVTOOLS_HOST=<host>` | वह होस्ट जिस पर डैशबोर्ड पहुँचा जाता है (डिफ़ॉल्ट `localhost`)। |
| `DEVTOOLS_TRACE=1` | डैशबोर्ड खोलने के बजाय ट्रेस आर्काइव लिखें। साधारण स्क्रिप्ट के लिए मोड चुनता है; pytest के अंतर्गत यह अपने-आप रन को opt in नहीं करता। |
| `DEVTOOLS_TRACE_GRANULARITY=<session\|test>` | ट्रेस मोड: पूरे रन के लिए एक आर्काइव, या प्रति टेस्ट एक। परिवेशी (ambient), इसलिए यह कभी अपने-आप ट्रेस मोड नहीं चुनता - इसे `DEVTOOLS_TRACE=1` के साथ जोड़ें। |
| `DEVTOOLS_TRACE_RESOURCES=none` | ट्रेस मोड: आर्काइव में कोई स्टाइलशीट या फ़ॉन्ट संग्रहीत न करें। |
| `DEVTOOLS_TRACE_POLICY=<policy>` | ट्रेस मोड: कौन-से आर्काइव रखने योग्य हैं। परिवेशी (ambient), इसलिए यह कभी अपने-आप ट्रेस मोड नहीं चुनता - इसे `DEVTOOLS_TRACE=1` के साथ जोड़ें। |
| `DEVTOOLS_FILMSTRIP=0` | ट्रेस मोड: आर्काइव से सघन filmstrip बाहर रखें। |
| `DEVTOOLS_A11Y=0` | ट्रेस मोड: प्रति-एक्शन A11y ट्री और एलिमेंट rects छोड़ें। |
| `DEVTOOLS_MASK_INPUTS=0` | रीप्ले किए गए पेज में पासवर्ड फ़ील्ड को टाइप किए अनुसार रिकॉर्ड करें, और एडैप्टर द्वारा भेजी गई चीज़ों से टाइप किए गए पासवर्ड और क्रेडेंशियल हेडर को redact करना बंद करें। |
| `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` | इन एनवायरनमेंट वेरिएबल के मान, जो शुरुआत में पढ़े जाते हैं, एडैप्टर द्वारा भेजी गई हर चीज़ से redact करें। |
| `DEVTOOLS_MASK_SELECTORS=.a,.b` | अल्पविराम से अलग CSS सेलेक्टर, जिनके मेल रीप्ले किए गए पेज में भी मास्क किए जाते हैं। |
| `DEVTOOLS_OPEN=0` | डैशबोर्ड विंडो न खोलें (CI)। |
| `DEVTOOLS_BIDI=0` | BiDi को अक्षम करें, और इसके साथ कंसोल और नेटवर्क कैप्चर को भी। |
| `DEVTOOLS_RUN_ID=<id>` | कई प्रक्रियाओं को एक रन में जोड़ें। |
| `DEVTOOLS_BACKEND_CMD=<cmd>` | रिज़ॉल्व की गई कमांड के बजाय एक स्पष्ट कमांड से बैकएंड शुरू करें। |

आपके द्वारा नहीं बल्कि आपके लिए सेट किए गए (सूचीबद्ध ताकि कोई अप्रत्याशित मान पहचाना जा सके): `DEVTOOLS_RUNNER_CWD`, `DEVTOOLS_APP_REUSE` / `DEVTOOLS_APP_HOST` / `DEVTOOLS_APP_PORT`, और `DEVTOOLS_RERUN_LAUNCH_COMMAND`।

बैकएंड एक Node एप्लिकेशन है, इसलिए **हर मोड में Node.js 22.23.4+, 24.22.1+ या 26.15.1+ उपलब्ध होना चाहिए** (eMudhra intermediate CA compromise के लिए CA store फ़िक्स वाली पहली रिलीज़, और 26 पर CVE-2026-143945 के लिए `JSON.parse` फ़िक्स वाली पहली; विषम लाइनें 23 और 25 अस्वीकार की जाती हैं) - ट्रेस मोड में भी, जहाँ कोई डैशबोर्ड विंडो कभी नहीं खुलती। यह केवल UI नहीं है: पेज collector बैकएंड द्वारा सर्व किया जाता है, पूरी इवेंट स्ट्रीम इसके WebSocket पर चलती है, और ट्रेस मोड में यही आर्काइव भी बनाता है। `enable()` पहले ही Node की जाँच करता है और बाद में spawn timeout के रूप में विफल होने के बजाय बताता है कि क्या गायब है। एडैप्टर आपके लिए बैकएंड को इस क्रम में ढूँढता या लॉन्च करता है: वह बैकएंड जिसने इस रन को रीरन के रूप में स्पॉन किया, फिर `DEVTOOLS_PORT` (attach), फिर `DEVTOOLS_BACKEND_CMD`, फिर `selenium-devtools install-backend` द्वारा इंस्टॉल किया गया बैकएंड, फिर `npx @wdio/devtools-backend@<pinned version>`। पिन प्रति एडैप्टर रिलीज़ निश्चित है ताकि बैकएंड हमेशा एडैप्टर का wire contract बोले। बैकएंड वे पेज स्क्रिप्ट भी सर्व करता है जिन्हें एडैप्टर हर कमांड के बाद चलाता है (collector की readiness probe, उसका injection और drain, और navigation timing read), इसलिए स्क्रिप्ट वही हैं जो JavaScript एडैप्टर चलाते हैं। जो बैकएंड आप स्वयं शुरू करते हैं या `DEVTOOLS_PORT` या `DEVTOOLS_BACKEND_CMD` के साथ जुड़ते हैं, वह कम से कम एडैप्टर के पिन किए गए संस्करण जितना नया होना चाहिए: पुराने के साथ रन एक चेतावनी लॉग करता है और DOM replay और navigation timings बंद करके जारी रहता है। यदि आप इसे स्वयं प्रबंधित करना पसंद करते हैं तो [बैकएंड को अलग से चलाना](/docs/devtools/dashboard#running-the-backend-on-its-own) देखें, या `DEVTOOLS_PORT` को उस बैकएंड की ओर इंगित करें जिसे आप पहले से चला रहे हैं, जिस स्थिति में किसी स्थानीय Node की आवश्यकता नहीं है।

### Assertions {#assertions-1}

पास और फ़ेल होने वाले `assert` स्टेटमेंट **expected** और **actual** वाली पंक्तियों के रूप में दिखाई देते हैं, और विफलताएँ Errors टैब तक पहुँचती हैं। Python का `assert` एक कॉल के बजाय एक स्टेटमेंट है, इसलिए Node एडैप्टर के `node:assert` पैचिंग के विपरीत यहाँ रैप करने के लिए कुछ नहीं है - परिणाम रनर से आता है।

एक assertion पंक्ति उस एलिमेंट का भी नाम देती है जिससे उसका मान पढ़ा गया था, इसलिए पंक्ति चुनने पर वह एलिमेंट बॉक्स में दिखता है: `assert heading.text == "Secure Area"` उस लोकेटर को रखता है जिससे `heading` मिला था, और `get_attribute`, `is_displayed` या किसी अन्य एलिमेंट रीड से आया मान भी ऐसा ही करता है। केवल उसी टेस्ट में पहले किया गया रीड गिना जाता है। स्वयं पेज से पढ़ा गया मान, जैसे `driver.title` या `driver.current_url`, किसी एलिमेंट का नाम नहीं देता, भले ही किसी एलिमेंट का टेक्स्ट समान हो।

**pytest के अंतर्गत**, मान assertion rewriter से आते हैं, इसलिए हर पंक्ति में वास्तविक operands होते हैं। *पास होने वाले* assertions कैप्चर करने के लिए pytest के `enable_assertion_pass_hook` की आवश्यकता होती है, जिसे प्लगइन स्वयं चालू करता है। एक चेतावनी: pytest प्रति मॉड्यूल, *उसे rewrite करते समय*, तय करता है कि वह हुक emit करना है या नहीं, इसलिए जिस मॉड्यूल का rewritten bytecode प्लगइन इंस्टॉल होने से पहले कैश हो गया था वह केवल विफलताएँ रिपोर्ट करता रहता है। एडैप्टर collection के समय एक बार यह बताता है और हटाने के लिए कैश का नाम देता है - जो हमेशा आपके टेस्ट के बगल वाला `__pycache__` **नहीं** होता, क्योंकि `sys.pycache_prefix` (macOS के सिस्टम Python पर डिफ़ॉल्ट रूप से सेट) हर rewritten मॉड्यूल को एक केंद्रीय ट्री में भेजता है।

**साधारण स्क्रिप्ट में** कोई rewriter नहीं होता, इसलिए परिणाम इंटरप्रेटर के line events से आते हैं और मान उस frame से पढ़े जाते हैं जो assert चलाने वाला है। केवल वे रीड रिज़ॉल्व होते हैं जो आपका कोड निष्पादित नहीं कर सकते: एक literal या एक local रिज़ॉल्व होता है, एक attribute या एक कॉल नहीं, क्योंकि `driver.current_url` को दूसरी बार evaluate करने से एक और WebDriver कमांड जारी होगी। जिस assertion का देखा गया मान इस तरह नहीं पढ़ा जा सका वह किसी एलिमेंट का नाम नहीं देता, क्योंकि केवल expected मान से अनुमान लगाने पर ऐसा एलिमेंट बॉक्स हो सकता था जिसने कभी वही टेक्स्ट पढ़ा हो।

</TabItem>
</Tabs>

## ट्रेस मोड {#trace-mode}

**दोनों भाषाओं** में headless कैप्चर पाथ - कोई DevTools UI विंडो नहीं खुलती, और रन एक `test-results/` फ़ोल्डर में एक पोर्टेबल ट्रेस आर्काइव लिखता है, WebdriverIO ट्रेस आर्टिफ़ैक्ट के समान संरचना के साथ। दोनों केवल इसमें भिन्न हैं कि आप आर्टिफ़ैक्ट को कितना ट्यून कर सकते हैं, और इसे कौन बनाता है।

ट्रेस-मोड रन पर `DEVTOOLS_CAPTURE_TIMING=1`, किसी भी भाषा में, हर प्रति-एक्शन कैप्चर का समय मापता है। ट्रेस लिखे जाने पर, रन stderr पर एक प्रति-probe तालिका प्रिंट करता है और कच्चे रिकॉर्ड को ट्रेस के बगल में `capture-timing-<pid>.ndjson` में जोड़ता है। यह केवल मापता है; देखें [कैप्चर लागत मापना](/docs/devtools/wdio/trace-mode#measuring-capture-cost)।

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

सेशन के अंत में एडैप्टर स्वयं `trace-<sessionId>.zip` (या एक डायरेक्टरी) लिखता है, रिज़ॉल्व की गई test / config डायरेक्टरी के बगल में `test-results/` में।

```js
DevTools.configure({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // वैकल्पिक; डिफ़ॉल्ट 'zip'
})
```

ट्रेस मोड में बैकएंड port-bind, UI विंडो, और `screencast` विकल्प सभी छोड़ दिए जाते हैं। पूर्ण फ़ीचर संदर्भ के लिए (आर्टिफ़ैक्ट सामग्री, viewer, मोबाइल टेस्टिंग, `zip` बनाम `ndjson-directory` कब चुनें), [Trace Mode पेज](/docs/devtools/wdio/trace-mode) देखें।

### प्रति-टेस्ट आर्टिफ़ैक्ट और retention {#per-test-artifacts-and-retention}

`traceGranularity: 'test'` पर हर टेस्ट को अपना आर्टिफ़ैक्ट फ़ोल्डर मिलता है, और `tracePolicy` तय करता है कि कौन-से रखे जाएँ (जैसे `retain-on-failure`)। उस मोड में आप प्रति-टेस्ट `screenshot` (PNG) और `video` (`.webm`) भी कैप्चर कर सकते हैं, और फ़्रेम-दर-फ़्रेम स्क्रबिंग के लिए ट्रेस में रिकॉर्ड की गई सघन `filmstrip` सक्षम कर सकते हैं। जब `allure-js-commons` रनर एडैप्टर सक्रिय होता है, तो प्रति-टेस्ट ट्रेस / स्क्रीनशॉट / वीडियो Allure रिपोर्ट से inline संलग्न होते हैं (और `emitArtifactsManifest` अपने-आप सक्षम होता है); अन्यथा वे `test-results/` में लिखे जाते हैं और मैनिफ़ेस्ट में रिकॉर्ड होते हैं।

```js
DevTools.configure({
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure',
  filmstrip: true,
  screenshot: 'only-on-failure',
  video: 'retain-on-failure'
})
```

</TabItem>
<TabItem value="python" label="Python">

सेट करने के लिए कोई options ऑब्जेक्ट नहीं है - pytest के अंतर्गत एक फ़्लैग, स्क्रिप्ट में एक keyword argument:

```bash
pytest --devtools-trace tests/        # --devtools निहित है
DEVTOOLS_TRACE=1 python3 login.py     # साधारण स्क्रिप्ट; devtools.enable(trace=True) के समान
```

```python title="login.py"
devtools.enable(trace=True)           # डैशबोर्ड खोलने के बजाय एक trace.zip लिखें
```

आर्काइव उस टेस्ट फ़ाइल के बगल में `test-results/` में आता है जहाँ से पहली कैप्चर की गई कमांड आई थी - वही डायरेक्टरी जिसमें स्क्रीनकास्ट वीडियो पहले से लिखे जाते हैं - जिसका नाम `trace-<sessionId>.zip` होता है, या जब आप [प्रति टेस्ट एक आर्काइव](#how-many-archives-and-which-ones-to-keep) माँगते हैं तो प्रत्येक टेस्ट के नाम पर। जब किसी भी कमांड में आपका कोई source location नहीं था, तो यह वर्तमान डायरेक्टरी के अंतर्गत `test-results/` पर वापस चला जाता है।

**कोई डैशबोर्ड विंडो नहीं खुलती।** आर्टिफ़ैक्ट ही आउटपुट है, और लाइव रन विंडो पर तब तक रुका रहता है जब तक आप उसे बंद न करें - एक विंडो फ़ाइल लिखने को एक इंटरैक्टिव सेशन में बदल देती। बैकएंड फिर भी शुरू होता है, क्योंकि यही आर्काइव *बनाता* है: ट्रेस transforms TypeScript हैं, इसलिए एक Python रन उनकी दूसरी प्रति भेजने के बजाय बैकएंड से उन्हें माँगता है। यही एक तरीका है जिसमें यह JavaScript एडैप्टर के बैकएंड-रहित ट्रेस मोड से भिन्न है, और यही कारण है कि [हर मोड में Node.js 22.23.4+, 24.22.1+ या 26.15.1+ आवश्यक है](#configuration-options)।

ट्रेस मोड पेज को (एक स्क्रीनशॉट, साथ ही पेज पर A11y ट्री) केवल उस कमांड के बाद कैप्चर करता है जो उसे बदल सकती है, जैसा JavaScript एडैप्टर करता है। एक read, wait या lookup (`find_element`, `.text`, `is_displayed()`, `is_enabled()`, `current_url`, `title`, `get_attribute`, ...) कोई स्क्रीनशॉट नहीं लेता, और उसकी पंक्ति उस अंतिम कमांड का कैप्चर दिखाती है जिसने स्क्रीनशॉट लिया था। जिस कमांड को एडैप्टर read के रूप में नहीं जानता वह कैप्चर होती है, इसलिए पेज को हिलाने वाली स्क्रिप्ट या `actions` chain कैप्चर होती है। ट्रेस में पंक्ति वाली हर टेस्ट की पहली कमांड read होने पर भी कैप्चर होती है, इसलिए reads से शुरू होने वाले टेस्ट का एक फ़्रेम होता है, और जब reads किसी टेस्ट के अंतिम कैप्चर के बाद आते हैं, तो टेस्ट का अंत एक और लेता है, जो उस कैप्चर पर stamp होकर उसे बदल देता है। नेटिव ऐप पर कैप्चर स्क्रीनशॉट और पेज source होता है।

बिना pushed स्क्रीनकास्ट के (नेटिव ऐप, Safari, Firefox) filmstrip इन स्क्रीनशॉट से बनती है, इसलिए जो कमांड कोई कैप्चर नहीं लेती वह भी केवल filmstrip के लिए एक ले सकती है, बिना पंक्ति स्क्रीनशॉट और बिना A11y ट्री के: `WebDriverWait` द्वारा जारी हर कमांड जो लौटती है (एक poll जो exception उठाता है, जैसे `NoSuchElementException`, कोई नहीं लेता), और कोई भी अन्य read जब अंतिम फ़्रेम के बाद 200 ms (JavaScript एडैप्टर का poll अंतराल) बीत चुके हों। टेस्ट के अंत का कैप्चर भी एक फ़्रेम है, इसलिए filmstrip वहीं समाप्त होती है जहाँ टेस्ट समाप्त हुआ।

ऊपर वर्णित कमांड पंक्तियों, स्क्रीनशॉट और सेलेक्टर, कंसोल और नेटवर्क के अलावा, आर्काइव में ये होते हैं:

| आर्काइव में | डिफ़ॉल्ट | Opt out |
|---|---|---|
| DOM time-travel - mutation stream जिसे प्लेयर स्टेप-दर-स्टेप रीप्ले करता है | चालू | - |
| सघन filmstrip - स्क्रीनकास्ट फ़्रेम, `.webm` के बजाय ट्रेस में ले जाए गए | चालू | `DEVTOOLS_FILMSTRIP=0` |
| A11y ट्री और एलिमेंट overlay - हर कैप्चर की गई कमांड के साथ पढ़ा जाता है, प्रत्येक पर दो अतिरिक्त round trips के साथ | चालू | `DEVTOOLS_A11Y=0` |

ट्रेस मोड कोई `.webm` एन्कोड नहीं करता, इसलिए इसे `ffmpeg` की आवश्यकता नहीं है - फ़्रेम *ही* filmstrip हैं।

**एक्सपोर्ट रन समाप्त होने पर अनुरोध किया जाता है, प्रक्रिया से बाहर निकलने पर नहीं** - pytest `sessionfinish` पर माँगता है और स्क्रिप्ट का `disable()` transport बंद करने से पहले एक्सपोर्ट करता है, इसलिए CI को आर्टिफ़ैक्ट मिलता है चाहे कोई विंडो कभी शामिल रही हो या नहीं।

### कितने आर्काइव, और कौन-से रखें {#how-many-archives-and-which-ones-to-keep}

दो सेटिंग्स यह तय करती हैं, और ट्रेस मोड के बाहर दोनों का कोई अर्थ नहीं है।

**Granularity** - रन कितने आर्काइव लिखता है:

| `--devtools-trace-granularity` | परिणाम |
|---|---|
| `session` (डिफ़ॉल्ट) | पूरे रन के लिए एक आर्काइव। |
| `test` | प्रति टेस्ट एक आर्काइव, प्रत्येक में केवल उस टेस्ट की अपनी कमांड, कंसोल, नेटवर्क, DOM mutations, a11y ट्री और स्क्रीनकास्ट फ़्रेम। |

यहाँ जानबूझकर कोई `spec` मान नहीं है। इस एडैप्टर का spec *ही* उसकी टेस्ट फ़ाइल है, इसलिए एक तीसरा नाम केवल चुपचाप ऊपर के दोनों में से एक का अर्थ दे सकता था।

**Policy** - उन आर्काइव में से कौन-से रखे जाते हैं:

| `--devtools-trace-policy` | परिणाम |
|---|---|
| `on` (डिफ़ॉल्ट) | सब कुछ रखें। |
| `retain-on-failure` | केवल विफल को रखें। |
| `retain-on-first-failure`, `on-first-retry`, `on-all-retries`, `retain-on-failure-and-retries` | स्वीकार किए जाते हैं, लेकिन आज वे **बिल्कुल `retain-on-failure` की तरह** व्यवहार करते हैं। |

अंतिम चार अभी retry-aware नहीं हैं, और इसे स्पष्ट रूप से कहना उचित है बजाय इसके कि आप इसे किसी ऐसे आर्काइव से जानें जिसकी आपने अपेक्षा की थी: यह एडैप्टर wire पर जो कुछ भी डालता है उसमें attempt number नहीं होता, इसलिए retry किया गया टेस्ट अपने पहले के परिणाम को overwrite कर देता है और retry-aware प्रश्न पूछा ही नहीं जा सकता। बैकएंड अन्यथा दिखावा करने के बजाय इस गिरावट को लॉग करता है। इनमें से किसी एक को तभी चुनें जब आप `retain-on-failure` को ऐसे नाम के तहत चाहते हों जिसका बाद में अधिक अर्थ होगा।

दोनों मिलकर:

| Granularity | Policy | आपको क्या मिलता है |
|---|---|---|
| `test` | `retain-on-failure` | केवल वे टेस्ट जो विफल हुए। |
| `session` | `retain-on-failure` | पूरे रन का आर्काइव, यदि उसमें कुछ भी विफल हुआ। |
| कोई भी | `on` | सब कुछ। |

`test` granularity पर रखा गया हर आर्काइव अपने टेस्ट के नाम पर होता है (`trace-<test>-<hash>.zip`, hash टेस्ट की nodeid से लिया जाता है ताकि समान शीर्षक वाले दो parametrised केस एक-दूसरे को overwrite न कर सकें)। जो रन कुछ नहीं रखता वह कुछ भी नहीं लिखता, और यही उद्देश्य है - आपके पास बचे आर्काइव वही हैं जो खोलने योग्य हैं, और अस्वीकृत एक्सपोर्ट नीति का काम करना है, विफलता नहीं।

इन्हें एक रन के लिए सेट करें:

```bash
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

या इन्हें कमिट करें, ताकि प्रोजेक्ट क्लोन करने वाला योगदानकर्ता बिना बताए उसी तरह कैप्चर करे:

```ini title="pytest.ini"
[pytest]
devtools_trace = true
devtools_trace_granularity = test
devtools_trace_policy = retain-on-failure
```

`pyproject.toml` में `[tool.pytest.ini_options]` वही कुंजियाँ स्वीकार करता है, और `pytest -o devtools_trace_policy=on tests/` फ़ाइल संपादित किए बिना एक रन के लिए उनमें से एक को ओवरराइड करता है। पूरी तरह टिप्पणी किया गया संस्करण - हर सेटिंग और हर एनवायरनमेंट वेरिएबल, साथ में यह कि प्रत्येक किसलिए है - रिपो में [`examples/selenium-py/pytest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py/pytest) पर है।

एक साधारण स्क्रिप्ट वही दोनों keyword arguments के रूप में देती है:

```python title="login.py"
devtools.enable(trace_granularity='test', trace_policy='retain-on-failure')
```

**इनमें से किसी एक का स्पष्ट रूप से नाम लेने से ट्रेस मोड चुना जाता है।** CLI फ़्लैग, ini विकल्प और `enable()` argument सभी इसे निहित करते हैं, क्योंकि लाइव मोड में policy या granularity का कोई अर्थ नहीं है और मोड के बिना उसका सम्मान करने से आपने जो माँगा वह चुपचाप छूट जाता। `DEVTOOLS_TRACE_POLICY` और `DEVTOOLS_TRACE_GRANULARITY` जानबूझकर ऐसा **नहीं** करते: एक्सपोर्ट किया गया वेरिएबल परिवेशी होता है और हो सकता है उसी शेल में किसी अन्य स्क्रिप्ट के लिए सेट किया गया हो, इसलिए उस आधार पर लाइव रन को ट्रेस मोड में बदलने से वह डैशबोर्ड छिन जाता जिसे किसी ने खोना नहीं चाहा - इन्हें `DEVTOOLS_TRACE=1` के साथ जोड़ें। जो रन किसी एक्सपोर्ट की गई ट्रेस सेटिंग को अनदेखा कर देता है वह एक चेतावनी लॉग करता है, बजाय इसके कि आप किसी ऐसे आर्काइव पर ध्यान दें जो कभी दिखाई नहीं दिया।

pytest के अंतर्गत, एक स्पष्ट `devtools_trace` मान अपने स्तर पर और उससे नीचे उस निहितार्थ से ऊपर होता है, इसलिए `pytest -o devtools_trace=false` ऐसे प्रोजेक्ट से लाइव रन प्राप्त करता है जिसकी ini फ़ाइल कोई policy या granularity कमिट करती है। कमांड लाइन (`--devtools-trace*` फ़्लैग और `-o`) एक स्तर है, ini फ़ाइल अगला, और नीचे की पहली लागू होने वाली पंक्ति निर्णय करती है:

| ट्रेस मोड किसके द्वारा तय होता है | परिणाम |
|---|---|
| `--devtools-trace` | चालू |
| `-o devtools_trace=<bool>` | वह मान |
| `--devtools-trace-policy` / `--devtools-trace-granularity`, या इनमें से किसी के लिए `-o` | चालू |
| ini फ़ाइल में `devtools_trace` | वह मान |
| ini फ़ाइल में कोई policy या granularity | चालू |
| `DEVTOOLS_TRACE` | जब ऊपर में से किसी ने निर्णय नहीं किया तो `enable()` द्वारा पढ़ा जाता है |

"ट्रेस बंद" के लिए कोई फ़्लैग नहीं है, इसलिए कमांड लाइन इसे `-o devtools_trace=false` से कहती है। ट्रेस मोड के बिना छोड़ी गई policy या granularity का कोई प्रभाव नहीं होता, यह अपने-आप कैप्चर चालू नहीं करती, और रन उसका नाम लेते हुए एक चेतावनी लॉग करता है।

</TabItem>
</Tabs>

### ट्रेस देखना {#viewing-the-trace}

किसी भी ट्रेस `.zip` को first-party प्लेयर में खोलें — वही DevTools UI एक समर्पित **player** मोड में:

```bash
npx show-trace path/to/trace.zip      # ऐसे प्रोजेक्ट में जो एडैप्टर इंस्टॉल करता है
npx show-trace test-results/          # प्रति-टेस्ट zips का फ़ोल्डर, टेस्ट के अनुसार सूचीबद्ध
pnpm show-trace path/to/trace.zip     # devtools monorepo से
```

`show-trace` bin `@wdio/selenium-devtools` के साथ आता है, इसलिए यह इसे इंस्टॉल करने वाले किसी भी प्रोजेक्ट में उपलब्ध है — कोई अतिरिक्त dependency नहीं। एक Python प्रोजेक्ट कोई JavaScript एडैप्टर इंस्टॉल नहीं करता, लेकिन वही प्लेयर उस बैकएंड के साथ आता है जिसे एडैप्टर पहले से आपके लिए प्राप्त करता है: `npx -p @wdio/devtools-backend show-trace path/to/trace.zip`।

क्योंकि Selenium एडैप्टर हर स्क्रीनशॉट के साथ पेज की **DOM mutation stream** और एक प्रति-कमांड एलिमेंट / accessibility स्नैपशॉट कैप्चर करता है, एक Selenium ट्रेस प्लेयर के पूरे फ़ीचर सेट को चलाता है — DOM time-travel, A11y टैब और pick-locator overlay, Copy-for-LLM के साथ Transcript टैब, Cucumber Feature → Scenario → Step nesting, और स्क्रब करने योग्य टाइमलाइन। एक Python ट्रेस में वही mutation stream और प्रति-एक्शन स्नैपशॉट होता है (वहाँ एलिमेंट / a11y read केवल ट्रेस मोड में होता है, और डिफ़ॉल्ट रूप से चालू); Gherkin nesting ही एकमात्र प्रविष्टि है जिसका कोई pytest समकक्ष नहीं है।

ट्रेस एक पोर्टेबल NDJSON schema का उपयोग करता है, इसलिए वही `.zip` (या डायरेक्टरी) अन्य संगत ट्रेस viewers में भी खुलती है। पूर्ण walkthrough के लिए **[Trace Player](/docs/devtools/trace-player)** पेज देखें।

कुछ भी इंस्टॉल किए बिना ट्रेस खोलने के लिए, या उसका लिंक साझा करने के लिए, [trace.webdriver.io](https://trace.webdriver.io) पर [hosted player](/docs/devtools/trace-player#hosted-player) का उपयोग करें: यह zip को आपके ब्राउज़र टैब में parse करता है और कुछ भी अपलोड नहीं करता, `?trace=<url>` के साथ किसी URL से zip खोलता है, और एक [लिंक](/docs/devtools/trace-player#links) यह बता सकता है कि किस एक्शन और टैब पर खुलना है।

## सार्वजनिक API {#public-api}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure(opts)             // रनटाइम विकल्प सेट करें (ऊपर देखें)
DevTools.startTest(name, meta?)      // एक नामित टेस्ट सीमा चिह्नित करें (केवल साधारण Node स्क्रिप्ट)
DevTools.endTest('passed'|'failed'|'skipped'|'pending')
```

Mocha / Jest / Cucumber के अंतर्गत प्लगइन रनर के लाइफ़साइकल को अपने-आप हुक करता है, इसलिए आपको `startTest` / `endTest` मैन्युअल रूप से कॉल करने की आवश्यकता नहीं है - इन्हें कॉल करने से डुप्लिकेट पंक्तियाँ बनेंगी।

</TabItem>
<TabItem value="python" label="Python">

```python
import selenium_devtools as devtools

devtools.enable()                     # कनेक्ट और instrument करें; idempotent
devtools.disable()                    # बंद करें; दो बार कॉल करना सुरक्षित
devtools.wait_for_dashboard_close()   # विंडो बंद होने तक रुकें
devtools.get_capturer()               # लाइव SessionCapturer, या None
devtools.dashboard_url()              # वह URL जिस पर डैशबोर्ड सर्व होता है
devtools.export_trace()               # ट्रेस आर्काइव अभी लिखें (केवल ट्रेस मोड)
```

`enable()` एक वैकल्पिक `host` और `port`, साथ ही keyword arguments लेता है:

```python
devtools.enable(trace=True)                            # एक trace.zip लिखें; कोई विंडो न खोलें
devtools.enable(trace=True, filmstrip=False)           # ... सघन filmstrip के बिना
devtools.enable(trace=True, a11y=False)                # ... प्रति-एक्शन एलिमेंट / a11y read के बिना
devtools.enable(trace_granularity='test')              # ... प्रति टेस्ट एक आर्काइव (trace=True निहित है)
devtools.enable(trace_policy='retain-on-failure')      # ... केवल विफल को रखें (trace=True निहित है)
```

`filmstrip` और `a11y` केवल ट्रेस मोड पर लागू होते हैं, और प्रत्येक का डिफ़ॉल्ट चालू है (`DEVTOOLS_FILMSTRIP` / `DEVTOOLS_A11Y` एनवायरनमेंट से वही सेट करते हैं)। `trace` `DEVTOOLS_TRACE` पर वापस जाता है। `trace_granularity` और `trace_policy` `DEVTOOLS_TRACE_GRANULARITY` / `DEVTOOLS_TRACE_POLICY` पर वापस जाते हैं, और इनमें से किसी को भी पास करने से अपने-आप ट्रेस मोड चालू हो जाता है - देखें [कितने आर्काइव, और कौन-से रखें](#how-many-archives-and-which-ones-to-keep)। स्वीकृत सेट से बाहर का मान चेतावनी देता है और बाद में गायब फ़ाइल के रूप में पता चलने के बजाय डिफ़ॉल्ट पर वापस चला जाता है।

pytest के अंतर्गत प्लगइन यह सब `--devtools` / `--devtools-trace` (या मेल खाने वाले ini विकल्प, या `DEVTOOLS_ENABLE=1`) से चलाता है, और टेस्ट सीमाएँ pytest के अपने hooks से आती हैं - कॉल करने के लिए कोई `startTest` / `endTest` समकक्ष नहीं है।

</TabItem>
</Tabs>

## उदाहरण {#examples}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

काम करने वाले उदाहरण रिपो की शीर्ष-स्तरीय `examples/` डायरेक्टरी में हैं। वर्कस्पेस को एक बार बिल्ड करें (`pnpm install && pnpm build`), फिर रिपो रूट से चलाएँ। `pnpm demo:selenium` डिफ़ॉल्ट (Cucumber) उदाहरण चलाता है; प्रति-रनर वेरिएंट ये हैं:

| डायरेक्टरी | रनर | कमांड |
|-----------|--------|---------|
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha | `pnpm --filter @wdio/selenium-devtools example:mocha` |
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha + allure-mocha | `pnpm --filter @wdio/selenium-devtools example:mocha:allure` |
| [`examples/selenium-js/jest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/jest) | Jest | `pnpm --filter @wdio/selenium-devtools example:jest` |
| [`examples/selenium-js/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/cucumber) | Cucumber | `pnpm demo:selenium` |
| [`examples/selenium-js/mobile/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mobile) | Appium पर Mocha | `pnpm demo:selenium:mobile` |

</TabItem>
<TabItem value="python" label="Python">

Python उदाहरण [`examples/selenium-py/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py) में हैं। एडैप्टर इंस्टॉल करें और वर्कस्पेस को एक बार बिल्ड करें (`pnpm install && pnpm build`, ताकि बैकएंड मौजूद हो), फिर रिपो रूट से चलाएँ। डेमो सीधे `python3` चलाते हैं, इसलिए एडैप्टर उसी इंटरप्रेटर में इंस्टॉल होना चाहिए: `python3 -m venv .venv && source .venv/bin/activate && pip install -e packages/selenium-devtools-py`।

| उदाहरण | यह क्या दिखाता है | कमांड |
|---|---|---|
| `scripts/web_form.py` | तीन-पंक्ति वाला साधारण-स्क्रिप्ट सेटअप | `pnpm demo:python` |
| `scripts/login.py` | एक लंबी स्क्रिप्ट: नेविगेशन, फ़ॉर्म भरना, assertions | `pnpm demo:python:login` |
| `mobile/android/`, `mobile/ios/` | Appium: Android Clock ऐप, या `DEVTOOLS_MOBILE_PLATFORM=ios` के साथ iOS Settings (पहले `pip install -r examples/selenium-py/requirements-mobile.txt`) | `pnpm demo:python:mobile` |
| `pytest/` | एक class और एक module-level टेस्ट के साथ pytest, साथ में एक `pytest.ini` जो `devtools = true` कमिट करती है और हर अन्य सेटिंग पर टिप्पणी करती है कि वह क्या करती है। यह लाइव चलता है; `DEVTOOLS_MODE=trace` इसे उदाहरण की अपनी `conftest.py` के माध्यम से प्रति विफल टेस्ट एक आर्काइव पर स्विच करता है (एडैप्टर स्वयं `DEVTOOLS_MODE` नहीं पढ़ता) | `pnpm demo:python:pytest` |

</TabItem>
</Tabs>

## फ़ीचर्स {#features}

Selenium एडैप्टर दोनों भाषाओं में WebdriverIO जैसा ही DevTools UI अनुभव प्रदान करता है। नीचे का हर फ़ीचर बिना किसी प्रति-फ़ीचर कॉन्फ़िग के अपने-आप कैप्चर होता है — JavaScript में मूल `DevTools.configure({})`, या Python में `pytest --devtools`। कंसोल और नेटवर्क Selenium के BiDi handlers के माध्यम से स्ट्रीम होते हैं, JavaScript में एक injected-collector फ़ॉलबैक के साथ। लिंक प्रत्येक फ़ीचर के पूर्ण संदर्भ पर जाते हैं।

- **[Interactive Test Rerunning & Visualization](/docs/devtools/wdio/interactive-test-rerunning)** - लाइव ब्राउज़र प्रीव्यू, प्रति-कमांड स्क्रीनशॉट, और एक-क्लिक टेस्ट/सुइट रीरन
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** - विफल टेस्ट का स्नैपशॉट लें, उसे फिर से चलाएँ, और दोनों रन का अगल-बगल अंतर देखें
- **[Multi-Framework Support](/docs/devtools/wdio/multi-framework-support)** - JavaScript में Mocha, Jest, Cucumber, या साधारण स्क्रिप्ट को अपने-आप पहचानता है; Python में pytest या साधारण स्क्रिप्ट
- **[Console Logs](/docs/devtools/wdio/console-logs)** - ब्राउज़र कंसोल आउटपुट कैप्चर और निरीक्षण करें
- **[Network Logs](/docs/devtools/wdio/network-logs)** - API कॉल और नेटवर्क गतिविधि की निगरानी करें
- **[Metadata](/docs/devtools/wdio/metadata)** - प्रति ब्राउज़र सेशन सेशन capabilities, एनवायरनमेंट, और timing
- **[TestLens](/docs/devtools/wdio/testlens)** - किसी भी कमांड से उस source लाइन पर जाएँ जिसने उसे ट्रिगर किया
- **[Session Screencast](/docs/devtools/wdio/screencast)** - ब्राउज़र सेशन की स्वचालित वीडियो रिकॉर्डिंग
- **Navigation timings** - हर नेविगेशन कमांड के बाद, load / DOM-ready / response timings, resource counts, cookies और document info उस कमांड पंक्ति से संलग्न होते हैं। पंक्ति का सारांश लोड समय को मिलीसेकंड में दो दशमलव तक दिखाता है, जैसे `246.40 ms`; पूर्ण-परिशुद्धता timings पंक्ति के performance data में रहती हैं
- **[Trace Mode](/docs/devtools/wdio/trace-mode)** - Headless कैप्चर जो एक पोर्टेबल `trace.zip` बनाता है (कोई UI विंडो नहीं), दोनों भाषाओं में, दोनों में प्रति-टेस्ट slicing और retention के साथ (JavaScript में `traceGranularity` / `tracePolicy`; Python में `--devtools-trace-granularity` / `--devtools-trace-policy`)। प्रति-टेस्ट `screenshot` / `video` और inline Allure attachment केवल JavaScript में रहते हैं; देखें [ट्रेस मोड](#trace-mode)

JavaScript में, स्क्रीनकास्ट ही एकमात्र फ़ीचर है जिसके अपने विकल्प हैं (देखें [कॉन्फ़िगरेशन विकल्प](#configuration-options)):

```js
DevTools.configure({ screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 } })
```

Python में रन का अपना आउटपुट भी Console टैब तक पहुँचता है: Python `logging` रिकॉर्ड (selenium के और एडैप्टर के) और टेस्ट का `print()` आउटपुट, जो tee किया जाता है ताकि आपका टर्मिनल उसे फिर भी दिखाए।

Python में स्क्रीनकास्ट को किसी कॉन्फ़िगरेशन की आवश्यकता नहीं है: Chrome CDP पर फ़्रेम स्ट्रीम करता है, अन्य ब्राउज़र हर कमांड के स्क्रीनशॉट पर वापस जाते हैं, और `.webm` एन्कोड करने के लिए `PATH` पर `ffmpeg` की आवश्यकता होती है। ट्रेस मोड में वही फ़्रेम `.webm` के बजाय आर्काइव की सघन filmstrip बन जाते हैं, इसलिए कुछ भी एन्कोड नहीं होता और `ffmpeg` की आवश्यकता नहीं है; बिना pushed stream के वह filmstrip कैप्चर की गई कमांड के स्क्रीनशॉट और अधिकतम हर 200 ms पर wait polls और reads से बनती है (देखें [ट्रेस मोड](#trace-mode))।

## यह कैसे काम करता है {#how-it-works}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

प्लगइन इम्पोर्ट के समय `selenium-webdriver` के `Builder`, `WebDriver`, और `WebElement` prototypes को पैच करता है:

- **`Builder.build()`** - निर्माण के बाद, ड्राइवर सेशन capturer के साथ रजिस्टर होता है और DevTools बैकएंड एक detached चाइल्ड प्रोसेस में शुरू होता है।
- **हर सार्वजनिक `WebDriver` / `WebElement` मेथड** - कमांड कैप्चर (args + result + screenshot + call source) के साथ रैप किया जाता है।
- **`WebDriver.quit()`** - एक awaited cleanup hook मूल quit चलने से पहले स्क्रीनकास्ट एन्कोडिंग, WebSocket बफ़र, और अंतिम metadata को flush करता है।

जब BiDi उपलब्ध होता है (Chrome ≥114), तो कंसोल लॉग, JavaScript exceptions, और नेटवर्क इवेंट सीधे Selenium BiDi handlers के माध्यम से स्ट्रीम होते हैं। अन्यथा प्लगइन एक injected browser-side collector स्क्रिप्ट पर वापस जाता है, इसलिए Safari या Appium सेशन भी पेज के अपने दो स्रोतों से हर रिक्वेस्ट सूचीबद्ध करता है। एक `fetch` / `XMLHttpRequest` कॉल collector के पैच से होकर जाती है और उसमें उसका method, headers, status और body होता है। हर अन्य लोड (document, scripts, styles, images, fonts) पेज के Resource Timing बफ़र से अपनी timing और size के साथ आता है, लेकिन बिना headers या body के, और Safari पर बिना status के; Network टैब हर ऐसी पंक्ति पर यह बताता है।

एक `driver.wait()` एक पंक्ति है जिसका नाम उस चीज़ पर है जिसकी उसने प्रतीक्षा की, और उसकी condition द्वारा जारी कमांड प्रति poll एक पंक्ति के बजाय उसके अंतर्गत nested होती हैं; देखें [Waits](/docs/devtools/wdio/trace-mode#waits)।

पेज-साइड collector BiDi (`script.addPreloadScript`) के माध्यम से document start पर रजिस्टर होता है, इसलिए हर पेज अपनी किसी भी स्क्रिप्ट के चलने से पहले स्वयं को instrument कर लेता है; BiDi के बिना यह हर नेविगेशन के बाद एक `<script>` इंजेक्ट करने पर वापस जाता है। यह पेज की **DOM mutation stream** और एक प्रति-कमांड एलिमेंट / accessibility स्नैपशॉट रिकॉर्ड करता है, इसलिए एक ट्रेस में हर स्टेप पर लाइव DOM को फिर से बनाने के लिए पर्याप्त जानकारी होती है (प्रति-नेविगेशन mapping) — यही प्लेयर के DOM time-travel और A11y टैब को शक्ति देता है, केवल-स्क्रीनशॉट रीप्ले के बजाय।

</TabItem>
<TabItem value="python" label="Python">

पैच करने के लिए कोई prototypes नहीं हैं, इसलिए Python एडैप्टर उस एक मेथड को रैप करता है जिससे हर कमांड गुज़रती है, साथ ही selenium के wait loop को:

- **`WebDriver.execute()`** - वह एकल chokepoint जिससे हर कमांड गुज़रती है। एलिमेंट मेथड भी इसी को सौंपते हैं (`self._parent.execute`), इसलिए `click`, `send_keys` और `text` एलिमेंट classes को छुए बिना उसी wrapper द्वारा कैप्चर होते हैं।
- **`WebDriverWait.until()` / `until_not()`** - wait एक client-side loop है जिसे `execute` केवल उसके polls के रूप में देखता है, इसलिए इसे भी पैच किया जाता है: यह एक पंक्ति बन जाता है जिसका नाम उस चीज़ पर है जिसकी उसने प्रतीक्षा की, उसकी condition द्वारा जारी कमांड उसके अंतर्गत nested होती हैं, और timed-out wait एक विफल पंक्ति होती है जिसमें `TimeoutException` होता है। देखें [Waits](/docs/devtools/wdio/trace-mode#waits)।
- **सेशन सेटअप** - पहली वास्तविक कमांड पर ड्राइवर रजिस्टर होता है, metadata भेजा जाता है, और BiDi, collector और स्क्रीनकास्ट तैयार किए जाते हैं।
- **`quit()`** - सेशन बंद होने से पहले intercept किया जाता है, ताकि ड्राइवर के मौजूद रहते ही स्क्रीनकास्ट एन्कोड हो और अंतिम फ़्रेम flush हों।

कंसोल, JavaScript exceptions और नेटवर्क selenium की BiDi layer (4.44+) पर स्ट्रीम होते हैं, जिसे एडैप्टर `newSession` रिक्वेस्ट में `webSocketUrl` capability इंजेक्ट करके आपके लिए सक्षम करता है। जहाँ ड्राइवर कोई BiDi प्रदान नहीं करता (Safari, और Appium द्वारा सर्व किया गया हर सेशन) वहाँ injected पेज collector इसके बजाय पेज के अपने दो स्रोतों से Network टैब भरता है। एक `fetch` / `XMLHttpRequest` कॉल उसके पैच से होकर जाती है और उसमें method, headers, status और body होता है। हर अन्य लोड document के Resource Timing बफ़र से अपनी timing और size के साथ आता है, लेकिन बिना headers या body के, और Safari पर बिना status के।

**DOM mutation stream** JavaScript वाले उसी browser-side collector से आती है, जो BiDi के माध्यम से document start पर रजिस्टर होता है ताकि पेज अपनी किसी भी स्क्रिप्ट के चलने से पहले स्वयं को instrument कर ले। BiDi अक्षम होने पर (`DEVTOOLS_BIDI=0`) collector इसके बजाय प्रति document एक `<script>` के साथ इंजेक्ट किया जाता है। Chrome पर स्क्रीनकास्ट ब्राउज़र द्वारा अपने स्वयं के CDP websocket पर push किया जाता है — सेशन के कमांड चैनल से अलग, जो एक वास्तविक फ़्रेम स्ट्रीम को सुरक्षित बनाता है जबकि Selenium सेशन thread-safe नहीं होता।

</TabItem>
</Tabs>

## मोबाइल (Appium) {#mobile-appium}

Appium सेशन दोनों भाषाओं में, लाइव और ट्रेस मोड में कैप्चर होते हैं। एक मोबाइल-ब्राउज़र सेशन डेस्कटॉप सेशन की तरह कैप्चर होता है; एक नेटिव ऐप को प्लेटफ़ॉर्म के XML ट्री से कमांड, स्क्रीनशॉट और एलिमेंट डेटा मिलता है, बिना DOM के: ट्रेस मोड में हर एक्शन की एलिमेंट सूची और accessibility ट्री ऐप के पेज source से बनाए जाते हैं, जो उसके स्क्रीनशॉट के साथ पढ़ा जाता है, और iOS पर यही कैप्चर की अधिकांश लागत है। Python एडैप्टर पेज source को डैशबोर्ड बैकएंड को भेजता है, जो ट्रेस लिखते समय उन्हें बनाता है। यह एडैप्टर स्टार्टअप capabilities से निर्णय लेता है, इसलिए एक hybrid ऐप का webview भाग ऐसे कैप्चर होता है जैसे वह अभी भी नेटिव हो (केवल WebdriverIO service context switches का अनुसरण करती है)।

इसे devtools रिपो के बिल्ड किए गए checkout के रूट से `pnpm demo:selenium:mobile` (JavaScript) या `pnpm demo:python:mobile` (Python) के साथ आज़माएँ (सेटअप स्टेप्स [उदाहरण चलाना](/docs/devtools/mobile#running-an-example) में)। `DEVTOOLS_MOBILE_PLATFORM=ios` iOS spec चलाता है, और `DEVTOOLS_MOBILE=web` डिवाइस का अपना ब्राउज़र चलाता है। पूर्वापेक्षाएँ [`examples/MOBILE.md`](https://github.com/webdriverio/devtools/blob/main/examples/MOBILE.md) में हैं; पूर्ण मोबाइल संदर्भ के लिए [Mobile Testing पेज](/docs/devtools/mobile) देखें। एक नेटिव ऐप का नेटवर्क तब कैप्चर होता है जब सेशन `appium:intercept: true` सेट करता है और Appium appium-interceptor प्लगइन चलाता है; देखें [Native app network](/docs/devtools/mobile#native-app-network)।

## सीमाएँ {#limitations}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| सीमा | विवरण |
|-----------|--------|
| Cucumber leaf-step रीरन | Cucumber का `--name` फ़िल्टर scenarios को लक्षित करता है, अलग-अलग Gherkin steps को नहीं। Cucumber के अंतर्गत डैशबोर्ड का प्रति-स्टेप रीरन अक्षम है। |
| Headless मोड चेतावनी | `headless: true` `--headless=old` इंजेक्ट करता है; `--headless=new` स्क्रीनकास्ट में पूरी तरह काले CDP फ़्रेम बनाता है। |
| प्रारंभिक viewport | डैशबोर्ड का स्नैपशॉट iframe तब तक 1280×800 पर रहता है जब तक पहला नेविगेशन पूरा नहीं होता और browser-side collector वास्तविक viewport रिपोर्ट नहीं करता। |
| समानांतर workers | Jest/Vitest worker प्रक्रियाएँ प्रत्येक प्लगइन लोड करती हैं और एक अलग रन के रूप में रिपोर्ट करती हैं, इसलिए डैशबोर्ड केवल नवीनतम worker की स्थिति रखता है। एकल डैशबोर्ड रन के लिए क्रमिक रूप से चलाएँ (`--runInBand`)। |
| लाइव मोड में Safari | Safari synthesized input केवल अपनी सबसे आगे वाली विंडो को देता है और फिर भी सफलता रिपोर्ट करता है, इसलिए जब कोई दूसरी विंडो आगे हो तब जारी किया गया input कहीं नहीं पहुँचता। Safari पर प्लगइन डैशबोर्ड को ब्राउज़र के पीछे खोलता है और हर एलिमेंट click, key input, clear या submit से पहले सेशन की अपनी विंडो को आगे लाता है। ट्रेस मोड कोई विंडो नहीं खोलता और प्रभावित नहीं होता। |

</TabItem>
<TabItem value="python" label="Python">

| सीमा | विवरण |
|-----------|--------|
| कोई प्रति-टेस्ट screenshot, video या Allure attach नहीं | प्रति-टेस्ट **ट्रेस आर्काइव** समर्थित हैं (`--devtools-trace-granularity test`), लेकिन JavaScript एडैप्टर के प्रति-टेस्ट `screenshot` और `video` विकल्पों और उसके inline `allure-js-commons` attachment का कोई Python समकक्ष नहीं है - आर्काइव ही आर्टिफ़ैक्ट हैं। |
| Retry-aware retention में गिरावट | `retain-on-first-failure`, `on-first-retry`, `on-all-retries` और `retain-on-failure-and-retries` स्वीकार किए जाते हैं लेकिन बिल्कुल `retain-on-failure` की तरह व्यवहार करते हैं: wire पर किसी चीज़ में attempt number नहीं होता, इसलिए retry किया गया टेस्ट अपने पहले के परिणाम को overwrite कर देता है। बैकएंड इस गिरावट को लॉग करता है। |
| हर मोड में Node आवश्यक है | बैकएंड एक Node एप्लिकेशन है - यह पेज collector सर्व करता है, इवेंट स्ट्रीम ले जाता है, और ट्रेस आर्काइव बनाता है - इसलिए Node.js 22.23.4+, 24.22.1+ या 26.15.1+ ट्रेस मोड में भी मौजूद होना चाहिए, जहाँ कोई विंडो नहीं खुलती। एडैप्टर इसे आपके लिए ढूँढता या लॉन्च करता है। |
| ब्राउज़र विकल्प आपके हैं | कोई `headless` विकल्प नहीं है; Chrome को selenium के अपने `Options` ऑब्जेक्ट के माध्यम से वैसे ही कॉन्फ़िगर करें जैसे आप सामान्यतः करते हैं। |
| लाइव-मोड वीडियो के लिए ffmpeg आवश्यक | `PATH` पर `ffmpeg` के बिना `.webm` एन्कोड त्रुटि के बजाय एक चेतावनी के साथ छोड़ दिया जाता है। ट्रेस मोड कुछ भी एन्कोड नहीं करता - उसके फ़्रेम filmstrip में जाते हैं - इसलिए इसे कभी ffmpeg की आवश्यकता नहीं होती। |

</TabItem>
</Tabs>