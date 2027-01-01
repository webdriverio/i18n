---
id: debug-selenium-tests
title: اشکال‌زدایی تست‌های Selenium
description: "تست‌های Selenium WebDriver را در JavaScript یا Python با pytest اشکال‌زدایی کنید؛ با بازپخش صفحه، اسکرین‌شات، درخواست‌های شبکه و خروجی کنسول هر فرمان، روی سیستم خودتان و در CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

یک تست Selenium که شکست می‌خورد، یک stack trace به شما می‌دهد، مانند یک `NoSuchElementException` یا یک انتظار که به timeout رسیده است، اما نشان نمی‌دهد صفحه در آن لحظه چه شکلی داشت، کدام درخواست شکست خورد یا کنسول مرورگر چه گفت. [WebdriverIO DevTools](/docs/devtools) همهٔ این موارد را برای هر فرمان WebDriver در یک تست Selenium ضبط می‌کند، هم در JavaScript (Mocha، Jest، Cucumber یا یک اسکریپت ساده) و هم در Python (pytest یا یک اسکریپت ساده). از **حالت زنده (live mode)** برای تماشای یک تست ناموفق، بررسی هر گام و اجرای دوبارهٔ آن روی سیستم خودتان استفاده کنید، و از **حالت trace** برای نگه‌داشتن یک فایل قابل بازپخش از هر شکست در CI. نیازی نیست تست‌هایتان را بازنویسی کنید یا به WebdriverIO مهاجرت کنید.

## اشکال‌زدایی یک تست Selenium ناموفق در Python با pytest

کاربران Python بستهٔ `selenium-devtools-py` را از PyPI نصب می‌کنند، نه بستهٔ npm یعنی `@wdio/selenium-devtools`. کل فرایند سه فرمان است و فایل‌های تست شما همان‌طور که هستند باقی می‌مانند:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
pytest --devtools tests/test_login.py
```

`--devtools` داشبورد را هنگام اجرای تست‌ها باز می‌کند. در CI، به‌جای آن `--devtools-trace-granularity test --devtools-trace-policy retain-on-failure` را اضافه کنید تا از هر تست ناموفق یک trace قابل بازپخش نگه داشته شود. برای جزئیات هر گام، در زبانه‌های زیر **Python** را انتخاب کنید.

## راه‌اندازی DevTools

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

آداپتر را نصب کنید:

```sh
npm install @wdio/selenium-devtools --save-dev
```

آن را در بالای فایل تست خود import کنید. در Mocha، Jest و Cucumber همین یک خط تمام راه‌اندازی است؛ آداپتر خودش runner و تست‌های آن را پیدا می‌کند.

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

آداپتر به Node.js نسخهٔ 22.23.4+، 24.22.1+ یا 26.12.1+ و `selenium-webdriver` نسخهٔ 4.8 یا بالاتر نیاز دارد. راه‌اندازی‌های Jest، Cucumber و اسکریپت ساده در صفحهٔ [Selenium DevTools](/docs/devtools/selenium#setup) آمده است.

</TabItem>
<TabItem value="python" label="Python">

آداپتر را نصب کنید، سپس یک بار backend داشبورد را:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
```

در pytest هیچ چیزی به فایل‌های تست شما اضافه نمی‌شود. این یک تست معمولی Selenium است:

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

