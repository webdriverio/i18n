---
id: v10-migration
title: من الإصدار v9 إلى v10
description: تحديث مشروع WebdriverIO من الإصدار v9 إلى v10، بما في ذلك كل التغييرات الجذرية ومهارة لوكيل البرمجة تطبّق هذا الدليل.
---

يجمع هذا الدليل التغييرات الجذرية في WebdriverIO `v10` وما يجب عليك فعله حيالها.

على عكس الإصدارات الرئيسية السابقة، لا يمكن تطبيق معظم هذه التغييرات باستخدام [codemod](https://github.com/webdriverio/codemod) الخاص بـ WebdriverIO، لأنها تعتمد على المعنى الفعلي لاختباراتك. [توقيعات الأوامر القديمة](#legacy-command-signatures) أدناه هي استبدالات آلية. ويصف كل قسم آخر كيفية العثور على المواضع المتأثرة في مجموعة اختباراتك.

## الترحيل باستخدام وكيل برمجة {#migrate-with-a-coding-agent}

أعطِ وكيلك مهارة الترحيل إلى v10 واطلب منه ترحيل مجموعة الاختبارات إلى WebdriverIO v10 باتباع هذه الصفحة. المهارة هي الإجراء: ما الذي يجب البحث عنه، وأي codemod يجب تشغيله، ومتى يجب التوقف. وهذه الصفحة هي المرجع الموثوق لكل تغيير جذري.

ثبّتها من المشروع الذي تقوم بترقيته. تقرأ [أداة skills CLI](https://skills.sh) الملف [`.agents/skills/wdio-v10-migration/SKILL.md`](https://github.com/webdriverio/webdriverio/blob/main/.agents/skills/wdio-v10-migration/SKILL.md) من هذا المستودع وتكتبه في مجلد المهارات الخاص بالوكلاء الذين تختارهم:

```sh
npx skills add webdriverio/webdriverio --skill wdio-v10-migration
```

يثبّت الخيار `--skill wdio-v10-migration` هذه المهارة. المهارات الخاصة بالعمل على مستودع WebdriverIO مُعلَّمة بأنها داخلية ولا تُعرض. تسألك أداة CLI عن الوكلاء الذين تريد التثبيت لهم وتكتب المهارة في مجلد المشروع الخاص بكل وكيل. يمكنك أيضًا إرفاق ذلك الملف بالمحادثة.

لا تظهر المحددات الصارمة وقوائم `specs` / `exclude` المجردة في الـ capabilities إلا عند تشغيل مجموعة الاختبارات. لا تستطيع المهارة الحكم عليها من الشيفرة المصدرية وحدها.

## Node.js {#nodejs}

يتطلب WebdriverIO v10 الإصدار Node.js 22.23.4 أو 24.22.1 أو 26.12.1، أو إصدارًا أحدث من هذه الخطوط. هذه هي الإصدارات الأولى التي تحتوي على [مخزن CA المحدَّث](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases) بسبب اختراق الشهادة الوسيطة لـ eMudhra. لم يعد Node.js 18 و20 مدعومَين، كما أن Node.js 23 و25 غير مدعومَين. يغطي CI الإصدارات Node.js 22 و24 و26.

## اختبارات المكوّنات {#component-tests}

لا يزال مشغّل المتصفح يعمل في Chrome 90 وEdge 90 وFirefox 90 وSafari 14.1 أو أحدث. راجع [دعم المتصفحات](/docs/component-testing#browser-support).

تبقى الشيفرة المُمرَّرة إلى `browser.execute` عند ES2021، بحيث يمكن تشغيلها في المتصفحات الأقدم قيد الاختبار. لم يتغير هذا الحد الأدنى.

## Mocha {#mocha}

يعتمد `@wdio/mocha-framework` و`@wdio/browser-runner` على [Mocha 12](https://mochajs.org/blog/mocha-12-stable/). يحتاج Mocha 12 إلى Node.js `^20.19.0 || >=22.12.0`، وهو ما يغطيه الحد الأدنى لـ v10 وهو Node.js 22.23.4.

```diff
- mochaOpts: { compilers: ['ts:ts-node/register'] }
+ mochaOpts: { require: ['ts-node/register'] }
```

أُزيل `mochaOpts.compilers`. فقد أزال Mocha الخيار `--compilers` المهمَل منذ زمن طويل، لذا يتم تجاهل أي تعيينات متبقية للمترجمات. حمّل أدوات التحويل أو ملفات الإعداد الأخرى باستخدام `mochaOpts.require`.

يتبع WebdriverIO مهلة Mocha: `this.timeout()` في اختبار أو hook، و`mochaOpts.timeout: 0` الذي يعطّل المهلة. في v9، كان WebdriverIO يتجاهل `this.timeout()` داخل الاختبار، ومنذ 9.22 كان `mochaOpts.timeout: 0` يُفشل كل اختبار ("Timeout after -3ms"). لا يعيد وسيط `retry` في WebdriverIO تشغيل الاختبار بعد انتهاء المهلة. راجع [مهلات Mocha وhooks الخاصة بـ WebdriverIO](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)، وكذلك بالنسبة لـ `mochaOpts.parallelMode`. الجديد في v10: [الاختبارات المتوازية في ملف spec واحد](./ParallelTests.md) باستخدام `mochaOpts.parallelMode` أو `cucumberOpts.parallelMode`، و[`@wdio/vitest-framework`](./VitestFramework.md) لتشغيل ملفات Vitest باستخدام `framework: 'vitest'`.

القيمة الافتراضية لـ `failHookAffectedTests` هي `true`. يؤدي فشل hook من نوع `before` أو `beforeEach` إلى فشل الاختبارات التي تخطّاها ذلك الـ hook. اضبط `mochaOpts.failHookAffectedTests` على `false` للإبلاغ عن الـ hook فقط.

يحتوي عنوان الـ hook على الوصف أو اسم دالة الـ hook، كما في Mocha: `"before each" hook: login for "my test"` لـ `beforeEach('login', fn)` أو `beforeEach(function login () {})`، أو بدون اسم لـ hook مجهول: `"before each" hook for "my test"`. في v9 كان يحتوي على `wrappedHook`، وهو اسم الغلاف الخاص بـ WebdriverIO. ترى هذا العنوان في خطأ الاختبار الذي تخطّاه hook فاشل، وفي أسماء الـ hooks على مستوى الجذر، على سبيل المثال في Allure.

استخدم `expect-webdriverio` 8، راجع [expect-webdriverio 8](#expect-webdriverio-8). يمكن لـ Mocha تحميل تلك الحزمة مرتين في عملية واحدة؛ وهي تشارك حالة التأكيدات بين هاتين النسختين ([expect-webdriverio#2221](https://github.com/webdriverio/expect-webdriverio/pull/2221)).

تغييرات Mocha 12 التي قد تتسرب عبر `mochaOpts`:

- يقبل `grep` علامات RegExp الحديثة.
- لا يزال `ui` هو `bdd` أو `tdd` أو `qunit` أو `exports`. يجب أن تحتفظ الواجهات المخصصة باللاحقة `*-bdd` أو `*-tdd` أو `*-qunit`.
- لا يزال `parallel` غير مدعوم. يتولى WDIO التوازي على مستوى ملفات spec؛ وسيُطلق مجمّع العمّال الخاص بـ Mocha خطأً إذا فعّلته.

Mocha 12 يعتمد ESM أولًا (`"type": "module"`). لا يزال `require('mocha')` البرمجي يعمل على Node 22 عبر `require(esm)`. لم تتغير واجهة WDIO Mocha CLI (`wdio run … --mochaOpts.*`)؛ أما واجهة CLI الخاصة بـ Mocha فتستخدم الآن `util.parseArgs` بدلًا من yargs.

## Cucumber {#cucumber}

يعتمد `@wdio/cucumber-framework` على [`@cucumber/cucumber` 13](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300).

يتطلب Cucumber 13 الإصدار Node.js 22 أو 24 أو 26 أو أحدث. لا يعمل على Node.js 20 أو 23 أو 25. تُعلن حزمة إطار العمل عن نطاق v10، الذي يستبعد أيضًا Node.js 23 و25.

```diff
- cucumberOpts: { tagExpression: '@smoke' }
+ cucumberOpts: { tags: '@smoke' }
```

لا يوجد اسم بديل لـ `tagExpression`. يؤدي تعيينه إلى إطلاق خطأ، حتى لا يتسبب مرشّح متبقٍّ في تشغيل كل السيناريوهات بصمت.

لم يعد Cucumber 13 يصدّر `Cli`. تمر عمليات التشغيل البرمجية عبر `runCucumber` من `@cucumber/cucumber/api`، وهو ما يستخدمه المحوّل بالفعل.

التغييرات الجذرية الأخرى في Cucumber 13 (مسارات المنسّقات الملتبسة، والعمّال المتوازيون، و`BeforeAll` / `AfterAll`) موصوفة في [دليل الترقية الخاص بـ Cucumber](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300).

### `strict` والملفات الشخصية (profiles) {#strict-and-profiles}

القيمة الافتراضية لـ `cucumberOpts.strict` هي `true`، كما في Cucumber: تؤدي خطوة معلّقة إلى فشل التشغيل، ولا تزال المراسِلات تعرض الخطوة على أنها معلّقة. اضبط `strict: false` للحفاظ على سلوك v9.

تُستخدم القيم الموجودة في ملف profile أو ملف إعدادات Cucumber: الملف المحدد في `cucumberOpts.file`، أو في غيابه، ملف Cucumber الافتراضي في مجلد العمل (`cucumber.js` أو `.cjs` أو `.mjs` أو `.json` أو `.yaml` أو `.yml`). تتغلب القيمة في `cucumberOpts` على الـ profile؛ وفي السابق، كانت القيم الافتراضية لـ WebdriverIO (مثل `retry: 0`) تتغلب أيضًا، لذلك لم يكن بإمكان الـ profile سوى تعيين بعض الخيارات. تُحمَّل أيضًا قائمتا `require` و`import` من الـ profile، مع تلك الموجودة في `cucumberOpts`. لا تُستخدم `paths` و`requireModule` و`loader` من الـ profile، ويسجّل العامل تحذيرًا: استخدم `specs` و`cucumberOpts.requireModule` (لدى WebdriverIO مُحمِّل TypeScript خاص به). كما لا يُحمَّل المجلد الموجود في `require` أو `import` الخاصين بالـ profile، مع تحذير: استخدم نمط glob مثل `features/support/**/*.js`. احذف ملف إعدادات Cucumber الذي لا تستخدمه، أو اضبط `cucumberOpts.file: false`.

### الـ hooks من نوع `BeforeAll` و`AfterAll` {#beforeall-and-afterall-hooks}

يتم الآن الإبلاغ عن `BeforeAll` / `AfterAll` في Cucumber باعتباره hook للـ feature، سواء نجح أو فشل (في السابق، لم يكن الفاشل منها يظهر في أي تقرير). تنتمي أوامر المتصفح وسجلات الـ console في جسمه إلى الـ hook: كانت تلك الخاصة بـ `AfterAll` سابقًا على آخر خطوة من آخر سيناريو. يعرض Allure كل واحد منها كـ fixture للـ feature (اضبط `disableMochaHooks: true` لإخفاء الناجحة منها)، ويدرجه `@wdio/json-reporter` في `hooks` الخاصة بالـ feature. لا يتم الإبلاغ عن الـ hooks الخاصة بـ WebdriverIO نفسه `beforeFeature` / `afterFeature`.

### uid الخاص بالـ feature {#feature-uid}

الـ uid الخاص بـ feature في Cucumber هو مسار ملف الـ feature بدءًا من `rootDir`، وليس اسم الملف: `features/admin/login.feature:1:1` بدلًا من `login.feature:1:1`. لم يعد ملفا feature يحملان الاسم نفسه في مجلدات مختلفة يتشاركان الـ uid نفسه. يستخدم `parent` و`fullTitle` الخاصان بالسيناريو هذا الـ uid. تُرمَّز الأحرف `%` و`:` و`#` في المسار إلى `%25` و`%3A` و`%23`، بحيث يظل `uid.split(':')[1]` هو السطر ولا يبدأ `#` إلا رقم جزء. في ملفات spec المجمّعة ذات الترتيب العشوائي، يكون لـ feature يبدأ مجددًا uid المجموعة `<uid>#2`.

مع `scenarioLevelReporter: true`، يأتي `historyId` الخاص بـ Allure من `fullTitle`، لذا يبدأ سجل Allure لكل سيناريو من جديد مع هذا التغيير. كما يبدأ من جديد عند تغيّر `rootDir` أو مسار ملف الـ feature. للحفاظ على سجل واحد لملفات الإعدادات الموجودة في مجلدات مختلفة، اضبط قيمة `rootDir` نفسها في كل منها.

## Jasmine {#jasmine}

يعتمد `@wdio/jasmine-framework` على [Jasmine 6](https://jasmine.github.io/upgrade-guides/6.0). تم اختبار Jasmine 6 على Node.js 20 و22 و24. يغطي الحد الأدنى لـ v10 وهو Node.js 22.23.4 هذا النطاق بالفعل.

أُزيل `jasmineNodeOpts`. اضبط إعدادات Jasmine باستخدام `jasmineOpts`. يؤدي تعيين `jasmineNodeOpts` إلى إطلاق خطأ:

```text
The option "jasmineNodeOpts" was removed in WebdriverIO v10. Use "jasmineOpts" instead.
```

```diff
- jasmineNodeOpts: { defaultTimeoutInterval: 60000 }
+ jasmineOpts: { defaultTimeoutInterval: 60000 }
```

لم يعد `jasmineOpts.failFast` يُقرأ. استخدم `jasmineOpts.stopOnSpecFailure`. لا يؤدي `failFast` المتبقي إلى إيقاف مجموعة الاختبارات. أما `failFast` في Cucumber فهو خيار مختلف ولا يزال يعمل.

```diff
- jasmineOpts: { failFast: true }
+ jasmineOpts: { stopOnSpecFailure: true }
```

أُزيل `jasmineOpts.stopSpecOnExpectationFailure`. استخدم `jasmineOpts.oneFailurePerSpec`. يؤدي تعيين المفتاح القديم إلى إطلاق خطأ:

```text
The option "jasmineOpts.stopSpecOnExpectationFailure" was removed in WebdriverIO v10. Use "jasmineOpts.oneFailurePerSpec" instead.
```

```diff
- jasmineOpts: { stopSpecOnExpectationFailure: true }
+ jasmineOpts: { oneFailurePerSpec: true }
```

عادت مطابِقات Jasmine المتزامنة لتكون متزامنة مجددًا. في v9، كان `expect` العام هو `expectAsync` الخاص بـ Jasmine، لذا كان `expect(1).toBe(1)` يُرجع promise. في v10، تُرجع المطابِقات المدمجة في Jasmine والمطابِقات التي تضيفها باستخدام `jasmine.addMatchers` القيمة `undefined`. لا تزال مطابِقات WebdriverIO ومطابِقات Jasmine غير المتزامنة ومطابِقات `jasmine.addAsyncMatchers` تُرجع promise، لذا واصل استخدام `await` معها. لا تحتاج إلى تغيير `await expect($('#logo')).toBeDisplayed()` إلى `expectAsync()`: يرسل `expect` العام مطابِقات WebdriverIO إلى `expectAsync` نيابةً عنك. ويستمر `await expect(1).toBe(1)` في العمل.

أصبح التأكيد المتزامن الفاشل بدون `await` يُفشل الـ spec الآن. في v9، كان promise مرفوضًا: إذا لم ينتظره شيء، كان يمكن أن ينجح الـ spec، مع ظهور رفض غير معالَج فقط في السجل. بعد الترقية، انظر إلى ملفات spec التي بدأت تفشل. لقد كان فيها فشل مخفي في v9، والإصلاح يكون في الاختبار أو في التطبيق، وليس في استدعاء `expect`:

```js
it('saves the form', async () => {
    const onSave = jasmine.createSpy('onSave')
    await submitForm(onSave)
    // v9: ينجح حتى عندما لا يتم استدعاء `onSave`
    // v10: يفشل عندما لا يتم استدعاء `onSave`
    expect(onSave).toHaveBeenCalled()
})
```

أصبحت نتيجة المطابِق المتزامن الآن `undefined`، لذا فإن استدعاء `.then()` أو `.catch()` عليها يطلق `TypeError`:

```diff
- expect(total).toBe(3).then(() => log('ok'))
+ expect(total).toBe(3)
+ log('ok')
```

آثار أخرى لهذا التغيير:

- يوقف `oneFailurePerSpec` الآن الـ spec عند أول تأكيد فاشل: فورًا في حالة المطابِق المتزامن، وعند استقرار الـ promise في حالة المطابِق غير المتزامن المنتظَر.
- تعمل مطابِقات الـ spy في Jasmine بدون `await`. في v9، كانت `toHaveBeenCalled` و`toHaveSpyInteractions` و`toHaveNoOtherSpyInteractions` تفشل برسالة "Does not take arguments"، وكان spy غير مستدعى ينجح بدون `await`.
- لم يعد `jasmine.addMatchers` يُستبدل، لذا لم يعد Jasmine يعرض تحذيره "Monkey patching detected".

أصبح فشل `afterAll` يُفشل التشغيل الآن. في v9، كان المراسِل يعرض الـ hook الفاشل، لكن التشغيل كان ينجح مع ذلك. ملف spec يبدأ بالفشل بهذه الطريقة كان فيه فشل مخفي في v9: أصلح الـ hook.

للمطابِق `toHaveSize` معنيان. على قيمة WebdriverIO، هو مطابِق WebdriverIO ويتحقق من حجم العنصر: عنصر، أو مصفوفة عناصر (بما في ذلك نتيجة `$$().filter()`)، أو `Element[]`، أو عنصر multi-remote، أو متصفح، أو سياق تصفح، أو mock، أو الغلاف `some()`، أو promise مثل `$()` القابل للتسلسل. على أي قيمة أخرى، هو مطابِق Jasmine ويتحقق من الطول. في v9، كان مطابِق Jasmine يعمل دائمًا.

```js
expect([1, 2]).toHaveSize(2)                                   // Jasmine، متزامن
await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO، غير متزامن
```

تتبع الأنواع القواعد نفسها. يعرّف `@wdio/jasmine-framework` الآن نوع `expect` العام بمطابِقات Jasmine، إضافةً إلى مطابِقات WebdriverIO ومطابِقات Jasmine غير المتزامنة، التي تُرجع promise. أزل `expect-webdriverio/jasmine-wdio-expect-async` من `types` في ملف `tsconfig.json`، لأنه يعرّف كل مطابِق على أنه غير متزامن. وأضف `jasmine` إن لم يكن موجودًا:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "types": ["node", "@wdio/globals/types", "expect-webdriverio/jasmine-wdio-expect-async", "@wdio/jasmine-framework"]
+        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
     }
 }
```

يعمل `expect.oneOf()` و`expect.multiRemote()` الآن أيضًا في ملفات Jasmine. في السابق، لم يكونا موجودين على `expect` الخاص بـ Jasmine وقت التشغيل.

## expect-webdriverio 8 {#expect-webdriverio-8}

تتطلب `@wdio/globals` و`@wdio/runner` و`@wdio/browser-runner` الحزمة `expect-webdriverio` 8 كاعتمادية نظيرة (peer dependency). في v9، كانت `expect-webdriverio` 5 أو 6 أو 7. إذا كان ملف `package.json` يدرج `expect-webdriverio`، فحدّثها إلى الإصدار 8 في التغيير نفسه الذي تحدّث فيه حزم `@wdio/*`.

لدى `expect-webdriverio` 8 تغييرات جذرية خاصة بها. يسرد [دليل الترحيل من v7 إلى v8](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v7-to-v8) الخاص بها كل تغيير وبديله. إذا كنت تنتقل من `expect-webdriverio` 5 أو 6، فاقرأ أيضًا [دليل الترحيل من v5 إلى v6](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v5-to-v6): يزيل الإصدار 8 واجهات برمجة التطبيقات التي أُهملت من 5.6.9 إلى 6.0.0. لا يوجد دليل ترحيل للإصدار 7. فهو يضيف دعم multi-remote، وأصبح `toMatchSnapshot()` و`toMatchInlineSnapshot()` على `$$()` يخزّنان `outerHTML` لكل عنصر: حدّث تلك اللقطات. هذه هي التغييرات الأكثر احتمالًا للتأثير على مجموعة الاختبارات:

- يقارن `toHaveText` على `$$()` العناصر فهرسًا بفهرس. تفشل مصفوفة متوقعة بترتيب مختلف عن الصفحة. استخدم ترتيب الصفحة، أو `expect.oneOf()` أو `expect.arrayContaining()`.
- تؤدي مصفوفة من القيم المتوقعة على عنصر واحد إلى فشل `toHaveText` و`toHaveHTML` و`toHaveComputedLabel` و`toHaveComputedRole` و`toHaveElementClass`. استخدم `expect.oneOf()`. بالنسبة لـ `toHaveElementClass`، كانت المصفوفة تعني "يحتوي على أي من هذه الأصناف": استخدم `expect.oneOf()`، أو تأكيدًا واحدًا لكل صنف عندما يجب أن يحتوي العنصر عليها جميعًا.
- يطلق مطابِق القوائم (`expect.arrayContaining()` و`expect.arrayOf()`) على عنصر واحد، أو مع `some()`، خطأً. على `$$()`، يقارن قيم جميع العناصر دفعة واحدة.
- لا تتطابق السمة أو الخاصية المفقودة أبدًا، ولا حتى مع مطابِق يقبل غياب القيمة، مثل `expect.not.stringContaining()`.
- تُقارن قيم `URL` و`Set` و`Map` والقيم الثنائية بمحتواها. قد يفشل الآن تأكيد كان ينجح عن طريق الخطأ.
- لم تعد الأنواع المساعدة عامة. يفشل الملف الذي يستخدم `Test` أو `TestResult` أو `Scenario` أو `WdioCustomMatchers` بدون استيراد برسالة `Cannot find name`: استخدم `Frameworks.Test` و`Frameworks.TestResult` و`Frameworks.Scenario` من `@wdio/types`، و`ExpectWebdriverIO.Matchers`.
- أُزيل `setFeatureFlags()` والخيار `featureFlags`.
- أُزيلت واجهات برمجة التطبيقات المهملة التالية: `setOptions` (استخدم `setDefaultOptions`)، و`getConfig` (استخدم `getDefaultOptions`)، و`matchers` (استخدم `wdioCustomMatchers`)، و`toHaveAttr` (استخدم `toHaveAttribute`)، و`toHaveClass` (استخدم `toHaveElementClass`)، و`toBeRequestedWithResponse()` (استخدم `toBeRequestedWith({ response })`)، و`expect-webdriverio/types` (استخدم `expect-webdriverio/expect-global`).
- يحصل الـ hookان `beforeAssertion` و`afterAssertion` على اسم الاسم البديل الذي استدعاه الاختبار، بالنسبة لـ `toBeExisting` و`toBePresent` و`toHaveLink` و`toHaveValue` و`toBeRequested`. في v9، كانا يحصلان على اسم المطابِق الكامن خلف الاسم البديل، على سبيل المثال `toExist` لـ `toBeExisting`.
- على متصفح multi-remote، مرّر نتيجة `$$()` إلى `expect`. لا يتم التعرف على مصفوفة عادية مثل `[...elements]` أو `Array.from(elements)` على أنها عناصر، ويفشل التأكيد.

على متصفح multi-remote، يتحقق تأكيد واحد من كل نسخة، ويوفّر `expect.multiRemote()` قيمة متوقعة واحدة لكل نسخة. راجع [تأكيدات Multiremote](/docs/multiremote#assertions).

أصبح `autoAssertOnTestEnd: false` يسري مفعوله الآن. كان v9 يتجاهله، لذا كانت إخفاقات التأكيدات اللينة تُفشل الاختبار دائمًا. إذا عيّنته، فاستدعِ `expect.assertSoftFailures()` في اختباراتك، أو أزل الخيار: وإلا فلن يؤدي فشل التأكيد اللين إلى فشل الاختبار بعد الآن.

## حزم المشغّلات (Driver) {#driver-packages}

يشغّل WebdriverIO v10 متصفحات Firefox وEdge وSafari باستخدام `geckodriver` 8 و`edgedriver` 8 و`safaridriver` 3. في v9، كان يستخدم `geckodriver` و`edgedriver` 6 أو 7، و`safaridriver` 1 أو 2. يثبّتها WebdriverIO، لذا لا تحتاج إلى إدراجها بنفسك. إذا كان ملف `package.json` يدرج إحداها، فحدّثها في التغيير نفسه الذي تحدّث فيه حزم `@wdio/*`.

يأخذ `geckodriver` و`edgedriver` الحزمة `@wdio/logger` كاعتمادية نظيرة، لذا يسجّلان عبر الـ logger الخاص بتثبيت WebdriverIO لديك. في v9، كان `geckodriver` و`edgedriver` يجلبان نسختهما الخاصة من `@wdio/logger`، وكانت تلك النسخة الثانية تُفرغ ملف السجل في `outputDir`. شغّل `npm ls @wdio/logger`: يجب أن تكون كل نسخة بالإصدار 10. أي إضافة أو خدمة لا تزال تعتمد على الإصدار 9 يكون لها التأثير نفسه.

تسرد [ملاحظات ترقية المشغّلات](https://github.com/webdriverio/driver#upgrading-to-geckodriver-8-edgedriver-8-and-safaridriver-3) كل تغيير. يمكن أن تؤثر هذه التغييرات على مشروع WebdriverIO:

- تستخدم عمليات تنزيل المشغّلات `HTTPS_PROXY` و`HTTP_PROXY`. في v9، كانت عمليات تنزيل `geckodriver` و`edgedriver` تتجاهلهما. إذا كان هناك proxy معيّن في بيئتك ولكن يجب الوصول إلى CDN الخاص بالمشغّل مباشرة، فأضف مضيفه إلى `NO_PROXY`.
- لم يعد `geckodriver` يقرأ `GECKODRIVER_FILEPATH`. استخدم `GECKODRIVER_PATH`.
- يقبل `wdio:edgedriverOptions` و`wdio:safaridriverOptions` الخيار `spawnOpts`، كما يفعل `wdio:chromedriverOptions`.

## تنزيلات المتصفح {#browser-downloads}

في v9، كان WebdriverIO يفك ضغط ملفات zip الخاصة بـ Chrome وChromium وChromedriver بنفسه. في v10 يستخدم الأمر `unzip` الخاص بالنظام على Linux وmacOS (`tar.exe` أو PowerShell على Windows). صور Docker المصغّرة، مثل `node:24-slim`، لا تحتوي عليه: ثبّته، راجع [Docker](/docs/docker#images-where-webdriverio-downloads-the-browser).

في v9، كانت تنزيلات Chrome وChromium وFirefox وChromedriver تستخدم `HTTPS_PROXY` و`HTTP_PROXY`. في v10 تستخدمهما فقط عندما تكون الحزمة `proxy-agent` مثبتة في مشروعك، أو عندما يعمل Node.js مع `NODE_USE_ENV_PROXY=1`. يسجّل WebdriverIO تحذيرًا عندما يكون متغير proxy معيّنًا لكن التنزيل سيتجاهله. راجع [Proxy لتنزيلات المتصفح والمشغّل](/docs/proxy#proxy-for-browser-and-driver-downloads).

## Proxy باستخدام `setGlobalDispatcher` {#proxy-with-setglobaldispatcher}

يستخدم WebdriverIO v10 الإصدار `undici` 8. في v9، كان يستخدم `undici` 6. إذا كان ملف الإعدادات لديك يستدعي `setGlobalDispatcher` من `undici` الخاص بك، فحدّث تلك الحزمة إلى الإصدار 8. لا يرى WebdriverIO الـ dispatcher الذي يعيّنه `undici` 6، أو `undici` 7 الأقدم من 7.27: فتتخطى طلباته ذلك الـ proxy عندئذٍ، دون أي خطأ.

## ملف تعريف Chrome على Windows {#chrome-profile-on-windows}

في v9، كان عامل testrunner على Windows يعطي Chrome مجلد ملف التعريف `wdio-chrome-<worker id>-<time>` في `outputDir` (أو في المجلد المؤقت) عندما لا تعيّن الـ capabilities لديك `--user-data-dir`. كان المجلد يبقى على القرص بعد التشغيل، وكان من الممكن أن تحصل جلستان لعامل واحد، على سبيل المثال نسخ عامل multi-remote، على المجلد نفسه.

في v10، لا يضيف WebdriverIO أي مجلد لملف التعريف. يعطي ChromeDriver كل جلسة ملف تعريف مؤقتًا خاصًا بها في المجلد المؤقت للنظام، وكذلك بعد `reloadSession()`، كما هو الحال على Linux وmacOS. للاحتفاظ بملف تعريف، على سبيل المثال تفريغات الأعطال `Crashpad` الخاصة به، عيّن `--user-data-dir` الخاص بك. لا يغيّره WebdriverIO أو يحذفه أبدًا. أعطِ كل جلسة مجلدها الخاص: تُقرأ الـ capabilities في ملف الإعدادات مرة واحدة بواسطة المشغِّل (launcher)، لذا عيّن المجلد في `beforeSession`، الذي يعمل في كل عامل:

```js
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const config = {
    // ...
    beforeSession (config, capabilities) {
        if (!/chrom/i.test(capabilities.browserName ?? '')) {
            return
        }
        const chromeOptions = capabilities['goog:chromeOptions'] ??= {}
        if (chromeOptions.args?.some((arg) => arg.includes('user-data-dir'))) {
            return
        }
        chromeOptions.args = [...(chromeOptions.args ?? []), `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'my-profile-'))}`]
    }
}
```

تبقى هذه المجلدات على القرص بعد التشغيل: احذفها عندما لا تعود بحاجة إليها.

في إعدادات multi-remote، يحتوي `capabilities` على إدخال واحد لكل نسخة: افعل الشيء نفسه لكل `capabilities[name].capabilities`. مع capabilities من نوع W3C، استخدم `capabilities.alwaysMatch`.

## المتغير العام لـ Multi-remote {#multi-remote-global}

أُزيل المتغير العام `multiremotebrowser` بالأحرف الصغيرة، من `@wdio/globals` ومن المتغيرات العامة لـ `eslint-plugin-wdio` أيضًا. استخدم `multiRemoteBrowser`.

```diff
- import { multiremotebrowser } from '@wdio/globals'
+ import { multiRemoteBrowser } from '@wdio/globals'
```

## Capabilities {#capabilities}

لم يعد `specs` و`exclude` في الـ capabilities يُقرآن. استخدم `wdio:specs` و`wdio:exclude`.

```diff
  capabilities: [{
      browserName: 'chrome',
-     specs: ['./test/specs/chrome/**/*.js'],
-     exclude: ['./test/specs/chrome/skip.js']
+     'wdio:specs': ['./test/specs/chrome/**/*.js'],
+     'wdio:exclude': ['./test/specs/chrome/skip.js']
  }]
```

تبقى مفاتيح الإعدادات في المستوى الأعلى `specs` و`exclude`. لا تختار قائمة مجردة متبقية على capability ملفاتٍ لتلك الـ capability. تستخدم الـ capability عندئذٍ `specs` و`exclude` الموجودين في المستوى الأعلى.

أُزيل الاسمان البديلان `tunnelIdentifier` و`parentTunnel` من أنواع خيارات Sauce Labs. استخدم `tunnelName` و`tunnelOwner`.

## `--shard` {#--shard}

يبدأ `--shard` من الواحد. في v9، كان `--shard 0/4` لا يشغّل أي spec وينجح، وكان `--shard 0/1` يشغّل جميع ملفات spec. كلاهما يفشل الآن برسالة `the "shard.current" value has to be an integer between 1 and "shard.total"`. يجب أن تستخدم مصفوفة CI ذات فهرس يبدأ من 0 القيم من 1 إلى 4.

## TypeScript {#typescript}

أُزيلت الأنواع `Element` و`MultiRemoteBrowser` و`MultiRemoteElement` التي كانت تصدّرها `webdriverio`. استخدم مساحة الأسماء العامة `WebdriverIO`.

```diff
- import type { Element } from 'webdriverio'
- const elem: Element = await $('#foo')
+ const elem: WebdriverIO.Element = await $('#foo')
```

يُعلن `ChainablePromiseElement` الآن عن `then`، ويُعلن `ChainablePromiseArray` عن `then` و`catch` و`finally`. تصف الأنواع القابلة للتسلسل القيمة قبل `await`. ولم تعد تناسب القيمة بعد انتظارها:

```ts
let elem: ChainablePromiseElement
elem = await $('h1')
// TS2741: Property 'then' is missing in type 'Element' but required in type 'ChainablePromiseElement'.

let elems: ChainablePromiseArray
elems = await $$('li')
// TS2322: Type 'ElementArray' is not assignable to type 'ChainablePromiseArray'.
```

حدّد نوع القيمة المنتظَرة على أنه `WebdriverIO.Element` أو `WebdriverIO.ElementArray`:

```diff
- let elem: ChainablePromiseElement = await $('h1')
- let elems: ChainablePromiseArray = await $$('li')
+ let elem: WebdriverIO.Element = await $('h1')
+ let elems: WebdriverIO.ElementArray = await $$('li')
```

يطابق كلا النوعين القابلين للتسلسل الآن `T extends PromiseLike<unknown>`. يأخذ النوع الشرطي الذي يتحقق من `PromiseLike` فرعًا مختلفًا لـ `$()` و`$$()` عما كان في v9. على سبيل المثال، أصبح `Awaited<ChainablePromiseElement>` الآن `WebdriverIO.Element`، و`Awaited<ChainablePromiseArray>` هو `WebdriverIO.ElementArray`.

تغيّر نوع خصائص `$$()` غير المنتظَر. فهي متاحة فورًا، قبل أن يُحل الاستعلام، لذا اقرأها بدون `await` أو `.then()`:

| الخاصية | v9 | v10 |
|---|---|---|
| `selector` | `Promise<Selector>` | `Selector \| undefined` |
| `parent` | `Promise<...>` | العنصر الأب، وليس promise (انظر أدناه) |
| `foundWith` | لا يوجد | الأمر الذي وجد القائمة، مثل `$$` أو `custom$$` |
| `props` | لا يوجد | الوسائط الإضافية لذلك الأمر |

```diff
- const selector = await $$('li').selector
+ const selector = $$('li').selector
```

في استعلام متسلسل مثل `$('form').$$('input')`، يكون `parent` هو `$('form')` القابل للتسلسل حتى تُحل القائمة، ثم العنصر المحلول بعد ذلك. انتظر القائمة قبل أن تستخدم `parent` كعنصر.

وقت التشغيل، تُرجع `filter()` و`filterSeries()` و`slice()` على قائمة `$$()` قائمة عناصر، وليس مصفوفة عادية. تحتفظ النتيجة بـ `selector` و`foundWith` و`parent` و`props` الخاصة بالقائمة المصدر. في v9، كانت `filter()` تُرجع مصفوفة عادية بدون هذه الخصائص. لا تُظهر الأنواع هذا بعد: مُعلن أن `filter()` و`filterSeries()` تُرجعان `Promise<WebdriverIO.Element[]>`، و`slice()` تُرجع `WebdriverIO.Element[]`، لذا يبلغ TypeScript عن خطأ عند قراءة هذه الخصائص على النتيجة.

لا يعيد WebdriverIO تشغيل الاستعلام للقائمة المشتقة نفسها: لا ينتظر فهرس يتجاوز نهايتها مزيدًا من التطابقات، ولا يُرجع أبدًا عنصرًا استبعده المرشّح. لا يزال أعضاؤها هم عناصر الاستعلام المصدر، مع `selector` و`index` الأصليين. إذا أصبح أحد الأعضاء قديمًا (stale)، يجلبه WebdriverIO مجددًا من الاستعلام المصدر عند ذلك الفهرس، والذي قد يكون عنصرًا آخر إذا تغيّرت الصفحة. الشيفرة التي تعيد تشغيل استعلام قائمة من خصائص القائمة، على سبيل المثال `parent[foundWith](selector, ...props)`، تحصل على القائمة الكاملة، وليس القائمة المرشّحة.

تعيّن الحزم المنشورة `typeScriptVersion` على 6.0.3، بما يطابق إصدار TypeScript الذي يُترجم به هذا المستودع.

يقبل `browser.mock()` كلًا من `URLPattern` الخاص بـ `urlpattern-polyfill` و`URLPattern` الأصلي (العام في Node.js 24، والمعرّف النوع في مكتبة `dom` الخاصة بـ TypeScript 6).

يُهمل TypeScript 6 الخيارين `"moduleResolution": "node"` و`"baseUrl"`، ويجعل `strict` هو الافتراضي. يولّد `create-wdio` الآن `"moduleResolution": "bundler"` لمشاريع ESM و`"NodeNext"` لمشاريع CommonJS. إذا حدّثت TypeScript في مشروع قائم، فغيّر هذه الخيارات في ملف `tsconfig.json`.

لمشروع ESM:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
+        "moduleResolution": "bundler",
         "module": "ESNext"
     }
 }
```

لمشروع CommonJS، استخدم `NodeNext` لكلا الخيارين، كما يفعل `create-wdio`:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
-        "module": "CommonJS"
+        "moduleResolution": "NodeNext",
+        "module": "NodeNext"
     }
 }
