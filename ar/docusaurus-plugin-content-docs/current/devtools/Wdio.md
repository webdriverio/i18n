---
id: wdio
title: WebDriverIO DevTools
description: "ثبّت خدمة WebdriverIO DevTools واضبطها لتصحيح أخطاء الاختبارات باستخدام إعادة تشغيل DOM ولقطات الشاشة والتقاط الشبكة ووحدة التحكم وتسجيلات الشاشة."
---

خدمة WebdriverIO لتصحيح أخطاء اختبارات WebdriverIO: لوحة معلومات مباشرة وملفات تتبّع قابلة لإعادة التشغيل تتضمن لقطة شاشة لكل خطوة، إضافةً إلى DOM وطلبات الشبكة ووحدة التحكم في المتصفحات، أو شجرة العناصر في تطبيقات Appium الأصلية. كما تسجّل تسجيل شاشة (screencast) لكل جلسة وتعيد تشغيل اختبار واحد من لوحة المعلومات.

## التثبيت

```sh
npm install @wdio/devtools-service --save-dev
```

يتطلب Node.js بالإصدار 22.23.4+ أو 24.22.1+ أو 26.12.1+، بالإضافة إلى WebdriverIO v9.

## الاستخدام

### مشغّل الاختبارات

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

### الوضع المستقل

```ts
import { remote } from 'webdriverio'
import { setupForDevtools } from '@wdio/devtools-service'

const browser = await remote(setupForDevtools({
  capabilities: { browserName: 'chrome' }
}))
await browser.url('https://example.com')
await browser.deleteSession()
```

يتطلب جلسة متصفح تدعم WebDriver BiDi (Chrome 114+ وFirefox 130+)، والتي يفعّلها WebdriverIO تلقائيًا. تتخطى جلسات Appium التقاط الصفحة الذي يحتاج إليها؛ اضبط `'wdio:enforceWebDriverClassic': true` في كتلة إمكانيات Appium (راجع [اختبار الأجهزة المحمولة](/docs/devtools/mobile)).

## خيارات الخدمة

```ts
services: [['devtools', options]]
```

