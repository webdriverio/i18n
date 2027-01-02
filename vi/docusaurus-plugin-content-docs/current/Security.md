---
id: security
title: Bảo mật
description: "Bảo vệ dữ liệu kiểm thử nhạy cảm bằng cách tuân theo các phương pháp bảo mật tốt nhất và che giấu mật khẩu cũng như khóa trong nhật ký và báo cáo."
---

WebdriverIO luôn chú trọng đến khía cạnh bảo mật khi cung cấp các giải pháp. Dưới đây là một số cách để bảo mật tốt hơn cho bài kiểm thử của bạn.

## Phương pháp tốt nhất {#best-practice}

- Không bao giờ hardcode dữ liệu nhạy cảm có thể gây hại cho tổ chức của bạn nếu bị lộ dưới dạng văn bản thuần.
- Sử dụng một cơ chế (chẳng hạn như vault) để lưu trữ an toàn các khóa và mật khẩu, và truy xuất chúng khi bắt đầu các bài kiểm thử end-to-end.
- Xác minh rằng không có dữ liệu nhạy cảm nào bị lộ trong Logs và bởi nhà cung cấp đám mây, chẳng hạn như token xác thực trong Network Logs.

:::info

Ngay cả đối với dữ liệu kiểm thử, điều quan trọng là phải tự hỏi liệu, nếu rơi vào tay kẻ xấu, một người có ý đồ xấu có thể lấy được thông tin hoặc sử dụng các tài nguyên đó với mục đích độc hại hay không.

:::

## Che giấu dữ liệu nhạy cảm {#masking-sensitive-data}

Nếu bạn đang sử dụng dữ liệu nhạy cảm trong quá trình kiểm thử, điều quan trọng là phải đảm bảo rằng chúng không hiển thị với mọi người, chẳng hạn như trong nhật ký. Ngoài ra, khi sử dụng nhà cung cấp đám mây, các khóa riêng tư thường có liên quan. Thông tin này phải được che giấu khỏi nhật ký, reporter và các điểm tiếp xúc khác. Phần sau cung cấp một số giải pháp che giấu để chạy kiểm thử mà không làm lộ các giá trị đó.

### WebDriverIO {#webdriverio}

#### Che giấu giá trị văn bản của lệnh {#mask-commands-text-value}

Các lệnh `addValue` và `setValue` hỗ trợ giá trị boolean mask để che giấu trong nhật ký cũng như reporter. Hơn nữa, các công cụ khác, chẳng hạn như công cụ đo hiệu năng và công cụ của bên thứ ba, cũng sẽ nhận được phiên bản đã che giấu, giúp tăng cường bảo mật.

Ví dụ, nếu bạn đang sử dụng một người dùng production thực và cần nhập mật khẩu mà bạn muốn che giấu, thì giờ đây có thể thực hiện như sau:

```ts
  async enterPassword(userPassword) {
    const passwordInputElement = $('Password');

    // Lấy focus
    await passwordInputElement.click();

    await passwordInputElement.setValue(userPassword, { mask: true });
  }
```

Đoạn mã trên sẽ ẩn giá trị văn bản khỏi nhật ký WDIO như sau:

Ví dụ nhật ký:
```text
INFO webdriver: DATA { text: "**MASKED**" }
```

Các reporter, chẳng hạn như Allure reporter, và các công cụ của bên thứ ba như Percy từ BrowserStack cũng sẽ xử lý phiên bản đã che giấu.
Khi kết hợp với phiên bản Appium phù hợp, Appium Logs cũng sẽ không chứa dữ liệu nhạy cảm của bạn.

:::info

Hạn chế:
  - Trong Appium, các plugin bổ sung có thể làm rò rỉ thông tin mặc dù chúng ta đã yêu cầu che giấu.
  - Các nhà cung cấp đám mây có thể sử dụng proxy để ghi nhật ký HTTP, điều này sẽ bỏ qua cơ chế che giấu đã được thiết lập.
  - Lệnh `getValue` không được hỗ trợ. Hơn nữa, nếu được sử dụng trên cùng một phần tử, nó có thể làm lộ giá trị dự định được che giấu khi sử dụng `addValue` hoặc `setValue`.

Phiên bản tối thiểu yêu cầu:
 - WDIO v9.15.0
 - Appium v3.0.0

:::

#### Che giấu trong nhật ký WDIO {#mask-in-wdio-logs}

Sử dụng cấu hình `maskingPatterns`, chúng ta có thể che giấu thông tin nhạy cảm khỏi nhật ký WDIO. Tuy nhiên, nhật ký Appium không được bao gồm.

Ví dụ, nếu bạn đang sử dụng nhà cung cấp đám mây và sử dụng mức info, thì gần như chắc chắn bạn sẽ "làm rò rỉ" khóa của người dùng như hiển thị dưới đây:

```text
INFO @wdio/local-runner: Start worker 0-0 with arg: ./wdio.conf.ts --user=cloud_user --key=myCloudSecretExposedKey --spec myTest.test.ts
```

