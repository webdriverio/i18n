---
id: ai-agents
title: 面向编码智能体的 WebdriverIO
description: 借助机器可读文档、WebdriverIO MCP 服务器和 DevTools 追踪，让 Cursor、Claude Code、Copilot 或其他编码智能体编写、运行和调试 WebdriverIO 测试。
---

如今，大多数 WebdriverIO 测试都是与编码智能体协作编写的。本页介绍如何为智能体提供做好这项工作所需的三样东西：**最新的文档**（让它编写 v10 代码，而不是靠猜测）、**驱动被测应用的方式**（让它能够探索 UI 并验证选择器），以及**可调试的测试运行**（让它能够自行修复失败的测试）。

## 1. 为智能体提供文档 {#1-give-your-agent-the-documentation}

本站的每个页面都提供干净的 Markdown 版本，不含导航、脚本或样式：

| 资源 | URL | 用途 |
| --- | --- | --- |
| 文档索引 | [`https://webdriver.io/llms.txt`](https://webdriver.io/llms.txt) | 所有页面的精选导览，每页附一行摘要。从这里开始。 |
| 完整文档 | [`https://webdriver.io/llms-full.txt`](https://webdriver.io/llms-full.txt) | 将完整文档合并为单个文件，适用于拥有大上下文窗口的智能体。 |
| 任意单个页面 | 在 URL 后追加 `.md`，例如 [`/docs/api/browser/url.md`](https://webdriver.io/docs/api/browser/url.md) | 精确加载智能体所需的页面。 |
| 内容协商 | 使用 `Accept: text/markdown` 请求任意 `/docs/*` URL | 适用于按原样获取 URL 的智能体和工具。 |

每个文档页面还提供一个 **Copy page** 菜单，可将页面复制为 Markdown，或直接在 ChatGPT、Claude 或 Cursor 中打开。

### 文档 MCP 服务器 {#docs-mcp-server}

文档还以远程 MCP 服务器的形式提供，地址为 `https://webdriver.io/mcp`。它为智能体提供三个工具：`search_docs` 用于查找合适的页面，`get_page` 用于以 Markdown 格式读取页面，`list_sections` 用于一次性加载整个章节。请将其与下文介绍的 WebdriverIO MCP 服务器一起添加：

```json title=".mcp.json"
{
    "mcpServers": {
        "webdriverio-docs": {
            "url": "https://webdriver.io/mcp"
        }
    }
}
```

对于 Claude Code，运行 `claude mcp add --transport http webdriverio-docs https://webdriver.io/mcp`。

## 让智能体使用 `wdio session` {#let-your-agent-use-wdio-session}

[`wdio session`](/docs/session) 可在多条 shell 命令之间保持 WebdriverIO 会话处于活动状态。智能体可以打开浏览器、手机或桌面应用，对屏幕上的内容生成快照，基于 ref 执行操作，并将有效的步骤导出为测试。这是编码智能体驱动应用的默认方式。当智能体应调用工具而非 shell 时，可以改用下一节中的 [MCP 服务器](/docs/mcp)。

将该技能安装到项目中：

```sh
npx wdio session skill --install .
```

这会写入 `.agents/skills/wdio-session/SKILL.md`。当你在 `npm init wdio` 中选择启用编码智能体支持时，它也会写入同一文件，并添加下文所述的项目规则。

智能体也可以自行创建项目。向导的每个问题都有对应的标志，`--yes` 会为其余问题填入默认值，因此它永远不会等待输入：

```sh
npm init wdio@latest . -- --yes --typescript --framework mocha --browsers chrome --reporters spec
```

`npm init wdio@latest -- --help` 会列出所有标志及其取值。参见[使用标志回答向导问题](/docs/gettingstarted#answer-the-wizard-with-flags)。[WebdriverIO Session](/docs/session) 章节涵盖了目标、快照、`exec`、导出和调试。命令参考：[wdio session 命令](/docs/session-commands)。

### 将文档添加到智能体 {#add-the-docs-to-your-agent}

要让文档在每次对话中都可用，请将索引添加到你的智能体：

- **Cursor**：在 Cursor 设置（_Indexing & Docs_）中将 `https://webdriver.io/llms.txt` 添加为自定义文档，然后在对话中通过 `@` 加上你为其指定的名称来引用它。
- **Claude Code / Codex / 其他 CLI 智能体**：将该链接添加到项目的 `AGENTS.md` 或 `CLAUDE.md` 中（参见下文的[项目规则](#3-add-project-rules)）。智能体会按需获取所需页面。

## 2. 让智能体驱动浏览器或应用 {#2-let-your-agent-drive-the-browser-or-app}

[WebdriverIO MCP 服务器](/docs/mcp)（`@wdio/mcp`）让智能体能够打开浏览器（Chrome、Firefox、Edge、Safari）、原生和混合移动应用（通过 Appium）以及云端设备，检查无障碍树，执行点击、输入和截图。智能体借助它在编写测试前探索页面、查找健壮的选择器，并逐步复现失败。

将其添加到 MCP 客户端配置中（例如项目中的 `.mcp.json` 或 `.cursor/mcp.json`）：

```json title=".mcp.json"
{
    "mcpServers": {
        "wdio-mcp": {
            "command": "npx",
            "args": ["-y", "@wdio/mcp"]
        }
    }
}
```

对于 Claude Code，可通过命令行注册：

```sh
claude mcp add --transport stdio wdio-mcp -- npx -y @wdio/mcp
```

有关会话选项，请参阅 [MCP 配置](/docs/mcp/configuration)；如需在 BrowserStack、Sauce Labs、TestMu AI 或 TestingBot 上运行，请参阅[云服务提供商](/docs/mcp/cloud-providers)。

## 3. 添加项目规则 {#3-add-project-rules}

当项目约定被明确写下来时，智能体会更可靠地遵循它们。请在测试项目的 `AGENTS.md`（或 `CLAUDE.md`、`.cursor/rules`）中添加类似以下的章节，并调整其中的路径和命令：

````md title="AGENTS.md"
## End-to-end tests (WebdriverIO v10)

- Docs: https://webdriver.io/llms.txt - fetch the relevant page as Markdown (append `.md`) before using an API you are not sure about. Do not use APIs from WebdriverIO v8 or older.
- Config: `wdio.conf.ts`. Specs: `test/specs/**/*.e2e.ts`. Page objects: `test/pageobjects/`.
- Run all tests: `npx wdio run wdio.conf.ts`
- Run a single spec: `npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts`
- Tests are async: always `await` commands, e.g. `await $('button').click()`. Never use the removed sync mode.
- Prefer user-facing selectors: accessibility name or text (`$('aria/Submit')`, `$('button=Submit')`), then `data-testid`. Avoid XPath and generated CSS classes.
- Rely on auto-waiting and `expect-webdriverio` matchers (`await expect($('h1')).toHaveText('Welcome')`) instead of `browser.pause()`.
- To explore the app or verify a selector, use the `wdio-mcp` MCP server.
- To drive the app from the shell, follow `.agents/skills/wdio-session/SKILL.md` (`npx wdio session`).
- When a test fails, read the DevTools trace in `test-results/` (see `transcript.md`) before changing code.
````

以上规则体现了[最佳实践](/docs/bestpractices)、[选择器](/docs/selectors)和[自动等待](/docs/autowait)中的建议。

## 4. 让智能体调试失败的测试 {#4-let-the-agent-debug-failing-tests}

[WebdriverIO DevTools](/docs/devtools) 服务可以为每次运行录制**追踪（trace）**：这是一种可移植的产物，包含逐步的 Markdown 记录，以及每个操作的截图、无障碍树快照和网络日志。这样，智能体无需浏览器窗口，就能获得与人类观看测试时相同的信息。

安装该服务并启用追踪模式：

```sh
npm install @wdio/devtools-service --save-dev
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: [
        ['devtools', {
            mode: 'trace',
            // 每个测试生成一个追踪，便于将单个失败交给智能体处理
            traceGranularity: 'test',
            // 使用普通文件而非 zip，便于智能体直接读取
            traceFormat: 'ndjson-directory'
        }]
    ]
}
```

运行结束后，追踪会写入 `test-results/`。将智能体指向失败测试对应的文件夹，并让它先阅读 `transcript.md`。有关所有选项（包括粒度和保留策略），请参阅[追踪模式](/docs/devtools/wdio/trace-mode)。

## 推荐工作流程 {#recommended-workflow}

1. 让智能体使用 MCP 服务器探索被测功能，并提出选择器建议。
2. 让它按照项目规则编写 spec 和页面对象，并根据需要获取 WebdriverIO 文档页面。
3. 让它使用 `--spec` 运行单个 spec，并反复迭代直到通过。
4. 如果测试在 CI 中失败，将该测试的追踪交给智能体，让它修复测试或报告缺陷。

## 后续步骤 {#next-steps}

- [入门指南](/docs/gettingstarted) - 使用 `npm init wdio@latest` 创建项目
- [WebdriverIO MCP](/docs/mcp) - MCP 服务器提供的所有工具
- [DevTools](/docs/devtools) - 实时模式和追踪模式
- [最佳实践](/docs/bestpractices) - 优秀的 WebdriverIO 测试是什么样的
- [从 v9 迁移到 v10](/docs/v10-migration#migrate-with-a-coding-agent) - 适用于现有测试套件的迁移技能