---
id: debug-selenium-tests
title: دیباگ تست‌های Selenium
description: "تست‌های Selenium WebDriver را در JavaScript یا Python با pytest دیباگ کنید؛ با بازپخش صفحه، اسکرین‌شات، درخواست‌های شبکه و خروجی کنسول هر دستور، هم روی سیستم خودتان و هم در CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

یک تست Selenium ناموفق به شما یک stack trace می‌دهد، مثلاً یک `NoSuchElementException` یا یک wait که به timeout خورده است، اما نشان نمی‌دهد صفحه در آن لحظه چه شکلی داشت، کدام درخواست شکست خورد یا کنسول مرورگر چه چیزی گزارش کرد. [WebdriverIO DevTools](/docs/devtools) همه‌ی این موارد را برای هر دستور WebDriver در یک تست Selenium ضبط می‌کند؛ هم در JavaScript (Mocha، Jest، Cucumber یا یک اسکریپت ساده) و هم در Python (pytest یا یک اسکریپت ساده). از **live mode** برای تماشای یک تست ناموفق، بررسی هر مرحله و اجرای دوباره‌ی آن روی سیستم خودتان استفاده کنید، و از **trace mode** برای نگه‌داشتن یک فایل قابل بازپخش از هر شکست در CI. لازم نیست تست‌هایتان را بازنویسی کنید یا به WebdriverIO مهاجرت کنید.

## دیباگ یک تست Selenium ناموفق در Python با pytest {#debug-a-failing-selenium-test-in-python-with-pytest}

