---
id: debug-appium-tests
title: Appium சோதனைகளை பிழைத்திருத்தம் செய்தல்
description: "Appium சோதனை ஓட்டத்தை படிப்படியாகப் பதிவு செய்யுங்கள். திரையை மாற்றும் ஒவ்வொரு படிக்குப் பிறகும் ஒரு ஸ்கிரீன்ஷாட்டும் app-இன் element tree-யும் பதிவாகும். சோதனை தோல்வியடைந்த பிறகு அதை மீண்டும் இயக்கிப் பாருங்கள். இது Android, iOS இரண்டிலும், உங்கள் கணினியிலும் CI-யிலும் வேலை செய்யும்."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

தோல்வியடையும் Appium சோதனை உங்களுக்கு ஒரு பிழையைத் தருகிறது. உதாரணமாக `NoSuchElementError` அல்லது நேரம் முடிந்த ஒரு wait. ஆனால் அந்தத் தருணத்தில் திரை என்ன காட்டியது, அதில் எந்த elements இருந்தன என்பதை அது சொல்வதில்லை. [WebdriverIO DevTools](/docs/devtools) ஒரு Appium சோதனை ஓட்டத்தைப் படிப்படியாகப் பதிவு செய்கிறது. ஒவ்வொரு command-ஐயும் அதன் arguments மற்றும் முடிவுடன் பதிவு செய்கிறது. திரையை மாற்றக்கூடிய ஒவ்வொரு command-க்குப் பிறகும் (tap, தட்டச்சு, swipe) ஒரு ஸ்கிரீன்ஷாட்டைப் பதிவு செய்கிறது. native app-இல் அந்த நேரத்தில் app கொண்டிருந்த element tree-யையும் பதிவு செய்கிறது. ஓட்டம் முடிந்த பிறகு பதிவை மீண்டும் இயக்கிப் பார்க்கலாம். எனவே சோதனையை மீண்டும் இயக்காமலேயே அது ஏன் தோல்வியடைந்தது என்பதை அறியலாம்.

இது WebdriverIO, Selenium (JavaScript), Nightwatch, Appium client உடன் கூடிய Python ஆகியவற்றுடன் வேலை செய்கிறது. Android, iOS இரண்டிலும் native apps, hybrid apps, மொபைல் உலாவிகள் ஆகியவற்றுக்குப் பொருந்தும். இது உங்கள் கணினியிலும் உங்கள் CI-யிலும் இயங்குகிறது. பதிவு என்பது நீங்கள் வைத்துக்கொள்ளக்கூடிய ஒரு கோப்பு.

## ஒரு பதிவில் என்ன உள்ளது {#what-a-recording-contains}

| Session | ஒவ்வொரு படியிலும் உள்ளவை |
| --- | --- |
| **Native app** | command, அதன் ஸ்கிரீன்ஷாட், app-இன் page source-இலிருந்து படிக்கப்பட்ட element tree மற்றும் accessibility tree |
| **மொபைல் உலாவி** (Android-இல் Chrome, iOS-இல் Safari) | command, அதன் ஸ்கிரீன்ஷாட், பக்கத்தின் DOM, console மற்றும் network requests |
| **Hybrid app** | native படிகள் app ஆகப் பதிவாகும். WebdriverIO-வில் webview படிகள் பக்கமாகப் பதிவாகும், ஆனால் படிவாரியான element தரவு இருக்காது. மற்ற adapters webview படிகளை native ஆகப் பதிவு செய்கின்றன |

