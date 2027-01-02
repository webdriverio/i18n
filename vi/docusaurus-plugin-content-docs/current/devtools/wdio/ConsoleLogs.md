---
id: console-logs
title: Nhật ký Console
description: "Thu thập và kiểm tra các thông báo console của trình duyệt và nhật ký của framework WebdriverIO được DevTools ghi lại trong quá trình thực thi kiểm thử."
---

Thu thập và kiểm tra toàn bộ đầu ra console của trình duyệt trong quá trình thực thi kiểm thử. DevTools ghi lại các thông báo console từ ứng dụng của bạn (`console.log()`, `console.warn()`, `console.error()`, `console.info()`, `console.debug()`) cũng như nhật ký của framework WebDriverIO dựa trên `logLevel` được cấu hình trong `wdio.conf.ts` của bạn.

**Tính năng:**
- Thu thập thông báo console theo thời gian thực trong quá trình thực thi kiểm thử
- Nhật ký console của trình duyệt (log, warn, error, info, debug)
- Nhật ký framework WebDriverIO được lọc theo `logLevel` đã cấu hình (trace, debug, info, warn, error, silent)
- Dấu thời gian cho biết chính xác thời điểm mỗi thông báo được ghi lại
- Nhật ký console được hiển thị cùng với các bước kiểm thử và ảnh chụp màn hình trình duyệt để cung cấp ngữ cảnh

**Cấu hình:**
```js
// wdio.conf.ts
export const config = {
    // Mức độ chi tiết của nhật ký: trace | debug | info | warn | error | silent
    logLevel: 'info', // Kiểm soát những nhật ký framework nào được thu thập
    // ...
};
```

Điều này giúp bạn dễ dàng gỡ lỗi JavaScript, theo dõi hành vi của ứng dụng và xem các hoạt động nội bộ của WebDriverIO trong quá trình thực thi kiểm thử.

## Demo {#demo}

### >_ Nhật ký Console {#_-console-logs}
![Console Logs](/img/devtools/console-logs.gif)