---
id: wdio
title: WebDriverIO DevTools
description: "نصب و پیکربندی سرویس WebdriverIO DevTools برای دیباگ تست‌ها با بازپخش DOM، اسکرین‌شات‌ها، ضبط شبکه و کنسول و اسکرین‌کست‌ها."
---

یک سرویس WebdriverIO برای دیباگ تست‌های WebdriverIO: یک داشبورد زنده و فایل‌های trace قابل بازپخش همراه با اسکرین‌شات هر گام، به‌علاوه DOM، درخواست‌های شبکه و کنسول در مرورگرها، یا درخت المان‌ها در اپلیکیشن‌های بومی Appium. این سرویس همچنین از هر نشست یک اسکرین‌کست ضبط می‌کند و امکان اجرای مجدد یک تست واحد از داشبورد را فراهم می‌کند.

## نصب

```sh
npm install @wdio/devtools-service --save-dev
```

به Node.js نسخه 22.23.4+، 24.22.1+ یا 26.12.1+ و همچنین WebdriverIO v9 نیاز دارد.

## استفاده

### Test Runner

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

### Standalone

```ts
import { remote } from 'webdriverio'
import { setupForDevtools } from '@wdio/devtools-service'

const browser = await remote(setupForDevtools({
  capabilities: { browserName: 'chrome' }
}))
await browser.url('https://example.com')
await browser.deleteSession()
```

به یک نشست مرورگر با WebDriver BiDi (Chrome 114+، Firefox 130+) نیاز دارد که WebdriverIO به‌طور خودکار آن را فعال می‌کند. نشست‌های Appium ضبط صفحه‌ای را که به آن نیاز دارد نادیده می‌گیرند؛ مقدار `'wdio:enforceWebDriverClassic': true` را در بلوک capability مربوط به Appium تنظیم کنید (به [Mobile Testing](/docs/devtools/mobile) مراجعه کنید).

## گزینه‌های سرویس

```ts
services: [['devtools', options]]
```

