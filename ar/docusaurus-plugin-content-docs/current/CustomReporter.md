---
id: customreporter
title: مُبلِّغ مخصص
description: "أنشئ مُبلِّغًا مخصصًا لمشغّل اختبارات WDIO يعتمد على @wdio/reporter، وتعامل مع أحداث المشغّل، ثم انشره على NPM."
---

يمكنك كتابة مُبلِّغ مخصص لمشغّل اختبارات WDIO يناسب احتياجاتك. والأمر سهل!

كل ما عليك هو إنشاء وحدة node ترث من الحزمة `@wdio/reporter`، حتى تتمكن من استقبال الرسائل من الاختبار.

يجب أن يبدو الإعداد الأساسي كما يلي:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    constructor(options) {
        /*
         * اجعل المُبلِّغ يكتب إلى مجرى الإخراج افتراضيًا
         */
        options = Object.assign(options, { stdout: true })
        super(options)
    }

    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

لاستخدام هذا المُبلِّغ، كل ما عليك هو إسناده إلى الخاصية `reporter` في ملف الإعدادات.


يجب أن يبدو ملف `wdio.conf.js` الخاص بك كما يلي:

```js
import CustomReporter from './reporter/my.custom.reporter'

export const config = {
    // ...
    reporters: [
        /**
         * استخدم صنف المُبلِّغ المستورد
         */
        [CustomReporter, {
            someOption: 'foobar'
        }],
        /**
         * استخدم المسار المطلق إلى المُبلِّغ
         */
        ['/path/to/reporter.js', {
            someOption: 'foobar'
        }]
    ],
    // ...
}
```

يمكنك أيضًا نشر المُبلِّغ على NPM ليتمكن الجميع من استخدامه. سمِّ الحزمة على غرار المُبلِّغات الأخرى `wdio-<reportername>-reporter`، وأضف إليها كلمات مفتاحية مثل `wdio` أو `wdio-reporter`.

## معالج الأحداث {#event-handler}

يمكنك تسجيل معالج أحداث لعدة أحداث تُطلَق أثناء الاختبار. ستستقبل جميع المعالجات التالية حمولات (payloads) تحتوي على معلومات مفيدة حول الحالة الحالية والتقدم.

تعتمد بنية كائنات الحمولة هذه على الحدث، وهي موحّدة عبر أُطر العمل (Mocha وJasmine وCucumber وVitest). بمجرد أن تنفّذ مُبلِّغًا مخصصًا، يجب أن يعمل مع جميع أُطر العمل.

