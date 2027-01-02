---
id: compare-options
title: 比较选项
description: "通过视觉敏感度、pixelmatch、移动端遮挡和报告选项，调整视觉服务比较截图的方式。"
---

比较选项是影响比较执行方式的选项。

:::info 注意
所有比较选项既可以在服务实例化时使用，也可以用于每一个单独的 `checkElement`、`checkScreen` 和 `checkFullPageScreen`。如果方法选项与服务实例化时设置的选项具有相同的键，则方法的比较选项将覆盖服务的比较选项值。
:::

## 视觉敏感度 {#visual-sensitivity}

---

:::info `ignore*` 选项的版本历史
当比较引擎从 ResembleJS 切换到 Pixelmatch 时，`ignore*` 预设的行为发生过一次变更，属于破坏性变更：

| 版本 | 引擎 | 说明 |
| --- | --- | --- |
| v9 及以下 | ResembleJS | 原始的 `ignore*` 语义（基于 RGB/亮度，使用 resemble 自身的预设顺序）。 |
| v10 及以上 | Pixelmatch | `ignore*` 预设映射到 pixelmatch 的阈值/AA 设置。当前的默认值和行为在下方各选项中分别说明；在此基础上的新功能/修复会在相关选项中以"Since"注释标出。 |
| v11 及以上 | Pixelmatch 8 | 颜色在 OKLab 色彩空间中使用 HyAB 距离进行比较（之前为 YIQ）。阈值刻度和 `ignore*` 预设没有变化，但不匹配百分比可能与 v10 略有不同。 |

:::

**后者优先的顺序：** 当同时启用多个 `ignore*` 标志时，实际只会应用一个预设，遵循以下顺序（后者优先）：`ignoreAlpha` → `ignoreAntialiasing` → `ignoreColors` → `ignoreLess` → `ignoreNothing`。系统会记录一条警告，说明最终生效的是哪个预设。

### `ignoreColors` {#ignorecolors}

<Option type="boolean" default="false" required="no">

-   **备注：** _也可用于 `checkElement`、`checkScreen()` 和 `checkFullPageScreen()`。它将覆盖插件设置_
-   **Since：** `v10.1.0`：使用 resemble 的亮度权重（`0.3/0.59/0.11`）进行仅亮度比较。

仅比较亮度，忽略色相/颜色差异。预设：严格阈值（约 16/255），不容忍抗锯齿。

**适用场景：** 颜色本身预计会变化（例如可换主题的 UI、在不同环境中会重新着色的图像），但你仍然希望捕获布局或亮度的变化。

</Option>
### `ignoreAlpha` {#ignorealpha}

<Option type="boolean" default="false" required="no">

-   **备注：** _也可用于 `checkElement`、`checkScreen()` 和 `checkFullPageScreen()`。它将覆盖插件设置_
-   **Since：** `v10.1.0`：独立于其他 `ignore*` 标志，应用其自身的阈值/AA 规则。

比较图像并忽略 alpha 通道的差异。预设：严格阈值（约 16/255），不容忍抗锯齿。

**适用场景：** 透明度/不透明度的渲染不稳定（例如遮罩层、半透明元素），但其下方的实际像素颜色很重要。

</Option>
### `ignoreAntialiasing` {#ignoreantialiasing}

<Option type="boolean" default="true" required="no">

-   **备注：** _也可用于 `checkElement`、`checkScreen()` 和 `checkFullPageScreen()`。它将覆盖插件设置_
-   **Since：** `v10`：默认值更改为 `true`（在 v9 及以下版本中为 `false`）。

在比较时容忍抗锯齿像素（宽松阈值约 32/255）。这是唯一容忍抗锯齿的预设，并且默认启用，因此子像素渲染噪声开箱即用时不会导致比较失败。如需严格比较，即抗锯齿像素也应算作不匹配，请设置为 `false`。

**用它来** 解决视觉测试不稳定最常见的原因：即使实际上没有任何变化，文本和形状边缘在不同机器/浏览器之间也会以略有不同的抗锯齿方式渲染。

</Option>
### `ignoreLess` {#ignoreless}

<Option type="boolean" default="false" required="no">

-   **备注：** _也可用于 `checkElement`、`checkScreen()` 和 `checkFullPageScreen()`。它将覆盖插件设置_
-   **Since：** `v10.1.0`：独立于其他 `ignore*` 标志，应用其自身的阈值/AA 规则。

