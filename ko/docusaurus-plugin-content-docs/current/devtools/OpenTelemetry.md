---
id: opentelemetry
title: OpenTelemetry
description: "@wdio/opentelemetry를 사용해 DevTools 테스트 결과를 span으로 OpenTelemetry 백엔드에 전송하고, 각 시도의 trace zip에 대한 재생 링크를 제공합니다."
---

`@wdio/opentelemetry`는 OTLP를 통해 테스트 결과를 OpenTelemetry 백엔드로 전송하므로, 테스트 결과를 다른 텔레메트리 데이터와 함께 확인할 수 있습니다. 각 테스트 시도는 하나의 span이 됩니다. trace zip을 사용하면 최종 시도의 각 액션이 하위 span이 됩니다. zip 파일은 사용자의 버킷에 그대로 보관되며, span의 재생 링크를 통해 [Trace Player](/docs/devtools/trace-player)에서 열 수 있습니다.

이 패키지는 표준 OTLP/HTTP로 내보내므로 모든 OTLP 백엔드와 호환됩니다. 예제 스택은 Grafana와 Tempo를 사용합니다.

## 설치 {#install}

```sh
npm i -D @wdio/opentelemetry
```

`@wdio/opentelemetry`는 `@wdio/devtools-service`의 선택적 peer 의존성이며, 버전 범위는 `>=1.0.0 <2`입니다. `otel` 옵션을 사용하려면 `@wdio/devtools-service` 11.5.0 이상이 필요합니다. `@wdio/opentelemetry`가 없는 상태에서 `otel`을 설정하면 `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`가 로그에 출력되고 실행은 계속됩니다.

## WebdriverIO {#webdriverio}

`otel` 서비스 옵션을 설정합니다. 이 옵션은 `mode: 'trace'`와 `mode: 'telemetry'`에서 동작합니다.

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

