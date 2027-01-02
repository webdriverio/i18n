---
id: debug-selenium-tests
title: Selenium சோதனைகளை பிழைத்திருத்துதல்
description: "JavaScript அல்லது pytest உடன் Python-இல் உள்ள Selenium WebDriver சோதனைகளை, ஒவ்வொரு கட்டளையின் பக்கம், screenshot, network கோரிக்கைகள் மற்றும் console வெளியீட்டை மீண்டும் இயக்கிப் பார்த்து, உங்கள் கணினியிலும் CI-யிலும் பிழைத்திருத்துங்கள்."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

தோல்வியடையும் ஒரு Selenium சோதனை உங்களுக்கு `NoSuchElementException` அல்லது நேரம் கடந்த wait போன்ற ஒரு stack trace-ஐத் தருகிறது, ஆனால் அந்தத் தருணத்தில் பக்கம் எப்படித் தோன்றியது, எந்தக் கோரிக்கை தோல்வியடைந்தது அல்லது browser console என்ன சொன்னது என்பதைத் தருவதில்லை. [WebdriverIO DevTools](/docs/devtools) ஒரு Selenium சோதனையின் ஒவ்வொரு WebDriver கட்டளைக்கும் அவை அனைத்தையும் பதிவு செய்கிறது, JavaScript (Mocha, Jest, Cucumber அல்லது சாதாரண script) மற்றும் Python (pytest அல்லது சாதாரண script) இரண்டிலும். தோல்வியடையும் சோதனையைக் கவனிக்கவும், ஒவ்வொரு படியையும் ஆய்வு செய்யவும், அதை உங்கள் கணினியில் மீண்டும் இயக்கவும் **live mode**-ஐப் பயன்படுத்துங்கள்; CI-யில் ஒவ்வொரு தோல்விக்கும் மீண்டும் இயக்கக்கூடிய ஒரு கோப்பை வைத்திருக்க **trace mode**-ஐப் பயன்படுத்துங்கள். உங்கள் சோதனைகளை மீண்டும் எழுதவோ WebdriverIO-க்கு மாறவோ தேவையில்லை.

## pytest உடன் Python-இல் தோல்வியடையும் Selenium சோதனையைப் பிழைத்திருத்துதல் {#debug-a-failing-selenium-test-in-python-with-pytest}

Python பயனர்கள் npm package ஆன `@wdio/selenium-devtools`-ஐ அல்ல, PyPI-இலிருந்து `selenium-devtools-py`-ஐ நிறுவுகிறார்கள். முழுச் சுழற்சியும் மூன்று கட்டளைகள் மட்டுமே, உங்கள் சோதனைக் கோப்புகள் அப்படியே இருக்கும்:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
pytest --devtools tests/test_login.py
```

சோதனைகள் இயங்கும்போது `--devtools` dashboard-ஐத் திறக்கிறது. CI-யில், தோல்வியடைந்த ஒவ்வொரு சோதனையின் மீண்டும் இயக்கக்கூடிய trace-ஐ வைத்திருக்க, அதற்குப் பதிலாக `--devtools-trace-granularity test --devtools-trace-policy retain-on-failure` சேர்க்கவும். ஒவ்வொரு படியின் விவரங்களுக்கும் கீழே உள்ள tabs-இல் **Python**-ஐத் தேர்ந்தெடுங்கள்.

## DevTools-ஐ அமைத்தல் {#set-up-devtools}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

adapter-ஐ நிறுவவும்:

```sh
npm install @wdio/selenium-devtools --save-dev
```

உங்கள் சோதனைக் கோப்பின் மேலே அதை import செய்யவும். Mocha, Jest மற்றும் Cucumber-இல் அந்த ஒரு வரியே முழு அமைப்பும் ஆகும்; adapter தானாகவே runner-ஐயும் அதன் சோதனைகளையும் கண்டறிகிறது.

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

adapter-க்கு Node.js 22.23.4+, 24.22.1+ அல்லது 26.15.1+ மற்றும் `selenium-webdriver` 4.8 அல்லது அதற்குப் பிந்தைய பதிப்பு தேவை. Jest, Cucumber மற்றும் சாதாரண script அமைப்புகள் [Selenium DevTools](/docs/devtools/selenium#setup) பக்கத்தில் உள்ளன.

</TabItem>
<TabItem value="python" label="Python">

adapter-ஐ நிறுவவும், பின்னர் dashboard backend-ஐ ஒருமுறை நிறுவவும்:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
```

pytest-இல் உங்கள் சோதனைக் கோப்புகளில் எதையும் சேர்க்கத் தேவையில்லை. இது ஒரு சாதாரண Selenium சோதனை:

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

