---
id: nightwatch
title: DevTools برای Nightwatch
description: "افزودن رابط کاربری اشکال‌زدایی DevTools به مجموعه تست Nightwatch بدون تغییر در تست‌ها، و پیکربندی screencast، ضبط BiDi و حالت trace."
---

آداپتور Nightwatch برای [WebdriverIO DevTools](https://github.com/webdriverio/devtools) که تست‌های Nightwatch.js را بدون نیاز به تغییر، اشکال‌زدایی می‌کند. این آداپتور یک داشبورد زنده و فایل‌های trace قابل بازپخش فراهم می‌کند که برای هر گام اسکرین‌شات آن را ثبت می‌کنند. در مرورگرها DOM، درخواست‌های شبکه و کنسول نیز ثبت می‌شوند و در اپلیکیشن‌های بومی Appium درخت عناصر.

برای اینکه بفهمید چرا یک تست شکست می‌خورد، چه روی سیستم خودتان و چه فقط در CI، راهنمای [اشکال‌زدایی تست‌های Nightwatch](/docs/devtools/debug-nightwatch-tests) را دنبال کنید. این صفحه مرجع همه‌ی روش‌های راه‌اندازی و گزینه‌هاست.

## نصب {#installation}

```bash
npm install @wdio/nightwatch-devtools
```

به Node.js نسخه‌ی 22.23.4+، 24.22.1+ یا 26.15.1+ و Nightwatch نسخه‌ی 3 یا بالاتر نیاز دارد. برای Cucumber، بسته‌ی `@cucumber/cucumber` باید در پروژه‌ی شما نصب باشد. آداپتور از نسخه‌ی موجود در پروژه‌ی شما استفاده می‌کند و نسخه‌ی جداگانه‌ای همراه خود ندارد.

## راه‌اندازی {#setup}

### Nightwatch استاندارد (به سبک mocha) {#standard-nightwatch-mocha-style}

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // برای ضبط درخواست‌های شبکه الزامی است
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

تست‌های خود را مثل همیشه اجرا کنید. رابط کاربری DevTools به‌طور خودکار در یک پنجره‌ی جدید مرورگر باز می‌شود:

```bash
nightwatch
```

> نیازی به تغییر فایل‌های تست نیست.

در حالت live، اجرا پس از پایان تست‌ها باز می‌ماند تا بتوانید نتایج را بررسی کنید. برای پایان دادن به آن، پنجره‌ی DevTools را ببندید. همچنین می‌توانید با فشردن Ctrl+C از اجرا خارج شوید، در این صورت پنجره باز می‌ماند.

### Cucumber / BDD {#cucumber--bdd}

`cucumberHooksPath` را در کنار export اصلی import کنید و آن را به گزینه‌ی `require` در Cucumber بدهید. این کار hookهای سناریوی `Before` / `After` و hookهای گام `BeforeStep` / `AfterStep` را ثبت می‌کند. رفتار این hookها مشابه رفتار `beforeScenario` / `afterScenario` در سرویس WebdriverIO است. یک hook از نوع `After` که پیش از بستن مرورگر اجرا می‌شود، trace هر سناریو را تا زمانی که نشست مرورگر آن هنوز فعال است ذخیره می‌کند.

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default
const { cucumberHooksPath } = require('@wdio/nightwatch-devtools')

module.exports = {
  src_folders: ['features/step_definitions'],

  test_runner: {
    type: 'cucumber',
    options: {
      feature_path: 'features',
      require: [cucumberHooksPath] // <-- ثبت hookهای Cucumber مربوط به DevTools
    }
  },

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

## گزینه‌های پیکربندی {#configuration-options}

| گزینه | نوع | پیش‌فرض | توضیحات |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | پورت سرور بک‌اند DevTools. اگر این پورت در حال استفاده باشد، به‌طور خودکار یک واحد افزایش می‌یابد. |
| `hostname` | `string` | `'localhost'` | نام میزبانی که سرور بک‌اند به آن متصل می‌شود. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | ضبط ویدیوی `.webm` برای هر نشست، فقط در حالت live. در حالت trace از `filmstrip` / `video` استفاده کنید. بخش [Screencast](#screencast) را در ادامه ببینید. |
| `bidi` | `boolean` | `false` | فعال‌سازی اختیاری ضبط از طریق WebDriver BiDi برای کنسول مرورگر، استثناهای JS و شبکه. به `webSocketUrl: true` در capabilities و یک chromedriver با پشتیبانی از BiDi نیاز دارد. وقتی BiDi متصل باشد، مسیر ضبط شبکه از طریق perf-log کروم برای هر فرمان غیرفعال می‌شود تا درخواست‌ها تکراری نشوند. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` رابط کاربری DevTools را باز می‌کند. `trace` آن را باز نمی‌کند و به‌جای آن یک فایل قابل‌حمل می‌نویسد. [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) فقط manifest فایل‌های خروجی را می‌نویسد و traceای تولید نمی‌کند. [حالت Trace](/docs/devtools/wdio/trace-mode) را ببینید. |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | ساختار فایل trace. فقط وقتی `mode: 'trace'` باشد اعمال می‌شود. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | یک trace برای هر نشست / فایل spec / تست. مقدار `'test'` هر trace را در `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip` می‌نویسد. فقط وقتی `mode: 'trace'` باشد اعمال می‌شود. [حالت Trace](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) را ببینید. **هشدار:** در رابط BDD با `describe/it`، خروجی به یک برش واحد در سطح نشست تقلیل می‌یابد ([برش به‌ازای هر تست](#per-test-slicing--the-bdd-describeit-caveat) را ببینید). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | تعیین می‌کند کدام traceها نگه داشته شوند. همراه با `traceGranularity: 'test'` استفاده می‌شود. فقط وقتی `mode: 'trace'` باشد اعمال می‌شود و تنظیم آن خارج از حالت trace یک هشدار ثبت می‌کند. **هشدار:** در Nightwatch فقط `'retain-on-failure'` قابل اتکاست. سیاست‌های دیگرِ مبتنی بر تلاش مجدد به همین سیاست تنزل می‌یابند، زیرا `--retries` یک testcase را به‌صورت داخلی دوباره اجرا می‌کند و hookهای به‌ازای هر تست پلاگین را دوباره فراخوانی نمی‌کند. |
| `filmstrip` | `boolean` | `true` | یک filmstrip متراکم و پیوسته از screencast را در trace ضبط می‌کند تا پخش در trace player با قابلیت جابه‌جایی آزاد ممکن باشد، نه فقط یک فریم برای هر عمل. ضبط‌کننده‌ی screencast را برای نشست اجرا می‌کند (در Nightwatch در حالت polling). ضبط‌کننده‌ی polling وقتی یک فرمان یا ضبط مربوط به یک عمل در حال استفاده از درایور است، یک نوبت را رد می‌کند. اگر جدیدترین فریم سه بازه قدیمی شده باشد، در هر حال polling انجام می‌شود، بنابراین بیشترین فاصله حدود سه بازه به‌علاوه‌ی یک اسکرین‌شات است. این کار هرگز در حین کلیک، تایپ یا یک ضبط انجام نمی‌شود. اسکرین‌شات هر ضبط مربوط به عمل نیز به‌عنوان یک فریم نگه داشته می‌شود تا درخواست‌های polling جلوی اجرای تست صف نکشند. فقط وقتی `mode: 'trace'` باشد اعمال می‌شود. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | stylesheetها و فونت‌هایی را که صفحات استفاده کرده‌اند ذخیره می‌کند تا player آن‌ها را از آرشیو بازپخش کند، نه از خود سایت. مقدار `'none'` چیزی ذخیره نمی‌کند. تصاویر همیشه از سایت بازپخش می‌شوند. فقط وقتی `mode: 'trace'` باشد اعمال می‌شود. [حالت Trace](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) را ببینید. |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | اسکرین‌شات به‌ازای هر تست. فقط در حالت trace همراه با `traceGranularity: 'test'`. **فقط تولید می‌شود.** فایل PNG در پوشه‌ی خروجی trace نوشته می‌شود (و وقتی `emitArtifactsManifest: true` باشد در manifest نیز ثبت می‌شود)، اما به‌صورت درون‌خطی به Allure پیوست نمی‌شود (یادداشت زیر را ببینید). |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | برش ویدیویی به‌ازای هر تست که مطابق سیاست داده‌شده نگه داشته می‌شود (مثلاً `'retain-on-failure'`). فقط در حالت trace همراه با `traceGranularity: 'test'`. هر مقداری غیر از `off` خودش ضبط‌کننده‌ی screencast را راه‌اندازی می‌کند، بنابراین **نیازی** به `filmstrip` یا `screencast.enabled` نیست. **فقط تولید می‌شود.** فایل `.webm` در پوشه‌ی خروجی trace نوشته می‌شود (و وقتی `emitArtifactsManifest: true` باشد در manifest نیز ثبت می‌شود)، اما به‌صورت درون‌خطی به Allure پیوست نمی‌شود. |
| `emitArtifactsManifest` | `boolean` | `false` | manifest با نام `devtools-artifacts-<sessionId>.json` را کنار trace می‌نویسد. این manifest فهرست عمومی‌ای است که reporterها و CI برای یافتن فایل‌های تولیدشده از آن استفاده می‌کنند. **در Nightwatch اختیاری است.** Nightwatch هیچ سیگنال زنده‌ای از Allure برای تشخیص خودکار ندارد، بنابراین برخلاف WDIO/Selenium هرگز به‌طور خودکار فعال نمی‌شود. فقط وقتی `mode: 'trace'` باشد اعمال می‌شود. |
| `captureAssertions` | `boolean` | `true` | assertionها را به‌صورت ردیف‌های عمل در trace ثبت می‌کند. این شامل `node:assert` و همچنین `browser.assert`/`browser.verify` بومی، از جمله matcherهای منفی `.not.*`، می‌شود. برای غیرفعال‌کردن، مقدار `false` بدهید. |
| `recordOrder` | `boolean` | `false` | ترتیب دریافت پاسخ‌های `fetch`/XHR، تایمرها، فریم‌های انیمیشن و رویدادهای ورودی را در هر صفحه ثبت می‌کند، به‌همراه جایگاه هر فرمان در این ترتیب (با یک فراخوانی اضافه از صفحه برای هر فرمان). این اطلاعات همراه با تست حفظ‌شده و در فایل‌های trace نگه داشته می‌شود و سپس بازپخش شبکه به همین ترتیب انجام می‌شود. [ثبت ترتیب رویدادهای صفحه](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) را ببینید. |
| `maskInputs` | `boolean` | `true` | مقدار فیلدهای رمز عبور را در صفحه‌ی بازپخش‌شده با `••••` جایگزین می‌کند. همچنین متن تایپ‌شده در این فیلدها و مقدار هدرهای `Authorization`، `Proxy-Authorization`، `Cookie` و `Set-Cookie` را از ردیف‌های فرمان، شبکه، کنسول و trace حذف می‌کند، چه در حالت live و چه در حالت trace. مقدار `false` هر دو را غیرفعال می‌کند ([پوشاندن رمز عبور](/docs/devtools/dashboard#password-masking) و [حذف اطلاعات محرمانه](/docs/devtools/dashboard#secret-redaction) را ببینید). |
| `maskSelectors` | `string[]` | `[]` | متن و مقدار هر عنصری را که با این CSS selectorها تطبیق دارد، و هر چیزی که درون آن است، در صفحه‌ی بازپخش‌شده نیز می‌پوشاند. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | مقادیری که در همه‌ی داده‌های دریافتی داشبورد و trace با `••••` جایگزین می‌شوند، علاوه بر رمزهای تایپ‌شده‌ای که `maskInputs` حذف می‌کند. این شامل ردیف‌های فرمان، کنسول، شبکه، DOM و sourceها می‌شود. `{ env: 'NAME' }` مقدار را هنگام شروع از آن متغیر محیطی می‌خواند. مقداری که کمتر از ۴ کاراکتر باشد نادیده گرفته می‌شود و یک هشدار ثبت می‌شود ([حذف اطلاعات محرمانه](/docs/devtools/dashboard#secret-redaction) را ببینید). |

> **پیوست درون‌خطی به Allure برای Nightwatch پشتیبانی نمی‌شود.** reporter رسمی آن، یعنی `nightwatch-allure`، پس از اجرا کار می‌کند و هیچ API زنده‌ای برای پیوست ندارد. همچنین `attachment()` از `allure-js-commons` در اجرای Nightwatch هیچ کاری انجام نمی‌دهد. بنابراین فایل‌های `screenshot` / `video` در پوشه‌ی خروجی trace *تولید* می‌شوند (به‌صورت فایل، و وقتی `emitArtifactsManifest: true` باشد در manifest نیز ثبت می‌شوند)، اما به تست Allure پیوست نمی‌شوند. برش به‌ازای هر تست، و در نتیجه این فایل‌ها، فقط برای رابط‌های Cucumber و exports-object معنادار است. رابط BDD با `describe/it` به سطح نشست تقلیل می‌یابد، بنابراین شرط به‌ازای هر تست در آنجا عملاً کاری انجام نمی‌دهد.

```js
globals: nightwatchDevtools({
  port: 3000,
  hostname: 'localhost',
  screencast: { enabled: true },
  bidi: true
})
```

## Screencast {#screencast}

یک ویدیوی پیوسته‌ی `.webm` از نشست مرورگر ضبط کنید. هر نشست WebDriver ضبط جداگانه‌ی خود را دارد. فراخوانی `browser.end()` در میانه‌ی اجرا، یا بسته‌شدن مرورگر پس از هر سناریو در Cucumber، ویدیوی فعلی را نهایی می‌کند و ضبط جدیدی برای نشست بعدی آغاز می‌شود. آخرین ضبط در hook `after()` از Nightwatch نهایی می‌شود و همه‌ی ضبط‌ها را می‌توان از منوی کشویی زبانه‌ی Screencast انتخاب کرد.

**فقط در حالت polling.** Nightwatch برخلاف WebdriverIO (`browser.getPuppeteer()`) و Selenium (`driver.createCDPConnection`) راه پایداری برای دسترسی مستقیم به CDP فراهم نمی‌کند. به همین دلیل screencast فریم‌ها را با درخواست اسکرین‌شات WebDriver در بازه‌های زمانی ثابت ضبط می‌کند. این درخواست مستقیماً از طریق ارتباط HTTP با WebDriver ارسال می‌شود و از صف فرمان‌های Nightwatch عبور نمی‌کند، بنابراین هرگز پشت فرمان‌های تست شما منتظر نمی‌ماند. روی همه‌ی مرورگرهایی که Nightwatch پشتیبانی می‌کند کار می‌کند.

```js
globals: nightwatchDevtools({
  port: 3000,
  screencast: { enabled: true, pollIntervalMs: 200 }
})
```

| گزینه | نوع | پیش‌فرض | نکات |
|--------|------|---------|-------|
| `enabled` | `boolean` | `false` | کلید اصلی فعال‌سازی. |
| `pollIntervalMs` | `number` | `200` | بازه‌ی زمانی بین اسکرین‌شات‌ها (ms). مقدار کمتر ویدیوی روان‌تری تولید می‌کند، اما رفت‌وبرگشت‌های بیشتری با WebDriver دارد. ۲۰۰ ms تقریباً برابر با ۵ fps است. |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | قالب پیکسلی هر فریم که پیش از ترکیب نهایی `.webm` به encoder مربوط به ffmpeg داده می‌شود. در حالت polling، اسکرین‌شات‌های منبع همیشه با قالب PNG گرفته می‌شوند، بنابراین این گزینه خود ضبط را تغییر **نمی‌دهد** و فقط قالبی را که encoder برای هر فریم دریافت می‌کند تعیین می‌کند. |
| `maxBufferFrames` | `number` | `2000` | حداکثر تعداد فریم‌های نگه‌داشته‌شده در حافظه. پس از رسیدن به این حد، بافر در همان جا کم‌تراکم می‌شود و اولین و آخرین فریم‌ها حفظ می‌شوند. |
| `maxWidth` / `maxHeight` / `quality` | - | - | گزینه‌های مخصوص CDP که در حالت polling نادیده گرفته می‌شوند. فقط برای سازگاری ساختاری با آداپتورهای WDIO/Selenium فهرست شده‌اند. |

**پیش‌نیازها:** `fluent-ffmpeg` (که از قبل وابستگی زمان اجرای این بسته است) به‌علاوه‌ی فایل اجرایی `ffmpeg` در PATH. در macOS: `brew install ffmpeg`. در Linux: `apt install ffmpeg`. بدون ffmpeg، ضبط‌کننده همچنان اجرا می‌شود، اما مرحله‌ی encode یک هشدار ثبت می‌کند و فایل را نمی‌نویسد.

**خروجی:** فایل `nightwatch-video-<sessionId>.webm` در پوشه‌ی `test-results/` کنار فایل تستی که اجرا شده نوشته می‌شود. در غیر این صورت به پوشه‌ی `nightwatch.conf.*` و سپس به `process.cwd()` برمی‌گردد. پوشه‌های زیر `node_modules/` نادیده گرفته می‌شوند و اگر پوشه‌ی انتخاب‌شده قابل نوشتن نباشد، فایل به پوشه‌ی موقت سیستم‌عامل می‌رود. مسیر کامل در خط لاگ `📹 Screencast video: <path>` از Nightwatch نمایش داده می‌شود و ویدیو در زبانه‌ی Screencast داشبورد نیز پخش می‌شود.

برای مرجع کامل قابلیت screencast (پشتیبانی مرورگرها و مسیرهای خروجی در هر سه آداپتور)، [صفحه‌ی Screencast](/docs/devtools/wdio/screencast) را ببینید.

## ضبط BiDi (اختیاری) {#bidi-capture-opt-in}

ضبط WebDriver BiDi را برای پیام‌های کنسول مرورگر، استثناهای JS و درخواست‌های شبکه فعال کنید. این همان مسیری است که selenium-devtools استفاده می‌کند. هر دو آداپتور منطق اتصال یکسانی را در `@wdio/devtools-core` به اشتراک می‌گذارند.

```js
globals: nightwatchDevtools({
  port: 3000,
  bidi: true
})
```

همچنین باید `webSocketUrl: true` را در capabilities تنظیم کنید تا chromedriver واقعاً کانال BiDi را در دسترس قرار دهد:

```js
desiredCapabilities: {
  browserName: 'chrome',
  webSocketUrl: true,                           // ← فعال‌سازی BiDi
  'goog:chromeOptions': { /* ... */ }
}
```

وقتی BiDi متصل باشد، مسیر ضبط شبکه از طریق performance-log کروم برای هر فرمان غیرفعال می‌شود تا درخواست‌ها دو بار در داشبورد ظاهر نشوند. هر فراخوانی `fetch` / `XMLHttpRequest` صفحه فقط یک بار فهرست می‌شود. ردیف BiDi آن، علاوه بر زمان‌بندی و هدرهای درایور، بدنه‌های درخواست و پاسخی را هم دارد که patch خود صفحه خوانده است، چون BiDi این بدنه‌ها را گزارش نمی‌کند. در یک فراخوانی ریدایرکت‌شده، بدنه‌ی درخواست روی ردیفی قرار می‌گیرد که درخواست با آن ارسال شده و بدنه‌ی پاسخ روی ردیف صفحه‌ای که در نهایت به آن رسیده است. ردیف بارگذاری صفحه یا ارسال فرم نیز HTML پاسخ را دارد که از طریق یک data collector در WebDriver BiDi از مرورگر خوانده می‌شود.

اگر `webSocketUrl` تنظیم نشده باشد یا نسخه‌ی chromedriver از BiDi پشتیبانی نکند، اتصال یک هشدار ثبت می‌کند و مسیر جایگزین perf-log همچنان کار می‌کند. collector تزریق‌شده نیز همه‌ی درخواست‌ها را فهرست می‌کند و این کار را از دو منبع داخلی خود صفحه انجام می‌دهد. فراخوانی‌های `fetch` / `XMLHttpRequest` از طریق patch آن عبور می‌کنند و method، هدرها، status و بدنه را دارند. سایر بارگذاری‌ها از بافر Resource Timing صفحه با زمان‌بندی و اندازه‌شان می‌آیند. در Chrome، performance log سپس همان ردیف‌های Resource Timing را با هدرها و status تکمیل می‌کند. در Safari، یا در هر نشستی که Appium ارائه می‌دهد، این ردیف‌ها همان‌طور که صفحه دیده است باقی می‌مانند، یعنی بدون هدر و بدنه، و در Safari بدون status. [لاگ‌های شبکه](/docs/devtools/wdio/network-logs#without-webdriver-bidi) را ببینید.

**حتی بدون `bidi: true` هم `webSocketUrl: true` را تنظیم کنید.** با این تنظیم، آداپتور collector صفحه را در همان ابتدای بارگذاری سند در هر صفحه ثبت می‌کند، بنابراین time-travel در DOM در طول جابه‌جایی بین صفحات دقیق می‌ماند. بدون آن، آداپتور collector را پس از هر جابه‌جایی تزریق می‌کند و ممکن است لحظات اول صفحه‌ی جدید از دست برود.

## خواندن مستقیم از WebDriver و گریدهای راه دور {#direct-webdriver-reads-and-remote-grids}

برخی از خواندن‌هایی که پلاگین انجام می‌دهد، به‌جای عبور از صف فرمان‌های Nightwatch، مستقیماً از طریق ارتباط HTTP با WebDriver به درایور ارسال می‌شوند. این موارد عبارت‌اند از:

- بررسی‌ها و تخلیه‌های collector صفحه
- بررسی‌های snapshot و اسکرین‌شات‌های مربوط به هر عمل
- اسکرین‌شات‌های screencast
- در نشست‌های بدون BiDi، performance log کروم

دلیل این کار این است که اگر فرمانی در حین اجرای یک فرمان تست از طریق صف ارسال شود، بخشی از همان فرمان می‌شود و باعث می‌شود `await` آن پیش از پایان واقعی برگردد. به همین دلیل این خواندن‌ها هرگز وارد صف نمی‌شوند و هیچ فرمان تستی را زودتر از موعد قطع نمی‌کنند.

این خواندن‌ها از همان اتصالی استفاده می‌کنند که Nightwatch با آن پیکربندی شده است. اگر `webdriver.ssl` تنظیم شده باشد، یا تنظیم نشده باشد و پورت 443 باشد، از https استفاده می‌شود. احراز هویت basic نیز از `webdriver.username` و `webdriver.access_key` خوانده می‌شود. بنابراین یک گرید راه دور روی https یا پشت اعتبارنامه، هیچ پیکربندی اضافه‌ای برای پلاگین لازم ندارد.

## حالت Trace {#trace-mode}

مسیر ضبط بدون رابط کاربری است و هیچ پنجره‌ی DevTools باز نمی‌شود. در پایان نشست، آداپتور یک فایل قابل‌حمل `trace-<sessionId>.zip` (یا یک پوشه) را در پوشه‌ی `test-results/` (کنار پوشه‌ی تست یا پیکربندی شناسایی‌شده) می‌نویسد. ساختار این فایل همانند فایل trace در WebdriverIO است.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // اختیاری؛ پیش‌فرض 'zip'
})
```

### سطح جزئیات و Cucumber {#granularity-and-cucumber}

`traceGranularity` تعیین می‌کند که هر فایل چه محدوده‌ای را پوشش دهد: `'session'` (پیش‌فرض)، `'spec'` یا `'test'`.

Nightwatch پس از هر سناریوی Cucumber مرورگر را می‌بندد. trace با سطح `'session'` همه‌ی این موارد را در بر می‌گیرد: یک zip برای کل اجرا، که هر سناریو زیر feature مربوط به خود قرار گرفته است. سطح `'test'` برای هر سناریو یک zip در پوشه‌ی جداگانه می‌نویسد. این گزینه برای Cucumber توصیه می‌شود، چون فایل‌ها کوچک‌ترند و همین سطح مبنای نگهداری بر اساس `tracePolicy` است.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceGranularity: 'test'  // یک trace برای هر سناریوی Cucumber
})
```

در رابط BDD با `describe/it`، سطح `'test'` به یک برش واحد در سطح نشست تقلیل می‌یابد. دلیلش این است که Nightwatch هر `it()` را به‌صورت داخلی اجرا می‌کند و hook به‌ازای هر تست پلاگین را فقط یک بار برای هر ماژول فراخوانی می‌کند. با این حال درخت اعمال همچنان هر `it` را به‌عنوان یک گروه جداگانه نشان می‌دهد.

در حالت trace، اتصال پورت بک‌اند و پنجره‌ی رابط کاربری نادیده گرفته می‌شوند و `screencast.enabled` نیز نادیده گرفته می‌شود (وقتی هیچ چیز دیگری به ضبط‌کننده نیاز نداشته باشد، یک هشدار ثبت می‌شود). در عوض، حالت trace به‌طور پیش‌فرض `filmstrip` متراکم را ضبط می‌کند و فیلدهای تنظیم screencast (`pollIntervalMs`، `captureFormat`، `maxBufferFrames`) همچنان روی همان ضبط‌کننده اعمال می‌شوند. برای مرجع کامل این قابلیت (محتوای فایل‌ها، نمایشگر، تست موبایل، و زمان انتخاب `zip` در برابر `ndjson-directory`)، [صفحه‌ی حالت Trace](/docs/devtools/wdio/trace-mode) را ببینید.

با تنظیم `DEVTOOLS_CAPTURE_TIMING=1` در یک اجرای حالت trace، زمان هر ضبط مربوط به عمل اندازه‌گیری می‌شود. هنگام نوشتن trace، اجرا جدولی به تفکیک هر بررسی در stderr چاپ می‌کند و رکوردهای خام را به `capture-timing-<pid>.ndjson` در کنار trace اضافه می‌کند. این گزینه فقط اندازه‌گیری می‌کند و چیزی را تغییر نمی‌دهد. [اندازه‌گیری هزینه‌ی ضبط](/docs/devtools/wdio/trace-mode#measuring-capture-cost) را ببینید.

Nightwatch از همان مسیر پردازش trace استفاده می‌کند که آداپتورهای WebdriverIO و Selenium استفاده می‌کنند، بنابراین ساختار فایل خروجی، صرف‌نظر از آداپتور تولیدکننده، یکسان است. trace در Nightwatch ضبط کامل هر عمل را شامل می‌شود: یک اسکرین‌شات، snapshot درخت دسترس‌پذیری با تورفتگی بر اساس عمق، فهرست عناصر قابل تعامل و متن Markdown. در نتیجه در player با نام `show-trace` این امکانات در دسترس است:

- time-travel در DOM و snapshot
- زبانه‌های **A11y**، **Transcript** و **Errors** (شکست‌ها با امکان پرش به کد منبع)
- لایه‌ی انتخاب locator روی عناصر
- در Cucumber، تودرتویی **Feature → Scenario**

گام‌ها در داشبورد زنده ردیابی می‌شوند، اما هنوز به‌عنوان گروه‌های جداگانه در trace تودرتو نمی‌شوند. locatorهای کپی‌شده CSS ساده را ترجیح می‌دهند، چون Nightwatch به‌طور پیش‌فرض همین را می‌خواند. فقط وقتی هیچ CSS selector یکتایی وجود نداشته باشد، player یک XPath به شما می‌دهد که با توضیح `useXpath()` / `locateStrategy: 'xpath'` همراه است.

یک trace را با فایل اجرایی `show-trace` باز کنید. این فایل همراه با `@wdio/nightwatch-devtools` ارائه می‌شود و به وابستگی اضافه‌ای نیاز ندارد:

```sh
npx show-trace test-results/trace-<sessionId>.zip   # در پروژه‌ای که آداپتور را نصب کرده است
npx show-trace test-results/                        # پوشه‌ای از zipهای به‌ازای هر تست، فهرست‌شده بر اساس تست
pnpm show-trace test-results/trace-<sessionId>.zip  # از monorepo مربوط به devtools
```

برای راهنمای کامل و میان‌برهای صفحه‌کلید، صفحه‌ی [Trace Player](/docs/devtools/trace-player) را ببینید.

برای باز کردن یک trace بدون نصب هیچ چیز، یا برای اشتراک‌گذاری پیوند آن، از [player میزبانی‌شده](/docs/devtools/trace-player#hosted-player) در [trace.webdriver.io](https://trace.webdriver.io) استفاده کنید. این player فایل zip را در همان زبانه‌ی مرورگر شما پردازش می‌کند و چیزی را آپلود نمی‌کند. همچنین می‌تواند با `?trace=<url>` یک zip را از یک URL باز کند، و یک [پیوند](/docs/devtools/trace-player#links) می‌تواند عمل و زبانه‌ای را که باید باز شود مشخص کند.

### برش به‌ازای هر تست و هشدار رابط BDD با `describe/it` {#per-test-slicing--the-bdd-describeit-caveat}

گزینه‌های به‌ازای هر تست، یعنی `traceGranularity: 'test'` و گزینه‌های `tracePolicy`، `screenshot` و `video` که همراه آن استفاده می‌شوند، برای جدا کردن برش هر تست به یک hook به‌ازای هر تست نیاز دارند.

- رابط **exports-object (به سبک mocha)** و **Cucumber** (با hookهای به‌ازای هر سناریو) چنین hookی دارند، بنابراین برش واقعی به‌ازای هر تست دریافت می‌کنند.
- رابط **BDD با `describe/it`** استثناست. Nightwatch هر `it()` را به‌صورت داخلی اجرا می‌کند و hook به‌ازای هر تست پلاگین را فقط یک بار برای هر ماژول فراخوانی می‌کند. در نتیجه `traceGranularity: 'test'` به یک برش واحد **در سطح نشست** تقلیل می‌یابد که به اولین تست نسبت داده می‌شود.

manifest فایل‌ها همچنان همه‌ی testcaseها را با وضعیت درستشان فهرست می‌کند و فقط برش و انتساب فایل‌ها به‌ازای هر تست تقلیل می‌یابد. traceهای سطح نشست و سطح spec تحت تأثیر قرار نمی‌گیرند.

## مثال‌ها {#examples}

مثال‌های کاربردی در پوشه‌ی `examples/` در سطح بالای مخزن قرار دارند. ابتدا یک بار workspace را build کنید (`pnpm install && pnpm build`)، سپس از ریشه‌ی مخزن اجرا کنید:

| پوشه | اجراکننده | فرمان |
|-----------|--------|---------|
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) | Nightwatch BDD با `describe/it` (به‌طور پیش‌فرض در حالت trace؛ برای رابط کاربری `DEVTOOLS_MODE=live`) | `pnpm demo:nightwatch` (`pnpm demo:nightwatch:retry` گزینه‌ی `--retries 1` را اضافه می‌کند) |
| [`examples/nightwatch/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch/cucumber) | Nightwatch + Cucumber | `pnpm --filter @wdio/nightwatch-devtools example:cucumber` |
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) (`nightwatch.mobile.conf.cjs`) | Appium (اپلیکیشن Clock در Android؛ Settings در iOS با `DEVTOOLS_MOBILE_PLATFORM=ios`) | `pnpm demo:nightwatch:mobile` |

