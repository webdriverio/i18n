---
id: boilerplates
title: 样板项目
description: "浏览社区为 WebdriverIO 提供的样板项目，涵盖 Mocha、Jasmine、Cucumber、Electron 及移动端配置，助你快速搭建自己的测试套件。"
---

随着时间的推移，我们的社区开发了多个项目，你可以将它们作为参考来搭建自己的测试套件。

# v9 样板项目

## [webdriverio/cucumber-boilerplate](https://github.com/webdriverio/cucumber-boilerplate) {#webdriveriocucumber-boilerplate}

我们自己为 Cucumber 测试套件打造的样板项目。我们为你创建了 150 多个预定义的步骤定义，因此你可以立即开始在项目中编写 feature 文件。

- 框架：
    - Cucumber
    - WebdriverIO
- 特性：
    - 超过 150 个预定义步骤，几乎涵盖你需要的一切
    - 集成了 WebdriverIO 的 multi-remote 功能
    - 自带演示应用

## [webdriverio/jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate) {#webdriveriojasmine-boilerplate}
使用 Babel 特性和页面对象模式，通过 Jasmine 运行 WebdriverIO 测试的样板项目。

- 框架
    - WebdriverIO
    - Jasmine
- 特性
    - 页面对象模式
    - Sauce Labs 集成

## [webdriverio/electron-boilerplate](https://github.com/webdriverio/electron-boilerplate) {#webdriverioelectron-boilerplate}
在一个最小化 Electron 应用上运行 WebdriverIO 测试的样板项目。

- 框架
    - WebdriverIO
    - Mocha
- 特性
    - Electron API 模拟

## [syamphaneendra/webdriverio9-boilerplate](https://github.com/syamphaneendra/webdriverio9-boilerplate) {#syamphaneendrawebdriverio9-boilerplate}

该样板项目包含使用 Cucumber、TypeScript 和 Appium 编写的 WebdriverIO 9 移动端测试，适用于 Android 和 iOS 平台，并遵循页面对象模型（Page Object Model）模式。具备完善的日志记录、报告、移动手势、应用到 Web 的导航以及 CI/CD 集成。

- 框架：
    - WebdriverIO v9
    - Cucumber v9
    - Appium v2.5
    - TypeScript v5

- 特性：
    - 多平台支持
      - Android (UiAutomator2)
      - iOS (XCUITest)
    - 移动手势
      - 滚动
      - 滑动
      - 长按
      - 隐藏键盘
    - 应用到 Web 的导航
      - 上下文切换
      - WebView 支持
      - 浏览器自动化（Chrome/Safari）
    - 全新的应用状态
      - 在场景之间自动重置应用
      - 可配置的重置行为（noReset、fullReset）
    - 设备配置
      - 集中式设备管理
      - 轻松切换平台
    - JavaScript / TypeScript 的目录结构示例。以下为 JS 版本，TS 版本的结构与之相同。

## [amiya-pattnaik/wdio-testgen-from-gherkin-js](https://github.com/amiya-pattnaik/wdio-testgen-from-gherkin-js) {#amiya-pattnaikwdio-testgen-from-gherkin-js}
## [amiya-pattnaik/wdio-testgen-from-gherkin-ts](https://github.com/amiya-pattnaik/wdio-testgen-from-gherkin-ts) {#amiya-pattnaikwdio-testgen-from-gherkin-ts}
从 Gherkin .feature 文件自动生成 WebdriverIO 页面对象类和 Mocha 测试规范——减少手动工作、提高一致性并加速 QA 自动化。该项目不仅生成与 webdriver.io 兼容的代码，还增强了 webdriver.io 的所有功能。我们创建了两个版本，一个面向 JavaScript 用户，另一个面向 TypeScript 用户。两个项目的工作方式相同。

