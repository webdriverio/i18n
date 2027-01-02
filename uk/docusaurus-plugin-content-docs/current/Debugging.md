---
id: debugging
title: Налагодження
description: "Налагоджуйте тести WebdriverIO за допомогою browser.debug, відтворення невдалих запусків у DevTools, точок зупину у VS Code або WebStorm, стратегій для нестабільних тестів, а також профілювання CPU та купи."
---

Налагодження стає значно складнішим, коли кілька процесів запускають десятки тестів у кількох браузерах.

<iframe width="560" height="315" src="https://www.youtube.com/embed/_bw_VWn5IzU" frameborder="0" allowFullScreen></iframe>

Для початку надзвичайно корисно обмежити паралелізм, встановивши `maxInstances` на `1`, і вибрати лише ті специфікації та браузери, які потрібно налагодити.

У `wdio.conf`:

```js
export const config = {
    // ...
    maxInstances: 1,
    specs: [
        '**/myspec.spec.js'
    ],
    capabilities: [{
        browserName: 'firefox'
    }],
    // ...
}
```

## Команда Debug {#the-debug-command}

У багатьох випадках ви можете використати [`browser.debug()`](/docs/api/browser/debug), щоб призупинити тест і дослідити браузер.

Ваш інтерфейс командного рядка також перейде в режим REPL. Цей режим дозволяє експериментувати з командами та елементами на сторінці. У режимі REPL ви маєте доступ до об'єкта `browser`&mdash;або функцій `$` і `$$`&mdash;так само, як і у своїх тестах.

Під час використання `browser.debug()` вам, найімовірніше, доведеться збільшити тайм-аут тестового раннера, щоб він не позначив тест як невдалий через надто довге виконання. Наприклад:

У `wdio.conf`:

```js
jasmineOpts: {
    defaultTimeoutInterval: (24 * 60 * 60 * 1000)
}
```

Дивіться [тайм-аути](timeouts), щоб дізнатися більше про те, як це зробити в інших фреймворках.

Щоб продовжити виконання тестів після налагодження, скористайтеся в оболонці комбінацією клавіш `^C` або командою `.exit`.

### Пауза для агента програмування (`--debug=agent`) {#pause-for-a-coding-agent---debugagent}

`wdio run --debug=agent` збільшує тайм-аут фреймворку до 24 годин і призупиняє воркер, коли специфікація викликає `await browser.debug()` або коли тест завершується невдачею. Під час запуску виводиться рядок на кшталт:

```text
Paused in cart.e2e.ts › adds a blue t-shirt. Inspect with `wdio session -s debug-0-0 snapshot`, continue with `wdio session -s debug-0-0 resume`.
```

Досліджуйте призупинений браузер за допомогою [`wdio session`](/docs/session/debug) (`snapshot`, `exec`, …), а потім виконайте `wdio session -s debug-0-0 resume`, щоб продовжити. `wdio session -s debug-0-0 close` завершує призупинений тест невдачею з повідомленням `Session closed from wdio session`. Назва сесії — `debug-<cid>` (`debug-0-0` для першого воркера). Решту цього робочого процесу описано в розділі [WebdriverIO Session](/docs/session).

## Відтворення невдалого тесту за допомогою DevTools {#replay-a-failed-test-with-devtools}

`browser.debug()` призупиняє тест, який ще виконується. Щоб з'ясувати, чому тест уже завершився невдачею, зокрема той, що падає лише в CI, [WebdriverIO DevTools](/docs/devtools) записує сторінку, знімок екрана, мережеві запити та вивід консолі для кожної команди, тож згодом ви можете покроково переглянути запуск. Встановіть `@wdio/devtools-service`, додайте `'devtools'` до `services` у `wdio.conf`, запустіть невдалу специфікацію та виберіть невдалу команду на панелі. У CI режим трасування зберігає файл для відтворення кожного невдалого тесту.

Посібник [Налагодження тестів WebdriverIO](/docs/devtools/debug-webdriverio-tests) розглядає тест, що падає на вашому комп'ютері, тест, що падає лише в CI, і нестабільний тест. Те саме працює і для тестів [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript та Python) і [Nightwatch](/docs/devtools/debug-nightwatch-tests).

## Динамічна конфігурація {#dynamic-configuration}

Зверніть увагу, що `wdio.conf.js` може містити Javascript. Оскільки ви, ймовірно, не захочете назавжди змінювати значення тайм-ауту на 1 день, часто буває корисно змінювати ці налаштування з командного рядка за допомогою змінної середовища.

