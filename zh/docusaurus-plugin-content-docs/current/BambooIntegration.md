---
id: bamboo
title: Bamboo
description: "在 Atlassian Bamboo 中运行 WebdriverIO 测试并发布 JUnit 结果，以便跟踪每次构建中通过、失败和已修复的测试。"
---

WebdriverIO 提供了与 [Bamboo](https://www.atlassian.com/software/bamboo) 等 CI 系统的紧密集成。借助 [JUnit](https://webdriver.io/docs/junit-reporter.html) 或 [Allure](https://webdriver.io/docs/allure-reporter.html) 报告器，你可以轻松调试测试并跟踪测试结果。集成过程非常简单。

1. 安装 JUnit 测试报告器：`$ npm install @wdio/junit-reporter --save-dev`）
1. 更新你的配置，将 JUnit 结果保存到 Bamboo 可以找到的位置（并指定 `junit` 报告器）：

```js
// wdio.conf.js
module.exports = {
    // ...
    reporters: [
        'dot',
        ['junit', {
            outputDir: './testresults/'
        }]
    ],
    // ...
}
```
注意：*将测试结果保存在单独的文件夹中，而不是根文件夹中，始终是一个好的规范。*

```js
// wdio.conf.js - 适用于并行运行的测试
module.exports = {
    // ...
    reporters: [
        'dot',
        ['junit', {
            outputDir: './testresults/',
            outputFileFormat: function (options) {
                return `results-${options.cid}.xml`;
            }
        }]
    ],
    // ...
}
```

所有框架生成的报告都是相似的，你可以使用其中任意一个：Mocha、Jasmine 或 Cucumber。

到这一步，我们相信你已经编写好了测试，结果已生成在 ```./testresults/``` 文件夹中，并且你的 Bamboo 已经启动并运行。

## 在 Bamboo 中集成你的测试 {#integrate-your-tests-in-bamboo}

1. 打开你的 Bamboo 项目
    > 创建一个新计划，关联你的代码仓库（确保它始终指向仓库的最新版本），并创建你的阶段（stage）

    ![Plan Details](/img/bamboo/plancreation.png "Plan Details")

    我将使用默认的阶段和作业。你也可以根据需要创建自己的阶段和作业

    ![Default Stage](/img/bamboo/defaultstage.png "Default Stage")
2. 打开你的测试作业，并创建任务以在 Bamboo 中运行测试
    >**任务 1：** 源代码检出（Source Code Checkout）

    >**任务 2：** 运行你的测试 ```npm i && npm run test```。你可以使用 *Script* 任务和 *Shell Interpreter* 来运行上述命令（这将生成测试结果并将其保存在 ```./testresults/``` 文件夹中）

    ![Test Run](/img/bamboo/testrun.png "Test Run")

    >**任务 3：** 添加 *jUnit Parser* 任务来解析已保存的测试结果。请在此处指定测试结果目录（你也可以使用 Ant 风格的模式）

    ![jUnit Parser](/img/bamboo/junitparser.png "jUnit Parser")

    注意：*请确保将结果解析任务放在 *Final* 部分，这样即使测试任务失败，它也总会被执行*

    >**任务 4：**（可选）为了确保你的测试结果不会与旧文件混淆，你可以创建一个任务，在成功解析到 Bamboo 后删除 ```./testresults/``` 文件夹。你可以添加类似 ```rm -f ./testresults/*.xml``` 的 shell 脚本来删除结果文件，或使用 ```rm -r testresults``` 删除整个文件夹

完成上述这些*高深的操作*后，请启用该计划并运行它。最终输出将如下所示：

## 测试成功 {#successful-test}

![Successful Test](/img/bamboo/successfulltest.png "Successful Test")

## 测试失败 {#failed-test}

![Failed Test](/img/bamboo/failedtest.png "Failed Test")

## 失败后修复 {#failed-and-fixed}

![Failed and Fixed](/img/bamboo/failedandfixed.png "Failed and Fixed")

耶！！就是这么简单。你已经成功地将 WebdriverIO 测试集成到 Bamboo 中了。