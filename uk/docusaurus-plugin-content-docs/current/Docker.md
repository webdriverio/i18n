---
id: docker
title: Docker
description: "Запускайте свій набір тестів WebdriverIO всередині Docker-контейнера з попередньо встановленим браузером для отримання стабільних результатів на різних машинах."
---

Docker — це потужна технологія контейнеризації, яка дозволяє інкапсулювати ваш набір тестів у контейнер, що поводиться однаково на будь-якій системі. Це допомагає уникнути нестабільності тестів через різні версії браузерів або платформ. Щоб запускати тести всередині контейнера, створіть `Dockerfile` у директорії вашого проєкту, наприклад:

```Dockerfile
FROM selenium/standalone-chrome:134.0-20250323 # Change the browser and version according to your needs
WORKDIR /app
ADD . /app

RUN npm install

CMD npx wdio
```

Переконайтеся, що ви не включаєте `node_modules` до вашого Docker-образу, а встановлюєте залежності під час збирання образу. Для цього додайте файл `.dockerignore` з таким вмістом:

```
node_modules
```

:::info
Тут ми використовуємо Docker-образ, який постачається з попередньо встановленими Selenium та Google Chrome. Існують різні образи з різними налаштуваннями та версіями браузерів. Перегляньте образи, які підтримує проєкт Selenium, [на Docker Hub](https://hub.docker.com/u/selenium).
:::

Оскільки в нашому Docker-контейнері ми можемо запускати Google Chrome лише в headless-режимі, нам потрібно змінити наш `wdio.conf.js`, щоб забезпечити це:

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

Як зазначено в розділі [Протоколи автоматизації](/docs/automationProtocols), ви можете запускати WebdriverIO, використовуючи протокол WebDriver або протокол WebDriver BiDi. Переконайтеся, що версія Chrome, встановлена у вашому образі, відповідає версії [Chromedriver](https://www.npmjs.com/package/chromedriver), яку ви вказали у своєму `package.json`.

Щоб зібрати Docker-контейнер, виконайте:

```sh
docker build -t mytest -f Dockerfile .
```

Потім, щоб запустити тести, виконайте:

```sh
docker run -it mytest
```

Щоб дізнатися більше про налаштування Docker-образу, перегляньте [документацію Docker](https://docs.docker.com/).

## Образи, у яких WebdriverIO завантажує браузер {#images-where-webdriverio-downloads-the-browser}

Якщо в образі немає браузера, WebdriverIO самостійно завантажує Chrome, Chromium, Firefox і Chromedriver. Chrome, Chromium і Chromedriver постачаються у вигляді zip-архівів, і WebdriverIO розпаковує їх за допомогою команди `unzip` на Linux і macOS (`tar.exe` або PowerShell на Windows). Полегшені образи, такі як `node:24-slim`, і мінімальні образи Alpine не містять `unzip`, тому встановіть його у своєму `Dockerfile`:

```Dockerfile
FROM node:24-slim
RUN apt-get update && apt-get install -y --no-install-recommends unzip && rm -rf /var/lib/apt/lists/*
```

В Alpine використовуйте `RUN apk add --no-cache unzip`. Без цього завантаження завершиться помилкою `Extraction failed: no zip archiver is available`.