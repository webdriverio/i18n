---
id: runner
title: المشغّل
description: "اختر بين المشغّل المحلي ومشغّل المتصفح، وقم بتهيئة خيارات مشغّل المتصفح مثل الإعدادات المسبقة وتهيئة Vite والتغطية."
---

import CodeBlock from '@theme/CodeBlock';

المشغّل (runner) في WebdriverIO ينظّم كيفية تشغيل الاختبارات ومكان تشغيلها عند استخدام مشغّل الاختبارات (testrunner). يدعم WebdriverIO حاليًا نوعين مختلفين من المشغّلات: المشغّل المحلي ومشغّل المتصفح.

## المشغّل المحلي {#local-runner}

يقوم [المشغّل المحلي](https://www.npmjs.com/package/@wdio/local-runner) بتشغيل إطار العمل الخاص بك (مثل Mocha أو Jasmine أو Cucumber) داخل عملية عامل (worker process) ويشغّل جميع ملفات الاختبار الخاصة بك ضمن بيئة Node.js. يتم تشغيل كل ملف اختبار في عملية عامل منفصلة لكل قدرة (capability) مما يتيح أقصى قدر من التزامن. تستخدم كل عملية عامل نسخة متصفح واحدة، وبالتالي تشغّل جلسة المتصفح الخاصة بها مما يتيح أقصى قدر من العزل.

نظرًا لأن كل اختبار يتم تشغيله في عملية معزولة خاصة به، فليس من الممكن مشاركة البيانات بين ملفات الاختبار. هناك طريقتان للتغلب على ذلك:

- استخدم [`@wdio/shared-store-service`](https://www.npmjs.com/package/@wdio/shared-store-service) لمشاركة البيانات بين جميع العمّال
- قم بتجميع ملفات المواصفات (اقرأ المزيد في [تنظيم مجموعة الاختبارات](https://webdriver.io/docs/organizingsuites#grouping-test-specs-to-run-sequentially))

إذا لم يتم تحديد أي شيء آخر في `wdio.conf.js` فإن المشغّل المحلي هو المشغّل الافتراضي في WebdriverIO.

### التثبيت {#install}

لاستخدام المشغّل المحلي يمكنك تثبيته عبر:

```sh
npm install --save-dev @wdio/local-runner
```

### الإعداد {#setup}

المشغّل المحلي هو المشغّل الافتراضي في WebdriverIO لذلك لا داعي لتعريفه ضمن ملف `wdio.conf.js` الخاص بك. إذا كنت تريد تعيينه بشكل صريح، يمكنك تعريفه على النحو التالي:

```js
// wdio.conf.js
export const {
    // ...
    runner: 'local',
    // ...
}
```

## مشغّل المتصفح {#browser-runner}

على عكس [المشغّل المحلي](https://www.npmjs.com/package/@wdio/local-runner)، يقوم [مشغّل المتصفح](https://www.npmjs.com/package/@wdio/browser-runner) بتهيئة إطار العمل وتنفيذه داخل المتصفح. يتيح لك ذلك تشغيل اختبارات الوحدة أو اختبارات المكونات في متصفح حقيقي بدلاً من JSDOM كما هو الحال في العديد من أطر الاختبار الأخرى. تعمل حزمة الاختبار على Chrome 90 وEdge 90 وFirefox 90 وSafari 14.1 أو الإصدارات الأحدث. راجع [دعم المتصفحات](/docs/component-testing#browser-support).

على الرغم من أن [JSDOM](https://www.npmjs.com/package/jsdom) يُستخدم على نطاق واسع لأغراض الاختبار، إلا أنه في النهاية ليس متصفحًا حقيقيًا ولا يمكنك محاكاة بيئات الأجهزة المحمولة به. باستخدام هذا المشغّل، يتيح لك WebdriverIO تشغيل اختباراتك بسهولة في المتصفح واستخدام أوامر WebDriver للتفاعل مع العناصر المعروضة على الصفحة.

فيما يلي نظرة عامة على تشغيل الاختبارات داخل JSDOM مقابل مشغّل المتصفح في WebdriverIO

| | JSDOM | مشغّل المتصفح في WebdriverIO |
|-|-------|----------------------------|
|1.| يشغّل اختباراتك داخل Node.js باستخدام إعادة تنفيذ لمعايير الويب، لا سيما معايير WHATWG DOM وHTML | ينفّذ اختبارك في متصفح حقيقي ويشغّل الكود في بيئة يستخدمها مستخدموك |
|2.| لا يمكن محاكاة التفاعلات مع المكونات إلا عبر JavaScript | يمكنك استخدام [واجهة WebdriverIO البرمجية](api) للتفاعل مع العناصر عبر بروتوكول WebDriver |
|3.| يتطلب دعم Canvas [تبعيات إضافية](https://www.npmjs.com/package/canvas) و[له قيود](https://github.com/Automattic/node-canvas/issues) | لديك وصول إلى [واجهة Canvas البرمجية](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API) الحقيقية |
|4.| لدى JSDOM بعض [التحفظات](https://github.com/jsdom/jsdom#caveats) وواجهات ويب برمجية غير مدعومة | جميع واجهات الويب البرمجية مدعومة لأن الاختبارات تعمل في متصفح حقيقي |
|5.| من المستحيل اكتشاف الأخطاء عبر المتصفحات المختلفة | دعم لجميع المتصفحات بما في ذلك متصفحات الأجهزة المحمولة |
|6.| __لا__ يمكن اختبار الحالات الزائفة (pseudo states) للعناصر | دعم للحالات الزائفة مثل `:hover` أو `:active` |

يستخدم هذا المشغّل [Vite](https://vitejs.dev/) لترجمة كود الاختبار الخاص بك وتحميله في المتصفح. ويأتي مع إعدادات مسبقة لأطر عمل المكونات التالية:

- React
- Preact
- Vue.js
- Svelte
- SolidJS
- Stencil

يعمل كل ملف اختبار / مجموعة ملفات اختبار داخل صفحة واحدة، مما يعني أنه يتم إعادة تحميل الصفحة بين كل اختبار وآخر لضمان العزل بين الاختبارات.

### التثبيت {#install-1}

لاستخدام مشغّل المتصفح يمكنك تثبيته عبر:

```sh
npm install --save-dev @wdio/browser-runner
```

### الإعداد {#setup-1}

لاستخدام مشغّل المتصفح، يجب عليك تعريف الخاصية `runner` داخل ملف `wdio.conf.js` الخاص بك، على سبيل المثال:

```js
// wdio.conf.js
export const {
    // ...
    runner: 'browser',
    // ...
}
```

### خيارات المشغّل {#runner-options}

يتيح مشغّل المتصفح الإعدادات التالية:

#### `preset` {#preset}

إذا كنت تختبر مكونات باستخدام أحد أطر العمل المذكورة أعلاه، يمكنك تحديد إعداد مسبق يضمن تهيئة كل شيء بشكل جاهز. لا يمكن استخدام هذا الخيار مع `viteConfig`.

__النوع:__ `vue` | `svelte` | `solid` | `react` | `preact` | `stencil`<br />
__مثال:__

```js title="wdio.conf.js"
export const {
    // ...
    runner: ['browser', {
        preset: 'svelte'
    }],
    // ...
}
```

#### `viteConfig` {#viteconfig}

حدّد [تهيئة Vite](https://vitejs.dev/config/) الخاصة بك. يمكنك إما تمرير كائن مخصص أو استيراد ملف `vite.conf.ts` موجود إذا كنت تستخدم Vite.js للتطوير. لاحظ أن WebdriverIO يحتفظ بتهيئات Vite المخصصة لإعداد بيئة الاختبار.

__النوع:__ `string` أو [`UserConfig`](https://github.com/vitejs/vite/blob/52e64eb43287d241f3fd547c332e16bd9e301e95/packages/vite/src/node/config.ts#L119-L272) أو `(env: ConfigEnv) => UserConfig | Promise<UserConfig>`<br />
__مثال:__

```js title="wdio.conf.ts"
import viteConfig from '../vite.config.ts'

export const {
    // ...
    runner: ['browser', { viteConfig }],
    // أو ببساطة:
    runner: ['browser', { viteConfig: '../vites.config.ts' }],
    // أو استخدم دالة إذا كانت تهيئة vite الخاصة بك تحتوي على الكثير من الإضافات
    // التي تريد تحليلها فقط عند قراءة القيمة
    runner: ['browser', {
        viteConfig: () => ({
            // ...
        })
    }],
    // ...
}
```

#### `headless` {#headless}

إذا تم تعيينه إلى `true` سيقوم المشغّل بتحديث القدرات لتشغيل الاختبارات بدون واجهة (headless). يكون هذا الخيار مفعّلاً افتراضيًا داخل بيئات CI حيث يتم تعيين متغير البيئة `CI` إلى `'1'` أو `'true'`.

__النوع:__ `boolean`<br />
__القيمة الافتراضية:__ `false`، ويتم تعيينه إلى `true` إذا تم تعيين متغير البيئة `CI`

#### `rootDir` {#rootdir}

المجلد الجذر للمشروع.

__النوع:__ `string`<br />
__القيمة الافتراضية:__ `process.cwd()`

#### `coverage` {#coverage}

يدعم WebdriverIO إعداد تقارير تغطية الاختبارات من خلال [`istanbul`](https://istanbul.js.org/). راجع [خيارات التغطية](#coverage-options) لمزيد من التفاصيل.

__النوع:__ `object`<br />
__القيمة الافتراضية:__ `undefined`

### خيارات التغطية {#coverage-options}

تتيح الخيارات التالية تهيئة تقارير التغطية.

#### `enabled` {#enabled}

يفعّل جمع بيانات التغطية.

__النوع:__ `boolean`<br />
__القيمة الافتراضية:__ `false`

#### `include` {#include}

قائمة الملفات المضمّنة في التغطية على شكل أنماط glob.

__النوع:__ `string[]`<br />
__القيمة الافتراضية:__ `[**]`

#### `exclude` {#exclude}

قائمة الملفات المستبعدة من التغطية على شكل أنماط glob.

__النوع:__ `string[]`<br />
__القيمة الافتراضية:__

```
[
  'coverage/**',
  'dist/**',
  'packages/*/test{,s}/**',
  '**/*.d.ts',
  'cypress/**',
  'test{,s}/**',
  'test{,-*}.{js,cjs,mjs,ts,tsx,jsx}',
  '**/*{.,-}test.{js,cjs,mjs,ts,tsx,jsx}',
  '**/*{.,-}spec.{js,cjs,mjs,ts,tsx,jsx}',
  '**/__tests__/**',
  '**/{karma,rollup,webpack,vite,vitest,jest,ava,babel,nyc,cypress,tsup,build}.config.*',
  '**/.{eslint,mocha,prettier}rc.{js,cjs,yml}',
]
```

#### `extension` {#extension}

قائمة امتدادات الملفات التي يجب أن يتضمنها التقرير.

__النوع:__ `string | string[]`<br />
__القيمة الافتراضية:__ `['.js', '.cjs', '.mjs', '.ts', '.mts', '.cts', '.tsx', '.jsx', '.vue', '.svelte']`

#### `reportsDirectory` {#reportsdirectory}

المجلد الذي سيتم كتابة تقرير التغطية فيه.

__النوع:__ `string`<br />
__القيمة الافتراضية:__ `./coverage`

#### `reporter` {#reporter}

مُعِدّو تقارير التغطية المراد استخدامهم. راجع [توثيق istanbul](https://istanbul.js.org/docs/advanced/alternative-reporters/) للحصول على قائمة مفصلة بجميع مُعِدّي التقارير.

__النوع:__ `string[]`<br />
__القيمة الافتراضية:__ `['text', 'html', 'clover', 'json-summary']`

#### `perFile` {#perfile}

التحقق من الحدود الدنيا لكل ملف على حدة. راجع `lines` و`functions` و`branches` و`statements` للاطلاع على الحدود الفعلية.

__النوع:__ `boolean`<br />
__القيمة الافتراضية:__ `false`

#### `clean` {#clean}

تنظيف نتائج التغطية قبل تشغيل الاختبارات. لا يتم تنظيف مجلد التقارير إلا عندما تكون قيمة `enabled` هي `true`، لذلك تبقى المخرجات الموجودة فيه دون تغيير طالما أن التغطية معطّلة.

__النوع:__ `boolean`<br />
__القيمة الافتراضية:__ `true`

#### `lines` {#lines}

الحد الأدنى للأسطر.

__النوع:__ `number`<br />
__القيمة الافتراضية:__ `undefined`

#### `functions` {#functions}

الحد الأدنى للدوال.

__النوع:__ `number`<br />
__القيمة الافتراضية:__ `undefined`

#### `branches` {#branches}

الحد الأدنى للفروع.

__النوع:__ `number`<br />
__القيمة الافتراضية:__ `undefined`

#### `statements` {#statements}

الحد الأدنى للتعليمات البرمجية.

__النوع:__ `number`<br />
__القيمة الافتراضية:__ `undefined`

### القيود {#limitations}

عند استخدام مشغّل المتصفح في WebdriverIO، من المهم ملاحظة أن مربعات الحوار التي تحجب الخيط (thread) مثل `alert` أو `confirm` لا يمكن استخدامها بشكل أصلي. وذلك لأنها تحجب صفحة الويب، مما يعني أن WebdriverIO لا يمكنه مواصلة التواصل مع الصفحة، مما يتسبب في توقف التنفيذ.

في مثل هذه الحالات، يوفر WebdriverIO محاكيات (mocks) افتراضية بقيم مُرجعة افتراضية لهذه الواجهات البرمجية. يضمن ذلك عدم توقف التنفيذ إذا استخدم المستخدم عن طريق الخطأ واجهات الويب البرمجية للنوافذ المنبثقة المتزامنة. ومع ذلك، لا يزال يُوصى بأن يقوم المستخدم بمحاكاة واجهات الويب البرمجية هذه للحصول على تجربة أفضل. اقرأ المزيد في [المحاكاة](/docs/component-testing/mocking).

### أمثلة {#examples}

تأكد من الاطلاع على التوثيق المتعلق بـ[اختبار المكونات](https://webdriver.io/docs/component-testing) وألقِ نظرة على [مستودع الأمثلة](https://github.com/webdriverio/component-testing-examples) للحصول على أمثلة تستخدم أطر العمل هذه وغيرها من أطر العمل المختلفة.