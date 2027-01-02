---
id: debug-appium-tests
title: دیباگ تست‌های Appium
description: "اجرای یک تست Appium را گام‌به‌گام ضبط کنید، همراه با یک اسکرین‌شات و درخت عناصر اپ پس از هر گامی که صفحه را تغییر می‌دهد، و پس از شکست آن را در Android و iOS، روی سیستم خودتان و در CI بازپخش کنید."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

یک تست Appium ناموفق، خطایی مانند `NoSuchElementError` یا یک wait که به پایان مهلت رسیده را به شما می‌دهد، اما نشان نمی‌دهد صفحه در آن لحظه چه چیزی را نمایش می‌داد یا چه عناصری روی آن بودند. [WebdriverIO DevTools](/docs/devtools) اجرای یک تست Appium را گام‌به‌گام ضبط می‌کند: هر فرمان همراه با آرگومان‌ها و نتیجه‌اش و، پس از هر فرمانی که می‌تواند صفحه را تغییر دهد (یک tap، تایپ کردن، یک swipe)، یک اسکرین‌شات و، در یک اپ native، درخت عناصری که اپ در آن لحظه داشت. شما ضبط را پس از اجرا بازپخش می‌کنید، بنابراین می‌توانید بدون اجرای دوباره‌ی تست ببینید چرا شکست خورده است. این ابزار با WebdriverIO، Selenium (JavaScript)، Nightwatch و Python همراه با کلاینت Appium، در Android و iOS، برای اپ‌های native، اپ‌های hybrid و مرورگرهای موبایل کار می‌کند. روی سیستم شما و در CI اجرا می‌شود و ضبط، فایلی است که نگه می‌دارید.

## یک ضبط شامل چه چیزهایی است {#what-a-recording-contains}

| نشست | هر گام شامل |
| --- | --- |
| **اپ native** | فرمان، اسکرین‌شات آن، و درخت عناصر و درخت دسترس‌پذیری که از page source اپ خوانده می‌شود |
| **مرورگر موبایل** (Chrome در Android، Safari در iOS) | فرمان، اسکرین‌شات آن، DOM صفحه، کنسول و درخواست‌های شبکه |
| **اپ hybrid** | گام‌های native به‌عنوان اپ. در WebdriverIO، گام‌های webview به‌عنوان صفحه و بدون داده‌ی عناصر برای هر گام؛ سایر adapterها گام‌های webview را به‌صورت native ضبط می‌کنند |

