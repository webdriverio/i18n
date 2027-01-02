---
id: debug-appium-tests
title: Gỡ lỗi kiểm thử Appium
description: "Ghi lại từng bước của một lần chạy kiểm thử Appium, kèm ảnh chụp màn hình và cây phần tử của ứng dụng sau mỗi bước làm thay đổi màn hình, rồi phát lại khi kiểm thử thất bại, trên Android và iOS, trên máy của bạn và trong CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Một kiểm thử Appium thất bại sẽ cho bạn một lỗi, chẳng hạn `NoSuchElementError` hoặc một lệnh chờ bị hết thời gian, nhưng không cho biết màn hình hiển thị gì hay những phần tử nào có trên đó tại thời điểm ấy. [WebdriverIO DevTools](/docs/devtools) ghi lại từng bước của một lần chạy kiểm thử Appium: mọi lệnh cùng với tham số và kết quả của nó, và sau mỗi lệnh có thể làm thay đổi màn hình (chạm, nhập liệu, vuốt), một ảnh chụp màn hình và, với ứng dụng native, cây phần tử của ứng dụng tại thời điểm đó. Bạn phát lại bản ghi sau khi chạy xong, nhờ đó có thể thấy lý do kiểm thử thất bại mà không cần chạy lại. Công cụ này hoạt động với WebdriverIO, Selenium (JavaScript), Nightwatch và Python với Appium client, trên Android và iOS, cho ứng dụng native, ứng dụng hybrid và trình duyệt di động. Nó chạy trên máy của bạn và trong CI của bạn, và bản ghi là một tệp mà bạn có thể lưu giữ.

## Nội dung của một bản ghi {#what-a-recording-contains}

| Phiên | Mỗi bước có |
| --- | --- |
| **Ứng dụng native** | lệnh, ảnh chụp màn hình của lệnh, cùng cây phần tử và cây trợ năng (accessibility tree) được đọc từ page source của ứng dụng |
| **Trình duyệt di động** (Chrome trên Android, Safari trên iOS) | lệnh, ảnh chụp màn hình của lệnh, DOM của trang, console và các yêu cầu mạng |
| **Ứng dụng hybrid** | các bước native được ghi như một ứng dụng. Với WebdriverIO, các bước webview được ghi như một trang, không có dữ liệu phần tử cho từng bước; các adapter khác ghi các bước webview như native |

Ứng dụng native không có DOM hay console, và Appium không cung cấp sự kiện mạng. Để liệt kê các yêu cầu của một ứng dụng Android native, hãy thêm plugin appium-interceptor như mô tả trong [Mạng của ứng dụng native](/docs/devtools/mobile#native-app-network). Trang [Kiểm thử di động](/docs/devtools/mobile) có danh sách đầy đủ những gì mỗi adapter thu thập.

## Thiết lập DevTools {#set-up-devtools}

Thiết lập dưới đây ghi ở **chế độ trace**: nó ghi một trace có thể phát lại cho mỗi kiểm thử và chỉ giữ lại các kiểm thử đã thất bại (Nightwatch ghi một trace cho mỗi phiên và giữ lại tất cả). Chế độ trace là nơi các bước native có được cây phần tử. Khởi động Appium như bạn vẫn thường làm; các ví dụ giả định Appium lắng nghe tại `127.0.0.1:4723`.

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npm install @wdio/devtools-service --save-dev
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    hostname: '127.0.0.1',
    port: 4723,
    capabilities: [{
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:app': '/path/to/app.apk',
        'wdio:enforceWebDriverClassic': true
    }],
    services: [
        ['devtools', { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }]
    ]
}
```

Cần có `'wdio:enforceWebDriverClassic': true` vì hỗ trợ BiDi của Appium không triển khai mọi lệnh mà DevTools sử dụng. Tất cả các tùy chọn có trên trang [WebdriverIO DevTools](/docs/devtools/wdio).

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npm install @wdio/selenium-devtools --save-dev
```

Cấu hình adapter trong một module mà các tệp kiểm thử của bạn import trước khi tạo driver:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
    mode: 'trace',
    traceGranularity: 'test',
    tracePolicy: 'retain-on-failure'
})
```

```js title="test/app.test.js"
import './devtools.js'
import { Builder, By } from 'selenium-webdriver'

