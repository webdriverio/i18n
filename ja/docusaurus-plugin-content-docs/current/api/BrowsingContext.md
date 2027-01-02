---
id: browsingContext
title: BrowsingContext オブジェクト
description: タブ、ウィンドウ、またはフレームをオブジェクトとして保持し、セッションを切り替えることなく、そのコンテキスト内で直接コマンドを実行します。
---

ブラウジングコンテキストとは、オブジェクトとして保持するタブ、ウィンドウ、またはフレームのことです。これに対して呼び出したコマンドはそのタブやフレーム内で実行され、セッションや他のすべてのコンテキストはそのままの状態に保たれます。v10 以降、WebdriverIO は WebDriver BiDi セッションにおいてこの方法でタブ、ウィンドウ、フレームを扱います。これにより、BiDi セッションでは `switchWindow()` と `switchFrame()` が置き換えられます。

```ts title="test/specs/tabs.e2e.ts"
import { browser, expect } from '@wdio/globals'

describe('browsing contexts', () => {
    it('works with two tabs and a frame at the same time', async () => {
        const page = await browser.url('https://the-internet.herokuapp.com/nested_frames')
        const docs = await browser.newWindow('https://webdriver.io/docs/api', { type: 'tab' })

        const top = await page.frame({ selector: 'frame[name="frame-top"]' })
        const middle = await top.frame({ selector: 'frame[name="frame-middle"]' })

        await expect(middle.$('#content')).toHaveText('MIDDLE')
        await expect(docs.$('h1')).toBeDisplayed()
        console.log(await page.getTitle(), await docs.getTitle())
    })
})
```

## ブラウジングコンテキストを取得する {#get-a-browsing-context}

| 呼び出し | 戻り値 |
| --- | --- |
| [`browser.url(url)`](/docs/api/browser/url) | ナビゲーション後の、セッションの最初のトップレベルコンテキスト。`browser.url()` は常にこのコンテキストをナビゲートします。 |
| [`browser.newWindow(url, { type })`](/docs/api/browser/newWindow) | ページの読み込みが完了した新しいタブ（`type: 'tab'`）またはウィンドウ。セッションはそこに切り替わりません。 |
| [`browser.browsingContexts()`](/docs/api/browser/browsingContexts) | 開いているすべてのトップレベルコンテキスト（タブとウィンドウ。フレームは含まない）。例えば、ページ自身が開いたタブなど。 |
| [`context.frame(query)`](/docs/api/browsingContext/frame) | コンテキストのフレーム。クロスオリジンやネストされたフレームにも対応します。 |

オブジェクトを保持し、それに対してコマンドを呼び出します。切り替える対象となる「現在の」タブやフレームは存在しないため、コンテキストを並列に使用することもできます：

```ts
const [titleA, titleB] = await Promise.all([pageA.getTitle(), pageB.getTitle()])
```

## WebDriver BiDi セッションと Classic セッション {#webdriver-bidi-and-classic-sessions}

ブラウジングコンテキストには WebDriver BiDi セッションが必要です。v10 以降、Chrome、Edge、Firefox ではこれがデフォルトです。WebDriver Classic セッション（例：Appium や Safari）では、セッションの現在のコンテキストのみが存在します。その場合：

- `browser.url()` はブラウザの代替オブジェクトを返します。`$`、`execute`、`getTitle` などのコマンドはブラウザ上で実行され、`url`、`isFrame`、`parent` は現在のページを表し、`contextId` は `undefined` になります。
- `frame()`、`navigate()`、`activate()` はリジェクトされ、代わりに使用すべき Classic コマンドを示します：[`browser.switchFrame()`](/docs/api/browser/switchFrame)、[`browser.url()`](/docs/api/browser/url)、または [`browser.switchWindow()`](/docs/api/browser/switchWindow)。

同じコードを両方の種類のセッションで実行する場合は、`browser.isBidi` を確認してください。

## プロパティ {#properties}

| 名前 | 型 | 詳細 |
| ---- | ---- | ------- |
| `contextId` | `String` | WebDriver BiDi のブラウジングコンテキスト ID。Classic セッションでは `undefined`。 |
| `url` | `String` | `browser.url()`、`navigate()`、または `newWindow()` でコンテキストが最後にナビゲートされた URL。ページ自身が行うナビゲーション（リンク、`location`、`history.pushState`）は、[`getUrl()`](/docs/api/browsingContext/getUrl) を呼び出した後にのみ反映されます。 |
| `isFrame` | `Boolean` | フレームの場合は `true`、タブまたはウィンドウの場合は `false`。 |
| `parent` | `BrowsingContext \| undefined` | フレームの場合、`frame()` が呼び出されたコンテキスト（より深くネストされたフレームの場合は、その間にあるフレーム）。タブまたはウィンドウの場合は `undefined`。 |
| `browser` | `Browser` | セッションの[ブラウザオブジェクト](/docs/api/browser)。 |
| `request` | `Request \| undefined` | `browser.url()` または `navigate()` による最後のナビゲーションの読み込み情報：URL、ヘッダー、レスポンス、リダイレクト、およびページが行ったリクエスト。 |
| `sessionId` | `String` | セッション ID。`browser.sessionId` と同じです。 |
| `capabilities` | `Object` | セッションのケイパビリティ。`browser.capabilities` と同じです。 |
| `options` | `Object` | WebdriverIO のオプション。`browser.options` と同じです。 |
| `isBidi` | `Boolean` | セッションが WebDriver BiDi を使用しているかどうか。 |
| `isMobile` | `Boolean` | セッションがモバイルデバイスを自動化しているかどうか。 |