تحتوي القائمة التالية على جميع التوابع الممكنة التي يمكنك إضافتها إلى صنف المُبلِّغ الخاص بك:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onRunnerStart() {}
    onBeforeCommand() {}
    onAfterCommand() {}
    onSuiteStart() {}
    onHookStart() {}
    onHookEnd() {}
    onTestStart() {}
    onTestPass() {}
    onTestFail() {}
    onTestRetry() {}
    onTestSkip() {}
    onTestPending() {}
    onTestEnd() {}
    onContextEnd() {} // تجريبي، راجع "المُبلِّغات والاختبارات المتوازية"
    onSuiteRetry() {}
    onUnitStart() {} // تجريبي، راجع واجهة الوحدات البرمجية
    onUnitRetry() {} // تجريبي، راجع واجهة الوحدات البرمجية
    onUnitEnd() {} // تجريبي، راجع واجهة الوحدات البرمجية
    onSuiteEnd() {}
    onRunnerEnd() {}
}
```

أسماء التوابع واضحة بذاتها إلى حد كبير.

بعد `onTestPass` أو `onTestFail` أو `onTestSkip` أو `onTestPending`، يستدعي كل إطار عمل `onTestEnd` للاختبار نفسه: وكذلك Cucumber، لكل خطوة (أو لكل سيناريو مع `scenarioLevelReporter`). عند إعادة محاولة اختبار، تنتهي محاولته الفاشلة بـ `onTestRetry` ولا تحصل على `onTestEnd`. مع Cucumber على مستوى الخطوات، يُعاد تشغيل السيناريو: تحصل الخطوة التي تفشل على `onTestRetry` بدلًا من `onTestFail`، وتنتهي كل خطوة من المحاولة الفاشلة بـ `onTestEnd` كالمعتاد، ويبدأ `onSuiteRetry` المحاولة التالية ويزيل خطوات المحاولة الفاشلة من `this.counts` (يحتفظ `this.counts.hooks` بخطافات كل المحاولات، كما في إعادة المحاولة في Mocha). يرى `onSuiteRetry` القيمة الجديدة لـ `suite.retries` واختبارات المحاولة الفاشلة وخطافاتها؛ ويمسحها الصنف الأساسي بعده. أنهِ عملك الخاص باختبار ما في `onTestEnd`، لا في توابع النتائج. يعمل `BeforeAll` أو `AfterAll` في Cucumber مرة واحدة، خارج أي سيناريو: يأتي على شكل `onHookStart` عند بدئه و`onHookEnd` عند انتهائه (مع `error` عند فشله)، ضمن مجموعة الميزة (feature)، مع `hookKind` بقيمة `beforeAll` / `afterAll` و`hookSuiteUid` مضبوطًا على uid الميزة. ويأتي الخطاف الناجح أيضًا، بحيث تنتمي إليه الأوامر والسجلات الخاصة بجسمه. أما خطافات `beforeFeature` / `afterFeature` الخاصة بـ WebdriverIO فلا ترسل أي حدث خطاف.

لطباعة شيء ما عند حدث معيّن، استخدم التابع `this.write(...)`، الذي يوفّره الصنف الأب `WDIOReporter`. فهو إما يبثّ المحتوى إلى `stdout`، أو إلى ملف سجل (حسب خيارات المُبلِّغ).

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

لاحظ أنه لا يمكنك تأجيل تنفيذ الاختبار بأي شكل من الأشكال.

يجب أن تنفّذ جميع معالجات الأحداث إجراءات متزامنة (وإلا ستواجه حالات تسابق).

احرص على الاطلاع على [قسم الأمثلة](https://github.com/webdriverio/webdriverio/tree/main/examples/wdio) حيث يمكنك العثور على مثال لمُبلِّغ مخصص يطبع اسم الحدث لكل حدث.

إذا نفّذت مُبلِّغًا مخصصًا قد يكون مفيدًا للمجتمع، فلا تتردد في تقديم Pull Request حتى نتمكن من إتاحة المُبلِّغ للعامة!

أيضًا، إذا شغّلت مشغّل اختبارات WDIO عبر واجهة `Launcher`، فلا يمكنك تطبيق مُبلِّغ مخصص كدالة على النحو التالي:

```js
import Launcher from '@wdio/cli'

import CustomReporter from './reporter/my.custom.reporter'

