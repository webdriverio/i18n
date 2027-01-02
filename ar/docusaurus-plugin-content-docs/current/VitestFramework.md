---
id: vitest-framework
title: إطار عمل Vitest
description: "شغّل مواصفات Vitest باستخدام مشغّل اختبارات WDIO: اضبط إطار العمل 'vitest' و vitestOpts، وشارك الإعداد عبر globalSetup و setupFiles، واستخدم الـ fixtures والاختبارات المتزامنة والـ mocks واللقطات وإعادة المحاولات."
---

استخدم إطار عمل Vitest (`framework: 'vitest'`) عندما تريد استخدام واجهة الاختبار الخاصة بـ Vitest في مواصفات WebdriverIO، وخاصةً [الـ fixtures](pageobjects#page-objects-as-fixtures) مع `test.extend` و `test.concurrent`. يتولى Vitest جدولة الاختبارات، لذا لا يبدأ مشغّل الاختبارات أي عمّال WDIO. يبقى Mocha الخيار الافتراضي لمعظم المشاريع، راجع [أطر العمل](frameworks).

## التثبيت {#installation}

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner @wdio/junit-reporter vitest --save-dev
```

`vitest` هو تبعية نظيرة (peer dependency)، لذا يتشارك مشروعك والمحوّل نسخة واحدة منه. يُثبَّت `expect-webdriverio` مع المحوّل. يعرض `npm init wdio` خيار Vitest لمشاريع E2E الجديدة للويب والأجهزة المحمولة، ويقوم `npx wdio install framework vitest` بإعداده في مشروع قائم.

## الإعداد {#configuration}

يضبط الإعداد أدناه كل خيار يشير إليه هذا الدليل.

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

يأخذ `vitestOpts` خيارات `test` الخاصة بـ Vitest، باستثناء خيارين يقرأهما إطار العمل بنفسه:

- `parallelMode`: يشغّل اختبارات `test.concurrent` في الوقت نفسه، كل منها في سياق تصفح خاص به. يتطلب جلسة WebDriver BiDi. اختر `'userContexts'` عندما تقوم الاختبارات بتسجيل الدخول أو تغيير ملفات تعريف الارتباط، لأنه يمنح كل اختبار مساحة تخزين خاصة به.
- `maxParallelContexts`: يحدد الحد الأقصى لعدد الاختبارات المتزامنة التي تعمل في آن واحد. يقابل `maxConcurrency` في Vitest. القيمة الافتراضية: `os.cpus().length`.

يضبط إطار العمل دائمًا `include` (من `specs` في WDIO) و `pool` بنفسه، لذا لا تأثير لقيمهما في `vitestOpts`.

يضبط `bail` في المستوى الأعلى خيار `bail` في Vitest، ويضبط `maxInstances` (أو `wdio:maxInstances` لكل قدرة) خيار `maxWorkers` في Vitest. تستقبل مُبلِّغات WDIO المحددة في `reporters` النتائج، بينما يضبط `vitestOpts.reporters` مخرجات Vitest الخاصة، راجع [المُبلِّغات](#reporters).

شغّله كأي مشروع WDIO آخر:

```sh
npx wdio run wdio.conf.ts
```

## المتغيرات العامة و TypeScript {#globals-and-typescript}

تُفعَّل المتغيرات العامة لـ Vitest وقت التشغيل. كما أن `browser` و `driver` و `$` و `$$` و `expect` متغيرات عامة أيضًا، لذا لا تستوردها المواصفات. يضبط `waitforTimeout` و `waitforInterval` من الإعداد القيم الافتراضية لعمليات الانتظار في `expect`.

استورد `describe` و `test` والـ hooks من `vitest` حتى يتعرف TypeScript على أنواعها.

المتغير العام `expect` هو [مكتبة التأكيدات](assertion) الخاصة بـ WebdriverIO (`expect-webdriverio`)، وهي تحل محل `expect` الخاص بـ Vitest. لا تكتب أبدًا `import { expect } from 'vitest'`: فذلك الـ `expect` لا يحتوي على مُطابِقات WebdriverIO مثل `toBeDisplayed`. لاستخدام مُطابِقات Vitest مثل اللقطات، استخدم `expect` من سياق الاختبار، راجع [اللقطات](#snapshots).

تصبح كل قدرة (capability) مشروع Vitest واحدًا، يُسمّى `<browserName>-<index>`، على سبيل المثال `chrome-0`. يفتح كل ملف مواصفات جلسة متصفح خاصة به في `beforeAll` ويغلقها في `afterAll`.

بالنسبة لـ TypeScript، أضف `@wdio/globals/types` و `@wdio/vitest-framework` إلى `types` حتى تكون المتغيرات العامة و `vitestOpts` مُحدَّدة الأنواع:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

## الإعداد العام {#global-setup}

يعمل `vitestOpts.globalSetup` مرة واحدة لكل `wdio run` في العملية الرئيسية لـ Vitest، وليس مرة لكل قدرة. لا توجد جلسة متصفح هناك، لذا يكون `browser` غير معرَّف. استخدمه لإعداد واجهات API أو البيانات.
مرّر القيم إلى المواصفات باستخدام `project.provide(key, value)` في ملف الإعداد و `inject(key)` من `vitest` في المواصفة:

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

يحدد توسيع `ProvidedContext` أنواع `inject()` فقط عندما يكون `global-setup.ts` جزءًا من برنامج `tsconfig.json` الخاص بك.

تُعد الـ hooks `onPrepare` و `onComplete` في WDIO البديل عندما تحتاج إلى إعداد WDIO أو خدمات المُشغِّل (launcher). تعمل مرة واحدة في المُشغِّل. لا تصل التغييرات التي تُجرى على إعداد المستوى الأعلى في `onPrepare` إلى المواصفات، لأن كل عامل Vitest يحلّل ملف الإعداد من جديد. أما التغييرات على القدرات فتصل إليها.

## الـ Hooks العامة وملفات الإعداد {#global-hooks-and-setup-files}

تعمل الـ hooks الخاصة بـ WDIO في `wdio.conf.ts` داخل عامل Vitest: `beforeSession` و `before` و `beforeTest` و `afterTest` و `beforeCommand` و `afterCommand` و `after` و `afterSession`. تعمل `beforeSession` و `before` و `after` و `afterSession` مرة واحدة لكل ملف مواصفات، و `beforeTest` و `afterTest` مرة واحدة لكل اختبار. تعمل hooks المُشغِّل `onPrepare` و `onComplete` مرة واحدة لكل تشغيل.

هذه الـ hooks لا تعمل: `beforeSuite` و `afterSuite` و `beforeHook` و `afterHook` و `beforeAssertion` و `afterAssertion` و `onWorkerStart` و `onWorkerEnd`.

للكود الذي يجب أن يعمل حول كل اختبار في كل مواصفة، استخدم ملف إعداد. يعمل `vitestOpts.setupFiles` مرة واحدة لكل ملف مواصفات قبل اختباراته. سجّل hooks الجذر `beforeEach` أو `afterEach` هناك، وستنطبق على كل مواصفة. يلتقط هذا المثال لقطة شاشة عند فشل اختبار:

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

يسجّل `onTestFailed` المعالج للاختبار الحالي فقط، لذا يبقى صحيحًا عند تشغيل الاختبارات بشكل متزامن. فكّك وسيط السياق الخاص بالـ hook (`({ task })`) بدلًا من استخدام معامل عادي: فبمجرد أن تستخدم مواصفةٌ `test.extend`، يرفض Vitest الـ hooks التي لا يكون وسيطها الأول نمط كائن، ويُطلق الخطأ `FixtureParseError`.

## الـ Fixtures {#fixtures}

تمنح fixtures الخاصة بـ Vitest، المعرَّفة باستخدام `test.extend`، كل اختبار كائن صفحة يعلنه في توقيعه. أما الـ fixture ذو نطاق الملف (`{ scope: 'file' }`) فيعمل مرة واحدة لكل ملف مواصفات بدلًا من ذلك. يجب تفكيك الوسيط الأول للـ fixture، حتى عندما لا يستخدم أي fixture آخر:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

export const test = base.extend<{ browserName: string }>({
    // يتطلب Vitest تفكيك الوسيط الأول
    // eslint-disable-next-line no-empty-pattern
    browserName: [async ({}, use) => {
        await use(browser.capabilities.browserName)
    }, { scope: 'file' }]
})
```

تعمل كائنات الصفحات ذات نطاق الاختبار بالطريقة نفسها. كما تعمل الـ fixtures داخل اختبارات `test.concurrent`، لذا تستهدف أوامرها نافذة ذلك الاختبار. يحتوي قسم [كائنات الصفحات كـ fixtures](pageobjects#page-objects-as-fixtures) على مثال كامل مع تسجيل الدخول والخروج.

## الاختبارات المتزامنة {#concurrent-tests}

يشغّل `describe.concurrent` و `test.concurrent` اختبارات ملف مواصفات واحد في الوقت نفسه، كل منها في نافذة متصفح خاصة به. يحتاجان إلى `vitestOpts.parallelMode` وجلسة WebDriver BiDi (`webSocketUrl: true`) مع القدرة `'wdio:experimentalBiDiCommands': true`. راجع [الاختبارات المتوازية في ملف مواصفات](ParallelTests.md) لمعرفة ما يتغير في أوامر العناصر.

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

بدون `parallelMode`، يفشل التشغيل بهذا الخطأ:

```
test.concurrent needs vitestOpts.parallelMode ('contexts' | 'userContexts'): concurrent tests would share one window
```

وبدون القدرة، يفشل بالخطأ:

```
test.concurrent with vitestOpts.parallelMode needs the 'wdio:experimentalBiDiCommands': true capability, so commands run in the window of their test
```

## الاختبارات الجدولية {#table-tests}

يمرّر `test.for` كل حالة كوسيط أول وسياق الاختبار كوسيط ثانٍ، لذا يمكنك استخدام `expect` الخاص بالسياق هناك:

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

يعمل `test.each` بالطريقة نفسها التي يعمل بها `describe.each` ولكن للاختبارات المفردة.

## إعادة المحاولات {#retries}

يعيد `vitestOpts.retry` محاولة كل اختبار فاشل. يمكن للاختبار تحديد عدد المحاولات الخاص به كوسيط ثانٍ، ويَنجح `test.fails` عندما يُطلق الاختبار خطأً:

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

يُبلَّغ عن كل محاولة إلى مُبلِّغات WDIO: المحاولات الفاشلة كإعادة محاولات، والمحاولة الأخيرة كنتيجة. يتم تجاهل `specFileRetries`، استخدم `vitestOpts.retry` بدلًا منه.

## التقسيم والتصفية {#sharding-and-filtering}

يتولى مُشغِّل WDIO معالجة `wdio run --shard=1/2`. فهو يقسّم ملفات المواصفات بين الأجزاء، والجزء الذي لا يحتوي على ملفات مواصفات ينتهي دون تشغيل Vitest:

```sh
npx wdio run wdio.conf.ts --shard=1/2
```

يأخذ `vitestOpts.shard` سلسلة التقسيم الخاصة بـ Vitest، على سبيل المثال `'1/2'`، ويُمرَّر إلى Vitest الذي يقسّم الاختبارات بنفسه:

```ts title="wdio.conf.ts"
vitestOpts: {
    shard: '1/2'
}
```

لا تجمع بين الاثنين. يقسّم المُشغِّل ملفات المواصفات أولًا، ثم يقسّمها Vitest مرة أخرى داخل كل جزء، لذا يؤدي الجمع بينهما إلى التقسيم مرتين ولا يشغّل كل جزء سوى جزء من مواصفاته.

يحدد `--spec` و `exclude` ملفات المواصفات، كما في أطر العمل الأخرى. لا يحتوي `wdio run` على خيار `--grep`، لذا لتشغيل الاختبارات التي تطابق أسماؤها فقط، استخدم `vitestOpts.testNamePattern`:

```ts title="wdio.conf.ts"
vitestOpts: {
    testNamePattern: /checkout/
}
```

استخدم `sequence.shuffle` مع `sequence.seed` في `vitestOpts` لتشغيل الاختبارات بترتيب عشوائي يمكنك إعادة إنتاجه، كما هو موضح في مثال [الإعداد](#configuration).

## المحاكاة (Mocking) {#mocking}

تعمل واجهة المحاكاة الخاصة بـ Vitest في عامل Vitest، لذا فهي تحاكي كود Node الخاص بك، مثل وحدة مساعدة، وتتجسس على أوامر المتصفح:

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

يزيّف `vi.useFakeTimers()` مؤقتات عامل Node فقط، وليس ساعة المتصفح. للتحكم في الوقت داخل الصفحة، استخدم `browser.emulate('clock')`.

## اللقطات (Snapshots) {#snapshots}

المتغير العام `expect` هو مكتبة التأكيدات الخاصة بـ WebdriverIO، والتي لا تحتوي على مُطابِقات اللقطات. استخدم `expect` من سياق الاختبار لـ `toMatchSnapshot` و `toMatchInlineSnapshot`. لا يحتوي `expect` الخاص بالسياق على مُطابِقات WebdriverIO مثل `toBeDisplayed`، لذا استخرج النص أولًا:

```ts title="test/specs/todo.spec.ts"
import { test } from 'vitest'

test('matches the todo list', async ({ expect }) => {
    await browser.url('/todo')
    const items = await $$('#todo-list li').map((item) => item.getText())
    expect(items).toMatchSnapshot()
})
```

## تخطي الاختبارات {#skipping-tests}

تخطَّ اختبارًا وقت التشغيل باستخدام `ctx.skip(condition, note)`، الذي يوقف الاختبار عندما يكون الشرط صحيحًا:

```ts title="test/specs/banner.spec.ts"
import { test } from 'vitest'

test('shows the cookie banner', async (context) => {
    context.skip(browser.capabilities.browserName !== 'chrome', 'Chrome only')
    await browser.url('/')
    await expect($('#cookie-banner')).toBeDisplayed()
})
```

يتخذ `test.skipIf` قراره وقت التجميع، لذا استخدمه فقط للقيم الموجودة قبل بدء الجلسة، مثل `process.env`. يفشل `test.skipIf(browser...)` وقت التجميع بالخطأ `ReferenceError: browser is not defined`، لأن `browser` يُضبط في `beforeAll`.

## المُبلِّغات (Reporters) {#reporters}

- تستقبل مُبلِّغات الملفات الخاصة بـ WDIO في `reporters`، مثل `junit` و `allure` و `json` و `html`، النتائج.
- يتم تجاهل مُبلِّغات وحدة التحكم `spec` و `dot` و `concise`، لأن Vitest يتولى مخرجات وحدة التحكم. اضبط `vitestOpts.reporters` لتغييرها.
- يقبل `vitestOpts.reporters` مُبلِّغات Vitest الخاصة، مثل `'junit'` أو `'json'`. يحتاج مُبلِّغ `html` الخاص بـ Vitest إلى تثبيت `@vitest/ui`.
- لا يصل `ctx.annotate` ووسوم الاختبارات إلا إلى مُبلِّغات Vitest.

## التشغيل البرمجي {#running-programmatically}

يُرجع `Launcher.run()` رمز الخروج. ومثل أطر العمل الأخرى، لا يضبط `process.exitCode`، لذا مرّر الرمز إلى `process.exit` بنفسك:

```ts title="run.ts"
import { Launcher } from '@wdio/cli'

const wdio = new Launcher('./wdio.conf.ts')
const exitCode = await wdio.run()
process.exit(exitCode)
```

## القيود {#limitations}

يسرد [ملف README الخاص بالحزمة](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-vitest-framework/README.md) جميع القيود. أكثرها شيوعًا:

- قدرات Multi-remote غير مدعومة بعد.
- `expect.poll` غير متاح، لأن المتغير العام `expect` يأتي من `expect-webdriverio`.
- لا يتم الإبلاغ عن أوامر WebDriver إلى مُبلِّغات WDIO، لذا لا يعرض Allure أي خطوات WebDriver ولا لقطات شاشة تلقائية.
- `--watch` و `--repeat` و `wdio:specs` أو `wdio:exclude` لكل قدرة غير مدعومة. يتوقف مشغّل الاختبارات مع خطأ بدلًا من تجاهلها.