---
id: debugging
title: Отладка
description: "Отладка тестов WebdriverIO с помощью browser.debug, воспроизведение неудачных запусков в DevTools, точки останова в VS Code или WebStorm, стратегии для нестабильных тестов, а также профилирование CPU и кучи."
---

Отладка становится значительно сложнее, когда несколько процессов запускают десятки тестов в нескольких браузерах.

<iframe width="560" height="315" src="https://www.youtube.com/embed/_bw_VWn5IzU" frameborder="0" allowFullScreen></iframe>

Для начала крайне полезно ограничить параллелизм, установив `maxInstances` в `1`, и выбрать только те спецификации и браузеры, которые нужно отладить.

В `wdio.conf`:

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

Во многих случаях вы можете использовать [`browser.debug()`](/docs/api/browser/debug), чтобы приостановить тест и исследовать браузер.

Ваш интерфейс командной строки также переключится в режим REPL. Этот режим позволяет экспериментировать с командами и элементами на странице. В режиме REPL вы можете обращаться к объекту `browser`&mdash;или функциям `$` и `$$`&mdash;так же, как в своих тестах.

При использовании `browser.debug()` вам, скорее всего, потребуется увеличить таймаут тест-раннера, чтобы он не помечал тест как проваленный из-за слишком долгого выполнения. Например:

В `wdio.conf`:

```js
jasmineOpts: {
    defaultTimeoutInterval: (24 * 60 * 60 * 1000)
}
```

Подробнее о том, как сделать это в других фреймворках, смотрите в разделе [таймауты](timeouts).

Чтобы продолжить выполнение тестов после отладки, используйте в оболочке сочетание клавиш `^C` или команду `.exit`.

### Пауза для агента-программиста (`--debug=agent`) {#pause-for-a-coding-agent---debugagent}

`wdio run --debug=agent` увеличивает таймаут фреймворка до 24 часов и приостанавливает воркер, когда спецификация вызывает `await browser.debug()` или когда тест завершается неудачей. При запуске выводится строка вида:

```text
Paused in cart.e2e.ts › adds a blue t-shirt. Inspect with `wdio session -s debug-0-0 snapshot`, continue with `wdio session -s debug-0-0 resume`.
```

Исследуйте приостановленный браузер с помощью [`wdio session`](/docs/session/debug) (`snapshot`, `exec`, …), затем выполните `wdio session -s debug-0-0 resume`, чтобы продолжить. `wdio session -s debug-0-0 close` завершает приостановленный тест с ошибкой `Session closed from wdio session`. Имя сессии имеет вид `debug-<cid>` (`debug-0-0` для первого воркера). Остальная часть этого рабочего процесса описана в разделе [WebdriverIO Session](/docs/session).

## Воспроизведение неудачного теста с помощью DevTools {#replay-a-failed-test-with-devtools}

`browser.debug()` приостанавливает тест, который ещё выполняется. Чтобы выяснить, почему тест уже завершился неудачей, в том числе если он падает только в CI, [WebdriverIO DevTools](/docs/devtools) записывает для каждой команды страницу, скриншот, сетевые запросы и вывод консоли, чтобы впоследствии можно было пошагово пройти по запуску. Установите `@wdio/devtools-service`, добавьте `'devtools'` в `services` в `wdio.conf`, запустите падающую спецификацию и выберите неудавшуюся команду на панели. В CI режим трассировки сохраняет воспроизводимый файл для каждого упавшего теста.

Руководство [Отладка тестов WebdriverIO](/docs/devtools/debug-webdriverio-tests) разбирает тест, падающий на вашей машине, тест, падающий только в CI, и нестабильный тест. То же самое работает для тестов [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript и Python) и [Nightwatch](/docs/devtools/debug-nightwatch-tests).

## Динамическая конфигурация {#dynamic-configuration}

Обратите внимание, что `wdio.conf.js` может содержать JavaScript. Поскольку вы, вероятно, не хотите навсегда менять значение таймаута на 1 день, часто бывает полезно изменять эти настройки из командной строки с помощью переменной окружения.

С помощью этого приёма можно динамически изменять конфигурацию:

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

Затем вы можете добавить флаг `debug` перед командой `wdio`:

```
$ DEBUG=true npx wdio wdio.conf.js --spec ./tests/e2e/myspec.test.js
```

...и отлаживать файл спецификации с помощью DevTools!

## Отладка с помощью Visual Studio Code (VSCode) {#debugging-with-visual-studio-code-vscode}

Если вы хотите отлаживать тесты с точками останова в последней версии VSCode, у вас есть два способа запустить отладчик, из которых способ 1 — самый простой:
 1. автоматическое подключение отладчика
 2. подключение отладчика с помощью файла конфигурации

### VSCode Toggle Auto Attach {#vscode-toggle-auto-attach}

Вы можете автоматически подключить отладчик, выполнив следующие шаги в VSCode:
 - Нажмите CMD + Shift + P (Linux и macOS) или CTRL + Shift + P (Windows)
 - Введите "attach" в поле ввода
 - Выберите "Debug: Toggle Auto Attach"
 - Выберите "Only With Flag"

 Вот и всё! Теперь при запуске тестов (помните, что в конфигурации должен быть установлен флаг --inspect, как показано ранее) отладчик будет запускаться автоматически и останавливаться на первой достигнутой точке останова.

### Файл конфигурации VSCode {#vscode-configuration-file}

Можно запускать все или выбранные файлы спецификаций. Конфигурации отладки нужно добавить в `.vscode/launch.json`; чтобы отлаживать выбранную спецификацию, добавьте следующую конфигурацию:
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

