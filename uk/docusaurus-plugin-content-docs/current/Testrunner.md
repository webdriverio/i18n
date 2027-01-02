---
id: testrunner
title: Testrunner
description: "Встановіть WDIO testrunner з @wdio/cli і використовуйте його команди config, run, install, repl та session для налаштування й запуску наборів тестів."
---

WebdriverIO testrunner запускає ваш набір тестів на основі конфігураційного файлу. Він запускає один воркер на кожну capability, підключає ваш фреймворк, сервіси та репортери і виконує специфікації паралельно. Використовуйте його для кожного тестового проєкту; [автономний режим](/docs/setuptypes) використовуйте лише тоді, коли вбудовуєте WebdriverIO у власні інструменти.

Testrunner постачається в пакеті `@wdio/cli`:

```sh npm2yarn
npm install --save-dev @wdio/cli
```

`npx wdio` запускає той самий CLI, навіть якщо `@wdio/cli` ще не встановлено. npm встановлює пакет [`wdio`](https://www.npmjs.com/package/wdio) без scope, і цей пакет запускає `@wdio/cli`.

Щоб налаштувати новий проєкт, запустіть майстер конфігурації. Він поставить кілька запитань, встановить пакети та створить `wdio.conf.ts`:

```sh
npx wdio config
```

Потім запустіть тести:

```sh
npx wdio run wdio.conf.ts
```

`run` — це команда за замовчуванням, тому `npx wdio wdio.conf.ts` робить те саме. У ваших специфікаціях імпортуйте сесію з `@wdio/globals`:

```ts title="test/specs/example.e2e.ts"
import { browser, $, expect } from '@wdio/globals'

describe('webdriver.io', () => {
    it('has a title', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle(expect.stringContaining('WebdriverIO'))
    })
})
```

Усі параметри `wdio.conf.ts` описано в розділі [Конфігураційний файл](/docs/configurationfile).

## Команди {#commands}

```sh
$ npx wdio --help

wdio [command]

Commands:
  wdio config                           Initialize WebdriverIO and setup
                                        configuration in your current project.
  wdio install <type> <name>            Add a `reporter`, `service`, or
                                        `framework` to your WebdriverIO project.
  wdio repl [option] [capabilities]     Run WebDriver session in command line
  wdio run <configPath>                 Run your WDIO configuration file to
                                        initialize your tests. (default)
  wdio session [action..]               Drive a browser, mobile app or desktop
                                        app from the shell

Options:
  --help     Show help                                                 [boolean]
  --version  Show version number                                       [boolean]
```

Кожна команда виводить власні параметри за допомогою `--help`, наприклад `npx wdio run --help`.

### `wdio config` {#wdio-config}

Команда `config` запускає майстер конфігурації та створює `wdio.conf.ts` (або `wdio.conf.js`) на основі ваших відповідей.

```sh
npx wdio config
```

Передайте `--yes`, щоб використати значення за замовчуванням (Mocha, Chrome та page objects) без запитань. Для кожного запитання майстра також є прапорець, тож ви можете відповісти на деякі або всі з них у командному рядку:

```sh
npx wdio config --yes --framework cucumber --no-typescript --reporters spec,junit
```

Параметри:

```
-y, --yes      will fill in all config defaults without prompting
                                                      [boolean] [default: false]
-t, --npmTag   define NPM tag to use for WebdriverIO related packages
                                                    [string] [default: "latest"]
    --help     Show help, including a flag for every wizard question   [boolean]
```

Майстер встановлює пакети за допомогою того менеджера пакетів, яким його запущено: `pnpm wdio config` використовує pnpm, `yarn wdio config` використовує Yarn, а `npx` використовує npm.

`npx wdio config --help` виводить перелік прапорців майстра та значень, які вони приймають. Прапорець для запитання, яке майстер не ставить для вашого налаштування, спричиняє помилку, так само як і значення, якого майстер не пропонує. Приклади дивіться в розділі [Відповіді на запитання майстра за допомогою прапорців](/docs/gettingstarted#answer-the-wizard-with-flags).

### `wdio run` {#wdio-run}

> Це команда за замовчуванням для запуску вашої конфігурації.

Команда `run` завантажує ваш конфігураційний файл і запускає тести. Параметри командного рядка перевизначають відповідні параметри в конфігураційному файлі.

```sh
npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts
```

Параметри:

```
    --watch            Run WebdriverIO in watch mode                   [boolean]
-h, --hostname         automation driver host address                   [string]
-p, --port             automation driver port                           [number]
    --path             path to WebDriver endpoints (default "/")        [string]
-u, --user             username if using a cloud service as automation backend
                                                                        [string]
-k, --key              corresponding access key to the user             [string]
-l, --logLevel         level of logging verbosity
                [choices: "trace", "debug", "info", "warn", "error", "silent"]
    --bail             stop test runner after specific amount of tests have
                       failed                                           [number]
    --globalTimeout    stop test runner after the run took this many
                       milliseconds, still running onComplete hooks     [number]
    --baseUrl          shorten url command calls by setting a base url  [string]
-w, --waitforTimeout   timeout for all waitForXXX commands              [number]
-s, --updateSnapshots  update DOM, image or test snapshots              [string]
-f, --framework        defines the framework (Mocha, Jasmine or Cucumber) to
                       run the specs                                    [string]
-r, --reporters        reporters to print out the results on stdout      [array]
    --suite            overwrites the specs attribute and runs the defined
                       suite                                             [array]
    --spec             run only a certain spec file or wildcard - overrides
                       specs piped from stdin                            [array]
    --exclude          exclude certain spec file or wildcard from the test run
                       - overrides exclude piped from stdin              [array]
    --repeat           Repeat specific specs and/or suites N times      [number]
    --mochaOpts        Mocha options
    --jasmineOpts      Jasmine options
    --cucumberOpts     Cucumber options
    --coverage         Enable coverage for browser runner
    --headless         run all browser instances in headless mode, overrides
                       capability settings in wdio.conf.js             [boolean]
    --shard            Shard tests and execute only the selected shard.
                       Specify in the one-based form like `--shard x/y`, where
                       x is the current and y the total shard.
    --cpuProf          Enable Node.js CPU profiling for worker processes
                       (--cpu-prof)                                    [boolean]
    --heapProf         Enable Node.js heap profiling for worker processes
                       (--heap-prof)                                   [boolean]
    --debug            Pause failing tests and browser.debug() in an agent
                       session. Only `agent` is supported
                                                   [string] [choices: "agent"]
    --tsConfigPath     custom path for `tsconfig.json`                  [string]
```

Приклади:

```sh
# запустити один набір
npx wdio run wdio.conf.ts --suite login

# запустити перший із чотирьох шардів, наприклад у CI-матриці
npx wdio run wdio.conf.ts --shard 1/4

# запустити всі браузери в headless-режимі або примусово ввімкнути режим з інтерфейсом
npx wdio run wdio.conf.ts --headless
npx wdio run wdio.conf.ts --headless=false

# задати параметри фреймворку через крапкову нотацію
npx wdio run wdio.conf.ts --mochaOpts.timeout 60000

# запустити сценарій Cucumber за номером рядка
npx wdio run wdio.conf.ts --spec ./features/login.feature:5

# використати власний tsconfig.json
npx wdio run wdio.conf.ts --tsConfigPath=./configs/bdd-tsconfig.json

# призупиняти тести, що падають, і browser.debug(), щоб агент-асистент міг їх дослідити
npx wdio run wdio.conf.ts --debug=agent
```

`--tsConfigPath` перевизначає налаштування [`tsConfigPath`](/docs/configurationfile) у вашій конфігурації. Про те, як WebdriverIO компілює ваші специфікації за допомогою `tsx`, читайте в розділі [TypeScript](/docs/typescript).

### `wdio install` {#wdio-install}

Команда `install` додає репортер, сервіс, фреймворк, плагін або ранер до наявного проєкту. Вона встановлює пакет, додає його до вашого `package.json` і оновлює конфігураційний файл.

```sh
npx wdio install service sauce        # встановлює @wdio/sauce-service
npx wdio install reporter dot         # встановлює @wdio/dot-reporter
npx wdio install framework mocha      # встановлює @wdio/mocha-framework
```

Пакети встановлюються за допомогою того менеджера пакетів, яким запущено команду, тож `pnpm wdio install reporter dot` встановлює через pnpm, а `yarn wdio install reporter dot` — через Yarn. `npx` і прямі виклики використовують npm.

Якщо ваш конфігураційний файл не є `wdio.conf.(js|ts|cjs|mjs)` у поточній теці, вкажіть його розташування:

```sh
npx wdio install service sauce --config="./path/to/wdio.conf.ts"
```

`npx wdio install --help` виводить кожен підтримуваний пакет разом з його назвою в npm.

#### Список підтримуваних сервісів {#list-of-supported-services}

```
visual, ai, vite, nuxt, firefox-profile, gmail, sauce, testingbot,
browserstack, lighthouse, vscode, electron, tauri, tauri-plugin, dioxus,
appium, camera, eslinter, lambdatest, tvlabs, zafira-listener, reportportal,
docker, ui5, wiremock, ng-apimock, slack, cucumber-viewport-logger, intercept,
novus-visual-regression, rerun, winappdriver, ywinappdriver, performancetotal,
cleanuptotal, aws-device-farm, ms-teams, tesults, azure-devops, google-chat,
qmate-service, robonut, qunit, roku, obsidian, null-driver
```

#### Список підтримуваних репортерів {#list-of-supported-reporters}

```
spec, dot, junit, allure, sumologic, concise, json, reportportal, video,
cucumberjs-json, mochawesome, timeline, html, slack, teamcity, delta,
testrail, light, jsonhtml
```

#### Список підтримуваних фреймворків {#list-of-supported-frameworks}

```
mocha, jasmine, cucumber
```

#### Список підтримуваних плагінів і ранерів {#list-of-supported-plugins-and-runners}

```
plugin: wait-for, harness, testing-library
runner: local, browser
```

### `wdio repl` {#wdio-repl}

Команда `repl` запускає сесію WebDriver і відкриває інтерактивну консоль, де можна виконувати команди WebdriverIO. Використовуйте її, щоб випробувати селектори й команди без написання специфікації. Докладніше читайте в розділі [Інтерфейс REPL](/docs/repl).

Запустити локальний Chrome:

```sh
npx wdio repl chrome
```

Запустити в хмарі Sauce Labs:

```sh
npx wdio repl chrome --user $SAUCE_USERNAME --key $SAUCE_ACCESS_KEY
```

Використати capability з вашого конфігураційного файлу за індексом або за її multi-remote назвою:

```sh
npx wdio repl ./wdio.conf.ts 0 -p 9515
```

Під'єднатися до запущеної [`wdio session`](/docs/session) замість запуску нового браузера:

```sh
npx wdio repl --session default
```

`repl` приймає параметри з'єднання [команди run](#wdio-run) (`--hostname`, `--port`, `--path`, `--user`, `--key`, `--logLevel`, ...) та наведені нижче мобільні параметри. Використовуйте довгі форми `--user` і `--udid`: `-u` є коротким псевдонімом для обох.

```
-v, --platformVersion  Version of OS for mobile devices                 [string]
-d, --deviceName       Device name for mobile devices                   [string]
    --udid             UDID of real mobile devices                      [string]
-s, --session          Attach to a running `wdio session` instead of starting a
                       browser                                          [string]
```

### `wdio session` {#wdio-session}

Команда `session` керує браузером, мобільним або десктопним застосунком з оболонки — одна команда на виклик. Її створено для агентів-асистентів для програмування: вони відкривають сесію, роблять знімки, клацають і вводять текст, а потім експортують свої дії як тест. Робочий процес описано в розділі [wdio session](/docs/session), а всі дії — в розділі [Команди wdio session](/docs/session-commands).

```sh
npx wdio session --help
```

## Наступні кроки {#next-steps}

- [Конфігураційний файл](/docs/configurationfile): усі параметри `wdio.conf.ts`
- [Початок роботи](/docs/gettingstarted): налаштування проєкту за допомогою майстра
- [Інтерфейс REPL](/docs/repl): інтерактивне налагодження команд
- [wdio session](/docs/session): керування браузером з оболонки або через агента