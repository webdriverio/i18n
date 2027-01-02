---
id: interactive-test-rerunning
title: Chạy lại Test Tương tác & Trực quan hóa
description: "Theo dõi test chạy với bản xem trước trình duyệt trực tiếp và ảnh chụp màn hình sau mỗi lệnh, sau đó chạy lại từng test hoặc suite riêng lẻ từ giao diện DevTools."
---

Theo dõi các test của bạn thực thi theo thời gian thực với bản xem trước trình duyệt trực tiếp và ảnh chụp màn hình tự động được ghi lại sau mỗi lệnh WebDriver. Giao diện hiển thị một dòng thời gian trực quan đầy đủ về quá trình thực thi test, cho thấy chính xác trạng thái của trình duyệt tại mỗi bước.

Sau khi lần chạy test đầu tiên hoàn tất, hãy nhấp vào bất kỳ test case hoặc suite nào trong giao diện DevTools để thực thi lại ngay lập tức. Điều này loại bỏ nhu cầu khởi động lại toàn bộ test runner hoặc sửa đổi code của bạn, giúp tăng tốc đáng kể chu trình debug.

**Tính năng chính:**
- **Trực quan hóa theo thời gian thực** - Tự động chụp ảnh màn hình sau mỗi lệnh (click, toBeExisting, v.v.)
- **Xem trước trình duyệt trực tiếp** - Xem trạng thái hiện tại của ứng dụng trong khi test đang thực thi
- **Dòng thời gian lệnh** - Xem log chi tiết kèm dấu thời gian cho mỗi hành động
- **Chạy lại tương tác** - Nhấp vào bất kỳ test hoặc suite nào để thực thi lại ngay lập tức
- **Cùng một cửa sổ dashboard** - Các lần chạy lại được truyền trực tiếp vào cửa sổ dashboard hiện có, không mở tab mới
- **Các lần chạy lại tái sử dụng trình duyệt** - Lần chạy lại đầu tiên của một spec file sẽ khởi động một trình duyệt và giữ nó mở; mọi lần chạy lại sau đó của file đó sẽ gắn vào trình duyệt này, vì vậy nó không khởi động launcher, driver hay trình duyệt nào và tải các trang từ bộ nhớ đệm của trình duyệt. Trình duyệt được đặt lại trước mỗi lần chạy lại như vậy (các cửa sổ thừa bị đóng, cookie bị xóa, storage của origin cuối cùng bị xóa, trang được để ở `about:blank`). Run all, Cucumber, nhiều capability và các runner khác sẽ khởi động một tiến trình test mới như trước đây; tắt tính năng này bằng `warmReruns: false`. Stop sẽ kết thúc session đang được giữ, và đóng dashboard sẽ kết thúc tất cả các session. Driver đứng sau một session được giữ sẽ bị dừng cùng với session đó nếu WebdriverIO đã khởi động driver đó; một driver mà config của bạn kết nối tới (một `port`, một host hoặc path từ xa, hoặc thông tin xác thực cloud) sẽ được giữ nguyên trạng thái chạy. Một lần chạy lại thoát ra trước khi đến được session đang được giữ, chẳng hạn như lần chạy có config đã chỉnh sửa không tải được, sẽ kết thúc session đó, vì vậy lần chạy lại tiếp theo của file sẽ khởi động một trình duyệt mới. Điều tương tự cũng xảy ra với một lần chạy lại bị kill hoặc bị crash trước khi hoàn tất việc dọn dẹp, vì session có thể vẫn còn giữ những gì lần chạy đó đã thiết lập
- **Lịch sử có thể cuộn** - Xem lại bất kỳ thời điểm nào trong quá trình thực thi test
- **Chế độ watch** - Khi dùng `wdio run wdio.conf.ts --watch`, mọi lần chạy sau khi một spec file thay đổi đều báo cáo về cùng một dashboard: lần chạy lại sẽ gắn vào browser session mà lần chạy trước để mở và được hiển thị như một lần chạy mới

## Demo {#demo}

### ▶️ Test Runner {#️-test-runner}
![Test Runner Demo](/img/devtools/test-runner.gif)

### 🛠️ Test Rerunner {#️-test-rerunner}
![Test Rerunner Demo](/img/devtools/test-rerunner.gif)

### 🛑 Dừng Test Runner {#-stop-test-runner}
![Stop Test Runner Demo](/img/devtools/stop-runner.gif)

### ⚡ Hành động, Snapshot & Log lệnh {#-actions-snapshot--command-logs}
![Actions, Snapshot & Command Logs Demo](/img/devtools/actions-command-logs.gif)