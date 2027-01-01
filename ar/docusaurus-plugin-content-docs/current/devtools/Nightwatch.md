---
id: nightwatch
title: أدوات DevTools لـ Nightwatch
description: "أضف واجهة تصحيح الأخطاء DevTools إلى مجموعة اختبارات Nightwatch دون تعديل الاختبارات، واضبط تسجيلات الشاشة والتقاط BiDi ووضع التتبع."
---

محوِّل Nightwatch لـ [WebdriverIO DevTools](https://github.com/webdriverio/devtools)، لتصحيح أخطاء اختبارات Nightwatch.js دون تعديلها. يوفّر لوحة تحكم مباشرة وملفات تتبع قابلة لإعادة التشغيل تضم لقطة شاشة لكل خطوة، إضافةً إلى DOM وطلبات الشبكة ووحدة التحكم في المتصفحات، أو شجرة العناصر في تطبيقات Appium الأصلية.

لمعرفة سبب فشل اختبار ما، سواء على جهازك أو في CI فقط، اتبع [تصحيح أخطاء اختبارات Nightwatch](/docs/devtools/debug-nightwatch-tests). هذه الصفحة هي المرجع لكل طرق الإعداد والخيارات.

## التثبيت

```bash
npm install @wdio/nightwatch-devtools
```

يتطلب Node.js بالإصدار 22.23.4+ أو 24.22.1+ أو 26.12.1+، وNightwatch 3 أو أحدث. لاستخدام Cucumber يجب تثبيت `@cucumber/cucumber` في مشروعك، إذ يستخدم المحوِّل نسختك بدلاً من تضمين نسخة خاصة به.

## الإعداد

### Nightwatch القياسي (بأسلوب mocha)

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

شغّل اختباراتك كالمعتاد، وستُفتح واجهة DevTools تلقائياً في نافذة متصفح جديدة:

```bash
nightwatch
```

> لا حاجة لأي تغييرات في ملفات الاختبار.

في الوضع المباشر يبقى التشغيل مفتوحاً بعد انتهاء اختباراتك لتتمكن من مراجعة النتائج. أغلق نافذة DevTools لإنهائه، أو اضغط Ctrl+C للخروج مع إبقاء النافذة مفتوحة.

### Cucumber / BDD

استورد `cucumberHooksPath` إلى جانب التصدير الرئيسي ومرّره إلى خيار `require` في Cucumber. يسجّل ذلك خطافات السيناريو `Before` / `After` وخطافات الخطوات `BeforeStep` / `AfterStep` التي تحاكي سلوك `beforeScenario` / `afterScenario` في خدمة WebdriverIO. ويقوم خطاف `After` يعمل قبل الإغلاق بحفظ تتبع كل سيناريو بينما لا تزال جلسة المتصفح الخاصة به نشطة.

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
      require: [cucumberHooksPath] // <-- تسجيل خطافات DevTools الخاصة بـ Cucumber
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

## خيارات الإعداد

| الخيار | النوع | القيمة الافتراضية | الوصف |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | المنفذ الخاص بخادم DevTools الخلفي. يُزاد تلقائياً إذا كان مستخدماً بالفعل. |
| `hostname` | `string` | `'localhost'` | اسم المضيف الذي يرتبط به الخادم الخلفي. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | تسجيل فيديو `.webm` لكل جلسة، في الوضع المباشر فقط. في وضع التتبع استخدم `filmstrip` / `video`. راجع [تسجيل الشاشة](#screencast) أدناه. |
| `bidi` | `boolean` | `false` | تفعيل التقاط WebDriver BiDi لوحدة تحكم المتصفح + استثناءات JS + الشبكة. يتطلب `webSocketUrl: true` في الإمكانيات (capabilities) وإصدار chromedriver يدعم BiDi. عند الاتصال، يُعطَّل مسار الشبكة المعتمد على سجل أداء Chrome لكل أمر حتى لا تتكرر الطلبات. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` يفتح واجهة DevTools؛ و`trace` يتخطاها ويكتب ملفاً محمولاً بدلاً منها؛ و[`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) يكتب بيان الملفات فقط دون تتبع. راجع [وضع التتبع](/docs/devtools/wdio/trace-mode). |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | بنية ملف التتبع. ينطبق فقط عند `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | تتبع واحد لكل جلسة / ملف مواصفات / اختبار. القيمة `'test'` تكتب كل تتبع إلى `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. ينطبق فقط عند `mode: 'trace'`. راجع [وضع التتبع](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). **تنبيه:** واجهة BDD `describe/it` تنكمش إلى شريحة واحدة على مستوى الجلسة (راجع [التقسيم لكل اختبار](#per-test-slicing--the-bdd-describeit-caveat)). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | أي التتبعات يُحتفظ بها. يُستخدم مع `traceGranularity: 'test'`. ينطبق فقط عند `mode: 'trace'`؛ وضبطه خارج وضع التتبع يسجّل تحذيراً. **تنبيه:** القيمة `'retain-on-failure'` وحدها موثوقة في Nightwatch. السياسات الأخرى المرتبطة بإعادة المحاولة تتراجع إليها، لأن `--retries` يعيد تشغيل حالة الاختبار داخلياً دون إعادة إطلاق خطافات الإضافة الخاصة بكل اختبار. |
| `filmstrip` | `boolean` | `true` | تسجيل شريط لقطات شاشة كثيف ومتواصل داخل التتبع لتشغيل قابل للتمرير في مشغّل التتبع، لا إطاراً واحداً لكل إجراء فقط. يشغّل مسجّل الشاشة (وضع الاستطلاع في Nightwatch) طوال الجلسة. يتخطى مسجّل الاستطلاع دورةً ما دام أمرٌ أو التقاطٌ خاص بإجراء يشغل برنامج التشغيل (وحين يصبح عمر أحدث إطار ثلاث فترات يستطلع على أي حال، فتكون أطول فجوة نحو ثلاث فترات زائد لقطة شاشة واحدة؛ ولا يحدث ذلك أبداً أثناء نقرة أو كتابة أو التقاط)، ويحتفظ بلقطة الشاشة الخاصة بكل التقاط إجراء كإطار، فلا تصطف طلبات الاستطلاع أمام الاختبار. ينطبق فقط عند `mode: 'trace'`. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | تخزين أوراق الأنماط والخطوط التي استخدمتها الصفحات، ليعيد المشغّل عرضها من الأرشيف بدلاً من الموقع؛ والقيمة `'none'` لا تخزّن شيئاً. الصور تُعرض دائماً من الموقع. ينطبق فقط عند `mode: 'trace'`. راجع [وضع التتبع](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | لقطة شاشة لكل اختبار. في وضع التتبع + `traceGranularity: 'test'` فقط. **إنتاج فقط** — يُكتب ملف PNG إلى مجلد مخرجات التتبع (وإلى البيان عند `emitArtifactsManifest: true`)؛ ولا يُرفق مضمَّناً في Allure (راجع الملاحظة أدناه). |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | شريحة فيديو لكل اختبار، يُحتفظ بها وفق السياسة المحددة (مثل `'retain-on-failure'`). في وضع التتبع + `traceGranularity: 'test'` فقط. أي قيمة غير `off` تشغّل مسجّل الشاشة بنفسها — **لا** تحتاج أيضاً إلى `filmstrip` أو `screencast.enabled`. **إنتاج فقط** — يُكتب ملف `.webm` إلى مجلد مخرجات التتبع (وإلى البيان عند `emitArtifactsManifest: true`)؛ ولا يُرفق مضمَّناً في Allure. |
| `emitArtifactsManifest` | `boolean` | `false` | كتابة البيان `devtools-artifacts-<sessionId>.json` (الفهرس العام الذي تستهلكه أدوات التقارير/CI لاكتشاف الملفات المنتَجة) بجوار التتبع. **اختياري في Nightwatch** — إذ لا توجد إشارة Allure مباشرة يُكتشف على أساسها تلقائياً، لذا على عكس WDIO/Selenium لا يُفعَّل تلقائياً أبداً. ينطبق فقط عند `mode: 'trace'`. |
| `captureAssertions` | `boolean` | `true` | التقاط التأكيدات كصفوف إجراءات في التتبع — `node:assert` إضافةً إلى `browser.assert`/`browser.verify` الأصليين، بما في ذلك المطابقات المنفية `.not.*`. اضبطه على `false` لإلغاء التفعيل. |
| `recordOrder` | `boolean` | `false` | تسجيل الترتيب الذي تلقّت به كل صفحة استجابات `fetch`/XHR والمؤقتات وإطارات الحركة وأحداث الإدخال، وموضع كل أمر فيه (استدعاء إضافي واحد للصفحة لكل أمر)، ويُحفظ مع الاختبار المحفوظ وفي ملفات التتبع. عندها تعيد إعادة تشغيل الشبكة العرض بذلك الترتيب. راجع [تسجيل ترتيب أحداث الصفحة](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | استبدال قيمة حقول كلمات المرور بـ `••••` في الصفحة المعاد عرضها، وحجب ما كُتب فيها وقيم الترويسات `Authorization` و`Proxy-Authorization` و`Cookie` و`Set-Cookie` من صفوف الأوامر والشبكة ووحدة التحكم والتتبع، في الوضع المباشر ووضع التتبع على حد سواء. القيمة `false` تعطّل الأمرين ([راجع إخفاء كلمات المرور](/docs/devtools/dashboard#password-masking) و[حجب الأسرار](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | إخفاء نص وقيمة كل عنصر يطابقه محددو CSS هؤلاء، وكل ما بداخله أيضاً، في الصفحة المعاد عرضها. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | قيم تُستبدل بـ `••••` في كل ما تتلقاه لوحة التحكم والتتبع، إضافةً إلى كلمات المرور المكتوبة التي يحجبها `maskInputs`: صفوف الأوامر، ووحدة التحكم، والشبكة، وDOM، والمصادر. `{ env: 'NAME' }` يقرأ القيمة من ذلك المتغير عند البدء؛ وتُتجاهل القيمة التي يقل طولها عن 4 أحرف مع تحذير ([راجع حجب الأسرار](/docs/devtools/dashboard#secret-redaction)) |

> **الإرفاق المضمَّن في Allure غير مدعوم في Nightwatch.** فأداة التقارير الرسمية `nightwatch-allure` تعمل لاحقاً (لا توجد واجهة برمجية للإرفاق المباشر)، ودالة `attachment()` في `allure-js-commons` لا تفعل شيئاً في تشغيل Nightwatch. لذا *تُنتَج* ملفات `screenshot` / `video` (ملفات، إضافةً إلى بيان الملفات عند `emitArtifactsManifest: true`) في مجلد مخرجات التتبع لكنها لا تُرفق باختبار Allure. التقسيم لكل اختبار — وبالتالي هذه الملفات — له معنى في واجهتي Cucumber وexports-object؛ أما واجهة BDD `describe/it` فتنكمش إلى مستوى الجلسة، لذا لا يفعل شرط كل اختبار شيئاً هناك.

```js
globals: nightwatchDevtools({
  port: 3000,
  hostname: 'localhost',
  screencast: { enabled: true },
  bidi: true
})
```

## تسجيل الشاشة

سجّل فيديو `.webm` متواصلاً لجلسة المتصفح. تحصل كل جلسة WebDriver على تسجيلها الخاص: استدعاء `browser.end()` في منتصف التشغيل، أو إغلاق المتصفح لكل سيناريو في Cucumber، يُنهي الفيديو الحالي ويبدأ فيديو جديداً للجلسة التالية. يُنهى التسجيل الأخير في خطاف `after()` الخاص بـ Nightwatch، ويمكن اختيار كل تسجيل من القائمة المنسدلة في تبويب Screencast.

**وضع الاستطلاع فقط.** لا يوفّر Nightwatch منفذاً مستقراً إلى CDP كما يفعل WebdriverIO (`browser.getPuppeteer()`) وSelenium (`driver.createCDPConnection`)، لذا يلتقط مسجّل الشاشة الإطارات عبر طلب لقطة شاشة WebDriver على فترات ثابتة. يمر الطلب مباشرةً عبر نقل WebDriver HTTP متجاوزاً طابور أوامر Nightwatch، فلا ينتظر أبداً خلف أوامر اختبارك. يعمل على كل متصفح يدعمه Nightwatch.

```js
globals: nightwatchDevtools({
  port: 3000,
  screencast: { enabled: true, pollIntervalMs: 200 }
})
```

| الخيار | النوع | القيمة الافتراضية | ملاحظات |
|--------|------|---------|-------|
| `enabled` | `boolean` | `false` | المفتاح الرئيسي. |
| `pollIntervalMs` | `number` | `200` | الفترة بين لقطات الشاشة (بالمللي ثانية). قيمة أقل = فيديو أكثر سلاسة وعدد أكبر من رحلات WebDriver ذهاباً وإياباً. 200 ms ≈ 5 إطارات في الثانية. |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | صيغة البكسل لكل إطار التي تُسلَّم إلى مُرمِّز ffmpeg قبل الدمج النهائي في `.webm`. في وضع الاستطلاع تُلتقط لقطات المصدر دائماً بصيغة PNG، لذا **لا** يغيّر هذا الالتقاط - بل الصيغة التي يتلقاها المُرمِّز لكل إطار فقط. |
| `maxBufferFrames` | `number` | `2000` | الحد الأقصى للإطارات المحفوظة في الذاكرة. بعد تجاوزه يُخفَّف المخزن المؤقت في مكانه مع الإبقاء على الإطارين الأول والأخير. |
| `maxWidth` / `maxHeight` / `quality` | - | - | خيارات خاصة بـ CDP فقط، وتُتجاهل في وضع الاستطلاع. مُدرجة للتوافق في البنية مع محوِّلي WDIO/Selenium. |

**المتطلبات المسبقة:** `fluent-ffmpeg` (وهو بالفعل اعتمادية تشغيل للحزمة) إضافةً إلى الملف التنفيذي `ffmpeg` في PATH. على macOS: `brew install ffmpeg`. على Linux: `apt install ffmpeg`. بدون ffmpeg يظل المسجّل يعمل لكن خطوة الترميز تسجّل تحذيراً وتتخطى كتابة الملف.

**المخرجات:** يُكتب `nightwatch-video-<sessionId>.webm` إلى مجلد `test-results/` بجوار ملف الاختبار الذي انتهى تشغيله للتو، وإن تعذّر ذلك فإلى مجلد `nightwatch.conf.*`، ثم `process.cwd()`. تُتخطى المجلدات الموجودة تحت `node_modules/`، وإذا لم يكن المجلد المختار قابلاً للكتابة يذهب الملف إلى مجلد الملفات المؤقتة في نظام التشغيل. يظهر المسار الكامل في سطر سجل Nightwatch `📹 Screencast video: <path>`، كما يُبث الفيديو إلى تبويب Screencast في لوحة التحكم.

للاطلاع على المرجع الكامل لميزة تسجيل الشاشة (دعم المتصفحات، ومسارات المخرجات عبر المحوِّلات الثلاثة)، راجع [صفحة Screencast](/docs/devtools/wdio/screencast).

## التقاط BiDi (اختياري)

فعّل التقاط WebDriver BiDi لرسائل وحدة تحكم المتصفح واستثناءات JS وطلبات الشبكة. وهو مكافئ للمسار الذي يستخدمه selenium-devtools - إذ يتشارك المحوِّلان منطق الاتصال نفسه في `@wdio/devtools-core`.

```js
globals: nightwatchDevtools({
  port: 3000,
  bidi: true
})
```

تحتاج أيضاً إلى `webSocketUrl: true` في الإمكانيات حتى يكشف chromedriver فعلياً قناة BiDi:

```js
desiredCapabilities: {
  browserName: 'chrome',
  webSocketUrl: true,                           // ← يفعّل BiDi
  'goog:chromeOptions': { /* ... */ }
}
```

عند اتصال BiDi، يُعطَّل مسار التقاط الشبكة المعتمد على سجل أداء Chrome لكل أمر حتى لا تظهر الطلبات مرتين في لوحة التحكم. يُدرج استدعاء `fetch` / `XMLHttpRequest` الذي تجريه الصفحة مرة واحدة: صفه في BiDi، بتوقيت برنامج التشغيل وترويساته، يحمل أيضاً أجسام الطلب والاستجابة التي قرأتها الرقعة الخاصة بالصفحة، وهي ما لا يبلّغ عنه BiDi. يوضع جسم طلب الاستدعاء المُعاد توجيهه على الصف الذي أُرسل به، وجسم استجابته على صف الصفحة التي انتهى إليها. كما يحمل صف تحميل الصفحة أو إرسال النموذج محتوى HTML الذي أُجيب به، مقروءاً من المتصفح عبر مُجمِّع بيانات WebDriver BiDi. إذا كان `webSocketUrl` مفقوداً أو كان إصدار chromedriver لا يكشف BiDi، يسجّل الاتصال تحذيراً ويستمر البديل المعتمد على سجل الأداء في العمل. كذلك يُدرج المُجمِّع المحقون كل طلب، من مصدرين خاصين بالصفحة: يمر استدعاء `fetch` / `XMLHttpRequest` عبر رقعته ويحمل الطريقة والترويسات والحالة والجسم، وكل تحميل آخر يأتي من مخزن Resource Timing الخاص بالصفحة مع توقيته وحجمه. على Chrome يحدّث سجل الأداء بعد ذلك صفوف Resource Timing هذه في مكانها بالترويسات والحالة؛ أما على Safari، أو في أي جلسة يخدمها Appium، فتبقى كما رأتها الصفحة، دون ترويسات أو أجسام، ودون حالة على Safari. راجع [سجلات الشبكة](/docs/devtools/wdio/network-logs#without-webdriver-bidi).

**اضبط `webSocketUrl: true` حتى دون `bidi: true`.** بوجوده يسجّل المحوِّل مُجمِّع الصفحة عند بداية المستند في كل صفحة، فيبقى التنقل الزمني في DOM دقيقاً عبر عمليات التنقل. وبدونه يلجأ المحوِّل إلى حقن المُجمِّع بعد كل عملية تنقل، مما قد يفوّت اللحظات الأولى من الصفحة الجديدة.

## القراءات المباشرة من WebDriver والشبكات البعيدة (grids)

بعض القراءات التي تجريها الإضافة تذهب مباشرةً إلى برنامج التشغيل عبر نقل WebDriver HTTP بدلاً من المرور بطابور أوامر Nightwatch: استطلاعات مُجمِّع الصفحة وتفريغاته، واستطلاعات اللقطات ولقطات الشاشة الخاصة بكل إجراء، ولقطات شاشة مسجّل الشاشة، وسجل أداء Chrome في الجلسات التي لا تستخدم BiDi. فالأمر الصادر عبر الطابور أثناء تشغيل أمر اختبار سيصبح جزءاً من ذلك الأمر ويجعل `await` الخاص به يعود قبل انتهائه، لذا لا تنضم هذه القراءات إلى الطابور أبداً ولا تقطع أمر اختبار قبل اكتماله.

تستخدم هذه القراءات الاتصال نفسه الذي ضُبط به Nightwatch: https عند ضبط `webdriver.ssl`، أو عندما لا يكون مضبوطاً والمنفذ 443، والمصادقة الأساسية من `webdriver.username` و`webdriver.access_key`. لذلك لا تحتاج الشبكة البعيدة على https أو خلف بيانات اعتماد إلى أي إعداد إضافي للإضافة.

## وضع التتبع

مسار التقاط بدون واجهة — لا تُفتح نافذة واجهة DevTools. عند نهاية الجلسة يكتب المحوِّل ملفاً محمولاً `trace-<sessionId>.zip` (أو مجلداً) في مجلد `test-results/` (بجوار مجلد الاختبار / الإعداد المحدد)، بالبنية نفسها لملف تتبع WebdriverIO.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // اختياري؛ الافتراضي 'zip'
})
```

### مستوى التقسيم وCucumber

يحدد `traceGranularity` ما يغطيه الملف الواحد — `'session'` (الافتراضي) أو `'spec'` أو `'test'`.

يغلق Nightwatch المتصفح بعد كل سيناريو Cucumber. يمتد تتبع `'session'` عبر ذلك: ملف zip واحد للتشغيل كله، مع تداخل كل سيناريو تحت الميزة الخاصة به. أما `'test'` فيكتب ملف zip واحداً لكل سيناريو في مجلده الخاص، وهو الموصى به لـ Cucumber — ملفات أصغر، وهو المستوى الذي تعتمد عليه سياسة الاحتفاظ `tracePolicy`.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceGranularity: 'test'  // تتبع واحد لكل سيناريو Cucumber
})
```

في واجهة BDD `describe/it`، تنكمش `'test'` إلى شريحة واحدة على مستوى الجلسة: إذ يشغّل Nightwatch كل `it()` داخلياً ويطلق خطاف الإضافة الخاص بكل اختبار مرة واحدة فقط لكل وحدة. ومع ذلك تظل شجرة الإجراءات تعرض كل `it` كمجموعة مستقلة.

في وضع التتبع يُتخطى ربط منفذ الخادم الخلفي ونافذة الواجهة، ويُتجاهل `screencast.enabled` (ويُسجَّل تحذير حين لا يحتاج شيء آخر إلى المسجّل). بدلاً من ذلك يسجّل وضع التتبع شريط اللقطات الكثيف `filmstrip` افتراضياً، وتظل حقول ضبط تسجيل الشاشة (`pollIntervalMs` و`captureFormat` و`maxBufferFrames`) سارية على ذلك المسجّل. للاطلاع على المرجع الكامل للميزة (محتويات الملف، والعارض، واختبار الأجهزة المحمولة، ومتى تختار `zip` مقابل `ndjson-directory`)، راجع [صفحة وضع التتبع](/docs/devtools/wdio/trace-mode).

يقيس `DEVTOOLS_CAPTURE_TIMING=1` في تشغيل بوضع التتبع زمن كل التقاط خاص بإجراء. عند كتابة التتبع، يطبع التشغيل جدولاً لكل استطلاع إلى stderr ويُلحق السجلات الخام بالملف `capture-timing-<pid>.ndjson` بجوار التتبع. إنه يقيس فقط؛ راجع [قياس تكلفة الالتقاط](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

يتشارك Nightwatch خط معالجة التتبع نفسه مع محوِّلي WebdriverIO وSelenium، لذا تكون بنية الملف متطابقة بصرف النظر عن المحوِّل الذي أنتجه. يحمل تتبع Nightwatch الالتقاط الكامل لكل إجراء — لقطة شاشة، ولقطة شجرة إمكانية الوصول ذات المسافات البادئة حسب العمق، وقائمة العناصر القابلة للتفاعل، ونص Markdown المكتوب — لذا يُفتح في مشغّل `show-trace` مع التنقل الزمني في DOM/اللقطات، وتبويبات **A11y** و**Transcript** و**Errors** (الإخفاقات مع الانتقال إلى المصدر)، وطبقة العناصر لاختيار المحدِّد، و(في Cucumber) تداخل **Feature → Scenario**. تُتتبَّع الخطوات في لوحة التحكم المباشرة لكنها لم تُدرج بعد كمجموعات مستقلة في التتبع. تفضّل المحدِّدات المنسوخة CSS البسيط، الذي يقرؤه Nightwatch افتراضياً؛ ولا يعطيك المشغّل XPath إلا عند عدم وجود محدِّد CSS فريد، مع تعليق يوضح `useXpath()` / `locateStrategy: 'xpath'`.

افتح التتبع باستخدام الأمر التنفيذي `show-trace`، المرفق مع `@wdio/nightwatch-devtools` (دون اعتمادية إضافية):

```sh
npx show-trace test-results/trace-<sessionId>.zip   # في مشروع يثبّت المحوِّل
npx show-trace test-results/                        # مجلد من ملفات zip لكل اختبار، مُدرجة حسب الاختبار
pnpm show-trace test-results/trace-<sessionId>.zip  # من المستودع الأحادي devtools
```

راجع صفحة [مشغّل التتبع](/docs/devtools/trace-player) للاطلاع على الشرح الكامل واختصارات لوحة المفاتيح.

لفتح تتبع دون تثبيت أي شيء، أو لمشاركة رابط إليه، استخدم [المشغّل المستضاف](/docs/devtools/trace-player#hosted-player) على [trace.webdriver.io](https://trace.webdriver.io): فهو يحلل ملف zip داخل تبويب متصفحك ولا يرفع أي شيء، ويفتح ملف zip من عنوان URL عبر `?trace=<url>`، ويمكن أن يحدد [الرابط](/docs/devtools/trace-player#links) الإجراء والتبويب اللذين يُفتح عليهما.

### التقسيم لكل اختبار وتنبيه BDD `describe/it`

تحتاج الخيارات الخاصة بكل اختبار — `traceGranularity: 'test'`، وخيارات `tracePolicy` و`screenshot` و`video` المرتبطة به — إلى خطاف لكل اختبار لقطع شريحة كل اختبار. تكشف واجهة **exports-object (بأسلوب mocha)** وواجهة **Cucumber** (خطافات لكل سيناريو) مثل هذا الخطاف، فتحصلان على تقسيم حقيقي لكل اختبار. أما واجهة **BDD `describe/it`** فهي الاستثناء: يشغّل Nightwatch كل `it()` داخلياً ويطلق خطاف الإضافة الخاص بكل اختبار مرة واحدة فقط لكل وحدة، لذا تنكمش `traceGranularity: 'test'` إلى شريحة واحدة **على مستوى الجلسة** مرتبطة بأول اختبار. يظل بيان الملفات يُدرج كل حالة اختبار بحالتها الصحيحة؛ ولا ينكمش إلا ربط الشريحة/الملف لكل اختبار. أما التتبعات على مستوى الجلسة والمواصفات فلا تتأثر.

## أمثلة

توجد أمثلة عاملة في مجلد `examples/` في المستوى الأعلى من المستودع. ابنِ مساحة العمل مرة واحدة (`pnpm install && pnpm build`)، ثم شغّل من جذر المستودع:

| المجلد | المشغّل | الأمر |
|-----------|--------|---------|
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) | Nightwatch BDD `describe/it` (وضع التتبع افتراضياً؛ و`DEVTOOLS_MODE=live` للواجهة) | `pnpm demo:nightwatch` (الأمر `pnpm demo:nightwatch:retry` يضيف `--retries 1`) |
| [`examples/nightwatch/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch/cucumber) | Nightwatch + Cucumber | `pnpm --filter @wdio/nightwatch-devtools example:cucumber` |
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) (`nightwatch.mobile.conf.cjs`) | Appium (تطبيق Clock على Android؛ وتطبيق Settings على iOS مع `DEVTOOLS_MOBILE_PLATFORM=ios`) | `pnpm demo:nightwatch:mobile` |

## الأجهزة المحمولة (Appium)

تُلتقط جلسات Appium في الوضع المباشر ووضع التتبع. عرّف Appium تحت `selenium` مع `use_appium: true` و`start_process: false` و`default_path_prefix: ''`. للتطبيق الأصلي اضبط `browserName: null`؛ وإلا فسيملأ Nightwatch القيمة بـ Firefox وسيعامل المحوِّل الجلسة كأن لها صفحة ويب. اترك `bidi` معطلاً، لأن Appium لا يخدم BiDi. تُلتقط شبكة التطبيق الأصلي عندما يضبط `desiredCapabilities` القيمة `'appium:intercept': true` ويشغّل Appium إضافة appium-interceptor؛ راجع [شبكة التطبيق الأصلي](/docs/devtools/mobile#native-app-network).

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

تسجّل الجلسات الأصلية الأوامر ولقطات الشاشة وبيانات العناصر من شجرة XML الخاصة بالمنصة، دون DOM: في وضع التتبع تُبنى قائمة عناصر كل إجراء وشجرة إمكانية الوصول من مصدر صفحة التطبيق، المقروء بجوار لقطة الشاشة، وهو ما يمثّل على iOS معظم تكلفة الالتقاط. يُلتقط عرض الويب (webview) في التطبيق الهجين كما لو كان لا يزال أصلياً. جرّبه باستخدام `pnpm demo:nightwatch:mobile`، من جذر نسخة مبنية من مستودع devtools (خطوات الإعداد في [تشغيل مثال](/docs/devtools/mobile#running-an-example)). راجع [صفحة اختبار الأجهزة المحمولة](/docs/devtools/mobile) للمرجع الكامل الخاص بالأجهزة المحمولة.

## الميزات

يوفّر محوِّل Nightwatch تجربة واجهة DevTools نفسها التي يوفرها WebdriverIO. تُلتقط كل ميزة أدناه تلقائياً بالإعداد الأساسي `globals: nightwatchDevtools({ port: 3000 })` — دون إعداد خاص لكل ميزة (تحتاج سجلات الشبكة إضافةً إلى ذلك إلى `'goog:loggingPrefs': { performance: 'ALL' }`، الموضح في [الإعداد](#setup)). تؤدي الروابط إلى المرجع الكامل لكل ميزة.

- **[إعادة تشغيل الاختبارات تفاعلياً وتصوّرها](/docs/devtools/wdio/interactive-test-rerunning)** - معاينات مباشرة للمتصفح، ولقطات شاشة لكل أمر، وإعادة تشغيل الاختبار/المجموعة بنقرة واحدة
- **[الحفظ وإعادة التشغيل (المقارنة)](/docs/devtools/wdio/preserve-and-rerun)** - التقط لقطة لاختبار فاشل، وأعد تشغيله، وقارن التشغيلين جنباً إلى جنب. تعيد عمليات إعادة التشغيل في Nightwatch إطلاق إعدادك مع ضبط `DEVTOOLS_RERUN_LABEL` وتصفّي وصولاً إلى ذلك الاختبار؛ وتحتاج إلى ملف `nightwatch.conf.*` قابل للاكتشاف، وبدونه تُصدر الإضافة تحذيراً وتصبح إعادة التشغيل غير متاحة
- **[دعم أطر عمل متعددة](/docs/devtools/wdio/multi-framework-support)** - المشغّلات القياسية (بأسلوب mocha) وCucumber/BDD
- **[سجلات وحدة التحكم](/docs/devtools/wdio/console-logs)** - التقاط مخرجات وحدة تحكم المتصفح وفحصها (بشكل لحظي مع `bidi: true`)
- **[سجلات الشبكة](/docs/devtools/wdio/network-logs)** - مراقبة استدعاءات API ونشاط الشبكة
- **[البيانات الوصفية](/docs/devtools/wdio/metadata)** - إمكانيات الجلسة والبيئة والتوقيت لكل جلسة متصفح
- **[TestLens](/docs/devtools/wdio/testlens)** - الانتقال من أي أمر إلى سطر المصدر الذي أطلقه
- **[تسجيل شاشة الجلسة](/docs/devtools/wdio/screencast)** - تسجيل `.webm` متواصل لجلسة المتصفح
- **[وضع التتبع](/docs/devtools/wdio/trace-mode)** - التقاط بدون واجهة ينتج ملف `trace.zip` محمولاً (دون نافذة واجهة)

تسجيل الشاشة هو الميزة الوحيدة التي لها خيارات خاصة بها (القائمة الكاملة تحت [تسجيل الشاشة](#screencast)):

```js
globals: nightwatchDevtools({ port: 3000, screencast: { enabled: true, pollIntervalMs: 200 } })
```

## القيود

لا يوفر Nightwatch العمق نفسه من خطافات إطار العمل الذي يوفره WebdriverIO، لذا توجد بعض الاختلافات عن خدمة WDIO DevTools:

| القيد | التفاصيل |
|-----------|--------|
| لا توجد خطافات أوامر أصلية | لا يملك Nightwatch خطاف `beforeCommand` / `afterCommand`. بدلاً من ذلك تُعترض الأوامر عبر غلاف وكيل (proxy) للمتصفح. |
| سياق اختبار محدود | يوفّر `browser.currentTest` بيانات وصفية أقل من سياق مشغّل WDIO؛ وتتطلب أسماء الاختبارات ومسارات الملفات أساليب استدلالية إضافية. |
| تداخل مسطّح للمجموعات | لا يدعم Nightwatch أصلاً كتل `describe` المتداخلة على مستويات متعددة؛ وتُبلّغ الإضافة عن مستويين كحد أقصى. |
| تأخر توفر النتائج | لا تُعتمد نتائج الاختبار نهائياً إلا في `afterEach`، ولا تتوفر في منتصف الاختبار. |
| تسجيل الشاشة في وضع الاستطلاع فقط | على عكس WDIO (دفع CDP عبر `browser.getPuppeteer()`) وSelenium (دفع CDP عبر `driver.createCDPConnection`)، يفتقر Nightwatch إلى منفذ مستقر إلى CDP، لذا تُلتقط الإطارات باستطلاع نقطة نهاية لقطة الشاشة في WebDriver. يعمل على كل متصفح يدعمه Nightwatch؛ مع تكلفة صغيرة لكل إطار تتناسب مع فترة الاستطلاع. |
| تقسيم التتبع لكل اختبار (BDD `describe/it`) | تطلق واجهة BDD خطاف الإضافة الخاص بكل اختبار مرة واحدة لكل وحدة، لذا تنكمش `traceGranularity: 'test'` إلى شريحة واحدة على مستوى الجلسة. تحصل واجهتا exports-object (بأسلوب mocha) وCucumber على تقسيم حقيقي لكل اختبار. راجع [التقسيم لكل اختبار](#per-test-slicing--the-bdd-describeit-caveat). |
| الاحتفاظ المرتبط بإعادة المحاولة | القيمة `tracePolicy: 'retain-on-failure'` وحدها موثوقة؛ وتتراجع السياسات الأخرى المرتبطة بإعادة المحاولة إليها. |
| انتظار العناصر لا يعرض الاستطلاعات | انتظار `waitForElement*` هو صف واحد دون شيء متداخل تحته: يستطلع Nightwatch العنصر عبر نقله الخاص، الذي لا تراه الإضافة. أما صف `waitUntil` فتتداخل تحته الأوامر التي أصدرها شرطه. راجع [حالات الانتظار](/docs/devtools/wdio/trace-mode#waits). |
| الانتظار الذي لم يُنفَّذ قط يظهر كصف فاشل | يضع Nightwatch كل الأوامر في الطابور مسبقاً، لذا فإن الانتظار الموضوع في الطابور خلف `assert` فاشل لا يُنفَّذ أبداً. يُغلق صفه في نهاية الاختبار بوصفه فاشلاً مع عبارة "did not run"، بدلاً من تركه يبدو كأنه نجح. |
| ملفات تتبع للإنتاج فقط | تُكتب ملفات `screenshot` / `video` الخاصة بكل اختبار إلى مجلد مخرجات التتبع (وإلى البيان عند `emitArtifactsManifest: true`) لكنها لا تُرفق مضمَّنة في Allure — إذ لا يملك Nightwatch واجهة برمجية للإرفاق المباشر في Allure. |

يبلغ التكافؤ الإجمالي في الميزات مع خدمة WebdriverIO DevTools نحو **80-90%**.