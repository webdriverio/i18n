---
id: allure
title: Tích hợp Allure
description: "Tự động đính kèm các artifact của chế độ trace trong DevTools như tệp trace zip, ảnh chụp màn hình và video vào báo cáo Allure của bạn."
---

Các artifact của chế độ trace — tệp trace zip cùng ảnh chụp màn hình và video của từng test — được tự động đính kèm vào báo cáo Allure, nhờ đó bạn có thể mở chúng trực tiếp từ báo cáo. Xem [Trace Mode](/docs/devtools/wdio/trace-mode) để biết cách bật chế độ trace và tạo ra các artifact này.

Khi có Allure reporter, các artifact của chế độ trace sẽ tự động được đính kèm vào báo cáo Allure — không cần cấu hình thêm:

- **`traceGranularity: 'test'`** — `trace.zip` (`application/zip`, một tệp tải xuống có thể mở bằng `show-trace`), `screenshot` (`image/png`, hiển thị trực tiếp) và `video` (`video/webm`, hiển thị trực tiếp) của mỗi test sẽ được đính kèm vào thẻ của test đó. Đây là mức độ chi tiết nên dùng cho báo cáo Allure theo từng test. Việc mã hóa `video` cho từng test cần có `ffmpeg` trong `PATH`.
- **`traceGranularity: 'session'` / `'spec'`** — một trace trải dài theo session/spec được ghi ra đĩa và được liệt kê trong [artifacts manifest](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest), nhưng **không** được đính kèm vào thẻ của từng test: một trace session/spec chỉ được hoàn tất sau khi tất cả các test của nó đã chạy xong, lúc đó các thẻ Allure của chúng đã đóng và không còn test nào đang mở để đính kèm. Nếu vẫn muốn hiển thị nó, hãy xử lý hậu kỳ manifest trong hook `onComplete` của riêng bạn.

Hỗ trợ theo từng adapter:

| Adapter | Cơ chế đính kèm |
|---|---|
| **WebdriverIO** | Hỗ trợ chính thức thông qua `addAttachment` của `@wdio/allure-reporter`. |
| **Selenium** | Thông qua `attachment()` của `allure-js-commons` — không phụ thuộc runtime, đính kèm được dưới bất kỳ Allure runner adapter nào, với điều kiện có một runtime `allure-js-commons` đang hoạt động. |
| **Nightwatch** | **Chỉ tạo ra** — các tệp + manifest được ghi ra nhưng không được đính kèm trực tiếp (không có API đính kèm Allure trực tiếp). |

**Trace viewer tích hợp sẵn.** Vì archive sử dụng định dạng lưu trữ trên đĩa chuẩn, có tính di động của trace-viewer, nên **trace viewer tích hợp sẵn** của chính báo cáo Allure (Allure ≥ 2.35) có thể mở tệp `trace.zip` được đính kèm ngay bên trong báo cáo.

**Nhiễu trong báo cáo.** Ở chế độ trace, quá trình ghi lại sẽ thực hiện `takeScreenshot` cho mỗi hành động để xây dựng timeline; Allure ghi lại mỗi lệnh WebDriver thành một bước và một ảnh chụp màn hình cho mỗi lần `takeScreenshot`. Hãy loại bỏ lượng nhiễu này bằng chính các tùy chọn của reporter — các tệp đính kèm trace / screenshot / video không bị ảnh hưởng:

```ts
reporters: [
  ['allure', {
    outputDir: 'allure-results',
    disableWebdriverStepsReporting: true,
    disableWebdriverScreenshotsReporting: true
  }]
]
```