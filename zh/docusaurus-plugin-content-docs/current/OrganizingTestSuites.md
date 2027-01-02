---
id: organizingsuites
title: 组织测试套件
description: "通过共享配置文件、将 spec 分组为套件、按顺序运行 spec 以及包含或排除测试，来组织不断增长的测试套件。"
---

随着项目的增长，集成测试不可避免地会越来越多。这会增加构建时间并降低生产力。

为了避免这种情况，你应该并行运行测试。WebdriverIO 已经在单个会话中并行测试每个 spec（或 Cucumber 中的 _feature 文件_）。一般来说，尽量让每个 spec 文件只测试一个功能。尽量避免在一个文件中放置过多或过少的测试。（不过，这里并没有金科玉律。）

当你的测试拥有多个 spec 文件后，就应该开始并发运行测试了。为此，请调整配置文件中的 `maxInstances` 属性。WebdriverIO 允许你以最大并发度运行测试——这意味着无论你有多少文件和测试，它们都可以全部并行运行。（这仍然受到某些限制，例如计算机的 CPU、并发限制等。）

> 假设你有 3 个不同的 capabilities（Chrome、Firefox 和 Safari），并且将 `maxInstances` 设置为 `1`。WDIO 测试运行器将生成 3 个进程。因此，如果你有 10 个 spec 文件并将 `maxInstances` 设置为 `10`，那么 _所有_ spec 文件将同时进行测试，并生成 30 个进程。

你可以全局定义 `maxInstances` 属性，为所有浏览器设置该属性。

如果你运行自己的 WebDriver grid，你可能（例如）对某个浏览器拥有比另一个浏览器更多的容量。在这种情况下，你可以在 capability 对象中 _限制_ `maxInstances`：

```js
// wdio.conf.js
export const config = {
    // ...
    // 为所有浏览器设置 maxInstance
    maxInstances: 10,
    // ...
    capabilities: [{
        browserName: 'firefox'
    }, {
        // maxInstances 可以针对每个 capability 进行覆盖。因此，如果你有一个内部 WebDriver
        // grid，且只有 5 个 firefox 实例可用，你可以确保同一时间启动的实例
        // 不超过 5 个。
        browserName: 'chrome'
    }],
    // ...
}
```

如果还希望同时运行一个 spec 文件 *内部* 的测试，并让每个测试在各自的浏览器窗口中运行，请参阅 [Spec 文件中的并行测试](./ParallelTests.md)。

## 继承主配置文件 {#inherit-from-main-config-file}

如果你在多个环境（例如 dev 和 integration）中运行测试套件，使用多个配置文件可能有助于保持可管理性。

与 [页面对象概念](pageobjects) 类似，你首先需要的是一个主配置文件。它包含你在各个环境之间共享的所有配置。

然后为每个环境创建另一个配置文件，并用特定于环境的配置补充主配置：

```js
// wdio.dev.config.js
import { deepmerge } from 'deepmerge-ts'
import wdioConf from './wdio.conf.js'

// 以主配置文件为默认配置，但覆盖特定于环境的信息
export const config = deepmerge(wdioConf.config, {
    capabilities: [
        // 在此定义更多 caps
        // ...
    ],

    // 在 sauce 上运行测试，而不是在本地运行
    user: process.env.SAUCE_USERNAME,
    key: process.env.SAUCE_ACCESS_KEY,
    services: ['sauce']
}, { clone: false })

// 添加一个额外的 reporter
config.reporters.push('allure')
```

## 将测试 Spec 分组为套件 {#grouping-test-specs-in-suites}

你可以将测试 spec 分组为套件，并只运行特定的单个套件，而不是全部运行。

首先，在 WDIO 配置中定义你的套件：

```js
// wdio.conf.js
export const config = {
    // 定义所有测试
    specs: ['./test/specs/**/*.spec.js'],
    // ...
    // 定义特定套件
    suites: {
        login: [
            './test/specs/login.success.spec.js',
            './test/specs/login.failure.spec.js'
        ],
        otherFeature: [
            // ...
        ]
    },
    // ...
}
```

现在，如果你只想运行单个套件，可以将套件名称作为 CLI 参数传入：

```sh
wdio wdio.conf.js --suite login
```

或者，一次运行多个套件：

```sh
wdio wdio.conf.js --suite login --suite otherFeature
```

## 将测试 Spec 分组以按顺序运行 {#grouping-test-specs-to-run-sequentially}

如上所述，并发运行测试有诸多好处。然而，在某些情况下，将测试分组并在单个实例中按顺序运行会更有利。这主要适用于设置成本较高的情况，例如转译代码或配置云实例，但也有一些高级使用模式可以从这一功能中受益。

要将测试分组以在单个实例中运行，请在 specs 定义中将它们定义为一个数组。

