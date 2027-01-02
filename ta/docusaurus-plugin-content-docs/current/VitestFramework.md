---
id: vitest-framework
title: Vitest ஃபிரேம்வொர்க்
description: "WDIO testrunner மூலம் Vitest specs-ஐ இயக்குங்கள்: framework 'vitest' மற்றும் vitestOpts-ஐ உள்ளமைக்கவும், globalSetup மற்றும் setupFiles மூலம் setup-ஐப் பகிரவும், fixtures, concurrent tests, mocks, snapshots மற்றும் retries-ஐப் பயன்படுத்தவும்."
---

உங்கள் WebdriverIO specs-இல் Vitest-இன் test API தேவைப்படும்போது, குறிப்பாக `test.extend` உடன் [fixtures](pageobjects#page-objects-as-fixtures) மற்றும் `test.concurrent` தேவைப்படும்போது, Vitest ஃபிரேம்வொர்க்கை (`framework: 'vitest'`) பயன்படுத்துங்கள். Vitest டெஸ்ட்களை அட்டவணைப்படுத்துகிறது, எனவே testrunner எந்த WDIO workers-ஐயும் தொடங்காது. பெரும்பாலான projects-க்கு Mocha இயல்புநிலைத் தேர்வாகவே உள்ளது, [Frameworks](frameworks) பார்க்கவும்.

## நிறுவல் {#installation}

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner @wdio/junit-reporter vitest --save-dev
```

`vitest` ஒரு peer dependency ஆகும், எனவே உங்கள் project-உம் adapter-உம் ஒரே நகலைப் பகிர்ந்துகொள்கின்றன. `expect-webdriverio` adapter உடன் நிறுவப்படுகிறது. `npm init wdio` புதிய web மற்றும் mobile E2E projects-க்கு Vitest-ஐ வழங்குகிறது, மேலும் `npx wdio install framework vitest` ஏற்கனவே உள்ள project-இல் அதை அமைக்கிறது.

## உள்ளமைவு {#configuration}

கீழே உள்ள config இந்த வழிகாட்டி குறிப்பிடும் ஒவ்வொரு option-ஐயும் அமைக்கிறது.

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

`vitestOpts` Vitest-இன் `test` options-ஐ எடுத்துக்கொள்கிறது, ஃபிரேம்வொர்க் தானே படிக்கும் இரண்டைத் தவிர:

- `parallelMode`: `test.concurrent` டெஸ்ட்களை ஒரே நேரத்தில், ஒவ்வொன்றையும் அதன் சொந்த browsing context-இல் இயக்குகிறது. WebDriver BiDi session தேவை. டெஸ்ட்கள் login செய்யும்போது அல்லது cookies-ஐ மாற்றும்போது `'userContexts'`-ஐத் தேர்ந்தெடுக்கவும், ஏனெனில் அது ஒவ்வொரு டெஸ்டுக்கும் அதன் சொந்த storage-ஐ வழங்குகிறது.
- `maxParallelContexts`: ஒரே நேரத்தில் எத்தனை concurrent டெஸ்ட்கள் இயங்கலாம் என்பதற்கு வரம்பு விதிக்கிறது. Vitest-இன் `maxConcurrency`-க்கு map ஆகிறது. இயல்புநிலை: `os.cpus().length`.

ஃபிரேம்வொர்க் எப்போதும் `include` (WDIO `specs`-இலிருந்து) மற்றும் `pool`-ஐத் தானே அமைக்கிறது, எனவே `vitestOpts`-இல் அவற்றுக்கான மதிப்புகளுக்கு எந்த விளைவும் இல்லை.

மேல்நிலை `bail` Vitest-இன் `bail`-ஐ அமைக்கிறது, மேலும் `maxInstances` (அல்லது ஒவ்வொரு capability-க்குமான `wdio:maxInstances`) Vitest-இன் `maxWorkers`-ஐ அமைக்கிறது. `reporters`-இல் உள்ள WDIO reporters முடிவுகளைப் பெறுகின்றன, அதேசமயம் `vitestOpts.reporters` Vitest-இன் சொந்த output-ஐ உள்ளமைக்கிறது, [Reporters](#reporters) பார்க்கவும்.

மற்ற எந்த WDIO project-ஐப் போலவும் இதை இயக்குங்கள்:

```sh
npx wdio run wdio.conf.ts
```

## Globals மற்றும் TypeScript {#globals-and-typescript}

Vitest globals runtime-இல் இயக்கப்படுகின்றன. `browser`, `driver`, `$`, `$$` மற்றும் `expect` ஆகியவையும் globals ஆகும், எனவே specs அவற்றை import செய்வதில்லை. config-இல் உள்ள `waitforTimeout` மற்றும் `waitforInterval` ஆகியவை `expect`-இன் காத்திருப்புகளுக்கான இயல்புநிலைகளை அமைக்கின்றன.

TypeScript அவற்றின் types-ஐ அறியும்படி `describe`, `test` மற்றும் hooks-ஐ `vitest`-இலிருந்து import செய்யுங்கள்.

global `expect` என்பது WebdriverIO [assertion library](assertion) (`expect-webdriverio`) ஆகும், இது Vitest-இன் சொந்த `expect`-ஐ மாற்றுகிறது. ஒருபோதும் `import { expect } from 'vitest'` செய்யாதீர்கள்: அந்த `expect`-இல் `toBeDisplayed` போன்ற WebdriverIO matchers இல்லை. snapshots போன்ற Vitest matchers-க்கு, test context-இலிருந்து `expect`-ஐப் பயன்படுத்துங்கள், [Snapshots](#snapshots) பார்க்கவும்.

ஒவ்வொரு capability-யும் `<browserName>-<index>` என்று பெயரிடப்பட்ட ஒரு Vitest project ஆகிறது, எடுத்துக்காட்டாக `chrome-0`. ஒவ்வொரு spec file-உம் `beforeAll`-இல் தனது சொந்த browser session-ஐத் திறந்து `afterAll`-இல் அதை மூடுகிறது.

TypeScript-க்கு, globals மற்றும் `vitestOpts` typed ஆக இருக்கும்படி `@wdio/globals/types` மற்றும் `@wdio/vitest-framework`-ஐ `types`-இல் சேர்க்கவும்:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

## Global setup {#global-setup}

`vitestOpts.globalSetup` ஒவ்வொரு `wdio run`-க்கும் ஒருமுறை Vitest main process-இல் இயங்குகிறது, ஒவ்வொரு capability-க்கும் ஒருமுறை அல்ல. அங்கு browser session எதுவும் இல்லை, எனவே `browser` undefined ஆக இருக்கும். API அல்லது data setup-க்கு இதைப் பயன்படுத்துங்கள்.
setup file-இல் `project.provide(key, value)` மற்றும் spec-இல் `vitest`-இலிருந்து `inject(key)` மூலம் specs-க்கு மதிப்புகளை அனுப்புங்கள்:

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

`global-setup.ts` உங்கள் `tsconfig.json` program-இன் பகுதியாக இருக்கும்போது மட்டுமே `ProvidedContext` augmentation `inject()`-க்கு type வழங்குகிறது.

WDIO config அல்லது launcher services தேவைப்படும்போது WDIO `onPrepare` மற்றும் `onComplete` hooks மாற்று வழியாகும். அவை launcher-இல் ஒருமுறை இயங்குகின்றன. `onPrepare`-இல் மேல்நிலை config-இல் செய்யப்படும் மாற்றங்கள் specs-ஐ அடைவதில்லை, ஏனெனில் ஒவ்வொரு Vitest worker-உம் config file-ஐ மீண்டும் parse செய்கிறது. capabilities-இல் செய்யப்படும் மாற்றங்கள் அவற்றை அடைகின்றன.

## Global hooks மற்றும் setup files {#global-hooks-and-setup-files}

`wdio.conf.ts`-இல் உள்ள WDIO hooks Vitest worker-இல் இயங்குகின்றன: `beforeSession`, `before`, `beforeTest`, `afterTest`, `beforeCommand`, `afterCommand`, `after` மற்றும் `afterSession`. `beforeSession`, `before`, `after` மற்றும் `afterSession` ஒவ்வொரு spec file-க்கும் ஒருமுறை இயங்குகின்றன, `beforeTest` மற்றும் `afterTest` ஒவ்வொரு டெஸ்டுக்கும் ஒருமுறை இயங்குகின்றன. launcher hooks `onPrepare` மற்றும் `onComplete` ஒவ்வொரு run-க்கும் ஒருமுறை இயங்குகின்றன.

இந்த hooks இயங்காது: `beforeSuite`, `afterSuite`, `beforeHook`, `afterHook`, `beforeAssertion`, `afterAssertion`, `onWorkerStart` மற்றும் `onWorkerEnd`.

ஒவ்வொரு spec-இன் ஒவ்வொரு டெஸ்டைச் சுற்றியும் இயங்க வேண்டிய code-க்கு, ஒரு setup file-ஐப் பயன்படுத்துங்கள். `vitestOpts.setupFiles` ஒவ்வொரு spec file-க்கும் அதன் டெஸ்ட்களுக்கு முன் ஒருமுறை இயங்குகிறது. அங்கு root `beforeEach` அல்லது `afterEach` hooks-ஐப் பதிவு செய்யுங்கள், அவை ஒவ்வொரு spec-க்கும் பொருந்தும். ஒரு டெஸ்ட் தோல்வியடையும்போது இந்த எடுத்துக்காட்டு screenshot எடுக்கிறது:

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

`onTestFailed` தற்போதைய டெஸ்டுக்கு மட்டுமே handler-ஐப் பதிவு செய்கிறது, எனவே டெஸ்ட்கள் concurrent ஆக இயங்கும்போதும் அது சரியாகவே இருக்கும். hook-இன் context argument-ஐ destructure செய்யுங்கள் (`({ task })`), சாதாரண parameter ஆக அல்ல: ஒரு spec `test.extend`-ஐப் பயன்படுத்தியவுடன், முதல் argument object pattern ஆக இல்லாத hooks-ஐ Vitest `FixtureParseError` உடன் நிராகரிக்கிறது.

## Fixtures {#fixtures}

`test.extend` மூலம் வரையறுக்கப்படும் Vitest fixtures, ஒவ்வொரு டெஸ்டுக்கும் அது தனது signature-இல் அறிவிக்கும் page object-ஐ வழங்குகின்றன. file-scoped fixture (`{ scope: 'file' }`) அதற்குப் பதிலாக ஒவ்வொரு spec file-க்கும் ஒருமுறை இயங்குகிறது. fixture-இன் முதல் argument வேறு எந்த fixture-ஐயும் பயன்படுத்தாவிட்டாலும் destructure செய்யப்பட வேண்டும்:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

export const test = base.extend<{ browserName: string }>({
    // Vitest requires the first argument to be destructured
    // eslint-disable-next-line no-empty-pattern
    browserName: [async ({}, use) => {
        await use(browser.capabilities.browserName)
    }, { scope: 'file' }]
})
```

Test-scoped page objects-உம் இதே வழியில் செயல்படுகின்றன. Fixtures `test.concurrent` டெஸ்ட்களுக்குள்ளும் இயங்குகின்றன, எனவே அவற்றின் commands அந்த டெஸ்டின் window-ஐ இலக்காகக் கொள்கின்றன. [page objects as fixtures](pageobjects#page-objects-as-fixtures) பகுதியில் login மற்றும் logout உடன் கூடிய முழுமையான எடுத்துக்காட்டு உள்ளது.

## Concurrent டெஸ்ட்கள் {#concurrent-tests}

`describe.concurrent` மற்றும் `test.concurrent` ஒரு spec file-இன் டெஸ்ட்களை ஒரே நேரத்தில், ஒவ்வொன்றையும் அதன் சொந்த browser window-இல் இயக்குகின்றன. அவற்றுக்கு `vitestOpts.parallelMode` மற்றும் `'wdio:experimentalBiDiCommands': true` capability உடன் கூடிய WebDriver BiDi session (`webSocketUrl: true`) தேவை. element commands-இல் என்ன மாறுகிறது என்பதற்கு [Parallel Tests in a Spec File](ParallelTests.md) பார்க்கவும்.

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

`parallelMode` இல்லாமல், run இந்த error உடன் தோல்வியடைகிறது:

```
test.concurrent needs vitestOpts.parallelMode ('contexts' | 'userContexts'): concurrent tests would share one window
```

capability இல்லாமல், அது இவ்வாறு தோல்வியடைகிறது:

```
test.concurrent with vitestOpts.parallelMode needs the 'wdio:experimentalBiDiCommands': true capability, so commands run in the window of their test
```

## Table டெஸ்ட்கள் {#table-tests}

`test.for` ஒவ்வொரு case-ஐயும் முதல் argument ஆகவும் test context-ஐ இரண்டாவது argument ஆகவும் அனுப்புகிறது, எனவே அங்கு நீங்கள் context `expect`-ஐப் பயன்படுத்தலாம்:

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

ஒற்றை டெஸ்ட்களுக்கு `test.each`, `describe.each` போலவே செயல்படுகிறது.

## Retries {#retries}

`vitestOpts.retry` தோல்வியடையும் ஒவ்வொரு டெஸ்டையும் மீண்டும் முயற்சிக்கிறது. ஒரு டெஸ்ட் தனது சொந்த எண்ணிக்கையை இரண்டாவது argument ஆக அமைக்கலாம், மேலும் டெஸ்ட் throw செய்யும்போது `test.fails` வெற்றி பெறுகிறது:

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

ஒவ்வொரு முயற்சியும் WDIO reporters-க்குத் தெரிவிக்கப்படுகிறது: தோல்வியடைந்த முயற்சிகள் retries ஆகவும், கடைசி முயற்சி முடிவாகவும். `specFileRetries` புறக்கணிக்கப்படுகிறது, அதற்குப் பதிலாக `vitestOpts.retry`-ஐப் பயன்படுத்துங்கள்.

## Sharding மற்றும் filtering {#sharding-and-filtering}

`wdio run --shard=1/2` WDIO launcher-ஆல் கையாளப்படுகிறது. அது spec files-ஐ shards-க்கு இடையே பிரிக்கிறது, மேலும் spec files இல்லாத shard Vitest-ஐத் தொடங்காமல் வெளியேறுகிறது:

```sh
npx wdio run wdio.conf.ts --shard=1/2
```

`vitestOpts.shard` Vitest-இன் shard string-ஐ எடுத்துக்கொள்கிறது, எடுத்துக்காட்டாக `'1/2'`, மேலும் அது Vitest-க்கு அனுப்பப்படுகிறது, Vitest தானாகவே டெஸ்ட்களை shard செய்கிறது:

```ts title="wdio.conf.ts"
vitestOpts: {
    shard: '1/2'
}
```

இரண்டையும் இணைக்காதீர்கள். launcher முதலில் spec files-ஐப் பிரிக்கிறது, பின்னர் Vitest ஒவ்வொரு shard-க்குள்ளும் அவற்றை மீண்டும் பிரிக்கிறது, எனவே இந்தக் கலவை இருமுறை shard செய்கிறது, மேலும் ஒவ்வொரு shard-உம் அதன் specs-இன் ஒரு பகுதியை மட்டுமே இயக்குகிறது.

மற்ற frameworks-இல் உள்ளது போலவே, `--spec` மற்றும் `exclude` spec files-ஐத் தேர்ந்தெடுக்கின்றன. `wdio run`-இல் `--grep` option இல்லை, எனவே பெயர்கள் பொருந்தும் டெஸ்ட்களை மட்டும் இயக்க, `vitestOpts.testNamePattern`-ஐப் பயன்படுத்துங்கள்:

```ts title="wdio.conf.ts"
vitestOpts: {
    testNamePattern: /checkout/
}
```

[configuration](#configuration) எடுத்துக்காட்டில் காட்டியுள்ளபடி, நீங்கள் மீண்டும் உருவாக்கக்கூடிய சீரற்ற வரிசையில் டெஸ்ட்களை இயக்க, `vitestOpts`-இல் `sequence.shuffle`-ஐ `sequence.seed` உடன் பயன்படுத்துங்கள்.

## Mocking {#mocking}

Vitest-இன் mocking API Vitest worker-இல் செயல்படுகிறது, எனவே அது helper module போன்ற உங்கள் Node code-ஐ mock செய்கிறது, மேலும் browser commands-ஐ spy செய்கிறது:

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

`vi.useFakeTimers()` Node worker-இன் timers-ஐ மட்டுமே போலியாக்குகிறது, browser clock-ஐ அல்ல. பக்கத்தில் நேரத்தைக் கட்டுப்படுத்த, `browser.emulate('clock')`-ஐப் பயன்படுத்துங்கள்.

## Snapshots {#snapshots}

global `expect` என்பது WebdriverIO assertion library ஆகும், அதில் snapshot matchers இல்லை. `toMatchSnapshot` மற்றும் `toMatchInlineSnapshot`-க்கு test context-இலிருந்து `expect`-ஐப் பயன்படுத்துங்கள். context `expect`-இல் `toBeDisplayed` போன்ற WebdriverIO matchers இல்லை, எனவே முதலில் text-ஐப் பிரித்தெடுங்கள்:

```ts title="test/specs/todo.spec.ts"
import { test } from 'vitest'

test('matches the todo list', async ({ expect }) => {
    await browser.url('/todo')
    const items = await $$('#todo-list li').map((item) => item.getText())
    expect(items).toMatchSnapshot()
})
```

## டெஸ்ட்களைத் தவிர்த்தல் {#skipping-tests}

`ctx.skip(condition, note)` மூலம் run நேரத்தில் ஒரு டெஸ்டைத் தவிர்க்கவும், இது condition true ஆக இருக்கும்போது டெஸ்டை நிறுத்துகிறது:

```ts title="test/specs/banner.spec.ts"
import { test } from 'vitest'

test('shows the cookie banner', async (context) => {
    context.skip(browser.capabilities.browserName !== 'chrome', 'Chrome only')
    await browser.url('/')
    await expect($('#cookie-banner')).toBeDisplayed()
})
```

`test.skipIf` collection நேரத்தில் முடிவு செய்கிறது, எனவே `process.env` போன்ற, session தொடங்குவதற்கு முன்பே இருக்கும் மதிப்புகளுக்கு மட்டுமே அதைப் பயன்படுத்துங்கள். `browser` `beforeAll`-இல் அமைக்கப்படுவதால், `test.skipIf(browser...)` collection நேரத்தில் `ReferenceError: browser is not defined` உடன் தோல்வியடைகிறது.

## Reporters {#reporters}

- `junit`, `allure`, `json` மற்றும் `html` போன்ற `reporters`-இல் உள்ள WDIO file reporters முடிவுகளைப் பெறுகின்றன.
- console output-ஐ Vitest கட்டுப்படுத்துவதால், console reporters `spec`, `dot` மற்றும் `concise` புறக்கணிக்கப்படுகின்றன. அதை மாற்ற `vitestOpts.reporters`-ஐ அமைக்கவும்.
- `vitestOpts.reporters` `'junit'` அல்லது `'json'` போன்ற Vitest-இன் சொந்த reporters-ஐ ஏற்றுக்கொள்கிறது. Vitest-இன் `html` reporter-க்கு `@vitest/ui` நிறுவப்பட்டிருக்க வேண்டும்.
- `ctx.annotate` மற்றும் test tags Vitest reporters-ஐ மட்டுமே அடைகின்றன.

## Programmatic ஆக இயக்குதல் {#running-programmatically}

`Launcher.run()` exit code-ஐ resolve செய்கிறது. மற்ற frameworks-ஐப் போலவே, அது `process.exitCode`-ஐ அமைப்பதில்லை, எனவே code-ஐ நீங்களே `process.exit`-க்கு அனுப்புங்கள்:

```ts title="run.ts"
import { Launcher } from '@wdio/cli'

const wdio = new Launcher('./wdio.conf.ts')
const exitCode = await wdio.run()
process.exit(exitCode)
```

## வரம்புகள் {#limitations}

[package README](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-vitest-framework/README.md) ஒவ்வொரு வரம்பையும் பட்டியலிடுகிறது. மிகவும் பொதுவானவை:

- Multi-remote capabilities இன்னும் ஆதரிக்கப்படவில்லை.
- global `expect` `expect-webdriverio`-இலிருந்து வருவதால், `expect.poll` கிடைக்காது.
- WebDriver commands WDIO reporters-க்குத் தெரிவிக்கப்படுவதில்லை, எனவே Allure எந்த WebDriver steps-ஐயும் தானியங்கி screenshots-ஐயும் காட்டாது.
- `--watch`, `--repeat` மற்றும் ஒவ்வொரு capability-க்குமான `wdio:specs` அல்லது `wdio:exclude` ஆதரிக்கப்படவில்லை. testrunner அவற்றைப் புறக்கணிப்பதற்குப் பதிலாக error உடன் நின்றுவிடுகிறது.