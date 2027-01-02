---
id: limitations
title: トレースモードの制限事項
description: "DevTools のトレースモードが意図的にキャプチャしない内容と、WebdriverIO、Selenium、Nightwatch の各アダプターにおける既知の制限事項を確認します。"
---

[トレースモード](/docs/devtools/wdio/trace-mode)が意図的にスキップする内容と、アダプター間で既知のギャップについて説明します。

## トレースモードがスキップするもの {#what-trace-mode-skips}

- **DevTools UI ウィンドウ** — ダッシュボード用の Chrome インスタンスは開きません。
- **バックエンドのポートバインド**: JavaScript アダプターは localhost のポートを確保しません。Python アダプターはバックエンドがアーカイブを構築するため、引き続きバックエンドを起動（またはアタッチ）しますが、ウィンドウは開きません。
- **`screencast.enabled`** — ライブモードの連続 `.webm` 録画はトレースモードでは無視されます（警告がログに記録されます）。代わりにトレースモードでは、**デフォルトで**高密度の [`filmstrip`](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) をアーカイブに記録し（アクションごとに 1 フレームにするには `filmstrip: false` を設定）、有効化されている場合はテストごとの [`video`](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) スライスも記録します。screencast の**チューニング**フィールド（`quality`、`maxWidth`、`pollIntervalMs` など）は、実行されるいずれのレコーダーにも引き続き適用されます。
- **`wdio-trace-<sessionId>.json` のダンプ** — 完全に削除されました。WDIO のライブモードがかつて書き出していたレガシーのモノリシック JSON は廃止されました。現在ライブモードはダッシュボードにストリーミングし、ディスクには何も書き込まず、`trace.zip` が唯一のトレース成果物となります。

## 既知の制限事項 {#known-limitations}

