---
id: nightwatch
title: Nightwatch DevTools
description: "Thêm giao diện gỡ lỗi DevTools vào bộ kiểm thử Nightwatch mà không cần thay đổi các bài kiểm thử, đồng thời cấu hình screencast, thu thập BiDi và chế độ trace."
---

Adapter Nightwatch dành cho [WebdriverIO DevTools](https://github.com/webdriverio/devtools), dùng để gỡ lỗi các bài kiểm thử Nightwatch.js mà không cần thay đổi chúng. Adapter cung cấp một bảng điều khiển trực tiếp và các tệp trace có thể phát lại, kèm ảnh chụp màn hình của từng bước. Với trình duyệt, bạn còn có DOM, các yêu cầu mạng và console; với ứng dụng Appium gốc, bạn có cây phần tử.

Để tìm hiểu vì sao một bài kiểm thử thất bại, dù trên máy của bạn hay chỉ trên CI, hãy làm theo [Gỡ lỗi bài kiểm thử Nightwatch](/docs/devtools/debug-nightwatch-tests). Trang này là tài liệu tham khảo cho mọi cách thiết lập và tùy chọn.

## Cài đặt {#installation}

```bash
npm install @wdio/nightwatch-devtools
```

Yêu cầu Node.js 22.23.4+, 24.22.1+ hoặc 26.15.1+ và Nightwatch 3 trở lên. Với Cucumber, `@cucumber/cucumber` phải được cài đặt trong dự án của bạn. Adapter sử dụng bản cài đặt của bạn thay vì đóng gói sẵn một bản riêng.

## Thiết lập {#setup}

### Nightwatch tiêu chuẩn (kiểu mocha) {#standard-nightwatch-mocha-style}

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // Bắt buộc để thu thập yêu cầu mạng
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

Chạy các bài kiểm thử như bình thường. Giao diện DevTools sẽ tự động mở trong một cửa sổ trình duyệt mới:

```bash
nightwatch
```

> Không cần thay đổi các tệp kiểm thử của bạn.

Ở chế độ live, phiên chạy vẫn mở sau khi các bài kiểm thử kết thúc để bạn xem lại kết quả. Đóng cửa sổ DevTools để kết thúc phiên chạy, hoặc nhấn Ctrl+C để thoát mà vẫn giữ cửa sổ mở.

### Cucumber / BDD {#cucumber--bdd}

Import `cucumberHooksPath` cùng với export chính và truyền nó vào tùy chọn `require` của Cucumber. Thao tác này đăng ký các hook kịch bản `Before` / `After` và các hook bước `BeforeStep` / `AfterStep`, tương ứng với hành vi `beforeScenario` / `afterScenario` của service WebdriverIO. Một hook `After` chạy trước khi thoát sẽ ghi trace của từng kịch bản trong lúc phiên trình duyệt vẫn còn hoạt động.

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default
const { cucumberHooksPath } = require('@wdio/nightwatch-devtools')

module.exports = {
  src_folders: ['features/step_definitions'],

  test_runner: {
    type: 'cucumber',
    options: {
      feature_path: 'features',
      require: [cucumberHooksPath] // <-- đăng ký các hook Cucumber của DevTools
    }
  },

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

## Các tùy chọn cấu hình {#configuration-options}

| Tùy chọn | Kiểu | Mặc định | Mô tả |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | Cổng cho máy chủ backend của DevTools. Tự động tăng nếu cổng đã được sử dụng. |
| `hostname` | `string` | `'localhost'` | Hostname mà máy chủ backend gắn vào. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Ghi video `.webm` cho từng phiên, chỉ ở chế độ live. Ở chế độ trace, hãy dùng `filmstrip` / `video`. Xem [Screencast](#screencast) bên dưới. |
| `bidi` | `boolean` | `false` | Bật thu thập WebDriver BiDi cho console trình duyệt, ngoại lệ JS và mạng. Yêu cầu `webSocketUrl: true` trong capabilities và một chromedriver hỗ trợ BiDi. Khi đã kết nối, đường thu thập mạng qua perf-log của Chrome theo từng lệnh sẽ bị tắt để các yêu cầu không bị lặp. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` mở giao diện DevTools. `trace` bỏ qua giao diện và ghi ra một artifact di động. [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) chỉ ghi manifest artifact, không ghi trace. Xem [Chế độ Trace](/docs/devtools/wdio/trace-mode). |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Bố cục của artifact trace. Chỉ áp dụng khi `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Một trace cho mỗi phiên / tệp spec / bài kiểm thử. `'test'` ghi mỗi trace vào `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Chỉ áp dụng khi `mode: 'trace'`. Xem [Chế độ Trace](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). **Lưu ý:** giao diện BDD `describe/it` bị gộp thành một lát cắt duy nhất ở phạm vi phiên (xem [Cắt theo từng bài kiểm thử](#per-test-slicing--the-bdd-describeit-caveat)). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Những trace nào được giữ lại. Dùng kèm với `traceGranularity: 'test'`. Chỉ áp dụng khi `mode: 'trace'`. Nếu đặt ngoài chế độ trace, một cảnh báo sẽ được ghi ra. **Lưu ý:** trên Nightwatch, chỉ `'retain-on-failure'` là đáng tin cậy. Các chính sách có tính đến retry khác sẽ bị hạ xuống thành chính sách này, vì `--retries` chạy lại testcase ở bên trong mà không kích hoạt lại các hook theo từng bài kiểm thử của plugin. |
| `filmstrip` | `boolean` | `true` | Ghi một filmstrip screencast dày đặc và liên tục vào trace để có thể tua trong trình phát trace, thay vì chỉ một khung hình cho mỗi hành động. Tùy chọn này chạy bộ ghi screencast (chế độ polling trên Nightwatch) trong suốt phiên. Bộ ghi polling bỏ qua một nhịp khi một lệnh hoặc một lần chụp theo hành động đang giữ driver. Khi khung hình mới nhất đã cũ ba khoảng thời gian, nó vẫn polling, nên khoảng trống dài nhất vào khoảng ba khoảng thời gian cộng một ảnh chụp màn hình. Việc polling này không bao giờ xảy ra trong lúc click, gõ phím hoặc chụp. Ảnh chụp của mỗi lần chụp theo hành động được giữ lại làm một khung hình, nhờ đó các lần polling không xếp hàng chặn trước bài kiểm thử. Chỉ áp dụng khi `mode: 'trace'`. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Lưu các stylesheet và font mà các trang đã sử dụng, để trình phát phát lại chúng từ archive thay vì từ trang web. `'none'` không lưu gì cả. Hình ảnh luôn được phát lại từ trang web. Chỉ áp dụng khi `mode: 'trace'`. Xem [Chế độ Trace](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Ảnh chụp màn hình theo từng bài kiểm thử. Chỉ dùng với chế độ trace + `traceGranularity: 'test'`. **Chỉ tạo tệp**: tệp PNG được ghi vào thư mục đầu ra của trace (và vào manifest khi `emitArtifactsManifest: true`), không được đính kèm trực tiếp vào Allure (xem ghi chú bên dưới). |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Đoạn video theo từng bài kiểm thử, được giữ lại theo chính sách đã cho (ví dụ `'retain-on-failure'`). Chỉ dùng với chế độ trace + `traceGranularity: 'test'`. Một giá trị khác `off` sẽ tự khởi động bộ ghi screencast, nên bạn **không** cần bật thêm `filmstrip` hay `screencast.enabled`. **Chỉ tạo tệp**: tệp `.webm` được ghi vào thư mục đầu ra của trace (và vào manifest khi `emitArtifactsManifest: true`), không được đính kèm trực tiếp vào Allure. |
| `emitArtifactsManifest` | `boolean` | `false` | Ghi manifest `devtools-artifacts-<sessionId>.json` bên cạnh trace. Đây là chỉ mục chung mà các reporter/CI đọc để tìm các artifact đã được tạo. **Với Nightwatch, tùy chọn này phải được bật thủ công**: Nightwatch không có tín hiệu Allure trực tiếp để tự động phát hiện, nên khác với WDIO/Selenium, tùy chọn này không bao giờ tự bật. Chỉ áp dụng khi `mode: 'trace'`. |
| `captureAssertions` | `boolean` | `true` | Thu thập các assertion thành các hàng hành động trong trace, bao gồm `node:assert` và `browser.assert`/`browser.verify` gốc, kể cả các matcher phủ định `.not.*`. Đặt `false` để tắt. |
| `recordOrder` | `boolean` | `false` | Ghi lại thứ tự mà mỗi trang nhận các phản hồi `fetch`/XHR, timer, animation frame và sự kiện đầu vào, cùng vị trí của mỗi lệnh trong thứ tự đó (thêm một lần gọi trang cho mỗi lệnh). Dữ liệu này được giữ cùng với bài kiểm thử được lưu giữ và trong các tệp trace. Tính năng phát lại mạng sau đó sẽ phát lại theo đúng thứ tự này. Xem [Ghi lại thứ tự các sự kiện của trang](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | Thay giá trị của các trường mật khẩu bằng `••••` trong trang được phát lại. Tùy chọn này cũng che nội dung đã gõ vào các trường đó, cùng giá trị của các header `Authorization`, `Proxy-Authorization`, `Cookie` và `Set-Cookie`, khỏi các hàng lệnh, mạng, console và trace, ở cả chế độ live lẫn trace. `false` tắt cả hai ([xem Che mật khẩu](/docs/devtools/dashboard#password-masking) và [Che thông tin bí mật](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Che thêm văn bản và giá trị của mọi phần tử khớp với các CSS selector này, cùng mọi thứ bên trong chúng, trong trang được phát lại. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Các giá trị được thay bằng `••••` trong mọi dữ liệu mà bảng điều khiển và trace nhận được, bổ sung cho các mật khẩu đã gõ mà `maskInputs` che đi. Phạm vi gồm hàng lệnh, console, mạng, DOM và mã nguồn. `{ env: 'NAME' }` đọc giá trị từ biến môi trường đó khi khởi động. Giá trị dưới 4 ký tự sẽ bị bỏ qua kèm một cảnh báo ([xem Che thông tin bí mật](/docs/devtools/dashboard#secret-redaction)) |

> **Nightwatch không hỗ trợ đính kèm trực tiếp vào Allure.** Reporter chính thức `nightwatch-allure` chỉ xử lý sau khi chạy xong (không có API đính kèm trực tiếp), và `attachment()` của `allure-js-commons` không làm gì trong một lần chạy Nightwatch. Vì vậy, các artifact `screenshot` / `video` vẫn được *tạo ra* trong thư mục đầu ra của trace (dưới dạng tệp, cùng manifest artifact khi `emitArtifactsManifest: true`), nhưng không được đính kèm vào một bài kiểm thử Allure. Việc cắt theo từng bài kiểm thử, và do đó các artifact này, chỉ có ý nghĩa với giao diện Cucumber và exports-object. Giao diện BDD `describe/it` bị gộp về mức phiên, nên cơ chế cắt theo từng bài kiểm thử không có tác dụng ở đó.

```js
globals: nightwatchDevtools({
  port: 3000,
  hostname: 'localhost',
  screencast: { enabled: true },
  bidi: true
})
```

## Screencast {#screencast}

Ghi một video `.webm` liên tục của phiên trình duyệt. Mỗi phiên WebDriver có bản ghi riêng. Khi gọi `browser.end()` giữa chừng, hoặc khi trình duyệt thoát sau mỗi kịch bản trong Cucumber, video hiện tại sẽ được hoàn tất và một video mới bắt đầu cho phiên tiếp theo. Bản ghi cuối cùng được hoàn tất trong hook `after()` của Nightwatch, và mọi bản ghi đều có thể được chọn từ danh sách thả xuống của tab Screencast.

**Chỉ hỗ trợ chế độ polling.** Nightwatch không cung cấp một lối truy cập CDP ổn định như WebdriverIO (`browser.getPuppeteer()`) và Selenium (`driver.createCDPConnection`). Vì vậy, screencast thu thập khung hình bằng cách yêu cầu ảnh chụp màn hình WebDriver theo một khoảng thời gian cố định. Yêu cầu này đi thẳng qua giao thức truyền tải HTTP của WebDriver, bỏ qua hàng đợi lệnh của Nightwatch, nên không bao giờ phải chờ sau các lệnh của bài kiểm thử. Tính năng này hoạt động trên mọi trình duyệt mà Nightwatch hỗ trợ.

```js
globals: nightwatchDevtools({
  port: 3000,
  screencast: { enabled: true, pollIntervalMs: 200 }
})
```

| Tùy chọn | Kiểu | Mặc định | Ghi chú |
|--------|------|---------|-------|
| `enabled` | `boolean` | `false` | Công tắc chính. |
| `pollIntervalMs` | `number` | `200` | Khoảng thời gian giữa các lần chụp màn hình (ms). Giá trị thấp hơn cho video mượt hơn nhưng tốn nhiều lượt gọi WebDriver hơn. 200 ms ≈ 5 fps. |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | Định dạng pixel của từng khung hình được đưa cho bộ mã hóa ffmpeg trước khi ghép thành tệp `.webm` cuối cùng. Ở chế độ polling, ảnh chụp màn hình nguồn luôn được chụp dưới dạng PNG, nên tùy chọn này **không** thay đổi cách chụp mà chỉ thay đổi định dạng bộ mã hóa nhận cho mỗi khung hình. |
| `maxBufferFrames` | `number` | `2000` | Giới hạn số khung hình giữ trong bộ nhớ. Khi vượt quá, bộ đệm được lược bớt tại chỗ nhưng vẫn giữ khung hình đầu và cuối. |
| `maxWidth` / `maxHeight` / `quality` | - | - | Các tùy chọn chỉ dành cho CDP, bị bỏ qua ở chế độ polling. Được liệt kê để tương thích cấu trúc với các adapter WDIO/Selenium. |

**Yêu cầu trước:** `fluent-ffmpeg` (đã là một dependency runtime của gói) cùng với tệp thực thi `ffmpeg` trên PATH. macOS: `brew install ffmpeg`. Linux: `apt install ffmpeg`. Nếu không có ffmpeg, bộ ghi vẫn chạy nhưng bước mã hóa sẽ ghi ra một cảnh báo và bỏ qua việc ghi tệp.

**Đầu ra:** `nightwatch-video-<sessionId>.webm` được ghi vào thư mục `test-results/` bên cạnh tệp kiểm thử vừa chạy. Nếu không được, tệp sẽ được ghi vào thư mục chứa `nightwatch.conf.*`, sau đó là `process.cwd()`. Các thư mục nằm dưới `node_modules/` bị bỏ qua. Nếu thư mục được chọn không cho phép ghi, tệp sẽ được ghi vào thư mục tạm của hệ điều hành. Đường dẫn đầy đủ xuất hiện trong dòng log Nightwatch `📹 Screencast video: <path>`, và video cũng được truyền đến tab Screencast của bảng điều khiển.

Để xem tài liệu tham khảo đầy đủ về tính năng screencast (hỗ trợ trình duyệt, đường dẫn đầu ra trên cả ba adapter), hãy xem [trang Screencast](/docs/devtools/wdio/screencast).

## Thu thập BiDi (bật thủ công) {#bidi-capture-opt-in}

Bật thu thập WebDriver BiDi cho thông báo console của trình duyệt, ngoại lệ JS và các yêu cầu mạng. Đây là cùng một cơ chế mà selenium-devtools sử dụng: cả hai adapter dùng chung logic kết nối trong `@wdio/devtools-core`.

```js
globals: nightwatchDevtools({
  port: 3000,
  bidi: true
})
```

Bạn cũng cần `webSocketUrl: true` trong capabilities để chromedriver thực sự mở kênh BiDi:

```js
desiredCapabilities: {
  browserName: 'chrome',
  webSocketUrl: true,                           // ← bật BiDi
  'goog:chromeOptions': { /* ... */ }
}
```

Khi BiDi đã được kết nối, đường thu thập mạng qua performance-log của Chrome theo từng lệnh sẽ bị tắt để các yêu cầu không xuất hiện hai lần trong bảng điều khiển.

Mỗi lệnh gọi `fetch` / `XMLHttpRequest` do trang thực hiện chỉ được liệt kê một lần. Hàng BiDi của nó chứa thời gian và header từ driver, đồng thời mang theo phần thân yêu cầu và phản hồi mà bản vá của chính trang đã đọc được, vốn là thông tin BiDi không báo cáo. Với một lệnh gọi bị chuyển hướng, phần thân yêu cầu nằm ở hàng mà nó được gửi đi, còn phần thân phản hồi nằm ở hàng của trang mà nó đến cuối cùng. Hàng của một lần tải trang hoặc gửi biểu mẫu cũng chứa HTML được trả về, được đọc từ trình duyệt thông qua một bộ thu thập dữ liệu WebDriver BiDi.

Nếu thiếu `webSocketUrl` hoặc phiên bản chromedriver không hỗ trợ BiDi, quá trình kết nối sẽ ghi ra một cảnh báo và cơ chế dự phòng perf-log vẫn tiếp tục hoạt động. Bộ thu thập được chèn vào trang cũng liệt kê mọi yêu cầu, từ hai nguồn của chính trang:

- Lệnh gọi `fetch` / `XMLHttpRequest` đi qua bản vá của nó và mang theo phương thức, header, trạng thái và phần thân.
- Mọi lần tải khác đến từ bộ đệm Resource Timing của trang, kèm thời gian và kích thước.

Trên Chrome, performance log sau đó nâng cấp tại chỗ các hàng Resource Timing này bằng header và trạng thái. Trên Safari, hoặc bất kỳ phiên nào do Appium phục vụ, các hàng này giữ nguyên như trang đã thấy, không có header hay phần thân, và riêng trên Safari thì không có trạng thái. Xem [Network Logs](/docs/devtools/wdio/network-logs#without-webdriver-bidi).

**Hãy đặt `webSocketUrl: true` ngay cả khi không dùng `bidi: true`.** Với tùy chọn này, adapter đăng ký bộ thu thập trang ngay từ lúc tài liệu bắt đầu tải trên mọi trang, nhờ đó tính năng du hành thời gian DOM vẫn chính xác qua các lần điều hướng. Nếu không có nó, adapter sẽ chuyển sang chèn bộ thu thập sau mỗi lần điều hướng, và có thể bỏ lỡ những khoảnh khắc đầu tiên của một trang mới.

## Đọc trực tiếp qua WebDriver và grid từ xa {#direct-webdriver-reads-and-remote-grids}

Một số thao tác đọc của plugin đi thẳng tới driver qua giao thức truyền tải HTTP của WebDriver thay vì qua hàng đợi lệnh của Nightwatch. Các thao tác này gồm:

- các lần thăm dò và lấy dữ liệu của bộ thu thập trang,
- các lần thăm dò snapshot và ảnh chụp màn hình theo từng hành động,
- ảnh chụp màn hình của screencast,
- performance log của Chrome, trên một phiên không có BiDi.

Một lệnh được đưa qua hàng đợi trong lúc một lệnh kiểm thử đang chạy sẽ trở thành một phần của lệnh đó, khiến `await` của lệnh kiểm thử trả về trước khi nó thực sự hoàn tất. Vì vậy, các thao tác đọc này không bao giờ tham gia hàng đợi và không bao giờ làm gián đoạn một lệnh kiểm thử.

Chúng sử dụng đúng kết nối mà Nightwatch được cấu hình. Kết nối dùng https khi `webdriver.ssl` được đặt, hoặc khi tùy chọn này không được đặt và cổng là 443. Xác thực cơ bản lấy từ `webdriver.username` và `webdriver.access_key`. Do đó, một grid từ xa dùng https hoặc yêu cầu thông tin đăng nhập không cần cấu hình thêm gì cho plugin.

## Chế độ trace {#trace-mode}

Đây là cơ chế thu thập không giao diện: không có cửa sổ giao diện DevTools nào được mở. Khi phiên kết thúc, adapter ghi một tệp `trace-<sessionId>.zip` di động (hoặc một thư mục) vào thư mục `test-results/` (bên cạnh thư mục kiểm thử / cấu hình đã xác định). Artifact này có cùng cấu trúc với artifact trace của WebdriverIO.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // tùy chọn; mặc định 'zip'
})
```

### Mức độ chi tiết và Cucumber {#granularity-and-cucumber}

`traceGranularity` xác định phạm vi mà một artifact bao phủ: `'session'` (mặc định), `'spec'` hoặc `'test'`.

Nightwatch thoát trình duyệt sau mỗi kịch bản Cucumber. Một trace `'session'` bao trùm toàn bộ các lần đó: một tệp zip cho cả lần chạy, với mỗi kịch bản được lồng dưới feature của nó. `'test'` ghi một tệp zip cho mỗi kịch bản vào thư mục riêng. Đây là lựa chọn được khuyến nghị cho Cucumber, vì artifact nhỏ hơn và đây cũng là mức độ chi tiết mà cơ chế giữ lại của `tracePolicy` dựa vào.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceGranularity: 'test'  // một trace cho mỗi kịch bản Cucumber
})
```

Trên giao diện BDD `describe/it`, `'test'` bị gộp thành một lát cắt duy nhất ở phạm vi phiên: Nightwatch chạy mỗi `it()` ở bên trong và chỉ kích hoạt hook theo từng bài kiểm thử của plugin một lần cho mỗi module. Cây hành động vẫn hiển thị mỗi `it` thành một nhóm riêng.

Ở chế độ trace, việc gắn cổng cho backend và cửa sổ giao diện bị bỏ qua, và `screencast.enabled` bị bỏ qua (một cảnh báo được ghi ra khi không có gì khác cần đến bộ ghi). Thay vào đó, chế độ trace mặc định ghi `filmstrip` dày đặc, và các trường tinh chỉnh screencast (`pollIntervalMs`, `captureFormat`, `maxBufferFrames`) vẫn áp dụng cho bộ ghi này. Để xem tài liệu tham khảo đầy đủ (nội dung artifact, trình xem, kiểm thử di động, khi nào nên chọn `zip` hay `ndjson-directory`), hãy xem [trang Chế độ Trace](/docs/devtools/wdio/trace-mode).

Đặt `DEVTOOLS_CAPTURE_TIMING=1` trong một lần chạy ở chế độ trace sẽ đo thời gian của mọi lần chụp theo hành động. Khi trace được ghi, lần chạy in ra một bảng theo từng lần thăm dò ra stderr và nối thêm các bản ghi thô vào `capture-timing-<pid>.ndjson` bên cạnh trace. Tính năng này chỉ đo lường. Xem [Đo chi phí chụp](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

Nightwatch dùng chung pipeline trace với các adapter WebdriverIO và Selenium, nên cấu trúc artifact giống hệt nhau bất kể adapter nào tạo ra nó. Một trace Nightwatch chứa đầy đủ dữ liệu chụp theo từng hành động: một ảnh chụp màn hình, snapshot cây trợ năng có thụt lề theo độ sâu, danh sách các phần tử có thể tương tác và bản ghi dạng Markdown. Nhờ vậy, khi mở trong trình phát `show-trace`, bạn có:

- du hành thời gian DOM/snapshot,
- các tab **A11y**, **Transcript** và **Errors** (các lỗi có liên kết nhảy tới mã nguồn),
- lớp phủ phần tử để chọn locator,
- cấu trúc lồng **Feature → Scenario** (với Cucumber).

Các bước được theo dõi trong bảng điều khiển trực tiếp nhưng chưa được lồng thành các nhóm riêng trong trace. Các locator được sao chép ưu tiên CSS thông thường, là dạng Nightwatch đọc theo mặc định. Chỉ khi không có CSS selector duy nhất nào, trình phát mới đưa cho bạn XPath, kèm chú thích `useXpath()` / `locateStrategy: 'xpath'`.

Mở trace bằng lệnh `show-trace`, được cung cấp sẵn cùng `@wdio/nightwatch-devtools` (không cần dependency bổ sung):

```sh
npx show-trace test-results/trace-<sessionId>.zip   # trong một dự án có cài adapter
npx show-trace test-results/                        # một thư mục chứa các tệp zip theo từng bài kiểm thử, liệt kê theo bài kiểm thử
pnpm show-trace test-results/trace-<sessionId>.zip  # từ monorepo devtools
```

Xem trang [Trình phát Trace](/docs/devtools/trace-player) để có hướng dẫn đầy đủ và các phím tắt.

Để mở một trace mà không cần cài đặt gì, hoặc để chia sẻ liên kết tới một trace, hãy dùng [trình phát được lưu trữ sẵn](/docs/devtools/trace-player#hosted-player) tại [trace.webdriver.io](https://trace.webdriver.io). Trình phát này phân tích tệp zip ngay trong tab trình duyệt của bạn và không tải lên bất cứ thứ gì. Nó có thể mở một tệp zip từ URL với `?trace=<url>`, và một [liên kết](/docs/devtools/trace-player#links) có thể chỉ định hành động và tab sẽ mở.

### Cắt theo từng bài kiểm thử & lưu ý về BDD `describe/it` {#per-test-slicing--the-bdd-describeit-caveat}

Các tùy chọn theo từng bài kiểm thử, gồm `traceGranularity: 'test'` cùng các tùy chọn `tracePolicy`, `screenshot` và `video` đi kèm với nó, cần một hook theo từng bài kiểm thử để cắt lát cho mỗi bài. Giao diện **exports-object (kiểu mocha)** và **Cucumber** (hook theo từng kịch bản) cung cấp hook này, nên chúng được cắt theo từng bài kiểm thử thực sự.

Giao diện **BDD `describe/it`** là ngoại lệ: Nightwatch chạy mỗi `it()` ở bên trong và chỉ kích hoạt hook theo từng bài kiểm thử của plugin một lần cho mỗi module. Do đó, `traceGranularity: 'test'` bị gộp thành một lát cắt duy nhất ở **phạm vi phiên**, gắn với bài kiểm thử đầu tiên. Manifest artifact vẫn liệt kê mọi testcase với trạng thái chính xác; chỉ việc gắn lát cắt/artifact theo từng bài kiểm thử bị gộp lại. Các trace ở mức phiên và mức spec không bị ảnh hưởng.

## Ví dụ {#examples}

Các ví dụ hoạt động được nằm trong thư mục `examples/` cấp cao nhất của repo. Build workspace một lần (`pnpm install && pnpm build`), sau đó chạy từ thư mục gốc của repo:

| Thư mục | Runner | Lệnh |
|-----------|--------|---------|
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) | Nightwatch BDD `describe/it` (mặc định ở chế độ trace; đặt `DEVTOOLS_MODE=live` để mở giao diện) | `pnpm demo:nightwatch` (`pnpm demo:nightwatch:retry` thêm `--retries 1`) |
| [`examples/nightwatch/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch/cucumber) | Nightwatch + Cucumber | `pnpm --filter @wdio/nightwatch-devtools example:cucumber` |
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) (`nightwatch.mobile.conf.cjs`) | Appium (ứng dụng Clock trên Android; Settings trên iOS với `DEVTOOLS_MOBILE_PLATFORM=ios`) | `pnpm demo:nightwatch:mobile` |

