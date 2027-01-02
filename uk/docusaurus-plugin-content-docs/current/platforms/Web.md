---
id: web
title: Веббраузери
description: Налаштування та запуск наскрізних, компонентних, візуальних тестів і тестів доступності WebdriverIO у Chrome, Firefox, Microsoft Edge та Safari.
---

WebdriverIO автоматизує десктопні браузери (Chrome, Chromium, Firefox, Microsoft Edge і Safari) за допомогою стандартних драйверів браузерів. За замовчуванням він намагається відкрити сесію [WebDriver BiDi](/docs/automationProtocols) — двонаправленого наступника класичного протоколу WebDriver. BiDi забезпечує такі функції, як мокування мережевих запитів та емуляція Web API. Щоб відмовитися від нього, встановіть `wdio:enforceWebDriverClassic: true` у ваших capabilities. Вам не потрібно встановлювати драйвери самостійно: вкажіть `browserName`, і WebdriverIO завантажить та запустить відповідний Chromedriver, Geckodriver або Edgedriver. Він також встановлює Chrome, Chromium або Firefox, якщо локальну інсталяцію не знайдено. Microsoft Edge має бути вже встановлений, а Safaridriver постачається разом із macOS. Той самий testrunner також може запускати тести всередині браузера за допомогою Browser Runner. Це охоплює модульні та компонентні тести для React, Vue, Svelte, SolidJS, Preact, Lit і Stencil.

## Швидкий старт {#quick-start}

Створіть каркас проєкту в інтерактивному режимі за допомогою `npm init wdio@latest .`. Передавання `--yes` обирає значення за замовчуванням: Mocha, Chrome та page objects. Щоб налаштувати проєкт вручну, встановіть testrunner, адаптер фреймворку, репортер і `tsx` для TypeScript:

```sh
npm install --save-dev @wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter tsx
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
    specs: ['./test/specs/**/*.ts'],
    maxInstances: 10,
    capabilities: [{
        browserName: 'chrome'
    }, {
        browserName: 'firefox'
    }],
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

```ts title="test/specs/login.e2e.ts"
import { expect, browser, $ } from '@wdio/globals'

describe('My Login application', () => {
    it('should login with valid credentials', async () => {
        await browser.url('https://the-internet.herokuapp.com/login')

        await $('#username').setValue('tomsmith')
        await $('#password').setValue('SuperSecretPassword!')
        await $('button[type="submit"]').click()

        await expect($('#flash')).toBeExisting()
        await expect($('#flash')).toHaveText(
            expect.stringContaining('You logged into a secure area!'))
    })
})
```

```sh
npx wdio run ./wdio.conf.ts
```

Кожна capability отримує власні робочі процеси, тому специфікація запускається і в Chrome, і в Firefox. Інші допустимі значення `browserName`: `chromium`, `msedge` і `safari`. Щоб запустити браузер у headless-режимі, додайте аргументи браузера, наприклад `'goog:chromeOptions': { args: ['headless', 'disable-gpu'] }`. Дивіться [Запуск браузера в headless-режимі](/docs/capabilities#run-browser-headless) для Firefox і Edge; Safari не має headless-режиму.

## Оберіть свій шлях {#choose-your-path}

Наскрізне тестування в різних браузерах:

- [Capabilities](/docs/capabilities): параметри браузера, headless-режим, канали браузерів (Canary, Nightly, Safari Technology Preview) та параметри драйвера `wdio:*`.
- [Бінарні файли драйверів](/docs/driverbinaries): як працює автоматичне налаштування браузера й драйвера та як вказати власні бінарні файли.
- [Протоколи автоматизації](/docs/automationProtocols): WebDriver проти WebDriver BiDi.
- [Команди WebDriver BiDi](/docs/api/webdriverBidi): низькорівневі команди протоколу BiDi, доступні в об'єкті `browser`.
- [Селектори](/docs/selectors): CSS, текстові, ARIA, глибокі (shadow DOM) та React-селектори.
- [Автоматичне очікування](/docs/autowait) і [Тайм-аути](/docs/timeouts): як WebdriverIO очікує на елементи та що можна налаштувати.
- [Multi-remote](/docs/multiremote): керування кількома браузерами в одному тесті, наприклад для чатів або WebRTC-застосунків.

Можливості браузера, що потребують WebDriver BiDi (Chrome, Edge і Firefox; не Safari):

- [Моки та шпигуни запитів](/docs/mocksandspies): перехоплення, зміна або заглушення мережевих запитів за допомогою `browser.mock()`. Дивіться також [об'єкт Mock](/docs/api/mock).
- [Емуляція](/docs/emulation): емуляція геолокації, медіафункцій, user agent, офлайн-стану, локалі, часового поясу, екрана та пристроїв за допомогою `browser.emulate()`.

Компонентне та модульне тестування в реальному браузері:

- [Компонентне тестування](/docs/component-testing): як працює [Browser Runner](/docs/runner#browser-runner) на основі Vite і як його налаштувати.
- Посібники для фреймворків: [React](/docs/component-testing/react), [Vue.js](/docs/component-testing/vue), [Svelte](/docs/component-testing/svelte), [SolidJS](/docs/component-testing/solid), [Preact](/docs/component-testing/preact), [Lit](/docs/component-testing/lit), [Stencil](/docs/component-testing/stencil).
- [Мокування](/docs/component-testing/mocking) та [Покриття](/docs/component-testing/coverage) для компонентних тестів.

Візуальне тестування та тестування доступності:

- [Візуальне тестування](/docs/visual-testing): порівняння зображень екрана, елементів і всієї сторінки за допомогою `@wdio/visual-service`.
- [Знімки](/docs/snapshot): перевірки знімків DOM та об'єктів.
- [Axe Core](/docs/accessibility-testing/axe-core): запуск перевірок доступності Deque axe з ваших тестів.

Масштабування:

- [Selenium Grid](/docs/seleniumgrid), [Хмарні сервіси](/docs/cloudservices) і [Docker](/docs/docker): віддалений запуск браузерів.
- [Шардинг](/docs/sharding): розподіл набору тестів між машинами CI.

Компонентний тест використовує той самий конфігураційний файл з іншим runner. Наприклад, щоб використати пресет React:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: ['browser', {
        preset: 'react'
    }],
    specs: ['./src/**/*.test.tsx'],
    capabilities: [{
        browserName: 'chrome'
    }],
    framework: 'mocha',
    reporters: ['spec']
}
```