یک اپ native هیچ DOM یا کنسولی ندارد و Appium هیچ رویداد شبکه‌ای ارائه نمی‌دهد. برای فهرست کردن درخواست‌های یک اپ native اندرویدی، پلاگین appium-interceptor را همان‌طور که در [شبکه‌ی اپ native](/docs/devtools/mobile#native-app-network) توضیح داده شده اضافه کنید. صفحه‌ی [تست موبایل](/docs/devtools/mobile) فهرست کامل چیزهایی را که هر adapter ثبت می‌کند دارد.

## راه‌اندازی DevTools {#set-up-devtools}

پیکربندی زیر در **حالت trace** ضبط می‌کند: برای هر تست یک trace قابل بازپخش می‌نویسد و فقط تست‌هایی را که شکست خورده‌اند نگه می‌دارد (Nightwatch برای هر نشست یکی می‌نویسد و همه را نگه می‌دارد). حالت trace جایی است که گام‌های native درخت عناصر خود را دریافت می‌کنند. Appium را همان‌طور که معمولاً انجام می‌دهید اجرا کنید؛ مثال‌ها فرض می‌کنند روی `127.0.0.1:4723` گوش می‌دهد.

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

`'wdio:enforceWebDriverClassic': true` لازم است، زیرا پشتیبانی BiDi در Appium همه‌ی فرمان‌هایی را که DevTools استفاده می‌کند پیاده‌سازی نکرده است. همه‌ی گزینه‌ها در صفحه‌ی [WebdriverIO DevTools](/docs/devtools/wdio) آمده‌اند.

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npm install @wdio/selenium-devtools --save-dev
```

adapter را در ماژولی پیکربندی کنید که فایل‌های تست شما پیش از ساختن driver آن را import می‌کنند:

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

Mocha، Jest و Cucumber بدون پیکربندی بیشتر کار می‌کنند. همه‌ی گزینه‌ها در صفحه‌ی [Selenium DevTools](/docs/devtools/selenium) آمده‌اند.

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

برای یک اپ native مقدار `browserName: null` را تنظیم کنید، وگرنه Nightwatch مقدار Firefox را قرار می‌دهد. این پیکربندی برای هر نشست یک trace می‌نویسد؛ traceهای مجزا برای هر تست و سیاست نگهداری در [دیباگ تست‌های Nightwatch](/docs/devtools/debug-nightwatch-tests) توضیح داده شده‌اند. همه‌ی گزینه‌ها در صفحه‌ی [Nightwatch DevTools](/docs/devtools/nightwatch) آمده‌اند.

</TabItem>
<TabItem value="python" label="Python">

```sh
pip install selenium-devtools-py Appium-Python-Client
selenium-devtools install-backend
```

در pytest هیچ چیزی به فایل‌های تست شما اضافه نمی‌شود. یک تست معمولی Appium:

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

گزینه‌های trace در بخش بعدی در خط فرمان قرار می‌گیرند. این adapter به Python 3.10+ و Node.js روی `PATH` برای نویسنده‌ی trace نیاز دارد. همه‌ی گزینه‌ها در صفحه‌ی [Selenium DevTools](/docs/devtools/selenium) آمده‌اند.

</TabItem>
</Tabs>

برای iOS از `'appium:automationName': 'XCUITest'` و فایل `.app` یا bundle id اپ خود استفاده کنید. راه‌اندازی دستگاه، نسخه‌های driver و Appium 3 یا 4 در بخش [پیش‌نیازها](/docs/devtools/mobile#prerequisites) پوشش داده شده‌اند.

## بازپخش گام‌به‌گام یک تست Appium ناموفق {#replay-a-failed-appium-test-step-by-step}

تستی را که شکست می‌خورد اجرا کنید:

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

trace هر تست ناموفق در پوشه‌ای به نام `test-results/` نوشته می‌شود: در کنار فایل پیکربندی WebdriverIO شما (یا داخل `outputDir` اگر آن را تنظیم کرده باشید)، و برای سایر adapterها در کنار فایل‌های تست. با مثال‌های بالا، آن را از ریشه‌ی پروژه در trace player باز کنید:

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

player ضبط را در قاب دستگاهی که روی آن اجرا شده نمایش می‌دهد:

![A test of Android's Clock app in the trace player: the test's Appium commands on the left, the phone's screen in the middle, and the test code beside it](/img/devtools/mobile-tests.gif)

سپس:

1. تست ناموفق را انتخاب کنید. فرمان‌های Appium آن به ترتیب اجرا زیر آن فهرست شده‌اند و فرمانی که شکست خورده علامت‌گذاری شده است.
2. فرمان‌ها را یکی‌یکی مرور کنید، یا در امتداد خط زمانی زیر صفحه بکشید. صفحه اسکرین‌شاتی را نشان می‌دهد که پس از فرمان انتخاب‌شده گرفته شده است. خواندن‌ها، waitها و جست‌وجوهای عنصر، ثبت جداگانه‌ای ندارند: آن‌ها ثبتِ آخرین فرمانی را نشان می‌دهند که می‌توانست صفحه را تغییر دهد. بنابراین یک wait که به پایان مهلت رسیده، اپ را در وضعیتی نشان می‌دهد که wait شروع شد، نه زمانی که متوقف شد.
3. برای یافتن علت از پنل‌های لبه‌ی سمت راست استفاده کنید:

| می‌خواهید بدانید | به این بخش نگاه کنید |
| --- | --- |
| خطا و خطی که آن را ایجاد کرده | **Errors**، سپس **Source** برای دیدن کد تست |
| آیا عنصری که دنبالش بودید روی صفحه بود، و با چه id یا label | **A11y**، درخت عناصر اپ در فرمان انتخاب‌شده |
| فرمان با چه آرگومان‌هایی فراخوانی شد و چه چیزی برگرداند | **Log** |
| اپ چه درخواست‌هایی ارسال کرد (مرورگر موبایل، یا اپ native اندرویدی با appium-interceptor) | **Network** |

selectorی که با خطای "element not found" شکست می‌خورد در حالی که اسکرین‌شات عنصر را نشان می‌دهد، معمولاً به این معناست که id، label یا متن عنصر با selector تفاوت دارد؛ تب **A11y** نشان می‌دهد اپ واقعاً چه چیزی را ارائه می‌کند. locatorها در آنجا به شکل Appium نوشته می‌شوند، مانند `android=new UiSelector()…` یا `-ios predicate string:…`.

برای باز کردن یک trace بدون نصب هیچ چیزی، پوشه را روی [trace.webdriver.io](https://trace.webdriver.io) رها کنید؛ فایل در تب مرورگر شما خوانده می‌شود و به هیچ جایی آپلود نمی‌شود.

## بازپخش تستی که فقط در CI شکست می‌خورد {#replay-a-test-that-fails-only-in-ci}

همین پیکربندی در CI، جایی که هیچ پنجره‌ای باز نمی‌شود، کار می‌کند. پوشه‌های `test-results/` را به‌عنوان یک build artifact آپلود کنید و مانند بالا باز کنید؛ با `retain-on-failure`، یک اجرای موفق چیزی برای آپلود باقی نمی‌گذارد. در GitHub Actions:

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

پیش از اشتراک‌گذاری یک trace، برای گذرواژه‌ها، توکن‌های API و سایر مقادیر [secrets](/docs/devtools/dashboard#secret-redaction) اضافه کنید.

## دیباگ یک تست Appium ناپایدار {#debug-a-flaky-appium-test}

یک تست ناپایدار (flaky) در یک اجرا شکست می‌خورد و در اجرای بعدی موفق می‌شود، اغلب به این دلیل که یک عنصر هنوز روی صفحه نبود، یک انیمیشن هنوز در حال اجرا بود یا کیبورد هدف را پوشانده بود. تلاش ناموفق را در کنار تلاشی که موفق بوده نگه دارید و گام‌های آن‌ها را مقایسه کنید.

با WebdriverIO یا Selenium تحت Mocha، تست‌های ناموفق را یک بار دیگر تکرار کنید و سیاست را طوری تغییر دهید که هر تستی را که به تکرار نیاز داشت نگه دارد:

```ts
{ mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
```

هر تلاش پوشه‌ی خودش را می‌نویسد، با پسوند `-retry1` برای تکرار. هر دو را باز کنید و اولین گامی را پیدا کنید که اسکرین‌شات‌ها یا درخت عناصر در آن متفاوت هستند. adapterهای Python و Nightwatch نمی‌دانند کدام تلاش را ضبط می‌کنند، بنابراین در اجراهایی که به دنبال ناپایداری هستید همه‌ی traceها را نگه دارید: `--devtools-trace-policy on` در pytest. پیکربندی Nightwatch بالا از قبل همه‌ی traceها را نگه می‌دارد.

## تماشای زنده‌ی یک اجرا {#watch-a-run-live}

`mode: 'trace'` را حذف کنید (یا در pytest گزینه‌های `--devtools-trace-*` را حذف کنید و به‌جای آن `--devtools` را بدهید) تا داشبورد DevTools در حین اجرای تست باز شود. این داشبورد هر فرمان و اسکرین‌شات آن را همزمان با وقوعش نشان می‌دهد. درخت عناصر برای هر گام فقط در حالت trace ضبط می‌شود.

## سپردن یک شکست به یک coding agent {#hand-a-failure-to-a-coding-agent}

هر trace شامل `transcript.md` است، یک خلاصه‌ی Markdown از فرمان‌های تست همراه با selectorها، مقادیر و خطاهایشان. agent خود را به trace تست ناموفق ارجاع دهید و از آن بخواهید ابتدا `transcript.md` را بخواند، یا در تب **Transcript** در player روی **Copy** کلیک کنید. [AI Agents](/docs/ai-agents) بقیه‌ی این راه‌اندازی را پوشش می‌دهد.

## گام‌های بعدی {#next-steps}

- [تست موبایل](/docs/devtools/mobile): آنچه هر adapter در Android و iOS ثبت می‌کند، شبکه‌ی اپ native، و مثال‌های موبایل قابل اجرا.
- [حالت Trace](/docs/devtools/wdio/trace-mode): همه‌ی گزینه‌های trace، از جمله granularity و سیاست نگهداری.
- [Trace Player](/docs/devtools/trace-player): تب‌های player، میانبرهای صفحه‌کلید و لینک‌های قابل اشتراک‌گذاری.