Để khắc phục điều đó, chúng ta có thể truyền biểu thức chính quy `'--key=([^ ]*)'` và giờ đây trong nhật ký bạn sẽ thấy

```text
INFO @wdio/local-runner: Start worker 0-0 with arg: ./wdio.conf.ts --user=cloud_user --key=**MASKED** --spec myTest.test.ts
```

Bạn có thể đạt được kết quả trên bằng cách cung cấp biểu thức chính quy cho trường `maskingPatterns` của cấu hình.
  - Đối với nhiều biểu thức chính quy, hãy sử dụng một chuỗi duy nhất nhưng với các giá trị được phân tách bằng dấu phẩy.
  - Để biết thêm chi tiết về các mẫu che giấu, hãy xem [phần Masking Patterns trong README của WDIO Logger](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns).

```ts
export const config: WebdriverIO.Config = {
    specs: [...],
    capabilities: [{...}],
    services: ['lighthouse'],

    /**
     * cấu hình kiểm thử
     */
    logLevel: 'info',
    maskingPatterns: '/--key=([^ ]*)/',
    framework: 'mocha',
    outputDir: __dirname,

    reporters: ['spec'],

    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

:::info
Phiên bản tối thiểu yêu cầu:
 - WDIO v9.15.0
:::

:::warning
Đối với các bí mật được truyền qua dòng lệnh, việc che giấu có thể thất bại vì tệp wdio.conf.ts được phân tích sau trong chu trình thực thi. Việc sử dụng biến môi trường cho những trường hợp này được khuyến nghị mạnh mẽ và an toàn hơn nhiều.
:::

#### Vô hiệu hóa WDIO Logger {#disable-wdio-loggers}

Một cách khác để ngăn việc ghi nhật ký dữ liệu nhạy cảm là hạ thấp hoặc tắt mức nhật ký, hoặc vô hiệu hóa logger.
Có thể thực hiện như sau:

```ts
import logger from '@wdio/logger';

/**
  * Đặt mức logger của WDIO logger thành 'silent' trước khi *chạy một promise, giúp ẩn thông tin nhạy cảm trong nhật ký.
 */
export const withSilentLogger = async <T>(promise: () => Promise<T>): Promise<T> => {
  const webdriverLogLevel = driver.options.logLevel ?? 'error';

  try {
    logger.setLevel('webdriver', 'silent');
    return await promise();
  } finally {
    logger.setLevel('webdriver', webdriverLogLevel);
  }
};
```

### Giải pháp của bên thứ ba {#thirds-party-solutions}

#### Appium {#appium}
Appium cung cấp giải pháp che giấu riêng; xem [Log filter](https://appium.io/docs/en/latest/guides/log-filters/)
 - Việc sử dụng giải pháp của họ có thể khá phức tạp. Một cách, nếu có thể, là truyền một token vào chuỗi của bạn như `@mask@` và sử dụng nó làm biểu thức chính quy
 - Trong một số phiên bản Appium, các giá trị cũng được ghi nhật ký với mỗi ký tự được phân tách bằng dấu phẩy, vì vậy chúng ta cần cẩn thận.
 - Đáng tiếc là BrowserStack không hỗ trợ giải pháp này, nhưng nó vẫn hữu ích khi chạy cục bộ

Sử dụng ví dụ `@mask@` đã đề cập trước đó, chúng ta có thể sử dụng tệp JSON sau có tên `appiumMaskLogFilters.json`
```json
[
  {
    "pattern": "@mask@(.*)",
    "flags": "s",
    "replacer": "**MASKED**"
  },
  {
    "pattern": "\\[(\\\"@\\\",\\\"m\\\",\\\"a\\\",\\\"s\\\",\\\"k\\\",\\\"@\\\",\\S+)\\]",
    "flags": "s",
    "replacer": "[*,*,M,A,S,K,E,D,*,*]"
  }
]
```

Sau đó truyền tên tệp JSON vào trường `logFilters` trong cấu hình appium service:
```ts
import { AppiumServerArguments, AppiumServiceConfig } from '@wdio/appium-service';
import { ServiceEntry } from '@wdio/types/build/Services';

const appium = [
  'appium',
  {
    args: {
      log: './logs/appium.log',
      logFilters: './appiumMaskLogFilters.json',
    } satisfies AppiumServerArguments,
  } satisfies AppiumServiceConfig,
] satisfies ServiceEntry;
```

#### BrowserStack {#browserstack}

BrowserStack cũng cung cấp một mức độ che giấu nhất định để ẩn một số dữ liệu; xem [hide sensitive data](https://www.browserstack.com/docs/automate/selenium/hide-sensitive-data)
 - Đáng tiếc là giải pháp này theo kiểu được ăn cả ngã về không, vì vậy tất cả giá trị văn bản của các lệnh được cung cấp sẽ bị che giấu.