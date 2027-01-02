---
id: v10-migration
title: از v9 به v10
description: به‌روزرسانی یک پروژهٔ WebdriverIO v9 به v10، شامل همهٔ تغییرات ناسازگار و یک skill برای عامل‌های کدنویسی که این راهنما را اعمال می‌کند.
---

این راهنما تغییرات ناسازگار (breaking changes) WebdriverIO `v10` و کارهایی را که باید برای هر کدام انجام دهید گردآوری می‌کند.

برخلاف نسخه‌های اصلی قبلی، بیشتر این تغییرات را نمی‌توان با [codemod](https://github.com/webdriverio/codemod) WebdriverIO اعمال کرد، زیرا به معنای واقعی تست‌های شما بستگی دارند. [امضاهای قدیمی دستورها](#legacy-command-signatures) در ادامه جایگزینی‌های مکانیکی هستند. هر بخش دیگر توضیح می‌دهد که چگونه مکان‌های تحت تأثیر را در مجموعهٔ تست خود پیدا کنید.

## مهاجرت با یک عامل کدنویسی {#migrate-with-a-coding-agent}

skill مهاجرت v10 را به عامل (agent) خود بدهید و از آن بخواهید مجموعهٔ تست را با پیروی از این صفحه به WebdriverIO v10 مهاجرت دهد. این skill همان روال کار است: چه چیزی را جستجو کند، کدام codemod را اجرا کند و چه زمانی متوقف شود. این صفحه مرجع اصلی هر تغییر ناسازگار است.

آن را از داخل پروژه‌ای که ارتقا می‌دهید نصب کنید. [skills CLI](https://skills.sh) فایل [`.agents/skills/wdio-v10-migration/SKILL.md`](https://github.com/webdriverio/webdriverio/blob/main/.agents/skills/wdio-v10-migration/SKILL.md) را از این مخزن می‌خواند و آن را در پوشهٔ skill عامل‌هایی که انتخاب می‌کنید می‌نویسد:

```sh
npx skills add webdriverio/webdriverio --skill wdio-v10-migration
```

`--skill wdio-v10-migration` این skill را نصب می‌کند. skillهای مربوط به کار روی مخزن WebdriverIO داخلی علامت‌گذاری شده‌اند و پیشنهاد نمی‌شوند. CLI می‌پرسد برای کدام عامل‌ها نصب شود و skill را در پوشهٔ پروژهٔ هر عامل می‌نویسد. همچنین می‌توانید آن فایل را به گفتگو پیوست کنید.

selectorهای سخت‌گیرانه (strict) و فهرست‌های سادهٔ `specs` / `exclude` در capabilityها فقط هنگام اجرای مجموعهٔ تست آشکار می‌شوند. skill نمی‌تواند تنها از روی کد منبع دربارهٔ آن‌ها تصمیم بگیرد.

## Node.js {#nodejs}

WebdriverIO v10 به Node.js نسخهٔ 22.23.4، 24.22.1 یا 26.12.1، یا نسخه‌ای جدیدتر از این خطوط نیاز دارد. این‌ها نخستین نسخه‌هایی هستند که [مخزن CA به‌روزشده](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases) را برای مورد نفوذ به CA میانی eMudhra دارند. Node.js 18 و 20 دیگر پشتیبانی نمی‌شوند و Node.js 23 و 25 نیز پشتیبانی نمی‌شوند. CI نسخه‌های Node.js 22، 24 و 26 را پوشش می‌دهد.

## تست‌های کامپوننت {#component-tests}

browser runner همچنان در Chrome 90، Edge 90، Firefox 90 و Safari 14.1 یا جدیدتر اجرا می‌شود. [پشتیبانی مرورگر](/docs/component-testing#browser-support) را ببینید.

کدی که به `browser.execute` داده می‌شود در سطح ES2021 باقی می‌ماند تا بتواند در مرورگرهای قدیمی‌تر تحت تست اجرا شود. این حداقل تغییری نکرده است.

## Mocha {#mocha}

`@wdio/mocha-framework` و `@wdio/browser-runner` به [Mocha 12](https://mochajs.org/blog/mocha-12-stable/) وابسته‌اند. Mocha 12 به Node.js `^20.19.0 || >=22.12.0` نیاز دارد که با حداقل Node.js 22.23.4 در v10 پوشش داده می‌شود.

```diff
- mochaOpts: { compilers: ['ts:ts-node/register'] }
+ mochaOpts: { require: ['ts-node/register'] }
```

`mochaOpts.compilers` حذف شده است. Mocha پرچم `--compilers` را که مدت‌ها منسوخ بود حذف کرد، بنابراین نگاشت‌های compiler باقی‌مانده نادیده گرفته می‌شوند. transpilerها یا دیگر فایل‌های راه‌اندازی را با `mochaOpts.require` بارگذاری کنید.

WebdriverIO از timeout موکا پیروی می‌کند: `this.timeout()` در یک تست یا hook، و `mochaOpts.timeout: 0` که timeout را خاموش می‌کند. در v9، WebdriverIO مقدار `this.timeout()` را در یک تست نادیده می‌گرفت و از نسخهٔ 9.22، `mochaOpts.timeout: 0` باعث شکست همهٔ تست‌ها می‌شد ("Timeout after -3ms"). آرگومان `retry` در WebdriverIO پس از timeout تست را دوباره اجرا نمی‌کند. [timeoutهای Mocha و hookهای WebdriverIO](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks) را ببینید، همچنین برای `mochaOpts.parallelMode`. جدید در v10: [تست‌های موازی در یک فایل spec](./ParallelTests.md) با `mochaOpts.parallelMode` یا `cucumberOpts.parallelMode`، و [`@wdio/vitest-framework`](./VitestFramework.md) برای اجرای specهای Vitest با `framework: 'vitest'`.

مقدار پیش‌فرض `failHookAffectedTests` برابر `true` است. یک hook از نوع `before` یا `beforeEach` که شکست بخورد، تست‌هایی را که آن hook رد کرده است نیز شکست‌خورده می‌کند. برای گزارش فقط خود hook، `mochaOpts.failHookAffectedTests` را روی `false` قرار دهید.

عنوان یک hook، مانند Mocha، شامل توضیح یا نام تابع hook است: `"before each" hook: login for "my test"` برای `beforeEach('login', fn)` یا `beforeEach(function login () {})`، یا بدون نام برای یک hook بی‌نام: `"before each" hook for "my test"`. در v9 این عنوان شامل `wrappedHook`، یعنی نام wrapper خود WebdriverIO، بود. این عنوان را در خطای تستی که یک hook شکست‌خورده آن را رد کرده، و در نام hookهای سطح ریشه، مثلاً در Allure، می‌بینید.

از `expect-webdriverio` 8 استفاده کنید، [expect-webdriverio 8](#expect-webdriverio-8) را ببینید. Mocha ممکن است این بسته را دو بار در یک فرایند بارگذاری کند؛ این بسته وضعیت assertion را بین آن دو نسخه به اشتراک می‌گذارد ([expect-webdriverio#2221](https://github.com/webdriverio/expect-webdriverio/pull/2221)).

تغییرات Mocha 12 که ممکن است از طریق `mochaOpts` اثر بگذارند:

- `grep` پرچم‌های مدرن RegExp را می‌پذیرد.
- `ui` همچنان `bdd`، `tdd`، `qunit` یا `exports` است. interfaceهای سفارشی باید پسوند `*-bdd`، `*-tdd` یا `*-qunit` را حفظ کنند.
- `parallel` همچنان پشتیبانی نمی‌شود. موازی‌سازی specها در اختیار WDIO است؛ اگر آن را فعال کنید، worker pool موکا خطا می‌دهد.

Mocha 12 در اصل ESM است (`"type": "module"`). `require('mocha')` برنامه‌نویسی همچنان در Node 22 از طریق `require(esm)` کار می‌کند. CLI موکای WDIO (`wdio run … --mochaOpts.*`) تغییری نکرده است؛ CLI خود Mocha اکنون به‌جای yargs از `util.parseArgs` استفاده می‌کند.

## Cucumber {#cucumber}

`@wdio/cucumber-framework` به [`@cucumber/cucumber` 13](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300) وابسته است.

Cucumber 13 به Node.js 22، 24 یا 26 یا جدیدتر نیاز دارد. روی Node.js 20، 23 یا 25 اجرا نمی‌شود. بستهٔ framework بازهٔ v10 را اعلام می‌کند که Node.js 23 و 25 را نیز مستثنا می‌کند.

```diff
- cucumberOpts: { tagExpression: '@smoke' }
+ cucumberOpts: { tags: '@smoke' }
```

`tagExpression` نام مستعار ندارد. تنظیم آن خطا پرتاب می‌کند تا یک فیلتر باقی‌مانده نتواند بی‌صدا همهٔ سناریوها را اجرا کند.

Cucumber 13 دیگر `Cli` را export نمی‌کند. اجراهای برنامه‌نویسی از طریق `runCucumber` از `@cucumber/cucumber/api` انجام می‌شوند که adapter از قبل از آن استفاده می‌کند.

دیگر تغییرات ناسازگار Cucumber 13 (مسیرهای مبهم formatter، workerهای موازی، `BeforeAll` / `AfterAll`) در [راهنمای ارتقای Cucumber](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300) شرح داده شده‌اند.

### `strict` و profileها {#strict-and-profiles}

مقدار پیش‌فرض `cucumberOpts.strict`، مانند Cucumber، برابر `true` است: یک step در حالت pending باعث شکست اجرا می‌شود و reporterها همچنان step را pending نشان می‌دهند. برای حفظ رفتار v9، `strict: false` را تنظیم کنید.

مقادیر موجود در profile یا فایل پیکربندی Cucumber استفاده می‌شوند: فایل موجود در `cucumberOpts.file`، یا در نبود آن، فایل پیش‌فرض Cucumber در پوشهٔ کاری (`cucumber.js`، `.cjs`، `.mjs`، `.json`، `.yaml` یا `.yml`). مقداری که در `cucumberOpts` باشد بر profile اولویت دارد؛ پیش‌تر، مقادیر پیش‌فرض WebdriverIO (مثلاً `retry: 0`) نیز اولویت داشتند، بنابراین profile فقط می‌توانست چند گزینه را تنظیم کند. فهرست‌های `require` و `import` در profile نیز همراه با موارد `cucumberOpts` بارگذاری می‌شوند. `paths`، `requireModule` و `loader` در profile استفاده نمی‌شوند و worker یک هشدار ثبت می‌کند: از `specs` و `cucumberOpts.requireModule` استفاده کنید (WebdriverIO loader مخصوص TypeScript خود را دارد). پوشه‌ای که در `require` یا `import` در profile باشد نیز بارگذاری نمی‌شود و هشدار داده می‌شود: از یک glob مانند `features/support/**/*.js` استفاده کنید. فایل پیکربندی Cucumber را که استفاده نمی‌کنید حذف کنید، یا `cucumberOpts.file: false` را تنظیم کنید.

### hookهای `BeforeAll` و `AfterAll` {#beforeall-and-afterall-hooks}

یک `BeforeAll` / `AfterAll` در Cucumber اکنون به‌عنوان hook مربوط به feature، چه موفق و چه ناموفق، گزارش می‌شود (پیش‌تر، مورد ناموفق در هیچ گزارشی نبود). دستورهای مرورگر و لاگ‌های کنسولِ بدنهٔ آن به خود hook تعلق دارند: پیش‌تر موارد مربوط به `AfterAll` روی آخرین step آخرین سناریو قرار می‌گرفتند. Allure هر کدام را به‌عنوان یک fixture از feature نشان می‌دهد (برای پنهان کردن موارد موفق، `disableMochaHooks: true` را تنظیم کنید) و `@wdio/json-reporter` آن را در `hooks` مربوط به feature فهرست می‌کند. hookهای `beforeFeature` / `afterFeature` خود WebdriverIO گزارش نمی‌شوند.

### uid مربوط به feature {#feature-uid}

uid یک feature در Cucumber مسیر فایل feature نسبت به `rootDir` است، نه نام فایل: `features/admin/login.feature:1:1` به‌جای `login.feature:1:1`. دو فایل feature هم‌نام در پوشه‌های مختلف دیگر uid مشترک ندارند. `parent` و `fullTitle` یک سناریو از این uid استفاده می‌کنند. کاراکترهای `%`، `:` و `#` در مسیر به‌صورت `%25`، `%3A` و `%23` کدگذاری می‌شوند، بنابراین `uid.split(':')[1]` همچنان شمارهٔ خط است و `#` فقط آغاز شمارهٔ بخش را نشان می‌دهد. در specهای گروه‌بندی‌شده با ترتیب تصادفی، featureی که دوباره شروع می‌شود uid مجموعهٔ `<uid>#2` را دارد.

با `scenarioLevelReporter: true`، مقدار `historyId` در Allure از `fullTitle` می‌آید، بنابراین با این تغییر تاریخچهٔ Allure هر سناریو از نو شروع می‌شود. همچنین وقتی `rootDir` یا مسیر فایل feature تغییر کند، تاریخچه از نو شروع می‌شود. برای حفظ یک تاریخچه برای فایل‌های config در پوشه‌های مختلف، در هر کدام `rootDir` یکسانی تنظیم کنید.

## Jasmine {#jasmine}

`@wdio/jasmine-framework` به [Jasmine 6](https://jasmine.github.io/upgrade-guides/6.0) وابسته است. Jasmine 6 روی Node.js 20، 22 و 24 تست شده است. حداقل Node.js 22.23.4 در v10 از قبل این بازه را پوشش می‌دهد.

`jasmineNodeOpts` حذف شد. Jasmine را با `jasmineOpts` پیکربندی کنید. تنظیم `jasmineNodeOpts` خطا پرتاب می‌کند:

```text
The option "jasmineNodeOpts" was removed in WebdriverIO v10. Use "jasmineOpts" instead.
```

```diff
- jasmineNodeOpts: { defaultTimeoutInterval: 60000 }
+ jasmineOpts: { defaultTimeoutInterval: 60000 }
```

`jasmineOpts.failFast` دیگر خوانده نمی‌شود. از `jasmineOpts.stopOnSpecFailure` استفاده کنید. یک `failFast` باقی‌مانده مجموعهٔ تست را متوقف نمی‌کند. `failFast` در Cucumber گزینهٔ دیگری است و همچنان کار می‌کند.

```diff
- jasmineOpts: { failFast: true }
+ jasmineOpts: { stopOnSpecFailure: true }
```

`jasmineOpts.stopSpecOnExpectationFailure` حذف شد. از `jasmineOpts.oneFailurePerSpec` استفاده کنید. تنظیم کلید قدیمی خطا پرتاب می‌کند:

```text
The option "jasmineOpts.stopSpecOnExpectationFailure" was removed in WebdriverIO v10. Use "jasmineOpts.oneFailurePerSpec" instead.
```

```diff
- jasmineOpts: { stopSpecOnExpectationFailure: true }
+ jasmineOpts: { oneFailurePerSpec: true }
```

matcherهای همگام Jasmine دوباره همگام شده‌اند. در v9، `expect` سراسری همان `expectAsync` در Jasmine بود، بنابراین `expect(1).toBe(1)` یک promise برمی‌گرداند. در v10، matcherهای داخلی Jasmine و matcherهایی که با `jasmine.addMatchers` اضافه می‌کنید `undefined` برمی‌گردانند. matcherهای WebdriverIO، matcherهای ناهمگام Jasmine و matcherهای `jasmine.addAsyncMatchers` همچنان promise برمی‌گردانند، پس همچنان آن‌ها را `await` کنید. لازم نیست `await expect($('#logo')).toBeDisplayed()` را به `expectAsync()` تغییر دهید: `expect` سراسری matcherهای WebdriverIO را خودش به `expectAsync` می‌فرستد. `await expect(1).toBe(1)` همچنان کار می‌کند.

یک assertion همگام ناموفق بدون `await` اکنون باعث شکست spec می‌شود. در v9، این یک promise ردشده بود: اگر چیزی منتظر آن نمی‌ماند، spec می‌توانست موفق شود و فقط یک unhandled rejection در لاگ باقی می‌ماند. پس از ارتقا، به specهایی که شروع به شکست می‌کنند نگاه کنید. آن‌ها در v9 یک شکست پنهان داشتند و راه‌حل در تست یا در برنامه است، نه در فراخوانی `expect`:

```js
it('saves the form', async () => {
    const onSave = jasmine.createSpy('onSave')
    await submitForm(onSave)
    // v9: حتی وقتی `onSave` فراخوانی نشده بود موفق می‌شد
    // v10: وقتی `onSave` فراخوانی نشده باشد شکست می‌خورد
    expect(onSave).toHaveBeenCalled()
})
```

نتیجهٔ یک matcher همگام اکنون `undefined` است، بنابراین `.then()` یا `.catch()` روی آن یک `TypeError` پرتاب می‌کند:

```diff
- expect(total).toBe(3).then(() => log('ok'))
+ expect(total).toBe(3)
+ log('ok')
```

دیگر اثرات این تغییر:

- `oneFailurePerSpec` اکنون spec را در نخستین assertion ناموفق متوقف می‌کند: برای matcher همگام بلافاصله، و برای matcher ناهمگامِ await‌شده هنگامی که promise نهایی شود.
- matcherهای spy در Jasmine بدون `await` کار می‌کنند. در v9، `toHaveBeenCalled`، `toHaveSpyInteractions` و `toHaveNoOtherSpyInteractions` با "Does not take arguments" شکست می‌خوردند و یک spy فراخوانی‌نشده بدون `await` موفق می‌شد.
- `jasmine.addMatchers` دیگر جایگزین نمی‌شود، بنابراین Jasmine دیگر هشدار "Monkey patching detected" را نشان نمی‌دهد.

یک `afterAll` ناموفق اکنون باعث شکست اجرا می‌شود. در v9، reporter hook ناموفق را نشان می‌داد اما اجرا همچنان موفق بود. فایل specی که به این دلیل شروع به شکست می‌کند در v9 یک شکست پنهان داشت: hook را اصلاح کنید.

`toHaveSize` دو معنا دارد. روی یک مقدار WebdriverIO، matcher مربوط به WebdriverIO است و اندازهٔ المنت را بررسی می‌کند: یک المنت، یک آرایهٔ المنت (از جمله نتیجهٔ `$$().filter()`)، یک `Element[]`، یک المنت multi-remote، یک مرورگر، یک browsing context، یک mock، wrapper مربوط به `some()`، یا یک promise مانند `$()` زنجیره‌ای. روی هر مقدار دیگری، matcher مربوط به Jasmine است و طول را بررسی می‌کند. در v9، همیشه matcher مربوط به Jasmine اجرا می‌شد.

```js
expect([1, 2]).toHaveSize(2)                                   // Jasmine، همگام
await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO، ناهمگام
```

typeها از همین قواعد پیروی می‌کنند. `@wdio/jasmine-framework` اکنون `expect` سراسری را با matcherهای Jasmine، به‌علاوهٔ matcherهای WebdriverIO و matcherهای ناهمگام Jasmine که promise برمی‌گردانند، تایپ می‌کند. `expect-webdriverio/jasmine-wdio-expect-async` را از `types` در `tsconfig.json` حذف کنید، زیرا همهٔ matcherها را ناهمگام تایپ می‌کند. اگر `jasmine` وجود ندارد آن را اضافه کنید:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "types": ["node", "@wdio/globals/types", "expect-webdriverio/jasmine-wdio-expect-async", "@wdio/jasmine-framework"]
+        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
     }
 }
```

`expect.oneOf()` و `expect.multiRemote()` اکنون در specهای Jasmine نیز کار می‌کنند. پیش‌تر، در زمان اجرا روی `expect` مربوط به Jasmine وجود نداشتند.

## expect-webdriverio 8 {#expect-webdriverio-8}

`@wdio/globals`، `@wdio/runner` و `@wdio/browser-runner` به `expect-webdriverio` 8 به‌عنوان peer dependency نیاز دارند. در v9، این `expect-webdriverio` 5، 6 یا 7 بود. اگر `package.json` شما `expect-webdriverio` را فهرست کرده است، آن را در همان تغییری که بسته‌های `@wdio/*` را به‌روز می‌کنید به نسخهٔ 8 ارتقا دهید.

`expect-webdriverio` 8 تغییرات ناسازگار خودش را دارد. [راهنمای مهاجرت v7 به v8](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v7-to-v8) آن هر تغییر و جایگزینش را فهرست می‌کند. اگر از `expect-webdriverio` 5 یا 6 می‌آیید، [راهنمای مهاجرت v5 به v6](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v5-to-v6) آن را نیز بخوانید: نسخهٔ 8 APIهایی را که در 5.6.9 تا 6.0.0 منسوخ شده بودند حذف می‌کند. نسخهٔ 7 راهنمای مهاجرت ندارد. این نسخه پشتیبانی multi-remote را اضافه می‌کند و `toMatchSnapshot()` و `toMatchInlineSnapshot()` روی `$$()` اکنون `outerHTML` هر المنت را ذخیره می‌کنند: آن snapshotها را به‌روز کنید. این تغییرات به احتمال زیاد روی یک مجموعهٔ تست اثر می‌گذارند:

- `toHaveText` روی `$$()` المنت‌ها را اندیس به اندیس مقایسه می‌کند. آرایهٔ مورد انتظاری که ترتیبی متفاوت با صفحه داشته باشد شکست می‌خورد. از ترتیب صفحه، `expect.oneOf()` یا `expect.arrayContaining()` استفاده کنید.
- آرایه‌ای از مقادیر مورد انتظار روی یک المنت منفرد باعث شکست `toHaveText`، `toHaveHTML`، `toHaveComputedLabel`، `toHaveComputedRole` و `toHaveElementClass` می‌شود. از `expect.oneOf()` استفاده کنید. برای `toHaveElementClass`، آرایه به معنای «هر یک از این classها را دارد» بود: از `expect.oneOf()` استفاده کنید، یا وقتی المنت باید همهٔ آن‌ها را داشته باشد، برای هر class یک assertion بنویسید.
- یک matcher فهرستی (`expect.arrayContaining()`، `expect.arrayOf()`) روی یک المنت منفرد، یا همراه با `some()`، خطا پرتاب می‌کند. روی `$$()`، مقادیر همهٔ المنت‌ها را یکجا مقایسه می‌کند.
- attribute یا property ناموجود هرگز تطبیق نمی‌یابد، حتی با matcherی که هیچ مقداری را می‌پذیرد، مانند `expect.not.stringContaining()`.
- مقادیر `URL`، `Set`، `Map` و باینری بر اساس محتوایشان مقایسه می‌شوند. assertionی که به اشتباه موفق می‌شد اکنون ممکن است شکست بخورد.
- typeهای کمکی دیگر سراسری نیستند. فایلی که بدون import از `Test`، `TestResult`، `Scenario` یا `WdioCustomMatchers` استفاده کند با `Cannot find name` شکست می‌خورد: از `Frameworks.Test`، `Frameworks.TestResult` و `Frameworks.Scenario` از `@wdio/types` و از `ExpectWebdriverIO.Matchers` استفاده کنید.
- `setFeatureFlags()` و گزینهٔ `featureFlags` حذف شدند.
- این APIهای منسوخ حذف شدند: `setOptions` (از `setDefaultOptions` استفاده کنید)، `getConfig` (از `getDefaultOptions` استفاده کنید)، `matchers` (از `wdioCustomMatchers` استفاده کنید)، `toHaveAttr` (از `toHaveAttribute` استفاده کنید)، `toHaveClass` (از `toHaveElementClass` استفاده کنید)، `toBeRequestedWithResponse()` (از `toBeRequestedWith({ response })` استفاده کنید) و `expect-webdriverio/types` (از `expect-webdriverio/expect-global` استفاده کنید).
- hookهای `beforeAssertion` و `afterAssertion` برای `toBeExisting`، `toBePresent`، `toHaveLink`، `toHaveValue` و `toBeRequested` نام aliasی را که تست فراخوانی کرده دریافت می‌کنند. در v9، آن‌ها نام matcher پشت alias را دریافت می‌کردند، مثلاً `toExist` برای `toBeExisting`.
- روی یک مرورگر multi-remote، نتیجهٔ `$$()` را به `expect` بدهید. یک آرایهٔ ساده مانند `[...elements]` یا `Array.from(elements)` به‌عنوان المنت شناخته نمی‌شود و assertion شکست می‌خورد.

روی یک مرورگر multi-remote، یک assertion همهٔ instanceها را بررسی می‌کند و `expect.multiRemote()` برای هر instance یک مقدار مورد انتظار می‌دهد. [assertionهای Multiremote](/docs/multiremote#assertions) را ببینید.

`autoAssertOnTestEnd: false` اکنون اعمال می‌شود. v9 آن را نادیده می‌گرفت، بنابراین شکست‌های soft assertion همیشه باعث شکست تست می‌شدند. اگر آن را تنظیم می‌کنید، در تست‌های خود `expect.assertSoftFailures()` را فراخوانی کنید، یا گزینه را حذف کنید: در غیر این صورت شکست soft assertion دیگر باعث شکست تست نمی‌شود.

## بسته‌های driver {#driver-packages}

WebdriverIO v10 مرورگرهای Firefox، Edge و Safari را با `geckodriver` 8، `edgedriver` 8 و `safaridriver` 3 راه‌اندازی می‌کند. در v9، از `geckodriver` و `edgedriver` 6 یا 7، و `safaridriver` 1 یا 2 استفاده می‌کرد. WebdriverIO آن‌ها را نصب می‌کند، بنابراین لازم نیست خودتان فهرستشان کنید. اگر `package.json` شما یکی از آن‌ها را فهرست کرده است، آن را در همان تغییری که بسته‌های `@wdio/*` را به‌روز می‌کنید ارتقا دهید.

`geckodriver` و `edgedriver`، `@wdio/logger` را به‌عنوان peer dependency دریافت می‌کنند، بنابراین از طریق logger نصب WebdriverIO شما لاگ می‌نویسند. در v9، `geckodriver` و `edgedriver` نسخهٔ خودشان از `@wdio/logger` را همراه داشتند و آن نسخهٔ دوم فایل لاگ در `outputDir` را خالی می‌کرد. `npm ls @wdio/logger` را اجرا کنید: همهٔ نسخه‌ها باید نسخهٔ 10 باشند. پلاگین یا serviceی که هنوز به نسخهٔ 9 وابسته است همین اثر را دارد.

[یادداشت‌های ارتقای driver](https://github.com/webdriverio/driver#upgrading-to-geckodriver-8-edgedriver-8-and-safaridriver-3) همهٔ تغییرات را فهرست می‌کنند. این تغییرات می‌توانند روی یک پروژهٔ WebdriverIO اثر بگذارند:

- دانلودهای driver از `HTTPS_PROXY` و `HTTP_PROXY` استفاده می‌کنند. در v9، دانلودهای `geckodriver` و `edgedriver` آن‌ها را نادیده می‌گرفتند. اگر در محیط شما proxy تنظیم شده اما CDN مربوط به driver باید مستقیم در دسترس باشد، host آن را به `NO_PROXY` اضافه کنید.
- `geckodriver` دیگر `GECKODRIVER_FILEPATH` را نمی‌خواند. از `GECKODRIVER_PATH` استفاده کنید.
- `wdio:edgedriverOptions` و `wdio:safaridriverOptions`، مانند `wdio:chromedriverOptions`، گزینهٔ `spawnOpts` را می‌پذیرند.

## دانلود مرورگرها {#browser-downloads}

در v9، WebdriverIO فایل‌های zip مربوط به Chrome، Chromium و Chromedriver را خودش استخراج می‌کرد. در v10 از دستور `unzip` سیستم روی Linux و macOS (و `tar.exe` یا PowerShell روی Windows) استفاده می‌کند. imageهای سبک Docker، مانند `node:24-slim`، آن را ندارند: آن را نصب کنید، [Docker](/docs/docker#images-where-webdriverio-downloads-the-browser) را ببینید.

در v9، دانلودهای Chrome، Chromium، Firefox و Chromedriver از `HTTPS_PROXY` و `HTTP_PROXY` استفاده می‌کردند. در v10 فقط زمانی از آن‌ها استفاده می‌کنند که `proxy-agent` در پروژهٔ شما نصب باشد، یا Node.js با `NODE_USE_ENV_PROXY=1` اجرا شود. WebdriverIO وقتی یک متغیر proxy تنظیم شده باشد اما دانلود آن را نادیده بگیرد، هشدار ثبت می‌کند. [Proxy برای دانلود مرورگر و driver](/docs/proxy#proxy-for-browser-and-driver-downloads) را ببینید.

## Proxy با `setGlobalDispatcher` {#proxy-with-setglobaldispatcher}

WebdriverIO v10 از `undici` 8 استفاده می‌کند. در v9، از `undici` 6 استفاده می‌کرد. اگر config شما `setGlobalDispatcher` را از `undici` خودتان فراخوانی می‌کند، آن بسته را به نسخهٔ 8 ارتقا دهید. WebdriverIO dispatcherی را که `undici` 6، یا `undici` 7 قدیمی‌تر از 7.27، تنظیم کند نمی‌بیند: در این صورت درخواست‌هایش بدون هیچ خطایی از آن proxy عبور نمی‌کنند.

## پروفایل Chrome روی Windows {#chrome-profile-on-windows}

در v9، یک worker از testrunner روی Windows، وقتی capabilityهای شما هیچ `--user-data-dir` تنظیم نمی‌کردند، پوشهٔ پروفایل `wdio-chrome-<worker id>-<time>` را در `outputDir` (یا پوشهٔ موقت) به Chrome می‌داد. این پوشه پس از اجرا روی دیسک باقی می‌ماند و دو session از یک worker، مثلاً instanceهای یک worker از نوع multi-remote، می‌توانستند پوشهٔ یکسانی بگیرند.

در v10، WebdriverIO هیچ پوشهٔ پروفایلی اضافه نمی‌کند. ChromeDriver به هر session، حتی پس از `reloadSession()`، پروفایل موقت خودش را در پوشهٔ موقت سیستم می‌دهد، مانند Linux و macOS. برای نگه داشتن یک پروفایل، مثلاً crash dumpهای `Crashpad` آن، `--user-data-dir` خودتان را تنظیم کنید. WebdriverIO هرگز آن را تغییر نمی‌دهد یا حذف نمی‌کند. به هر session پوشهٔ خودش را بدهید: capabilityهای فایل config فقط یک بار توسط launcher خوانده می‌شوند، بنابراین پوشه را در `beforeSession` که در هر worker اجرا می‌شود تنظیم کنید:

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

این پوشه‌ها پس از اجرا روی دیسک باقی می‌مانند: وقتی دیگر به آن‌ها نیاز ندارید حذفشان کنید.

در یک config از نوع multi-remote، `capabilities` برای هر instance یک مدخل دارد: همین کار را برای هر `capabilities[name].capabilities` انجام دهید. با capabilityهای W3C، از `capabilities.alwaysMatch` استفاده کنید.

## Global مربوط به Multi-remote {#multi-remote-global}

global با حروف کوچک `multiremotebrowser` از `@wdio/globals` و همچنین از globalهای `eslint-plugin-wdio` حذف شد. از `multiRemoteBrowser` استفاده کنید.

```diff
- import { multiremotebrowser } from '@wdio/globals'
+ import { multiRemoteBrowser } from '@wdio/globals'
```

## Capabilityها {#capabilities}

`specs` و `exclude` در capabilityها دیگر خوانده نمی‌شوند. از `wdio:specs` و `wdio:exclude` استفاده کنید.

```diff
  capabilities: [{
      browserName: 'chrome',
-     specs: ['./test/specs/chrome/**/*.js'],
-     exclude: ['./test/specs/chrome/skip.js']
+     'wdio:specs': ['./test/specs/chrome/**/*.js'],
+     'wdio:exclude': ['./test/specs/chrome/skip.js']
  }]
```

کلیدهای سطح بالای config همان `specs` و `exclude` باقی می‌مانند. یک فهرست سادهٔ باقی‌مانده روی یک capability فایلی را برای آن capability انتخاب نمی‌کند. در این صورت capability از `specs` و `exclude` سطح بالا استفاده می‌کند.

aliasهای `tunnelIdentifier` و `parentTunnel` از typeهای گزینه‌های Sauce Labs حذف شدند. از `tunnelName` و `tunnelOwner` استفاده کنید.

## `--shard` {#--shard}

`--shard` از یک شروع می‌شود. در v9، `--shard 0/4` هیچ specی اجرا نمی‌کرد و موفق می‌شد و `--shard 0/1` همهٔ specها را اجرا می‌کرد. هر دو اکنون با `the "shard.current" value has to be an integer between 1 and "shard.total"` شکست می‌خورند. یک ماتریس CI با اندیس مبتنی بر صفر باید از 1 تا 4 استفاده کند.

## TypeScript {#typescript}

typeهای `Element`، `MultiRemoteBrowser` و `MultiRemoteElement` که توسط `webdriverio` export می‌شدند حذف شدند. از namespace سراسری `WebdriverIO` استفاده کنید.

```diff
- import type { Element } from 'webdriverio'
- const elem: Element = await $('#foo')
+ const elem: WebdriverIO.Element = await $('#foo')
```

`ChainablePromiseElement` اکنون `then` را اعلان می‌کند و `ChainablePromiseArray`، `then`، `catch` و `finally` را اعلان می‌کند. typeهای زنجیره‌ای مقدار پیش از `await` را توصیف می‌کنند. آن‌ها دیگر با مقدار await‌شده سازگار نیستند:

```ts
let elem: ChainablePromiseElement
elem = await $('h1')
// TS2741: Property 'then' is missing in type 'Element' but required in type 'ChainablePromiseElement'.

let elems: ChainablePromiseArray
elems = await $$('li')
// TS2322: Type 'ElementArray' is not assignable to type 'ChainablePromiseArray'.
```

مقدار await‌شده را با `WebdriverIO.Element` یا `WebdriverIO.ElementArray` تایپ کنید:

```diff
- let elem: ChainablePromiseElement = await $('h1')
- let elems: ChainablePromiseArray = await $$('li')
+ let elem: WebdriverIO.Element = await $('h1')
+ let elems: WebdriverIO.ElementArray = await $$('li')
```

هر دو type زنجیره‌ای اکنون با `T extends PromiseLike<unknown>` تطبیق می‌یابند. یک conditional type که `PromiseLike` را بررسی می‌کند، برای `$()` و `$$()` شاخه‌ای متفاوت با v9 را انتخاب می‌کند. برای مثال، `Awaited<ChainablePromiseElement>` اکنون `WebdriverIO.Element` است و `Awaited<ChainablePromiseArray>` برابر `WebdriverIO.ElementArray` است.

propertyهای یک `$$()` که await نشده تغییر type داده‌اند. آن‌ها بلافاصله، پیش از حل شدن query، در دسترس‌اند، پس آن‌ها را بدون `await` یا `.then()` بخوانید:

| Property | v9 | v10 |
|---|---|---|
| `selector` | `Promise<Selector>` | `Selector \| undefined` |
| `parent` | `Promise<...>` | والد، نه یک promise (ادامه را ببینید) |
| `foundWith` | ندارد | دستوری که فهرست را پیدا کرده، مثلاً `$$` یا `custom$$` |
| `props` | ندارد | آرگومان‌های اضافی آن دستور |

```diff
- const selector = await $$('li').selector
+ const selector = $$('li').selector
```

در یک query زنجیره‌ای مانند `$('form').$$('input')`، تا زمانی که فهرست حل نشده، `parent` همان `$('form')` زنجیره‌ای است و پس از آن المنت حل‌شده است. پیش از استفاده از `parent` به‌عنوان المنت، فهرست را await کنید.

در زمان اجرا، `filter()`، `filterSeries()` و `slice()` روی یک فهرست `$$()` یک فهرست المنت برمی‌گردانند، نه یک آرایهٔ ساده. نتیجه `selector`، `foundWith`، `parent` و `props` فهرست منبع را حفظ می‌کند. در v9، `filter()` یک آرایهٔ سادهٔ بدون این propertyها برمی‌گرداند. typeها هنوز این را نشان نمی‌دهند: `filter()` و `filterSeries()` طوری اعلان شده‌اند که `Promise<WebdriverIO.Element[]>` برگردانند و `slice()` مقدار `WebdriverIO.Element[]` برمی‌گرداند، بنابراین TypeScript هنگام خواندن این propertyها روی نتیجه خطا گزارش می‌دهد.

WebdriverIO برای خود فهرست مشتق‌شده query را دوباره اجرا نمی‌کند: اندیسی فراتر از انتهای آن منتظر تطابق‌های بیشتر نمی‌ماند و هرگز المنتی را که فیلتر کنار گذاشته برنمی‌گرداند. اعضای آن همچنان المنت‌های query منبع هستند، با `selector` و `index` اصلی‌شان. اگر عضوی stale شود، WebdriverIO آن را دوباره از query منبع در همان اندیس دریافت می‌کند که اگر صفحه تغییر کرده باشد ممکن است المنت دیگری باشد. کدی که query یک فهرست را از روی propertyهای فهرست دوباره اجرا می‌کند، مثلاً `parent[foundWith](selector, ...props)`، فهرست کامل را می‌گیرد، نه فهرست فیلترشده را.

بسته‌های منتشرشده `typeScriptVersion` را روی 6.0.3 تنظیم می‌کنند که با نسخهٔ TypeScript که این مخزن با آن کامپایل می‌شود مطابقت دارد.

`browser.mock()`، `URLPattern` مربوط به `urlpattern-polyfill` و `URLPattern` بومی (سراسری در Node.js 24 و تایپ‌شده توسط کتابخانهٔ `dom` در TypeScript 6) را می‌پذیرد.

TypeScript 6 گزینه‌های `"moduleResolution": "node"` و `"baseUrl"` را منسوخ می‌کند و `strict` را پیش‌فرض می‌کند. `create-wdio` اکنون برای پروژه‌های ESM مقدار `"moduleResolution": "bundler"` و برای پروژه‌های CommonJS مقدار `"NodeNext"` را تولید می‌کند. اگر TypeScript را در یک پروژهٔ موجود به‌روز می‌کنید، این گزینه‌ها را در `tsconfig.json` خود تغییر دهید.

برای یک پروژهٔ ESM:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
+        "moduleResolution": "bundler",
         "module": "ESNext"
     }
 }
```

برای یک پروژهٔ CommonJS، مانند `create-wdio`، برای هر دو گزینه از `NodeNext` استفاده کنید:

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

TypeScript 6 همچنین مقدار پیش‌فرض `types` را به `[]` تغییر می‌دهد، بنابراین دیگر همهٔ بسته‌های `@types/*` نصب‌شده را بارگذاری نمی‌کند. اگر `tsconfig.json` شما فهرست `types` ندارد، globalهایی مانند `describe` و `it` در Mocha با `Cannot find name` شکست می‌خورند. بسته‌های typeی را که تست‌هایتان استفاده می‌کنند، مانند `create-wdio`، فهرست کنید. برای مثال، با Mocha:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
+        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
     }
 }
