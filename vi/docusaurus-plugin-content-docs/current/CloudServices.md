---
id: cloudservices
title: Sử dụng Dịch vụ Đám mây
description: "Chạy các bài kiểm thử WebdriverIO trên Sauce Labs, BrowserStack, TestingBot, TestMu AI (trước đây là LambdaTest), Perfecto và các nhà cung cấp đám mây khác."
---

Việc sử dụng các dịch vụ theo yêu cầu như Sauce Labs, Browserstack, TestingBot, TestMu AI (trước đây là LambdaTest) hoặc Perfecto với WebdriverIO khá đơn giản. Tất cả những gì bạn cần làm là thiết lập `user` và `key` của dịch vụ trong các tùy chọn của bạn.

Tùy chọn, bạn cũng có thể tham số hóa bài kiểm thử của mình bằng cách thiết lập các capabilities dành riêng cho đám mây như `build`. Nếu bạn chỉ muốn chạy dịch vụ đám mây trong Travis, bạn có thể sử dụng biến môi trường `CI` để kiểm tra xem bạn có đang ở trong Travis hay không và sửa đổi cấu hình cho phù hợp.

```js
// wdio.conf.js
export let config = {...}
if (process.env.CI) {
    config.user = process.env.SAUCE_USERNAME
    config.key = process.env.SAUCE_ACCESS_KEY
}
```

## Sauce Labs {#sauce-labs}

