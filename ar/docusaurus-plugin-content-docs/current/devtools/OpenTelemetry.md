---
id: opentelemetry
title: OpenTelemetry
description: "إرسال نتائج اختبارات DevTools إلى واجهة OpenTelemetry خلفية على هيئة spans، مع رابط إعادة تشغيل لملف trace zip الخاص بكل محاولة، باستخدام @wdio/opentelemetry."
---

تُرسل الحزمة `@wdio/opentelemetry` نتائج الاختبارات إلى واجهة OpenTelemetry خلفية عبر OTLP، لتوضع بجوار بقية بيانات القياس عن بُعد (telemetry) لديك. تتحول كل محاولة اختبار إلى span. ومع ملفات trace zip، يتحول كل إجراء في المحاولة الأخيرة إلى span فرعي. تبقى ملفات zip في الحاوية (bucket) الخاصة بك، وتُفتح في [Trace Player](/docs/devtools/trace-player) من خلال رابط إعادة تشغيل موجود على الـ span.

تُصدِّر الحزمة بروتوكول OTLP/HTTP القياسي، لذا تعمل مع أي واجهة خلفية تدعم OTLP. تستخدم حزمة الأدوات في المثال Grafana مع Tempo.

## التثبيت {#install}

```sh
npm i -D @wdio/opentelemetry
```

تُعد `@wdio/opentelemetry` تبعية نظيرة (peer) اختيارية لـ `@wdio/devtools-service`، ضمن النطاق `>=1.0.0 <2`. يتطلب الخيار `otel` الإصدار 11.5.0 أو أحدث من `@wdio/devtools-service`. في حال عدم وجود `@wdio/opentelemetry`، يؤدي تعيين `otel` إلى تسجيل الرسالة `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry` ويستمر التشغيل.

## WebdriverIO {#webdriverio}

عيِّن خيار الخدمة `otel`. يعمل في `mode: 'trace'` و`mode: 'telemetry'`.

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

