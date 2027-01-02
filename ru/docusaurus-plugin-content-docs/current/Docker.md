---
id: docker
title: Docker
description: "Запускайте набор тестов WebdriverIO внутри Docker-контейнера с предустановленным браузером для получения стабильных результатов на разных машинах."
---

Docker — это мощная технология контейнеризации, которая позволяет инкапсулировать ваш набор тестов в контейнер, работающий одинаково в любой системе. Это помогает избежать нестабильности тестов из-за различий в версиях браузеров или платформ. Чтобы запускать тесты внутри контейнера, создайте `Dockerfile` в директории вашего проекта, например:

```Dockerfile
FROM selenium/standalone-chrome:134.0-20250323 # Измените браузер и версию в соответствии с вашими потребностями
WORKDIR /app
ADD . /app

RUN npm install

CMD npx wdio
```

Убедитесь, что вы не включаете `node_modules` в Docker-образ, а устанавливаете зависимости при сборке образа. Для этого добавьте файл `.dockerignore` со следующим содержимым:

```
node_modules
```

:::info
Здесь мы используем Docker-образ, в котором предустановлены Selenium и Google Chrome. Существуют различные образы с разными конфигурациями и версиями браузеров. Ознакомьтесь с образами, поддерживаемыми проектом Selenium, [на Docker Hub](https://hub.docker.com/u/selenium).
:::

Поскольку в нашем Docker-контейнере Google Chrome можно запускать только в headless-режиме, необходимо изменить `wdio.conf.js`, чтобы это обеспечить:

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

Как упоминалось в разделе [Протоколы автоматизации](/docs/automationProtocols), WebdriverIO можно запускать с использованием протокола WebDriver или протокола WebDriver BiDi. Убедитесь, что версия Chrome, установленная в вашем образе, соответствует версии [Chromedriver](https://www.npmjs.com/package/chromedriver), указанной в вашем `package.json`.

Чтобы собрать Docker-контейнер, выполните:

```sh
docker build -t mytest -f Dockerfile .
```

Затем, чтобы запустить тесты, выполните:

```sh
docker run -it mytest
```

Подробнее о настройке Docker-образа читайте в [документации Docker](https://docs.docker.com/).

## Образы, в которых WebdriverIO загружает браузер {#images-where-webdriverio-downloads-the-browser}

Если в образе нет браузера, WebdriverIO самостоятельно загружает Chrome, Chromium, Firefox и Chromedriver. Chrome, Chromium и Chromedriver поставляются в виде zip-файлов, и WebdriverIO распаковывает их с помощью команды `unzip` в Linux и macOS (`tar.exe` или PowerShell в Windows). В облегчённых образах, таких как `node:24-slim`, и в минимальных образах Alpine утилита `unzip` отсутствует, поэтому установите её в своём `Dockerfile`:

```Dockerfile
FROM node:24-slim
RUN apt-get update && apt-get install -y --no-install-recommends unzip && rm -rf /var/lib/apt/lists/*
```

В Alpine используйте `RUN apk add --no-cache unzip`. Без этого загрузка завершится ошибкой `Extraction failed: no zip archiver is available`.