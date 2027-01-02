---
id: wdio
title: WebDriverIO DevTools
description: "سرویس WebdriverIO DevTools را نصب و پیکربندی کنید تا تست‌ها را با بازپخش DOM، اسکرین‌شات‌ها، ثبت شبکه و کنسول و اسکرین‌کست‌ها دیباگ کنید."
---

یک سرویس WebdriverIO برای دیباگ تست‌های WebdriverIO: یک داشبورد زنده و فایل‌های trace قابل بازپخش همراه با اسکرین‌شات هر مرحله، به‌علاوه DOM، درخواست‌های شبکه و کنسول در مرورگرها، یا درخت عناصر در اپلیکیشن‌های بومی Appium. همچنین از هر نشست یک اسکرین‌کست ضبط می‌کند و امکان اجرای مجدد یک تست واحد از داشبورد را فراهم می‌کند.

## نصب {#installation}

```sh
npm install @wdio/devtools-service --save-dev
```

به Node.js نسخه 22.23.4+، 24.22.1+ یا 26.15.1+ و همچنین WebdriverIO v9 نیاز دارد.

## استفاده {#usage}

### Test Runner {#test-runner}

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

### Standalone {#standalone}

```ts
import { remote } from 'webdriverio'
import { setupForDevtools } from '@wdio/devtools-service'

const browser = await remote(setupForDevtools({
  capabilities: { browserName: 'chrome' }
}))
await browser.url('https://example.com')
await browser.deleteSession()
```

به یک نشست مرورگر با WebDriver BiDi (Chrome 114+، Firefox 130+) نیاز دارد که WebdriverIO آن را به‌طور خودکار فعال می‌کند. نشست‌های Appium ثبت صفحه‌ای را که به آن نیاز دارد نادیده می‌گیرند؛ در بلوک capability مربوط به Appium مقدار `'wdio:enforceWebDriverClassic': true` را تنظیم کنید (به [تست موبایل](/docs/devtools/mobile) مراجعه کنید).

## گزینه‌های سرویس {#service-options}

```ts
services: [['devtools', options]]
```

