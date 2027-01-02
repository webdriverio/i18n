---
id: apps-and-extensions
title: Розширення та редактори
description: Завантажте розширення браузера або розширення VS Code у сесію WebdriverIO та протестуйте його наскрізно.
---

WebdriverIO тестує розширення браузерів і розширення редакторів, завантажуючи їх у реальну хост-програму. Браузерні (веб) розширення працюють у Chrome або Firefox. Ви завантажуєте їх через можливості (capabilities) браузера: `--load-extension` або base64 `.crx` через `goog:chromeOptions` у Chrome, або `browser.installAddOn()` для `.xpi` у Firefox. У сесії WebDriver BiDi ви також можете встановити та видалити розширення посеред сесії за допомогою `browser.installExtension()` та `browser.uninstallExtension()`. Safari не має сесії BiDi, тому ця команда не охоплює Safari. Після цього ви тестуєте контент-скрипти та сторінки спливаючих вікон за допомогою звичайних команд WebDriver. Розширення VS Code тестуються за допомогою спільнотного [`wdio-vscode-service`](/docs/wdio-vscode-service). Він завантажує VS Code (stable, insiders або конкретну версію) і відповідний Chromedriver, а потім запускає VS Code з вашим розширенням і користувацькими налаштуваннями. Об'єкти сторінок (page objects) для робочої області доступні через `browser.getWorkbench()`, а `browser.executeWorkbench()` виконує код через VS Code API. Цей самий сервіс також може запускати VS Code у браузері для тестування веб-розширень. Для плагінів Obsidian також існує спільнотний сервіс.

## Швидкий старт {#quick-start}

Спочатку встановіть testrunner і підтримку TypeScript:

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

### Розширення Chrome {#chrome-extension}

Зберіть своє розширення в папку (тут `./dist`) і завантажте його за допомогою аргументу Chrome `--load-extension`:

```ts title="wdio.conf.ts"
import path from 'node:path'
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))

export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
            args: [`--load-extension=${path.join(__dirname, 'dist')}`]
        }
    }],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/extension.e2e.ts"
import { expect, browser, $ } from '@wdio/globals'

describe('My Web Extension', () => {
    it('should inject its content script', async () => {
        await browser.url('https://webdriver.io')
        // замініть на елемент, який ваш контент-скрипт додає на сторінку
        await expect($('#my-extension-root')).toBeExisting()
    })
})
```

Натискання на іконку розширення на панелі інструментів не працює. Щоб протестувати `default_popup`, знайдіть id розширення на `chrome://extensions/` і відкрийте `chrome-extension://<id>/<popup>.html` за допомогою `browser.url()`. У [посібнику з веб-розширень](/docs/extension-testing/web-extensions#test-popup-modal-in-chrome) є готова користувацька команда `openExtensionPopup` для цього.

### Розширення VS Code {#vs-code-extension}

```sh
npm install --save-dev wdio-vscode-service
```

Додайте `"wdio-vscode-service"` до масиву `types` у `tsconfig.json`.

```ts title="wdio.conf.ts"
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))

export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        browserName: 'vscode',
        browserVersion: 'stable', // також можливо: "insiders" або конкретна версія, напр. "1.80.0"
        'wdio:vscodeOptions': {
            // вказує на каталог, де розташований package.json розширення
            extensionPath: __dirname,
            userSettings: {
                'editor.fontSize': 14
            }
        }
    }],
    services: ['vscode'],
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/vscode.e2e.ts"
import { browser, expect } from '@wdio/globals'

describe('VS Code Extension Testing', () => {
    it('should be able to load VSCode', async () => {
        const workbench = await browser.getWorkbench()
        expect(await workbench.getTitleBar().getTitle())
            .toContain('[Extension Development Host]')
    })
})
```

Щоб протестувати розширення як веб-розширення VS Code, встановіть `browserName: 'chrome'` і залиште `wdio:vscodeOptions`. У цьому режимі `browserVersion` може бути лише `stable` або `insiders`. Команда `npm create wdio@latest ./` з вибором "VS Code Extension Testing" згенерує це налаштування за вас.

## Оберіть свій шлях {#choose-your-path}

- [Тестування веб-розширень](/docs/extension-testing/web-extensions): завантаження розширень у Chrome (папка або `.crx`) і Firefox (`.xpi` через [`installAddOn`](/docs/api/gecko#installaddon)), або встановлення та видалення розширення посеред сесії за допомогою [`installExtension`](/docs/api/browser/installExtension). Веб-розширення Safari не охоплюються.
- [Firefox Profile Service](/docs/firefox-profile-service): створення профілю Firefox, що містить розширення.
- [Тестування розширень VS Code](/docs/extension-testing/vscode-extensions): конфігурація, налаштування TypeScript, об'єкти сторінок робочої області та `executeWorkbench`.
- [VS Code Service](/docs/wdio-vscode-service): усі опції сервісу, як-от `cachePath`, і як писати власні об'єкти сторінок.
- [Obsidian Plugin Testing Service](/docs/wdio-obsidian-service): спільнотний сервіс, який тестує плагіни Obsidian на різних версіях Obsidian у Windows, macOS, Linux та Android.
- [Користувацькі команди](/docs/customcommands): оформлюйте допоміжні функції, як-от `openExtensionPopup`, для повторного використання.

Тести веб-розширень виконуються у звичайній сесії Chrome або Firefox, тому все, що описано на сторінці [Веб-браузери](/docs/platforms/web), також застосовується, зокрема селектори, мокування мережі та візуальне тестування.

## Усунення несправностей {#troubleshooting}

- Firefox відмовляється приймати локально зібране розширення через підпис: встановіть його в хуку `before` за допомогою `browser.installAddOn(extension.toString('base64'), true)` замість використання профілю. Зберіть `.xpi` за допомогою `npx web-ext build`.
- Використання Edge, Brave або Opera замість Chrome: ті самі аргументи зазвичай працюють із відповідною можливістю опцій цього браузера, напр. `ms:edgeOptions`.
- Бінарні файли VS Code і Chromedriver завантажуються в каталог кешу. Щоб керувати місцем їх зберігання, напр. для кешування в CI, встановіть `services: [['vscode', { cachePath: __dirname }]]`.
- TypeScript не може знайти `getWorkbench` або `executeWorkbench`: додайте `wdio-vscode-service` до `compilerOptions.types`.

## Наступні кроки {#next-steps}

- Довідник [Конфігурація](/docs/configuration) для кожної опції `wdio.conf.ts`.
- [Electron](/docs/desktop-testing/electron) для тестування повноцінних десктопних застосунків на основі Chromium.
- Інші платформи: [Веб-браузери](/docs/platforms/web), [Мобільні застосунки](/docs/platforms/mobile), [Десктопні застосунки](/docs/platforms/desktop).