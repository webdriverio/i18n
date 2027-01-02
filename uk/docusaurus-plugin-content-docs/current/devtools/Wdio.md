---
id: wdio
title: WebDriverIO DevTools
description: "Встановлення та налаштування сервісу WebdriverIO DevTools для налагодження тестів за допомогою відтворення DOM, знімків екрана, захоплення мережі й консолі та скрінкастів."
---

Сервіс WebdriverIO для налагодження тестів WebdriverIO: жива панель керування та файли трасування з можливістю відтворення, що містять знімок екрана кожного кроку, а також DOM, мережеві запити й консоль у браузерах або дерево елементів у нативних застосунках Appium. Він також записує скрінкаст кожної сесії та дає змогу повторно запустити окремий тест із панелі керування.

## Встановлення {#installation}

```sh
npm install @wdio/devtools-service --save-dev
```

Потребує Node.js 22.23.4+, 24.22.1+ або 26.15.1+, а також WebdriverIO v9.

## Використання {#usage}

### Test Runner {#test-runner}

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

### Standalone {#standalone}

```ts
import { remote } from 'webdriverio'
import { setupForDevtools } from '@wdio/devtools-service'

const browser = await remote(setupForDevtools({
  capabilities: { browserName: 'chrome' }
}))
await browser.url('https://example.com')
await browser.deleteSession()
```

Потребує сесії браузера з WebDriver BiDi (Chrome 114+, Firefox 130+), який WebdriverIO вмикає автоматично. Сесії Appium пропускають захоплення сторінки, якому він потрібен; встановіть `'wdio:enforceWebDriverClassic': true` у блоці capability для Appium (див. [Мобільне тестування](/docs/devtools/mobile)).

## Параметри сервісу {#service-options}

```ts
services: [['devtools', options]]
```

