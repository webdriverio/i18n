---
id: cloudservices
title: 使用云服务
description: "在 Sauce Labs、BrowserStack、TestingBot、TestMu AI（前身为 LambdaTest）、Perfecto 以及其他云服务提供商上运行 WebdriverIO 测试。"
---

在 WebdriverIO 中使用 Sauce Labs、Browserstack、TestingBot、TestMu AI（前身为 LambdaTest）或 Perfecto 等按需服务非常简单。你只需在选项中设置服务的 `user` 和 `key` 即可。

你还可以选择通过设置特定于云服务的 capabilities（例如 `build`）来对测试进行参数化。如果你只想在 Travis 中运行云服务，可以使用 `CI` 环境变量来检查当前是否处于 Travis 中，并相应地修改配置。

```js
// wdio.conf.js
export let config = {...}
if (process.env.CI) {
    config.user = process.env.SAUCE_USERNAME
    config.key = process.env.SAUCE_ACCESS_KEY
}
```

## Sauce Labs {#sauce-labs}

你可以将测试设置为在 [Sauce Labs](https://saucelabs.com) 上远程运行。

唯一的要求是在配置中（由 `wdio.conf.js` 导出或传入 `webdriverio.remote(...)`）将 `user` 和 `key` 设置为你的 Sauce Labs 用户名和访问密钥。

你还可以将任何可选的[测试配置选项](https://docs.saucelabs.com/dev/test-configuration-options/)作为键/值对传入任意浏览器的 capabilities 中。

### Sauce Connect {#sauce-connect}

如果你想针对无法从互联网访问的服务器（例如 `localhost`）运行测试，则需要使用 [Sauce Connect](https://docs.saucelabs.com/secure-connections/#sauce-connect-proxy)。

支持此功能超出了 WebdriverIO 的范围，因此你需要自行启动它。

如果你使用的是 WDIO 测试运行器，请在 `wdio.conf.js` 中下载并配置 [`@wdio/sauce-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-sauce-service)。它可以帮助你运行 Sauce Connect，并提供额外的功能，使你的测试更好地集成到 Sauce 服务中。

### 配合 Travis CI 使用 {#with-travis-ci}

不过，Travis CI [支持](http://docs.travis-ci.com/user/sauce-connect/#Setting-up-Sauce-Connect)在每次测试之前启动 Sauce Connect，因此按照其说明进行操作也是一种选择。

如果你这样做，则必须在每个浏览器的 `capabilities` 中设置 `tunnel-identifier` 测试配置选项。Travis 默认将其设置为 `TRAVIS_JOB_NUMBER` 环境变量。

此外，如果你希望 Sauce Labs 按构建号对测试进行分组，可以将 `build` 设置为 `TRAVIS_BUILD_NUMBER`。

最后，如果你设置了 `name`，它会更改此构建中该测试在 Sauce Labs 中的名称。如果你将 WDIO 测试运行器与 [`@wdio/sauce-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-sauce-service) 结合使用，WebdriverIO 会自动为测试设置合适的名称。

`capabilities` 示例：

```javascript
browserName: 'chrome',
version: '27.0',
platform: 'XP',
'tunnel-identifier': process.env.TRAVIS_JOB_NUMBER,
name: 'integration',
build: process.env.TRAVIS_BUILD_NUMBER
```

### 超时 {#timeouts}

由于你是在远程运行测试，可能需要增加一些超时时间。

你可以通过将 `idle-timeout` 作为测试配置选项传入来更改[空闲超时](https://docs.saucelabs.com/dev/test-configuration-options/#idletimeout)。它控制 Sauce 在关闭连接之前，在两条命令之间等待的时长。

## BrowserStack {#browserstack}

WebdriverIO 还内置了 [Browserstack](https://www.browserstack.com) 集成。

唯一的要求是在配置中（由 `wdio.conf.js` 导出或传入 `webdriverio.remote(...)`）将 `user` 和 `key` 设置为你的 Browserstack automate 用户名和访问密钥。

你还可以将任何可选的[受支持的 capabilities](https://www.browserstack.com/automate/capabilities) 作为键/值对传入任意浏览器的 capabilities 中。如果将 `browserstack.debug` 设置为 `true`，它将录制会话的屏幕录像，这可能会很有帮助。

### 本地测试 {#local-testing}

如果你想针对无法从互联网访问的服务器（例如 `localhost`）运行测试，则需要使用[本地测试](https://www.browserstack.com/local-testing#command-line)。

支持此功能超出了 WebdriverIO 的范围，因此你必须自行启动它。

如果你确实使用本地测试，应在 capabilities 中将 `browserstack.local` 设置为 `true`。

如果你使用的是 WDIO 测试运行器，请在 `wdio.conf.js` 中下载并配置 [`@wdio/browserstack-service`](https://github.com/browserstack/wdio-browserstack-service)。它可以帮助你运行 BrowserStack，并提供额外的功能，使你的测试更好地集成到 BrowserStack 服务中。

### 配合 Travis CI 使用 {#with-travis-ci-1}

如果你想在 Travis 中添加本地测试，必须自行启动它。

以下脚本将下载它并在后台启动。你应该在 Travis 中开始测试之前运行此脚本。

```sh
wget https://www.browserstack.com/browserstack-local/BrowserStackLocal-linux-x64.zip
unzip BrowserStackLocal-linux-x64.zip
./BrowserStackLocal -v -onlyAutomate -forcelocal $BROWSERSTACK_ACCESS_KEY &
sleep 3
```

此外，你可能希望将 `build` 设置为 Travis 构建号。

`capabilities` 示例：

```javascript
browserName: 'chrome',
project: 'myApp',
version: '44.0',
build: `myApp #${process.env.TRAVIS_BUILD_NUMBER}.${process.env.TRAVIS_JOB_NUMBER}`,
'browserstack.local': 'true',
'browserstack.debug': 'true'
```

## TestingBot {#testingbot}

唯一的要求是在配置中（由 `wdio.conf.js` 导出或传入 `webdriverio.remote(...)`）将 `user` 和 `key` 设置为你的 [TestingBot](https://testingbot.com) 用户名和密钥。

你还可以将任何可选的[受支持的 capabilities](https://testingbot.com/support/other/test-options) 作为键/值对传入任意浏览器的 capabilities 中。

### 本地测试 {#local-testing-1}

如果你想针对无法从互联网访问的服务器（例如 `localhost`）运行测试，则需要使用[本地测试](https://testingbot.com/support/other/tunnel)。TestingBot 提供了一个基于 Java 的隧道，使你能够测试无法从互联网访问的网站。

其隧道支持页面包含了设置和运行隧道所需的信息。

如果你使用的是 WDIO 测试运行器，请在 `wdio.conf.js` 中下载并配置 [`@wdio/testingbot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-testingbot-service)。它可以帮助你运行 TestingBot，并提供额外的功能，使你的测试更好地集成到 TestingBot 服务中。

## TestMu AI（前身为 LambdaTest） {#testmu-ai-formerly-lambdatest}

WebdriverIO 同样内置了 [TestMu AI](https://www.testmuai.com/) 集成。

唯一的要求是在配置中（由 `wdio.conf.js` 导出或传入 `webdriverio.remote(...)`）将 `user` 和 `key` 设置为你的 TestMu AI 账户用户名和访问密钥。

你还可以将任何可选的[受支持的 capabilities](https://www.testmuai.com/capabilities-generator/) 作为键/值对传入任意浏览器的 capabilities 中。如果将 `visual` 设置为 `true`，它将录制会话的屏幕录像，这可能会很有帮助。

### 用于本地测试的隧道 {#tunnel-for-local-testing}

如果你想针对无法从互联网访问的服务器（例如 `localhost`）运行测试，则需要使用[本地测试](https://www.testmuai.com/support/docs/testing-locally-hosted-pages/)。

支持此功能超出了 WebdriverIO 的范围，因此你必须自行启动它。

如果你确实使用本地测试，应在 capabilities 中将 `tunnel` 设置为 `true`。

如果你使用的是 WDIO 测试运行器，请在 `wdio.conf.js` 中下载并配置 [`wdio-lambdatest-service`](https://github.com/LambdaTest/wdio-lambdatest-service)。它可以帮助你运行 TestMu AI，并提供额外的功能，使你的测试更好地集成到 TestMu AI 服务中。

### 配合 Travis CI 使用 {#with-travis-ci-2}

如果你想在 Travis 中添加本地测试，必须自行启动它。

以下脚本将下载它并在后台启动。你应该在 Travis 中开始测试之前运行此脚本。

```sh
wget http://downloads.lambdatest.com/tunnel/linux/64bit/LT_Linux.zip
unzip LT_Linux.zip
./LT -user $LT_USERNAME -key $LT_ACCESS_KEY -cui &
sleep 3
```

此外，你可能希望将 `build` 设置为 Travis 构建号。

`capabilities` 示例：

```javascript
platform: 'Windows 10',
browserName: 'chrome',
version: '79.0',
build: `myApp #${process.env.TRAVIS_BUILD_NUMBER}.${process.env.TRAVIS_JOB_NUMBER}`,
'tunnel': 'true',
'visual': 'true'
```

## Perfecto {#perfecto}

在将 wdio 与 [`Perfecto`](https://www.perfecto.io) 一起使用时，你需要为每个用户创建一个安全令牌，并将其添加到 capabilities 结构中（除其他 capabilities 之外），如下所示：

```js
export const config = {
  capabilities: [{
    // ...
    securityToken: "your security token"
  }],
```

此外，你还需要添加云配置，如下所示：

```js
  hostname: "your_cloud_name.perfectomobile.com",
  path: "/nexperience/perfectomobile/wd/hub",
  port: 443,
  protocol: "https",
```

## RobotActions {#robotactions}

[RobotActions](https://robotactions.com) 通过单一端点同时提供真实的 Android 和 iOS 设备以及浏览器节点。它使用 API 令牌而非 `user` 和 `key` 组合进行身份验证。请将令牌作为 bearer 请求头发送：

```js
export const config = {
  protocol: 'https',
  hostname: 'grid.robotactions.com',
  port: 443,
  path: '/',
  headers: {
    Authorization: `Bearer ${process.env.RA_API_TOKEN}`
  },
  capabilities: [{
    browserName: 'chrome'
  }]
}
```

或者，也可以将令牌作为路径前缀传入，grid 会在转发请求之前将其去除：

```js
export const config = {
  protocol: 'https',
  hostname: 'grid.robotactions.com',
  port: 443,
  path: `/t/${process.env.RA_API_TOKEN}/`,
  capabilities: [{
    browserName: 'chrome'
  }]
}
```

对于其他 WebDriver 客户端，grid 还接受嵌入在 URL 中的凭据（`https://user:token@host`），但 WebdriverIO 无法使用这种形式：WebdriverIO 基于 fetch，而 Node.js 会拒绝嵌入在 URL 中的凭据。

要在真实设备上运行，请结合上述任一连接方式，将浏览器作为 Appium capability 传入：

```js
export const config = {
  protocol: 'https',
  hostname: 'grid.robotactions.com',
  port: 443,
  path: '/',
  headers: {
    Authorization: `Bearer ${process.env.RA_API_TOKEN}`
  },
  capabilities: [{
    platformName: 'Android',
    'appium:browserName': 'chrome',
    'appium:automationName': 'UiAutomator2'
  }]
}
```