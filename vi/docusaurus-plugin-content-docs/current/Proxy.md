---
id: proxy
title: Thiết lập Proxy
description: "Định tuyến các yêu cầu qua proxy, giữa các bài kiểm thử và driver hoặc giữa trình duyệt và internet."
---

Bạn có thể chuyển hai loại yêu cầu khác nhau qua proxy:

- kết nối giữa script kiểm thử của bạn và browser driver (hoặc endpoint WebDriver)
- kết nối giữa trình duyệt và internet

## Proxy giữa Driver và bài kiểm thử {#proxy-between-driver-and-test}

Nếu công ty của bạn có proxy doanh nghiệp (ví dụ: tại `http://my.corp.proxy.com:9090`) cho tất cả các yêu cầu gửi đi, bạn có hai lựa chọn để cấu hình WebdriverIO sử dụng proxy:

### Lựa chọn 1: Sử dụng biến môi trường (Khuyến nghị) {#option-1-using-environment-variables-recommended}

Bắt đầu từ WebdriverIO v9.12.0, bạn chỉ cần thiết lập các biến môi trường proxy tiêu chuẩn:

```bash
export HTTP_PROXY=http://my.corp.proxy.com:9090
export HTTPS_PROXY=http://my.corp.proxy.com:9090
# Tùy chọn: bỏ qua proxy cho một số host nhất định
export NO_PROXY=localhost,127.0.0.1,.internal.domain
```

Sau đó chạy các bài kiểm thử như bình thường. WebdriverIO sẽ tự động sử dụng các biến môi trường này để cấu hình proxy.

### Lựa chọn 2: Sử dụng setGlobalDispatcher của undici {#option-2-using-undicis-setglobaldispatcher}

Đối với các cấu hình proxy nâng cao hơn hoặc nếu bạn cần kiểm soát bằng lập trình, bạn có thể sử dụng phương thức `setGlobalDispatcher` của undici:

#### Cài đặt undici {#install-undici}

```bash npm2yarn
npm install undici@8 --save-dev
```

Kể từ v10, WebdriverIO sử dụng `undici` 8. Nó không nhận ra dispatcher được thiết lập bởi `undici` 6, hoặc `undici` 7 cũ hơn 7.27: khi đó các yêu cầu của nó sẽ bỏ qua proxy mà không báo lỗi.

#### Thêm setGlobalDispatcher của undici vào file cấu hình {#add-undici-setglobaldispatcher-to-your-config-file}

Thêm câu lệnh require sau vào đầu file cấu hình của bạn.

```js title="wdio.conf.js"
import { setGlobalDispatcher, ProxyAgent } from 'undici';

const dispatcher = new ProxyAgent({ uri: new URL(process.env.https_proxy || 'http://my.corp.proxy.com:9090').toString() });
setGlobalDispatcher(dispatcher);

export const config = {
    // ...
}
```

Thông tin bổ sung về cấu hình proxy có thể được tìm thấy [tại đây](https://github.com/nodejs/undici/blob/main/docs/docs/api/ProxyAgent.md).

### Nên sử dụng phương pháp nào? {#which-method-should-i-use}

- **Sử dụng biến môi trường** nếu bạn muốn một cách tiếp cận đơn giản, tiêu chuẩn, hoạt động trên nhiều công cụ khác nhau và không yêu cầu thay đổi code.
- **Sử dụng setGlobalDispatcher** nếu bạn cần các tính năng proxy nâng cao như xác thực tùy chỉnh, cấu hình proxy khác nhau cho từng môi trường, hoặc muốn kiểm soát hành vi proxy bằng lập trình.

Cả hai phương pháp đều được hỗ trợ đầy đủ và WebdriverIO sẽ kiểm tra global dispatcher trước rồi mới chuyển sang sử dụng biến môi trường.

### Sauce Connect Proxy {#sauce-connect-proxy}

Nếu bạn sử dụng [Sauce Connect Proxy](https://docs.saucelabs.com/secure-connections/sauce-connect-5), hãy khởi động nó bằng:

```sh
sc -u $SAUCE_USERNAME -k $SAUCE_ACCESS_KEY --no-autodetect -p http://my.corp.proxy.com:9090
```

## Proxy cho việc tải xuống trình duyệt và Driver {#proxy-for-browser-and-driver-downloads}

WebdriverIO tải xuống trình duyệt và driver cần thiết khi chúng chưa được cài đặt.

- Việc tải xuống **Geckodriver và Edgedriver** sử dụng `HTTPS_PROXY`, `HTTP_PROXY` và `NO_PROXY`. Dispatcher được thiết lập bằng `setGlobalDispatcher` sẽ được ưu tiên hơn các biến này.
- Việc tải xuống **Chrome, Chromium, Firefox và Chromedriver** chỉ sử dụng `HTTPS_PROXY`, `HTTP_PROXY` và `NO_PROXY` khi một trong các điều kiện sau là đúng:
  - package `proxy-agent` đã được cài đặt trong dự án của bạn:

    ```bash
    npm install --save-dev proxy-agent
    ```

  - Node.js chạy với tính năng hỗ trợ proxy tích hợp sẵn:

    ```bash
    NODE_USE_ENV_PROXY=1 npx wdio run ./wdio.conf.ts
    ```

  WebdriverIO không tự cài đặt `proxy-agent` cho bạn, vì cây phụ thuộc của nó có các cảnh báo bảo mật chưa được khắc phục. Khi một biến proxy được thiết lập mà không có lựa chọn nào ở trên được kích hoạt, WebdriverIO sẽ ghi log cảnh báo trước lần tải xuống đầu tiên.

## Proxy giữa trình duyệt và Internet {#proxy-between-browser-and-internet}

Để chuyển kết nối giữa trình duyệt và internet qua proxy, bạn có thể thiết lập một proxy, điều này có thể hữu ích để (ví dụ) thu thập thông tin mạng và các dữ liệu khác bằng các công cụ như [BrowserMob Proxy](https://github.com/lightbody/browsermob-proxy).

Các tham số `proxy` có thể được áp dụng thông qua các capabilities tiêu chuẩn theo cách sau:

```js title="wdio.conf.js"
export const config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        // ...
        proxy: {
            proxyType: "manual",
            httpProxy: "corporate.proxy:8080",
            socksUsername: "codeceptjs",
            socksPassword: "secret",
            noProxy: "127.0.0.1,localhost"
        },
        // ...
    }],
    // ...
}
```

Để biết thêm thông tin, hãy xem [đặc tả WebDriver](https://w3c.github.io/webdriver/#proxy).