---
id: custommatchers
title: Користувацькі матчери
description: "Реєстрація користувацьких матчерів для браузера та елементів за допомогою expect.extend і додавання для них типів TypeScript."
---

WebdriverIO використовує бібліотеку тверджень [`expect`](https://webdriver.io/docs/api/expect-webdriverio) у стилі Jest, яка має спеціальні можливості та користувацькі матчери, призначені для запуску вебтестів і мобільних тестів. Хоча бібліотека матчерів велика, вона, звісно, не охоплює всіх можливих ситуацій. Тому існуючі матчери можна розширити власними, визначеними вами.

:::warning

Хоча наразі немає різниці в тому, як визначаються матчери, специфічні для об'єкта [`browser`](/docs/api/browser) чи екземпляра [елемента](/docs/api/element), це, безумовно, може змінитися в майбутньому. Слідкуйте за [`webdriverio/expect-webdriverio#1408`](https://github.com/webdriverio/expect-webdriverio/issues/1408), щоб отримувати додаткову інформацію про цю розробку.

:::

:::info Jasmine

У фреймворку Jasmine викликайте `expect.extend` у файлі специфікації або в хуку `before` до запуску тестів. Матчери стають асинхронними матчерами Jasmine, тому використовуйте з ними `await`. Матчер з іменем синхронного матчера Jasmine виконується лише для значень WebdriverIO, так само як і матчери WebdriverIO. Користувацькі асиметричні матчери (`expect.myMatcher()`) недоступні. Ви також можете використовувати `jasmine.addMatchers` для синхронного матчера або `jasmine.addAsyncMatchers` для асинхронного матчера, див. [посібник Jasmine з користувацьких матчерів](https://jasmine.github.io/tutorials/custom_matchers).

:::

## Користувацькі матчери для браузера {#custom-browser-matchers}

Щоб зареєструвати користувацький матчер для браузера, викличте `extend` на об'єкті `expect` безпосередньо у файлі специфікації або, наприклад, у хуку `before` у вашому `wdio.conf.js`:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e719632df8f241f923c8d9301aab6bccee5cb109/customMatchers/example.ts#L3-L18
```

Як показано в прикладі, функція матчера приймає очікуваний об'єкт, наприклад об'єкт браузера або елемента, як перший параметр, а очікуване значення — як другий. Потім ви можете використовувати матчер так:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e719632df8f241f923c8d9301aab6bccee5cb109/customMatchers/example.ts#L50-L52
```

## Користувацькі матчери для елементів {#custom-element-matchers}

Матчери для елементів нічим не відрізняються від користувацьких матчерів для браузера. Ось приклад того, як створити користувацький матчер для перевірки aria-label елемента:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e719632df8f241f923c8d9301aab6bccee5cb109/customMatchers/example.ts#L20-L38
```

Це дозволяє викликати твердження так:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e719632df8f241f923c8d9301aab6bccee5cb109/customMatchers/example.ts#L54-L57
```

## Підтримка TypeScript {#typescript-support}

Якщо ви використовуєте TypeScript, потрібен ще один крок, щоб забезпечити типобезпеку ваших користувацьких матчерів. Розширивши інтерфейс `Matcher` своїми користувацькими матчерами, ви позбудетеся всіх проблем із типами:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e719632df8f241f923c8d9301aab6bccee5cb109/customMatchers/example.ts#L40-L47
```

Якщо ви створили користувацький [асиметричний матчер](https://jestjs.io/docs/expect#expectextendmatchers), ви можете аналогічно розширити типи `expect` таким чином:

```ts
declare global {
  namespace ExpectWebdriverIO {
    interface AsymmetricMatchers {
      myCustomMatcher(value: string): ExpectWebdriverIO.PartialMatcher<string>;
    }
  }
}
```