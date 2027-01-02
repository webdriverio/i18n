---
id: macos
title: MacOS
description: "借助 Appium 和 Mac2 驱动，使用 WebdriverIO 自动化原生 macOS 应用程序，从项目设置向导开始。"
---

WebdriverIO 可以使用 [Appium](https://appium.io/) 自动化任意 MacOS 应用程序。您只需在系统上安装 [XCode](https://developer.apple.com/xcode/)，将 Appium 和 [Mac2 Driver](https://appium.github.io/appium-mac2-driver/) 作为依赖项安装，并设置正确的 capabilities 即可。

## 入门 {#getting-started}

要创建一个新的 WebdriverIO 项目，请运行：

```sh
npm create wdio@latest ./
```

安装向导将引导您完成整个过程。当它询问您想要进行哪种类型的测试时，请确保选择 _"Desktop Testing - of MacOS Applications"_。之后只需保留默认设置，或根据您的偏好进行修改。

配置向导将安装所有必需的 Appium 包，并创建一个 `wdio.conf.js` 或 `wdio.conf.ts` 文件，其中包含在 MacOS 上进行测试所需的配置。如果您同意自动生成一些测试文件，则可以通过 `npm run wdio` 运行您的第一个测试。

<CreateMacOSProjectAnimation />

就是这样 🎉

## 示例 {#example}

下面是一个简单测试的示例，它打开计算器应用程序，进行一次计算并验证其结果：

```js
describe('My Login application', () => {
    it('should set a text to a text view', async function () {
        await $('//XCUIElementTypeButton[@label="seven"]').click()
        await $('//XCUIElementTypeButton[@label="multiply"]').click()
        await $('//XCUIElementTypeButton[@label="six"]').click()
        await $('//XCUIElementTypeButton[@title="="]').click()
        await expect($('//XCUIElementTypeStaticText[@label="main display"]')).toHaveText('42')
    });
})
```

__注意：__ 由于将 `'appium:bundleId': 'com.apple.calculator'` 定义为 capability 选项，计算器应用程序在会话开始时已自动打开。您可以在会话期间随时切换应用程序。

## 更多信息 {#more-information}

有关在 MacOS 上进行测试的具体细节，我们建议您查看 [Appium Mac2 Driver](https://appium.github.io/appium-mac2-driver/) 项目。