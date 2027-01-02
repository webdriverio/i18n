---
id: multi-framework-support
title: Hỗ trợ đa framework
description: "Sử dụng dịch vụ DevTools với Mocha, Jasmine hoặc Cucumber mà không cần cấu hình riêng cho từng framework."
---

DevTools tự động hoạt động với Mocha, Jasmine và Cucumber mà không cần bất kỳ cấu hình riêng nào cho từng framework. Chỉ cần thêm service vào cấu hình WebDriverIO của bạn và mọi tính năng sẽ hoạt động trơn tru, bất kể bạn đang sử dụng test framework nào.

**Các framework được hỗ trợ:**
- **Mocha** - Thực thi ở cấp độ test và suite với khả năng lọc bằng grep
- **Jasmine** - Tích hợp đầy đủ với khả năng lọc dựa trên grep
- **Cucumber** - Thực thi ở cấp độ scenario và example với khả năng nhắm mục tiêu theo feature:line

Giao diện gỡ lỗi, tính năng chạy lại test và trực quan hóa đều hoạt động nhất quán trên tất cả các framework.

## Cấu hình {#configuration}

```js
// wdio.conf.js
export const config = {
    framework: 'mocha', // hoặc 'jasmine' hoặc 'cucumber'
    services: ['devtools'],
    // ...
};
```