const launcher = new Launcher('/path/to/config.file.js', {
    // هذا لن يعمل، لأن CustomReporter غير قابل للتسلسل
    reporters: ['dot', CustomReporter]
})
```

## المُبلِّغات والاختبارات المتوازية {#reporters-and-parallel-tests}

مع [الاختبارات المتوازية في ملف مواصفات](./ParallelTests.md)، تتداخل اختبارات ملف المواصفات الواحد: قد يأتي `onTestStart` لاختبار ما قبل `onTestEnd` لاختبار آخر، وتتشابك أوامر الاختبارات المختلفة. يتولى `WDIOReporter` معالجة ذلك نيابةً عنك. في الوضع المتوازي، تحمل أحداث إطار العمل حقلين إضافيين:

- `parentUid` في `suite:start` و`hook:start` و`test:start`: هو uid المجموعة المالكة (`null` للمجموعة ذات المستوى الأعلى). يضيف المُبلِّغ المجموعة أو الخطاف أو الاختبار إلى تلك المجموعة، لا إلى المجموعة التي بدأت أخيرًا.
- `contextId` في أحداث الاختبارات والأوامر: هو سياق التصفح الخاص بالاختبار. يضيف المُبلِّغ مخرجات الأوامر إلى الاختبار الذي عمل في ذلك السياق. مع Vitest، تمتلك جميع اختبارات ملف المواصفات الذي يحتوي على اختبار متزامن (`test.concurrent`، `describe.concurrent`) قيمة `contextId`: وهي معرّف اختبار Vitest، وليست سياق تصفح.

تحتفظ إحصائيات الاختبارات والخطافات والمجموعات بهذه الحقول عندما يحملها الحدث: في `onTestEnd(test)`، تكون `test.contextId` هي سياق التصفح الخاص بالاختبار و`test.parentUid` هي uid مجموعته. من دون الوضع المتوازي، لا تحتوي الإحصائيات على هذه الخصائص.

وبالتالي تكون أشجار `suites` و`tests` و`hooks` الخاصة بالمُبلِّغ صحيحة. إذا كان مُبلِّغك يحتفظ بحالته الخاصة، فاجعل مفتاحها هو `uid` الاختبار أو المجموعة بدلًا من تتبّع اختبار حالي واحد.

المخرجات التي تأتي دون حدث، مثل مخرجات وحدة التحكم أو حدث `process.emit` مخصص، لا تحتوي على `uid`. استدعِ `this.getContextTest()` للحصول على الاختبار الذي كتب سياقُ التصفح الخاص به تلك المخرجات. في الوضع المتوازي، يُرجع الاختبار الذي بدأ أخيرًا في ذلك السياق، حتى بعد `test:end` الخاص به، عندما تعمل خطافات `afterEach` و`after` الخاصة به، ويُرجع `undefined` عندما لا يكون أي اختبار قد بدأ في ذلك السياق أو بعد `context:end` الخاص به؛ ومن دون الوضع المتوازي يُرجع الاختبار الذي بدأ أخيرًا. تعمل خطافات `before()` الخاصة باختبار متوازٍ قبل `test:start` الخاص به، لذلك لا يملك أي اختبار السياق بعد؛ يُرجع `this.getContextId()` معرّف السياق الخام، الذي يبقى كما هو طوال الاختبار.

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestStart(test) {
        this.write(`start ${test.uid} ${test.title}\n`)
    }
    onTestEnd(test) {
        this.write(`end   ${test.uid} ${test.state}\n`)
    }
}
```

تحتسب بعض أُطر العمل خطأ الخطاف الفاشل مرة واحدة، على أنه فشل لاختبار. يفعل Vitest ذلك مع `beforeEach` و`afterEach`: يفشل الاختبار بخطأ الخطاف. يمتلك مثل هذا الخطاف `hook.failedTestUid`، وهو uid ذلك الاختبار، ويحمل الاختبار الخطأ أيضًا (في `test.errors`، بجانب خطئه الخاص، عندما يفشل جسم الاختبار أيضًا). اعرض الخطاف على أنه فاشل، لكن لا تحتسبه فشلًا إضافيًا. تمتلك خطافات المحاولة التي يعيد Vitest تشغيلها (`retry`) أيضًا `hook.retried === true`؛ ويكون خطأ تلك المحاولة في `test:retry` الخاص بها (`onTestRetry`)، وتمتلك إحصائيات اختبارها `test.retried === true` (مع كل أُطر العمل). لاحتساب حالات الفشل، استخدم الدالة المساعدة `hookCountsAsFailure(hook)` من `@wdio/reporter` وتخطَّ الاختبارات التي تحمل `test.retried`، حتى يتبع مُبلِّغك القاعدة نفسها التي تتبعها مُبلِّغات WebdriverIO:

```js
import WDIOReporter, { hookCountsAsFailure } from '@wdio/reporter'

export default class CountingReporter extends WDIOReporter {
    failures = 0
    onHookEnd(hook) {
        if (hookCountsAsFailure(hook)) {
            this.failures++
        }
    }
    onTestFail(test) {
        this.failures++
    }
    onTestRetry() {
        // المحاولة المُعادة لا تُحتسب: يأتي test:retry الخاص بها بدلًا من test:fail
    }
}
```

تُعد `failedTestUid` و`retried` و`hookCountsAsFailure` تجريبية.

تعمل خطافات `afterEach` و`after` الخاصة باختبار متوازٍ بعد `test:end` الخاص به. لمعرفة متى ينتهي سياق ما، استخدم `onContextEnd(payload)`. يُستدعى بعد آخر خطاف للاختبار (مع Cucumber: بعد خطافات `After` لآخر محاولة من السيناريو)، ولا يرسل السياق أي أحداث أخرى بعده. تحتوي الحمولة على `cid` و`specs` و`uid` (آخر اختبار في السياق؛ وبالنسبة لسيناريو Cucumber بلا خطوات، السيناريو نفسه) و`contextId`. أغلق أو اكتب هناك ما يحتفظ به مُبلِّغك لذلك السياق.

:::warning تجريبي

يُعد `context:end` و`onContextEnd` تجريبيين: فلا يرسلهما حاليًا سوى `parallelMode` في Mocha وCucumber والاختبارات المتزامنة في Vitest، وقد يتغيّر الاسم والحمولة.

:::

### الوحدات {#units}

الوحدة هي اختبار أو سيناريو واحد مع جميع محاولاته. في الوضع المتوازي، الوحدة هي سياق تصفح واحد، من أول حدث له حتى `context:end`. في التشغيل التسلسلي، الوحدة هي اختبار، أو سيناريو Cucumber (على مستوى الخطوات، مجموعة السيناريو). الوحدة هي المفتاح الذي يجب استخدامه لحالة المُبلِّغ الخاصة بكل اختبار، في كلا الوضعين.

يحتوي `ReporterUnit` على هذه الحقول:

| الحقل | الوصف |
|-------|-------------|
| `contextId` | سياق التصفح الخاص بوحدة متوازية. `undefined` في التشغيل التسلسلي. |
| `stats` | السيناريو (في Cucumber على مستوى الخطوات) أو الاختبار. `undefined` قبل بدئه، على سبيل المثال في خطاف `before all` في `parallelMode` الخاص بـ Mocha (تُفتح وحدته عند `hook:start`). |
| `test` | الاختبار أو الخطوة التي بدأت أخيرًا في الوحدة. |
| `attempt` | `0` للمحاولة الأولى. تتغيّر عند بدء المحاولة التالية: عند `test:start` التالي، أو عند `suite:retry` لسيناريو Cucumber على مستوى الخطوات. |
| `ended` | `true` بدءًا من `onUnitEnd`. |

يستدعي المُبلِّغ هذه التوابع. وفيها، تستخدم `getContextUnit()` و`unitState()` و`attemptState()` وحدة الحدث:

- `onUnitStart(unit)`: عند أول حدث لسياق متوازٍ (يبدأ `test:start` أو `test:pending` أو `suite:start` لسيناريو في سياق قد انتهى وحدةً جديدة)، أو عند اختبار أو سيناريو تسلسلي.
- `onUnitRetry(unit)`: فشلت محاولة وستعمل مرة أخرى (`test:retry`، `suite:retry`). يأتي قبل أن يمسح الصنف الأساسي إحصائيات المحاولة.
- `onUnitEnd(unit)`: عند `context:end`. في التشغيل التسلسلي، بعد خطافات `afterEach` الخاصة بالاختبار (عند حدث الخطاف أو الاختبار أو المجموعة التالي)، أو عند `suite:end` الخاص بالسيناريو. ينتهي الاختبار الذي ليس له `test:end` عندما تبدأ الوحدة التالية أو عند نهاية مجموعته. وإلا تنتهي الوحدة عند `runner:end`. يأتي `onUnitEnd` بعد `onContextEnd` وبعد `onSuiteEnd` الخاص بالسيناريو، لذا لا تزال هذه التوابع ترى الوحدة المفتوحة. وعند أي حدث آخر يُنهي الوحدة (الخطاف أو الاختبار أو المجموعة التالية، `runner:end`)، يأتي قبل تابع `on*` الخاص بذلك الحدث.

