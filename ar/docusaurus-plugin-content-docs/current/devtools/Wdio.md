---
id: wdio
title: أدوات المطور لـ WebDriverIO
description: "ثبّت خدمة WebdriverIO DevTools واضبطها لتصحيح أخطاء الاختبارات باستخدام إعادة تشغيل DOM ولقطات الشاشة والتقاط الشبكة ووحدة التحكم وتسجيلات الشاشة."
---

خدمة WebdriverIO لتصحيح أخطاء اختبارات WebdriverIO: لوحة تحكم مباشرة وملفات تتبّع قابلة لإعادة التشغيل تتضمن لقطة شاشة لكل خطوة، إضافةً إلى DOM وطلبات الشبكة ووحدة التحكم في المتصفحات، أو شجرة العناصر في تطبيقات Appium الأصلية. كما تسجّل فيديو لشاشة كل جلسة، وتتيح إعادة تشغيل اختبار واحد من لوحة التحكم.

## التثبيت {#installation}

```sh
npm install @wdio/devtools-service --save-dev
```

يتطلب Node.js بالإصدار 22.23.4+ أو 24.22.1+ أو 26.15.1+، بالإضافة إلى WebdriverIO v9.

## الاستخدام {#usage}

### مشغّل الاختبارات {#test-runner}

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

### الوضع المستقل {#standalone}

```ts
import { remote } from 'webdriverio'
import { setupForDevtools } from '@wdio/devtools-service'

const browser = await remote(setupForDevtools({
  capabilities: { browserName: 'chrome' }
}))
await browser.url('https://example.com')
await browser.deleteSession()
```

يتطلب جلسة متصفح تدعم WebDriver BiDi ‏(Chrome 114+ وFirefox 130+)، والتي يفعّلها WebdriverIO تلقائيًا. تتخطى جلسات Appium التقاط الصفحة الذي يحتاج إليها؛ اضبط `'wdio:enforceWebDriverClassic': true` في كتلة قدرات Appium (راجع [اختبار الأجهزة المحمولة](/docs/devtools/mobile)).

## خيارات الخدمة {#service-options}

```ts
services: [['devtools', options]]
```

