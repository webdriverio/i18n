---
id: macos
title: MacOS
description: "Автоматизуйте нативні застосунки macOS за допомогою WebdriverIO, використовуючи Appium та драйвер Mac2, починаючи з майстра налаштування проєкту."
---

WebdriverIO може автоматизувати будь-який застосунок MacOS за допомогою [Appium](https://appium.io/). Усе, що вам потрібно, — це встановлений у системі [XCode](https://developer.apple.com/xcode/), Appium та [Mac2 Driver](https://appium.github.io/appium-mac2-driver/), встановлені як залежності, а також правильно задані capabilities.

## Початок роботи {#getting-started}

Щоб створити новий проєкт WebdriverIO, виконайте:

```sh
npm create wdio@latest ./
```

Майстер встановлення проведе вас через увесь процес. Обов'язково виберіть _"Desktop Testing - of MacOS Applications"_, коли вас запитають, який тип тестування ви хочете виконувати. Після цього просто залиште значення за замовчуванням або змініть їх на власний розсуд.

Майстер конфігурації встановить усі необхідні пакети Appium і створить файл `wdio.conf.js` або `wdio.conf.ts` з потрібною конфігурацією для тестування на MacOS. Якщо ви погодилися на автоматичне створення тестових файлів, ви можете запустити свій перший тест за допомогою `npm run wdio`.

<CreateMacOSProjectAnimation />

Ось і все 🎉

## Приклад {#example}

Ось як може виглядати простий тест, який відкриває застосунок Calculator, виконує обчислення та перевіряє його результат:

```js
describe('My Login application', () => {
    it('should set a text to a text view', async function () {
        await $('//XCUIElementTypeButton[@label="seven"]').click()
        await $('//XCUIElementTypeButton[@label="multiply"]').click()
        await $('//XCUIElementTypeButton[@label="six"]').click()
        await $('//XCUIElementTypeButton[@title="="]').click()
        await expect($('//XCUIElementTypeStaticText[@label="main display"]')).toHaveText('42')
    });
})
```

__Примітка:__ застосунок калькулятора було відкрито автоматично на початку сесії, оскільки `'appium:bundleId': 'com.apple.calculator'` було визначено як опцію capability. Ви можете будь-коли перемикатися між застосунками під час сесії.

## Додаткова інформація {#more-information}

Щоб дізнатися більше про особливості тестування на MacOS, рекомендуємо ознайомитися з проєктом [Appium Mac2 Driver](https://appium.github.io/appium-mac2-driver/).