```

يغيّر TypeScript 6 أيضًا القيمة الافتراضية لـ `types` إلى `[]`، لذا لم يعد يحمّل كل حزم `@types/*` المثبتة. إذا لم يكن في ملف `tsconfig.json` قائمة `types`، فإن المتغيرات العامة مثل `describe` و`it` الخاصة بـ Mocha تفشل برسالة `Cannot find name`. أدرج حزم الأنواع التي تستخدمها اختباراتك، كما يفعل `create-wdio`. على سبيل المثال، مع Mocha:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
+        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
     }
 }
```

يكتب `npm create wdio@latest` القيمتين `compilerOptions.target` و`compilerOptions.lib` على أنهما `es2024`. يحتاج فحص الأنواع لذلك الملف إلى TypeScript 5.7 أو أحدث. لا يقوم `tsx`، الذي يشغّل ملف الإعدادات والاختبارات، بفحص الأنواع، لذا لا يهم المترجم الأقدم إلا عندما تشغّل `tsc` بنفسك.

لا تتم إعادة كتابة ملف `tsconfig.json` الموجود. يحتفظ ملف الإعدادات المولَّد الذي يمدّد ملف إعدادات آخر بـ `target` و`lib` الخاصين بالملف الأب.

في الـ hook `afterAssertion`، أصبح نوع `params.result` الآن `{ pass, message }`، كما تعطيه المطابِقات. في v9، كان النوع `{ result, message }`، لكن `params.result.result` كان دائمًا `undefined` وقت التشغيل. اقرأ `params.result.pass`:

```diff
  afterAssertion (params) {
-     console.log(params.matcherName, params.result.result)
+     console.log(params.matcherName, params.result.pass)
  }
```

تكون `pass` بقيمة `true` عندما تطابق القيمة القيمة المتوقعة، وكذلك مع `.not`. وبالتالي مع `.not`، ينجح التأكيد عندما تكون `pass` بقيمة `false`. لا يخبرك الـ hook ما إذا كان الاختبار قد استخدم `.not`.

## hooks الأوامر {#command-hooks}

يشغّل أمر العنصر الـ hookين `beforeCommand` و`afterCommand` مرة واحدة، مع وسائط الأمر. في v9، كان يشغّلهما مرتين أو 3 مرات، وكان الاستدعاء الأول يحصل على `[]` كقيمة لـ `args`. لا يزال للأمر الذي يعمل داخل أمر آخر (على سبيل المثال `getElementText` داخل `getText`) زوجه الخاص. لا تعمل الـ hooks لدالة الحدث `emit`. يرى الـ hook الذي يعد الأوامر أو يقيس وقتها كل أمر مرة واحدة.

بالنسبة لأمر العنصر، يعمل `beforeCommand` قبل أن ينتظر WebdriverIO العنصر، لذا قد يكون العنصر لا يزال مفقودًا هناك. يعمل `afterCommand` بعد الانتظار وأي إعادة محاولة، مع نتيجة أو خطأ آخر محاولة. يستخدم الـ hook الذي يحتاج إلى العنصر الموجود `afterCommand`.

لا يزال الأمر المعدّل باستخدام `overwriteCommand()`، والاستعلام المتسلسل على promise (`$('a').$('b')`)، قادرين على تشغيل الـ hooks أكثر من مرة.

## المراسِلات (Reporters) {#reporters}

يُمرَّر حدث `result` الخاص بالمتصفح إلى المراسِلات باسم `client:afterCommand`. لم تعد تلك الحمولة ونوع `AfterCommandArgs` تحتوي على خاصية `name`. اقرأ `command` بدلًا منها. كانت الأوامر المخصصة ترسل `command` بالفعل.

```diff
  onAfterCommand(args) {
-     console.log(args.name)
+     console.log(args.command)
  }
```

### المراسِلات المخصصة مع Cucumber {#custom-reporters-with-cucumber}

في التشغيل التسلسلي، يرسل Cucumber الآن `test:end` بعد كل خطوة (أو كل سيناريو مع `scenarioLevelReporter`)، لذا يعمل `onTestEnd` كما في Mocha وJasmine. تنتهي محاولة سيناريو يعيد Cucumber تشغيلها مع `scenarioLevelReporter` بـ `onTestRetry` ولا تحصل على `onTestEnd`. أنهِ عملك لاختبار ما في `onTestEnd`، ولمثل هذه المحاولة في `onTestRetry`. المراسِل الذي ينفذ هذا العمل في `onTestPass` أو `onTestFail` بالإضافة إلى `onTestEnd`، لأن Cucumber لم يكن يرسل `onTestEnd`، ينفذه الآن مرتين.

تستدعي الخطوة التي تفشل في محاولة يعيد Cucumber تشغيلها الآن `onTestRetry`، وليس `onTestFail`. يزيل WebdriverIO تلك المحاولة من `this.counts` قبل أن يستدعي `onSuiteRetry`. راجع [المراسِل المخصص](/docs/customreporter).

### Allure {#allure}

أُزيل `addEnvironment(name, value)` من `@wdio/allure-reporter`. لم يكن له أي تأثير. عيّن صفوف البيئة باستخدام [`reportedEnvironmentVars`](/docs/allure-reporter) في خيارات مراسِل Allure.

### مراسِل JSON {#json-reporter}

يعد `state.failed` آخر محاولة فقط لاختبار أُعيدت محاولته. في v9، كان يعد كل محاولة فاشلة. مع `retries` في Mocha، و`retry` في Cucumber مع `scenarioLevelReporter`، و`retry` في Vitest، تبقى المحاولات السابقة في `suites[].tests` مع `state: 'failed'` و`retried: true`: تخطّها عندما يعد البرنامج النصي الخاص بك الاختبارات. مع `retry` في Cucumber على مستوى الخطوة، لا تكون المحاولات السابقة في الملف. مع Vitest، لا يُحتسب في `state.failed` الـ hook الخاص بمحاولة أُعيدت، ولا الـ hook الذي يكون خطؤه هو فشل اختباره.

### مراسِل JUnit {#junit-reporter}

في تشغيل multi-remote، يسمّي `classname` الخاص بحالة الاختبار والخاصية `capabilities` كل نسخة ومتصفحها، على سبيل المثال `chromeA-chrome_155_0_8059_85_mac+chromeB-chrome_155_0_8059_85_mac.a_test_case`. في v9، كان هذا الجزء فارغًا (`.a_test_case`). حدّث المرشّحات المطبّقة على هذه القيم. يبدأ سجل اختبارات هذه الاختبارات في أداة CI لديك من جديد مرة واحدة.

### مراسِل Cucumber JSON {#cucumber-json-reporter}

انتقل `wdio-cucumberjs-json-reporter` إلى مستودع WebdriverIO باسم [`@wdio/cucumberjs-json-reporter`](/docs/cucumberjs-json-reporter). حزمة المجتمع مخصصة لـ v9 فقط: فهي تثبّت `@wdio/reporter` 9 و`@wdio/logger` 9.

```sh
npm uninstall wdio-cucumberjs-json-reporter
npm install @wdio/cucumberjs-json-reporter --save-dev
```

يبقى `reporters: ['cucumberjs-json']` كما هو: يحمّل WebdriverIO `@wdio/cucumberjs-json-reporter` لهذا الاسم. استبدل الاستيرادات في ملفات الخطوات:

```diff
- import cucumberJson from 'wdio-cucumberjs-json-reporter'
+ import cucumberJson from '@wdio/cucumberjs-json-reporter'
```

الخيارات هي نفسها. تتبع ملفات JSON تنسيق Cucumber JSON بشكل أدق. تحقق من الأدوات والبرامج النصية التي تقرؤها:

- يكون `id` الخاص بالسيناريو `<feature id>;<scenario id>`، و`<feature id>;<rule id>;<scenario id>` لسيناريو داخل `Rule:`، كما في تنسيق Cucumber JSON. في السابق، لم يكن بين الأجزاء فاصل.
- يحتفظ `id` الخاص بالـ feature بأحرف مثل `:` و`/` (تتحول المسافات فقط إلى `-`)، كما في تنسيق Cucumber JSON. لا تتغير أسماء ملفات JSON، لكن جزء الـ feature الذي يزيد عن 200 بايت (على سبيل المثال كثير من الأحرف غير ASCII) يُقتطع وينتهي بقيمة hash (يسمح Linux بـ 255 بايت في اسم الملف)، ويبدأ اسم جهاز Windows مثل `con` بـ `_`.
- يكون `keyword` الخاص بالـ feature والسيناريو هو الكلمات المفتاحية الموجودة في الملف، على سبيل المثال `Scenario Outline` أو `Fonctionnalité`، كما في تنسيق Cucumber JSON. في السابق، كانت دائمًا `Feature` و`Scenario`.
- تحتوي السيناريوهات والخطوات على `line`.
- تكون الوسوم `{ name, line }`، كما في تنسيق Cucumber JSON؛ وتحصل وسوم السيناريو على السطر من ملف الـ feature. في السابق، كانت كائنات Cucumber داخلية تحتوي على `location` أو `id` أو `astNodeId` (عشوائي في كل تشغيل)، ولم يكن لوسوم السيناريو سطر.
- الـ hooks هي خطوات تحتوي على `hidden: true` وبدون `name`. في السابق، كان للـ hook قيمة `name` فارغة.
- وسيط doc string هو `{ content, line }`. في السابق، كان نص الـ doc string.
- الـ hook الذي يتخطاه Cucumber (بعد hook فاشل، أو hook يُرجع `'skipped'`) تكون حالته `skipped`، والـ hook الذي يُرجع `'pending'` تكون حالته `pending`، كما في تنسيق Cucumber JSON. في السابق، كانت `passed`.
- حالة الخطوة الملتبسة هي `ambiguous`، كما في تنسيق Cucumber JSON، ويسرد `error_message` الخاص بها تعريفات الخطوات المطابقة. في السابق، كانت `skipped` بدون سبب، أو `failed` مع `cucumberOpts.failAmbiguousDefinitions`.
- حالة الخطوة غير المعرّفة هي `undefined`. في السابق، كانت `failed`، أو `pending` مع `cucumberOpts.ignoreUndefinedDefinitions`.
- السيناريو الذي يعيد Cucumber تشغيله (`cucumberOpts.retry`) يحتوي فقط على خطوات آخر محاولة. في السابق، كان يحتوي على خطوات جميع المحاولات.
- مع `cucumberOpts.tagsInTitle`، لا تحتوي أسماء الـ feature والسيناريو والمعرّفات وأسماء الملفات على وسوم.
- عندما يشغّل عامل عدة ملفات feature (ملفات spec مجمّعة)، يكتب المراسِل ملفًا واحدًا لكل feature. في السابق، كانت جميع السيناريوهات تذهب إلى ملف أول feature.
- في جلسة multi-remote، تأتي البيانات الوصفية من النسخة الأولى.

كانت هذه مفقودة أو خاطئة في السابق: الخطوات `*`، والكلمة المفتاحية لخطوات `But`، والمرفقات من الـ hook `before` الخاص بـ WebdriverIO، والكائن المرفق كـ `text/plain` (أصبح نص JSON، وليس `[object Object]`)، وسلسلة JSON المرفقة كـ `application/json` (تبقى كما هي، ولا تُرمَّز مرة ثانية). تتبع الكلمات المفتاحية للخطوات ترويسة `# language:` في ملف الـ feature، ثم `cucumberOpts.language` (خيار `language` الخاص بالمراسِل فقط عندما لا يكون `cucumberOpts.language` معيّنًا). مع `cucumberOpts.scenarioLevelReporter: true`، لا يكتب المراسِل أي ملف ويسجّل تحذيرًا: يحتاج التنسيق إلى الخطوات.

### مراسِل الفيديو {#video-reporter}

انتقل `wdio-video-reporter` إلى مستودع WebdriverIO باسم [`@wdio/video-reporter`](/docs/video-reporter). حزمة المجتمع مخصصة لـ v9 فقط: فهي تثبّت `@wdio/reporter` 9 و`@wdio/logger` 9.

```sh
npm uninstall wdio-video-reporter
npm install @wdio/video-reporter --save-dev
```

كانت حزمة المجتمع تثبّت ffmpeg بنفسها. أما `@wdio/video-reporter` فلا تفعل ذلك: [ثبّت ffmpeg](/docs/video-reporter#install-ffmpeg) على كل جهاز يشغّل الاختبارات، وكذلك في CI وفي صور Docker، أو عيّن الخيار `ffmpegPath` أو متغير البيئة `FFMPEG_PATH`. بدون ffmpeg، يسجّل المراسِل تحذيرًا ولا ينشئ أي فيديو.

```sh
brew install ffmpeg                                         # macOS
sudo apt-get update && sudo apt-get install -y ffmpeg       # Ubuntu, Debian
winget install --id Gyan.FFmpeg -e                          # Windows
```

يبقى `reporters: ['video']` كما هو: يحمّل WebdriverIO `@wdio/video-reporter` لهذا الاسم. استبدل الاستيرادات من `wdio-video-reporter` بـ `@wdio/video-reporter`. الخيارات هي نفسها، مع هذه التغييرات:

- يستخدم `snapshotCommands` الجزء الأخير من نقاط نهاية W3C WebDriver. كانت القائمة الافتراضية القديمة تتضمن أيضًا أسماء JSON Wire Protocol مثل `buttonup` أو `moveto` أو `keys` أو `accept_alert`. لا تطابق هذه الأسماء أبدًا أي أمر في v10. استخدم أسماء [القائمة الافتراضية](/docs/video-reporter#snapshotcommands)، على سبيل المثال `actions` أو `value` أو `accept`.
- في جلسة WebDriver BiDi، يلتقط المراسِل أيضًا إطارًا بعد `url` و`back` و`forward` و`refresh` و`actions`.
- في جلسة WebDriver BiDi، يلتقط المراسِل الإطارات باستخدام WebDriver BiDi، وينتظر الأمر التالي إطار الأمر الذي قبله (حوالي 50 إلى 70 مللي ثانية في Chrome)، بحيث يُظهر كل إطار صفحة أمره. في السابق، في Chrome، كان من الممكن أن تجعل لقطة الشاشة في بداية تنقّل WebDriver BiDi الاختبار ينتظر 10 ثوانٍ.
- في جلسة multi-remote، تلتقط أوامر النسخة الأولى فقط إطارًا. في السابق، كانت أوامر كل نسخة تلتقط إطارًا للنسخة الأولى.
- الأمر `GET` يقرأ الصفحة فقط، لذا لا يعطي أي إطار، إلا مع `recordAllActions`. في السابق، كانت `getUrl` أو `getSize` أو `getValue` تعطي إطارًا، لأن الجزء الأخير من نقطة نهايتها (`url` أو `rect` أو `value`) موجود في `snapshotCommands`.
- يكون التاريخ في أسماء ملفات الفيديو بالتنسيق `YYYY-MM-DD--HH-MM-SS-mmm` على كل جهاز. في السابق، كان يستخدم إعدادات اللغة المحلية للجهاز.
- يقبل `videoFormat` القيمتين `webm` (الافتراضية) و`mp4`. في السابق، كان `videoFormat: 'default'` ينشئ فيديوهات mp4؛ أما الآن فيسجّل تحذيرًا وينشئ فيديوهات webm. استخدم `videoFormat: 'mp4'`.
- مع مراسِل Allure، لم يعد الاختبار الذي لا يحتوي على فيديو يحصل على مرفق فيديو فارغ.

### مراسِل HTML {#html-reporter}

انتقل `wdio-html-nice-reporter` إلى مستودع WebdriverIO باسم [`@wdio/html-reporter`](/docs/html-reporter). الحزمة القديمة مخصصة لـ v9 فقط.

```sh
npm uninstall wdio-html-nice-reporter
npm install @wdio/html-reporter --save-dev
```

اسم المراسِل هو `html`. غيّر الاسم في `reporters` وفي الاستيرادات:

```diff
- import { ReportAggregator } from 'wdio-html-nice-reporter'
+ import { ReportAggregator } from '@wdio/html-reporter'

  reporters: [
-     ['html-nice', { outputDir: './reports/html-reports/' }]
+     ['html', { outputDir: './reports/html-reports/' }]
  ]
```

الخيارات هي نفسها. غيّر أيضًا ما يلي:

- يأتي `ReportEvents` من `@wdio/html-reporter`. تعمل الاختبارات التي لا تزال تستخدم `@rpii/wdio-report-events`، لأن كليهما يرسل الأحداث نفسها.
- البرنامج النصي لسطر الأوامر هو `node_modules/@wdio/html-reporter/build/makeReport.js`. كان `node_modules/wdio-html-nice-reporter/lib/makeReport.js`.
- مع Cucumber، يعد التقرير السيناريوهات، وليس الخطوات، ويعد آخر محاولة فقط لسيناريو أُعيدت محاولته.
- ينتهي البرنامج النصي `makeReport.js` برمز الخروج 1 عندما لا ينشئ تقريرًا كاملًا، لذا قد تفشل الآن خطوة CI. في السابق، كان ينتهي دائمًا بـ 0. يستخدم الآن وسيط المجلد الخاص به، ويأخذ عنوان التقرير كوسيط ثالث، ولا يفتح أي متصفح عندما يكون `CI` معيّنًا.
- لا تحتوي ملفات JSON على بيانات اعتماد. يحتفظ `info` فقط بالحقول التي يستخدمها التقرير، ويحتفظ `info.capabilities` فقط بأسماء المتصفح والمنصة والجهاز. لا تحتوي المجموعات على `hooksAndTests`، و`info.retry` هو رقم محاولة ملف الـ spec. تحقق من البرامج النصية التي تقرأ هذه الملفات.

## `$` صارم {#-is-strict}

يمثّل `$` الآن عنصرًا __واحدًا بالضبط__. إذا حُلّ المحدد إلى أكثر من عنصر، يطلق الأمر `StrictSelectorError` بدلًا من استخدام أول تطابق بصمت:

```js
// v9 — ينقر على الزر الأول، حتى لو كان هناك 12 زرًا
await $('button').click()

// v10
await $('button').click()
// StrictSelectorError: strict mode violation: `$("button")` resolved to 12 elements, expected 1.
// Use `$$("button")` to work with all matches, `$$("button")[0]` if you explicitly want the first one,
// or narrow down the selector so it matches a single element.
```

يتوافق هذا مع [محددات مواقع Playwright](https://playwright.dev/docs/locators#strictness). يختلف Cypress: فقد تُحل استعلاماته إلى عدة عناصر، وأوامر الإجراءات مثل [`.click()`](https://docs.cypress.io/api/commands/click#Click-all-elements-with-id-starting-with-btn) هي التي ترفض افتراضيًا موضوعًا متعدد العناصر. المحدد الذي يُحل بهدوء إلى عدة عناصر هو دائمًا تقريبًا خطأ كامن: ينجح اليوم ويتفاعل مع العنصر الخطأ بمجرد أن يضيف أحدهم زرًا ثانيًا إلى الصفحة.

تنطبق القاعدة على كل خطوة في السلسلة (`$('form').$('input')`) وعلى كل نوع محدد يقبله `$` — المحددات النصية (بما فيها تلك التي تخترق shadow DOM)، ودوال JS، ومحددات الأجهزة المحمولة، ومراجع الاستراتيجيات المخصصة.

### ما الذي لم يتغير {#what-did-not-change}

- لا يزال `$$` يُرجع صفرًا أو عدة عناصر.
- أوامر المساعدة المخصصة `custom$` و`shadow$` و`react$` ليست صارمة — فهي لا تزال تُرجع أول تطابق لها، وكذلك نظيراتها من `$$`.
- لا يزال المحدد الذي لا يطابق أي شيء يُرجع عنصرًا يُحل بشكل كسول، لذا يتصرف `waitForExist` و[الانتظار التلقائي](/docs/autowait) كما في السابق.
- تمرير مرجع عنصر، مثل `$(await browser.getActiveElement())`، يشير دائمًا إلى عقدة واحدة ولا يُفحص أبدًا.

### كيفية تدقيق مجموعة اختباراتك {#how-to-audit-your-suite}

لا يوجد codemod لهذا: أنت وحدك من يستطيع تحديد ما إذا كان التطابق الثاني خطأً أم مقصودًا. هناك نهجان عمليان:

1. __شغّل مجموعة اختباراتك.__ كل مخالفة تطلق خطأً مع المحدد وعدد التطابقات، وهو عادةً كافٍ لإصلاحها على الفور.
2. __تحقق من المحددات الواسعة مسبقًا.__ لكل `$(...)` عام في كائنات الصفحات لديك، اطبع عدد العناصر التي يطابقها فعلًا:

   ```js
   console.log(await $$('button').length) // 12 → `$('button')` واسع جدًا
   ```

ثم إما أن تضيّق المحدد — ويُفضّل نحو استعلام موجّه للمستخدم مثل `$('button=Submit')` أو `$('aria/Submit')`، راجع [المحددات](/docs/selectors) — أو أن تصرّح بوضوح بأنك تريد التطابق الأول:

```js
await $('button[type="submit"]').click()
// ...أو، إذا كان الأول هو ما تقصده فعلًا
await $$('button')[0].click()
```

### إلغاء الاشتراك {#opting-out}

لاستعلام واحد:

```js
await $('button', { strict: false }).click()
```

لمشروع كامل، مع استعادة سلوك v9:

```js title="wdio.conf.js"
export const config = {
    // ...
    strictSelectors: false
}
```

يتذكر العنصر كيف تم الاستعلام عنه، لذا فإن إعادة جلبه — بعد مرجع عنصر قديم، أو عبر `waitForExist` — تحافظ على صرامة الاستدعاء الأصلي.

:::info

داخليًا، يرسل `$` الصارم طلب `findElements` بدلًا من `findElement`، لأن عدّ التطابقات هو الطريقة الوحيدة لفرض القاعدة. هذه رحلة ذهاب وإياب واحدة في كلتا الحالتين، لكنها مرئية للخدمات المخصصة ونماذج WebDriver الوهمية التي تعتمد على الأمر `findElement`.

:::

## محددات نص الروابط {#link-text-selectors}

في جلسة WebDriver BiDi، يطابق `=text` و`*=text` الآن الروابط فقط، كما في WebDriver Classic. في v9، في جلسة BiDi، كانا يطابقان أيضًا عناصر أخرى، على سبيل المثال `<button>` يحتوي على ذلك النص. لا يجد مثل هذا المحدد الآن أي عنصر. لعنصر آخر، حدّد وسمه أو استخدم اسمه القابل للوصول:

```diff
- await $('=Save').click()
+ await $('button=Save').click()

- await $('*=Sav').click()
+ await $('button*=Sav').click()
```

يعمل `aria/Save` أيضًا. راجع [المحددات](/docs/selectors).

## قوائم العناصر قبل `await` {#element-lists-before-await}

منذ v10، يُرجع `$$()` قيمة [`ElementArray`](/docs/api/browser/$$): مصفوفة حقيقية يمكنك استخدام `await` معها. في v9، كان `$$()` الذي لم تنتظره promise.

| `$$('li')` قبل `await` | v9 | v10 |
| --- | --- | --- |
| `instanceof Promise` | `true` | `false` |
| `Array.isArray()` | `false` | `true` |
| `then`، `catch`، `finally` | دوال | دوال، حتى يتم تحميل القائمة |

حتى يتم تحميل القائمة، يكون `length` عبارة عن promise، وتطلق `[...list]` و`Array.from(list)` و`for...of` الخطأ `Cannot synchronously iterate over an element list that has not resolved yet`.

ينطبق الأمر نفسه على `custom$$` و`shadow$$` و`react$$`، وعلى `$$()` في متصفح multi-remote. أما `$()` الذي لم تنتظره فلا يزال promise.

يعطي `await` القائمة نفسها، محمّلة وبدون `then`. عندئذٍ يكون `length` رقمًا، وتعمل `for...of` و`[...list]` و`Array.from()`. قبل `await`، يمكنك استخدام `for await`، وفهرس (`$$('li')[0]`)، و`at()`، و`slice()`، وتوابع التكرار غير المتزامنة (`map` و`filter` و`forEach`، ...). تعطي هذه التوابع promise: استخدم `await` مع نتيجة `filter()` قبل أن تقرأ فهرسًا.

الفهرس الذي يتجاوز نهاية قائمة `$$(selector)` ليس `undefined`، حتى بعد `await`. إنه عنصر ينتظر أن تصل القائمة إلى ذلك الفهرس، كما يفعل `$$('li')[5]` قبل `await`: يعطي `isExisting()` القيمة `false` ويطلق أمر مثل `getText()` الخطأ `Index out of bounds`، كلاهما بعد `waitforTimeout`. في v9، كان `(await $$('li'))[5]` يساوي `undefined`. لذا فإن `if (list[5])` يكون صحيحًا دائمًا، و`list.at(5)` لا يكون أبدًا `undefined`. قارن الفهرس مع `length`، الذي لا ينتظر:

```diff
  const list = await $$('li')
- if (list[5]) {
+ if (list.length > 5) {
```

بعد `await`، يعطي الفهرس السالب، والقائمة الناتجة عن `slice()` أو `filter()`، القيمة `undefined` بعد النهاية. قبل `await`، يعطي `list[i]` مع فهرس صحيح قيمته 0 أو أكثر، و`at()`، قيمة promise، وهي دائمًا truthy.

الشيفرة التي تنتظر قيمة فقط عندما تكون `Promise`، أو التي تقرأ `length` بدون `await`، لا تطلق خطأ. إنها تقرأ promise على أنه الطول: يرى `list.length > 0` وحلقة مثل `for (let i = 0; i < list.length; i++)` القيمة `false`، لكن `if (list.length)` و`list.length !== 0` يريان `true`. استخدم `await` دائمًا مع القيمة. يعطي `await` على قيمة محمّلة بالفعل تلك القيمة:

```diff
- if (value instanceof Promise) {
-     value = await value
- }
+ value = await value
```

```diff
- if ($$('button').length > 0) {
+ if (await $$('button').length > 0) {
```

## توقيعات الأوامر القديمة {#legacy-command-signatures}

كان v9 لا يزال يقبل الأشكال الموضعية الأقدم ويُصدر تحذيرًا. يقبل v10 كائن الخيارات فقط.

يعيد [codemod](https://github.com/webdriverio/codemod) الخاص بـ v10 كتابة `addCommand` و`overwriteCommand` عندما يكون الوسيط الثالث قيمة منطقية، و`getHTML(true)` و`getHTML(false)`، و`getCookies` عندما يكون المرشّح سلسلة نصية أو مصفوفة من عنصر واحد. يُترك استدعاء `getCookies` الذي يحتوي على أكثر من اسم دون تغيير، لأن المرشّح الواحد يطابق اسمًا واحدًا.

ثبّت الـ codemod أولًا. لا يعتمد WebdriverIO عليه.

```sh
npm install jscodeshift @wdio/codemod
npx jscodeshift -t ./node_modules/@wdio/codemod/v10 ./e2e/
```

استخدم `--parser=tsx` لملفات TypeScript.

### `addCommand` و`overwriteCommand` {#addcommand-and-overwritecommand}

```diff
- browser.addCommand('myFn', fn, true)
+ browser.addCommand('myFn', fn, { attachToElement: true })

- browser.overwriteCommand('click', fn, true)
+ browser.overwriteCommand('click', fn, { attachToElement: true })
```

الوسيط الثالث المنطقي هو خطأ في TypeScript. ووقت التشغيل يطلق:

```
Passing a boolean as the third argument to `addCommand` was removed in WebdriverIO v10. Use `addCommand(name, fn, { attachToElement: true })`.
```

ينتمي `proto` و`instances` إلى كائن الخيارات نفسه. احذف الوسيط الثالث لإرفاق أمر بالمتصفح.

### `getCookies` {#getcookies}

تُرفض المرشّحات من نوع السلسلة النصية ومصفوفة السلاسل النصية. مرّر [كائن مرشّح ملفات تعريف الارتباط](https://w3c.github.io/webdriver-bidi/#type-storage-CookieFilter). يرشّح الاستدعاء الواحد اسمًا واحدًا؛ استدعه مرة أخرى لاسم آخر.

```diff
- await browser.getCookies('session')
- await browser.getCookies(['session', 'auth'])
+ await browser.getCookies({ name: 'session' })
+ await browser.getCookies({ name: 'auth' })
```

لا يزال `getCookies()` بدون وسائط يُرجع كل ملفات تعريف الارتباط المرئية للصفحة.

### `getHTML` {#gethtml}

```diff
- await $('h1').getHTML(false)
+ await $('h1').getHTML({ includeSelectorTag: false })
```

لا يزال `getHTML()` بدون وسائط يتضمن وسم العنصر نفسه.

### `newWindow` {#newwindow}

أُزيل `windowName` و`windowFeatures`. كانا ينطبقان فقط على WebDriver Classic. لا يزال الأمر يقبل `type`:

```diff
- await browser.newWindow('https://webdriver.io', {
-     windowName: 'WebdriverIO window',
-     windowFeatures: 'width=420,height=230,resizable,scrollbars=yes,status=1',
- })
+ await browser.newWindow('https://webdriver.io', { type: 'window' })
```

استخدم `type: 'tab'` لفتح علامة تبويب.

في جلسة WebDriver BiDi، يُرجع `newWindow()` [سياق التصفح](/docs/api/browsingContext) الجديد ولا ينتقل إليه. في v9 كان ينتقل إليه. وبالتالي فإن `browser.closeWindow()` بعد `newWindow()` يغلق الآن علامة التبويب الأولى، وليس الجديدة. شغّل أوامر علامة التبويب الجديدة على السياق الذي يُرجعه `newWindow()`، وأغلقها باستخدام `closeWindow()` على ذلك السياق:

```diff
- await browser.newWindow('https://webdriver.io', { type: 'tab' })
- console.log(await browser.getTitle())
- await browser.closeWindow()
+ const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })
+ console.log(await tab.getTitle())
+ await tab.closeWindow()
```

في TypeScript، نوع النتيجة هو `WebdriverIO.BrowsingContext | { handle, type }`، لأن جلسة WebDriver Classic تُرجع مقبض النافذة. في جلسة BiDi، ضيّق النوع: `await browser.newWindow(url, { type: 'tab' }) as WebdriverIO.BrowsingContext`.

يبقى المتصفح على علامة التبويب الأولى. أزل استدعاء `switchWindow()` الذي كان يعود إليها: يطلق `switchWindow` خطأً في جلسة BiDi. راجع [`switchToFrame`](#switchtoframe) لنموذج سياق التصفح.

### `startActivity` {#startactivity}

يُقبل كائن الخيارات فقط. أُزيلت `appWaitPackage` و`appWaitActivity` و`optionalIntentArguments`. كانت تنطبق فقط على نقطة نهاية Appium HTTP المُزالة. لا يقبلها `mobile: startActivity`، وتمريرها يطلق خطأً.

```diff
- await browser.startActivity('com.example.app', '.MainActivity')
- await browser.startActivity({
-     appPackage: 'com.example.app',
-     appActivity: '.MainActivity',
-     appWaitPackage: 'com.example.app',
-     appWaitActivity: '.MainActivity',
-     optionalIntentArguments: '--ez extra true',
- })
+ await browser.startActivity({
+     appPackage: 'com.example.app',
+     appActivity: '.MainActivity',
+ })
```

## الأوامر المُزالة {#removed-commands}

أُزيل `browser.throttle` وأوامر `touchAction` المهملة.

| v9 | v10 |
| --- | --- |
| `browser.throttle('Regular3G')` | [`browser.throttleNetwork('Regular3G')`](/docs/api/browser/throttleNetwork) |
| `browser.touchAction(...)` / `element.touchAction(...)` | [Actions API](/docs/api/browser/action) مع مؤشر لمس، أو أوامر الأجهزة المحمولة [`tap`](/docs/api/mobile/tap) و[`swipe`](/docs/api/mobile/swipe) |

إيماءة لمس باستخدام Actions API:

```js
await browser.action('pointer', { parameters: { pointerType: 'touch' } })
    .move({ x: 100, y: 500 })
    .down()
    .move({ x: 100, y: 100, duration: 300 })
    .up()
    .perform()
```

## `setValue` على حقول التاريخ والوقت والنطاق واللون {#setvalue-on-date-time-range-and-color-inputs}

على حقل إدخال من النوع `range` أو `date` أو `datetime-local` أو `month` أو `week` أو `time` أو `color`، يعيّن `setValue` الآن القيمة مباشرة ويطلق حدثي `input` و`change` فقط. في v9، كان يمسح الحقل ويكتب المفاتيح، لذا كان تنسيق التاريخ يتبع إعدادات اللغة المحلية للمتصفح.

مرّر القيمة بتنسيق الحقل. القيمة التي لا يستطيع المتصفح تحليلها تطلق `The browser rejected the value "<value>" for this input, which keeps its previous value.`، وكذلك القيمة الفارغة على حقل نطاق:

```diff
- await $('input[type="date"]').setValue('10/04/2026')
+ await $('input[type="date"]').setValue('2026-10-04')
```

استخدم `2026-10-04` للتاريخ، و`14:30` للوقت، و`#rrggbb` للون، ورقمًا للنطاق. التطبيق أو الاختبار الذي ينتظر أحداث المفاتيح على هذه الحقول لن يحصل على أي منها.

## `uploadFile` {#uploadfile}

أُزيل `browser.uploadFile()`. كان يضغط ملفًا محليًا بصيغة zip ويرسله إلى نقطة النهاية `file` الخاصة بـ Selenium، والتي ليست جزءًا من WebDriver أو WebDriver BiDi. عيّن حقل ملف باستخدام [`element.setFiles()`](/docs/api/element/setFiles).

```diff
- const remotePath = await browser.uploadFile('/path/to/file.png')
- await $('#file-upload').setValue(remotePath)
+ await $('#file-upload').setFiles('/path/to/file.png')
+ await $('#file-upload').setFiles(['/path/to/a.png', '/path/to/b.png'])
```

يحتاج `setFiles` إلى جلسة BiDi. يفتح المتصفح المسارات. يُحل المسار النسبي بالنسبة إلى `process.cwd()`. لا يُعد تجهيز الملفات في Selenium Grid جزءًا من v10. مجموعة الاختبارات التي كانت تعتمد على `uploadFile` لدفع البايتات إلى عقدة يجب أن تضع الملف حيث يستطيع المتصفح قراءته، ثم تستدعي `setFiles`.

في جلسة classic محلية، لا يزال `element.setValue('/local/path')` يكتب مسارًا يستطيع المتصفح المحلي رؤيته بالفعل. تبقى نقطة نهاية Selenium الخام `browser.file()` لمستخدمي Grid الذين يستدعونها مباشرة.

## `executeAsync` {#executeasync}

أُزيل `browser.executeAsync` و`element.executeAsync`. مرّر دالة `async` إلى [`execute`](/docs/api/browser/execute). القيمة المُرجعة من الدالة، بما في ذلك الـ promise المُرجع، هي نتيجة الأمر. لا تزال مهلة `script` سارية، وكذلك في جلسة WebDriver BiDi: يفشل البرنامج النصي الذي يعمل لفترة أطول بخطأ `script timeout`. لمهلة `script` أطول من [`bidiResponseTimeout`](/docs/configuration#bidiresponsetimeout) (180 ثانية افتراضيًا)، زِد كلتيهما.

```ts
const result = await browser.execute(async (a, b) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    return a + b
}, 1, 2)
```

تخلَّ عن دالة الاستدعاء الراجع `done` الخاصة بـ WebDriver. البرنامج النصي النصي الذي كان يتوقع تلك الدالة كآخر وسيط يجب أن يُرجع promise بدلًا من ذلك. وقت التشغيل، `executeAsync` ليست دالة.

## `switchToFrame` {#switchtoframe}

لم يعد `browser.switchToFrame` أمرًا عامًا.

في جلسة WebDriver BiDi، يطلق `switchFrame` و`switchWindow` خطأً. علامة التبويب والنافذة والإطار هي `WebdriverIO.BrowsingContext` تحتفظ به. ينتقل `browser.url()` بالسياق الأولي في المستوى الأعلى للجلسة ويُرجعه. يُرجع `browser.newWindow()` السياق الجديد ولا ينتقل إليه. يُرجع `context.frame()` إطارًا فرعيًا. و`context.parent` هو الإطار الذي فتحته منه.

```ts
const page = await browser.url('https://example.com')
const other = await browser.newWindow('https://webdriver.io', { type: 'tab' })
console.log(await page.getTitle())
const frame = await page.frame('iframe')
console.log(await frame.$('h1').getText())
const pages = await browser.browsingContexts()
```

`context.url` هو سلسلة عنوان URL للمستند. انتقل بسياق محتفَظ به باستخدام `context.navigate(url)`. البيانات الوصفية للتحميل من `browser.url()` هي `context.request`.

في جلسة Classic، واصل استدعاء `switchFrame` مع عنصر، أو `null` للإطار العلوي. تُرفض السلسلة النصية أو الدالة هناك.

```diff
- await browser.switchToFrame(await $('iframe'))
- await browser.switchToFrame(null)
+ await browser.switchFrame($('iframe'))
+ await browser.switchFrame(null)
```

## `setTimeout` {#settimeout}

يُرفض مفتاح JSON Wire Protocol ‏`page load`. استخدم `pageLoad`.

```diff
- await browser.setTimeout({ 'page load': 10000 })
+ await browser.setTimeout({ pageLoad: 10000 })
```

لم يتغير `implicit` و`script`.

## الوصول إلى نسخ Multi-remote {#multi-remote-instance-access}

لم يعد متصفح multi-remote يخزّن كل جلسة كخاصية مستقلة. وينطبق الأمر نفسه على عنصر multi-remote. إن `getInstance` و`select` هما طريقة مخاطبة جلسة واحدة.

```diff
- await browser.myChromeBrowser.url('https://webdriver.io')
- await (await browser.$('button')).myChromeBrowser.click()
+ await browser.getInstance('myChromeBrowser').url('https://webdriver.io')
+ await (await browser.$('button')).getInstance('myChromeBrowser').click()
```

لم يعد توسيع TypeScript الذي يضيف `myChromeBrowser: WebdriverIO.Browser` إلى `WebdriverIO.MultiRemoteBrowser` يطابق خاصية في وقت التشغيل. احذف ذلك التوسيع واستدعِ `getInstance`.

مع testrunner وترك `injectGlobals` مفعّلًا، يبقى اسم النسخة متغيرًا عامًا (`myChromeBrowser.url(...)`). ذلك المتغير العام هو الجلسة الواحدة. وليس `browser.myChromeBrowser`.

تبقى نتائج الأوامر بترتيب الـ capabilities: الإدخال الأول ينتمي إلى المفتاح الأول في كائن الـ capabilities.

يُرجع `browser.$$()` على متصفح multi-remote قيمة `WebdriverIO.MultiRemoteElementArray`، وليس `MultiRemoteElement[]` عادية. لا تزال مصفوفة، لذا تستمر قراءة الفهرس مثل `elements[0]` في العمل.

توابعها `map` و`filter` و`forEach` و`find` و`findIndex` و`some` و`every` و`reduce` غير متزامنة، كما في `WebdriverIO.ElementArray`، وتُرجع promise، حتى بعد `await`. وينطبق الأمر نفسه على القوائم التي تُرجعها `custom$$()` و`react$$()` و`shadow$$()`. في v9 كانت هذه التوابع المتزامنة لمصفوفة عادية:

```diff
  const items = await browser.$$('li')
- const ids = items.map((item) => item.selector)
+ const ids = await items.map((item) => item.selector)
```

تُرجع `custom$()` و`react$()`، وعلى عنصر، `shadow$()` و`nextElement()` و`previousElement()` و`parentElement()` قيمة `WebdriverIO.MultiRemoteElement` واحدة، كما يفعل `$()`. في v9 كانت تُرجع عنصرًا واحدًا لكل نسخة في مصفوفة عادية. اقرأ عنصر متصفح واحد باستخدام `getInstance`:

```diff
- const [chromeHost, firefoxHost] = await browser.custom$('byTestId', 'host')
- await chromeHost.click()
+ const host = await browser.custom$('byTestId', 'host')
+ await host.getInstance('myChromeBrowser').click()
```

تُرجع `custom$$()` و`react$$()`، وعلى عنصر، `shadow$$()` قيمة `WebdriverIO.MultiRemoteElementArray` واحدة، كما يفعل `$$()`. في v9 كانت تُرجع قائمة واحدة لكل نسخة في مصفوفة عادية. يخاطب كل إدخال كل النسخ. النسخة التي تجد عناصر أقل لا يكون لديها عنصر عند ذلك الفهرس:

```diff
- const [chromeItems, firefoxItems] = await browser.custom$$('byTestId', 'item')
- await chromeItems[0].click()
+ const items = await browser.custom$$('byTestId', 'item')
+ await items[0].getInstance('myChromeBrowser').click()
```

لـ `WebdriverIO.MultiRemoteElement['selector']` النوع `Selector`، كما لـ `WebdriverIO.Element['selector']`. في v9 كان من النوع `string`، لكن القيمة كان يمكن أن تكون أيضًا دالة أو مرجع استراتيجية مخصصة. يجب أن تتحقق شيفرة TypeScript التي تستخدمها كسلسلة نصية، على سبيل المثال `element.selector.includes('…')`، من النوع أولًا.

أُزيل `WDIO_ENABLE_MULTI_REMOTE_SELECT` و`WDIO_ENABLE_MULTI_REMOTE_ELEMENT_ARRAY`. أصبح `select()` متاحًا دائمًا، ويُرجع `$$()` دائمًا مصفوفة العناصر المذكورة أعلاه. احذف كلا المتغيرين.

## استجابات mock الثنائية {#binary-mock-responses}

يقبل `mock.respond()` و`mock.respondOnce()` حمولات `Uint8Array` و`ArrayBuffer`، بما في ذلك `Buffer` المعوَّض (polyfilled) في اختبارات المكوّنات بدون `Buffer` عام.

أصبح نوع `mock.getBinaryResponse()` الآن `Uint8Array | null`. لا يزال يُرجع `Buffer` في Node.js، لكنه يُرجع `Uint8Array` في المتصفح. لاستخدام التوابع الخاصة بـ Buffer في Node.js، حوّل النتيجة غير الفارغة أولًا:

```diff
- const base64 = mock.getBinaryResponse(requestId)?.toString('base64')
+ const bytes = mock.getBinaryResponse(requestId)
+ const base64 = bytes === null ? undefined : Buffer.from(bytes).toString('base64')
```

## نماذج الشبكة الوهمية في Multi-remote {#multi-remote-network-mocks}

يُرجع `browser.mock()` على متصفح multi-remote قيمة `WebdriverIO.MultiRemoteMock`، وليس مصفوفة من الـ mocks. تعمل `respond` و`restore` وتوابع الـ mock الأخرى على كل نسخة. اقرأ الطلبات الملتقطة من الـ mock لمتصفح واحد. استخدم النوع `WebdriverIO.MultiRemoteMock` من مساحة الأسماء العامة `WebdriverIO`.

```diff
- const [chromeMock, firefoxMock] = await browser.mock('*/api')
- expect(chromeMock.calls).toHaveLength(1)
+ const mock = await browser.mock('*/api')
+ mock.respond({ ok: true })
+ expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
+ expect(mock.instances).toEqual(['myChromeBrowser', 'myFirefoxBrowser'])
```

يطلق `getInstance` الخطأ `Multi-remote object has no instance named "<name>"` عندما لا يكون الاسم أحد `instances`. يسرد الـ mock الناتج عن `browser.select('myFirefoxBrowser', 'myChromeBrowser')` تلك النسخ بذلك الترتيب، والذي قد يختلف عن `browser.instances`. لا تفترض أن `mocks[0]` متصفح معين.

## استجابات mock التي تتخطى الخادم الخلفي {#mock-responses-that-skip-the-backend}

لا يستدعي `mock.respond(..., { fetchResponse: false })` الخادم الخلفي. في v9، كان الـ mock الذي يرشّح أيضًا على `statusCode` أو `responseHeaders` يتجاهل ذلك المرشّح ويجيب على كل طلب مطابق. في v10، تطلق `respond()` و`respondOnce()` خطأً، لأن تلك المرشّحات لا يمكن تحديدها إلا من استجابة الخادم الخلفي.

```diff
- const mock = await browser.mock('**/users', { statusCode: 200 })
- mock.respond({ name: 'Ada' }, { fetchResponse: false })
+ const mock = await browser.mock('**/users')
+ mock.respond({ name: 'Ada' }, { fetchResponse: false })
```

للاحتفاظ بالمرشّح، احذف `fetchResponse` حتى يجلب الـ mock الاستجابة، ويتحقق من الحالة أو الترويسات، ثم يستبدل الجسم.

## الـ Mocks و`reloadSession` {#mocks-and-reloadsession}

يستعيد `browser.reloadSession()` الـ mocks الخاصة بالجلسة القديمة. تتوقف عن الإجابة على الطلبات، وتُمسح `calls` الخاصة بها، وتطلق `respond()` أو `abort()` أو `request()` عليها الخطأ `This can't be done on restored mock`. في v9، كانت `calls` تظل قابلة للقراءة بعد إعادة التحميل. اقرأ `calls` قبل إعادة التحميل، وأنشئ الـ mocks مجددًا بعدها.

## مراجع العناصر {#element-references}

تستخدم معرّفات العناصر مفتاح W3C WebDriver ‏`element-6066-11e4-a52e-4f735466cecf` والخاصية `elementId`. لم يعد حقل JSON Wire Protocol ‏`ELEMENT` جزءًا من عقد العنصر.

لم يعد `WebdriverIO.Element` يُعلن عن `ELEMENT`. اقرأ `element.elementId`، الذي تكشفه نسخ العناصر بالفعل.

يمرّر `browser.execute`، والبرامج النصية المدمجة التي ترسل عنصرًا إلى الصفحة (`getHTML` و`isClickable` و`isDisplayed` و`scrollIntoView` وغيرها)، مرجع W3C فقط:

```diff
- await browser.execute((el) => el.ELEMENT, elem)
+ await browser.execute(
+     (el) => el['element-6066-11e4-a52e-4f735466cecf'],
+     elem
+ )
```

جسم find-element الذي يحتوي فقط على `{ ELEMENT: '...' }` ليس عنصرًا. ضمّن مفتاح W3C. إذا كان كلا المفتاحين موجودَين، يستخدم WebdriverIO معرّف W3C.

يطبع Jasmine نتيجة `$()` المتسلسلة عبر `toJSON`. تلك القيمة هي مرجع W3C نفسه، `{ 'element-6066-11e4-a52e-4f735466cecf': elementId }`.

