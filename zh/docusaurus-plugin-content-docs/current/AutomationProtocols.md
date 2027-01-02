---
id: automationProtocols
title: 自动化协议
description: "了解 WebDriver Bidi 和 WebDriver 自动化协议，并选择 WebdriverIO 用于自动化浏览器和设备的协议。"
---

使用 WebdriverIO，在本地或云端运行 E2E 测试时，你可以在多种自动化技术之间进行选择。默认情况下，WebdriverIO 会尝试使用 [WebDriver Bidi](https://w3c.github.io/webdriver-bidi/) 协议启动本地自动化会话。

## WebDriver Bidi 协议 {#webdriver-bidi-protocol}

[WebDriver Bidi](https://w3c.github.io/webdriver-bidi/) 是一种通过双向通信来自动化浏览器的自动化协议。它是 [WebDriver](https://w3c.github.io/webdriver/) 协议的继任者，为各种测试用例提供了更多的内省能力。

该协议目前仍在开发中，将来可能会添加新的原语。所有浏览器厂商都已承诺实现这一 Web 标准，并且许多[原语](https://wpt.fyi/results/webdriver/tests/bidi?label=experimental&label=master&aligned)已经在浏览器中实现。

## WebDriver 协议 {#webdriver-protocol}

> [WebDriver](https://w3c.github.io/webdriver/) 是一种远程控制接口，能够对用户代理进行内省和控制。它提供了一种与平台和语言无关的通信协议，使进程外程序能够远程指示 Web 浏览器的行为。

WebDriver 协议旨在从用户的角度自动化浏览器，这意味着用户能做的一切，你都可以通过浏览器实现。它提供了一组命令，对与应用程序的常见交互（例如导航、点击或读取元素状态）进行了抽象。由于它是一项 Web 标准，因此得到了所有主流浏览器厂商的良好支持，并且还被用作使用 [Appium](http://appium.io) 进行移动端自动化的底层协议。

要使用此自动化协议，你需要一个代理服务器来转换所有命令，并在目标环境（即浏览器或移动应用）中执行它们。

对于浏览器自动化，代理服务器通常是浏览器驱动程序。所有浏览器都有可用的驱动程序：

- Chrome – [ChromeDriver](http://chromedriver.chromium.org/downloads)
- Firefox – [Geckodriver](https://github.com/mozilla/geckodriver/releases)
- Microsoft Edge – [Edge Driver](https://developer.microsoft.com/en-us/microsoft-edge/tools/webdriver/)
- Internet Explorer – [InternetExplorerDriver](https://github.com/SeleniumHQ/selenium/wiki/InternetExplorerDriver)
- Safari – [SafariDriver](https://developer.apple.com/documentation/webkit/testing_with_webdriver_in_safari)

对于任何类型的移动端自动化，你都需要安装并设置 [Appium](http://appium.io)。它允许你使用相同的 WebdriverIO 配置来自动化移动端（iOS/Android）甚至桌面端（macOS/Windows）应用程序。

还有许多服务允许你在云端大规模运行自动化测试。你无需在本地设置所有这些驱动程序，只需与云端的这些服务（例如 [Sauce Labs](https://saucelabs.com)）通信，并在其平台上查看结果即可。测试脚本与自动化环境之间的通信如下所示：

```mermaid
flowchart LR
    Script["Test script"] <--> Driver["Browser driver or Appium"]
    Driver <--> Network["Local network or Internet"]
    Network <--> Target["Browser or device"]
```