---
id: writing-tests
title: Viết Test
description: "Viết test WebdriverIO cho ứng dụng Flutter bằng cách chuyển sang context Flutter và tương tác với các widget thông qua extension flutter_driver."
---

Phần này trình bày cấu trúc thực tế để tạo các kịch bản test tự động, cách tương tác trực tiếp với cây thành phần nội bộ của Flutter bằng WebdriverIO.

### Tại sao cần chuyển đổi Context? {#why-is-context-switching-necessary}

Khi khởi tạo một phiên tự động hóa với Appium, driver bắt đầu thực thi bằng cách ánh xạ context gốc (native) của hệ điều hành, được gọi là `NATIVE_APP`. Context này chỉ có thể nhìn thấy lớp vỏ native bao bọc ứng dụng (chẳng hạn như thanh trạng thái hệ thống hoặc các hộp thoại native của Android/iOS).

Vì Flutter hiển thị giao diện người dùng bên trong một Canvas tách biệt, các phần tử bên trong sẽ không hiển thị trong context `NATIVE_APP`. Để gửi lệnh trực tiếp đến extension test của Flutter (`flutter_driver`), chúng ta phải chuyển trọng tâm tự động hóa sang context `FLUTTER` một cách tường minh. Nếu không chuyển đổi, mọi nỗ lực định vị một Widget đều sẽ dẫn đến lỗi không tìm thấy phần tử.

:::tip Thực hành tốt nhất: Luôn chuyển Context trong `beforeEach`
Một thực hành tốt được khuyến nghị là đưa `await driver.switchContext('FLUTTER')` vào hook `beforeEach` trong mọi file test. Điều này đảm bảo mọi test đều bắt đầu thực thi trong context `FLUTTER`, tránh tình trạng test chập chờn (flakiness) hoặc rò rỉ trạng thái nếu một test trước đó đã chuyển sang `NATIVE_APP` (ví dụ: để xử lý hộp thoại cấp quyền của hệ điều hành) hoặc nếu một phiên đặt lại context đang hoạt động.
:::

### Tại sao cần `appium-flutter-finder`? {#why-is-appium-flutter-finder-necessary}

Các selector truyền thống của WebdriverIO, như `$('~selector')` hoặc `$('#id')`, được thiết kế để định vị phần tử bằng các chiến lược dành cho giao diện Web hoặc giao diện native trên thiết bị di động (chẳng hạn như resource ID hoặc XPath).

Flutter quản lý các phần tử nội bộ của riêng mình và sử dụng các phương thức tìm kiếm riêng (như `byValueKey`, `byText`, `byType`). Thư viện `appium-flutter-finder` là cần thiết vì nó đóng vai trò như một bộ phiên dịch: nó chuyển các chiến lược định vị đặc thù của Flutter thành một định dạng được tuần tự hóa (Base64/JSON) mà `appium-flutter-driver` có thể diễn giải và thực thi bên trong Dart Virtual Machine (VM).

### Ví dụ Test thực tế {#practical-test-examples}

Chúng tôi ghi lại các kịch bản phổ biến sử dụng `appium-flutter-finder` để định vị widget, kết hợp với các lệnh extension trực tiếp được thực thi thông qua `driver.execute('flutter:<command>')`.

:::info Các lệnh Extension & Finder của Flutter Driver
`appium-flutter-driver` cung cấp các lệnh chuyên biệt để tương tác với ứng dụng Flutter, bao gồm:
- `flutter:waitFor`: Chờ cho đến khi một widget hiển thị.
- `flutter:waitForAbsent`: Chờ cho đến khi một widget biến mất.
- `flutter:scroll` / `flutter:scrollIntoView` / `flutter:scrollUntilVisible`: Xử lý việc cuộn bên trong các view có thể cuộn.
- `flutter:setTextEntryEmulation`: Cấu hình hành vi nhập văn bản.