مع WebDriver BiDi، أصبح البرنامج النصي الذي يُرجع `NodeList` (على سبيل المثال من `querySelectorAll`) أو `HTMLCollection` (على سبيل المثال `element.children`) يعطي الآن قائمة من مراجع العناصر، كما يفعل WebDriver Classic. في v9 كان يعطي قيم BiDi خامًا، لذا كان `browser.execute` يُرجع كائنات ليست عناصر، وكانت استراتيجية `custom$` أو `custom$$` التي تُرجع `querySelectorAll(...)` لا تجد أي عنصر. لا يزال حل بديل مثل `Array.from(document.querySelectorAll(...))` يعمل، ويمكنك إزالته:

```diff
  browser.addLocatorStrategy('byCss', (selector) =>
-     Array.from(document.querySelectorAll(selector))
+     document.querySelectorAll(selector)
  )
```

## محددات React {#react-selectors}

يعمل `react$` و`react$$` الآن مع React من 16 إلى 19، لتطبيق يبدأ باستخدام `createRoot` أو `ReactDOM.render`. في السابق، كان `browser.react$` و`browser.react$$` يفشلان مع React 18 وما بعده (`Could not find the root element of your application`)، وفي كل إصدار كان من الممكن أن تأتي النتيجة من العرض السابق لآخر تحديث، لذا لم يكن يُعثر على مكوّن أضافه تغيّر في الحالة.

