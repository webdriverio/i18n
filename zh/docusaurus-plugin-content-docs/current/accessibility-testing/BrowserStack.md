---
id: browserstack
title: BrowserStack 无障碍测试
description: "为在 BrowserStack Automate 上运行的 WebdriverIO 测试添加自动化无障碍扫描，并在 BrowserStack 报告中查看发现的问题。"
---

# BrowserStack 无障碍测试

您可以使用 [BrowserStack 无障碍测试的自动化测试功能](https://www.browserstack.com/docs/accessibility/automated-tests?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)，轻松地将无障碍测试集成到您的 WebdriverIO 测试套件中。

## BrowserStack 无障碍测试中自动化测试的优势 {#advantages-of-automated-tests-in-browserstack-accessibility-testing}

要在 BrowserStack 无障碍测试中使用自动化测试，您的测试需要在 BrowserStack Automate 上运行。

以下是自动化测试的优势：

* 无缝集成到您现有的自动化测试套件中。
* 无需更改测试用例中的代码。
* 无障碍测试无需任何额外维护。
* 了解历史趋势并获得测试用例洞察。

## BrowserStack 无障碍测试入门 {#get-started-with-browserstack-accessibility-testing}

按照以下步骤将您的 WebdriverIO 测试套件与 BrowserStack 的无障碍测试集成：

1. 安装 `@wdio/browserstack-service` npm 包。

```bash npm2yarn
npm install --save-dev @wdio/browserstack-service
```

2. 更新 `wdio.conf.js` 配置文件。

```javascript
exports.config = {
    //...
    user: '<browserstack_username>' || process.env.BROWSERSTACK_USERNAME,
    key: '<browserstack_access_key>' || process.env.BROWSERSTACK_ACCESS_KEY,
    commonCapabilities: {
      'bstack:options': {
        projectName: "Your static project name goes here",
        buildName: "Your static build/job name goes here"
      }
    },
    services: [
      ['browserstack', {
        accessibility: true,
        // 可选配置项
        accessibilityOptions: {
          'wcagVersion': 'wcag21a',
          'includeIssueType': {
            'bestPractice': false,
            'needsReview': true
          },
          'includeTagsInTestingScope': ['Specify tags of test cases to be included'],
          'excludeTagsInTestingScope': ['Specify tags of test cases to be excluded']
        },
      }]
    ],
    //...
  };
```

您可以在[此处](https://www.browserstack.com/docs/accessibility/automated-tests/get-started/webdriverio?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)查看详细说明。