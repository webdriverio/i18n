---
id: web-extensions
title: Web 扩展测试
description: "在 WebdriverIO 会话中将 Web 扩展加载到 Chrome 或 Firefox，包括在会话中途通过 BiDi 安装和卸载扩展。"
---

WebdriverIO 是自动化浏览器的理想工具。Web 扩展是浏览器的一部分，可以用同样的方式进行自动化。只要你的 Web 扩展使用内容脚本在网站上运行 JavaScript 或提供弹出窗口，你就可以使用 WebdriverIO 为其运行端到端测试。

使用下面的 capability 配置在首次导航之前加载扩展。若要在 [WebDriver BiDi](https://w3c.github.io/webdriver-bidi/#module-webExtension) 会话中途安装和移除扩展，请使用 [`installExtension`](/docs/api/browser/installExtension) 和 [`uninstallExtension`](/docs/api/browser/uninstallExtension)。

## 将 Web 扩展加载到浏览器中 {#loading-a-web-extension-into-the-browser}

第一步，我们需要在会话中将待测扩展加载到浏览器中。Chrome 和 Firefox 的做法有所不同。

:::info

本文档未涉及 Safari Web 扩展，因为 Safari 对其的支持远远落后，且用户需求不高。Safari 也没有 WebDriver BiDi 会话，因此 [`installExtension`](/docs/api/browser/installExtension) 不支持 Safari。如果你正在为 Safari 构建 Web 扩展，请[提交 issue](https://github.com/webdriverio/webdriverio/issues/new?assignees=&labels=Docs+%F0%9F%93%96%2CNeeds+Triaging+%E2%8F%B3&template=documentation.yml&title=%5B%F0%9F%93%96+Docs%5D%3A+%3Ctitle%3E)，并协作将其也纳入本文档。

:::

### Chrome {#chrome}

在 Chrome 中加载 Web 扩展，可以提供 `crx` 文件的 `base64` 编码字符串，也可以提供 Web 扩展文件夹的路径。最简单的方法是采用后者，按如下方式定义 Chrome capabilities：

```js wdio.conf.js
import path from 'node:path'
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))

export const config = {
    // ...
    capabilities: [{
        browserName,
        'goog:chromeOptions': {
            // 假设你的 wdio.conf.js 位于根目录，且编译后的
            // Web 扩展文件位于 `./dist` 文件夹中
            args: [`--load-extension=${path.join(__dirname, '..', '..', 'dist')}`]
        }
    }]
}
```

:::info

如果你自动化的是 Chrome 以外的浏览器，例如 Brave、Edge 或 Opera，其浏览器选项很可能与上面的示例一致，只是使用不同的 capability 名称，例如 `ms:edgeOptions`。

:::

如果你使用 [crx](https://www.npmjs.com/package/crx) 等 NPM 包将扩展编译为 `.crx` 文件，也可以通过以下方式注入打包好的扩展：

```js wdio.conf.js
import path from 'node:path'
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))
const extPath = path.join(__dirname, `web-extension-chrome.crx`)
const chromeExtension = (await fs.readFile(extPath)).toString('base64')

export const config = {
    // ...
    capabilities: [{
        browserName,
        'goog:chromeOptions': {
            extensions: [chromeExtension]
        }
    }]
}
```

### Firefox {#firefox}

要创建包含扩展的 Firefox 配置文件，你可以使用 [Firefox Profile Service](/docs/firefox-profile-service) 来相应地设置会话。但是，你可能会遇到本地开发的扩展因签名问题而无法加载的情况。此时，你也可以在 `before` 钩子中通过 [`installAddOn`](/docs/api/gecko#installaddon) 命令加载扩展，例如：

```js wdio.conf.js
import path from 'node:path'
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))
const extensionPath = path.resolve(__dirname, `web-extension.xpi`)

export const config = {
    // ...
    before: async (capabilities) => {
        const browserName = (capabilities as WebdriverIO.Capabilities).browserName
        if (browserName === 'firefox') {
            const extension = await fs.readFile(extensionPath)
            await browser.installAddOn(extension.toString('base64'), true)
        }
    }
}
```

要生成 `.xpi` 文件，建议使用 [`web-ext`](https://www.npmjs.com/package/web-ext) NPM 包。你可以使用以下示例命令打包扩展：

```sh
npx web-ext build -s dist/ -a . -n web-extension-firefox.xpi
```

## 在会话期间安装扩展 {#install-an-extension-during-the-session}

从 v10 开始，[`browser.installExtension`](/docs/api/browser/installExtension) 和 [`browser.uninstallExtension`](/docs/api/browser/uninstallExtension) 可以在 WebDriver BiDi 会话中途安装 Web 扩展并返回其 id。当扩展在启动时不能存在，或者同一个测试需要安装扩展、使用它并将其移除时，请使用这两个命令。

在首次导航之前加载扩展，仍然使用上述 capability 配置和 `installAddOn`。`installExtension` 并不会取代它们。如果你想自行构造[规范负载](https://w3c.github.io/webdriver-bidi/#command-webExtension-install)，`browser.webExtensionInstall` 和 `browser.webExtensionUninstall` 仍然可用。

```ts title="test/specs/extension.e2e.ts"
import path from 'node:path'
import url from 'node:url'
import { browser, expect } from '@wdio/globals'

const extensionPath = path.resolve(
    path.dirname(url.fileURLToPath(import.meta.url)),
    '../../dist'
)

describe('web extension', () => {
    it('installs and removes the extension', async () => {
        const extensionId = await browser.installExtension(extensionPath)
        expect(extensionId).not.toEqual('')

        await browser.url('https://webdriver.io')
        await browser.uninstallExtension(extensionId)
    })
})
```

`installExtension` 接受三种输入：

| 输入 | 发送给浏览器的负载 |
| --- | --- |
| 目录路径 | 经 `path.resolve` 处理后的 `{ type: 'path', path }`。浏览器必须能够读取该目录。 |
| `.zip`、`.xpi` 或 `.crx` 路径 | 经 `path.resolve` 处理后的 `{ type: 'archivePath', path }`。 |
| `{ base64: string }` | `{ type: 'base64', value }`。归档文件的字节。任何其他对象都会被拒绝。 |

字符串路径始终在测试运行器上解析。在远程会话中——即主机名不是 `localhost`、`127.0.0.1` 或 `::1`，或者使用了云服务的 `user` 和 `key`——该路径并不是浏览器所在机器上的路径。此时命令会读取归档文件，或在内存中将目录压缩为 zip，然后以 `base64` 发送。你无需自行区分本地和远程。本地会话发送 `path` 或 `archivePath`，不会读取文件字节。

目录应指向扩展的根目录，即包含 `manifest.json` 的文件夹。

会话必须支持 WebDriver BiDi。经典会话会抛出 `installExtension requires a WebDriver BiDi session (webExtension.install)`。实现了 BiDi 但未实现该模块的浏览器会以 `unsupported operation` 使命令失败（如果模块不存在，则为 `unknown command`）。无效的归档文件会以 `invalid web extension` 失败。卸载浏览器未知的 id 会以 `no such web extension` 失败。

`uninstallExtension` 接受 `installExtension` 返回的 id 字符串。

### Chromium {#chromium}

Chrome 和 Edge 实现了 `webExtension.install`，但默认处于关闭状态，除非你使用 `--enable-unsafe-extension-debugging` 和 `--remote-debugging-pipe` 启动浏览器。Chrome 136 及更高版本在设置 `--remote-debugging-pipe` 时还需要 `--user-data-dir`。如果没有这些参数，命令会以 `unknown error - Method not available` 失败。

`--remote-debugging-pipe` 是驱动程序与浏览器之间的管道。BiDi 会话仍然使用 `webSocketUrl`。

```ts title="wdio.conf.ts"
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wdio-chrome-'))

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
            args: [
                '--enable-unsafe-extension-debugging',
                '--remote-debugging-pipe',
                `--user-data-dir=${userDataDir}`
            ]
        }
    }]
}
```

对于 Edge，请使用 `ms:edgeOptions`。Firefox 在普通 BiDi 会话中即可加载扩展，不需要这些参数。

## 技巧与窍门 {#tips--tricks}

以下部分包含一组在测试 Web 扩展时可能有用的技巧与窍门。

### 在 Chrome 中测试弹出窗口 {#test-popup-modal-in-chrome}

如果你在[扩展清单](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/browser_action)中定义了 `default_popup` 浏览器操作条目，由于点击浏览器顶栏中的扩展图标无法奏效，你可以直接测试该 HTML 页面。也就是说，你需要直接打开弹出窗口的 html 文件。

在 Chrome 中，可以通过获取扩展 ID 并使用 `browser.url('...')` 打开弹出页面来实现。该页面上的行为与弹出窗口中的行为相同。为此，我们建议编写以下自定义命令：

```ts customCommand.ts
export async function openExtensionPopup (this: WebdriverIO.Browser, extensionName: string, popupUrl = 'index.html') {
  if ((this.capabilities as WebdriverIO.Capabilities).browserName !== 'chrome') {
    throw new Error('This command only works with Chrome')
  }
  await this.url('chrome://extensions/')

  const extensions = await this.$$('extensions-item')
  const extension = await extensions.find(async (ext) => (
    await ext.$('#name').getText()) === extensionName
  )

  if (!extension) {
    const installedExtensions = await extensions.map((ext) => ext.$('#name').getText())
    throw new Error(`Couldn't find extension "${extensionName}", available installed extensions are "${installedExtensions.join('", "')}"`)
  }

  const extId = await extension.getAttribute('id')
  await this.url(`chrome-extension://${extId}/popup/${popupUrl}`)
}

declare global {
  namespace WebdriverIO {
      interface Browser {
        openExtensionPopup: typeof openExtensionPopup
      }
  }
}
```

在你的 `wdio.conf.js` 中，可以导入此文件并在 `before` 钩子中注册该自定义命令，例如：

```ts wdio.conf.ts
import { browser } from '@wdio/globals'

import { openExtensionPopup } from './support/customCommands'

export const config: WebdriverIO.Config = {
  // ...
  before: () => {
    browser.addCommand('openExtensionPopup', openExtensionPopup)
  }
}
```

现在，你可以在测试中通过以下方式访问弹出页面：

```ts
await browser.openExtensionPopup('My Web Extension')
```