```

`npm create wdio@latest` مقادیر `compilerOptions.target` و `compilerOptions.lib` را `es2024` می‌نویسد. بررسی type آن فایل به TypeScript 5.7 یا جدیدتر نیاز دارد. `tsx` که config و تست‌ها را اجرا می‌کند بررسی type انجام نمی‌دهد، بنابراین compiler قدیمی‌تر فقط زمانی اهمیت دارد که خودتان `tsc` را اجرا کنید.

یک `tsconfig.json` موجود بازنویسی نمی‌شود. config تولیدشده‌ای که config دیگری را extend می‌کند، `target` و `lib` والد را حفظ می‌کند.

در hook مربوط به `afterAssertion`، type مقدار `params.result` اکنون `{ pass, message }` است، همان‌طور که matcherها آن را می‌دهند. در v9، type برابر `{ result, message }` بود، اما `params.result.result` در زمان اجرا همیشه `undefined` بود. `params.result.pass` را بخوانید:

```diff
  afterAssertion (params) {
-     console.log(params.matcherName, params.result.result)
+     console.log(params.matcherName, params.result.pass)
  }
```

`pass` وقتی `true` است که مقدار با مقدار مورد انتظار تطبیق داشته باشد، حتی با `.not`. بنابراین با `.not`، assertion وقتی موفق است که `pass` برابر `false` باشد. hook نمی‌گوید که آیا تست از `.not` استفاده کرده است یا نه.

## hookهای دستور {#command-hooks}

یک دستور المنت hookهای `beforeCommand` و `afterCommand` را یک بار، با آرگومان‌های دستور، اجرا می‌کند. در v9، آن‌ها را 2 یا 3 بار اجرا می‌کرد و نخستین فراخوانی `[]` را به‌عنوان `args` دریافت می‌کرد. دستوری که درون دستور دیگری اجرا می‌شود (مثلاً `getElementText` در `getText`) همچنان جفت hook خودش را دارد. hookها برای تابع رویداد `emit` اجرا نمی‌شوند. hookی که دستورها را می‌شمارد یا زمانشان را اندازه می‌گیرد، هر دستور را یک بار می‌بیند.

برای یک دستور المنت، `beforeCommand` پیش از آنکه WebdriverIO منتظر المنت بماند اجرا می‌شود، بنابراین ممکن است المنت در آن لحظه هنوز وجود نداشته باشد. `afterCommand` پس از انتظار و هر تلاش مجدد، با نتیجه یا خطای آخرین تلاش، اجرا می‌شود. hookی که به المنت پیداشده نیاز دارد از `afterCommand` استفاده می‌کند.

دستوری که با `overwriteCommand()` تغییر داده شده، و یک query زنجیره‌ای روی یک promise (`$('a').$('b')`)، همچنان ممکن است hookها را بیش از یک بار اجرا کنند.

## Reporterها {#reporters}

رویداد `result` مرورگر به‌صورت `client:afterCommand` به reporterها ارسال می‌شود. آن payload و type مربوط به `AfterCommandArgs` دیگر property `name` ندارند. به‌جای آن `command` را بخوانید. دستورهای سفارشی از قبل `command` را ارسال می‌کردند.

```diff
  onAfterCommand(args) {
-     console.log(args.name)
+     console.log(args.command)
  }
