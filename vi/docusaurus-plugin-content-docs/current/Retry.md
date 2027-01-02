---
id: retry
title: Chạy lại các bài kiểm thử không ổn định
description: "Chạy lại các bài kiểm thử không ổn định (flaky) trong Mocha, Jasmine hoặc Cucumber, chạy lại toàn bộ tệp spec và chạy một bài kiểm thử cụ thể nhiều lần để phát hiện tính không ổn định."
---

Bạn có thể chạy lại một số bài kiểm thử nhất định bằng testrunner của WebdriverIO khi chúng tỏ ra không ổn định do những yếu tố như mạng chập chờn hoặc race condition. (Tuy nhiên, không nên chỉ đơn giản tăng số lần chạy lại nếu các bài kiểm thử trở nên không ổn định!)

## Chạy lại các suite trong Mocha {#rerun-suites-in-mocha}

Kể từ phiên bản 3 của Mocha, bạn có thể chạy lại toàn bộ test suite (mọi thứ bên trong một khối `describe`). Nếu bạn sử dụng Mocha, bạn nên ưu tiên cơ chế thử lại này thay vì cách triển khai của WebdriverIO vốn chỉ cho phép bạn chạy lại một số khối kiểm thử nhất định (mọi thứ bên trong một khối `it`). Để sử dụng phương thức `this.retries()`, khối suite `describe` phải sử dụng một hàm không ràng buộc `function(){}` thay vì hàm mũi tên `() => {}`, như được mô tả trong [tài liệu Mocha](https://mochajs.org/#arrow-functions). Khi sử dụng Mocha, bạn cũng có thể đặt số lần thử lại cho tất cả các spec bằng `mochaOpts.retries` trong tệp `wdio.conf.js` của bạn.

Đây là một ví dụ:

```js
describe('retries', function () {
    // Thử lại tất cả các bài kiểm thử trong suite này tối đa 4 lần
    this.retries(4)

    beforeEach(async () => {
        await browser.url('http://www.yahoo.com')
    })

    it('should succeed on the 3rd try', async function () {
        // Chỉ định bài kiểm thử này chỉ thử lại tối đa 2 lần
        this.retries(2)
        console.log('run')
        await expect($('.foo')).toBeDisplayed()
    })
})
```

## Chạy lại từng bài kiểm thử riêng lẻ trong Jasmine hoặc Mocha {#rerun-single-tests-in-jasmine-or-mocha}

Để chạy lại một khối kiểm thử nhất định, bạn chỉ cần truyền số lần chạy lại làm tham số cuối cùng sau hàm của khối kiểm thử:

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
  ]
}>
<TabItem value="mocha">

```js
describe('my flaky app', () => {
    /**
     * spec chạy tối đa 4 lần (1 lần chạy thực tế + 3 lần chạy lại)
     */
    it('should rerun a test at least 3 times', async function () {
        console.log(this.wdioRetries) // trả về số lần thử lại
        // ...
    }, 3)
})
```

Điều tương tự cũng áp dụng cho các hook:

```js
describe('my flaky app', () => {
    /**
     * hook chạy tối đa 2 lần (1 lần chạy thực tế + 1 lần chạy lại)
     */
    beforeEach(async () => {
        // ...
    }, 1)

    // ...
})
```

</TabItem>
<TabItem value="jasmine">

```js
describe('my flaky app', () => {
    /**
     * spec chạy tối đa 4 lần (1 lần chạy thực tế + 3 lần chạy lại)
     */
    it('should rerun a test at least 3 times', async function () {
        console.log(this.wdioRetries) // trả về số lần thử lại
        // ...
    }, jasmine.DEFAULT_TIMEOUT_INTERVAL, 3)
})
```

Điều tương tự cũng áp dụng cho các hook:

```js
describe('my flaky app', () => {
    /**
     * hook chạy tối đa 2 lần (1 lần chạy thực tế + 1 lần chạy lại)
     */
    beforeEach(async () => {
        // ...
    }, jasmine.DEFAULT_TIMEOUT_INTERVAL, 1)

    // ...
})
```

Nếu bạn đang sử dụng Jasmine, tham số thứ hai được dành riêng cho timeout. Để áp dụng tham số thử lại, bạn cần đặt timeout về giá trị mặc định `jasmine.DEFAULT_TIMEOUT_INTERVAL` rồi sau đó truyền số lần thử lại của bạn.

</TabItem>
</Tabs>