describe('app', function () {
    let driver

    before(async function () {
        driver = await new Builder()
            .usingServer('http://127.0.0.1:4723')
            .withCapabilities({
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            })
            .build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('opens the login screen', async function () {
        await driver.findElement(By.xpath('//*[@content-desc="Login"]')).click()
    })
})
```

Mocha, Jest và Cucumber hoạt động mà không cần thiết lập thêm. Tất cả các tùy chọn có trên trang [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
    selenium: {
        start_process: false,
        use_appium: true,
        host: '127.0.0.1',
        port: 4723,
        default_path_prefix: ''
    },
    test_settings: {
        default: {
            desiredCapabilities: {
                browserName: null,
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            },
            globals: nightwatchDevtools({ mode: 'trace', bidi: false })
        }
    }
}
```

Đặt `browserName: null` cho ứng dụng native, nếu không Nightwatch sẽ tự điền Firefox. Cấu hình này ghi một trace cho mỗi phiên; trace theo từng kiểm thử và việc lưu giữ được mô tả trong [Gỡ lỗi kiểm thử Nightwatch](/docs/devtools/debug-nightwatch-tests). Tất cả các tùy chọn có trên trang [Nightwatch DevTools](/docs/devtools/nightwatch).

</TabItem>
<TabItem value="python" label="Python">

```sh
pip install selenium-devtools-py Appium-Python-Client
selenium-devtools install-backend
```

Với pytest, bạn không cần thêm gì vào các tệp kiểm thử. Một kiểm thử Appium thông thường:

```python title="tests/test_app.py"
import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy


@pytest.fixture
def driver():
    options = UiAutomator2Options()
    options.app = "/path/to/app.apk"
    driver = webdriver.Remote("http://127.0.0.1:4723", options=options)
    yield driver
    driver.quit()


def test_open_login(driver):
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Login").click()
```

Các tùy chọn trace được truyền qua dòng lệnh trong phần tiếp theo. Adapter cần Python 3.10+ và Node.js trên `PATH` cho trình ghi trace. Tất cả các tùy chọn có trên trang [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
</Tabs>

Với iOS, hãy dùng `'appium:automationName': 'XCUITest'` cùng tệp `.app` hoặc bundle id của ứng dụng. Thiết lập thiết bị, phiên bản driver và Appium 3 hoặc 4 được đề cập trong [Điều kiện tiên quyết](/docs/devtools/mobile#prerequisites).

## Phát lại từng bước một kiểm thử Appium thất bại {#replay-a-failed-appium-test-step-by-step}

Chạy kiểm thử bị thất bại:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx wdio run wdio.conf.ts --spec test/specs/app.e2e.ts
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx mocha --timeout 120000 test/app.test.js
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx nightwatch tests/app.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/test_app.py
```

</TabItem>
</Tabs>

Trace của mỗi kiểm thử thất bại được ghi vào thư mục `test-results/`: nằm cạnh tệp cấu hình WebdriverIO của bạn (hoặc bên trong `outputDir` nếu bạn đã đặt), và nằm cạnh các tệp kiểm thử đối với các adapter khác. Với các ví dụ trên, hãy mở nó trong trình phát trace từ thư mục gốc của dự án:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx show-trace test/test-results/
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx show-trace tests/test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace tests/test-results/
```

</TabItem>
</Tabs>

Trình phát hiển thị bản ghi trong khung của thiết bị mà nó đã chạy trên đó:

![A test of Android's Clock app in the trace player: the test's Appium commands on the left, the phone's screen in the middle, and the test code beside it](/img/devtools/mobile-tests.gif)

Sau đó:

1. Chọn kiểm thử bị thất bại. Các lệnh Appium của nó được liệt kê bên dưới theo thứ tự đã chạy, và lệnh bị thất bại được đánh dấu.
2. Duyệt qua từng lệnh, hoặc kéo dọc theo dòng thời gian bên dưới màn hình. Màn hình hiển thị ảnh chụp được chụp sau lệnh đang chọn. Các lệnh đọc, lệnh chờ và lệnh tìm phần tử không có ảnh chụp riêng: chúng hiển thị ảnh chụp của lệnh gần nhất có thể thay đổi màn hình. Vì vậy, một lệnh chờ bị hết thời gian sẽ hiển thị ứng dụng như lúc bắt đầu chờ, chứ không phải lúc nó bỏ cuộc.
3. Dùng các bảng ở cạnh phải để tìm nguyên nhân:

| Bạn muốn biết | Hãy xem |
| --- | --- |
| Lỗi và dòng đã gây ra lỗi | **Errors**, rồi **Source** để xem mã kiểm thử |
| Phần tử bạn tìm có trên màn hình hay không, và dưới id hoặc nhãn nào | **A11y**, cây phần tử của ứng dụng tại lệnh đang chọn |
| Lệnh được gọi với những gì và trả về gì | **Log** |
| Ứng dụng đã gửi những yêu cầu nào (trình duyệt di động, hoặc ứng dụng Android native có appium-interceptor) | **Network** |

Một selector thất bại với lỗi "element not found" trong khi ảnh chụp màn hình vẫn hiển thị phần tử thường có nghĩa là id, nhãn hoặc văn bản của phần tử khác với selector; tab **A11y** cho thấy những gì ứng dụng thực sự cung cấp. Các locator ở đó được viết theo dạng của Appium, chẳng hạn `android=new UiSelector()…` hoặc `-ios predicate string:…`.

Để mở một trace mà không cần cài đặt gì, hãy thả thư mục vào [trace.webdriver.io](https://trace.webdriver.io); tệp được đọc ngay trong tab trình duyệt của bạn và không được tải lên đâu cả.

## Phát lại một kiểm thử chỉ thất bại trong CI {#replay-a-test-that-fails-only-in-ci}

Cấu hình tương tự hoạt động trong CI, nơi không thể mở cửa sổ nào. Hãy tải các thư mục `test-results/` lên dưới dạng build artifact và mở như trên; với `retain-on-failure`, một lần chạy thành công sẽ không để lại gì để tải lên. Trên GitHub Actions:

```yaml title=".github/workflows/test.yml"
      - name: Upload DevTools traces
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v4
        with:
          name: devtools-traces
          path: |
            **/test-results/
            !**/node_modules/**
          if-no-files-found: ignore
```

Hãy thêm [secrets](/docs/devtools/dashboard#secret-redaction) cho mật khẩu, API token và các giá trị khác trước khi chia sẻ một trace.

## Gỡ lỗi một kiểm thử Appium không ổn định {#debug-a-flaky-appium-test}

Một kiểm thử không ổn định (flaky) thất bại ở lần chạy này và thành công ở lần chạy sau, thường là do một phần tử chưa xuất hiện trên màn hình, một hiệu ứng chuyển động vẫn đang chạy hoặc bàn phím che mất mục tiêu. Hãy giữ lần thử thất bại cạnh một lần thành công và so sánh các bước của chúng.

Với WebdriverIO hoặc Selenium chạy dưới Mocha, hãy thử lại các kiểm thử thất bại một lần và đổi chính sách để giữ lại mọi kiểm thử cần thử lại:

```ts
{ mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
```

Mỗi lần thử ghi vào một thư mục riêng, với hậu tố `-retry1` cho lần thử lại. Mở cả hai và tìm bước đầu tiên mà ảnh chụp màn hình hoặc cây phần tử khác nhau. Các adapter Python và Nightwatch không biết chúng đang ghi lần thử nào, vì vậy hãy giữ lại mọi trace trong những lần chạy bạn truy tìm lỗi không ổn định: dùng `--devtools-trace-policy on` với pytest. Cấu hình Nightwatch ở trên đã giữ lại mọi trace.

## Theo dõi một lần chạy trực tiếp {#watch-a-run-live}

Bỏ `mode: 'trace'` (hoặc các tùy chọn `--devtools-trace-*` với pytest, và truyền `--devtools` thay thế) để mở bảng điều khiển DevTools trong khi kiểm thử đang chạy. Nó hiển thị từng lệnh và ảnh chụp màn hình của lệnh ngay khi diễn ra. Cây phần tử cho từng bước chỉ được ghi ở chế độ trace.

## Chuyển một lỗi cho coding agent {#hand-a-failure-to-a-coding-agent}

Mỗi trace đều chứa `transcript.md`, một bản tóm tắt dạng Markdown về các lệnh của kiểm thử cùng selector, giá trị và lỗi của chúng. Hãy trỏ agent của bạn đến trace của kiểm thử thất bại và yêu cầu nó đọc `transcript.md` trước, hoặc nhấp **Copy** trên tab **Transcript** của trình phát. [AI Agents](/docs/ai-agents) trình bày phần còn lại của thiết lập đó.

## Các bước tiếp theo {#next-steps}

- [Kiểm thử di động](/docs/devtools/mobile): những gì mỗi adapter thu thập trên Android và iOS, mạng của ứng dụng native, và các ví dụ di động có thể chạy được.
- [Chế độ Trace](/docs/devtools/wdio/trace-mode): mọi tùy chọn trace, bao gồm độ chi tiết và việc lưu giữ.
- [Trình phát Trace](/docs/devtools/trace-player): các tab của trình phát, phím tắt và liên kết có thể chia sẻ.