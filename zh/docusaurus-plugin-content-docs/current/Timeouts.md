---
id: timeouts
title: 超时
description: "配置 WebDriver 会话超时、WebdriverIO waitfor 超时以及测试框架超时，以保持测试的可靠性。"
---

WebdriverIO 中的每个命令都是一个异步操作。请求会被发送到 Selenium 服务器（或像 [Sauce Labs](https://saucelabs.com) 这样的云服务），当操作完成或失败后，其响应中会包含结果。

因此，时间是整个测试过程中至关重要的因素。当某个操作依赖于另一个操作的状态时，你需要确保它们以正确的顺序执行。在处理这些问题时，超时起着重要的作用。

<LiteYouTubeEmbed
    id="5oI37h4qxEw"
    title="Timeouts"
/>

## WebDriver 超时 {#webdriver-timeouts}

### 会话脚本超时 {#session-script-timeout}

会话有一个关联的会话脚本超时，它指定了等待异步脚本运行的时间。除非另有说明，否则为 30 秒。你可以这样设置此超时：

```js
await browser.setTimeout({ 'script': 60000 })
await browser.execute(async () => {
    console.log('this should not fail')
    await new Promise((resolve) => setTimeout(resolve, 59000))
})
```

### 会话页面加载超时 {#session-page-load-timeout}

会话有一个关联的会话页面加载超时，它指定了等待页面加载完成的时间。除非另有说明，否则为 300,000 毫秒。

你可以这样设置此超时：

```js
await browser.setTimeout({ 'pageLoad': 10000 })
```

> `pageLoad` 是 WebDriver [超时](https://www.w3.org/TR/webdriver/#set-timeouts)的名称。WebdriverIO v10 仅接受该键。

### 会话隐式等待超时 {#session-implicit-wait-timeout}

会话有一个关联的会话隐式等待超时。它指定了在使用 [`findElement`](/docs/api/webdriver#findelement) 或 [`findElements`](/docs/api/webdriver#findelements) 命令（在使用或不使用 WDIO 测试运行器运行 WebdriverIO 时，分别对应 [`$`](/docs/api/browser/$) 或 [`$$`](/docs/api/browser/$$)）定位元素时，隐式元素定位策略的等待时间。除非另有说明，否则为 0 毫秒。

你可以通过以下方式设置此超时：

```js
await browser.setTimeout({ 'implicit': 5000 })
```

## WebdriverIO 相关超时 {#webdriverio-related-timeouts}

### `WaitFor*` 超时 {#waitfor-timeout}

WebdriverIO 提供了多个命令来等待元素达到某种状态（例如启用、可见、存在）。这些命令接受一个选择器参数和一个超时数值，用于决定实例应等待该元素达到该状态的时长。`waitforTimeout` 选项允许你为所有 `waitFor*` 命令设置全局超时，这样你就不需要一遍又一遍地设置相同的超时。_（注意小写的 `f`！）_

```js
// wdio.conf.js
export const config = {
    // ...
    waitforTimeout: 5000,
    // ...
}
```

在你的测试中，现在可以这样做：

```js
const myElem = await $('#myElem')
await myElem.waitForDisplayed()

// 如果需要，你也可以覆盖默认超时
await myElem.waitForDisplayed({ timeout: 10000 })
```

### 被页面移除的元素 {#an-element-that-the-page-removed}

当页面移除或重新渲染某个元素时，WebdriverIO 会通过其选择器重新查找该元素，并最多等待 `waitforTimeout`。如果元素存在，命令将在其上运行。如果不存在，命令将失败并报错：

- `message`：`Can't call <command> on element with selector "<selector>" because element wasn't found`（对于 `$$()` 的某一项：`… "<selector>" at index <n> …`；对于被移除的父元素：消息与父元素相关）
- `cause`：驱动程序的过期元素引用（stale element reference）错误

`waitUntil` 和 `waitForEnabled` 会以它们自己的错误失败，并将此错误作为 `cause`。被移除元素的 `isDisplayed` 和 `isExisting` 不会等待：它们返回 `false`。对于被移除父元素的子元素，它们会等待，并以此错误失败。

```ts title="test/specs/removed.e2e.ts"
import { $, browser, expect } from '@wdio/globals'

describe('a removed element', () => {
    it('gives the error of an element that was not found again', async () => {
        await browser.url('https://webdriver.io')
        const title = await $('h1')
        await browser.execute(() => document.querySelectorAll('h1').forEach((h1) => h1.remove()))

        const error = await title.getText().then(() => null, (err: Error) => err)
        expect(error?.message).toContain('because element wasn\'t found')
    })
})
```

## 框架相关超时 {#framework-related-timeouts}

你与 WebdriverIO 一起使用的测试框架必须处理超时，尤其是因为一切都是异步的。它可以确保在出现问题时测试过程不会卡住。

默认情况下，超时为 10 秒，这意味着单个测试的耗时不应超过该时间。

Mocha 中的单个测试如下所示：

```js
it('should login into the application', async () => {
    await browser.url('/login')

    const form = await $('form')
    const username = await $('#username')
    const password = await $('#password')

    await username.setValue('userXY')
    await password.setValue('******')
    await form.submit()

    expect(await browser.getTitle()).to.be.equal('Admin Area')
})
```

在 Cucumber 中，超时适用于单个步骤定义。但是，如果你的测试耗时超过默认值而需要增加超时，则需要在框架选项中进行设置。

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
    {label: 'Cucumber', value: 'cucumber'}
  ]
}>
<TabItem value="mocha">

```js
// wdio.conf.js
export const config = {
    // ...
    framework: 'mocha',
    mochaOpts: {
        timeout: 20000
    },
    // ...
}
```

</TabItem>
<TabItem value="jasmine">

```js
// wdio.conf.js
export const config = {
    // ...
    framework: 'jasmine',
    jasmineOpts: {
        defaultTimeoutInterval: 20000
    },
    // ...
}
```

</TabItem>
<TabItem value="cucumber">

```js
// wdio.conf.js
export const config = {
    // ...
    framework: 'cucumber',
    cucumberOpts: {
        timeout: 20000
    },
    // ...
}
```

</TabItem>
</Tabs>

### Mocha 超时与 WebdriverIO 钩子 {#mocha-timeouts-and-the-webdriverio-hooks}

Mocha 测试或钩子可以通过 `this.timeout(ms)` 更改自身的超时。请使用 `function` 而不是箭头函数，以便获取 `this`。WebdriverIO 会跟随此更改，包括 `this.timeout(0)`，它会关闭超时。使用 `mochaOpts.parallelMode` 时，只有 `mochaOpts.timeout` 生效：在测试或钩子中调用 `this.timeout()` 会抛出错误，而套件的超时或 `it(...).timeout()` 的超时会被忽略，并给出警告。请参阅[在单个 Spec 文件中并行测试](./ParallelTests.md#hooks-and-timeouts)。

测试的超时包含其 `beforeTest` 钩子的时间，因为 Mocha 会在该钩子之前启动计时器。使用 WebdriverIO 的[重试选项](./Retry.md#rerun-single-tests-in-jasmine-or-mocha)时，一个测试的所有尝试共享同一个超时。

当测试或钩子超时时，WebdriverIO 会在 Mocha 开始下一个测试之前运行 `afterTest`（或 `afterHook`），因此该钩子不会与下一个测试同时运行。Mocha 会为这些钩子最多再等待一个测试超时的时长。