---
id: visual-reporter
title: 可视化报告器
description: "基于 @wdio/visual-service 的 JSON 输出生成并浏览可视化报告，在本地或 CI 中审查视觉测试差异。"
---

可视化报告器（Visual Reporter）是 `@wdio/visual-service` 从 [v5.2.0](https://github.com/webdriverio/visual-testing/releases/tag/%40wdio%2Fvisual-service%405.2.0) 版本开始引入的一项新功能。该报告器允许用户将视觉测试服务生成的 JSON 差异报告可视化，并将其转换为人类可读的格式。它通过提供用于审查输出结果的图形界面，帮助团队更好地分析和管理视觉测试结果。

要使用此功能，请确保您已完成所需的配置，以生成必要的 `output.json` 文件。本文档将指导您设置、运行和理解可视化报告器。

# 前提条件

在使用可视化报告器之前，请确保您已将视觉测试服务配置为生成 JSON 报告文件：

```ts
export const config = {
    // ...
    services: [
        [
            "visual",
            {
                createJsonReportFiles: true, // Generates the output.json file
            },
        ],
    ],
};
```

有关更详细的设置说明，请参阅 WebdriverIO [视觉测试文档](./) 或 [`createJsonReportFiles`](./service-options.md#createjsonreportfiles-new)

# 安装

要安装可视化报告器，请使用 npm 将其作为开发依赖添加到您的项目中：

```bash
npm install @wdio/visual-reporter --save-dev
```

这将确保生成视觉测试报告所需的文件可用。

# 使用方法

## 构建可视化报告 {#building-the-visual-report}

在运行视觉测试并生成 `output.json` 文件后，您可以使用 CLI 或交互式提示来构建可视化报告。

### CLI 用法 {#cli-usage}

您可以运行以下 CLI 命令来生成报告：

```bash
npx wdio-visual-reporter --jsonOutput=<path-to-output.json> --reportFolder=<path-to-store-report> --logLevel=debug
```

#### 必需选项： {#required-options}

-   `--jsonOutput`：视觉测试服务生成的 `output.json` 文件的相对路径。该路径相对于您执行命令所在的目录。
-   `--reportFolder`：存储生成报告的相对目录。该路径同样相对于您执行命令所在的目录。

#### 可选选项： {#optional-options}

-   `--logLevel`：设置为 `debug` 以获取详细日志，这在排查问题时特别有用。

#### 示例 {#example}

```bash
npx wdio-visual-reporter --jsonOutput=/path/to/output.json --reportFolder=/path/to/report --logLevel=debug
```

这将在指定文件夹中生成报告，并在控制台中提供反馈。例如：

```bash
✔ Build output copied successfully to "/path/to/report".
⠋ Prepare report assets...
✔ Successfully generated the report assets.
```

#### 查看报告 {#viewing-the-report}

:::warning
**不通过本地服务器提供服务**而直接在浏览器中打开 `path/to/report/index.html` 是**无法**正常工作的。
:::

要查看报告，您需要使用一个简单的服务器，例如 [sirv-cli](https://www.npmjs.com/package/sirv-cli)。您可以使用以下命令启动服务器：

```bash
npx sirv-cli /path/to/report --single
```

这将生成类似于以下示例的日志。请注意，端口号可能会有所不同：

```logs
  Your application is ready~! 🚀

  - Local:      http://localhost:8080
  - Network:    Add `--host` to expose

────────────────── LOGS ──────────────────
```

现在，您可以在浏览器中打开提供的 URL 来查看报告。

### 使用交互式提示 {#using-interactive-prompts}

或者，您可以运行以下命令并回答提示来生成报告：

```bash
npx @wdio/visual-reporter
```

提示将引导您提供所需的路径和选项。最后，交互式提示还会询问您是否要启动服务器来查看报告。如果您选择启动服务器，该工具将启动一个简单的服务器并在日志中显示一个 URL。您可以在浏览器中打开此 URL 来查看报告。

![Visual Reporter CLI](/img/visual/cli-screen-recording.gif)

![Visual Reporter](/img/visual/visual-reporter.gif)

#### 查看报告 {#viewing-the-report-1}

:::warning
**不通过本地服务器提供服务**而直接在浏览器中打开 `path/to/report/index.html` 是**无法**正常工作的。
:::

如果您在交互式提示中选择**不**启动服务器，仍然可以通过手动运行以下命令来查看报告：

```bash
npx sirv-cli /path/to/report --single
```

这将生成类似于以下示例的日志。请注意，端口号可能会有所不同：

```logs
  Your application is ready~! 🚀

  - Local:      http://localhost:8080
  - Network:    Add `--host` to expose

────────────────── LOGS ──────────────────
```

现在，您可以在浏览器中打开提供的 URL 来查看报告。

# 报告演示

要查看报告的示例效果，请访问我们的 [GitHub Pages 演示](https://webdriverio.github.io/visual-testing/)。

# 理解可视化报告

可视化报告器以条理清晰的方式展示您的视觉测试结果。对于每次测试运行，您将能够：

-   轻松地在测试用例之间导航并查看汇总结果。
-   查看元数据，例如测试名称、所使用的浏览器以及比较结果。
-   查看显示检测到视觉差异位置的差异图像。

这种可视化呈现方式简化了测试结果的分析，使识别和解决视觉回归问题变得更加容易。

# CI 集成

我们正在努力支持不同的 CI 工具，例如 Jenkins、GitHub Actions 等。如果您愿意帮助我们，请通过 [Discord - Visual Testing](https://discord.com/channels/1097401827202445382/1186908940286574642) 与我们联系。