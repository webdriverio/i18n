---
id: githubactions
title: Github Actions
description: "通过向仓库添加工作流文件，在 GitHub Actions 上运行你的 WebdriverIO 测试。"
---

如果你的仓库托管在 Github 上，你可以使用 [Github Actions](https://docs.github.com/en/actions) 在 Github 的基础设施上运行测试。

1. 每次推送更改时
2. 每次创建拉取请求时
3. 在计划的时间
4. 通过手动触发

在仓库的根目录中，创建一个 `.github/workflows` 目录。添加一个 Yaml 文件，例如 `.github/workflows/ci.yaml`。你将在其中配置如何运行测试。

参考实现请见 [jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml)，以及[示例测试运行](https://github.com/webdriverio/jasmine-boilerplate/actions?query=workflow%3ACI)。

```yaml reference
https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml
```

有关创建工作流文件的更多信息，请参阅 [Github 文档](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/manually-running-a-workflow?tool=cli)。

## Windows 运行器上的 Firefox {#firefox-on-windows-runners}

默认情况下，Geckodriver 会在 `C:` 系统盘上的 `%TEMP%` 中创建每个临时 Firefox 配置文件。在 GitHub 托管的 Windows 运行器上，多个同时启动的 Firefox 会话会占满 `C:` 的磁盘队列。正在运行的 Firefox 会话随后会停止响应 5 到 20 秒，导致测试超时。

当 WebdriverIO 在 GitHub Actions 中（设置了 `RUNNER_TEMP`）于 Windows 上启动 Geckodriver 时，它会在 `RUNNER_TEMP` 中创建 Firefox 配置文件，在 GitHub 托管的运行器上该目录位于 `D:`。Geckodriver 仍会在会话结束时删除每个配置文件。你设置的 `profileRoot` 始终优先。若要将配置文件保留在 `%TEMP%` 中：

```ts title="wdio.conf.ts"
import os from 'node:os'

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'firefox',
        'wdio:geckodriverOptions': { profileRoot: os.tmpdir() }
    }]
}
```

在 `windows-latest`（Windows Server 2025，2 核，4 个逻辑处理器）上测量，同时运行最多 4 个 Chrome 和 Firefox 会话，各 10 个作业：

| 配置文件位置 | 5 秒或以上的 Firefox 停顿 | 会话启动（`POST /session`），中位数 / 最大值 |
|---|---|---|
| `C:` 上的 `%TEMP%` | 14 次，出现在 10 个作业中的 7 个 | 7.3 秒 / 36.0 秒 |
| `D:` 上的 `RUNNER_TEMP` | 0 | 2.3 秒 / 13.0 秒 |

其他 CI 系统不会设置 `RUNNER_TEMP`，因此配置文件保留在 `%TEMP%` 中。如果你在这些系统上也遇到同样的停顿，请将 `profileRoot` 设置为非系统盘上的某个文件夹：

| CI 系统 | WebdriverIO 中的默认值 | CI 的临时文件夹 |
|---|---|---|
| GitHub Actions，GitHub 托管 | 配置文件位于 `RUNNER_TEMP`（`D:`） | `RUNNER_TEMP` |
| GitHub Actions，自托管 | 配置文件位于 `RUNNER_TEMP`（请确认它不在系统盘上） | `RUNNER_TEMP` |
| Azure Pipelines | `%TEMP%`（未测量） | `AGENT_TEMPDIRECTORY` |
| Jenkins | `%TEMP%` | `WORKSPACE_TMP` |
| 其他 CI 系统 | `%TEMP%` | — |