使用宽松的 RGB 容差（在 YIQ 空间中每通道约 16/255）比较图像。预设：严格阈值，不容忍抗锯齿。

**适用场景：** 你希望为轻微的渲染噪声（JPEG 式压缩伪影、轻微的颜色舍入）留出一点余地，但不容忍抗锯齿。

</Option>
### `ignoreNothing` {#ignorenothing}

<Option type="boolean" default="false" required="no">

-   **备注：** _也可用于 `checkElement`、`checkScreen()` 和 `checkFullPageScreen()`。它将覆盖插件设置_
-   **Since：** `v10.1.0`：独立于其他 `ignore*` 标志，应用其自身的阈值/AA 规则。

使用零容差：任何像素差异都算作不匹配，包括抗锯齿。

**适用场景：** 你需要像素级精确地证明没有任何变化，例如验证某个修复没有引入任何回归，无论多么微小。

</Option>
### `scaleImagesToSameSize` {#scaleimagestosamesize}

<Option type="boolean" default="false" required="no">

-   **备注：** _也可用于 `checkElement`、`checkScreen()` 和 `checkFullPageScreen()`。它将覆盖插件设置_

在执行比较之前将两张图像缩放到相同尺寸。强烈建议启用 `ignoreAntialiasing` 和 `ignoreAlpha`

</Option>
## 直接控制 pixelmatch {#direct-pixelmatch-control}

---

:::info 在 v10.1.0 中新增
`compareOptions.pixelmatch` 在 v9（ResembleJS）中没有对应项。它是一种全新的方式，可直接控制比较引擎，而不是使用 `ignore*` 预设。
:::

### `compareOptions.pixelmatch` {#compareoptionspixelmatch}

<Option type="object" default="undefined" required="no">

-   **备注：** _也可用于 `checkElement`、`checkScreen()` 和 `checkFullPageScreen()`。它将覆盖该特定方法的插件设置_
-   **新增于：** `v10.1.0`

