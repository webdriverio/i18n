---
id: wdio
title: WebDriverIO DevTools
description: "Cài đặt và cấu hình dịch vụ WebdriverIO DevTools để gỡ lỗi kiểm thử với tính năng phát lại DOM, ảnh chụp màn hình, ghi lại mạng và console cùng screencast."
---

Một dịch vụ WebdriverIO dùng để gỡ lỗi các bài kiểm thử WebdriverIO: một dashboard trực tiếp và các tệp trace có thể phát lại, kèm ảnh chụp màn hình của từng bước, cùng với DOM, các yêu cầu mạng và console trong trình duyệt, hoặc cây phần tử trong các ứng dụng Appium native. Dịch vụ này cũng ghi lại screencast của mỗi phiên và cho phép chạy lại một bài kiểm thử riêng lẻ từ dashboard.

## Cài đặt {#installation}

```sh
npm install @wdio/devtools-service --save-dev
```

Yêu cầu Node.js 22.23.4+, 24.22.1+ hoặc 26.15.1+, cùng với WebdriverIO v9.

## Cách sử dụng {#usage}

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

Yêu cầu một phiên trình duyệt có WebDriver BiDi (Chrome 114+, Firefox 130+), được WebdriverIO tự động bật. Các phiên Appium bỏ qua việc ghi lại trang cần đến nó; hãy đặt `'wdio:enforceWebDriverClassic': true` trong một khối capability của Appium (xem [Kiểm thử di động](/docs/devtools/mobile)).

## Tùy chọn của dịch vụ {#service-options}

```ts
services: [['devtools', options]]
```

