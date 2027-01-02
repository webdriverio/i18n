---
id: runner
title: Runner
description: "Lựa chọn giữa local runner và browser runner, đồng thời cấu hình các tùy chọn của browser runner như preset, cấu hình Vite và coverage."
---

import CodeBlock from '@theme/CodeBlock';

Runner trong WebdriverIO điều phối cách thức và vị trí chạy các bài kiểm thử khi sử dụng testrunner. WebdriverIO hiện hỗ trợ hai loại runner khác nhau: local runner và browser runner.

## Local Runner {#local-runner}

[Local Runner](https://www.npmjs.com/package/@wdio/local-runner) khởi tạo framework của bạn (ví dụ: Mocha, Jasmine hoặc Cucumber) bên trong một worker process và chạy tất cả các tệp kiểm thử trong môi trường Node.js của bạn. Mỗi tệp kiểm thử được chạy trong một worker process riêng biệt cho mỗi capability, cho phép đạt mức đồng thời tối đa. Mỗi worker process sử dụng một phiên bản trình duyệt duy nhất và do đó chạy phiên trình duyệt riêng, cho phép đạt mức cô lập tối đa.

Vì mỗi bài kiểm thử được chạy trong process cô lập riêng, nên không thể chia sẻ dữ liệu giữa các tệp kiểm thử. Có hai cách để giải quyết vấn đề này:

- sử dụng [`@wdio/shared-store-service`](https://www.npmjs.com/package/@wdio/shared-store-service) để chia sẻ dữ liệu giữa tất cả các worker
- nhóm các tệp spec (đọc thêm trong [Tổ chức Test Suite](https://webdriver.io/docs/organizingsuites#grouping-test-specs-to-run-sequentially))

Nếu không có gì khác được định nghĩa trong `wdio.conf.js`, Local Runner là runner mặc định trong WebdriverIO.

### Cài đặt {#install}

Để sử dụng Local Runner, bạn có thể cài đặt nó thông qua:

```sh
npm install --save-dev @wdio/local-runner
```

### Thiết lập {#setup}

Local Runner là runner mặc định trong WebdriverIO nên không cần định nghĩa nó trong `wdio.conf.js` của bạn. Nếu bạn muốn thiết lập nó một cách rõ ràng, bạn có thể định nghĩa như sau:

```js
// wdio.conf.js
export const {
    // ...
    runner: 'local',
    // ...
}
```

## Browser Runner {#browser-runner}

Trái ngược với [Local Runner](https://www.npmjs.com/package/@wdio/local-runner), [Browser Runner](https://www.npmjs.com/package/@wdio/browser-runner) khởi tạo và thực thi framework bên trong trình duyệt. Điều này cho phép bạn chạy unit test hoặc component test trong một trình duyệt thực thay vì trong JSDOM như nhiều framework kiểm thử khác. Gói kiểm thử chạy trên Chrome 90, Edge 90, Firefox 90 và Safari 14.1 hoặc mới hơn. Xem [Hỗ trợ trình duyệt](/docs/component-testing#browser-support).

Mặc dù [JSDOM](https://www.npmjs.com/package/jsdom) được sử dụng rộng rãi cho mục đích kiểm thử, rốt cuộc nó không phải là một trình duyệt thực và bạn cũng không thể mô phỏng môi trường di động với nó. Với runner này, WebdriverIO cho phép bạn dễ dàng chạy các bài kiểm thử trong trình duyệt và sử dụng các lệnh WebDriver để tương tác với các phần tử được hiển thị trên trang.

Dưới đây là tổng quan về việc chạy kiểm thử trong JSDOM so với Browser Runner của WebdriverIO

| | JSDOM | WebdriverIO Browser Runner |
|-|-------|----------------------------|
|1.| Chạy các bài kiểm thử của bạn trong Node.js bằng cách sử dụng bản triển khai lại các tiêu chuẩn web, đặc biệt là các tiêu chuẩn WHATWG DOM và HTML | Thực thi bài kiểm thử của bạn trong một trình duyệt thực và chạy mã trong môi trường mà người dùng của bạn sử dụng |
|2.| Các tương tác với component chỉ có thể được mô phỏng thông qua JavaScript | Bạn có thể sử dụng [WebdriverIO API](api) để tương tác với các phần tử thông qua giao thức WebDriver |
|3.| Hỗ trợ Canvas yêu cầu [các phụ thuộc bổ sung](https://www.npmjs.com/package/canvas) và [có những hạn chế](https://github.com/Automattic/node-canvas/issues) | Bạn có quyền truy cập vào [Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API) thực |
|4.| JSDOM có một số [lưu ý](https://github.com/jsdom/jsdom#caveats) và các Web API không được hỗ trợ | Tất cả Web API đều được hỗ trợ vì bài kiểm thử chạy trong một trình duyệt thực |
|5.| Không thể phát hiện lỗi trên nhiều trình duyệt | Hỗ trợ tất cả các trình duyệt bao gồm cả trình duyệt di động |
|6.| __Không__ thể kiểm thử các trạng thái giả (pseudo state) của phần tử | Hỗ trợ các trạng thái giả như `:hover` hoặc `:active` |

Runner này sử dụng [Vite](https://vitejs.dev/) để biên dịch mã kiểm thử của bạn và tải nó trong trình duyệt. Nó đi kèm với các preset cho các framework component sau:

- React
- Preact
- Vue.js
- Svelte
- SolidJS
- Stencil

Mỗi tệp kiểm thử / nhóm tệp kiểm thử chạy trong một trang duy nhất, nghĩa là giữa mỗi bài kiểm thử, trang sẽ được tải lại để đảm bảo sự cô lập giữa các bài kiểm thử.

### Cài đặt {#install-1}

Để sử dụng Browser Runner, bạn có thể cài đặt nó thông qua:

```sh
npm install --save-dev @wdio/browser-runner
```

### Thiết lập {#setup-1}

Để sử dụng Browser runner, bạn phải định nghĩa thuộc tính `runner` trong tệp `wdio.conf.js` của bạn, ví dụ:

```js
// wdio.conf.js
export const {
    // ...
    runner: 'browser',
    // ...
}
```

### Tùy chọn Runner {#runner-options}

Browser runner cho phép các cấu hình sau:

#### `preset` {#preset}

Nếu bạn kiểm thử các component sử dụng một trong các framework đã đề cập ở trên, bạn có thể định nghĩa một preset để đảm bảo mọi thứ được cấu hình sẵn. Tùy chọn này không thể được sử dụng cùng với `viteConfig`.

__Kiểu:__ `vue` | `svelte` | `solid` | `react` | `preact` | `stencil`<br />
__Ví dụ:__

```js title="wdio.conf.js"
export const {
    // ...
    runner: ['browser', {
        preset: 'svelte'
    }],
    // ...
}
```

#### `viteConfig` {#viteconfig}

Định nghĩa [cấu hình Vite](https://vitejs.dev/config/) của riêng bạn. Bạn có thể truyền vào một đối tượng tùy chỉnh hoặc import một tệp `vite.conf.ts` hiện có nếu bạn sử dụng Vite.js cho quá trình phát triển. Lưu ý rằng WebdriverIO giữ các cấu hình Vite tùy chỉnh để thiết lập test harness.

__Kiểu:__ `string` hoặc [`UserConfig`](https://github.com/vitejs/vite/blob/52e64eb43287d241f3fd547c332e16bd9e301e95/packages/vite/src/node/config.ts#L119-L272) hoặc `(env: ConfigEnv) => UserConfig | Promise<UserConfig>`<br />
__Ví dụ:__

```js title="wdio.conf.ts"
import viteConfig from '../vite.config.ts'

export const {
    // ...
    runner: ['browser', { viteConfig }],
    // hoặc chỉ cần:
    runner: ['browser', { viteConfig: '../vites.config.ts' }],
    // hoặc sử dụng một hàm nếu cấu hình vite của bạn chứa nhiều plugin
    // mà bạn chỉ muốn resolve khi giá trị được đọc
    runner: ['browser', {
        viteConfig: () => ({
            // ...
        })
    }],
    // ...
}
```

#### `headless` {#headless}

Nếu được đặt thành `true`, runner sẽ cập nhật các capability để chạy kiểm thử ở chế độ headless. Theo mặc định, tùy chọn này được bật trong môi trường CI nơi biến môi trường `CI` được đặt thành `'1'` hoặc `'true'`.

__Kiểu:__ `boolean`<br />
__Mặc định:__ `false`, được đặt thành `true` nếu biến môi trường `CI` được thiết lập

#### `rootDir` {#rootdir}

Thư mục gốc của dự án.

__Kiểu:__ `string`<br />
__Mặc định:__ `process.cwd()`

#### `coverage` {#coverage}

WebdriverIO hỗ trợ báo cáo độ bao phủ kiểm thử (test coverage) thông qua [`istanbul`](https://istanbul.js.org/). Xem [Tùy chọn Coverage](#coverage-options) để biết thêm chi tiết.

__Kiểu:__ `object`<br />
__Mặc định:__ `undefined`

### Tùy chọn Coverage {#coverage-options}

Các tùy chọn sau cho phép cấu hình báo cáo coverage.

#### `enabled` {#enabled}

Bật thu thập coverage.

__Kiểu:__ `boolean`<br />
__Mặc định:__ `false`

#### `include` {#include}

Danh sách các tệp được bao gồm trong coverage dưới dạng glob pattern.

__Kiểu:__ `string[]`<br />
__Mặc định:__ `[**]`

#### `exclude` {#exclude}

Danh sách các tệp bị loại trừ khỏi coverage dưới dạng glob pattern.

__Kiểu:__ `string[]`<br />
__Mặc định:__

```
[
  'coverage/**',
  'dist/**',
  'packages/*/test{,s}/**',
  '**/*.d.ts',
  'cypress/**',
  'test{,s}/**',
  'test{,-*}.{js,cjs,mjs,ts,tsx,jsx}',
  '**/*{.,-}test.{js,cjs,mjs,ts,tsx,jsx}',
  '**/*{.,-}spec.{js,cjs,mjs,ts,tsx,jsx}',
  '**/__tests__/**',
  '**/{karma,rollup,webpack,vite,vitest,jest,ava,babel,nyc,cypress,tsup,build}.config.*',
  '**/.{eslint,mocha,prettier}rc.{js,cjs,yml}',
]
```

#### `extension` {#extension}

Danh sách các phần mở rộng tệp mà báo cáo nên bao gồm.

__Kiểu:__ `string | string[]`<br />
__Mặc định:__ `['.js', '.cjs', '.mjs', '.ts', '.mts', '.cts', '.tsx', '.jsx', '.vue', '.svelte']`

#### `reportsDirectory` {#reportsdirectory}

Thư mục để ghi báo cáo coverage.

__Kiểu:__ `string`<br />
__Mặc định:__ `./coverage`

#### `reporter` {#reporter}

Các reporter coverage được sử dụng. Xem [tài liệu istanbul](https://istanbul.js.org/docs/advanced/alternative-reporters/) để có danh sách chi tiết tất cả các reporter.

__Kiểu:__ `string[]`<br />
__Mặc định:__ `['text', 'html', 'clover', 'json-summary']`

#### `perFile` {#perfile}

Kiểm tra ngưỡng cho từng tệp. Xem `lines`, `functions`, `branches` và `statements` để biết các ngưỡng thực tế.

__Kiểu:__ `boolean`<br />
__Mặc định:__ `false`

#### `clean` {#clean}

Xóa kết quả coverage trước khi chạy kiểm thử. Thư mục báo cáo chỉ được xóa khi `enabled` là `true`, vì vậy đầu ra hiện có trong đó sẽ được giữ nguyên khi coverage bị tắt.

__Kiểu:__ `boolean`<br />
__Mặc định:__ `true`

#### `lines` {#lines}

Ngưỡng cho các dòng (lines).

__Kiểu:__ `number`<br />
__Mặc định:__ `undefined`

#### `functions` {#functions}

Ngưỡng cho các hàm (functions).

__Kiểu:__ `number`<br />
__Mặc định:__ `undefined`

#### `branches` {#branches}

Ngưỡng cho các nhánh (branches).

__Kiểu:__ `number`<br />
__Mặc định:__ `undefined`

#### `statements` {#statements}

Ngưỡng cho các câu lệnh (statements).

__Kiểu:__ `number`<br />
__Mặc định:__ `undefined`

### Hạn chế {#limitations}

Khi sử dụng WebdriverIO browser runner, điều quan trọng cần lưu ý là các hộp thoại chặn luồng như `alert` hoặc `confirm` không thể được sử dụng một cách tự nhiên. Điều này là do chúng chặn trang web, nghĩa là WebdriverIO không thể tiếp tục giao tiếp với trang, khiến quá trình thực thi bị treo.

Trong những tình huống như vậy, WebdriverIO cung cấp các mock mặc định với giá trị trả về mặc định cho các API này. Điều này đảm bảo rằng nếu người dùng vô tình sử dụng các web API popup đồng bộ, quá trình thực thi sẽ không bị treo. Tuy nhiên, người dùng vẫn được khuyến nghị nên mock các web API này để có trải nghiệm tốt hơn. Đọc thêm trong [Mocking](/docs/component-testing/mocking).

### Ví dụ {#examples}

Hãy đảm bảo xem tài liệu về [component testing](https://webdriver.io/docs/component-testing) và tham khảo [kho lưu trữ ví dụ](https://github.com/webdriverio/component-testing-examples) để xem các ví dụ sử dụng những framework này và nhiều framework khác.