---
id: reference
title: مرجع پیکربندی
description: "همه گزینه‌های DevTools برای حالت زنده (live) و حالت ردیابی (trace) در آداپتورهای WebdriverIO، Selenium و Nightwatch را به همراه مقادیر پیش‌فرض آن‌ها مرور کنید."
---

همه گزینه‌های DevTools در یک نگاه، در هر سه آداپتور. گزینه‌های مشترک در همه آداپتورها **نام، نوع و مقدار پیش‌فرض** یکسانی دارند؛ هر جا رفتار یا در دسترس بودن متفاوت باشد، ذکر شده است و گزینه‌های مختص هر آداپتور جداگانه فهرست شده‌اند. آداپتور Python هیچ شیء گزینه‌ای نمی‌پذیرد؛ به زبانه‌های Python در صفحه [Selenium](/docs/devtools/selenium#configuration-options) مراجعه کنید. برای توضیح کامل هر گزینه ردیابی، بخش پیوند داده‌شده در صفحه [حالت ردیابی](/docs/devtools/wdio/trace-mode) را ببینید.

گزینه‌ها را به همان شکلی که هر آداپتور می‌پذیرد ارسال کنید:

- **WebdriverIO** — `services: [['devtools', { … }]]`
- **Selenium** — `DevTools.configure({ … })`
- **Nightwatch** — `globals: nightwatchDevtools({ … })`

## گزینه‌های حالت و حالت زنده {#mode--live-mode-options}

| گزینه | نوع / مقادیر | پیش‌فرض | توضیحات |
|---|---|---|---|
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `'live'` داشبورد رابط کاربری DevTools را باز می‌کند؛ `'trace'` آن را نادیده می‌گیرد و یک فایل خروجی قابل‌حمل می‌نویسد؛ `'telemetry'` فقط مانیفست فایل‌های خروجی را برای ارسال به OpenTelemetry می‌نویسد. این حالت‌ها با یکدیگر ناسازگارند. |
| `port` | `number` | `3000` (اگر اشغال باشد از یک پورت آزاد استفاده می‌شود) | پورتی که رابط کاربری / بک‌اند DevTools به آن متصل می‌شود. فقط حالت زنده. |
| `hostname` | `string` | `'localhost'` | نام میزبانی که سرور به آن متصل می‌شود. فقط حالت زنده. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | ویدیوی پیوسته نشست (`.webm`). فقط حالت زنده — برای حالت ردیابی از `video` استفاده کنید. شامل `maxBufferFrames` (پیش‌فرض `2000`) است، یعنی سقف فریم‌هایی که در حافظه نگه داشته می‌شوند. به [Screencast](/docs/devtools/wdio/screencast) مراجعه کنید. |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600×1200 | قابلیت‌هایی که برای باز کردن پنجره رابط کاربری DevTools استفاده می‌شوند. WebdriverIO، فقط حالت زنده. |
| `warmReruns` | `boolean` | `true` | اجراهای مجدد داشبورد را در یک نشست مرورگر که برای هر فایل spec باز نگه داشته می‌شود اجرا می‌کند. WebdriverIO، فقط حالت زنده: Mocha و Jasmine با یک capability روی اجراکننده محلی. به [اجرای مجدد تعاملی تست](/docs/devtools/wdio/interactive-test-rerunning) مراجعه کنید. |
| `recordOrder` | `boolean` | `false` | ترتیبی را که هر صفحه پاسخ‌های `fetch`/XHR، تایمرها، فریم‌های انیمیشن و رویدادهای ورودی را دریافت کرده و جایگاه هر فرمان تست در آن را (با یک فراخوانی اضافی صفحه برای هر فرمان) ثبت می‌کند و همراه با تست حفظ‌شده و در فایل‌های ردیابی نگه می‌دارد. سپس بازپخش شبکه با همان ترتیب انجام می‌شود. آداپتور Python آن را به صورت `record_order` می‌پذیرد. [ثبت ترتیب رویدادهای صفحه](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) |

## گزینه‌های پوشاندن (Masking) {#masking-options}

در حالت زنده و حالت ردیابی به یک شکل اعمال می‌شوند. برای اینکه چه مواردی پوشش داده می‌شوند و چه مواردی نه، به [پوشاندن رمز عبور](/docs/devtools/dashboard#password-masking) مراجعه کنید.

| گزینه | نوع / مقادیر | پیش‌فرض | توضیحات |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | مقدار فیلدهای رمز عبور را در صفحه بازپخش‌شده با `••••` جایگزین می‌کند و آنچه در آن‌ها تایپ شده و مقادیر سرآیندهای `Authorization`، `Proxy-Authorization`، `Cookie` و `Set-Cookie` را از ردیف‌های فرمان، شبکه، کنسول و ردیابی حذف می‌کند، در حالت زنده و ردیابی به یک شکل. `false` هر دو را غیرفعال می‌کند ([پوشاندن رمز عبور](/docs/devtools/dashboard#password-masking) و [حذف اطلاعات محرمانه](/docs/devtools/dashboard#secret-redaction) را ببینید) |
| `maskSelectors` | `string[]` | `[]` | علاوه بر این، متن، مقدار و ویژگی‌های حاوی متن هر عنصری که با این انتخابگرهای CSS مطابقت دارد و همه محتوای داخل آن را در صفحه بازپخش‌شده می‌پوشاند. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | مقادیری که در هر آنچه داشبورد و ردیابی دریافت می‌کنند با `••••` جایگزین می‌شوند، علاوه بر رمزهای تایپ‌شده‌ای که `maskInputs` حذف می‌کند: ردیف‌های فرمان، کنسول، شبکه، DOM، منابع. `{ env: 'NAME' }` مقدار را در هنگام شروع از آن متغیر می‌خواند؛ مقدار کمتر از ۴ کاراکتر با یک هشدار نادیده گرفته می‌شود ([حذف اطلاعات محرمانه](/docs/devtools/dashboard#secret-redaction) را ببینید) |

## گزینه‌های حالت ردیابی {#trace-mode-options}

فقط زمانی اعمال می‌شوند که `mode: 'trace'` باشد.

| گزینه | نوع / مقادیر | پیش‌فرض | جزئیات |
|---|---|---|---|
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | یک آرشیو واحد در برابر یک پوشه بازشده. [قالب خروجی](/docs/devtools/wdio/trace-mode#output-format--traceformat) |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | یک ردیابی برای هر نشست / فایل spec / تست. `'test'` برای اسکرین‌شات/ویدیوی هر تست و پیوست درون‌خطی Allure لازم است. [دانه‌بندی ردیابی](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | کدام ردیابی‌ها نگه داشته شوند. همراه با `traceGranularity: 'test'` استفاده می‌شود. [نگهداری](/docs/devtools/wdio/trace-mode#retention--tracepolicy) |
| `filmstrip` | `boolean` | `true` | screencast متراکم و پیوسته در ردیابی برای پیمایش روان؛ `false` برای هر اقدام یک فریم ثبت می‌کند. در هنگام خروجی‌گیری به فریم‌هایی با فاصله دست‌کم ۱۰۰ میلی‌ثانیه و حداکثر حدود ۶۰۰ فریم کاهش می‌یابد. بدون CDP، ضبط‌کننده به‌طور دوره‌ای اسکرین‌شات می‌گیرد و وقتی درایور مشغول است یک نوبت را رد می‌کند. [فیلم‌استریپ متراکم](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | شیوه‌نامه‌ها و فونت‌هایی را که صفحات استفاده کرده‌اند ذخیره می‌کند تا بازپخش آن‌ها را از سایت بارگیری نکند؛ تصاویر همیشه از سایت بارگیری می‌شوند. سقف آن ۱ مبی‌بایت برای هر منبع و ۸ مبی‌بایت برای هر آرشیو است. [شیوه‌نامه‌ها و فونت‌ها](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | اسکرین‌شات برای هر تست (نیازمند `traceGranularity: 'test'`). در WebdriverIO و Selenium به‌صورت درون‌خطی به Allure پیوست می‌شود؛ در Nightwatch فقط تولید می‌شود. [اسکرین‌شات و ویدیوی هر تست](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `video` | `'off' \| <tracePolicy value>` | `'off'` | بخش ویدیویی برای هر تست (نیازمند `traceGranularity: 'test'`؛ رمزگذاری به `ffmpeg` در `PATH` نیاز دارد). در WebdriverIO و Selenium به‌صورت درون‌خطی به Allure پیوست می‌شود؛ در Nightwatch فقط تولید می‌شود. [اسکرین‌شات و ویدیوی هر تست](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `emitArtifactsManifest` | `boolean` | `false` | فایل `devtools-artifacts-<sessionId>.json` را می‌نویسد. هنگام شناسایی یک گزارشگر Allure به‌طور خودکار فعال می‌شود (در Nightwatch باید دستی فعال شود). حالت telemetry همیشه آن را می‌نویسد؛ در WebdriverIO، `otel` آن را اجباری فعال می‌کند. [مانیفست فایل‌های خروجی](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest) |
| `captureAssertions` | `boolean` | `true` | `node:assert` (و matcherهای `expect` فریم‌ورک در صورت پشتیبانی) را به‌عنوان اقدامات ردیابی ثبت می‌کند. [Assertionها](/docs/devtools/wdio/trace-mode#assertions--captureassertions) |

## فقط WebdriverIO {#webdriverio-only}

| گزینه | نوع / مقادیر | پیش‌فرض | توضیحات |
|---|---|---|---|
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | حالت‌های ردیابی و telemetry؛ در حالت زنده با یک هشدار نادیده گرفته می‌شود. مانیفست فایل‌های خروجی را اجباری فعال می‌کند. مانیفست‌های اجرا را در پایان اجرا، از طریق وابستگی همتای اختیاری `@wdio/opentelemetry`، به OpenTelemetry ارسال می‌کند. `pushTimeoutMs` (پیش‌فرض `30000`) مدت انتظار را محدود می‌کند. [OpenTelemetry](/docs/devtools/opentelemetry) |

## فقط Selenium (JavaScript) {#selenium-only-javascript}

| گزینه | نوع / مقادیر | پیش‌فرض | توضیحات |
|---|---|---|---|
| `openUi` | `boolean` | `true` | پنجره داشبورد را به‌طور خودکار باز می‌کند. برای CI روی `false` تنظیم کنید. |
| `headless` | `boolean` | `false` | مرورگر تست را به‌صورت headless (`--headless=old`) اجرا می‌کند. پنجره داشبورد تحت تأثیر قرار نمی‌گیرد. |
| `rerunCommand` | `string` | خودکار | الگوی فرمان برای اجرای مجدد هر تست؛ `{{testName}}` جایگزین می‌شود. در صورت حذف، از argv اجراکننده استخراج می‌شود. |

## فقط Nightwatch {#nightwatch-only}

| گزینه | نوع / مقادیر | پیش‌فرض | توضیحات |
|---|---|---|---|
| `bidi` | `boolean` | `false` | فعال‌سازی ثبت WebDriver BiDi (کنسول + استثناهای JS + شبکه). نیازمند `webSocketUrl: true` در capabilities است. در WebdriverIO و Selenium، BiDi به‌طور خودکار متصل می‌شود. به [Nightwatch → ثبت BiDi](/docs/devtools/nightwatch#bidi-capture-opt-in) مراجعه کنید. |

## تفاوت‌های هر آداپتور {#per-adapter-differences}

برخی قابلیت‌های ردیابی در آداپتورهای خاصی محدودتر عمل می‌کنند — برای تصویر کامل به [ماتریس پشتیبانی بین فریم‌ورک‌ها](/docs/devtools/cross-framework) مراجعه کنید. موارد قابل‌توجه:

- **نگهداری مبتنی بر تلاش مجدد در Nightwatch** — فقط `retain-on-failure` قابل‌اعتماد است؛ سایر مقادیر `tracePolicy` به آن تنزل می‌یابند.
- **BDD `describe/it` در Nightwatch** — `traceGranularity: 'test'` به یک بخش واحد در محدوده نشست تبدیل می‌شود.
- **پیوست Allure در Nightwatch** — `screenshot`/`video` هر تست فقط تولید می‌شوند (فایل‌ها + مانیفست) و به‌صورت درون‌خطی پیوست نمی‌شوند.