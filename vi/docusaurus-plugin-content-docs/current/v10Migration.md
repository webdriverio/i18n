---
id: v10-migration
title: Từ v9 lên v10
description: Nâng cấp một dự án WebdriverIO v9 lên v10, gồm mọi thay đổi không tương thích ngược (breaking change) và một skill cho coding agent để áp dụng hướng dẫn này.
---

Hướng dẫn này tổng hợp các thay đổi không tương thích ngược (breaking change) của WebdriverIO `v10` và những gì bạn cần làm với chúng.

Khác với các bản major trước, phần lớn các thay đổi này không thể áp dụng bằng [codemod](https://github.com/webdriverio/codemod) của WebdriverIO, vì chúng phụ thuộc vào ý nghĩa thực sự của các bài test. Các [chữ ký lệnh cũ](#legacy-command-signatures) bên dưới là những thay thế máy móc. Mỗi phần còn lại mô tả cách tìm những chỗ bị ảnh hưởng trong bộ test của bạn.

## Di chuyển bằng coding agent {#migrate-with-a-coding-agent}

Cung cấp cho agent skill di chuyển v10 và yêu cầu nó di chuyển bộ test sang WebdriverIO v10 theo trang này. Skill là quy trình: tìm kiếm gì, chạy codemod nào và khi nào thì dừng. Trang này là nguồn chính xác cho từng thay đổi.

Cài đặt nó từ dự án bạn đang nâng cấp. [skills CLI](https://skills.sh) đọc [`.agents/skills/wdio-v10-migration/SKILL.md`](https://github.com/webdriverio/webdriverio/blob/main/.agents/skills/wdio-v10-migration/SKILL.md) từ repository này và ghi nó vào thư mục skill của các agent bạn chọn:

```sh
npx skills add webdriverio/webdriverio --skill wdio-v10-migration
```

`--skill wdio-v10-migration` cài đặt skill này. Các skill dùng để làm việc trên repository WebdriverIO được đánh dấu là nội bộ và không được đề xuất. CLI hỏi bạn cài cho agent nào và ghi skill vào thư mục dự án của từng agent. Bạn cũng có thể đính kèm tệp đó vào cuộc trò chuyện.

Strict selector và các danh sách `specs` / `exclude` trần trong capability chỉ lộ ra khi bộ test chạy. Skill không thể quyết định những điều đó chỉ từ mã nguồn.

## Node.js {#nodejs}

WebdriverIO v10 yêu cầu Node.js 22.23.4, 24.22.1 hoặc 26.12.1, hoặc một bản phát hành mới hơn của các dòng này. Đây là những bản phát hành đầu tiên có [kho CA được cập nhật](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases) cho sự cố xâm phạm CA trung gian eMudhra. Node.js 18 và 20 không còn được hỗ trợ, và Node.js 23 và 25 không được hỗ trợ. CI bao gồm Node.js 22, 24 và 26.

## Component test {#component-tests}

Browser runner vẫn chạy trên Chrome 90, Edge 90, Firefox 90 và Safari 14.1 trở lên. Xem [Hỗ trợ trình duyệt](/docs/component-testing#browser-support).

Mã được truyền cho `browser.execute` vẫn ở mức ES2021, để có thể chạy trên các trình duyệt cũ hơn đang được test. Mức tối thiểu đó không thay đổi.

## Mocha {#mocha}

`@wdio/mocha-framework` và `@wdio/browser-runner` phụ thuộc vào [Mocha 12](https://mochajs.org/blog/mocha-12-stable/). Mocha 12 cần Node.js `^20.19.0 || >=22.12.0`, đã được bao gồm bởi mức tối thiểu Node.js 22.23.4 của v10.

```diff
- mochaOpts: { compilers: ['ts:ts-node/register'] }
+ mochaOpts: { require: ['ts-node/register'] }
```

`mochaOpts.compilers` đã bị loại bỏ. Mocha đã gỡ cờ `--compilers` vốn bị deprecated từ lâu, nên các ánh xạ compiler còn sót lại sẽ bị bỏ qua. Hãy nạp transpiler hoặc các tệp thiết lập khác bằng `mochaOpts.require`.

WebdriverIO tuân theo timeout của Mocha: `this.timeout()` trong một test hoặc hook, và `mochaOpts.timeout: 0`, giúp tắt timeout. Trong v9, WebdriverIO bỏ qua `this.timeout()` trong một test, và từ 9.22 `mochaOpts.timeout: 0` làm mọi test thất bại ("Timeout after -3ms"). Đối số `retry` của WebdriverIO không chạy lại test sau khi timeout. Xem [Timeout của Mocha và các hook của WebdriverIO](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks), cũng áp dụng cho `mochaOpts.parallelMode`. Mới trong v10: [test song song trong một tệp spec](./ParallelTests.md) với `mochaOpts.parallelMode` hoặc `cucumberOpts.parallelMode`, và [`@wdio/vitest-framework`](./VitestFramework.md) để chạy spec Vitest với `framework: 'vitest'`.

`failHookAffectedTests` mặc định là `true`. Một hook `before` hoặc `beforeEach` thất bại sẽ làm thất bại các test mà hook đó đã bỏ qua. Đặt `mochaOpts.failHookAffectedTests` thành `false` để chỉ báo cáo hook.

Tiêu đề của hook chứa mô tả hoặc tên của hàm hook, giống như Mocha: `"before each" hook: login for "my test"` cho `beforeEach('login', fn)` hoặc `beforeEach(function login () {})`, hoặc không có tên cho một hook ẩn danh: `"before each" hook for "my test"`. Trong v9, nó chứa `wrappedHook`, tên của wrapper WebdriverIO. Bạn thấy tiêu đề này trong lỗi của một test bị bỏ qua do hook thất bại, và trong tên của các hook cấp gốc, ví dụ trong Allure.

Sử dụng `expect-webdriverio` 8, xem [expect-webdriverio 8](#expect-webdriverio-8). Mocha có thể nạp package đó hai lần trong một tiến trình; nó chia sẻ trạng thái assertion giữa các bản sao đó ([expect-webdriverio#2221](https://github.com/webdriverio/expect-webdriverio/pull/2221)).

Các thay đổi của Mocha 12 có thể lộ ra qua `mochaOpts`:

- `grep` chấp nhận các cờ RegExp hiện đại.
- `ui` vẫn là `bdd`, `tdd`, `qunit` hoặc `exports`. Các interface tùy chỉnh nên giữ hậu tố `*-bdd`, `*-tdd` hoặc `*-qunit`.
- `parallel` vẫn chưa được hỗ trợ. WDIO quản lý việc chạy song song spec; worker pool của Mocha sẽ báo lỗi nếu bạn bật nó.

Mocha 12 ưu tiên ESM (`"type": "module"`). `require('mocha')` theo cách lập trình vẫn hoạt động trên Node 22 nhờ `require(esm)`. WDIO Mocha CLI (`wdio run … --mochaOpts.*`) không thay đổi; CLI riêng của Mocha giờ dùng `util.parseArgs` thay vì yargs.

## Cucumber {#cucumber}

`@wdio/cucumber-framework` phụ thuộc vào [`@cucumber/cucumber` 13](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300).

Cucumber 13 yêu cầu Node.js 22, 24 hoặc 26 trở lên. Nó không chạy trên Node.js 20, 23 hoặc 25. Package framework khai báo phạm vi của v10, vốn cũng loại trừ Node.js 23 và 25.

```diff
- cucumberOpts: { tagExpression: '@smoke' }
+ cucumberOpts: { tags: '@smoke' }
```

`tagExpression` không có alias. Đặt nó sẽ ném lỗi, để một bộ lọc sót lại không thể âm thầm chạy mọi scenario.

Cucumber 13 không còn export `Cli`. Các lần chạy theo cách lập trình đi qua `runCucumber` từ `@cucumber/cucumber/api`, đây là thứ adapter vốn đã dùng.

Các thay đổi không tương thích khác của Cucumber 13 (đường dẫn formatter mơ hồ, worker song song, `BeforeAll` / `AfterAll`) được mô tả trong [hướng dẫn nâng cấp của Cucumber](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300).

### `strict` và profile {#strict-and-profiles}

`cucumberOpts.strict` mặc định là `true`, như trong Cucumber: một step đang chờ (pending) làm lần chạy thất bại, và các reporter vẫn hiển thị step đó là pending. Đặt `strict: false` để giữ hành vi của v9.

Các giá trị trong một profile hoặc tệp cấu hình Cucumber được sử dụng: tệp trong `cucumberOpts.file`, hoặc, nếu không có, tệp mặc định của Cucumber trong thư mục làm việc (`cucumber.js`, `.cjs`, `.mjs`, `.json`, `.yaml` hoặc `.yml`). Một giá trị trong `cucumberOpts` được ưu tiên hơn profile; trước đây, các giá trị mặc định của WebdriverIO (ví dụ `retry: 0`) cũng được ưu tiên, nên một profile chỉ có thể đặt vài tùy chọn. Các danh sách `require` và `import` của profile cũng được nạp, cùng với các danh sách trong `cucumberOpts`. `paths`, `requireModule` và `loader` của profile không được dùng, và worker ghi một cảnh báo: hãy dùng `specs` và `cucumberOpts.requireModule` (WebdriverIO có loader TypeScript riêng). Một thư mục trong `require` hoặc `import` của profile cũng không được nạp, kèm một cảnh báo: hãy dùng glob như `features/support/**/*.js`. Xóa tệp cấu hình Cucumber mà bạn không dùng, hoặc đặt `cucumberOpts.file: false`.

### Hook `BeforeAll` và `AfterAll` {#beforeall-and-afterall-hooks}

Một `BeforeAll` / `AfterAll` của Cucumber giờ được báo cáo là hook của feature, dù thành công hay thất bại (trước đây, một hook thất bại không xuất hiện trong báo cáo nào). Các lệnh trình duyệt và log console trong thân của nó thuộc về hook: trước đây, những thứ của `AfterAll` nằm ở step cuối cùng của scenario cuối cùng. Allure hiển thị mỗi hook như một fixture của feature (đặt `disableMochaHooks: true` để ẩn các hook thành công), và `@wdio/json-reporter` liệt kê nó trong `hooks` của feature. Các hook `beforeFeature` / `afterFeature` riêng của WebdriverIO không được báo cáo.

### uid của feature {#feature-uid}

uid của một feature Cucumber là đường dẫn của tệp feature tính từ `rootDir`, không phải tên tệp: `features/admin/login.feature:1:1` thay vì `login.feature:1:1`. Hai tệp feature trùng tên ở các thư mục khác nhau không còn dùng chung một uid. `parent` và `fullTitle` của một scenario dùng uid này. `%`, `:` và `#` trong đường dẫn được mã hóa thành `%25`, `%3A` và `%23`, nên `uid.split(':')[1]` vẫn là dòng và `#` chỉ bắt đầu một số thứ tự phần. Trong các spec được nhóm với thứ tự ngẫu nhiên, một feature bắt đầu lại có uid suite là `<uid>#2`.

Với `scenarioLevelReporter: true`, `historyId` của Allure đến từ `fullTitle`, nên lịch sử Allure của mỗi scenario bắt đầu lại với thay đổi này. Nó cũng bắt đầu lại khi `rootDir` hoặc đường dẫn của tệp feature thay đổi. Để giữ một lịch sử chung cho các tệp cấu hình ở các thư mục khác nhau, hãy đặt cùng một `rootDir` trong mỗi tệp.

## Jasmine {#jasmine}

`@wdio/jasmine-framework` phụ thuộc vào [Jasmine 6](https://jasmine.github.io/upgrade-guides/6.0). Jasmine 6 được test trên Node.js 20, 22 và 24. Mức tối thiểu Node.js 22.23.4 của v10 đã nằm trong phạm vi đó.

`jasmineNodeOpts` đã bị loại bỏ. Cấu hình Jasmine bằng `jasmineOpts`. Đặt `jasmineNodeOpts` sẽ ném lỗi:

```text
The option "jasmineNodeOpts" was removed in WebdriverIO v10. Use "jasmineOpts" instead.
```

```diff
- jasmineNodeOpts: { defaultTimeoutInterval: 60000 }
+ jasmineOpts: { defaultTimeoutInterval: 60000 }
```

`jasmineOpts.failFast` không còn được đọc. Hãy dùng `jasmineOpts.stopOnSpecFailure`. Một `failFast` sót lại sẽ không dừng suite. `failFast` của Cucumber là một tùy chọn khác và vẫn hoạt động.

```diff
- jasmineOpts: { failFast: true }
+ jasmineOpts: { stopOnSpecFailure: true }
```

`jasmineOpts.stopSpecOnExpectationFailure` đã bị loại bỏ. Hãy dùng `jasmineOpts.oneFailurePerSpec`. Đặt khóa cũ sẽ ném lỗi:

```text
The option "jasmineOpts.stopSpecOnExpectationFailure" was removed in WebdriverIO v10. Use "jasmineOpts.oneFailurePerSpec" instead.
```

```diff
- jasmineOpts: { stopSpecOnExpectationFailure: true }
+ jasmineOpts: { oneFailurePerSpec: true }
```

Các matcher đồng bộ của Jasmine lại là đồng bộ. Trong v9, `expect` toàn cục là `expectAsync` của Jasmine, nên `expect(1).toBe(1)` trả về một promise. Trong v10, các matcher có sẵn của Jasmine và các matcher bạn thêm bằng `jasmine.addMatchers` trả về `undefined`. Các matcher của WebdriverIO, matcher bất đồng bộ của Jasmine và các matcher từ `jasmine.addAsyncMatchers` vẫn trả về promise, nên hãy tiếp tục `await` chúng. Bạn không cần đổi `await expect($('#logo')).toBeDisplayed()` sang `expectAsync()`: `expect` toàn cục tự chuyển các matcher của WebdriverIO sang `expectAsync` cho bạn. `await expect(1).toBe(1)` vẫn tiếp tục hoạt động.

Một assertion đồng bộ thất bại mà không có `await` giờ làm spec thất bại. Trong v9, nó là một promise bị reject: nếu không có gì await nó, spec có thể thành công, chỉ để lại một unhandled rejection trong log. Sau khi nâng cấp, hãy xem các spec bắt đầu thất bại. Chúng đã có một lỗi ẩn trong v9, và cách sửa nằm trong test hoặc trong ứng dụng, không phải trong lời gọi `expect`:

```js
it('saves the form', async () => {
    const onSave = jasmine.createSpy('onSave')
    await submitForm(onSave)
    // v9: vẫn thành công ngay cả khi `onSave` không được gọi
    // v10: thất bại khi `onSave` không được gọi
    expect(onSave).toHaveBeenCalled()
})
```

Kết quả của một matcher đồng bộ giờ là `undefined`, nên `.then()` hoặc `.catch()` trên nó sẽ ném `TypeError`:

```diff
- expect(total).toBe(3).then(() => log('ok'))
+ expect(total).toBe(3)
+ log('ok')
```

Các ảnh hưởng khác của thay đổi này:

- `oneFailurePerSpec` giờ dừng spec ở assertion thất bại đầu tiên: ngay lập tức với matcher đồng bộ, và khi promise hoàn tất với matcher bất đồng bộ được await.
- Các matcher spy của Jasmine hoạt động mà không cần `await`. Trong v9, `toHaveBeenCalled`, `toHaveSpyInteractions` và `toHaveNoOtherSpyInteractions` thất bại với "Does not take arguments", và một spy chưa được gọi vẫn thành công nếu không có `await`.
- `jasmine.addMatchers` không còn bị thay thế, nên Jasmine không còn hiển thị cảnh báo "Monkey patching detected".

Một `afterAll` thất bại giờ làm lần chạy thất bại. Trong v9, reporter hiển thị hook thất bại, nhưng lần chạy vẫn thành công. Một tệp spec bắt đầu thất bại theo cách này đã có một lỗi ẩn trong v9: hãy sửa hook.

`toHaveSize` có hai nghĩa. Trên một giá trị WebdriverIO, nó là matcher của WebdriverIO và kiểm tra kích thước của phần tử: một phần tử, một mảng phần tử (bao gồm kết quả của `$$().filter()`), một `Element[]`, một phần tử multi-remote, một browser, một browsing context, một mock, wrapper `some()`, hoặc một promise như `$()` dạng chainable. Trên bất kỳ giá trị nào khác, nó là matcher của Jasmine và kiểm tra độ dài. Trong v9, matcher của Jasmine luôn chạy.

```js
expect([1, 2]).toHaveSize(2)                                   // Jasmine, đồng bộ
await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO, bất đồng bộ
```

Các kiểu cũng theo cùng quy tắc. `@wdio/jasmine-framework` giờ định kiểu `expect` toàn cục với các matcher của Jasmine, cộng với các matcher của WebdriverIO và matcher bất đồng bộ của Jasmine, vốn trả về promise. Hãy xóa `expect-webdriverio/jasmine-wdio-expect-async` khỏi `types` trong `tsconfig.json`, vì nó định kiểu mọi matcher là bất đồng bộ. Thêm `jasmine` nếu chưa có:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "types": ["node", "@wdio/globals/types", "expect-webdriverio/jasmine-wdio-expect-async", "@wdio/jasmine-framework"]
+        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
     }
 }
```

`expect.oneOf()` và `expect.multiRemote()` giờ cũng hoạt động trong các spec Jasmine. Trước đây, chúng không có trên `expect` của Jasmine lúc runtime.

## expect-webdriverio 8 {#expect-webdriverio-8}

`@wdio/globals`, `@wdio/runner` và `@wdio/browser-runner` yêu cầu `expect-webdriverio` 8 làm peer dependency. Trong v9, đó là `expect-webdriverio` 5, 6 hoặc 7. Nếu `package.json` của bạn liệt kê `expect-webdriverio`, hãy cập nhật nó lên phiên bản 8 trong cùng thay đổi với các package `@wdio/*`.

`expect-webdriverio` 8 có những thay đổi không tương thích riêng. [Hướng dẫn di chuyển từ v7 lên v8](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v7-to-v8) của nó liệt kê từng thay đổi và cách thay thế. Nếu đang từ `expect-webdriverio` 5 hoặc 6, hãy đọc thêm [hướng dẫn di chuyển từ v5 lên v6](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v5-to-v6): phiên bản 8 gỡ bỏ các API mà 5.6.9 đến 6.0.0 đã đánh dấu deprecated. Phiên bản 7 không có hướng dẫn di chuyển. Nó bổ sung hỗ trợ multi-remote, và `toMatchSnapshot()` cùng `toMatchInlineSnapshot()` trên `$$()` giờ lưu `outerHTML` của từng phần tử: hãy cập nhật các snapshot đó. Những thay đổi sau có khả năng ảnh hưởng đến bộ test nhiều nhất:

- `toHaveText` trên `$$()` so sánh các phần tử theo từng chỉ số. Một mảng kỳ vọng theo thứ tự khác với trang sẽ thất bại. Hãy dùng thứ tự của trang, `expect.oneOf()` hoặc `expect.arrayContaining()`.
- Một mảng giá trị kỳ vọng trên một phần tử đơn sẽ làm thất bại `toHaveText`, `toHaveHTML`, `toHaveComputedLabel`, `toHaveComputedRole` và `toHaveElementClass`. Hãy dùng `expect.oneOf()`. Với `toHaveElementClass`, một mảng có nghĩa là "có bất kỳ class nào trong số này": hãy dùng `expect.oneOf()`, hoặc một assertion cho mỗi class khi phần tử phải có tất cả chúng.
- Một matcher danh sách (`expect.arrayContaining()`, `expect.arrayOf()`) trên một phần tử đơn, hoặc với `some()`, sẽ ném lỗi. Trên `$$()`, nó so sánh giá trị của tất cả các phần tử cùng lúc.
- Một thuộc tính (attribute hoặc property) không tồn tại không bao giờ khớp, kể cả với matcher chấp nhận không có giá trị, như `expect.not.stringContaining()`.
- `URL`, `Set`, `Map` và các giá trị nhị phân được so sánh theo nội dung. Một assertion từng thành công do nhầm lẫn giờ có thể thất bại.
- Các kiểu trợ giúp không còn là toàn cục. Một tệp dùng `Test`, `TestResult`, `Scenario` hoặc `WdioCustomMatchers` mà không import sẽ thất bại với `Cannot find name`: hãy dùng `Frameworks.Test`, `Frameworks.TestResult` và `Frameworks.Scenario` từ `@wdio/types`, và `ExpectWebdriverIO.Matchers`.
- `setFeatureFlags()` và tùy chọn `featureFlags` đã bị loại bỏ.
- Các API deprecated sau đã bị loại bỏ: `setOptions` (dùng `setDefaultOptions`), `getConfig` (dùng `getDefaultOptions`), `matchers` (dùng `wdioCustomMatchers`), `toHaveAttr` (dùng `toHaveAttribute`), `toHaveClass` (dùng `toHaveElementClass`), `toBeRequestedWithResponse()` (dùng `toBeRequestedWith({ response })`), và `expect-webdriverio/types` (dùng `expect-webdriverio/expect-global`).
- Các hook `beforeAssertion` và `afterAssertion` nhận tên của alias mà test đã gọi, với `toBeExisting`, `toBePresent`, `toHaveLink`, `toHaveValue` và `toBeRequested`. Trong v9, chúng nhận tên của matcher đứng sau alias, ví dụ `toExist` cho `toBeExisting`.
- Trên một browser multi-remote, hãy truyền kết quả của `$$()` cho `expect`. Một mảng thông thường như `[...elements]` hoặc `Array.from(elements)` không được nhận diện là các phần tử, và assertion sẽ thất bại.

Trên một browser multi-remote, một assertion kiểm tra mọi instance, và `expect.multiRemote()` cho một giá trị kỳ vọng cho mỗi instance. Xem [Assertion multi-remote](/docs/multiremote#assertions).

`autoAssertOnTestEnd: false` giờ có hiệu lực. v9 bỏ qua nó, nên các lỗi soft assertion luôn làm test thất bại. Nếu bạn đặt tùy chọn này, hãy gọi `expect.assertSoftFailures()` trong các test, hoặc xóa tùy chọn: nếu không, một lỗi soft assertion sẽ không còn làm test thất bại.

## Các package driver {#driver-packages}

WebdriverIO v10 khởi động Firefox, Edge và Safari bằng `geckodriver` 8, `edgedriver` 8 và `safaridriver` 3. Trong v9, nó dùng `geckodriver` và `edgedriver` 6 hoặc 7, và `safaridriver` 1 hoặc 2. WebdriverIO tự cài đặt chúng, nên bạn không cần tự liệt kê. Nếu `package.json` của bạn liệt kê một trong số chúng, hãy cập nhật nó trong cùng thay đổi với các package `@wdio/*`.

`geckodriver` và `edgedriver` nhận `@wdio/logger` làm peer dependency, nên chúng ghi log qua logger của bản cài đặt WebdriverIO của bạn. Trong v9, `geckodriver` và `edgedriver` mang theo bản sao `@wdio/logger` riêng, và bản sao thứ hai đó làm trống tệp log trong `outputDir`. Chạy `npm ls @wdio/logger`: mọi bản sao phải là phiên bản 10. Một plugin hoặc service vẫn phụ thuộc vào phiên bản 9 cũng gây ra hiệu ứng tương tự.

[Ghi chú nâng cấp driver](https://github.com/webdriverio/driver#upgrading-to-geckodriver-8-edgedriver-8-and-safaridriver-3) liệt kê mọi thay đổi. Những thay đổi sau có thể ảnh hưởng đến một dự án WebdriverIO:

- Việc tải driver dùng `HTTPS_PROXY` và `HTTP_PROXY`. Trong v9, việc tải `geckodriver` và `edgedriver` bỏ qua chúng. Nếu môi trường của bạn có đặt proxy nhưng CDN của driver phải được truy cập trực tiếp, hãy thêm host của nó vào `NO_PROXY`.
- `geckodriver` không còn đọc `GECKODRIVER_FILEPATH`. Hãy dùng `GECKODRIVER_PATH`.
- `wdio:edgedriverOptions` và `wdio:safaridriverOptions` chấp nhận `spawnOpts`, giống như `wdio:chromedriverOptions`.

## Tải trình duyệt {#browser-downloads}

Trong v9, WebdriverIO tự giải nén các tệp zip của Chrome, Chromium và Chromedriver. Trong v10, nó dùng lệnh `unzip` của hệ thống trên Linux và macOS (`tar.exe` hoặc PowerShell trên Windows). Các Docker image tối giản, như `node:24-slim`, không có lệnh này: hãy cài đặt nó, xem [Docker](/docs/docker#images-where-webdriverio-downloads-the-browser).

Trong v9, việc tải Chrome, Chromium, Firefox và Chromedriver dùng `HTTPS_PROXY` và `HTTP_PROXY`. Trong v10, chúng chỉ dùng các biến này khi `proxy-agent` được cài trong dự án của bạn, hoặc khi Node.js chạy với `NODE_USE_ENV_PROXY=1`. WebdriverIO ghi một cảnh báo khi một biến proxy được đặt nhưng việc tải sẽ bỏ qua nó. Xem [Proxy cho việc tải trình duyệt và driver](/docs/proxy#proxy-for-browser-and-driver-downloads).

## Proxy với `setGlobalDispatcher` {#proxy-with-setglobaldispatcher}

WebdriverIO v10 dùng `undici` 8. Trong v9, nó dùng `undici` 6. Nếu cấu hình của bạn gọi `setGlobalDispatcher` từ `undici` của riêng bạn, hãy cập nhật package đó lên phiên bản 8. WebdriverIO không thấy dispatcher được đặt bởi `undici` 6, hoặc `undici` 7 cũ hơn 7.27: khi đó các request của nó bỏ qua proxy đó mà không báo lỗi.

## Profile Chrome trên Windows {#chrome-profile-on-windows}

Trong v9, một worker của testrunner trên Windows cấp cho Chrome thư mục profile `wdio-chrome-<worker id>-<time>` trong `outputDir` (hoặc thư mục tạm) khi capability của bạn không đặt `--user-data-dir`. Thư mục này vẫn còn trên đĩa sau lần chạy, và hai session của cùng một worker, ví dụ các instance của một worker multi-remote, có thể nhận cùng một thư mục.

Trong v10, WebdriverIO không thêm thư mục profile nào. ChromeDriver cấp cho mỗi session một profile tạm riêng trong thư mục tạm của hệ thống, kể cả sau `reloadSession()`, giống như trên Linux và macOS. Để giữ một profile, ví dụ các crash dump `Crashpad` của nó, hãy tự đặt `--user-data-dir`. WebdriverIO không bao giờ thay đổi hay xóa nó. Hãy cấp cho mỗi session một thư mục riêng: capability trong tệp cấu hình chỉ được launcher đọc một lần, nên hãy đặt thư mục trong `beforeSession`, vốn chạy trong mỗi worker:

```js
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const config = {
    // ...
    beforeSession (config, capabilities) {
        if (!/chrom/i.test(capabilities.browserName ?? '')) {
            return
        }
        const chromeOptions = capabilities['goog:chromeOptions'] ??= {}
        if (chromeOptions.args?.some((arg) => arg.includes('user-data-dir'))) {
            return
        }
        chromeOptions.args = [...(chromeOptions.args ?? []), `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'my-profile-'))}`]
    }
}
```

Các thư mục này vẫn còn trên đĩa sau lần chạy: hãy xóa chúng khi không còn cần nữa.

Trong cấu hình multi-remote, `capabilities` có một mục cho mỗi instance: hãy làm tương tự cho mỗi `capabilities[name].capabilities`. Với capability W3C, hãy dùng `capabilities.alwaysMatch`.

## Biến toàn cục multi-remote {#multi-remote-global}

Biến toàn cục viết thường `multiremotebrowser` đã bị loại bỏ, khỏi `@wdio/globals` và cả khỏi các biến toàn cục của `eslint-plugin-wdio`. Hãy dùng `multiRemoteBrowser`.

```diff
- import { multiremotebrowser } from '@wdio/globals'
+ import { multiRemoteBrowser } from '@wdio/globals'
```

## Capability {#capabilities}

`specs` và `exclude` trong capability không còn được đọc. Hãy dùng `wdio:specs` và `wdio:exclude`.

```diff
  capabilities: [{
      browserName: 'chrome',
-     specs: ['./test/specs/chrome/**/*.js'],
-     exclude: ['./test/specs/chrome/skip.js']
+     'wdio:specs': ['./test/specs/chrome/**/*.js'],
+     'wdio:exclude': ['./test/specs/chrome/skip.js']
  }]
```

Các khóa cấu hình cấp cao nhất vẫn là `specs` và `exclude`. Một danh sách trần sót lại trên capability không chọn tệp cho capability đó. Khi đó capability dùng `specs` và `exclude` cấp cao nhất.

Các alias `tunnelIdentifier` và `parentTunnel` đã bị loại bỏ khỏi các kiểu tùy chọn Sauce Labs. Hãy dùng `tunnelName` và `tunnelOwner`.

## `--shard` {#--shard}

`--shard` đánh số bắt đầu từ 1. Trong v9, `--shard 0/4` không chạy spec nào và vẫn thành công, còn `--shard 0/1` chạy tất cả spec. Cả hai giờ đều thất bại với `the "shard.current" value has to be an integer between 1 and "shard.total"`. Một ma trận CI dùng chỉ số bắt đầu từ 0 phải dùng 1 đến 4.

## TypeScript {#typescript}

Các kiểu `Element`, `MultiRemoteBrowser` và `MultiRemoteElement` được export bởi `webdriverio` đã bị loại bỏ. Hãy dùng namespace toàn cục `WebdriverIO`.

```diff
- import type { Element } from 'webdriverio'
- const elem: Element = await $('#foo')
+ const elem: WebdriverIO.Element = await $('#foo')
```

`ChainablePromiseElement` giờ khai báo `then`, và `ChainablePromiseArray` khai báo `then`, `catch` và `finally`. Các kiểu chainable mô tả giá trị trước khi `await`. Chúng không còn khớp với giá trị đã được await:

```ts
let elem: ChainablePromiseElement
elem = await $('h1')
// TS2741: Property 'then' is missing in type 'Element' but required in type 'ChainablePromiseElement'.

let elems: ChainablePromiseArray
elems = await $$('li')
// TS2322: Type 'ElementArray' is not assignable to type 'ChainablePromiseArray'.
```

Hãy định kiểu giá trị đã được await là `WebdriverIO.Element` hoặc `WebdriverIO.ElementArray`:

```diff
- let elem: ChainablePromiseElement = await $('h1')
- let elems: ChainablePromiseArray = await $$('li')
+ let elem: WebdriverIO.Element = await $('h1')
+ let elems: WebdriverIO.ElementArray = await $$('li')
```

Cả hai kiểu chainable giờ đều khớp `T extends PromiseLike<unknown>`. Một conditional type kiểm tra `PromiseLike` sẽ đi vào nhánh khác cho `$()` và `$$()` so với v9. Ví dụ, `Awaited<ChainablePromiseElement>` giờ là `WebdriverIO.Element`, và `Awaited<ChainablePromiseArray>` là `WebdriverIO.ElementArray`.

Các thuộc tính của một `$$()` chưa được await đã đổi kiểu. Chúng có sẵn ngay lập tức, trước khi truy vấn được resolve, nên hãy đọc chúng mà không cần `await` hay `.then()`:

| Thuộc tính | v9 | v10 |
|---|---|---|
| `selector` | `Promise<Selector>` | `Selector \| undefined` |
| `parent` | `Promise<...>` | phần tử cha, không phải promise (xem bên dưới) |
| `foundWith` | không có | lệnh đã tìm ra danh sách, ví dụ `$$` hoặc `custom$$` |
| `props` | không có | các đối số bổ sung của lệnh đó |

```diff
- const selector = await $$('li').selector
+ const selector = $$('li').selector
```

Trên một truy vấn xâu chuỗi như `$('form').$$('input')`, `parent` là `$('form')` dạng chainable cho đến khi danh sách được resolve, và là phần tử đã resolve sau đó. Hãy await danh sách trước khi bạn dùng `parent` như một phần tử.

Lúc runtime, `filter()`, `filterSeries()` và `slice()` trên một danh sách `$$()` trả về một danh sách phần tử, không phải một mảng thông thường. Kết quả giữ `selector`, `foundWith`, `parent` và `props` của danh sách nguồn. Trong v9, `filter()` trả về một mảng thông thường không có các thuộc tính này. Các kiểu chưa thể hiện điều này: `filter()` và `filterSeries()` được khai báo trả về `Promise<WebdriverIO.Element[]>`, và `slice()` trả về `WebdriverIO.Element[]`, nên TypeScript báo lỗi khi bạn đọc các thuộc tính này trên kết quả.

WebdriverIO không chạy lại truy vấn cho chính danh sách dẫn xuất: một chỉ số vượt quá cuối danh sách không chờ thêm kết quả khớp, và nó không bao giờ trả về một phần tử mà bộ lọc đã loại trừ. Các thành viên của nó vẫn là các phần tử của truy vấn nguồn, với `selector` và `index` ban đầu. Nếu một thành viên trở nên stale, WebdriverIO lấy lại nó từ truy vấn nguồn tại chỉ số đó, có thể là một phần tử khác nếu trang đã thay đổi. Mã chạy lại truy vấn của một danh sách từ các thuộc tính của danh sách, ví dụ `parent[foundWith](selector, ...props)`, sẽ nhận danh sách đầy đủ, không phải danh sách đã lọc.

Các package được phát hành đặt `typeScriptVersion` là 6.0.3, khớp với phiên bản TypeScript mà repository này dùng để biên dịch.

`browser.mock()` chấp nhận `URLPattern` của `urlpattern-polyfill` và `URLPattern` gốc (toàn cục trong Node.js 24, và được định kiểu bởi thư viện `dom` của TypeScript 6).

TypeScript 6 đánh dấu deprecated `"moduleResolution": "node"` và `"baseUrl"`, và đặt `strict` làm mặc định. `create-wdio` giờ sinh ra `"moduleResolution": "bundler"` cho các dự án ESM và `"NodeNext"` cho các dự án CommonJS. Nếu bạn cập nhật TypeScript trong một dự án có sẵn, hãy thay đổi các tùy chọn này trong `tsconfig.json`.

Với một dự án ESM:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
+        "moduleResolution": "bundler",
         "module": "ESNext"
     }
 }
```

Với một dự án CommonJS, hãy dùng `NodeNext` cho cả hai tùy chọn, như `create-wdio` làm:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
-        "module": "CommonJS"
+        "moduleResolution": "NodeNext",
+        "module": "NodeNext"
     }
 }
