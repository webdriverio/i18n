---
id: mobile
title: Мобільні застосунки
description: Налаштування та запуск тестів WebdriverIO для нативних, гібридних і мобільних вебзастосунків на емуляторах Android, симуляторах iOS, реальних пристроях і в хмарних сервісах пристроїв.
---

WebdriverIO автоматизує Android та iOS через [Appium](/docs/appium), який підтримує протокол WebDriver. Ваші тести використовують той самий об'єкт `browser` (з псевдонімом `driver`), селектори `$`/`$$` і матчери `expect`, що й тести для браузера. Appium спрямовує кожну сесію до драйвера платформи, обраного через `appium:automationName`. Для Android це `UiAutomator2`, а альтернативою є Espresso, що відкриває додаткові стратегії селекторів. Для iOS та iPadOS це `XCUITest`. За допомогою цих драйверів можна тестувати нативні застосунки та мобільний веб у Chrome на Android або Safari на iOS. Також можна тестувати гібридні застосунки, перемикаючись між нативним контекстом і вбудованими webview. Сесії можуть запускатися на емуляторах Android, симуляторах iOS, реальних пристроях або в хмарних сервісах пристроїв, таких як Sauce Labs, BrowserStack, TestingBot і TestMu AI. [`@wdio/appium-service`](/docs/appium-service) запускає та зупиняє локальний сервер Appium за вас. Понад базовим API Appium WebdriverIO додає кросплатформні [мобільні команди](/docs/api/mobile), такі як `tap`, `swipe`, `longPress`, `scrollIntoView` і `switchContext`.

## Швидкий старт {#quick-start}

Передумови: Android Studio з Android SDK та емулятором для Android; Xcode та симулятор на macOS для iOS. `npx appium-installer` проведе вас через налаштування середовища, а `npm init wdio@latest .` створить каркас мобільного проєкту (оберіть Android або iOS). Щоб налаштувати вручну:

```sh
npm install --save-dev @wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter @wdio/appium-service appium tsx
npx appium driver install uiautomator2   # Android
npx appium driver install xcuitest       # iOS
```

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    port: 4723,
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        platformName: 'Android',
        'appium:deviceName': 'Android GoogleAPI Emulator',
        'appium:platformVersion': '12.0',
        'appium:automationName': 'UiAutomator2',
        'appium:app': './path/to/app.apk'
    }],
    services: ['appium'],
    logLevel: 'info',
    waitforTimeout: 10000,
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/app.e2e.ts"
import { expect, driver, $ } from '@wdio/globals'