| گزینه | نوع | پیش‌فرض | توضیحات |
|---|---|---|---|
| `port` | `number` | `3000` (در صورت اشغال بودن، از یک پورت آزاد استفاده می‌شود) | پورتی که سرور رابط کاربری DevTools روی آن گوش می‌دهد |
| `hostname` | `string` | `'localhost'` | نام میزبانی که سرور رابط کاربری DevTools به آن متصل می‌شود |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600x1200 | capabilityهایی که برای باز کردن پنجره رابط کاربری DevTools استفاده می‌شوند |
| `warmReruns` | `boolean` | `true` | اجرای مجدد تست‌ها از داشبورد را در یک نشست مرورگر که برای هر فایل spec باز نگه داشته می‌شود انجام می‌دهد ([به Interactive Test Rerunning مراجعه کنید](/docs/devtools/wdio/interactive-test-rerunning)) |
| `screencast` | `ScreencastOptions` | - | ضبط ویدیوی نشست ([به Screencast مراجعه کنید](/docs/devtools/wdio/screencast)) |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` رابط کاربری DevTools را باز می‌کند؛ `trace` آن را نادیده گرفته و به‌جای آن یک artifact قابل حمل می‌نویسد؛ [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) فقط manifest مربوط به artifactها را برای ارسال به OpenTelemetry می‌نویسد ([به Trace Mode مراجعه کنید](/docs/devtools/wdio/trace-mode)) |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | ساختار artifact مربوط به trace — یک آرشیو واحد در برابر یک دایرکتوری باز شده. فقط زمانی اعمال می‌شود که `mode: 'trace'` باشد |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | یک trace برای هر نشست / فایل spec / تست. `'test'` هرکدام را در `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip` می‌نویسد. فقط زمانی اعمال می‌شود که `mode: 'trace'` باشد ([به Trace Mode مراجعه کنید](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | اینکه کدام traceها نگه داشته شوند. همراه با `traceGranularity: 'test'` استفاده می‌شود. فقط زمانی اعمال می‌شود که `mode: 'trace'` باشد |
| `filmstrip` | `boolean` | `true` | یک filmstrip اسکرین‌کست متراکم و پیوسته را *درون* trace ضبط می‌کند تا پخش روان و قابل پیمایش در player فراهم شود: فریم‌های متراکم در کنار فریم‌های مربوط به هر action، که هنگام export کم‌تراکم شده و بر اساس محتوا آدرس‌دهی می‌شوند. ضبط‌کننده اسکرین‌کست را اجرا می‌کند (CDP push در Chrome، و polling در سایر موارد). ضبط‌کننده polling زمانی که یک دستور یا ضبط مربوط به یک action درایور را در اختیار دارد یک tick را رد می‌کند (زمانی که جدیدترین فریم سه بازه زمانی قدیمی شود، به هر حال polling انجام می‌دهد، بنابراین طولانی‌ترین فاصله حدود سه بازه به‌علاوه یک اسکرین‌شات است؛ و هرگز در حین کلیک، تایپ یا ضبط این کار را انجام نمی‌دهد)، و اسکرین‌شات هر ضبط مربوط به action را به‌عنوان یک فریم نگه می‌دارد، تا pollهای آن جلوی تست در صف قرار نگیرند. فقط زمانی اعمال می‌شود که `mode: 'trace'` باشد |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | stylesheetها و فونت‌هایی را که صفحات استفاده کرده‌اند ذخیره می‌کند، تا player آن‌ها را به‌جای سایت از آرشیو بازپخش کند؛ `'none'` چیزی ذخیره نمی‌کند. تصاویر همیشه از سایت بازپخش می‌شوند. فقط زمانی اعمال می‌شود که `mode: 'trace'` باشد ([به Trace Mode مراجعه کنید](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | اسکرین‌شات برای هر تست، که به‌صورت inline به Allure پیوست می‌شود (`image/png`). به `mode: 'trace'` + `traceGranularity: 'test'` نیاز دارد |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | ویدیوی اسکرین‌کست برای هر تست، که طبق policy داده‌شده نگه داشته شده و به‌صورت inline به Allure پیوست می‌شود (`video/webm`). به `mode: 'trace'` + `traceGranularity: 'test'` نیاز دارد |
| `emitArtifactsManifest` | `boolean` | `false` | فایل `devtools-artifacts-<sessionId>.json` را می‌نویسد — یک فهرست عمومی از همه artifactهای تولیدشده به‌علاوه وضعیت هر تست، برای reporterها/CI. زمانی که `@wdio/allure-reporter` در پیکربندی باشد به‌طور خودکار فعال می‌شود، و `otel` آن را اجباری فعال می‌کند. در حالت live نادیده گرفته می‌شود؛ حالت telemetry همیشه آن را می‌نویسد |
| `captureAssertions` | `boolean` | `true` | ضبط assertionها به‌عنوان ردیف‌های action در trace — `node:assert` به‌علاوه matcherهای موفق/ناموفق `expect(...)`. برای غیرفعال کردن، مقدار `false` را تنظیم کنید |
| `recordOrder` | `boolean` | `false` | ترتیبی را که هر صفحه پاسخ‌های `fetch`/XHR، تایمرها، فریم‌های انیمیشن و رویدادهای ورودی خود را دریافت کرده، و جایگاه هر دستور در آن را ضبط می‌کند (یک فراخوانی اضافی صفحه برای هر دستور)، که همراه با یک تست حفظ‌شده و در فایل‌های trace نگه داشته می‌شود؛ سپس Replay network به همان ترتیب بازپخش می‌کند ([به Recording the order of page events مراجعه کنید](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)) |
| `maskInputs` | `boolean` | `true` | مقدار فیلدهای رمز عبور را در صفحه بازپخش‌شده با `••••` جایگزین می‌کند، و آنچه در آن‌ها تایپ شده و مقادیر هدرهای `Authorization`، `Proxy-Authorization`، `Cookie` و `Set-Cookie` را از ردیف‌های دستور، شبکه، کنسول و trace حذف می‌کند، چه در حالت live و چه در حالت trace. `false` هر دو را غیرفعال می‌کند ([به Password masking](/docs/devtools/dashboard#password-masking) و [Secret redaction](/docs/devtools/dashboard#secret-redaction) مراجعه کنید) |
| `maskSelectors` | `string[]` | `[]` | همچنین متن و مقدار هر المانی را که با این CSS selectorها مطابقت دارد، و هر آنچه درون آن است، در صفحه بازپخش‌شده پنهان می‌کند |
| `secrets` | `Array<string \| { env: string }>` | `[]` | مقادیری که در هر آنچه داشبورد و trace دریافت می‌کنند با `••••` جایگزین می‌شوند، علاوه بر رمزهای عبور تایپ‌شده‌ای که `maskInputs` حذف می‌کند: ردیف‌های دستور، کنسول، شبکه، DOM، سورس‌ها. `{ env: 'NAME' }` مقدار را هنگام شروع از آن متغیر می‌خواند؛ مقدار کمتر از ۴ کاراکتر با یک هشدار نادیده گرفته می‌شود ([به Secret redaction مراجعه کنید](/docs/devtools/dashboard#secret-redaction)) |
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | حالت‌های trace و telemetry؛ در حالت live با یک هشدار نادیده گرفته می‌شود. manifestهای این اجرا را در پایان اجرا، از طریق peer اختیاری `@wdio/opentelemetry`، به OpenTelemetry ارسال می‌کند. `pushTimeoutMs` مدت زمانی است که اجرا برای ارسال منتظر می‌ماند (پیش‌فرض `30000`). به [OpenTelemetry](/docs/devtools/opentelemetry) مراجعه کنید. |

## درخت تست

نوار کناری suiteها و تست‌های هر spec (سناریوها و گام‌های هر feature در Cucumber) را در حین اجرا فهرست می‌کند، و این رفتار در WebdriverIO 9 و 10 یکسان است.

- **تلاش‌های مجدد.** یک تست که مجدداً اجرا شده یک ردیف است. تلاش بعدی آن جایگزین تلاش ناموفق در همان جا می‌شود، و ردیف نتیجه آخرین تلاش را به همراه تعداد تلاش‌های مجدد نشان می‌دهد؛ برای سناریوی Cucumber که با `cucumberOpts.retry` مجدداً اجرا شده، تعداد روی سناریو نمایش داده می‌شود. تلاش ناموفق همچنان ضبط می‌شود، بنابراین مقادیر `tracePolicy` که به تلاش‌های مجدد حساس هستند آن را می‌بینند.
- **hookهای ناموفق Cucumber.** یک hook هیچ گامی را ناموفق نمی‌کند، بنابراین یک `BeforeAll` یا `AfterAll` ناموفق به‌صورت یک ردیف ناموفق از feature خود نمایش داده می‌شود (یک `AfterAll` زیر سناریوها)، و یک `Before` یا `After` ناموفق به‌صورت یک ردیف ناموفق از سناریوی خود، که خطای hook را در بر دارد. هر hook ناموفق ردیف مخصوص به خود را دارد، که با جایگاه آن در میان hookهای همان نوع روی همان feature یا سناریو نام‌گذاری می‌شود، صرف‌نظر از اینکه آن‌ها موفق بوده‌اند یا ناموفق: دومین hook از نوع `After` حتی زمانی که اولی موفق بوده باشد `After #2` است. زمانی که یک سناریوی مجدداً اجراشده دوباره اجرا می‌شود، hookهای ناموفق تلاش قبلی همراه با بقیه آن تلاش از درخت خارج می‌شوند. hookهای Mocha و Jasmine به گزارش‌دهی خود فریم‌ورک واگذار می‌شوند.

## Snapshot زمان اجرا

این سرویس یک دستور `browser.getSnapshot()` اضافه می‌کند که یک درخت دسترس‌پذیری قابل خواندن برای هوش مصنوعی از صفحه فعلی (`text`) به‌علاوه یک نگاشت `elements` از ارجاع‌های کوتاه (`e1`، `e2`، …) به selectorها بازمی‌گرداند:

```ts
const { text, elements } = await browser.getSnapshot({ inViewportOnly: true })
```

این دستور صفحه زنده را مستقیماً و بدون سربار حالت trace می‌خواند. locatorهای آن همیشه از CSS / XPath قابل حمل استفاده می‌کنند، بنابراین یک locator متنی ممکن است با locator به گویش WebdriverIO که تب A11y در trace player نشان می‌دهد متفاوت باشد.

## شروع به کار

1. تست‌های WebdriverIO خود را اجرا کنید
2. رابط کاربری DevTools به‌طور خودکار در یک پنجره مرورگر خارجی باز می‌شود
3. تست‌ها بلافاصله با نمایش بلادرنگ شروع به اجرا می‌کنند
4. پیش‌نمایش زنده مرورگر، پیشرفت تست و اجرای دستورات را مشاهده کنید
5. پس از پایان اجرای اولیه، از دکمه‌های پخش برای اجرای مجدد تست‌ها یا suiteهای منفرد استفاده کنید
6. در هر زمان برای متوقف کردن تست‌های در حال اجرا روی دکمه توقف کلیک کنید
7. actionها، metadata، لاگ‌های کنسول و کد منبع را در تب‌های workbench بررسی کنید