کاربران Python پکیج `selenium-devtools-py` را از PyPI نصب می‌کنند، نه پکیج npm با نام `@wdio/selenium-devtools`. کل فرایند سه دستور است و فایل‌های تست شما بدون تغییر باقی می‌مانند:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
pytest --devtools tests/test_login.py
```

`--devtools` داشبورد را در حین اجرای تست‌ها باز می‌کند. در CI، به جای آن `--devtools-trace-granularity test --devtools-trace-policy retain-on-failure` را اضافه کنید تا یک trace قابل بازپخش از هر تست ناموفق نگه داشته شود. برای جزئیات هر مرحله، در تب‌های زیر **Python** را انتخاب کنید.

## راه‌اندازی DevTools {#set-up-devtools}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

adapter را نصب کنید:

```sh
npm install @wdio/selenium-devtools --save-dev
```

آن را در ابتدای فایل تست خود import کنید. در Mocha، Jest و Cucumber همین یک خط کل راه‌اندازی است؛ adapter خودش runner و تست‌های آن را پیدا می‌کند.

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

adapter به Node.js نسخه‌ی 22.23.4+، 24.22.1+ یا 26.15.1+ و `selenium-webdriver` نسخه‌ی 4.8 یا بالاتر نیاز دارد. راه‌اندازی برای Jest، Cucumber و اسکریپت ساده در صفحه‌ی [Selenium DevTools](/docs/devtools/selenium#setup) آمده است.

</TabItem>
<TabItem value="python" label="Python">

adapter را نصب کنید، سپس یک بار backend داشبورد را:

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

adapter به Python 3.10+، `selenium>=4.44` و Node.js نسخه‌ی 22.23.4+، 24.22.1+ یا 26.15.1+ روی `PATH` نیاز دارد، چون backend داشبورد یک برنامه‌ی Node است. راه‌اندازی برای اسکریپت ساده در صفحه‌ی [Selenium DevTools](/docs/devtools/selenium#setup) آمده است.

</TabItem>
</Tabs>

## دیباگ یک تست ناموفق روی سیستم خودتان {#debug-a-failing-test-on-your-machine}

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

داشبورد DevTools در یک پنجره‌ی جدید مرورگر باز می‌شود و همزمان با اجرای تست پر می‌شود. وقتی اجرا تمام شد:

1. تست ناموفق را در نوار کناری انتخاب کنید. فهرست **Actions** دستورات WebDriver آن را به ترتیب اجرا نشان می‌دهد و دستوری که شکست خورده علامت‌گذاری شده است.
2. یک دستور را انتخاب کنید. پنل مرورگر صفحه را همان‌طور که پس از آن دستور بود نشان می‌دهد، بنابراین می‌توانید ببینید آیا المانی که منتظرش بودید وجود داشت، پنهان بود یا چیزی رویش را پوشانده بود.
3. از تب‌های پایین برای یافتن علت استفاده کنید:

| می‌خواهید بدانید | کجا را ببینید |
| --- | --- |
| خطا و خطی که آن را ایجاد کرد | **Errors**، سپس **Source** برای دیدن کد تست |
| دستور انتخاب‌شده با چه ورودی‌هایی فراخوانی شد و چه چیزی برگرداند | **Log** |
| آیا یک فراخوانی API شکست خورد یا چیز غیرمنتظره‌ای برگرداند | **Network**، سپس یک درخواست را برای دیدن headerها، status و زمان‌بندی آن انتخاب کنید |
| آیا برنامه خطایی لاگ کرد یا exception پرتاب کرد | **Console** |

4. تست یا برنامه را اصلاح کنید، سپس روی ▶ در ردیف تست کلیک کنید تا فقط همان تست دوباره اجرا شود. اجرای مجدد یک process تازه شروع می‌کند، بنابراین کد ویرایش‌شده‌ی شما را اجرا می‌کند و نتیجه را در همان پنجره گزارش می‌دهد.

Assertionها، چه از `node:assert` در JavaScript و چه `assert` ساده در pytest، ردیف‌های مستقلی هستند که مقدار مورد انتظار و مقدار واقعی را نشان می‌دهند، بنابراین یک مقدار اشتباه در فهرست، کنار دستوراتی که آن را خوانده‌اند، دیده می‌شود.

## دیباگ تستی که به صورت محلی موفق است اما در CI شکست می‌خورد {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI صفحه‌نمایشی برای باز کردن داشبورد ندارد، پس به جای آن یک trace ضبط کنید و فقط تست‌های ناموفق را نگه دارید.

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

adapter را یک بار در ماژولی که فایل‌های تست شما import می‌کنند پیکربندی کنید و فقط در CI به trace mode بروید:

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

در هر فایل تست، به جای `@wdio/selenium-devtools` آن ماژول را import کنید:

```js title="test/login.test.js"
import './devtools.js'
import { Builder, By, until } from 'selenium-webdriver'
// ... the rest of the test as above
```

این ماژول صرف‌نظر از تعداد فایل‌های تستی که آن را import می‌کنند فقط یک بار اجرا می‌شود، و قبل از ساخته شدن اولین driver، یعنی زمانی که adapter گزینه‌هایش را می‌خواند.

</TabItem>
<TabItem value="python" label="Python">

گزینه‌های trace را در خط فرمان CI ارسال کنید. مشخص کردن یک granularity یا یک policy به‌تنهایی trace mode را فعال می‌کند:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

</TabItem>
</Tabs>

traceها در پوشه‌ی `test-results/` کنار فایل‌های تست نوشته می‌شوند. تست موفق چیزی نمی‌نویسد، پس یک اجرای سبز چیزی برای آپلود باقی نمی‌گذارد. پوشه‌ها را به عنوان build artifact آپلود کنید. در GitHub Actions:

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

برای باز کردن traceها، artifact را دانلود کنید، از حالت فشرده خارج کنید و اجرا کنید:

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

[trace player](/docs/devtools/trace-player) همه‌ی تست‌ها را همراه با نتیجه‌شان فهرست می‌کند و ناموفق‌ها در ابتدا قرار می‌گیرند. همان تب‌های داشبورد را دارد، به علاوه‌ی DOM time-travel، تب **A11y** و element overlay که یک locator کارآمد برای هر المانی که تست با آن تعامل داشته کپی می‌کنند، و یک filmstrip قابل پیمایش از اجرا. برای باز کردن یک trace بدون نصب هیچ چیز، پوشه را روی [trace.webdriver.io](https://trace.webdriver.io) رها کنید؛ فایل در تب مرورگر شما خوانده می‌شود و به هیچ جا آپلود نمی‌شود.

traceها به طور پیش‌فرض فیلدهای رمز عبور و headerهای `Authorization`، `Cookie` و `Set-Cookie` را پنهان می‌کنند. پیش از اشتراک‌گذاری یک trace، برای مقادیر دیگر مانند توکن‌های API، [secrets](/docs/devtools/dashboard#secret-redaction) اضافه کنید: گزینه‌ی `secrets` در JavaScript و `--devtools-secret-env <NAME>` در pytest.

## دیباگ یک تست flaky {#debug-a-flaky-test}

تست flaky در یک اجرا شکست می‌خورد و در اجرای بعدی موفق می‌شود. به جای خواندن دو لاگ در کنار هم، دو اجرا را با هم مقایسه کنید.

روی سیستم خودتان، نشانگر را روی ردیف تست ناموفق ببرید و روی آیکون bug-and-play کنار ▶ کلیک کنید. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) اجرای ناموفق را نگه می‌دارد، تست را دوباره اجرا می‌کند و تب **Compare** را با هر دو اجرا که دستور به دستور، شامل console و network، هم‌تراز شده‌اند باز می‌کند. اولین دستوری که در آن تفاوت دارند برجسته می‌شود. این قابلیت برای JavaScript و Python به یک شکل کار می‌کند.

در CI، تست‌های ناموفق را retry کنید و trace هر تستی را که به retry نیاز داشت نگه دارید:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

policy را در `test/devtools.js` از بخش قبل تغییر دهید:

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

هر تلاش پوشه‌ی مخصوص خودش را می‌نویسد که تلاش مجدد پسوند `-retry1` دارد، بنابراین می‌توانید تلاش ناموفق را کنار تلاشی که موفق شد باز کنید. نگهداری مبتنی بر retry با Mocha تأیید شده است؛ سایر policyها در بخش [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy) فهرست شده‌اند.

</TabItem>
<TabItem value="python" label="Python">

adapter پایتون نمی‌داند در حال ضبط کدام تلاش از یک تست است، بنابراین policyهای مبتنی بر retry مانند `retain-on-failure` رفتار می‌کنند: تستی که شکست خورد و سپس در retry موفق شد نگه داشته نمی‌شود. برای شکار یک تست flaky در CI، در اجراهایی که به دنبال آن هستید trace همه‌ی تست‌ها را نگه دارید:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy on tests/
```