## メソッド {#methods}

### ブラウジングコンテキストのコマンド {#commands-of-a-browsing-context}

これらのコマンドは、呼び出されたコンテキストに対して動作します。それぞれに専用のリファレンスページがあります。

| コマンド | 詳細 |
| --- | --- |
| [`frame`](/docs/api/browsingContext/frame) | このコンテキストのフレームを、独立したブラウジングコンテキストとして取得します。 |
| [`navigate`](/docs/api/browsingContext/navigate) | `browser.url()` と同じオプションで、このコンテキストをナビゲートします。 |
| [`refresh`](/docs/api/browsingContext/refresh) | このコンテキストを再読み込みします。フレームは自身のドキュメントのみを再読み込みします。 |
| [`back`](/docs/api/browsingContext/back) / [`forward`](/docs/api/browsingContext/forward) | このタブまたはウィンドウの履歴を移動します。 |
| [`activate`](/docs/api/browsingContext/activate) | このタブまたはウィンドウを前面に表示します。 |
| [`closeWindow`](/docs/api/browsingContext/closeWindow) | このタブまたはウィンドウを閉じます。 |
| [`getTitle`](/docs/api/browsingContext/getTitle) / [`getUrl`](/docs/api/browsingContext/getUrl) | このコンテキストに表示されているドキュメントのタイトルまたは URL を読み取ります。 |
| [`acceptAlert`](/docs/api/browsingContext/acceptAlert) / [`dismissAlert`](/docs/api/browsingContext/dismissAlert) / [`getAlertText`](/docs/api/browsingContext/getAlertText) | このコンテキストで開いているユーザープロンプトに応答したり、その内容を読み取ったりします。 |

### コンテキスト内で実行されるブラウザコマンド {#browser-commands-that-run-in-a-context}

これらは同名の[ブラウザコマンド](/docs/api/browser)で、セッションの最初のコンテキストではなく、このコンテキストに適用されます。引数も同じです。

| コマンド | ブラウジングコンテキストでの動作 |
| --- | --- |
| [`$`](/docs/api/browser/$), [`$$`](/docs/api/browser/$$), [`custom$`](/docs/api/browser/custom$), [`custom$$`](/docs/api/browser/custom$$), [`react$`](/docs/api/browser/react$), [`react$$`](/docs/api/browser/react$$) | このコンテキストのドキュメント内で要素を検索します。 |
| [`execute`](/docs/api/browser/execute) | このコンテキストのドキュメント内でスクリプトを実行します。 |
| [`action`](/docs/api/browser/action), [`actions`](/docs/api/browser/actions), [`keys`](/docs/api/browser/keys), [`scroll`](/docs/api/browser/scroll) | このコンテキストに入力を送信します。バックグラウンドタブであっても送信できます。 |
| [`saveScreenshot`](/docs/api/browser/saveScreenshot), [`savePDF`](/docs/api/browser/savePDF) | このコンテキストをキャプチャします。 |
| [`getCookies`](/docs/api/browser/getCookies), [`setCookies`](/docs/api/browser/setCookies), [`deleteCookies`](/docs/api/browser/deleteCookies) | このコンテキストのストレージパーティションの Cookie を読み取り、変更します。 |
| [`setViewport`](/docs/api/browser/setViewport) | このタブまたはウィンドウのビューポートのサイズを変更します。 |
| [`addInitScript`](/docs/api/browser/addInitScript) | このタブまたはウィンドウでのみ、ページのスクリプトより前にスクリプトを実行します。 |
| [`mock`](/docs/api/browser/mock), [`mockClearAll`](/docs/api/browser/mockClearAll), [`mockRestoreAll`](/docs/api/browser/mockRestoreAll) | このタブまたはウィンドウのリクエストのみをモックします。モックはそのタブが閉じられると終了します。`mockClearAll` と `mockRestoreAll` はこのタブのモックにのみ作用します。 |
| [`emulate`](/docs/api/browser/emulate) | このタブまたはウィンドウでのみ、位置情報や時計などのデバイスプロパティをエミュレートします。 |
| [`restore`](/docs/api/browser/restore) | エミュレーションを元に戻します。`browser.restore()` と同じです。 |
| [`waitUntil`](/docs/api/browser/waitUntil), [`pause`](/docs/api/browser/pause) | ブラウザ上での動作と同じです。 |

