---
id: debug-selenium-tests
title: Selenium テストのデバッグ
description: "JavaScript または Python（pytest）の Selenium WebDriver テストを、各コマンドのページ、スクリーンショット、ネットワークリクエスト、コンソール出力を再生してデバッグします。ローカルマシンでも CI でも利用できます。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Selenium テストが失敗すると、`NoSuchElementException` や待機のタイムアウトといったスタックトレースは得られますが、その時点でページがどのように表示されていたか、どのリクエストが失敗したか、ブラウザのコンソールに何が出力されていたかはわかりません。[WebdriverIO DevTools](/docs/devtools) は、Selenium テストのすべての WebDriver コマンドについてこれらの情報をすべて記録します。対応しているのは JavaScript（Mocha、Jest、Cucumber、またはプレーンなスクリプト）と Python（pytest またはプレーンなスクリプト）です。**ライブモード**を使うと、失敗したテストを観察し、各ステップを検査して、ローカルマシンで再実行できます。**トレースモード**を使うと、CI でのすべての失敗について再生可能なファイルを保存できます。テストを書き直したり、WebdriverIO に移行したりする必要はありません。

## Python と pytest で失敗した Selenium テストをデバッグする {#debug-a-failing-selenium-test-in-python-with-pytest}

Python ユーザーは、npm パッケージ `@wdio/selenium-devtools` ではなく、PyPI から `selenium-devtools-py` をインストールします。一連の流れは 3 つのコマンドだけで完結し、テストファイルはそのままで構いません：

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
pytest --devtools tests/test_login.py
```

`--devtools` を指定すると、テストの実行中にダッシュボードが開きます。CI では代わりに `--devtools-trace-granularity test --devtools-trace-policy retain-on-failure` を追加すると、失敗した各テストの再生可能なトレースを保存できます。各ステップの詳細については、以下のタブで **Python** を選択してください。

## DevTools をセットアップする {#set-up-devtools}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

アダプターをインストールします：

```sh
npm install @wdio/selenium-devtools --save-dev
```

テストファイルの先頭でインポートします。Mocha、Jest、Cucumber では、この 1 行だけでセットアップは完了です。アダプターがランナーとそのテストを自動的に検出します。

```js title="test/login.test.js"
import '@wdio/selenium-devtools'
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'

