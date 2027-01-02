---
id: record
title: 录制测试
description: "使用 Chrome DevTools Recorder 录制用户流程，并将其导出为 WebdriverIO 测试。"
---

Chrome DevTools 有一个 _Recorder_（录制器）面板，允许用户在 Chrome 中录制和回放自动化步骤。这些步骤可以[通过扩展程序导出为 WebdriverIO 测试](https://chrome.google.com/webstore/detail/webdriverio-chrome-record/pllimkccefnbmghgcikpjkmmcadeddfn?hl=en)，使编写测试变得非常简单。

## 什么是 Chrome DevTools Recorder {#what-is-chrome-devtools-recorder}

[Chrome DevTools Recorder](https://developer.chrome.com/docs/devtools/recorder/) 是一个工具，它允许你直接在浏览器中录制和回放测试操作，还可以将其导出为 JSON（或导出为 e2e 测试），并测量测试性能。

该工具简单直观，而且由于它内置于浏览器中，我们无需切换上下文，也无需处理任何第三方工具，非常方便。

## 如何使用 Chrome DevTools Recorder 录制测试 {#how-to-record-a-test-with-chrome-devtools-recorder}

如果你使用的是最新版 Chrome，Recorder 已经安装好并可以直接使用。只需打开任意网站，点击右键并选择 _"检查"_。在 DevTools 中，你可以按 `CMD/Control` + `Shift` + `p` 并输入 _"Show Recorder"_ 来打开 Recorder。

![Chrome DevTools Recorder](/img/recorder/recorder.png)

要开始录制用户旅程，点击 _"Start new recording"_，为你的测试命名，然后使用浏览器录制你的测试：

![Chrome DevTools Recorder](/img/recorder/demo.gif)

下一步，点击 _"Replay"_ 检查录制是否成功以及是否实现了你想要的操作。如果一切正常，点击[导出](https://developer.chrome.com/docs/devtools/recorder/reference/#recorder-extension)图标并选择 _"Export as a WebdriverIO Test Script"_：

只有在安装了 [WebdriverIO Chrome Recorder](https://chrome.google.com/webstore/detail/webdriverio-chrome-record/pllimkccefnbmghgcikpjkmmcadeddfn) 扩展程序后，_"Export as a WebdriverIO Test Script"_ 选项才可用。


![Chrome DevTools Recorder](/img/recorder/export.gif)

就是这样！

## 导出录制 {#export-recording}

如果你将流程导出为 WebdriverIO 测试脚本，它会下载一个脚本，你可以将其复制粘贴到你的测试套件中。例如，上面的录制结果如下所示：

```ts
describe("My WebdriverIO Test", function () {
  it("tests My WebdriverIO Test", function () {
    await browser.setWindowSize(1026, 688)
    await browser.url("https://webdriver.io/")
    await browser.$("#__docusaurus > div.main-wrapper > header > div").click()
    await browser.$("#__docusaurus > nav > div.navbar__inner > div:nth-child(1) > a:nth-child(3)").click()rec
    await browser.$("#__docusaurus > div.main-wrapper.docs-wrapper.docs-doc-page > div > aside > div > nav > ul > li:nth-child(4) > div > a").click()
    await browser.$("#__docusaurus > div.main-wrapper.docs-wrapper.docs-doc-page > div > aside > div > nav > ul > li:nth-child(4) > ul > li:nth-child(2) > a").click()
    await browser.$("#__docusaurus > nav > div.navbar__inner > div.navbar__items.navbar__items--right > div.searchBox_qEbK > button > span.DocSearch-Button-Container > span").click()
    await browser.$("#docsearch-input").setValue("click")
    await browser.$("#docsearch-item-0 > a > div > div.DocSearch-Hit-content-wrapper > span").click()
  });
});
```

请务必重新检查部分定位器，必要时将其替换为更可靠的[选择器类型](/docs/selectors)。你也可以将流程导出为 JSON 文件，并使用 [`@wdio/chrome-recorder`](https://github.com/webdriverio/chrome-recorder) 包将其转换为实际的测试脚本。

## 后续步骤 {#next-steps}

你可以使用此流程轻松地为你的应用程序创建测试。Chrome DevTools Recorder 还有各种其他功能，例如：

- [模拟慢速网络](https://developer.chrome.com/docs/devtools/recorder/#simulate-slow-network)或
- [测量测试性能](https://developer.chrome.com/docs/devtools/recorder/#measure)

请务必查看他们的[文档](https://developer.chrome.com/docs/devtools/recorder)。