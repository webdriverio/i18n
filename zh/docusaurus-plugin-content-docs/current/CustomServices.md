---
id: customservices
title: 自定义服务
description: "使用测试运行器钩子为 WDIO 测试运行器编写自定义的启动器服务或工作进程服务，处理服务错误并将其发布到 NPM。"
---

你可以为 WDIO 测试运行器编写自己的自定义服务，以满足你的特定需求。

服务是为可复用逻辑而创建的附加组件，用于简化测试、管理测试套件以及整合测试结果。服务可以访问 `wdio.conf.js` 中所有相同的[钩子](/docs/configurationfile)。

可以定义两种类型的服务：一种是启动器服务，它只能访问 `onPrepare`、`onWorkerStart`、`onWorkerEnd` 和 `onComplete` 钩子，这些钩子在每次测试运行中只执行一次；另一种是工作进程服务，它可以访问所有其他钩子，并且会为每个工作进程执行。请注意，你无法在这两种类型的服务之间共享（全局）变量，因为工作进程服务运行在不同的（工作）进程中。

启动器服务可以按如下方式定义：

```js
export default class CustomLauncherService {
    // 如果钩子返回一个 promise，WebdriverIO 会等待该 promise 被 resolve 后再继续。
    async onPrepare(config, capabilities) {
        // TODO: 在所有工作进程启动之前执行某些操作
    }

    onComplete(exitCode, config, capabilities) {
        // TODO: 在工作进程关闭之后执行某些操作
    }

    // 自定义服务方法 ...
}
```

而工作进程服务应如下所示：

```js
export default class CustomWorkerService {
    /**
     * `serviceOptions` 包含该服务特定的所有选项
     * 例如，如果定义如下：
     *
     * ```
     * services: [['custom', { foo: 'bar' }]]
     * ```
     *
     * 则 `serviceOptions` 参数将为：`{ foo: 'bar' }`
     */
    constructor (serviceOptions, capabilities, config) {
        this.options = serviceOptions
    }

    /**
     * browser 对象在这里首次被传入
     */
    async before(config, capabilities, browser) {
        this.browser = browser

        // TODO: 在所有测试运行之前执行某些操作，例如：
        await this.browser.setWindowSize(1024, 768)
    }

    after(exitCode, config, capabilities) {
        // TODO: 在所有测试运行之后执行某些操作
    }

    beforeTest(test, context) {
        // TODO: 在每个 Mocha/Jasmine 测试运行之前执行某些操作
    }

    beforeScenario(test, context) {
        // TODO: 在每个 Cucumber 场景运行之前执行某些操作
    }

    // 其他钩子或自定义服务方法 ...
}
```

建议通过构造函数中传入的参数来保存 browser 对象。最后，按如下方式导出这两种类型的服务：

```js
import CustomLauncherService from './launcher'
import CustomWorkerService from './service'

export default CustomWorkerService
export const launcher = CustomLauncherService
```

如果你使用 TypeScript，并希望确保钩子方法的参数是类型安全的，可以按如下方式定义你的服务类：

```ts
import type { Capabilities, Options, Services } from '@wdio/types'

export default class CustomWorkerService implements Services.ServiceInstance {
    constructor (
        private _options: MyServiceOptions,
        private _capabilities: Capabilities.RemoteCapability,
        private _config: WebdriverIO.Config,
    ) {
        // ...
    }

    // ...
}
```

## 条件性工作进程服务 {#conditional-worker-services}

服务可以决定其工作进程代码对于某次测试运行或某个特定工作进程是否需要。有两个可选的检查：

| 检查 | 运行位置 | 参数 | 返回 `false` 的效果 |
| --- | --- | --- | --- |
| 命名模块导出 `shouldLoad` | 启动器进程，在导入服务模块之后 | 配置、所有已配置的 capabilities | 该服务模块不会在任何工作进程中被导入。其启动器服务仍会运行。 |
| 工作进程服务的静态方法 `shouldRun` | 工作进程，在构造服务之前 | 服务选项、该工作进程的 capabilities、配置 | 工作进程服务不会被构造，因此其任何钩子都不会在该工作进程中运行。 |

对于通过名称或路径配置的服务模块，请使用 `shouldLoad(config, capabilities)`。这是一个针对整个包的决定：如果同一服务以不同选项出现多次，结果将应用于所有这些条目。例如，一个需要远程凭据的自定义服务可以导出：

