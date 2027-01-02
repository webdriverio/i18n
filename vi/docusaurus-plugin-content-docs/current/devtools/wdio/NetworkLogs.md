---
id: network-logs
title: Nhật ký mạng
description: "Kiểm tra mọi yêu cầu và phản hồi HTTP mà DevTools ghi lại trong quá trình chạy test để gỡ lỗi các lệnh gọi API, payload và các yêu cầu chậm."
---

Theo dõi và kiểm tra toàn bộ hoạt động mạng trong quá trình chạy test. DevTools ghi lại mọi yêu cầu và phản hồi HTTP, giúp bạn có cái nhìn đầy đủ về các lệnh gọi API, việc tải tài nguyên và thời gian mạng - giống như DevTools của trình duyệt.

**Những gì được ghi lại:**
- **Chi tiết yêu cầu** - URL, phương thức, header, tham số truy vấn, body của yêu cầu
- **Dữ liệu phản hồi** - Mã trạng thái, header phản hồi, body phản hồi, thời gian
- **Loại tài nguyên** - Yêu cầu XHR/Fetch, script, stylesheet, hình ảnh và nhiều loại khác
- **Chỉ số hiệu năng** - Thời gian yêu cầu, thời lượng và biểu đồ thác nước (waterfall) mạng

Điều này cực kỳ hữu ích để gỡ lỗi các vấn đề API, xác định các yêu cầu chậm, xác thực payload dữ liệu và hiểu hành vi mạng của ứng dụng trong quá trình chạy test.

## Các yêu cầu vẫn đang chờ {#requests-still-waiting}

Một yêu cầu được liệt kê khi trình duyệt gửi nó đi, và hàng của nó được hoàn tất khi phản hồi đến. Một yêu cầu vẫn đang chờ khi test kết thúc, chẳng hạn một API chậm khiến test bị hết thời gian chờ, vẫn nằm trong danh sách mà không có trạng thái, trên dashboard và trong trace được mở lại, để trace cho thấy nó đã được gửi đi. Một yêu cầu mà trình duyệt đã bỏ cuộc sẽ được liệt kê là thất bại kèm theo lỗi của nó, điều mà một yêu cầu vẫn đang chờ không bao giờ có.

Trên Nightwatch khi không dùng tùy chọn `bidi`, performance log của Chrome liệt kê một yêu cầu ngay khi một lần đọc log cho thấy nó bắt đầu, và hoàn tất hàng của nó ở lần đọc cho thấy nó kết thúc. Ở những nơi chỉ có Resource Timing của chính trang điền dữ liệu vào tab (xem bên dưới), một yêu cầu chỉ xuất hiện khi nó đã kết thúc.

## Với WebDriver BiDi {#with-webdriver-bidi}

Các phiên Chrome và Firefox báo cáo từng yêu cầu qua WebDriver BiDi, kèm theo thời gian, trạng thái và header từ driver. BiDi không báo cáo body, vì vậy một lệnh gọi `fetch` / `XMLHttpRequest` do trang thực hiện cũng được ghi lại bởi bản vá (patch) của collector được chèn vào, và hàng BiDi của nó mang theo body của yêu cầu và phản hồi mà bản vá đó đã đọc được. Yêu cầu vẫn chỉ được liệt kê một lần, trên mọi adapter. Một lệnh gọi bị chuyển hướng là một yêu cầu đối với trang nhưng có một hàng cho mỗi bước chuyển: body yêu cầu của nó nằm trên hàng mà nó được gửi đi (và trên hàng tiếp theo khi lần chuyển hướng gửi lại nó: 307 hoặc 308, hoặc 301 hoặc 302 đối với bất kỳ phương thức nào ngoài `POST`), và body phản hồi của nó nằm trên hàng của trang mà nó dừng lại.

Hàng của một lần tải trang hoặc gửi form cũng mang theo HTML được trả về. Các sự kiện của BiDi không bao giờ bao gồm body, vì vậy mỗi adapter đăng ký một data collector của WebDriver BiDi khi nó gắn vào (WebdriverIO đăng ký lại sau `reloadSession`) và đọc phản hồi của từng trang từ trình duyệt, tối đa 10 MiB mỗi trang. Chỉ các trang HTML được phục vụ dưới dạng UTF-8 mới được đọc; một lần chuyển hướng mà trình duyệt đã đi theo, một file PDF được mở trực tiếp, script, stylesheet và hình ảnh được liệt kê mà không có nội dung. Một trình duyệt hoặc client không có data collector (WebdriverIO trước phiên bản 10) liệt kê các lần tải trang như trước đây.

## Không có WebDriver BiDi {#without-webdriver-bidi}

Safari và mọi phiên do Appium phục vụ (Safari trên iOS, Chrome trên Android) không cung cấp WebDriver BiDi, vì vậy ở đó tab Network được điền dữ liệu bởi chính trang, thông qua cùng collector được chèn vào dùng để ghi lại DOM. Nó sử dụng hai nguồn dữ liệu của chính trang:

- **Bản vá `fetch` / `XMLHttpRequest`**: mỗi lệnh gọi mà trang thực hiện mang theo phương thức, header, trạng thái và body.
- **Bộ đệm Resource Timing**: mọi lần tải mà trình duyệt đã thực hiện (tài liệu, script, style, hình ảnh, font) kèm theo các giai đoạn thời gian và kích thước, cùng với trạng thái trên Chromium. Bộ đệm được đọc khi collector được cài đặt, vì vậy các lần tải thực hiện trước khi nó tồn tại cũng được bao gồm.

Resource Timing không thể thấy header hay body, và trên Safari nó không báo cáo trạng thái. Mỗi hàng như vậy đều ghi rõ điều đó trong thẻ chi tiết, một hàng không có trạng thái được tô màu là không xác định thay vì thất bại hay vẫn đang xử lý, và cột phương thức hiển thị dấu gạch ngang khi trình duyệt không nêu tên phương thức. Trong một trace, mục `trace.network` của hàng mang theo `_source: "resource-timing"` và `_resourceType` đã được ghi lại, để một trace được mở lại hiển thị cùng một hàng. Một yêu cầu mà cả hai nguồn đều thấy chỉ được liệt kê một lần.

Khi BiDi đang phục vụ phiên, nghĩa là nó đã gửi một sự kiện mạng chứ không chỉ chấp nhận một đăng ký, các hàng Resource Timing sẽ bị loại bỏ để mỗi yêu cầu chỉ được liệt kê một lần. Trên Nightwatch, performance log của Chrome nâng cấp các hàng đó tại chỗ với header và trạng thái mà nó có.

Một phiên ứng dụng native không có tài liệu, vì vậy không nguồn nào áp dụng được. Thay vào đó, dữ liệu mạng của nó có thể được đọc từ plugin appium-interceptor khi phiên đặt `appium:intercept: true` trên máy chủ Appium 3; xem [Mạng của ứng dụng native](/docs/devtools/mobile#native-app-network).

## Demo {#demo}

### 🌐 Nhật ký mạng {#-network-logs}
![Network Logs](/img/devtools/network-logs.gif)