```

TypeScript 6 cũng đổi giá trị mặc định của `types` thành `[]`, nên nó không còn nạp mọi package `@types/*` đã cài. Nếu `tsconfig.json` của bạn không có danh sách `types`, các biến toàn cục như `describe` và `it` của Mocha sẽ thất bại với `Cannot find name`. Hãy liệt kê các package kiểu mà test của bạn dùng, như `create-wdio` làm. Ví dụ, với Mocha:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
+        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
     }
 }
```

`npm create wdio@latest` ghi `compilerOptions.target` và `compilerOptions.lib` là `es2024`. Việc kiểm tra kiểu cho tệp đó cần TypeScript 5.7 trở lên. `tsx`, công cụ chạy cấu hình và các test, không kiểm tra kiểu, nên một compiler cũ hơn chỉ ảnh hưởng khi bạn tự chạy `tsc`.

Một `tsconfig.json` có sẵn sẽ không bị viết lại. Một cấu hình được sinh ra mà kế thừa từ cấu hình khác sẽ giữ `target` và `lib` của cấu hình cha.

Trong hook `afterAssertion`, kiểu của `params.result` giờ là `{ pass, message }`, đúng như các matcher cung cấp. Trong v9, kiểu là `{ result, message }`, nhưng `params.result.result` luôn là `undefined` lúc runtime. Hãy đọc `params.result.pass`:

```diff
  afterAssertion (params) {
-     console.log(params.matcherName, params.result.result)
+     console.log(params.matcherName, params.result.pass)
  }
```

`pass` là `true` khi giá trị khớp với giá trị kỳ vọng, kể cả với `.not`. Do đó với `.not`, assertion thành công khi `pass` là `false`. Hook không cho biết test có dùng `.not` hay không.

## Hook của lệnh {#command-hooks}

Một lệnh trên phần tử chạy các hook `beforeCommand` và `afterCommand` một lần, với các đối số của lệnh. Trong v9, nó chạy chúng 2 hoặc 3 lần, và lần gọi đầu tiên nhận `[]` làm `args`. Một lệnh chạy bên trong một lệnh khác (ví dụ `getElementText` trong `getText`) vẫn có cặp hook riêng. Các hook không chạy cho hàm sự kiện `emit`. Một hook đếm số lệnh hoặc đo thời gian của chúng sẽ thấy mỗi lệnh một lần.

Với một lệnh trên phần tử, `beforeCommand` chạy trước khi WebdriverIO chờ phần tử, nên tại đó phần tử có thể vẫn chưa tồn tại. `afterCommand` chạy sau khi chờ và sau mọi lần thử lại, với kết quả hoặc lỗi của lần thử cuối. Một hook cần phần tử đã tìm thấy nên dùng `afterCommand`.

Một lệnh được thay đổi bằng `overwriteCommand()`, và một truy vấn xâu chuỗi trên một promise (`$('a').$('b')`), vẫn có thể chạy các hook nhiều hơn một lần.

## Reporter {#reporters}

Sự kiện `result` của trình duyệt được chuyển tới các reporter dưới dạng `client:afterCommand`. Payload đó và kiểu `AfterCommandArgs` không còn thuộc tính `name`. Hãy đọc `command` thay thế. Các lệnh tùy chỉnh vốn đã gửi `command`.

```diff
  onAfterCommand(args) {
-     console.log(args.name)
+     console.log(args.command)
  }
```

### Reporter tùy chỉnh với Cucumber {#custom-reporters-with-cucumber}

Trong một lần chạy tuần tự, Cucumber giờ gửi `test:end` sau mỗi step (hoặc mỗi scenario với `scenarioLevelReporter`), nên `onTestEnd` chạy giống như với Mocha và Jasmine. Một lần thử scenario mà Cucumber chạy lại với `scenarioLevelReporter` kết thúc bằng `onTestRetry` và không nhận `onTestEnd`. Hãy hoàn tất công việc cho một test trong `onTestEnd`, và cho một lần thử như vậy trong `onTestRetry`. Một reporter làm công việc này trong `onTestPass` hoặc `onTestFail` cũng như trong `onTestEnd`, vì Cucumber đã không gửi `onTestEnd`, giờ sẽ làm nó 2 lần.

Step thất bại trong một lần thử mà Cucumber chạy lại giờ gọi `onTestRetry`, không phải `onTestFail`. WebdriverIO xóa lần thử đó khỏi `this.counts` trước khi gọi `onSuiteRetry`. Xem [Reporter tùy chỉnh](/docs/customreporter).

### Allure {#allure}

`addEnvironment(name, value)` trên `@wdio/allure-reporter` đã bị loại bỏ. Nó không có tác dụng. Hãy đặt các dòng môi trường bằng [`reportedEnvironmentVars`](/docs/allure-reporter) trong các tùy chọn của Allure reporter.

### JSON reporter {#json-reporter}

`state.failed` chỉ đếm lần thử cuối cùng của một test được chạy lại. Trong v9, nó đếm mọi lần thử thất bại. Với `retries` của Mocha, `retry` của Cucumber cùng `scenarioLevelReporter` và `retry` của Vitest, các lần thử trước vẫn nằm trong `suites[].tests` với `state: 'failed'` và `retried: true`: hãy bỏ qua chúng khi script của bạn đếm test. Với `retry` của Cucumber ở cấp step, các lần thử trước không có trong tệp. Với Vitest, một hook của lần thử được chạy lại, và một hook có lỗi là lỗi của test của nó, không được tính vào `state.failed`.

### JUnit reporter {#junit-reporter}

Trong một lần chạy multi-remote, `classname` của một test case và thuộc tính `capabilities` nêu tên từng instance và trình duyệt của nó, ví dụ `chromeA-chrome_155_0_8059_85_mac+chromeB-chrome_155_0_8059_85_mac.a_test_case`. Trong v9, phần này để trống (`.a_test_case`). Hãy cập nhật các bộ lọc trên các giá trị này. Lịch sử test của những test này trong công cụ CI của bạn sẽ bắt đầu lại một lần.

### Cucumber JSON reporter {#cucumber-json-reporter}

`wdio-cucumberjs-json-reporter` đã được chuyển vào repository WebdriverIO thành [`@wdio/cucumberjs-json-reporter`](/docs/cucumberjs-json-reporter). Package cộng đồng chỉ dành cho v9: nó cài `@wdio/reporter` 9 và `@wdio/logger` 9.

```sh
npm uninstall wdio-cucumberjs-json-reporter
npm install @wdio/cucumberjs-json-reporter --save-dev
```

`reporters: ['cucumberjs-json']` giữ nguyên: WebdriverIO nạp `@wdio/cucumberjs-json-reporter` cho tên đó. Hãy thay thế các import trong tệp step của bạn:

```diff
- import cucumberJson from 'wdio-cucumberjs-json-reporter'
+ import cucumberJson from '@wdio/cucumberjs-json-reporter'
```

Các tùy chọn giữ nguyên. Các tệp JSON tuân theo định dạng Cucumber JSON chặt chẽ hơn. Hãy kiểm tra các công cụ và script đọc chúng:

- `id` của scenario là `<feature id>;<scenario id>`, và `<feature id>;<rule id>;<scenario id>` cho một scenario trong `Rule:`, như trong định dạng Cucumber JSON. Trước đây, các phần không có dấu phân cách.
- `id` của feature giữ các ký tự như `:` và `/` (chỉ khoảng trắng trở thành `-`), như trong định dạng Cucumber JSON. Tên các tệp JSON không thay đổi, nhưng một phần feature dài hơn 200 byte (ví dụ nhiều ký tự không phải ASCII) sẽ bị cắt và kết thúc bằng một hash (Linux cho phép 255 byte trong tên tệp), và một tên thiết bị Windows như `con` sẽ bắt đầu bằng `_`.
- `keyword` của feature và scenario là các từ khóa của tệp, ví dụ `Scenario Outline` hoặc `Fonctionnalité`, như trong định dạng Cucumber JSON. Trước đây, chúng luôn là `Feature` và `Scenario`.
- Scenario và step có `line`.
- Tag là `{ name, line }`, như trong định dạng Cucumber JSON; các tag của một scenario nhận dòng của tệp feature. Trước đây, chúng là các đối tượng nội bộ của Cucumber với `location`, `id` hoặc `astNodeId` (ngẫu nhiên ở mỗi lần chạy), và các tag của một scenario không có dòng.
- Hook là các step với `hidden: true` và không có `name`. Trước đây, một hook có `name` rỗng.
- Một đối số doc string là `{ content, line }`. Trước đây, nó là văn bản của doc string.
- Một hook mà Cucumber bỏ qua (sau một hook thất bại, hoặc một hook trả về `'skipped'`) có trạng thái `skipped`, và một hook trả về `'pending'` có trạng thái `pending`, như trong định dạng Cucumber JSON. Trước đây, chúng là `passed`.
- Trạng thái của một step mơ hồ là `ambiguous`, như trong định dạng Cucumber JSON, và `error_message` của nó liệt kê các định nghĩa step khớp. Trước đây, nó là `skipped` không kèm lý do, hoặc `failed` với `cucumberOpts.failAmbiguousDefinitions`.
- Trạng thái của một step chưa được định nghĩa là `undefined`. Trước đây, nó là `failed`, hoặc `pending` với `cucumberOpts.ignoreUndefinedDefinitions`.
- Một scenario mà Cucumber chạy lại (`cucumberOpts.retry`) chỉ có các step của lần thử cuối. Trước đây, nó có các step của mọi lần thử.
- Với `cucumberOpts.tagsInTitle`, tên feature và scenario, các id và tên tệp không có tag.
- Khi một worker chạy nhiều tệp feature (spec được nhóm), reporter ghi một tệp cho mỗi feature. Trước đây, mọi scenario đều nằm trong tệp của feature đầu tiên.
- Trong một session multi-remote, metadata đến từ instance đầu tiên.

Những thứ sau trước đây bị thiếu hoặc sai: các step `*`, từ khóa của step `But`, các tệp đính kèm từ hook `before` của WebdriverIO, một đối tượng được đính kèm dưới dạng `text/plain` (nó là văn bản JSON, không phải `[object Object]`), và một chuỗi JSON được đính kèm dưới dạng `application/json` (nó được giữ nguyên, không bị mã hóa lần thứ hai). Các từ khóa step tuân theo header `# language:` của tệp feature, sau đó là `cucumberOpts.language` (tùy chọn `language` của reporter chỉ khi `cucumberOpts.language` không được đặt). Với `cucumberOpts.scenarioLevelReporter: true`, reporter không ghi tệp nào và ghi một cảnh báo: định dạng này cần các step.

### Video reporter {#video-reporter}

`wdio-video-reporter` đã được chuyển vào repository WebdriverIO thành [`@wdio/video-reporter`](/docs/video-reporter). Package cộng đồng chỉ dành cho v9: nó cài `@wdio/reporter` 9 và `@wdio/logger` 9.

```sh
npm uninstall wdio-video-reporter
npm install @wdio/video-reporter --save-dev
```

Package cộng đồng tự cài ffmpeg. `@wdio/video-reporter` thì không: hãy [cài ffmpeg](/docs/video-reporter#install-ffmpeg) trên mỗi máy chạy test, kể cả trong CI và các Docker image, hoặc đặt tùy chọn `ffmpegPath` hoặc biến môi trường `FFMPEG_PATH`. Nếu không có ffmpeg, reporter ghi một cảnh báo và không tạo video.

```sh
brew install ffmpeg                                         # macOS
sudo apt-get update && sudo apt-get install -y ffmpeg       # Ubuntu, Debian
winget install --id Gyan.FFmpeg -e                          # Windows
```

`reporters: ['video']` giữ nguyên: WebdriverIO nạp `@wdio/video-reporter` cho tên đó. Hãy thay thế các import từ `wdio-video-reporter` bằng `@wdio/video-reporter`. Các tùy chọn giữ nguyên, với những thay đổi sau:

- `snapshotCommands` dùng phần cuối của các endpoint W3C WebDriver. Giá trị mặc định cũ cũng liệt kê các tên JSON Wire Protocol như `buttonup`, `moveto`, `keys` hoặc `accept_alert`. Các tên này không bao giờ khớp với một lệnh v10. Hãy dùng các tên trong [danh sách mặc định](/docs/video-reporter#snapshotcommands), ví dụ `actions`, `value` hoặc `accept`.
- Trong một session WebDriver BiDi, reporter cũng chụp một khung hình sau `url`, `back`, `forward`, `refresh` và `actions`.
- Trong một session WebDriver BiDi, reporter chụp các khung hình bằng WebDriver BiDi, và lệnh tiếp theo chờ khung hình của lệnh trước đó (khoảng 50 đến 70 ms trong Chrome), để mỗi khung hình hiển thị trang của lệnh tương ứng. Trước đây, trong Chrome, một ảnh chụp màn hình vào đầu một lần điều hướng WebDriver BiDi có thể khiến test chờ 10 giây.
- Trong một session multi-remote, chỉ các lệnh của instance đầu tiên mới chụp khung hình. Trước đây, các lệnh của mỗi instance chụp một khung hình của instance đầu tiên.
- Một lệnh `GET` chỉ đọc trang, nên nó không tạo khung hình, trừ khi có `recordAllActions`. Trước đây, `getUrl`, `getSize` hoặc `getValue` tạo một khung hình, vì phần cuối của endpoint của chúng (`url`, `rect`, `value`) nằm trong `snapshotCommands`.
- Ngày tháng trong tên tệp video là `YYYY-MM-DD--HH-MM-SS-mmm` trên mọi máy. Trước đây, nó dùng locale của máy.
- `videoFormat` chấp nhận `webm` (mặc định) và `mp4`. Trước đây, `videoFormat: 'default'` tạo video mp4; giờ nó ghi một cảnh báo và tạo video webm. Hãy dùng `videoFormat: 'mp4'`.
- Với Allure reporter, một test không có video không còn nhận tệp đính kèm video rỗng.

### HTML reporter {#html-reporter}

`wdio-html-nice-reporter` đã được chuyển vào repository WebdriverIO thành [`@wdio/html-reporter`](/docs/html-reporter). Package cũ chỉ dành cho v9.

```sh
npm uninstall wdio-html-nice-reporter
npm install @wdio/html-reporter --save-dev
```

Tên reporter là `html`. Hãy đổi tên trong `reporters` và các import:

```diff
- import { ReportAggregator } from 'wdio-html-nice-reporter'
+ import { ReportAggregator } from '@wdio/html-reporter'

  reporters: [
-     ['html-nice', { outputDir: './reports/html-reports/' }]
+     ['html', { outputDir: './reports/html-reports/' }]
  ]
```

Các tùy chọn giữ nguyên. Cũng hãy thay đổi những điều sau:

- `ReportEvents` đến từ `@wdio/html-reporter`. Các test vẫn dùng `@rpii/wdio-report-events` vẫn hoạt động, vì cả hai gửi cùng các sự kiện.
- Script dòng lệnh là `node_modules/@wdio/html-reporter/build/makeReport.js`. Trước đây nó là `node_modules/wdio-html-nice-reporter/lib/makeReport.js`.
- Với Cucumber, báo cáo đếm scenario, không phải step, và chỉ đếm lần thử cuối của một scenario được chạy lại.
- Script `makeReport.js` kết thúc với mã thoát 1 khi nó không tạo được báo cáo hoàn chỉnh, nên một bước CI giờ có thể thất bại. Trước đây, nó luôn kết thúc với 0. Giờ nó dùng đối số thư mục, nhận tiêu đề báo cáo làm đối số thứ ba, và không mở trình duyệt khi `CI` được đặt.
- Các tệp JSON không chứa thông tin đăng nhập. `info` chỉ giữ các trường mà báo cáo dùng, và `info.capabilities` chỉ giữ tên của trình duyệt, nền tảng và thiết bị. Suite không có `hooksAndTests`, và `info.retry` là lần thử của tệp spec. Hãy kiểm tra các script đọc những tệp này.

## `$` là strict {#-is-strict}

`$` giờ đại diện cho __chính xác một__ phần tử. Nếu selector resolve ra nhiều hơn một phần tử, lệnh sẽ ném `StrictSelectorError` thay vì âm thầm dùng kết quả khớp đầu tiên:

```js
// v9 — nhấp vào nút đầu tiên, kể cả khi có 12 nút
await $('button').click()

// v10
await $('button').click()
// StrictSelectorError: strict mode violation: `$("button")` resolved to 12 elements, expected 1.
// Use `$$("button")` to work with all matches, `$$("button")[0]` if you explicitly want the first one,
// or narrow down the selector so it matches a single element.
```

Điều này giống với [locator của Playwright](https://playwright.dev/docs/locators#strictness). Cypress thì khác: các truy vấn của nó có thể resolve ra nhiều phần tử, và chính các lệnh hành động như [`.click()`](https://docs.cypress.io/api/commands/click#Click-all-elements-with-id-starting-with-btn) mới từ chối một subject nhiều phần tử theo mặc định. Một selector âm thầm resolve ra nhiều phần tử hầu như luôn là một lỗi tiềm ẩn: nó thành công hôm nay và tương tác với sai phần tử ngay khi ai đó thêm một nút thứ hai vào trang.

Quy tắc này áp dụng cho mọi bước của một chuỗi (`$('form').$('input')`) và cho mọi loại selector mà `$` chấp nhận — selector dạng chuỗi (kể cả những selector xuyên qua shadow DOM), hàm JS, selector mobile và tham chiếu chiến lược tùy chỉnh.

### Những gì không thay đổi {#what-did-not-change}

- `$$` vẫn trả về không hoặc nhiều phần tử.
- Các lệnh trợ giúp chuyên dụng `custom$`, `shadow$` và `react$` không strict — chúng vẫn trả về kết quả khớp đầu tiên, cũng như các phiên bản `$$` tương ứng.
- Một selector không khớp gì vẫn trả về một phần tử được resolve lười (lazy), nên `waitForExist` và [tự động chờ](/docs/autowait) hoạt động như trước.
- Truyền một tham chiếu phần tử, ví dụ `$(await browser.getActiveElement())`, luôn trỏ đến một node duy nhất và không bao giờ bị kiểm tra.

### Cách rà soát bộ test của bạn {#how-to-audit-your-suite}

Không có codemod cho việc này: chỉ bạn mới biết một kết quả khớp thứ hai là lỗi hay là có chủ ý. Hai cách thực tế:

1. __Chạy bộ test.__ Mỗi vi phạm sẽ ném lỗi kèm selector và số lượng kết quả khớp, thường là đủ để sửa ngay tại chỗ.
2. __Kiểm tra trước các selector rộng.__ Với mỗi `$(...)` chung chung trong các page object, hãy in ra số phần tử mà nó thực sự khớp:

   ```js
   console.log(await $$('button').length) // 12 → `$('button')` quá rộng
   ```

Sau đó, hoặc thu hẹp selector — lý tưởng là hướng tới một truy vấn hướng người dùng như `$('button=Submit')` hoặc `$('aria/Submit')`, xem [Selector](/docs/selectors) — hoặc nói rõ rằng bạn muốn kết quả khớp đầu tiên:

```js
await $('button[type="submit"]').click()
// ...hoặc, nếu bạn thực sự muốn phần tử đầu tiên
await $$('button')[0].click()
```

### Tắt chế độ strict {#opting-out}

Cho một truy vấn đơn lẻ:

```js
await $('button', { strict: false }).click()
```

Cho toàn bộ dự án, khôi phục hành vi của v9:

```js title="wdio.conf.js"
export const config = {
    // ...
    strictSelectors: false
}
```

Một phần tử ghi nhớ cách nó đã được truy vấn, nên việc lấy lại nó — sau một tham chiếu phần tử stale, hoặc qua `waitForExist` — giữ nguyên mức strict của lời gọi ban đầu.

:::info

Bên dưới, một `$` strict gửi request `findElements` thay vì `findElement`, vì đếm số kết quả khớp là cách duy nhất để thực thi quy tắc. Dù theo cách nào thì đây cũng chỉ là một lượt round trip, nhưng nó hiển thị với các service tùy chỉnh và các mock WebDriver dựa vào lệnh `findElement`.

:::

## Selector văn bản liên kết {#link-text-selectors}

Trong một session WebDriver BiDi, `=text` và `*=text` giờ chỉ khớp với liên kết, như trong WebDriver Classic. Trong v9, trong một session BiDi, chúng cũng khớp với các phần tử khác, ví dụ một `<button>` có văn bản đó. Selector như vậy giờ không tìm thấy phần tử nào. Với phần tử khác, hãy nêu tên thẻ hoặc dùng tên truy cập (accessible name) của nó:

```diff
- await $('=Save').click()
+ await $('button=Save').click()

- await $('*=Sav').click()
+ await $('button*=Sav').click()
```

`aria/Save` cũng hoạt động. Xem [Selector](/docs/selectors).

## Danh sách phần tử trước khi `await` {#element-lists-before-await}

Từ v10, `$$()` trả về một [`ElementArray`](/docs/api/browser/$$): một mảng thực sự mà bạn có thể `await`. Trong v9, một `$$()` chưa được await là một promise.

| `$$('li')` trước khi `await` | v9 | v10 |
| --- | --- | --- |
| `instanceof Promise` | `true` | `false` |
| `Array.isArray()` | `false` | `true` |
| `then`, `catch`, `finally` | hàm | hàm, cho đến khi danh sách được tải |

Cho đến khi danh sách được tải, `length` là một promise, và `[...list]`, `Array.from(list)` cùng `for...of` ném `Cannot synchronously iterate over an element list that has not resolved yet`.

Điều tương tự đúng với `custom$$`, `shadow$$` và `react$$`, và với `$$()` trên browser multi-remote. Một `$()` chưa được await vẫn là một promise.

`await` trả về cùng danh sách đó, đã được tải và không có `then`. Khi đó `length` là một số, và `for...of`, `[...list]` cùng `Array.from()` hoạt động. Trước khi `await`, bạn có thể dùng `for await`, một chỉ số (`$$('li')[0]`), `at()`, `slice()` và các phương thức lặp bất đồng bộ (`map`, `filter`, `forEach`, ...). Các phương thức này trả về một promise: hãy `await` kết quả của `filter()` trước khi đọc một chỉ số.

Một chỉ số vượt quá cuối của danh sách `$$(selector)` không phải là `undefined`, kể cả sau khi `await`. Nó là một phần tử chờ danh sách đạt tới chỉ số đó, giống như `$$('li')[5]` trước khi `await`: `isExisting()` trả về `false` và một lệnh như `getText()` ném `Index out of bounds`, cả hai đều sau `waitforTimeout`. Trong v9, `(await $$('li'))[5]` là `undefined`. Vì vậy `if (list[5])` luôn đúng, và `list.at(5)` không bao giờ là `undefined`. Hãy so sánh chỉ số với `length`, vốn không chờ:

```diff
  const list = await $$('li')
- if (list[5]) {
+ if (list.length > 5) {
```

Sau khi `await`, một chỉ số âm, và một danh sách từ `slice()` hoặc `filter()`, trả về `undefined` khi vượt quá cuối. Trước khi `await`, `list[i]` với chỉ số nguyên từ 0 trở lên, và `at()`, trả về một promise, vốn luôn truthy.

Mã chỉ await một giá trị khi nó là `Promise`, hoặc đọc `length` mà không `await`, sẽ không ném lỗi. Nó đọc một promise làm độ dài: `list.length > 0` và một vòng lặp như `for (let i = 0; i < list.length; i++)` thấy `false`, nhưng `if (list.length)` và `list.length !== 0` thấy `true`. Hãy luôn `await` giá trị. `await` trên một giá trị đã được tải sẽ trả về chính giá trị đó:

```diff
- if (value instanceof Promise) {
-     value = await value
- }
+ value = await value
```

```diff
- if ($$('button').length > 0) {
+ if (await $$('button').length > 0) {
```

## Chữ ký lệnh cũ {#legacy-command-signatures}

v9 vẫn chấp nhận các dạng đối số vị trí cũ và đưa ra cảnh báo. v10 chỉ chấp nhận đối tượng tùy chọn.

[Codemod](https://github.com/webdriverio/codemod) của v10 viết lại `addCommand` và `overwriteCommand` khi đối số thứ ba là boolean, `getHTML(true)` và `getHTML(false)`, và `getCookies` khi bộ lọc là một chuỗi hoặc một mảng một phần tử. Một lời gọi `getCookies` với nhiều hơn một tên sẽ được giữ nguyên, vì một bộ lọc chỉ khớp một tên.

Hãy cài codemod trước. WebdriverIO không phụ thuộc vào nó.

```sh
npm install jscodeshift @wdio/codemod
npx jscodeshift -t ./node_modules/@wdio/codemod/v10 ./e2e/
```

Dùng `--parser=tsx` cho các tệp TypeScript.

### `addCommand` và `overwriteCommand` {#addcommand-and-overwritecommand}

```diff
- browser.addCommand('myFn', fn, true)
+ browser.addCommand('myFn', fn, { attachToElement: true })

- browser.overwriteCommand('click', fn, true)
+ browser.overwriteCommand('click', fn, { attachToElement: true })
```

Một đối số thứ ba kiểu boolean là lỗi TypeScript. Lúc runtime, nó ném:

```
Passing a boolean as the third argument to `addCommand` was removed in WebdriverIO v10. Use `addCommand(name, fn, { attachToElement: true })`.
```

`proto` và `instances` thuộc về cùng đối tượng tùy chọn đó. Bỏ đối số thứ ba để gắn lệnh vào browser.

### `getCookies` {#getcookies}

Các bộ lọc dạng chuỗi và mảng chuỗi bị từ chối. Hãy truyền một [đối tượng bộ lọc cookie](https://w3c.github.io/webdriver-bidi/#type-storage-CookieFilter). Một lời gọi lọc một tên; hãy gọi lại cho tên khác.

```diff
- await browser.getCookies('session')
- await browser.getCookies(['session', 'auth'])
+ await browser.getCookies({ name: 'session' })
+ await browser.getCookies({ name: 'auth' })
```

`getCookies()` không có đối số vẫn trả về mọi cookie mà trang nhìn thấy.

### `getHTML` {#gethtml}

```diff
- await $('h1').getHTML(false)
+ await $('h1').getHTML({ includeSelectorTag: false })
```

`getHTML()` không có đối số vẫn bao gồm thẻ của chính phần tử.

### `newWindow` {#newwindow}

`windowName` và `windowFeatures` đã bị loại bỏ. Chúng chỉ áp dụng cho WebDriver Classic. Lệnh vẫn chấp nhận `type`:

```diff
- await browser.newWindow('https://webdriver.io', {
-     windowName: 'WebdriverIO window',
-     windowFeatures: 'width=420,height=230,resizable,scrollbars=yes,status=1',
- })
+ await browser.newWindow('https://webdriver.io', { type: 'window' })
```

Dùng `type: 'tab'` để mở một tab.

Trong một session WebDriver BiDi, `newWindow()` trả về [browsing context](/docs/api/browsingContext) mới và không chuyển sang nó. Trong v9, nó có chuyển. Do đó `browser.closeWindow()` sau `newWindow()` giờ đóng tab đầu tiên, không phải tab mới. Hãy chạy các lệnh cho tab mới trên context mà `newWindow()` trả về, và đóng nó bằng `closeWindow()` trên context đó:

```diff
- await browser.newWindow('https://webdriver.io', { type: 'tab' })
- console.log(await browser.getTitle())
- await browser.closeWindow()
+ const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })
+ console.log(await tab.getTitle())
+ await tab.closeWindow()
```

Trong TypeScript, kiểu kết quả là `WebdriverIO.BrowsingContext | { handle, type }`, vì một session WebDriver Classic trả về window handle. Trong một session BiDi, hãy thu hẹp kiểu: `await browser.newWindow(url, { type: 'tab' }) as WebdriverIO.BrowsingContext`.

Trình duyệt vẫn ở tab đầu tiên. Hãy xóa lời gọi `switchWindow()` dùng để quay lại tab đó: `switchWindow` ném lỗi trong một session BiDi. Xem [`switchToFrame`](#switchtoframe) để biết mô hình browsing context.

### `startActivity` {#startactivity}

Chỉ đối tượng tùy chọn được chấp nhận. `appWaitPackage`, `appWaitActivity` và `optionalIntentArguments` đã bị loại bỏ. Chúng chỉ áp dụng cho endpoint HTTP của Appium đã bị gỡ. `mobile: startActivity` không chấp nhận chúng, và truyền chúng sẽ ném lỗi.

```diff
- await browser.startActivity('com.example.app', '.MainActivity')
- await browser.startActivity({
-     appPackage: 'com.example.app',
-     appActivity: '.MainActivity',
-     appWaitPackage: 'com.example.app',
-     appWaitActivity: '.MainActivity',
-     optionalIntentArguments: '--ez extra true',
- })
+ await browser.startActivity({
+     appPackage: 'com.example.app',
+     appActivity: '.MainActivity',
+ })
```

## Các lệnh đã bị loại bỏ {#removed-commands}

`browser.throttle` và các lệnh `touchAction` đã deprecated đã bị loại bỏ.

| v9 | v10 |
| --- | --- |
| `browser.throttle('Regular3G')` | [`browser.throttleNetwork('Regular3G')`](/docs/api/browser/throttleNetwork) |
| `browser.touchAction(...)` / `element.touchAction(...)` | [Actions API](/docs/api/browser/action) với con trỏ cảm ứng, hoặc các lệnh mobile [`tap`](/docs/api/mobile/tap) và [`swipe`](/docs/api/mobile/swipe) |

Một cử chỉ chạm với Actions API:

```js
await browser.action('pointer', { parameters: { pointerType: 'touch' } })
    .move({ x: 100, y: 500 })
    .down()
    .move({ x: 100, y: 100, duration: 300 })
    .up()
    .perform()
```

## `setValue` trên input ngày, giờ, range và màu {#setvalue-on-date-time-range-and-color-inputs}

Trên một input có type `range`, `date`, `datetime-local`, `month`, `week`, `time` hoặc `color`, `setValue` giờ đặt giá trị trực tiếp và chỉ kích hoạt các sự kiện `input` và `change`. Trong v9, nó xóa input và gõ các phím, nên định dạng ngày theo locale của trình duyệt.

Hãy truyền giá trị theo định dạng của input. Một giá trị mà trình duyệt không thể phân tích sẽ ném `The browser rejected the value "<value>" for this input, which keeps its previous value.`, và một giá trị rỗng trên input range cũng vậy:

```diff
- await $('input[type="date"]').setValue('10/04/2026')
+ await $('input[type="date"]').setValue('2026-10-04')
```

Dùng `2026-10-04` cho ngày, `14:30` cho giờ, `#rrggbb` cho màu và một số cho range. Một ứng dụng hoặc test chờ các sự kiện phím trên những input này sẽ không nhận được sự kiện nào.

## `uploadFile` {#uploadfile}

`browser.uploadFile()` đã bị loại bỏ. Nó nén một tệp cục bộ và gửi tới endpoint `file` của Selenium, vốn không thuộc WebDriver hay WebDriver BiDi. Hãy đặt một file input bằng [`element.setFiles()`](/docs/api/element/setFiles).

```diff
- const remotePath = await browser.uploadFile('/path/to/file.png')
- await $('#file-upload').setValue(remotePath)
+ await $('#file-upload').setFiles('/path/to/file.png')
+ await $('#file-upload').setFiles(['/path/to/a.png', '/path/to/b.png'])
```

`setFiles` cần một session BiDi. Các đường dẫn được trình duyệt mở. Một đường dẫn tương đối được resolve dựa trên `process.cwd()`. Việc đưa tệp lên Selenium Grid không thuộc v10. Một bộ test phụ thuộc vào `uploadFile` để đẩy dữ liệu lên một node phải đặt tệp ở nơi trình duyệt có thể đọc được, rồi gọi `setFiles`.

Trên một session classic cục bộ, `element.setValue('/local/path')` vẫn gõ một đường dẫn mà trình duyệt cục bộ đã thấy được. Endpoint Selenium thô vẫn là `browser.file()` cho người dùng Grid gọi trực tiếp.

## `executeAsync` {#executeasync}

`browser.executeAsync` và `element.executeAsync` đã bị loại bỏ. Hãy truyền một hàm `async` cho [`execute`](/docs/api/browser/execute). Giá trị trả về của hàm, kể cả một promise được trả về, là kết quả của lệnh. Timeout `script` vẫn áp dụng, kể cả trong session WebDriver BiDi: một script chạy lâu hơn sẽ thất bại với lỗi `script timeout`. Với timeout `script` dài hơn [`bidiResponseTimeout`](/docs/configuration#bidiresponsetimeout) (mặc định 180 giây), hãy tăng cả hai.

```ts
const result = await browser.execute(async (a, b) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    return a + b
}, 1, 2)
```

Bỏ callback `done` của WebDriver. Một script dạng chuỗi mong đợi callback đó làm đối số cuối phải trả về một promise thay thế. Lúc runtime, `executeAsync` không phải là một hàm.

## `switchToFrame` {#switchtoframe}

`browser.switchToFrame` không còn là lệnh công khai.

Trong một session WebDriver BiDi, `switchFrame` và `switchWindow` ném lỗi. Một tab, một cửa sổ và một frame là một `WebdriverIO.BrowsingContext` mà bạn nắm giữ. `browser.url()` điều hướng context cấp cao nhất ban đầu của session và trả về nó. `browser.newWindow()` trả về context mới và không chuyển sang nó. `context.frame()` trả về một frame con. `context.parent` là frame mà bạn đã mở nó từ đó.

```ts
const page = await browser.url('https://example.com')
const other = await browser.newWindow('https://webdriver.io', { type: 'tab' })
console.log(await page.getTitle())
const frame = await page.frame('iframe')
console.log(await frame.$('h1').getText())
const pages = await browser.browsingContexts()
```

`context.url` là chuỗi URL của tài liệu. Điều hướng một context đang giữ bằng `context.navigate(url)`. Metadata tải trang từ `browser.url()` là `context.request`.

Trong một session Classic, hãy tiếp tục gọi `switchFrame` với một phần tử, hoặc `null` cho frame cấp cao nhất. Một chuỗi hoặc một hàm bị từ chối ở đó.

```diff
- await browser.switchToFrame(await $('iframe'))
- await browser.switchToFrame(null)
+ await browser.switchFrame($('iframe'))
+ await browser.switchFrame(null)
```

## `setTimeout` {#settimeout}

Khóa JSON Wire Protocol `page load` bị từ chối. Hãy dùng `pageLoad`.

```diff
- await browser.setTimeout({ 'page load': 10000 })
+ await browser.setTimeout({ pageLoad: 10000 })
```

`implicit` và `script` không thay đổi.

## Truy cập instance multi-remote {#multi-remote-instance-access}

Một browser multi-remote không còn lưu mỗi session như một thuộc tính riêng. Điều tương tự đúng với phần tử multi-remote. `getInstance` và `select` là cách bạn chỉ định một session.

```diff
- await browser.myChromeBrowser.url('https://webdriver.io')
- await (await browser.$('button')).myChromeBrowser.click()
+ await browser.getInstance('myChromeBrowser').url('https://webdriver.io')
+ await (await browser.$('button')).getInstance('myChromeBrowser').click()
```

Một augmentation TypeScript thêm `myChromeBrowser: WebdriverIO.Browser` vào `WebdriverIO.MultiRemoteBrowser` không còn khớp với thuộc tính nào lúc runtime. Hãy xóa augmentation đó và gọi `getInstance`.

Với testrunner và `injectGlobals` được bật, tên instance vẫn là một biến toàn cục (`myChromeBrowser.url(...)`). Biến toàn cục đó là session đơn lẻ. Nó không phải `browser.myChromeBrowser`.

Kết quả lệnh vẫn theo thứ tự capability: mục đầu tiên thuộc về khóa đầu tiên trong đối tượng capabilities.

`browser.$$()` trên một browser multi-remote trả về `WebdriverIO.MultiRemoteElementArray`, không phải `MultiRemoteElement[]` thông thường. Nó vẫn là một mảng, nên đọc theo chỉ số như `elements[0]` vẫn hoạt động.

Các phương thức `map`, `filter`, `forEach`, `find`, `findIndex`, `some`, `every` và `reduce` của nó là bất đồng bộ, giống như trên `WebdriverIO.ElementArray`, và trả về một promise, kể cả sau khi `await`. Điều tương tự đúng với các danh sách mà `custom$$()`, `react$$()` và `shadow$$()` trả về. Trong v9, đây là các phương thức đồng bộ của một mảng thông thường:

```diff
  const items = await browser.$$('li')
- const ids = items.map((item) => item.selector)
+ const ids = await items.map((item) => item.selector)
```

`custom$()`, `react$()` và, trên một phần tử, `shadow$()`, `nextElement()`, `previousElement()` và `parentElement()` trả về một `WebdriverIO.MultiRemoteElement`, giống như `$()`. Trong v9, chúng trả về một phần tử cho mỗi instance trong một mảng thông thường. Đọc phần tử của một trình duyệt bằng `getInstance`:

```diff
- const [chromeHost, firefoxHost] = await browser.custom$('byTestId', 'host')
- await chromeHost.click()
+ const host = await browser.custom$('byTestId', 'host')
+ await host.getInstance('myChromeBrowser').click()
```

`custom$$()`, `react$$()` và, trên một phần tử, `shadow$$()` trả về một `WebdriverIO.MultiRemoteElementArray`, giống như `$$()`. Trong v9, chúng trả về một danh sách cho mỗi instance trong một mảng thông thường. Mỗi mục chỉ định mọi instance. Một instance tìm thấy ít phần tử hơn sẽ không có phần tử tại chỉ số đó:

```diff
- const [chromeItems, firefoxItems] = await browser.custom$$('byTestId', 'item')
- await chromeItems[0].click()
+ const items = await browser.custom$$('byTestId', 'item')
+ await items[0].getInstance('myChromeBrowser').click()
```

`WebdriverIO.MultiRemoteElement['selector']` có kiểu `Selector`, giống như `WebdriverIO.Element['selector']`. Trong v9, nó có kiểu `string`, nhưng giá trị cũng có thể là một hàm hoặc một tham chiếu chiến lược tùy chỉnh. Mã TypeScript dùng nó như một chuỗi, ví dụ `element.selector.includes('…')`, phải kiểm tra kiểu trước.

`WDIO_ENABLE_MULTI_REMOTE_SELECT` và `WDIO_ENABLE_MULTI_REMOTE_ELEMENT_ARRAY` đã bị loại bỏ. `select()` luôn có sẵn, và `$$()` luôn trả về mảng phần tử nói trên. Hãy xóa cả hai biến.

## Phản hồi mock nhị phân {#binary-mock-responses}

`mock.respond()` và `mock.respondOnce()` chấp nhận payload `Uint8Array` và `ArrayBuffer`, bao gồm `Buffer` được polyfill trong component test không có `Buffer` toàn cục.

`mock.getBinaryResponse()` giờ được định kiểu là `Uint8Array | null`. Nó vẫn trả về `Buffer` trong Node.js, nhưng trả về `Uint8Array` trong trình duyệt. Để dùng các phương thức riêng của Buffer trong Node.js, hãy chuyển đổi một kết quả khác null trước:

```diff
- const base64 = mock.getBinaryResponse(requestId)?.toString('base64')
+ const bytes = mock.getBinaryResponse(requestId)
+ const base64 = bytes === null ? undefined : Buffer.from(bytes).toString('base64')
```

## Mock mạng multi-remote {#multi-remote-network-mocks}

`browser.mock()` trên một browser multi-remote trả về `WebdriverIO.MultiRemoteMock`, không phải một mảng các mock. `respond`, `restore` và các phương thức mock khác chạy trên mọi instance. Đọc các request đã ghi nhận từ mock của một trình duyệt. Dùng kiểu `WebdriverIO.MultiRemoteMock` từ namespace toàn cục `WebdriverIO`.

```diff
- const [chromeMock, firefoxMock] = await browser.mock('*/api')
- expect(chromeMock.calls).toHaveLength(1)
+ const mock = await browser.mock('*/api')
+ mock.respond({ ok: true })
+ expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
+ expect(mock.instances).toEqual(['myChromeBrowser', 'myFirefoxBrowser'])
```

`getInstance` ném `Multi-remote object has no instance named "<name>"` khi tên không thuộc `instances`. Một mock từ `browser.select('myFirefoxBrowser', 'myChromeBrowser')` liệt kê các instance đó theo thứ tự đó, có thể khác với `browser.instances`. Đừng giả định `mocks[0]` là một trình duyệt cụ thể.

## Phản hồi mock bỏ qua backend {#mock-responses-that-skip-the-backend}

`mock.respond(..., { fetchResponse: false })` không gọi backend. Trong v9, một mock cũng lọc theo `statusCode` hoặc `responseHeaders` đã bỏ qua bộ lọc đó và vẫn trả lời mọi request khớp. Trong v10, `respond()` và `respondOnce()` ném lỗi, vì những bộ lọc đó chỉ có thể quyết định dựa trên phản hồi của backend.

```diff
- const mock = await browser.mock('**/users', { statusCode: 200 })
- mock.respond({ name: 'Ada' }, { fetchResponse: false })
+ const mock = await browser.mock('**/users')
+ mock.respond({ name: 'Ada' }, { fetchResponse: false })
```

Để giữ bộ lọc, hãy bỏ `fetchResponse` để mock lấy phản hồi, kiểm tra trạng thái hoặc header, rồi thay thế body.

## Mock và `reloadSession` {#mocks-and-reloadsession}

`browser.reloadSession()` khôi phục (restore) các mock của session cũ. Chúng ngừng trả lời request, `calls` của chúng bị xóa, và `respond()`, `abort()` hoặc `request()` trên chúng ném `This can't be done on restored mock`. Trong v9, `calls` vẫn đọc được sau khi reload. Hãy đọc `calls` trước khi reload, và tạo lại các mock sau đó.

