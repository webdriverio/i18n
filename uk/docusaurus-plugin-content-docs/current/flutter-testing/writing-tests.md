---
id: writing-tests
title: Написання тестів
description: "Пишіть тести WebdriverIO для Flutter-застосунків, перемикаючись на контекст Flutter і взаємодіючи з віджетами через розширення flutter_driver."
---

У цьому розділі описано практичну структуру створення автоматизованих тестових сценаріїв і те, як безпосередньо взаємодіяти з внутрішнім деревом компонентів Flutter за допомогою WebdriverIO.

### Чому необхідно перемикати контекст? {#why-is-context-switching-necessary}

Під час запуску сесії автоматизації з Appium драйвер починає виконання з відображення нативного контексту операційної системи, відомого як `NATIVE_APP`. У цьому контексті видно лише нативну оболонку, що обгортає застосунок (наприклад, системний рядок стану або нативні діалоги Android/iOS).

Оскільки Flutter рендерить свій інтерфейс користувача всередині ізольованого Canvas, внутрішні елементи невидимі в контексті `NATIVE_APP`. Щоб надсилати команди безпосередньо до тестового розширення Flutter (`flutter_driver`), ми повинні явно перемкнути фокус автоматизації на контекст `FLUTTER`. Без цього перемикання будь-яка спроба знайти Widget призведе до помилки «елемент не знайдено».

:::tip Найкраща практика: завжди перемикайте контекст у `beforeEach`
Рекомендованою найкращою практикою є додавання `await driver.switchContext('FLUTTER')` у хук `beforeEach` у кожному тестовому файлі. Це гарантує, що кожен тест починає виконання в контексті `FLUTTER`, що дозволяє уникнути нестабільності або витоку стану, якщо попередній тест перемкнувся на `NATIVE_APP` (наприклад, для обробки діалогів дозволів ОС) або якщо сесія скидає активний контекст.
:::

### Чому необхідна бібліотека `appium-flutter-finder`? {#why-is-appium-flutter-finder-necessary}

Традиційні селектори WebdriverIO, такі як `$('~selector')` або `$('#id')`, призначені для пошуку елементів за допомогою стратегій, розроблених для вебінтерфейсів або нативних мобільних інтерфейсів (наприклад, resource ID або XPath).

Flutter керує власними внутрішніми елементами та використовує власні методи пошуку (такі як `byValueKey`, `byText`, `byType`). Бібліотека `appium-flutter-finder` необхідна, оскільки вона виконує роль перекладача: вона перетворює ці специфічні для Flutter стратегії пошуку в серіалізований формат (Base64/JSON), який `appium-flutter-driver` може інтерпретувати та виконувати всередині віртуальної машини Dart (VM).

### Практичні приклади тестів {#practical-test-examples}

Ми документуємо поширені сценарії використання `appium-flutter-finder` для пошуку віджетів у поєднанні з прямими командами розширення, що виконуються через `driver.execute('flutter:<command>')`.

:::info Команди розширення Flutter Driver і Finder-и
`appium-flutter-driver` надає спеціалізовані команди для взаємодії з Flutter-застосунками, зокрема:
- `flutter:waitFor`: очікує, поки віджет стане видимим.
- `flutter:waitForAbsent`: очікує, поки віджет зникне.
- `flutter:scroll` / `flutter:scrollIntoView` / `flutter:scrollUntilVisible`: обробляє прокручування в прокручуваних представленнях.
- `flutter:setTextEntryEmulation`: налаштовує поведінку введення тексту.

