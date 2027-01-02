---
id: parallel-tests
title: الاختبارات المتوازية في ملف Spec واحد
description: "شغّل اختبارات Mocha أو سيناريوهات Cucumber الموجودة في ملف spec واحد في الوقت نفسه، كلٌّ في سياق تصفح WebDriver BiDi خاص به، باستخدام mochaOpts.parallelMode أو cucumberOpts.parallelMode، وهو شكل من أشكال تجميع المتصفحات (browser pooling) يشبه خيار fullyParallel في Playwright."
---

منذ الإصدار v10، يستطيع WebdriverIO تشغيل اختبارات ملف spec واحد في الوقت نفسه. يحصل كل `it()` في Mocha أو كل سيناريو في Cucumber على نافذة متصفح خاصة به ([سياق تصفح](https://w3c.github.io/webdriver-bidi/#browsing-context) في WebDriver BiDi) ضمن عامل (worker) واحد وجلسة متصفح واحدة. استخدمه مع ملفات spec التي تحتوي على كثير من الاختبارات المستقلة: فهي تنتهي أسرع، ولا تحتاج إلى مزيد من عمليات العمال أو جلسات المتصفح، لأن كل اختبار لا يتحمّل سوى تكلفة فتح نافذة.

إنه شكل من أشكال تجميع المتصفحات (browser pooling): تتشارك الاختبارات مجموعة من النوافذ في متصفح واحد، وليس مجموعة من المتصفحات. إذا كنت قادمًا من Playwright، فإن `parallelMode: 'userContexts'` هو أقرب مكافئ لـ [`fullyParallel: true`](https://playwright.dev/docs/test-parallel#parallelize-tests-in-a-single-file): يحصل كل اختبار على سياق معزول خاص به. الفرق هو أن Playwright يوزّع اختبارات الملف على عمليات عمال متعددة، لكلٍّ منها متصفحه الخاص، بينما يشغّلها WebdriverIO في الوقت نفسه ضمن عامل واحد ومتصفح واحد.

هذا منفصل عن [`maxInstances`](./OrganizingTestSuites.md)، الذي يشغّل ملفات spec كاملة بالتوازي، بعامل واحد وجلسة واحدة لكل ملف spec. يمكنك الجمع بين الاثنين: يحدد `maxInstances` عدد ملفات spec التي تعمل في الوقت نفسه، ويحدد `maxParallelContexts` عدد الاختبارات التي تعمل في الوقت نفسه داخل كل ملف من تلك الملفات.

:::warning تجريبي
يتطلب الوضع المتوازي القدرة التجريبية `'wdio:experimentalBiDiCommands'`، التي تغيّر طريقة تنفيذ أوامر العناصر في كل اختبار، وليس في الاختبارات المتوازية فقط. راجع [تغييرات سلوك أوامر عناصر BiDi](#behavior-changes-of-the-bidi-element-commands).
:::

## تفعيل الوضع المتوازي {#enable-parallel-mode}

تحتاج إلى:

- جلسة WebDriver BiDi (وهي الافتراضية، ما لم تضبط `'wdio:enforceWebDriverClassic': true`)،
- القدرة `'wdio:experimentalBiDiCommands': true`،
- `@wdio/mocha-framework` أو `@wdio/cucumber-framework`. لا يدعم Jasmine الوضع المتوازي. مع Vitest، استخدم `test.concurrent` و[`vitestOpts.parallelMode`](./VitestFramework.md#configuration).

يصبح Chrome وEdge من الإصدار 137 إلى 156 أبطأ بعد كل رسالة BiDi كبيرة، مثل لقطة الشاشة ([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). استخدم Chrome 157 أو Edge 158 وما بعدهما.

إذا لم تكن الجلسة تستخدم BiDi، أو كانت القدرة مفقودة، يسجّل WebdriverIO تحذيرًا ويشغّل الاختبارات واحدًا تلو الآخر. بدون `parallelMode`، لا يتغير شيء.

### Mocha {#mocha}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./test/specs/**/*.e2e.ts'],
    maxInstances: 1,
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'mocha',
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000,
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

لا يحتاج ملف spec إلى أي تغييرات:

```ts title="test/specs/pages.e2e.ts"
import { browser, $, expect } from '@wdio/globals'

describe('webdriver.io', () => {
    it('shows the API page', async () => {
        await browser.url('https://webdriver.io/docs/api')
        await expect($('h1')).toHaveText('Introduction')
    })

    it('shows the getting started page', async () => {
        await browser.url('https://webdriver.io/docs/gettingstarted')
        await expect($('h1')).toHaveText('Getting Started')
    })
})
```

يعمل كلا الاختبارين في الوقت نفسه، كلٌّ في نافذته الخاصة. تعمل `browser.url()` و`$()` و`expect()` على نافذة الاختبار الذي يستدعيها.

### Cucumber {#cucumber}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./features/**/*.feature'],
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'cucumber',
    cucumberOpts: {
        require: ['./features/step-definitions/**/*.ts'],
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

يعمل كل سيناريو في ملف feature في نافذته الخاصة. تعمل الملفات الشخصية (`cucumberOpts.profiles` و`cucumberOpts.file`)، وملفات spec مع أرقام الأسطر (`--spec ./features/login.feature:5`)، والخيارات `tags` و`name` و`order` و`strict` و`dryRun` و`failFast` و`retry` و`retryTagFilter` كما في التشغيل التسلسلي. يتم الإبلاغ عن الميزات والسيناريوهات والخطوات والخطافات (hooks) كما في التشغيل التسلسلي، وكذلك مع `ignoreUndefinedDefinitions` و`failAmbiguousDefinitions` و`tagsInTitle` و`scenarioLevelReporter`.

## الخيارات {#options}

| الخيار | القيم | الافتراضي | الوصف |
| --- | --- | --- | --- |
| `parallelMode` | `'contexts'`، `'userContexts'` | غير مضبوط (تسلسلي) | يفعّل الوضع المتوازي ويحدد مقدار ما تتشاركه الاختبارات. |
| `maxParallelContexts` | رقم | `os.cpus().length` | عدد الاختبارات التي تعمل في الوقت نفسه. |

اضبط كليهما في `mochaOpts` أو في `cucumberOpts`.

يحدد `maxParallelContexts` عدد الخانات (slots). تشغّل كل خانة اختبارًا واحدًا في كل مرة، وتفتح نافذة اختبارها التالي أثناء تشغيل الاختبار الحالي، وتغلق النافذة السابقة في الخلفية. لذلك قد يكون ما يصل إلى 3 × `maxParallelContexts` نافذة، بالإضافة إلى النافذة الأولى للجلسة، مفتوحًا لفترة قصيرة: يمكن لكل خانة أن تحتفظ بنافذة نشطة، ونافذة مُجهّزة مسبقًا، ونافذة قيد الإغلاق. لا يغلق الوضع المتوازي إلا النوافذ التي فتحها.

## الاختيار بين `contexts` و`userContexts` {#choose-between-contexts-and-usercontexts}

| | `'contexts'` | `'userContexts'` |
| --- | --- | --- |
| نافذة لكل اختبار | نعم | نعم |
| ملفات تعريف الارتباط، `localStorage`، عمال الخدمة (service workers) | مشتركة بين جميع الاختبارات | معزولة لكل اختبار ([سياق المستخدم](https://w3c.github.io/webdriver-bidi/#user-context)) |
| تسجيل الدخول | مرة واحدة، إذا أعادت الاختبارات استخدام ملف تعريف ارتباط الجلسة | في كل اختبار |
| دعم برنامج التشغيل (driver) | أي متصفح يدعم BiDi | يتطلب دعم `browser.createUserContext()`، وإلا يفشل التشغيل |

اختر `'contexts'` افتراضيًا. اختر `'userContexts'` عندما يجب ألا ترى الاختبارات ملفات تعريف الارتباط أو التخزين الخاصة ببعضها، مثل الاختبارات التي تسجّل الدخول بمستخدمين مختلفين. مثل `'contexts'`، يعود `'userContexts'` إلى التشغيل التسلسلي مع تحذير عندما لا تكون الجلسة WebDriver BiDi أو عندما تكون `'wdio:experimentalBiDiCommands'` مفقودة من القدرات. إذا لم يدعم برنامج التشغيل `browser.createUserContext`، يفشل التشغيل بدلًا من العودة إلى الوضع التسلسلي.

علامة التبويب أو النافذة التي يفتحها اختبار باستخدام `browser.newWindow(url)` تُفتح من نافذة الاختبار، لذا تمتلك ملفات تعريف الارتباط والتخزين الخاصة بالاختبار. لفتح نافذة خارج عزل ملفات تعريف الارتباط والتخزين الخاص بالاختبار، أنشئها باستخدام `browser.browsingContextCreate()`، واحصل على سياق التصفح الخاص بها من `browser.browsingContexts()`:

```js
const { context } = await browser.browsingContextCreate({ type: 'window' })
await browser.browsingContextNavigate({ context, url: 'https://example.com', wait: 'complete' })
const outside = (await browser.browsingContexts()).find((c) => c.contextId === context)
await outside.$('h1').getText()
```

## ما يمتلكه كل اختبار {#what-each-test-owns}

داخل اختبار متوازٍ، تعمل هذه الأوامر على نافذة الاختبار نفسه:

- التنقل: `url`، `back`، `forward`، `refresh`، `getUrl`، `getTitle`
- أوامر العناصر: `$`، `$$`، `shadow$`، `click`، `setValue`، `getText`، أوامر `waitFor*`، وغيرها
- `execute`، `actions`، `addInitScript`
- ملفات تعريف الارتباط: تستخدم `getCookies` و`setCookies` و`deleteCookies` ملفات تعريف الارتباط الخاصة بنافذة الاختبار (سياق المستخدم الخاص بها مع `'userContexts'`)، كما هو موضح في [تغييرات سلوك أوامر عناصر BiDi](#behavior-changes-of-the-bidi-element-commands)
- `mock()`: المحاكاة (mock) التي تُنشأ في اختبار متوازٍ لا تعترض ولا تسجّل إلا طلبات نافذة ذلك الاختبار وإطاراتها، لذا يمكن لاختبارين محاكاة عنوان URL نفسه. يمكن لاختبار أن يتجاوز محاكاة لعنوان URL نفسه أنشأها `beforeSuite` في `wdio.conf.ts`: تستجيب محاكاة الاختبار في نافذته، وتستمر محاكاة `beforeSuite` في الاستجابة في النوافذ الأخرى. أنشئ محاكاة افتراضية في `beforeSuite` وتجاوزها في الاختبار، أو في خطاف `before()` أو `beforeEach()` في ملف spec. راجع [أي محاكاة تستجيب لطلب ما](/docs/api/mock#which-mock-answers-a-request)
- `mockClearAll()`، `mockRestoreAll()`: فقط المحاكيات التي أنشأها الاختبار، بما في ذلك في خطاف `before()` الخاص به وفي علامات التبويب التي فتحها. أما المحاكيات التي أُنشئت في خطاف `beforeSuite` في `wdio.conf.ts`، خارج نوافذ الاختبار، فتبقى
- لقطات الشاشة: `saveScreenshot`، `takeElementScreenshot`

## الأوامر التي ترمي استثناءً في الوضع المتوازي {#commands-that-throw-in-parallel-mode}

تعمل بعض الأوامر على المتصفح بأكمله أو الجلسة بأكملها، لذا لا يمكنها استهداف نافذة اختبار واحد. داخل اختبار متوازٍ، ترمي استثناءً بدلًا من التأثير على اختبار آخر:

| الأوامر | السبب | البديل |
| --- | --- | --- |
| `getWindowSize`، `setWindowSize` | نافذة نظام التشغيل مشتركة | استخدم `browser.setViewport()` لتحديد حجم صفحة الاختبار. تتشارك الاختبارات المتوازية نافذة نظام تشغيل واحدة |
| `throttleNetwork`، `throttleCPU` | تُطبَّق على المتصفح بأكمله | شغّل تلك الاختبارات بدون الوضع المتوازي |
| `closeWindow`، `switchToParentFrame` | تغيّر النافذة المُركَّز عليها، التي تتشاركها جميع الاختبارات | أبقِ كل اختبار في نافذته الخاصة |
| `reloadSession`، `setTimeout` | تغيّر الجلسة التي تتشاركها جميع الاختبارات | استدعها في خطاف `before` في `wdio.conf.ts` |
| `acceptAlert`، `dismissAlert`، `getAlertText`، `sendAlertText` | التنبيهات تنتمي إلى سياق تصفح | استدعها على السياق الذي تُرجعه `browser.url()`: `const page = await browser.url('https://webdriver.io'); await page.acceptAlert()`. استخدم `page.acceptAlert(text)` بدلًا من `sendAlertText(text)`. تعمل `dismissAlert()` و`getAlertText()` على السياق أيضًا |
| `getComputedRole`، `getComputedLabel` | لا يستطيع WebDriver BiDi قراءتها | شغّل تلك الاختبارات بدون الوضع المتوازي |

أُزيل `switchWindow` من جميع جلسات WebDriver BiDi في الإصدار v10، وليس في الوضع المتوازي فقط. وهو يرمي ``switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. Hold the browsing context returned by `browser.url()` or `browser.newWindow()`, or find one with `browser.browsingContexts()`.`` احتفظ بكائن السياق بدلًا من التبديل إليه.

يرفض WebdriverIO مربعات الحوار (prompts) تلقائيًا ما لم يكن هناك شيء يستمع إلى حدث `dialog`، لذا سجّل مستمعًا (`browser.on('dialog', () => {})`) قبل أن تجيب على مربع حوار من اختبار.

كذلك ترمي جميع أوامر WebDriver Classic الأخرى استثناءً. المسموح بها فقط هي `status` و`getTimeouts` و`getWindowHandles`. إذا عاد أحد أوامر WebdriverIO إلى WebDriver Classic في الوضع المتوازي دون أن تستدعي أمر Classic، يُرجى [الإبلاغ عن ذلك](https://github.com/webdriverio/webdriverio/issues/new/choose).

## الخطافات والمهلات {#hooks-and-timeouts}

### Mocha {#mocha-1}

- تعمل `before()` و`after()` في ملف spec **مرة واحدة لكل اختبار**، وليس مرة واحدة لكل `describe`، لأن لكل اختبار نافذته الخاصة. يشغّل كل اختبار `before` و`beforeEach` والاختبار و`afterEach` و`after` في نافذته. ضع الإعداد الذي يجب أن يعمل مرة واحدة لكل ملف spec في خطافي `beforeSuite` / `afterSuite` في `wdio.conf.ts`. فهذه تعمل مرة واحدة، خارج أي نافذة اختبار.
- لأن كل اختبار يشغّل خطافاته الخاصة، فإن الخطاف الفاشل لا يؤثر إلا على اختباره. يُبلَّغ عن فشل `before()` أو `after()` مرة واحدة لكل اختبار، وليس مرة واحدة لـ `describe`، لأن الوضع المتوازي يشغّله مرة لكل اختبار. لا يوقف فشل `beforeEach()` أو `afterEach()` الاختبارات الأخرى في `describe`. أما في التشغيل التسلسلي، فيتخطاها Mocha. مع `failHookAffectedTests` (الافتراضي)، يفشل الاختبار الذي يتخطاه `before()` أو `beforeEach()` الفاشل بالنص نفسه كما في التشغيل التسلسلي. قد يختلف عنوان الخطاف فقط: فـ `beforeEach()` الفاشل يذكر اختبار نافذته (`"before each" hook for "t2"`)، بينما يذكر التشغيل التسلسلي الاختبار الأول لجميعها.
- يُطبَّق `mochaOpts.timeout` فقط. يرمي `this.timeout()` في اختبار أو خطاف استثناءً، ويُتجاهل `it(...).timeout()` أو مهلة `describe` مع تحذير. راجع [مهلات Mocha وخطافات WebdriverIO](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks).
- لا يُدعم `mochaOpts.bail` ولا إعادات المحاولة في Mocha، وتؤدي إلى فشل التشغيل: `mochaOpts.retries`، و`this.retries(n)` في `describe`، و`it(...).retries(n)`. يرمي `this.retries()` في اختبار أو خطاف استثناءً. تعمل [إعادات المحاولة في WebdriverIO](./Retry.md) (`it(title, fn, retries)`) في الوضع المتوازي.
- تعمل `.only()` و`this.skip()` و`grep` و`fgrep` و`invert` كما في التشغيل التسلسلي.
- الخطأ الذي لا ينتظره أي اختبار (مثل مؤقت يرمي استثناءً) يُفشل الاختبار أو الخطاف الخاص بالنافذة التي جاء منها، وتستمر الاختبارات الأخرى. كما في التشغيل التسلسلي، لا يُفشل الرفض غير المعالج (unhandled rejection) أي اختبار، ومع `mochaOpts.allowUncaught` ينهي الخطأ العامل. الخطأ الذي يأتي بعد انتهاء اختباره، بينما لا تزال اختبارات أخرى تعمل، يُفشل التشغيل ويُسجَّل، لكن لا يعرضه أي اختبار (يعرضه التشغيل التسلسلي على الاختبار الذي يعمل في ذلك الوقت). بعد إغلاق النافذة الأخيرة، ينهي مثل هذا الخطأ العامل، كما في التشغيل التسلسلي. وينطبق الأمر نفسه على الخطأ الصادر من باعث أحداث (event emitter) أنشأه الكود خارج اختبار، وعلى Node.js 22 بالنسبة للخطأ الصادر من `queueMicrotask()`، لأن نافذة الاختبار غير معروفة هناك.
- لا تُطبَّق `mochaOpts.dryRun` و`forbidPending` و`checkLeaks` في الوضع المتوازي بعد: تعمل الاختبارات، ولا يفشل الاختبار المعلّق، ولا يُبلَّغ عن التسرب العام (global leak).

### Cucumber {#cucumber-1}

- تعمل `BeforeAll` / `AfterAll` وخطافا `beforeFeature` / `afterFeature` في `wdio.conf.ts` مرة واحدة لكل عامل، وليس مرة واحدة لكل ميزة. يُبلَّغ عن `BeforeAll` / `AfterAll` مرة واحدة، عند بدئه وعند انتهائه: `BeforeAll` كخطاف للميزة الأولى، و`AfterAll` كخطاف للميزة الأخيرة، كما في التشغيل التسلسلي. يتلقى `beforeFeature` / `afterFeature` الـ uri والميزة الخاصة بملف feature الأول فقط، وهذا مهم عندما يشغّل عامل واحد عدة ملفات feature، مثل ملفات spec المجمّعة. تعمل خارج نافذة أي سيناريو، لذا يجب ألا تستخدم أوامر تحتاج إلى نافذة.
- تعمل `Before` / `After` و`BeforeStep` / `AfterStep` وخطافات السيناريو والخطوة في `wdio.conf.ts` لكل سيناريو، في نافذة ذلك السيناريو.
- القيمة الافتراضية لـ `cucumberOpts.strict` هي `true`، كما في Cucumber: الخطوة المعلّقة تُفشل التشغيل. اضبط `strict: false` للسماح بنجاحها.
- مع `failFast`، تكتمل السيناريوهات التي تعمل بالفعل في نوافذ أخرى بعد الفشل الأول. ويُبلَّغ عن السيناريوهات التي لم تبدأ على أنها متخطاة، كما في التشغيل التسلسلي.
- مع `ignoreUndefinedDefinitions: true`، تُفشل الخطوة الملتبسة (مع `failAmbiguousDefinitions: false`) التشغيل. بينما ينجح التشغيل التسلسلي في هذه الحالة.
- لا تعمل منسّقات Cucumber (`format`، `formatOptions`، `publish`)، لذا لا تكتب أي ملف.
- الخطأ الذي لا تنتظره أي خطوة (مثل مؤقت يرمي استثناءً، أو رفض غير معالج) يُفشل الخطوة أو الخطاف الخاص بالنافذة التي جاء منها، كما في التشغيل التسلسلي، وتستمر السيناريوهات الأخرى. الخطأ الذي يأتي بعد انتهاء سيناريوه، بينما لا تزال سيناريوهات أخرى تعمل، يُفشل التشغيل ويُسجَّل، لكن لا تعرضه أي خطوة (يعرضه التشغيل التسلسلي على الخطوة التي تعمل في ذلك الوقت). وينطبق الأمر نفسه على الخطأ الصادر من باعث أحداث أنشأه الكود خارج سيناريو، وعلى Node.js 22 بالنسبة للخطأ الصادر من `queueMicrotask()`، لأن نافذة السيناريو غير معروفة هناك. الخطأ في `BeforeAll` / `AfterAll` يُفشل ذلك الخطاف، كما في التشغيل التسلسلي.

### كلا الإطارين {#both-frameworks}

تُغلق نافذة الاختبار بمجرد انتهاء الاختبار. لا تبدأ مؤقتات أو وعودًا (promises) تستمر في العمل بعد انتهاء الاختبار.

## تغييرات سلوك أوامر عناصر BiDi {#behavior-changes-of-the-bidi-element-commands}

تستبدل `'wdio:experimentalBiDiCommands': true` تنفيذ عدة أوامر عناصر في كل اختبار من الجلسة، سواء كان تسلسليًا أو متوازيًا:

- ترسل `addValue` و`clearValue` أحداث DOM اصطناعية، وليس أحداث مفاتيح موثوقة.
- تتبع `getAttribute` قواعد WebDriver لقيم الخصائص والسمات.
- يُرسَل `click` عبر Actions API.
- في صفحة بلا مضيف، مثل `about:blank`، ترمي `setCookies` استثناءً لملف تعريف ارتباط بدون `domain`.
- تستخدم `getCookies` و`setCookies` و`deleteCookies` وعاء ملفات تعريف الارتباط الخاص بالنافذة (قسم تخزين WebDriver BiDi لسياق المستخدم الخاص بها)، كما يفعل Puppeteer. تحتفظ `getCookies` و`deleteCookies` بملفات تعريف الارتباط التي تراها الصفحة حسب النطاق والمسار، أو مع وجود `domain` في عامل التصفية بملفات تعريف الارتباط الخاصة بذلك النطاق، أيًّا كانت الصفحة المفتوحة. تبقى ملفات تعريف الارتباط الآمنة والمقسّمة (CHIPS) في النتيجة، وكذلك ملف تعريف ارتباط مضيف الصفحة المقسّم تحت موقع علوي آخر. ترسل `setCookies` قيمة `domain` كما هي: `example.com` هو ملف تعريف ارتباط خاص بالمضيف فقط، و`.example.com` يذهب أيضًا إلى النطاقات الفرعية. تقرأ `getCookies(filter, sourceOrigin)` قسم تخزين WebDriver BiDi لذلك الأصل، وتقرأ `getCookies(filter, null)` جميع ملفات تعريف الارتباط للنافذة. تكون `sameSite` بأحرف صغيرة في النتيجة. لا تُعاد محاولة أخطاء BiDi باستخدام WebDriver Classic.

شغّل مجموعة اختباراتك مرة واحدة مع القدرة وبدون `parallelMode` للعثور على الاختبارات التي تعتمد على سلوك Classic.

## المُبلِّغات (Reporters) {#reporters}

المُبلِّغات التي توسّع [`@wdio/reporter`](./CustomReporter.md) تُبلّغ عن الاختبارات المتوازية تحت المجموعة الصحيحة، وتُرفق الأمر بالاختبار الذي أرسله سياق التصفح الخاص به.

يدعم `@wdio/allure-reporter` الوضع المتوازي مع Mocha وCucumber. مع Mocha، يكتب نتيجة الاختبار عند انتهاء الاختبار وخطافي `afterEach()` و`after()` الخاصين به. تعمل خطافات `before()` و`after()` مرة واحدة لكل اختبار في الوضع المتوازي، لذا يعرض التقرير تجهيزاتها (fixtures) مرة لكل اختبار. مع Cucumber، يحتفظ كل سيناريو بنتيجته وخطواته ومرفقاته الخاصة.

يدعم `@wdio/spec-reporter` الوضع المتوازي: تُعرض كل كتلة `describe` في Mocha وكل سيناريو في Cucumber تحت أصله الخاص، حتى عندما تعمل الاختبارات في الوقت نفسه.

يدعم `@wdio/cucumberjs-json-reporter` الوضع المتوازي: يحتفظ كل سيناريو بخطواته وخطافاته وأسطر خطواته ومرفقاته الخاصة. المرفق الصادر من كود يعمل خارج سيناريو، مثل خطاف `after` في WebdriverIO، يذهب إلى السيناريو الذي بدأ أخيرًا. لا يظهر خطاف `BeforeAll` أو `AfterAll` الفاشل في JSON، لأنه لا يوجد سيناريو يُرفق به.

يدعم `@wdio/html-reporter` الوضع المتوازي مع Mocha وCucumber. يعرض كل سجل ولقطة شاشة وفيديو تحت الاختبار الذي أرسله، حتى عندما يأتي من خطاف أو بعد انتهاء الاختبار. الحدث الصادر من كود يعمل خارج اختبار، مثل خطاف `AfterAll` أو رد نداء `browser.on()` (المستمع خاص بالجلسة بأكملها ويتلقى أحداث جميع نوافذ الاختبار)، يذهب إلى الاختبار الذي بدأ أخيرًا، ويسجّل المُبلِّغ تحذيرًا. الحدث الصادر قبل الاختبار الأول (مثل خطاف `before` في الإعدادات) يذهب إلى أول اختبار يبدأ.

يسجّل `@wdio/video-reporter` كل اختبار متوازٍ في فيديو خاص به، ويُرفقه بذلك الاختبار في Allure.

يجب ألا يفترض المُبلِّغ المخصص أن الاختبار ينتهي قبل أن يبدأ الاختبار التالي. راجع [المُبلِّغات والاختبارات المتوازية](./CustomReporter.md#reporters-and-parallel-tests).

## مزودو الخدمات السحابية {#cloud-vendors}

يسجّل مزودو الخدمات السحابية فيديو واحدًا ومجموعة سجلات واحدة وحالة اختبار واحدة لكل جلسة متصفح. في الوضع المتوازي، تتشارك اختبارات كثيرة تلك الجلسة، لذا لا تستطيع لوحة تحكم المزود تقسيم الفيديو أو السجلات أو حالة النجاح/الفشل حسب الاختبار. يتطلب `userContexts` أيضًا أن تدعم شبكة (grid) المزود `browser.createUserContext` (و`browser.removeUserContext` مع Mocha). لم يُختبر الوضع المتوازي بعد على أي مزود خدمات سحابية.

نوصي بإبقاء الوضع المتوازي معطّلًا عند التشغيل على مزود خدمات سحابية واستخدام [`maxInstances`](./OrganizingTestSuites.md) لتشغيل ملفات spec بالتوازي. لتعطيله، أزل `parallelMode` من خيارات الإطار. إذا أزلت `'wdio:experimentalBiDiCommands'` فقط، تعمل الاختبارات واحدًا تلو الآخر ويسجّل كل تشغيل تحذيرًا.

## استكشاف الأخطاء وإصلاحها {#troubleshooting}

### `parallelMode: "contexts" requires 'wdio:experimentalBiDiCommands': true to be set in capabilities` {#parallelmode-contexts-requires-wdioexperimentalbidicommands-true-to-be-set-in-capabilities}

أضف `'wdio:experimentalBiDiCommands': true` إلى القدرة. بدونها، تعمل الاختبارات واحدًا تلو الآخر. مع Cucumber، تكون الرسالة `Parallel mode (cucumberOpts.parallelMode: "contexts") requires "wdio:experimentalBiDiCommands" to be set in capabilities`.

### `... is set but the browser session does not support WebDriver Bidi` {#-is-set-but-the-browser-session-does-not-support-webdriver-bidi}

تستخدم الجلسة WebDriver Classic. أزل `'wdio:enforceWebDriverClassic': true` من القدرة، أو استخدم متصفحًا وبرنامج تشغيل يدعمان WebDriver BiDi. مع Cucumber، تكون الرسالة `Parallel mode (cucumberOpts.parallelMode: "contexts") requires a WebDriver Bidi session. Falling back to sequential execution.`

### `parallelMode: "userContexts" requires browser.createUserContext and browser.removeUserContext, which this driver does not support` {#parallelmode-usercontexts-requires-browsercreateusercontext-and-browserremoveusercontext-which-this-driver-does-not-support}

لا يستطيع برنامج التشغيل إنشاء سياقات مستخدم. استخدم `parallelMode: 'contexts'` أو حدّث المتصفح وبرنامج التشغيل. مع Cucumber، تكون الرسالة `cucumberOpts.parallelMode "userContexts" requires browser.createUserContext, which this driver does not provide. Use a driver with BiDi user context support or set parallelMode to "contexts" (shares cookies and storage between scenarios).`

### `... is not supported inside parallel mode tests because ...` أو `... is not supported in parallel mode` {#-is-not-supported-inside-parallel-mode-tests-because--or--is-not-supported-in-parallel-mode}

استدعى الاختبار أمرًا من [الأوامر التي ترمي استثناءً في الوضع المتوازي](#commands-that-throw-in-parallel-mode). استخدم البديل من الجدول.

### `bail is not supported in parallel mode` / `retries is not supported in parallel mode` {#bail-is-not-supported-in-parallel-mode--retries-is-not-supported-in-parallel-mode}

أزل `mochaOpts.bail` أو `mochaOpts.retries`، أو `this.retries(n)` / `.retries(n)` الخاص بالاختبار الذي يذكره الخطأ، أو شغّل ملف spec بدون `parallelMode`. لإعادة محاولة اختبار في الوضع المتوازي، استخدم [إعادات المحاولة في WebdriverIO](./Retry.md) (`it(title, fn, retries)`).

### `Suite-level hooks (before()/after()) run once per test in parallel mode` {#suite-level-hooks-beforeafter-run-once-per-test-in-parallel-mode}

يحتوي ملف spec على خطافات `before()` أو `after()`. وهي تعمل لكل اختبار. انقل الإعداد الذي يجب أن يعمل مرة واحدة فقط إلى `beforeSuite` / `afterSuite` في `wdio.conf.ts`.

## صفحات ذات صلة {#related-pages}

- [تنظيم مجموعات الاختبار](./OrganizingTestSuites.md): تشغيل ملفات spec بالتوازي باستخدام `maxInstances`
- [التجزئة (Sharding)](./Sharding.md): تقسيم مجموعة الاختبارات على عدة أجهزة
- [الأطر](./Frameworks.md): جميع خيارات Mocha وCucumber
- [بروتوكولات الأتمتة](./AutomationProtocols.md): WebDriver BiDi وWebDriver Classic