## Tham chiếu phần tử {#element-references}

Id của phần tử dùng khóa W3C WebDriver `element-6066-11e4-a52e-4f735466cecf` và thuộc tính `elementId`. Trường JSON Wire Protocol `ELEMENT` không còn là một phần của hợp đồng phần tử.

`WebdriverIO.Element` không còn khai báo `ELEMENT`. Hãy đọc `element.elementId`, thứ mà các instance phần tử đã cung cấp sẵn.

`browser.execute`, và các script có sẵn gửi một phần tử vào trang (`getHTML`, `isClickable`, `isDisplayed`, `scrollIntoView`, và các script khác), chỉ truyền tham chiếu W3C:

```diff
- await browser.execute((el) => el.ELEMENT, elem)
+ await browser.execute(
+     (el) => el['element-6066-11e4-a52e-4f735466cecf'],
+     elem
+ )
```

Một body find-element chỉ chứa `{ ELEMENT: '...' }` không phải là một phần tử. Hãy bao gồm khóa W3C. Nếu cả hai khóa đều có, WebdriverIO dùng id W3C.

Jasmine in kết quả `$()` xâu chuỗi qua `toJSON`. Giá trị đó là cùng tham chiếu W3C, `{ 'element-6066-11e4-a52e-4f735466cecf': elementId }`.