| الخيار | النوع | القيمة الافتراضية | الوصف |
|---|---|---|---|
| `port` | `number` | `3000` (يُستخدم منفذ متاح إذا كان مشغولًا) | المنفذ الذي يستمع عليه خادم واجهة DevTools |
| `hostname` | `string` | `'localhost'` | اسم المضيف الذي يرتبط به خادم واجهة DevTools |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600x1200 | الإمكانيات المستخدمة لفتح نافذة واجهة DevTools |
| `warmReruns` | `boolean` | `true` | تشغيل عمليات إعادة التشغيل من لوحة المعلومات في جلسة متصفح تبقى مفتوحة لكل ملف مواصفات ([راجع إعادة تشغيل الاختبارات التفاعلية](/docs/devtools/wdio/interactive-test-rerunning)) |
| `screencast` | `ScreencastOptions` | - | تسجيل فيديو الجلسة ([راجع تسجيل الشاشة](/docs/devtools/wdio/screencast)) |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | يفتح `live` واجهة DevTools؛ ويتخطاها `trace` ويكتب بدلًا من ذلك ناتجًا محمولًا؛ ويكتب [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) بيان النواتج فقط، من أجل الدفع إلى OpenTelemetry ([راجع وضع التتبّع](/docs/devtools/wdio/trace-mode)) |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | تخطيط ناتج التتبّع — أرشيف واحد مقابل دليل غير مضغوط. ينطبق فقط عند `mode: 'trace'` |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | تتبّع واحد لكل جلسة / ملف مواصفات / اختبار. يكتب `'test'` كلًّا منها إلى `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. ينطبق فقط عند `mode: 'trace'` ([راجع وضع التتبّع](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | التتبّعات التي يجب الاحتفاظ بها. يُستخدم مع `traceGranularity: 'test'`. ينطبق فقط عند `mode: 'trace'` |
| `filmstrip` | `boolean` | `true` | يسجّل شريط إطارات (filmstrip) كثيفًا ومستمرًا لتسجيل الشاشة *داخل* التتبّع لتشغيل سلس قابل للتمرير في المشغّل: إطارات كثيفة إلى جانب الإطارات الخاصة بكل إجراء، تُخفَّف وتُعنوَن حسب المحتوى عند التصدير. يشغّل مسجّل الشاشة (دفع CDP في Chrome، والاستطلاع في غيره). يتخطى مسجّل الاستطلاع دورةً بينما يشغل أمرٌ أو التقاطٌ خاص بإجراء برنامجَ التشغيل (driver) (بمجرد أن يصبح عمر أحدث إطار ثلاث فترات يستطلع على أي حال، لذا تكون أطول فجوة نحو ثلاث فترات إضافةً إلى لقطة شاشة واحدة؛ ولا يحدث ذلك أبدًا أثناء نقرة أو كتابة أو التقاط)، ويحتفظ بلقطة شاشة كل التقاط خاص بإجراء كإطار، حتى لا تصطف عمليات الاستطلاع أمام الاختبار. ينطبق فقط عند `mode: 'trace'` |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | يخزّن أوراق الأنماط والخطوط التي استخدمتها الصفحات، حتى يعيد المشغّل تشغيلها من الأرشيف بدلًا من الموقع؛ ولا يخزّن `'none'` أي شيء. تُعاد الصور دائمًا من الموقع. ينطبق فقط عند `mode: 'trace'` ([راجع وضع التتبّع](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | لقطة شاشة لكل اختبار، تُرفق مضمّنةً في Allure (`image/png`). يتطلب `mode: 'trace'` + `traceGranularity: 'test'` |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | فيديو تسجيل شاشة لكل اختبار، يُحتفظ به وفق السياسة المحددة ويُرفق مضمّنًا في Allure (`video/webm`). يتطلب `mode: 'trace'` + `traceGranularity: 'test'` |
| `emitArtifactsManifest` | `boolean` | `false` | يكتب `devtools-artifacts-<sessionId>.json` — فهرسًا عامًا لكل ناتج مُنتَج إضافةً إلى حالة كل اختبار، لأدوات التقارير/CI. يُفعَّل تلقائيًا عند وجود `@wdio/allure-reporter` في الإعدادات، ويُفرض تفعيله بواسطة `otel`. يُتجاهل في الوضع المباشر؛ ويكتبه وضع القياس عن بُعد دائمًا |
| `captureAssertions` | `boolean` | `true` | التقاط التأكيدات كصفوف إجراءات في التتبّع — `node:assert` إضافةً إلى مطابقات `expect(...)` الناجحة/الفاشلة. اضبطه على `false` لإلغاء الاشتراك |
| `recordOrder` | `boolean` | `false` | تسجيل الترتيب الذي تلقّت به كل صفحة ردود `fetch`/XHR والمؤقتات وإطارات الرسوم المتحركة وأحداث الإدخال، وموضع كل أمر فيه (استدعاء صفحة إضافي واحد لكل أمر)، ويُحفظ مع الاختبار المحفوظ وفي ملفات التتبّع؛ ثم يعيد Replay network التشغيل بذلك الترتيب ([راجع تسجيل ترتيب أحداث الصفحة](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)) |
| `maskInputs` | `boolean` | `true` | استبدال قيمة حقول كلمات المرور بـ `••••` في الصفحة المُعاد تشغيلها، وحجب ما كُتب فيها وقيم ترويسات `Authorization` و`Proxy-Authorization` و`Cookie` و`Set-Cookie` من صفوف الأوامر والشبكة ووحدة التحكم والتتبّع، في الوضع المباشر ووضع التتبّع على حد سواء. يعطّل `false` كليهما ([راجع إخفاء كلمات المرور](/docs/devtools/dashboard#password-masking) و[حجب الأسرار](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | إخفاء نص وقيمة كل عنصر تطابقه محددات CSS هذه أيضًا، وكل ما بداخله، في الصفحة المُعاد تشغيلها |
| `secrets` | `Array<string \| { env: string }>` | `[]` | قيم تُستبدل بـ `••••` في كل ما تتلقاه لوحة المعلومات والتتبّع، إضافةً إلى كلمات المرور المكتوبة التي يحجبها `maskInputs`: صفوف الأوامر ووحدة التحكم والشبكة وDOM والمصادر. يقرأ `{ env: 'NAME' }` القيمة من ذلك المتغير عند البدء؛ وتُتجاهل القيمة التي يقل طولها عن 4 أحرف مع تحذير ([راجع حجب الأسرار](/docs/devtools/dashboard#secret-redaction)) |
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | وضعا التتبّع والقياس عن بُعد؛ يُتجاهل مع تحذير في الوضع المباشر. يدفع بيانات هذا التشغيل إلى OpenTelemetry في نهاية التشغيل، عبر الحزمة النظيرة الاختيارية `@wdio/opentelemetry`. ‏`pushTimeoutMs` هي مدة انتظار التشغيل للدفع (الافتراضي `30000`). راجع [OpenTelemetry](/docs/devtools/opentelemetry). |

## شجرة الاختبارات

يسرد الشريط الجانبي مجموعات الاختبارات والاختبارات لكل ملف مواصفات (وسيناريوهات وخطوات كل ميزة Cucumber) أثناء تشغيلها، بالطريقة نفسها في WebdriverIO 9 و10.

- **إعادة المحاولات.** الاختبار المُعاد محاولته صفّ واحد. تحل محاولته التالية محل المحاولة الفاشلة في مكانها، ويعرض الصف نتيجة المحاولة الأخيرة مع عدد إعادات المحاولة؛ وبالنسبة لسيناريو Cucumber المُعاد محاولته باستخدام `cucumberOpts.retry`، يظهر العدد على السيناريو. تظل المحاولة الفاشلة مسجّلة، لذا تراها قيم `tracePolicy` المراعية لإعادة المحاولة.
- **خطافات Cucumber الفاشلة.** لا يُفشل الخطاف أي خطوة، لذا يظهر `BeforeAll` أو `AfterAll` الفاشل كصف فاشل في ميزته (ويكون `AfterAll` أسفل السيناريوهات)، ويظهر `Before` أو `After` الفاشل كصف فاشل في سيناريوه، حاملًا خطأ الخطاف. كل خطاف فاشل صفّ مستقل، يُعنوَن بموضعه بين خطافات النوع نفسه في الميزة أو السيناريو ذاته، سواء نجحت أم فشلت: خطاف `After` الثاني هو `After #2` حتى لو نجح الأول. عندما يُعاد تشغيل سيناريو مُعاد محاولته، تغادر الخطافات الفاشلة من المحاولة السابقة الشجرة مع بقية تلك المحاولة. تُترك خطافات Mocha وJasmine لتقارير إطار العمل نفسه.

## لقطة وقت التشغيل

تضيف الخدمة أمر `browser.getSnapshot()` الذي يُرجع شجرة إمكانية وصول قابلة للقراءة بالذكاء الاصطناعي للصفحة الحالية (`text`) إضافةً إلى خريطة `elements` من مراجع قصيرة (`e1`، `e2`، …) إلى المحددات:

```ts
const { text, elements } = await browser.getSnapshot({ inViewportOnly: true })
```

يقرأ الصفحة الحية مباشرةً، دون أي عبء إضافي لوضع التتبّع. تستخدم محدداته دائمًا CSS / XPath المحمولة، لذا قد يختلف محدد النص عن المحدد بلهجة WebdriverIO الذي يعرضه تبويب A11y في مشغّل التتبّع.

## البدء

1. شغّل اختبارات WebdriverIO الخاصة بك
2. تُفتح واجهة DevTools تلقائيًا في نافذة متصفح خارجية
3. يبدأ تنفيذ الاختبارات فورًا مع عرض مرئي في الوقت الفعلي
4. اعرض المعاينة المباشرة للمتصفح وتقدّم الاختبارات وتنفيذ الأوامر
5. بعد اكتمال التشغيل الأولي، استخدم أزرار التشغيل لإعادة تشغيل اختبارات أو مجموعات اختبارات فردية
6. انقر على زر الإيقاف في أي وقت لإنهاء الاختبارات الجارية
7. استكشف الإجراءات والبيانات الوصفية وسجلات وحدة التحكم والشيفرة المصدرية في تبويبات منطقة العمل

## الميزات

استكشف ميزات WebDriverIO DevTools بالتفصيل:

- **[إعادة تشغيل الاختبارات التفاعلية والعرض المرئي](/docs/devtools/wdio/interactive-test-rerunning)** - معاينات متصفح في الوقت الفعلي مع إعادة تشغيل الاختبارات
- **[الحفظ وإعادة التشغيل (المقارنة)](/docs/devtools/wdio/preserve-and-rerun)** - التقط لقطة لاختبار فاشل، وأعد تشغيله، وقارن بين التشغيلين جنبًا إلى جنب
- **[دعم أطر عمل متعددة](/docs/devtools/wdio/multi-framework-support)** - يعمل مع Mocha وJasmine وCucumber
- **[سجلات وحدة التحكم](/docs/devtools/wdio/console-logs)** - التقط مخرجات وحدة تحكم المتصفح وافحصها
- **[سجلات الشبكة](/docs/devtools/wdio/network-logs)** - راقب استدعاءات API ونشاط الشبكة
- **[البيانات الوصفية](/docs/devtools/wdio/metadata)** - إمكانيات الجلسة والبيئة والتوقيت لكل جلسة متصفح
- **[TestLens](/docs/devtools/wdio/testlens)** - انتقل إلى الشيفرة المصدرية بتنقّل ذكي في الشيفرة
- **[تسجيل شاشة الجلسة](/docs/devtools/wdio/screencast)** - تسجيل فيديو تلقائي لجلسات المتصفح
- **[وضع التتبّع](/docs/devtools/wdio/trace-mode)** - مسار التقاط دون واجهة ينتج ناتج `trace.zip` محمولًا (دون نافذة واجهة)؛ يدعم صيغتي الإخراج `zip` و`ndjson-directory`، ودقة لكل جلسة/ملف مواصفات/اختبار، وسياسات احتفاظ مراعية لإعادة المحاولة، و`filmstrip` كثيفًا اختياريًا، وكلها قابلة للعرض في مشغّل `show-trace` الرسمي. يُبلغ `DEVTOOLS_CAPTURE_TIMING=1` أين يُستهلك وقت الالتقاط؛ راجع [قياس تكلفة الالتقاط](/docs/devtools/wdio/trace-mode#measuring-capture-cost)

## مشغّل التتبّع

يُفتح التتبّع المسجَّل باستخدام `mode: 'trace'` في مشغّل `show-trace` الرسمي (`npx show-trace path/to/trace.zip`) — السفر عبر الزمن في DOM، وتبويب A11y وطبقة العناصر لاختيار المحدد، وتبويب Transcript مع Copy-for-LLM، وتبويبات Errors / Console / Network / Source، وخط زمني قابل للتمرير (شريط إطارات كثيف، وتداخل Cucumber Scenario → Step).

راجع صفحة **[مشغّل التتبّع](/docs/devtools/trace-player)** للحصول على الشرح الكامل وعارضات أخرى متوافقة.

## تقارير Allure

عند وجود `@wdio/allure-reporter` في الإعدادات، تُرفق نواتج وضع التتبّع (ملف zip للتتبّع، إضافةً إلى لقطة الشاشة والفيديو لكل اختبار عند `traceGranularity: 'test'`) بتقرير Allure تلقائيًا، ويُفعَّل `emitArtifactsManifest` تلقائيًا.

راجع **[تكامل Allure](/docs/devtools/allure)** لمعرفة تفاصيل المرفقات وخيارات إسكات خطوات أداة التقارير.

## OpenTelemetry

اضبط `otel` لدفع كل محاولة اختبار إلى واجهة OpenTelemetry الخلفية كـ span عند انتهاء التشغيل. يحتاج إلى تثبيت `@wdio/opentelemetry` (حزمة نظيرة اختيارية) ويعمل في وضعي التتبّع والقياس عن بُعد.

```ts title="wdio.conf.ts"
services: [['devtools', {
    mode: 'trace',
    traceGranularity: 'test',
    otel: { artifactBaseUrl: 'https://bucket.example/traces/run-1', traceZips: true }
}]]
```

توجد إعدادات المُجمِّع (collector) وروابط إعادة التشغيل وواجهة CLI في صفحة [OpenTelemetry](/docs/devtools/opentelemetry).