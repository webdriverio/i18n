---
id: vitest-framework
title: Vitest फ्रेमवर्क
description: "WDIO testrunner के साथ Vitest specs चलाएँ: framework 'vitest' और vitestOpts कॉन्फ़िगर करें, globalSetup और setupFiles के साथ setup साझा करें, और fixtures, concurrent tests, mocks, snapshots और retries का उपयोग करें।"
---

जब आप अपने WebdriverIO specs में Vitest का test API चाहते हैं, खासकर `test.extend` और `test.concurrent` के साथ [fixtures](pageobjects#page-objects-as-fixtures), तब Vitest फ्रेमवर्क (`framework: 'vitest'`) का उपयोग करें। Vitest टेस्ट्स को शेड्यूल करता है, इसलिए testrunner कोई WDIO workers शुरू नहीं करता। अधिकांश प्रोजेक्ट्स के लिए Mocha ही डिफ़ॉल्ट विकल्प बना रहता है, [Frameworks](frameworks) देखें।

## इंस्टॉलेशन {#installation}

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner @wdio/junit-reporter vitest --save-dev
```

`vitest` एक peer dependency है, इसलिए आपका प्रोजेक्ट और adapter एक ही कॉपी साझा करते हैं। `expect-webdriverio` adapter के साथ इंस्टॉल होता है। `npm init wdio` नए web और mobile E2E प्रोजेक्ट्स के लिए Vitest का विकल्प देता है, और `npx wdio install framework vitest` इसे किसी मौजूदा प्रोजेक्ट में सेट अप करता है।

## कॉन्फ़िगरेशन {#configuration}

नीचे दिया गया config वे सभी विकल्प सेट करता है जिनका यह गाइड उल्लेख करती है।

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

`vitestOpts` Vitest के `test` विकल्प लेता है, सिवाय दो के जिन्हें फ्रेमवर्क स्वयं पढ़ता है:

- `parallelMode`: `test.concurrent` टेस्ट्स को एक ही समय पर चलाता है, हर एक को उसके अपने browsing context में। इसके लिए WebDriver BiDi session आवश्यक है। जब टेस्ट्स लॉग इन करते हैं या cookies बदलते हैं, तब `'userContexts'` चुनें, क्योंकि यह हर टेस्ट को उसका अपना storage देता है।
- `maxParallelContexts`: यह सीमित करता है कि एक साथ कितने concurrent टेस्ट चलें। यह Vitest के `maxConcurrency` से मैप होता है। डिफ़ॉल्ट: `os.cpus().length`।

फ्रेमवर्क हमेशा `include` (WDIO `specs` से) और `pool` स्वयं सेट करता है, इसलिए `vitestOpts` में इनके लिए दिए गए मानों का कोई प्रभाव नहीं होता।

टॉप-लेवल `bail` Vitest का `bail` सेट करता है, और `maxInstances` (या प्रति capability `wdio:maxInstances`) Vitest का `maxWorkers` सेट करता है। `reporters` में मौजूद WDIO reporters परिणाम प्राप्त करते हैं, जबकि `vitestOpts.reporters` Vitest के अपने आउटपुट को कॉन्फ़िगर करता है, [Reporters](#reporters) देखें।

इसे किसी भी अन्य WDIO प्रोजेक्ट की तरह चलाएँ:

```sh
npx wdio run wdio.conf.ts
```

## Globals और TypeScript {#globals-and-typescript}

Vitest globals रनटाइम पर सक्षम होते हैं। `browser`, `driver`, `$`, `$$` और `expect` भी globals हैं, इसलिए specs उन्हें import नहीं करते। config के `waitforTimeout` और `waitforInterval`, `expect` के waits के डिफ़ॉल्ट सेट करते हैं।

`describe`, `test` और hooks को `vitest` से import करें ताकि TypeScript उनके types जान सके।

global `expect` WebdriverIO की [assertion library](assertion) (`expect-webdriverio`) है, जो Vitest के अपने `expect` को प्रतिस्थापित करती है। कभी भी `import { expect } from 'vitest'` न करें: उस `expect` में `toBeDisplayed` जैसे WebdriverIO matchers नहीं होते। snapshots जैसे Vitest matchers के लिए, test context से मिलने वाले `expect` का उपयोग करें, [Snapshots](#snapshots) देखें।

हर capability एक Vitest project बन जाती है, जिसका नाम `<browserName>-<index>` होता है, उदाहरण के लिए `chrome-0`। हर spec फ़ाइल `beforeAll` में अपना browser session खोलती है और `afterAll` में उसे बंद करती है।

TypeScript के लिए, `@wdio/globals/types` और `@wdio/vitest-framework` को `types` में जोड़ें ताकि globals और `vitestOpts` typed हों:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

## Global setup {#global-setup}

`vitestOpts.globalSetup` Vitest main process में प्रति `wdio run` एक बार चलता है, प्रति capability एक बार नहीं। वहाँ कोई browser session मौजूद नहीं होता, इसलिए `browser` undefined होता है। इसका उपयोग API या डेटा setup के लिए करें।
setup फ़ाइल में `project.provide(key, value)` और spec में `vitest` से `inject(key)` के द्वारा specs को मान सौंपें:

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

`ProvidedContext` augmentation `inject()` को केवल तभी type करता है जब `global-setup.ts` आपके `tsconfig.json` program का हिस्सा हो।

जब आपको WDIO config या launcher services की आवश्यकता हो, तब WDIO के `onPrepare` और `onComplete` hooks विकल्प हैं। ये launcher में एक बार चलते हैं। `onPrepare` में टॉप-लेवल config में किए गए बदलाव specs तक नहीं पहुँचते, क्योंकि हर Vitest worker config फ़ाइल को फिर से parse करता है। capabilities में किए गए बदलाव उन तक पहुँचते हैं।

## Global hooks और setup फ़ाइलें {#global-hooks-and-setup-files}

`wdio.conf.ts` में मौजूद WDIO hooks Vitest worker में चलते हैं: `beforeSession`, `before`, `beforeTest`, `afterTest`, `beforeCommand`, `afterCommand`, `after` और `afterSession`। `beforeSession`, `before`, `after` और `afterSession` प्रति spec फ़ाइल एक बार चलते हैं, `beforeTest` और `afterTest` प्रति टेस्ट एक बार। launcher hooks `onPrepare` और `onComplete` प्रति run एक बार चलते हैं।

ये hooks नहीं चलते: `beforeSuite`, `afterSuite`, `beforeHook`, `afterHook`, `beforeAssertion`, `afterAssertion`, `onWorkerStart` और `onWorkerEnd`।

ऐसे कोड के लिए जिसे हर spec के हर टेस्ट के आसपास चलना चाहिए, setup फ़ाइल का उपयोग करें। `vitestOpts.setupFiles` प्रति spec फ़ाइल उसके टेस्ट्स से पहले एक बार चलता है। वहाँ root `beforeEach` या `afterEach` hooks रजिस्टर करें, और वे हर spec पर लागू होंगे। यह उदाहरण टेस्ट विफल होने पर screenshot लेता है:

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

`onTestFailed` handler को केवल वर्तमान टेस्ट के लिए रजिस्टर करता है, इसलिए टेस्ट्स के concurrent रूप से चलने पर भी यह सही रहता है। hook के context argument को destructure करें (`({ task })`), साधारण parameter नहीं: जैसे ही कोई spec `test.extend` का उपयोग करता है, Vitest उन hooks को `FixtureParseError` के साथ अस्वीकार कर देता है जिनका पहला argument object pattern नहीं है।

## Fixtures {#fixtures}

`test.extend` से परिभाषित Vitest fixtures, हर टेस्ट को वह page object देते हैं जिसे वह अपने signature में घोषित करता है। file-scoped fixture (`{ scope: 'file' }`) इसके बजाय प्रति spec फ़ाइल एक बार चलता है। fixture का पहला argument destructure किया जाना चाहिए, भले ही वह किसी अन्य fixture का उपयोग न करे:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

export const test = base.extend<{ browserName: string }>({
    // Vitest के लिए पहले argument का destructure होना आवश्यक है
    // eslint-disable-next-line no-empty-pattern
    browserName: [async ({}, use) => {
        await use(browser.capabilities.browserName)
    }, { scope: 'file' }]
})
```

Test-scoped page objects भी इसी तरह काम करते हैं। Fixtures `test.concurrent` टेस्ट्स के अंदर भी चलते हैं, इसलिए उनके commands उस टेस्ट की window को लक्षित करते हैं। [page objects as fixtures](pageobjects#page-objects-as-fixtures) सेक्शन में login और logout के साथ एक पूरा उदाहरण है।

## Concurrent टेस्ट्स {#concurrent-tests}

`describe.concurrent` और `test.concurrent` एक spec फ़ाइल के टेस्ट्स को एक ही समय पर चलाते हैं, हर एक को उसकी अपनी browser window में। इनके लिए `vitestOpts.parallelMode` और `'wdio:experimentalBiDiCommands': true` capability के साथ एक WebDriver BiDi session (`webSocketUrl: true`) आवश्यक है। element commands में क्या बदलता है, इसके लिए [Parallel Tests in a Spec File](ParallelTests.md) देखें।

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

`parallelMode` के बिना, run इस error के साथ विफल होता है:

```
test.concurrent needs vitestOpts.parallelMode ('contexts' | 'userContexts'): concurrent tests would share one window
```

capability के बिना, यह इसके साथ विफल होता है:

```
test.concurrent with vitestOpts.parallelMode needs the 'wdio:experimentalBiDiCommands': true capability, so commands run in the window of their test
```

## Table टेस्ट्स {#table-tests}

`test.for` हर case को पहले argument के रूप में और test context को दूसरे के रूप में पास करता है, इसलिए आप वहाँ context `expect` का उपयोग कर सकते हैं:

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

`test.each` एकल टेस्ट्स के लिए `describe.each` की तरह ही काम करता है।

## Retries {#retries}

`vitestOpts.retry` हर विफल टेस्ट को फिर से चलाता है। कोई टेस्ट दूसरे argument के रूप में अपनी संख्या सेट कर सकता है, और `test.fails` तब पास होता है जब टेस्ट throw करता है:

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

हर प्रयास WDIO reporters को रिपोर्ट किया जाता है: विफल प्रयास retries के रूप में, और अंतिम प्रयास परिणाम के रूप में। `specFileRetries` को अनदेखा किया जाता है, इसके बजाय `vitestOpts.retry` का उपयोग करें।

## Sharding और filtering {#sharding-and-filtering}

`wdio run --shard=1/2` को WDIO launcher संभालता है। यह spec फ़ाइलों को shards के बीच बाँटता है, और बिना spec फ़ाइलों वाला shard Vitest शुरू किए बिना exit कर जाता है:

```sh
npx wdio run wdio.conf.ts --shard=1/2
```

`vitestOpts.shard` Vitest का shard string लेता है, उदाहरण के लिए `'1/2'`, और इसे Vitest को पास किया जाता है, जो टेस्ट्स को स्वयं shard करता है:

```ts title="wdio.conf.ts"
vitestOpts: {
    shard: '1/2'
}
```

दोनों को एक साथ न मिलाएँ। launcher पहले spec फ़ाइलों को बाँटता है, फिर Vitest हर shard के अंदर उन्हें फिर से बाँटता है, इसलिए यह संयोजन दो बार shard करता है और हर shard अपने specs का केवल एक हिस्सा चलाता है।

`--spec` और `exclude` अन्य फ्रेमवर्क्स की तरह spec फ़ाइलें चुनते हैं। `wdio run` में कोई `--grep` विकल्प नहीं है, इसलिए केवल उन टेस्ट्स को चलाने के लिए जिनके नाम मेल खाते हैं, `vitestOpts.testNamePattern` का उपयोग करें:

```ts title="wdio.conf.ts"
vitestOpts: {
    testNamePattern: /checkout/
}
```

टेस्ट्स को ऐसे random क्रम में चलाने के लिए जिसे आप दोबारा उत्पन्न कर सकें, `vitestOpts` में `sequence.seed` के साथ `sequence.shuffle` का उपयोग करें, जैसा कि [configuration](#configuration) उदाहरण में दिखाया गया है।

## Mocking {#mocking}

Vitest का mocking API Vitest worker में काम करता है, इसलिए यह आपके Node कोड, जैसे कोई helper module, को mock करता है और browser commands पर spy करता है:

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

`vi.useFakeTimers()` केवल Node worker के timers को fake करता है, browser clock को नहीं। पेज में समय नियंत्रित करने के लिए, `browser.emulate('clock')` का उपयोग करें।

## Snapshots {#snapshots}

global `expect` WebdriverIO assertion library है, जिसमें कोई snapshot matchers नहीं होते। `toMatchSnapshot` और `toMatchInlineSnapshot` के लिए test context से मिलने वाले `expect` का उपयोग करें। context `expect` में `toBeDisplayed` जैसे WebdriverIO matchers नहीं होते, इसलिए पहले text निकालें:

```ts title="test/specs/todo.spec.ts"
import { test } from 'vitest'

test('matches the todo list', async ({ expect }) => {
    await browser.url('/todo')
    const items = await $$('#todo-list li').map((item) => item.getText())
    expect(items).toMatchSnapshot()
})
```

## टेस्ट्स को skip करना {#skipping-tests}

रनटाइम पर `ctx.skip(condition, note)` के साथ किसी टेस्ट को skip करें, जो condition true होने पर टेस्ट को रोक देता है:

```ts title="test/specs/banner.spec.ts"
import { test } from 'vitest'

test('shows the cookie banner', async (context) => {
    context.skip(browser.capabilities.browserName !== 'chrome', 'Chrome only')
    await browser.url('/')
    await expect($('#cookie-banner')).toBeDisplayed()
})
```

`test.skipIf` collection के समय निर्णय लेता है, इसलिए इसका उपयोग केवल उन मानों के लिए करें जो session शुरू होने से पहले मौजूद होते हैं, जैसे `process.env`। `test.skipIf(browser...)` collection के समय `ReferenceError: browser is not defined` के साथ विफल होता है, क्योंकि `browser` को `beforeAll` में सेट किया जाता है।

## Reporters {#reporters}

- `reporters` में मौजूद WDIO फ़ाइल reporters, जैसे `junit`, `allure`, `json` और `html`, परिणाम प्राप्त करते हैं।
- console reporters `spec`, `dot` और `concise` को अनदेखा किया जाता है, क्योंकि console आउटपुट Vitest के नियंत्रण में होता है। इसे बदलने के लिए `vitestOpts.reporters` सेट करें।
- `vitestOpts.reporters` Vitest के अपने reporters स्वीकार करता है, जैसे `'junit'` या `'json'`। Vitest के `html` reporter के लिए `@vitest/ui` इंस्टॉल होना आवश्यक है।
- `ctx.annotate` और test tags केवल Vitest reporters तक पहुँचते हैं।

## प्रोग्रामेटिक रूप से चलाना {#running-programmatically}

`Launcher.run()` exit code के साथ resolve होता है। अन्य फ्रेमवर्क्स की तरह, यह `process.exitCode` सेट नहीं करता, इसलिए code को स्वयं `process.exit` में पास करें:

```ts title="run.ts"
import { Launcher } from '@wdio/cli'

const wdio = new Launcher('./wdio.conf.ts')
const exitCode = await wdio.run()
process.exit(exitCode)
```

## सीमाएँ {#limitations}

[package README](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-vitest-framework/README.md) में हर सीमा सूचीबद्ध है। सबसे सामान्य सीमाएँ:

- Multi-remote capabilities अभी समर्थित नहीं हैं।
- `expect.poll` उपलब्ध नहीं है, क्योंकि global `expect` `expect-webdriverio` से आता है।
- WebDriver commands WDIO reporters को रिपोर्ट नहीं किए जाते, इसलिए Allure कोई WebDriver steps और कोई स्वचालित screenshots नहीं दिखाता।
- `--watch`, `--repeat` और प्रति-capability `wdio:specs` या `wdio:exclude` समर्थित नहीं हैं। testrunner उन्हें अनदेखा करने के बजाय error के साथ रुक जाता है।