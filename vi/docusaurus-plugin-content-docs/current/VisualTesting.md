---
id: visual-testing
title: Kiểm thử trực quan
description: "So sánh ảnh chụp màn hình của màn hình, phần tử hoặc toàn bộ trang với ảnh cơ sở (baseline) bằng @wdio/visual-service, bao gồm cách cài đặt và sử dụng."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

## Nó có thể làm gì? {#what-can-it-do}

WebdriverIO cung cấp tính năng so sánh hình ảnh trên màn hình, phần tử hoặc toàn bộ trang cho

-   🖥️ Trình duyệt máy tính (Chrome / Firefox / Safari / Microsoft Edge)
-   📱 Trình duyệt trên di động / máy tính bảng (Chrome trên trình giả lập Android / Safari trên iOS Simulator / Simulator / thiết bị thật) thông qua Appium
-   📱 Ứng dụng Native (trình giả lập Android / iOS Simulator / thiết bị thật) thông qua Appium (🌟 **MỚI** 🌟)
-   📳 Ứng dụng Hybrid thông qua Appium

thông qua [`@wdio/visual-service`](https://www.npmjs.com/package/@wdio/visual-service), một service nhẹ của WebdriverIO.

Điều này cho phép bạn:

-   lưu hoặc so sánh ảnh chụp **màn hình/phần tử/toàn trang** với một baseline
-   tự động **tạo baseline** khi chưa có baseline
-   **che các vùng tùy chỉnh** và thậm chí **tự động loại trừ** thanh trạng thái và/hoặc thanh công cụ (chỉ trên di động) trong quá trình so sánh
-   tăng kích thước ảnh chụp phần tử
-   **ẩn văn bản** trong quá trình so sánh trang web để:
    -   **cải thiện độ ổn định** và tránh tình trạng không ổn định do hiển thị phông chữ
    -   chỉ tập trung vào **bố cục** của trang web
-   sử dụng **các phương pháp so sánh khác nhau** và một bộ **matcher bổ sung** để các bài kiểm thử dễ đọc hơn
-   xác minh cách trang web của bạn **hỗ trợ điều hướng bằng phím Tab trên bàn phím)**, xem thêm [Điều hướng bằng phím Tab trên trang web](#tabbing-through-a-website)
-   và nhiều hơn nữa, xem các tùy chọn của [service](./visual-testing/service-options) và [phương thức](./visual-testing/method-options)

Service này là một module nhẹ dùng để lấy dữ liệu và ảnh chụp màn hình cần thiết cho tất cả các trình duyệt/thiết bị. Sức mạnh so sánh đến từ [Pixelmatch](https://github.com/mapbox/pixelmatch), một thư viện so sánh hình ảnh theo cảm nhận thị giác nhanh và chính xác. Từ v11, nó đo sự khác biệt màu sắc trong không gian màu OKLab với khoảng cách HyAB (pixelmatch 8), gần hơn với cách con người nhìn màu sắc. Hình ảnh được xử lý bằng [fast-png](https://github.com/image-js/fast-png), một bộ mã hóa/giải mã PNG không có phụ thuộc native.

:::info LƯU Ý cho ứng dụng Native/Hybrid
Các phương thức `saveScreen`, `saveElement`, `checkScreen`, `checkElement` và các matcher `toMatchScreenSnapshot` và `toMatchElementSnapshot` có thể được sử dụng cho ứng dụng/Context Native.

Vui lòng sử dụng thuộc tính `isHybridApp:true` trong cài đặt service khi bạn muốn sử dụng nó cho ứng dụng Hybrid.
:::

:::caution Nâng cấp từ v10?

`@wdio/visual-service` **v11** chỉ hỗ trợ **WebdriverIO v10** (và Node.js 22.23.4+, 24.22.1+ hoặc 26.12.1+). Với WebdriverIO v9, hãy tiếp tục sử dụng `@wdio/visual-service@10`.

v11 so sánh màu sắc bằng pixelmatch 8 (không gian màu OKLab, khoảng cách HyAB) thay vì YIQ. Thang ngưỡng và các preset `ignore*` không thay đổi, nhưng **tỷ lệ phần trăm sai khác có thể khác một chút** so với v10 cho cùng một hình ảnh. Mã kiểm thử của bạn không cần thay đổi. Nếu một phép kiểm tra phụ thuộc vào tỷ lệ phần trăm sai khác chính xác hoặc dung sai chặt chẽ, hãy kiểm tra lại sau khi nâng cấp.

Một số bản sửa lỗi trong v11 cũng có thể thay đổi baseline một lần:

-   **Ảnh chụp phần tử lớn trên iOS:** với một phần tử không nằm hoàn toàn trong viewport, hình ảnh có kích thước của toàn bộ phần tử, nhưng phần nằm ngoài viewport có màu đen ([appium/appium#22939](https://github.com/appium/appium/issues/22939)). Giờ đây hình ảnh chỉ chứa phần nhìn thấy được của phần tử, giống như trên Android.
-   **Ảnh chụp phần tử với `biDiOrigin: 'viewport'`:** trong một phiên WebDriver BiDi, ảnh chụp giờ đây cắt chính phần tử, kể cả khi trang đã được cuộn.
-   **Cuộn trở lại:** các phép kiểm tra phần tử (với `autoElementScroll`) và kiểm tra toàn trang giờ đây cuộn trang trở lại vị trí ban đầu. Một phép kiểm tra viewport chạy ngay sau chúng có thể cho ra hình ảnh khác.

Xem [hướng dẫn chuyển đổi sang v11](https://github.com/webdriverio/visual-testing/blob/main/docs/v11-migration.md) để biết tất cả các thay đổi.

:::

:::caution Nâng cấp từ v9 (hoặc thấp hơn)?

`@wdio/visual-service` **v10** đã thay đổi công cụ so sánh từ **ResembleJS** sang **[Pixelmatch](https://github.com/mapbox/pixelmatch)**. Pixelmatch sử dụng mô hình màu theo cảm nhận thị giác (YIQ) thay vì RGB thô, vì vậy tỷ lệ phần trăm sai khác sẽ khác với v9. Điều này có nghĩa là:

-   **Mã kiểm thử của bạn không cần thay đổi.** Tất cả tên phương thức, tên tùy chọn và matcher đều giống hệt nhau.
-   **Ảnh baseline của bạn có thể cần được cập nhật.** Sau khi nâng cấp, hãy chạy bộ kiểm thử và xem xét mọi khác biệt trực quan. Bạn có thể cập nhật từng baseline bị lỗi bằng `--update-visual-baseline`, hoặc xóa toàn bộ thư mục baseline và để `autoSaveBaseline` tạo lại từ đầu. Xem [FAQ](/docs/visual-testing/faq#my-visual-tests-fail-with-a-difference-how-can-i-update-my-baseline) để biết chi tiết.

:::

## Cài đặt {#installation}

Cách dễ nhất là thêm `@wdio/visual-service` làm dev-dependency trong `package.json` của bạn, bằng lệnh:

```sh
npm install --save-dev @wdio/visual-service
```

Lệnh này cài đặt v11, yêu cầu WebdriverIO v10. Đối với dự án WebdriverIO v9, hãy cài đặt v10 của service:

```sh
npm install --save-dev @wdio/visual-service@10
```

## Sử dụng {#usage}

`@wdio/visual-service` có thể được sử dụng như một service thông thường. Bạn có thể thiết lập nó trong tệp cấu hình như sau:

```js
import path from "node:path";

// wdio.conf.ts
export const config = {
    // ...
    // =====
    // Thiết lập
    // =====
    services: [
        [
            "visual",
            {
                // Một số tùy chọn, xem tài liệu để biết thêm
                baselineFolder: path.join(process.cwd(), "tests", "baseline"),
                formatImageName: "{tag}-{logName}-{width}x{height}",
                screenshotPath: path.join(process.cwd(), "tmp"),
                savePerInstance: true,
                // ... thêm các tùy chọn khác
            },
        ],
    ],
    // ...
};
```

Các tùy chọn service khác có thể được tìm thấy [tại đây](/docs/visual-testing/service-options).

Sau khi đã thiết lập trong cấu hình WebdriverIO, bạn có thể bắt đầu thêm các assertion trực quan vào [các bài kiểm thử của bạn](/docs/visual-testing/writing-tests).

### Capabilities {#capabilities}
Để sử dụng module Visual Testing, **bạn không cần thêm bất kỳ tùy chọn bổ sung nào vào capabilities**. Tuy nhiên, trong một số trường hợp, bạn có thể muốn thêm metadata bổ sung cho các bài kiểm thử trực quan, chẳng hạn như `logName`.

`logName` cho phép bạn gán một tên tùy chỉnh cho mỗi capability, tên này sau đó có thể được đưa vào tên tệp hình ảnh. Điều này đặc biệt hữu ích để phân biệt các ảnh chụp màn hình được chụp trên các trình duyệt, thiết bị hoặc cấu hình khác nhau.

Để bật tính năng này, bạn có thể định nghĩa `logName` trong phần `capabilities` và đảm bảo tùy chọn `formatImageName` trong service Visual Testing tham chiếu đến nó. Đây là cách bạn có thể thiết lập:

```js
import path from "node:path";

// wdio.conf.ts
export const config = {
    // ...
    // =====
    // Thiết lập
    // =====
    capabilities: [
        {
            browserName: 'chrome',
            'wdio-ics:options': {
                logName: 'chrome-mac-15', // Tên log tùy chỉnh cho Chrome
            },
        }
        {
            browserName: 'firefox',
            'wdio-ics:options': {
                logName: 'firefox-mac-15', // Tên log tùy chỉnh cho Firefox
            },
        }
    ],
    services: [
        [
            "visual",
            {
                // Một số tùy chọn, xem tài liệu để biết thêm
                baselineFolder: path.join(process.cwd(), "tests", "baseline"),
                screenshotPath: path.join(process.cwd(), "tmp"),
                // Định dạng bên dưới sẽ sử dụng `logName` từ capabilities
                formatImageName: "{tag}-{logName}-{width}x{height}",
                // ... thêm các tùy chọn khác
            },
        ],
    ],
    // ...
};
```

#### Cách hoạt động {#how-it-works}
1. Thiết lập `logName`:

    - Trong phần `capabilities`, gán một `logName` duy nhất cho mỗi trình duyệt hoặc thiết bị. Ví dụ, `chrome-mac-15` xác định các bài kiểm thử chạy trên Chrome trên macOS phiên bản 15.

2. Đặt tên hình ảnh tùy chỉnh:

    - Tùy chọn `formatImageName` tích hợp `logName` vào tên tệp ảnh chụp màn hình. Ví dụ, nếu `tag` là homepage và độ phân giải là `1920x1080`, tên tệp kết quả có thể trông như sau:

        `homepage-chrome-mac-15-1920x1080.png`

3. Lợi ích của việc đặt tên tùy chỉnh:

    - Việc phân biệt ảnh chụp màn hình từ các trình duyệt hoặc thiết bị khác nhau trở nên dễ dàng hơn nhiều, đặc biệt khi quản lý baseline và gỡ lỗi các điểm khác biệt.

4. Lưu ý về giá trị mặc định:

    -Nếu `logName` không được thiết lập trong capabilities, tùy chọn `formatImageName` sẽ hiển thị nó dưới dạng chuỗi rỗng trong tên tệp (`homepage--15-1920x1080.png`)

### WebdriverIO multi-remote {#webdriverio-multi-remote}

Chúng tôi cũng hỗ trợ [multi-remote](https://webdriver.io/docs/multiremote/). Để tính năng này hoạt động đúng, hãy đảm bảo rằng bạn thêm `wdio-ics:options` vào
capabilities như bạn có thể thấy bên dưới. Điều này sẽ đảm bảo rằng mỗi ảnh chụp màn hình sẽ có tên riêng duy nhất.

[Viết bài kiểm thử](/docs/visual-testing/writing-tests) sẽ không có gì khác biệt so với việc sử dụng [testrunner](https://webdriver.io/docs/testrunner)

```js
// wdio.conf.js
export const config = {
    capabilities: {
        chromeBrowserOne: {
            capabilities: {
                browserName: "chrome",
                "goog:chromeOptions": {
                    args: ["disable-infobars"],
                },
                // CÁI NÀY!!!
                "wdio-ics:options": {
                    logName: "chrome-latest-one",
                },
            },
        },
        chromeBrowserTwo: {
            capabilities: {
                browserName: "chrome",
                "goog:chromeOptions": {
                    args: ["disable-infobars"],
                },
                // CÁI NÀY!!!
                "wdio-ics:options": {
                    logName: "chrome-latest-two",
                },
            },
        },
    },
};
```

### Chạy theo cách lập trình {#running-programmatically}

Dưới đây là một ví dụ tối giản về cách sử dụng `@wdio/visual-service` thông qua các tùy chọn `remote`:

```js
import { remote } from "webdriverio";
import VisualService from "@wdio/visual-service";

let visualService = new VisualService({
    autoSaveBaseline: true,
});

const browser = await remote({
    logLevel: "silent",
    capabilities: {
        browserName: "chrome",
    },
});

// "Khởi động" service để thêm các lệnh tùy chỉnh vào `browser`
visualService.remoteSetup(browser);

await browser.url("https://webdriver.io/");

// hoặc sử dụng cái này CHỈ để lưu ảnh chụp màn hình
await browser.saveFullPageScreen("examplePaged", {});

// hoặc sử dụng cái này để xác thực. Không cần kết hợp cả hai phương thức, xem FAQ
await browser.checkFullPageScreen("examplePaged", {});

await browser.deleteSession();
```

### Điều hướng bằng phím Tab trên trang web {#tabbing-through-a-website}

Bạn có thể kiểm tra xem một trang web có khả năng truy cập bằng phím <kbd>TAB</kbd> trên bàn phím hay không. Kiểm thử phần này của khả năng truy cập luôn là một công việc tốn thời gian (thủ công) và khá khó thực hiện thông qua tự động hóa.
Với các phương thức `saveTabbablePage` và `checkTabbablePage`, giờ đây bạn có thể vẽ các đường và điểm trên trang web để xác minh thứ tự điều hướng bằng phím Tab.

Lưu ý rằng tính năng này chỉ hữu ích cho trình duyệt máy tính và **KHÔNG\*\*** dành cho thiết bị di động. Tất cả các trình duyệt máy tính đều hỗ trợ tính năng này.

:::note

Công việc này được lấy cảm hứng từ bài đăng blog của [Viv Richards](https://github.com/vivrichards600) về ["AUTOMATING PAGE TABABILITY (IS THAT A WORD?) WITH VISUAL TESTING"](https://vivrichards.co.uk/accessibility/automating-page-tab-flows-using-visual-testing-and-javascript).

Cách các phần tử có thể tab được lựa chọn dựa trên module [tabbable](https://github.com/davidtheclark/tabbable). Nếu có bất kỳ vấn đề nào liên quan đến việc điều hướng bằng phím Tab, vui lòng kiểm tra [README.md](https://github.com/davidtheclark/tabbable/blob/master/README.md) và đặc biệt là phần [More ](https://github.com/davidtheclark/tabbable/blob/master/README.md#more-details)Details.

:::

#### Cách hoạt động {#how-does-it-work}

Cả hai phương thức sẽ tạo một phần tử `canvas` trên trang web của bạn và vẽ các đường và điểm để cho bạn thấy phím TAB sẽ đi đến đâu nếu người dùng cuối sử dụng nó. Sau đó, nó sẽ tạo một ảnh chụp toàn trang để cung cấp cho bạn cái nhìn tổng quan tốt về luồng điều hướng.

:::important

**Chỉ sử dụng `saveTabbablePage` khi bạn cần tạo ảnh chụp màn hình và KHÔNG muốn so sánh nó **với ảnh **baseline**.\*\*\*\*

:::

Khi bạn muốn so sánh luồng điều hướng bằng phím Tab với một baseline, bạn có thể sử dụng phương thức `checkTabbablePage`. Bạn **KHÔNG** cần sử dụng cả hai phương thức cùng nhau. Nếu đã có ảnh baseline được tạo, điều này có thể được thực hiện tự động bằng cách cung cấp `autoSaveBaseline: true` khi bạn khởi tạo service,
`checkTabbablePage` sẽ trước tiên tạo ảnh _thực tế_ và sau đó so sánh nó với baseline.

##### Tùy chọn {#options}

Cả hai phương thức sử dụng các tùy chọn giống như `saveFullPageScreen` hoặc `compareFullPageScreen`.

#### Ví dụ {#example}

Đây là một ví dụ về cách điều hướng bằng phím Tab hoạt động trên [trang web thử nghiệm](https://guinea-pig.webdriver.io/image-compare.html) của chúng tôi:

![WDIO tabbing example](/img/visual/tabbable-chrome-latest-1366x768.png)

### Tự động cập nhật các Visual Snapshot bị lỗi {#automatically-update-failed-visual-snapshots}

Cập nhật ảnh baseline thông qua dòng lệnh bằng cách thêm đối số `--update-visual-baseline`. Điều này sẽ

-   tự động sao chép ảnh chụp màn hình thực tế và đặt nó vào thư mục baseline
-   nếu có sự khác biệt, nó sẽ cho bài kiểm thử vượt qua vì baseline đã được cập nhật

**Cách sử dụng:**

```sh
npm run test.local.desktop  --update-visual-baseline
```

Khi chạy log ở chế độ info/debug, bạn sẽ thấy các log sau được thêm vào

```logs
[0-0] ..............
[0-0] #####################################################################################
[0-0]  INFO:
[0-0]  Updated the actual image to
[0-0]  /Users/wswebcreation/Git/wdio/visual-testing/localBaseline/chromel/demo-chrome-1366x768.png
[0-0] #####################################################################################
[0-0] ..........
```

## Hỗ trợ Typescript {#typescript-support}

Module này bao gồm hỗ trợ TypeScript, cho phép bạn tận dụng tính năng tự động hoàn thành, an toàn kiểu dữ liệu và trải nghiệm phát triển được cải thiện khi sử dụng service Visual Testing.

### Bước 1: Thêm định nghĩa kiểu {#step-1-add-type-definitions}
Để đảm bảo TypeScript nhận diện được các kiểu của module, hãy thêm mục sau vào trường types trong tsconfig.json của bạn:

```json
{
    "compilerOptions": {
        "types": ["@wdio/visual-service"]
    }
}
```

### Bước 2: Bật an toàn kiểu cho tùy chọn service {#step-2-enable-type-safety-for-service-options}
Để áp dụng kiểm tra kiểu cho các tùy chọn service, hãy cập nhật cấu hình WebdriverIO của bạn:

```ts
// wdio.conf.ts
import { join } from 'node:path';
// Import định nghĩa kiểu
import type { VisualServiceOptions } from '@wdio/visual-service';

export const config = {
    // ...
    // =====
    // Thiết lập
    // =====
    services: [
        [
            "visual",
            {
                // Tùy chọn service
                baselineFolder: join(process.cwd(), './__snapshots__/'),
                formatImageName: '{tag}-{logName}-{width}x{height}',
                screenshotPath: join(process.cwd(), '.tmp/'),
            } satisfies VisualServiceOptions, // Đảm bảo an toàn kiểu
        ],
    ],
    // ...
};
```

## Yêu cầu hệ thống {#system-requirements}

### Phiên bản 10 trở lên (hiện tại) {#version-10-and-up-current}

Đối với phiên bản 10 trở lên, module này không có phụ thuộc hệ thống bổ sung nào ngoài các [yêu cầu chung của dự án](/docs/gettingstarted#system-requirements). Nó sử dụng [Pixelmatch](https://github.com/mapbox/pixelmatch) để so sánh hình ảnh theo cảm nhận thị giác và [fast-png](https://github.com/image-js/fast-png) để mã hóa/giải mã hình ảnh. Cả hai đều là JavaScript thuần túy, không có phụ thuộc native.

Phiên bản 11 yêu cầu WebdriverIO v10 và Node.js 22.23.4+, 24.22.1+ hoặc 26.12.1+. Phiên bản 10 hoạt động với WebdriverIO v9 (9.29.1 trở lên) và v10.

### Phiên bản 5 đến 9 (cũ) {#version-5-to-9-legacy}

Các phiên bản 5 đến 9 sử dụng [Jimp](https://github.com/jimp-dev/jimp), một thư viện xử lý hình ảnh cho Node được viết hoàn toàn bằng JavaScript, không có phụ thuộc native. Không yêu cầu phụ thuộc hệ thống bổ sung nào.

### Phiên bản 4 trở xuống {#version-4-and-lower}

Đối với phiên bản 4 trở xuống, module này dựa vào [Canvas](https://github.com/Automattic/node-canvas), một triển khai canvas cho Node.js. Canvas phụ thuộc vào [Cairo](https://cairographics.org/).

#### Chi tiết cài đặt {#installation-details}

Theo mặc định, các tệp nhị phân cho macOS, Linux và Windows sẽ được tải xuống trong quá trình `npm install` của dự án. Nếu bạn không có hệ điều hành hoặc kiến trúc bộ xử lý được hỗ trợ, module sẽ được biên dịch trên hệ thống của bạn. Điều này yêu cầu một số phụ thuộc, bao gồm Cairo và Pango.

Để biết thông tin cài đặt chi tiết, xem [wiki node-canvas](https://github.com/Automattic/node-canvas/wiki/_pages). Dưới đây là hướng dẫn cài đặt một dòng cho các hệ điều hành phổ biến. Lưu ý rằng `libgif/giflib`, `librsvg` và `libjpeg` là tùy chọn và chỉ cần thiết cho việc hỗ trợ GIF, SVG và JPEG tương ứng. Yêu cầu Cairo v1.10.0 trở lên.

<Tabs
defaultValue="osx"
values={[
{label: 'OS', value: 'osx'},
{label: 'Ubuntu', value: 'ubuntu'},
{label: 'Fedora', value: 'fedora'},
{label: 'Solaris', value: 'solaris'},
{label: 'OpenBSD', value: 'openbsd'},
{label: 'Window', value: 'windows'},
{label: 'Others', value: 'others'},
]}

> <TabItem value="osx">

     Sử dụng [Homebrew](https://brew.sh/):

     ```sh
     brew install pkg-config cairo pango libpng jpeg giflib librsvg pixman
     ```

    **Mac OS X v10.11+:** Nếu bạn vừa cập nhật lên Mac OS X v10.11+ và gặp sự cố khi biên dịch, hãy chạy lệnh sau: `xcode-select --install`. Đọc thêm về vấn đề này [trên Stack Overflow](http://stackoverflow.com/a/32929012/148072).
    Nếu bạn đã cài đặt Xcode 10.0 trở lên, để build từ mã nguồn, bạn cần NPM 6.4.1 trở lên.

</TabItem>
<TabItem value="ubuntu">

    ```sh
    sudo apt-get install build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev
    ```

</TabItem>
<TabItem value="fedora">

    ```sh
    sudo yum install gcc-c++ cairo-devel pango-devel libjpeg-turbo-devel giflib-devel
    ```

</TabItem>
<TabItem value="solaris">

    ```sh
    pkgin install cairo pango pkg-config xproto renderproto kbproto xextproto
    ```

</TabItem>
<TabItem value="openbsd">

    ```sh
    doas pkg_add cairo pango png jpeg giflib
    ```

</TabItem>
<TabItem value="windows">

    Xem [wiki](https://github.com/Automattic/node-canvas/wiki/Installation:-Windows)

</TabItem>
<TabItem value="others">

    Xem [wiki](https://github.com/Automattic/node-canvas/wiki)

</TabItem>
</Tabs>