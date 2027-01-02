---
id: debug-nightwatch-tests
title: Gỡ lỗi các bài kiểm thử Nightwatch
description: "Gỡ lỗi các bài kiểm thử Nightwatch.js mà không cần thay đổi chúng, bằng cách phát lại trang, ảnh chụp màn hình, các yêu cầu mạng và đầu ra console của từng lệnh, trên máy của bạn và trong CI."
---

Một bài kiểm thử Nightwatch thất bại cho bạn biết lệnh hoặc assertion nào bị lỗi, nhưng không cho biết trang trông như thế nào, yêu cầu nào thất bại hay console của trình duyệt hiển thị gì vào thời điểm đó. [WebdriverIO DevTools](/docs/devtools) ghi lại tất cả những thông tin đó cho mọi lệnh Nightwatch, chỉ với một mục trong cấu hình Nightwatch và không cần thay đổi các tệp kiểm thử của bạn. Dùng **live mode** để theo dõi một bài kiểm thử thất bại, kiểm tra từng bước và chạy lại nó trên máy của bạn, và dùng **trace mode** để lưu giữ một tệp có thể phát lại về các lần thất bại trong CI. Công cụ hoạt động với giao diện `describe`/`it` và giao diện exports-object của Nightwatch cũng như Cucumber, trên trình duyệt máy tính và di động cũng như trong các ứng dụng Appium. Một ứng dụng native không có trang hay console trình duyệt, nên trong trường hợp đó DevTools sẽ ghi lại ảnh chụp màn hình và cây phần tử của từng bước; xem [Kiểm thử trên thiết bị di động](/docs/devtools/mobile).

## Thiết lập DevTools {#set-up-devtools}

Cài đặt adapter:

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

Thêm nó vào cấu hình của bạn dưới dạng `globals`:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools()
    }
  }
}
```

`'goog:loggingPrefs'` cho phép adapter đọc các yêu cầu mạng từ Chrome. `webSocketUrl: true` cho phép nó tải trình ghi trang trước khi các script riêng của mỗi trang chạy, nhờ đó trang được phát lại chính xác ngay sau khi điều hướng. Adapter yêu cầu Node.js 22.23.4+, 24.22.1+ hoặc 26.15.1+ và Nightwatch 3 trở lên. Với Cucumber, hãy đăng ký thêm các hook của nó như được trình bày trên trang [Nightwatch DevTools](/docs/devtools/nightwatch#cucumber--bdd).

Các bài kiểm thử của bạn vẫn giữ nguyên. Đây là một bài kiểm thử Nightwatch thông thường:

```js title="tests/login.js"
describe('login', function () {
  it('logs in with valid credentials', function (browser) {
    browser
      .navigateTo('https://the-internet.herokuapp.com/login')
      .setValue('#username', 'tomsmith')
      .setValue('#password', 'SuperSecretPassword!')
      .click('button[type="submit"]')
      .assert.textContains('#flash', 'You logged into a secure area')
  })
})
```

## Gỡ lỗi một bài kiểm thử thất bại trên máy của bạn {#debug-a-failing-test-on-your-machine}

Chạy bài kiểm thử bị thất bại:

```sh
npx nightwatch tests/login.js
```

Bảng điều khiển DevTools mở ra trong một cửa sổ trình duyệt mới và được cập nhật dần khi bài kiểm thử chạy. Phiên chạy vẫn mở sau khi các bài kiểm thử kết thúc để bạn có thể xem kết quả; đóng cửa sổ bảng điều khiển để kết thúc nó. Sau đó:

1. Chọn bài kiểm thử thất bại trong thanh bên. Danh sách **Actions** hiển thị các lệnh của nó theo thứ tự đã chạy, và lệnh bị thất bại được đánh dấu.
2. Chọn một lệnh. Khung trình duyệt hiển thị trang như nó đã ở sau lệnh đó, nhờ vậy bạn có thể thấy phần tử mà bạn mong đợi có ở đó, bị ẩn hay bị che khuất.
3. Dùng các tab ở phía dưới để tìm nguyên nhân:

| Bạn muốn biết | Xem tại |
| --- | --- |
| Lỗi và dòng code đã gây ra lỗi | **Errors**, sau đó **Source** để xem code kiểm thử |
| Lệnh được chọn đã được gọi với tham số gì và trả về gì | **Log** |
| Một lời gọi API có thất bại hay trả về kết quả bất ngờ không | **Network**, sau đó chọn một yêu cầu để xem header, trạng thái và thời gian của nó |
| Ứng dụng có ghi log lỗi hay ném ra ngoại lệ không | **Console** |

4. Sửa bài kiểm thử hoặc ứng dụng, sau đó nhấn ▶ trên hàng của bài kiểm thử để chỉ chạy lại bài kiểm thử đó. Lần chạy lại sẽ khởi động lại Nightwatch với cấu hình của bạn, nên nó chạy code bạn vừa chỉnh sửa, và báo cáo vào cùng cửa sổ đó.

Các kiểm tra `browser.assert` và `browser.verify`, bao gồm cả các kiểm tra `.not`, là những hàng riêng mang theo giá trị mong đợi và giá trị thực tế.

## Gỡ lỗi một bài kiểm thử vượt qua ở máy cục bộ nhưng thất bại trong CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI không có màn hình để mở bảng điều khiển, vì vậy hãy ghi lại một trace thay thế. Chỉ chuyển sang trace mode trong CI:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools(process.env.CI ? { mode: 'trace' } : {})
    }
  }
}
```

