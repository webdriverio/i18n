---
id: faq
title: Câu hỏi thường gặp
description: "Tìm câu trả lời cho các câu hỏi thường gặp về kiểm thử trực quan, chẳng hạn như cập nhật baseline, khắc phục lỗi cài đặt canvas và nâng cấp lên v10."
---

### Tôi có cần sử dụng các phương thức `save(Screen/Element/FullPageScreen)` khi muốn chạy `check(Screen/Element/FullPageScreen)` không? {#do-i-need-to-use-a-savescreenelementfullpagescreen-methods-when-i-want-to-run-checkscreenelementfullpagescreen}

Không, bạn không cần làm điều này. `check(Screen/Element/FullPageScreen)` sẽ tự động làm việc đó cho bạn.

### Các bài kiểm thử trực quan của tôi thất bại do có sự khác biệt, làm thế nào để cập nhật baseline? {#my-visual-tests-fail-with-a-difference-how-can-i-update-my-baseline}

Bạn có thể cập nhật các hình ảnh baseline thông qua dòng lệnh bằng cách thêm đối số `--update-visual-baseline`. Điều này sẽ

-   tự động sao chép ảnh chụp màn hình thực tế vừa chụp và đặt nó vào thư mục baseline
-   nếu có sự khác biệt, bài kiểm thử vẫn sẽ được cho qua vì baseline đã được cập nhật

**Cách sử dụng:**

```sh
npm run test.local.desktop  --update-visual-baseline
```

Khi chạy log ở chế độ info/debug, bạn sẽ thấy các log sau được thêm vào

```logs
[0-0] ..............
[0-0] #####################################################################################
[0-0]  INFO:
[0-0]  Updated the actual image to
[0-0]  /Users/wswebcreation/Git/wdio/visual-testing/localBaseline/chromel/demo-chrome-1366x768.png
[0-0] #####################################################################################
[0-0] ..........
```

### Width and height cannot be negative {#width-and-height-cannot-be-negative}

Có thể lỗi `Width and height cannot be negative` sẽ được đưa ra. 9 trên 10 trường hợp, lỗi này liên quan đến việc tạo hình ảnh của một phần tử không nằm trong vùng hiển thị. Hãy luôn đảm bảo rằng phần tử nằm trong vùng hiển thị trước khi bạn cố gắng tạo hình ảnh của phần tử đó.

### Cài đặt Canvas trên Windows thất bại với các log Node-Gyp {#installation-of-canvas-on-windows-failed-with-node-gyp-logs}

Nếu bạn gặp sự cố khi cài đặt Canvas trên Windows do lỗi Node-Gyp, xin lưu ý rằng điều này chỉ áp dụng cho Phiên bản 4 trở xuống. Để tránh những sự cố này, hãy cân nhắc cập nhật lên Phiên bản 5 trở lên, vốn không có các phụ thuộc này. Phiên bản 5 đến 9 sử dụng [Jimp](https://github.com/jimp-dev/jimp) để xử lý hình ảnh; Phiên bản 10 trở lên sử dụng [fast-png](https://github.com/image-js/fast-png) và [Pixelmatch](https://github.com/mapbox/pixelmatch) mà không có phụ thuộc native nào.

Nếu bạn vẫn cần giải quyết các sự cố với Phiên bản 4, vui lòng xem:

-   phần Node Canvas trong hướng dẫn [Bắt đầu](/docs/visual-testing#system-requirements)
-   [bài viết này](https://spin.atomicobject.com/2019/03/27/node-gyp-windows/) về cách khắc phục các sự cố Node-Gyp trên Windows. (Cảm ơn [IgorSasovets](https://github.com/IgorSasovets))

### Tôi đã nâng cấp lên v11, tại sao tỷ lệ phần trăm không khớp lại thay đổi? {#i-upgraded-to-v11-why-did-a-mismatch-percentage-change}

Trong v11, công cụ so sánh là pixelmatch 8, đo lường sự khác biệt màu sắc trong không gian màu OKLab với khoảng cách HyAB thay vì YIQ. Thang ngưỡng (`0` đến `1`) và các preset `ignore*` không thay đổi, nhưng số lượng pixel khác biệt có thể thay đổi một chút với cùng các hình ảnh (khoảng −3 % đến +3 % trên ảnh chụp màn hình thực tế). Nếu một kiểm tra phụ thuộc vào tỷ lệ phần trăm không khớp chính xác hoặc dung sai chặt chẽ, hãy kiểm tra lại, và chỉ cập nhật baseline bằng `--update-visual-baseline` khi kết quả mới là đúng. Một số bản sửa lỗi cũng có thể thay đổi baseline một lần, ví dụ như ảnh chụp màn hình phần tử trên iOS của các phần tử lớn hơn vùng hiển thị, vốn không còn vùng màu đen nữa. Xem [hướng dẫn chuyển đổi sang v11](https://github.com/webdriverio/visual-testing/blob/main/docs/v11-migration.md).

### Tôi đã nâng cấp lên v10, tại sao các bài kiểm thử trực quan của tôi lại thất bại? {#i-upgraded-to-v10-why-are-my-visual-tests-failing}

Công cụ so sánh đã thay đổi từ ResembleJS sang [Pixelmatch](https://github.com/mapbox/pixelmatch) trong v10. Pixelmatch sử dụng mô hình màu cảm nhận (YIQ) thay vì RGB thô, vì vậy tỷ lệ phần trăm không khớp khác với v9. Các bài kiểm thử của bạn không bị hỏng; chỉ cần tạo lại baseline một lần. Chạy các bài kiểm thử của bạn với `--update-visual-baseline` để chấp nhận các giá trị mới, hoặc xóa thư mục baseline và để `autoSaveBaseline` tạo lại nó.