---
id: debug-nightwatch-tests
title: 调试 Nightwatch 测试
description: "无需修改测试即可调试 Nightwatch.js 测试：在本地和 CI 中回放每条命令对应的页面、截图、网络请求和控制台输出。"
---

失败的 Nightwatch 测试会告诉你是哪条命令或断言出错了，但不会告诉你那一刻页面是什么样子、哪个请求失败了，或者浏览器控制台输出了什么。[WebdriverIO DevTools](/docs/devtools) 会为每条 Nightwatch 命令记录所有这些信息，只需在 Nightwatch 配置中添加一项，无需修改测试文件。使用**实时模式（live mode）**观察失败的测试、检查每个步骤并在本地重新运行；使用**追踪模式（trace mode）**在 CI 中保存可回放的失败记录文件。它支持 Nightwatch 的 `describe`/`it` 和 exports-object 接口以及 Cucumber，适用于桌面和移动浏览器以及 Appium 应用。原生应用没有页面或浏览器控制台，因此 DevTools 会改为记录每个步骤的截图和元素树；参见[移动端测试](/docs/devtools/mobile)。

## 设置 DevTools {#set-up-devtools}

安装适配器：

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

将其作为 `globals` 添加到配置中：

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools()
    }
  }
}
```

`'goog:loggingPrefs'` 使适配器能够从 Chrome 读取网络请求。`webSocketUrl: true` 使其能够在每个页面自身的脚本运行之前加载页面录制器，从而在导航之后立即准确地回放页面。该适配器需要 Node.js 22.23.4+、24.22.1+ 或 26.15.1+，以及 Nightwatch 3 或更高版本。对于 Cucumber，还需按照 [Nightwatch DevTools](/docs/devtools/nightwatch#cucumber--bdd) 页面所示注册其钩子。

你的测试保持不变。下面是一个普通的 Nightwatch 测试：

```js title="tests/login.js"
describe('login', function () {
  it('logs in with valid credentials', function (browser) {
    browser
      .navigateTo('https://the-internet.herokuapp.com/login')
      .setValue('#username', 'tomsmith')
      .setValue('#password', 'SuperSecretPassword!')
      .click('button[type="submit"]')
      .assert.textContains('#flash', 'You logged into a secure area')
  })
})
```

## 在本地调试失败的测试 {#debug-a-failing-test-on-your-machine}

运行失败的测试：

```sh
npx nightwatch tests/login.js
```

DevTools 仪表板会在新的浏览器窗口中打开，并随着测试运行逐步填充内容。测试结束后运行会保持打开状态，方便你查看结果；关闭仪表板窗口即可结束运行。然后：

1. 在侧边栏中选择失败的测试。**Actions** 列表按运行顺序显示其命令，失败的那条会被标记出来。
2. 选择一条命令。浏览器面板会显示该命令执行之后的页面，这样你就能看到预期的元素是存在、被隐藏还是被遮挡。
3. 使用底部标签页查找原因：

| 你想知道 | 查看 |
| --- | --- |
| 错误信息以及引发错误的代码行 | **Errors**，然后通过 **Source** 查看测试代码 |
| 所选命令的调用参数及其返回值 | **Log** |
| API 调用是否失败或返回了意外内容 | **Network**，然后选择一个请求查看其请求头、状态和耗时 |
| 应用是否记录了错误或抛出了异常 | **Console** |

4. 修复测试或应用，然后点击测试所在行上的 ▶ 仅重新运行该测试。重新运行会使用你的配置再次启动 Nightwatch，因此会运行你编辑后的代码，并将结果报告到同一窗口中。

`browser.assert` 和 `browser.verify` 检查（包括 `.not` 检查）会单独成行，并带有预期值和实际值。

## 调试本地通过但在 CI 中失败的测试 {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI 没有屏幕可以打开仪表板，因此改为录制追踪文件。仅在 CI 中切换到追踪模式：

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools(process.env.CI ? { mode: 'trace' } : {})
    }
  }
}
```

这会为每个浏览器会话写入一个追踪文件，存放在测试旁边的 `test-results/` 文件夹中。对于 Cucumber 场景和 exports-object 接口，你可以为每个测试写入一个追踪文件，并只保留失败的那些：

```js
globals: nightwatchDevtools(process.env.CI
  ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
  : {})
```

