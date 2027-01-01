---
id: debug-nightwatch-tests
title: اشکال‌زدایی تست‌های Nightwatch
description: "تست‌های Nightwatch.js را بدون تغییر در آن‌ها اشکال‌زدایی کنید، با بازپخش صفحه، اسکرین‌شات، درخواست‌های شبکه و خروجی کنسول هر دستور، روی سیستم خودتان و در CI."
---

یک تست ناموفق Nightwatch به شما می‌گوید کدام دستور یا assertion شکست خورده است، اما نمی‌گوید صفحه در آن لحظه چه شکلی داشت، کدام درخواست ناموفق بود یا کنسول مرورگر چه گفت. [WebdriverIO DevTools](/docs/devtools) همه‌ی این موارد را برای هر دستور Nightwatch ثبت می‌کند، تنها با یک ورودی در پیکربندی Nightwatch و بدون هیچ تغییری در فایل‌های تست شما. از **حالت زنده (live mode)** برای تماشای یک تست ناموفق، بررسی هر مرحله و اجرای مجدد آن روی سیستم خودتان استفاده کنید، و از **حالت ردیابی (trace mode)** برای نگهداری یک فایل قابل بازپخش از خطاها در CI. این ابزار با رابط‌های `describe`/`it` و exports-object در Nightwatch و همچنین Cucumber کار می‌کند، در مرورگرهای دسکتاپ و موبایل و در اپلیکیشن‌های Appium. یک اپلیکیشن نیتیو صفحه یا کنسول مرورگر ندارد، بنابراین در آنجا DevTools به‌جای آن اسکرین‌شات و درخت عناصر هر مرحله را ثبت می‌کند؛ به [تست موبایل](/docs/devtools/mobile) مراجعه کنید.

## راه‌اندازی DevTools

آداپتور را نصب کنید:

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

آن را به‌عنوان `globals` به پیکربندی خود اضافه کنید:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools()
    }
  }
}
```

`'goog:loggingPrefs'` به آداپتور امکان می‌دهد درخواست‌های شبکه را از Chrome بخواند. `webSocketUrl: true` به آن امکان می‌دهد ضبط‌کننده‌ی صفحه‌ی خود را پیش از اجرای اسکریپت‌های خود هر صفحه بارگذاری کند، تا صفحه‌ی بازپخش‌شده درست پس از یک ناوبری دقیق باشد. آداپتور به Node.js نسخه‌ی 22.23.4+، 24.22.1+ یا 26.12.1+ و Nightwatch نسخه‌ی 3 یا بالاتر نیاز دارد. برای Cucumber، هوک‌های آن را نیز همان‌طور که در صفحه‌ی [Nightwatch DevTools](/docs/devtools/nightwatch#cucumber--bdd) نشان داده شده ثبت کنید.

تست‌های شما همان‌طور که هستند باقی می‌مانند. این یک تست معمولی Nightwatch است:

```js title="tests/login.js"
describe('login', function () {
  it('logs in with valid credentials', function (browser) {
    browser
      .navigateTo('https://the-internet.herokuapp.com/login')
      .setValue('#username', 'tomsmith')
      .setValue('#password', 'SuperSecretPassword!')
      .click('button[type="submit"]')
      .assert.textContains('#flash', 'You logged into a secure area')
  })
})
```

## اشکال‌زدایی یک تست ناموفق روی سیستم خودتان

تستی را که ناموفق است اجرا کنید:

```sh
npx nightwatch tests/login.js
```

داشبورد DevTools در یک پنجره‌ی جدید مرورگر باز می‌شود و همزمان با اجرای تست پر می‌شود. اجرا پس از پایان تست‌ها باز می‌ماند تا بتوانید نتایج را ببینید؛ برای پایان دادن به آن، پنجره‌ی داشبورد را ببندید. سپس:

1. تست ناموفق را در نوار کناری انتخاب کنید. فهرست **Actions** دستورات آن را به ترتیب اجرا نشان می‌دهد و دستوری که شکست خورده علامت‌گذاری شده است.
2. یک دستور را انتخاب کنید. پنل مرورگر صفحه را همان‌طور که پس از آن دستور بود نشان می‌دهد، تا ببینید آیا عنصری که انتظار داشتید وجود داشت، پنهان بود یا پوشیده شده بود.
3. از تب‌های پایین برای یافتن علت استفاده کنید:

| می‌خواهید بدانید | به این نگاه کنید |
| --- | --- |
| خطا و خطی که آن را ایجاد کرد | **Errors**، سپس **Source** برای دیدن کد تست |
| دستور انتخاب‌شده با چه مقادیری فراخوانی شد و چه چیزی برگرداند | **Log** |
| آیا یک فراخوانی API ناموفق بود یا چیز غیرمنتظره‌ای برگرداند | **Network**، سپس یک درخواست را برای دیدن هدرها، وضعیت و زمان‌بندی آن انتخاب کنید |
| آیا اپلیکیشن خطایی ثبت کرد یا استثنایی پرتاب کرد | **Console** |

4. تست یا اپلیکیشن را اصلاح کنید، سپس روی ▶ در ردیف تست کلیک کنید تا فقط همان تست دوباره اجرا شود. اجرای مجدد، Nightwatch را دوباره با پیکربندی شما راه‌اندازی می‌کند، بنابراین کد ویرایش‌شده‌ی شما را اجرا می‌کند و نتایج را در همان پنجره گزارش می‌دهد.

بررسی‌های `browser.assert` و `browser.verify`، از جمله موارد `.not`، ردیف‌های مستقل خود را دارند که مقادیر مورد انتظار و واقعی را نشان می‌دهند.

## اشکال‌زدایی تستی که به‌صورت محلی موفق است اما در CI ناموفق است

CI صفحه‌نمایشی برای باز کردن داشبورد ندارد، بنابراین به‌جای آن یک trace ضبط کنید. فقط در CI به حالت ردیابی بروید:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools(process.env.CI ? { mode: 'trace' } : {})
    }
  }
}
```

