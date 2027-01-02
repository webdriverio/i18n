---
id: getting-started
title: はじめに
description: "WebdriverIO DevTools をインストールし、ライブモードまたはトレースモードで最初のテストを実行して、DOM、スクリーンショット、ネットワーク、コンソール出力を再生します。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

WebdriverIO DevTools は、エンドツーエンドのブラウザテストに、自動化の実行・デバッグ・検査のための開発者ツール UI を提供します。DOM リプレイ、コマンドごとのスクリーンショット、ネットワークとコンソールのキャプチャ、セッションのスクリーンキャストなどの機能を備えています。DevTools には 2 つのモードがあります。**ライブモード**では、テストの実行中にインタラクティブな[ダッシュボード](/docs/devtools/dashboard)がブラウザウィンドウで開き、テストをリアルタイムで確認したり再実行したりできます。**トレースモード**では UI を使用せず、ポータブルでオフラインの[トレースアーティファクト](/docs/devtools/wdio/trace-mode)（`trace.zip`）を書き出します。これは後で `show-trace` プレーヤーで開くことができ、CI に最適です。このページではライブモードをすぐに使い始める方法を紹介します。トレースモードはオプションを 1 つ変えるだけで利用できます。

## インストールと最初の実行 {#install--first-run}

使用するアダプターを選んでインストールし、以下の最小限の設定を追加してください。いつもどおりテストを実行すると、DevTools ダッシュボードが新しいブラウザウィンドウで自動的に開きます。

<Tabs
defaultValue="wdio"
values={[
{label: 'WebdriverIO', value: 'wdio'},
{label: 'Selenium', value: 'selenium'},
{label: 'Nightwatch', value: 'nightwatch'},
{label: 'Python', value: 'python'},
]}
>
<TabItem value="wdio">

サービスをインストールします：

```sh
npm install @wdio/devtools-service --save-dev
```

テストランナーの設定に追加します：

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

通常どおり WebdriverIO テストを実行してください。DevTools UI が自動的に開き、テストの可視化がすぐに始まります。

</TabItem>
<TabItem value="selenium">

Mocha、Jest、Cucumber、またはプレーンな `node` スクリプトで動作します。プラグインがランナーを自動検出します。インストールします：

```bash
npm install @wdio/selenium-devtools
```

テストファイルの先頭に import を 1 つと `configure` の呼び出しを 1 つ追加します（Mocha の例）：

```js
// tests/example.test.js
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

  it('loads example.com', async function () {
    await driver.get('https://example.com')
    await driver.wait(until.elementLocated(By.css('h1')), 10000)
  })
})
```

実行すると、DevTools UI が新しい Chrome ウィンドウで開きます：

```bash
mocha --timeout 60000 tests/example.test.js
```

Jest、Cucumber、プレーンな Node のセットアップについては [Selenium ページ](/docs/devtools/selenium)を参照してください。

</TabItem>
<TabItem value="nightwatch">

アダプターをインストールします：

```bash
npm install @wdio/nightwatch-devtools
```

`globals` を介して Nightwatch の設定に組み込みます。テストファイルの変更は不要です：

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // ネットワークリクエストのキャプチャに必要
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

通常どおりテストを実行してください。DevTools UI が自動的に開きます：

```bash
nightwatch
```

Cucumber/BDD のセットアップについては [Nightwatch ページ](/docs/devtools/nightwatch)を参照してください。

</TabItem>
<TabItem value="python">

Python 3.10 以上、`selenium>=4.44`、および `PATH` 上の Node.js 22.23.4 以上、24.22.1 以上、または 26.15.1 以上が必要です（ダッシュボードのバックエンドは Node アプリケーションです）。アダプターをインストールし、続いてバックエンドを一度だけインストールします：

```bash
pip install selenium-devtools-py
selenium-devtools install-backend
```

pytest では、テストファイルに何も追加する必要はありません。フラグでキャプチャを有効にします：

```bash
pytest --devtools tests/          # ライブダッシュボード
pytest --devtools-trace tests/    # 代わりにトレースアーカイブを書き出す
```

プレーンなスクリプト、ini オプション、環境変数については、[Selenium ページ](/docs/devtools/selenium)の Python タブを参照してください。

</TabItem>
</Tabs>

## 次のステップ {#next-steps}

- **失敗したテストをデバッグする**：[WebdriverIO](/docs/devtools/debug-webdriverio-tests)、[Selenium](/docs/devtools/debug-selenium-tests)、[Nightwatch](/docs/devtools/debug-nightwatch-tests) 向けの、ローカル環境および CI でのステップバイステップガイド。
- **[トレースモード](/docs/devtools/wdio/trace-mode)** — `mode: 'trace'` を設定すると UI を使用せず、CI 向けにポータブルでオフラインのトレースアーティファクトを生成します。
- **[設定リファレンス](/docs/devtools/reference)**：すべてのアダプターにわたる全オプション。
- **[モバイルテスト](/docs/devtools/mobile)**：Appium セッションをキャプチャします。
- **フレームワーク** — アダプターごとの詳細ガイド：[WebdriverIO](/docs/devtools/wdio)、[Selenium](/docs/devtools/selenium)、[Nightwatch](/docs/devtools/nightwatch)。