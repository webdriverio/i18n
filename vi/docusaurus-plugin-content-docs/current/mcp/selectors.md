---
id: selectors
title: Bộ chọn
description: "Chọn bộ chọn (selector) để định vị phần tử trên trang web và ứng dụng di động khi tự động hóa với máy chủ WebdriverIO MCP."
---

Máy chủ WebdriverIO MCP hỗ trợ nhiều chiến lược bộ chọn (selector) để định vị phần tử trên trang web và ứng dụng di động.

:::info

Để xem tài liệu đầy đủ về bộ chọn, bao gồm tất cả các chiến lược bộ chọn của WebdriverIO, hãy xem hướng dẫn [Selectors](/docs/selectors) chính. Trang này tập trung vào các bộ chọn thường được sử dụng với máy chủ MCP.

:::

## Bộ chọn Web {#web-selectors}

Đối với tự động hóa trình duyệt, máy chủ MCP hỗ trợ tất cả các bộ chọn tiêu chuẩn của WebdriverIO. Các bộ chọn được sử dụng phổ biến nhất bao gồm:

| Bộ chọn  | Ví dụ                          | Mô tả                              |
| -------- | ------------------------------ | ---------------------------------- |
| CSS      | `#login-button`, `.submit-btn` | Bộ chọn CSS tiêu chuẩn             |
| XPath    | `//button[@id='submit']`       | Biểu thức XPath                    |
| Text     | `button=Submit`, `a*=Click`    | Bộ chọn văn bản của WebdriverIO    |
| ARIA     | `aria/Submit Button`           | Bộ chọn theo tên trợ năng          |
| Test ID  | `[data-testid="submit"]`       | Được khuyến nghị cho kiểm thử      |

Để xem ví dụ chi tiết và các phương pháp hay nhất, hãy xem tài liệu [Selectors](/docs/selectors).

## Bộ chọn di động {#mobile-selectors}

Bộ chọn di động hoạt động trên cả nền tảng iOS và Android thông qua Appium.

### Accessibility ID (Khuyến nghị) {#accessibility-id-recommended}

Accessibility ID là **bộ chọn đa nền tảng đáng tin cậy nhất**. Chúng hoạt động trên cả iOS và Android và ổn định qua các bản cập nhật ứng dụng.

```text
# Syntax
~accessibilityId

# Examples
~loginButton
~submitForm
~usernameField
```

:::tip Phương pháp hay nhất
Luôn ưu tiên accessibility ID khi có sẵn. Chúng mang lại:
- Khả năng tương thích đa nền tảng (iOS + Android)
- Tính ổn định khi giao diện thay đổi
- Khả năng bảo trì kiểm thử tốt hơn
- Cải thiện khả năng truy cập (accessibility) cho ứng dụng của bạn
:::

### Bộ chọn Android {#android-selectors}

#### UiAutomator {#uiautomator}

Bộ chọn UiAutomator mạnh mẽ và nhanh trên Android.

```text
# Theo văn bản
android=new UiSelector().text("Login")

# Theo một phần văn bản
android=new UiSelector().textContains("Log")

# Theo Resource ID
android=new UiSelector().resourceId("com.example:id/login_button")

# Theo tên lớp
android=new UiSelector().className("android.widget.Button")

# Theo mô tả (Accessibility)
android=new UiSelector().description("Login button")

# Kết hợp điều kiện
android=new UiSelector().className("android.widget.Button").text("Login")

# Vùng chứa có thể cuộn
android=new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().text("Item"))
```

#### Resource ID {#resource-id}

Resource ID cung cấp cách nhận dạng phần tử ổn định trên Android.

```text
# Resource ID đầy đủ
id=com.example.app:id/login_button

# ID một phần (tự suy ra package của ứng dụng)
id=login_button
```

#### XPath (Android) {#xpath-android}

XPath hoạt động trên Android nhưng chậm hơn UiAutomator.

```text
# Theo lớp và văn bản
//android.widget.Button[@text='Login']

# Theo Resource ID
//android.widget.EditText[@resource-id='com.example:id/username']

# Theo Content Description
//android.widget.ImageButton[@content-desc='Menu']

# Phân cấp
//android.widget.LinearLayout/android.widget.Button[1]
```

### Bộ chọn iOS {#ios-selectors}

#### Predicate String {#predicate-string}

iOS Predicate String nhanh và mạnh mẽ cho tự động hóa iOS.

```text
# Theo Label
-ios predicate string:label == "Login"

# Theo một phần Label
-ios predicate string:label CONTAINS "Log"

# Theo Name
-ios predicate string:name == "loginButton"

# Theo Type
-ios predicate string:type == "XCUIElementTypeButton"

# Theo Value
-ios predicate string:value == "ON"

# Kết hợp điều kiện
-ios predicate string:type == "XCUIElementTypeButton" AND label == "Login"

# Khả năng hiển thị
-ios predicate string:label == "Login" AND visible == 1

# Không phân biệt hoa thường
-ios predicate string:label ==[c] "login"
```

