---
id: protractor-migration
title: 从 Protractor 迁移
description: "借助 codemod，逐步将 Protractor 测试套件迁移到 WebdriverIO，包括依赖项、配置文件和测试文件。"
---

本教程适用于正在使用 Protractor 并希望将其框架迁移到 WebdriverIO 的用户。该教程是在 Angular 团队[宣布](https://github.com/angular/protractor/issues/5502) Protractor 将不再受支持之后发起的。WebdriverIO 受到了 Protractor 许多设计决策的影响，这也是为什么它可能是最适合迁移的框架。WebdriverIO 团队感谢每一位 Protractor 贡献者的付出，并希望本教程能让向 WebdriverIO 的过渡变得轻松而直接。

虽然我们很希望能有一个完全自动化的迁移流程，但现实情况并非如此。每个人的设置都不同，使用 Protractor 的方式也各不相同。每个步骤都应被视为指导，而不是严格的逐步说明。如果您在迁移过程中遇到问题，请随时[联系我们](https://github.com/webdriverio/codemod/discussions/new)。

## 设置 {#setup}

Protractor 和 WebdriverIO 的 API 实际上非常相似，以至于大多数命令都可以通过 [codemod](https://github.com/webdriverio/codemod) 自动重写。

要安装 codemod，请运行：

```sh
npm install jscodeshift @wdio/codemod
```

## 策略 {#strategy}

迁移策略有很多种。根据团队规模、测试文件数量以及迁移的紧迫程度，您可以尝试一次性转换所有测试，也可以逐个文件进行转换。鉴于 Protractor 将持续维护到 Angular 15 版本（2022 年底），您仍有足够的时间。您可以让 Protractor 和 WebdriverIO 测试同时运行，并开始使用 WebdriverIO 编写新测试。根据您的时间预算，您可以先迁移重要的测试用例，然后逐步处理那些甚至可能可以删除的测试。

## 首先处理配置文件 {#first-the-config-file}

安装 codemod 后，我们就可以开始转换第一个文件了。首先请查看 [WebdriverIO 的配置选项](configuration)。配置文件可能会变得非常复杂，因此只迁移必要的部分可能更为合理，其余部分可以在迁移需要特定选项的相应测试时再看如何添加。

在第一次迁移中，我们只转换配置文件，运行：

```sh
npx jscodeshift -t ./node_modules/@wdio/codemod/protractor ./conf.ts
```

:::info

 您的配置文件名称可能不同，但原则应该是一样的：首先迁移配置文件。

:::

## 安装 WebdriverIO 依赖项 {#install-webdriverio-dependencies}

下一步是配置一个最小化的 WebdriverIO 设置，我们将在从一个框架迁移到另一个框架的过程中逐步完善它。首先，我们通过以下命令安装 WebdriverIO CLI：

```sh
npm install --save-dev @wdio/cli
```

接下来运行配置向导：

```sh
npx wdio config
```

这将引导您回答几个问题。对于此迁移场景，您应该：
- 选择默认选项
- 我们建议不要自动生成示例文件
- 为 WebdriverIO 文件选择一个不同的文件夹
- 选择 Mocha 而不是 Jasmine。

:::info 为什么选择 Mocha？
尽管您之前可能一直将 Protractor 与 Jasmine 一起使用，但 Mocha 提供了更好的重试机制。选择权在您！
:::

在完成这个简短的问卷后，向导将安装所有必要的包并将它们保存到您的 `package.json` 中。

## 迁移配置文件 {#migrate-configuration-file}

在得到转换后的 `conf.ts` 和新的 `wdio.conf.ts` 之后，现在是时候将配置从一个配置文件迁移到另一个配置文件了。请确保只迁移所有测试运行所必需的代码。在我们的示例中，我们迁移了钩子函数和框架超时设置。

从现在开始，我们只需处理 `wdio.conf.ts` 文件，因此不再需要对原始的 Protractor 配置进行任何更改。我们可以还原这些更改，使两个框架可以并行运行，并一次迁移一个文件。

## 迁移测试文件 {#migrate-test-file}

现在我们已准备好迁移第一个测试文件。为了从简单的开始，让我们选择一个对第三方包或其他文件（如 PageObjects）依赖较少的文件。在我们的示例中，第一个要迁移的文件是 `first-test.spec.ts`。首先创建新 WebdriverIO 配置所期望的文件目录，然后将文件移过去：

```sh
mv mkdir -p ./test/specs/
mv test-suites/first-test.spec.ts ./test/specs
```

现在让我们转换这个文件：

```sh
npx jscodeshift -t ./node_modules/@wdio/codemod/protractor ./test/specs/first-test.spec.ts
```

就是这样！这个文件非常简单，我们不需要任何额外的更改，可以直接尝试通过以下命令运行 WebdriverIO：

```sh
npx wdio run wdio.conf.ts
```

恭喜 🥳 您刚刚迁移了第一个文件！

## 后续步骤 {#next-steps}

从这里开始，您可以继续逐个转换测试和页面对象。codemod 有可能在处理某些文件时失败，并出现如下错误：

```
ERR /path/to/project/test/testdata/failing_submit.js Transformation error (Error transforming /test/testdata/failing_submit.js:2)
Error transforming /test/testdata/failing_submit.js:2

> login_form.submit()
  ^

The command "submit" is not supported in WebdriverIO. We advise to use the click command to click on the submit button instead. For more information on this configuration, see https://webdriver.io/docs/api/element/click.
  at /path/to/project/test/testdata/failing_submit.js:132:0
```

对于某些 Protractor 命令，WebdriverIO 中根本没有对应的替代命令。在这种情况下，codemod 会为您提供一些重构建议。如果您经常遇到此类错误消息，请随时[提交 issue](https://github.com/webdriverio/codemod/issues/new) 并请求添加特定的转换。虽然 codemod 已经可以转换大部分 Protractor API，但仍有很大的改进空间。

## 结论 {#conclusion}

我们希望本教程能在您迁移到 WebdriverIO 的过程中为您提供一些指导。社区在与不同组织的各个团队一起测试 codemod 的同时，也在不断对其进行改进。如果您有反馈，请随时[提交 issue](https://github.com/webdriverio/codemod/issues/new)；如果您在迁移过程中遇到困难，也可以[发起讨论](https://github.com/webdriverio/codemod/discussions/new)。