---
id: devtools
title: DevTools
description: "Trực quan hóa, điều khiển và kiểm tra các lần chạy test trong giao diện gỡ lỗi trên trình duyệt, hoạt động với WebdriverIO, Nightwatch.js và Selenium WebDriver."
---

DevTools giúp bạn tìm ra lý do một end-to-end test thất bại. Công cụ này hiển thị ảnh chụp màn hình, trang, các network request và console output của từng bước trên một dashboard trực tiếp trong khi test của bạn chạy, đồng thời lưu giữ những thông tin đó trong các trace file có thể phát lại đối với các lỗi trong CI. Công cụ hoạt động với **WebdriverIO**, **Nightwatch.js**, **Selenium WebDriver** (với bất kỳ runner nào) và **Python Selenium**, trên trình duyệt cũng như trong các ứng dụng Appium.

## Những gì DevTools cung cấp {#what-it-provides}

- **Chạy lại test có chọn lọc** - Nhấp vào bất kỳ test case hoặc suite nào để thực thi lại ngay lập tức ([chi tiết](/docs/devtools/wdio/interactive-test-rerunning))
- **Preserve & Rerun (So sánh)** - Chụp snapshot một test thất bại, chạy lại nó và so sánh khác biệt giữa hai lần chạy cạnh nhau, được căn chỉnh theo từng command ([chi tiết](/docs/devtools/wdio/preserve-and-rerun))
- **Gỡ lỗi trực quan** - Xem bản xem trước trình duyệt trực tiếp với ảnh chụp màn hình tự động sau mỗi command
- **Theo dõi quá trình thực thi** - Xem log command chi tiết kèm timestamp và kết quả
- **Giám sát network & console** - Kiểm tra các lệnh gọi API và log JavaScript ([network](/docs/devtools/wdio/network-logs) · [console](/docs/devtools/wdio/console-logs))
- **Điều hướng đến code** - Chuyển thẳng đến file mã nguồn test với TestLens ([chi tiết](/docs/devtools/wdio/testlens))
- **Ghi lại session** - Video `.webm` liên tục của trình duyệt, theo từng session ([chi tiết](/docs/devtools/wdio/screencast))
- **Mobile** - Các session Appium (trình duyệt di động, ứng dụng native và hybrid) ở chế độ live và trace ([chi tiết](/docs/devtools/mobile))
- **Trace mode** - Luồng ghi headless tạo ra một artifact `trace.zip` có thể di chuyển, dùng để phát lại offline hoặc cho agent sử dụng ([chi tiết](/docs/devtools/wdio/trace-mode))

## Cách hoạt động {#how-it-works}

1. Khởi chạy test của bạn như bình thường
2. DevTools tự động mở một cửa sổ trình duyệt tại `http://localhost:3000`
3. Giao diện hiển thị cấu trúc phân cấp test, bản xem trước trình duyệt, dòng thời gian command và log theo thời gian thực
4. Sau khi test hoàn tất, nhấp vào bất kỳ test nào để chạy lại; lần chạy lại được thực thi trong một tiến trình test mới và được truyền trực tiếp vào cùng cửa sổ dashboard

## Chọn framework của bạn {#choose-your-framework}

- **[WebdriverIO](/docs/devtools/wdio)**: `@wdio/devtools-service` gỡ lỗi các test WebdriverIO chạy với Mocha, Jasmine hoặc Cucumber, trên trình duyệt và ứng dụng Appium.
- **[Nightwatch](/docs/devtools/nightwatch)**: `@wdio/nightwatch-devtools` gỡ lỗi các test Nightwatch.js, trên trình duyệt và ứng dụng Appium, mà không cần thay đổi test của bạn.
- **[Selenium](/docs/devtools/selenium)**: `@wdio/selenium-devtools` gỡ lỗi các test Selenium WebDriver viết bằng JavaScript chạy với Mocha, Jest, Cucumber hoặc một script thuần.
- **[Python Selenium](/docs/devtools/selenium)**: `selenium-devtools-py` gỡ lỗi các test Python Selenium chạy với pytest hoặc một script thuần (xem các tab Python).

Để mở một trace file, hãy chạy `show-trace`. Lệnh này được cung cấp kèm theo mỗi adapter và với `@wdio/devtools-backend`, server đứng sau dashboard ([Trace Player](/docs/devtools/trace-player)).

## Gỡ lỗi một test thất bại {#debug-a-failing-test}

Hướng dẫn từng bước để tìm ra lý do một test thất bại, dù là trên máy của bạn, là một flaky test, hay chỉ thất bại trong CI: [WebdriverIO](/docs/devtools/debug-webdriverio-tests), [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript và Python) và [Nightwatch](/docs/devtools/debug-nightwatch-tests).