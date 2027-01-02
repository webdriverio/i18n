---
id: debug-selenium-tests
title: Gỡ lỗi kiểm thử Selenium
description: "Gỡ lỗi các bài kiểm thử Selenium WebDriver bằng JavaScript hoặc Python với pytest bằng cách phát lại trang, ảnh chụp màn hình, các yêu cầu mạng và đầu ra console của từng lệnh, trên máy của bạn và trong CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Một bài kiểm thử Selenium thất bại chỉ cho bạn một stack trace, chẳng hạn như `NoSuchElementException` hoặc một lần chờ bị hết thời gian, nhưng không cho biết trang trông như thế nào, yêu cầu nào đã thất bại hay console của trình duyệt đã ghi gì vào thời điểm đó. [WebdriverIO DevTools](/docs/devtools) ghi lại tất cả những điều đó cho mọi lệnh WebDriver của một bài kiểm thử Selenium, trong JavaScript (Mocha, Jest, Cucumber hoặc script thuần) và Python (pytest hoặc script thuần). Dùng **live mode** để theo dõi một bài kiểm thử thất bại, kiểm tra từng bước và chạy lại nó trên máy của bạn, và dùng **trace mode** để lưu một tệp có thể phát lại cho mỗi lần thất bại trong CI. Bạn không cần viết lại các bài kiểm thử hay chuyển sang WebdriverIO.

## Gỡ lỗi một bài kiểm thử Selenium thất bại trong Python với pytest {#debug-a-failing-selenium-test-in-python-with-pytest}

Người dùng Python cài đặt `selenium-devtools-py` từ PyPI, không phải gói npm `@wdio/selenium-devtools`. Toàn bộ quy trình chỉ gồm ba lệnh, và các tệp kiểm thử của bạn giữ nguyên:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
pytest --devtools tests/test_login.py
```

`--devtools` mở dashboard trong khi các bài kiểm thử chạy. Trong CI, hãy thêm `--devtools-trace-granularity test --devtools-trace-policy retain-on-failure` thay vào đó để lưu một trace có thể phát lại cho mỗi bài kiểm thử thất bại. Chọn **Python** trong các tab bên dưới để xem chi tiết từng bước.

## Thiết lập DevTools {#set-up-devtools}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Cài đặt adapter:

```sh
npm install @wdio/selenium-devtools --save-dev
```

Import nó ở đầu tệp kiểm thử của bạn. Với Mocha, Jest và Cucumber, chỉ một dòng đó là toàn bộ phần thiết lập; adapter tự tìm runner và các bài kiểm thử của nó.

```js title="test/login.test.js"
import '@wdio/selenium-devtools'
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'