Để xem danh sách đầy đủ các lệnh có sẵn, tham số và kiểu trả về, hãy xem [Tài liệu Lệnh của Appium Flutter Driver](https://github.com/appium/appium-flutter-driver#commands), [mã nguồn Finder cho Node.js](https://github.com/appium/appium-flutter-driver/tree/main/finder/nodejs), và [appium-flutter-finder trên npm](https://www.npmjs.com/package/appium-flutter-finder).
:::

### Ví dụ A — Tương tác đơn giản (Luồng Counter) {#example-a--simple-interaction-counter-flow}

```typescript
// counter.spec.ts
import find from 'appium-flutter-finder';

describe('Flutter Counter Flow', () => {

    beforeEach(async () => {
        await driver.switchContext('FLUTTER');
    });

    it('The counter should be successfully incremented by clicking the button.', async () => {
        const incrementButton = find.byTooltip('Increment');
        const counterText = find.byValueKey('counter_text');

        const initialValue = await driver.getElementText(counterText);
        expect(initialValue).toBe('0');

        await driver.elementClick(incrementButton);

        const finalValue = await driver.getElementText(counterText);
        expect(finalValue).toBe('1');
    });
});
```

### Ví dụ B — Điều hướng ổn định (Tránh Timeout) {#example-b--stable-navigation-avoiding-timeouts}

```typescript
// redirects.spec.ts
import find from 'appium-flutter-finder';

describe('Flutter Redirects Flow', () => {

    beforeEach(async () => {
        await driver.switchContext('FLUTTER');
    });

    it('The user should be able to navigate between the Redirect Example views and back to the first view.', async () => {
        const buttonGoToRedirectExampleTwoView = find.byValueKey('redirect_example_two_button');
        await driver.elementClick(buttonGoToRedirectExampleTwoView);

        const redirectExampleTwoBody = find.byValueKey('redirect_example_two_body');
        await driver.execute('flutter:waitFor', redirectExampleTwoBody);
        const textRedirectExampleTwoBody = await driver.getElementText(redirectExampleTwoBody);
        expect(textRedirectExampleTwoBody).toBe('This is the Redirect Example Two View');

        const buttonGoBackToRedirectExampleView = find.byValueKey('redirect_example_two_back_button');
        await driver.elementClick(buttonGoBackToRedirectExampleView);

        const redirectExampleBody = find.byValueKey('redirect_example_body');
        await driver.execute('flutter:waitFor', redirectExampleBody);
        const textRedirectExampleBody = await driver.getElementText(redirectExampleBody);
        expect(textRedirectExampleBody).toBe('This is the Redirect Example View');
    });
});
```

### Ví dụ C — Chuyển đổi Context (Hộp thoại & Quyền của hệ điều hành Native) {#example-c--switching-contexts-native-os-dialogs--permissions}

```typescript
// native_dialog_context.spec.ts
import find from 'appium-flutter-finder';

describe('Flutter & Native Context Switching Flow', () => {
    beforeEach(async () => {
        await driver.switchContext('FLUTTER');
    });

    it('The user should trigger a native dialog, interact with OS controls, and return to Flutter context.', async () => {
        // 1. Trong context FLUTTER: nhấn vào widget kích hoạt hộp thoại cấp quyền hoặc cảnh báo ở cấp hệ điều hành
        const buttonRequestPermission = find.byValueKey('request_permission_button');
        await driver.elementClick(buttonRequestPermission);

        // 2. Chuyển sang context NATIVE_APP để tương tác với hộp thoại của hệ điều hành
        await driver.switchContext('NATIVE_APP');

        // Định vị và nhấn nút native bằng các selector WebdriverIO tiêu chuẩn
        const nativeAllowButton = await $('//*[@text="Allow" or @text="While using the app" or @label="Allow"]');
        await nativeAllowButton.waitForDisplayed();
        await nativeAllowButton.click();

        // 3. Chuyển lại context FLUTTER để tiếp tục kiểm tra các widget Flutter
        await driver.switchContext('FLUTTER');

        const permissionStatusText = find.byValueKey('permission_status_text');
        await driver.execute('flutter:waitFor', permissionStatusText);
        const status = await driver.getElementText(permissionStatusText);
        expect(status).toBe('Permission Granted');
    });
});
```

## Quy trình Build và Thực thi {#build-and-execution-flow}

Để đảm bảo các thay đổi gần đây trong mã Dart và Key của bạn được các test nhìn thấy, hãy luôn thực hiện các bước sau:

```bash
flutter build apk -t lib/main_e2e.dart --debug
npx wdio run wdio.conf.ts
```

Bạn có thể xem các ví dụ mã nguồn trong repository: https://github.com/webdriverio/appium-boilerplate