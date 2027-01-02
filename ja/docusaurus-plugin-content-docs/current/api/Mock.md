---
id: mock
title: Mockオブジェクト
description: Mockオブジェクトは、ネットワークモックを表し、指定されたURLとフィルターオプションに一致したリクエストの情報を保持するオブジェクトです。
---

Mockオブジェクトは、ネットワークモックを表すオブジェクトで、指定された`url`と`filterOptions`に一致したリクエストに関する情報を含んでいます。[`mock`](/docs/api/browser/mock)コマンドを使用して取得できます。

:::info

`mock`コマンドを使用するには、Chrome DevToolsプロトコルのサポートが必要です。
このサポートは、Chromiumベースのブラウザでローカルにテストを実行する場合、
またはSelenium Grid v4以上を使用する場合に提供されます。このコマンドは、クラウドで
自動テストを実行する場合には使用__できません__。詳しくは[Automation Protocols](/docs/automationProtocols)セクションをご覧ください。

:::

WebdriverIOにおけるリクエストとレスポンスのモックについては、[Mocks and Spies](/docs/mocksandspies)ガイドで詳しく読むことができます。

## Multi-remote {#multi-remote}

[multi-remote](/docs/multiremote)ブラウザでは、[`browser.mock()`](/docs/api/browser/mock)はこのオブジェクトの代わりに`MultiRemoteMock`を返します。`instances`はブラウザ名の一覧を示し、`getInstance(name)`はそのブラウザの`Mock`を返します。`respond()`、`restore()`、および以下のその他のメソッドは、すべてのインスタンスで実行されます。`calls`は各インスタンスのモックに保持されます：`mock.getInstance('myChromeBrowser').calls`。

`name`が`instances`のいずれでもない場合、`getInstance`は`Multi-remote object has no instance named "<name>"`をスローします。

## プロパティ {#properties}

Mockオブジェクトには以下のプロパティが含まれます：

| 名前 | 型 | 詳細 |
| ---- | ---- | ------- |
| `url` | `String` | mockコマンドに渡されたURL |
| `filterOptions` | `Object` | mockコマンドに渡されたリソースフィルターオプション |
| `browser` | `Object` | Mockオブジェクトの取得に使用された[Browserオブジェクト](/docs/api/browser)。 |
| `calls` | `Object[]` | 一致したブラウザリクエストに関する情報。`url`、`method`、`headers`、`initialPriority`、`referrerPolic`、`statusCode`、`responseHeaders`、`body`などのプロパティを含みます |

## メソッド {#methods}

Mockオブジェクトは、`mock`セクションに記載されているさまざまなコマンドを提供しており、ユーザーはリクエストやレスポンスの動作を変更できます。

- [`abort`](/docs/api/mock/abort)
- [`abortOnce`](/docs/api/mock/abortOnce)
- [`clear`](/docs/api/mock/clear)
- [`request`](/docs/api/mock/request)
- [`requestOnce`](/docs/api/mock/requestOnce)
- [`respond`](/docs/api/mock/respond)
- [`respondOnce`](/docs/api/mock/respondOnce)
- [`restore`](/docs/api/mock/restore)
- [`waitForResponse`](/docs/api/mock/waitForResponse)

## イベント {#events}

MockオブジェクトはEventEmitterであり、ユースケースに応じて利用できるいくつかのイベントが発行されます。

以下はイベントの一覧です。

### `request` {#request}

このイベントは、モックパターンに一致するネットワークリクエストが開始されたときに発行されます。イベントコールバックにはリクエストが渡されます。

Requestインターフェース：
```ts
interface RequestEvent {
    requestId: number
    request: Matches
    responseStatusCode: number
    responseHeaders: Record<string, string>
}
```

### `overwrite` {#overwrite}

このイベントは、ネットワークレスポンスが[`respond`](/docs/api/mock/respond)または[`respondOnce`](/docs/api/mock/respondOnce)によって上書きされたときに発行されます。イベントコールバックにはレスポンスが渡されます。