describe('My app', () => {
    it('should open the contacts screen', async () => {
        await $('~Contacts').click()
        await expect($('~Add contact')).toBeDisplayed()
    })

    it('should interact with a webview', async () => {
        await driver.switchContext({ title: 'My Webview Title' })
        await expect($('h1')).toBeDisplayed()
    })
})
```

```sh
npx wdio run ./wdio.conf.ts
```

`~` — це селектор accessibility id: він відповідає `content-description` на Android і `accessibilityIdentifier` на iOS та є рекомендованою кросплатформною стратегією. Замініть приклади id, заголовок webview і шлях до застосунку на власні.

Для інших цілей змінюються лише capabilities:

```ts title="iOS simulator (native app)"
{
    platformName: 'iOS',
    'appium:deviceName': 'iPhone Simulator',
    'appium:platformVersion': '16.4',
    'appium:automationName': 'XCUITest',
    'appium:app': './path/to/MyApp.app' // .app для симуляторів, підписаний .ipa для реальних пристроїв
}
```

```ts title="Mobile web (Chrome on an Android emulator)"
{
    platformName: 'Android',
    browserName: 'Chrome',
    'appium:deviceName': 'Android GoogleAPI Emulator',
    'appium:platformVersion': '12.0',
    'appium:automationName': 'UiAutomator2'
}
```

Для мобільного вебу на iOS використовуйте `platformName: 'iOS'`, `browserName: 'Safari'` і `'appium:automationName': 'XCUITest'`.

## Оберіть свій шлях {#choose-your-path}

- [Налаштування Appium](/docs/appium): які платформи охоплює Appium (iOS, Android, Tizen, TV-застосунки) і як встановити інструментарій.
- [Сервіс Appium](/docs/appium-service): параметри сервісу (`args`, `command`, `logPath`), `npx start-appium-inspector` для відкриття Appium Inspector, а також бета-оптимізатор для повільних XPath-селекторів.
- [Мобільні команди](/docs/api/mobile): кросплатформні жести та допоміжні функції. Охоплює гібридні застосунки з [`getContexts`](/docs/api/mobile/getContexts) і [`switchContext`](/docs/api/mobile/switchContext), а також capabilities для webview на iOS.
- [Мобільні селектори](/docs/selectors#mobile-selectors): accessibility id, Android UiAutomator, матчери даних/представлень Espresso, а також predicate strings і class chains для iOS.
- [Команди протоколу Appium](/docs/api/appium): базові ендпоінти Appium, доступні в `driver`.
- [Flutter-застосунки](/docs/flutter-testing/introduction): чому Flutter потребує Appium Flutter Driver, далі [підготуйте застосунок](/docs/flutter-testing/preparing-flutter-application), [налаштуйте Appium](/docs/flutter-testing/base-appium-configuration), [налаштуйте WebdriverIO](/docs/flutter-testing/setting-up-webdriverio) і [напишіть тести](/docs/flutter-testing/writing-tests).
- [Хмарні сервіси](/docs/cloudservices): підключіться до Sauce Labs, BrowserStack, TestingBot, TestMu AI, Perfecto або RobotActions, щоб запускати тести на розміщених реальних пристроях.
- [Візуальне тестування](/docs/visual-testing): порівняння зображень для нативних застосунків, гібридних застосунків і мобільних браузерів. Щодо Percy для мобільних пристроїв див. [App Percy](/docs/visual-testing/integrate-with-app-percy).
- [Multi-remote](/docs/multiremote): координуйте кілька пристроїв або браузерів в одному тесті.

Емуляція вьюпорту пристрою в десктопному браузері за допомогою [`browser.emulate('device', ...)`](/docs/emulation) не є мобільним тестуванням. Рушії десктопних браузерів відрізняються від мобільних, тому натомість використовуйте Appium з реальним мобільним браузером.

## Усунення несправностей {#troubleshooting}

- Сесія не запускається: переконайтеся, що драйвер Appium для вашого `appium:automationName` встановлено, а емулятор або симулятор запущено. Використовуйте `port: 4723`, якщо ви не змінювали порт Appium.
- iOS не може знайти webview: спробуйте `appium:webviewConnectRetries`, `appium:webviewConnectTimeout` або `appium:includeSafariInWebviews` (див. [Гібридні застосунки](/docs/api/mobile#hybrid-apps)).
- Webview на Android з'являється повільно: налаштуйте `androidWebviewConnectionRetryTime` і `androidWebviewConnectTimeout` у `getContexts`/`switchContext`.
- Flutter-віджети не знаходяться нативними селекторами: це очікувано. Використовуйте Flutter-драйвер і finders, описані в [посібнику з Flutter](/docs/flutter-testing/introduction).

## Наступні кроки {#next-steps}

- Довідники з [конфігурації](/docs/configuration) та [capabilities](/docs/capabilities).
- [Патерн Page Object](/docs/pageobjects) для спільного використання екранів між специфікаціями Android та iOS.
- [MCP](/docs/mcp), щоб дозволити AI-агенту керувати сесіями iOS та Android через Appium.
- Інші платформи: [Веббраузери](/docs/platforms/web), [Десктопні застосунки](/docs/platforms/desktop), [Розширення та редактори](/docs/platforms/apps-and-extensions).