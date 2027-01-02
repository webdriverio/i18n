---
id: vscode-extensions
title: VS Code 扩展测试
description: "使用 WebdriverIO 和 VS Code 服务，在桌面 IDE 中或以 Web 扩展的形式对 VS Code 扩展进行端到端测试。"
---

WebdriverIO 允许您在 VS Code 桌面 IDE 中或以 Web 扩展的形式，对您的 [VS Code](https://code.visualstudio.com/) 扩展进行无缝的端到端测试。您只需提供扩展的路径，框架会完成其余工作。借助 [`wdio-vscode-service`](https://www.npmjs.com/package/wdio-vscode-service)，以下所有事项都会被妥善处理，而且远不止这些：

- 🏗️ 安装 VSCode（stable、insiders 或指定版本）
- ⬇️ 下载与给定 VSCode 版本对应的 Chromedriver
- 🚀 使您能够在测试中访问 VSCode API
- 🖥️ 使用自定义用户设置启动 VSCode（包括对 Ubuntu、MacOS 和 Windows 上 VSCode 的支持）
- 🌐 或者从服务器提供 VSCode，以便任何浏览器都可以访问它来测试 Web 扩展
- 📔 使用与您的 VSCode 版本匹配的定位器引导页面对象

## 入门 {#getting-started}

要初始化一个新的 WebdriverIO 项目，请运行：

```sh
npm create wdio@latest ./
```

安装向导将引导您完成整个过程。当它询问您想要进行哪种类型的测试时，请确保选择 _"VS Code Extension Testing"_，之后只需保留默认值或根据您的偏好进行修改即可。

## 配置示例 {#example-configuration}

要使用该服务，您需要将 `vscode` 添加到服务列表中，并可选择在其后附加一个配置对象。这将使 WebdriverIO 下载指定的 VSCode 二进制文件和相应的 Chromedriver 版本：

```js
// wdio.conf.ts
export const config = {
    outputDir: 'trace',
    // ...
    capabilities: [{
        browserName: 'vscode',
        browserVersion: '1.71.0', // "insiders" or "stable" for latest VSCode version
        'wdio:vscodeOptions': {
            extensionPath: __dirname,
            userSettings: {
                "editor.fontSize": 14
            }
        }
    }],
    services: ['vscode'],
    /**
     * optionally you can define the path WebdriverIO stores all
     * VSCode and Chromedriver binaries, e.g.:
     * services: [['vscode', { cachePath: __dirname }]]
     */
    // ...
};
```

如果您在定义 `wdio:vscodeOptions` 时使用的 `browserName` 不是 `vscode`，而是其他值（例如 `chrome`），该服务将以 Web 扩展的形式提供扩展。如果您在 Chrome 上进行测试，则不需要额外的驱动服务，例如：

```js
// wdio.conf.ts
export const config = {
    outputDir: 'trace',
    // ...
    capabilities: [{
        browserName: 'chrome',
        'wdio:vscodeOptions': {
            extensionPath: __dirname
        }
    }],
    services: ['vscode'],
    // ...
};
```

_注意：_ 测试 Web 扩展时，`browserVersion` 只能在 `stable` 或 `insiders` 之间选择。

### TypeScript 设置 {#typescript-setup}

在您的 `tsconfig.json` 中，请确保将 `wdio-vscode-service` 添加到类型列表中：

```json
{
    "compilerOptions": {
        "types": [
            "node",
            "webdriverio/async",
            "@wdio/mocha-framework",
            "expect-webdriverio",
            "wdio-vscode-service"
        ],
        "target": "es2020",
        "moduleResolution": "node16"
    }
}
```

## 使用方法 {#usage}

然后，您可以使用 `getWorkbench` 方法来访问与您所需 VSCode 版本的定位器相匹配的页面对象：

```ts
describe('WDIO VSCode Service', () => {
    it('should be able to load VSCode', async () => {
        const workbench = await browser.getWorkbench()
        expect(await workbench.getTitleBar().getTitle())
            .toBe('[Extension Development Host] - README.md - wdio-vscode-service - Visual Studio Code')
    })
})
```

从这里开始，您可以通过相应的页面对象方法访问所有页面对象。在[页面对象文档](https://webdriverio-community.github.io/wdio-vscode-service/)中了解有关所有可用页面对象及其方法的更多信息。

### 访问 VSCode API {#accessing-vscode-apis}

如果您想通过 [VSCode API](https://code.visualstudio.com/api/references/vscode-api) 执行某些自动化操作，可以通过自定义的 `executeWorkbench` 命令运行远程命令来实现。该命令允许您从测试中在 VSCode 环境内远程执行代码，并能够访问 VSCode API。您可以向该函数传递任意参数，这些参数随后会被传递到函数中。`vscode` 对象将始终作为第一个参数传入，其后是外部函数的参数。请注意，由于回调是远程执行的，您无法访问函数作用域之外的变量。以下是一个示例：

```ts
const workbench = await browser.getWorkbench()
await browser.executeWorkbench((vscode, param1, param2) => {
    vscode.window.showInformationMessage(`I am an ${param1} ${param2}!`)
}, 'API', 'call')

const notifs = await workbench.getNotifications()
console.log(await notifs[0].getMessage()) // 输出："I am an API call!"
```

有关完整的页面对象文档，请查看[文档](https://webdriverio-community.github.io/wdio-vscode-service/modules.html)。您可以在该[项目的测试套件](https://github.com/webdriverio-community/wdio-vscode-service/blob/main/test/specs)中找到各种使用示例。

## 更多信息 {#more-information}

您可以在[服务文档](/docs/wdio-vscode-service)中了解有关如何配置 [`wdio-vscode-service`](https://www.npmjs.com/package/wdio-vscode-service) 以及如何创建自定义页面对象的更多信息。您还可以观看 [Christian Bromann](https://twitter.com/bromann) 关于 [_Testing Complex VSCode Extensions With the Power of Web Standards_](https://www.youtube.com/watch?v=PhGNTioBUiU) 的演讲：

<LiteYouTubeEmbed
    id="PhGNTioBUiU"
    title="Testing Complex VSCode Extensions With the Power of Web Standards"
/>