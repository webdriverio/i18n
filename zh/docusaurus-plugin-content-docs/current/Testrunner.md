---
id: testrunner
title: 测试运行器
description: "从 @wdio/cli 安装 WDIO 测试运行器，并使用其 config、run、install、repl 和 session 命令来设置和运行测试套件。"
---

WebdriverIO 测试运行器根据配置文件运行你的测试套件。它为每个 capability 启动一个 worker，连接你的框架、服务和报告器，并行运行 spec 文件。所有测试项目都应使用它；只有在将 WebdriverIO 嵌入到你自己的工具中时，才使用[独立模式](/docs/setuptypes)。

测试运行器包含在 `@wdio/cli` 包中：

```sh npm2yarn
npm install --save-dev @wdio/cli
```

在尚未安装 `@wdio/cli` 时，`npx wdio` 会运行同样的 CLI。npm 会安装不带作用域的 [`wdio`](https://www.npmjs.com/package/wdio) 包，该包会启动 `@wdio/cli`。

要设置新项目，请运行配置向导。它会询问几个问题，安装所需的包并生成 `wdio.conf.ts`：

```sh
npx wdio config
```

然后运行你的测试：

```sh
npx wdio run wdio.conf.ts
```

`run` 是默认命令，因此 `npx wdio wdio.conf.ts` 的效果相同。在你的 spec 中，从 `@wdio/globals` 导入会话：

```ts title="test/specs/example.e2e.ts"
import { browser, $, expect } from '@wdio/globals'

describe('webdriver.io', () => {
    it('has a title', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle(expect.stringContaining('WebdriverIO'))
    })
})
```

有关 `wdio.conf.ts` 的所有选项，请参阅[配置文件](/docs/configurationfile)。

## 命令 {#commands}

```sh
$ npx wdio --help

wdio [command]

Commands:
  wdio config                           Initialize WebdriverIO and setup
                                        configuration in your current project.
  wdio install <type> <name>            Add a `reporter`, `service`, or
                                        `framework` to your WebdriverIO project.
  wdio repl [option] [capabilities]     Run WebDriver session in command line
  wdio run <configPath>                 Run your WDIO configuration file to
                                        initialize your tests. (default)
  wdio session [action..]               Drive a browser, mobile app or desktop
                                        app from the shell

Options:
  --help     Show help                                                 [boolean]
  --version  Show version number                                       [boolean]
```

每个命令都可以通过 `--help` 打印其自身的选项，例如 `npx wdio run --help`。

### `wdio config` {#wdio-config}

`config` 命令运行配置向导，并根据你的回答创建 `wdio.conf.ts`（或 `wdio.conf.js`）。

```sh
npx wdio config
```

传入 `--yes` 可以不经提示直接使用默认值（Mocha、Chrome 和页面对象）。向导的每个问题也都有对应的标志，因此你可以在命令行中回答部分或全部问题：

```sh
npx wdio config --yes --framework cucumber --no-typescript --reporters spec,junit
```

选项：

```
-y, --yes      will fill in all config defaults without prompting
                                                      [boolean] [default: false]
-t, --npmTag   define NPM tag to use for WebdriverIO related packages
                                                    [string] [default: "latest"]
    --help     Show help, including a flag for every wizard question   [boolean]
```

向导会使用运行它的包管理器来安装包：`pnpm wdio config` 使用 pnpm，`yarn wdio config` 使用 Yarn，而 `npx` 使用 npm。

`npx wdio config --help` 会列出向导的标志及其可接受的值。如果某个标志对应的问题在你的设置中向导不会询问，则会报错；如果传入向导未提供的值，同样会报错。示例请参阅[使用标志回答向导问题](/docs/gettingstarted#answer-the-wizard-with-flags)。

### `wdio run` {#wdio-run}

> 这是运行配置的默认命令。

`run` 命令加载你的配置文件并运行测试。命令行选项会覆盖配置文件中对应的选项。

```sh
npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts
```

选项：

```
    --watch            Run WebdriverIO in watch mode                   [boolean]
-h, --hostname         automation driver host address                   [string]
-p, --port             automation driver port                           [number]
    --path             path to WebDriver endpoints (default "/")        [string]
-u, --user             username if using a cloud service as automation backend
                                                                        [string]
-k, --key              corresponding access key to the user             [string]
-l, --logLevel         level of logging verbosity
                [choices: "trace", "debug", "info", "warn", "error", "silent"]
    --bail             stop test runner after specific amount of tests have
                       failed                                           [number]
    --globalTimeout    stop test runner after the run took this many
                       milliseconds, still running onComplete hooks     [number]
    --baseUrl          shorten url command calls by setting a base url  [string]
-w, --waitforTimeout   timeout for all waitForXXX commands              [number]
-s, --updateSnapshots  update DOM, image or test snapshots              [string]
-f, --framework        defines the framework (Mocha, Jasmine or Cucumber) to
                       run the specs                                    [string]
-r, --reporters        reporters to print out the results on stdout      [array]
    --suite            overwrites the specs attribute and runs the defined
                       suite                                             [array]
    --spec             run only a certain spec file or wildcard - overrides
                       specs piped from stdin                            [array]
    --exclude          exclude certain spec file or wildcard from the test run
                       - overrides exclude piped from stdin              [array]
    --repeat           Repeat specific specs and/or suites N times      [number]
    --mochaOpts        Mocha options
    --jasmineOpts      Jasmine options
    --cucumberOpts     Cucumber options
    --coverage         Enable coverage for browser runner
    --headless         run all browser instances in headless mode, overrides
                       capability settings in wdio.conf.js             [boolean]
    --shard            Shard tests and execute only the selected shard.
                       Specify in the one-based form like `--shard x/y`, where
                       x is the current and y the total shard.
    --cpuProf          Enable Node.js CPU profiling for worker processes
                       (--cpu-prof)                                    [boolean]
    --heapProf         Enable Node.js heap profiling for worker processes
                       (--heap-prof)                                   [boolean]
    --debug            Pause failing tests and browser.debug() in an agent
                       session. Only `agent` is supported
                                                   [string] [choices: "agent"]
    --tsConfigPath     custom path for `tsconfig.json`                  [string]
```

示例：

```sh
# 运行一个套件
npx wdio run wdio.conf.ts --suite login

# 运行四个分片中的第一个，例如在 CI 矩阵中
npx wdio run wdio.conf.ts --shard 1/4

# 以无头模式运行所有浏览器，或强制使用有头模式
npx wdio run wdio.conf.ts --headless
npx wdio run wdio.conf.ts --headless=false

# 使用点号表示法设置框架选项
npx wdio run wdio.conf.ts --mochaOpts.timeout 60000

# 按行号运行 Cucumber 场景
npx wdio run wdio.conf.ts --spec ./features/login.feature:5

# 使用自定义 tsconfig.json
npx wdio run wdio.conf.ts --tsConfigPath=./configs/bdd-tsconfig.json

# 暂停失败的测试和 browser.debug()，以便编码代理进行检查
npx wdio run wdio.conf.ts --debug=agent
```

`--tsConfigPath` 会覆盖配置中的 [`tsConfigPath`](/docs/configurationfile) 设置。关于 WebdriverIO 如何使用 `tsx` 编译你的 spec，请参阅 [TypeScript](/docs/typescript)。

### `wdio install` {#wdio-install}

`install` 命令可向现有项目添加报告器、服务、框架、插件或运行器。它会安装包，将其添加到你的 `package.json`，并更新你的配置文件。

```sh
npx wdio install service sauce        # 安装 @wdio/sauce-service
npx wdio install reporter dot         # 安装 @wdio/dot-reporter
npx wdio install framework mocha      # 安装 @wdio/mocha-framework
```

包会使用运行该命令的包管理器进行安装，因此 `pnpm wdio install reporter dot` 使用 pnpm 安装，`yarn wdio install reporter dot` 使用 Yarn 安装。`npx` 和直接调用则使用 npm。

如果你的配置文件不是当前文件夹中的 `wdio.conf.(js|ts|cjs|mjs)`，请传入其位置：

```sh
npx wdio install service sauce --config="./path/to/wdio.conf.ts"
```

`npx wdio install --help` 会打印所有受支持的包及其 npm 名称。

#### 支持的服务列表 {#list-of-supported-services}

```
visual, ai, vite, nuxt, firefox-profile, gmail, sauce, testingbot,
browserstack, lighthouse, vscode, electron, tauri, tauri-plugin, dioxus,
appium, camera, eslinter, lambdatest, tvlabs, zafira-listener, reportportal,
docker, ui5, wiremock, ng-apimock, slack, cucumber-viewport-logger, intercept,
novus-visual-regression, rerun, winappdriver, ywinappdriver, performancetotal,
cleanuptotal, aws-device-farm, ms-teams, tesults, azure-devops, google-chat,
qmate-service, robonut, qunit, roku, obsidian, null-driver
```

#### 支持的报告器列表 {#list-of-supported-reporters}

```
spec, dot, junit, allure, sumologic, concise, json, reportportal, video,
cucumberjs-json, mochawesome, timeline, html, slack, teamcity, delta,
testrail, light, jsonhtml
```

#### 支持的框架列表 {#list-of-supported-frameworks}

```
mocha, jasmine, cucumber
```

#### 支持的插件和运行器列表 {#list-of-supported-plugins-and-runners}

```
plugin: wait-for, harness, testing-library
runner: local, browser
```

### `wdio repl` {#wdio-repl}

`repl` 命令会启动一个 WebDriver 会话，并打开一个交互式提示符，你可以在其中运行 WebdriverIO 命令。使用它可以在不编写 spec 的情况下试验选择器和命令。更多信息请参阅 [REPL 接口](/docs/repl)。

启动本地 Chrome：

```sh
npx wdio repl chrome
```

在 Sauce Labs 云中运行：

```sh
npx wdio repl chrome --user $SAUCE_USERNAME --key $SAUCE_ACCESS_KEY
```

通过索引或多远程名称使用配置文件中的某个 capability：

```sh
npx wdio repl ./wdio.conf.ts 0 -p 9515
```

附加到正在运行的 [`wdio session`](/docs/session)，而不是启动新的浏览器：

```sh
npx wdio repl --session default
```

`repl` 接受 [run 命令](#wdio-run)的连接选项（`--hostname`、`--port`、`--path`、`--user`、`--key`、`--logLevel` 等）以及以下移动端选项。请使用完整的 `--user` 和 `--udid` 形式：`-u` 是这两者的短别名。

```
-v, --platformVersion  Version of OS for mobile devices                 [string]
-d, --deviceName       Device name for mobile devices                   [string]
    --udid             UDID of real mobile devices                      [string]
-s, --session          Attach to a running `wdio session` instead of starting a
                       browser                                          [string]
```

### `wdio session` {#wdio-session}

`session` 命令可从 shell 驱动浏览器、移动应用或桌面应用，每次调用执行一条命令。它是为编码代理而构建的：代理可以打开会话、获取快照、点击和输入，并将所做的操作导出为测试。工作流程请参阅 [wdio session](/docs/session)，所有操作请参阅 [wdio session 命令](/docs/session-commands)。

```sh
npx wdio session --help
```

## 后续步骤 {#next-steps}

- [配置文件](/docs/configurationfile)：`wdio.conf.ts` 的所有选项
- [入门指南](/docs/gettingstarted)：使用向导设置项目
- [REPL 接口](/docs/repl)：以交互方式调试命令
- [wdio session](/docs/session)：从 shell 或代理驱动浏览器