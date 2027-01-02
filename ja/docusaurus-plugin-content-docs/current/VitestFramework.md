---
id: vitest-framework
title: Vitest フレームワーク
description: "WDIO テストランナーで Vitest のスペックを実行します。framework 'vitest' と vitestOpts の設定、globalSetup と setupFiles によるセットアップの共有、フィクスチャ、並行テスト、モック、スナップショット、リトライの使い方を説明します。"
---

WebdriverIO のスペックで Vitest のテスト API、特に `test.extend` による[フィクスチャ](pageobjects#page-objects-as-fixtures)や `test.concurrent` を使いたい場合は、Vitest フレームワーク（`framework: 'vitest'`）を使用してください。テストのスケジューリングは Vitest が行うため、テストランナーは WDIO ワーカーを起動しません。ほとんどのプロジェクトでは引き続き Mocha がデフォルトの選択肢です。[フレームワーク](frameworks)を参照してください。

## インストール {#installation}

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner @wdio/junit-reporter vitest --save-dev
```

`vitest` はピア依存関係であるため、プロジェクトとアダプターは同じコピーを共有します。`expect-webdriverio` はアダプターと一緒にインストールされます。`npm init wdio` では新しい Web およびモバイル E2E プロジェクト向けに Vitest を選択でき、`npx wdio install framework vitest` を使うと既存のプロジェクトにセットアップできます。

## 設定 {#configuration}

以下の設定は、このガイドで言及するすべてのオプションを設定しています。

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

`vitestOpts` は Vitest の `test` オプションを受け付けますが、フレームワーク自身が読み取る以下の 2 つは例外です。

- `parallelMode`: `test.concurrent` テストを同時に実行し、各テストを個別のブラウジングコンテキストで実行します。WebDriver BiDi セッションが必要です。テストでログインしたり Cookie を変更したりする場合は、各テストに独自のストレージが割り当てられる `'userContexts'` を選択してください。
- `maxParallelContexts`: 同時に実行される並行テストの数の上限を設定します。Vitest の `maxConcurrency` に対応します。デフォルト: `os.cpus().length`。

フレームワークは常に `include`（WDIO の `specs` から）と `pool` を自身で設定するため、`vitestOpts` でこれらに値を指定しても効果はありません。

トップレベルの `bail` は Vitest の `bail` を設定し、`maxInstances`（またはケイパビリティごとの `wdio:maxInstances`）は Vitest の `maxWorkers` を設定します。`reporters` に指定した WDIO レポーターは結果を受け取り、`vitestOpts.reporters` は Vitest 自身の出力を設定します。[レポーター](#reporters)を参照してください。

他の WDIO プロジェクトと同じように実行します。

```sh
npx wdio run wdio.conf.ts
```

## グローバルと TypeScript {#globals-and-typescript}

Vitest のグローバルは実行時に有効化されます。`browser`、`driver`、`$`、`$$`、`expect` もグローバルであるため、スペックでインポートする必要はありません。設定の `waitforTimeout` と `waitforInterval` は、`expect` の待機のデフォルト値を設定します。

TypeScript に型を認識させるため、`describe`、`test`、およびフックは `vitest` からインポートしてください。

グローバルの `expect` は WebdriverIO の[アサーションライブラリ](assertion)（`expect-webdriverio`）であり、Vitest 自身の `expect` を置き換えます。`import { expect } from 'vitest'` は決して行わないでください。その `expect` には `toBeDisplayed` などの WebdriverIO マッチャーがありません。スナップショットなどの Vitest マッチャーを使う場合は、テストコンテキストの `expect` を使用してください。[スナップショット](#snapshots)を参照してください。

各ケイパビリティは 1 つの Vitest プロジェクトとなり、`<browserName>-<index>`（例: `chrome-0`）という名前が付けられます。各スペックファイルは `beforeAll` で独自のブラウザセッションを開き、`afterAll` で閉じます。

TypeScript では、グローバルと `vitestOpts` に型が付くように、`types` に `@wdio/globals/types` と `@wdio/vitest-framework` を追加してください。

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

## グローバルセットアップ {#global-setup}

`vitestOpts.globalSetup` は、ケイパビリティごとではなく `wdio run` ごとに 1 回、Vitest のメインプロセスで実行されます。そこにはブラウザセッションが存在しないため、`browser` は undefined です。API やデータのセットアップに使用してください。
スペックに値を渡すには、セットアップファイルで `project.provide(key, value)` を使い、スペックで `vitest` の `inject(key)` を使います。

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

`ProvidedContext` の拡張によって `inject()` に型が付くのは、`global-setup.ts` が `tsconfig.json` のプログラムに含まれている場合のみです。

WDIO の設定やランチャーサービスが必要な場合は、代わりに WDIO の `onPrepare` フックと `onComplete` フックを使用できます。これらはランチャーで 1 回実行されます。各 Vitest ワーカーは設定ファイルを再度解析するため、`onPrepare` でトップレベルの設定に加えた変更はスペックには反映されません。ケイパビリティへの変更は反映されます。

## グローバルフックとセットアップファイル {#global-hooks-and-setup-files}

`wdio.conf.ts` の WDIO フックのうち、`beforeSession`、`before`、`beforeTest`、`afterTest`、`beforeCommand`、`afterCommand`、`after`、`afterSession` は Vitest ワーカーで実行されます。`beforeSession`、`before`、`after`、`afterSession` はスペックファイルごとに 1 回、`beforeTest` と `afterTest` はテストごとに 1 回実行されます。ランチャーフックの `onPrepare` と `onComplete` は実行ごとに 1 回実行されます。

次のフックは実行されません: `beforeSuite`、`afterSuite`、`beforeHook`、`afterHook`、`beforeAssertion`、`afterAssertion`、`onWorkerStart`、`onWorkerEnd`。

すべてのスペックのすべてのテストの前後で実行する必要があるコードには、セットアップファイルを使用してください。`vitestOpts.setupFiles` は、スペックファイルごとにそのテストの前に 1 回実行されます。そこでルートの `beforeEach` または `afterEach` フックを登録すると、すべてのスペックに適用されます。この例では、テストが失敗したときにスクリーンショットを撮影します。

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

`onTestFailed` は現在のテストに対してのみハンドラーを登録するため、テストが並行実行されても正しく動作します。フックのコンテキスト引数は単純なパラメーターではなく、分割代入（`({ task })`）で受け取ってください。スペックで `test.extend` を使用すると、Vitest は最初の引数がオブジェクトパターンでないフックを `FixtureParseError` で拒否します。

## フィクスチャ {#fixtures}

`test.extend` で定義する Vitest のフィクスチャを使うと、各テストはシグネチャで宣言したページオブジェクトを受け取れます。ファイルスコープのフィクスチャ（`{ scope: 'file' }`）は、代わりにスペックファイルごとに 1 回実行されます。フィクスチャの最初の引数は、他のフィクスチャを使用しない場合でも分割代入する必要があります。

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

export const test = base.extend<{ browserName: string }>({
    // Vitest では最初の引数を分割代入する必要があります
    // eslint-disable-next-line no-empty-pattern
    browserName: [async ({}, use) => {
        await use(browser.capabilities.browserName)
    }, { scope: 'file' }]
})
```

テストスコープのページオブジェクトも同じように動作します。フィクスチャは `test.concurrent` テスト内でも実行されるため、そのコマンドはそのテストのウィンドウを対象とします。ログインとログアウトを含む完全な例は、[フィクスチャとしてのページオブジェクト](pageobjects#page-objects-as-fixtures)セクションにあります。

## 並行テスト {#concurrent-tests}

`describe.concurrent` と `test.concurrent` は、1 つのスペックファイル内のテストを同時に実行し、各テストを個別のブラウザウィンドウで実行します。これには `vitestOpts.parallelMode` と、`'wdio:experimentalBiDiCommands': true` ケイパビリティを伴う WebDriver BiDi セッション（`webSocketUrl: true`）が必要です。要素コマンドで何が変わるかについては、[スペックファイル内の並列テスト](ParallelTests.md)を参照してください。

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

`parallelMode` がない場合、実行は次のエラーで失敗します。

```
test.concurrent needs vitestOpts.parallelMode ('contexts' | 'userContexts'): concurrent tests would share one window
```

ケイパビリティがない場合は、次のエラーで失敗します。

```
test.concurrent with vitestOpts.parallelMode needs the 'wdio:experimentalBiDiCommands': true capability, so commands run in the window of their test
```

## テーブルテスト {#table-tests}

`test.for` は各ケースを第 1 引数として、テストコンテキストを第 2 引数として渡すため、そこでコンテキストの `expect` を使用できます。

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

`test.each` は、単一のテストに対して `describe.each` と同じように動作します。

## リトライ {#retries}

`vitestOpts.retry` は、失敗したすべてのテストをリトライします。テストは第 2 引数で独自の回数を設定でき、`test.fails` はテストが例外をスローしたときに成功となります。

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

すべての試行は WDIO レポーターに報告されます。失敗した試行はリトライとして、最後の試行は結果として報告されます。`specFileRetries` は無視されるため、代わりに `vitestOpts.retry` を使用してください。

## シャーディングとフィルタリング {#sharding-and-filtering}

`wdio run --shard=1/2` は WDIO ランチャーによって処理されます。ランチャーはスペックファイルをシャード間で分割し、スペックファイルを持たないシャードは Vitest を起動せずに終了します。

```sh
npx wdio run wdio.conf.ts --shard=1/2
```

`vitestOpts.shard` は Vitest のシャード文字列（例: `'1/2'`）を受け取り、Vitest に渡されます。Vitest は独自にテストをシャーディングします。

```ts title="wdio.conf.ts"
vitestOpts: {
    shard: '1/2'
}
```

両方を組み合わせないでください。ランチャーが最初にスペックファイルを分割し、その後 Vitest が各シャード内で再度分割するため、この組み合わせでは二重にシャーディングされ、各シャードは自身のスペックの一部しか実行しません。

他のフレームワークと同様に、`--spec` と `exclude` でスペックファイルを選択します。`wdio run` には `--grep` オプションがないため、名前が一致するテストのみを実行するには `vitestOpts.testNamePattern` を使用してください。

```ts title="wdio.conf.ts"
vitestOpts: {
    testNamePattern: /checkout/
}
```

再現可能なランダム順序でテストを実行するには、[設定](#configuration)の例に示すように、`vitestOpts` で `sequence.shuffle` と `sequence.seed` を使用してください。

## モック {#mocking}

Vitest のモック API は Vitest ワーカー内で動作するため、ヘルパーモジュールなどの Node コードをモックしたり、ブラウザコマンドをスパイしたりできます。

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

`vi.useFakeTimers()` は Node ワーカーのタイマーのみを偽装し、ブラウザの時計は偽装しません。ページ内の時間を制御するには、`browser.emulate('clock')` を使用してください。

## スナップショット {#snapshots}

グローバルの `expect` は WebdriverIO のアサーションライブラリであり、スナップショットマッチャーを持っていません。`toMatchSnapshot` と `toMatchInlineSnapshot` には、テストコンテキストの `expect` を使用してください。コンテキストの `expect` には `toBeDisplayed` などの WebdriverIO マッチャーがないため、先にテキストを抽出してください。

```ts title="test/specs/todo.spec.ts"
import { test } from 'vitest'

test('matches the todo list', async ({ expect }) => {
    await browser.url('/todo')
    const items = await $$('#todo-list li').map((item) => item.getText())
    expect(items).toMatchSnapshot()
})
```

## テストのスキップ {#skipping-tests}

実行時にテストをスキップするには `ctx.skip(condition, note)` を使用します。条件が true の場合にテストを停止します。

```ts title="test/specs/banner.spec.ts"
import { test } from 'vitest'

test('shows the cookie banner', async (context) => {
    context.skip(browser.capabilities.browserName !== 'chrome', 'Chrome only')
    await browser.url('/')
    await expect($('#cookie-banner')).toBeDisplayed()
})
```

`test.skipIf` は収集時に判定を行うため、`process.env` のようにセッション開始前に存在する値に対してのみ使用してください。`browser` は `beforeAll` で設定されるため、`test.skipIf(browser...)` は収集時に `ReferenceError: browser is not defined` で失敗します。

## レポーター {#reporters}

- `reporters` に指定した `junit`、`allure`、`json`、`html` などの WDIO ファイルレポーターは結果を受け取ります。
- コンソール出力は Vitest が管理するため、コンソールレポーターの `spec`、`dot`、`concise` は無視されます。出力を変更するには `vitestOpts.reporters` を設定してください。
- `vitestOpts.reporters` は、`'junit'` や `'json'` などの Vitest 独自のレポーターを受け付けます。Vitest の `html` レポーターには `@vitest/ui` のインストールが必要です。
- `ctx.annotate` とテストタグは Vitest レポーターにのみ届きます。

## プログラムによる実行 {#running-programmatically}

`Launcher.run()` は終了コードを解決します。他のフレームワークと同様に `process.exitCode` は設定しないため、自分でコードを `process.exit` に渡してください。

```ts title="run.ts"
import { Launcher } from '@wdio/cli'

const wdio = new Launcher('./wdio.conf.ts')
const exitCode = await wdio.run()
process.exit(exitCode)
```

## 制限事項 {#limitations}

すべての制限事項は[パッケージの README](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-vitest-framework/README.md) に記載されています。主なものは次のとおりです。

- マルチリモートのケイパビリティはまだサポートされていません。
- グローバルの `expect` は `expect-webdriverio` から提供されるため、`expect.poll` は使用できません。
- WebDriver コマンドは WDIO レポーターに報告されないため、Allure には WebDriver のステップや自動スクリーンショットが表示されません。
- `--watch`、`--repeat`、およびケイパビリティごとの `wdio:specs` や `wdio:exclude` はサポートされていません。テストランナーはこれらを無視するのではなく、エラーで停止します。