## موبایل (Appium) {#mobile-appium}

نشست‌های Appium در حالت live و trace ضبط می‌شوند. برای راه‌اندازی:

- Appium را زیر `selenium` با `use_appium: true`، `start_process: false` و `default_path_prefix: ''` تعریف کنید.
- برای یک اپلیکیشن بومی `browserName: null` را تنظیم کنید. در غیر این صورت Nightwatch مقدار Firefox را جایگزین می‌کند و آداپتور نشست را دارای یک صفحه‌ی وب در نظر می‌گیرد.
- `bidi` را خاموش نگه دارید، چون Appium از BiDi پشتیبانی نمی‌کند.

شبکه‌ی یک اپلیکیشن بومی زمانی ضبط می‌شود که `desiredCapabilities` مقدار `'appium:intercept': true` را تنظیم کند و Appium پلاگین appium-interceptor را اجرا کند. [شبکه‌ی اپلیکیشن بومی](/docs/devtools/mobile#native-app-network) را ببینید.

```js
// nightwatch.mobile.conf.cjs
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
        'appium:automationName': 'UiAutomator2'
      },
      globals: nightwatchDevtools({ mode: 'trace', bidi: false })
    }
  }
}
```

نشست‌های بومی فرمان‌ها، اسکرین‌شات‌ها و داده‌های عناصر را از درخت XML پلتفرم ضبط می‌کنند و DOM ندارند. در حالت trace، فهرست عناصر و درخت دسترس‌پذیری هر عمل از page source اپلیکیشن ساخته می‌شود که در کنار اسکرین‌شات آن خوانده می‌شود. در iOS بیشترین هزینه‌ی ضبط مربوط به همین خواندن است. webview یک اپلیکیشن هیبریدی طوری ضبط می‌شود که گویی همچنان بومی است.

برای امتحان، `pnpm demo:nightwatch:mobile` را از ریشه‌ی یک نسخه‌ی build‌شده از مخزن devtools اجرا کنید (مراحل راه‌اندازی در [اجرای یک مثال](/docs/devtools/mobile#running-an-example)). برای مرجع کامل موبایل، [صفحه‌ی تست موبایل](/docs/devtools/mobile) را ببینید.

## قابلیت‌ها {#features}

آداپتور Nightwatch همان تجربه‌ی رابط کاربری DevTools را ارائه می‌دهد که WebdriverIO ارائه می‌دهد. همه‌ی قابلیت‌های زیر با راه‌اندازی پایه‌ی `globals: nightwatchDevtools({ port: 3000 })` به‌طور خودکار ضبط می‌شوند و هیچ پیکربندی جداگانه‌ای برای هر قابلیت لازم نیست. تنها استثنا لاگ‌های شبکه است که علاوه بر این به `'goog:loggingPrefs': { performance: 'ALL' }` نیاز دارد (در بخش [راه‌اندازی](#setup) نشان داده شده است). پیوندها به مرجع کامل هر قابلیت می‌روند.

- **[اجرای مجدد تعاملی تست‌ها و نمایش بصری](/docs/devtools/wdio/interactive-test-rerunning)** - پیش‌نمایش زنده‌ی مرورگر، اسکرین‌شات برای هر فرمان، و اجرای مجدد تست/مجموعه با یک کلیک
- **[حفظ و اجرای مجدد (مقایسه)](/docs/devtools/wdio/preserve-and-rerun)** - از یک تست ناموفق snapshot بگیرید، آن را دوباره اجرا کنید و دو اجرا را کنار هم مقایسه کنید. اجرای مجدد در Nightwatch پیکربندی شما را با تنظیم `DEVTOOLS_RERUN_LABEL` دوباره راه‌اندازی می‌کند و فقط همان تست را اجرا می‌کند. این کار به یک فایل `nightwatch.conf.*` قابل شناسایی نیاز دارد. بدون آن، پلاگین هشدار می‌دهد و اجرای مجدد در دسترس نیست
- **[پشتیبانی از چند فریم‌ورک](/docs/devtools/wdio/multi-framework-support)** - اجراکننده‌های استاندارد (به سبک mocha) و Cucumber/BDD
- **[لاگ‌های کنسول](/docs/devtools/wdio/console-logs)** - ضبط و بررسی خروجی کنسول مرورگر (به‌صورت بلادرنگ با `bidi: true`)
- **[لاگ‌های شبکه](/docs/devtools/wdio/network-logs)** - پایش فراخوانی‌های API و فعالیت شبکه
- **[فراداده](/docs/devtools/wdio/metadata)** - capabilities نشست، محیط و زمان‌بندی برای هر نشست مرورگر
- **[TestLens](/docs/devtools/wdio/testlens)** - پرش از هر فرمان به خطی از کد منبع که آن را اجرا کرده است
- **[Screencast نشست](/docs/devtools/wdio/screencast)** - ضبط پیوسته‌ی `.webm` از نشست مرورگر
- **[حالت Trace](/docs/devtools/wdio/trace-mode)** - ضبط بدون رابط کاربری که یک `trace.zip` قابل‌حمل تولید می‌کند (بدون پنجره‌ی رابط کاربری)

Screencast تنها قابلیتی است که گزینه‌های مخصوص به خود را دارد (فهرست کامل در بخش [Screencast](#screencast)):

```js
globals: nightwatchDevtools({ port: 3000, screencast: { enabled: true, pollIntervalMs: 200 } })
```

## محدودیت‌ها {#limitations}

Nightwatch به اندازه‌ی WebdriverIO hookهای عمیق در سطح فریم‌ورک فراهم نمی‌کند، بنابراین چند تفاوت با سرویس DevTools در WDIO وجود دارد:

| محدودیت | جزئیات |
|-----------|--------|
| نبود hookهای بومی برای فرمان‌ها | Nightwatch هیچ hook از نوع `beforeCommand` / `afterCommand` ندارد. به‌جای آن، فرمان‌ها از طریق یک wrapper پراکسی روی browser رهگیری می‌شوند. |
| زمینه‌ی محدود تست | `browser.currentTest` فراداده‌ی کمتری نسبت به زمینه‌ی اجراکننده‌ی WDIO ارائه می‌دهد. نام تست‌ها و مسیر فایل‌ها به روش‌های تشخیصی اضافی نیاز دارند. |
| تودرتویی مسطح suiteها | Nightwatch به‌طور بومی از بلوک‌های `describe` با چند سطح تودرتو پشتیبانی نمی‌کند. پلاگین حداکثر دو سطح را گزارش می‌کند. |
| دسترسی با تأخیر به نتایج | نتایج تست فقط در `afterEach` نهایی می‌شوند و در میانه‌ی تست در دسترس نیستند. |
| Screencast فقط در حالت polling | برخلاف WDIO (ارسال از طریق CDP با `browser.getPuppeteer()`) و Selenium (ارسال از طریق CDP با `driver.createCDPConnection`)، Nightwatch راه پایداری برای دسترسی به CDP ندارد. به همین دلیل فریم‌ها با polling روی endpoint اسکرین‌شات WebDriver ضبط می‌شوند. روی همه‌ی مرورگرهایی که Nightwatch پشتیبانی می‌کند کار می‌کند و هزینه‌ی کوچکی به‌ازای هر فریم، متناسب با بازه‌ی polling، دارد. |
| برش trace به‌ازای هر تست (BDD با `describe/it`) | رابط BDD hook به‌ازای هر تست پلاگین را یک بار برای هر ماژول فراخوانی می‌کند، بنابراین `traceGranularity: 'test'` به یک برش در سطح نشست تقلیل می‌یابد. رابط‌های exports-object (به سبک mocha) و Cucumber برش واقعی به‌ازای هر تست دریافت می‌کنند. [برش به‌ازای هر تست](#per-test-slicing--the-bdd-describeit-caveat) را ببینید. |
| نگهداری مبتنی بر تلاش مجدد | فقط `tracePolicy: 'retain-on-failure'` قابل اتکاست. سیاست‌های دیگرِ مبتنی بر تلاش مجدد به همین سیاست تنزل می‌یابند. |
| انتظار برای عناصر، polling را نشان نمی‌دهد | یک انتظار `waitForElement*` فقط یک ردیف است و چیزی زیر آن قرار نمی‌گیرد، چون Nightwatch از طریق ارتباط داخلی خودش برای یافتن عنصر polling می‌کند و پلاگین آن را نمی‌بیند. در مقابل، ردیف `waitUntil` فرمان‌هایی را که شرط آن صادر کرده است به‌صورت تودرتو نشان می‌دهد. [انتظارها](/docs/devtools/wdio/trace-mode#waits) را ببینید. |
| انتظاری که هرگز اجرا نشده، یک ردیف ناموفق است | Nightwatch همه‌ی فرمان‌ها را از ابتدا در صف قرار می‌دهد، بنابراین انتظاری که پشت یک `assert` ناموفق در صف باشد هرگز اجرا نمی‌شود. ردیف آن در پایان تست با وضعیت ناموفق و عبارت «did not run» بسته می‌شود، به‌جای اینکه موفق به نظر برسد. |
| فایل‌های trace که فقط تولید می‌شوند | فایل‌های `screenshot` / `video` به‌ازای هر تست در پوشه‌ی خروجی trace نوشته می‌شوند (و وقتی `emitArtifactsManifest: true` باشد در manifest نیز ثبت می‌شوند)، اما به‌صورت درون‌خطی به Allure پیوست نمی‌شوند، چون Nightwatch هیچ API زنده‌ای برای پیوست به Allure ندارد. |

در مجموع، همخوانی قابلیت‌ها با سرویس DevTools در WebdriverIO تقریباً **۸۰ تا ۹۰٪** است.