***工作原理***
- 该过程分为两个自动化步骤：
- 步骤 1：Gherkin 到 stepMap（生成 stepMap.json 文件）
  - 生成 stepMap.json 文件：
    - 解析以 Gherkin 语法编写的 .feature 文件。
    - 提取场景和步骤。
    - 生成结构化的 .stepMap.json 文件，其中包含：
      - 要执行的 action（例如 click、setText、assertVisible）
      - 用于逻辑映射的 selectorName
      - DOM 元素的 selector
      - 用于值或断言的 note
- 步骤 2：stepMap 到代码（生成 WebdriverIO 代码）。
  使用 stepMap.json 生成：
  - 生成一个包含共享方法和 browser.url() 设置的基础 page.js 类。
  - 在 test/pageobjects/ 中为每个 feature 生成与 WebdriverIO 兼容的页面对象模型（POM）类。
  - 生成基于 Mocha 的测试规范。
- JavaScript / TypeScript 的目录结构示例。以下为 JS 版本，TS 版本的结构与之相同。
```
project-root/
├── features/                   # Gherkin .feature 文件（用户输入 / 源文件）
├── stepMaps/                   # 自动生成的 .stepMap.json 文件
├── test/
│   ├── pageobjects/            # 自动生成的 WebdriverIO 测试页面对象模型类
│   └── specs/                  # 自动生成的 Mocha 测试规范
├── src/
│   ├── cli.js                  # 主 CLI 逻辑
│   ├── generateStepsMap.js     # Feature 到 stepMap 的生成器
│   ├── generateTestsFromMap.js # stepMap 到 page/spec 的生成器
│   ├── utils.js                # 辅助方法
│   └── config.js               # 路径、后备选择器、别名
│   └── __tests__/              # 单元测试（Vitest）
├── testgen.js                  # CLI 入口
│── wdio.config.js              # WebdriverIO 配置
├── package.json                # 脚本和依赖
├── selector-aliases.json       # 可选的用户自定义选择器，用于覆盖主选择器
```
---
# v8 样板项目

## [amiya-pattnaik/webdriverIO-with-cucumberBDD](https://github.com/amiya-pattnaik/webdriverIO-with-cucumberBDD) {#amiya-pattnaikwebdriverio-with-cucumberbdd}

- 框架：WDIO-V8 搭配 Cucumber (V8x)。
- 特性：
    - 页面对象模型采用 ES6 / ES7 风格的基于类的方法，并支持 TypeScript
    - 多选择器选项示例，可同时使用多个选择器查询元素
    - 使用 Chrome 和 Firefox 进行多浏览器及无头浏览器执行的示例
    - 与 BrowserStack、Sauce Labs、TestMu AI（前身为 LambdaTest）的云测试集成
    - 从 MS-Excel 读写数据的示例，便于从外部数据源管理测试数据
    - 支持任意 RDBMS 数据库（Oracle、MySql、TeraData、Vertica 等），可执行任意查询 / 获取结果集等，并附有用于 E2E 测试的示例
    - 多种报告（Spec、Xunit/Junit、Allure、JSON），并可在 Web 服务器上托管 Allure 和 Xunit/Junit 报告。
    - 使用演示应用 https://search.yahoo.com/ 和 http://the-internet.herokuapp.com 的示例。
    - 针对 BrowserStack、Sauce Labs、TestMu AI（前身为 LambdaTest）和 Appium 的专用 `.config` 文件（用于在移动设备上回放）。如需在本地机器上一键设置 iOS 和 Android 的 Appium，请参阅 [appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX)。

## [amiya-pattnaik/webdriverIO-with-mochaBDD](https://github.com/amiya-pattnaik/webdriverIO-with-mochaBDD) {#amiya-pattnaikwebdriverio-with-mochabdd}

