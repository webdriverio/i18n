---
id: trace-mode
title: Chế độ Trace
description: "Thu thập các artifact trace ở chế độ headless bằng chế độ trace của DevTools, đồng thời cấu hình định dạng, mức độ chi tiết, chính sách lưu giữ, ảnh chụp màn hình, video và assertion."
---

Đây là luồng thu thập headless, không mở cửa sổ giao diện DevTools nào. Khi phiên kết thúc, adapter ghi các artifact trace vào thư mục `test-results/`. Với WebdriverIO, thư mục này nằm trong `outputDir` (hoặc `rootDir`). Với Selenium và Nightwatch, nó nằm cạnh file test; nếu không được thì dùng thư mục cấu hình, rồi đến thư mục hiện tại. Với mức độ chi tiết `session` / `spec`, kết quả là một file `trace-<sessionId>.zip` (hoặc thư mục `trace-<sessionId>/`). Với mức độ chi tiết `test`, mỗi test có một thư mục con riêng (xem [Mức độ chi tiết của trace](#trace-granularity--tracegranularity)). Artifact này có tính di động và chứa mọi thứ cần thiết để phát lại ngoại tuyến, để AI agent so sánh khác biệt giữa các lần chạy, hoặc cho bất kỳ bên sử dụng nào thích làm việc với file hơn là giao diện trực tiếp.

Chế độ trace **loại trừ lẫn nhau với chế độ live**, nên mỗi phiên chỉ chọn một. Người dùng cần gỡ lỗi tương tác thì chọn live. Agent cần so sánh các lần chạy hoặc bot CI cần thu thập artifact thì chọn trace.

## Bật chế độ {#enable}

```ts
// wdio.conf.ts
services: [
  [
    'devtools',
    {
      mode: 'trace',
      traceFormat: 'zip' // optional; 'zip' (default) | 'ndjson-directory'
    }
  ]
]
```

Chế độ trace cần WebDriver BiDi (Chrome 114+, Firefox 130+). WebdriverIO tự động bật BiDi.

Khi một worker kết thúc, service WebdriverIO in ra đường dẫn của mọi trace được giữ lại, bất kể `logLevel` là gì:

```text
DevTools trace saved to /path/to/project/test-results/trace-<sessionId>.zip
```

Trace bị [`tracePolicy`](#retention--tracepolicy) quyết định loại bỏ sẽ không được ghi ra và cũng không được in ra.

Để thử, hãy chạy ví dụ mocha ở chế độ trace bằng lệnh `DEVTOOLS_MODE=trace pnpm demo:wdio:mocha`. Để lưu giữ theo từng test, thêm `DEVTOOLS_TRACE_GRANULARITY=test DEVTOOLS_TRACE_POLICY=retain-on-failure`. File cấu hình là [`examples/wdio/mocha/wdio.conf.ts`](https://github.com/webdriverio/devtools/blob/main/examples/wdio/mocha/wdio.conf.ts).

Selenium và Nightwatch cũng có cùng pipeline trace. Xem trang adapter tương ứng để biết cú pháp bật riêng cho từng framework: [Selenium](/docs/devtools/selenium#trace-mode) · [Nightwatch](/docs/devtools/nightwatch#trace-mode).

## Bên trong artifact có gì {#whats-inside-the-artifact}

| File | Nội dung |
|---|---|
| `trace.trace` | NDJSON gồm `context-options` và các sự kiện hành động `before` / `after`, mỗi bản ghi một dòng. Ngoài ra còn có một sự kiện `frame-snapshot` cho mỗi hành động, dành cho các trình xem hiển thị một trang cho mỗi hành động. Trang này chứa ảnh chụp màn hình của hành động đó; `resourceOverrides` của nó ánh xạ tới file trong `resources/` thay vì lưu ảnh lần thứ hai |
| `trace.network` | Các mục mạng theo kiểu HAR, mỗi mục một dòng. Mục được đọc từ bộ đệm Resource Timing của trang (khi không có BiDi, ví dụ Safari hoặc Appium) mang `_source: "resource-timing"` và `_resourceType` |
| `trace.mutations` | Luồng NDJSON các đột biến DOM phục vụ tính năng du hành thời gian DOM; bị bỏ qua khi không thu thập được gì |
| `transcript.md` | Bản tóm tắt Markdown để người/LLM đọc, có thời gian, selector và chú thích giá trị |
| `resources/page@<id>-<ts>.png` (hoặc `.jpeg`) | Ảnh chụp màn hình tại mỗi hành động hướng tới người dùng, được đặt tên theo định dạng ảnh thực tế |
| `resources/page@<id>-<ts>-elements.json` | Danh sách phẳng các phần tử có thể tương tác tại hành động đó |
| `resources/page@<id>-<ts>-snapshot.txt` | Snapshot cây trợ năng (accessibility tree) thụt lề theo độ sâu, thân thiện với AI |
| `resources/<sha1>.png` (hoặc `.jpeg`) | Các khung filmstrip dày đặc, định địa chỉ theo nội dung, được đặt tên theo định dạng ảnh thực tế |
| `resources/src@<sha1>.txt` | Mã nguồn test đã thu thập, dùng cho tab Source |
| `resources/<sha1>` | Nội dung phản hồi mạng, cùng các stylesheet và font mà trang đã dùng (xem [`traceResources`](#stylesheets-and-fonts-traceresources)), định địa chỉ theo nội dung |
| `page-resources.ndjson` | Chỉ mục các stylesheet và font đã lưu, mỗi URL một dòng; bị bỏ qua khi không lưu gì |

### Thế nào được tính là một "hành động" {#what-counts-as-an-action}

Các lệnh được lọc qua một danh sách cho phép (allow-list) trước khi tạo ra mục trace. Một số ví dụ được ghi vào trace:

- `url` / `get` → `Page.navigate`
- `click` → `Element.click`
- `setValue` / `sendKeys` → `Element.fill`
- `submit`, `clear`, `selectByVisibleText`, …

Một số lệnh bị cố ý loại trừ vì chúng không thể hiện ý định hướng tới người dùng và sẽ làm nhiễu dòng thời gian:

- phân giải locator (`$`, `$$`, `findElement(s)`)
- việc thăm dò (polling) bằng `executeScript` của Selenium
- lệnh `clearValue` mà `setValue` gọi nội bộ

Ngược lại, các lệnh sau vẫn xuất hiện trong trace:

- các lệnh chờ tường minh (`waitFor*`, `waitUntil`, `waitForElement*` của Nightwatch, `driver.wait` của Selenium, `WebDriverWait` của Python; xem [Các lệnh chờ](#waits))
- các lệnh đọc phần tử (`getText`, `isDisplayed`, …)
- các lệnh đọc trang như `getTitle`
- `execute`

Danh sách cho phép là `ACTION_MAP` trong [`packages/shared/src/trace-actions.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/trace-actions.ts).

### Những hành động nào chụp lại trang {#which-actions-capture-the-page}

Một dòng hành động ở chế độ trace mang theo một bản chụp của trang, gồm ảnh chụp màn hình, cây trợ năng và danh sách phần tử. Với ứng dụng native, bản chụp còn có thêm mã nguồn trang. Mỗi lần chụp tốn các lượt đọc trang qua driver, nên mọi adapter chỉ chụp cho những lệnh có thể làm thay đổi trang.

Các lệnh đọc, lệnh chờ (`getText`, `isDisplayed`, `waitForDisplayed`, …) và assertion thì không chụp. Dòng của chúng vẫn xuất hiện trong trace và hiển thị bản chụp của lệnh gần nhất đã chụp. Lệnh được trace đầu tiên của mỗi test luôn được chụp kể cả khi nó là lệnh đọc, nhờ đó test bắt đầu bằng lệnh đọc vẫn có khung hình để hiển thị. Với giao diện `describe`/`it` của Nightwatch, đó là lệnh đầu tiên của mỗi module.

Selenium, Nightwatch và Python chụp mọi lệnh khác, kể cả những lệnh có thể điều hướng dù không nằm trong danh sách cho phép (`executeScript`, `actions`, `submitForm` của Nightwatch). Các adapter này còn chụp thêm một lần ở cuối test nếu có lệnh đọc diễn ra sau lần chụp cuối. Nhờ vậy, các lệnh đọc sau một cú click có điều hướng sẽ hiển thị trang mà cú click đó dẫn tới.

### Các lệnh chờ {#waits}

Mỗi lệnh chờ do test viết ra là một dòng, được đặt tên theo điều nó chờ:

- `Element.waitForExist` kèm selector, cho lệnh chờ một locator phần tử.
- `Element.waitForDisplayed`, cho lệnh chờ một phần tử hiển thị.
- `Browser.waitForFunction`, cho lệnh chờ bất kỳ điều kiện nào khác.

Dòng này xuất hiện ngay khi lệnh chờ bắt đầu và được cập nhật khi nó kết thúc. Vì vậy, dashboard live hiển thị một lệnh chờ dài là đang chạy, thay vì chỉ liệt kê nó sau khi đã xong. Lệnh chờ bị hết thời gian là một dòng thất bại mang thông tin timeout, xuất hiện trong danh sách Actions, tab Errors và trace.

Các lệnh mà điều kiện của lệnh chờ phát ra được lồng dưới dòng của nó, mỗi lời gọi riêng biệt một dòng chứ không phải mỗi lần thăm dò một dòng. Điều này áp dụng cho cả dashboard live lẫn trình phát trace. Mặc định chúng được thu gọn, và tự mở ra khi lệnh chờ thất bại hoặc khi lệnh chờ chứa dòng đang được chọn.

Mũi tên (chevron) bên cạnh lệnh chờ là một nút riêng, nên bàn phím có thể truy cập nó: `Enter` hoặc `Space` để mở rộng hoặc thu gọn. Trong khi đó, nhấn `Enter` trên dòng vẫn chọn lệnh chờ. Lệnh chờ được bắt đầu bên trong điều kiện của một lệnh chờ khác sẽ được lồng dưới lệnh chờ đó.

Một lệnh dưới lệnh chờ bị thất bại trước khi lệnh chờ thành công được xem là một lần thăm dò mà lệnh chờ đã thử lại và vượt qua, không phải là thất bại. Ví dụ: một `getText` trên phần tử xuất hiện một lát sau đó. Lệnh như vậy:

- hiển thị ở trạng thái trung tính, lỗi của nó nằm trong tooltip
- không làm lệnh chờ mở ra
- bị loại khỏi tab Errors, danh sách lỗi được sao chép và các lỗi của trace

Dưới một lệnh chờ đã hết thời gian, các lệnh tương tự vẫn giữ lỗi của chúng, vì lần thăm dò cuối cùng chính là thứ giải thích lý do timeout.

Mỗi adapter hiển thị như sau:

| Adapter | Lệnh chờ | Lồng dưới lệnh chờ |
|---|---|---|
| WebdriverIO | `waitUntil` và họ lệnh `waitFor*` | Các lệnh mà điều kiện của `waitUntil` phát ra, và các lần thăm dò của lệnh chờ phần tử (chẳng hạn `isExisting`). |
| Nightwatch | `waitUntil` và họ lệnh `waitForElement*` | Các lệnh mà điều kiện của `waitUntil` phát ra. Dòng `waitForElement*` không có con, vì Nightwatch thăm dò phần tử qua cơ chế truyền tải riêng mà plugin không nhìn thấy. |
| Selenium (JavaScript) | `driver.wait(...)`. `until.elementLocated` là `waitForElementLocated` (`Element.waitForExist`) trên locator của nó, `until.elementIsVisible` là `waitForElementVisible` (`Element.waitForDisplayed`), còn mọi điều kiện khác là `wait` (`Browser.waitForFunction`), được gắn nhãn bằng mô tả của điều kiện. | Các lệnh mà điều kiện phát ra. Các lần thăm dò `findElement(s)` của lệnh chờ phần tử được lồng trong dashboard live nhưng bị loại khỏi trace, giống như mọi lượt tra cứu locator khác. |
| Selenium (Python) | `WebDriverWait(...).until(...)` và `until_not(...)`. `EC.presence_of_element_located` là `waitForElementLocated` (`Element.waitForExist`), `EC.visibility_of_element_located` là `waitForElementVisible` (`Element.waitForDisplayed`), còn mọi điều kiện khác, bao gồm tất cả `until_not`, là `wait` (`Browser.waitForFunction`), được gắn nhãn bằng điều kiện (điều kiện `expected_conditions` được gắn nhãn bằng tên và đối số của nó). | Như với JavaScript. |

## Định dạng đầu ra — `traceFormat` {#output-format--traceformat}

```ts
{
  mode: 'trace',
  traceFormat: 'zip' | 'ndjson-directory'  // default: 'zip'
}
```

- **`zip`** (mặc định): một file lưu trữ duy nhất tại `test-results/trace-<sessionId>.zip`.
- **`ndjson-directory`**: cùng các file đó nhưng được giải nén vào `test-results/trace-<sessionId>/`. Cách này bớt được một bước giải nén cho các script hoặc agent muốn grep / stream trực tiếp NDJSON.

File `zip` mở được trong [trình phát `show-trace`](/docs/devtools/trace-player) chính thức hoặc [trình phát được lưu trữ sẵn](/docs/devtools/trace-player#hosted-player) tại trace.webdriver.io. Trace dạng `ndjson-directory` mở được trong các trình xem trace tương thích khác; muốn mở bằng `show-trace` thì cần nén zip trước.

## Mức độ chi tiết của trace — `traceGranularity` {#trace-granularity--tracegranularity}

Tùy chọn này quyết định một lần chạy tạo ra bao nhiêu artifact trace:

```ts
{
  mode: 'trace',
  traceGranularity: 'session' | 'spec' | 'test' // default: 'session'
}
```

| Giá trị | Đầu ra |
|---|---|
| `session` (mặc định) | Một trace cho mỗi worker/phiên: `test-results/trace-<sessionId>.zip`. |
| `spec` | Một trace cho mỗi file spec, tại `test-results/trace-<spec>-<hash>-<sessionId8>.zip`. Nhỏ hơn và dễ điều hướng hơn. |
| `test` | Một trace **cho mỗi test**, mỗi trace nằm trong thư mục riêng: `test-results/<spec>-<title>-<browser>[-retry<N>]/trace.zip`. |

Với mức độ chi tiết `test`, tên thư mục được ghép từ tên cơ sở của spec, slug của tiêu đề test, trình duyệt, và hậu tố `-retry<N>` cho các lần thử lại. Ví dụ: `test-results/login_e2e-logs-in-chrome/trace.zip`, còn lần thử lại đầu tiên nằm tại `test-results/login_e2e-logs-in-chrome-retry1/trace.zip`. Trace theo từng test dễ điều hướng nhất và phù hợp nhất khi đi kèm một chính sách lưu giữ, để chỉ những trace bạn quan tâm mới được ghi ra.

Để mở toàn bộ lần chạy cùng lúc, dùng `npx show-trace test-results/`. Trình phát sẽ liệt kê mọi test kèm kết quả, các test thất bại được xếp trước (xem [Mở toàn bộ một lần chạy](/docs/devtools/trace-player#opening-a-whole-run)).

## Lưu giữ — `tracePolicy` {#retention--tracepolicy}

Theo mặc định, mọi trace đều được giữ lại (`'on'`). Để chỉ giữ những trace đáng chú ý (lý tưởng khi dùng với `traceGranularity: 'test'`):

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure' // default: 'on'
}
```

| Chính sách | Giữ trace khi… |
|---|---|
| `'on'` (mặc định) | Luôn luôn: mọi trace đều được ghi ra. |
| `'retain-on-failure'` | Lần thử **cuối cùng** của test thất bại. Chuỗi thử lại "thất bại rồi thành công" kết thúc ở trạng thái `passed` nên *không* được giữ. Nhờ vậy bạn không lưu giữ thừa một test chập chờn (flake) mà cuối cùng đã chuyển xanh. |
| `'retain-on-first-failure'` | **Lần thử 0** thất bại, bất kể lần thử lại sau đó có thành công hay không. |
| `'on-first-retry'` | Test đã được thử lại ít nhất một lần (có lần thử 1). |
| `'on-all-retries'` | Có bất kỳ lần thử lại nào (lần thử ≥ 1). |
| `'retain-on-failure-and-retries'` | Lần thử cuối cùng thất bại **hoặc** test đã được thử lại. |

Phần trace không được giữ lại sẽ bị loại bỏ và không bao giờ được ghi xuống đĩa.

Các chính sách có xét đến việc thử lại dựa vào một **sổ kết quả** theo từng lần thử. Adapter duy trì sổ này theo id test ổn định qua các lần thử lại, nhờ đó `retain-on-failure` và `retain-on-first-failure` đánh giá đúng lần thử. Khi runner không cung cấp thông tin thử lại theo từng lần thử, mọi chính sách ngoại trừ `retain-on-failure` đều suy giảm về `retain-on-failure`. Một lần chạy không quan sát được kết quả nào (ví dụ một script độc lập thông thường) sẽ thất bại theo hướng **mở**: nó giữ trace lại thay vì mạo hiểm bỏ mất một trace bạn cần.

> Cơ chế lưu giữ có xét đến thử lại đã được xác minh end-to-end cho **WebdriverIO** (mocha / cucumber) và **Selenium** (mocha).
>
> Với **Nightwatch**, `retain-on-failure` hoạt động, nhưng các chính sách có xét đến thử lại khác đều suy giảm về nó. Lý do là `--retries` của Nightwatch chạy lại testcase nội bộ mà không kích hoạt lại các hook theo từng test. Xem [trang adapter Nightwatch](/docs/devtools/nightwatch#trace-mode) để biết chi tiết.
>
> `specFileRetries` liên tiến trình của WDIO cũng nằm ngoài sổ kết quả, vì sổ này được duy trì theo từng worker.

## Filmstrip dày đặc — `filmstrip` {#dense-filmstrip--filmstrip}

**Theo mặc định**, trace ghi lại một screencast **dày đặc, liên tục** để trình phát tua mượt mà thay vì nhảy từ khung này sang khung khác. Các khung dày đặc nằm cùng với các khung theo từng hành động (những khung mang snapshot DOM). Đặt `filmstrip: false` để chỉ ghi một khung cho mỗi hành động. Khi đó trace nhỏ hơn và không có bộ ghi liên tục:

```ts
{
  mode: 'trace',
  filmstrip: false // opt out — one frame per action (default is true)
}
```

- Các khung dày đặc được thêm **bên cạnh** các khung theo từng hành động (những khung mang snapshot DOM), nên không mất dữ liệu DOM nào. Khi có khung dày đặc, chúng thay thế filmstrip thưa theo từng hành động cho việc tua.
- Các khung được làm thưa khi xuất (cách nhau ≥100 ms) và được định địa chỉ theo nội dung. Nhờ vậy, các khung giống hệt nhau (ví dụ khi trang đứng yên trong lúc chờ) gộp lại thành một tài nguyên duy nhất. Bộ đệm phiên live bị giới hạn bởi `screencast.maxBufferFrames` (mặc định 2000).
- Việc ghi dùng bộ ghi screencast: CDP push trên Chrome/Chromium, thăm dò bằng ảnh chụp màn hình ở các trình duyệt khác. Trên các trình duyệt không phải Chrome, việc thăm dò phát ra rất nhiều lệnh `takeScreenshot`. Hãy kết hợp với tùy chọn ẩn bước của reporter bạn dùng (xem [Tích hợp Allure](/docs/devtools/allure)).
- Bộ ghi thăm dò bỏ qua một nhịp khi có lệnh hoặc bản chụp theo hành động đang giữ driver, để các lượt thăm dò không xếp hàng trước test. Khi khung mới nhất đã cũ ba khoảng thời gian, nó vẫn thăm dò. Vì vậy khoảng trống dài nhất là khoảng ba khoảng thời gian cộng một lần chụp màn hình, nhưng việc thăm dò này không bao giờ diễn ra trong lúc click, gõ phím hay chụp. Ảnh chụp màn hình của mỗi bản chụp theo hành động đều được giữ làm một khung.
- Adapter Python không có bộ ghi thăm dò. Khi không có screencast dạng push (ứng dụng native, Safari, Firefox), filmstrip của nó được dựng từ:
  - ảnh chụp màn hình của các lệnh đã được chụp
  - một khung cho mỗi lệnh do `WebDriverWait` phát ra mà có trả về
  - một khung cho các lệnh đọc khác, nhiều nhất mỗi 200 ms
  - bản chụp cuối test, làm khung cuối cùng

`filmstrip` có sẵn trên cả ba adapter (WebdriverIO / Selenium / Nightwatch).

## Stylesheet và font: `traceResources` {#stylesheets-and-fonts-traceresources}

Theo mặc định, trace lưu các stylesheet và font mà trang đã dùng. Trình phát sẽ phát lại trang với chúng từ file lưu trữ, thay vì tải từ trang web đang được kiểm thử. Nhờ vậy, trang được phát lại vẫn hiển thị giống hệt sau khi trang web thay đổi, và cả với người xem không truy cập được trang web. Hình ảnh vẫn được tải từ trang web.

```ts
{
  mode: 'trace',
  traceResources: 'none' // 'styles' (default) | 'none'
}
```

- **`'styles'`** (mặc định): lưu các stylesheet và font mà các trang trong mỗi file lưu trữ tham chiếu tới. Mỗi tài nguyên được lưu một lần theo hash nội dung, giới hạn 1 MiB mỗi tài nguyên và 8 MiB mỗi file lưu trữ. Tài nguyên vượt quá giới hạn sẽ được phát lại từ trang web.
- **`'none'`**: không lưu gì, và trang được phát lại sẽ tải stylesheet và font từ trang web trong khi chạy.

Bộ thu thập trên trang đọc lại từng tài nguyên từ bộ nhớ đệm HTTP của trình duyệt. Tài nguyên khác nguồn gốc (cross-origin) chỉ đọc được khi trang web cho phép CORS. Stylesheet cùng nguồn gốc mà không đọc lại được thì dùng các quy tắc đã phân tích của nó thay thế. Trace loại các lượt đọc này khỏi các dòng mạng của nó. Chế độ live không đọc lại gì.

Adapter Python cũng lưu các tài nguyên này. Để tắt, dùng một trong các cách sau:

- `--devtools-trace-resources none`
- khóa ini `devtools_trace_resources = none`
- `DEVTOOLS_TRACE_RESOURCES=none`
- `enable(trace_resources="none")`

Tính năng này cần một backend ít nhất mới bằng phiên bản được ghim của adapter; backend cũ hơn sẽ không lưu gì.

Những gì tính năng này không bao gồm:

- Hình ảnh, media, và stylesheet hoặc font từ các máy chủ theo dõi (tracking) luôn được phát lại từ trang web. Điều này cũng áp dụng cho mọi thứ vượt quá giới hạn kích thước, và stylesheet khác nguồn gốc mà máy chủ không gửi header CORS.
- Các lượt đọc của bộ thu thập diễn ra trong trang đang được kiểm thử, nên trang có thể nhìn thấy chúng. Chúng xuất hiện trong `PerformanceObserver` và bộ đệm Resource Timing của chính trang, nên một script giám sát người dùng thực (RUM) có thể báo cáo chúng. Service worker cũng trả lời chúng như mọi fetch khác.
- Khi máy chủ từ chối một lượt đọc khác nguồn gốc vì CORS, trình duyệt ghi lỗi CORS vào console của trang, và trace sẽ ghi lại lỗi đó.
- Một dòng mạng chỉ bị loại bỏ khi chắc chắn đó là một lượt đọc. Dòng không có thời điểm bắt đầu do chính trình duyệt ghi, hoặc dòng được trình duyệt đánh dấu là lượt tải stylesheet hay font, sẽ được giữ lại. Vì vậy, đôi khi một lượt đọc có thể xuất hiện thành dòng thứ hai.
- Ứng dụng native không có document, nên không có gì được lưu.

## Ảnh chụp màn hình & video theo từng test — `screenshot` / `video` {#per-test-screenshot--video--screenshot--video}

Ở `traceGranularity: 'test'`, mỗi test còn có thể tạo ra một ảnh chụp màn hình độc lập và/hoặc một đoạn video riêng. Cách dùng tương tự cơ chế chụp màn hình/quay video khi thất bại quen thuộc:

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  screenshot: 'only-on-failure', // 'off' (default) | 'on' | 'only-on-failure'
  video: 'retain-on-failure'     // 'off' (default) | any tracePolicy value
}
```

| Tùy chọn | Giá trị | Hành vi |
|---|---|---|
| `screenshot` | `'off'` (mặc định) · `'on'` · `'only-on-failure'` | `'on'` chụp sau mỗi test; `'only-on-failure'` chỉ chụp sau test thất bại. Định dạng PNG. |
| `video` | `'off'` (mặc định) · bất kỳ giá trị `tracePolicy` nào | Ghi screencast liên tục và giữ đoạn của mỗi test theo cùng ngữ nghĩa lưu giữ như `tracePolicy`. Định dạng WebM; việc mã hóa cần có `ffmpeg` trong `PATH`. Đặt một giá trị khác `off` sẽ tự khởi động bộ ghi, bạn không cần bật thêm `filmstrip` hay `screencast.enabled`. |

Cả hai chỉ hoạt động ở chế độ trace kết hợp `traceGranularity: 'test'`, vì chúng gắn vào phạm vi từng test. Ở các mức độ chi tiết thô hơn, chúng không làm gì.

- **WebdriverIO**: `screenshot` / `video` là tùy chọn của service. Chúng được đính kèm trực tiếp vào Allure khi có `@wdio/allure-reporter`.
- **Selenium**: các tùy chọn tương tự trên `DevToolsOptions`. Chúng được đính kèm trực tiếp vào Allure qua `allure-js-commons` khi có một adapter runner Allure đang hoạt động.
- **Nightwatch**: **chỉ tạo ra**. Các file được ghi vào thư mục đầu ra của trace (và được liệt kê trong manifest), nhưng không được đính kèm trực tiếp vào Allure, vì Nightwatch không có API đính kèm Allure trực tiếp. Xem [Giới hạn của chế độ Trace](/docs/devtools/limitations).

> `screencast.enabled` là tính năng ghi `.webm` liên tục riêng của **chế độ live** và bị bỏ qua ở chế độ trace. Ở chế độ trace, hãy dùng `filmstrip` (ghi khung dày đặc vào trace) hoặc `video` theo từng test. Các trường tinh chỉnh screencast (`quality`, `maxWidth`, `pollIntervalMs`, …) vẫn áp dụng cho bộ ghi nào đang chạy.

## Manifest artifact — `emitArtifactsManifest` {#artifacts-manifest--emitartifactsmanifest}

Tùy chọn này ghi file `devtools-artifacts-<sessionId>.json` cạnh trace. Đây là một chỉ mục chung mà reporter và CI dùng để tìm các artifact đã tạo ra, gồm mọi trace / ảnh chụp màn hình / video, cùng trạng thái của từng test:

```ts
{
  mode: 'trace',
  emitArtifactsManifest: true // default: off; auto-on when Allure is detected
}
```

- **Mặc định tắt.** Nó **tự động bật** khi phát hiện có reporter Allure: `@wdio/allure-reporter` của WebdriverIO trong cấu hình, hoặc một runtime `allure-js-commons` của Selenium đang hoạt động.
- **Nightwatch phải tự bật**: Nightwatch không có tín hiệu Allure trực tiếp nào để tự phát hiện (`nightwatch-allure` chạy sau khi test xong), nên manifest không bao giờ tự bật. Hãy đặt tường minh nếu bạn muốn có manifest.

Chi tiết về manifest:

- Manifest có định dạng phiên bản 2 (`manifestVersion: 2`).
- Đường dẫn artifact là tương đối so với thư mục của manifest, nên có thể di chuyển thư mục này. Đường dẫn nằm trên một ổ đĩa Windows khác vẫn là tuyệt đối.
- Lần thử quyết định kết quả của một test mang `final: true`.
- `specFile` nằm trong thư mục làm việc của lần chạy được lưu dưới dạng tương đối so với thư mục đó. `specFile` nằm ngoài được giữ nguyên như adapter báo cáo, nên vẫn có thể là tuyệt đối.
- Khi không có `TRACEPARENT`, mọi lần thử của cùng một test dùng chung một trace id, được suy ra từ `DEVTOOLS_RUN_ID` và uid của test.

Tham chiếu chi tiết từng trường: [`artifacts-manifest.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/artifacts-manifest.ts).

## Assertion — `captureAssertions` {#assertions--captureassertions}

Assertion xuất hiện như các dòng hành động chính thức trong trace. Tính năng này bật theo mặc định; đặt `captureAssertions: false` để tắt.

- **`node:assert`**: được thu thập trên cả ba adapter JavaScript dưới dạng dòng `assert.<method>`. Adapter Python thu thập câu lệnh `assert` của chính Python theo cùng cách; xem tab Python của [Selenium → Assertion](/docs/devtools/selenium#assertions).
- **`expect` của WebdriverIO**: các matcher `expect(...)` cả thành công *lẫn* thất bại (`expect($el).toHaveText(...)`, `toBeExisting()`, …) xuất hiện dưới dạng dòng `expect.<matcher>`. Dòng này mang giá trị mong đợi, vị trí trong mã nguồn và một snapshot. Các lệnh thăm dò nội bộ của matcher bị ẩn để chỉ assertion hiển thị.
  - Phạm vi: áp dụng cho `expect` toàn cục và `import { expect } from '@wdio/globals'`.
  - `expect` trên giá trị thông thường (`expect(text).toContain('x')`) chạy matcher được đóng gói từ Jest, vốn không kích hoạt hook assertion nào của WebdriverIO. Nó vẫn là một dòng `expect.<matcher>` dù thành công hay thất bại, được đặt tại vị trí gọi `expect`. Nếu thất bại, dòng mang thông điệp của matcher.
  - `expect` trong điều kiện của `waitUntil` được lồng dưới dòng của lệnh chờ, dưới dạng một dòng duy nhất được thay thế sau mỗi lần thăm dò.
  - Matcher phần tử hoặc trình duyệt được truyền tùy chọn riêng, như `toHaveText('x', { wait: 0 })`, cũng không kích hoạt hook nào trong expect-webdriverio đến phiên bản 8.1.0. Nó vẫn được gộp vào lượt đọc mà nó thực hiện, thành một dòng `expect.<matcher>`.
- **`browser.assert.*` / `browser.verify.*` của Nightwatch**: các assertion gốc xuất hiện dưới dạng dòng `assert.<m>` / `verify.<m>`.

Assertion thành công hiển thị màu xanh lá; assertion thất bại hiển thị màu đỏ kèm thông điệp lỗi.

Dòng assertion ghi rõ phần tử mà nó liên quan, nên chọn dòng đó sẽ đóng khung phần tử trong snapshot. Lời gọi `node:assert` (hoặc `assert` của Python) nhận giá trị chứ không nhận phần tử, nên phần tử của nó được lấy từ nơi giá trị được đọc ra:

- `assert.equal(await heading.getText(), 'Secure Area')` ghi selector của `heading`. Giá trị từ bất kỳ lệnh đọc phần tử nào khác cũng vậy, kể cả `getHTML` và `getComputedRole`.
- Chỉ tính lệnh đọc thực hiện trước đó trong cùng test (hoặc kịch bản Cucumber).
- Giá trị đọc từ chính trang chứ không từ phần tử, như tiêu đề hay URL, không ghi phần tử nào, kể cả khi văn bản của phần tử nào đó trùng khớp. Ví dụ, `assert.notEqual(await browser.getTitle(), 'Secure Area')` không đóng khung gì.

`browser.getTitle()` của WebdriverIO là một dòng `Page.getTitle` riêng, và `expect(browser).toHaveTitle(...)` được gộp vào lượt đọc đó thành một dòng `expect.toHaveTitle`.

## Đo chi phí chụp {#measuring-capture-cost}

Lần chạy ở chế độ trace chậm hơn chế độ live, vì với mỗi hành động được chụp, adapter phải đọc trang qua driver: url, tiêu đề, cây trợ năng, danh sách phần tử và ảnh chụp màn hình.

Ứng dụng native không có các lượt đọc trang này. Bản chụp của nó gồm ảnh chụp màn hình và mã nguồn trang; danh sách phần tử và cây trợ năng được dựng từ mã nguồn trang. Mã nguồn trang là nửa tốn kém: khoảng một nửa thời gian chụp trên Android và phần lớn thời gian trên iOS.

Đặt `DEVTOOLS_CAPTURE_TIMING=1` cho một lần chạy ở chế độ trace để xem thời gian đó được dùng vào đâu:

```sh
DEVTOOLS_CAPTURE_TIMING=1 npx wdio run wdio.conf.ts
```

Khi trace được ghi ra, lần chạy sẽ:

- in ra stderr một bảng gồm số lần, tổng, trung vị, p95 và giá trị lớn nhất của mỗi lượt đọc, cùng với phần thời gian thực của lần chạy đã dành cho việc chụp
- nối thêm các bản ghi thô, mỗi lần chụp một dòng, vào `capture-timing-<pid>.ndjson` cạnh trace (mỗi tiến trình worker một file)

Mỗi bản ghi nêu tên lệnh và nguyên nhân kích hoạt lần chụp:

- `action`: một lệnh của người dùng
- `wait-poll`: một lệnh do lệnh chờ phát ra
- `matcher-poll`: bản chụp được thực hiện trong khi một matcher `expect` của WebdriverIO đang thăm dò
- `final`: bản chụp của WebdriverIO cho kết quả của hành động cuối cùng

Cách đọc kết quả theo từng adapter:

- Các adapter JavaScript phát ra mọi lượt đọc của một lần chụp cùng lúc, và driver phục vụ chúng theo thứ tự. Vì vậy, thời gian từ lúc phát ra đến lúc hoàn tất của một lượt đọc bao gồm cả thời gian chờ sau các lượt đọc trước nó. Các cột `svc` trừ đi thời gian chờ đó để cho ra chi phí riêng của lượt đọc. `process` là bước trong tiến trình biến các lượt đọc thành snapshot, còn `capture` là toàn bộ lần chụp.
- Khi không có screencast CDP (Safari, Appium), bộ ghi [`filmstrip`](#dense-filmstrip--filmstrip) chụp màn hình mỗi 200 ms, dùng chung driver với các lần chụp. Dòng `filmstrip recorder:` cuối cùng đếm:
  - số ảnh chụp màn hình nó đã chụp và thời gian từ lúc phát ra đến lúc hoàn tất
  - số nhịp nó đã bỏ qua và lý do: `driver busy` (một lệnh hoặc lần chụp đang giữ driver), `fresh frame` (ảnh chụp màn hình của một lần chụp cách đó chưa đầy một khoảng thời gian đã là khung hình), `shot in flight` (ảnh chụp màn hình trước đó của nó chưa trả lời)
  - số ảnh chụp màn hình của các bản chụp theo hành động mà nó đã giữ làm khung

  Chế độ CDP push không chụp màn hình và không in dòng này.
- Adapter Python đọc từng thứ một và đo thời gian của ảnh chụp màn hình cùng hai lượt đọc trang, với cùng định dạng bản ghi. Nó chỉ đo thời gian các lệnh có chụp. Trên ứng dụng native, nó đọc ảnh chụp màn hình và mã nguồn trang. Khung chỉ dành cho filmstrip thì không được đo thời gian.

Biến này chỉ dùng để đo: việc chụp không thay đổi gì, và khi không đặt biến thì không có gì được đo hay ghi ra. Nó hoạt động giống nhau trên mọi adapter.

## Kiểm thử di động {#mobile-testing}

Các phiên Appium được thu thập ở cả chế độ live lẫn trace. Yếu tố phân biệt là **tên trình duyệt** trong capabilities, không phải thiết bị:

- **Web di động** (Chrome trên Android, Safari trên iOS): cùng pipeline snapshot dựa trên DOM như trên desktop.
- **Ứng dụng native** (không có `browserName`): các script DOM được chèn vào trang bị vô hiệu hóa, và cây XML của Appium được đưa vào bộ tuần tự hóa snapshot thay thế.
- **Ứng dụng hybrid**: chỉ WebdriverIO theo phiên vào webview của nó; các adapter khác quyết định dựa trên capabilities lúc khởi động.

`context-options` của trace ghi lại nền tảng, model và phiên bản hệ điều hành để trình xem gắn nhãn khung hình chính xác. Chạy các ví dụ bằng `pnpm demo:wdio:mobile` (ngoài ra còn có `:selenium:mobile`, `:nightwatch:mobile`, `:python:mobile`). Xem **[Kiểm thử di động](/docs/devtools/mobile)** để có tài liệu tham chiếu đầy đủ.

## Xem artifact {#viewing-the-artifact}

Mở trace trong **[Trace Player](/docs/devtools/trace-player)** chính thức. Đây là giao diện WebdriverIO DevTools trong một chế độ trình phát chuyên dụng, chỉ đọc:

```sh
show-trace trace-<sessionId>.zip          # bin on PATH after install
npx show-trace trace-<sessionId>.zip      # or via npx
npx show-trace test-results/              # every zip under a folder, listed by test
```

Trình phát cung cấp:

- du hành thời gian DOM
- tab A11y và lớp phủ chọn locator
- tab Transcript với tính năng Copy-for-LLM
- các tab dock Errors / Console / Network / Source
- dòng thời gian có thể tua

Cùng file `.zip` di động đó cũng mở được trong các trình xem trace độc lập khác và trong trình xem nhúng của báo cáo Allure. Xem trang **[Trace Player](/docs/devtools/trace-player)** để có hướng dẫn đầy đủ, danh sách tính năng và phím tắt.

Để mở trace mà không cần cài đặt gì, hoặc để chia sẻ liên kết tới một trace, hãy dùng [trình phát được lưu trữ sẵn](/docs/devtools/trace-player#hosted-player) tại [trace.webdriver.io](https://trace.webdriver.io). Trình phát này:

- phân tích file zip ngay trong tab trình duyệt của bạn và không tải lên gì
- mở file zip từ một URL bằng `?trace=<url>`
- hỗ trợ [liên kết](/docs/devtools/trace-player#links) chỉ định hành động và tab cần mở

## Locator trong tab A11y {#locators-in-the-a11y-tab}

Bin `show-trace` đi kèm mỗi adapter mở cùng file lưu trữ đó trong trình phát DevTools, nơi có thêm một **tab A11y**. Tab này hiển thị cây trợ năng được chụp theo từng hành động; nhấp vào một dòng sẽ sao chép locator của phần tử đó.

Các locator này được viết theo phương ngữ của chính runner đã ghi, nên có thể dán thẳng vào framework đã tạo ra trace:

- Phần tử chỉ được xác định bằng văn bản là `a*=Logout` trong WebdriverIO, và `//a[contains(., "Logout")]` trong Selenium, kèm chú thích lời gọi dùng để phân giải nó là `By.xpath()`.
- Nightwatch ưu tiên locator CSS gốc như `button[type="submit"]`, vì đây là runner duy nhất đọc chuỗi selector trần với chiến lược CSS mặc định. Nó chỉ chuyển sang XPath (kèm chú thích `useXpath()` / `locateStrategy: 'xpath'`) khi không có locator CSS duy nhất nào.
- Mọi locator khác là CSS di động.

Với LLM / agent, hãy đọc trực tiếp `transcript.md`. Đây là bản kết xuất Markdown gọn gàng của các hành động, kèm selector và giá trị.

## Tìm hiểu thêm {#learn-more}

- **[Trace Player](/docs/devtools/trace-player)**: hướng dẫn đầy đủ về trình phát `show-trace`, các tính năng và phím tắt.
- **[Tích hợp Allure](/docs/devtools/allure)**: cách các artifact trace / ảnh chụp màn hình / video được đính kèm vào báo cáo Allure.
- **[Hỗ trợ đa framework](/docs/devtools/cross-framework)**: ma trận khả năng theo từng adapter (WebdriverIO / Selenium / Nightwatch).
- **[Giới hạn của chế độ Trace](/docs/devtools/limitations)**: những gì chế độ trace bỏ qua và các thiếu sót đã biết của từng adapter.
- **[Tham chiếu cấu hình](/docs/devtools/reference)**: tổng quan mọi tùy chọn.