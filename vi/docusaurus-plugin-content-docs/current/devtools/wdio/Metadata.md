---
id: metadata
title: Siêu dữ liệu
description: "Kiểm tra các capabilities, môi trường và thời gian của từng phiên trình duyệt trong tab Metadata của DevTools để chẩn đoán các lỗi phụ thuộc vào môi trường."
---

Kiểm tra toàn bộ ngữ cảnh của mọi phiên trình duyệt mà bài kiểm thử của bạn mở ra. Tab Metadata hiển thị các capabilities, môi trường và thời gian đằng sau mỗi lần chạy, giúp bạn xác nhận chính xác những gì đã được kiểm thử mà không cần phải lục lọi qua các log.

**Những gì được ghi lại:**
- **Session capabilities** - Tên và phiên bản trình duyệt, nền tảng, và các WebDriver capabilities đã được thỏa thuận
- **Chi tiết phiên** - Session ID, base URL và kích thước viewport
- **Thời gian thực thi** - Thời lượng kiểm thử, trạng thái và các mốc thời gian bắt đầu/kết thúc
- **Chế độ xem theo từng phiên** - Mỗi phiên trình duyệt (bao gồm cả các phiên được tạo bởi `browser.reloadSession()`) được lưu giữ độc lập và có thể chọn từ một danh sách thả xuống

Điều này cực kỳ hữu ích để chẩn đoán các lỗi phụ thuộc vào môi trường, xác minh rằng các capabilities đúng đã được áp dụng, và hiểu được cách các bài kiểm thử nhiều phiên đã hoạt động.

## Demo {#demo}

### 📋 Siêu dữ liệu {#-metadata}
![Metadata Demo](/img/devtools/metadata.gif)