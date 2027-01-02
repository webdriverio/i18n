---
id: web
title: Trình duyệt Web
description: Thiết lập và chạy các bài kiểm thử end-to-end, component, visual và accessibility với WebdriverIO trên Chrome, Firefox, Microsoft Edge và Safari.
---

WebdriverIO tự động hóa các trình duyệt desktop (Chrome, Chromium, Firefox, Microsoft Edge và Safari) thông qua các browser driver tiêu chuẩn. Theo mặc định, nó cố gắng mở một phiên [WebDriver BiDi](/docs/automationProtocols), phiên bản kế nhiệm hai chiều của giao thức WebDriver cổ điển. BiDi cung cấp các tính năng như mock mạng và giả lập Web API. Đặt `wdio:enforceWebDriverClassic: true` trong capabilities của bạn để tắt tính năng này. Bạn không cần tự cài đặt driver: chỉ cần đặt `browserName` và WebdriverIO sẽ tải xuống và khởi động Chromedriver, Geckodriver hoặc Edgedriver tương ứng. Nó cũng cài đặt Chrome, Chromium hoặc Firefox khi không tìm thấy bản cài đặt cục bộ. Microsoft Edge phải được cài đặt sẵn, còn Safaridriver đi kèm với macOS. Cùng một testrunner cũng có thể chạy kiểm thử bên trong trình duyệt bằng Browser Runner. Điều này bao gồm unit test và component test cho React, Vue, Svelte, SolidJS, Preact, Lit và Stencil.

## Bắt đầu nhanh {#quick-start}

Tạo khung dự án một cách tương tác bằng `npm init wdio@latest .`. Truyền `--yes` sẽ chọn các giá trị mặc định: Mocha, Chrome và page object. Để thiết lập dự án thủ công, hãy cài đặt testrunner, một framework adapter, một reporter và `tsx` cho TypeScript:

```sh
npm install --save-dev @wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter tsx
```

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    maxInstances: 10,
    capabilities: [{
        browserName: 'chrome'
    }, {
        browserName: 'firefox'
    }],
    logLevel: 'info',
    waitforTimeout: 10000,
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/login.e2e.ts"
import { expect, browser, $ } from '@wdio/globals'

describe('My Login application', () => {
    it('should login with valid credentials', async () => {
        await browser.url('https://the-internet.herokuapp.com/login')

        await $('#username').setValue('tomsmith')
        await $('#password').setValue('SuperSecretPassword!')
        await $('button[type="submit"]').click()

        await expect($('#flash')).toBeExisting()
        await expect($('#flash')).toHaveText(
            expect.stringContaining('You logged into a secure area!'))
    })
})
```

```sh
npx wdio run ./wdio.conf.ts
```

Mỗi capability có các worker process riêng, vì vậy lệnh này chạy spec trên cả Chrome và Firefox. Các giá trị `browserName` hợp lệ khác là `chromium`, `msedge` và `safari`. Để chạy ở chế độ headless, hãy thêm các tham số trình duyệt như `'goog:chromeOptions': { args: ['headless', 'disable-gpu'] }`. Xem [Chạy trình duyệt ở chế độ Headless](/docs/capabilities#run-browser-headless) cho Firefox và Edge; Safari không có chế độ headless.

## Chọn hướng đi của bạn {#choose-your-path}

Kiểm thử end-to-end trên nhiều trình duyệt:

- [Capabilities](/docs/capabilities): tùy chọn trình duyệt, chế độ headless, các kênh trình duyệt (Canary, Nightly, Safari Technology Preview) và các tùy chọn driver `wdio:*`.
- [Driver Binaries](/docs/driverbinaries): cách hoạt động của việc thiết lập tự động trình duyệt và driver, và cách trỏ tới các binary tùy chỉnh.
- [Giao thức tự động hóa](/docs/automationProtocols): WebDriver so với WebDriver BiDi.
- [Lệnh WebDriver BiDi](/docs/api/webdriverBidi): các lệnh giao thức BiDi thô có sẵn trên đối tượng `browser`.
- [Selectors](/docs/selectors): CSS, text, ARIA, deep (shadow DOM) và React selector.
- [Tự động chờ](/docs/autowait) và [Timeouts](/docs/timeouts): cách WebdriverIO chờ các phần tử và những gì cần điều chỉnh.
- [Multi-remote](/docs/multiremote): điều khiển nhiều trình duyệt trong một bài kiểm thử, ví dụ cho các ứng dụng chat hoặc WebRTC.

Các khả năng của trình duyệt cần WebDriver BiDi (Chrome, Edge và Firefox; không hỗ trợ Safari):

- [Request Mocks và Spies](/docs/mocksandspies): chặn, sửa đổi hoặc stub các yêu cầu mạng bằng `browser.mock()`. Xem thêm [đối tượng Mock](/docs/api/mock).
- [Giả lập](/docs/emulation): giả lập vị trí địa lý, media feature, user agent, trạng thái offline, ngôn ngữ, múi giờ, màn hình và thiết bị bằng `browser.emulate()`.

Kiểm thử component và unit trong trình duyệt thật:

- [Kiểm thử Component](/docs/component-testing): cách hoạt động của [Browser Runner](/docs/runner#browser-runner) dựa trên Vite và cách thiết lập nó.
- Hướng dẫn theo framework: [React](/docs/component-testing/react), [Vue.js](/docs/component-testing/vue), [Svelte](/docs/component-testing/svelte), [SolidJS](/docs/component-testing/solid), [Preact](/docs/component-testing/preact), [Lit](/docs/component-testing/lit), [Stencil](/docs/component-testing/stencil).
- [Mocking](/docs/component-testing/mocking) và [Coverage](/docs/component-testing/coverage) cho kiểm thử component.

Kiểm thử visual và accessibility:

- [Kiểm thử Visual](/docs/visual-testing): so sánh hình ảnh màn hình, phần tử và toàn trang với `@wdio/visual-service`.
- [Snapshot](/docs/snapshot): các assertion snapshot cho DOM và đối tượng.
- [Axe Core](/docs/accessibility-testing/axe-core): chạy quét accessibility Deque axe từ các bài kiểm thử của bạn.

Mở rộng quy mô:

- [Selenium Grid](/docs/seleniumgrid), [Dịch vụ Cloud](/docs/cloudservices) và [Docker](/docs/docker): chạy trình duyệt từ xa.
- [Sharding](/docs/sharding): chia một bộ kiểm thử trên nhiều máy CI.

Một bài kiểm thử component sử dụng cùng file cấu hình nhưng với runner khác. Ví dụ, để sử dụng preset React:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: ['browser', {
        preset: 'react'
    }],
    specs: ['./src/**/*.test.tsx'],
    capabilities: [{
        browserName: 'chrome'
    }],
    framework: 'mocha',
    reporters: ['spec']
}
```

