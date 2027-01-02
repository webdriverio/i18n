---
id: dioxus
title: Dioxus
description: "Тестуйте десктопні застосунки Dioxus на Windows, macOS і Linux за допомогою сервісу WebdriverIO Dioxus, використовуючи майстер налаштування або ручну конфігурацію."
---

[Dioxus](https://dioxuslabs.com/) — це фреймворк на Rust для створення кросплатформених застосунків з єдиної кодової бази. Його десктопні застосунки відображаються в нативному webview операційної системи (Wry), а сервіс Dioxus від WebdriverIO автоматизує їх виявлення, запуск і керування ними на Windows (WebView2), macOS (WKWebView) та Linux (WebKitGTK), тож той самий набір тестів працює всюди.

Переваги використання WebdriverIO для тестування застосунків Dioxus:

- 🚗 автоматичне налаштування рівня WebDriver — рекомендований вбудований внутрішньопроцесний драйвер не потребує зовнішнього бінарного файлу драйвера на жодній платформі
- 📦 кросплатформене виявлення бінарних файлів (драйвер Edge WebView2 постачається в комплекті на Windows для провайдера `external`)
- 🧩 `browser.dioxus.execute()`, мокінг і керування вікнами, які надає сервіс через крейт `wdio-dioxus-bridge`
- 🔗 тестування deeplink та обробників протоколів
- 🪵 перенаправлення логів Rust і фронтенду до репортера тестів WebdriverIO

## Початок роботи {#getting-started}

Щоб створити новий проєкт WebdriverIO, виконайте:

```sh
npm create wdio@latest ./
```

Коли майстер запитає, який тип тестування ви хочете виконувати, виберіть _"Desktop Testing - of Electron, Tauri, Dioxus, or macOS Applications"_, а потім оберіть _Dioxus_ на запит щодо фреймворку. Далі майстер запитає, який провайдер WebDriver ви хочете використовувати (рекомендований вбудований внутрішньопроцесний драйвер або зовнішній драйвер лише для Windows), а також шлях до зібраного debug-бінарного файлу.

Майстер автоматично встановлює npm-пакети та виводить у stdout необхідні доповнення для Cargo, які потрібно вставити у ваш `Cargo.toml`.

## Ручне налаштування {#manual-setup}

Якщо у вас уже є проєкт WebdriverIO, встановіть сервіс:

```sh
npm install --save-dev @wdio/dioxus-service
```

Для тестування потрібен крейт `wdio-dioxus-bridge` — він забезпечує роботу `browser.dioxus.execute()`, мокінгу та збору логів. Додайте його до вашого `Cargo.toml`:

```toml
[dependencies]
wdio-dioxus-bridge = "1"
```

…і підключіть його до конфігурації десктопного застосунку Dioxus у `src/main.rs`. Захисна умова `#[cfg(debug_assertions)]` не допускає потрапляння bridge у release-збірки:

```rust
fn main() {
    let mut config = dioxus::desktop::Config::new();

    #[cfg(debug_assertions)]
    {
        config = wdio_dioxus_bridge::install(config);
    }

    dioxus::LaunchBuilder::desktop()
        .with_cfg(config)
        .launch(App);
}
```

Зберіть застосунок для тестування (debug-збірка зберігає bridge активним):

```sh
cargo build
```

Потім додайте сервіс і capabilities до вашої конфігурації:

```ts
// wdio.conf.ts
export const config: WebdriverIO.Config = {
    // ...
    services: [['dioxus', { driverProvider: 'embedded' }]],
    capabilities: [{
        browserName: 'dioxus',
        'dioxus:options': {
            application: './target/debug/my-app'
        }
    }]
}
```

От і все 🎉

Дізнайтеся більше про [налаштування сервісу Dioxus](/docs/desktop-testing/dioxus/configuration), [налаштування bridge](/docs/desktop-testing/dioxus/plugin-setup), [особливості платформ](/docs/desktop-testing/dioxus/platform-support) та [типові сценарії використання](/docs/desktop-testing/dioxus/usage-examples).