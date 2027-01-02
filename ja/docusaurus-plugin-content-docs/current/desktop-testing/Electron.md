---
id: electron
title: Electron
description: "WebdriverIO Electron サービスを使用して Electron アプリをテストします。このサービスは Chromedriver をセットアップし、アプリのバイナリを検出し、Electron API をモックできるようにします。"
---

Electron は、JavaScript、HTML、CSS を使用してデスクトップアプリケーションを構築するためのフレームワークです。Chromium と Node.js をバイナリに組み込むことで、Electron では単一の JavaScript コードベースを維持しながら、Windows、macOS、Linux で動作するクロスプラットフォームアプリを作成できます。ネイティブ開発の経験は必要ありません。

WebdriverIO は、Electron アプリとのやり取りを簡素化し、テストを非常に簡単にする統合サービスを提供しています。Electron アプリケーションのテストに WebdriverIO を使用する利点は次のとおりです：

- 🚗 必要な Chromedriver の自動セットアップ
- 📦 Electron アプリケーションのパスの自動検出 - [Electron Forge](https://www.electronforge.io/) および [Electron Builder](https://www.electron.build/) に対応
- 🧩 テスト内での Electron API へのアクセス
- 🕵️ Vitest ライクな API による Electron API のモック

いくつかの簡単なステップで始めることができます。[WebdriverIO YouTube](https://www.youtube.com/@webdriverio) チャンネルの、簡単なステップバイステップの入門ビデオチュートリアルをご覧ください：

<LiteYouTubeEmbed
    id="iQNxTdWedk0"
    title="Getting Started with ElectronJS Testing in WebdriverIO"
/>

または、次のセクションのガイドに従ってください。

## はじめに {#getting-started}

新しい WebdriverIO プロジェクトを開始するには、次のコマンドを実行します：

```sh
npm create wdio@latest ./
```

インストールウィザードがプロセスを案内します。どのような種類のテストを行いたいか尋ねられたら、_"Desktop Testing - of Electron, Tauri, or macOS Applications"_ を選択し、フレームワークのプロンプトで _Electron_ を選択します。その後、コンパイル済みの Electron アプリケーションへのパス（例：`./dist`）を指定し、あとはデフォルトのままにするか、好みに応じて変更してください。

設定ウィザードは必要なパッケージをすべてインストールし、アプリケーションのテストに必要な設定を含む `wdio.conf.js` または `wdio.conf.ts` を作成します。テストファイルの自動生成に同意した場合は、`npm run wdio` で最初のテストを実行できます。

## 手動セットアップ {#manual-setup}

プロジェクトですでに WebdriverIO を使用している場合は、インストールウィザードをスキップして、次の依存関係を追加するだけで構いません：

```sh
npm install --save-dev @wdio/electron-service
```

その後、次の設定を使用できます：

```ts
// wdio.conf.ts
export const config: WebdriverIO.Config = {
    // ...
    services: [['electron', {
        appEntryPoint: './path/to/bundled/electron/main.bundle.js',
        appArgs: [/** ... */],
    }]]
}
```

以上です 🎉

[Electron サービスの設定方法](/docs/desktop-testing/electron/configuration)、[Electron API のモック方法](/docs/desktop-testing/electron/api-reference)、および [Electron API へのアクセス方法](/docs/desktop-testing/electron/api)について詳しく学びましょう。