Responseインターフェース：
```ts
interface OverwriteEvent {
    requestId: number
    responseCode: number
    responseHeaders: Record<string, string>
    body?: string | Record<string, any>
}
```

### `fail` {#fail}

このイベントは、ネットワークリクエストが[`abort`](/docs/api/mock/abort)または[`abortOnce`](/docs/api/mock/abortOnce)によって中断されたときに発行されます。イベントコールバックにはFailが渡されます。

Failインターフェース：
```ts
interface FailEvent {
    requestId: number
    errorReason: Protocol.Network.ErrorReason
}
```

### `match` {#match}

このイベントは、`continue`または`overwrite`の前に、新しい一致が追加されたときに発行されます。イベントコールバックにはMatchが渡されます。

Matchインターフェース：
```ts
interface MatchEvent {
    url: string // リクエストURL（フラグメントを除く）。
    urlFragment?: string // リクエストされたURLのハッシュで始まるフラグメント（存在する場合）。
    method: string // HTTPリクエストメソッド。
    headers: Record<string, string> // HTTPリクエストヘッダー。
    postData?: string // HTTP POSTリクエストデータ。
    hasPostData?: boolean // リクエストにPOSTデータがある場合はtrue。
    mixedContentType?: MixedContentType // リクエストの混合コンテンツのエクスポートタイプ。
    initialPriority: ResourcePriority // リクエスト送信時点でのリソースリクエストの優先度。
    referrerPolicy: ReferrerPolicy // https://www.w3.org/TR/referrer-policy/ で定義されているリクエストのリファラーポリシー
    isLinkPreload?: boolean // link preloadによって読み込まれたかどうか。
    body: string | Buffer | JsonCompatible // 実際のリソースのレスポンスボディ。
    responseHeaders: Record<string, string> // HTTPレスポンスヘッダー。
    statusCode: number // HTTPレスポンスステータスコード。
    mockedResponse?: string | Buffer // イベントを発行したモックがレスポンスも変更した場合。
}
```

### `continue` {#continue}

このイベントは、ネットワークレスポンスが上書きも中断もされなかった場合、またはレスポンスが別のモックによってすでに送信されていた場合に発行されます。イベントコールバックには`requestId`が渡されます。

## どのモックがリクエストに応答するか {#which-mock-answers-a-request}

1つのリクエストに複数のモックが一致する場合があります。リクエストの各フェーズ（リクエストが送信される前、およびレスポンスが開始されるとき）において、1つのモックが次の順序でリクエストに作用します：

1. 作用するモック（`respond`、`abort`、`request`）は、スパイや`once`の呼び出しを使い切ったモックなど、リクエストを通過させるだけのモックよりも優先されます。
2. タブまたは並列テストのモックは、`browser.mock()`によるセッション全体のモックよりも優先されます。
3. 最初に作成されたモックが優先されます。

その他のモックは、このリクエストに対して`continue`を発行します。優先権を譲り、レスポンス開始時にリクエストを失敗させる`abort()`は、代わりに`fail`を発行します。

各フェーズにはそれぞれ独自の優先モックがあるため、2つのモックが1つのリクエストに作用することがあります。たとえば、タブの`request()`による上書きがリクエストを変更し、その後セッション全体の`respond()`がレスポンスを置き換えることができます。

`browser.mock()`が既存のモックを置き換えるのは、URL定義とスコープ（セッション全体、タブ、または並列テスト）が同じ場合のみです。

モックがレスポンスを待機していて（たとえば`statusCode`フィルターを使用している場合）、レスポンスが一致しない場合、Chromeではこの順序で次のモックが応答します。Firefoxでは、レスポンスを待機するモックは、リクエストが送信された後にボディを送信できません。そのモックは早期に応答するモックに優先権を譲り、WebdriverIOはそのようなモックごとに警告を1つログに記録します。

