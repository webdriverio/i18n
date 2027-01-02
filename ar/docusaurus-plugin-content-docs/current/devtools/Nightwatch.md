---
id: nightwatch
title: أدوات DevTools لـ Nightwatch
description: "أضف واجهة تصحيح الأخطاء DevTools إلى مجموعة اختبارات Nightwatch دون تعديل الاختبارات، واضبط تسجيلات الشاشة والتقاط BiDi ووضع التتبع."
---

محوّل Nightwatch لـ [WebdriverIO DevTools](https://github.com/webdriverio/devtools)، لتصحيح أخطاء اختبارات Nightwatch.js دون تعديلها: لوحة تحكم مباشرة وملفات تتبع قابلة لإعادة التشغيل تتضمن لقطة شاشة لكل خطوة، بالإضافة إلى DOM وطلبات الشبكة ووحدة التحكم في المتصفحات، أو شجرة العناصر في تطبيقات Appium الأصلية.

لمعرفة سبب فشل اختبار ما، سواء على جهازك أو في CI فقط، اتبع [تصحيح أخطاء اختبارات Nightwatch](/docs/devtools/debug-nightwatch-tests). هذه الصفحة هي المرجع لكل إعداد وخيار.

## التثبيت {#installation}

```bash
npm install @wdio/nightwatch-devtools
```

يتطلب Node.js 22.23.4+ أو 24.22.1+ أو 26.15.1+ و Nightwatch 3 أو أحدث. بالنسبة لـ Cucumber، يجب تثبيت `@cucumber/cucumber` في مشروعك؛ إذ يستخدم المحوّل نسختك بدلاً من تضمين نسخة خاصة به.

## الإعداد {#setup}

### Nightwatch القياسي (بأسلوب mocha) {#standard-nightwatch-mocha-style}

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // مطلوب لالتقاط طلبات الشبكة
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

شغّل اختباراتك كالمعتاد - تُفتح واجهة DevTools تلقائياً في نافذة متصفح جديدة:

```bash
nightwatch
```

> لا حاجة لأي تغييرات على ملفات الاختبار.

في الوضع المباشر يبقى التشغيل مفتوحاً بعد انتهاء اختباراتك حتى تتمكن من مراجعة النتائج. أغلق نافذة DevTools لإنهائه، أو اضغط Ctrl+C للخروج مع إبقاء النافذة مفتوحة.

### Cucumber / BDD {#cucumber--bdd}

استورد `cucumberHooksPath` إلى جانب التصدير الرئيسي ومرّره إلى خيار `require` في Cucumber. يسجّل هذا خطافات السيناريو `Before` / `After` وخطافات الخطوات `BeforeStep` / `AfterStep` التي تحاكي سلوك `beforeScenario` / `afterScenario` في خدمة WebdriverIO. ويقوم خطاف `After` يسبق الإنهاء بتفريغ تتبع كل سيناريو بينما لا تزال جلسة المتصفح الخاصة به نشطة.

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
      require: [cucumberHooksPath] // <-- تسجيل خطافات Cucumber الخاصة بـ DevTools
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

## خيارات التكوين {#configuration-options}

| الخيار | النوع | القيمة الافتراضية | الوصف |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | منفذ خادم DevTools الخلفي. يُزاد تلقائياً إذا كان مستخدماً بالفعل. |
| `hostname` | `string` | `'localhost'` | اسم المضيف الذي يرتبط به الخادم الخلفي. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | تسجيل فيديو `.webm` لكل جلسة، في الوضع المباشر فقط. في وضع التتبع استخدم `filmstrip` / `video`. راجع [تسجيل الشاشة](#screencast) أدناه. |
| `bidi` | `boolean` | `false` | تفعيل التقاط WebDriver BiDi لوحدة تحكم المتصفح + استثناءات JS + الشبكة. يتطلب `webSocketUrl: true` في الإمكانات (capabilities) و chromedriver يدعم BiDi. عند الارتباط، يُعطَّل مسار شبكة سجل أداء Chrome لكل أمر حتى لا تتكرر الطلبات. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` يفتح واجهة DevTools؛ `trace` يتخطاها ويكتب أداة قابلة للنقل بدلاً منها؛ [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) يكتب بيان الأدوات (artifacts manifest) فقط، دون تتبع. راجع [وضع التتبع](/docs/devtools/wdio/trace-mode). |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | تخطيط أداة التتبع. ينطبق فقط عند `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | تتبع واحد لكل جلسة / ملف مواصفات / اختبار. القيمة `'test'` تكتب كل واحد إلى `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. ينطبق فقط عند `mode: 'trace'`. راجع [وضع التتبع](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). **تنبيه:** واجهة BDD `describe/it` تنهار إلى شريحة واحدة على مستوى الجلسة (راجع [التقسيم لكل اختبار](#per-test-slicing--the-bdd-describeit-caveat)). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | أي التتبعات يُحتفظ بها. يُستخدم مع `traceGranularity: 'test'`. ينطبق فقط عند `mode: 'trace'`؛ وضبطه خارج وضع التتبع يسجّل تحذيراً. **تنبيه:** فقط `'retain-on-failure'` موثوق في Nightwatch. السياسات الأخرى المعتمدة على إعادة المحاولة تتراجع إليه، لأن `--retries` يعيد تشغيل حالة الاختبار داخلياً دون إعادة إطلاق خطافات الإضافة لكل اختبار. |
| `filmstrip` | `boolean` | `true` | تسجيل شريط أفلام كثيف ومتواصل لتسجيل الشاشة داخل التتبع لتشغيل قابل للتمرير في مشغّل التتبع، وليس مجرد إطار واحد لكل إجراء. يشغّل مسجّل الشاشة (وضع الاستطلاع في Nightwatch) طوال الجلسة. يتخطى المسجّل الاستطلاعي نبضة ما بينما يشغل أمرٌ أو التقاطٌ لكل إجراء برنامجَ التشغيل (وبمجرد أن يصبح أحدث إطار أقدم من ثلاث فترات يستطلع على أي حال، لذا فإن أطول فجوة تقارب ثلاث فترات بالإضافة إلى لقطة شاشة واحدة؛ ولا يحدث ذلك أبداً أثناء نقرة أو كتابة أو التقاط)، ويحتفظ بلقطة شاشة كل التقاط لكل إجراء كإطار، فلا تصطف استطلاعاته أمام الاختبار. ينطبق فقط عند `mode: 'trace'`. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | تخزين أوراق الأنماط والخطوط التي استخدمتها الصفحات، حتى يعيد المشغّل عرضها من الأرشيف بدلاً من الموقع؛ القيمة `'none'` لا تخزن شيئاً. تُعاد الصور دائماً من الموقع. ينطبق فقط عند `mode: 'trace'`. راجع [وضع التتبع](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | لقطة شاشة لكل اختبار. وضع التتبع + `traceGranularity: 'test'` فقط. **إنتاج فقط** — يُكتب ملف PNG إلى مجلد مخرجات التتبع (والبيان عند `emitArtifactsManifest: true`)؛ ولا يُرفق مباشرة بـ Allure (راجع الملاحظة أدناه). |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | شريحة فيديو لكل اختبار، يُحتفظ بها وفق السياسة المحددة (مثل `'retain-on-failure'`). وضع التتبع + `traceGranularity: 'test'` فقط. أي قيمة غير `off` تبدأ مسجّل الشاشة بنفسها — لا **تحتاج** أيضاً إلى `filmstrip` أو `screencast.enabled`. **إنتاج فقط** — يُكتب ملف `.webm` إلى مجلد مخرجات التتبع (والبيان عند `emitArtifactsManifest: true`)؛ ولا يُرفق مباشرة بـ Allure. |
| `emitArtifactsManifest` | `boolean` | `false` | كتابة بيان `devtools-artifacts-<sessionId>.json` (الفهرس العام الذي تستهلكه أدوات التقارير/CI لاكتشاف الأدوات المُنتَجة) بجوار التتبع. **اختياري في Nightwatch** — إذ لا توجد إشارة Allure مباشرة يمكن الكشف التلقائي عنها، لذا على عكس WDIO/Selenium لا يُفعَّل تلقائياً أبداً. ينطبق فقط عند `mode: 'trace'`. |
| `captureAssertions` | `boolean` | `true` | التقاط التأكيدات كصفوف إجراءات في التتبع — `node:assert` بالإضافة إلى `browser.assert`/`browser.verify` الأصلية، بما في ذلك المطابقات المنفية `.not.*`. اضبطه على `false` لإلغاء التفعيل. |
| `recordOrder` | `boolean` | `false` | تسجيل الترتيب الذي تلقّت به كل صفحة إجابات `fetch`/XHR والمؤقتات وإطارات الرسوم المتحركة وأحداث الإدخال، وموقع كل أمر ضمنه (استدعاء إضافي واحد للصفحة لكل أمر)، ويُحفظ مع الاختبار المحفوظ وفي ملفات التتبع. عندها تعيد إعادة تشغيل الشبكة العرض بذلك الترتيب. راجع [تسجيل ترتيب أحداث الصفحة](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | استبدال قيمة حقول كلمات المرور بـ `••••` في الصفحة المعاد عرضها، وحجب ما كُتب فيها وقيم ترويسات `Authorization` و `Proxy-Authorization` و `Cookie` و `Set-Cookie` من صفوف الأوامر والشبكة ووحدة التحكم والتتبع، في الوضع المباشر ووضع التتبع على حد سواء. القيمة `false` تعطّل كليهما ([راجع إخفاء كلمات المرور](/docs/devtools/dashboard#password-masking) و[حجب الأسرار](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | إخفاء نص وقيمة كل عنصر تطابقه محددات CSS هذه، وكل ما بداخله، في الصفحة المعاد عرضها أيضاً. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | قيم تُستبدل بـ `••••` في كل ما تتلقاه لوحة التحكم والتتبع، إضافة إلى كلمات المرور المكتوبة التي يحجبها `maskInputs`: صفوف الأوامر، ووحدة التحكم، والشبكة، و DOM، والمصادر. `{ env: 'NAME' }` يقرأ القيمة من ذلك المتغير عند البدء؛ وتُتجاهل القيمة الأقصر من 4 أحرف مع تحذير ([راجع حجب الأسرار](/docs/devtools/dashboard#secret-redaction)) |

> **الإرفاق المباشر بـ Allure غير مدعوم في Nightwatch.** فأداة التقارير الرسمية `nightwatch-allure` تعمل بعد الانتهاء (لا توجد واجهة إرفاق مباشرة)، والدالة `attachment()` من `allure-js-commons` لا تفعل شيئاً في تشغيل Nightwatch. لذلك تُ*نتَج* أدوات `screenshot` / `video` (ملفات، بالإضافة إلى بيان الأدوات عند `emitArtifactsManifest: true`) في مجلد مخرجات التتبع لكنها لا تُرفق باختبار Allure. التقسيم لكل اختبار — وبالتالي هذه الأدوات — له معنى في واجهتي Cucumber وكائن التصدير (exports-object)؛ أما واجهة BDD `describe/it` فتنهار إلى دقة الجلسة، لذا لا يفعل شرط كل اختبار شيئاً هناك.

```js
globals: nightwatchDevtools({
  port: 3000,
  hostname: 'localhost',
  screencast: { enabled: true },
  bidi: true
})
```

## تسجيل الشاشة {#screencast}

سجّل فيديو `.webm` متواصلاً لجلسة المتصفح. تحصل كل جلسة WebDriver على تسجيلها الخاص: استدعاء `browser.end()` في منتصف التشغيل، أو إنهاء المتصفح لكل سيناريو في Cucumber، يُنهي الفيديو الحالي ويبدأ فيديو جديداً للجلسة التالية. يُنهى التسجيل الأخير في خطاف `after()` الخاص بـ Nightwatch، ويمكن اختيار كل تسجيل من القائمة المنسدلة في تبويب Screencast.

**وضع الاستطلاع فقط.** لا يوفّر Nightwatch منفذاً مستقراً إلى CDP كما يفعل WebdriverIO (`browser.getPuppeteer()`) و Selenium (`driver.createCDPConnection`)، لذا يلتقط تسجيل الشاشة الإطارات عبر طلب لقطة شاشة WebDriver على فترات ثابتة. يمر الطلب مباشرة عبر نقل WebDriver HTTP، متجاوزاً طابور أوامر Nightwatch، فلا ينتظر أبداً خلف أوامر اختبارك. يعمل على كل متصفح يدعمه Nightwatch.

```js
globals: nightwatchDevtools({
  port: 3000,
  screencast: { enabled: true, pollIntervalMs: 200 }
})
```

| الخيار | النوع | القيمة الافتراضية | ملاحظات |
|--------|------|---------|-------|
| `enabled` | `boolean` | `false` | المفتاح الرئيسي. |
| `pollIntervalMs` | `number` | `200` | الفترة بين لقطات الشاشة (ms). قيمة أقل = فيديو أكثر سلاسة، ورحلات ذهاب وإياب أكثر إلى WebDriver. 200 ms ≈ 5 fps. |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | صيغة البكسل لكل إطار المُمرَّرة إلى مُرمِّز ffmpeg قبل الدمج النهائي في `.webm`. في وضع الاستطلاع تُلتقط لقطات الشاشة المصدرية دائماً بصيغة PNG، لذا **لا** يغيّر هذا الالتقاط - بل فقط الصيغة التي يتلقاها المُرمِّز لكل إطار. |
| `maxBufferFrames` | `number` | `2000` | الحد الأقصى للإطارات المحفوظة في الذاكرة. بعد تجاوزه يُخفَّف المخزن المؤقت في مكانه، مع الاحتفاظ بالإطارين الأول والأخير. |
| `maxWidth` / `maxHeight` / `quality` | - | - | خيارات خاصة بـ CDP فقط، تُتجاهل في وضع الاستطلاع. مدرجة للتوافق في البنية مع محوّلي WDIO/Selenium. |

**المتطلبات المسبقة:** `fluent-ffmpeg` (وهو بالفعل اعتمادية وقت تشغيل للحزمة) بالإضافة إلى الملف التنفيذي `ffmpeg` على PATH. macOS: `brew install ffmpeg`. Linux: `apt install ffmpeg`. بدون ffmpeg يظل المسجّل يعمل لكن خطوة الترميز تسجّل تحذيراً وتتخطى كتابة الملف.

**المخرجات:** يُكتب `nightwatch-video-<sessionId>.webm` إلى مجلد `test-results/` بجوار ملف الاختبار الذي تم تشغيله للتو، مع الرجوع إلى مجلد `nightwatch.conf.*`، ثم `process.cwd()`. تُتخطى المجلدات الموجودة تحت `node_modules/`، وإذا لم يكن المجلد المختار قابلاً للكتابة يذهب الملف إلى المجلد المؤقت لنظام التشغيل. يظهر المسار الكامل في سطر سجل Nightwatch `📹 Screencast video: <path>` ويُبث الفيديو أيضاً إلى تبويب Screencast في لوحة التحكم.

للاطلاع على المرجع الكامل لميزة تسجيل الشاشة (دعم المتصفحات، ومسارات المخرجات عبر المحوّلات الثلاثة)، راجع [صفحة تسجيل الشاشة](/docs/devtools/wdio/screencast).

## التقاط BiDi (اختياري) {#bidi-capture-opt-in}

فعّل التقاط WebDriver BiDi لرسائل وحدة تحكم المتصفح واستثناءات JS وطلبات الشبكة. مكافئ للمسار الذي يستخدمه selenium-devtools - إذ يتشارك المحوّلان منطق الارتباط نفسه في `@wdio/devtools-core`.

```js
globals: nightwatchDevtools({
  port: 3000,
  bidi: true
})
```

تحتاج أيضاً إلى `webSocketUrl: true` في الإمكانات حتى يكشف chromedriver فعلياً قناة BiDi:

```js
desiredCapabilities: {
  browserName: 'chrome',
  webSocketUrl: true,                           // ← يفعّل BiDi
  'goog:chromeOptions': { /* ... */ }
}
```

عند ارتباط BiDi، يُعطَّل مسار التقاط الشبكة عبر سجل أداء Chrome لكل أمر حتى لا تظهر الطلبات مرتين في لوحة التحكم. يُدرج استدعاء `fetch` / `XMLHttpRequest` الذي تجريه الصفحة مرة واحدة: صف BiDi الخاص به، مع توقيت برنامج التشغيل وترويساته، يحمل أيضاً أجسام الطلب والاستجابة التي قرأها الترقيع الخاص بالصفحة، والتي لا يبلّغ عنها BiDi. يوضع جسم طلب الاستدعاء المُعاد توجيهه على الصف الذي أُرسل به، وجسم استجابته على صف الصفحة التي وصل إليها. كما يحمل صف تحميل الصفحة أو إرسال النموذج HTML الذي أُجيب به، مقروءاً من المتصفح عبر مُجمِّع بيانات WebDriver BiDi. إذا كان `webSocketUrl` مفقوداً أو كان إصدار chromedriver لا يكشف BiDi، يسجّل الارتباط تحذيراً ويستمر مسار سجل الأداء البديل في العمل. يُدرج المُجمِّع المحقون كل طلب أيضاً، من مصدرين خاصين بالصفحة: استدعاء `fetch` / `XMLHttpRequest` يمر عبر ترقيعه ويحمل الطريقة والترويسات والحالة والجسم، وكل تحميل آخر يأتي من مخزن Resource Timing الخاص بالصفحة مع توقيته وحجمه. في Chrome يقوم سجل الأداء بعد ذلك بترقية صفوف Resource Timing تلك في مكانها بالترويسات والحالة؛ أما في Safari، أو أي جلسة يخدمها Appium، فتبقى كما رأتها الصفحة، دون ترويسات أو أجسام، وفي Safari دون حالة. راجع [سجلات الشبكة](/docs/devtools/wdio/network-logs#without-webdriver-bidi).

**اضبط `webSocketUrl: true` حتى بدون `bidi: true`.** بوجوده، يسجّل المحوّل مُجمِّع الصفحة عند بداية المستند في كل صفحة، فيبقى السفر عبر الزمن في DOM دقيقاً عبر عمليات التنقل. وبدونه، يعود المحوّل إلى حقن المُجمِّع بعد كل عملية تنقل، مما قد يفوّت اللحظات الأولى من الصفحة الجديدة.

## القراءات المباشرة من WebDriver والشبكات البعيدة {#direct-webdriver-reads-and-remote-grids}

بعض القراءات التي تجريها الإضافة تذهب مباشرة إلى برنامج التشغيل عبر نقل WebDriver HTTP بدلاً من المرور بطابور أوامر Nightwatch: مجسّات مُجمِّع الصفحة وعمليات تفريغه، ومجسّات اللقطات لكل إجراء ولقطات الشاشة، ولقطات شاشة التسجيل، وفي الجلسة التي لا تستخدم BiDi، سجل أداء Chrome. فالأمر المُصدَر عبر الطابور أثناء تشغيل أمر اختبار سيصبح جزءاً من ذلك الأمر ويجعل `await` الخاص به يعود قبل انتهائه، لذا لا تنضم هذه القراءات إلى الطابور أبداً ولا تقطع أمر اختبار قبل اكتماله.

تستخدم هذه القراءات الاتصال الذي ضُبط عليه Nightwatch نفسه: https عند ضبط `webdriver.ssl`، أو عندما لا يكون مضبوطاً والمنفذ 443، والمصادقة الأساسية من `webdriver.username` و `webdriver.access_key`. لذلك لا تحتاج الشبكة البعيدة على https أو خلف بيانات اعتماد إلى أي تكوين إضافي للإضافة.

## وضع التتبع {#trace-mode}

مسار التقاط دون واجهة — لا تُفتح نافذة واجهة DevTools. عند نهاية الجلسة يكتب المحوّل ملف `trace-<sessionId>.zip` قابلاً للنقل (أو مجلداً) في مجلد `test-results/` (بجوار مجلد الاختبار / التكوين المحدد)، بالبنية نفسها لأداة تتبع WebdriverIO.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // اختياري؛ الافتراضي 'zip'
})
```

### الدقة و Cucumber {#granularity-and-cucumber}

يحدد `traceGranularity` ما تغطيه الأداة الواحدة — `'session'` (افتراضي)، أو `'spec'`، أو `'test'`.

ينهي Nightwatch المتصفح بعد كل سيناريو Cucumber. يمتد تتبع `'session'` عبر ذلك: ملف zip واحد للتشغيل بأكمله، مع تداخل كل سيناريو تحت الميزة الخاصة به. أما `'test'` فيكتب ملف zip واحداً لكل سيناريو في مجلده الخاص، وهو الموصى به لـ Cucumber — أدوات أصغر، وهي الدقة التي يعتمد عليها الاحتفاظ وفق `tracePolicy`.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceGranularity: 'test'  // تتبع واحد لكل سيناريو Cucumber
})
```

في واجهة BDD `describe/it`، تنهار `'test'` إلى شريحة واحدة على مستوى الجلسة: يشغّل Nightwatch كل `it()` داخلياً ويطلق خطاف الإضافة لكل اختبار مرة واحدة فقط لكل وحدة. ومع ذلك تظل شجرة الإجراءات تعرض كل `it` كمجموعة مستقلة.

في وضع التتبع يُتخطى ربط منفذ الخادم الخلفي ونافذة الواجهة، ويُتجاهل `screencast.enabled` (يُسجَّل تحذير عندما لا يحتاج شيء آخر إلى المسجّل). بدلاً من ذلك يسجّل وضع التتبع `filmstrip` الكثيف افتراضياً، وتظل حقول ضبط تسجيل الشاشة (`pollIntervalMs` و `captureFormat` و `maxBufferFrames`) سارية على ذلك المسجّل. للاطلاع على المرجع الكامل للميزة (محتويات الأداة، والعارض، واختبار الأجهزة المحمولة، ومتى تختار `zip` مقابل `ndjson-directory`)، راجع [صفحة وضع التتبع](/docs/devtools/wdio/trace-mode).

ضبط `DEVTOOLS_CAPTURE_TIMING=1` في تشغيل بوضع التتبع يقيس توقيت كل التقاط لكل إجراء. عند كتابة التتبع، يطبع التشغيل جدولاً لكل مجس إلى stderr ويُلحق السجلات الخام بـ `capture-timing-<pid>.ndjson` بجوار التتبع. إنه يقيس فقط؛ راجع [قياس تكلفة الالتقاط](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

يتشارك Nightwatch خط أنابيب التتبع نفسه مع محوّلي WebdriverIO و Selenium، لذا تكون بنية الأداة متطابقة بغض النظر عن المحوّل الذي أنتجها. يحمل تتبع Nightwatch الالتقاط الكامل لكل إجراء — لقطة شاشة، ولقطة شجرة إمكانية الوصول ذات المسافات البادئة حسب العمق، وقائمة العناصر القابلة للتفاعل، ونص Markdown المُدوَّن — لذا يُفتح في مشغّل `show-trace` مع السفر عبر الزمن في DOM/اللقطات، وتبويبات **A11y** و **Transcript** و **Errors** (الإخفاقات مع الانتقال إلى المصدر)، وتراكب العناصر لاختيار المُحدِّد، و(في Cucumber) تداخل **Feature → Scenario**. تُتتبَّع الخطوات في لوحة التحكم المباشرة لكنها لم تُدمج بعد كمجموعات مستقلة في التتبع. تفضّل المُحدِّدات المنسوخة CSS العادي، الذي يقرأه Nightwatch افتراضياً؛ ولا يعطيك المشغّل XPath إلا عند عدم وجود محدد CSS فريد، مع توضيح `useXpath()` / `locateStrategy: 'xpath'`.

افتح تتبعاً باستخدام الملف التنفيذي `show-trace`، المرفق مع `@wdio/nightwatch-devtools` (دون اعتمادية إضافية):

```sh
npx show-trace test-results/trace-<sessionId>.zip   # في مشروع يثبّت المحوّل
npx show-trace test-results/                        # مجلد من ملفات zip لكل اختبار، مرتبة حسب الاختبار
pnpm show-trace test-results/trace-<sessionId>.zip  # من المستودع الأحادي devtools
```

راجع صفحة [مشغّل التتبع](/docs/devtools/trace-player) للاطلاع على الشرح الكامل واختصارات لوحة المفاتيح.

لفتح تتبع دون تثبيت أي شيء، أو لمشاركة رابط إليه، استخدم [المشغّل المستضاف](/docs/devtools/trace-player#hosted-player) على [trace.webdriver.io](https://trace.webdriver.io): فهو يحلّل ملف zip في تبويب متصفحك ولا يرفع شيئاً، ويفتح ملف zip من عنوان URL باستخدام `?trace=<url>`، ويمكن لـ[الرابط](/docs/devtools/trace-player#links) أن يحدد الإجراء والتبويب اللذين يُفتح عليهما.

### التقسيم لكل اختبار وتنبيه BDD `describe/it` {#per-test-slicing--the-bdd-describeit-caveat}

تحتاج الخيارات الخاصة بكل اختبار — `traceGranularity: 'test'`، وخيارات `tracePolicy` و `screenshot` و `video` المرتبطة به — إلى خطاف لكل اختبار لقطع شريحة كل اختبار. توفّر واجهة **كائن التصدير (بأسلوب mocha)** وواجهة **Cucumber** (خطافات لكل سيناريو) مثل هذا الخطاف، فتحصلان على تقسيم حقيقي لكل اختبار. أما واجهة **BDD `describe/it`** فهي الاستثناء: يشغّل Nightwatch كل `it()` داخلياً ويطلق خطاف الإضافة لكل اختبار مرة واحدة فقط لكل وحدة، لذا تنهار `traceGranularity: 'test'` إلى شريحة واحدة **على مستوى الجلسة** مرتبطة بالاختبار الأول. ويظل بيان الأدوات يُدرج كل حالة اختبار بحالتها الصحيحة؛ فقط ربط الشريحة/الأداة لكل اختبار هو الذي ينهار. ولا تتأثر التتبعات بدقة الجلسة أو ملف المواصفات.

## أمثلة {#examples}

توجد أمثلة عاملة في المجلد `examples/` على المستوى الأعلى من المستودع. ابنِ مساحة العمل مرة واحدة (`pnpm install && pnpm build`)، ثم شغّل من جذر المستودع:

| المجلد | المشغّل | الأمر |
|-----------|--------|---------|
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) | Nightwatch BDD `describe/it` (وضع التتبع افتراضياً؛ `DEVTOOLS_MODE=live` للواجهة) | `pnpm demo:nightwatch` (`pnpm demo:nightwatch:retry` يضيف `--retries 1`) |
| [`examples/nightwatch/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch/cucumber) | Nightwatch + Cucumber | `pnpm --filter @wdio/nightwatch-devtools example:cucumber` |
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) (`nightwatch.mobile.conf.cjs`) | Appium (تطبيق الساعة في Android؛ الإعدادات في iOS مع `DEVTOOLS_MOBILE_PLATFORM=ios`) | `pnpm demo:nightwatch:mobile` |

