---
id: security
title: Безпека
description: "Захистіть конфіденційні тестові дані, дотримуючись найкращих практик безпеки та маскуючи паролі й ключі в логах і звітах."
---

WebdriverIO враховує аспект безпеки під час надання рішень. Нижче наведено кілька способів краще захистити ваші тести.

## Найкращі практики {#best-practice}

- Ніколи не прописуйте безпосередньо в коді конфіденційні дані, які можуть зашкодити вашій організації, якщо будуть розкриті у відкритому вигляді.
- Використовуйте механізм (наприклад, сховище секретів) для безпечного зберігання ключів і паролів та отримуйте їх під час запуску ваших end-to-end тестів.
- Переконайтеся, що жодні конфіденційні дані не розкриваються в логах і хмарним провайдером, наприклад, токени автентифікації в мережевих логах.

:::info

Навіть щодо тестових даних важливо запитати себе, чи зможе зловмисник, отримавши їх, витягти інформацію або використати ці ресурси зі зловмисною метою.

:::

## Маскування конфіденційних даних {#masking-sensitive-data}

Якщо ви використовуєте конфіденційні дані під час тестування, важливо переконатися, що вони не видимі для всіх, наприклад, у логах. Крім того, під час використання хмарного провайдера часто задіяні приватні ключі. Ця інформація має бути замаскована в логах, репортерах та інших точках взаємодії. Нижче наведено кілька рішень для маскування, які дозволяють запускати тести без розкриття цих значень.

### WebDriverIO {#webdriverio}

#### Маскування текстового значення команд {#mask-commands-text-value}

Команди `addValue` і `setValue` підтримують булеве значення mask для маскування в логах, а також у репортерах. Крім того, інші інструменти, як-от інструменти продуктивності та сторонні інструменти, також отримуватимуть замасковану версію, що підвищує безпеку.

Наприклад, якщо ви використовуєте реального користувача з продакшену і вам потрібно ввести пароль, який ви хочете замаскувати, тепер це можливо зробити так:

```ts
  async enterPassword(userPassword) {
    const passwordInputElement = $('Password');

    // Get focus
    await passwordInputElement.click();

    await passwordInputElement.setValue(userPassword, { mask: true });
  }
```

Наведений вище код приховає текстове значення в логах WDIO таким чином:

Приклад логів:
```text
INFO webdriver: DATA { text: "**MASKED**" }
```

Репортери, як-от Allure, і сторонні інструменти, як-от Percy від BrowserStack, також оброблятимуть замасковану версію.
У поєднанні з відповідною версією Appium логи Appium також не міститимуть ваших конфіденційних даних.

:::info

Обмеження:
  - В Appium додаткові плагіни можуть спричинити витік даних, навіть якщо ми запитуємо маскування інформації.
  - Хмарні провайдери можуть використовувати проксі для HTTP-логування, що обходить встановлений механізм маскування.
  - Команда `getValue` не підтримується. Більше того, якщо її використати на тому самому елементі, вона може розкрити значення, яке мало бути замасковане під час використання `addValue` або `setValue`.

Мінімальна необхідна версія:
 - WDIO v9.15.0
 - Appium v3.0.0

:::

#### Маскування в логах WDIO {#mask-in-wdio-logs}

Використовуючи конфігурацію `maskingPatterns`, ми можемо маскувати конфіденційну інформацію в логах WDIO. Однак логи Appium не охоплюються.

Наприклад, якщо ви використовуєте хмарного провайдера та рівень логування info, то майже напевно ви допустите «витік» ключа користувача, як показано нижче:

```text
INFO @wdio/local-runner: Start worker 0-0 with arg: ./wdio.conf.ts --user=cloud_user --key=myCloudSecretExposedKey --spec myTest.test.ts
```

Щоб запобігти цьому, ми можемо передати регулярний вираз `'--key=([^ ]*)'`, і тепер у логах ви побачите

