---
id: cli-wizard
title: CLI 向导
description: "使用 OCR CLI 向导，无需运行测试即可检查 OCR 服务能在图像中识别出哪些文本。"
---

您可以使用 OCR CLI 向导，在不运行测试的情况下验证图像中能识别出哪些文本。您只需要：

-   已将 `@wdio/ocr-service` 安装为依赖项，请参阅[入门指南](./getting-started)
-   一张您想要处理的图像

然后运行以下命令启动向导

```sh
npx ocr-service
```

这将启动一个向导，引导您完成选择图像以及使用 haystack 和高级模式的步骤。向导会提出以下问题

## How would you like to specify the file? {#how-would-you-like-to-specify-the-file}

可以选择以下选项

-   Use a "file explorer"
-   Type the file path manually

### Use a "file explorer" {#use-a-file-explorer}

CLI 向导提供了使用“文件浏览器”在您的系统中搜索文件的选项。它从您调用该命令的文件夹开始。选择图像后（使用方向键和 ENTER 键），您将进入下一个问题

### Type the file path manually {#type-the-file-path-manually}

这是指向您本地计算机上某个文件的直接路径

### Would you like to use a haystack? {#would-you-like-to-use-a-haystack}

在这里，您可以选择需要处理的区域。这可以加快处理速度，或减少/缩小 OCR 引擎可能识别出的文本量。您需要根据以下问题提供 `x`、`y`、`width`、`height` 数据：

-   Enter the x coordinate:
-   Enter the y coordinate:
-   Enter the width:
-   Enter the height:

## Do you want to use the advanced mode? {#do-you-want-to-use-the-advanced-mode}

高级模式将包含额外的功能，例如：

-   设置对比度
-   未来将推出更多功能

## 演示 {#demo}

以下是一个演示

<video controls width="100%">
  <source src="/img/ocr/ocr-service-cli.mp4" />
</video>