- 框架：WDIO-V8 搭配 Mocha (V10x)。
- 特性：
    -  页面对象模型采用 ES6 / ES7 风格的基于类的方法，并支持 TypeScript
    -  使用演示应用 https://search.yahoo.com 和 http://the-internet.herokuapp.com 的示例
    -  使用 Chrome 和 Firefox 进行多浏览器及无头浏览器执行的示例
    -  与 BrowserStack、Sauce Labs、TestMu AI（前身为 LambdaTest）的云测试集成
    -  多种报告（Spec、Xunit/Junit、Allure、JSON），并可在 Web 服务器上托管 Allure 和 Xunit/Junit 报告。
    -  从 MS-Excel 读写数据的示例，便于从外部数据源管理测试数据
    -  连接任意 RDBMS 数据库（Oracle、MySql、TeraData、Vertica 等）、执行任意查询 / 获取结果集等的示例，用于 E2E 测试
    -  针对 BrowserStack、Sauce Labs、TestMu AI（前身为 LambdaTest）和 Appium 的专用 `.config` 文件（用于在移动设备上回放）。如需在本地机器上一键设置 iOS 和 Android 的 Appium，请参阅 [appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX)。

## [amiya-pattnaik/webdriverIO-with-jasmineBDD](https://github.com/amiya-pattnaik/webdriverIO-with-jasmineBDD) {#amiya-pattnaikwebdriverio-with-jasminebdd}

- 框架：WDIO-V8 搭配 Jasmine (V4x)。
- 特性：
    -  页面对象模型采用 ES6 / ES7 风格的基于类的方法，并支持 TypeScript
    -  使用演示应用 https://search.yahoo.com 和 http://the-internet.herokuapp.com 的示例
    -  使用 Chrome 和 Firefox 进行多浏览器及无头浏览器执行的示例
    -  与 BrowserStack、Sauce Labs、TestMu AI（前身为 LambdaTest）的云测试集成
    -  多种报告（Spec、Xunit/Junit、Allure、JSON），并可在 Web 服务器上托管 Allure 和 Xunit/Junit 报告。
    -  从 MS-Excel 读写数据的示例，便于从外部数据源管理测试数据
    -  连接任意 RDBMS 数据库（Oracle、MySql、TeraData、Vertica 等）、执行任意查询 / 获取结果集等的示例，用于 E2E 测试
    -  针对 BrowserStack、Sauce Labs、TestMu AI（前身为 LambdaTest）和 Appium 的专用 `.config` 文件（用于在移动设备上回放）。如需在本地机器上一键设置 iOS 和 Android 的 Appium，请参阅 [appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX)。

## [syamphaneendra/webdriverio-web-mobile-boilerplate](https://github.com/syamphaneendra/webdriverio-web-mobile-boilerplate) {#syamphaneendrawebdriverio-web-mobile-boilerplate}

该样板项目包含使用 cucumber 和 typescript 编写的 WebdriverIO 8 测试，并遵循页面对象模式。

- 框架：
    - WebdriverIO v8
    - Cucumber v8

- 特性：
    - Typescript v5
    - 页面对象模式
    - Prettier
    - 多浏览器支持
      - Chrome
      - Firefox
      - Edge
      - Safari
      - Standalone
    - 跨浏览器并行执行
    - Appium
    - 与 BrowserStack 和 Sauce Labs 的云测试集成
    - Docker 服务
    - 共享数据服务
    - 每个服务使用独立的配置文件
    - 测试数据管理并按用户类型读取
    - 报告
      - Dot
      - Spec
      - 带有失败截图的 Multiple cucumber html report
    - 适用于 Gitlab 仓库的 Gitlab pipelines
    - 适用于 Github 仓库的 Github actions
    - 用于搭建 docker hub 的 Docker compose
    - 使用 AXE 进行无障碍测试
    - 使用 Applitools 进行视觉测试
    - 日志机制


## [klassijs/klassi-js (cucumber-template)](https://github.com/klassijs/klassi-example-test-suite.git) {#klassijsklassi-js-cucumber-template}

- 框架
    - WebdriverIO (v8)
    - Cucumber (v8)

