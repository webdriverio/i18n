---
id: organizingsuites
title: Tổ chức Test Suite
description: "Tổ chức một test suite ngày càng lớn bằng cách chia sẻ các file cấu hình, nhóm các spec thành suite, chạy spec tuần tự và bao gồm hoặc loại trừ các bài test."
---

Khi dự án phát triển, số lượng integration test chắc chắn sẽ ngày càng tăng. Điều này làm tăng thời gian build và giảm năng suất.

Để tránh điều này, bạn nên chạy các bài test song song. WebdriverIO đã kiểm thử từng spec (hoặc _feature file_ trong Cucumber) song song trong một session duy nhất. Nhìn chung, hãy cố gắng chỉ kiểm thử một tính năng duy nhất trong mỗi file spec. Cố gắng không đặt quá nhiều hoặc quá ít bài test trong một file. (Tuy nhiên, không có quy tắc vàng nào ở đây.)

Khi các bài test của bạn đã có nhiều file spec, bạn nên bắt đầu chạy chúng đồng thời. Để làm vậy, hãy điều chỉnh thuộc tính `maxInstances` trong file cấu hình. WebdriverIO cho phép bạn chạy test với mức độ đồng thời tối đa—nghĩa là dù bạn có bao nhiêu file và bài test, tất cả đều có thể chạy song song.  (Điều này vẫn phụ thuộc vào một số giới hạn nhất định, như CPU của máy tính, các hạn chế về đồng thời, v.v.)

> Giả sử bạn có 3 capability khác nhau (Chrome, Firefox và Safari) và bạn đã đặt `maxInstances` là `1`. WDIO test runner sẽ tạo ra 3 tiến trình. Do đó, nếu bạn có 10 file spec và đặt `maxInstances` là `10`, _tất cả_ các file spec sẽ được kiểm thử đồng thời, và 30 tiến trình sẽ được tạo ra.

Bạn có thể định nghĩa thuộc tính `maxInstances` ở mức toàn cục để thiết lập thuộc tính này cho tất cả các trình duyệt.

Nếu bạn tự vận hành WebDriver grid, bạn có thể (ví dụ) có nhiều tài nguyên cho một trình duyệt hơn so với trình duyệt khác. Trong trường hợp đó, bạn có thể _giới hạn_ `maxInstances` trong đối tượng capability của mình:

```js
// wdio.conf.js
export const config = {
    // ...
    // đặt maxInstance cho tất cả trình duyệt
    maxInstances: 10,
    // ...
    capabilities: [{
        browserName: 'firefox'
    }, {
        // maxInstances có thể được ghi đè cho từng capability. Vì vậy nếu bạn có một WebDriver
        // grid nội bộ chỉ có 5 instance firefox khả dụng, bạn có thể đảm bảo rằng không quá
        // 5 instance được khởi động cùng lúc.
        browserName: 'chrome'
    }],
    // ...
}
```

Để chạy đồng thời cả các bài test *bên trong* một file spec, mỗi bài trong một cửa sổ trình duyệt riêng, hãy xem [Parallel Tests in a Spec File](./ParallelTests.md).

## Kế thừa từ file cấu hình chính {#inherit-from-main-config-file}

Nếu bạn chạy test suite trong nhiều môi trường (ví dụ: dev và integration), việc sử dụng nhiều file cấu hình có thể giúp mọi thứ dễ quản lý hơn.

Tương tự như [khái niệm page object](pageobjects), điều đầu tiên bạn cần là một file cấu hình chính. File này chứa tất cả các cấu hình được chia sẻ giữa các môi trường.

Sau đó tạo một file cấu hình khác cho mỗi môi trường, và bổ sung cấu hình chính bằng các cấu hình dành riêng cho môi trường đó:

```js
// wdio.dev.config.js
import { deepmerge } from 'deepmerge-ts'
import wdioConf from './wdio.conf.js'

// dùng file cấu hình chính làm mặc định nhưng ghi đè thông tin dành riêng cho môi trường
export const config = deepmerge(wdioConf.config, {
    capabilities: [
        // định nghĩa thêm các capability ở đây
        // ...
    ],

    // chạy test trên sauce thay vì chạy cục bộ
    user: process.env.SAUCE_USERNAME,
    key: process.env.SAUCE_ACCESS_KEY,
    services: ['sauce']
}, { clone: false })

// thêm một reporter bổ sung
config.reporters.push('allure')
```

## Nhóm các test spec thành suite {#grouping-test-specs-in-suites}

Bạn có thể nhóm các test spec thành suite và chỉ chạy một suite cụ thể thay vì chạy tất cả.

Đầu tiên, định nghĩa các suite trong cấu hình WDIO của bạn:

```js
// wdio.conf.js
export const config = {
    // định nghĩa tất cả các bài test
    specs: ['./test/specs/**/*.spec.js'],
    // ...
    // định nghĩa các suite cụ thể
    suites: {
        login: [
            './test/specs/login.success.spec.js',
            './test/specs/login.failure.spec.js'
        ],
        otherFeature: [
            // ...
        ]
    },
    // ...
}
```

Bây giờ, nếu bạn chỉ muốn chạy một suite duy nhất, bạn có thể truyền tên suite làm tham số CLI:

```sh
wdio wdio.conf.js --suite login
```

Hoặc chạy nhiều suite cùng lúc:

```sh
wdio wdio.conf.js --suite login --suite otherFeature
```

## Nhóm các test spec để chạy tuần tự {#grouping-test-specs-to-run-sequentially}

Như đã mô tả ở trên, việc chạy test đồng thời mang lại nhiều lợi ích. Tuy nhiên, có những trường hợp việc nhóm các bài test lại để chạy tuần tự trong một instance duy nhất sẽ có lợi hơn. Ví dụ chủ yếu là những trường hợp có chi phí thiết lập lớn, chẳng hạn như transpile code hoặc cấp phát các cloud instance, nhưng cũng có những mô hình sử dụng nâng cao được hưởng lợi từ khả năng này.

Để nhóm các bài test chạy trong một instance duy nhất, hãy định nghĩa chúng dưới dạng một mảng bên trong phần định nghĩa specs.

```json
    "specs": [
        [
            "./test/specs/test_login.js",
            "./test/specs/test_product_order.js",
            "./test/specs/test_checkout.js"
        ],
        "./test/specs/test_b*.js",
    ],
```
Trong ví dụ trên, các bài test 'test_login.js', 'test_product_order.js' và 'test_checkout.js' sẽ được chạy tuần tự trong một instance duy nhất, còn mỗi bài test "test_b*" sẽ chạy đồng thời trong các instance riêng biệt.

Bạn cũng có thể nhóm các spec được định nghĩa trong suite, vì vậy giờ đây bạn cũng có thể định nghĩa suite như sau:
```json
    "suites": {
        end2end: [
            [
                "./test/specs/test_login.js",
                "./test/specs/test_product_order.js",
                "./test/specs/test_checkout.js"
            ]
        ],
        allb: ["./test/specs/test_b*.js"]
},
```
và trong trường hợp này, tất cả các bài test của suite "end2end" sẽ được chạy trong một instance duy nhất.

Khi chạy test tuần tự bằng một pattern, các file spec sẽ được chạy theo thứ tự bảng chữ cái

```json
  "suites": {
    end2end: ["./test/specs/test_*.js"]
  },
```

Cấu hình này sẽ chạy các file khớp với pattern ở trên theo thứ tự sau:

```
  [
      "./test/specs/test_checkout.js",
      "./test/specs/test_login.js",
      "./test/specs/test_product_order.js"
  ]
```

## Chạy các bài test được chọn {#run-selected-tests}

Trong một số trường hợp, bạn có thể chỉ muốn thực thi một bài test duy nhất (hoặc một tập con các bài test) trong các suite của mình.

Với tham số `--spec`, bạn có thể chỉ định _suite_ (Mocha, Jasmine) hoặc _feature_ (Cucumber) nào sẽ được chạy. Đường dẫn được phân giải tương đối từ thư mục làm việc hiện tại của bạn.

Ví dụ, để chỉ chạy bài test login:

```sh
wdio wdio.conf.js --spec ./test/specs/e2e/login.js
```

Hoặc chạy nhiều spec cùng lúc:

```sh
wdio wdio.conf.js --spec ./test/specs/signup.js --spec ./test/specs/forgot-password.js
```

Nếu giá trị `--spec` không trỏ đến một file spec cụ thể, nó sẽ được dùng để lọc tên các file spec được định nghĩa trong cấu hình của bạn.

Để chạy tất cả các spec có chứa từ “dialog” trong tên file, bạn có thể dùng:

```sh
wdio wdio.conf.js --spec dialog
```

Lưu ý rằng mỗi file test chạy trong một tiến trình test runner riêng. Vì chúng tôi không quét trước các file (xem phần tiếp theo để biết thông tin về việc pipe tên file vào `wdio`), bạn _không thể_ dùng (ví dụ) `describe.only` ở đầu file spec để yêu cầu Mocha chỉ chạy suite đó.

Tính năng này sẽ giúp bạn đạt được cùng mục tiêu đó.

Khi tùy chọn `--spec` được cung cấp, nó sẽ ghi đè mọi pattern được định nghĩa bởi `specs` trong cấu hình hoặc `wdio:specs` của một capability.