| الخيار | النوع | القيمة الافتراضية | الوصف |
|---|---|---|---|
| `port` | `number` | `3000` (يُستخدم منفذ حر إذا كان مشغولًا) | المنفذ الذي يستمع عليه خادم واجهة DevTools |
| `hostname` | `string` | `'localhost'` | اسم المضيف الذي يرتبط به خادم واجهة DevTools |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600x1200 | القدرات المستخدمة لفتح نافذة واجهة DevTools |
| `warmReruns` | `boolean` | `true` | تشغيل عمليات إعادة التشغيل من لوحة التحكم في جلسة متصفح تبقى مفتوحة لكل ملف مواصفات ([راجع إعادة تشغيل الاختبارات التفاعلية](/docs/devtools/wdio/interactive-test-rerunning)) |
| `screencast` | `ScreencastOptions` | - | تسجيل فيديو الجلسة ([راجع تسجيل الشاشة](/docs/devtools/wdio/screencast)) |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | يفتح `live` واجهة DevTools؛ ويتخطاها `trace` ويكتب بدلًا من ذلك ملفًا محمولًا؛ ويكتب [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) بيان الملفات فقط، لأجل الدفع إلى OpenTelemetry ([راجع وضع التتبّع](/docs/devtools/wdio/trace-mode)) |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | تخطيط ملف التتبّع — أرشيف واحد مقابل مجلد غير مضغوط. ينطبق فقط عند `mode: 'trace'` |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | تتبّع واحد لكل جلسة / ملف مواصفات / اختبار. يكتب `'test'` كل تتبّع إلى `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. ينطبق فقط عند `mode: 'trace'` ([راجع وضع التتبّع](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | التتبّعات التي يُحتفظ بها. يُستخدم مع `traceGranularity: 'test'`. ينطبق فقط عند `mode: 'trace'` |
| `filmstrip` | `boolean` | `true` | يسجّل شريط إطارات كثيفًا ومتواصلًا لتسجيل الشاشة *داخل* التتبّع لتشغيل سلس قابل للتمرير في المشغّل: إطارات كثيفة إلى جانب الإطارات الخاصة بكل إجراء، تُخفَّف وتُعنوَن حسب المحتوى عند التصدير. يشغّل مسجّل الشاشة (دفع CDP على Chrome، والاستطلاع في غيره). يتخطى مسجّل الاستطلاع دورةً ما دام أمرٌ أو التقاطٌ خاص بإجراء يشغل برنامج التشغيل (بمجرد أن يصبح عمر أحدث إطار ثلاث فترات يستطلع على أي حال، لذا فإن أطول فجوة تساوي نحو ثلاث فترات زائد لقطة شاشة واحدة؛ ولا يحدث ذلك أبدًا أثناء نقرة أو كتابة أو التقاط)، ويحتفظ بلقطة شاشة كل التقاط خاص بإجراء كإطار، فلا تصطف عمليات استطلاعه أمام الاختبار. ينطبق فقط عند `mode: 'trace'` |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | يخزّن أوراق الأنماط والخطوط التي استخدمتها الصفحات، فيعيد المشغّل تشغيلها من الأرشيف بدلًا من الموقع؛ ولا يخزّن `'none'` شيئًا. تُعاد الصور دائمًا من الموقع. ينطبق فقط عند `mode: 'trace'` ([راجع وضع التتبّع](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | لقطة شاشة لكل اختبار، تُرفق مضمّنةً في Allure ‏(`image/png`). يتطلب `mode: 'trace'` + `traceGranularity: 'test'` |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | فيديو تسجيل شاشة لكل اختبار، يُحتفظ به وفق السياسة المحددة ويُرفق مضمّنًا في Allure ‏(`video/webm`). يتطلب `mode: 'trace'` + `traceGranularity: 'test'` |
| `emitArtifactsManifest` | `boolean` | `false` | يكتب `devtools-artifacts-<sessionId>.json` — فهرسًا عامًا لكل ملف مُنتَج إضافةً إلى حالة كل اختبار، لأدوات التقارير وCI. يُفعَّل تلقائيًا عند وجود `@wdio/allure-reporter` في الإعدادات، ويفرض `otel` تفعيله. يُتجاهل في الوضع المباشر؛ ويكتبه وضع القياس عن بُعد دائمًا |
| `captureAssertions` | `boolean` | `true` | التقاط التأكيدات كصفوف إجراءات في التتبّع — `node:assert` إضافةً إلى مطابِقات `expect(...)` الناجحة والفاشلة. اضبطه على `false` لإلغاء ذلك |
| `recordOrder` | `boolean` | `false` | تسجيل الترتيب الذي تلقّت به كل صفحة استجابات `fetch`/XHR والمؤقتات وإطارات الرسوم المتحركة وأحداث الإدخال، وموقع كل أمر ضمنه (استدعاء إضافي واحد للصفحة لكل أمر)، ويُحفظ مع الاختبار المحفوظ وفي ملفات التتبّع؛ ثم تعيد ميزة Replay network التشغيل بذلك الترتيب ([راجع تسجيل ترتيب أحداث الصفحة](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)) |
| `maskInputs` | `boolean` | `true` | استبدال قيمة حقول كلمات المرور بـ `••••` في الصفحة المُعاد تشغيلها، وحجب ما كُتب فيها وقيم ترويسات `Authorization` و`Proxy-Authorization` و`Cookie` و`Set-Cookie` من صفوف الأوامر والشبكة ووحدة التحكم والتتبّع، في الوضعين المباشر والتتبّع على حد سواء. تعطّل القيمة `false` كليهما ([راجع إخفاء كلمات المرور](/docs/devtools/dashboard#password-masking) و[حجب الأسرار](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | إخفاء نص وقيمة كل عنصر تطابقه محددات CSS هذه، وكل ما بداخله أيضًا، في الصفحة المُعاد تشغيلها |
| `secrets` | `Array<string \| { env: string }>` | `[]` | قيم تُستبدل بـ `••••` في كل ما تتلقاه لوحة التحكم والتتبّع، علاوةً على كلمات المرور المكتوبة التي يحجبها `maskInputs`: صفوف الأوامر، ووحدة التحكم، والشبكة، وDOM، والمصادر. يقرأ `{ env: 'NAME' }` القيمة من ذلك المتغير عند البدء؛ وتُتجاهل القيمة التي تقل عن 4 أحرف مع تحذير ([راجع حجب الأسرار](/docs/devtools/dashboard#secret-redaction)) |
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | لوضعَي التتبّع والقياس عن بُعد؛ ويُتجاهل مع تحذير في الوضع المباشر. يدفع بيانات هذا التشغيل إلى OpenTelemetry في نهاية التشغيل، عبر الحزمة النظيرة الاختيارية `@wdio/opentelemetry`. ‏`pushTimeoutMs` هو المدة التي ينتظرها التشغيل لإتمام الدفع (الافتراضي `30000`). راجع [OpenTelemetry](/docs/devtools/opentelemetry). |

## شجرة الاختبارات {#test-tree}

يعرض الشريط الجانبي مجموعات الاختبارات والاختبارات في كل ملف مواصفات (وسيناريوهات كل ميزة Cucumber وخطواتها) أثناء تشغيلها، بالطريقة نفسها في WebdriverIO 9 و10.

- **إعادة المحاولات.** الاختبار المُعاد محاولته صفٌّ واحد. تحلّ محاولته التالية محلّ المحاولة الفاشلة في مكانها، ويعرض الصف نتيجة المحاولة الأخيرة مع عدد مرات إعادة المحاولة؛ وبالنسبة لسيناريو Cucumber المُعاد محاولته باستخدام `cucumberOpts.retry`، يظهر العدد على السيناريو. تظل المحاولة الفاشلة مسجّلة، لذا تراها قيم `tracePolicy` المراعية لإعادة المحاولات.
- **خطافات Cucumber الفاشلة.** لا يُفشل الخطاف أي خطوة، لذا يظهر `BeforeAll` أو `AfterAll` الفاشل كصف فاشل ضمن ميزته (ويكون `AfterAll` أسفل السيناريوهات)، ويظهر `Before` أو `After` الفاشل كصف فاشل ضمن سيناريوه، حاملًا خطأ الخطاف. كل خطاف فاشل صفٌّ مستقل، يُعنوَن بموقعه بين الخطافات من النوع نفسه في الميزة أو السيناريو ذاته، سواء نجحت تلك الخطافات أم فشلت: فالخطاف `After` الثاني هو `After #2` حتى لو نجح الأول. عند تشغيل سيناريو مُعاد محاولته مرة أخرى، تغادر الخطافات الفاشلة من المحاولة السابقة الشجرة مع بقية تلك المحاولة. أما خطافات Mocha وJasmine فتُترك لتقارير إطار العمل نفسه.

