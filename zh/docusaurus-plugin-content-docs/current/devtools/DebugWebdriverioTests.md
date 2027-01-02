---
id: debug-webdriverio-tests
title: 调试 WebdriverIO 测试
description: "借助 DevTools 回放每一步的页面、截图、网络请求和控制台输出，找出 WebdriverIO 测试失败的原因，无论失败发生在本地还是仅在 CI 中。"
---

失败的 WebdriverIO 测试会告诉你是哪个命令或断言出了问题，但不会告诉你当时页面是什么样子、哪个请求失败了，或者浏览器控制台输出了什么。[WebdriverIO DevTools](/docs/devtools) 会为每个命令记录所有这些信息。使用**实时模式（live mode）**可以观察失败的测试、检查每一步并在本地重新运行；使用**追踪模式（trace mode）**可以为 CI 中的每次失败保留一个可回放的文件。它支持 Mocha、Jasmine 和 Cucumber，适用于桌面和移动浏览器以及 Appium 应用。原生应用没有页面或浏览器控制台，因此 DevTools 会改为记录每一步的截图和元素树；请参阅[移动端测试](/docs/devtools/mobile)。

## 设置 DevTools {#set-up-devtools}

安装该服务：

```sh
npm install @wdio/devtools-service --save-dev
```

将其添加到你的配置中：

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: ['devtools'],
}
```

该服务需要 Node.js 22.23.4+、24.22.1+ 或 26.15.1+，以及支持 WebDriver BiDi 的浏览器会话（Chrome 114+、Firefox 130+），WebdriverIO 会自动启用 BiDi。所有选项都列在 [WebdriverIO DevTools](/docs/devtools/wdio) 页面上。

## 在本地调试失败的测试 {#debug-a-failing-test-on-your-machine}

运行失败的 spec：

```sh
npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts
```

DevTools 仪表板会在一个新的浏览器窗口中打开，并随着测试运行逐步填充内容。运行结束后：

1. 在侧边栏中选择失败的测试。**Actions** 列表按执行顺序显示其命令，失败的命令会被标记出来。
2. 选择一个命令。浏览器面板会显示该命令执行后的页面状态，这样你就能看到预期的元素是否存在、是否被隐藏或被遮挡。
3. 使用底部的标签页查找原因：

| 你想了解 | 查看 |
| --- | --- |
| 错误以及引发错误的代码行 | **Errors**，然后通过 **Source** 查看测试代码 |
| 所选命令的调用参数及其返回值 | **Log** |
| API 调用是否失败或返回了意外结果 | **Network**，然后选择一个请求查看其请求头、状态和耗时 |
| 应用是否记录了错误或抛出了异常 | **Console** |

4. 修复测试或应用，然后点击该测试所在行的 ▶，仅重新运行该测试。重新运行会启动一个新的测试进程，因此会运行你修改后的代码，并将结果流式输出到同一个窗口中。

如果你想在测试的某个位置暂停并手动尝试命令，请使用 [`browser.debug()`](/docs/debugging#the-debug-command)。

## 调试本地通过但在 CI 中失败的测试 {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI 中没有屏幕可以打开仪表板，因此应改为记录追踪文件。仅在 CI 中切换到追踪模式，并且只保留失败的测试：

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
            : {}
        ]
    ]
}
```

在每个 worker 结束时，该服务会打印出它所保留的每个追踪文件的路径：

```text
DevTools trace saved to /path/to/project/test-results/login_e2e-logs-in-chrome/trace.zip
```

追踪文件会写入 WebdriverIO 配置文件旁边的 `test-results/` 文件夹中；如果你设置了 `outputDir`，则写入该目录下。通过的测试不会写入任何内容，因此全部通过的运行不会留下需要上传的文件。将该文件夹作为构建产物上传。以 GitHub Actions 为例：

```yaml title=".github/workflows/test.yml"
      - name: Run tests
        run: npx wdio run wdio.conf.ts

      - name: Upload DevTools traces
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v4
        with:
          name: devtools-traces
          path: |
            **/test-results/
            !**/node_modules/**
          if-no-files-found: ignore
```

要打开追踪文件，请下载构建产物，解压后运行：

```sh
npx show-trace test-results/
```