</TabItem>
</Tabs>

## سپردن یک شکست به coding agent {#hand-a-failure-to-a-coding-agent}

هر trace شامل `transcript.md` است، یک خلاصه‌ی Markdown از دستورات تست همراه با selectorها، مقادیر و خطاهای آن‌ها. agent خود را به trace تست ناموفق ارجاع دهید و از آن بخواهید ابتدا `transcript.md` را بخواند، یا روی **Copy** در تب **Transcript** در player کلیک کنید تا transcript و خطاهای شکست را در یک چت paste کنید.

## عیب‌یابی {#troubleshooting}

**`Chrome binary not found. Open manually: <url>`** (JavaScript). adapter نتوانست Chrome را برای باز کردن پنجره‌ی داشبورد پیدا کند. اجرا ادامه پیدا می‌کند؛ URL چاپ‌شده را در هر مرورگری باز کنید.

**پنجره‌ی داشبورد سعی می‌کند در CI باز شود.** همان‌طور که در بالا نشان داده شد، در CI از trace mode استفاده کنید. برای حفظ live mode بدون پنجره، `openUi: false` را در `DevTools.configure()` (JavaScript) یا `DEVTOOLS_OPEN=0` (Python) تنظیم کنید.

**یک اجرای Python هیچ چیزی ضبط نمی‌کند.** ضبط به صورت opt-in است: `--devtools` یا `--devtools-trace` را ارسال کنید، یا `devtools = true` را در پیکربندی pytest خود تنظیم کنید. بررسی کنید که Node.js روی `PATH` باشد، چون backend در trace mode هم لازم است، و `selenium-devtools backend-path` را اجرا کنید تا ببینید backend نصب شده است یا نه.

**برای یک تست دو ردیف نمایش داده می‌شود.** `DevTools.startTest()` و `DevTools.endTest()` فقط برای اسکریپت‌های ساده هستند. در Mocha، Jest یا Cucumber، adapter خودش می‌داند هر تست کجا شروع و کجا تمام می‌شود؛ این فراخوانی‌ها را حذف کنید.

## گام‌های بعدی {#next-steps}

- [Selenium DevTools](/docs/devtools/selenium): همه‌ی گزینه‌ها برای JavaScript و Python، و راه‌اندازی برای Jest، Cucumber و اسکریپت ساده.
- [Trace Mode](/docs/devtools/wdio/trace-mode): یک trace شامل چه چیزهایی است و granularity و retention چگونه کار می‌کنند.
- [Trace Player](/docs/devtools/trace-player): تب‌های player، میان‌برهای صفحه‌کلید و لینک‌های قابل اشتراک‌گذاری.
- [Mobile Testing](/docs/devtools/mobile): دیباگ تست‌های Appium روی Android و iOS.
- [Allure Integration](/docs/devtools/allure): پیوست کردن traceها به یک گزارش Allure.