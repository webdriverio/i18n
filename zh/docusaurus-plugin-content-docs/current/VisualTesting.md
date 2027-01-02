---
id: visual-testing
title: 视觉测试
description: "使用 @wdio/visual-service 将屏幕、元素或整页的截图与基线进行比较，包括安装和使用方法。"
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

## 它能做什么？ {#what-can-it-do}

WebdriverIO 通过 [`@wdio/visual-service`](https://www.npmjs.com/package/@wdio/visual-service)（一个轻量级的 WebdriverIO 服务）为以下平台提供屏幕、元素或整页的图像比较：

-   🖥️ 桌面浏览器（Chrome / Firefox / Safari / Microsoft Edge）
-   📱 移动端 / 平板浏览器（Android 模拟器上的 Chrome / iOS 模拟器上的 Safari / 模拟器 / 真机），通过 Appium
-   📱 原生应用（Android 模拟器 / iOS 模拟器 / 真机），通过 Appium（🌟 **新功能** 🌟）
-   📳 混合应用，通过 Appium

这使你能够：

-   保存或将**屏幕/元素/整页**截图与基线进行比较
-   在没有基线时**自动创建基线**
-   在比较过程中**屏蔽自定义区域**，甚至**自动排除**状态栏和/或工具栏（仅限移动端）
-   增大元素截图的尺寸
-   在网站比较期间**隐藏文本**，以便：
    -   **提高稳定性**并防止字体渲染不稳定
    -   只关注网站的**布局**
-   使用**不同的比较方法**以及一组**附加匹配器**，使测试更具可读性
-   验证你的网站如何**支持使用键盘进行 Tab 切换）**，另请参阅[在网站中进行 Tab 切换](#tabbing-through-a-website)
-   以及更多功能，请参阅[服务](./visual-testing/service-options)和[方法](./visual-testing/method-options)选项

该服务是一个轻量级模块，用于获取所有浏览器/设备所需的数据和截图。比较能力来自 [Pixelmatch](https://github.com/mapbox/pixelmatch)，这是一个快速而准确的感知图像比较库。从 v11 开始，它使用 HyAB 距离（pixelmatch 8）在 OKLab 色彩空间中测量颜色差异，这更接近人类感知颜色的方式。图像使用 [fast-png](https://github.com/image-js/fast-png) 处理，这是一个零原生依赖的 PNG 编解码器。

:::info 原生/混合应用注意事项
方法 `saveScreen`、`saveElement`、`checkScreen`、`checkElement` 以及匹配器 `toMatchScreenSnapshot` 和 `toMatchElementSnapshot` 可用于原生应用/上下文。

如果要将其用于混合应用，请在服务设置中使用属性 `isHybridApp:true`。
:::

:::caution 从 v10 升级？

`@wdio/visual-service` **v11** 仅支持 **WebdriverIO v10**（以及 Node.js 22.23.4+、24.22.1+ 或 26.12.1+）。如果使用 WebdriverIO v9，请继续使用 `@wdio/visual-service@10`。

v11 使用 pixelmatch 8（OKLab 色彩空间、HyAB 距离）而不是 YIQ 来比较颜色。阈值刻度和 `ignore*` 预设没有变化，但对于相同的图像，**不匹配百分比可能与 v10 略有不同**。你的测试代码无需更改。如果某个检查依赖于精确的不匹配百分比或严格的容差，请在升级后重新检查。

v11 中的一些修复也可能会一次性改变基线：

-   **iOS 上大元素的元素截图：** 对于未完全位于视口内的元素，图像原本具有整个元素的尺寸，但视口外的部分是黑色的（[appium/appium#22939](https://github.com/appium/appium/issues/22939)）。现在图像只包含元素的可见部分，与 Android 一致。
-   **使用 `biDiOrigin: 'viewport'` 的元素截图：** 在 WebDriver BiDi 会话中，即使页面已滚动，截图现在也会裁剪出元素本身。
-   **回滚：** 元素检查（使用 `autoElementScroll`）和整页检查现在会将页面滚动回原来的位置。紧随其后运行的视口检查可能会得到不同的图像。

有关所有更改，请参阅 [v11 迁移指南](https://github.com/webdriverio/visual-testing/blob/main/docs/v11-migration.md)。

:::

:::caution 从 v9（或更低版本）升级？

`@wdio/visual-service` **v10** 将比较引擎从 **ResembleJS** 更改为 **[Pixelmatch](https://github.com/mapbox/pixelmatch)**。Pixelmatch 使用感知（YIQ）颜色模型而不是原始 RGB，因此不匹配百分比将与 v9 不同。这意味着：

-   **你的测试代码无需更改。** 所有方法名称、选项名称和匹配器都完全相同。
-   **你的基线图像可能需要更新。** 升级后，运行你的测试套件并检查所有视觉差异。你可以使用 `--update-visual-baseline` 更新个别失败的基线，或者删除整个基线文件夹，让 `autoSaveBaseline` 从头重新创建。详情请参阅[常见问题](/docs/visual-testing/faq#my-visual-tests-fail-with-a-difference-how-can-i-update-my-baseline)。

:::

## 安装 {#installation}

最简单的方法是将 `@wdio/visual-service` 作为开发依赖项保存在你的 `package.json` 中，通过：

```sh
npm install --save-dev @wdio/visual-service
```

这会安装 v11，它需要 WebdriverIO v10。对于 WebdriverIO v9 项目，请安装该服务的 v10：

```sh
npm install --save-dev @wdio/visual-service@10
```

## 使用方法 {#usage}

`@wdio/visual-service` 可以作为普通服务使用。你可以在配置文件中按如下方式设置：

```js
import path from "node:path";

// wdio.conf.ts
export const config = {
    // ...
    // =====
    // Setup
    // =====
    services: [
        [
            "visual",
            {
                // 一些选项，更多内容请参阅文档
                baselineFolder: path.join(process.cwd(), "tests", "baseline"),
                formatImageName: "{tag}-{logName}-{width}x{height}",
                screenshotPath: path.join(process.cwd(), "tmp"),
                savePerInstance: true,
                // ... 更多选项
            },
        ],
    ],
    // ...
};
```

更多服务选项可以在[这里](/docs/visual-testing/service-options)找到。

在 WebdriverIO 配置中设置完成后，你就可以开始向[你的测试](/docs/visual-testing/writing-tests)添加视觉断言了。

### Capabilities {#capabilities}
要使用视觉测试模块，**你无需在 capabilities 中添加任何额外选项**。但是，在某些情况下，你可能希望为视觉测试添加额外的元数据，例如 `logName`。

`logName` 允许你为每个 capability 分配一个自定义名称，然后可以将其包含在图像文件名中。这对于区分在不同浏览器、设备或配置中拍摄的截图特别有用。

要启用此功能，你可以在 `capabilities` 部分中定义 `logName`，并确保视觉测试服务中的 `formatImageName` 选项引用它。设置方法如下：

```js
import path from "node:path";

// wdio.conf.ts
export const config = {
    // ...
    // =====
    // Setup
    // =====
    capabilities: [
        {
            browserName: 'chrome',
            'wdio-ics:options': {
                logName: 'chrome-mac-15', // Chrome 的自定义日志名称
            },
        }
        {
            browserName: 'firefox',
            'wdio-ics:options': {
                logName: 'firefox-mac-15', // Firefox 的自定义日志名称
            },
        }
    ],
    services: [
        [
            "visual",
            {
                // 一些选项，更多内容请参阅文档
                baselineFolder: path.join(process.cwd(), "tests", "baseline"),
                screenshotPath: path.join(process.cwd(), "tmp"),
                // 以下格式将使用 capabilities 中的 `logName`
                formatImageName: "{tag}-{logName}-{width}x{height}",
                // ... 更多选项
            },
        ],
    ],
    // ...
};
```

#### 工作原理 {#how-it-works}
1. 设置 `logName`：

    - 在 `capabilities` 部分中，为每个浏览器或设备分配一个唯一的 `logName`。例如，`chrome-mac-15` 标识在 macOS 15 版本上的 Chrome 中运行的测试。

2. 自定义图像命名：

    - `formatImageName` 选项将 `logName` 整合到截图文件名中。例如，如果 `tag` 是 homepage，分辨率是 `1920x1080`，生成的文件名可能如下所示：

        `homepage-chrome-mac-15-1920x1080.png`

3. 自定义命名的好处：

    - 区分来自不同浏览器或设备的截图变得更加容易，尤其是在管理基线和调试差异时。

4. 关于默认值的说明：

    -如果未在 capabilities 中设置 `logName`，`formatImageName` 选项会在文件名中将其显示为空字符串（`homepage--15-1920x1080.png`）

### WebdriverIO multi-remote {#webdriverio-multi-remote}

我们也支持 [multi-remote](https://webdriver.io/docs/multiremote/)。为了使其正常工作，请确保按如下所示将 `wdio-ics:options` 添加到你的
capabilities 中。这将确保每张截图都有自己唯一的名称。

[编写测试](/docs/visual-testing/writing-tests)与使用 [testrunner](https://webdriver.io/docs/testrunner) 相比不会有任何不同

```js
// wdio.conf.js
export const config = {
    capabilities: {
        chromeBrowserOne: {
            capabilities: {
                browserName: "chrome",
                "goog:chromeOptions": {
                    args: ["disable-infobars"],
                },
                // 就是这个！！！
                "wdio-ics:options": {
                    logName: "chrome-latest-one",
                },
            },
        },
        chromeBrowserTwo: {
            capabilities: {
                browserName: "chrome",
                "goog:chromeOptions": {
                    args: ["disable-infobars"],
                },
                // 就是这个！！！
                "wdio-ics:options": {
                    logName: "chrome-latest-two",
                },
            },
        },
    },
};
```

### 以编程方式运行 {#running-programmatically}

以下是通过 `remote` 选项使用 `@wdio/visual-service` 的最小示例：

```js
import { remote } from "webdriverio";
import VisualService from "@wdio/visual-service";

let visualService = new VisualService({
    autoSaveBaseline: true,
});

const browser = await remote({
    logLevel: "silent",
    capabilities: {
        browserName: "chrome",
    },
});

// "启动"服务，将自定义命令添加到 `browser`
visualService.remoteSetup(browser);

await browser.url("https://webdriver.io/");

// 或者使用此方法仅保存截图
await browser.saveFullPageScreen("examplePaged", {});

// 或者使用此方法进行验证。两种方法无需结合使用，请参阅常见问题
await browser.checkFullPageScreen("examplePaged", {});

await browser.deleteSession();
```

### 在网站中进行 Tab 切换 {#tabbing-through-a-website}

你可以通过使用键盘 <kbd>TAB</kbd> 键来检查网站是否具有可访问性。测试可访问性的这一部分一直是一项耗时的（手动）工作，并且很难通过自动化来完成。
借助 `saveTabbablePage` 和 `checkTabbablePage` 方法，你现在可以在网站上绘制线条和圆点来验证 Tab 切换顺序。

请注意，这仅对桌面浏览器有用，**不适用\*\***于移动设备。所有桌面浏览器都支持此功能。

:::note

这项工作的灵感来自 [Viv Richards](https://github.com/vivrichards600) 的博客文章 ["AUTOMATING PAGE TABABILITY (IS THAT A WORD?) WITH VISUAL TESTING"](https://vivrichards.co.uk/accessibility/automating-page-tab-flows-using-visual-testing-and-javascript)。

可 Tab 切换元素的选择方式基于 [tabbable](https://github.com/davidtheclark/tabbable) 模块。如果有任何关于 Tab 切换的问题，请查看 [README.md](https://github.com/davidtheclark/tabbable/blob/master/README.md)，尤其是 [More ](https://github.com/davidtheclark/tabbable/blob/master/README.md#more-details)Details 部分。

:::

#### 它是如何工作的 {#how-does-it-work}

这两种方法都会在你的网站上创建一个 `canvas` 元素，并绘制线条和圆点，以显示终端用户使用 TAB 键时焦点会移动到哪里。之后，它会创建一张整页截图，让你对整个流程有一个清晰的概览。

:::important

**仅当你需要创建截图并且不想将其与**基线**图像进行比较时，才使用 `saveTabbablePage`。\*\*\*\***

:::

当你想将 Tab 切换流程与基线进行比较时，可以使用 `checkTabbablePage` 方法。你**不需要**同时使用这两种方法。如果已经创建了基线图像（可以在实例化服务时提供 `autoSaveBaseline: true` 来自动完成），
`checkTabbablePage` 将首先创建_实际_图像，然后将其与基线进行比较。

##### 选项 {#options}

这两种方法使用与 `saveFullPageScreen` 或 `compareFullPageScreen` 相同的选项。

#### 示例 {#example}

以下是 Tab 切换在我们的[测试网站](https://guinea-pig.webdriver.io/image-compare.html)上如何工作的示例：

![WDIO tabbing example](/img/visual/tabbable-chrome-latest-1366x768.png)

### 自动更新失败的视觉快照 {#automatically-update-failed-visual-snapshots}

通过在命令行中添加参数 `--update-visual-baseline` 来更新基线图像。这将会

-   自动复制实际拍摄的截图并将其放入基线文件夹
-   如果存在差异，由于基线已更新，测试将会通过

**用法：**

```sh
npm run test.local.desktop  --update-visual-baseline
```

在 info/debug 日志模式下运行时，你将看到添加了以下日志

```logs
[0-0] ..............
[0-0] #####################################################################################
[0-0]  INFO:
[0-0]  Updated the actual image to
[0-0]  /Users/wswebcreation/Git/wdio/visual-testing/localBaseline/chromel/demo-chrome-1366x768.png
[0-0] #####################################################################################
[0-0] ..........
```

## Typescript 支持 {#typescript-support}

该模块包含 TypeScript 支持，使你在使用视觉测试服务时能够受益于自动补全、类型安全和更好的开发体验。

### 步骤 1：添加类型定义 {#step-1-add-type-definitions}
为确保 TypeScript 能够识别模块类型，请将以下条目添加到 tsconfig.json 的 types 字段中：

```json
{
    "compilerOptions": {
        "types": ["@wdio/visual-service"]
    }
}
```

### 步骤 2：为服务选项启用类型安全 {#step-2-enable-type-safety-for-service-options}
要对服务选项强制进行类型检查，请更新你的 WebdriverIO 配置：

```ts
// wdio.conf.ts
import { join } from 'node:path';
// 导入类型定义
import type { VisualServiceOptions } from '@wdio/visual-service';

export const config = {
    // ...
    // =====
    // Setup
    // =====
    services: [
        [
            "visual",
            {
                // 服务选项
                baselineFolder: join(process.cwd(), './__snapshots__/'),
                formatImageName: '{tag}-{logName}-{width}x{height}',
                screenshotPath: join(process.cwd(), '.tmp/'),
            } satisfies VisualServiceOptions, // 确保类型安全
        ],
    ],
    // ...
};
```

## 系统要求 {#system-requirements}

### 版本 10 及以上（当前） {#version-10-and-up-current}

对于版本 10 及以上，除了一般的[项目要求](/docs/gettingstarted#system-requirements)之外，该模块没有其他系统依赖。它使用 [Pixelmatch](https://github.com/mapbox/pixelmatch) 进行感知图像比较，并使用 [fast-png](https://github.com/image-js/fast-png) 进行图像编码/解码。两者都是纯 JavaScript 实现，零原生依赖。

版本 11 需要 WebdriverIO v10 和 Node.js 22.23.4+、24.22.1+ 或 26.12.1+。版本 10 适用于 WebdriverIO v9（9.29.1 或更高版本）和 v10。

### 版本 5 至 9（旧版） {#version-5-to-9-legacy}

版本 5 至 9 使用 [Jimp](https://github.com/jimp-dev/jimp)，这是一个完全用 JavaScript 编写、零原生依赖的 Node 图像处理库。无需额外的系统依赖。

### 版本 4 及更低版本 {#version-4-and-lower}

对于版本 4 及更低版本，该模块依赖于 [Canvas](https://github.com/Automattic/node-canvas)，这是一个 Node.js 的 canvas 实现。Canvas 依赖于 [Cairo](https://cairographics.org/)。

#### 安装详情 {#installation-details}

默认情况下，在项目执行 `npm install` 期间会下载适用于 macOS、Linux 和 Windows 的二进制文件。如果你的操作系统或处理器架构不受支持，该模块将在你的系统上进行编译。这需要多个依赖项，包括 Cairo 和 Pango。

有关详细的安装信息，请参阅 [node-canvas wiki](https://github.com/Automattic/node-canvas/wiki/_pages)。以下是常见操作系统的单行安装说明。请注意，`libgif/giflib`、`librsvg` 和 `libjpeg` 是可选的，分别仅在需要 GIF、SVG 和 JPEG 支持时才需要。需要 Cairo v1.10.0 或更高版本。

<Tabs
defaultValue="osx"
values={[
{label: 'OS', value: 'osx'},
{label: 'Ubuntu', value: 'ubuntu'},
{label: 'Fedora', value: 'fedora'},
{label: 'Solaris', value: 'solaris'},
{label: 'OpenBSD', value: 'openbsd'},
{label: 'Window', value: 'windows'},
{label: 'Others', value: 'others'},
]}

> <TabItem value="osx">

     使用 [Homebrew](https://brew.sh/)：

     ```sh
     brew install pkg-config cairo pango libpng jpeg giflib librsvg pixman
     ```

    **Mac OS X v10.11+：** 如果你最近更新到了 Mac OS X v10.11+ 并且在编译时遇到问题，请运行以下命令：`xcode-select --install`。在 [Stack Overflow](http://stackoverflow.com/a/32929012/148072) 上阅读有关该问题的更多信息。
    如果你安装了 Xcode 10.0 或更高版本，要从源代码构建，你需要 NPM 6.4.1 或更高版本。

</TabItem>
<TabItem value="ubuntu">

    ```sh
    sudo apt-get install build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev
    ```

</TabItem>
<TabItem value="fedora">

    ```sh
    sudo yum install gcc-c++ cairo-devel pango-devel libjpeg-turbo-devel giflib-devel
    ```

</TabItem>
<TabItem value="solaris">

    ```sh
    pkgin install cairo pango pkg-config xproto renderproto kbproto xextproto
    ```

</TabItem>
<TabItem value="openbsd">

    ```sh
    doas pkg_add cairo pango png jpeg giflib
    ```

</TabItem>
<TabItem value="windows">

    请参阅 [wiki](https://github.com/Automattic/node-canvas/wiki/Installation:-Windows)

</TabItem>
<TabItem value="others">

    请参阅 [wiki](https://github.com/Automattic/node-canvas/wiki)

</TabItem>
</Tabs>