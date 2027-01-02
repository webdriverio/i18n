---
id: debug-appium-tests
title: Appium テストのデバッグ
description: "Appium のテスト実行をステップごとに記録し、画面を変更する各ステップの後にスクリーンショットとアプリの要素ツリーを保存して、失敗後に再生します。Android と iOS、ローカルマシンと CI の両方に対応しています。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Appium テストが失敗すると、`NoSuchElementError` やタイムアウトした待機などのエラーは得られますが、その時点で画面に何が表示されていたか、どの要素が存在していたかはわかりません。[WebdriverIO DevTools](/docs/devtools) は Appium のテスト実行をステップごとに記録します。すべてのコマンドをその引数と結果とともに記録し、画面を変更する可能性のあるコマンド(タップ、入力、スワイプ)の後には、スクリーンショットと、ネイティブアプリの場合はその時点のアプリの要素ツリーを記録します。実行後に記録を再生できるので、テストを再実行することなく失敗の原因を確認できます。WebdriverIO、Selenium (JavaScript)、Nightwatch、および Appium クライアントを使った Python で動作し、Android と iOS の両方で、ネイティブアプリ、ハイブリッドアプリ、モバイルブラウザに対応しています。ローカルマシンでも CI でも動作し、記録は保存可能なファイルとして残ります。

## 記録に含まれる内容 {#what-a-recording-contains}

| セッション | 各ステップに含まれる内容 |
| --- | --- |
| **ネイティブアプリ** | コマンド、そのスクリーンショット、およびアプリのページソースから読み取った要素ツリーとアクセシビリティツリー |
| **モバイルブラウザ** (Android の Chrome、iOS の Safari) | コマンド、そのスクリーンショット、ページの DOM、コンソール、ネットワークリクエスト |
| **ハイブリッドアプリ** | ネイティブのステップはアプリとして記録されます。WebdriverIO では、webview のステップはページとして記録されますが、ステップごとの要素データは含まれません。その他のアダプターでは webview のステップはネイティブとして記録されます |

ネイティブアプリには DOM やコンソールがなく、Appium はネットワークイベントを提供しません。ネイティブ Android アプリのリクエストを一覧表示するには、[ネイティブアプリのネットワーク](/docs/devtools/mobile#native-app-network)で説明されているとおりに appium-interceptor プラグインを追加してください。各アダプターが取得する内容の完全な一覧は [Mobile Testing](/docs/devtools/mobile) ページにあります。

## DevTools のセットアップ {#set-up-devtools}

以下のセットアップは **トレースモード** で記録します。テストごとに再生可能なトレースを 1 つ書き出し、失敗したテストのトレースのみを保持します(Nightwatch はセッションごとに 1 つ書き出し、すべて保持します)。ネイティブのステップに要素ツリーが記録されるのはトレースモードの場合です。Appium は普段どおりに起動してください。例では `127.0.0.1:4723` で待ち受けていることを前提としています。

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npm install @wdio/devtools-service --save-dev
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    hostname: '127.0.0.1',
    port: 4723,
    capabilities: [{
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:app': '/path/to/app.apk',
        'wdio:enforceWebDriverClassic': true
    }],
    services: [
        ['devtools', { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }]
    ]
}
```

Appium の BiDi サポートは DevTools が使用するすべてのコマンドを実装していないため、`'wdio:enforceWebDriverClassic': true` が必要です。すべてのオプションは [WebdriverIO DevTools](/docs/devtools/wdio) ページにあります。

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npm install @wdio/selenium-devtools --save-dev
```

テストファイルがドライバーを構築する前にインポートするモジュールでアダプターを設定します:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
    mode: 'trace',
    traceGranularity: 'test',
    tracePolicy: 'retain-on-failure'
})
```

```js title="test/app.test.js"
import './devtools.js'
import { Builder, By } from 'selenium-webdriver'

