---
id: proxy
title: Настройка прокси
description: "Направляйте запросы через прокси — либо между вашими тестами и драйвером, либо между браузером и интернетом."
---

Вы можете направить через прокси два разных типа запросов:

- соединение между вашим тестовым скриптом и драйвером браузера (или эндпоинтом WebDriver)
- соединение между браузером и интернетом

## Прокси между драйвером и тестом {#proxy-between-driver-and-test}

Если в вашей компании используется корпоративный прокси (например, `http://my.corp.proxy.com:9090`) для всех исходящих запросов, у вас есть два варианта настроить WebdriverIO для работы через прокси:

### Вариант 1: Использование переменных окружения (рекомендуется) {#option-1-using-environment-variables-recommended}

Начиная с WebdriverIO v9.12.0, вы можете просто задать стандартные переменные окружения для прокси:

```bash
export HTTP_PROXY=http://my.corp.proxy.com:9090
export HTTPS_PROXY=http://my.corp.proxy.com:9090
# Optional: bypass proxy for certain hosts
export NO_PROXY=localhost,127.0.0.1,.internal.domain
```

Затем запускайте тесты как обычно. WebdriverIO автоматически использует эти переменные окружения для настройки прокси.

### Вариант 2: Использование setGlobalDispatcher из undici {#option-2-using-undicis-setglobaldispatcher}

Для более сложных конфигураций прокси или если вам нужно программное управление, вы можете использовать метод `setGlobalDispatcher` из undici:

#### Установите undici {#install-undici}

```bash npm2yarn
npm install undici@8 --save-dev
```

Начиная с v10, WebdriverIO использует `undici` 8. Он не видит диспетчер, установленный через `undici` 6 или `undici` 7 версии ниже 7.27: в этом случае его запросы обходят прокси без какой-либо ошибки.

#### Добавьте setGlobalDispatcher из undici в файл конфигурации {#add-undici-setglobaldispatcher-to-your-config-file}

Добавьте следующую инструкцию импорта в начало вашего файла конфигурации.

```js title="wdio.conf.js"
import { setGlobalDispatcher, ProxyAgent } from 'undici';

const dispatcher = new ProxyAgent({ uri: new URL(process.env.https_proxy || 'http://my.corp.proxy.com:9090').toString() });
setGlobalDispatcher(dispatcher);

export const config = {
    // ...
}
```

Дополнительную информацию о настройке прокси можно найти [здесь](https://github.com/nodejs/undici/blob/main/docs/docs/api/ProxyAgent.md).

### Какой способ выбрать? {#which-method-should-i-use}

- **Используйте переменные окружения**, если вам нужен простой стандартный подход, который работает с разными инструментами и не требует изменений в коде.
- **Используйте setGlobalDispatcher**, если вам нужны расширенные возможности прокси, например пользовательская аутентификация, разные конфигурации прокси для разных окружений, или если вы хотите программно управлять поведением прокси.

Оба способа полностью поддерживаются: WebdriverIO сначала проверяет наличие глобального диспетчера и только затем обращается к переменным окружения.

### Sauce Connect Proxy {#sauce-connect-proxy}

Если вы используете [Sauce Connect Proxy](https://docs.saucelabs.com/secure-connections/sauce-connect-5), запустите его так:

```sh
sc -u $SAUCE_USERNAME -k $SAUCE_ACCESS_KEY --no-autodetect -p http://my.corp.proxy.com:9090
```

## Прокси для загрузки браузеров и драйверов {#proxy-for-browser-and-driver-downloads}

WebdriverIO загружает нужные браузер и драйвер, если они ещё не установлены.

- **Geckodriver и Edgedriver** при загрузке используют `HTTPS_PROXY`, `HTTP_PROXY` и `NO_PROXY`. Диспетчер, установленный через `setGlobalDispatcher`, имеет приоритет над этими переменными.
- **Chrome, Chromium, Firefox и Chromedriver** при загрузке используют `HTTPS_PROXY`, `HTTP_PROXY` и `NO_PROXY` только при выполнении одного из условий:
  - в вашем проекте установлен пакет `proxy-agent`:

    ```bash
    npm install --save-dev proxy-agent
    ```

  - Node.js запущен со встроенной поддержкой прокси:

    ```bash
    NODE_USE_ENV_PROXY=1 npx wdio run ./wdio.conf.ts
    ```

  WebdriverIO не устанавливает `proxy-agent` автоматически, поскольку в его дереве зависимостей есть уязвимости, для которых нет исправлений. Если переменная прокси задана, но ни один из вариантов не активен, WebdriverIO выводит предупреждение перед первой загрузкой.

## Прокси между браузером и интернетом {#proxy-between-browser-and-internet}

Чтобы направить соединение между браузером и интернетом через туннель, вы можете настроить прокси. Это может быть полезно, например, для перехвата сетевой информации и других данных с помощью таких инструментов, как [BrowserMob Proxy](https://github.com/lightbody/browsermob-proxy).

Параметры `proxy` можно задать через стандартные capabilities следующим образом:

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

Дополнительную информацию см. в [спецификации WebDriver](https://w3c.github.io/webdriver/#proxy).