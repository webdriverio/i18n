---
id: bamboo
title: Bamboo
description: "Запускайте тести WebdriverIO в Atlassian Bamboo та публікуйте результати JUnit, щоб відстежувати успішні, невдалі та виправлені тести для кожної збірки."
---

WebdriverIO пропонує тісну інтеграцію з CI-системами, такими як [Bamboo](https://www.atlassian.com/software/bamboo). За допомогою репортера [JUnit](https://webdriver.io/docs/junit-reporter.html) або [Allure](https://webdriver.io/docs/allure-reporter.html) ви можете легко налагоджувати свої тести, а також відстежувати результати тестування. Інтеграція досить проста.

1. Встановіть репортер тестів JUnit: `$ npm install @wdio/junit-reporter --save-dev`)
1. Оновіть свою конфігурацію, щоб зберігати результати JUnit там, де Bamboo зможе їх знайти (і вкажіть репортер `junit`):

```js
// wdio.conf.js
module.exports = {
    // ...
    reporters: [
        'dot',
        ['junit', {
            outputDir: './testresults/'
        }]
    ],
    // ...
}
```
Примітка: *Доброю практикою завжди є зберігати результати тестів в окремій папці, а не в кореневій.*

```js
// wdio.conf.js - For tests running in parallel
module.exports = {
    // ...
    reporters: [
        'dot',
        ['junit', {
            outputDir: './testresults/',
            outputFileFormat: function (options) {
                return `results-${options.cid}.xml`;
            }
        }]
    ],
    // ...
}
```

Звіти будуть схожими для всіх фреймворків, тож ви можете використовувати будь-який: Mocha, Jasmine або Cucumber.

На цьому етапі ми припускаємо, що ваші тести вже написані, результати генеруються в папці ```./testresults/```, а ваш Bamboo запущений і працює.

## Інтеграція тестів у Bamboo {#integrate-your-tests-in-bamboo}

1. Відкрийте свій проєкт у Bamboo
    > Створіть новий план, під'єднайте свій репозиторій (переконайтеся, що він завжди вказує на найновішу версію вашого репозиторію) і створіть свої етапи (stages)

    ![Plan Details](/img/bamboo/plancreation.png "Plan Details")

    Я використаю етап і завдання (job) за замовчуванням. У вашому випадку ви можете створити власні етапи та завдання

    ![Default Stage](/img/bamboo/defaultstage.png "Default Stage")
2. Відкрийте своє тестове завдання (job) і створіть задачі (tasks) для запуску тестів у Bamboo
    >**Задача 1:** Source Code Checkout

    >**Задача 2:** Запустіть свої тести ```npm i && npm run test```. Для виконання наведених вище команд можна використати задачу *Script* і *Shell Interpreter* (це згенерує результати тестів і збереже їх у папці ```./testresults/```)

    ![Test Run](/img/bamboo/testrun.png "Test Run")

    >**Задача: 3** Додайте задачу *jUnit Parser* для аналізу збережених результатів тестів. Вкажіть тут директорію з результатами тестів (можна також використовувати шаблони у стилі Ant)

    ![jUnit Parser](/img/bamboo/junitparser.png "jUnit Parser")

    Примітка: *Переконайтеся, що задача парсингу результатів розміщена в розділі *Final*, щоб вона завжди виконувалася, навіть якщо ваша тестова задача завершилася невдало*

    >**Задача: 4** (необов'язково) Щоб переконатися, що ваші результати тестів не змішуються зі старими файлами, ви можете створити задачу для видалення папки ```./testresults/``` після успішного парсингу в Bamboo. Можна додати shell-скрипт на кшталт ```rm -f ./testresults/*.xml```, щоб видалити результати, або ```rm -r testresults```, щоб видалити всю папку

Щойно ця *ракетобудівна наука* позаду, увімкніть план і запустіть його. Кінцевий результат буде приблизно таким:

## Успішний тест {#successful-test}

![Successful Test](/img/bamboo/successfulltest.png "Successful Test")

## Невдалий тест {#failed-test}

![Failed Test](/img/bamboo/failedtest.png "Failed Test")

## Невдалий і виправлений {#failed-and-fixed}

![Failed and Fixed](/img/bamboo/failedandfixed.png "Failed and Fixed")

Ура!! Ось і все. Ви успішно інтегрували свої тести WebdriverIO у Bamboo.