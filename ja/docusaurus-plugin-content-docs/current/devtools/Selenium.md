---
id: selenium
title: Selenium DevTools
description: "JavaScript または Python の Selenium WebDriver テストに、任意のテストランナーで DevTools デバッグ UI を追加し、トレースモードを有効にします。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

[WebdriverIO DevTools](https://github.com/webdriverio/devtools) 用の Selenium WebDriver アダプターです。**JavaScript** または **Python** の Selenium テストを、任意のテストランナーでデバッグできます。ライブダッシュボードに加え、各ステップのスクリーンショット、ページ、ネットワークリクエスト、コンソールを含む再生可能なトレースファイルを利用できます。

JavaScript では **Mocha**、**Jest**、**Cucumber**、またはプレーンなスクリプトで動作します。プラグインはランナーを自動検出し、それに応じてテストの境界を設定します。Python では **pytest** またはプレーンなスクリプトで動作し、pytest の場合はテストファイルを一切変更する必要がありません。

ローカルマシン上、あるいは CI 上でのみテストが失敗する原因を調べるには、[Selenium テストのデバッグ](/docs/devtools/debug-selenium-tests)を参照してください。このページは、すべてのセットアップとオプションのリファレンスです。

下のタブで言語を選択してください。選択はページ全体に反映されます。

## インストール {#installation}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```bash
npm install @wdio/selenium-devtools
```

Node.js 22.23.4+、24.22.1+ または 26.15.1+ と、`selenium-webdriver` 4.8 以降が必要です。スクリーンキャストの `.webm` をエンコードするには、`PATH` 上に `ffmpeg` が必要です。

</TabItem>
<TabItem value="python" label="Python">

```bash
pip install selenium-devtools-py
```

**Python 3.10+ と `selenium>=4.44` が必要です。** どちらもパッケージのメタデータで宣言されているため、実行時に Network タブが空になって初めて気付くのではなく、pip がこれを強制します。ネットワークキャプチャは、selenium が 4.44 で再生成した公開 BiDi イベント API を通じて購読します。それが置き換えたプライベート接続は同じリリースで削除されており、4.44 が Python の最低バージョンを決めています。

次に、バックエンドを一度だけインストールします：

```bash
selenium-devtools install-backend
```

これは pip では行えません。wheel にはインストールフックがなく、バックエンドは Node パッケージだからです。この手順を省略しても実行は可能で、初回使用時に `npx` で `@wdio/devtools-backend` を取得する方法にフォールバックします。ただし、このフォールバックは実行のたびにレジストリとの往復が発生し、プロキシがパッケージを拒否した場合はセッションの途中で失敗します。`selenium-devtools backend-path` はバックエンドがインストールされているかどうかを示し、`install-backend --force` は壊れたバックエンドを再インストールし、`uninstall-backend` はそれを削除します。インストール先は `$XDG_CACHE_HOME`（デフォルトは `~/.cache`）の下です。

`PATH` 上にあるお使いの Chrome と一致しない `chromedriver` は、すべての Selenium の実行を壊します。`PATH` 上に何もない場合は、Selenium Manager が一致するものを解決します。

</TabItem>
</Tabs>

## セットアップ {#setup}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

最小構成は、テストファイル内の 1 行のインポート `import '@wdio/selenium-devtools'` だけです。Mocha、Jest、Cucumber ではそれ以外に何も必要ありません。`DevTools.configure(...)` は任意で、デフォルト値を変更するだけです。

以下の各ブロックは、`DevTools.configure(...)` の呼び出しを含む**完全なコピー＆ペースト可能なサンプル**です。使用するランナーを選び、スニペットをプロジェクトに配置して実行してください。

### Mocha {#mocha}

```js
// tests/example.test.js
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('smoke test', function () {
  let driver

  before(async function () {
    driver = await new Builder().forBrowser('chrome').build()
  })

  after(async function () {
    if (driver) {
      await driver.quit()
    }
  })

  it('loads the login page and reads the heading', async function () {
    await driver.get('https://the-internet.herokuapp.com/login')
    const heading = await driver.wait(until.elementLocated(By.css('h2')), 10000)
    assert.equal(await heading.getText(), 'Login Page')
  })
})
```

実行します：

```bash
mocha --timeout 60000 tests/example.test.js
```

> 代替方法：ファイルごとのインポートを省略し、`mocha --require @wdio/selenium-devtools` を使って実行全体で一度だけプラグインを読み込むこともできます。デフォルト以外のオプションを使いたい場合は、どこかで一度 `DevTools.configure(...)` を呼び出す必要があります。

### Jest {#jest}

```js
// test/example.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('login flow', () => {
  let driver

  beforeEach(async () => {
    driver = await new Builder().forBrowser('chrome').build()
  }, 60000)

  afterEach(async () => {
    if (driver) {
      await driver.quit()
    }
  })

  test('logs in with valid credentials', async () => {
    await driver.get('https://the-internet.herokuapp.com/login')
    await driver.findElement(By.id('username')).sendKeys('tomsmith')
    await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
    await driver.findElement(By.css('button[type="submit"]')).click()

    await driver.wait(until.urlContains('/secure'), 10000)
    const flash = await driver.findElement(By.id('flash'))
    expect(await flash.getText()).toMatch(/You logged into a secure area/i)
  }, 60000)
})
```

`jest.config.json`：

```json
{
  "testEnvironment": "node",
  "testMatch": ["<rootDir>/test/example.js"],
  "testTimeout": 60000,
  "transform": {}
}
```

実行します（ESM には experimental フラグが必要です）：

```bash
NODE_OPTIONS=--experimental-vm-modules jest --config jest.config.json
```

### Cucumber {#cucumber}

Cucumber はファイルを分割する構成のため、3 つの小さなファイルを使います。プラグインを読み込むもの、World/フック用のもの、ステップ定義用のものです。

`features/support/setup.js` - プラグインを読み込み、一度だけ設定します：

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})
```

`features/support/world.js` - ドライバーのライフサイクル：

```js
import {
  setWorldConstructor,
  World,
  Before,
  After,
  setDefaultTimeout
} from '@cucumber/cucumber'
import { Builder } from 'selenium-webdriver'

setDefaultTimeout(60000)

class CustomWorld extends World {
  constructor (options) {
    super(options)
    this.driver = null
  }
}

setWorldConstructor(CustomWorld)

Before(async function () {
  this.driver = await new Builder().forBrowser('chrome').build()
})

After(async function () {
  if (this.driver) {
    await this.driver.quit()
    this.driver = null
  }
})
```

`cucumber.json` - ステップが実行される前にプラグインが Selenium にパッチを当てられるよう、セットアップファイルを**最初に**指定します：

```json
{
  "default": {
    "import": [
      "features/support/setup.js",
      "features/support/world.js",
      "features/support/steps.js"
    ],
    "paths": ["features/*.feature"],
    "format": ["progress"]
  }
}
```

実行します：

```bash
cucumber-js --config cucumber.json
```

### プレーンな Node スクリプト（テストランナーなし） {#plain-node-script-no-test-runner}

`node tests/google.test.js` を直接実行する場合、プラグインが自動でフックできるランナーはありません。デフォルトでは、スクリプト全体を表す単一の「Selenium Session」テストがダッシュボードに表示されます。スクリプトが終了すると、そのテストは passed として閉じられ（またはすでに持っていた状態を維持し）、そのスイートが確定されるため、ダッシュボードには実行が終了したと表示されます。ドライバーを終了して別のドライバーを作成するスクリプトでも、それは同じ 1 つのテストです。名前付きのテスト境界を得るには、処理の前後で `DevTools.startTest` / `endTest` を呼び出します。`startTest` で開始したテストは、スクリプト終了時ではなく、自分で呼び出した `endTest` によって閉じられます：

```js
// tests/google.test.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until, Key } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 },
  headless: false
})

async function run () {
  DevTools.startTest('search Google for Selenium')   // 任意 - テスト行に名前を付ける

  const driver = await new Builder().forBrowser('chrome').build()
  try {
    await driver.get('https://www.google.com')
    const searchBox = await driver.findElement(By.name('q'))
    await searchBox.sendKeys('Selenium WebDriver JavaScript', Key.ENTER)
    await driver.wait(until.titleContains('Selenium'), 10000)
    DevTools.endTest('passed')
  } catch (err) {
    DevTools.endTest('failed')
    throw err
  } finally {
    await driver.quit()
  }
}

run()
```

```bash
node tests/google.test.js
```