| الخيار | النوع | القيمة الافتراضية | ملاحظات |
|---|---|---|---|
| `artifactBaseUrl` | `string` | - | عنوان URL الأساسي الذي تُقدَّم منه ملفات trace zip. راجع [روابط إعادة التشغيل](#replay-links). |
| `traceZips` | `boolean` | `false` | قراءة ملف trace zip لكل اختبار وإرسال إجراءاته كـ spans فرعية. ملفات zip الخاصة بكل اختبار فقط (`traceGranularity: 'test'`) هي التي تحتوي على إجراءات يمكن قراءتها. |
| `pushTimeoutMs` | `number` | `30000` | المدة التي ينتظرها التشغيل لإتمام الإرسال. |

- يجري الإرسال في مُشغِّل `wdio` عند نهاية التشغيل. عيِّن متغيرات `OTEL_*` على العملية التي تُشغِّل `wdio`، وليس داخل عامل (worker).
- يفرض تعيين `otel` تفعيل بيان العناصر (artifacts manifest). عند استخدام `emitArtifactsManifest: false`، تُصدر الخدمة التحذير `emitArtifactsManifest: false is ignored because otel is set` وتكتبه على أي حال.
- عند انتهاء الإرسال، يطبع التشغيل سطرًا واحدًا: `[devtools] pushed N test(s) from M manifest(s) across K run(s)`.
- لا يؤدي فشل الإرسال أو انتهاء مهلته إلا إلى تسجيل تحذير. ولا يتغير رمز الخروج الخاص بالتشغيل.
- في `mode: 'live'` يُتجاهل الخيار مع التحذير `otel is ignored in live mode; use trace or telemetry`.

### وضع Telemetry {#telemetry-mode}

يكتب `mode: 'telemetry'` بيان العناصر دون أي ملفات zip. تحصل على span جذري لكل محاولة، دون spans للإجراءات ودون `devtools.failed_action`. استخدمه عندما تكون النتائج كل ما تحتاجه. لا يكون لـ `traceZips` أي تأثير هنا، وتُصدر الخدمة التحذير `telemetry mode writes no zips, so otel.traceZips has no effect`.

## إعداد المُجمِّع (collector) {#configure-the-collector}

يُعَد المُجمِّع باستخدام متغيرات OpenTelemetry القياسية، والتي تُقرأ من `process.env`:

| المتغير | المعنى |
|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | عنوان URL الأساسي. تُرسَل الـ spans إلى `/v1/traces` تحته. |
| `OTEL_EXPORTER_OTLP_HEADERS` | ترويسات المصادقة، مثل رمز مميز (token). احفظها ضمن أسرار CI. |
| `OTEL_SERVICE_NAME` | اسم الخدمة. القيمة الافتراضية `devtools-tests`. |
| `OTEL_RESOURCE_ATTRIBUTES` | أزواج `key=value` مفصولة بفواصل، مثل `deployment.environment.name=staging`. |

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
npx wdio run wdio.conf.ts
```

في GitHub Actions وGitLab CI، يُضاف خط المعالجة (pipeline) والفرع كسمات موارد تلقائيًا.

يجمع `DEVTOOLS_RUN_ID` التشغيل الواحد: تحمل كل spans التشغيل نفس `devtools.run.id`. عيِّنه إلى معرّف تشغيل CI للحصول على قيمة ثابتة. المقتطف أعلاه يملؤه فقط عندما لا يكون معيَّنًا.

إذا كانت العملية التي تبدأ التشغيل تحتوي على متغير `TRACEPARENT`، كما يمكن أن تعيّنه مهمة CI، فإن كل محاولة تنضم إلى ذلك الـ trace كفرع من span الخاص بـ CI، بحيث تصبح المهمة بأكملها trace واحدًا. أما قيمة `TRACEPARENT` غير الصالحة فتُسجَّل وتُتجاهل.

## Nightwatch وSelenium {#nightwatch-and-selenium}

لا يملك أي منهما خيار `otel`. سجِّل بيانًا أثناء التشغيل، ثم أرسله باستخدام CLI.

1. عيِّن الوضع. يكتب `telemetry` البيان فقط. ويكتب `trace` ملفات zip والبيان.
   - Nightwatch: `globals: nightwatchDevtools({ mode: 'telemetry' })`. في وضع trace، عيِّن `emitArtifactsManifest: true`؛ إذ إن البيان اختياري هناك. للحصول على spans للإجراءات، يحتاج Cucumber أيضًا إلى `traceGranularity: 'test'`. أبقِ اختبارات `describe`/`it` واختبارات كائن exports على مستوى الدقة الافتراضي؛ وستحصل هذه الاختبارات حينها على spans جذرية فقط. يُشغِّل Nightwatch خطافات كل اختبار مرة واحدة لكل وحدة (module)، لذا يكتب `'test'` شريحة واحدة مرتبطة بالاختبار الأول.
   - Selenium: `DevTools.configure({ mode: 'telemetry' })`، من `@wdio/selenium-devtools`. في وضع trace، عيِّن `traceGranularity: 'test'` و`emitArtifactsManifest: true` ما لم تكن بيئة تشغيل Allure تُفعِّل البيان.
2. أرسل بعد التشغيل. اترك نمط glob دون علامات اقتباس، حتى تقوم الصدفة (shell) بتوسيعه:

```sh
npx --package=@wdio/opentelemetry wdio-otel push test-results/devtools-artifacts-*.json \
  --artifact-base-url https://bucket.example/traces/run-1 \
  --run-id run-1 \
  --trace-zips
```

يلتقط نمط glob أيضًا البيانات التي تركتها التشغيلات السابقة في `test-results/`، ويعيد `--run-id` تسميتها على أنها تخص هذا التشغيل. امسح `test-results/` قبل التشغيل.

| العلم | المعنى |
|---|---|
| `--artifact-base-url <url>` | عنوان URL الأساسي الذي تُقدَّم منه ملفات zip. راجع [روابط إعادة التشغيل](#replay-links). |
| `--run-id <id>` | هوية التشغيل لكل span. الافتراضي: قيمة `runId` لكل بيان، وإلا فقيمة `sessionId` الخاصة به، مع تحذير. |
| `--trace-zips` | قراءة ملف zip للمحاولة الأخيرة لكل اختبار وإرسال إجراءاته كـ spans فرعية. |
| `--console-messages` | إرسال تحذيرات وأخطاء وحدة التحكم (console) كأحداث span. يتطلب `--trace-zips`. |
| `--ignore-parent-sampling` | إرسال البيانات المسجلة تحت `TRACEPARENT` غير مُعايَن (unsampled) على أي حال. |
| `--dry-run` | طباعة الـ spans إلى stdout بدلًا من تصديرها. لا يحتاج إلى مُجمِّع. |

يؤدي وجود بيان غير قابل للقراءة أو غير صالح إلى إيقاف عملية الإرسال بأكملها قبل تصدير أي شيء، ويخرج CLI برمز غير صفري.

## روابط إعادة التشغيل {#replay-links}

ارفع `test-results/` إلى الحاوية مع الحفاظ على بنية مجلداتها. تكون قيمة `devtools.artifact.url` لملف zip هي عنوان URL الأساسي مُلحقًا به مسار ملف zip، نسبةً إلى مجلد البيان. يبقى أي استعلام (query) على العنوان الأساسي، مثل رمز SAS على مستوى الحاوية، موجودًا في كل رابط. المحاولة الأخيرة فقط هي التي تحصل على `devtools.artifact.url`.

يقرأ الإرسال ملفات zip من القرص، لذا لا ينتظر اكتمال الرفع. تفتح إعادة التشغيل ملف zip في المشغّل المستضاف: `https://trace.webdriver.io/?trace=<zip URL>`. لا يفتح المشغّل سوى ملفات zip عبر `https:`، ويجب أن تسمح الحاوية بطلبات `GET` المجهولة وبـ CORS من أصل (origin) المشغّل. بالنسبة لحاوية `http` محلية، نزِّل ملف zip وأفلته في [Trace Player](/docs/devtools/trace-player).

:::warning
يُصدَّر استعلام عنوان URL الأساسي في كل سمة `devtools.artifact.url`. استخدم رمزًا مميزًا على مستوى الحاوية، ولا تستخدم أبدًا عنوان URL موقَّعًا مسبقًا لكل كائن، إذ لا يمكن أن يكون عنوانًا أساسيًا. لا يضيف الإرسال أي تنقيح (redaction) خاص به: يُنقَّح نص الـ span فقط حيث يكون `maskInputs` و`secrets` قد غطّياه بالفعل في البيان وملفات zip. يُصدَّر ما يلي: رسائل الاختبارات الفاشلة والإجراءات الفاشلة، وعنوان كل إجراء ومُحدِّده (selector) (مع `traceZips` / `--trace-zips`)، ومسارات الطلبات الفاشلة، ونص وحدة التحكم (مع `--console-messages`). يمكن لأي شخص يستطيع الوصول إلى الحاوية تنزيل ملفات zip الخاصة بها دون بيانات اعتماد. تحتوي ملفات zip على ما كتبه التشغيل وعرضه، ولا ينقِّح `maskInputs` و`secrets` إلا ما يغطيانه ([تنقيح الأسرار](/docs/devtools/dashboard#secret-redaction)).
:::

## جرّبه محليًا {#try-it-locally}

يُشغِّل [مثال o11y](https://github.com/webdriverio/devtools/tree/main/examples/o11y) في مستودع devtools حزمة الأدوات بأكملها. من داخل مجلده:

```sh
docker compose up -d
```

استخدم `127.0.0.1` وليس `localhost`. المنافذ هي:

- Grafana: `127.0.0.1:3001`
- OTLP: `127.0.0.1:4317` (gRPC)، `127.0.0.1:4318` (HTTP)
- واجهة S3 API للحاوية: `127.0.0.1:9000` (`devtools` / `devtools-secret`، للاستخدام المحلي فقط)

افتح لوحة المعلومات "WebdriverIO DevTools - Test Results". لوحاتها هي: Results by status، وTest executions، وFailures، وFlaky (إعادات المحاولة داخل العملية فقط)، وExecutions by status، وp95 test duration، وTop failing actions، وFailing test traces (Tempo)، وTest results. يفتح عمود Replay ملفات zip عند المتغير `player_base`، وقيمته الافتراضية `https://trace.webdriver.io`. تحسب لوحة Flaky كل اختبار نجح بعد إعادة محاولة، بما في ذلك إعادات التشغيل عبر `specFileRetries`، رغم أن عنوانها ووصفها يشيران إلى إعادات المحاولة داخل العملية فقط. اضبط النطاق الزمني للوحة المعلومات على وقت تشغيل الاختبارات؛ إذ إن قيمته الافتراضية هي آخر 6 ساعات.

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

- `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`: ثبِّت الحزمة. راجع [التثبيت](#install).
- `OpenTelemetry push timed out after <ms> ms; it may be partial or incomplete`: ارفع قيمة `pushTimeoutMs`، أو افحص المُجمِّع. تؤدي إعادة تشغيل الإرسال إلى إرسال المجموعة كاملة مرة أخرى.
- `[devtools] OpenTelemetry push failed: ...`: ألقى الإرسال عبر خيار `otel` خطأً. أصلح السبب وأعد تشغيل الاختبارات.
- `wdio-otel: export failed: ...`: لم يتمكن CLI من تصدير الـ spans، أي أن المُجمِّع لم يقبل دفعة ما. أصلح المُجمِّع وأعد تشغيل الإرسال.
- `Could not open the trace URL: Only https URLs can be opened`: ملف zip موجود على حاوية `http`. استخدم حاوية `https`، أو نزِّل ملف zip محليًا.

## المرجع {#reference}

يوجد جدول السمات في [ملف README الخاص بالحزمة](https://github.com/webdriverio/devtools/tree/main/packages/otel#stable-attributes). هذه المفاتيح هي الأكثر فائدة عند الاستعلام عن التشغيلات:

- `devtools.run.id`: التشغيل. قيمة واحدة لكل تشغيل.
- `test.case.result.status`: `pass` أو `fail` أو `skipped` أو حالة المحاولة.
- `devtools.failed_action`: مفتاح أول إجراء فاشل في المحاولة الأخيرة. يتطلب `--trace-zips`.
- `devtools.artifact.url`: رابط ملف zip لإعادة التشغيل. للمحاولة الأخيرة فقط.

يملك الاختبار الذي أُعيدت محاولته span جذريًا واحدًا لكل محاولة. استخدم عامل التصفية `devtools.test.final_attempt=true` لاحتسابه مرة واحدة.

لمحتويات الـ trace، راجع [وضع Trace](/docs/devtools/wdio/trace-mode). ولجميع الخيارات، راجع [المرجع](/docs/devtools/reference).