استخدم هذه التوابع للعثور على الوحدة والاحتفاظ بحالة لها:

- `this.getContextUnit(contextId?)`: وحدة المستدعي. في تابع `on*`، هذه هي وحدة الحدث. وإلا فهي وحدة السياق المتوازي للمستدعي، أو الوحدة التسلسلية. مع `contextId`، هي آخر وحدة لذلك السياق. تبقى الوحدات وحالتها طوال عمر المُبلِّغ، حتى بعد `runner:end`. يُرجع `undefined` لأحداث المشغّل، وأحداث المجموعات (باستثناء سيناريو Cucumber)، وخطاف `beforeAll` / `afterAll` الذي يمتلك `hookKind` وليس له سياق، وللشيفرة الواقعة خارج كل سياق بعد أول سياق متوازٍ.
- `this.unitOf(stats)`: وحدة إحصائيات مجموعة أو خطاف أو اختبار.
- `this.unitState(key, init, target?)`: حالة مُبلِّغك الخاصة بالوحدة. تعمل `init(unit)` عند أول استدعاء، وتعود القيمة نفسها بعد ذلك. يُرجع `undefined` عندما لا توجد وحدة. `target` هو معرّف سياق أو وحدة.
- `this.attemptState(key, init, target?)`: مثل `unitState`، لكنها جديدة لكل محاولة من محاولات الوحدة.

في تابع `on*` غير متزامن، لا تُعرف وحدة الحدث إلا قبل أول `await`. احتفظ بها (`const unit = this.unitOf(test)`) ومرّرها إلى `unitState()` / `attemptState()` بعد `await`:

```ts
async onTestEnd(test: TestStats) {
    const unit = this.unitOf(test)
    await this.upload(test)
    this.unitState('uploads', () => [] as string[], unit)?.push(test.title)
}
```

يحتفظ هذا المُبلِّغ بأسطر كل اختبار في `unitState` ويطبعها عند `onUnitEnd`، حتى عندما تعمل الاختبارات في الوقت نفسه:

```ts
import WDIOReporter, { type ReporterUnit, type TestStats } from '@wdio/reporter'

export default class PerTestReporter extends WDIOReporter {
    #lines = (unit: ReporterUnit) => this.unitState('lines', () => [] as string[], unit)!

    onTestEnd(test: TestStats) {
        const unit = this.unitOf(test)
        if (unit) {
            this.#lines(unit).push(`${test.state} ${test.title}`)
        }
    }

    onUnitEnd(unit: ReporterUnit) {
        const lines = this.#lines(unit)
        this.write(`${unit.stats?.title} (attempt ${unit.attempt})\n  ${lines.join('\n  ')}\n`)
    }
}
```

### أدوات مساعدة للشجرة {#tree-helpers}

يحتفظ المُبلِّغ بالمجموعة الخاصة بكل كائن إحصائيات. استخدم هذه التوابع لقراءة الشجرة دون الحاجة إلى تتبّع خاص بك:

- `this.parentOf(stats)`: المجموعة التي تحتوي على إحصائيات المجموعة أو الخطاف أو الاختبار. `undefined` لكائن إحصائيات يقع تحت المجموعة الجذرية.
- `this.pathOf(stats)`: المجموعات الواقعة فوق الإحصائيات، بدءًا من الأبعد، دون المجموعة الجذرية.
- `this.depthOf(stats)`: عدد هذه المجموعات.