```json
    "specs": [
        [
            "./test/specs/test_login.js",
            "./test/specs/test_product_order.js",
            "./test/specs/test_checkout.js"
        ],
        "./test/specs/test_b*.js",
    ],
```
在上面的示例中，测试 'test_login.js'、'test_product_order.js' 和 'test_checkout.js' 将在单个实例中按顺序运行，而每个 "test_b*" 测试将在各自的实例中并发运行。

也可以对套件中定义的 spec 进行分组，因此你现在也可以这样定义套件：
```json
    "suites": {
        end2end: [
            [
                "./test/specs/test_login.js",
                "./test/specs/test_product_order.js",
                "./test/specs/test_checkout.js"
            ]
        ],
        allb: ["./test/specs/test_b*.js"]
},
```
在这种情况下，"end2end" 套件中的所有测试都将在单个实例中运行。

当使用模式按顺序运行测试时，它将按字母顺序运行 spec 文件

```json
  "suites": {
    end2end: ["./test/specs/test_*.js"]
  },
```

这将按以下顺序运行匹配上述模式的文件：

```
  [
      "./test/specs/test_checkout.js",
      "./test/specs/test_login.js",
      "./test/specs/test_product_order.js"
  ]
```

## 运行选定的测试 {#run-selected-tests}

在某些情况下，你可能只希望执行套件中的单个测试（或测试子集）。

使用 `--spec` 参数，你可以指定应运行哪个 _suite_（Mocha、Jasmine）或 _feature_（Cucumber）。路径是相对于当前工作目录解析的。

例如，只运行登录测试：

```sh
wdio wdio.conf.js --spec ./test/specs/e2e/login.js
```

或者一次运行多个 spec：

```sh
wdio wdio.conf.js --spec ./test/specs/signup.js --spec ./test/specs/forgot-password.js
```

如果 `--spec` 的值没有指向特定的 spec 文件，它将被用于过滤配置中定义的 spec 文件名。

要运行 spec 文件名中包含 “dialog” 一词的所有 spec，可以使用：

```sh
wdio wdio.conf.js --spec dialog
```

请注意，每个测试文件都在单个测试运行器进程中运行。由于我们不会预先扫描文件（有关将文件名通过管道传递给 `wdio` 的信息，请参阅下一节），你 _不能_ 在 spec 文件顶部使用（例如）`describe.only` 来指示 Mocha 只运行该套件。

此功能可以帮助你实现相同的目标。

当提供 `--spec` 选项时，它将覆盖配置 `specs` 或 capability 的 `wdio:specs` 所定义的任何模式。

## 排除选定的测试 {#exclude-selected-tests}

在需要时，如果你需要从运行中排除特定的 spec 文件，可以使用 `--exclude` 参数（Mocha、Jasmine）或 feature（Cucumber）。

例如，从测试运行中排除登录测试：

```sh
wdio wdio.conf.js --exclude ./test/specs/e2e/login.js
```

或者，排除多个 spec 文件：

 ```sh
wdio wdio.conf.js --exclude ./test/specs/signup.js --exclude ./test/specs/forgot-password.js
```

或者，在使用套件进行过滤时排除某个 spec 文件：

```sh
wdio wdio.conf.js --suite login --exclude ./test/specs/e2e/login.js
```