- 特性
    - 包含 cucumber 示例测试场景
    - 集成了 cucumber html 报告，并在失败时嵌入视频
    - 集成了 TestMu AI（前身为 LambdaTest）和 CircleCI 服务
    - 集成了视觉、无障碍和 API 测试
    - 集成了邮件功能
    - 集成了用于存储和检索测试报告的 s3 bucket

## [serenity-js/serenity-js-mocha-webdriverio-template/](https://github.com/serenity-js/serenity-js-mocha-webdriverio-template/) {#serenity-jsserenity-js-mocha-webdriverio-template}

[Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) 模板项目，帮助你使用最新的 WebdriverIO、Mocha 和 Serenity/JS 开始对 Web 应用进行验收测试。

- 框架
    - WebdriverIO (v8)
    - Mocha (v10)
    - Serenity/JS (v3)
    - Serenity BDD 报告

- 特性
    - [Screenplay 模式](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
    - 测试失败时自动截图，并嵌入报告中
    - 使用 [GitHub Actions](https://github.com/serenity-js/serenity-js-mocha-webdriverio-template/blob/main/.github/workflows/main.yml) 进行持续集成（CI）设置
    - 发布到 GitHub Pages 的 [Serenity BDD 报告演示](https://serenity-js.github.io/serenity-js-mocha-webdriverio-template/)
    - TypeScript
    - ESLint

## [serenity-js/serenity-js-cucumber-webdriverio-template/](https://github.com/serenity-js/serenity-js-cucumber-webdriverio-template/) {#serenity-jsserenity-js-cucumber-webdriverio-template}

[Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) 模板项目，帮助你使用最新的 WebdriverIO、Cucumber 和 Serenity/JS 开始对 Web 应用进行验收测试。

- 框架
    - WebdriverIO (v8)
    - Cucumber (v9)
    - Serenity/JS (v3)
    - Serenity BDD 报告

- 特性
    - [Screenplay 模式](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
    - 测试失败时自动截图，并嵌入报告中
    - 使用 [GitHub Actions](https://github.com/serenity-js/serenity-js-cucumber-webdriverio-template/blob/main/.github/workflows/main.yml) 进行持续集成（CI）设置
    - 发布到 GitHub Pages 的 [Serenity BDD 报告演示](https://serenity-js.github.io/serenity-js-mocha-webdriverio-template/)
    - TypeScript
    - ESLint

## [Muralijc/wdio-headspin-boilerplate](https://github.com/Muralijc/Wdio-Headspin-boilerplate/) {#muralijcwdio-headspin-boilerplate}
使用 Cucumber 特性和页面对象模式，在 Headspin Cloud (https://www.headspin.io/) 中运行 WebdriverIO 测试的样板项目。
- 框架
    - WebdriverIO (v8)
    - Cucumber (v8)

- 特性
    - 与 [Headspin](https://www.headspin.io/) 的云集成
    - 支持页面对象模型
    - 包含以声明式 BDD 风格编写的示例场景
    - 集成了 cucumber html 报告

# v7 样板项目
---

## [webdriverio/appium-boilerplate](https://github.com/webdriverio/appium-boilerplate/) {#webdriverioappium-boilerplate}

使用 WebdriverIO 运行 Appium 测试的样板项目，适用于：

- iOS/Android 原生应用
- iOS/Android 混合应用
- Android Chrome 和 iOS Safari 浏览器

该样板包含以下内容：

- 框架：Mocha
- 特性：
    - 配置：
        - iOS 和 Android 应用
        - iOS 和 Android 浏览器
    - 辅助工具：
        - WebView
        - 手势
        - 原生弹窗
        - 选择器（Pickers）
     - 测试示例：
        - WebView
        - 登录
        - 表单
        - 滑动
        - 浏览器

## [serhatbolsu/webdriverio-mocha-uiautomation-boiler](https://github.com/serhatbolsu/webdriverio-mocha-uiautomation-boiler) {#serhatbolsuwebdriverio-mocha-uiautomation-boiler}
使用 Mocha、WebdriverIO v6 和 PageObject 进行 ATDD Web 测试

- 框架
  - WebdriverIO (v7)
  - Mocha
- 特性
  - [页面对象](pageobjects)模型
  - 通过 [Sauce Service](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sauce-service/README.md) 集成 Sauce Labs
  - Allure 报告
  - 测试失败时自动截图
  - CircleCI 示例
  - ESLint

## [WarleyGabriel/demo-webdriverio-mocha](https://github.com/WarleyGabriel/demo-webdriverio-mocha) {#warleygabrieldemo-webdriverio-mocha}

使用 Mocha 运行 E2E 测试的样板项目。

- 框架：
    - WebdriverIO (v7)
    - Mocha
- 特性：
    -   TypeScript
    -   [Expect-webdriverio](https://github.com/webdriverio/expect-webdriverio)
    -   [视觉回归测试](https://github.com/wswebcreation/wdio-image-comparison-service)
    -   页面对象模式
    -   [Commit lint](https://github.com/conventional-changelog/commitlint) 和 [Commitizen](https://github.com/commitizen/cz-cli#making-your-repo-commitizen-friendly)
    -   ESlint
    -   Prettier
    -   Husky
    -   Github Actions 示例
    -   Allure 报告（失败时截图）

## [17thSep/WebdriverIO_Master](https://github.com/17thSep/WebdriverIO_Master) {#17thsepwebdriverio_master}

用于运行以下 **WebdriverIO v7** 测试的样板项目：

[在 Cucumber 框架中使用 TypeScript 编写的 WDIO 7 脚本](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Cucumber)
[在 Mocha 框架中使用 TypeScript 编写的 WDIO 7 脚本](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Mocha)
[在 Docker 中运行 WDIO 7 脚本](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Docker)
[网络日志](https://github.com/17thSep/MonitorNetworkLogs/)

样板项目功能：

- 捕获网络日志
- 捕获所有 GET/POST 调用或特定的 REST API
- 断言请求参数
- 断言响应参数
- 将所有响应存储到单独的文件中

## [Arjun-Ar91/Wdio7-appium-cucumber](https://github.com/Arjun-Ar91/Wdio7-appium-cucumber.git) {#arjun-ar91wdio7-appium-cucumber}

使用 cucumber v7 和 wdio v7 并结合页面对象模式，针对原生应用和移动浏览器运行 appium 测试的样板项目。

- 框架
    - WebdriverIO v7
    - Cucumber v7
    - Appium

- 特性
    - 原生 Android 和 iOS 应用
    - Android Chrome 浏览器
    - iOS Safari 浏览器
    - 页面对象模型
    - 包含 cucumber 示例测试场景
    - 集成了多个 cucumber html 报告

## [praveendvd/webdriverIODockerBoilerplate/](https://github.com/praveendvd/webdriverIODockerBoilerplate) {#praveendvdwebdriveriodockerboilerplate}

这是一个模板项目，向你展示如何使用最新的 WebdriverIO 和 Cucumber 框架对 Web 应用运行 webdriverio 测试。该项目旨在作为基础镜像，帮助你了解如何在 docker 中运行 WebdriverIO 测试。

该项目包括：

- DockerFile
- cucumber 项目

了解更多：[Medium 博客](https://praveendavidmathew.medium.com/running-webdriverio-in-wsl2-windows-91d3a0dc7746)

## [praveendvd/WebdriverIO_electronAppAutomation_boilerplate/](https://github.com/praveendvd/WebdriverIO_electronAppAutomation_boilerplate) {#praveendvdwebdriverio_electronappautomation_boilerplate}

这是一个模板项目，向你展示如何使用 WebdriverIO 运行 electronJS 测试。该项目旨在作为基础镜像，帮助你了解如何运行 WebdriverIO electronJS 测试。

该项目包括：

- 示例 electronjs 应用
- 示例 cucumber 测试脚本

了解更多：[Medium 博客](https://praveendavidmathew.medium.com/first-step-into-automation-of-electronjs-applications-ef89b7423ddd)

## [praveendvd/webdriverIO_winappdriver_boilerplate/](https://github.com/praveendvd/webdriverIO_winappdriver_boilerplate) {#praveendvdwebdriverio_winappdriver_boilerplate}

这是一个模板项目，向你展示如何使用 winappdriver 和 WebdriverIO 自动化 Windows 应用。该项目旨在作为基础镜像，帮助你了解如何运行 winappdriver 和 WebdriverIO 测试。

了解更多：[Medium 博客](https://praveendavidmathew.medium.com/winappdriver-first-step-into-windows-app-test-automation-using-webdriverio-and-winappdriver-46320d89570b)

## [praveendvd/appium-chromedriver-multiremote-wdio-boilerplate/](https://github.com/praveendvd/appium-chromedriver-multiremote-wdio-boilerplate) {#praveendvdappium-chromedriver-multiremote-wdio-boilerplate}


这是一个模板项目，向你展示如何使用最新的 WebdriverIO 和 Jasmine 框架运行 webdriverio 的 multi-remote 功能。该项目旨在作为基础镜像，帮助你了解如何在 docker 中运行 WebdriverIO 测试。

该项目使用：
     - chromedriver
     - jasmine
     - appium

## [webdriverio-roku-appium-boilerplate](https://github.com/AntonKostenko/webdriverIO-roku-appium) {#webdriverio-roku-appium-boilerplate}

使用 mocha 并结合页面对象模式，在真实 Roku 设备上运行 appium 测试的模板项目。

- 框架
    - WebdriverIO Async v7
    - Appium 3.0
    - Mocha v7
    - Allure 报告

- 特性
    - 页面对象模型
    - Typescript
    - 失败时截图
    - 使用示例 Roku 频道的测试示例

## [krishnapollu/wdio-cucumber-poc](https://github.com/krishnapollu/wdio-cucumber-poc) {#krishnapolluwdio-cucumber-poc}

用于 E2E multi-remote Cucumber 测试以及数据驱动 Mocha 测试的 PoC 项目

- 框架：
    - Cucumber (v8)
    - WebdriverIO (v8)
    - Mocha (v8)

- 特性：
    - 基于 Cucumber 的 E2E 测试
    - 基于 Mocha 的数据驱动测试
    - 仅 Web 测试——支持本地及云平台
    - 仅移动端测试——支持本地及远程云模拟器（或设备）
    - Web + 移动端测试——multi-remote——支持本地及云平台
    - 集成了包括 Allure 在内的多种报告
    - 全局处理测试数据（JSON / XLSX），以便在测试执行后将（动态创建的）数据写入文件
    - 用于运行测试并上传 allure 报告的 Github workflow

## [Rondleysg/wdio-multiremote-appium-chromedriver-boilerplate](https://github.com/Rondleysg/wdio-multiremote-appium-chromedriver-boilerplate) {#rondleysgwdio-multiremote-appium-chromedriver-boilerplate}

这是一个样板项目，展示如何使用最新的 WebdriverIO，通过 appium 和 chromedriver 服务运行 webdriverio multi-remote。

- 框架
  - WebdriverIO (v9)
  - Appium (v2)
  - Mocha

- 特性
  - [页面对象](pageobjects)模型
  - Typescript
  - Web + 移动端测试——multi-remote
  - 原生 Android 和 iOS 应用
  - Appium
  - Chromedriver
  - ESLint
  - 针对 http://the-internet.herokuapp.com 和 [WebdriverIO 原生演示应用](https://github.com/webdriverio/native-demo-app) 的登录测试示例