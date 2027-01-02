---
id: desktop
title: Десктопні застосунки
description: Оберіть правильне налаштування WebdriverIO для нативних застосунків macOS, а також для застосунків Electron, Tauri та Dioxus на macOS, Windows і Linux, і запустіть перший тест.
---

Те, як WebdriverIO автоматизує десктопний застосунок, залежить від того, як цей застосунок створено. Нативні застосунки macOS автоматизуються через [Appium](/docs/appium) за допомогою драйвера Mac2 (`'appium:automationName': 'Mac2'`), для якого потрібен Xcode. Застосунки, створені за допомогою вебфреймворку, керуються через їхній вбудований браузерний рушій спеціальним сервісом WebdriverIO. [Сервіс Electron](/docs/desktop-testing/electron) використовує Chromium через автоматично встановлений Chromedriver, а також може викликати API головного процесу Electron. [Сервіс Tauri](/docs/desktop-testing/tauri) та [сервіс Dioxus](/docs/desktop-testing/dioxus) керують вебпереглядачем операційної системи: WebView2 на Windows, WKWebView на macOS та WebKitGTK на Linux. Ці три сервіси запускають той самий набір тестів на Windows, macOS і Linux. Для нативних застосунків Windows наразі немає рекомендованого драйвера: Windows Driver від Appium побудовано на WinAppDriver від Microsoft, який більше не підтримується. Документованої підтримки автоматизації довільних нативних застосунків Linux немає.

| Тип застосунку | macOS | Windows | Linux | Як |
|----------|-------|---------|-------|-----|
| Нативний застосунок | Так | Не рекомендовано | Не задокументовано | Драйвер Appium Mac2 |
| Electron | Так | Так | Так | `@wdio/electron-service` (Chromedriver) |
| Tauri | Так | Так | Так | `@wdio/tauri-service` (вбудований плагін, `tauri-driver` або CrabNebula) |
| Dioxus | Так | Так | Так | `@wdio/dioxus-service` (вбудований драйвер; зовнішній драйвер лише на Windows) |

## Швидкий старт {#quick-start}

`npm create wdio@latest ./` створює заготовку для всіх цих варіантів. Оберіть "Desktop Testing - of Electron, Tauri, Dioxus, or macOS Applications", а потім свій фреймворк. Кожне налаштування нижче також потребує `@wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter tsx` та `tsconfig.json` із `"types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]`.

### Electron (macOS, Windows, Linux) {#electron-macos-windows-linux}

```sh
npm install --save-dev @wdio/electron-service
```

```ts title="wdio.conf.ts"
/// <reference types="@wdio/electron-service" />
export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        browserName: 'electron',
        'wdio:electronServiceOptions': {
            // потрібно лише, якщо автовизначення результатів збірки Electron Forge / electron-builder не спрацьовує
            // appBinaryPath: './dist-electron/linux-unpacked/myApp',
            appArgs: []
        }
    }],
    services: ['electron'],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/app.e2e.ts"
import { browser } from '@wdio/globals'

describe('Electron Testing', () => {
    it('should print application title', async () => {
        console.log('Hello', await browser.getTitle(), 'application!')
    })
})
```

Використовуйте `browser.electron.execute((electron, ...args) => { ... })`, щоб виконувати код у головному процесі, та `browser.electron.mock()`, щоб мокати API Electron.

### Нативний застосунок macOS (Appium Mac2) {#native-macos-app-appium-mac2}

```sh
npm install --save-dev @wdio/appium-service appium appium-mac2-driver
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    port: 4723,
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        platformName: 'Mac',
        'appium:automationName': 'Mac2',
        'appium:bundleId': 'com.apple.calculator'
    }],
    services: ['appium'],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/calculator.e2e.ts"
import { expect, $ } from '@wdio/globals'

describe('MacOS Testing', () => {
    it('should calculate the meaning of life', async function () {
        await $('//XCUIElementTypeButton[@label="seven"]').click()
        await $('//XCUIElementTypeButton[@label="multiply"]').click()
        await $('//XCUIElementTypeButton[@label="six"]').click()
        await $('//XCUIElementTypeButton[@title="="]').click()
        await expect($('//XCUIElementTypeStaticText[@label="main display"]')).toHaveText('42')
    })
})
```

`appium:bundleId` визначає застосунок, який запускається на початку сесії.

### Tauri та Dioxus {#tauri-and-dioxus}

Обидва потребують доповнення на боці Rust у вашому застосунку, тож дотримуйтесь їхніх інструкцій швидкого старту:

- Tauri: додайте крейт `tauri-plugin-wdio-webdriver` (вбудований провайдер), а потім використовуйте `services: [['tauri', { appBinaryPath: './src-tauri/target/release/my-tauri-app', driverProvider: 'embedded' }]]`. Див. [Швидкий старт Tauri](/docs/desktop-testing/tauri/quick-start).
- Dioxus: додайте крейт `wdio-dioxus-bridge` і створіть налагоджувальну збірку (`cargo build`). Потім використовуйте `services: [['dioxus', { driverProvider: 'embedded' }]]` із `browserName: 'dioxus'` та `'dioxus:options': { application: './target/debug/my-app' }`. Див. [Швидкий старт Dioxus](/docs/desktop-testing/dioxus/quick-start).

## Оберіть свій шлях {#choose-your-path}

- [macOS](/docs/desktop-testing/macos): нативні застосунки macOS з Appium та драйвером Mac2.
- [Windows](/docs/desktop-testing/windows): поточний стан автоматизації нативних застосунків Windows.
- [Electron](/docs/desktop-testing/electron): налаштування, потім [конфігурація](/docs/desktop-testing/electron/configuration) (включно зі шляхами до бінарних файлів для кожної ОС), [доступ до API Electron](/docs/desktop-testing/electron/api), [довідник API та мокання](/docs/desktop-testing/electron/api-reference), [керування вікнами](/docs/desktop-testing/electron/window-management), [діплінки](/docs/desktop-testing/electron/deeplink-testing), [автономний режим](/docs/desktop-testing/electron/standalone) та [налагодження](/docs/desktop-testing/electron/debugging).
- [Tauri](/docs/desktop-testing/tauri): [підтримка платформ](/docs/desktop-testing/tauri/platform-support), [конфігурація](/docs/desktop-testing/tauri/configuration), [налаштування плагіна](/docs/desktop-testing/tauri/plugin-setup), [CrabNebula](/docs/desktop-testing/tauri/crabnebula-setup), [Edge WebDriver на Windows](/docs/desktop-testing/tauri/edge-webdriver-windows), [приклади використання](/docs/desktop-testing/tauri/usage-examples) та [довідник API](/docs/desktop-testing/tauri/api).
- [Dioxus](/docs/desktop-testing/dioxus): [підтримка платформ](/docs/desktop-testing/dioxus/platform-support), [конфігурація](/docs/desktop-testing/dioxus/configuration), [налаштування мосту](/docs/desktop-testing/dioxus/plugin-setup), [режим браузера](/docs/desktop-testing/dioxus/browser-mode) (тести лише фронтенду в Chrome із замоканими командами), [приклади використання](/docs/desktop-testing/dioxus/usage-examples) та [довідник API](/docs/desktop-testing/dioxus/api).
- [Multi-remote](/docs/multiremote): сервіси Electron, Tauri та Dioxus підтримують multi-remote сесії, наприклад два екземпляри застосунку в одному тесті.

## Linux {#linux}

На Linux WebdriverIO керує застосунками Electron, Tauri та Dioxus. Що варто знати:

- Headless CI: цим застосункам потрібен дисплейний сервер. Якщо дисплея немає, тестраннер запускає Weston або, як запасний варіант, Xvfb. Встановіть `displayServerAutoInstall: true`, щоб установити один із них, якщо жоден не встановлено. Як альтернативу, обгорніть тестраннер у xvfb-run, наприклад `xvfb-run -a npx wdio run wdio.conf.ts`. Див. [Headless і дисплейні сервери](/docs/headless-and-display-servers).
- Tauri з провайдером `official` потребує WebKitWebDriver (пакет `webkit2gtk-driver`). Провайдер `embedded` не потребує зовнішнього драйвера.
- Dioxus на Linux підтримує лише провайдер `embedded`, а для збирання застосунків Dioxus потрібні бібліотеки розробки WebKitGTK.
- Electron на Ubuntu 24.04+ та інших дистрибутивах з увімкненим AppArmor: встановіть опцію сервісу `apparmorAutoInstall`, якщо Electron не запускається.

## Усунення несправностей {#troubleshooting}

- Electron: [Поширені проблеми](/docs/desktop-testing/electron/common-issues), наприклад "DevToolsActivePort file doesn't exist" у CI.
- Tauri: [Усунення несправностей](/docs/desktop-testing/tauri/troubleshooting), включно з невідповідністю версій Edge WebDriver та WebView2.
- Dioxus: [Усунення несправностей](/docs/desktop-testing/dioxus/troubleshooting).
- macOS: див. проєкт [Appium Mac2 Driver](https://appium.github.io/appium-mac2-driver/) щодо специфічних для драйвера налаштувань, як-от Xcode.

## Наступні кроки {#next-steps}

- Довідник з [конфігурації](/docs/configuration) для кожної опції `wdio.conf.ts`.
- Опції [сервісу Appium](/docs/appium-service) для налаштування Mac2.
- Інші платформи: [Веббраузери](/docs/platforms/web), [Мобільні застосунки](/docs/platforms/mobile), [Розширення та редактори](/docs/platforms/apps-and-extensions).