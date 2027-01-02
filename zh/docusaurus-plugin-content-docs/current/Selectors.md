---
id: selectors
title: 选择器
description: "使用 CSS、文本、XPath、可访问性名称、ARIA 角色及其他选择器策略查找元素，并了解哪些策略最为稳健。"
---

[WebDriver 协议](https://w3c.github.io/webdriver/)提供了多种查询元素的选择器策略。WebdriverIO 对它们进行了简化，使元素选择保持简单。请注意，尽管查询元素的命令名为 `$` 和 `$$`，但它们与 jQuery 或 [Sizzle 选择器引擎](https://github.com/jquery/sizzle)毫无关系。

虽然可用的选择器有很多种，但只有少数几种能够以稳健的方式找到正确的元素。例如，给定以下按钮：

```html
<button
  id="main"
  class="btn btn-large"
  name="submission"
  role="button"
  data-testid="submit"
>
  Submit
</button>
```

我们__推荐__和__不推荐__以下选择器：

| 选择器 | 推荐程度 | 说明 |
| -------- | ----------- | ----- |
| `$('button')` | 🚨 从不 | 最差 - 过于通用，没有上下文。 |
| `$('.btn.btn-large')` | 🚨 从不 | 差。与样式耦合，极易变化。 |
| `$('#main')` | ⚠️ 谨慎使用 | 较好。但仍与样式或 JS 事件监听器耦合。 |
| `$(() => document.queryElement('button'))` | ⚠️ 谨慎使用 | 查询有效，但编写复杂。 |
| `$('button[name="submission"]')` | ⚠️ 谨慎使用 | 与具有 HTML 语义的 `name` 属性耦合。 |
| `$('button[data-testid="submit"]')` | ✅ 良好 | 需要额外的属性，与 a11y 无关。 |
| `$('aria/Submit')` | ✅ 良好 | 良好。与用户和页面的交互方式相似。建议使用翻译文件，以便在翻译更新时测试不会失败。在 WebDriver BiDi 会话中，它使用浏览器的可访问性树。在 Classic 会话中，它会回退到 XPath，在大型页面上可能较慢。 |
| `$('button=Submit')` | ✅ 始终 | 最佳。与用户和页面的交互方式相似，而且速度快。建议使用翻译文件，以便在翻译更新时测试不会失败。 |

## 严格模式 {#strict-mode}

从 v10 开始，[`$`](/docs/api/browser/$) 命令是__严格__的：它只代表恰好一个元素。如果选择器匹配到多个元素，该命令会抛出 `StrictSelectorError`，而不是静默地选择第一个匹配项：

```js
// there are 12 buttons on the page
await $('button').click()
// StrictSelectorError: strict mode violation: `$("button")` resolved to 12 elements, expected 1.
```

这与 [Playwright 定位器](https://playwright.dev/docs/locators#strictness)的行为相同。Cypress 则有所不同：它的查询可能解析为多个元素，而默认拒绝多元素主体的是诸如 [`.click()`](https://docs.cypress.io/api/commands/click#Click-all-elements-with-id-starting-with-btn) 之类的操作命令。严格模式会暴露范围过宽的选择器，否则一旦页面内容增加，这些选择器就会静默地与错误的元素交互。

该规则适用于[链式调用](#chain-selectors)的每一步，以及 `$` 接受的每一种选择器类型——字符串选择器（包括穿透 shadow DOM 的选择器）、[JS 函数](#js-function)、[移动端选择器](#mobile-selectors)以及[自定义策略](#custom-selector-strategies)引用。

### 不受影响的情况 {#what-is-not-affected}

- `$$` 仍然返回零个或多个元素，类型为 [`ElementArray`](/docs/api/browser/$$)。在读取数量或使用 `for...of` 之前，请先 await 该列表（或其 `.length`）。`for await` 可以直接作用于该列表。
- 专用辅助命令 `custom$`、`shadow$` 和 `react$` 不是严格的——它们仍然返回第一个匹配项，对应的 `$$` 命令也是如此。
- 没有匹配到任何内容的选择器仍然返回一个延迟解析的元素，因此 [`waitForExist`](/docs/api/element/waitForExist) 和[自动等待](/docs/autowait)行为保持不变。
- 传入元素引用，例如 `$(await browser.getActiveElement())`，始终指向单个节点，永远不会被检查。

:::info 迁移到 v10

关于如何审查测试套件中的严格模式违规、收窄或针对单个查询选择退出，以及在整个项目范围内禁用严格模式，请参阅 [v10 迁移指南](/docs/v10-migration)。

:::

## CSS 查询选择器 {#css-query-selector}

如果没有另行指定，WebdriverIO 将使用 [CSS 选择器](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Selectors)模式查询元素，例如：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L7-L8
```

## 链接文本 {#link-text}

要获取包含特定文本的锚元素，请以等号（`=`）开头查询该文本。

例如：

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L3
```

你可以通过以下方式查询此元素：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L16-L18
```

## 部分链接文本 {#partial-link-text}

要查找可见文本部分匹配搜索值的锚元素，
请在查询字符串前使用 `*=`（例如 `*=driver`）。

你也可以通过以下方式查询上例中的元素：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L24-L26
```

__注意：__ 你不能在一个选择器中混用多种选择器策略。请使用多个链式元素查询来达到相同目的，例如：

```js
const elem = await $('header h1*=Welcome') // doesn't work!!!
// use instead
const elem = await $('header').$('*=driver')
```

## 包含特定文本的元素 {#element-with-certain-text}

同样的技巧也可以应用于元素。此外，还可以在查询中使用 `.=` 或 `.*=` 进行不区分大小写的匹配。

例如，下面是对文本为 "Welcome to my Page" 的一级标题的查询：

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L2
```

你可以通过以下方式查询此元素：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/13eddfac6f18a2a4812cc09ed7aa5e468f392060/selectors/example.js#L35C1-L38
```

或者使用部分文本查询：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/13eddfac6f18a2a4812cc09ed7aa5e468f392060/selectors/example.js#L44C9-L47
```

这同样适用于 `id` 和 `class` 名称：

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L4
```

你可以通过以下方式查询此元素：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/13eddfac6f18a2a4812cc09ed7aa5e468f392060/selectors/example.js#L49-L67
```

__注意：__ 你不能在一个选择器中混用多种选择器策略。请使用多个链式元素查询来达到相同目的，例如：

```js
const elem = await $('header h1*=Welcome') // doesn't work!!!
// use instead
const elem = await $('header').$('h1*=Welcome')
```

## 标签名 {#tag-name}

要查询具有特定标签名的元素，请使用 `<tag>` 或 `<tag />`。

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L5
```

你可以通过以下方式查询此元素：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L61-L62
```

## Name 属性 {#name-attribute}

要查询具有特定 name 属性的元素，请使用 CSS 选择器，例如 `[name="some-name"]`。在移动端会话中，同样的简写会通过 Appium 的 `name` 定位策略发送：

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L6
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L68-L69
```

__注意：__ `name` 定位策略是 Appium 的定位器。桌面会话中 `[name="some-name"]` 仍使用 CSS 策略。

## xPath {#xpath}

也可以通过特定的 [xPath](https://developer.mozilla.org/en-US/docs/Web/XPath) 查询元素。

xPath 选择器的格式类似于 `//body/div[6]/div[1]/span[1]`。

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/xpath.html
```

你可以通过以下方式查询第二个段落：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L75-L76
```

你还可以使用 xPath 在 DOM 树中向上和向下遍历：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L78-L79
```

## 可访问性名称选择器 {#accessibility-name-selector}

通过元素的可访问名称查询元素。可访问名称是元素获得焦点时屏幕阅读器所朗读的内容。可访问名称的值既可以是可见内容，也可以是隐藏的替代文本。

在 [WebDriver BiDi](https://w3c.github.io/webdriver-bidi/) 会话中（Chrome、Edge、Firefox 及其他支持 BiDi 的浏览器），WebdriverIO 首先使用带有可访问性定位器的 [`browsingContext.locateNodes`](https://w3c.github.io/webdriver-bidi/#command-browsingContext-locateNodes)。它直接查询浏览器的可访问性树，通常比 XPath 近似方法快得多。如果可访问性定位器未找到任何内容，WebdriverIO 会回退到 Classic XPath 启发式方法，以便现有的 `aria/` 查询仍能继续匹配。

:::info

你可以在我们的[发布博客文章](/blog/2022/09/05/accessibility-selector)中阅读有关此选择器的更多信息

:::

### 通过 `aria-label` 获取 {#fetch-by-aria-label}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L1
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L86-L87
```

### 通过 `aria-labelledby` 获取 {#fetch-by-aria-labelledby}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L2-L3
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L93-L94
```

### 通过内容获取 {#fetch-by-content}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L4
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L100-L101
```

### 通过标题获取 {#fetch-by-title}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L5
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L107-L108
```

### 通过 `alt` 属性获取 {#fetch-by-alt-property}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L6
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L114-L115
```

## 角色选择器 {#role-selector}

通过元素的 ARIA 角色和可访问名称查询元素，就像屏幕阅读器描述它们的方式一样："*Add to cart* 按钮"。当类名、测试 id 或 DOM 结构发生变化时，角色加名称的组合仍能保持匹配。

```js
await $('role/button[name="Add to cart"]').click()
await expect($('role/heading[name="Order summary"]')).toBeDisplayed()

// role only
const rows = await $$('role/row')

// scoped to a parent element
const dialog = $('role/dialog[name="Checkout"]')
await dialog.$('role/button[name="Pay now"]').click()
```

语法为 `role/<role>` 或 `role/<role>[name="<accessible name>"]`。单引号同样适用，名称中的引号使用反斜杠转义：`role/button[name="Say \"hi\""]`。

- 名称必须与完整的可访问名称匹配。
- 角色必须是 ARIA 角色。拼写错误时会失败并提示最接近的有效角色，例如 `"buton" is not an ARIA role. Did you mean "button"?`。
- `img` 与其 ARIA 1.3 名称 `image` 是同一个角色。
- 与其他所有选择器一样，该选择器遵循 `$` 的[严格模式](#strict-mode)。

在 [WebDriver BiDi](https://w3c.github.io/webdriver-bidi/) 会话中，WebdriverIO 将角色和名称传递给 [`browsingContext.locateNodes`](https://w3c.github.io/webdriver-bidi/#command-browsingContext-locateNodes)。浏览器会自行计算两者，方式与辅助技术查看页面的方式相同。开放 shadow root 中以及 frame（包括来自其他源的 frame）中的元素都能被找到。如果浏览器未找到任何元素，则不会回退到启发式方法。请注意，角色由浏览器决定：例如，没有表头或标题的 `<table>` 可能被视为布局表格，此时其行不具有 `row` 角色。

在 WebDriver Classic 会话中，以及当浏览器不支持角色定位器时，WebdriverIO 会使用 [`dom-accessibility-api`](https://github.com/eps1lon/dom-accessibility-api)（Testing Library 所使用的实现）在页面中计算角色和可访问名称。与浏览器的做法一致，没有标签的文本字段以其 `placeholder` 命名。角色选择器在原生移动应用上下文中不可用，请在该场景下使用 [accessibility id](#accessibility-id)。

## ARIA - Role 属性 {#aria---role-attribute}

要基于 [ARIA 角色](https://www.w3.org/TR/html-aria/#docconformance)查询元素，你可以直接将元素的角色（如 `[role=button]`）指定为选择器参数。此选择器根据元素名称和属性来近似推断角色。建议优先使用[角色选择器](#role-selector)，它使用浏览器计算出的角色，并且还能匹配可访问名称：

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L13
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L131-L132
```

## ID 属性 {#id-attribute}

WebDriver 协议不支持 "id" 定位策略，应改用 CSS 或 xPath 选择器策略通过 ID 查找元素。

不过，某些驱动程序（例如 [Appium You.i Engine Driver](https://github.com/YOU-i-Labs/appium-youiengine-driver#selector-strategies)）可能仍然[支持](https://github.com/YOU-i-Labs/appium-youiengine-driver#selector-strategies)此选择器。

目前支持的 ID 选择器语法有：

```js
//css locator
const button = await $('#someid')
//xpath locator
const button = await $('//*[@id="someid"]')
//id strategy
// Note: works only in Appium or similar frameworks which supports locator strategy "ID"
const button = await $('id=resource-id/iosname')
```

## JS 函数 {#js-function}

你还可以使用 JavaScript 函数通过 Web 原生 API 获取元素。当然，这只能在 Web 上下文中进行（例如 `browser`，或移动端中的 Web 上下文）。

给定以下 HTML 结构：

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/js.html
```

你可以按如下方式查询 `#elem` 的兄弟元素：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L139-L143
```

## 深度选择器 {#deep-selectors}

:::warning

从 WebdriverIO `v9` 开始，不再需要这个特殊选择器，因为 WebdriverIO 会自动为你穿透 Shadow DOM。建议通过删除前面的 `>>>` 来停止使用此选择器。

:::

在 WebDriver BiDi 会话中，`$` 和 `$$` 会查找每一个开放的 shadow root：包括通过 `attachShadow()` 创建的 root，以及由页面或 `setHTMLUnsafe()` 添加到文档中的声明式 shadow root（`<template shadowrootmode="open">`）。它们不会查找封闭的声明式 shadow root，也不会查找 `setHTMLUnsafe()` 在尚未加入文档的元素中创建的声明式 shadow root。对于这些情况，请在宿主元素上使用 [`shadow$`](https://webdriver.io/docs/api/element/shadow$)。

许多前端应用严重依赖带有 [shadow DOM](https://developer.mozilla.org/en-US/docs/Web/Web_Components/Using_shadow_DOM) 的元素。在没有变通方法的情况下，从技术上讲无法查询 shadow DOM 中的元素。[`shadow$`](https://webdriver.io/docs/api/element/shadow$) 和 [`shadow$$`](https://webdriver.io/docs/api/element/shadow$$) 曾是这样的变通方法，但它们有其[局限性](https://github.com/Georgegriff/query-selector-shadow-dom#how-is-this-different-to-shadow)。借助深度选择器，你现在可以使用常规查询命令查询任何 shadow DOM 中的所有元素。

假设我们有一个具有以下结构的应用：

![Chrome Example](https://github.com/Georgegriff/query-selector-shadow-dom/raw/main/Chrome-example.png "Chrome Example")

使用此选择器，你可以查询嵌套在另一个 shadow DOM 中的 `<button />` 元素，例如：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L147-L149
```

## 移动端选择器 {#mobile-selectors}

对于混合移动端测试，在执行命令之前，自动化服务器必须处于正确的*上下文*中。对于自动化手势操作，驱动程序最好设置为原生上下文。但要从 DOM 中选择元素，驱动程序需要设置为平台的 webview 上下文。只有*这时*才能使用上述方法。

对于原生移动端测试，无需在上下文之间切换，因为你必须使用移动端策略并直接使用底层设备自动化技术。当测试需要对查找元素进行细粒度控制时，这尤其有用。

### Android UiAutomator {#android-uiautomator}

Android 的 UI Automator 框架提供了多种查找元素的方法。你可以使用 [UI Automator API](https://developer.android.com/tools/testing-support-library/index.html#uia-apis)，特别是 [UiSelector 类](https://developer.android.com/reference/androidx/test/uiautomator/UiSelector)来定位元素。在 Appium 中，你将 Java 代码以字符串形式发送到服务器，服务器在应用环境中执行它，并返回一个或多个元素。

```js
const selector = 'new UiSelector().text("Cancel").className("android.widget.Button")'
const button = await $(`android=${selector}`)
await button.click()
```

### Android DataMatcher 和 ViewMatcher（仅限 Espresso） {#android-datamatcher-and-viewmatcher-espresso-only}

Android 的 DataMatcher 策略提供了一种通过 [Data Matcher](https://developer.android.com/reference/android/support/test/espresso/DataInteraction) 查找元素的方法

```js
const menuItem = await $({
  "name": "hasEntry",
  "args": ["title", "ViewTitle"]
})
await menuItem.click()
```

[View Matcher](https://developer.android.com/reference/android/support/test/espresso/ViewInteraction) 的用法与此类似

```js
const menuItem = await $({
  "name": "hasEntry",
  "args": ["title", "ViewTitle"],
  "class": "androidx.test.espresso.matcher.ViewMatchers"
})
await menuItem.click()
```

### Android View Tag（仅限 Espresso） {#android-view-tag-espresso-only}

view tag 策略提供了一种通过 [tag](https://developer.android.com/reference/android/support/test/espresso/matcher/ViewMatchers.html#withTagValue%28org.hamcrest.Matcher%3Cjava.lang.Object%3E%29) 查找元素的便捷方法。

```js
const elem = await $('-android viewtag:tag_identifier')
await elem.click()
```

### iOS UIAutomation {#ios-uiautomation}

在自动化 iOS 应用时，可以使用 Apple 的 [UI Automation 框架](https://developer.apple.com/library/prerelease/tvos/documentation/DeveloperTools/Conceptual/InstrumentsUserGuide/UIAutomation.html)查找元素。

这个 JavaScript [API](https://developer.apple.com/library/ios/documentation/DeveloperTools/Reference/UIAutomationRef/index.html#//apple_ref/doc/uid/TP40009771) 提供了访问视图及其上所有内容的方法。

```js
const selector = 'UIATarget.localTarget().frontMostApp().mainWindow().buttons()[0]'
const button = await $(`ios=${selector}`)
await button.click()
```

你还可以在 Appium 的 iOS UI Automation 中使用谓词搜索来进一步细化元素选择。详情请参见[此处](https://github.com/appium/appium/blob/master/docs/en/writing-running-appium/ios/ios-predicate.md)。

### iOS XCUITest 谓词字符串和类链 {#ios-xcuitest-predicate-strings-and-class-chains}

在 iOS 10 及更高版本中（使用 `XCUITest` 驱动程序），你可以使用[谓词字符串](https://github.com/facebook/WebDriverAgent/wiki/Predicate-Queries-Construction-Rules)：

```js
const selector = `type == 'XCUIElementTypeSwitch' && name CONTAINS 'Allow'`
const switch = await $(`-ios predicate string:${selector}`)
await switch.click()
```

以及[类链](https://github.com/facebook/WebDriverAgent/wiki/Class-Chain-Queries-Construction-Rules)：

```js
const selector = '**/XCUIElementTypeCell[`name BEGINSWITH "D"`]/**/XCUIElementTypeButton'
const button = await $(`-ios class chain:${selector}`)
await button.click()
```

### Android UiAutomator2 谓词字符串和类链 {#android-uiautomator2-predicate-strings-and-class-chains}

使用 `appium-uiautomator2-driver` 10.2.0 及更高版本时，你可以使用 `-android predicate string` 定位策略：

```js
const selector = "enabled == true AND text CONTAINS 'OK'"
const button = await $(`-android predicate string:${selector}`)
await button.click()
```

使用 `appium-uiautomator2-driver` 10.1.0 及更高版本时，可以使用 `-android class chain` 定位策略：

```js
const selector = "**/android.widget.Button[`text == 'OK'`]"
const button = await $(`-android class chain:${selector}`)
await button.click()
```

### Accessibility ID {#accessibility-id}

`accessibility id` 定位策略旨在读取 UI 元素的唯一标识符。其优点是在本地化或任何其他可能改变文本的过程中不会发生变化。此外，如果功能相同的元素具有相同的 accessibility id，它还有助于创建跨平台测试。

- 对于 iOS，这是 Apple 在[此处](https://developer.apple.com/library/prerelease/ios/documentation/UIKit/Reference/UIAccessibilityIdentification_Protocol/index.html)规定的 `accessibility identifier`。
- 对于 Android，`accessibility id` 映射到元素的 `content-description`，如[此处](https://developer.android.com/training/accessibility/accessible-app.html)所述。

对于这两个平台，通过 `accessibility id` 获取一个（或多个）元素通常是最佳方法。相比已弃用的 `name` 策略，它也是首选方式。

```js
const elem = await $('~my_accessibility_identifier')
await elem.click()
```

### Class Name {#class-name}

`class name` 策略是一个表示当前视图上 UI 元素的 `string`。

- 对于 iOS，它是 [UIAutomation 类](https://developer.apple.com/library/prerelease/tvos/documentation/DeveloperTools/Conceptual/InstrumentsUserGuide/UIAutomation.html)的全名，以 `UIA-` 开头，例如文本字段的 `UIATextField`。完整参考可在[此处](https://developer.apple.com/library/ios/navigation/#section=Frameworks&topic=UIAutomation)找到。
- 对于 Android，它是 [UI Automator](https://developer.android.com/tools/testing-support-library/index.html#UIAutomator) [类](https://developer.android.com/reference/android/widget/package-summary.html)的完全限定名称，例如文本字段的 `android.widget.EditText`。完整参考可在[此处](https://developer.android.com/reference/android/widget/package-summary.html)找到。
- 对于 Youi.tv，它是 Youi.tv 类的全名，以 `CYI-` 开头，例如按钮元素的 `CYIPushButtonView`。完整参考可在 [You.i Engine Driver 的 GitHub 页面](https://github.com/YOU-i-Labs/appium-youiengine-driver)找到

```js
// iOS example
await $('UIATextField').click()
// Android example
await $('android.widget.DatePicker').click()
// Youi.tv example
await $('CYIPushButtonView').click()
```

## 链式选择器 {#chain-selectors}

如果你想让查询更加具体，可以将选择器串联起来，直到找到正确的
元素。如果你在实际命令之前调用 `element`，WebdriverIO 将从该元素开始查询。

例如，如果你有如下 DOM 结构：

```html
<div class="row">
  <div class="entry">
    <label>Product A</label>
    <button>Add to cart</button>
    <button>More Information</button>
  </div>
  <div class="entry">
    <label>Product B</label>
    <button>Add to cart</button>
    <button>More Information</button>
  </div>
  <div class="entry">
    <label>Product C</label>
    <button>Add to cart</button>
    <button>More Information</button>
  </div>
</div>
```

如果你想将产品 B 添加到购物车，仅使用 CSS 选择器会很困难。

使用选择器链就容易多了。只需逐步缩小目标元素的范围：

```js
await $('.row .entry:nth-child(2)').$('button*=Add').click()
```

### Appium 图像选择器 {#appium-image-selector}

使用 `-image` 定位策略，可以向 Appium 发送一个代表你想要访问的元素的图像文件。

支持的文件格式 `jpg,png,gif,bmp,svg`

完整参考可在[此处](https://github.com/appium/appium/blob/master/packages/images-plugin/docs/find-by-image.md)找到

```js
const elem = await $('./file/path/of/image/test.jpg')
await elem.click()
```

**注意**：Appium 处理此选择器的方式是，在内部截取（应用）屏幕截图，并使用提供的图像选择器
来验证能否在该（应用）屏幕截图中找到该元素。

请注意，Appium 可能会调整所截取的（应用）屏幕截图的大小，使其与（应用）屏幕的 CSS 尺寸相匹配（这种情况会发生在
iPhone 上，也会发生在配备 Retina 显示屏的 Mac 上，因为其 DPR 大于 1）。这将导致找不到匹配项，因为
提供的图像选择器可能是从原始屏幕截图中截取的。
你可以通过更新 Appium 服务器设置来解决此问题，相关设置请参阅 [Appium 文档](https://github.com/appium/appium/blob/master/packages/images-plugin/docs/find-by-image.md#related-settings)，
详细解释请参阅[此评论](https://github.com/webdriverio/webdriverio/issues/6097#issuecomment-726675579)。

## React 选择器 {#react-selectors}

WebdriverIO 提供了一种基于组件名称选择 React 组件的方法。为此，你可以选择两个命令：`react$` 和 `react$$`。

这些命令允许你从 [React VirtualDOM](https://reactjs.org/docs/faq-internals.html) 中选择组件，并返回单个 WebdriverIO 元素或元素数组（取决于使用哪个函数）。

**注意**：`react$` 和 `react$$` 命令在功能上相似，不同之处在于 `react$$` 会以 WebdriverIO 元素数组的形式返回*所有*匹配的实例，而 `react$` 会返回找到的第一个实例。

这些命令适用于 React 16 到 19，支持使用 `createRoot` 或 `ReactDOM.render` 启动的应用。它们读取当前渲染的组件，因此也能找到因状态变化而新增的组件。如果 React 尚未渲染页面的根节点，它们最多会等待 5 秒。

#### 基本示例 {#basic-example}

```jsx
// index.jsx
import React from 'react'
import { createRoot } from 'react-dom/client'

function MyComponent() {
    return (
        <div>
            MyComponent
        </div>
    )
}

function App() {
    return (<MyComponent />)
}

createRoot(document.querySelector('#root')).render(<App />)
```

在上面的代码中，应用内有一个简单的 `MyComponent` 实例，React 将其渲染在 `id="root"` 的 HTML 元素中。

使用 `browser.react$` 命令，你可以选择 `MyComponent` 的一个实例：

```js
const myCmp = await browser.react$('MyComponent')
```

现在 WebdriverIO 元素已存储在 `myCmp` 变量中，你可以对其执行元素命令。

#### 过滤组件 {#filtering-components}

你可以按组件的 props 和/或 state 过滤选择结果。为此，请在命令的第二个参数中传入 `props` 和/或 `state`。

```jsx
// index.jsx
import React from 'react'
import ReactDOM from 'react-dom'

function MyComponent(props) {
    return (
        <div>
            Hello { props.name || 'World' }!
        </div>
    )
}

function App() {
    return (
        <div>
            <MyComponent name="WebdriverIO" />
            <MyComponent />
        </div>
    )
}

ReactDOM.render(<App />, document.querySelector('#root'))
```

如果你想选择 prop `name` 为 `WebdriverIO` 的 `MyComponent` 实例，可以这样执行命令：

```js
const myCmp = await browser.react$('MyComponent', {
    props: { name: 'WebdriverIO' }
})
```

如果你想按 state 过滤选择结果，`browser` 命令大致如下：

```js
const myCmp = await browser.react$('MyComponent', {
    state: { myState: 'some value' }
})
```

当过滤器中组件也具有的每个键都匹配时，过滤器即匹配。组件不具有的键会被忽略。嵌套对象以同样的方式匹配，而数组只要与组件的数组有一个共同值即为匹配。`null`、`false` 和 `0` 匹配相同的值。对于使用 hooks 的函数组件，state 是第一个 hook（`useState` 或 `useReducer`）的状态：如果第一个 hook 是其他 hook，例如 `useRef`，则 state 过滤器不会匹配。同时指定 `props` 和 `state` 时，组件必须同时匹配两者。

#### 选择器规则 {#selector-rules}

- `*` 匹配一个或多个字符：`browser.react$$('My*')` 会找到 `MyComponent` 和 `MyOtherComponent`。
- 以空格分隔的名称用于查找位于另一个组件内部的组件：`browser.react$$('List Item')` 会找到 `List` 内的每个 `Item`。
- 组件的名称是其 `displayName`，否则为其函数或类的名称。`React.memo` 组件具有其函数的名称（React 17 的开发版本还会为其赋予 memo 对象的 `displayName`）。`React.forwardRef` 组件没有名称，除非它有 `displayName`。
- 对于名称类似 `withRouter(MyComponent)` 的高阶组件，使用括号内的名称：`MyComponent`。
- 在没有元素作用域的情况下，这些命令会按文档顺序搜索页面的所有 React 根节点，包括其他根节点内部的根节点以及开放 shadow root 中的根节点。`react$` 返回第一个匹配项。若只搜索一个根节点，请在其容器或该根节点的某个元素上调用命令：`$('#other-root').react$$('MyComponent')`。
- 结果按根节点逐个返回。在一个根节点内，结果按组件树的顺序逐层返回，而不是按文档顺序。`react$$` 对每个 DOM 节点只返回一次。
- 对于 frame 中的应用，请在该 frame 的浏览上下文或 frame 中的某个元素上调用命令：`(await page.frame({ selector: 'iframe' })).react$$('MyComponent')`。

已知限制：

- 仅渲染文本的组件会生成文本节点。在 WebDriver Classic 中，文本节点无法被返回，命令会失败并报错 `javascript error: circular reference`。
- 当 React 正在对服务端渲染页面的 `Suspense` 边界进行 hydrate 时，其内部的组件尚不存在。请等待页面完成 hydrate。

#### 处理 `React.Fragment` {#dealing-with-reactfragment}

使用 `react$` 命令选择 React [fragments](https://reactjs.org/docs/fragments.html) 时，WebdriverIO 会返回该组件的第一个子元素作为组件的节点。如果使用 `react$$`，你将获得一个包含 fragments 内所有与选择器匹配的 HTML 节点的数组。

```jsx
// index.jsx
import React from 'react'
import ReactDOM from 'react-dom'

function MyComponent() {
    return (
        <React.Fragment>
            <div>
                MyComponent
            </div>
            <div>
                MyComponent
            </div>
        </React.Fragment>
    )
}

function App() {
    return (<MyComponent />)
}

ReactDOM.render(<App />, document.querySelector('#root'))
```

对于上面的示例，命令的工作方式如下：

```js
await browser.react$('MyComponent') // returns the WebdriverIO Element for the first <div />
await browser.react$$('MyComponent') // returns the WebdriverIO Elements for the array [<div />, <div />]
```

**注意：** 如果你有多个 `MyComponent` 实例，并使用 `react$$` 选择这些 fragment 组件，你将得到一个包含所有节点的一维数组。换句话说，如果你有 3 个 `<MyComponent />` 实例，你将得到一个包含六个 WebdriverIO 元素的数组。

## 自定义选择器策略 {#custom-selector-strategies}


如果你的应用需要以特定方式获取元素，你可以自行定义一个自定义选择器策略，并通过 `custom$` 和 `custom$$` 使用它。为此，请在测试开始时注册一次你的策略，例如在 `before` hook 中：

```js reference
https://github.com/webdriverio/example-recipes/blob/38f70a694d3b47d7f87d1d8ebda2b540809b0c04/queryElements/customStrategy.js#L3-L10
```

给定以下 HTML 片段：

```html reference
https://github.com/webdriverio/example-recipes/blob/38f70a694d3b47d7f87d1d8ebda2b540809b0c04/queryElements/example.html#L8-L12
```

然后通过以下方式使用它：

```js reference
https://github.com/webdriverio/example-recipes/blob/38f70a694d3b47d7f87d1d8ebda2b540809b0c04/queryElements/customStrategy.js#L16-L19
```

**注意：** 这仅适用于可以运行 [`execute`](/docs/api/browser/execute) 命令的 Web 环境。