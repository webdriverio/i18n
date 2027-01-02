---
id: customreporter
title: گزارشگر سفارشی
description: "ساخت یک گزارشگر سفارشی برای WDIO testrunner بر پایه‌ی @wdio/reporter، مدیریت رویدادهای runner و انتشار آن در NPM."
---

می‌توانید گزارشگر سفارشی خودتان را برای WDIO test runner بنویسید که متناسب با نیازهای شما باشد. و این کار آسان است!

تنها کاری که باید انجام دهید ایجاد یک ماژول node است که از پکیج `@wdio/reporter` ارث‌بری کند تا بتواند پیام‌ها را از تست دریافت کند.

تنظیمات پایه باید به این شکل باشد:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    constructor(options) {
        /*
         * گزارشگر را به‌طور پیش‌فرض وادار به نوشتن در جریان خروجی می‌کند
         */
        options = Object.assign(options, { stdout: true })
        super(options)
    }

    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

برای استفاده از این گزارشگر، تنها کاری که باید انجام دهید این است که آن را به ویژگی `reporter` در پیکربندی خود اختصاص دهید.


فایل `wdio.conf.js` شما باید به این شکل باشد:

```js
import CustomReporter from './reporter/my.custom.reporter'

export const config = {
    // ...
    reporters: [
        /**
         * استفاده از کلاس گزارشگر import شده
         */
        [CustomReporter, {
            someOption: 'foobar'
        }],
        /**
         * استفاده از مسیر مطلق گزارشگر
         */
        ['/path/to/reporter.js', {
            someOption: 'foobar'
        }]
    ],
    // ...
}
```

همچنین می‌توانید گزارشگر را در NPM منتشر کنید تا همه بتوانند از آن استفاده کنند. پکیج را مانند سایر گزارشگرها به صورت `wdio-<reportername>-reporter` نام‌گذاری کنید و آن را با کلیدواژه‌هایی مانند `wdio` یا `wdio-reporter` برچسب‌گذاری کنید.

## مدیریت‌کننده‌ی رویداد {#event-handler}

می‌توانید برای چندین رویداد که در طول تست فعال می‌شوند یک مدیریت‌کننده‌ی رویداد ثبت کنید. همه‌ی مدیریت‌کننده‌های زیر payloadهایی با اطلاعات مفید درباره‌ی وضعیت و پیشرفت فعلی دریافت می‌کنند.

ساختار این اشیای payload به رویداد بستگی دارد و در همه‌ی فریم‌ورک‌ها (Mocha، Jasmine، Cucumber و Vitest) یکسان است. وقتی یک گزارشگر سفارشی پیاده‌سازی کنید، باید برای همه‌ی فریم‌ورک‌ها کار کند.

