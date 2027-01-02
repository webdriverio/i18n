---
id: frameworks
title: فریم‌ورک‌ها
description: "پیکربندی Mocha، Jasmine، Cucumber.js یا Vitest به‌عنوان فریم‌ورک تست برای WDIO testrunner، یا یکپارچه‌سازی فریم‌ورک‌های شخص ثالث مانند Serenity/JS."
---

WebdriverIO Runner به‌صورت داخلی از [Mocha](http://mochajs.org/)، [Jasmine](http://jasmine.github.io/)، [Cucumber.js](https://cucumber.io/) و [Vitest](vitest-framework) پشتیبانی می‌کند. همچنین می‌توانید آن را با فریم‌ورک‌های متن‌باز شخص ثالث، مانند [Serenity/JS](#using-serenityjs)، یکپارچه کنید.

:::tip یکپارچه‌سازی WebdriverIO با فریم‌ورک‌های تست
برای یکپارچه‌سازی WebdriverIO با یک فریم‌ورک تست، به یک بسته‌ی آداپتور موجود در NPM نیاز دارید.
توجه داشته باشید که بسته‌ی آداپتور باید در همان مکانی نصب شود که WebdriverIO نصب شده است.
بنابراین، اگر WebdriverIO را به‌صورت سراسری نصب کرده‌اید، حتماً بسته‌ی آداپتور را نیز به‌صورت سراسری نصب کنید.
:::

یکپارچه‌سازی WebdriverIO با یک فریم‌ورک تست به شما امکان می‌دهد با استفاده از متغیر سراسری `browser`
در فایل‌های spec یا تعاریف step خود به نمونه‌ی WebDriver دسترسی داشته باشید.
توجه داشته باشید که WebdriverIO همچنین ایجاد و پایان دادن به نشست Selenium را بر عهده می‌گیرد، بنابراین لازم نیست
خودتان این کار را انجام دهید.

## استفاده از Mocha {#using-mocha}

ابتدا بسته‌ی آداپتور را از NPM نصب کنید:

```bash npm2yarn
npm install @wdio/mocha-framework --save-dev
```

به‌طور پیش‌فرض WebdriverIO یک [کتابخانه‌ی assertion](assertion) داخلی ارائه می‌دهد که می‌توانید بلافاصله از آن استفاده کنید:

```js
describe('my awesome website', () => {
    it('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

WebdriverIO v10 همراه با [Mocha 12](https://mochajs.org/) عرضه می‌شود و از [رابط‌های](https://mochajs.org/#interfaces) `BDD` (پیش‌فرض)، `TDD` و `QUnit` در Mocha پشتیبانی می‌کند.

اگر می‌خواهید specهای خود را به سبک TDD بنویسید، ویژگی `ui` را در پیکربندی `mochaOpts` خود روی `tdd` تنظیم کنید. اکنون فایل‌های تست شما باید به این شکل نوشته شوند:

```js
suite('my awesome website', () => {
    test('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

اگر می‌خواهید تنظیمات دیگر مخصوص Mocha را تعریف کنید، می‌توانید این کار را با کلید `mochaOpts` در فایل پیکربندی خود انجام دهید. فهرست همه‌ی گزینه‌ها را می‌توانید در [وب‌سایت پروژه‌ی Mocha](https://mochajs.org/api/mocha) بیابید.

__توجه:__ WebdriverIO از استفاده‌ی منسوخ‌شده‌ی callbackهای `done` در Mocha پشتیبانی نمی‌کند:

```js
it('should test something', (done) => {
    done() // خطای "done is not a function" را پرتاب می‌کند
})
```

### گزینه‌های Mocha {#mocha-options}

گزینه‌های زیر را می‌توان در `wdio.conf.js` برای پیکربندی محیط Mocha اعمال کرد. __توجه:__ همه‌ی گزینه‌های Mocha پشتیبانی نمی‌شوند. `parallel` همچنان متعلق به worker pool خود Mocha است و در اینجا خطا می‌دهد — WDIO testrunner از قبل specها را در میان capabilityها و workerها به‌صورت موازی اجرا می‌کند. برای اجرای هم‌زمان تست‌های یک فایل spec، از [`parallelMode`](#parallelmode) استفاده کنید. CLI در Mocha 12 همچنین از yargs به `util.parseArgs` در Node منتقل شده است؛ این تغییر فقط بر فراخوانی مستقیم `mocha` تأثیر می‌گذارد، نه بر `mochaOpts` که از طریق `wdio` ارسال می‌شود. می‌توانید این گزینه‌های فریم‌ورک را به‌عنوان آرگومان ارسال کنید، برای مثال:

```sh
wdio run wdio.conf.ts --mochaOpts.grep "my test" --mochaOpts.bail --no-mochaOpts.checkLeaks
```

این دستور گزینه‌های Mocha زیر را ارسال می‌کند:

```ts
{
    grep: ['my-test'],
    bail: true
    checkLeacks: false
}
```

گزینه‌های Mocha زیر پشتیبانی می‌شوند:

#### require {#require}

<Option type="string|string[]" default="[]">

گزینه‌ی `require` زمانی مفید است که بخواهید برخی قابلیت‌های پایه را اضافه یا گسترش دهید (گزینه‌ی فریم‌ورک WebdriverIO).

</Option>

#### allowUncaught {#allowuncaught}

<Option type="boolean" default="false">

انتشار خطاهای مدیریت‌نشده.

</Option>

#### bail {#bail}

<Option type="boolean" default="false">

توقف پس از اولین شکست تست.

</Option>

#### checkLeaks {#checkleaks}

<Option type="boolean" default="false">

بررسی نشت متغیرهای سراسری.

</Option>

#### delay {#delay}

<Option type="boolean" default="false">

به تأخیر انداختن اجرای suite ریشه.

</Option>

#### failHookAffectedTests {#failhookaffectedtests}

<Option type="boolean" default="true">

هر تستی را که به‌دلیل شکست یک hook از نوع `before` یا `beforeEach` رد شده است، به‌عنوان شکست گزارش می‌کند. WebdriverIO این گزینه را فعال می‌کند تا یک hook راه‌اندازی خراب در هر specی که رد کرده است قابل مشاهده باشد. آن را روی `false` تنظیم کنید تا فقط خود hook گزارش شود.

</Option>

#### fgrep {#fgrep}

<Option type="string" default="null">

فیلتر تست بر اساس رشته‌ی داده‌شده.

</Option>

#### forbidOnly {#forbidonly}

<Option type="boolean" default="false">

تست‌هایی که با `only` علامت‌گذاری شده‌اند باعث شکست suite می‌شوند.

</Option>

#### forbidPending {#forbidpending}

<Option type="boolean" default="false">

تست‌های در انتظار (pending) باعث شکست suite می‌شوند.

</Option>

#### fullTrace {#fulltrace}

<Option type="boolean" default="false">

نمایش کامل stacktrace هنگام شکست.

</Option>

#### global {#global}

<Option type="string[]" default="[]">

متغیرهایی که انتظار می‌رود در دامنه‌ی سراسری وجود داشته باشند.

</Option>

#### grep {#grep}

<Option type="RegExp|string" default="null">

فیلتر تست بر اساس عبارت منظم داده‌شده. Mocha 12 در این فیلتر، فلگ‌های مدرن RegExp (برای مثال `s` یا `d`) را می‌پذیرد.

</Option>

#### invert {#invert}

<Option type="boolean" default="false">

معکوس کردن تطابق‌های فیلتر تست.

</Option>

#### maxParallelContexts {#maxparallelcontexts}

<Option type="number" default="os.cpus().length">

تعداد تست‌هایی که هنگام تنظیم [`parallelMode`](#parallelmode) به‌طور هم‌زمان اجرا می‌شوند. [تست‌های موازی در یک فایل Spec](./ParallelTests.md#options) را ببینید.

</Option>

#### parallelMode {#parallelmode}

<Option type="'contexts' | 'userContexts'" default="undefined">

تست‌های یک فایل spec را به‌طور هم‌زمان اجرا می‌کند، هر کدام در browsing context مخصوص به خود در WebDriver BiDi. `'contexts'` کوکی‌ها و فضای ذخیره‌سازی را بین تست‌ها به اشتراک می‌گذارد، `'userContexts'` آن‌ها را از هم جدا می‌کند. به capability `'wdio:experimentalBiDiCommands': true` نیاز دارد. `bail` و `retries` در این حالت پشتیبانی نمی‌شوند. [تست‌های موازی در یک فایل Spec](./ParallelTests.md) را ببینید.

</Option>

#### retries {#retries}

<Option type="number" default="0">

تعداد دفعات تلاش مجدد برای تست‌های ناموفق.

</Option>

#### timeout {#timeout}

<Option type="number" default="30000">

مقدار آستانه‌ی timeout (بر حسب میلی‌ثانیه).

</Option>

## استفاده از Jasmine {#using-jasmine}

ابتدا بسته‌ی آداپتور را از NPM نصب کنید:

```bash npm2yarn
npm install @wdio/jasmine-framework --save-dev
```

سپس می‌توانید محیط Jasmine خود را با تنظیم ویژگی `jasmineOpts` در پیکربندی خود پیکربندی کنید. فهرست همه‌ی گزینه‌ها را می‌توانید در [وب‌سایت پروژه‌ی Jasmine](https://jasmine.github.io/api/edge/Configuration.html) بیابید.

### گزینه‌های Jasmine {#jasmine-options}

گزینه‌های زیر را می‌توان در `wdio.conf.js` برای پیکربندی محیط Jasmine با استفاده از ویژگی `jasmineOpts` اعمال کرد. برای اطلاعات بیشتر درباره‌ی این گزینه‌های پیکربندی، [مستندات Jasmine](https://jasmine.github.io/api/edge/Configuration) را ببینید. می‌توانید این گزینه‌های فریم‌ورک را به‌عنوان آرگومان ارسال کنید، برای مثال:

```sh
wdio run wdio.conf.ts --jasmineOpts.grep "my test" --jasmineOpts.failSpecWithNoExpectations --no-jasmineOpts.random
```

این دستور گزینه‌های Jasmine زیر را ارسال می‌کند:

```ts
{
    grep: 'my test',
    failSpecWithNoExpectations: true,
    random: false
}
```

گزینه‌های Jasmine زیر پشتیبانی می‌شوند:

#### defaultTimeoutInterval {#defaulttimeoutinterval}

<Option type="number" default="60000">

بازه‌ی timeout پیش‌فرض برای عملیات Jasmine.

</Option>

#### helpers {#helpers}

<Option type="string[]" default="[]">

آرایه‌ای از مسیرهای فایل (و globها) نسبت به spec_dir که باید پیش از specهای jasmine گنجانده شوند.

</Option>

#### requires {#requires}

<Option type="string[]" default="[]">

گزینه‌ی `requires` زمانی مفید است که بخواهید برخی قابلیت‌های پایه را اضافه یا گسترش دهید.

</Option>

#### random {#random}

<Option type="boolean" default="false">

اینکه ترتیب اجرای specها تصادفی شود یا نه. مقدار پیش‌فرض خود Jasmine برابر `true` است، اما WebdriverIO specها را به ترتیب اجرا می‌کند مگر اینکه این گزینه را تنظیم کنید.

</Option>

#### seed {#seed}

<Option type="Function" default="null">

seed مورد استفاده به‌عنوان مبنای تصادفی‌سازی. مقدار null باعث می‌شود seed در ابتدای اجرا به‌صورت تصادفی تعیین شود.

</Option>

#### failSpecWithNoExpectations {#failspecwithnoexpectations}

<Option type="boolean" default="false">

اینکه اگر spec هیچ expectationی اجرا نکرد، ناموفق شود یا نه. به‌طور پیش‌فرض specی که هیچ expectationی اجرا نکرده باشد به‌عنوان موفق گزارش می‌شود. تنظیم این گزینه روی true چنین specی را به‌عنوان شکست گزارش می‌کند.

</Option>

#### oneFailurePerSpec {#onefailureperspec}

<Option type="boolean" default="false">

یک spec را در اولین expectation ناموفق آن متوقف می‌کند. یک matcher هم‌زمان (sync) ناموفق spec را فوراً متوقف می‌کند، و یک matcher ناهم‌زمان (async) که await شده است، spec را هنگام تعیین وضعیت promise خود متوقف می‌کند. سایر specها به اجرا ادامه می‌دهند.

</Option>

#### specFilter {#specfilter}

<Option type="Function" default="(spec) => true">

تابعی که برای فیلتر کردن specها استفاده می‌شود.

</Option>

#### grep {#grep-1}

<Option type="string|Regexp" default="null">

فقط تست‌هایی را اجرا می‌کند که با این رشته یا regexp مطابقت دارند. (فقط در صورتی قابل اعمال است که تابع سفارشی `specFilter` تنظیم نشده باشد)

</Option>

#### invertGrep {#invertgrep}

<Option type="boolean" default="false">

اگر true باشد، تست‌های منطبق را معکوس می‌کند و فقط تست‌هایی را اجرا می‌کند که با عبارت استفاده‌شده در `grep` مطابقت ندارند. (فقط در صورتی قابل اعمال است که تابع سفارشی `specFilter` تنظیم نشده باشد)

</Option>

#### stopOnSpecFailure {#stoponspecfailure}

<Option type="boolean" default="false">

فایل spec را در اولین spec ناموفق آن (`it`) متوقف می‌کند: سایر specهای فایل اجرا نمی‌شوند، حتی در بلوک‌های `describe` دیگر. سایر فایل‌های spec در workerهای مخصوص به خود اجرا می‌شوند و ادامه می‌یابند.

</Option>

#### cleanStack {#cleanstack}

<Option type="boolean" default="true">

خطوط مربوط به بسته‌های `node_modules` را از stack trace شکست‌ها حذف می‌کند.

</Option>

#### expectationResultHandler {#expectationresulthandler}

<Option type="Function" default="null">

برای هر expectation با `(passed, assertion)` فراخوانی می‌شود، برای مثال برای گرفتن اسکرین‌شات هنگام شکست یک expectation. اگر تابع برای یک expectation موفق خطا پرتاب کند، آن expectation با همان خطا ناموفق می‌شود.

</Option>

### Assertionها {#assertions}

در Jasmine، `expect` سراسری matcherهای Jasmine و [matcherهای WebdriverIO](/docs/api/expect-webdriverio) را ترکیب می‌کند:

- matcherهای Jasmine (`toBe`، `toEqual`، `toHaveBeenCalled`، …) و matcherهایی که با `jasmine.addMatchers` اضافه می‌کنید، هم‌زمان (synchronous) هستند. آن‌ها `undefined` برمی‌گردانند، بنابراین به `await` نیازی ندارید.
- matcherهای WebdriverIO، matcherهای ناهم‌زمان Jasmine (`toBeResolved`، `toBeRejectedWith`، …) و matcherهایی که با `jasmine.addAsyncMatchers` اضافه می‌کنید، یک promise برمی‌گردانند. همیشه آن‌ها را `await` کنید.

برای هر دو نوع از `expect()` استفاده کنید: این تابع هر matcher را برای شما به `expect` یا `expectAsync` در Jasmine می‌فرستد. `await expectAsync($('#logo')).toBeDisplayed()` نیز کار می‌کند. برای TypeScript، وجود `@wdio/jasmine-framework` در `types` همچنین matcherهای WebdriverIO را به `expectAsync()` نیز می‌دهد.

```js
it('checks the page', async () => {
    expect([1, 2]).toHaveSize(2)                                   // Jasmine، هم‌زمان
    await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO، ناهم‌زمان
    await expect(loadData()).toBeResolved()                        // matcher ناهم‌زمان Jasmine
})
```

`toHaveSize` در هر دو کتابخانه وجود دارد. matcher مربوط به WebdriverIO روی مقادیر WebdriverIO اجرا می‌شود: یک element، یک آرایه‌ی element یا `Element[]` (برای مثال نتیجه‌ی `$$().filter()`)، یک element از نوع multi-remote، یک browser، یک browsing context، یک mock، پوشش `some()`، یا یک promise مانند یک `$()` زنجیره‌ای. matcher مربوط به Jasmine روی همه‌ی مقادیر دیگر اجرا می‌شود.

matcherهای نامتقارن هر دو کتابخانه، هم در Jasmine و هم در matcherهای WebdriverIO کار می‌کنند: `jasmine.any()`، `jasmine.objectContaining()`، `jasmine.stringMatching()`، … و `expect.any()`، `expect.stringContaining()`، `expect.oneOf()`، `expect.multiRemote()`، `expect.not.stringContaining()`، …. برای استفاده از `some()`، آن را import کنید:

```js
import { some } from 'expect-webdriverio/api'

await expect(some($$('li'))).toHaveAttribute('data-state', 'on')
```

بخش‌های مربوط به Jest در `expect` با Jasmine در دسترس نیستند: matcherهای مخصوص Jest مانند `toStrictEqual` یا `toHaveLength`، و `expect.soft()`. برای افزودن یک matcher سفارشی، از `expect.extend()` در یک فایل spec یا hook از نوع `before` استفاده کنید (به [Matcherهای سفارشی](/docs/custommatchers) مراجعه کنید)، یا از `jasmine.addMatchers` برای یک matcher هم‌زمان و `jasmine.addAsyncMatchers` برای یک matcher ناهم‌زمان استفاده کنید.

برای TypeScript، `jasmine` را به `types` اضافه کنید، [راه‌اندازی TypeScript](/docs/typescript) را ببینید.

## استفاده از Cucumber {#using-cucumber}

ابتدا بسته‌ی آداپتور را از NPM نصب کنید:

```bash npm2yarn
npm install @wdio/cucumber-framework --save-dev
```

اگر می‌خواهید از Cucumber استفاده کنید، ویژگی `framework` را با افزودن `framework: 'cucumber'` به [فایل پیکربندی](configurationfile) روی `cucumber` تنظیم کنید.

گزینه‌های Cucumber را می‌توان در فایل پیکربندی با `cucumberOpts` تعیین کرد. فهرست کامل گزینه‌ها را [اینجا](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-cucumber-framework#cucumberopts-options) ببینید. این آداپتور از Cucumber 13 استفاده می‌کند. `tagExpression` حذف شده است؛ با `tags` فیلتر کنید. [راهنمای مهاجرت به v10](v10-migration#cucumber) را ببینید.

برای شروع سریع کار با Cucumber، نگاهی به پروژه‌ی [`cucumber-boilerplate`](https://github.com/webdriverio/cucumber-boilerplate) ما بیندازید که همراه با همه‌ی تعاریف step مورد نیاز برای شروع ارائه می‌شود، و بلافاصله می‌توانید نوشتن فایل‌های feature را آغاز کنید.

### گزینه‌های Cucumber {#cucumber-options}

گزینه‌های زیر را می‌توان در `wdio.conf.js` برای پیکربندی محیط Cucumber با استفاده از ویژگی `cucumberOpts` اعمال کرد:

:::tip تنظیم گزینه‌ها از طریق خط فرمان
`cucumberOpts`، مانند `tags` سفارشی برای فیلتر کردن تست‌ها، را می‌توان از طریق خط فرمان مشخص کرد. این کار با استفاده از قالب `cucumberOpts.{optionName}="value"` انجام می‌شود.

برای مثال، اگر بخواهید فقط تست‌هایی را اجرا کنید که با `@smoke` برچسب‌گذاری شده‌اند، می‌توانید از دستور زیر استفاده کنید:

```sh
# وقتی فقط می‌خواهید تست‌هایی را اجرا کنید که برچسب "@smoke" دارند
npx wdio run ./wdio.conf.js --cucumberOpts.tags="@smoke"
npx wdio run ./wdio.conf.js --cucumberOpts.name="some scenario name" --cucumberOpts.failFast
```

این دستور گزینه‌ی `tags` را در `cucumberOpts` روی `@smoke` تنظیم می‌کند و اطمینان می‌دهد که فقط تست‌های دارای این برچسب اجرا می‌شوند.

:::

#### backtrace {#backtrace}

<Option type="Boolean" default="false">

نمایش کامل backtrace برای خطاها.

</Option>

#### requireModule {#requiremodule}

<Option type="string[]" default="[]">

ماژول‌ها را پیش از require کردن هر فایل پشتیبانی require می‌کند.

</Option>
مثال:

```js
cucumberOpts: {
    requireModule: ['@babel/register']
    // یا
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

اجرا را در اولین شکست متوقف می‌کند.

</Option>

#### name {#name}

<Option type="RegExp[]" default="[]">

فقط سناریوهایی را اجرا می‌کند که نامشان با عبارت مطابقت دارد (قابل تکرار).

</Option>

#### require {#require-1}

<Option type="string[]" default="[]">

فایل‌های حاوی تعاریف step شما را پیش از اجرای featureها require می‌کند. همچنین می‌توانید یک glob برای تعاریف step خود مشخص کنید.

</Option>
مثال:

```js
cucumberOpts: {
    require: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### import {#import}

<Option type="String[]" default="[]">

مسیرهای محل کد پشتیبانی شما، برای ESM.

</Option>
مثال:

```js
cucumberOpts: {
    import: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### strict {#strict}

<Option type="boolean" default="true">

اجرا را در صورت وجود یک step در انتظار (pending) ناموفق می‌کند. مقدار پیش‌فرض، مانند Cucumber، برابر `true` است. گزارشگرها همچنان step را به‌عنوان pending نمایش می‌دهند (Cucumber آن را به‌عنوان هشدار نشان می‌دهد)، و worker هشداری ثبت می‌کند که سناریوهای دارای step یا hook در انتظار را نام می‌برد. یک step تعریف‌نشده حتی بدون `strict` نیز اجرا را ناموفق می‌کند، مگر اینکه [`ignoreUndefinedDefinitions`](#ignoreundefineddefinitions) برابر `true` باشد.

</Option>

#### tags {#tags}

<Option type="String" default="">

فقط featureها یا سناریوهایی را اجرا می‌کند که برچسب‌هایشان با عبارت مطابقت دارد. یک فایل feature بدون هیچ سناریوی منطبق، به‌عنوان رد شده گزارش می‌شود و هیچ نشست مرورگری آغاز نمی‌کند.
برای جزئیات بیشتر لطفاً [مستندات Cucumber](https://docs.cucumber.io/cucumber/api/#tag-expressions) را ببینید.

</Option>

#### timeout {#timeout-1}

<Option type="Number" default="60000">

timeout بر حسب میلی‌ثانیه برای تعاریف step.

</Option>

#### retry {#retry}

<Option type="Number" default="0">

تعداد دفعات تلاش مجدد برای test caseهای ناموفق را مشخص می‌کند.

</Option>

#### retryTagFilter {#retrytagfilter}

<Option type="String">

فقط سناریوهایی را دوباره اجرا می‌کند که برچسب‌هایشان با عبارت برچسب مطابقت دارد. به [`retry`](#retry) نیاز دارد.

</Option>

#### language {#language}

<Option type="String" default="en">

زبان پیش‌فرض برای فایل‌های feature شما

</Option>

#### order {#order}

<Option type="String" default="defined">

سناریوها را به ترتیب فایل‌های feature (`'defined'`) یا به ترتیب تصادفی (`'random'`) اجرا می‌کند. با `'random:<seed>'`، برای مثال `'random:42'`، ترتیب تصادفی در هر اجرا یکسان است. با `'random'`، لاگ seed مربوط به اجرا را نشان می‌دهد (`Random order using seed: 42`).

</Option>

#### format {#format}

<Option type="string[]">

نام و مسیر فایل خروجی formatter مورد استفاده.
WebdriverIO عمدتاً فقط از [Formatterهایی](https://github.com/cucumber/cucumber-js/blob/main/docs/formatters.md) پشتیبانی می‌کند که خروجی را در یک فایل می‌نویسند. Formatterها با [`parallelMode`](#parallelmode-1) اجرا نمی‌شوند.

</Option>

#### formatOptions {#formatoptions}

<Option type="object">

گزینه‌هایی که باید به formatterها ارائه شوند

</Option>

#### tagsInTitle {#tagsintitle}

<Option type="Boolean" default="false">

افزودن برچسب‌های cucumber به نام feature یا سناریو

</Option>
***لطفاً توجه داشته باشید که این یک گزینه‌ی مخصوص @wdio/cucumber-framework است و توسط خود cucumber-js شناخته نمی‌شود***<br/>

#### ignoreUndefinedDefinitions {#ignoreundefineddefinitions}

<Option type="Boolean" default="false">

یک step تعریف‌نشده را به‌عنوان pending، با ` (undefined step)` در انتهای عنوانش، گزارش می‌کند و اجرا را به‌خاطر آن ناموفق نمی‌کند.

</Option>
***لطفاً توجه داشته باشید که این یک گزینه‌ی مخصوص @wdio/cucumber-framework است و توسط خود cucumber-js شناخته نمی‌شود***<br/>

#### failAmbiguousDefinitions {#failambiguousdefinitions}

<Option type="Boolean" default="false">

یک step مبهم (stepی که با بیش از یک تعریف step مطابقت دارد) را همراه با فهرست تعاریف step منطبق، به‌عنوان ناموفق گزارش می‌کند. با `false`، step به‌عنوان رد شده گزارش می‌شود و فهرست به‌عنوان دلیل آن آورده می‌شود. در هر دو حالت، اجرا ناموفق می‌شود. استثنا: بدون `parallelMode`، اجرا با `ignoreUndefinedDefinitions: true` و `failAmbiguousDefinitions: false` موفق می‌شود.

</Option>
***لطفاً توجه داشته باشید که این یک گزینه‌ی مخصوص @wdio/cucumber-framework است و توسط خود cucumber-js شناخته نمی‌شود***<br/>

#### profiles {#profiles}

<Option type="string[]" default="[]">

profileهای فایل پیکربندی Cucumber که باید استفاده شوند.

</Option>
Cucumber مقادیر را به این ترتیب ادغام می‌کند: پیش‌فرض‌های Cucumber، سپس profileها یا فایل پیکربندی (بدون [`file`](#file)، فایل پیش‌فرض Cucumber در پوشه‌ی کاری، برای مثال `cucumber.js`)، سپس `cucumberOpts`. بنابراین یک مقدار در `cucumberOpts` بر profile غلبه می‌کند، و یک مقدار profile بر پیش‌فرض Cucumber غلبه می‌کند. `tags` و `retryTagFilter` هر دو با `and` به هم پیوسته می‌شوند، و فهرست‌ها (برای مثال `require`، `import`، `name`) با هم جمع می‌شوند. یک پوشه در `require` یا `import` یک profile بارگذاری نمی‌شود (از glob استفاده کنید). `paths`، `requireModule` و `loader` یک profile یا فایل پیکربندی استفاده نمی‌شوند: فایل‌های feature از `specs` می‌آیند، ماژول‌ها از `cucumberOpts.requireModule`، و worker یک هشدار ثبت می‌کند. `parallel` و `shard` یک profile نیز استفاده نمی‌شوند (WebdriverIO workerها را اجرا می‌کند)، و یک profile گزینه‌ی `publish` را فعال نمی‌کند: آن را در `cucumberOpts` تنظیم کنید.

#### file {#file}

<Option type="string | false" default="undefined">

مسیر فایل پیکربندی Cucumber برای بارگذاری (مطلق، یا نسبت به پوشه‌ی کاری)، یا `false` برای بارگذاری نکردن هیچ فایلی. بدون آن، Cucumber به دنبال فایل‌های پیکربندی پیش‌فرض خود می‌گردد.

</Option>

#### dryRun {#dryrun}

<Option type="Boolean" default="false">

هیچ step و هیچ hookی اجرا نمی‌شود: Cucumber فقط هر step را با تعاریف step آن تطبیق می‌دهد، بنابراین stepهای تعریف‌نشده و مبهم همچنان گزارش می‌شوند. اجرا ناموفق نمی‌شود.

</Option>

#### worldParameters {#worldparameters}

<Option type="object" default="{}">

پارامترهایی برای World شما، به‌صورت `this.parameters`.

</Option>

#### scenarioLevelReporter {#scenariolevelreporter}

<Option type="Boolean" default="false">

هر سناریو را به‌عنوان یک تست گزارش می‌کند. stepها و hookهای آن گزارش نمی‌شوند. یک `BeforeAll` / `AfterAll` همچنان به‌عنوان hook مربوط به feature گزارش می‌شود.

</Option>
***لطفاً توجه داشته باشید که این یک گزینه‌ی مخصوص @wdio/cucumber-framework است و توسط خود cucumber-js شناخته نمی‌شود***<br/>

#### parallelMode {#parallelmode-1}

<Option type="'contexts' | 'userContexts'" default="undefined">

سناریوهای یک فایل feature را به‌طور هم‌زمان اجرا می‌کند، هر کدام در browsing context مخصوص به خود در WebDriver BiDi. `'contexts'` کوکی‌ها و فضای ذخیره‌سازی را بین سناریوها به اشتراک می‌گذارد، `'userContexts'` آن‌ها را از هم جدا می‌کند. به capability `'wdio:experimentalBiDiCommands': true` نیاز دارد. [تست‌های موازی در یک فایل Spec](./ParallelTests.md) را ببینید.

</Option>
***لطفاً توجه داشته باشید که این یک گزینه‌ی مخصوص @wdio/cucumber-framework است و توسط خود cucumber-js شناخته نمی‌شود***<br/>

#### maxParallelContexts {#maxparallelcontexts-1}

<Option type="number" default="os.cpus().length">

تعداد سناریوهایی که هنگام تنظیم [`parallelMode`](#parallelmode-1) به‌طور هم‌زمان اجرا می‌شوند. [تست‌های موازی در یک فایل Spec](./ParallelTests.md#options) را ببینید.

</Option>
***لطفاً توجه داشته باشید که این یک گزینه‌ی مخصوص @wdio/cucumber-framework است و توسط خود cucumber-js شناخته نمی‌شود***<br/>

### رد کردن تست‌ها در cucumber {#skipping-tests-in-cucumber}

توجه داشته باشید که اگر بخواهید یک تست را با استفاده از قابلیت‌های معمول فیلتر تست cucumber که در `cucumberOpts` موجود است رد کنید، این کار را برای همه‌ی مرورگرها و دستگاه‌های پیکربندی‌شده در capabilities انجام خواهید داد. برای اینکه بتوانید سناریوها را فقط برای ترکیب‌های خاصی از capabilities رد کنید، بدون اینکه در صورت عدم نیاز نشستی آغاز شود، webdriverio سینتکس برچسب مخصوص زیر را برای cucumber فراهم می‌کند:

`@skip([condition])`

که در آن condition یک ترکیب اختیاری از ویژگی‌های capabilities همراه با مقادیرشان است که وقتی **همه** مطابقت داشته باشند، باعث می‌شوند سناریو یا feature برچسب‌گذاری‌شده رد شود. البته می‌توانید چندین برچسب به سناریوها و featureها اضافه کنید تا یک تست را تحت چندین شرط مختلف رد کنید.

همچنین می‌توانید از حاشیه‌نویسی '@skip' برای رد کردن تست‌ها بدون تغییر `tags` استفاده کنید. در این حالت تست‌های رد شده در گزارش تست نمایش داده می‌شوند.

در اینجا چند نمونه از این سینتکس آمده است:
- `@skip` یا `@skip()`: همیشه آیتم برچسب‌گذاری‌شده را رد می‌کند
- `@skip(browserName="chrome")`: تست روی مرورگرهای chrome اجرا نخواهد شد.
- `@skip(browserName="firefox";platformName="linux")`: تست را در اجراهای firefox روی linux رد می‌کند.
- `@skip(browserName=["chrome","firefox"])`: آیتم‌های برچسب‌گذاری‌شده برای هر دو مرورگر chrome و firefox رد می‌شوند.
- `@skip(browserName=/i.*explorer/)`: capabilityهایی با مرورگرهایی که با regexp مطابقت دارند رد می‌شوند (مانند `iexplorer`، `internet explorer`، `internet-explorer`، ...).

### import کردن helperهای تعریف Step {#import-step-definition-helper}

برای استفاده از helperهای تعریف step مانند `Given`، `When` یا `Then` یا hookها، باید آن‌ها را از `@cucumber/cucumber` import کنید، برای مثال به این شکل:

```js
import { Given, When, Then } from '@cucumber/cucumber'
```

حال، اگر از قبل از Cucumber برای انواع دیگری از تست‌ها که به WebdriverIO مرتبط نیستند و برای آن‌ها از نسخه‌ی خاصی استفاده می‌کنید بهره می‌برید، باید این helperها را در تست‌های e2e خود از بسته‌ی Cucumber مربوط به WebdriverIO import کنید، برای مثال:

```js
import { Given, When, Then, world, context } from '@wdio/cucumber-framework'
```

این کار اطمینان می‌دهد که از helperهای درست در فریم‌ورک WebdriverIO استفاده می‌کنید و به شما اجازه می‌دهد برای انواع دیگر تست از یک نسخه‌ی مستقل Cucumber استفاده کنید.

### انتشار گزارش {#publishing-report}

Cucumber قابلیتی برای انتشار گزارش‌های اجرای تست شما در `https://reports.cucumber.io/` فراهم می‌کند که می‌توان آن را با تنظیم فلگ `publish` در `cucumberOpts` یا با پیکربندی متغیر محیطی `CUCUMBER_PUBLISH_TOKEN` کنترل کرد. با این حال، وقتی از `WebdriverIO` برای اجرای تست استفاده می‌کنید، این روش محدودیتی دارد. این روش گزارش‌ها را برای هر فایل feature به‌طور جداگانه به‌روزرسانی می‌کند و مشاهده‌ی یک گزارش یکپارچه را دشوار می‌سازد.

برای غلبه بر این محدودیت، یک متد مبتنی بر promise به نام `publishCucumberReport` را در `@wdio/cucumber-framework` معرفی کرده‌ایم. این متد باید در hook `onComplete` فراخوانی شود که بهترین مکان برای فراخوانی آن است. `publishCucumberReport` به ورودی دایرکتوری گزارش که گزارش‌های cucumber message در آن ذخیره می‌شوند نیاز دارد.

می‌توانید گزارش‌های `cucumber message` را با پیکربندی گزینه‌ی `format` در `cucumberOpts` خود تولید کنید. به‌شدت توصیه می‌شود یک نام فایل پویا در گزینه‌ی قالب `cucumber message` ارائه دهید تا از بازنویسی گزارش‌ها جلوگیری شود و اطمینان حاصل شود که هر اجرای تست به‌درستی ثبت می‌شود.

پیش از استفاده از این تابع، حتماً متغیرهای محیطی زیر را تنظیم کنید:
- CUCUMBER_PUBLISH_REPORT_URL: آدرس URL که می‌خواهید گزارش Cucumber را در آن منتشر کنید. اگر ارائه نشود، آدرس پیش‌فرض 'https://messages.cucumber.io/api/reports' استفاده خواهد شد.
- CUCUMBER_PUBLISH_REPORT_TOKEN: توکن احراز هویت مورد نیاز برای انتشار گزارش. اگر این توکن تنظیم نشده باشد، تابع بدون انتشار گزارش خارج می‌شود.

در اینجا نمونه‌ای از پیکربندی‌های لازم و نمونه کدهای پیاده‌سازی آمده است:

```javascript
import { v4 as uuidv4 } from 'uuid'
import { publishCucumberReport } from '@wdio/cucumber-framework';

export const config = {
    // ... سایر گزینه‌های پیکربندی
    cucumberOpts: {
        // ... پیکربندی گزینه‌های Cucumber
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

لطفاً توجه داشته باشید که `./reports/` دایرکتوری‌ای است که گزارش‌های `cucumber message` در آن ذخیره خواهند شد.

## استفاده از Vitest {#using-vitest}

`@wdio/vitest-framework` specهایی را که با سینتکس [Vitest](https://vitest.dev/) نوشته شده‌اند از طریق WDIO testrunner اجرا می‌کند. زمانی از آن استفاده کنید که API مربوط به Vitest را می‌خواهید، به‌ویژه [fixtureها](pageobjects#page-objects-as-fixtures) و `test.concurrent`. در غیر این صورت Mocha انتخاب پیش‌فرض است. راهنمای [فریم‌ورک Vitest](vitest-framework) گزینه‌ها، متغیرهای سراسری، hookها، mock کردن، snapshotها، تلاش‌های مجدد و محدودیت‌ها را پوشش می‌دهد.

برای یک پروژه‌ی E2E جدید برای وب یا موبایل، `npm init wdio@latest . -- --framework vitest` را اجرا کنید، یا Vitest را در wizard انتخاب کنید. برای یک پروژه‌ی موجود، `npx wdio install framework vitest` را اجرا کنید. این دستور آداپتور و `vitest` را نصب می‌کند و `framework: 'vitest'` را تنظیم می‌کند. این دستور `vitestOpts` را اضافه نمی‌کند.

برای نصب دستی بسته‌ها، مراحل زیر را دنبال کنید.

بسته‌ی آداپتور، `@wdio/local-runner` و `vitest` را از NPM نصب کنید:

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner vitest --save-dev
```

سپس `framework: 'vitest'` را در [فایل پیکربندی](configurationfile) خود تنظیم کنید:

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

آن را با `npx wdio run wdio.conf.ts` اجرا کنید.

## استفاده از Serenity/JS {#using-serenityjs}

[Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) یک فریم‌ورک متن‌باز است که برای سریع‌تر، مشارکتی‌تر و مقیاس‌پذیرتر کردن تست پذیرش و رگرسیون سیستم‌های نرم‌افزاری پیچیده طراحی شده است.

برای مجموعه‌های تست WebdriverIO، Serenity/JS موارد زیر را ارائه می‌دهد:
- [گزارش‌دهی پیشرفته](https://serenity-js.org/handbook/reporting/?pk_campaign=wdio8&pk_source=webdriver.io) - می‌توانید از Serenity/JS
  به‌عنوان جایگزین مستقیم هر فریم‌ورک داخلی WebdriverIO استفاده کنید تا گزارش‌های عمیق اجرای تست و مستندات زنده‌ی پروژه‌ی خود را تولید کنید.
- [APIهای الگوی Screenplay](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) - برای اینکه کد تست شما در میان پروژه‌ها و تیم‌ها قابل حمل و قابل استفاده‌ی مجدد باشد،
  Serenity/JS یک [لایه‌ی انتزاع](https://serenity-js.org/api/webdriverio?pk_campaign=wdio8&pk_source=webdriver.io) اختیاری بر روی APIهای بومی WebdriverIO در اختیار شما قرار می‌دهد.
- [کتابخانه‌های یکپارچه‌سازی](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io) - برای مجموعه‌های تستی که از الگوی Screenplay پیروی می‌کنند،
  Serenity/JS همچنین کتابخانه‌های یکپارچه‌سازی اختیاری ارائه می‌دهد تا به شما در نوشتن [تست‌های API](https://serenity-js.org/api/rest/?pk_campaign=wdio8&pk_source=webdriver.io)،
  [مدیریت سرورهای محلی](https://serenity-js.org/api/local-server/?pk_campaign=wdio8&pk_source=webdriver.io)، [انجام assertionها](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io) و موارد بیشتر کمک کنند!

![Serenity BDD Report Example](/img/serenity-bdd-reporter.png)

### نصب Serenity/JS {#installing-serenityjs}

برای افزودن Serenity/JS به یک [پروژه‌ی موجود WebdriverIO](https://webdriver.io/docs/gettingstarted)، ماژول‌های Serenity/JS زیر را از NPM نصب کنید:

```sh npm2yarn
npm install @serenity-js/{core,web,webdriverio,assertions,console-reporter,serenity-bdd} --save-dev
```

درباره‌ی ماژول‌های Serenity/JS بیشتر بدانید:
- [`@serenity-js/core`](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/web`](https://serenity-js.org/api/web/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/webdriverio`](https://serenity-js.org/api/webdriverio/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/assertions`](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/console-reporter`](https://serenity-js.org/api/console-reporter/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io)

### پیکربندی Serenity/JS {#configuring-serenityjs}

برای فعال کردن یکپارچه‌سازی با Serenity/JS، WebdriverIO را به شکل زیر پیکربندی کنید:

<Tabs>
<TabItem value="wdio-conf-typescript" label="TypeScript" default>

```typescript title="wdio.conf.ts"
import { WebdriverIOConfig } from '@serenity-js/webdriverio';

export const config: WebdriverIOConfig = {

    // به WebdriverIO بگویید از فریم‌ورک Serenity/JS استفاده کند
    framework: '@serenity-js/webdriverio',

    // پیکربندی Serenity/JS
    serenity: {
        // Serenity/JS را برای استفاده از آداپتور مناسب test runner خود پیکربندی کنید
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // سرویس‌های گزارش‌دهی Serenity/JS، معروف به "stage crew"، را ثبت کنید
        crew: [
            // اختیاری، چاپ نتایج اجرای تست در خروجی استاندارد
            '@serenity-js/console-reporter',

            // اختیاری، تولید گزارش‌های Serenity BDD و مستندات زنده (HTML)
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],

            // اختیاری، گرفتن خودکار اسکرین‌شات هنگام شکست تعامل
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // runner مربوط به Cucumber خود را پیکربندی کنید
    cucumberOpts: {
        // گزینه‌های پیکربندی Cucumber را در زیر ببینید
    },

    // ... یا runner مربوط به Jasmine
    jasmineOpts: {
        // گزینه‌های پیکربندی Jasmine را در زیر ببینید
    },

    // ... یا runner مربوط به Mocha
    mochaOpts: {
        // گزینه‌های پیکربندی Mocha را در زیر ببینید
    },

    runner: 'local',

    // هر پیکربندی دیگر WebdriverIO
};
```

</TabItem>
<TabItem value="wdio-conf-javascript" label="JavaScript">

```typescript title="wdio.conf.js"
export const config = {

    // به WebdriverIO بگویید از فریم‌ورک Serenity/JS استفاده کند
    framework: '@serenity-js/webdriverio',

    // پیکربندی Serenity/JS
    serenity: {
        // Serenity/JS را برای استفاده از آداپتور مناسب test runner خود پیکربندی کنید
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // سرویس‌های گزارش‌دهی Serenity/JS، معروف به "stage crew"، را ثبت کنید
        crew: [
            '@serenity-js/console-reporter',
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // runner مربوط به Cucumber خود را پیکربندی کنید
    cucumberOpts: {
        // گزینه‌های پیکربندی Cucumber را در زیر ببینید
    },

    // ... یا runner مربوط به Jasmine
    jasmineOpts: {
        // گزینه‌های پیکربندی Jasmine را در زیر ببینید
    },

    // ... یا runner مربوط به Mocha
    mochaOpts: {
        // گزینه‌های پیکربندی Mocha را در زیر ببینید
    },

    runner: 'local',

    // هر پیکربندی دیگر WebdriverIO
};
```

</TabItem>
</Tabs>

بیشتر بدانید درباره‌ی:
- [گزینه‌های پیکربندی Cucumber در Serenity/JS](https://serenity-js.org/api/cucumber-adapter/interface/CucumberConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [گزینه‌های پیکربندی Jasmine در Serenity/JS](https://serenity-js.org/api/jasmine-adapter/interface/JasmineConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [گزینه‌های پیکربندی Mocha در Serenity/JS](https://serenity-js.org/api/mocha-adapter/interface/MochaConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [فایل پیکربندی WebdriverIO](configurationfile)

### تولید گزارش‌های Serenity BDD و مستندات زنده {#producing-serenity-bdd-reports-and-living-documentation}

[گزارش‌های Serenity BDD و مستندات زنده](https://serenity-bdd.github.io/docs/reporting/the_serenity_reports) توسط [Serenity BDD CLI](https://github.com/serenity-bdd/serenity-core/tree/main/serenity-cli) تولید می‌شوند،
که یک برنامه‌ی Java است و توسط ماژول [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io) دانلود و مدیریت می‌شود.

برای تولید گزارش‌های Serenity BDD، مجموعه‌ی تست شما باید:
- Serenity BDD CLI را با فراخوانی `serenity-bdd update` دانلود کند که `jar` مربوط به CLI را به‌صورت محلی کش می‌کند
- گزارش‌های میانی `.json` مربوط به Serenity BDD را با ثبت [`SerenityBDDReporter`](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io) طبق [دستورالعمل‌های پیکربندی](#configuring-serenityjs) تولید کند
- هر زمان که بخواهید گزارش را تولید کنید، Serenity BDD CLI را با فراخوانی `serenity-bdd run` اجرا کند

الگویی که در همه‌ی [قالب‌های پروژه‌ی Serenity/JS](https://serenity-js.org/handbook/project-templates/?pk_campaign=wdio8&pk_source=webdriver.io#webdriverio) استفاده می‌شود
بر استفاده از موارد زیر تکیه دارد:
- یک اسکریپت NPM از نوع [`postinstall`](https://docs.npmjs.com/cli/v9/using-npm/scripts#life-cycle-operation-order) برای دانلود Serenity BDD CLI
- [`npm-failsafe`](https://www.npmjs.com/package/npm-failsafe) برای اجرای فرایند گزارش‌دهی حتی اگر خود مجموعه‌ی تست ناموفق شده باشد (که دقیقاً زمانی است که بیش از همه به گزارش‌های تست نیاز دارید...).
- [`rimraf`](https://www.npmjs.com/package/rimraf) به‌عنوان روشی راحت برای حذف هر گزارش تستی که از اجرای قبلی باقی مانده است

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

برای آشنایی بیشتر با `SerenityBDDReporter`، لطفاً به موارد زیر مراجعه کنید:
- دستورالعمل‌های نصب در [مستندات `@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io)،
- نمونه‌های پیکربندی در [مستندات API مربوط به `SerenityBDDReporter`](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io)،
- [نمونه‌های Serenity/JS در GitHub](https://github.com/serenity-js/serenity-js/tree/main/examples).

### استفاده از APIهای الگوی Screenplay در Serenity/JS {#using-serenityjs-screenplay-pattern-apis}

[الگوی Screenplay](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) یک رویکرد نوآورانه و کاربرمحور برای نوشتن تست‌های پذیرش خودکار با کیفیت بالا است. این الگو شما را به سمت استفاده‌ی مؤثر از لایه‌های انتزاع هدایت می‌کند،
به سناریوهای تست شما کمک می‌کند تا زبان تخصصی کسب‌وکار دامنه‌ی شما را منعکس کنند، و عادت‌های خوب تست و مهندسی نرم‌افزار را در تیم شما تشویق می‌کند.

به‌طور پیش‌فرض، وقتی `@serenity-js/webdriverio` را به‌عنوان `framework` در WebdriverIO ثبت می‌کنید،
Serenity/JS یک [cast](https://serenity-js.org/api/core/class/Cast/?pk_campaign=wdio8&pk_source=webdriver.io) پیش‌فرض از [actorها](https://serenity-js.org/api/core/class/Actor/?pk_campaign=wdio8&pk_source=webdriver.io) را پیکربندی می‌کند،
که در آن هر actor می‌تواند:
- [`BrowseTheWebWithWebdriverIO`](https://serenity-js.org/api/webdriverio/class/BrowseTheWebWithWebdriverIO/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`TakeNotes.usingAnEmptyNotepad()`](https://serenity-js.org/api/core/class/TakeNotes/?pk_campaign=wdio8&pk_source=webdriver.io)

این باید برای کمک به شما در شروع معرفی سناریوهای تستی که از الگوی Screenplay پیروی می‌کنند، حتی در یک مجموعه‌ی تست موجود، کافی باشد، برای مثال:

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

برای آشنایی بیشتر با الگوی Screenplay، موارد زیر را ببینید:
- [الگوی Screenplay](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
- [تست وب با Serenity/JS](https://serenity-js.org/handbook/web-testing/?pk_campaign=wdio8&pk_source=webdriver.io)
- ["BDD in Action, Second Edition"](https://www.manning.com/books/bdd-in-action-second-edition)