リクエストが送信される前に優先権を譲ったモックは、リクエストをサーバーに到達させます。その`request()`または`redirect()`による上書きは、このリクエストには適用されません。これは`abort()`や、`fetchResponse: false`を指定した`respond()`にも当てはまります。そのような`respond()`がレスポンス時に応答する場合、ステータス200、またはその`statusCode`オプションを送信します。Firefoxでは、レスポンス時にボディを送信できないため、実際のレスポンスがそのまま通過します。Chromeでは、レスポンスを待機するモックに優先権を譲ったセッション全体の`abort()`は、サーバーが応答した後、かつレスポンスがそのモックのフィルターに一致しない場合にのみ、リクエストを失敗させます。古い方がレスポンスを待機している場合、2つの`browser.mock()`モック間でも同じ引き継ぎが適用されます。Firefoxでは、リクエストが送信される前に`abort()`が優先されます。

一致するモックのフィルター関数または`request`イベントハンドラーが例外をスローした場合、WebdriverIOはエラーをログに記録し、リクエストを失敗させます。

この順序は、1つのbrowserオブジェクトのモックに適用されます。1つのセッションの2つの`attach()`クライアントは、これを共有しません：一方のクライアントのモックは、もう一方のクライアントのモックに優先権を譲りません。ただし、両方のクライアントが同じセッションを使用するため、一方のクライアントで同じURL定義の`browser.mock()`を実行すると、もう一方のクライアントのモックが置き換えられます。

## 例 {#examples}

保留中のリクエスト数を取得する：

```js
let pendingRequests = 0
const mock = await browser.mock('**') // すべてのリクエストに一致させることが重要です。そうしないと、結果の値が非常に紛らわしくなる可能性があります。
mock.on('request', ({request}) => {
    pendingRequests++
    console.log(`matched request to ${request.url}, pending ${pendingRequests} requests`)
})
mock.on('match', ({url}) => {
    pendingRequests--
    console.log(`resolved request to ${url}, pending ${pendingRequests} requests`)
})
```

404のネットワーク失敗時にエラーをスローする：

```js
browser.addCommand('loadPageWithout404', (url, {selector, predicate}) => new Promise(async (resolve, reject) => {
    const mock = await this.mock('**')

    mock.on('match', ({url, statusCode}) => {
        if (statusCode === 404) {
            reject(new Error(`request to ${url} failed with "Not Found"`))
        }
    })

    await this.url(url).catch(reject)

    // 一部のリクエストがまだ保留中の可能性があるため、ここで待機します
    if (selector) {
        await this.$(selector).waitForExist().catch(reject)
    }

    if (predicate) {
        await this.waitUntil(predicate).catch(reject)
    }

    resolve()
}))

await browser.loadPageWithout404(browser, 'some/url', { selector: 'main' })
```

モックのrespond値が使用されたかどうかを判定する：

```js
const firstMock = await browser.mock('**/foo/**')
const secondMock = await browser.mock('**/foo/bar/**')

firstMock.respondOnce({id: 3, title: 'three'})
secondMock.respond({id: 4, title: 'four'})

firstMock.on('overwrite', () => {
    // '**/foo/**'への最初のリクエストで発火します
}).on('continue', () => {
    // '**/foo/**'への残りのリクエストで発火します
})

secondMock.on('continue', () => {
    // '**/foo/bar/**'への最初のリクエストで発火します
}).on('overwrite', () => {
    // '**/foo/bar/**'への残りのリクエストで発火します
})
```

この例では、`firstMock`が最初に定義されており、`respondOnce`の呼び出しが1回あるため、最初のリクエストには`secondMock`のレスポンス値は使用されません。`firstMock`がレスポンスを使用した後は、リクエストを通過させるだけになるため、残りのリクエストには`secondMock`のレスポンス値が使用されます。