### مالك السجل والأمر {#owner-of-a-log-and-a-command}

بالنسبة لسجل ليس له حدث، لا يُرجع `getContextTest()` مالكه دائمًا. في الخطاف، قد يُرجع `undefined` أو الاختبار الذي بدأ أخيرًا. استدعِ `this.getContextOwner()` للحصول على الإحصائيات التي تملك مخرجات المستدعي: اختبار سياقه المتوازي، وإلا الخطاف المفتوح لذلك السياق (قبل اختباره، وبعد `suite:retry` حتى تبدأ المحاولة التالية خطوةً)، وإلا خطاف `beforeAll` / `afterAll` المفتوح الذي يمتلك `hookKind` وليس له سياق، وإلا في سيناريو Cucumber تسلسلي قبل أول خطوة له، الخطاف المفتوح (مع `hookKind`) لذلك السيناريو. إذا لم يكن هناك سياق في تشغيل متوازٍ ولم يكن أي اختبار متوازٍ قيد التشغيل، فإن المالك هو آخر اختبار في الوحدة التي فُتحت أخيرًا، وليس الاختبار الذي بدأ أخيرًا. في جميع الحالات الأخرى، يكون مطابقًا لـ `getContextTest()`. لا يتغيّر سلوك `getContextTest()` و`getContextId()`.

### الخطافات {#hooks}

يمكن لأُطر العمل إرسال هذه الحقول مع الخطاف. يحتفظ إطار العمل الذي لا يرسل `hookKind` بقواعد الملكية القديمة للمُبلِّغ، التي تستخدم عنوان الخطاف. إذا كتبت محوّلًا (adapter) لإطار عمل، فأرسل `hookKind` للحصول على القواعد الجديدة.

- `hook.hookKind`: `'beforeAll'` أو `'beforeEach'` أو `'afterEach'` أو `'afterAll'` أو `'beforeStep'` أو `'afterStep'`.
- `hook.hookSuiteUid`: uid المجموعة التي تُعرّف خطاف `beforeAll` / `afterAll`.
- `this.hookOwner(hook)`: مالك الخطاف (`ReporterUnit | SuiteStats | undefined`). وهو وحدته، أو `undefined` عندما لا تكون للخطاف وحدة. بالنسبة لخطاف `beforeAll` / `afterAll` الذي يمتلك `hookKind` وليس له سياق، يكون المالك هو المجموعة (`hookSuiteUid`، وإلا `parentOf(hook)`). وعندما يكون ذلك الخطاف خطافًا للمجموعة الجذرية (على سبيل المثال `before` جذري في Mocha)، يكون أيضًا `undefined`.
- `isContextlessAllHook(hook)` (مُصدَّر من `@wdio/reporter`): `true` لخطاف `beforeAll` / `afterAll` يمتلك `hookKind` وليس له سياق. ينتمي مثل هذا الخطاف إلى مجموعته، لا إلى وحدة.
- `this.isFeatureHook(hook)`: `true` لخطاف ميزة Cucumber (`BeforeAll` / `AfterAll`): مجموعة الخطاف هي `feature`.
- `hook.output`: أوامر خطاف `beforeAll` / `afterAll` الذي يمتلك `hookKind` وليس له سياق، وأوامر خطاف سياق متوازٍ يعمل قبل اختباره، وأوامر خطاف يمتلك `hookKind` في سيناريو Cucumber تسلسلي قبل أول خطوة له (`Before`). توجد المصفوفة بعد أول أمر.
- `suite.isRoot`: `true` فقط للمجموعة الجذرية للمُبلِّغ (`this.currentSuites[0]`). تحتوي على الاختبارات والخطافات التي لا تنتمي إلى أي مجموعة، على سبيل المثال `it()` أو `before()` في Mocha دون `describe()`. لا تحصل على `suite:start`. استخدم هذا الحقل، لا العنوان `(root)`، للعثور عليها.
- `test.file`: مسار ملف المواصفات الخاص بالاختبار (ملف الميزة في Cucumber)، عندما يرسله إطار العمل (وهو ما تفعله Mocha وJasmine وCucumber وVitest). مع ملفات المواصفات المجمّعة، يكون لكل اختبار Mocha خارج كل `describe()` ملف مواصفات خاص به. لا يكون لاختبار Jasmine خارج كل `describe()` أي ملف.
- `hookStats.state`: يضبط المُبلِّغ الأساسي القيمة `'failed'` عند فشل الخطاف، أو `'skipped'` عندما يتخطى إطار العمل الخطاف (`this.skip()` في Mocha، ونتيجة الخطاف `SKIPPED` في Cucumber). يحتفظ الخطاف الناجح بالقيمة `undefined`. يمكن للمُبلِّغ ضبط `'passed'` على إحصائياته الخاصة (وهو ما يفعله `AllureReporter`). لكل مُبلِّغ `HookStats` خاص به.