- **Nightwatch BDD の `describe/it`** — `traceGranularity: 'test'` は**セッション単位の単一スライス**にまとめられます。Nightwatch は個々の `it` を内部で実行し、プラグインが参照できるテストごとのフックを提供しないため、スライスは最初のテストに紐付けられます。メタデータのキャプチャ（マニフェスト内のテストケースごとの状態）には影響しませんが、このインターフェースでは `it` ごとのトレース/スクリーンショット/ビデオの紐付けとリトライを考慮した保持がセッション単位に低下します。Nightwatch の **exports-object** および **Cucumber** インターフェースはシナリオごと/テストごとのフックを公開しているため、実際にテストごとのスライスが行われます。（WebdriverIO の mocha/cucumber および Selenium の mocha は影響を受けません。）
- **Nightwatch のリトライを考慮した保持** — `retain-on-failure` のみが機能します。Nightwatch は `--retries` でテストケースを内部的に再実行し、テストごとのフックを再発火しないため、その他のリトライを考慮したポリシーは機能が低下します。[保持](/docs/devtools/wdio/trace-mode#retention--tracepolicy)を参照してください。
- **Nightwatch の Allure 添付** — テストごとの `screenshot`/`video` は生成のみ（ファイル + マニフェスト）で、インラインでは添付されません。[Allure 連携](/docs/devtools/allure)を参照してください。
- **ポップアップのフローには Chrome 155 または 158 以降が必要です。** Chrome 156 と 157 は、`window.open()` で開かれたタブに対する WebDriver BiDi コマンドに一切応答しません（[crbug 571161446](https://issues.chromium.org/issues/571161446)、158.0.8106.0 で修正済み）。これら 2 つのバージョンでは、Appium 以外の場合、DevTools が待機するキャプチャ呼び出しは上限時間を過ぎると諦め、テストが続行されるようにします。BiDi のプリロード登録およびコンソールとネットワークのサブスクリプションは 10 秒（すべてのアダプター。その後セッションはドキュメントごとのインジェクションと、ページ自身のコンソールおよびネットワークにフォールバックします）、WebdriverIO および Selenium アダプターでは、コレクターのドレインまたはインジェクションに 5 秒、スクリーンショット、URL、パフォーマンスの読み取りに 4 秒です。セッション内で最初のタイムアウトが発生すると、このバグを明記した警告がログに記録されます。テストが応答しないポップアップ上にある間は、そこを対象とした各キャプチャ呼び出しが上限時間分の待ちを負い、ポップアップに対するテスト自身のコマンドも、DevTools がない場合と同様にハングする可能性があります。その他のブラウザーおよびすべての Appium セッションは影響を受けません。
- **WebdriverIO のページキャプチャには WebDriver BiDi が必要です**（Chrome 114+、Firefox 130+。自動的に有効化されます）。Appium セッションではスキップされるため、その場合は `'wdio:enforceWebDriverClassic': true` を設定してください。
- **ライブモードの Safari は最前面のウィンドウであり続ける必要があります**: Safari は合成されたクリックやキー入力を最前面のウィンドウにのみ配信し、いずれの場合も成功を報告するため、ダッシュボードやその他のウィンドウが前面にある間に発行された入力はどこにも届きません。Selenium（JavaScript）アダプターはダッシュボードを Safari の背後に開き、各入力の前にセッションのウィンドウを前面に移動します。WebdriverIO サービス、Nightwatch、Python は、セッション開始後に一度 Safari を前面に移動します（macOS、ローカルの Safari のみ）。ライブの Safari 実行中は、ダッシュボードを含む他のウィンドウをクリックしないでください。トレースモードはウィンドウを開かないため、影響を受けません。
- **BiDi なしのネットワーク**: Safari および Appium セッションでは、Network タブはページ自身の `fetch` / `XMLHttpRequest` パッチと Resource Timing バッファーから取得されるため、ページが `fetch` / XHR を介さずに行った読み込みにはヘッダーやボディが含まれず、Safari ではステータスも含まれません。ネイティブアプリのセッションでは、appium-interceptor プラグイン（`appium:intercept: true`、Android）を通じてのみネットワークをキャプチャします。[ネイティブアプリのネットワーク](/docs/devtools/mobile#native-app-network)を参照してください。また、[ネットワークログ](/docs/devtools/wdio/network-logs#without-webdriver-bidi)も参照してください。
- **ハイブリッドアプリ**: ハイブリッドアプリの webview まで追跡するのは WebdriverIO のみであり、ハイブリッドアプリの webview のアクションにはアクションごとの要素データ、A11y ツリー、安定後のスクリーンショットが含まれません。[モバイルテスト](/docs/devtools/mobile)を参照してください。
- **秘匿化は学習した内容または指定された内容を対象とし、表示されるすべてを対象とするわけではありません**: `<input type="password">` に入力されたパスワード、認証情報のヘッダーおよび Cookie の値、`secrets` に列挙された任意の値は、コマンド行、`transcript.md`、テストソース、コンソール行、リクエストボディ、再生されたページにおいて `••••` に置き換えられます。スクリーンショットと screencast、他のフィールドに入力されたテキスト、パスワードが入力される前にライブダッシュボードが受信した内容は、実行時に表示されたままの内容を保持します。トレースアーカイブは、それを生成した実行と同等の機密性を持つものとして扱ってください。[シークレットの秘匿化](/docs/devtools/dashboard#secret-redaction)を参照してください。
- **Chrome 以外のビデオ/フィルムストリップ**: CDP のプッシュ経路がないブラウザーでは、レコーダーは `takeScreenshot` をポーリングするため、WebDriver のラウンドトリップが増え、（Allure 使用時は）ステップログが大量に埋まります。レポーターのステップ抑制オプションと組み合わせてください。コマンドまたはアクションごとのキャプチャがドライバーを保持している間、レコーダーはそのティックをスキップするため、ポーリングがテストの前に割り込んで待ち行列を作ることはありません。