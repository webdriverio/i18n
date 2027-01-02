---
id: boilerplates
title: Шаблонні проєкти
description: "Перегляньте шаблонні проєкти спільноти для WebdriverIO з налаштуваннями для Mocha, Jasmine, Cucumber, Electron та мобільних платформ, щоб швидко створити власний набір тестів."
---

З часом наша спільнота розробила кілька проєктів, які ви можете використати як натхнення для налаштування власного набору тестів.

# Шаблонні проєкти v9

## [webdriverio/cucumber-boilerplate](https://github.com/webdriverio/cucumber-boilerplate) {#webdriveriocucumber-boilerplate}

Наш власний шаблон для наборів тестів Cucumber. Ми створили для вас понад 150 попередньо визначених step definitions, тож ви можете одразу почати писати feature-файли у своєму проєкті.

- Фреймворк:
    - Cucumber
    - WebdriverIO
- Можливості:
    - Понад 150 попередньо визначених кроків, які охоплюють майже все, що вам потрібно
    - Інтеграція з функціональністю multi-remote у WebdriverIO
    - Власний демонстраційний застосунок

## [webdriverio/jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate) {#webdriveriojasmine-boilerplate}
Шаблонний проєкт для запуску тестів WebdriverIO з Jasmine з використанням можливостей Babel та патерну page objects.

- Фреймворки
    - WebdriverIO
    - Jasmine
- Можливості
    - Патерн Page Object
    - Інтеграція з Sauce Labs

## [webdriverio/electron-boilerplate](https://github.com/webdriverio/electron-boilerplate) {#webdriverioelectron-boilerplate}
Шаблонний проєкт для запуску тестів WebdriverIO на мінімальному застосунку Electron.

- Фреймворки
    - WebdriverIO
    - Mocha
- Можливості
    - Мокування Electron API

## [syamphaneendra/webdriverio9-boilerplate](https://github.com/syamphaneendra/webdriverio9-boilerplate) {#syamphaneendrawebdriverio9-boilerplate}

Цей шаблонний проєкт містить мобільні тести WebdriverIO 9 з Cucumber, TypeScript та Appium для платформ Android та iOS із дотриманням патерну Page Object Model. Включає розширене логування, звітність, мобільні жести, навігацію із застосунку у веб та інтеграцію з CI/CD.

- Фреймворки:
    - WebdriverIO v9
    - Cucumber v9
    - Appium v2.5
    - TypeScript v5

- Можливості:
    - Підтримка кількох платформ
      - Android (UiAutomator2)
      - iOS (XCUITest)
    - Мобільні жести
      - Прокручування
      - Свайп
      - Довге натискання
      - Приховування клавіатури
    - Навігація із застосунку у веб
      - Перемикання контексту
      - Підтримка WebView
      - Автоматизація браузера (Chrome/Safari)
    - Чистий стан застосунку
      - Автоматичне скидання застосунку між сценаріями
      - Налаштовувана поведінка скидання (noReset, fullReset)
    - Конфігурація пристроїв
      - Централізоване керування пристроями
      - Легке перемикання платформ
    - Приклад структури каталогів для JavaScript / TypeScript. Нижче наведено для версії JS, версія TS має таку саму структуру.

## [amiya-pattnaik/wdio-testgen-from-gherkin-js](https://github.com/amiya-pattnaik/wdio-testgen-from-gherkin-js) {#amiya-pattnaikwdio-testgen-from-gherkin-js}
## [amiya-pattnaik/wdio-testgen-from-gherkin-ts](https://github.com/amiya-pattnaik/wdio-testgen-from-gherkin-ts) {#amiya-pattnaikwdio-testgen-from-gherkin-ts}
Автоматично генеруйте класи Page Object для WebdriverIO та специфікації тестів Mocha з файлів Gherkin .feature — це зменшує ручну роботу, покращує узгодженість і пришвидшує автоматизацію QA. Цей проєкт не лише створює код, сумісний з webdriver.io, але й розширює всі функціональні можливості webdriver.io. Ми створили два варіанти: один для користувачів JavaScript, інший — для користувачів TypeScript. Проте обидва проєкти працюють однаково.