على صفحة لم يعرض فيها React جذرًا بعد، تنتظر الأوامر الآن حتى 5 ثوانٍ قبل أن تفشل. في السابق، كانت تفشل فورًا، لذا لم يكن يُعثر على تطبيق بدأ متأخرًا.

لم تعد الأوامر تستخدم مكتبة [resq](https://github.com/baruchvlz/resq)، ولم يعد WebdriverIO يثبّتها. لم تتغير قواعد المحددات (راجع [محددات React](/docs/selectors#react-selectors))، مع هذه الاستثناءات:

- يجد `react$` مع كل من `props` و`state` مكوّنًا يطابق كليهما. في السابق، كان يتجاهل `props` عندما يتم تمرير `state` أيضًا.
- يعطي `react$$` كل عقدة DOM مرة واحدة. في السابق، كان المكوّن عالي الرتبة وابنه يعطيان العنصر نفسه مرتين في بعض المتصفحات.
- يعطي fragment يحتوي على fragment قائمة مسطّحة واحدة من العقد. في السابق، كان يمكن أن يُرجع `react$` قائمة.
- يعمل المرشّح ذو القيمة `null`. في السابق، كان يفشل برسالة `Cannot convert undefined or null to object`.
- بدون نطاق عنصر، تبحث الأوامر في جميع جذور React في الصفحة، بترتيب المستند، وكذلك الجذور داخل جذور أخرى والجذور في shadow roots المفتوحة. يعطي `react$` أول تطابق. في السابق، كانت تبحث فقط في الجذر الأول، حتى لو لم يكن React قد عرضه بعد أو أزاله، ولم تكن تبحث في shadow roots. على صفحة تحتوي على أكثر من جذر، يمكن أن يعطي `react$$` الآن عناصر أكثر: للبحث في جذر واحد فقط، استدعِ الأمر على حاويته، على سبيل المثال `$('#root').react$$('MyComponent')`.
- على حاوية جذر داخل جذر آخر، تبحث الأوامر في الجذر الداخلي. في السابق، كانت تبحث في الجذر الخارجي.
- على سياق تصفح إطار، وعلى عنصر في إطار، تعمل الأوامر. في السابق، كان أمر السياق يفشل برسالة `this.executeScript is not a function`، وكان أمر العنصر يفشل برسالة `Could not find instance of React in given element`.

أُزيل البرنامج النصي الداخلي `webdriverio/scripts/resq`.

## اختبار المكوّنات {#component-testing}

يعيد `@wdio/browser-runner` تصدير `fn` و`spyOn` وأنواع الـ mock من `@vitest/spy` 5 (سابقًا 3). يحتاج الـ mock الذي تستدعيه شيفرتك باستخدام `new` إلى تنفيذ من نوع `function` أو `class`. تطلق الدالة السهمية الخطأ `is not a constructor`، ويطلق `mockReturnValue` خطأً عند استدعاء الـ mock باستخدام `new`.

```diff
- const Client = fn(() => ({ close: fn() }))
+ const Client = fn(function () { return { close: fn() } })
```

لتغييرات الـ spy الأخرى، راجع [دليل الترحيل الخاص بـ Vitest](https://vitest.dev/guide/migration).

## Puppeteer {#puppeteer}

يقبل `webdriverio` الحزمة `puppeteer-core` ‏`>=24 <26`، بما في ذلك Puppeteer 25. يتم اختبار `getPuppeteer()` و`@wdio/lighthouse-service` على ذلك الخط.

## ESLint {#eslint}

يتطلب `eslint-plugin-wdio` الإصدار ESLint 10. وصل ESLint 9 إلى [نهاية عمره](https://eslint.org/version-support/) في 2026-08-06 ولم يعد مدعومًا. مع TypeScript، استخدم `typescript-eslint` 8.56.0 أو أحدث.

```sh
npm install --save-dev eslint@10 eslint-plugin-wdio
```

يصدّر `eslint-plugin-wdio` فقط الإعداد المسطّح `flat/recommended`. أُزيل اسم eslintrc ‏`plugin:wdio/recommended`.

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    wdioConfig['flat/recommended'],
]
```

ينتقل الإعداد الموصى به إلى القاعدة المدركة للأنواع `wdio/no-floating-promise`، بدلًا من `wdio/await-expect`، عندما تكون الحزمة `typescript-eslint` مثبتة. تثبيت `@typescript-eslint/eslint-plugin` وحده لا يكفي.

```sh
npm install --save-dev typescript typescript-eslint
```

في ذلك الوضع، يحلل الإعداد كل ملف يطابقه باستخدام خدمة مشروع TypeScript. قصره على ملفات TypeScript، وتأكد من أنها جزء من ملف `tsconfig.json`:

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    { files: ['**/*.{ts,mts,cts,tsx}'], ...wdioConfig['flat/recommended'] },
]
```

يفشل ملف JavaScript مطابق ليس ضمن مشروع TypeScript، مثل `wdio.conf.js`، برسالة "was not found by the project service". لفحص ملفات JavaScript أيضًا، عيّن `"allowJs": true`، وأضفها إلى `include` في `tsconfig.json`، ووسّع النمط إلى `**/*.{js,mjs,cjs,ts,mts,cts,tsx}`.

## أطر العمل المخصصة {#custom-frameworks}

لم يعد `setupExpect` في محوّل إطار عمل مخصص يقبل `Map` من المطابِقات، ولم يعد المشغّل يضيف تابع `entries` إلى كائن المطابِقات. كرّر باستخدام `Object.entries(wdioMatchers)`.

## ملف تعريف Firefox {#firefox-profile}

لم يعد `@wdio/firefox-profile-service` يعامل `legacy` كخيار للخدمة. كان ذلك العلَم ينطبق فقط على Firefox 55 والأقدم. احذفه. يُكتب `legacy: true` المتبقي في ملف التعريف كتفضيل باسم `legacy`.

## خدمة المخزن المشترك {#shared-store-service}

تُرجع `get` و`getValue` و`getValueFromPool` في `@wdio/shared-store-service` القيمة `null` المخزّنة على أنها `null`. في v9، كانت تُرجع `undefined`. لا تزال `get` و`getValue` تُرجعان `undefined` لمفتاح غير موجود. إذا كنت تمسح قيمة باستخدام `set(key, null)`، فتحقق أيضًا من `null`.

## بروتوكول WebDriver {#webdriver-protocol}

كل جلسة هي جلسة [W3C WebDriver](https://w3c.github.io/webdriver/). لا يتحدث WebdriverIO بروتوكول JSON Wire Protocol أو Mobile JSON Wire Protocol. أزال v9 تلك الأوامر. ويتخلى v10 أيضًا عن غلاف الاستجابة الذي كانت تستخدمه تلك البروتوكولات، لذا لا يستطيع الخادم الذي لا يزال يُرجعه بدء جلسة.

أُزيل `browser.isW3C`، بما في ذلك القيمة التي كانت تُمرَّر سابقًا في رسالة `sessionStarted` الخاصة بالعامل. يتم تجاهل تمرير `isW3C` إلى `attach`. تبقى مجموعة أوامر BiDi على العميل. لا يزال اتصال BiDi الحي يعتمد على `webSocketUrl`.

### `browser.back()` و`browser.forward()` على BiDi {#browserback-and-browserforward-on-bidi}

تبقى مواضع الاستدعاء `await browser.back()` و`await browser.forward()`. لا يأخذ أي من الأمرين وسيطًا ولا يُرجع قيمة.

في جلسة BiDi تستدعي هذه الأوامر `browsingContext.traverseHistory` مع `delta` بقيمة `-1` أو `1` على سياق التصفح في المستوى الأعلى، ثم تنتظر جاهزية المستند التي يقابلها `pageLoadStrategy`. تعود `none` عند قبول أمر التنقل. تنتظر `eager` الحدث `browsingContext.domContentLoaded`. وتنتظر `normal`، الافتراضية، الحدث `browsingContext.load`. لا تُطلق الاستعادة من back-forward cache تلك الأحداث؛ يعود الأمر عندما تكون `readyState` للمستند المُلتزم مطابقة بالفعل للاستراتيجية. يستخدم الانتظار مهلة تحميل الصفحة للجلسة (`timeouts.pageLoad`، 300000 مللي ثانية عند عدم تعيينها). لا تزال جلسات Classic ترسل إلى `POST /session/:sessionId/back` و`POST /session/:sessionId/forward`.

لا يزال غياب إدخال في السجل يؤدي إلى الرفض. على BiDi تأتي الرسالة من `browsingContext.traverseHistory` وتحتوي على `no such history entry`، بدلًا من نص خطأ WebDriver الكلاسيكي. التنقل الذي لا يصل أبدًا إلى الجاهزية المتوقعة يُرفض برسالة `History traversal timed out after <ms>ms waiting for browsingContext.domContentLoaded` أو `browsingContext.load`.

### استجابة الجلسة الجديدة {#new-session-response}

يجب أن يُرجع Create Session جسم W3C. يقرأ WebdriverIO ‏`value.sessionId` و`value.capabilities`:

```json
{
  "value": {
    "sessionId": "8e8a5c2e",
    "capabilities": {
      "browserName": "chrome",
      "browserVersion": "131.0.6778.85"
    }
  }
}
```

يُرفض جسم JSON Wire Protocol. يضع ذلك الجسم `sessionId` و`status` بجوار `value`، ويضع الـ capabilities في `value` نفسه:

```json
{
  "sessionId": "8e8a5c2e",
  "status": 0,
  "value": {
    "browserName": "chrome",
    "version": "131.0"
  }
}
```

عندئذٍ يطلق إنشاء الجلسة الخطأ `WebDriver new session response is missing a session id or capabilities. WebdriverIO requires a W3C WebDriver server.` ويُطلق الخطأ نفسه عندما يكون `value.capabilities` مفقودًا، حتى لو كان `value.sessionId` موجودًا.

لا يزال كائن capability المسطّح في ملف الإعدادات صالحًا. يغلّف WebdriverIO ‏`{ browserName: 'chrome' }` في `alwaysMatch` قبل أن يرسل الطلب. لا تزال المفاتيح ذات بادئة المورّد الممزوجة بمفاتيح خارج مجموعة capabilities الخاصة بـ W3C مرفوضة. ضع إعدادات المورّد في `sauce:options` أو `bstack:options` أو `appium:options` أو مفتاح آخر ذي بادئة.

### استجابات الأوامر {#command-responses}

نتيجة الأمر هي `{ "value": … }`. HTTP 200 بدون `error` في `value` يعني النجاح. العنصر المفقود هو HTTP 404 مع تعيين `value.error` إلى `"no such element"`، وهو ما لا يزال يسمح بالبحث الكسول عن العنصر. يتم تجاهل `status` الرقمي في الجسم، بما في ذلك `status: 0` والرمز القديم `status: 7` ("no such element"). أرسل كائن خطأ W3C بدلًا من ذلك.

معظم أخطاء W3C سليمة التنسيق، مثل `session not created` أو `timeout` أو `script timeout` أو `javascript error` أو `unknown command`، لا تُعاد محاولتها. في v9، كان WebdriverIO يرسل هذه الطلبات مجددًا، حتى [`connectionRetryCount`](/docs/configuration#connectionretrycount) مرة. لا يزال ذلك الخيار ينطبق على إخفاقات الشبكة، ورموز حالة HTTP القابلة لإعادة المحاولة، و`unknown error`. إذا كان Grid أو خدمة سحابية قد ترفض جلسة لفترة قصيرة، فاستخدم [`specFileRetries`](/docs/retry#add-retries-on-a-per-specfile-basis).

نوع الخطأ المصدَّر `JSONWPCommandError` أصبح الآن `SessionRequestError`.

### الخوادم {#servers}

تتحدث المشغّلات التي يعمل عليها WebdriverIO بالفعل W3C على اتصال العميل:

- ChromeDriver يستخدم W3C افتراضيًا منذ Chrome 75. ويطابقه Edge المبني على Chromium. لا يزال ChromeDriver الحالي يقبل `goog:chromeOptions.w3c: false`، الذي يعيد تلك الجلسة الواحدة إلى البروتوكول القديم. لا يدعم WebdriverIO هذا التبديل.
- geckodriver وsafaridriver من Apple يدعمان W3C فقط. استجابة Safari التي تحذف `platformName` أو `browserVersion` لا تزال W3C.
- يتحدث Selenium 4 وGrid 4 بروتوكول W3C. توقف Grid عن ترجمة JSON Wire Protocol في 4.9.
- تخلّى Appium 2 عن JSON Wire Protocol وMobile JSON Wire Protocol. وتخلّى Appium 3 أيضًا عن أشكال المعاملات المتبقية. يتطلب v10 الإصدار Appium 3، كما هو موضح أدناه. جلسة الأجهزة المحمولة التي تحذف `setWindowRect` لا تزال W3C؛ تعني تلك الـ capability أن الجهاز لا يستطيع تغيير حجم النافذة.

لا تزال هذه الخوادم تتحدث JSON Wire Protocol وهي غير مدعومة: Selenium 3 وPhantomJS وEdgeHTML (`--jwp`) وWinAppDriver المتصل به مباشرة. يبقى مشغّل Appium Windows مدعومًا كعميل W3C. فهو يترجم الأوامر إلى WinAppDriver، بما في ذلك Get Element Property إلى نقطة نهاية السمات. وجّه WebdriverIO إلى Appium، وليس إلى منفذ WinAppDriver.

لا يجعل [`@wdio/jsonwp-service`](https://www.npmjs.com/package/@wdio/jsonwp-service) تلك الخوادم تعمل مع v10. لا يزال بدء الجلسة يتطلب جسم W3C المذكور أعلاه، ولا تزال نتائج الأوامر تتجاهل `status` الرقمي. ابقَ على WebdriverIO 9 إذا كان ذلك الخادم لا يزال مطلوبًا.

لم يعد `webdriver.remote.sessionid` يميّز جلسة Selenium standalone. لا يزال يُكتشف Selenium Grid 4 من `se:cdp`.

مفتاح المهلة `page load` مشروح تحت [`setTimeout`](#settimeout). ومعرّفات العناصر مشروحة تحت [مراجع العناصر](#element-references). على سطح المكتب، `[name="..."]` هو محدد CSS. تبقى استراتيجية المحدد `name` لجلسات الأجهزة المحمولة.

## Appium {#appium}

يتطلب WebdriverIO 10 الإصدار **Appium 3** والمشغّلات الرسمية الحالية (UiAutomator2 وXCUITest وEspresso وWindows وMac2 وغيرها). الإصداران Appium 1.x و2.x غير مدعومَين. ابقَ على WebdriverIO 9 إذا لم تستطع ترقية الخادم.

```sh
npm i -D appium@^3
appium driver update installed
```

يُعلن `@wdio/appium-service` عن اعتمادية نظيرة اختيارية `appium` بالإصدار `>=3` ويرفض تشغيل خادم أقدم. يثبّت `create-wdio` ‏`appium@^3` عندما يكون Appium مفقودًا أو أقدم من 3.

يحتاج مزوّدو الخدمات السحابية الذين لا يزالون يوفّرون Appium 2 إلى صورة Appium 3، أو عليك البقاء على WebdriverIO 9.

### لم تعد أوامر الأجهزة المحمولة تعود إلى HTTP {#mobile-commands-no-longer-fall-back-to-http}

في v9، كانت العديد من مساعِدات الأجهزة المحمولة تحاول `browser.execute('mobile: …')`، وعند حدوث خطأ method غير معروف، تعود إلى نقطة نهاية Appium HTTP مُزالة. في v10 أُزيلت هذه العودة: الخطأ نفسه يخبرك بالترقية إلى Appium 3. فضّل أوامر الأجهزة المحمولة الخاصة بـ WebdriverIO (`browser.lock()` و`browser.shake()`، …) أو `browser.execute('mobile: …')` مباشرة.

### أوامر البروتوكول المُزالة {#removed-protocol-commands}

[أزال Appium 3 العديد من نقاط النهاية المهملة في المشغّل الأساسي](https://appium.io/docs/en/latest/guides/migrating-2-to-3/). لم يعد WebdriverIO يكشف توابع العميل لمعظم تلك المسارات (على سبيل المثال `appiumLock` و`touchPerform` وخريطة Mobile JSON Wire Protocol). استخدم W3C Actions، أو أمر الأجهزة المحمولة المقابل، أو تابع execute من نوع `mobile:` الخاص بالمشغّل بدلًا من ذلك.

### نطاق `--allow-insecure` في Appium {#appium---allow-insecure-scope}

يتطلب Appium 3 بادئة نطاق للمشغّل أو `*` على ميزات `--allow-insecure`، على سبيل المثال `uiautomator2:adb_shell` أو `*:adb_shell`.

### لم تعد capabilities الخاصة بـ Appium غير المسبوقة ببادئة تختار جلسة Appium {#unprefixed-appium-capabilities-no-longer-select-an-appium-session}

لم تعد `automationName` و`deviceName` و`appiumVersion` بدون البادئة `appium:` تخبر WebdriverIO بتخطي مشغّل المتصفح وإرفاق خدمة Appium. استخدم الـ capability ذات البادئة، أو ضعها داخل `appium:options`:

```diff
- capabilities: { platformName: 'Android', automationName: 'UiAutomator2', deviceName: 'emulator' }
+ capabilities: {
+     platformName: 'Android',
+     'appium:automationName': 'UiAutomator2',
+     'appium:deviceName': 'emulator'
+ }
```

يُصدر `wdio repl` الآن تلك المفاتيح ذات البادئة، بما في ذلك `appium:app` و`appium:platformVersion` و`appium:udid`.

### `getValue` على الأجهزة المحمولة يقرأ خاصية العنصر {#getvalue-on-mobile-reads-the-element-property}

يستدعي `element.getValue()` ‏Get Element Property في كل جلسة، بما في ذلك Appium 3. في جلسة الأجهزة المحمولة كان يستدعي سابقًا Get Element Attribute.

### توقيع `stopRecordingScreen` متوافق مع `startRecordingScreen` {#stoprecordingscreen-signature-aligned-with-startrecordingscreen}

يقبل `driver.stopRecordingScreen` الآن وسيطًا واحدًا فقط هو `options`، بدلًا من الوسائط الأربعة السابقة، بما يتوافق مع `driver.startRecordingScreen`. انقل الوسائط الفردية إلى داخل كائن:

```diff
- driver.stopRecordingScreen('webdriver.io', undefined, undefined, 'POST')
+ driver.stopRecordingScreen({ remotePath: 'webdriver.io', method: 'POST' })
```

## تسمية Multi-remote {#multi-remote-naming}

أصبحت واجهات برمجة التطبيقات المكتوبة `multiremote` أو `Multiremote` الآن بصيغة camelCase / PascalCase على شكل `multiRemote` / `MultiRemote`. لا توجد أسماء بديلة للأسماء القديمة.

| v9 | v10 |
|----|-----|
| `multiremote()` (`webdriverio`) | `multiRemote()` |
| `WebdriverIO.MultiremoteConfig` | `WebdriverIO.MultiRemoteConfig` |
| `isMultiremote` على المتصفح ونتائج `$` و`$$` | `isMultiRemote` |
| `Capabilities.RequestedMultiremoteCapabilities` | `Capabilities.RequestedMultiRemoteCapabilities` |
| `Capabilities.WithRequestedMultiremoteCapabilities` | `Capabilities.WithRequestedMultiRemoteCapabilities` |
| `runner.isMultiremote` (المراسِلات) | `runner.isMultiRemote` |
| `Launcher#isMultiremote`، `Launcher#isParallelMultiremote` (`@wdio/cli`) | `isMultiRemote`، `isParallelMultiRemote` |
| `isMultiremote` في `Workers.WorkerMessage` و`WorkerInstance` (`@wdio/local-runner`) و`SpecReporter#getTestLink()` | `isMultiRemote` |
| `browser.multiremoteFetch()` (`@wdio/webdriver-mock-service`) | `browser.multiRemoteFetch()` |

ابحث عن `multiremote` و`Multiremote` (مع مراعاة حالة الأحرف) واستبدل كل تطابق. كما تصنّف تقارير Allure اختبارات multi-remote باستخدام `isMultiRemote` بدلًا من `isMultiremote`.

## الشاشات الافتراضية على Linux {#virtual-displays-on-linux}

استُبدل `@wdio/xvfb` بـ `@wdio/display-server`. بدلًا من تغليف كل عامل في `xvfb-run`، يبدأ testrunner خادم عرض واحدًا للتشغيل بأكمله، قبل أي hook من نوع `onPrepare` لأي خدمة. يفضّل Weston في الوضع بدون واجهة ويعود إلى Xvfb. راجع [الوضع بدون واجهة وخوادم العرض](/docs/headless-and-display-servers) للتفاصيل.

أُعيدت تسمية الخيارات. لا تزال الأسماء القديمة تعمل في v10 لكنها تسجّل تحذير إهمال، وستُزال في v11. إذا عيّنت كلا الاسمين، فإن الاسم الجديد يفوز:

```diff
- autoXvfb: false,
+ displayServerEnabled: false,
- xvfbAutoInstall: true,
+ displayServerAutoInstall: true,
- xvfbAutoInstallMode: 'sudo',
+ displayServerAutoInstallMode: 'sudo',
- xvfbAutoInstallCommand: 'my-install-command',
+ displayServerAutoInstallCommand: 'my-install-command',
```

ليس لـ `xvfbMaxRetries` و`xvfbRetryDelay` أي تأثير، وسيُزالان أيضًا في v11. لم يعد بدء التشغيل يُعاد: إذا فشل Weston في البدء، يحاول testrunner تشغيل Xvfb، وإذا لم يبدأ أي منهما، يستمر التشغيل بدون شاشة.

ملف الإعدادات الذي يعيّن أحد الخيارات الأربعة المعاد تسميتها دون بديله، ولا يعيّن `displayServer`، يستمر في استخدام Xvfb كما كان في v9. وما لم يعطّل خادم العرض، فإنه يسجّل أيضًا `Preferring Xvfb, as v9 did, because the config sets v9 display keys`. بمجرد إعادة تسمية الخيارات، أضف `displayServer: 'xvfb'` للاحتفاظ بـ Xvfb، أو اتركه لتفضيل Weston. في الوضع التلقائي، يعمل أمر التثبيت المخصص لـ Weston أولًا، ثم مرة أخرى لـ Xvfb فقط إذا ظل Weston غير متاح أو فشل في البدء وكان Xvfb لا يزال مفقودًا، لذا عيّن `displayServer` على الخادم الذي يثبّته الأمر لتخطي محاولة الخادم الآخر.

لم يعد التثبيت التلقائي يدعم `yum`، الذي كان v9 يستخدمه على المضيفات التي لا تحتوي على `dnf`. يكتشف v10 فقط `apt-get` و`dnf` و`zypper` و`pacman` و`apk` و`xbps-install`، لذا ثبّت Xvfb بنفسك على مضيف لا يحتوي إلا على `yum`.

كانت مصفوفة `xvfbAutoInstallCommand` تعمل عبر shell في v9، لذا كانت عناصر مثل `&&` أو `VAR=value` تعمل. تعمل المصفوفات الآن بدون shell تحت أي من اسمي الخيار، لذا استخدم سلسلة نصية لصياغة shell.

تغييرات أخرى قد تلاحظها:

- تتشارك جميع العمّال شاشة واحدة. في v9، كان لكل عامل شاشته الخاصة. قد تفتقر صفحات Chrome وEdge الآن إلى التركيز، راجع [تركيز النافذة](/docs/headless-and-display-servers#window-focus).
- رقم شاشة Xvfb ليس ثابتًا. اقرأه من `DISPLAY` بدلًا من افتراض `:99`.
- يُعتبر المضيف الذي لا يحتوي إلا على `WAYLAND_DISPLAY` معيّنًا الآن مضيفًا لديه شاشة. كان v9 يشغّل العمّال تحت Xvfb هناك، لأن `DISPLAY` لم يكن معيّنًا. لا يبدأ v10 أي شيء، ويفتح نوافذ المتصفح على الـ compositor الخاص بك، ويعيّن `XDG_SESSION_TYPE` و`GDK_BACKEND` و`ELECTRON_OZONE_PLATFORM_HINT` على `wayland` للتشغيل. لتشغيلها تحت Xvfb كما في السابق، ألغِ تعيين `WAYLAND_DISPLAY` وعيّن `displayServer: 'xvfb'`.
- الشاشة الافتراضية هي 1920x1080. كان v9 يستخدم القيمة الافتراضية لـ `xvfb-run`، وهي 1280x1024 على Debian وUbuntu و640x480 على Fedora وRHEL وArch. للحفاظ على الحجم الذي تستخدمه خطوطك المرجعية، عيّن `displayServerWidth` و`displayServerHeight` عليه.
- تختار المتصفحات Wayland أو X11 من `XDG_SESSION_TYPE` الذي يعيّنه خادم العرض. تحت Weston، يضيف WebdriverIO أيضًا `--ozone-platform=wayland` إلى Chrome وEdge اللذين يشغّلهما، لأن Chrome وEdge قبل 140 (Chrome for Testing قبل 135) يتجاهلان `XDG_SESSION_TYPE`. لا يوفّر Weston أي `DISPLAY`، لذا إذا كانت اختباراتك أو أدواتك تحتاج إلى X11، فعيّن `displayServer: 'xvfb'`.
- إذا كنت تستخدم `XvfbManager` أو نسخة `xvfb` من `@wdio/xvfb` مباشرة، فاستخدم `DisplayServerManager` من `@wdio/display-server` بدلًا من ذلك. حيث كنت تشغّل `xvfb.init()` وتغلّف الأوامر في `xvfb-run`، أو تنشئ العمليات عبر `ProcessFactory`، ابدأ شاشة ومرّر بيئتها إلى العمليات التي تحتاجها. يستخدم المثال Xvfb بدقة 1280x1024، كما كان v9 يفعل على Debian وUbuntu. على مضيف لا يحتوي إلا على `WAYLAND_DISPLAY` معيّنًا، ألغِ تعيينه أولًا، وإلا فلن يبدأ `startDaemon()` أي شيء:

  ```js
  import { spawn } from 'node:child_process'
  import { once } from 'node:events'
  import { DisplayServerManager } from '@wdio/display-server'

  const manager = new DisplayServerManager({ displayServer: 'xvfb' })
  const daemon = await manager.startDaemon({ width: 1280, height: 1024 })
  // يُرجع startDaemon() أيضًا null عندما تكون هناك شاشة موجودة بالفعل
  if (!daemon && manager.shouldRun()) {
      throw new Error('Xvfb could not be started')
  }
  try {
      const child = spawn('your-command', { shell: true, stdio: 'inherit', env: { ...process.env, ...daemon?.env } })
      const [code] = await once(child, 'exit')
      process.exitCode = code ?? 1
  } finally {
      await daemon?.stop()
  }
  ```

## المحاكاة {#emulation}

يقود `browser.emulate()` وحدة المحاكاة في WebDriver BiDi لسياق التصفح الحالي في المستوى الأعلى. كان v9 يحقن برنامجًا نصيًا للتحميل المسبق يعدّل `navigator.geolocation.getCurrentPosition` و`navigator.userAgent` و`window.matchMedia` و`navigator.onLine`. أُزيلت تلك البرامج النصية. لا يزال `browser.emulate('clock', …)` يثبّت مؤقتات وهمية في الصفحة الحالية وفي الصفحات المفتوحة بعد ذلك.

لم تعد إعادة التحميل مطلوبة لنطاقات BiDi.

```diff
  await browser.emulate('onLine', false)
- // تغيّر `navigator.onLine` فقط؛ واستمرت حركة المرور بالتدفق
+ // سياق التصفح غير متصل، بما في ذلك fetch وWebSocket وWebTransport
```

- يستدعي `onLine: false` ‏`emulation.setNetworkConditions` مع `{ type: 'offline' }`. تؤدي `true` واستعادة النطاق إلى مسحه. يبقى معدل النقل وزمن الاستجابة على `browser.throttleNetwork()`.
- يعيّن `colorScheme` ميزة الوسائط `prefers-color-scheme`، لذا تتبع CSS ‏`@media (prefers-color-scheme)` القيمة `matchMedia`.
- `userAgent` هو تجاوز وكيل المستخدم في المتصفح، وليس خاصية `navigator.userAgent` معدّلة.
- يستخدم `geolocation` حزمة تحديد الموقع الجغرافي في المتصفح. قد تظل الصفحة بحاجة إلى `browser.setPermissions({ name: 'geolocation' }, 'granted')`. يبلغ `{ error: 'positionUnavailable' }` عن ذلك الخطأ بدلًا من الإحداثيات.
- يتشارك `colorScheme` و`media` خريطة ميزات وسائط واحدة. يستبدل الاستدعاء اللاحق الخريطة بأكملها، واستعادة أي من النطاقين يمسحها.
- يعيّن `device` وكيل المستخدم ومنفذ العرض واللمس وتخطيط النص للأجهزة المحمولة وviewport meta من واصف الجهاز. لا يحصل Chrome وEdge على viewport meta، راجع [الجهاز](/docs/emulation#device). لا يغيّر `screen` أو `orientation`.

النطاقات الجديدة هي `media` و`locale` و`timezone` و`touch` و`orientation` و`screen` و`viewportMeta` و`textLayout` و`scripting` و`scrollbar` و`forcedColors`. المتصفح الذي لا ينفّذ أمرًا يرفض الاستدعاء بخطئه الخاص (`unknown command` أو `unsupported operation`). لا يعود WebdriverIO إلى برنامج نصي للتحميل المسبق أو إلى CDP. إذا رُفض `device` في منتصف العملية، تُعاد القيم السابقة لوكيل المستخدم ومنفذ العرض واللمس وتخطيط النص وviewport meta.

يقبل `wdio session emulate` النطاقات نفسها. لم يعد يطلب منك إعادة التحميل لتجاوز يُطبَّق فورًا. لم تتغير الإعدادات المسبقة `emulate network` و`emulate cpu` وتبقى خاصة بـ Chromium فقط. راجع [المحاكاة](/docs/emulation).

## الخطوات التالية {#next-steps}

- انسخ [مهارة الترحيل](#migrate-with-a-coding-agent) إلى المشروع واطلب من وكيل تطبيقها.
- [WebdriverIO لوكلاء البرمجة](/docs/ai-agents) لكتابة اختبارات v10 جديدة.
- [الوضع بدون واجهة وخوادم العرض](/docs/headless-and-display-servers) عندما تعمل مجموعة الاختبارات على Linux.