| Tùy chọn | Kiểu | Mặc định | Mô tả |
|---|---|---|---|
| `port` | `number` | `3000` (sẽ dùng một cổng trống nếu cổng này đã bị chiếm) | Cổng mà máy chủ DevTools UI lắng nghe |
| `hostname` | `string` | `'localhost'` | Hostname mà máy chủ DevTools UI gắn vào |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600x1200 | Các capability dùng để mở cửa sổ DevTools UI |
| `warmReruns` | `boolean` | `true` | Thực hiện các lần chạy lại từ dashboard trong một phiên trình duyệt được giữ mở cho mỗi tệp spec ([xem Chạy lại kiểm thử tương tác](/docs/devtools/wdio/interactive-test-rerunning)) |
| `screencast` | `ScreencastOptions` | - | Ghi video phiên ([xem Screencast](/docs/devtools/wdio/screencast)) |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` mở DevTools UI; `trace` bỏ qua UI và thay vào đó ghi ra một artifact di động; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) chỉ ghi manifest của artifact, dùng cho việc đẩy lên OpenTelemetry ([xem Trace Mode](/docs/devtools/wdio/trace-mode)) |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Bố cục của artifact trace — một tệp nén duy nhất hoặc một thư mục chưa nén. Chỉ áp dụng khi `mode: 'trace'` |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Một trace cho mỗi phiên / tệp spec / bài kiểm thử. `'test'` ghi từng trace vào `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Chỉ áp dụng khi `mode: 'trace'` ([xem Trace Mode](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Những trace nào được giữ lại. Dùng kèm với `traceGranularity: 'test'`. Chỉ áp dụng khi `mode: 'trace'` |
| `filmstrip` | `boolean` | `true` | Ghi một filmstrip screencast dày đặc, liên tục *vào* trace để phát lại mượt mà, có thể tua trong trình phát: các khung hình dày đặc bên cạnh các khung hình theo từng hành động, được lược bớt và định địa chỉ theo nội dung khi xuất. Chạy trình ghi screencast (CDP push trên Chrome, polling ở các trình duyệt khác). Trình ghi polling bỏ qua một nhịp khi một lệnh hoặc một lần ghi theo hành động đang chiếm driver (khi khung hình mới nhất đã cũ ba chu kỳ thì nó vẫn poll, nên khoảng trống dài nhất là khoảng ba chu kỳ cộng một ảnh chụp màn hình; không bao giờ poll trong lúc click, gõ phím hoặc đang ghi), và giữ ảnh chụp màn hình của mỗi lần ghi theo hành động làm một khung hình, nên các lần poll không xếp hàng chặn trước bài kiểm thử. Chỉ áp dụng khi `mode: 'trace'` |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Lưu trữ các stylesheet và font mà các trang đã dùng, để trình phát phát lại chúng từ tệp lưu trữ thay vì từ trang web; `'none'` không lưu gì cả. Hình ảnh luôn được phát lại từ trang web. Chỉ áp dụng khi `mode: 'trace'` ([xem Trace Mode](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Ảnh chụp màn hình cho mỗi bài kiểm thử, đính kèm trực tiếp vào Allure (`image/png`). Yêu cầu `mode: 'trace'` + `traceGranularity: 'test'` |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Video screencast cho mỗi bài kiểm thử, được giữ lại theo chính sách đã cho và đính kèm trực tiếp vào Allure (`video/webm`). Yêu cầu `mode: 'trace'` + `traceGranularity: 'test'` |
| `emitArtifactsManifest` | `boolean` | `false` | Ghi `devtools-artifacts-<sessionId>.json` — một chỉ mục chung của mọi artifact được tạo ra cùng trạng thái của từng bài kiểm thử, dành cho reporter/CI. Tự động bật khi có `@wdio/allure-reporter` trong cấu hình, và bị buộc bật bởi `otel`. Bị bỏ qua ở chế độ live; chế độ telemetry luôn ghi tệp này |
| `captureAssertions` | `boolean` | `true` | Ghi lại các assertion thành các hàng hành động trong trace — `node:assert` cùng các matcher `expect(...)` đạt/không đạt. Đặt `false` để tắt |
| `recordOrder` | `boolean` | `false` | Ghi lại thứ tự mà mỗi trang nhận được các phản hồi `fetch`/XHR, timer, animation frame và sự kiện nhập liệu, cùng vị trí của từng lệnh trong thứ tự đó (thêm một lần gọi trang cho mỗi lệnh), được lưu cùng bài kiểm thử được bảo toàn và trong các tệp trace; khi đó Replay network sẽ phát lại theo thứ tự này ([xem Ghi lại thứ tự các sự kiện của trang](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)) |
| `maskInputs` | `boolean` | `true` | Thay giá trị của các trường mật khẩu bằng `••••` trong trang được phát lại, đồng thời che nội dung đã gõ vào chúng và giá trị của các header `Authorization`, `Proxy-Authorization`, `Cookie` và `Set-Cookie` khỏi các hàng lệnh, mạng, console và trace, ở cả chế độ live lẫn trace. `false` tắt cả hai ([xem Che mật khẩu](/docs/devtools/dashboard#password-masking) và [Che thông tin bí mật](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Che thêm văn bản và giá trị của mọi phần tử khớp với các CSS selector này, cùng mọi thứ bên trong chúng, trong trang được phát lại |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Các giá trị được thay bằng `••••` trong mọi thứ mà dashboard và trace nhận được, bên cạnh các mật khẩu đã gõ mà `maskInputs` che đi: các hàng lệnh, console, mạng, DOM, mã nguồn. `{ env: 'NAME' }` đọc giá trị từ biến đó khi khởi động; giá trị dưới 4 ký tự sẽ bị bỏ qua kèm cảnh báo ([xem Che thông tin bí mật](/docs/devtools/dashboard#secret-redaction)) |
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Dành cho chế độ trace và telemetry; bị bỏ qua kèm cảnh báo ở chế độ live. Đẩy các manifest của lần chạy này lên OpenTelemetry khi kết thúc lần chạy, thông qua peer tùy chọn `@wdio/opentelemetry`. `pushTimeoutMs` là thời gian lần chạy chờ việc đẩy hoàn tất (mặc định `30000`). Xem [OpenTelemetry](/docs/devtools/opentelemetry). |

## Cây kiểm thử {#test-tree}

Thanh bên liệt kê các suite và bài kiểm thử của mỗi spec (các scenario và step của mỗi feature Cucumber) trong khi chúng chạy, giống nhau trên cả WebdriverIO 9 và 10.

- **Chạy lại (Retries).** Một bài kiểm thử được chạy lại chỉ chiếm một hàng. Lần thử tiếp theo sẽ thay thế lần thất bại ngay tại chỗ, và hàng đó hiển thị kết quả của lần thử cuối cùng kèm số lần chạy lại; với một scenario Cucumber được chạy lại bằng `cucumberOpts.retry`, số lần chạy lại được hiển thị trên scenario. Lần thử thất bại vẫn được ghi lại, nên các giá trị `tracePolicy` có xét đến việc chạy lại vẫn nhìn thấy nó.
- **Hook Cucumber thất bại.** Một hook không làm thất bại step nào, nên một `BeforeAll` hoặc `AfterAll` thất bại sẽ hiển thị dưới dạng một hàng thất bại của feature tương ứng (một `AfterAll` nằm bên dưới các scenario), và một `Before` hoặc `After` thất bại sẽ hiển thị dưới dạng một hàng thất bại của scenario tương ứng, kèm theo lỗi của hook. Mỗi hook thất bại là một hàng riêng, được đặt tên theo vị trí của nó trong số các hook cùng loại trên cùng feature hoặc scenario, bất kể các hook đó đạt hay thất bại: hook `After` thứ hai là `After #2` ngay cả khi hook đầu tiên đạt. Khi một scenario được chạy lại, các hook thất bại của lần thử trước sẽ rời khỏi cây cùng với phần còn lại của lần thử đó. Hook của Mocha và Jasmine được để cho framework tự báo cáo.

## Snapshot lúc chạy {#runtime-snapshot}

Dịch vụ thêm lệnh `browser.getSnapshot()` trả về một cây accessibility mà AI có thể đọc được của trang hiện tại (`text`) cùng với một map `elements` từ các ref ngắn (`e1`, `e2`, …) tới các selector:

```ts
const { text, elements } = await browser.getSnapshot({ inViewportOnly: true })
```

Lệnh này đọc trực tiếp trang đang chạy, không có chi phí của chế độ trace. Các locator của nó luôn dùng CSS / XPath di động, nên một locator dạng văn bản có thể khác với locator theo cú pháp WebdriverIO mà tab A11y của trình phát trace hiển thị.

## Bắt đầu {#getting-started}

1. Chạy các bài kiểm thử WebdriverIO của bạn
2. DevTools UI tự động mở trong một cửa sổ trình duyệt bên ngoài
3. Các bài kiểm thử bắt đầu thực thi ngay lập tức với hiển thị thời gian thực
4. Xem bản xem trước trình duyệt trực tiếp, tiến độ kiểm thử và việc thực thi lệnh
5. Sau khi lần chạy đầu tiên hoàn tất, dùng các nút play để chạy lại từng bài kiểm thử hoặc suite
6. Nhấn nút stop bất cứ lúc nào để dừng các bài kiểm thử đang chạy
7. Khám phá các hành động, metadata, log console và mã nguồn trong các tab của workbench

## Tính năng {#features}

Tìm hiểu chi tiết các tính năng của WebDriverIO DevTools:

- **[Chạy lại kiểm thử tương tác & Trực quan hóa](/docs/devtools/wdio/interactive-test-rerunning)** - Xem trước trình duyệt theo thời gian thực kèm chạy lại kiểm thử
- **[Bảo toàn & Chạy lại (So sánh)](/docs/devtools/wdio/preserve-and-rerun)** - Chụp snapshot một bài kiểm thử thất bại, chạy lại nó và so sánh hai lần chạy cạnh nhau
- **[Hỗ trợ nhiều framework](/docs/devtools/wdio/multi-framework-support)** - Hoạt động với Mocha, Jasmine và Cucumber
- **[Log console](/docs/devtools/wdio/console-logs)** - Ghi lại và kiểm tra đầu ra console của trình duyệt
- **[Log mạng](/docs/devtools/wdio/network-logs)** - Theo dõi các lệnh gọi API và hoạt động mạng
- **[Metadata](/docs/devtools/wdio/metadata)** - Capability của phiên, môi trường và thời gian cho mỗi phiên trình duyệt
- **[TestLens](/docs/devtools/wdio/testlens)** - Điều hướng đến mã nguồn với tính năng điều hướng mã thông minh
- **[Screencast phiên](/docs/devtools/wdio/screencast)** - Tự động ghi video các phiên trình duyệt
- **[Trace Mode](/docs/devtools/wdio/trace-mode)** - Cách ghi không giao diện tạo ra một artifact `trace.zip` di động (không có cửa sổ UI); hỗ trợ các định dạng đầu ra `zip` và `ndjson-directory`, độ chi tiết theo phiên/spec/bài kiểm thử, các chính sách lưu giữ có xét đến việc chạy lại, và `filmstrip` dày đặc tùy chọn, tất cả đều xem được trong trình phát chính thức `show-trace`. `DEVTOOLS_CAPTURE_TIMING=1` báo cáo thời gian ghi được dùng vào đâu; xem [Đo chi phí ghi](/docs/devtools/wdio/trace-mode#measuring-capture-cost)

## Trình phát Trace {#trace-player}

Một trace được ghi với `mode: 'trace'` sẽ mở trong trình phát chính thức `show-trace` (`npx show-trace path/to/trace.zip`) — du hành thời gian trên DOM, tab A11y và lớp phủ phần tử chọn locator, tab Transcript với Copy-for-LLM, các tab Errors / Console / Network / Source, và một dòng thời gian có thể tua (filmstrip dày đặc, lồng Scenario → Step của Cucumber).

Xem trang **[Trình phát Trace](/docs/devtools/trace-player)** để có hướng dẫn đầy đủ và các trình xem tương thích khác.

## Báo cáo Allure {#allure-reporting}

Khi có `@wdio/allure-reporter` trong cấu hình, các artifact của chế độ trace (tệp trace zip, cùng ảnh chụp màn hình và video cho mỗi bài kiểm thử khi `traceGranularity: 'test'`) sẽ tự động được đính kèm vào báo cáo Allure, và `emitArtifactsManifest` được tự động bật.

Xem **[Tích hợp Allure](/docs/devtools/allure)** để biết chi tiết về tệp đính kèm và các tùy chọn ẩn step của reporter.

## OpenTelemetry {#opentelemetry}

Đặt `otel` để đẩy mỗi lần thử kiểm thử lên một backend OpenTelemetry dưới dạng một span khi lần chạy kết thúc. Tính năng này cần cài đặt `@wdio/opentelemetry` (một peer tùy chọn) và hoạt động ở chế độ trace và telemetry.

```ts title="wdio.conf.ts"
services: [['devtools', {
    mode: 'trace',
    traceGranularity: 'test',
    otel: { artifactBaseUrl: 'https://bucket.example/traces/run-1', traceZips: true }
}]]
```

Cài đặt collector, liên kết phát lại và CLI có trên trang [OpenTelemetry](/docs/devtools/opentelemetry).