Browser Runner потребує `@wdio/browser-runner`. Пресет React також потребує `@vitejs/plugin-react`, а посібники рекомендують `@testing-library/react` для рендерингу. Пресети існують для `vue`, `svelte`, `solid`, `react`, `preact` і `stencil`. Для всього іншого використовуйте `viteConfig`.

## Усунення несправностей {#troubleshooting}

- Chrome не запускається в CI з помилкою "user data directory is already in use" або "DevToolsActivePort file doesn't exist": дивіться [Headless-режим і дисплейні сервери](/docs/headless-and-display-servers#troubleshooting).
- Тести з наведенням курсора або `moveTo()` періодично падають у браузері з графічним інтерфейсом і паралельними воркерами у Windows або під Xvfb у Linux: коли вікно браузера іншого воркера відкривається чи закривається під вказівником ОС, сторінка під ним отримує реальні події миші. Запускайте в headless-режимі за допомогою `wdio run --headless` або аргументів із розділу [Запуск браузера в headless-режимі](/docs/capabilities#run-browser-headless). У Linux цього також дозволяє уникнути [Weston](/docs/headless-and-display-servers#which-display-server-is-used) (`displayServer: 'wayland'`).
- `browser.mock()` або `browser.emulate()` не має ефекту: сесія не використовує WebDriver BiDi. Перевірте свій браузер (Safari не підтримує BiDi), хмарного постачальника та `wdio:enforceWebDriverClassic`.
- Драйвери або браузери не вдається завантажити через проксі: дивіться [Власний хост для завантаження драйверів](/docs/capabilities#custom-driver-download-host) і [Налаштування проксі](/docs/proxy).
- Нестабільні тести: дивіться [Повторний запуск нестабільних тестів](/docs/retry) і [Налагодження](/docs/debugging).

## Наступні кроки {#next-steps}

- Довідник з [Конфігурації](/docs/configuration) для кожного параметра `wdio.conf.ts`.
- [Налаштування TypeScript](/docs/typescript) і [Фреймворки](/docs/frameworks) (Mocha, Jasmine, Cucumber).
- [Патерн Page Object](/docs/pageobjects) для структурування більших наборів тестів.
- [MCP](/docs/mcp), щоб дозволити ШІ-агенту керувати сесією браузера через WebdriverIO.
- Інші платформи: [Мобільні застосунки](/docs/platforms/mobile), [Десктопні застосунки](/docs/platforms/desktop), [Розширення та редактори](/docs/platforms/apps-and-extensions).