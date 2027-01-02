---
id: custommatchers
title: Matcher Tùy Chỉnh
description: "Đăng ký các matcher tùy chỉnh cho browser và element bằng expect.extend và thêm kiểu TypeScript cho chúng."
---

WebdriverIO sử dụng thư viện assertion [`expect`](https://webdriver.io/docs/api/expect-webdriverio) theo phong cách Jest, đi kèm với các tính năng đặc biệt và các matcher tùy chỉnh dành riêng cho việc chạy kiểm thử web và di động. Mặc dù thư viện matcher rất lớn, nó chắc chắn không phù hợp với mọi tình huống có thể xảy ra. Do đó, bạn có thể mở rộng các matcher hiện có bằng các matcher tùy chỉnh do chính bạn định nghĩa.

:::warning

Mặc dù hiện tại không có sự khác biệt trong cách định nghĩa các matcher dành riêng cho đối tượng [`browser`](/docs/api/browser) hay một instance [element](/docs/api/element), điều này chắc chắn có thể thay đổi trong tương lai. Hãy theo dõi [`webdriverio/expect-webdriverio#1408`](https://github.com/webdriverio/expect-webdriverio/issues/1408) để biết thêm thông tin về sự phát triển này.

:::

:::info Jasmine

Với framework Jasmine, hãy gọi `expect.extend` trong một file spec hoặc trong hook `before`, trước khi các bài kiểm thử chạy. Các matcher sẽ trở thành async matcher của Jasmine, vì vậy hãy `await` chúng. Một matcher có tên trùng với một sync matcher của Jasmine sẽ chỉ chạy cho các giá trị WebdriverIO, giống như các matcher của WebdriverIO. Các asymmetric matcher tùy chỉnh (`expect.myMatcher()`) không khả dụng. Bạn cũng có thể sử dụng `jasmine.addMatchers` cho sync matcher hoặc `jasmine.addAsyncMatchers` cho async matcher, xem [hướng dẫn matcher tùy chỉnh của Jasmine](https://jasmine.github.io/tutorials/custom_matchers).

:::

## Matcher Tùy Chỉnh cho Browser {#custom-browser-matchers}

Để đăng ký một matcher tùy chỉnh cho browser, hãy gọi `extend` trên đối tượng `expect` trực tiếp trong file spec của bạn hoặc như một phần của hook, ví dụ `before`, trong `wdio.conf.js`:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e719632df8f241f923c8d9301aab6bccee5cb109/customMatchers/example.ts#L3-L18
```

Như được minh họa trong ví dụ, hàm matcher nhận đối tượng được kiểm tra, ví dụ đối tượng browser hoặc element, làm tham số đầu tiên và giá trị mong đợi làm tham số thứ hai. Sau đó bạn có thể sử dụng matcher như sau:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e719632df8f241f923c8d9301aab6bccee5cb109/customMatchers/example.ts#L50-L52
```

## Matcher Tùy Chỉnh cho Element {#custom-element-matchers}

Tương tự như matcher tùy chỉnh cho browser, matcher cho element không có gì khác biệt. Dưới đây là ví dụ về cách tạo một matcher tùy chỉnh để kiểm tra aria-label của một element:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e719632df8f241f923c8d9301aab6bccee5cb109/customMatchers/example.ts#L20-L38
```

Điều này cho phép bạn gọi assertion như sau:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e719632df8f241f923c8d9301aab6bccee5cb109/customMatchers/example.ts#L54-L57
```

## Hỗ Trợ TypeScript {#typescript-support}

Nếu bạn đang sử dụng TypeScript, cần thêm một bước nữa để đảm bảo an toàn kiểu cho các matcher tùy chỉnh của bạn. Bằng cách mở rộng interface `Matcher` với các matcher tùy chỉnh của bạn, mọi lỗi về kiểu sẽ biến mất:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e719632df8f241f923c8d9301aab6bccee5cb109/customMatchers/example.ts#L40-L47
```

Nếu bạn đã tạo một [asymmetric matcher](https://jestjs.io/docs/expect#expectextendmatchers) tùy chỉnh, bạn có thể mở rộng các kiểu của `expect` tương tự như sau:

```ts
declare global {
  namespace ExpectWebdriverIO {
    interface AsymmetricMatchers {
      myCustomMatcher(value: string): ExpectWebdriverIO.PartialMatcher<string>;
    }
  }
}
```