[追踪播放器](/docs/devtools/trace-player)会列出每个测试及其结果，失败的测试排在最前面。它拥有与仪表板相同的标签页，此外还提供 DOM 时间回溯、用于复制可用选择器的 **A11y** 标签页，以及可拖动浏览的运行过程胶片条。如果不想安装任何东西就打开追踪文件，可以将文件夹拖放到 [trace.webdriver.io](https://trace.webdriver.io) 上；文件只会在你的浏览器标签页中读取，不会上传到任何地方。

追踪文件默认会屏蔽密码字段以及 `Authorization`、`Cookie` 和 `Set-Cookie` 请求头。在分享追踪文件之前，可以添加 [`secrets`](/docs/devtools/dashboard#secret-redaction) 选项来屏蔽其他值，例如 API 令牌。

## 调试不稳定的测试 {#debug-a-flaky-test}

不稳定（flaky）的测试会在一次运行中失败，而在下一次运行中通过。与其并排阅读两份日志，不如直接比较这两次运行。

在本地，将鼠标悬停在失败测试所在的行上，然后点击 ▶ 旁边的"虫子加播放"图标。[Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) 会保留失败的运行，重新运行该测试，并打开 **Compare** 标签页，将两次运行按命令逐一对齐。两次运行首次出现差异的命令会被高亮显示，同时显示断言的期望值和实际值。

在 CI 中，将失败的测试重试一次，并修改上一节中的策略，使其同时保留每个需要重试的测试：

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    mochaOpts: {
        retries: 1
    },
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
            : {}
        ]
    ]
}
```

每次尝试都会写入各自的文件夹，例如第一次尝试写入 `test-results/login_e2e-logs-in-chrome/trace.zip`，重试写入 `test-results/login_e2e-logs-in-chrome-retry1/trace.zip`，这样你就可以将失败的尝试与通过的尝试并排打开。通过 `specFileRetries` 设置的重试会在新的 worker 中运行，不会被当作重试来跟踪；请使用框架自身的重试机制（`mochaOpts.retries` 或 `cucumberOpts.retry`）。其他策略列在[保留策略](/docs/devtools/wdio/trace-mode#retention--tracepolicy)中。

## 将失败交给编码智能体 {#hand-a-failure-to-a-coding-agent}

每个追踪文件都包含 `transcript.md`，这是一份 Markdown 格式的测试命令摘要，包含命令的选择器、值和错误。将你的智能体指向失败测试的文件夹，并让它先阅读 `transcript.md`；或者在播放器的 **Transcript** 标签页中点击 **Copy**，将记录和失败错误粘贴到聊天中。设置 `traceFormat: 'ndjson-directory'` 可以将追踪写为普通文件，智能体无需解压即可读取。其余设置请参阅 [AI 智能体](/docs/ai-agents)。

## 故障排除 {#troubleshooting}

**运行失败后 `test-results/` 为空。** 检查任务运行时是否设置了 `CI`，以便上面的配置选择追踪模式，并在输出中查找 `DevTools trace saved to` 这一行。使用 `tracePolicy: 'retain-on-failure'` 时，先失败后在重试中通过的测试会被视为通过，因此不会被保留；使用 `'retain-on-failure-and-retries'` 可以保留它。

**原生应用的 Network 标签页为空。** 原生应用没有可供读取请求的页面，而且 Appium 不提供 WebDriver BiDi。请使用 appium-interceptor 插件捕获应用的流量，该插件适用于 Android 上的 Appium 3，具体说明见[原生应用网络](/docs/devtools/mobile#native-app-network)。对于 Appium 会话，还需要在 capability 配置块中设置 `'wdio:enforceWebDriverClassic': true`。

## 后续步骤 {#next-steps}

- [追踪模式](/docs/devtools/wdio/trace-mode)：所有追踪选项，包括粒度、保留策略、截图和视频。
- [追踪播放器](/docs/devtools/trace-player)：播放器的标签页、键盘快捷键和可分享链接。
- [移动端测试](/docs/devtools/mobile)：在 Android 和 iOS 上调试 Appium 测试。
- [Allure 集成](/docs/devtools/allure)：将追踪文件附加到 Allure 报告中。
- [调试](/docs/debugging)：`browser.debug()`、IDE 断点和性能分析。