فهرست زیر شامل همه‌ی متدهای ممکنی است که می‌توانید به کلاس گزارشگر خود اضافه کنید:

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
    onContextEnd() {} // آزمایشی، بخش «گزارشگرها و تست‌های موازی» را ببینید
    onSuiteRetry() {}
    onUnitStart() {} // آزمایشی، unit API را ببینید
    onUnitRetry() {} // آزمایشی، unit API را ببینید
    onUnitEnd() {} // آزمایشی، unit API را ببینید
    onSuiteEnd() {}
    onRunnerEnd() {}
}
```

نام متدها کاملاً گویا هستند.

پس از `onTestPass`، `onTestFail`، `onTestSkip` یا `onTestPending`، هر فریم‌ورکی `onTestEnd` را برای همان تست فراخوانی می‌کند: Cucumber نیز برای هر step (یا هر scenario با `scenarioLevelReporter`). وقتی یک تست دوباره اجرا (retry) می‌شود، تلاش ناموفق آن با `onTestRetry` پایان می‌یابد و `onTestEnd` دریافت نمی‌کند. در Cucumber در سطح step، خود scenario دوباره اجرا می‌شود: stepی که شکست می‌خورد به جای `onTestFail`، `onTestRetry` دریافت می‌کند، هر step از تلاش ناموفق طبق معمول با `onTestEnd` پایان می‌یابد، و `onSuiteRetry` تلاش بعدی را آغاز می‌کند و stepهای تلاش ناموفق را از `this.counts` حذف می‌کند (`this.counts.hooks` هوک‌های همه‌ی تلاش‌ها را نگه می‌دارد، مانند retry در Mocha). `onSuiteRetry` مقدار جدید `suite.retries` و تست‌ها و هوک‌های تلاش ناموفق را می‌بیند؛ کلاس پایه پس از آن، آن‌ها را پاک می‌کند. کار خود برای یک تست را در `onTestEnd` به پایان برسانید، نه در متدهای نتیجه. یک `BeforeAll` یا `AfterAll` در Cucumber یک بار و خارج از هر scenario اجرا می‌شود: هنگام شروع به صورت `onHookStart` و هنگام پایان به صورت `onHookEnd` (در صورت شکست همراه با `error`) می‌آید، زیر suite مربوط به feature، با `hookKind` برابر `beforeAll` / `afterAll` و `hookSuiteUid` برابر uid مربوط به feature. هوک موفق نیز می‌آید، بنابراین دستورها و لاگ‌های بدنه‌ی آن به آن تعلق دارند. هوک‌های خود WebdriverIO یعنی `beforeFeature` / `afterFeature` هیچ رویداد هوکی ارسال نمی‌کنند.

برای چاپ چیزی در یک رویداد مشخص، از متد `this.write(...)` استفاده کنید که توسط کلاس والد `WDIOReporter` فراهم شده است. این متد محتوا را یا به `stdout` یا به یک فایل لاگ می‌فرستد (بسته به گزینه‌های گزارشگر).

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

توجه داشته باشید که به هیچ وجه نمی‌توانید اجرای تست را به تعویق بیندازید.

همه‌ی مدیریت‌کننده‌های رویداد باید روال‌های همگام (synchronous) اجرا کنند (در غیر این صورت با شرایط رقابتی (race condition) مواجه خواهید شد).

حتماً [بخش مثال‌ها](https://github.com/webdriverio/webdriverio/tree/main/examples/wdio) را بررسی کنید؛ در آنجا می‌توانید نمونه‌ای از یک گزارشگر سفارشی بیابید که نام هر رویداد را چاپ می‌کند.

اگر گزارشگر سفارشی‌ای پیاده‌سازی کرده‌اید که می‌تواند برای جامعه مفید باشد، در ارسال یک Pull Request تردید نکنید تا بتوانیم گزارشگر را در دسترس عموم قرار دهیم!

همچنین، اگر WDIO testrunner را از طریق رابط `Launcher` اجرا کنید، نمی‌توانید یک گزارشگر سفارشی را به صورت تابع مانند زیر اعمال کنید:

```js
import Launcher from '@wdio/cli'

import CustomReporter from './reporter/my.custom.reporter'