آداپتر به Python نسخهٔ 3.10+، `selenium>=4.44` و Node.js نسخهٔ 22.23.4+، 24.22.1+ یا 26.12.1+ روی `PATH` نیاز دارد، زیرا backend داشبورد یک برنامهٔ Node است. راه‌اندازی اسکریپت ساده در صفحهٔ [Selenium DevTools](/docs/devtools/selenium#setup) آمده است.

</TabItem>
</Tabs>

## اشکال‌زدایی یک تست ناموفق روی سیستم خودتان

تستی را که شکست می‌خورد اجرا کنید:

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

داشبورد DevTools در یک پنجرهٔ جدید مرورگر باز می‌شود و همزمان با اجرای تست پر می‌شود. وقتی اجرا تمام شد:

1. تست ناموفق را در نوار کناری انتخاب کنید. فهرست **Actions** فرمان‌های WebDriver آن را به ترتیب اجرا نشان می‌دهد و فرمانی که شکست خورده علامت‌گذاری شده است.
2. یک فرمان را انتخاب کنید. پنل مرورگر صفحه را همان‌طور که پس از آن فرمان بود نشان می‌دهد، بنابراین می‌توانید ببینید المانی که منتظرش بودید وجود داشت، پنهان بود یا پوشانده شده بود.
3. از زبانه‌های پایین برای یافتن علت استفاده کنید:

| می‌خواهید بدانید | به این نگاه کنید |
| --- | --- |
| خطا و خطی که آن را ایجاد کرد | **Errors**، سپس **Source** برای دیدن کد تست |
| فرمان انتخاب‌شده با چه مقادیری فراخوانی شد و چه چیزی برگرداند | **Log** |
| آیا یک فراخوانی API شکست خورد یا چیزی غیرمنتظره برگرداند | **Network**، سپس یک درخواست را برای دیدن هدرها، وضعیت و زمان‌بندی آن انتخاب کنید |
| آیا برنامه خطایی ثبت کرد یا استثنایی پرتاب کرد | **Console** |

4. تست یا برنامه را اصلاح کنید، سپس روی ▶ در ردیف تست کلیک کنید تا فقط همان تست دوباره اجرا شود. اجرای دوباره یک فرایند تازه را آغاز می‌کند، بنابراین کد ویرایش‌شدهٔ شما را اجرا می‌کند و نتیجه را در همان پنجره گزارش می‌دهد.

Assertionها، چه از `node:assert` در JavaScript و چه `assert` ساده در pytest، ردیف‌های جداگانه‌ای دارند که مقادیر مورد انتظار و واقعی را نشان می‌دهند، بنابراین یک مقدار نادرست در فهرست، کنار فرمان‌هایی که آن را خوانده‌اند، دیده می‌شود.

## اشکال‌زدایی تستی که به‌صورت محلی موفق است اما در CI شکست می‌خورد

CI صفحه‌نمایشی برای باز کردن داشبورد ندارد، پس به‌جای آن یک trace ضبط کنید و فقط تست‌های ناموفق را نگه دارید.

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

آداپتر را یک بار در ماژولی که فایل‌های تست شما import می‌کنند پیکربندی کنید و فقط در CI به حالت trace بروید:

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

در هر فایل تست، به‌جای `@wdio/selenium-devtools` آن ماژول را import کنید:

```js title="test/login.test.js"
import './devtools.js'
import { Builder, By, until } from 'selenium-webdriver'
// ... the rest of the test as above
```

این ماژول صرف‌نظر از اینکه چند فایل تست آن را import کنند فقط یک بار اجرا می‌شود، و پیش از ساخته شدن اولین driver، یعنی زمانی که آداپتر گزینه‌هایش را می‌خواند.

</TabItem>
<TabItem value="python" label="Python">

گزینه‌های trace را در خط فرمان CI ارسال کنید. مشخص کردن یک granularity یا یک policy به‌تنهایی حالت trace را فعال می‌کند:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

</TabItem>
</Tabs>

Traceها در پوشهٔ `test-results/` کنار فایل‌های تست نوشته می‌شوند. یک تست موفق چیزی نمی‌نویسد، بنابراین یک اجرای موفق چیزی برای آپلود باقی نمی‌گذارد. پوشه‌ها را به‌عنوان یک artifact بیلد آپلود کنید. در GitHub Actions:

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

برای باز کردن traceها، artifact را دانلود کنید، آن را از حالت فشرده خارج کنید و اجرا کنید:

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

[پخش‌کنندهٔ trace](/docs/devtools/trace-player) همهٔ تست‌ها را همراه با نتیجهٔ آن‌ها فهرست می‌کند و تست‌های ناموفق در ابتدا می‌آیند. این پخش‌کننده همان زبانه‌های داشبورد را دارد، به‌علاوهٔ سفر در زمان DOM، زبانهٔ **A11y** و overlay المان‌ها که یک locator کارآمد برای هر المانی که تست با آن تعامل داشته کپی می‌کنند، و یک نوار فیلم قابل پیمایش از اجرا. برای باز کردن یک trace بدون نصب هیچ چیز، پوشه را روی [trace.webdriver.io](https://trace.webdriver.io) رها کنید؛ فایل در زبانهٔ مرورگر شما خوانده می‌شود و به هیچ جایی آپلود نمی‌شود.

Traceها به‌طور پیش‌فرض فیلدهای رمز عبور و هدرهای `Authorization`، `Cookie` و `Set-Cookie` را پنهان می‌کنند. پیش از اشتراک‌گذاری یک trace، برای مقادیر دیگر مانند توکن‌های API، [secrets](/docs/devtools/dashboard#secret-redaction) اضافه کنید: گزینهٔ `secrets` در JavaScript و `--devtools-secret-env <NAME>` در pytest.

## اشکال‌زدایی یک تست ناپایدار (flaky)

یک تست ناپایدار در یک اجرا شکست می‌خورد و در اجرای بعدی موفق می‌شود. به‌جای خواندن دو لاگ در کنار هم، دو اجرا را با هم مقایسه کنید.

روی سیستم خودتان، نشانگر را روی ردیف تست ناموفق ببرید و روی آیکون حشره و پخش کنار ▶ کلیک کنید. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) اجرای ناموفق را نگه می‌دارد، تست را دوباره اجرا می‌کند و زبانهٔ **Compare** را باز می‌کند که هر دو اجرا را فرمان به فرمان، شامل کنسول و شبکهٔ آن‌ها، هم‌تراز نشان می‌دهد. اولین فرمانی که در آن تفاوت دارند برجسته می‌شود. این قابلیت هم برای JavaScript و هم برای Python کار می‌کند.

در CI، تست‌های ناموفق را دوباره اجرا کنید و trace هر تستی را که به اجرای دوباره نیاز داشت نگه دارید:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

policy را در `test/devtools.js` از بخش قبلی تغییر دهید:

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

سپس Mocha را با retry اجرا کنید:

```sh
npx mocha --retries 1 --timeout 60000 test/
```

هر تلاش پوشهٔ مخصوص خود را می‌نویسد و تلاش مجدد پسوند `-retry1` دارد، بنابراین می‌توانید تلاش ناموفق را در کنار تلاش موفق باز کنید. نگه‌داری آگاه از retry با Mocha تأیید شده است؛ سایر policyها در بخش [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy) فهرست شده‌اند.

</TabItem>
<TabItem value="python" label="Python">

آداپتر Python نمی‌داند در حال ضبط کدام تلاش از یک تست است، بنابراین policyهای آگاه از retry مانند `retain-on-failure` رفتار می‌کنند: تستی که شکست خورد و سپس در تلاش مجدد موفق شد نگه داشته نمی‌شود. برای شکار یک تست ناپایدار در CI، در اجراهایی که دنبال آن هستید trace همهٔ تست‌ها را نگه دارید:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy on tests/
```

</TabItem>
</Tabs>

## سپردن یک شکست به یک coding agent

هر trace شامل `transcript.md` است، یک خلاصهٔ Markdown از فرمان‌های تست همراه با selectorها، مقادیر و خطاهای آن‌ها. agent خود را به trace تست ناموفق ارجاع دهید و از آن بخواهید ابتدا `transcript.md` را بخواند، یا روی **Copy** در زبانهٔ **Transcript** پخش‌کننده کلیک کنید تا transcript و خطاهای شکست را در یک چت جای‌گذاری کنید.

## عیب‌یابی

**`Chrome binary not found. Open manually: <url>`** (JavaScript). آداپتر نتوانست Chrome را برای باز کردن پنجرهٔ داشبورد پیدا کند. اجرا ادامه می‌یابد؛ URL چاپ‌شده را در هر مرورگری باز کنید.

**پنجرهٔ داشبورد تلاش می‌کند در CI باز شود.** همان‌طور که در بالا نشان داده شد، در CI از حالت trace استفاده کنید. برای نگه‌داشتن حالت زنده بدون پنجره، `openUi: false` را در `DevTools.configure()` (JavaScript) یا `DEVTOOLS_OPEN=0` (Python) تنظیم کنید.

**یک اجرای Python چیزی ضبط نمی‌کند.** ضبط اختیاری است: `--devtools` یا `--devtools-trace` را ارسال کنید، یا `devtools = true` را در پیکربندی pytest خود تنظیم کنید. بررسی کنید که Node.js روی `PATH` باشد، زیرا backend در حالت trace هم لازم است، و `selenium-devtools backend-path` را اجرا کنید تا ببینید backend نصب شده است یا نه.

**برای یک تست دو ردیف نمایش داده می‌شود.** `DevTools.startTest()` و `DevTools.endTest()` فقط برای اسکریپت‌های ساده هستند. در Mocha، Jest یا Cucumber آداپتر از قبل می‌داند هر تست کجا شروع و کجا تمام می‌شود؛ این فراخوانی‌ها را حذف کنید.

## گام‌های بعدی

- [Selenium DevTools](/docs/devtools/selenium): همهٔ گزینه‌ها برای JavaScript و Python، و راه‌اندازی‌های Jest، Cucumber و اسکریپت ساده.
- [Trace Mode](/docs/devtools/wdio/trace-mode): یک trace شامل چه چیزهایی است و granularity و retention چگونه کار می‌کنند.
- [Trace Player](/docs/devtools/trace-player): زبانه‌های پخش‌کننده، میان‌برهای صفحه‌کلید و لینک‌های قابل اشتراک‌گذاری.
- [Mobile Testing](/docs/devtools/mobile): اشکال‌زدایی تست‌های Appium روی Android و iOS.
- [Allure Integration](/docs/devtools/allure): پیوست کردن traceها به یک گزارش Allure.