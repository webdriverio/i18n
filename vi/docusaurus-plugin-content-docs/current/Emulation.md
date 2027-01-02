---
id: emulation
title: Giả lập
description: "Giả lập vị trí địa lý, các tính năng media, user agent, mạng, ngôn ngữ, múi giờ, màn hình và thiết bị bằng lệnh emulate."
---

Với WebdriverIO, bạn có thể giả lập hành vi của trình duyệt bằng lệnh [`emulate`](/docs/api/browser/emulate). Lệnh này điều khiển [mô-đun emulation của WebDriver BiDi](https://w3c.github.io/webdriver-bidi/#module-emulation) cho browsing context cấp cao nhất hiện tại. Việc ghi đè được áp dụng ngay lập tức. Bạn không cần tải lại trang. `clock` là ngoại lệ: BiDi không có lệnh clock, vì vậy phạm vi đó vẫn cài đặt fake timers.

<LiteYouTubeEmbed
    id="2bQXzIB_97M"
    title="WebdriverIO Tutorials: The Emulate Command - Emulate Web APIs at Runtime with WebdriverIO"
/>

:::info

Tính năng này yêu cầu trình duyệt hỗ trợ WebDriver Bidi. Trong khi các phiên bản gần đây của Chrome, Edge và Firefox đã có hỗ trợ này, Safari __không__ hỗ trợ. Để cập nhật thông tin, hãy theo dõi [wpt.fyi](https://wpt.fyi/results/webdriver/tests/bidi/emulation?label=experimental&label=master&aligned). Ngoài ra, nếu bạn sử dụng nhà cung cấp đám mây để khởi chạy trình duyệt, hãy đảm bảo nhà cung cấp của bạn cũng hỗ trợ WebDriver Bidi.

Để bật WebDriver Bidi cho bài kiểm thử của bạn, hãy đảm bảo đã thiết lập `webSocketUrl: true` trong capabilities.

Một trình duyệt không triển khai một lệnh sẽ từ chối lời gọi với lỗi của chính nó, `unknown command` hoặc `unsupported operation`. WebdriverIO trả về lỗi đó. Nó không chuyển sang dùng preload script hay CDP.

:::

`emulate` trả về một hàm dùng để xóa phạm vi đó. [`browser.restore()`](/docs/api/browser/restore) xóa mọi phạm vi đang hoạt động, hoặc các phạm vi bạn liệt kê.

## Geolocation {#geolocation}

Thay đổi vị trí địa lý của trình duyệt sang một khu vực cụ thể, ví dụ:

```ts
await browser.emulate('geolocation', {
    latitude: 52.52,
    longitude: 13.39,
    accuracy: 100
})
await browser.setPermissions({ name: 'geolocation' }, 'granted')
await browser.url('https://www.google.com/maps')
await browser.$('aria/Show Your Location').click()
await browser.pause(5000)
console.log(await browser.getUrl()) // outputs: "https://www.google.com/maps/@52.52,13.39,16z?entry=ttu"
```

Cách này sử dụng ngăn xếp geolocation của trình duyệt, bao gồm `getCurrentPosition` và `watchPosition`. Trang web vẫn có thể cần được cấp quyền geolocation, như trong ví dụ. Các trường tùy chọn là `accuracy`, `altitude`, `altitudeAccuracy`, `heading` và `speed`.

Để khiến trang không đọc được vị trí:

```ts
await browser.emulate('geolocation', { error: 'positionUnavailable' })
```

## Color Scheme và các tính năng media khác {#color-scheme-and-other-media-features}

Thay đổi tính năng media `prefers-color-scheme`:

```ts
await browser.emulate('colorScheme', 'light')
await browser.url('https://webdriver.io')
const backgroundColor = await browser.$('nav').getCSSProperty('background-color')
console.log(backgroundColor.parsed.hex) // outputs: "#efefef"

await browser.emulate('colorScheme', 'dark')
const backgroundColorDark = await browser.$('nav').getCSSProperty('background-color')
console.log(backgroundColorDark.parsed.hex) // outputs: "#000000"
```

Điều này cập nhật CSS `@media (prefers-color-scheme)` cũng như [`window.matchMedia`](https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia). Không cần tải lại trang.

`media` thiết lập phần còn lại của bảng tính năng media, ví dụ giảm chuyển động:

```ts
await browser.emulate('media', { prefersReducedMotion: 'reduce', hover: 'none' })
```

`colorScheme` và `media` dùng chung một bảng. Lệnh BiDi thay thế toàn bộ bảng, vì vậy lời gọi sau sẽ được ưu tiên. Khôi phục một trong hai phạm vi sẽ xóa bảng.

`forcedColors` là một lệnh khác. Nó thiết lập chủ đề forced-colors (`'light'` hoặc `'dark'`), không phải tính năng media `forced-colors`. Tính năng media đó vẫn nằm trong `media` dưới dạng `forcedColors: 'none' | 'active'`.

## User Agent {#user-agent}

Thay đổi user agent của trình duyệt bằng cách:

```ts
await browser.emulate('userAgent', 'Chrome/1.2.3.4 Safari/537.36')
```

Đây là cơ chế ghi đè user-agent của trình duyệt. Nó không phải là thuộc tính `navigator.userAgent` được vá lại. Các nhà phát triển trình duyệt đang dần loại bỏ User Agent.

## Trạng thái trực tuyến {#online-state}

Chuyển browsing context sang chế độ ngoại tuyến:

```ts
await browser.emulate('onLine', false)
```

`false` gửi `emulation.setNetworkConditions` với `{ type: 'offline' }`. Fetch, WebSocket và WebTransport sẽ thất bại, và [`navigator.onLine`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine) cũng thay đổi theo. `true`, và việc khôi phục phạm vi, sẽ xóa điều kiện này. Thông lượng và độ trễ vẫn thuộc về [`throttleNetwork`](/docs/api/browser/throttleNetwork). Điều kiện mạng của BiDi chỉ hỗ trợ chế độ ngoại tuyến.

## Ngôn ngữ, múi giờ và cảm ứng {#locale-timezone-and-touch}

```ts
await browser.emulate('locale', 'fr-FR')
await browser.emulate('timezone', 'Pacific/Honolulu')
await browser.emulate('touch', 1)
```

`locale` là một thẻ BCP 47. `timezone` là một tên IANA hoặc một độ lệch như `+02:00`. `touch` là `maxTouchPoints` và phải là số nguyên `>= 1`. Khôi phục `touch` sẽ xóa việc ghi đè. Nó không thể đặt giá trị `0`.

## Màn hình, hướng và bố cục {#screen-orientation-and-layout}

```ts
await browser.emulate('screen', { width: 390, height: 844 })
await browser.emulate('orientation', { natural: 'portrait', type: 'portrait-primary' })
await browser.emulate('viewportMeta', true)
await browser.emulate('textLayout', 'mobile')
await browser.emulate('scrollbar', 'overlay')
await browser.emulate('scripting', false)
```

`screen` là vùng màn hình được hiển thị cho web, không phải viewport. `orientation.natural` là `'portrait'` hoặc `'landscape'`. `orientation.type` là `'portrait-primary'`, `'portrait-secondary'`, `'landscape-primary'` hoặc `'landscape-secondary'`.

`viewportMeta` chỉ chấp nhận `true`. Giá trị theo đặc tả là `true | null`, vì vậy không có `false`. Khôi phục sẽ xóa nó. `textLayout` chỉ chấp nhận `'mobile'`. `scripting` chỉ có thể bị vô hiệu hóa. Đặc tả không thể buộc bật scripting. `scrollbar` là `'classic'` hoặc `'overlay'`.

## Clock {#clock}

Bạn có thể sửa đổi đồng hồ hệ thống của trình duyệt bằng lệnh [`emulate`](/docs/emulation). Nó ghi đè các hàm toàn cục gốc liên quan đến thời gian, cho phép điều khiển chúng một cách đồng bộ thông qua `clock.tick()` hoặc đối tượng clock được trả về. Điều này bao gồm việc điều khiển:

- `setTimeout`
- `clearTimeout`
- `setInterval`
- `clearInterval`
- `Date Objects`

Đồng hồ bắt đầu tại unix epoch (timestamp bằng 0). Điều này có nghĩa là khi bạn khởi tạo new Date trong ứng dụng, nó sẽ có thời gian là ngày 1 tháng 1 năm 1970 nếu bạn không truyền bất kỳ tùy chọn nào khác cho lệnh `emulate`.

##### Ví dụ {#example}

Khi gọi `browser.emulate('clock', { ... })`, nó sẽ ngay lập tức ghi đè các hàm toàn cục cho trang hiện tại cũng như tất cả các trang tiếp theo, ví dụ:

```ts
const clock = await browser.emulate('clock', { now: new Date(1989, 7, 4) })

console.log(await browser.execute(() => (new Date()).toString()))
// returns "Fri Aug 04 1989 00:00:00 GMT-0700 (Pacific Daylight Time)"

await browser.url('https://webdriverio')
console.log(await browser.execute(() => (new Date()).toString()))
// returns "Fri Aug 04 1989 00:00:00 GMT-0700 (Pacific Daylight Time)"

await clock.restore()

console.log(await browser.execute(() => (new Date()).toString()))
// returns "Thu Aug 01 2024 17:59:59 GMT-0700 (Pacific Daylight Time)"

await browser.url('https://guinea-pig.webdriver.io/pointer.html')
console.log(await browser.execute(() => (new Date()).toString()))
// returns "Thu Aug 01 2024 17:59:59 GMT-0700 (Pacific Daylight Time)"
```

Bạn có thể sửa đổi thời gian hệ thống bằng cách gọi [`setSystemTime`](/docs/api/clock/setSystemTime) hoặc [`tick`](/docs/api/clock/tick).

Đối tượng `FakeTimerInstallOpts` có thể có các thuộc tính sau:

 ```ts
interface FakeTimerInstallOpts {
    // Cài đặt fake timers với unix epoch được chỉ định
    // @default: 0
    now?: number | Date | undefined;

    // Một mảng chứa tên các phương thức và API toàn cục cần giả lập. Theo mặc định, WebdriverIO
    // không thay thế `nextTick()` và `queueMicrotask()`. Ví dụ,
    // `browser.emulate('clock', { toFake: ['setTimeout', 'nextTick'] })` sẽ chỉ giả lập
    // `setTimeout()` và `nextTick()`
    toFake?: FakeMethod[] | undefined;

    // Số lượng timer tối đa sẽ được chạy khi gọi runAll() (mặc định: 1000)
    loopLimit?: number | undefined;

    // Yêu cầu WebdriverIO tự động tăng thời gian giả lập dựa trên sự thay đổi
    // thời gian hệ thống thực (ví dụ: thời gian giả lập sẽ tăng 20ms cho mỗi 20ms thay đổi
    // trong thời gian hệ thống thực)
    // @default false
    shouldAdvanceTime?: boolean | undefined;

    // Chỉ có tác dụng khi sử dụng với shouldAdvanceTime: true. Tăng thời gian giả lập thêm
    // advanceTimeDelta ms cho mỗi advanceTimeDelta ms thay đổi trong thời gian hệ thống thực
    // @default: 20
    advanceTimeDelta?: number | undefined;

    // Yêu cầu FakeTimers xóa các timer 'gốc' (tức là không phải giả lập) bằng cách ủy quyền cho
    // các handler tương ứng của chúng. Chúng không bị xóa theo mặc định, có thể dẫn đến
    // hành vi không mong muốn nếu các timer đã tồn tại trước khi cài đặt FakeTimers.
    // @default: false
    shouldClearNativeTimers?: boolean | undefined;
}
```

## Thiết bị {#device}

Lệnh `emulate` cũng hỗ trợ giả lập một thiết bị di động hoặc máy tính để bàn cụ thể. Tuyệt đối không nên sử dụng tính năng này để kiểm thử trên thiết bị di động vì engine của trình duyệt máy tính để bàn khác với engine trên thiết bị di động. Chỉ nên sử dụng tính năng này nếu ứng dụng của bạn có hành vi cụ thể cho các kích thước viewport nhỏ hơn.

Đối với một thiết bị, WebdriverIO:

- thiết lập user agent từ descriptor
- thiết lập viewport và device scale factor
- đặt `maxTouchPoints` thành `1` khi descriptor có cảm ứng, và xóa cảm ứng trong trường hợp ngược lại
- thiết lập bố cục văn bản di động và thẻ viewport meta khi descriptor là thiết bị di động, và xóa chúng trong trường hợp ngược lại

Trong Chrome và Edge, một thiết bị di động không thiết lập thẻ viewport meta. Với việc ghi đè đó, Chromium bố trí các phần tử `position: fixed` trong một khung lớn gấp bốn lần viewport. Nếu trang của bạn cần thẻ viewport meta của nó, ví dụ `width=1024`, hãy gọi thêm `browser.emulate('viewportMeta', true)`. Khi đó các phần tử cố định lại trở nên quá lớn.

Nó không tự suy ra kích thước màn hình hay hướng màn hình từ tên thiết bị. Viewport không phải là `screen.width`. Hãy sử dụng các phạm vi `screen` và `orientation` cho những giá trị đó.

Thay đổi viewport được gửi đến context cấp cao nhất đang hiện hành khi `emulate` được gọi. Khôi phục thiết bị sẽ thay đổi kích thước context đó, kể cả sau khi đã chuyển sang một cửa sổ khác.

Nếu trình duyệt từ chối một trong các lệnh đó, user agent, viewport, cảm ứng, bố cục văn bản và viewport meta trước đó sẽ được đặt lại và lỗi sẽ được trả về. Một user agent tùy chỉnh hoặc kích thước `setViewport` sẽ không bị thay thế bằng giá trị mặc định.

```ts
const restore = await browser.emulate('device', 'iPhone 15')
// test your application ...

// reset user agent, viewport, touch, text layout and viewport meta
await restore()
```

WebdriverIO duy trì một danh sách cố định [tất cả các thiết bị được định nghĩa](https://github.com/webdriverio/webdriverio/blob/main/packages/webdriverio/src/deviceDescriptorsSource.ts).