| گزینه | نوع | پیش‌فرض | توضیحات |
|---|---|---|---|
| `port` | `number` | `3000` (در صورت اشغال بودن، از یک پورت آزاد استفاده می‌شود) | پورتی که سرور رابط کاربری DevTools روی آن گوش می‌دهد |
| `hostname` | `string` | `'localhost'` | نام میزبانی که سرور رابط کاربری DevTools به آن متصل می‌شود |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600x1200 | Capabilityهایی که برای باز کردن پنجره رابط کاربری DevTools استفاده می‌شوند |
| `warmReruns` | `boolean` | `true` | اجراهای مجدد داشبورد را در یک نشست مرورگر که برای هر فایل spec باز نگه داشته می‌شود اجرا می‌کند ([به اجرای مجدد تعاملی تست مراجعه کنید](/docs/devtools/wdio/interactive-test-rerunning)) |
| `screencast` | `ScreencastOptions` | - | ضبط ویدیوی نشست ([به Screencast مراجعه کنید](/docs/devtools/wdio/screencast)) |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` رابط کاربری DevTools را باز می‌کند؛ `trace` آن را نادیده می‌گیرد و به‌جای آن یک artifact قابل حمل می‌نویسد؛ [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) فقط manifest مربوط به artifactها را برای ارسال به OpenTelemetry می‌نویسد ([به Trace Mode مراجعه کنید](/docs/devtools/wdio/trace-mode)) |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | ساختار artifact مربوط به trace — یک آرشیو واحد در برابر یک پوشه باز شده. فقط زمانی اعمال می‌شود که `mode: 'trace'` باشد |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | یک trace برای هر نشست / فایل spec / تست. `'test'` هر کدام را در `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip` می‌نویسد. فقط زمانی اعمال می‌شود که `mode: 'trace'` باشد ([به Trace Mode مراجعه کنید](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | تعیین می‌کند کدام traceها نگه داشته شوند. همراه با `traceGranularity: 'test'` استفاده می‌شود. فقط زمانی اعمال می‌شود که `mode: 'trace'` باشد |
| `filmstrip` | `boolean` | `true` | یک filmstrip اسکرین‌کست متراکم و پیوسته را *درون* trace ضبط می‌کند تا پخش روان و قابل پیمایش در player فراهم شود: فریم‌های متراکم در کنار فریم‌های هر action که هنگام export کم‌حجم و content-addressed می‌شوند. ضبط‌کننده اسکرین‌کست را اجرا می‌کند (CDP push در Chrome و polling در سایر مرورگرها). ضبط‌کننده polling زمانی که یک دستور یا یک ثبت مربوط به action درایور را در اختیار دارد، یک تیک را رد می‌کند (وقتی جدیدترین فریم به اندازه سه بازه قدیمی شود، به هر حال poll می‌کند، بنابراین طولانی‌ترین فاصله حدود سه بازه به‌علاوه یک اسکرین‌شات است؛ هرگز در حین کلیک، تایپ یا ثبت این کار را نمی‌کند)، و اسکرین‌شات هر ثبت مربوط به action را به‌عنوان یک فریم نگه می‌دارد تا pollهایش جلوی تست در صف قرار نگیرند. فقط زمانی اعمال می‌شود که `mode: 'trace'` باشد |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | stylesheetها و فونت‌هایی را که صفحات استفاده کرده‌اند ذخیره می‌کند تا player آن‌ها را به‌جای سایت از آرشیو بازپخش کند؛ `'none'` چیزی ذخیره نمی‌کند. تصاویر همیشه از سایت بازپخش می‌شوند. فقط زمانی اعمال می‌شود که `mode: 'trace'` باشد ([به Trace Mode مراجعه کنید](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | اسکرین‌شات هر تست که به‌صورت inline به Allure پیوست می‌شود (`image/png`). به `mode: 'trace'` + `traceGranularity: 'test'` نیاز دارد |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | ویدیوی اسکرین‌کست هر تست که طبق سیاست داده‌شده نگه داشته می‌شود و به‌صورت inline به Allure پیوست می‌شود (`video/webm`). به `mode: 'trace'` + `traceGranularity: 'test'` نیاز دارد |
| `emitArtifactsManifest` | `boolean` | `false` | فایل `devtools-artifacts-<sessionId>.json` را می‌نویسد — یک فهرست عمومی از تمام artifactهای تولیدشده به‌علاوه وضعیت هر تست، برای reporterها/CI. زمانی که `@wdio/allure-reporter` در پیکربندی باشد به‌طور خودکار فعال می‌شود و `otel` آن را اجباری می‌کند. در حالت live نادیده گرفته می‌شود؛ حالت telemetry همیشه آن را می‌نویسد |
| `captureAssertions` | `boolean` | `true` | assertionها را به‌عنوان ردیف‌های action در trace ثبت می‌کند — `node:assert` به‌علاوه matcherهای موفق/ناموفق `expect(...)`. برای غیرفعال کردن، `false` قرار دهید |
| `recordOrder` | `boolean` | `false` | ترتیبی را که هر صفحه پاسخ‌های `fetch`/XHR، تایمرها، فریم‌های انیمیشن و رویدادهای ورودی را دریافت کرده و جایگاه هر دستور در آن را ثبت می‌کند (یک فراخوانی اضافی صفحه برای هر دستور)، که همراه با یک تست حفظ‌شده و در فایل‌های trace نگه داشته می‌شود؛ سپس Replay network به همان ترتیب بازپخش می‌کند ([به ثبت ترتیب رویدادهای صفحه مراجعه کنید](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)) |
| `maskInputs` | `boolean` | `true` | مقدار فیلدهای رمز عبور را در صفحه بازپخش‌شده با `••••` جایگزین می‌کند، و آنچه در آن‌ها تایپ شده و مقادیر هدرهای `Authorization`، `Proxy-Authorization`، `Cookie` و `Set-Cookie` را از ردیف‌های دستور، شبکه، کنسول و trace، هم در حالت live و هم در حالت trace، حذف می‌کند. `false` هر دو را غیرفعال می‌کند ([به پنهان‌سازی رمز عبور](/docs/devtools/dashboard#password-masking) و [حذف اطلاعات محرمانه](/docs/devtools/dashboard#secret-redaction) مراجعه کنید) |
| `maskSelectors` | `string[]` | `[]` | متن و مقدار هر عنصری را که با این CSS selectorها مطابقت دارد، و هر آنچه درون آن است، نیز در صفحه بازپخش‌شده پنهان می‌کند |
| `secrets` | `Array<string \| { env: string }>` | `[]` | مقادیری که در هر آنچه داشبورد و trace دریافت می‌کنند با `••••` جایگزین می‌شوند، علاوه بر رمزهای عبور تایپ‌شده‌ای که `maskInputs` حذف می‌کند: ردیف‌های دستور، کنسول، شبکه، DOM، منابع. `{ env: 'NAME' }` مقدار را هنگام شروع از آن متغیر می‌خواند؛ مقداری کمتر از ۴ کاراکتر با یک هشدار نادیده گرفته می‌شود ([به حذف اطلاعات محرمانه مراجعه کنید](/docs/devtools/dashboard#secret-redaction)) |
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | حالت‌های trace و telemetry؛ در حالت live با یک هشدار نادیده گرفته می‌شود. manifestهای این اجرا را در پایان اجرا، از طریق peer اختیاری `@wdio/opentelemetry`، به OpenTelemetry ارسال می‌کند. `pushTimeoutMs` مدت زمانی است که اجرا منتظر ارسال می‌ماند (پیش‌فرض `30000`). به [OpenTelemetry](/docs/devtools/opentelemetry) مراجعه کنید. |

## درخت تست {#test-tree}

نوار کناری suiteها و تست‌های هر spec (سناریوها و stepهای هر feature در Cucumber) را در حین اجرا فهرست می‌کند، که در WebdriverIO 9 و 10 یکسان است.

- **تلاش‌های مجدد.** یک تست تکرارشده یک ردیف است. تلاش بعدی آن جایگزین تلاش ناموفق در همان جا می‌شود، و ردیف نتیجه تلاش نهایی را همراه با تعداد تلاش‌های مجدد نشان می‌دهد؛ برای سناریوی Cucumber که با `cucumberOpts.retry` تکرار شده، این تعداد روی سناریو نمایش داده می‌شود. تلاش ناموفق همچنان ثبت می‌شود، بنابراین مقادیر `tracePolicy` آگاه از تلاش مجدد آن را می‌بینند.
- **hookهای ناموفق Cucumber.** یک hook هیچ stepی را ناموفق نمی‌کند، بنابراین یک `BeforeAll` یا `AfterAll` ناموفق به‌صورت یک ردیف ناموفق از feature آن نمایش داده می‌شود (یک `AfterAll` زیر سناریوها)، و یک `Before` یا `After` ناموفق به‌صورت یک ردیف ناموفق از سناریوی آن، که خطای hook را در بر دارد. هر hook ناموفق ردیف مخصوص به خود را دارد و عنوان آن بر اساس جایگاهش در میان hookهای همان نوع روی همان feature یا سناریو است، چه آن‌ها موفق بوده باشند چه ناموفق: دومین hook از نوع `After` حتی زمانی که اولی موفق بوده، `After #2` است. وقتی یک سناریوی تکرارشده دوباره اجرا می‌شود، hookهای ناموفق تلاش قبلی همراه با بقیه آن تلاش از درخت حذف می‌شوند. hookهای Mocha و Jasmine به گزارش‌دهی خود framework واگذار می‌شوند.

