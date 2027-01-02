---
id: getting-started
title: Начало работы
description: "Установите WebdriverIO DevTools и запустите свой первый тест в режиме live или trace, чтобы воспроизвести DOM, скриншоты, сетевую активность и вывод консоли."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

WebdriverIO DevTools предоставляет вашим сквозным (end-to-end) браузерным тестам интерфейс инструментов разработчика для запуска, отладки и анализа автоматизации — воспроизведение DOM, скриншоты для каждой команды, захват сетевой активности и консоли, а также запись сессий (screencast). Инструмент работает в двух режимах. **Live mode** открывает интерактивную [панель управления](/docs/devtools/dashboard) в окне браузера во время выполнения тестов, позволяя наблюдать за ними и перезапускать их в реальном времени. **Trace mode** обходится без интерфейса и записывает переносимый офлайн-[артефакт трассировки](/docs/devtools/wdio/trace-mode) (`trace.zip`), который можно позже открыть в плеере `show-trace`, — идеально для CI. Эта страница поможет вам быстро начать работу в режиме live; для режима trace достаточно изменить одну опцию.

## Установка и первый запуск {#install--first-run}

Выберите адаптер, установите его и добавьте минимальную настройку, приведённую ниже. Запустите тесты как обычно — панель DevTools автоматически откроется в новом окне браузера.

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

Установите сервис:

```sh
npm install @wdio/devtools-service --save-dev
```

Добавьте его в конфигурацию test runner:

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

Запустите тесты WebdriverIO как обычно — интерфейс DevTools откроется автоматически, и визуализация тестов начнётся сразу же.

</TabItem>
<TabItem value="selenium">

Работает с Mocha, Jest, Cucumber или обычным скриптом `node` — плагин автоматически определяет test runner. Установите его:

```bash
npm install @wdio/selenium-devtools
```

Добавьте один импорт и один вызов `configure` в начало тестового файла (пример для Mocha):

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

Запустите его — интерфейс DevTools откроется в новом окне Chrome:

```bash
mocha --timeout 60000 tests/example.test.js
```

Настройку для Jest, Cucumber и обычного Node смотрите на [странице Selenium](/docs/devtools/selenium).

</TabItem>
<TabItem value="nightwatch">

Установите адаптер:

```bash
npm install @wdio/nightwatch-devtools
```

Подключите его в конфигурации Nightwatch через `globals` — изменять тестовые файлы не нужно:

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // Требуется для захвата сетевых запросов
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

Запустите тесты как обычно — интерфейс DevTools откроется автоматически:

```bash
nightwatch
```

Настройку для Cucumber/BDD смотрите на [странице Nightwatch](/docs/devtools/nightwatch).

</TabItem>
<TabItem value="python">

Требуются Python 3.10+, `selenium>=4.44` и Node.js 22.23.4+, 24.22.1+ или 26.15.1+ в `PATH` (бэкенд панели управления — это Node-приложение). Установите адаптер, а затем один раз установите бэкенд:

```bash
pip install selenium-devtools-py
selenium-devtools install-backend
```

При использовании pytest ничего добавлять в тестовые файлы не нужно. Включите захват с помощью флага:

```bash
pytest --devtools tests/          # панель управления в реальном времени
pytest --devtools-trace tests/    # вместо этого записать архив трассировки
```

Информацию об обычных скриптах, параметрах ini и переменных окружения смотрите на вкладках Python на [странице Selenium](/docs/devtools/selenium).

</TabItem>
</Tabs>

## Дальнейшие шаги {#next-steps}

- **Отладка упавшего теста**: пошаговые руководства для [WebdriverIO](/docs/devtools/debug-webdriverio-tests), [Selenium](/docs/devtools/debug-selenium-tests) и [Nightwatch](/docs/devtools/debug-nightwatch-tests) — на вашем компьютере и в CI.
- **[Trace Mode](/docs/devtools/wdio/trace-mode)** — установите `mode: 'trace'`, чтобы обойтись без интерфейса и получить переносимый офлайн-артефакт трассировки для CI.
- **[Справочник по конфигурации](/docs/devtools/reference)**: все параметры для всех адаптеров.
- **[Мобильное тестирование](/docs/devtools/mobile)**: захват сессий Appium.
- **Фреймворки** — полные руководства для каждого адаптера: [WebdriverIO](/docs/devtools/wdio), [Selenium](/docs/devtools/selenium), [Nightwatch](/docs/devtools/nightwatch).