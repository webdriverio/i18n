---
id: opentelemetry
title: OpenTelemetry
description: "Отправка результатов тестов DevTools в бэкенд OpenTelemetry в виде спанов со ссылкой для воспроизведения на trace zip каждой попытки с помощью @wdio/opentelemetry."
---

`@wdio/opentelemetry` отправляет результаты тестов в бэкенд OpenTelemetry по протоколу OTLP, чтобы они находились рядом с остальной вашей телеметрией. Каждая попытка теста становится спаном. При использовании trace zip каждое действие финальной попытки становится дочерним спаном. Zip-архивы хранятся в вашем собственном бакете и открываются в [Trace Player](/docs/devtools/trace-player) по ссылке для воспроизведения из спана.

Пакет экспортирует данные по стандартному OTLP/HTTP, поэтому работает с любым OTLP-бэкендом. В примере используется Grafana с Tempo.

## Установка {#install}

```sh
npm i -D @wdio/opentelemetry
```

`@wdio/opentelemetry` — необязательная peer-зависимость `@wdio/devtools-service` с диапазоном версий `>=1.0.0 <2`. Для опции `otel` требуется `@wdio/devtools-service` версии 11.5.0 или новее. Если `@wdio/opentelemetry` не установлен, при заданной опции `otel` в лог выводится `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`, и запуск продолжается.

## WebdriverIO {#webdriverio}

Задайте опцию сервиса `otel`. Она работает в режимах `mode: 'trace'` и `mode: 'telemetry'`.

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

