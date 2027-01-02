---
id: web-extensions
title: Тестування веброзширень
description: "Завантаження веброзширення в Chrome або Firefox для сесії WebdriverIO, зокрема встановлення та видалення через BiDi посеред сесії."
---

WebdriverIO — ідеальний інструмент для автоматизації браузера. Веброзширення є частиною браузера, і їх можна автоматизувати так само. Якщо ваше веброзширення використовує контент-скрипти для виконання JavaScript на вебсайтах або пропонує спливне модальне вікно, ви можете запустити для нього e2e-тест за допомогою WebdriverIO.

Завантажте розширення перед першою навігацією за допомогою налаштування capabilities, описаного нижче. Щоб встановити та видалити розширення посеред сесії [WebDriver BiDi](https://w3c.github.io/webdriver-bidi/#module-webExtension), використовуйте [`installExtension`](/docs/api/browser/installExtension) та [`uninstallExtension`](/docs/api/browser/uninstallExtension).

## Завантаження веброзширення в браузер {#loading-a-web-extension-into-the-browser}

Першим кроком ми маємо завантажити тестоване розширення в браузер як частину нашої сесії. Для Chrome і Firefox це працює по-різному.

:::info

У цій документації не розглядаються веброзширення Safari, оскільки їхня підтримка значно відстає, а попит з боку користувачів невисокий. Safari також не має сесії WebDriver BiDi, тому [`installExtension`](/docs/api/browser/installExtension) не охоплює Safari. Якщо ви створюєте веброзширення для Safari, будь ласка, [створіть issue](https://github.com/webdriverio/webdriverio/issues/new?assignees=&labels=Docs+%F0%9F%93%96%2CNeeds+Triaging+%E2%8F%B3&template=documentation.yml&title=%5B%F0%9F%93%96+Docs%5D%3A+%3Ctitle%3E) та долучіться до додавання цієї інформації сюди.

:::

### Chrome {#chrome}

Завантажити веброзширення в Chrome можна, передавши рядок `crx`-файлу в кодуванні `base64` або вказавши шлях до теки веброзширення. Найпростіше — зробити останнє, визначивши capabilities для Chrome таким чином:

```js wdio.conf.js
import path from 'node:path'
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))

export const config = {
    // ...
    capabilities: [{
        browserName,
        'goog:chromeOptions': {
            // за умови, що ваш wdio.conf.js знаходиться в кореневій теці, а скомпільовані
            // файли веброзширення розташовані в теці `./dist`
            args: [`--load-extension=${path.join(__dirname, '..', '..', 'dist')}`]
        }
    }]
}
```

:::info

Якщо ви автоматизуєте інший браузер, ніж Chrome, наприклад Brave, Edge або Opera, цілком імовірно, що параметри браузера збігатимуться з наведеним вище прикладом, лише з іншою назвою capability, наприклад `ms:edgeOptions`.

:::

Якщо ви компілюєте своє розширення у файл `.crx`, використовуючи, наприклад, NPM-пакет [crx](https://www.npmjs.com/package/crx), ви також можете додати зібране розширення так:

```js wdio.conf.js
import path from 'node:path'
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))
const extPath = path.join(__dirname, `web-extension-chrome.crx`)
const chromeExtension = (await fs.readFile(extPath)).toString('base64')

export const config = {
    // ...
    capabilities: [{
        browserName,
        'goog:chromeOptions': {
            extensions: [chromeExtension]
        }
    }]
}
```

### Firefox {#firefox}

Щоб створити профіль Firefox, який містить розширення, ви можете скористатися [Firefox Profile Service](/docs/firefox-profile-service) для відповідного налаштування сесії. Однак ви можете зіткнутися з проблемами, коли ваше локально розроблене розширення не вдається завантажити через проблеми з підписом. У такому разі ви також можете завантажити розширення в хуку `before` за допомогою команди [`installAddOn`](/docs/api/gecko#installaddon), наприклад:

```js wdio.conf.js
import path from 'node:path'
import url from 'node:url'

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))
const extensionPath = path.resolve(__dirname, `web-extension.xpi`)

export const config = {
    // ...
    before: async (capabilities) => {
        const browserName = (capabilities as WebdriverIO.Capabilities).browserName
        if (browserName === 'firefox') {
            const extension = await fs.readFile(extensionPath)
            await browser.installAddOn(extension.toString('base64'), true)
        }
    }
}
```

Для створення файлу `.xpi` рекомендується використовувати NPM-пакет [`web-ext`](https://www.npmjs.com/package/web-ext). Ви можете зібрати своє розширення за допомогою такої команди:

```sh
npx web-ext build -s dist/ -a . -n web-extension-firefox.xpi
```

## Встановлення розширення під час сесії {#install-an-extension-during-the-session}

Починаючи з v10, [`browser.installExtension`](/docs/api/browser/installExtension) та [`browser.uninstallExtension`](/docs/api/browser/uninstallExtension) встановлюють веброзширення посеред сесії WebDriver BiDi і повертають його id. Використовуйте їх, коли розширення не повинно бути присутнім під час запуску, або коли той самий тест встановлює його, перевіряє його роботу та видаляє.

Налаштування capabilities та `installAddOn`, описані вище, залишаються способом завантаження розширення перед першою навігацією. `installExtension` їх не замінює. `browser.webExtensionInstall` та `browser.webExtensionUninstall` залишаються доступними, якщо ви хочете самостійно сформувати [payload згідно зі специфікацією](https://w3c.github.io/webdriver-bidi/#command-webExtension-install).

```ts title="test/specs/extension.e2e.ts"
import path from 'node:path'
import url from 'node:url'
import { browser, expect } from '@wdio/globals'

const extensionPath = path.resolve(
    path.dirname(url.fileURLToPath(import.meta.url)),
    '../../dist'
)

describe('web extension', () => {
    it('installs and removes the extension', async () => {
        const extensionId = await browser.installExtension(extensionPath)
        expect(extensionId).not.toEqual('')

        await browser.url('https://webdriver.io')
        await browser.uninstallExtension(extensionId)
    })
})
```

`installExtension` приймає три типи вхідних даних:

| Вхідні дані | Payload, що надсилається браузеру |
| --- | --- |
| Шлях до теки | `{ type: 'path', path }` після `path.resolve`. Браузер повинен мати змогу прочитати цю теку. |
| Шлях до `.zip`, `.xpi` або `.crx` | `{ type: 'archivePath', path }` після `path.resolve`. |
| `{ base64: string }` | `{ type: 'base64', value }`. Байти архіву. Будь-який інший об'єкт відхиляється. |

Шлях у вигляді рядка завжди розв'язується на стороні test runner. У віддаленій сесії — з хостом, відмінним від `localhost`, `127.0.0.1` або `::1`, або з хмарними `user` та `key` — цей шлях не є шляхом на машині браузера. Команда зчитує архів або пакує теку в zip у пам'яті та надсилає `base64`. Вам не потрібно самостійно розгалужувати логіку для локальних і віддалених сесій. Локальні сесії надсилають `path` або `archivePath` і не зчитують байти.

Вказуйте теку на корінь розширення — теку, що містить `manifest.json`.

Сесія повинна підтримувати WebDriver BiDi. Класична сесія викидає помилку `installExtension requires a WebDriver BiDi session (webExtension.install)`. Браузер, який реалізує BiDi, але не цей модуль, завершує команду з помилкою `unsupported operation` (або `unknown command`, якщо модуль відсутній). Пошкоджений архів спричиняє помилку `invalid web extension`. Видалення id, невідомого браузеру, завершується помилкою `no such web extension`.

`uninstallExtension` приймає рядок id, який повернула `installExtension`.

### Chromium {#chromium}

Chrome та Edge реалізують `webExtension.install`, але тримають його вимкненим, доки ви не запустите браузер з `--enable-unsafe-extension-debugging` та `--remote-debugging-pipe`. Chrome 136 і новіші версії також вимагають `--user-data-dir`, коли встановлено `--remote-debugging-pipe`. Без цих аргументів команда завершується помилкою `unknown error - Method not available`.

`--remote-debugging-pipe` — це канал між драйвером і браузером. Сесія BiDi, як і раніше, використовує `webSocketUrl`.

```ts title="wdio.conf.ts"
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wdio-chrome-'))

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
            args: [
                '--enable-unsafe-extension-debugging',
                '--remote-debugging-pipe',
                `--user-data-dir=${userDataDir}`
            ]
        }
    }]
}
```

Для Edge використовуйте `ms:edgeOptions`. Firefox завантажує розширення у звичайній сесії BiDi і не потребує цих аргументів.

## Поради та хитрощі {#tips--tricks}

Наступний розділ містить набір корисних порад і хитрощів, які можуть допомогти під час тестування веброзширення.

### Тестування спливного модального вікна в Chrome {#test-popup-modal-in-chrome}

Якщо ви визначили запис `default_popup` для browser action у [маніфесті розширення](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/browser_action), ви можете протестувати цю HTML-сторінку безпосередньо, оскільки натискання на іконку розширення у верхній панелі браузера не спрацює. Натомість вам потрібно відкрити HTML-файл спливного вікна безпосередньо.

У Chrome це працює шляхом отримання ID розширення та відкриття сторінки спливного вікна через `browser.url('...')`. Поведінка на цій сторінці буде такою ж, як і в спливному вікні. Для цього ми рекомендуємо написати таку користувацьку команду:

```ts customCommand.ts
export async function openExtensionPopup (this: WebdriverIO.Browser, extensionName: string, popupUrl = 'index.html') {
  if ((this.capabilities as WebdriverIO.Capabilities).browserName !== 'chrome') {
    throw new Error('This command only works with Chrome')
  }
  await this.url('chrome://extensions/')

  const extensions = await this.$$('extensions-item')
  const extension = await extensions.find(async (ext) => (
    await ext.$('#name').getText()) === extensionName
  )

  if (!extension) {
    const installedExtensions = await extensions.map((ext) => ext.$('#name').getText())
    throw new Error(`Couldn't find extension "${extensionName}", available installed extensions are "${installedExtensions.join('", "')}"`)
  }

  const extId = await extension.getAttribute('id')
  await this.url(`chrome-extension://${extId}/popup/${popupUrl}`)
}

declare global {
  namespace WebdriverIO {
      interface Browser {
        openExtensionPopup: typeof openExtensionPopup
      }
  }
}
```

У своєму `wdio.conf.js` ви можете імпортувати цей файл і зареєструвати користувацьку команду в хуку `before`, наприклад:

```ts wdio.conf.ts
import { browser } from '@wdio/globals'

import { openExtensionPopup } from './support/customCommands'

export const config: WebdriverIO.Config = {
  // ...
  before: () => {
    browser.addCommand('openExtensionPopup', openExtensionPopup)
  }
}
```

Тепер у своєму тесті ви можете отримати доступ до сторінки спливного вікна так:

```ts
await browser.openExtensionPopup('My Web Extension')
```