Повний список доступних команд, параметрів і типів значень, що повертаються, дивіться в [документації команд Appium Flutter Driver](https://github.com/appium/appium-flutter-driver#commands), [вихідному коді Node.js Finder](https://github.com/appium/appium-flutter-driver/tree/main/finder/nodejs) та [appium-flutter-finder на npm](https://www.npmjs.com/package/appium-flutter-finder).
:::

### Приклад A — Проста взаємодія (сценарій лічильника) {#example-a--simple-interaction-counter-flow}

```typescript
// counter.spec.ts
import find from 'appium-flutter-finder';

describe('Flutter Counter Flow', () => {

    beforeEach(async () => {
        await driver.switchContext('FLUTTER');
    });

    it('The counter should be successfully incremented by clicking the button.', async () => {
        const incrementButton = find.byTooltip('Increment');
        const counterText = find.byValueKey('counter_text');

        const initialValue = await driver.getElementText(counterText);
        expect(initialValue).toBe('0');

        await driver.elementClick(incrementButton);

        const finalValue = await driver.getElementText(counterText);
        expect(finalValue).toBe('1');
    });
});
```

### Приклад B — Стабільна навігація (уникнення тайм-аутів) {#example-b--stable-navigation-avoiding-timeouts}

```typescript
// redirects.spec.ts
import find from 'appium-flutter-finder';

describe('Flutter Redirects Flow', () => {

    beforeEach(async () => {
        await driver.switchContext('FLUTTER');
    });

    it('The user should be able to navigate between the Redirect Example views and back to the first view.', async () => {
        const buttonGoToRedirectExampleTwoView = find.byValueKey('redirect_example_two_button');
        await driver.elementClick(buttonGoToRedirectExampleTwoView);

        const redirectExampleTwoBody = find.byValueKey('redirect_example_two_body');
        await driver.execute('flutter:waitFor', redirectExampleTwoBody);
        const textRedirectExampleTwoBody = await driver.getElementText(redirectExampleTwoBody);
        expect(textRedirectExampleTwoBody).toBe('This is the Redirect Example Two View');

        const buttonGoBackToRedirectExampleView = find.byValueKey('redirect_example_two_back_button');
        await driver.elementClick(buttonGoBackToRedirectExampleView);

        const redirectExampleBody = find.byValueKey('redirect_example_body');
        await driver.execute('flutter:waitFor', redirectExampleBody);
        const textRedirectExampleBody = await driver.getElementText(redirectExampleBody);
        expect(textRedirectExampleBody).toBe('This is the Redirect Example View');
    });
});
```

### Приклад C — Перемикання контекстів (нативні діалоги ОС і дозволи) {#example-c--switching-contexts-native-os-dialogs--permissions}

```typescript
// native_dialog_context.spec.ts
import find from 'appium-flutter-finder';

describe('Flutter & Native Context Switching Flow', () => {
    beforeEach(async () => {
        await driver.switchContext('FLUTTER');
    });

    it('The user should trigger a native dialog, interact with OS controls, and return to Flutter context.', async () => {
        // 1. У контексті FLUTTER: натисніть віджет, який викликає діалог дозволу або сповіщення на рівні ОС
        const buttonRequestPermission = find.byValueKey('request_permission_button');
        await driver.elementClick(buttonRequestPermission);

        // 2. Перемкніться на контекст NATIVE_APP, щоб взаємодіяти з діалогом ОС
        await driver.switchContext('NATIVE_APP');

        // Знайдіть і натисніть нативну кнопку за допомогою стандартних селекторів WebdriverIO
        const nativeAllowButton = await $('//*[@text="Allow" or @text="While using the app" or @label="Allow"]');
        await nativeAllowButton.waitForDisplayed();
        await nativeAllowButton.click();

        // 3. Поверніться до контексту FLUTTER, щоб продовжити перевірку віджетів Flutter
        await driver.switchContext('FLUTTER');

        const permissionStatusText = find.byValueKey('permission_status_text');
        await driver.execute('flutter:waitFor', permissionStatusText);
        const status = await driver.getElementText(permissionStatusText);
        expect(status).toBe('Permission Granted');
    });
});
```

## Процес збирання та виконання {#build-and-execution-flow}

Щоб ваші останні зміни в коді Dart і Key були видимі для тестів, завжди виконуйте такі кроки:

```bash
flutter build apk -t lib/main_e2e.dart --debug
npx wdio run wdio.conf.ts
```

Приклади коду можна переглянути в репозиторії: https://github.com/webdriverio/appium-boilerplate