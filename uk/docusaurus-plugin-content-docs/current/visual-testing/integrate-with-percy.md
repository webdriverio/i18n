---
id: integrate-with-percy
title: Для вебзастосунків
description: "Інтеграція тестів WebdriverIO для вебзастосунків із BrowserStack Percy для візуального тестування: від створення проєкту до запуску збірок."
---

## Інтегруйте свої тести WebdriverIO з Percy {#integrate-your-webdriverio-tests-with-percy}

Перед інтеграцією ви можете ознайомитися з [навчальним посібником Percy щодо зразкової збірки для WebdriverIO](https://www.browserstack.com/docs/percy/sample-build/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation).
Інтегруйте свої автоматизовані тести WebdriverIO з BrowserStack Percy. Ось огляд кроків інтеграції:

### Крок 1: Створіть проєкт Percy {#step-1-create-a-percy-project}
[Увійдіть](https://percy.io/signup/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation) у Percy. У Percy створіть проєкт типу Web, а потім дайте проєкту назву. Після створення проєкту Percy згенерує токен. Запишіть його. Вам потрібно буде використати його для встановлення змінної середовища на наступному кроці.

Докладніше про створення проєкту дивіться в розділі [Створення проєкту Percy](https://www.browserstack.com/docs/percy/get-started/create-project/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation).

### Крок 2: Встановіть токен проєкту як змінну середовища {#step-2-set-the-project-token-as-an-environment-variable}

Виконайте наведену команду, щоб встановити PERCY_TOKEN як змінну середовища:

```sh
export PERCY_TOKEN="<your token here>"   // macOS or Linux
$Env:PERCY_TOKEN="<your token here>"   // Windows PowerShell
set PERCY_TOKEN="<your token here>"    // Windows CMD
```

### Крок 3: Встановіть залежності Percy {#step-3-install-percy-dependencies}

Встановіть компоненти, необхідні для налаштування середовища інтеграції для вашого набору тестів.

Щоб встановити залежності, виконайте таку команду:

```sh
npm install --save-dev @percy/cli @percy/webdriverio
```

### Крок 4: Оновіть свій тестовий скрипт {#step-4-update-your-test-script}

Імпортуйте бібліотеку Percy, щоб використовувати метод і атрибути, необхідні для створення знімків екрана.
У наведеному нижче прикладі функція percySnapshot() використовується в асинхронному режимі:

```sh
import percySnapshot from '@percy/webdriverio';
describe('webdriver.io page', () => {
  it('should have the right title', async () => {
    await browser.url('https://webdriver.io');
    await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js');
    await percySnapshot('webdriver.io page');
  });
});
```

Під час використання WebdriverIO в [автономному режимі](https://webdriver.io/docs/setuptypes.html/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation) передайте об'єкт browser як перший аргумент функції `percySnapshot`:

```sh
import { remote } from 'webdriverio'

import percySnapshot from '@percy/webdriverio';

const browser = await remote({
  logLevel: 'trace',
  capabilities: {
    browserName: 'chrome'
  }
});

await browser.url('https://duckduckgo.com');
const inputElem = await browser.$('#search_form_input_homepage');
await inputElem.setValue('WebdriverIO');
const submitBtn = await browser.$('#search_button_homepage');
await submitBtn.click();
// об'єкт browser є обов'язковим в автономному режимі
percySnapshot(browser, 'WebdriverIO at DuckDuckGo');
await browser.deleteSession();
```
Аргументи методу snapshot:

```sh
percySnapshot(name[, options])
```
### Автономний режим {#standalone-mode}

```sh
percySnapshot(browser, name[, options])
```

- browser (обов'язковий) - об'єкт browser WebdriverIO
- name (обов'язковий) - назва знімка; має бути унікальною для кожного знімка
- options - див. параметри конфігурації для окремих знімків

Щоб дізнатися більше, дивіться [Знімок Percy](https://www.browserstack.com/docs/percy/take-percy-snapshots/overview/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation).

### Крок 5: Запустіть Percy {#step-5-run-percy}
Запустіть свої тести за допомогою команди `percy exec`, як показано нижче:

Якщо ви не можете використовувати команду `percy:exec` або бажаєте запускати тести за допомогою параметрів запуску IDE, ви можете використовувати команди `percy:exec:start` і `percy:exec:stop`. Щоб дізнатися більше, відвідайте [Запуск Percy](https://www.browserstack.com/docs/percy/integrate/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation).

```sh
percy exec -- wdio wdio.conf.js
```

```sh
[percy] Percy has started!
[percy] Created build #1: https://percy.io/[your-project]
[percy] Running "wdio wdio.conf.js"
...
[...] webdriver.io page
[percy] Snapshot taken "webdriver.io page"
[...]    ✓ should have the right title
...
[percy] Stopping percy...
[percy] Finalized build #1: https://percy.io/[your-project]
[percy] Done!

```

## Відвідайте наступні сторінки для отримання додаткової інформації: {#visit-the-following-pages-for-more-details}
- [Інтеграція тестів WebdriverIO з Percy](https://www.browserstack.com/docs/percy/integrate/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)
- [Сторінка про змінні середовища](https://www.browserstack.com/docs/percy/get-started/set-env-var/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)
- [Інтеграція за допомогою BrowserStack SDK](https://www.browserstack.com/docs/percy/integrate-bstack-sdk/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation), якщо ви використовуєте BrowserStack Automate.


| Ресурс                                                                                                                                                              | Опис                              |
|---------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------|
| [Офіційна документація](https://www.browserstack.com/docs/percy/integrate/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)     | Документація Percy для WebdriverIO |
| [Зразкова збірка - Посібник](https://www.browserstack.com/docs/percy/sample-build/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation) | Посібник Percy для WebdriverIO    |
| [Офіційне відео](https://youtu.be/1Sr_h9_3MI0/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)                                              | Візуальне тестування з Percy      |
| [Блог](https://www.browserstack.com/blog/introducing-visual-reviews-2-0/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)                    | Представляємо Visual Reviews 2.0  |