describe('login', function () {
    let driver

    before(async function () {
        driver = await new Builder().forBrowser('chrome').build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('logs in with valid credentials', async function () {
        await driver.get('https://the-internet.herokuapp.com/login')
        await driver.findElement(By.id('username')).sendKeys('tomsmith')
        await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
        await driver.findElement(By.css('button[type="submit"]')).click()
        const flash = await driver.wait(until.elementLocated(By.id('flash')), 10000)
        assert.match(await flash.getText(), /You logged into a secure area/)
    })
})
```

アダプターには Node.js 22.23.4 以上、24.22.1 以上、または 26.15.1 以上と、`selenium-webdriver` 4.8 以降が必要です。Jest、Cucumber、プレーンなスクリプトのセットアップについては、[Selenium DevTools](/docs/devtools/selenium#setup) のページを参照してください。

</TabItem>
<TabItem value="python" label="Python">

アダプターをインストールし、続いてダッシュボードのバックエンドを一度だけインストールします：

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
```

pytest では、テストファイルに何も追加する必要はありません。以下は通常の Selenium テストです：

```python title="tests/test_login.py"
import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


@pytest.fixture
def driver():
    driver = webdriver.Chrome()
    yield driver
    driver.quit()


def test_login(driver):
    driver.get("https://the-internet.herokuapp.com/login")
    driver.find_element(By.ID, "username").send_keys("tomsmith")
    driver.find_element(By.ID, "password").send_keys("SuperSecretPassword!")
    driver.find_element(By.CSS_SELECTOR, 'button[type="submit"]').click()
    flash = WebDriverWait(driver, 10).until(EC.visibility_of_element_located((By.ID, "flash")))
    assert "You logged into a secure area" in flash.text
```

アダプターには Python 3.10 以上、`selenium>=4.44`、そして `PATH` 上に Node.js 22.23.4 以上、24.22.1 以上、または 26.15.1 以上が必要です。ダッシュボードのバックエンドが Node アプリケーションであるためです。プレーンなスクリプトのセットアップについては、[Selenium DevTools](/docs/devtools/selenium#setup) のページを参照してください。

</TabItem>
</Tabs>

## ローカルマシンで失敗したテストをデバッグする {#debug-a-failing-test-on-your-machine}

失敗するテストを実行します：

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx mocha --timeout 60000 test/login.test.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools tests/test_login.py
```

</TabItem>
</Tabs>

DevTools ダッシュボードが新しいブラウザウィンドウで開き、テストの実行に合わせて内容が表示されていきます。実行が終了したら：

1. サイドバーで失敗したテストを選択します。**Actions** リストには、その WebDriver コマンドが実行された順に表示され、失敗したコマンドにはマークが付いています。
2. コマンドを選択します。ブラウザペインには、そのコマンドの実行直後のページが表示されるため、待機していた要素が存在していたのか、非表示だったのか、他の要素に覆われていたのかを確認できます。
3. 下部のタブを使って原因を特定します：

| 知りたいこと | 確認する場所 |
| --- | --- |
| エラーと、それを発生させた行 | **Errors**、次に **Source** でテストコードを確認 |
| 選択したコマンドが何を引数に呼び出され、何を返したか | **Log** |
| API 呼び出しが失敗したか、予期しない値を返したか | **Network**、次にリクエストを選択してヘッダー、ステータス、タイミングを確認 |
| アプリがエラーをログ出力したか、例外をスローしたか | **Console** |

4. テストまたはアプリを修正し、テストの行にある ▶ をクリックして、そのテストだけを再実行します。再実行は新しいプロセスで開始されるため、編集後のコードが実行され、結果は同じウィンドウに表示されます。

アサーション（JavaScript では `node:assert`、pytest ではプレーンな `assert`）は、期待値と実際の値を持つ独立した行として表示されます。そのため、誤った値は、それを読み取ったコマンドと並んでリストに表示されます。

## ローカルでは成功するが CI では失敗するテストをデバッグする {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI にはダッシュボードを開く画面がないため、代わりにトレースを記録し、失敗したテストのものだけを保存します。

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

テストファイルがインポートするモジュールでアダプターを一度だけ設定し、CI でのみトレースモードに切り替えます：

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure'
    })
}
```

各テストファイルでは、`@wdio/selenium-devtools` の代わりにこのモジュールをインポートします：

```js title="test/login.test.js"
import './devtools.js'
import { Builder, By, until } from 'selenium-webdriver'
// ... the rest of the test as above
```

このモジュールは、いくつのテストファイルからインポートされても一度だけ実行され、最初のドライバーが構築される前に実行されます。アダプターがオプションを読み込むのはこのタイミングです。

</TabItem>
<TabItem value="python" label="Python">

CI のコマンドラインでトレースオプションを渡します。粒度またはポリシーを指定するだけで、トレースモードが自動的に有効になります：

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

</TabItem>
</Tabs>

トレースはテストファイルと同じ階層の `test-results/` フォルダーに書き出されます。成功したテストは何も書き出さないため、すべて成功した実行ではアップロードするものが残りません。これらのフォルダーをビルドアーティファクトとしてアップロードします。GitHub Actions の場合：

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

トレースを開くには、アーティファクトをダウンロードして展開し、次を実行します：

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace test-results/
```

</TabItem>
</Tabs>

[トレースプレーヤー](/docs/devtools/trace-player)には、すべてのテストが結果とともに一覧表示され、失敗したテストが先頭に表示されます。ダッシュボードと同じタブに加えて、DOM タイムトラベル、**A11y** タブと要素オーバーレイ（テストが操作した任意の要素について、動作するロケーターをコピーできます）、そして実行の様子をスクラブ操作できるフィルムストリップを備えています。何もインストールせずにトレースを開くには、フォルダーを [trace.webdriver.io](https://trace.webdriver.io) にドロップしてください。ファイルはブラウザのタブ内で読み込まれ、どこにもアップロードされません。

トレースでは、パスワードフィールドと `Authorization`、`Cookie`、`Set-Cookie` ヘッダーがデフォルトでマスクされます。API トークンなどその他の値については、トレースを共有する前に[シークレット](/docs/devtools/dashboard#secret-redaction)を追加してください。JavaScript では `secrets` オプション、pytest では `--devtools-secret-env <NAME>` を使用します。

## 不安定なテストをデバッグする {#debug-a-flaky-test}

不安定な（flaky な）テストとは、ある実行では失敗し、次の実行では成功するテストです。2 つのログを並べて読むのではなく、2 つの実行を比較しましょう。

ローカルマシンでは、失敗したテストの行にカーソルを合わせ、▶ の横にある虫と再生のアイコンをクリックします。[Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) は失敗した実行を保持したままテストを再実行し、**Compare** タブを開いて、両方の実行をコンソールやネットワークも含めてコマンド単位で並べて表示します。両者が最初に異なるコマンドがハイライトされます。この機能は JavaScript でも Python でも同様に動作します。

CI では、失敗したテストをリトライし、リトライが必要になったすべてのテストのトレースを保存します：

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

前のセクションの `test/devtools.js` でポリシーを変更します：

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure-and-retries'
    })
}
```

次に、リトライを有効にして Mocha を実行します：

```sh
npx mocha --retries 1 --timeout 60000 test/
```

各試行はそれぞれ独自のフォルダーに書き出され、リトライには `-retry1` サフィックスが付くため、失敗した試行と成功した試行を並べて開くことができます。リトライを考慮した保存は Mocha で検証済みです。その他のポリシーは[保存](/docs/devtools/wdio/trace-mode#retention--tracepolicy)に記載されています。

</TabItem>
<TabItem value="python" label="Python">

Python アダプターは、記録しているのがテストの何回目の試行かを把握できないため、リトライを考慮したポリシーは `retain-on-failure` と同じように動作します。つまり、失敗した後にリトライで成功したテストは保存されません。CI で不安定なテストを捕捉するには、調査を行う実行ですべてのテストのトレースを保存してください：

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy on tests/
```

</TabItem>
</Tabs>

## 失敗をコーディングエージェントに引き渡す {#hand-a-failure-to-a-coding-agent}

すべてのトレースには `transcript.md` が含まれています。これは、テストのコマンドをそのセレクター、値、エラーとともにまとめた Markdown 形式のサマリーです。エージェントに失敗したテストのトレースを指定し、まず `transcript.md` を読むよう指示してください。または、プレーヤーの **Transcript** タブで **Copy** をクリックすると、トランスクリプトと失敗したエラーをチャットに貼り付けられます。

## トラブルシューティング {#troubleshooting}

**`Chrome binary not found. Open manually: <url>`**（JavaScript）。アダプターがダッシュボードウィンドウを開くための Chrome を見つけられませんでした。実行は継続されるので、表示された URL を任意のブラウザで開いてください。

**CI でダッシュボードウィンドウが開こうとする。** 上記のとおり、CI ではトレースモードを使用してください。ウィンドウを開かずにライブモードを維持するには、`DevTools.configure()` で `openUi: false` を設定する（JavaScript）か、`DEVTOOLS_OPEN=0` を設定します（Python）。

**Python の実行で何もキャプチャされない。** キャプチャはオプトインです。`--devtools` または `--devtools-trace` を渡すか、pytest の設定で `devtools = true` を設定してください。バックエンドはトレースモードでも必要なので、Node.js が `PATH` 上にあることを確認し、`selenium-devtools backend-path` を実行してバックエンドがインストールされているかを確認してください。

**1 つのテストに対して 2 つの行が表示される。** `DevTools.startTest()` と `DevTools.endTest()` はプレーンなスクリプト専用です。Mocha、Jest、Cucumber では、アダプターが各テストの開始と終了をすでに把握しているため、これらの呼び出しを削除してください。

## 次のステップ {#next-steps}

- [Selenium DevTools](/docs/devtools/selenium)：JavaScript と Python のすべてのオプション、および Jest、Cucumber、プレーンなスクリプトのセットアップ。
- [トレースモード](/docs/devtools/wdio/trace-mode)：トレースに含まれる内容と、粒度と保存の仕組み。
- [トレースプレーヤー](/docs/devtools/trace-player)：プレーヤーのタブ、キーボードショートカット、共有可能なリンク。
- [モバイルテスト](/docs/devtools/mobile)：Android と iOS での Appium テストのデバッグ。
- [Allure 連携](/docs/devtools/allure)：トレースを Allure レポートに添付する。