describe('login', function () {
    let driver

    before(async function () {
        driver = await new Builder().forBrowser('chrome').build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('logs in with valid credentials', async function () {
        await driver.get('https://the-internet.herokuapp.com/login')
        await driver.findElement(By.id('username')).sendKeys('tomsmith')
        await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
        await driver.findElement(By.css('button[type="submit"]')).click()
        const flash = await driver.wait(until.elementLocated(By.id('flash')), 10000)
        assert.match(await flash.getText(), /You logged into a secure area/)
    })
})
```

Adapter yêu cầu Node.js 22.23.4+, 24.22.1+ hoặc 26.15.1+ và `selenium-webdriver` 4.8 trở lên. Cách thiết lập cho Jest, Cucumber và script thuần có trên trang [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
<TabItem value="python" label="Python">

Cài đặt adapter, sau đó cài backend của dashboard một lần:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
```

Với pytest, bạn không cần thêm gì vào các tệp kiểm thử. Đây là một bài kiểm thử Selenium thông thường:

```python title="tests/test_login.py"
import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


@pytest.fixture
def driver():
    driver = webdriver.Chrome()
    yield driver
    driver.quit()


def test_login(driver):
    driver.get("https://the-internet.herokuapp.com/login")
    driver.find_element(By.ID, "username").send_keys("tomsmith")
    driver.find_element(By.ID, "password").send_keys("SuperSecretPassword!")
    driver.find_element(By.CSS_SELECTOR, 'button[type="submit"]').click()
    flash = WebDriverWait(driver, 10).until(EC.visibility_of_element_located((By.ID, "flash")))
    assert "You logged into a secure area" in flash.text
```

Adapter yêu cầu Python 3.10+, `selenium>=4.44`, và Node.js 22.23.4+, 24.22.1+ hoặc 26.15.1+ trên `PATH`, vì backend của dashboard là một ứng dụng Node. Cách thiết lập cho script thuần có trên trang [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
</Tabs>

## Gỡ lỗi một bài kiểm thử thất bại trên máy của bạn {#debug-a-failing-test-on-your-machine}

Chạy bài kiểm thử bị thất bại:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx mocha --timeout 60000 test/login.test.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools tests/test_login.py
```

</TabItem>
</Tabs>

Dashboard DevTools mở trong một cửa sổ trình duyệt mới và được cập nhật dần khi bài kiểm thử chạy. Khi lần chạy kết thúc:

1. Chọn bài kiểm thử thất bại trong thanh bên. Danh sách **Actions** hiển thị các lệnh WebDriver của nó theo thứ tự đã chạy, và lệnh bị thất bại được đánh dấu.
2. Chọn một lệnh. Khung trình duyệt hiển thị trang như trạng thái sau lệnh đó, nhờ vậy bạn có thể thấy phần tử bạn đang chờ có ở đó, bị ẩn hay bị che khuất.
3. Dùng các tab phía dưới để tìm nguyên nhân:

| Bạn muốn biết | Xem tại |
| --- | --- |
| Lỗi và dòng đã gây ra lỗi | **Errors**, sau đó **Source** để xem mã kiểm thử |
| Lệnh đã chọn được gọi với tham số gì và trả về gì | **Log** |
| Một lệnh gọi API có thất bại hay trả về kết quả bất ngờ không | **Network**, sau đó chọn một yêu cầu để xem headers, status và thời gian |
| Ứng dụng có ghi lỗi hoặc ném ra exception không | **Console** |

4. Sửa bài kiểm thử hoặc ứng dụng, sau đó nhấp ▶ trên hàng của bài kiểm thử để chỉ chạy lại bài kiểm thử đó. Lần chạy lại khởi động một tiến trình mới, nên nó chạy mã bạn đã chỉnh sửa, và báo cáo vào cùng cửa sổ.

Các assertion, từ `node:assert` trong JavaScript và `assert` thuần với pytest, là các hàng riêng chứa giá trị mong đợi và giá trị thực tế, nên một giá trị sai sẽ hiện ra trong danh sách bên cạnh các lệnh đã đọc nó.

## Gỡ lỗi một bài kiểm thử vượt qua trên máy cục bộ nhưng thất bại trong CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI không có màn hình để mở dashboard, vì vậy hãy ghi lại một trace thay thế, và chỉ giữ lại các bài kiểm thử đã thất bại.

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Cấu hình adapter một lần trong một module mà các tệp kiểm thử của bạn import, và chỉ chuyển sang trace mode trong CI:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure'
    })
}
```

Trong mỗi tệp kiểm thử, import module đó thay cho `@wdio/selenium-devtools`:

```js title="test/login.test.js"
import './devtools.js'
import { Builder, By, until } from 'selenium-webdriver'
// ... the rest of the test as above
```

Module chỉ chạy một lần dù có bao nhiêu tệp kiểm thử import nó, và chạy trước khi driver đầu tiên được tạo, đó là thời điểm adapter đọc các tùy chọn của nó.

</TabItem>
<TabItem value="python" label="Python">

Truyền các tùy chọn trace trên dòng lệnh CI. Chỉ cần chỉ định một granularity hoặc một policy là trace mode sẽ tự bật:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

</TabItem>
</Tabs>

Các trace được ghi vào thư mục `test-results/` bên cạnh các tệp kiểm thử. Một bài kiểm thử vượt qua không ghi gì, nên một lần chạy thành công không để lại gì để tải lên. Tải các thư mục lên dưới dạng build artifact. Trên GitHub Actions:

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

Để mở các trace, hãy tải artifact xuống, giải nén và chạy:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace test-results/
```

</TabItem>
</Tabs>

[Trace player](/docs/devtools/trace-player) liệt kê mọi bài kiểm thử cùng kết quả của nó, các bài thất bại được xếp trước. Nó có các tab giống như dashboard, cộng thêm tính năng DOM time-travel, tab **A11y** và element overlay, giúp sao chép một locator hoạt động được cho bất kỳ phần tử nào mà bài kiểm thử đã tương tác, cùng một filmstrip có thể tua của lần chạy. Để mở một trace mà không cần cài đặt gì, hãy thả thư mục vào [trace.webdriver.io](https://trace.webdriver.io); tệp được đọc ngay trong tab trình duyệt của bạn và không được tải lên đâu cả.

Theo mặc định, trace che các trường mật khẩu và các header `Authorization`, `Cookie` và `Set-Cookie`. Hãy thêm [secrets](/docs/devtools/dashboard#secret-redaction) cho các giá trị khác, chẳng hạn như API token, trước khi bạn chia sẻ một trace: tùy chọn `secrets` trong JavaScript, `--devtools-secret-env <NAME>` với pytest.

## Gỡ lỗi một bài kiểm thử không ổn định (flaky) {#debug-a-flaky-test}

Một bài kiểm thử flaky thất bại ở lần chạy này và vượt qua ở lần chạy tiếp theo. Hãy so sánh hai lần chạy thay vì đọc hai bản log cạnh nhau.

Trên máy của bạn, di chuột lên hàng của bài kiểm thử thất bại và nhấp vào biểu tượng bug-and-play bên cạnh ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) giữ lại lần chạy thất bại, chạy lại bài kiểm thử, và mở tab **Compare** với hai lần chạy được căn chỉnh theo từng lệnh, bao gồm cả console và network của chúng. Lệnh đầu tiên mà hai lần chạy khác nhau sẽ được làm nổi bật. Tính năng này hoạt động cho cả JavaScript và Python.

Trong CI, hãy thử lại các bài kiểm thử thất bại và giữ trace của mọi bài kiểm thử cần thử lại:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Thay đổi policy trong `test/devtools.js` từ phần trước:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure-and-retries'
    })
}
```

Sau đó chạy Mocha với retries:

```sh
npx mocha --retries 1 --timeout 60000 test/
```

Mỗi lần thử ghi vào thư mục riêng, với hậu tố `-retry1` cho lần thử lại, nhờ vậy bạn có thể mở lần thử thất bại bên cạnh lần đã vượt qua. Việc lưu giữ có nhận biết retry đã được xác minh với Mocha; các policy khác được liệt kê trong [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy).

</TabItem>
<TabItem value="python" label="Python">

Adapter Python không biết nó đang ghi lần thử thứ mấy của một bài kiểm thử, nên các policy có nhận biết retry hoạt động giống như `retain-on-failure`: một bài kiểm thử đã thất bại rồi vượt qua ở lần thử lại sẽ không được giữ lại. Để bắt một bài kiểm thử flaky trong CI, hãy giữ trace của mọi bài kiểm thử trong những lần chạy mà bạn truy tìm nó:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy on tests/
```

</TabItem>
</Tabs>

## Giao một lỗi cho coding agent {#hand-a-failure-to-a-coding-agent}

Mỗi trace đều chứa `transcript.md`, một bản tóm tắt Markdown về các lệnh của bài kiểm thử cùng với selector, giá trị và lỗi của chúng. Hãy chỉ cho agent của bạn trace của bài kiểm thử thất bại và yêu cầu nó đọc `transcript.md` trước, hoặc nhấp **Copy** trên tab **Transcript** của player để dán transcript và các lỗi vào một cuộc trò chuyện.

## Khắc phục sự cố {#troubleshooting}

**`Chrome binary not found. Open manually: <url>`** (JavaScript). Adapter không tìm thấy Chrome để mở cửa sổ dashboard. Lần chạy vẫn tiếp tục; hãy mở URL được in ra trong bất kỳ trình duyệt nào.

**Cửa sổ dashboard cố mở trong CI.** Hãy dùng trace mode trong CI như hướng dẫn ở trên. Để giữ live mode mà không mở cửa sổ, hãy đặt `openUi: false` trong `DevTools.configure()` (JavaScript) hoặc `DEVTOOLS_OPEN=0` (Python).

**Một lần chạy Python không ghi lại được gì.** Việc ghi lại cần được bật thủ công: truyền `--devtools` hoặc `--devtools-trace`, hoặc đặt `devtools = true` trong cấu hình pytest của bạn. Kiểm tra xem Node.js có trên `PATH` không, vì backend cũng cần thiết trong trace mode, và chạy `selenium-devtools backend-path` để xem backend đã được cài đặt chưa.

**Hai hàng xuất hiện cho một bài kiểm thử.** `DevTools.startTest()` và `DevTools.endTest()` chỉ dành cho script thuần. Với Mocha, Jest hoặc Cucumber, adapter đã biết mỗi bài kiểm thử bắt đầu và kết thúc ở đâu; hãy xóa các lệnh gọi đó.

## Các bước tiếp theo {#next-steps}

- [Selenium DevTools](/docs/devtools/selenium): mọi tùy chọn cho JavaScript và Python, cùng cách thiết lập cho Jest, Cucumber và script thuần.
- [Trace Mode](/docs/devtools/wdio/trace-mode): một trace chứa những gì và granularity cũng như retention hoạt động như thế nào.
- [Trace Player](/docs/devtools/trace-player): các tab, phím tắt và liên kết chia sẻ của player.
- [Mobile Testing](/docs/devtools/mobile): gỡ lỗi các bài kiểm thử Appium trên Android và iOS.
- [Allure Integration](/docs/devtools/allure): đính kèm trace vào báo cáo Allure.