---
id: electron
title: Electron
description: "Тестуйте застосунки Electron за допомогою сервісу WebdriverIO Electron, який налаштовує Chromedriver, визначає бінарний файл вашого застосунку та дозволяє мокати API Electron."
---

Electron — це фреймворк для створення десктопних застосунків за допомогою JavaScript, HTML та CSS. Завдяки вбудовуванню Chromium і Node.js у свій бінарний файл, Electron дозволяє підтримувати одну кодову базу JavaScript і створювати кросплатформні застосунки, які працюють на Windows, macOS та Linux — досвід нативної розробки не потрібен.

WebdriverIO надає інтегрований сервіс, який спрощує взаємодію з вашим застосунком Electron і робить його тестування дуже простим. Переваги використання WebdriverIO для тестування застосунків Electron:

- 🚗 автоматичне налаштування необхідного Chromedriver
- 📦 автоматичне визначення шляху до вашого застосунку Electron — підтримує [Electron Forge](https://www.electronforge.io/) та [Electron Builder](https://www.electron.build/)
- 🧩 доступ до API Electron у ваших тестах
- 🕵️ мокування API Electron через API, подібний до Vitest

Щоб розпочати, вам потрібно виконати лише кілька простих кроків. Перегляньте це просте покрокове відео-посібник для початку роботи з YouTube-каналу [WebdriverIO](https://www.youtube.com/@webdriverio):

<LiteYouTubeEmbed
    id="iQNxTdWedk0"
    title="Getting Started with ElectronJS Testing in WebdriverIO"
/>

Або скористайтеся посібником у наступному розділі.

## Початок роботи {#getting-started}

Щоб створити новий проєкт WebdriverIO, виконайте:

```sh
npm create wdio@latest ./
```

Майстер встановлення проведе вас через весь процес. Коли вас запитають, який тип тестування ви бажаєте виконувати, оберіть _"Desktop Testing - of Electron, Tauri, or macOS Applications"_, а потім оберіть _Electron_ у запиті щодо фреймворку. Після цього вкажіть шлях до вашого скомпільованого застосунку Electron, наприклад `./dist`, а далі просто залиште значення за замовчуванням або змініть їх відповідно до ваших уподобань.

Майстер конфігурації встановить усі необхідні пакети та створить `wdio.conf.js` або `wdio.conf.ts` з необхідною конфігурацією для тестування вашого застосунку. Якщо ви погодитеся на автоматичну генерацію тестових файлів, ви зможете запустити свій перший тест за допомогою `npm run wdio`.

## Ручне налаштування {#manual-setup}

Якщо ви вже використовуєте WebdriverIO у своєму проєкті, ви можете пропустити майстер встановлення та просто додати такі залежності:

```sh
npm install --save-dev @wdio/electron-service
```

Потім ви можете використати таку конфігурацію:

```ts
// wdio.conf.ts
export const config: WebdriverIO.Config = {
    // ...
    services: [['electron', {
        appEntryPoint: './path/to/bundled/electron/main.bundle.js',
        appArgs: [/** ... */],
    }]]
}
```

Ось і все 🎉

Дізнайтеся більше про те, [як налаштувати Electron Service](/docs/desktop-testing/electron/configuration), [як мокати API Electron](/docs/desktop-testing/electron/api-reference) та [як отримати доступ до API Electron](/docs/desktop-testing/electron/api).