> `startTest` / `endTest` はプレーンな Node スクリプトでのみ使用してください。Mocha / Jest / Cucumber では、プラグインが各テストの開始と終了をすでに把握しているため、これらを手動で呼び出すと行が重複します。

</TabItem>
<TabItem value="python" label="Python">

### pytest {#pytest}

テストファイルには何も追加しません。プラグインは自動的に検出され、フラグでその実行に対して有効化されます：

```bash
pytest --devtools tests/              # ライブダッシュボード
pytest --devtools-trace tests/        # 代わりにトレースアーカイブを書き出す（--devtools を含意）
```

あるいは、誰もフラグを覚えておく必要がないよう、設定をコミットします：

```toml title="pyproject.toml"
[tool.pytest.ini_options]
devtools = true
# devtools_trace = true                          # ダッシュボードの代わりにトレースアーカイブ
# devtools_trace_granularity = "test"            # ... テストごとに 1 つのアーカイブ
# devtools_trace_policy = "retain-on-failure"    # ... 失敗したものだけを保持
```

`[pytest]` セクションを持つ `pytest.ini` でも同じキーを使用できます。2 つのトレース設定については、[アーカイブの数と保持するもの](#how-many-archives-and-which-ones-to-keep)で説明しています。

キャプチャは常にオプトインです。パッケージをインストールしただけで既存のスイートの動作が変わってはなりません。違うのは、有効化を*どのように*指定するかだけです：

| オプトインの方法 | スコープ |
|---|---|
| `--devtools` / `--devtools-trace` | この実行 |
| `[tool.pytest.ini_options]` 内の `devtools` / `devtools_trace` | このプロジェクト |
| `DEVTOOLS_ENABLE=1`（または、すでに起動しているダッシュボードにも接続する `DEVTOOLS_PORT=<n>`） | このシェル - CI 向け |

優先順位が高いものが勝ちます：CLI、次に ini、次に環境変数です。`pytest -o devtools=false` で、プロジェクトのデフォルトを 1 回の実行だけ無効にできます。そのため `--no-devtools` は存在しません。`DEVTOOLS_TRACE=1` はトレースモードを選択しますが、それだけではキャプチャを**有効にしません**。そのため、自分のスクリプト用にこれを export しても、意図しない pytest の実行がキャプチャされることはありません。

ライブモードでは、ダッシュボードは専用のブラウザーウィンドウで開き、何が起きたかを調査できるよう**実行後も開いたまま**になります。終了するにはウィンドウを閉じる（または `Ctrl-C`）してください。オプトインしていても、2 種類の実行はキャプチャされません。何も実行されない `--collect-only` と、テストが 1 つも収集されなかった実行です（そうしないと、パスの打ち間違いで空のダッシュボードにターミナルが止められてしまいます）。

### プレーンな Python スクリプト（テストランナーなし） {#plain-python-script-no-test-runner}

既存の Selenium コードの前後に 2 行を追加します：

```python title="login.py"
import selenium_devtools as devtools
from selenium import webdriver

devtools.enable()                     # ダッシュボードを開き、すべてのコマンドをキャプチャ
# devtools.enable(trace=True)         # または：trace.zip を書き出し、ウィンドウは開かない

driver = webdriver.Chrome()
driver.get('https://the-internet.herokuapp.com/login')
driver.find_element('id', 'username').send_keys('tomsmith')
driver.quit()

devtools.wait_for_dashboard_close()   # 調査のため UI を開いたままにする（ウィンドウが開いていなければ何もしない）
devtools.disable()
```

バックエンドを起動できない、または到達できない場合、`enable()` は警告をログに出力して `None` を返します。キャプチャはスキップされますがテストは実行されます。ダッシュボードがないことでスイートが失敗することはありません。

### 並列実行（`pytest -n`） {#parallel-runs-pytest--n}

**pytest-xdist は追加設定なしで動作します。** 1 つの実行に報告するすべてのプロセスは run id について合意している必要があり、そうでないとバックエンドは各接続を新しい実行として扱い、前の実行がキャプチャした内容を消去してしまいます。xdist では合意が取れています。プラグインは**コントローラー**でも読み込まれ、そこでキャプチャを有効にすると、xdist がワーカーを生成する前に id が決定されます。ワーカーは子プロセスなので、それを継承します。

実際に別々の実行として扱われるのは、2 つの独立した `pytest` の呼び出し、または環境変数なしで起動されたワーカーです。そのようなプロセスを 1 つの実行にまとめるには、自分で `DEVTOOLS_RUN_ID` を export してください。

### 実行コントロール（Run、Rerun、Run-all） {#run-controls-run-rerun-run-all}

3 つとも pytest でもプレーンなスクリプトでも動作します。再実行は実行中のプロセスへのメッセージではありません。バックエンドは、アダプターが起動時に公開したコマンドから新しいプロセスを生成します。対応できないコントロールは、理由とともに無効化されます。

- pytest では、各コントロールは **nodeid**（`file.py`、`file.py::Class`、`file.py::Class::test`）で行を選択し、テストを実行したインタープリターを使用します。プレーンなスクリプトでは、3 つともスクリプトを再起動します。
- 実行を絞り込むオプションは、対象を絞った再実行では除外されます：`-k`、`-m`、`--deselect`、`--lf`/`--ff`/`--sw`、`-n`/`--dist`。残ったフィルターは指定したテストを何もない状態まで絞り込むことしかできず、pytest はそれを正常終了として報告してしまうためです。
- 再実行は pytest の **rootdir** で生成され、Run-all コマンド内の位置引数のパスは絶対パスに変換されます。*相対*パスを持つオプション（`-c`、`--junitxml`）は、再実行時には rootdir を基準に解決されます。
- 再実行は**ボタンを押したダッシュボード**に報告され、2 つ目のウィンドウは開きません。Run-all は、対象を絞った再実行の後でも元の呼び出しを保持します。

2 つの制限があります。接続した時点ですでに起動していたダッシュボードは、起動されたディレクトリを保持します。また `pytest -n` では、ダッシュボードの状態は最後に接続したワーカーのものになります。

### Preserve & Rerun {#preserve--rerun}

失敗した行には、Rerun の横に 2 つ目のボタンがあります。これは試行のスナップショットを取り、テストを再実行し、**Compare** タブで 2 つの差分（コマンド、コンソール、ネットワーク）を並べて表示します。スナップショットは再実行の開始前に取られます。新しい実行が接続した後の保存は拒否されます（HTTP 409）。通常の Rerun はすべてのベースラインを破棄するため、通常の再実行後は Compare タブが消えます。

</TabItem>
</Tabs>

## 設定オプション {#configuration-options}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| オプション | 型 | デフォルト | 説明 |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | DevTools バックエンドサーバーのポート。使用中の場合は自動的にインクリメントされます。 |
| `hostname` | `string` | `'localhost'` | バックエンドサーバーがバインドするホスト名。 |
| `openUi` | `boolean` | `true` | 新しい Chrome ウィンドウで DevTools UI を自動的に開きます。CI では `false` に設定してください。 |
| `captureScreenshots` | `boolean` | `true` | 成功した WebDriver コマンドごとにスクリーンショットをキャプチャします。 |
| `headless` | `boolean` | `false` | **テスト**ブラウザーをヘッドレスで実行します（`--headless=old` を注入）。DevTools UI ウィンドウには影響しません。 |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | セッションごとの `.webm` 動画録画。オプションは [WebdriverIO Screencast](/docs/devtools/wdio/screencast) ページと同じです。 |
| `rerunCommand` | `string` | 自動 | テストごとの再実行用コマンドテンプレート。`{{testName}}` が置換されます。省略した場合はランナーの argv から自動的に導出されます。 |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` は DevTools UI を開きます。`trace` は UI を開かず、代わりにポータブルなアーティファクトを書き出します。[`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) はアーティファクトマニフェストのみを書き出し、トレースは書き出しません。[Trace Mode](/docs/devtools/wdio/trace-mode) を参照してください。`openUi` より優先されます。 |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | トレースアーティファクトのレイアウト。`mode: 'trace'` の場合のみ適用されます。 |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | セッション / spec ファイル / テストごとに 1 つのトレース。`'test'` は各トレースを `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip` に書き出します。`mode: 'trace'` の場合のみ適用されます。[Trace Mode](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) を参照してください。 |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | どのトレースを保持するか。`traceGranularity: 'test'` と組み合わせて使います。`mode: 'trace'` の場合のみ適用されます。 |
| `filmstrip` | `boolean` | `true` | プレイヤーでフレーム単位のスクラブができるよう、密で連続的なスクリーンキャストをトレースに記録します。`mode: 'trace'` の場合のみ適用されます。ポーリングレコーダーは、コマンドまたはアクションごとのキャプチャがドライバーを保持している間はそのティックをスキップし（最新フレームが 3 インターバル分古くなった時点では関係なくポーリングするため、最大の間隔はおよそ 3 インターバルとスクリーンショット 1 枚分です。クリック、入力、キャプチャの最中には決してポーリングしません）、アクションごとのキャプチャのスクリーンショットをフレームとして保持するため、ポーリングがテストの前に滞留することはありません。 |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | ページで使用されたスタイルシートとフォントを保存し、プレイヤーがサイトからではなくアーカイブから再生できるようにします。`'none'` は何も保存しません。画像は常にサイトから再生されます。`mode: 'trace'` の場合のみ適用されます。[Trace Mode](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) を参照してください。 |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | トレースモード + `traceGranularity: 'test'`。テストごとのスクリーンショット。Allure ランナーアダプターが有効な場合、`allure-js-commons` を通じて Allure にインライン（`image/png`）で添付されます。 |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | トレースモード + `traceGranularity: 'test'`。テストごとのスクリーンキャスト動画。指定したポリシーに従って保持され、Allure ランナーアダプターが有効な場合、`allure-js-commons` を通じて Allure にインライン（`video/webm`）で添付されます。 |
| `emitArtifactsManifest` | `boolean` | 自動 | `devtools-artifacts-<sessionId>.json` マニフェスト（レポーターや CI が生成されたアーティファクトを発見するために利用する汎用インデックス）をトレースの隣に書き出します。デフォルトはオフで、`allure-js-commons` ランタイムが有効な場合に**自動で有効化**されます。トレースモードのみ。 |
| `captureAssertions` | `boolean` | `true` | `node:assert`、jest の `expect`、chai のアサーション（成功・失敗の両方）をトレースのアクション行としてキャプチャします。[アサーション](#assertions)を参照してください。無効にするには `false` を設定します。 |
| `recordOrder` | `boolean` | `false` | 各ページが `fetch`/XHR の応答、タイマー、アニメーションフレーム、入力イベントを受け取った順序と、その中で各コマンドがどこに位置したかを記録し（コマンドごとにページ呼び出しが 1 回追加されます）、保存されたテストとトレースファイルに保持します。これにより Replay network がその順序で再生します。[ページイベントの順序の記録](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)を参照してください。 |
| `maskInputs` | `boolean` | `true` | 再生されるページ内のパスワードフィールドの値を `••••` に置き換え、それらに入力された内容や、`Authorization`、`Proxy-Authorization`、`Cookie`、`Set-Cookie` ヘッダーの値を、コマンド行、ネットワーク、コンソール、トレースから、ライブモードとトレースモードの両方で秘匿化します。`false` で両方を無効にします（[パスワードのマスキング](/docs/devtools/dashboard#password-masking)と[シークレットの秘匿化](/docs/devtools/dashboard#secret-redaction)を参照） |
| `maskSelectors` | `string[]` | `[]` | 再生されるページで、これらの CSS セレクターに一致するすべての要素とその内部のテキストと値もマスクします。 |
| `secrets` | `Array<string \| { env: string }>` | `[]` | `maskInputs` が秘匿化する入力済みパスワードに加え、ダッシュボードとトレースが受け取るすべての内容（コマンド行、コンソール、ネットワーク、DOM、ソース）で `••••` に置き換えられる値。`{ env: 'NAME' }` は開始時にその変数から値を読み取ります。4 文字未満の値は警告とともに無視されます（[シークレットの秘匿化](/docs/devtools/dashboard#secret-redaction)を参照） |

```js
DevTools.configure({
  port: 3000,
  hostname: 'localhost',
  headless: false,
  openUi: true
})
```

> `port` と `hostname` はバックエンドの起動前（最初のドライバーが作成されたとき）にのみ有効なため、それより前に `DevTools.configure(...)` を呼び出してください。後から呼び出すと、警告とともにこれらは無視されます。再実行は、これらの値にかかわらず親のバックエンドを維持します。

> **CI では**、`headless: true`（テストブラウザーを非表示）と `openUi: false`（ダッシュボードウィンドウを開こうとしない - CI 環境にはディスプレイがありません）の両方を設定してください。バックエンドは設定されたポートで動作し続けるため、必要であれば後から UI を開くことができます。

### アサーション {#assertions}

成功・失敗したアサーションは Actions リストとトレースに行として表示され、失敗は Errors タブに届きます：

- **`node:assert`:** `assert.equal(actual, expected)` は、**expected** と **actual** を持つ `assert.equal` 行になります。
- **jest のグローバル `expect`:** 各マッチャー呼び出しは、`expect.toBe`、`expect.not.toBe`、`expect.resolves.toEqual` のように、呼び出しにちなんだ名前の行になります。失敗した行には、jest のメッセージとマッチャーが比較した値が含まれます。spec がインポートする `expect`（`import { expect } from '@jest/globals'`）は独立したものであり、キャプチャされません。
- **chai:** `expect(x).to.equal(y)` と `x.should.equal(y)` は `expect.equal` 行（否定の場合は `expect.not.equal`）になり、`assert.equal(a, b)` は `assert.equal` 行になります。spec が解決する chai のコピーがキャプチャされます。アダプターの読み込み後に登録された chai プラグインはキャプチャされません。

ページから読み取った値に対するアサーションは、読み取り元の要素を示すため、その行を選択するとその要素が囲まれて表示されます。`expect(await heading.getText()).toBe('Secure Area')` は、`heading` を見つけたロケーターを持ちます。jest と chai 自体のエラーや出力は変わりません。

</TabItem>
<TabItem value="python" label="Python">

オプションオブジェクトはありません。テストコードに devtools 固有のものを書く必要は一切ありません。pytest では pytest を設定するのと同じ方法でアダプターを設定し、スクリプトでは `enable()` にキーワード引数を渡し、フラグのないものはすべて環境変数で指定します。

| pytest フラグ | `[tool.pytest.ini_options]` | 効果 |
|---|---|---|
| `--devtools` | `devtools = true` | この実行をキャプチャし、ダッシュボードを開きます。 |
| `--devtools-trace` | `devtools_trace = true` | この実行をキャプチャし、ダッシュボードを開く代わりにトレースアーカイブを書き出します。`--devtools` を含意します。 |
| `--devtools-trace-resources <styles\|none>` | `devtools_trace_resources = none` | トレースモード：ページで使用されたスタイルシートとフォントを保存する（`styles`、デフォルト）か、何も保存しない（`none`）か。[スタイルシートとフォント](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)を参照してください。 |
| `--devtools-trace-granularity <session\|test>` | `devtools_trace_granularity = test` | 実行全体で 1 つのアーカイブ（`session`、デフォルト）か、テストごとに 1 つか。明示的な `devtools_trace` の値がそれより優先される場合を除き、`--devtools-trace` を含意します（[優先順位の表](#how-many-archives-and-which-ones-to-keep)を参照）。 |
| `--devtools-trace-policy <policy>` | `devtools_trace_policy = "retain-on-failure"` | どのアーカイブを保持する価値があるか。同様に `--devtools-trace` を含意します。[アーカイブの数と保持するもの](#how-many-archives-and-which-ones-to-keep)を参照してください。 |
| `--devtools-no-mask-inputs` | `devtools_mask_inputs = false` | 再生されるページでパスワードフィールドを入力どおりに記録し、アダプターが送信する内容から入力済みパスワードや認証情報ヘッダーを秘匿化しないようにします。[パスワードのマスキング](/docs/devtools/dashboard#password-masking)を参照してください。 |
| `--devtools-mask-selector <css>`（複数指定可） | `devtools_mask_selectors`（1 行に 1 つ） | 再生されるページで、セレクターに一致するすべての要素のテキストと値もマスクします。 |
| `--devtools-record-order` | `devtools_record_order = true` | 各ページの応答、タイマー、フレーム、入力イベントの順序を記録し、その中に各コマンドを配置して、Replay network がその順序で再生できるようにします。`enable()` の `record_order=True` や `DEVTOOLS_RECORD_ORDER=1` でも指定できます。[ページイベントの順序の記録](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)を参照してください。 |
| `--devtools-secret <value>`（複数指定可） | | 実行の開始時から、アダプターが送信するすべての内容からこの値を秘匿化します。ダッシュボードが保持する Run-all と再実行のコマンドからは除外されるため、ダッシュボードからの再実行ではこの値は秘匿化されません。`--devtools-secret-env` の使用を推奨します。[シークレットの秘匿化](/docs/devtools/dashboard#secret-redaction)を参照してください。 |
| `--devtools-secret-env <NAME>`（複数指定可） | `devtools_secret_envs`（変数名、1 行に 1 つ） | 開始時に読み取ったこの環境変数の値を秘匿化します。再実行にも引き継がれます。`DEVTOOLS_SECRET_ENVS=NAME1,NAME2` でも同じことができます。 |

優先順位が高いものが勝ちます：CLI、次に ini、次に以下の環境変数です。`pytest -o devtools=false` でプロジェクトのデフォルトを 1 回の実行だけ無効にでき、`pytest -o devtools_trace_policy=on` で他のどの設定にも同じことができます。

| 変数 | 効果 |
|---|---|
| `DEVTOOLS_ENABLE=1` | フラグや ini オプションでまだ有効になっていない場合に、キャプチャを有効にします。 |
| `DEVTOOLS_PORT=<n>` | このポートですでに待ち受けているダッシュボードに接続します。オプトインも兼ねます。 |
| `DEVTOOLS_HOST=<host>` | ダッシュボードに到達するホスト（デフォルトは `localhost`）。 |
| `DEVTOOLS_TRACE=1` | ダッシュボードを開く代わりにトレースアーカイブを書き出します。プレーンなスクリプトではモードを選択します。pytest では、これだけでは実行をオプトインしません。 |
| `DEVTOOLS_TRACE_GRANULARITY=<session\|test>` | トレースモード：実行全体で 1 つのアーカイブか、テストごとに 1 つか。環境的な設定のため、これだけでトレースモードが選択されることはありません。`DEVTOOLS_TRACE=1` と組み合わせてください。 |
| `DEVTOOLS_TRACE_RESOURCES=none` | トレースモード：アーカイブにスタイルシートやフォントを保存しません。 |
| `DEVTOOLS_TRACE_POLICY=<policy>` | トレースモード：どのアーカイブを保持する価値があるか。環境的な設定のため、これだけでトレースモードが選択されることはありません。`DEVTOOLS_TRACE=1` と組み合わせてください。 |
| `DEVTOOLS_FILMSTRIP=0` | トレースモード：密なフィルムストリップをアーカイブに含めません。 |
| `DEVTOOLS_A11Y=0` | トレースモード：アクションごとの A11y ツリーと要素の矩形をスキップします。 |
| `DEVTOOLS_MASK_INPUTS=0` | 再生されるページでパスワードフィールドを入力どおりに記録し、アダプターが送信する内容から入力済みパスワードや認証情報ヘッダーを秘匿化しないようにします。 |
| `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` | 開始時に読み取ったこれらの環境変数の値を、アダプターが送信するすべての内容から秘匿化します。 |
| `DEVTOOLS_MASK_SELECTORS=.a,.b` | 再生されるページで一致する要素もマスクする、カンマ区切りの CSS セレクター。 |
| `DEVTOOLS_OPEN=0` | ダッシュボードウィンドウを開きません（CI）。 |
| `DEVTOOLS_BIDI=0` | BiDi を無効にし、それに伴いコンソールとネットワークのキャプチャも無効にします。 |
| `DEVTOOLS_RUN_ID=<id>` | 複数のプロセスを 1 つの実行にまとめます。 |
| `DEVTOOLS_BACKEND_CMD=<cmd>` | 解決されたコマンドの代わりに、明示的なコマンドでバックエンドを起動します。 |

以下はユーザーではなくシステムが設定するものです（予期しない値を見分けられるよう記載しています）：`DEVTOOLS_RUNNER_CWD`、`DEVTOOLS_APP_REUSE` / `DEVTOOLS_APP_HOST` / `DEVTOOLS_APP_PORT`、`DEVTOOLS_RERUN_LAUNCH_COMMAND`。

バックエンドは Node アプリケーションであるため、**すべてのモードで Node.js 22.23.4+、24.22.1+ または 26.15.1+ が利用可能である必要があります**（eMudhra 中間 CA の侵害に対する CA ストアの修正を含む最初のリリースであり、26 では CVE-2026-143945 に対する `JSON.parse` の修正を含む最初のリリースです。奇数系列の 23 と 25 は拒否されます）。ダッシュボードウィンドウが一切開かないトレースモードでも同様です。UI だけの問題ではありません。ページコレクターはバックエンドから配信され、イベントストリーム全体がその WebSocket を経由し、トレースモードではアーカイブを構築するのもバックエンドです。`enable()` は最初に Node の有無を確認し、後になって起動タイムアウトとして失敗するのではなく、何が不足しているかを示します。アダプターは、次の順序でバックエンドを探すか起動します：この実行を再実行として生成したバックエンド、次に `DEVTOOLS_PORT`（接続）、次に `DEVTOOLS_BACKEND_CMD`、次に `selenium-devtools install-backend` でインストールされたバックエンド、次に `npx @wdio/devtools-backend@<pinned version>`。バックエンドが常にアダプターの通信仕様を話すよう、固定バージョンはアダプターのリリースごとに決められています。バックエンドは、アダプターが各コマンドの後に実行するページスクリプト（コレクターの準備確認、その注入とドレイン、ナビゲーションタイミングの読み取り）も配信するため、スクリプトは JavaScript アダプターが実行するものと同じです。自分で起動したバックエンド、または `DEVTOOLS_PORT` や `DEVTOOLS_BACKEND_CMD` で接続するバックエンドは、アダプターの固定バージョン以上である必要があります。それより古い場合、実行は警告をログに出力し、DOM の再生とナビゲーションタイミングを無効にしたまま続行します。自分で管理したい場合は[バックエンドを単独で実行する](/docs/devtools/dashboard#running-the-backend-on-its-own)を参照するか、すでに実行中のバックエンドを `DEVTOOLS_PORT` で指定してください。その場合、ローカルの Node は不要です。

### アサーション {#assertions-1}

成功・失敗した `assert` 文は **expected** と **actual** を持つ行として表示され、失敗は Errors タブに届きます。Python の `assert` は呼び出しではなく文であるため、Node アダプターの `node:assert` へのパッチとは異なり、ラップするものがありません。結果はランナーから取得します。

アサーション行は値の読み取り元の要素も示すため、その行を選択するとその要素が囲まれて表示されます。`assert heading.text == "Secure Area"` は `heading` を見つけたロケーターを持ち、`get_attribute`、`is_displayed`、その他の要素の読み取りから得た値も同様です。同じテスト内でそれ以前に行われた読み取りのみが対象です。`driver.title` や `driver.current_url` のようにページ自体から読み取った値は、ある要素のテキストがたまたま同じであっても、要素を示しません。

**pytest では**、値はアサーション書き換え機能から取得されるため、すべての行が実際のオペランドを持ちます。*成功した*アサーションをキャプチャするには pytest の `enable_assertion_pass_hook` が必要で、プラグインが自動的にこれを有効にします。注意点が 1 つあります。pytest はそのフックを出力するかどうかをモジュールごとに、*書き換え時に*決定するため、プラグインのインストール前に書き換え済みバイトコードがキャッシュされていたモジュールは、失敗のみを報告し続けます。アダプターは収集時に一度そのことを通知し、削除すべきキャッシュを示します。それは必ずしもテストの横にある `__pycache__` とは**限りません**。`sys.pycache_prefix`（macOS のシステム Python ではデフォルトで設定されています）は、書き換えられたすべてのモジュールを 1 つの中央ツリーに送るためです。

**プレーンなスクリプトでは**書き換え機能がないため、結果はインタープリターの行イベントから取得され、値は assert を実行しようとしているフレームから読み取られます。コードを実行する可能性のない読み取りのみが解決されます。リテラルやローカル変数は解決されますが、属性や呼び出しは解決されません。`driver.current_url` をもう一度評価すると、別の WebDriver コマンドが発行されてしまうためです。この方法で観測値を読み取れなかったアサーションは要素を示しません。期待値だけから推測すると、かつて同じテキストだった要素を囲んでしまう可能性があるためです。

</TabItem>
</Tabs>

## トレースモード {#trace-mode}

**両方の言語**で利用できるヘッドレスのキャプチャ方法です。DevTools UI ウィンドウは開かず、実行は WebdriverIO のトレースアーティファクトと同じ形式のポータブルなトレースアーカイブを `test-results/` フォルダーに書き出します。2 つの違いは、アーティファクトをどこまで調整できるかと、誰がそれを構築するかだけです。

いずれの言語でも、トレースモードの実行で `DEVTOOLS_CAPTURE_TIMING=1` を指定すると、アクションごとのキャプチャの時間を計測します。トレースが書き出される際、実行はプローブごとの表を stderr に出力し、生のレコードをトレースの隣の `capture-timing-<pid>.ndjson` に追記します。計測のみを行います。[キャプチャコストの計測](/docs/devtools/wdio/trace-mode#measuring-capture-cost)を参照してください。

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

セッション終了時に、アダプター自身が `trace-<sessionId>.zip`（またはディレクトリ）を、解決されたテスト / 設定ディレクトリの隣にある `test-results/` に書き出します。

```js
DevTools.configure({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // 任意。デフォルトは 'zip'
})
```

トレースモードでは、バックエンドのポートバインド、UI ウィンドウ、`screencast` オプションはすべてスキップされます。機能の完全なリファレンス（アーティファクトの内容、ビューアー、モバイルテスト、`zip` と `ndjson-directory` の使い分け）については、[Trace Mode ページ](/docs/devtools/wdio/trace-mode)を参照してください。

### テストごとのアーティファクトと保持 {#per-test-artifacts-and-retention}

`traceGranularity: 'test'` では各テストが専用のアーティファクトフォルダーを持ち、`tracePolicy` がどれを保持するか（例：`retain-on-failure`）を決定します。このモードでは、テストごとの `screenshot`（PNG）と `video`（`.webm`）のキャプチャや、フレーム単位のスクラブのためにトレースに記録される密な `filmstrip` の有効化も可能です。`allure-js-commons` ランナーアダプターが有効な場合、テストごとのトレース / スクリーンショット / 動画は Allure レポートにインラインで添付されます（`emitArtifactsManifest` も自動で有効化されます）。それ以外の場合は `test-results/` に書き出され、マニフェストに記録されます。

```js
DevTools.configure({
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure',
  filmstrip: true,
  screenshot: 'only-on-failure',
  video: 'retain-on-failure'
})
```

</TabItem>
<TabItem value="python" label="Python">

設定するオプションオブジェクトはありません。pytest ではフラグ、スクリプトではキーワード引数を使います：

```bash
pytest --devtools-trace tests/        # --devtools を含意
DEVTOOLS_TRACE=1 python3 login.py     # プレーンなスクリプト。devtools.enable(trace=True) と同じ
```

```python title="login.py"
devtools.enable(trace=True)           # ダッシュボードを開く代わりに trace.zip を書き出す
```

アーカイブは、最初にキャプチャされたコマンドの発生元であるテストファイルの隣にある `test-results/`（スクリーンキャスト動画がすでに書き出されているのと同じディレクトリ）に、`trace-<sessionId>.zip` という名前で保存されます。[テストごとに 1 つのアーカイブ](#how-many-archives-and-which-ones-to-keep)を指定した場合は、各テストにちなんだ名前になります。どのコマンドもユーザーのソース位置を持っていなかった場合は、カレントディレクトリ下の `test-results/` にフォールバックします。

**ダッシュボードウィンドウは開きません。** アーティファクトが出力であり、ライブ実行はウィンドウが閉じられるまでブロックします。ウィンドウがあると、ファイルの書き出しが対話的なセッションになってしまいます。それでもバックエンドは起動します。アーカイブを*構築する*のがバックエンドだからです。トレースの変換処理は TypeScript で書かれているため、Python の実行はそれを 2 つ目のコピーとして同梱するのではなく、バックエンドに依頼します。これが、バックエンドを必要としない JavaScript アダプターのトレースモードとの唯一の違いであり、[すべてのモードで Node.js 22.23.4+、24.22.1+ または 26.15.1+ が必要](#configuration-options)な理由です。

トレースモードは、JavaScript アダプターと同様に、ページを変更し得るコマンドの後にのみページ（スクリーンショットと、ページ上の A11y ツリー）をキャプチャします。読み取り、待機、検索（`find_element`、`.text`、`is_displayed()`、`is_enabled()`、`current_url`、`title`、`get_attribute` など）はスクリーンショットを取らず、その行には最後にキャプチャを行ったコマンドのキャプチャが表示されます。アダプターが読み取りであると認識していないコマンドはキャプチャされるため、ページを動かすスクリプトや `actions` チェーンはキャプチャされます。各テストのトレース内で行を持つ最初のコマンドは、読み取りであってもキャプチャされるため、読み取りから始まるテストにもフレームがあります。また、テストの最後のキャプチャの後に読み取りが続く場合、テストの終了時にもう 1 回キャプチャが行われ、そのキャプチャの時刻で記録されて置き換えられます。ネイティブアプリでは、キャプチャはスクリーンショットとページソースです。

プッシュされるスクリーンキャストがない場合（ネイティブアプリ、Safari、Firefox）、フィルムストリップはこれらのスクリーンショットから構築されるため、キャプチャを取らないコマンドでも、フィルムストリップのためだけにキャプチャを取ることがあります（行のスクリーンショットや A11y ツリーはありません）。対象は、`WebDriverWait` が発行して値を返したすべてのコマンド（`NoSuchElementException` などを送出したポーリングは取りません）と、最後のフレームから 200 ms（JavaScript アダプターのポーリング間隔）が経過した後のその他の読み取りです。テスト終了時のキャプチャもフレームになるため、フィルムストリップはテストが終わった位置で終わります。

上記のコマンド行、スクリーンショットとセレクター、コンソール、ネットワークに加えて、アーカイブには以下が含まれます：

| アーカイブの内容 | デフォルト | 無効化 |
|---|---|---|
| DOM タイムトラベル - プレイヤーがステップごとに再生するミューテーションストリーム | オン | - |
| 密なフィルムストリップ - `.webm` の代わりにトレースに含められるスクリーンキャストのフレーム | オン | `DEVTOOLS_FILMSTRIP=0` |
| A11y ツリーと要素オーバーレイ - キャプチャされた各コマンドと並行して読み取られ、それぞれ 2 回の追加往復が発生 | オン | `DEVTOOLS_A11Y=0` |

トレースモードは `.webm` をエンコードしないため、`ffmpeg` は不要です。フレーム*そのもの*がフィルムストリップになります。

**エクスポートはプロセスの終了時ではなく、実行の完了時に要求されます。** pytest は `sessionfinish` で要求し、スクリプトの `disable()` はトランスポートを閉じる前にエクスポートするため、ウィンドウが関与したかどうかにかかわらず、CI はアーティファクトを取得できます。

### アーカイブの数と保持するもの {#how-many-archives-and-which-ones-to-keep}

これを決めるのは 2 つの設定で、どちらもトレースモード以外では意味を持ちません。

**粒度** - 実行が書き出すアーカイブの数：

| `--devtools-trace-granularity` | 結果 |
|---|---|
| `session`（デフォルト） | 実行全体で 1 つのアーカイブ。 |
| `test` | テストごとに 1 つのアーカイブ。それぞれ、そのテスト自身のコマンド、コンソール、ネットワーク、DOM ミューテーション、a11y ツリー、スクリーンキャストのフレームのみを含みます。 |

ここには意図的に `spec` の値がありません。このアダプターでは spec *は*テストファイルそのものであるため、3 つ目の名前は上の 2 つのどちらかをひそかに意味することにしかなりません。

**ポリシー** - それらのアーカイブのうちどれを保持するか：

| `--devtools-trace-policy` | 結果 |
|---|---|
| `on`（デフォルト） | すべてを保持します。 |
| `retain-on-failure` | 失敗したものだけを保持します。 |
| `retain-on-first-failure`、`on-first-retry`、`on-all-retries`、`retain-on-failure-and-retries` | 受け付けられますが、現時点では**`retain-on-failure` とまったく同じ**動作をします。 |

最後の 4 つはまだリトライを認識しません。期待していたアーカイブがないことで気付くよりも、はっきり述べておく価値があります。このアダプターが送信する内容には試行番号が含まれないため、リトライされたテストは自身の以前の結果を上書きし、リトライを考慮した判定はそもそも行えません。バックエンドは、そうでないふりをするのではなく、この機能低下をログに出力します。これらを選ぶのは、将来より意味を持つことになる名前で `retain-on-failure` を使いたい場合だけにしてください。

2 つは組み合わせて使います：

| 粒度 | ポリシー | 得られるもの |
|---|---|---|
| `test` | `retain-on-failure` | 失敗したテストのみ。 |
| `session` | `retain-on-failure` | 何かが失敗した場合の、実行全体のアーカイブ。 |
| どちらでも | `on` | すべて。 |

`test` 粒度で保持される各アーカイブは、そのテストにちなんだ名前（`trace-<test>-<hash>.zip`）になります。ハッシュはテストの nodeid から取られるため、同じタイトルを持つ 2 つのパラメータ化されたケースが互いに上書きし合うことはありません。何も保持しない実行は何も書き出しません。それこそが目的です。手元に残るアーカイブは開く価値のあるものであり、エクスポートが拒否されるのは失敗ではなく、ポリシーが機能している証拠です。

1 回の実行に設定する場合：

```bash
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

あるいはコミットして、プロジェクトをクローンしたコントリビューターが指示されなくても同じ方法でキャプチャできるようにします：

```ini title="pytest.ini"
[pytest]
devtools_trace = true
devtools_trace_granularity = test
devtools_trace_policy = retain-on-failure
```

`pyproject.toml` の `[tool.pytest.ini_options]` でも同じキーを使用でき、`pytest -o devtools_trace_policy=on tests/` でファイルを編集せずに 1 回の実行だけ上書きできます。すべての設定とすべての環境変数について、それぞれの用途をコメントで説明した完全版が、リポジトリの [`examples/selenium-py/pytest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py/pytest) にあります。

プレーンなスクリプトでは、同じ 2 つをキーワード引数として渡します：

```python title="login.py"
devtools.enable(trace_granularity='test', trace_policy='retain-on-failure')
```

**どちらか一方を明示的に指定すると、トレースモードが選択されます。** CLI フラグ、ini オプション、`enable()` の引数はいずれもこれを含意します。ポリシーや粒度はライブモードでは意味を持たず、モードなしでそれを受け入れると、指定した内容が黙って破棄されてしまうためです。`DEVTOOLS_TRACE_POLICY` と `DEVTOOLS_TRACE_GRANULARITY` は意図的にそう**しません**。export された変数は環境的なものであり、同じシェル内の別のスクリプト用に設定された可能性があるため、それを根拠にライブ実行をトレースモードに切り替えると、誰も失いたくなかったダッシュボードを奪ってしまいます。`DEVTOOLS_TRACE=1` と組み合わせてください。export されたトレース設定を最終的に無視した実行は、現れなかったアーカイブに気付かせるのではなく、警告をログに出力します。

pytest では、明示的な `devtools_trace` の値は、そのレベル以下においてこの含意より優先されるため、`pytest -o devtools_trace=false` を使えば、ini ファイルでポリシーや粒度をコミットしているプロジェクトでもライブ実行が得られます。コマンドライン（`--devtools-trace*` フラグと `-o`）が 1 つのレベル、ini ファイルが次のレベルで、以下の表で最初に該当する行が決定します：

| トレースモードを決定するもの | 結果 |
|---|---|
| `--devtools-trace` | オン |
| `-o devtools_trace=<bool>` | その値 |
| `--devtools-trace-policy` / `--devtools-trace-granularity`、またはいずれかに対する `-o` | オン |
| ini ファイル内の `devtools_trace` | その値 |
| ini ファイル内のポリシーまたは粒度 | オン |
| `DEVTOOLS_TRACE` | 上記のいずれでも決定されなかった場合に `enable()` が読み取る |

「トレースオフ」のフラグはないため、コマンドラインでは `-o devtools_trace=false` でそれを指定します。トレースモードなしで残されたポリシーや粒度は効果がなく、それだけでキャプチャを有効にすることもなく、実行はそれを示す警告を 1 回ログに出力します。

</TabItem>
</Tabs>

### トレースの表示 {#viewing-the-trace}

任意のトレース `.zip` を、ファーストパーティのプレイヤー（専用の **player** モードで動作する同じ DevTools UI）で開きます：

```bash
npx show-trace path/to/trace.zip      # アダプターをインストールしたプロジェクト内で
npx show-trace test-results/          # テストごとの zip を含むフォルダー。テスト別に一覧表示
pnpm show-trace path/to/trace.zip     # devtools モノレポから
```

`show-trace` バイナリは `@wdio/selenium-devtools` に同梱されているため、それをインストールしたどのプロジェクトでも、追加の依存関係なしで利用できます。Python プロジェクトは JavaScript アダプターをインストールしませんが、同じプレイヤーがアダプターが自動的に取得するバックエンドに同梱されています：`npx -p @wdio/devtools-backend show-trace path/to/trace.zip`。

Selenium アダプターは各スクリーンショットと並行して、ページの **DOM ミューテーションストリーム**と、コマンドごとの要素 / アクセシビリティのスナップショットをキャプチャするため、Selenium のトレースはプレイヤーの全機能を利用できます。DOM タイムトラベル、A11y タブとロケーター選択オーバーレイ、Copy-for-LLM 付きの Transcript タブ、Cucumber の Feature → Scenario → Step のネスト、スクラブ可能なタイムラインです。Python のトレースも同じミューテーションストリームとアクションごとのスナップショットを持ちます（Python では要素 / a11y の読み取りはトレースモードのみで、デフォルトで有効です）。Gherkin のネストだけは pytest に相当するものがありません。

トレースはポータブルな NDJSON スキーマを使用しているため、同じ `.zip`（またはディレクトリ）は互換性のある他のトレースビューアーでも開けます。詳しい手順は **[Trace Player](/docs/devtools/trace-player)** ページを参照してください。

何もインストールせずにトレースを開くには、またはトレースへのリンクを共有するには、[trace.webdriver.io](https://trace.webdriver.io) の[ホスト型プレイヤー](/docs/devtools/trace-player#hosted-player)を使用してください。zip はブラウザーのタブ内で解析され、何もアップロードされません。`?trace=<url>` で URL から zip を開くことができ、[リンク](/docs/devtools/trace-player#links)では開く際のアクションとタブを指定できます。

## 公開 API {#public-api}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure(opts)             // ランタイムオプションを設定（上記参照）
DevTools.startTest(name, meta?)      // 名前付きのテスト境界をマーク（プレーンな Node スクリプトのみ）
DevTools.endTest('passed'|'failed'|'skipped'|'pending')
```

Mocha / Jest / Cucumber では、プラグインがランナーのライフサイクルに自動的にフックするため、`startTest` / `endTest` を手動で呼び出す必要はありません。呼び出すと行が重複します。

</TabItem>
<TabItem value="python" label="Python">

```python
import selenium_devtools as devtools

devtools.enable()                     # 接続して計装する。冪等
devtools.disable()                    # 終了処理。2 回呼び出しても安全
devtools.wait_for_dashboard_close()   # ウィンドウが閉じられるまでブロック
devtools.get_capturer()               # 稼働中の SessionCapturer、または None
devtools.dashboard_url()              # ダッシュボードが配信されている URL
devtools.export_trace()               # 今すぐトレースアーカイブを書き出す（トレースモードのみ）
```

`enable()` は任意の `host` と `port` に加えて、キーワード引数を受け取ります：

```python
devtools.enable(trace=True)                            # trace.zip を書き出し、ウィンドウは開かない
devtools.enable(trace=True, filmstrip=False)           # ... 密なフィルムストリップなし
devtools.enable(trace=True, a11y=False)                # ... アクションごとの要素 / a11y の読み取りなし
devtools.enable(trace_granularity='test')              # ... テストごとに 1 つのアーカイブ（trace=True を含意）
devtools.enable(trace_policy='retain-on-failure')      # ... 失敗したものだけを保持（trace=True を含意）
```

`filmstrip` と `a11y` はトレースモードにのみ適用され、どちらもデフォルトでオンです（`DEVTOOLS_FILMSTRIP` / `DEVTOOLS_A11Y` で環境から同じ設定ができます）。`trace` は `DEVTOOLS_TRACE` にフォールバックします。`trace_granularity` と `trace_policy` は `DEVTOOLS_TRACE_GRANULARITY` / `DEVTOOLS_TRACE_POLICY` にフォールバックし、どちらかを渡すとそれだけでトレースモードが有効になります。[アーカイブの数と保持するもの](#how-many-archives-and-which-ones-to-keep)を参照してください。受け付けられる値の範囲外の値は、後からファイルが見つからないことで発覚するのではなく、警告を出してデフォルトにフォールバックします。

pytest では、プラグインが `--devtools` / `--devtools-trace`（または対応する ini オプション、あるいは `DEVTOOLS_ENABLE=1`）からこれらすべてを制御し、テストの境界は pytest 自身のフックから取得されます。呼び出すべき `startTest` / `endTest` に相当するものはありません。

</TabItem>
</Tabs>

## サンプル {#examples}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

動作するサンプルは、リポジトリのトップレベルにある `examples/` ディレクトリにあります。ワークスペースを一度ビルド（`pnpm install && pnpm build`）してから、リポジトリのルートから実行してください。`pnpm demo:selenium` はデフォルト（Cucumber）のサンプルを実行します。ランナーごとのバリエーションは次のとおりです：

| ディレクトリ | ランナー | コマンド |
|-----------|--------|---------|
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha | `pnpm --filter @wdio/selenium-devtools example:mocha` |
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha + allure-mocha | `pnpm --filter @wdio/selenium-devtools example:mocha:allure` |
| [`examples/selenium-js/jest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/jest) | Jest | `pnpm --filter @wdio/selenium-devtools example:jest` |
| [`examples/selenium-js/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/cucumber) | Cucumber | `pnpm demo:selenium` |
| [`examples/selenium-js/mobile/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mobile) | Appium 上の Mocha | `pnpm demo:selenium:mobile` |

</TabItem>
<TabItem value="python" label="Python">

Python のサンプルは [`examples/selenium-py/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py) にあります。アダプターをインストールし、ワークスペースを一度ビルド（バックエンドが存在するよう `pnpm install && pnpm build`）してから、リポジトリのルートから実行してください。デモは素の `python3` で実行されるため、アダプターはそのインタープリターにインストールされている必要があります：`python3 -m venv .venv && source .venv/bin/activate && pip install -e packages/selenium-devtools-py`。

| サンプル | 内容 | コマンド |
|---|---|---|
| `scripts/web_form.py` | 3 行のプレーンなスクリプトのセットアップ | `pnpm demo:python` |
| `scripts/login.py` | より長いスクリプト：ナビゲーション、フォーム入力、アサーション | `pnpm demo:python:login` |
| `mobile/android/`, `mobile/ios/` | Appium：Android の時計アプリ、または `DEVTOOLS_MOBILE_PLATFORM=ios` で iOS の設定アプリ（先に `pip install -r examples/selenium-py/requirements-mobile.txt` を実行） | `pnpm demo:python:mobile` |
| `pytest/` | クラスとモジュールレベルのテストを含む pytest と、`devtools = true` をコミットし、他のすべての設定についてその効果をコメントで説明した `pytest.ini`。ライブで実行されます。`DEVTOOLS_MODE=trace` を指定すると、サンプル独自の `conftest.py` を通じて、失敗したテストごとに 1 つのアーカイブを書き出すモードに切り替わります（アダプター自体は `DEVTOOLS_MODE` を読み取りません） | `pnpm demo:python:pytest` |

</TabItem>
</Tabs>

## 機能 {#features}

Selenium アダプターは、両方の言語で WebdriverIO と同じ DevTools UI の体験を提供します。以下のすべての機能は、機能ごとの設定なしで自動的にキャプチャされます。JavaScript では基本の `DevTools.configure({})`、Python では `pytest --devtools` だけで十分です。コンソールとネットワークは Selenium の BiDi ハンドラー経由でストリーミングされ、JavaScript では注入されたコレクターへのフォールバックがあります。リンク先は各機能の完全なリファレンスです。

- **[インタラクティブなテストの再実行と可視化](/docs/devtools/wdio/interactive-test-rerunning)** - ライブのブラウザープレビュー、コマンドごとのスクリーンショット、ワンクリックでのテスト/スイートの再実行
- **[Preserve & Rerun（Compare）](/docs/devtools/wdio/preserve-and-rerun)** - 失敗したテストのスナップショットを取り、再実行して、2 つの実行の差分を並べて表示
- **[マルチフレームワーク対応](/docs/devtools/wdio/multi-framework-support)** - JavaScript では Mocha、Jest、Cucumber、またはプレーンなスクリプトを、Python では pytest またはプレーンなスクリプトを自動検出
- **[コンソールログ](/docs/devtools/wdio/console-logs)** - ブラウザーのコンソール出力をキャプチャして調査
- **[ネットワークログ](/docs/devtools/wdio/network-logs)** - API 呼び出しとネットワークアクティビティを監視
- **[メタデータ](/docs/devtools/wdio/metadata)** - ブラウザーセッションごとのセッション capabilities、環境、タイミング
- **[TestLens](/docs/devtools/wdio/testlens)** - 任意のコマンドから、それをトリガーしたソース行へジャンプ
- **[セッションスクリーンキャスト](/docs/devtools/wdio/screencast)** - ブラウザーセッションの自動動画録画
- **ナビゲーションタイミング** - ナビゲーションコマンドの後には毎回、読み込み / DOM-ready / レスポンスのタイミング、リソース数、Cookie、ドキュメント情報がそのコマンド行に添付されます。行のサマリーには、`246.40 ms` のように読み込み時間がミリ秒単位で小数点以下 2 桁まで表示されます。完全な精度のタイミングは行のパフォーマンスデータに保持されます
- **[トレースモード](/docs/devtools/wdio/trace-mode)** - ポータブルな `trace.zip` を生成するヘッドレスキャプチャ（UI ウィンドウなし）。両方の言語で利用でき、どちらもテストごとの分割と保持に対応しています（JavaScript では `traceGranularity` / `tracePolicy`、Python では `--devtools-trace-granularity` / `--devtools-trace-policy`）。テストごとの `screenshot` / `video` と Allure へのインライン添付は JavaScript のみです。[トレースモード](#trace-mode)を参照してください

JavaScript では、スクリーンキャストは独自のオプションを持つ唯一の機能です（[設定オプション](#configuration-options)を参照）：

```js
DevTools.configure({ screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 } })
```

Python では、実行自体の出力も Console タブに届きます。Python の `logging` のレコード（selenium のものとアダプターのもの）と、テストの `print()` 出力です。後者は tee されるため、ターミナルにも引き続き表示されます。

Python ではスクリーンキャストに設定は不要です。Chrome は CDP 経由でフレームをストリーミングし、他のブラウザーは各コマンドのスクリーンショットにフォールバックします。`.webm` のエンコードには `PATH` 上の `ffmpeg` が必要です。トレースモードでは、同じフレームが `.webm` の代わりにアーカイブの密なフィルムストリップになるため、何もエンコードされず `ffmpeg` は不要です。プッシュされるストリームがない場合、そのフィルムストリップは、キャプチャされたコマンドのスクリーンショットに加え、待機中のポーリングと最大 200 ms ごとの読み取りから構築されます（[トレースモード](#trace-mode)を参照）。

## 仕組み {#how-it-works}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

プラグインはインポート時に、`selenium-webdriver` の `Builder`、`WebDriver`、`WebElement` のプロトタイプにパッチを当てます：

- **`Builder.build()`** - 構築後、ドライバーがセッションキャプチャラーに登録され、DevTools バックエンドが切り離された子プロセスで起動されます。
- **すべての公開 `WebDriver` / `WebElement` メソッド** - コマンドキャプチャ（引数 + 結果 + スクリーンショット + 呼び出し元）でラップされます。
- **`WebDriver.quit()`** - 元の quit が実行される前に、await されるクリーンアップフックがスクリーンキャストのエンコード、WebSocket バッファ、最終メタデータをフラッシュします。

BiDi が利用可能な場合（Chrome ≥114）、コンソールログ、JavaScript の例外、ネットワークイベントは Selenium の BiDi ハンドラー経由で直接ストリーミングされます。それ以外の場合、プラグインは注入されたブラウザー側のコレクタースクリプトにフォールバックするため、Safari や Appium のセッションでも、ページ自体の 2 つのソースからすべてのリクエストが一覧表示されます。`fetch` / `XMLHttpRequest` の呼び出しはコレクターのパッチを通過し、メソッド、ヘッダー、ステータス、ボディを持ちます。それ以外の読み込み（ドキュメント、スクリプト、スタイル、画像、フォント）はページの Resource Timing バッファから取得され、タイミングとサイズは持ちますが、ヘッダーやボディはなく、Safari ではステータスもありません。Network タブでは、そのような各行にその旨が表示されます。

`driver.wait()` は待機対象にちなんだ名前の 1 つの行になり、その条件が発行したコマンドは、ポーリングごとの行ではなくその下にネストされます。[Waits](/docs/devtools/wdio/trace-mode#waits) を参照してください。

ページ側のコレクターは BiDi（`script.addPreloadScript`）を通じてドキュメントの開始時に登録されるため、すべてのページは自身のスクリプトが実行される前に計装されます。BiDi がない場合は、各ナビゲーションの後に `<script>` を注入する方法にフォールバックします。コレクターはページの **DOM ミューテーションストリーム**と、コマンドごとの要素 / アクセシビリティのスナップショットを記録するため、トレースには各ステップでライブの DOM を再構築するのに十分な情報（ナビゲーションごとのマッピング）が含まれます。これが、スクリーンショットのみの再生ではなく、プレイヤーの DOM タイムトラベルと A11y タブを支えています。

</TabItem>
<TabItem value="python" label="Python">

パッチを当てるプロトタイプがないため、Python アダプターは、すべてのコマンドが通過する 1 つのメソッドと、selenium の待機ループをラップします：

- **`WebDriver.execute()`** - すべてのコマンドが通過する唯一のチョークポイントです。要素のメソッドもこれに委譲する（`self._parent.execute`）ため、`click`、`send_keys`、`text` は要素クラスに手を加えることなく、同じラッパーでキャプチャされます。
- **`WebDriverWait.until()` / `until_not()`** - 待機はクライアント側のループであり、`execute` からはそのポーリングしか見えないため、これもパッチされます。待機は待機対象にちなんだ名前の 1 つの行になり、その条件が発行したコマンドはその下にネストされます。タイムアウトした待機は `TimeoutException` を持つ失敗した行になります。[Waits](/docs/devtools/wdio/trace-mode#waits) を参照してください。
- **セッションのセットアップ** - 最初の実際のコマンドで、ドライバーが登録され、メタデータが送信され、BiDi、コレクター、スクリーンキャストが準備されます。
- **`quit()`** - セッションが破棄される前に割り込まれるため、ドライバーがまだ存在している間にスクリーンキャストがエンコードされ、最終フレームがフラッシュされます。

コンソール、JavaScript の例外、ネットワークは selenium の BiDi レイヤー（4.44+）経由でストリーミングされます。アダプターは `newSession` リクエストに `webSocketUrl` capability を注入することで、これを自動的に有効にします。ドライバーが BiDi をまったく公開していない場合（Safari、および Appium が提供するすべてのセッション）、代わりに注入されたページコレクターが、ページ自体の 2 つのソースから Network タブを埋めます。`fetch` / `XMLHttpRequest` の呼び出しはそのパッチを通過し、メソッド、ヘッダー、ステータス、ボディを持ちます。それ以外の読み込みはドキュメントの Resource Timing バッファから取得され、タイミングとサイズは持ちますが、ヘッダーやボディはなく、Safari ではステータスもありません。

**DOM ミューテーションストリーム**は JavaScript と同じブラウザー側のコレクターから取得され、BiDi を通じてドキュメントの開始時に登録されるため、ページは自身のスクリプトが実行される前に計装されます。BiDi を無効にした場合（`DEVTOOLS_BIDI=0`）、コレクターは代わりにドキュメントごとに `<script>` で注入されます。Chrome では、スクリーンキャストはブラウザーが独自の CDP websocket を通じてプッシュします。これはセッションのコマンドチャネルとは別のものであり、Selenium のセッションがスレッドセーフでない場合でも、実際のフレームストリームを安全に扱えるのはこのためです。

</TabItem>
</Tabs>

## モバイル（Appium） {#mobile-appium}

Appium のセッションは、両方の言語で、ライブモードとトレースモードの両方でキャプチャされます。モバイルブラウザーのセッションはデスクトップのものと同様にキャプチャされます。ネイティブアプリでは、コマンド、スクリーンショット、要素データはプラットフォームの XML ツリーから取得され、DOM はありません。トレースモードでは、各アクションの要素リストとアクセシビリティツリーは、スクリーンショットと並行して読み取られるアプリのページソースから構築されます。iOS では、これがキャプチャコストの大部分を占めます。Python アダプターはページソースをダッシュボードのバックエンドに送信し、バックエンドがトレースを書き出す際にそれらを構築します。このアダプターは起動時の capabilities から判断するため、ハイブリッドアプリの webview 部分は、ネイティブのままであるかのようにキャプチャされます（コンテキストの切り替えに追従するのは WebdriverIO サービスのみです）。

JavaScript では `pnpm demo:selenium:mobile`、Python では `pnpm demo:python:mobile` を、ビルド済みの devtools リポジトリのチェックアウトのルートから実行して試してください（セットアップ手順は[サンプルの実行](/docs/devtools/mobile#running-an-example)を参照）。`DEVTOOLS_MOBILE_PLATFORM=ios` で iOS の spec を実行し、`DEVTOOLS_MOBILE=web` でデバイス自身のブラウザーを操作します。前提条件は [`examples/MOBILE.md`](https://github.com/webdriverio/devtools/blob/main/examples/MOBILE.md) にあります。モバイルの完全なリファレンスについては [Mobile Testing ページ](/docs/devtools/mobile)を参照してください。ネイティブアプリのネットワークは、セッションで `appium:intercept: true` を設定し、Appium が appium-interceptor プラグインを実行している場合にキャプチャされます。[ネイティブアプリのネットワーク](/docs/devtools/mobile#native-app-network)を参照してください。

## 制限事項 {#limitations}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| 制限事項 | 詳細 |
|-----------|--------|
| Cucumber のリーフステップの再実行 | Cucumber の `--name` フィルターはシナリオを対象とし、個々の Gherkin ステップは対象としません。Cucumber では、ダッシュボードのステップごとの再実行は無効になります。 |
| ヘッドレスモードの注意点 | `headless: true` は `--headless=old` を注入します。`--headless=new` ではスクリーンキャストの CDP フレームがすべて真っ黒になります。 |
| 初期ビューポート | ダッシュボードのスナップショット iframe は、最初のナビゲーションが完了してブラウザー側のコレクターが実際のビューポートを報告するまで、1280×800 にフォールバックします。 |
| 並列ワーカー | Jest/Vitest のワーカープロセスはそれぞれプラグインを読み込み、別々の実行として報告するため、ダッシュボードは最新のワーカーの状態のみを保持します。1 つのダッシュボードで実行するには、直列で実行（`--runInBand`）してください。 |
| ライブモードでの Safari | Safari は合成された入力を最前面のウィンドウにのみ配信し、それでも成功を報告するため、別のウィンドウが前面にある間に発行された入力はどこにも届きません。Safari では、プラグインはダッシュボードをブラウザーの背後に開き、要素のクリック、キー入力、クリア、送信の前にセッション自身のウィンドウを前面に出します。トレースモードはウィンドウを開かないため影響を受けません。 |

</TabItem>
<TabItem value="python" label="Python">

| 制限事項 | 詳細 |
|-----------|--------|
| テストごとのスクリーンショット、動画、Allure 添付なし | テストごとの**トレースアーカイブ**はサポートされています（`--devtools-trace-granularity test`）が、JavaScript アダプターのテストごとの `screenshot` と `video` オプション、およびインラインの `allure-js-commons` 添付に相当するものは Python にはありません。アーカイブがアーティファクトです。 |
| リトライを考慮した保持は機能低下する | `retain-on-first-failure`、`on-first-retry`、`on-all-retries`、`retain-on-failure-and-retries` は受け付けられますが、`retain-on-failure` とまったく同じ動作をします。送信される内容に試行番号が含まれないため、リトライされたテストは自身の以前の結果を上書きします。バックエンドはこの機能低下をログに出力します。 |
| すべてのモードで Node が必要 | バックエンドは Node アプリケーションであり、ページコレクターを配信し、イベントストリームを運び、トレースアーカイブを構築します。そのため、ウィンドウが開かないトレースモードでも Node.js 22.23.4+、24.22.1+ または 26.15.1+ が必要です。アダプターが自動的にそれを探すか起動します。 |
| ブラウザーのオプションはユーザーが管理 | `headless` オプションはありません。通常どおり、selenium 自身の `Options` オブジェクトで Chrome を設定してください。 |
| ライブモードの動画には ffmpeg が必要 | `PATH` 上に `ffmpeg` がない場合、`.webm` のエンコードはエラーではなく警告とともにスキップされます。トレースモードは何もエンコードせず、フレームはフィルムストリップに入るため、ffmpeg は一切不要です。 |

</TabItem>
</Tabs>