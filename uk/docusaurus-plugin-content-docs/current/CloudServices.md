---
id: cloudservices
title: Використання хмарних сервісів
description: "Запускайте тести WebdriverIO на Sauce Labs, BrowserStack, TestingBot, TestMu AI (раніше LambdaTest), Perfecto та інших хмарних провайдерах."
---

Використання сервісів на вимогу, таких як Sauce Labs, Browserstack, TestingBot, TestMu AI (раніше LambdaTest) або Perfecto, з WebdriverIO є досить простим. Все, що вам потрібно зробити, це встановити `user` і `key` вашого сервісу у ваших налаштуваннях.

За бажанням ви також можете параметризувати свій тест, встановивши специфічні для хмари можливості, такі як `build`. Якщо ви хочете запускати хмарні сервіси лише в Travis, ви можете використати змінну середовища `CI`, щоб перевірити, чи ви перебуваєте в Travis, і відповідно змінити конфігурацію.

```js
// wdio.conf.js
export let config = {...}
if (process.env.CI) {
    config.user = process.env.SAUCE_USERNAME
    config.key = process.env.SAUCE_ACCESS_KEY
}
```

## Sauce Labs {#sauce-labs}

Ви можете налаштувати свої тести для віддаленого запуску в [Sauce Labs](https://saucelabs.com).

Єдина вимога — встановити `user` і `key` у вашій конфігурації (експортованій з `wdio.conf.js` або переданій у `webdriverio.remote(...)`) на ваше ім'я користувача та ключ доступу Sauce Labs.

Ви також можете передати будь-який необов'язковий [параметр конфігурації тесту](https://docs.saucelabs.com/dev/test-configuration-options/) як пару ключ/значення в capabilities для будь-якого браузера.

### Sauce Connect {#sauce-connect}

Якщо ви хочете запускати тести на сервері, який недоступний з Інтернету (наприклад, на `localhost`), вам потрібно використовувати [Sauce Connect](https://docs.saucelabs.com/secure-connections/#sauce-connect-proxy).

Підтримка цього виходить за межі можливостей WebdriverIO, тому вам доведеться запускати його самостійно.

Якщо ви використовуєте WDIO testrunner, завантажте та налаштуйте [`@wdio/sauce-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-sauce-service) у вашому `wdio.conf.js`. Він допомагає запустити Sauce Connect і має додаткові функції, які краще інтегрують ваші тести в сервіс Sauce.

### З Travis CI {#with-travis-ci}

Однак Travis CI [має підтримку](http://docs.travis-ci.com/user/sauce-connect/#Setting-up-Sauce-Connect) запуску Sauce Connect перед кожним тестом, тому дотримання їхніх інструкцій для цього є одним із варіантів.

Якщо ви це зробите, ви повинні встановити параметр конфігурації тесту `tunnel-identifier` у `capabilities` кожного браузера. Travis за замовчуванням встановлює його у значення змінної середовища `TRAVIS_JOB_NUMBER`.

Також, якщо ви хочете, щоб Sauce Labs групував ваші тести за номером збірки, ви можете встановити `build` у значення `TRAVIS_BUILD_NUMBER`.

Нарешті, якщо ви встановите `name`, це змінить назву цього тесту в Sauce Labs для цієї збірки. Якщо ви використовуєте WDIO testrunner разом із [`@wdio/sauce-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-sauce-service), WebdriverIO автоматично встановлює відповідну назву для тесту.

Приклад `capabilities`:

```javascript
browserName: 'chrome',
version: '27.0',
platform: 'XP',
'tunnel-identifier': process.env.TRAVIS_JOB_NUMBER,
name: 'integration',
build: process.env.TRAVIS_BUILD_NUMBER
```

### Тайм-аути {#timeouts}

Оскільки ви запускаєте свої тести віддалено, може знадобитися збільшити деякі тайм-аути.

Ви можете змінити [тайм-аут простою](https://docs.saucelabs.com/dev/test-configuration-options/#idletimeout), передавши `idle-timeout` як параметр конфігурації тесту. Він визначає, скільки часу Sauce чекатиме між командами перед закриттям з'єднання.

## BrowserStack {#browserstack}

WebdriverIO також має вбудовану інтеграцію з [Browserstack](https://www.browserstack.com).

Єдина вимога — встановити `user` і `key` у вашій конфігурації (експортованій з `wdio.conf.js` або переданій у `webdriverio.remote(...)`) на ваше ім'я користувача та ключ доступу Browserstack Automate.

Ви також можете передати будь-які необов'язкові [підтримувані capabilities](https://www.browserstack.com/automate/capabilities) як пару ключ/значення в capabilities для будь-якого браузера. Якщо ви встановите `browserstack.debug` у `true`, буде записано відео сесії, що може бути корисним.

### Локальне тестування {#local-testing}

Якщо ви хочете запускати тести на сервері, який недоступний з Інтернету (наприклад, на `localhost`), вам потрібно використовувати [Local Testing](https://www.browserstack.com/local-testing#command-line).

Підтримка цього виходить за межі можливостей WebdriverIO, тому ви повинні запускати його самостійно.

Якщо ви використовуєте локальне тестування, вам слід встановити `browserstack.local` у `true` у ваших capabilities.

Якщо ви використовуєте WDIO testrunner, завантажте та налаштуйте [`@wdio/browserstack-service`](https://github.com/browserstack/wdio-browserstack-service) у вашому `wdio.conf.js`. Він допомагає запустити BrowserStack і має додаткові функції, які краще інтегрують ваші тести в сервіс BrowserStack.

### З Travis CI {#with-travis-ci-1}

Якщо ви хочете додати локальне тестування в Travis, вам доведеться запускати його самостійно.

Наведений нижче скрипт завантажить і запустить його у фоновому режимі. Вам слід виконати його в Travis перед запуском тестів.

```sh
wget https://www.browserstack.com/browserstack-local/BrowserStackLocal-linux-x64.zip
unzip BrowserStackLocal-linux-x64.zip
./BrowserStackLocal -v -onlyAutomate -forcelocal $BROWSERSTACK_ACCESS_KEY &
sleep 3
```

Також ви можете встановити `build` у значення номера збірки Travis.

Приклад `capabilities`:

```javascript
browserName: 'chrome',
project: 'myApp',
version: '44.0',
build: `myApp #${process.env.TRAVIS_BUILD_NUMBER}.${process.env.TRAVIS_JOB_NUMBER}`,
'browserstack.local': 'true',
'browserstack.debug': 'true'
```

## TestingBot {#testingbot}

Єдина вимога — встановити `user` і `key` у вашій конфігурації (експортованій з `wdio.conf.js` або переданій у `webdriverio.remote(...)`) на ваше ім'я користувача та секретний ключ [TestingBot](https://testingbot.com).

Ви також можете передати будь-які необов'язкові [підтримувані capabilities](https://testingbot.com/support/other/test-options) як пару ключ/значення в capabilities для будь-якого браузера.

### Локальне тестування {#local-testing-1}

Якщо ви хочете запускати тести на сервері, який недоступний з Інтернету (наприклад, на `localhost`), вам потрібно використовувати [Local Testing](https://testingbot.com/support/other/tunnel). TestingBot надає тунель на основі Java, який дозволяє тестувати вебсайти, недоступні з Інтернету.

Їхня сторінка підтримки тунелю містить інформацію, необхідну для його налаштування та запуску.

Якщо ви використовуєте WDIO testrunner, завантажте та налаштуйте [`@wdio/testingbot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-testingbot-service) у вашому `wdio.conf.js`. Він допомагає запустити TestingBot і має додаткові функції, які краще інтегрують ваші тести в сервіс TestingBot.

## TestMu AI (раніше LambdaTest) {#testmu-ai-formerly-lambdatest}

Інтеграція з [TestMu AI](https://www.testmuai.com/) також вбудована.

Єдина вимога — встановити `user` і `key` у вашій конфігурації (експортованій з `wdio.conf.js` або переданій у `webdriverio.remote(...)`) на ім'я користувача та ключ доступу вашого облікового запису TestMu AI.

Ви також можете передати будь-які необов'язкові [підтримувані capabilities](https://www.testmuai.com/capabilities-generator/) як пару ключ/значення в capabilities для будь-якого браузера. Якщо ви встановите `visual` у `true`, буде записано відео сесії, що може бути корисним.

### Тунель для локального тестування {#tunnel-for-local-testing}

Якщо ви хочете запускати тести на сервері, який недоступний з Інтернету (наприклад, на `localhost`), вам потрібно використовувати [Local Testing](https://www.testmuai.com/support/docs/testing-locally-hosted-pages/).

Підтримка цього виходить за межі можливостей WebdriverIO, тому ви повинні запускати його самостійно.

Якщо ви використовуєте локальне тестування, вам слід встановити `tunnel` у `true` у ваших capabilities.

Якщо ви використовуєте WDIO testrunner, завантажте та налаштуйте [`wdio-lambdatest-service`](https://github.com/LambdaTest/wdio-lambdatest-service) у вашому `wdio.conf.js`. Він допомагає запустити TestMu AI і має додаткові функції, які краще інтегрують ваші тести в сервіс TestMu AI.

### З Travis CI {#with-travis-ci-2}

Якщо ви хочете додати локальне тестування в Travis, вам доведеться запускати його самостійно.

Наведений нижче скрипт завантажить і запустить його у фоновому режимі. Вам слід виконати його в Travis перед запуском тестів.

```sh
wget http://downloads.lambdatest.com/tunnel/linux/64bit/LT_Linux.zip
unzip LT_Linux.zip
./LT -user $LT_USERNAME -key $LT_ACCESS_KEY -cui &
sleep 3
```

Також ви можете встановити `build` у значення номера збірки Travis.

Приклад `capabilities`:

```javascript
platform: 'Windows 10',
browserName: 'chrome',
version: '79.0',
build: `myApp #${process.env.TRAVIS_BUILD_NUMBER}.${process.env.TRAVIS_JOB_NUMBER}`,
'tunnel': 'true',
'visual': 'true'
```

## Perfecto {#perfecto}

При використанні wdio з [`Perfecto`](https://www.perfecto.io) вам потрібно створити токен безпеки для кожного користувача та додати його до структури capabilities (на додаток до інших capabilities) таким чином:

```js
export const config = {
  capabilities: [{
    // ...
    securityToken: "your security token"
  }],
```

Крім того, вам потрібно додати хмарну конфігурацію таким чином:

```js
  hostname: "your_cloud_name.perfectomobile.com",
  path: "/nexperience/perfectomobile/wd/hub",
  port: 443,
  protocol: "https",
```

## RobotActions {#robotactions}

[RobotActions](https://robotactions.com) надає реальні пристрої Android та iOS разом із браузерними вузлами за єдиною кінцевою точкою. Автентифікація здійснюється за допомогою API-токена, а не пари `user` і `key`. Надсилайте токен як bearer-заголовок:

```js
export const config = {
  protocol: 'https',
  hostname: 'grid.robotactions.com',
  port: 443,
  path: '/',
  headers: {
    Authorization: `Bearer ${process.env.RA_API_TOKEN}`
  },
  capabilities: [{
    browserName: 'chrome'
  }]
}
```

Як альтернативу, передайте токен як префікс шляху, який grid видаляє перед пересиланням запиту:

```js
export const config = {
  protocol: 'https',
  hostname: 'grid.robotactions.com',
  port: 443,
  path: `/t/${process.env.RA_API_TOKEN}/`,
  capabilities: [{
    browserName: 'chrome'
  }]
}
```

Grid також приймає облікові дані, вбудовані в URL (`https://user:token@host`), для інших клієнтів WebDriver, але цю форму не можна використовувати з WebdriverIO: він працює на основі fetch, а Node.js відхиляє облікові дані, вбудовані в URL.

Щоб запускати тести на реальному пристрої, передайте браузер як Appium capability разом з будь-яким із наведених вище способів підключення:

```js
export const config = {
  protocol: 'https',
  hostname: 'grid.robotactions.com',
  port: 443,
  path: '/',
  headers: {
    Authorization: `Bearer ${process.env.RA_API_TOKEN}`
  },
  capabilities: [{
    platformName: 'Android',
    'appium:browserName': 'chrome',
    'appium:automationName': 'UiAutomator2'
  }]
}
```