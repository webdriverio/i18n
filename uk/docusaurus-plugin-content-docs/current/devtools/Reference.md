---
id: reference
title: Довідник з конфігурації
description: "Перегляньте всі параметри DevTools для режиму live і режиму trace в адаптерах WebdriverIO, Selenium і Nightwatch разом зі значеннями за замовчуванням."
---

Усі параметри DevTools в одному місці для всіх трьох адаптерів. Спільні параметри мають однакові **назви, типи та значення за замовчуванням** в кожному адаптері; там, де поведінка чи доступність відрізняються, це зазначено, а параметри, доступні лише в окремих адаптерах, наведено окремо. Адаптер Python не приймає об'єкт параметрів; див. вкладки Python на сторінці [Selenium](/docs/devtools/selenium#configuration-options). Повний опис кожного параметра режиму trace див. у відповідному розділі на сторінці [Trace Mode](/docs/devtools/wdio/trace-mode).

Передавайте параметри так, як їх приймає кожен адаптер:

- **WebdriverIO** — `services: [['devtools', { … }]]`
- **Selenium** — `DevTools.configure({ … })`
- **Nightwatch** — `globals: nightwatchDevtools({ … })`

## Параметри режиму та режиму live {#mode--live-mode-options}

| Параметр | Тип / значення | За замовчуванням | Примітки |
|---|---|---|---|
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `'live'` відкриває дашборд DevTools UI; `'trace'` пропускає його та записує переносний артефакт; `'telemetry'` записує лише маніфест артефактів для надсилання в OpenTelemetry. Режими взаємовиключні. |
| `port` | `number` | `3000` (якщо його зайнято, використовується вільний порт) | Порт, до якого прив'язується DevTools UI / бекенд. Лише режим live. |
| `hostname` | `string` | `'localhost'` | Ім'я хоста, до якого прив'язується сервер. Лише режим live. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Безперервне відео сесії (`.webm`). Лише режим live — для режиму trace використовуйте `video`. Містить `maxBufferFrames` (за замовчуванням `2000`) — обмеження кількості кадрів, що зберігаються в пам'яті. Див. [Screencast](/docs/devtools/wdio/screencast). |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600×1200 | Capabilities, що використовуються для відкриття вікна DevTools UI. WebdriverIO, лише режим live. |
| `warmReruns` | `boolean` | `true` | Виконувати повторні запуски з дашборду в сесії браузера, яка залишається відкритою для кожного spec-файлу. WebdriverIO, лише режим live: Mocha і Jasmine з однією capability на локальному раннері. Див. [Interactive Test Rerunning](/docs/devtools/wdio/interactive-test-rerunning). |
| `recordOrder` | `boolean` | `false` | Записувати порядок, у якому кожна сторінка отримувала відповіді `fetch`/XHR, таймери, кадри анімації та події введення, а також місце кожної тестової команди в цьому порядку (один додатковий виклик сторінки на команду); зберігається разом зі збереженим тестом і у файлах trace. Відтворення мережі потім відбувається в цьому порядку. Адаптер Python приймає його як `record_order`. [Recording the order of page events](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) |

## Параметри маскування {#masking-options}

