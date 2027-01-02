---
id: cli-wizard
title: Trình hướng dẫn CLI
description: "Kiểm tra văn bản nào mà dịch vụ OCR có thể tìm thấy trong một hình ảnh mà không cần chạy test bằng cách sử dụng trình hướng dẫn OCR CLI."
---

Bạn có thể xác minh văn bản nào có thể được tìm thấy trong một hình ảnh mà không cần chạy test bằng cách sử dụng Trình hướng dẫn OCR CLI. Những điều duy nhất cần có là:

-   bạn đã cài đặt `@wdio/ocr-service` làm dependency, xem [Bắt đầu](./getting-started)
-   một hình ảnh mà bạn muốn xử lý

Sau đó chạy lệnh sau để khởi động trình hướng dẫn

```sh
npx ocr-service
```

Lệnh này sẽ khởi động một trình hướng dẫn giúp bạn thực hiện các bước để chọn một hình ảnh và sử dụng haystack cùng với chế độ nâng cao. Các câu hỏi sau sẽ được đặt ra

## Bạn muốn chỉ định tệp như thế nào? {#how-would-you-like-to-specify-the-file}

Có thể chọn các tùy chọn sau

-   Sử dụng "trình duyệt tệp"
-   Nhập đường dẫn tệp thủ công

### Sử dụng "trình duyệt tệp" {#use-a-file-explorer}

Trình hướng dẫn CLI cung cấp tùy chọn sử dụng "trình duyệt tệp" để tìm kiếm các tệp trên hệ thống của bạn. Nó bắt đầu từ thư mục nơi bạn gọi lệnh. Sau khi chọn một hình ảnh (sử dụng các phím mũi tên và phím ENTER), bạn sẽ chuyển sang câu hỏi tiếp theo

### Nhập đường dẫn tệp thủ công {#type-the-file-path-manually}

Đây là đường dẫn trực tiếp đến một tệp nằm ở đâu đó trên máy cục bộ của bạn

### Bạn có muốn sử dụng haystack không? {#would-you-like-to-use-a-haystack}

Tại đây bạn có tùy chọn chọn một vùng cần được xử lý. Điều này có thể tăng tốc quá trình hoặc giảm/thu hẹp lượng văn bản mà OCR engine có thể tìm thấy. Bạn cần cung cấp dữ liệu `x`, `y`, `width`, `height` dựa trên các câu hỏi sau:

-   Enter the x coordinate:
-   Enter the y coordinate:
-   Enter the width:
-   Enter the height:

## Bạn có muốn sử dụng chế độ nâng cao không? {#do-you-want-to-use-the-advanced-mode}

Chế độ nâng cao sẽ bao gồm các tính năng bổ sung như:

-   thiết lập độ tương phản
-   sẽ có thêm nhiều tính năng khác trong tương lai

## Demo {#demo}

Đây là một bản demo

<video controls width="100%">
  <source src="/img/ocr/ocr-service-cli.mp4" />
</video>