## لقطة وقت التشغيل {#runtime-snapshot}

تضيف الخدمة الأمر `browser.getSnapshot()` الذي يُرجع شجرة إمكانية وصول قابلة للقراءة بالذكاء الاصطناعي للصفحة الحالية (`text`) إضافةً إلى خريطة `elements` من المراجع القصيرة (`e1`، `e2`، …) إلى المحددات:

```ts
const { text, elements } = await browser.getSnapshot({ inViewportOnly: true })
```

يقرأ الصفحة الحية مباشرةً، دون أي عبء إضافي لوضع التتبّع. تستخدم محدداته دائمًا CSS / XPath المحمولة، لذا قد يختلف محدد النص عن المحدد بلهجة WebdriverIO الذي يعرضه تبويب A11y في مشغّل التتبّع.

## البدء {#getting-started}

1. شغّل اختبارات WebdriverIO الخاصة بك
2. تُفتح واجهة DevTools تلقائيًا في نافذة متصفح خارجية
3. يبدأ تنفيذ الاختبارات فورًا مع عرض مرئي في الوقت الفعلي
4. اعرض معاينة المتصفح المباشرة وتقدّم الاختبارات وتنفيذ الأوامر
5. بعد اكتمال التشغيل الأولي، استخدم أزرار التشغيل لإعادة تشغيل اختبارات أو مجموعات اختبارات بعينها
6. انقر على زر الإيقاف في أي وقت لإنهاء الاختبارات الجارية
7. استكشف الإجراءات والبيانات الوصفية وسجلات وحدة التحكم والشيفرة المصدرية في تبويبات منطقة العمل

## الميزات {#features}

استكشف ميزات WebDriverIO DevTools بالتفصيل:

