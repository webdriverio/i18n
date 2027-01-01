---
id: nightwatch
title: DevTools برای Nightwatch
description: "رابط اشکال‌زدایی DevTools را بدون تغییر تست‌ها به مجموعه تست Nightwatch اضافه کنید و ضبط صفحه، ثبت BiDi و حالت trace را پیکربندی کنید."
---

آداپتور Nightwatch برای [WebdriverIO DevTools](https://github.com/webdriverio/devtools) برای اشکال‌زدایی تست‌های Nightwatch.js بدون نیاز به تغییر آن‌ها. این آداپتور یک داشبورد زنده و فایل‌های trace قابل بازپخش فراهم می‌کند. هر فایل trace شامل اسکرین‌شات هر مرحله است، به‌علاوه‌ی DOM، درخواست‌های شبکه و کنسول در مرورگرها، یا درخت عناصر در اپلیکیشن‌های نیتیو Appium.

برای یافتن علت شکست یک تست، چه روی سیستم خودتان و چه فقط در CI، راهنمای [اشکال‌زدایی تست‌های Nightwatch](/docs/devtools/debug-nightwatch-tests) را دنبال کنید. این صفحه مرجع تمام روش‌های راه‌اندازی و گزینه‌هاست.

## نصب

```bash
npm install @wdio/nightwatch-devtools
```

به Node.js نسخه‌ی 22.23.4+، 24.22.1+ یا 26.12.1+ و Nightwatch نسخه‌ی 3 یا بالاتر نیاز دارد. برای Cucumber، بسته‌ی `@cucumber/cucumber` باید در پروژه‌ی شما نصب باشد. آداپتور از نسخه‌ی موجود در پروژه‌ی شما استفاده می‌کند و نسخه‌ی جداگانه‌ای همراه خود ندارد.

## راه‌اندازی {#setup}

### Nightwatch استاندارد (سبک mocha)

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // برای ثبت درخواست‌های شبکه لازم است
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

تست‌های خود را مانند همیشه اجرا کنید. رابط DevTools به‌طور خودکار در یک پنجره‌ی جدید مرورگر باز می‌شود:

```bash
nightwatch
```

> نیازی به هیچ تغییری در فایل‌های تست شما نیست.

در حالت live، اجرا پس از پایان تست‌ها باز می‌ماند تا بتوانید نتایج را بررسی کنید. برای پایان دادن به آن، پنجره‌ی DevTools را ببندید. همچنین می‌توانید Ctrl+C را بزنید تا اجرا خاتمه یابد و پنجره باز بماند.

### Cucumber / BDD

`cucumberHooksPath` را همراه با export اصلی import کنید و آن را به گزینه‌ی `require` در Cucumber بدهید. این کار hookهای سناریوی `Before` / `After` و hookهای گام `BeforeStep` / `AfterStep` را ثبت می‌کند. رفتار این hookها مشابه `beforeScenario` / `afterScenario` در سرویس WebdriverIO است. یک hook از نوع `After` که پیش از بسته شدن مرورگر اجرا می‌شود، trace هر سناریو را تا زمانی که نشست مرورگر هنوز فعال است ذخیره می‌کند.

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

## گزینه‌های پیکربندی

| گزینه | نوع | پیش‌فرض | توضیحات |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | پورت سرور backend ابزار DevTools. اگر پورت در حال استفاده باشد، به‌طور خودکار یک واحد افزایش می‌یابد. |
| `hostname` | `string` | `'localhost'` | نام میزبانی که سرور backend به آن متصل می‌شود. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | ضبط ویدیوی `.webm` برای هر نشست، فقط در حالت live. در حالت trace از `filmstrip` / `video` استفاده کنید. بخش [ضبط صفحه](#screencast) را در ادامه ببینید. |
| `bidi` | `boolean` | `false` | فعال‌سازی اختیاری ثبت WebDriver BiDi برای کنسول مرورگر، استثناهای JS و شبکه. به `webSocketUrl: true` در capabilityها و یک chromedriver با پشتیبانی از BiDi نیاز دارد. وقتی BiDi متصل باشد، مسیر ثبت شبکه از طریق perf-log کروم برای هر فرمان غیرفعال می‌شود تا درخواست‌ها تکراری ثبت نشوند. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` رابط DevTools را باز می‌کند. `trace` رابط را باز نمی‌کند و به‌جای آن یک فایل قابل‌حمل می‌نویسد. [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) فقط manifest آرتیفکت‌ها را می‌نویسد و trace تولید نمی‌کند. [حالت Trace](/docs/devtools/wdio/trace-mode) را ببینید. |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | ساختار فایل trace. فقط وقتی `mode: 'trace'` باشد اعمال می‌شود. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | یک trace برای هر نشست / فایل spec / تست. با `'test'` هر trace در `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip` نوشته می‌شود. فقط وقتی `mode: 'trace'` باشد اعمال می‌شود. [حالت Trace](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) را ببینید. **هشدار:** در رابط BDD `describe/it` همه‌چیز در یک برش واحد در سطح نشست خلاصه می‌شود ([برش به‌ازای هر تست](#per-test-slicing--the-bdd-describeit-caveat) را ببینید). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | تعیین می‌کند کدام traceها نگه داشته شوند. همراه با `traceGranularity: 'test'` به کار می‌رود. فقط وقتی `mode: 'trace'` باشد اعمال می‌شود و تنظیم آن خارج از حالت trace یک هشدار ثبت می‌کند. **هشدار:** در Nightwatch فقط `'retain-on-failure'` قابل اعتماد است. سایر سیاست‌های وابسته به تلاش مجدد به همین گزینه تنزل می‌یابند، چون `--retries` یک testcase را به‌صورت داخلی دوباره اجرا می‌کند و hookهای مربوط به هر تست در plugin دوباره فراخوانی نمی‌شوند. |
| `filmstrip` | `boolean` | `true` | به‌جای فقط یک فریم برای هر action، یک فیلم‌استریپ پیوسته و پرتراکم از صفحه در trace ضبط می‌کند تا در پخش‌کننده‌ی trace بتوان روی آن جابه‌جا شد. این گزینه ضبط‌کننده‌ی صفحه را (در Nightwatch در حالت polling) برای نشست اجرا می‌کند. ضبط‌کننده‌ی polling وقتی یک فرمان یا ثبتِ مربوط به یک action درایور را در اختیار دارد، یک نوبت را رد می‌کند. اگر جدیدترین فریم به اندازه‌ی سه بازه قدیمی شده باشد، در هر صورت polling انجام می‌دهد، بنابراین طولانی‌ترین فاصله حدود سه بازه به‌اضافه‌ی یک اسکرین‌شات است. این کار هرگز در حین کلیک، تایپ یا یک ثبت انجام نمی‌شود. اسکرین‌شات هر ثبتِ مربوط به action هم به‌عنوان فریم نگه داشته می‌شود، بنابراین pollهای آن جلوی تست صف نمی‌کشند. فقط وقتی `mode: 'trace'` باشد اعمال می‌شود. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | stylesheetها و فونت‌هایی را که صفحات استفاده کرده‌اند ذخیره می‌کند تا پخش‌کننده آن‌ها را از آرشیو بازپخش کند و نه از سایت. `'none'` چیزی ذخیره نمی‌کند. تصاویر همیشه از سایت بازپخش می‌شوند. فقط وقتی `mode: 'trace'` باشد اعمال می‌شود. [حالت Trace](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) را ببینید. |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | اسکرین‌شات برای هر تست. فقط در حالت trace همراه با `traceGranularity: 'test'`. **فقط تولید می‌شود**: فایل PNG در پوشه‌ی خروجی trace نوشته می‌شود (و وقتی `emitArtifactsManifest: true` باشد، در manifest هم ثبت می‌شود)، اما به‌صورت درون‌خطی به Allure پیوست نمی‌شود (یادداشت زیر را ببینید). |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | برشی از ویدیو برای هر تست که طبق سیاست داده‌شده (مثلاً `'retain-on-failure'`) نگه داشته می‌شود. فقط در حالت trace همراه با `traceGranularity: 'test'`. هر مقداری غیر از `off` خودش ضبط‌کننده‌ی صفحه را راه‌اندازی می‌کند و **نیازی** به `filmstrip` یا `screencast.enabled` نیست. **فقط تولید می‌شود**: فایل `.webm` در پوشه‌ی خروجی trace نوشته می‌شود (و وقتی `emitArtifactsManifest: true` باشد، در manifest هم ثبت می‌شود)، اما به‌صورت درون‌خطی به Allure پیوست نمی‌شود. |
| `emitArtifactsManifest` | `boolean` | `false` | manifest با نام `devtools-artifacts-<sessionId>.json` را کنار trace می‌نویسد. این manifest فهرست عمومی‌ای است که reporterها و CI برای یافتن آرتیفکت‌های تولیدشده از آن استفاده می‌کنند. **در Nightwatch اختیاری است**: Nightwatch سیگنال زنده‌ای از Allure برای تشخیص خودکار ندارد، بنابراین برخلاف WDIO/Selenium هرگز به‌طور خودکار فعال نمی‌شود. فقط وقتی `mode: 'trace'` باشد اعمال می‌شود. |
| `captureAssertions` | `boolean` | `true` | assertionها را به‌صورت ردیف‌های action در trace ثبت می‌کند. این شامل `node:assert` و نیز `browser.assert`/`browser.verify` بومی، از جمله matcherهای منفیِ `.not.*`، است. برای غیرفعال کردن، آن را `false` قرار دهید. |
| `recordOrder` | `boolean` | `false` | ترتیبی را ثبت می‌کند که هر صفحه پاسخ‌های `fetch`/XHR، تایمرها، فریم‌های انیمیشن و رویدادهای ورودی را دریافت کرده است. همچنین جایگاه هر فرمان در این ترتیب را ثبت می‌کند (با یک فراخوانی اضافه روی صفحه برای هر فرمان). این اطلاعات همراه با تست حفظ‌شده و در فایل‌های trace نگه داشته می‌شود و بازپخش شبکه سپس با همین ترتیب انجام می‌شود. [ثبت ترتیب رویدادهای صفحه](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) را ببینید. |
| `maskInputs` | `boolean` | `true` | مقدار فیلدهای رمز عبور را در صفحه‌ی بازپخش‌شده با `••••` جایگزین می‌کند. همچنین آنچه در این فیلدها تایپ شده و مقادیر هدرهای `Authorization`، `Proxy-Authorization`، `Cookie` و `Set-Cookie` را از ردیف‌های فرمان، شبکه، کنسول و trace حذف می‌کند، چه در حالت live و چه در حالت trace. مقدار `false` هر دو را خاموش می‌کند ([پوشاندن رمز عبور](/docs/devtools/dashboard#password-masking) و [حذف اطلاعات محرمانه](/docs/devtools/dashboard#secret-redaction) را ببینید) |
| `maskSelectors` | `string[]` | `[]` | علاوه بر موارد بالا، متن و مقدار هر عنصری که با این CSS selectorها مطابقت دارد و هر چیزی درون آن را در صفحه‌ی بازپخش‌شده می‌پوشاند. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | مقادیری که در هر چیزی که داشبورد و trace دریافت می‌کنند با `••••` جایگزین می‌شوند: ردیف‌های فرمان، کنسول، شبکه، DOM و سورس‌ها. این علاوه بر رمزهای تایپ‌شده‌ای است که `maskInputs` حذف می‌کند. `{ env: 'NAME' }` مقدار را هنگام شروع از آن متغیر می‌خواند. مقدار کمتر از ۴ کاراکتر با یک هشدار نادیده گرفته می‌شود ([حذف اطلاعات محرمانه](/docs/devtools/dashboard#secret-redaction) را ببینید) |

> **پیوست درون‌خطی Allure برای Nightwatch پشتیبانی نمی‌شود.** reporter رسمی آن، یعنی `nightwatch-allure`، پس از اجرا کار می‌کند و API پیوست زنده ندارد. همچنین `attachment()` در `allure-js-commons` در اجرای Nightwatch هیچ کاری انجام نمی‌دهد. بنابراین آرتیفکت‌های `screenshot` / `video` در پوشه‌ی خروجی trace *تولید* می‌شوند (به‌صورت فایل، و وقتی `emitArtifactsManifest: true` باشد، همراه با manifest آرتیفکت‌ها)، اما به یک تست Allure پیوست نمی‌شوند. برش به‌ازای هر تست، و در نتیجه این آرتیفکت‌ها، فقط برای رابط‌های Cucumber و exports-object معنادار است. رابط BDD `describe/it` به سطح نشست خلاصه می‌شود، بنابراین شرطِ مربوط به هر تست در آن‌جا هیچ اثری ندارد.

```js
globals: nightwatchDevtools({
  port: 3000,
  hostname: 'localhost',
  screencast: { enabled: true },
  bidi: true
})
```

## ضبط صفحه {#screencast}

یک ویدیوی پیوسته‌ی `.webm` از نشست مرورگر ضبط کنید. هر نشست WebDriver ضبط مخصوص خودش را دارد. یک `browser.end()` در میانه‌ی اجرا، یا بسته شدن مرورگر پس از هر سناریو در Cucumber، ویدیوی فعلی را نهایی می‌کند و یک ویدیوی جدید برای نشست بعدی آغاز می‌کند. آخرین ضبط در hook `after()` در Nightwatch نهایی می‌شود و هر ضبط را می‌توان از فهرست کشویی زبانه‌ی Screencast انتخاب کرد.

**فقط حالت polling.** Nightwatch برخلاف WebdriverIO (`browser.getPuppeteer()`) و Selenium (`driver.createCDPConnection`) راه دسترسی پایداری به CDP فراهم نمی‌کند. به همین دلیل ضبط صفحه فریم‌ها را با درخواست اسکرین‌شات WebDriver در بازه‌های ثابت می‌گیرد. این درخواست مستقیماً از طریق انتقال HTTP در WebDriver ارسال می‌شود و از صف فرمان‌های Nightwatch عبور نمی‌کند، بنابراین هرگز پشت فرمان‌های تست شما منتظر نمی‌ماند. روی همه‌ی مرورگرهایی که Nightwatch پشتیبانی می‌کند کار می‌کند.

```js
globals: nightwatchDevtools({
  port: 3000,
  screencast: { enabled: true, pollIntervalMs: 200 }
})
```

| گزینه | نوع | پیش‌فرض | نکات |
|--------|------|---------|-------|
| `enabled` | `boolean` | `false` | کلید اصلی. |
| `pollIntervalMs` | `number` | `200` | فاصله‌ی زمانی اسکرین‌شات‌ها (میلی‌ثانیه). مقدار کمتر ویدیوی روان‌تری می‌دهد، اما رفت‌وبرگشت‌های WebDriver بیشتری دارد. ‏200 ms ≈ 5 fps. |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | فرمت پیکسلی هر فریم که پیش از ترکیب نهایی `.webm` به encoder در ffmpeg داده می‌شود. در حالت polling، اسکرین‌شات‌های منبع همیشه با فرمت PNG گرفته می‌شوند، بنابراین این گزینه فرمت ثبت را تغییر **نمی‌دهد** و فقط فرمتی را که encoder برای هر فریم دریافت می‌کند تعیین می‌کند. |
| `maxBufferFrames` | `number` | `2000` | سقف تعداد فریم‌های نگه‌داشته‌شده در حافظه. پس از رسیدن به این سقف، بافر در همان‌جا کم‌تراکم می‌شود و فریم‌های اول و آخر حفظ می‌شوند. |
| `maxWidth` / `maxHeight` / `quality` | - | - | گزینه‌های مخصوص CDP که در حالت polling نادیده گرفته می‌شوند. فقط برای سازگاری ساختاری با آداپتورهای WDIO/Selenium فهرست شده‌اند. |

**پیش‌نیازها:** `fluent-ffmpeg` (که از قبل وابستگی زمان اجرای بسته است) و فایل اجرایی `ffmpeg` در PATH. در macOS: `brew install ffmpeg`. در Linux: `apt install ffmpeg`. بدون ffmpeg، ضبط‌کننده همچنان اجرا می‌شود، اما مرحله‌ی encode یک هشدار ثبت می‌کند و فایل را نمی‌نویسد.

**خروجی:** فایل `nightwatch-video-<sessionId>.webm` در پوشه‌ی `test-results/` کنار فایل تستی که همین حالا اجرا شده نوشته می‌شود. اگر این ممکن نباشد، در پوشه‌ی `nightwatch.conf.*` و سپس در `process.cwd()` نوشته می‌شود. پوشه‌های زیر `node_modules/` نادیده گرفته می‌شوند. اگر پوشه‌ی انتخاب‌شده قابل نوشتن نباشد، فایل به پوشه‌ی موقت سیستم‌عامل می‌رود. مسیر کامل در خط لاگ `📹 Screencast video: <path>` در Nightwatch نمایش داده می‌شود و ویدیو به زبانه‌ی Screencast در داشبورد هم ارسال می‌شود.

برای مرجع کامل قابلیت ضبط صفحه، شامل پشتیبانی مرورگرها و مسیرهای خروجی در هر سه آداپتور، [صفحه‌ی Screencast](/docs/devtools/wdio/screencast) را ببینید.

## ثبت BiDi (اختیاری)

ثبت WebDriver BiDi را برای پیام‌های کنسول مرورگر، استثناهای JS و درخواست‌های شبکه فعال کنید. این همان مسیری است که selenium-devtools استفاده می‌کند و هر دو آداپتور منطق اتصال یکسانی را در `@wdio/devtools-core` به اشتراک می‌گذارند.

```js
globals: nightwatchDevtools({
  port: 3000,
  bidi: true
})
```

همچنین باید `webSocketUrl: true` را در capabilityها قرار دهید تا chromedriver واقعاً کانال BiDi را در دسترس قرار دهد:

```js
desiredCapabilities: {
  browserName: 'chrome',
  webSocketUrl: true,                           // ← فعال‌سازی BiDi
  'goog:chromeOptions': { /* ... */ }
}
```

وقتی BiDi متصل باشد، مسیر ثبت شبکه از طریق performance-log کروم برای هر فرمان غیرفعال می‌شود تا درخواست‌ها دو بار در داشبورد ظاهر نشوند.

- **فراخوانی‌های `fetch` / `XMLHttpRequest`:** هر فراخوانی صفحه فقط یک بار فهرست می‌شود. ردیف BiDi آن زمان‌بندی و هدرهای درایور را دارد و بدنه‌های درخواست و پاسخ را هم نشان می‌دهد که patch خود صفحه خوانده است، چون BiDi این بدنه‌ها را گزارش نمی‌کند.
- **فراخوانی‌های redirectشده:** بدنه‌ی درخواست روی ردیفی قرار می‌گیرد که با آن ارسال شده و بدنه‌ی پاسخ روی ردیف صفحه‌ای که در نهایت به آن رسیده است.
- **بارگذاری صفحه و ارسال فرم:** ردیف آن HTML پاسخ را هم دارد که از طریق یک data collector در WebDriver BiDi از مرورگر خوانده می‌شود.

اگر `webSocketUrl` وجود نداشته باشد یا نسخه‌ی chromedriver از BiDi پشتیبانی نکند، اتصال یک هشدار ثبت می‌کند و مسیر جایگزین perf-log همچنان کار می‌کند.

collector تزریق‌شده هم همه‌ی درخواست‌ها را از دو منبع درون خود صفحه فهرست می‌کند:

- فراخوانی‌های `fetch` / `XMLHttpRequest` از patch آن عبور می‌کنند و متد، هدرها، وضعیت و بدنه را دارند.
- هر بارگذاری دیگر از بافر Resource Timing صفحه با زمان‌بندی و اندازه‌ی آن می‌آید.

در Chrome، performance log سپس همان ردیف‌های Resource Timing را با هدرها و وضعیت تکمیل می‌کند. در Safari یا هر نشستی که Appium ارائه می‌دهد، این ردیف‌ها همان‌طور که صفحه دیده باقی می‌مانند، یعنی بدون هدر یا بدنه، و در Safari بدون وضعیت. [لاگ‌های شبکه](/docs/devtools/wdio/network-logs#without-webdriver-bidi) را ببینید.

**حتی بدون `bidi: true` هم `webSocketUrl: true` را تنظیم کنید.** با این تنظیم، آداپتور collector صفحه را در شروع سند روی هر صفحه ثبت می‌کند تا time-travel در DOM در طول جابه‌جایی بین صفحات دقیق بماند. بدون آن، آداپتور collector را پس از هر جابه‌جایی تزریق می‌کند که ممکن است لحظات نخست صفحه‌ی جدید را از دست بدهد.

## خواندن مستقیم از WebDriver و gridهای راه دور

برخی از خواندن‌هایی که plugin انجام می‌دهد مستقیماً از طریق انتقال HTTP در WebDriver به درایور می‌رود، نه از صف فرمان‌های Nightwatch:

- probeها و تخلیه‌های collector صفحه
- probeهای snapshot و اسکرین‌شات‌های مربوط به هر action
- اسکرین‌شات‌های ضبط صفحه
- performance log کروم، در نشستی که BiDi ندارد

اگر فرمانی در حین اجرای یک فرمان تست از طریق صف ارسال شود، جزئی از همان فرمان می‌شود و باعث می‌شود `await` آن پیش از پایان کار برگردد. به همین دلیل این خواندن‌ها هرگز وارد صف نمی‌شوند و هیچ فرمان تستی را نیمه‌کاره نمی‌گذارند.

این خواندن‌ها از همان اتصالی استفاده می‌کنند که Nightwatch با آن پیکربندی شده است:

- **HTTPS:** وقتی `webdriver.ssl` تنظیم شده باشد، یا تنظیم نشده باشد و پورت 443 باشد.
- **احراز هویت پایه:** با استفاده از `webdriver.username` و `webdriver.access_key`.

بنابراین یک grid راه دور روی HTTPS یا پشت اطلاعات احراز هویت، به هیچ پیکربندی اضافه‌ای برای plugin نیاز ندارد.

## حالت Trace

مسیر ثبت بدون رابط گرافیکی است و هیچ پنجره‌ی DevTools باز نمی‌شود. در پایان نشست، آداپتور یک فایل قابل‌حمل `trace-<sessionId>.zip` (یا یک پوشه) در پوشه‌ی `test-results/` می‌نویسد. این پوشه کنار پوشه‌ی تست یا پیکربندیِ تعیین‌شده قرار دارد. ساختار خروجی همانند آرتیفکت trace در WebdriverIO است.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // اختیاری؛ پیش‌فرض 'zip'
})
```

### سطح تفکیک و Cucumber

`traceGranularity` تعیین می‌کند که هر آرتیفکت چه چیزی را پوشش دهد: `'session'` (پیش‌فرض)، `'spec'` یا `'test'`.

Nightwatch پس از هر سناریوی Cucumber مرورگر را می‌بندد.

- **`'session'`:** کل اجرا را پوشش می‌دهد، یعنی یک zip برای کل اجرا که هر سناریو زیر feature مربوط به خودش قرار می‌گیرد.
- **`'test'`:** برای هر سناریو یک zip در پوشه‌ی جداگانه می‌نویسد. این گزینه برای Cucumber توصیه می‌شود، چون آرتیفکت‌ها کوچک‌ترند و نگه‌داری `tracePolicy` بر اساس همین سطح تفکیک کار می‌کند.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceGranularity: 'test'  // یک trace برای هر سناریوی Cucumber
})
```

در رابط BDD `describe/it`، گزینه‌ی `'test'` به یک برش واحد در سطح نشست خلاصه می‌شود. دلیلش این است که Nightwatch هر `it()` را به‌صورت داخلی اجرا می‌کند و hook مربوط به هر تست در plugin را فقط یک بار برای هر ماژول فراخوانی می‌کند. درخت actionها همچنان هر `it` را به‌عنوان یک گروه جداگانه نشان می‌دهد.

در حالت trace این موارد تغییر می‌کنند:

- اتصال پورت backend و پنجره‌ی رابط کاربری انجام نمی‌شوند.
- `screencast.enabled` نادیده گرفته می‌شود. اگر چیز دیگری به ضبط‌کننده نیاز نداشته باشد، یک هشدار ثبت می‌شود.
- به‌جای آن، `filmstrip` پرتراکم به‌طور پیش‌فرض ضبط می‌شود و فیلدهای تنظیم ضبط صفحه (`pollIntervalMs`، `captureFormat`، `maxBufferFrames`) همچنان روی همان ضبط‌کننده اعمال می‌شوند.

برای مرجع کامل این قابلیت، شامل محتوای آرتیفکت، نمایشگر، تست موبایل و زمان انتخاب `zip` یا `ndjson-directory`، [صفحه‌ی حالت Trace](/docs/devtools/wdio/trace-mode) را ببینید.

تنظیم `DEVTOOLS_CAPTURE_TIMING=1` در یک اجرا در حالت trace، زمان هر ثبت مربوط به action را اندازه می‌گیرد. هنگام نوشتن trace، اجرا یک جدول به‌تفکیک probe در stderr چاپ می‌کند و رکوردهای خام را به `capture-timing-<pid>.ndjson` کنار trace اضافه می‌کند. این گزینه فقط اندازه‌گیری می‌کند. [اندازه‌گیری هزینه‌ی ثبت](/docs/devtools/wdio/trace-mode#measuring-capture-cost) را ببینید.

Nightwatch از همان خط لوله‌ی trace استفاده می‌کند که آداپتورهای WebdriverIO و Selenium استفاده می‌کنند، بنابراین ساختار آرتیفکت صرف‌نظر از آداپتور تولیدکننده یکسان است.

یک trace در Nightwatch ثبت کامل هر action را در خود دارد:

- یک اسکرین‌شات
- snapshot درخت دسترس‌پذیری با تورفتگی بر اساس عمق
- فهرست عناصر قابل تعامل
- رونوشت Markdown

بنابراین در پخش‌کننده‌ی `show-trace` این امکانات را دارید:

- time-travel روی DOM و snapshot
- زبانه‌های **A11y**، **Transcript** و **Errors** (شکست‌ها با امکان پرش به سورس)
- لایه‌ی انتخاب locator روی عناصر
- ساختار تودرتوی **Feature → Scenario** (برای Cucumber)

گام‌ها در داشبورد زنده ردیابی می‌شوند، اما هنوز به‌صورت گروه‌های جداگانه در trace تودرتو نمی‌شوند. locatorهای کپی‌شده CSS ساده را ترجیح می‌دهند که Nightwatch به‌طور پیش‌فرض می‌خواند. فقط وقتی هیچ CSS selector یکتایی وجود نداشته باشد، پخش‌کننده XPath به شما می‌دهد، همراه با توضیح `useXpath()` / `locateStrategy: 'xpath'`.

یک trace را با فایل اجرایی `show-trace` باز کنید که همراه `@wdio/nightwatch-devtools` ارائه می‌شود و به وابستگی اضافه‌ای نیاز ندارد:

```sh
npx show-trace test-results/trace-<sessionId>.zip   # در پروژه‌ای که آداپتور را نصب کرده است
npx show-trace test-results/                        # پوشه‌ای از zipهای هر تست، فهرست‌شده بر اساس تست
pnpm show-trace test-results/trace-<sessionId>.zip  # از monorepo مربوط به devtools
```

برای راهنمای کامل و میان‌برهای صفحه‌کلید، صفحه‌ی [پخش‌کننده‌ی Trace](/docs/devtools/trace-player) را ببینید.

برای باز کردن یک trace بدون نصب چیزی، یا برای اشتراک‌گذاری لینک آن، از [پخش‌کننده‌ی میزبانی‌شده](/docs/devtools/trace-player#hosted-player) در [trace.webdriver.io](https://trace.webdriver.io) استفاده کنید. این پخش‌کننده:

- zip را در همان زبانه‌ی مرورگر شما پردازش می‌کند و چیزی آپلود نمی‌کند.
- یک zip را با `?trace=<url>` از یک URL باز می‌کند.
- از طریق یک [لینک](/docs/devtools/trace-player#links) می‌تواند action و زبانه‌ای را که باید باز شود مشخص کند.

### برش به‌ازای هر تست و هشدار BDD `describe/it` {#per-test-slicing--the-bdd-describeit-caveat}

گزینه‌های مربوط به هر تست برای جدا کردن برش هر تست به یک hook در سطح تست نیاز دارند. این گزینه‌ها عبارت‌اند از `traceGranularity: 'test'` و گزینه‌های `tracePolicy`، `screenshot` و `video` که همراه آن به کار می‌روند.

- **exports-object (سبک mocha)** و **Cucumber** (hookهای هر سناریو) چنین hookی دارند، بنابراین برش واقعی به‌ازای هر تست دریافت می‌کنند.
- **BDD `describe/it`** استثناست: Nightwatch هر `it()` را به‌صورت داخلی اجرا می‌کند و hook مربوط به هر تست در plugin را فقط یک بار برای هر ماژول فراخوانی می‌کند. بنابراین `traceGranularity: 'test'` به یک برش واحد **در سطح نشست** خلاصه می‌شود که به اولین تست نسبت داده می‌شود.

manifest آرتیفکت‌ها همچنان هر testcase را با وضعیت درستش فهرست می‌کند و فقط کلیدگذاری برش/آرتیفکت به‌ازای هر تست خلاصه می‌شود. traceهای با سطح تفکیک session و spec تحت تأثیر قرار نمی‌گیرند.

## نمونه‌ها

نمونه‌های قابل اجرا در پوشه‌ی سطح بالای `examples/` در مخزن قرار دارند. یک بار workspace را build کنید (`pnpm install && pnpm build`)، سپس از ریشه‌ی مخزن اجرا کنید:

| پوشه | اجراکننده | فرمان |
|-----------|--------|---------|
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) | Nightwatch BDD `describe/it` (به‌طور پیش‌فرض در حالت trace؛ برای رابط کاربری `DEVTOOLS_MODE=live`) | `pnpm demo:nightwatch` (`pnpm demo:nightwatch:retry` گزینه‌ی `--retries 1` را اضافه می‌کند) |
| [`examples/nightwatch/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch/cucumber) | Nightwatch + Cucumber | `pnpm --filter @wdio/nightwatch-devtools example:cucumber` |
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) (`nightwatch.mobile.conf.cjs`) | Appium (اپلیکیشن Clock در Android؛ Settings در iOS با `DEVTOOLS_MOBILE_PLATFORM=ios`) | `pnpm demo:nightwatch:mobile` |

