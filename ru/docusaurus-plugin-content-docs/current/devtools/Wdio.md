---
id: wdio
title: WebDriverIO DevTools
description: "Установка и настройка сервиса WebdriverIO DevTools для отладки тестов с воспроизведением DOM, скриншотами, захватом сети и консоли, а также записью скринкастов."
---

Сервис WebdriverIO для отладки тестов WebdriverIO: живая панель и воспроизводимые trace-файлы со скриншотом каждого шага, а также DOM, сетевыми запросами и консолью в браузерах или деревом элементов в нативных приложениях Appium. Он также записывает скринкаст каждой сессии и позволяет повторно запустить отдельный тест из панели.

## Установка {#installation}

```sh
npm install @wdio/devtools-service --save-dev
```

Требуется Node.js 22.23.4+, 24.22.1+ или 26.15.1+, а также WebdriverIO v9.

## Использование {#usage}

### Test Runner {#test-runner}

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

### Автономный режим {#standalone}

```ts
import { remote } from 'webdriverio'
import { setupForDevtools } from '@wdio/devtools-service'

const browser = await remote(setupForDevtools({
  capabilities: { browserName: 'chrome' }
}))
await browser.url('https://example.com')
await browser.deleteSession()
```

Требуется браузерная сессия с WebDriver BiDi (Chrome 114+, Firefox 130+), который WebdriverIO включает автоматически. Сессии Appium пропускают захват страницы, которому он нужен; установите `'wdio:enforceWebDriverClassic': true` в блоке capabilities Appium (см. [Мобильное тестирование](/docs/devtools/mobile)).

## Параметры сервиса {#service-options}

```ts
services: [['devtools', options]]
```

