---
id: vscode-extensions
title: Тестування розширень VS Code
description: "Тестуйте розширення VS Code наскрізно в десктопній IDE або як веб-розширення за допомогою WebdriverIO та сервісу VS Code."
---

WebdriverIO дозволяє безперешкодно тестувати ваші розширення для [VS Code](https://code.visualstudio.com/) наскрізно в десктопній IDE VS Code або як веб-розширення. Вам потрібно лише вказати шлях до вашого розширення, а фреймворк зробить усе інше. Завдяки [`wdio-vscode-service`](https://www.npmjs.com/package/wdio-vscode-service) про все подбано, і навіть більше:

- 🏗️ Встановлення VSCode (стабільної версії, версії insiders або вказаної версії)
- ⬇️ Завантаження Chromedriver, що відповідає заданій версії VSCode
- 🚀 Надає вам доступ до VSCode API з ваших тестів
- 🖥️ Запуск VSCode з користувацькими налаштуваннями (включаючи підтримку VSCode на Ubuntu, MacOS та Windows)
- 🌐 Або запуск VSCode із сервера, щоб до нього можна було отримати доступ з будь-якого браузера для тестування веб-розширень
- 📔 Ініціалізація об'єктів сторінок (page objects) з локаторами, що відповідають вашій версії VSCode

## Початок роботи {#getting-started}

Щоб створити новий проєкт WebdriverIO, виконайте:

```sh
npm create wdio@latest ./
```

Майстер встановлення проведе вас через увесь процес. Обов'язково виберіть _"VS Code Extension Testing"_, коли вас запитають, який тип тестування ви хочете виконувати, а потім просто залиште значення за замовчуванням або змініть їх відповідно до своїх уподобань.

## Приклад конфігурації {#example-configuration}

Щоб використовувати сервіс, вам потрібно додати `vscode` до списку сервісів, за бажанням разом з об'єктом конфігурації. Це змусить WebdriverIO завантажити вказані бінарні файли VSCode та відповідну версію Chromedriver:

```js
// wdio.conf.ts
export const config = {
    outputDir: 'trace',
    // ...
    capabilities: [{
        browserName: 'vscode',
        browserVersion: '1.71.0', // "insiders" or "stable" for latest VSCode version
        'wdio:vscodeOptions': {
            extensionPath: __dirname,
            userSettings: {
                "editor.fontSize": 14
            }
        }
    }],
    services: ['vscode'],
    /**
     * optionally you can define the path WebdriverIO stores all
     * VSCode and Chromedriver binaries, e.g.:
     * services: [['vscode', { cachePath: __dirname }]]
     */
    // ...
};
```

Якщо ви визначите `wdio:vscodeOptions` з будь-яким іншим значенням `browserName`, окрім `vscode`, наприклад `chrome`, сервіс запустить розширення як веб-розширення. Якщо ви тестуєте в Chrome, додатковий сервіс драйвера не потрібен, наприклад:

```js
// wdio.conf.ts
export const config = {
    outputDir: 'trace',
    // ...
    capabilities: [{
        browserName: 'chrome',
        'wdio:vscodeOptions': {
            extensionPath: __dirname
        }
    }],
    services: ['vscode'],
    // ...
};
```

_Примітка:_ під час тестування веб-розширень як `browserVersion` можна вибрати лише `stable` або `insiders`.

### Налаштування TypeScript {#typescript-setup}

У вашому `tsconfig.json` обов'язково додайте `wdio-vscode-service` до списку типів:

```json
{
    "compilerOptions": {
        "types": [
            "node",
            "webdriverio/async",
            "@wdio/mocha-framework",
            "expect-webdriverio",
            "wdio-vscode-service"
        ],
        "target": "es2020",
        "moduleResolution": "node16"
    }
}
```

## Використання {#usage}

Потім ви можете використовувати метод `getWorkbench` для доступу до об'єктів сторінок з локаторами, що відповідають бажаній версії VSCode:

```ts
describe('WDIO VSCode Service', () => {
    it('should be able to load VSCode', async () => {
        const workbench = await browser.getWorkbench()
        expect(await workbench.getTitleBar().getTitle())
            .toBe('[Extension Development Host] - README.md - wdio-vscode-service - Visual Studio Code')
    })
})
```

Звідти ви можете отримати доступ до всіх об'єктів сторінок, використовуючи відповідні методи об'єктів сторінок. Дізнайтеся більше про всі доступні об'єкти сторінок та їхні методи в [документації з об'єктів сторінок](https://webdriverio-community.github.io/wdio-vscode-service/).

### Доступ до VSCode API {#accessing-vscode-apis}

Якщо ви бажаєте виконати певну автоматизацію через [VSCode API](https://code.visualstudio.com/api/references/vscode-api), ви можете зробити це, запускаючи віддалені команди за допомогою спеціальної команди `executeWorkbench`. Ця команда дозволяє віддалено виконувати код з вашого тесту всередині середовища VSCode і надає доступ до VSCode API. Ви можете передавати довільні параметри у функцію, які потім будуть передані у функцію. Об'єкт `vscode` завжди передається як перший аргумент, за яким ідуть параметри зовнішньої функції. Зверніть увагу, що ви не можете отримати доступ до змінних поза областю видимості функції, оскільки колбек виконується віддалено. Ось приклад:

```ts
const workbench = await browser.getWorkbench()
await browser.executeWorkbench((vscode, param1, param2) => {
    vscode.window.showInformationMessage(`I am an ${param1} ${param2}!`)
}, 'API', 'call')

const notifs = await workbench.getNotifications()
console.log(await notifs[0].getMessage()) // outputs: "I am an API call!"
```

Повну документацію з об'єктів сторінок дивіться в [документації](https://webdriverio-community.github.io/wdio-vscode-service/modules.html). Різноманітні приклади використання ви можете знайти в [наборі тестів цього проєкту](https://github.com/webdriverio-community/wdio-vscode-service/blob/main/test/specs).

## Додаткова інформація {#more-information}

Ви можете дізнатися більше про те, як налаштувати [`wdio-vscode-service`](https://www.npmjs.com/package/wdio-vscode-service) та як створювати власні об'єкти сторінок, у [документації сервісу](/docs/wdio-vscode-service). Ви також можете переглянути доповідь [Крістіана Бромана](https://twitter.com/bromann) на тему [_Testing Complex VSCode Extensions With the Power of Web Standards_](https://www.youtube.com/watch?v=PhGNTioBUiU):

<LiteYouTubeEmbed
    id="PhGNTioBUiU"
    title="Testing Complex VSCode Extensions With the Power of Web Standards"
/>