const launcher = new Launcher('/path/to/config.file.js', {
    // این کار نخواهد کرد، زیرا CustomReporter قابل سریال‌سازی نیست
    reporters: ['dot', CustomReporter]
})
```

## گزارشگرها و تست‌های موازی {#reporters-and-parallel-tests}

با [تست‌های موازی در یک فایل spec](./ParallelTests.md)، تست‌های یک فایل spec با هم همپوشانی دارند: `onTestStart` یک تست می‌تواند پیش از `onTestEnd` تست دیگری بیاید، و دستورهای تست‌های مختلف در هم آمیخته می‌شوند. `WDIOReporter` این موضوع را برای شما مدیریت می‌کند. در حالت موازی، رویدادهای فریم‌ورک دو فیلد اضافی دارند:

- `parentUid` در `suite:start`، `hook:start` و `test:start`: uid مربوط به suite مالک (`null` برای یک suite سطح بالا). گزارشگر suite، هوک یا تست را به آن suite اضافه می‌کند، نه به suiteی که آخر از همه شروع شده است.
- `contextId` در رویدادهای تست و دستور: browsing context مربوط به تست. گزارشگر خروجی دستور را به تستی اضافه می‌کند که در آن context اجرا شده است. در Vitest، همه‌ی تست‌های یک فایل spec که یک تست همزمان (`test.concurrent`، `describe.concurrent`) دارد، یک `contextId` دارند: شناسه‌ی تست Vitest، نه یک browsing context.

آمار (stats) تست، هوک و suite این فیلدها را در صورتی که رویداد آن‌ها را داشته باشد نگه می‌دارند: در `onTestEnd(test)`، `test.contextId` همان browsing context تست و `test.parentUid` همان uid مربوط به suite آن است. بدون حالت موازی، آمارها چنین ویژگی‌هایی ندارند.

بنابراین درخت‌های `suites`، `tests` و `hooks` گزارشگر درست هستند. اگر گزارشگر شما وضعیت خودش را نگه می‌دارد، به جای ردیابی یک تست جاری واحد، آن را بر اساس `uid` تست یا suite کلیدگذاری کنید.

خروجی‌ای که بدون رویداد می‌آید، مانند خروجی console یا یک رویداد سفارشی `process.emit`، هیچ `uid`ی ندارد. `this.getContextTest()` را فراخوانی کنید تا تستی را بگیرید که browsing context آن، این خروجی را نوشته است. در حالت موازی، این متد تستی را برمی‌گرداند که آخر از همه در آن context شروع شده است، حتی پس از `test:end` آن، هنگامی که هوک‌های `afterEach` و `after` آن اجرا می‌شوند، و `undefined` را وقتی برمی‌گرداند که هیچ تستی در آن context شروع نشده باشد یا پس از `context:end` آن؛ بدون حالت موازی، تستی را برمی‌گرداند که آخر از همه شروع شده است. هوک‌های `before()` یک تست موازی پیش از `test:start` آن اجرا می‌شوند، بنابراین هنوز هیچ تستی مالک context نیست؛ `this.getContextId()` شناسه‌ی خام context را برمی‌گرداند که برای کل تست ثابت می‌ماند.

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

برخی فریم‌ورک‌ها خطای یک هوک ناموفق را یک بار، به عنوان شکست یک تست، می‌شمارند. Vitest این کار را برای `beforeEach` و `afterEach` انجام می‌دهد: تست با خطای هوک شکست می‌خورد. چنین هوکی `hook.failedTestUid` را دارد که uid آن تست است، و تست نیز آن خطا را دارد (در `test.errors`، در کنار خطای خودش، وقتی بدنه‌ی تست نیز شکست خورده باشد). هوک را به عنوان ناموفق نشان دهید، اما آن را به عنوان یک شکست اضافی نشمارید. هوک‌های تلاشی که Vitest دوباره اجرا می‌کند (`retry`) نیز `hook.retried === true` را دارند؛ خطای آن تلاش روی `test:retry` آن (`onTestRetry`) است، و آمار تست آن `test.retried === true` را دارد (در همه‌ی فریم‌ورک‌ها). برای شمارش شکست‌ها، از تابع کمکی `hookCountsAsFailure(hook)` از `@wdio/reporter` استفاده کنید و تست‌های دارای `test.retried` را نادیده بگیرید، تا گزارشگر شما از همان قاعده‌ی گزارشگرهای WebdriverIO پیروی کند:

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
        // یک تلاش تکرارشده شمرده نمی‌شود: test:retry آن به جای test:fail می‌آید
    }
}
```

`failedTestUid`، `retried` و `hookCountsAsFailure` آزمایشی هستند.

هوک‌های `afterEach` و `after` یک تست موازی پس از `test:end` آن اجرا می‌شوند. برای اینکه بدانید یک context چه زمانی تمام شده است، از `onContextEnd(payload)` استفاده کنید. این متد پس از آخرین هوک تست فراخوانی می‌شود (در Cucumber: پس از هوک‌های `After` آخرین تلاش scenario)، و context پس از آن هیچ رویداد دیگری ارسال نمی‌کند. payload شامل `cid`، `specs`، `uid` (آخرین تست context؛ برای یک scenario در Cucumber بدون هیچ step، خود scenario) و `contextId` است. هر آنچه گزارشگر شما برای آن context نگه می‌دارد را در آنجا ببندید یا بنویسید.

:::warning آزمایشی

`context:end` و `onContextEnd` آزمایشی هستند: در حال حاضر فقط `parallelMode` در Mocha و Cucumber و تست‌های همزمان Vitest آن‌ها را ارسال می‌کنند، و نام و payload ممکن است تغییر کنند.

:::

### واحدها (Units) {#units}

