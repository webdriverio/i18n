---
id: configuration
title: Cấu hình
description: "Tra cứu mọi tùy chọn cấu hình cho WebDriver, WebdriverIO độc lập và WDIO testrunner, bao gồm tất cả các hook của testrunner."
---

Tùy vào [kiểu thiết lập](/docs/setuptypes) (ví dụ: sử dụng trực tiếp các protocol binding, WebdriverIO dưới dạng gói độc lập hoặc WDIO testrunner), sẽ có một bộ tùy chọn khác nhau để kiểm soát môi trường.

## Tùy chọn WebDriver {#webdriver-options}

Các tùy chọn sau được định nghĩa khi sử dụng gói giao thức [`webdriver`](https://www.npmjs.com/package/webdriver):

### protocol {#protocol}

<Option type="String" default="http">

Giao thức sử dụng khi giao tiếp với driver server.

</Option>

### hostname {#hostname}

<Option type="String" default="0.0.0.0">

Host của driver server.

</Option>

### port {#port}

<Option type="Number" default="undefined">

Cổng mà driver server đang chạy.

</Option>

### path {#path}

<Option type="String" default="/">

Đường dẫn đến endpoint của driver server.

</Option>

### queryParams {#queryparams}

<Option type="Object" default="undefined">

Các tham số truy vấn được truyền đến driver server.

</Option>

### user {#user}

<Option type="String" default="undefined">

Tên người dùng dịch vụ đám mây của bạn (chỉ hoạt động với tài khoản [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) hoặc [TestMu AI](https://www.testmuai.com/)). Nếu được đặt, WebdriverIO sẽ tự động thiết lập các tùy chọn kết nối cho bạn. Nếu bạn không sử dụng nhà cung cấp đám mây, tùy chọn này có thể được dùng để xác thực với bất kỳ backend WebDriver nào khác.

</Option>

### key {#key}

<Option type="String" default="undefined">

Access key hoặc secret key của dịch vụ đám mây (chỉ hoạt động với tài khoản [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) hoặc [TestMu AI](https://www.testmuai.com/)). Nếu được đặt, WebdriverIO sẽ tự động thiết lập các tùy chọn kết nối cho bạn. Nếu bạn không sử dụng nhà cung cấp đám mây, tùy chọn này có thể được dùng để xác thực với bất kỳ backend WebDriver nào khác.

</Option>

### capabilities {#capabilities}

<Option type="Object" default="null">

Định nghĩa các capability bạn muốn chạy trong phiên WebDriver. Xem [WebDriver Protocol](https://w3c.github.io/webdriver/#capabilities) để biết thêm chi tiết.

Bên cạnh các capability dựa trên WebDriver, bạn có thể áp dụng các tùy chọn riêng của trình duyệt và nhà cung cấp, cho phép cấu hình sâu hơn cho trình duyệt hoặc thiết bị từ xa. Các tùy chọn này được mô tả trong tài liệu của nhà cung cấp tương ứng, ví dụ:

- `goog:chromeOptions`: cho [Google Chrome](https://chromedriver.chromium.org/capabilities#h.p_ID_106)
- `moz:firefoxOptions`: cho [Mozilla Firefox](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html)
- `ms:edgeOptions`: cho [Microsoft Edge](https://docs.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options#using-the-edgeoptions-class)
- `sauce:options`: cho [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#desktop-and-mobile-capabilities-sauce-specific--optional)
- `bstack:options`: cho [BrowserStack](https://www.browserstack.com/automate/capabilities?tag=selenium-4#)
- `selenoid:options`: cho [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)

Ngoài ra, một tiện ích hữu ích là [Automated Test Configurator](https://docs.saucelabs.com/basics/platform-configurator/) của Sauce Labs, giúp bạn tạo object này bằng cách nhấp chọn các capability mong muốn.

</Option>
**Ví dụ:**

```js
{
    browserName: 'chrome', // tùy chọn: `chrome`, `edge`, `firefox`, `safari`
    browserVersion: '27.0', // phiên bản trình duyệt
    platformName: 'Windows 10' // nền tảng hệ điều hành
}
```

Nếu bạn đang chạy kiểm thử web hoặc native trên thiết bị di động, `capabilities` sẽ khác với giao thức WebDriver. Xem [Tài liệu Appium](https://appium.io/docs/en/latest/guides/caps/) để biết thêm chi tiết.

### logLevel {#loglevel}

<Option type="String" default="info" values="trace | debug | info | warn | error | silent">

Mức độ chi tiết của log.

</Option>

### outputDir {#outputdir}

<Option type="String" default="null">

Thư mục lưu trữ tất cả các file log của testrunner (bao gồm log của reporter và log `wdio`). Nếu không được đặt, tất cả log sẽ được xuất ra `stdout`. Vì hầu hết các reporter được thiết kế để ghi log ra `stdout`, khuyến nghị chỉ sử dụng tùy chọn này cho các reporter cụ thể mà việc ghi báo cáo vào file hợp lý hơn (ví dụ như reporter `junit`).

Khi chạy ở chế độ độc lập, log duy nhất được WebdriverIO tạo ra là log `wdio`.

</Option>

### connectionRetryTimeout {#connectionretrytimeout}

<Option type="Number" default="120000">

Thời gian chờ cho bất kỳ request WebDriver nào đến driver hoặc grid.

</Option>

### connectionRetryCount {#connectionretrycount}

<Option type="Number" default="3">

Số lần thử lại request tối đa đến WebDriver server. Các lỗi mạng, các mã trạng thái HTTP có thể thử lại và `unknown error` sẽ được thử lại. Hầu hết các lỗi W3C đúng định dạng, như `session not created` hoặc `timeout`, thì không.

</Option>

### bidiResponseTimeout {#bidiresponsetimeout}

<Option type="Number" default="180000">

Thời gian chờ (tính bằng ms) để một lệnh WebDriver Bidi nhận được phản hồi từ trình duyệt. Hãy tăng giá trị này nếu bạn chạy các lệnh, ví dụ [`execute`](/docs/api/browser/execute), mà thực sự cần nhiều thời gian hơn mặc định để hoàn thành, nếu không WebdriverIO sẽ ngừng chờ trước khi trình duyệt xử lý xong.

`execute` cũng dừng tại timeout `script` của phiên (mặc định 30 giây, xem [`setTimeout`](/docs/api/browser/setTimeout)). Nếu muốn timeout `script` dài hơn `bidiResponseTimeout`, hãy tăng cả hai.

</Option>

### bidiConnectTimeout {#bidiconnecttimeout}

<Option type="Number" default="10000">

Thời gian chờ (tính bằng ms) để trình duyệt chấp nhận kết nối WebDriver Bidi. Sau thời gian này, phiên sẽ tiếp tục với WebDriver Classic, và các lệnh chỉ dành cho Bidi như [`mock`](/docs/api/browser/mock) sẽ thất bại. Hãy tăng giá trị này nếu trình duyệt bận khi khởi động, ví dụ nhiều trình duyệt khởi động cùng lúc trên một CI runner, và chấp nhận kết nối muộn. Cùng timeout này cũng giới hạn việc kiểm tra WebDriver Bidi server trong một phiên trình duyệt Appium: khi server không phản hồi, phiên sẽ tiếp tục với WebDriver Classic và ghi một cảnh báo.

Tùy chọn này áp dụng cho các phiên trong Node.js. Trong trình duyệt, ví dụ với [browser runner](/docs/runner#browser-runner), kết nối sẽ chờ cho đến khi được mở hoặc thất bại.

</Option>

### agent {#agent}

<Option type="Object" default={`{
    http: new http.Agent({ keepAlive: true }),
    https: new https.Agent({ keepAlive: true })
}`}>

Cho phép bạn sử dụng một [agent](https://www.npmjs.com/package/got#agent)` http`/`https`/`http2` tùy chỉnh để thực hiện request.

</Option>

### headers {#headers}

<Option type="Object" default={`{}`}>

Chỉ định các `headers` tùy chỉnh để truyền vào mọi request WebDriver. Nếu Selenium Grid của bạn yêu cầu Basic Authentication, chúng tôi khuyến nghị truyền header `Authorization` thông qua tùy chọn này để xác thực các request WebDriver, ví dụ:

```ts wdio.conf.ts
import { Buffer } from 'buffer';
// Đọc tên người dùng và mật khẩu từ biến môi trường
const username = process.env.SELENIUM_GRID_USERNAME;
const password = process.env.SELENIUM_GRID_PASSWORD;

// Kết hợp tên người dùng và mật khẩu bằng dấu hai chấm
const credentials = `${username}:${password}`;
// Mã hóa thông tin xác thực bằng Base64
const encodedCredentials = Buffer.from(credentials).toString('base64');

export const config: WebdriverIO.Config = {
    // ...
    headers: {
        Authorization: `Basic ${encodedCredentials}`
    }
    // ...
}
```

</Option>

### transformRequest {#transformrequest}

<Option type="(RequestOptions) => RequestOptions" default="none">

Hàm chặn [các tùy chọn HTTP request](https://github.com/sindresorhus/got#options) trước khi một request WebDriver được thực hiện

</Option>

### transformResponse {#transformresponse}

<Option type="(Response, RequestOptions) => Response" default="none">

Hàm chặn các object HTTP response sau khi nhận được phản hồi WebDriver. Hàm nhận object response gốc làm tham số thứ nhất và `RequestOptions` tương ứng làm tham số thứ hai.

</Option>

### strictSSL {#strictssl}

<Option type="Boolean" default="true">

Có yêu cầu chứng chỉ SSL phải hợp lệ hay không.

</Option>

### enableDirectConnect {#enabledirectconnect}

<Option type="Boolean" default="true">

Có bật [tính năng kết nối trực tiếp của Appium](https://appiumpro.com/editions/86-connecting-directly-to-appium-hosts-in-distributed-environments) hay không.
Tùy chọn này không có tác dụng nếu response không chứa các key phù hợp khi cờ được bật.

</Option>

### cacheDir {#cachedir}

<Option type="String" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

Đường dẫn đến thư mục gốc của cache. Thư mục này được dùng để lưu trữ tất cả các driver được tải xuống khi khởi tạo phiên.

</Option>

### maskingPatterns {#maskingpatterns}

<Option type="String" default="undefined">

Để ghi log an toàn hơn, các biểu thức chính quy được đặt bằng `maskingPatterns` có thể che giấu thông tin nhạy cảm trong log.
 - Định dạng chuỗi là một biểu thức chính quy có hoặc không có cờ (ví dụ `/.../i`) và được phân tách bằng dấu phẩy nếu có nhiều biểu thức chính quy.
 - Để biết thêm chi tiết về masking pattern, xem [phần Masking Patterns trong README của WDIO Logger](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns).

</Option>
**Ví dụ:**

```js
{
    maskingPatterns: '/--key=([^ ]*)/i,/RESULT (.*)/'
}
```

## WebdriverIO {#webdriverio}

Các tùy chọn sau (bao gồm cả các tùy chọn được liệt kê ở trên) có thể được sử dụng với WebdriverIO ở chế độ độc lập:

### automationProtocol {#automationprotocol}

<Option type="String" default="webdriver">

Định nghĩa giao thức bạn muốn sử dụng để tự động hóa trình duyệt. Hiện tại chỉ hỗ trợ [`webdriver`](https://www.npmjs.com/package/webdriver), vì đây là công nghệ tự động hóa trình duyệt chính mà WebdriverIO sử dụng.

Nếu bạn muốn tự động hóa trình duyệt bằng một công nghệ tự động hóa khác, hãy đặt thuộc tính này thành một đường dẫn trỏ đến một module tuân theo interface sau:

```ts
import type { Capabilities } from '@wdio/types';
import type { Client, AttachOptions } from 'webdriver';

export default class YourAutomationLibrary {
    /**
     * Bắt đầu một phiên tự động hóa và trả về một [monad](https://github.com/webdriverio/webdriverio/blob/940cd30939864bdbdacb2e94ee6e8ada9b1cc74c/packages/wdio-utils/src/monad.ts) của WebdriverIO
     * với các lệnh tự động hóa tương ứng. Xem gói [webdriver](https://www.npmjs.com/package/webdriver)
     * như một bản triển khai tham khảo
     *
     * @param {Capabilities.RemoteConfig} options các tùy chọn WebdriverIO
     * @param {Function} hook cho phép chỉnh sửa client trước khi nó được trả về từ hàm
     * @param {PropertyDescriptorMap} userPrototype cho phép người dùng thêm các lệnh giao thức tùy chỉnh
     * @param {Function} customCommandWrapper cho phép chỉnh sửa việc thực thi lệnh
     * @returns một instance client tương thích với WebdriverIO
     */
    static newSession(
        options: Capabilities.RemoteConfig,
        modifier?: (...args: any[]) => any,
        userPrototype?: PropertyDescriptorMap,
        customCommandWrapper?: (...args: any[]) => any
    ): Promise<Client>;

    /**
     * cho phép người dùng gắn vào các phiên hiện có
     * @optional
     */
    static attachToSession(
        options?: AttachOptions,
        modifier?: (...args: any[]) => any, userPrototype?: {},
        commandWrapper?: (...args: any[]) => any
    ): Client;

    /**
     * Thay đổi session id của instance và capability của trình duyệt cho phiên mới
     * trực tiếp trong object trình duyệt được truyền vào
     *
     * @optional
     * @param   {object} instance  object nhận được từ một phiên trình duyệt mới.
     * @returns {string}           session id mới của trình duyệt
     */
    static reloadSession(
        instance: Client,
        newCapabilities?: WebdriverIO.Capabilitie
    ): Promise<string>;
}
```

</Option>

### baseUrl {#baseurl}

<Option type="String" default="null">

Rút gọn các lệnh gọi `url` bằng cách đặt một URL cơ sở.
- Nếu tham số `url` của bạn bắt đầu bằng `/`, thì `baseUrl` sẽ được thêm vào phía trước (ngoại trừ phần path của `baseUrl`, nếu có).
- Nếu tham số `url` của bạn không bắt đầu bằng scheme hoặc `/` (như `some/path`), thì toàn bộ `baseUrl` sẽ được thêm trực tiếp vào phía trước.

</Option>

### waitforTimeout {#waitfortimeout}

<Option type="Number" default="5000">

Timeout mặc định cho tất cả các lệnh `waitFor*`. (Lưu ý chữ `f` viết thường trong tên tùy chọn.) Timeout này __chỉ__ ảnh hưởng đến các lệnh bắt đầu bằng `waitFor*` và thời gian chờ mặc định của chúng.

Để tăng timeout cho một _test_, vui lòng xem tài liệu của framework.

</Option>

### waitforInterval {#waitforinterval}

<Option type="Number" default="100">

Khoảng thời gian mặc định để tất cả các lệnh `waitFor*` kiểm tra xem một trạng thái mong đợi (ví dụ: hiển thị) đã thay đổi hay chưa.

</Option>

### strictSelectors {#strictselectors}

<Option type="Boolean" default="true">

Khiến lệnh [`$`](/docs/api/browser/$) ném ra `StrictSelectorError` khi selector được cung cấp khớp với nhiều hơn một phần tử, thay vì âm thầm sử dụng phần tử khớp đầu tiên. `$$` không bị ảnh hưởng.

Bạn có thể bỏ qua chế độ này cho một truy vấn đơn lẻ bằng cách truyền `{ strict: false }` làm tham số thứ hai, ví dụ `$('button', { strict: false })`.

Xem hướng dẫn [Selectors](/docs/selectors#strict-mode) để biết chi tiết.

</Option>

### maxSpyCollectedBodySize {#maxspycollectedbodysize}

<Option type="Number" default="10485760 (10MB)">

Kích thước tối đa của response body (tính bằng byte) có thể được trả về khi sử dụng lệnh [`mock`](/docs/api/browser/mock). Sử dụng `0` để tắt việc thu thập dữ liệu của payload được theo dõi.

</Option>

### region {#region}

<Option type="String" default="us" values="us | eu | us-west-1 | eu-central-1 | us-east-4 | asia-south-2 | staging">

Nếu chạy trên Sauce Labs, bạn có thể chọn chạy kiểm thử ở các trung tâm dữ liệu khác nhau.
Sử dụng các tên vùng rút gọn `us` (mặc định, tương ứng với `us-west-1`) hoặc `eu` (tương ứng với `eu-central-1`), hoặc sử dụng trực tiếp tên vùng đầy đủ.

__Lưu ý:__ Tùy chọn này chỉ có tác dụng nếu bạn cung cấp các tùy chọn `user` và `key` được liên kết với tài khoản Sauce Labs của bạn.

</Option>
*(chỉ dành cho vm và/hoặc em/simulator, ngoại trừ `us-east-4` và `asia-south-2` chỉ lưu trữ thiết bị thật)*

## Tùy chọn Testrunner {#testrunner-options}

Các tùy chọn sau (bao gồm cả các tùy chọn được liệt kê ở trên) chỉ được định nghĩa khi chạy WebdriverIO với WDIO testrunner:

### specs {#specs}

<Option type="(String | String[])[]" default="[]">

Định nghĩa các spec để thực thi kiểm thử. Bạn có thể chỉ định một glob pattern để khớp nhiều file cùng lúc hoặc đặt một glob hay một tập hợp đường dẫn vào trong một mảng để chạy chúng trong cùng một worker process. Tất cả các đường dẫn được coi là tương đối so với đường dẫn của file cấu hình.

</Option>

### exclude {#exclude}

<Option type="String[]" default="[]">

Loại trừ các spec khỏi việc thực thi kiểm thử. Tất cả các đường dẫn được coi là tương đối so với đường dẫn của file cấu hình.

</Option>

### suites {#suites}

<Option type="Object" default={`{}`}>

Một object mô tả các suite khác nhau, mà bạn có thể chỉ định bằng tùy chọn `--suite` trên CLI `wdio`.

</Option>

### capabilities {#capabilities-1}

<Option type="Object|Object[]" default={`[{ 'wdio:maxInstances': 5, browserName: 'firefox' }]`}>

Giống như phần `capabilities` được mô tả ở trên, ngoại trừ việc có thể chỉ định một object [multi-remote](/docs/multiremote), hoặc nhiều phiên WebDriver trong một mảng để thực thi song song.

Bạn có thể áp dụng các capability riêng của nhà cung cấp và trình duyệt như đã định nghĩa [ở trên](/docs/configuration#capabilities).

</Option>

### maxInstances {#maxinstances}

<Option type="Number" default="100">

Số lượng tối đa các worker chạy song song.

__Lưu ý:__ con số này có thể cao đến `100` khi các kiểm thử được thực hiện trên các nhà cung cấp bên ngoài như máy của Sauce Labs. Ở đó, các kiểm thử không chạy trên một máy duy nhất mà trên nhiều VM. Nếu các kiểm thử được chạy trên máy phát triển cục bộ, hãy sử dụng một con số hợp lý hơn, như `3`, `4` hoặc `5`. Về cơ bản, đây là số lượng trình duyệt sẽ được khởi động đồng thời và chạy kiểm thử cùng lúc, vì vậy nó phụ thuộc vào dung lượng RAM trên máy của bạn và số lượng ứng dụng khác đang chạy trên máy.

Bạn cũng có thể áp dụng `maxInstances` trong các object capability bằng capability `wdio:maxInstances`. Điều này sẽ giới hạn số lượng phiên song song cho capability cụ thể đó.

</Option>

### maxInstancesPerCapability {#maxinstancespercapability}

<Option type="Number" default="100">

Số lượng tối đa các worker chạy song song cho mỗi capability.

</Option>

### injectGlobals {#injectglobals}

<Option type="Boolean" default="true">

Đưa các biến toàn cục của WebdriverIO (ví dụ `browser`, `$` và `$$`) vào môi trường toàn cục.
Nếu bạn đặt thành `false`, bạn nên import từ `@wdio/globals`, ví dụ:

```ts
import { browser, $, $$, expect } from '@wdio/globals'
```

Lưu ý: WebdriverIO không xử lý việc đưa vào các biến toàn cục riêng của test framework.

</Option>

### bail {#bail}

<Option type="Number" default="0 (don't bail; run all tests)">

Nếu bạn muốn quá trình chạy kiểm thử dừng lại sau một số lần thất bại cụ thể, hãy sử dụng `bail`.
(Giá trị mặc định là `0`, nghĩa là chạy tất cả các kiểm thử bất kể kết quả.) **Lưu ý:** Một kiểm thử trong ngữ cảnh này là tất cả các kiểm thử trong một file spec (khi sử dụng Mocha hoặc Jasmine) hoặc tất cả các bước trong một file feature (khi sử dụng Cucumber). Nếu bạn muốn kiểm soát hành vi bail trong các kiểm thử của một file kiểm thử, hãy xem các tùy chọn [framework](frameworks) có sẵn.

</Option>

### globalTimeout {#globaltimeout}

<Option type="Number" default="0 (no limit)">

Thời gian tối đa tính bằng mili giây mà quá trình chạy kiểm thử có thể kéo dài. Thời gian được tính từ thời điểm file spec đầu tiên bắt đầu, vì vậy `onPrepare` và việc thiết lập driver không được tính vào.

Khi hết thời gian, WebdriverIO không khởi động thêm file spec nào, kết thúc các phiên WebDriver của các file đang chạy, dừng các worker của chúng, chạy các hook `onComplete` và thoát với mã `1`. Các file spec bị dừng được báo cáo là thất bại và không được thử lại. Hãy đặt giá trị này thấp hơn vài phút so với timeout của CI job, để các reporter tạo báo cáo trong `onComplete`, ví dụ Allure reporter, vẫn kịp ghi báo cáo trước khi CI job bị dừng. Tùy chọn này bị bỏ qua ở chế độ watch.

Một worker bị dừng sẽ có 5 giây để hoàn thành các hook và reporter của nó. Một file spec đang chờ trình duyệt sẽ thất bại ở lệnh tiếp theo và báo cáo lỗi đó. Một file spec không chờ trình duyệt, ví dụ trong một `browser.pause()` dài, sẽ bị ngắt như khi nhấn `Ctrl+C`, và các reporter của nó có thể chưa ghi báo cáo cho file đó. Việc dừng quá trình chạy có thể mất đến 15 giây, vì vậy hãy chừa thời gian cho việc đó.

Với một framework tự chạy các file spec, ví dụ `vitest`, WebdriverIO sẽ hủy quá trình chạy của framework khi hết thời gian. Các kiểm thử chưa hoàn thành không được báo cáo là thất bại, nhưng quá trình chạy vẫn thoát với mã `1`.

```ts
export const config: WebdriverIO.Config = {
    // ...
    // CI job bị dừng sau 60 phút, chừa 5 phút cho việc báo cáo
    globalTimeout: 55 * 60 * 1000,
}
```

Bạn cũng có thể truyền nó qua dòng lệnh: `npx wdio run wdio.conf.ts --globalTimeout 3300000`.

</Option>

### specFileRetries {#specfileretries}

<Option type="Number" default="0">

Số lần thử lại toàn bộ một file spec khi nó thất bại.

</Option>

### specFileRetriesDelay {#specfileretriesdelay}

<Option type="Number" default="0">

Độ trễ tính bằng giây giữa các lần thử lại file spec

</Option>

### specFileRetriesDeferred {#specfileretriesdeferred}

<Option type="Boolean" default="true">

Các file spec được thử lại sẽ được thử lại ngay lập tức hay được hoãn đến cuối hàng đợi.

</Option>

### groupLogsByTestSpec {#grouplogsbytestspec}

<Option type="Boolean" default="false">

Chọn cách hiển thị log đầu ra.

Nếu đặt thành `false`, log từ các file kiểm thử khác nhau sẽ được in ra theo thời gian thực. Xin lưu ý rằng điều này có thể dẫn đến việc log đầu ra từ các file khác nhau bị trộn lẫn khi chạy song song.

Nếu đặt thành `true`, log đầu ra sẽ được nhóm theo Test Spec và chỉ được in ra khi Test Spec hoàn thành.

Mặc định, giá trị được đặt là `false` nên log được in ra theo thời gian thực.

</Option>

### autoAssertOnTestEnd {#autoassertontestend}

<Option type="Boolean" default="true">

Kiểm soát việc WebdriverIO có tự động kiểm tra tất cả các soft assertion ở cuối mỗi kiểm thử hay không. Khi đặt thành `true`, mọi soft assertion tích lũy sẽ được tự động kiểm tra và khiến kiểm thử thất bại nếu có assertion nào thất bại. Khi đặt thành `false`, bạn phải gọi `expect.assertSoftFailures()` để kiểm tra các soft assertion.

</Option>

### services {#services}

<Option type="String[]|Object[]" default="[]">

Các service đảm nhận một công việc cụ thể mà bạn không muốn tự xử lý. Chúng nâng cao thiết lập kiểm thử của bạn mà hầu như không tốn công sức.

</Option>

### snapshots {#snapshots}

<Option type="(String | [String, Object] | Object)[]" default="[]">

Các selector provider mà `wdio session` sử dụng để xây dựng selector cho phần tử. Test runner không đọc tùy chọn này. Các candidate của provider được xếp hạng trước các candidate tích hợp sẵn. Mỗi mục là một trong các dạng sau:

- một đường dẫn file, tương đối so với file cấu hình, ví dụ `'./selectors/e2e.mjs'`;
- một tên gói, sẽ tải `<package>/selector-provider`, hoặc default export của gói khi gói không có export đó. Một tên đơn giản như `'e2e-tools'` sẽ thử `@wdio/e2e-tools-service/selector-provider` và `wdio-e2e-tools-service/selector-provider` trước;
- một tuple `[path, options]`, ví dụ `['./selectors/e2e.mjs', { attribute: 'data-e2e' }]`. Một default export là hàm sẽ được gọi với các tùy chọn và trả về một provider hoặc một mảng các provider;
- một object provider inline, `{ name, attributes?, candidates?, locator? }`.

Các [`services`](#services) cũng được kiểm tra xem có export `<package>/selector-provider` hay không và sẽ bị bỏ qua nếu không có.

`candidates` và `locator` chạy trong trang, vì vậy chúng phải độc lập: không có closure tham chiếu đến biến bên ngoài và không có import. Các phương thức generator và phương thức có tên được tính toán sẽ bị từ chối khi phiên mở. Một hàm `candidates` có thể trả về một promise; promise nào mất hơn 2 giây sẽ không đóng góp candidate nào.

Một selector dạng `name:arg` được phân giải thông qua `locator` của provider bằng `custom$`, vì vậy chỉ provider có `locator` mới chấp nhận dạng này. Mọi selector khác mà hàm `candidates` trả về phải là CSS khớp với đúng một phần tử; trang kiểm tra điều này bằng `querySelectorAll`, vì vậy các selector WebdriverIO như `aria/Save` hoặc XPath sẽ bị loại bỏ. Thay vào đó, hãy trả về chúng thông qua `name:arg` và một `locator`. Tên provider phải là duy nhất trong `snapshots`, `services` và `--selector-provider`.

```js
snapshots: [
    'e2e-tools',
    ['./selectors/ui5.mjs', { attribute: 'data-ui5' }],
    { name: 'e2e', attributes: ['data-e2e'] }
]
```

</Option>

### framework {#framework}

<Option type="String" default="mocha" values="mocha | jasmine | cucumber | vitest">

Định nghĩa test framework được WDIO testrunner sử dụng.

</Option>

### mochaOpts, jasmineOpts and cucumberOpts {#mochaopts-jasmineopts-and-cucumberopts}

<Option type="Object" default={`{ timeout: 10000 }`}>

Các tùy chọn riêng liên quan đến framework. Xem tài liệu của framework adapter để biết các tùy chọn có sẵn. Đọc thêm về điều này trong [Frameworks](frameworks). Với Vitest, key là [`vitestOpts`](./VitestFramework.md#configuration).

</Option>

### cucumberFeaturesWithLineNumbers {#cucumberfeatureswithlinenumbers}

<Option type="String[]" default="[]">

Danh sách các feature cucumber kèm số dòng (khi [sử dụng framework cucumber](./Frameworks.md#using-cucumber)).

</Option>

### reporters {#reporters}

<Option type="String[]|Object[]" default="[]">

Danh sách các reporter được sử dụng. Một reporter có thể là một chuỗi, hoặc một mảng dạng
`['reporterName', { /* reporter options */}]` trong đó phần tử đầu tiên là chuỗi chứa tên reporter và phần tử thứ hai là object chứa các tùy chọn của reporter.

</Option>
Ví dụ:

```js
reporters: [
    'dot',
    'spec'
    ['junit', {
        outputDir: `${__dirname}/reports`,
        otherOption: 'foobar'
    }]
]
```

### reporterSyncInterval {#reportersyncinterval}

<Option type="Number" default="100 (ms)">

Xác định khoảng thời gian mà reporter kiểm tra xem chúng đã được đồng bộ hay chưa nếu chúng báo cáo log một cách bất đồng bộ (ví dụ nếu log được truyền đến một nhà cung cấp bên thứ ba).

</Option>

### reporterSyncTimeout {#reportersynctimeout}

<Option type="Number" default="5000 (ms)">

Xác định thời gian tối đa mà các reporter có để hoàn tất việc tải lên tất cả log trước khi testrunner ném ra lỗi.

</Option>

### execArgv {#execargv}

<Option type="String[]" default="null">

Các tham số Node được chỉ định khi khởi chạy các process con.

</Option>

### cpuProf {#cpuprof}

<Option type="Boolean" default="false">

Bật CPU profiling cho worker process. Profile sẽ được tạo tự động khi worker process kết thúc.

</Option>

### heapProf {#heapprof}

<Option type="Boolean" default="false">

Bật Heap profiling cho worker process. Snapshot sẽ được tạo tự động khi worker process kết thúc (sử dụng sampling heap profiler).

</Option>

### profileOutputDir {#profileoutputdir}

<Option type="String" default="./profiles">

Thư mục lưu các CPU profile (`.cpuprofile`) và Heap profile (`.heapprofile`).

</Option>

### filesToWatch {#filestowatch}

<Option type="String[]" default="[]">

Danh sách các pattern chuỗi hỗ trợ glob để testrunner theo dõi thêm các file khác, ví dụ các file ứng dụng, khi chạy với cờ `--watch`. Mặc định testrunner đã theo dõi tất cả các file spec.

</Option>

### updateSnapshots {#updatesnapshots}

<Option type="'new' | 'all' | 'none'" default="'none' when the CI environment variable is nonempty, otherwise 'new'">

Tùy chọn này kiểm soát cách các assertion xử lý snapshot bị thiếu hoặc đã thay đổi, bao gồm cả inline snapshot.

- `'new'` thêm các snapshot bị thiếu. Sự không khớp với snapshot hiện có sẽ khiến assertion thất bại.
- `'all'` thêm các snapshot bị thiếu và cập nhật các snapshot không khớp.
- `'none'` giữ nguyên các snapshot. Snapshot bị thiếu hoặc không khớp sẽ khiến assertion thất bại.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    updateSnapshots: 'none'
}
```

Để cập nhật snapshot một cách có chủ đích, hãy chạy `wdio run wdio.conf.ts --updateSnapshots all` (hoặc `-s all`). Truyền `-s` mà không có giá trị sẽ chọn `'all'`.

</Option>

### resolveSnapshotPath {#resolvesnapshotpath}

<Option type="(testPath: string, snapExtension: string) => string" default="stores snapshot files in __snapshots__ directory next to test file">

Ghi đè đường dẫn snapshot mặc định. Ví dụ, để lưu snapshot cạnh các file kiểm thử.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    resolveSnapshotPath: (testPath, snapExtension) => testPath + snapExtension,
}
```

</Option>

### tsConfigPath {#tsconfigpath}

<Option type="String" default="null">

WDIO sử dụng `tsx` để biên dịch các file TypeScript. TSConfig của bạn được tự động phát hiện từ thư mục làm việc hiện tại, nhưng bạn có thể chỉ định một đường dẫn tùy chỉnh tại đây hoặc bằng cách đặt biến môi trường TSX_TSCONFIG_PATH.

Xem tài liệu `tsx`: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path

</Option>

### displayServerEnabled {#displayserverenabled}

<Option type="Boolean" default="true">

Khởi động một màn hình ảo cho quá trình chạy trên Linux khi cả `DISPLAY` lẫn `WAYLAND_DISPLAY` đều không được đặt. Đặt thành `false` khi bạn chạy headless hoặc chỉ chạy trên dịch vụ đám mây hay remote grid. Tùy chọn này chỉ kiểm soát việc có khởi động display server hay không: khi chỉ có `WAYLAND_DISPLAY` được đặt, testrunner vẫn đặt `XDG_SESSION_TYPE`, `GDK_BACKEND` và `ELECTRON_OZONE_PLATFORM_HINT` thành `wayland` cho quá trình chạy. Xem [Headless & Display Servers](/docs/headless-and-display-servers).

</Option>

### displayServer {#displayserver}

<Option type="String" default="auto" values="auto | wayland | xvfb">

Display server nào sẽ được khởi động. `auto` thử Weston và chuyển sang Xvfb khi Weston không có hoặc không khởi động được. `wayland` và `xvfb` chỉ thử server tương ứng.

</Option>

### displayServerAutoInstall {#displayserverautoinstall}

<Option type="Boolean" default="false">

Cài đặt display server bị thiếu bằng trình quản lý gói của hệ thống khi không có server nào đã cài đặt khởi động được.

</Option>

### displayServerAutoInstallMode {#displayserverautoinstallmode}

<Option type="String" default="sudo" values="root | sudo">

Cách thức chạy trình cài đặt tích hợp: `root` chỉ cài đặt khi chạy với quyền root, `sudo` sử dụng `sudo -n` không tương tác khi không phải root, hoặc cài đặt mà không dùng nó khi `sudo` chưa được cài đặt.

</Option>

### displayServerAutoInstallCommand {#displayserverautoinstallcommand}

<Option type="String | String[]">

Một lệnh được chạy thay cho trình cài đặt tích hợp, nguyên trạng và không có `sudo`. Lệnh chỉ chạy khi `displayServerAutoInstall: true`. Một chuỗi sẽ chạy trong shell, một mảng sẽ chạy không qua shell. Với `auto`, lệnh chạy cho Weston trước, và chạy lại cho Xvfb chỉ khi Weston vẫn không khả dụng hoặc không khởi động được, và Xvfb vẫn còn thiếu. Đặt `displayServer` thành server mà lệnh cài đặt để bỏ qua lần thử của server còn lại.

</Option>

### displayServerWidth {#displayserverwidth}

<Option type="Number" default="1920">

Chiều rộng màn hình của màn hình ảo tính bằng pixel.

</Option>

### displayServerHeight {#displayserverheight}

<Option type="Number" default="1080">

Chiều cao màn hình của màn hình ảo tính bằng pixel.

</Option>

### displayServerDepth {#displayserverdepth}

<Option type="Number" default="24">

Độ sâu màu của màn hình ảo. Chỉ dành cho Xvfb.

</Option>

## Hooks {#hooks}

WDIO testrunner cho phép bạn đặt các hook được kích hoạt tại các thời điểm cụ thể trong vòng đời kiểm thử. Điều này cho phép thực hiện các hành động tùy chỉnh (ví dụ: chụp ảnh màn hình nếu kiểm thử thất bại).

Mỗi hook có tham số chứa thông tin cụ thể về vòng đời (ví dụ: thông tin về test suite hoặc test). Đọc thêm về tất cả các thuộc tính của hook trong [cấu hình mẫu của chúng tôi](https://github.com/webdriverio/webdriverio/blob/master/examples/wdio.conf.js#L183-L326).

**Lưu ý:** Một số hook (`onPrepare`, `onWorkerStart`, `onWorkerEnd` và `onComplete`) được thực thi trong một process khác và do đó không thể chia sẻ dữ liệu toàn cục với các hook khác nằm trong worker process.

**Các lỗi không được test nào báo cáo:** với Jasmine và Cucumber, một promise bị reject khi không có test hoặc step nào đang chạy, trước khi worker kết thúc (ví dụ một lệnh không có `await` trong hook `afterEach` cuối cùng, hoặc trong hook `after`), sẽ khiến quá trình chạy thất bại, và worker ghi log nó là `Unhandled promise rejection that no test reports`. Worker vẫn tiếp tục, vì vậy các reporter vẫn ghi báo cáo của chúng. Nếu một hook chờ promise đó, worker sẽ kết thúc 60 giây sau hoạt động cuối cùng, cũng kèm theo báo cáo. Một lỗi được ném ra khi không có test hoặc step nào đang chạy (ví dụ trong một timer) sau khi các test đã bắt đầu sẽ kết thúc worker ngay lập tức, kèm theo báo cáo. Khi worker kết thúc theo cách này, các hook chưa chạy (ví dụ `after` hoặc `afterSession`) sẽ không chạy. Trước khi các test bắt đầu (trong các hook `beforeSession` và `before`, hoặc trong khi phiên đang khởi động), một lỗi được ném ra sẽ kết thúc worker ngay lập tức mà không có báo cáo, vì chưa có test nào chạy, và một promise bị reject sẽ tuân theo các quy tắc ở trên. Trong khi các test Mocha đang chạy, Mocha tự xử lý các lỗi này: nó bỏ qua unhandled rejection, và một lỗi được ném ra sau khi chạy xong sẽ kết thúc worker. Browser runner (`runner: 'browser'`) không sử dụng các quy tắc này.

### onPrepare {#onprepare}

Được thực thi một lần trước khi tất cả các worker được khởi chạy.

Tham số:

- `config` (`object`): object cấu hình WebdriverIO
- `param` (`object[]`): danh sách chi tiết các capability

### onWorkerStart {#onworkerstart}

Được thực thi trước khi một worker process được tạo và có thể được dùng để khởi tạo service cụ thể cho worker đó cũng như sửa đổi môi trường runtime theo cách bất đồng bộ.

Tham số:

- `cid` (`string`): capability id (ví dụ 0-0)
- `caps` (`object`): chứa các capability cho phiên sẽ được tạo trong worker
- `specs` (`string[]`): các spec sẽ được chạy trong worker process
- `args` (`object`): object sẽ được hợp nhất với cấu hình chính khi worker được khởi tạo
- `execArgv` (`string[]`): danh sách các tham số chuỗi được truyền vào worker process

### onWorkerEnd {#onworkerend}

Được thực thi ngay sau khi một worker process đã kết thúc.

Tham số:

- `cid` (`string`): capability id (ví dụ 0-0)
- `exitCode` (`number`): 0 - thành công, 1 - thất bại. Một worker bị kết thúc bởi một signal sẽ báo cáo `128` + số hiệu signal thay vào đó, ví dụ `139` cho `SIGSEGV`
- `specs` (`string[]`): các spec sẽ được chạy trong worker process
- `retries` (`number`): số lần thử lại ở cấp spec đã được sử dụng như được định nghĩa trong [_"Add retries on a per-specfile basis"_](./Retry.md#add-retries-on-a-per-specfile-basis)
- `signal` (`string`): signal đã kết thúc worker, ví dụ `SIGSEGV`, hoặc `null` nếu worker tự kết thúc

### beforeSession {#beforesession}

Được thực thi ngay trước khi khởi tạo phiên webdriver và test framework. Nó cho phép bạn điều chỉnh cấu hình tùy theo capability hoặc spec.

Tham số:

- `config` (`object`): object cấu hình WebdriverIO
- `caps` (`object`): chứa các capability cho phiên sẽ được tạo trong worker
- `specs` (`string[]`): các spec sẽ được chạy trong worker process

### before {#before}

Được thực thi trước khi bắt đầu thực thi kiểm thử. Tại thời điểm này bạn có thể truy cập tất cả các biến toàn cục như `browser`. Đây là nơi hoàn hảo để định nghĩa các lệnh tùy chỉnh.

Tham số:

- `caps` (`object`): chứa các capability cho phiên sẽ được tạo trong worker
- `specs` (`string[]`): các spec sẽ được chạy trong worker process
- `browser` (`object`): instance của phiên trình duyệt/thiết bị đã được tạo

### beforeSuite {#beforesuite}

Hook được thực thi trước khi suite bắt đầu (chỉ trong Mocha/Jasmine)

Tham số:

- `suite` (`object`): chi tiết suite

### beforeHook {#beforehook}

Hook được thực thi *trước khi* một hook trong suite bắt đầu (ví dụ chạy trước khi gọi beforeEach trong Mocha)

Tham số:

- `test` (`object`): chi tiết test
- `context` (`object`): ngữ cảnh test (đại diện cho object World trong Cucumber)

### afterHook {#afterhook}

Hook được thực thi *sau khi* một hook trong suite kết thúc (ví dụ chạy sau khi gọi afterEach trong Mocha)

Tham số:

- `test` (`object`): chi tiết test
- `context` (`object`): ngữ cảnh test (đại diện cho object World trong Cucumber)
- `result` (`object`): kết quả hook (chứa các thuộc tính `error`, `result`, `duration`, `passed`, `retries`)

### beforeTest {#beforetest}

Hàm được thực thi trước một test (chỉ trong Mocha, Jasmine và Vitest).

Tham số:

- `test` (`object`): chi tiết test
- `context` (`object`): object phạm vi mà test được thực thi cùng

Trong Mocha và Jasmine, việc ném ra một [`SevereServiceError`](./CustomServices.md#service-error-handling) trong hook này sẽ khiến test thất bại: phần thân của test không được chạy, trong khi `afterTest` vẫn được gọi kèm theo lỗi.

### beforeCommand {#beforecommand}

Chạy trước khi một lệnh WebdriverIO được thực thi. Với lệnh trên phần tử, hook chạy trước khi WebdriverIO chờ phần tử (xem [Auto-waiting](./AutoWait.md)).

Tham số:

- `commandName` (`string`): tên lệnh
- `args` (`*`): các tham số mà lệnh sẽ nhận

### afterCommand {#aftercommand}

Chạy sau khi một lệnh WebdriverIO được thực thi. Với lệnh trên phần tử, hook chạy sau khi chờ phần tử. Khi WebdriverIO thử lại một lệnh trên phần tử (ví dụ sau khi gặp stale element), hook nhận kết quả hoặc lỗi của lần thử cuối cùng.

Tham số:

- `commandName` (`string`): tên lệnh
- `args` (`*`): các tham số mà lệnh sẽ nhận
- `result` (`*`): kết quả của lệnh
- `error` (`Error`): object lỗi nếu có

### afterTest {#aftertest}

Hàm được thực thi sau khi một test (trong Mocha, Jasmine và Vitest) kết thúc. Hàm cũng chạy sau khi một test bị timeout. Với Mocha, test tiếp theo bắt đầu sau khi hook này kết thúc (Mocha chờ hook tối đa thêm một khoảng timeout của test, xem [Timeouts](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)).

Tham số:

- `test` (`object`): chi tiết test
- `context` (`object`): object phạm vi mà test được thực thi cùng
- `result.error` (`Error`): object lỗi trong trường hợp test thất bại, ngược lại là `undefined`
- `result.result` (`Any`): object trả về của hàm test
- `result.duration` (`Number`): thời lượng của test
- `result.passed` (`Boolean`): true nếu test đã thành công, ngược lại là false
- `result.retries` (`Object`): thông tin về các lần thử lại liên quan đến test đơn lẻ như được định nghĩa cho [Mocha và Jasmine](./Retry.md#rerun-single-tests-in-jasmine-or-mocha) cũng như [Cucumber](./Retry.md#rerunning-in-cucumber), ví dụ `{ attempts: 0, limit: 0 }`, xem
- `result` (`object`): kết quả hook (chứa các thuộc tính `error`, `result`, `duration`, `passed`, `retries`)

Trong Mocha và Jasmine, việc ném ra một [`SevereServiceError`](./CustomServices.md#service-error-handling) trong hook này sẽ khiến một test đã thành công bị thất bại, ví dụ nếu trình duyệt ghi log lỗi trong quá trình test. Một test đã thất bại sẽ giữ nguyên lỗi của nó, và một test bị bỏ qua vẫn giữ trạng thái bị bỏ qua. Tất cả các hook `afterTest` được gọi trước khi test bị đánh dấu thất bại, vì vậy chúng vẫn nhận `result.passed` là `true`.

### afterSuite {#aftersuite}

Hook được thực thi sau khi suite đã kết thúc (chỉ trong Mocha/Jasmine)

Tham số:

- `suite` (`object`): chi tiết suite

### after {#after}

Được thực thi sau khi tất cả các test đã hoàn thành. Bạn vẫn có quyền truy cập vào tất cả các biến toàn cục từ test.

Tham số:

- `result` (`number`): 0 - test thành công, 1 - test thất bại
- `caps` (`object`): chứa các capability cho phiên sẽ được tạo trong worker
- `specs` (`string[]`): các spec sẽ được chạy trong worker process

### afterSession {#aftersession}

Được thực thi ngay sau khi kết thúc phiên webdriver.

Tham số:

- `config` (`object`): object cấu hình WebdriverIO
- `caps` (`object`): chứa các capability cho phiên sẽ được tạo trong worker
- `specs` (`string[]`): các spec sẽ được chạy trong worker process

### onComplete {#oncomplete}

Được thực thi sau khi tất cả các worker đã tắt và process sắp thoát. Một lỗi được ném ra trong hook onComplete sẽ khiến quá trình chạy kiểm thử thất bại.

Tham số:

- `exitCode` (`number`): 0 - thành công, 1 - thất bại
- `config` (`object`): object cấu hình WebdriverIO
- `caps` (`object`): chứa các capability cho phiên sẽ được tạo trong worker
- `result` (`object`): object kết quả chứa kết quả kiểm thử

### onReload {#onreload}

Được thực thi khi xảy ra refresh.

Tham số:

- `oldSessionId` (`string`): session ID của phiên cũ
- `newSessionId` (`string`): session ID của phiên mới

### beforeFeature {#beforefeature}

Chạy trước một Cucumber Feature.

Tham số:

- `uri` (`string`): đường dẫn đến file feature
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): object feature của Cucumber

### afterFeature {#afterfeature}

Chạy sau một Cucumber Feature.

Tham số:

- `uri` (`string`): đường dẫn đến file feature
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): object feature của Cucumber

### beforeScenario {#beforescenario}

Chạy trước một Cucumber Scenario.

Tham số:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): object world chứa thông tin về pickle và test step
- `context` (`object`): object World của Cucumber

### afterScenario {#afterscenario}

Chạy sau một Cucumber Scenario.

Tham số:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): object world chứa thông tin về pickle và test step
- `result` (`object`): object kết quả chứa kết quả của scenario
- `result.passed` (`boolean`): true nếu scenario đã thành công
- `result.error` (`string`): error stack nếu scenario thất bại
- `result.duration` (`number`): thời lượng của scenario tính bằng mili giây
- `context` (`object`): object World của Cucumber

### beforeStep {#beforestep}

Chạy trước một Cucumber Step.

Tham số:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): object step của Cucumber
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): object scenario của Cucumber
- `context` (`object`): object World của Cucumber

### afterStep {#afterstep}

Chạy sau một Cucumber Step.

Tham số:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): object step của Cucumber
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): object scenario của Cucumber
- `result`: (`object`): object kết quả chứa kết quả của step
- `result.passed` (`boolean`): true nếu scenario đã thành công
- `result.error` (`string`): error stack nếu scenario thất bại
- `result.duration` (`number`): thời lượng của scenario tính bằng mili giây
- `context` (`object`): object World của Cucumber

### beforeAssertion {#beforeassertion}

Hook được thực thi trước khi một assertion của WebdriverIO diễn ra.

Tham số:

- `params`: thông tin assertion
- `params.matcherName` (`string`): tên của matcher mà test đã gọi (ví dụ `toHaveTitle`). Với một alias, đó là tên của alias (ví dụ `toBeExisting`, không phải `toExist`).
- `params.expectedValue`: giá trị được truyền vào matcher
- `params.options`: các tùy chọn assertion

### afterAssertion {#afterassertion}

Hook được thực thi sau khi một assertion của WebdriverIO đã diễn ra.

Tham số:

- `params`: thông tin assertion
- `params.matcherName` (`string`): tên của matcher mà test đã gọi (ví dụ `toHaveTitle`). Với một alias, đó là tên của alias (ví dụ `toBeExisting`, không phải `toExist`).
- `params.expectedValue`: giá trị được truyền vào matcher
- `params.options`: các tùy chọn assertion
- `params.result` (`object`): kết quả của matcher, với `pass` (`boolean`) và `message()`. `pass` là `true` khi giá trị khớp với giá trị mong đợi, kể cả với `.not`: với `.not`, assertion thành công khi `pass` là `false`.