```ts title="test/specs/mock.e2e.ts"
import { browser, expect } from '@wdio/globals'

it('mocks the requests of one tab only', async () => {
    const page = await browser.url('https://webdriver.io')
    const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })

    const mock = await tab.mock('**/api/users')
    mock.respond([{ name: 'Mocked user' }])

    // `tab` のリクエストはモックされたレスポンスを受け取り、`page` のリクエストはサーバーに到達します
})
```

`browser.mock()` によるセッション全体のモックが同じ URL を持つ場合、タブのモックはそのタブ内で応答し、セッション全体のモックは他のすべてのタブで応答します。これは作成順序に関係なく当てはまります。リクエストを記録するだけのタブのモックや、`once` の呼び出し（`respondOnce`）を使い切ったタブのモックは、セッション全体のモックをブロックしません。

タブのモックは、例えば `statusCode` フィルターを使用してレスポンスを待機できます。Chrome では、レスポンスがそのフィルターに一致しない場合、セッション全体のモックが応答します。Firefox では、レスポンスを待機するモックは、リクエストが送信された後にボディを送信できません。そのため、早期に応答するセッション全体のモックに処理を譲り、WebdriverIO はそのモックについて警告を 1 回ログに出力します。[どのモックがリクエストに応答するか](/docs/api/mock#which-mock-answers-a-request)を参照してください。

### トップレベルのみ {#top-level-only}

フレームはタブの履歴、ビューポート、ネットワーク、エミュレーションを共有するため、これらのコマンドはフレーム上では `` `<command>` is only available on a top-level browsing context `` というエラーでリジェクトされます。これらはタブに対して呼び出してください：`parent` が `undefined` になるまで `frame.parent` をたどるか、`frame()` を呼び出したコンテキストを使用します。

`back`, `forward`, `activate`, `closeWindow`, `setViewport`, `addInitScript`, `mock`, `mockClearAll`, `mockRestoreAll`, `emulate`, `restore`

### ブラウジングコンテキストでは使用できないもの {#not-available-on-a-browsing-context}

`deleteSession`、`newWindow`、`browsingContexts` などのセッションコマンドは、[ブラウザオブジェクト](/docs/api/browser)でのみ使用できます。カスタムコマンドも同様です：[`addCommand`](/docs/customcommands) と `overwriteCommand` はコンテキスト上ではリジェクトされるため、`browser` に登録してください。

### イベント {#events}

`on`、`once`、`off`、`emit`、`removeListener`、`removeAllListeners` はブラウザにリスナーを登録するため、イベントはセッション全体のものになります。例えば、[`dialog`](/docs/api/dialog) イベントは、どのタブやフレームのプロンプトに対しても発火します。

## ブラウジングコンテキストの要素 {#elements-of-a-browsing-context}

コンテキストを通じて取得した要素は、そのコンテキストに属します。`click`、`setValue`、`getText` などの要素コマンドは、バックグラウンドタブやフレームであっても、そのコンテキストのドキュメント内で実行されます。これらはドライバーと同様に WebDriver 仕様に従うため、前面にあるページの要素と同じ結果と同じエラー（例：`element click intercepted`）を返します。`getComputedRole` と `getComputedLabel` は、セッションの最初のコンテキスト以外のコンテキストの要素に対してはリジェクトされます。

```ts
const page = await browser.url('https://the-internet.herokuapp.com/nested_frames')
const bottom = await page.frame({ selector: 'frame[name="frame-bottom"]' })
const body = await bottom.$('body')
console.log(await body.getText()) // 出力: "BOTTOM"
```

## トラブルシューティング {#troubleshooting}

| エラー | 原因と対処法 |
| --- | --- |
| `` `switchFrame` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | `browser.url()` または `browser.newWindow()` が返すコンテキストに対して [`frame()`](/docs/api/browsingContext/frame) を呼び出してください。 |
| `` `switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | `browser.url()` または `browser.newWindow()` が返すコンテキストを保持するか、`browser.browsingContexts()` でコンテキストを探してください。 |
| `` `frame()` needs a WebDriver BiDi session, but this session uses WebDriver Classic `` | セッションが Classic セッション（例：Appium や Safari）です。メッセージに示されている Classic コマンドを使用してください。 |
| `` `<command>` is only available on a top-level browsing context `` | コマンドがフレーム上で呼び出されました。フレームのタブに対して呼び出してください。[トップレベルのみ](#top-level-only)を参照してください。 |
| `` `addCommand` is only available on the browser, not on a browsing context `` | カスタムコマンドは `browser` に登録してください。 |
| `no such frame: the frame "…" was discarded because the page it belongs to navigated away` | フレームを含んでいたページがナビゲートされました。新しいページで `frame()` を使用してフレームを再取得してください。 |

## 関連項目 {#related}

- [Browser オブジェクト](/docs/api/browser)
- [v10 への移行: `switchToFrame`](/docs/v10-migration#switchtoframe)
- [ダイアログ](/docs/api/dialog)