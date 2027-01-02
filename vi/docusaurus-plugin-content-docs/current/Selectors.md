---
id: selectors
title: Bộ chọn
description: "Tìm phần tử bằng CSS, văn bản, XPath, tên trợ năng, vai trò ARIA và các chiến lược bộ chọn khác, đồng thời tìm hiểu chiến lược nào bền vững nhất."
---

[Giao thức WebDriver](https://w3c.github.io/webdriver/) cung cấp một số chiến lược bộ chọn để truy vấn một phần tử. WebdriverIO đơn giản hóa chúng để việc chọn phần tử luôn đơn giản. Xin lưu ý rằng mặc dù lệnh để truy vấn phần tử được gọi là `$` và `$$`, chúng không liên quan gì đến jQuery hay [Sizzle Selector Engine](https://github.com/jquery/sizzle).

Mặc dù có rất nhiều bộ chọn khác nhau, chỉ một vài trong số chúng cung cấp cách bền vững để tìm đúng phần tử. Ví dụ, với nút sau:

```html
<button
  id="main"
  class="btn btn-large"
  name="submission"
  role="button"
  data-testid="submit"
>
  Submit
</button>
```

Chúng tôi __khuyến nghị__ và __không khuyến nghị__ các bộ chọn sau:

| Bộ chọn | Khuyến nghị | Ghi chú |
| -------- | ----------- | ----- |
| `$('button')` | 🚨 Không bao giờ | Tệ nhất - quá chung chung, không có ngữ cảnh. |
| `$('.btn.btn-large')` | 🚨 Không bao giờ | Tệ. Gắn liền với việc tạo kiểu. Rất dễ thay đổi. |
| `$('#main')` | ⚠️ Hạn chế | Tốt hơn. Nhưng vẫn gắn liền với việc tạo kiểu hoặc các trình lắng nghe sự kiện JS. |
| `$(() => document.queryElement('button'))` | ⚠️ Hạn chế | Truy vấn hiệu quả, nhưng phức tạp để viết. |
| `$('button[name="submission"]')` | ⚠️ Hạn chế | Gắn liền với thuộc tính `name` vốn có ngữ nghĩa HTML. |
| `$('button[data-testid="submit"]')` | ✅ Tốt | Yêu cầu thêm thuộc tính, không liên kết với a11y. |
| `$('aria/Submit')` | ✅ Tốt | Tốt. Giống với cách người dùng tương tác với trang. Khuyến nghị sử dụng các tệp dịch để các bài kiểm thử của bạn không bị hỏng khi bản dịch được cập nhật. Trên các phiên WebDriver BiDi, bộ chọn này sử dụng cây trợ năng của trình duyệt. Trên các phiên Classic, nó chuyển sang dùng XPath và có thể chậm hơn trên các trang lớn. |
| `$('button=Submit')` | ✅ Luôn luôn | Tốt nhất. Giống với cách người dùng tương tác với trang và nhanh. Khuyến nghị sử dụng các tệp dịch để các bài kiểm thử của bạn không bị hỏng khi bản dịch được cập nhật. |

## Chế độ nghiêm ngặt {#strict-mode}

Kể từ v10, lệnh [`$`](/docs/api/browser/$) là __nghiêm ngặt__: nó đại diện cho chính xác một phần tử. Nếu bộ chọn khớp với nhiều hơn một phần tử, lệnh sẽ ném ra `StrictSelectorError` thay vì âm thầm chọn kết quả khớp đầu tiên:

```js
// there are 12 buttons on the page
await $('button').click()
// StrictSelectorError: strict mode violation: `$("button")` resolved to 12 elements, expected 1.
```

Đây là hành vi giống với [Playwright locators](https://playwright.dev/docs/locators#strictness). Cypress thì khác: các truy vấn của nó có thể trả về nhiều phần tử, và chính các lệnh hành động như [`.click()`](https://docs.cypress.io/api/commands/click#Click-all-elements-with-id-starting-with-btn) mới mặc định từ chối một đối tượng gồm nhiều phần tử. Chế độ nghiêm ngặt làm lộ ra các bộ chọn quá rộng, vốn nếu không sẽ âm thầm tương tác với sai phần tử ngay khi trang phát triển thêm.

Quy tắc này áp dụng cho mọi bước của một [chuỗi](#chain-selectors) và cho mọi loại bộ chọn mà `$` chấp nhận — bộ chọn chuỗi (bao gồm cả những bộ chọn xuyên qua shadow DOM), [hàm JS](#js-function), [bộ chọn di động](#mobile-selectors) và các tham chiếu [chiến lược tùy chỉnh](#custom-selector-strategies).

### Những gì không bị ảnh hưởng {#what-is-not-affected}

- `$$` vẫn trả về không hoặc nhiều phần tử, dưới dạng một [`ElementArray`](/docs/api/browser/$$). Hãy await danh sách (hoặc `.length` của nó) trước khi đọc số lượng hoặc sử dụng `for...of`. `for await` hoạt động trực tiếp trên danh sách.
- Các lệnh trợ giúp chuyên dụng `custom$`, `shadow$` và `react$` không nghiêm ngặt — chúng vẫn trả về kết quả khớp đầu tiên, cũng như các lệnh `$$` tương ứng.
- Một bộ chọn không khớp với gì vẫn trả về một phần tử được phân giải lười (lazily-resolved), vì vậy [`waitForExist`](/docs/api/element/waitForExist) và hành vi [tự động chờ](/docs/autowait) không thay đổi.
- Việc truyền một tham chiếu phần tử, ví dụ `$(await browser.getActiveElement())`, luôn tham chiếu đến một nút duy nhất và không bao giờ bị kiểm tra.

:::info Chuyển sang v10

Để biết cách kiểm tra bộ kiểm thử của bạn về các vi phạm chế độ nghiêm ngặt, thu hẹp hoặc loại trừ các truy vấn riêng lẻ, và tắt chế độ nghiêm ngặt cho toàn dự án, hãy xem [hướng dẫn chuyển đổi v10](/docs/v10-migration).

:::

## Bộ chọn truy vấn CSS {#css-query-selector}

Nếu không được chỉ định khác, WebdriverIO sẽ truy vấn các phần tử bằng mẫu [bộ chọn CSS](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Selectors), ví dụ:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L7-L8
```

## Văn bản liên kết {#link-text}

Để lấy một phần tử liên kết (anchor) có chứa một văn bản cụ thể, hãy truy vấn văn bản bắt đầu bằng dấu bằng (`=`).

Ví dụ:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L3
```

Bạn có thể truy vấn phần tử này bằng cách gọi:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L16-L18
```

## Văn bản liên kết một phần {#partial-link-text}

Để tìm một phần tử liên kết có văn bản hiển thị khớp một phần với giá trị tìm kiếm của bạn,
hãy truy vấn bằng cách sử dụng `*=` ở đầu chuỗi truy vấn (ví dụ `*=driver`).

Bạn cũng có thể truy vấn phần tử từ ví dụ trên bằng cách gọi:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L24-L26
```

__Lưu ý:__ Bạn không thể kết hợp nhiều chiến lược bộ chọn trong một bộ chọn. Hãy sử dụng nhiều truy vấn phần tử được nối chuỗi để đạt được cùng mục tiêu, ví dụ:

```js
const elem = await $('header h1*=Welcome') // doesn't work!!!
// use instead
const elem = await $('header').$('*=driver')
```

## Phần tử với văn bản nhất định {#element-with-certain-text}

Kỹ thuật tương tự cũng có thể áp dụng cho các phần tử. Ngoài ra, cũng có thể so khớp không phân biệt chữ hoa chữ thường bằng cách sử dụng `.=` hoặc `.*=` trong truy vấn.

Ví dụ, đây là truy vấn cho một tiêu đề cấp 1 với văn bản "Welcome to my Page":

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L2
```

Bạn có thể truy vấn phần tử này bằng cách gọi:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/13eddfac6f18a2a4812cc09ed7aa5e468f392060/selectors/example.js#L35C1-L38
```

Hoặc sử dụng truy vấn văn bản một phần:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/13eddfac6f18a2a4812cc09ed7aa5e468f392060/selectors/example.js#L44C9-L47
```

Điều tương tự cũng hoạt động với tên `id` và `class`:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L4
```

Bạn có thể truy vấn phần tử này bằng cách gọi:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/13eddfac6f18a2a4812cc09ed7aa5e468f392060/selectors/example.js#L49-L67
```

__Lưu ý:__ Bạn không thể kết hợp nhiều chiến lược bộ chọn trong một bộ chọn. Hãy sử dụng nhiều truy vấn phần tử được nối chuỗi để đạt được cùng mục tiêu, ví dụ:

```js
const elem = await $('header h1*=Welcome') // doesn't work!!!
// use instead
const elem = await $('header').$('h1*=Welcome')
```

## Tên thẻ {#tag-name}

Để truy vấn một phần tử với tên thẻ cụ thể, hãy sử dụng `<tag>` hoặc `<tag />`.

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L5
```

Bạn có thể truy vấn phần tử này bằng cách gọi:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L61-L62
```

## Thuộc tính Name {#name-attribute}

Để truy vấn các phần tử với thuộc tính name cụ thể, hãy sử dụng bộ chọn CSS như `[name="some-name"]`. Trên một phiên di động, cách viết tắt đó được gửi với chiến lược định vị `name` của Appium:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L6
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L68-L69
```

__Lưu ý:__ Chiến lược định vị `name` là một bộ định vị của Appium. Các phiên trên máy tính để bàn giữ `[name="some-name"]` với chiến lược CSS.

## xPath {#xpath}

Cũng có thể truy vấn các phần tử thông qua một [xPath](https://developer.mozilla.org/en-US/docs/Web/XPath) cụ thể.

Bộ chọn xPath có định dạng như `//body/div[6]/div[1]/span[1]`.

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/xpath.html
```

Bạn có thể truy vấn đoạn văn thứ hai bằng cách gọi:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L75-L76
```

Bạn cũng có thể sử dụng xPath để duyệt lên và xuống cây DOM:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L78-L79
```

## Bộ chọn tên trợ năng {#accessibility-name-selector}

Truy vấn các phần tử theo tên trợ năng (accessible name) của chúng. Tên trợ năng là những gì được trình đọc màn hình thông báo khi phần tử đó nhận được tiêu điểm. Giá trị của tên trợ năng có thể là nội dung trực quan hoặc các văn bản thay thế ẩn.

Trên các phiên [WebDriver BiDi](https://w3c.github.io/webdriver-bidi/) (Chrome, Edge, Firefox và các trình duyệt hỗ trợ BiDi khác), WebdriverIO trước tiên sử dụng [`browsingContext.locateNodes`](https://w3c.github.io/webdriver-bidi/#command-browsingContext-locateNodes) với một bộ định vị trợ năng. Cách này truy vấn trực tiếp cây trợ năng của trình duyệt và thường nhanh hơn nhiều so với phương pháp xấp xỉ bằng XPath. Nếu bộ định vị trợ năng không tìm thấy gì, WebdriverIO sẽ chuyển sang phương pháp heuristic XPath của Classic để các truy vấn `aria/` hiện có vẫn tiếp tục khớp.

:::info

Bạn có thể đọc thêm về bộ chọn này trong [bài đăng blog phát hành](/blog/2022/09/05/accessibility-selector) của chúng tôi

:::

### Tìm theo `aria-label` {#fetch-by-aria-label}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L1
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L86-L87
```

### Tìm theo `aria-labelledby` {#fetch-by-aria-labelledby}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L2-L3
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L93-L94
```

### Tìm theo nội dung {#fetch-by-content}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L4
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L100-L101
```

### Tìm theo tiêu đề {#fetch-by-title}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L5
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L107-L108
```

### Tìm theo thuộc tính `alt` {#fetch-by-alt-property}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L6
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L114-L115
```

## Bộ chọn vai trò {#role-selector}

Truy vấn các phần tử theo vai trò ARIA và tên trợ năng của chúng, theo cách mà trình đọc màn hình mô tả chúng: "nút *Add to cart*". Một vai trò cùng với tên vẫn tiếp tục khớp khi tên lớp, test id hoặc cấu trúc DOM thay đổi.

```js
await $('role/button[name="Add to cart"]').click()
await expect($('role/heading[name="Order summary"]')).toBeDisplayed()

// role only
const rows = await $$('role/row')

// scoped to a parent element
const dialog = $('role/dialog[name="Checkout"]')
await dialog.$('role/button[name="Pay now"]').click()
```

Cú pháp là `role/<role>` hoặc `role/<role>[name="<accessible name>"]`. Dấu nháy đơn cũng hoạt động, và dấu nháy bên trong tên được thoát bằng dấu gạch chéo ngược: `role/button[name="Say \"hi\""]`.

- Tên phải khớp với toàn bộ tên trợ năng.
- Vai trò phải là một vai trò ARIA. Lỗi chính tả sẽ thất bại kèm theo vai trò hợp lệ gần nhất, ví dụ `"buton" is not an ARIA role. Did you mean "button"?`.
- `img` và tên ARIA 1.3 của nó là `image` là cùng một vai trò.
- Bộ chọn này tuân theo [chế độ nghiêm ngặt](#strict-mode) của `$` giống như mọi bộ chọn khác.

Trên một phiên [WebDriver BiDi](https://w3c.github.io/webdriver-bidi/), WebdriverIO truyền vai trò và tên tới [`browsingContext.locateNodes`](https://w3c.github.io/webdriver-bidi/#command-browsingContext-locateNodes). Trình duyệt tự tính toán cả hai, theo cùng cách mà công nghệ hỗ trợ nhìn thấy trang. Các phần tử bên trong shadow root mở và bên trong frame, bao gồm cả frame từ nguồn gốc khác, đều được tìm thấy. Nếu trình duyệt không tìm thấy phần tử nào, sẽ không có phương án dự phòng bằng heuristic. Lưu ý rằng trình duyệt quyết định vai trò: ví dụ, một `<table>` không có tiêu đề cột hoặc chú thích có thể là bảng bố cục, và khi đó các hàng của nó không có vai trò `row`.

Trên một phiên WebDriver Classic, và khi trình duyệt không hỗ trợ bộ định vị vai trò, WebdriverIO tính toán vai trò và tên trợ năng trong trang bằng [`dom-accessibility-api`](https://github.com/eps1lon/dom-accessibility-api), phần triển khai mà Testing Library sử dụng. Một trường văn bản không có nhãn được đặt tên theo `placeholder` của nó, giống như cách trình duyệt làm. Bộ chọn vai trò không khả dụng trong ngữ cảnh ứng dụng di động gốc. Hãy sử dụng [accessibility id](#accessibility-id) trong trường hợp đó.

## ARIA - Thuộc tính Role {#aria---role-attribute}

Để truy vấn các phần tử dựa trên [vai trò ARIA](https://www.w3.org/TR/html-aria/#docconformance), bạn có thể chỉ định trực tiếp vai trò của phần tử như `[role=button]` làm tham số bộ chọn. Bộ chọn này ước lượng vai trò từ tên và thuộc tính của phần tử. Hãy ưu tiên [bộ chọn vai trò](#role-selector), vốn sử dụng vai trò do trình duyệt tính toán và cũng có thể khớp với tên trợ năng:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L13
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L131-L132
```

## Thuộc tính ID {#id-attribute}

Chiến lược định vị "id" không được hỗ trợ trong giao thức WebDriver, thay vào đó nên sử dụng chiến lược bộ chọn CSS hoặc xPath để tìm phần tử bằng ID.

Tuy nhiên, một số driver (ví dụ [Appium You.i Engine Driver](https://github.com/YOU-i-Labs/appium-youiengine-driver#selector-strategies)) vẫn có thể [hỗ trợ](https://github.com/YOU-i-Labs/appium-youiengine-driver#selector-strategies) bộ chọn này.

Các cú pháp bộ chọn hiện được hỗ trợ cho ID là:

```js
//css locator
const button = await $('#someid')
//xpath locator
const button = await $('//*[@id="someid"]')
//id strategy
// Note: works only in Appium or similar frameworks which supports locator strategy "ID"
const button = await $('id=resource-id/iosname')
```

## Hàm JS {#js-function}

Bạn cũng có thể sử dụng các hàm JavaScript để lấy phần tử bằng các API gốc của web. Tất nhiên, bạn chỉ có thể làm điều này bên trong ngữ cảnh web (ví dụ: `browser`, hoặc ngữ cảnh web trên di động).

Với cấu trúc HTML sau:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/js.html
```

Bạn có thể truy vấn phần tử anh em của `#elem` như sau:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L139-L143
```

## Bộ chọn sâu {#deep-selectors}

:::warning

Bắt đầu từ `v9` của WebdriverIO, không cần bộ chọn đặc biệt này nữa vì WebdriverIO tự động xuyên qua Shadow DOM cho bạn. Khuyến nghị chuyển khỏi bộ chọn này bằng cách xóa `>>>` ở phía trước nó.

:::

Trên một phiên WebDriver BiDi, `$` và `$$` tìm kiếm trong mọi shadow root mở: các root được tạo bằng `attachShadow()` và các shadow root khai báo (`<template shadowrootmode="open">`) mà trang hoặc `setHTMLUnsafe()` thêm vào tài liệu. Chúng không tìm kiếm trong shadow root khai báo đóng, hoặc trong shadow root khai báo mà `setHTMLUnsafe()` tạo ra trong một phần tử chưa nằm trong tài liệu. Đối với những trường hợp này, hãy sử dụng [`shadow$`](https://webdriver.io/docs/api/element/shadow$) trên phần tử host.

Nhiều ứng dụng frontend phụ thuộc nhiều vào các phần tử có [shadow DOM](https://developer.mozilla.org/en-US/docs/Web/Web_Components/Using_shadow_DOM). Về mặt kỹ thuật, không thể truy vấn các phần tử bên trong shadow DOM nếu không có giải pháp thay thế. [`shadow$`](https://webdriver.io/docs/api/element/shadow$) và [`shadow$$`](https://webdriver.io/docs/api/element/shadow$$) từng là những giải pháp thay thế như vậy nhưng có những [hạn chế](https://github.com/Georgegriff/query-selector-shadow-dom#how-is-this-different-to-shadow). Với bộ chọn sâu, giờ đây bạn có thể truy vấn tất cả các phần tử bên trong bất kỳ shadow DOM nào bằng lệnh truy vấn thông thường.

Giả sử chúng ta có một ứng dụng với cấu trúc như sau:

![Chrome Example](https://github.com/Georgegriff/query-selector-shadow-dom/raw/main/Chrome-example.png "Chrome Example")

Với bộ chọn này, bạn có thể truy vấn phần tử `<button />` được lồng bên trong một shadow DOM khác, ví dụ:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L147-L149
```

## Bộ chọn di động {#mobile-selectors}

Đối với kiểm thử di động lai (hybrid), điều quan trọng là máy chủ tự động hóa phải ở đúng *ngữ cảnh* trước khi thực thi lệnh. Để tự động hóa cử chỉ, driver lý tưởng nên được đặt ở ngữ cảnh native. Nhưng để chọn phần tử từ DOM, driver sẽ cần được đặt ở ngữ cảnh webview của nền tảng. Chỉ *khi đó* các phương thức được đề cập ở trên mới có thể được sử dụng.

Đối với kiểm thử di động native, không có việc chuyển đổi giữa các ngữ cảnh, vì bạn phải sử dụng các chiến lược di động và sử dụng trực tiếp công nghệ tự động hóa thiết bị bên dưới. Điều này đặc biệt hữu ích khi một bài kiểm thử cần kiểm soát chi tiết việc tìm phần tử.

### Android UiAutomator {#android-uiautomator}

Framework UI Automator của Android cung cấp nhiều cách để tìm phần tử. Bạn có thể sử dụng [UI Automator API](https://developer.android.com/tools/testing-support-library/index.html#uia-apis), đặc biệt là [lớp UiSelector](https://developer.android.com/reference/androidx/test/uiautomator/UiSelector) để định vị phần tử. Trong Appium, bạn gửi mã Java dưới dạng chuỗi tới máy chủ, máy chủ sẽ thực thi nó trong môi trường của ứng dụng và trả về phần tử hoặc các phần tử.

```js
const selector = 'new UiSelector().text("Cancel").className("android.widget.Button")'
const button = await $(`android=${selector}`)
await button.click()
```

### Android DataMatcher và ViewMatcher (chỉ Espresso) {#android-datamatcher-and-viewmatcher-espresso-only}

Chiến lược DataMatcher của Android cung cấp cách tìm phần tử bằng [Data Matcher](https://developer.android.com/reference/android/support/test/espresso/DataInteraction)

```js
const menuItem = await $({
  "name": "hasEntry",
  "args": ["title", "ViewTitle"]
})
await menuItem.click()
```

Và tương tự với [View Matcher](https://developer.android.com/reference/android/support/test/espresso/ViewInteraction)

```js
const menuItem = await $({
  "name": "hasEntry",
  "args": ["title", "ViewTitle"],
  "class": "androidx.test.espresso.matcher.ViewMatchers"
})
await menuItem.click()
```

### Android View Tag (chỉ Espresso) {#android-view-tag-espresso-only}

Chiến lược view tag cung cấp cách thuận tiện để tìm phần tử theo [tag](https://developer.android.com/reference/android/support/test/espresso/matcher/ViewMatchers.html#withTagValue%28org.hamcrest.Matcher%3Cjava.lang.Object%3E%29) của chúng.

```js
const elem = await $('-android viewtag:tag_identifier')
await elem.click()
```

### iOS UIAutomation {#ios-uiautomation}

Khi tự động hóa một ứng dụng iOS, có thể sử dụng [framework UI Automation](https://developer.apple.com/library/prerelease/tvos/documentation/DeveloperTools/Conceptual/InstrumentsUserGuide/UIAutomation.html) của Apple để tìm phần tử.

[API](https://developer.apple.com/library/ios/documentation/DeveloperTools/Reference/UIAutomationRef/index.html#//apple_ref/doc/uid/TP40009771) JavaScript này có các phương thức để truy cập view và mọi thứ trên đó.

```js
const selector = 'UIATarget.localTarget().frontMostApp().mainWindow().buttons()[0]'
const button = await $(`ios=${selector}`)
await button.click()
```

Bạn cũng có thể sử dụng tìm kiếm predicate trong iOS UI Automation trên Appium để tinh chỉnh việc chọn phần tử hơn nữa. Xem [tại đây](https://github.com/appium/appium/blob/master/docs/en/writing-running-appium/ios/ios-predicate.md) để biết chi tiết.

### Chuỗi predicate và class chain của iOS XCUITest {#ios-xcuitest-predicate-strings-and-class-chains}

Với iOS 10 trở lên (sử dụng driver `XCUITest`), bạn có thể sử dụng [chuỗi predicate](https://github.com/facebook/WebDriverAgent/wiki/Predicate-Queries-Construction-Rules):

```js
const selector = `type == 'XCUIElementTypeSwitch' && name CONTAINS 'Allow'`
const switch = await $(`-ios predicate string:${selector}`)
await switch.click()
```

Và [class chain](https://github.com/facebook/WebDriverAgent/wiki/Class-Chain-Queries-Construction-Rules):

```js
const selector = '**/XCUIElementTypeCell[`name BEGINSWITH "D"`]/**/XCUIElementTypeButton'
const button = await $(`-ios class chain:${selector}`)
await button.click()
```

### Chuỗi predicate và class chain của Android UiAutomator2 {#android-uiautomator2-predicate-strings-and-class-chains}

Với `appium-uiautomator2-driver` 10.2.0 trở lên, bạn có thể sử dụng chiến lược định vị `-android predicate string`:

```js
const selector = "enabled == true AND text CONTAINS 'OK'"
const button = await $(`-android predicate string:${selector}`)
await button.click()
```

Và với `appium-uiautomator2-driver` 10.1.0 trở lên, chiến lược định vị `-android class chain`:

```js
const selector = "**/android.widget.Button[`text == 'OK'`]"
const button = await $(`-android class chain:${selector}`)
await button.click()
```

### Accessibility ID {#accessibility-id}

Chiến lược định vị `accessibility id` được thiết kế để đọc một định danh duy nhất cho một phần tử UI. Điều này có lợi ích là không thay đổi trong quá trình bản địa hóa hoặc bất kỳ quá trình nào khác có thể thay đổi văn bản. Ngoài ra, nó có thể hỗ trợ tạo các bài kiểm thử đa nền tảng, nếu các phần tử có chức năng giống nhau có cùng accessibility id.

- Đối với iOS, đây là `accessibility identifier` được Apple mô tả [tại đây](https://developer.apple.com/library/prerelease/ios/documentation/UIKit/Reference/UIAccessibilityIdentification_Protocol/index.html).
- Đối với Android, `accessibility id` ánh xạ tới `content-description` của phần tử, như được mô tả [tại đây](https://developer.android.com/training/accessibility/accessible-app.html).

Đối với cả hai nền tảng, lấy một phần tử (hoặc nhiều phần tử) theo `accessibility id` của chúng thường là phương pháp tốt nhất. Đây cũng là cách được ưu tiên hơn so với chiến lược `name` đã lỗi thời.

```js
const elem = await $('~my_accessibility_identifier')
await elem.click()
```

### Class Name {#class-name}

Chiến lược `class name` là một `string` đại diện cho một phần tử UI trên view hiện tại.

- Đối với iOS, đây là tên đầy đủ của một [lớp UIAutomation](https://developer.apple.com/library/prerelease/tvos/documentation/DeveloperTools/Conceptual/InstrumentsUserGuide/UIAutomation.html), và sẽ bắt đầu bằng `UIA-`, chẳng hạn như `UIATextField` cho một trường văn bản. Tài liệu tham khảo đầy đủ có thể được tìm thấy [tại đây](https://developer.apple.com/library/ios/navigation/#section=Frameworks&topic=UIAutomation).
- Đối với Android, đây là tên đầy đủ (fully qualified name) của một [lớp](https://developer.android.com/reference/android/widget/package-summary.html) [UI Automator](https://developer.android.com/tools/testing-support-library/index.html#UIAutomator), chẳng hạn như `android.widget.EditText` cho một trường văn bản. Tài liệu tham khảo đầy đủ có thể được tìm thấy [tại đây](https://developer.android.com/reference/android/widget/package-summary.html).
- Đối với Youi.tv, đây là tên đầy đủ của một lớp Youi.tv, và sẽ bắt đầu bằng `CYI-`, chẳng hạn như `CYIPushButtonView` cho một phần tử nút nhấn. Tài liệu tham khảo đầy đủ có thể được tìm thấy tại [trang GitHub của You.i Engine Driver](https://github.com/YOU-i-Labs/appium-youiengine-driver)

```js
// iOS example
await $('UIATextField').click()
// Android example
await $('android.widget.DatePicker').click()
// Youi.tv example
await $('CYIPushButtonView').click()
```

## Bộ chọn chuỗi {#chain-selectors}

Nếu bạn muốn truy vấn cụ thể hơn, bạn có thể nối chuỗi các bộ chọn cho đến khi tìm thấy đúng
phần tử. Nếu bạn gọi `element` trước lệnh thực tế của mình, WebdriverIO sẽ bắt đầu truy vấn từ phần tử đó.

Ví dụ, nếu bạn có cấu trúc DOM như:

```html
<div class="row">
  <div class="entry">
    <label>Product A</label>
    <button>Add to cart</button>
    <button>More Information</button>
  </div>
  <div class="entry">
    <label>Product B</label>
    <button>Add to cart</button>
    <button>More Information</button>
  </div>
  <div class="entry">
    <label>Product C</label>
    <button>Add to cart</button>
    <button>More Information</button>
  </div>
</div>
```

Và bạn muốn thêm sản phẩm B vào giỏ hàng, sẽ rất khó để làm điều đó chỉ bằng bộ chọn CSS.

Với việc nối chuỗi bộ chọn, việc này dễ dàng hơn nhiều. Chỉ cần thu hẹp dần phần tử mong muốn từng bước:

```js
await $('.row .entry:nth-child(2)').$('button*=Add').click()
```

### Bộ chọn hình ảnh Appium {#appium-image-selector}

Sử dụng chiến lược định vị `-image`, có thể gửi cho Appium một tệp hình ảnh đại diện cho phần tử bạn muốn truy cập.

Các định dạng tệp được hỗ trợ `jpg,png,gif,bmp,svg`

Tài liệu tham khảo đầy đủ có thể được tìm thấy [tại đây](https://github.com/appium/appium/blob/master/packages/images-plugin/docs/find-by-image.md)

```js
const elem = await $('./file/path/of/image/test.jpg')
await elem.click()
```

**Lưu ý**: Cách Appium hoạt động với bộ chọn này là nó sẽ chụp ảnh màn hình (ứng dụng) nội bộ và sử dụng bộ chọn hình ảnh được cung cấp
để xác minh xem phần tử có thể được tìm thấy trong ảnh chụp màn hình (ứng dụng) đó hay không.

Hãy lưu ý rằng Appium có thể thay đổi kích thước ảnh chụp màn hình (ứng dụng) để khớp với kích thước CSS của màn hình (ứng dụng) của bạn (điều này sẽ xảy ra
trên iPhone và cả trên máy Mac có màn hình Retina vì DPR lớn hơn 1). Điều này sẽ dẫn đến việc không tìm thấy kết quả khớp vì
bộ chọn hình ảnh được cung cấp có thể đã được lấy từ ảnh chụp màn hình gốc.
Bạn có thể khắc phục điều này bằng cách cập nhật cài đặt Appium Server, xem [tài liệu Appium](https://github.com/appium/appium/blob/master/packages/images-plugin/docs/find-by-image.md#related-settings)
để biết các cài đặt và [bình luận này](https://github.com/webdriverio/webdriverio/issues/6097#issuecomment-726675579) để có giải thích chi tiết.

## Bộ chọn React {#react-selectors}

WebdriverIO cung cấp cách chọn các component React dựa trên tên component. Để làm điều này, bạn có thể chọn một trong hai lệnh: `react$` và `react$$`.

Các lệnh này cho phép bạn chọn các component từ [React VirtualDOM](https://reactjs.org/docs/faq-internals.html) và trả về một Element WebdriverIO duy nhất hoặc một mảng các phần tử (tùy thuộc vào hàm nào được sử dụng).

**Lưu ý**: Các lệnh `react$` và `react$$` có chức năng tương tự nhau, ngoại trừ việc `react$$` sẽ trả về *tất cả* các instance khớp dưới dạng mảng các phần tử WebdriverIO, còn `react$` sẽ trả về instance đầu tiên được tìm thấy.

Các lệnh hoạt động với React 16 đến 19, cho ứng dụng khởi động bằng `createRoot` hoặc bằng `ReactDOM.render`. Chúng đọc các component của lần render hiện tại, vì vậy chúng cũng tìm thấy các component được thêm vào do thay đổi state. Nếu React chưa render root nào của trang, chúng sẽ chờ tối đa 5 giây.

#### Ví dụ cơ bản {#basic-example}

```jsx
// index.jsx
import React from 'react'
import { createRoot } from 'react-dom/client'

function MyComponent() {
    return (
        <div>
            MyComponent
        </div>
    )
}

function App() {
    return (<MyComponent />)
}

createRoot(document.querySelector('#root')).render(<App />)
```

Trong đoạn mã trên, có một instance `MyComponent` đơn giản bên trong ứng dụng, được React render bên trong một phần tử HTML với `id="root"`.

Với lệnh `browser.react$`, bạn có thể chọn một instance của `MyComponent`:

```js
const myCmp = await browser.react$('MyComponent')
```

Bây giờ bạn đã có phần tử WebdriverIO được lưu trong biến `myCmp`, bạn có thể thực thi các lệnh phần tử trên nó.

#### Lọc component {#filtering-components}

Bạn có thể lọc lựa chọn của mình theo props và/hoặc state của component. Để làm vậy, hãy truyền `props` và/hoặc `state` vào đối số thứ hai của lệnh.

```jsx
// index.jsx
import React from 'react'
import ReactDOM from 'react-dom'

function MyComponent(props) {
    return (
        <div>
            Hello { props.name || 'World' }!
        </div>
    )
}

function App() {
    return (
        <div>
            <MyComponent name="WebdriverIO" />
            <MyComponent />
        </div>
    )
}

ReactDOM.render(<App />, document.querySelector('#root'))
```

Nếu bạn muốn chọn instance của `MyComponent` có prop `name` là `WebdriverIO`, bạn có thể thực thi lệnh như sau:

```js
const myCmp = await browser.react$('MyComponent', {
    props: { name: 'WebdriverIO' }
})
```

Nếu bạn muốn lọc lựa chọn theo state, lệnh `browser` sẽ trông như sau:

```js
const myCmp = await browser.react$('MyComponent', {
    state: { myState: 'some value' }
})
```

Một bộ lọc khớp khi mỗi khóa của nó mà component cũng có đều khớp. Khóa mà component không có sẽ bị bỏ qua. Một đối tượng lồng nhau khớp theo cùng cách, và một mảng khớp khi nó có một giá trị chung với mảng của component. `null`, `false` và `0` khớp với cùng giá trị. Đối với function component có hook, state là state của hook đầu tiên (`useState` hoặc `useReducer`): nếu hook đầu tiên là một hook khác, ví dụ `useRef`, bộ lọc state sẽ không khớp. Với cả `props` và `state`, component phải khớp cả hai.

#### Quy tắc bộ chọn {#selector-rules}

- `*` khớp với một hoặc nhiều ký tự: `browser.react$$('My*')` tìm thấy `MyComponent` và `MyOtherComponent`.
- Các tên được phân tách bằng dấu cách sẽ tìm component bên trong component khác: `browser.react$$('List Item')` tìm mỗi `Item` bên trong một `List`.
- Tên của một component là `displayName` của nó, hoặc nếu không thì là tên hàm hoặc lớp của nó. Component của `React.memo` có tên của hàm của nó (bản build development của React 17 cũng gán cho nó `displayName` của đối tượng memo). Component của `React.forwardRef` không có tên, trừ khi nó có `displayName`.
- Đối với higher-order component có tên như `withRouter(MyComponent)`, tên bên trong dấu ngoặc đơn được sử dụng: `MyComponent`.
- Khi không có phạm vi phần tử, các lệnh tìm kiếm tất cả các React root của trang, theo thứ tự của tài liệu, bao gồm cả các root nằm trong root khác và các root trong shadow root mở. `react$` trả về kết quả khớp đầu tiên. Để chỉ tìm kiếm trong một root, hãy gọi lệnh trên container của nó hoặc trên một phần tử của root đó: `$('#other-root').react$$('MyComponent')`.
- Kết quả được trả về lần lượt theo từng root. Trong một root, chúng theo thứ tự của cây component, từng cấp một, không theo thứ tự của tài liệu. `react$$` trả về mỗi nút DOM một lần.
- Đối với ứng dụng trong một frame, hãy gọi lệnh trên browsing context của frame, hoặc trên một phần tử của frame: `(await page.frame({ selector: 'iframe' })).react$$('MyComponent')`.

Các hạn chế đã biết:

- Một component chỉ render văn bản sẽ tạo ra một text node. Với WebDriver Classic, text node không thể được gửi trả về, và lệnh thất bại với `javascript error: circular reference`.
- Trong khi React đang hydrate một ranh giới `Suspense` của trang được render phía máy chủ, các component bên trong nó chưa tồn tại. Hãy chờ cho đến khi trang hydrate xong.

#### Xử lý `React.Fragment` {#dealing-with-reactfragment}

Khi sử dụng lệnh `react$` để chọn các [fragment](https://reactjs.org/docs/fragments.html) của React, WebdriverIO sẽ trả về phần tử con đầu tiên của component đó làm nút của component. Nếu bạn sử dụng `react$$`, bạn sẽ nhận được một mảng chứa tất cả các nút HTML bên trong các fragment khớp với bộ chọn.

```jsx
// index.jsx
import React from 'react'
import ReactDOM from 'react-dom'

function MyComponent() {
    return (
        <React.Fragment>
            <div>
                MyComponent
            </div>
            <div>
                MyComponent
            </div>
        </React.Fragment>
    )
}

function App() {
    return (<MyComponent />)
}

ReactDOM.render(<App />, document.querySelector('#root'))
```

Với ví dụ trên, đây là cách các lệnh hoạt động:

```js
await browser.react$('MyComponent') // returns the WebdriverIO Element for the first <div />
await browser.react$$('MyComponent') // returns the WebdriverIO Elements for the array [<div />, <div />]
```

**Lưu ý:** Nếu bạn có nhiều instance của `MyComponent` và sử dụng `react$$` để chọn các fragment component này, bạn sẽ nhận được một mảng một chiều chứa tất cả các nút. Nói cách khác, nếu bạn có 3 instance `<MyComponent />`, bạn sẽ nhận được một mảng với sáu phần tử WebdriverIO.

## Chiến lược bộ chọn tùy chỉnh {#custom-selector-strategies}


Nếu ứng dụng của bạn yêu cầu một cách cụ thể để lấy phần tử, bạn có thể tự định nghĩa một chiến lược bộ chọn tùy chỉnh để sử dụng với `custom$` và `custom$$`. Để làm vậy, hãy đăng ký chiến lược của bạn một lần ở đầu bài kiểm thử, ví dụ trong hook `before`:

```js reference
https://github.com/webdriverio/example-recipes/blob/38f70a694d3b47d7f87d1d8ebda2b540809b0c04/queryElements/customStrategy.js#L3-L10
```

Với đoạn HTML sau:

```html reference
https://github.com/webdriverio/example-recipes/blob/38f70a694d3b47d7f87d1d8ebda2b540809b0c04/queryElements/example.html#L8-L12
```

Sau đó sử dụng nó bằng cách gọi:

```js reference
https://github.com/webdriverio/example-recipes/blob/38f70a694d3b47d7f87d1d8ebda2b540809b0c04/queryElements/customStrategy.js#L16-L19
```

**Lưu ý:** điều này chỉ hoạt động trong môi trường web nơi lệnh [`execute`](/docs/api/browser/execute) có thể được chạy.