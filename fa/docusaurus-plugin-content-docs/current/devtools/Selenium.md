---
id: selenium
title: DevTools برای Selenium
description: "رابط کاربری اشکال‌زدایی DevTools را با هر اجراکنندهٔ تستی به تست‌های Selenium WebDriver در JavaScript یا Python اضافه کنید و حالت trace را فعال کنید."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

آداپتور Selenium WebDriver برای [WebdriverIO DevTools](https://github.com/webdriverio/devtools) که برای اشکال‌زدایی تست‌های Selenium در **JavaScript** یا **Python** با هر اجراکنندهٔ تستی به کار می‌رود. این آداپتور یک داشبورد زنده و فایل‌های trace قابل بازپخش در اختیارتان می‌گذارد که برای هر گام، اسکرین‌شات، صفحه، درخواست‌های شبکه و کنسول را نگه می‌دارند.

نسخهٔ JavaScript با **Mocha**، **Jest**، **Cucumber** یا یک اسکریپت ساده کار می‌کند. پلاگین اجراکننده را خودکار تشخیص می‌دهد و مرزهای تست را بر همان اساس متصل می‌کند. نسخهٔ Python با **pytest** یا یک اسکریپت ساده کار می‌کند و زیر pytest اصلاً نیازی به تغییر فایل‌های تست ندارد.

برای اینکه بفهمید چرا یک تست شکست می‌خورد، چه روی سیستم خودتان و چه فقط در CI، راهنمای [اشکال‌زدایی تست‌های Selenium](/docs/devtools/debug-selenium-tests) را دنبال کنید. این صفحه مرجع همهٔ روش‌های راه‌اندازی و گزینه‌هاست.

زبان خود را از زبانه‌های زیر انتخاب کنید. این انتخاب در ادامهٔ صفحه هم حفظ می‌شود.

## نصب {#installation}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```bash
npm install @wdio/selenium-devtools
```

به Node.js نسخهٔ 22.23.4+، 24.22.1+ یا 26.15.1+ و `selenium-webdriver` نسخهٔ 4.8 یا بالاتر نیاز دارد. برای رمزگذاری screencast با فرمت `.webm`، باید `ffmpeg` در `PATH` باشد.

</TabItem>
<TabItem value="python" label="Python">

```bash
pip install selenium-devtools-py
```

**به Python 3.10+ و `selenium>=4.44` نیاز دارد.** هر دو در metadata بسته اعلام شده‌اند، پس pip خودش آن‌ها را الزامی می‌کند و لازم نیست هنگام اجرا با یک زبانهٔ Network خالی متوجه مشکل شوید. ضبط شبکه از طریق API عمومی رویدادهای BiDi انجام می‌شود که selenium آن را در نسخهٔ 4.44 بازتولید کرد. اتصال خصوصی‌ای که این API جایگزینش شد در همان نسخه حذف شد، و به همین دلیل حداقل نسخهٔ لازم در Python نسخهٔ 4.44 است.

سپس backend را یک بار نصب کنید:

```bash
selenium-devtools install-backend
```

pip نمی‌تواند این کار را برایتان انجام دهد، چون wheel هیچ hook نصبی ندارد و backend یک بستهٔ Node است. اگر این مرحله را انجام ندهید، اجراها باز هم کار می‌کنند، ولی در اولین استفاده به دریافت `@wdio/devtools-backend` با `npx` برمی‌گردند. این روش جایگزین در هر اجرا یک رفت‌وبرگشت به registry هزینه دارد و اگر یک proxy بسته را رد کند، در میانهٔ جلسه شکست می‌خورد. `selenium-devtools backend-path` نشان می‌دهد که backend نصب شده است یا نه. `install-backend --force` یک نصب خراب را دوباره نصب می‌کند و `uninstall-backend` آن را حذف می‌کند. نصب در مسیر `$XDG_CACHE_HOME` انجام می‌شود (پیش‌فرض `~/.cache`).

اگر یک `chromedriver` در `PATH` باشد که با Chrome شما هم‌خوانی نداشته باشد، همهٔ اجراهای Selenium خراب می‌شوند. اگر هیچ نسخه‌ای در `PATH` نباشد، Selenium Manager نسخهٔ مناسب را پیدا می‌کند.

</TabItem>
</Tabs>

## راه‌اندازی {#setup}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

حداقل چیزی که لازم دارید یک import در فایل تست است: `import '@wdio/selenium-devtools'`. زیر Mocha، Jest و Cucumber به هیچ چیز دیگری نیاز نیست. فراخوانی `DevTools.configure(...)` اختیاری است و فقط مقادیر پیش‌فرض را تغییر می‌دهد.

هر بلوک زیر یک **مثال کامل و آمادهٔ کپی** است که فراخوانی `DevTools.configure(...)` را هم شامل می‌شود. اجراکننده‌ای را که استفاده می‌کنید انتخاب کنید، قطعه‌کد را در پروژه قرار دهید و اجرا کنید.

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

اجرا:

```bash
mocha --timeout 60000 tests/example.test.js
```

> روش جایگزین: به‌جای import در هر فایل، از `mocha --require @wdio/selenium-devtools` استفاده کنید تا پلاگین یک بار برای کل اجرا بارگذاری شود. اگر گزینه‌های غیرپیش‌فرض می‌خواهید، همچنان باید یک بار `DevTools.configure(...)` را در جایی فراخوانی کنید.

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

اجرا (ESM به flag آزمایشی نیاز دارد):

```bash
NODE_OPTIONS=--experimental-vm-modules jest --config jest.config.json
```

### Cucumber {#cucumber}

ساختار تفکیک‌شدهٔ Cucumber یعنی به سه فایل کوچک نیاز دارید: یکی برای بارگذاری پلاگین، یکی برای World/hookها و یکی برای تعریف گام‌ها.

`features/support/setup.js` - پلاگین را بارگذاری و یک بار پیکربندی می‌کند:

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})
```

`features/support/world.js` - چرخهٔ عمر driver:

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

`cucumber.json` - فایل setup را **اول** قرار دهید تا پلاگین پیش از اجرای هر گامی Selenium را patch کند:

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

اجرا:

```bash
cucumber-js --config cucumber.json
```

### اسکریپت سادهٔ Node (بدون اجراکنندهٔ تست) {#plain-node-script-no-test-runner}

اگر `node tests/google.test.js` را مستقیم اجرا کنید، هیچ اجراکننده‌ای وجود ندارد که پلاگین خودکار به آن متصل شود. به‌طور پیش‌فرض یک تست به نام «Selenium Session» در داشبورد می‌بینید که نمایندهٔ کل اسکریپت است. وقتی اسکریپت تمام می‌شود، این تست با وضعیت موفق بسته می‌شود (یا وضعیتی را که از قبل داشت حفظ می‌کند) و suite آن نهایی می‌شود، بنابراین داشبورد اجرا را تمام‌شده نشان می‌دهد. اسکریپتی که driver خود را quit می‌کند و driver دیگری می‌سازد، باز هم همان یک تست حساب می‌شود. برای داشتن یک مرز تست نام‌دار، کار خود را بین `DevTools.startTest` و `endTest` قرار دهید. تستی که با `startTest` باز شود، با `endTest` خودتان بسته می‌شود، نه در پایان اسکریپت:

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

> از `startTest` / `endTest` فقط برای اسکریپت‌های سادهٔ Node استفاده کنید. زیر Mocha / Jest / Cucumber پلاگین خودش می‌داند هر تست کی شروع و کی تمام می‌شود و فراخوانی دستی آن‌ها ردیف‌های تکراری می‌سازد.

</TabItem>
<TabItem value="python" label="Python">

### pytest {#pytest}

هیچ چیزی به فایل‌های تست اضافه نمی‌شود. پلاگین خودکار شناسایی می‌شود و یک flag آن را برای اجرا روشن می‌کند:

```bash
pytest --devtools tests/              # داشبورد زنده
pytest --devtools-trace tests/        # به‌جای آن یک آرشیو trace بنویس (--devtools را هم در بر دارد)
```

یا این انتخاب را commit کنید تا لازم نباشد کسی flag را به خاطر بسپارد:

```toml title="pyproject.toml"
[tool.pytest.ini_options]
devtools = true
# devtools_trace = true                          # آرشیو trace به‌جای داشبورد
# devtools_trace_granularity = "test"            # ... یک آرشیو برای هر تست
# devtools_trace_policy = "retain-on-failure"    # ... فقط آنچه شکست خورده نگه داشته شود
```

فایل `pytest.ini` با بخش `[pytest]` هم همین کلیدها را می‌پذیرد. دو تنظیم trace در بخش [چند آرشیو، و کدام‌ها نگه داشته شوند](#how-many-archives-and-which-ones-to-keep) توضیح داده شده‌اند.

ضبط همیشه باید صریحاً فعال شود، چون نصب بسته هرگز نباید رفتار یک suite موجود را تغییر دهد. تنها تفاوت روش‌ها در *نحوهٔ* فعال‌کردن است:

| روش فعال‌سازی | دامنه |
|---|---|
| `--devtools` / `--devtools-trace` | همین اجرا |
| `devtools` / `devtools_trace` در `[tool.pytest.ini_options]` | همین پروژه |
| `DEVTOOLS_ENABLE=1` (یا `DEVTOOLS_PORT=<n>` که به داشبوردی که از قبل در حال اجراست هم متصل می‌شود) | همین shell - برای CI |

اولویت به ترتیب با CLI، سپس ini و سپس متغیرهای محیطی است. `pytest -o devtools=false` پیش‌فرض پروژه را برای یک اجرا خاموش می‌کند و به همین دلیل `--no-devtools` وجود ندارد. `DEVTOOLS_TRACE=1` حالت trace را انتخاب می‌کند، ولی به‌تنهایی ضبط را روشن **نمی‌کند**. پس export کردن آن برای اسکریپت‌های خودتان هرگز اجرای pytest‌ای را که نخواسته‌اید ضبط نمی‌کند.

در حالت زنده، داشبورد در یک پنجرهٔ مرورگر جداگانه باز می‌شود و **پس از اجرا باز می‌ماند** تا بتوانید آنچه رخ داده را بررسی کنید. برای پایان، آن را ببندید (یا `Ctrl-C` بزنید). دو نوع اجرا حتی با فعال‌سازی هم ضبط نمی‌شوند: `--collect-only` که در آن چیزی اجرا نمی‌شود، و اجرایی که هیچ تستی جمع‌آوری نکرده است. در غیر این صورت یک مسیر اشتباه تایپ‌شده terminal شما را روی یک داشبورد خالی معطل می‌کرد.

### اسکریپت سادهٔ Python (بدون اجراکنندهٔ تست) {#plain-python-script-no-test-runner}

دو خط در اطراف کد Selenium موجودتان:

```python title="login.py"
import selenium_devtools as devtools
from selenium import webdriver

devtools.enable()                     # داشبورد را باز کن و همهٔ دستورها را ضبط کن
# devtools.enable(trace=True)         # یا: یک trace.zip بنویس و هیچ پنجره‌ای باز نکن

driver = webdriver.Chrome()
driver.get('https://the-internet.herokuapp.com/login')
driver.find_element('id', 'username').send_keys('tomsmith')
driver.quit()

devtools.wait_for_dashboard_close()   # رابط کاربری را برای بررسی باز نگه دار (وقتی پنجره‌ای باز نیست کاری نمی‌کند)
devtools.disable()
```

اگر backend راه‌اندازی نشود یا در دسترس نباشد، `enable()` یک هشدار ثبت می‌کند و `None` برمی‌گرداند. ضبط انجام نمی‌شود، ولی تست‌ها همچنان اجرا می‌شوند. نبودِ داشبورد هرگز باعث شکست یک suite نمی‌شود.

### اجراهای موازی (`pytest -n`) {#parallel-runs-pytest--n}

**pytest-xdist بدون هیچ پیکربندی اضافه‌ای کار می‌کند.** همهٔ پروسه‌هایی که در یک اجرا گزارش می‌دهند باید روی یک run id توافق داشته باشند. در غیر این صورت backend هر اتصال را یک اجرای جدید در نظر می‌گیرد و آنچه اجرای قبلی ضبط کرده پاک می‌شود. در xdist این توافق وجود دارد: پلاگین در **controller** هم بارگذاری می‌شود و فعال‌کردن ضبط در آنجا، پیش از اینکه xdist هیچ workerی بسازد، id را مشخص می‌کند. workerها پروسه‌های فرزند هستند، پس آن را به ارث می‌برند.

مواردی که واقعاً اجراهای جداگانه به حساب می‌آیند: دو فراخوانی مستقل `pytest`، یا workerی که بدون این محیط راه‌اندازی شده باشد. برای پیوستن چنین پروسه‌هایی به یک اجرا، `DEVTOOLS_RUN_ID` را خودتان export کنید.

### کنترل‌های اجرا (Run، Rerun، Run-all) {#run-controls-run-rerun-run-all}

هر سه زیر pytest و برای اسکریپت ساده کار می‌کنند. اجرای دوباره پیامی به پروسهٔ در حال اجرا نیست: backend یک پروسهٔ تازه را از روی دستوری که آداپتور هنگام شروع منتشر می‌کند راه‌اندازی می‌کند. کنترلی که backend نتواند پاسخ دهد، با ذکر دلیل غیرفعال می‌ماند.

- زیر pytest هر کنترل ردیف خود را با **nodeid** انتخاب می‌کند (`file.py`، `file.py::Class`، `file.py::Class::test`) و از همان مفسری استفاده می‌کند که تست‌ها را اجرا کرده است. برای اسکریپت ساده، هر سه کنترل اسکریپت را دوباره اجرا می‌کنند.
- گزینه‌هایی که دامنهٔ اجرا را محدود می‌کنند از اجرای دوبارهٔ هدفمند حذف می‌شوند: `-k`، `-m`، `--deselect`، `--lf`/`--ff`/`--sw` و `-n`/`--dist`. فیلتری که باقی بماند فقط می‌تواند تست نام‌برده را به هیچ برساند و pytest این را یک خروج موفق گزارش می‌کند.
- اجرای دوباره در **rootdir** مربوط به pytest راه‌اندازی می‌شود و مسیرهای positional در دستور Run-all به مسیر مطلق تبدیل می‌شوند. گزینه‌ای که مسیر *نسبی* دارد (`-c`، `--junitxml`) در اجرای دوباره نسبت به rootdir حل می‌شود.
- اجرای دوباره در **همان داشبوردی که دکمه را در آن زده‌اید** گزارش می‌دهد و پنجرهٔ دومی باز نمی‌کند. Run-all حتی پس از یک اجرای دوبارهٔ هدفمند هم فراخوانی اصلی شما را حفظ می‌کند.

دو محدودیت وجود دارد: داشبوردی که هنگام اتصال شما از قبل در حال اجرا بوده، همان دایرکتوری‌ای را که در آن شروع شده نگه می‌دارد، و زیر `pytest -n` وضعیت داشبورد متعلق به آخرین workerی است که متصل شده است.

### Preserve & Rerun {#preserve--rerun}

ردیف شکست‌خورده یک دکمهٔ دوم در کنار Rerun دارد. این دکمه از تلاش فعلی snapshot می‌گیرد، تست را دوباره اجرا می‌کند و زبانهٔ **Compare** دو اجرا را مقایسه می‌کند: دستورها، کنسول و شبکه کنار هم. snapshot پیش از شروع اجرای دوباره گرفته می‌شود. نگه‌داشتن پس از اتصال یک اجرای جدید رد می‌شود (HTTP 409). یک Rerun ساده همهٔ خط‌مبناها را دور می‌ریزد، بنابراین زبانهٔ Compare پس از یک اجرای دوبارهٔ معمولی ناپدید می‌شود.

</TabItem>
</Tabs>

## گزینه‌های پیکربندی {#configuration-options}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| گزینه | نوع | پیش‌فرض | توضیح |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | پورت سرور backend مربوط به DevTools. اگر از قبل در حال استفاده باشد، خودکار افزایش می‌یابد. |
| `hostname` | `string` | `'localhost'` | hostnameی که سرور backend به آن bind می‌شود. |
| `openUi` | `boolean` | `true` | رابط کاربری DevTools را خودکار در یک پنجرهٔ جدید Chrome باز می‌کند. برای CI روی `false` بگذارید. |
| `captureScreenshots` | `boolean` | `true` | پس از هر دستور موفق WebDriver یک اسکرین‌شات می‌گیرد. |
| `headless` | `boolean` | `false` | مرورگر **تست** را به‌صورت headless اجرا می‌کند (`--headless=old` را تزریق می‌کند). روی پنجرهٔ رابط کاربری DevTools اثری ندارد. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | ضبط ویدیوی `.webm` برای هر جلسه. گزینه‌ها با صفحهٔ [WebdriverIO Screencast](/docs/devtools/wdio/screencast) یکسان هستند. |
| `rerunCommand` | `string` | خودکار | الگوی دستور برای اجرای دوبارهٔ هر تست. `{{testName}}` جایگزین می‌شود. اگر تعیین نشود، خودکار از argv اجراکننده استخراج می‌شود. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` رابط کاربری DevTools را باز می‌کند. `trace` آن را باز نمی‌کند و به‌جایش یک artifact قابل حمل می‌نویسد. [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) فقط manifest مربوط به artifactها را می‌نویسد و trace نمی‌نویسد. [Trace Mode](/docs/devtools/wdio/trace-mode) را ببینید. `openUi` را بازنویسی می‌کند. |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | ساختار artifact مربوط به trace. فقط وقتی `mode: 'trace'` باشد اعمال می‌شود. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | یک trace برای هر جلسه / فایل spec / تست. `'test'` هر کدام را در `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip` می‌نویسد. فقط وقتی `mode: 'trace'` باشد اعمال می‌شود. [Trace Mode](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) را ببینید. |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | تعیین می‌کند کدام traceها نگه داشته شوند. همراه با `traceGranularity: 'test'` به کار می‌رود. فقط وقتی `mode: 'trace'` باشد اعمال می‌شود. |
| `filmstrip` | `boolean` | `true` | یک screencast متراکم و پیوسته را در trace ضبط می‌کند تا در player بتوان فریم‌به‌فریم جابه‌جا شد. فقط وقتی `mode: 'trace'` باشد اعمال می‌شود. ضبط‌کنندهٔ polling وقتی یک دستور یا یک ضبط مربوط به یک action در حال استفاده از driver باشد، آن tick را رد می‌کند (وقتی جدیدترین فریم به اندازهٔ سه بازه قدیمی شود، به هر حال poll می‌کند، پس طولانی‌ترین فاصله حدود سه بازه به‌علاوهٔ یک اسکرین‌شات است؛ هرگز در حین کلیک، تایپ یا یک ضبط). اسکرین‌شات هر ضبط مربوط به action را هم به‌عنوان یک فریم نگه می‌دارد، تا pollهای آن جلوی تست صف نکشند. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | stylesheetها و فونت‌هایی را که صفحه‌ها استفاده کرده‌اند ذخیره می‌کند تا player آن‌ها را از آرشیو بازپخش کند، نه از سایت. `'none'` هیچ چیزی ذخیره نمی‌کند. تصاویر همیشه از سایت بازپخش می‌شوند. فقط وقتی `mode: 'trace'` باشد اعمال می‌شود. [Trace Mode](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) را ببینید. |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | حالت trace به‌همراه `traceGranularity: 'test'`. اسکرین‌شات برای هر تست که وقتی یک آداپتور اجراکنندهٔ Allure فعال باشد، از طریق `allure-js-commons` به‌صورت inline به Allure پیوست می‌شود (`image/png`). |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | حالت trace به‌همراه `traceGranularity: 'test'`. ویدیوی screencast برای هر تست که طبق سیاست داده‌شده نگه داشته می‌شود و وقتی یک آداپتور اجراکنندهٔ Allure فعال باشد، از طریق `allure-js-commons` به‌صورت inline به Allure پیوست می‌شود (`video/webm`). |
| `emitArtifactsManifest` | `boolean` | خودکار | manifest با نام `devtools-artifacts-<sessionId>.json` را کنار trace می‌نویسد. این manifest فهرست عمومی‌ای است که reporterها و CI برای یافتن artifactهای تولیدشده از آن استفاده می‌کنند. به‌طور پیش‌فرض خاموش است و وقتی یک runtime مربوط به `allure-js-commons` فعال باشد، **خودکار فعال می‌شود**. فقط در حالت trace. |
| `captureAssertions` | `boolean` | `true` | assertionهای `node:assert`، `expect` در jest و chai را (چه موفق و چه ناموفق) به‌صورت ردیف‌های action در trace ضبط می‌کند. [Assertionها](#assertions) را ببینید. برای غیرفعال‌کردن روی `false` بگذارید. |
| `recordOrder` | `boolean` | `false` | ترتیبی را که هر صفحه پاسخ‌های `fetch`/XHR، تایمرها، animation frameها و رویدادهای ورودی خود را دریافت کرده، و جایگاه هر دستور در این ترتیب را ضبط می‌کند (یک فراخوانی اضافه به صفحه برای هر دستور). این اطلاعات همراه با تست نگه‌داشته‌شده و در فایل‌های trace حفظ می‌شود. سپس Replay network به همان ترتیب بازپخش می‌کند. [ضبط ترتیب رویدادهای صفحه](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) را ببینید. |
| `maskInputs` | `boolean` | `true` | مقدار فیلدهای رمز عبور را در صفحهٔ بازپخش‌شده با `••••` جایگزین می‌کند، و آنچه در آن‌ها تایپ شده و مقادیر هدرهای `Authorization`، `Proxy-Authorization`، `Cookie` و `Set-Cookie` را از ردیف‌های دستور، شبکه، کنسول و trace پنهان می‌کند، هم در حالت زنده و هم در حالت trace. `false` هر دو را خاموش می‌کند ([پنهان‌سازی رمز عبور](/docs/devtools/dashboard#password-masking) و [پنهان‌سازی اطلاعات محرمانه](/docs/devtools/dashboard#secret-redaction) را ببینید) |
| `maskSelectors` | `string[]` | `[]` | متن و مقدار هر عنصری که این selectorهای CSS با آن مطابقت دارند، و همهٔ محتوای درون آن را هم در صفحهٔ بازپخش‌شده پنهان می‌کند. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | مقادیری که علاوه بر رمزهای عبور تایپ‌شده‌ای که `maskInputs` پنهان می‌کند، در همهٔ آنچه داشبورد و trace دریافت می‌کنند با `••••` جایگزین می‌شوند: ردیف‌های دستور، کنسول، شبکه، DOM و sources. `{ env: 'NAME' }` مقدار را هنگام شروع از آن متغیر می‌خواند. مقدار کمتر از ۴ کاراکتر با یک هشدار نادیده گرفته می‌شود ([پنهان‌سازی اطلاعات محرمانه](/docs/devtools/dashboard#secret-redaction) را ببینید) |

```js
DevTools.configure({
  port: 3000,
  hostname: 'localhost',
  headless: false,
  openUi: true
})
```

> `port` و `hostname` فقط پیش از شروع backend اثر دارند، و backend هنگام ساخته‌شدن اولین driver شروع می‌شود. پس `DevTools.configure(...)` را پیش از آن فراخوانی کنید. فراخوانی بعدی این دو را با یک هشدار نادیده می‌گیرد. اجرای دوباره، صرف‌نظر از مقدار این دو، backend پروسهٔ والد خود را نگه می‌دارد.

> **برای CI**، هم `headless: true` (مرورگر تست را پنهان می‌کند) و هم `openUi: false` (تلاشی برای باز کردن پنجرهٔ داشبورد نمی‌کند، چون محیط‌های CI نمایشگر ندارند) را تنظیم کنید. backend روی پورت پیکربندی‌شده به اجرا ادامه می‌دهد تا در صورت نیاز بتوانید بعداً رابط کاربری را باز کنید.

### Assertionها {#assertions}

assertionهای موفق و ناموفق به‌صورت ردیف در فهرست Actions و در trace ظاهر می‌شوند و موارد ناموفق به زبانهٔ Errors می‌رسند:

- **`node:assert`:** `assert.equal(actual, expected)` یک ردیف `assert.equal` است که **expected** و **actual** را در خود دارد.
- **`expect` سراسری jest:** هر فراخوانی matcher یک ردیف است که به نام همان فراخوانی نام‌گذاری می‌شود، مانند `expect.toBe`، `expect.not.toBe` یا `expect.resolves.toEqual`. ردیف ناموفق پیام jest و مقادیری را که matcher مقایسه کرده در خود دارد. `expect`ی که یک spec خودش import می‌کند (`import { expect } from '@jest/globals'`) نسخهٔ مستقل خودش است و ضبط نمی‌شود.
- **chai:** `expect(x).to.equal(y)` و `x.should.equal(y)` ردیف‌های `expect.equal` هستند (در حالت منفی `expect.not.equal`) و `assert.equal(a, b)` یک ردیف `assert.equal` است. همان نسخه‌ای از chai که specهای شما resolve می‌کنند ضبط می‌شود. پلاگین chaiی که پس از بارگذاری آداپتور ثبت شود ضبط نمی‌شود.

assertion روی مقداری که از صفحه خوانده شده، عنصری را که مقدار از آن خوانده شده نام می‌برد، بنابراین انتخاب ردیف دور آن عنصر کادر می‌کشد: `expect(await heading.getText()).toBe('Secure Area')` همان locatorی را در خود دارد که `heading` با آن پیدا شده است. خطاها و خروجی خود jest و chai تغییری نمی‌کنند.

</TabItem>
<TabItem value="python" label="Python">

هیچ شیء گزینه‌ای وجود ندارد. لازم نیست هیچ چیز مخصوص devtools در کد تست شما ظاهر شود. زیر pytest آداپتور را همان‌طور پیکربندی می‌کنید که خود pytest را. یک اسکریپت آرگومان‌های کلیدی به `enable()` می‌دهد. هر چیزی که flag ندارد، یک متغیر محیطی است.

| flag در pytest | `[tool.pytest.ini_options]` | اثر |
|---|---|---|
| `--devtools` | `devtools = true` | این اجرا را ضبط می‌کند و داشبورد را باز می‌کند. |
| `--devtools-trace` | `devtools_trace = true` | این اجرا را ضبط می‌کند و به‌جای باز کردن داشبورد یک آرشیو trace می‌نویسد. `--devtools` را هم در بر دارد. |
| `--devtools-trace-resources <styles\|none>` | `devtools_trace_resources = none` | حالت trace: stylesheetها و فونت‌هایی را که صفحه‌ها استفاده کرده‌اند ذخیره می‌کند (`styles`، پیش‌فرض) یا هیچ چیزی ذخیره نمی‌کند (`none`). [Stylesheetها و فونت‌ها](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) را ببینید. |
| `--devtools-trace-granularity <session\|test>` | `devtools_trace_granularity = test` | یک آرشیو برای کل اجرا (`session`، پیش‌فرض) یا یکی برای هر تست. `--devtools-trace` را هم در بر دارد، مگر اینکه یک مقدار صریح `devtools_trace` اولویت بالاتری داشته باشد ([جدول اولویت](#how-many-archives-and-which-ones-to-keep) را ببینید). |
| `--devtools-trace-policy <policy>` | `devtools_trace_policy = "retain-on-failure"` | تعیین می‌کند کدام آرشیوها ارزش نگه‌داشتن دارند. به همان شکل `--devtools-trace` را هم در بر دارد. [چند آرشیو، و کدام‌ها نگه داشته شوند](#how-many-archives-and-which-ones-to-keep) را ببینید. |
| `--devtools-no-mask-inputs` | `devtools_mask_inputs = false` | فیلدهای رمز عبور را در صفحهٔ بازپخش‌شده همان‌طور که تایپ شده‌اند ضبط می‌کند و پنهان‌سازی رمزهای تایپ‌شده و هدرهای اعتبارنامه را از آنچه آداپتور می‌فرستد متوقف می‌کند. [پنهان‌سازی رمز عبور](/docs/devtools/dashboard#password-masking) را ببینید. |
| `--devtools-mask-selector <css>` (قابل تکرار) | `devtools_mask_selectors` (هر کدام در یک خط) | متن و مقدار هر عنصری را که selector با آن مطابقت دارد هم در صفحهٔ بازپخش‌شده پنهان می‌کند. |
| `--devtools-record-order` | `devtools_record_order = true` | ترتیب پاسخ‌ها، تایمرها، frameها و رویدادهای ورودی هر صفحه را ضبط می‌کند و هر دستور را در آن جای می‌دهد تا Replay network به همان ترتیب بازپخش کند. همچنین `record_order=True` در `enable()` و `DEVTOOLS_RECORD_ORDER=1`. [ضبط ترتیب رویدادهای صفحه](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) را ببینید. |
| `--devtools-secret <value>` (قابل تکرار) | | این مقدار را از ابتدای اجرا از همهٔ آنچه آداپتور می‌فرستد پنهان می‌کند. این مقدار از دستورهای Run-all و اجرای دوباره که داشبورد نگه می‌دارد حذف می‌شود، بنابراین اجرای دوباره از داشبورد آن را پنهان نمی‌کند. `--devtools-secret-env` را ترجیح دهید. [پنهان‌سازی اطلاعات محرمانه](/docs/devtools/dashboard#secret-redaction) را ببینید. |
| `--devtools-secret-env <NAME>` (قابل تکرار) | `devtools_secret_envs` (نام متغیرها، هر کدام در یک خط) | مقدار این متغیر محیطی را که هنگام شروع خوانده می‌شود پنهان می‌کند. اجرای دوباره آن را به ارث می‌برد. `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` همین کار را انجام می‌دهد. |

اولویت به ترتیب با CLI، سپس ini و سپس متغیرهای محیطی زیر است. `pytest -o devtools=false` پیش‌فرض پروژه را برای یک اجرا خاموش می‌کند و `pytest -o devtools_trace_policy=on` همین کار را برای هر یک از گزینه‌های دیگر انجام می‌دهد.

| متغیر | اثر |
|---|---|
| `DEVTOOLS_ENABLE=1` | ضبط را روشن می‌کند، در صورتی که هیچ flag یا گزینهٔ ini از قبل این کار را نکرده باشد. |
| `DEVTOOLS_PORT=<n>` | به داشبوردی که از قبل روی این پورت در حال گوش‌دادن است متصل می‌شود. ضبط را هم فعال می‌کند. |
| `DEVTOOLS_HOST=<host>` | hostی که داشبورد از طریق آن در دسترس است (پیش‌فرض `localhost`). |
| `DEVTOOLS_TRACE=1` | به‌جای باز کردن داشبورد یک آرشیو trace می‌نویسد. برای اسکریپت ساده حالت را انتخاب می‌کند. زیر pytest به‌تنهایی ضبط را برای اجرا فعال نمی‌کند. |
| `DEVTOOLS_TRACE_GRANULARITY=<session\|test>` | حالت trace: یک آرشیو برای کل اجرا یا یکی برای هر تست. محیطی است، پس هرگز به‌تنهایی حالت trace را انتخاب نمی‌کند. آن را با `DEVTOOLS_TRACE=1` همراه کنید. |
| `DEVTOOLS_TRACE_RESOURCES=none` | حالت trace: هیچ stylesheet یا فونتی در آرشیو ذخیره نمی‌شود. |
| `DEVTOOLS_TRACE_POLICY=<policy>` | حالت trace: تعیین می‌کند کدام آرشیوها ارزش نگه‌داشتن دارند. محیطی است، پس هرگز به‌تنهایی حالت trace را انتخاب نمی‌کند. آن را با `DEVTOOLS_TRACE=1` همراه کنید. |
| `DEVTOOLS_FILMSTRIP=0` | حالت trace: filmstrip متراکم را در آرشیو قرار نمی‌دهد. |
| `DEVTOOLS_A11Y=0` | حالت trace: درخت A11y و مستطیل‌های عناصر را برای هر action رد می‌کند. |
| `DEVTOOLS_MASK_INPUTS=0` | فیلدهای رمز عبور را در صفحهٔ بازپخش‌شده همان‌طور که تایپ شده‌اند ضبط می‌کند و پنهان‌سازی رمزهای تایپ‌شده و هدرهای اعتبارنامه را از آنچه آداپتور می‌فرستد متوقف می‌کند. |
| `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` | مقادیر این متغیرهای محیطی را که هنگام شروع خوانده می‌شوند، از همهٔ آنچه آداپتور می‌فرستد پنهان می‌کند. |
| `DEVTOOLS_MASK_SELECTORS=.a,.b` | selectorهای CSS جداشده با کاما که عناصر مطابق با آن‌ها هم در صفحهٔ بازپخش‌شده پنهان می‌شوند. |
| `DEVTOOLS_OPEN=0` | پنجرهٔ داشبورد را باز نمی‌کند (CI). |
| `DEVTOOLS_BIDI=0` | BiDi و به همراه آن ضبط کنسول و شبکه را غیرفعال می‌کند. |
| `DEVTOOLS_RUN_ID=<id>` | چند پروسه را در یک اجرا به هم می‌پیوندد. |
| `DEVTOOLS_BACKEND_CMD=<cmd>` | backend را به‌جای دستور پیدا‌شده، با یک دستور صریح راه‌اندازی می‌کند. |

متغیرهایی که برای شما تنظیم می‌شوند نه توسط شما (فهرست شده‌اند تا یک مقدار غیرمنتظره قابل شناسایی باشد): `DEVTOOLS_RUNNER_CWD`، `DEVTOOLS_APP_REUSE` / `DEVTOOLS_APP_HOST` / `DEVTOOLS_APP_PORT` و `DEVTOOLS_RERUN_LAUNCH_COMMAND`.

backend یک برنامهٔ Node است، پس **Node.js نسخهٔ 22.23.4+، 24.22.1+ یا 26.15.1+ باید در همهٔ حالت‌ها در دسترس باشد**. این‌ها اولین نسخه‌هایی هستند که اصلاحیهٔ CA store برای نفوذ به CA میانی eMudhra را دارند، و در خط 26 اولین نسخه با اصلاحیهٔ `JSON.parse` برای CVE-2026-143945. خطوط فرد 23 و 25 پذیرفته نمی‌شوند. این الزام حتی در حالت trace هم برقرار است که در آن هیچ پنجرهٔ داشبوردی باز نمی‌شود. کار backend فقط رابط کاربری نیست: collector صفحه توسط backend ارائه می‌شود، کل جریان رویدادها از طریق WebSocket آن منتقل می‌شود و در حالت trace همان است که آرشیو را می‌سازد. `enable()` از ابتدا وجود Node را بررسی می‌کند و به‌جای اینکه بعداً با یک timeout در spawn شکست بخورد، آنچه را کم است نام می‌برد. آداپتور backend را به این ترتیب برایتان پیدا یا راه‌اندازی می‌کند: backendی که این اجرا را به‌عنوان اجرای دوباره راه‌اندازی کرده، سپس `DEVTOOLS_PORT` (اتصال)، سپس `DEVTOOLS_BACKEND_CMD`، سپس backendی که با `selenium-devtools install-backend` نصب شده، و در آخر `npx @wdio/devtools-backend@<pinned version>`. نسخهٔ pin‌شده در هر انتشار آداپتور ثابت است تا backend همیشه با قرارداد ارتباطی آداپتور سازگار باشد. backend همچنین اسکریپت‌های صفحه‌ای را که آداپتور پس از هر دستور اجرا می‌کند ارائه می‌دهد (بررسی آمادگی collector، تزریق و تخلیهٔ آن، و خواندن زمان‌بندی ناوبری)، بنابراین این اسکریپت‌ها همان‌هایی هستند که آداپتورهای JavaScript اجرا می‌کنند. backendی که خودتان راه‌اندازی می‌کنید یا با `DEVTOOLS_PORT` یا `DEVTOOLS_BACKEND_CMD` به آن متصل می‌شوید، باید دست‌کم به جدیدی نسخهٔ pin‌شدهٔ آداپتور باشد. در برابر نسخهٔ قدیمی‌تر، اجرا یک هشدار ثبت می‌کند و با خاموش‌بودن بازپخش DOM و زمان‌بندی‌های ناوبری ادامه می‌دهد. اگر ترجیح می‌دهید خودتان آن را مدیریت کنید، [اجرای مستقل backend](/docs/devtools/dashboard#running-the-backend-on-its-own) را ببینید، یا `DEVTOOLS_PORT` را به backendی که از قبل در حال اجراست اشاره دهید. در این صورت به Node محلی نیازی نیست.

### Assertionها {#assertions-1}

عبارت‌های `assert` موفق و ناموفق به‌صورت ردیف‌هایی ظاهر می‌شوند که **expected** و **actual** را در خود دارند و موارد ناموفق به زبانهٔ Errors می‌رسند. در Python، `assert` یک statement است نه یک فراخوانی، پس برخلاف patch کردن `node:assert` در آداپتور Node، چیزی برای wrap کردن وجود ندارد و نتیجه از اجراکننده می‌آید.

ردیف assertion همچنین عنصری را که مقدارش از آن خوانده شده نام می‌برد، بنابراین انتخاب ردیف دور آن عنصر کادر می‌کشد: `assert heading.text == "Secure Area"` همان locatorی را در خود دارد که `heading` با آن پیدا شده است، و مقداری که از `get_attribute`، `is_displayed` یا هر خواندن دیگری از عنصر به دست آید هم همین‌طور است. فقط خواندنی حساب می‌شود که پیش‌تر در همان تست انجام شده باشد. مقداری که از خود صفحه خوانده شود، مانند `driver.title` یا `driver.current_url`، هیچ عنصری را نام نمی‌برد، حتی اگر متن یک عنصر همان مقدار را داشته باشد.

**زیر pytest**، مقادیر از assertion rewriter می‌آیند، بنابراین هر ردیف operandهای واقعی را در خود دارد. ضبط assertionهای *موفق* به `enable_assertion_pass_hook` در pytest نیاز دارد که پلاگین خودش آن را روشن می‌کند. یک نکته: pytest برای هر ماژول، *در حین بازنویسی آن*، تصمیم می‌گیرد که این hook را منتشر کند یا نه. پس ماژولی که bytecode بازنویسی‌شده‌اش پیش از نصب پلاگین در cache ذخیره شده، همچنان فقط شکست‌ها را گزارش می‌کند. آداپتور این را یک بار هنگام جمع‌آوری اعلام می‌کند و cacheی را که باید حذف شود نام می‌برد. این cache **همیشه** همان `__pycache__` کنار تست‌های شما نیست، چون `sys.pycache_prefix` (که در Python سیستمی macOS به‌طور پیش‌فرض تنظیم شده) همهٔ ماژول‌های بازنویسی‌شده را به یک درخت مرکزی می‌فرستد.

**در یک اسکریپت ساده** هیچ rewriterی وجود ندارد، بنابراین نتایج از رویدادهای خط مفسر می‌آیند و مقادیر از frameی خوانده می‌شوند که در آستانهٔ اجرای assert است. فقط خواندن‌هایی resolve می‌شوند که نمی‌توانند کد شما را اجرا کنند: یک literal یا یک متغیر محلی resolve می‌شود، ولی یک attribute یا فراخوانی نه، چون ارزیابی دوبارهٔ `driver.current_url` یک دستور WebDriver دیگر صادر می‌کند. assertionی که مقدار مشاهده‌شده‌اش به این روش خوانده نشود، هیچ عنصری را نام نمی‌برد، چون حدس‌زدن فقط از روی مقدار expected ممکن است دور عنصری کادر بکشد که زمانی همان متن را داشته است.

</TabItem>
</Tabs>

## حالت trace {#trace-mode}

مسیر ضبط بدون رابط کاربری، در **هر دو زبان**. هیچ پنجرهٔ رابط کاربری DevTools باز نمی‌شود و اجرا یک آرشیو trace قابل حمل را در پوشهٔ `test-results/` می‌نویسد که ساختاری مشابه artifact مربوط به trace در WebdriverIO دارد. تفاوت این دو فقط در میزان قابل تنظیم‌بودن artifact و اینکه چه کسی آن را می‌سازد است.

تنظیم `DEVTOOLS_CAPTURE_TIMING=1` روی یک اجرا در حالت trace، در هر دو زبان، زمان هر ضبط مربوط به action را اندازه می‌گیرد. هنگام نوشتن trace، اجرا یک جدول به تفکیک هر probe در stderr چاپ می‌کند و رکوردهای خام را به `capture-timing-<pid>.ndjson` در کنار trace اضافه می‌کند. این تنظیم فقط اندازه‌گیری می‌کند. [اندازه‌گیری هزینهٔ ضبط](/docs/devtools/wdio/trace-mode#measuring-capture-cost) را ببینید.

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

در پایان جلسه، آداپتور خودش `trace-<sessionId>.zip` (یا یک دایرکتوری) را در `test-results/` کنار دایرکتوری تست یا پیکربندی resolve‌شده می‌نویسد.

```js
DevTools.configure({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // اختیاری؛ پیش‌فرض 'zip'
})
```

bind کردن پورت backend، پنجرهٔ رابط کاربری و گزینهٔ `screencast` همگی در حالت trace رد می‌شوند. برای مرجع کامل ویژگی‌ها (محتوای artifact، نمایشگر، تست موبایل، و زمان انتخاب `zip` در برابر `ndjson-directory`)، [صفحهٔ Trace Mode](/docs/devtools/wdio/trace-mode) را ببینید.

### artifactهای هر تست و سیاست نگه‌داری {#per-test-artifacts-and-retention}

با `traceGranularity: 'test'` هر تست پوشهٔ artifact خودش را می‌گیرد و `tracePolicy` تعیین می‌کند کدام‌ها نگه داشته شوند (مثلاً `retain-on-failure`). در این حالت می‌توانید برای هر تست یک `screenshot` (PNG) و `video` (`.webm`) هم ضبط کنید و یک `filmstrip` متراکم را فعال کنید که برای جابه‌جایی فریم‌به‌فریم در trace ضبط می‌شود. وقتی یک آداپتور اجراکنندهٔ `allure-js-commons` فعال باشد، traceها، اسکرین‌شات‌ها و ویدیوهای هر تست به‌صورت inline به گزارش Allure پیوست می‌شوند (و `emitArtifactsManifest` خودکار فعال می‌شود). در غیر این صورت در `test-results/` نوشته و در manifest ثبت می‌شوند.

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

هیچ شیء گزینه‌ای برای تنظیم وجود ندارد. زیر pytest یک flag و در اسکریپت یک آرگومان کلیدی کافی است:

```bash
pytest --devtools-trace tests/        # --devtools را هم در بر دارد
DEVTOOLS_TRACE=1 python3 login.py     # اسکریپت ساده؛ معادل devtools.enable(trace=True)
```

```python title="login.py"
devtools.enable(trace=True)           # به‌جای باز کردن داشبورد یک trace.zip بنویس
```

آرشیو در `test-results/` کنار فایل تستی قرار می‌گیرد که اولین دستور ضبط‌شده از آن آمده است (همان دایرکتوری‌ای که ویدیوهای screencast هم در آن نوشته می‌شوند). نام آن `trace-<sessionId>.zip` است، یا وقتی [یک آرشیو برای هر تست](#how-many-archives-and-which-ones-to-keep) بخواهید، به نام هر تست نام‌گذاری می‌شود. وقتی هیچ دستوری مکانی در کد شما نداشته باشد، به `test-results/` زیر دایرکتوری جاری برمی‌گردد.

**هیچ پنجرهٔ داشبوردی باز نمی‌شود.** خروجی همان artifact است، و یک اجرای زنده تا بستن پنجره منتظر می‌ماند. یعنی یک پنجره، نوشتن یک فایل را به یک جلسهٔ تعاملی تبدیل می‌کرد. backend همچنان راه‌اندازی می‌شود، چون همان است که آرشیو را *می‌سازد*. تبدیل‌های trace به زبان TypeScript نوشته شده‌اند، پس اجرای Python آن‌ها را از backend درخواست می‌کند، نه اینکه نسخهٔ دومی از آن‌ها را همراه داشته باشد. این تنها تفاوت با حالت trace بدون backend در آداپتور JavaScript است و دلیل اینکه [Node.js نسخهٔ 22.23.4+، 24.22.1+ یا 26.15.1+ در همهٔ حالت‌ها لازم است](#configuration-options).

حالت trace، مانند آداپتور JavaScript، صفحه را (یک اسکرین‌شات، به‌علاوهٔ درخت A11y در صفحه) فقط پس از دستوری ضبط می‌کند که می‌تواند آن را تغییر دهد. یک خواندن، انتظار یا جستجو (`find_element`، `.text`، `is_displayed()`، `is_enabled()`، `current_url`، `title`، `get_attribute`، ...) اسکرین‌شات نمی‌گیرد و ردیف آن ضبطِ آخرین دستوری را نشان می‌دهد که اسکرین‌شات گرفته است. دستوری که آداپتور آن را یک خواندن نشناسد ضبط می‌شود، پس اسکریپت یا زنجیرهٔ `actions`ی که صفحه را تغییر دهد ضبط می‌شود. اولین دستور هر تست که ردیفی در trace دارد، حتی اگر خواندن باشد، ضبط می‌شود، تا تستی که با خواندن شروع می‌شود یک فریم داشته باشد. وقتی پس از آخرین ضبط یک تست، خواندن‌هایی انجام شود، پایان تست یک ضبط دیگر می‌گیرد که با زمان همان ضبط قبلی ثبت می‌شود و جایگزین آن می‌شود. در یک اپلیکیشن native، ضبط شامل اسکرین‌شات و page source است.

بدون screencast ارسالی (اپلیکیشن native، Safari، Firefox)، filmstrip از همین اسکرین‌شات‌ها ساخته می‌شود. پس دستوری که ضبط نمی‌گیرد، ممکن است فقط برای filmstrip یکی بگیرد، بدون اسکرین‌شات ردیف و بدون درخت A11y: هر دستوری که یک `WebDriverWait` صادر می‌کند و برمی‌گردد (pollی که exception ایجاد کند، مانند `NoSuchElementException`، ضبطی نمی‌گیرد)، و هر خواندن دیگری پس از گذشت 200 ms (بازهٔ poll در آداپتور JavaScript) از آخرین فریم. ضبط پایان تست هم یک فریم است، پس filmstrip همان‌جایی تمام می‌شود که تست تمام شده است.

فراتر از ردیف‌های دستور، اسکرین‌شات‌ها و selectorها، کنسول و شبکه که در بالا توضیح داده شد، آرشیو این موارد را هم در خود دارد:

| در آرشیو | پیش‌فرض | غیرفعال‌سازی |
|---|---|---|
| DOM time-travel - جریان mutationها که player گام‌به‌گام بازپخش می‌کند | روشن | - |
| filmstrip متراکم - فریم‌های screencast که به‌جای یک `.webm` در trace قرار می‌گیرند | روشن | `DEVTOOLS_FILMSTRIP=0` |
| درخت A11y و overlay عناصر - در کنار هر دستور ضبط‌شده خوانده می‌شود، با دو رفت‌وبرگشت اضافه برای هر کدام | روشن | `DEVTOOLS_A11Y=0` |

حالت trace هیچ `.webm`ی رمزگذاری نمی‌کند، پس به `ffmpeg` نیازی ندارد. فریم‌ها *خودشان* filmstrip هستند.

**export هنگام پایان اجرا درخواست می‌شود، نه هنگام خروج پروسه**. pytest در `sessionfinish` درخواست می‌کند و `disable()` در یک اسکریپت پیش از بستن transport خروجی می‌گیرد، بنابراین CI چه پنجره‌ای در کار بوده باشد و چه نه، artifact را دریافت می‌کند.

### چند آرشیو، و کدام‌ها نگه داشته شوند {#how-many-archives-and-which-ones-to-keep}

دو تنظیم این را تعیین می‌کنند و هیچ‌کدام خارج از حالت trace معنایی ندارند.

**Granularity** - اینکه اجرا چند آرشیو می‌نویسد:

| `--devtools-trace-granularity` | نتیجه |
|---|---|
| `session` (پیش‌فرض) | یک آرشیو برای کل اجرا. |
| `test` | یک آرشیو برای هر تست که فقط شامل دستورها، کنسول، شبکه، mutationهای DOM، درخت‌های a11y و فریم‌های screencast همان تست است. |

اینجا عمداً مقدار `spec` وجود ندارد. spec در این آداپتور *همان* فایل تست است، پس نام سوم فقط می‌توانست بی‌صدا به یکی از دو مقدار بالا اشاره کند.

**Policy** - اینکه کدام‌یک از آن آرشیوها نگه داشته شوند:

| `--devtools-trace-policy` | نتیجه |
|---|---|
| `on` (پیش‌فرض) | همه چیز نگه داشته می‌شود. |
| `retain-on-failure` | فقط موارد ناموفق نگه داشته می‌شوند. |
| `retain-on-first-failure`، `on-first-retry`، `on-all-retries`، `retain-on-failure-and-retries` | پذیرفته می‌شوند، ولی در حال حاضر **دقیقاً مانند `retain-on-failure`** رفتار می‌کنند. |

این چهار مورد آخر هنوز از تلاش‌های مجدد آگاه نیستند، و بهتر است این را صریحاً بگوییم تا اینکه از روی آرشیوی که انتظارش را داشتید متوجه شوید: هیچ چیزی که این آداپتور ارسال می‌کند شمارهٔ تلاش را در خود ندارد، پس تستی که دوباره اجرا شود نتیجهٔ قبلی خودش را بازنویسی می‌کند و اصلاً نمی‌توان پرسش مربوط به تلاش مجدد را مطرح کرد. backend به‌جای تظاهر به خلاف آن، این کاهش قابلیت را ثبت می‌کند. یکی از آن‌ها را فقط وقتی انتخاب کنید که `retain-on-failure` را با نامی بخواهید که بعدها معنای بیشتری خواهد داشت.

این دو با هم ترکیب می‌شوند:

| Granularity | Policy | آنچه به دست می‌آورید |
|---|---|---|
| `test` | `retain-on-failure` | فقط تست‌هایی که شکست خورده‌اند. |
| `session` | `retain-on-failure` | آرشیو کل اجرا، اگر چیزی در آن شکست خورده باشد. |
| هر کدام | `on` | همه چیز. |

هر آرشیوی که در granularity برابر `test` نگه داشته شود، به نام تستش نام‌گذاری می‌شود (`trace-<test>-<hash>.zip`، که hash از nodeid تست گرفته می‌شود تا دو مورد پارامتری با عنوان یکسان یکدیگر را بازنویسی نکنند). اجرایی که چیزی نگه ندارد، هیچ چیزی نمی‌نویسد و هدف همین است: آرشیوهایی که برایتان می‌مانند همان‌هایی هستند که ارزش باز کردن دارند، و exportی که رد شود نشانهٔ عملکرد درست سیاست است، نه یک شکست.

برای یک اجرا تنظیمشان کنید:

```bash
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

یا commitشان کنید تا مشارکت‌کننده‌ای که پروژه را clone می‌کند بدون توضیح اضافه به همان شکل ضبط کند:

```ini title="pytest.ini"
[pytest]
devtools_trace = true
devtools_trace_granularity = test
devtools_trace_policy = retain-on-failure
```

بخش `[tool.pytest.ini_options]` در `pyproject.toml` هم همین کلیدها را می‌پذیرد و `pytest -o devtools_trace_policy=on tests/` یکی از آن‌ها را برای یک اجرا، بدون ویرایش فایل، بازنویسی می‌کند. یک نسخهٔ کاملاً توضیح‌دار، شامل همهٔ تنظیمات و همهٔ متغیرهای محیطی به‌همراه کاربرد هر کدام، در مخزن در [`examples/selenium-py/pytest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py/pytest) موجود است.

یک اسکریپت ساده همین دو را به‌صورت آرگومان کلیدی می‌دهد:

```python title="login.py"
devtools.enable(trace_granularity='test', trace_policy='retain-on-failure')
```

**نام‌بردن صریح از هر کدام حالت trace را انتخاب می‌کند.** flag خط فرمان، گزینهٔ ini و آرگومان `enable()` همگی آن را در بر دارند، چون یک policy یا granularity در حالت زنده معنایی ندارد و پذیرفتن آن بدون حالت trace، آنچه را خواسته‌اید بی‌صدا دور می‌ریخت. `DEVTOOLS_TRACE_POLICY` و `DEVTOOLS_TRACE_GRANULARITY` عمداً این کار را **نمی‌کنند**: یک متغیر export‌شده محیطی است و ممکن است برای اسکریپت دیگری در همان shell تنظیم شده باشد. پس تغییر یک اجرای زنده به حالت trace بر این اساس، داشبوردی را از بین می‌برد که کسی نخواسته از دست بدهد. آن‌ها را با `DEVTOOLS_TRACE=1` همراه کنید. اجرایی که در نهایت یک تنظیم trace export‌شده را نادیده بگیرد، یک هشدار ثبت می‌کند تا مجبور نباشید از نبودِ یک آرشیو متوجه شوید.

زیر pytest، یک مقدار صریح `devtools_trace` در سطح خودش و سطوح پایین‌تر بر این دلالت ضمنی اولویت دارد. پس `pytest -o devtools_trace=false` در پروژه‌ای که فایل ini آن یک policy یا granularity را commit کرده، یک اجرای زنده به دست می‌دهد. خط فرمان (flagهای `--devtools-trace*` و `-o`) یک سطح و فایل ini سطح بعدی است، و اولین ردیف زیر که صدق کند تصمیم‌گیرنده است:

| حالت trace توسط این تعیین می‌شود | نتیجه |
|---|---|
| `--devtools-trace` | روشن |
| `-o devtools_trace=<bool>` | همان مقدار |
| `--devtools-trace-policy` / `--devtools-trace-granularity`، یا `-o` برای هر کدام | روشن |
| `devtools_trace` در فایل ini | همان مقدار |
| یک policy یا granularity در فایل ini | روشن |
| `DEVTOOLS_TRACE` | وقتی هیچ‌کدام از موارد بالا تصمیم نگرفته باشند، توسط `enable()` خوانده می‌شود |

هیچ flagی برای «trace خاموش» وجود ندارد، پس خط فرمان این را با `-o devtools_trace=false` بیان می‌کند. policy یا granularityی که بدون حالت trace باقی بماند اثری ندارد، به‌تنهایی ضبط را روشن نمی‌کند و اجرا یک هشدار با نام آن ثبت می‌کند.

</TabItem>
</Tabs>

### مشاهدهٔ trace {#viewing-the-trace}

هر `.zip` مربوط به trace را در player رسمی باز کنید. این player همان رابط کاربری DevTools در یک حالت اختصاصی **player** است:

```bash
npx show-trace path/to/trace.zip      # در پروژه‌ای که آداپتور را نصب کرده است
npx show-trace test-results/          # پوشه‌ای از zipهای هر تست، فهرست‌شده بر اساس تست
pnpm show-trace path/to/trace.zip     # از monorepo مربوط به devtools
```

فایل اجرایی `show-trace` همراه `@wdio/selenium-devtools` ارائه می‌شود، پس در هر پروژه‌ای که آن را نصب کند در دسترس است و به وابستگی اضافه‌ای نیاز ندارد. یک پروژهٔ Python هیچ آداپتور JavaScriptی نصب نمی‌کند، ولی همین player همراه backendی ارائه می‌شود که آداپتور از قبل برایتان دریافت می‌کند: `npx -p @wdio/devtools-backend show-trace path/to/trace.zip`.

از آنجا که آداپتور Selenium **جریان mutationهای DOM** صفحه و یک snapshot از عنصر / دسترس‌پذیری برای هر دستور را در کنار هر اسکرین‌شات ضبط می‌کند، یک trace از Selenium کل مجموعهٔ قابلیت‌های player را فعال می‌کند: DOM time-travel، زبانهٔ A11y و overlay انتخاب locator، زبانهٔ Transcript با Copy-for-LLM، تودرتویی Feature → Scenario → Step در Cucumber، و timeline قابل جابه‌جایی. یک trace از Python همان جریان mutation و snapshot هر action را در خود دارد (خواندن عنصر / a11y در آنجا فقط در حالت trace انجام می‌شود و به‌طور پیش‌فرض روشن است). تودرتویی Gherkin تنها موردی است که معادلی در pytest ندارد.

trace از یک schema قابل حمل NDJSON استفاده می‌کند، پس همان `.zip` (یا دایرکتوری) در نمایشگرهای trace سازگار دیگر هم باز می‌شود. برای راهنمای کامل صفحهٔ **[Trace Player](/docs/devtools/trace-player)** را ببینید.

برای باز کردن یک trace بدون نصب هیچ چیز، یا برای اشتراک‌گذاری لینک آن، از [player میزبانی‌شده](/docs/devtools/trace-player#hosted-player) در [trace.webdriver.io](https://trace.webdriver.io) استفاده کنید: zip را در زبانهٔ مرورگر شما parse می‌کند و چیزی آپلود نمی‌کند، با `?trace=<url>` یک zip را از یک URL باز می‌کند، و یک [لینک](/docs/devtools/trace-player#links) می‌تواند action و زبانه‌ای را که باید باز شود مشخص کند.

## API عمومی {#public-api}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure(opts)             // تنظیم گزینه‌های زمان اجرا (بالا را ببینید)
DevTools.startTest(name, meta?)      // علامت‌گذاری یک مرز تست نام‌دار (فقط اسکریپت‌های سادهٔ Node)
DevTools.endTest('passed'|'failed'|'skipped'|'pending')
```

زیر Mocha / Jest / Cucumber پلاگین خودکار به چرخهٔ عمر اجراکننده متصل می‌شود، پس لازم نیست `startTest` / `endTest` را دستی فراخوانی کنید. فراخوانی آن‌ها ردیف‌های تکراری می‌سازد.

</TabItem>
<TabItem value="python" label="Python">

```python
import selenium_devtools as devtools

devtools.enable()                     # اتصال و instrument کردن؛ idempotent
devtools.disable()                    # جمع‌کردن؛ فراخوانی دوباره بی‌خطر است
devtools.wait_for_dashboard_close()   # تا بسته‌شدن پنجره منتظر بمان
devtools.get_capturer()               # SessionCapturer زنده، یا None
devtools.dashboard_url()              # URLی که داشبورد روی آن ارائه می‌شود
devtools.export_trace()               # آرشیو trace را همین حالا بنویس (فقط حالت trace)
```

`enable()` یک `host` و `port` اختیاری به‌علاوهٔ آرگومان‌های کلیدی می‌پذیرد:

```python
devtools.enable(trace=True)                            # یک trace.zip بنویس؛ هیچ پنجره‌ای باز نکن
devtools.enable(trace=True, filmstrip=False)           # ... بدون filmstrip متراکم
devtools.enable(trace=True, a11y=False)                # ... بدون خواندن عنصر / a11y برای هر action
devtools.enable(trace_granularity='test')              # ... یک آرشیو برای هر تست (trace=True را در بر دارد)
devtools.enable(trace_policy='retain-on-failure')      # ... فقط آنچه شکست خورده نگه دار (trace=True را در بر دارد)
```

`filmstrip` و `a11y` فقط در حالت trace اعمال می‌شوند و هر کدام به‌طور پیش‌فرض روشن هستند (`DEVTOOLS_FILMSTRIP` / `DEVTOOLS_A11Y` همین را از طریق محیط تنظیم می‌کنند). `trace` در نبود مقدار به `DEVTOOLS_TRACE` برمی‌گردد. `trace_granularity` و `trace_policy` به `DEVTOOLS_TRACE_GRANULARITY` / `DEVTOOLS_TRACE_POLICY` برمی‌گردند و دادن هر یک از آن‌ها به‌تنهایی حالت trace را روشن می‌کند. [چند آرشیو، و کدام‌ها نگه داشته شوند](#how-many-archives-and-which-ones-to-keep) را ببینید. مقداری خارج از مجموعهٔ پذیرفته‌شده به‌جای اینکه بعداً به‌صورت یک فایل گم‌شده کشف شود، هشدار می‌دهد و به پیش‌فرض برمی‌گردد.

زیر pytest، پلاگین همهٔ این‌ها را از `--devtools` / `--devtools-trace` (یا گزینهٔ ini متناظر، یا `DEVTOOLS_ENABLE=1`) کنترل می‌کند و مرزهای تست از hookهای خود pytest می‌آیند. هیچ معادلی برای `startTest` / `endTest` وجود ندارد که لازم باشد فراخوانی کنید.

</TabItem>
</Tabs>

## مثال‌ها {#examples}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

مثال‌های کاربردی در دایرکتوری سطح بالای `examples/` در مخزن قرار دارند. workspace را یک بار build کنید (`pnpm install && pnpm build`) و سپس از ریشهٔ مخزن اجرا کنید. `pnpm demo:selenium` مثال پیش‌فرض (Cucumber) را اجرا می‌کند. نسخه‌های مخصوص هر اجراکننده عبارت‌اند از:

| دایرکتوری | اجراکننده | دستور |
|-----------|--------|---------|
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha | `pnpm --filter @wdio/selenium-devtools example:mocha` |
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha + allure-mocha | `pnpm --filter @wdio/selenium-devtools example:mocha:allure` |
| [`examples/selenium-js/jest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/jest) | Jest | `pnpm --filter @wdio/selenium-devtools example:jest` |
| [`examples/selenium-js/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/cucumber) | Cucumber | `pnpm demo:selenium` |
| [`examples/selenium-js/mobile/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mobile) | Mocha روی Appium | `pnpm demo:selenium:mobile` |

</TabItem>
<TabItem value="python" label="Python">

مثال‌های Python در [`examples/selenium-py/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py) قرار دارند. آداپتور را نصب کنید و workspace را یک بار build کنید (`pnpm install && pnpm build`، تا backend وجود داشته باشد) و سپس از ریشهٔ مخزن اجرا کنید. دموها با `python3` خالص اجرا می‌شوند، پس آداپتور باید در همان مفسر نصب شده باشد: `python3 -m venv .venv && source .venv/bin/activate && pip install -e packages/selenium-devtools-py`.

| مثال | آنچه نشان می‌دهد | دستور |
|---|---|---|
| `scripts/web_form.py` | راه‌اندازی سه‌خطی برای اسکریپت ساده | `pnpm demo:python` |
| `scripts/login.py` | یک اسکریپت طولانی‌تر: ناوبری، پر کردن فرم، assertionها | `pnpm demo:python:login` |
| `mobile/android/`، `mobile/ios/` | Appium: اپلیکیشن Clock در Android، یا Settings در iOS با `DEVTOOLS_MOBILE_PLATFORM=ios` (ابتدا `pip install -r examples/selenium-py/requirements-mobile.txt`) | `pnpm demo:python:mobile` |
| `pytest/` | pytest با یک کلاس و یک تست در سطح ماژول، به‌همراه یک `pytest.ini` که `devtools = true` را commit می‌کند و همهٔ تنظیمات دیگر را با توضیح کاربردشان کامنت کرده است. به‌صورت زنده اجرا می‌شود. `DEVTOOLS_MODE=trace` از طریق `conftest.py` خود مثال آن را به یک آرشیو برای هر تست ناموفق تغییر می‌دهد (خود آداپتور `DEVTOOLS_MODE` را نمی‌خواند) | `pnpm demo:python:pytest` |

</TabItem>
</Tabs>

## ویژگی‌ها {#features}

آداپتور Selenium همان تجربهٔ رابط کاربری DevTools را که WebdriverIO دارد، در هر دو زبان ارائه می‌دهد. همهٔ ویژگی‌های زیر خودکار و بدون پیکربندی مخصوص هر ویژگی ضبط می‌شوند: در JavaScript با `DevTools.configure({})` پایه، یا در Python با `pytest --devtools`. کنسول و شبکه از طریق handlerهای BiDi در Selenium جریان می‌یابند و در JavaScript یک collector تزریقی به‌عنوان روش جایگزین وجود دارد. لینک‌ها به مرجع کامل هر ویژگی می‌روند.

- **[اجرای دوبارهٔ تعاملی تست و بصری‌سازی](/docs/devtools/wdio/interactive-test-rerunning)** - پیش‌نمایش زندهٔ مرورگر، اسکرین‌شات برای هر دستور، و اجرای دوبارهٔ تست/suite با یک کلیک
- **[Preserve & Rerun (مقایسه)](/docs/devtools/wdio/preserve-and-rerun)** - از یک تست ناموفق snapshot بگیرید، دوباره اجرایش کنید و دو اجرا را کنار هم مقایسه کنید
- **[پشتیبانی از چند فریم‌ورک](/docs/devtools/wdio/multi-framework-support)** - در JavaScript، Mocha، Jest، Cucumber یا یک اسکریپت ساده را خودکار تشخیص می‌دهد. در Python، pytest یا یک اسکریپت ساده را
- **[لاگ‌های کنسول](/docs/devtools/wdio/console-logs)** - ضبط و بررسی خروجی کنسول مرورگر
- **[لاگ‌های شبکه](/docs/devtools/wdio/network-logs)** - پایش فراخوانی‌های API و فعالیت شبکه
- **[Metadata](/docs/devtools/wdio/metadata)** - capabilityهای جلسه، محیط و زمان‌بندی برای هر جلسهٔ مرورگر
- **[TestLens](/docs/devtools/wdio/testlens)** - از هر دستور به خطی از کد منبع بروید که آن را اجرا کرده است
- **[Screencast جلسه](/docs/devtools/wdio/screencast)** - ضبط خودکار ویدیوی جلسه‌های مرورگر
- **زمان‌بندی‌های ناوبری** - پس از هر دستور ناوبری، زمان‌بندی‌های load / DOM-ready / response، تعداد منابع، کوکی‌ها و اطلاعات سند به ردیف همان دستور پیوست می‌شوند. خلاصهٔ ردیف زمان load را بر حسب میلی‌ثانیه با دو رقم اعشار نشان می‌دهد، مانند `246.40 ms`. زمان‌بندی‌های با دقت کامل در دادهٔ عملکرد ردیف باقی می‌مانند
- **[حالت trace](/docs/devtools/wdio/trace-mode)** - ضبط بدون رابط کاربری که یک `trace.zip` قابل حمل تولید می‌کند (بدون پنجرهٔ رابط کاربری)، در هر دو زبان، با تفکیک و نگه‌داری به ازای هر تست در هر دو (`traceGranularity` / `tracePolicy` در JavaScript؛ `--devtools-trace-granularity` / `--devtools-trace-policy` در Python). `screenshot` / `video` برای هر تست و پیوست inline به Allure فقط در JavaScript وجود دارند. [حالت trace](#trace-mode) را ببینید

در JavaScript، screencast تنها ویژگی‌ای است که گزینه‌های خاص خودش را دارد ([گزینه‌های پیکربندی](#configuration-options) را ببینید):

```js
DevTools.configure({ screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 } })
```

در Python، خروجی خود اجرا هم به زبانهٔ Console می‌رسد: رکوردهای `logging` در Python (مربوط به selenium و آداپتور) و خروجی `print()` تست، که به‌صورت tee هدایت می‌شود تا terminal شما همچنان آن را نشان دهد.

در Python، screencast به پیکربندی نیازی ندارد: Chrome فریم‌ها را از طریق CDP ارسال می‌کند، مرورگرهای دیگر به اسکرین‌شات هر دستور برمی‌گردند، و رمزگذاری `.webm` به `ffmpeg` در `PATH` نیاز دارد. در حالت trace همین فریم‌ها به‌جای یک `.webm` به filmstrip متراکم آرشیو تبدیل می‌شوند، پس چیزی رمزگذاری نمی‌شود و به `ffmpeg` نیازی نیست. بدون جریان ارسالی، آن filmstrip از اسکرین‌شات‌های دستورهای ضبط‌شده به‌علاوهٔ pollهای انتظار و خواندن‌ها، حداکثر هر 200 ms، ساخته می‌شود ([حالت trace](#trace-mode) را ببینید).

## نحوهٔ کار {#how-it-works}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

پلاگین هنگام import، prototypeهای `Builder`، `WebDriver` و `WebElement` در `selenium-webdriver` را patch می‌کند:

- **`Builder.build()`** - پس از ساخت، driver در session capturer ثبت می‌شود و backend مربوط به DevTools در یک پروسهٔ فرزند جدا راه‌اندازی می‌شود.
- **هر متد عمومی `WebDriver` / `WebElement`** - با ضبط دستور wrap می‌شود (آرگومان‌ها + نتیجه + اسکرین‌شات + محل فراخوانی در کد).
- **`WebDriver.quit()`** - یک hook پاک‌سازی که await می‌شود، پیش از اجرای quit اصلی، رمزگذاری screencast، بافر WebSocket و metadata نهایی را flush می‌کند.

وقتی BiDi در دسترس باشد (Chrome ≥114)، لاگ‌های کنسول، exceptionهای JavaScript و رویدادهای شبکه مستقیماً از طریق handlerهای BiDi در Selenium جریان می‌یابند. در غیر این صورت پلاگین به یک اسکریپت collector تزریقی در سمت مرورگر برمی‌گردد، بنابراین یک جلسهٔ Safari یا Appium همچنان همهٔ درخواست‌ها را از دو منبع خود صفحه فهرست می‌کند. فراخوانی `fetch` / `XMLHttpRequest` از patch مربوط به collector عبور می‌کند و متد، هدرها، وضعیت و body خود را در بر دارد. هر بارگذاری دیگر (سند، اسکریپت‌ها، استایل‌ها، تصاویر، فونت‌ها) از بافر Resource Timing صفحه با زمان‌بندی و اندازه‌اش می‌آید، ولی بدون هدر یا body، و در Safari بدون وضعیت. زبانهٔ Network این را روی هر چنین ردیفی اعلام می‌کند.

یک `driver.wait()` یک ردیف است که به نام چیزی که منتظرش بوده نام‌گذاری می‌شود، و دستورهایی که شرطش صادر کرده به‌جای یک ردیف برای هر poll، زیر آن تودرتو قرار می‌گیرند. [انتظارها](/docs/devtools/wdio/trace-mode#waits) را ببینید.

collector سمت صفحه از طریق BiDi (`script.addPreloadScript`) در ابتدای سند ثبت می‌شود، بنابراین هر صفحه پیش از اجرای هر اسکریپت خودش، خود را instrument می‌کند. بدون BiDi، به تزریق یک `<script>` پس از هر ناوبری برمی‌گردد. این collector **جریان mutationهای DOM** صفحه و یک snapshot از عنصر / دسترس‌پذیری برای هر دستور را ضبط می‌کند، بنابراین یک trace به اندازهٔ کافی اطلاعات برای بازسازی DOM زنده در هر گام دارد (نگاشت به ازای هر ناوبری). همین است که DOM time-travel و زبانهٔ A11y را در player ممکن می‌کند، نه یک بازپخش مبتنی بر اسکرین‌شات صرف.

</TabItem>
<TabItem value="python" label="Python">

هیچ prototypeی برای patch کردن وجود ندارد، پس آداپتور Python متدی را wrap می‌کند که همهٔ دستورها از آن عبور می‌کنند، به‌علاوهٔ حلقهٔ انتظار selenium:

- **`WebDriver.execute()`** - تنها گلوگاهی که همهٔ دستورها از آن عبور می‌کنند. متدهای عنصر هم به آن واگذار می‌کنند (`self._parent.execute`)، پس `click`، `send_keys` و `text` با همان wrapper ضبط می‌شوند، بدون دست‌زدن به کلاس‌های عنصر.
- **`WebDriverWait.until()` / `until_not()`** - انتظار یک حلقه در سمت کلاینت است که `execute` فقط pollهای آن را می‌بیند، پس این هم patch می‌شود: به یک ردیف تبدیل می‌شود که به نام چیزی که منتظرش بوده نام‌گذاری می‌شود و دستورهایی که شرطش صادر کرده زیر آن تودرتو قرار می‌گیرند. انتظاری که timeout شود یک ردیف ناموفق است که `TimeoutException` را در بر دارد. [انتظارها](/docs/devtools/wdio/trace-mode#waits) را ببینید.
- **راه‌اندازی جلسه** - با اولین دستور واقعی، driver ثبت می‌شود، metadata ارسال می‌شود و BiDi، collector و screencast آماده می‌شوند.
- **`quit()`** - پیش از پایان جلسه رهگیری می‌شود، تا screencast رمزگذاری و فریم‌های نهایی flush شوند در حالی که driver هنوز وجود دارد.

کنسول، exceptionهای JavaScript و شبکه از طریق لایهٔ BiDi در selenium (4.44+) جریان می‌یابند، که آداپتور آن را با تزریق capability مربوط به `webSocketUrl` در درخواست `newSession` برایتان فعال می‌کند. جایی که driver اصلاً BiDi ارائه نمی‌دهد (Safari، و هر جلسه‌ای که Appium ارائه می‌دهد)، collector تزریقی صفحه به‌جای آن زبانهٔ Network را از دو منبع خود صفحه پر می‌کند. فراخوانی `fetch` / `XMLHttpRequest` از patch آن عبور می‌کند و متد، هدرها، وضعیت و body را در بر دارد. هر بارگذاری دیگر از بافر Resource Timing سند با زمان‌بندی و اندازه‌اش می‌آید، ولی بدون هدر یا body، و در Safari بدون وضعیت.

**جریان mutationهای DOM** از همان collector سمت مرورگری می‌آید که در JavaScript استفاده می‌شود، و از طریق BiDi در ابتدای سند ثبت می‌شود تا هر صفحه پیش از اجرای هر اسکریپت خودش، خود را instrument کند. با غیرفعال‌بودن BiDi (`DEVTOOLS_BIDI=0`)، collector به‌جای آن با یک `<script>` برای هر سند تزریق می‌شود. در Chrome، screencast توسط مرورگر از طریق یک websocket مستقل CDP ارسال می‌شود که از کانال دستورهای جلسه جداست. همین جدایی است که یک جریان واقعی فریم را امن می‌کند، در حالی که جلسهٔ Selenium thread-safe نیست.

</TabItem>
</Tabs>

## موبایل (Appium) {#mobile-appium}

جلسه‌های Appium در حالت زنده و حالت trace، در هر دو زبان ضبط می‌شوند. یک جلسهٔ مرورگر موبایل مانند جلسهٔ دسکتاپ ضبط می‌شود. یک اپلیکیشن native دستورها، اسکرین‌شات‌ها و دادهٔ عناصر را از درخت XML پلتفرم دریافت می‌کند، بدون DOM: در حالت trace فهرست عناصر و درخت دسترس‌پذیری هر action از page source اپلیکیشن ساخته می‌شوند که در کنار اسکرین‌شاتش خوانده می‌شود، و در iOS بیشترین هزینهٔ ضبط مربوط به همین است. آداپتور Python، page source را به backend داشبورد می‌فرستد که هنگام نوشتن trace آن‌ها را می‌سازد. این آداپتور بر اساس capabilityهای هنگام شروع تصمیم می‌گیرد، پس بخش webview یک اپلیکیشن hybrid طوری ضبط می‌شود که انگار هنوز native است (فقط سرویس WebdriverIO تغییر contextها را دنبال می‌کند).

آن را با `pnpm demo:selenium:mobile` (JavaScript) یا `pnpm demo:python:mobile` (Python) امتحان کنید که از ریشهٔ یک checkout build‌شده از مخزن devtools اجرا می‌شوند (مراحل راه‌اندازی در [اجرای یک مثال](/docs/devtools/mobile#running-an-example)). `DEVTOOLS_MOBILE_PLATFORM=ios` spec مربوط به iOS را اجرا می‌کند و `DEVTOOLS_MOBILE=web` مرورگر خود دستگاه را کنترل می‌کند. پیش‌نیازها در [`examples/MOBILE.md`](https://github.com/webdriverio/devtools/blob/main/examples/MOBILE.md) آمده‌اند. برای مرجع کامل موبایل [صفحهٔ تست موبایل](/docs/devtools/mobile) را ببینید. شبکهٔ یک اپلیکیشن native وقتی ضبط می‌شود که جلسه `appium:intercept: true` را تنظیم کند و Appium پلاگین appium-interceptor را اجرا کند. [شبکهٔ اپلیکیشن native](/docs/devtools/mobile#native-app-network) را ببینید.

## محدودیت‌ها {#limitations}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| محدودیت | جزئیات |
|-----------|--------|
| اجرای دوبارهٔ گام‌های برگ در Cucumber | فیلتر `--name` در Cucumber سناریوها را هدف می‌گیرد، نه گام‌های تکی Gherkin. اجرای دوبارهٔ هر گام در داشبورد زیر Cucumber غیرفعال است. |
| نکتهٔ حالت headless | `headless: true` گزینهٔ `--headless=old` را تزریق می‌کند. `--headless=new` در screencast فریم‌های CDP کاملاً سیاه تولید می‌کند. |
| viewport اولیه | iframe مربوط به snapshot در داشبورد تا زمانی که اولین ناوبری کامل شود و collector سمت مرورگر viewport واقعی را گزارش دهد، به 1280×800 برمی‌گردد. |
| workerهای موازی | هر پروسهٔ worker در Jest/Vitest پلاگین را بارگذاری می‌کند و به‌عنوان یک اجرای جداگانه گزارش می‌دهد، بنابراین داشبورد فقط وضعیت آخرین worker را نگه می‌دارد. برای یک اجرای واحد در داشبورد، به‌صورت سریالی (`--runInBand`) اجرا کنید. |
| Safari در حالت زنده | Safari ورودی‌های مصنوعی را فقط به پنجرهٔ جلویی خود تحویل می‌دهد و همچنان موفقیت گزارش می‌کند، بنابراین ورودی‌ای که در حالی صادر شود که پنجرهٔ دیگری جلوست به هیچ جا نمی‌رسد. در Safari، پلاگین داشبورد را پشت مرورگر باز می‌کند و پیش از هر کلیک روی عنصر، ورودی کلید، clear یا submit، پنجرهٔ خود جلسه را به جلو می‌آورد. حالت trace هیچ پنجره‌ای باز نمی‌کند و تحت تأثیر قرار نمی‌گیرد. |

</TabItem>
<TabItem value="python" label="Python">

| محدودیت | جزئیات |
|-----------|--------|
| بدون اسکرین‌شات، ویدیو یا پیوست Allure برای هر تست | **آرشیوهای trace** برای هر تست پشتیبانی می‌شوند (`--devtools-trace-granularity test`)، ولی گزینه‌های `screenshot` و `video` برای هر تست در آداپتور JavaScript و پیوست inline آن با `allure-js-commons` معادلی در Python ندارند. artifactها همان آرشیوها هستند. |
| نگه‌داری مبتنی بر تلاش مجدد محدود می‌شود | `retain-on-first-failure`، `on-first-retry`، `on-all-retries` و `retain-on-failure-and-retries` پذیرفته می‌شوند، ولی دقیقاً مانند `retain-on-failure` رفتار می‌کنند: هیچ چیزی در داده‌های ارسالی شمارهٔ تلاش را در بر ندارد، پس تستی که دوباره اجرا شود نتیجهٔ قبلی خودش را بازنویسی می‌کند. backend این کاهش قابلیت را ثبت می‌کند. |
| Node در همهٔ حالت‌ها لازم است | backend یک برنامهٔ Node است (collector صفحه را ارائه می‌دهد، جریان رویدادها را منتقل می‌کند و آرشیو trace را می‌سازد)، پس Node.js نسخهٔ 22.23.4+، 24.22.1+ یا 26.15.1+ حتی در حالت trace، که هیچ پنجره‌ای باز نمی‌شود، باید موجود باشد. آداپتور آن را برایتان پیدا یا راه‌اندازی می‌کند. |
| گزینه‌های مرورگر بر عهدهٔ شماست | گزینهٔ `headless` وجود ندارد. Chrome را طبق روال معمول از طریق شیء `Options` خود selenium پیکربندی کنید. |
| ویدیوی حالت زنده به ffmpeg نیاز دارد | بدون `ffmpeg` در `PATH`، رمزگذاری `.webm` با یک هشدار رد می‌شود، نه با یک خطا. حالت trace هیچ ویدیویی رمزگذاری نمی‌کند (فریم‌هایش به filmstrip می‌روند)، پس هرگز به ffmpeg نیاز ندارد. |

</TabItem>
</Tabs>