| Опция | Тип | По умолчанию | Примечания |
|---|---|---|---|
| `artifactBaseUrl` | `string` | - | Базовый URL, с которого раздаются trace zip. См. [Ссылки для воспроизведения](#replay-links). |
| `traceZips` | `boolean` | `false` | Читать trace zip каждого теста и отправлять его действия как дочерние спаны. Действия для чтения есть только в zip-архивах на уровне теста (`traceGranularity: 'test'`). |
| `pushTimeoutMs` | `number` | `30000` | Сколько времени запуск ожидает завершения отправки. |

- Отправка выполняется в лаунчере `wdio` в конце запуска. Задавайте переменные `OTEL_*` для процесса, который запускает `wdio`, а не в воркере.
- Установка `otel` принудительно включает манифест артефактов. При `emitArtifactsManifest: false` сервис выводит предупреждение `emitArtifactsManifest: false is ignored because otel is set` и всё равно записывает манифест.
- По завершении отправки выводится одна строка: `[devtools] pushed N test(s) from M manifest(s) across K run(s)`.
- Неудачная отправка или отправка с превышением времени ожидания лишь выводит предупреждение. Код завершения запуска не меняется.
- В режиме `mode: 'live'` опция игнорируется с предупреждением `otel is ignored in live mode; use trace or telemetry`.

### Режим телеметрии {#telemetry-mode}

`mode: 'telemetry'` записывает манифест артефактов без zip-архивов. Вы получаете корневой спан для каждой попытки, без спанов действий и без `devtools.failed_action`. Используйте этот режим, когда вам нужны только результаты. `traceZips` в нём не действует, и сервис выводит предупреждение `telemetry mode writes no zips, so otel.traceZips has no effect`.

## Настройка коллектора {#configure-the-collector}

Коллектор настраивается стандартными переменными OpenTelemetry, которые читаются из `process.env`:

| Переменная | Значение |
|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | Базовый URL. Спаны отправляются на `/v1/traces` относительно него. |
| `OTEL_EXPORTER_OTLP_HEADERS` | Заголовки авторизации, например токен. Храните их в секретах CI. |
| `OTEL_SERVICE_NAME` | Имя сервиса. По умолчанию `devtools-tests`. |
| `OTEL_RESOURCE_ATTRIBUTES` | Пары `key=value` через запятую, например `deployment.environment.name=staging`. |

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
npx wdio run wdio.conf.ts
```

В GitHub Actions и GitLab CI пайплайн и ветка автоматически добавляются как атрибуты ресурса.

`DEVTOOLS_RUN_ID` группирует запуск: каждый спан запуска несёт одинаковый `devtools.run.id`. Установите в него ID запуска CI, чтобы получить стабильное значение. Приведённый выше фрагмент заполняет его, только если он не задан.

Если у процесса, запускающего тесты, есть переменная `TRACEPARENT` (её может задать задача CI), каждая попытка присоединяется к этому трейсу как дочерний элемент спана CI, так что вся задача становится одним трейсом. Некорректный `TRACEPARENT` логируется и игнорируется.

## Nightwatch и Selenium {#nightwatch-and-selenium}

Ни в одном из них нет опции `otel`. Запишите манифест во время запуска, а затем отправьте его с помощью CLI.

1. Задайте режим. `telemetry` записывает только манифест. `trace` записывает zip-архивы и манифест.
   - Nightwatch: `globals: nightwatchDevtools({ mode: 'telemetry' })`. В режиме trace задайте `emitArtifactsManifest: true`; там манифест включается явно. Для спанов действий Cucumber также требует `traceGranularity: 'test'`. Для тестов в стиле `describe`/`it` и exports-object оставьте гранулярность по умолчанию; такие тесты получают только корневые спаны. Nightwatch выполняет их хуки на уровне теста один раз на модуль, поэтому `'test'` запишет один фрагмент, привязанный к первому тесту.
   - Selenium: `DevTools.configure({ mode: 'telemetry' })` из `@wdio/selenium-devtools`. В режиме trace задайте `traceGranularity: 'test'` и `emitArtifactsManifest: true`, если только манифест не включается средой выполнения Allure.
2. Выполните отправку после запуска. Не заключайте glob в кавычки, чтобы оболочка его раскрыла:

```sh
npx --package=@wdio/opentelemetry wdio-otel push test-results/devtools-artifacts-*.json \
  --artifact-base-url https://bucket.example/traces/run-1 \
  --run-id run-1 \
  --trace-zips
```

Glob также захватывает манифесты, оставшиеся в `test-results/` от предыдущих запусков, а `--run-id` помечает их как текущий запуск. Очищайте `test-results/` перед запуском.

| Флаг | Значение |
|---|---|
| `--artifact-base-url <url>` | Базовый URL, с которого раздаются zip-архивы. См. [Ссылки для воспроизведения](#replay-links). |
| `--run-id <id>` | Идентификатор запуска для каждого спана. По умолчанию: `runId` каждого манифеста, иначе его `sessionId` с предупреждением. |
| `--trace-zips` | Читать zip финальной попытки каждого теста и отправлять его действия как дочерние спаны. |
| `--console-messages` | Отправлять предупреждения и ошибки консоли как события спанов. Требует `--trace-zips`. |
| `--ignore-parent-sampling` | Всё равно отправлять манифесты, записанные под несэмплированным `TRACEPARENT`. |
| `--dry-run` | Выводить спаны в stdout вместо экспорта. Коллектор не нужен. |

Нечитаемый или некорректный манифест останавливает всю отправку до экспорта чего-либо, и CLI завершается с ненулевым кодом.

## Ссылки для воспроизведения {#replay-links}

Загрузите `test-results/` в бакет с сохранением структуры папок. `devtools.artifact.url` для zip-архива — это базовый URL, к которому добавлен путь к zip относительно папки манифеста. Query-параметры базового URL, например SAS-токен на весь контейнер, сохраняются в каждой ссылке. `devtools.artifact.url` получает только финальная попытка.

Отправка читает zip-архивы с диска, поэтому не ждёт завершения загрузки. Воспроизведение открывает zip в размещённом плеере: `https://trace.webdriver.io/?trace=<zip URL>`. Плеер открывает только zip-архивы по `https:`, а бакет должен разрешать анонимный `GET` и CORS с origin плеера. Для локального бакета по `http` скачайте zip и перетащите его в [Trace Player](/docs/devtools/trace-player).

:::warning
Query-параметры базового URL экспортируются в каждом атрибуте `devtools.artifact.url`. Используйте токен с областью действия на контейнер, а не предподписанный URL для отдельного объекта, который не может быть базовым. Отправка не добавляет собственного маскирования: текст спанов маскируется только там, где его уже покрыли `maskInputs` и `secrets` в манифесте и zip-архивах. Экспортируются: сообщения упавших тестов и упавших действий, заголовок и селектор каждого действия (с `traceZips` / `--trace-zips`), пути неудавшихся запросов и текст консоли (с `--console-messages`). Любой, у кого есть доступ к бакету, может скачать его zip-архивы без учётных данных. Zip-архивы содержат то, что вводилось и отображалось во время запуска, а `maskInputs` и `secrets` маскируют только то, что они покрывают ([Маскирование секретов](/docs/devtools/dashboard#secret-redaction)).
:::

## Попробуйте локально {#try-it-locally}

[Пример o11y](https://github.com/webdriverio/devtools/tree/main/examples/o11y) в репозитории devtools запускает весь стек. Из его папки выполните:

```sh
docker compose up -d
```

Используйте `127.0.0.1`, а не `localhost`. Порты:

- Grafana: `127.0.0.1:3001`
- OTLP: `127.0.0.1:4317` (gRPC), `127.0.0.1:4318` (HTTP)
- S3 API бакета: `127.0.0.1:9000` (`devtools` / `devtools-secret`, только для локального использования)

Откройте дашборд «WebdriverIO DevTools - Test Results». Его панели: Results by status, Test executions, Failures, Flaky (только повторы внутри процесса), Executions by status, p95 test duration, Top failing actions, Failing test traces (Tempo) и Test results. Столбец Replay открывает zip-архивы по адресу из переменной `player_base`, которая по умолчанию равна `https://trace.webdriver.io`. Панель Flaky учитывает каждый тест, прошедший после повтора, включая перезапуски `specFileRetries`, несмотря на то что в её заголовке и описании указано «только внутри процесса». Установите временной диапазон дашборда на время выполнения тестов; по умолчанию это последние 6 часов.

## Устранение неполадок {#troubleshooting}

- `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`: установите пакет. См. [Установка](#install).
- `OpenTelemetry push timed out after <ms> ms; it may be partial or incomplete`: увеличьте `pushTimeoutMs` или проверьте коллектор. Повторная отправка снова передаёт весь набор.
- `[devtools] OpenTelemetry push failed: ...`: отправка с опцией `otel` выбросила исключение. Устраните причину и перезапустите тесты.
- `wdio-otel: export failed: ...`: CLI не смог экспортировать спаны, то есть коллектор не принял пакет. Исправьте коллектор и повторите отправку.
- `Could not open the trace URL: Only https URLs can be opened`: zip находится в бакете по `http`. Используйте бакет с `https` или скачайте zip локально.

## Справочник {#reference}

Таблица атрибутов приведена в [README пакета](https://github.com/webdriverio/devtools/tree/main/packages/otel#stable-attributes). Эти ключи наиболее полезны при запросах по запускам:

- `devtools.run.id`: запуск. Одно значение на запуск.
- `test.case.result.status`: `pass`, `fail`, `skipped` или состояние попытки.
- `devtools.failed_action`: ключ первого упавшего действия в финальной попытке. Требует `--trace-zips`.
- `devtools.artifact.url`: ссылка на zip для воспроизведения. Только для финальной попытки.

У повторённого теста есть по одному корневому спану на каждую попытку. Фильтруйте по `devtools.test.final_attempt=true`, чтобы учитывать его один раз.

О содержимом трейса см. [Trace Mode](/docs/devtools/wdio/trace-mode). Все опции описаны в разделе [Справочник](/docs/devtools/reference).