每个 `--exclude` 值本身要么是一个路径，要么是一个关键字，因此你可以混合使用它们。包含 `/`、`\` 或 `*` 的值是路径。它会先相对于工作目录解析，然后再相对于配置文件所在目录解析。没有匹配到任何文件的路径会导致错误；如果你同时传入了关键字，则只会产生警告。

其他任何值，例如 `dialog` 或 `login.js`，都是关键字：它用于过滤配置中定义的 spec 文件名。

要排除 spec 文件名中包含 “dialog” 一词的所有 spec，可以使用：

```sh
wdio wdio.conf.js --exclude dialog
```

### 排除整个套件 {#exclude-an-entire-suite}

你也可以按名称排除整个套件。如果排除值与配置中定义的套件名称匹配，并且看起来不像文件路径，则整个套件将被跳过：

```sh
wdio wdio.conf.js --suite login --suite checkout --exclude login
```

这将只运行 `checkout` 套件，完全跳过 `login` 套件。

混合排除（套件和 spec 模式）会按预期工作：

```sh
wdio wdio.conf.js --suite login --exclude dialog --exclude signup
```

在此示例中，如果 `signup` 是已定义的套件名称，则该套件将被排除。模式 `dialog` 将过滤掉文件名中包含 "dialog" 的所有 spec 文件。

:::note
如果你同时指定了 `--suite X` 和 `--exclude X`，则排除优先，套件 `X` 将不会运行。
:::

当提供 `--exclude` 选项时，它会替换配置 `exclude` 中的模式。capability 的 `wdio:exclude` 仍然适用。

## 运行套件和测试 Spec {#run-suites-and-test-specs}

运行整个套件以及单独的 spec。

```sh
wdio wdio.conf.js --suite login --spec ./test/specs/signup.js
```

## 运行多个特定的测试 Spec {#run-multiple-specific-test-specs}

有时——无论是在持续集成的场景中还是其他情况下——需要指定多组要运行的 spec。WebdriverIO 的 `wdio` 命令行工具接受通过管道传入的文件名（来自 `find`、`grep` 或其他工具）。

通过管道传入的文件名会覆盖配置中 `spec` 列表所指定的 glob 或文件名列表。

```sh
grep -r -l --include "*.js" "myText" | wdio wdio.conf.js
```

_**注意：** 这_不会_覆盖用于运行单个 spec 的 `--spec` 标志。_

## 使用 MochaOpts 运行特定测试 {#running-specific-tests-with-mochaopts}

你还可以通过向 wdio CLI 传递 mocha 特定参数 `--mochaOpts.grep`，来过滤要运行的特定 `suite|describe` 和/或 `it|test`。

```sh
wdio wdio.conf.js --mochaOpts.grep myText
wdio wdio.conf.js --mochaOpts.grep "Text with spaces"
```

_**注意：** Mocha 会在 WDIO 测试运行器创建实例之后过滤测试，因此你可能会看到生成了多个实例，但实际上并未执行。_

## 使用 MochaOpts 排除特定测试 {#exclude-specific-tests-with-mochaopts}

你还可以通过向 wdio CLI 传递 mocha 特定参数 `--mochaOpts.invert`，来过滤要排除的特定 `suite|describe` 和/或 `it|test`。`--mochaOpts.invert` 执行的操作与 `--mochaOpts.grep` 相反

```sh
wdio wdio.conf.js --mochaOpts.grep "string|regex" --mochaOpts.invert
wdio wdio.conf.js --spec ./test/specs/e2e/login.js --mochaOpts.grep "string|regex" --mochaOpts.invert
```

_**注意：** Mocha 会在 WDIO 测试运行器创建实例之后过滤测试，因此你可能会看到生成了多个实例，但实际上并未执行。_

## 失败后停止测试 {#stop-testing-after-failure}

使用 `bail` 选项，你可以让 WebdriverIO 在任何测试失败后停止测试。

这对于大型测试套件很有帮助：当你已经知道构建会失败时，可以避免完整测试运行带来的漫长等待。

`bail` 选项需要一个数字，用于指定在 WebDriver 停止整个测试运行之前允许发生多少次测试失败。默认值为 `0`，表示始终运行它能找到的所有测试 spec。

有关 bail 配置的更多信息，请参阅 [选项页面](configuration)。
## 运行选项的优先级层次 {#run-options-hierarchy}

在声明要运行哪些 spec 时，存在一定的层次结构来定义哪个模式优先。目前，其工作方式如下（优先级从高到低）：

> CLI `--spec` 参数 > capability `wdio:specs` > 配置 `specs`
> CLI `--exclude` 参数 > 配置 `exclude`。capability 的 `wdio:exclude` 始终会被添加。

如果只提供了配置参数，它将用于所有 capabilities。但是，如果在 capability 级别定义了模式，则将使用该模式而不是配置中的模式。最后，在命令行上定义的任何 spec 模式都将覆盖所有其他给定的模式。

### 使用 capability 定义的 spec 模式 {#using-capability-defined-spec-patterns}

当你在 capability 级别定义 spec 模式时，它将覆盖在配置级别定义的任何模式。当需要根据不同的设备 capabilities 来区分测试时，这非常有用。在这种情况下，更好的做法是在配置级别使用通用的 spec 模式，而在 capability 级别使用更具体的模式。

例如，假设你有两个目录，一个用于 Android 测试，另一个用于 iOS 测试。

对于非特定设备的测试，你的配置文件可以这样定义模式：

```js
{
    specs: ['tests/general/**/*.js']
}
```

然后，你的 Android 和 iOS 设备会有不同的 capabilities，其中的模式可能如下所示：

```json
{
  "platformName": "Android",
  "wdio:specs": [
    "tests/android/**/*.js"
  ]
}
```

```json
{
  "platformName": "iOS",
  "wdio:specs": [
    "tests/ios/**/*.js"
  ]
}
```

如果你在配置文件中同时需要这两个 capabilities，那么 Android 设备将只运行 "android" 命名空间下的测试，而 iOS 设备将只运行 "ios" 命名空间下的测试！

```js
//wdio.conf.js
export const config = {
    "specs": [
        "tests/general/**/*.js"
    ],
    "capabilities": [
        {
            platformName: "Android",
            "wdio:specs": ["tests/android/**/*.js"],
            //...
        },
        {
            platformName: "iOS",
            "wdio:specs": ["tests/ios/**/*.js"],
            //...
        },
        {
            platformName: "Chrome",
            //将使用配置级别的 specs
        }
    ]
}
```