یک واحد (unit) یک تست یا scenario با همه‌ی تلاش‌های آن است. در حالت موازی، یک واحد یک browsing context است، از اولین رویداد آن تا `context:end`. در اجرای ترتیبی، یک واحد یک تست یا یک scenario در Cucumber است (در سطح step، suite مربوط به scenario). واحد، کلیدی است که باید برای وضعیت هر تست در گزارشگر، در هر دو حالت، استفاده شود.

یک `ReporterUnit` این فیلدها را دارد:

| فیلد | توضیحات |
|-------|-------------|
| `contextId` | browsing context یک واحد موازی. در اجرای ترتیبی `undefined` است. |
| `stats` | scenario (در سطح step در Cucumber) یا تست. پیش از شروع آن `undefined` است، برای مثال در یک هوک `before all` در `parallelMode` در Mocha (واحد آن در `hook:start` باز می‌شود). |
| `test` | تست یا stepی که آخر از همه در واحد شروع شده است. |
| `attempt` | برای اولین تلاش `0` است. در شروع تلاش بعدی تغییر می‌کند: در `test:start` بعدی، یا در `suite:retry` برای یک scenario در Cucumber در سطح step. |
| `ended` | از `onUnitEnd` به بعد `true` است. |

گزارشگر این متدها را فراخوانی می‌کند. در آن‌ها، `getContextUnit()`، `unitState()` و `attemptState()` از واحد رویداد استفاده می‌کنند:

- `onUnitStart(unit)`: در اولین رویداد یک context موازی (یک `test:start`، یک `test:pending` یا یک `suite:start` مربوط به scenario در contextی که پایان یافته، یک واحد جدید آغاز می‌کند)، یا در یک تست یا scenario ترتیبی.
- `onUnitRetry(unit)`: یک تلاش شکست خورده و دوباره اجرا می‌شود (`test:retry`، `suite:retry`). این متد پیش از آنکه کلاس پایه آمار تلاش را پاک کند می‌آید.
- `onUnitEnd(unit)`: در `context:end`. در اجرای ترتیبی، پس از هوک‌های `afterEach` تست (در رویداد بعدی هوک، تست یا suite)، یا در `suite:end` مربوط به scenario. تستی که `test:end` ندارد، وقتی واحد بعدی شروع شود یا در پایان suite خود پایان می‌یابد. در غیر این صورت، واحد در `runner:end` پایان می‌یابد. `onUnitEnd` پس از `onContextEnd` و پس از `onSuiteEnd` مربوط به scenario می‌آید، بنابراین این متدها همچنان واحد باز را می‌بینند. در هر رویداد دیگری که واحد را پایان دهد (هوک، تست یا suite بعدی، `runner:end`)، این متد پیش از متد `on*` آن رویداد می‌آید.

از این متدها برای یافتن واحد و نگهداری وضعیت برای آن استفاده کنید:

- `this.getContextUnit(contextId?)`: واحد فراخواننده. در یک متد `on*`، این واحد رویداد است. در غیر این صورت، واحد context موازی فراخواننده، یا واحد ترتیبی است. با `contextId`، آخرین واحد آن context است. واحدها و وضعیت آن‌ها در طول عمر گزارشگر باقی می‌مانند، حتی پس از `runner:end`. این متد برای رویدادهای runner، رویدادهای suite (به جز یک scenario در Cucumber)، یک هوک `beforeAll` / `afterAll` که `hookKind` دارد و context ندارد، و برای کدی خارج از هر context پس از اولین context موازی، `undefined` برمی‌گرداند.
- `this.unitOf(stats)`: واحد آمار یک suite، هوک یا تست.
- `this.unitState(key, init, target?)`: وضعیت گزارشگر شما برای واحد. `init(unit)` در اولین فراخوانی اجرا می‌شود، و پس از آن همان مقدار برگردانده می‌شود. وقتی هیچ واحدی وجود نداشته باشد `undefined` برمی‌گرداند. `target` یک شناسه‌ی context یا یک واحد است.
- `this.attemptState(key, init, target?)`: مانند `unitState`، اما برای هر تلاش واحد جدید است.

در یک متد `on*` ناهمگام (async)، واحد رویداد فقط پیش از اولین `await` مشخص است. آن را نگه دارید (`const unit = this.unitOf(test)`) و پس از `await` به `unitState()` / `attemptState()` بدهید:

```ts
async onTestEnd(test: TestStats) {
    const unit = this.unitOf(test)
    await this.upload(test)
    this.unitState('uploads', () => [] as string[], unit)?.push(test.title)
}
```

این گزارشگر خطوط هر تست را در `unitState` نگه می‌دارد و آن‌ها را در `onUnitEnd` چاپ می‌کند، حتی وقتی تست‌ها به طور همزمان اجرا می‌شوند:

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

### توابع کمکی درخت {#tree-helpers}

گزارشگر suite هر شیء آمار را نگه می‌دارد. از این متدها برای خواندن درخت بدون نیاز به ثبت و نگهداری دستی استفاده کنید:

- `this.parentOf(stats)`: suiteی که آمار suite، هوک یا تست را در بر دارد. برای شیء آماری که زیر root suite قرار دارد `undefined` است.
- `this.pathOf(stats)`: suiteهای بالای آمار، از بیرونی‌ترین به درونی‌ترین، بدون root suite.
- `this.depthOf(stats)`: تعداد این suiteها.

### مالک یک لاگ و یک دستور {#owner-of-a-log-and-a-command}

برای لاگی که رویداد ندارد، `getContextTest()` همیشه مالک آن را برنمی‌گرداند. در یک هوک، ممکن است `undefined` یا تستی را که آخر از همه شروع شده برگرداند. `this.getContextOwner()` را فراخوانی کنید تا آماری را بگیرید که مالک خروجی فراخواننده است: تست context موازی آن، در غیر این صورت هوک باز آن context (پیش از تست آن، و پس از یک `suite:retry` تا زمانی که تلاش بعدی یک step را آغاز کند)، در غیر این صورت هوک باز `beforeAll` / `afterAll` که `hookKind` دارد و context ندارد، در غیر این صورت در یک scenario ترتیبی در Cucumber پیش از اولین step آن، هوک باز (دارای `hookKind`) آن scenario. اگر در یک اجرای موازی هیچ contextی وجود نداشته باشد و هیچ تست موازی‌ای اجرا نشود، مالک آخرین تست واحدی است که آخر از همه باز شده، نه تستی که آخر از همه شروع شده است. در همه‌ی موارد دیگر، همان `getContextTest()` است. رفتار `getContextTest()` و `getContextId()` تغییر نمی‌کند.

### هوک‌ها {#hooks}

فریم‌ورک‌ها می‌توانند این فیلدها را روی یک هوک ارسال کنند. فریم‌ورکی که هیچ `hookKind`ی ارسال نمی‌کند، قواعد قدیمی مالکیت گزارشگر را که از عنوان هوک استفاده می‌کنند حفظ می‌کند. اگر برای یک فریم‌ورک adapter می‌نویسید، `hookKind` را ارسال کنید تا از قواعد جدید بهره‌مند شوید.

