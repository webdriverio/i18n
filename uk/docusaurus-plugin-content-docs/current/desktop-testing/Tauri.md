---
id: tauri
title: Tauri
description: "Тестуйте десктопні застосунки Tauri на Windows, macOS і Linux за допомогою сервісу WebdriverIO Tauri, використовуючи майстер налаштування або ручну конфігурацію."
---

[Tauri](https://tauri.app/) — це фреймворк для створення легких, безпечних кросплатформних десктопних застосунків із бекендом на Rust і нативним webview операційної системи. Сервіс Tauri від WebdriverIO автоматизує виявлення, запуск і керування застосунками Tauri на Windows (WebView2), macOS (WKWebView) і Linux (WebKitGTK), тож один і той самий набір тестів працює всюди.

Переваги використання WebdriverIO для тестування застосунків Tauri:

- 🚗 автоматичне налаштування рівня WebDriver — оберіть `tauri-driver`, драйвер CrabNebula або вбудований у застосунок плагін
- 📦 кросплатформне виявлення бінарних файлів (драйвер Edge WebView2 постачається разом на Windows)
- 🧩 опціональний `@wdio/tauri-plugin` для глибшої інтеграції з webview (`browser.tauri.execute`, мокінг)
- 🔗 тестування deeplink та обробників протоколів
- 🪵 перенаправлення логів Rust і фронтенду до репортера тестів WebdriverIO

## Початок роботи {#getting-started}

Щоб створити новий проєкт WebdriverIO, виконайте:

```sh
npm create wdio@latest ./
```

Коли майстер запитає, який тип тестування ви хочете виконувати, оберіть _"Desktop Testing - of Electron, Tauri, or macOS Applications"_, а потім оберіть _Tauri_ у запиті щодо фреймворку. Далі майстер запитає, якого провайдера WebDriver ви хочете використовувати (офіційний `tauri-driver`, CrabNebula або вбудований плагін) і чи бажаєте ви встановити опціональний `@wdio/tauri-plugin` для глибшої інтеграції.

Майстер автоматично встановлює npm-пакети та виводить у stdout усі необхідні доповнення для Cargo, які потрібно вставити у ваш `src-tauri/Cargo.toml`.

## Ручне налаштування {#manual-setup}

Якщо у вас уже є проєкт WebdriverIO, встановіть сервіс:

```sh
npm install --save-dev @wdio/tauri-service
# optional: richer in-webview integration
npm install --save-dev @wdio/tauri-plugin
```

Для вбудованого плагіна WebDriver (рекомендовано — запускає W3C-сервер усередині вашого застосунку, зовнішній `tauri-driver` не потрібен) додайте Cargo-крейт до `src-tauri/Cargo.toml`:

```toml
[dependencies]
tauri-plugin-wdio-webdriver = "1"
```

…і зареєструйте його в `src-tauri/src/lib.rs`:

```rust
tauri::Builder::default()
    .plugin(tauri_plugin_wdio_webdriver::init())
    // ...
```

Потім додайте сервіс до вашої конфігурації:

```ts
// wdio.conf.ts
export const config: WebdriverIO.Config = {
    // ...
    services: [['tauri', {
        appBinaryPath: './src-tauri/target/release/my-tauri-app',
        driverProvider: 'embedded'
    }]]
}
```

Ось і все 🎉

Дізнайтеся більше про [конфігурацію сервісу Tauri](/docs/desktop-testing/tauri/configuration), [налаштування плагіна Tauri](/docs/desktop-testing/tauri/plugin-setup), [особливості різних платформ](/docs/desktop-testing/tauri/platform-support) та [поширені сценарії використання](/docs/desktop-testing/tauri/usage-examples).