Застосовуються однаково в режимах live і trace. Що охоплюється, а що ні, див. у розділі [Password masking](/docs/devtools/dashboard#password-masking).

| Параметр | Тип / значення | За замовчуванням | Примітки |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | Замінює значення полів пароля на `••••` на відтвореній сторінці та приховує введене в них, а також значення заголовків `Authorization`, `Proxy-Authorization`, `Cookie` і `Set-Cookie` у рядках команд, мережі, консолі та trace — однаково в режимах live і trace. `false` вимикає обидва механізми ([див. Password masking](/docs/devtools/dashboard#password-masking) і [Secret redaction](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Додатково маскує текст, значення та атрибути з текстом кожного елемента, що відповідає цим CSS-селекторам, і все, що в ньому міститься, на відтвореній сторінці. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Значення, що замінюються на `••••` у всьому, що отримують дашборд і trace, на додачу до введених паролів, які приховує `maskInputs`: рядки команд, консоль, мережа, DOM, джерела. `{ env: 'NAME' }` зчитує значення з цієї змінної під час запуску; значення, коротше за 4 символи, ігнорується з попередженням ([див. Secret redaction](/docs/devtools/dashboard#secret-redaction)) |

## Параметри режиму trace {#trace-mode-options}

Застосовуються лише за `mode: 'trace'`.

| Параметр | Тип / значення | За замовчуванням | Докладніше |
|---|---|---|---|
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Один архів або розпакований каталог. [Output format](/docs/devtools/wdio/trace-mode#output-format--traceformat) |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Один trace на сесію / spec-файл / тест. `'test'` потрібне для знімків екрана/відео для кожного тесту та вбудованого прикріплення до Allure. [Trace granularity](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Які trace зберігати. Використовується разом із `traceGranularity: 'test'`. [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy) |
| `filmstrip` | `boolean` | `true` | Щільний безперервний скрінкаст у trace для плавного перемотування; `false` записує один кадр на дію. Під час експорту проріджується до кадрів з інтервалом щонайменше 100 мс, максимум близько 600. Без CDP записувач періодично робить знімок екрана, пропускаючи такт, поки драйвер зайнятий. [Dense filmstrip](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Зберігати таблиці стилів і шрифти, які використовували сторінки, щоб відтворення не завантажувало їх із сайту; зображення завантажуються завжди. Обмеження — 1 MiB на ресурс і 8 MiB на архів. [Stylesheets and fonts](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Знімок екрана для кожного тесту (потрібне `traceGranularity: 'test'`). У WebdriverIO та Selenium прикріплюється безпосередньо до Allure; у Nightwatch лише створюється. [Per-test screenshot & video](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `video` | `'off' \| <tracePolicy value>` | `'off'` | Фрагмент відео для кожного тесту (потрібне `traceGranularity: 'test'`; для кодування потрібен `ffmpeg` у `PATH`). У WebdriverIO та Selenium прикріплюється безпосередньо до Allure; у Nightwatch лише створюється. [Per-test screenshot & video](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `emitArtifactsManifest` | `boolean` | `false` | Записувати `devtools-artifacts-<sessionId>.json`. Вмикається автоматично, якщо виявлено репортер Allure (у Nightwatch — за бажанням). Режим telemetry записує його завжди; у WebdriverIO `otel` примусово його вмикає. [Artifacts manifest](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest) |
| `captureAssertions` | `boolean` | `true` | Фіксувати `node:assert` (і матчери `expect` фреймворку, де це підтримується) як дії trace. [Assertions](/docs/devtools/wdio/trace-mode#assertions--captureassertions) |

## Лише WebdriverIO {#webdriverio-only}

| Параметр | Тип / значення | За замовчуванням | Примітки |
|---|---|---|---|
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Режими trace і telemetry; у режимі live ігнорується з попередженням. Примусово вмикає маніфест артефактів. Наприкінці запуску надсилає маніфести запуску в OpenTelemetry через необов'язкову peer-залежність `@wdio/opentelemetry`. `pushTimeoutMs` (за замовчуванням `30000`) обмежує час очікування. [OpenTelemetry](/docs/devtools/opentelemetry) |

## Лише Selenium (JavaScript) {#selenium-only-javascript}

| Параметр | Тип / значення | За замовчуванням | Примітки |
|---|---|---|---|
| `openUi` | `boolean` | `true` | Автоматично відкривати вікно дашборду. Для CI встановіть `false`. |
| `headless` | `boolean` | `false` | Запускати тестовий браузер у headless-режимі (`--headless=old`). На вікно дашборду це не впливає. |
| `rerunCommand` | `string` | auto | Шаблон команди для повторного запуску окремого тесту; підставляється `{{testName}}`. Якщо не вказано, визначається з argv раннера. |

## Лише Nightwatch {#nightwatch-only}

| Параметр | Тип / значення | За замовчуванням | Примітки |
|---|---|---|---|
| `bidi` | `boolean` | `false` | Увімкнути захоплення через WebDriver BiDi (консоль + винятки JS + мережа). Потребує `webSocketUrl: true` у capabilities. У WebdriverIO та Selenium BiDi підключається автоматично. Див. [Nightwatch → BiDi capture](/docs/devtools/nightwatch#bidi-capture-opt-in). |

## Відмінності між адаптерами {#per-adapter-differences}

Деякі можливості trace в окремих адаптерах працюють в обмеженому обсязі — повну картину див. у [матриці підтримки фреймворків](/docs/devtools/cross-framework). Найважливіші з них:

- **Збереження з урахуванням повторних спроб у Nightwatch** — надійно працює лише `retain-on-failure`; інші значення `tracePolicy` зводяться до нього.
- **BDD `describe/it` у Nightwatch** — `traceGranularity: 'test'` згортається до одного фрагмента в межах сесії.
- **Прикріплення до Allure в Nightwatch** — `screenshot`/`video` для кожного тесту лише створюються (файли + маніфест), але не прикріплюються безпосередньо.