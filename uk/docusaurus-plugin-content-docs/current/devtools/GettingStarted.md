---
id: getting-started
title: Початок роботи
description: "Встановіть WebdriverIO DevTools і запустіть свій перший тест у живому режимі або режимі трасування, щоб відтворити DOM, знімки екрана, мережевий трафік і вивід консолі."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

WebdriverIO DevTools надає вашим наскрізним (end-to-end) браузерним тестам інтерфейс інструментів розробника для запуску, налагодження та аналізу автоматизації — відтворення DOM, знімки екрана для кожної команди, перехоплення мережевих запитів і виводу консолі, а також відеозаписи сесій. Інструмент працює у двох режимах. **Живий режим** (live mode) відкриває інтерактивну [панель керування](/docs/devtools/dashboard) у вікні браузера під час виконання тестів, тож ви можете спостерігати за ними та перезапускати їх у реальному часі. **Режим трасування** (trace mode) обходиться без інтерфейсу та записує портативний офлайн-[артефакт трасування](/docs/devtools/wdio/trace-mode) (`trace.zip`), який можна пізніше відкрити у програвачі `show-trace` — ідеально для CI. Ця сторінка допоможе швидко розпочати роботу в живому режимі; до режиму трасування — лише одна опція.

## Встановлення та перший запуск {#install--first-run}

Виберіть свій адаптер, встановіть його та додайте мінімальне налаштування, наведене нижче. Запускайте тести як зазвичай — панель DevTools автоматично відкриється в новому вікні браузера.

<Tabs
defaultValue="wdio"
values={[
{label: 'WebdriverIO', value: 'wdio'},
{label: 'Selenium', value: 'selenium'},
{label: 'Nightwatch', value: 'nightwatch'},
{label: 'Python', value: 'python'},
]}
>
<TabItem value="wdio">

Встановіть сервіс:

```sh
npm install @wdio/devtools-service --save-dev
```

Додайте його до конфігурації тестового раннера:

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

Запускайте свої тести WebdriverIO як зазвичай — інтерфейс DevTools відкриється автоматично, і візуалізація тестів почнеться одразу.

</TabItem>
<TabItem value="selenium">

Працює з Mocha, Jest, Cucumber або звичайним скриптом `node` — плагін автоматично визначає раннер. Встановіть його:

```bash
npm install @wdio/selenium-devtools
```

Додайте один імпорт і один виклик `configure` на початку тестового файлу (приклад для Mocha):

```js
// tests/example.test.js
import { Builder, By, until } from 'selenium-webdriver'
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('smoke test', function () {
  let driver

  before(async function () {
    driver = await new Builder().forBrowser('chrome').build()
  })

  after(async function () {
    if (driver) {
      await driver.quit()
    }
  })

  it('loads example.com', async function () {
    await driver.get('https://example.com')
    await driver.wait(until.elementLocated(By.css('h1')), 10000)
  })
})
```

Запустіть його — інтерфейс DevTools відкриється в новому вікні Chrome:

```bash
mocha --timeout 60000 tests/example.test.js
```

Налаштування для Jest, Cucumber і звичайного Node дивіться на [сторінці Selenium](/docs/devtools/selenium).

</TabItem>
<TabItem value="nightwatch">

Встановіть адаптер:

```bash
npm install @wdio/nightwatch-devtools
```

Підключіть його до конфігурації Nightwatch через `globals` — змінювати тестові файли не потрібно:

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // Потрібно для перехоплення мережевих запитів
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

Запускайте тести як зазвичай — інтерфейс DevTools відкриється автоматично:

```bash
nightwatch
```

Налаштування для Cucumber/BDD дивіться на [сторінці Nightwatch](/docs/devtools/nightwatch).

</TabItem>
<TabItem value="python">

Потрібні Python 3.10+, `selenium>=4.44` і Node.js 22.23.4+, 24.22.1+ або 26.15.1+ у `PATH` (бекенд панелі керування — це Node-застосунок). Встановіть адаптер, а потім одноразово бекенд:

```bash
pip install selenium-devtools-py
selenium-devtools install-backend
```

У pytest нічого не потрібно додавати до тестових файлів. Увімкніть перехоплення за допомогою прапорця:

```bash
pytest --devtools tests/          # жива панель керування
pytest --devtools-trace tests/    # натомість записати архів трасування
```

Інформацію про звичайні скрипти, параметри ini та змінні середовища дивіться на вкладках Python на [сторінці Selenium](/docs/devtools/selenium).

</TabItem>
</Tabs>

## Наступні кроки {#next-steps}

- **Налагодження тесту, що не проходить**: покрокові посібники для [WebdriverIO](/docs/devtools/debug-webdriverio-tests), [Selenium](/docs/devtools/debug-selenium-tests) і [Nightwatch](/docs/devtools/debug-nightwatch-tests) — на вашому комп'ютері та в CI.
- **[Режим трасування](/docs/devtools/wdio/trace-mode)** — встановіть `mode: 'trace'`, щоб обійтися без інтерфейсу та створити портативний офлайн-артефакт трасування для CI.
- **[Довідник із конфігурації](/docs/devtools/reference)**: усі параметри для всіх адаптерів.
- **[Мобільне тестування](/docs/devtools/mobile)**: запис сесій Appium.
- **Фреймворки** — повні посібники для кожного адаптера: [WebdriverIO](/docs/devtools/wdio), [Selenium](/docs/devtools/selenium), [Nightwatch](/docs/devtools/nightwatch).