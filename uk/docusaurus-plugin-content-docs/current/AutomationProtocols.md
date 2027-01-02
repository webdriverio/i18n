---
id: automationProtocols
title: Протоколи автоматизації
description: "Дізнайтеся про протоколи автоматизації WebDriver Bidi та WebDriver і виберіть, який із них WebdriverIO використовуватиме для автоматизації браузерів і пристроїв."
---

З WebdriverIO ви можете вибирати між кількома технологіями автоматизації під час запуску E2E-тестів локально або в хмарі. За замовчуванням WebdriverIO намагатиметься запустити локальну сесію автоматизації за допомогою протоколу [WebDriver Bidi](https://w3c.github.io/webdriver-bidi/).

## Протокол WebDriver Bidi {#webdriver-bidi-protocol}

[WebDriver Bidi](https://w3c.github.io/webdriver-bidi/) — це протокол автоматизації браузерів, що використовує двонаправлену комунікацію. Він є наступником протоколу [WebDriver](https://w3c.github.io/webdriver/) і надає значно більше можливостей для інспектування в різноманітних сценаріях тестування.

Цей протокол наразі перебуває в розробці, і в майбутньому можуть бути додані нові примітиви. Усі виробники браузерів зобов'язалися реалізувати цей вебстандарт, і багато [примітивів](https://wpt.fyi/results/webdriver/tests/bidi?label=experimental&label=master&aligned) вже впроваджено в браузерах.

## Протокол WebDriver {#webdriver-protocol}

> [WebDriver](https://w3c.github.io/webdriver/) — це інтерфейс віддаленого керування, що дозволяє інспектувати користувацькі агенти та керувати ними. Він надає незалежний від платформи та мови мережевий протокол, за допомогою якого зовнішні програми можуть віддалено керувати поведінкою веббраузерів.

Протокол WebDriver був розроблений для автоматизації браузера з погляду користувача, тобто все, що може зробити користувач, можете зробити і ви з браузером. Він надає набір команд, які абстрагують типові взаємодії із застосунком (наприклад, навігацію, натискання або зчитування стану елемента). Оскільки це вебстандарт, він добре підтримується всіма основними виробниками браузерів, а також використовується як базовий протокол для мобільної автоматизації за допомогою [Appium](http://appium.io).

Щоб використовувати цей протокол автоматизації, вам потрібен проксі-сервер, який перекладає всі команди та виконує їх у цільовому середовищі (тобто в браузері або мобільному застосунку).

Для автоматизації браузерів проксі-сервером зазвичай є драйвер браузера. Драйвери доступні для всіх браузерів:

- Chrome – [ChromeDriver](http://chromedriver.chromium.org/downloads)
- Firefox – [Geckodriver](https://github.com/mozilla/geckodriver/releases)
- Microsoft Edge – [Edge Driver](https://developer.microsoft.com/en-us/microsoft-edge/tools/webdriver/)
- Internet Explorer – [InternetExplorerDriver](https://github.com/SeleniumHQ/selenium/wiki/InternetExplorerDriver)
- Safari – [SafariDriver](https://developer.apple.com/documentation/webkit/testing_with_webdriver_in_safari)

Для будь-якої мобільної автоматизації вам потрібно встановити та налаштувати [Appium](http://appium.io). Він дозволить автоматизувати мобільні (iOS/Android) або навіть настільні (macOS/Windows) застосунки, використовуючи те саме налаштування WebdriverIO.

Також існує багато сервісів, які дозволяють запускати ваші автоматизовані тести в хмарі у великому масштабі. Замість того щоб налаштовувати всі ці драйвери локально, ви можете просто взаємодіяти з цими сервісами (наприклад, [Sauce Labs](https://saucelabs.com)) у хмарі та переглядати результати на їхній платформі. Комунікація між тестовим скриптом і середовищем автоматизації виглядає так:

```mermaid
flowchart LR
    Script["Test script"] <--> Driver["Browser driver or Appium"]
    Driver <--> Network["Local network or Internet"]
    Network <--> Target["Browser or device"]
```