Cấu hình này ghi một trace cho mỗi phiên trình duyệt vào thư mục `test-results/` nằm cạnh các bài kiểm thử của bạn. Với các kịch bản Cucumber và giao diện exports-object, bạn có thể ghi một trace cho mỗi bài kiểm thử và chỉ giữ lại những trace bị thất bại:

```js
globals: nightwatchDevtools(process.env.CI
  ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
  : {})
```

Với giao diện `describe`/`it`, Nightwatch chỉ báo hiệu việc bắt đầu một bài kiểm thử một lần cho mỗi tệp, vì vậy một trace theo từng bài kiểm thử sẽ bao gồm toàn bộ tệp và được đặt tên theo bài kiểm thử đầu tiên của tệp đó. Trong trường hợp này, hãy giữ mặc định là một trace cho mỗi phiên.

Tải các thư mục lên dưới dạng build artifact. Trên GitHub Actions:

```yaml title=".github/workflows/test.yml"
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

Để mở các trace, hãy tải artifact về, giải nén và chạy:

```sh
npx show-trace test-results/
```

[Trình phát trace](/docs/devtools/trace-player) liệt kê mọi trace cùng với kết quả của chúng, các trace thất bại được xếp đầu tiên. Nó có các tab giống như bảng điều khiển, cùng với tính năng DOM time-travel, tab **A11y** và lớp phủ phần tử (cho phép sao chép một CSS locator mà bạn có thể dán vào một lệnh Nightwatch), và một filmstrip có thể tua của phiên chạy. Để mở một trace mà không cần cài đặt gì, hãy kéo thả thư mục vào [trace.webdriver.io](https://trace.webdriver.io); tệp được đọc ngay trong tab trình duyệt của bạn và không được tải lên bất kỳ đâu.

Theo mặc định, các trace che giấu các trường mật khẩu cùng các header `Authorization`, `Cookie` và `Set-Cookie`. Hãy thêm tùy chọn [`secrets`](/docs/devtools/dashboard#secret-redaction) cho các giá trị khác, chẳng hạn như API token, trước khi bạn chia sẻ một trace.

## Gỡ lỗi một bài kiểm thử không ổn định (flaky) {#debug-a-flaky-test}

Một bài kiểm thử flaky thất bại ở lần chạy này và vượt qua ở lần chạy tiếp theo. Hãy so sánh hai lần chạy thay vì đọc hai bản log song song.

Trên máy của bạn, di chuột qua hàng của bài kiểm thử thất bại và nhấn biểu tượng con bọ kèm nút phát bên cạnh ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) giữ lại lần chạy thất bại, chạy lại bài kiểm thử và mở tab **Compare** với hai lần chạy được căn chỉnh theo từng lệnh. Lệnh đầu tiên mà hai lần chạy khác nhau sẽ được làm nổi bật, cùng với giá trị mong đợi và giá trị nhận được của assertion.

Trong CI, tùy chọn `--retries` của Nightwatch chạy lại một bài kiểm thử trong cùng phiên chạy mà không thông báo cho adapter, nên không thể giữ lại một trace chỉ vì bài kiểm thử cần chạy lại: một bài kiểm thử thất bại rồi sau đó vượt qua được tính là đã vượt qua. Để bắt được một bài kiểm thử flaky trong CI, hãy giữ lại mọi trace ở những lần chạy mà bạn đang truy tìm nó: bỏ `tracePolicy` đi, để trace mode giữ lại mọi thứ, như trong cấu hình CI đầu tiên ở trên.

## Chuyển một lỗi cho coding agent {#hand-a-failure-to-a-coding-agent}

Mỗi trace đều chứa `transcript.md`, một bản tóm tắt dạng Markdown về các lệnh của bài kiểm thử cùng với selector, giá trị và lỗi của chúng. Hãy trỏ agent của bạn đến trace của bài kiểm thử thất bại và yêu cầu nó đọc `transcript.md` trước, hoặc nhấn **Copy** trên tab **Transcript** của trình phát để dán transcript cùng các lỗi thất bại vào một cuộc trò chuyện.

## Khắc phục sự cố {#troubleshooting}

**Tab Network trống.** Thêm `'goog:loggingPrefs': { performance: 'ALL' }` vào `desiredCapabilities` như được trình bày trong phần thiết lập. Để nhận các thông báo console và yêu cầu mạng ngay khi chúng xảy ra, hãy truyền thêm `bidi: true` vào `nightwatchDevtools()` cùng với `webSocketUrl: true` trong capabilities.

**Log hiển thị `Could not find nightwatch config` và `test rerun will be unavailable`.** Các nút ▶ và Preserve & Rerun khởi động lại Nightwatch với tệp cấu hình của bạn, nên adapter phải tìm được tệp đó. Nó sử dụng tệp được truyền qua `--config` (hoặc `-c`), nếu không thì dùng tệp `nightwatch.conf.*` đầu tiên trong thư mục hiện tại hoặc một thư mục cấp trên. Hãy truyền `--config` hoặc chạy Nightwatch từ thư mục chứa tệp cấu hình hoặc một thư mục con của nó.

**Phiên chạy không kết thúc sau khi các bài kiểm thử hoàn tất.** Trong live mode, phiên chạy chờ bạn đóng cửa sổ bảng điều khiển. Nhấn Ctrl+C để kết thúc phiên chạy mà vẫn giữ cửa sổ mở, hoặc dùng trace mode trong CI.

## Các bước tiếp theo {#next-steps}

- [Nightwatch DevTools](/docs/devtools/nightwatch): mọi tùy chọn, thiết lập Cucumber, screencast và thu thập dữ liệu qua BiDi.
- [Trace Mode](/docs/devtools/wdio/trace-mode): nội dung của một trace và cách hoạt động của độ chi tiết (granularity) và chính sách lưu giữ (retention).
- [Trace Player](/docs/devtools/trace-player): các tab của trình phát, phím tắt và liên kết có thể chia sẻ.
- [Kiểm thử trên thiết bị di động](/docs/devtools/mobile): gỡ lỗi các bài kiểm thử Appium trên Android và iOS.