将设置直接传递给 [pixelmatch](https://github.com/mapbox/pixelmatch)，而不是使用 `ignore*` 预设。**当五个 `ignore*` 预设过于粗略时使用此选项：** 你需要一个预设未提供的特定阈值，或者希望在报告/CI 输出中获得真正易读的差异图像，而不是默认的品红色高亮。

:::warning 在同一个选项对象中互斥
在**同一个**选项对象中同时放入任何 `ignore*` 键和 `pixelmatch` 会抛出 `CompareOptionsConflictError`，即使 `ignore*` 的值为 `false`（参见下面的无效示例）。每个对象只能选择一种模式：`ignore*` 预设或 `pixelmatch`，绝不能同时使用。

这仅适用于单个对象内部。服务配置和方法调用的选项是不同的对象，因此 `check*` 调用**允许**使用与服务配置不同的模式，例如服务使用 `ignore*` 预设，而某次调用改为传入 `pixelmatch`（反之亦然）。这种情况下不会报错，只会记录一条警告，说明比较模式已切换。
:::

| 字段 | 类型 | 默认值 | 用途 |
| --- | --- | --- | --- |
| `threshold` | `number` | `0.1` | 敏感度，范围从 0（任何像素差异都会失败）到 1（几乎不会失败）。用它来精确设定一个敏感度值，而不是选择最接近的 `ignore*` 预设。 |
| `includeAA` | `boolean` | `false` | `true` 会将抗锯齿边缘像素计为不匹配；`false` 则容忍它们。如果字体/形状边缘渲染差异导致不稳定的失败，请关闭此项。 |
| `diffColor` | `[number, number, number]` | `[255, 0, 255]`（品红色） | 差异图像中不匹配像素的 RGB 颜色。如果品红色与你的 UI 融为一体（例如粉色/紫色主题）导致难以发现不匹配，请更改它。 |
| `aaColor` | `[number, number, number]` | `[255, 0, 255]`（品红色） | 抗锯齿像素的 RGB 颜色，与真正的不匹配在视觉上区分开来，让你一眼就能区分"渲染噪声"和"真正的 bug"。 |
| `diffColorAlt` | `[number, number, number]` | `[255, 0, 255]`（品红色） | 新增或移除（而不仅仅是重新着色）的像素的 RGB 颜色，有助于区分布局偏移与颜色变化。 |
| `alpha` | `number` | `0.1` | 差异叠加层在实际截图上的不透明度。调高可让差异在报告中更醒目；调低则仍能清晰看到底层 UI。与 `ignoreAlpha` 预设无关。 |
| `diffMask` | `boolean` | `false` | 设置为 `true` 时仅输出原始差异（透明背景），而不是绘制在截图上的差异，适用于构建你自己的自定义差异查看器/报告。 |
| `checkerboard` | `boolean` | `true` | 控制半透明像素在差异图中的渲染方式。如果棋盘格图案容易与截图中的真实内容混淆，请关闭此项。 |

**服务配置：**

```js
// wdio.conf.js
export const config = {
    // ...
    services: [
        ['visual', {
            compareOptions: {
                pixelmatch: {
                    threshold: 0.063,
                    includeAA: true,
                },
            },
        }],
    ],
}
```

**当服务使用 `ignore*` 预设时的方法覆盖：**

```js
await browser.checkScreen('homepage', {
    pixelmatch: { threshold: 0.05 },
})
```

**当服务使用 `pixelmatch` 时的方法覆盖：**

```js
await browser.checkScreen('homepage', {
    ignoreLess: true,
})
```

**无效：抛出 `CompareOptionsConflictError`**

```js
compareOptions: {
    ignoreLess: false,
    pixelmatch: { threshold: 0.063 },
}
```

完整的选项语义请参阅 [pixelmatch 文档](https://github.com/mapbox/pixelmatch)。

</Option>
## 移动端遮挡 {#mobile-block-outs}

---

### `blockOutStatusBar` {#blockoutstatusbar}

<Option type="boolean" default="true" required="no">

-   **备注：** _也可用于 `checkElement`、`checkScreen()` 和 `checkFullPageScreen()`。它将覆盖插件设置。此选项**仅适用于移动端**_

在比较期间自动遮挡状态栏和地址栏。这可以防止因时间、wifi 或电池状态而导致的失败。

</Option>
### `blockOutToolBar` {#blockouttoolbar}

<Option type="boolean" default="true" required="no">

-   **备注：** _也可用于 `checkElement`、`checkScreen()` 和 `checkFullPageScreen()`。它将覆盖插件设置。此选项**仅适用于移动端**_

自动遮挡工具栏。

</Option>
### `blockOutSideBar` {#blockoutsidebar}

<Option type="boolean" default="true" required="no">

-   **备注：** _只能用于 `checkScreen()`。它将覆盖插件设置。此选项**仅适用于 iPad**_

在比较期间，自动遮挡处于横屏模式的 iPad 的侧边栏。这可以防止因标签页/私密浏览/书签等原生组件而导致的失败。

</Option>
## 结果与报告 {#results--reporting}

---

### `rawMisMatchPercentage` {#rawmismatchpercentage}

<Option type="boolean" default="false" required="no">

-   **备注：** _也可用于 `checkElement`、`checkScreen()` 和 `checkFullPageScreen()`。它将覆盖插件设置_

如果为 true，返回的百分比将类似于 `0.12345678`，默认为 `0.12`

</Option>
### `returnAllCompareData` {#returnallcomparedata}

<Option type="boolean" default="false" required="no">

-   **备注：** _也可用于 `checkElement`、`checkScreen()` 和 `checkFullPageScreen()`。它将覆盖插件设置_

这将返回所有比较数据，而不仅仅是不匹配百分比

</Option>
### `saveAboveTolerance` {#saveabovetolerance}

<Option type="number" default="0" required="no">

-   **备注：** _也可用于 `checkElement`、`checkScreen()` 和 `checkFullPageScreen()`。它将覆盖插件设置_

`misMatchPercentage` 的允许值，在此值以内不会保存带有差异的图像

</Option>
### `diffPixelBoundingBoxProximity` {#diffpixelboundingboxproximity}

<Option type="number" default="5" required="no">

-   **备注：** _也可用于 `checkElement`、`checkScreen()` 和 `checkFullPageScreen()`。仅在启用 [`createJsonReportFiles`](/docs/visual-testing/service-options#createjsonreportfiles) 时相关。_

在 JSON 报告中用于将差异像素分组的像素邻近距离。值越高，会将更多像素归入更少的边界框；值越低，产生的边界框越精确但数量越多。

</Option>