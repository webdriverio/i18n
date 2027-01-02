---
id: reference
title: Справочник по конфигурации
description: "Все параметры DevTools для режима live и режима trace в адаптерах WebdriverIO, Selenium и Nightwatch со значениями по умолчанию."
---

Все параметры DevTools в одном месте для всех трёх адаптеров. Общие параметры имеют одинаковые **имена, типы и значения по умолчанию** во всех адаптерах; если поведение или доступность различаются, это отмечено, а параметры, специфичные для отдельных адаптеров, перечислены отдельно. Адаптер для Python не принимает объект параметров; см. вкладки Python на странице [Selenium](/docs/devtools/selenium#configuration-options). Подробное описание каждого параметра трассировки см. в соответствующем разделе на странице [Trace Mode](/docs/devtools/wdio/trace-mode).

Передавайте параметры так, как их принимает каждый адаптер:

- **WebdriverIO** — `services: [['devtools', { … }]]`
- **Selenium** — `DevTools.configure({ … })`
- **Nightwatch** — `globals: nightwatchDevtools({ … })`

## Режим и параметры режима live {#mode--live-mode-options}

| Параметр | Тип / значения | По умолчанию | Примечания |
|---|---|---|---|
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `'live'` открывает панель DevTools UI; `'trace'` пропускает её и записывает переносимый артефакт; `'telemetry'` записывает только манифест артефактов для отправки в OpenTelemetry. Режимы взаимоисключающие. |
| `port` | `number` | `3000` (если порт занят, используется свободный) | Порт, к которому привязывается DevTools UI / бэкенд. Только режим live. |
| `hostname` | `string` | `'localhost'` | Имя хоста, к которому привязывается сервер. Только режим live. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Непрерывное видео сессии (`.webm`). Только режим live — для режима trace используйте `video`. Включает `maxBufferFrames` (по умолчанию `2000`) — ограничение на число кадров, хранимых в памяти. См. [Screencast](/docs/devtools/wdio/screencast). |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600×1200 | Capabilities, используемые для открытия окна DevTools UI. WebdriverIO, только режим live. |
| `warmReruns` | `boolean` | `true` | Выполнять повторные запуски из панели в сессии браузера, которая остаётся открытой для каждого файла спецификации. WebdriverIO, только режим live: Mocha и Jasmine с одной capability на локальном раннере. См. [Interactive Test Rerunning](/docs/devtools/wdio/interactive-test-rerunning). |
| `recordOrder` | `boolean` | `false` | Записывать порядок, в котором каждая страница получала ответы `fetch`/XHR, таймеры, кадры анимации и события ввода, а также место каждой тестовой команды в этой последовательности (один дополнительный вызов страницы на команду); данные сохраняются вместе с сохранённым тестом и в файлах трассировки. Затем воспроизведение сети выполняется в этом порядке. Адаптер для Python принимает его как `record_order`. [Recording the order of page events](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) |

## Параметры маскирования {#masking-options}

Применяются одинаково в режимах live и trace. Что покрывается, а что нет, см. в разделе [Password masking](/docs/devtools/dashboard#password-masking).

| Параметр | Тип / значения | По умолчанию | Примечания |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | Заменять значения полей паролей на `••••` на воспроизводимой странице, а также скрывать введённое в них и значения заголовков `Authorization`, `Proxy-Authorization`, `Cookie` и `Set-Cookie` в строках команд, сети, консоли и трассировке — одинаково в режимах live и trace. `false` отключает оба механизма ([см. Password masking](/docs/devtools/dashboard#password-masking) и [Secret redaction](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Дополнительно маскировать текст, значение и текстовые атрибуты каждого элемента, соответствующего этим CSS-селекторам, и всего его содержимого на воспроизводимой странице. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Значения, заменяемые на `••••` во всём, что получают панель и трассировка, в дополнение к введённым паролям, которые скрывает `maskInputs`: строки команд, консоль, сеть, DOM, исходники. `{ env: 'NAME' }` считывает значение из этой переменной при запуске; значение короче 4 символов игнорируется с предупреждением ([см. Secret redaction](/docs/devtools/dashboard#secret-redaction)) |

## Параметры режима trace {#trace-mode-options}

Применяются только при `mode: 'trace'`.

| Параметр | Тип / значения | По умолчанию | Подробности |
|---|---|---|---|
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Единый архив или распакованный каталог. [Output format](/docs/devtools/wdio/trace-mode#output-format--traceformat) |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Одна трассировка на сессию / файл спецификации / тест. `'test'` требуется для скриншотов/видео по каждому тесту и встроенного прикрепления к Allure. [Trace granularity](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Какие трассировки сохранять. Используется вместе с `traceGranularity: 'test'`. [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy) |
| `filmstrip` | `boolean` | `true` | Плотная непрерывная запись экрана в трассировку для плавной перемотки; `false` записывает один кадр на действие. При экспорте прореживается до кадров с интервалом не менее 100 мс, не более примерно 600. Без CDP рекордер периодически делает скриншот, пропуская такт, пока драйвер занят. [Dense filmstrip](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Сохранять таблицы стилей и шрифты, использованные страницами, чтобы при воспроизведении они не загружались с сайта; изображения загружаются всегда. Ограничение — 1 МиБ на ресурс и 8 МиБ на архив. [Stylesheets and fonts](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Скриншот для каждого теста (требуется `traceGranularity: 'test'`). Встраивается в Allure в WebdriverIO и Selenium; в Nightwatch только создаётся. [Per-test screenshot & video](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `video` | `'off' \| <tracePolicy value>` | `'off'` | Фрагмент видео для каждого теста (требуется `traceGranularity: 'test'`; для кодирования нужен `ffmpeg` в `PATH`). Встраивается в Allure в WebdriverIO и Selenium; в Nightwatch только создаётся. [Per-test screenshot & video](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `emitArtifactsManifest` | `boolean` | `false` | Записывать `devtools-artifacts-<sessionId>.json`. Включается автоматически при обнаружении репортера Allure (в Nightwatch — по явному включению). Режим telemetry всегда записывает его; в WebdriverIO `otel` принудительно включает его. [Artifacts manifest](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest) |
| `captureAssertions` | `boolean` | `true` | Захватывать `node:assert` (и матчеры `expect` фреймворка, где поддерживается) как действия трассировки. [Assertions](/docs/devtools/wdio/trace-mode#assertions--captureassertions) |

## Только WebdriverIO {#webdriverio-only}

| Параметр | Тип / значения | По умолчанию | Примечания |
|---|---|---|---|
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Режимы trace и telemetry; в режиме live игнорируется с предупреждением. Принудительно включает манифест артефактов. В конце запуска отправляет манифесты запуска в OpenTelemetry через необязательную peer-зависимость `@wdio/opentelemetry`. `pushTimeoutMs` (по умолчанию `30000`) ограничивает время ожидания. [OpenTelemetry](/docs/devtools/opentelemetry) |

## Только Selenium (JavaScript) {#selenium-only-javascript}

| Параметр | Тип / значения | По умолчанию | Примечания |
|---|---|---|---|
| `openUi` | `boolean` | `true` | Автоматически открывать окно панели. Установите `false` для CI. |
| `headless` | `boolean` | `false` | Запускать тестовый браузер в headless-режиме (`--headless=old`). На окно панели не влияет. |
| `rerunCommand` | `string` | auto | Шаблон команды для повторного запуска отдельного теста; подставляется `{{testName}}`. Если не указан, определяется из argv раннера. |

## Только Nightwatch {#nightwatch-only}

| Параметр | Тип / значения | По умолчанию | Примечания |
|---|---|---|---|
| `bidi` | `boolean` | `false` | Явно включить захват через WebDriver BiDi (консоль + исключения JS + сеть). Требует `webSocketUrl: true` в capabilities. В WebdriverIO и Selenium BiDi подключается автоматически. См. [Nightwatch → BiDi capture](/docs/devtools/nightwatch#bidi-capture-opt-in). |

## Различия между адаптерами {#per-adapter-differences}

Некоторые возможности трассировки в отдельных адаптерах работают ограниченно — полную картину см. в [матрице поддержки фреймворков](/docs/devtools/cross-framework). Основные из них:

- **Сохранение с учётом повторов в Nightwatch** — надёжно работает только `retain-on-failure`; другие значения `tracePolicy` сводятся к нему.
- **BDD `describe/it` в Nightwatch** — `traceGranularity: 'test'` сводится к одному фрагменту на уровне сессии.
- **Прикрепление к Allure в Nightwatch** — `screenshot`/`video` для каждого теста только создаются (файлы + манифест), но не встраиваются в отчёт.