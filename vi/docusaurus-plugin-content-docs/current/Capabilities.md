---
id: capabilities
title: Capabilities
description: "Định nghĩa capabilities để chọn trình duyệt hoặc môi trường di động mà các bài kiểm thử của bạn chạy trên đó, bao gồm các capability tùy chỉnh của nhà cung cấp và các trường hợp sử dụng đặc biệt."
---

Capability là một định nghĩa cho một giao diện từ xa. Nó giúp WebdriverIO hiểu bạn muốn chạy các bài kiểm thử của mình trên trình duyệt hoặc môi trường di động nào. Capabilities ít quan trọng hơn khi phát triển bài kiểm thử cục bộ vì phần lớn thời gian bạn chỉ chạy trên một giao diện từ xa, nhưng chúng trở nên quan trọng hơn khi chạy một tập lớn các bài kiểm thử tích hợp trong CI/CD.

:::info

Định dạng của một đối tượng capability được định nghĩa rõ ràng bởi [đặc tả WebDriver](https://w3c.github.io/webdriver/#capabilities). Testrunner của WebdriverIO sẽ báo lỗi sớm nếu các capability do người dùng định nghĩa không tuân thủ đặc tả đó.

:::

## Capabilities tùy chỉnh {#custom-capabilities}

Mặc dù số lượng capability được định nghĩa cố định là rất ít, bất kỳ ai cũng có thể cung cấp và chấp nhận các capability tùy chỉnh dành riêng cho driver tự động hóa hoặc giao diện từ xa:

### Các phần mở rộng Capability dành riêng cho trình duyệt {#browser-specific-capability-extensions}

- `goog:chromeOptions`: Các phần mở rộng của [Chromedriver](https://chromedriver.chromium.org/capabilities), chỉ áp dụng khi kiểm thử trên Chrome
- `moz:firefoxOptions`: Các phần mở rộng của [Geckodriver](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html), chỉ áp dụng khi kiểm thử trên Firefox
- `ms:edgeOptions`: [EdgeOptions](https://learn.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options) để chỉ định môi trường khi sử dụng EdgeDriver để kiểm thử Chromium Edge

### Các phần mở rộng Capability của nhà cung cấp đám mây {#cloud-vendor-capability-extensions}

- `sauce:options`: [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#w3c-webdriver-browser-capabilities--optional)
- `bstack:options`: [BrowserStack](https://www.browserstack.com/docs/automate/selenium/organize-tests)
- `tb:options`: [TestingBot](https://testingbot.com/support/other/test-options)
- `LT:Options`: [TestMu AI (trước đây là LambdaTest)](https://www.testmuai.com/support/docs/javascript-with-selenium-running-javascript-automation-scripts-on-testmu-selenium-grid/?framework=webdriverio)
- và nhiều hơn nữa...

### Các phần mở rộng Capability của công cụ tự động hóa {#automation-engine-capability-extensions}

- `appium:xxx`: [Appium](https://appium.io/docs/en/latest/guides/caps/)
- `selenoid:xxx`: [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)
- và nhiều hơn nữa...

### Capabilities của WebdriverIO để quản lý các tùy chọn của browser driver {#webdriverio-capabilities-to-manage-browser-driver-options}

WebdriverIO quản lý việc cài đặt và chạy browser driver cho bạn. WebdriverIO sử dụng một capability tùy chỉnh cho phép bạn truyền tham số vào driver.

#### `wdio:chromedriverOptions` {#wdiochromedriveroptions}

Các tùy chọn cụ thể được truyền vào Chromedriver khi khởi động nó.

#### `wdio:geckodriverOptions` {#wdiogeckodriveroptions}

Các tùy chọn cụ thể được truyền vào Geckodriver khi khởi động nó. Ví dụ, `profileRoot` là thư mục mà Geckodriver tạo profile Firefox tạm thời trong đó. Trên Windows trong GitHub Actions, WebdriverIO đặt nó thành `RUNNER_TEMP`; xem [Firefox trên Windows runners](githubactions#firefox-on-windows-runners).

#### `wdio:edgedriverOptions` {#wdioedgedriveroptions}

Các tùy chọn cụ thể được truyền vào Edgedriver khi khởi động nó.

#### `wdio:safaridriverOptions` {#wdiosafaridriveroptions}

Các tùy chọn cụ thể được truyền vào Safari khi khởi động nó.

#### `wdio:maxInstances` {#wdiomaxinstances}

<Option type="number">

Số lượng tối đa tổng các worker chạy song song cho trình duyệt/capability cụ thể. Có độ ưu tiên cao hơn [maxInstances](configuration/#maxinstances) và [maxInstancesPerCapability](configuration/#maxinstancespercapability).

</Option>

#### `wdio:specs` {#wdiospecs}

<Option type="(String | String[])[]">

Định nghĩa các spec để thực thi kiểm thử cho trình duyệt/capability đó. Giống như [tùy chọn cấu hình `specs` thông thường](configuration#specs), nhưng dành riêng cho trình duyệt/capability. Có độ ưu tiên cao hơn `specs`.

</Option>

#### `wdio:exclude` {#wdioexclude}

<Option type="String[]">

Loại trừ các spec khỏi việc thực thi kiểm thử cho trình duyệt/capability đó. Giống như [tùy chọn cấu hình `exclude` thông thường](configuration#exclude), nhưng dành riêng cho trình duyệt/capability. Việc loại trừ được thực hiện sau khi tùy chọn cấu hình `exclude` toàn cục được áp dụng.

</Option>

#### `wdio:enforceWebDriverClassic` {#wdioenforcewebdriverclassic}

<Option type="boolean">

Theo mặc định, WebdriverIO cố gắng thiết lập một phiên WebDriver Bidi. Nếu bạn không muốn điều đó, bạn có thể đặt cờ này để vô hiệu hóa hành vi này.

Đối với Chrome trên Android thông qua Appium (driver UiAutomator2), WebdriverIO cũng đặt `appium:chromedriverForwardBiDi: true`, để Appium chuyển tiếp WebDriver Bidi đến Chromedriver. Điều này yêu cầu Appium 3.9.0 trở lên và UiAutomator2 8.7.3 trở lên. Khi máy chủ WebDriver Bidi của một phiên trình duyệt Appium không thể chạy các lệnh trình duyệt (ví dụ với các phiên bản cũ hơn), WebdriverIO tiếp tục phiên với WebDriver Classic và ghi lại một cảnh báo.

</Option>

#### `wdio:experimentalBiDiCommands` {#wdioexperimentalbidicommands}

<Option type="boolean" default="false">

Trong một phiên WebDriver BiDi, chạy các lệnh phần tử và các lệnh trình duyệt như `getTitle`, `getUrl`, `refresh` và `takeScreenshot` qua WebDriver BiDi thay vì WebDriver Classic. Bắt buộc cho [các bài kiểm thử song song trong một tệp spec](./ParallelTests.md). Thử nghiệm: nó thay đổi hành vi của một số lệnh trong mọi bài kiểm thử, ví dụ `addValue` và `clearValue` phát ra các sự kiện DOM tổng hợp và `click` được gửi thông qua Actions API. Xem [Thay đổi hành vi của các lệnh phần tử BiDi](./ParallelTests.md#behavior-changes-of-the-bidi-element-commands).

```ts
{
    browserName: 'chrome',
    'wdio:experimentalBiDiCommands': true
}
```

Chrome và Edge từ 137 đến 156 trở nên chậm hơn sau mỗi thông điệp BiDi lớn, ví dụ một ảnh chụp màn hình ([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). Hãy sử dụng Chrome 157 hoặc Edge 158 trở lên.

</Option>

#### `wdio:electronVersion` {#wdioelectronversion}

<Option type="string">

Tải xuống Chromedriver đi kèm với bản phát hành Electron này thay vì bản từ Chrome for Testing, để kiểm thử một ứng dụng Electron được đặt làm `goog:chromeOptions.binary`. Nếu `browserVersion` cũng được đặt, WebdriverIO sẽ sử dụng Chromedriver cho phiên bản đó thay thế khi không thể tải xuống bản phát hành Electron hoặc khi `CHROMEDRIVER_CDNURL` được đặt. Các phiên bản nightly được lấy từ [electron/nightlies](https://github.com/electron/nightlies/releases). Electron service sẽ tự động đặt giá trị này cho bạn từ phiên bản Electron của ứng dụng.

```ts
{
    browserName: 'chrome',
    'wdio:electronVersion': '33.2.1',
    // một phiên BiDi sẽ thay thế cửa sổ của ứng dụng bằng `data:,`
    'wdio:enforceWebDriverClassic': true,
    'goog:chromeOptions': {
        binary: './out/my-app-darwin-arm64/my-app.app/Contents/MacOS/my-app'
    }
}
```

</Option>

#### Sử dụng Chromium của Playwright {#use-playwrights-chromium}

Khi đã cài đặt `playwright-core` và tải xuống trình duyệt của nó (`npx playwright-core install chromium`), hãy trỏ binary của Chrome đến Chromium mà Playwright đã cài đặt:

```ts
import { chromium } from 'playwright-core'

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': { binary: chromium.executablePath() }
    }]
}
```

Điều này chỉ áp dụng khi WebdriverIO khởi động browser driver cục bộ.

Trên Windows, WebdriverIO không thể đọc phiên bản của binary này, vì vậy nó chọn Chromedriver cho Chrome đã cài đặt của bạn nếu có, nếu không thì chọn phiên bản stable mới nhất. Hãy đặt `browserVersion` thành phiên bản mà lệnh `npx playwright-core install --dry-run chromium` in ra, ví dụ `browserVersion: '160.0.8195.19'`, để có Chromedriver tương ứng.

#### Các tùy chọn Driver chung {#common-driver-options}

Mặc dù tất cả các driver đều cung cấp các tham số cấu hình khác nhau, có một số tham số chung mà WebdriverIO hiểu và sử dụng để thiết lập driver hoặc trình duyệt của bạn:

##### `cacheDir` {#cachedir}

<Option type="string" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

Đường dẫn đến thư mục gốc của bộ nhớ đệm. Thư mục này được sử dụng để lưu trữ tất cả các driver được tải xuống khi cố gắng bắt đầu một phiên.

</Option>

##### `binary` {#binary}

<Option type="string">

Đường dẫn đến một binary driver tùy chỉnh. Nếu được đặt, WebdriverIO sẽ không cố gắng tải xuống driver mà sẽ sử dụng driver được cung cấp bởi đường dẫn này. Hãy đảm bảo driver tương thích với trình duyệt bạn đang sử dụng.

Bạn có thể cung cấp đường dẫn này thông qua các biến môi trường `CHROMEDRIVER_PATH`, `GECKODRIVER_PATH` hoặc `EDGEDRIVER_PATH`.

</Option>
:::caution

Nếu `binary` của driver được đặt, WebdriverIO sẽ không cố gắng tải xuống driver mà sẽ sử dụng driver được cung cấp bởi đường dẫn này. Hãy đảm bảo driver tương thích với trình duyệt bạn đang sử dụng.

:::

#### Host tải xuống Driver tùy chỉnh {#custom-driver-download-host}

Nếu không thể truy cập các CDN driver công khai từ môi trường của bạn, ví dụ vì bạn chạy các bài kiểm thử sau một proxy doanh nghiệp hoặc sao chép (mirror) các driver trong một kho lưu trữ artifact nội bộ, bạn có thể trỏ việc tải xuống đến một host tùy chỉnh bằng các biến môi trường sau:

- Chrome: `CHROMEDRIVER_CDNURL`, mặc định là `https://storage.googleapis.com/chrome-for-testing-public`
- Microsoft Edge: `EDGEDRIVER_CDNURL`, mặc định là `https://msedgedriver.microsoft.com`

Mirror cần cung cấp các tệp nén driver theo cùng đường dẫn như CDN gốc, ví dụ đối với Chrome:

```sh
CHROMEDRIVER_CDNURL=https://artifactory.company.com/chrome-for-testing npx wdio run wdio.conf.js
```

sẽ phân giải driver thành `https://artifactory.company.com/chrome-for-testing/<buildId>/<platform>/chromedriver-<platform>.zip`, trong đó `<platform>` là một trong các giá trị `linux64`, `linux-arm64`, `mac-x64`, `mac-arm64`, `win32` hoặc `win64`, ví dụ `.../140.0.7339.207/mac-arm64/chromedriver-mac-arm64.zip`.

:::info Môi trường hoàn toàn ngoại tuyến

Các biến này chỉ chuyển hướng việc tải xuống driver. Để ngăn WebdriverIO truy cập internet công cộng hoàn toàn, cần đáp ứng thêm bốn điều kiện:

- **Phải có sẵn trình duyệt cục bộ.** Nếu WebdriverIO không tìm thấy Chrome hoặc Firefox đã cài đặt, nó cũng sẽ tải xuống trình duyệt, và việc tải xuống đó không tuân theo các biến này. Hãy cài đặt trình duyệt trên máy hoặc trỏ WebdriverIO đến nó thông qua `goog:chromeOptions.binary` / `moz:firefoxOptions.binary`.
- **Sử dụng số phiên bản đầy đủ.** Nếu bỏ qua `browserVersion`, WebdriverIO sẽ đọc phiên bản chính xác từ trình duyệt cục bộ và không cần tra cứu phiên bản. Nếu bạn đặt nó, hãy sử dụng phiên bản đầy đủ gồm bốn phần, ví dụ `140.0.7339.207`. Một kênh phát hành (`stable`), một milestone (`140`) hoặc một phiên bản không đầy đủ (`140.0.7339`) đòi hỏi phải tra cứu phiên bản qua một endpoint công khai của Google mà không thể chuyển hướng được.
- **Chromedriver phải đến từ Chrome for Testing.** Đối với Chrome cũ hơn `153.0.8001.0` trên Linux ARM64, và khi dùng `wdio:electronVersion` mà không có `browserVersion`, Chromedriver được tải xuống từ các bản phát hành GitHub của Electron, vốn không được các biến này chuyển hướng.
- **Đảm bảo mirror thực sự có phiên bản bạn cần.** Nếu không thể tải driver từ host của bạn — vì phiên bản đó không được mirror, hoặc cũng có thể vì url sai hay thông tin xác thực bị từ chối — WebdriverIO sẽ ghi lại một cảnh báo và sau đó tra cứu phiên bản tốt gần nhất đã biết, việc này lại truy vấn endpoint công khai. Hãy kiểm tra cảnh báo để biết host mà nó đã thử nếu một lần chạy bất ngờ truy cập internet hoặc chọn một phiên bản mà bạn không yêu cầu.

:::

#### Các tùy chọn Driver dành riêng cho trình duyệt {#browser-specific-driver-options}

Để truyền các tùy chọn đến driver, bạn có thể sử dụng các capability tùy chỉnh sau:

- Chrome hoặc Chromium: `wdio:chromedriverOptions`
- Firefox: `wdio:geckodriverOptions`
- Microsoft Egde: `wdio:edgedriverOptions`
- Safari: `wdio:safaridriverOptions`

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'wdio:chromedriverOptions', value: 'chrome'},
    {label: 'wdio:geckodriverOptions', value: 'firefox'},
    {label: 'wdio:edgedriverOptions', value: 'msedge'},
    {label: 'wdio:safaridriverOptions', value: 'safari'},
  ]
}>
<TabItem value="chrome">

##### adbPort {#adbport}

<Option type="number">

Cổng mà ADB driver sẽ chạy trên đó.

Ví dụ: `9515`

</Option>

##### urlBase {#urlbase}

<Option type="string">

Tiền tố đường dẫn URL cơ sở cho các lệnh, ví dụ `wd/url`.

Ví dụ: `/`

</Option>

##### logPath {#logpath}

<Option type="string">

Ghi log của máy chủ vào tệp thay vì stderr, tăng mức log lên `INFO`

</Option>

##### logLevel {#loglevel}

<Option type="string">

Đặt mức log. Các tùy chọn có thể: `ALL`, `DEBUG`, `INFO`, `WARNING`, `SEVERE`, `OFF`.

</Option>

##### verbose {#verbose}

<Option type="boolean">

Ghi log chi tiết (tương đương với `--log-level=ALL`)

</Option>

##### silent {#silent}

<Option type="boolean">

Không ghi log gì (tương đương với `--log-level=OFF`)

</Option>

##### appendLog {#appendlog}

<Option type="boolean">

Ghi nối tiếp vào tệp log thay vì ghi đè.

</Option>

##### replayable {#replayable}

<Option type="boolean">

Ghi log chi tiết và không cắt bớt các chuỗi dài để log có thể được phát lại (thử nghiệm).

</Option>

##### readableTimestamp {#readabletimestamp}

<Option type="boolean">

Thêm dấu thời gian dễ đọc vào log.

</Option>

##### enableChromeLogs {#enablechromelogs}

<Option type="boolean">

Hiển thị log từ trình duyệt (ghi đè các tùy chọn ghi log khác).

</Option>

##### bidiMapperPath {#bidimapperpath}

<Option type="string">

Đường dẫn bidi mapper tùy chỉnh.

</Option>

##### allowedIps {#allowedips}

<Option type="string[]" default="['']">

Danh sách cho phép (phân tách bằng dấu phẩy) các địa chỉ IP từ xa được phép kết nối đến EdgeDriver.

</Option>

##### allowedOrigins {#allowedorigins}

<Option type="string[]" default="['*']">

Danh sách cho phép (phân tách bằng dấu phẩy) các origin của yêu cầu được phép kết nối đến EdgeDriver. Sử dụng `*` để cho phép bất kỳ host origin nào là nguy hiểm!

</Option>

##### spawnOpts {#spawnopts}

<Option type="SpawnOptionsWithoutStdio | SpawnOptionsWithStdioTuple<StdioOption, StdioOption, StdioOption>" default="undefined">

Các tùy chọn được truyền vào tiến trình driver.

</Option>
</TabItem>
<TabItem value="firefox">

Xem tất cả các tùy chọn của Geckodriver trong [gói driver](https://github.com/webdriverio-community/node-geckodriver#options) chính thức.

</TabItem>
<TabItem value="msedge">

Xem tất cả các tùy chọn của Edgedriver trong [gói driver](https://github.com/webdriverio-community/node-edgedriver#options) chính thức.

</TabItem>
<TabItem value="safari">

Xem tất cả các tùy chọn của Safaridriver trong [gói driver](https://github.com/webdriverio-community/node-safaridriver#options) chính thức.

</TabItem>
</Tabs>

## Capabilities đặc biệt cho các trường hợp sử dụng cụ thể {#special-capabilities-for-specific-use-cases}

Đây là danh sách các ví dụ cho thấy những capability nào cần được áp dụng để đạt được một trường hợp sử dụng nhất định.

### Chạy trình duyệt ở chế độ Headless {#run-browser-headless}

Chạy trình duyệt headless có nghĩa là chạy một phiên bản trình duyệt không có cửa sổ hoặc giao diện người dùng. Điều này chủ yếu được sử dụng trong các môi trường CI/CD nơi không sử dụng màn hình hiển thị. Để chạy trình duyệt ở chế độ headless, hãy áp dụng các capability sau:

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'Chrome', value: 'chrome'},
    {label: 'Firefox', value: 'firefox'},
    {label: 'Microsoft Edge', value: 'msedge'},
    {label: 'Safari', value: 'safari'},
  ]
}>
<TabItem value="chrome">

```ts
{
    browserName: 'chrome',   // hoặc 'chromium'
    'goog:chromeOptions': {
        args: ['headless', 'disable-gpu']
    }
}
```

</TabItem>
<TabItem value="firefox">

```ts
    browserName: 'firefox',
    'moz:firefoxOptions': {
        args: ['-headless']
    }
```

</TabItem>
<TabItem value="msedge">

```ts
    browserName: 'msedge',
    'ms:edgeOptions': {
        args: ['--headless']
    }
```

</TabItem>
<TabItem value="safari">

Có vẻ như Safari [không hỗ trợ](https://discussions.apple.com/thread/251837694) chạy ở chế độ headless.

</TabItem>
</Tabs>

### Tự động hóa các kênh trình duyệt khác nhau {#automate-different-browser-channels}

Nếu bạn muốn kiểm thử một phiên bản trình duyệt chưa được phát hành ở dạng stable, ví dụ Chrome Canary, bạn có thể làm điều đó bằng cách đặt capabilities và trỏ đến trình duyệt bạn muốn khởi động, ví dụ:

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'Chrome', value: 'chrome'},
    {label: 'Firefox', value: 'firefox'},
    {label: 'Microsoft Edge', value: 'msedge'},
    {label: 'Safari', value: 'safari'},
  ]
}>
<TabItem value="chrome">

Khi kiểm thử trên Chrome, WebdriverIO sẽ tự động tải xuống phiên bản trình duyệt và driver mong muốn cho bạn dựa trên `browserVersion` đã định nghĩa, ví dụ:

```ts
{
    browserName: 'chrome', // hoặc 'chromium'
    browserVersion: '116' // hoặc '116.0.5845.96', 'stable', 'dev', 'canary', 'beta' hoặc 'latest' (giống với 'canary')
}
```

Nếu bạn muốn kiểm thử một trình duyệt được tải xuống thủ công, bạn có thể cung cấp đường dẫn binary đến trình duyệt thông qua:

```ts
{
    browserName: 'chrome',  // hoặc 'chromium'
    'goog:chromeOptions': {
        binary: '/Applications/Google\ Chrome\ Canary.app/Contents/MacOS/Google\ Chrome\ Canary'
    }
}
```

Ngoài ra, nếu bạn muốn sử dụng một driver được tải xuống thủ công, bạn có thể cung cấp đường dẫn binary đến driver thông qua:

```ts
{
    browserName: 'chrome', // hoặc 'chromium'
    'wdio:chromedriverOptions': {
        binary: '/path/to/chromdriver'
    }
}
```

</TabItem>
<TabItem value="firefox">

Khi kiểm thử trên Firefox, WebdriverIO sẽ tự động tải xuống phiên bản trình duyệt và driver mong muốn cho bạn dựa trên `browserVersion` đã định nghĩa, ví dụ:

```ts
{
    browserName: 'firefox',
    browserVersion: '119.0a1' // hoặc 'latest'
}
```

Nếu bạn muốn kiểm thử một phiên bản được tải xuống thủ công, bạn có thể cung cấp đường dẫn binary đến trình duyệt thông qua:

```ts
{
    browserName: 'firefox',
    'moz:firefoxOptions': {
        binary: '/Applications/Firefox\ Nightly.app/Contents/MacOS/firefox'
    }
}
```

Ngoài ra, nếu bạn muốn sử dụng một driver được tải xuống thủ công, bạn có thể cung cấp đường dẫn binary đến driver thông qua:

```ts
{
    browserName: 'firefox',
    'wdio:geckodriverOptions': {
        binary: '/path/to/geckodriver'
    }
}
```

</TabItem>
<TabItem value="msedge">

Khi kiểm thử trên Microsoft Edge, hãy đảm bảo bạn đã cài đặt phiên bản trình duyệt mong muốn trên máy của mình. Bạn có thể trỏ WebdriverIO đến trình duyệt cần thực thi thông qua:

```ts
{
    browserName: 'msedge',
    'ms:edgeOptions': {
        binary: '/Applications/Microsoft\ Edge\ Canary.app/Contents/MacOS/Microsoft\ Edge\ Canary'
    }
}
```

WebdriverIO sẽ tự động tải xuống phiên bản driver mong muốn cho bạn dựa trên `browserVersion` đã định nghĩa, ví dụ:

```ts
{
    browserName: 'msedge',
    browserVersion: '109' // hoặc '109.0.1467.0', 'stable', 'dev', 'canary', 'beta'
}
```

Ngoài ra, nếu bạn muốn sử dụng một driver được tải xuống thủ công, bạn có thể cung cấp đường dẫn binary đến driver thông qua:

```ts
{
    browserName: 'msedge',
    'wdio:edgedriverOptions': {
        binary: '/path/to/msedgedriver'
    }
}
```

</TabItem>
<TabItem value="safari">

Khi kiểm thử trên Safari, hãy đảm bảo bạn đã cài đặt [Safari Technology Preview](https://developer.apple.com/safari/technology-preview/) trên máy của mình. Bạn có thể trỏ WebdriverIO đến phiên bản đó thông qua:

```ts
{
    browserName: 'safari technology preview'
}
```

</TabItem>
</Tabs>

## Mở rộng Capabilities tùy chỉnh {#extend-custom-capabilities}

Nếu bạn muốn định nghĩa tập capability của riêng mình, chẳng hạn để lưu trữ dữ liệu tùy ý được sử dụng trong các bài kiểm thử cho capability cụ thể đó, bạn có thể làm như sau:

```js title=wdio.conf.ts
export const config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'custom:caps': {
            // các cấu hình tùy chỉnh
        }
    }]
}
```

Bạn nên tuân theo [giao thức W3C](https://w3c.github.io/webdriver/#dfn-extension-capability) khi đặt tên capability, giao thức này yêu cầu ký tự `:` (dấu hai chấm) để biểu thị một namespace dành riêng cho việc triển khai. Trong các bài kiểm thử của mình, bạn có thể truy cập capability tùy chỉnh, ví dụ:

```ts
browser.capabilities['custom:caps']
```

Để đảm bảo an toàn kiểu (type safety), bạn có thể mở rộng interface capability của WebdriverIO thông qua:

```ts
declare global {
    namespace WebdriverIO {
        interface Capabilities {
            'custom:caps': {
                // ...
            }
        }
    }
}
```