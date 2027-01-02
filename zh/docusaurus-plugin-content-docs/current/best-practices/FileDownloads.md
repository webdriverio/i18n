---
id: file-download
title: 文件下载
description: "为 Chrome、Firefox 和 Edge 配置下载目录，等待下载完成，并在不同浏览器中验证已下载的文件。"
---

在 Web 测试中自动化文件下载时，必须在不同浏览器之间一致地处理下载，以确保测试执行的可靠性。

在这里，我们提供文件下载的最佳实践，并演示如何为 **Google Chrome**、**Mozilla Firefox** 和 **Microsoft Edge** 配置下载目录。

## 下载路径 {#download-paths}

在测试脚本中**硬编码**下载路径可能会导致维护问题和可移植性问题。请为下载目录使用**相对路径**，以确保在不同环境中的可移植性和兼容性。

```javascript
// 👎
// 硬编码的下载路径
const downloadPath = '/path/to/downloads';

// 👍
// 相对下载路径
const downloadPath = path.join(__dirname, 'downloads');
```

## 等待策略 {#wait-strategies}

如果未实现适当的等待策略，可能会导致竞态条件或测试不可靠，尤其是在等待下载完成时。请实现**显式**等待策略来等待文件下载完成，以确保测试步骤之间的同步。

```javascript
// 👎
// 没有显式等待下载完成
await browser.pause(5000);

// 👍
// 等待文件下载完成
await waitUntil(async ()=> await fs.existsSync(downloadPath), 5000);
```

## 配置下载目录 {#configuring-download-directories}

要覆盖 **Google Chrome**、**Mozilla Firefox** 和 **Microsoft Edge** 的文件下载行为，请在 WebDriverIO 的 capabilities 中提供下载目录：

<Tabs
defaultValue="chrome"
values={[
{label: 'Chrome', value: 'chrome'},
{label: 'Firefox', value: 'firefox'},
{label: 'Microsoft Edge', value: 'edge'},
]
}>

<TabItem value='chrome'>

```javascript reference title="wdio.conf.js"

https://github.com/webdriverio/example-recipes/blob/84dda93011234d0b2a34ee0cfb3cdfa2a06136a5/testDownloadBehavior/wdio.conf.js#L8-L16

```

</TabItem>

<TabItem value='firefox'>

```javascript reference title="wdio.conf.js"

https://github.com/webdriverio/example-recipes/blob/84dda93011234d0b2a34ee0cfb3cdfa2a06136a5/testDownloadBehavior/wdio.conf.js#L20-L32

```

</TabItem>

<TabItem value='edge'>

```javascript reference title="wdio.conf.js"

https://github.com/webdriverio/example-recipes/blob/84dda93011234d0b2a34ee0cfb3cdfa2a06136a5/testDownloadBehavior/wdio.conf.js#L36-L44

```

</TabItem>

</Tabs>

有关示例实现，请参阅 [WebdriverIO 测试下载行为示例](https://github.com/webdriverio/example-recipes/tree/main/testDownloadBehavior)。

## 配置 Chromium 浏览器下载 {#configuring-chromium-browser-downloads}

要更改__基于 Chromium__ 的浏览器（例如 Chrome、Edge、Brave 等）的下载路径，可以使用 WebDriverIO 的 `getPuppeteer` 方法来访问 Chrome DevTools。

```javascript
const page = await browser.getPuppeteer();
// 启动 CDP 会话：
const cdpSession = await page.target().createCDPSession();
// 设置下载路径：
await cdpSession.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadPath });
```

## 处理多个文件下载 {#handling-multiple-file-downloads}

在处理涉及多个文件下载的场景时，必须实施有效管理和验证每个下载的策略。请考虑以下方法：

__顺序下载处理：__ 逐个下载文件，并在开始下一个下载之前验证每个下载，以确保有序执行和准确验证。

__并行下载处理：__ 利用异步编程技术同时启动多个文件下载，以优化测试执行时间。实现健壮的验证机制，在所有下载完成后对其进行验证。

## 跨浏览器兼容性注意事项 {#cross-browser-compatibility-considerations}

虽然 WebDriverIO 为浏览器自动化提供了统一的接口，但仍需考虑浏览器行为和功能方面的差异。请考虑在不同浏览器中测试您的文件下载功能，以确保兼容性和一致性。

__浏览器特定配置：__ 调整下载路径设置和等待策略，以适应 Chrome、Firefox、Edge 及其他受支持浏览器之间在浏览器行为和偏好设置上的差异。

__浏览器版本兼容性：__ 定期更新您的 WebDriverIO 和浏览器版本，以利用最新的功能和改进，同时确保与现有测试套件的兼容性。