## Snapshot زمان اجرا {#runtime-snapshot}

این سرویس یک دستور `browser.getSnapshot()` اضافه می‌کند که یک درخت دسترسی‌پذیری قابل خواندن توسط هوش مصنوعی از صفحه فعلی (`text`) به‌علاوه یک نگاشت `elements` از ارجاع‌های کوتاه (`e1`، `e2`، …) به selectorها برمی‌گرداند:

```ts
const { text, elements } = await browser.getSnapshot({ inViewportOnly: true })
```

این دستور صفحه زنده را مستقیماً و بدون سربار حالت trace می‌خواند. locatorهای آن همیشه از CSS / XPath قابل حمل استفاده می‌کنند، بنابراین یک locator متنی ممکن است با locator گویش WebdriverIO که تب A11y در trace player نشان می‌دهد متفاوت باشد.

## شروع به کار {#getting-started}

1. تست‌های WebdriverIO خود را اجرا کنید
2. رابط کاربری DevTools به‌طور خودکار در یک پنجره مرورگر خارجی باز می‌شود
3. تست‌ها بلافاصله با نمایش بلادرنگ شروع به اجرا می‌کنند
4. پیش‌نمایش زنده مرورگر، پیشرفت تست و اجرای دستورات را مشاهده کنید
5. پس از پایان اجرای اولیه، از دکمه‌های play برای اجرای مجدد تست‌ها یا suiteهای جداگانه استفاده کنید
6. هر زمان که خواستید، روی دکمه stop کلیک کنید تا تست‌های در حال اجرا متوقف شوند
7. actionها، metadata، لاگ‌های کنسول و کد منبع را در تب‌های workbench بررسی کنید