***Як це працює?***
- Процес складається з двох етапів автоматизації:
- Крок 1: Gherkin у stepMap (генерація файлів stepMap.json)
  - Генерація файлів stepMap.json:
    - Аналізує файли .feature, написані синтаксисом Gherkin.
    - Витягує сценарії та кроки.
    - Створює структурований файл .stepMap.json, що містить:
      - action — дію, яку потрібно виконати (наприклад, click, setText, assertVisible)
      - selectorName для логічного зіставлення
      - selector для DOM-елемента
      - note для значень або перевірок
- Крок 2: stepMap у код (генерація коду WebdriverIO).
  Використовує stepMap.json для генерації:
  - Базового класу page.js зі спільними методами та налаштуванням browser.url().
  - Сумісних з WebdriverIO класів Page Object Model (POM) для кожної feature у test/pageobjects/.
  - Специфікацій тестів на основі Mocha.
- Приклад структури каталогів для JavaScript / TypeScript. Нижче наведено для версії JS, версія TS має таку саму структуру.
```
project-root/
├── features/                   # Файли Gherkin .feature (введення користувача / вихідний файл)
├── stepMaps/                   # Автоматично згенеровані файли .stepMap.json
├── test/
│   ├── pageobjects/            # Автоматично згенеровані класи Page Object Model для тестів WebdriverIO
│   └── specs/                  # Автоматично згенеровані специфікації тестів Mocha
├── src/
│   ├── cli.js                  # Основна логіка CLI
│   ├── generateStepsMap.js     # Генератор feature-у-stepMap
│   ├── generateTestsFromMap.js # Генератор stepMap-у-page/spec
│   ├── utils.js                # Допоміжні методи
│   └── config.js               # Шляхи, резервні селектори, псевдоніми
│   └── __tests__/              # Модульні тести (Vitest)
├── testgen.js                  # Точка входу CLI
│── wdio.config.js              # Конфігурація WebdriverIO
├── package.json                # Скрипти та залежності
├── selector-aliases.json       # Необов'язкові користувацькі селектори, що перевизначають основний селектор
```
---
# Шаблонні проєкти v8

## [amiya-pattnaik/webdriverIO-with-cucumberBDD](https://github.com/amiya-pattnaik/webdriverIO-with-cucumberBDD) {#amiya-pattnaikwebdriverio-with-cucumberbdd}

- Фреймворк: WDIO-V8 з Cucumber (V8x).
- Можливості:
    - Page Objects Model з підходом на основі класів у стилі ES6 /ES7 та підтримкою TypeScript
    - Приклади використання кількох селекторів для пошуку елемента одночасно більш ніж одним селектором
    - Приклади виконання в кількох браузерах та в headless-браузері з використанням Chrome та Firefox
    - Інтеграція хмарного тестування з BrowserStack, Sauce Labs, TestMu AI (раніше LambdaTest)
    - Приклади читання/запису даних з MS-Excel для зручного керування тестовими даними із зовнішніх джерел
    - Підтримка баз даних для будь-якої RDBMS (Oracle, MySql, TeraData, Vertica тощо), виконання будь-яких запитів / отримання результатів тощо з прикладами для E2E-тестування
    - Кілька видів звітів (Spec, Xunit/Junit, Allure, JSON) та розміщення звітів Allure і Xunit/Junit на веб-сервері.
    - Приклади з демонстраційними застосунками https://search.yahoo.com/  та http://the-internet.herokuapp.com.
    - Файли `.config` для BrowserStack, Sauce Labs, TestMu AI (раніше LambdaTest) та Appium (для відтворення на мобільному пристрої). Для налаштування Appium на локальній машині для iOS та Android в один клік зверніться до [appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX).

## [amiya-pattnaik/webdriverIO-with-mochaBDD](https://github.com/amiya-pattnaik/webdriverIO-with-mochaBDD) {#amiya-pattnaikwebdriverio-with-mochabdd}