### اسم المتصفح {#browser-name}

`runner.capabilities` هي إمكانيات الجلسة (في تشغيل متعدد الأجهزة البعيدة multi-remote، هي خريطة من أسماء النُسخ إلى إمكانياتها). لعرض المتصفح الذي عمل، استخدم `getBrowserNames(runner.capabilities, runner.isMultiRemote)` (مُصدَّر من `@wdio/reporter`). يُرجع اسمًا واحدًا لكل جلسة، بترتيب نُسخ multi-remote: نتيجة `getBrowserName(caps)` (المتصفح، وإلا تطبيق Appium)، وإلا اسم جهاز Appium. الجلسة التي لا تحتوي على أي من هذه ليس لها إدخال. إذا كان لمُبلِّغك خيار لاسم المتصفح، فاعرض ذلك الخيار عندما يضبطه المستخدم، وإلا فاعرض هذه الأسماء. لوضع الإمكانيات في اسم ملف أو اسم حزمة، استخدم `sanitizeCaps(caps)`: فهو يُرجع سلسلة إمكانيات واحدة. للحصول على إمكانيات كل جلسة مع اسم نسخة multi-remote الخاصة بها، استخدم `getSessions(runner.capabilities, runner.isMultiRemote)`: فهو يُرجع `{ name?, capabilities }[]` (لا يُضبط `name` إلا في تشغيل multi-remote)، ويفكّ تغليف `alwaysMatch`، ويحتفظ بنسخة multi-remote التي ليست لها إمكانيات باسمها وإمكانيات فارغة. لعرض جلسة جوّال مع جهازها ومنصتها، استخدم `getSessionNames(runner.capabilities, runner.isMultiRemote)`: فهو يضيف ` on <device> (<platform> <version>)` إلى الاسم، على سبيل المثال `MyApp.app on iPhone 17 (iOS 18.2)`، ويترك متصفح سطح المكتب كما هو.

`runner.specFileAttempt` هي محاولة ملف المواصفات مع `specFileRetries`: `0` للمحاولة الأولى. يجب على المُبلِّغ الذي يستمع إلى `process` استخدام التابع المحمي `this.onProcess(event, handler)`: إذ يمكن لعملية واحدة إنشاء مُبلِّغ لكل مهمة، على سبيل المثال مع Vitest، ويزول المستمع عندما ينتهي مشغّل المُبلِّغ. يُصدّر `@wdio/reporter` أيضًا `knownFramework(name)` (إطار عمل إعدادات المشغّل)، و`specFilePath(file)` (مسار ملف المواصفات، دون `file://`) و`relativeSpecFile(file)` (مساره انطلاقًا من مجلد العمل).

:::warning تجريبي

