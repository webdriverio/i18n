---
id: gettingstarted
title: 入门指南
description: 使用 npm init wdio@latest 创建 WebdriverIO 项目，运行你的第一个测试，并找到适合你所用平台的下一篇指南。
---

只需一条命令即可在现有项目或新项目中设置 WebdriverIO，然后运行你的第一个测试。配置向导会询问你想要测试的内容（Web、移动端、桌面端或 VS Code 扩展）、要使用的框架和报告器，并为你安装所有内容。

:::info
这是 WebdriverIO __v10__ 的文档。仍在使用 v9？请参阅 [v9 文档](https://v9.webdriver.io)或按照 [v10 迁移指南](/docs/v10-migration)进行操作。
:::

:::tip 正在使用编码代理？
将其指向 [`https://webdriver.io/llms.txt`](https://webdriver.io/llms.txt)，或连接位于 `https://webdriver.io/mcp` 的文档 MCP 服务器。请参阅[面向编码代理的 WebdriverIO](/docs/ai-agents)。
:::

## 初始化 WebdriverIO 设置 {#initiate-a-webdriverio-setup}

[WebdriverIO 入门工具包](https://www.npmjs.com/package/create-wdio)可以为现有项目或新项目添加完整的 WebdriverIO 设置。在现有项目的根目录中运行：

<Tabs
  defaultValue="npm"
  values={[
    {label: 'NPM', value: 'npm'},
    {label: 'Yarn', value: 'yarn'},
    {label: 'pnpm', value: 'pnpm'},
    {label: 'bun', value: 'bun'},
  ]
}>
<TabItem value="npm">

```sh
npm init wdio@latest .
```

或者，如果你想创建一个新项目：

```sh
npm init wdio@latest ./path/to/new/project
```

</TabItem>
<TabItem value="yarn">

:::note

在 Yarn 2 或更高版本中，不支持 Plug'n'Play。在运行向导之前，请将 `nodeLinker: node-modules` 添加到项目的 `.yarnrc.yml` 文件中：

```sh
echo 'nodeLinker: node-modules' >> .yarnrc.yml
```

不支持 Yarn 1。

:::

```sh
yarn create wdio .
```

或者，如果你想创建一个新项目：

```sh
yarn create wdio ./path/to/new/project
```

</TabItem>
<TabItem value="pnpm">

```sh
pnpm create wdio@latest .
```

或者，如果你想创建一个新项目：

```sh
pnpm create wdio@latest ./path/to/new/project
```

在 pnpm 11 或更高版本中，向导会将 `strictDepBuilds: false` 保存到项目的 `pnpm-workspace.yaml` 文件中：这样 pnpm 会跳过已安装包的构建脚本，而不是因这些脚本而失败。WebdriverIO 不需要这些脚本。如果只有父文件夹中存在 `pnpm-workspace.yaml` 文件，向导不会更改任何文件，而是告诉你应在何处添加该设置。

</TabItem>
<TabItem value="bun">

```sh
bun create wdio@latest .
```

或者，如果你想创建一个新项目：

```sh
bun create wdio@latest ./path/to/new/project
```

</TabItem>
</Tabs>

这条命令会下载 WebdriverIO CLI 工具并运行配置向导，帮助你配置测试套件。

<CreateProjectAnimation />

向导会提出一系列问题，引导你完成设置。你可以传递 `--yes` 参数来选择默认设置，该设置将使用 Mocha 和 Chrome，并采用 [Page Object](https://martinfowler.com/bliki/PageObject.html) 模式。

<Tabs
  defaultValue="npm"
  values={[
    {label: 'NPM', value: 'npm'},
    {label: 'Yarn', value: 'yarn'},
    {label: 'pnpm', value: 'pnpm'},
    {label: 'bun', value: 'bun'},
  ]
}>
<TabItem value="npm">

```sh
npm init wdio@latest . -- --yes
```

</TabItem>
<TabItem value="yarn">

在 Yarn 2 或更高版本中，请先将 `nodeLinker: node-modules` 添加到项目的 `.yarnrc.yml` 文件中：不支持 Plug'n'Play。

```sh
yarn create wdio . --yes
```

</TabItem>
<TabItem value="pnpm">

```sh
pnpm create wdio@latest . --yes
```

</TabItem>
<TabItem value="bun">

```sh
bun create wdio@latest . --yes
```

</TabItem>
</Tabs>

### 使用标志回答向导问题 {#answer-the-wizard-with-flags}

向导中的每个问题都有对应的命令行标志。标志会回答对应的问题，向导只会询问其余问题。与 `--yes` 一起使用时，向导会对其余问题使用默认值且从不提示，这正是编码代理或 CI 作业所需要的：

```sh
# 使用 JavaScript 的 Cucumber，带有 spec 和 JUnit 报告器
npm init wdio@latest . -- --yes --framework cucumber --no-typescript --reporters spec,junit

# 使用 Firefox 和 Edge 代替 Chrome
npm init wdio@latest . -- --yes --browsers firefox,edge

# 使用 Appium 测试 Android 应用
npm init wdio@latest . -- --yes --mobile-environment android

# React 组件测试
npm init wdio@latest . -- --yes --runner component --preset react

# 写入配置，但自行安装依赖
npm init wdio@latest . -- --yes --no-npm-install
```

使用 Yarn、pnpm 和 bun 时，传递标志无需 `--` 分隔符，例如 `pnpm create wdio@latest . --yes --framework cucumber`。

最常用的标志：

| 标志 | 值 |
| --- | --- |
| `--runner` | `e2e`（默认）、`component`、`desktop`、`vscode`、`roku` |
| `--framework` | `mocha`（默认）、`jasmine`、`cucumber`、`vitest`、`serenity-mocha`、`serenity-jasmine`、`serenity-cucumber` |
| `--typescript` / `--no-typescript` | 当项目包含 `tsconfig.json` 时，默认使用 TypeScript |
| `--browsers` | 以逗号分隔的列表，可选 `chrome`（默认）、`firefox`、`safari`、`edge` |
| `--mobile-environment` | `android`、`ios` |
| `--backend` | `local`（默认）、`saucelabs`、`browserstack`、`experitest`、`grid`、`other` |
| `--preset` | `lit`、`vue`、`svelte`、`solid`、`stencil`、`react`、`preact`、`other`，需配合 `--runner component` |
| `--desktop-framework` | `electron`、`tauri`、`dioxus`、`macos`，需配合 `--runner desktop` |
| `--reporters`、`--services`、`--plugins` | 以逗号分隔的简称，例如 `--reporters spec,junit --services visual` |
| `--agent-support` / `--no-agent-support` | 写入 `AGENTS.md` 部分和 `wdio-session` 技能（默认开启） |
| `--npm-install` / `--no-npm-install` | 安装依赖（默认开启） |

`npm init wdio@latest -- --help` 会列出每个标志、其接受的值以及它所回答的问题。布尔标志可使用 `--no-` 前缀。相同的标志也适用于 `npx wdio config`。

向导会根据你的设置检查每个标志。如果遇到未知值、针对向导不会询问的问题的标志，或向导不会为你的设置提供的值，向导会在写入任何文件之前以退出码 2 停止：

```
Error: --preset does not apply to this setup. UI framework of your components (with --runner component).
```

## 手动安装 CLI {#install-cli-manually}

你也可以通过以下方式手动将 CLI 包添加到项目中：

```sh
npm i --save-dev @wdio/cli
npx wdio --version # 输出例如 `8.13.10`

# 运行配置向导
npx wdio config
```

pnpm 11 会因 `edgedriver` 和 `geckodriver` 的安装脚本而以 `ERR_PNPM_IGNORED_BUILDS` 停止安装。这些脚本仅用于预先下载驱动程序，而 WebdriverIO 会在会话启动时下载缺失的驱动程序。要跳过它们，请将它们添加到 `pnpm-workspace.yaml` 中的 `allowBuilds`。如果要保留预下载，请将条目设置为 `true`：

```yaml
allowBuilds:
  edgedriver: false
  geckodriver: false
```

## 运行测试 {#run-test}

你可以使用 `run` 命令并指向刚刚创建的 WebdriverIO 配置来启动测试套件：

```sh
npx wdio run ./wdio.conf.js
```

如果你想运行特定的测试文件，可以添加 `--spec` 参数：

```sh
npx wdio run ./wdio.conf.js --spec example.e2e.js
```

或者在配置文件中定义套件，只运行某个套件中定义的测试文件：

```sh
npx wdio run ./wdio.conf.js --suite exampleSuiteName
```

## 在脚本中运行 {#run-in-a-script}

如果你想在 Node.JS 脚本中以[独立模式](/docs/setuptypes#standalone-mode)将 WebdriverIO 用作自动化引擎，也可以直接安装 WebdriverIO 并将其作为包使用，例如生成网站的截图：

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fc362f2f8dd823d294b9bb5f92bd5991339d4591/getting-started/run-in-script.js#L2-L19
```

__注意：__所有 WebdriverIO 命令都是异步的，需要使用 [`async/await`](https://javascript.info/async-await) 正确处理。

## 录制测试 {#record-tests}

WebdriverIO 提供了一些工具，通过录制你在屏幕上的测试操作并自动生成 WebdriverIO 测试脚本，帮助你快速入门。更多信息请参阅[使用 Chrome DevTools Recorder 录制测试](/docs/record)。

## 系统要求 {#system-requirements}

你需要安装 [Node.js](http://nodejs.org)。

- 至少安装 v22.23.4、v24.22.1 或 v26.12.1（或这些版本线的更高版本）。这些是首批包含针对 eMudhra 中间 CA 泄露事件的[更新 CA 存储](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases)的版本
- 仅官方支持已经是或将成为 LTS 的版本

如果你的系统当前未安装 Node，我们建议使用 [NVM](https://github.com/creationix/nvm) 或 [Volta](https://volta.sh/) 等工具来帮助管理多个 Node.js 版本。NVM 是一个流行的选择，Volta 也是一个不错的替代方案。

## 观看介绍视频 {#watch-the-introduction}

<LiteYouTubeEmbed
    id="rA4IFNyW54c"
    title="Getting Started with WebdriverIO"
/>

更多视频请访问[官方 YouTube 频道](https://youtube.com/@webdriverio)。

## 后续步骤 {#next-steps}

- 选择你的平台：[Web 浏览器](/docs/platforms/web)、[移动应用](/docs/platforms/mobile)、[桌面应用](/docs/platforms/desktop)或[扩展与编辑器](/docs/platforms/apps-and-extensions)
- 了解如何[选择元素](/docs/selectors)和编写[断言](/docs/assertion)
- 在 [`wdio.conf.ts`](/docs/configurationfile) 中配置测试运行器
- 在 [Discord](https://discord.webdriver.io) 上获取帮助