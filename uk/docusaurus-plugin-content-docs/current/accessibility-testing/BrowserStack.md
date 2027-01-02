---
id: browserstack
title: Тестування доступності BrowserStack
description: "Додайте автоматизовані перевірки доступності до тестів WebdriverIO, що виконуються в BrowserStack Automate, і переглядайте виявлені проблеми у звітах BrowserStack."
---

# Тестування доступності BrowserStack

Ви можете легко інтегрувати тести доступності у свої набори тестів WebdriverIO за допомогою [функції автоматизованих тестів BrowserStack Accessibility Testing](https://www.browserstack.com/docs/accessibility/automated-tests?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation).

## Переваги автоматизованих тестів у BrowserStack Accessibility Testing {#advantages-of-automated-tests-in-browserstack-accessibility-testing}

Щоб використовувати автоматизовані тести в BrowserStack Accessibility Testing, ваші тести мають виконуватися в BrowserStack Automate.

Нижче наведено переваги автоматизованих тестів:

* Безперешкодно інтегруються у ваш наявний набір автоматизованих тестів.
* Не потребують жодних змін у коді тест-кейсів.
* Не вимагають жодного додаткового обслуговування для тестування доступності.
* Дозволяють відстежувати історичні тенденції та отримувати аналітику щодо тест-кейсів.

## Початок роботи з BrowserStack Accessibility Testing {#get-started-with-browserstack-accessibility-testing}

Виконайте ці кроки, щоб інтегрувати ваші набори тестів WebdriverIO з тестуванням доступності BrowserStack:

1. Встановіть npm-пакет `@wdio/browserstack-service`.

```bash npm2yarn
npm install --save-dev @wdio/browserstack-service
```

2. Оновіть файл конфігурації `wdio.conf.js`.

```javascript
exports.config = {
    //...
    user: '<browserstack_username>' || process.env.BROWSERSTACK_USERNAME,
    key: '<browserstack_access_key>' || process.env.BROWSERSTACK_ACCESS_KEY,
    commonCapabilities: {
      'bstack:options': {
        projectName: "Your static project name goes here",
        buildName: "Your static build/job name goes here"
      }
    },
    services: [
      ['browserstack', {
        accessibility: true,
        // Необов'язкові параметри конфігурації
        accessibilityOptions: {
          'wcagVersion': 'wcag21a',
          'includeIssueType': {
            'bestPractice': false,
            'needsReview': true
          },
          'includeTagsInTestingScope': ['Specify tags of test cases to be included'],
          'excludeTagsInTestingScope': ['Specify tags of test cases to be excluded']
        },
      }]
    ],
    //...
  };
```

Детальні інструкції можна переглянути [тут](https://www.browserstack.com/docs/accessibility/automated-tests/get-started/webdriverio?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation).