---
id: opentelemetry
title: OpenTelemetry
description: "Надсилайте результати тестів DevTools до бекенду OpenTelemetry у вигляді спанів із посиланням для відтворення на trace zip кожної спроби за допомогою @wdio/opentelemetry."
---

`@wdio/opentelemetry` надсилає результати тестів до бекенду OpenTelemetry через OTLP, тож вони зберігаються поруч з іншою вашою телеметрією. Кожна спроба тесту стає спаном. З trace zip кожна дія останньої спроби стає дочірнім спаном. Zip-файли залишаються у вашому власному бакеті й відкриваються в [Trace Player](/docs/devtools/trace-player) за посиланням для відтворення на спані.

Пакет експортує дані за стандартним OTLP/HTTP, тому працює з будь-яким OTLP-бекендом. Приклад стеку використовує Grafana з Tempo.

## Встановлення {#install}

```sh
npm i -D @wdio/opentelemetry
```

`@wdio/opentelemetry` є необов'язковою peer-залежністю `@wdio/devtools-service` з діапазоном версій `>=1.0.0 <2`. Опція `otel` потребує `@wdio/devtools-service` версії 11.5.0 або новішої. Без `@wdio/opentelemetry` встановлення `otel` виводить у лог `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`, і запуск продовжується.

## WebdriverIO {#webdriverio}

Встановіть опцію сервісу `otel`. Вона працює в `mode: 'trace'` та `mode: 'telemetry'`.

```ts title="wdio.conf.ts"
process.env.DEVTOOLS_RUN_ID ??= `local-${Date.now()}`

export const config = {
    // ... your existing config ...
    services: [['devtools', {
        mode: 'trace',
        traceGranularity: 'test',
        otel: {
            artifactBaseUrl: `https://bucket.example/traces/${process.env.DEVTOOLS_RUN_ID}`,
            traceZips: true
        }
    }]]
}
```

| Опція | Тип | За замовчуванням | Примітки |
|---|---|---|---|
| `artifactBaseUrl` | `string` | - | Базова URL-адреса, з якої віддаються trace zip. Див. [Посилання для відтворення](#replay-links). |
| `traceZips` | `boolean` | `false` | Зчитувати trace zip кожного тесту й надсилати його дії як дочірні спани. Дії для зчитування мають лише zip-файли окремих тестів (`traceGranularity: 'test'`). |
| `pushTimeoutMs` | `number` | `30000` | Скільки часу запуск очікує на завершення надсилання. |

- Надсилання виконується в лаунчері `wdio` наприкінці запуску. Встановлюйте змінні `OTEL_*` для процесу, який запускає `wdio`, а не у воркері.
- Встановлення `otel` примусово вмикає маніфест артефактів. З `emitArtifactsManifest: false` сервіс попереджає `emitArtifactsManifest: false is ignored because otel is set` і все одно його записує.
- Після завершення надсилання запуск виводить один рядок: `[devtools] pushed N test(s) from M manifest(s) across K run(s)`.
- Невдале надсилання або надсилання з перевищенням часу очікування лише виводить попередження. Код завершення запуску не змінюється.
- У `mode: 'live'` опція ігнорується з попередженням `otel is ignored in live mode; use trace or telemetry`.

### Режим телеметрії {#telemetry-mode}

`mode: 'telemetry'` записує маніфест артефактів без zip-файлів. Ви отримуєте кореневий спан для кожної спроби, без спанів дій і без `devtools.failed_action`. Використовуйте його, коли вам потрібні лише результати. `traceZips` у цьому режимі не має жодного ефекту, і сервіс попереджає `telemetry mode writes no zips, so otel.traceZips has no effect`.

## Налаштування колектора {#configure-the-collector}

Колектор налаштовується стандартними змінними OpenTelemetry, які зчитуються з `process.env`:

| Змінна | Значення |
|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | Базова URL-адреса. Спани надсилаються на `/v1/traces` відносно неї. |
| `OTEL_EXPORTER_OTLP_HEADERS` | Заголовки автентифікації, наприклад токен. Зберігайте їх у секретах CI. |
| `OTEL_SERVICE_NAME` | Назва сервісу. За замовчуванням `devtools-tests`. |
| `OTEL_RESOURCE_ATTRIBUTES` | Пари `key=value`, розділені комами, наприклад `deployment.environment.name=staging`. |

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
npx wdio run wdio.conf.ts
```

У GitHub Actions та GitLab CI пайплайн і гілка автоматично додаються як атрибути ресурсу.

`DEVTOOLS_RUN_ID` групує запуск: кожен спан запуску містить однаковий `devtools.run.id`. Встановіть у нього ID вашого запуску CI, щоб отримати стабільне значення. Фрагмент вище заповнює його лише тоді, коли він не встановлений.

Якщо процес, що стартує запуск, має змінну `TRACEPARENT` (її може встановити завдання CI), кожна спроба приєднується до цього трейсу як дочірній елемент спану CI, тож усе завдання стає одним трейсом. Некоректний `TRACEPARENT` записується в лог та ігнорується.

## Nightwatch і Selenium {#nightwatch-and-selenium}

Жоден із них не має опції `otel`. Запишіть маніфест під час запуску, а потім надішліть його за допомогою CLI.

1. Встановіть режим. `telemetry` записує лише маніфест. `trace` записує zip-файли та маніфест.
   - Nightwatch: `globals: nightwatchDevtools({ mode: 'telemetry' })`. У режимі trace встановіть `emitArtifactsManifest: true`; там маніфест вмикається за бажанням. Для спанів дій Cucumber також потребує `traceGranularity: 'test'`. Для тестів `describe`/`it` і тестів у вигляді exports-об'єкта залишайте гранулярність за замовчуванням; такі тести тоді отримують лише кореневі спани. Nightwatch виконує їхні хуки для окремих тестів один раз на модуль, тож `'test'` записує один фрагмент, прив'язаний до першого тесту.
   - Selenium: `DevTools.configure({ mode: 'telemetry' })` з `@wdio/selenium-devtools`. У режимі trace встановіть `traceGranularity: 'test'` і `emitArtifactsManifest: true`, якщо маніфест не вмикає середовище виконання Allure.
2. Надішліть після запуску. Не беріть glob у лапки, щоб оболонка його розгорнула:

```sh
npx --package=@wdio/opentelemetry wdio-otel push test-results/devtools-artifacts-*.json \
  --artifact-base-url https://bucket.example/traces/run-1 \
  --run-id run-1 \
  --trace-zips
```

Glob також підхоплює маніфести, залишені в `test-results/` попередніми запусками, а `--run-id` перепозначає їх як поточний запуск. Очищайте `test-results/` перед запуском.

| Прапорець | Значення |
|---|---|
| `--artifact-base-url <url>` | Базова URL-адреса, з якої віддаються zip-файли. Див. [Посилання для відтворення](#replay-links). |
| `--run-id <id>` | Ідентифікатор запуску для кожного спану. За замовчуванням: `runId` кожного маніфесту, інакше його `sessionId`, з попередженням. |
| `--trace-zips` | Зчитувати zip останньої спроби кожного тесту й надсилати його дії як дочірні спани. |
| `--console-messages` | Надсилати попередження та помилки консолі як події спанів. Потребує `--trace-zips`. |
| `--ignore-parent-sampling` | Усе одно надсилати маніфести, записані з невибраним (unsampled) `TRACEPARENT`. |
| `--dry-run` | Виводити спани в stdout замість експорту. Не потребує колектора. |

Маніфест, який неможливо прочитати, або некоректний маніфест зупиняє все надсилання до того, як будь-що буде експортовано, і CLI завершується з ненульовим кодом.

## Посилання для відтворення {#replay-links}

Завантажте `test-results/` у бакет, зберігши структуру папок. `devtools.artifact.url` для zip — це базова URL-адреса з доданим шляхом до zip відносно папки маніфесту. Query-параметри базової адреси, як-от SAS-токен для всього контейнера, зберігаються в кожному посиланні. `devtools.artifact.url` отримує лише остання спроба.

Надсилання зчитує zip-файли з диска, тож не очікує на завершення завантаження в бакет. Відтворення відкриває zip у розміщеному плеєрі: `https://trace.webdriver.io/?trace=<zip URL>`. Плеєр відкриває лише zip-файли за `https:`, а бакет має дозволяти анонімний `GET` і CORS з origin плеєра. Для локального бакета за `http` завантажте zip і перетягніть його в [Trace Player](/docs/devtools/trace-player).

:::warning
Query базової URL-адреси експортується в кожному атрибуті `devtools.artifact.url`. Використовуйте токен рівня контейнера, а не попередньо підписану URL-адресу окремого об'єкта, яка не може слугувати базовою. Надсилання не виконує власного приховування даних: текст спанів приховується лише там, де це вже зробили `maskInputs` і `secrets` у маніфесті та zip-файлах. Експортуються: повідомлення про невдалі тести й невдалі дії, заголовок і селектор кожної дії (з `traceZips` / `--trace-zips`), шляхи невдалих запитів і текст консолі (з `--console-messages`). Будь-хто з доступом до бакета може завантажити його zip-файли без облікових даних. Zip-файли містять те, що запуск вводив і відображав, а `maskInputs` і `secrets` приховують лише те, що охоплюють ([Приховування секретів](/docs/devtools/dashboard#secret-redaction)).
:::

## Спробуйте локально {#try-it-locally}

[Приклад o11y](https://github.com/webdriverio/devtools/tree/main/examples/o11y) у репозиторії devtools запускає весь стек. З його папки:

```sh
docker compose up -d
```

Використовуйте `127.0.0.1`, а не `localhost`. Порти:

- Grafana: `127.0.0.1:3001`
- OTLP: `127.0.0.1:4317` (gRPC), `127.0.0.1:4318` (HTTP)
- S3 API бакета: `127.0.0.1:9000` (`devtools` / `devtools-secret`, лише для локального використання)

Відкрийте дашборд «WebdriverIO DevTools - Test Results». Його панелі: Results by status, Test executions, Failures, Flaky (лише повтори в межах процесу), Executions by status, p95 test duration, Top failing actions, Failing test traces (Tempo) і Test results. Стовпець Replay відкриває zip-файли за змінною `player_base`, яка за замовчуванням дорівнює `https://trace.webdriver.io`. Панель Flaky враховує кожен тест, що пройшов після повтору, включно з перезапусками `specFileRetries`, попри те, що її назва й опис вказують лише на повтори в межах процесу. Встановіть діапазон часу дашборда на період виконання тестів; за замовчуванням це останні 6 годин.

## Усунення несправностей {#troubleshooting}

- `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`: встановіть пакет. Див. [Встановлення](#install).
- `OpenTelemetry push timed out after <ms> ms; it may be partial or incomplete`: збільште `pushTimeoutMs` або перевірте колектор. Повторне надсилання відправляє весь набір знову.
- `[devtools] OpenTelemetry push failed: ...`: надсилання з опцією `otel` завершилося винятком. Усуньте причину й перезапустіть тестовий запуск.
- `wdio-otel: export failed: ...`: CLI не зміг експортувати спани, тобто колектор не прийняв пакет. Виправте колектор і повторіть надсилання.
- `Could not open the trace URL: Only https URLs can be opened`: zip розміщено в бакеті за `http`. Використовуйте бакет за `https` або завантажте zip локально.

## Довідка {#reference}

Таблицю атрибутів наведено в [README пакета](https://github.com/webdriverio/devtools/tree/main/packages/otel#stable-attributes). Ці ключі найкорисніші під час запитів до запусків:

- `devtools.run.id`: запуск. Одне значення на запуск.
- `test.case.result.status`: `pass`, `fail`, `skipped` або стан спроби.
- `devtools.failed_action`: ключ першої невдалої дії в останній спробі. Потребує `--trace-zips`.
- `devtools.artifact.url`: посилання на zip для відтворення. Лише для останньої спроби.

Повторений тест має один кореневий спан на кожну спробу. Фільтруйте за `devtools.test.final_attempt=true`, щоб врахувати його один раз.

Про вміст трейсів див. [Trace Mode](/docs/devtools/wdio/trace-mode). Про всі опції див. [Довідка](/docs/devtools/reference).