Browser Runner yêu cầu `@wdio/browser-runner`. Preset React cũng cần `@vitejs/plugin-react`, và các hướng dẫn khuyến nghị dùng `@testing-library/react` để render. Có các preset cho `vue`, `svelte`, `solid`, `react`, `preact` và `stencil`. Với các trường hợp khác, hãy sử dụng `viteConfig` thay thế.

## Khắc phục sự cố {#troubleshooting}

- Chrome không khởi động được trong CI với lỗi "user data directory is already in use" hoặc "DevToolsActivePort file doesn't exist": xem [Headless & Display Servers](/docs/headless-and-display-servers#troubleshooting).
- Các bài kiểm thử hover hoặc `moveTo()` thất bại không ổn định với trình duyệt có giao diện và worker chạy song song, trên Windows hoặc dưới Xvfb trên Linux: khi cửa sổ trình duyệt của một worker khác mở hoặc đóng bên dưới con trỏ của hệ điều hành, trang bên dưới sẽ nhận được các sự kiện chuột thật. Hãy chạy ở chế độ headless, với `wdio run --headless` hoặc các tham số trong [Chạy trình duyệt ở chế độ Headless](/docs/capabilities#run-browser-headless). Trên Linux, [Weston](/docs/headless-and-display-servers#which-display-server-is-used) (`displayServer: 'wayland'`) cũng tránh được vấn đề này.
- `browser.mock()` hoặc `browser.emulate()` không có tác dụng: phiên không sử dụng WebDriver BiDi. Hãy kiểm tra trình duyệt của bạn (Safari không hỗ trợ BiDi), nhà cung cấp cloud của bạn, và `wdio:enforceWebDriverClassic`.
- Không thể tải driver hoặc trình duyệt khi đứng sau proxy: xem [Máy chủ tải Driver tùy chỉnh](/docs/capabilities#custom-driver-download-host) và [Thiết lập Proxy](/docs/proxy).
- Bài kiểm thử không ổn định (flaky): xem [Thử lại các bài kiểm thử không ổn định](/docs/retry) và [Gỡ lỗi](/docs/debugging).

## Các bước tiếp theo {#next-steps}

- Tài liệu tham khảo [Cấu hình](/docs/configuration) cho mọi tùy chọn của `wdio.conf.ts`.
- [Thiết lập TypeScript](/docs/typescript) và [Frameworks](/docs/frameworks) (Mocha, Jasmine, Cucumber).
- [Page Object Pattern](/docs/pageobjects) để tổ chức các bộ kiểm thử lớn hơn.
- [MCP](/docs/mcp) để cho phép một AI agent điều khiển phiên trình duyệt thông qua WebdriverIO.
- Các nền tảng khác: [Ứng dụng di động](/docs/platforms/mobile), [Ứng dụng desktop](/docs/platforms/desktop), [Tiện ích mở rộng & Trình soạn thảo](/docs/platforms/apps-and-extensions).