## موبایل (Appium)

نشست‌های Appium در حالت live و trace ثبت می‌شوند. برای پیکربندی:

- Appium را زیر `selenium` با `use_appium: true`، `start_process: false` و `default_path_prefix: ''` تعریف کنید.
- برای اپلیکیشن نیتیو `browserName: null` را تنظیم کنید. در غیر این صورت Nightwatch مقدار Firefox را قرار می‌دهد و آداپتور نشست را دارای صفحه‌ی وب در نظر می‌گیرد.
- `bidi` را خاموش بگذارید، چون Appium از BiDi پشتیبانی نمی‌کند.
- شبکه‌ی اپلیکیشن نیتیو وقتی ثبت می‌شود که `desiredCapabilities` مقدار `'appium:intercept': true` را تنظیم کند و Appium پلاگین appium-interceptor را اجرا کند. [شبکه‌ی اپلیکیشن نیتیو](/docs/devtools/mobile#native-app-network) را ببینید.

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

نشست‌های نیتیو فرمان‌ها، اسکرین‌شات‌ها و داده‌های عناصر را از درخت XML پلتفرم ثبت می‌کنند و DOM ندارند. در حالت trace، فهرست عناصر و درخت دسترس‌پذیری هر action از page source اپلیکیشن ساخته می‌شود که کنار اسکرین‌شات آن خوانده می‌شود. در iOS، همین بخش بیشترین هزینه‌ی ثبت را دارد. webview یک اپلیکیشن هیبریدی طوری ثبت می‌شود که گویی همچنان نیتیو است.

آن را با `pnpm demo:nightwatch:mobile` امتحان کنید. این فرمان را از ریشه‌ی یک نسخه‌ی build‌شده از مخزن devtools اجرا کنید (مراحل راه‌اندازی در [اجرای یک نمونه](/docs/devtools/mobile#running-an-example)). برای مرجع کامل موبایل، [صفحه‌ی تست موبایل](/docs/devtools/mobile) را ببینید.

## قابلیت‌ها

آداپتور Nightwatch همان تجربه‌ی رابط DevTools را ارائه می‌دهد که WebdriverIO دارد. همه‌ی قابلیت‌های زیر با راه‌اندازی پایه‌ی `globals: nightwatchDevtools({ port: 3000 })` به‌طور خودکار ثبت می‌شوند و به پیکربندی جداگانه برای هر قابلیت نیازی نیست. تنها استثنا لاگ‌های شبکه است که به `'goog:loggingPrefs': { performance: 'ALL' }` هم نیاز دارد (در بخش [راه‌اندازی](#setup) نشان داده شده است). لینک‌ها به مرجع کامل هر قابلیت می‌روند.

- **[اجرای مجدد تعاملی تست‌ها و بصری‌سازی](/docs/devtools/wdio/interactive-test-rerunning)** - پیش‌نمایش زنده‌ی مرورگر، اسکرین‌شات برای هر فرمان و اجرای مجدد تست/مجموعه با یک کلیک
- **[حفظ و اجرای مجدد (مقایسه)](/docs/devtools/wdio/preserve-and-rerun)** - از یک تست ناموفق snapshot بگیرید، آن را دوباره اجرا کنید و دو اجرا را کنار هم مقایسه کنید. در Nightwatch، اجرای مجدد پیکربندی شما را با `DEVTOOLS_RERUN_LABEL` دوباره راه‌اندازی می‌کند و فقط همان تست را اجرا می‌کند. این کار به یک `nightwatch.conf.*` قابل شناسایی نیاز دارد. بدون آن، plugin هشدار می‌دهد و اجرای مجدد در دسترس نیست
- **[پشتیبانی از چند فریم‌ورک](/docs/devtools/wdio/multi-framework-support)** - اجراکننده‌های استاندارد (سبک mocha) و Cucumber/BDD
- **[لاگ‌های کنسول](/docs/devtools/wdio/console-logs)** - ثبت و بررسی خروجی کنسول مرورگر (به‌صورت بلادرنگ با `bidi: true`)
- **[لاگ‌های شبکه](/docs/devtools/wdio/network-logs)** - پایش فراخوانی‌های API و فعالیت شبکه
- **[فراداده](/docs/devtools/wdio/metadata)** - capabilityهای نشست، محیط و زمان‌بندی برای هر نشست مرورگر
- **[TestLens](/docs/devtools/wdio/testlens)** - پرش از هر فرمان به خطی از سورس که آن را اجرا کرده است
- **[ضبط صفحه‌ی نشست](/docs/devtools/wdio/screencast)** - ضبط پیوسته‌ی `.webm` از نشست مرورگر
- **[حالت Trace](/docs/devtools/wdio/trace-mode)** - ثبت بدون رابط گرافیکی که یک `trace.zip` قابل‌حمل تولید می‌کند (بدون پنجره‌ی رابط کاربری)

ضبط صفحه تنها قابلیتی است که گزینه‌های مخصوص خودش را دارد (فهرست کامل در بخش [ضبط صفحه](#screencast)):

```js
globals: nightwatchDevtools({ port: 3000, screencast: { enabled: true, pollIntervalMs: 200 } })
```

## محدودیت‌ها

Nightwatch به اندازه‌ی WebdriverIO hookهای عمیق در سطح فریم‌ورک فراهم نمی‌کند، بنابراین چند تفاوت با سرویس DevTools در WDIO وجود دارد:

| محدودیت | جزئیات |
|-----------|--------|
| نبود hookهای بومی برای فرمان‌ها | Nightwatch هیچ hook `beforeCommand` / `afterCommand` ندارد. به‌جای آن، فرمان‌ها از طریق یک wrapper پروکسی روی browser رهگیری می‌شوند. |
| زمینه‌ی محدود تست | `browser.currentTest` فراداده‌ی کمتری نسبت به زمینه‌ی اجراکننده‌ی WDIO فراهم می‌کند. نام تست‌ها و مسیر فایل‌ها به روش‌های تخمینی بیشتری نیاز دارند. |
| تودرتویی مسطح suiteها | Nightwatch به‌طور بومی از بلوک‌های `describe` چندسطحی پشتیبانی نمی‌کند. plugin حداکثر دو سطح گزارش می‌کند. |
| در دسترس بودن تأخیری نتایج | نتایج تست فقط در `afterEach` نهایی می‌شوند و در میانه‌ی تست در دسترس نیستند. |
| ضبط صفحه فقط در حالت polling | برخلاف WDIO (ارسال CDP از طریق `browser.getPuppeteer()`) و Selenium (ارسال CDP از طریق `driver.createCDPConnection`)، Nightwatch راه دسترسی پایداری به CDP ندارد. بنابراین فریم‌ها با polling روی endpoint اسکرین‌شات WebDriver ثبت می‌شوند. روی همه‌ی مرورگرهایی که Nightwatch پشتیبانی می‌کند کار می‌کند و هزینه‌ی کمی برای هر فریم دارد که متناسب با بازه‌ی polling است. |
| برش trace به‌ازای هر تست (BDD `describe/it`) | رابط BDD، hook مربوط به هر تست در plugin را یک بار برای هر ماژول فراخوانی می‌کند، بنابراین `traceGranularity: 'test'` به یک برش در سطح نشست خلاصه می‌شود. رابط‌های exports-object (سبک mocha) و Cucumber برش واقعی به‌ازای هر تست دریافت می‌کنند. [برش به‌ازای هر تست](#per-test-slicing--the-bdd-describeit-caveat) را ببینید. |
| نگه‌داری وابسته به تلاش مجدد | فقط `tracePolicy: 'retain-on-failure'` قابل اعتماد است و سایر سیاست‌های وابسته به تلاش مجدد به آن تنزل می‌یابند. |
| انتظار برای عناصر، pollها را نشان نمی‌دهد | یک انتظار `waitForElement*` یک ردیف است و چیزی زیر آن تودرتو نیست. Nightwatch از طریق انتقال مخصوص خودش برای عنصر polling انجام می‌دهد و plugin آن را نمی‌بیند. ردیف `waitUntil` فرمان‌هایی را که شرطش صادر کرده، به‌صورت تودرتو نشان می‌دهد. [انتظارها](/docs/devtools/wdio/trace-mode#waits) را ببینید. |
| انتظاری که هرگز اجرا نشده، یک ردیف ناموفق است | Nightwatch همه‌ی فرمان‌ها را از ابتدا در صف قرار می‌دهد، بنابراین انتظاری که پشت یک `assert` ناموفق در صف است هرگز اجرا نمی‌شود. ردیف آن در پایان تست به‌صورت ناموفق و با عنوان «did not run» بسته می‌شود و طوری رها نمی‌شود که انگار موفق بوده است. |
| آرتیفکت‌های trace فقط تولید می‌شوند | فایل‌های `screenshot` / `video` مربوط به هر تست در پوشه‌ی خروجی trace نوشته می‌شوند (و وقتی `emitArtifactsManifest: true` باشد، در manifest هم ثبت می‌شوند)، اما به‌صورت درون‌خطی به Allure پیوست نمی‌شوند. Nightwatch هیچ API پیوست زنده برای Allure ندارد. |

برابری کلی قابلیت‌ها با سرویس DevTools در WebdriverIO تقریباً **۸۰ تا ۹۰ درصد** است.