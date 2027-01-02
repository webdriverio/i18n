---
id: typescript
title: Налаштування TypeScript
description: "Пишіть тести WebdriverIO на TypeScript за допомогою tsx, налаштуйте tsconfig.json і додайте визначення типів для фреймворків, сервісів та власних команд."
---

Ви можете писати тести з використанням [TypeScript](http://www.typescriptlang.org), щоб отримати автодоповнення та безпеку типів.

Вам знадобиться встановити [`tsx`](https://github.com/privatenumber/tsx) у `devDependencies` за допомогою:

```bash npm2yarn
$ npm install tsx --save-dev
```

WebdriverIO автоматично визначить, чи встановлено ці залежності, і скомпілює вашу конфігурацію та тести. Переконайтеся, що у вас є `tsconfig.json` у тому ж каталозі, що й ваша конфігурація WDIO.

#### Власний TSConfig {#custom-tsconfig}

Якщо вам потрібно вказати інший шлях до `tsconfig.json`, встановіть змінну середовища TSCONFIG_PATH із бажаним шляхом або скористайтеся [налаштуванням tsConfigPath](/docs/configurationfile) у конфігурації wdio.

Також ви можете використати [змінну середовища](https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path) для `tsx`.

#### Власні умови експорту {#custom-export-conditions}

Якщо пакет використовує власну умову в `exports` або `imports` свого `package.json`, наприклад монорепозиторій, який використовує умову `development` для завантаження вихідного коду TypeScript замість зібраного JavaScript, вам потрібно увімкнути цю умову в Node.js під час запуску WebdriverIO. Встановлення `compilerOptions.customConditions` у вашому `tsconfig.json` недостатньо: це налаштовує лише розв'язання типів TypeScript, а [`tsx` не враховує його](https://github.com/privatenumber/tsx/issues/574) під час виконання.

Натомість передайте умову через `NODE_OPTIONS`:

```bash
NODE_OPTIONS="--conditions=development" npx wdio run ./wdio.conf.ts
```

У Windows встановіть змінну за допомогою `$env:NODE_OPTIONS = "--conditions=development"` у PowerShell перед запуском команди або скористайтеся інструментом на кшталт [`cross-env`](https://www.npmjs.com/package/cross-env). Щоб увімкнути більше однієї умови, повторіть прапорець, наприклад `--conditions=development --conditions=custom`. Якщо ви вже встановили `NODE_OPTIONS`, додайте прапорець до наявного значення, а не замінюйте його.

Встановлення змінної в середовищі застосовує умову до файлу `wdio.conf.ts`, усього, що він імпортує, та всіх робочих процесів. Якщо умова потрібна лише вашим тестовим файлам і ви використовуєте Mocha, Jasmine або Cucumber, ви можете натомість встановити її через `runnerEnv` у своїй конфігурації:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    runnerEnv: {
        NODE_OPTIONS: '--conditions=development'
    }
}
```

Зверніть увагу, що `runnerEnv` впливає лише на робочі процеси. Він не впливає на файл конфігурації чи його імпорти, оскільки WebdriverIO має завантажити конфігурацію, перш ніж зможе прочитати `runnerEnv`. Він також не працює з [фреймворком Vitest](vitest-framework): Vitest запускає власні робочі процеси й отримує `runnerEnv` лише після того, як вони запущені, а це запізно для того, щоб Node.js застосував прапорець. В обох випадках встановлюйте `NODE_OPTIONS` під час запуску `wdio`, як показано вище.

Дивіться документацію Node.js про [розв'язання користувацьких умов](https://nodejs.org/api/packages.html#resolving-user-conditions), щоб дізнатися, як умови вибирають експорти пакетів.

#### Перевірка типів {#type-checking}

Зверніть увагу, що `tsx` не підтримує перевірку типів — якщо ви хочете перевіряти типи, вам потрібно робити це окремим кроком за допомогою `tsc`.

## Налаштування фреймворку {#framework-setup}

Ваш `tsconfig.json` повинен містити таке:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types"]
    }
}
```

Будь ласка, уникайте явного імпорту `webdriverio` або `@wdio/sync`.
Типи `WebdriverIO` та `WebDriver` доступні з будь-якого місця після додавання до `types` у `tsconfig.json`. Якщо ви використовуєте додаткові сервіси WebdriverIO, плагіни або пакет автоматизації `devtools`, будь ласка, також додайте їх до списку `types`, оскільки багато з них надають додаткові типи.

## Типи фреймворків {#framework-types}

Залежно від фреймворку, який ви використовуєте, вам потрібно буде додати типи цього фреймворку до властивості types у вашому `tsconfig.json`, а також встановити його визначення типів. Це особливо важливо, якщо ви хочете мати підтримку типів для вбудованої бібліотеки тверджень [`expect-webdriverio`](https://www.npmjs.com/package/expect-webdriverio).

Наприклад, якщо ви вирішите використовувати фреймворк Mocha, вам потрібно встановити `@types/mocha` і додати його так, щоб усі типи були доступні глобально:

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
    {label: 'Cucumber', value: 'cucumber'},
    {label: 'Vitest', value: 'vitest'},
  ]
}>
<TabItem value="mocha">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

</TabItem>
<TabItem value="jasmine">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
    }
}
```

`jasmine` завантажує `@types/jasmine`, що надає `jasmine`, `spyOn` та `expectAsync`. З `@wdio/jasmine-framework` глобальний `expect` повертає `void` для синхронних матчерів Jasmine і `Promise` для матчерів WebdriverIO та асинхронних матчерів Jasmine. `expectAsync` також має матчери WebdriverIO. Експорт `expect` з `expect-webdriverio` зберігає свої матчери Jest.

</TabItem>
<TabItem value="cucumber">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/cucumber-framework"]
    }
}
```

