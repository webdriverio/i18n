---
id: gettingstarted
title: はじめに
description: npm init wdio@latest で WebdriverIO プロジェクトを作成し、最初のテストを実行して、プラットフォームに合った次のガイドを見つけましょう。
---

1 つのコマンドで既存または新規のプロジェクトに WebdriverIO をセットアップし、最初のテストを実行しましょう。設定ウィザードは、何をテストしたいか（Web、モバイル、デスクトップ、または VS Code 拡張機能）、どのフレームワークとレポーターを使用するかを尋ね、必要なものをすべてインストールします。

:::info
これは WebdriverIO __v10__ のドキュメントです。まだ v9 をお使いですか？[v9 のドキュメント](https://v9.webdriver.io)を参照するか、[v10 移行ガイド](/docs/v10-migration)に従ってください。
:::

:::tip コーディングエージェントを使用していますか？
エージェントに [`https://webdriver.io/llms.txt`](https://webdriver.io/llms.txt) を参照させるか、`https://webdriver.io/mcp` のドキュメント MCP サーバーに接続してください。[コーディングエージェント向け WebdriverIO](/docs/ai-agents) を参照してください。
:::

## WebdriverIO のセットアップを開始する {#initiate-a-webdriverio-setup}

[WebdriverIO Starter Toolkit](https://www.npmjs.com/package/create-wdio) は、既存または新規のプロジェクトに完全な WebdriverIO のセットアップを追加します。既存のプロジェクトのルートディレクトリで、次を実行します：

<Tabs
  defaultValue="npm"
  values={[
    {label: 'NPM', value: 'npm'},
    {label: 'Yarn', value: 'yarn'},
    {label: 'pnpm', value: 'pnpm'},
    {label: 'bun', value: 'bun'},
  ]
}>
<TabItem value="npm">

```sh
npm init wdio@latest .
```

新しいプロジェクトを作成したい場合は：

```sh
npm init wdio@latest ./path/to/new/project
```

</TabItem>
<TabItem value="yarn">

:::note

Yarn 2 以降では、Plug'n'Play はサポートされていません。ウィザードを実行する前に、プロジェクトの `.yarnrc.yml` ファイルに `nodeLinker: node-modules` を追加してください：

```sh
echo 'nodeLinker: node-modules' >> .yarnrc.yml
```

Yarn 1 はサポートされていません。

:::

```sh
yarn create wdio .
```

新しいプロジェクトを作成したい場合は：

```sh
yarn create wdio ./path/to/new/project
```

</TabItem>
<TabItem value="pnpm">

```sh
pnpm create wdio@latest .
```

新しいプロジェクトを作成したい場合は：

```sh
pnpm create wdio@latest ./path/to/new/project
```

pnpm 11 以降では、ウィザードはプロジェクトの `pnpm-workspace.yaml` ファイルに `strictDepBuilds: false` を保存します。これにより pnpm は、インストールされたパッケージのビルドスクリプトで失敗する代わりに、それらをスキップします。WebdriverIO はこれらのスクリプトを必要としません。親フォルダーにのみ `pnpm-workspace.yaml` ファイルがある場合、ウィザードはファイルを変更せず、設定を追加すべき場所を案内します。

</TabItem>
<TabItem value="bun">

```sh
bun create wdio@latest .
```

新しいプロジェクトを作成したい場合は：

```sh
bun create wdio@latest ./path/to/new/project
```

</TabItem>
</Tabs>

この 1 つのコマンドで WebdriverIO CLI ツールがダウンロードされ、テストスイートの設定を支援する設定ウィザードが実行されます。

<CreateProjectAnimation />

ウィザードは、セットアップを案内する一連の質問を表示します。`--yes` パラメータを渡すと、[Page Object](https://martinfowler.com/bliki/PageObject.html) パターンを使用して Chrome で Mocha を使うデフォルトのセットアップを選択できます。

<Tabs
  defaultValue="npm"
  values={[
    {label: 'NPM', value: 'npm'},
    {label: 'Yarn', value: 'yarn'},
    {label: 'pnpm', value: 'pnpm'},
    {label: 'bun', value: 'bun'},
  ]
}>
<TabItem value="npm">

```sh
npm init wdio@latest . -- --yes
```

</TabItem>
<TabItem value="yarn">

Yarn 2 以降では、まずプロジェクトの `.yarnrc.yml` ファイルに `nodeLinker: node-modules` を追加してください。Plug'n'Play はサポートされていません。

```sh
yarn create wdio . --yes
```

</TabItem>
<TabItem value="pnpm">

```sh
pnpm create wdio@latest . --yes
```

</TabItem>
<TabItem value="bun">

```sh
bun create wdio@latest . --yes
```

</TabItem>
</Tabs>

### フラグでウィザードに回答する {#answer-the-wizard-with-flags}

ウィザードのすべての質問には、対応するコマンドラインフラグがあります。フラグはその質問に回答し、ウィザードは残りの質問のみを尋ねます。`--yes` と組み合わせると、ウィザードは残りの質問にデフォルト値を使用し、一切プロンプトを表示しません。これはコーディングエージェントや CI ジョブに必要な動作です：

```sh
# JavaScript での Cucumber、spec および JUnit レポーター付き
npm init wdio@latest . -- --yes --framework cucumber --no-typescript --reporters spec,junit

# Chrome の代わりに Firefox と Edge
npm init wdio@latest . -- --yes --browsers firefox,edge

# Appium を使用した Android アプリ
npm init wdio@latest . -- --yes --mobile-environment android

# React コンポーネントテスト
npm init wdio@latest . -- --yes --runner component --preset react

# 設定ファイルは書き込むが、依存関係は自分でインストールする
npm init wdio@latest . -- --yes --no-npm-install
```

Yarn、pnpm、bun では、`--` 区切り文字なしでフラグを渡します。例：`pnpm create wdio@latest . --yes --framework cucumber`。

最もよく使われるフラグ：

| フラグ | 値 |
| --- | --- |
| `--runner` | `e2e`（デフォルト）、`component`、`desktop`、`vscode`、`roku` |
| `--framework` | `mocha`（デフォルト）、`jasmine`、`cucumber`、`vitest`、`serenity-mocha`、`serenity-jasmine`、`serenity-cucumber` |
| `--typescript` / `--no-typescript` | プロジェクトに `tsconfig.json` がある場合は TypeScript がデフォルト |
| `--browsers` | `chrome`（デフォルト）、`firefox`、`safari`、`edge` のカンマ区切りリスト |
| `--mobile-environment` | `android`、`ios` |
| `--backend` | `local`（デフォルト）、`saucelabs`、`browserstack`、`experitest`、`grid`、`other` |
| `--preset` | `lit`、`vue`、`svelte`、`solid`、`stencil`、`react`、`preact`、`other`（`--runner component` と併用） |
| `--desktop-framework` | `electron`、`tauri`、`dioxus`、`macos`（`--runner desktop` と併用） |
| `--reporters`、`--services`、`--plugins` | カンマ区切りの短縮名。例：`--reporters spec,junit --services visual` |
| `--agent-support` / `--no-agent-support` | `AGENTS.md` セクションと `wdio-session` スキルを書き込む（デフォルトで有効） |
| `--npm-install` / `--no-npm-install` | 依存関係をインストールする（デフォルトで有効） |

`npm init wdio@latest -- --help` を実行すると、すべてのフラグ、受け付ける値、およびそれが回答する質問が一覧表示されます。ブール型のフラグには `--no-` プレフィックスを付けられます。同じフラグは `npx wdio config` でも使用できます。

ウィザードは各フラグをセットアップに照らして検証します。不明な値、尋ねられない質問に対するフラグ、またはセットアップで提示されない値が指定された場合、ファイルを書き込む前に終了コード 2 で停止します：

```
Error: --preset does not apply to this setup. UI framework of your components (with --runner component).
```

## CLI を手動でインストールする {#install-cli-manually}

次のようにして、CLI パッケージをプロジェクトに手動で追加することもできます：

```sh
npm i --save-dev @wdio/cli
npx wdio --version # 例：`8.13.10` と表示されます

# 設定ウィザードを実行
npx wdio config
```

pnpm 11 では、`edgedriver` と `geckodriver` のインストールスクリプトに対して `ERR_PNPM_IGNORED_BUILDS` でインストールが停止します。これらのスクリプトはドライバーを事前にダウンロードするだけで、WebdriverIO はセッション開始時に不足しているドライバーをダウンロードします。これらをスキップするには、`pnpm-workspace.yaml` の `allowBuilds` に追加してください。事前ダウンロードを維持したい場合は、エントリを `true` に設定します：

```yaml
allowBuilds:
  edgedriver: false
  geckodriver: false
```

## テストを実行する {#run-test}

`run` コマンドを使用し、先ほど作成した WebdriverIO の設定ファイルを指定することで、テストスイートを開始できます：

```sh
npx wdio run ./wdio.conf.js
```

特定のテストファイルを実行したい場合は、`--spec` パラメータを追加できます：

```sh
npx wdio run ./wdio.conf.js --spec example.e2e.js
```

または、設定ファイルでスイートを定義し、スイートで定義されたテストファイルのみを実行することもできます：

```sh
npx wdio run ./wdio.conf.js --suite exampleSuiteName
```

## スクリプト内で実行する {#run-in-a-script}

Node.JS スクリプト内で [スタンドアロンモード](/docs/setuptypes#standalone-mode) の自動化エンジンとして WebdriverIO を使用したい場合は、WebdriverIO を直接インストールしてパッケージとして使用することもできます。例えば、Web サイトのスクリーンショットを生成する場合は次のとおりです：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fc362f2f8dd823d294b9bb5f92bd5991339d4591/getting-started/run-in-script.js#L2-L19
```

__注意：__ WebdriverIO のすべてのコマンドは非同期であり、[`async/await`](https://javascript.info/async-await) を使用して適切に処理する必要があります。

## テストを記録する {#record-tests}

WebdriverIO は、画面上でのテスト操作を記録し、WebdriverIO のテストスクリプトを自動生成することで、すぐに始められるようにするツールを提供しています。詳細については、[Chrome DevTools Recorder でテストを記録する](/docs/record)を参照してください。

## システム要件 {#system-requirements}

[Node.js](http://nodejs.org) がインストールされている必要があります。

- 少なくとも v22.23.4、v24.22.1、または v26.12.1（またはこれらの系列の以降のリリース）をインストールしてください。これらは、eMudhra 中間 CA の侵害に対応した[更新済み CA ストア](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases)を含む最初のリリースです
- 公式にサポートされるのは、LTS リリースである、または LTS リリースになる予定のリリースのみです

現在システムに Node がインストールされていない場合は、複数の Node.js バージョンの管理を支援する [NVM](https://github.com/creationix/nvm) や [Volta](https://volta.sh/) などのツールを利用することをお勧めします。NVM は人気のある選択肢ですが、Volta も優れた代替手段です。

## 紹介動画を見る {#watch-the-introduction}

<LiteYouTubeEmbed
    id="rA4IFNyW54c"
    title="Getting Started with WebdriverIO"
/>

その他の動画は[公式 YouTube チャンネル](https://youtube.com/@webdriverio)でご覧いただけます。

## 次のステップ {#next-steps}

- プラットフォームを選択する：[Web ブラウザ](/docs/platforms/web)、[モバイルアプリ](/docs/platforms/mobile)、[デスクトップアプリ](/docs/platforms/desktop)、または[拡張機能とエディター](/docs/platforms/apps-and-extensions)
- [要素の選択](/docs/selectors)方法と[アサーション](/docs/assertion)の書き方を学ぶ
- [`wdio.conf.ts`](/docs/configurationfile) でテストランナーを設定する
- [Discord](https://discord.webdriver.io) でサポートを受ける