**Toán tử Predicate:**

| Toán tử      | Mô tả                     |
| ------------ | ------------------------- |
| `==`         | Bằng                      |
| `!=`         | Không bằng                |
| `CONTAINS`   | Chứa chuỗi con            |
| `BEGINSWITH` | Bắt đầu bằng              |
| `ENDSWITH`   | Kết thúc bằng             |
| `LIKE`       | Khớp ký tự đại diện       |
| `MATCHES`    | Khớp biểu thức chính quy  |
| `AND`        | AND logic                 |
| `OR`         | OR logic                  |

#### Class Chain {#class-chain}

iOS Class Chain cung cấp khả năng định vị phần tử theo phân cấp với hiệu năng tốt.

```text
# Phần tử con trực tiếp
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# Bất kỳ phần tử con cháu nào
-ios class chain:**/XCUIElementTypeButton

# Theo chỉ số
-ios class chain:**/XCUIElementTypeCell[3]

# Kết hợp với Predicate
-ios class chain:**/XCUIElementTypeButton[`name == "submit" AND visible == 1`]

# Phân cấp
-ios class chain:**/XCUIElementTypeTable/XCUIElementTypeCell[`label == "Settings"`]

# Phần tử cuối cùng
-ios class chain:**/XCUIElementTypeButton[-1]
```

#### XPath (iOS) {#xpath-ios}

XPath hoạt động trên iOS nhưng chậm hơn predicate string.

```text
# Theo Type và Label
//XCUIElementTypeButton[@label='Login']

# Theo Name
//XCUIElementTypeTextField[@name='username']

# Theo Value
//XCUIElementTypeSwitch[@value='1']

# Phân cấp
//XCUIElementTypeTable/XCUIElementTypeCell[1]
```

## Chiến lược bộ chọn đa nền tảng {#cross-platform-selector-strategy}

Khi viết kiểm thử cần hoạt động trên cả iOS và Android, hãy sử dụng thứ tự ưu tiên sau:

### 1. Accessibility ID (Tốt nhất) {#1-accessibility-id-best}

```text
# Hoạt động trên cả hai nền tảng
~loginButton
```

### 2. Bộ chọn riêng cho từng nền tảng với logic điều kiện {#2-platform-specific-with-conditional-logic}

Khi không có accessibility ID, hãy sử dụng bộ chọn riêng cho từng nền tảng:

**Android:**
```text
android=new UiSelector().text("Login")
```

**iOS:**
```text
-ios predicate string:label == "Login"
```

### 3. XPath (Phương án cuối cùng) {#3-xpath-last-resort}

XPath hoạt động trên cả hai nền tảng nhưng với các loại phần tử khác nhau:

**Android:**
```text
//android.widget.Button[@text='Login']
```

**iOS:**
```text
//XCUIElementTypeButton[@label='Login']
```

## Tham khảo các loại phần tử {#element-types-reference}

### Các loại phần tử Android {#android-element-types}

| Loại                          | Mô tả              |
| ----------------------------- | ------------------ |
| `android.widget.Button`       | Nút                |
| `android.widget.EditText`     | Ô nhập văn bản     |
| `android.widget.TextView`     | Nhãn văn bản       |
| `android.widget.ImageView`    | Hình ảnh           |
| `android.widget.ImageButton`  | Nút hình ảnh       |
| `android.widget.CheckBox`     | Hộp kiểm           |
| `android.widget.RadioButton`  | Nút radio          |
| `android.widget.Switch`       | Công tắc bật/tắt   |
| `android.widget.Spinner`      | Danh sách thả xuống |
| `android.widget.ListView`     | Chế độ xem danh sách |
| `android.widget.RecyclerView` | Recycler view      |
| `android.widget.ScrollView`   | Vùng chứa cuộn     |

### Các loại phần tử iOS {#ios-element-types}

| Loại                             | Mô tả               |
| -------------------------------- | ------------------- |
| `XCUIElementTypeButton`          | Nút                 |
| `XCUIElementTypeTextField`       | Ô nhập văn bản      |
| `XCUIElementTypeSecureTextField` | Ô nhập mật khẩu     |
| `XCUIElementTypeStaticText`      | Nhãn văn bản        |
| `XCUIElementTypeImage`           | Hình ảnh            |
| `XCUIElementTypeSwitch`          | Công tắc bật/tắt    |
| `XCUIElementTypeSlider`          | Thanh trượt         |
| `XCUIElementTypePicker`          | Bánh xe chọn        |
| `XCUIElementTypeTable`           | Chế độ xem bảng     |
| `XCUIElementTypeCell`            | Ô của bảng          |
| `XCUIElementTypeCollectionView`  | Collection view     |
| `XCUIElementTypeScrollView`      | Chế độ xem cuộn     |

