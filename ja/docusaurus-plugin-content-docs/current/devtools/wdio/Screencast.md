---
id: screencast
title: セッションスクリーンキャスト
description: "DevTools のスクリーンキャストでブラウザセッションを .webm 動画として記録し、キャプチャオプションを設定して出力ファイルの場所を確認します。"
---

ブラウザセッションを `.webm` 動画として記録します。動画は DevTools UI 上で、スナップショットビューや DOM ミューテーションビューと並べて表示されます。

3 つのアダプターすべて（**WebdriverIO**、**[Selenium WebDriver](/docs/devtools/selenium)**、**[Nightwatch.js](/docs/devtools/nightwatch#screencast)**）で利用できます。キャプチャモードはフレームワークごとに異なります（可能な場合は CDP プッシュ、それ以外はポーリング。詳しくは下記の[ブラウザサポート](#browser-support)を参照してください）。

## デモ {#demo}

![Screencast Demo](/img/devtools/screencast.gif)

## セットアップ {#setup}

スクリーンキャストのエンコードには、`PATH` 上に **ffmpeg** バイナリが必要です。`fluent-ffmpeg` ラッパーはアダプターと一緒にインストールされるため、他に追加するものはありません。

```sh
# ffmpeg をインストール - https://ffmpeg.org/download.html
brew install ffmpeg        # macOS
sudo apt install ffmpeg    # Ubuntu/Debian
```

ffmpeg がなくてもレコーダー自体は動作しますが、エンコード処理で警告がログに出力され、ファイルは書き出されません。

## 設定 {#configuration}

```ts
services: [
  [
    'devtools',
    {
      screencast: {
        enabled: true,
        captureFormat: 'jpeg',
        quality: 70,
        maxWidth: 1280,
        maxHeight: 720,
      }
    }
  ]
]
```

## オプション {#options}

| オプション | 型 | デフォルト | 説明 |
|---|---|---|---|
| `enabled` | `boolean` | `false` | セッションの記録を有効にします |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | フレーム画像の形式。**Chrome/Chromium のみ** - Chrome が CDP 経由で送信する形式を制御します。スクリーンショットが常に PNG となるポーリングモード（Firefox、Safari）では無視されます。出力動画のコンテナには影響せず、常に `.webm` になります |
| `quality` | `number` | `70` | JPEG 圧縮品質（0〜100）。`captureFormat: 'jpeg'` を指定した Chrome/Chromium の CDP モードでのみ適用されます |
| `maxWidth` | `number` | `1280` | フレームの最大幅（ピクセル）。**Chrome/Chromium のみ** - Chrome は CDP 経由で送信する前にフレームを縮小します。ポーリングモードでは無視されます |
| `maxHeight` | `number` | `720` | フレームの最大高さ（ピクセル）。**Chrome/Chromium のみ** - 上記と同様です |
| `pollIntervalMs` | `number` | `200` | Chrome 以外のブラウザ（ポーリングモード）でのスクリーンショット間隔（ミリ秒）。値を小さくすると動画は滑らかになりますが、テスト実行中の WebDriver のラウンドトリップが増えます |
| `maxBufferFrames` | `number` | `2000` | メモリに保持するフレーム数の上限。これを超えると、最初と最後のフレームを残したままバッファがその場で間引かれます |

## ブラウザサポート {#browser-support}

モードの自動選択により、主要なすべてのブラウザで記録が可能です。

| ブラウザ | モード | 備考 |
|---|---|---|
| Chrome / Chromium / Edge | **CDP プッシュ** | Chrome が DevTools Protocol 経由でフレームをプッシュします。効率的で、テストコマンドのタイミングに影響しません |
| Firefox / Safari / その他 | **BiDi ポーリング** | `pollIntervalMs` の間隔で `browser.takeScreenshot()` を呼び出す方式にフォールバックします。WebDriver のスクリーンショットがサポートされている環境であればどこでも動作しますが、間隔に応じたわずかなオーバーヘッドが発生します |

モードを切り替えるための設定変更は不要です。サービスがブラウザのケイパビリティを自動的に検出し、どのモードが有効になっているかをログに出力します。

## 動作 {#behaviour}

- 記録はブラウザセッションの開始時に始まり、終了時に停止します。
- 先頭の空白フレーム（最初の URL ナビゲーション前にキャプチャされたもの）は自動的にトリミングされるため、動画は最初の意味のあるページ操作から始まります。
- 実行途中で `browser.reloadSession()` が呼び出された場合、サービスは現在の記録を確定し、新しいセッション用に新たな記録を開始します。各セッションごとに個別の `.webm` ファイルが生成されます。
- 複数の記録が存在する場合、DevTools UI に **Recording N** ドロップダウンが表示され、記録を切り替えることができます。

### 出力ファイルの保存場所 {#where-output-files-land}

すべてのアダプターは `test-results/` フォルダーに書き込みますが、その基準となるディレクトリは異なります。アダプター間で同じリゾルバーを共有しているものの、渡される入力が異なるためです。

| アダプター | 出力場所 |
|---|---|
| **WebdriverIO** | `wdio.conf.ts` で `outputDir` が明示的に設定されている場合は `<outputDir>/test-results/`、それ以外は `<rootDir>/test-results/`（`rootDir` は設定ファイルを含むディレクトリ）。動画のパスを制御する目的だけで `outputDir` を設定するのは避けてください。WDIO はワーカーログもそこにリダイレクトします。 |
| **Selenium** | 直前に実行されたテストファイルのディレクトリ内の `test-results/`。見つからない場合は `process.cwd()` にフォールバックします。 |
| **Nightwatch** | テストファイルのディレクトリ内の `test-results/`。見つからない場合は `nightwatch.conf.*` を含むディレクトリ、次に `process.cwd()` にフォールバックします。 |

Selenium/Nightwatch では `node_modules/` 配下のディレクトリはスキップされるため、シンボリックリンクされたワークスペースで依存関係フォルダーに動画が書き出されることはありません。また、書き込みできないディレクトリの場合は次の候補にフォールバックします。

## 出力ファイル {#output-files}

ライブモードでは、キャプチャしたデータを WebSocket 経由でダッシュボードにストリーミングし、**トレースファイルはディスクに書き込みません**。持ち運び可能な成果物が必要な場合は、[トレースモード](/docs/devtools/wdio/trace-mode)（`trace.zip`）を使用してください。ライブモードで書き込まれる唯一のファイルはスクリーンキャスト動画で、それも `screencast.enabled: true` の場合に限られます。ファイル名はアダプターごとに異なります（プレフィックスにフレームワーク名が含まれます）。

| アダプター | スクリーンキャスト動画 |
|---|---|
| WebdriverIO | `wdio-video-{sessionId}.webm` |
| Selenium | `selenium-video-{sessionId}.webm` |
| Nightwatch | `nightwatch-video-{sessionId}.webm` |