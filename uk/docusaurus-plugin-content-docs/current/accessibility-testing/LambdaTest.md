---
id: testmuai
title: Тестування доступності TestMu AI (раніше LambdaTest)
description: "Увімкніть тестування доступності TestMu AI (раніше LambdaTest) у вашому наборі тестів WebdriverIO, налаштуйте параметри сканування та переглядайте звіти про доступність."
---

# Тестування доступності TestMu AI

Ви можете легко інтегрувати тести доступності у ваші набори тестів WebdriverIO за допомогою [Тестування доступності TestMu AI](https://www.testmuai.com/support/docs/accessibility-automation-settings/).

## Переваги тестування доступності TestMu AI {#advantages-of-testmu-ai-accessibility-testing}

Тестування доступності TestMu AI допомагає виявляти та виправляти проблеми з доступністю у ваших вебзастосунках. Ось ключові переваги:

* Безшовна інтеграція з вашою наявною автоматизацією тестів WebdriverIO.
* Автоматизоване сканування доступності під час виконання тестів.
* Комплексні звіти про відповідність WCAG.
* Детальне відстеження проблем із рекомендаціями щодо їх усунення.
* Підтримка кількох стандартів WCAG (WCAG 2.0, WCAG 2.1, WCAG 2.2).
* Аналітика доступності в реальному часі на панелі керування TestMu AI.

## Початок роботи з тестуванням доступності TestMu AI {#get-started-with-testmu-ai-accessibility-testing}

Виконайте ці кроки, щоб інтегрувати ваші набори тестів WebdriverIO з тестуванням доступності TestMu AI:

1. Встановіть пакет сервісу TestMu AI для WebdriverIO.

```bash npm2yarn
npm install --save-dev @lambdatest/wdio-lambdatest-service
```

2. Оновіть ваш конфігураційний файл `wdio.conf.js`.

```javascript
exports.config = {
    //...
    user: process.env.LT_USERNAME || '<lambdatest_username>',
    key: process.env.LT_ACCESS_KEY || '<lambdatest_access_key>',

    capabilities: [{
        browserName: 'chrome',
        'LT:Options': {
            platform: 'Windows 10',
            version: 'latest',
            accessibility: true, // Увімкнути тестування доступності
            accessibilityOptions: {
                wcagVersion: 'wcag21a', // Версія WCAG (wcag20, wcag21a, wcag21aa, wcag22aa)
                bestPractice: false,
                needsReview: true
            }
        }
    }],

    services: [
        ['lambdatest', {
            tunnel: false
        }]
    ],
    //...
};
```

3. Запускайте тести як зазвичай. TestMu AI автоматично скануватиме проблеми з доступністю під час виконання тестів.

```bash
npx wdio run wdio.conf.js
```

## Параметри конфігурації {#configuration-options}

Об'єкт `accessibilityOptions` підтримує такі параметри:

* **wcagVersion**: Вкажіть версію стандарту WCAG, на відповідність якій виконується тестування
  - `wcag20` - WCAG 2.0 Рівень A
  - `wcag21a` - WCAG 2.1 Рівень A
  - `wcag21aa` - WCAG 2.1 Рівень AA (за замовчуванням)
  - `wcag22aa` - WCAG 2.2 Рівень AA

* **bestPractice**: Включати рекомендації щодо найкращих практик (за замовчуванням: `false`)

* **needsReview**: Включати проблеми, що потребують ручної перевірки (за замовчуванням: `true`)

## Перегляд звітів про доступність {#viewing-accessibility-reports}

Після завершення тестів ви можете переглянути детальні звіти про доступність на [панелі керування TestMu AI](https://automation.lambdatest.com/):

1. Перейдіть до виконання вашого тесту
2. Натисніть на вкладку "Accessibility"
3. Перегляньте виявлені проблеми з рівнями серйозності
4. Отримайте рекомендації щодо усунення кожної проблеми

Для отримання детальнішої інформації відвідайте [документацію з автоматизації тестування доступності TestMu AI](https://www.testmuai.com/support/docs/accessibility-automation-settings/).