## ویژگی‌ها

ویژگی‌های WebDriverIO DevTools را با جزئیات بررسی کنید:

- **[Interactive Test Rerunning & Visualization](/docs/devtools/wdio/interactive-test-rerunning)** - پیش‌نمایش‌های بلادرنگ مرورگر همراه با اجرای مجدد تست
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** - از یک تست ناموفق snapshot بگیرید، آن را مجدداً اجرا کنید و تفاوت دو اجرا را در کنار هم مقایسه کنید
- **[Multi-Framework Support](/docs/devtools/wdio/multi-framework-support)** - با Mocha، Jasmine و Cucumber کار می‌کند
- **[Console Logs](/docs/devtools/wdio/console-logs)** - ضبط و بررسی خروجی کنسول مرورگر
- **[Network Logs](/docs/devtools/wdio/network-logs)** - پایش فراخوانی‌های API و فعالیت شبکه
- **[Metadata](/docs/devtools/wdio/metadata)** - capabilityهای نشست، محیط و زمان‌بندی برای هر نشست مرورگر
- **[TestLens](/docs/devtools/wdio/testlens)** - پیمایش به کد منبع با ناوبری هوشمند کد
- **[Session Screencast](/docs/devtools/wdio/screencast)** - ضبط خودکار ویدیوی نشست‌های مرورگر
- **[Trace Mode](/docs/devtools/wdio/trace-mode)** - مسیر ضبط headless که یک artifact قابل حمل `trace.zip` تولید می‌کند (بدون پنجره رابط کاربری)؛ از فرمت‌های خروجی `zip` و `ndjson-directory`، دانه‌بندی برای هر نشست/spec/تست، policyهای نگهداری حساس به تلاش مجدد، و یک `filmstrip` متراکم اختیاری پشتیبانی می‌کند، که همگی در player رسمی `show-trace` قابل مشاهده هستند. `DEVTOOLS_CAPTURE_TIMING=1` گزارش می‌دهد که زمان ضبط صرف چه چیزی می‌شود؛ به [Measuring capture cost](/docs/devtools/wdio/trace-mode#measuring-capture-cost) مراجعه کنید

## Trace Player

یک trace ضبط‌شده با `mode: 'trace'` در player رسمی `show-trace` باز می‌شود (`npx show-trace path/to/trace.zip`) — سفر در زمان DOM، تب A11y و overlay المان با pick-locator، تب Transcript همراه با Copy-for-LLM، تب‌های Errors / Console / Network / Source، و یک timeline قابل پیمایش (filmstrip متراکم، تودرتویی Scenario → Step در Cucumber).

برای راهنمای کامل و سایر viewerهای سازگار به صفحه **[Trace Player](/docs/devtools/trace-player)** مراجعه کنید.

## گزارش‌دهی Allure

با وجود `@wdio/allure-reporter` در پیکربندی، artifactهای حالت trace (فایل zip مربوط به trace، به‌علاوه اسکرین‌شات و ویدیوی هر تست در `traceGranularity: 'test'`) به‌طور خودکار به گزارش Allure پیوست می‌شوند، و `emitArtifactsManifest` به‌طور خودکار فعال می‌شود.

برای جزئیات پیوست‌ها و گزینه‌های بی‌صدا کردن گام‌های reporter به **[Allure Integration](/docs/devtools/allure)** مراجعه کنید.

## OpenTelemetry

`otel` را تنظیم کنید تا هر تلاش تست در پایان اجرا به‌صورت یک span به یک backend مربوط به OpenTelemetry ارسال شود. این کار به نصب `@wdio/opentelemetry` (یک peer اختیاری) نیاز دارد و در حالت‌های trace و telemetry کار می‌کند.

```ts title="wdio.conf.ts"
services: [['devtools', {
    mode: 'trace',
    traceGranularity: 'test',
    otel: { artifactBaseUrl: 'https://bucket.example/traces/run-1', traceZips: true }
}]]
```

تنظیمات collector، لینک‌های بازپخش و CLI در صفحه [OpenTelemetry](/docs/devtools/opentelemetry) آمده‌اند.