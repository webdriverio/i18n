---
id: interactive-test-rerunning
title: 交互式测试重新运行与可视化
description: "通过实时浏览器预览和每条命令的截图观察测试运行，然后在 DevTools UI 中重新运行单个测试或测试套件。"
---

通过实时浏览器预览以及在每条 WebDriver 命令执行后自动捕获的截图，实时观察测试的执行过程。UI 会展示测试执行的完整可视化时间线，显示每一步中浏览器的确切状态。

初次测试运行完成后，在 DevTools UI 中点击任意测试用例或测试套件即可立即重新执行。这样无需重启整个测试运行器或修改代码，从而大幅加快调试周期。

**主要功能：**
- **实时可视化** - 在每条命令（click、toBeExisting 等）执行后自动捕获截图
- **实时浏览器预览** - 在测试执行期间查看应用程序的当前状态
- **命令时间线** - 查看每个操作带有时间戳的详细日志
- **交互式重新运行** - 点击任意测试或套件即可立即重新执行
- **同一仪表板窗口** - 重新运行的结果会流式传输到现有的仪表板窗口中，而不会打开新标签页
- **重新运行复用浏览器** - 某个 spec 文件的首次重新运行会启动一个浏览器并保持其打开；之后对该文件的每次重新运行都会连接到这个浏览器，因此不会启动任何 launcher、driver 或浏览器，并从浏览器缓存中加载页面。在每次此类重新运行之前，浏览器都会被重置（关闭多余窗口、删除 cookie、清除上一个源的存储，并将页面停留在 `about:blank`）。"全部运行"、Cucumber、多个 capabilities 以及其他运行器仍会像以前一样启动全新的测试进程；可通过 `warmReruns: false` 关闭此功能。"停止"会结束保留的会话，关闭仪表板则会结束所有保留的会话。如果保留会话背后的 driver 是由 WebdriverIO 启动的，它会随会话一同停止；而你的配置所连接的 driver（通过 `port`、远程主机或路径，或云服务凭据）则会继续运行。如果某次重新运行在到达保留会话之前就退出了（例如编辑后的配置加载失败），该会话将被结束，因此该文件的下一次重新运行会启动一个全新的浏览器。如果某次重新运行在完成清理之前被终止或崩溃，也会如此处理，因为该会话可能仍保留着那次运行所设置的内容
- **可滚动的历史记录** - 回顾测试执行中的任意时间点
- **监听模式** - 在 `wdio run wdio.conf.ts --watch` 下，spec 文件更改后的每次运行都会报告到同一个仪表板：重新运行会连接到上一次运行保持打开的浏览器会话，并显示为一次新的运行

## 演示 {#demo}

### ▶️ 测试运行器 {#️-test-runner}
![Test Runner Demo](/img/devtools/test-runner.gif)

### 🛠️ 测试重新运行器 {#️-test-rerunner}
![Test Rerunner Demo](/img/devtools/test-rerunner.gif)

### 🛑 停止测试运行器 {#-stop-test-runner}
![Stop Test Runner Demo](/img/devtools/stop-runner.gif)

### ⚡ 操作、快照与命令日志 {#-actions-snapshot--command-logs}
![Actions, Snapshot & Command Logs Demo](/img/devtools/actions-command-logs.gif)