تُعد واجهة الوحدات و`getBrowserNames` و`getSessionNames` و`getSessions` و`sanitizeCaps` و`specFileAttempt` و`onProcess` و`knownFramework` و`specFilePath` و`relativeSpecFile` تجريبية: `ReporterUnit` و`onUnitStart` و`onUnitRetry` و`onUnitEnd` و`getContextUnit` و`unitOf` و`unitState` و`attemptState` و`parentOf` و`pathOf` و`depthOf` و`getContextOwner` و`hookOwner` و`isContextlessAllHook` و`isFeatureHook` و`HookKind` و`hookKind` و`hookSuiteUid` و`hook.output` و`suite.isRoot` و`test.file` و`SuiteStats.clearAttempt()` والحالة `'skipped'` للخطاف. قد تتغيّر الأسماء والنتائج.

:::

## الانتظار حتى `isSynchronised` {#wait-until-issynchronised}

إذا كان على مُبلِّغك تنفيذ عمليات غير متزامنة للإبلاغ عن البيانات (مثل رفع ملفات السجل أو أصول أخرى)، يمكنك إعادة تعريف التابع `isSynchronised` في مُبلِّغك المخصص لجعل مشغّل WebdriverIO ينتظر حتى تنتهي من حساب كل شيء. يمكن رؤية مثال على ذلك في [`@wdio/sumologic-reporter`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sumologic-reporter/src/index.ts):

```js
export default class SumoLogicReporter extends WDIOReporter {
    constructor (options) {
        // ...
        this.unsynced = []
        this.interval = setInterval(::this.sync, this.options.syncInterval)
        // ...
    }

    /**
     * إعادة تعريف التابع isSynchronised
     */
    get isSynchronised () {
        return this.unsynced.length === 0
    }

    /**
     * مزامنة ملفات السجل
     */
    sync () {
        // ...
        request({
            method: 'POST',
            uri: this.options.sourceAddress,
            body: logLines
        }, (err, resp) => {
            // ...
            /**
             * إزالة السجلات المنقولة من حاوية السجلات
             */
            this.unsynced.splice(0, MAX_LINES)
            // ...
        }
    }
}
```

بهذه الطريقة سينتظر المشغّل حتى يتم رفع جميع معلومات السجل.

## نشر المُبلِّغ على NPM {#publish-reporter-on-npm}

لتسهيل استخدام المُبلِّغ واكتشافه من قِبل مجتمع WebdriverIO، يُرجى اتباع هذه التوصيات:

* يجب أن تستخدم الخدمات اصطلاح التسمية التالي: `wdio-*-reporter`
* استخدم كلمات NPM المفتاحية: `wdio-plugin`، `wdio-reporter`
* يجب أن يقوم المُدخل `main` بـ `export` لنسخة من المُبلِّغ
* مثال على مُبلِّغ: [`@wdio/dot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-dot-reporter)

يتيح اتباع نمط التسمية الموصى به إضافة الخدمات بالاسم:

```js
// إضافة wdio-custom-reporter
export const config = {
    // ...
    reporter: ['custom'],
    // ...
}
```

### إضافة الخدمة المنشورة إلى WDIO CLI والتوثيق {#add-published-service-to-wdio-cli-and-docs}

نحن نقدّر حقًا كل إضافة جديدة يمكن أن تساعد الآخرين على تشغيل اختبارات أفضل! إذا أنشأت إضافة كهذه، فيُرجى التفكير في إضافتها إلى واجهة سطر الأوامر (CLI) والتوثيق لدينا لتسهيل العثور عليها.

يُرجى تقديم pull request يتضمن التغييرات التالية:

- أضف خدمتك إلى قائمة [المُبلِّغات المدعومة](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L74-L91)) في وحدة CLI
- حسّن [قائمة المُبلِّغات](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/reporters.json) لإضافة توثيقك إلى صفحة Webdriver.io الرسمية