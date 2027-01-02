---
id: docker
title: Docker
description: "일관된 결과를 위해 브라우저가 사전 설치된 Docker 컨테이너 안에서 WebdriverIO 테스트 스위트를 실행하세요."
---

Docker는 테스트 스위트를 모든 시스템에서 동일하게 동작하는 컨테이너로 캡슐화할 수 있게 해주는 강력한 컨테이너화 기술입니다. 이를 통해 서로 다른 브라우저나 플랫폼 버전으로 인해 발생하는 불안정성(flakiness)을 피할 수 있습니다. 컨테이너 안에서 테스트를 실행하려면 프로젝트 디렉터리에 `Dockerfile`을 생성하세요. 예:

```Dockerfile
FROM selenium/standalone-chrome:134.0-20250323 # Change the browser and version according to your needs
WORKDIR /app
ADD . /app

RUN npm install

CMD npx wdio
```

Docker 이미지에 `node_modules`를 포함하지 말고, 이미지를 빌드할 때 설치되도록 하세요. 이를 위해 다음 내용으로 `.dockerignore` 파일을 추가하세요:

```
node_modules
```

:::info
여기서는 Selenium과 Google Chrome이 사전 설치된 Docker 이미지를 사용하고 있습니다. 다양한 브라우저 구성과 브라우저 버전을 갖춘 여러 이미지가 제공됩니다. Selenium 프로젝트에서 관리하는 이미지는 [Docker Hub](https://hub.docker.com/u/selenium)에서 확인하세요.
:::

Docker 컨테이너에서는 Google Chrome을 헤드리스 모드로만 실행할 수 있으므로, 이를 보장하도록 `wdio.conf.js`를 수정해야 합니다:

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

[자동화 프로토콜](/docs/automationProtocols)에서 언급했듯이, WebdriverIO는 WebDriver 프로토콜 또는 WebDriver BiDi 프로토콜을 사용하여 실행할 수 있습니다. 이미지에 설치된 Chrome 버전이 `package.json`에 정의한 [Chromedriver](https://www.npmjs.com/package/chromedriver) 버전과 일치하는지 확인하세요.

Docker 컨테이너를 빌드하려면 다음을 실행하세요:

```sh
docker build -t mytest -f Dockerfile .
```

그런 다음 테스트를 실행하려면 다음을 실행하세요:

```sh
docker run -it mytest
```

Docker 이미지 구성 방법에 대한 자세한 내용은 [Docker 문서](https://docs.docker.com/)를 확인하세요.

## WebdriverIO가 브라우저를 다운로드하는 이미지 {#images-where-webdriverio-downloads-the-browser}

이미지에 브라우저가 없는 경우, WebdriverIO는 Chrome, Chromium, Firefox 및 Chromedriver를 직접 다운로드합니다. Chrome, Chromium 및 Chromedriver는 zip 파일로 제공되며, WebdriverIO는 Linux와 macOS에서는 `unzip` 명령으로(Windows에서는 `tar.exe` 또는 PowerShell로) 이를 압축 해제합니다. `node:24-slim`과 같은 slim 이미지와 최소 구성의 Alpine 이미지에는 `unzip`이 없으므로 `Dockerfile`에서 설치해야 합니다:

```Dockerfile
FROM node:24-slim
RUN apt-get update && apt-get install -y --no-install-recommends unzip && rm -rf /var/lib/apt/lists/*
```

Alpine에서는 `RUN apk add --no-cache unzip`을 사용하세요. 이것이 없으면 다운로드가 `Extraction failed: no zip archiver is available` 오류와 함께 실패합니다.