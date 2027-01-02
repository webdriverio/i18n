---
id: debug-webdriverio-tests
title: Gỡ lỗi các bài kiểm thử WebdriverIO
description: "Tìm hiểu lý do một bài kiểm thử WebdriverIO thất bại, trên máy của bạn hoặc chỉ trong CI, bằng cách phát lại trang, ảnh chụp màn hình, các yêu cầu mạng và đầu ra console của từng bước với DevTools."
---

Một bài kiểm thử WebdriverIO thất bại cho bạn biết lệnh hoặc assertion nào bị lỗi, nhưng không cho biết trang trông như thế nào, yêu cầu nào thất bại hay console của trình duyệt đã ghi gì vào thời điểm đó. [WebdriverIO DevTools](/docs/devtools) ghi lại tất cả những thông tin đó cho mọi lệnh. Dùng **live mode** để theo dõi một bài kiểm thử thất bại, kiểm tra từng bước và chạy lại trên máy của bạn, và dùng **trace mode** để giữ một tệp có thể phát lại cho mọi lỗi trong CI. Công cụ này hoạt động với Mocha, Jasmine và Cucumber, trên trình duyệt máy tính và di động cũng như trong các ứng dụng Appium. Ứng dụng native không có trang hay console trình duyệt, nên thay vào đó DevTools ghi lại ảnh chụp màn hình và cây phần tử của từng bước; xem [Mobile Testing](/docs/devtools/mobile).

## Thiết lập DevTools {#set-up-devtools}

Cài đặt service:

```sh
npm install @wdio/devtools-service --save-dev
```

Thêm nó vào cấu hình của bạn:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: ['devtools'],
}
```

Service này cần Node.js 22.23.4+, 24.22.1+ hoặc 26.15.1+ và một phiên trình duyệt có WebDriver BiDi (Chrome 114+, Firefox 130+), vốn được WebdriverIO bật tự động. Tất cả các tùy chọn có trên trang [WebdriverIO DevTools](/docs/devtools/wdio).

## Gỡ lỗi một bài kiểm thử thất bại trên máy của bạn {#debug-a-failing-test-on-your-machine}

Chạy spec bị thất bại:

```sh
npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts
```

Bảng điều khiển DevTools mở ra trong một cửa sổ trình duyệt mới và được cập nhật dần khi bài kiểm thử chạy. Khi quá trình chạy kết thúc:

1. Chọn bài kiểm thử thất bại trong thanh bên. Danh sách **Actions** hiển thị các lệnh của nó theo thứ tự đã chạy, và lệnh bị thất bại được đánh dấu.
2. Chọn một lệnh. Khung trình duyệt hiển thị trang như sau khi lệnh đó chạy, nhờ vậy bạn có thể thấy phần tử bạn mong đợi có ở đó, bị ẩn hay bị che khuất.
3. Dùng các tab phía dưới để tìm nguyên nhân:

| Bạn muốn biết | Xem tại |
| --- | --- |
| Lỗi và dòng đã gây ra lỗi | **Errors**, sau đó **Source** để xem mã kiểm thử |
| Lệnh được chọn đã được gọi với tham số gì và trả về gì | **Log** |
| Một lệnh gọi API có thất bại hay trả về kết quả bất ngờ không | **Network**, sau đó chọn một yêu cầu để xem headers, trạng thái và thời gian của nó |
| Ứng dụng có ghi log lỗi hoặc ném ra exception không | **Console** |

4. Sửa bài kiểm thử hoặc ứng dụng, sau đó nhấp ▶ trên hàng của bài kiểm thử để chỉ chạy lại bài kiểm thử đó. Lần chạy lại khởi động một tiến trình kiểm thử mới, nên nó chạy mã bạn đã chỉnh sửa, và truyền kết quả vào cùng cửa sổ.

Để dừng tại một điểm trong bài kiểm thử và thử các lệnh bằng tay, hãy dùng [`browser.debug()`](/docs/debugging#the-debug-command).

## Gỡ lỗi một bài kiểm thử vượt qua trên máy cục bộ nhưng thất bại trong CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI không có màn hình để mở bảng điều khiển, vì vậy hãy ghi lại một trace. Chỉ chuyển sang trace mode trong CI, và chỉ giữ lại các bài kiểm thử đã thất bại:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
            : {}
        ]
    ]
}
```

Khi mỗi worker kết thúc, service in ra đường dẫn của mọi trace mà nó đã giữ lại:

```text
DevTools trace saved to /path/to/project/test-results/login_e2e-logs-in-chrome/trace.zip
```

Các trace được ghi vào thư mục `test-results/` nằm cạnh tệp cấu hình WebdriverIO của bạn, hoặc bên trong `outputDir` nếu bạn đã thiết lập. Một bài kiểm thử vượt qua không ghi gì cả, nên một lần chạy thành công sẽ không để lại gì để tải lên. Tải thư mục này lên dưới dạng build artifact. Trên GitHub Actions:

```yaml title=".github/workflows/test.yml"
      - name: Run tests
        run: npx wdio run wdio.conf.ts

      - name: Upload DevTools traces
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v4
        with:
          name: devtools-traces
          path: |
            **/test-results/
            !**/node_modules/**
          if-no-files-found: ignore
```

Để mở các trace, hãy tải artifact xuống, giải nén và chạy:

```sh
npx show-trace test-results/
```

[Trace player](/docs/devtools/trace-player) liệt kê mọi bài kiểm thử cùng kết quả của nó, các bài thất bại được hiển thị trước. Nó có các tab giống như bảng điều khiển, cộng thêm tính năng DOM time-travel, tab **A11y** để sao chép một selector hoạt động được và một dải khung hình (filmstrip) có thể tua của lần chạy. Để mở một trace mà không cần cài đặt gì, hãy kéo thả thư mục vào [trace.webdriver.io](https://trace.webdriver.io); tệp được đọc ngay trong tab trình duyệt của bạn và không được tải lên đâu cả.

Theo mặc định, các trace che đi các trường mật khẩu và các header `Authorization`, `Cookie` và `Set-Cookie`. Hãy thêm tùy chọn [`secrets`](/docs/devtools/dashboard#secret-redaction) cho các giá trị khác, chẳng hạn như API token, trước khi bạn chia sẻ một trace.

## Gỡ lỗi một bài kiểm thử không ổn định (flaky) {#debug-a-flaky-test}

Một bài kiểm thử flaky thất bại ở lần chạy này và vượt qua ở lần chạy tiếp theo. Hãy so sánh hai lần chạy thay vì đọc hai bản log cạnh nhau.

Trên máy của bạn, di chuột qua hàng của bài kiểm thử thất bại và nhấp vào biểu tượng con bọ-và-nút phát bên cạnh ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) giữ lại lần chạy thất bại, chạy lại bài kiểm thử và mở tab **Compare** với cả hai lần chạy được căn chỉnh theo từng lệnh. Lệnh đầu tiên mà hai lần chạy khác nhau sẽ được làm nổi bật, cùng với giá trị mong đợi và giá trị nhận được của assertion.

Trong CI, hãy thử lại các bài kiểm thử thất bại một lần, và thay đổi policy từ phần trước để nó cũng giữ lại mọi bài kiểm thử cần phải thử lại:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    mochaOpts: {
        retries: 1
    },
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
            : {}
        ]
    ]
}
```

Mỗi lần thử ghi vào thư mục riêng của nó, ví dụ `test-results/login_e2e-logs-in-chrome/trace.zip` cho lần thử đầu tiên và `test-results/login_e2e-logs-in-chrome-retry1/trace.zip` cho lần thử lại, nhờ vậy bạn có thể mở lần thử thất bại bên cạnh lần đã vượt qua. Các lần thử lại được thiết lập bằng `specFileRetries` chạy trong một worker mới và không được theo dõi như các lần thử lại; hãy dùng cơ chế thử lại riêng của framework (`mochaOpts.retries` hoặc `cucumberOpts.retry`). Các policy khác được liệt kê trong mục [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy).

## Chuyển một lỗi cho coding agent {#hand-a-failure-to-a-coding-agent}

Mọi trace đều chứa `transcript.md`, một bản tóm tắt dạng Markdown về các lệnh của bài kiểm thử cùng với selector, giá trị và lỗi của chúng. Hãy chỉ cho agent của bạn thư mục của bài kiểm thử thất bại và yêu cầu nó đọc `transcript.md` trước, hoặc nhấp **Copy** trên tab **Transcript** của player để dán transcript và các lỗi thất bại vào một cuộc trò chuyện. Đặt `traceFormat: 'ndjson-directory'` để ghi trace dưới dạng các tệp thông thường mà agent có thể đọc mà không cần giải nén. [AI Agents](/docs/ai-agents) trình bày phần còn lại của việc thiết lập đó.

## Khắc phục sự cố {#troubleshooting}

**`test-results/` trống sau một lần chạy bị thất bại.** Hãy kiểm tra rằng job chạy với biến `CI` được thiết lập, để cấu hình ở trên chọn trace mode, và tìm dòng `DevTools trace saved to` trong đầu ra. Với `tracePolicy: 'retain-on-failure'`, một bài kiểm thử đã thất bại rồi sau đó vượt qua ở lần thử lại sẽ được tính là vượt qua và không được giữ lại; hãy dùng `'retain-on-failure-and-retries'` để giữ nó.

**Tab Network trống đối với ứng dụng native.** Ứng dụng native không có trang nào để đọc các yêu cầu, và Appium không cung cấp WebDriver BiDi. Hãy ghi lại lưu lượng mạng của ứng dụng bằng plugin appium-interceptor, hoạt động trên Android với Appium 3, như được mô tả trong [Native app network](/docs/devtools/mobile#native-app-network). Đối với các phiên Appium, hãy đặt thêm `'wdio:enforceWebDriverClassic': true` trong khối capability.

## Các bước tiếp theo {#next-steps}

- [Trace Mode](/docs/devtools/wdio/trace-mode): mọi tùy chọn trace, bao gồm granularity, retention, ảnh chụp màn hình và video.
- [Trace Player](/docs/devtools/trace-player): các tab, phím tắt và liên kết có thể chia sẻ của player.
- [Mobile Testing](/docs/devtools/mobile): gỡ lỗi các bài kiểm thử Appium trên Android và iOS.
- [Allure Integration](/docs/devtools/allure): đính kèm trace vào báo cáo Allure.
- [Debugging](/docs/debugging): `browser.debug()`, breakpoint trong IDE và profiling.