Використовуючи цей прийом, ви можете динамічно змінювати конфігурацію:

```js
const debug = process.env.DEBUG
const defaultCapabilities = ...
const defaultTimeoutInterval = ...
const defaultSpecs = ...

export const config = {
    // ...
    maxInstances: debug ? 1 : 100,
    capabilities: debug ? [{ browserName: 'chrome' }] : defaultCapabilities,
    execArgv: debug ? ['--inspect'] : [],
    jasmineOpts: {
      defaultTimeoutInterval: debug ? (24 * 60 * 60 * 1000) : defaultTimeoutInterval
    }
    // ...
}
```

Потім ви можете додати перед командою `wdio` прапорець `debug`:

```
$ DEBUG=true npx wdio wdio.conf.js --spec ./tests/e2e/myspec.test.js
```

...і налагоджувати свій файл специфікації за допомогою DevTools!

## Налагодження за допомогою Visual Studio Code (VSCode) {#debugging-with-visual-studio-code-vscode}

Якщо ви хочете налагоджувати тести з точками зупину в останній версії VSCode, у вас є два варіанти запуску налагоджувача, з яких варіант 1 є найпростішим:
 1. автоматичне під'єднання налагоджувача
 2. під'єднання налагоджувача за допомогою файлу конфігурації

### Перемикання автоматичного під'єднання у VSCode {#vscode-toggle-auto-attach}

