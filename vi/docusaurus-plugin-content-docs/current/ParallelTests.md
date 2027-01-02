---
id: parallel-tests
title: Kiểm thử song song trong một tệp spec
description: "Chạy đồng thời các test Mocha hoặc scenario Cucumber của một tệp spec, mỗi test trong browsing context WebDriver BiDi riêng, bằng mochaOpts.parallelMode hoặc cucumberOpts.parallelMode. Đây là một dạng browser pooling tương tự fullyParallel của Playwright."
---

Từ v10, WebdriverIO có thể chạy đồng thời các test của một tệp spec. Mỗi `it()` của Mocha hoặc scenario của Cucumber có cửa sổ trình duyệt riêng (một [browsing context](https://w3c.github.io/webdriver-bidi/#browsing-context) WebDriver BiDi), trong cùng một worker và một phiên trình duyệt. Hãy dùng tính năng này cho các tệp spec có nhiều test độc lập: chúng chạy xong nhanh hơn, và bạn không cần thêm tiến trình worker hay phiên trình duyệt, vì mỗi test chỉ tốn chi phí mở một cửa sổ.

Đây là một dạng browser pooling: các test dùng chung một nhóm cửa sổ trong một trình duyệt, chứ không phải một nhóm trình duyệt. Nếu bạn đến từ Playwright, `parallelMode: 'userContexts'` là tương đương gần nhất với [`fullyParallel: true`](https://playwright.dev/docs/test-parallel#parallelize-tests-in-a-single-file): mỗi test có context cô lập riêng. Điểm khác là Playwright phân bổ các test của một tệp cho nhiều tiến trình worker, mỗi tiến trình có trình duyệt riêng, còn WebdriverIO chạy chúng đồng thời trong một worker và một trình duyệt.

Tính năng này tách biệt với [`maxInstances`](./OrganizingTestSuites.md), vốn chạy song song toàn bộ các tệp spec, mỗi spec một worker và một phiên. Bạn có thể kết hợp cả hai: `maxInstances` đặt số tệp spec chạy đồng thời, còn `maxParallelContexts` đặt số test chạy đồng thời bên trong mỗi tệp đó.

:::warning Thử nghiệm
Chế độ song song yêu cầu capability thử nghiệm `'wdio:experimentalBiDiCommands'`, vốn thay đổi cách triển khai các lệnh phần tử trong mọi test, không chỉ các test song song. Xem [Thay đổi hành vi của các lệnh phần tử BiDi](#behavior-changes-of-the-bidi-element-commands).
:::

## Bật chế độ song song {#enable-parallel-mode}

Bạn cần:

- một phiên WebDriver BiDi (mặc định, trừ khi bạn đặt `'wdio:enforceWebDriverClassic': true`),
- capability `'wdio:experimentalBiDiCommands': true`,
- `@wdio/mocha-framework` hoặc `@wdio/cucumber-framework`. Jasmine không hỗ trợ chế độ song song. Với Vitest, hãy dùng `test.concurrent` và [`vitestOpts.parallelMode`](./VitestFramework.md#configuration).

Chrome và Edge từ 137 đến 156 chậm dần sau mỗi thông điệp BiDi lớn, ví dụ một ảnh chụp màn hình ([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). Hãy dùng Chrome 157 hoặc Edge 158 trở lên.

Nếu phiên không dùng BiDi, hoặc thiếu capability, WebdriverIO ghi một cảnh báo và chạy các test lần lượt. Không có `parallelMode` thì không có gì thay đổi.

### Mocha {#mocha}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./test/specs/**/*.e2e.ts'],
    maxInstances: 1,
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'mocha',
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000,
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

Tệp spec không cần thay đổi gì:

```ts title="test/specs/pages.e2e.ts"
import { browser, $, expect } from '@wdio/globals'

describe('webdriver.io', () => {
    it('shows the API page', async () => {
        await browser.url('https://webdriver.io/docs/api')
        await expect($('h1')).toHaveText('Introduction')
    })

    it('shows the getting started page', async () => {
        await browser.url('https://webdriver.io/docs/gettingstarted')
        await expect($('h1')).toHaveText('Getting Started')
    })
})
```

Cả hai test chạy đồng thời, mỗi test trong cửa sổ riêng. `browser.url()`, `$()` và `expect()` tác động lên cửa sổ của test gọi chúng.

### Cucumber {#cucumber}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./features/**/*.feature'],
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'cucumber',
    cucumberOpts: {
        require: ['./features/step-definitions/**/*.ts'],
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

Mỗi scenario của một tệp feature chạy trong cửa sổ riêng. Profile (`cucumberOpts.profiles`, `cucumberOpts.file`), spec có số dòng (`--spec ./features/login.feature:5`) và các tùy chọn `tags`, `name`, `order`, `strict`, `dryRun`, `failFast`, `retry` và `retryTagFilter` hoạt động như khi chạy tuần tự. Feature, scenario, step và hook được báo cáo như khi chạy tuần tự, kể cả với `ignoreUndefinedDefinitions`, `failAmbiguousDefinitions`, `tagsInTitle` và `scenarioLevelReporter`.

## Tùy chọn {#options}

| Tùy chọn | Giá trị | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `parallelMode` | `'contexts'`, `'userContexts'` | không đặt (tuần tự) | Bật chế độ song song và chọn mức độ chia sẻ giữa các test. |
| `maxParallelContexts` | số | `os.cpus().length` | Số test chạy đồng thời. |

Đặt cả hai trong `mochaOpts` hoặc trong `cucumberOpts`.

`maxParallelContexts` đặt số slot. Mỗi slot chạy một test tại một thời điểm, mở cửa sổ cho test tiếp theo trong khi test hiện tại đang chạy, và đóng cửa sổ trước đó ở chế độ nền. Vì vậy, trong thời gian ngắn có thể có tới 3 × `maxParallelContexts` cửa sổ đang mở, cộng với cửa sổ đầu tiên của phiên: mỗi slot có thể giữ một cửa sổ đang hoạt động, một cửa sổ mở trước và một cửa sổ đang đóng. Chế độ song song chỉ đóng những cửa sổ mà nó đã mở.

## Chọn giữa `contexts` và `userContexts` {#choose-between-contexts-and-usercontexts}

| | `'contexts'` | `'userContexts'` |
| --- | --- | --- |
| Cửa sổ cho mỗi test | có | có |
| Cookie, `localStorage`, service worker | dùng chung cho mọi test | cô lập theo từng test ([user context](https://w3c.github.io/webdriver-bidi/#user-context)) |
| Đăng nhập | một lần, nếu các test dùng lại cookie phiên | trong mọi test |
| Hỗ trợ driver | mọi trình duyệt BiDi | cần hỗ trợ `browser.createUserContext()`, nếu không lần chạy sẽ thất bại |

Mặc định hãy chọn `'contexts'`. Chọn `'userContexts'` khi các test không được thấy cookie hoặc storage của nhau, ví dụ các test đăng nhập bằng những người dùng khác nhau. Giống như `'contexts'`, `'userContexts'` quay về chạy tuần tự kèm cảnh báo khi phiên không phải WebDriver BiDi hoặc capabilities thiếu `'wdio:experimentalBiDiCommands'`. Nếu driver không hỗ trợ `browser.createUserContext`, lần chạy sẽ thất bại thay vì quay về chạy tuần tự.

Một tab hoặc cửa sổ mà test mở bằng `browser.newWindow(url)` được mở từ cửa sổ của test, nên nó có cookie và storage của test đó. Để mở một cửa sổ nằm ngoài sự cô lập cookie và storage của test, hãy tạo nó bằng `browser.browsingContextCreate()`, và lấy browsing context của nó từ `browser.browsingContexts()`:

```js
const { context } = await browser.browsingContextCreate({ type: 'window' })
await browser.browsingContextNavigate({ context, url: 'https://example.com', wait: 'complete' })
const outside = (await browser.browsingContexts()).find((c) => c.contextId === context)
await outside.$('h1').getText()
```

## Những gì mỗi test sở hữu {#what-each-test-owns}

Bên trong một test song song, các lệnh sau tác động lên cửa sổ riêng của test:

- điều hướng: `url`, `back`, `forward`, `refresh`, `getUrl`, `getTitle`
- lệnh phần tử: `$`, `$$`, `shadow$`, `click`, `setValue`, `getText`, các lệnh `waitFor*` và các lệnh khác
- `execute`, `actions`, `addInitScript`
- cookie: `getCookies`, `setCookies`, `deleteCookies` dùng cookie của cửa sổ test (user context của nó với `'userContexts'`), như mô tả trong [Thay đổi hành vi của các lệnh phần tử BiDi](#behavior-changes-of-the-bidi-element-commands)
- `mock()`: một mock được tạo trong test song song chỉ chặn và ghi lại các request của cửa sổ test đó và các frame của nó, nên hai test có thể mock cùng một URL. Một test có thể ghi đè mock của cùng URL mà `beforeSuite` trong `wdio.conf.ts` đã tạo: mock của test trả lời trong cửa sổ của nó, còn mock của `beforeSuite` tiếp tục trả lời trong các cửa sổ khác. Hãy tạo mock mặc định trong `beforeSuite` và ghi đè nó trong test, hoặc trong hook `before()` hay `beforeEach()` của tệp spec. Xem [Which mock answers a request](/docs/api/mock#which-mock-answers-a-request)
- `mockClearAll()`, `mockRestoreAll()`: chỉ các mock mà test đã tạo, kể cả trong hook `before()` của nó và trên các tab nó đã mở. Các mock được tạo trong hook `beforeSuite` ở `wdio.conf.ts`, bên ngoài cửa sổ test, vẫn được giữ lại
- ảnh chụp màn hình: `saveScreenshot`, `takeElementScreenshot`

## Các lệnh ném lỗi trong chế độ song song {#commands-that-throw-in-parallel-mode}

Một số lệnh tác động lên toàn bộ trình duyệt hoặc toàn bộ phiên, nên chúng không thể nhắm vào cửa sổ của một test đơn lẻ. Bên trong một test song song, chúng ném lỗi thay vì ảnh hưởng đến test khác:

| Lệnh | Lý do | Thay thế |
| --- | --- | --- |
| `getWindowSize`, `setWindowSize` | cửa sổ hệ điều hành được dùng chung | dùng `browser.setViewport()` để đặt kích thước trang của test. Các test song song dùng chung một cửa sổ hệ điều hành |
| `throttleNetwork`, `throttleCPU` | chúng áp dụng cho toàn bộ trình duyệt | chạy các test đó không dùng chế độ song song |
| `closeWindow`, `switchToParentFrame` | chúng thay đổi cửa sổ đang focus, vốn được mọi test dùng chung | giữ mỗi test trong cửa sổ riêng của nó |
| `reloadSession`, `setTimeout` | chúng thay đổi phiên mà mọi test dùng chung | gọi chúng trong hook `before` ở `wdio.conf.ts` |
| `acceptAlert`, `dismissAlert`, `getAlertText`, `sendAlertText` | alert thuộc về một browsing context | gọi chúng trên context mà `browser.url()` trả về: `const page = await browser.url('https://webdriver.io'); await page.acceptAlert()`. Dùng `page.acceptAlert(text)` thay cho `sendAlertText(text)`. `dismissAlert()` và `getAlertText()` cũng hoạt động trên context |
| `getComputedRole`, `getComputedLabel` | WebDriver BiDi không đọc được chúng | chạy các test đó không dùng chế độ song song |

`switchWindow` đã bị loại bỏ cho mọi phiên WebDriver BiDi trong v10, không chỉ trong chế độ song song. Nó ném lỗi ``switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. Hold the browsing context returned by `browser.url()` or `browser.newWindow()`, or find one with `browser.browsingContexts()`.`` Hãy giữ đối tượng context thay vì chuyển sang nó.

WebdriverIO tự động đóng (dismiss) các prompt trừ khi có thứ gì đó lắng nghe sự kiện `dialog`, vì vậy hãy đăng ký một listener (`browser.on('dialog', () => {})`) trước khi trả lời prompt từ một test.

Mọi lệnh WebDriver Classic khác cũng ném lỗi. Chỉ `status`, `getTimeouts` và `getWindowHandles` được cho phép. Nếu một lệnh WebdriverIO quay về WebDriver Classic trong chế độ song song mà bạn không gọi lệnh Classic nào, vui lòng [báo cáo](https://github.com/webdriverio/webdriverio/issues/new/choose).

## Hook và timeout {#hooks-and-timeouts}

### Mocha {#mocha-1}

- `before()` và `after()` trong một tệp spec chạy **một lần cho mỗi test**, không phải một lần cho mỗi `describe`, vì mỗi test có cửa sổ riêng. Mỗi test chạy `before`, `beforeEach`, test, `afterEach` và `after` trong cửa sổ của nó. Hãy đặt phần thiết lập chỉ cần chạy một lần cho mỗi tệp spec vào các hook `beforeSuite` / `afterSuite` trong `wdio.conf.ts`. Chúng chạy một lần, bên ngoài mọi cửa sổ test.
- Vì mỗi test chạy hook riêng của mình, một hook thất bại chỉ ảnh hưởng đến test của nó. Một `before()` hoặc `after()` thất bại được báo cáo một lần cho mỗi test, không phải một lần cho `describe`, vì chế độ song song chạy nó một lần cho mỗi test. Một `beforeEach()` hoặc `afterEach()` thất bại không dừng các test khác của `describe`. Khi chạy tuần tự, Mocha bỏ qua chúng. Với `failHookAffectedTests` (mặc định), test bị bỏ qua do `before()` hoặc `beforeEach()` thất bại sẽ thất bại với cùng nội dung như khi chạy tuần tự. Chỉ tiêu đề hook có thể khác: một `beforeEach()` thất bại ghi tên test của cửa sổ riêng của nó (`"before each" hook for "t2"`), trong khi chạy tuần tự ghi tên test đầu tiên cho tất cả.
- Chỉ `mochaOpts.timeout` được áp dụng. `this.timeout()` trong test hoặc hook sẽ ném lỗi, và `it(...).timeout()` hoặc timeout của `describe` bị bỏ qua kèm cảnh báo. Xem [Mocha timeouts and the WebdriverIO hooks](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks).
- `mochaOpts.bail` và retry của Mocha không được hỗ trợ và làm lần chạy thất bại: `mochaOpts.retries`, `this.retries(n)` trong `describe` và `it(...).retries(n)`. `this.retries()` trong test hoặc hook sẽ ném lỗi. [Retry của WebdriverIO](./Retry.md) (`it(title, fn, retries)`) hoạt động trong chế độ song song.
- `.only()`, `this.skip()`, `grep`, `fgrep` và `invert` hoạt động như khi chạy tuần tự.
- Một lỗi không được test nào await (ví dụ một timer ném lỗi) làm thất bại test hoặc hook của cửa sổ mà nó phát sinh, và các test khác tiếp tục chạy. Như khi chạy tuần tự, một unhandled rejection không làm thất bại test, và với `mochaOpts.allowUncaught` lỗi sẽ kết thúc worker. Một lỗi xảy ra sau khi test của nó đã kết thúc, trong khi các test khác vẫn đang chạy, sẽ làm thất bại lần chạy và được ghi log, nhưng không test nào hiển thị nó (khi chạy tuần tự, nó hiển thị trên test đang chạy vào lúc đó). Sau khi cửa sổ cuối cùng đã đóng, lỗi như vậy sẽ kết thúc worker, như khi chạy tuần tự. Điều tương tự cũng đúng với lỗi từ một event emitter mà mã của bạn tạo bên ngoài test, và trên Node.js 22 với lỗi từ `queueMicrotask()`, vì ở đó không xác định được cửa sổ của test.
- `mochaOpts.dryRun`, `forbidPending` và `checkLeaks` hiện chưa áp dụng trong chế độ song song: các test vẫn chạy, test pending không thất bại, và global leak không được báo cáo.

### Cucumber {#cucumber-1}

- `BeforeAll` / `AfterAll` và các hook `beforeFeature` / `afterFeature` trong `wdio.conf.ts` chạy một lần cho mỗi worker, không phải một lần cho mỗi feature. Một `BeforeAll` / `AfterAll` được báo cáo một lần, khi nó bắt đầu và khi nó kết thúc: `BeforeAll` là hook của feature đầu tiên, `AfterAll` là hook của feature cuối cùng, như khi chạy tuần tự. `beforeFeature` / `afterFeature` chỉ nhận uri và feature của tệp feature đầu tiên, điều này quan trọng khi một worker chạy nhiều tệp feature, ví dụ các spec được nhóm lại. Chúng chạy bên ngoài cửa sổ của mọi scenario, nên không được dùng các lệnh cần cửa sổ.
- `Before` / `After`, `BeforeStep` / `AfterStep` và các hook scenario và step trong `wdio.conf.ts` chạy cho mọi scenario, trong cửa sổ của scenario đó.
- `cucumberOpts.strict` mặc định là `true`, như trong Cucumber: một step pending làm thất bại lần chạy. Đặt `strict: false` để cho nó pass.
- Với `failFast`, các scenario đã chạy trong các cửa sổ khác sẽ chạy xong sau lần thất bại đầu tiên. Các scenario chưa bắt đầu được báo cáo là skipped, như khi chạy tuần tự.
- Với `ignoreUndefinedDefinitions: true`, một step mơ hồ (với `failAmbiguousDefinitions: false`) làm thất bại lần chạy. Khi đó, chạy tuần tự lại pass.
- Các formatter của Cucumber (`format`, `formatOptions`, `publish`) không chạy, nên chúng không ghi tệp nào.
- Một lỗi không được step nào await (ví dụ một timer ném lỗi, hoặc một unhandled rejection) làm thất bại step hoặc hook của cửa sổ mà nó phát sinh, như khi chạy tuần tự, và các scenario khác tiếp tục chạy. Một lỗi xảy ra sau khi scenario của nó đã kết thúc, trong khi các scenario khác vẫn đang chạy, sẽ làm thất bại lần chạy và được ghi log, nhưng không step nào hiển thị nó (khi chạy tuần tự, nó hiển thị trên step đang chạy vào lúc đó). Điều tương tự cũng đúng với lỗi từ một event emitter mà mã của bạn tạo bên ngoài scenario, và trên Node.js 22 với lỗi từ `queueMicrotask()`, vì ở đó không xác định được cửa sổ của scenario. Một lỗi trong `BeforeAll` / `AfterAll` làm thất bại hook đó, như khi chạy tuần tự.

### Cả hai framework {#both-frameworks}

Cửa sổ của một test đóng ngay khi test kết thúc. Đừng khởi tạo timer hoặc promise tiếp tục chạy sau khi test kết thúc.

## Thay đổi hành vi của các lệnh phần tử BiDi {#behavior-changes-of-the-bidi-element-commands}

`'wdio:experimentalBiDiCommands': true` thay đổi cách triển khai của một số lệnh phần tử trong mọi test của phiên, dù tuần tự hay song song:

- `addValue` và `clearValue` phát các sự kiện DOM tổng hợp, không phải sự kiện phím trusted.
- `getAttribute` tuân theo các quy tắc WebDriver cho giá trị property và attribute.
- `click` được gửi qua Actions API.
- Trên một trang không có host, chẳng hạn `about:blank`, `setCookies` ném lỗi với cookie không có `domain`.
- `getCookies`, `setCookies` và `deleteCookies` dùng kho cookie của cửa sổ (storage partition WebDriver BiDi của user context của nó), giống như Puppeteer. `getCookies` và `deleteCookies` giữ các cookie mà trang nhìn thấy theo domain và path, hoặc khi có `domain` trong bộ lọc thì là các cookie của domain đó, bất kể trang nào đang mở. Cookie secure và cookie partitioned (CHIPS) vẫn có trong kết quả, kể cả cookie của host trang được partition dưới một top-level site khác. `setCookies` gửi `domain` đúng như được truyền vào: `example.com` là cookie host-only, `.example.com` cũng áp dụng cho các subdomain. `getCookies(filter, sourceOrigin)` đọc storage partition WebDriver BiDi của origin đó, và `getCookies(filter, null)` đọc mọi cookie của cửa sổ. `sameSite` được viết thường trong kết quả. Lỗi BiDi không được thử lại bằng WebDriver Classic.

Hãy chạy bộ test của bạn một lần với capability này và không có `parallelMode` để tìm các test phụ thuộc vào hành vi Classic.

## Reporter {#reporters}

Các reporter kế thừa [`@wdio/reporter`](./CustomReporter.md) báo cáo test song song dưới đúng suite, và gắn một lệnh vào test mà browsing context của nó đã gửi lệnh đó.

`@wdio/allure-reporter` hỗ trợ chế độ song song với Mocha và Cucumber. Với Mocha, nó ghi kết quả của một test khi test và các hook `afterEach()` và `after()` của nó kết thúc. Các hook `before()` và `after()` chạy một lần cho mỗi test trong chế độ song song, nên báo cáo hiển thị fixture của chúng một lần cho mỗi test. Với Cucumber, mỗi scenario giữ kết quả, step và attachment riêng.

`@wdio/spec-reporter` hỗ trợ chế độ song song: mỗi khối `describe` của Mocha và mỗi scenario của Cucumber được hiển thị dưới parent riêng của nó, kể cả khi các test chạy đồng thời.

`@wdio/cucumberjs-json-reporter` hỗ trợ chế độ song song: mỗi scenario giữ step, hook, dòng step và attachment riêng. Attachment từ mã chạy bên ngoài scenario, chẳng hạn hook `after` của WebdriverIO, được gán cho scenario bắt đầu sau cùng. Hook `BeforeAll` hoặc `AfterAll` thất bại không có trong JSON, vì nó không có scenario nào để gắn vào.

`@wdio/html-reporter` hỗ trợ chế độ song song với Mocha và Cucumber. Nó hiển thị mỗi log, ảnh chụp màn hình và video dưới test đã gửi nó, kể cả khi nó đến từ một hook hoặc sau khi test kết thúc. Một sự kiện từ mã chạy bên ngoài test, chẳng hạn hook `AfterAll` hoặc callback `browser.on()` (một listener áp dụng cho cả phiên và nhận sự kiện của mọi cửa sổ test), được gán cho test bắt đầu sau cùng, và reporter ghi một cảnh báo. Một sự kiện xảy ra trước test đầu tiên (ví dụ hook `before` của cấu hình) được gán cho test đầu tiên bắt đầu.

`@wdio/video-reporter` ghi mỗi test song song vào video riêng, và gắn nó vào test đó trong Allure.

Một reporter tùy chỉnh không được giả định rằng một test kết thúc trước khi test tiếp theo bắt đầu. Xem [Reporters and parallel tests](./CustomReporter.md#reporters-and-parallel-tests).

## Nhà cung cấp cloud {#cloud-vendors}

Các nhà cung cấp cloud ghi một video, một bộ log và một trạng thái test cho mỗi phiên trình duyệt. Trong chế độ song song, nhiều test dùng chung phiên đó, nên dashboard của nhà cung cấp không thể tách video, log hoặc trạng thái pass/fail theo test. `userContexts` cũng cần grid của nhà cung cấp hỗ trợ `browser.createUserContext` (và `browser.removeUserContext` với Mocha). Chế độ song song hiện chưa được kiểm thử trên bất kỳ nhà cung cấp cloud nào.

Chúng tôi khuyên bạn tắt chế độ song song khi chạy trên nhà cung cấp cloud và dùng [`maxInstances`](./OrganizingTestSuites.md) để chạy song song các tệp spec. Để tắt, hãy xóa `parallelMode` khỏi tùy chọn framework. Nếu bạn chỉ xóa `'wdio:experimentalBiDiCommands'`, các test sẽ chạy lần lượt và mỗi lần chạy đều ghi một cảnh báo.

## Khắc phục sự cố {#troubleshooting}

### `parallelMode: "contexts" requires 'wdio:experimentalBiDiCommands': true to be set in capabilities` {#parallelmode-contexts-requires-wdioexperimentalbidicommands-true-to-be-set-in-capabilities}

Thêm `'wdio:experimentalBiDiCommands': true` vào capability. Nếu không có nó, các test sẽ chạy lần lượt. Với Cucumber, thông báo là `Parallel mode (cucumberOpts.parallelMode: "contexts") requires "wdio:experimentalBiDiCommands" to be set in capabilities`.

### `... is set but the browser session does not support WebDriver Bidi` {#-is-set-but-the-browser-session-does-not-support-webdriver-bidi}

Phiên đang dùng WebDriver Classic. Hãy xóa `'wdio:enforceWebDriverClassic': true` khỏi capability, hoặc dùng trình duyệt và driver có hỗ trợ WebDriver BiDi. Với Cucumber, thông báo là `Parallel mode (cucumberOpts.parallelMode: "contexts") requires a WebDriver Bidi session. Falling back to sequential execution.`

### `parallelMode: "userContexts" requires browser.createUserContext and browser.removeUserContext, which this driver does not support` {#parallelmode-usercontexts-requires-browsercreateusercontext-and-browserremoveusercontext-which-this-driver-does-not-support}

Driver không thể tạo user context. Hãy dùng `parallelMode: 'contexts'` hoặc cập nhật trình duyệt và driver. Với Cucumber, thông báo là `cucumberOpts.parallelMode "userContexts" requires browser.createUserContext, which this driver does not provide. Use a driver with BiDi user context support or set parallelMode to "contexts" (shares cookies and storage between scenarios).`

### `... is not supported inside parallel mode tests because ...` hoặc `... is not supported in parallel mode` {#-is-not-supported-inside-parallel-mode-tests-because--or--is-not-supported-in-parallel-mode}

Test đã gọi một lệnh trong [Các lệnh ném lỗi trong chế độ song song](#commands-that-throw-in-parallel-mode). Hãy dùng phương án thay thế trong bảng.

### `bail is not supported in parallel mode` / `retries is not supported in parallel mode` {#bail-is-not-supported-in-parallel-mode--retries-is-not-supported-in-parallel-mode}

Xóa `mochaOpts.bail` hoặc `mochaOpts.retries`, hoặc `this.retries(n)` / `.retries(n)` của test mà lỗi nêu tên, hoặc chạy tệp spec không có `parallelMode`. Để thử lại một test trong chế độ song song, hãy dùng [retry của WebdriverIO](./Retry.md) (`it(title, fn, retries)`).

### `Suite-level hooks (before()/after()) run once per test in parallel mode` {#suite-level-hooks-beforeafter-run-once-per-test-in-parallel-mode}

Tệp spec có hook `before()` hoặc `after()`. Chúng chạy cho mọi test. Hãy chuyển phần thiết lập chỉ cần chạy một lần sang `beforeSuite` / `afterSuite` trong `wdio.conf.ts`.

## Trang liên quan {#related-pages}

- [Tổ chức bộ test](./OrganizingTestSuites.md): chạy song song các tệp spec với `maxInstances`
- [Sharding](./Sharding.md): chia bộ test cho nhiều máy
- [Framework](./Frameworks.md): tất cả tùy chọn của Mocha và Cucumber
- [Giao thức tự động hóa](./AutomationProtocols.md): WebDriver BiDi và WebDriver Classic