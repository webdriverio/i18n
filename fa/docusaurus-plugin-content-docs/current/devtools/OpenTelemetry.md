---
id: opentelemetry
title: OpenTelemetry
description: "نتایج تست DevTools را به‌صورت span به یک بک‌اند OpenTelemetry ارسال کنید، همراه با لینک بازپخش به فایل zip تریس هر تلاش، با استفاده از @wdio/opentelemetry."
---

`@wdio/opentelemetry` نتایج تست را از طریق OTLP به یک بک‌اند OpenTelemetry ارسال می‌کند تا در کنار سایر داده‌های تله‌متری شما قرار بگیرند. هر تلاش تست به یک span تبدیل می‌شود. با فعال بودن zipهای تریس، هر اکشنِ تلاش نهایی به یک span فرزند تبدیل می‌شود. فایل‌های zip در bucket خودتان باقی می‌مانند و از طریق یک لینک بازپخش روی span، در [Trace Player](/docs/devtools/trace-player) باز می‌شوند.

این پکیج خروجی استاندارد OTLP/HTTP تولید می‌کند، بنابراین با هر بک‌اند OTLP کار می‌کند. استک نمونه از Grafana همراه با Tempo استفاده می‌کند.

## نصب {#install}

```sh
npm i -D @wdio/opentelemetry
```

`@wdio/opentelemetry` یک وابستگی همتای (peer) اختیاری برای `@wdio/devtools-service` با بازه‌ی `>=1.0.0 <2` است. گزینه‌ی `otel` به `@wdio/devtools-service` نسخه‌ی 11.5.0 یا بالاتر نیاز دارد. بدون `@wdio/opentelemetry`، تنظیم `otel` پیام `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry` را لاگ می‌کند و اجرا ادامه می‌یابد.

## WebdriverIO {#webdriverio}

گزینه‌ی سرویس `otel` را تنظیم کنید. این گزینه در `mode: 'trace'` و `mode: 'telemetry'` کار می‌کند.

```ts title="wdio.conf.ts"
process.env.DEVTOOLS_RUN_ID ??= `local-${Date.now()}`

export const config = {
    // ... your existing config ...
    services: [['devtools', {
        mode: 'trace',
        traceGranularity: 'test',
        otel: {
            artifactBaseUrl: `https://bucket.example/traces/${process.env.DEVTOOLS_RUN_ID}`,
            traceZips: true
        }
    }]]
}
```

| گزینه | نوع | پیش‌فرض | توضیحات |
|---|---|---|---|
| `artifactBaseUrl` | `string` | - | URL پایه‌ای که zipهای تریس از آن ارائه می‌شوند. [لینک‌های بازپخش](#replay-links) را ببینید. |
| `traceZips` | `boolean` | `false` | zip تریس هر تست را می‌خواند و اکشن‌های آن را به‌صورت span فرزند ارسال می‌کند. فقط zipهای هر تست (`traceGranularity: 'test'`) اکشنی برای خواندن دارند. |
| `pushTimeoutMs` | `number` | `30000` | مدت زمانی که اجرا منتظر ارسال می‌ماند. |

- ارسال در launcher مربوط به `wdio` و در پایان اجرا انجام می‌شود. متغیرهای `OTEL_*` را روی فرایندی که `wdio` را اجرا می‌کند تنظیم کنید، نه در یک worker.
- تنظیم `otel` تولید manifest آرتیفکت‌ها را اجباری می‌کند. با `emitArtifactsManifest: false`، سرویس هشدار `emitArtifactsManifest: false is ignored because otel is set` را می‌دهد و در هر صورت آن را می‌نویسد.
- وقتی ارسال تمام شد، اجرا یک خط چاپ می‌کند: `[devtools] pushed N test(s) from M manifest(s) across K run(s)`.
- ارسال ناموفق یا منقضی‌شده فقط یک هشدار لاگ می‌کند. کد خروج اجرا تغییر نمی‌کند.
- در `mode: 'live'` این گزینه با هشدار `otel is ignored in live mode; use trace or telemetry` نادیده گرفته می‌شود.

### حالت Telemetry {#telemetry-mode}

`mode: 'telemetry'` فقط manifest آرتیفکت‌ها را می‌نویسد و هیچ zipی تولید نمی‌کند. برای هر تلاش یک span ریشه دریافت می‌کنید، بدون span اکشن و بدون `devtools.failed_action`. زمانی از آن استفاده کنید که فقط به نتایج نیاز دارید. `traceZips` در این حالت اثری ندارد و سرویس هشدار `telemetry mode writes no zips, so otel.traceZips has no effect` را می‌دهد.

## پیکربندی collector {#configure-the-collector}

collector با متغیرهای استاندارد OpenTelemetry تنظیم می‌شود که از `process.env` خوانده می‌شوند:

| متغیر | معنی |
|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | URL پایه. spanها به مسیر `/v1/traces` زیر آن ارسال می‌شوند. |
| `OTEL_EXPORTER_OTLP_HEADERS` | هدرهای احراز هویت، مانند یک توکن. آن را در secretهای CI نگه دارید. |
| `OTEL_SERVICE_NAME` | نام سرویس. پیش‌فرض `devtools-tests`. |
| `OTEL_RESOURCE_ATTRIBUTES` | جفت‌های `key=value` جداشده با کاما، مانند `deployment.environment.name=staging`. |

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
npx wdio run wdio.conf.ts
```

