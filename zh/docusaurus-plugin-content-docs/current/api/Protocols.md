---
id: protocols
title: 协议命令
description: 介绍 WebdriverIO 所使用的各种自动化协议，包括 WebDriver、WebDriver Bidi、Appium、Chromium、Firefox、Sauce Labs 和 Selenium Standalone。
---

WebdriverIO 是一个自动化框架，它依赖多种自动化协议来控制远程代理，例如浏览器、移动设备或电视。根据远程设备的不同，会使用不同的协议。这些命令会根据远程服务器（例如浏览器驱动程序）提供的会话信息，被分配给 [Browser](/docs/api/browser) 或 [Element](/docs/api/element) 对象。

在内部，WebdriverIO 几乎在与远程代理的所有交互中都使用协议命令。不过，分配给 [Browser](/docs/api/browser) 或 [Element](/docs/api/element) 对象的附加命令简化了 WebdriverIO 的使用。例如，使用协议命令获取元素文本的代码如下：

```js
const searchInput = await browser.findElement('css selector', '#lst-ib')
await client.getElementText(searchInput['element-6066-11e4-a52e-4f735466cecf'])
```

使用 [Browser](/docs/api/browser) 或 [Element](/docs/api/element) 对象的便捷命令，可以将其简化为：

```js
$('#lst-ib').getText()
```

以下部分将逐一介绍各个协议。

## WebDriver 协议 {#webdriver-protocol}

[WebDriver](https://w3c.github.io/webdriver/#elements) 协议是一种用于浏览器自动化的 Web 标准。与其他一些 E2E 工具不同，它保证自动化可以在用户实际使用的浏览器上进行，例如 Firefox、Safari 和 Chrome，以及 Edge 等基于 Chromium 的浏览器，而不仅仅是在浏览器引擎（例如 WebKit）上进行，这两者之间差异很大。

与 [Chrome DevTools](https://w3c.github.io/webdriver/#elements) 等调试协议相比，使用 WebDriver 协议的优势在于，它拥有一组特定的命令，能够以相同的方式在所有浏览器上与浏览器进行交互，从而降低测试不稳定的可能性。此外，该协议还可以借助 [Sauce Labs](https://saucelabs.com/)、[BrowserStack](https://www.browserstack.com/) 及[其他](https://github.com/christian-bromann/awesome-selenium#cloud-services)云服务商实现大规模扩展。

## WebDriver Bidi 协议 {#webdriver-bidi-protocol}

[WebDriver Bidi](https://w3c.github.io/webdriver-bidi/) 协议是该协议的第二代，目前大多数浏览器厂商正在进行相关开发工作。与其前代相比，该协议支持框架与远程设备之间的双向通信（因此得名"Bidi"）。此外，它还引入了额外的原语，以便更好地对浏览器进行内省，从而更好地在浏览器中自动化现代 Web 应用程序。

由于该协议目前仍在开发中，随着时间推移，将会添加更多功能并获得浏览器的支持。如果您使用 WebdriverIO 的便捷命令，则对您来说不会有任何变化。一旦这些新的协议功能可用并在浏览器中得到支持，WebdriverIO 就会立即使用它们。

## Appium {#appium}

[Appium](https://appium.io/) 项目提供了对移动设备、桌面设备以及其他各类物联网设备进行自动化的能力。WebDriver 专注于浏览器和 Web，而 Appium 的愿景是使用相同的方法来自动化任意设备。除了 WebDriver 定义的命令外，它还有一些特殊命令，这些命令通常特定于被自动化的远程设备。对于移动测试场景，当您希望为 Android 和 iOS 应用编写并运行相同的测试时，这是理想的选择。

根据 Appium [文档](https://appium.github.io/appium.io/docs/en/about-appium/intro/?lang=en)，它的设计旨在满足移动自动化需求，并遵循以下四条原则所概述的理念：

- 您不必为了自动化而重新编译应用或以任何方式修改它。
- 您不应被锁定在特定的语言或框架中来编写和运行测试。
- 在自动化 API 方面，移动自动化框架不应重新发明轮子。
- 移动自动化框架应该是开源的，不仅在名义上，而且在精神和实践上都应如此！

## Chromium {#chromium}

Chromium 协议在 WebDriver 协议的基础上提供了一组命令超集，这些命令仅在通过 [Chromedriver](https://chromedriver.chromium.org/chromedriver-canary) 或 [Edgedriver](https://developer.microsoft.com/fr-fr/microsoft-edge/tools/webdriver) 运行自动化会话时才受支持。

## Firefox {#firefox}

Firefox 协议在 WebDriver 协议的基础上提供了一组命令超集，这些命令仅在通过 [Geckodriver](https://github.com/mozilla/geckodriver) 运行自动化会话时才受支持。

## Sauce Labs {#sauce-labs}

[Sauce Labs](https://saucelabs.com/) 协议在 WebDriver 协议的基础上提供了一组命令超集，这些命令仅在使用 Sauce Labs 云运行自动化会话时才受支持。

## Selenium Standalone {#selenium-standalone}

[Selenium Standalone](https://www.selenium.dev/documentation/grid/advanced_features/endpoints/) 协议在 WebDriver 协议的基础上提供了一组命令超集，这些命令仅在使用 Selenium Grid 运行自动化会话时才受支持。