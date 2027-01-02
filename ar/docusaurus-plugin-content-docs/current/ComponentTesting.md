---
id: component-testing
title: اختبار المكونات
description: "شغّل اختبارات الوحدات والمكونات في متصفحات حقيقية باستخدام مشغّل المتصفح في WebdriverIO المدعوم بـ Vite، بما في ذلك الإعداد وأداة الاختبار وتصحيح الأخطاء."
---

باستخدام [مشغّل المتصفح](/docs/runner#browser-runner) في WebdriverIO، يمكنك تشغيل الاختبارات داخل متصفح فعلي لسطح المكتب أو للأجهزة المحمولة، مع استخدام WebdriverIO وبروتوكول WebDriver لأتمتة ما يُعرض على الصفحة والتفاعل معه. يتميز هذا النهج بـ [العديد من المزايا](/docs/runner#browser-runner) مقارنةً بأطر الاختبار الأخرى التي لا تسمح إلا بالاختبار على [JSDOM](https://www.npmjs.com/package/jsdom).

## دعم المتصفحات {#browser-support}

ينفّذ مشغّل المتصفح حزمة الاختبار داخل المتصفح. تعمل هذه الحزمة على Chrome 90 وEdge 90 وFirefox 90 وSafari 14.1، وعلى الإصدارات اللاحقة من هذه المتصفحات.

تعمل الاختبارات الشاملة (end-to-end) في Node.js. أما الكود المُمرَّر إلى [`browser.execute`](/docs/api/browser/execute) فيعمل بدلاً من ذلك في المتصفح المؤتمت، والذي قد يكون أقدم من الإصدارات المذكورة أعلاه. لذا احرص على أن يلتزم هذا الكود بمعيار ES2021.

## كيف يعمل؟ {#how-does-it-work}

يستخدم مشغّل المتصفح [Vite](https://vitejs.dev/) لعرض صفحة اختبار وتهيئة إطار اختبار لتشغيل اختباراتك في المتصفح. يدعم حاليًا Mocha فقط، لكن Jasmine وCucumber [ضمن خارطة الطريق](https://github.com/orgs/webdriverio/projects/1). يتيح ذلك اختبار أي نوع من المكونات حتى في المشاريع التي لا تستخدم Vite.

يُشغَّل خادم Vite بواسطة مشغّل اختبارات WebdriverIO ويُهيَّأ بحيث يمكنك استخدام جميع المُبلِّغات (reporters) والخدمات كما اعتدت في اختبارات e2e العادية. علاوة على ذلك، يُهيّئ نسخة [`browser`](/docs/api/browser) تتيح لك الوصول إلى مجموعة فرعية من [واجهة WebdriverIO البرمجية](/docs/api) للتفاعل مع أي عناصر على الصفحة. وكما في اختبارات e2e، يمكنك الوصول إلى هذه النسخة عبر المتغير `browser` المرتبط بالنطاق العام أو باستيراده من `@wdio/globals` بحسب قيمة [`injectGlobals`](/docs/api/globals).

يتضمن WebdriverIO دعمًا مدمجًا لأطر العمل التالية:

- [__Nuxt__](https://nuxt.com/): يكتشف مشغّل اختبارات WebdriverIO تطبيقات Nuxt ويُعدّ الـ composables الخاصة بمشروعك تلقائيًا ويساعد في محاكاة الواجهة الخلفية لـ Nuxt، اقرأ المزيد في [توثيق Nuxt](/docs/component-testing/vue#testing-vue-components-in-nuxt)
- [__TailwindCSS__](https://tailwindcss.com/): يكتشف مشغّل اختبارات WebdriverIO ما إذا كنت تستخدم TailwindCSS ويحمّل البيئة بشكل صحيح في صفحة الاختبار

## الإعداد {#setup}

لإعداد WebdriverIO لاختبار الوحدات أو المكونات في المتصفح، ابدأ مشروع WebdriverIO جديدًا عبر:

```bash
npm init wdio@latest ./
# أو
yarn create wdio ./
```

مع Yarn 2 أو الإصدارات الأحدث، أضف أولاً `nodeLinker: node-modules` إلى ملف `.yarnrc.yml` الخاص بالمشروع: فوضع Plug'n'Play غير مدعوم.

بمجرد بدء معالج الإعداد، اختر `browser` لتشغيل اختبارات الوحدات والمكونات، واختر أحد الإعدادات المسبقة إن رغبت في ذلك، وإلا فاختر _"Other"_ إذا كنت تريد تشغيل اختبارات وحدات أساسية فقط. يمكنك أيضًا تهيئة إعداد Vite مخصص إذا كنت تستخدم Vite بالفعل في مشروعك. لمزيد من المعلومات، اطّلع على جميع [خيارات المشغّل](/docs/runner#runner-options).

:::info

__ملاحظة:__ سيشغّل WebdriverIO افتراضيًا اختبارات المتصفح في بيئة CI دون واجهة رسومية (headless)، أي عند تعيين متغير البيئة `CI` إلى `'1'` أو `'true'`. يمكنك تهيئة هذا السلوك يدويًا باستخدام الخيار [`headless`](/docs/runner#headless) الخاص بالمشغّل.

:::

في نهاية هذه العملية، يجب أن تجد ملف `wdio.conf.js` يحتوي على إعدادات WebdriverIO متنوعة، بما في ذلك الخاصية `runner`، على سبيل المثال:

```ts reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fd54f94306ed8e7b40f967739164dfe4d6d76b41/wdio.comp.conf.js
```

من خلال تحديد [قدرات (capabilities)](/docs/configuration#capabilities) مختلفة، يمكنك تشغيل اختباراتك في متصفحات مختلفة، وبالتوازي إن رغبت في ذلك.

إذا كنت لا تزال غير متأكد من كيفية عمل كل شيء، شاهد الدرس التعليمي التالي حول كيفية البدء في اختبار المكونات في WebdriverIO:

<LiteYouTubeEmbed
    id="5vp_3tGtnMc"
    title="Getting Started with Component Testing in WebdriverIO"
/>

## أداة الاختبار (Test Harness) {#test-harness}

الأمر متروك لك تمامًا فيما تريد تشغيله في اختباراتك وكيف تريد عرض المكونات. ومع ذلك، نوصي باستخدام [Testing Library](https://testing-library.com/) كإطار أدوات مساعدة، إذ يوفر إضافات لأطر مكونات متعددة مثل React وPreact وSvelte وVue. وهو مفيد جدًا لعرض المكونات في صفحة الاختبار، كما يُنظّف هذه المكونات تلقائيًا بعد كل اختبار.

يمكنك المزج بين أساسيات Testing Library وأوامر WebdriverIO كما تشاء، على سبيل المثال:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fd54f94306ed8e7b40f967739164dfe4d6d76b41/component-testing/svelte-example.js
```

__ملاحظة:__ يساعد استخدام دوال العرض (render) من Testing Library على إزالة المكونات المُنشأة بين الاختبارات. إذا لم تستخدم Testing Library، فتأكد من إرفاق مكونات الاختبار الخاصة بك بحاوية يتم تنظيفها بين الاختبارات.

## سكربتات الإعداد {#setup-scripts}

يمكنك إعداد اختباراتك بتشغيل سكربتات عشوائية في Node.js أو في المتصفح، مثل حقن الأنماط أو محاكاة واجهات المتصفح البرمجية أو الاتصال بخدمة خارجية. يمكن استخدام [الخطافات (hooks)](/docs/configuration#hooks) في WebdriverIO لتشغيل كود في Node.js، بينما يتيح لك [`mochaOpts.require`](/docs/frameworks#require) استيراد سكربتات إلى المتصفح قبل تحميل الاختبارات، على سبيل المثال:

```js wdio.conf.js
export const config = {
    // ...
    mochaOpts: {
        ui: 'tdd',
        // توفير سكربت إعداد ليعمل في المتصفح
        require: './__fixtures__/setup.js'
    },
    before: () => {
        // إعداد بيئة الاختبار في Node.js
    }
    // ...
}
```

على سبيل المثال، إذا كنت ترغب في محاكاة جميع استدعاءات [`fetch()`](https://developer.mozilla.org/en-US/docs/Web/API/fetch) في اختبارك باستخدام سكربت الإعداد التالي:

```js ./fixtures/setup.js
import { fn } from '@wdio/browser-runner'

// تشغيل الكود قبل تحميل جميع الاختبارات
window.fetch = fn()

export const mochaGlobalSetup = () => {
    // تشغيل الكود بعد تحميل ملف الاختبار
}

export const mochaGlobalTeardown = () => {
    // تشغيل الكود بعد تنفيذ ملف المواصفات
}

```

الآن يمكنك في اختباراتك توفير قيم استجابة مخصصة لجميع طلبات المتصفح. اقرأ المزيد عن التجهيزات العامة (global fixtures) في [توثيق Mocha](https://mochajs.org/#global-fixtures).

## مراقبة ملفات الاختبار والتطبيق {#watch-test-and-application-files}

هناك طرق متعددة لتصحيح أخطاء اختبارات المتصفح. أسهلها هو تشغيل مشغّل اختبارات WebdriverIO مع العلامة `--watch`، على سبيل المثال:

```sh
$ npx wdio run ./wdio.conf.js --watch
```

سيؤدي هذا إلى تشغيل جميع الاختبارات في البداية ثم التوقف بمجرد انتهائها. يمكنك بعد ذلك إجراء تغييرات على ملفات فردية، وسيُعاد تشغيلها بشكل فردي. إذا عيّنت [`filesToWatch`](/docs/configuration#filestowatch) ليشير إلى ملفات تطبيقك، فسيُعاد تشغيل جميع الاختبارات عند إجراء تغييرات على تطبيقك.

## تصحيح الأخطاء {#debugging}

على الرغم من أنه ليس من الممكن (حتى الآن) تعيين نقاط توقف في بيئة التطوير (IDE) الخاصة بك بحيث يتعرّف عليها المتصفح البعيد، يمكنك استخدام الأمر [`debug`](/docs/api/browser/debug) لإيقاف الاختبار عند أي نقطة. يتيح لك ذلك فتح DevTools ثم تصحيح الاختبار بتعيين نقاط توقف في [علامة تبويب المصادر (sources)](https://buddy.works/tutorials/debugging-javascript-efficiently-with-chrome-devtools).

عند استدعاء الأمر `debug`، ستحصل أيضًا على واجهة Node.js repl في الطرفية، تعرض ما يلي:

```
The execution has stopped!
You can now go into the browser or use the command line as REPL
(To exit, press ^C again or type .exit)
```

اضغط `Ctrl` أو `Command` + `c` أو أدخل `.exit` لمتابعة الاختبار.

## التشغيل باستخدام Selenium Grid {#run-using-a-selenium-grid}

إذا كان لديك [Selenium Grid](https://www.selenium.dev/documentation/grid/) مُعدًّا وتشغّل متصفحك عبر هذه الشبكة، فعليك تعيين خيار مشغّل المتصفح `host` للسماح للمتصفح بالوصول إلى المضيف الصحيح الذي تُقدَّم منه ملفات الاختبار، على سبيل المثال:

```ts title=wdio.conf.ts
export const config: WebdriverIO.Config = {
    runner: ['browser', {
        // عنوان IP الشبكي للجهاز الذي يشغّل عملية WebdriverIO
        host: 'http://172.168.0.2'
    }]
}
```

سيضمن ذلك أن يفتح المتصفح بشكل صحيح نسخة الخادم الصحيحة المستضافة على الجهاز الذي يشغّل اختبارات WebdriverIO.

## أمثلة {#examples}

يمكنك العثور على أمثلة متنوعة لاختبار المكونات باستخدام أطر المكونات الشائعة في [مستودع الأمثلة](https://github.com/webdriverio/component-testing-examples) الخاص بنا.