- Фреймворк: WDIO-V8 з Mocha (V10x).
- Можливості:
    -  Page Objects Model з підходом на основі класів у стилі ES6 /ES7 та підтримкою TypeScript
    -  Приклади з демонстраційними застосунками https://search.yahoo.com  та http://the-internet.herokuapp.com
    -  Приклади виконання в кількох браузерах та в headless-браузері з використанням Chrome та Firefox
    -  Інтеграція хмарного тестування з BrowserStack, Sauce Labs, TestMu AI (раніше LambdaTest)
    -  Кілька видів звітів (Spec, Xunit/Junit, Allure, JSON) та розміщення звітів Allure і Xunit/Junit на веб-сервері.
    -  Приклади читання/запису даних з MS-Excel для зручного керування тестовими даними із зовнішніх джерел
    -  Приклади підключення до будь-якої RDBMS (Oracle, MySql, TeraData, Vertica тощо), виконання будь-яких запитів / отримання результатів тощо з прикладами для E2E-тестування
    -  Файли `.config` для BrowserStack, Sauce Labs, TestMu AI (раніше LambdaTest) та Appium (для відтворення на мобільному пристрої). Для налаштування Appium на локальній машині для iOS та Android в один клік зверніться до [appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX).

## [amiya-pattnaik/webdriverIO-with-jasmineBDD](https://github.com/amiya-pattnaik/webdriverIO-with-jasmineBDD) {#amiya-pattnaikwebdriverio-with-jasminebdd}

- Фреймворк: WDIO-V8 з Jasmine (V4x).
- Можливості:
    -  Page Objects Model з підходом на основі класів у стилі ES6 /ES7 та підтримкою TypeScript
    -  Приклади з демонстраційними застосунками https://search.yahoo.com  та http://the-internet.herokuapp.com
    -  Приклади виконання в кількох браузерах та в headless-браузері з використанням Chrome та Firefox
    -  Інтеграція хмарного тестування з BrowserStack, Sauce Labs, TestMu AI (раніше LambdaTest)
    -  Кілька видів звітів (Spec, Xunit/Junit, Allure, JSON) та розміщення звітів Allure і Xunit/Junit на веб-сервері.
    -  Приклади читання/запису даних з MS-Excel для зручного керування тестовими даними із зовнішніх джерел
    -  Приклади підключення до будь-якої RDBMS (Oracle, MySql, TeraData, Vertica тощо), виконання будь-яких запитів / отримання результатів тощо з прикладами для E2E-тестування
    -  Файли `.config` для BrowserStack, Sauce Labs, TestMu AI (раніше LambdaTest) та Appium (для відтворення на мобільному пристрої). Для налаштування Appium на локальній машині для iOS та Android в один клік зверніться до [appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX).

## [syamphaneendra/webdriverio-web-mobile-boilerplate](https://github.com/syamphaneendra/webdriverio-web-mobile-boilerplate) {#syamphaneendrawebdriverio-web-mobile-boilerplate}

Цей шаблонний проєкт містить тести WebdriverIO 8 з cucumber та typescript із дотриманням патерну page objects.

- Фреймворки:
    - WebdriverIO v8
    - Cucumber v8

- Можливості:
    - Typescript v5
    - Патерн Page Object
    - Prettier
    - Підтримка кількох браузерів
      - Chrome
      - Firefox
      - Edge
      - Safari
      - Standalone
    - Паралельне виконання в різних браузерах
    - Appium
    - Інтеграція хмарного тестування з BrowserStack та Sauce Labs
    - Сервіс Docker
    - Сервіс спільного використання даних
    - Окремі конфігураційні файли для кожного сервісу
    - Керування тестовими даними та їх читання за типом користувача
    - Звітність
      - Dot
      - Spec
      - Multiple cucumber html report зі знімками екрана у разі помилок
    - Конвеєри Gitlab для репозиторію Gitlab
    - Github actions для репозиторію Github
    - Docker compose для налаштування docker hub
    - Тестування доступності за допомогою AXE
    - Візуальне тестування за допомогою Applitools
    - Механізм логування


## [klassijs/klassi-js (cucumber-template)](https://github.com/klassijs/klassi-example-test-suite.git) {#klassijsklassi-js-cucumber-template}

- Фреймворки
    - WebdriverIO (v8)
    - Cucumber (v8)