## Loại trừ các bài test được chọn {#exclude-selected-tests}

Khi cần loại trừ (các) file spec cụ thể khỏi một lần chạy, bạn có thể sử dụng tham số `--exclude` (Mocha, Jasmine) hoặc feature (Cucumber).

Ví dụ, để loại trừ bài test login khỏi lần chạy test:

```sh
wdio wdio.conf.js --exclude ./test/specs/e2e/login.js
```

Hoặc loại trừ nhiều file spec:

 ```sh
wdio wdio.conf.js --exclude ./test/specs/signup.js --exclude ./test/specs/forgot-password.js
```

Hoặc loại trừ một file spec khi lọc bằng một suite:

```sh
wdio wdio.conf.js --suite login --exclude ./test/specs/e2e/login.js
```

Mỗi giá trị `--exclude` tự nó là một đường dẫn hoặc một từ khóa, vì vậy bạn có thể kết hợp chúng. Một giá trị có chứa `/`, `\` hoặc `*` là một đường dẫn. Nó được phân giải từ thư mục làm việc, sau đó từ thư mục chứa file cấu hình. Một đường dẫn không khớp với file nào sẽ gây ra lỗi, hoặc một cảnh báo nếu bạn cũng truyền vào một từ khóa.

Bất kỳ giá trị nào khác, chẳng hạn như `dialog` hoặc `login.js`, là một từ khóa: nó lọc tên các file spec được định nghĩa trong cấu hình của bạn.

Để loại trừ tất cả các spec có chứa từ “dialog” trong tên file, bạn có thể dùng:

```sh
wdio wdio.conf.js --exclude dialog
```

### Loại trừ toàn bộ một suite {#exclude-an-entire-suite}

Bạn cũng có thể loại trừ toàn bộ một suite theo tên. Nếu giá trị loại trừ khớp với tên một suite được định nghĩa trong cấu hình của bạn và không giống một đường dẫn file, toàn bộ suite đó sẽ bị bỏ qua:

```sh
wdio wdio.conf.js --suite login --suite checkout --exclude login
```

Lệnh này sẽ chỉ chạy suite `checkout`, bỏ qua hoàn toàn suite `login`.

Việc loại trừ kết hợp (suite và spec pattern) hoạt động như mong đợi:

```sh
wdio wdio.conf.js --suite login --exclude dialog --exclude signup
```

Trong ví dụ này, nếu `signup` là tên một suite đã được định nghĩa, suite đó sẽ bị loại trừ. Pattern `dialog` sẽ lọc bỏ mọi file spec có chứa "dialog" trong tên file.

:::note
Nếu bạn chỉ định cả `--suite X` và `--exclude X`, việc loại trừ sẽ được ưu tiên và suite `X` sẽ không chạy.
:::

Khi tùy chọn `--exclude` được cung cấp, nó sẽ thay thế các pattern của `exclude` trong cấu hình. `wdio:exclude` của một capability vẫn được áp dụng.

## Chạy suite và test spec {#run-suites-and-test-specs}

Chạy toàn bộ một suite cùng với các spec riêng lẻ.

```sh
wdio wdio.conf.js --suite login --spec ./test/specs/signup.js
```

## Chạy nhiều test spec cụ thể {#run-multiple-specific-test-specs}

Đôi khi cần thiết—trong bối cảnh tích hợp liên tục (continuous integration) và các trường hợp khác—phải chỉ định nhiều tập spec để chạy. Tiện ích dòng lệnh `wdio` của WebdriverIO chấp nhận tên file được pipe vào (từ `find`, `grep` hoặc các công cụ khác).

Tên file được pipe vào sẽ ghi đè danh sách glob hoặc tên file được chỉ định trong danh sách `spec` của cấu hình.

```sh
grep -r -l --include "*.js" "myText" | wdio wdio.conf.js
```

_**Lưu ý:** Điều này sẽ_ không _ghi đè cờ `--spec` dùng để chạy một spec đơn lẻ._

## Chạy các bài test cụ thể với MochaOpts {#running-specific-tests-with-mochaopts}

Bạn cũng có thể lọc `suite|describe` và/hoặc `it|test` cụ thể mà bạn muốn chạy bằng cách truyền một tham số dành riêng cho mocha: `--mochaOpts.grep` vào wdio CLI.

```sh
wdio wdio.conf.js --mochaOpts.grep myText
wdio wdio.conf.js --mochaOpts.grep "Text with spaces"
```

_**Lưu ý:** Mocha sẽ lọc các bài test sau khi WDIO test runner tạo các instance, vì vậy bạn có thể thấy một số instance được tạo ra nhưng thực tế không được thực thi._

## Loại trừ các bài test cụ thể với MochaOpts {#exclude-specific-tests-with-mochaopts}

Bạn cũng có thể lọc `suite|describe` và/hoặc `it|test` cụ thể mà bạn muốn loại trừ bằng cách truyền một tham số dành riêng cho mocha: `--mochaOpts.invert` vào wdio CLI. `--mochaOpts.invert` thực hiện ngược lại với `--mochaOpts.grep`

```sh
wdio wdio.conf.js --mochaOpts.grep "string|regex" --mochaOpts.invert
wdio wdio.conf.js --spec ./test/specs/e2e/login.js --mochaOpts.grep "string|regex" --mochaOpts.invert
```

_**Lưu ý:** Mocha sẽ lọc các bài test sau khi WDIO test runner tạo các instance, vì vậy bạn có thể thấy một số instance được tạo ra nhưng thực tế không được thực thi._

## Dừng kiểm thử sau khi có lỗi {#stop-testing-after-failure}

Với tùy chọn `bail`, bạn có thể yêu cầu WebdriverIO dừng kiểm thử sau khi bất kỳ bài test nào thất bại.

Điều này hữu ích với các test suite lớn khi bạn đã biết rằng build của mình sẽ bị lỗi, nhưng muốn tránh phải chờ đợi lâu cho một lần chạy kiểm thử đầy đủ.

Tùy chọn `bail` nhận một số, chỉ định số lượng bài test thất bại có thể xảy ra trước khi WebDriver dừng toàn bộ lần chạy kiểm thử. Giá trị mặc định là `0`, nghĩa là luôn chạy tất cả các test spec mà nó tìm thấy.

Vui lòng xem [Trang Options](configuration) để biết thêm thông tin về cấu hình bail.
## Thứ tự ưu tiên của các tùy chọn chạy {#run-options-hierarchy}

Khi khai báo các spec cần chạy, có một thứ tự ưu tiên nhất định xác định pattern nào sẽ được ưu tiên. Hiện tại, thứ tự hoạt động như sau, từ ưu tiên cao nhất đến thấp nhất:

> Tham số CLI `--spec` > `wdio:specs` của capability > `specs` trong cấu hình
> Tham số CLI `--exclude` > `exclude` trong cấu hình. `wdio:exclude` của một capability luôn được thêm vào.

Nếu chỉ có tham số cấu hình được cung cấp, nó sẽ được dùng cho tất cả các capability. Tuy nhiên, nếu định nghĩa pattern ở cấp capability, pattern đó sẽ được dùng thay cho pattern trong cấu hình. Cuối cùng, bất kỳ spec pattern nào được định nghĩa trên dòng lệnh sẽ ghi đè tất cả các pattern khác.

### Sử dụng spec pattern được định nghĩa trong capability {#using-capability-defined-spec-patterns}

Khi bạn định nghĩa một spec pattern ở cấp capability, nó sẽ ghi đè mọi pattern được định nghĩa ở cấp cấu hình. Điều này hữu ích khi cần tách các bài test dựa trên sự khác biệt về capability của thiết bị. Trong những trường hợp như vậy, sẽ hữu ích hơn khi sử dụng một spec pattern chung ở cấp cấu hình, và các pattern cụ thể hơn ở cấp capability.

Ví dụ, giả sử bạn có hai thư mục, một cho các bài test Android và một cho các bài test iOS.

File cấu hình của bạn có thể định nghĩa pattern như sau, cho các bài test không dành riêng cho thiết bị:

```js
{
    specs: ['tests/general/**/*.js']
}
```

nhưng sau đó, bạn sẽ có các capability khác nhau cho thiết bị Android và iOS, nơi các pattern có thể trông như sau:

```json
{
  "platformName": "Android",
  "wdio:specs": [
    "tests/android/**/*.js"
  ]
}
```

```json
{
  "platformName": "iOS",
  "wdio:specs": [
    "tests/ios/**/*.js"
  ]
}
```

Nếu bạn cần cả hai capability này trong file cấu hình, thì thiết bị Android sẽ chỉ chạy các bài test trong namespace "android", và thiết bị iOS sẽ chỉ chạy các bài test trong namespace "ios"!

```js
//wdio.conf.js
export const config = {
    "specs": [
        "tests/general/**/*.js"
    ],
    "capabilities": [
        {
            platformName: "Android",
            "wdio:specs": ["tests/android/**/*.js"],
            //...
        },
        {
            platformName: "iOS",
            "wdio:specs": ["tests/ios/**/*.js"],
            //...
        },
        {
            platformName: "Chrome",
            //specs ở cấp cấu hình sẽ được sử dụng
        }
    ]
}
```