| Параметр | Тип | За замовчуванням | Опис |
|---|---|---|---|
| `port` | `number` | `3000` (якщо зайнятий, використовується вільний порт) | Порт, який прослуховує сервер DevTools UI |
| `hostname` | `string` | `'localhost'` | Ім'я хоста, до якого прив'язується сервер DevTools UI |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600x1200 | Capabilities, що використовуються для відкриття вікна DevTools UI |
| `warmReruns` | `boolean` | `true` | Виконувати повторні запуски з панелі керування в сесії браузера, що залишається відкритою для кожного spec-файлу ([див. Інтерактивний повторний запуск тестів](/docs/devtools/wdio/interactive-test-rerunning)) |
| `screencast` | `ScreencastOptions` | - | Відеозапис сесії ([див. Скрінкаст](/docs/devtools/wdio/screencast)) |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` відкриває DevTools UI; `trace` пропускає його і натомість записує портативний артефакт; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) записує лише маніфест артефактів для надсилання в OpenTelemetry ([див. Режим трасування](/docs/devtools/wdio/trace-mode)) |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Структура артефакту трасування — один архів або розпакований каталог. Застосовується лише при `mode: 'trace'` |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Одне трасування на сесію / spec-файл / тест. `'test'` записує кожне до `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Застосовується лише при `mode: 'trace'` ([див. Режим трасування](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Які трасування зберігати. Використовується разом із `traceGranularity: 'test'`. Застосовується лише при `mode: 'trace'` |
| `filmstrip` | `boolean` | `true` | Записує щільну безперервну плівку скрінкасту *у* трасування для плавного відтворення з перемотуванням у плеєрі: щільні кадри поряд із кадрами окремих дій, проріджені та адресовані за вмістом під час експорту. Запускає записувач скрінкасту (CDP push у Chrome, опитування в інших браузерах). Записувач з опитуванням пропускає такт, поки команда або захоплення окремої дії утримує драйвер (щойно найновіший кадр стає старшим за три інтервали, він однаково виконує опитування, тож найдовша перерва становить приблизно три інтервали плюс один знімок екрана; ніколи під час кліку, введення тексту чи захоплення), і зберігає знімок екрана кожного захоплення дії як кадр, тож його опитування не стають у чергу перед тестом. Застосовується лише при `mode: 'trace'` |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Зберігає таблиці стилів і шрифти, які використовували сторінки, щоб плеєр відтворював їх з архіву, а не із сайту; `'none'` нічого не зберігає. Зображення завжди відтворюються із сайту. Застосовується лише при `mode: 'trace'` ([див. Режим трасування](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Знімок екрана для кожного тесту, вбудований в Allure (`image/png`). Потребує `mode: 'trace'` + `traceGranularity: 'test'` |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Відео скрінкасту для кожного тесту, що зберігається згідно із заданою політикою та вбудовується в Allure (`video/webm`). Потребує `mode: 'trace'` + `traceGranularity: 'test'` |
| `emitArtifactsManifest` | `boolean` | `false` | Записує `devtools-artifacts-<sessionId>.json` — загальний індекс усіх створених артефактів плюс стан кожного тесту для репортерів/CI. Автоматично вмикається, коли `@wdio/allure-reporter` є в конфігурації, і примусово вмикається параметром `otel`. Ігнорується в режимі live; режим telemetry завжди записує його |
| `captureAssertions` | `boolean` | `true` | Захоплювати перевірки як рядки дій трасування — `node:assert` плюс успішні/невдалі матчери `expect(...)`. Встановіть `false`, щоб вимкнути |
| `recordOrder` | `boolean` | `false` | Записувати порядок, у якому кожна сторінка отримувала відповіді `fetch`/XHR, таймери, кадри анімації та події введення, а також місце кожної команди в ньому (один додатковий виклик сторінки на команду); зберігається разом зі збереженим тестом і у файлах трасування; Replay network потім відтворює в цьому порядку ([див. Запис порядку подій сторінки](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)) |
| `maskInputs` | `boolean` | `true` | Замінює значення полів пароля на `••••` у відтвореній сторінці та приховує введене в них, а також значення заголовків `Authorization`, `Proxy-Authorization`, `Cookie` і `Set-Cookie` у рядках команд, мережі, консолі та трасуванні — однаково в режимах live і trace. `false` вимикає обидва ([див. Маскування паролів](/docs/devtools/dashboard#password-masking) і [Приховування секретів](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Також маскувати текст і значення кожного елемента, що відповідає цим CSS-селекторам, і все всередині нього у відтвореній сторінці |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Значення, що замінюються на `••••` в усьому, що отримують панель керування та трасування, на додачу до введених паролів, які приховує `maskInputs`: рядки команд, консоль, мережа, DOM, джерела. `{ env: 'NAME' }` зчитує значення з цієї змінної під час запуску; значення коротше за 4 символи ігнорується з попередженням ([див. Приховування секретів](/docs/devtools/dashboard#secret-redaction)) |
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Режими trace і telemetry; у режимі live ігнорується з попередженням. Надсилає маніфести цього запуску в OpenTelemetry наприкінці запуску через необов'язкову peer-залежність `@wdio/opentelemetry`. `pushTimeoutMs` — скільки запуск чекає на надсилання (за замовчуванням `30000`). Див. [OpenTelemetry](/docs/devtools/opentelemetry). |

## Дерево тестів {#test-tree}

Бічна панель показує набори та тести кожного spec-файлу (сценарії та кроки кожної функції Cucumber) у міру їх виконання — однаково на WebdriverIO 9 і 10.

- **Повторні спроби.** Тест із повторними спробами — це один рядок. Його наступна спроба замінює невдалу на тому ж місці, а рядок показує результат останньої спроби з кількістю повторів; для сценарію Cucumber, повтореного через `cucumberOpts.retry`, кількість вказується на сценарії. Невдала спроба все одно записується, тож значення `tracePolicy`, що враховують повторні спроби, її бачать.
- **Невдалі хуки Cucumber.** Хук не проводить жодного кроку як невдалого, тому невдалий `BeforeAll` або `AfterAll` відображається як невдалий рядок своєї функції (`AfterAll` — під сценаріями), а невдалий `Before` або `After` — як невдалий рядок свого сценарію з помилкою хука. Кожен невдалий хук — окремий рядок, названий за його позицією серед хуків того ж типу в тій самій функції чи сценарії, незалежно від того, пройшли вони чи ні: другий хук `After` — це `After #2`, навіть якщо перший пройшов. Коли сценарій із повторною спробою запускається знову, невдалі хуки попередньої спроби зникають із дерева разом з рештою тієї спроби. Хуки Mocha і Jasmine залишаються для власних звітів фреймворку.

## Знімок під час виконання {#runtime-snapshot}

Сервіс додає команду `browser.getSnapshot()`, яка повертає придатне для AI дерево доступності поточної сторінки (`text`) плюс мапу `elements` від коротких посилань (`e1`, `e2`, …) до селекторів:

```ts
const { text, elements } = await browser.getSnapshot({ inViewportOnly: true })
```

Вона зчитує живу сторінку напряму, без накладних витрат режиму трасування. Її локатори завжди використовують портативні CSS / XPath, тож текстовий локатор може відрізнятися від локатора в діалекті WebdriverIO, який показує вкладка A11y плеєра трасувань.

## Початок роботи {#getting-started}

1. Запустіть тести WebdriverIO
2. DevTools UI автоматично відкривається в окремому вікні браузера
3. Тести одразу починають виконуватися з візуалізацією в реальному часі
4. Переглядайте живий попередній перегляд браузера, прогрес тестів і виконання команд
5. Після завершення початкового запуску використовуйте кнопки відтворення, щоб повторно запустити окремі тести або набори
6. Натисніть кнопку зупинки будь-коли, щоб припинити виконання тестів
7. Досліджуйте дії, метадані, логи консолі та вихідний код на вкладках робочої області

## Можливості {#features}

Детально ознайомтеся з можливостями WebDriverIO DevTools:

- **[Інтерактивний повторний запуск і візуалізація тестів](/docs/devtools/wdio/interactive-test-rerunning)** - Попередній перегляд браузера в реальному часі з повторним запуском тестів
- **[Збереження та повторний запуск (порівняння)](/docs/devtools/wdio/preserve-and-rerun)** - Зробіть знімок невдалого тесту, запустіть його повторно та порівняйте два запуски поруч
- **[Підтримка кількох фреймворків](/docs/devtools/wdio/multi-framework-support)** - Працює з Mocha, Jasmine і Cucumber
- **[Логи консолі](/docs/devtools/wdio/console-logs)** - Захоплення та перегляд виводу консолі браузера
- **[Мережеві логи](/docs/devtools/wdio/network-logs)** - Моніторинг викликів API та мережевої активності
- **[Метадані](/docs/devtools/wdio/metadata)** - Capabilities сесії, середовище та час виконання для кожної сесії браузера
- **[TestLens](/docs/devtools/wdio/testlens)** - Перехід до вихідного коду за допомогою інтелектуальної навігації кодом
- **[Скрінкаст сесії](/docs/devtools/wdio/screencast)** - Автоматичний відеозапис сесій браузера
- **[Режим трасування](/docs/devtools/wdio/trace-mode)** - Безінтерфейсний шлях захоплення, що створює портативний артефакт `trace.zip` (без вікна UI); підтримує формати виводу `zip` і `ndjson-directory`, деталізацію на рівні сесії/spec/тесту, політики збереження з урахуванням повторних спроб і необов'язкову щільну `filmstrip` — усе це можна переглянути у власному плеєрі `show-trace`. `DEVTOOLS_CAPTURE_TIMING=1` показує, на що витрачається час захоплення; див. [Вимірювання вартості захоплення](/docs/devtools/wdio/trace-mode#measuring-capture-cost)

## Плеєр трасувань {#trace-player}

Трасування, записане з `mode: 'trace'`, відкривається у власному плеєрі `show-trace` (`npx show-trace path/to/trace.zip`) — подорожі DOM у часі, вкладка A11y і накладання елементів для вибору локатора, вкладка Transcript із Copy-for-LLM, вкладки Errors / Console / Network / Source і часова шкала з перемотуванням (щільна плівка, вкладеність Cucumber Scenario → Step).

Див. сторінку **[Плеєр трасувань](/docs/devtools/trace-player)** для повного огляду та інших сумісних переглядачів.

## Звіти Allure {#allure-reporting}

Коли `@wdio/allure-reporter` є в конфігурації, артефакти режиму трасування (zip-архів трасування, а також знімок екрана й відео для кожного тесту при `traceGranularity: 'test'`) автоматично прикріплюються до звіту Allure, а `emitArtifactsManifest` вмикається автоматично.

Див. **[Інтеграція з Allure](/docs/devtools/allure)** щодо деталей вкладень і параметрів приглушення кроків репортера.

## OpenTelemetry {#opentelemetry}

Встановіть `otel`, щоб наприкінці запуску надсилати кожну спробу тесту до бекенду OpenTelemetry як span. Для цього потрібно встановити `@wdio/opentelemetry` (необов'язкова peer-залежність); працює в режимах trace і telemetry.

```ts title="wdio.conf.ts"
services: [['devtools', {
    mode: 'trace',
    traceGranularity: 'test',
    otel: { artifactBaseUrl: 'https://bucket.example/traces/run-1', traceZips: true }
}]]
```

Налаштування колектора, посилання на відтворення та CLI описано на сторінці [OpenTelemetry](/docs/devtools/opentelemetry).