- Можливості
    - Містить приклад тестового сценарію в cucumber
    - Інтегровані HTML-звіти cucumber із вбудованими відео у разі помилок
    - Інтегровані сервіси TestMu AI (раніше LambdaTest) та CircleCI
    - Інтегроване візуальне тестування, тестування доступності та API
    - Інтегрована функціональність електронної пошти
    - Інтегрований s3 bucket для зберігання та отримання тестових звітів

## [serenity-js/serenity-js-mocha-webdriverio-template/](https://github.com/serenity-js/serenity-js-mocha-webdriverio-template/) {#serenity-jsserenity-js-mocha-webdriverio-template}

Шаблонний проєкт [Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io), який допоможе вам розпочати приймальне тестування ваших вебзастосунків з використанням найновіших WebdriverIO, Mocha та Serenity/JS.

- Фреймворки
    - WebdriverIO (v8)
    - Mocha (v10)
    - Serenity/JS (v3)
    - Звітність Serenity BDD

- Можливості
    - [Патерн Screenplay](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
    - Автоматичні знімки екрана у разі невдалих тестів, вбудовані у звіти
    - Налаштування безперервної інтеграції (CI) за допомогою [GitHub Actions](https://github.com/serenity-js/serenity-js-mocha-webdriverio-template/blob/main/.github/workflows/main.yml)
    - [Демонстраційні звіти Serenity BDD](https://serenity-js.github.io/serenity-js-mocha-webdriverio-template/), опубліковані на GitHub Pages
    - TypeScript
    - ESLint

## [serenity-js/serenity-js-cucumber-webdriverio-template/](https://github.com/serenity-js/serenity-js-cucumber-webdriverio-template/) {#serenity-jsserenity-js-cucumber-webdriverio-template}

Шаблонний проєкт [Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io), який допоможе вам розпочати приймальне тестування ваших вебзастосунків з використанням найновіших WebdriverIO, Cucumber та Serenity/JS.

- Фреймворки
    - WebdriverIO (v8)
    - Cucumber (v9)
    - Serenity/JS (v3)
    - Звітність Serenity BDD

- Можливості
    - [Патерн Screenplay](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
    - Автоматичні знімки екрана у разі невдалих тестів, вбудовані у звіти
    - Налаштування безперервної інтеграції (CI) за допомогою [GitHub Actions](https://github.com/serenity-js/serenity-js-cucumber-webdriverio-template/blob/main/.github/workflows/main.yml)
    - [Демонстраційні звіти Serenity BDD](https://serenity-js.github.io/serenity-js-mocha-webdriverio-template/), опубліковані на GitHub Pages
    - TypeScript
    - ESLint

## [Muralijc/wdio-headspin-boilerplate](https://github.com/Muralijc/Wdio-Headspin-boilerplate/) {#muralijcwdio-headspin-boilerplate}
Шаблонний проєкт для запуску тестів WebdriverIO у хмарі Headspin (https://www.headspin.io/) з використанням можливостей Cucumber та патерну page objects.
- Фреймворки
    - WebdriverIO (v8)
    - Cucumber (v8)

- Можливості
    - Хмарна інтеграція з [Headspin](https://www.headspin.io/)
    - Підтримка Page Object Model
    - Містить приклади сценаріїв, написаних у декларативному стилі BDD
    - Інтегровані HTML-звіти cucumber

# Шаблонні проєкти v7
---

## [webdriverio/appium-boilerplate](https://github.com/webdriverio/appium-boilerplate/) {#webdriverioappium-boilerplate}

Шаблонний проєкт для запуску тестів Appium з WebdriverIO для:

- Нативних застосунків iOS/Android
- Гібридних застосунків iOS/Android
- Браузерів Android Chrome та iOS Safari

Цей шаблон містить:

- Фреймворк: Mocha
- Можливості:
    - Конфігурації для:
        - Застосунків iOS та Android
        - Браузерів iOS та Android
    - Допоміжні засоби для:
        - WebView
        - Жестів
        - Нативних сповіщень
        - Пікерів
     - Приклади тестів для:
        - WebView
        - Входу
        - Форм
        - Свайпу
        - Браузерів

## [serhatbolsu/webdriverio-mocha-uiautomation-boiler](https://github.com/serhatbolsu/webdriverio-mocha-uiautomation-boiler) {#serhatbolsuwebdriverio-mocha-uiautomation-boiler}
ATDD веб-тести з Mocha, WebdriverIO v6 з PageObject

- Фреймворки
  - WebdriverIO (v7)
  - Mocha
- Можливості
  - Модель [Page Object](pageobjects)
  - Інтеграція з Sauce Labs через [Sauce Service](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sauce-service/README.md)
  - Звіт Allure
  - Автоматичне створення знімків екрана для невдалих тестів
  - Приклад CircleCI
  - ESLint

## [WarleyGabriel/demo-webdriverio-mocha](https://github.com/WarleyGabriel/demo-webdriverio-mocha) {#warleygabrieldemo-webdriverio-mocha}

Шаблонний проєкт для запуску E2E-тестів з Mocha.

- Фреймворки:
    - WebdriverIO (v7)
    - Mocha
- Можливості:
    -   TypeScript
    -   [Expect-webdriverio](https://github.com/webdriverio/expect-webdriverio)
    -   [Тести візуальної регресії](https://github.com/wswebcreation/wdio-image-comparison-service)
    -   Патерн Page Object
    -   [Commit lint](https://github.com/conventional-changelog/commitlint) та [Commitizen](https://github.com/commitizen/cz-cli#making-your-repo-commitizen-friendly)
    -   ESlint
    -   Prettier
    -   Husky
    -   Приклад Github Actions
    -   Звіт Allure (знімки екрана у разі помилок)

## [17thSep/WebdriverIO_Master](https://github.com/17thSep/WebdriverIO_Master) {#17thsepwebdriverio_master}

Шаблонний проєкт для запуску тестів **WebdriverIO v7** для такого:

[Скрипти WDIO 7 з TypeScript у фреймворку Cucumber](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Cucumber)
[Скрипти WDIO 7 з TypeScript у фреймворку Mocha](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Mocha)
[Запуск скрипту WDIO 7 у Docker](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Docker)
[Мережеві логи](https://github.com/17thSep/MonitorNetworkLogs/)

Шаблонний проєкт для:

- Збирання мережевих логів
- Збирання всіх викликів GET/POST або конкретного REST API
- Перевірки параметрів запиту
- Перевірки параметрів відповіді
- Збереження всіх відповідей в окремому файлі

## [Arjun-Ar91/Wdio7-appium-cucumber](https://github.com/Arjun-Ar91/Wdio7-appium-cucumber.git) {#arjun-ar91wdio7-appium-cucumber}

Шаблонний проєкт для запуску тестів appium для нативних застосунків і мобільного браузера з використанням cucumber v7 та wdio v7 з патерном page object.

- Фреймворки
    - WebdriverIO v7
    - Cucumber v7
    - Appium

- Можливості
    - Нативні застосунки Android та iOS
    - Браузер Android Chrome
    - Браузер iOS Safari
    - Page Object Model
    - Містить приклади тестових сценаріїв у cucumber
    - Інтеграція з multiple cucumber html reports

## [praveendvd/webdriverIODockerBoilerplate/](https://github.com/praveendvd/webdriverIODockerBoilerplate) {#praveendvdwebdriveriodockerboilerplate}

Це шаблонний проєкт, який допоможе показати, як можна запускати тести webdriverio для вебзастосунків з використанням найновіших WebdriverIO та фреймворку Cucumber. Цей проєкт задуманий як базовий образ, який ви можете використати, щоб зрозуміти, як запускати тести WebdriverIO у docker

Цей проєкт містить:

- DockerFile
- Проєкт cucumber

Докладніше: [Medium Blog](https://praveendavidmathew.medium.com/running-webdriverio-in-wsl2-windows-91d3a0dc7746)

## [praveendvd/WebdriverIO_electronAppAutomation_boilerplate/](https://github.com/praveendvd/WebdriverIO_electronAppAutomation_boilerplate) {#praveendvdwebdriverio_electronappautomation_boilerplate}

Це шаблонний проєкт, який допоможе показати, як можна запускати тести electronJS за допомогою WebdriverIO. Цей проєкт задуманий як базовий образ, який ви можете використати, щоб зрозуміти, як запускати тести electronJS з WebdriverIO.

Цей проєкт містить:

- Приклад застосунку electronjs
- Приклади тестових скриптів cucumber

Докладніше: [Medium Blog](https://praveendavidmathew.medium.com/first-step-into-automation-of-electronjs-applications-ef89b7423ddd)

## [praveendvd/webdriverIO_winappdriver_boilerplate/](https://github.com/praveendvd/webdriverIO_winappdriver_boilerplate) {#praveendvdwebdriverio_winappdriver_boilerplate}

Це шаблонний проєкт, який допоможе показати, як можна автоматизувати застосунки windows за допомогою winappdriver та WebdriverIO. Цей проєкт задуманий як базовий образ, який ви можете використати, щоб зрозуміти, як запускати тести windappdriver та WebdriverIO.

Докладніше: [Medium Blog](https://praveendavidmathew.medium.com/winappdriver-first-step-into-windows-app-test-automation-using-webdriverio-and-winappdriver-46320d89570b)

## [praveendvd/appium-chromedriver-multiremote-wdio-boilerplate/](https://github.com/praveendvd/appium-chromedriver-multiremote-wdio-boilerplate) {#praveendvdappium-chromedriver-multiremote-wdio-boilerplate}


Це шаблонний проєкт, який допоможе показати, як можна використовувати можливість multi-remote у webdriverio з найновішими WebdriverIO та фреймворком Jasmine. Цей проєкт задуманий як базовий образ, який ви можете використати, щоб зрозуміти, як запускати тести WebdriverIO у docker

Цей проєкт використовує:
     - chromedriver
     - jasmine
     - appium

## [webdriverio-roku-appium-boilerplate](https://github.com/AntonKostenko/webdriverIO-roku-appium) {#webdriverio-roku-appium-boilerplate}

Шаблонний проєкт для запуску тестів appium на реальних пристроях Roku з використанням mocha з патерном page object.

- Фреймворки
    - WebdriverIO Async v7
    - Appium 3.0
    - Mocha v7
    - Звітність Allure

- Можливості
    - Page Object Model
    - Typescript
    - Знімок екрана у разі помилки
    - Приклади тестів із використанням зразкового каналу Roku

## [krishnapollu/wdio-cucumber-poc](https://github.com/krishnapollu/wdio-cucumber-poc) {#krishnapolluwdio-cucumber-poc}

PoC-проєкт для E2E multi-remote тестів Cucumber, а також тестів Mocha, керованих даними

- Фреймворк:
    - Cucumber (v8)
    - WebdriverIO (v8)
    - Mocha (v8)

- Можливості:
    - E2E-тести на основі Cucumber
    - Тести, керовані даними, на основі Mocha
    - Лише веб-тести — локально, а також на хмарних платформах
    - Лише мобільні тести — локальні, а також віддалені хмарні емулятори (або пристрої)
    - Веб + мобільні тести — multi-remote — локально, а також на хмарних платформах
    - Інтегровано кілька видів звітів, зокрема Allure
    - Тестові дані (JSON / XLSX) обробляються глобально, щоб записувати дані (створені на льоту) у файл після виконання тестів
    - Робочий процес Github для запуску тестів і завантаження звіту allure

## [Rondleysg/wdio-multiremote-appium-chromedriver-boilerplate](https://github.com/Rondleysg/wdio-multiremote-appium-chromedriver-boilerplate) {#rondleysgwdio-multiremote-appium-chromedriver-boilerplate}

Це шаблонний проєкт, який допоможе показати, як запускати webdriverio multi-remote з використанням сервісів appium та chromedriver з найновішим WebdriverIO.

- Фреймворки
  - WebdriverIO (v9)
  - Appium (v2)
  - Mocha

- Можливості
  - Модель [Page Object](pageobjects)
  - Typescript
  - Веб + мобільні тести — multi-remote
  - Нативні застосунки Android та iOS
  - Appium
  - Chromedriver
  - ESLint
  - Приклади тестів для входу на http://the-internet.herokuapp.com та в [нативному демонстраційному застосунку WebdriverIO](https://github.com/webdriverio/native-demo-app)