ஒரு native app-க்கு DOM அல்லது console இல்லை. Appium network நிகழ்வுகளையும் வழங்குவதில்லை. ஒரு native Android app-இன் requests-ஐப் பட்டியலிட, [Native app network](/docs/devtools/mobile#native-app-network)-இல் விவரிக்கப்பட்டுள்ளபடி appium-interceptor plugin-ஐச் சேர்க்கவும். ஒவ்வொரு adapter-உம் எதைப் பதிவு செய்கிறது என்ற முழுப் பட்டியல் [Mobile Testing](/docs/devtools/mobile) பக்கத்தில் உள்ளது.

## DevTools-ஐ அமைத்தல் {#set-up-devtools}

கீழே உள்ள அமைப்பு **trace mode**-இல் பதிவு செய்கிறது. இது ஒவ்வொரு சோதனைக்கும் மீண்டும் இயக்கக்கூடிய ஒரு trace-ஐ எழுதுகிறது, தோல்வியடைந்த சோதனைகளை மட்டும் வைத்துக்கொள்கிறது. Nightwatch மட்டும் ஒவ்வொரு session-க்கும் ஒன்றை எழுதி அனைத்தையும் வைத்துக்கொள்கிறது. native படிகளுக்கு element tree கிடைப்பது trace mode-இல் மட்டுமே. வழக்கம்போல Appium-ஐத் தொடங்குங்கள். எடுத்துக்காட்டுகள் அது `127.0.0.1:4723`-இல் கேட்பதாகக் கருதுகின்றன.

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

`'wdio:enforceWebDriverClassic': true` தேவைப்படுகிறது. ஏனெனில் DevTools பயன்படுத்தும் ஒவ்வொரு command-ஐயும் Appium-இன் BiDi ஆதரவு செயல்படுத்துவதில்லை. அனைத்து விருப்பங்களும் [WebdriverIO DevTools](/docs/devtools/wdio) பக்கத்தில் உள்ளன.

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npm install @wdio/selenium-devtools --save-dev
```

உங்கள் சோதனைக் கோப்புகள் driver-ஐ உருவாக்கும் முன் import செய்யும் ஒரு module-இல் adapter-ஐ அமைக்கவும்:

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

Mocha, Jest, Cucumber ஆகியவை கூடுதல் அமைப்பு இல்லாமல் வேலை செய்கின்றன. அனைத்து விருப்பங்களும் [Selenium DevTools](/docs/devtools/selenium) பக்கத்தில் உள்ளன.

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

native app-க்கு `browserName: null` என அமைக்கவும், இல்லையெனில் Nightwatch Firefox-ஐ நிரப்பிவிடும். இந்த அமைப்பு ஒவ்வொரு session-க்கும் ஒரு trace-ஐ எழுதுகிறது. சோதனைவாரியான traces மற்றும் retention பற்றி [Debug Nightwatch Tests](/docs/devtools/debug-nightwatch-tests)-இல் விவரிக்கப்பட்டுள்ளது. அனைத்து விருப்பங்களும் [Nightwatch DevTools](/docs/devtools/nightwatch) பக்கத்தில் உள்ளன.

</TabItem>
<TabItem value="python" label="Python">

```sh
pip install selenium-devtools-py Appium-Python-Client
selenium-devtools install-backend
```

pytest-இல் உங்கள் சோதனைக் கோப்புகளில் எதையும் சேர்க்கத் தேவையில்லை. ஒரு சாதாரண Appium சோதனை:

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

trace விருப்பங்கள் அடுத்த பகுதியில் command line-இல் கொடுக்கப்படுகின்றன. adapter-க்கு Python 3.10+ தேவை. trace writer-க்கு `PATH`-இல் Node.js இருக்க வேண்டும். அனைத்து விருப்பங்களும் [Selenium DevTools](/docs/devtools/selenium) பக்கத்தில் உள்ளன.

</TabItem>
</Tabs>

iOS-க்கு `'appium:automationName': 'XCUITest'` மற்றும் உங்கள் app-இன் `.app` அல்லது bundle id-ஐப் பயன்படுத்தவும். சாதன அமைப்பு, driver பதிப்புகள், Appium 3 அல்லது 4 ஆகியவை [Prerequisites](/docs/devtools/mobile#prerequisites) பகுதியில் விளக்கப்பட்டுள்ளன.

## தோல்வியடைந்த Appium சோதனையைப் படிப்படியாக மீண்டும் இயக்குதல் {#replay-a-failed-appium-test-step-by-step}

தோல்வியடையும் சோதனையை இயக்கவும்:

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

தோல்வியடைந்த ஒவ்வொரு சோதனையின் trace-உம் ஒரு `test-results/` கோப்புறையில் எழுதப்படுகிறது. WebdriverIO-வுக்கு இது உங்கள் config-க்கு அருகில் இருக்கும் (நீங்கள் `outputDir` அமைத்திருந்தால் அதற்குள் இருக்கும்). மற்ற adapters-க்கு இது சோதனைக் கோப்புகளுக்கு அருகில் இருக்கும். மேலே உள்ள எடுத்துக்காட்டுகளைக் கொண்டு, project root-இலிருந்து அதை trace player-இல் திறக்கவும்:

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

player, பதிவு எந்தச் சாதனத்தில் இயங்கியதோ அந்தச் சாதனத்தின் சட்டகத்தில் அதைக் காட்டுகிறது:

![A test of Android's Clock app in the trace player: the test's Appium commands on the left, the phone's screen in the middle, and the test code beside it](/img/devtools/mobile-tests.gif)

பின்னர்:

1. தோல்வியடைந்த சோதனையைத் தேர்ந்தெடுக்கவும். அதன் Appium commands அவை இயங்கிய வரிசையில் அதன் கீழ் பட்டியலிடப்பட்டுள்ளன. தோல்வியடைந்த command குறிக்கப்பட்டுள்ளது.
2. commands வழியாக ஒவ்வொன்றாகச் செல்லவும், அல்லது திரைக்குக் கீழே உள்ள timeline-இல் இழுக்கவும். தேர்ந்தெடுக்கப்பட்ட command-க்குப் பிறகு எடுக்கப்பட்ட ஸ்கிரீன்ஷாட்டைத் திரை காட்டுகிறது. reads, waits, element lookups ஆகியவை தங்களுக்கென்று தனியாக எதையும் பதிவு செய்வதில்லை. திரையை மாற்றக்கூடிய கடைசி command-இன் பதிவையே அவை காட்டுகின்றன. எனவே நேரம் முடிந்த ஒரு wait, அது கைவிட்ட நேரத்தில் app இருந்த நிலையைக் காட்டாது. wait தொடங்கியபோது app இருந்த நிலையையே காட்டும்.
3. காரணத்தைக் கண்டறிய வலது ஓரத்தில் உள்ள panels-ஐப் பயன்படுத்தவும்:

| நீங்கள் அறிய விரும்புவது | பார்க்க வேண்டிய இடம் |
| --- | --- |
| பிழை மற்றும் அதை எழுப்பிய வரி | **Errors**, பின்னர் சோதனைக் code-ஐப் பார்க்க **Source** |
| நீங்கள் தேடிய element திரையில் இருந்ததா, எந்த id அல்லது label-இன் கீழ் இருந்தது | **A11y**: தேர்ந்தெடுக்கப்பட்ட command-இல் app-இன் element tree |
| command எந்த arguments-உடன் அழைக்கப்பட்டது, அது எதைத் திருப்பியது | **Log** |
| app எந்த requests-ஐ அனுப்பியது (மொபைல் உலாவி, அல்லது appium-interceptor உடன் கூடிய native Android app) | **Network** |

ஸ்கிரீன்ஷாட்டில் element தெரிந்தாலும் ஒரு selector "element not found" என்று தோல்வியடைந்தால், பொதுவாக அந்த element-இன் id, label அல்லது text selector-இலிருந்து வேறுபடுகிறது என்று பொருள். app உண்மையில் எதை வெளிப்படுத்துகிறது என்பதை **A11y** tab காட்டுகிறது. அங்குள்ள locators Appium வடிவத்தில் இருக்கும். உதாரணமாக `android=new UiSelector()…` அல்லது `-ios predicate string:…`.

எதையும் நிறுவாமல் ஒரு trace-ஐத் திறக்க, கோப்புறையை [trace.webdriver.io](https://trace.webdriver.io)-இல் இழுத்துப் போடவும். கோப்பு உங்கள் உலாவி tab-இலேயே படிக்கப்படுகிறது, எங்கும் பதிவேற்றப்படுவதில்லை.

## CI-யில் மட்டும் தோல்வியடையும் சோதனையை மீண்டும் இயக்குதல் {#replay-a-test-that-fails-only-in-ci}

எந்த window-வும் திறக்க முடியாத CI-யிலும் இதே அமைப்பு வேலை செய்கிறது. `test-results/` கோப்புறைகளை build artifact ஆகப் பதிவேற்றி, மேலே உள்ளபடி அதைத் திறக்கவும். `retain-on-failure` பயன்படுத்தும்போது, வெற்றிகரமான ஓட்டம் பதிவேற்ற எதையும் விட்டுச் செல்லாது. GitHub Actions-இல்:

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

ஒரு trace-ஐப் பகிர்வதற்கு முன், கடவுச்சொற்கள், API tokens மற்றும் பிற மதிப்புகளுக்கு [secrets](/docs/devtools/dashboard#secret-redaction)-ஐச் சேர்க்கவும்.

## நிலையற்ற (flaky) Appium சோதனையைப் பிழைத்திருத்தம் செய்தல் {#debug-a-flaky-appium-test}

ஒரு flaky சோதனை ஒரு ஓட்டத்தில் தோல்வியடைந்து அடுத்ததில் வெற்றி பெறுகிறது. பெரும்பாலும் இதற்குக் காரணம், ஒரு element இன்னும் திரையில் வராமல் இருந்திருக்கலாம், ஒரு animation இன்னும் இயங்கிக்கொண்டிருந்திருக்கலாம், அல்லது keyboard இலக்கை மறைத்திருக்கலாம். தோல்வியடைந்த முயற்சியையும் வெற்றி பெற்ற ஒரு முயற்சியையும் அருகருகே வைத்து அவற்றின் படிகளை ஒப்பிடுங்கள்.

Mocha-வின் கீழ் WebdriverIO அல்லது Selenium பயன்படுத்தினால், தோல்வியடைந்த சோதனைகளை ஒருமுறை மீண்டும் முயற்சிக்கவும். retry தேவைப்பட்ட ஒவ்வொரு சோதனையையும் வைத்துக்கொள்ளும்படி policy-ஐ மாற்றவும்:

```ts
{ mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
```

ஒவ்வொரு முயற்சியும் தனக்கென ஒரு கோப்புறையை எழுதுகிறது. retry-க்கு `-retry1` பின்னொட்டு இருக்கும். இரண்டையும் திறந்து, ஸ்கிரீன்ஷாட்கள் அல்லது element tree வேறுபடும் முதல் படியைக் கண்டறியவும்.

Python, Nightwatch adapters தாங்கள் எந்த முயற்சியைப் பதிவு செய்கின்றன என்பதை அறியாது. எனவே flake-ஐத் தேடும் ஓட்டங்களில் ஒவ்வொரு trace-ஐயும் வைத்துக்கொள்ளுங்கள். pytest-இல் இதற்கு `--devtools-trace-policy on` பயன்படுத்தவும். மேலே உள்ள Nightwatch அமைப்பு ஏற்கனவே ஒவ்வொரு trace-ஐயும் வைத்துக்கொள்கிறது.

## ஓட்டத்தை நேரலையில் பார்த்தல் {#watch-a-run-live}

சோதனை இயங்கும்போது DevTools dashboard-ஐத் திறக்க, `mode: 'trace'`-ஐ விட்டுவிடுங்கள். pytest-இல் `--devtools-trace-*` விருப்பங்களை விட்டுவிட்டு, அதற்குப் பதிலாக `--devtools`-ஐக் கொடுக்கவும். அது ஒவ்வொரு command-ஐயும் அதன் ஸ்கிரீன்ஷாட்டையும் நிகழும்போதே காட்டுகிறது. படிவாரியான element tree, trace mode-இல் மட்டுமே பதிவு செய்யப்படுகிறது.

## தோல்வியை ஒரு coding agent-இடம் ஒப்படைத்தல் {#hand-a-failure-to-a-coding-agent}

ஒவ்வொரு trace-இலும் `transcript.md` உள்ளது. இது சோதனையின் commands-ஐ அவற்றின் selectors, மதிப்புகள், பிழைகளுடன் சுருக்கிக் காட்டும் ஒரு Markdown கோப்பு. உங்கள் agent-ஐத் தோல்வியடைந்த சோதனையின் trace-க்கு வழிகாட்டி, முதலில் `transcript.md`-ஐப் படிக்கச் சொல்லுங்கள். அல்லது player-இன் **Transcript** tab-இல் **Copy**-ஐக் கிளிக் செய்யுங்கள். அந்த அமைப்பின் மீதமுள்ள பகுதியை [AI Agents](/docs/ai-agents) விளக்குகிறது.

## அடுத்த படிகள் {#next-steps}

- [Mobile Testing](/docs/devtools/mobile): Android, iOS-இல் ஒவ்வொரு adapter-உம் எதைப் பதிவு செய்கிறது, native app network, இயக்கக்கூடிய மொபைல் எடுத்துக்காட்டுகள்.
- [Trace Mode](/docs/devtools/wdio/trace-mode): granularity, retention உட்பட ஒவ்வொரு trace விருப்பமும்.
- [Trace Player](/docs/devtools/trace-player): player-இன் tabs, keyboard shortcuts, பகிரக்கூடிய links.