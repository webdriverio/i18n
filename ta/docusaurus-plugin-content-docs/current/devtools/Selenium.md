---
id: selenium
title: Selenium DevTools
description: "எந்த test runner-உடனும் JavaScript அல்லது Python-இல் எழுதப்பட்ட Selenium WebDriver சோதனைகளில் DevTools பிழைத்திருத்த UI-ஐச் சேர்த்து, trace mode-ஐ இயக்குங்கள்."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

[WebdriverIO DevTools](https://github.com/webdriverio/devtools)-க்கான Selenium WebDriver adapter இது. **JavaScript** அல்லது **Python**-இல் எழுதப்பட்ட Selenium சோதனைகளை எந்த test runner-உடனும் பிழைத்திருத்த இது உதவுகிறது. இது ஒரு நேரலை dashboard-ஐயும், மீண்டும் இயக்கிப் பார்க்கக்கூடிய trace கோப்புகளையும் தருகிறது. அவற்றில் ஒவ்வொரு படிக்குமான screenshot, பக்கம், network requests மற்றும் console ஆகியவை இருக்கும்.

JavaScript, **Mocha**, **Jest**, **Cucumber** அல்லது ஒரு சாதாரண script உடன் வேலை செய்யும். Plugin எந்த runner என்பதைத் தானாகக் கண்டறிந்து, அதற்கேற்பச் சோதனை எல்லைகளை இணைக்கிறது. Python, **pytest** அல்லது ஒரு சாதாரண script உடன் வேலை செய்யும். pytest-இன் கீழ் உங்கள் சோதனைக் கோப்புகளில் எந்த மாற்றமும் தேவையில்லை.

ஒரு சோதனை உங்கள் கணினியில் தோல்வியடைந்தாலும் சரி, CI-இல் மட்டும் தோல்வியடைந்தாலும் சரி, அதற்கான காரணத்தைக் கண்டறிய [Selenium சோதனைகளைப் பிழைத்திருத்துதல்](/docs/devtools/debug-selenium-tests) வழிகாட்டியைப் பின்பற்றுங்கள். ஒவ்வொரு அமைப்பு முறைக்கும் ஒவ்வொரு விருப்பத்தேர்வுக்குமான குறிப்புப் பக்கம் இதுவே.

கீழே உள்ள tabs-இல் உங்கள் மொழியைத் தேர்ந்தெடுங்கள். அந்தத் தேர்வு பக்கம் முழுவதும் தொடரும்.

## நிறுவுதல் {#installation}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```bash
npm install @wdio/selenium-devtools
```

Node.js 22.23.4+, 24.22.1+ அல்லது 26.15.1+ மற்றும் `selenium-webdriver` 4.8 அல்லது அதற்குப் பிந்தைய பதிப்பு தேவை. Screencast `.webm`-ஐ encode செய்ய `PATH`-இல் `ffmpeg` இருக்க வேண்டும்.

</TabItem>
<TabItem value="python" label="Python">

```bash
pip install selenium-devtools-py
```

**Python 3.10+ மற்றும் `selenium>=4.44` தேவை.** இவை இரண்டும் package metadata-வில் அறிவிக்கப்பட்டுள்ளன. எனவே runtime-இல் காலியான Network tab-ஐப் பார்த்து நீங்களே கண்டுபிடிக்க வேண்டிய நிலை வராது; pip-யே இவற்றைக் கட்டாயப்படுத்துகிறது. Selenium 4.44-இல் மீண்டும் உருவாக்கிய பொது BiDi event API வழியாக network capture subscribe செய்கிறது. அது மாற்றிய தனிப்பட்ட இணைப்பு அதே வெளியீட்டில் நீக்கப்பட்டது. Python-க்கான குறைந்தபட்சப் பதிப்பு 4.44 ஆக இருப்பதற்கு இதுவே காரணம்.

பிறகு backend-ஐ ஒருமுறை நிறுவுங்கள்:

```bash
selenium-devtools install-backend
```

pip இதை உங்களுக்காகச் செய்ய முடியாது. ஏனெனில் wheel-க்கு install hook இல்லை, backend-ஓ ஒரு Node package. இந்தப் படியைத் தவிர்த்தாலும் runs வேலை செய்யும்: முதல் பயன்பாட்டின்போது `npx` மூலம் `@wdio/devtools-backend`-ஐப் பெறும் மாற்று வழிக்கு அவை மாறிவிடும். ஆனால் அந்த மாற்று வழி ஒவ்வொரு run-இலும் registry-க்கு ஒரு round trip எடுக்கும். ஒரு proxy அந்த package-ஐ மறுத்தால், session-இன் நடுவிலேயே தோல்வியடையும். Backend நிறுவப்பட்டுள்ளதா என்பதை `selenium-devtools backend-path` சொல்லும். பழுதடைந்த backend-ஐ `install-backend --force` மீண்டும் நிறுவும், `uninstall-backend` அதை நீக்கும். நிறுவல் `$XDG_CACHE_HOME` (இயல்புநிலை `~/.cache`)-இன் கீழ் நடக்கும்.

உங்கள் Chrome-உடன் பொருந்தாத `chromedriver` ஒன்று `PATH`-இல் இருந்தால், ஒவ்வொரு Selenium run-உம் பழுதடையும். `PATH`-இல் எதுவும் இல்லையெனில், பொருந்தும் ஒன்றை Selenium Manager தானாகத் தீர்மானிக்கும்.

</TabItem>
</Tabs>

## அமைப்பு {#setup}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

குறைந்தபட்சம் தேவைப்படுவது, உங்கள் சோதனைக் கோப்பில் `import '@wdio/selenium-devtools'` என்ற ஒரு import மட்டுமே. Mocha, Jest மற்றும் Cucumber-இன் கீழ் வேறு எதுவும் தேவையில்லை. `DevTools.configure(...)` விருப்பத்தேர்வு மட்டுமே; அது இயல்புநிலைகளை மட்டுமே மாற்றும்.

கீழே உள்ள ஒவ்வொரு தொகுதியும் `DevTools.configure(...)` அழைப்பு உட்பட, **முழுமையான, நேரடியாக நகலெடுத்து ஒட்டக்கூடிய எடுத்துக்காட்டு** ஆகும். நீங்கள் பயன்படுத்தும் runner-ஐத் தேர்ந்தெடுத்து, snippet-ஐ உங்கள் project-இல் சேர்த்து இயக்குங்கள்.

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

இதை இயக்குங்கள்:

```bash
mocha --timeout 60000 tests/example.test.js
```

> மாற்று வழி: ஒவ்வொரு கோப்பிலும் import செய்வதைத் தவிர்த்து, `mocha --require @wdio/selenium-devtools` மூலம் முழு run-க்கும் plugin-ஐ ஒருமுறை மட்டும் load செய்யலாம். இயல்புநிலை அல்லாத விருப்பத்தேர்வுகள் வேண்டுமெனில், எங்காவது ஒருமுறை `DevTools.configure(...)` அழைப்பது இன்னும் தேவை.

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

இதை இயக்குங்கள் (ESM-க்கு experimental flag தேவை):

```bash
NODE_OPTIONS=--experimental-vm-modules jest --config jest.config.json
```

### Cucumber {#cucumber}

Cucumber-இன் பிரிக்கப்பட்ட அமைப்பு முறையில் மூன்று சிறிய கோப்புகள் தேவை: plugin-ஐ load செய்ய ஒன்று, World/hooks-க்கு ஒன்று, step definitions-க்கு ஒன்று.

`features/support/setup.js` - plugin-ஐ load செய்து ஒருமுறை configure செய்யுங்கள்:

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})
```

`features/support/world.js` - driver-இன் வாழ்க்கைச் சுழற்சி:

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

`cucumber.json` - setup கோப்பை **முதலில்** இணையுங்கள். அப்போதுதான் எந்த step-உம் இயங்குவதற்கு முன்பே plugin Selenium-ஐ patch செய்யும்:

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

இதை இயக்குங்கள்:

```bash
cucumber-js --config cucumber.json
```

### சாதாரண Node script (test runner இல்லாமல்) {#plain-node-script-no-test-runner}

`node tests/google.test.js`-ஐ நேரடியாக இயக்கினால், plugin தானாக hook செய்ய எந்த runner-உம் இருக்காது. இயல்பாக, முழு script-ஐயும் குறிக்கும் ஒரே ஒரு "Selenium Session" சோதனை dashboard-இல் தோன்றும். Script முடியும்போது அது passed என மூடப்படும் (அல்லது ஏற்கனவே இருந்த நிலையையே தக்கவைக்கும்). அதன் suite-உம் இறுதிசெய்யப்படும், எனவே run முடிந்ததாக dashboard காட்டும். ஒரு driver-ஐ quit செய்துவிட்டு இன்னொன்றை உருவாக்கும் script-உம் அதே ஒரு சோதனையாகவே கணக்கிடப்படும். பெயரிடப்பட்ட சோதனை எல்லை வேண்டுமெனில், உங்கள் வேலையைச் சுற்றி `DevTools.startTest` / `endTest` ஐ அழையுங்கள். `startTest` மூலம் திறக்கப்பட்ட சோதனையை, script முடியும்போது அல்ல, நீங்கள் அழைக்கும் `endTest` தான் மூடும்:

```js
// tests/google.test.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until, Key } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 },
  headless: false
})

async function run () {
  DevTools.startTest('search Google for Selenium')   // விருப்பத்தேர்வு - சோதனை வரிசைக்குப் பெயரிடுகிறது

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

> `startTest` / `endTest`-ஐச் சாதாரண Node scripts-க்கு மட்டுமே பயன்படுத்துங்கள். Mocha / Jest / Cucumber-இன் கீழ் ஒவ்வொரு சோதனையும் எப்போது தொடங்குகிறது, எப்போது முடிகிறது என்பது plugin-க்கு ஏற்கனவே தெரியும். இவற்றைக் கைமுறையாக அழைத்தால் இரட்டை வரிசைகள் உருவாகும்.

</TabItem>
<TabItem value="python" label="Python">

### pytest {#pytest}

உங்கள் சோதனைக் கோப்புகளில் எதையும் சேர்க்க வேண்டியதில்லை. Plugin தானாகக் கண்டறியப்படும், ஒரு flag மூலம் அந்த run-க்கு அது இயக்கப்படும்:

```bash
pytest --devtools tests/              # நேரலை dashboard
pytest --devtools-trace tests/        # அதற்குப் பதிலாக ஒரு trace archive-ஐ எழுதும் (--devtools-ஐயும் உள்ளடக்கும்)
```

அல்லது யாரும் flag-ஐ நினைவில் வைத்திருக்கத் தேவையில்லாதபடி, அந்தத் தேர்வை commit செய்யுங்கள்:

```toml title="pyproject.toml"
[tool.pytest.ini_options]
devtools = true
# devtools_trace = true                          # dashboard-க்குப் பதிலாக trace archive
# devtools_trace_granularity = "test"            # ... ஒவ்வொரு சோதனைக்கும் ஒரு archive
# devtools_trace_policy = "retain-on-failure"    # ... தோல்வியடைந்தவற்றை மட்டும் வைத்துக்கொள்ளும்
```

`[pytest]` பிரிவைக் கொண்ட `pytest.ini`-உம் இதே keys-ஐ ஏற்கும். இரண்டு trace அமைப்புகளும் [எத்தனை archives, எவற்றை வைத்துக்கொள்வது](#how-many-archives-and-which-ones-to-keep) என்ற பகுதியில் விளக்கப்பட்டுள்ளன.

Capture எப்போதும் நீங்களாக இயக்கினால் மட்டுமே நடக்கும். Package-ஐ நிறுவுவது மட்டுமே, ஏற்கனவே உள்ள suite-இன் நடத்தையை ஒருபோதும் மாற்றக்கூடாது. வேறுபடுவது நீங்கள் *எப்படி* ஒப்புதல் தருகிறீர்கள் என்பது மட்டுமே:

| எப்படி இயக்குவது | வரம்பு |
|---|---|
| `--devtools` / `--devtools-trace` | இந்த run |
| `[tool.pytest.ini_options]`-இல் `devtools` / `devtools_trace` | இந்த project |
| `DEVTOOLS_ENABLE=1` (அல்லது `DEVTOOLS_PORT=<n>`, இது ஏற்கனவே இயங்கும் dashboard-உடனும் இணையும்) | இந்த shell - CI-க்கு |

முன்னுரிமை வரிசை: CLI, பிறகு ini, பிறகு environment. ஒரு project-இன் இயல்புநிலையை ஒரே ஒரு run-க்கு அணைக்க `pytest -o devtools=false` பயன்படும். அதனால்தான் `--no-devtools` என்று தனி flag இல்லை. `DEVTOOLS_TRACE=1` trace mode-ஐத் தேர்ந்தெடுக்கும், ஆனால் அது தானாக capture-ஐ இயக்காது. எனவே உங்கள் சொந்த scripts-க்காக அதை export செய்தாலும், நீங்கள் கேட்காத pytest run ஒருபோதும் capture செய்யப்படாது.

நேரலை mode-இல் dashboard ஒரு தனி browser window-இல் திறக்கும். என்ன நடந்தது என்பதை நீங்கள் ஆய்வு செய்ய வசதியாக, **run முடிந்த பிறகும் அது திறந்தே இருக்கும்**. முடிக்க அதை மூடுங்கள் (அல்லது `Ctrl-C` அழுத்துங்கள்). நீங்கள் இயக்கியிருந்தாலும் இரண்டு வகை runs capture செய்யப்படாது: எதுவும் இயங்காத `--collect-only`, மற்றும் எந்தச் சோதனையையும் சேகரிக்காத run. இல்லையெனில், தவறாகத் தட்டச்சு செய்யப்பட்ட ஒரு path உங்கள் terminal-ஐ ஒரு காலியான dashboard-இல் நிறுத்தி வைத்துவிடும்.

### சாதாரண Python script (test runner இல்லாமல்) {#plain-python-script-no-test-runner}

உங்கள் தற்போதைய Selenium code-ஐச் சுற்றி இரண்டு வரிகள் போதும்:

```python title="login.py"
import selenium_devtools as devtools
from selenium import webdriver

devtools.enable()                     # dashboard-ஐத் திறந்து, ஒவ்வொரு command-ஐயும் capture செய்யும்
# devtools.enable(trace=True)         # அல்லது: ஒரு trace.zip-ஐ எழுதும், எந்த window-உம் திறக்காது

driver = webdriver.Chrome()
driver.get('https://the-internet.herokuapp.com/login')
driver.find_element('id', 'username').send_keys('tomsmith')
driver.quit()

devtools.wait_for_dashboard_close()   # ஆய்வு செய்ய UI-ஐத் திறந்தே வைக்கும் (window திறக்கவில்லையெனில் எதுவும் செய்யாது)
devtools.disable()
```

Backend-ஐத் தொடங்கவோ அடையவோ முடியவில்லையெனில், `enable()` ஒரு எச்சரிக்கையைப் பதிவு செய்து `None`-ஐத் திருப்பித் தரும். Capture தவிர்க்கப்படும், ஆனால் உங்கள் சோதனைகள் தொடர்ந்து இயங்கும். Dashboard இல்லாதது ஒருபோதும் suite-ஐத் தோல்வியடையச் செய்யாது.

### இணை runs (`pytest -n`) {#parallel-runs-pytest--n}

**pytest-xdist கூடுதல் configuration இல்லாமலேயே வேலை செய்யும்.** ஒரே run-க்குத் தகவல் அனுப்பும் ஒவ்வொரு process-உம் ஒரே run id-ஐப் பகிர வேண்டும். இல்லையெனில், ஒவ்வொரு இணைப்பையும் backend ஒரு புதிய run ஆகக் கருதி, முந்தையது capture செய்தவற்றை அழித்துவிடும். xdist உடன் அவை ஒரே id-ஐப் பகிர்கின்றன: plugin **controller**-இலும் load ஆகிறது. அங்கே capture-ஐ இயக்கும்போது, xdist எந்த worker-ஐயும் உருவாக்குவதற்கு முன்பே id தீர்மானிக்கப்படுகிறது. Workers child processes என்பதால், அவை அதைப் பெற்றுக்கொள்கின்றன.

உண்மையிலேயே தனித்தனி runs ஆகக் கருதப்படுபவை: இரண்டு சுயாதீன `pytest` அழைப்புகள், அல்லது environment இல்லாமல் தொடங்கப்பட்ட ஒரு worker. அத்தகைய processes-ஐ ஒரே run-இல் இணைக்க `DEVTOOLS_RUN_ID`-ஐ நீங்களே export செய்யுங்கள்.

### Run கட்டுப்பாடுகள் (Run, Rerun, Run-all) {#run-controls-run-rerun-run-all}

மூன்றும் pytest-இன் கீழும், சாதாரண script-க்கும் வேலை செய்யும். Rerun என்பது இயங்கிக்கொண்டிருக்கும் process-க்கு அனுப்பப்படும் செய்தி அல்ல. தொடக்கத்தில் adapter வெளியிடும் command-இலிருந்து backend ஒரு புதிய process-ஐ உருவாக்குகிறது. Backend நிறைவேற்ற முடியாத கட்டுப்பாடு, காரணத்துடன் முடக்கப்பட்டே இருக்கும்.

- pytest-இன் கீழ், ஒவ்வொரு கட்டுப்பாடும் தனது வரிசையை **nodeid** மூலம் தேர்ந்தெடுக்கும் (`file.py`, `file.py::Class`, `file.py::Class::test`). உங்கள் சோதனைகளை இயக்கிய அதே interpreter பயன்படுத்தப்படும். சாதாரண script-க்கு, மூன்றும் script-ஐ மீண்டும் தொடங்கும்.
- Run-ஐக் குறுக்கும் விருப்பத்தேர்வுகள் குறிப்பிட்ட rerun-இலிருந்து நீக்கப்படும்: `-k`, `-m`, `--deselect`, `--lf`/`--ff`/`--sw`, மற்றும் `-n`/`--dist`. மீதமிருக்கும் filter, பெயரிடப்பட்ட சோதனையை எதுவுமில்லாமல் குறுக்க மட்டுமே முடியும். அதை pytest ஒரு சுத்தமான வெளியேற்றமாகவே தெரிவிக்கும்.
- Rerun, pytest-இன் **rootdir**-இல் உருவாகும். Run-all command-இல் உள்ள positional paths முழுமையான paths ஆக மாற்றப்படும். *Relative* path கொண்ட விருப்பத்தேர்வு (`-c`, `--junitxml`), rerun-இல் rootdir-ஐப் பொறுத்தே தீர்மானிக்கப்படும்.
- நீங்கள் **பொத்தானை அழுத்திய dashboard-க்கே** rerun தகவல் அனுப்பும்; இரண்டாவது window எதுவும் திறக்காது. குறிப்பிட்ட rerun-க்குப் பிறகும், Run-all உங்கள் அசல் அழைப்பையே வைத்திருக்கும்.

இரண்டு வரம்புகள் உள்ளன: நீங்கள் இணைந்தபோது ஏற்கனவே இயங்கிக்கொண்டிருந்த dashboard, தான் தொடங்கப்பட்ட directory-யையே வைத்திருக்கும். `pytest -n`-இன் கீழ், dashboard-இன் நிலை கடைசியாக இணைந்த worker-க்கே சொந்தமாகும்.

### Preserve & Rerun {#preserve--rerun}

தோல்வியடைந்த வரிசையில், Rerun-க்கு அருகில் இரண்டாவது பொத்தான் ஒன்று இருக்கும். அது அந்த முயற்சியின் snapshot-ஐ எடுத்து, சோதனையை மீண்டும் இயக்கும். பிறகு **Compare** tab இரண்டையும் ஒப்பிட்டுக் காட்டும்: commands, console மற்றும் network ஆகியவை பக்கவாட்டில் காட்டப்படும். Rerun தொடங்குவதற்கு முன்பே snapshot எடுக்கப்படுகிறது. புதிய run இணைந்த பிறகு preserve செய்ய முயன்றால் அது மறுக்கப்படும் (HTTP 409). சாதாரண Rerun ஒவ்வொரு baseline-ஐயும் நீக்கிவிடும், எனவே வழக்கமான rerun-க்குப் பிறகு Compare tab மறைந்துவிடும்.

</TabItem>
</Tabs>

## Configuration விருப்பத்தேர்வுகள் {#configuration-options}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| விருப்பத்தேர்வு | வகை | இயல்புநிலை | விளக்கம் |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | DevTools backend server-க்கான port. ஏற்கனவே பயன்பாட்டில் இருந்தால் தானாக அதிகரிக்கப்படும். |
| `hostname` | `string` | `'localhost'` | Backend server bind செய்யும் hostname. |
| `openUi` | `boolean` | `true` | DevTools UI-ஐ ஒரு புதிய Chrome window-இல் தானாகத் திறக்கும். CI-க்கு `false` என அமையுங்கள். |
| `captureScreenshots` | `boolean` | `true` | வெற்றிகரமான ஒவ்வொரு WebDriver command-க்குப் பிறகும் ஒரு screenshot-ஐ capture செய்யும். |
| `headless` | `boolean` | `false` | **சோதனை** browser-ஐ headless ஆக இயக்கும் (`--headless=old`-ஐச் செருகும்). DevTools UI window பாதிக்கப்படாது. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | ஒவ்வொரு session-க்குமான `.webm` video பதிவு. விருப்பத்தேர்வுகள் [WebdriverIO Screencast](/docs/devtools/wdio/screencast) பக்கத்தில் உள்ளவற்றுடன் பொருந்தும். |
| `rerunCommand` | `string` | auto | ஒவ்வொரு சோதனைக்குமான rerun-க்கான command template. `{{testName}}` மாற்றியமைக்கப்படும். குறிப்பிடப்படவில்லையெனில், runner argv-இலிருந்து தானாகப் பெறப்படும். |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` DevTools UI-ஐத் திறக்கும். `trace` அதைத் தவிர்த்து, அதற்குப் பதிலாக எடுத்துச் செல்லக்கூடிய artifact-ஐ எழுதும். [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) artifacts manifest-ஐ மட்டுமே எழுதும், trace இல்லை. [Trace Mode](/docs/devtools/wdio/trace-mode)-ஐப் பாருங்கள். `openUi`-ஐ மீறும். |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Trace artifact-இன் அமைப்பு. `mode: 'trace'` ஆக இருக்கும்போது மட்டுமே பொருந்தும். |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | ஒவ்வொரு session / spec கோப்பு / சோதனைக்கும் ஒரு trace. `'test'` ஒவ்வொன்றையும் `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`-இல் எழுதும். `mode: 'trace'` ஆக இருக்கும்போது மட்டுமே பொருந்தும். [Trace Mode](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)-ஐப் பாருங்கள். |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | எந்த traces-ஐ வைத்துக்கொள்வது. `traceGranularity: 'test'` உடன் இணைந்து செயல்படும். `mode: 'trace'` ஆக இருக்கும்போது மட்டுமே பொருந்தும். |
| `filmstrip` | `boolean` | `true` | Player-இல் frame-by-frame ஆக நகர்த்திப் பார்க்க, அடர்த்தியான, தொடர்ச்சியான screencast-ஐ trace-இல் பதிவு செய்யும். `mode: 'trace'` ஆக இருக்கும்போது மட்டுமே பொருந்தும். ஒரு command அல்லது ஒரு per-action capture driver-ஐப் பிடித்திருக்கும்போது, polling recorder ஒரு tick-ஐத் தவிர்க்கும். (புதிய frame மூன்று இடைவெளிகள் பழமையானதும் எப்படியும் poll செய்யும், எனவே அதிகபட்ச இடைவெளி சுமார் மூன்று இடைவெளிகளும் ஒரு screenshot-உம் ஆகும்; click, typing அல்லது capture நடக்கும்போது ஒருபோதும் poll செய்யாது.) ஒவ்வொரு per-action capture-இன் screenshot-ஐயும் ஒரு frame ஆக வைத்துக்கொள்ளும். எனவே அதன் polls சோதனைக்கு முன்னால் வரிசையில் நிற்காது. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | பக்கங்கள் பயன்படுத்திய stylesheets மற்றும் fonts-ஐச் சேமிக்கும். அதனால் player அவற்றை site-இலிருந்து அல்லாமல் archive-இலிருந்தே மீண்டும் இயக்கும். `'none'` எதையும் சேமிக்காது. படங்கள் எப்போதும் site-இலிருந்தே மீண்டும் இயக்கப்படும். `mode: 'trace'` ஆக இருக்கும்போது மட்டுமே பொருந்தும். [Trace Mode](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)-ஐப் பாருங்கள். |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Trace mode + `traceGranularity: 'test'`. ஒவ்வொரு சோதனைக்குமான screenshot. Allure runner adapter செயலில் இருக்கும்போது, `allure-js-commons` வழியாக Allure-இல் inline ஆக (`image/png`) இணைக்கப்படும். |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Trace mode + `traceGranularity: 'test'`. ஒவ்வொரு சோதனைக்குமான screencast video. கொடுக்கப்பட்ட policy-க்கு ஏற்ப வைத்துக்கொள்ளப்படும். Allure runner adapter செயலில் இருக்கும்போது, `allure-js-commons` வழியாக Allure-இல் inline ஆக (`video/webm`) இணைக்கப்படும். |
| `emitArtifactsManifest` | `boolean` | auto | `devtools-artifacts-<sessionId>.json` manifest-ஐ trace-க்கு அருகில் எழுதும். உருவாக்கப்பட்ட artifacts-ஐக் கண்டறிய reporters/CI பயன்படுத்தும் பொதுவான index இதுதான். இயல்பாக அணைக்கப்பட்டிருக்கும்; `allure-js-commons` runtime செயலில் இருக்கும்போது **தானாக இயங்கும்**. Trace mode-க்கு மட்டும். |
| `captureAssertions` | `boolean` | `true` | `node:assert`, jest `expect` மற்றும் chai assertions-ஐ (வெற்றியடைந்தவை, தோல்வியடைந்தவை இரண்டையும்) trace action வரிசைகளாக capture செய்யும். [Assertions](#assertions)-ஐப் பாருங்கள். விலக `false` என அமையுங்கள். |
| `recordOrder` | `boolean` | `false` | ஒவ்வொரு பக்கமும் தனது `fetch`/XHR பதில்கள், timers, animation frames மற்றும் input events-ஐ எந்த வரிசையில் கண்டது என்பதையும், அதில் ஒவ்வொரு command எங்கே விழுந்தது என்பதையும் பதிவு செய்யும் (ஒவ்வொரு command-க்கும் ஒரு கூடுதல் page அழைப்பு). இது preserve செய்யப்பட்ட சோதனையுடனும் trace கோப்புகளிலும் வைத்துக்கொள்ளப்படும். பிறகு Replay network அந்த வரிசையிலேயே மீண்டும் இயக்கும். [பக்க events-இன் வரிசையைப் பதிவு செய்தல்](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)-ஐப் பாருங்கள். |
| `maskInputs` | `boolean` | `true` | மீண்டும் இயக்கப்படும் பக்கத்தில் password fields-இன் மதிப்பை `••••` ஆல் மாற்றும். மேலும், அவற்றில் தட்டச்சு செய்யப்பட்டவற்றையும், `Authorization`, `Proxy-Authorization`, `Cookie` மற்றும் `Set-Cookie` headers-இன் மதிப்புகளையும் command வரிசைகள், network, console மற்றும் trace-இலிருந்து மறைக்கும். நேரலை mode, trace mode இரண்டிலும் இது பொருந்தும். `false` இரண்டையும் அணைக்கும் ([Password masking](/docs/devtools/dashboard#password-masking) மற்றும் [Secret redaction](/docs/devtools/dashboard#secret-redaction)-ஐப் பாருங்கள்) |
| `maskSelectors` | `string[]` | `[]` | மீண்டும் இயக்கப்படும் பக்கத்தில், இந்த CSS selectors பொருந்தும் ஒவ்வொரு element-இன் text, value மற்றும் அதனுள் உள்ள அனைத்தையும் கூடுதலாக மறைக்கும். |
| `secrets` | `Array<string \| { env: string }>` | `[]` | `maskInputs` மறைக்கும் தட்டச்சு செய்யப்பட்ட passwords-உடன் கூடுதலாக, dashboard மற்றும் trace பெறும் அனைத்திலும் `••••` ஆல் மாற்றப்படும் மதிப்புகள்: command வரிசைகள், console, network, DOM, sources. `{ env: 'NAME' }` தொடக்கத்தில் அந்த variable-இலிருந்து மதிப்பைப் படிக்கும். 4 எழுத்துகளுக்குக் குறைவான மதிப்பு ஒரு எச்சரிக்கையுடன் புறக்கணிக்கப்படும் ([Secret redaction](/docs/devtools/dashboard#secret-redaction)-ஐப் பாருங்கள்) |

```js
DevTools.configure({
  port: 3000,
  hostname: 'localhost',
  headless: false,
  openUi: true
})
```

> `port` மற்றும் `hostname` backend தொடங்குவதற்கு முன்பு மட்டுமே பயனுக்கு வரும். முதல் driver உருவாக்கப்படும்போது backend தொடங்குகிறது, எனவே அதற்கு முன்பே `DevTools.configure(...)`-ஐ அழையுங்கள். பிந்தைய அழைப்பு அவற்றை ஒரு எச்சரிக்கையுடன் புறக்கணிக்கும். அவை என்ன சொன்னாலும், rerun தனது parent-இன் backend-ஐயே வைத்துக்கொள்ளும்.

> **CI-க்கு**, `headless: true` (சோதனை browser-ஐ மறைக்கும்) மற்றும் `openUi: false` (dashboard window-ஐத் திறக்க முயலாது - CI சூழல்களில் display இல்லை) இரண்டையும் அமையுங்கள். Backend configure செய்யப்பட்ட port-இல் தொடர்ந்து இயங்கும், எனவே தேவைப்பட்டால் பின்னர் UI-ஐத் திறக்கலாம்.

### Assertions {#assertions}

வெற்றியடைந்த, தோல்வியடைந்த assertions இரண்டும் Actions பட்டியலிலும் trace-இலும் வரிசைகளாகத் தோன்றும். தோல்விகள் Errors tab-ஐயும் சென்றடையும்:

- **`node:assert`:** `assert.equal(actual, expected)` என்பது **expected** மற்றும் **actual**-ஐக் கொண்ட ஒரு `assert.equal` வரிசையாகும்.
- **jest-இன் global `expect`:** ஒவ்வொரு matcher அழைப்பும், அந்த அழைப்பின் பெயரைக் கொண்ட ஒரு வரிசையாகும். எடுத்துக்காட்டாக `expect.toBe`, `expect.not.toBe` அல்லது `expect.resolves.toEqual`. தோல்வியடைந்த வரிசை, jest-இன் செய்தியையும் matcher ஒப்பிட்ட மதிப்புகளையும் கொண்டிருக்கும். ஒரு spec import செய்யும் `expect` (`import { expect } from '@jest/globals'`) அதற்கே சொந்தமானது; அது capture செய்யப்படாது.
- **chai:** `expect(x).to.equal(y)` மற்றும் `x.should.equal(y)` ஆகியவை `expect.equal` வரிசைகள் (மறுக்கப்பட்டால் `expect.not.equal`). `assert.equal(a, b)` ஒரு `assert.equal` வரிசையாகும். உங்கள் specs resolve செய்யும் chai நகல் capture செய்யப்படும். Adapter load ஆன பிறகு பதிவு செய்யப்படும் chai plugin capture செய்யப்படாது.

பக்கத்திலிருந்து படிக்கப்பட்ட மதிப்பின் மீதான assertion, அந்த மதிப்பு படிக்கப்பட்ட element-ஐயும் குறிப்பிடும். எனவே அந்த வரிசையைத் தேர்ந்தெடுத்தால், அந்த element-ஐச் சுற்றி ஒரு box வரையப்படும்: `expect(await heading.getText()).toBe('Secure Area')`, `heading` எந்த locator மூலம் கண்டறியப்பட்டதோ அதைக் கொண்டிருக்கும். jest மற்றும் chai-இன் சொந்தப் பிழைகளும் output-உம் மாறாது.

</TabItem>
<TabItem value="python" label="Python">

இங்கே options object எதுவும் இல்லை. உங்கள் சோதனை code-இல் devtools-க்கே உரிய எதுவும் இடம்பெற வேண்டியதில்லை. pytest-இன் கீழ், pytest-ஐ configure செய்வது போலவே adapter-ஐயும் configure செய்கிறீர்கள். ஒரு script, `enable()`-க்கு keyword arguments அனுப்புகிறது. Flag இல்லாத அனைத்தும் environment variable ஆகும்.

| pytest flag | `[tool.pytest.ini_options]` | விளைவு |
|---|---|---|
| `--devtools` | `devtools = true` | இந்த run-ஐ capture செய்து dashboard-ஐத் திறக்கும். |
| `--devtools-trace` | `devtools_trace = true` | இந்த run-ஐ capture செய்து, dashboard-ஐத் திறப்பதற்குப் பதிலாக ஒரு trace archive-ஐ எழுதும். `--devtools`-ஐயும் உள்ளடக்கும். |
| `--devtools-trace-resources <styles\|none>` | `devtools_trace_resources = none` | Trace mode: பக்கங்கள் பயன்படுத்திய stylesheets மற்றும் fonts-ஐச் சேமிக்கும் (`styles`, இயல்புநிலை) அல்லது எதையும் சேமிக்காது (`none`). [Stylesheets மற்றும் fonts](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)-ஐப் பாருங்கள். |
| `--devtools-trace-granularity <session\|test>` | `devtools_trace_granularity = test` | முழு run-க்கும் ஒரு archive (`session`, இயல்புநிலை) அல்லது ஒவ்வொரு சோதனைக்கும் ஒன்று. `--devtools-trace`-ஐயும் உள்ளடக்கும், வெளிப்படையான `devtools_trace` மதிப்பு அதை மீறாதவரை ([முன்னுரிமை அட்டவணை](#how-many-archives-and-which-ones-to-keep)-ஐப் பாருங்கள்). |
| `--devtools-trace-policy <policy>` | `devtools_trace_policy = "retain-on-failure"` | எந்த archives வைத்துக்கொள்ளத் தகுந்தவை. அதே வழியில் `--devtools-trace`-ஐயும் உள்ளடக்கும். [எத்தனை archives, எவற்றை வைத்துக்கொள்வது](#how-many-archives-and-which-ones-to-keep)-ஐப் பாருங்கள். |
| `--devtools-no-mask-inputs` | `devtools_mask_inputs = false` | மீண்டும் இயக்கப்படும் பக்கத்தில் password fields-ஐத் தட்டச்சு செய்தபடியே பதிவு செய்யும். Adapter அனுப்புவதிலிருந்து தட்டச்சு செய்யப்பட்ட passwords மற்றும் credential headers-ஐ மறைப்பதையும் நிறுத்தும். [Password masking](/docs/devtools/dashboard#password-masking)-ஐப் பாருங்கள். |
| `--devtools-mask-selector <css>` (மீண்டும் பயன்படுத்தலாம்) | `devtools_mask_selectors` (ஒரு வரிக்கு ஒன்று) | மீண்டும் இயக்கப்படும் பக்கத்தில், selector பொருந்தும் ஒவ்வொரு element-இன் text மற்றும் value-ஐயும் கூடுதலாக மறைக்கும். |
| `--devtools-record-order` | `devtools_record_order = true` | ஒவ்வொரு பக்கத்தின் பதில்கள், timers, frames மற்றும் input events-இன் வரிசையைப் பதிவு செய்து, அதில் ஒவ்வொரு command-ஐயும் இடம்பெறச் செய்யும். அதனால் Replay network அந்த வரிசையிலேயே மீண்டும் இயக்கும். `enable()`-இல் `record_order=True` மற்றும் `DEVTOOLS_RECORD_ORDER=1` மூலமும் இதைச் செய்யலாம். [பக்க events-இன் வரிசையைப் பதிவு செய்தல்](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)-ஐப் பாருங்கள். |
| `--devtools-secret <value>` (மீண்டும் பயன்படுத்தலாம்) | | Run-இன் தொடக்கத்திலிருந்தே, adapter அனுப்பும் அனைத்திலிருந்தும் இந்த மதிப்பை மறைக்கும். Dashboard வைத்திருக்கும் Run-all மற்றும் rerun commands-இலிருந்து இது நீக்கப்படுகிறது, எனவே dashboard rerun இதை மறைக்காது. `--devtools-secret-env`-ஐயே விரும்புங்கள். [Secret redaction](/docs/devtools/dashboard#secret-redaction)-ஐப் பாருங்கள். |
| `--devtools-secret-env <NAME>` (மீண்டும் பயன்படுத்தலாம்) | `devtools_secret_envs` (variable பெயர்கள், ஒரு வரிக்கு ஒன்று) | தொடக்கத்தில் படிக்கப்படும் இந்த environment variable-இன் மதிப்பை மறைக்கும். Rerun இதைப் பெற்றுக்கொள்ளும். `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` இதையே செய்யும். |

முன்னுரிமை வரிசை: CLI, பிறகு ini, பிறகு கீழே உள்ள environment. ஒரு project-இன் இயல்புநிலையை ஒரு run-க்கு அணைக்க `pytest -o devtools=false` பயன்படும். மற்ற எந்த அமைப்புக்கும் `pytest -o devtools_trace_policy=on` போன்றவை அதையே செய்யும்.

| Variable | விளைவு |
|---|---|
| `DEVTOOLS_ENABLE=1` | எந்த flag-உம் ini விருப்பத்தேர்வும் ஏற்கனவே இயக்காதபோது, capture-ஐ இயக்கும். |
| `DEVTOOLS_PORT=<n>` | இந்த port-இல் ஏற்கனவே கேட்டுக்கொண்டிருக்கும் dashboard-உடன் இணையும்; capture-ஐயும் இயக்கும். |
| `DEVTOOLS_HOST=<host>` | Dashboard அணுகப்படும் host (இயல்புநிலை `localhost`). |
| `DEVTOOLS_TRACE=1` | Dashboard-ஐத் திறப்பதற்குப் பதிலாக ஒரு trace archive-ஐ எழுதும். சாதாரண script-க்கு mode-ஐத் தேர்ந்தெடுக்கும். pytest-இன் கீழ் இது மட்டுமே run-ஐ இயக்காது. |
| `DEVTOOLS_TRACE_GRANULARITY=<session\|test>` | Trace mode: முழு run-க்கும் ஒரு archive, அல்லது ஒவ்வொரு சோதனைக்கும் ஒன்று. இது சூழல் சார்ந்தது, எனவே தானாக trace mode-ஐத் தேர்ந்தெடுக்காது - `DEVTOOLS_TRACE=1` உடன் சேர்த்துப் பயன்படுத்துங்கள். |
| `DEVTOOLS_TRACE_RESOURCES=none` | Trace mode: archive-இல் எந்த stylesheets-ஐயும் fonts-ஐயும் சேமிக்காது. |
| `DEVTOOLS_TRACE_POLICY=<policy>` | Trace mode: எந்த archives வைத்துக்கொள்ளத் தகுந்தவை. இது சூழல் சார்ந்தது, எனவே தானாக trace mode-ஐத் தேர்ந்தெடுக்காது - `DEVTOOLS_TRACE=1` உடன் சேர்த்துப் பயன்படுத்துங்கள். |
| `DEVTOOLS_FILMSTRIP=0` | Trace mode: அடர்த்தியான filmstrip-ஐ archive-இலிருந்து விலக்கும். |
| `DEVTOOLS_A11Y=0` | Trace mode: ஒவ்வொரு action-க்குமான A11y tree மற்றும் element rects-ஐத் தவிர்க்கும். |
| `DEVTOOLS_MASK_INPUTS=0` | மீண்டும் இயக்கப்படும் பக்கத்தில் password fields-ஐத் தட்டச்சு செய்தபடியே பதிவு செய்யும். Adapter அனுப்புவதிலிருந்து தட்டச்சு செய்யப்பட்ட passwords மற்றும் credential headers-ஐ மறைப்பதையும் நிறுத்தும். |
| `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` | தொடக்கத்தில் படிக்கப்படும் இந்த environment variables-இன் மதிப்புகளை, adapter அனுப்பும் அனைத்திலிருந்தும் மறைக்கும். |
| `DEVTOOLS_MASK_SELECTORS=.a,.b` | காற்புள்ளியால் பிரிக்கப்பட்ட CSS selectors. இவை பொருந்துபவையும் மீண்டும் இயக்கப்படும் பக்கத்தில் மறைக்கப்படும். |
| `DEVTOOLS_OPEN=0` | Dashboard window-ஐத் திறக்காது (CI). |
| `DEVTOOLS_BIDI=0` | BiDi-ஐ முடக்கும்; அதனுடன் console மற்றும் network capture-உம் முடங்கும். |
| `DEVTOOLS_RUN_ID=<id>` | பல processes-ஐ ஒரே run-இல் இணைக்கும். |
| `DEVTOOLS_BACKEND_CMD=<cmd>` | தீர்மானிக்கப்பட்ட command-க்குப் பதிலாக, வெளிப்படையான ஒரு command மூலம் backend-ஐத் தொடங்கும். |

இவற்றை நீங்கள் அமைப்பதில்லை, உங்களுக்காகத் தானாக அமைக்கப்படுகின்றன (எதிர்பாராத மதிப்பைக் கண்டால் அடையாளம் காண உதவுவதற்காகப் பட்டியலிடப்பட்டுள்ளன): `DEVTOOLS_RUNNER_CWD`, `DEVTOOLS_APP_REUSE` / `DEVTOOLS_APP_HOST` / `DEVTOOLS_APP_PORT`, மற்றும் `DEVTOOLS_RERUN_LAUNCH_COMMAND`.

Backend ஒரு Node application. எனவே **ஒவ்வொரு mode-இலும் Node.js 22.23.4+, 24.22.1+ அல்லது 26.15.1+ கிடைக்க வேண்டும்**. eMudhra intermediate CA சமரசத்துக்கான CA store திருத்தத்துடன் வந்த முதல் வெளியீடுகள் இவை; 26-இல், CVE-2026-143945-க்கான `JSON.parse` திருத்தத்துடன் வந்த முதல் வெளியீடும் இதுவே. ஒற்றைப்படை வரிசைகளான 23 மற்றும் 25 மறுக்கப்படும். Dashboard window ஒருபோதும் திறக்காத trace mode-இலும் இது தேவை. காரணம் UI மட்டுமல்ல: page collector-ஐ வழங்குவது backend தான், முழு event stream-உம் அதன் WebSocket வழியாகவே பயணிக்கிறது, trace mode-இல் archive-ஐ உருவாக்குவதும் அதுவே. `enable()` முன்கூட்டியே Node-ஐச் சரிபார்த்து, பின்னர் spawn timeout ஆகத் தோல்வியடைவதற்குப் பதிலாக, எது இல்லை என்பதைப் பெயரிட்டுச் சொல்லும். Adapter உங்களுக்காக backend-ஐக் கண்டறியும் அல்லது தொடங்கும். அதன் வரிசை: இந்த run-ஐ rerun ஆக உருவாக்கிய backend, பிறகு `DEVTOOLS_PORT` (இணைத்தல்), பிறகு `DEVTOOLS_BACKEND_CMD`, பிறகு `selenium-devtools install-backend` மூலம் நிறுவப்பட்ட backend, பிறகு `npx @wdio/devtools-backend@<pinned version>`. இந்தப் பதிப்பு ஒவ்வொரு adapter வெளியீட்டுக்கும் நிலையாக நிர்ணயிக்கப்பட்டுள்ளது, அதனால் backend எப்போதும் adapter-இன் wire contract-ஐப் பின்பற்றும். ஒவ்வொரு command-க்குப் பிறகும் adapter இயக்கும் page scripts-ஐயும் backend வழங்குகிறது (collector-இன் readiness probe, அதன் injection மற்றும் drain, navigation timing வாசிப்பு). எனவே JavaScript adapters இயக்கும் அதே scripts-தான் இவையும். நீங்களே தொடங்கும் backend, அல்லது `DEVTOOLS_PORT` அல்லது `DEVTOOLS_BACKEND_CMD` மூலம் இணையும் backend, adapter-இன் நிர்ணயிக்கப்பட்ட பதிப்பை விடப் பழையதாக இருக்கக்கூடாது. பழையதுடன் இணைந்தால், run ஒரு எச்சரிக்கையைப் பதிவு செய்து, DOM replay மற்றும் navigation timings அணைக்கப்பட்ட நிலையில் தொடரும். அதை நீங்களே நிர்வகிக்க விரும்பினால், [backend-ஐத் தனியாக இயக்குதல்](/docs/devtools/dashboard#running-the-backend-on-its-own)-ஐப் பாருங்கள். அல்லது நீங்கள் ஏற்கனவே இயக்கிக்கொண்டிருக்கும் ஒன்றை `DEVTOOLS_PORT` மூலம் சுட்டுங்கள்; அப்படியெனில் local Node தேவையில்லை.

### Assertions {#assertions-1}

வெற்றியடைந்த, தோல்வியடைந்த `assert` statements, **expected** மற்றும் **actual**-ஐக் கொண்ட வரிசைகளாகத் தோன்றும். தோல்விகள் Errors tab-ஐயும் சென்றடையும். Python-இன் `assert` ஒரு அழைப்பு அல்ல, ஒரு statement. எனவே Node adapter-இன் `node:assert` patching போல wrap செய்ய எதுவும் இல்லை - விளைவு runner-இலிருந்தே வருகிறது.

ஒரு assertion வரிசை, அதன் மதிப்பு படிக்கப்பட்ட element-ஐயும் குறிப்பிடும். எனவே அந்த வரிசையைத் தேர்ந்தெடுத்தால், அந்த element-ஐச் சுற்றி ஒரு box வரையப்படும்: `assert heading.text == "Secure Area"`, `heading` எந்த locator மூலம் கண்டறியப்பட்டதோ அதைக் கொண்டிருக்கும். `get_attribute`, `is_displayed` அல்லது வேறு எந்த element வாசிப்பிலிருந்து வரும் மதிப்புக்கும் இது பொருந்தும். அதே சோதனையில் முன்னதாக நடந்த வாசிப்பு மட்டுமே கணக்கில் கொள்ளப்படும். `driver.title` அல்லது `driver.current_url` போன்று பக்கத்திலிருந்தே படிக்கப்படும் மதிப்பு, ஏதேனும் element-இன் text அதே போல இருந்தாலும், எந்த element-ஐயும் குறிப்பிடாது.

**pytest-இன் கீழ்**, மதிப்புகள் assertion rewriter-இலிருந்து வருகின்றன, எனவே ஒவ்வொரு வரிசையும் உண்மையான operands-ஐக் கொண்டிருக்கும். *வெற்றியடைந்த* assertions-ஐ capture செய்ய pytest-இன் `enable_assertion_pass_hook` தேவை; plugin அதைத் தானாகவே இயக்குகிறது. ஒரு எச்சரிக்கை: அந்த hook-ஐ வெளியிடுவதா என்பதை pytest ஒவ்வொரு module-க்கும், *அதை rewrite செய்யும்போதே* தீர்மானிக்கிறது. எனவே plugin நிறுவப்படுவதற்கு முன்பே rewrite செய்யப்பட்ட bytecode cache செய்யப்பட்ட module, தோல்விகளை மட்டுமே தொடர்ந்து தெரிவிக்கும். Collection-இன்போது adapter இதை ஒருமுறை சொல்லி, நீக்க வேண்டிய cache-ஐயும் பெயரிடும். அது எப்போதும் உங்கள் சோதனைகளுக்கு அருகிலுள்ள `__pycache__` **அல்ல**. ஏனெனில் `sys.pycache_prefix` (macOS-இன் system Python-இல் இயல்பாக அமைக்கப்பட்டுள்ளது) rewrite செய்யப்பட்ட ஒவ்வொரு module-ஐயும் ஒரே மைய tree-க்கு அனுப்புகிறது.

**சாதாரண script-இல்** rewriter இல்லை. எனவே விளைவுகள் interpreter-இன் line events-இலிருந்து வருகின்றன; assert-ஐ இயக்கவிருக்கும் frame-இலிருந்து மதிப்புகள் படிக்கப்படுகின்றன. உங்கள் code-ஐ இயக்க முடியாத வாசிப்புகள் மட்டுமே தீர்மானிக்கப்படும்: ஒரு literal அல்லது local தீர்மானிக்கப்படும், ஒரு attribute அல்லது அழைப்பு தீர்மானிக்கப்படாது. ஏனெனில் `driver.current_url`-ஐ இரண்டாவது முறை மதிப்பிட்டால், இன்னொரு WebDriver command அனுப்பப்படும். இவ்வாறு கவனிக்கப்பட்ட மதிப்பைப் படிக்க முடியாத assertion எந்த element-ஐயும் குறிப்பிடாது. Expected மதிப்பை மட்டும் வைத்து ஊகித்தால், ஒருகாலத்தில் அதே text-ஐக் கொண்டிருந்த வேறொரு element-ஐச் சுற்றி box வரையப்படும் அபாயம் உண்டு.

</TabItem>
</Tabs>

## Trace mode {#trace-mode}

**இரண்டு மொழிகளிலும்** கிடைக்கும் headless capture வழி இது. எந்த DevTools UI window-உம் திறக்காது. Run, WebdriverIO trace artifact-இன் அதே வடிவத்தில், எடுத்துச் செல்லக்கூடிய trace archive-ஐ ஒரு `test-results/` கோப்புறையில் எழுதும். இரண்டு மொழிகளும் வேறுபடுவது இரண்டு விஷயங்களில் மட்டுமே: artifact-ஐ எவ்வளவு மாற்றியமைக்கலாம் என்பதிலும், அதை யார் உருவாக்குகிறார்கள் என்பதிலும்.

எந்த மொழியிலும், trace-mode run-இல் `DEVTOOLS_CAPTURE_TIMING=1` அமைத்தால், ஒவ்வொரு per-action capture-இன் நேரமும் அளவிடப்படும். Trace எழுதப்படும்போது, run ஒரு per-probe அட்டவணையை stderr-இல் அச்சிட்டு, raw பதிவுகளை trace-க்கு அருகிலுள்ள `capture-timing-<pid>.ndjson`-இல் சேர்க்கும். இது அளவிடுவது மட்டுமே; [Capture செலவை அளவிடுதல்](/docs/devtools/wdio/trace-mode#measuring-capture-cost)-ஐப் பாருங்கள்.

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Session முடிவில், தீர்மானிக்கப்பட்ட test / config directory-க்கு அருகிலுள்ள `test-results/`-இல், adapter தானே `trace-<sessionId>.zip`-ஐ (அல்லது ஒரு directory-ஐ) எழுதும்.

```js
DevTools.configure({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // விருப்பத்தேர்வு; இயல்புநிலை 'zip'
})
```

Trace mode-இல் backend port-bind, UI window மற்றும் `screencast` விருப்பத்தேர்வு அனைத்தும் தவிர்க்கப்படும். முழு அம்சக் குறிப்புக்கு (artifact உள்ளடக்கம், viewer, mobile testing, `zip` அல்லது `ndjson-directory`-ஐ எப்போது தேர்ந்தெடுப்பது), [Trace Mode பக்கத்தைப்](/docs/devtools/wdio/trace-mode) பாருங்கள்.

### ஒவ்வொரு சோதனைக்குமான artifacts மற்றும் தக்கவைப்பு {#per-test-artifacts-and-retention}

`traceGranularity: 'test'`-இல் ஒவ்வொரு சோதனைக்கும் தனி artifact கோப்புறை கிடைக்கும். எவை வைத்துக்கொள்ளப்படும் என்பதை `tracePolicy` தீர்மானிக்கும் (எ.கா. `retain-on-failure`). அந்த mode-இல், ஒவ்வொரு சோதனைக்குமான `screenshot` (PNG) மற்றும் `video` (`.webm`)-ஐயும் capture செய்யலாம். Frame-by-frame ஆக நகர்த்திப் பார்க்க, trace-இல் பதிவு செய்யப்படும் அடர்த்தியான `filmstrip`-ஐயும் இயக்கலாம். `allure-js-commons` runner adapter செயலில் இருக்கும்போது, ஒவ்வொரு சோதனைக்குமான traces / screenshots / videos, Allure report-இல் inline ஆக இணைக்கப்படும் (`emitArtifactsManifest`-உம் தானாக இயங்கும்). இல்லையெனில் அவை `test-results/`-இல் எழுதப்பட்டு manifest-இல் பதிவு செய்யப்படும்.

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

அமைக்க options object எதுவும் இல்லை. pytest-இன் கீழ் ஒரு flag, script-இல் ஒரு keyword argument போதும்:

```bash
pytest --devtools-trace tests/        # --devtools-ஐயும் உள்ளடக்கும்
DEVTOOLS_TRACE=1 python3 login.py     # சாதாரண script; devtools.enable(trace=True)-க்குச் சமம்
```

```python title="login.py"
devtools.enable(trace=True)           # dashboard-ஐத் திறப்பதற்குப் பதிலாக ஒரு trace.zip-ஐ எழுதும்
```

முதலில் capture செய்யப்பட்ட command வந்த சோதனைக் கோப்புக்கு அருகிலுள்ள `test-results/`-இல் archive சேமிக்கப்படும் - screencast videos ஏற்கனவே எழுதப்படும் அதே directory இது. அதன் பெயர் `trace-<sessionId>.zip` ஆக இருக்கும். [ஒவ்வொரு சோதனைக்கும் ஒரு archive](#how-many-archives-and-which-ones-to-keep) கேட்டால், ஒவ்வொரு சோதனையின் பெயரிலும் இருக்கும். எந்த command-உம் உங்கள் source இருப்பிடத்தைக் கொண்டிருக்கவில்லையெனில், தற்போதைய directory-இன் கீழுள்ள `test-results/`-க்கு மாறும்.

**எந்த dashboard window-உம் திறக்காது.** Artifact தான் output. நேரலை run-ஓ, நீங்கள் window-ஐ மூடும்வரை காத்திருக்கும். எனவே ஒரு window திறந்தால், ஒரு கோப்பை எழுதும் வேலை ஒரு ஊடாடும் session ஆக மாறிவிடும். ஆனாலும் backend தொடங்கும், ஏனெனில் archive-ஐ *உருவாக்குவது* அதுவே. Trace transforms TypeScript-இல் உள்ளன. எனவே அவற்றின் இரண்டாவது நகலை அனுப்புவதற்குப் பதிலாக, Python run அவற்றை backend-இடம் கேட்கிறது. JavaScript adapter-இன் backend இல்லாத trace mode-இலிருந்து இது வேறுபடும் ஒரே வழி இதுதான். [ஒவ்வொரு mode-இலும் Node.js 22.23.4+, 24.22.1+ அல்லது 26.15.1+ தேவைப்படுவதற்கும்](#configuration-options) இதுவே காரணம்.

JavaScript adapter போலவே, trace mode, பக்கத்தை மாற்றக்கூடிய command-க்குப் பிறகு மட்டுமே பக்கத்தை capture செய்யும் (ஒரு screenshot, ஒரு பக்கத்தில் A11y tree-உம்). ஒரு வாசிப்பு, காத்திருப்பு அல்லது தேடல் (`find_element`, `.text`, `is_displayed()`, `is_enabled()`, `current_url`, `title`, `get_attribute`, ...) screenshot எடுக்காது. அதன் வரிசை, capture எடுத்த கடைசி command-இன் capture-ஐக் காட்டும். வாசிப்பு என்று adapter-க்குத் தெரியாத command capture செய்யப்படும், எனவே பக்கத்தை நகர்த்தும் script அல்லது `actions` chain capture ஆகும். ஒவ்வொரு சோதனையிலும், trace-இல் வரிசை கொண்ட முதல் command, அது வாசிப்பாக இருந்தாலும் capture செய்யப்படும். எனவே வாசிப்புகளுடன் தொடங்கும் சோதனைக்கும் ஒரு frame இருக்கும். ஒரு சோதனையின் கடைசி capture-க்குப் பிறகு வாசிப்புகள் வந்தால், சோதனை முடிவில் இன்னொரு capture எடுக்கப்படும். அது அந்த capture-இன் நேரத்துடன் குறிக்கப்பட்டு, அதை மாற்றியமைக்கும். Native app-இல் capture என்பது screenshot மற்றும் page source ஆகும்.

Push செய்யப்பட்ட screencast இல்லாதபோது (native app, Safari, Firefox), இந்த screenshots-இலிருந்தே filmstrip உருவாக்கப்படும். எனவே capture எடுக்காத command-உம், row screenshot மற்றும் A11y tree இல்லாமல், filmstrip-க்காக மட்டும் ஒன்றை எடுக்கலாம். `WebDriverWait` அனுப்பி, திருப்பித் தரும் ஒவ்வொரு command-உம் இப்படி எடுக்கும் (`NoSuchElementException` போன்று raise செய்யும் poll எதையும் எடுக்காது). கடைசி frame-இலிருந்து 200 ms (JavaScript adapter-இன் poll இடைவெளி) கடந்த பிறகு வரும் வேறு எந்த வாசிப்பும் இப்படி எடுக்கும். சோதனை முடிவு capture-உம் ஒரு frame தான், எனவே சோதனை முடியும் இடத்திலேயே filmstrip-உம் முடியும்.

மேலே விவரிக்கப்பட்ட command வரிசைகள், screenshots, selectors, console மற்றும் network-க்கு அப்பால், archive பின்வருவனவற்றையும் கொண்டிருக்கும்:

| Archive-இல் உள்ளவை | இயல்புநிலை | விலகுவது எப்படி |
|---|---|---|
| DOM time-travel - player படிப்படியாக மீண்டும் இயக்கும் mutation stream | இயக்கத்தில் | - |
| அடர்த்தியான filmstrip - `.webm`-க்குப் பதிலாக trace-இல் சேர்க்கப்படும் screencast frames | இயக்கத்தில் | `DEVTOOLS_FILMSTRIP=0` |
| A11y tree மற்றும் element overlay - capture செய்யப்பட்ட ஒவ்வொரு command-உடனும் படிக்கப்படும், ஒவ்வொன்றுக்கும் இரண்டு கூடுதல் round trips | இயக்கத்தில் | `DEVTOOLS_A11Y=0` |

Trace mode எந்த `.webm`-ஐயும் encode செய்வதில்லை, எனவே அதற்கு `ffmpeg` தேவையில்லை - frames *தான்* filmstrip.

**Export கோரப்படுவது process வெளியேறும்போது அல்ல, run முடியும்போது.** pytest `sessionfinish`-இல் கேட்கிறது. ஒரு script-இன் `disable()`, transport-ஐ மூடுவதற்கு முன்பே export செய்கிறது. எனவே window எப்போதாவது சம்பந்தப்பட்டதோ இல்லையோ, CI artifact-ஐப் பெறும்.

### எத்தனை archives, எவற்றை வைத்துக்கொள்வது {#how-many-archives-and-which-ones-to-keep}

இதை இரண்டு அமைப்புகள் தீர்மானிக்கின்றன. Trace mode-க்கு வெளியே இரண்டுக்கும் எந்த அர்த்தமும் இல்லை.

**Granularity** - run எத்தனை archives-ஐ எழுதும்:

| `--devtools-trace-granularity` | விளைவு |
|---|---|
| `session` (இயல்புநிலை) | முழு run-க்கும் ஒரு archive. |
| `test` | ஒவ்வொரு சோதனைக்கும் ஒரு archive. ஒவ்வொன்றும் அந்தச் சோதனைக்கே உரிய commands, console, network, DOM mutations, a11y trees மற்றும் screencast frames-ஐ மட்டுமே கொண்டிருக்கும். |

இங்கே வேண்டுமென்றே `spec` மதிப்பு இல்லை. இந்த adapter-இன் spec *என்பதே* அதன் சோதனைக் கோப்பு. எனவே மூன்றாவது பெயர், மேலே உள்ள இரண்டில் ஒன்றையே மறைமுகமாகக் குறிக்க முடியும்.

**Policy** - அந்த archives-இல் எவை வைத்துக்கொள்ளப்படும்:

| `--devtools-trace-policy` | விளைவு |
|---|---|
| `on` (இயல்புநிலை) | அனைத்தையும் வைத்துக்கொள்ளும். |
| `retain-on-failure` | தோல்வியடைந்தவற்றை மட்டும் வைத்துக்கொள்ளும். |
| `retain-on-first-failure`, `on-first-retry`, `on-all-retries`, `retain-on-failure-and-retries` | ஏற்கப்படும், ஆனால் தற்போது இவை **`retain-on-failure` போலவே சரியாக** நடந்துகொள்கின்றன. |

கடைசி நான்கும் இன்னும் retry-aware அல்ல. நீங்கள் எதிர்பார்த்த archive இல்லாததைக் கண்டு இதைக் கண்டுபிடிப்பதை விட, வெளிப்படையாகச் சொல்வதே நல்லது: இந்த adapter wire-இல் அனுப்பும் எதுவும் முயற்சி எண்ணைக் கொண்டிருக்கவில்லை. எனவே மீண்டும் முயற்சிக்கப்பட்ட சோதனை, தனது முந்தைய விளைவையே மேலெழுதுகிறது; retry தொடர்பான கேள்வியைக் கேட்கவே முடியாது. இல்லாததை இருப்பதாகக் காட்டுவதற்குப் பதிலாக, இந்தக் குறைபாட்டை backend பதிவு செய்கிறது. பின்னர் அதிக அர்த்தம் பெறக்கூடிய ஒரு பெயரில் `retain-on-failure` வேண்டுமெனில் மட்டுமே இவற்றில் ஒன்றைத் தேர்ந்தெடுங்கள்.

இரண்டும் இணைந்து செயல்படுகின்றன:

| Granularity | Policy | உங்களுக்குக் கிடைப்பது |
|---|---|---|
| `test` | `retain-on-failure` | தோல்வியடைந்த சோதனைகள் மட்டும். |
| `session` | `retain-on-failure` | அதில் ஏதேனும் தோல்வியடைந்திருந்தால், முழு run-இன் archive. |
| எதுவாயினும் | `on` | அனைத்தும். |

`test` granularity-இல் வைத்துக்கொள்ளப்படும் ஒவ்வொரு archive-உம் அதன் சோதனையின் பெயரைக் கொண்டிருக்கும் (`trace-<test>-<hash>.zip`). Hash, சோதனையின் nodeid-இலிருந்து எடுக்கப்படுகிறது, எனவே ஒரே title-ஐப் பகிரும் இரண்டு parametrised cases ஒன்றையொன்று மேலெழுத முடியாது. எதையும் வைத்துக்கொள்ளாத run எதையுமே எழுதாது - அதுதான் நோக்கம். உங்களிடம் மீதமிருக்கும் archives திறந்து பார்க்கத் தகுந்தவை மட்டுமே. மறுக்கப்பட்ட export என்பது தோல்வி அல்ல, policy சரியாக வேலை செய்வதைக் காட்டுகிறது.

ஒரு run-க்கு மட்டும் அவற்றை அமைக்க:

```bash
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

அல்லது project-ஐ clone செய்யும் பங்களிப்பாளர் யாரும் சொல்லப்படாமலேயே அதே வழியில் capture செய்யும்படி, அவற்றை commit செய்யுங்கள்:

```ini title="pytest.ini"
[pytest]
devtools_trace = true
devtools_trace_granularity = test
devtools_trace_policy = retain-on-failure
```

`pyproject.toml`-இல் உள்ள `[tool.pytest.ini_options]`-உம் இதே keys-ஐ ஏற்கும். கோப்பைத் திருத்தாமலேயே, ஒரு run-க்கு மட்டும் அவற்றில் ஒன்றை `pytest -o devtools_trace_policy=on tests/` மீறும். ஒவ்வொரு அமைப்பும் ஒவ்வொரு environment variable-உம் எதற்கானது என்ற விளக்கங்களுடன் கூடிய முழுமையான பதிப்பு, repo-வில் [`examples/selenium-py/pytest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py/pytest)-இல் உள்ளது.

சாதாரண script இதே இரண்டையும் keyword arguments ஆக அனுப்பும்:

```python title="login.py"
devtools.enable(trace_granularity='test', trace_policy='retain-on-failure')
```

**இவற்றில் ஏதேனும் ஒன்றை வெளிப்படையாகக் குறிப்பிட்டாலே trace mode தேர்ந்தெடுக்கப்படும்.** CLI flag, ini விருப்பத்தேர்வு மற்றும் `enable()` argument அனைத்தும் அதை உள்ளடக்குகின்றன. ஏனெனில் நேரலை mode-இல் policy-க்கோ granularity-க்கோ எந்த அர்த்தமும் இல்லை; mode இல்லாமல் ஒன்றை மட்டும் ஏற்றால், நீங்கள் கேட்டது அமைதியாகக் கைவிடப்படும். `DEVTOOLS_TRACE_POLICY` மற்றும் `DEVTOOLS_TRACE_GRANULARITY` வேண்டுமென்றே இப்படிச் **செய்வதில்லை**. Export செய்யப்பட்ட variable சூழல் சார்ந்தது; அதே shell-இல் வேறொரு script-க்காக அமைக்கப்பட்டிருக்கலாம். அதன் அடிப்படையில் ஒரு நேரலை run-ஐ trace mode-க்கு மாற்றினால், யாரும் இழக்கக் கேட்காத dashboard பறிபோய்விடும் - எனவே அவற்றை `DEVTOOLS_TRACE=1` உடன் சேர்த்துப் பயன்படுத்துங்கள். Export செய்யப்பட்ட trace அமைப்பைப் புறக்கணிக்கும் run, ஒருபோதும் தோன்றாத archive-ஐ நீங்களே கவனிக்கும்படி விடாமல், ஒரு எச்சரிக்கையைப் பதிவு செய்யும்.

pytest-இன் கீழ், வெளிப்படையான `devtools_trace` மதிப்பு, தனது சொந்த நிலையிலும் அதற்குக் கீழும் அந்த உள்ளடக்கத்தை மீறும். எனவே ini கோப்பில் policy அல்லது granularity commit செய்யப்பட்ட project-இலிருந்தும், `pytest -o devtools_trace=false` ஒரு நேரலை run-ஐப் பெறும். Command line (`--devtools-trace*` flags மற்றும் `-o`) ஒரு நிலை, ini கோப்பு அடுத்த நிலை. கீழே பொருந்தும் முதல் வரிசையே தீர்மானிக்கும்:

| Trace mode-ஐத் தீர்மானிப்பது | விளைவு |
|---|---|
| `--devtools-trace` | இயக்கத்தில் |
| `-o devtools_trace=<bool>` | அந்த மதிப்பு |
| `--devtools-trace-policy` / `--devtools-trace-granularity`, அல்லது இவற்றில் ஏதேனும் ஒன்றுக்கு `-o` | இயக்கத்தில் |
| ini கோப்பில் `devtools_trace` | அந்த மதிப்பு |
| ini கோப்பில் ஒரு policy அல்லது granularity | இயக்கத்தில் |
| `DEVTOOLS_TRACE` | மேலே உள்ளவை எதுவும் தீர்மானிக்காதபோது `enable()` இதைப் படிக்கும் |

"trace off"-க்கு flag இல்லை. எனவே command line அதைச் சொல்லும் வழி `-o devtools_trace=false` தான். Trace mode இல்லாமல் விடப்பட்ட policy அல்லது granularity-க்கு எந்த விளைவும் இல்லை, அது தானாக capture-ஐ இயக்காது. Run அதைப் பெயரிட்டு ஒரு எச்சரிக்கையைப் பதிவு செய்யும்.

</TabItem>
</Tabs>

### Trace-ஐப் பார்த்தல் {#viewing-the-trace}

எந்த trace `.zip`-ஐயும் first-party player-இல் திறக்கலாம் — அதே DevTools UI, ஒரு தனி **player** mode-இல்:

```bash
npx show-trace path/to/trace.zip      # adapter-ஐ நிறுவும் ஒரு project-இல்
npx show-trace test-results/          # ஒவ்வொரு சோதனைக்குமான zips கொண்ட கோப்புறை, சோதனை வாரியாகப் பட்டியலிடப்படும்
pnpm show-trace path/to/trace.zip     # devtools monorepo-விலிருந்து
```

`show-trace` bin, `@wdio/selenium-devtools` உடன் வருகிறது. எனவே அதை நிறுவும் எந்த project-இலும் கூடுதல் dependency இல்லாமலேயே அது கிடைக்கும். Python project எந்த JavaScript adapter-ஐயும் நிறுவுவதில்லை. ஆனால் adapter ஏற்கனவே உங்களுக்காகப் பெறும் backend உடனும் அதே player வருகிறது: `npx -p @wdio/devtools-backend show-trace path/to/trace.zip`.

Selenium adapter ஒவ்வொரு screenshot-உடனும் பக்கத்தின் **DOM mutation stream**-ஐயும், ஒவ்வொரு command-க்குமான element / accessibility snapshot-ஐயும் capture செய்கிறது. அதனால் Selenium trace, player-இன் முழு அம்சத் தொகுப்பையும் இயக்குகிறது — DOM time-travel, A11y tab மற்றும் pick-locator overlay, Copy-for-LLM கொண்ட Transcript tab, Cucumber Feature → Scenario → Step nesting, மற்றும் நகர்த்திப் பார்க்கக்கூடிய timeline. Python trace-உம் அதே mutation stream-ஐயும் per-action snapshot-ஐயும் கொண்டிருக்கும் (அங்கே element / a11y வாசிப்பு trace mode-இல் மட்டுமே, இயல்பாக இயக்கத்தில் இருக்கும்). pytest-இல் இணையான ஒன்று இல்லாத ஒரே அம்சம் Gherkin nesting மட்டுமே.

Trace ஒரு portable NDJSON schema-வைப் பயன்படுத்துகிறது. எனவே அதே `.zip` (அல்லது directory) மற்ற இணக்கமான trace viewers-இலும் திறக்கும். முழு வழிகாட்டலுக்கு **[Trace Player](/docs/devtools/trace-player)** பக்கத்தைப் பாருங்கள்.

எதையும் நிறுவாமல் ஒரு trace-ஐத் திறக்கவோ, அதற்கான link-ஐப் பகிரவோ, [trace.webdriver.io](https://trace.webdriver.io)-இல் உள்ள [hosted player](/docs/devtools/trace-player#hosted-player)-ஐப் பயன்படுத்துங்கள். அது உங்கள் browser tab-இலேயே zip-ஐ parse செய்கிறது, எதையும் upload செய்வதில்லை. `?trace=<url>` மூலம் ஒரு URL-இலிருந்து zip-ஐத் திறக்கும். ஒரு [link](/docs/devtools/trace-player#links), திறக்க வேண்டிய action மற்றும் tab-ஐயும் குறிப்பிடலாம்.

## பொது API {#public-api}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure(opts)             // runtime விருப்பத்தேர்வுகளை அமைக்கும் (மேலே பாருங்கள்)
DevTools.startTest(name, meta?)      // பெயரிடப்பட்ட சோதனை எல்லையைக் குறிக்கும் (சாதாரண Node scripts-க்கு மட்டும்)
DevTools.endTest('passed'|'failed'|'skipped'|'pending')
```

Mocha / Jest / Cucumber-இன் கீழ், plugin runner-இன் வாழ்க்கைச் சுழற்சியைத் தானாக hook செய்கிறது. எனவே `startTest` / `endTest`-ஐக் கைமுறையாக அழைக்கத் தேவையில்லை - அழைத்தால் இரட்டை வரிசைகள் உருவாகும்.

</TabItem>
<TabItem value="python" label="Python">

```python
import selenium_devtools as devtools

devtools.enable()                     # இணைத்து instrument செய்யும்; idempotent
devtools.disable()                    # நிறுத்தும்; இருமுறை அழைப்பதும் பாதுகாப்பானது
devtools.wait_for_dashboard_close()   # window மூடப்படும்வரை காத்திருக்கும்
devtools.get_capturer()               # நேரலை SessionCapturer, அல்லது None
devtools.dashboard_url()              # dashboard வழங்கப்படும் URL
devtools.export_trace()               # trace archive-ஐ இப்போதே எழுதும் (trace mode-க்கு மட்டும்)
```

`enable()` விருப்பத்தேர்வான `host` மற்றும் `port`-உடன், keyword arguments-ஐயும் ஏற்கும்:

```python
devtools.enable(trace=True)                            # ஒரு trace.zip-ஐ எழுதும்; எந்த window-உம் திறக்காது
devtools.enable(trace=True, filmstrip=False)           # ... அடர்த்தியான filmstrip இல்லாமல்
devtools.enable(trace=True, a11y=False)                # ... per-action element / a11y வாசிப்பு இல்லாமல்
devtools.enable(trace_granularity='test')              # ... ஒவ்வொரு சோதனைக்கும் ஒரு archive (trace=True-ஐ உள்ளடக்கும்)
devtools.enable(trace_policy='retain-on-failure')      # ... தோல்வியடைந்தவற்றை மட்டும் வைத்துக்கொள்ளும் (trace=True-ஐ உள்ளடக்கும்)
```

`filmstrip` மற்றும் `a11y` trace mode-க்கு மட்டுமே பொருந்தும்; ஒவ்வொன்றும் இயல்பாக இயக்கத்தில் இருக்கும் (`DEVTOOLS_FILMSTRIP` / `DEVTOOLS_A11Y` environment-இலிருந்து இதையே அமைக்கும்). `trace` குறிப்பிடப்படவில்லையெனில் `DEVTOOLS_TRACE`-க்கு மாறும். `trace_granularity` மற்றும் `trace_policy`, `DEVTOOLS_TRACE_GRANULARITY` / `DEVTOOLS_TRACE_POLICY`-க்கு மாறும். இவற்றில் ஏதேனும் ஒன்றை அனுப்பினாலே trace mode இயங்கும் - [எத்தனை archives, எவற்றை வைத்துக்கொள்வது](#how-many-archives-and-which-ones-to-keep)-ஐப் பாருங்கள். ஏற்கப்பட்ட தொகுப்புக்கு வெளியே உள்ள மதிப்பு, பின்னர் காணாமல் போன கோப்பாகக் கண்டறியப்படுவதற்குப் பதிலாக, எச்சரித்துவிட்டு இயல்புநிலைக்கு மாறும்.

pytest-இன் கீழ், plugin இவை அனைத்தையும் `--devtools` / `--devtools-trace` (அல்லது பொருந்தும் ini விருப்பத்தேர்வு, அல்லது `DEVTOOLS_ENABLE=1`) மூலம் இயக்குகிறது. சோதனை எல்லைகள் pytest-இன் சொந்த hooks-இலிருந்து வருகின்றன - அழைக்க வேண்டிய `startTest` / `endTest`-க்கு இணையான ஒன்று இல்லை.

</TabItem>
</Tabs>

## எடுத்துக்காட்டுகள் {#examples}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

வேலை செய்யும் எடுத்துக்காட்டுகள், repo-வின் மேல்நிலை `examples/` directory-இல் உள்ளன. Workspace-ஐ ஒருமுறை build செய்து (`pnpm install && pnpm build`), பிறகு repo root-இலிருந்து இயக்குங்கள். `pnpm demo:selenium` இயல்புநிலை (Cucumber) எடுத்துக்காட்டை இயக்கும். ஒவ்வொரு runner-க்குமான வகைகள்:

| Directory | Runner | Command |
|-----------|--------|---------|
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha | `pnpm --filter @wdio/selenium-devtools example:mocha` |
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha + allure-mocha | `pnpm --filter @wdio/selenium-devtools example:mocha:allure` |
| [`examples/selenium-js/jest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/jest) | Jest | `pnpm --filter @wdio/selenium-devtools example:jest` |
| [`examples/selenium-js/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/cucumber) | Cucumber | `pnpm demo:selenium` |
| [`examples/selenium-js/mobile/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mobile) | Appium-இல் Mocha | `pnpm demo:selenium:mobile` |

</TabItem>
<TabItem value="python" label="Python">

Python எடுத்துக்காட்டுகள் [`examples/selenium-py/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py)-இல் உள்ளன. Adapter-ஐ நிறுவி, workspace-ஐ ஒருமுறை build செய்யுங்கள் (backend இருக்கும்படி `pnpm install && pnpm build`). பிறகு repo root-இலிருந்து இயக்குங்கள். Demos வெறும் `python3`-ஐ இயக்குகின்றன, எனவே adapter அந்த interpreter-இலேயே நிறுவப்பட வேண்டும்: `python3 -m venv .venv && source .venv/bin/activate && pip install -e packages/selenium-devtools-py`.

| எடுத்துக்காட்டு | காட்டுவது | Command |
|---|---|---|
| `scripts/web_form.py` | மூன்று வரி சாதாரண-script அமைப்பு | `pnpm demo:python` |
| `scripts/login.py` | நீண்ட script: navigation, form நிரப்புதல், assertions | `pnpm demo:python:login` |
| `mobile/android/`, `mobile/ios/` | Appium: Android Clock app, அல்லது `DEVTOOLS_MOBILE_PLATFORM=ios` உடன் iOS Settings (முதலில் `pip install -r examples/selenium-py/requirements-mobile.txt`) | `pnpm demo:python:mobile` |
| `pytest/` | ஒரு class மற்றும் module-நிலை சோதனையுடன் pytest. கூடவே, `devtools = true`-ஐ commit செய்து, மற்ற ஒவ்வொரு அமைப்பும் என்ன செய்கிறது என்பதை comments-இல் விளக்கும் ஒரு `pytest.ini`. இது நேரலையாக இயங்கும். `DEVTOOLS_MODE=trace`, எடுத்துக்காட்டின் சொந்த `conftest.py` வழியாக, தோல்வியடையும் ஒவ்வொரு சோதனைக்கும் ஒரு archive என்ற முறைக்கு மாற்றும் (adapter தானே `DEVTOOLS_MODE`-ஐப் படிப்பதில்லை) | `pnpm demo:python:pytest` |

</TabItem>
</Tabs>

## அம்சங்கள் {#features}

இரண்டு மொழிகளிலும், Selenium adapter WebdriverIO-வின் அதே DevTools UI அனுபவத்தை வழங்குகிறது. கீழே உள்ள ஒவ்வொரு அம்சமும், அம்சம் வாரியான config எதுவும் இல்லாமல் தானாக capture செய்யப்படும் — JavaScript-இல் அடிப்படை `DevTools.configure({})`, அல்லது Python-இல் `pytest --devtools` போதும். Console மற்றும் network, Selenium-இன் BiDi handlers வழியாக stream ஆகின்றன; JavaScript-இல் injected-collector மாற்று வழியும் உண்டு. Links ஒவ்வொரு அம்சத்தின் முழுக் குறிப்புக்கும் செல்கின்றன.

- **[ஊடாடும் சோதனை மறு இயக்கம் & காட்சிப்படுத்தல்](/docs/devtools/wdio/interactive-test-rerunning)** - நேரலை browser முன்னோட்டங்கள், ஒவ்வொரு command-க்குமான screenshots, ஒரே click-இல் சோதனை/suite மறு இயக்கம்
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** - தோல்வியடையும் சோதனையின் snapshot-ஐ எடுத்து, மீண்டும் இயக்கி, இரண்டு runs-ஐயும் பக்கவாட்டில் ஒப்பிடுங்கள்
- **[பல Framework ஆதரவு](/docs/devtools/wdio/multi-framework-support)** - JavaScript-இல் Mocha, Jest, Cucumber அல்லது சாதாரண script-ஐயும், Python-இல் pytest அல்லது சாதாரண script-ஐயும் தானாகக் கண்டறியும்
- **[Console Logs](/docs/devtools/wdio/console-logs)** - Browser console output-ஐ capture செய்து ஆய்வு செய்யுங்கள்
- **[Network Logs](/docs/devtools/wdio/network-logs)** - API அழைப்புகள் மற்றும் network செயல்பாட்டைக் கண்காணியுங்கள்
- **[Metadata](/docs/devtools/wdio/metadata)** - ஒவ்வொரு browser session-க்குமான session capabilities, environment மற்றும் நேரங்கள்
- **[TestLens](/docs/devtools/wdio/testlens)** - எந்த command-இலிருந்தும், அதைத் தூண்டிய source வரிக்குத் தாவுங்கள்
- **[Session Screencast](/docs/devtools/wdio/screencast)** - Browser sessions-இன் தானியங்கி video பதிவு
- **Navigation timings** - ஒவ்வொரு navigation command-க்குப் பிறகும், load / DOM-ready / response நேரங்கள், resource எண்ணிக்கைகள், cookies மற்றும் document தகவல்கள் அந்த command வரிசையுடன் இணைக்கப்படும். வரிசையின் சுருக்கம், load நேரத்தை இரண்டு தசம இடங்களுடன் milliseconds-இல் காட்டும், எ.கா. `246.40 ms`. முழுத் துல்லிய நேரங்கள் வரிசையின் performance தரவில் இருக்கும்
- **[Trace Mode](/docs/devtools/wdio/trace-mode)** - எடுத்துச் செல்லக்கூடிய `trace.zip`-ஐ உருவாக்கும் headless capture (UI window இல்லை). இரண்டு மொழிகளிலும் கிடைக்கும்; இரண்டிலும் ஒவ்வொரு சோதனைக்குமான பிரிப்பும் தக்கவைப்பும் உண்டு (JavaScript-இல் `traceGranularity` / `tracePolicy`; Python-இல் `--devtools-trace-granularity` / `--devtools-trace-policy`). ஒவ்வொரு சோதனைக்குமான `screenshot` / `video` மற்றும் inline Allure இணைப்பு JavaScript-க்கு மட்டுமே; [Trace mode](#trace-mode)-ஐப் பாருங்கள்

JavaScript-இல், சொந்த விருப்பத்தேர்வுகளைக் கொண்ட ஒரே அம்சம் screencast தான் ([Configuration விருப்பத்தேர்வுகள்](#configuration-options)-ஐப் பாருங்கள்):

```js
DevTools.configure({ screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 } })
```

Python-இல், run-இன் சொந்த output-உம் Console tab-ஐச் சென்றடையும்: Python `logging` பதிவுகள் (selenium மற்றும் adapter-இன் பதிவுகள்), மற்றும் சோதனையின் `print()` output. இது tee செய்யப்படுவதால், உங்கள் terminal-இலும் தொடர்ந்து காட்டப்படும்.

Python-இல் screencast-க்கு எந்த configuration-உம் தேவையில்லை: Chrome, CDP வழியாக frames-ஐ stream செய்கிறது. மற்ற browsers ஒவ்வொரு command-இன் screenshot-க்கு மாறுகின்றன. `.webm`-ஐ encode செய்ய `PATH`-இல் `ffmpeg` தேவை. Trace mode-இல் அதே frames, `.webm`-க்குப் பதிலாக archive-இன் அடர்த்தியான filmstrip ஆகின்றன. எனவே எதுவும் encode செய்யப்படுவதில்லை, `ffmpeg` தேவையில்லை. Push செய்யப்பட்ட stream இல்லாதபோது, அந்த filmstrip, capture செய்யப்பட்ட commands-இன் screenshots-இலிருந்தும், அதிகபட்சம் 200 ms-க்கு ஒருமுறை நடக்கும் wait polls மற்றும் வாசிப்புகளிலிருந்தும் உருவாக்கப்படும் ([Trace mode](#trace-mode)-ஐப் பாருங்கள்).

## இது எப்படி வேலை செய்கிறது {#how-it-works}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Import நேரத்தில், plugin `selenium-webdriver`-இன் `Builder`, `WebDriver` மற்றும் `WebElement` prototypes-ஐ patch செய்கிறது:

- **`Builder.build()`** - உருவாக்கம் முடிந்ததும், driver session capturer-உடன் பதிவு செய்யப்படுகிறது. DevTools backend ஒரு தனித்த child process-இல் தொடங்கப்படுகிறது.
- **ஒவ்வொரு பொது `WebDriver` / `WebElement` method-உம்** - command capture உடன் wrap செய்யப்படுகிறது (args + result + screenshot + call source).
- **`WebDriver.quit()`** - அசல் quit இயங்குவதற்கு முன், await செய்யப்படும் ஒரு cleanup hook, screencast encoding, WebSocket buffer மற்றும் இறுதி metadata-வை flush செய்கிறது.

BiDi கிடைக்கும்போது (Chrome ≥114), console logs, JavaScript exceptions மற்றும் network events, Selenium BiDi handlers வழியாக நேரடியாக stream ஆகின்றன. இல்லையெனில், plugin ஒரு injected browser-side collector script-க்கு மாறுகிறது. அதனால் Safari அல்லது Appium session-உம், பக்கத்தின் சொந்த இரண்டு மூலங்களிலிருந்து ஒவ்வொரு request-ஐயும் பட்டியலிடும். ஒரு `fetch` / `XMLHttpRequest` அழைப்பு collector-இன் patch வழியாகச் சென்று, அதன் method, headers, status மற்றும் body-ஐக் கொண்டிருக்கும். மற்ற ஒவ்வொரு load-உம் (document, scripts, styles, images, fonts) பக்கத்தின் Resource Timing buffer-இலிருந்து, அதன் நேரம் மற்றும் அளவுடன் வருகிறது. ஆனால் headers அல்லது body இருக்காது; Safari-இல் status-உம் இருக்காது. அத்தகைய ஒவ்வொரு வரிசையிலும் Network tab இதைக் குறிப்பிடும்.

ஒரு `driver.wait()` என்பது, அது எதற்காகக் காத்திருந்ததோ அதன் பெயரைக் கொண்ட ஒரே வரிசையாகும். ஒவ்வொரு poll-க்கும் தனி வரிசை இல்லாமல், அதன் condition அனுப்பிய commands அதன் கீழ் nest செய்யப்படுகின்றன; [Waits](/docs/devtools/wdio/trace-mode#waits)-ஐப் பாருங்கள்.

Page-side collector, BiDi (`script.addPreloadScript`) மூலம் document தொடக்கத்திலேயே பதிவு செய்யப்படுகிறது. எனவே ஒவ்வொரு பக்கமும், தனது சொந்த script எதுவும் இயங்குவதற்கு முன்பே தன்னை instrument செய்துகொள்கிறது. BiDi இல்லாதபோது, ஒவ்வொரு navigation-க்குப் பிறகும் ஒரு `<script>`-ஐ inject செய்யும் வழிக்கு மாறுகிறது. அது பக்கத்தின் **DOM mutation stream**-ஐயும், ஒவ்வொரு command-க்குமான element / accessibility snapshot-ஐயும் பதிவு செய்கிறது. அதனால், ஒவ்வொரு படியிலும் நேரலை DOM-ஐ மீண்டும் உருவாக்கத் தேவையான அளவு தகவல் trace-இல் இருக்கும் (ஒவ்வொரு navigation-க்குமான mapping). Screenshot-மட்டுமான replay-க்குப் பதிலாக, player-இன் DOM time-travel மற்றும் A11y tab-ஐ இயக்குவது இதுவே.

</TabItem>
<TabItem value="python" label="Python">

Patch செய்ய prototypes இல்லை. எனவே Python adapter, ஒவ்வொரு command-உம் செல்லும் ஒரே method-ஐயும், selenium-இன் wait loop-ஐயும் wrap செய்கிறது:

- **`WebDriver.execute()`** - ஒவ்வொரு command-உம் செல்லும் ஒரே குறுகிய வழி. Element methods-உம் இதற்கே ஒப்படைக்கின்றன (`self._parent.execute`). எனவே element classes-ஐத் தொடாமலேயே, `click`, `send_keys` மற்றும் `text` அதே wrapper மூலம் capture செய்யப்படுகின்றன.
- **`WebDriverWait.until()` / `until_not()`** - wait என்பது client-side loop; `execute` அதை அதன் polls ஆக மட்டுமே பார்க்கிறது. எனவே இதுவும் patch செய்யப்படுகிறது: அது எதற்காகக் காத்திருந்ததோ அதன் பெயரைக் கொண்ட ஒரே வரிசையாக மாறுகிறது. அதன் condition அனுப்பிய commands அதன் கீழ் nest செய்யப்படுகின்றன. Timeout ஆன wait, `TimeoutException`-ஐக் கொண்ட தோல்வியடைந்த வரிசையாகும். [Waits](/docs/devtools/wdio/trace-mode#waits)-ஐப் பாருங்கள்.
- **Session அமைப்பு** - முதல் உண்மையான command-இல் driver பதிவு செய்யப்படுகிறது, metadata அனுப்பப்படுகிறது, BiDi, collector மற்றும் screencast தயார் செய்யப்படுகின்றன.
- **`quit()`** - Session நிறுத்தப்படுவதற்கு முன்பே இடைமறிக்கப்படுகிறது. எனவே driver இன்னும் இருக்கும்போதே screencast encode செய்யப்பட்டு, இறுதி frames flush செய்யப்படுகின்றன.

Console, JavaScript exceptions மற்றும் network, selenium-இன் BiDi layer (4.44+) வழியாக stream ஆகின்றன. `newSession` request-இல் `webSocketUrl` capability-ஐ inject செய்வதன் மூலம் adapter உங்களுக்காக இதை இயக்குகிறது. Driver எந்த BiDi-ஐயும் வெளிப்படுத்தாத இடங்களில் (Safari, மற்றும் Appium வழங்கும் ஒவ்வொரு session), injected page collector, பக்கத்தின் சொந்த இரண்டு மூலங்களிலிருந்து Network tab-ஐ நிரப்புகிறது. ஒரு `fetch` / `XMLHttpRequest` அழைப்பு அதன் patch வழியாகச் சென்று, method, headers, status மற்றும் body-ஐக் கொண்டிருக்கும். மற்ற ஒவ்வொரு load-உம் document-இன் Resource Timing buffer-இலிருந்து, அதன் நேரம் மற்றும் அளவுடன் வருகிறது. ஆனால் headers அல்லது body இருக்காது; Safari-இல் status-உம் இருக்காது.

**DOM mutation stream**, JavaScript-இல் உள்ள அதே browser-side collector-இலிருந்து வருகிறது. BiDi மூலம் document தொடக்கத்திலேயே அது பதிவு செய்யப்படுவதால், ஒரு பக்கம் தனது சொந்த script எதுவும் இயங்குவதற்கு முன்பே தன்னை instrument செய்துகொள்கிறது. BiDi முடக்கப்பட்டிருந்தால் (`DEVTOOLS_BIDI=0`), collector ஒவ்வொரு document-க்கும் ஒரு `<script>` மூலம் inject செய்யப்படுகிறது. Chrome-இல், screencast-ஐ browser தனக்கென உள்ள ஒரு CDP websocket வழியாக push செய்கிறது — இது session-இன் command channel-இலிருந்து தனியானது. Selenium session thread-safe அல்லாதபோதும் உண்மையான frame stream-ஐப் பாதுகாப்பானதாக்குவது இதுவே.

</TabItem>
</Tabs>

## Mobile (Appium) {#mobile-appium}

இரண்டு மொழிகளிலும், Appium sessions நேரலை mode மற்றும் trace mode இரண்டிலும் capture செய்யப்படுகின்றன. Mobile-browser session, desktop session போலவே capture செய்யப்படுகிறது. ஒரு native app, DOM இல்லாமல், platform-இன் XML tree-இலிருந்து commands, screenshots மற்றும் element தரவைப் பெறுகிறது. Trace mode-இல், ஒவ்வொரு action-இன் element பட்டியலும் accessibility tree-உம், அதன் screenshot-உடன் படிக்கப்படும் app-இன் page source-இலிருந்து உருவாக்கப்படுகின்றன. iOS-இல் capture-இன் பெரும்பாலான செலவு இதுவே. Python adapter page source-ஐ dashboard backend-க்கு அனுப்புகிறது; trace-ஐ எழுதும்போது backend அவற்றை உருவாக்குகிறது. இந்த adapter தொடக்க capabilities-இலிருந்தே முடிவெடுக்கிறது. எனவே ஒரு hybrid app-இன் webview பகுதி, இன்னும் native-ஆக இருப்பது போலவே capture செய்யப்படுகிறது (context switches-ஐப் பின்தொடர்வது WebdriverIO service மட்டுமே).

Build செய்யப்பட்ட devtools repo checkout-இன் root-இலிருந்து, `pnpm demo:selenium:mobile` (JavaScript) அல்லது `pnpm demo:python:mobile` (Python) மூலம் முயற்சி செய்யுங்கள் (அமைப்புப் படிகள் [ஒரு எடுத்துக்காட்டை இயக்குதல்](/docs/devtools/mobile#running-an-example)-இல் உள்ளன). `DEVTOOLS_MOBILE_PLATFORM=ios` iOS spec-ஐ இயக்கும். `DEVTOOLS_MOBILE=web` சாதனத்தின் சொந்த browser-ஐ இயக்கும். முன்நிபந்தனைகள் [`examples/MOBILE.md`](https://github.com/webdriverio/devtools/blob/main/examples/MOBILE.md)-இல் உள்ளன. முழு mobile குறிப்புக்கு [Mobile Testing பக்கத்தைப்](/docs/devtools/mobile) பாருங்கள். Session `appium:intercept: true`-ஐ அமைத்து, Appium appium-interceptor plugin-ஐ இயக்கும்போது, native app-இன் network capture செய்யப்படும்; [Native app network](/docs/devtools/mobile#native-app-network)-ஐப் பாருங்கள்.

## வரம்புகள் {#limitations}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| வரம்பு | விவரம் |
|-----------|--------|
| Cucumber leaf-step rerun | Cucumber-இன் `--name` filter, தனிப்பட்ட Gherkin steps-ஐ அல்ல, scenarios-ஐயே குறிவைக்கிறது. Cucumber-இன் கீழ் dashboard-இன் per-step rerun முடக்கப்பட்டுள்ளது. |
| Headless mode எச்சரிக்கை | `headless: true`, `--headless=old`-ஐச் செருகுகிறது. `--headless=new`, screencast-இல் முழுவதும் கருப்பான CDP frames-ஐ உருவாக்குகிறது. |
| ஆரம்ப viewport | முதல் navigation முடிந்து, browser-side collector உண்மையான viewport-ஐத் தெரிவிக்கும்வரை, dashboard-இன் snapshot iframe 1280×800-க்கு மாறும். |
| இணை workers | Jest/Vitest worker processes ஒவ்வொன்றும் plugin-ஐ load செய்து, தனி run ஆகத் தகவல் அனுப்புகின்றன. எனவே dashboard சமீபத்திய worker-இன் நிலையை மட்டுமே வைத்திருக்கும். ஒரே dashboard run-க்கு, தொடர்ச்சியாக (`--runInBand`) இயக்குங்கள். |
| நேரலை mode-இல் Safari | Safari, செயற்கையாக உருவாக்கப்பட்ட input-ஐ முன்னால் உள்ள window-க்கு மட்டுமே வழங்குகிறது; ஆனாலும் வெற்றி என்றே தெரிவிக்கிறது. எனவே வேறொரு window முன்னால் இருக்கும்போது அனுப்பப்படும் input எங்கும் சென்றடையாது. Safari-இல், plugin dashboard-ஐ browser-க்குப் பின்னால் திறந்து, ஒவ்வொரு element click, key input, clear அல்லது submit-க்கும் முன்பு session-இன் சொந்த window-ஐ முன்னால் கொண்டுவருகிறது. Trace mode எந்த window-ஐயும் திறப்பதில்லை, அதனால் பாதிக்கப்படாது. |

</TabItem>
<TabItem value="python" label="Python">

| வரம்பு | விவரம் |
|-----------|--------|
| ஒவ்வொரு சோதனைக்குமான screenshot, video அல்லது Allure இணைப்பு இல்லை | ஒவ்வொரு சோதனைக்குமான **trace archives** ஆதரிக்கப்படுகின்றன (`--devtools-trace-granularity test`). ஆனால் JavaScript adapter-இன் per-test `screenshot` மற்றும் `video` விருப்பத்தேர்வுகளுக்கும், அதன் inline `allure-js-commons` இணைப்புக்கும் Python-இல் இணையானவை இல்லை - archives தான் artifacts. |
| Retry-aware தக்கவைப்பு குறைவாகவே செயல்படும் | `retain-on-first-failure`, `on-first-retry`, `on-all-retries` மற்றும் `retain-on-failure-and-retries` ஏற்கப்படுகின்றன, ஆனால் `retain-on-failure` போலவே சரியாக நடந்துகொள்கின்றன: wire-இல் உள்ள எதுவும் முயற்சி எண்ணைக் கொண்டிருக்கவில்லை. எனவே மீண்டும் முயற்சிக்கப்பட்ட சோதனை, தனது முந்தைய விளைவையே மேலெழுதுகிறது. இந்தக் குறைபாட்டை backend பதிவு செய்கிறது. |
| ஒவ்வொரு mode-இலும் Node தேவை | Backend ஒரு Node application - அது page collector-ஐ வழங்குகிறது, event stream-ஐக் கொண்டுசெல்கிறது, trace archive-ஐ உருவாக்குகிறது. எனவே எந்த window-உம் திறக்காத trace mode-இலும், Node.js 22.23.4+, 24.22.1+ அல்லது 26.15.1+ இருக்க வேண்டும். Adapter உங்களுக்காக அதைக் கண்டறியும் அல்லது தொடங்கும். |
| Browser விருப்பத்தேர்வுகள் உங்கள் பொறுப்பு | `headless` விருப்பத்தேர்வு இல்லை. வழக்கம்போல selenium-இன் சொந்த `Options` object மூலம் Chrome-ஐ configure செய்யுங்கள். |
| நேரலை-mode video-க்கு ffmpeg தேவை | `PATH`-இல் `ffmpeg` இல்லையெனில், `.webm` encode பிழையாக அல்லாமல், ஒரு எச்சரிக்கையுடன் தவிர்க்கப்படும். Trace mode எதையும் encode செய்வதில்லை - அதன் frames filmstrip-க்குச் செல்கின்றன - எனவே அதற்கு ஒருபோதும் ffmpeg தேவையில்லை. |

</TabItem>
</Tabs>