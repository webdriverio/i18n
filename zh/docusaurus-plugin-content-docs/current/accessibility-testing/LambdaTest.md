---
id: testmuai
title: TestMu AI（原 LambdaTest）无障碍测试
description: "在你的 WebdriverIO 测试套件中启用 TestMu AI（原 LambdaTest）无障碍测试，配置扫描选项并查看无障碍报告。"
---

# TestMu AI 无障碍测试

你可以使用 [TestMu AI 无障碍测试](https://www.testmuai.com/support/docs/accessibility-automation-settings/)轻松地将无障碍测试集成到你的 WebdriverIO 测试套件中。

## TestMu AI 无障碍测试的优势 {#advantages-of-testmu-ai-accessibility-testing}

TestMu AI 无障碍测试可帮助你识别并修复 Web 应用程序中的无障碍问题。其主要优势如下：

* 与你现有的 WebdriverIO 测试自动化无缝集成。
* 在测试执行期间自动进行无障碍扫描。
* 全面的 WCAG 合规性报告。
* 详细的问题跟踪及修复指导。
* 支持多种 WCAG 标准（WCAG 2.0、WCAG 2.1、WCAG 2.2）。
* 在 TestMu AI 仪表板中提供实时无障碍洞察。

## 开始使用 TestMu AI 无障碍测试 {#get-started-with-testmu-ai-accessibility-testing}

按照以下步骤将你的 WebdriverIO 测试套件与 TestMu AI 的无障碍测试集成：

1. 安装 TestMu AI WebdriverIO 服务包。

```bash npm2yarn
npm install --save-dev @lambdatest/wdio-lambdatest-service
```

2. 更新你的 `wdio.conf.js` 配置文件。

```javascript
exports.config = {
    //...
    user: process.env.LT_USERNAME || '<lambdatest_username>',
    key: process.env.LT_ACCESS_KEY || '<lambdatest_access_key>',

    capabilities: [{
        browserName: 'chrome',
        'LT:Options': {
            platform: 'Windows 10',
            version: 'latest',
            accessibility: true, // 启用无障碍测试
            accessibilityOptions: {
                wcagVersion: 'wcag21a', // WCAG 版本（wcag20、wcag21a、wcag21aa、wcag22aa）
                bestPractice: false,
                needsReview: true
            }
        }
    }],

    services: [
        ['lambdatest', {
            tunnel: false
        }]
    ],
    //...
};
```

3. 像往常一样运行测试。TestMu AI 将在测试执行期间自动扫描无障碍问题。

```bash
npx wdio run wdio.conf.js
```

## 配置选项 {#configuration-options}

`accessibilityOptions` 对象支持以下参数：

* **wcagVersion**：指定要测试的 WCAG 标准版本
  - `wcag20` - WCAG 2.0 A 级
  - `wcag21a` - WCAG 2.1 A 级
  - `wcag21aa` - WCAG 2.1 AA 级（默认）
  - `wcag22aa` - WCAG 2.2 AA 级

* **bestPractice**：包含最佳实践建议（默认：`false`）

* **needsReview**：包含需要人工审查的问题（默认：`true`）

## 查看无障碍报告 {#viewing-accessibility-reports}

测试完成后，你可以在 [TestMu AI 仪表板](https://automation.lambdatest.com/)中查看详细的无障碍报告：

1. 导航到你的测试执行
2. 点击 "Accessibility" 选项卡
3. 查看已识别的问题及其严重级别
4. 获取每个问题的修复指导

如需更多详细信息，请访问 [TestMu AI 无障碍自动化文档](https://www.testmuai.com/support/docs/accessibility-automation-settings/)。