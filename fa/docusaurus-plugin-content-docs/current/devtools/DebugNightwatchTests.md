---
id: debug-nightwatch-tests
title: دیباگ تست‌های Nightwatch
description: "تست‌های Nightwatch.js را بدون تغییر دادن آن‌ها دیباگ کنید؛ با بازپخش صفحه، اسکرین‌شات، درخواست‌های شبکه و خروجی کنسول هر دستور، هم روی سیستم خودتان و هم در CI."
---

یک تست Nightwatch شکست‌خورده به شما می‌گوید کدام دستور یا assertion خراب شده است، اما نمی‌گوید صفحه در آن لحظه چه شکلی داشت، کدام درخواست شکست خورد یا کنسول مرورگر چه چیزی نمایش داد. [WebdriverIO DevTools](/docs/devtools) همهٔ این موارد را برای هر دستور Nightwatch ضبط می‌کند؛ تنها با یک ورودی در پیکربندی Nightwatch و بدون هیچ تغییری در فایل‌های تست شما. از **حالت live** برای تماشای یک تست شکست‌خورده، بررسی هر مرحله و اجرای دوبارهٔ آن روی سیستم خودتان استفاده کنید، و از **حالت trace** برای نگه‌داشتن یک فایل قابل بازپخش از شکست‌ها در CI. این ابزار با رابط‌های `describe`/`it` و exports-object در Nightwatch و همچنین Cucumber کار می‌کند؛ در مرورگرهای دسکتاپ و موبایل و در اپلیکیشن‌های Appium. یک اپلیکیشن native صفحه یا کنسول مرورگر ندارد، بنابراین در آنجا DevTools به‌جای آن اسکرین‌شات و درخت المان‌های هر مرحله را ضبط می‌کند؛ [تست موبایل](/docs/devtools/mobile) را ببینید.

## راه‌اندازی DevTools {#set-up-devtools}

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

