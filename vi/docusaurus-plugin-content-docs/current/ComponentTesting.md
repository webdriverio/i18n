---
id: component-testing
title: Kiểm thử Component
description: "Chạy unit test và component test trong trình duyệt thực với browser runner của WebdriverIO, được hỗ trợ bởi Vite, bao gồm thiết lập, test harness và gỡ lỗi."
---

Với [Browser Runner](/docs/runner#browser-runner) của WebdriverIO, bạn có thể chạy các bài kiểm thử bên trong một trình duyệt máy tính hoặc di động thực sự, đồng thời sử dụng WebdriverIO và giao thức WebDriver để tự động hóa và tương tác với những gì được hiển thị trên trang. Cách tiếp cận này có [nhiều ưu điểm](/docs/runner#browser-runner) so với các framework kiểm thử khác vốn chỉ cho phép kiểm thử trên [JSDOM](https://www.npmjs.com/package/jsdom).

## Hỗ trợ trình duyệt {#browser-support}

Browser runner thực thi gói kiểm thử (test bundle) trong trình duyệt. Gói này chạy trên Chrome 90, Edge 90, Firefox 90 và Safari 14.1, cũng như các phiên bản mới hơn của những trình duyệt đó.

Các bài kiểm thử end-to-end chạy trong Node.js. Ngược lại, mã được truyền vào [`browser.execute`](/docs/api/browser/execute) sẽ chạy trong trình duyệt được tự động hóa, và trình duyệt này có thể cũ hơn các phiên bản nêu trên. Hãy giữ mã đó ở mức ES2021.

## Nó hoạt động như thế nào? {#how-does-it-work}

Browser Runner sử dụng [Vite](https://vitejs.dev/) để hiển thị một trang kiểm thử và khởi tạo một framework kiểm thử để chạy các bài kiểm thử của bạn trong trình duyệt. Hiện tại nó chỉ hỗ trợ Mocha nhưng Jasmine và Cucumber đã [nằm trong lộ trình phát triển](https://github.com/orgs/webdriverio/projects/1). Điều này cho phép kiểm thử bất kỳ loại component nào, ngay cả với các dự án không sử dụng Vite.

Máy chủ Vite được khởi động bởi testrunner của WebdriverIO và được cấu hình để bạn có thể sử dụng tất cả reporter và service như bạn vẫn dùng cho các bài kiểm thử e2e thông thường. Hơn nữa, nó khởi tạo một instance [`browser`](/docs/api/browser) cho phép bạn truy cập một tập con của [WebdriverIO API](/docs/api) để tương tác với bất kỳ phần tử nào trên trang. Tương tự như các bài kiểm thử e2e, bạn có thể truy cập instance đó thông qua biến `browser` được gắn vào phạm vi toàn cục (global scope) hoặc bằng cách import nó từ `@wdio/globals`, tùy thuộc vào cách [`injectGlobals`](/docs/api/globals) được thiết lập.

WebdriverIO có hỗ trợ tích hợp sẵn cho các framework sau:

- [__Nuxt__](https://nuxt.com/): Testrunner của WebdriverIO phát hiện ứng dụng Nuxt và tự động thiết lập các composable của dự án, đồng thời giúp mock phần backend của Nuxt, đọc thêm trong [tài liệu Nuxt](/docs/component-testing/vue#testing-vue-components-in-nuxt)
- [__TailwindCSS__](https://tailwindcss.com/): Testrunner của WebdriverIO phát hiện nếu bạn đang sử dụng TailwindCSS và tải môi trường một cách chính xác vào trang kiểm thử

## Thiết lập {#setup}

Để thiết lập WebdriverIO cho unit test hoặc component test trong trình duyệt, hãy khởi tạo một dự án WebdriverIO mới thông qua:

```bash
npm init wdio@latest ./
# or
yarn create wdio ./
```

Với Yarn 2 trở lên, trước tiên hãy thêm `nodeLinker: node-modules` vào tệp `.yarnrc.yml` của dự án: Plug'n'Play không được hỗ trợ.

Khi trình hướng dẫn cấu hình khởi động, hãy chọn `browser` để chạy unit test và component test, và chọn một trong các preset nếu muốn, nếu không thì chọn _"Other"_ nếu bạn chỉ muốn chạy các unit test cơ bản. Bạn cũng có thể cấu hình một cấu hình Vite tùy chỉnh nếu bạn đã sử dụng Vite trong dự án của mình. Để biết thêm thông tin, hãy xem tất cả [các tùy chọn runner](/docs/runner#runner-options).

:::info

__Lưu ý:__ Theo mặc định, WebdriverIO sẽ chạy các bài kiểm thử trình duyệt ở chế độ headless trong CI, ví dụ khi biến môi trường `CI` được đặt thành `'1'` hoặc `'true'`. Bạn có thể cấu hình thủ công hành vi này bằng cách sử dụng tùy chọn [`headless`](/docs/runner#headless) cho runner.

:::

Khi kết thúc quá trình này, bạn sẽ thấy một tệp `wdio.conf.js` chứa các cấu hình WebdriverIO khác nhau, bao gồm thuộc tính `runner`, ví dụ:

```ts reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fd54f94306ed8e7b40f967739164dfe4d6d76b41/wdio.comp.conf.js
```

Bằng cách định nghĩa các [capabilities](/docs/configuration#capabilities) khác nhau, bạn có thể chạy các bài kiểm thử của mình trên các trình duyệt khác nhau, song song nếu muốn.

Nếu bạn vẫn chưa chắc mọi thứ hoạt động như thế nào, hãy xem hướng dẫn sau về cách bắt đầu với Kiểm thử Component trong WebdriverIO:

<LiteYouTubeEmbed
    id="5vp_3tGtnMc"
    title="Getting Started with Component Testing in WebdriverIO"
/>

## Test Harness {#test-harness}

Việc bạn muốn chạy gì trong các bài kiểm thử và cách bạn muốn hiển thị các component hoàn toàn tùy thuộc vào bạn. Tuy nhiên, chúng tôi khuyên bạn nên sử dụng [Testing Library](https://testing-library.com/) làm framework tiện ích vì nó cung cấp các plugin cho nhiều framework component khác nhau, chẳng hạn như React, Preact, Svelte và Vue. Nó rất hữu ích để hiển thị các component vào trang kiểm thử và tự động dọn dẹp các component này sau mỗi bài kiểm thử.

Bạn có thể kết hợp các primitive của Testing Library với các lệnh WebdriverIO tùy ý, ví dụ:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fd54f94306ed8e7b40f967739164dfe4d6d76b41/component-testing/svelte-example.js
```

__Lưu ý:__ việc sử dụng các phương thức render từ Testing Library giúp loại bỏ các component đã tạo giữa các bài kiểm thử. Nếu bạn không sử dụng Testing Library, hãy đảm bảo gắn các component kiểm thử của bạn vào một container được dọn dẹp giữa các bài kiểm thử.

## Script thiết lập {#setup-scripts}

Bạn có thể thiết lập các bài kiểm thử của mình bằng cách chạy các script tùy ý trong Node.js hoặc trong trình duyệt, ví dụ như chèn style, mock các API của trình duyệt hoặc kết nối với dịch vụ bên thứ ba. Các [hook](/docs/configuration#hooks) của WebdriverIO có thể được sử dụng để chạy mã trong Node.js, trong khi [`mochaOpts.require`](/docs/frameworks#require) cho phép bạn import các script vào trình duyệt trước khi các bài kiểm thử được tải, ví dụ:

```js wdio.conf.js
export const config = {
    // ...
    mochaOpts: {
        ui: 'tdd',
        // cung cấp một script thiết lập để chạy trong trình duyệt
        require: './__fixtures__/setup.js'
    },
    before: () => {
        // thiết lập môi trường kiểm thử trong Node.js
    }
    // ...
}
```

Ví dụ, nếu bạn muốn mock tất cả các lệnh gọi [`fetch()`](https://developer.mozilla.org/en-US/docs/Web/API/fetch) trong bài kiểm thử của mình với script thiết lập sau:

```js ./fixtures/setup.js
import { fn } from '@wdio/browser-runner'

// chạy mã trước khi tất cả các bài kiểm thử được tải
window.fetch = fn()

export const mochaGlobalSetup = () => {
    // chạy mã sau khi tệp kiểm thử được tải
}

export const mochaGlobalTeardown = () => {
    // chạy mã sau khi tệp spec đã được thực thi
}

```

Giờ đây trong các bài kiểm thử của mình, bạn có thể cung cấp các giá trị phản hồi tùy chỉnh cho tất cả các yêu cầu của trình duyệt. Đọc thêm về global fixtures trong [tài liệu Mocha](https://mochajs.org/#global-fixtures).

## Theo dõi tệp kiểm thử và tệp ứng dụng {#watch-test-and-application-files}

Có nhiều cách để bạn có thể gỡ lỗi các bài kiểm thử trình duyệt. Cách dễ nhất là khởi động testrunner của WebdriverIO với cờ `--watch`, ví dụ:

```sh
$ npx wdio run ./wdio.conf.js --watch
```

Thao tác này sẽ chạy qua tất cả các bài kiểm thử ban đầu và dừng lại khi tất cả đã chạy xong. Sau đó, bạn có thể thực hiện thay đổi đối với từng tệp riêng lẻ, và các tệp đó sẽ được chạy lại riêng lẻ. Nếu bạn đặt [`filesToWatch`](/docs/configuration#filestowatch) trỏ đến các tệp ứng dụng của mình, nó sẽ chạy lại tất cả các bài kiểm thử khi có thay đổi trong ứng dụng của bạn.

## Gỡ lỗi {#debugging}

Mặc dù (hiện tại) chưa thể đặt breakpoint trong IDE và để trình duyệt từ xa nhận diện chúng, bạn có thể sử dụng lệnh [`debug`](/docs/api/browser/debug) để dừng bài kiểm thử tại bất kỳ thời điểm nào. Điều này cho phép bạn mở DevTools để sau đó gỡ lỗi bài kiểm thử bằng cách đặt breakpoint trong [tab sources](https://buddy.works/tutorials/debugging-javascript-efficiently-with-chrome-devtools).

Khi lệnh `debug` được gọi, bạn cũng sẽ nhận được một giao diện repl của Node.js trong terminal, với nội dung:

```
The execution has stopped!
You can now go into the browser or use the command line as REPL
(To exit, press ^C again or type .exit)
```

Nhấn `Ctrl` hoặc `Command` + `c` hoặc nhập `.exit` để tiếp tục bài kiểm thử.

## Chạy bằng Selenium Grid {#run-using-a-selenium-grid}

Nếu bạn đã thiết lập [Selenium Grid](https://www.selenium.dev/documentation/grid/) và chạy trình duyệt thông qua grid đó, bạn phải đặt tùy chọn `host` của browser runner để cho phép trình duyệt truy cập đúng host nơi các tệp kiểm thử đang được phục vụ, ví dụ:

```ts title=wdio.conf.ts
export const config: WebdriverIO.Config = {
    runner: ['browser', {
        // địa chỉ IP mạng của máy chạy tiến trình WebdriverIO
        host: 'http://172.168.0.2'
    }]
}
```

Điều này sẽ đảm bảo trình duyệt mở chính xác đúng instance máy chủ được lưu trữ trên instance đang chạy các bài kiểm thử WebdriverIO.

## Ví dụ {#examples}

Bạn có thể tìm thấy nhiều ví dụ về kiểm thử component sử dụng các framework component phổ biến trong [kho ví dụ](https://github.com/webdriverio/component-testing-examples) của chúng tôi.