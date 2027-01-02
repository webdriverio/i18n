---
id: boilerplates
title: ボイラープレートプロジェクト
description: "Mocha、Jasmine、Cucumber、Electron、モバイル環境向けのWebdriverIOコミュニティボイラープレートプロジェクトを参照して、独自のテストスイートを素早く立ち上げましょう。"
---

時間の経過とともに、私たちのコミュニティは、独自のテストスイートをセットアップする際の参考として使用できるいくつかのプロジェクトを開発してきました。

# v9 ボイラープレートプロジェクト

## [webdriverio/cucumber-boilerplate](https://github.com/webdriverio/cucumber-boilerplate) {#webdriveriocucumber-boilerplate}

Cucumberテストスイート向けの公式ボイラープレートです。150以上の事前定義されたステップ定義を用意しているので、プロジェクトですぐにフィーチャーファイルを書き始めることができます。

- フレームワーク:
    - Cucumber
    - WebdriverIO
- 機能:
    - 必要なほぼすべてをカバーする150以上の事前定義されたステップ
    - WebdriverIOのマルチリモート機能を統合
    - 独自のデモアプリ

## [webdriverio/jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate) {#webdriveriojasmine-boilerplate}
Babelの機能とページオブジェクトパターンを使用して、JasmineでWebdriverIOテストを実行するためのボイラープレートプロジェクトです。

- フレームワーク
    - WebdriverIO
    - Jasmine
- 機能
    - ページオブジェクトパターン
    - Sauce Labs統合

## [webdriverio/electron-boilerplate](https://github.com/webdriverio/electron-boilerplate) {#webdriverioelectron-boilerplate}
最小限のElectronアプリケーションでWebdriverIOテストを実行するためのボイラープレートプロジェクトです。

- フレームワーク
    - WebdriverIO
    - Mocha
- 機能
    - Electron APIのモック

## [syamphaneendra/webdriverio9-boilerplate](https://github.com/syamphaneendra/webdriverio9-boilerplate) {#syamphaneendrawebdriverio9-boilerplate}

このボイラープレートプロジェクトには、ページオブジェクトモデルパターンに従った、Android および iOS プラットフォーム向けの Cucumber、TypeScript、Appium を使用した WebdriverIO 9 モバイルテストが含まれています。包括的なロギング、レポート、モバイルジェスチャー、アプリからWebへのナビゲーション、CI/CD統合を備えています。

- フレームワーク:
    - WebdriverIO v9
    - Cucumber v9
    - Appium v2.5
    - TypeScript v5

- 機能:
    - マルチプラットフォームサポート
      - Android (UiAutomator2)
      - iOS (XCUITest)
    - モバイルジェスチャー
      - スクロール
      - スワイプ
      - 長押し
      - キーボードを隠す
    - アプリからWebへのナビゲーション
      - コンテキスト切り替え
      - WebViewサポート
      - ブラウザ自動化 (Chrome/Safari)
    - クリーンなアプリ状態
      - シナリオ間の自動アプリリセット
      - 設定可能なリセット動作 (noReset、fullReset)
    - デバイス設定
      - 一元化されたデバイス管理
      - 簡単なプラットフォーム切り替え
    - JavaScript / TypeScript のディレクトリ構造の例。以下はJSバージョンのものですが、TSバージョンも同じ構造です。

## [amiya-pattnaik/wdio-testgen-from-gherkin-js](https://github.com/amiya-pattnaik/wdio-testgen-from-gherkin-js) {#amiya-pattnaikwdio-testgen-from-gherkin-js}
## [amiya-pattnaik/wdio-testgen-from-gherkin-ts](https://github.com/amiya-pattnaik/wdio-testgen-from-gherkin-ts) {#amiya-pattnaikwdio-testgen-from-gherkin-ts}
Gherkin の .feature ファイルから WebdriverIO のページオブジェクトクラスと Mocha テストスペックを自動生成し、手作業を削減し、一貫性を向上させ、QA自動化を高速化します。このプロジェクトは webdriver.io と互換性のあるコードを生成するだけでなく、webdriver.io のすべての機能を強化します。JavaScriptユーザー向けとTypeScriptユーザー向けの2種類を用意していますが、どちらのプロジェクトも同じように動作します。

