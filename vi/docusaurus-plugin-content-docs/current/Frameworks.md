---
id: frameworks
title: Framework
description: "Cấu hình Mocha, Jasmine, Cucumber.js hoặc Vitest làm framework kiểm thử cho WDIO testrunner, hoặc tích hợp các framework bên thứ ba như Serenity/JS."
---

WebdriverIO Runner có hỗ trợ tích hợp sẵn cho [Mocha](http://mochajs.org/), [Jasmine](http://jasmine.github.io/), [Cucumber.js](https://cucumber.io/) và [Vitest](vitest-framework). Bạn cũng có thể tích hợp nó với các framework mã nguồn mở của bên thứ ba, chẳng hạn như [Serenity/JS](#using-serenityjs).

:::tip Tích hợp WebdriverIO với các framework kiểm thử
Để tích hợp WebdriverIO với một framework kiểm thử, bạn cần một gói adapter có sẵn trên NPM.
Lưu ý rằng gói adapter phải được cài đặt ở cùng vị trí nơi WebdriverIO được cài đặt.
Vì vậy, nếu bạn đã cài đặt WebdriverIO ở chế độ global, hãy đảm bảo cũng cài đặt gói adapter ở chế độ global.
:::

Việc tích hợp WebdriverIO với một framework kiểm thử cho phép bạn truy cập instance WebDriver thông qua biến global `browser`
trong các tệp spec hoặc step definition của bạn.
Lưu ý rằng WebdriverIO cũng sẽ đảm nhận việc khởi tạo và kết thúc phiên Selenium, vì vậy bạn không cần phải tự
làm điều đó.

## Sử dụng Mocha {#using-mocha}

Đầu tiên, cài đặt gói adapter từ NPM:

```bash npm2yarn
npm install @wdio/mocha-framework --save-dev
```

Theo mặc định, WebdriverIO cung cấp một [thư viện assertion](assertion) được tích hợp sẵn mà bạn có thể sử dụng ngay:

```js
describe('my awesome website', () => {
    it('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

WebdriverIO v10 đi kèm [Mocha 12](https://mochajs.org/) và hỗ trợ các [interface](https://mochajs.org/#interfaces) `BDD` (mặc định), `TDD` và `QUnit` của Mocha.

Nếu bạn muốn viết spec theo phong cách TDD, hãy đặt thuộc tính `ui` trong cấu hình `mochaOpts` thành `tdd`. Khi đó các tệp kiểm thử của bạn nên được viết như sau:

```js
suite('my awesome website', () => {
    test('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

Nếu bạn muốn định nghĩa các thiết lập khác dành riêng cho Mocha, bạn có thể thực hiện bằng khóa `mochaOpts` trong tệp cấu hình. Danh sách tất cả các tùy chọn có thể được tìm thấy trên [trang web dự án Mocha](https://mochajs.org/api/mocha).

__Lưu ý:__ WebdriverIO không hỗ trợ cách sử dụng callback `done` đã lỗi thời trong Mocha:

```js
it('should test something', (done) => {
    done() // ném lỗi "done is not a function"
})
```

### Tùy chọn Mocha {#mocha-options}

Các tùy chọn sau có thể được áp dụng trong `wdio.conf.js` để cấu hình môi trường Mocha của bạn. __Lưu ý:__ không phải tất cả các tùy chọn Mocha đều được hỗ trợ. `parallel` vẫn thuộc về worker pool riêng của Mocha và sẽ gây lỗi ở đây — WDIO testrunner đã chạy song song các spec trên các capability và worker. Để chạy đồng thời các bài kiểm thử của một tệp spec, hãy sử dụng [`parallelMode`](#parallelmode). CLI của Mocha 12 cũng đã chuyển từ yargs sang `util.parseArgs` của Node; điều đó chỉ ảnh hưởng đến việc gọi `mocha` trực tiếp, không ảnh hưởng đến `mochaOpts` được truyền qua `wdio`. Bạn có thể truyền các tùy chọn framework này dưới dạng đối số, ví dụ:

```sh
wdio run wdio.conf.ts --mochaOpts.grep "my test" --mochaOpts.bail --no-mochaOpts.checkLeaks
```

Lệnh này sẽ truyền các tùy chọn Mocha sau:

```ts
{
    grep: ['my-test'],
    bail: true
    checkLeacks: false
}
```

Các tùy chọn Mocha sau được hỗ trợ:

#### require {#require}

<Option type="string|string[]" default="[]">

Tùy chọn `require` hữu ích khi bạn muốn thêm hoặc mở rộng một số chức năng cơ bản (tùy chọn framework của WebdriverIO).

</Option>

#### allowUncaught {#allowuncaught}

<Option type="boolean" default="false">

Lan truyền các lỗi không được bắt.

</Option>

#### bail {#bail}

<Option type="boolean" default="false">

Dừng lại sau lần kiểm thử thất bại đầu tiên.

</Option>

#### checkLeaks {#checkleaks}

<Option type="boolean" default="false">

Kiểm tra rò rỉ biến global.

</Option>

#### delay {#delay}

<Option type="boolean" default="false">

Trì hoãn việc thực thi root suite.

</Option>

#### failHookAffectedTests {#failhookaffectedtests}

<Option type="boolean" default="true">

Báo cáo mỗi bài kiểm thử bị bỏ qua do hook `before` hoặc `beforeEach` thất bại là một lỗi. WebdriverIO bật tùy chọn này để một hook thiết lập bị hỏng hiển thị trên mọi spec mà nó đã bỏ qua. Đặt thành `false` để chỉ báo cáo hook.

</Option>

#### fgrep {#fgrep}

<Option type="string" default="null">

Lọc bài kiểm thử theo chuỗi cho trước.

</Option>

#### forbidOnly {#forbidonly}

<Option type="boolean" default="false">

Các bài kiểm thử được đánh dấu `only` sẽ làm suite thất bại.

</Option>

#### forbidPending {#forbidpending}

<Option type="boolean" default="false">

Các bài kiểm thử đang chờ (pending) sẽ làm suite thất bại.

</Option>

#### fullTrace {#fulltrace}

<Option type="boolean" default="false">

Hiển thị stacktrace đầy đủ khi thất bại.

</Option>

#### global {#global}

<Option type="string[]" default="[]">

Các biến được mong đợi trong phạm vi global.

</Option>

#### grep {#grep}

<Option type="RegExp|string" default="null">

Lọc bài kiểm thử theo biểu thức chính quy cho trước. Mocha 12 chấp nhận các cờ RegExp hiện đại trong bộ lọc này (ví dụ `s` hoặc `d`).

</Option>

#### invert {#invert}

<Option type="boolean" default="false">

Đảo ngược các kết quả khớp của bộ lọc kiểm thử.

</Option>

#### maxParallelContexts {#maxparallelcontexts}

<Option type="number" default="os.cpus().length">

Số lượng bài kiểm thử chạy đồng thời khi [`parallelMode`](#parallelmode) được thiết lập. Xem [Kiểm thử song song trong một tệp Spec](./ParallelTests.md#options).

</Option>

#### parallelMode {#parallelmode}

<Option type="'contexts' | 'userContexts'" default="undefined">

Chạy đồng thời các bài kiểm thử của một tệp spec, mỗi bài trong một browsing context WebDriver BiDi riêng. `'contexts'` chia sẻ cookie và storage giữa các bài kiểm thử, `'userContexts'` cô lập chúng. Yêu cầu capability `'wdio:experimentalBiDiCommands': true`. `bail` và `retries` không được hỗ trợ trong chế độ này. Xem [Kiểm thử song song trong một tệp Spec](./ParallelTests.md).

</Option>

#### retries {#retries}

<Option type="number" default="0">

Số lần thử lại các bài kiểm thử thất bại.

</Option>

#### timeout {#timeout}

<Option type="number" default="30000">

Giá trị ngưỡng timeout (tính bằng ms).

</Option>

## Sử dụng Jasmine {#using-jasmine}

Đầu tiên, cài đặt gói adapter từ NPM:

```bash npm2yarn
npm install @wdio/jasmine-framework --save-dev
```

Sau đó, bạn có thể cấu hình môi trường Jasmine bằng cách thiết lập thuộc tính `jasmineOpts` trong cấu hình. Danh sách tất cả các tùy chọn có thể được tìm thấy trên [trang web dự án Jasmine](https://jasmine.github.io/api/edge/Configuration.html).

### Tùy chọn Jasmine {#jasmine-options}

Các tùy chọn sau có thể được áp dụng trong `wdio.conf.js` để cấu hình môi trường Jasmine của bạn bằng thuộc tính `jasmineOpts`. Để biết thêm thông tin về các tùy chọn cấu hình này, hãy xem [tài liệu Jasmine](https://jasmine.github.io/api/edge/Configuration). Bạn có thể truyền các tùy chọn framework này dưới dạng đối số, ví dụ:

```sh
wdio run wdio.conf.ts --jasmineOpts.grep "my test" --jasmineOpts.failSpecWithNoExpectations --no-jasmineOpts.random
```

Lệnh này sẽ truyền các tùy chọn Jasmine sau:

```ts
{
    grep: 'my test',
    failSpecWithNoExpectations: true,
    random: false
}
```

Các tùy chọn Jasmine sau được hỗ trợ:

#### defaultTimeoutInterval {#defaulttimeoutinterval}

<Option type="number" default="60000">

Khoảng thời gian timeout mặc định cho các thao tác Jasmine.

</Option>

#### helpers {#helpers}

<Option type="string[]" default="[]">

Mảng các đường dẫn tệp (và glob) tương đối so với spec_dir để bao gồm trước các spec jasmine.

</Option>

#### requires {#requires}

<Option type="string[]" default="[]">

Tùy chọn `requires` hữu ích khi bạn muốn thêm hoặc mở rộng một số chức năng cơ bản.

</Option>

#### random {#random}

<Option type="boolean" default="false">

Có ngẫu nhiên hóa thứ tự thực thi spec hay không. Mặc định của chính Jasmine là `true`, nhưng WebdriverIO chạy các spec theo thứ tự trừ khi bạn thiết lập tùy chọn này.

</Option>

#### seed {#seed}

<Option type="Function" default="null">

Seed được sử dụng làm cơ sở cho việc ngẫu nhiên hóa. Null khiến seed được xác định ngẫu nhiên khi bắt đầu thực thi.

</Option>

#### failSpecWithNoExpectations {#failspecwithnoexpectations}

<Option type="boolean" default="false">

Có làm spec thất bại nếu nó không chạy expectation nào hay không. Theo mặc định, một spec không chạy expectation nào được báo cáo là đã vượt qua. Đặt thành true sẽ báo cáo spec đó là thất bại.

</Option>

#### oneFailurePerSpec {#onefailureperspec}

<Option type="boolean" default="false">

Dừng một spec tại expectation thất bại đầu tiên của nó. Một matcher đồng bộ thất bại sẽ dừng spec ngay lập tức, và một matcher bất đồng bộ được await sẽ dừng spec khi promise của nó hoàn tất. Các spec khác vẫn tiếp tục chạy.

</Option>

#### specFilter {#specfilter}

<Option type="Function" default="(spec) => true">

Hàm được sử dụng để lọc các spec.

</Option>

#### grep {#grep-1}

<Option type="string|Regexp" default="null">

Chỉ chạy các bài kiểm thử khớp với chuỗi hoặc regexp này. (Chỉ áp dụng nếu không có hàm `specFilter` tùy chỉnh nào được thiết lập)

</Option>

#### invertGrep {#invertgrep}

<Option type="boolean" default="false">

Nếu là true, nó đảo ngược các bài kiểm thử khớp và chỉ chạy các bài kiểm thử không khớp với biểu thức được sử dụng trong `grep`. (Chỉ áp dụng nếu không có hàm `specFilter` tùy chỉnh nào được thiết lập)

</Option>

#### stopOnSpecFailure {#stoponspecfailure}

<Option type="boolean" default="false">

Dừng tệp spec tại spec (`it`) thất bại đầu tiên của nó: các spec khác của tệp sẽ không chạy, kể cả trong các khối `describe` khác. Các tệp spec khác chạy trong worker riêng của chúng và vẫn tiếp tục.

</Option>

#### cleanStack {#cleanstack}

<Option type="boolean" default="true">

Loại bỏ các dòng của các gói `node_modules` khỏi stack trace của các lỗi.

</Option>

#### expectationResultHandler {#expectationresulthandler}

<Option type="Function" default="null">

Được gọi với `(passed, assertion)` cho mỗi expectation, ví dụ để chụp ảnh màn hình khi một expectation thất bại. Nếu hàm ném lỗi đối với một expectation đã vượt qua, expectation đó sẽ thất bại với lỗi đó.

</Option>

### Assertion {#assertions}

Với Jasmine, `expect` global kết hợp các matcher của Jasmine và các [matcher của WebdriverIO](/docs/api/expect-webdriverio):

- Các matcher của Jasmine (`toBe`, `toEqual`, `toHaveBeenCalled`, …) và các matcher mà bạn thêm bằng `jasmine.addMatchers` là đồng bộ. Chúng trả về `undefined`, vì vậy bạn không cần `await`.
- Các matcher của WebdriverIO, các matcher bất đồng bộ của Jasmine (`toBeResolved`, `toBeRejectedWith`, …) và các matcher mà bạn thêm bằng `jasmine.addAsyncMatchers` trả về một promise. Luôn `await` chúng.

Sử dụng `expect()` cho cả hai loại: nó tự động gửi mỗi matcher đến `expect` hoặc `expectAsync` của Jasmine cho bạn. `await expectAsync($('#logo')).toBeDisplayed()` cũng hoạt động. Đối với TypeScript, việc thêm `@wdio/jasmine-framework` vào `types` cũng cung cấp các matcher của WebdriverIO cho `expectAsync()`.

```js
it('checks the page', async () => {
    expect([1, 2]).toHaveSize(2)                                   // Jasmine, đồng bộ
    await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO, bất đồng bộ
    await expect(loadData()).toBeResolved()                        // matcher bất đồng bộ của Jasmine
})
```

`toHaveSize` tồn tại trong cả hai thư viện. Matcher của WebdriverIO chạy trên các giá trị của WebdriverIO: một element, một mảng element hoặc `Element[]` (ví dụ kết quả của `$$().filter()`), một element multi-remote, một browser, một browsing context, một mock, wrapper `some()`, hoặc một promise như `$()` có thể chain. Matcher của Jasmine chạy trên mọi giá trị khác.

Các asymmetric matcher của cả hai thư viện đều hoạt động, trong Jasmine và trong các matcher của WebdriverIO: `jasmine.any()`, `jasmine.objectContaining()`, `jasmine.stringMatching()`, … và `expect.any()`, `expect.stringContaining()`, `expect.oneOf()`, `expect.multiRemote()`, `expect.not.stringContaining()`, …. Để sử dụng `some()`, hãy import nó:

```js
import { some } from 'expect-webdriverio/api'

await expect(some($$('li'))).toHaveAttribute('data-state', 'on')
```

Các phần Jest của `expect` không có sẵn với Jasmine: các matcher chỉ dành cho Jest như `toStrictEqual` hoặc `toHaveLength`, và `expect.soft()`. Để thêm một matcher tùy chỉnh, hãy sử dụng `expect.extend()` trong một tệp spec hoặc hook `before` (xem [Matcher tùy chỉnh](/docs/custommatchers)), hoặc `jasmine.addMatchers` cho matcher đồng bộ và `jasmine.addAsyncMatchers` cho matcher bất đồng bộ.

Đối với TypeScript, hãy thêm `jasmine` vào `types`, xem [Thiết lập TypeScript](/docs/typescript).

## Sử dụng Cucumber {#using-cucumber}

Đầu tiên, cài đặt gói adapter từ NPM:

```bash npm2yarn
npm install @wdio/cucumber-framework --save-dev
```

Nếu bạn muốn sử dụng Cucumber, hãy đặt thuộc tính `framework` thành `cucumber` bằng cách thêm `framework: 'cucumber'` vào [tệp cấu hình](configurationfile).

Các tùy chọn cho Cucumber có thể được cung cấp trong tệp cấu hình với `cucumberOpts`. Xem toàn bộ danh sách tùy chọn [tại đây](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-cucumber-framework#cucumberopts-options). Adapter sử dụng Cucumber 13. `tagExpression` đã bị loại bỏ; hãy lọc bằng `tags`. Xem [hướng dẫn chuyển đổi sang v10](v10-migration#cucumber).

Để bắt đầu nhanh với Cucumber, hãy xem dự án [`cucumber-boilerplate`](https://github.com/webdriverio/cucumber-boilerplate) của chúng tôi, đi kèm với tất cả các step definition bạn cần để bắt đầu, và bạn sẽ có thể viết các tệp feature ngay lập tức.

### Tùy chọn Cucumber {#cucumber-options}

Các tùy chọn sau có thể được áp dụng trong `wdio.conf.js` để cấu hình môi trường Cucumber của bạn bằng thuộc tính `cucumberOpts`:

:::tip Điều chỉnh tùy chọn qua dòng lệnh
Các `cucumberOpts`, chẳng hạn như `tags` tùy chỉnh để lọc bài kiểm thử, có thể được chỉ định qua dòng lệnh. Điều này được thực hiện bằng cách sử dụng định dạng `cucumberOpts.{optionName}="value"`.

Ví dụ, nếu bạn chỉ muốn chạy các bài kiểm thử được gắn tag `@smoke`, bạn có thể sử dụng lệnh sau:

```sh
# Khi bạn chỉ muốn chạy các bài kiểm thử có tag "@smoke"
npx wdio run ./wdio.conf.js --cucumberOpts.tags="@smoke"
npx wdio run ./wdio.conf.js --cucumberOpts.name="some scenario name" --cucumberOpts.failFast
```

Lệnh này đặt tùy chọn `tags` trong `cucumberOpts` thành `@smoke`, đảm bảo rằng chỉ các bài kiểm thử có tag này được thực thi.

:::

#### backtrace {#backtrace}

<Option type="Boolean" default="false">

Hiển thị backtrace đầy đủ cho các lỗi.

</Option>

#### requireModule {#requiremodule}

<Option type="string[]" default="[]">

Require các module trước khi require bất kỳ tệp hỗ trợ nào.

</Option>
Ví dụ:

```js
cucumberOpts: {
    requireModule: ['@babel/register']
    // hoặc
    requireModule: [
        [
            '@babel/register',
            {
                rootMode: 'upward',
                ignore: ['node_modules']
            }
        ]
    ]
 }
 ```

#### failFast {#failfast}

<Option type="boolean" default="false">

Hủy lần chạy khi gặp thất bại đầu tiên.

</Option>

#### name {#name}

<Option type="RegExp[]" default="[]">

Chỉ thực thi các scenario có tên khớp với biểu thức (có thể lặp lại).

</Option>

#### require {#require-1}

<Option type="string[]" default="[]">

Require các tệp chứa step definition của bạn trước khi thực thi các feature. Bạn cũng có thể chỉ định một glob tới các step definition của mình.

</Option>
Ví dụ:

```js
cucumberOpts: {
    require: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### import {#import}

<Option type="String[]" default="[]">

Đường dẫn tới nơi chứa mã hỗ trợ của bạn, dành cho ESM.

</Option>
Ví dụ:

```js
cucumberOpts: {
    import: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### strict {#strict}

<Option type="boolean" default="true">

Làm lần chạy thất bại khi có một step đang chờ (pending). Mặc định là `true`, giống như trong Cucumber. Các reporter vẫn hiển thị step là pending (Cucumber hiển thị nó như một cảnh báo), và worker ghi log một cảnh báo nêu tên các scenario có step hoặc hook đang chờ. Một step chưa được định nghĩa cũng làm lần chạy thất bại kể cả khi không có `strict`, trừ khi [`ignoreUndefinedDefinitions`](#ignoreundefineddefinitions) là `true`.

</Option>

#### tags {#tags}

<Option type="String" default="">

Chỉ thực thi các feature hoặc scenario có tag khớp với biểu thức. Một tệp feature không có scenario nào khớp sẽ được báo cáo là bị bỏ qua và không khởi động phiên trình duyệt nào.
Vui lòng xem [tài liệu Cucumber](https://docs.cucumber.io/cucumber/api/#tag-expressions) để biết thêm chi tiết.

</Option>

#### timeout {#timeout-1}

<Option type="Number" default="60000">

Timeout tính bằng mili giây cho các step definition.

</Option>

#### retry {#retry}

<Option type="Number" default="0">

Chỉ định số lần thử lại các test case thất bại.

</Option>

#### retryTagFilter {#retrytagfilter}

<Option type="String">

Chỉ thử lại các scenario có tag khớp với biểu thức tag. Yêu cầu [`retry`](#retry).

</Option>

#### language {#language}

<Option type="String" default="en">

Ngôn ngữ mặc định cho các tệp feature của bạn

</Option>

#### order {#order}

<Option type="String" default="defined">

Chạy các scenario theo thứ tự của các tệp feature (`'defined'`) hoặc theo thứ tự ngẫu nhiên (`'random'`). Với `'random:<seed>'`, ví dụ `'random:42'`, thứ tự ngẫu nhiên sẽ giống nhau ở mỗi lần chạy. Với `'random'`, log sẽ hiển thị seed của lần chạy (`Random order using seed: 42`).

</Option>

#### format {#format}

<Option type="string[]">

Tên và đường dẫn tệp đầu ra của formatter được sử dụng.
WebdriverIO chủ yếu chỉ hỗ trợ các [Formatter](https://github.com/cucumber/cucumber-js/blob/main/docs/formatters.md) ghi đầu ra vào một tệp. Các formatter không chạy với [`parallelMode`](#parallelmode-1).

</Option>

#### formatOptions {#formatoptions}

<Option type="object">

Các tùy chọn được cung cấp cho formatter

</Option>

#### tagsInTitle {#tagsintitle}

<Option type="Boolean" default="false">

Thêm tag cucumber vào tên feature hoặc scenario

</Option>
***Xin lưu ý rằng đây là tùy chọn dành riêng cho @wdio/cucumber-framework và không được cucumber-js nhận diện***<br/>

#### ignoreUndefinedDefinitions {#ignoreundefineddefinitions}

<Option type="Boolean" default="false">

Báo cáo một step chưa được định nghĩa là pending, với ` (undefined step)` ở cuối tiêu đề của nó, và không làm lần chạy thất bại vì nó.

</Option>
***Xin lưu ý rằng đây là tùy chọn dành riêng cho @wdio/cucumber-framework và không được cucumber-js nhận diện***<br/>

#### failAmbiguousDefinitions {#failambiguousdefinitions}

<Option type="Boolean" default="false">

Báo cáo một step mơ hồ (một step khớp với nhiều hơn một step definition) là thất bại, kèm theo danh sách các step definition khớp. Với `false`, step được báo cáo là bị bỏ qua, với danh sách đó làm lý do. Trong cả hai trường hợp, lần chạy đều thất bại. Ngoại lệ: khi không có `parallelMode`, lần chạy sẽ vượt qua với `ignoreUndefinedDefinitions: true` và `failAmbiguousDefinitions: false`.

</Option>
***Xin lưu ý rằng đây là tùy chọn dành riêng cho @wdio/cucumber-framework và không được cucumber-js nhận diện***<br/>

#### profiles {#profiles}

<Option type="string[]" default="[]">

Các profile của tệp cấu hình Cucumber được sử dụng.

</Option>
Cucumber hợp nhất các giá trị theo thứ tự sau: các giá trị mặc định của Cucumber, sau đó là các profile hoặc tệp cấu hình (khi không có [`file`](#file), là tệp mặc định của Cucumber trong thư mục làm việc, ví dụ `cucumber.js`), rồi đến `cucumberOpts`. Vì vậy, một giá trị trong `cucumberOpts` được ưu tiên hơn profile, và một giá trị của profile được ưu tiên hơn giá trị mặc định của Cucumber. `tags` và `retryTagFilter` của cả hai được nối với nhau bằng `and`, và các danh sách (ví dụ `require`, `import`, `name`) được cộng gộp lại. Một thư mục trong `require` hoặc `import` của profile sẽ không được tải (hãy sử dụng glob). `paths`, `requireModule` và `loader` của một profile hoặc tệp cấu hình không được sử dụng: các tệp feature đến từ `specs`, các module đến từ `cucumberOpts.requireModule`, và worker sẽ ghi log một cảnh báo. `parallel` và `shard` của profile cũng không được sử dụng (WebdriverIO chạy các worker), và profile không bật `publish`: hãy thiết lập nó trong `cucumberOpts`.

#### file {#file}

<Option type="string | false" default="undefined">

Đường dẫn của tệp cấu hình Cucumber cần tải (tuyệt đối, hoặc tính từ thư mục làm việc), hoặc `false` để không tải tệp nào. Khi không có tùy chọn này, Cucumber sẽ tìm các tệp cấu hình mặc định của nó.

</Option>

#### dryRun {#dryrun}

<Option type="Boolean" default="false">

Không chạy step và hook nào: Cucumber chỉ khớp mỗi step với các step definition của nó, vì vậy các step chưa được định nghĩa và mơ hồ vẫn được báo cáo. Lần chạy không thất bại.

</Option>

#### worldParameters {#worldparameters}

<Option type="object" default="{}">

Các tham số cho World của bạn, dưới dạng `this.parameters`.

</Option>

#### scenarioLevelReporter {#scenariolevelreporter}

<Option type="Boolean" default="false">

Báo cáo mỗi scenario như một bài kiểm thử. Các step và hook của nó không được báo cáo. `BeforeAll` / `AfterAll` vẫn được báo cáo, như một hook của feature.

</Option>
***Xin lưu ý rằng đây là tùy chọn dành riêng cho @wdio/cucumber-framework và không được cucumber-js nhận diện***<br/>

#### parallelMode {#parallelmode-1}

<Option type="'contexts' | 'userContexts'" default="undefined">

Chạy đồng thời các scenario của một tệp feature, mỗi scenario trong một browsing context WebDriver BiDi riêng. `'contexts'` chia sẻ cookie và storage giữa các scenario, `'userContexts'` cô lập chúng. Yêu cầu capability `'wdio:experimentalBiDiCommands': true`. Xem [Kiểm thử song song trong một tệp Spec](./ParallelTests.md).

</Option>
***Xin lưu ý rằng đây là tùy chọn dành riêng cho @wdio/cucumber-framework và không được cucumber-js nhận diện***<br/>

#### maxParallelContexts {#maxparallelcontexts-1}

<Option type="number" default="os.cpus().length">

Số lượng scenario chạy đồng thời khi [`parallelMode`](#parallelmode-1) được thiết lập. Xem [Kiểm thử song song trong một tệp Spec](./ParallelTests.md#options).

</Option>
***Xin lưu ý rằng đây là tùy chọn dành riêng cho @wdio/cucumber-framework và không được cucumber-js nhận diện***<br/>

### Bỏ qua bài kiểm thử trong cucumber {#skipping-tests-in-cucumber}

Lưu ý rằng nếu bạn muốn bỏ qua một bài kiểm thử bằng các khả năng lọc kiểm thử thông thường của cucumber có sẵn trong `cucumberOpts`, bạn sẽ bỏ qua nó cho tất cả các trình duyệt và thiết bị được cấu hình trong capabilities. Để có thể bỏ qua các scenario chỉ cho những tổ hợp capability cụ thể mà không cần khởi động phiên khi không cần thiết, webdriverio cung cấp cú pháp tag đặc biệt sau cho cucumber:

`@skip([condition])`

trong đó condition là một tổ hợp tùy chọn của các thuộc tính capability cùng với giá trị của chúng, mà khi **tất cả** đều khớp sẽ khiến scenario hoặc feature được gắn tag bị bỏ qua. Tất nhiên, bạn có thể thêm nhiều tag vào scenario và feature để bỏ qua bài kiểm thử trong nhiều điều kiện khác nhau.

Bạn cũng có thể sử dụng annotation '@skip' để bỏ qua bài kiểm thử mà không cần thay đổi `tags`. Trong trường hợp này, các bài kiểm thử bị bỏ qua sẽ được hiển thị trong báo cáo kiểm thử.

Dưới đây là một số ví dụ về cú pháp này:
- `@skip` hoặc `@skip()`: sẽ luôn bỏ qua mục được gắn tag
- `@skip(browserName="chrome")`: bài kiểm thử sẽ không được thực thi trên trình duyệt chrome.
- `@skip(browserName="firefox";platformName="linux")`: sẽ bỏ qua bài kiểm thử khi thực thi firefox trên linux.
- `@skip(browserName=["chrome","firefox"])`: các mục được gắn tag sẽ bị bỏ qua cho cả trình duyệt chrome và firefox.
- `@skip(browserName=/i.*explorer/)`: các capability có trình duyệt khớp với regexp sẽ bị bỏ qua (như `iexplorer`, `internet explorer`, `internet-explorer`, ...).

### Import Step Definition Helper {#import-step-definition-helper}

Để sử dụng các step definition helper như `Given`, `When` hoặc `Then` hoặc các hook, bạn cần import chúng từ `@cucumber/cucumber`, ví dụ như sau:

```js
import { Given, When, Then } from '@cucumber/cucumber'
```

Bây giờ, nếu bạn đã sử dụng Cucumber cho các loại kiểm thử khác không liên quan đến WebdriverIO với một phiên bản cụ thể, bạn cần import các helper này trong các bài kiểm thử e2e từ gói Cucumber của WebdriverIO, ví dụ:

```js
import { Given, When, Then, world, context } from '@wdio/cucumber-framework'
```

Điều này đảm bảo rằng bạn sử dụng đúng các helper trong framework WebdriverIO và cho phép bạn sử dụng một phiên bản Cucumber độc lập cho các loại kiểm thử khác.

### Xuất bản báo cáo {#publishing-report}

Cucumber cung cấp tính năng xuất bản báo cáo lần chạy kiểm thử của bạn lên `https://reports.cucumber.io/`, có thể được kiểm soát bằng cách thiết lập cờ `publish` trong `cucumberOpts` hoặc bằng cách cấu hình biến môi trường `CUCUMBER_PUBLISH_TOKEN`. Tuy nhiên, khi bạn sử dụng `WebdriverIO` để thực thi kiểm thử, cách tiếp cận này có một hạn chế. Nó cập nhật báo cáo riêng biệt cho từng tệp feature, khiến việc xem một báo cáo tổng hợp trở nên khó khăn.

Để khắc phục hạn chế này, chúng tôi đã giới thiệu một phương thức dựa trên promise có tên `publishCucumberReport` trong `@wdio/cucumber-framework`. Phương thức này nên được gọi trong hook `onComplete`, đây là nơi tối ưu để gọi nó. `publishCucumberReport` yêu cầu đầu vào là thư mục báo cáo nơi lưu trữ các báo cáo cucumber message.

Bạn có thể tạo các báo cáo `cucumber message` bằng cách cấu hình tùy chọn `format` trong `cucumberOpts`. Rất khuyến khích cung cấp một tên tệp động trong tùy chọn định dạng `cucumber message` để tránh ghi đè báo cáo và đảm bảo mỗi lần chạy kiểm thử được ghi lại chính xác.

Trước khi sử dụng hàm này, hãy đảm bảo thiết lập các biến môi trường sau:
- CUCUMBER_PUBLISH_REPORT_URL: URL nơi bạn muốn xuất bản báo cáo Cucumber. Nếu không được cung cấp, URL mặc định 'https://messages.cucumber.io/api/reports' sẽ được sử dụng.
- CUCUMBER_PUBLISH_REPORT_TOKEN: Token ủy quyền cần thiết để xuất bản báo cáo. Nếu token này không được thiết lập, hàm sẽ thoát mà không xuất bản báo cáo.

Dưới đây là ví dụ về các cấu hình cần thiết và mẫu mã để triển khai:

```javascript
import { v4 as uuidv4 } from 'uuid'
import { publishCucumberReport } from '@wdio/cucumber-framework';

export const config = {
    // ... Các tùy chọn cấu hình khác
    cucumberOpts: {
        // ... Cấu hình tùy chọn Cucumber
        format: [
            ['message', `./reports/${uuidv4()}.ndjson`],
            ['json', './reports/test-report.json']
        ]
    },
    async onComplete() {
        await publishCucumberReport('./reports');
    }
}
```

Xin lưu ý rằng `./reports/` là thư mục nơi các báo cáo `cucumber message` sẽ được lưu trữ.

## Sử dụng Vitest {#using-vitest}

`@wdio/vitest-framework` chạy các spec được viết theo cú pháp [Vitest](https://vitest.dev/) thông qua WDIO testrunner. Hãy sử dụng nó khi bạn muốn dùng API của Vitest, đặc biệt là [fixture](pageobjects#page-objects-as-fixtures) và `test.concurrent`. Nếu không, Mocha là lựa chọn mặc định. Hướng dẫn [Framework Vitest](vitest-framework) trình bày về các tùy chọn, global, hook, mocking, snapshot, retry và các hạn chế.

Đối với một dự án E2E mới cho web hoặc mobile, hãy chạy `npm init wdio@latest . -- --framework vitest`, hoặc chọn Vitest trong trình hướng dẫn. Đối với một dự án hiện có, hãy chạy `npx wdio install framework vitest`. Lệnh này cài đặt adapter và `vitest`, và thiết lập `framework: 'vitest'`. Nó không thêm `vitestOpts`.

Để tự cài đặt các gói, hãy làm theo các bước dưới đây.

Cài đặt gói adapter, `@wdio/local-runner` và `vitest` từ NPM:

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner vitest --save-dev
```

Sau đó thiết lập `framework: 'vitest'` trong [tệp cấu hình](configurationfile) của bạn:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    framework: 'vitest',
    specs: ['./test/specs/**/*.spec.ts'],
    baseUrl: 'https://the-internet.herokuapp.com',
    capabilities: [{ browserName: 'chrome', webSocketUrl: true, 'wdio:experimentalBiDiCommands': true }],
    vitestOpts: {
        parallelMode: 'userContexts'
    }
}
```

Chạy nó bằng `npx wdio run wdio.conf.ts`.

## Sử dụng Serenity/JS {#using-serenityjs}

[Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) là một framework mã nguồn mở được thiết kế để giúp việc kiểm thử chấp nhận và kiểm thử hồi quy các hệ thống phần mềm phức tạp trở nên nhanh hơn, mang tính cộng tác cao hơn và dễ mở rộng hơn.

Đối với các bộ kiểm thử WebdriverIO, Serenity/JS cung cấp:
- [Báo cáo nâng cao](https://serenity-js.org/handbook/reporting/?pk_campaign=wdio8&pk_source=webdriver.io) - Bạn có thể sử dụng Serenity/JS
  như một sự thay thế trực tiếp cho bất kỳ framework WebdriverIO tích hợp sẵn nào để tạo ra các báo cáo thực thi kiểm thử chuyên sâu và tài liệu sống (living documentation) cho dự án của bạn.
- [API Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) - Để giúp mã kiểm thử của bạn có tính di động và có thể tái sử dụng giữa các dự án và nhóm,
  Serenity/JS cung cấp cho bạn một [lớp trừu tượng](https://serenity-js.org/api/webdriverio?pk_campaign=wdio8&pk_source=webdriver.io) tùy chọn bên trên các API gốc của WebdriverIO.
- [Thư viện tích hợp](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io) - Đối với các bộ kiểm thử tuân theo Screenplay Pattern,
  Serenity/JS cũng cung cấp các thư viện tích hợp tùy chọn giúp bạn viết [kiểm thử API](https://serenity-js.org/api/rest/?pk_campaign=wdio8&pk_source=webdriver.io),
  [quản lý máy chủ cục bộ](https://serenity-js.org/api/local-server/?pk_campaign=wdio8&pk_source=webdriver.io), [thực hiện assertion](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io), và nhiều hơn nữa!

![Serenity BDD Report Example](/img/serenity-bdd-reporter.png)

### Cài đặt Serenity/JS {#installing-serenityjs}

Để thêm Serenity/JS vào một [dự án WebdriverIO hiện có](https://webdriver.io/docs/gettingstarted), hãy cài đặt các module Serenity/JS sau từ NPM:

```sh npm2yarn
npm install @serenity-js/{core,web,webdriverio,assertions,console-reporter,serenity-bdd} --save-dev
```

Tìm hiểu thêm về các module Serenity/JS:
- [`@serenity-js/core`](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/web`](https://serenity-js.org/api/web/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/webdriverio`](https://serenity-js.org/api/webdriverio/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/assertions`](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/console-reporter`](https://serenity-js.org/api/console-reporter/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io)

### Cấu hình Serenity/JS {#configuring-serenityjs}

Để kích hoạt tích hợp với Serenity/JS, hãy cấu hình WebdriverIO như sau:

<Tabs>
<TabItem value="wdio-conf-typescript" label="TypeScript" default>

```typescript title="wdio.conf.ts"
import { WebdriverIOConfig } from '@serenity-js/webdriverio';

export const config: WebdriverIOConfig = {

    // Yêu cầu WebdriverIO sử dụng framework Serenity/JS
    framework: '@serenity-js/webdriverio',

    // Cấu hình Serenity/JS
    serenity: {
        // Cấu hình Serenity/JS để sử dụng adapter phù hợp cho test runner của bạn
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // Đăng ký các dịch vụ báo cáo của Serenity/JS, còn gọi là "stage crew"
        crew: [
            // Tùy chọn, in kết quả thực thi kiểm thử ra đầu ra chuẩn
            '@serenity-js/console-reporter',

            // Tùy chọn, tạo báo cáo Serenity BDD và tài liệu sống (HTML)
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],

            // Tùy chọn, tự động chụp ảnh màn hình khi tương tác thất bại
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // Cấu hình Cucumber runner của bạn
    cucumberOpts: {
        // xem các tùy chọn cấu hình Cucumber bên dưới
    },

    // ... hoặc Jasmine runner
    jasmineOpts: {
        // xem các tùy chọn cấu hình Jasmine bên dưới
    },

    // ... hoặc Mocha runner
    mochaOpts: {
        // xem các tùy chọn cấu hình Mocha bên dưới
    },

    runner: 'local',

    // Bất kỳ cấu hình WebdriverIO nào khác
};
```

</TabItem>
<TabItem value="wdio-conf-javascript" label="JavaScript">

```typescript title="wdio.conf.js"
export const config = {

    // Yêu cầu WebdriverIO sử dụng framework Serenity/JS
    framework: '@serenity-js/webdriverio',

    // Cấu hình Serenity/JS
    serenity: {
        // Cấu hình Serenity/JS để sử dụng adapter phù hợp cho test runner của bạn
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // Đăng ký các dịch vụ báo cáo của Serenity/JS, còn gọi là "stage crew"
        crew: [
            '@serenity-js/console-reporter',
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // Cấu hình Cucumber runner của bạn
    cucumberOpts: {
        // xem các tùy chọn cấu hình Cucumber bên dưới
    },

    // ... hoặc Jasmine runner
    jasmineOpts: {
        // xem các tùy chọn cấu hình Jasmine bên dưới
    },

    // ... hoặc Mocha runner
    mochaOpts: {
        // xem các tùy chọn cấu hình Mocha bên dưới
    },

    runner: 'local',

    // Bất kỳ cấu hình WebdriverIO nào khác
};
```

</TabItem>
</Tabs>

Tìm hiểu thêm về:
- [Các tùy chọn cấu hình Cucumber của Serenity/JS](https://serenity-js.org/api/cucumber-adapter/interface/CucumberConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Các tùy chọn cấu hình Jasmine của Serenity/JS](https://serenity-js.org/api/jasmine-adapter/interface/JasmineConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Các tùy chọn cấu hình Mocha của Serenity/JS](https://serenity-js.org/api/mocha-adapter/interface/MochaConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Tệp cấu hình WebdriverIO](configurationfile)

### Tạo báo cáo Serenity BDD và tài liệu sống {#producing-serenity-bdd-reports-and-living-documentation}

[Báo cáo Serenity BDD và tài liệu sống](https://serenity-bdd.github.io/docs/reporting/the_serenity_reports) được tạo bởi [Serenity BDD CLI](https://github.com/serenity-bdd/serenity-core/tree/main/serenity-cli),
một chương trình Java được tải xuống và quản lý bởi module [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io).

Để tạo báo cáo Serenity BDD, bộ kiểm thử của bạn phải:
- tải xuống Serenity BDD CLI, bằng cách gọi `serenity-bdd update`, lệnh này lưu cache tệp `jar` của CLI cục bộ
- tạo các báo cáo Serenity BDD `.json` trung gian, bằng cách đăng ký [`SerenityBDDReporter`](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io) theo [hướng dẫn cấu hình](#configuring-serenityjs)
- gọi Serenity BDD CLI khi bạn muốn tạo báo cáo, bằng cách gọi `serenity-bdd run`

Mẫu được sử dụng bởi tất cả các [Project Template của Serenity/JS](https://serenity-js.org/handbook/project-templates/?pk_campaign=wdio8&pk_source=webdriver.io#webdriverio) dựa
trên việc sử dụng:
- một script NPM [`postinstall`](https://docs.npmjs.com/cli/v9/using-npm/scripts#life-cycle-operation-order) để tải xuống Serenity BDD CLI
- [`npm-failsafe`](https://www.npmjs.com/package/npm-failsafe) để chạy quy trình báo cáo ngay cả khi bản thân bộ kiểm thử đã thất bại (đó chính xác là lúc bạn cần báo cáo kiểm thử nhất...).
- [`rimraf`](https://www.npmjs.com/package/rimraf) như một phương pháp tiện lợi để xóa mọi báo cáo kiểm thử còn sót lại từ lần chạy trước

```json title="package.json"
{
  "scripts": {
    "postinstall": "serenity-bdd update",
    "clean": "rimraf target",
    "test": "failsafe clean test:execute test:report",
    "test:execute": "wdio wdio.conf.ts",
    "test:report": "serenity-bdd run"
  }
}
```

Để tìm hiểu thêm về `SerenityBDDReporter`, vui lòng tham khảo:
- hướng dẫn cài đặt trong [tài liệu `@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io),
- các ví dụ cấu hình trong [tài liệu API `SerenityBDDReporter`](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io),
- [các ví dụ Serenity/JS trên GitHub](https://github.com/serenity-js/serenity-js/tree/main/examples).

### Sử dụng API Screenplay Pattern của Serenity/JS {#using-serenityjs-screenplay-pattern-apis}

[Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) là một cách tiếp cận sáng tạo, lấy người dùng làm trung tâm để viết các bài kiểm thử chấp nhận tự động chất lượng cao. Nó hướng bạn tới việc sử dụng hiệu quả các lớp trừu tượng,
giúp các scenario kiểm thử của bạn nắm bắt được ngôn ngữ nghiệp vụ trong lĩnh vực của bạn, và khuyến khích các thói quen kiểm thử và kỹ thuật phần mềm tốt trong nhóm của bạn.

Theo mặc định, khi bạn đăng ký `@serenity-js/webdriverio` làm `framework` WebdriverIO của mình,
Serenity/JS cấu hình một [cast](https://serenity-js.org/api/core/class/Cast/?pk_campaign=wdio8&pk_source=webdriver.io) mặc định gồm các [actor](https://serenity-js.org/api/core/class/Actor/?pk_campaign=wdio8&pk_source=webdriver.io),
trong đó mỗi actor có thể:
- [`BrowseTheWebWithWebdriverIO`](https://serenity-js.org/api/webdriverio/class/BrowseTheWebWithWebdriverIO/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`TakeNotes.usingAnEmptyNotepad()`](https://serenity-js.org/api/core/class/TakeNotes/?pk_campaign=wdio8&pk_source=webdriver.io)

Điều này đủ để giúp bạn bắt đầu đưa các scenario kiểm thử tuân theo Screenplay Pattern vào ngay cả một bộ kiểm thử hiện có, ví dụ:

```typescript title="specs/example.spec.ts"
import { actorCalled } from '@serenity-js/core'
import { Navigate, Page } from '@serenity-js/web'
import { Ensure, equals } from '@serenity-js/assertions'

describe('My awesome website', () => {
    it('can have test scenarios that follow the Screenplay Pattern', async () => {
        await actorCalled('Alice').attemptsTo(
            Navigate.to(`https://webdriver.io`),
            Ensure.that(
                Page.current().title(),
                equals(`WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO`)
            ),
        )
    })

    it('can have non-Screenplay scenarios too', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser)
            .toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

Để tìm hiểu thêm về Screenplay Pattern, hãy xem:
- [Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Kiểm thử web với Serenity/JS](https://serenity-js.org/handbook/web-testing/?pk_campaign=wdio8&pk_source=webdriver.io)
- ["BDD in Action, Second Edition"](https://www.manning.com/books/bdd-in-action-second-edition)