Với WebDriver BiDi, một script trả về `NodeList` (ví dụ từ `querySelectorAll`) hoặc `HTMLCollection` (ví dụ `element.children`) giờ cho ra một danh sách tham chiếu phần tử, giống như WebDriver Classic. Trong v9, nó cho ra các giá trị BiDi thô, nên `browser.execute` trả về các đối tượng không phải phần tử, và một chiến lược `custom$` hoặc `custom$$` trả về `querySelectorAll(...)` không tìm thấy phần tử nào. Cách khắc phục tạm như `Array.from(document.querySelectorAll(...))` vẫn hoạt động, và bạn có thể bỏ nó:

```diff
  browser.addLocatorStrategy('byCss', (selector) =>
-     Array.from(document.querySelectorAll(selector))
+     document.querySelectorAll(selector)
  )
```

## Selector React {#react-selectors}

`react$` và `react$$` giờ hoạt động với React 16 đến 19, cho một ứng dụng khởi động bằng `createRoot` hoặc bằng `ReactDOM.render`. Trước đây, `browser.react$` và `browser.react$$` thất bại với React 18 trở lên (`Could not find the root element of your application`), và ở mọi phiên bản, một kết quả có thể đến từ lần render trước lần cập nhật cuối, nên một component được thêm bởi thay đổi state không được tìm thấy.