</TabItem>
<TabItem value="vitest">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

</TabItem>
</Tabs>

## Сервіси {#services}

Якщо ви використовуєте сервіси, які додають команди до області видимості браузера, вам також потрібно включити їх у ваш `tsconfig.json`. Наприклад, якщо ви використовуєте `@wdio/lighthouse-service`, переконайтеся, що ви також додали його до `types`, наприклад:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": [
            "node",
            "@wdio/globals/types",
            "@wdio/mocha-framework",
            "@wdio/lighthouse-service"
        ]
    }
}
```

Додавання сервісів і репортерів до вашої конфігурації TypeScript також посилює безпеку типів вашого файлу конфігурації WebdriverIO.

## Визначення типів {#type-definitions}

Під час виконання команд WebdriverIO всі властивості зазвичай типізовані, тож вам не потрібно імпортувати додаткові типи. Однак бувають випадки, коли ви хочете визначити змінні заздалегідь. Щоб забезпечити їхню безпеку типів, ви можете використовувати всі типи, визначені в пакеті [`@wdio/types`](https://www.npmjs.com/package/@wdio/types). Наприклад, якщо ви хочете визначити параметри remote для `webdriverio`, ви можете зробити так:

```ts
import type { Options } from '@wdio/types'

// Ось приклад, коли вам може знадобитися імпортувати типи напряму
const remoteConfig: Options.WebdriverIO = {
    hostname: 'http://localhost',
    port: '4444' // Помилка: тип 'string' не можна призначити типу 'number'.ts(2322)
    capabilities: {
        browserName: 'chrome'
    }
}

// В інших випадках ви можете використовувати простір імен `WebdriverIO`
export const config: WebdriverIO.Config = {
  ...remoteConfig
  // Інші параметри конфігурації
}
```

## Поради та підказки {#tips-and-hints}

### Компіляція та лінтинг {#compile--lint}

Для повної безпеки ви можете дотримуватися найкращих практик: компілюйте свій код за допомогою компілятора TypeScript (запустіть `tsc` або `npx tsc`) і налаштуйте запуск [eslint](https://www.npmjs.com/package/@typescript-eslint/eslint-plugin) на [pre-commit хуку](https://github.com/typicode/husky).