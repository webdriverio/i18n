---
id: mobile
title: Lệnh di động
description: Giới thiệu các lệnh di động tùy chỉnh và nâng cao trong WebdriverIO giúp đơn giản hóa việc kiểm thử ứng dụng di động gốc, web di động và ứng dụng lai trên Android và iOS.
---

# Giới thiệu về các lệnh di động tùy chỉnh và nâng cao trong WebdriverIO

Kiểm thử ứng dụng di động và ứng dụng web di động đi kèm với những thách thức riêng, đặc biệt là khi xử lý sự khác biệt theo từng nền tảng giữa Android và iOS. Mặc dù Appium cung cấp sự linh hoạt để xử lý những khác biệt này, nó thường đòi hỏi bạn phải tìm hiểu sâu vào các tài liệu phức tạp, phụ thuộc vào nền tảng ([Android](https://appium.github.io/appium-uiautomator2-driver/latest/reference/execute-methods/#gestures), [iOS](https://appium.github.io/appium-xcuitest-driver/latest/reference/execute-methods/)) và các lệnh. Điều này có thể khiến việc viết kịch bản kiểm thử tốn nhiều thời gian hơn, dễ xảy ra lỗi và khó bảo trì.

Để đơn giản hóa quy trình, WebdriverIO giới thiệu **các lệnh di động tùy chỉnh và nâng cao** được thiết kế riêng cho việc kiểm thử web di động và ứng dụng gốc. Các lệnh này trừu tượng hóa những phức tạp của các API Appium bên dưới, cho phép bạn viết các kịch bản kiểm thử ngắn gọn, trực quan và không phụ thuộc vào nền tảng. Bằng cách tập trung vào tính dễ sử dụng, chúng tôi hướng đến việc giảm bớt gánh nặng khi phát triển các kịch bản Appium và giúp bạn tự động hóa ứng dụng di động một cách dễ dàng.

<LiteYouTubeEmbed
    id="tN0LmKgWjPw"
    title="WebdriverIO Tutorials - Enhanced Mobile Commands"
/>

## Tại sao cần các lệnh di động tùy chỉnh? {#why-custom-mobile-commands}

### 1. **Đơn giản hóa các API phức tạp** {#1-simplifying-complex-apis}
Một số lệnh Appium, như cử chỉ hoặc tương tác với phần tử, có cú pháp dài dòng và phức tạp. Ví dụ, thực hiện thao tác nhấn giữ (long press) với API Appium gốc đòi hỏi phải xây dựng chuỗi `action` một cách thủ công:

```ts
const element = $('~Contacts')

await browser
    .action( 'pointer', { parameters: { pointerType: 'touch' } })
    .move({ origin: element })
    .down()
    .pause(1500)
    .up()
    .perform()
```

Với các lệnh tùy chỉnh của WebdriverIO, cùng một thao tác có thể được thực hiện chỉ với một dòng mã duy nhất, rõ ràng:

```ts
await $('~Contacts').longPress();
```

Điều này giúp giảm đáng kể mã lặp lại (boilerplate), làm cho kịch bản của bạn gọn gàng và dễ hiểu hơn.

### 2. **Trừu tượng hóa đa nền tảng** {#2-cross-platform-abstraction}
Ứng dụng di động thường yêu cầu xử lý riêng cho từng nền tảng. Ví dụ, việc cuộn trong ứng dụng gốc khác biệt đáng kể giữa [Android](https://appium.github.io/appium-uiautomator2-driver/latest/reference/execute-methods/#mobile-scrollgesture) và [iOS](https://appium.github.io/appium-xcuitest-driver/latest/reference/execute-methods/#mobile-scroll). WebdriverIO thu hẹp khoảng cách này bằng cách cung cấp các lệnh thống nhất như `scrollIntoView()` hoạt động liền mạch trên các nền tảng, bất kể cách triển khai bên dưới.

```ts
await $('~element').scrollIntoView();
```

Sự trừu tượng hóa này đảm bảo các bài kiểm thử của bạn có tính di động và không cần phân nhánh liên tục hay logic điều kiện để xử lý sự khác biệt giữa các hệ điều hành.

### 3. **Tăng năng suất** {#3-increased-productivity}
Bằng cách giảm nhu cầu hiểu và triển khai các lệnh Appium cấp thấp, các lệnh di động của WebdriverIO cho phép bạn tập trung vào việc kiểm thử chức năng của ứng dụng thay vì vật lộn với các chi tiết riêng của từng nền tảng. Điều này đặc biệt có lợi cho các nhóm có ít kinh nghiệm về tự động hóa di động hoặc những nhóm muốn đẩy nhanh chu kỳ phát triển.

### 4. **Tính nhất quán và khả năng bảo trì** {#4-consistency-and-maintainability}
Các lệnh tùy chỉnh mang lại sự đồng nhất cho các kịch bản kiểm thử của bạn. Thay vì có nhiều cách triển khai khác nhau cho các thao tác tương tự, nhóm của bạn có thể dựa vào các lệnh được chuẩn hóa và có thể tái sử dụng. Điều này không chỉ giúp mã nguồn dễ bảo trì hơn mà còn giảm rào cản khi tiếp nhận thành viên mới vào nhóm.

## Tại sao cần nâng cao một số lệnh di động? {#why-enhance-certain-mobile-commands}

### 1. Tăng tính linh hoạt {#1-adding-flexibility}
Một số lệnh di động được nâng cao để cung cấp thêm các tùy chọn và tham số không có sẵn trong các API Appium mặc định. Ví dụ, WebdriverIO bổ sung logic thử lại, thời gian chờ (timeout) và khả năng lọc webview theo các tiêu chí cụ thể, cho phép kiểm soát tốt hơn các tình huống phức tạp.

```ts
// Example: Customizing retry intervals and timeouts for webview detection
await driver.getContexts({
  returnDetailedContexts: true,
  androidWebviewConnectionRetryTime: 1000, // Retry every 1 second
  androidWebviewConnectTimeout: 10000,    // Timeout after 10 seconds
});
```

Các tùy chọn này giúp kịch bản tự động hóa thích ứng với hành vi động của ứng dụng mà không cần thêm mã lặp lại.

### 2. Cải thiện tính dễ sử dụng {#2-improving-usability}
Các lệnh nâng cao trừu tượng hóa những phức tạp và các mẫu lặp lại trong API gốc. Chúng cho phép bạn thực hiện nhiều thao tác hơn với ít dòng mã hơn, giảm thời gian học cho người dùng mới và giúp kịch bản dễ đọc, dễ bảo trì hơn.

```ts
// Example: Enhanced command for switching context by title
await driver.switchContext({
  title: 'My Webview Title',
});
```

So với các phương thức Appium mặc định, các lệnh nâng cao loại bỏ nhu cầu thực hiện các bước bổ sung như truy xuất thủ công các context có sẵn và lọc qua chúng.

### 3. Chuẩn hóa hành vi {#3-standardizing-behavior}
WebdriverIO đảm bảo rằng các lệnh nâng cao hoạt động nhất quán trên các nền tảng như Android và iOS. Sự trừu tượng hóa đa nền tảng này giảm thiểu nhu cầu phân nhánh logic theo điều kiện dựa trên hệ điều hành, giúp kịch bản kiểm thử dễ bảo trì hơn.

```ts
// Example: Unified scroll command for both platforms
await $('~element').scrollIntoView();
```

Việc chuẩn hóa này giúp đơn giản hóa mã nguồn, đặc biệt đối với các nhóm tự động hóa kiểm thử trên nhiều nền tảng.

### 4. Tăng độ tin cậy {#4-increasing-reliability}
Bằng cách tích hợp cơ chế thử lại, các giá trị mặc định thông minh và thông báo lỗi chi tiết, các lệnh nâng cao giảm khả năng xảy ra các bài kiểm thử không ổn định (flaky). Những cải tiến này đảm bảo các bài kiểm thử của bạn có khả năng chống chịu trước các vấn đề như độ trễ khi khởi tạo webview hoặc các trạng thái tạm thời của ứng dụng.

```ts
// Example: Enhanced webview switching with robust matching logic
await driver.switchContext({
  url: /.*my-app\/dashboard/,
  androidWebviewConnectionRetryTime: 500,
  androidWebviewConnectTimeout: 7000,
});
```

Điều này giúp việc thực thi kiểm thử dễ dự đoán hơn và ít bị lỗi do các yếu tố môi trường.

### 5. Nâng cao khả năng gỡ lỗi {#5-enhancing-debugging-capabilities}
Các lệnh nâng cao thường trả về siêu dữ liệu phong phú hơn, giúp gỡ lỗi các tình huống phức tạp dễ dàng hơn, đặc biệt là trong ứng dụng lai. Ví dụ, các lệnh như getContext và getContexts có thể trả về thông tin chi tiết về webview, bao gồm tiêu đề, url và trạng thái hiển thị.

```ts
// Example: Retrieving detailed metadata for debugging
const contexts = await driver.getContexts({ returnDetailedContexts: true });
console.log(contexts);
```

Siêu dữ liệu này giúp xác định và giải quyết vấn đề nhanh hơn, cải thiện trải nghiệm gỡ lỗi tổng thể.


Bằng cách nâng cao các lệnh di động, WebdriverIO không chỉ giúp tự động hóa dễ dàng hơn mà còn phù hợp với sứ mệnh cung cấp cho nhà phát triển những công cụ mạnh mẽ, đáng tin cậy và trực quan.

## Ứng dụng lai (Hybrid Apps) {#hybrid-apps}

Ứng dụng lai kết hợp nội dung web với chức năng gốc và đòi hỏi cách xử lý chuyên biệt trong quá trình tự động hóa. Các ứng dụng này sử dụng webview để hiển thị nội dung web bên trong một ứng dụng gốc. WebdriverIO cung cấp các phương thức nâng cao để làm việc hiệu quả với ứng dụng lai.

### Tìm hiểu về Webview {#understanding-webviews}
Webview là một thành phần giống trình duyệt được nhúng trong ứng dụng gốc:

- **Android:** Webview dựa trên Chrome/System Webview và có thể chứa nhiều trang (tương tự như các tab trình duyệt). Các webview này cần ChromeDriver để tự động hóa tương tác. Appium có thể tự động xác định phiên bản ChromeDriver cần thiết dựa trên phiên bản System WebView hoặc Chrome được cài đặt trên thiết bị và tự động tải xuống nếu chưa có sẵn. Cách tiếp cận này đảm bảo khả năng tương thích liền mạch và giảm thiểu việc thiết lập thủ công. Tham khảo [tài liệu Appium UIAutomator2](https://appium.github.io/appium-uiautomator2-driver/latest/guides/hybrid/#automatic-discovery) để tìm hiểu cách Appium tự động tải xuống phiên bản ChromeDriver phù hợp.
- **iOS:** Webview được vận hành bởi Safari (WebKit) và được xác định bằng các ID chung như `WEBVIEW_{id}`.

### Thách thức với ứng dụng lai {#challenges-with-hybrid-apps}
1. Xác định đúng webview trong số nhiều lựa chọn.
2. Truy xuất siêu dữ liệu bổ sung như tiêu đề, URL hoặc tên package để có ngữ cảnh tốt hơn.
3. Xử lý sự khác biệt theo nền tảng giữa Android và iOS.
4. Chuyển sang đúng context trong ứng dụng lai một cách đáng tin cậy.

### Các lệnh chính cho ứng dụng lai {#key-commands-for-hybrid-apps}

#### 1. `getContext` {#1-getcontext}
Truy xuất context hiện tại của phiên. Theo mặc định, lệnh này hoạt động giống như phương thức getContext của Appium nhưng có thể cung cấp thông tin context chi tiết khi bật `returnDetailedContext`. Để biết thêm thông tin, xem [`getContext`](/docs/api/mobile/getContext)

#### 2. `getContexts` {#2-getcontexts}
Trả về danh sách chi tiết các context có sẵn, cải tiến so với phương thức contexts của Appium. Điều này giúp dễ dàng xác định đúng webview để tương tác mà không cần gọi thêm các lệnh để xác định tiêu đề, url hoặc `bundleId|packageName` đang hoạt động. Để biết thêm thông tin, xem [`getContexts`](/docs/api/mobile/getContexts)

#### 3. `switchContext` {#3-switchcontext}
Chuyển sang một webview cụ thể dựa trên tên, tiêu đề hoặc url. Cung cấp thêm tính linh hoạt, chẳng hạn như sử dụng biểu thức chính quy để so khớp. Để biết thêm thông tin, xem [`switchContext`](/docs/api/mobile/switchContext)

### Các tính năng chính cho ứng dụng lai {#key-features-for-hybrid-apps}
1. Siêu dữ liệu chi tiết: Truy xuất thông tin toàn diện để gỡ lỗi và chuyển đổi context một cách đáng tin cậy.
2. Tính nhất quán đa nền tảng: Hành vi thống nhất cho Android và iOS, xử lý liền mạch các đặc thù riêng của từng nền tảng.
3. Logic thử lại tùy chỉnh (Android): Điều chỉnh khoảng thời gian thử lại và thời gian chờ để phát hiện webview.


:::info Ghi chú và hạn chế
- Android cung cấp thêm siêu dữ liệu, chẳng hạn như `packageName` và `webviewPageId`, trong khi iOS tập trung vào `bundleId`.
- Logic thử lại có thể tùy chỉnh trên Android nhưng không áp dụng cho iOS.
- Có một số trường hợp iOS không thể tìm thấy Webview. Appium cung cấp các capability bổ sung khác nhau cho `appium-xcuitest-driver` để tìm Webview. Nếu bạn cho rằng Webview không được tìm thấy, bạn có thể thử thiết lập một trong các capability sau:
    - `appium:includeSafariInWebviews`: Thêm các context web của Safari vào danh sách các context có sẵn trong quá trình kiểm thử ứng dụng native/webview. Điều này hữu ích nếu bài kiểm thử mở Safari và cần tương tác với nó. Mặc định là `false`.
    - `appium:webviewConnectRetries`: Số lần thử lại tối đa trước khi từ bỏ việc phát hiện các trang web view. Độ trễ giữa mỗi lần thử lại là 500ms, mặc định là `10` lần thử lại.
    - `appium:webviewConnectTimeout`: Khoảng thời gian tối đa tính bằng mili giây để chờ phát hiện một trang web view. Mặc định là `5000` ms.

Để xem các ví dụ nâng cao và chi tiết, hãy xem tài liệu WebdriverIO Mobile API.
:::


---

Bộ lệnh ngày càng phát triển của chúng tôi thể hiện cam kết giúp việc tự động hóa di động trở nên dễ tiếp cận và tinh gọn. Cho dù bạn đang thực hiện các cử chỉ phức tạp hay làm việc với các phần tử của ứng dụng gốc, các lệnh này đều phù hợp với triết lý của WebdriverIO về việc tạo ra trải nghiệm tự động hóa liền mạch. Và chúng tôi sẽ không dừng lại ở đây—nếu có tính năng nào bạn muốn thấy, chúng tôi luôn hoan nghênh phản hồi của bạn. Hãy thoải mái gửi yêu cầu của bạn qua [liên kết này](https://github.com/webdriverio/webdriverio/issues/new/choose).