| 옵션 | 타입 | 기본값 | 참고 |
|---|---|---|---|
| `artifactBaseUrl` | `string` | - | trace zip을 제공하는 기본 URL입니다. [재생 링크](#replay-links)를 참고하세요. |
| `traceZips` | `boolean` | `false` | 각 테스트의 trace zip을 읽어 액션을 하위 span으로 전송합니다. 테스트별 zip(`traceGranularity: 'test'`)에만 읽을 액션이 있습니다. |
| `pushTimeoutMs` | `number` | `30000` | 실행이 전송을 기다리는 시간입니다. |

- 전송은 실행이 끝날 때 `wdio` 런처에서 수행됩니다. `OTEL_*` 변수는 워커가 아니라 `wdio`를 실행하는 프로세스에 설정하세요.
- `otel`을 설정하면 아티팩트 매니페스트가 강제로 활성화됩니다. `emitArtifactsManifest: false`로 설정하면 서비스가 `emitArtifactsManifest: false is ignored because otel is set` 경고를 출력하고 매니페스트를 그대로 작성합니다.
- 전송이 완료되면 실행 결과에 `[devtools] pushed N test(s) from M manifest(s) across K run(s)` 한 줄이 출력됩니다.
- 전송이 실패하거나 시간 초과되면 경고만 로그에 남습니다. 실행의 종료 코드는 변경되지 않습니다.
- `mode: 'live'`에서는 이 옵션이 무시되며 `otel is ignored in live mode; use trace or telemetry` 경고가 출력됩니다.

### Telemetry 모드 {#telemetry-mode}

`mode: 'telemetry'`는 아티팩트 매니페스트만 작성하고 zip은 작성하지 않습니다. 시도마다 루트 span이 생성되며, 액션 span과 `devtools.failed_action`은 없습니다. 결과만 필요할 때 사용하세요. 이 모드에서는 `traceZips`가 효과가 없으며, 서비스가 `telemetry mode writes no zips, so otel.traceZips has no effect` 경고를 출력합니다.

## 컬렉터 구성 {#configure-the-collector}

컬렉터는 `process.env`에서 읽는 표준 OpenTelemetry 변수로 설정합니다:

| 변수 | 의미 |
|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | 기본 URL입니다. span은 그 아래의 `/v1/traces`로 전송됩니다. |
| `OTEL_EXPORTER_OTLP_HEADERS` | 토큰과 같은 인증 헤더입니다. CI 시크릿에 보관하세요. |
| `OTEL_SERVICE_NAME` | 서비스 이름입니다. 기본값은 `devtools-tests`입니다. |
| `OTEL_RESOURCE_ATTRIBUTES` | `deployment.environment.name=staging`과 같이 쉼표로 구분된 `key=value` 쌍입니다. |

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
npx wdio run wdio.conf.ts
```

GitHub Actions와 GitLab CI에서는 파이프라인과 브랜치가 리소스 속성으로 자동 추가됩니다.

`DEVTOOLS_RUN_ID`는 실행을 그룹화합니다. 한 실행의 모든 span은 동일한 `devtools.run.id`를 가집니다. 안정적인 값을 위해 CI 실행 ID로 설정하세요. 위 코드 조각은 값이 설정되지 않은 경우에만 채웁니다.

CI 작업이 설정할 수 있는 것처럼, 실행을 시작하는 프로세스에 `TRACEPARENT` 변수가 있으면 각 시도가 CI span의 하위로 해당 trace에 합류하므로 전체 작업이 하나의 trace가 됩니다. 유효하지 않은 `TRACEPARENT`는 로그에 기록되고 무시됩니다.

## Nightwatch와 Selenium {#nightwatch-and-selenium}

둘 다 `otel` 옵션이 없습니다. 실행 중에 매니페스트를 기록한 다음 CLI로 전송하세요.

1. 모드를 설정합니다. `telemetry`는 매니페스트만 작성합니다. `trace`는 zip과 매니페스트를 작성합니다.
   - Nightwatch: `globals: nightwatchDevtools({ mode: 'telemetry' })`. trace 모드에서는 `emitArtifactsManifest: true`를 설정하세요. 이 모드에서 매니페스트는 옵트인 방식입니다. 액션 span을 얻으려면 Cucumber에서 `traceGranularity: 'test'`도 필요합니다. `describe`/`it` 및 exports 객체 테스트는 기본 세분성으로 유지하세요. 이러한 테스트는 루트 span만 생성됩니다. Nightwatch는 이들의 테스트별 훅을 모듈당 한 번 실행하므로, `'test'`로 설정하면 첫 번째 테스트에 연결된 슬라이스 하나만 작성됩니다.
   - Selenium: `@wdio/selenium-devtools`의 `DevTools.configure({ mode: 'telemetry' })`. trace 모드에서는 Allure 런타임이 매니페스트를 활성화하지 않는 한 `traceGranularity: 'test'`와 `emitArtifactsManifest: true`를 설정하세요.
2. 실행 후 전송합니다. 셸이 확장할 수 있도록 glob에 따옴표를 붙이지 마세요:

```sh
npx --package=@wdio/opentelemetry wdio-otel push test-results/devtools-artifacts-*.json \
  --artifact-base-url https://bucket.example/traces/run-1 \
  --run-id run-1 \
  --trace-zips
```

glob은 이전 실행에서 `test-results/`에 남긴 매니페스트도 포함하며, `--run-id`는 이를 현재 실행으로 다시 레이블링합니다. 실행 전에 `test-results/`를 비우세요.

| 플래그 | 의미 |
|---|---|
| `--artifact-base-url <url>` | zip을 제공하는 기본 URL입니다. [재생 링크](#replay-links)를 참고하세요. |
| `--run-id <id>` | 모든 span에 사용할 실행 식별자입니다. 기본값: 각 매니페스트의 `runId`, 없으면 경고와 함께 `sessionId`를 사용합니다. |
| `--trace-zips` | 각 테스트의 최종 시도 zip을 읽어 액션을 하위 span으로 전송합니다. |
| `--console-messages` | 콘솔 경고와 오류를 span 이벤트로 전송합니다. `--trace-zips`가 필요합니다. |
| `--ignore-parent-sampling` | 샘플링되지 않은 `TRACEPARENT`에서 기록된 매니페스트도 전송합니다. |
| `--dry-run` | 내보내는 대신 span을 stdout에 출력합니다. 컬렉터가 필요하지 않습니다. |

읽을 수 없거나 유효하지 않은 매니페스트가 있으면 아무것도 내보내기 전에 전체 전송이 중단되고, CLI는 0이 아닌 코드로 종료됩니다.

## 재생 링크 {#replay-links}

폴더 구조를 그대로 유지한 채 `test-results/`를 버킷에 업로드하세요. zip의 `devtools.artifact.url`은 기본 URL 뒤에 매니페스트 폴더 기준 zip의 상대 경로를 붙인 값입니다. 컨테이너 전체 SAS 토큰과 같은 기본 URL의 쿼리는 모든 링크에 유지됩니다. 최종 시도에만 `devtools.artifact.url`이 부여됩니다.

전송은 디스크에서 zip을 읽으므로 업로드를 기다리지 않습니다. 재생 시 호스팅된 플레이어에서 zip이 열립니다: `https://trace.webdriver.io/?trace=<zip URL>`. 플레이어는 `https:` zip만 열 수 있으며, 버킷은 익명 `GET`과 플레이어 origin으로부터의 CORS를 허용해야 합니다. 로컬 `http` 버킷의 경우 zip을 다운로드하여 [Trace Player](/docs/devtools/trace-player)에 드롭하세요.

:::warning
기본 URL의 쿼리는 모든 `devtools.artifact.url` 속성에 포함되어 내보내집니다. 컨테이너 범위의 토큰을 사용하고, 기본 URL이 될 수 없는 객체별 사전 서명 URL은 절대 사용하지 마세요. 전송 과정은 자체적으로 마스킹을 추가하지 않습니다. span 텍스트는 `maskInputs`와 `secrets`가 매니페스트와 zip에서 이미 처리한 부분만 마스킹됩니다. 다음 항목이 내보내집니다: 실패한 테스트 및 실패한 액션 메시지, 모든 액션의 제목과 선택자(`traceZips` / `--trace-zips` 사용 시), 실패한 요청 경로, 콘솔 텍스트(`--console-messages` 사용 시). 버킷에 접근할 수 있는 사람은 누구나 자격 증명 없이 zip을 다운로드할 수 있습니다. zip에는 실행 중 입력되고 표시된 내용이 담기며, `maskInputs`와 `secrets`는 처리 대상인 부분만 마스킹합니다([시크릿 마스킹](/docs/devtools/dashboard#secret-redaction)).
:::

## 로컬에서 사용해 보기 {#try-it-locally}

devtools 저장소의 [o11y 예제](https://github.com/webdriverio/devtools/tree/main/examples/o11y)는 전체 스택을 실행합니다. 해당 폴더에서:

```sh
docker compose up -d
```

`localhost`가 아닌 `127.0.0.1`을 사용하세요. 포트는 다음과 같습니다:

- Grafana: `127.0.0.1:3001`
- OTLP: `127.0.0.1:4317` (gRPC), `127.0.0.1:4318` (HTTP)
- 버킷 S3 API: `127.0.0.1:9000` (`devtools` / `devtools-secret`, 로컬 전용)

"WebdriverIO DevTools - Test Results" 대시보드를 여세요. 패널 구성은 Results by status, Test executions, Failures, Flaky(프로세스 내 재시도만 해당), Executions by status, p95 test duration, Top failing actions, Failing test traces (Tempo), Test results입니다. Replay 열은 `player_base` 변수의 주소에서 zip을 열며, 기본값은 `https://trace.webdriver.io`입니다. Flaky 패널은 제목과 설명에는 프로세스 내 재시도만 해당한다고 되어 있지만, 실제로는 `specFileRetries` 재실행을 포함해 재시도 후 통과한 모든 테스트를 집계합니다. 대시보드 시간 범위를 테스트가 실행된 시점으로 설정하세요. 기본값은 최근 6시간입니다.

## 문제 해결 {#troubleshooting}

- `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`: 패키지를 설치하세요. [설치](#install)를 참고하세요.
- `OpenTelemetry push timed out after <ms> ms; it may be partial or incomplete`: `pushTimeoutMs`를 늘리거나 컬렉터를 확인하세요. 전송을 다시 실행하면 전체 데이터가 다시 전송됩니다.
- `[devtools] OpenTelemetry push failed: ...`: `otel` 옵션을 사용한 전송에서 예외가 발생했습니다. 원인을 수정하고 테스트 실행을 다시 수행하세요.
- `wdio-otel: export failed: ...`: CLI가 span을 내보내지 못해 컬렉터가 배치를 수락하지 않았습니다. 컬렉터를 수정하고 전송을 다시 실행하세요.
- `Could not open the trace URL: Only https URLs can be opened`: zip이 `http` 버킷에 있습니다. `https` 버킷을 사용하거나 zip을 로컬로 다운로드하세요.

## 참조 {#reference}

속성 표는 [패키지 README](https://github.com/webdriverio/devtools/tree/main/packages/otel#stable-attributes)에 있습니다. 실행을 조회할 때 가장 유용한 키는 다음과 같습니다:

- `devtools.run.id`: 실행입니다. 실행당 하나의 값을 가집니다.
- `test.case.result.status`: `pass`, `fail`, `skipped` 또는 해당 시도의 상태입니다.
- `devtools.failed_action`: 최종 시도에서 처음 실패한 액션의 키입니다. `--trace-zips`가 필요합니다.
- `devtools.artifact.url`: 재생용 zip 링크입니다. 최종 시도에만 있습니다.

재시도된 테스트는 시도마다 하나의 루트 span을 가집니다. 한 번만 집계하려면 `devtools.test.final_attempt=true`로 필터링하세요.

trace 내용은 [Trace Mode](/docs/devtools/wdio/trace-mode)를 참고하세요. 모든 옵션은 [Reference](/docs/devtools/reference)를 참고하세요.