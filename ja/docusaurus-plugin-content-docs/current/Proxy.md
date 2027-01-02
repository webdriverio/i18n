---
id: proxy
title: プロキシ設定
description: "テストとドライバー間、またはブラウザとインターネット間のリクエストをプロキシ経由でルーティングします。"
---

2種類のリクエストをプロキシ経由でトンネリングすることができます：

- テストスクリプトとブラウザドライバー（またはWebDriverエンドポイント）間の接続
- ブラウザとインターネット間の接続

## ドライバーとテスト間のプロキシ {#proxy-between-driver-and-test}

会社にすべての送信リクエスト用の企業プロキシ（例：`http://my.corp.proxy.com:9090`）がある場合、WebdriverIOがそのプロキシを使用するように設定する方法は2つあります：

### オプション1：環境変数を使用する（推奨） {#option-1-using-environment-variables-recommended}

WebdriverIO v9.12.0以降では、標準のプロキシ環境変数を設定するだけで済みます：

```bash
export HTTP_PROXY=http://my.corp.proxy.com:9090
export HTTPS_PROXY=http://my.corp.proxy.com:9090
# Optional: bypass proxy for certain hosts
export NO_PROXY=localhost,127.0.0.1,.internal.domain
```

その後、通常どおりテストを実行します。WebdriverIOはこれらの環境変数を自動的にプロキシ設定に使用します。

### オプション2：undiciのsetGlobalDispatcherを使用する {#option-2-using-undicis-setglobaldispatcher}

より高度なプロキシ設定が必要な場合や、プログラムで制御する必要がある場合は、undiciの`setGlobalDispatcher`メソッドを使用できます：

#### undiciのインストール {#install-undici}

```bash npm2yarn
npm install undici@8 --save-dev
```

v10以降、WebdriverIOは`undici` 8を使用しています。`undici` 6、または7.27より古い`undici` 7で設定されたディスパッチャーは認識されません。その場合、リクエストはエラーなしにプロキシをスキップします。

#### 設定ファイルにundiciのsetGlobalDispatcherを追加する {#add-undici-setglobaldispatcher-to-your-config-file}

設定ファイルの先頭に次のrequire文を追加します。

```js title="wdio.conf.js"
import { setGlobalDispatcher, ProxyAgent } from 'undici';

const dispatcher = new ProxyAgent({ uri: new URL(process.env.https_proxy || 'http://my.corp.proxy.com:9090').toString() });
setGlobalDispatcher(dispatcher);

export const config = {
    // ...
}
```

プロキシの設定に関する詳細情報は[こちら](https://github.com/nodejs/undici/blob/main/docs/docs/api/ProxyAgent.md)で確認できます。

### どの方法を使用すべきか？ {#which-method-should-i-use}

- **環境変数を使用する**：さまざまなツール間で機能し、コードの変更を必要としない、シンプルで標準的なアプローチを求める場合。
- **setGlobalDispatcherを使用する**：カスタム認証、環境ごとに異なるプロキシ設定などの高度なプロキシ機能が必要な場合や、プロキシの動作をプログラムで制御したい場合。

どちらの方法も完全にサポートされており、WebdriverIOはまずグローバルディスパッチャーを確認し、なければ環境変数にフォールバックします。

### Sauce Connect Proxy {#sauce-connect-proxy}

[Sauce Connect Proxy](https://docs.saucelabs.com/secure-connections/sauce-connect-5)を使用する場合は、次のように起動します：

```sh
sc -u $SAUCE_USERNAME -k $SAUCE_ACCESS_KEY --no-autodetect -p http://my.corp.proxy.com:9090
```

## ブラウザとドライバーのダウンロード用プロキシ {#proxy-for-browser-and-driver-downloads}

WebdriverIOは、必要なブラウザとドライバーがまだインストールされていない場合、それらをダウンロードします。

- **GeckodriverとEdgedriver**のダウンロードは`HTTPS_PROXY`、`HTTP_PROXY`、`NO_PROXY`を使用します。`setGlobalDispatcher`で設定されたディスパッチャーは、これらの変数よりも優先されます。
- **Chrome、Chromium、Firefox、Chromedriver**のダウンロードは、次のいずれかに該当する場合にのみ`HTTPS_PROXY`、`HTTP_PROXY`、`NO_PROXY`を使用します：
  - プロジェクトに`proxy-agent`パッケージがインストールされている：

    ```bash
    npm install --save-dev proxy-agent
    ```

  - Node.jsが組み込みのプロキシサポートを有効にして実行されている：

    ```bash
    NODE_USE_ENV_PROXY=1 npx wdio run ./wdio.conf.ts
    ```

  WebdriverIOは`proxy-agent`を自動的にインストールしません。その依存関係ツリーに修正されていないセキュリティアドバイザリが存在するためです。プロキシ変数が設定されていて、どちらのオプションも有効になっていない場合、WebdriverIOは最初のダウンロードの前に警告をログに出力します。

## ブラウザとインターネット間のプロキシ {#proxy-between-browser-and-internet}

ブラウザとインターネット間の接続をトンネリングするために、プロキシを設定することができます。これは、例えば[BrowserMob Proxy](https://github.com/lightbody/browsermob-proxy)のようなツールでネットワーク情報やその他のデータをキャプチャする際に役立ちます。

`proxy`パラメータは、標準のcapabilitiesを介して次のように適用できます：

```js title="wdio.conf.js"
export const config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        // ...
        proxy: {
            proxyType: "manual",
            httpProxy: "corporate.proxy:8080",
            socksUsername: "codeceptjs",
            socksPassword: "secret",
            noProxy: "127.0.0.1,localhost"
        },
        // ...
    }],
    // ...
}
```

詳細については、[WebDriver仕様](https://w3c.github.io/webdriver/#proxy)を参照してください。