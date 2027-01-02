---
id: reference
title: Tham chiếu cấu hình
description: "Tra cứu mọi tùy chọn DevTools cho chế độ live và chế độ trace trên các adapter WebdriverIO, Selenium và Nightwatch, kèm giá trị mặc định."
---

Tổng quan tất cả các tùy chọn DevTools trên cả ba adapter. Các tùy chọn dùng chung có cùng **tên, kiểu và giá trị mặc định** trên mọi adapter; những chỗ hành vi hoặc khả năng hỗ trợ khác nhau đều được ghi chú, và các tùy chọn chỉ dành riêng cho một adapter được liệt kê riêng. Adapter Python không nhận đối tượng tùy chọn; xem các tab Python trên trang [Selenium](/docs/devtools/selenium#configuration-options). Để xem giải thích đầy đủ về từng tùy chọn trace, hãy xem phần được liên kết trên trang [Trace Mode](/docs/devtools/wdio/trace-mode).

Truyền tùy chọn theo cách mà mỗi adapter tiếp nhận:

- **WebdriverIO** — `services: [['devtools', { … }]]`
- **Selenium** — `DevTools.configure({ … })`
- **Nightwatch** — `globals: nightwatchDevtools({ … })`

## Tùy chọn chế độ & chế độ live {#mode--live-mode-options}

| Tùy chọn | Kiểu / giá trị | Mặc định | Ghi chú |
|---|---|---|---|
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `'live'` mở bảng điều khiển giao diện DevTools; `'trace'` bỏ qua nó và ghi ra một artifact di động; `'telemetry'` chỉ ghi manifest artifact, phục vụ cho việc đẩy lên OpenTelemetry. Các chế độ này loại trừ lẫn nhau. |
| `port` | `number` | `3000` (một cổng trống sẽ được dùng nếu cổng này đã bị chiếm) | Cổng mà giao diện / backend DevTools gắn vào. Chỉ dành cho chế độ live. |
| `hostname` | `string` | `'localhost'` | Hostname mà máy chủ gắn vào. Chỉ dành cho chế độ live. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Video liên tục của phiên (`.webm`). Chỉ dành cho chế độ live — với chế độ trace hãy dùng `video`. Bao gồm `maxBufferFrames` (mặc định `2000`), giới hạn số khung hình được giữ trong bộ nhớ. Xem [Screencast](/docs/devtools/wdio/screencast). |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600×1200 | Capabilities được dùng để mở cửa sổ giao diện DevTools. WebdriverIO, chỉ dành cho chế độ live. |
| `warmReruns` | `boolean` | `true` | Chạy lại các test từ bảng điều khiển trong một phiên trình duyệt được giữ mở cho mỗi file spec. WebdriverIO, chỉ dành cho chế độ live: Mocha và Jasmine với một capability trên local runner. Xem [Interactive Test Rerunning](/docs/devtools/wdio/interactive-test-rerunning). |
| `recordOrder` | `boolean` | `false` | Ghi lại thứ tự mà mỗi trang nhận được các phản hồi `fetch`/XHR, timer, animation frame và sự kiện đầu vào, cùng vị trí của từng lệnh test trong thứ tự đó (thêm một lần gọi trang cho mỗi lệnh), được lưu cùng test được bảo toàn và trong các file trace. Khi đó, việc phát lại network sẽ phát lại theo đúng thứ tự này. Adapter Python nhận tùy chọn này dưới dạng `record_order`. [Recording the order of page events](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) |

## Tùy chọn che giấu dữ liệu {#masking-options}

Áp dụng cho cả chế độ live lẫn chế độ trace. Xem [Password masking](/docs/devtools/dashboard#password-masking) để biết những gì được và không được bao phủ.

| Tùy chọn | Kiểu / giá trị | Mặc định | Ghi chú |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | Thay giá trị của các trường mật khẩu bằng `••••` trong trang được phát lại, đồng thời ẩn những gì đã được nhập vào các trường đó cùng giá trị của các header `Authorization`, `Proxy-Authorization`, `Cookie` và `Set-Cookie` khỏi các dòng lệnh, network, console và trace, ở cả chế độ live lẫn chế độ trace. `false` tắt cả hai ([xem Password masking](/docs/devtools/dashboard#password-masking) và [Secret redaction](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Che thêm văn bản, giá trị và các thuộc tính chứa văn bản của mọi phần tử khớp với các CSS selector này, cùng mọi thứ bên trong nó, trong trang được phát lại. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Các giá trị được thay bằng `••••` trong mọi thứ mà bảng điều khiển và trace nhận được, bổ sung cho các mật khẩu đã nhập mà `maskInputs` ẩn đi: các dòng lệnh, console, network, DOM, sources. `{ env: 'NAME' }` đọc giá trị từ biến đó khi khởi động; giá trị ngắn hơn 4 ký tự sẽ bị bỏ qua kèm cảnh báo ([xem Secret redaction](/docs/devtools/dashboard#secret-redaction)) |

## Tùy chọn chế độ trace {#trace-mode-options}

Chỉ áp dụng khi `mode: 'trace'`.

| Tùy chọn | Kiểu / giá trị | Mặc định | Chi tiết |
|---|---|---|---|
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Một file nén duy nhất hoặc một thư mục chưa nén. [Output format](/docs/devtools/wdio/trace-mode#output-format--traceformat) |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Một trace cho mỗi phiên / file spec / test. `'test'` là bắt buộc để có ảnh chụp màn hình/video theo từng test và đính kèm inline vào Allure. [Trace granularity](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Những trace nào được giữ lại. Dùng kèm với `traceGranularity: 'test'`. [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy) |
| `filmstrip` | `boolean` | `true` | Screencast dày đặc, liên tục vào trace để tua mượt mà; `false` ghi một khung hình cho mỗi hành động. Được lược bớt khi xuất, chỉ giữ các khung hình cách nhau ít nhất 100 ms, tối đa khoảng 600 khung. Khi không có CDP, bộ ghi sẽ chụp màn hình định kỳ, bỏ qua một nhịp khi driver đang bận. [Dense filmstrip](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Lưu các stylesheet và font mà các trang đã dùng, để bản phát lại không phải tải chúng từ trang web; hình ảnh thì luôn được tải từ trang web. Giới hạn 1 MiB cho mỗi tài nguyên và 8 MiB cho mỗi file nén. [Stylesheets and fonts](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Ảnh chụp màn hình theo từng test (cần `traceGranularity: 'test'`). Được đính kèm inline vào Allure trên WebdriverIO và Selenium; trên Nightwatch chỉ tạo ra file. [Per-test screenshot & video](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `video` | `'off' \| <tracePolicy value>` | `'off'` | Đoạn video theo từng test (cần `traceGranularity: 'test'`; việc mã hóa cần có `ffmpeg` trong `PATH`). Được đính kèm inline vào Allure trên WebdriverIO và Selenium; trên Nightwatch chỉ tạo ra file. [Per-test screenshot & video](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `emitArtifactsManifest` | `boolean` | `false` | Ghi file `devtools-artifacts-<sessionId>.json`. Tự động bật khi phát hiện reporter Allure (trên Nightwatch phải tự bật). Chế độ telemetry luôn ghi file này; trên WebdriverIO, `otel` buộc bật tùy chọn này. [Artifacts manifest](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest) |
| `captureAssertions` | `boolean` | `true` | Ghi nhận `node:assert` (và các matcher `expect` của framework khi được hỗ trợ) dưới dạng các hành động trong trace. [Assertions](/docs/devtools/wdio/trace-mode#assertions--captureassertions) |

## Chỉ dành cho WebdriverIO {#webdriverio-only}

| Tùy chọn | Kiểu / giá trị | Mặc định | Ghi chú |
|---|---|---|---|
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Dành cho chế độ trace và telemetry; bị bỏ qua kèm cảnh báo ở chế độ live. Buộc bật manifest artifact. Đẩy các manifest của lần chạy lên OpenTelemetry khi kết thúc lần chạy, thông qua peer tùy chọn `@wdio/opentelemetry`. `pushTimeoutMs` (mặc định `30000`) giới hạn thời gian chờ. [OpenTelemetry](/docs/devtools/opentelemetry) |

## Chỉ dành cho Selenium (JavaScript) {#selenium-only-javascript}

| Tùy chọn | Kiểu / giá trị | Mặc định | Ghi chú |
|---|---|---|---|
| `openUi` | `boolean` | `true` | Tự động mở cửa sổ bảng điều khiển. Đặt `false` cho CI. |
| `headless` | `boolean` | `false` | Chạy trình duyệt test ở chế độ headless (`--headless=old`). Cửa sổ bảng điều khiển không bị ảnh hưởng. |
| `rerunCommand` | `string` | tự động | Mẫu lệnh để chạy lại từng test; `{{testName}}` sẽ được thay thế. Được suy ra từ argv của runner khi bị bỏ trống. |

## Chỉ dành cho Nightwatch {#nightwatch-only}

| Tùy chọn | Kiểu / giá trị | Mặc định | Ghi chú |
|---|---|---|---|
| `bidi` | `boolean` | `false` | Bật tính năng ghi nhận qua WebDriver BiDi (console + ngoại lệ JS + network). Yêu cầu `webSocketUrl: true` trong capabilities. Trên WebdriverIO và Selenium, BiDi được tự động gắn vào. Xem [Nightwatch → BiDi capture](/docs/devtools/nightwatch#bidi-capture-opt-in). |

## Khác biệt giữa các adapter {#per-adapter-differences}

Một số khả năng trace bị suy giảm trên một số adapter — xem [ma trận hỗ trợ đa framework](/docs/devtools/cross-framework) để có bức tranh đầy đủ. Những điểm đáng chú ý:

- **Lưu giữ có nhận biết retry trên Nightwatch** — chỉ `retain-on-failure` là đáng tin cậy; các giá trị `tracePolicy` khác sẽ bị hạ xuống thành giá trị này.
- **BDD `describe/it` trên Nightwatch** — `traceGranularity: 'test'` bị gộp thành một đoạn duy nhất ở phạm vi phiên.
- **Đính kèm Allure trên Nightwatch** — `screenshot`/`video` theo từng test chỉ được tạo ra (file + manifest), không được đính kèm inline.