***どのように動作するのか？***
- このプロセスは2段階の自動化に従います:
- ステップ1: Gherkin から stepMap へ（stepMap.json ファイルの生成）
  - stepMap.json ファイルの生成:
    - Gherkin構文で書かれた .feature ファイルを解析します。
    - シナリオとステップを抽出します。
    - 以下を含む構造化された .stepMap.json ファイルを生成します:
      - 実行するaction（例: click、setText、assertVisible）
      - 論理マッピング用のselectorName
      - DOM要素用のselector
      - 値またはアサーション用のnote
- ステップ2: stepMap からコードへ（WebdriverIOコードの生成）。
  stepMap.json を使用して以下を生成します:
  - 共有メソッドと browser.url() のセットアップを含むベースの page.js クラスを生成します。
  - test/pageobjects/ 内に、フィーチャーごとのWebdriverIO互換のページオブジェクトモデル（POM）クラスを生成します。
  - Mochaベースのテストスペックを生成します。
- JavaScript / TypeScript のディレクトリ構造の例。以下はJSバージョンのものですが、TSバージョンも同じ構造です。
```
project-root/
├── features/                   # Gherkin .feature files (user input / source file)
├── stepMaps/                   # Auto-generated .stepMap.json files
├── test/
│   ├── pageobjects/            # Auto-generated WebdriverIO tests Page Object Model classes
│   └── specs/                  # Auto-generated Mocha test specs
├── src/
│   ├── cli.js                  # Main CLI logic
│   ├── generateStepsMap.js     # Feature-to-stepMap generator
│   ├── generateTestsFromMap.js # stepMap-to-page/spec generator
│   ├── utils.js                # Helper methods
│   └── config.js               # Paths, fallback selectors, aliases
│   └── __tests__/              # Unit tests (Vitest)
├── testgen.js                  # CLI entry point
│── wdio.config.js              # WebdriverIO configuration
├── package.json                # Scripts and dependencies
├── selector-aliases.json       # Optional user-defined selector overrides the primary selector
```
---
# v8 ボイラープレートプロジェクト

## [amiya-pattnaik/webdriverIO-with-cucumberBDD](https://github.com/amiya-pattnaik/webdriverIO-with-cucumberBDD) {#amiya-pattnaikwebdriverio-with-cucumberbdd}

- フレームワーク: WDIO-V8 と Cucumber (V8x)。
- 機能:
    - ES6 / ES7 スタイルのクラスベースアプローチとTypeScriptサポートを使用したページオブジェクトモデル
    - 一度に複数のセレクターで要素をクエリするマルチセレクターオプションの例
    - Chrome と Firefox を使用したマルチブラウザおよびヘッドレスブラウザ実行の例
    - BrowserStack、Sauce Labs、TestMu AI（旧LambdaTest）とのクラウドテスト統合
    - 外部データソースからの容易なテストデータ管理のための MS-Excel からのデータ読み書きの例
    - 任意のRDBMS（Oracle、MySql、TeraData、Vertica など）へのデータベースサポート、クエリの実行や結果セットの取得など、E2Eテスト用の例付き
    - 複数のレポート（Spec、Xunit/Junit、Allure、JSON）と、WebサーバーでのAllureおよびXunit/Junitレポートのホスティング
    - デモアプリ https://search.yahoo.com/ および http://the-internet.herokuapp.com を使用した例
    - BrowserStack、Sauce Labs、TestMu AI（旧LambdaTest）および Appium 固有の `.config` ファイル（モバイルデバイスでの再生用）。iOS および Android 向けのローカルマシンでのワンクリック Appium セットアップについては、[appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX) を参照してください。

## [amiya-pattnaik/webdriverIO-with-mochaBDD](https://github.com/amiya-pattnaik/webdriverIO-with-mochaBDD) {#amiya-pattnaikwebdriverio-with-mochabdd}