## Di động (Appium) {#mobile-appium}

Các phiên Appium được thu thập ở cả chế độ live và trace. Để cấu hình:

- Khai báo Appium trong `selenium` với `use_appium: true`, `start_process: false` và `default_path_prefix: ''`.
- Với ứng dụng gốc, đặt `browserName: null`. Nếu không, Nightwatch sẽ tự điền Firefox và adapter sẽ coi phiên đó là có một trang web.
- Để tắt `bidi`, vì Appium không phục vụ BiDi.

Mạng của ứng dụng gốc được thu thập khi `desiredCapabilities` đặt `'appium:intercept': true` và Appium chạy plugin appium-interceptor. Xem [Mạng của ứng dụng gốc](/docs/devtools/mobile#native-app-network).

```js
// nightwatch.mobile.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  selenium: {
    start_process: false,
    use_appium: true,
    host: '127.0.0.1',
    port: 4723,
    default_path_prefix: ''
  },
  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: null,
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2'
      },
      globals: nightwatchDevtools({ mode: 'trace', bidi: false })
    }
  }
}
```

Các phiên gốc ghi lại lệnh, ảnh chụp màn hình và dữ liệu phần tử từ cây XML của nền tảng, không có DOM. Ở chế độ trace, danh sách phần tử và cây trợ năng của mỗi hành động được xây dựng từ mã nguồn trang của ứng dụng, được đọc cùng với ảnh chụp màn hình. Trên iOS, bước đọc này chiếm phần lớn chi phí của việc chụp. Webview của một ứng dụng lai được thu thập như thể vẫn là ứng dụng gốc.

Hãy thử với `pnpm demo:nightwatch:mobile`, chạy từ thư mục gốc của một bản checkout đã build của repo devtools (các bước thiết lập có trong [Chạy một ví dụ](/docs/devtools/mobile#running-an-example)). Xem [trang Kiểm thử di động](/docs/devtools/mobile) để có tài liệu tham khảo đầy đủ về di động.

## Tính năng {#features}

Adapter Nightwatch mang lại trải nghiệm giao diện DevTools giống như WebdriverIO. Mọi tính năng dưới đây đều được thu thập tự động với thiết lập cơ bản `globals: nightwatchDevtools({ port: 3000 })`, không cần cấu hình riêng cho từng tính năng (riêng nhật ký mạng cần thêm `'goog:loggingPrefs': { performance: 'ALL' }`, như trong phần [Thiết lập](#setup)). Các liên kết dẫn tới tài liệu tham khảo đầy đủ của từng tính năng.

- **[Chạy lại bài kiểm thử tương tác & trực quan hóa](/docs/devtools/wdio/interactive-test-rerunning)** - Xem trước trình duyệt trực tiếp, ảnh chụp màn hình theo từng lệnh và chạy lại bài kiểm thử/bộ kiểm thử chỉ với một cú nhấp
- **[Lưu giữ & chạy lại (So sánh)](/docs/devtools/wdio/preserve-and-rerun)** - Chụp snapshot một bài kiểm thử thất bại, chạy lại nó và so sánh hai lần chạy cạnh nhau. Khi chạy lại, Nightwatch khởi chạy lại cấu hình của bạn với `DEVTOOLS_RERUN_LABEL` được đặt và lọc xuống đúng bài kiểm thử đó. Việc này cần một tệp `nightwatch.conf.*` có thể tìm thấy được; nếu không có, plugin sẽ cảnh báo và tính năng chạy lại sẽ không khả dụng
- **[Hỗ trợ nhiều framework](/docs/devtools/wdio/multi-framework-support)** - Runner tiêu chuẩn (kiểu mocha) và Cucumber/BDD
- **[Console Logs](/docs/devtools/wdio/console-logs)** - Thu thập và kiểm tra đầu ra console của trình duyệt (theo thời gian thực với `bidi: true`)
- **[Network Logs](/docs/devtools/wdio/network-logs)** - Theo dõi các lệnh gọi API và hoạt động mạng
- **[Metadata](/docs/devtools/wdio/metadata)** - Capabilities của phiên, môi trường và thời gian cho từng phiên trình duyệt
- **[TestLens](/docs/devtools/wdio/testlens)** - Nhảy từ bất kỳ lệnh nào tới dòng mã nguồn đã kích hoạt nó
- **[Screencast phiên](/docs/devtools/wdio/screencast)** - Ghi `.webm` liên tục cho phiên trình duyệt
- **[Chế độ Trace](/docs/devtools/wdio/trace-mode)** - Thu thập không giao diện, tạo ra một tệp `trace.zip` di động (không có cửa sổ giao diện)

Screencast là tính năng duy nhất có các tùy chọn riêng (danh sách đầy đủ trong phần [Screencast](#screencast)):

```js
globals: nightwatchDevtools({ port: 3000, screencast: { enabled: true, pollIntervalMs: 200 } })
```

## Hạn chế {#limitations}

Nightwatch không cung cấp hệ thống hook framework sâu như WebdriverIO, nên có một vài khác biệt so với service WDIO DevTools:

| Hạn chế | Chi tiết |
|-----------|--------|
| Không có hook lệnh gốc | Nightwatch không có hook `beforeCommand` / `afterCommand`. Thay vào đó, các lệnh được chặn thông qua một lớp bọc proxy trình duyệt. |
| Ngữ cảnh kiểm thử hạn chế | `browser.currentTest` cung cấp ít metadata hơn ngữ cảnh runner của WDIO. Tên bài kiểm thử và đường dẫn tệp cần thêm các phương pháp suy luận. |
| Lồng suite phẳng | Nightwatch không hỗ trợ sẵn các khối `describe` lồng nhiều cấp. Plugin báo cáo tối đa hai cấp. |
| Kết quả có muộn | Kết quả kiểm thử chỉ được hoàn tất trong `afterEach`, không có sẵn giữa chừng bài kiểm thử. |
| Screencast chỉ ở chế độ polling | Khác với WDIO (CDP push qua `browser.getPuppeteer()`) và Selenium (CDP push qua `driver.createCDPConnection`), Nightwatch thiếu một lối truy cập CDP ổn định, nên khung hình được thu thập bằng cách polling endpoint chụp màn hình của WebDriver. Hoạt động trên mọi trình duyệt mà Nightwatch hỗ trợ, với chi phí nhỏ cho mỗi khung hình, tỷ lệ với khoảng thời gian polling. |
| Cắt trace theo từng bài kiểm thử (BDD `describe/it`) | Giao diện BDD chỉ kích hoạt hook theo từng bài kiểm thử của plugin một lần cho mỗi module, nên `traceGranularity: 'test'` bị gộp thành một lát cắt ở phạm vi phiên. Giao diện exports-object (kiểu mocha) và Cucumber được cắt theo từng bài kiểm thử thực sự. Xem [Cắt theo từng bài kiểm thử](#per-test-slicing--the-bdd-describeit-caveat). |
| Giữ lại có tính đến retry | Chỉ `tracePolicy: 'retain-on-failure'` là đáng tin cậy. Các chính sách có tính đến retry khác bị hạ xuống thành chính sách này. |
| Các lần chờ phần tử không hiển thị polling | Một lần chờ `waitForElement*` là một hàng không có gì lồng bên dưới, vì Nightwatch polling phần tử qua giao thức truyền tải riêng mà plugin không thấy được. Một hàng `waitUntil` thì lồng các lệnh mà điều kiện của nó đã gửi đi. Xem [Waits](/docs/devtools/wdio/trace-mode#waits). |
| Một lần chờ chưa từng chạy là một hàng thất bại | Nightwatch xếp hàng mọi lệnh ngay từ đầu, nên một lần chờ nằm sau một `assert` thất bại sẽ không bao giờ chạy. Hàng của nó được đóng lại ở cuối bài kiểm thử với trạng thái thất bại, "did not run", thay vì trông như đã thành công. |
| Artifact trace chỉ được tạo tệp | Các tệp `screenshot` / `video` theo từng bài kiểm thử được ghi vào thư mục đầu ra của trace (và vào manifest khi `emitArtifactsManifest: true`) nhưng không được đính kèm trực tiếp vào Allure, vì Nightwatch không có API đính kèm Allure trực tiếp. |

Nhìn chung, mức độ tương đương tính năng với service WebdriverIO DevTools vào khoảng **80-90%**.