---
id: debug-webdriverio-tests
title: اشکال‌زدایی تست‌های WebdriverIO
description: "با بازپخش صفحه، اسکرین‌شات، درخواست‌های شبکه و خروجی کنسول هر مرحله به کمک DevTools، دریابید چرا یک تست WebdriverIO روی سیستم شما یا فقط در CI شکست می‌خورد."
---

یک تست WebdriverIO که شکست می‌خورد به شما می‌گوید کدام دستور یا assertion خراب شده است، اما نمی‌گوید صفحه در آن لحظه چه شکلی داشت، کدام درخواست شکست خورد یا کنسول مرورگر چه چیزی نشان داد. [WebdriverIO DevTools](/docs/devtools) همهٔ این موارد را برای هر دستور ثبت می‌کند. از **حالت زنده (live mode)** برای تماشای یک تست در حال شکست، بررسی هر مرحله و اجرای دوبارهٔ آن روی سیستم خود استفاده کنید، و از **حالت trace (trace mode)** برای نگه‌داشتن یک فایل قابل بازپخش از هر شکست در CI. این ابزار با Mocha، Jasmine و Cucumber، در مرورگرهای دسکتاپ و موبایل و در اپلیکیشن‌های Appium کار می‌کند. یک اپلیکیشن native صفحه یا کنسول مرورگر ندارد، بنابراین در آنجا DevTools به‌جای آن اسکرین‌شات و درخت عناصر هر مرحله را ثبت می‌کند؛ به [تست موبایل](/docs/devtools/mobile) مراجعه کنید.

## راه‌اندازی DevTools {#set-up-devtools}

سرویس را نصب کنید:

```sh
npm install @wdio/devtools-service --save-dev
```

آن را به پیکربندی خود اضافه کنید:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: ['devtools'],
}
```

این سرویس به Node.js نسخهٔ 22.23.4+، 24.22.1+ یا 26.15.1+ و یک نشست مرورگر با WebDriver BiDi (Chrome 114+، Firefox 130+) نیاز دارد که WebdriverIO آن را به‌طور خودکار فعال می‌کند. همهٔ گزینه‌ها در صفحهٔ [WebdriverIO DevTools](/docs/devtools/wdio) آمده‌اند.

## اشکال‌زدایی یک تست شکست‌خورده روی سیستم خودتان {#debug-a-failing-test-on-your-machine}

spec شکست‌خورده را اجرا کنید:

```sh
npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts
```

داشبورد DevTools در یک پنجرهٔ جدید مرورگر باز می‌شود و همزمان با اجرای تست پر می‌شود. وقتی اجرا تمام شد:

1. تست شکست‌خورده را در نوار کناری انتخاب کنید. فهرست **Actions** دستورات آن را به ترتیب اجرا نشان می‌دهد و دستوری که شکست خورده علامت‌گذاری شده است.
2. یک دستور را انتخاب کنید. پنل مرورگر صفحه را همان‌طور که پس از آن دستور بود نشان می‌دهد، بنابراین می‌توانید ببینید آیا عنصری که انتظارش را داشتید وجود داشت، پنهان بود یا پوشانده شده بود.
3. از زبانه‌های پایین برای یافتن علت استفاده کنید:

| می‌خواهید بدانید | به این نگاه کنید |
| --- | --- |
| خطا و خطی که آن را ایجاد کرد | **Errors**، سپس **Source** برای دیدن کد تست |
| دستور انتخاب‌شده با چه ورودی‌هایی فراخوانی شد و چه چیزی برگرداند | **Log** |
| آیا یک فراخوانی API شکست خورد یا چیزی غیرمنتظره برگرداند | **Network**، سپس یک درخواست را برای دیدن هدرها، وضعیت و زمان‌بندی آن انتخاب کنید |
| آیا اپلیکیشن خطایی ثبت کرد یا exception پرتاب کرد | **Console** |

4. تست یا اپلیکیشن را اصلاح کنید، سپس روی ▶ در ردیف تست کلیک کنید تا فقط همان تست دوباره اجرا شود. اجرای مجدد یک فرایند تست تازه را آغاز می‌کند، بنابراین کد ویرایش‌شدهٔ شما را اجرا می‌کند و نتایج را در همان پنجره نمایش می‌دهد.

برای توقف در نقطه‌ای از تست و امتحان دستی دستورات، از [`browser.debug()`](/docs/debugging#the-debug-command) استفاده کنید.

## اشکال‌زدایی تستی که به‌صورت محلی موفق است اما در CI شکست می‌خورد {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI صفحه‌نمایشی برای باز کردن داشبورد ندارد، بنابراین به‌جای آن یک trace ثبت کنید. فقط در CI به حالت trace بروید و فقط تست‌هایی را که شکست خورده‌اند نگه دارید:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
            : {}
        ]
    ]
}
```

