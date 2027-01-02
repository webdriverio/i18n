---
id: proxy
title: 代理设置
description: "通过代理路由请求，可以是测试与驱动程序之间的请求，也可以是浏览器与互联网之间的请求。"
---

你可以通过代理隧道传输两种不同类型的请求：

- 测试脚本与浏览器驱动程序（或 WebDriver 端点）之间的连接
- 浏览器与互联网之间的连接

## 驱动程序与测试之间的代理 {#proxy-between-driver-and-test}

如果你的公司为所有出站请求设置了企业代理（例如 `http://my.corp.proxy.com:9090`），你有两种方式可以配置 WebdriverIO 使用该代理：

### 选项 1：使用环境变量（推荐） {#option-1-using-environment-variables-recommended}

从 WebdriverIO v9.12.0 开始，你只需设置标准的代理环境变量即可：

```bash
export HTTP_PROXY=http://my.corp.proxy.com:9090
export HTTPS_PROXY=http://my.corp.proxy.com:9090
# 可选：对某些主机绕过代理
export NO_PROXY=localhost,127.0.0.1,.internal.domain
```

然后像往常一样运行测试即可。WebdriverIO 会自动使用这些环境变量进行代理配置。

### 选项 2：使用 undici 的 setGlobalDispatcher {#option-2-using-undicis-setglobaldispatcher}

如果需要更高级的代理配置，或者需要以编程方式进行控制，可以使用 undici 的 `setGlobalDispatcher` 方法：

#### 安装 undici {#install-undici}

```bash npm2yarn
npm install undici@8 --save-dev
```

从 v10 开始，WebdriverIO 使用 `undici` 8。它无法识别由 `undici` 6 或低于 7.27 版本的 `undici` 7 设置的 dispatcher：此时其请求会绕过代理，且不会报错。

#### 在配置文件中添加 undici setGlobalDispatcher {#add-undici-setglobaldispatcher-to-your-config-file}

在配置文件顶部添加以下 require 语句。

```js title="wdio.conf.js"
import { setGlobalDispatcher, ProxyAgent } from 'undici';

const dispatcher = new ProxyAgent({ uri: new URL(process.env.https_proxy || 'http://my.corp.proxy.com:9090').toString() });
setGlobalDispatcher(dispatcher);

export const config = {
    // ...
}
```

有关配置代理的更多信息，请参阅[此处](https://github.com/nodejs/undici/blob/main/docs/docs/api/ProxyAgent.md)。

### 我应该使用哪种方法？ {#which-method-should-i-use}

- **使用环境变量**：如果你想要一种简单、标准的方式，能够跨不同工具使用且无需修改代码。
- **使用 setGlobalDispatcher**：如果你需要高级代理功能，例如自定义身份验证、针对不同环境使用不同的代理配置，或者希望以编程方式控制代理行为。

这两种方法都得到完全支持，WebdriverIO 会首先检查全局 dispatcher，然后再回退到环境变量。

### Sauce Connect Proxy {#sauce-connect-proxy}

如果你使用 [Sauce Connect Proxy](https://docs.saucelabs.com/secure-connections/sauce-connect-5)，请通过以下方式启动它：

```sh
sc -u $SAUCE_USERNAME -k $SAUCE_ACCESS_KEY --no-autodetect -p http://my.corp.proxy.com:9090
```

## 浏览器和驱动程序下载的代理 {#proxy-for-browser-and-driver-downloads}

当所需的浏览器和驱动程序尚未安装时，WebdriverIO 会自动下载它们。

- **Geckodriver 和 Edgedriver** 的下载使用 `HTTPS_PROXY`、`HTTP_PROXY` 和 `NO_PROXY`。通过 `setGlobalDispatcher` 设置的 dispatcher 优先于这些变量。
- **Chrome、Chromium、Firefox 和 Chromedriver** 的下载仅在满足以下任一条件时才会使用 `HTTPS_PROXY`、`HTTP_PROXY` 和 `NO_PROXY`：
  - 你的项目中已安装 `proxy-agent` 包：

    ```bash
    npm install --save-dev proxy-agent
    ```

  - Node.js 启用了其内置的代理支持运行：

    ```bash
    NODE_USE_ENV_PROXY=1 npx wdio run ./wdio.conf.ts
    ```

  WebdriverIO 不会为你安装 `proxy-agent`，因为其依赖树中存在尚无修复的安全公告。当设置了代理变量但上述两个选项均未启用时，WebdriverIO 会在首次下载前记录一条警告。

## 浏览器与互联网之间的代理 {#proxy-between-browser-and-internet}

为了隧道传输浏览器与互联网之间的连接，你可以设置一个代理，这在（例如）使用 [BrowserMob Proxy](https://github.com/lightbody/browsermob-proxy) 等工具捕获网络信息和其他数据时非常有用。

`proxy` 参数可以通过标准 capabilities 按以下方式应用：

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

更多信息，请参阅 [WebDriver 规范](https://w3c.github.io/webdriver/#proxy)。