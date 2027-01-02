---
id: opentelemetry
title: OpenTelemetry
description: "使用 @wdio/opentelemetry 将 DevTools 测试结果以 span 形式推送到 OpenTelemetry 后端，并为每次尝试附带指向其 trace zip 的回放链接。"
---

`@wdio/opentelemetry` 通过 OTLP 将测试结果推送到 OpenTelemetry 后端，使其与你的其他遥测数据放在一起。每次测试尝试都会成为一个 span。启用 trace zip 后，最终尝试中的每个操作都会成为一个子 span。zip 文件保存在你自己的存储桶中，并可通过 span 上的回放链接在 [Trace Player](/docs/devtools/trace-player) 中打开。

该包导出标准的 OTLP/HTTP，因此适用于任何 OTLP 后端。示例技术栈使用 Grafana 和 Tempo。

## 安装 {#install}

```sh
npm i -D @wdio/opentelemetry
```

`@wdio/opentelemetry` 是 `@wdio/devtools-service` 的可选 peer 依赖，版本范围为 `>=1.0.0 <2`。`otel` 选项需要 `@wdio/devtools-service` 11.5.0 或更高版本。如果未安装 `@wdio/opentelemetry`，设置 `otel` 时会输出日志 `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`，运行会继续进行。

## WebdriverIO {#webdriverio}

设置 `otel` 服务选项。它适用于 `mode: 'trace'` 和 `mode: 'telemetry'`。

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

