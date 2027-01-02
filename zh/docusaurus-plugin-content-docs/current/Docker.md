---
id: docker
title: Docker
description: "在预装浏览器的 Docker 容器中运行 WebdriverIO 测试套件，以确保在不同机器上获得一致的结果。"
---

Docker 是一种强大的容器化技术，它可以将你的测试套件封装到一个在任何系统上行为都一致的容器中。这可以避免因浏览器或平台版本不同而导致的测试不稳定。为了在容器中运行测试，请在项目目录中创建一个 `Dockerfile`，例如：

```Dockerfile
FROM selenium/standalone-chrome:134.0-20250323 # 根据你的需要更改浏览器和版本
WORKDIR /app
ADD . /app

RUN npm install

CMD npx wdio
```

请确保不要将 `node_modules` 包含在 Docker 镜像中，而是在构建镜像时安装它们。为此，请添加一个包含以下内容的 `.dockerignore` 文件：

```
node_modules
```

:::info
这里我们使用的 Docker 镜像预装了 Selenium 和 Google Chrome。还有多种具有不同浏览器配置和浏览器版本的镜像可供使用。请查看 Selenium 项目[在 Docker Hub 上](https://hub.docker.com/u/selenium)维护的镜像。
:::

由于在 Docker 容器中我们只能以无头模式运行 Google Chrome，因此必须修改 `wdio.conf.js` 以确保这一点：

```js title="wdio.conf.js"
export const config = {
    // ...
    capabilities: [{
        maxInstances: 1,
        browserName: 'chrome',
        'goog:chromeOptions': {
            args: [
                '--no-sandbox',
                '--disable-infobars',
                '--headless',
                '--disable-gpu',
                '--window-size=1440,735'
            ],
        }
    }],
    // ...
}
```

如[自动化协议](/docs/automationProtocols)中所述，你可以使用 WebDriver 协议或 WebDriver BiDi 协议运行 WebdriverIO。请确保镜像中安装的 Chrome 版本与你在 `package.json` 中定义的 [Chromedriver](https://www.npmjs.com/package/chromedriver) 版本相匹配。

要构建 Docker 容器，可以运行：

```sh
docker build -t mytest -f Dockerfile .
```

然后执行以下命令来运行测试：

```sh
docker run -it mytest
```

有关如何配置 Docker 镜像的更多信息，请查看 [Docker 文档](https://docs.docker.com/)。

## 由 WebdriverIO 下载浏览器的镜像 {#images-where-webdriverio-downloads-the-browser}

当镜像中没有浏览器时，WebdriverIO 会自行下载 Chrome、Chromium、Firefox 和 Chromedriver。Chrome、Chromium 和 Chromedriver 以 zip 文件形式提供，WebdriverIO 在 Linux 和 macOS 上使用 `unzip` 命令解压它们（在 Windows 上使用 `tar.exe` 或 PowerShell）。精简镜像（例如 `node:24-slim`）以及最小化的 Alpine 镜像中没有 `unzip`，因此需要在 `Dockerfile` 中安装它：

```Dockerfile
FROM node:24-slim
RUN apt-get update && apt-get install -y --no-install-recommends unzip && rm -rf /var/lib/apt/lists/*
```

在 Alpine 上，请使用 `RUN apk add --no-cache unzip`。如果没有安装它，下载将失败并报错 `Extraction failed: no zip archiver is available`。