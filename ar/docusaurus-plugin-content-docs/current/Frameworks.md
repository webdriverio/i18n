---
id: frameworks
title: أطر العمل
description: "قم بتكوين Mocha أو Jasmine أو Cucumber.js أو Vitest كإطار اختبار لمشغل اختبارات WDIO، أو قم بدمج أطر عمل خارجية مثل Serenity/JS."
---

يدعم مشغل WebdriverIO بشكل مدمج كلاً من [Mocha](http://mochajs.org/) و[Jasmine](http://jasmine.github.io/) و[Cucumber.js](https://cucumber.io/) و[Vitest](vitest-framework). يمكنك أيضًا دمجه مع أطر عمل خارجية مفتوحة المصدر، مثل [Serenity/JS](#using-serenityjs).

:::tip دمج WebdriverIO مع أطر الاختبار
لدمج WebdriverIO مع إطار اختبار، تحتاج إلى حزمة محوّل (adapter) متاحة على NPM.
لاحظ أنه يجب تثبيت حزمة المحوّل في نفس الموقع الذي تم فيه تثبيت WebdriverIO.
لذلك، إذا قمت بتثبيت WebdriverIO بشكل عام (globally)، فتأكد من تثبيت حزمة المحوّل بشكل عام أيضًا.
:::

يتيح لك دمج WebdriverIO مع إطار اختبار الوصول إلى نسخة WebDriver باستخدام المتغير العام `browser`
في ملفات المواصفات (spec files) أو تعريفات الخطوات (step definitions).
لاحظ أن WebdriverIO سيتولى أيضًا إنشاء جلسة Selenium وإنهاءها، لذلك لا تحتاج إلى القيام بذلك
بنفسك.

## استخدام Mocha {#using-mocha}

أولاً، قم بتثبيت حزمة المحوّل من NPM:

```bash npm2yarn
npm install @wdio/mocha-framework --save-dev
```

افتراضيًا، يوفر WebdriverIO [مكتبة تأكيدات](assertion) مدمجة يمكنك البدء باستخدامها على الفور:

```js
describe('my awesome website', () => {
    it('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

يأتي WebdriverIO v10 مع [Mocha 12](https://mochajs.org/) ويدعم [واجهات](https://mochajs.org/#interfaces) Mocha التالية: `BDD` (الافتراضية) و`TDD` و`QUnit`.

إذا كنت ترغب في كتابة مواصفاتك بأسلوب TDD، فاضبط خاصية `ui` في إعدادات `mochaOpts` على `tdd`. الآن يجب كتابة ملفات الاختبار الخاصة بك على النحو التالي:

```js
suite('my awesome website', () => {
    test('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

إذا كنت ترغب في تحديد إعدادات أخرى خاصة بـ Mocha، يمكنك القيام بذلك باستخدام المفتاح `mochaOpts` في ملف الإعدادات. يمكن العثور على قائمة بجميع الخيارات على [موقع مشروع Mocha](https://mochajs.org/api/mocha).

__ملاحظة:__ لا يدعم WebdriverIO الاستخدام المهمل (deprecated) لدوال الاستدعاء `done` في Mocha:

```js
it('should test something', (done) => {
    done() // يطرح الخطأ "done is not a function"
})
```

### خيارات Mocha {#mocha-options}

يمكن تطبيق الخيارات التالية في ملف `wdio.conf.js` لتكوين بيئة Mocha الخاصة بك. __ملاحظة:__ ليست جميع خيارات Mocha مدعومة. لا يزال الخيار `parallel` تابعًا لمجموعة العمال (worker pool) الخاصة بـ Mocha وسيؤدي إلى خطأ هنا — إذ يقوم مشغل اختبارات WDIO بالفعل بتشغيل المواصفات بالتوازي عبر القدرات (capabilities) والعمال. لتشغيل اختبارات ملف مواصفات واحد في نفس الوقت، استخدم [`parallelMode`](#parallelmode). كما انتقلت واجهة سطر الأوامر في Mocha 12 من yargs إلى `util.parseArgs` الخاصة بـ Node؛ وهذا يؤثر فقط على الاستدعاء المباشر لـ `mocha`، وليس على `mochaOpts` الممررة عبر `wdio`. يمكنك تمرير خيارات إطار العمل هذه كوسائط، على سبيل المثال:

```sh
wdio run wdio.conf.ts --mochaOpts.grep "my test" --mochaOpts.bail --no-mochaOpts.checkLeaks
```

سيؤدي هذا إلى تمرير خيارات Mocha التالية:

```ts
{
    grep: ['my-test'],
    bail: true
    checkLeacks: false
}
```

خيارات Mocha التالية مدعومة:

#### require {#require}

<Option type="string|string[]" default="[]">

يكون خيار `require` مفيدًا عندما تريد إضافة بعض الوظائف الأساسية أو توسيعها (خيار إطار عمل WebdriverIO).

</Option>

#### allowUncaught {#allowuncaught}

<Option type="boolean" default="false">

نشر الأخطاء غير الملتقطة.

</Option>

#### bail {#bail}

<Option type="boolean" default="false">

التوقف بعد أول فشل في الاختبار.

</Option>

#### checkLeaks {#checkleaks}

<Option type="boolean" default="false">

التحقق من تسرب المتغيرات العامة.

</Option>

#### delay {#delay}

<Option type="boolean" default="false">

تأخير تنفيذ المجموعة الجذرية (root suite).

</Option>

#### failHookAffectedTests {#failhookaffectedtests}

<Option type="boolean" default="true">

الإبلاغ عن كل اختبار تم تخطيه بسبب فشل خطاف `before` أو `beforeEach` على أنه فاشل. يقوم WebdriverIO بتفعيل هذا الخيار حتى يكون خطاف الإعداد المعطل مرئيًا في كل مواصفة تم تخطيها بسببه. اضبطه على `false` للإبلاغ عن الخطاف فقط.

</Option>

#### fgrep {#fgrep}

<Option type="string" default="null">

تصفية الاختبارات بناءً على سلسلة نصية.

</Option>

#### forbidOnly {#forbidonly}

<Option type="boolean" default="false">

الاختبارات المعلّمة بـ `only` تؤدي إلى فشل المجموعة.

</Option>

#### forbidPending {#forbidpending}

<Option type="boolean" default="false">

الاختبارات المعلّقة تؤدي إلى فشل المجموعة.

</Option>

#### fullTrace {#fulltrace}

<Option type="boolean" default="false">

تتبع كامل للمكدس (stacktrace) عند الفشل.

</Option>

#### global {#global}

<Option type="string[]" default="[]">

المتغيرات المتوقعة في النطاق العام.

</Option>

#### grep {#grep}

<Option type="RegExp|string" default="null">

تصفية الاختبارات بناءً على تعبير نمطي (regular expression). يقبل Mocha 12 أعلام RegExp الحديثة في هذا المرشح (على سبيل المثال `s` أو `d`).

</Option>

#### invert {#invert}

<Option type="boolean" default="false">

عكس نتائج مطابقة مرشح الاختبارات.

</Option>

#### maxParallelContexts {#maxparallelcontexts}

<Option type="number" default="os.cpus().length">

عدد الاختبارات التي تعمل في نفس الوقت عند ضبط [`parallelMode`](#parallelmode). راجع [الاختبارات المتوازية في ملف مواصفات](./ParallelTests.md#options).

</Option>

#### parallelMode {#parallelmode}

<Option type="'contexts' | 'userContexts'" default="undefined">

تشغيل اختبارات ملف المواصفات في نفس الوقت، كل منها في سياق تصفح WebDriver BiDi الخاص به. يشارك `'contexts'` ملفات تعريف الارتباط (cookies) والتخزين بين الاختبارات، بينما يعزلها `'userContexts'`. يتطلب القدرة `'wdio:experimentalBiDiCommands': true`. الخياران `bail` و`retries` غير مدعومين في هذا الوضع. راجع [الاختبارات المتوازية في ملف مواصفات](./ParallelTests.md).

</Option>

#### retries {#retries}

<Option type="number" default="0">

عدد مرات إعادة محاولة الاختبارات الفاشلة.

</Option>

#### timeout {#timeout}

<Option type="number" default="30000">

قيمة حد المهلة الزمنية (بالمللي ثانية).

</Option>

## استخدام Jasmine {#using-jasmine}

أولاً، قم بتثبيت حزمة المحوّل من NPM:

```bash npm2yarn
npm install @wdio/jasmine-framework --save-dev
```

يمكنك بعد ذلك تكوين بيئة Jasmine الخاصة بك عن طريق ضبط خاصية `jasmineOpts` في ملف الإعدادات. يمكن العثور على قائمة بجميع الخيارات على [موقع مشروع Jasmine](https://jasmine.github.io/api/edge/Configuration.html).

### خيارات Jasmine {#jasmine-options}

يمكن تطبيق الخيارات التالية في ملف `wdio.conf.js` لتكوين بيئة Jasmine الخاصة بك باستخدام خاصية `jasmineOpts`. لمزيد من المعلومات حول خيارات التكوين هذه، راجع [وثائق Jasmine](https://jasmine.github.io/api/edge/Configuration). يمكنك تمرير خيارات إطار العمل هذه كوسائط، على سبيل المثال:

```sh
wdio run wdio.conf.ts --jasmineOpts.grep "my test" --jasmineOpts.failSpecWithNoExpectations --no-jasmineOpts.random
```

سيؤدي هذا إلى تمرير خيارات Jasmine التالية:

```ts
{
    grep: 'my test',
    failSpecWithNoExpectations: true,
    random: false
}
```

خيارات Jasmine التالية مدعومة:

#### defaultTimeoutInterval {#defaulttimeoutinterval}

<Option type="number" default="60000">

الفاصل الزمني الافتراضي للمهلة لعمليات Jasmine.

</Option>

#### helpers {#helpers}

<Option type="string[]" default="[]">

مصفوفة من مسارات الملفات (وأنماط glob) نسبةً إلى spec_dir ليتم تضمينها قبل مواصفات jasmine.

</Option>

#### requires {#requires}

<Option type="string[]" default="[]">

يكون خيار `requires` مفيدًا عندما تريد إضافة بعض الوظائف الأساسية أو توسيعها.

</Option>

#### random {#random}

<Option type="boolean" default="false">

ما إذا كان سيتم ترتيب تنفيذ المواصفات عشوائيًا. القيمة الافتراضية في Jasmine نفسه هي `true`، لكن WebdriverIO يشغّل المواصفات بالترتيب ما لم تقم بضبط هذا الخيار.

</Option>

#### seed {#seed}

<Option type="Function" default="null">

البذرة (seed) المستخدمة كأساس للترتيب العشوائي. القيمة Null تؤدي إلى تحديد البذرة عشوائيًا في بداية التنفيذ.

</Option>

#### failSpecWithNoExpectations {#failspecwithnoexpectations}

<Option type="boolean" default="false">

ما إذا كان سيتم إفشال المواصفة إذا لم تنفذ أي توقعات. افتراضيًا، يتم الإبلاغ عن المواصفة التي لم تنفذ أي توقعات على أنها ناجحة. ضبط هذا الخيار على true سيؤدي إلى الإبلاغ عن هذه المواصفة على أنها فاشلة.

</Option>

#### oneFailurePerSpec {#onefailureperspec}

<Option type="boolean" default="false">

إيقاف المواصفة عند أول توقع فاشل. يؤدي فشل أداة مطابقة متزامنة إلى إيقاف المواصفة فورًا، بينما تؤدي أداة المطابقة غير المتزامنة المنتظرة (awaited) إلى إيقافها عند استقرار الوعد (promise) الخاص بها. تستمر المواصفات الأخرى في العمل.

</Option>

#### specFilter {#specfilter}

<Option type="Function" default="(spec) => true">

الدالة المستخدمة لتصفية المواصفات.

</Option>

#### grep {#grep-1}

<Option type="string|Regexp" default="null">

تشغيل الاختبارات المطابقة لهذه السلسلة النصية أو التعبير النمطي فقط. (ينطبق فقط إذا لم يتم تعيين دالة `specFilter` مخصصة)

</Option>

#### invertGrep {#invertgrep}

<Option type="boolean" default="false">

إذا كانت القيمة true، فإنه يعكس الاختبارات المطابقة ويشغّل فقط الاختبارات التي لا تتطابق مع التعبير المستخدم في `grep`. (ينطبق فقط إذا لم يتم تعيين دالة `specFilter` مخصصة)

</Option>

#### stopOnSpecFailure {#stoponspecfailure}

<Option type="boolean" default="false">

إيقاف ملف المواصفات عند أول مواصفة فاشلة (`it`): لا يتم تشغيل المواصفات الأخرى في الملف، بما في ذلك تلك الموجودة في كتل `describe` الأخرى. تعمل ملفات المواصفات الأخرى في عمالها الخاصين وتستمر.

</Option>

#### cleanStack {#cleanstack}

<Option type="boolean" default="true">

إزالة أسطر حزم `node_modules` من تتبعات المكدس للأخطاء.

</Option>

#### expectationResultHandler {#expectationresulthandler}

<Option type="Function" default="null">

يتم استدعاؤها مع `(passed, assertion)` لكل توقع، على سبيل المثال لالتقاط لقطة شاشة عند فشل توقع ما. إذا طرحت الدالة خطأً لتوقع ناجح، فإن التوقع يفشل بذلك الخطأ.

</Option>

### التأكيدات {#assertions}

مع Jasmine، تجمع الدالة العامة `expect` بين أدوات المطابقة الخاصة بـ Jasmine و[أدوات مطابقة WebdriverIO](/docs/api/expect-webdriverio):

- أدوات المطابقة الخاصة بـ Jasmine (`toBe`، `toEqual`، `toHaveBeenCalled`، …) وأدوات المطابقة التي تضيفها باستخدام `jasmine.addMatchers` متزامنة. فهي تُرجع `undefined`، لذا لا تحتاج إلى `await`.
- أدوات مطابقة WebdriverIO، وأدوات المطابقة غير المتزامنة الخاصة بـ Jasmine (`toBeResolved`، `toBeRejectedWith`، …) وأدوات المطابقة التي تضيفها باستخدام `jasmine.addAsyncMatchers` تُرجع وعدًا (promise). استخدم `await` معها دائمًا.

استخدم `expect()` لكلا النوعين: فهي ترسل كل أداة مطابقة إلى `expect` أو `expectAsync` الخاصة بـ Jasmine نيابةً عنك. كما تعمل `await expectAsync($('#logo')).toBeDisplayed()` أيضًا. بالنسبة لـ TypeScript، فإن إضافة `@wdio/jasmine-framework` في `types` تمنح `expectAsync()` أيضًا أدوات مطابقة WebdriverIO.

```js
it('checks the page', async () => {
    expect([1, 2]).toHaveSize(2)                                   // Jasmine، متزامن
    await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO، غير متزامن
    await expect(loadData()).toBeResolved()                        // أداة مطابقة غير متزامنة من Jasmine
})
```

توجد `toHaveSize` في كلتا المكتبتين. تعمل أداة مطابقة WebdriverIO على قيم WebdriverIO: عنصر، أو مصفوفة عناصر أو `Element[]` (على سبيل المثال نتيجة `$$().filter()`)، أو عنصر متعدد الاتصالات (multi-remote)، أو متصفح، أو سياق تصفح، أو محاكاة (mock)، أو الغلاف `some()`، أو وعد مثل `$()` القابلة للتسلسل. أما أداة المطابقة الخاصة بـ Jasmine فتعمل على أي قيمة أخرى.

تعمل أدوات المطابقة غير المتماثلة (asymmetric matchers) لكلتا المكتبتين، في أدوات مطابقة Jasmine وWebdriverIO: `jasmine.any()`، `jasmine.objectContaining()`، `jasmine.stringMatching()`، … و`expect.any()`، `expect.stringContaining()`، `expect.oneOf()`، `expect.multiRemote()`، `expect.not.stringContaining()`، …. لاستخدام `some()`، قم باستيرادها:

```js
import { some } from 'expect-webdriverio/api'

await expect(some($$('li'))).toHaveAttribute('data-state', 'on')
```

أجزاء Jest من `expect` غير متاحة مع Jasmine: أدوات المطابقة الخاصة بـ Jest فقط مثل `toStrictEqual` أو `toHaveLength`، و`expect.soft()`. لإضافة أداة مطابقة مخصصة، استخدم `expect.extend()` في ملف مواصفات أو في خطاف `before` (راجع [أدوات المطابقة المخصصة](/docs/custommatchers))، أو `jasmine.addMatchers` لأداة مطابقة متزامنة و`jasmine.addAsyncMatchers` لأداة مطابقة غير متزامنة.

بالنسبة لـ TypeScript، أضف `jasmine` إلى `types`، راجع [إعداد TypeScript](/docs/typescript).

## استخدام Cucumber {#using-cucumber}

أولاً، قم بتثبيت حزمة المحوّل من NPM:

```bash npm2yarn
npm install @wdio/cucumber-framework --save-dev
```

إذا كنت ترغب في استخدام Cucumber، فاضبط خاصية `framework` على `cucumber` بإضافة `framework: 'cucumber'` إلى [ملف الإعدادات](configurationfile).

يمكن تحديد خيارات Cucumber في ملف الإعدادات باستخدام `cucumberOpts`. اطّلع على القائمة الكاملة للخيارات [هنا](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-cucumber-framework#cucumberopts-options). يستخدم المحوّل Cucumber 13. تمت إزالة `tagExpression`؛ استخدم `tags` للتصفية. راجع [دليل الترحيل إلى v10](v10-migration#cucumber).

للبدء بسرعة مع Cucumber، ألقِ نظرة على مشروع [`cucumber-boilerplate`](https://github.com/webdriverio/cucumber-boilerplate) الخاص بنا الذي يأتي مع جميع تعريفات الخطوات التي تحتاجها للبدء، وستتمكن من كتابة ملفات الميزات (feature files) على الفور.

### خيارات Cucumber {#cucumber-options}

يمكن تطبيق الخيارات التالية في ملف `wdio.conf.js` لتكوين بيئة Cucumber الخاصة بك باستخدام خاصية `cucumberOpts`:

:::tip تعديل الخيارات عبر سطر الأوامر
يمكن تحديد خيارات `cucumberOpts`، مثل `tags` المخصصة لتصفية الاختبارات، عبر سطر الأوامر. يتم ذلك باستخدام الصيغة `cucumberOpts.{optionName}="value"`.

على سبيل المثال، إذا كنت تريد تشغيل الاختبارات الموسومة بـ `@smoke` فقط، يمكنك استخدام الأمر التالي:

```sh
# عندما تريد تشغيل الاختبارات التي تحمل الوسم "@smoke" فقط
npx wdio run ./wdio.conf.js --cucumberOpts.tags="@smoke"
npx wdio run ./wdio.conf.js --cucumberOpts.name="some scenario name" --cucumberOpts.failFast
```

يضبط هذا الأمر خيار `tags` في `cucumberOpts` على `@smoke`، مما يضمن تنفيذ الاختبارات التي تحمل هذا الوسم فقط.

:::

#### backtrace {#backtrace}

<Option type="Boolean" default="false">

عرض التتبع الكامل للأخطاء.

</Option>

#### requireModule {#requiremodule}

<Option type="string[]" default="[]">

تحميل الوحدات (modules) قبل تحميل أي ملفات دعم.

</Option>
مثال:

```js
cucumberOpts: {
    requireModule: ['@babel/register']
    // أو
    requireModule: [
        [
            '@babel/register',
            {
                rootMode: 'upward',
                ignore: ['node_modules']
            }
        ]
    ]
 }
 ```

#### failFast {#failfast}

<Option type="boolean" default="false">

إلغاء التشغيل عند أول فشل.

</Option>

#### name {#name}

<Option type="RegExp[]" default="[]">

تنفيذ السيناريوهات التي يطابق اسمها التعبير فقط (قابل للتكرار).

</Option>

#### require {#require-1}

<Option type="string[]" default="[]">

تحميل الملفات التي تحتوي على تعريفات الخطوات الخاصة بك قبل تنفيذ الميزات. يمكنك أيضًا تحديد نمط glob لتعريفات الخطوات الخاصة بك.

</Option>
مثال:

```js
cucumberOpts: {
    require: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### import {#import}

<Option type="String[]" default="[]">

مسارات المكان الذي توجد فيه شيفرة الدعم الخاصة بك، لـ ESM.

</Option>
مثال:

```js
cucumberOpts: {
    import: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### strict {#strict}

<Option type="boolean" default="true">

إفشال التشغيل عند وجود خطوة معلّقة. القيمة الافتراضية هي `true`، كما في Cucumber. لا تزال أدوات التقارير تعرض الخطوة على أنها معلّقة (يعرضها Cucumber كتحذير)، ويسجّل العامل تحذيرًا يذكر السيناريوهات التي تحتوي على خطوة أو خطاف معلّق. تؤدي الخطوة غير المعرّفة إلى إفشال التشغيل حتى بدون `strict`، ما لم تكن قيمة [`ignoreUndefinedDefinitions`](#ignoreundefineddefinitions) هي `true`.

</Option>

#### tags {#tags}

<Option type="String" default="">

تنفيذ الميزات أو السيناريوهات التي تطابق وسومها التعبير فقط. يتم الإبلاغ عن ملف الميزة الذي لا يحتوي على سيناريو مطابق على أنه متخطى ولا يبدأ أي جلسة متصفح.
يرجى مراجعة [وثائق Cucumber](https://docs.cucumber.io/cucumber/api/#tag-expressions) لمزيد من التفاصيل.

</Option>

#### timeout {#timeout-1}

<Option type="Number" default="60000">

المهلة الزمنية بالمللي ثانية لتعريفات الخطوات.

</Option>

#### retry {#retry}

<Option type="Number" default="0">

تحديد عدد مرات إعادة محاولة حالات الاختبار الفاشلة.

</Option>

#### retryTagFilter {#retrytagfilter}

<Option type="String">

إعادة محاولة السيناريوهات التي تطابق وسومها تعبير الوسوم فقط. يتطلب [`retry`](#retry).

</Option>

#### language {#language}

<Option type="String" default="en">

اللغة الافتراضية لملفات الميزات الخاصة بك

</Option>

#### order {#order}

<Option type="String" default="defined">

تشغيل السيناريوهات بترتيب ملفات الميزات (`'defined'`) أو بترتيب عشوائي (`'random'`). مع `'random:<seed>'`، على سبيل المثال `'random:42'`، يكون الترتيب العشوائي هو نفسه في كل تشغيل. مع `'random'`، يعرض السجل بذرة التشغيل (`Random order using seed: 42`).

</Option>

#### format {#format}

<Option type="string[]">

اسم ومسار ملف الإخراج للمنسّق (formatter) المراد استخدامه.
يدعم WebdriverIO بشكل أساسي فقط [المنسّقات](https://github.com/cucumber/cucumber-js/blob/main/docs/formatters.md) التي تكتب المخرجات إلى ملف. لا تعمل المنسّقات مع [`parallelMode`](#parallelmode-1).

</Option>

#### formatOptions {#formatoptions}

<Option type="object">

الخيارات التي سيتم تمريرها إلى المنسّقات

</Option>

#### tagsInTitle {#tagsintitle}

<Option type="Boolean" default="false">

إضافة وسوم cucumber إلى اسم الميزة أو السيناريو

</Option>
***يرجى ملاحظة أن هذا خيار خاص بـ @wdio/cucumber-framework ولا يتعرف عليه cucumber-js نفسه***<br/>

#### ignoreUndefinedDefinitions {#ignoreundefineddefinitions}

<Option type="Boolean" default="false">

الإبلاغ عن الخطوة غير المعرّفة على أنها معلّقة، مع إضافة ` (undefined step)` في نهاية عنوانها، وعدم إفشال التشغيل بسببها.

</Option>
***يرجى ملاحظة أن هذا خيار خاص بـ @wdio/cucumber-framework ولا يتعرف عليه cucumber-js نفسه***<br/>

#### failAmbiguousDefinitions {#failambiguousdefinitions}

<Option type="Boolean" default="false">

الإبلاغ عن الخطوة الغامضة (خطوة تطابق أكثر من تعريف خطوة واحد) على أنها فاشلة، مع قائمة بتعريفات الخطوات المطابقة. مع `false`، يتم الإبلاغ عن الخطوة على أنها متخطاة، مع القائمة كسبب لذلك. في كلتا الحالتين، يفشل التشغيل. استثناء: بدون `parallelMode`، ينجح التشغيل مع `ignoreUndefinedDefinitions: true` و`failAmbiguousDefinitions: false`.

</Option>
***يرجى ملاحظة أن هذا خيار خاص بـ @wdio/cucumber-framework ولا يتعرف عليه cucumber-js نفسه***<br/>

#### profiles {#profiles}

<Option type="string[]" default="[]">

الملفات الشخصية (profiles) من ملف إعدادات Cucumber المراد استخدامها.

</Option>
يدمج Cucumber القيم بهذا الترتيب: القيم الافتراضية لـ Cucumber، ثم الملفات الشخصية أو ملف الإعدادات (بدون [`file`](#file)، ملف Cucumber الافتراضي في مجلد العمل، على سبيل المثال `cucumber.js`)، ثم `cucumberOpts`. لذا فإن القيمة في `cucumberOpts` تتغلب على الملف الشخصي، وقيمة الملف الشخصي تتغلب على القيمة الافتراضية لـ Cucumber. يتم ربط `tags` و`retryTagFilter` من كليهما باستخدام `and`، وتتم إضافة القوائم (على سبيل المثال `require` و`import` و`name`) معًا. لا يتم تحميل المجلد الموجود في `require` أو `import` الخاص بملف شخصي (استخدم نمط glob). لا يتم استخدام `paths` و`requireModule` و`loader` الخاصة بملف شخصي أو ملف إعدادات: إذ تأتي ملفات الميزات من `specs`، والوحدات من `cucumberOpts.requireModule`، ويسجّل العامل تحذيرًا. كما لا يتم استخدام `parallel` و`shard` الخاصة بملف شخصي (فـ WebdriverIO هو من يشغّل العمال)، ولا يقوم الملف الشخصي بتفعيل `publish`: اضبطه في `cucumberOpts`.

#### file {#file}

<Option type="string | false" default="undefined">

مسار ملف إعدادات Cucumber المراد تحميله (مطلق، أو من مجلد العمل)، أو `false` لعدم تحميل أي ملف. بدونه، يبحث Cucumber عن ملفات الإعدادات الافتراضية الخاصة به.

</Option>

#### dryRun {#dryrun}

<Option type="Boolean" default="false">

عدم تشغيل أي خطوة أو خطاف: يقوم Cucumber فقط بمطابقة كل خطوة مع تعريفات الخطوات الخاصة بها، لذا لا يزال يتم الإبلاغ عن الخطوات غير المعرّفة والغامضة. لا يفشل التشغيل.

</Option>

#### worldParameters {#worldparameters}

<Option type="object" default="{}">

المعاملات الخاصة بـ World، على شكل `this.parameters`.

</Option>

#### scenarioLevelReporter {#scenariolevelreporter}

<Option type="Boolean" default="false">

الإبلاغ عن كل سيناريو كاختبار واحد. لا يتم الإبلاغ عن خطواته وخطافاته. لا يزال يتم الإبلاغ عن `BeforeAll` / `AfterAll` كخطاف للميزة.

</Option>
***يرجى ملاحظة أن هذا خيار خاص بـ @wdio/cucumber-framework ولا يتعرف عليه cucumber-js نفسه***<br/>

#### parallelMode {#parallelmode-1}

<Option type="'contexts' | 'userContexts'" default="undefined">

تشغيل سيناريوهات ملف الميزة في نفس الوقت، كل منها في سياق تصفح WebDriver BiDi الخاص به. يشارك `'contexts'` ملفات تعريف الارتباط والتخزين بين السيناريوهات، بينما يعزلها `'userContexts'`. يتطلب القدرة `'wdio:experimentalBiDiCommands': true`. راجع [الاختبارات المتوازية في ملف مواصفات](./ParallelTests.md).

</Option>
***يرجى ملاحظة أن هذا خيار خاص بـ @wdio/cucumber-framework ولا يتعرف عليه cucumber-js نفسه***<br/>

#### maxParallelContexts {#maxparallelcontexts-1}

<Option type="number" default="os.cpus().length">

عدد السيناريوهات التي تعمل في نفس الوقت عند ضبط [`parallelMode`](#parallelmode-1). راجع [الاختبارات المتوازية في ملف مواصفات](./ParallelTests.md#options).

</Option>
***يرجى ملاحظة أن هذا خيار خاص بـ @wdio/cucumber-framework ولا يتعرف عليه cucumber-js نفسه***<br/>

### تخطي الاختبارات في cucumber {#skipping-tests-in-cucumber}

لاحظ أنه إذا كنت تريد تخطي اختبار باستخدام إمكانيات التصفية العادية لاختبارات cucumber المتاحة في `cucumberOpts`، فستقوم بذلك لجميع المتصفحات والأجهزة المكوّنة في القدرات. لتتمكن من تخطي السيناريوهات فقط لتركيبات قدرات معينة دون بدء جلسة إذا لم تكن ضرورية، يوفر webdriverio صيغة الوسم الخاصة التالية لـ cucumber:

`@skip([condition])`

حيث أن condition هي تركيبة اختيارية من خصائص القدرات مع قيمها، والتي عند تطابقها **جميعًا** تؤدي إلى تخطي السيناريو أو الميزة الموسومة. بالطبع يمكنك إضافة عدة وسوم إلى السيناريوهات والميزات لتخطي اختبار ما في ظل عدة شروط مختلفة.

يمكنك أيضًا استخدام التعليق التوضيحي '@skip' لتخطي الاختبارات دون تغيير `tags`. في هذه الحالة سيتم عرض الاختبارات المتخطاة في تقرير الاختبار.

إليك بعض الأمثلة على هذه الصيغة:
- `@skip` أو `@skip()`: سيتخطى العنصر الموسوم دائمًا
- `@skip(browserName="chrome")`: لن يتم تنفيذ الاختبار على متصفحات chrome.
- `@skip(browserName="firefox";platformName="linux")`: سيتخطى الاختبار في عمليات التنفيذ على firefox فوق linux.
- `@skip(browserName=["chrome","firefox"])`: سيتم تخطي العناصر الموسومة لكل من متصفحي chrome وfirefox.
- `@skip(browserName=/i.*explorer/)`: سيتم تخطي القدرات التي تحتوي على متصفحات تطابق التعبير النمطي (مثل `iexplorer` و`internet explorer` و`internet-explorer`، ...).

### استيراد مساعد تعريف الخطوات {#import-step-definition-helper}

لاستخدام مساعدات تعريف الخطوات مثل `Given` أو `When` أو `Then` أو الخطافات، من المفترض أن تقوم باستيرادها من `@cucumber/cucumber`، على سبيل المثال كالتالي:

```js
import { Given, When, Then } from '@cucumber/cucumber'
```

الآن، إذا كنت تستخدم Cucumber بالفعل لأنواع أخرى من الاختبارات غير المرتبطة بـ WebdriverIO وتستخدم لها إصدارًا محددًا، فأنت بحاجة إلى استيراد هذه المساعدات في اختبارات e2e الخاصة بك من حزمة WebdriverIO Cucumber، على سبيل المثال:

```js
import { Given, When, Then, world, context } from '@wdio/cucumber-framework'
```

يضمن ذلك استخدامك للمساعدات الصحيحة داخل إطار عمل WebdriverIO ويتيح لك استخدام إصدار مستقل من Cucumber لأنواع أخرى من الاختبارات.

### نشر التقرير {#publishing-report}

يوفر Cucumber ميزة لنشر تقارير تشغيل الاختبارات الخاصة بك إلى `https://reports.cucumber.io/`، والتي يمكن التحكم فيها إما عن طريق ضبط العلم `publish` في `cucumberOpts` أو عن طريق تكوين متغير البيئة `CUCUMBER_PUBLISH_TOKEN`. ومع ذلك، عند استخدام `WebdriverIO` لتنفيذ الاختبارات، هناك قيد في هذا النهج. فهو يحدّث التقارير بشكل منفصل لكل ملف ميزة، مما يجعل من الصعب عرض تقرير موحّد.

للتغلب على هذا القيد، قدّمنا دالة قائمة على الوعود تسمى `publishCucumberReport` ضمن `@wdio/cucumber-framework`. يجب استدعاء هذه الدالة في خطاف `onComplete`، وهو المكان الأمثل لاستدعائها. تتطلب `publishCucumberReport` إدخال مجلد التقارير الذي يتم فيه تخزين تقارير رسائل cucumber.

يمكنك إنشاء تقارير `cucumber message` عن طريق تكوين خيار `format` في `cucumberOpts` الخاصة بك. يُوصى بشدة بتوفير اسم ملف ديناميكي ضمن خيار تنسيق `cucumber message` لمنع الكتابة فوق التقارير وضمان تسجيل كل تشغيل اختبار بدقة.

قبل استخدام هذه الدالة، تأكد من ضبط متغيرات البيئة التالية:
- CUCUMBER_PUBLISH_REPORT_URL: عنوان URL الذي تريد نشر تقرير Cucumber عليه. إذا لم يتم توفيره، فسيتم استخدام عنوان URL الافتراضي 'https://messages.cucumber.io/api/reports'.
- CUCUMBER_PUBLISH_REPORT_TOKEN: رمز التفويض المطلوب لنشر التقرير. إذا لم يتم ضبط هذا الرمز، فستنتهي الدالة دون نشر التقرير.

إليك مثالاً على الإعدادات الضرورية وعينات الشيفرة للتنفيذ:

```javascript
import { v4 as uuidv4 } from 'uuid'
import { publishCucumberReport } from '@wdio/cucumber-framework';

export const config = {
    // ... خيارات الإعدادات الأخرى
    cucumberOpts: {
        // ... إعدادات خيارات Cucumber
        format: [
            ['message', `./reports/${uuidv4()}.ndjson`],
            ['json', './reports/test-report.json']
        ]
    },
    async onComplete() {
        await publishCucumberReport('./reports');
    }
}
```

يرجى ملاحظة أن `./reports/` هو المجلد الذي سيتم فيه تخزين تقارير `cucumber message`.

## استخدام Vitest {#using-vitest}

تقوم `@wdio/vitest-framework` بتشغيل المواصفات المكتوبة بصيغة [Vitest](https://vitest.dev/) عبر مشغل اختبارات WDIO. استخدمها عندما تريد واجهة برمجة Vitest، وخاصةً [التجهيزات (fixtures)](pageobjects#page-objects-as-fixtures) و`test.concurrent`. وبخلاف ذلك، يكون Mocha هو الخيار الافتراضي. يغطي دليل [إطار عمل Vitest](vitest-framework) الخيارات والمتغيرات العامة والخطافات والمحاكاة واللقطات (snapshots) وإعادة المحاولات والقيود.

لمشروع E2E جديد للويب أو الهاتف المحمول، شغّل `npm init wdio@latest . -- --framework vitest`، أو اختر Vitest في المعالج. لمشروع قائم، شغّل `npx wdio install framework vitest`. يقوم هذا الأمر بتثبيت المحوّل و`vitest`، ويضبط `framework: 'vitest'`. ولا يضيف `vitestOpts`.

لتثبيت الحزم بنفسك، اتبع الخطوات أدناه.

قم بتثبيت حزمة المحوّل و`@wdio/local-runner` و`vitest` من NPM:

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner vitest --save-dev
```

ثم اضبط `framework: 'vitest'` في [ملف الإعدادات](configurationfile) الخاص بك:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    framework: 'vitest',
    specs: ['./test/specs/**/*.spec.ts'],
    baseUrl: 'https://the-internet.herokuapp.com',
    capabilities: [{ browserName: 'chrome', webSocketUrl: true, 'wdio:experimentalBiDiCommands': true }],
    vitestOpts: {
        parallelMode: 'userContexts'
    }
}
```

شغّله باستخدام `npx wdio run wdio.conf.ts`.

## استخدام Serenity/JS {#using-serenityjs}

[Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) هو إطار عمل مفتوح المصدر مصمم لجعل اختبارات القبول والانحدار للأنظمة البرمجية المعقدة أسرع وأكثر تعاونًا وأسهل في التوسع.

بالنسبة لمجموعات اختبارات WebdriverIO، يقدم Serenity/JS:
- [تقارير محسّنة](https://serenity-js.org/handbook/reporting/?pk_campaign=wdio8&pk_source=webdriver.io) - يمكنك استخدام Serenity/JS
  كبديل مباشر لأي إطار عمل مدمج في WebdriverIO لإنتاج تقارير تنفيذ اختبارات متعمقة ووثائق حية لمشروعك.
- [واجهات برمجة نمط Screenplay](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) - لجعل شيفرة الاختبار الخاصة بك قابلة للنقل وإعادة الاستخدام عبر المشاريع والفرق،
  يمنحك Serenity/JS [طبقة تجريد](https://serenity-js.org/api/webdriverio?pk_campaign=wdio8&pk_source=webdriver.io) اختيارية فوق واجهات برمجة WebdriverIO الأصلية.
- [مكتبات التكامل](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io) - بالنسبة لمجموعات الاختبارات التي تتبع نمط Screenplay،
  يوفر Serenity/JS أيضًا مكتبات تكامل اختيارية لمساعدتك في كتابة [اختبارات API](https://serenity-js.org/api/rest/?pk_campaign=wdio8&pk_source=webdriver.io)،
  و[إدارة الخوادم المحلية](https://serenity-js.org/api/local-server/?pk_campaign=wdio8&pk_source=webdriver.io)، و[إجراء التأكيدات](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io)، والمزيد!

![Serenity BDD Report Example](/img/serenity-bdd-reporter.png)

### تثبيت Serenity/JS {#installing-serenityjs}

لإضافة Serenity/JS إلى [مشروع WebdriverIO قائم](https://webdriver.io/docs/gettingstarted)، قم بتثبيت وحدات Serenity/JS التالية من NPM:

```sh npm2yarn
npm install @serenity-js/{core,web,webdriverio,assertions,console-reporter,serenity-bdd} --save-dev
```

تعرّف على المزيد حول وحدات Serenity/JS:
- [`@serenity-js/core`](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/web`](https://serenity-js.org/api/web/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/webdriverio`](https://serenity-js.org/api/webdriverio/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/assertions`](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/console-reporter`](https://serenity-js.org/api/console-reporter/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io)

### تكوين Serenity/JS {#configuring-serenityjs}

لتفعيل التكامل مع Serenity/JS، قم بتكوين WebdriverIO على النحو التالي:

<Tabs>
<TabItem value="wdio-conf-typescript" label="TypeScript" default>

```typescript title="wdio.conf.ts"
import { WebdriverIOConfig } from '@serenity-js/webdriverio';

export const config: WebdriverIOConfig = {

    // أخبر WebdriverIO باستخدام إطار عمل Serenity/JS
    framework: '@serenity-js/webdriverio',

    // إعدادات Serenity/JS
    serenity: {
        // قم بتكوين Serenity/JS لاستخدام المحوّل المناسب لمشغل الاختبارات الخاص بك
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // سجّل خدمات التقارير الخاصة بـ Serenity/JS، والمعروفة أيضًا بـ "طاقم المسرح"
        crew: [
            // اختياري، طباعة نتائج تنفيذ الاختبارات إلى المخرجات القياسية
            '@serenity-js/console-reporter',

            // اختياري، إنتاج تقارير Serenity BDD ووثائق حية (HTML)
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],

            // اختياري، التقاط لقطات الشاشة تلقائيًا عند فشل التفاعل
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // قم بتكوين مشغل Cucumber الخاص بك
    cucumberOpts: {
        // راجع خيارات إعدادات Cucumber أدناه
    },

    // ... أو مشغل Jasmine
    jasmineOpts: {
        // راجع خيارات إعدادات Jasmine أدناه
    },

    // ... أو مشغل Mocha
    mochaOpts: {
        // راجع خيارات إعدادات Mocha أدناه
    },

    runner: 'local',

    // أي إعدادات WebdriverIO أخرى
};
```

</TabItem>
<TabItem value="wdio-conf-javascript" label="JavaScript">

```typescript title="wdio.conf.js"
export const config = {

    // أخبر WebdriverIO باستخدام إطار عمل Serenity/JS
    framework: '@serenity-js/webdriverio',

    // إعدادات Serenity/JS
    serenity: {
        // قم بتكوين Serenity/JS لاستخدام المحوّل المناسب لمشغل الاختبارات الخاص بك
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // سجّل خدمات التقارير الخاصة بـ Serenity/JS، والمعروفة أيضًا بـ "طاقم المسرح"
        crew: [
            '@serenity-js/console-reporter',
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // قم بتكوين مشغل Cucumber الخاص بك
    cucumberOpts: {
        // راجع خيارات إعدادات Cucumber أدناه
    },

    // ... أو مشغل Jasmine
    jasmineOpts: {
        // راجع خيارات إعدادات Jasmine أدناه
    },

    // ... أو مشغل Mocha
    mochaOpts: {
        // راجع خيارات إعدادات Mocha أدناه
    },

    runner: 'local',

    // أي إعدادات WebdriverIO أخرى
};
```

</TabItem>
</Tabs>

تعرّف على المزيد حول:
- [خيارات إعدادات Cucumber في Serenity/JS](https://serenity-js.org/api/cucumber-adapter/interface/CucumberConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [خيارات إعدادات Jasmine في Serenity/JS](https://serenity-js.org/api/jasmine-adapter/interface/JasmineConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [خيارات إعدادات Mocha في Serenity/JS](https://serenity-js.org/api/mocha-adapter/interface/MochaConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [ملف إعدادات WebdriverIO](configurationfile)

### إنتاج تقارير Serenity BDD والوثائق الحية {#producing-serenity-bdd-reports-and-living-documentation}

يتم إنشاء [تقارير Serenity BDD والوثائق الحية](https://serenity-bdd.github.io/docs/reporting/the_serenity_reports) بواسطة [Serenity BDD CLI](https://github.com/serenity-bdd/serenity-core/tree/main/serenity-cli)،
وهو برنامج Java يتم تنزيله وإدارته بواسطة الوحدة [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io).

لإنتاج تقارير Serenity BDD، يجب على مجموعة الاختبارات الخاصة بك:
- تنزيل Serenity BDD CLI، عن طريق استدعاء `serenity-bdd update` الذي يخزّن ملف `jar` الخاص بـ CLI مؤقتًا محليًا
- إنتاج تقارير Serenity BDD الوسيطة بصيغة `.json`، عن طريق تسجيل [`SerenityBDDReporter`](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io) وفقًا لـ [تعليمات التكوين](#configuring-serenityjs)
- استدعاء Serenity BDD CLI عندما تريد إنتاج التقرير، عن طريق استدعاء `serenity-bdd run`

يعتمد النمط المستخدم في جميع [قوالب مشاريع Serenity/JS](https://serenity-js.org/handbook/project-templates/?pk_campaign=wdio8&pk_source=webdriver.io#webdriverio)
على استخدام:
- سكربت NPM من نوع [`postinstall`](https://docs.npmjs.com/cli/v9/using-npm/scripts#life-cycle-operation-order) لتنزيل Serenity BDD CLI
- [`npm-failsafe`](https://www.npmjs.com/package/npm-failsafe) لتشغيل عملية إعداد التقارير حتى لو فشلت مجموعة الاختبارات نفسها (وهو بالضبط الوقت الذي تحتاج فيه إلى تقارير الاختبارات أكثر من أي وقت مضى...).
- [`rimraf`](https://www.npmjs.com/package/rimraf) كطريقة ملائمة لإزالة أي تقارير اختبار متبقية من التشغيل السابق

```json title="package.json"
{
  "scripts": {
    "postinstall": "serenity-bdd update",
    "clean": "rimraf target",
    "test": "failsafe clean test:execute test:report",
    "test:execute": "wdio wdio.conf.ts",
    "test:report": "serenity-bdd run"
  }
}
```

لمعرفة المزيد حول `SerenityBDDReporter`، يرجى مراجعة:
- تعليمات التثبيت في [وثائق `@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io)،
- أمثلة التكوين في [وثائق API الخاصة بـ `SerenityBDDReporter`](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io)،
- [أمثلة Serenity/JS على GitHub](https://github.com/serenity-js/serenity-js/tree/main/examples).

### استخدام واجهات برمجة نمط Screenplay في Serenity/JS {#using-serenityjs-screenplay-pattern-apis}

يُعد [نمط Screenplay](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) نهجًا مبتكرًا يتمحور حول المستخدم لكتابة اختبارات قبول مؤتمتة عالية الجودة. فهو يوجهك نحو الاستخدام الفعّال لطبقات التجريد،
ويساعد سيناريوهات الاختبار الخاصة بك على التقاط المصطلحات التجارية لمجالك، ويشجع على عادات جيدة في الاختبار وهندسة البرمجيات لدى فريقك.

افتراضيًا، عندما تسجّل `@serenity-js/webdriverio` كـ `framework` في WebdriverIO،
يقوم Serenity/JS بتكوين [طاقم](https://serenity-js.org/api/core/class/Cast/?pk_campaign=wdio8&pk_source=webdriver.io) افتراضي من [الممثلين](https://serenity-js.org/api/core/class/Actor/?pk_campaign=wdio8&pk_source=webdriver.io)،
حيث يمكن لكل ممثل:
- [`BrowseTheWebWithWebdriverIO`](https://serenity-js.org/api/webdriverio/class/BrowseTheWebWithWebdriverIO/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`TakeNotes.usingAnEmptyNotepad()`](https://serenity-js.org/api/core/class/TakeNotes/?pk_campaign=wdio8&pk_source=webdriver.io)

يجب أن يكون هذا كافيًا لمساعدتك على البدء في إدخال سيناريوهات اختبار تتبع نمط Screenplay حتى إلى مجموعة اختبارات قائمة، على سبيل المثال:

```typescript title="specs/example.spec.ts"
import { actorCalled } from '@serenity-js/core'
import { Navigate, Page } from '@serenity-js/web'
import { Ensure, equals } from '@serenity-js/assertions'

describe('My awesome website', () => {
    it('can have test scenarios that follow the Screenplay Pattern', async () => {
        await actorCalled('Alice').attemptsTo(
            Navigate.to(`https://webdriver.io`),
            Ensure.that(
                Page.current().title(),
                equals(`WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO`)
            ),
        )
    })

    it('can have non-Screenplay scenarios too', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser)
            .toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

لمعرفة المزيد حول نمط Screenplay، اطّلع على:
- [نمط Screenplay](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
- [اختبار الويب باستخدام Serenity/JS](https://serenity-js.org/handbook/web-testing/?pk_campaign=wdio8&pk_source=webdriver.io)
- ["BDD in Action, Second Edition"](https://www.manning.com/books/bdd-in-action-second-edition)
```