---
id: opentelemetry
title: OpenTelemetry
description: "Đẩy kết quả kiểm thử của DevTools lên backend OpenTelemetry dưới dạng span, kèm liên kết phát lại đến tệp zip trace của từng lần chạy, bằng @wdio/opentelemetry."
---

`@wdio/opentelemetry` đẩy kết quả kiểm thử lên một backend OpenTelemetry qua OTLP, để chúng nằm cạnh các dữ liệu telemetry khác của bạn. Mỗi lần chạy (attempt) của một bài kiểm thử trở thành một span. Với tệp zip trace, mỗi hành động của lần chạy cuối cùng trở thành một span con. Các tệp zip vẫn nằm trong bucket của riêng bạn và được mở trong [Trace Player](/docs/devtools/trace-player) từ liên kết phát lại trên span.

Gói này xuất theo chuẩn OTLP/HTTP, nên hoạt động với mọi backend OTLP. Bộ ví dụ sử dụng Grafana cùng Tempo.

## Cài đặt {#install}

```sh
npm i -D @wdio/opentelemetry
```

`@wdio/opentelemetry` là một peer tùy chọn của `@wdio/devtools-service`, với phạm vi phiên bản `>=1.0.0 <2`. Tùy chọn `otel` yêu cầu `@wdio/devtools-service` 11.5.0 trở lên. Nếu không có `@wdio/opentelemetry`, việc đặt `otel` sẽ ghi log `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry` và lần chạy vẫn tiếp tục.

## WebdriverIO {#webdriverio}

Đặt tùy chọn dịch vụ `otel`. Tùy chọn này hoạt động ở `mode: 'trace'` và `mode: 'telemetry'`.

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