Ви можете автоматично під'єднати налагоджувач, виконавши такі кроки у VSCode:
 - Натисніть CMD + Shift + P (Linux і Macos) або CTRL + Shift + P (Windows)
 - Введіть "attach" у поле введення
 - Виберіть "Debug: Toggle Auto Attach"
 - Виберіть "Only With Flag"

 Ось і все! Тепер, коли ви запускаєте тести (пам'ятайте, що у вашій конфігурації має бути встановлений прапорець --inspect, як показано раніше), налагоджувач автоматично запуститься та зупиниться на першій точці зупину, якої досягне.

### Файл конфігурації VSCode {#vscode-configuration-file}

Можна запускати всі або вибрані файли специфікацій. Конфігурації налагодження потрібно додати до `.vscode/launch.json`; щоб налагодити вибрану специфікацію, додайте таку конфігурацію:
```
{
    "name": "run select spec",
    "type": "node",
    "request": "launch",
    "args": ["wdio.conf.js", "--spec", "${file}"],
    "cwd": "${workspaceFolder}",
    "autoAttachChildProcesses": true,
    "program": "${workspaceRoot}/node_modules/@wdio/cli/bin/wdio.js",
    "console": "integratedTerminal",
    "skipFiles": [
        "${workspaceFolder}/node_modules/**/*.js",
        "${workspaceFolder}/lib/**/*.js",
        "<node_internals>/**/*.js"
    ]
},
```

Щоб запустити всі файли специфікацій, видаліть `"--spec", "${file}"` з `"args"`

Приклад: [.vscode/launch.json](https://github.com/mgrybyk/webdriverio-devtools/blob/master/.vscode/launch.json)

Додаткова інформація: https://code.visualstudio.com/docs/nodejs/nodejs-debugging

## Динамічний Repl з Atom {#dynamic-repl-with-atom}

Якщо ви хакер [Atom](https://atom.io/), можете спробувати [`wdio-repl`](https://github.com/kurtharriger/wdio-repl) від [@kurtharriger](https://github.com/kurtharriger) — динамічний repl, що дозволяє виконувати окремі рядки коду в Atom. Перегляньте [це](https://www.youtube.com/watch?v=kdM05ChhLQE) відео на YouTube, щоб побачити демонстрацію.

## Налагодження за допомогою WebStorm / Intellij {#debugging-with-webstorm--intellij}
Ви можете створити конфігурацію налагодження node.js ось так:
![Screenshot from 2021-05-29 17-33-33](https://user-images.githubusercontent.com/18728354/120088460-81844c00-c0a5-11eb-916b-50f21c8472a8.png)
Перегляньте це [відео на YouTube](https://www.youtube.com/watch?v=Qcqnmle6Wu8), щоб дізнатися більше про те, як створити конфігурацію.

## Налагодження нестабільних тестів {#debugging-flaky-tests}

Нестабільні тести може бути дуже важко налагоджувати, тож ось кілька порад, як спробувати відтворити локально нестабільний результат, отриманий у вашому CI.

### Порівняння невдалого запуску з успішним {#compare-a-failed-run-with-a-passing-one}
Функція DevTools [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) зберігає невдалий запуск, повторно запускає тест і зіставляє два запуски команда за командою, разом із їхньою мережевою активністю та консоллю, тож перше місце, де вони відрізняються, підсвічується. Дивіться [Налагодження нестабільного тесту](/docs/devtools/debug-webdriverio-tests#debug-a-flaky-test).

### Мережа {#network}
Щоб налагодити нестабільність, пов'язану з мережею, використовуйте команду [throttleNetwork](https://webdriver.io/docs/api/browser/throttleNetwork).
```js
await browser.throttleNetwork('Regular3G')
```

### Швидкість рендерингу {#rendering-speed}
Щоб налагодити нестабільність, пов'язану зі швидкістю пристрою, використовуйте команду [throttleCPU](https://webdriver.io/docs/api/browser/throttleCPU).
Це змусить ваші сторінки рендеритися повільніше, що може бути спричинено багатьма чинниками, наприклад запуском кількох процесів у вашому CI, які можуть сповільнювати ваші тести.
```js
await browser.throttleCPU(4)
```

### Швидкість виконання тестів {#test-execution-speed}

Якщо здається, що на ваші тести це не впливає, можливо, WebdriverIO працює швидше, ніж оновлюється фронтенд-фреймворк / браузер. Це трапляється під час використання синхронних перевірок, оскільки WebdriverIO вже не має можливості повторити ці перевірки. Ось кілька прикладів коду, який може зламатися через це:
```js
expect(elementList.length).toEqual(7) // list might not be populated at the time of the assertion
expect(await elem.getText()).toEqual('this button was clicked 3 times') // text might not be updated yet at the time of assertion resulting in an error ("this button was clicked 2 times" does not match the expected "this button was clicked 3 times")
expect(await elem.isDisplayed()).toBe(true) // might not be displayed yet
```
Щоб розв'язати цю проблему, слід використовувати асинхронні перевірки. Наведені вище приклади виглядатимуть так:
```js
await expect(elementList).toBeElementsArrayOfSize(7)
await expect(elem).toHaveText('this button was clicked 3 times')
await expect(elem).toBeDisplayed()
```
З цими перевірками WebdriverIO автоматично чекатиме, доки умова не виконається. Під час перевірки тексту це означає, що елемент має існувати, а текст має дорівнювати очікуваному значенню.
Докладніше про це ми розповідаємо в нашому [Посібнику з найкращих практик](https://webdriver.io/docs/bestpractices#use-the-built-in-assertions).

## Профілювання продуктивності {#performance-profiling}

WebdriverIO дозволяє знімати профілі продуктивності ваших тестів, щоб виявляти вузькі місця у виконанні тестів або витоки пам'яті. Для цього використовуються вбудовані можливості профілювання Node.js.

### Профілювання CPU {#cpu-profiling}

Щоб зняти профіль CPU, ви можете використати прапорець CLI `--cpu-prof` або встановити `cpuProf: true` у своїй конфігурації.

```bash
npx wdio run wdio.conf.js --cpu-prof
```

Це створить файл `.cpuprofile` у каталозі `./profiles` (за замовчуванням) для кожного процесу-воркера. Ви можете завантажити цей файл у **Chrome DevTools > Performance > Load Profile**, щоб проаналізувати виконання.

### Профілювання купи {#heap-profiling}

Щоб зняти профіль купи, використовуйте прапорець CLI `--heap-prof` або встановіть `heapProf: true` у своїй конфігурації.

```bash
npx wdio run wdio.conf.js --heap-prof
```

Це створює файл `.heapprofile` у каталозі `./profiles` (використовується вибірковий профайлер купи). Ви можете завантажити його в **Chrome DevTools > Memory > Load**, щоб проаналізувати використання пам'яті.

### Метрики часу {#timing-metrics}

Коли профілювання ввімкнено, WebdriverIO також автоматично записує в журнал метрики часу для етапів підготовки, виконання та завершення вашого тесту, допомагаючи зрозуміти, на що витрачається час.

```
📊 Performance Metrics:
────────────────────────────────────────
  Setup:     1.25s
  Execution: 3.42s
  Teardown:  0.15s
```