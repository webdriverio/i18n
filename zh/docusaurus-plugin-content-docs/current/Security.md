---
id: security
title: 安全
description: "遵循安全最佳实践，在日志和报告中屏蔽密码和密钥，以保护敏感的测试数据。"
---

WebdriverIO 在提供解决方案时始终将安全性考虑在内。以下是一些更好地保护测试安全的方法。

## 最佳实践 {#best-practice}

- 切勿硬编码敏感数据，这些数据一旦以明文形式泄露，可能会对您的组织造成损害。
- 使用某种机制（例如保险库）安全地存储密钥和密码，并在启动端到端测试时获取它们。
- 确认日志中以及云服务提供商处没有暴露任何敏感数据，例如网络日志中的身份验证令牌。

:::info

即使是测试数据，也必须考虑：如果落入不法之手，恶意人员是否可能获取信息或恶意使用这些资源。

:::

## 屏蔽敏感数据 {#masking-sensitive-data}

如果您在测试中使用了敏感数据，务必确保这些数据不会对所有人可见，例如在日志中。此外，使用云服务提供商时，通常会涉及私钥。这些信息必须在日志、报告器及其他接触点中被屏蔽。以下提供了一些屏蔽方案，让您在运行测试时不会暴露这些值。

### WebDriverIO {#webdriverio}

#### 屏蔽命令的文本值 {#mask-commands-text-value}

`addValue` 和 `setValue` 命令支持一个布尔类型的 mask 值，用于在日志和报告器中进行屏蔽。此外，其他工具（例如性能工具和第三方工具）也将接收到屏蔽后的版本，从而增强安全性。

例如，如果您正在使用真实的生产环境用户，并需要输入一个希望被屏蔽的密码，现在可以通过以下方式实现：

```ts
  async enterPassword(userPassword) {
    const passwordInputElement = $('Password');

    // 获取焦点
    await passwordInputElement.click();

    await passwordInputElement.setValue(userPassword, { mask: true });
  }
```

上述代码会在 WDIO 日志中隐藏文本值，如下所示：

日志示例：
```text
INFO webdriver: DATA { text: "**MASKED**" }
```

报告器（例如 Allure 报告器）以及第三方工具（例如 BrowserStack 的 Percy）也会处理屏蔽后的版本。
配合合适的 Appium 版本，Appium 日志中也不会包含您的敏感数据。

:::info

限制：
  - 在 Appium 中，即使我们要求屏蔽信息，其他插件仍可能导致泄露。
  - 云服务提供商可能使用代理进行 HTTP 日志记录，从而绕过已设置的屏蔽机制。
  - 不支持 `getValue` 命令。此外，如果在同一元素上使用该命令，可能会暴露使用 `addValue` 或 `setValue` 时本应被屏蔽的值。

最低版本要求：
 - WDIO v9.15.0
 - Appium v3.0.0

:::

#### 在 WDIO 日志中屏蔽 {#mask-in-wdio-logs}

使用 `maskingPatterns` 配置，我们可以在 WDIO 日志中屏蔽敏感信息。但 Appium 日志不在其覆盖范围内。

例如，如果您使用云服务提供商并设置为 info 级别，那么几乎肯定会"泄露"用户的密钥，如下所示：

```text
INFO @wdio/local-runner: Start worker 0-0 with arg: ./wdio.conf.ts --user=cloud_user --key=myCloudSecretExposedKey --spec myTest.test.ts
```

为了解决这个问题，我们可以传入正则表达式 `'--key=([^ ]*)'`，然后在日志中您将看到

```text
INFO @wdio/local-runner: Start worker 0-0 with arg: ./wdio.conf.ts --user=cloud_user --key=**MASKED** --spec myTest.test.ts
```

您可以通过将正则表达式提供给配置中的 `maskingPatterns` 字段来实现上述效果。
  - 对于多个正则表达式，请使用单个字符串，并以逗号分隔各个值。
  - 有关屏蔽模式的更多详细信息，请参阅 [WDIO Logger README 中的 Masking Patterns 部分](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns)。

```ts
export const config: WebdriverIO.Config = {
    specs: [...],
    capabilities: [{...}],
    services: ['lighthouse'],

    /**
     * 测试配置
     */
    logLevel: 'info',
    maskingPatterns: '/--key=([^ ]*)/',
    framework: 'mocha',
    outputDir: __dirname,

    reporters: ['spec'],

    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

:::info
最低版本要求：
 - WDIO v9.15.0
:::

:::warning
对于通过命令行传递的密钥，屏蔽可能会失败，因为 wdio.conf.ts 文件在执行周期的较晚阶段才被解析。对于这些情况，强烈建议使用环境变量，这样也更加安全。
:::

#### 禁用 WDIO 日志记录器 {#disable-wdio-loggers}

另一种阻止记录敏感数据的方法是降低日志级别、将其设为静默或禁用日志记录器。
可以通过以下方式实现：

```ts
import logger from '@wdio/logger';

/**
  * 在运行 promise 之前将 WDIO 日志记录器的级别设置为 'silent'，这有助于在日志中隐藏敏感信息。
 */
export const withSilentLogger = async <T>(promise: () => Promise<T>): Promise<T> => {
  const webdriverLogLevel = driver.options.logLevel ?? 'error';

  try {
    logger.setLevel('webdriver', 'silent');
    return await promise();
  } finally {
    logger.setLevel('webdriver', webdriverLogLevel);
  }
};
```

### 第三方解决方案 {#thirds-party-solutions}

#### Appium {#appium}
Appium 提供了自己的屏蔽方案；请参阅 [Log filter](https://appium.io/docs/en/latest/guides/log-filters/)
 - 使用他们的方案可能比较棘手。如果可行，一种方法是在字符串中传入类似 `@mask@` 的标记，并将其用作正则表达式
 - 在某些 Appium 版本中，值还会以每个字符用逗号分隔的形式被记录，因此需要格外小心。
 - 遗憾的是，BrowserStack 不支持此方案，但在本地使用时仍然很有用

使用前面提到的 `@mask@` 示例，我们可以使用以下名为 `appiumMaskLogFilters.json` 的 JSON 文件
```json
[
  {
    "pattern": "@mask@(.*)",
    "flags": "s",
    "replacer": "**MASKED**"
  },
  {
    "pattern": "\\[(\\\"@\\\",\\\"m\\\",\\\"a\\\",\\\"s\\\",\\\"k\\\",\\\"@\\\",\\S+)\\]",
    "flags": "s",
    "replacer": "[*,*,M,A,S,K,E,D,*,*]"
  }
]
```

然后将该 JSON 文件名传递给 appium 服务配置中的 `logFilters` 字段：
```ts
import { AppiumServerArguments, AppiumServiceConfig } from '@wdio/appium-service';
import { ServiceEntry } from '@wdio/types/build/Services';

const appium = [
  'appium',
  {
    args: {
      log: './logs/appium.log',
      logFilters: './appiumMaskLogFilters.json',
    } satisfies AppiumServerArguments,
  } satisfies AppiumServiceConfig,
] satisfies ServiceEntry;
```

#### BrowserStack {#browserstack}

BrowserStack 也提供了一定程度的屏蔽功能来隐藏部分数据；请参阅 [hide sensitive data](https://www.browserstack.com/docs/automate/selenium/hide-sensitive-data)
 - 遗憾的是，该方案是"全有或全无"的，因此所提供命令的所有文本值都会被屏蔽。