---
id: mobile
title: モバイルコマンド
description: WebdriverIOのカスタムおよび拡張モバイルコマンドの概要。AndroidとiOSのプラットフォーム間の違いを抽象化し、モバイルアプリやハイブリッドアプリのテストを簡素化する方法を紹介します。
---

# WebdriverIOにおけるカスタムおよび拡張モバイルコマンドの紹介

モバイルアプリやモバイルWebアプリケーションのテストには独自の課題があり、特にAndroidとiOSのプラットフォーム固有の違いに対処する場合はなおさらです。Appiumはこれらの違いを扱う柔軟性を提供していますが、多くの場合、複雑でプラットフォームに依存したドキュメント（[Android](https://appium.github.io/appium-uiautomator2-driver/latest/reference/execute-methods/#gestures)、[iOS](https://appium.github.io/appium-xcuitest-driver/latest/reference/execute-methods/)）やコマンドを深く掘り下げる必要があります。そのため、テストスクリプトの作成に時間がかかり、エラーが発生しやすく、メンテナンスも困難になりがちです。

このプロセスを簡素化するために、WebdriverIOはモバイルWebおよびネイティブアプリのテスト専用に設計された**カスタムおよび拡張モバイルコマンド**を導入しています。これらのコマンドは基盤となるAppium APIの複雑さを抽象化し、簡潔で直感的、かつプラットフォームに依存しないテストスクリプトを書けるようにします。使いやすさを重視することで、Appiumスクリプト開発時の余分な負担を減らし、モバイルアプリを手軽に自動化できるようにすることを目指しています。

<LiteYouTubeEmbed
    id="tN0LmKgWjPw"
    title="WebdriverIO Tutorials - Enhanced Mobile Commands"
/>

## なぜカスタムモバイルコマンドなのか？ {#why-custom-mobile-commands}

### 1. **複雑なAPIの簡素化** {#1-simplifying-complex-apis}
ジェスチャーや要素の操作など、一部のAppiumコマンドは冗長で複雑な構文を伴います。たとえば、ネイティブのAppium APIで長押しアクションを実行するには、`action`チェーンを手動で構築する必要があります：

```ts
const element = $('~Contacts')

await browser
    .action( 'pointer', { parameters: { pointerType: 'touch' } })
    .move({ origin: element })
    .down()
    .pause(1500)
    .up()
    .perform()
```

WebdriverIOのカスタムコマンドを使えば、同じアクションを表現力豊かな1行のコードで実行できます：

```ts
await $('~Contacts').longPress();
```

これによりボイラープレートコードが大幅に削減され、スクリプトがよりクリーンで理解しやすくなります。

### 2. **クロスプラットフォームの抽象化** {#2-cross-platform-abstraction}
モバイルアプリでは、プラットフォーム固有の処理が必要になることがよくあります。たとえば、ネイティブアプリでのスクロールは[Android](https://appium.github.io/appium-uiautomator2-driver/latest/reference/execute-methods/#mobile-scrollgesture)と[iOS](https://appium.github.io/appium-xcuitest-driver/latest/reference/execute-methods/#mobile-scroll)で大きく異なります。WebdriverIOは、基盤となる実装に関係なくプラットフォーム間でシームレスに動作する`scrollIntoView()`のような統一されたコマンドを提供することで、このギャップを埋めます。

```ts
await $('~element').scrollIntoView();
```

この抽象化により、テストの移植性が確保され、OSの違いに対応するための分岐や条件ロジックを常に用意する必要がなくなります。

### 3. **生産性の向上** {#3-increased-productivity}
低レベルのAppiumコマンドを理解して実装する必要性を減らすことで、WebdriverIOのモバイルコマンドは、プラットフォーム固有の細かな違いに悩まされることなく、アプリの機能のテストに集中できるようにします。これは、モバイル自動化の経験が少ないチームや、開発サイクルを加速したいチームにとって特に有益です。

### 4. **一貫性と保守性** {#4-consistency-and-maintainability}
カスタムコマンドはテストスクリプトに統一性をもたらします。類似したアクションに対してさまざまな実装を持つ代わりに、チームは標準化された再利用可能なコマンドに頼ることができます。これによりコードベースの保守性が高まるだけでなく、新しいチームメンバーのオンボーディングのハードルも下がります。

## なぜ特定のモバイルコマンドを拡張するのか？ {#why-enhance-certain-mobile-commands}

### 1. 柔軟性の追加 {#1-adding-flexibility}
一部のモバイルコマンドは、デフォルトのAppium APIでは利用できない追加のオプションやパラメータを提供するために拡張されています。たとえば、WebdriverIOはリトライロジック、タイムアウト、特定の条件でWebViewをフィルタリングする機能を追加し、複雑なシナリオをより細かく制御できるようにしています。

```ts
// 例: WebView検出のリトライ間隔とタイムアウトのカスタマイズ
await driver.getContexts({
  returnDetailedContexts: true,
  androidWebviewConnectionRetryTime: 1000, // 1秒ごとにリトライ
  androidWebviewConnectTimeout: 10000,    // 10秒後にタイムアウト
});
```

これらのオプションにより、追加のボイラープレートコードなしで、アプリの動的な挙動に自動化スクリプトを適応させることができます。

### 2. 使いやすさの向上 {#2-improving-usability}
拡張コマンドは、ネイティブAPIに見られる複雑さや繰り返しのパターンを抽象化します。より少ないコード行でより多くのアクションを実行できるため、新しいユーザーの学習コストが下がり、スクリプトが読みやすく保守しやすくなります。

```ts
// 例: タイトルでコンテキストを切り替える拡張コマンド
await driver.switchContext({
  title: 'My Webview Title',
});
```

デフォルトのAppiumメソッドと比較して、拡張コマンドでは利用可能なコンテキストを手動で取得してフィルタリングするといった追加の手順が不要になります。

### 3. 動作の標準化 {#3-standardizing-behavior}
WebdriverIOは、拡張コマンドがAndroidやiOSなどのプラットフォーム間で一貫して動作することを保証します。このクロスプラットフォームの抽象化により、オペレーティングシステムに基づく条件分岐ロジックの必要性が最小限に抑えられ、より保守しやすいテストスクリプトにつながります。

```ts
// 例: 両プラットフォームで使える統一されたスクロールコマンド
await $('~element').scrollIntoView();
```

この標準化により、特に複数のプラットフォームでテストを自動化しているチームにとって、コードベースが簡素化されます。

### 4. 信頼性の向上 {#4-increasing-reliability}
リトライメカニズム、スマートなデフォルト値、詳細なエラーメッセージを組み込むことで、拡張コマンドは不安定な（flaky）テストの発生可能性を低減します。これらの改善により、WebViewの初期化の遅延や一時的なアプリの状態といった問題に対してテストが耐性を持つようになります。

```ts
// 例: 堅牢なマッチングロジックを備えた拡張WebView切り替え
await driver.switchContext({
  url: /.*my-app\/dashboard/,
  androidWebviewConnectionRetryTime: 500,
  androidWebviewConnectTimeout: 7000,
});
```

これにより、テストの実行がより予測可能になり、環境要因による失敗が起こりにくくなります。

### 5. デバッグ機能の強化 {#5-enhancing-debugging-capabilities}
拡張コマンドはより豊富なメタデータを返すことが多く、特にハイブリッドアプリにおける複雑なシナリオのデバッグを容易にします。たとえば、getContextやgetContextsのようなコマンドは、タイトル、URL、表示状態など、WebViewに関する詳細な情報を返すことができます。

```ts
// 例: デバッグ用の詳細なメタデータの取得
const contexts = await driver.getContexts({ returnDetailedContexts: true });
console.log(contexts);
```

このメタデータは問題の特定と解決を迅速にし、デバッグ体験全体を向上させます。


モバイルコマンドを拡張することで、WebdriverIOは自動化を容易にするだけでなく、強力で信頼性が高く、直感的に使えるツールを開発者に提供するという使命にも沿っています。

## ハイブリッドアプリ {#hybrid-apps}

ハイブリッドアプリはWebコンテンツとネイティブ機能を組み合わせたもので、自動化の際には特別な処理が必要です。これらのアプリは、ネイティブアプリケーション内でWebコンテンツをレンダリングするためにWebViewを使用します。WebdriverIOは、ハイブリッドアプリを効果的に扱うための拡張メソッドを提供しています。

### WebViewを理解する {#understanding-webviews}
WebViewは、ネイティブアプリに埋め込まれたブラウザのようなコンポーネントです：

- **Android:** WebViewはChrome/System WebViewをベースにしており、複数のページ（ブラウザのタブに似たもの）を含む場合があります。これらのWebViewの操作を自動化するにはChromeDriverが必要です。Appiumは、デバイスにインストールされているSystem WebViewまたはChromeのバージョンに基づいて必要なChromeDriverのバージョンを自動的に判断し、まだ利用できない場合は自動的にダウンロードできます。このアプローチにより、シームレスな互換性が確保され、手動でのセットアップが最小限に抑えられます。Appiumが正しいChromeDriverのバージョンを自動的にダウンロードする方法については、[Appium UIAutomator2のドキュメント](https://appium.github.io/appium-uiautomator2-driver/latest/guides/hybrid/#automatic-discovery)を参照してください。
- **iOS:** WebViewはSafari（WebKit）によって動作し、`WEBVIEW_{id}`のような汎用IDで識別されます。

### ハイブリッドアプリの課題 {#challenges-with-hybrid-apps}
1. 複数の選択肢の中から正しいWebViewを特定すること。
2. より良いコンテキストのために、タイトル、URL、パッケージ名などの追加メタデータを取得すること。
3. AndroidとiOSのプラットフォーム固有の違いに対処すること。
4. ハイブリッドアプリで正しいコンテキストに確実に切り替えること。

### ハイブリッドアプリの主要コマンド {#key-commands-for-hybrid-apps}

#### 1. `getContext` {#1-getcontext}
セッションの現在のコンテキストを取得します。デフォルトではAppiumのgetContextメソッドと同様に動作しますが、`returnDetailedContext`を有効にすると詳細なコンテキスト情報を提供できます。詳細については[`getContext`](/docs/api/mobile/getContext)を参照してください。

#### 2. `getContexts` {#2-getcontexts}
Appiumのcontextsメソッドを改良し、利用可能なコンテキストの詳細なリストを返します。これにより、タイトル、URL、またはアクティブな`bundleId|packageName`を判断するための追加コマンドを呼び出すことなく、操作対象の正しいWebViewを簡単に特定できます。詳細については[`getContexts`](/docs/api/mobile/getContexts)を参照してください。

#### 3. `switchContext` {#3-switchcontext}
名前、タイトル、またはURLに基づいて特定のWebViewに切り替えます。マッチングに正規表現を使用するなど、追加の柔軟性を提供します。詳細については[`switchContext`](/docs/api/mobile/switchContext)を参照してください。

### ハイブリッドアプリの主な機能 {#key-features-for-hybrid-apps}
1. 詳細なメタデータ：デバッグや確実なコンテキスト切り替えのための包括的な詳細情報を取得します。
2. クロスプラットフォームの一貫性：AndroidとiOSで統一された動作を提供し、プラットフォーム固有の癖をシームレスに処理します。
3. カスタムリトライロジック（Android）：WebView検出のリトライ間隔とタイムアウトを調整できます。


:::info 注意事項と制限
- Androidでは`packageName`や`webviewPageId`などの追加メタデータが提供されますが、iOSでは`bundleId`が中心となります。
- リトライロジックはAndroidではカスタマイズ可能ですが、iOSには適用されません。
- iOSでWebViewが見つからないケースがいくつかあります。Appiumは、`appium-xcuitest-driver`がWebViewを見つけるためのさまざまな追加のcapabilitiesを提供しています。WebViewが見つからないと思われる場合は、以下のcapabilitiesのいずれかを設定してみてください：
    - `appium:includeSafariInWebviews`：ネイティブ/WebViewアプリのテスト中に利用可能なコンテキストのリストにSafariのWebコンテキストを追加します。テストでSafariを開き、それを操作する必要がある場合に便利です。デフォルトは`false`です。
    - `appium:webviewConnectRetries`：WebViewページの検出を諦めるまでの最大リトライ回数です。各リトライの間隔は500msで、デフォルトは`10`回です。
    - `appium:webviewConnectTimeout`：WebViewページが検出されるまで待機する最大時間（ミリ秒）です。デフォルトは`5000` msです。

高度な例や詳細については、WebdriverIO Mobile APIのドキュメントを参照してください。
:::


---

拡充を続けるコマンド群は、モバイル自動化を誰もが利用しやすくエレガントなものにするという私たちの取り組みを反映しています。複雑なジェスチャーを実行する場合でも、ネイティブアプリの要素を扱う場合でも、これらのコマンドはシームレスな自動化体験を生み出すというWebdriverIOの理念に沿ったものです。そして、私たちはここで立ち止まるつもりはありません。欲しい機能があれば、ぜひフィードバックをお寄せください。リクエストは[こちらのリンク](https://github.com/webdriverio/webdriverio/issues/new/choose)からお気軽に送信してください。