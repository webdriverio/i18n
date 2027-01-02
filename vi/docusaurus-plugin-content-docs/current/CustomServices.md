---
id: customservices
title: Dịch vụ tùy chỉnh
description: "Viết một launcher service hoặc worker service tùy chỉnh cho WDIO testrunner bằng cách sử dụng các hook của testrunner, xử lý lỗi của service và xuất bản nó lên NPM."
---

Bạn có thể viết service tùy chỉnh của riêng mình cho WDIO test runner để phù hợp với nhu cầu của bạn.

Services là các tiện ích bổ sung được tạo ra cho logic có thể tái sử dụng nhằm đơn giản hóa các bài kiểm thử, quản lý bộ kiểm thử và tích hợp kết quả. Services có quyền truy cập vào tất cả các [hook](/docs/configurationfile) giống như những hook có sẵn trong `wdio.conf.js`.

Có hai loại service có thể được định nghĩa: launcher service chỉ có quyền truy cập vào các hook `onPrepare`, `onWorkerStart`, `onWorkerEnd` và `onComplete`, vốn chỉ được thực thi một lần cho mỗi lần chạy kiểm thử, và worker service có quyền truy cập vào tất cả các hook khác và được thực thi cho mỗi worker. Lưu ý rằng bạn không thể chia sẻ các biến (toàn cục) giữa hai loại service này vì worker service chạy trong một tiến trình (worker) khác.

Một launcher service có thể được định nghĩa như sau:

```js
export default class CustomLauncherService {
    // Nếu một hook trả về một promise, WebdriverIO sẽ đợi cho đến khi promise đó được resolve rồi mới tiếp tục.
    async onPrepare(config, capabilities) {
        // TODO: làm gì đó trước khi tất cả các worker khởi chạy
    }

    onComplete(exitCode, config, capabilities) {
        // TODO: làm gì đó sau khi các worker tắt
    }

    // các phương thức service tùy chỉnh ...
}
```

Trong khi đó, một worker service sẽ trông như thế này:

```js
export default class CustomWorkerService {
    /**
     * `serviceOptions` chứa tất cả các tùy chọn dành riêng cho service
     * ví dụ: nếu được định nghĩa như sau:
     *
     * ```
     * services: [['custom', { foo: 'bar' }]]
     * ```
     *
     * tham số `serviceOptions` sẽ là: `{ foo: 'bar' }`
     */
    constructor (serviceOptions, capabilities, config) {
        this.options = serviceOptions
    }

    /**
     * đối tượng browser này được truyền vào đây lần đầu tiên
     */
    async before(config, capabilities, browser) {
        this.browser = browser

        // TODO: làm gì đó trước khi tất cả các bài kiểm thử được chạy, ví dụ:
        await this.browser.setWindowSize(1024, 768)
    }

    after(exitCode, config, capabilities) {
        // TODO: làm gì đó sau khi tất cả các bài kiểm thử đã chạy
    }

    beforeTest(test, context) {
        // TODO: làm gì đó trước mỗi lần chạy test Mocha/Jasmine
    }

    beforeScenario(test, context) {
        // TODO: làm gì đó trước mỗi lần chạy scenario Cucumber
    }

    // các hook khác hoặc các phương thức service tùy chỉnh ...
}
```

Bạn nên lưu trữ đối tượng browser thông qua tham số được truyền vào trong constructor. Cuối cùng, hãy export cả hai loại worker như sau:

```js
import CustomLauncherService from './launcher'
import CustomWorkerService from './service'

export default CustomWorkerService
export const launcher = CustomLauncherService
```

Nếu bạn đang sử dụng TypeScript và muốn đảm bảo rằng các tham số của phương thức hook là type safe, bạn có thể định nghĩa lớp service của mình như sau:

```ts
import type { Capabilities, Options, Services } from '@wdio/types'

export default class CustomWorkerService implements Services.ServiceInstance {
    constructor (
        private _options: MyServiceOptions,
        private _capabilities: Capabilities.RemoteCapability,
        private _config: WebdriverIO.Config,
    ) {
        // ...
    }

    // ...
}
```

## Worker Service có điều kiện {#conditional-worker-services}

Một service có thể quyết định liệu mã worker của nó có cần thiết cho một lần chạy kiểm thử hoặc cho một worker cụ thể hay không. Có hai bước kiểm tra tùy chọn:

| Kiểm tra | Nơi chạy | Đối số | Tác động khi trả về `false` |
| --- | --- | --- | --- |
| Named module export `shouldLoad` | Tiến trình launcher, sau khi import module service | Cấu hình, tất cả các capabilities đã cấu hình | Module service không được import trong bất kỳ worker nào. Launcher service của nó vẫn chạy. |
| Phương thức tĩnh của worker service `shouldRun` | Tiến trình worker, trước khi khởi tạo service | Các tùy chọn service, capabilities của worker đó, cấu hình | Worker service không được khởi tạo, vì vậy không có hook nào của nó chạy trong worker đó. |

Sử dụng `shouldLoad(config, capabilities)` cho các module service được cấu hình theo tên hoặc đường dẫn. Đây là một quyết định áp dụng cho toàn bộ package: nếu cùng một service xuất hiện nhiều lần với các tùy chọn khác nhau, kết quả sẽ áp dụng cho tất cả các mục đó. Ví dụ: một service tùy chỉnh yêu cầu thông tin xác thực từ xa có thể export:

```js
// wdio-custom-service/index.js
import CustomLauncherService from './launcher.js'
import CustomWorkerService from './service.js'

export function shouldLoad(config, capabilities) {
    return Boolean(config.user && config.key)
}

export default CustomWorkerService
export const launcher = CustomLauncherService
```

Sử dụng `static shouldRun(options, capabilities, config)` để quyết định riêng biệt cho từng mục service và từng worker. Nó cũng hoạt động với các lớp service tùy chỉnh được truyền trực tiếp vào `services`. Ví dụ: service này có thể giới hạn các hook của nó cho một trình duyệt đã được cấu hình:

```js
// wdio-custom-service/service.js
export default class CustomWorkerService {
    static shouldRun(options, capabilities, config) {
        return !options.browserName || options.browserName === capabilities.browserName
    }

    before(capabilities, specs, browser) {
        // Chỉ chạy trong các worker đã vượt qua shouldRun.
    }
}
```

Với `services: [['custom', { browserName: 'chrome' }]]`, worker service này chỉ được khởi tạo cho các capabilities của Chrome, với điều kiện là bước kiểm tra `shouldLoad` của package cũng cho phép. Worker phải import module service để gọi `shouldRun`; việc trả về `false` từ phương thức này không ngăn cản việc import đó hoặc ảnh hưởng đến launcher service.

Cả hai bước kiểm tra đều có thể trả về một giá trị boolean hoặc một promise của boolean. WebdriverIO sẽ await từng kết quả, và chỉ `false` mới vô hiệu hóa việc tải hoặc khởi tạo. Các service không có những bước kiểm tra này vẫn giữ nguyên hành vi hiện có. Các đối tượng service đã được khởi tạo sẵn chứa các hook sẽ không bị thay đổi.

Nếu một trong hai bước kiểm tra throw hoặc reject, quá trình khởi tạo service sẽ thất bại với một lỗi xác định service đó. Điều này khác với các lỗi được throw bởi hook của service, được mô tả bên dưới.

## Xử lý lỗi của Service {#service-error-handling}

Một Error được throw trong một hook của service sẽ được ghi log trong khi runner vẫn tiếp tục. Nếu một hook trong service của bạn là quan trọng đối với việc thiết lập hoặc dọn dẹp của test runner, bạn có thể sử dụng `SevereServiceError` được export từ package `webdriverio` để dừng runner.

```js
import { SevereServiceError } from 'webdriverio'

export default class CustomServiceLauncher {
    async onPrepare(config, capabilities) {
        // TODO: làm gì đó quan trọng cho việc thiết lập trước khi tất cả các worker khởi chạy

        throw new SevereServiceError('Something went wrong.')
    }

    // các phương thức service tùy chỉnh ...
}
```

Trong các hook `beforeTest` và `afterTest`, một `SevereServiceError` sẽ làm thất bại bài kiểm thử hiện tại thay vì runner, và runner sẽ tiếp tục với bài kiểm thử tiếp theo. Điều này áp dụng cho các bài kiểm thử Mocha và Jasmine chạy trong Node.js; với [browser runner](./Runner.md#browser-runner), lỗi chỉ được ghi log.

## Import Service từ Module {#import-service-from-module}

Việc duy nhất cần làm bây giờ để sử dụng service này là gán nó cho thuộc tính `services`.

Sửa đổi tệp `wdio.conf.js` của bạn để trông như thế này:

```js
import CustomService from './service/my.custom.service'

export const config = {
    // ...
    services: [
        /**
         * sử dụng lớp service đã được import
         */
        [CustomService, {
            someOption: true
        }],
        /**
         * sử dụng đường dẫn tuyệt đối đến service
         */
        ['/path/to/service.js', {
            someOption: true
        }]
    ],
    // ...
}
```

## Xuất bản Service lên NPM {#publish-service-on-npm}

Để giúp cộng đồng WebdriverIO dễ dàng sử dụng và khám phá các service hơn, vui lòng tuân theo các khuyến nghị sau:

* Services nên sử dụng quy ước đặt tên này: `wdio-*-service`
* Sử dụng các từ khóa NPM: `wdio-plugin`, `wdio-service`
* Mục `main` nên `export` một instance của service
* Các service ví dụ: [`@wdio/sauce-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-sauce-service)

Việc tuân theo mẫu đặt tên được khuyến nghị cho phép thêm service theo tên:

```js
// Thêm wdio-custom-service
export const config = {
    // ...
    services: ['custom'],
    // ...
}
```

### Thêm Service đã xuất bản vào WDIO CLI và Tài liệu {#add-published-service-to-wdio-cli-and-docs}

Chúng tôi thực sự trân trọng mọi plugin mới có thể giúp người khác chạy kiểm thử tốt hơn! Nếu bạn đã tạo một plugin như vậy, vui lòng cân nhắc thêm nó vào CLI và tài liệu của chúng tôi để giúp nó dễ được tìm thấy hơn.

Vui lòng tạo một pull request với các thay đổi sau:

- thêm service của bạn vào danh sách [các service được hỗ trợ](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L92-L128)) trong module CLI
- bổ sung [danh sách service](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/services.json) để thêm tài liệu của bạn vào trang Webdriver.io chính thức