- `hook.hookKind`: `'beforeAll'`، `'beforeEach'`، `'afterEach'`، `'afterAll'`، `'beforeStep'` یا `'afterStep'`.
- `hook.hookSuiteUid`: uid مربوط به suiteی که یک هوک `beforeAll` / `afterAll` را تعریف می‌کند.
- `this.hookOwner(hook)`: مالک یک هوک (`ReporterUnit | SuiteStats | undefined`). این واحد آن است، یا وقتی هوک هیچ واحدی ندارد `undefined`. برای یک هوک `beforeAll` / `afterAll` که `hookKind` دارد و context ندارد، مالک suite است (`hookSuiteUid`، در غیر این صورت `parentOf(hook)`). وقتی آن هوک، هوکِ root suite باشد (برای مثال یک `before` ریشه‌ای در Mocha)، باز هم `undefined` است.
- `isContextlessAllHook(hook)` (یک export از `@wdio/reporter`): برای یک هوک `beforeAll` / `afterAll` که `hookKind` دارد و context ندارد `true` است. چنین هوکی به suite خود تعلق دارد، نه به یک واحد.
- `this.isFeatureHook(hook)`: برای هوکی از یک feature در Cucumber (`BeforeAll` / `AfterAll`) `true` است: suite هوک یک `feature` است.
- `hook.output`: دستورهای یک هوک `beforeAll` / `afterAll` که `hookKind` دارد و context ندارد، هوکی از یک context موازی که پیش از تست آن اجرا می‌شود، و هوکی دارای `hookKind` از یک scenario ترتیبی در Cucumber پیش از اولین step آن (یک `Before`). این آرایه پس از اولین دستور وجود دارد.
- `suite.isRoot`: فقط برای root suite گزارشگر (`this.currentSuites[0]`) `true` است. این suite تست‌ها و هوک‌هایی را دارد که در هیچ suiteی نیستند، برای مثال یک `it()` یا `before()` در Mocha بدون `describe()`. این suite هیچ `suite:start`ی دریافت نمی‌کند. برای یافتن آن از این فیلد استفاده کنید، نه از عنوان `(root)`.
- `test.file`: مسیر فایل spec تست (برای Cucumber، فایل feature)، وقتی فریم‌ورک آن را ارسال کند (Mocha، Jasmine، Cucumber و Vitest این کار را انجام می‌دهند). با فایل‌های spec گروه‌بندی‌شده، هر تست Mocha خارج از هر `describe()` فایل spec مخصوص خود را دارد. یک تست Jasmine خارج از هر `describe()` هیچ فایلی ندارد.
- `hookStats.state`: گزارشگر پایه وقتی هوک شکست بخورد `'failed'`، یا وقتی فریم‌ورک هوک را رد کند (`this.skip()` در Mocha، نتیجه‌ی هوک `SKIPPED` در Cucumber) `'skipped'` را تنظیم می‌کند. یک هوک موفق `undefined` را حفظ می‌کند. یک گزارشگر می‌تواند `'passed'` را روی آمار خودش تنظیم کند (`AllureReporter` این کار را انجام می‌دهد). هر گزارشگر `HookStats` مخصوص خودش را دارد.

### نام مرورگر {#browser-name}

`runner.capabilities` قابلیت‌های (capabilities) session است (در یک اجرای multi-remote، نگاشتی از نام نمونه‌ها به قابلیت‌هایشان). برای نمایش مرورگری که اجرا شده، از `getBrowserNames(runner.capabilities, runner.isMultiRemote)` (یک export از `@wdio/reporter`) استفاده کنید. این تابع برای هر session یک نام، به ترتیب نمونه‌های multi-remote، برمی‌گرداند: نتیجه‌ی `getBrowserName(caps)` (مرورگر، در غیر این صورت اپ Appium)، در غیر این صورت نام دستگاه Appium. sessionی که هیچ‌یک از این‌ها را نداشته باشد، هیچ ورودی‌ای ندارد. اگر گزارشگر شما گزینه‌ای برای نام مرورگر دارد، وقتی کاربر آن را تنظیم می‌کند آن گزینه را نشان دهید، در غیر این صورت این نام‌ها را. برای قرار دادن قابلیت‌ها در نام یک فایل یا نام یک پکیج، از `sanitizeCaps(caps)` استفاده کنید: این تابع یک رشته‌ی قابلیت برمی‌گرداند. برای گرفتن قابلیت‌های هر session همراه با نام نمونه‌ی multi-remote آن، از `getSessions(runner.capabilities, runner.isMultiRemote)` استفاده کنید: این تابع `{ name?, capabilities }[]` را برمی‌گرداند (`name` فقط در اجرای multi-remote تنظیم می‌شود)، `alwaysMatch` را باز می‌کند، و نمونه‌ی multi-remote بدون قابلیت را با نام آن و قابلیت‌های خالی نگه می‌دارد. برای نمایش یک session موبایل همراه با دستگاه و پلتفرم آن، از `getSessionNames(runner.capabilities, runner.isMultiRemote)` استفاده کنید: این تابع ` on <device> (<platform> <version>)` را به نام اضافه می‌کند، برای مثال `MyApp.app on iPhone 17 (iOS 18.2)`، و مرورگر دسکتاپ را همان‌طور که هست باقی می‌گذارد.

`runner.specFileAttempt` شماره‌ی تلاش فایل spec با `specFileRetries` است: برای اولین تلاش `0`. گزارشگری که به `process` گوش می‌دهد باید از متد protected یعنی `this.onProcess(event, handler)` استفاده کند: یک process می‌تواند برای هر job یک گزارشگر ایجاد کند، برای مثال با Vitest، و listener وقتی runner گزارشگر پایان می‌یابد حذف می‌شود. `@wdio/reporter` همچنین `knownFramework(name)` (فریم‌ورک یک پیکربندی runner)، `specFilePath(file)` (مسیر یک فایل spec، بدون `file://`) و `relativeSpecFile(file)` (مسیر آن نسبت به پوشه‌ی کاری) را export می‌کند.