در GitHub Actions و GitLab CI، pipeline و branch به‌طور خودکار به‌عنوان resource attribute اضافه می‌شوند.

`DEVTOOLS_RUN_ID` یک اجرا را گروه‌بندی می‌کند: همه‌ی spanهای یک اجرا `devtools.run.id` یکسانی دارند. برای داشتن مقداری پایدار، آن را برابر شناسه‌ی اجرای CI خود قرار دهید. قطعه‌کد بالا فقط زمانی آن را مقداردهی می‌کند که تنظیم نشده باشد.

اگر فرایندی که اجرا را آغاز می‌کند متغیر `TRACEPARENT` داشته باشد، همان‌طور که یک job در CI می‌تواند تنظیم کند، هر تلاش به‌عنوان فرزندِ span مربوط به CI به آن تریس می‌پیوندد، بنابراین کل job یک تریس واحد خواهد بود. یک `TRACEPARENT` نامعتبر لاگ و نادیده گرفته می‌شود.

## Nightwatch و Selenium {#nightwatch-and-selenium}

هیچ‌کدام گزینه‌ی `otel` ندارند. در طول اجرا یک manifest ضبط کنید، سپس آن را با CLI ارسال کنید.

1. حالت را تنظیم کنید. `telemetry` فقط manifest را می‌نویسد. `trace` هم zipها و هم manifest را می‌نویسد.
   - Nightwatch: `globals: nightwatchDevtools({ mode: 'telemetry' })`. در حالت trace، مقدار `emitArtifactsManifest: true` را تنظیم کنید؛ manifest در آنجا اختیاری است. برای spanهای اکشن، Cucumber به `traceGranularity: 'test'` نیز نیاز دارد. تست‌های `describe`/`it` و تست‌های exports-object را روی granularity پیش‌فرض نگه دارید؛ این تست‌ها در این صورت فقط span ریشه دریافت می‌کنند. Nightwatch هوک‌های هر تست آن‌ها را یک بار برای هر ماژول اجرا می‌کند، بنابراین `'test'` یک برش را می‌نویسد که به اولین تست مرتبط است.
   - Selenium: `DevTools.configure({ mode: 'telemetry' })`، از `@wdio/selenium-devtools`. در حالت trace، مقادیر `traceGranularity: 'test'` و `emitArtifactsManifest: true` را تنظیم کنید، مگر اینکه یک runtime مربوط به Allure تولید manifest را فعال کند.
2. پس از اجرا، ارسال را انجام دهید. الگوی glob را بدون نقل‌قول بگذارید تا shell آن را گسترش دهد:

```sh
npx --package=@wdio/opentelemetry wdio-otel push test-results/devtools-artifacts-*.json \
  --artifact-base-url https://bucket.example/traces/run-1 \
  --run-id run-1 \
  --trace-zips
```

الگوی glob همچنین manifestهایی را که اجراهای قبلی در `test-results/` باقی گذاشته‌اند برمی‌دارد و `--run-id` آن‌ها را به‌عنوان همین اجرا برچسب‌گذاری می‌کند. پیش از اجرا `test-results/` را پاک کنید.

| فلگ | معنی |
|---|---|
| `--artifact-base-url <url>` | URL پایه‌ای که zipها از آن ارائه می‌شوند. [لینک‌های بازپخش](#replay-links) را ببینید. |
| `--run-id <id>` | شناسه‌ی اجرا برای همه‌ی spanها. پیش‌فرض: `runId` هر manifest، و در غیر این صورت `sessionId` آن، همراه با یک هشدار. |
| `--trace-zips` | zip تلاش نهایی هر تست را می‌خواند و اکشن‌های آن را به‌صورت span فرزند ارسال می‌کند. |
| `--console-messages` | هشدارها و خطاهای کنسول را به‌صورت رویدادهای span ارسال می‌کند. به `--trace-zips` نیاز دارد. |
| `--ignore-parent-sampling` | manifestهایی را که زیر یک `TRACEPARENT` نمونه‌برداری‌نشده ضبط شده‌اند، در هر صورت ارسال می‌کند. |
| `--dry-run` | به‌جای export، spanها را در stdout چاپ می‌کند. به هیچ collectorی نیاز ندارد. |

یک manifest ناخوانا یا نامعتبر، کل ارسال را پیش از export شدن هر چیزی متوقف می‌کند و CLI با کد غیرصفر خارج می‌شود.

## لینک‌های بازپخش {#replay-links}

`test-results/` را با حفظ ساختار پوشه‌ها در bucket آپلود کنید. مقدار `devtools.artifact.url` یک zip برابر است با URL پایه به‌علاوه‌ی مسیر zip نسبت به پوشه‌ی manifest. یک query روی URL پایه، مانند یک توکن SAS در سطح container، روی همه‌ی لینک‌ها باقی می‌ماند. فقط تلاش نهایی `devtools.artifact.url` دریافت می‌کند.

ارسال، zipها را از دیسک می‌خواند، بنابراین منتظر آپلود نمی‌ماند. بازپخش، zip را در پخش‌کننده‌ی میزبانی‌شده باز می‌کند: `https://trace.webdriver.io/?trace=<zip URL>`. پخش‌کننده فقط zipهای `https:` را باز می‌کند و bucket باید درخواست `GET` ناشناس و CORS از origin پخش‌کننده را مجاز بداند. برای یک bucket محلی `http`، zip را دانلود کرده و روی [Trace Player](/docs/devtools/trace-player) رها کنید.

:::warning
query مربوط به URL پایه در همه‌ی attributeهای `devtools.artifact.url` صادر می‌شود. از یک توکن در سطح container استفاده کنید، هرگز از URL پیش‌امضاشده‌ی مختص یک شیء استفاده نکنید، چون نمی‌تواند به‌عنوان پایه به کار رود. ارسال هیچ پنهان‌سازی مستقلی انجام نمی‌دهد: متن span فقط در جاهایی پنهان می‌شود که `maskInputs` و `secrets` از قبل آن را در manifest و zipها پوشش داده‌اند. این موارد صادر می‌شوند: پیام‌های تست ناموفق و اکشن ناموفق، عنوان و selector هر اکشن (با `traceZips` / `--trace-zips`)، مسیرهای درخواست‌های ناموفق، و متن کنسول (با `--console-messages`). هر کسی که به bucket دسترسی داشته باشد می‌تواند zipهای آن را بدون اعتبارنامه دانلود کند. zipها شامل هر چیزی هستند که اجرا تایپ و نمایش داده است، و `maskInputs` و `secrets` فقط مواردی را که پوشش می‌دهند پنهان می‌کنند ([پنهان‌سازی اطلاعات محرمانه](/docs/devtools/dashboard#secret-redaction)).
:::

## امتحان به‌صورت محلی {#try-it-locally}

[مثال o11y](https://github.com/webdriverio/devtools/tree/main/examples/o11y) در مخزن devtools کل استک را اجرا می‌کند. از پوشه‌ی آن:

```sh
docker compose up -d
```

از `127.0.0.1` استفاده کنید، نه `localhost`. پورت‌ها عبارت‌اند از:

- Grafana: `127.0.0.1:3001`
- OTLP: `127.0.0.1:4317` (gRPC)، `127.0.0.1:4318` (HTTP)
- API مربوط به S3 برای Bucket: `127.0.0.1:9000` (`devtools` / `devtools-secret`، فقط برای استفاده‌ی محلی)

داشبورد "WebdriverIO DevTools - Test Results" را باز کنید. پنل‌های آن عبارت‌اند از: Results by status، Test executions، Failures، Flaky (فقط تلاش‌های مجدد درون‌فرایندی)، Executions by status، p95 test duration، Top failing actions، Failing test traces (Tempo) و Test results. ستون Replay، zipها را در متغیر `player_base` باز می‌کند که پیش‌فرض آن `https://trace.webdriver.io` است. پنل Flaky هر تستی را که پس از یک تلاش مجدد موفق شده می‌شمارد، از جمله اجراهای مجدد `specFileRetries`، با وجود اینکه عنوان و توضیحات آن می‌گوید فقط درون‌فرایندی. بازه‌ی زمانی داشبورد را روی زمانی که تست‌ها اجرا شدند تنظیم کنید؛ پیش‌فرض آن ۶ ساعت گذشته است.

## عیب‌یابی {#troubleshooting}

- `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`: پکیج را نصب کنید. [نصب](#install) را ببینید.
- `OpenTelemetry push timed out after <ms> ms; it may be partial or incomplete`: مقدار `pushTimeoutMs` را افزایش دهید یا collector را بررسی کنید. اجرای مجدد ارسال، کل مجموعه را دوباره می‌فرستد.
- `[devtools] OpenTelemetry push failed: ...`: ارسال با گزینه‌ی `otel` خطا داد. علت را برطرف کرده و اجرای تست را دوباره انجام دهید.
- `wdio-otel: export failed: ...`: CLI نتوانست spanها را export کند، بنابراین collector یک دسته را نپذیرفت. collector را اصلاح کرده و ارسال را دوباره اجرا کنید.
- `Could not open the trace URL: Only https URLs can be opened`: zip روی یک bucket با `http` قرار دارد. از یک bucket با `https` استفاده کنید یا zip را به‌صورت محلی دانلود کنید.

## مرجع {#reference}

جدول attributeها در [README پکیج](https://github.com/webdriverio/devtools/tree/main/packages/otel#stable-attributes) قرار دارد. این کلیدها هنگام کوئری گرفتن از اجراها بیشترین کاربرد را دارند:

- `devtools.run.id`: اجرا. یک مقدار برای هر اجرا.
- `test.case.result.status`: `pass`، `fail`، `skipped`، یا وضعیت تلاش.
- `devtools.failed_action`: کلید اولین اکشن ناموفق در تلاش نهایی. به `--trace-zips` نیاز دارد.
- `devtools.artifact.url`: لینک zip بازپخش. فقط برای تلاش نهایی.

یک تست تکرارشده برای هر تلاش یک span ریشه دارد. برای اینکه آن را یک بار بشمارید، روی `devtools.test.final_attempt=true` فیلتر کنید.

برای محتوای تریس، [حالت Trace](/docs/devtools/wdio/trace-mode) را ببینید. برای همه‌ی گزینه‌ها، [مرجع](/docs/devtools/reference) را ببینید.