---
id: reference
title: مرجع الإعدادات
description: "اطّلع على جميع خيارات DevTools للوضع المباشر ووضع التتبع عبر محوّلات WebdriverIO وSelenium وNightwatch، مع القيم الافتراضية."
---

جميع خيارات DevTools في لمحة واحدة، عبر المحوّلات الثلاثة. تحمل الخيارات المشتركة **الأسماء والأنواع والقيم الافتراضية نفسها** في كل محوّل؛ وحيثما يختلف السلوك أو التوفّر تتم الإشارة إلى ذلك، أما الخيارات الخاصة بمحوّل معيّن فمدرجة بشكل منفصل. لا يقبل محوّل Python كائن خيارات؛ راجع علامات تبويب Python في صفحة [Selenium](/docs/devtools/selenium#configuration-options). وللاطلاع على الشرح الكامل لكل خيار من خيارات التتبع، راجع القسم المرتبط في صفحة [وضع التتبع](/docs/devtools/wdio/trace-mode).

مرّر الخيارات بالطريقة التي يقبلها كل محوّل:

- **WebdriverIO** — `services: [['devtools', { … }]]`
- **Selenium** — `DevTools.configure({ … })`
- **Nightwatch** — `globals: nightwatchDevtools({ … })`

## خيارات الوضع والوضع المباشر {#mode--live-mode-options}

| الخيار | النوع / القيم | القيمة الافتراضية | ملاحظات |
|---|---|---|---|
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | يفتح `'live'` لوحة تحكم واجهة DevTools؛ ويتخطاها `'trace'` ويكتب ملفًا قابلًا للنقل؛ ويكتب `'telemetry'` بيان الملفات الناتجة فقط، من أجل الدفع إلى OpenTelemetry. هذه الأوضاع متنافية فيما بينها. |
| `port` | `number` | `3000` (يُستخدم منفذ متاح إذا كان مشغولًا) | المنفذ الذي ترتبط به واجهة DevTools / الخادم الخلفي. في الوضع المباشر فقط. |
| `hostname` | `string` | `'localhost'` | اسم المضيف الذي يرتبط به الخادم. في الوضع المباشر فقط. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | فيديو مستمر للجلسة (`.webm`). في الوضع المباشر فقط — أما في وضع التتبع فاستخدم `video`. يتضمن `maxBufferFrames` (الافتراضي `2000`)، وهو الحد الأقصى للإطارات المحفوظة في الذاكرة. راجع [تسجيل الشاشة](/docs/devtools/wdio/screencast). |
| `devtoolsCapabilities` | `Capabilities` | Chrome بدقة 1600×1200 | الإمكانات المستخدمة لفتح نافذة واجهة DevTools. في WebdriverIO والوضع المباشر فقط. |
| `warmReruns` | `boolean` | `true` | تشغيل إعادات التشغيل الخاصة بلوحة التحكم في جلسة متصفح تبقى مفتوحة لكل ملف مواصفات. في WebdriverIO والوضع المباشر فقط: مع Mocha وJasmine بإمكانية واحدة على المشغّل المحلي. راجع [إعادة تشغيل الاختبارات تفاعليًا](/docs/devtools/wdio/interactive-test-rerunning). |
| `recordOrder` | `boolean` | `false` | تسجيل الترتيب الذي تلقّت به كل صفحة استجابات `fetch`/XHR والمؤقتات وإطارات الرسوم المتحركة وأحداث الإدخال، وموضع كل أمر اختبار ضمنه (استدعاء إضافي واحد للصفحة لكل أمر)، ويُحفظ مع الاختبار المحفوظ وفي ملفات التتبع. عندها يعيد Replay network التشغيل بذلك الترتيب. يقبله محوّل Python باسم `record_order`. [تسجيل ترتيب أحداث الصفحة](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) |

## خيارات الإخفاء {#masking-options}

تنطبق في الوضع المباشر ووضع التتبع على حد سواء. راجع [إخفاء كلمات المرور](/docs/devtools/dashboard#password-masking) لمعرفة ما يشمله الإخفاء وما لا يشمله.

| الخيار | النوع / القيم | القيمة الافتراضية | ملاحظات |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | استبدال قيمة حقول كلمات المرور بـ `••••` في الصفحة المُعاد تشغيلها، وحجب ما كُتب فيها وقيم ترويسات `Authorization` و`Proxy-Authorization` و`Cookie` و`Set-Cookie` من صفوف الأوامر والشبكة ووحدة التحكم والتتبع، في الوضع المباشر ووضع التتبع على حد سواء. تؤدي القيمة `false` إلى إيقاف كليهما ([راجع إخفاء كلمات المرور](/docs/devtools/dashboard#password-masking) و[حجب الأسرار](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | إخفاء النص والقيمة والسمات الحاملة للنص أيضًا لكل عنصر تطابقه محددات CSS هذه، وكل ما بداخله، في الصفحة المُعاد تشغيلها. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | قيم تُستبدل بـ `••••` في كل ما تتلقاه لوحة التحكم والتتبع، إضافةً إلى كلمات المرور المكتوبة التي يحجبها `maskInputs`: صفوف الأوامر ووحدة التحكم والشبكة وDOM والمصادر. يقرأ `{ env: 'NAME' }` القيمة من ذلك المتغير عند البدء؛ ويتم تجاهل القيمة التي يقل طولها عن 4 أحرف مع إظهار تحذير ([راجع حجب الأسرار](/docs/devtools/dashboard#secret-redaction)) |

## خيارات وضع التتبع {#trace-mode-options}

تنطبق فقط عند `mode: 'trace'`.

| الخيار | النوع / القيم | القيمة الافتراضية | التفاصيل |
|---|---|---|---|
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | أرشيف واحد مقابل مجلد غير مضغوط. [تنسيق الإخراج](/docs/devtools/wdio/trace-mode#output-format--traceformat) |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | تتبع واحد لكل جلسة / ملف مواصفات / اختبار. القيمة `'test'` مطلوبة للقطة الشاشة/الفيديو لكل اختبار وللإرفاق المضمّن في Allure. [دقة التتبع](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | التتبعات التي يجب الاحتفاظ بها. يُستخدم مع `traceGranularity: 'test'`. [الاحتفاظ](/docs/devtools/wdio/trace-mode#retention--tracepolicy) |
| `filmstrip` | `boolean` | `true` | تسجيل شاشة كثيف ومستمر داخل التتبع من أجل تنقّل سلس؛ أما `false` فتسجّل إطارًا واحدًا لكل إجراء. يُخفَّف عند التصدير إلى إطارات يفصل بينها 100 مللي ثانية على الأقل، وحوالي 600 إطار كحد أقصى. من دون CDP، يستطلع المسجّل لقطة شاشة، متخطيًا دورة عندما يكون برنامج التشغيل مشغولًا. [شريط الإطارات الكثيف](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | تخزين أوراق الأنماط والخطوط التي استخدمتها الصفحات، حتى لا تحمّلها إعادة التشغيل من الموقع؛ أما الصور فتُحمَّل منه دائمًا. الحد الأقصى 1 MiB لكل مورد و8 MiB لكل أرشيف. [أوراق الأنماط والخطوط](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | لقطة شاشة لكل اختبار (تتطلب `traceGranularity: 'test'`). تُرفق بشكل مضمّن في Allure على WebdriverIO وSelenium؛ وتُنتج فقط دون إرفاق على Nightwatch. [لقطة الشاشة والفيديو لكل اختبار](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `video` | `'off' \| <tracePolicy value>` | `'off'` | مقطع فيديو لكل اختبار (يتطلب `traceGranularity: 'test'`؛ ويتطلب الترميز وجود `ffmpeg` في `PATH`). يُرفق بشكل مضمّن في Allure على WebdriverIO وSelenium؛ ويُنتج فقط دون إرفاق على Nightwatch. [لقطة الشاشة والفيديو لكل اختبار](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `emitArtifactsManifest` | `boolean` | `false` | كتابة `devtools-artifacts-<sessionId>.json`. يُفعَّل تلقائيًا عند اكتشاف مُبلِّغ Allure (اختياري على Nightwatch). يكتبه وضع القياس عن بُعد دائمًا؛ وعلى WebdriverIO، يفرض `otel` تفعيله. [بيان الملفات الناتجة](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest) |
| `captureAssertions` | `boolean` | `true` | التقاط `node:assert` (ومطابقات `expect` الخاصة بإطار العمل حيثما كانت مدعومة) كإجراءات في التتبع. [التأكيدات](/docs/devtools/wdio/trace-mode#assertions--captureassertions) |

## خاص بـ WebdriverIO {#webdriverio-only}

| الخيار | النوع / القيم | القيمة الافتراضية | ملاحظات |
|---|---|---|---|
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | لوضعَي التتبع والقياس عن بُعد؛ ويتم تجاهله مع تحذير في الوضع المباشر. يفرض تفعيل بيان الملفات الناتجة. يدفع بيانات التشغيل إلى OpenTelemetry في نهاية التشغيل، عبر الحزمة النظيرة الاختيارية `@wdio/opentelemetry`. يحدّ `pushTimeoutMs` (الافتراضي `30000`) من مدة الانتظار. [OpenTelemetry](/docs/devtools/opentelemetry) |

## خاص بـ Selenium (JavaScript) {#selenium-only-javascript}

| الخيار | النوع / القيم | القيمة الافتراضية | ملاحظات |
|---|---|---|---|
| `openUi` | `boolean` | `true` | فتح نافذة لوحة التحكم تلقائيًا. اضبطه على `false` في CI. |
| `headless` | `boolean` | `false` | تشغيل متصفح الاختبار دون واجهة (`--headless=old`). لا تتأثر نافذة لوحة التحكم. |
| `rerunCommand` | `string` | تلقائي | قالب الأمر لإعادة تشغيل اختبار بعينه؛ يتم استبدال `{{testName}}`. يُشتق من argv الخاص بالمشغّل عند حذفه. |

## خاص بـ Nightwatch {#nightwatch-only}

| الخيار | النوع / القيم | القيمة الافتراضية | ملاحظات |
|---|---|---|---|
| `bidi` | `boolean` | `false` | تفعيل الالتقاط عبر WebDriver BiDi اختياريًا (وحدة التحكم + استثناءات JS + الشبكة). يتطلب `webSocketUrl: true` في الإمكانات. على WebdriverIO وSelenium، يُرفق BiDi تلقائيًا. راجع [Nightwatch ← التقاط BiDi](/docs/devtools/nightwatch#bidi-capture-opt-in). |

## الاختلافات بين المحوّلات {#per-adapter-differences}

تتراجع بعض إمكانات التتبع على محوّلات معيّنة — راجع [مصفوفة الدعم عبر أطر العمل](/docs/devtools/cross-framework) للاطلاع على الصورة الكاملة. أبرزها:

- **الاحتفاظ المراعي لإعادة المحاولة في Nightwatch** — القيمة `retain-on-failure` وحدها موثوقة؛ وتتراجع قيم `tracePolicy` الأخرى إليها.
- **`describe/it` بأسلوب BDD في Nightwatch** — تنهار `traceGranularity: 'test'` إلى مقطع واحد على مستوى الجلسة.
- **الإرفاق في Allure على Nightwatch** — تُنتج `screenshot`/`video` لكل اختبار فقط (ملفات + بيان)، ولا تُرفق بشكل مضمّن.