این کار برای هر نشست مرورگر یک trace در پوشه‌ی `test-results/` در کنار تست‌های شما می‌نویسد. برای سناریوهای Cucumber و رابط exports-object می‌توانید برای هر تست یک trace بنویسید و فقط موارد ناموفق را نگه دارید:

```js
globals: nightwatchDevtools(process.env.CI
  ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
  : {})
```

در رابط `describe`/`it`، Nightwatch شروع یک تست را فقط یک بار در هر فایل اعلام می‌کند، بنابراین trace مربوط به هر تست کل فایل را پوشش می‌دهد و به نام اولین تست آن نام‌گذاری می‌شود. در آنجا همان حالت پیش‌فرض یک trace برای هر نشست را نگه دارید.

پوشه‌ها را به‌عنوان یک artifact بیلد آپلود کنید. در GitHub Actions:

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

```sh
npx show-trace test-results/
```

[پخش‌کننده‌ی trace](/docs/devtools/trace-player) همه‌ی traceها را همراه با نتیجه‌شان فهرست می‌کند، با موارد ناموفق در ابتدا. این پخش‌کننده همان تب‌های داشبورد را دارد، به‌علاوه‌ی سفر در زمان DOM، تب **A11y** و پوشش عناصر (element overlay) که یک locator از نوع CSS کپی می‌کنند تا بتوانید آن را در یک دستور Nightwatch جای‌گذاری کنید، و یک نوار فیلم قابل پیمایش از اجرا. برای باز کردن یک trace بدون نصب هیچ چیزی، پوشه را روی [trace.webdriver.io](https://trace.webdriver.io) رها کنید؛ فایل در تب مرورگر شما خوانده می‌شود و به هیچ جا آپلود نمی‌شود.

traceها به‌طور پیش‌فرض فیلدهای رمز عبور و هدرهای `Authorization`، `Cookie` و `Set-Cookie` را پنهان می‌کنند. پیش از اشتراک‌گذاری یک trace، گزینه‌ی [`secrets`](/docs/devtools/dashboard#secret-redaction) را برای مقادیر دیگر، مانند توکن‌های API، اضافه کنید.

## اشکال‌زدایی یک تست ناپایدار (flaky)

یک تست ناپایدار در یک اجرا شکست می‌خورد و در اجرای بعدی موفق می‌شود. به‌جای خواندن دو لاگ در کنار هم، دو اجرا را با هم مقایسه کنید.

روی سیستم خودتان، نشانگر را روی ردیف تست ناموفق ببرید و روی آیکون حشره و پخش در کنار ▶ کلیک کنید. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) اجرای ناموفق را نگه می‌دارد، تست را دوباره اجرا می‌کند و تب **Compare** را با هر دو اجرا که دستور به دستور هم‌تراز شده‌اند باز می‌کند. اولین دستوری که در آن تفاوت دارند، همراه با مقادیر مورد انتظار و دریافت‌شده‌ی assertion، برجسته می‌شود.

در CI، گزینه‌ی `--retries` در Nightwatch یک تست را درون همان اجرا و بدون اطلاع دادن به آداپتور دوباره اجرا می‌کند، بنابراین نمی‌توان یک trace را صرفاً به این دلیل که تستی به تلاش مجدد نیاز داشته نگه داشت: تستی که شکست خورده و سپس موفق شده، موفق محسوب می‌شود. برای شکار یک تست ناپایدار در CI، در اجراهایی که به دنبال آن هستید همه‌ی traceها را نگه دارید: `tracePolicy` را حذف کنید تا حالت ردیابی همه چیز را نگه دارد، مانند اولین پیکربندی CI در بالا.

## سپردن یک خطا به یک عامل کدنویسی (coding agent)

هر trace شامل `transcript.md` است، یک خلاصه‌ی Markdown از دستورات تست همراه با selectorها، مقادیر و خطاهای آن‌ها. عامل خود را به trace تست ناموفق ارجاع دهید و از آن بخواهید ابتدا `transcript.md` را بخواند، یا روی **Copy** در تب **Transcript** پخش‌کننده کلیک کنید تا transcript و خطاهای ناموفق را در یک چت جای‌گذاری کنید.

## عیب‌یابی

**تب Network خالی است.** همان‌طور که در بخش راه‌اندازی نشان داده شد، `'goog:loggingPrefs': { performance: 'ALL' }` را به `desiredCapabilities` اضافه کنید. برای دریافت پیام‌های کنسول و درخواست‌های شبکه به‌صورت هم‌زمان با رخ دادنشان، `bidi: true` را نیز به `nightwatchDevtools()` بدهید و `webSocketUrl: true` را در capabilities قرار دهید.

**لاگ می‌گوید `Could not find nightwatch config` و `test rerun will be unavailable`.** دکمه‌های ▶ و Preserve & Rerun، Nightwatch را دوباره با فایل پیکربندی شما راه‌اندازی می‌کنند، بنابراین آداپتور باید آن را پیدا کند. آداپتور از فایلی که با `--config` (یا `-c`) داده شده استفاده می‌کند، یا در غیر این صورت از اولین `nightwatch.conf.*` در پوشه‌ی فعلی یا یک پوشه‌ی بالاتر از آن. `--config` را بدهید یا Nightwatch را از پوشه‌ای هم‌سطح یا پایین‌تر از فایل پیکربندی اجرا کنید.

**اجرا پس از پایان تست‌ها تمام نمی‌شود.** در حالت زنده، اجرا منتظر می‌ماند تا پنجره‌ی داشبورد را ببندید. برای پایان دادن به آن و باز نگه داشتن پنجره، Ctrl+C را فشار دهید، یا در CI از حالت ردیابی استفاده کنید.

## گام‌های بعدی

- [Nightwatch DevTools](/docs/devtools/nightwatch): همه‌ی گزینه‌ها، راه‌اندازی Cucumber، screencastها و ضبط BiDi.
- [Trace Mode](/docs/devtools/wdio/trace-mode): یک trace شامل چه چیزهایی است و granularity و نگهداری چگونه کار می‌کنند.
- [Trace Player](/docs/devtools/trace-player): تب‌های پخش‌کننده، میان‌برهای صفحه‌کلید و لینک‌های قابل اشتراک‌گذاری.
- [تست موبایل](/docs/devtools/mobile): اشکال‌زدایی تست‌های Appium روی Android و iOS.