`'goog:loggingPrefs'` به آداپتور اجازه می‌دهد درخواست‌های شبکه را از Chrome بخواند. `webSocketUrl: true` به آن اجازه می‌دهد ضبط‌کنندهٔ صفحهٔ خود را پیش از اجرای اسکریپت‌های خود صفحه بارگذاری کند، تا صفحهٔ بازپخش‌شده بلافاصله پس از یک ناوبری دقیق باشد. آداپتور به Node.js نسخهٔ 22.23.4+، 24.22.1+ یا 26.15.1+ و Nightwatch نسخهٔ 3 یا بالاتر نیاز دارد. برای Cucumber، hookهای آن را نیز همان‌طور که در صفحهٔ [Nightwatch DevTools](/docs/devtools/nightwatch#cucumber--bdd) نشان داده شده ثبت کنید.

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

## دیباگ یک تست شکست‌خورده روی سیستم خودتان {#debug-a-failing-test-on-your-machine}

تستی را که شکست می‌خورد اجرا کنید:

```sh
npx nightwatch tests/login.js
```

داشبورد DevTools در یک پنجرهٔ جدید مرورگر باز می‌شود و همزمان با اجرای تست پر می‌شود. اجرا پس از پایان تست‌ها باز می‌ماند تا بتوانید نتایج را بررسی کنید؛ برای پایان دادن به آن، پنجرهٔ داشبورد را ببندید. سپس:

1. تست شکست‌خورده را در نوار کناری انتخاب کنید. فهرست **Actions** دستورات آن را به ترتیب اجرا نشان می‌دهد و دستوری که شکست خورده علامت‌گذاری شده است.
2. یک دستور را انتخاب کنید. پنل مرورگر صفحه را همان‌طور که پس از آن دستور بود نشان می‌دهد، بنابراین می‌توانید ببینید آیا المانی که انتظار داشتید وجود داشت، پنهان بود یا پوشانده شده بود.
3. از تب‌های پایین برای یافتن علت استفاده کنید:

| می‌خواهید بدانید | به این بخش نگاه کنید |
| --- | --- |
| خطا و خطی که آن را ایجاد کرد | **Errors**، سپس **Source** برای دیدن کد تست |
| دستور انتخاب‌شده با چه مقادیری فراخوانی شد و چه چیزی برگرداند | **Log** |
| آیا یک فراخوانی API شکست خورد یا چیز غیرمنتظره‌ای برگرداند | **Network**، سپس یک درخواست را برای دیدن headerها، وضعیت و زمان‌بندی آن انتخاب کنید |
| آیا اپلیکیشن خطایی ثبت کرد یا استثنایی پرتاب کرد | **Console** |

4. تست یا اپلیکیشن را اصلاح کنید، سپس روی ▶ در ردیف تست کلیک کنید تا فقط همان تست دوباره اجرا شود. اجرای دوباره Nightwatch را مجدداً با پیکربندی شما راه‌اندازی می‌کند، بنابراین کد ویرایش‌شدهٔ شما را اجرا کرده و نتایج را در همان پنجره گزارش می‌دهد.

بررسی‌های `browser.assert` و `browser.verify`، از جمله نوع‌های `.not`، هر کدام ردیف جداگانه‌ای دارند که مقادیر مورد انتظار و واقعی را در خود دارد.

## دیباگ تستی که به‌صورت محلی موفق می‌شود اما در CI شکست می‌خورد {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI صفحه‌نمایشی برای باز کردن داشبورد ندارد، بنابراین به‌جای آن یک trace ضبط کنید. فقط در CI به حالت trace بروید:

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

این کار برای هر نشست مرورگر یک trace در پوشهٔ `test-results/` در کنار تست‌های شما می‌نویسد. برای سناریوهای Cucumber و رابط exports-object می‌توانید برای هر تست یک trace بنویسید و فقط موارد شکست‌خورده را نگه دارید:

```js
globals: nightwatchDevtools(process.env.CI
  ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
  : {})
```

در رابط `describe`/`it`، Nightwatch شروع یک تست را فقط یک بار در هر فایل اعلام می‌کند، بنابراین یک trace به‌ازای هر تست کل فایل را پوشش می‌دهد و به نام اولین تست آن نام‌گذاری می‌شود. در آنجا همان حالت پیش‌فرض یک trace به‌ازای هر نشست را نگه دارید.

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

برای باز کردن traceها، artifact را دانلود کنید، آن را از حالت فشرده خارج کرده و اجرا کنید:

```sh
npx show-trace test-results/
```

[پخش‌کنندهٔ trace](/docs/devtools/trace-player) همهٔ traceها را همراه با نتیجهٔ آن‌ها فهرست می‌کند، با شکست‌ها در ابتدا. این پخش‌کننده همان تب‌های داشبورد را دارد، به‌علاوهٔ سفر در زمان DOM، تب **A11y** و overlay المان‌ها که یک locator از نوع CSS را کپی می‌کنند تا بتوانید آن را در یک دستور Nightwatch جای‌گذاری کنید، و یک نوار فیلم قابل پیمایش از اجرا. برای باز کردن یک trace بدون نصب هیچ چیزی، پوشه را روی [trace.webdriver.io](https://trace.webdriver.io) رها کنید؛ فایل در تب مرورگر شما خوانده می‌شود و به هیچ جا آپلود نمی‌شود.

traceها به‌طور پیش‌فرض فیلدهای رمز عبور و headerهای `Authorization`، `Cookie` و `Set-Cookie` را پنهان می‌کنند. پیش از به اشتراک گذاشتن یک trace، گزینهٔ [`secrets`](/docs/devtools/dashboard#secret-redaction) را برای مقادیر دیگر، مانند توکن‌های API، اضافه کنید.

## دیباگ یک تست ناپایدار (flaky) {#debug-a-flaky-test}

یک تست ناپایدار در یک اجرا شکست می‌خورد و در اجرای بعدی موفق می‌شود. به‌جای خواندن دو لاگ در کنار هم، دو اجرا را با هم مقایسه کنید.

روی سیستم خودتان، نشانگر را روی ردیف تست شکست‌خورده نگه دارید و روی آیکون حشره-و-پخش در کنار ▶ کلیک کنید. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) اجرای شکست‌خورده را نگه می‌دارد، تست را دوباره اجرا می‌کند و تب **Compare** را با هر دو اجرا که دستور به دستور هم‌تراز شده‌اند باز می‌کند. اولین دستوری که در آن تفاوت دارند، همراه با مقادیر مورد انتظار و دریافتی assertion، برجسته می‌شود.

در CI، گزینهٔ `--retries` در Nightwatch یک تست را در همان اجرا و بدون اطلاع دادن به آداپتور دوباره اجرا می‌کند، بنابراین نمی‌توان یک trace را صرفاً به این دلیل که تستی به تلاش مجدد نیاز داشته نگه داشت: تستی که شکست خورده و سپس موفق شده، موفق محسوب می‌شود. برای شکار یک ناپایداری در CI، در اجراهایی که به دنبال آن هستید همهٔ traceها را نگه دارید: `tracePolicy` را حذف کنید تا حالت trace همه چیز را نگه دارد، مانند اولین پیکربندی CI در بالا.

## سپردن یک شکست به یک coding agent {#hand-a-failure-to-a-coding-agent}

هر trace شامل `transcript.md` است؛ یک خلاصهٔ Markdown از دستورات تست همراه با selectorها، مقادیر و خطاهای آن‌ها. agent خود را به trace تست شکست‌خورده هدایت کنید و از آن بخواهید ابتدا `transcript.md` را بخواند، یا روی **Copy** در تب **Transcript** پخش‌کننده کلیک کنید تا transcript و خطاهای شکست را در یک چت جای‌گذاری کنید.

## عیب‌یابی {#troubleshooting}

**تب Network خالی است.** همان‌طور که در بخش راه‌اندازی نشان داده شد، `'goog:loggingPrefs': { performance: 'ALL' }` را به `desiredCapabilities` اضافه کنید. برای دریافت پیام‌های کنسول و درخواست‌های شبکه به‌صورت هم‌زمان با وقوع، `bidi: true` را نیز به `nightwatchDevtools()` بدهید و `webSocketUrl: true` را در capabilities قرار دهید.

**لاگ پیام‌های `Could not find nightwatch config` و `test rerun will be unavailable` را نشان می‌دهد.** دکمه‌های ▶ و Preserve & Rerun، Nightwatch را دوباره با فایل پیکربندی شما راه‌اندازی می‌کنند، بنابراین آداپتور باید آن را پیدا کند. آداپتور از فایلی که با `--config` (یا `-c`) داده شده استفاده می‌کند، یا در غیر این صورت از اولین فایل `nightwatch.conf.*` در پوشهٔ جاری یا یکی از پوشه‌های بالاتر. گزینهٔ `--config` را بدهید یا Nightwatch را از پوشه‌ای اجرا کنید که هم‌سطح یا پایین‌تر از فایل پیکربندی باشد.

**اجرا پس از پایان تست‌ها تمام نمی‌شود.** در حالت live، اجرا منتظر می‌ماند تا پنجرهٔ داشبورد را ببندید. برای پایان دادن به آن و باز نگه‌داشتن پنجره، Ctrl+C را فشار دهید، یا در CI از حالت trace استفاده کنید.

## گام‌های بعدی {#next-steps}

- [Nightwatch DevTools](/docs/devtools/nightwatch): همهٔ گزینه‌ها، راه‌اندازی Cucumber، screencastها و ضبط BiDi.
- [حالت Trace](/docs/devtools/wdio/trace-mode): یک trace شامل چه چیزهایی است و granularity و نگه‌داری چگونه کار می‌کنند.
- [پخش‌کنندهٔ Trace](/docs/devtools/trace-player): تب‌های پخش‌کننده، میان‌برهای صفحه‌کلید و لینک‌های قابل اشتراک‌گذاری.
- [تست موبایل](/docs/devtools/mobile): دیباگ تست‌های Appium روی Android و iOS.