| 选项 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `artifactBaseUrl` | `string` | - | 提供 trace zip 的基础 URL。参见[回放链接](#replay-links)。 |
| `traceZips` | `boolean` | `false` | 读取每个测试的 trace zip，并将其中的操作作为子 span 推送。只有按测试生成的 zip（`traceGranularity: 'test'`）才包含可读取的操作。 |
| `pushTimeoutMs` | `number` | `30000` | 运行等待推送完成的时长。 |

- 推送在运行结束时于 `wdio` 启动器中执行。请在运行 `wdio` 的进程上设置 `OTEL_*` 变量，而不是在 worker 中设置。
- 设置 `otel` 会强制启用 artifacts manifest。如果设置了 `emitArtifactsManifest: false`，服务会发出警告 `emitArtifactsManifest: false is ignored because otel is set`，并仍然写入 manifest。
- 推送完成后，运行会输出一行：`[devtools] pushed N test(s) from M manifest(s) across K run(s)`。
- 推送失败或超时只会记录一条警告，不会改变运行的退出码。
- 在 `mode: 'live'` 下，该选项会被忽略，并发出警告 `otel is ignored in live mode; use trace or telemetry`。

### Telemetry 模式 {#telemetry-mode}

`mode: 'telemetry'` 只写入 artifacts manifest，不生成 zip。每次尝试会得到一个根 span，没有操作 span，也没有 `devtools.failed_action`。当你只需要测试结果时使用此模式。在该模式下 `traceZips` 不起作用，服务会发出警告 `telemetry mode writes no zips, so otel.traceZips has no effect`。

## 配置 collector {#configure-the-collector}

collector 通过标准的 OpenTelemetry 变量进行配置，从 `process.env` 中读取：

| 变量 | 含义 |
|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | 基础 URL。span 会发送到其下的 `/v1/traces`。 |
| `OTEL_EXPORTER_OTLP_HEADERS` | 认证请求头，例如 token。请将其保存在 CI secrets 中。 |
| `OTEL_SERVICE_NAME` | 服务名称。默认为 `devtools-tests`。 |
| `OTEL_RESOURCE_ATTRIBUTES` | 以逗号分隔的 `key=value` 对，例如 `deployment.environment.name=staging`。 |

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
npx wdio run wdio.conf.ts
```

在 GitHub Actions 和 GitLab CI 下，流水线和分支会自动作为资源属性添加。

`DEVTOOLS_RUN_ID` 用于对一次运行进行分组：同一次运行的所有 span 都带有相同的 `devtools.run.id`。将其设置为你的 CI 运行 ID 可获得稳定的值。上面的代码片段仅在其未设置时才进行填充。

如果启动运行的进程带有 `TRACEPARENT` 变量（CI 作业可以设置该变量），则每次尝试都会作为 CI span 的子 span 加入该 trace，从而使整个作业成为一个 trace。无效的 `TRACEPARENT` 会被记录并忽略。

## Nightwatch 和 Selenium {#nightwatch-and-selenium}

两者都没有 `otel` 选项。需要在运行期间记录 manifest，然后使用 CLI 推送。

1. 设置模式。`telemetry` 只写入 manifest。`trace` 会写入 zip 和 manifest。
   - Nightwatch：`globals: nightwatchDevtools({ mode: 'telemetry' })`。在 trace 模式下，请设置 `emitArtifactsManifest: true`；该模式下 manifest 需要手动启用。若要获得操作 span，Cucumber 还需要设置 `traceGranularity: 'test'`。`describe`/`it` 和 exports 对象形式的测试请保持默认粒度；这些测试将只有根 span。Nightwatch 对每个模块只运行一次其按测试的 hook，因此 `'test'` 只会写入一个以第一个测试为键的切片。
   - Selenium：`DevTools.configure({ mode: 'telemetry' })`，来自 `@wdio/selenium-devtools`。在 trace 模式下，请设置 `traceGranularity: 'test'` 和 `emitArtifactsManifest: true`，除非 Allure 运行时已启用 manifest。
2. 在运行结束后推送。glob 不要加引号，以便由 shell 展开：

```sh
npx --package=@wdio/opentelemetry wdio-otel push test-results/devtools-artifacts-*.json \
  --artifact-base-url https://bucket.example/traces/run-1 \
  --run-id run-1 \
  --trace-zips
```

该 glob 也会匹配之前运行遗留在 `test-results/` 中的 manifest，而 `--run-id` 会将它们重新标记为本次运行。请在运行前清空 `test-results/`。

| 标志 | 含义 |
|---|---|
| `--artifact-base-url <url>` | 提供 zip 的基础 URL。参见[回放链接](#replay-links)。 |
| `--run-id <id>` | 所有 span 的运行标识。默认：每个 manifest 的 `runId`，否则为其 `sessionId`，并发出警告。 |
| `--trace-zips` | 读取每个测试最终尝试的 zip，并将其中的操作作为子 span 推送。 |
| `--console-messages` | 将控制台警告和错误作为 span 事件推送。需要 `--trace-zips`。 |
| `--ignore-parent-sampling` | 即使 manifest 是在未采样的 `TRACEPARENT` 下记录的，也照样推送。 |
| `--dry-run` | 将 span 打印到 stdout 而不是导出。无需 collector。 |

任何无法读取或无效的 manifest 都会在导出之前中止整个推送，并且 CLI 会以非零状态退出。

## 回放链接 {#replay-links}

将 `test-results/` 上传到存储桶，并保持其目录结构不变。zip 的 `devtools.artifact.url` 由基础 URL 加上该 zip 相对于 manifest 所在目录的路径组成。基础 URL 上的查询参数（例如容器级别的 SAS token）会保留在每个链接上。只有最终尝试会获得 `devtools.artifact.url`。

推送从磁盘读取 zip，因此不会等待上传完成。回放会在托管的播放器中打开 zip：`https://trace.webdriver.io/?trace=<zip URL>`。播放器只能打开 `https:` 的 zip，并且存储桶必须允许匿名 `GET` 以及来自播放器源的 CORS。对于本地 `http` 存储桶，请下载 zip 并将其拖放到 [Trace Player](/docs/devtools/trace-player) 中。

:::warning
基础 URL 的查询参数会导出到每个 `devtools.artifact.url` 属性中。请使用容器范围的 token，切勿使用针对单个对象的预签名 URL，因为它无法作为基础 URL。推送本身不会进行任何脱敏：span 文本仅在 `maskInputs` 和 `secrets` 已在 manifest 和 zip 中覆盖的地方才会被脱敏。以下内容会被导出：失败测试和失败操作的消息、每个操作的标题和选择器（使用 `traceZips` / `--trace-zips` 时）、失败请求的路径，以及控制台文本（使用 `--console-messages` 时）。任何能够访问存储桶的人都可以无需凭据下载其中的 zip。zip 中包含运行期间输入和显示的内容，而 `maskInputs` 和 `secrets` 只会脱敏其覆盖的内容（[密钥脱敏](/docs/devtools/dashboard#secret-redaction)）。
:::

## 在本地试用 {#try-it-locally}

devtools 仓库中的 [o11y 示例](https://github.com/webdriverio/devtools/tree/main/examples/o11y)可以运行整套技术栈。在其目录下执行：

```sh
docker compose up -d
```

请使用 `127.0.0.1`，而不是 `localhost`。端口如下：

- Grafana：`127.0.0.1:3001`
- OTLP：`127.0.0.1:4317`（gRPC）、`127.0.0.1:4318`（HTTP）
- 存储桶 S3 API：`127.0.0.1:9000`（`devtools` / `devtools-secret`，仅限本地使用）

打开 "WebdriverIO DevTools - Test Results" 仪表板。其面板包括 Results by status、Test executions、Failures、Flaky（仅限进程内重试）、Executions by status、p95 test duration、Top failing actions、Failing test traces (Tempo) 和 Test results。Replay 列会在 `player_base` 变量指定的地址打开 zip，默认为 `https://trace.webdriver.io`。尽管 Flaky 面板的标题和描述称仅统计进程内重试，它实际上会统计所有在重试后通过的测试，包括 `specFileRetries` 重新运行的测试。请将仪表板的时间范围设置为测试运行的时间；默认为最近 6 小时。

## 故障排除 {#troubleshooting}

- `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`：安装该包。参见[安装](#install)。
- `OpenTelemetry push timed out after <ms> ms; it may be partial or incomplete`：增大 `pushTimeoutMs`，或检查 collector。重新执行推送会再次发送全部数据。
- `[devtools] OpenTelemetry push failed: ...`：使用 `otel` 选项的推送抛出了异常。修复原因后重新执行测试运行。
- `wdio-otel: export failed: ...`：CLI 无法导出 span，即 collector 未接受某个批次。修复 collector 后重新执行推送。
- `Could not open the trace URL: Only https URLs can be opened`：zip 位于 `http` 存储桶上。请使用 `https` 存储桶，或将 zip 下载到本地。

## 参考 {#reference}

属性表位于[包的 README](https://github.com/webdriverio/devtools/tree/main/packages/otel#stable-attributes) 中。查询运行时，以下键最为有用：

- `devtools.run.id`：运行标识。每次运行一个值。
- `test.case.result.status`：`pass`、`fail`、`skipped`，或该尝试的状态。
- `devtools.failed_action`：最终尝试中第一个失败操作的键。需要 `--trace-zips`。
- `devtools.artifact.url`：回放 zip 链接。仅限最终尝试。

被重试的测试每次尝试都有一个根 span。按 `devtools.test.final_attempt=true` 过滤即可只统计一次。

关于 trace 的内容，请参见 [Trace Mode](/docs/devtools/wdio/trace-mode)。关于所有选项，请参见[参考](/docs/devtools/reference)。