- フレームワーク: WDIO-V8 と Mocha (V10x)。
- 機能:
    -  ES6 / ES7 スタイルのクラスベースアプローチとTypeScriptサポートを使用したページオブジェクトモデル
    -  デモアプリ https://search.yahoo.com および http://the-internet.herokuapp.com を使用した例
    -  Chrome と Firefox を使用したマルチブラウザおよびヘッドレスブラウザ実行の例
    -  BrowserStack、Sauce Labs、TestMu AI（旧LambdaTest）とのクラウドテスト統合
    -  複数のレポート（Spec、Xunit/Junit、Allure、JSON）と、WebサーバーでのAllureおよびXunit/Junitレポートのホスティング
    -  外部データソースからの容易なテストデータ管理のための MS-Excel からのデータ読み書きの例
    -  任意のRDBMS（Oracle、MySql、TeraData、Vertica など）へのDB接続、クエリの実行や結果セットの取得など、E2Eテスト用の例
    -  BrowserStack、Sauce Labs、TestMu AI（旧LambdaTest）および Appium 固有の `.config` ファイル（モバイルデバイスでの再生用）。iOS および Android 向けのローカルマシンでのワンクリック Appium セットアップについては、[appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX) を参照してください。

## [amiya-pattnaik/webdriverIO-with-jasmineBDD](https://github.com/amiya-pattnaik/webdriverIO-with-jasmineBDD) {#amiya-pattnaikwebdriverio-with-jasminebdd}

- フレームワーク: WDIO-V8 と Jasmine (V4x)。
- 機能:
    -  ES6 / ES7 スタイルのクラスベースアプローチとTypeScriptサポートを使用したページオブジェクトモデル
    -  デモアプリ https://search.yahoo.com および http://the-internet.herokuapp.com を使用した例
    -  Chrome と Firefox を使用したマルチブラウザおよびヘッドレスブラウザ実行の例
    -  BrowserStack、Sauce Labs、TestMu AI（旧LambdaTest）とのクラウドテスト統合
    -  複数のレポート（Spec、Xunit/Junit、Allure、JSON）と、WebサーバーでのAllureおよびXunit/Junitレポートのホスティング
    -  外部データソースからの容易なテストデータ管理のための MS-Excel からのデータ読み書きの例
    -  任意のRDBMS（Oracle、MySql、TeraData、Vertica など）へのDB接続、クエリの実行や結果セットの取得など、E2Eテスト用の例
    -  BrowserStack、Sauce Labs、TestMu AI（旧LambdaTest）および Appium 固有の `.config` ファイル（モバイルデバイスでの再生用）。iOS および Android 向けのローカルマシンでのワンクリック Appium セットアップについては、[appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX) を参照してください。

## [syamphaneendra/webdriverio-web-mobile-boilerplate](https://github.com/syamphaneendra/webdriverio-web-mobile-boilerplate) {#syamphaneendrawebdriverio-web-mobile-boilerplate}

このボイラープレートプロジェクトには、ページオブジェクトパターンに従った、cucumber と typescript を使用した WebdriverIO 8 テストが含まれています。

- フレームワーク:
    - WebdriverIO v8
    - Cucumber v8

- 機能:
    - Typescript v5
    - ページオブジェクトパターン
    - Prettier
    - マルチブラウザサポート
      - Chrome
      - Firefox
      - Edge
      - Safari
      - Standalone
    - クロスブラウザ並列実行
    - Appium
    - BrowserStack および Sauce Labs とのクラウドテスト統合
    - Dockerサービス
    - データ共有サービス
    - サービスごとの個別の設定ファイル
    - テストデータ管理とユーザータイプ別の読み込み
    - レポート
      - Dot
      - Spec
      - 失敗時のスクリーンショット付き multiple cucumber html レポート
    - Gitlabリポジトリ向けのGitlabパイプライン
    - Githubリポジトリ向けのGithub Actions
    - Docker hubセットアップのためのDocker compose
    - AXEを使用したアクセシビリティテスト
    - Applitoolsを使用したビジュアルテスト
    - ログメカニズム


## [klassijs/klassi-js (cucumber-template)](https://github.com/klassijs/klassi-example-test-suite.git) {#klassijsklassi-js-cucumber-template}

- フレームワーク
    - WebdriverIO (v8)
    - Cucumber (v8)

- 機能
    - cucumberのサンプルテストシナリオを含む
    - 失敗時の動画が埋め込まれたcucumber htmlレポートを統合
    - TestMu AI（旧LambdaTest）および CircleCI サービスを統合
    - ビジュアル、アクセシビリティ、APIテストを統合
    - メール機能を統合
    - テストレポートの保存と取得のためのs3バケットを統合