در پایان هر worker، سرویس مسیر هر traceی را که نگه داشته است چاپ می‌کند:

```text
DevTools trace saved to /path/to/project/test-results/login_e2e-logs-in-chrome/trace.zip
```

traceها در پوشهٔ `test-results/` در کنار پیکربندی WebdriverIO شما نوشته می‌شوند، یا اگر `outputDir` را تنظیم کرده باشید، درون آن. یک تست موفق چیزی نمی‌نویسد، بنابراین یک اجرای موفق چیزی برای آپلود باقی نمی‌گذارد. پوشه را به‌عنوان یک build artifact آپلود کنید. در GitHub Actions:

```yaml title=".github/workflows/test.yml"
      - name: Run tests
        run: npx wdio run wdio.conf.ts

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

[پخش‌کنندهٔ trace](/docs/devtools/trace-player) همهٔ تست‌ها را همراه با نتیجه‌شان فهرست می‌کند و شکست‌ها را اول نشان می‌دهد. این پخش‌کننده همان زبانه‌های داشبورد را دارد، به‌علاوهٔ سفر در زمان DOM، زبانهٔ **A11y** برای کپی کردن یک selector کارآمد و یک filmstrip قابل پیمایش از اجرا. برای باز کردن یک trace بدون نصب هیچ چیز، پوشه را روی [trace.webdriver.io](https://trace.webdriver.io) رها کنید؛ فایل در زبانهٔ مرورگر شما خوانده می‌شود و به هیچ جایی آپلود نمی‌شود.

traceها به‌طور پیش‌فرض فیلدهای رمز عبور و هدرهای `Authorization`، `Cookie` و `Set-Cookie` را پنهان می‌کنند. پیش از اشتراک‌گذاری یک trace، گزینهٔ [`secrets`](/docs/devtools/dashboard#secret-redaction) را برای مقادیر دیگر، مانند توکن‌های API، اضافه کنید.

## اشکال‌زدایی یک تست ناپایدار (flaky) {#debug-a-flaky-test}

یک تست ناپایدار در یک اجرا شکست می‌خورد و در اجرای بعدی موفق می‌شود. به‌جای خواندن دو لاگ در کنار هم، دو اجرا را با هم مقایسه کنید.

روی سیستم خودتان، نشانگر را روی ردیف تست شکست‌خورده ببرید و روی آیکون حشره-و-پخش کنار ▶ کلیک کنید. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) اجرای شکست‌خورده را نگه می‌دارد، تست را دوباره اجرا می‌کند و زبانهٔ **Compare** را با هر دو اجرا که دستور به دستور هم‌تراز شده‌اند باز می‌کند. اولین دستوری که در آن تفاوت دارند، همراه با مقادیر مورد انتظار و دریافت‌شدهٔ assertion، برجسته می‌شود.

در CI، تست‌های شکست‌خورده را یک بار دوباره امتحان کنید و policy بخش قبل را تغییر دهید تا هر تستی را که به تلاش مجدد نیاز داشت نیز نگه دارد:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    mochaOpts: {
        retries: 1
    },
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
            : {}
        ]
    ]
}
```