## الأجهزة المحمولة (Appium) {#mobile-appium}

تُلتقط جلسات Appium في الوضع المباشر ووضع التتبع. عرّف Appium تحت `selenium` مع `use_appium: true` و `start_process: false` و `default_path_prefix: ''`. للتطبيق الأصلي اضبط `browserName: null`؛ وإلا سيملأ Nightwatch القيمة بـ Firefox وسيعامل المحوّل الجلسة على أنها تحتوي على صفحة ويب. اترك `bidi` معطلاً، لأن Appium لا يخدم BiDi. تُلتقط شبكة التطبيق الأصلي عندما يضبط `desiredCapabilities` القيمة `'appium:intercept': true` ويشغّل Appium إضافة appium-interceptor؛ راجع [شبكة التطبيق الأصلي](/docs/devtools/mobile#native-app-network).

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

تسجّل الجلسات الأصلية الأوامر ولقطات الشاشة وبيانات العناصر من شجرة XML الخاصة بالمنصة، دون DOM: في وضع التتبع تُبنى قائمة عناصر كل إجراء وشجرة إمكانية الوصول من مصدر صفحة التطبيق، المقروء بجوار لقطة شاشته، وهو ما يشكّل في iOS معظم تكلفة الالتقاط. يُلتقط عرض الويب (webview) في التطبيق الهجين كما لو كان لا يزال أصلياً. جرّبه باستخدام `pnpm demo:nightwatch:mobile`، مع التشغيل من جذر نسخة مبنية من مستودع devtools (خطوات الإعداد في [تشغيل مثال](/docs/devtools/mobile#running-an-example)). راجع [صفحة اختبار الأجهزة المحمولة](/docs/devtools/mobile) للاطلاع على المرجع الكامل للأجهزة المحمولة.

## الميزات {#features}

يوفّر محوّل Nightwatch تجربة واجهة DevTools نفسها التي يوفرها WebdriverIO. كل ميزة أدناه تُلتقط تلقائياً بالإعداد الأساسي `globals: nightwatchDevtools({ port: 3000 })` — دون تكوين لكل ميزة (تحتاج سجلات الشبكة إضافةً إلى ذلك إلى `'goog:loggingPrefs': { performance: 'ALL' }`، كما هو موضح في [الإعداد](#setup)). تشير الروابط إلى المرجع الكامل لكل ميزة.

- **[إعادة تشغيل الاختبارات التفاعلية والتصوّر](/docs/devtools/wdio/interactive-test-rerunning)** - معاينات مباشرة للمتصفح، ولقطات شاشة لكل أمر، وإعادة تشغيل الاختبار/المجموعة بنقرة واحدة
- **[الحفظ وإعادة التشغيل (المقارنة)](/docs/devtools/wdio/preserve-and-rerun)** - التقط لقطة لاختبار فاشل، وأعد تشغيله، وقارن بين التشغيلين جنباً إلى جنب. تعيد عمليات إعادة التشغيل في Nightwatch إطلاق تكوينك مع ضبط `DEVTOOLS_RERUN_LABEL` وتصفّي وصولاً إلى ذلك الاختبار؛ وتحتاج إلى ملف `nightwatch.conf.*` قابل للاكتشاف، وبدونه تُصدر الإضافة تحذيراً وتكون إعادة التشغيل غير متاحة
- **[دعم أطر عمل متعددة](/docs/devtools/wdio/multi-framework-support)** - المشغّلات القياسية (بأسلوب mocha) و Cucumber/BDD
- **[سجلات وحدة التحكم](/docs/devtools/wdio/console-logs)** - التقاط مخرجات وحدة تحكم المتصفح وفحصها (في الوقت الفعلي مع `bidi: true`)
- **[سجلات الشبكة](/docs/devtools/wdio/network-logs)** - مراقبة استدعاءات API ونشاط الشبكة
- **[البيانات الوصفية](/docs/devtools/wdio/metadata)** - إمكانات الجلسة والبيئة والتوقيت لكل جلسة متصفح
- **[TestLens](/docs/devtools/wdio/testlens)** - الانتقال من أي أمر إلى سطر المصدر الذي أطلقه
- **[تسجيل شاشة الجلسة](/docs/devtools/wdio/screencast)** - تسجيل `.webm` متواصل لجلسة المتصفح
- **[وضع التتبع](/docs/devtools/wdio/trace-mode)** - التقاط دون واجهة ينتج ملف `trace.zip` قابلاً للنقل (دون نافذة واجهة)

تسجيل الشاشة هو الميزة الوحيدة التي لها خيارات خاصة بها (القائمة الكاملة تحت [تسجيل الشاشة](#screencast)):

```js
globals: nightwatchDevtools({ port: 3000, screencast: { enabled: true, pollIntervalMs: 200 } })
```

## القيود {#limitations}

لا يوفّر Nightwatch العمق نفسه من خطافات إطار العمل الذي يوفره WebdriverIO، لذا توجد بعض الاختلافات عن خدمة WDIO DevTools:

| القيد | التفاصيل |
|-----------|--------|
| لا توجد خطافات أوامر أصلية | لا يملك Nightwatch خطاف `beforeCommand` / `afterCommand`. بدلاً من ذلك تُعترض الأوامر عبر غلاف وكيل (proxy) للمتصفح. |
| سياق اختبار محدود | يوفّر `browser.currentTest` بيانات وصفية أقل من سياق مشغّل WDIO؛ وتتطلب أسماء الاختبارات ومسارات الملفات أساليب استدلالية إضافية. |
| تداخل مسطّح للمجموعات | لا يدعم Nightwatch أصلاً كتل `describe` المتداخلة على مستويات متعددة؛ وتُبلّغ الإضافة عن مستويين كحد أقصى. |
| تأخر توفر النتائج | تُعتمد نتائج الاختبار نهائياً فقط في `afterEach`، ولا تكون متاحة في منتصف الاختبار. |
| تسجيل الشاشة في وضع الاستطلاع فقط | على عكس WDIO (دفع CDP عبر `browser.getPuppeteer()`) و Selenium (دفع CDP عبر `driver.createCDPConnection`)، يفتقر Nightwatch إلى منفذ مستقر إلى CDP، لذا تُلتقط الإطارات عبر استطلاع نقطة نهاية لقطة الشاشة في WebDriver. يعمل على كل متصفح يدعمه Nightwatch؛ مع تكلفة صغيرة لكل إطار تتناسب مع فترة الاستطلاع. |
| تقسيم التتبع لكل اختبار (BDD `describe/it`) | تطلق واجهة BDD خطاف الإضافة لكل اختبار مرة واحدة لكل وحدة، لذا تنهار `traceGranularity: 'test'` إلى شريحة واحدة على مستوى الجلسة. تحصل واجهتا كائن التصدير (بأسلوب mocha) و Cucumber على تقسيم حقيقي لكل اختبار. راجع [التقسيم لكل اختبار](#per-test-slicing--the-bdd-describeit-caveat). |
| الاحتفاظ المعتمد على إعادة المحاولة | فقط `tracePolicy: 'retain-on-failure'` موثوق؛ والسياسات الأخرى المعتمدة على إعادة المحاولة تتراجع إليه. |
| انتظارات العناصر لا تُظهر عمليات الاستطلاع | يكون انتظار `waitForElement*` صفاً واحداً لا شيء متداخل تحته: يستطلع Nightwatch العنصر عبر نقله الخاص، الذي لا تراه الإضافة. أما صف `waitUntil` فيضم الأوامر التي أصدرها شرطه. راجع [الانتظارات](/docs/devtools/wdio/trace-mode#waits). |
| الانتظار الذي لم يُشغَّل أبداً يكون صفاً فاشلاً | يضع Nightwatch كل الأوامر في الطابور مسبقاً، لذا فإن الانتظار الموضوع في الطابور خلف `assert` فاشل لا يُشغَّل أبداً. يُغلق صفه في نهاية الاختبار على أنه فاشل، "لم يُشغَّل"، بدلاً من تركه يبدو وكأنه نجح. |
| أدوات تتبع للإنتاج فقط | تُكتب ملفات `screenshot` / `video` لكل اختبار إلى مجلد مخرجات التتبع (والبيان عند `emitArtifactsManifest: true`) لكنها لا تُرفق مباشرة بـ Allure — إذ لا يملك Nightwatch واجهة إرفاق Allure مباشرة. |

يبلغ التكافؤ العام في الميزات مع خدمة WebdriverIO DevTools حوالي **80-90%**.