Cơ chế thử lại này chỉ cho phép thử lại từng hook hoặc khối kiểm thử riêng lẻ. Nếu bài kiểm thử của bạn đi kèm với một hook để thiết lập ứng dụng, hook đó sẽ không được chạy. [Mocha cung cấp](https://mochajs.org/#retry-tests) cơ chế thử lại bài kiểm thử gốc có hành vi này, trong khi Jasmine thì không. Bạn có thể truy cập số lần thử lại đã thực hiện trong hook `afterTest`.

Với Mocha, tất cả các lần thử của một bài kiểm thử hoặc hook dùng chung timeout của nó: Mocha khởi động bộ đếm thời gian một lần và đánh dấu bài kiểm thử là thất bại khi tổng thời gian của tất cả các lần thử vượt quá timeout. Vì vậy, cơ chế này thử lại một bài kiểm thử hoặc hook bị thất bại (ví dụ như một assertion hoặc lệnh thất bại), nhưng không thử lại khi bị hết timeout, vì lần thử sau sẽ không thể hoàn thành kịp thời gian. Lỗi timeout của một bài kiểm thử hoặc hook có sử dụng cơ chế thử lại của WebdriverIO sẽ ghi rõ lần thử bị hết thời gian, ví dụ `(WDIO attempt 2/3)`. Đối với các bài kiểm thử có thể bị hết timeout, hãy sử dụng [cơ chế thử lại của Mocha](https://mochajs.org/#retry-tests) (`this.retries()`): Mocha chạy lại mỗi lần thử với đầy đủ thời gian timeout.

## Chạy lại trong Cucumber {#rerunning-in-cucumber}

### Chạy lại toàn bộ suite trong Cucumber {#rerun-full-suites-in-cucumber}

Đối với cucumber >=6, bạn có thể cung cấp tùy chọn cấu hình [`retry`](https://github.com/cucumber/cucumber-js/blob/master/docs/cli.md#retry-failing-tests) cùng với tham số tùy chọn `retryTagFilter` để tất cả hoặc một số kịch bản (scenario) thất bại của bạn được thử lại thêm cho đến khi thành công.

### Chạy lại Step Definition trong Cucumber {#rerun-step-definitions-in-cucumber}

Để định nghĩa số lần chạy lại cho một step definition nhất định, chỉ cần áp dụng tùy chọn retry cho nó, như sau:

```js
export default function () {
    /**
     * step definition chạy tối đa 3 lần (1 lần chạy thực tế + 2 lần chạy lại)
     */
    this.Given(/^some step definition$/, { wrapperOptions: { retry: 2 } }, async () => {
        // ...
    })
    // ...
})
```

Việc chạy lại chỉ có thể được định nghĩa trong tệp step definition của bạn, không bao giờ trong tệp feature.

## Thêm thử lại theo từng tệp spec {#add-retries-on-a-per-specfile-basis}

Trước đây, chỉ có cơ chế thử lại ở cấp độ bài kiểm thử và suite, vốn phù hợp trong hầu hết các trường hợp.

Nhưng trong bất kỳ bài kiểm thử nào liên quan đến trạng thái (chẳng hạn như trên máy chủ hoặc trong cơ sở dữ liệu), trạng thái có thể bị để lại ở tình trạng không hợp lệ sau lần kiểm thử thất bại đầu tiên. Mọi lần thử lại tiếp theo có thể không có cơ hội vượt qua, do trạng thái không hợp lệ mà chúng bắt đầu cùng.

Một instance `browser` mới được tạo cho mỗi tệp spec, điều này khiến đây trở thành nơi lý tưởng để hook và thiết lập bất kỳ trạng thái nào khác (máy chủ, cơ sở dữ liệu). Thử lại ở cấp độ này có nghĩa là toàn bộ quá trình thiết lập sẽ đơn giản được lặp lại, giống như thể đó là một tệp spec mới.

Framework Vitest bỏ qua `specFileRetries`: hãy sử dụng `vitestOpts.retry`.

```js title="wdio.conf.js"
export const config = {
    // ...
    /**
     * Số lần thử lại toàn bộ tệp spec khi nó thất bại
     */
    specFileRetries: 1,
    /**
     * Độ trễ tính bằng giây giữa các lần thử lại tệp spec
     */
    specFileRetriesDelay: 0,
    /**
     * Các tệp spec được thử lại sẽ được chèn vào đầu hàng đợi và được thử lại ngay lập tức
     */
    specFileRetriesDeferred: false
}
```

## Chạy một bài kiểm thử cụ thể nhiều lần {#run-a-specific-test-multiple-times}

Điều này giúp ngăn chặn việc đưa các bài kiểm thử không ổn định vào codebase. Bằng cách thêm tùy chọn cli `--repeat`, nó sẽ chạy các spec hoặc suite được chỉ định N lần. Khi sử dụng cờ cli này, cờ `--spec` hoặc `--suite` cũng phải được chỉ định.

Khi thêm các bài kiểm thử mới vào codebase, đặc biệt là thông qua quy trình CI/CD, các bài kiểm thử có thể vượt qua và được merge nhưng sau đó lại trở nên không ổn định. Tính không ổn định này có thể đến từ nhiều nguyên nhân như sự cố mạng, tải máy chủ, kích thước cơ sở dữ liệu, v.v. Sử dụng cờ `--repeat` trong quy trình CD/CD của bạn có thể giúp phát hiện các bài kiểm thử không ổn định này trước khi chúng được merge vào codebase chính.

Một chiến lược có thể sử dụng là chạy các bài kiểm thử như bình thường trong quy trình CI/CD, nhưng nếu bạn đang thêm một bài kiểm thử mới, bạn có thể chạy thêm một lượt kiểm thử khác với spec mới được chỉ định trong `--spec` cùng với `--repeat` để nó chạy bài kiểm thử mới x lần. Nếu bài kiểm thử thất bại ở bất kỳ lần nào, bài kiểm thử sẽ không được merge và cần được xem xét lý do tại sao nó thất bại.

```sh
# Lệnh này sẽ chạy spec example.e2e.js 5 lần
npx wdio run ./wdio.conf.js --spec example.e2e.js --repeat 5
```