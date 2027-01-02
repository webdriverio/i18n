---
id: custommatchers
title: 自定义匹配器
description: "使用 expect.extend 注册自定义浏览器和元素匹配器，并为其添加 TypeScript 类型。"
---

WebdriverIO 使用 Jest 风格的 [`expect`](https://webdriver.io/docs/api/expect-webdriverio) 断言库，该库具有专门用于运行 Web 和移动端测试的特殊功能和自定义匹配器。虽然匹配器库非常丰富，但它肯定无法适用于所有可能的情况。因此，你可以使用自己定义的自定义匹配器来扩展现有的匹配器。

:::warning

虽然目前针对 [`browser`](/docs/api/browser) 对象和 [element](/docs/api/element) 实例定义匹配器的方式没有区别，但这在未来可能会发生变化。请关注 [`webdriverio/expect-webdriverio#1408`](https://github.com/webdriverio/expect-webdriverio/issues/1408) 以获取有关此开发进展的更多信息。

:::

:::info Jasmine

在 Jasmine 框架中，请在测试运行之前，在 spec 文件或 `before` 钩子中调用 `expect.extend`。这些匹配器会成为 Jasmine 异步匹配器，因此需要对它们使用 `await`。与 Jasmine 同步匹配器同名的匹配器仅对 WebdriverIO 值运行，与 WebdriverIO 匹配器的行为相同。自定义非对称匹配器（`expect.myMatcher()`）不可用。你也可以使用 `jasmine.addMatchers` 添加同步匹配器，或使用 `jasmine.addAsyncMatchers` 添加异步匹配器，请参阅 [Jasmine 自定义匹配器教程](https://jasmine.github.io/tutorials/custom_matchers)。

:::

## 自定义浏览器匹配器 {#custom-browser-matchers}

要注册自定义浏览器匹配器，请直接在 spec 文件中，或者作为 `wdio.conf.js` 中例如 `before` 钩子的一部分，在 `expect` 对象上调用 `extend`：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e719632df8f241f923c8d9301aab6bccee5cb109/customMatchers/example.ts#L3-L18
```

如示例所示，匹配器函数将被断言的对象（例如 browser 或 element 对象）作为第一个参数，将期望值作为第二个参数。然后你可以按如下方式使用该匹配器：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e719632df8f241f923c8d9301aab6bccee5cb109/customMatchers/example.ts#L50-L52
```

## 自定义元素匹配器 {#custom-element-matchers}

与自定义浏览器匹配器类似，元素匹配器并无不同。以下是一个创建自定义匹配器来断言元素 aria-label 的示例：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e719632df8f241f923c8d9301aab6bccee5cb109/customMatchers/example.ts#L20-L38
```

这样你就可以按如下方式调用该断言：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e719632df8f241f923c8d9301aab6bccee5cb109/customMatchers/example.ts#L54-L57
```

## TypeScript 支持 {#typescript-support}

如果你使用的是 TypeScript，则还需要额外一步来确保自定义匹配器的类型安全。通过使用自定义匹配器扩展 `Matcher` 接口，所有类型问题都会消失：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e719632df8f241f923c8d9301aab6bccee5cb109/customMatchers/example.ts#L40-L47
```

如果你创建了自定义的[非对称匹配器](https://jestjs.io/docs/expect#expectextendmatchers)，可以按如下方式类似地扩展 `expect` 类型：

```ts
declare global {
  namespace ExpectWebdriverIO {
    interface AsymmetricMatchers {
      myCustomMatcher(value: string): ExpectWebdriverIO.PartialMatcher<string>;
    }
  }
}
```