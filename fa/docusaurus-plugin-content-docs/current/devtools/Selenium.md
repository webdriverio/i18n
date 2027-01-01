---
id: selenium
title: DevTools برای Selenium
description: "رابط کاربری اشکال‌زدایی DevTools را با هر اجراکننده‌ی تستی به تست‌های Selenium WebDriver در JavaScript یا Python اضافه کنید و حالت trace را فعال کنید."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

آداپتور Selenium WebDriver برای [WebdriverIO DevTools](https://github.com/webdriverio/devtools) که برای اشکال‌زدایی تست‌های Selenium در **JavaScript** یا **Python** با هر اجراکننده‌ی تستی به کار می‌رود. این آداپتور یک داشبورد زنده و فایل‌های trace قابل بازپخش فراهم می‌کند که برای هر گام، اسکرین‌شات، صفحه، درخواست‌های شبکه و کنسول را در خود دارند.

در JavaScript با **Mocha**، **Jest**، **Cucumber** یا یک اسکریپت ساده کار می‌کند. افزونه اجراکننده را خودکار تشخیص می‌دهد و مرزهای تست را بر همان اساس متصل می‌کند. در Python با **pytest** یا یک اسکریپت ساده کار می‌کند و زیر pytest اصلاً نیازی به تغییر فایل‌های تست شما ندارد.

برای یافتن علت شکست یک تست، چه روی دستگاه خودتان و چه فقط در CI، راهنمای [اشکال‌زدایی تست‌های Selenium](/docs/devtools/debug-selenium-tests) را دنبال کنید. این صفحه مرجع همه‌ی راه‌اندازی‌ها و گزینه‌هاست.

زبان خود را در زبانه‌های زیر انتخاب کنید؛ این انتخاب در سراسر صفحه همراه شما می‌ماند.

## نصب

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```bash
npm install @wdio/selenium-devtools
```

به Node.js نسخه‌ی 22.23.4+، 24.22.1+ یا 26.12.1+ و `selenium-webdriver` نسخه‌ی 4.8 یا بالاتر نیاز دارد. رمزگذاری یک screencast با فرمت `.webm` به `ffmpeg` در `PATH` نیاز دارد.

</TabItem>
<TabItem value="python" label="Python">

```bash
pip install selenium-devtools-py
```

**به Python 3.10+ و `selenium>=4.44` نیاز دارد.** هر دو در فراداده‌ی بسته اعلام شده‌اند، بنابراین pip آن‌ها را اعمال می‌کند، به‌جای اینکه در زمان اجرا با یک زبانه‌ی Network خالی روبه‌رو شوید. ضبط شبکه از طریق API عمومی رویدادهای BiDi مشترک می‌شود که selenium در نسخه‌ی 4.44 بازتولید کرد؛ اتصال خصوصی‌ای که جایگزین آن شد در همان نسخه حذف شد، و 4.44 همان چیزی است که حداقل نسخه‌ی Python را تعیین می‌کند.

سپس backend را یک بار نصب کنید:

```bash
selenium-devtools install-backend
```

pip نمی‌تواند این کار را برای شما انجام دهد: یک wheel هیچ hook نصبی ندارد و backend یک بسته‌ی Node است. اگر از این مرحله بگذرید، اجراها همچنان کار می‌کنند و در اولین استفاده به دریافت `@wdio/devtools-backend` با `npx` برمی‌گردند. این راه جایگزین در هر اجرا یک رفت‌وبرگشت به registry هزینه دارد و اگر یک proxy بسته را رد کند، در میانه‌ی نشست شکست می‌خورد. `selenium-devtools backend-path` می‌گوید که آیا backend نصب شده است، `install-backend --force` یک نصب خراب را دوباره نصب می‌کند و `uninstall-backend` آن را حذف می‌کند. نصب در مسیر `$XDG_CACHE_HOME` (پیش‌فرض `~/.cache`) قرار می‌گیرد.

یک `chromedriver` در `PATH` که با Chrome شما هم‌خوانی نداشته باشد، همه‌ی اجراهای Selenium را خراب می‌کند؛ اگر هیچ‌کدام در `PATH` نباشد، Selenium Manager نسخه‌ی منطبق را پیدا می‌کند.

</TabItem>
</Tabs>

## راه‌اندازی

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

حداقل نیاز یک import است، `import '@wdio/selenium-devtools'`، در فایل تست شما. زیر Mocha، Jest و Cucumber به چیز دیگری نیاز نیست؛ `DevTools.configure(...)` اختیاری است و فقط مقادیر پیش‌فرض را تغییر می‌دهد.

هر بلوک زیر یک **نمونه‌ی کامل و آماده‌ی کپی** است که فراخوانی `DevTools.configure(...)` را هم شامل می‌شود. اجراکننده‌ای را که استفاده می‌کنید انتخاب کنید، قطعه‌کد را در پروژه‌ی خود قرار دهید و اجرا کنید.

### Mocha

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

اجرای آن:

```bash
mocha --timeout 60000 tests/example.test.js
```

> روش جایگزین: import در هر فایل را کنار بگذارید و از `mocha --require @wdio/selenium-devtools` استفاده کنید تا افزونه یک بار برای کل اجرا بارگذاری شود. اگر گزینه‌های غیرپیش‌فرض می‌خواهید، همچنان به یک فراخوانی یک‌باره‌ی `DevTools.configure(...)` در جایی نیاز دارید.

### Jest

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

اجرای آن (ESM به پرچم آزمایشی نیاز دارد):

```bash
NODE_OPTIONS=--experimental-vm-modules jest --config jest.config.json
```

### Cucumber

ساختار تفکیک‌شده‌ی Cucumber یعنی سه فایل کوچک: یکی برای بارگذاری افزونه، یکی برای World/hookها و یکی برای تعریف گام‌ها.

`features/support/setup.js` - بارگذاری افزونه و پیکربندی یک‌باره:

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})
```

`features/support/world.js` - چرخه‌ی عمر driver:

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

`cucumber.json` - فایل setup را **اول** متصل کنید تا افزونه پیش از اجرای هر گامی Selenium را patch کند:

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

اجرای آن:

```bash
cucumber-js --config cucumber.json
```

### اسکریپت ساده‌ی Node (بدون اجراکننده‌ی تست)

اگر `node tests/google.test.js` را مستقیماً اجرا کنید، هیچ اجراکننده‌ای وجود ندارد که افزونه خودکار به آن hook شود. به‌طور پیش‌فرض یک تست واحد با نام "Selenium Session" در داشبورد دریافت می‌کنید که نماینده‌ی کل اسکریپت است: وقتی اسکریپت تمام می‌شود، این تست با وضعیت موفق بسته می‌شود (یا وضعیتی را که از قبل داشته حفظ می‌کند) و suite آن نهایی می‌شود، بنابراین داشبورد اجرا را پایان‌یافته نشان می‌دهد. اسکریپتی که driver خود را quit کند و driver دیگری بسازد، همچنان همان یک تست است. برای داشتن یک مرز تست نام‌دار، `DevTools.startTest` / `endTest` را دور کار خود فراخوانی کنید؛ تستی که با `startTest` باز شود، با `endTest` خودتان بسته می‌شود، نه در پایان اسکریپت:

```js
// tests/google.test.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until, Key } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 },
  headless: false
})

