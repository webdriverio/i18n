---
id: snapshots
title: スナップショットと ref
description: wdio session snapshot でページを読み取り、出力された ref に対して操作を行います。
---

クリックする前にスナップショットを取得してください。スナップショットは、操作可能な要素の一覧です。操作可能な各行の末尾には、`[ref=e3]` のような ref が付きます。

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session snapshot --interactive
```

行は `button "Add to cart" [ref=e3]` のような形式です。次のコマンドではその ref を使用します:

```sh
npx wdio session click e3
```

ref は最新のスナップショットから取得されます。ナビゲーションの後は、再度スナップショットを取得してください。古い ref は `REF_STALE` で失敗します。不明な ref は `REF_NOT_FOUND` で失敗します。

:::caution 実験的機能

スナップショットのテキストレイアウト、および `--json` で出力される形式は実験的なものです。マイナーリリースで変更される可能性があります。例えば、[DevTools trace](/docs/devtools/wdio/trace-mode) とスナップショットエンジンを共有するための変更などです。ref の構文（`e3`、`@e3`）、ref を受け取るアクション、およびそれらが記録するコードは安定しています。スナップショットからは ref のみを取得し、行のその他の部分をパースしないでください。

:::

## 実行するコマンド {#what-to-run}

| コマンド | 用途 |
| --- | --- |
| `snapshot --interactive` | 操作可能な要素とそれぞれの ref |
| `find "Add to cart"` | 各マッチとその周囲のノード（例: リスト項目全体）を表示するため、マッチの隣にある値も一緒に取得できます。`-A`、`-B`、`-C` は grep のように単純な行コンテキストを出力します |
| `diff`、`snapshot --diff` | 前回のスナップショット以降に変更された内容。`snapshot --diff` では、1 より大きい `--offset` と Web の `--viewport` は使用エラーとなり、`--max-chars` より長い差分は行単位で切り詰められ、スナップショットファイル名が示されます |
| `screenshot` | レイアウト。スナップショットで疑問が解決する場合は省略してください |
| `source` | ページの HTML またはネイティブの XML |

`--interactive` なしの `snapshot` は、ツリーのより多くの部分を含みます。クリックや入力を行う直前には `--interactive` を使用することをお勧めします。

## アクションによる変更内容 {#what-an-action-changed}

Web セッションでは、`open` は開いたページのインタラクティブなスナップショットを出力し、ページを変更する可能性のあるすべてのアクション（`click`、`fill`、`type`、`press`、`select`、`check`、`navigate`、`frame` など）は変更内容を報告します:

```text
Clicked e6 (button "Start subscription")
Changes:
+ - status "Subscription started. Confirmation code: 4F2A9C"
```

アクションによってタブが開かれた場合は、レポートにその旨が表示されます（`Opened a new tab [1]: https://…`）。`tabs switch` を実行するまで、セッションは現在のタブに留まります。ページがサイトではなくボットチェック（Cloudflare、DataDome、Akamai など）である場合も、ページごとに 1 回レポートに表示されます。セッションはそれを回避しようとはしません。ヘッドレスブラウザでは、`--headed` で開き直すことを提案します。

同じページ内では、新規または変更された行がその ref とともに表示されます。上記の status のように、操作できないテキストも含まれます。ナビゲーションの後は、新しいページの操作可能な要素が表示されます。大きなページの場合は、`find` を案内する 1 行の要約が表示されます。そのため、アクションの後に別途 `snapshot` を実行する必要はほとんどありません。レポートを無効にするには `WDIO_SESSION_CHANGES=0` を設定し、`open` の後のスナップショットを省略するには `open --no-snapshot` を指定してください。

## フレーム {#frames}

WebDriver BiDi セッションでは、スナップショットにページ内の iframe（クロスオリジンのものを含む）のコンテンツが、それを含む iframe の下に表示されます:

```text
- iframe "Payment" [ref=e4]
  - textbox "Card number" [ref=e5]
  - button "Pay" [ref=e6]
```

これらの ref に対するアクションは、フレームに入って操作を行い、ページに戻ります。出力されるコードも同様の処理を行います。表示される iframe は最大 5 つで、それぞれ 300 要素で切り詰められます。`frame e4` と `snapshot` を使うと、切り詰められたフレームの全体を表示できます。トラッキングピクセルのような 100 平方ピクセル未満の iframe は除外されます。

## Shadow DOM とロールのないクリック可能な要素 {#shadow-dom-and-clickable-elements-without-a-role}

WebDriver BiDi では、スナップショットはクローズドな shadow root もカバーし、クリックリスナーのみを持つ要素（`addEventListener` で設定されたアイコンなど）にも ref が付与されます。このような要素にはアクセシブルな名前がないため、スナップショットでは代わりに説明が表示されます:

```text
- generic [ref=e8] (icon 3 of 3 in "Invoice #1002 · Contoso Ltd · $860.00")
```

Android、iOS、macOS、Windows では、スナップショットは Appium のページソースから生成されます。accessibility id を共有する 2 つのコントロールは、それ以外のセレクターが異なる場合、別々の ref として扱われます。`snapshot --scope e3` はツリーをその ref に限定します。

## 繰り返されるコントロール {#repeated-controls}

商品テーブルの各行にある "Add to cart" ボタンのように、複数のコントロールが同じロールと名前を共有する場合、ref の行の末尾に `∈ "<text>"` が付きます。これは、そのコントロールを含み、同じ名前の他のコントロールを含まない行、カード、またはリスト項目のテキストです:

```text
- button "Add to cart" [ref=e9] ∈ "Desk lamp · Brass · In stock · $49.00"
```

テキストは 80 文字で切り詰められます。項目がページのランドマークであるコントロール（ヘッダーとフッターの両方にある "Sign in" リンクなど）には付きません。表示されているフォームコントロールのラベルは一覧に含まれません。コントロール自体が名前を持っているためです。

## ネイティブのタップ {#native-taps}

Web セッションでは `click` を使用します。モバイルおよびネイティブデスクトップのセッションでは、同じ ref に対して `tap` を使用します:

```sh
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

## トラブルシューティング {#troubleshooting}

| メッセージ | 対処方法 |
| --- | --- |
| `REF_STALE` | 前回のスナップショットの要素がなくなっています。`snapshot` を実行し、新しい ref を使用してください。 |
| `REF_NOT_FOUND` | その id はこのセッションに一度も存在していません。コマンド内の ref が最新のスナップショットと一致していません。 |
| `NO_MATCH` | `find` がそのテキストを見つけられませんでした。スナップショットを取得し、実際に存在する名前を確認してください。 |
| `NOT_EDITABLE` | `fill` の対象が編集可能なフィールドではなく、その内部（または `aria-controls`/`aria-owns`/ラベルの先）にも単一の編集可能なフィールドがありません。`snapshot --scope <target>` を実行し、フィールドの ref に対して fill してください。 |

## 次のステップ {#next-steps}

- [コードの実行](/docs/session/exec) — 1 つのコマンドでは収まらないアサーションやステップ
- [コマンド](/docs/session-commands) — `snapshot`、`find`、`diff`、`screenshot`、`source` のフラグ