Bạn có thể thiết lập các bài kiểm thử của mình để chạy từ xa trên [Sauce Labs](https://saucelabs.com).

Yêu cầu duy nhất là thiết lập `user` và `key` trong cấu hình của bạn (được export bởi `wdio.conf.js` hoặc được truyền vào `webdriverio.remote(...)`) thành tên người dùng và access key Sauce Labs của bạn.

Bạn cũng có thể truyền vào bất kỳ [tùy chọn cấu hình kiểm thử](https://docs.saucelabs.com/dev/test-configuration-options/) tùy chọn nào dưới dạng key/value trong capabilities cho bất kỳ trình duyệt nào.

### Sauce Connect {#sauce-connect}

Nếu bạn muốn chạy kiểm thử trên một máy chủ không thể truy cập từ Internet (như trên `localhost`), thì bạn cần sử dụng [Sauce Connect](https://docs.saucelabs.com/secure-connections/#sauce-connect-proxy).

Việc hỗ trợ điều này nằm ngoài phạm vi của WebdriverIO, vì vậy bạn sẽ phải tự khởi động nó.

Nếu bạn đang sử dụng WDIO testrunner, hãy tải xuống và cấu hình [`@wdio/sauce-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-sauce-service) trong `wdio.conf.js` của bạn. Nó giúp Sauce Connect chạy và đi kèm với các tính năng bổ sung giúp tích hợp tốt hơn các bài kiểm thử của bạn vào dịch vụ Sauce.

### Với Travis CI {#with-travis-ci}

Tuy nhiên, Travis CI [có hỗ trợ](http://docs.travis-ci.com/user/sauce-connect/#Setting-up-Sauce-Connect) khởi động Sauce Connect trước mỗi bài kiểm thử, vì vậy làm theo hướng dẫn của họ cũng là một lựa chọn.

Nếu bạn làm vậy, bạn phải thiết lập tùy chọn cấu hình kiểm thử `tunnel-identifier` trong `capabilities` của mỗi trình duyệt. Theo mặc định, Travis đặt giá trị này thành biến môi trường `TRAVIS_JOB_NUMBER`.

Ngoài ra, nếu bạn muốn Sauce Labs nhóm các bài kiểm thử của bạn theo số build, bạn có thể đặt `build` thành `TRAVIS_BUILD_NUMBER`.

Cuối cùng, nếu bạn thiết lập `name`, điều này sẽ thay đổi tên của bài kiểm thử này trong Sauce Labs cho build này. Nếu bạn đang sử dụng WDIO testrunner kết hợp với [`@wdio/sauce-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-sauce-service), WebdriverIO sẽ tự động đặt một tên phù hợp cho bài kiểm thử.

Ví dụ về `capabilities`:

```javascript
browserName: 'chrome',
version: '27.0',
platform: 'XP',
'tunnel-identifier': process.env.TRAVIS_JOB_NUMBER,
name: 'integration',
build: process.env.TRAVIS_BUILD_NUMBER
```

### Timeouts {#timeouts}

Vì bạn đang chạy các bài kiểm thử từ xa, có thể cần phải tăng một số timeout.

Bạn có thể thay đổi [idle timeout](https://docs.saucelabs.com/dev/test-configuration-options/#idletimeout) bằng cách truyền `idle-timeout` như một tùy chọn cấu hình kiểm thử. Tùy chọn này kiểm soát thời gian Sauce sẽ chờ giữa các lệnh trước khi đóng kết nối.

## BrowserStack {#browserstack}

WebdriverIO cũng có sẵn tích hợp [Browserstack](https://www.browserstack.com).

Yêu cầu duy nhất là thiết lập `user` và `key` trong cấu hình của bạn (được export bởi `wdio.conf.js` hoặc được truyền vào `webdriverio.remote(...)`) thành tên người dùng và access key Browserstack automate của bạn.

Bạn cũng có thể truyền vào bất kỳ [capabilities được hỗ trợ](https://www.browserstack.com/automate/capabilities) tùy chọn nào dưới dạng key/value trong capabilities cho bất kỳ trình duyệt nào. Nếu bạn đặt `browserstack.debug` thành `true`, nó sẽ ghi lại video màn hình của phiên, điều này có thể hữu ích.

### Kiểm thử cục bộ {#local-testing}

Nếu bạn muốn chạy kiểm thử trên một máy chủ không thể truy cập từ Internet (như trên `localhost`), thì bạn cần sử dụng [Local Testing](https://www.browserstack.com/local-testing#command-line).

Việc hỗ trợ điều này nằm ngoài phạm vi của WebdriverIO, vì vậy bạn phải tự khởi động nó.

Nếu bạn sử dụng local, bạn nên đặt `browserstack.local` thành `true` trong capabilities của mình.

Nếu bạn đang sử dụng WDIO testrunner, hãy tải xuống và cấu hình [`@wdio/browserstack-service`](https://github.com/browserstack/wdio-browserstack-service) trong `wdio.conf.js` của bạn. Nó giúp BrowserStack chạy và đi kèm với các tính năng bổ sung giúp tích hợp tốt hơn các bài kiểm thử của bạn vào dịch vụ BrowserStack.

### Với Travis CI {#with-travis-ci-1}

Nếu bạn muốn thêm Local Testing vào Travis, bạn phải tự khởi động nó.

Script sau sẽ tải xuống và khởi động nó trong nền. Bạn nên chạy script này trong Travis trước khi bắt đầu các bài kiểm thử.

```sh
wget https://www.browserstack.com/browserstack-local/BrowserStackLocal-linux-x64.zip
unzip BrowserStackLocal-linux-x64.zip
./BrowserStackLocal -v -onlyAutomate -forcelocal $BROWSERSTACK_ACCESS_KEY &
sleep 3
```

Ngoài ra, bạn có thể muốn đặt `build` thành số build của Travis.

Ví dụ về `capabilities`:

```javascript
browserName: 'chrome',
project: 'myApp',
version: '44.0',
build: `myApp #${process.env.TRAVIS_BUILD_NUMBER}.${process.env.TRAVIS_JOB_NUMBER}`,
'browserstack.local': 'true',
'browserstack.debug': 'true'
```

## TestingBot {#testingbot}

Yêu cầu duy nhất là thiết lập `user` và `key` trong cấu hình của bạn (được export bởi `wdio.conf.js` hoặc được truyền vào `webdriverio.remote(...)`) thành tên người dùng và secret key [TestingBot](https://testingbot.com) của bạn.

Bạn cũng có thể truyền vào bất kỳ [capabilities được hỗ trợ](https://testingbot.com/support/other/test-options) tùy chọn nào dưới dạng key/value trong capabilities cho bất kỳ trình duyệt nào.

### Kiểm thử cục bộ {#local-testing-1}

Nếu bạn muốn chạy kiểm thử trên một máy chủ không thể truy cập từ Internet (như trên `localhost`), thì bạn cần sử dụng [Local Testing](https://testingbot.com/support/other/tunnel). TestingBot cung cấp một tunnel dựa trên Java để cho phép bạn kiểm thử các trang web không thể truy cập từ internet.

Trang hỗ trợ tunnel của họ chứa thông tin cần thiết để thiết lập và chạy nó.

Nếu bạn đang sử dụng WDIO testrunner, hãy tải xuống và cấu hình [`@wdio/testingbot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-testingbot-service) trong `wdio.conf.js` của bạn. Nó giúp TestingBot chạy và đi kèm với các tính năng bổ sung giúp tích hợp tốt hơn các bài kiểm thử của bạn vào dịch vụ TestingBot.

## TestMu AI (trước đây là LambdaTest) {#testmu-ai-formerly-lambdatest}

Tích hợp [TestMu AI](https://www.testmuai.com/) cũng được tích hợp sẵn.

Yêu cầu duy nhất là thiết lập `user` và `key` trong cấu hình của bạn (được export bởi `wdio.conf.js` hoặc được truyền vào `webdriverio.remote(...)`) thành tên người dùng và access key tài khoản TestMu AI của bạn.

Bạn cũng có thể truyền vào bất kỳ [capabilities được hỗ trợ](https://www.testmuai.com/capabilities-generator/) tùy chọn nào dưới dạng key/value trong capabilities cho bất kỳ trình duyệt nào. Nếu bạn đặt `visual` thành `true`, nó sẽ ghi lại video màn hình của phiên, điều này có thể hữu ích.

### Tunnel cho kiểm thử cục bộ {#tunnel-for-local-testing}

Nếu bạn muốn chạy kiểm thử trên một máy chủ không thể truy cập từ Internet (như trên `localhost`), thì bạn cần sử dụng [Local Testing](https://www.testmuai.com/support/docs/testing-locally-hosted-pages/).

Việc hỗ trợ điều này nằm ngoài phạm vi của WebdriverIO, vì vậy bạn phải tự khởi động nó.

Nếu bạn sử dụng local, bạn nên đặt `tunnel` thành `true` trong capabilities của mình.

Nếu bạn đang sử dụng WDIO testrunner, hãy tải xuống và cấu hình [`wdio-lambdatest-service`](https://github.com/LambdaTest/wdio-lambdatest-service) trong `wdio.conf.js` của bạn. Nó giúp TestMu AI chạy và đi kèm với các tính năng bổ sung giúp tích hợp tốt hơn các bài kiểm thử của bạn vào dịch vụ TestMu AI.

### Với Travis CI {#with-travis-ci-2}

Nếu bạn muốn thêm Local Testing vào Travis, bạn phải tự khởi động nó.

Script sau sẽ tải xuống và khởi động nó trong nền. Bạn nên chạy script này trong Travis trước khi bắt đầu các bài kiểm thử.

```sh
wget http://downloads.lambdatest.com/tunnel/linux/64bit/LT_Linux.zip
unzip LT_Linux.zip
./LT -user $LT_USERNAME -key $LT_ACCESS_KEY -cui &
sleep 3
```

Ngoài ra, bạn có thể muốn đặt `build` thành số build của Travis.

Ví dụ về `capabilities`:

```javascript
platform: 'Windows 10',
browserName: 'chrome',
version: '79.0',
build: `myApp #${process.env.TRAVIS_BUILD_NUMBER}.${process.env.TRAVIS_JOB_NUMBER}`,
'tunnel': 'true',
'visual': 'true'
```

## Perfecto {#perfecto}

Khi sử dụng wdio với [`Perfecto`](https://www.perfecto.io), bạn cần tạo một security token cho mỗi người dùng và thêm nó vào cấu trúc capabilities (ngoài các capabilities khác), như sau:

```js
export const config = {
  capabilities: [{
    // ...
    securityToken: "your security token"
  }],
```

Ngoài ra, bạn cần thêm cấu hình đám mây, như sau:

```js
  hostname: "your_cloud_name.perfectomobile.com",
  path: "/nexperience/perfectomobile/wd/hub",
  port: 443,
  protocol: "https",
```

## RobotActions {#robotactions}

[RobotActions](https://robotactions.com) cung cấp các thiết bị Android và iOS thật cùng với các node trình duyệt phía sau một endpoint duy nhất. Nó xác thực bằng API token thay vì cặp `user` và `key`. Gửi token dưới dạng bearer header:

```js
export const config = {
  protocol: 'https',
  hostname: 'grid.robotactions.com',
  port: 443,
  path: '/',
  headers: {
    Authorization: `Bearer ${process.env.RA_API_TOKEN}`
  },
  capabilities: [{
    browserName: 'chrome'
  }]
}
```

Ngoài ra, bạn có thể truyền token dưới dạng tiền tố đường dẫn, tiền tố này sẽ được grid loại bỏ trước khi chuyển tiếp yêu cầu:

```js
export const config = {
  protocol: 'https',
  hostname: 'grid.robotactions.com',
  port: 443,
  path: `/t/${process.env.RA_API_TOKEN}/`,
  capabilities: [{
    browserName: 'chrome'
  }]
}
```

Grid cũng chấp nhận thông tin xác thực được nhúng trong URL (`https://user:token@host`) cho các WebDriver client khác, nhưng dạng này không thể sử dụng từ WebdriverIO: WebdriverIO dựa trên fetch, và Node.js từ chối thông tin xác thực được nhúng trong URL.

Để chạy trên thiết bị thật, hãy truyền trình duyệt dưới dạng một Appium capability cùng với một trong hai kiểu kết nối ở trên:

```js
export const config = {
  protocol: 'https',
  hostname: 'grid.robotactions.com',
  port: 443,
  path: '/',
  headers: {
    Authorization: `Bearer ${process.env.RA_API_TOKEN}`
  },
  capabilities: [{
    platformName: 'Android',
    'appium:browserName': 'chrome',
    'appium:automationName': 'UiAutomator2'
  }]
}
```