async function run () {
  DevTools.startTest('search Google for Selenium')   // اختیاری - به ردیف تست نام می‌دهد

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

> از `startTest` / `endTest` فقط برای اسکریپت‌های ساده‌ی Node استفاده کنید. زیر Mocha / Jest / Cucumber افزونه از قبل می‌داند هر تست چه زمانی شروع و تمام می‌شود - فراخوانی دستی این‌ها ردیف‌های تکراری ایجاد می‌کند.

</TabItem>
<TabItem value="python" label="Python">

### pytest

هیچ چیزی در فایل‌های تست شما قرار نمی‌گیرد - افزونه خودکار کشف می‌شود و یک پرچم آن را برای اجرا روشن می‌کند:

```bash
pytest --devtools tests/              # داشبورد زنده
pytest --devtools-trace tests/        # به‌جای آن یک بایگانی trace بنویس (شامل --devtools)
```

یا این انتخاب را commit کنید تا کسی مجبور نباشد پرچم را به خاطر بسپارد:

```toml title="pyproject.toml"
[tool.pytest.ini_options]
devtools = true
# devtools_trace = true                          # بایگانی trace به‌جای داشبورد
# devtools_trace_granularity = "test"            # ... یک بایگانی برای هر تست
# devtools_trace_policy = "retain-on-failure"    # ... فقط نگه‌داشتن موارد شکست‌خورده
```

یک `pytest.ini` با بخش `[pytest]` همین کلیدها را می‌پذیرد. دو تنظیم trace در بخش [چند بایگانی، و کدام‌ها را نگه داریم](#how-many-archives-and-which-ones-to-keep) توضیح داده شده‌اند.

ضبط همیشه اختیاری است - نصب بسته هرگز نباید رفتار یک suite موجود را تغییر دهد. تنها تفاوت این است که *چگونه* موافقت خود را اعلام می‌کنید:

| نحوه‌ی فعال‌سازی | دامنه |
|---|---|
| `--devtools` / `--devtools-trace` | همین اجرا |
| `devtools` / `devtools_trace` در `[tool.pytest.ini_options]` | همین پروژه |
| `DEVTOOLS_ENABLE=1` (یا `DEVTOOLS_PORT=<n>` که به داشبوردی که از قبل در حال اجراست نیز متصل می‌شود) | همین shell - برای CI |

بالاترین اولویت برنده است: CLI، سپس ini، سپس محیط. `pytest -o devtools=false` پیش‌فرض پروژه را برای یک اجرای واحد خاموش می‌کند، و به همین دلیل هیچ `--no-devtools` وجود ندارد. `DEVTOOLS_TRACE=1` حالت trace را انتخاب می‌کند اما به‌تنهایی ضبط را روشن **نمی‌کند**، بنابراین export کردن آن برای اسکریپت‌های خودتان هرگز یک اجرای pytest را که درخواست نکرده‌اید ضبط نمی‌کند.

در حالت زنده، داشبورد در یک پنجره‌ی مرورگر اختصاصی باز می‌شود و **پس از اجرا باز می‌ماند** تا بتوانید آنچه رخ داده را بررسی کنید؛ برای پایان، آن را ببندید (یا `Ctrl-C`). دو نوع اجرا حتی با فعال‌سازی هم ضبط نمی‌شوند: `--collect-only` که در آن چیزی اجرا نمی‌شود، و اجرایی که هیچ تستی جمع‌آوری نکرده است - در غیر این صورت یک مسیر اشتباه تایپ‌شده ترمینال شما را روی یک داشبورد خالی معطل می‌کرد.

### اسکریپت ساده‌ی Python (بدون اجراکننده‌ی تست)

دو خط دور کد Selenium موجود شما:

```python title="login.py"
import selenium_devtools as devtools
from selenium import webdriver

devtools.enable()                     # داشبورد را باز کن و همه‌ی فرمان‌ها را ضبط کن
# devtools.enable(trace=True)         # یا: یک trace.zip بنویس و هیچ پنجره‌ای باز نکن

driver = webdriver.Chrome()
driver.get('https://the-internet.herokuapp.com/login')
driver.find_element('id', 'username').send_keys('tomsmith')
driver.quit()

devtools.wait_for_dashboard_close()   # UI را برای بررسی باز نگه دار (اگر پنجره‌ای باز نباشد، کاری نمی‌کند)
devtools.disable()
```

اگر backend قابل راه‌اندازی یا دسترسی نباشد، `enable()` یک هشدار ثبت می‌کند و `None` برمی‌گرداند. ضبط نادیده گرفته می‌شود و تست‌های شما همچنان اجرا می‌شوند - نبود داشبورد هرگز یک suite را شکست نمی‌دهد.

### اجراهای موازی (`pytest -n`)

**pytest-xdist بدون هیچ پیکربندی اضافه‌ای کار می‌کند.** همه‌ی فرایندهایی که به یک اجرا گزارش می‌دهند باید روی یک شناسه‌ی اجرا توافق داشته باشند، وگرنه backend هر اتصال را یک اجرای جدید در نظر می‌گیرد و آنچه اجرای قبلی ضبط کرده را پاک می‌کند. با xdist این توافق وجود دارد: افزونه در **controller** نیز بارگذاری می‌شود و فعال‌سازی ضبط در آنجا، شناسه را پیش از اینکه xdist هر worker را ایجاد کند تعیین می‌کند - workerها فرایندهای فرزند هستند، پس آن را به ارث می‌برند.

آنچه واقعاً به‌عنوان اجراهای جداگانه دیده می‌شود: دو فراخوانی مستقل `pytest`، یا workerی که بدون محیط شروع شده باشد. برای پیوستن چنین فرایندهایی در یک اجرا، خودتان `DEVTOOLS_RUN_ID` را export کنید.

### کنترل‌های اجرا (Run، Rerun، Run-all)

هر سه زیر pytest و برای یک اسکریپت ساده کار می‌کنند. اجرای مجدد پیامی به فرایند در حال اجرا نیست: backend یک فرایند تازه از فرمانی که آداپتور در هنگام شروع منتشر می‌کند ایجاد می‌کند، و کنترلی که قادر به پاسخگویی به آن نباشد با ذکر دلیل غیرفعال می‌ماند.

- زیر pytest هر کنترل ردیف خود را با **nodeid** انتخاب می‌کند (`file.py`، `file.py::Class`، `file.py::Class::test`) و از همان مفسری استفاده می‌کند که تست‌های شما را اجرا کرد. برای یک اسکریپت ساده هر سه اسکریپت را دوباره اجرا می‌کنند.
- گزینه‌هایی که یک اجرا را محدود می‌کنند از اجرای مجدد هدفمند حذف می‌شوند: `-k`، `-m`، `--deselect`، `--lf`/`--ff`/`--sw` و `-n`/`--dist`. یک فیلتر باقی‌مانده فقط می‌توانست تست نام‌برده را به هیچ محدود کند، که pytest آن را به‌عنوان یک خروج بی‌خطا گزارش می‌دهد.
- اجرای مجدد در **rootdir** مربوط به pytest ایجاد می‌شود و مسیرهای positional در فرمان Run-all مطلق می‌شوند. گزینه‌ای که یک مسیر *نسبی* دارد (`-c`، `--junitxml`) در اجرای مجدد نسبت به rootdir تعیین می‌شود.
- اجرای مجدد به **همان داشبوردی که دکمه را در آن فشار دادید** گزارش می‌دهد و پنجره‌ی دومی باز نمی‌کند. Run-all حتی پس از یک اجرای مجدد هدفمند، فراخوانی اصلی شما را حفظ می‌کند.

دو محدودیت: داشبوردی که هنگام اتصال شما از قبل در حال اجرا بوده، دایرکتوری‌ای را که در آن شروع شده حفظ می‌کند، و زیر `pytest -n` وضعیت داشبورد متعلق به workerی است که آخر از همه متصل شده است.

### Preserve & Rerun

یک ردیف شکست‌خورده دکمه‌ی دومی در کنار Rerun دارد. این دکمه از تلاش یک snapshot می‌گیرد، تست را دوباره اجرا می‌کند و زبانه‌ی **Compare** تفاوت دو اجرا را نشان می‌دهد: فرمان‌ها، کنسول و شبکه در کنار هم. snapshot پیش از شروع اجرای مجدد گرفته می‌شود؛ حفظ کردن پس از اتصال یک اجرای جدید رد می‌شود (HTTP 409). یک Rerun ساده همه‌ی مبناها را کنار می‌گذارد، بنابراین زبانه‌ی Compare پس از یک اجرای مجدد معمولی ناپدید می‌شود.

</TabItem>
</Tabs>

## گزینه‌های پیکربندی {#configuration-options}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| گزینه | نوع | پیش‌فرض | توضیح |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | پورت سرور backend مربوط به DevTools. اگر از قبل در حال استفاده باشد، خودکار افزایش می‌یابد. |
| `hostname` | `string` | `'localhost'` | نام میزبانی که سرور backend به آن متصل می‌شود. |
| `openUi` | `boolean` | `true` | باز کردن خودکار UI مربوط به DevTools در یک پنجره‌ی جدید Chrome. برای CI آن را `false` قرار دهید. |
| `captureScreenshots` | `boolean` | `true` | گرفتن اسکرین‌شات پس از هر فرمان موفق WebDriver. |
| `headless` | `boolean` | `false` | اجرای مرورگر **تست** به‌صورت headless (تزریق `--headless=old`). پنجره‌ی UI مربوط به DevTools تحت تأثیر قرار نمی‌گیرد. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | ضبط ویدیوی `.webm` برای هر نشست. گزینه‌ها با صفحه‌ی [WebdriverIO Screencast](/docs/devtools/wdio/screencast) مطابقت دارند. |
| `rerunCommand` | `string` | خودکار | قالب فرمان برای اجرای مجدد هر تست. `{{testName}}` جایگزین می‌شود. در صورت حذف، خودکار از argv اجراکننده استخراج می‌شود. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` رابط کاربری DevTools را باز می‌کند؛ `trace` از آن صرف‌نظر می‌کند و به‌جای آن یک artifact قابل حمل می‌نویسد؛ [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) فقط manifest مربوط به artifactها را می‌نویسد، بدون trace. [حالت Trace](/docs/devtools/wdio/trace-mode) را ببینید. `openUi` را بازنویسی می‌کند. |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | ساختار artifact مربوط به trace. فقط زمانی اعمال می‌شود که `mode: 'trace'` باشد. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | یک trace برای هر نشست / فایل spec / تست. `'test'` هر کدام را در `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip` می‌نویسد. فقط زمانی اعمال می‌شود که `mode: 'trace'` باشد. [حالت Trace](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) را ببینید. |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | کدام traceها نگه داشته شوند. با `traceGranularity: 'test'` جفت می‌شود. فقط زمانی اعمال می‌شود که `mode: 'trace'` باشد. |
| `filmstrip` | `boolean` | `true` | ضبط یک screencast متراکم و پیوسته در trace برای پیمایش فریم‌به‌فریم در player. فقط زمانی اعمال می‌شود که `mode: 'trace'` باشد. ضبط‌کننده‌ی polling وقتی یک فرمان یا یک ضبط مربوط به هر action، driver را در اختیار دارد، یک tick را رد می‌کند (وقتی جدیدترین فریم سه بازه قدیمی شود به هر حال poll می‌کند، بنابراین طولانی‌ترین فاصله حدود سه بازه به‌علاوه‌ی یک اسکرین‌شات است؛ هرگز در طول یک کلیک، تایپ یا ضبط)، و اسکرین‌شات هر ضبط مربوط به action را به‌عنوان یک فریم نگه می‌دارد، بنابراین pollهای آن جلوی تست صف نمی‌کشند. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | ذخیره‌ی stylesheetها و فونت‌هایی که صفحات استفاده کرده‌اند، تا player آن‌ها را از بایگانی بازپخش کند نه از سایت؛ `'none'` چیزی ذخیره نمی‌کند. تصاویر همیشه از سایت بازپخش می‌شوند. فقط زمانی اعمال می‌شود که `mode: 'trace'` باشد. [حالت Trace](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) را ببینید. |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | حالت Trace + `traceGranularity: 'test'`. اسکرین‌شات هر تست که وقتی یک آداپتور اجراکننده‌ی Allure فعال باشد، از طریق `allure-js-commons` به‌صورت درون‌خطی به Allure پیوست می‌شود (`image/png`). |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | حالت Trace + `traceGranularity: 'test'`. ویدیوی screencast هر تست که بر اساس سیاست داده‌شده نگه داشته می‌شود و وقتی یک آداپتور اجراکننده‌ی Allure فعال باشد، از طریق `allure-js-commons` به‌صورت درون‌خطی به Allure پیوست می‌شود (`video/webm`). |
| `emitArtifactsManifest` | `boolean` | خودکار | نوشتن manifest با نام `devtools-artifacts-<sessionId>.json` — فهرست عمومی‌ای که reporterها/CI برای کشف artifactهای تولیدشده از آن استفاده می‌کنند — در کنار trace. به‌طور پیش‌فرض خاموش است؛ وقتی یک runtime مربوط به `allure-js-commons` فعال باشد **خودکار فعال می‌شود**. فقط در حالت Trace. |
| `captureAssertions` | `boolean` | `true` | ضبط assertionهای `node:assert`، `expect` مربوط به jest و chai (موفق و ناموفق) به‌عنوان ردیف‌های action در trace. [Assertionها](#assertions) را ببینید. برای انصراف آن را `false` قرار دهید. |
| `recordOrder` | `boolean` | `false` | ضبط ترتیبی که هر صفحه پاسخ‌های `fetch`/XHR، تایمرها، فریم‌های انیمیشن و رویدادهای ورودی خود را دیده است، و جایی که هر فرمان در آن قرار گرفته (یک فراخوانی اضافه‌ی صفحه برای هر فرمان)، که همراه یک تست حفظ‌شده و در فایل‌های trace نگه داشته می‌شود. سپس Replay network به همان ترتیب بازپخش می‌کند. [ضبط ترتیب رویدادهای صفحه](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) را ببینید. |
| `maskInputs` | `boolean` | `true` | جایگزین کردن مقدار فیلدهای رمز عبور با `••••` در صفحه‌ی بازپخش‌شده، و حذف آنچه در آن‌ها تایپ شده و مقادیر سرآیندهای `Authorization`، `Proxy-Authorization`، `Cookie` و `Set-Cookie` از ردیف‌های فرمان، شبکه، کنسول و trace، هم در حالت زنده و هم در حالت trace. `false` هر دو را خاموش می‌کند ([پوشاندن رمز عبور](/docs/devtools/dashboard#password-masking) و [حذف اطلاعات محرمانه](/docs/devtools/dashboard#secret-redaction) را ببینید) |
| `maskSelectors` | `string[]` | `[]` | همچنین پوشاندن متن و مقدار هر عنصری که این CSS selectorها با آن مطابقت دارند، و هر آنچه درون آن است، در صفحه‌ی بازپخش‌شده. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | مقادیری که در همه‌ی آنچه داشبورد و trace دریافت می‌کنند با `••••` جایگزین می‌شوند، علاوه بر رمزهای عبور تایپ‌شده‌ای که `maskInputs` حذف می‌کند: ردیف‌های فرمان، کنسول، شبکه، DOM، منابع. `{ env: 'NAME' }` مقدار را در شروع از آن متغیر می‌خواند؛ مقداری با کمتر از ۴ کاراکتر با یک هشدار نادیده گرفته می‌شود ([حذف اطلاعات محرمانه](/docs/devtools/dashboard#secret-redaction) را ببینید) |

```js
DevTools.configure({
  port: 3000,
  hostname: 'localhost',
  headless: false,
  openUi: true
})
```

> `port` و `hostname` فقط پیش از شروع backend اثر دارند، که هنگام ساخته شدن اولین driver رخ می‌دهد، پس `DevTools.configure(...)` را پیش از آن فراخوانی کنید؛ یک فراخوانی بعدی آن‌ها را با یک هشدار نادیده می‌گیرد. یک اجرای مجدد، فارغ از مقدار آن‌ها، backend والد خود را حفظ می‌کند.

> **برای CI**، هم `headless: true` (مخفی کردن مرورگر تست) و هم `openUi: false` (تلاش نکردن برای باز کردن پنجره‌ی داشبورد - محیط‌های CI نمایشگر ندارند) را تنظیم کنید. backend روی پورت پیکربندی‌شده به کار خود ادامه می‌دهد تا در صورت نیاز بتوانید بعداً UI را باز کنید.

### Assertionها {#assertions}

Assertionهای موفق و ناموفق به‌صورت ردیف در فهرست Actions و در trace ظاهر می‌شوند، و شکست‌ها به زبانه‌ی Errors می‌رسند:

- **`node:assert`:** `assert.equal(actual, expected)` یک ردیف `assert.equal` است که **expected** و **actual** را در خود دارد.
- **`expect` سراسری jest:** هر فراخوانی matcher یک ردیف با نام همان فراخوانی است، مانند `expect.toBe`، `expect.not.toBe` یا `expect.resolves.toEqual`. یک ردیف ناموفق پیام jest و مقادیری را که matcher مقایسه کرده در خود دارد. یک `expect` که spec آن را import می‌کند (`import { expect } from '@jest/globals'`) مستقل است و ضبط نمی‌شود.
- **chai:** `expect(x).to.equal(y)` و `x.should.equal(y)` ردیف‌های `expect.equal` هستند (در حالت منفی `expect.not.equal`) و `assert.equal(a, b)` یک ردیف `assert.equal` است. نسخه‌ای از chai که specهای شما resolve می‌کنند ضبط می‌شود؛ یک افزونه‌ی chai که پس از بارگذاری آداپتور ثبت شود ضبط نمی‌شود.

Assertionی که روی مقداری خوانده‌شده از صفحه انجام شود، عنصری را که مقدار از آن خوانده شده نام می‌برد، بنابراین انتخاب ردیف دور آن عنصر کادر می‌کشد: `expect(await heading.getText()).toBe('Secure Area')` locatorی را که `heading` با آن پیدا شده در خود دارد. خطاها و خروجی خود jest و chai بدون تغییر می‌مانند.

</TabItem>
<TabItem value="python" label="Python">

هیچ شیء گزینه‌ای وجود ندارد - هیچ چیز مختص devtools نباید در کد تست شما ظاهر شود. زیر pytest آداپتور را همان‌طور که pytest را پیکربندی می‌کنید پیکربندی می‌کنید؛ یک اسکریپت آرگومان‌های کلیدواژه‌ای به `enable()` می‌دهد؛ هر چیزی که پرچم ندارد یک متغیر محیطی است.

| پرچم pytest | `[tool.pytest.ini_options]` | اثر |
|---|---|---|
| `--devtools` | `devtools = true` | این اجرا را ضبط کن و داشبورد را باز کن. |
| `--devtools-trace` | `devtools_trace = true` | این اجرا را ضبط کن و به‌جای باز کردن داشبورد یک بایگانی trace بنویس. شامل `--devtools` است. |
| `--devtools-trace-resources <styles\|none>` | `devtools_trace_resources = none` | حالت Trace: stylesheetها و فونت‌هایی که صفحات استفاده کرده‌اند (`styles`، پیش‌فرض) یا هیچ چیز (`none`) را ذخیره کن. [Stylesheetها و فونت‌ها](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) را ببینید. |
| `--devtools-trace-granularity <session\|test>` | `devtools_trace_granularity = test` | یک بایگانی برای کل اجرا (`session`، پیش‌فرض) یا یکی برای هر تست. شامل `--devtools-trace` است، مگر اینکه یک مقدار صریح `devtools_trace` اولویت بالاتری داشته باشد ([جدول اولویت](#how-many-archives-and-which-ones-to-keep) را ببینید). |
| `--devtools-trace-policy <policy>` | `devtools_trace_policy = "retain-on-failure"` | کدام بایگانی‌ها ارزش نگه‌داشتن دارند. به همان شکل شامل `--devtools-trace` است. [چند بایگانی، و کدام‌ها را نگه داریم](#how-many-archives-and-which-ones-to-keep) را ببینید. |
| `--devtools-no-mask-inputs` | `devtools_mask_inputs = false` | فیلدهای رمز عبور را همان‌طور که تایپ شده‌اند در صفحه‌ی بازپخش‌شده ضبط کن، و حذف رمزهای عبور تایپ‌شده و سرآیندهای اعتبارنامه را از آنچه آداپتور ارسال می‌کند متوقف کن. [پوشاندن رمز عبور](/docs/devtools/dashboard#password-masking) را ببینید. |
| `--devtools-mask-selector <css>` (تکرارپذیر) | `devtools_mask_selectors` (یکی در هر خط) | همچنین متن و مقدار هر عنصری را که selector با آن مطابقت دارد در صفحه‌ی بازپخش‌شده بپوشان. |
| `--devtools-record-order` | `devtools_record_order = true` | ترتیب پاسخ‌ها، تایمرها، فریم‌ها و رویدادهای ورودی هر صفحه را ضبط کن و هر فرمان را در آن قرار بده، تا Replay network به همان ترتیب بازپخش کند. همچنین `record_order=True` در `enable()` و `DEVTOOLS_RECORD_ORDER=1`. [ضبط ترتیب رویدادهای صفحه](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) را ببینید. |
| `--devtools-secret <value>` (تکرارپذیر) | | این مقدار را از شروع اجرا از همه‌ی آنچه آداپتور ارسال می‌کند حذف کن. این مقدار از فرمان‌های Run-all و rerun که داشبورد نگه می‌دارد کنار گذاشته می‌شود، بنابراین یک اجرای مجدد از داشبورد آن را حذف نمی‌کند؛ `--devtools-secret-env` را ترجیح دهید. [حذف اطلاعات محرمانه](/docs/devtools/dashboard#secret-redaction) را ببینید. |
| `--devtools-secret-env <NAME>` (تکرارپذیر) | `devtools_secret_envs` (نام متغیرها، یکی در هر خط) | مقدار این متغیر محیطی را که در شروع خوانده می‌شود حذف کن؛ یک اجرای مجدد آن را به ارث می‌برد. `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` همین کار را می‌کند. |

بالاترین اولویت برنده است: CLI، سپس ini، سپس محیط که در ادامه آمده است. `pytest -o devtools=false` پیش‌فرض پروژه را برای یک اجرا خاموش می‌کند و `pytest -o devtools_trace_policy=on` همین کار را برای هر یک از بقیه انجام می‌دهد.

| متغیر | اثر |
|---|---|
| `DEVTOOLS_ENABLE=1` | ضبط را روشن کن، وقتی هیچ پرچم یا گزینه‌ی ini از قبل این کار را نکرده باشد. |
| `DEVTOOLS_PORT=<n>` | به داشبوردی که از قبل روی این پورت گوش می‌دهد متصل شو؛ همچنین فعال‌سازی را انجام می‌دهد. |
| `DEVTOOLS_HOST=<host>` | میزبانی که داشبورد از طریق آن در دسترس است (پیش‌فرض `localhost`). |
| `DEVTOOLS_TRACE=1` | به‌جای باز کردن داشبورد یک بایگانی trace بنویس. برای یک اسکریپت ساده حالت را انتخاب می‌کند؛ زیر pytest به‌تنهایی اجرا را فعال نمی‌کند. |
| `DEVTOOLS_TRACE_GRANULARITY=<session\|test>` | حالت Trace: یک بایگانی برای کل اجرا، یا یکی برای هر تست. محیطی است، بنابراین هرگز به‌تنهایی حالت trace را انتخاب نمی‌کند - آن را با `DEVTOOLS_TRACE=1` جفت کنید. |
| `DEVTOOLS_TRACE_RESOURCES=none` | حالت Trace: هیچ stylesheet یا فونتی در بایگانی ذخیره نکن. |
| `DEVTOOLS_TRACE_POLICY=<policy>` | حالت Trace: کدام بایگانی‌ها ارزش نگه‌داشتن دارند. محیطی است، بنابراین هرگز به‌تنهایی حالت trace را انتخاب نمی‌کند - آن را با `DEVTOOLS_TRACE=1` جفت کنید. |
| `DEVTOOLS_FILMSTRIP=0` | حالت Trace: filmstrip متراکم را از بایگانی کنار بگذار. |
| `DEVTOOLS_A11Y=0` | حالت Trace: از درخت A11y و مستطیل‌های عناصر برای هر action صرف‌نظر کن. |
| `DEVTOOLS_MASK_INPUTS=0` | فیلدهای رمز عبور را همان‌طور که تایپ شده‌اند در صفحه‌ی بازپخش‌شده ضبط کن، و حذف رمزهای عبور تایپ‌شده و سرآیندهای اعتبارنامه را از آنچه آداپتور ارسال می‌کند متوقف کن. |
| `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` | مقادیر این متغیرهای محیطی را که در شروع خوانده می‌شوند از همه‌ی آنچه آداپتور ارسال می‌کند حذف کن. |
| `DEVTOOLS_MASK_SELECTORS=.a,.b` | CSS selectorهای جداشده با کاما که موارد منطبق با آن‌ها نیز در صفحه‌ی بازپخش‌شده پوشانده می‌شوند. |
| `DEVTOOLS_OPEN=0` | پنجره‌ی داشبورد را باز نکن (CI). |
| `DEVTOOLS_BIDI=0` | BiDi و همراه با آن ضبط کنسول و شبکه را غیرفعال کن. |
| `DEVTOOLS_RUN_ID=<id>` | چند فرایند را در یک اجرا به هم بپیوند. |
| `DEVTOOLS_BACKEND_CMD=<cmd>` | backend را به‌جای فرمان تعیین‌شده با یک فرمان صریح شروع کن. |

متغیرهایی که برای شما تنظیم می‌شوند نه توسط شما (فهرست شده‌اند تا یک مقدار غیرمنتظره قابل تشخیص باشد): `DEVTOOLS_RUNNER_CWD`، `DEVTOOLS_APP_REUSE` / `DEVTOOLS_APP_HOST` / `DEVTOOLS_APP_PORT` و `DEVTOOLS_RERUN_LAUNCH_COMMAND`.

backend یک برنامه‌ی Node است، بنابراین **Node.js نسخه‌ی 22.23.4+، 24.22.1+ یا 26.12.1+ باید در همه‌ی حالت‌ها در دسترس باشد** (اولین نسخه‌هایی که اصلاحیه‌ی مخزن CA برای به خطر افتادن CA میانی eMudhra را دارند؛ خطوط فرد 23 و 25 پذیرفته نمی‌شوند) - حتی در حالت trace که هیچ پنجره‌ی داشبوردی باز نمی‌شود. موضوع فقط UI نیست: جمع‌آورنده‌ی صفحه توسط backend ارائه می‌شود، کل جریان رویدادها از طریق WebSocket آن منتقل می‌شود، و در حالت trace همان چیزی است که بایگانی را می‌سازد. `enable()` از ابتدا وجود Node را بررسی می‌کند و آنچه را که کم است نام می‌برد، به‌جای اینکه بعداً به‌صورت یک timeout در ایجاد فرایند شکست بخورد. آداپتور backend را به این ترتیب برای شما پیدا یا راه‌اندازی می‌کند: backendی که این اجرا را به‌عنوان یک اجرای مجدد ایجاد کرده، سپس `DEVTOOLS_PORT` (اتصال)، سپس `DEVTOOLS_BACKEND_CMD`، سپس backendی که با `selenium-devtools install-backend` نصب شده، سپس `npx @wdio/devtools-backend@<pinned version>`. نسخه‌ی pin‌شده برای هر انتشار آداپتور ثابت است، بنابراین backend همیشه با قرارداد ارتباطی آداپتور سازگار است. backend همچنین اسکریپت‌های صفحه را که آداپتور پس از هر فرمان اجرا می‌کند ارائه می‌دهد (بررسی آمادگی جمع‌آورنده، تزریق و تخلیه‌ی آن، و خواندن زمان‌بندی ناوبری)، بنابراین این اسکریپت‌ها همان‌هایی هستند که آداپتورهای JavaScript اجرا می‌کنند. backendی که خودتان شروع می‌کنید یا با `DEVTOOLS_PORT` یا `DEVTOOLS_BACKEND_CMD` به آن متصل می‌شوید، باید حداقل به اندازه‌ی نسخه‌ی pin‌شده‌ی آداپتور جدید باشد: در برابر یک نسخه‌ی قدیمی‌تر، اجرا یک هشدار ثبت می‌کند و با خاموش بودن بازپخش DOM و زمان‌بندی‌های ناوبری ادامه می‌یابد. اگر ترجیح می‌دهید خودتان آن را مدیریت کنید، [اجرای مستقل backend](/docs/devtools/dashboard#running-the-backend-on-its-own) را ببینید، یا `DEVTOOLS_PORT` را به backendی که از قبل اجرا می‌کنید اشاره دهید، که در این صورت به Node محلی نیازی نیست.

### Assertionها {#assertions}

عبارات `assert` موفق و ناموفق به‌صورت ردیف‌هایی که **expected** و **actual** را در خود دارند ظاهر می‌شوند، و شکست‌ها به زبانه‌ی Errors می‌رسند. `assert` در Python یک عبارت است نه یک فراخوانی، بنابراین برخلاف patch کردن `node:assert` در آداپتور Node، چیزی برای wrap کردن وجود ندارد - نتیجه از اجراکننده می‌آید.

یک ردیف assertion همچنین عنصری را که مقدارش از آن خوانده شده نام می‌برد، بنابراین انتخاب ردیف دور آن عنصر کادر می‌کشد: `assert heading.text == "Secure Area"` locatorی را که `heading` با آن پیدا شده در خود دارد، و همین‌طور مقداری از `get_attribute`، `is_displayed` یا هر خواندن دیگری از عنصر. فقط خواندنی که پیش‌تر در همان تست انجام شده حساب می‌شود. مقداری که از خود صفحه خوانده شود، مانند `driver.title` یا `driver.current_url`، هیچ عنصری را نام نمی‌برد، حتی وقتی متن عنصری همان باشد.

**زیر pytest**، مقادیر از بازنویس assertion می‌آیند، بنابراین هر ردیف عملوندهای واقعی دارد. ضبط assertionهای *موفق* به `enable_assertion_pass_hook` مربوط به pytest نیاز دارد که افزونه خودش آن را روشن می‌کند. یک نکته: pytest برای هر ماژول، *هنگام بازنویسی آن*، تصمیم می‌گیرد که آیا آن hook را منتشر کند یا نه، بنابراین ماژولی که bytecode بازنویسی‌شده‌ی آن پیش از نصب افزونه cache شده باشد، فقط شکست‌ها را گزارش می‌دهد. آداپتور این را یک بار در زمان جمع‌آوری اعلام می‌کند و cacheی را که باید حذف شود نام می‌برد - که **همیشه** `__pycache__` کنار تست‌های شما نیست، زیرا `sys.pycache_prefix` (که به‌طور پیش‌فرض در Python سیستمی macOS تنظیم شده) همه‌ی ماژول‌های بازنویسی‌شده را به یک درخت مرکزی می‌فرستد.

**در یک اسکریپت ساده** هیچ بازنویسی وجود ندارد، بنابراین نتایج از رویدادهای خط مفسر می‌آیند و مقادیر از frameی که در آستانه‌ی اجرای assert است خوانده می‌شوند. فقط خواندن‌هایی که نمی‌توانند کد شما را اجرا کنند تعیین می‌شوند: یک literal یا یک متغیر محلی تعیین می‌شود، یک attribute یا یک فراخوانی نه، زیرا ارزیابی دوباره‌ی `driver.current_url` یک فرمان WebDriver دیگر صادر می‌کند. assertionی که مقدار مشاهده‌شده‌ی آن به این شکل قابل خواندن نباشد هیچ عنصری را نام نمی‌برد، زیرا حدس زدن فقط از روی مقدار مورد انتظار می‌توانست دور عنصری کادر بکشد که زمانی همان متن را داشته است.

</TabItem>
</Tabs>

## حالت Trace {#trace-mode}

مسیر ضبط headless، در **هر دو زبان** - هیچ پنجره‌ی UI مربوط به DevTools باز نمی‌شود و اجرا یک بایگانی trace قابل حمل در پوشه‌ی `test-results/` می‌نویسد که شکلی مشابه artifact مربوط به trace در WebdriverIO دارد. این دو فقط در میزان قابل تنظیم بودن artifact و در اینکه چه کسی آن را می‌سازد تفاوت دارند.

`DEVTOOLS_CAPTURE_TIMING=1` در یک اجرای حالت trace، در هر دو زبان، زمان هر ضبط مربوط به action را اندازه می‌گیرد. وقتی trace نوشته می‌شود، اجرا یک جدول برای هر probe در stderr چاپ می‌کند و رکوردهای خام را به `capture-timing-<pid>.ndjson` در کنار trace اضافه می‌کند. این فقط اندازه‌گیری می‌کند؛ [اندازه‌گیری هزینه‌ی ضبط](/docs/devtools/wdio/trace-mode#measuring-capture-cost) را ببینید.

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

در پایان نشست، آداپتور خودش `trace-<sessionId>.zip` (یا یک دایرکتوری) را در `test-results/` کنار دایرکتوری تعیین‌شده‌ی تست / پیکربندی می‌نویسد.

```js
DevTools.configure({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // اختیاری؛ پیش‌فرض 'zip'
})
```

اتصال پورت backend، پنجره‌ی UI و گزینه‌ی `screencast` همگی در حالت trace نادیده گرفته می‌شوند. برای مرجع کامل ویژگی‌ها (محتوای artifact، نمایشگر، تست موبایل، زمان انتخاب `zip` در برابر `ndjson-directory`)، [صفحه‌ی حالت Trace](/docs/devtools/wdio/trace-mode) را ببینید.

### artifactهای هر تست و نگه‌داری

در `traceGranularity: 'test'` هر تست پوشه‌ی artifact مخصوص خود را می‌گیرد و `tracePolicy` تعیین می‌کند کدام‌ها نگه داشته شوند (مثلاً `retain-on-failure`). در این حالت همچنین می‌توانید یک `screenshot` (PNG) و `video` (`.webm`) برای هر تست ضبط کنید و یک `filmstrip` متراکم را برای پیمایش فریم‌به‌فریم در trace فعال کنید. وقتی یک آداپتور اجراکننده‌ی `allure-js-commons` فعال باشد، traceها / اسکرین‌شات‌ها / ویدیوهای هر تست به‌صورت درون‌خطی به گزارش Allure پیوست می‌شوند (و `emitArtifactsManifest` خودکار فعال می‌شود)؛ در غیر این صورت در `test-results/` نوشته شده و در manifest ثبت می‌شوند.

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

هیچ شیء گزینه‌ای برای تنظیم وجود ندارد - یک پرچم زیر pytest، یک آرگومان کلیدواژه‌ای در یک اسکریپت:

```bash
pytest --devtools-trace tests/        # شامل --devtools
DEVTOOLS_TRACE=1 python3 login.py     # اسکریپت ساده؛ مشابه devtools.enable(trace=True)
```

```python title="login.py"
devtools.enable(trace=True)           # به‌جای باز کردن داشبورد یک trace.zip بنویس
```

بایگانی در `test-results/` کنار فایل تستی قرار می‌گیرد که اولین فرمان ضبط‌شده از آن آمده است - همان دایرکتوری‌ای که ویدیوهای screencast از قبل در آن نوشته می‌شوند - با نام `trace-<sessionId>.zip`، یا وقتی [یک بایگانی برای هر تست](#how-many-archives-and-which-ones-to-keep) درخواست کنید، با نام هر تست. وقتی هیچ فرمانی مکان منبعی از کد شما نداشته باشد، به `test-results/` زیر دایرکتوری جاری برمی‌گردد.

**هیچ پنجره‌ی داشبوردی باز نمی‌شود.** artifact خروجی است، و یک اجرای زنده تا زمانی که پنجره را ببندید روی آن مسدود می‌ماند - یک پنجره نوشتن یک فایل را به یک نشست تعاملی تبدیل می‌کرد. backend همچنان شروع می‌شود، زیرا همان چیزی است که بایگانی را *می‌سازد*: تبدیل‌های trace به TypeScript هستند، بنابراین یک اجرای Python آن‌ها را از backend درخواست می‌کند به‌جای اینکه نسخه‌ی دومی از آن‌ها را همراه داشته باشد. این تنها تفاوت با حالت trace بدون backend در آداپتور JavaScript است، و دلیل اینکه [Node.js نسخه‌ی 22.23.4+، 24.22.1+ یا 26.12.1+ در همه‌ی حالت‌ها لازم است](#configuration-options).

حالت Trace صفحه را (یک اسکرین‌شات، به‌علاوه‌ی درخت A11y در یک صفحه) فقط پس از فرمانی که می‌تواند آن را تغییر دهد ضبط می‌کند، همان‌طور که آداپتور JavaScript انجام می‌دهد. یک خواندن، انتظار یا جستجو (`find_element`، `.text`، `is_displayed()`، `is_enabled()`، `current_url`، `title`، `get_attribute`، ...) هیچ اسکرین‌شاتی نمی‌گیرد و ردیف آن ضبطِ آخرین فرمانی را نشان می‌دهد که اسکرین‌شات گرفته است. فرمانی که آداپتور نمی‌داند یک خواندن است ضبط می‌شود، بنابراین یک اسکریپت یا یک زنجیره‌ی `actions` که صفحه را جابه‌جا می‌کند ضبط می‌شود. اولین فرمان هر تست که در trace ردیف دارد حتی اگر خواندن باشد ضبط می‌شود، بنابراین تستی که با خواندن‌ها شروع می‌شود یک فریم دارد، و وقتی خواندن‌هایی پس از آخرین ضبط یک تست بیایند، پایان تست یک ضبط دیگر می‌گیرد که با زمان آن ضبط مهر می‌خورد و جایگزین آن می‌شود. در یک برنامه‌ی native، ضبط شامل اسکرین‌شات و منبع صفحه است.

بدون یک screencast ارسالی (یک برنامه‌ی native، Safari، Firefox)، filmstrip از همین اسکرین‌شات‌ها ساخته می‌شود، بنابراین فرمانی که ضبط نمی‌گیرد همچنان می‌تواند فقط برای filmstrip یکی بگیرد، بدون اسکرین‌شات ردیف و بدون درخت A11y: هر فرمانی که یک `WebDriverWait` صادر می‌کند و برمی‌گردد (pollی که خطا می‌دهد، مانند `NoSuchElementException`، هیچ ضبطی نمی‌گیرد)، و هر خواندن دیگری پس از گذشت 200 ms (بازه‌ی poll در آداپتور JavaScript) از آخرین فریم. ضبط پایان تست نیز یک فریم است، بنابراین filmstrip همان‌جایی تمام می‌شود که تست تمام شد.

فراتر از ردیف‌های فرمان، اسکرین‌شات‌ها و selectorها، کنسول و شبکه که در بالا توضیح داده شد، بایگانی این موارد را نیز در خود دارد:

| در بایگانی | پیش‌فرض | انصراف |
|---|---|---|
| سفر در زمان DOM - جریان mutationهایی که player گام‌به‌گام بازپخش می‌کند | روشن | - |
| filmstrip متراکم - فریم‌های screencast که به‌جای یک `.webm` در trace قرار می‌گیرند | روشن | `DEVTOOLS_FILMSTRIP=0` |
| درخت A11y و overlay عناصر - که در کنار هر فرمان ضبط‌شده خوانده می‌شوند، با دو رفت‌وبرگشت اضافه برای هر کدام | روشن | `DEVTOOLS_A11Y=0` |

حالت Trace هیچ `.webm`ای رمزگذاری نمی‌کند، بنابراین به `ffmpeg` نیازی ندارد - فریم‌ها *خودشان* filmstrip هستند.

**خروجی هنگام پایان اجرا درخواست می‌شود، نه هنگام خروج فرایند** - pytest در `sessionfinish` درخواست می‌کند و `disable()` در یک اسکریپت پیش از بستن transport خروجی می‌گیرد، بنابراین CI چه پنجره‌ای در کار بوده باشد یا نه، artifact را دریافت می‌کند.

### چند بایگانی، و کدام‌ها را نگه داریم {#how-many-archives-and-which-ones-to-keep}

دو تنظیم این را تعیین می‌کنند و هیچ‌کدام خارج از حالت trace معنایی ندارند.

**Granularity** - اجرا چند بایگانی می‌نویسد:

| `--devtools-trace-granularity` | نتیجه |
|---|---|
| `session` (پیش‌فرض) | یک بایگانی برای کل اجرا. |
| `test` | یک بایگانی برای هر تست، که هر کدام فقط فرمان‌ها، کنسول، شبکه، mutationهای DOM، درخت‌های a11y و فریم‌های screencast خود آن تست را در بر دارد. |

عمداً هیچ مقدار `spec` در اینجا وجود ندارد. spec این آداپتور *همان* فایل تست آن است، بنابراین یک نام سوم فقط می‌توانست بی‌صدا به معنای یکی از دو مورد بالا باشد.

**Policy** - کدام یک از آن بایگانی‌ها نگه داشته می‌شوند:

| `--devtools-trace-policy` | نتیجه |
|---|---|
| `on` (پیش‌فرض) | همه چیز را نگه دار. |
| `retain-on-failure` | فقط آنچه شکست خورده را نگه دار. |
| `retain-on-first-failure`، `on-first-retry`، `on-all-retries`، `retain-on-failure-and-retries` | پذیرفته می‌شوند، اما امروز **دقیقاً مانند `retain-on-failure`** رفتار می‌کنند. |

این چهار مورد آخر هنوز از تلاش مجدد آگاه نیستند، و بهتر است این را صریح بگوییم تا اینکه از روی بایگانی‌ای که انتظارش را داشتید کشف کنید: هیچ چیزی که این آداپتور منتقل می‌کند شماره‌ی تلاش ندارد، بنابراین یک تست تلاش‌مجدد نتیجه‌ی قبلی خود را بازنویسی می‌کند و پرسش مربوط به تلاش مجدد اصلاً قابل طرح نیست. backend این کاهش قابلیت را ثبت می‌کند به‌جای اینکه وانمود کند خلاف آن است. فقط اگر `retain-on-failure` را زیر نامی می‌خواهید که بعداً معنای بیشتری خواهد داشت، یکی از آن‌ها را انتخاب کنید.

این دو با هم ترکیب می‌شوند:

| Granularity | Policy | آنچه دریافت می‌کنید |
|---|---|---|
| `test` | `retain-on-failure` | فقط تست‌هایی که شکست خورده‌اند. |
| `session` | `retain-on-failure` | بایگانی کل اجرا، اگر چیزی در آن شکست خورده باشد. |
| هر کدام | `on` | همه چیز. |

هر بایگانی نگه‌داشته‌شده در granularity `test` به نام تست خود نام‌گذاری می‌شود (`trace-<test>-<hash>.zip`، که hash از nodeid تست گرفته می‌شود تا دو مورد پارامتری با عنوان یکسان نتوانند یکدیگر را بازنویسی کنند). اجرایی که چیزی نگه نمی‌دارد اصلاً چیزی نمی‌نویسد، و نکته همین است - بایگانی‌هایی که برایتان می‌ماند همان‌هایی هستند که ارزش باز کردن دارند، و یک خروجی ردشده یعنی سیاست در حال کار است نه یک شکست.

تنظیم آن‌ها برای یک اجرا:

```bash
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

یا commit کردن آن‌ها، تا مشارکت‌کننده‌ای که پروژه را clone می‌کند بدون نیاز به توضیح به همان شکل ضبط کند:

```ini title="pytest.ini"
[pytest]
devtools_trace = true
devtools_trace_granularity = test
devtools_trace_policy = retain-on-failure
```

`[tool.pytest.ini_options]` در `pyproject.toml` همین کلیدها را می‌پذیرد، و `pytest -o devtools_trace_policy=on tests/` یکی از آن‌ها را برای یک اجرای واحد بدون ویرایش فایل بازنویسی می‌کند. یک نسخه‌ی کاملاً توضیح‌دار - هر تنظیم و هر متغیر محیطی، همراه با کاربرد هر یک - در مخزن در [`examples/selenium-py/pytest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py/pytest) قرار دارد.

یک اسکریپت ساده همین دو را به‌صورت آرگومان کلیدواژه‌ای می‌دهد:

```python title="login.py"
devtools.enable(trace_granularity='test', trace_policy='retain-on-failure')
```

**نام بردن صریح از هر یک، حالت trace را انتخاب می‌کند.** پرچم CLI، گزینه‌ی ini و آرگومان `enable()` همگی آن را در بر دارند، زیرا یک policy یا granularity در حالت زنده معنایی ندارد و رعایت یکی بدون آن حالت، بی‌صدا آنچه را خواسته‌اید کنار می‌گذاشت. `DEVTOOLS_TRACE_POLICY` و `DEVTOOLS_TRACE_GRANULARITY` عمداً این کار را **نمی‌کنند**: یک متغیر export‌شده محیطی است و ممکن است برای اسکریپت دیگری در همان shell تنظیم شده باشد، بنابراین تغییر یک اجرای زنده به حالت trace بر این اساس، داشبوردی را که کسی نخواسته از دست بدهد می‌گرفت - آن‌ها را با `DEVTOOLS_TRACE=1` جفت کنید. اجرایی که در نهایت یک تنظیم trace export‌شده را نادیده بگیرد، یک هشدار ثبت می‌کند به‌جای اینکه شما را با بایگانی‌ای که هرگز ظاهر نشد تنها بگذارد.

زیر pytest، یک مقدار صریح `devtools_trace` در سطح خود و سطوح پایین‌تر بر آن استنتاج اولویت دارد، بنابراین `pytest -o devtools_trace=false` از پروژه‌ای که فایل ini آن یک policy یا granularity را commit کرده، یک اجرای زنده می‌گیرد. خط فرمان (پرچم‌های `--devtools-trace*` و `-o`) یک سطح است، فایل ini سطح بعدی، و اولین ردیف زیر که اعمال شود تصمیم می‌گیرد:

| حالت Trace تعیین می‌شود توسط | نتیجه |
|---|---|
| `--devtools-trace` | روشن |
| `-o devtools_trace=<bool>` | همان مقدار |
| `--devtools-trace-policy` / `--devtools-trace-granularity`، یا `-o` برای هر کدام | روشن |
| `devtools_trace` در فایل ini | همان مقدار |
| یک policy یا granularity در فایل ini | روشن |
| `DEVTOOLS_TRACE` | وقتی هیچ‌کدام از موارد بالا تصمیم نگرفته باشند، توسط `enable()` خوانده می‌شود |

هیچ پرچمی برای «trace خاموش» وجود ندارد، بنابراین `-o devtools_trace=false` روشی است که خط فرمان این را بیان می‌کند. یک policy یا granularity که بدون حالت trace باقی بماند هیچ اثری ندارد، به‌تنهایی ضبط را روشن نمی‌کند، و اجرا یک هشدار با نام آن ثبت می‌کند.

</TabItem>
</Tabs>

### مشاهده‌ی trace

هر فایل trace با فرمت `.zip` را در player رسمی باز کنید — همان UI مربوط به DevTools در حالت اختصاصی **player**:

```bash
npx show-trace path/to/trace.zip      # در پروژه‌ای که آداپتور را نصب کرده است
npx show-trace test-results/          # پوشه‌ای از zipهای هر تست، فهرست‌شده بر اساس تست
pnpm show-trace path/to/trace.zip     # از monorepo مربوط به devtools
```

فایل اجرایی `show-trace` همراه `@wdio/selenium-devtools` ارائه می‌شود، بنابراین در هر پروژه‌ای که آن را نصب کند در دسترس است — بدون وابستگی اضافه. یک پروژه‌ی Python هیچ آداپتور JavaScript نصب نمی‌کند، اما همان player همراه backendی ارائه می‌شود که آداپتور از قبل برای شما دریافت می‌کند: `npx -p @wdio/devtools-backend show-trace path/to/trace.zip`.

از آنجا که آداپتور Selenium **جریان mutationهای DOM** صفحه و یک snapshot از عنصر / دسترس‌پذیری برای هر فرمان را در کنار هر اسکرین‌شات ضبط می‌کند، یک trace از Selenium مجموعه‌ی کامل ویژگی‌های player را به کار می‌اندازد — سفر در زمان DOM، زبانه‌ی A11y و overlay انتخاب locator، زبانه‌ی Transcript با Copy-for-LLM، تودرتویی Feature → Scenario → Step در Cucumber، و خط زمانی قابل پیمایش. یک trace از Python همان جریان mutation و snapshot هر action را در خود دارد (خواندن عنصر / a11y در آنجا فقط در حالت trace است و به‌طور پیش‌فرض روشن است)؛ تودرتویی Gherkin تنها موردی است که معادلی در pytest ندارد.

trace از یک schema قابل حمل NDJSON استفاده می‌کند، بنابراین همان `.zip` (یا دایرکتوری) در سایر نمایشگرهای trace سازگار نیز باز می‌شود. برای راهنمای کامل، صفحه‌ی **[Trace Player](/docs/devtools/trace-player)** را ببینید.

برای باز کردن یک trace بدون نصب چیزی، یا برای اشتراک‌گذاری پیوندی به آن، از [player میزبانی‌شده](/docs/devtools/trace-player#hosted-player) در [trace.webdriver.io](https://trace.webdriver.io) استفاده کنید: zip را در زبانه‌ی مرورگر شما تجزیه می‌کند و چیزی آپلود نمی‌کند، یک zip را با `?trace=<url>` از یک URL باز می‌کند، و یک [پیوند](/docs/devtools/trace-player#links) می‌تواند action و زبانه‌ای را که باید باز شود نام ببرد.

## API عمومی

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure(opts)             // تنظیم گزینه‌های زمان اجرا (بالا را ببینید)
DevTools.startTest(name, meta?)      // علامت‌گذاری یک مرز تست نام‌دار (فقط اسکریپت‌های ساده‌ی Node)
DevTools.endTest('passed'|'failed'|'skipped'|'pending')
```

زیر Mocha / Jest / Cucumber افزونه خودکار به چرخه‌ی عمر اجراکننده hook می‌شود، بنابراین نیازی به `startTest` / `endTest` دستی ندارید - فراخوانی آن‌ها ردیف‌های تکراری ایجاد می‌کند.

</TabItem>
<TabItem value="python" label="Python">

```python
import selenium_devtools as devtools

devtools.enable()                     # اتصال و ابزارگذاری؛ idempotent
devtools.disable()                    # برچیدن؛ دو بار فراخوانی آن امن است
devtools.wait_for_dashboard_close()   # مسدود ماندن تا بسته شدن پنجره
devtools.get_capturer()               # SessionCapturer زنده، یا None
devtools.dashboard_url()              # URLی که داشبورد روی آن ارائه می‌شود
devtools.export_trace()               # همین حالا بایگانی trace را بنویس (فقط حالت trace)
```

`enable()` یک `host` و `port` اختیاری، به‌علاوه‌ی آرگومان‌های کلیدواژه‌ای می‌پذیرد:

```python
devtools.enable(trace=True)                            # یک trace.zip بنویس؛ هیچ پنجره‌ای باز نکن
devtools.enable(trace=True, filmstrip=False)           # ... بدون filmstrip متراکم
devtools.enable(trace=True, a11y=False)                # ... بدون خواندن عنصر / a11y برای هر action
devtools.enable(trace_granularity='test')              # ... یک بایگانی برای هر تست (شامل trace=True)
devtools.enable(trace_policy='retain-on-failure')      # ... فقط موارد شکست‌خورده را نگه دار (شامل trace=True)
```

`filmstrip` و `a11y` فقط در حالت trace اعمال می‌شوند و هر کدام به‌طور پیش‌فرض روشن هستند (`DEVTOOLS_FILMSTRIP` / `DEVTOOLS_A11Y` همین را از طریق محیط تنظیم می‌کنند). `trace` به `DEVTOOLS_TRACE` برمی‌گردد. `trace_granularity` و `trace_policy` به `DEVTOOLS_TRACE_GRANULARITY` / `DEVTOOLS_TRACE_POLICY` برمی‌گردند، و دادن هر یک از آن‌ها به‌تنهایی حالت trace را روشن می‌کند - [چند بایگانی، و کدام‌ها را نگه داریم](#how-many-archives-and-which-ones-to-keep) را ببینید. مقداری خارج از مجموعه‌ی پذیرفته‌شده هشدار می‌دهد و به پیش‌فرض برمی‌گردد به‌جای اینکه بعداً به‌صورت یک فایل گمشده کشف شود.

زیر pytest افزونه همه‌ی این‌ها را از `--devtools` / `--devtools-trace` (یا گزینه‌ی ini منطبق، یا `DEVTOOLS_ENABLE=1`) هدایت می‌کند، و مرزهای تست از hookهای خود pytest می‌آیند - هیچ معادل `startTest` / `endTest` برای فراخوانی وجود ندارد.

</TabItem>
</Tabs>

## نمونه‌ها

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

نمونه‌های کارآمد در دایرکتوری سطح بالای `examples/` در مخزن قرار دارند. workspace را یک بار build کنید (`pnpm install && pnpm build`)، سپس از ریشه‌ی مخزن اجرا کنید. `pnpm demo:selenium` نمونه‌ی پیش‌فرض (Cucumber) را اجرا می‌کند؛ نسخه‌های مربوط به هر اجراکننده عبارت‌اند از:

| دایرکتوری | اجراکننده | فرمان |
|-----------|--------|---------|
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha | `pnpm --filter @wdio/selenium-devtools example:mocha` |
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha + allure-mocha | `pnpm --filter @wdio/selenium-devtools example:mocha:allure` |
| [`examples/selenium-js/jest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/jest) | Jest | `pnpm --filter @wdio/selenium-devtools example:jest` |
| [`examples/selenium-js/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/cucumber) | Cucumber | `pnpm demo:selenium` |
| [`examples/selenium-js/mobile/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mobile) | Mocha روی Appium | `pnpm demo:selenium:mobile` |

</TabItem>
<TabItem value="python" label="Python">

نمونه‌های Python در [`examples/selenium-py/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py) قرار دارند. آداپتور را نصب کنید و workspace را یک بار build کنید (`pnpm install && pnpm build`، تا backend وجود داشته باشد)، سپس از ریشه‌ی مخزن اجرا کنید. دموها `python3` خام را اجرا می‌کنند، بنابراین آداپتور باید در همان مفسر نصب شده باشد: `python3 -m venv .venv && source .venv/bin/activate && pip install -e packages/selenium-devtools-py`.

| نمونه | آنچه نشان می‌دهد | فرمان |
|---|---|---|
| `scripts/web_form.py` | راه‌اندازی سه‌خطی اسکریپت ساده | `pnpm demo:python` |
| `scripts/login.py` | یک اسکریپت طولانی‌تر: ناوبری، پر کردن فرم، assertionها | `pnpm demo:python:login` |
| `mobile/android/`، `mobile/ios/` | Appium: برنامه‌ی Clock در Android، یا Settings در iOS با `DEVTOOLS_MOBILE_PLATFORM=ios` (ابتدا `pip install -r examples/selenium-py/requirements-mobile.txt`) | `pnpm demo:python:mobile` |
| `pytest/` | pytest با یک کلاس و یک تست در سطح ماژول، به‌علاوه‌ی یک `pytest.ini` که `devtools = true` را commit می‌کند و هر تنظیم دیگر را همراه با کارکردش توضیح می‌دهد. به‌صورت زنده اجرا می‌شود؛ `DEVTOOLS_MODE=trace` آن را از طریق `conftest.py` خود نمونه به یک بایگانی برای هر تست شکست‌خورده تغییر می‌دهد (خود آداپتور `DEVTOOLS_MODE` را نمی‌خواند) | `pnpm demo:python:pytest` |

</TabItem>
</Tabs>

## ویژگی‌ها

آداپتور Selenium همان تجربه‌ی UI مربوط به DevTools را که WebdriverIO دارد، در هر دو زبان فراهم می‌کند. هر ویژگی زیر به‌طور خودکار و بدون پیکربندی مختص آن ویژگی ضبط می‌شود — `DevTools.configure({})` پایه در JavaScript، یا `pytest --devtools` در Python. کنسول و شبکه از طریق handlerهای BiDi در Selenium جریان می‌یابند، و در JavaScript یک جمع‌آورنده‌ی تزریقی به‌عنوان جایگزین وجود دارد. پیوندها به مرجع کامل هر ویژگی می‌روند.

- **[اجرای مجدد تعاملی تست و بصری‌سازی](/docs/devtools/wdio/interactive-test-rerunning)** - پیش‌نمایش زنده‌ی مرورگر، اسکرین‌شات برای هر فرمان و اجرای مجدد تست/suite با یک کلیک
- **[Preserve & Rerun (مقایسه)](/docs/devtools/wdio/preserve-and-rerun)** - از یک تست ناموفق snapshot بگیرید، آن را دوباره اجرا کنید و تفاوت دو اجرا را در کنار هم ببینید
- **[پشتیبانی از چند فریم‌ورک](/docs/devtools/wdio/multi-framework-support)** - تشخیص خودکار Mocha، Jest، Cucumber یا یک اسکریپت ساده در JavaScript؛ pytest یا یک اسکریپت ساده در Python
- **[لاگ‌های کنسول](/docs/devtools/wdio/console-logs)** - ضبط و بررسی خروجی کنسول مرورگر
- **[لاگ‌های شبکه](/docs/devtools/wdio/network-logs)** - نظارت بر فراخوانی‌های API و فعالیت شبکه
- **[فراداده](/docs/devtools/wdio/metadata)** - capabilityهای نشست، محیط و زمان‌بندی برای هر نشست مرورگر
- **[TestLens](/docs/devtools/wdio/testlens)** - پرش از هر فرمان به خط منبعی که آن را اجرا کرده است
- **[Screencast نشست](/docs/devtools/wdio/screencast)** - ضبط خودکار ویدیوی نشست‌های مرورگر
- **زمان‌بندی‌های ناوبری** - پس از هر فرمان ناوبری، زمان‌بندی‌های load / DOM-ready / response، تعداد منابع، کوکی‌ها و اطلاعات سند به ردیف آن فرمان پیوست می‌شوند. خلاصه‌ی ردیف زمان بارگذاری را بر حسب میلی‌ثانیه با دو رقم اعشار نشان می‌دهد، مانند `246.40 ms`؛ زمان‌بندی‌های با دقت کامل در داده‌های عملکرد ردیف باقی می‌مانند
- **[حالت Trace](/docs/devtools/wdio/trace-mode)** - ضبط headless که یک `trace.zip` قابل حمل (بدون پنجره‌ی UI) تولید می‌کند، در هر دو زبان، با تفکیک و نگه‌داری برای هر تست در هر دو (`traceGranularity` / `tracePolicy` در JavaScript؛ `--devtools-trace-granularity` / `--devtools-trace-policy` در Python). `screenshot` / `video` برای هر تست و پیوست درون‌خطی Allure فقط در JavaScript باقی می‌مانند؛ [حالت Trace](#trace-mode) را ببینید

در JavaScript، screencast تنها ویژگی‌ای است که گزینه‌های مخصوص خود را دارد ([گزینه‌های پیکربندی](#configuration-options) را ببینید):

```js
DevTools.configure({ screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 } })
```

در Python خروجی خود اجرا نیز به زبانه‌ی Console می‌رسد: رکوردهای `logging` در Python (مربوط به selenium و آداپتور) و خروجی `print()` تست، که tee می‌شود تا ترمینال شما همچنان آن را نشان دهد.

در Python، screencast به پیکربندی نیاز ندارد: Chrome فریم‌ها را از طریق CDP ارسال می‌کند، سایر مرورگرها به اسکرین‌شات هر فرمان برمی‌گردند، و رمزگذاری `.webm` به `ffmpeg` در `PATH` نیاز دارد. در حالت trace همان فریم‌ها به‌جای یک `.webm` به filmstrip متراکم بایگانی تبدیل می‌شوند، بنابراین چیزی رمزگذاری نمی‌شود و به `ffmpeg` نیازی نیست؛ بدون یک جریان ارسالی، آن filmstrip از اسکرین‌شات‌های فرمان‌های ضبط‌شده به‌علاوه‌ی pollهای انتظار و خواندن‌ها حداکثر هر 200 ms ساخته می‌شود ([حالت Trace](#trace-mode) را ببینید).

## نحوه‌ی کار

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

افزونه در زمان import، prototypeهای `Builder`، `WebDriver` و `WebElement` در `selenium-webdriver` را patch می‌کند:

- **`Builder.build()`** - پس از ساخت، driver در session capturer ثبت می‌شود و backend مربوط به DevTools در یک فرایند فرزند جداشده شروع می‌شود.
- **هر متد عمومی `WebDriver` / `WebElement`** - با ضبط فرمان wrap می‌شود (آرگومان‌ها + نتیجه + اسکرین‌شات + منبع فراخوانی).
- **`WebDriver.quit()`** - یک hook پاک‌سازی await‌شده، رمزگذاری screencast، بافر WebSocket و فراداده‌ی نهایی را پیش از اجرای quit اصلی تخلیه می‌کند.

وقتی BiDi در دسترس باشد (Chrome ≥114)، لاگ‌های کنسول، استثناهای JavaScript و رویدادهای شبکه مستقیماً از طریق handlerهای BiDi در Selenium جریان می‌یابند. در غیر این صورت افزونه به یک اسکریپت جمع‌آورنده‌ی تزریقی در سمت مرورگر برمی‌گردد، بنابراین یک نشست Safari یا Appium همچنان همه‌ی درخواست‌ها را از دو منبع متعلق به خود صفحه فهرست می‌کند. یک فراخوانی `fetch` / `XMLHttpRequest` از patch جمع‌آورنده عبور می‌کند و متد، سرآیندها، وضعیت و بدنه‌ی خود را در بر دارد. هر بارگذاری دیگر (سند، اسکریپت‌ها، styleها، تصاویر، فونت‌ها) از بافر Resource Timing صفحه با زمان‌بندی و اندازه‌ی آن می‌آید، اما بدون سرآیندها یا بدنه، و در Safari بدون وضعیت؛ زبانه‌ی Network این را روی هر ردیف از این دست اعلام می‌کند.

یک `driver.wait()` یک ردیف است با نام آنچه منتظرش بوده، با فرمان‌هایی که شرط آن صادر کرده به‌صورت تودرتو زیر آن، به‌جای یک ردیف برای هر poll؛ [انتظارها](/docs/devtools/wdio/trace-mode#waits) را ببینید.

جمع‌آورنده‌ی سمت صفحه در شروع سند از طریق BiDi (`script.addPreloadScript`) ثبت می‌شود، بنابراین هر صفحه پیش از اجرای هر اسکریپت خودش، خود را ابزارگذاری می‌کند؛ بدون BiDi به تزریق یک `<script>` پس از هر ناوبری برمی‌گردد. این جمع‌آورنده **جریان mutationهای DOM** صفحه و یک snapshot از عنصر / دسترس‌پذیری برای هر فرمان را ضبط می‌کند، بنابراین یک trace به اندازه‌ی کافی داده برای بازسازی DOM زنده در هر گام دارد (نگاشت برای هر ناوبری) — این همان چیزی است که سفر در زمان DOM و زبانه‌ی A11y در player را به‌جای یک بازپخش صرفاً مبتنی بر اسکرین‌شات ممکن می‌سازد.

</TabItem>
<TabItem value="python" label="Python">

هیچ prototypeی برای patch کردن وجود ندارد، بنابراین آداپتور Python تنها متدی را که همه‌ی فرمان‌ها از آن عبور می‌کنند، به‌علاوه‌ی حلقه‌ی انتظار selenium، wrap می‌کند:

- **`WebDriver.execute()`** - تنها گلوگاهی که همه‌ی فرمان‌ها از آن عبور می‌کنند. متدهای عنصر نیز به آن واگذار می‌کنند (`self._parent.execute`)، بنابراین `click`، `send_keys` و `text` بدون دست زدن به کلاس‌های عنصر، توسط همان wrapper ضبط می‌شوند.
- **`WebDriverWait.until()` / `until_not()`** - یک انتظار حلقه‌ای در سمت کلاینت است که `execute` فقط pollهای آن را می‌بیند، بنابراین آن نیز patch می‌شود: به یک ردیف با نام آنچه منتظرش بوده تبدیل می‌شود، با فرمان‌هایی که شرط آن صادر کرده به‌صورت تودرتو زیر آن، و یک انتظار منقضی‌شده یک ردیف ناموفق است که `TimeoutException` را در بر دارد. [انتظارها](/docs/devtools/wdio/trace-mode#waits) را ببینید.
- **راه‌اندازی نشست** - در اولین فرمان واقعی، driver ثبت می‌شود، فراداده ارسال می‌شود، و BiDi، جمع‌آورنده و screencast آماده می‌شوند.
- **`quit()`** - پیش از برچیده شدن نشست رهگیری می‌شود، بنابراین screencast رمزگذاری شده و فریم‌های نهایی تخلیه می‌شوند در حالی که driver هنوز وجود دارد.

کنسول، استثناهای JavaScript و شبکه از طریق لایه‌ی BiDi در selenium (4.44+) جریان می‌یابند، که آداپتور با تزریق capability مربوط به `webSocketUrl` در درخواست `newSession` آن را برای شما فعال می‌کند. جایی که driver اصلاً BiDi ارائه نمی‌کند (Safari، و هر نشستی که Appium ارائه می‌دهد)، جمع‌آورنده‌ی تزریقی صفحه به‌جای آن زبانه‌ی Network را از دو منبع متعلق به خود صفحه پر می‌کند. یک فراخوانی `fetch` / `XMLHttpRequest` از patch آن عبور می‌کند و متد، سرآیندها، وضعیت و بدنه را در بر دارد. هر بارگذاری دیگر از بافر Resource Timing سند با زمان‌بندی و اندازه‌ی آن می‌آید، اما بدون سرآیندها یا بدنه، و در Safari بدون وضعیت.

**جریان mutationهای DOM** از همان جمع‌آورنده‌ی سمت مرورگر که در JavaScript است می‌آید، که در شروع سند از طریق BiDi ثبت می‌شود تا یک صفحه پیش از اجرای هر اسکریپت خودش، خود را ابزارگذاری کند. با غیرفعال بودن BiDi (`DEVTOOLS_BIDI=0`)، جمع‌آورنده به‌جای آن برای هر سند با یک `<script>` تزریق می‌شود. در Chrome، screencast توسط مرورگر از طریق یک websocket مستقل CDP ارسال می‌شود — جدا از کانال فرمان نشست، و همین است که یک جریان فریم واقعی را امن می‌کند در حالی که یک نشست Selenium thread-safe نیست.

</TabItem>
</Tabs>

## موبایل (Appium)

نشست‌های Appium در حالت زنده و trace، در هر دو زبان ضبط می‌شوند. یک نشست مرورگر موبایل مانند یک نشست دسکتاپ ضبط می‌شود؛ یک برنامه‌ی native فرمان‌ها، اسکرین‌شات‌ها و داده‌های عنصر را از درخت XML پلتفرم دریافت می‌کند، بدون DOM: در حالت trace فهرست عناصر و درخت دسترس‌پذیری هر action از منبع صفحه‌ی برنامه ساخته می‌شوند که در کنار اسکرین‌شات آن خوانده می‌شود، و در iOS بیشتر هزینه‌ی ضبط همین است. آداپتور Python منبع صفحه را به backend داشبورد می‌فرستد که هنگام نوشتن trace آن‌ها را می‌سازد. این آداپتور بر اساس capabilityهای شروع تصمیم می‌گیرد، بنابراین نیمه‌ی webview یک برنامه‌ی hybrid گویی هنوز native است ضبط می‌شود (فقط سرویس WebdriverIO تغییرات context را دنبال می‌کند).

آن را با `pnpm demo:selenium:mobile` (JavaScript) یا `pnpm demo:python:mobile` (Python) امتحان کنید که از ریشه‌ی یک checkout ساخته‌شده از مخزن devtools اجرا می‌شوند (مراحل راه‌اندازی در [اجرای یک نمونه](/docs/devtools/mobile#running-an-example)). `DEVTOOLS_MOBILE_PLATFORM=ios` spec مربوط به iOS را اجرا می‌کند و `DEVTOOLS_MOBILE=web` مرورگر خود دستگاه را هدایت می‌کند. پیش‌نیازها در [`examples/MOBILE.md`](https://github.com/webdriverio/devtools/blob/main/examples/MOBILE.md) آمده‌اند؛ برای مرجع کامل موبایل، [صفحه‌ی تست موبایل](/docs/devtools/mobile) را ببینید. شبکه‌ی یک برنامه‌ی native زمانی ضبط می‌شود که نشست `appium:intercept: true` را تنظیم کند و Appium افزونه‌ی appium-interceptor را اجرا کند؛ [شبکه‌ی برنامه‌ی native](/docs/devtools/mobile#native-app-network) را ببینید.

## محدودیت‌ها

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| محدودیت | جزئیات |
|-----------|--------|
| اجرای مجدد گام برگ در Cucumber | فیلتر `--name` در Cucumber سناریوها را هدف می‌گیرد، نه گام‌های منفرد Gherkin. اجرای مجدد هر گام در داشبورد زیر Cucumber غیرفعال است. |
| نکته‌ی حالت headless | `headless: true` مقدار `--headless=old` را تزریق می‌کند؛ `--headless=new` در screencast فریم‌های CDP کاملاً سیاه تولید می‌کند. |
| viewport اولیه | iframe مربوط به snapshot در داشبورد تا زمان تکمیل اولین ناوبری و گزارش viewport واقعی توسط جمع‌آورنده‌ی سمت مرورگر، به 1280×800 برمی‌گردد. |
| workerهای موازی | فرایندهای worker در Jest/Vitest هر کدام افزونه را بارگذاری می‌کنند و به‌عنوان یک اجرای جداگانه گزارش می‌دهند، بنابراین داشبورد فقط وضعیت آخرین worker را نگه می‌دارد. برای یک اجرای واحد در داشبورد، به‌صورت سریالی اجرا کنید (`--runInBand`). |
| Safari در حالت زنده | Safari ورودی مصنوعی را فقط به پنجره‌ی جلویی خود تحویل می‌دهد و همچنان موفقیت گزارش می‌کند، بنابراین ورودی‌ای که در حالی صادر شود که پنجره‌ی دیگری جلوست به هیچ جا نمی‌رسد. در Safari افزونه داشبورد را پشت مرورگر باز می‌کند و پیش از هر کلیک روی عنصر، ورودی کلید، پاک کردن یا submit، پنجره‌ی خود نشست را به جلو می‌آورد. حالت Trace هیچ پنجره‌ای باز نمی‌کند و تحت تأثیر قرار نمی‌گیرد. |

</TabItem>
<TabItem value="python" label="Python">

| محدودیت | جزئیات |
|-----------|--------|
| بدون اسکرین‌شات، ویدیو یا پیوست Allure برای هر تست | **بایگانی‌های trace** برای هر تست پشتیبانی می‌شوند (`--devtools-trace-granularity test`)، اما گزینه‌های `screenshot` و `video` برای هر تست در آداپتور JavaScript و پیوست درون‌خطی `allure-js-commons` آن معادلی در Python ندارند - بایگانی‌ها همان artifactها هستند. |
| نگه‌داری آگاه از تلاش مجدد کاهش می‌یابد | `retain-on-first-failure`، `on-first-retry`، `on-all-retries` و `retain-on-failure-and-retries` پذیرفته می‌شوند اما دقیقاً مانند `retain-on-failure` رفتار می‌کنند: هیچ چیزی در انتقال شماره‌ی تلاش ندارد، بنابراین یک تست تلاش‌مجدد نتیجه‌ی قبلی خود را بازنویسی می‌کند. backend این کاهش قابلیت را ثبت می‌کند. |
| Node در همه‌ی حالت‌ها لازم است | backend یک برنامه‌ی Node است - جمع‌آورنده‌ی صفحه را ارائه می‌کند، جریان رویدادها را منتقل می‌کند و بایگانی trace را می‌سازد - بنابراین Node.js نسخه‌ی 22.23.4+، 24.22.1+ یا 26.12.1+ باید حتی در حالت trace که هیچ پنجره‌ای باز نمی‌شود موجود باشد. آداپتور آن را برای شما پیدا یا راه‌اندازی می‌کند. |
| گزینه‌های مرورگر با شماست | هیچ گزینه‌ی `headless` وجود ندارد؛ Chrome را همان‌طور که معمولاً انجام می‌دهید از طریق شیء `Options` خود selenium پیکربندی کنید. |
| ویدیوی حالت زنده به ffmpeg نیاز دارد | بدون `ffmpeg` در `PATH`، رمزگذاری `.webm` با یک هشدار به‌جای خطا نادیده گرفته می‌شود. حالت Trace هیچ رمزگذاری‌ای انجام نمی‌دهد - فریم‌های آن به filmstrip می‌روند - بنابراین هرگز به ffmpeg نیاز ندارد. |

</TabItem>
</Tabs>