使用 `describe`/`it` 接口时，Nightwatch 每个文件只发出一次测试开始信号，因此按测试划分的追踪文件会覆盖整个文件，并以该文件的第一个测试命名。在这种情况下，请保持默认的每个会话一个追踪文件。

将这些文件夹作为构建产物上传。在 GitHub Actions 中：

```yaml title=".github/workflows/test.yml"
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

[追踪播放器](/docs/devtools/trace-player)会列出每个追踪文件及其结果，失败的排在最前。它拥有与仪表板相同的标签页，另外还提供 DOM 时间回溯、**A11y** 标签页和元素叠加层（可复制 CSS 定位器，粘贴到 Nightwatch 命令中使用），以及可拖动浏览的运行过程幻灯片。如果不想安装任何东西就打开追踪文件，可以将文件夹拖放到 [trace.webdriver.io](https://trace.webdriver.io)；文件只在你的浏览器标签页中读取，不会上传到任何地方。

追踪文件默认会遮蔽密码字段以及 `Authorization`、`Cookie` 和 `Set-Cookie` 请求头。在分享追踪文件之前，可以添加 [`secrets`](/docs/devtools/dashboard#secret-redaction) 选项来遮蔽其他值，例如 API 令牌。

## 调试不稳定的测试 {#debug-a-flaky-test}

不稳定的测试在一次运行中失败，在下一次运行中却通过。与其并排阅读两份日志，不如直接比较两次运行。

在本地，将鼠标悬停在失败测试所在行上，点击 ▶ 旁边的虫子加播放图标。[Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) 会保留失败的运行，重新运行该测试，并打开 **Compare** 标签页，将两次运行逐条命令对齐。两者首次出现差异的命令会被高亮显示，同时显示断言的预期值和实际接收值。

在 CI 中，Nightwatch 的 `--retries` 会在同一次运行中重新执行测试而不通知适配器，因此无法仅因为测试需要重试就保留追踪文件：先失败后通过的测试会被计为通过。要在 CI 中捕获不稳定的测试，请在排查期间的运行中保留所有追踪文件：省略 `tracePolicy`，这样追踪模式会保留全部内容，就像上面第一个 CI 配置那样。

## 将失败交给编程智能体处理 {#hand-a-failure-to-a-coding-agent}

每个追踪文件都包含 `transcript.md`，这是一份 Markdown 格式的摘要，列出测试的命令及其选择器、值和错误。让你的智能体读取失败测试的追踪文件，并要求它先阅读 `transcript.md`；或者在播放器的 **Transcript** 标签页上点击 **Copy**，将记录和失败错误粘贴到聊天中。

## 故障排除 {#troubleshooting}

**Network 标签页为空。** 按照设置部分所示，将 `'goog:loggingPrefs': { performance: 'ALL' }` 添加到 `desiredCapabilities` 中。若要实时获取控制台消息和网络请求，还需向 `nightwatchDevtools()` 传入 `bidi: true`，并在 capabilities 中设置 `webSocketUrl: true`。

**日志显示 `Could not find nightwatch config` 和 `test rerun will be unavailable`。** ▶ 和 Preserve & Rerun 按钮会使用你的配置文件再次启动 Nightwatch，因此适配器必须能找到它。它会使用通过 `--config`（或 `-c`）传入的文件，否则使用当前文件夹或其上级文件夹中的第一个 `nightwatch.conf.*`。请传入 `--config`，或在配置文件所在文件夹或其子文件夹中运行 Nightwatch。

**测试结束后运行没有结束。** 在实时模式下，运行会等待你关闭仪表板窗口。按 Ctrl+C 可结束运行并保留窗口，或者在 CI 中使用追踪模式。

## 后续步骤 {#next-steps}

- [Nightwatch DevTools](/docs/devtools/nightwatch)：所有选项、Cucumber 设置、录屏和 BiDi 捕获。
- [追踪模式](/docs/devtools/wdio/trace-mode)：追踪文件包含哪些内容，以及粒度和保留策略的工作方式。
- [追踪播放器](/docs/devtools/trace-player)：播放器的标签页、键盘快捷键和可分享链接。
- [移动端测试](/docs/devtools/mobile)：在 Android 和 iOS 上调试 Appium 测试。