```text
INFO @wdio/local-runner: Start worker 0-0 with arg: ./wdio.conf.ts --user=cloud_user --key=**MASKED** --spec myTest.test.ts
```

Цього можна досягти, передавши регулярний вираз у поле `maskingPatterns` конфігурації.
  - Для кількох регулярних виразів використовуйте один рядок, але зі значеннями, розділеними комами.
  - Щоб дізнатися більше про шаблони маскування, перегляньте [розділ Masking Patterns у README WDIO Logger](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns).

```ts
export const config: WebdriverIO.Config = {
    specs: [...],
    capabilities: [{...}],
    services: ['lighthouse'],

    /**
     * test configurations
     */
    logLevel: 'info',
    maskingPatterns: '/--key=([^ ]*)/',
    framework: 'mocha',
    outputDir: __dirname,

    reporters: ['spec'],

    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

:::info
Мінімальна необхідна версія:
 - WDIO v9.15.0
:::

:::warning
Для секретів, переданих через командний рядок, маскування може не спрацювати, оскільки файл wdio.conf.ts аналізується пізніше в циклі виконання. Для таких випадків настійно рекомендується використовувати змінні середовища — це набагато безпечніше.
:::

#### Вимкнення логерів WDIO {#disable-wdio-loggers}

Інший спосіб заблокувати логування конфіденційних даних — знизити рівень логування, зробити його тихим або вимкнути логер.
Це можна зробити так:

```ts
import logger from '@wdio/logger';

/**
  * Встановлює рівень логера WDIO на 'silent' перед *виконанням promise, що допомагає приховати конфіденційну інформацію в логах.
 */
export const withSilentLogger = async <T>(promise: () => Promise<T>): Promise<T> => {
  const webdriverLogLevel = driver.options.logLevel ?? 'error';

  try {
    logger.setLevel('webdriver', 'silent');
    return await promise();
  } finally {
    logger.setLevel('webdriver', webdriverLogLevel);
  }
};
```

### Сторонні рішення {#thirds-party-solutions}

#### Appium {#appium}
Appium пропонує власне рішення для маскування; див. [Log filter](https://appium.io/docs/en/latest/guides/log-filters/)
 - Використовувати їхнє рішення може бути непросто. Один зі способів, якщо це можливо, — передати у вашому рядку токен, наприклад `@mask@`, і використовувати його як регулярний вираз
 - У деяких версіях Appium значення також логуються з кожним символом, розділеним комою, тому потрібно бути обережними.
 - На жаль, BrowserStack не підтримує це рішення, але воно все одно корисне локально

Використовуючи згаданий раніше приклад із `@mask@`, ми можемо застосувати такий JSON-файл з назвою `appiumMaskLogFilters.json`
```json
[
  {
    "pattern": "@mask@(.*)",
    "flags": "s",
    "replacer": "**MASKED**"
  },
  {
    "pattern": "\\[(\\\"@\\\",\\\"m\\\",\\\"a\\\",\\\"s\\\",\\\"k\\\",\\\"@\\\",\\S+)\\]",
    "flags": "s",
    "replacer": "[*,*,M,A,S,K,E,D,*,*]"
  }
]
```

Потім передайте назву JSON-файлу в поле `logFilters` конфігурації сервісу appium:
```ts
import { AppiumServerArguments, AppiumServiceConfig } from '@wdio/appium-service';
import { ServiceEntry } from '@wdio/types/build/Services';

const appium = [
  'appium',
  {
    args: {
      log: './logs/appium.log',
      logFilters: './appiumMaskLogFilters.json',
    } satisfies AppiumServerArguments,
  } satisfies AppiumServiceConfig,
] satisfies ServiceEntry;
```

#### BrowserStack {#browserstack}

BrowserStack також пропонує певний рівень маскування для приховування деяких даних; див. [hide sensitive data](https://www.browserstack.com/docs/automate/selenium/hide-sensitive-data)
 - На жаль, це рішення працює за принципом «все або нічого», тому всі текстові значення вказаних команд будуть замасковані.