| Tùy chọn | Kiểu | Mặc định | Ghi chú |
|---|---|---|---|
| `artifactBaseUrl` | `string` | - | URL gốc nơi phục vụ các tệp zip trace. Xem [Liên kết phát lại](#replay-links). |
| `traceZips` | `boolean` | `false` | Đọc tệp zip trace của từng bài kiểm thử và đẩy các hành động của nó dưới dạng span con. Chỉ các tệp zip theo từng bài kiểm thử (`traceGranularity: 'test'`) mới có hành động để đọc. |
| `pushTimeoutMs` | `number` | `30000` | Thời gian lần chạy chờ quá trình đẩy. |

- Quá trình đẩy chạy trong launcher `wdio` vào cuối lần chạy. Hãy đặt các biến `OTEL_*` trên tiến trình chạy `wdio`, không phải trong worker.
- Việc đặt `otel` buộc bật artifacts manifest. Với `emitArtifactsManifest: false`, dịch vụ sẽ cảnh báo `emitArtifactsManifest: false is ignored because otel is set` và vẫn ghi manifest.
- Khi quá trình đẩy hoàn tất, lần chạy in ra một dòng: `[devtools] pushed N test(s) from M manifest(s) across K run(s)`.
- Quá trình đẩy thất bại hoặc hết thời gian chỉ ghi một cảnh báo. Mã thoát của lần chạy không thay đổi.
- Ở `mode: 'live'`, tùy chọn này bị bỏ qua kèm cảnh báo `otel is ignored in live mode; use trace or telemetry`.

### Chế độ telemetry {#telemetry-mode}

`mode: 'telemetry'` ghi artifacts manifest và không ghi tệp zip nào. Bạn nhận được một span gốc cho mỗi lần chạy, không có span hành động và không có `devtools.failed_action`. Hãy dùng chế độ này khi bạn chỉ cần kết quả. `traceZips` không có tác dụng ở đây, và dịch vụ sẽ cảnh báo `telemetry mode writes no zips, so otel.traceZips has no effect`.

## Cấu hình collector {#configure-the-collector}

Collector được cấu hình bằng các biến OpenTelemetry tiêu chuẩn, đọc từ `process.env`:

| Biến | Ý nghĩa |
|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | URL gốc. Các span được gửi đến `/v1/traces` bên dưới URL này. |
| `OTEL_EXPORTER_OTLP_HEADERS` | Header xác thực, chẳng hạn như token. Hãy lưu trong secrets của CI. |
| `OTEL_SERVICE_NAME` | Tên dịch vụ. Mặc định là `devtools-tests`. |
| `OTEL_RESOURCE_ATTRIBUTES` | Các cặp `key=value` phân tách bằng dấu phẩy, chẳng hạn như `deployment.environment.name=staging`. |

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
npx wdio run wdio.conf.ts
```

Trong GitHub Actions và GitLab CI, pipeline và nhánh được tự động thêm vào dưới dạng thuộc tính resource.

`DEVTOOLS_RUN_ID` nhóm một lần chạy: mọi span của một lần chạy đều mang cùng `devtools.run.id`. Hãy đặt nó bằng ID lần chạy CI của bạn để có giá trị ổn định. Đoạn mã ở trên chỉ điền giá trị khi biến này chưa được đặt.

Nếu tiến trình khởi động lần chạy có biến `TRACEPARENT`, như một job CI có thể đặt, thì mỗi lần chạy sẽ tham gia trace đó dưới dạng con của span CI, nhờ vậy toàn bộ job là một trace duy nhất. `TRACEPARENT` không hợp lệ sẽ được ghi log và bỏ qua.

## Nightwatch và Selenium {#nightwatch-and-selenium}

Cả hai đều không có tùy chọn `otel`. Hãy ghi một manifest trong lần chạy, sau đó đẩy nó bằng CLI.

1. Đặt chế độ. `telemetry` chỉ ghi manifest. `trace` ghi tệp zip và manifest.
   - Nightwatch: `globals: nightwatchDevtools({ mode: 'telemetry' })`. Ở chế độ trace, đặt `emitArtifactsManifest: true`; manifest ở chế độ này là tùy chọn bật thêm. Để có span hành động, Cucumber còn cần `traceGranularity: 'test'`. Giữ các bài kiểm thử `describe`/`it` và kiểu exports-object ở mức chi tiết mặc định; khi đó các bài kiểm thử này chỉ có span gốc. Nightwatch chạy các hook theo từng bài kiểm thử của chúng một lần cho mỗi module, nên `'test'` sẽ ghi một lát cắt gắn với bài kiểm thử đầu tiên.
   - Selenium: `DevTools.configure({ mode: 'telemetry' })`, từ `@wdio/selenium-devtools`. Ở chế độ trace, đặt `traceGranularity: 'test'` và `emitArtifactsManifest: true` trừ khi một runtime Allure đã bật manifest.
2. Đẩy sau lần chạy. Để glob không có dấu nháy, để shell tự mở rộng nó:

```sh
npx --package=@wdio/opentelemetry wdio-otel push test-results/devtools-artifacts-*.json \
  --artifact-base-url https://bucket.example/traces/run-1 \
  --run-id run-1 \
  --trace-zips
```

Glob cũng sẽ lấy cả các manifest mà những lần chạy trước để lại trong `test-results/`, và `--run-id` sẽ gán lại nhãn cho chúng thành lần chạy này. Hãy xóa `test-results/` trước khi chạy.

| Cờ | Ý nghĩa |
|---|---|
| `--artifact-base-url <url>` | URL gốc nơi phục vụ các tệp zip. Xem [Liên kết phát lại](#replay-links). |
| `--run-id <id>` | Định danh lần chạy cho mọi span. Mặc định: `runId` của từng manifest, nếu không có thì dùng `sessionId` của nó, kèm cảnh báo. |
| `--trace-zips` | Đọc tệp zip của lần chạy cuối cùng của từng bài kiểm thử và đẩy các hành động của nó dưới dạng span con. |
| `--console-messages` | Đẩy các cảnh báo và lỗi console dưới dạng span event. Cần `--trace-zips`. |
| `--ignore-parent-sampling` | Vẫn đẩy các manifest được ghi dưới một `TRACEPARENT` không được lấy mẫu. |
| `--dry-run` | In các span ra stdout thay vì xuất. Không cần collector. |

Một manifest không đọc được hoặc không hợp lệ sẽ dừng toàn bộ quá trình đẩy trước khi bất kỳ thứ gì được xuất, và CLI thoát với mã khác 0.

## Liên kết phát lại {#replay-links}

Tải `test-results/` lên bucket, giữ nguyên cấu trúc thư mục. `devtools.artifact.url` của một tệp zip là URL gốc được nối thêm đường dẫn của tệp zip, tính tương đối so với thư mục của manifest. Một query trên URL gốc, chẳng hạn như SAS token cho toàn bộ container, sẽ được giữ lại trên mọi liên kết. Chỉ lần chạy cuối cùng mới có `devtools.artifact.url`.

Quá trình đẩy đọc tệp zip từ ổ đĩa, nên không cần chờ việc tải lên. Liên kết phát lại mở tệp zip trong player được lưu trữ sẵn: `https://trace.webdriver.io/?trace=<zip URL>`. Player chỉ mở các tệp zip `https:`, và bucket phải cho phép `GET` ẩn danh cũng như CORS từ origin của player. Với bucket `http` cục bộ, hãy tải tệp zip về và thả nó vào [Trace Player](/docs/devtools/trace-player).

:::warning
Query của URL gốc được xuất trong mọi thuộc tính `devtools.artifact.url`. Hãy dùng token có phạm vi container, không bao giờ dùng URL ký sẵn theo từng đối tượng, vốn không thể làm URL gốc. Quá trình đẩy không tự che giấu thông tin: văn bản trong span chỉ được che ở những chỗ mà `maskInputs` và `secrets` đã xử lý trong manifest và tệp zip. Những thứ sau sẽ được xuất: thông báo của bài kiểm thử thất bại và hành động thất bại, tiêu đề và selector của mọi hành động (với `traceZips` / `--trace-zips`), đường dẫn của các request thất bại, và văn bản console (với `--console-messages`). Bất kỳ ai truy cập được bucket đều có thể tải các tệp zip mà không cần thông tin xác thực. Tệp zip chứa những gì lần chạy đã nhập và hiển thị, và `maskInputs` cùng `secrets` chỉ che những gì chúng bao phủ ([Che giấu bí mật](/docs/devtools/dashboard#secret-redaction)).
:::

## Thử nghiệm cục bộ {#try-it-locally}

[Ví dụ o11y](https://github.com/webdriverio/devtools/tree/main/examples/o11y) trong repo devtools chạy toàn bộ hệ thống. Từ thư mục của ví dụ:

```sh
docker compose up -d
```

Hãy dùng `127.0.0.1`, không dùng `localhost`. Các cổng là:

- Grafana: `127.0.0.1:3001`
- OTLP: `127.0.0.1:4317` (gRPC), `127.0.0.1:4318` (HTTP)
- Bucket S3 API: `127.0.0.1:9000` (`devtools` / `devtools-secret`, chỉ dùng cục bộ)

Mở dashboard "WebdriverIO DevTools - Test Results". Các panel của nó gồm Results by status, Test executions, Failures, Flaky (chỉ các lần thử lại trong tiến trình), Executions by status, p95 test duration, Top failing actions, Failing test traces (Tempo) và Test results. Cột Replay mở tệp zip tại biến `player_base`, mặc định là `https://trace.webdriver.io`. Panel Flaky đếm mọi bài kiểm thử đã đạt sau khi thử lại, bao gồm cả các lần chạy lại bằng `specFileRetries`, dù tiêu đề và mô tả của nó nói chỉ tính trong tiến trình. Hãy đặt khoảng thời gian của dashboard trùng với lúc các bài kiểm thử chạy; mặc định là 6 giờ gần nhất.

## Khắc phục sự cố {#troubleshooting}

- `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`: cài đặt gói. Xem [Cài đặt](#install).
- `OpenTelemetry push timed out after <ms> ms; it may be partial or incomplete`: tăng `pushTimeoutMs`, hoặc kiểm tra collector. Chạy lại quá trình đẩy sẽ gửi lại toàn bộ dữ liệu.
- `[devtools] OpenTelemetry push failed: ...`: quá trình đẩy bằng tùy chọn `otel` đã ném lỗi. Khắc phục nguyên nhân và chạy lại lần kiểm thử.
- `wdio-otel: export failed: ...`: CLI không thể xuất span, tức là collector đã không chấp nhận một batch. Khắc phục collector và chạy lại quá trình đẩy.
- `Could not open the trace URL: Only https URLs can be opened`: tệp zip nằm trên bucket `http`. Hãy dùng bucket `https`, hoặc tải tệp zip về máy.

## Tham khảo {#reference}

Bảng thuộc tính có trong [README của gói](https://github.com/webdriverio/devtools/tree/main/packages/otel#stable-attributes). Các khóa sau hữu ích nhất khi bạn truy vấn các lần chạy:

- `devtools.run.id`: lần chạy. Mỗi lần chạy có một giá trị.
- `test.case.result.status`: `pass`, `fail`, `skipped`, hoặc trạng thái của lần chạy.
- `devtools.failed_action`: khóa của hành động thất bại đầu tiên trong lần chạy cuối cùng. Cần `--trace-zips`.
- `devtools.artifact.url`: liên kết tệp zip phát lại. Chỉ có ở lần chạy cuối cùng.

Một bài kiểm thử được thử lại có một span gốc cho mỗi lần chạy. Lọc theo `devtools.test.final_attempt=true` để chỉ đếm nó một lần.

Về nội dung của trace, xem [Trace Mode](/docs/devtools/wdio/trace-mode). Về mọi tùy chọn, xem [Reference](/docs/devtools/reference).