:::warning آزمایشی

unit API، `getBrowserNames`، `getSessionNames`، `getSessions`، `sanitizeCaps`، `specFileAttempt`، `onProcess`، `knownFramework`، `specFilePath` و `relativeSpecFile` آزمایشی هستند: `ReporterUnit`، `onUnitStart`، `onUnitRetry`، `onUnitEnd`، `getContextUnit`، `unitOf`، `unitState`، `attemptState`، `parentOf`، `pathOf`، `depthOf`، `getContextOwner`، `hookOwner`، `isContextlessAllHook`، `isFeatureHook`، `HookKind`، `hookKind`، `hookSuiteUid`، `hook.output`، `suite.isRoot`، `test.file`، `SuiteStats.clearAttempt()` و وضعیت `'skipped'` یک هوک. نام‌ها و نتایج ممکن است تغییر کنند.

:::

## صبر کردن تا `isSynchronised` {#wait-until-issynchronised}

اگر گزارشگر شما برای گزارش داده‌ها باید عملیات ناهمگام (async) اجرا کند (مثلاً بارگذاری فایل‌های لاگ یا سایر دارایی‌ها)، می‌توانید متد `isSynchronised` را در گزارشگر سفارشی خود بازنویسی کنید تا runner مربوط به WebdriverIO صبر کند تا همه چیز را محاسبه کنید. نمونه‌ای از این کار را می‌توان در [`@wdio/sumologic-reporter`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sumologic-reporter/src/index.ts) دید:

```js
export default class SumoLogicReporter extends WDIOReporter {
    constructor (options) {
        // ...
        this.unsynced = []
        this.interval = setInterval(::this.sync, this.options.syncInterval)
        // ...
    }

    /**
     * بازنویسی متد isSynchronised
     */
    get isSynchronised () {
        return this.unsynced.length === 0
    }

    /**
     * همگام‌سازی فایل‌های لاگ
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
             * حذف لاگ‌های منتقل‌شده از مخزن لاگ
             */
            this.unsynced.splice(0, MAX_LINES)
            // ...
        }
    }
}
```

به این ترتیب runner صبر می‌کند تا همه‌ی اطلاعات لاگ بارگذاری شوند.

## انتشار گزارشگر در NPM {#publish-reporter-on-npm}

برای اینکه استفاده و کشف گزارشگر برای جامعه‌ی WebdriverIO آسان‌تر شود، لطفاً این توصیه‌ها را دنبال کنید:

* سرویس‌ها باید از این قرارداد نام‌گذاری استفاده کنند: `wdio-*-reporter`
* از کلیدواژه‌های NPM استفاده کنید: `wdio-plugin`، `wdio-reporter`
* ورودی `main` باید یک نمونه از گزارشگر را `export` کند
* گزارشگر نمونه: [`@wdio/dot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-dot-reporter)

پیروی از الگوی نام‌گذاری توصیه‌شده این امکان را می‌دهد که سرویس‌ها با نام اضافه شوند:

```js
// افزودن wdio-custom-reporter
export const config = {
    // ...
    reporter: ['custom'],
    // ...
}
```

### افزودن سرویس منتشرشده به WDIO CLI و مستندات {#add-published-service-to-wdio-cli-and-docs}

ما واقعاً از هر پلاگین جدیدی که بتواند به دیگران در اجرای تست‌های بهتر کمک کند قدردانی می‌کنیم! اگر چنین پلاگینی ساخته‌اید، لطفاً افزودن آن به CLI و مستندات ما را در نظر بگیرید تا یافتن آن آسان‌تر شود.

لطفاً یک pull request با تغییرات زیر ایجاد کنید:

- سرویس خود را به فهرست [گزارشگرهای پشتیبانی‌شده](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L74-L91)) در ماژول CLI اضافه کنید
- [فهرست گزارشگرها](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/reporters.json) را برای افزودن مستندات خود به صفحه‌ی رسمی Webdriver.io تکمیل کنید