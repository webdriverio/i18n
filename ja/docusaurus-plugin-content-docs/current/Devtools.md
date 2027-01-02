---
id: devtools
title: DevTools
description: "WebdriverIO、Nightwatch.js、Selenium WebDriver で動作するブラウザベースのデバッグ UI で、テスト実行を可視化、制御、検査できます。"
---

DevTools は、エンドツーエンドテストが失敗する原因を突き止めるのに役立ちます。テストの実行中に、各ステップのスクリーンショット、ページ、ネットワークリクエスト、コンソール出力をライブダッシュボードに表示し、CI での失敗に備えて同じ情報を再生可能なトレースファイルに保存します。**WebdriverIO**、**Nightwatch.js**、**Selenium WebDriver**（任意のランナー）、**Python Selenium** で動作し、ブラウザと Appium アプリの両方に対応しています。

## 提供される機能 {#what-it-provides}

- **テストの選択的な再実行** - 任意のテストケースやスイートをクリックすると、即座に再実行できます（[詳細](/docs/devtools/wdio/interactive-test-rerunning)）
- **保存と再実行（比較）** - 失敗したテストのスナップショットを取得して再実行し、2 つの実行結果をコマンドごとに揃えて並べて差分を比較できます（[詳細](/docs/devtools/wdio/preserve-and-rerun)）
- **視覚的なデバッグ** - 各コマンドの後に自動で撮影されるスクリーンショットとともに、ブラウザのライブプレビューを確認できます
- **実行の追跡** - タイムスタンプと結果を含む詳細なコマンドログを表示できます
- **ネットワークとコンソールの監視** - API 呼び出しと JavaScript のログを検査できます（[ネットワーク](/docs/devtools/wdio/network-logs) · [コンソール](/docs/devtools/wdio/console-logs)）
- **コードへの移動** - TestLens を使ってテストのソースファイルに直接ジャンプできます（[詳細](/docs/devtools/wdio/testlens)）
- **セッションの録画** - セッションごとにブラウザの連続した `.webm` 動画を記録します（[詳細](/docs/devtools/wdio/screencast)）
- **モバイル** - Appium セッション（モバイルブラウザ、ネイティブアプリ、ハイブリッドアプリ）をライブモードとトレースモードで扱えます（[詳細](/docs/devtools/mobile)）
- **トレースモード** - オフラインでの再生やエージェントによる利用のために、ポータブルな `trace.zip` アーティファクトを生成するヘッドレスのキャプチャ方式です（[詳細](/docs/devtools/wdio/trace-mode)）

## 仕組み {#how-it-works}

1. 通常どおりテストを開始します
2. DevTools が自動的に `http://localhost:3000` でブラウザウィンドウを開きます
3. UI にテスト階層、ブラウザプレビュー、コマンドタイムライン、ログがリアルタイムで表示されます
4. テスト完了後、任意のテストをクリックすると再実行できます。再実行は新しいテストプロセスで行われ、同じダッシュボードウィンドウにストリーミングされます

## フレームワークを選択する {#choose-your-framework}

- **[WebdriverIO](/docs/devtools/wdio)**: `@wdio/devtools-service` は、Mocha、Jasmine、Cucumber で実行される WebdriverIO テストを、ブラウザと Appium アプリでデバッグします。
- **[Nightwatch](/docs/devtools/nightwatch)**: `@wdio/nightwatch-devtools` は、テストを変更することなく、Nightwatch.js テストをブラウザと Appium アプリでデバッグします。
- **[Selenium](/docs/devtools/selenium)**: `@wdio/selenium-devtools` は、Mocha、Jest、Cucumber、またはプレーンなスクリプトで実行される JavaScript の Selenium WebDriver テストをデバッグします。
- **[Python Selenium](/docs/devtools/selenium)**: `selenium-devtools-py` は、pytest またはプレーンなスクリプトで実行される Python Selenium テストをデバッグします（Python タブを参照してください）。

トレースファイルを開くには、`show-trace` を実行します。これは各アダプターと、ダッシュボードを支えるサーバーである `@wdio/devtools-backend` に同梱されています（[Trace Player](/docs/devtools/trace-player)）。

## 失敗したテストをデバッグする {#debug-a-failing-test}

ローカルマシン上、不安定な（flaky）テスト、または CI でのみ発生する場合に、テストが失敗する原因を見つけるためのステップバイステップガイド: [WebdriverIO](/docs/devtools/debug-webdriverio-tests)、[Selenium](/docs/devtools/debug-selenium-tests)（JavaScript と Python）、[Nightwatch](/docs/devtools/debug-nightwatch-tests)。