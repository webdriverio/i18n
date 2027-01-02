---
id: record
title: Запис тестів
description: "Записуйте сценарії користувача за допомогою Chrome DevTools Recorder та експортуйте їх як тести WebdriverIO."
---

Chrome DevTools має панель _Recorder_, яка дозволяє користувачам записувати та відтворювати автоматизовані кроки в Chrome. Ці кроки можна [експортувати в тести WebdriverIO за допомогою розширення](https://chrome.google.com/webstore/detail/webdriverio-chrome-record/pllimkccefnbmghgcikpjkmmcadeddfn?hl=en), що робить написання тестів дуже простим.

## Що таке Chrome DevTools Recorder {#what-is-chrome-devtools-recorder}

[Chrome DevTools Recorder](https://developer.chrome.com/docs/devtools/recorder/) — це інструмент, який дозволяє записувати та відтворювати дії тесту безпосередньо в браузері, а також експортувати їх у форматі JSON (або експортувати їх як e2e-тест) і вимірювати продуктивність тестів.

Інструмент простий у використанні, і оскільки він вбудований у браузер, нам зручно не перемикати контекст і не мати справи зі сторонніми інструментами.

## Як записати тест за допомогою Chrome DevTools Recorder {#how-to-record-a-test-with-chrome-devtools-recorder}

Якщо у вас остання версія Chrome, Recorder вже встановлений і доступний для використання. Просто відкрийте будь-який вебсайт, клацніть правою кнопкою миші та виберіть _"Inspect"_. У DevTools ви можете відкрити Recorder, натиснувши `CMD/Control` + `Shift` + `p` і ввівши _"Show Recorder"_.

![Chrome DevTools Recorder](/img/recorder/recorder.png)

Щоб почати запис сценарію користувача, натисніть _"Start new recording"_, дайте назву своєму тесту, а потім використовуйте браузер для запису тесту:

![Chrome DevTools Recorder](/img/recorder/demo.gif)

Наступний крок — натисніть _"Replay"_, щоб перевірити, чи запис був успішним і чи виконує він те, що ви хотіли. Якщо все гаразд, натисніть на іконку [експорту](https://developer.chrome.com/docs/devtools/recorder/reference/#recorder-extension) та виберіть _"Export as a WebdriverIO Test Script"_:

Опція _"Export as a WebdriverIO Test Script"_ доступна лише після встановлення розширення [WebdriverIO Chrome Recorder](https://chrome.google.com/webstore/detail/webdriverio-chrome-record/pllimkccefnbmghgcikpjkmmcadeddfn).


![Chrome DevTools Recorder](/img/recorder/export.gif)

Ось і все!

## Експорт запису {#export-recording}

Якщо ви експортували сценарій як тестовий скрипт WebdriverIO, буде завантажено скрипт, який ви можете скопіювати та вставити у свій набір тестів. Наприклад, наведений вище запис виглядає так:

```ts
describe("My WebdriverIO Test", function () {
  it("tests My WebdriverIO Test", function () {
    await browser.setWindowSize(1026, 688)
    await browser.url("https://webdriver.io/")
    await browser.$("#__docusaurus > div.main-wrapper > header > div").click()
    await browser.$("#__docusaurus > nav > div.navbar__inner > div:nth-child(1) > a:nth-child(3)").click()rec
    await browser.$("#__docusaurus > div.main-wrapper.docs-wrapper.docs-doc-page > div > aside > div > nav > ul > li:nth-child(4) > div > a").click()
    await browser.$("#__docusaurus > div.main-wrapper.docs-wrapper.docs-doc-page > div > aside > div > nav > ul > li:nth-child(4) > ul > li:nth-child(2) > a").click()
    await browser.$("#__docusaurus > nav > div.navbar__inner > div.navbar__items.navbar__items--right > div.searchBox_qEbK > button > span.DocSearch-Button-Container > span").click()
    await browser.$("#docsearch-input").setValue("click")
    await browser.$("#docsearch-item-0 > a > div > div.DocSearch-Hit-content-wrapper > span").click()
  });
});
```

Обов'язково перегляньте деякі локатори та за потреби замініть їх на більш надійні [типи селекторів](/docs/selectors). Ви також можете експортувати сценарій як JSON-файл і використати пакет [`@wdio/chrome-recorder`](https://github.com/webdriverio/chrome-recorder), щоб перетворити його на повноцінний тестовий скрипт.

## Наступні кроки {#next-steps}

Ви можете використовувати цей підхід для легкого створення тестів для своїх застосунків. Chrome DevTools Recorder має різні додаткові можливості, наприклад:

- [Імітація повільної мережі](https://developer.chrome.com/docs/devtools/recorder/#simulate-slow-network) або
- [Вимірювання продуктивності ваших тестів](https://developer.chrome.com/docs/devtools/recorder/#measure)

Обов'язково ознайомтеся з їхньою [документацією](https://developer.chrome.com/docs/devtools/recorder).