- **[إعادة تشغيل الاختبارات التفاعلية والعرض المرئي](/docs/devtools/wdio/interactive-test-rerunning)** - معاينات متصفح في الوقت الفعلي مع إعادة تشغيل الاختبارات
- **[الحفظ وإعادة التشغيل (المقارنة)](/docs/devtools/wdio/preserve-and-rerun)** - التقط لقطة لاختبار فاشل، وأعد تشغيله، وقارن بين التشغيلين جنبًا إلى جنب
- **[دعم أطر عمل متعددة](/docs/devtools/wdio/multi-framework-support)** - يعمل مع Mocha وJasmine وCucumber
- **[سجلات وحدة التحكم](/docs/devtools/wdio/console-logs)** - التقط مخرجات وحدة تحكم المتصفح وافحصها
- **[سجلات الشبكة](/docs/devtools/wdio/network-logs)** - راقب استدعاءات API ونشاط الشبكة
- **[البيانات الوصفية](/docs/devtools/wdio/metadata)** - قدرات الجلسة والبيئة والتوقيت لكل جلسة متصفح
- **[TestLens](/docs/devtools/wdio/testlens)** - انتقل إلى الشيفرة المصدرية بتنقّل ذكي في الشيفرة
- **[تسجيل شاشة الجلسة](/docs/devtools/wdio/screencast)** - تسجيل فيديو تلقائي لجلسات المتصفح
- **[وضع التتبّع](/docs/devtools/wdio/trace-mode)** - مسار التقاط دون واجهة ينتج ملف `trace.zip` محمولًا (دون نافذة واجهة)؛ يدعم صيغتَي الإخراج `zip` و`ndjson-directory`، ودقة على مستوى الجلسة/ملف المواصفات/الاختبار، وسياسات احتفاظ مراعية لإعادة المحاولات، و`filmstrip` كثيفًا اختياريًا، وكلها قابلة للعرض في المشغّل الرسمي `show-trace`. يُبلغ `DEVTOOLS_CAPTURE_TIMING=1` عن الأماكن التي يُستهلك فيها وقت الالتقاط؛ راجع [قياس تكلفة الالتقاط](/docs/devtools/wdio/trace-mode#measuring-capture-cost)

## مشغّل التتبّع {#trace-player}

يُفتح التتبّع المسجَّل باستخدام `mode: 'trace'` في المشغّل الرسمي `show-trace` ‏(`npx show-trace path/to/trace.zip`) — مع التنقل الزمني في DOM، وتبويب A11y وطبقة العناصر لاختيار المحددات، وتبويب Transcript مع خيار Copy-for-LLM، وتبويبات Errors / Console / Network / Source، وخط زمني قابل للتمرير (شريط إطارات كثيف، وتداخل Scenario → Step في Cucumber).

راجع صفحة **[مشغّل التتبّع](/docs/devtools/trace-player)** للاطلاع على الشرح الكامل وأدوات العرض المتوافقة الأخرى.

## تقارير Allure {#allure-reporting}

عند وجود `@wdio/allure-reporter` في الإعدادات، تُرفق ملفات وضع التتبّع (ملف zip للتتبّع، إضافةً إلى لقطة الشاشة والفيديو لكل اختبار عند `traceGranularity: 'test'`) بتقرير Allure تلقائيًا، ويُفعَّل `emitArtifactsManifest` تلقائيًا.

راجع **[التكامل مع Allure](/docs/devtools/allure)** للاطلاع على تفاصيل المرفقات وخيارات إسكات الخطوات في أداة التقارير.

## OpenTelemetry {#opentelemetry}

اضبط `otel` لدفع كل محاولة اختبار إلى واجهة OpenTelemetry الخلفية على هيئة span عند انتهاء التشغيل. يتطلب ذلك تثبيت `@wdio/opentelemetry` (حزمة نظيرة اختيارية) ويعمل في وضعَي التتبّع والقياس عن بُعد.

```ts title="wdio.conf.ts"
services: [['devtools', {
    mode: 'trace',
    traceGranularity: 'test',
    otel: { artifactBaseUrl: 'https://bucket.example/traces/run-1', traceZips: true }
}]]
```

تجد إعدادات المُجمِّع وروابط إعادة التشغيل وواجهة سطر الأوامر في صفحة [OpenTelemetry](/docs/devtools/opentelemetry).