| Параметр | Тип | По умолчанию | Описание |
|---|---|---|---|
| `port` | `number` | `3000` (если порт занят, используется свободный) | Порт, который прослушивает сервер DevTools UI |
| `hostname` | `string` | `'localhost'` | Имя хоста, к которому привязывается сервер DevTools UI |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600x1200 | Capabilities, используемые для открытия окна DevTools UI |
| `warmReruns` | `boolean` | `true` | Выполнять повторные запуски из панели в браузерной сессии, которая остаётся открытой для каждого spec-файла ([см. Интерактивный повторный запуск тестов](/docs/devtools/wdio/interactive-test-rerunning)) |
| `screencast` | `ScreencastOptions` | - | Видеозапись сессии ([см. Скринкаст](/docs/devtools/wdio/screencast)) |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` открывает DevTools UI; `trace` пропускает его и вместо этого записывает переносимый артефакт; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) записывает только манифест артефактов для отправки в OpenTelemetry ([см. Режим трассировки](/docs/devtools/wdio/trace-mode)) |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Структура trace-артефакта — единый архив или распакованная директория. Применяется только при `mode: 'trace'` |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Одна трассировка на сессию / spec-файл / тест. `'test'` записывает каждую в `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Применяется только при `mode: 'trace'` ([см. Режим трассировки](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Какие трассировки сохранять. Используется вместе с `traceGranularity: 'test'`. Применяется только при `mode: 'trace'` |
| `filmstrip` | `boolean` | `true` | Записывает плотную непрерывную плёнку скринкаста *в* трассировку для плавной перемотки в плеере: плотные кадры в дополнение к кадрам каждого действия, прореженные и адресуемые по содержимому при экспорте. Запускает рекордер скринкаста (CDP push в Chrome, опрос в остальных браузерах). Рекордер с опросом пропускает такт, пока команда или захват действия удерживает драйвер (как только самый новый кадр устаревает на три интервала, опрос выполняется всё равно, так что самый длинный разрыв составляет около трёх интервалов плюс один скриншот; но никогда во время клика, ввода текста или захвата), и сохраняет скриншот каждого захвата действия как кадр, поэтому его опросы не встают в очередь перед тестом. Применяется только при `mode: 'trace'` |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Сохраняет таблицы стилей и шрифты, использованные страницами, чтобы плеер воспроизводил их из архива, а не с сайта; `'none'` ничего не сохраняет. Изображения всегда воспроизводятся с сайта. Применяется только при `mode: 'trace'` ([см. Режим трассировки](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Скриншот для каждого теста, встраиваемый в Allure (`image/png`). Требует `mode: 'trace'` + `traceGranularity: 'test'` |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Видео скринкаста для каждого теста, сохраняемое согласно заданной политике и встраиваемое в Allure (`video/webm`). Требует `mode: 'trace'` + `traceGranularity: 'test'` |
| `emitArtifactsManifest` | `boolean` | `false` | Записывает `devtools-artifacts-<sessionId>.json` — универсальный индекс всех созданных артефактов и состояния каждого теста для репортеров/CI. Включается автоматически, если в конфигурации есть `@wdio/allure-reporter`, и принудительно включается параметром `otel`. Игнорируется в режиме live; режим telemetry всегда записывает его |
| `captureAssertions` | `boolean` | `true` | Захватывать утверждения как строки действий в трассировке — `node:assert`, а также успешные/неуспешные матчеры `expect(...)`. Установите `false`, чтобы отключить |
| `recordOrder` | `boolean` | `false` | Записывать порядок, в котором каждая страница получала ответы `fetch`/XHR, таймеры, кадры анимации и события ввода, а также место каждой команды в этом порядке (один дополнительный вызов страницы на команду); сохраняется вместе с сохранённым тестом и в trace-файлах; затем Replay network воспроизводит в этом порядке ([см. Запись порядка событий страницы](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)) |
| `maskInputs` | `boolean` | `true` | Заменяет значение полей пароля на `••••` на воспроизводимой странице и скрывает введённое в них, а также значения заголовков `Authorization`, `Proxy-Authorization`, `Cookie` и `Set-Cookie` в строках команд, сети, консоли и трассировке — как в режиме live, так и в режиме trace. `false` отключает и то, и другое ([см. Маскирование паролей](/docs/devtools/dashboard#password-masking) и [Скрытие секретов](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Дополнительно маскирует текст и значение каждого элемента, соответствующего этим CSS-селекторам, и всё его содержимое на воспроизводимой странице |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Значения, заменяемые на `••••` во всём, что получают панель и трассировка, в дополнение к введённым паролям, которые скрывает `maskInputs`: строки команд, консоль, сеть, DOM, исходники. `{ env: 'NAME' }` считывает значение из этой переменной при запуске; значение короче 4 символов игнорируется с предупреждением ([см. Скрытие секретов](/docs/devtools/dashboard#secret-redaction)) |
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Режимы trace и telemetry; в режиме live игнорируется с предупреждением. Отправляет манифесты этого запуска в OpenTelemetry в конце запуска через опциональную peer-зависимость `@wdio/opentelemetry`. `pushTimeoutMs` — сколько запуск ожидает завершения отправки (по умолчанию `30000`). См. [OpenTelemetry](/docs/devtools/opentelemetry). |

## Дерево тестов {#test-tree}

Боковая панель отображает наборы и тесты каждого spec-файла (сценарии и шаги каждой фичи Cucumber) по мере их выполнения — одинаково в WebdriverIO 9 и 10.

- **Повторы.** Повторно запущенный тест — это одна строка. Его следующая попытка заменяет неудачную на месте, а строка показывает результат последней попытки с количеством повторов; для сценария Cucumber, повторённого с помощью `cucumberOpts.retry`, счётчик отображается у сценария. Неудачная попытка всё равно записывается, поэтому значения `tracePolicy`, учитывающие повторы, её видят.
- **Неудачные хуки Cucumber.** Хук не приводит к падению шага, поэтому неудачный `BeforeAll` или `AfterAll` отображается как неудачная строка своей фичи (`AfterAll` — под сценариями), а неудачный `Before` или `After` — как неудачная строка своего сценария с ошибкой хука. Каждый неудачный хук — отдельная строка, названная по его позиции среди хуков того же типа в той же фиче или сценарии, независимо от того, прошли они или нет: второй хук `After` называется `After #2`, даже если первый прошёл. Когда повторный сценарий выполняется снова, неудачные хуки предыдущей попытки удаляются из дерева вместе с остальной частью этой попытки. Хуки Mocha и Jasmine остаются на усмотрение собственной отчётности фреймворка.

## Снимок во время выполнения {#runtime-snapshot}

Сервис добавляет команду `browser.getSnapshot()`, которая возвращает пригодное для чтения ИИ дерево доступности текущей страницы (`text`) и карту `elements` от коротких ссылок (`e1`, `e2`, …) к селекторам:

```ts
const { text, elements } = await browser.getSnapshot({ inViewportOnly: true })
```

Команда читает живую страницу напрямую, без накладных расходов режима trace. Её локаторы всегда используют переносимые CSS / XPath, поэтому текстовый локатор может отличаться от локатора в диалекте WebdriverIO, который показывает вкладка A11y в trace-плеере.

## Начало работы {#getting-started}

1. Запустите тесты WebdriverIO
2. DevTools UI автоматически откроется во внешнем окне браузера
3. Тесты начнут выполняться сразу с визуализацией в реальном времени
4. Просматривайте живой предпросмотр браузера, ход тестов и выполнение команд
5. После завершения первого запуска используйте кнопки воспроизведения, чтобы повторно запустить отдельные тесты или наборы
6. Нажмите кнопку остановки в любой момент, чтобы прервать выполняемые тесты
7. Изучайте действия, метаданные, логи консоли и исходный код во вкладках рабочей области

## Возможности {#features}

Подробно изучите возможности WebDriverIO DevTools:

- **[Интерактивный повторный запуск и визуализация тестов](/docs/devtools/wdio/interactive-test-rerunning)** - Предпросмотр браузера в реальном времени с повторным запуском тестов
- **[Сохранение и повторный запуск (сравнение)](/docs/devtools/wdio/preserve-and-rerun)** - Сохраните снимок падающего теста, запустите его повторно и сравните два запуска бок о бок
- **[Поддержка нескольких фреймворков](/docs/devtools/wdio/multi-framework-support)** - Работает с Mocha, Jasmine и Cucumber
- **[Логи консоли](/docs/devtools/wdio/console-logs)** - Захват и просмотр вывода консоли браузера
- **[Сетевые логи](/docs/devtools/wdio/network-logs)** - Мониторинг API-вызовов и сетевой активности
- **[Метаданные](/docs/devtools/wdio/metadata)** - Capabilities сессии, окружение и тайминги для каждой браузерной сессии
- **[TestLens](/docs/devtools/wdio/testlens)** - Переход к исходному коду с интеллектуальной навигацией
- **[Скринкаст сессии](/docs/devtools/wdio/screencast)** - Автоматическая видеозапись браузерных сессий
- **[Режим трассировки](/docs/devtools/wdio/trace-mode)** - Headless-захват, создающий переносимый артефакт `trace.zip` (без окна UI); поддерживает форматы вывода `zip` и `ndjson-directory`, детализацию по сессии/spec-файлу/тесту, политики хранения с учётом повторов и опциональный плотный `filmstrip` — всё это можно просматривать в собственном плеере `show-trace`. `DEVTOOLS_CAPTURE_TIMING=1` показывает, на что уходит время захвата; см. [Измерение затрат на захват](/docs/devtools/wdio/trace-mode#measuring-capture-cost)

## Trace-плеер {#trace-player}

Трассировка, записанная с `mode: 'trace'`, открывается в собственном плеере `show-trace` (`npx show-trace path/to/trace.zip`) — путешествие во времени по DOM, вкладка A11y и наложение выбора локатора элемента, вкладка Transcript с функцией Copy-for-LLM, вкладки Errors / Console / Network / Source и перематываемая временная шкала (плотная плёнка, вложенность Cucumber Scenario → Step).

Полное описание и другие совместимые просмотрщики смотрите на странице **[Trace-плеер](/docs/devtools/trace-player)**.

## Отчёты Allure {#allure-reporting}

Если в конфигурации есть `@wdio/allure-reporter`, артефакты режима trace (trace zip, а также скриншот и видео каждого теста при `traceGranularity: 'test'`) автоматически прикрепляются к отчёту Allure, а `emitArtifactsManifest` включается автоматически.

Подробности о вложениях и параметрах подавления шагов репортера смотрите в разделе **[Интеграция с Allure](/docs/devtools/allure)**.

## OpenTelemetry {#opentelemetry}

Задайте `otel`, чтобы по завершении запуска отправлять каждую попытку теста в бэкенд OpenTelemetry в виде span. Для этого требуется установленный `@wdio/opentelemetry` (опциональная peer-зависимость); работает в режимах trace и telemetry.

```ts title="wdio.conf.ts"
services: [['devtools', {
    mode: 'trace',
    traceGranularity: 'test',
    otel: { artifactBaseUrl: 'https://bucket.example/traces/run-1', traceZips: true }
}]]
```

Настройки коллектора, ссылки на воспроизведение и CLI описаны на странице [OpenTelemetry](/docs/devtools/opentelemetry).