## Các phương pháp hay nhất {#best-practices}

### Nên {#do}

- **Sử dụng accessibility ID** để có bộ chọn ổn định, đa nền tảng
- **Thêm thuộc tính data-testid** vào phần tử web để phục vụ kiểm thử
- **Sử dụng resource ID** trên Android khi không có accessibility ID
- **Ưu tiên predicate string** thay vì XPath trên iOS
- **Giữ bộ chọn đơn giản** và cụ thể

### Không nên {#dont}

- **Tránh biểu thức XPath dài** - chúng chậm và dễ hỏng
- **Không dựa vào chỉ số** cho danh sách động
- **Tránh bộ chọn dựa trên văn bản** cho ứng dụng được bản địa hóa
- **Không sử dụng XPath tuyệt đối** (bắt đầu từ gốc)

### Ví dụ về bộ chọn tốt và xấu {#examples-of-good-vs-bad-selectors}

```text
# Tốt - Accessibility ID ổn định
~loginButton

# Xấu - XPath dễ hỏng với chỉ số
//div[3]/form/button[2]

# Tốt - CSS cụ thể với test ID
[data-testid="submit-button"]

# Xấu - Lớp có thể thay đổi
.btn-primary-lg-v2

# Tốt - UiAutomator với resource ID
android=new UiSelector().resourceId("com.app:id/submit")

# Xấu - Văn bản có thể bị bản địa hóa
android=new UiSelector().text("Submit")
```

## Gỡ lỗi bộ chọn {#debugging-selectors}

### Web (Chrome DevTools) {#web-chrome-devtools}

1. Mở Chrome DevTools (F12)
2. Sử dụng bảng Elements để kiểm tra phần tử
3. Nhấp chuột phải vào phần tử → Copy → Copy selector
4. Kiểm tra bộ chọn trong Console: `document.querySelector('your-selector')`

### Di động (Appium Inspector) {#mobile-appium-inspector}

1. Khởi động Appium Inspector
2. Kết nối với phiên đang chạy của bạn
3. Nhấp vào các phần tử để xem tất cả các thuộc tính có sẵn
4. Sử dụng tính năng "Search for element" để kiểm tra bộ chọn

### Sử dụng `get_elements` {#using-get_elements}

Trên các phiên iOS, Android và Electron, công cụ `get_elements` trả về nhiều chiến lược bộ chọn cho mỗi phần tử:

```text
Ask: "Get all visible elements on the screen"
```

Lệnh này trả về các phần tử kèm bộ chọn được tạo sẵn mà bạn có thể sử dụng trực tiếp.

#### Tùy chọn nâng cao {#advanced-options}

Để kiểm soát tốt hơn việc tìm kiếm phần tử:

```text
# Lấy các phần tử kèm tọa độ để gỡ lỗi bố cục
Get visible elements with includeBounds enabled

# Lấy 20 phần tử tiếp theo (phân trang)
Get visible elements with limit 20 and offset 20

# Bao gồm các vùng chứa bố cục để gỡ lỗi
Get visible elements with includeContainers enabled
```

Phản hồi được phân trang: một đối tượng với các trường `total`, `showing`, `hasMore` và `elements`, được mã hóa dưới dạng TOON thay vì JSON.

### Sử dụng `snapshot` (Trình duyệt) {#using-snapshot-browser}

Trong trình duyệt, `get_elements` không được liệt kê, vì vậy hãy sử dụng `snapshot`. Công cụ này trả về trang dưới dạng cây trợ năng (accessibility tree) kèm các ref, chẳng hạn như `button "Save" [ref=e3]`. Truyền một ref cho `click_element`, `set_value` hoặc `select_option`, hoặc nhiều ref cho `perform_actions`.

```text
# Các phần tử tương tác (mặc định)
Take a snapshot

# Chỉ những phần của trang có chứa "Save"
Take a snapshot with find "Save"

# Bao gồm cả văn bản lẫn các phần tử tương tác
Take a snapshot with full enabled
```

### Sử dụng `get_accessibility_tree` (Phiên Electron) {#using-get_accessibility_tree-electron-sessions}

`get_accessibility_tree` chỉ được liệt kê cho các phiên Electron. Công cụ này lọc theo vai trò ARIA và hỗ trợ phân trang:

```text
# Lấy tất cả các nút trợ năng có tên
Get accessibility tree

# Chỉ lọc các vai trò button và link
Get accessibility tree filtered to button and link roles

# Lấy trang kết quả tiếp theo
Get accessibility tree with limit 50 and offset 50
```