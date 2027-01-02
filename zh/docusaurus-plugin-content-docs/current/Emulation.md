---
id: emulation
title: 模拟
description: "使用 emulate 命令模拟地理位置、媒体特性、用户代理、网络、区域设置、时区、屏幕和设备。"
---

使用 WebdriverIO，你可以通过 [`emulate`](/docs/api/browser/emulate) 命令模拟浏览器行为。该命令会针对当前顶层浏览上下文驱动 [WebDriver BiDi 模拟模块](https://w3c.github.io/webdriver-bidi/#module-emulation)。覆盖设置会立即生效，无需重新加载页面。`clock` 是个例外：BiDi 没有时钟命令，因此该作用域仍然通过安装模拟计时器来实现。

<LiteYouTubeEmbed
    id="2bQXzIB_97M"
    title="WebdriverIO Tutorials: The Emulate Command - Emulate Web APIs at Runtime with WebdriverIO"
/>

:::info

此功能需要浏览器支持 WebDriver Bidi。虽然最新版本的 Chrome、Edge 和 Firefox 已提供此类支持，但 Safari __尚不支持__。如需了解最新进展，请关注 [wpt.fyi](https://wpt.fyi/results/webdriver/tests/bidi/emulation?label=experimental&label=master&aligned)。此外，如果你使用云服务商来启动浏览器，请确保你的服务商也支持 WebDriver Bidi。

要为测试启用 WebDriver Bidi，请确保在 capabilities 中设置了 `webSocketUrl: true`。

如果浏览器未实现某个命令，它会以自身的错误拒绝该调用，即 `unknown command` 或 `unsupported operation`。WebdriverIO 会返回该错误，而不会回退到预加载脚本或 CDP。

:::

`emulate` 会返回一个用于清除该作用域的函数。[`browser.restore()`](/docs/api/browser/restore) 会清除所有活动的作用域，或清除你所列出的作用域。

## 地理位置 {#geolocation}

将浏览器地理位置更改为特定区域，例如：

```ts
await browser.emulate('geolocation', {
    latitude: 52.52,
    longitude: 13.39,
    accuracy: 100
})
await browser.setPermissions({ name: 'geolocation' }, 'granted')
await browser.url('https://www.google.com/maps')
await browser.$('aria/Show Your Location').click()
await browser.pause(5000)
console.log(await browser.getUrl()) // outputs: "https://www.google.com/maps/@52.52,13.39,16z?entry=ttu"
```

这使用的是浏览器的地理位置栈，包括 `getCurrentPosition` 和 `watchPosition`。页面可能仍需要授予地理位置权限，如示例所示。可选字段有 `accuracy`、`altitude`、`altitudeAccuracy`、`heading` 和 `speed`。

要让页面无法读取位置：

```ts
await browser.emulate('geolocation', { error: 'positionUnavailable' })
```

## 配色方案及其他媒体特性 {#color-scheme-and-other-media-features}

更改 `prefers-color-scheme` 媒体特性：

```ts
await browser.emulate('colorScheme', 'light')
await browser.url('https://webdriver.io')
const backgroundColor = await browser.$('nav').getCSSProperty('background-color')
console.log(backgroundColor.parsed.hex) // outputs: "#efefef"

await browser.emulate('colorScheme', 'dark')
const backgroundColorDark = await browser.$('nav').getCSSProperty('background-color')
console.log(backgroundColorDark.parsed.hex) // outputs: "#000000"
```

这会同时更新 CSS `@media (prefers-color-scheme)` 以及 [`window.matchMedia`](https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia)，无需重新加载。

`media` 用于设置其余的媒体特性映射，例如减少动画：

```ts
await browser.emulate('media', { prefersReducedMotion: 'reduce', hover: 'none' })
```

`colorScheme` 和 `media` 共享同一个映射。BiDi 命令会替换整个映射，因此后一次调用生效。恢复其中任一作用域都会清除该映射。

`forcedColors` 是另一个不同的命令。它设置的是强制颜色主题（`'light'` 或 `'dark'`），而不是 `forced-colors` 媒体特性。该媒体特性仍通过 `media` 以 `forcedColors: 'none' | 'active'` 的形式设置。

## 用户代理 {#user-agent}

通过以下方式更改浏览器的用户代理：

```ts
await browser.emulate('userAgent', 'Chrome/1.2.3.4 Safari/537.36')
```

这是浏览器自身的用户代理覆盖，而不是修补 `navigator.userAgent` 属性。浏览器厂商正在逐步弃用用户代理。

## 在线状态 {#online-state}

让浏览上下文进入离线状态：

```ts
await browser.emulate('onLine', false)
```

`false` 会发送带有 `{ type: 'offline' }` 的 `emulation.setNetworkConditions`。Fetch、WebSocket 和 WebTransport 都会失败，[`navigator.onLine`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine) 也会随之变化。传入 `true` 或恢复该作用域会清除此条件。吞吐量和延迟仍由 [`throttleNetwork`](/docs/api/browser/throttleNetwork) 控制。BiDi 网络条件仅支持离线。

## 区域设置、时区和触摸 {#locale-timezone-and-touch}

```ts
await browser.emulate('locale', 'fr-FR')
await browser.emulate('timezone', 'Pacific/Honolulu')
await browser.emulate('touch', 1)
```

`locale` 是一个 BCP 47 标签。`timezone` 是 IANA 名称或诸如 `+02:00` 的偏移量。`touch` 即 `maxTouchPoints`，必须是 `>= 1` 的整数。恢复 `touch` 会清除该覆盖，它无法设置为 `0`。

## 屏幕、方向和布局 {#screen-orientation-and-layout}

```ts
await browser.emulate('screen', { width: 390, height: 844 })
await browser.emulate('orientation', { natural: 'portrait', type: 'portrait-primary' })
await browser.emulate('viewportMeta', true)
await browser.emulate('textLayout', 'mobile')
await browser.emulate('scrollbar', 'overlay')
await browser.emulate('scripting', false)
```

`screen` 是向网页暴露的屏幕区域，而非视口。`orientation.natural` 为 `'portrait'` 或 `'landscape'`。`orientation.type` 为 `'portrait-primary'`、`'portrait-secondary'`、`'landscape-primary'` 或 `'landscape-secondary'`。

`viewportMeta` 只接受 `true`。规范中的取值为 `true | null`，因此不存在 `false`，恢复即可将其清除。`textLayout` 只接受 `'mobile'`。`scripting` 只能被禁用，规范无法强制启用脚本。`scrollbar` 为 `'classic'` 或 `'overlay'`。

## 时钟 {#clock}

你可以使用 [`emulate`](/docs/emulation) 命令修改浏览器的系统时钟。它会覆盖与时间相关的原生全局函数，使其可以通过 `clock.tick()` 或返回的时钟对象进行同步控制。可控制的内容包括：

- `setTimeout`
- `clearTimeout`
- `setInterval`
- `clearInterval`
- `Date Objects`

时钟从 Unix 纪元（时间戳为 0）开始。这意味着，如果你没有向 `emulate` 命令传入任何其他选项，那么在应用程序中实例化新的 Date 时，其时间将是 1970 年 1 月 1 日。

##### 示例 {#example}

调用 `browser.emulate('clock', { ... })` 时，它会立即覆盖当前页面以及后续所有页面的全局函数，例如：

```ts
const clock = await browser.emulate('clock', { now: new Date(1989, 7, 4) })

console.log(await browser.execute(() => (new Date()).toString()))
// returns "Fri Aug 04 1989 00:00:00 GMT-0700 (Pacific Daylight Time)"

await browser.url('https://webdriverio')
console.log(await browser.execute(() => (new Date()).toString()))
// returns "Fri Aug 04 1989 00:00:00 GMT-0700 (Pacific Daylight Time)"

await clock.restore()

console.log(await browser.execute(() => (new Date()).toString()))
// returns "Thu Aug 01 2024 17:59:59 GMT-0700 (Pacific Daylight Time)"

await browser.url('https://guinea-pig.webdriver.io/pointer.html')
console.log(await browser.execute(() => (new Date()).toString()))
// returns "Thu Aug 01 2024 17:59:59 GMT-0700 (Pacific Daylight Time)"
```

你可以通过调用 [`setSystemTime`](/docs/api/clock/setSystemTime) 或 [`tick`](/docs/api/clock/tick) 来修改系统时间。

`FakeTimerInstallOpts` 对象可以包含以下属性：

 ```ts
interface FakeTimerInstallOpts {
    // 使用指定的 Unix 纪元时间安装模拟计时器
    // @default: 0
    now?: number | Date | undefined;

    // 需要模拟的全局方法和 API 名称数组。默认情况下，WebdriverIO
    // 不会替换 `nextTick()` 和 `queueMicrotask()`。例如，
    // `browser.emulate('clock', { toFake: ['setTimeout', 'nextTick'] })` 只会模拟
    // `setTimeout()` 和 `nextTick()`
    toFake?: FakeMethod[] | undefined;

    // 调用 runAll() 时最多运行的计时器数量（默认：1000）
    loopLimit?: number | undefined;

    // 让 WebdriverIO 根据真实系统时间的变化自动递增模拟时间
    // （例如，真实系统时间每变化 20ms，模拟时间就递增 20ms）
    // @default false
    shouldAdvanceTime?: boolean | undefined;

    // 仅在与 shouldAdvanceTime: true 一起使用时有效。真实系统时间每变化
    // advanceTimeDelta 毫秒，模拟时间就递增 advanceTimeDelta 毫秒
    // @default: 20
    advanceTimeDelta?: number | undefined;

    // 让 FakeTimers 通过委托给各自的处理程序来清除“原生”（即非模拟的）计时器。
    // 默认情况下不会清除这些计时器，如果在安装 FakeTimers 之前已存在计时器，
    // 可能会导致意外行为。
    // @default: false
    shouldClearNativeTimers?: boolean | undefined;
}
```

## 设备 {#device}

`emulate` 命令还支持模拟特定的移动设备或桌面设备。由于桌面浏览器引擎与移动端引擎不同，这绝不应被用于移动端测试。只有当你的应用程序针对较小的视口尺寸提供特定行为时，才应使用此功能。

对于设备，WebdriverIO 会：

- 根据描述符设置用户代理
- 设置视口和设备缩放因子
- 当描述符支持触摸时将 `maxTouchPoints` 设置为 `1`，否则清除触摸设置
- 当描述符为移动设备时设置移动端文本布局和视口 meta 标签，否则清除它们

在 Chrome 和 Edge 中，移动设备不会设置视口 meta 标签。因为在该覆盖设置下，Chromium 会将 `position: fixed` 元素布局在一个四倍于视口大小的盒子中。如果你的页面需要其视口 meta 标签，例如 `width=1024`，请同时调用 `browser.emulate('viewportMeta', true)`。此时固定元素会再次变得过大。

它不会根据设备名称推断屏幕尺寸或方向。视口并不是 `screen.width`。请使用 `screen` 和 `orientation` 作用域来设置这些内容。

视口更改会发送到调用 `emulate` 时的当前顶层上下文。恢复设备时会调整该上下文的大小，即使之后已切换到其他窗口也是如此。

如果浏览器拒绝了其中某个命令，之前的用户代理、视口、触摸、文本布局和视口 meta 设置都会被恢复，并返回该错误。自定义的用户代理或 `setViewport` 尺寸不会被替换为默认值。

```ts
const restore = await browser.emulate('device', 'iPhone 15')
// test your application ...

// reset user agent, viewport, touch, text layout and viewport meta
await restore()
```

WebdriverIO 维护了一个固定的[所有已定义设备](https://github.com/webdriverio/webdriverio/blob/main/packages/webdriverio/src/deviceDescriptorsSource.ts)列表。