describe('app', function () {
    let driver

    before(async function () {
        driver = await new Builder()
            .usingServer('http://127.0.0.1:4723')
            .withCapabilities({
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            })
            .build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('opens the login screen', async function () {
        await driver.findElement(By.xpath('//*[@content-desc="Login"]')).click()
    })
})
```

Mocha、Jest、Cucumber は追加のセットアップなしで動作します。すべてのオプションは [Selenium DevTools](/docs/devtools/selenium) ページにあります。

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
    selenium: {
        start_process: false,
        use_appium: true,
        host: '127.0.0.1',
        port: 4723,
        default_path_prefix: ''
    },
    test_settings: {
        default: {
            desiredCapabilities: {
                browserName: null,
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            },
            globals: nightwatchDevtools({ mode: 'trace', bidi: false })
        }
    }
}
```

ネイティブアプリでは `browserName: null` を設定してください。設定しないと Nightwatch が Firefox を補完します。この設定ではセッションごとに 1 つのトレースが書き出されます。テストごとのトレースと保持については [Debug Nightwatch Tests](/docs/devtools/debug-nightwatch-tests) で説明しています。すべてのオプションは [Nightwatch DevTools](/docs/devtools/nightwatch) ページにあります。

</TabItem>
<TabItem value="python" label="Python">

```sh
pip install selenium-devtools-py Appium-Python-Client
selenium-devtools install-backend
```

pytest では、テストファイルに何も追加する必要はありません。通常の Appium テストは次のとおりです:

```python title="tests/test_app.py"
import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy


@pytest.fixture
def driver():
    options = UiAutomator2Options()
    options.app = "/path/to/app.apk"
    driver = webdriver.Remote("http://127.0.0.1:4723", options=options)
    yield driver
    driver.quit()


def test_open_login(driver):
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Login").click()
```

トレースのオプションは次のセクションでコマンドラインに指定します。このアダプターには Python 3.10 以上と、トレースライター用に `PATH` 上の Node.js が必要です。すべてのオプションは [Selenium DevTools](/docs/devtools/selenium) ページにあります。

</TabItem>
</Tabs>

iOS の場合は、`'appium:automationName': 'XCUITest'` と、アプリの `.app` またはバンドル ID を使用してください。デバイスのセットアップ、ドライバーのバージョン、Appium 3 または 4 については [前提条件](/docs/devtools/mobile#prerequisites) で説明しています。

## 失敗した Appium テストをステップごとに再生する {#replay-a-failed-appium-test-step-by-step}

失敗するテストを実行します:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx wdio run wdio.conf.ts --spec test/specs/app.e2e.ts
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx mocha --timeout 120000 test/app.test.js
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx nightwatch tests/app.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/test_app.py
```

</TabItem>
</Tabs>

失敗した各テストのトレースは `test-results/` フォルダーに書き出されます。WebdriverIO では設定ファイルの隣(`outputDir` を設定している場合はその中)、その他のアダプターではテストファイルの隣に作成されます。上記の例では、プロジェクトのルートからトレースプレイヤーで開きます:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx show-trace test/test-results/
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx show-trace tests/test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace tests/test-results/
```

</TabItem>
</Tabs>

プレイヤーは、記録を実行時のデバイスのフレームで表示します:

![A test of Android's Clock app in the trace player: the test's Appium commands on the left, the phone's screen in the middle, and the test code beside it](/img/devtools/mobile-tests.gif)

次に:

1. 失敗したテストを選択します。その下に Appium コマンドが実行順に一覧表示され、失敗したコマンドにはマークが付いています。
2. コマンドを順に進めるか、画面下のタイムラインをドラッグします。画面には、選択したコマンドの後に撮影されたスクリーンショットが表示されます。読み取り、待機、要素の検索は独自のキャプチャを取得せず、画面を変更する可能性のある直前のコマンドのキャプチャを表示します。そのため、タイムアウトした待機では、待機を諦めた時点ではなく、待機を開始した時点のアプリの状態が表示されます。
3. 右端のパネルを使って原因を特定します:

| 知りたいこと | 確認する場所 |
| --- | --- |
| エラーと、それを発生させた行 | **Errors**、次に **Source** でテストコードを確認 |
| 探していた要素が画面上にあったか、どの ID やラベルで存在していたか | **A11y**(選択したコマンド時点のアプリの要素ツリー) |
| コマンドがどの引数で呼び出され、何を返したか | **Log** |
| アプリがどのリクエストを送信したか(モバイルブラウザ、または appium-interceptor を使用したネイティブ Android アプリ) | **Network** |

スクリーンショットに要素が表示されているのにセレクターが「element not found」で失敗する場合、通常は要素の ID、ラベル、またはテキストがセレクターと異なっています。**A11y** タブでアプリが実際に公開している内容を確認できます。そこでのロケーターは、`android=new UiSelector()…` や `-ios predicate string:…` のような Appium の形式で表示されます。

何もインストールせずにトレースを開くには、フォルダーを [trace.webdriver.io](https://trace.webdriver.io) にドロップしてください。ファイルはブラウザのタブ内で読み込まれ、どこにもアップロードされません。

## CI でのみ失敗するテストを再生する {#replay-a-test-that-fails-only-in-ci}

同じ設定は、ウィンドウを開けない CI でも動作します。`test-results/` フォルダーをビルドアーティファクトとしてアップロードし、上記と同じ方法で開きます。`retain-on-failure` の場合、成功した実行ではアップロードするものは何も残りません。GitHub Actions では次のようになります:

```yaml title=".github/workflows/test.yml"
      - name: Upload DevTools traces
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v4
        with:
          name: devtools-traces
          path: |
            **/test-results/
            !**/node_modules/**
          if-no-files-found: ignore
```

トレースを共有する前に、パスワード、API トークン、その他の値に対して [secrets](/docs/devtools/dashboard#secret-redaction) を追加してください。

## 不安定な Appium テストをデバッグする {#debug-a-flaky-appium-test}

不安定なテストは、ある実行では失敗し、次の実行では成功します。多くの場合、要素がまだ画面上になかった、アニメーションがまだ実行中だった、キーボードが対象を覆っていた、といったことが原因です。失敗した試行を成功した試行と並べて保持し、ステップを比較してください。

Mocha 上の WebdriverIO または Selenium では、失敗したテストを 1 回リトライし、リトライが必要だったすべてのテストを保持するようにポリシーを変更します:

```ts
{ mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
```

各試行はそれぞれ独自のフォルダーに書き出され、リトライには `-retry1` サフィックスが付きます。両方を開き、スクリーンショットまたは要素ツリーが異なる最初のステップを見つけてください。Python と Nightwatch のアダプターは記録している試行がどれかを認識しないため、不安定さを調査する実行ではすべてのトレースを保持してください。pytest では `--devtools-trace-policy on` を使用します。上記の Nightwatch の設定はすでにすべてのトレースを保持しています。

## 実行をライブで監視する {#watch-a-run-live}

`mode: 'trace'` を省略すると(pytest では `--devtools-trace-*` オプションを省略し、代わりに `--devtools` を渡すと)、テストの実行中に DevTools ダッシュボードが開きます。各コマンドとそのスクリーンショットがリアルタイムで表示されます。ステップごとの要素ツリーはトレースモードでのみ記録されます。

## 失敗をコーディングエージェントに渡す {#hand-a-failure-to-a-coding-agent}

すべてのトレースには `transcript.md` が含まれています。これは、テストのコマンドをそのセレクター、値、エラーとともにまとめた Markdown の要約です。エージェントに失敗したテストのトレースを指定して最初に `transcript.md` を読むよう依頼するか、プレイヤーの **Transcript** タブで **Copy** をクリックしてください。そのセットアップの残りについては [AI Agents](/docs/ai-agents) で説明しています。

## 次のステップ {#next-steps}

- [Mobile Testing](/docs/devtools/mobile): Android と iOS で各アダプターが取得する内容、ネイティブアプリのネットワーク、実行可能なモバイルの例。
- [Trace Mode](/docs/devtools/wdio/trace-mode): 粒度や保持を含む、すべてのトレースオプション。
- [Trace Player](/docs/devtools/trace-player): プレイヤーのタブ、キーボードショートカット、共有可能なリンク。