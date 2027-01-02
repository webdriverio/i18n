---
id: typescript
title: Настройка TypeScript
description: "Пишите тесты WebdriverIO на TypeScript с помощью tsx, настройте tsconfig.json и добавьте определения типов для фреймворков, сервисов и пользовательских команд."
---

Вы можете писать тесты на [TypeScript](http://www.typescriptlang.org), чтобы получить автодополнение и типобезопасность.

Вам потребуется установить [`tsx`](https://github.com/privatenumber/tsx) в `devDependencies` с помощью команды:

```bash npm2yarn
$ npm install tsx --save-dev
```

WebdriverIO автоматически определит, установлены ли эти зависимости, и скомпилирует вашу конфигурацию и тесты. Убедитесь, что файл `tsconfig.json` находится в той же директории, что и конфигурация WDIO.

#### Пользовательский TSConfig {#custom-tsconfig}

Если вам нужно указать другой путь к `tsconfig.json`, задайте нужный путь в переменной окружения TSCONFIG_PATH или используйте [настройку tsConfigPath](/docs/configurationfile) в конфигурации wdio.

В качестве альтернативы можно использовать [переменную окружения](https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path) для `tsx`.

#### Пользовательские условия экспорта {#custom-export-conditions}

Если пакет использует пользовательское условие в полях `exports` или `imports` своего `package.json` — например, монорепозиторий, который использует условие `development` для загрузки исходного кода на TypeScript вместо собранного JavaScript, — необходимо включить это условие в Node.js при запуске WebdriverIO. Указать `compilerOptions.customConditions` в `tsconfig.json` недостаточно: эта настройка влияет только на разрешение типов в TypeScript, а [`tsx` не учитывает её](https://github.com/privatenumber/tsx/issues/574) во время выполнения.

Вместо этого передайте условие через `NODE_OPTIONS`:

```bash
NODE_OPTIONS="--conditions=development" npx wdio run ./wdio.conf.ts
```

В Windows задайте переменную командой `$env:NODE_OPTIONS = "--conditions=development"` в PowerShell перед запуском команды или используйте инструмент вроде [`cross-env`](https://www.npmjs.com/package/cross-env). Чтобы включить несколько условий, повторите флаг, например `--conditions=development --conditions=custom`. Если вы уже задали `NODE_OPTIONS`, добавьте флаг к существующему значению, а не заменяйте его.

Установка переменной в окружении применяет условие к файлу `wdio.conf.ts`, ко всему, что он импортирует, и ко всем рабочим процессам. Если условие нужно только вашим тестовым файлам и вы используете Mocha, Jasmine или Cucumber, можно вместо этого задать его через `runnerEnv` в конфигурации:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    runnerEnv: {
        NODE_OPTIONS: '--conditions=development'
    }
}
```

Обратите внимание, что `runnerEnv` влияет только на рабочие процессы. Он не действует на файл конфигурации и его импорты, поскольку WebdriverIO должен загрузить конфигурацию, прежде чем сможет прочитать `runnerEnv`. Он также не работает с [фреймворком Vitest](vitest-framework): Vitest запускает собственные рабочие процессы и получает `runnerEnv` только после их запуска, а это слишком поздно, чтобы Node.js применил флаг. В обоих случаях задавайте `NODE_OPTIONS` при запуске `wdio`, как показано выше.

О том, как условия выбирают экспорты пакетов, читайте в документации Node.js в разделе [разрешение пользовательских условий](https://nodejs.org/api/packages.html#resolving-user-conditions).

#### Проверка типов {#type-checking}

Обратите внимание, что `tsx` не поддерживает проверку типов — если вы хотите проверять типы, это нужно делать отдельным шагом с помощью `tsc`.

## Настройка фреймворка {#framework-setup}

Ваш `tsconfig.json` должен содержать следующее:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types"]
    }
}
```

Пожалуйста, избегайте явного импорта `webdriverio` или `@wdio/sync`.
Типы `WebdriverIO` и `WebDriver` доступны из любого места после добавления в `types` в `tsconfig.json`. Если вы используете дополнительные сервисы WebdriverIO, плагины или пакет автоматизации `devtools`, также добавьте их в список `types`, так как многие из них предоставляют дополнительные типы.

## Типы фреймворков {#framework-types}

В зависимости от используемого фреймворка вам нужно добавить типы этого фреймворка в свойство types файла `tsconfig.json`, а также установить его определения типов. Это особенно важно, если вы хотите получить поддержку типов для встроенной библиотеки утверждений [`expect-webdriverio`](https://www.npmjs.com/package/expect-webdriverio).

Например, если вы решили использовать фреймворк Mocha, нужно установить `@types/mocha` и добавить его следующим образом, чтобы все типы были доступны глобально:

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

`jasmine` загружает `@types/jasmine`, который предоставляет `jasmine`, `spyOn` и `expectAsync`. С `@wdio/jasmine-framework` глобальный `expect` возвращает `void` для синхронных матчеров Jasmine и `Promise` для матчеров WebdriverIO и асинхронных матчеров Jasmine. `expectAsync` также содержит матчеры WebdriverIO. Экспорт `expect` из `expect-webdriverio` сохраняет свои матчеры Jest.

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

## Сервисы {#services}

Если вы используете сервисы, которые добавляют команды в область видимости браузера, их также нужно включить в ваш `tsconfig.json`. Например, если вы используете `@wdio/lighthouse-service`, убедитесь, что вы добавили его и в `types`, например:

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

Добавление сервисов и репортеров в конфигурацию TypeScript также повышает типобезопасность вашего файла конфигурации WebdriverIO.

## Определения типов {#type-definitions}

При выполнении команд WebdriverIO все свойства обычно типизированы, поэтому вам не нужно импортировать дополнительные типы. Однако бывают случаи, когда нужно заранее определить переменные. Чтобы обеспечить их типобезопасность, вы можете использовать все типы, определённые в пакете [`@wdio/types`](https://www.npmjs.com/package/@wdio/types). Например, если вы хотите определить параметры remote для `webdriverio`, можно сделать так:

```ts
import type { Options } from '@wdio/types'

// Пример, когда может понадобиться импортировать типы напрямую
const remoteConfig: Options.WebdriverIO = {
    hostname: 'http://localhost',
    port: '4444' // Ошибка: Type 'string' is not assignable to type 'number'.ts(2322)
    capabilities: {
        browserName: 'chrome'
    }
}

// В других случаях можно использовать пространство имён `WebdriverIO`
export const config: WebdriverIO.Config = {
  ...remoteConfig
  // Другие параметры конфигурации
}
```

## Советы и подсказки {#tips-and-hints}

### Компиляция и линтинг {#compile--lint}

Для полной уверенности рекомендуется следовать лучшим практикам: компилировать код с помощью компилятора TypeScript (запустите `tsc` или `npx tsc`) и запускать [eslint](https://www.npmjs.com/package/@typescript-eslint/eslint-plugin) в [pre-commit хуке](https://github.com/typicode/husky).