---
id: parallel-tests
title: تست‌های موازی در یک فایل Spec
description: "تست‌های Mocha یا سناریوهای Cucumber یک فایل spec را هم‌زمان اجرا کنید، هر کدام در browsing context مخصوص خود در WebDriver BiDi، با استفاده از mochaOpts.parallelMode یا cucumberOpts.parallelMode؛ نوعی browser pooling مشابه fullyParallel در Playwright."
---

از نسخهٔ v10، WebdriverIO می‌تواند تست‌های یک فایل spec را هم‌زمان اجرا کند. هر `it()` در Mocha یا هر سناریو در Cucumber پنجرهٔ مرورگر مخصوص خود را دارد (یک [browsing context](https://w3c.github.io/webdriver-bidi/#browsing-context) در WebDriver BiDi)، آن هم در یک worker و یک نشست مرورگر. از این قابلیت برای فایل‌های spec با تعداد زیادی تست مستقل استفاده کنید: این تست‌ها سریع‌تر تمام می‌شوند و به worker process یا نشست مرورگر بیشتری نیاز ندارید، چون هزینهٔ هر تست فقط باز کردن یک پنجره است.

این روش نوعی browser pooling است: تست‌ها یک مجموعه پنجره را در یک مرورگر به اشتراک می‌گذارند، نه مجموعه‌ای از مرورگرها را. اگر از Playwright آمده‌اید، `parallelMode: 'userContexts'` نزدیک‌ترین معادل [`fullyParallel: true`](https://playwright.dev/docs/test-parallel#parallelize-tests-in-a-single-file) است: هر تست context ایزولهٔ خود را دارد. تفاوت در این است که Playwright تست‌های یک فایل را بین چند worker process پخش می‌کند که هر کدام مرورگر خود را دارند، در حالی که WebdriverIO آن‌ها را هم‌زمان در یک worker و یک مرورگر اجرا می‌کند.

این قابلیت از [`maxInstances`](./OrganizingTestSuites.md) جداست؛ `maxInstances` کل فایل‌های spec را به‌صورت موازی اجرا می‌کند، یعنی یک worker و یک نشست برای هر spec. می‌توانید این دو را با هم ترکیب کنید: `maxInstances` تعیین می‌کند چند فایل spec هم‌زمان اجرا شوند و `maxParallelContexts` تعیین می‌کند چند تست هم‌زمان درون هر یک از آن فایل‌ها اجرا شوند.

:::warning آزمایشی
حالت موازی به capability آزمایشی `'wdio:experimentalBiDiCommands'` نیاز دارد که نحوهٔ پیاده‌سازی دستورات element را در همهٔ تست‌ها تغییر می‌دهد، نه فقط در تست‌های موازی. [تغییرات رفتاری دستورات element در BiDi](#behavior-changes-of-the-bidi-element-commands) را ببینید.
:::

## فعال‌سازی حالت موازی {#enable-parallel-mode}

به موارد زیر نیاز دارید:

- یک نشست WebDriver BiDi (حالت پیش‌فرض، مگر اینکه `'wdio:enforceWebDriverClassic': true` را تنظیم کرده باشید)،
- capability `'wdio:experimentalBiDiCommands': true`،
- `@wdio/mocha-framework` یا `@wdio/cucumber-framework`. Jasmine از حالت موازی پشتیبانی نمی‌کند. با Vitest از `test.concurrent` و [`vitestOpts.parallelMode`](./VitestFramework.md#configuration) استفاده کنید.

Chrome و Edge نسخه‌های 137 تا 156 پس از هر پیام بزرگ BiDi، مثلاً یک اسکرین‌شات، کندتر می‌شوند ([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). از Chrome 157 یا Edge 158 و نسخه‌های بعدی استفاده کنید.

اگر نشست از BiDi استفاده نکند یا capability وجود نداشته باشد، WebdriverIO یک هشدار ثبت می‌کند و تست‌ها را یکی پس از دیگری اجرا می‌کند. بدون `parallelMode` هیچ چیزی تغییر نمی‌کند.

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

فایل spec به هیچ تغییری نیاز ندارد:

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

هر دو تست هم‌زمان اجرا می‌شوند، هر کدام در پنجرهٔ خودش. `browser.url()`، `$()` و `expect()` روی پنجرهٔ تستی عمل می‌کنند که آن‌ها را فراخوانی کرده است.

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

هر سناریوی یک فایل feature در پنجرهٔ خودش اجرا می‌شود. پروفایل‌ها (`cucumberOpts.profiles`، `cucumberOpts.file`)، specها با شمارهٔ خط (`--spec ./features/login.feature:5`) و گزینه‌های `tags`، `name`، `order`، `strict`، `dryRun`، `failFast`، `retry` و `retryTagFilter` مانند اجرای ترتیبی کار می‌کنند. featureها، سناریوها، stepها و hookها مانند اجرای ترتیبی گزارش می‌شوند، حتی با `ignoreUndefinedDefinitions`، `failAmbiguousDefinitions`، `tagsInTitle` و `scenarioLevelReporter`.

## گزینه‌ها {#options}

| گزینه | مقادیر | پیش‌فرض | توضیحات |
| --- | --- | --- | --- |
| `parallelMode` | `'contexts'`، `'userContexts'` | تنظیم‌نشده (ترتیبی) | حالت موازی را فعال می‌کند و مشخص می‌کند تست‌ها چه مقدار را به اشتراک بگذارند. |
| `maxParallelContexts` | عدد | `os.cpus().length` | تعداد تست‌هایی که هم‌زمان اجرا می‌شوند. |

هر دو را در `mochaOpts` یا در `cucumberOpts` تنظیم کنید.

`maxParallelContexts` تعداد slotها را تعیین می‌کند. هر slot در هر زمان یک تست را اجرا می‌کند، در حین اجرای تست فعلی پنجرهٔ تست بعدی را باز می‌کند و پنجرهٔ قبلی را در پس‌زمینه می‌بندد. بنابراین تا ۳ × `maxParallelContexts` پنجره، به‌علاوهٔ پنجرهٔ اول نشست، ممکن است برای مدت کوتاهی باز باشند: هر slot می‌تواند یک پنجرهٔ فعال، یک پنجرهٔ از پیش آماده‌شده و یک پنجرهٔ در حال بسته شدن داشته باشد. حالت موازی فقط پنجره‌هایی را می‌بندد که خودش باز کرده است.

## انتخاب بین `contexts` و `userContexts` {#choose-between-contexts-and-usercontexts}

| | `'contexts'` | `'userContexts'` |
| --- | --- | --- |
| پنجره برای هر تست | بله | بله |
| کوکی‌ها، `localStorage`، service workerها | مشترک بین همهٔ تست‌ها | ایزوله برای هر تست ([user context](https://w3c.github.io/webdriver-bidi/#user-context)) |
| ورود (Login) | یک بار، اگر تست‌ها از کوکی نشست دوباره استفاده کنند | در هر تست |
| پشتیبانی driver | هر مرورگر دارای BiDi | نیازمند پشتیبانی از `browser.createUserContext()`، در غیر این صورت اجرا با شکست مواجه می‌شود |

به‌طور پیش‌فرض `'contexts'` را انتخاب کنید. زمانی `'userContexts'` را انتخاب کنید که تست‌ها نباید کوکی‌ها یا storage یکدیگر را ببینند، برای مثال تست‌هایی که با کاربران مختلف وارد می‌شوند. مانند `'contexts'`، حالت `'userContexts'` نیز وقتی نشست WebDriver BiDi نباشد یا `'wdio:experimentalBiDiCommands'` در capabilities وجود نداشته باشد، با یک هشدار به اجرای ترتیبی برمی‌گردد. اگر driver از `browser.createUserContext` پشتیبانی نکند، اجرا به‌جای بازگشت به حالت ترتیبی، با شکست مواجه می‌شود.

تب یا پنجره‌ای که یک تست با `browser.newWindow(url)` باز می‌کند، از پنجرهٔ همان تست باز می‌شود و بنابراین کوکی‌ها و storage آن تست را دارد. برای باز کردن پنجره‌ای خارج از ایزوله‌سازی کوکی و storage تست، آن را با `browser.browsingContextCreate()` بسازید و browsing context آن را از `browser.browsingContexts()` بگیرید:

```js
const { context } = await browser.browsingContextCreate({ type: 'window' })
await browser.browsingContextNavigate({ context, url: 'https://example.com', wait: 'complete' })
const outside = (await browser.browsingContexts()).find((c) => c.contextId === context)
await outside.$('h1').getText()
```

## آنچه هر تست در اختیار دارد {#what-each-test-owns}

درون یک تست موازی، این دستورات روی پنجرهٔ خود تست عمل می‌کنند:

- ناوبری: `url`، `back`، `forward`، `refresh`، `getUrl`، `getTitle`
- دستورات element: `$`، `$$`، `shadow$`، `click`، `setValue`، `getText`، دستورات `waitFor*` و موارد دیگر
- `execute`، `actions`، `addInitScript`
- کوکی‌ها: `getCookies`، `setCookies`، `deleteCookies` از کوکی‌های پنجرهٔ تست استفاده می‌کنند (در حالت `'userContexts'`، کوکی‌های user context آن)، همان‌طور که در [تغییرات رفتاری دستورات element در BiDi](#behavior-changes-of-the-bidi-element-commands) توضیح داده شده است
- `mock()`: یک mock که در یک تست موازی ساخته شود، فقط درخواست‌های پنجرهٔ همان تست و frameهای آن را رهگیری و ثبت می‌کند، بنابراین دو تست می‌توانند یک URL یکسان را mock کنند. یک تست می‌تواند mock همان URL را که `beforeSuite` در `wdio.conf.ts` ساخته است، بازنویسی کند: mock تست در پنجرهٔ خودش پاسخ می‌دهد و mock مربوط به `beforeSuite` همچنان در پنجره‌های دیگر پاسخ می‌دهد. یک mock پیش‌فرض در `beforeSuite` بسازید و آن را در تست، یا در یک hook `before()` یا `beforeEach()` فایل spec بازنویسی کنید. [کدام mock به یک درخواست پاسخ می‌دهد](/docs/api/mock#which-mock-answers-a-request) را ببینید
- `mockClearAll()`، `mockRestoreAll()`: فقط mockهایی که تست ساخته است، از جمله در hook `before()` آن و روی تب‌هایی که باز کرده است. mockهایی که در hook `beforeSuite` در `wdio.conf.ts`، خارج از پنجره‌های تست، ساخته شده‌اند باقی می‌مانند
- اسکرین‌شات‌ها: `saveScreenshot`، `takeElementScreenshot`

## دستوراتی که در حالت موازی خطا می‌دهند {#commands-that-throw-in-parallel-mode}

برخی دستورات روی کل مرورگر یا کل نشست عمل می‌کنند، بنابراین نمی‌توانند پنجرهٔ یک تست خاص را هدف قرار دهند. درون یک تست موازی، این دستورات به‌جای تأثیر گذاشتن روی تست دیگر، خطا می‌دهند:

| دستورات | دلیل | جایگزین |
| --- | --- | --- |
| `getWindowSize`، `setWindowSize` | پنجرهٔ سیستم‌عامل مشترک است | برای تعیین اندازهٔ صفحهٔ یک تست از `browser.setViewport()` استفاده کنید. تست‌های موازی یک پنجرهٔ سیستم‌عامل را به اشتراک می‌گذارند |
| `throttleNetwork`، `throttleCPU` | روی کل مرورگر اعمال می‌شوند | آن تست‌ها را بدون حالت موازی اجرا کنید |
| `closeWindow`، `switchToParentFrame` | پنجرهٔ فوکوس‌شده را تغییر می‌دهند که بین همهٔ تست‌ها مشترک است | هر تست را در پنجرهٔ خودش نگه دارید |
| `reloadSession`، `setTimeout` | نشستی را تغییر می‌دهند که بین همهٔ تست‌ها مشترک است | آن‌ها را در hook `before` در `wdio.conf.ts` فراخوانی کنید |
| `acceptAlert`، `dismissAlert`، `getAlertText`، `sendAlertText` | alertها متعلق به یک browsing context هستند | آن‌ها را روی contextی که `browser.url()` برمی‌گرداند فراخوانی کنید: `const page = await browser.url('https://webdriver.io'); await page.acceptAlert()`. به‌جای `sendAlertText(text)` از `page.acceptAlert(text)` استفاده کنید. `dismissAlert()` و `getAlertText()` نیز روی context کار می‌کنند |
| `getComputedRole`، `getComputedLabel` | WebDriver BiDi نمی‌تواند آن‌ها را بخواند | آن تست‌ها را بدون حالت موازی اجرا کنید |

`switchWindow` در نسخهٔ v10 برای همهٔ نشست‌های WebDriver BiDi حذف شد، نه فقط در حالت موازی. این دستور خطای ``switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. Hold the browsing context returned by `browser.url()` or `browser.newWindow()`, or find one with `browser.browsingContexts()`.`` را می‌دهد. به‌جای سوئیچ کردن به context، شیء context را نگه دارید.

WebdriverIO به‌طور خودکار promptها را رد می‌کند، مگر اینکه چیزی به رویداد `dialog` گوش دهد؛ بنابراین پیش از پاسخ دادن به یک prompt از درون تست، یک listener ثبت کنید (`browser.on('dialog', () => {})`).

همهٔ دستورات دیگر WebDriver Classic نیز خطا می‌دهند. فقط `status`، `getTimeouts` و `getWindowHandles` مجاز هستند. اگر یک دستور WebdriverIO در حالت موازی، بدون اینکه شما دستور Classic را فراخوانی کرده باشید، به WebDriver Classic برگشت، لطفاً [آن را گزارش دهید](https://github.com/webdriverio/webdriverio/issues/new/choose).

## Hookها و timeoutها {#hooks-and-timeouts}

### Mocha {#mocha-1}

- `before()` و `after()` در یک فایل spec **یک بار برای هر تست** اجرا می‌شوند، نه یک بار برای هر `describe`، چون هر تست پنجرهٔ خودش را دارد. هر تست `before`، `beforeEach`، خود تست، `afterEach` و `after` را در پنجرهٔ خودش اجرا می‌کند. تنظیماتی را که باید یک بار برای هر فایل spec اجرا شوند، در hookهای `beforeSuite` / `afterSuite` در `wdio.conf.ts` قرار دهید. این hookها یک بار و خارج از هر پنجرهٔ تست اجرا می‌شوند.
- از آنجا که هر تست hookهای خودش را اجرا می‌کند، شکست یک hook فقط روی تست خودش تأثیر می‌گذارد. شکست `before()` یا `after()` یک بار برای هر تست گزارش می‌شود، نه یک بار برای `describe`، چون حالت موازی آن را یک بار برای هر تست اجرا می‌کند. شکست `beforeEach()` یا `afterEach()` سایر تست‌های `describe` را متوقف نمی‌کند، در حالی که در اجرای ترتیبی، Mocha آن‌ها را رد می‌کند. با `failHookAffectedTests` (پیش‌فرض)، تستی که به‌خاطر شکست `before()` یا `beforeEach()` رد شده، با همان متنی شکست می‌خورد که در اجرای ترتیبی. فقط عنوان hook ممکن است متفاوت باشد: یک `beforeEach()` شکست‌خورده نام تست پنجرهٔ خودش را می‌آورد (`"before each" hook for "t2"`)، در حالی که اجرای ترتیبی برای همهٔ آن‌ها نام اولین تست را می‌آورد.
- فقط `mochaOpts.timeout` اعمال می‌شود. `this.timeout()` در یک تست یا hook خطا می‌دهد و `it(...).timeout()` یا timeout یک `describe` با یک هشدار نادیده گرفته می‌شود. [timeoutهای Mocha و hookهای WebdriverIO](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks) را ببینید.
- `mochaOpts.bail` و retryهای Mocha پشتیبانی نمی‌شوند و باعث شکست اجرا می‌شوند: `mochaOpts.retries`، `this.retries(n)` در یک `describe` و `it(...).retries(n)`. `this.retries()` در یک تست یا hook خطا می‌دهد. [retryهای WebdriverIO](./Retry.md) (`it(title, fn, retries)`) در حالت موازی کار می‌کنند.
- `.only()`، `this.skip()`، `grep`، `fgrep` و `invert` مانند اجرای ترتیبی کار می‌کنند.
- خطایی که هیچ تستی منتظر آن نیست (برای مثال یک timer که خطا می‌دهد) باعث شکست تست یا hook پنجره‌ای می‌شود که از آن آمده است و سایر تست‌ها ادامه می‌یابند. همانند اجرای ترتیبی، یک unhandled rejection باعث شکست تست نمی‌شود و با `mochaOpts.allowUncaught` خطا worker را متوقف می‌کند. خطایی که پس از پایان تستش رخ دهد، در حالی که تست‌های دیگر هنوز در حال اجرا هستند، باعث شکست اجرا می‌شود و ثبت می‌شود، اما هیچ تستی آن را نشان نمی‌دهد (اجرای ترتیبی آن را روی تستی نشان می‌دهد که در آن زمان در حال اجراست). پس از بسته شدن آخرین پنجره، چنین خطایی مانند اجرای ترتیبی worker را متوقف می‌کند. همین موضوع برای خطای یک event emitter که کد شما خارج از تست ساخته است، و در Node.js 22 برای خطای `queueMicrotask()` نیز صادق است، چون پنجرهٔ تست در آنجا مشخص نیست.
- `mochaOpts.dryRun`، `forbidPending` و `checkLeaks` هنوز در حالت موازی اعمال نمی‌شوند: تست‌ها اجرا می‌شوند، یک تست pending باعث شکست نمی‌شود و نشت global گزارش نمی‌شود.

### Cucumber {#cucumber-1}

- `BeforeAll` / `AfterAll` و hookهای `beforeFeature` / `afterFeature` در `wdio.conf.ts` یک بار برای هر worker اجرا می‌شوند، نه یک بار برای هر feature. یک `BeforeAll` / `AfterAll` یک بار، هنگام شروع و هنگام پایان، گزارش می‌شود: `BeforeAll` به‌عنوان hook اولین feature و `AfterAll` به‌عنوان hook آخرین feature، همانند اجرای ترتیبی. `beforeFeature` / `afterFeature` فقط uri و feature اولین فایل feature را دریافت می‌کنند؛ این موضوع زمانی اهمیت دارد که یک worker چند فایل feature را اجرا کند، برای مثال specهای گروه‌بندی‌شده. این hookها خارج از پنجرهٔ هر سناریو اجرا می‌شوند، بنابراین نباید از دستوراتی استفاده کنند که به پنجره نیاز دارند.
- `Before` / `After`، `BeforeStep` / `AfterStep` و hookهای سناریو و step در `wdio.conf.ts` برای هر سناریو، در پنجرهٔ همان سناریو، اجرا می‌شوند.
- مقدار پیش‌فرض `cucumberOpts.strict` همانند Cucumber برابر `true` است: یک step در حالت pending باعث شکست اجرا می‌شود. برای اینکه قبول شود، `strict: false` را تنظیم کنید.
- با `failFast`، سناریوهایی که در پنجره‌های دیگر در حال اجرا هستند پس از اولین شکست به پایان می‌رسند. سناریوهایی که شروع نشده‌اند، همانند اجرای ترتیبی، به‌عنوان skipped گزارش می‌شوند.
- با `ignoreUndefinedDefinitions: true`، یک step مبهم (با `failAmbiguousDefinitions: false`) باعث شکست اجرا می‌شود، در حالی که اجرای ترتیبی در این حالت قبول می‌شود.
- formatterهای Cucumber (`format`، `formatOptions`، `publish`) اجرا نمی‌شوند، بنابراین هیچ فایلی نمی‌نویسند.
- خطایی که هیچ stepی منتظر آن نیست (برای مثال یک timer که خطا می‌دهد، یا یک unhandled rejection) همانند اجرای ترتیبی باعث شکست step یا hook پنجره‌ای می‌شود که از آن آمده است و سایر سناریوها ادامه می‌یابند. خطایی که پس از پایان سناریوی خود رخ دهد، در حالی که سناریوهای دیگر هنوز در حال اجرا هستند، باعث شکست اجرا می‌شود و ثبت می‌شود، اما هیچ stepی آن را نشان نمی‌دهد (اجرای ترتیبی آن را روی stepی نشان می‌دهد که در آن زمان در حال اجراست). همین موضوع برای خطای یک event emitter که کد شما خارج از سناریو ساخته است، و در Node.js 22 برای خطای `queueMicrotask()` نیز صادق است، چون پنجرهٔ سناریو در آنجا مشخص نیست. خطا در `BeforeAll` / `AfterAll` همانند اجرای ترتیبی باعث شکست همان hook می‌شود.

### هر دو framework {#both-frameworks}

پنجرهٔ یک تست به محض پایان تست بسته می‌شود. timerها یا promiseهایی را شروع نکنید که پس از پایان تست همچنان در حال اجرا باشند.

## تغییرات رفتاری دستورات element در BiDi {#behavior-changes-of-the-bidi-element-commands}

`'wdio:experimentalBiDiCommands': true` پیاده‌سازی چندین دستور element را در همهٔ تست‌های نشست، چه ترتیبی و چه موازی، جایگزین می‌کند:

- `addValue` و `clearValue` رویدادهای DOM مصنوعی ارسال می‌کنند، نه رویدادهای کلید trusted.
- `getAttribute` از قوانین WebDriver برای مقادیر property و attribute پیروی می‌کند.
- `click` از طریق Actions API ارسال می‌شود.
- در صفحه‌ای بدون host، مانند `about:blank`، `setCookies` برای کوکی بدون `domain` خطا می‌دهد.
- `getCookies`، `setCookies` و `deleteCookies` همانند Puppeteer از cookie jar پنجره (storage partition مربوط به user context آن در WebDriver BiDi) استفاده می‌کنند. `getCookies` و `deleteCookies` کوکی‌هایی را که صفحه بر اساس domain و path می‌بیند، یا در صورت وجود `domain` در فیلتر، کوکی‌های آن domain را، صرف‌نظر از صفحهٔ باز، در نظر می‌گیرند. کوکی‌های secure و کوکی‌های partitioned (CHIPS) در نتیجه باقی می‌مانند، از جمله کوکی host صفحه که تحت یک سایت top-level دیگر partition شده است. `setCookies` مقدار `domain` را همان‌طور که داده شده ارسال می‌کند: `example.com` یک کوکی host-only است و `.example.com` به subdomainها نیز ارسال می‌شود. `getCookies(filter, sourceOrigin)` storage partition آن origin را در WebDriver BiDi می‌خواند و `getCookies(filter, null)` همهٔ کوکی‌های پنجره را. `sameSite` در نتیجه با حروف کوچک است. خطاهای BiDi با WebDriver Classic دوباره امتحان نمی‌شوند.

مجموعه تست‌های خود را یک بار با این capability و بدون `parallelMode` اجرا کنید تا تست‌هایی را که به رفتار Classic وابسته‌اند پیدا کنید.

## Reporterها {#reporters}

Reporterهایی که [`@wdio/reporter`](./CustomReporter.md) را extend می‌کنند، تست‌های موازی را زیر suite درست گزارش می‌دهند و هر دستور را به تستی پیوست می‌کنند که browsing context آن، دستور را ارسال کرده است.

`@wdio/allure-reporter` از حالت موازی با Mocha و Cucumber پشتیبانی می‌کند. با Mocha، نتیجهٔ یک تست را زمانی می‌نویسد که تست و hookهای `afterEach()` و `after()` آن پایان یابند. hookهای `before()` و `after()` در حالت موازی یک بار برای هر تست اجرا می‌شوند، بنابراین گزارش fixtureهای آن‌ها را یک بار برای هر تست نشان می‌دهد. با Cucumber، هر سناریو نتیجه، stepها و پیوست‌های خودش را حفظ می‌کند.

`@wdio/spec-reporter` از حالت موازی پشتیبانی می‌کند: هر بلوک `describe` در Mocha و هر سناریو در Cucumber زیر والد خودش نمایش داده می‌شود، حتی وقتی تست‌ها هم‌زمان اجرا شوند.

`@wdio/cucumberjs-json-reporter` از حالت موازی پشتیبانی می‌کند: هر سناریو stepها، hookها، خطوط step و پیوست‌های خودش را حفظ می‌کند. پیوستی از کدی که خارج از یک سناریو اجرا می‌شود، مانند hook `after` در WebdriverIO، به سناریویی می‌رود که آخر از همه شروع شده است. hook شکست‌خوردهٔ `BeforeAll` یا `AfterAll` در JSON نیست، چون سناریویی برای پیوست شدن به آن ندارد.

`@wdio/html-reporter` از حالت موازی با Mocha و Cucumber پشتیبانی می‌کند. هر log، اسکرین‌شات و ویدیو را زیر تستی نشان می‌دهد که آن را ارسال کرده است، حتی اگر از یک hook یا پس از پایان تست آمده باشد. رویدادی از کدی که خارج از تست اجرا می‌شود، مانند یک hook `AfterAll` یا یک callback `browser.on()` (هر listener برای کل نشست است و رویدادهای همهٔ پنجره‌های تست را دریافت می‌کند)، به تستی می‌رود که آخر از همه شروع شده است و reporter یک هشدار ثبت می‌کند. رویدادی از پیش از اولین تست (برای مثال hook `before` در پیکربندی) به اولین تستی می‌رود که شروع می‌شود.

`@wdio/video-reporter` هر تست موازی را در ویدیوی جداگانهٔ خودش ضبط می‌کند و آن را در Allure به همان تست پیوست می‌کند.

یک reporter سفارشی نباید فرض کند که یک تست پیش از شروع تست بعدی پایان می‌یابد. [Reporterها و تست‌های موازی](./CustomReporter.md#reporters-and-parallel-tests) را ببینید.

## ارائه‌دهندگان ابری {#cloud-vendors}

ارائه‌دهندگان ابری برای هر نشست مرورگر یک ویدیو، یک مجموعه log و یک وضعیت تست ثبت می‌کنند. در حالت موازی، تست‌های زیادی آن نشست را به اشتراک می‌گذارند، بنابراین داشبورد ارائه‌دهنده نمی‌تواند ویدیو، logها یا وضعیت قبول/رد را به تفکیک تست جدا کند. `userContexts` همچنین نیاز دارد که grid ارائه‌دهنده از `browser.createUserContext` (و با Mocha از `browser.removeUserContext`) پشتیبانی کند. حالت موازی هنوز روی هیچ ارائه‌دهندهٔ ابری آزمایش نشده است.

توصیه می‌کنیم هنگام اجرا روی یک ارائه‌دهندهٔ ابری، حالت موازی را غیرفعال نگه دارید و برای اجرای موازی فایل‌های spec از [`maxInstances`](./OrganizingTestSuites.md) استفاده کنید. برای غیرفعال کردن آن، `parallelMode` را از گزینه‌های framework حذف کنید. اگر فقط `'wdio:experimentalBiDiCommands'` را حذف کنید، تست‌ها یکی پس از دیگری اجرا می‌شوند و هر اجرا یک هشدار ثبت می‌کند.

## عیب‌یابی {#troubleshooting}

### `parallelMode: "contexts" requires 'wdio:experimentalBiDiCommands': true to be set in capabilities` {#parallelmode-contexts-requires-wdioexperimentalbidicommands-true-to-be-set-in-capabilities}

`'wdio:experimentalBiDiCommands': true` را به capability اضافه کنید. بدون آن، تست‌ها یکی پس از دیگری اجرا می‌شوند. با Cucumber، پیام به این صورت است: `Parallel mode (cucumberOpts.parallelMode: "contexts") requires "wdio:experimentalBiDiCommands" to be set in capabilities`.

### `... is set but the browser session does not support WebDriver Bidi` {#-is-set-but-the-browser-session-does-not-support-webdriver-bidi}

نشست از WebDriver Classic استفاده می‌کند. `'wdio:enforceWebDriverClassic': true` را از capability حذف کنید، یا از مرورگر و driverی با پشتیبانی WebDriver BiDi استفاده کنید. با Cucumber، پیام به این صورت است: `Parallel mode (cucumberOpts.parallelMode: "contexts") requires a WebDriver Bidi session. Falling back to sequential execution.`

### `parallelMode: "userContexts" requires browser.createUserContext and browser.removeUserContext, which this driver does not support` {#parallelmode-usercontexts-requires-browsercreateusercontext-and-browserremoveusercontext-which-this-driver-does-not-support}

driver نمی‌تواند user context بسازد. از `parallelMode: 'contexts'` استفاده کنید یا مرورگر و driver را به‌روزرسانی کنید. با Cucumber، پیام به این صورت است: `cucumberOpts.parallelMode "userContexts" requires browser.createUserContext, which this driver does not provide. Use a driver with BiDi user context support or set parallelMode to "contexts" (shares cookies and storage between scenarios).`

### `... is not supported inside parallel mode tests because ...` یا `... is not supported in parallel mode` {#-is-not-supported-inside-parallel-mode-tests-because--or--is-not-supported-in-parallel-mode}

تست یکی از دستورات بخش [دستوراتی که در حالت موازی خطا می‌دهند](#commands-that-throw-in-parallel-mode) را فراخوانی کرده است. از جایگزین موجود در جدول استفاده کنید.

### `bail is not supported in parallel mode` / `retries is not supported in parallel mode` {#bail-is-not-supported-in-parallel-mode--retries-is-not-supported-in-parallel-mode}

`mochaOpts.bail` یا `mochaOpts.retries`، یا `this.retries(n)` / `.retries(n)` تستی را که خطا نام می‌برد حذف کنید، یا فایل spec را بدون `parallelMode` اجرا کنید. برای retry یک تست در حالت موازی، از [retryهای WebdriverIO](./Retry.md) (`it(title, fn, retries)`) استفاده کنید.

### `Suite-level hooks (before()/after()) run once per test in parallel mode` {#suite-level-hooks-beforeafter-run-once-per-test-in-parallel-mode}

فایل spec دارای hookهای `before()` یا `after()` است. این hookها برای هر تست اجرا می‌شوند. تنظیماتی را که باید فقط یک بار اجرا شوند، به `beforeSuite` / `afterSuite` در `wdio.conf.ts` منتقل کنید.

## صفحات مرتبط {#related-pages}

- [سازماندهی مجموعه تست‌ها](./OrganizingTestSuites.md): اجرای موازی فایل‌های spec با `maxInstances`
- [Sharding](./Sharding.md): تقسیم مجموعه تست بین چند ماشین
- [Frameworkها](./Frameworks.md): همهٔ گزینه‌های Mocha و Cucumber
- [پروتکل‌های خودکارسازی](./AutomationProtocols.md): WebDriver BiDi و WebDriver Classic