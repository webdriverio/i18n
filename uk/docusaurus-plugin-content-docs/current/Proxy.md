---
id: proxy
title: Налаштування проксі
description: "Спрямовуйте запити через проксі — між вашими тестами та драйвером або між браузером та інтернетом."
---

Ви можете тунелювати два різних типи запитів через проксі:

- з'єднання між вашим тестовим скриптом і драйвером браузера (або кінцевою точкою WebDriver)
- з'єднання між браузером та інтернетом

## Проксі між драйвером і тестом {#proxy-between-driver-and-test}

Якщо ваша компанія має корпоративний проксі (наприклад, на `http://my.corp.proxy.com:9090`) для всіх вихідних запитів, у вас є два варіанти налаштування WebdriverIO для використання проксі:

### Варіант 1: Використання змінних середовища (рекомендовано) {#option-1-using-environment-variables-recommended}

Починаючи з WebdriverIO v9.12.0, ви можете просто встановити стандартні змінні середовища для проксі:

```bash
export HTTP_PROXY=http://my.corp.proxy.com:9090
export HTTPS_PROXY=http://my.corp.proxy.com:9090
# Optional: bypass proxy for certain hosts
export NO_PROXY=localhost,127.0.0.1,.internal.domain
```

Потім запускайте свої тести як зазвичай. WebdriverIO автоматично використає ці змінні середовища для налаштування проксі.

### Варіант 2: Використання setGlobalDispatcher з undici {#option-2-using-undicis-setglobaldispatcher}

Для більш розширених конфігурацій проксі або якщо вам потрібне програмне керування, ви можете використати метод `setGlobalDispatcher` з undici:

#### Встановіть undici {#install-undici}

```bash npm2yarn
npm install undici@8 --save-dev
```

Починаючи з v10, WebdriverIO використовує `undici` 8. Він не бачить диспетчер, встановлений за допомогою `undici` 6 або `undici` 7 версії, старішої за 7.27: у такому разі його запити оминають проксі без жодної помилки.

#### Додайте setGlobalDispatcher з undici до вашого конфігураційного файлу {#add-undici-setglobaldispatcher-to-your-config-file}

Додайте наступний оператор імпорту на початок вашого конфігураційного файлу.

```js title="wdio.conf.js"
import { setGlobalDispatcher, ProxyAgent } from 'undici';

const dispatcher = new ProxyAgent({ uri: new URL(process.env.https_proxy || 'http://my.corp.proxy.com:9090').toString() });
setGlobalDispatcher(dispatcher);

export const config = {
    // ...
}
```

Додаткову інформацію про налаштування проксі можна знайти [тут](https://github.com/nodejs/undici/blob/main/docs/docs/api/ProxyAgent.md).

### Який метод мені слід використовувати? {#which-method-should-i-use}

- **Використовуйте змінні середовища**, якщо вам потрібен простий стандартний підхід, який працює з різними інструментами і не потребує змін у коді.
- **Використовуйте setGlobalDispatcher**, якщо вам потрібні розширені функції проксі, як-от власна автентифікація, різні конфігурації проксі для різних середовищ, або ви хочете програмно керувати поведінкою проксі.

Обидва методи повністю підтримуються, і WebdriverIO спочатку перевіряє наявність глобального диспетчера, перш ніж перейти до змінних середовища.

### Sauce Connect Proxy {#sauce-connect-proxy}

Якщо ви використовуєте [Sauce Connect Proxy](https://docs.saucelabs.com/secure-connections/sauce-connect-5), запустіть його так:

```sh
sc -u $SAUCE_USERNAME -k $SAUCE_ACCESS_KEY --no-autodetect -p http://my.corp.proxy.com:9090
```

## Проксі для завантаження браузера та драйвера {#proxy-for-browser-and-driver-downloads}

WebdriverIO завантажує потрібні браузер і драйвер, якщо вони ще не встановлені.

- Завантаження **Geckodriver та Edgedriver** використовують `HTTPS_PROXY`, `HTTP_PROXY` та `NO_PROXY`. Диспетчер, встановлений за допомогою `setGlobalDispatcher`, має пріоритет над цими змінними.
- Завантаження **Chrome, Chromium, Firefox та Chromedriver** використовують `HTTPS_PROXY`, `HTTP_PROXY` та `NO_PROXY` лише тоді, коли виконується одна з цих умов:
  - пакет `proxy-agent` встановлено у вашому проєкті:

    ```bash
    npm install --save-dev proxy-agent
    ```

  - Node.js запущено з вбудованою підтримкою проксі:

    ```bash
    NODE_USE_ENV_PROXY=1 npx wdio run ./wdio.conf.ts
    ```

  WebdriverIO не встановлює `proxy-agent` за вас, оскільки його дерево залежностей містить попередження безпеки без виправлення. Якщо змінну проксі встановлено, але жоден із варіантів не активний, WebdriverIO виводить попередження перед першим завантаженням.

## Проксі між браузером та інтернетом {#proxy-between-browser-and-internet}

Щоб тунелювати з'єднання між браузером та інтернетом, ви можете налаштувати проксі, що може бути корисним (наприклад) для збору мережевої інформації та інших даних за допомогою таких інструментів, як [BrowserMob Proxy](https://github.com/lightbody/browsermob-proxy).

Параметри `proxy` можна застосувати через стандартні можливості (capabilities) наступним чином:

```js title="wdio.conf.js"
export const config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        // ...
        proxy: {
            proxyType: "manual",
            httpProxy: "corporate.proxy:8080",
            socksUsername: "codeceptjs",
            socksPassword: "secret",
            noProxy: "127.0.0.1,localhost"
        },
        // ...
    }],
    // ...
}
```

Для отримання додаткової інформації дивіться [специфікацію WebDriver](https://w3c.github.io/webdriver/#proxy).