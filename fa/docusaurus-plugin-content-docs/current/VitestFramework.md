---
id: vitest-framework
title: فریم‌ورک Vitest
description: "اجرای specهای Vitest با WDIO testrunner: پیکربندی framework 'vitest' و vitestOpts، اشتراک‌گذاری راه‌اندازی با globalSetup و setupFiles، و استفاده از fixtureها، تست‌های هم‌زمان، mockها، snapshotها و retryها."
---

زمانی از فریم‌ورک Vitest (`framework: 'vitest'`) استفاده کنید که می‌خواهید API تست Vitest را در specهای WebdriverIO خود داشته باشید، به‌ویژه [fixtureها](pageobjects#page-objects-as-fixtures) با `test.extend` و `test.concurrent`. Vitest زمان‌بندی تست‌ها را انجام می‌دهد، بنابراین testrunner هیچ worker مربوط به WDIO را راه‌اندازی نمی‌کند. Mocha همچنان گزینه پیش‌فرض برای بیشتر پروژه‌ها است، به [فریم‌ورک‌ها](frameworks) مراجعه کنید.

## نصب {#installation}

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner @wdio/junit-reporter vitest --save-dev
```

`vitest` یک peer dependency است، بنابراین پروژه شما و adapter از یک نسخه مشترک استفاده می‌کنند. `expect-webdriverio` همراه با adapter نصب می‌شود. `npm init wdio` گزینه Vitest را برای پروژه‌های جدید E2E وب و موبایل ارائه می‌دهد، و `npx wdio install framework vitest` آن را در یک پروژه موجود راه‌اندازی می‌کند.

## پیکربندی {#configuration}

پیکربندی زیر تمام گزینه‌هایی را که این راهنما به آن‌ها اشاره می‌کند تنظیم می‌کند.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    framework: 'vitest',
    specs: ['./test/specs/**/*.spec.ts'],
    baseUrl: 'https://the-internet.herokuapp.com',
    maxInstances: 2,
    bail: 1,
    capabilities: [{
        browserName: 'chrome',
        webSocketUrl: true,
        'wdio:experimentalBiDiCommands': true,
        'goog:chromeOptions': { args: ['--headless=new'] }
    }],
    reporters: [['junit', { outputDir: './results' }]],
    vitestOpts: {
        parallelMode: 'contexts',
        maxParallelContexts: 4,
        globalSetup: ['./global-setup.ts'],
        setupFiles: ['./setup.ts'],
        retry: 2,
        testTimeout: 60_000,
        hookTimeout: 120_000,
        sequence: { shuffle: true, seed: 42 },
        reporters: ['default', ['junit', { outputFile: './results/vitest-junit.xml' }]]
    },
    before: async function () {
        await browser.setWindowSize(1280, 800)
    }
}
```

`vitestOpts` گزینه‌های `test` در Vitest را می‌پذیرد، به‌جز دو گزینه که خود فریم‌ورک آن‌ها را می‌خواند:

- `parallelMode`: تست‌های `test.concurrent` را به‌طور هم‌زمان اجرا می‌کند، هر کدام در browsing context مخصوص به خود. به یک نشست WebDriver BiDi نیاز دارد. زمانی که تست‌ها وارد حساب کاربری می‌شوند یا کوکی‌ها را تغییر می‌دهند، `'userContexts'` را انتخاب کنید، زیرا به هر تست فضای ذخیره‌سازی مخصوص به خودش را می‌دهد.
- `maxParallelContexts`: تعداد تست‌های هم‌زمانی که در یک لحظه اجرا می‌شوند را محدود می‌کند. به `maxConcurrency` در Vitest نگاشت می‌شود. پیش‌فرض: `os.cpus().length`.

فریم‌ورک همیشه `include` (از `specs` در WDIO) و `pool` را خودش تنظیم می‌کند، بنابراین مقادیر آن‌ها در `vitestOpts` هیچ تأثیری ندارند.

گزینه سطح بالای `bail` مقدار `bail` در Vitest را تنظیم می‌کند، و `maxInstances` (یا `wdio:maxInstances` برای هر capability) مقدار `maxWorkers` در Vitest را تنظیم می‌کند. reporterهای WDIO در `reporters` نتایج را دریافت می‌کنند، در حالی که `vitestOpts.reporters` خروجی خود Vitest را پیکربندی می‌کند، به [Reporterها](#reporters) مراجعه کنید.

آن را مانند هر پروژه WDIO دیگری اجرا کنید:

```sh
npx wdio run wdio.conf.ts
```

## Globalها و TypeScript {#globals-and-typescript}

globalهای Vitest در زمان اجرا فعال هستند. `browser`، `driver`، `$`، `$$` و `expect` نیز global هستند، بنابراین specها آن‌ها را import نمی‌کنند. `waitforTimeout` و `waitforInterval` از پیکربندی، مقادیر پیش‌فرض انتظارهای `expect` را تنظیم می‌کنند.

`describe`، `test` و hookها را از `vitest` import کنید تا TypeScript نوع‌های آن‌ها را بشناسد.

`expect` سراسری همان [کتابخانه assertion](assertion) در WebdriverIO (`expect-webdriverio`) است که جایگزین `expect` خود Vitest می‌شود. هرگز `import { expect } from 'vitest'` نکنید: آن `expect` هیچ matcher مربوط به WebdriverIO مانند `toBeDisplayed` ندارد. برای matcherهای Vitest مانند snapshotها، از `expect` موجود در context تست استفاده کنید، به [Snapshotها](#snapshots) مراجعه کنید.

هر capability به یک پروژه Vitest با نام `<browserName>-<index>` تبدیل می‌شود، برای مثال `chrome-0`. هر فایل spec نشست مرورگر مخصوص به خود را در `beforeAll` باز می‌کند و در `afterAll` می‌بندد.

برای TypeScript، `@wdio/globals/types` و `@wdio/vitest-framework` را به `types` اضافه کنید تا globalها و `vitestOpts` نوع‌دار شوند:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

## راه‌اندازی سراسری {#global-setup}

`vitestOpts.globalSetup` در هر `wdio run` یک بار در پردازه اصلی Vitest اجرا می‌شود، نه یک بار برای هر capability. در آنجا هیچ نشست مرورگری وجود ندارد، بنابراین `browser` تعریف‌نشده (undefined) است. از آن برای راه‌اندازی API یا داده‌ها استفاده کنید.
مقادیر را با `project.provide(key, value)` در فایل setup و `inject(key)` از `vitest` در spec به specها منتقل کنید:

```ts title="global-setup.ts"
import type { TestProject } from 'vitest/node'

declare module 'vitest' {
    export interface ProvidedContext {
        testUser: { name: string, password: string }
    }
}

export default async function setup (project: TestProject) {
    project.provide('testUser', { name: `user-${Date.now()}`, password: 'SuperSecret!' })
}
```

```ts title="test/specs/login.spec.ts"
import { inject, test } from 'vitest'

test('logs in with the provided user', async ({ expect }) => {
    await browser.url('/login')
    expect(inject('testUser').name).toMatch(/^user-/)
})
```

افزونه نوعی `ProvidedContext` فقط زمانی به `inject()` نوع می‌دهد که `global-setup.ts` بخشی از برنامه `tsconfig.json` شما باشد.

hookهای `onPrepare` و `onComplete` در WDIO جایگزین مناسبی هستند وقتی به پیکربندی WDIO یا سرویس‌های launcher نیاز دارید. آن‌ها یک بار در launcher اجرا می‌شوند. تغییراتی که در `onPrepare` روی پیکربندی سطح بالا انجام می‌شوند به specها نمی‌رسند، زیرا هر worker در Vitest فایل پیکربندی را دوباره تجزیه می‌کند. اما تغییرات روی capabilityها به آن‌ها می‌رسند.

## hookهای سراسری و فایل‌های setup {#global-hooks-and-setup-files}

hookهای WDIO در `wdio.conf.ts` در worker مربوط به Vitest اجرا می‌شوند: `beforeSession`، `before`، `beforeTest`، `afterTest`، `beforeCommand`، `afterCommand`، `after` و `afterSession`. `beforeSession`، `before`، `after` و `afterSession` یک بار برای هر فایل spec اجرا می‌شوند، و `beforeTest` و `afterTest` یک بار برای هر تست. hookهای launcher یعنی `onPrepare` و `onComplete` یک بار در هر اجرا اجرا می‌شوند.

این hookها اجرا نمی‌شوند: `beforeSuite`، `afterSuite`، `beforeHook`، `afterHook`، `beforeAssertion`، `afterAssertion`، `onWorkerStart` و `onWorkerEnd`.

برای کدی که باید پیرامون هر تست از هر spec اجرا شود، از یک فایل setup استفاده کنید. `vitestOpts.setupFiles` یک بار برای هر فایل spec و پیش از تست‌های آن اجرا می‌شود. hookهای ریشه `beforeEach` یا `afterEach` را در آنجا ثبت کنید تا روی همه specها اعمال شوند. این مثال هنگام شکست یک تست، از صفحه عکس می‌گیرد:

```ts title="setup.ts"
import { mkdirSync } from 'node:fs'
import { beforeEach, onTestFailed } from 'vitest'

beforeEach(({ task }) => {
    onTestFailed(async () => {
        mkdirSync('./results', { recursive: true })
        await browser.saveScreenshot(`./results/${task.fullTestName.replace(/\W+/g, '_')}.png`)
    })
})
```

`onTestFailed` هندلر را فقط برای تست جاری ثبت می‌کند، بنابراین هنگام اجرای هم‌زمان تست‌ها نیز درست عمل می‌کند. آرگومان context مربوط به hook را destructure کنید (`({ task })`)، نه یک پارامتر ساده: به محض اینکه یک spec از `test.extend` استفاده کند، Vitest hookهایی را که اولین آرگومانشان یک object pattern نیست با خطای `FixtureParseError` رد می‌کند.

## Fixtureها {#fixtures}

fixtureهای Vitest که با `test.extend` تعریف می‌شوند، به هر تست یک page object می‌دهند که آن تست در امضای خود اعلام می‌کند. یک fixture با دامنه فایل (`{ scope: 'file' }`) به‌جای آن یک بار برای هر فایل spec اجرا می‌شود. اولین آرگومان یک fixture باید destructure شود، حتی زمانی که از هیچ fixture دیگری استفاده نمی‌کند:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

export const test = base.extend<{ browserName: string }>({
    // Vitest نیاز دارد که اولین آرگومان destructure شود
    // eslint-disable-next-line no-empty-pattern
    browserName: [async ({}, use) => {
        await use(browser.capabilities.browserName)
    }, { scope: 'file' }]
})
```

page objectهای با دامنه تست نیز به همین شکل کار می‌کنند. fixtureها در تست‌های `test.concurrent` نیز اجرا می‌شوند، بنابراین دستورات آن‌ها پنجره همان تست را هدف قرار می‌دهند. بخش [page objectها به‌عنوان fixture](pageobjects#page-objects-as-fixtures) یک مثال کامل با ورود و خروج از حساب کاربری دارد.

## تست‌های هم‌زمان {#concurrent-tests}

`describe.concurrent` و `test.concurrent` تست‌های یک فایل spec را به‌طور هم‌زمان اجرا می‌کنند، هر کدام در پنجره مرورگر مخصوص به خود. آن‌ها به `vitestOpts.parallelMode` و یک نشست WebDriver BiDi (`webSocketUrl: true`) همراه با capability `'wdio:experimentalBiDiCommands': true` نیاز دارند. برای آگاهی از تغییرات در دستورات element، به [تست‌های موازی در یک فایل Spec](ParallelTests.md) مراجعه کنید.

```ts title="test/specs/checkout.spec.ts"
import { describe, test } from 'vitest'

describe.concurrent('checkout', () => {
    test('guest', async () => {
        await browser.url('/checkout')
        await expect($('h1')).toHaveText('Checkout')
    })

    test('member', async () => {
        await browser.url('/checkout?member=1')
        await expect($('h1')).toHaveText('Checkout')
    })
})
```

بدون `parallelMode`، اجرا با این خطا شکست می‌خورد:

```
test.concurrent needs vitestOpts.parallelMode ('contexts' | 'userContexts'): concurrent tests would share one window
```

بدون capability، با این خطا شکست می‌خورد:

```
test.concurrent with vitestOpts.parallelMode needs the 'wdio:experimentalBiDiCommands': true capability, so commands run in the window of their test
```

## تست‌های جدولی {#table-tests}

`test.for` هر مورد را به‌عنوان آرگومان اول و context تست را به‌عنوان آرگومان دوم ارسال می‌کند، بنابراین می‌توانید در آنجا از `expect` موجود در context استفاده کنید:

```ts title="test/specs/search.spec.ts"
import { describe, test } from 'vitest'

test.for(['webdriver', 'vitest'])('searches for %s', async (term, { expect }) => {
    await browser.url(`/search?q=${term}`)
    expect(await $('h1').getText()).toContain(term)
})

describe.each([
    { term: 'webdriver', expected: 'WebdriverIO' },
    { term: 'vitest', expected: 'Vitest' }
])('search for $term', ({ term, expected }) => {
    test('shows the result', async () => {
        await browser.url(`/search?q=${term}`)
        await expect($('h1')).toHaveText(expected, { containing: true })
    })
})
```

`test.each` برای تست‌های منفرد به همان شکل `describe.each` کار می‌کند.

## تلاش مجدد (Retry) {#retries}

`vitestOpts.retry` هر تست ناموفق را دوباره اجرا می‌کند. یک تست می‌تواند تعداد مخصوص به خود را به‌عنوان آرگومان دوم تنظیم کند، و `test.fails` زمانی موفق می‌شود که تست خطا پرتاب کند:

```ts title="test/specs/report.spec.ts"
import { test } from 'vitest'

test('loads the report', { retry: 2 }, async () => {
    await browser.url('/report')
    await expect($('#report')).toBeDisplayed()
})

test.fails('keeps the legacy banner hidden', async () => {
    await browser.url('/')
    await expect($('#legacy-banner')).toBeDisplayed()
})
```

هر تلاش به reporterهای WDIO گزارش می‌شود: تلاش‌های ناموفق به‌عنوان retry و آخرین تلاش به‌عنوان نتیجه. `specFileRetries` نادیده گرفته می‌شود، به‌جای آن از `vitestOpts.retry` استفاده کنید.

## Sharding و فیلتر کردن {#sharding-and-filtering}

`wdio run --shard=1/2` توسط launcher در WDIO مدیریت می‌شود. این دستور فایل‌های spec را بین shardها تقسیم می‌کند، و shardی که هیچ فایل specی ندارد بدون راه‌اندازی Vitest خارج می‌شود:

```sh
npx wdio run wdio.conf.ts --shard=1/2
```

`vitestOpts.shard` رشته shard در Vitest را می‌پذیرد، برای مثال `'1/2'`، و به Vitest ارسال می‌شود که خودش تست‌ها را shard می‌کند:

```ts title="wdio.conf.ts"
vitestOpts: {
    shard: '1/2'
}
```

این دو را با هم ترکیب نکنید. launcher ابتدا فایل‌های spec را تقسیم می‌کند، سپس Vitest دوباره آن‌ها را درون هر shard تقسیم می‌کند، بنابراین این ترکیب دو بار shard می‌کند و هر shard فقط بخشی از specهای خود را اجرا می‌کند.

`--spec` و `exclude` فایل‌های spec را انتخاب می‌کنند، همانند سایر فریم‌ورک‌ها. `wdio run` گزینه `--grep` ندارد، بنابراین برای اجرای فقط تست‌هایی که نامشان مطابقت دارد، از `vitestOpts.testNamePattern` استفاده کنید:

```ts title="wdio.conf.ts"
vitestOpts: {
    testNamePattern: /checkout/
}
```

از `sequence.shuffle` همراه با `sequence.seed` در `vitestOpts` استفاده کنید تا تست‌ها را با ترتیبی تصادفی و قابل بازتولید اجرا کنید، همان‌طور که در مثال [پیکربندی](#configuration) نشان داده شده است.

## Mocking {#mocking}

API مربوط به mocking در Vitest در worker مربوط به Vitest کار می‌کند، بنابراین کد Node شما، مانند یک ماژول کمکی، را mock می‌کند و روی دستورات مرورگر spy می‌گذارد:

```ts title="test/specs/mocking.spec.ts"
import { afterEach, describe, test, vi } from 'vitest'

import { formatPrice } from '../helpers/price.js'

vi.mock('../helpers/price.js', () => ({
    formatPrice: vi.fn(() => 'mocked price')
}))

describe('mocking', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    test('replaces a helper', async ({ expect }) => {
        expect(formatPrice(10)).toBe('mocked price')
    })

    test('spies on a browser command', async ({ expect }) => {
        const getTitle = vi.spyOn(browser, 'getTitle')
        await browser.url('/')
        await browser.getTitle()
        expect(getTitle).toHaveBeenCalledTimes(1)
    })
})
```

`vi.useFakeTimers()` فقط تایمرهای worker مربوط به Node را جعل می‌کند، نه ساعت مرورگر را. برای کنترل زمان در صفحه، از `browser.emulate('clock')` استفاده کنید.

## Snapshotها {#snapshots}

`expect` سراسری همان کتابخانه assertion در WebdriverIO است که هیچ matcher مربوط به snapshot ندارد. برای `toMatchSnapshot` و `toMatchInlineSnapshot` از `expect` موجود در context تست استفاده کنید. `expect` موجود در context هیچ matcher مربوط به WebdriverIO مانند `toBeDisplayed` ندارد، بنابراین ابتدا متن را استخراج کنید:

```ts title="test/specs/todo.spec.ts"
import { test } from 'vitest'

test('matches the todo list', async ({ expect }) => {
    await browser.url('/todo')
    const items = await $$('#todo-list li').map((item) => item.getText())
    expect(items).toMatchSnapshot()
})
```

## رد کردن تست‌ها {#skipping-tests}

یک تست را در زمان اجرا با `ctx.skip(condition, note)` رد کنید، که در صورت درست بودن شرط، تست را متوقف می‌کند:

```ts title="test/specs/banner.spec.ts"
import { test } from 'vitest'

test('shows the cookie banner', async (context) => {
    context.skip(browser.capabilities.browserName !== 'chrome', 'Chrome only')
    await browser.url('/')
    await expect($('#cookie-banner')).toBeDisplayed()
})
```

`test.skipIf` در زمان جمع‌آوری تصمیم می‌گیرد، بنابراین فقط برای مقادیری از آن استفاده کنید که پیش از شروع نشست وجود دارند، مانند `process.env`. یک `test.skipIf(browser...)` در زمان جمع‌آوری با خطای `ReferenceError: browser is not defined` شکست می‌خورد، زیرا `browser` در `beforeAll` تنظیم می‌شود.

## Reporterها {#reporters}

- reporterهای فایلی WDIO در `reporters`، مانند `junit`، `allure`، `json` و `html`، نتایج را دریافت می‌کنند.
- reporterهای کنسولی `spec`، `dot` و `concise` نادیده گرفته می‌شوند، زیرا خروجی کنسول در اختیار Vitest است. برای تغییر آن، `vitestOpts.reporters` را تنظیم کنید.
- `vitestOpts.reporters` reporterهای خود Vitest، مانند `'junit'` یا `'json'`، را می‌پذیرد. reporter `html` در Vitest به نصب `@vitest/ui` نیاز دارد.
- `ctx.annotate` و برچسب‌های تست فقط به reporterهای Vitest می‌رسند.

## اجرای برنامه‌نویسی‌شده {#running-programmatically}

`Launcher.run()` کد خروج را resolve می‌کند. همانند سایر فریم‌ورک‌ها، `process.exitCode` را تنظیم نمی‌کند، بنابراین خودتان کد را به `process.exit` ارسال کنید:

```ts title="run.ts"
import { Launcher } from '@wdio/cli'

const wdio = new Launcher('./wdio.conf.ts')
const exitCode = await wdio.run()
process.exit(exitCode)
```

## محدودیت‌ها {#limitations}

[README بسته](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-vitest-framework/README.md) همه محدودیت‌ها را فهرست می‌کند. رایج‌ترین آن‌ها:

- capabilityهای Multi-remote هنوز پشتیبانی نمی‌شوند.
- `expect.poll` در دسترس نیست، زیرا `expect` سراسری از `expect-webdriverio` می‌آید.
- دستورات WebDriver به reporterهای WDIO گزارش نمی‌شوند، بنابراین Allure هیچ گام WebDriver و هیچ اسکرین‌شات خودکاری نشان نمی‌دهد.
- `--watch`، `--repeat` و `wdio:specs` یا `wdio:exclude` برای هر capability پشتیبانی نمی‌شوند. testrunner به‌جای نادیده گرفتن آن‌ها، با یک خطا متوقف می‌شود.