Чтобы запустить все файлы спецификаций, удалите `"--spec", "${file}"` из `"args"`

Пример: [.vscode/launch.json](https://github.com/mgrybyk/webdriverio-devtools/blob/master/.vscode/launch.json)

Дополнительная информация: https://code.visualstudio.com/docs/nodejs/nodejs-debugging

## Динамический REPL в Atom {#dynamic-repl-with-atom}

Если вы пользуетесь [Atom](https://atom.io/), можете попробовать [`wdio-repl`](https://github.com/kurtharriger/wdio-repl) от [@kurtharriger](https://github.com/kurtharriger) — динамический REPL, который позволяет выполнять отдельные строки кода в Atom. Посмотрите [это](https://www.youtube.com/watch?v=kdM05ChhLQE) видео на YouTube, чтобы увидеть демонстрацию.

## Отладка в WebStorm / Intellij {#debugging-with-webstorm--intellij}
Вы можете создать конфигурацию отладки node.js следующим образом:
![Screenshot from 2021-05-29 17-33-33](https://user-images.githubusercontent.com/18728354/120088460-81844c00-c0a5-11eb-916b-50f21c8472a8.png)
Посмотрите это [видео на YouTube](https://www.youtube.com/watch?v=Qcqnmle6Wu8), чтобы узнать больше о том, как создать конфигурацию.

## Отладка нестабильных тестов {#debugging-flaky-tests}

Нестабильные тесты бывает очень сложно отлаживать, поэтому вот несколько советов, как попытаться воспроизвести локально нестабильный результат, полученный в CI.

### Сравнение неудачного запуска с успешным {#compare-a-failed-run-with-a-passing-one}
[Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) в DevTools сохраняет неудачный запуск, перезапускает тест и сопоставляет два запуска команда за командой, вместе с их сетевой активностью и консолью, выделяя первое место, где они расходятся. Смотрите [Отладка нестабильного теста](/docs/devtools/debug-webdriverio-tests#debug-a-flaky-test).

### Сеть {#network}
Для отладки нестабильности, связанной с сетью, используйте команду [throttleNetwork](https://webdriver.io/docs/api/browser/throttleNetwork).
```js
await browser.throttleNetwork('Regular3G')
```

### Скорость рендеринга {#rendering-speed}
Для отладки нестабильности, связанной со скоростью устройства, используйте команду [throttleCPU](https://webdriver.io/docs/api/browser/throttleCPU).
Это замедлит рендеринг ваших страниц, что может быть вызвано многими причинами, например запуском нескольких процессов в CI, которые могут замедлять ваши тесты.
```js
await browser.throttleCPU(4)
```

### Скорость выполнения тестов {#test-execution-speed}

Если ваши тесты, похоже, не затронуты этим, возможно, WebdriverIO работает быстрее, чем происходит обновление во фронтенд-фреймворке / браузере. Это случается при использовании синхронных утверждений, поскольку у WebdriverIO больше нет возможности повторить такие утверждения. Несколько примеров кода, который может сломаться из-за этого:
```js
expect(elementList.length).toEqual(7) // list might not be populated at the time of the assertion
expect(await elem.getText()).toEqual('this button was clicked 3 times') // text might not be updated yet at the time of assertion resulting in an error ("this button was clicked 2 times" does not match the expected "this button was clicked 3 times")
expect(await elem.isDisplayed()).toBe(true) // might not be displayed yet
```
Чтобы решить эту проблему, следует использовать асинхронные утверждения. Приведённые выше примеры будут выглядеть так:
```js
await expect(elementList).toBeElementsArrayOfSize(7)
await expect(elem).toHaveText('this button was clicked 3 times')
await expect(elem).toBeDisplayed()
```
При использовании этих утверждений WebdriverIO будет автоматически ждать, пока условие не выполнится. При проверке текста это означает, что элемент должен существовать, а текст должен совпадать с ожидаемым значением.
Подробнее об этом мы рассказываем в нашем [Руководстве по лучшим практикам](https://webdriver.io/docs/bestpractices#use-the-built-in-assertions).

## Профилирование производительности {#performance-profiling}

WebdriverIO позволяет снимать профили производительности ваших тестов, чтобы выявлять узкие места в их выполнении или утечки памяти. Для этого используются встроенные возможности профилирования Node.js.

### Профилирование CPU {#cpu-profiling}

Чтобы снять профиль CPU, используйте флаг CLI `--cpu-prof` или установите `cpuProf: true` в конфигурации.

```bash
npx wdio run wdio.conf.js --cpu-prof
```

Это создаст файл `.cpuprofile` в директории `./profiles` (по умолчанию) для каждого процесса-воркера. Вы можете загрузить этот файл в **Chrome DevTools > Performance > Load Profile**, чтобы проанализировать выполнение.

### Профилирование кучи {#heap-profiling}

Чтобы снять профиль кучи, используйте флаг CLI `--heap-prof` или установите `heapProf: true` в конфигурации.

```bash
npx wdio run wdio.conf.js --heap-prof
```

Это создаёт файл `.heapprofile` в директории `./profiles` (используется сэмплирующий профилировщик кучи). Вы можете загрузить его в **Chrome DevTools > Memory > Load**, чтобы проанализировать использование памяти.

### Метрики времени {#timing-metrics}

Когда профилирование включено, WebdriverIO также автоматически выводит метрики времени для фаз подготовки, выполнения и завершения теста, помогая понять, на что тратится время.

```
📊 Performance Metrics:
────────────────────────────────────────
  Setup:     1.25s
  Execution: 3.42s
  Teardown:  0.15s
```