هر تلاش پوشهٔ مخصوص خود را می‌نویسد، برای مثال `test-results/login_e2e-logs-in-chrome/trace.zip` برای تلاش اول و `test-results/login_e2e-logs-in-chrome-retry1/trace.zip` برای تلاش مجدد، بنابراین می‌توانید تلاش شکست‌خورده را کنار تلاشی که موفق شد باز کنید. تلاش‌های مجددی که با `specFileRetries` تنظیم می‌شوند در یک worker جدید اجرا می‌شوند و به‌عنوان تلاش مجدد ردیابی نمی‌شوند؛ از تلاش‌های مجدد خود فریم‌ورک (`mochaOpts.retries` یا `cucumberOpts.retry`) استفاده کنید. سایر policyها در بخش [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy) فهرست شده‌اند.

## سپردن یک شکست به یک agent کدنویسی {#hand-a-failure-to-a-coding-agent}

هر trace شامل `transcript.md` است، یک خلاصهٔ Markdown از دستورات تست همراه با selectorها، مقادیر و خطاهای آن‌ها. agent خود را به پوشهٔ تست شکست‌خورده هدایت کنید و از آن بخواهید ابتدا `transcript.md` را بخواند، یا روی **Copy** در زبانهٔ **Transcript** پخش‌کننده کلیک کنید تا transcript و خطاهای شکست را در یک چت جای‌گذاری کنید. `traceFormat: 'ndjson-directory'` را تنظیم کنید تا trace به‌صورت فایل‌های ساده نوشته شود که agent بتواند بدون خارج کردن از حالت فشرده بخواند. [AI Agents](/docs/ai-agents) بقیهٔ این راه‌اندازی را پوشش می‌دهد.

## عیب‌یابی {#troubleshooting}

**`test-results/` پس از اجرایی که شکست خورد خالی است.** بررسی کنید که job با `CI` تنظیم‌شده اجرا شود تا پیکربندی بالا حالت trace را انتخاب کند، و در خروجی به دنبال خط `DevTools trace saved to` بگردید. با `tracePolicy: 'retain-on-failure'`، تستی که شکست خورد و سپس در تلاش مجدد موفق شد، موفق محسوب می‌شود و نگه داشته نمی‌شود؛ برای نگه‌داشتن آن از `'retain-on-failure-and-retries'` استفاده کنید.

**زبانهٔ Network برای یک اپلیکیشن native خالی است.** یک اپلیکیشن native صفحه‌ای ندارد که درخواست‌ها از آن خوانده شوند، و Appium از WebDriver BiDi پشتیبانی نمی‌کند. ترافیک اپلیکیشن را با پلاگین appium-interceptor ثبت کنید که روی Android با Appium 3 کار می‌کند، همان‌طور که در [Native app network](/docs/devtools/mobile#native-app-network) توضیح داده شده است. برای نشست‌های Appium، همچنین `'wdio:enforceWebDriverClassic': true` را در بلوک capability تنظیم کنید.

## گام‌های بعدی {#next-steps}

- [Trace Mode](/docs/devtools/wdio/trace-mode): همهٔ گزینه‌های trace، از جمله granularity، retention، اسکرین‌شات‌ها و ویدیو.
- [Trace Player](/docs/devtools/trace-player): زبانه‌ها، میان‌برهای صفحه‌کلید و لینک‌های قابل اشتراک‌گذاری پخش‌کننده.
- [تست موبایل](/docs/devtools/mobile): اشکال‌زدایی تست‌های Appium روی Android و iOS.
- [یکپارچه‌سازی با Allure](/docs/devtools/allure): پیوست کردن traceها به یک گزارش Allure.
- [اشکال‌زدایی](/docs/debugging): `browser.debug()`، breakpointهای IDE و profiling.