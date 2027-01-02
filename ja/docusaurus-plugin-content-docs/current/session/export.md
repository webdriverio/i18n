---
id: export
title: セッションをテストとしてエクスポートする
description: wdio session で実行したステップを、スペック、ページオブジェクト、カスタムコマンドに変換します。
---

`export` は記録されたステップからスペックを書き出します。ref は安定したセレクターに置き換えられます。Web ページの場合、以下のうち要素をちょうど 1 つだけマッチするものが最初に使用されます：テスト ID（`data-testid`、`data-test`、`data-qa`）、`role/button[name="Add to cart"]` のような[ロールセレクター](/docs/selectors#role-selector)、アクセシブルネーム（`aria/Add to cart`）、id、ボタンまたはリンクのテキスト、フォームフィールド名、そして最後に CSS パスです。

スナップショットが算出した名前が、ドライバーが算出する名前と一致しない可能性がある場合（例えば、アイコンの隣にある名前、ノーブレークスペースを含む名前、ブロック要素にまたがる名前など）、ロールセレクターやアクセシブルネームはスキップされます。これは WebDriver BiDi でもクラシックセッションでも発生し、代わりにテキストまたは CSS パスが使用されます。要素にセレクターがまったくない場合（例えば、シャドウルート内にある複数の名前のないボタンの 1 つなど）でも、アクションは ref に対して実行されます。そのステップはコメント付きで `ref('e12')` として記録されます。セッション内では再生されますが、ステップが削除されるかセレクターで書き換えられるまで、`export` は `Step N still contains ref()` で停止します。

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

`history` はエクスポート前にステップを表示します。`history clear` はステップを破棄します。

## ページオブジェクト {#page-objects}

`--page-objects` はスペックの隣にページオブジェクトを書き出します。セレクターは実行されたパスごとにグループ化されます。記録されたステップ内のリテラルな `$('…')` はゲッターになります。`$$`、たまたま `$('…')` を含む文字列、および動的な `$(selector)` はそのまま残ります。

```sh
npx wdio session export --page-objects --out test/specs/cart.e2e.ts
```

このコマンドは、出力ディレクトリにすでに存在するページオブジェクトの上書きを拒否します。先に `--out` を変更するか、そのファイルを削除してください。スペックファイル自体は再度書き出されます。

`exec` ステップの先頭にある `import` は、テスト関数の外側、スペックの先頭に巻き上げられます。

## ヘルパー {#helpers}

ステップが `exec` には長すぎる場合は、`.wdio/helpers/` の下にファイルを追加します。各ファイルは、ブラウザーを受け取り `addCommand` でコマンドを登録する関数をデフォルトエクスポートします。相対インポートはそのファイルからの相対パスのまま扱われます。ベアパッケージインポートはプロジェクトから解決されます。

```js title=".wdio/helpers/login.js"
import { mark } from './util.js'

export default function login (browser) {
    browser.addCommand('fillLogin', async (email) => {
        await browser.$('#email').setValue(email + mark)
    })
}
```

ヘルパーはセッションの開始時に読み込まれ、`npx wdio session helpers --reload` でも再読み込みされます。`.wdio/helpers` がまだ存在しない場合、セッションはその作成を監視します。ヘルパーはエクスポートされたテスト内でカスタムコマンドになります。

## 次のステップ {#next-steps}

- [コードを実行する](/docs/session/exec) — `export` が記録するステップ
- [コマンド](/docs/session-commands) — `export`、`history`、`helpers` のフラグ