```js
// wdio-custom-service/index.js
import CustomLauncherService from './launcher.js'
import CustomWorkerService from './service.js'

export function shouldLoad(config, capabilities) {
    return Boolean(config.user && config.key)
}

export default CustomWorkerService
export const launcher = CustomLauncherService
```

使用 `static shouldRun(options, capabilities, config)` 可以针对每个服务条目和每个工作进程分别做出决定。它也适用于直接传入 `services` 的自定义服务类。例如，下面的服务可以将其钩子限制在某个已配置的浏览器上：

```js
// wdio-custom-service/service.js
export default class CustomWorkerService {
    static shouldRun(options, capabilities, config) {
        return !options.browserName || options.browserName === capabilities.browserName
    }

    before(capabilities, specs, browser) {
        // 仅在通过 shouldRun 检查的工作进程中运行。
    }
}
```

使用 `services: [['custom', { browserName: 'chrome' }]]` 时，只要该包的 `shouldLoad` 检查也允许，此工作进程服务就只会为 Chrome capabilities 构造。工作进程必须导入服务模块才能调用 `shouldRun`；从该方法返回 `false` 不会阻止该导入，也不会影响启动器服务。

两种检查都可以返回布尔值或布尔值的 promise。WebdriverIO 会 await 每个结果，并且只有 `false` 才会禁用加载或构造。没有这些检查的服务会保持其现有行为。已经构造好的包含钩子的服务对象不受影响。

如果任一检查抛出错误或被 reject，服务初始化将失败，并给出标识该服务的错误。这与下文所述的服务钩子抛出的错误不同。

## 服务错误处理 {#service-error-handling}

在服务钩子执行期间抛出的 Error 会被记录，同时运行器会继续运行。如果你的服务中的某个钩子对测试运行器的初始化或清理至关重要，可以使用 `webdriverio` 包导出的 `SevereServiceError` 来停止运行器。

```js
import { SevereServiceError } from 'webdriverio'

export default class CustomServiceLauncher {
    async onPrepare(config, capabilities) {
        // TODO: 在所有工作进程启动之前执行对初始化至关重要的操作

        throw new SevereServiceError('Something went wrong.')
    }

    // 自定义服务方法 ...
}
```

在 `beforeTest` 和 `afterTest` 钩子中，`SevereServiceError` 会使当前测试失败，而不是使运行器失败，运行器会继续执行下一个测试。这适用于在 Node.js 中运行的 Mocha 和 Jasmine 测试；使用[浏览器运行器](./Runner.md#browser-runner)时，该错误仅会被记录。

## 从模块导入服务 {#import-service-from-module}

现在要使用此服务，唯一需要做的就是将其赋值给 `services` 属性。

将你的 `wdio.conf.js` 文件修改为如下所示：

```js
import CustomService from './service/my.custom.service'

export const config = {
    // ...
    services: [
        /**
         * 使用导入的服务类
         */
        [CustomService, {
            someOption: true
        }],
        /**
         * 使用服务的绝对路径
         */
        ['/path/to/service.js', {
            someOption: true
        }]
    ],
    // ...
}
```

## 在 NPM 上发布服务 {#publish-service-on-npm}

为了让 WebdriverIO 社区更容易使用和发现服务，请遵循以下建议：

* 服务应使用以下命名约定：`wdio-*-service`
* 使用 NPM 关键字：`wdio-plugin`、`wdio-service`
* `main` 入口应 `export` 服务的一个实例
* 示例服务：[`@wdio/sauce-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-sauce-service)

遵循推荐的命名模式可以让服务通过名称添加：

```js
// 添加 wdio-custom-service
export const config = {
    // ...
    services: ['custom'],
    // ...
}
```

### 将已发布的服务添加到 WDIO CLI 和文档 {#add-published-service-to-wdio-cli-and-docs}

我们非常感谢每一个能帮助他人更好地运行测试的新插件！如果你创建了这样的插件，请考虑将其添加到我们的 CLI 和文档中，以便更容易被找到。

请提交一个包含以下更改的 pull request：

- 将你的服务添加到 CLI 模块中的[支持的服务](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L92-L128))列表中
- 完善[服务列表](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/services.json)，以便将你的文档添加到 Webdriver.io 官方页面