## [serenity-js/serenity-js-mocha-webdriverio-template/](https://github.com/serenity-js/serenity-js-mocha-webdriverio-template/) {#serenity-jsserenity-js-mocha-webdriverio-template}

最新の WebdriverIO、Mocha、Serenity/JS を使用して Web アプリケーションの受け入れテストを始めるのに役立つ [Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) テンプレートプロジェクトです。

- フレームワーク
    - WebdriverIO (v8)
    - Mocha (v10)
    - Serenity/JS (v3)
    - Serenity BDD レポート

- 機能
    - [スクリーンプレイパターン](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
    - テスト失敗時の自動スクリーンショット（レポートに埋め込み）
    - [GitHub Actions](https://github.com/serenity-js/serenity-js-mocha-webdriverio-template/blob/main/.github/workflows/main.yml) を使用した継続的インテグレーション（CI）のセットアップ
    - GitHub Pages に公開された [Serenity BDD レポートのデモ](https://serenity-js.github.io/serenity-js-mocha-webdriverio-template/)
    - TypeScript
    - ESLint

## [serenity-js/serenity-js-cucumber-webdriverio-template/](https://github.com/serenity-js/serenity-js-cucumber-webdriverio-template/) {#serenity-jsserenity-js-cucumber-webdriverio-template}

最新の WebdriverIO、Cucumber、Serenity/JS を使用して Web アプリケーションの受け入れテストを始めるのに役立つ [Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) テンプレートプロジェクトです。

- フレームワーク
    - WebdriverIO (v8)
    - Cucumber (v9)
    - Serenity/JS (v3)
    - Serenity BDD レポート

- 機能
    - [スクリーンプレイパターン](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
    - テスト失敗時の自動スクリーンショット（レポートに埋め込み）
    - [GitHub Actions](https://github.com/serenity-js/serenity-js-cucumber-webdriverio-template/blob/main/.github/workflows/main.yml) を使用した継続的インテグレーション（CI）のセットアップ
    - GitHub Pages に公開された [Serenity BDD レポートのデモ](https://serenity-js.github.io/serenity-js-mocha-webdriverio-template/)
    - TypeScript
    - ESLint

## [Muralijc/wdio-headspin-boilerplate](https://github.com/Muralijc/Wdio-Headspin-boilerplate/) {#muralijcwdio-headspin-boilerplate}
Cucumber フィーチャーとページオブジェクトパターンを使用して、Headspin Cloud (https://www.headspin.io/) で WebdriverIO テストを実行するためのボイラープレートプロジェクトです。
- フレームワーク
    - WebdriverIO (v8)
    - Cucumber (v8)

- 機能
    - [Headspin](https://www.headspin.io/) とのクラウド統合
    - ページオブジェクトモデルをサポート
    - 宣言的スタイルのBDDで書かれたサンプルシナリオを含む
    - cucumber html レポートを統合

# v7 ボイラープレートプロジェクト
---

## [webdriverio/appium-boilerplate](https://github.com/webdriverio/appium-boilerplate/) {#webdriverioappium-boilerplate}

以下を対象に、WebdriverIO で Appium テストを実行するためのボイラープレートプロジェクトです:

- iOS/Android ネイティブアプリ
- iOS/Android ハイブリッドアプリ
- Android Chrome および iOS Safari ブラウザ

このボイラープレートには以下が含まれています:

- フレームワーク: Mocha
- 機能:
    - 以下の設定:
        - iOS および Android アプリ
        - iOS および Android ブラウザ
    - 以下のヘルパー:
        - WebView
        - ジェスチャー
        - ネイティブアラート
        - ピッカー
     - 以下のテスト例:
        - WebView
        - ログイン
        - フォーム
        - スワイプ
        - ブラウザ

## [serhatbolsu/webdriverio-mocha-uiautomation-boiler](https://github.com/serhatbolsu/webdriverio-mocha-uiautomation-boiler) {#serhatbolsuwebdriverio-mocha-uiautomation-boiler}
Mocha、WebdriverIO v6、PageObject を使用した ATDD Web テスト

- フレームワーク
  - WebdriverIO (v7)
  - Mocha
- 機能
  - [ページオブジェクト](pageobjects)モデル
  - [Sauce Service](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sauce-service/README.md) による Sauce Labs 統合
  - Allure レポート
  - 失敗したテストのスクリーンショット自動取得
  - CircleCI の例
  - ESLint

## [WarleyGabriel/demo-webdriverio-mocha](https://github.com/WarleyGabriel/demo-webdriverio-mocha) {#warleygabrieldemo-webdriverio-mocha}

Mocha で E2E テストを実行するためのボイラープレートプロジェクトです。

- フレームワーク:
    - WebdriverIO (v7)
    - Mocha
- 機能:
    -   TypeScript
    -   [Expect-webdriverio](https://github.com/webdriverio/expect-webdriverio)
    -   [ビジュアルリグレッションテスト](https://github.com/wswebcreation/wdio-image-comparison-service)
    -   ページオブジェクトパターン
    -   [Commit lint](https://github.com/conventional-changelog/commitlint) と [Commitizen](https://github.com/commitizen/cz-cli#making-your-repo-commitizen-friendly)
    -   ESlint
    -   Prettier
    -   Husky
    -   Github Actions の例
    -   Allure レポート（失敗時のスクリーンショット）

## [17thSep/WebdriverIO_Master](https://github.com/17thSep/WebdriverIO_Master) {#17thsepwebdriverio_master}

以下を対象に **WebdriverIO v7** テストを実行するためのボイラープレートプロジェクトです:

[Cucumber フレームワークでの TypeScript を使用した WDIO 7 スクリプト](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Cucumber)
[Mocha フレームワークでの TypeScript を使用した WDIO 7 スクリプト](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Mocha)
[Docker で WDIO 7 スクリプトを実行](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Docker)
[ネットワークログ](https://github.com/17thSep/MonitorNetworkLogs/)

以下のためのボイラープレートプロジェクト:

- ネットワークログの取得
- すべての GET/POST 呼び出し、または特定の REST API の取得
- リクエストパラメータのアサート
- レスポンスパラメータのアサート
- すべてのレスポンスを別ファイルに保存

## [Arjun-Ar91/Wdio7-appium-cucumber](https://github.com/Arjun-Ar91/Wdio7-appium-cucumber.git) {#arjun-ar91wdio7-appium-cucumber}

cucumber v7 と wdio v7 を使用し、ページオブジェクトパターンでネイティブおよびモバイルブラウザの appium テストを実行するためのボイラープレートプロジェクトです。

- フレームワーク
    - WebdriverIO v7
    - Cucumber v7
    - Appium

- 機能
    - ネイティブ Android および iOS アプリ
    - Android Chrome ブラウザ
    - iOS Safari ブラウザ
    - ページオブジェクトモデル
    - cucumber のサンプルテストシナリオを含む
    - multiple cucumber html レポートと統合

## [praveendvd/webdriverIODockerBoilerplate/](https://github.com/praveendvd/webdriverIODockerBoilerplate) {#praveendvdwebdriveriodockerboilerplate}

これは、最新の WebdriverIO と Cucumber フレームワークを使用して、Web アプリケーションの webdriverio テストを実行する方法を示すためのテンプレートプロジェクトです。このプロジェクトは、Docker で WebdriverIO テストを実行する方法を理解するために使用できるベースラインイメージとして機能することを目的としています。

このプロジェクトには以下が含まれます:

- DockerFile
- cucumber プロジェクト

詳細はこちら: [Medium ブログ](https://praveendavidmathew.medium.com/running-webdriverio-in-wsl2-windows-91d3a0dc7746)

## [praveendvd/WebdriverIO_electronAppAutomation_boilerplate/](https://github.com/praveendvd/WebdriverIO_electronAppAutomation_boilerplate) {#praveendvdwebdriverio_electronappautomation_boilerplate}

これは、WebdriverIO を使用して electronJS テストを実行する方法を示すためのテンプレートプロジェクトです。このプロジェクトは、WebdriverIO の electronJS テストを実行する方法を理解するために使用できるベースラインイメージとして機能することを目的としています。

このプロジェクトには以下が含まれます:

- サンプル electronjs アプリ
- サンプル cucumber テストスクリプト

詳細はこちら: [Medium ブログ](https://praveendavidmathew.medium.com/first-step-into-automation-of-electronjs-applications-ef89b7423ddd)

## [praveendvd/webdriverIO_winappdriver_boilerplate/](https://github.com/praveendvd/webdriverIO_winappdriver_boilerplate) {#praveendvdwebdriverio_winappdriver_boilerplate}

これは、winappdriver と WebdriverIO を使用して Windows アプリケーションを自動化する方法を示すためのテンプレートプロジェクトです。このプロジェクトは、windappdriver と WebdriverIO のテストを実行する方法を理解するために使用できるベースラインイメージとして機能することを目的としています。

詳細はこちら: [Medium ブログ](https://praveendavidmathew.medium.com/winappdriver-first-step-into-windows-app-test-automation-using-webdriverio-and-winappdriver-46320d89570b)

## [praveendvd/appium-chromedriver-multiremote-wdio-boilerplate/](https://github.com/praveendvd/appium-chromedriver-multiremote-wdio-boilerplate) {#praveendvdappium-chromedriver-multiremote-wdio-boilerplate}


これは、最新の WebdriverIO と Jasmine フレームワークを使用して、webdriverio のマルチリモート機能を実行する方法を示すためのテンプレートプロジェクトです。このプロジェクトは、Docker で WebdriverIO テストを実行する方法を理解するために使用できるベースラインイメージとして機能することを目的としています。

このプロジェクトでは以下を使用しています:
     - chromedriver
     - jasmine
     - appium

## [webdriverio-roku-appium-boilerplate](https://github.com/AntonKostenko/webdriverIO-roku-appium) {#webdriverio-roku-appium-boilerplate}

mocha とページオブジェクトパターンを使用して、実際の Roku デバイスで appium テストを実行するためのテンプレートプロジェクトです。

- フレームワーク
    - WebdriverIO Async v7
    - Appium 3.0
    - Mocha v7
    - Allure レポート

- 機能
    - ページオブジェクトモデル
    - Typescript
    - 失敗時のスクリーンショット
    - サンプル Roku チャンネルを使用したテスト例

## [krishnapollu/wdio-cucumber-poc](https://github.com/krishnapollu/wdio-cucumber-poc) {#krishnapolluwdio-cucumber-poc}

E2E マルチリモート Cucumber テストおよびデータ駆動型 Mocha テストのための PoC プロジェクト

- フレームワーク:
    - Cucumber (v8)
    - WebdriverIO (v8)
    - Mocha (v8)

- 機能:
    - Cucumber ベースの E2E テスト
    - Mocha ベースのデータ駆動型テスト
    - Web のみのテスト - ローカルおよびクラウドプラットフォーム
    - モバイルのみのテスト - ローカルおよびリモートクラウドエミュレーター（またはデバイス）
    - Web + モバイルテスト - マルチリモート - ローカルおよびクラウドプラットフォーム
    - Allure を含む複数のレポートを統合
    - テストデータ（JSON / XLSX）をグローバルに処理し、テスト実行後に（その場で作成された）データをファイルに書き込み
    - テストを実行して allure レポートをアップロードする Github ワークフロー

## [Rondleysg/wdio-multiremote-appium-chromedriver-boilerplate](https://github.com/Rondleysg/wdio-multiremote-appium-chromedriver-boilerplate) {#rondleysgwdio-multiremote-appium-chromedriver-boilerplate}

これは、最新の WebdriverIO で appium と chromedriver サービスを使用して webdriverio マルチリモートを実行する方法を示すためのボイラープレートプロジェクトです。

- フレームワーク
  - WebdriverIO (v9)
  - Appium (v2)
  - Mocha

- 機能
  - [ページオブジェクト](pageobjects)モデル
  - Typescript
  - Web + モバイルテスト - マルチリモート
  - ネイティブ Android および iOS アプリ
  - Appium
  - Chromedriver
  - ESLint
  - http://the-internet.herokuapp.com および [WebdriverIO ネイティブデモアプリ](https://github.com/webdriverio/native-demo-app) でのログインのテスト例