adapter-க்கு Python 3.10+, `selenium>=4.44`, மற்றும் `PATH`-இல் Node.js 22.23.4+, 24.22.1+ அல்லது 26.15.1+ தேவை, ஏனெனில் dashboard backend ஒரு Node application ஆகும். சாதாரண script அமைப்பு [Selenium DevTools](/docs/devtools/selenium#setup) பக்கத்தில் உள்ளது.

</TabItem>
</Tabs>

## உங்கள் கணினியில் தோல்வியடையும் சோதனையைப் பிழைத்திருத்துதல் {#debug-a-failing-test-on-your-machine}

தோல்வியடையும் சோதனையை இயக்கவும்:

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

DevTools dashboard ஒரு புதிய browser சாளரத்தில் திறந்து, சோதனை இயங்கும்போது நிரம்புகிறது. இயக்கம் முடிந்ததும்:

1. sidebar-இல் தோல்வியடைந்த சோதனையைத் தேர்ந்தெடுக்கவும். **Actions** பட்டியல் அதன் WebDriver கட்டளைகளை அவை இயங்கிய வரிசையில் காட்டுகிறது, தோல்வியடைந்தது குறிக்கப்பட்டிருக்கும்.
2. ஒரு கட்டளையைத் தேர்ந்தெடுக்கவும். அந்தக் கட்டளைக்குப் பிறகு பக்கம் எப்படி இருந்ததோ அதை browser pane காட்டுகிறது, எனவே நீங்கள் காத்திருந்த element அங்கே இருந்ததா, மறைக்கப்பட்டிருந்ததா அல்லது மூடப்பட்டிருந்ததா என்பதைப் பார்க்கலாம்.
3. காரணத்தைக் கண்டறிய கீழே உள்ள tabs-ஐப் பயன்படுத்துங்கள்:

| நீங்கள் அறிய விரும்புவது | பார்க்க வேண்டியது |
| --- | --- |
| பிழையும் அதை எழுப்பிய வரியும் | **Errors**, பின்னர் சோதனைக் குறியீட்டைப் பார்க்க **Source** |
| தேர்ந்தெடுக்கப்பட்ட கட்டளை எந்த மதிப்புகளுடன் அழைக்கப்பட்டது, அது என்ன திருப்பியது | **Log** |
| ஒரு API அழைப்பு தோல்வியடைந்ததா அல்லது எதிர்பாராத ஒன்றைத் திருப்பியதா | **Network**, பின்னர் அதன் headers, status மற்றும் timing-க்கு ஒரு கோரிக்கையைத் தேர்ந்தெடுக்கவும் |
| app ஒரு பிழையைப் பதிவு செய்ததா அல்லது exception-ஐ எறிந்ததா | **Console** |

4. சோதனையையோ app-ஐயோ சரிசெய்து, பின்னர் அந்தச் சோதனையை மட்டும் மீண்டும் இயக்க அதன் வரிசையில் உள்ள ▶-ஐக் கிளிக் செய்யவும். மீண்டும் இயக்குவது ஒரு புதிய process-ஐத் தொடங்குவதால், அது நீங்கள் திருத்திய குறியீட்டை இயக்கி, அதே சாளரத்தில் முடிவுகளைத் தெரிவிக்கிறது.

JavaScript-இல் `node:assert`-இலிருந்தும் pytest-இல் சாதாரண `assert`-இலிருந்தும் வரும் assertions, எதிர்பார்த்த மற்றும் உண்மையான மதிப்புகளுடன் தனித்தனி வரிசைகளாகத் தோன்றும், எனவே தவறான மதிப்பு அதைப் படித்த கட்டளைகளுக்கு அருகில் பட்டியலில் தெரியும்.

## உள்ளூரில் வெற்றிபெற்று CI-யில் தோல்வியடையும் சோதனையைப் பிழைத்திருத்துதல் {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI-யில் dashboard-ஐத் திறக்கத் திரை இல்லை, எனவே அதற்குப் பதிலாக ஒரு trace-ஐப் பதிவு செய்து, தோல்வியடைந்த சோதனைகளை மட்டும் வைத்திருங்கள்.

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

உங்கள் சோதனைக் கோப்புகள் import செய்யும் ஒரு module-இல் adapter-ஐ ஒருமுறை கட்டமைத்து, CI-யில் மட்டும் trace mode-க்கு மாறுங்கள்:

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

ஒவ்வொரு சோதனைக் கோப்பிலும், `@wdio/selenium-devtools`-க்குப் பதிலாக அந்த module-ஐ import செய்யவும்:

```js title="test/login.test.js"
import './devtools.js'
import { Builder, By, until } from 'selenium-webdriver'
// ... the rest of the test as above
```

எத்தனை சோதனைக் கோப்புகள் அதை import செய்தாலும் அந்த module ஒருமுறை மட்டுமே இயங்கும், மேலும் முதல் driver உருவாக்கப்படுவதற்கு முன்பே இயங்கும், அப்போதுதான் adapter அதன் options-ஐப் படிக்கிறது.

</TabItem>
<TabItem value="python" label="Python">

CI கட்டளை வரியில் trace options-ஐ அனுப்பவும். ஒரு granularity அல்லது policy-ஐக் குறிப்பிடுவதே trace mode-ஐ இயக்கிவிடும்:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

</TabItem>
</Tabs>

Traces சோதனைக் கோப்புகளுக்கு அருகில் உள்ள `test-results/` கோப்புறையில் எழுதப்படுகின்றன. வெற்றிபெறும் சோதனை எதையும் எழுதாது, எனவே பச்சை (வெற்றிகரமான) இயக்கம் பதிவேற்ற எதையும் விட்டுச்செல்லாது. அந்தக் கோப்புறைகளை ஒரு build artifact-ஆகப் பதிவேற்றவும். GitHub Actions-இல்:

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

traces-ஐத் திறக்க, artifact-ஐப் பதிவிறக்கி, unzip செய்து, இதை இயக்கவும்:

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

[trace player](/docs/devtools/trace-player) ஒவ்வொரு சோதனையையும் அதன் முடிவுடன், தோல்விகளை முதலில் வைத்துப் பட்டியலிடுகிறது. இதில் dashboard-இல் உள்ள அதே tabs உள்ளன, கூடுதலாக DOM time-travel, சோதனை தொட்ட எந்த element-க்கும் வேலை செய்யும் locator-ஐ நகலெடுக்கும் **A11y** tab மற்றும் element overlay, மற்றும் இயக்கத்தின் scrub செய்யக்கூடிய filmstrip ஆகியவையும் உள்ளன. எதையும் நிறுவாமல் ஒரு trace-ஐத் திறக்க, கோப்புறையை [trace.webdriver.io](https://trace.webdriver.io)-இல் இழுத்துப் போடுங்கள்; கோப்பு உங்கள் browser tab-இலேயே படிக்கப்படுகிறது, எங்கும் பதிவேற்றப்படுவதில்லை.

இயல்பாக, traces password புலங்களையும் `Authorization`, `Cookie` மற்றும் `Set-Cookie` headers-ஐயும் மறைக்கின்றன. ஒரு trace-ஐப் பகிர்வதற்கு முன், API tokens போன்ற பிற மதிப்புகளுக்கு [secrets](/docs/devtools/dashboard#secret-redaction)-ஐச் சேர்க்கவும்: JavaScript-இல் `secrets` option, pytest-இல் `--devtools-secret-env <NAME>`.

## நிலையற்ற (flaky) சோதனையைப் பிழைத்திருத்துதல் {#debug-a-flaky-test}

flaky சோதனை ஒரு இயக்கத்தில் தோல்வியடைந்து அடுத்ததில் வெற்றிபெறும். இரண்டு logs-ஐ அருகருகே வைத்துப் படிப்பதற்குப் பதிலாக இரண்டு இயக்கங்களையும் ஒப்பிடுங்கள்.

உங்கள் கணினியில், தோல்வியடைந்த சோதனையின் வரிசையின் மீது hover செய்து, ▶-க்கு அருகில் உள்ள bug-and-play icon-ஐக் கிளிக் செய்யவும். [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) தோல்வியடைந்த இயக்கத்தை வைத்துக்கொண்டு, சோதனையை மீண்டும் இயக்கி, இரண்டு இயக்கங்களையும் அவற்றின் console மற்றும் network உட்பட கட்டளைக்குக் கட்டளை சீரமைத்து **Compare** tab-ஐத் திறக்கிறது. அவை வேறுபடும் முதல் கட்டளை முன்னிலைப்படுத்தப்படும். இது JavaScript மற்றும் Python இரண்டிற்கும் வேலை செய்கிறது.

CI-யில், தோல்வியடைந்த சோதனைகளை மீண்டும் முயற்சித்து, மறுமுயற்சி தேவைப்பட்ட ஒவ்வொரு சோதனையின் trace-ஐயும் வைத்திருங்கள்:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

முந்தைய பகுதியில் உள்ள `test/devtools.js`-இல் policy-ஐ மாற்றவும்:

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

பின்னர் retries உடன் Mocha-வை இயக்கவும்:

```sh
npx mocha --retries 1 --timeout 60000 test/
```

ஒவ்வொரு முயற்சியும் தனக்கென ஒரு கோப்புறையை எழுதுகிறது, மறுமுயற்சிக்கு `-retry1` பின்னொட்டுடன், எனவே தோல்வியடைந்த முயற்சியை வெற்றிபெற்றதன் அருகில் திறக்கலாம். Retry-aware retention Mocha உடன் சரிபார்க்கப்பட்டுள்ளது; பிற policies [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy)-இன் கீழ் பட்டியலிடப்பட்டுள்ளன.

</TabItem>
<TabItem value="python" label="Python">

Python adapter தான் ஒரு சோதனையின் எந்த முயற்சியைப் பதிவு செய்கிறது என்பதை அறியாது, எனவே retry-aware policies `retain-on-failure` போலவே நடந்துகொள்கின்றன: தோல்வியடைந்து பின்னர் மறுமுயற்சியில் வெற்றிபெற்ற சோதனை வைக்கப்படாது. CI-யில் ஒரு flake-ஐப் பிடிக்க, நீங்கள் அதைத் தேடும் இயக்கங்களில் ஒவ்வொரு சோதனையின் trace-ஐயும் வைத்திருங்கள்:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy on tests/
```

</TabItem>
</Tabs>

## ஒரு தோல்வியை coding agent-இடம் ஒப்படைத்தல் {#hand-a-failure-to-a-coding-agent}

ஒவ்வொரு trace-இலும் `transcript.md` உள்ளது, இது சோதனையின் கட்டளைகளை அவற்றின் selectors, மதிப்புகள் மற்றும் பிழைகளுடன் கொண்ட ஒரு Markdown சுருக்கம். உங்கள் agent-ஐத் தோல்வியடைந்த சோதனையின் trace-க்குச் சுட்டிக்காட்டி, முதலில் `transcript.md`-ஐப் படிக்கச் சொல்லுங்கள், அல்லது transcript-ஐயும் தோல்வியடையும் பிழைகளையும் ஒரு chat-இல் ஒட்ட player-இன் **Transcript** tab-இல் உள்ள **Copy**-ஐக் கிளிக் செய்யவும்.

## சிக்கல் தீர்த்தல் {#troubleshooting}

**`Chrome binary not found. Open manually: <url>`** (JavaScript). dashboard சாளரத்தைத் திறக்க adapter-ஆல் Chrome-ஐக் கண்டறிய முடியவில்லை. இயக்கம் தொடர்கிறது; அச்சிடப்பட்ட URL-ஐ எந்த browser-இலும் திறக்கவும்.

**CI-யில் dashboard சாளரம் திறக்க முயல்கிறது.** மேலே காட்டியபடி CI-யில் trace mode-ஐப் பயன்படுத்துங்கள். சாளரம் இல்லாமல் live mode-ஐ வைத்திருக்க, `DevTools.configure()`-இல் `openUi: false` (JavaScript) அல்லது `DEVTOOLS_OPEN=0` (Python) அமைக்கவும்.

**Python இயக்கம் எதையும் பதிவு செய்யவில்லை.** பதிவு செய்தல் விருப்பத்தின் பேரில் மட்டுமே நடக்கும்: `--devtools` அல்லது `--devtools-trace`-ஐ அனுப்பவும், அல்லது உங்கள் pytest கட்டமைப்பில் `devtools = true` அமைக்கவும். trace mode-இலும் backend தேவைப்படுவதால் Node.js `PATH`-இல் உள்ளதா எனச் சரிபார்க்கவும், மேலும் backend நிறுவப்பட்டுள்ளதா என்பதைப் பார்க்க `selenium-devtools backend-path`-ஐ இயக்கவும்.

**ஒரு சோதனைக்கு இரண்டு வரிசைகள் தோன்றுகின்றன.** `DevTools.startTest()` மற்றும் `DevTools.endTest()` சாதாரண scripts-க்கு மட்டுமே. Mocha, Jest அல்லது Cucumber-இல் ஒவ்வொரு சோதனையும் எங்கே தொடங்கி எங்கே முடிகிறது என்பது adapter-க்கு ஏற்கனவே தெரியும்; அந்த அழைப்புகளை நீக்கவும்.

## அடுத்த படிகள் {#next-steps}

- [Selenium DevTools](/docs/devtools/selenium): JavaScript மற்றும் Python-க்கான ஒவ்வொரு option-உம், Jest, Cucumber மற்றும் சாதாரண script அமைப்புகளும்.
- [Trace Mode](/docs/devtools/wdio/trace-mode): ஒரு trace-இல் என்ன உள்ளது, granularity மற்றும் retention எப்படி வேலை செய்கின்றன.
- [Trace Player](/docs/devtools/trace-player): player-இன் tabs, keyboard shortcuts மற்றும் பகிரக்கூடிய links.
- [Mobile Testing](/docs/devtools/mobile): Android மற்றும் iOS-இல் Appium சோதனைகளைப் பிழைத்திருத்துங்கள்.
- [Allure Integration](/docs/devtools/allure): traces-ஐ ஒரு Allure அறிக்கையுடன் இணைக்கவும்.