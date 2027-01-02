---
id: faq
title: 常见问题
description: "查找常见视觉测试问题的答案，例如更新基准图像、修复 Canvas 安装错误以及升级到 v10。"
---

### 当我想运行 `check(Screen/Element/FullPageScreen)` 时，是否需要使用 `save(Screen/Element/FullPageScreen)` 方法？ {#do-i-need-to-use-a-savescreenelementfullpagescreen-methods-when-i-want-to-run-checkscreenelementfullpagescreen}

不需要。`check(Screen/Element/FullPageScreen)` 会自动为你完成这一操作。

### 我的视觉测试因存在差异而失败，如何更新基准图像？ {#my-visual-tests-fail-with-a-difference-how-can-i-update-my-baseline}

你可以通过在命令行中添加参数 `--update-visual-baseline` 来更新基准图像。这将会

-   自动复制实际截取的屏幕截图并将其放入基准文件夹中
-   如果存在差异，测试将会通过，因为基准图像已被更新

**用法：**

```sh
npm run test.local.desktop  --update-visual-baseline
```

在 info/debug 日志模式下运行时，你将看到添加了以下日志

```logs
[0-0] ..............
[0-0] #####################################################################################
[0-0]  INFO:
[0-0]  Updated the actual image to
[0-0]  /Users/wswebcreation/Git/wdio/visual-testing/localBaseline/chromel/demo-chrome-1366x768.png
[0-0] #####################################################################################
[0-0] ..........
```

### Width and height cannot be negative {#width-and-height-cannot-be-negative}

可能会抛出错误 `Width and height cannot be negative`。十有八九，这与为不在视图中的元素创建图像有关。在尝试为元素创建图像之前，请务必确保该元素处于视图中。

### 在 Windows 上安装 Canvas 失败并出现 Node-Gyp 日志 {#installation-of-canvas-on-windows-failed-with-node-gyp-logs}

如果你在 Windows 上因 Node-Gyp 错误而遇到 Canvas 安装问题，请注意这仅适用于版本 4 及更低版本。为避免这些问题，请考虑升级到版本 5 或更高版本，这些版本没有此类依赖。版本 5 到 9 使用 [Jimp](https://github.com/jimp-dev/jimp) 进行图像处理；版本 10 及以上使用 [fast-png](https://github.com/image-js/fast-png) 和 [Pixelmatch](https://github.com/mapbox/pixelmatch)，没有原生依赖。

如果你仍需解决版本 4 的问题，请查看：

-   [入门指南](/docs/visual-testing#system-requirements)中的 Node Canvas 部分
-   [这篇文章](https://spin.atomicobject.com/2019/03/27/node-gyp-windows/)，了解如何修复 Windows 上的 Node-Gyp 问题。（感谢 [IgorSasovets](https://github.com/IgorSasovets)）

### 我升级到了 v11，为什么差异百分比发生了变化？ {#i-upgraded-to-v11-why-did-a-mismatch-percentage-change}

在 v11 中，比较引擎为 pixelmatch 8，它在 OKLab 色彩空间中使用 HyAB 距离（而非 YIQ）来衡量颜色差异。阈值范围（`0` 到 `1`）和 `ignore*` 预设没有变化，但对于相同的图像，差异像素的数量可能会略有变化（在真实屏幕截图上约为 −3 % 到 +3 %）。如果某个检查依赖于精确的差异百分比或严格的容差，请重新检查，并且仅在新结果正确时才使用 `--update-visual-baseline` 更新基准图像。某些修复也可能会使基准图像发生一次性变化，例如 iOS 上大于视口的元素截图不再出现黑色区域。请参阅 [v11 迁移指南](https://github.com/webdriverio/visual-testing/blob/main/docs/v11-migration.md)。

### 我升级到了 v10，为什么我的视觉测试失败了？ {#i-upgraded-to-v10-why-are-my-visual-tests-failing}

在 v10 中，比较引擎从 ResembleJS 更换为 [Pixelmatch](https://github.com/mapbox/pixelmatch)。Pixelmatch 使用感知（YIQ）颜色模型而非原始 RGB，因此差异百分比与 v9 不同。你的测试并没有损坏，只是需要重新生成一次基准图像。使用 `--update-visual-baseline` 运行测试以接受新值，或者删除你的基准文件夹，让 `autoSaveBaseline` 重新创建它。