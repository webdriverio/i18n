---
id: screencast
title: Ghi hình phiên (Session Screencast)
description: "Ghi lại các phiên trình duyệt dưới dạng video .webm bằng tính năng screencast của DevTools, cấu hình các tùy chọn ghi hình và tìm các tệp đầu ra."
---

Ghi lại các phiên trình duyệt dưới dạng video `.webm`. Video được hiển thị trong giao diện DevTools cùng với chế độ xem snapshot và DOM mutation.

Có sẵn trên cả ba adapter - **WebdriverIO**, **[Selenium WebDriver](/docs/devtools/selenium)** và **[Nightwatch.js](/docs/devtools/nightwatch#screencast)**. Chế độ ghi hình khác nhau tùy theo framework (CDP push khi có thể, nếu không thì dùng polling - xem [Hỗ trợ trình duyệt](#browser-support) bên dưới).

## Demo {#demo}

![Screencast Demo](/img/devtools/screencast.gif)

## Thiết lập {#setup}

Việc mã hóa screencast yêu cầu tệp thực thi **ffmpeg** có trong `PATH`. Wrapper `fluent-ffmpeg` được cài đặt cùng với adapter, vì vậy bạn không cần thêm gì khác:

```sh
# Install ffmpeg - https://ffmpeg.org/download.html
brew install ffmpeg        # macOS
sudo apt install ffmpeg    # Ubuntu/Debian
```

Nếu không có ffmpeg, trình ghi hình vẫn chạy, nhưng bước mã hóa sẽ ghi log một cảnh báo và không tạo ra tệp nào.

## Cấu hình {#configuration}

```ts
services: [
  [
    'devtools',
    {
      screencast: {
        enabled: true,
        captureFormat: 'jpeg',
        quality: 70,
        maxWidth: 1280,
        maxHeight: 720,
      }
    }
  ]
]
```

## Tùy chọn {#options}

| Tùy chọn | Kiểu | Mặc định | Mô tả |
|---|---|---|---|
| `enabled` | `boolean` | `false` | Bật ghi hình phiên |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | Định dạng ảnh của khung hình. **Chỉ dành cho Chrome/Chromium** - kiểm soát định dạng mà Chrome gửi qua CDP. Bị bỏ qua ở chế độ polling (Firefox, Safari), nơi ảnh chụp màn hình luôn là PNG. Không ảnh hưởng đến container của video đầu ra, vốn luôn là `.webm` |
| `quality` | `number` | `70` | Chất lượng nén JPEG từ 0-100. Chỉ áp dụng ở chế độ CDP của Chrome/Chromium với `captureFormat: 'jpeg'` |
| `maxWidth` | `number` | `1280` | Chiều rộng tối đa của khung hình tính bằng pixel. **Chỉ dành cho Chrome/Chromium** - Chrome thu nhỏ khung hình trước khi gửi qua CDP. Bị bỏ qua ở chế độ polling |
| `maxHeight` | `number` | `720` | Chiều cao tối đa của khung hình tính bằng pixel. **Chỉ dành cho Chrome/Chromium** - tương tự như trên |
| `pollIntervalMs` | `number` | `200` | Khoảng thời gian chụp màn hình tính bằng mili giây cho các trình duyệt không phải Chrome (chế độ polling). Giá trị thấp hơn = video mượt hơn nhưng nhiều lượt gọi WebDriver hơn trong quá trình chạy test |
| `maxBufferFrames` | `number` | `2000` | Giới hạn số khung hình được giữ trong bộ nhớ. Khi vượt quá, bộ đệm sẽ được lược bớt tại chỗ, giữ lại khung hình đầu tiên và cuối cùng |

## Hỗ trợ trình duyệt {#browser-support}

Tính năng ghi hình hoạt động trên tất cả các trình duyệt chính bằng cách tự động chọn chế độ:

| Trình duyệt | Chế độ | Ghi chú |
|---|---|---|
| Chrome / Chromium / Edge | **CDP push** | Chrome đẩy khung hình qua DevTools Protocol. Hiệu quả - không ảnh hưởng đến thời gian thực thi lệnh test |
| Firefox / Safari / các trình duyệt khác | **BiDi polling** | Chuyển sang gọi `browser.takeScreenshot()` theo khoảng thời gian `pollIntervalMs`. Hoạt động ở bất kỳ đâu hỗ trợ chụp màn hình WebDriver; gây thêm một chút chi phí tỷ lệ với khoảng thời gian |

Không cần thay đổi cấu hình để chuyển chế độ - service tự động phát hiện khả năng của trình duyệt và ghi log chế độ đang hoạt động.

## Hành vi {#behaviour}

- Việc ghi hình bắt đầu khi phiên trình duyệt mở và dừng khi phiên đóng.
- Các khung hình trống ở đầu (được ghi trước lần điều hướng URL đầu tiên) sẽ tự động bị cắt bỏ để video bắt đầu từ hành động có ý nghĩa đầu tiên trên trang.
- Nếu `browser.reloadSession()` được gọi giữa chừng, service sẽ hoàn tất bản ghi hiện tại và bắt đầu một bản ghi mới cho phiên mới. Mỗi phiên tạo ra tệp `.webm` riêng.
- Khi có nhiều bản ghi, giao diện DevTools hiển thị một dropdown **Recording N** để chuyển đổi giữa chúng.

### Vị trí lưu tệp đầu ra {#where-output-files-land}

Mọi adapter đều ghi vào thư mục `test-results/`; thư mục gốc chứa nó thì khác nhau, vì các adapter dùng chung một bộ phân giải đường dẫn nhưng cung cấp đầu vào khác nhau:

| Adapter | Vị trí đầu ra |
|---|---|
| **WebdriverIO** | `<outputDir>/test-results/` nếu `outputDir` được thiết lập rõ ràng trong `wdio.conf.ts`, nếu không thì `<rootDir>/test-results/` (`rootDir` là thư mục chứa tệp cấu hình). Tránh thiết lập `outputDir` chỉ để kiểm soát đường dẫn video - WDIO cũng chuyển log của worker vào đó. |
| **Selenium** | `test-results/` trong thư mục của tệp test vừa chạy, nếu không được thì dùng `process.cwd()`. |
| **Nightwatch** | `test-results/` trong thư mục của tệp test, nếu không được thì dùng thư mục chứa `nightwatch.conf.*`, sau đó là `process.cwd()`. |

Các thư mục nằm trong `node_modules/` sẽ bị bỏ qua trên luồng Selenium/Nightwatch để các workspace dùng symlink không đổ video vào thư mục dependency, và thư mục không thể ghi sẽ được chuyển sang ứng viên tiếp theo.

## Tệp đầu ra {#output-files}

Chế độ live truyền dữ liệu đã ghi đến dashboard qua WebSocket và **không ghi tệp trace nào ra đĩa** — để có một artifact di động, hãy dùng [trace mode](/docs/devtools/wdio/trace-mode) (`trace.zip`). Tệp duy nhất mà chế độ live ghi ra là video screencast, và chỉ khi `screencast.enabled: true`. Tên tệp phụ thuộc vào từng adapter (tên framework xuất hiện trong tiền tố):

| Adapter | Video screencast |
|---|---|
| WebdriverIO | `wdio-video-{sessionId}.webm` |
| Selenium | `selenium-video-{sessionId}.webm` |
| Nightwatch | `nightwatch-video-{sessionId}.webm` |