Trên một trang mà React chưa render root, các lệnh giờ chờ tối đa 5 giây trước khi thất bại. Trước đây, chúng thất bại ngay lập tức, nên một ứng dụng khởi động muộn không được tìm thấy.

Các lệnh không còn dùng thư viện [resq](https://github.com/baruchvlz/resq), và WebdriverIO không còn cài đặt nó. Các quy tắc selector không thay đổi (xem [Selector React](/docs/selectors#react-selectors)), với những ngoại lệ sau:

- `react$` với cả `props` và `state` tìm một component khớp cả hai. Trước đây, nó bỏ qua `props` khi `state` cũng được cung cấp.
- `react$$` trả về mỗi node DOM một lần. Trước đây, một higher-order component và con của nó trả về cùng một phần tử hai lần trong một số trình duyệt.
- Một fragment chứa một fragment khác trả về một danh sách node phẳng. Trước đây, `react$` có thể trả về một danh sách.
- Một bộ lọc với giá trị `null` hoạt động. Trước đây, nó thất bại với `Cannot convert undefined or null to object`.
- Không có phạm vi phần tử, các lệnh tìm kiếm mọi root React của trang, theo thứ tự tài liệu, kể cả root nằm trong root khác và root trong shadow root mở. `react$` trả về kết quả khớp đầu tiên. Trước đây, chúng chỉ tìm trong root đầu tiên, kể cả một root mà React chưa render hoặc đã unmount, và không tìm trong shadow root. Trên một trang có nhiều root, `react$$` giờ có thể trả về nhiều phần tử hơn: để chỉ tìm trong một root, hãy gọi lệnh trên container của nó, ví dụ `$('#root').react$$('MyComponent')`.
- Trên container của một root nằm trong root khác, các lệnh tìm trong root bên trong. Trước đây, chúng tìm trong root bên ngoài.
- Trên browsing context của một frame, và trên một phần tử của frame, các lệnh hoạt động. Trước đây, lệnh trên context thất bại với `this.executeScript is not a function`, và lệnh trên phần tử thất bại với `Could not find instance of React in given element`.

Script nội bộ `webdriverio/scripts/resq` đã bị loại bỏ.

## Component testing {#component-testing}

`@wdio/browser-runner` re-export `fn`, `spyOn` và các kiểu mock từ `@vitest/spy` 5 (trước đây là 3). Một mock mà mã của bạn gọi bằng `new` cần một triển khai dạng `function` hoặc `class`. Một arrow function sẽ ném `is not a constructor`, và `mockReturnValue` ném lỗi khi mock được gọi bằng `new`.

```diff
- const Client = fn(() => ({ close: fn() }))
+ const Client = fn(function () { return { close: fn() } })
```

Với các thay đổi spy khác, xem [hướng dẫn di chuyển của Vitest](https://vitest.dev/guide/migration).

## Puppeteer {#puppeteer}

`webdriverio` chấp nhận `puppeteer-core` `>=24 <26`, bao gồm Puppeteer 25. `getPuppeteer()` và `@wdio/lighthouse-service` được test với dòng phiên bản đó.

## ESLint {#eslint}

`eslint-plugin-wdio` yêu cầu ESLint 10. ESLint 9 đã [hết vòng đời](https://eslint.org/version-support/) vào 2026-08-06 và không còn được hỗ trợ. Với TypeScript, hãy dùng `typescript-eslint` 8.56.0 trở lên.

```sh
npm install --save-dev eslint@10 eslint-plugin-wdio
```

`eslint-plugin-wdio` chỉ export flat config `flat/recommended`. Tên eslintrc `plugin:wdio/recommended` đã bị loại bỏ.

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    wdioConfig['flat/recommended'],
]
```

Cấu hình recommended chuyển sang rule có nhận biết kiểu `wdio/no-floating-promise`, thay cho `wdio/await-expect`, khi package `typescript-eslint` được cài đặt. Chỉ cài `@typescript-eslint/eslint-plugin` là chưa đủ.

```sh
npm install --save-dev typescript typescript-eslint
```

Ở chế độ đó, cấu hình phân tích mọi tệp nó khớp bằng TypeScript project service. Hãy giới hạn nó cho các tệp TypeScript, và đảm bảo chúng thuộc một `tsconfig.json`:

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    { files: ['**/*.{ts,mts,cts,tsx}'], ...wdioConfig['flat/recommended'] },
]
```

Một tệp JavaScript được khớp nhưng không thuộc dự án TypeScript, như `wdio.conf.js`, sẽ thất bại với "was not found by the project service". Để lint cả tệp JavaScript, hãy đặt `"allowJs": true`, thêm chúng vào `include` trong `tsconfig.json`, và mở rộng pattern thành `**/*.{js,mjs,cjs,ts,mts,cts,tsx}`.

## Framework tùy chỉnh {#custom-frameworks}

`setupExpect` trên một adapter framework tùy chỉnh không còn chấp nhận một `Map` các matcher, và runner không còn thêm phương thức `entries` vào đối tượng matcher. Hãy lặp bằng `Object.entries(wdioMatchers)`.

## Profile Firefox {#firefox-profile}

`@wdio/firefox-profile-service` không còn coi `legacy` là một tùy chọn service. Cờ đó chỉ áp dụng cho Firefox 55 trở về trước. Hãy xóa nó. Một `legacy: true` sót lại sẽ được ghi vào profile như một preference tên `legacy`.

## Shared store service {#shared-store-service}

`get`, `getValue` và `getValueFromPool` của `@wdio/shared-store-service` trả về một `null` đã lưu là `null`. Trong v9, chúng trả về `undefined`. `get` và `getValue` vẫn trả về `undefined` cho một khóa không tồn tại. Nếu bạn xóa một giá trị bằng `set(key, null)`, hãy kiểm tra cả `null`.

## Giao thức WebDriver {#webdriver-protocol}

Mọi session đều là session [W3C WebDriver](https://w3c.github.io/webdriver/). WebdriverIO không dùng JSON Wire Protocol hay Mobile JSON Wire Protocol. v9 đã loại bỏ các lệnh đó. v10 còn bỏ cả lớp bọc phản hồi mà các giao thức đó dùng, nên một server vẫn trả về lớp bọc này sẽ không thể bắt đầu session.

`browser.isW3C` đã bị loại bỏ, bao gồm cả giá trị trước đây được chuyển tiếp trong thông điệp `sessionStarted` của worker. Truyền `isW3C` cho `attach` sẽ bị bỏ qua. Tập lệnh BiDi vẫn ở trên client. Một kết nối BiDi đang hoạt động vẫn phụ thuộc vào `webSocketUrl`.

### `browser.back()` và `browser.forward()` trên BiDi {#browserback-and-browserforward-on-bidi}

Các chỗ gọi vẫn là `await browser.back()` và `await browser.forward()`. Không lệnh nào nhận đối số hay trả về giá trị.

Trên một session BiDi, các lệnh này gọi `browsingContext.traverseHistory` với `delta` là `-1` hoặc `1` trên browsing context cấp cao nhất, rồi chờ mức sẵn sàng của tài liệu tương ứng với `pageLoadStrategy`. `none` trả về khi lệnh traversal được chấp nhận. `eager` chờ `browsingContext.domContentLoaded`. `normal`, mặc định, chờ `browsingContext.load`. Việc khôi phục từ back-forward cache không phát ra các sự kiện đó; lệnh trả về khi `readyState` của tài liệu đã commit đã khớp với chiến lược. Thời gian chờ dùng timeout tải trang của session (`timeouts.pageLoad`, 300000 ms khi không đặt). Session Classic vẫn gửi tới `POST /session/:sessionId/back` và `POST /session/:sessionId/forward`.

Một mục lịch sử không tồn tại vẫn bị reject. Trên BiDi, thông điệp đến từ `browsingContext.traverseHistory` và chứa `no such history entry`, thay vì văn bản lỗi WebDriver classic. Một lần traversal không bao giờ đạt mức sẵn sàng mong đợi sẽ bị reject với `History traversal timed out after <ms>ms waiting for browsingContext.domContentLoaded` hoặc `browsingContext.load`.

### Phản hồi tạo session mới {#new-session-response}

Create Session phải trả về body W3C. WebdriverIO đọc `value.sessionId` và `value.capabilities`:

```json
{
  "value": {
    "sessionId": "8e8a5c2e",
    "capabilities": {
      "browserName": "chrome",
      "browserVersion": "131.0.6778.85"
    }
  }
}
```

Một body JSON Wire Protocol bị từ chối. Body đó đặt `sessionId` và `status` cạnh `value`, và đặt capability ngay trong `value`:

```json
{
  "sessionId": "8e8a5c2e",
  "status": 0,
  "value": {
    "browserName": "chrome",
    "version": "131.0"
  }
}
```

Khi đó việc tạo session ném `WebDriver new session response is missing a session id or capabilities. WebdriverIO requires a W3C WebDriver server.` Lỗi tương tự cũng xảy ra khi thiếu `value.capabilities`, kể cả khi có `value.sessionId`.

Một đối tượng capability phẳng trong cấu hình của bạn vẫn hợp lệ. WebdriverIO bọc `{ browserName: 'chrome' }` vào `alwaysMatch` trước khi gửi request. Các khóa có tiền tố nhà cung cấp trộn lẫn với các khóa nằm ngoài tập capability W3C vẫn bị từ chối. Hãy đặt cài đặt của nhà cung cấp trong `sauce:options`, `bstack:options`, `appium:options` hoặc một khóa có tiền tố khác.

### Phản hồi lệnh {#command-responses}

Kết quả của một lệnh là `{ "value": … }`. HTTP 200 không có `error` trong `value` là thành công. Một phần tử không tồn tại là HTTP 404 với `value.error` là `"no such element"`, vẫn cho phép tra cứu phần tử lười. Một `status` dạng số trong body sẽ bị bỏ qua, bao gồm `status: 0` và mã cũ `status: 7` ("no such element"). Hãy gửi đối tượng lỗi W3C thay thế.

Hầu hết các lỗi W3C đúng định dạng, như `session not created`, `timeout`, `script timeout`, `javascript error` hoặc `unknown command`, không được thử lại. Trong v9, WebdriverIO gửi lại các request này, tối đa [`connectionRetryCount`](/docs/configuration#connectionretrycount) lần. Tùy chọn đó vẫn áp dụng cho lỗi mạng, các mã trạng thái HTTP có thể thử lại và `unknown error`. Nếu một Grid hoặc dịch vụ cloud có thể từ chối session trong thời gian ngắn, hãy dùng [`specFileRetries`](/docs/retry#add-retries-on-a-per-specfile-basis).

Kiểu lỗi được export `JSONWPCommandError` giờ là `SessionRequestError`.

### Server {#servers}

Các driver mà WebdriverIO chạy cùng đã dùng W3C trên kết nối client:

- ChromeDriver dùng W3C mặc định từ Chrome 75. Edge dựa trên Chromium cũng vậy. ChromeDriver hiện tại vẫn chấp nhận `goog:chromeOptions.w3c: false`, thứ chuyển riêng session đó về giao thức cũ. WebdriverIO không hỗ trợ việc chuyển đổi đó.
- geckodriver và safaridriver của Apple chỉ hỗ trợ W3C. Một phản hồi của Safari thiếu `platformName` hoặc `browserVersion` vẫn là W3C.
- Selenium 4 và Grid 4 dùng W3C. Grid đã ngừng chuyển đổi JSON Wire Protocol từ 4.9.
- Appium 2 đã bỏ JSON Wire Protocol và Mobile JSON Wire Protocol. Appium 3 còn bỏ các dạng tham số sót lại. v10 yêu cầu Appium 3, được đề cập bên dưới. Một session mobile thiếu `setWindowRect` vẫn là W3C; capability đó có nghĩa là thiết bị không thể thay đổi kích thước cửa sổ.

Các server sau vẫn dùng JSON Wire Protocol và không được hỗ trợ: Selenium 3, PhantomJS, EdgeHTML (`--jwp`), và WinAppDriver khi kết nối trực tiếp. Appium Windows driver vẫn được hỗ trợ như một client W3C. Nó chuyển đổi lệnh sang WinAppDriver, bao gồm Get Element Property sang endpoint attribute. Hãy trỏ WebdriverIO tới Appium, không phải tới cổng của WinAppDriver.

[`@wdio/jsonwp-service`](https://www.npmjs.com/package/@wdio/jsonwp-service) không làm cho những server đó hoạt động với v10. Việc khởi động session vẫn yêu cầu body W3C ở trên, và kết quả lệnh vẫn bỏ qua `status` dạng số. Hãy ở lại WebdriverIO 9 nếu vẫn cần server đó.

`webdriver.remote.sessionid` không còn đánh dấu một session Selenium standalone. Selenium Grid 4 vẫn được phát hiện qua `se:cdp`.

Khóa timeout `page load` được đề cập trong [`setTimeout`](#settimeout). Id phần tử được đề cập trong [Tham chiếu phần tử](#element-references). Trên desktop, `[name="..."]` là một CSS selector. Chiến lược locator `name` vẫn còn cho các session mobile.

## Appium {#appium}

WebdriverIO 10 yêu cầu **Appium 3** và các driver chính thức hiện tại (UiAutomator2, XCUITest, Espresso, Windows, Mac2, v.v.). Appium 1.x và 2.x không được hỗ trợ. Hãy ở lại WebdriverIO 9 nếu bạn không thể nâng cấp server.

```sh
npm i -D appium@^3
appium driver update installed
```

`@wdio/appium-service` khai báo một peer `appium` tùy chọn là `>=3` và từ chối khởi động server cũ hơn. `create-wdio` cài `appium@^3` khi Appium chưa có hoặc cũ hơn 3.

Các nhà cung cấp cloud vẫn cung cấp Appium 2 cần một image Appium 3, nếu không bạn cần ở lại WebdriverIO 9.

### Lệnh mobile không còn quay về HTTP {#mobile-commands-no-longer-fall-back-to-http}

Trong v9, nhiều trợ giúp mobile thử `browser.execute('mobile: …')` và, khi gặp lỗi phương thức không xác định, quay về một endpoint HTTP của Appium đã bị gỡ. Trong v10, cơ chế dự phòng đó không còn: cùng lỗi đó sẽ bảo bạn nâng cấp lên Appium 3. Hãy ưu tiên các lệnh mobile của WebdriverIO (`browser.lock()`, `browser.shake()`, …) hoặc gọi trực tiếp `browser.execute('mobile: …')`.

### Các lệnh giao thức đã bị loại bỏ {#removed-protocol-commands}

Appium 3 [đã gỡ nhiều endpoint base-driver deprecated](https://appium.io/docs/en/latest/guides/migrating-2-to-3/). WebdriverIO không còn cung cấp phương thức client cho hầu hết các route đó (ví dụ `appiumLock`, `touchPerform` và bản đồ Mobile JSON Wire Protocol). Hãy dùng W3C Actions, lệnh mobile tương ứng, hoặc một phương thức execute `mobile:` của driver thay thế.

### Phạm vi `--allow-insecure` của Appium {#appium---allow-insecure-scope}

Appium 3 yêu cầu tiền tố phạm vi driver hoặc `*` trên các tính năng `--allow-insecure`, ví dụ `uiautomator2:adb_shell` hoặc `*:adb_shell`.

### Capability Appium không có tiền tố không còn chọn session Appium {#unprefixed-appium-capabilities-no-longer-select-an-appium-session}

`automationName`, `deviceName` và `appiumVersion` không có tiền tố `appium:` không còn báo cho WebdriverIO bỏ qua driver trình duyệt và gắn Appium service. Hãy dùng capability có tiền tố, hoặc lồng nó dưới `appium:options`:

```diff
- capabilities: { platformName: 'Android', automationName: 'UiAutomator2', deviceName: 'emulator' }
+ capabilities: {
+     platformName: 'Android',
+     'appium:automationName': 'UiAutomator2',
+     'appium:deviceName': 'emulator'
+ }
```

`wdio repl` giờ xuất ra các khóa có tiền tố đó, bao gồm `appium:app`, `appium:platformVersion` và `appium:udid`.

### `getValue` trên mobile đọc property của phần tử {#getvalue-on-mobile-reads-the-element-property}

`element.getValue()` gọi Get Element Property trên mọi session, kể cả Appium 3. Trên session mobile, trước đây nó gọi Get Element Attribute.

### Chữ ký `stopRecordingScreen` được thống nhất với `startRecordingScreen` {#stoprecordingscreen-signature-aligned-with-startrecordingscreen}

`driver.stopRecordingScreen` giờ chỉ chấp nhận một đối số `options` duy nhất, thay vì 4 đối số như trước, để thống nhất với `driver.startRecordingScreen`. Hãy chuyển các đối số riêng lẻ vào một đối tượng:

```diff
- driver.stopRecordingScreen('webdriver.io', undefined, undefined, 'POST')
+ driver.stopRecordingScreen({ remotePath: 'webdriver.io', method: 'POST' })
```

## Đặt tên multi-remote {#multi-remote-naming}

Các API viết là `multiremote` hoặc `Multiremote` giờ được viết theo camelCase / PascalCase là `multiRemote` / `MultiRemote`. Các tên cũ không có alias.

| v9 | v10 |
|----|-----|
| `multiremote()` (`webdriverio`) | `multiRemote()` |
| `WebdriverIO.MultiremoteConfig` | `WebdriverIO.MultiRemoteConfig` |
| `isMultiremote` trên browser, kết quả của `$` và `$$` | `isMultiRemote` |
| `Capabilities.RequestedMultiremoteCapabilities` | `Capabilities.RequestedMultiRemoteCapabilities` |
| `Capabilities.WithRequestedMultiremoteCapabilities` | `Capabilities.WithRequestedMultiRemoteCapabilities` |
| `runner.isMultiremote` (reporter) | `runner.isMultiRemote` |
| `Launcher#isMultiremote`, `Launcher#isParallelMultiremote` (`@wdio/cli`) | `isMultiRemote`, `isParallelMultiRemote` |
| `isMultiremote` trong `Workers.WorkerMessage`, `WorkerInstance` (`@wdio/local-runner`) và `SpecReporter#getTestLink()` | `isMultiRemote` |
| `browser.multiremoteFetch()` (`@wdio/webdriver-mock-service`) | `browser.multiRemoteFetch()` |

Hãy tìm `multiremote` và `Multiremote` (phân biệt hoa thường) và thay thế mọi kết quả khớp. Báo cáo Allure cũng gắn nhãn các test multi-remote bằng `isMultiRemote` thay vì `isMultiremote`.

## Màn hình ảo trên Linux {#virtual-displays-on-linux}

`@wdio/xvfb` được thay bằng `@wdio/display-server`. Thay vì bọc mỗi worker trong `xvfb-run`, testrunner khởi động một display server cho toàn bộ lần chạy, trước hook `onPrepare` của bất kỳ service nào. Nó ưu tiên Weston ở chế độ headless và quay về Xvfb. Xem [Headless & Display Server](/docs/headless-and-display-servers) để biết chi tiết.

Các tùy chọn được đổi tên. Các tên cũ vẫn hoạt động trong v10 nhưng ghi cảnh báo deprecated, và sẽ bị loại bỏ trong v11. Nếu bạn đặt cả hai tên, tên mới được ưu tiên:

```diff
- autoXvfb: false,
+ displayServerEnabled: false,
- xvfbAutoInstall: true,
+ displayServerAutoInstall: true,
- xvfbAutoInstallMode: 'sudo',
+ displayServerAutoInstallMode: 'sudo',
- xvfbAutoInstallCommand: 'my-install-command',
+ displayServerAutoInstallCommand: 'my-install-command',
```

`xvfbMaxRetries` và `xvfbRetryDelay` không có tác dụng, và cũng sẽ bị loại bỏ trong v11. Việc khởi động không còn được thử lại: nếu Weston không khởi động được, testrunner thử Xvfb, và nếu cả hai đều không khởi động, lần chạy tiếp tục mà không có màn hình.

Một cấu hình đặt một trong bốn tùy chọn được đổi tên mà không có tùy chọn thay thế, và không đặt `displayServer`, sẽ tiếp tục dùng Xvfb như v9. Trừ khi nó tắt display server, nó cũng ghi log `Preferring Xvfb, as v9 did, because the config sets v9 display keys`. Khi bạn đã đổi tên các tùy chọn, hãy thêm `displayServer: 'xvfb'` để giữ Xvfb, hoặc bỏ qua để ưu tiên Weston. Ở chế độ tự động, một lệnh cài đặt tùy chỉnh chạy cho Weston trước, và chạy lại cho Xvfb chỉ khi Weston vẫn không có sẵn hoặc không khởi động được và Xvfb vẫn chưa có, nên hãy đặt `displayServer` thành server mà lệnh đó cài đặt để bỏ qua lần thử của server kia.

Cài đặt tự động không còn hỗ trợ `yum`, thứ mà v9 dùng trên các máy không có `dnf`. v10 chỉ phát hiện `apt-get`, `dnf`, `zypper`, `pacman`, `apk` và `xbps-install`, nên hãy tự cài Xvfb trên máy chỉ có `yum`.

Một mảng `xvfbAutoInstallCommand` chạy qua shell trong v9, nên các phần tử như `&&` hoặc `VAR=value` hoạt động. Giờ các mảng chạy không qua shell với cả hai tên tùy chọn, nên hãy dùng một chuỗi cho cú pháp shell.

Các thay đổi khác bạn có thể nhận thấy:

- Mọi worker dùng chung một màn hình. Trong v9, mỗi worker có màn hình riêng. Các trang Chrome và Edge giờ có thể không có focus, xem [Focus cửa sổ](/docs/headless-and-display-servers#window-focus).
- Số màn hình Xvfb không cố định. Hãy đọc nó từ `DISPLAY` thay vì giả định `:99`.
- Một máy chỉ có `WAYLAND_DISPLAY` giờ được coi là có màn hình. v9 chạy worker dưới Xvfb ở đó, vì `DISPLAY` không được đặt. v10 không khởi động gì, mở cửa sổ trình duyệt trên compositor của bạn, và đặt `XDG_SESSION_TYPE`, `GDK_BACKEND` và `ELECTRON_OZONE_PLATFORM_HINT` thành `wayland` cho lần chạy. Để chạy chúng dưới Xvfb như trước, hãy bỏ đặt `WAYLAND_DISPLAY` và đặt `displayServer: 'xvfb'`.
- Màn hình mặc định là 1920x1080. v9 dùng mặc định của `xvfb-run`, là 1280x1024 trên Debian và Ubuntu và 640x480 trên Fedora, RHEL và Arch. Để giữ kích thước mà baseline của bạn dùng, hãy đặt `displayServerWidth` và `displayServerHeight` theo kích thước đó.
- Trình duyệt chọn Wayland hoặc X11 dựa trên `XDG_SESSION_TYPE` mà display server đặt. Dưới Weston, WebdriverIO cũng thêm `--ozone-platform=wayland` vào Chrome và Edge mà nó khởi chạy, vì Chrome và Edge trước 140 (Chrome for Testing trước 135) bỏ qua `XDG_SESSION_TYPE`. Weston không cung cấp `DISPLAY`, nên nếu test hoặc công cụ của bạn cần X11, hãy đặt `displayServer: 'xvfb'`.
- Nếu bạn dùng trực tiếp `XvfbManager` hoặc instance `xvfb` từ `@wdio/xvfb`, hãy dùng `DisplayServerManager` từ `@wdio/display-server` thay thế. Ở nơi bạn chạy `xvfb.init()` và bọc lệnh trong `xvfb-run`, hoặc tạo tiến trình qua `ProcessFactory`, hãy khởi động một màn hình và truyền môi trường của nó cho các tiến trình cần đến. Ví dụ dùng Xvfb ở 1280x1024, như v9 làm trên Debian và Ubuntu. Trên máy chỉ đặt `WAYLAND_DISPLAY`, hãy bỏ đặt nó trước, nếu không `startDaemon()` sẽ không khởi động gì:

  ```js
  import { spawn } from 'node:child_process'
  import { once } from 'node:events'
  import { DisplayServerManager } from '@wdio/display-server'

  const manager = new DisplayServerManager({ displayServer: 'xvfb' })
  const daemon = await manager.startDaemon({ width: 1280, height: 1024 })
  // startDaemon() cũng trả về null khi đã có sẵn một màn hình
  if (!daemon && manager.shouldRun()) {
      throw new Error('Xvfb could not be started')
  }
  try {
      const child = spawn('your-command', { shell: true, stdio: 'inherit', env: { ...process.env, ...daemon?.env } })
      const [code] = await once(child, 'exit')
      process.exitCode = code ?? 1
  } finally {
      await daemon?.stop()
  }
  ```

## Giả lập (Emulation) {#emulation}

`browser.emulate()` điều khiển module emulation của WebDriver BiDi cho browsing context cấp cao nhất hiện tại. v9 chèn một preload script vá `navigator.geolocation.getCurrentPosition`, `navigator.userAgent`, `window.matchMedia` và `navigator.onLine`. Các script đó đã bị loại bỏ. `browser.emulate('clock', …)` vẫn cài đặt fake timer vào trang hiện tại và vào các trang được mở sau đó.

Không còn cần reload cho các phạm vi BiDi.

```diff
  await browser.emulate('onLine', false)
- // chỉ `navigator.onLine` thay đổi; lưu lượng mạng vẫn đi qua
+ // browsing context ở trạng thái offline, bao gồm fetch, WebSocket và WebTransport
```

- `onLine: false` gọi `emulation.setNetworkConditions` với `{ type: 'offline' }`. `true` và việc khôi phục phạm vi sẽ xóa nó. Thông lượng và độ trễ vẫn thuộc `browser.throttleNetwork()`.
- `colorScheme` đặt media feature `prefers-color-scheme`, nên CSS `@media (prefers-color-scheme)` tuân theo `matchMedia`.
- `userAgent` là ghi đè user-agent của trình duyệt, không phải thuộc tính `navigator.userAgent` được vá.
- `geolocation` dùng ngăn xếp định vị của trình duyệt. Một trang vẫn có thể cần `browser.setPermissions({ name: 'geolocation' }, 'granted')`. `{ error: 'positionUnavailable' }` báo lỗi đó thay vì tọa độ.
- `colorScheme` và `media` dùng chung một bản đồ media feature. Lời gọi sau thay thế toàn bộ bản đồ, và khôi phục bất kỳ phạm vi nào trong hai sẽ xóa nó.
- `device` đặt user agent, viewport, cảm ứng, bố cục văn bản mobile và viewport meta từ descriptor của thiết bị. Chrome và Edge không nhận viewport meta, xem [Thiết bị](/docs/emulation#device). Nó không thay đổi `screen` hay `orientation`.

Các phạm vi mới là `media`, `locale`, `timezone`, `touch`, `orientation`, `screen`, `viewportMeta`, `textLayout`, `scripting`, `scrollbar` và `forcedColors`. Một trình duyệt không triển khai một lệnh sẽ từ chối lời gọi bằng lỗi riêng của nó (`unknown command` hoặc `unsupported operation`). WebdriverIO không quay về preload script hay CDP. Nếu `device` bị từ chối giữa chừng, user agent, viewport, cảm ứng, bố cục văn bản và viewport meta trước đó sẽ được đặt lại.

`wdio session emulate` chấp nhận cùng các phạm vi. Nó không còn bảo bạn reload cho một ghi đè có hiệu lực ngay lập tức. Các preset `emulate network` và `emulate cpu` không thay đổi và vẫn chỉ dành cho Chromium. Xem [Giả lập](/docs/emulation).

## Bước tiếp theo {#next-steps}

- Sao chép [skill di chuyển](#migrate-with-a-coding-agent) vào dự án và yêu cầu một agent áp dụng nó.
- [WebdriverIO cho Coding Agent](/docs/ai-agents) để viết test v10 mới.
- [Headless và Display Server](/docs/headless-and-display-servers) khi bộ test chạy trên Linux.