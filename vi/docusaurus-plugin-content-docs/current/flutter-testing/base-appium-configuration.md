---
id: base-appium-configuration
title: Cấu hình Appium cơ bản
description: "Cài đặt dịch vụ Appium và gói Flutter finder, đồng thời cấu hình thiết lập Appium cơ bản để kiểm thử ứng dụng Flutter với WebdriverIO."
---

WebdriverIO sử dụng Appium để chạy kiểm thử trên các trình giả lập (emulator, simulator) di động và thiết bị thật. `@wdio/appium-service` tự động quản lý vòng đời của máy chủ Appium trong quá trình thực thi kiểm thử.

Để biết thiết lập Appium chung và các tùy chọn capability, hãy xem [Tài liệu Appium Service](https://webdriver.io/docs/appium-service/).

## Cài đặt các phụ thuộc {#installing-dependencies}

Để kiểm thử ứng dụng Flutter, hãy cài đặt dịch vụ Appium và gói Flutter finder:

```bash
npm install --save-dev @wdio/appium-service appium appium-flutter-finder
```

### Cài đặt Appium Flutter Driver {#installing-the-appium-flutter-driver}

Bạn có thể cài đặt Appium Flutter Driver (`appium-flutter-driver`) theo một trong hai cách:

#### Cách 1: Dưới dạng Dev Dependency (Khuyến nghị cho CI/CD) {#option-1-as-a-dev-dependency-recommended-for-cicd}

Việc thêm driver trực tiếp vào `devDependencies` đảm bảo rằng tất cả thành viên trong nhóm và các pipeline CI/CD đều được cài đặt driver tự động mà không cần thêm bước thiết lập nào:

```bash
npm install --save-dev appium-flutter-driver
```

> Bạn cũng có thể cài đặt tất cả các gói cần thiết cùng lúc bằng một lệnh duy nhất:
> ```bash
> npm install --save-dev @wdio/appium-service appium appium-flutter-finder appium-flutter-driver
> ```

#### Cách 2: Thông qua Appium CLI (Thiết lập cục bộ) {#option-2-via-appium-cli-local-setup}

Ngoài ra, bạn có thể cài đặt driver cục bộ vào môi trường Appium của mình bằng Appium CLI:

```bash
npx appium driver install flutter
```

### Tổng quan về các gói {#package-overview}

Các gói này cung cấp:
- **`@wdio/appium-service` & `appium`**: Khởi động và quản lý máy chủ Appium trong quá trình chạy kiểm thử.
- **`appium-flutter-driver`**: Driver Appium chịu trách nhiệm giao tiếp với test extension của Flutter.
- **`appium-flutter-finder`**: Thư viện hỗ trợ cung cấp các chiến lược định vị (locator strategy) dành riêng cho Flutter (`byValueKey`, `byText`, `byTooltip`).