```

### reporterهای سفارشی با Cucumber {#custom-reporters-with-cucumber}

در یک اجرای ترتیبی، Cucumber اکنون پس از هر step (یا هر سناریو با `scenarioLevelReporter`) رویداد `test:end` را ارسال می‌کند، بنابراین `onTestEnd` مانند Mocha و Jasmine اجرا می‌شود. تلاشی از یک سناریو که Cucumber با `scenarioLevelReporter` دوباره اجرا می‌کند با `onTestRetry` پایان می‌یابد و `onTestEnd` دریافت نمی‌کند. کار خود برای یک تست را در `onTestEnd` و برای چنین تلاشی را در `onTestRetry` به پایان برسانید. reporterی که این کار را به دلیل اینکه Cucumber رویداد `onTestEnd` را ارسال نمی‌کرد، هم در `onTestPass` یا `onTestFail` و هم در `onTestEnd` انجام می‌دهد، اکنون آن را 2 بار انجام می‌دهد.

stepی که در تلاشی شکست می‌خورد که Cucumber دوباره اجرایش می‌کند، اکنون `onTestRetry` را فراخوانی می‌کند، نه `onTestFail` را. WebdriverIO پیش از فراخوانی `onSuiteRetry`، آن تلاش را از `this.counts` حذف می‌کند. [Reporter سفارشی](/docs/customreporter) را ببینید.

### Allure {#allure}

`addEnvironment(name, value)` در `@wdio/allure-reporter` حذف شد. هیچ اثری نداشت. ردیف‌های environment را با [`reportedEnvironmentVars`](/docs/allure-reporter) در گزینه‌های Allure reporter تنظیم کنید.

### JSON reporter {#json-reporter}

`state.failed` فقط آخرین تلاش یک تست تکرارشده را می‌شمارد. در v9، هر تلاش ناموفق را می‌شمرد. با `retries` در Mocha، `retry` در Cucumber همراه با `scenarioLevelReporter` و `retry` در Vitest، تلاش‌های قبلی با `state: 'failed'` و `retried: true` در `suites[].tests` باقی می‌مانند: وقتی اسکریپت شما تست‌ها را می‌شمارد از آن‌ها صرف‌نظر کنید. با `retry` در Cucumber در سطح step، تلاش‌های قبلی در فایل نیستند. با Vitest، hook یک تلاش تکرارشده، و hookی که خطایش همان شکست تستش است، در `state.failed` شمرده نمی‌شوند.

### JUnit reporter {#junit-reporter}

در یک اجرای multi-remote، `classname` یک test case و property مربوط به `capabilities` هر instance و مرورگرش را نام می‌برند، مثلاً `chromeA-chrome_155_0_8059_85_mac+chromeB-chrome_155_0_8059_85_mac.a_test_case`. در v9، این بخش خالی بود (`.a_test_case`). فیلترهای مبتنی بر این مقادیر را به‌روز کنید. تاریخچهٔ این تست‌ها در ابزار CI شما یک بار از نو شروع می‌شود.

### Cucumber JSON reporter {#cucumber-json-reporter}

`wdio-cucumberjs-json-reporter` با نام [`@wdio/cucumberjs-json-reporter`](/docs/cucumberjs-json-reporter) به مخزن WebdriverIO منتقل شد. بستهٔ community فقط برای v9 است: `@wdio/reporter` 9 و `@wdio/logger` 9 را نصب می‌کند.

```sh
npm uninstall wdio-cucumberjs-json-reporter
npm install @wdio/cucumberjs-json-reporter --save-dev
```

`reporters: ['cucumberjs-json']` بدون تغییر می‌ماند: WebdriverIO برای آن نام `@wdio/cucumberjs-json-reporter` را بارگذاری می‌کند. importها را در فایل‌های step خود جایگزین کنید:

```diff
- import cucumberJson from 'wdio-cucumberjs-json-reporter'
+ import cucumberJson from '@wdio/cucumberjs-json-reporter'
```

گزینه‌ها همان‌ها هستند. فایل‌های JSON دقیق‌تر از قالب Cucumber JSON پیروی می‌کنند. ابزارها و اسکریپت‌هایی را که آن‌ها را می‌خوانند بررسی کنید:

- `id` سناریو، مانند قالب Cucumber JSON، `<feature id>;<scenario id>` است و برای سناریویی درون یک `Rule:`، `<feature id>;<rule id>;<scenario id>` است. پیش‌تر، بخش‌ها جداکننده نداشتند.
- `id` مربوط به feature، مانند قالب Cucumber JSON، کاراکترهایی مانند `:` و `/` را حفظ می‌کند (فقط فاصله‌ها به `-` تبدیل می‌شوند). نام فایل‌های JSON تغییر نمی‌کند، اما بخش feature بیش از 200 بایت (مثلاً با کاراکترهای غیر ASCII زیاد) بریده می‌شود و با یک hash پایان می‌یابد (Linux در نام فایل 255 بایت مجاز می‌داند)، و نام دستگاهی در Windows مانند `con` با `_` شروع می‌شود.
- `keyword` مربوط به feature و سناریو، مانند قالب Cucumber JSON، همان کلیدواژه‌های فایل است، مثلاً `Scenario Outline` یا `Fonctionnalité`. پیش‌تر، همیشه `Feature` و `Scenario` بودند.
- سناریوها و stepها یک `line` دارند.
- tagها، مانند قالب Cucumber JSON، به شکل `{ name, line }` هستند؛ tagهای یک سناریو خط فایل feature را می‌گیرند. پیش‌تر، آن‌ها اشیای داخلی Cucumber با `location`، `id` یا `astNodeId` (تصادفی در هر اجرا) بودند و tagهای یک سناریو خط نداشتند.
- hookها stepهایی با `hidden: true` و بدون `name` هستند. پیش‌تر، یک hook دارای `name` خالی بود.
- آرگومان doc string به شکل `{ content, line }` است. پیش‌تر، متن doc string بود.
- hookی که Cucumber از آن صرف‌نظر می‌کند (پس از یک hook ناموفق، یا hookی که `'skipped'` برمی‌گرداند) وضعیت `skipped` دارد و hookی که `'pending'` برمی‌گرداند وضعیت `pending` دارد، مانند قالب Cucumber JSON. پیش‌تر، `passed` بودند.
- وضعیت یک step مبهم، مانند قالب Cucumber JSON، `ambiguous` است و `error_message` آن تعریف‌های step منطبق را فهرست می‌کند. پیش‌تر، `skipped` بدون دلیل بود، یا با `cucumberOpts.failAmbiguousDefinitions`، `failed` بود.
- وضعیت یک step تعریف‌نشده `undefined` است. پیش‌تر، `failed` بود، یا با `cucumberOpts.ignoreUndefinedDefinitions`، `pending` بود.
- سناریویی که Cucumber دوباره اجرا می‌کند (`cucumberOpts.retry`) فقط stepهای آخرین تلاشش را دارد. پیش‌تر، stepهای همهٔ تلاش‌ها را داشت.
- با `cucumberOpts.tagsInTitle`، نام‌های feature و سناریو، idها و نام فایل‌ها tag ندارند.
- وقتی یک worker چند فایل feature اجرا می‌کند (specهای گروه‌بندی‌شده)، reporter برای هر feature یک فایل می‌نویسد. پیش‌تر، همهٔ سناریوها به فایل نخستین feature می‌رفتند.
- در یک session از نوع multi-remote، metadata از نخستین instance می‌آید.

این موارد پیش‌تر وجود نداشتند یا نادرست بودند: stepهای `*`، کلیدواژهٔ stepهای `But`، پیوست‌های hook مربوط به `before` در WebdriverIO، شیئی که به‌صورت `text/plain` پیوست شده (اکنون متن JSON است، نه `[object Object]`)، و رشتهٔ JSONی که به‌صورت `application/json` پیوست شده (همان‌طور که هست باقی می‌ماند و دوباره کدگذاری نمی‌شود). کلیدواژه‌های step از header `# language:` فایل feature و سپس از `cucumberOpts.language` پیروی می‌کنند (گزینهٔ `language` در reporter فقط زمانی که `cucumberOpts.language` تنظیم نشده باشد). با `cucumberOpts.scenarioLevelReporter: true`، reporter هیچ فایلی نمی‌نویسد و یک هشدار ثبت می‌کند: این قالب به stepها نیاز دارد.

### Video reporter {#video-reporter}

`wdio-video-reporter` با نام [`@wdio/video-reporter`](/docs/video-reporter) به مخزن WebdriverIO منتقل شد. بستهٔ community فقط برای v9 است: `@wdio/reporter` 9 و `@wdio/logger` 9 را نصب می‌کند.

```sh
npm uninstall wdio-video-reporter
npm install @wdio/video-reporter --save-dev
```

بستهٔ community خودش ffmpeg را نصب می‌کرد. `@wdio/video-reporter` این کار را نمی‌کند: روی هر ماشینی که تست‌ها را اجرا می‌کند، از جمله در CI و در imageهای Docker، [ffmpeg را نصب کنید](/docs/video-reporter#install-ffmpeg)، یا گزینهٔ `ffmpegPath` یا متغیر محیطی `FFMPEG_PATH` را تنظیم کنید. بدون ffmpeg، reporter یک هشدار ثبت می‌کند و ویدیویی نمی‌سازد.

```sh
brew install ffmpeg                                         # macOS
sudo apt-get update && sudo apt-get install -y ffmpeg       # Ubuntu, Debian
winget install --id Gyan.FFmpeg -e                          # Windows
```

`reporters: ['video']` بدون تغییر می‌ماند: WebdriverIO برای آن نام `@wdio/video-reporter` را بارگذاری می‌کند. importهای `wdio-video-reporter` را با `@wdio/video-reporter` جایگزین کنید. گزینه‌ها همان‌ها هستند، با این تغییرات:

- `snapshotCommands` از آخرین بخش endpointهای W3C WebDriver استفاده می‌کند. پیش‌فرض قدیمی نام‌های JSON Wire Protocol مانند `buttonup`، `moveto`، `keys` یا `accept_alert` را نیز فهرست می‌کرد. این نام‌ها هرگز با یک دستور v10 تطبیق نمی‌یابند. از نام‌های [فهرست پیش‌فرض](/docs/video-reporter#snapshotcommands) استفاده کنید، مثلاً `actions`، `value` یا `accept`.
- در یک session از نوع WebDriver BiDi، reporter پس از `url`، `back`، `forward`، `refresh` و `actions` نیز یک frame می‌گیرد.
- در یک session از نوع WebDriver BiDi، reporter frameها را با WebDriver BiDi می‌گیرد و دستور بعدی منتظر frame دستور قبلی می‌ماند (حدود 50 تا 70 میلی‌ثانیه در Chrome)، تا هر frame صفحهٔ دستور خودش را نشان دهد. پیش‌تر، در Chrome، یک screenshot در آغاز یک navigation از نوع WebDriver BiDi می‌توانست تست را 10 ثانیه منتظر نگه دارد.
- در یک session از نوع multi-remote، فقط دستورهای نخستین instance یک frame می‌گیرند. پیش‌تر، دستورهای هر instance یک frame از نخستین instance می‌گرفتند.
- یک دستور `GET` فقط صفحه را می‌خواند، بنابراین جز با `recordAllActions` هیچ frameی نمی‌دهد. پیش‌تر، `getUrl`، `getSize` یا `getValue` یک frame می‌دادند، زیرا آخرین بخش endpoint آن‌ها (`url`، `rect`، `value`) در `snapshotCommands` است.
- تاریخ در نام فایل‌های ویدیو روی هر ماشینی `YYYY-MM-DD--HH-MM-SS-mmm` است. پیش‌تر، از locale ماشین استفاده می‌کرد.
- `videoFormat` مقادیر `webm` (پیش‌فرض) و `mp4` را می‌پذیرد. پیش‌تر، `videoFormat: 'default'` ویدیوهای mp4 می‌ساخت؛ اکنون یک هشدار ثبت می‌کند و ویدیوهای webm می‌سازد. از `videoFormat: 'mp4'` استفاده کنید.
- با Allure reporter، تستی که ویدیو ندارد دیگر پیوست ویدیوی خالی نمی‌گیرد.

### HTML reporter {#html-reporter}

`wdio-html-nice-reporter` با نام [`@wdio/html-reporter`](/docs/html-reporter) به مخزن WebdriverIO منتقل شد. بستهٔ قدیمی فقط برای v9 است.

```sh
npm uninstall wdio-html-nice-reporter
npm install @wdio/html-reporter --save-dev
```

نام reporter برابر `html` است. نام را در `reporters` و importها تغییر دهید:

```diff
- import { ReportAggregator } from 'wdio-html-nice-reporter'
+ import { ReportAggregator } from '@wdio/html-reporter'

  reporters: [
-     ['html-nice', { outputDir: './reports/html-reports/' }]
+     ['html', { outputDir: './reports/html-reports/' }]
  ]
```

گزینه‌ها همان‌ها هستند. این موارد را نیز تغییر دهید:

- `ReportEvents` از `@wdio/html-reporter` می‌آید. تست‌هایی که هنوز از `@rpii/wdio-report-events` استفاده می‌کنند کار می‌کنند، زیرا هر دو رویدادهای یکسانی ارسال می‌کنند.
- اسکریپت خط فرمان `node_modules/@wdio/html-reporter/build/makeReport.js` است. پیش‌تر `node_modules/wdio-html-nice-reporter/lib/makeReport.js` بود.
- با Cucumber، گزارش سناریوها را می‌شمارد، نه stepها را، و فقط آخرین تلاش یک سناریوی تکرارشده را می‌شمارد.
- اسکریپت `makeReport.js` وقتی گزارش کاملی نسازد با کد خروج 1 پایان می‌یابد، بنابراین یک step در CI اکنون ممکن است شکست بخورد. پیش‌تر، همیشه با 0 پایان می‌یافت. اکنون از آرگومان پوشهٔ خود استفاده می‌کند، عنوان گزارش را به‌عنوان آرگومان سوم می‌گیرد و وقتی `CI` تنظیم شده باشد هیچ مرورگری باز نمی‌کند.
- فایل‌های JSON هیچ اطلاعات احراز هویتی ندارند. `info` فقط فیلدهایی را که گزارش استفاده می‌کند نگه می‌دارد و `info.capabilities` فقط نام مرورگر، پلتفرم و دستگاه را نگه می‌دارد. suiteها `hooksAndTests` ندارند و `info.retry` تلاش مربوط به فایل spec است. اسکریپت‌هایی را که این فایل‌ها را می‌خوانند بررسی کنید.

## `$` سخت‌گیرانه است {#-is-strict}

`$` اکنون نمایانگر __دقیقاً یک__ المنت است. اگر selector به بیش از یک المنت حل شود، دستور به‌جای استفادهٔ بی‌صدا از نخستین تطابق، یک `StrictSelectorError` پرتاب می‌کند:

```js
// v9 — روی نخستین دکمه کلیک می‌کند، حتی اگر 12 دکمه وجود داشته باشد
await $('button').click()

// v10
await $('button').click()
// StrictSelectorError: strict mode violation: `$("button")` resolved to 12 elements, expected 1.
// Use `$$("button")` to work with all matches, `$$("button")[0]` if you explicitly want the first one,
// or narrow down the selector so it matches a single element.
```

این با [locatorهای Playwright](https://playwright.dev/docs/locators#strictness) هماهنگ است. Cypress متفاوت است: queryهای آن ممکن است به چند المنت حل شوند و این دستورهای action مانند [`.click()`](https://docs.cypress.io/api/commands/click#Click-all-elements-with-id-starting-with-btn) هستند که به‌طور پیش‌فرض subject چندالمنتی را رد می‌کنند. selectorی که بی‌صدا به چند المنت حل می‌شود تقریباً همیشه یک باگ پنهان است: امروز موفق می‌شود و به محض اینکه کسی دکمهٔ دومی به صفحه اضافه کند با المنت اشتباه تعامل می‌کند.

این قاعده برای هر مرحله از یک زنجیره (`$('form').$('input')`) و برای هر نوع selectorی که `$` می‌پذیرد اعمال می‌شود — selectorهای رشته‌ای (از جمله آن‌هایی که از shadow DOM عبور می‌کنند)، توابع JS، selectorهای موبایل و ارجاع‌های strategy سفارشی.

### آنچه تغییر نکرد {#what-did-not-change}

- `$$` همچنان صفر یا چند المنت برمی‌گرداند.
- دستورهای کمکی اختصاصی `custom$`، `shadow$` و `react$` سخت‌گیرانه نیستند — همچنان نخستین تطابق خود را برمی‌گردانند، همان‌طور که همتایان `$$` آن‌ها.
- selectorی که با هیچ چیزی تطبیق نیابد همچنان یک المنت با حل تنبل (lazily-resolved) برمی‌گرداند، بنابراین `waitForExist` و [انتظار خودکار](/docs/autowait) مانند قبل رفتار می‌کنند.
- ارسال یک ارجاع المنت، مثلاً `$(await browser.getActiveElement())`، همیشه به یک گره اشاره می‌کند و هرگز بررسی نمی‌شود.

### چگونه مجموعهٔ تست خود را بازبینی کنید {#how-to-audit-your-suite}

برای این مورد codemod وجود ندارد: فقط شما می‌توانید بگویید تطابق دوم یک باگ است یا عمدی. دو رویکرد عملی:

1. __مجموعهٔ تست خود را اجرا کنید.__ هر تخطی همراه با selector و تعداد تطابق‌ها خطا پرتاب می‌کند که معمولاً برای اصلاح فوری کافی است.
2. __selectorهای گسترده را از پیش بررسی کنید.__ برای هر `$(...)` عمومی در page objectهای خود، چاپ کنید که واقعاً با چند المنت تطبیق دارد:

   ```js
   console.log(await $$('button').length) // 12 → `$('button')` بیش از حد گسترده است
   ```

سپس یا selector را محدودتر کنید — ترجیحاً به سمت queryی که کاربرمحور است، مانند `$('button=Submit')` یا `$('aria/Submit')`، [Selectorها](/docs/selectors) را ببینید — یا به‌صراحت بگویید که نخستین تطابق را می‌خواهید:

```js
await $('button[type="submit"]').click()
// ...یا، اگر واقعاً منظورتان همان نخستین مورد است
await $$('button')[0].click()
```

### غیرفعال کردن {#opting-out}

برای یک query منفرد:

```js
await $('button', { strict: false }).click()
```

برای کل یک پروژه، بازگرداندن رفتار v9:

```js title="wdio.conf.js"
export const config = {
    // ...
    strictSelectors: false
}
```

یک المنت به خاطر می‌سپارد که چگونه query شده است، بنابراین دریافت مجدد آن — پس از یک stale element reference، یا از طریق `waitForExist` — سخت‌گیری فراخوانی اصلی را حفظ می‌کند.

:::info

در پشت صحنه، یک `$` سخت‌گیرانه به‌جای `findElement` یک درخواست `findElements` ارسال می‌کند، زیرا شمردن تطابق‌ها تنها راه اعمال این قاعده است. در هر دو حالت این فقط یک رفت‌وبرگشت است، اما برای serviceهای سفارشی و mockهای WebDriver که بر اساس دستور `findElement` کار می‌کنند قابل مشاهده است.

:::

## selectorهای متن لینک {#link-text-selectors}

در یک session از نوع WebDriver BiDi، `=text` و `*=text` اکنون مانند WebDriver Classic فقط با لینک‌ها تطبیق می‌یابند. در v9، در یک session از نوع BiDi، با المنت‌های دیگر نیز تطبیق می‌یافتند، مثلاً یک `<button>` با آن متن. چنین selectorی اکنون هیچ المنتی پیدا نمی‌کند. برای المنت دیگر، tag آن را نام ببرید یا از نام دسترس‌پذیر (accessible name) آن استفاده کنید:

```diff
- await $('=Save').click()
+ await $('button=Save').click()

- await $('*=Sav').click()
+ await $('button*=Sav').click()
```

`aria/Save` نیز کار می‌کند. [Selectorها](/docs/selectors) را ببینید.

## فهرست‌های المنت پیش از `await` {#element-lists-before-await}

از v10، `$$()` یک [`ElementArray`](/docs/api/browser/$$) برمی‌گرداند: یک آرایهٔ واقعی که می‌توانید آن را `await` کنید. در v9، یک `$$()` که await نمی‌کردید یک promise بود.

| `$$('li')` پیش از `await` | v9 | v10 |
| --- | --- | --- |
| `instanceof Promise` | `true` | `false` |
| `Array.isArray()` | `false` | `true` |
| `then`، `catch`، `finally` | تابع | تابع، تا زمانی که فهرست بارگذاری شود |

تا زمانی که فهرست بارگذاری نشده، `length` یک promise است و `[...list]`، `Array.from(list)` و `for...of` خطای `Cannot synchronously iterate over an element list that has not resolved yet` را پرتاب می‌کنند.

همین برای `custom$$`، `shadow$$` و `react$$`، و برای `$$()` روی یک مرورگر multi-remote نیز صادق است. یک `$()` که await نکرده‌اید همچنان یک promise است.

`await` همان فهرست را، بارگذاری‌شده و بدون `then`، می‌دهد. سپس `length` یک عدد است و `for...of`، `[...list]` و `Array.from()` کار می‌کنند. پیش از `await`، می‌توانید از `for await`، یک اندیس (`$$('li')[0]`)، `at()`، `slice()` و متدهای پیمایش ناهمگام (`map`، `filter`، `forEach`، ...) استفاده کنید. این متدها یک promise می‌دهند: پیش از خواندن یک اندیس، نتیجهٔ `filter()` را `await` کنید.

اندیسی فراتر از انتهای یک فهرست `$$(selector)`، حتی پس از `await`، `undefined` نیست. المنتی است که منتظر می‌ماند تا فهرست به آن اندیس برسد، همان‌طور که `$$('li')[5]` پیش از `await` رفتار می‌کند: `isExisting()` مقدار `false` می‌دهد و دستوری مانند `getText()` خطای `Index out of bounds` پرتاب می‌کند، هر دو پس از `waitforTimeout`. در v9، `(await $$('li'))[5]` برابر `undefined` بود. بنابراین `if (list[5])` همیشه درست است و `list.at(5)` هرگز `undefined` نیست. اندیس را با `length` که منتظر نمی‌ماند مقایسه کنید:

```diff
  const list = await $$('li')
- if (list[5]) {
+ if (list.length > 5) {
```

پس از `await`، یک اندیس منفی، و فهرستی از `slice()` یا `filter()`، فراتر از انتها `undefined` می‌دهند. پیش از `await`، `list[i]` با یک اندیس صحیح 0 یا بیشتر، و `at()`، یک promise می‌دهند که همیشه truthy است.

کدی که مقداری را فقط وقتی یک `Promise` است await می‌کند، یا `length` را بدون `await` می‌خواند، خطا پرتاب نمی‌کند. بلکه یک promise را به‌عنوان طول می‌خواند: `list.length > 0` و حلقه‌ای مانند `for (let i = 0; i < list.length; i++)` مقدار `false` می‌بینند، اما `if (list.length)` و `list.length !== 0` مقدار `true` می‌بینند. همیشه مقدار را `await` کنید. `await` روی مقداری که از قبل بارگذاری شده همان مقدار را می‌دهد:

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

## امضاهای قدیمی دستورها {#legacy-command-signatures}

v9 همچنان شکل‌های موقعیتی قدیمی‌تر را می‌پذیرفت و هشدار می‌داد. v10 فقط شیء options را می‌پذیرد.

[codemod](https://github.com/webdriverio/codemod) نسخهٔ v10، `addCommand` و `overwriteCommand` را وقتی آرگومان سوم boolean باشد، `getHTML(true)` و `getHTML(false)`، و `getCookies` را وقتی فیلتر یک رشته یا آرایه‌ای تک‌عضوی باشد بازنویسی می‌کند. فراخوانی `getCookies` با بیش از یک نام بدون تغییر می‌ماند، زیرا هر فیلتر با یک نام تطبیق می‌یابد.

ابتدا codemod را نصب کنید. WebdriverIO به آن وابسته نیست.

```sh
npm install jscodeshift @wdio/codemod
npx jscodeshift -t ./node_modules/@wdio/codemod/v10 ./e2e/
```

برای فایل‌های TypeScript از `--parser=tsx` استفاده کنید.

### `addCommand` و `overwriteCommand` {#addcommand-and-overwritecommand}

```diff
- browser.addCommand('myFn', fn, true)
+ browser.addCommand('myFn', fn, { attachToElement: true })

- browser.overwriteCommand('click', fn, true)
+ browser.overwriteCommand('click', fn, { attachToElement: true })
```

آرگومان سوم boolean یک خطای TypeScript است. در زمان اجرا این خطا را پرتاب می‌کند:

```
Passing a boolean as the third argument to `addCommand` was removed in WebdriverIO v10. Use `addCommand(name, fn, { attachToElement: true })`.
```

`proto` و `instances` نیز به همان شیء options تعلق دارند. برای افزودن یک دستور به مرورگر، آرگومان سوم را حذف کنید.

### `getCookies` {#getcookies}

فیلترهای رشته‌ای و آرایهٔ رشته‌ای رد می‌شوند. یک [شیء فیلتر cookie](https://w3c.github.io/webdriver-bidi/#type-storage-CookieFilter) ارسال کنید. هر فراخوانی یک نام را فیلتر می‌کند؛ برای نام دیگر دوباره آن را فراخوانی کنید.

```diff
- await browser.getCookies('session')
- await browser.getCookies(['session', 'auth'])
+ await browser.getCookies({ name: 'session' })
+ await browser.getCookies({ name: 'auth' })
```

`getCookies()` بدون آرگومان همچنان همهٔ cookieهای قابل مشاهده برای صفحه را برمی‌گرداند.

### `getHTML` {#gethtml}

```diff
- await $('h1').getHTML(false)
+ await $('h1').getHTML({ includeSelectorTag: false })
```

`getHTML()` بدون آرگومان همچنان tag خود المنت را شامل می‌شود.

### `newWindow` {#newwindow}

`windowName` و `windowFeatures` حذف شده‌اند. آن‌ها فقط در WebDriver Classic اعمال می‌شدند. دستور همچنان `type` را می‌پذیرد:

```diff
- await browser.newWindow('https://webdriver.io', {
-     windowName: 'WebdriverIO window',
-     windowFeatures: 'width=420,height=230,resizable,scrollbars=yes,status=1',
- })
+ await browser.newWindow('https://webdriver.io', { type: 'window' })
```

برای باز کردن یک tab از `type: 'tab'` استفاده کنید.

در یک session از نوع WebDriver BiDi، `newWindow()` [browsing context](/docs/api/browsingContext) جدید را برمی‌گرداند و به آن سوئیچ نمی‌کند. در v9 سوئیچ می‌کرد. بنابراین `browser.closeWindow()` پس از `newWindow()` اکنون tab نخست را می‌بندد، نه tab جدید را. دستورهای مربوط به tab جدید را روی contextی که `newWindow()` برمی‌گرداند اجرا کنید و آن را با `closeWindow()` روی همان context ببندید:

```diff
- await browser.newWindow('https://webdriver.io', { type: 'tab' })
- console.log(await browser.getTitle())
- await browser.closeWindow()
+ const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })
+ console.log(await tab.getTitle())
+ await tab.closeWindow()
```

در TypeScript، type نتیجه `WebdriverIO.BrowsingContext | { handle, type }` است، زیرا یک session از نوع WebDriver Classic، handle پنجره را برمی‌گرداند. در یک session از نوع BiDi، آن را محدود کنید: `await browser.newWindow(url, { type: 'tab' }) as WebdriverIO.BrowsingContext`.

مرورگر روی tab نخست باقی می‌ماند. فراخوانی `switchWindow()` را که به آن بازمی‌گشت حذف کنید: `switchWindow` در یک session از نوع BiDi خطا پرتاب می‌کند. برای مدل browsing context، [`switchToFrame`](#switchtoframe) را ببینید.

### `startActivity` {#startactivity}

فقط شیء options پذیرفته می‌شود. `appWaitPackage`، `appWaitActivity` و `optionalIntentArguments` حذف شده‌اند. آن‌ها فقط در endpoint حذف‌شدهٔ HTTP در Appium اعمال می‌شدند. `mobile: startActivity` آن‌ها را نمی‌پذیرد و ارسالشان خطا پرتاب می‌کند.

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

## دستورهای حذف‌شده {#removed-commands}

`browser.throttle` و دستورهای منسوخ `touchAction` حذف شده‌اند.

| v9 | v10 |
| --- | --- |
| `browser.throttle('Regular3G')` | [`browser.throttleNetwork('Regular3G')`](/docs/api/browser/throttleNetwork) |
| `browser.touchAction(...)` / `element.touchAction(...)` | [Actions API](/docs/api/browser/action) با یک pointer لمسی، یا دستورهای موبایل [`tap`](/docs/api/mobile/tap) و [`swipe`](/docs/api/mobile/swipe) |

یک حرکت لمسی با Actions API:

```js
await browser.action('pointer', { parameters: { pointerType: 'touch' } })
    .move({ x: 100, y: 500 })
    .down()
    .move({ x: 100, y: 100, duration: 300 })
    .up()
    .perform()
```

## `setValue` روی inputهای date، time، range و color {#setvalue-on-date-time-range-and-color-inputs}

روی یک input از نوع `range`، `date`، `datetime-local`، `month`، `week`، `time` یا `color`، `setValue` اکنون مقدار را مستقیماً تنظیم می‌کند و فقط رویدادهای `input` و `change` را اجرا می‌کند. در v9، input را پاک می‌کرد و کلیدها را تایپ می‌کرد، بنابراین قالب تاریخ از locale مرورگر پیروی می‌کرد.

مقدار را با قالب input ارسال کنید. مقداری که مرورگر نتواند تجزیه کند خطای `The browser rejected the value "<value>" for this input, which keeps its previous value.` را پرتاب می‌کند، و یک مقدار خالی روی input از نوع range نیز همین‌طور:

```diff
- await $('input[type="date"]').setValue('10/04/2026')
+ await $('input[type="date"]').setValue('2026-10-04')
```

برای تاریخ از `2026-10-04`، برای زمان از `14:30`، برای رنگ از `#rrggbb` و برای range از یک عدد استفاده کنید. برنامه یا تستی که روی این inputها منتظر رویدادهای کلید است هیچ رویدادی دریافت نمی‌کند.

## `uploadFile` {#uploadfile}

`browser.uploadFile()` حذف شده است. این دستور یک فایل محلی را zip می‌کرد و آن را به endpoint `file` در Selenium ارسال می‌کرد که بخشی از WebDriver یا WebDriver BiDi نیست. یک input فایل را با [`element.setFiles()`](/docs/api/element/setFiles) تنظیم کنید.

```diff
- const remotePath = await browser.uploadFile('/path/to/file.png')
- await $('#file-upload').setValue(remotePath)
+ await $('#file-upload').setFiles('/path/to/file.png')
+ await $('#file-upload').setFiles(['/path/to/a.png', '/path/to/b.png'])
```

`setFiles` به یک session از نوع BiDi نیاز دارد. مسیرها توسط مرورگر باز می‌شوند. مسیر نسبی نسبت به `process.cwd()` حل می‌شود. staging فایل در Selenium Grid بخشی از v10 نیست. مجموعهٔ تستی که برای ارسال بایت‌ها به یک node به `uploadFile` وابسته بود، باید فایل را جایی قرار دهد که مرورگر بتواند آن را بخواند و سپس `setFiles` را فراخوانی کند.

در یک session کلاسیک محلی، `element.setValue('/local/path')` همچنان مسیری را تایپ می‌کند که مرورگر محلی از قبل می‌تواند ببیند. endpoint خام Selenium برای کاربران Grid که مستقیماً آن را فراخوانی می‌کنند همچنان `browser.file()` است.

## `executeAsync` {#executeasync}

`browser.executeAsync` و `element.executeAsync` حذف شده‌اند. یک تابع `async` به [`execute`](/docs/api/browser/execute) بدهید. مقدار بازگشتی تابع، از جمله یک promise بازگشتی، نتیجهٔ دستور است. timeout مربوط به `script` همچنان اعمال می‌شود، حتی در یک session از نوع WebDriver BiDi: اسکریپتی که بیشتر طول بکشد با خطای `script timeout` شکست می‌خورد. برای timeout از نوع `script` طولانی‌تر از [`bidiResponseTimeout`](/docs/configuration#bidiresponsetimeout) (به‌طور پیش‌فرض 180 ثانیه)، هر دو را افزایش دهید.

```ts
const result = await browser.execute(async (a, b) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    return a + b
}, 1, 2)
```

callback مربوط به `done` در WebDriver را کنار بگذارید. اسکریپت رشته‌ای که آن callback را به‌عنوان آخرین آرگومانش انتظار داشت، باید به‌جای آن یک promise برگرداند. در زمان اجرا، `executeAsync` یک تابع نیست.

## `switchToFrame` {#switchtoframe}

`browser.switchToFrame` دیگر یک دستور عمومی نیست.

در یک session از نوع WebDriver BiDi، `switchFrame` و `switchWindow` خطا پرتاب می‌کنند. یک tab، یک پنجره و یک frame، یک `WebdriverIO.BrowsingContext` هستند که شما نگه می‌دارید. `browser.url()` در context سطح بالای اولیهٔ session پیمایش می‌کند و آن را برمی‌گرداند. `browser.newWindow()` context جدید را برمی‌گرداند و به آن سوئیچ نمی‌کند. `context.frame()` یک frame فرزند را برمی‌گرداند. `context.parent` همان frameی است که آن را از آن باز کرده‌اید.

```ts
const page = await browser.url('https://example.com')
const other = await browser.newWindow('https://webdriver.io', { type: 'tab' })
console.log(await page.getTitle())
const frame = await page.frame('iframe')
console.log(await frame.$('h1').getText())
const pages = await browser.browsingContexts()
```

`context.url` رشتهٔ URL سند است. یک context نگه‌داشته‌شده را با `context.navigate(url)` پیمایش کنید. metadata بارگذاری از `browser.url()` در `context.request` است.

در یک session کلاسیک، همچنان `switchFrame` را با یک المنت، یا `null` برای frame بالایی، فراخوانی کنید. یک رشته یا تابع در آنجا رد می‌شود.

```diff
- await browser.switchToFrame(await $('iframe'))
- await browser.switchToFrame(null)
+ await browser.switchFrame($('iframe'))
+ await browser.switchFrame(null)
```

## `setTimeout` {#settimeout}

کلید `page load` در JSON Wire Protocol رد می‌شود. از `pageLoad` استفاده کنید.

```diff
- await browser.setTimeout({ 'page load': 10000 })
+ await browser.setTimeout({ pageLoad: 10000 })
```

`implicit` و `script` تغییری نکرده‌اند.

## دسترسی به instanceهای Multi-remote {#multi-remote-instance-access}

یک مرورگر multi-remote دیگر هر session را به‌عنوان property جداگانه ذخیره نمی‌کند. همین برای یک المنت multi-remote نیز صادق است. `getInstance` و `select` روش‌های دسترسی به یک session هستند.

```diff
- await browser.myChromeBrowser.url('https://webdriver.io')
- await (await browser.$('button')).myChromeBrowser.click()
+ await browser.getInstance('myChromeBrowser').url('https://webdriver.io')
+ await (await browser.$('button')).getInstance('myChromeBrowser').click()
```

یک augmentation در TypeScript که `myChromeBrowser: WebdriverIO.Browser` را به `WebdriverIO.MultiRemoteBrowser` اضافه می‌کند، دیگر با هیچ property زمان اجرا مطابقت ندارد. آن augmentation را حذف کنید و `getInstance` را فراخوانی کنید.

با testrunner و `injectGlobals` روشن، نام instance همچنان یک global است (`myChromeBrowser.url(...)`). آن global همان session منفرد است. همان `browser.myChromeBrowser` نیست.

نتایج دستورها به ترتیب capabilityها باقی می‌مانند: نخستین مدخل به نخستین کلید در شیء capabilities تعلق دارد.

`browser.$$()` روی یک مرورگر multi-remote یک `WebdriverIO.MultiRemoteElementArray` برمی‌گرداند، نه یک `MultiRemoteElement[]` ساده. همچنان یک آرایه است، بنابراین خواندن اندیسی مانند `elements[0]` همچنان کار می‌کند.

متدهای `map`، `filter`، `forEach`، `find`، `findIndex`، `some`، `every` و `reduce` آن، مانند `WebdriverIO.ElementArray`، ناهمگام هستند و حتی پس از `await` یک promise برمی‌گردانند. همین برای فهرست‌هایی که `custom$$()`، `react$$()` و `shadow$$()` برمی‌گردانند صادق است. در v9 این‌ها متدهای همگام یک آرایهٔ ساده بودند:

```diff
  const items = await browser.$$('li')
- const ids = items.map((item) => item.selector)
+ const ids = await items.map((item) => item.selector)
```

`custom$()`، `react$()` و، روی یک المنت، `shadow$()`، `nextElement()`، `previousElement()` و `parentElement()`، مانند `$()`، یک `WebdriverIO.MultiRemoteElement` برمی‌گردانند. در v9 برای هر instance یک المنت در یک آرایهٔ ساده برمی‌گرداندند. المنت یک مرورگر را با `getInstance` بخوانید:

```diff
- const [chromeHost, firefoxHost] = await browser.custom$('byTestId', 'host')
- await chromeHost.click()
+ const host = await browser.custom$('byTestId', 'host')
+ await host.getInstance('myChromeBrowser').click()
```

`custom$$()`، `react$$()` و، روی یک المنت، `shadow$$()`، مانند `$$()`، یک `WebdriverIO.MultiRemoteElementArray` برمی‌گردانند. در v9 برای هر instance یک فهرست در یک آرایهٔ ساده برمی‌گرداندند. هر مدخل به همهٔ instanceها اشاره دارد. instanceی که المنت‌های کمتری پیدا کند در آن اندیس المنتی ندارد:

```diff
- const [chromeItems, firefoxItems] = await browser.custom$$('byTestId', 'item')
- await chromeItems[0].click()
+ const items = await browser.custom$$('byTestId', 'item')
+ await items[0].getInstance('myChromeBrowser').click()
```

`WebdriverIO.MultiRemoteElement['selector']`، مانند `WebdriverIO.Element['selector']`، type `Selector` را دارد. در v9 type آن `string` بود، اما مقدار می‌توانست یک تابع یا ارجاع strategy سفارشی نیز باشد. کد TypeScript که از آن به‌عنوان رشته استفاده می‌کند، مثلاً `element.selector.includes('…')`، باید ابتدا type را بررسی کند.

`WDIO_ENABLE_MULTI_REMOTE_SELECT` و `WDIO_ENABLE_MULTI_REMOTE_ELEMENT_ARRAY` حذف شده‌اند. `select()` همیشه در دسترس است و `$$()` همیشه آرایهٔ المنت بالا را برمی‌گرداند. هر دو متغیر را حذف کنید.

## پاسخ‌های باینری mock {#binary-mock-responses}

`mock.respond()` و `mock.respondOnce()` payloadهای `Uint8Array` و `ArrayBuffer` را می‌پذیرند، از جمله یک `Buffer` polyfill‌شده در تست‌های کامپوننت بدون `Buffer` سراسری.

`mock.getBinaryResponse()` اکنون با type `Uint8Array | null` تایپ شده است. در Node.js همچنان یک `Buffer` برمی‌گرداند، اما در مرورگر یک `Uint8Array` برمی‌گرداند. برای استفاده از متدهای مخصوص Buffer در Node.js، ابتدا نتیجهٔ غیر null را تبدیل کنید:

```diff
- const base64 = mock.getBinaryResponse(requestId)?.toString('base64')
+ const bytes = mock.getBinaryResponse(requestId)
+ const base64 = bytes === null ? undefined : Buffer.from(bytes).toString('base64')
```

## mockهای شبکه در Multi-remote {#multi-remote-network-mocks}

`browser.mock()` روی یک مرورگر multi-remote یک `WebdriverIO.MultiRemoteMock` برمی‌گرداند، نه آرایه‌ای از mockها. `respond`، `restore` و دیگر متدهای mock روی همهٔ instanceها اجرا می‌شوند. درخواست‌های ضبط‌شده را از mock مربوط به یک مرورگر بخوانید. از type `WebdriverIO.MultiRemoteMock` در namespace سراسری `WebdriverIO` استفاده کنید.

```diff
- const [chromeMock, firefoxMock] = await browser.mock('*/api')
- expect(chromeMock.calls).toHaveLength(1)
+ const mock = await browser.mock('*/api')
+ mock.respond({ ok: true })
+ expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
+ expect(mock.instances).toEqual(['myChromeBrowser', 'myFirefoxBrowser'])
```

`getInstance` وقتی نام یکی از `instances` نباشد خطای `Multi-remote object has no instance named "<name>"` را پرتاب می‌کند. mockی از `browser.select('myFirefoxBrowser', 'myChromeBrowser')` آن instanceها را به همان ترتیب فهرست می‌کند که ممکن است با `browser.instances` متفاوت باشد. فرض نکنید `mocks[0]` مرورگر خاصی است.

## پاسخ‌های mock که از backend عبور نمی‌کنند {#mock-responses-that-skip-the-backend}

`mock.respond(..., { fetchResponse: false })` backend را فراخوانی نمی‌کند. در v9، mockی که روی `statusCode` یا `responseHeaders` نیز فیلتر می‌کرد، آن فیلتر را نادیده می‌گرفت و همچنان به هر درخواست منطبق پاسخ می‌داد. در v10، `respond()` و `respondOnce()` خطا پرتاب می‌کنند، زیرا این فیلترها فقط از روی پاسخ backend قابل تصمیم‌گیری هستند.

```diff
- const mock = await browser.mock('**/users', { statusCode: 200 })
- mock.respond({ name: 'Ada' }, { fetchResponse: false })
+ const mock = await browser.mock('**/users')
+ mock.respond({ name: 'Ada' }, { fetchResponse: false })
```

برای حفظ فیلتر، `fetchResponse` را حذف کنید تا mock پاسخ را دریافت کند، وضعیت یا headerها را بررسی کند و سپس body را جایگزین کند.

## mockها و `reloadSession` {#mocks-and-reloadsession}

`browser.reloadSession()`، mockهای session قدیمی را بازمی‌گرداند (restore می‌کند). آن‌ها دیگر به درخواست‌ها پاسخ نمی‌دهند، `calls` آن‌ها پاک می‌شود و `respond()`، `abort()` یا `request()` روی آن‌ها خطای `This can't be done on restored mock` را پرتاب می‌کند. در v9، `calls` پس از reload قابل خواندن باقی می‌ماند. `calls` را پیش از reload بخوانید و mockها را پس از آن دوباره بسازید.

## ارجاع‌های المنت {#element-references}

idهای المنت از کلید W3C WebDriver یعنی `element-6066-11e4-a52e-4f735466cecf` و property `elementId` استفاده می‌کنند. فیلد `ELEMENT` در JSON Wire Protocol دیگر بخشی از قرارداد المنت نیست.

`WebdriverIO.Element` دیگر `ELEMENT` را اعلان نمی‌کند. `element.elementId` را بخوانید که instanceهای المنت از قبل در اختیار می‌گذارند.

`browser.execute` و اسکریپت‌های داخلی که یک المنت را به صفحه می‌فرستند (`getHTML`، `isClickable`، `isDisplayed`، `scrollIntoView` و بقیه) فقط ارجاع W3C را ارسال می‌کنند:

```diff
- await browser.execute((el) => el.ELEMENT, elem)
+ await browser.execute(
+     (el) => el['element-6066-11e4-a52e-4f735466cecf'],
+     elem
+ )
```

body پاسخ find-element که فقط شامل `{ ELEMENT: '...' }` باشد یک المنت نیست. کلید W3C را اضافه کنید. اگر هر دو کلید وجود داشته باشند، WebdriverIO از id مربوط به W3C استفاده می‌کند.

Jasmine نتیجهٔ یک `$()` زنجیره‌ای را از طریق `toJSON` چاپ می‌کند. آن مقدار همان ارجاع W3C است، `{ 'element-6066-11e4-a52e-4f735466cecf': elementId }`.

با WebDriver BiDi، اسکریپتی که یک `NodeList` (مثلاً از `querySelectorAll`) یا یک `HTMLCollection` (مثلاً `element.children`) برمی‌گرداند، اکنون مانند WebDriver Classic فهرستی از ارجاع‌های المنت می‌دهد. در v9 مقادیر خام BiDi را می‌داد، بنابراین `browser.execute` اشیایی برمی‌گرداند که المنت نبودند و یک strategy از نوع `custom$` یا `custom$$` که `querySelectorAll(...)` برمی‌گرداند هیچ المنتی پیدا نمی‌کرد. راه‌حل موقتی مانند `Array.from(document.querySelectorAll(...))` همچنان کار می‌کند و می‌توانید آن را حذف کنید:

```diff
  browser.addLocatorStrategy('byCss', (selector) =>
-     Array.from(document.querySelectorAll(selector))
+     document.querySelectorAll(selector)
  )
```

## selectorهای React {#react-selectors}

`react$` و `react$$` اکنون با React 16 تا 19، برای برنامه‌ای که با `createRoot` یا با `ReactDOM.render` شروع می‌شود، کار می‌کنند. پیش‌تر، `browser.react$` و `browser.react$$` با React 18 و بالاتر شکست می‌خوردند (`Could not find the root element of your application`) و در همهٔ نسخه‌ها نتیجه ممکن بود از render پیش از آخرین به‌روزرسانی بیاید، بنابراین کامپوننتی که یک تغییر state اضافه کرده بود پیدا نمی‌شد.

در صفحه‌ای که React هنوز یک root را render نکرده، دستورها اکنون پیش از شکست تا 5 ثانیه برای آن منتظر می‌مانند. پیش‌تر، بلافاصله شکست می‌خوردند، بنابراین برنامه‌ای که دیر شروع می‌شد پیدا نمی‌شد.

دستورها دیگر از کتابخانهٔ [resq](https://github.com/baruchvlz/resq) استفاده نمی‌کنند و WebdriverIO دیگر آن را نصب نمی‌کند. قواعد selector تغییر نمی‌کنند ([selectorهای React](/docs/selectors#react-selectors) را ببینید)، به‌جز این استثناها:

- `react$` با هر دو `props` و `state` کامپوننتی را پیدا می‌کند که با هر دو تطبیق داشته باشد. پیش‌تر، وقتی `state` نیز داده می‌شد `props` را نادیده می‌گرفت.
- `react$$` هر گرهٔ DOM را یک بار می‌دهد. پیش‌تر، در برخی مرورگرها یک higher-order component و فرزندش المنت یکسانی را دو بار می‌دادند.
- fragmentی که شامل یک fragment است یک فهرست مسطح از گره‌ها می‌دهد. پیش‌تر، `react$` ممکن بود یک فهرست برگرداند.
- فیلتری با مقدار `null` کار می‌کند. پیش‌تر، با `Cannot convert undefined or null to object` شکست می‌خورد.
- بدون دامنهٔ المنت، دستورها همهٔ rootهای React صفحه را به ترتیب سند جستجو می‌کنند، از جمله rootهای درون rootهای دیگر و rootهای درون shadow rootهای باز. `react$` نخستین تطابق را می‌دهد. پیش‌تر، فقط نخستین root را جستجو می‌کردند، حتی اگر React هنوز آن را render نکرده یا unmount کرده بود، و shadow rootها را جستجو نمی‌کردند. در صفحه‌ای با بیش از یک root، `react$$` اکنون ممکن است المنت‌های بیشتری بدهد: برای جستجوی فقط یک root، دستور را روی container آن فراخوانی کنید، مثلاً `$('#root').react$$('MyComponent')`.
- روی container یک root درون root دیگر، دستورها root درونی را جستجو می‌کنند. پیش‌تر، root بیرونی را جستجو می‌کردند.
- روی browsing context یک frame، و روی المنتی از یک frame، دستورها کار می‌کنند. پیش‌تر، دستور context با `this.executeScript is not a function` و دستور المنت با `Could not find instance of React in given element` شکست می‌خوردند.

اسکریپت داخلی `webdriverio/scripts/resq` حذف شده است.

## تست کامپوننت {#component-testing}

`@wdio/browser-runner`، `fn`، `spyOn` و typeهای mock را از `@vitest/spy` 5 (پیش‌تر 3) دوباره export می‌کند. mockی که کد شما با `new` فراخوانی می‌کند به پیاده‌سازی `function` یا `class` نیاز دارد. یک arrow function خطای `is not a constructor` پرتاب می‌کند و `mockReturnValue` وقتی mock با `new` فراخوانی شود خطا پرتاب می‌کند.

```diff
- const Client = fn(() => ({ close: fn() }))
+ const Client = fn(function () { return { close: fn() } })
```

برای دیگر تغییرات spy، [راهنمای مهاجرت Vitest](https://vitest.dev/guide/migration) را ببینید.

## Puppeteer {#puppeteer}

`webdriverio`، `puppeteer-core` با بازهٔ `>=24 <26`، از جمله Puppeteer 25، را می‌پذیرد. `getPuppeteer()` و `@wdio/lighthouse-service` با این خط تست شده‌اند.

## ESLint {#eslint}

`eslint-plugin-wdio` به ESLint 10 نیاز دارد. ESLint 9 در 2026-08-06 به [پایان عمر](https://eslint.org/version-support/) رسید و دیگر پشتیبانی نمی‌شود. با TypeScript، از `typescript-eslint` 8.56.0 یا جدیدتر استفاده کنید.

```sh
npm install --save-dev eslint@10 eslint-plugin-wdio
```

`eslint-plugin-wdio` فقط flat config با نام `flat/recommended` را export می‌کند. نام eslintrc یعنی `plugin:wdio/recommended` حذف شده است.

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    wdioConfig['flat/recommended'],
]
```

config توصیه‌شده وقتی بستهٔ `typescript-eslint` نصب باشد، به‌جای `wdio/await-expect` به قاعدهٔ type-aware یعنی `wdio/no-floating-promise` تغییر می‌کند. نصب فقط `@typescript-eslint/eslint-plugin` کافی نیست.

```sh
npm install --save-dev typescript typescript-eslint
```

در این حالت، config هر فایلی را که با آن تطبیق دارد با project service در TypeScript تجزیه می‌کند. آن را به فایل‌های TypeScript محدود کنید و مطمئن شوید که آن‌ها بخشی از یک `tsconfig.json` هستند:

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    { files: ['**/*.{ts,mts,cts,tsx}'], ...wdioConfig['flat/recommended'] },
]
```

فایل JavaScript منطبقی که در پروژهٔ TypeScript نیست، مانند `wdio.conf.js`، با "was not found by the project service" شکست می‌خورد. برای lint کردن فایل‌های JavaScript نیز، `"allowJs": true` را تنظیم کنید، آن‌ها را به `include` در `tsconfig.json` اضافه کنید و الگو را به `**/*.{js,mjs,cjs,ts,mts,cts,tsx}` گسترش دهید.

## frameworkهای سفارشی {#custom-frameworks}

`setupExpect` روی یک adapter از framework سفارشی دیگر `Map`ی از matcherها را نمی‌پذیرد و runner دیگر متد `entries` را به شیء matcherها اضافه نمی‌کند. با `Object.entries(wdioMatchers)` پیمایش کنید.

## پروفایل Firefox {#firefox-profile}

`@wdio/firefox-profile-service` دیگر `legacy` را به‌عنوان گزینهٔ service در نظر نمی‌گیرد. آن پرچم فقط برای Firefox 55 و قدیمی‌تر اعمال می‌شد. آن را حذف کنید. یک `legacy: true` باقی‌مانده به‌عنوان یک preference با نام `legacy` در پروفایل نوشته می‌شود.

## Shared store service {#shared-store-service}

`get`، `getValue` و `getValueFromPool` در `@wdio/shared-store-service` یک `null` ذخیره‌شده را به‌صورت `null` برمی‌گردانند. در v9، `undefined` برمی‌گرداندند. `get` و `getValue` همچنان برای کلیدی که وجود ندارد `undefined` برمی‌گردانند. اگر مقداری را با `set(key, null)` پاک می‌کنید، `null` را نیز بررسی کنید.

## پروتکل WebDriver {#webdriver-protocol}

هر session یک session از نوع [W3C WebDriver](https://w3c.github.io/webdriver/) است. WebdriverIO با JSON Wire Protocol یا Mobile JSON Wire Protocol صحبت نمی‌کند. v9 آن دستورها را حذف کرد. v10 همچنین پوشش (envelope) پاسخی را که آن پروتکل‌ها استفاده می‌کردند کنار می‌گذارد، بنابراین سروری که هنوز آن را برمی‌گرداند نمی‌تواند یک session شروع کند.

`browser.isW3C` حذف شده است، از جمله مقداری که پیش‌تر روی پیام `sessionStarted` در worker ارسال می‌شد. ارسال `isW3C` به `attach` نادیده گرفته می‌شود. مجموعه‌دستور BiDi روی client باقی می‌ماند. یک اتصال زندهٔ BiDi همچنان به `webSocketUrl` وابسته است.

### `browser.back()` و `browser.forward()` روی BiDi {#browserback-and-browserforward-on-bidi}

محل‌های فراخوانی همان `await browser.back()` و `await browser.forward()` باقی می‌مانند. هیچ‌کدام آرگومانی نمی‌گیرند یا مقداری برنمی‌گردانند.

روی یک session از نوع BiDi، این دستورها `browsingContext.traverseHistory` را با `delta` برابر `-1` یا `1` روی browsing context سطح بالا فراخوانی می‌کنند، سپس منتظر آمادگی سندی می‌مانند که `pageLoadStrategy` به آن نگاشت می‌شود. `none` وقتی دستور پیمایش پذیرفته شود بازمی‌گردد. `eager` منتظر `browsingContext.domContentLoaded` می‌ماند. `normal`، که پیش‌فرض است، منتظر `browsingContext.load` می‌ماند. بازیابی از back-forward cache آن رویدادها را منتشر نمی‌کند؛ دستور وقتی بازمی‌گردد که `readyState` سند commit‌شده از قبل با strategy مطابقت داشته باشد. انتظار از timeout بارگذاری صفحهٔ session استفاده می‌کند (`timeouts.pageLoad`، در صورت تنظیم نشدن 300000 میلی‌ثانیه). sessionهای کلاسیک همچنان به `POST /session/:sessionId/back` و `POST /session/:sessionId/forward` ارسال می‌کنند.

نبودن مدخل تاریخچه همچنان باعث رد شدن می‌شود. روی BiDi پیام از `browsingContext.traverseHistory` می‌آید و شامل `no such history entry` است، نه متن خطای کلاسیک WebDriver. پیمایشی که هرگز به آمادگی مورد انتظار نرسد با `History traversal timed out after <ms>ms waiting for browsingContext.domContentLoaded` یا `browsingContext.load` رد می‌شود.

### پاسخ session جدید {#new-session-response}

Create Session باید body مربوط به W3C را برگرداند. WebdriverIO مقادیر `value.sessionId` و `value.capabilities` را می‌خواند:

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

body مربوط به JSON Wire Protocol رد می‌شود. آن body، `sessionId` و `status` را کنار `value` قرار می‌دهد و capabilityها را در خود `value` قرار می‌دهد:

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

در این صورت ایجاد session خطای `WebDriver new session response is missing a session id or capabilities. WebdriverIO requires a W3C WebDriver server.` را پرتاب می‌کند. همین خطا وقتی `value.capabilities` وجود ندارد رخ می‌دهد، حتی اگر `value.sessionId` وجود داشته باشد.

یک شیء capability مسطح در config شما همچنان معتبر است. WebdriverIO پیش از ارسال درخواست، `{ browserName: 'chrome' }` را در `alwaysMatch` قرار می‌دهد. کلیدهای دارای پیشوند vendor که با کلیدهای خارج از مجموعهٔ capability در W3C ترکیب شده‌اند همچنان رد می‌شوند. تنظیمات vendor را در `sauce:options`، `bstack:options`، `appium:options` یا یک کلید پیشونددار دیگر قرار دهید.

### پاسخ‌های دستور {#command-responses}

نتیجهٔ یک دستور `{ "value": … }` است. HTTP 200 بدون `error` در `value` به معنای موفقیت است. المنت ناموجود HTTP 404 با `value.error` برابر `"no such element"` است که همچنان امکان جستجوی تنبل المنت را فراهم می‌کند. یک `status` عددی در body نادیده گرفته می‌شود، از جمله `status: 0` و کد قدیمی `status: 7` ("no such element"). به‌جای آن شیء خطای W3C را ارسال کنید.

بیشتر خطاهای W3C خوش‌ساخت، مانند `session not created`، `timeout`، `script timeout`، `javascript error` یا `unknown command`، دوباره تلاش نمی‌شوند. در v9، WebdriverIO این درخواست‌ها را تا [`connectionRetryCount`](/docs/configuration#connectionretrycount) بار دوباره ارسال می‌کرد. آن گزینه همچنان برای خطاهای شبکه، کدهای وضعیت HTTP قابل تکرار و `unknown error` اعمال می‌شود. اگر یک Grid یا سرویس ابری ممکن است برای مدت کوتاهی یک session را رد کند، از [`specFileRetries`](/docs/retry#add-retries-on-a-per-specfile-basis) استفاده کنید.

type خطای export‌شدهٔ `JSONWPCommandError` اکنون `SessionRequestError` است.

### سرورها {#servers}

driverهایی که WebdriverIO با آن‌ها اجرا می‌شود از قبل روی اتصال client با W3C صحبت می‌کنند:

- ChromeDriver از Chrome 75 به‌طور پیش‌فرض W3C بوده است. Edge مبتنی بر Chromium با آن مطابقت دارد. ChromeDriver فعلی همچنان `goog:chromeOptions.w3c: false` را می‌پذیرد که آن session را به پروتکل قدیمی برمی‌گرداند. WebdriverIO از این سوئیچ پشتیبانی نمی‌کند.
- geckodriver و safaridriver اپل فقط W3C هستند. پاسخ Safari که `platformName` یا `browserVersion` را ندارد همچنان W3C است.
- Selenium 4 و Grid 4 با W3C صحبت می‌کنند. Grid از نسخهٔ 4.9 ترجمهٔ JSON Wire Protocol را متوقف کرد.
- Appium 2، JSON Wire Protocol و Mobile JSON Wire Protocol را کنار گذاشت. Appium 3 شکل‌های باقی‌ماندهٔ پارامترها را نیز کنار گذاشت. v10 به Appium 3 نیاز دارد که در ادامه پوشش داده شده است. session موبایلی که `setWindowRect` را ندارد همچنان W3C است؛ آن capability به این معناست که دستگاه نمی‌تواند اندازهٔ پنجره را تغییر دهد.

این سرورها هنوز با JSON Wire Protocol صحبت می‌کنند و پشتیبانی نمی‌شوند: Selenium 3، PhantomJS، EdgeHTML (`--jwp`) و WinAppDriver وقتی مستقیماً به آن متصل شوید. driver ویندوز در Appium به‌عنوان یک client از نوع W3C پشتیبانی‌شده باقی می‌ماند. این driver دستورها را برای WinAppDriver ترجمه می‌کند، از جمله Get Element Property به endpoint مربوط به attribute. WebdriverIO را به Appium متصل کنید، نه به پورت WinAppDriver.

[`@wdio/jsonwp-service`](https://www.npmjs.com/package/@wdio/jsonwp-service) باعث نمی‌شود آن سرورها با v10 کار کنند. راه‌اندازی session همچنان به body مربوط به W3C در بالا نیاز دارد و نتایج دستورها همچنان `status` عددی را نادیده می‌گیرند. اگر آن سرور همچنان لازم است، روی WebdriverIO 9 بمانید.

`webdriver.remote.sessionid` دیگر یک session از نوع Selenium standalone را علامت‌گذاری نمی‌کند. Selenium Grid 4 همچنان از روی `se:cdp` تشخیص داده می‌شود.

کلید timeout مربوط به `page load` در [`setTimeout`](#settimeout) پوشش داده شده است. idهای المنت در [ارجاع‌های المنت](#element-references) پوشش داده شده‌اند. روی دسکتاپ، `[name="..."]` یک selector از نوع CSS است. strategy مکان‌یابی `name` برای sessionهای موبایل باقی می‌ماند.

## Appium {#appium}

WebdriverIO 10 به **Appium 3** و driverهای رسمی فعلی (UiAutomator2، XCUITest، Espresso، Windows، Mac2 و غیره) نیاز دارد. Appium 1.x و 2.x پشتیبانی نمی‌شوند. اگر نمی‌توانید سرور را ارتقا دهید، روی WebdriverIO 9 بمانید.

```sh
npm i -D appium@^3
appium driver update installed
```

`@wdio/appium-service` یک peer اختیاری `appium` با `>=3` اعلام می‌کند و از راه‌اندازی سرور قدیمی‌تر خودداری می‌کند. `create-wdio` وقتی Appium وجود نداشته باشد یا قدیمی‌تر از 3 باشد، `appium@^3` را نصب می‌کند.

ارائه‌دهندگان ابری که هنوز Appium 2 را ارائه می‌دهند به یک image از Appium 3 نیاز دارند، یا باید روی WebdriverIO 9 بمانید.

### دستورهای موبایل دیگر به HTTP بازنمی‌گردند {#mobile-commands-no-longer-fall-back-to-http}

در v9، بسیاری از helperهای موبایل `browser.execute('mobile: …')` را امتحان می‌کردند و در صورت خطای unknown-method، به یک endpoint حذف‌شدهٔ HTTP در Appium بازمی‌گشتند. در v10 این بازگشت حذف شده است: همان خطا به شما می‌گوید به Appium 3 ارتقا دهید. دستورهای موبایل WebdriverIO (`browser.lock()`، `browser.shake()`، …) یا مستقیماً `browser.execute('mobile: …')` را ترجیح دهید.

### دستورهای پروتکل حذف‌شده {#removed-protocol-commands}

Appium 3 [بسیاری از endpointهای منسوخ base-driver را حذف کرد](https://appium.io/docs/en/latest/guides/migrating-2-to-3/). WebdriverIO دیگر برای بیشتر آن مسیرها متدهای client ارائه نمی‌دهد (برای مثال `appiumLock`، `touchPerform` و نگاشت Mobile JSON Wire Protocol). به‌جای آن از W3C Actions، دستور موبایل متناظر، یا یک متد execute از نوع `mobile:` در driver استفاده کنید.

### دامنهٔ `--allow-insecure` در Appium {#appium---allow-insecure-scope}

Appium 3 برای قابلیت‌های `--allow-insecure` به پیشوند دامنهٔ driver یا `*` نیاز دارد، برای مثال `uiautomator2:adb_shell` یا `*:adb_shell`.

### capabilityهای Appium بدون پیشوند دیگر یک session از نوع Appium را انتخاب نمی‌کنند {#unprefixed-appium-capabilities-no-longer-select-an-appium-session}

`automationName`، `deviceName` و `appiumVersion` بدون پیشوند `appium:` دیگر به WebdriverIO نمی‌گویند که از driver مرورگر صرف‌نظر کند و service مربوط به Appium را متصل کند. از capability پیشونددار استفاده کنید، یا آن را زیر `appium:options` قرار دهید:

```diff
- capabilities: { platformName: 'Android', automationName: 'UiAutomator2', deviceName: 'emulator' }
+ capabilities: {
+     platformName: 'Android',
+     'appium:automationName': 'UiAutomator2',
+     'appium:deviceName': 'emulator'
+ }
```

`wdio repl` اکنون آن کلیدهای پیشونددار، از جمله `appium:app`، `appium:platformVersion` و `appium:udid` را تولید می‌کند.

### `getValue` روی موبایل property المنت را می‌خواند {#getvalue-on-mobile-reads-the-element-property}

`element.getValue()` در هر session، از جمله Appium 3، Get Element Property را فراخوانی می‌کند. روی یک session موبایل پیش‌تر Get Element Attribute را فراخوانی می‌کرد.

### هم‌راستا شدن امضای `stopRecordingScreen` با `startRecordingScreen` {#stoprecordingscreen-signature-aligned-with-startrecordingscreen}

`driver.stopRecordingScreen` اکنون، هم‌راستا با `driver.startRecordingScreen`، به‌جای 4 آرگومان قبلی فقط یک آرگومان `options` می‌پذیرد. آرگومان‌های جداگانه را درون یک شیء قرار دهید:

```diff
- driver.stopRecordingScreen('webdriver.io', undefined, undefined, 'POST')
+ driver.stopRecordingScreen({ remotePath: 'webdriver.io', method: 'POST' })
```

## نام‌گذاری Multi-remote {#multi-remote-naming}

APIهایی که به‌صورت `multiremote` یا `Multiremote` نوشته می‌شدند اکنون به‌صورت camelCase / PascalCase یعنی `multiRemote` / `MultiRemote` هستند. نام‌های قدیمی alias ندارند.

| v9 | v10 |
|----|-----|
| `multiremote()` (`webdriverio`) | `multiRemote()` |
| `WebdriverIO.MultiremoteConfig` | `WebdriverIO.MultiRemoteConfig` |
| `isMultiremote` روی مرورگر و نتایج `$` و `$$` | `isMultiRemote` |
| `Capabilities.RequestedMultiremoteCapabilities` | `Capabilities.RequestedMultiRemoteCapabilities` |
| `Capabilities.WithRequestedMultiremoteCapabilities` | `Capabilities.WithRequestedMultiRemoteCapabilities` |
| `runner.isMultiremote` (reporterها) | `runner.isMultiRemote` |
| `Launcher#isMultiremote`، `Launcher#isParallelMultiremote` (`@wdio/cli`) | `isMultiRemote`، `isParallelMultiRemote` |
| `isMultiremote` در `Workers.WorkerMessage`، `WorkerInstance` (`@wdio/local-runner`) و `SpecReporter#getTestLink()` | `isMultiRemote` |
| `browser.multiremoteFetch()` (`@wdio/webdriver-mock-service`) | `browser.multiRemoteFetch()` |

`multiremote` و `Multiremote` را (با حساسیت به حروف بزرگ و کوچک) جستجو کنید و همهٔ تطابق‌ها را جایگزین کنید. گزارش‌های Allure نیز تست‌های multi-remote را به‌جای `isMultiremote` با `isMultiRemote` برچسب‌گذاری می‌کنند.

## نمایشگرهای مجازی روی Linux {#virtual-displays-on-linux}

`@wdio/xvfb` با `@wdio/display-server` جایگزین شده است. testrunner به‌جای قرار دادن هر worker درون `xvfb-run`، پیش از hook مربوط به `onPrepare` هر service، یک display server برای کل اجرا راه‌اندازی می‌کند. Weston در حالت headless را ترجیح می‌دهد و در صورت نیاز به Xvfb بازمی‌گردد. برای جزئیات، [Headless و Display Serverها](/docs/headless-and-display-servers) را ببینید.

نام گزینه‌ها تغییر کرده است. نام‌های قدیمی در v10 همچنان کار می‌کنند اما هشدار منسوخ‌شدن ثبت می‌کنند و در v11 حذف خواهند شد. اگر هر دو نام را تنظیم کنید، نام جدید اولویت دارد:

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

`xvfbMaxRetries` و `xvfbRetryDelay` هیچ اثری ندارند و آن‌ها نیز در v11 حذف خواهند شد. راه‌اندازی دیگر دوباره تلاش نمی‌شود: اگر Weston راه‌اندازی نشود، testrunner، Xvfb را امتحان می‌کند و اگر هیچ‌کدام راه‌اندازی نشوند، اجرا بدون نمایشگر ادامه می‌یابد.

configی که یکی از چهار گزینهٔ تغییرنام‌یافته را بدون جایگزینش تنظیم کند و `displayServer` را تنظیم نکند، مانند v9 همچنان از Xvfb استفاده می‌کند. مگر اینکه display server را خاموش کند، همچنین پیام `Preferring Xvfb, as v9 did, because the config sets v9 display keys` را ثبت می‌کند. پس از تغییر نام گزینه‌ها، برای حفظ Xvfb مقدار `displayServer: 'xvfb'` را اضافه کنید، یا برای ترجیح Weston آن را حذف کنید. در حالت خودکار، یک دستور نصب سفارشی ابتدا برای Weston اجرا می‌شود و فقط اگر Weston همچنان در دسترس نباشد یا راه‌اندازی نشود و Xvfb هنوز وجود نداشته باشد، دوباره برای Xvfb اجرا می‌شود؛ بنابراین `displayServer` را روی سروری که نصب می‌کند تنظیم کنید تا از تلاش برای سرور دیگر صرف‌نظر شود.

نصب خودکار دیگر از `yum` که v9 روی hostهای بدون `dnf` استفاده می‌کرد پشتیبانی نمی‌کند. v10 فقط `apt-get`، `dnf`، `zypper`، `pacman`، `apk` و `xbps-install` را تشخیص می‌دهد، بنابراین روی hostی که فقط `yum` دارد Xvfb را خودتان نصب کنید.

یک آرایهٔ `xvfbAutoInstallCommand` در v9 از طریق shell اجرا می‌شد، بنابراین عناصری مانند `&&` یا `VAR=value` کار می‌کردند. آرایه‌ها اکنون با هر دو نام گزینه بدون shell اجرا می‌شوند، بنابراین برای نحو shell از رشته استفاده کنید.

دیگر تغییراتی که ممکن است متوجه شوید:

- همهٔ workerها یک نمایشگر مشترک دارند. در v9، هر worker نمایشگر خودش را داشت. صفحات Chrome و Edge اکنون ممکن است focus نداشته باشند، [focus پنجره](/docs/headless-and-display-servers#window-focus) را ببینید.
- شمارهٔ نمایشگر Xvfb ثابت نیست. به‌جای فرض `:99`، آن را از `DISPLAY` بخوانید.
- hostی که فقط `WAYLAND_DISPLAY` در آن تنظیم شده اکنون دارای نمایشگر محسوب می‌شود. v9 در آنجا workerها را زیر Xvfb اجرا می‌کرد، چون `DISPLAY` تنظیم نشده بود. v10 چیزی راه‌اندازی نمی‌کند، پنجره‌های مرورگر را روی compositor شما باز می‌کند و برای اجرا `XDG_SESSION_TYPE`، `GDK_BACKEND` و `ELECTRON_OZONE_PLATFORM_HINT` را روی `wayland` تنظیم می‌کند. برای اجرای آن‌ها مانند قبل زیر Xvfb، `WAYLAND_DISPLAY` را حذف کنید و `displayServer: 'xvfb'` را تنظیم کنید.
- صفحهٔ پیش‌فرض 1920x1080 است. v9 از پیش‌فرض `xvfb-run` استفاده می‌کرد که روی Debian و Ubuntu برابر 1280x1024 و روی Fedora، RHEL و Arch برابر 640x480 است. برای حفظ اندازه‌ای که baselineهای شما استفاده می‌کنند، `displayServerWidth` و `displayServerHeight` را روی آن تنظیم کنید.
- مرورگرها Wayland یا X11 را از روی `XDG_SESSION_TYPE` که display server تنظیم می‌کند انتخاب می‌کنند. زیر Weston، WebdriverIO همچنین `--ozone-platform=wayland` را به Chrome و Edge که راه‌اندازی می‌کند اضافه می‌کند، زیرا Chrome و Edge پیش از 140 (Chrome for Testing پیش از 135) مقدار `XDG_SESSION_TYPE` را نادیده می‌گیرند. Weston هیچ `DISPLAY` فراهم نمی‌کند، بنابراین اگر تست‌ها یا ابزارهای شما به X11 نیاز دارند، `displayServer: 'xvfb'` را تنظیم کنید.
- اگر مستقیماً از `XvfbManager` یا instance مربوط به `xvfb` از `@wdio/xvfb` استفاده می‌کردید، به‌جای آن از `DisplayServerManager` از `@wdio/display-server` استفاده کنید. جایی که `xvfb.init()` را اجرا می‌کردید و دستورها را درون `xvfb-run` قرار می‌دادید، یا فرایندها را از طریق `ProcessFactory` ایجاد می‌کردید، یک نمایشگر راه‌اندازی کنید و environment آن را به فرایندهایی که به آن نیاز دارند بدهید. مثال از Xvfb با اندازهٔ 1280x1024 استفاده می‌کند، همان‌طور که v9 روی Debian و Ubuntu انجام می‌داد. روی hostی که فقط `WAYLAND_DISPLAY` در آن تنظیم شده، ابتدا آن را حذف کنید، وگرنه `startDaemon()` چیزی راه‌اندازی نمی‌کند:

  ```js
  import { spawn } from 'node:child_process'
  import { once } from 'node:events'
  import { DisplayServerManager } from '@wdio/display-server'

  const manager = new DisplayServerManager({ displayServer: 'xvfb' })
  const daemon = await manager.startDaemon({ width: 1280, height: 1024 })
  // startDaemon() همچنین وقتی یک نمایشگر از قبل وجود دارد null برمی‌گرداند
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

## Emulation {#emulation}

`browser.emulate()` ماژول emulation در WebDriver BiDi را برای browsing context سطح بالای فعلی به کار می‌گیرد. v9 یک preload script تزریق می‌کرد که `navigator.geolocation.getCurrentPosition`، `navigator.userAgent`، `window.matchMedia` و `navigator.onLine` را patch می‌کرد. آن اسکریپت‌ها حذف شده‌اند. `browser.emulate('clock', …)` همچنان timerهای جعلی را در صفحهٔ فعلی و صفحاتی که پس از آن باز می‌شوند نصب می‌کند.

برای دامنه‌های BiDi دیگر reload لازم نیست.

```diff
  await browser.emulate('onLine', false)
- // فقط `navigator.onLine` تغییر می‌کرد؛ ترافیک همچنان جریان داشت
+ // browsing context آفلاین است، از جمله fetch، WebSocket و WebTransport
```

- `onLine: false` متد `emulation.setNetworkConditions` را با `{ type: 'offline' }` فراخوانی می‌کند. `true` و بازگرداندن دامنه آن را پاک می‌کنند. throughput و latency همچنان در `browser.throttleNetwork()` هستند.
- `colorScheme`، media feature مربوط به `prefers-color-scheme` را تنظیم می‌کند، بنابراین `@media (prefers-color-scheme)` در CSS از `matchMedia` پیروی می‌کند.
- `userAgent` بازنویسی user-agent مرورگر است، نه یک property وصله‌شدهٔ `navigator.userAgent`.
- `geolocation` از پشتهٔ geolocation مرورگر استفاده می‌کند. یک صفحه ممکن است همچنان به `browser.setPermissions({ name: 'geolocation' }, 'granted')` نیاز داشته باشد. `{ error: 'positionUnavailable' }` به‌جای مختصات آن خطا را گزارش می‌دهد.
- `colorScheme` و `media` یک نگاشت media-feature مشترک دارند. فراخوانی بعدی کل نگاشت را جایگزین می‌کند و بازگرداندن هر یک از دامنه‌ها آن را پاک می‌کند.
- `device`، user agent، viewport، touch، چیدمان متن موبایل و viewport meta را از توصیف‌گر دستگاه تنظیم می‌کند. Chrome و Edge، viewport meta را دریافت نمی‌کنند، [Device](/docs/emulation#device) را ببینید. `screen` یا `orientation` را تغییر نمی‌دهد.

دامنه‌های جدید عبارت‌اند از `media`، `locale`، `timezone`، `touch`، `orientation`، `screen`، `viewportMeta`، `textLayout`، `scripting`، `scrollbar` و `forcedColors`. مرورگری که یک دستور را پیاده‌سازی نکرده، فراخوانی را با خطای خودش رد می‌کند (`unknown command` یا `unsupported operation`). WebdriverIO به preload script یا CDP بازنمی‌گردد. اگر `device` در میانهٔ کار رد شود، user agent، viewport، touch، چیدمان متن و viewport meta قبلی بازگردانده می‌شوند.

`wdio session emulate` همان دامنه‌ها را می‌پذیرد. دیگر برای بازنویسی‌ای که بلافاصله اعمال می‌شود به شما نمی‌گوید reload کنید. presetهای `emulate network` و `emulate cpu` تغییری نکرده‌اند و همچنان فقط مخصوص Chromium هستند. [Emulation](/docs/emulation) را ببینید.

## گام‌های بعدی {#next-steps}

- [skill مهاجرت](#migrate-with-a-coding-agent) را در پروژه کپی کنید و از یک عامل بخواهید آن را اعمال کند.
- [WebdriverIO برای عامل‌های کدنویسی](/docs/ai-agents) برای نوشتن تست‌های جدید v10.
- [Headless و Display Serverها](/docs/headless-and-display-servers) وقتی مجموعهٔ تست روی Linux اجرا می‌شود.