## ویژگی‌ها {#features}

ویژگی‌های WebDriverIO DevTools را با جزئیات بررسی کنید:

- **[اجرای مجدد تعاملی تست و نمایش بصری](/docs/devtools/wdio/interactive-test-rerunning)** - پیش‌نمایش بلادرنگ مرورگر همراه با اجرای مجدد تست
- **[حفظ و اجرای مجدد (مقایسه)](/docs/devtools/wdio/preserve-and-rerun)** - از یک تست ناموفق snapshot بگیرید، آن را دوباره اجرا کنید و تفاوت دو اجرا را در کنار هم مقایسه کنید
- **[پشتیبانی از چند Framework](/docs/devtools/wdio/multi-framework-support)** - با Mocha، Jasmine و Cucumber کار می‌کند
- **[لاگ‌های کنسول](/docs/devtools/wdio/console-logs)** - ثبت و بررسی خروجی کنسول مرورگر
- **[لاگ‌های شبکه](/docs/devtools/wdio/network-logs)** - نظارت بر فراخوانی‌های API و فعالیت شبکه
- **[Metadata](/docs/devtools/wdio/metadata)** - capabilityهای نشست، محیط و زمان‌بندی برای هر نشست مرورگر
- **[TestLens](/docs/devtools/wdio/testlens)** - پیمایش به کد منبع با ناوبری هوشمند کد
- **[اسکرین‌کست نشست](/docs/devtools/wdio/screencast)** - ضبط خودکار ویدیوی نشست‌های مرورگر
- **[Trace Mode](/docs/devtools/wdio/trace-mode)** - مسیر ثبت headless که یک artifact قابل حمل `trace.zip` تولید می‌کند (بدون پنجره رابط کاربری)؛ از فرمت‌های خروجی `zip` و `ndjson-directory`، دانه‌بندی به ازای نشست/spec/تست، سیاست‌های نگهداری آگاه از تلاش مجدد و یک `filmstrip` متراکم اختیاری پشتیبانی می‌کند که همگی در player رسمی `show-trace` قابل مشاهده هستند. `DEVTOOLS_CAPTURE_TIMING=1` گزارش می‌دهد که زمان ثبت صرف چه چیزی می‌شود؛ به [اندازه‌گیری هزینه ثبت](/docs/devtools/wdio/trace-mode#measuring-capture-cost) مراجعه کنید

## Trace Player {#trace-player}

یک trace ضبط‌شده با `mode: 'trace'` در player رسمی `show-trace` باز می‌شود (`npx show-trace path/to/trace.zip`) — سفر در زمان DOM، تب A11y و overlay عنصر برای انتخاب locator، تب Transcript همراه با Copy-for-LLM، تب‌های Errors / Console / Network / Source و یک timeline قابل پیمایش (filmstrip متراکم، تودرتویی Scenario → Step در Cucumber).

برای راهنمای کامل و سایر نمایشگرهای سازگار، به صفحه **[Trace Player](/docs/devtools/trace-player)** مراجعه کنید.

## گزارش‌دهی Allure {#allure-reporting}

با وجود `@wdio/allure-reporter` در پیکربندی، artifactهای حالت trace (فایل zip مربوط به trace، به‌علاوه اسکرین‌شات و ویدیوی هر تست در `traceGranularity: 'test'`) به‌طور خودکار به گزارش Allure پیوست می‌شوند و `emitArtifactsManifest` به‌طور خودکار فعال می‌شود.

برای جزئیات پیوست‌ها و گزینه‌های خاموش کردن stepهای reporter، به **[یکپارچه‌سازی با Allure](/docs/devtools/allure)** مراجعه کنید.

## OpenTelemetry {#opentelemetry}

`otel` را تنظیم کنید تا هر تلاش تست در پایان اجرا به‌صورت یک span به یک backend مربوط به OpenTelemetry ارسال شود. این قابلیت به نصب `@wdio/opentelemetry` (یک peer اختیاری) نیاز دارد و در حالت‌های trace و telemetry کار می‌کند.

```ts title="wdio.conf.ts"
services: [['devtools', {
    mode: 'trace',
    traceGranularity: 'test',
    otel: { artifactBaseUrl: 'https://bucket.example/traces/run-1', traceZips: true }
}]]
```

تنظیمات collector، لینک‌های بازپخش و CLI در صفحه [OpenTelemetry](/docs/devtools/opentelemetry) آمده‌اند.