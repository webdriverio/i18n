---
id: selenium
title: Selenium DevTools
description: "Thêm giao diện gỡ lỗi DevTools vào các bài kiểm thử Selenium WebDriver bằng JavaScript hoặc Python với bất kỳ test runner nào, và bật chế độ trace."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Adapter Selenium WebDriver cho [WebdriverIO DevTools](https://github.com/webdriverio/devtools), dùng để gỡ lỗi các bài kiểm thử Selenium viết bằng **JavaScript** hoặc **Python** với bất kỳ test runner nào. Adapter cung cấp một dashboard trực tiếp và các tệp trace có thể phát lại, trong đó mỗi bước có ảnh chụp màn hình, trang, các yêu cầu mạng và console.

JavaScript hoạt động với **Mocha**, **Jest**, **Cucumber** hoặc một script thuần. Plugin tự phát hiện runner và nối các ranh giới test cho phù hợp. Python hoạt động với **pytest** hoặc một script thuần. Dưới pytest, bạn hoàn toàn không cần thay đổi các tệp test.

Để tìm hiểu vì sao một test thất bại, dù trên máy của bạn hay chỉ trong CI, hãy làm theo [Gỡ lỗi test Selenium](/docs/devtools/debug-selenium-tests). Trang này là tài liệu tham khảo cho mọi cách thiết lập và tùy chọn.

Chọn ngôn ngữ của bạn trong các tab bên dưới. Lựa chọn đó sẽ được giữ nguyên trên toàn trang.

## Cài đặt {#installation}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```bash
npm install @wdio/selenium-devtools
```

Yêu cầu Node.js 22.23.4+, 24.22.1+ hoặc 26.15.1+ và `selenium-webdriver` 4.8 trở lên. Để mã hóa screencast `.webm`, cần có `ffmpeg` trên `PATH`.

</TabItem>
<TabItem value="python" label="Python">

```bash
pip install selenium-devtools-py
```

**Yêu cầu Python 3.10+ và `selenium>=4.44`.** Cả hai đều được khai báo trong metadata của gói, nên pip sẽ tự áp dụng chúng. Nhờ vậy bạn không phải phát hiện ra một tab Network trống lúc chạy. Việc ghi lại mạng đăng ký qua API sự kiện BiDi công khai mà selenium đã tạo lại trong bản 4.44. Kết nối riêng tư mà API này thay thế đã bị gỡ bỏ trong cùng bản phát hành đó, và chính 4.44 là yếu tố đặt ra phiên bản tối thiểu cho Python.

Sau đó cài đặt backend, chỉ một lần:

```bash
selenium-devtools install-backend
```

pip không thể làm việc này thay bạn: một wheel không có hook cài đặt, còn backend là một gói Node. Nếu bỏ qua bước này, các lần chạy vẫn hoạt động, nhưng sẽ chuyển sang tải `@wdio/devtools-backend` bằng `npx` ở lần dùng đầu tiên. Cách dự phòng này tốn một lượt truy vấn registry ở mỗi lần chạy, và sẽ thất bại giữa phiên nếu proxy từ chối gói. Lệnh `selenium-devtools backend-path` cho biết backend đã được cài hay chưa, `install-backend --force` cài lại một backend bị hỏng, và `uninstall-backend` gỡ bỏ nó. Bản cài đặt nằm trong `$XDG_CACHE_HOME` (mặc định là `~/.cache`).

Một `chromedriver` trên `PATH` không khớp với Chrome của bạn sẽ làm hỏng mọi lần chạy Selenium. Nếu không có `chromedriver` nào trên `PATH`, Selenium Manager sẽ tự tìm một bản phù hợp.

</TabItem>
</Tabs>

## Thiết lập {#setup}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Tối thiểu bạn chỉ cần một dòng import, `import '@wdio/selenium-devtools'`, trong tệp test. Với Mocha, Jest và Cucumber, không cần gì thêm. `DevTools.configure(...)` là tùy chọn và chỉ thay đổi các giá trị mặc định.

Mỗi khối dưới đây là một **ví dụ hoàn chỉnh, có thể sao chép và dùng ngay**, bao gồm cả lệnh gọi `DevTools.configure(...)`. Hãy chọn runner bạn dùng, thả đoạn mã vào dự án và chạy.

### Mocha {#mocha}

```js
// tests/example.test.js
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('smoke test', function () {
  let driver

  before(async function () {
    driver = await new Builder().forBrowser('chrome').build()
  })

  after(async function () {
    if (driver) {
      await driver.quit()
    }
  })

  it('loads the login page and reads the heading', async function () {
    await driver.get('https://the-internet.herokuapp.com/login')
    const heading = await driver.wait(until.elementLocated(By.css('h2')), 10000)
    assert.equal(await heading.getText(), 'Login Page')
  })
})
```

Chạy:

```bash
mocha --timeout 60000 tests/example.test.js
```

> Cách khác: bỏ dòng import trong từng tệp và dùng `mocha --require @wdio/selenium-devtools` để nạp plugin một lần cho toàn bộ lần chạy. Bạn vẫn cần gọi `DevTools.configure(...)` một lần ở đâu đó nếu muốn dùng các tùy chọn khác mặc định.

### Jest {#jest}

```js
// test/example.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('login flow', () => {
  let driver

  beforeEach(async () => {
    driver = await new Builder().forBrowser('chrome').build()
  }, 60000)

  afterEach(async () => {
    if (driver) {
      await driver.quit()
    }
  })

  test('logs in with valid credentials', async () => {
    await driver.get('https://the-internet.herokuapp.com/login')
    await driver.findElement(By.id('username')).sendKeys('tomsmith')
    await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
    await driver.findElement(By.css('button[type="submit"]')).click()

    await driver.wait(until.urlContains('/secure'), 10000)
    const flash = await driver.findElement(By.id('flash'))
    expect(await flash.getText()).toMatch(/You logged into a secure area/i)
  }, 60000)
})
```

`jest.config.json`:

```json
{
  "testEnvironment": "node",
  "testMatch": ["<rootDir>/test/example.js"],
  "testTimeout": 60000,
  "transform": {}
}
```

Chạy (ESM cần cờ thử nghiệm):

```bash
NODE_OPTIONS=--experimental-vm-modules jest --config jest.config.json
```

### Cucumber {#cucumber}

Cucumber chia cấu trúc thành nhiều phần, nên bạn cần ba tệp nhỏ: một tệp để nạp plugin, một tệp cho World/hooks và một tệp cho các step definition.

`features/support/setup.js` nạp plugin và cấu hình một lần:

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})
```

`features/support/world.js` quản lý vòng đời driver:

```js
import {
  setWorldConstructor,
  World,
  Before,
  After,
  setDefaultTimeout
} from '@cucumber/cucumber'
import { Builder } from 'selenium-webdriver'

setDefaultTimeout(60000)

class CustomWorld extends World {
  constructor (options) {
    super(options)
    this.driver = null
  }
}

setWorldConstructor(CustomWorld)

Before(async function () {
  this.driver = await new Builder().forBrowser('chrome').build()
})

After(async function () {
  if (this.driver) {
    await this.driver.quit()
    this.driver = null
  }
})
```

Trong `cucumber.json`, hãy nối tệp setup vào **đầu tiên** để plugin vá Selenium trước khi bất kỳ step nào chạy:

```json
{
  "default": {
    "import": [
      "features/support/setup.js",
      "features/support/world.js",
      "features/support/steps.js"
    ],
    "paths": ["features/*.feature"],
    "format": ["progress"]
  }
}
```

Chạy:

```bash
cucumber-js --config cucumber.json
```

### Script Node thuần (không có test runner) {#plain-node-script-no-test-runner}

Nếu bạn chạy trực tiếp `node tests/google.test.js`, sẽ không có runner nào để plugin tự gắn hook. Theo mặc định, dashboard hiển thị một test duy nhất tên "Selenium Session", đại diện cho toàn bộ script. Khi script kết thúc, test này được đóng với trạng thái passed (hoặc giữ nguyên trạng thái đã có) và suite của nó được hoàn tất, nên dashboard hiển thị lần chạy là đã xong. Một script thoát driver rồi tạo driver khác vẫn chỉ là một test đó.

Để có một ranh giới test được đặt tên, hãy gọi `DevTools.startTest` / `endTest` bao quanh phần việc của bạn. Một test được mở bằng `startTest` sẽ được đóng bởi lệnh `endTest` của chính bạn, chứ không phải khi script kết thúc:

```js
// tests/google.test.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until, Key } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 },
  headless: false
})

async function run () {
  DevTools.startTest('search Google for Selenium')   // tùy chọn - đặt tên cho dòng test

  const driver = await new Builder().forBrowser('chrome').build()
  try {
    await driver.get('https://www.google.com')
    const searchBox = await driver.findElement(By.name('q'))
    await searchBox.sendKeys('Selenium WebDriver JavaScript', Key.ENTER)
    await driver.wait(until.titleContains('Selenium'), 10000)
    DevTools.endTest('passed')
  } catch (err) {
    DevTools.endTest('failed')
    throw err
  } finally {
    await driver.quit()
  }
}

run()
```

```bash
node tests/google.test.js
```

> Chỉ dùng `startTest` / `endTest` cho script Node thuần. Với Mocha / Jest / Cucumber, plugin đã biết khi nào mỗi test bắt đầu và kết thúc. Gọi thủ công các hàm này sẽ tạo ra các dòng trùng lặp.

</TabItem>
<TabItem value="python" label="Python">

### pytest {#pytest}

Bạn không cần thêm gì vào các tệp test. Plugin được tự động phát hiện, và một cờ sẽ bật nó cho lần chạy:

```bash
pytest --devtools tests/              # dashboard trực tiếp
pytest --devtools-trace tests/        # ghi một archive trace thay thế (ngầm bao gồm --devtools)
```

Hoặc commit lựa chọn này vào dự án để không ai phải nhớ cờ:

```toml title="pyproject.toml"
[tool.pytest.ini_options]
devtools = true
# devtools_trace = true                          # archive trace thay cho dashboard
# devtools_trace_granularity = "test"            # ... một archive cho mỗi test
# devtools_trace_policy = "retain-on-failure"    # ... chỉ giữ những gì thất bại
```

Một tệp `pytest.ini` có phần `[pytest]` cũng nhận các khóa tương tự. Hai thiết lập trace được trình bày trong [Bao nhiêu archive, và giữ lại những archive nào](#how-many-archives-and-which-ones-to-keep).

Việc ghi lại luôn phải được bật chủ động. Chỉ cài đặt gói không bao giờ được làm thay đổi hành vi của một suite có sẵn. Điều duy nhất khác nhau là *cách* bạn bật nó:

| Cách bạn bật | Phạm vi |
|---|---|
| `--devtools` / `--devtools-trace` | lần chạy này |
| `devtools` / `devtools_trace` trong `[tool.pytest.ini_options]` | dự án này |
| `DEVTOOLS_ENABLE=1` (hoặc `DEVTOOLS_PORT=<n>`, cũng gắn vào một dashboard đang chạy sẵn) | shell này, dành cho CI |

Nguồn cao nhất thắng: CLI, rồi đến ini, rồi đến biến môi trường. `pytest -o devtools=false` tắt một mặc định của dự án cho một lần chạy, nên không có cờ `--no-devtools`. `DEVTOOLS_TRACE=1` chọn chế độ trace nhưng **không** tự bật việc ghi lại. Vì vậy, export biến này cho các script riêng của bạn sẽ không bao giờ ghi lại một lần chạy pytest mà bạn không yêu cầu.

Ở chế độ live, dashboard mở trong một cửa sổ trình duyệt riêng và **vẫn mở sau khi chạy xong** để bạn kiểm tra những gì đã xảy ra. Hãy đóng nó (hoặc nhấn `Ctrl-C`) để kết thúc. Có hai loại lần chạy không được ghi lại ngay cả khi bạn đã bật:

- `--collect-only`, vì không có gì được thực thi.
- Một lần chạy không thu thập được test nào. Nếu không có ngoại lệ này, một đường dẫn gõ sai sẽ khiến terminal của bạn treo trên một dashboard trống.

### Script Python thuần (không có test runner) {#plain-python-script-no-test-runner}

Chỉ cần thêm hai dòng quanh mã Selenium hiện có của bạn:

```python title="login.py"
import selenium_devtools as devtools
from selenium import webdriver

devtools.enable()                     # mở dashboard, ghi lại mọi lệnh
# devtools.enable(trace=True)         # hoặc: ghi trace.zip và không mở cửa sổ nào

driver = webdriver.Chrome()
driver.get('https://the-internet.herokuapp.com/login')
driver.find_element('id', 'username').send_keys('tomsmith')
driver.quit()

devtools.wait_for_dashboard_close()   # giữ UI mở để kiểm tra (không làm gì khi không có cửa sổ nào mở)
devtools.disable()
```

Nếu backend không thể khởi chạy hoặc không kết nối được, `enable()` ghi một cảnh báo và trả về `None`. Việc ghi lại bị bỏ qua nhưng các test của bạn vẫn chạy. Thiếu dashboard không bao giờ làm một suite thất bại.

### Chạy song song (`pytest -n`) {#parallel-runs-pytest--n}

**pytest-xdist hoạt động mà không cần cấu hình thêm.** Mọi tiến trình báo cáo vào cùng một lần chạy phải thống nhất một run id. Nếu không, backend coi mỗi kết nối là một lần chạy mới và xóa những gì lần trước đã ghi lại. Với xdist, các tiến trình đã thống nhất sẵn: plugin cũng được nạp trong **controller**, và việc bật ghi lại ở đó xác định id trước khi xdist sinh ra bất kỳ worker nào. Worker là tiến trình con nên chúng thừa hưởng id này.

Những trường hợp thực sự được coi là các lần chạy riêng biệt là hai lệnh gọi `pytest` độc lập, hoặc một worker được khởi động mà không có biến môi trường. Hãy tự export `DEVTOOLS_RUN_ID` để gộp các tiến trình như vậy vào một lần chạy.

### Các điều khiển chạy (Run, Rerun, Run-all) {#run-controls-run-rerun-run-all}

Cả ba đều hoạt động dưới pytest và với script thuần. Một lần chạy lại không phải là một thông điệp gửi tới tiến trình đang chạy. Backend sinh ra một tiến trình mới từ một lệnh mà adapter công bố lúc khởi động. Một điều khiển mà backend không thể phục vụ sẽ bị vô hiệu hóa kèm lý do.

- Dưới pytest, mỗi điều khiển chọn dòng của nó theo **nodeid** (`file.py`, `file.py::Class`, `file.py::Class::test`), dùng trình thông dịch đã chạy các test của bạn. Với script thuần, cả ba đều khởi chạy lại script.
- Các tùy chọn thu hẹp lần chạy bị loại bỏ khỏi một lần chạy lại có mục tiêu: `-k`, `-m`, `--deselect`, `--lf`/`--ff`/`--sw`, và `-n`/`--dist`. Nếu giữ lại, một bộ lọc chỉ có thể thu hẹp test được chỉ định thành rỗng, và pytest sẽ báo cáo đó là một lần thoát sạch.
- Lần chạy lại được sinh ra trong **rootdir** của pytest, và các đường dẫn vị trí trong lệnh Run-all được chuyển thành đường dẫn tuyệt đối. Một tùy chọn mang đường dẫn *tương đối* (`-c`, `--junitxml`) được phân giải dựa trên rootdir khi chạy lại.
- Một lần chạy lại báo cáo vào **dashboard mà bạn đã nhấn nút** và không mở cửa sổ thứ hai. Run-all giữ nguyên lệnh gọi ban đầu của bạn ngay cả sau một lần chạy lại có mục tiêu.

Có hai giới hạn:

- Một dashboard đã chạy sẵn khi bạn kết nối sẽ giữ thư mục mà nó được khởi động trong đó.
- Dưới `pytest -n`, trạng thái của dashboard thuộc về worker nào kết nối sau cùng.

### Preserve & Rerun {#preserve--rerun}

Một dòng thất bại có thêm một nút thứ hai bên cạnh Rerun. Nút này chụp lại lần thử hiện tại, chạy lại test, và tab **Compare** so sánh hai lần: các lệnh, console và mạng được đặt cạnh nhau.

Ảnh chụp được lấy trước khi lần chạy lại bắt đầu. Yêu cầu preserve sau khi một lần chạy mới đã kết nối sẽ bị từ chối (HTTP 409). Một lần Rerun thông thường xóa mọi baseline, nên tab Compare biến mất sau một lần chạy lại thông thường.

</TabItem>
</Tabs>

## Tùy chọn cấu hình {#configuration-options}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| Tùy chọn | Kiểu | Mặc định | Mô tả |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | Cổng cho máy chủ backend DevTools. Tự động tăng nếu cổng đã bị dùng. |
| `hostname` | `string` | `'localhost'` | Hostname mà máy chủ backend gắn vào. |
| `openUi` | `boolean` | `true` | Tự động mở UI DevTools trong một cửa sổ Chrome mới. Đặt `false` cho CI. |
| `captureScreenshots` | `boolean` | `true` | Chụp màn hình sau mỗi lệnh WebDriver thành công. |
| `headless` | `boolean` | `false` | Chạy trình duyệt **test** ở chế độ headless (chèn `--headless=old`). Cửa sổ UI DevTools không bị ảnh hưởng. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Quay video `.webm` cho từng phiên. Các tùy chọn giống trang [WebdriverIO Screencast](/docs/devtools/wdio/screencast). |
| `rerunCommand` | `string` | tự động | Mẫu lệnh để chạy lại từng test. `{{testName}}` sẽ được thay thế. Nếu bỏ trống, giá trị được tự suy ra từ argv của runner. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` mở UI DevTools. `trace` bỏ qua UI và ghi một artifact di động thay thế. [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) chỉ ghi manifest artifact, không có trace. Xem [Trace Mode](/docs/devtools/wdio/trace-mode). Ghi đè `openUi`. |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Bố cục của artifact trace. Chỉ áp dụng khi `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Một trace cho mỗi phiên / tệp spec / test. `'test'` ghi mỗi trace vào `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Chỉ áp dụng khi `mode: 'trace'`. Xem [Trace Mode](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Những trace nào được giữ lại. Dùng kèm `traceGranularity: 'test'`. Chỉ áp dụng khi `mode: 'trace'`. |
| `filmstrip` | `boolean` | `true` | Ghi một screencast dày đặc và liên tục vào trace để tua từng khung hình trong trình phát. Chỉ áp dụng khi `mode: 'trace'`. Bộ ghi dạng polling bỏ qua một nhịp khi một lệnh hoặc một lần chụp theo hành động đang giữ driver. Khi khung hình mới nhất đã cũ ba khoảng, nó vẫn poll, nên khoảng trống dài nhất vào khoảng ba khoảng cộng một ảnh chụp màn hình; việc này không bao giờ xảy ra trong lúc click, gõ phím hay chụp. Ảnh chụp của mỗi lần chụp theo hành động được giữ làm một khung hình, nên các lần poll không xếp hàng trước test. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Lưu các stylesheet và font mà các trang đã dùng, để trình phát phát lại chúng từ archive thay vì từ trang web. `'none'` không lưu gì. Hình ảnh luôn được phát lại từ trang web. Chỉ áp dụng khi `mode: 'trace'`. Xem [Trace Mode](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Dùng với chế độ trace + `traceGranularity: 'test'`. Ảnh chụp màn hình cho từng test, được đính kèm trực tiếp vào Allure (`image/png`) qua `allure-js-commons` khi một adapter runner Allure đang hoạt động. |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Dùng với chế độ trace + `traceGranularity: 'test'`. Video screencast cho từng test, được giữ lại theo chính sách đã cho, và đính kèm trực tiếp vào Allure (`video/webm`) qua `allure-js-commons` khi một adapter runner Allure đang hoạt động. |
| `emitArtifactsManifest` | `boolean` | tự động | Ghi manifest `devtools-artifacts-<sessionId>.json` bên cạnh trace. Đây là chỉ mục chung mà các reporter/CI dùng để phát hiện các artifact đã tạo. Tắt theo mặc định; **tự động bật** khi một runtime `allure-js-commons` đang hoạt động. Chỉ dùng trong chế độ trace. |
| `captureAssertions` | `boolean` | `true` | Ghi lại các assertion của `node:assert`, `expect` của jest và chai (cả đạt lẫn thất bại) thành các dòng hành động trong trace. Xem [Assertion](#assertions). Đặt `false` để tắt. |
| `recordOrder` | `boolean` | `false` | Ghi lại thứ tự mà mỗi trang nhận các phản hồi `fetch`/XHR, timer, animation frame và sự kiện nhập liệu, cùng vị trí của từng lệnh trong thứ tự đó (thêm một lệnh gọi trang cho mỗi lệnh). Dữ liệu này được giữ cùng test được preserve và trong các tệp trace. Khi đó, Replay network sẽ phát lại theo đúng thứ tự này. Xem [Ghi lại thứ tự các sự kiện trang](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | Thay giá trị của các trường mật khẩu bằng `••••` trong trang được phát lại. Đồng thời ẩn những gì đã gõ vào các trường đó, cùng giá trị của các header `Authorization`, `Proxy-Authorization`, `Cookie` và `Set-Cookie`, khỏi các dòng lệnh, mạng, console và trace, ở cả chế độ live lẫn trace. `false` tắt cả hai ([xem Che mật khẩu](/docs/devtools/dashboard#password-masking) và [Ẩn bí mật](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Che thêm văn bản và giá trị của mọi phần tử khớp với các CSS selector này, cùng mọi thứ bên trong chúng, trong trang được phát lại. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Các giá trị được thay bằng `••••` trong mọi thứ mà dashboard và trace nhận được: dòng lệnh, console, mạng, DOM, source. Việc này bổ sung cho các mật khẩu đã gõ mà `maskInputs` ẩn đi. `{ env: 'NAME' }` đọc giá trị từ biến môi trường đó lúc khởi động. Giá trị dưới 4 ký tự bị bỏ qua kèm cảnh báo ([xem Ẩn bí mật](/docs/devtools/dashboard#secret-redaction)) |

```js
DevTools.configure({
  port: 3000,
  hostname: 'localhost',
  headless: false,
  openUi: true
})
```

> `port` và `hostname` chỉ có hiệu lực trước khi backend khởi động, tức là khi driver đầu tiên được tạo. Vì vậy, hãy gọi `DevTools.configure(...)` trước thời điểm đó. Một lệnh gọi muộn hơn sẽ bỏ qua hai tùy chọn này kèm cảnh báo. Một lần chạy lại luôn giữ backend của tiến trình cha, bất kể các giá trị này là gì.

> **Với CI**, hãy đặt cả `headless: true` (ẩn trình duyệt test) và `openUi: false` (không cố mở cửa sổ dashboard, vì môi trường CI không có màn hình). Backend vẫn chạy trên cổng đã cấu hình nên bạn vẫn có thể mở UI sau nếu cần.

### Assertion {#assertions}

Các assertion đạt và thất bại đều xuất hiện thành các dòng trong danh sách Actions và trong trace. Các lỗi được đưa tới tab Errors:

- **`node:assert`:** `assert.equal(actual, expected)` là một dòng `assert.equal` mang **expected** và **actual**.
- **`expect` toàn cục của jest:** mỗi lệnh gọi matcher là một dòng được đặt tên theo lệnh gọi, chẳng hạn `expect.toBe`, `expect.not.toBe` hoặc `expect.resolves.toEqual`. Một dòng thất bại mang thông báo của jest và các giá trị mà matcher đã so sánh. Một `expect` mà spec tự import (`import { expect } from '@jest/globals'`) là bản riêng của spec và không được ghi lại.
- **chai:** `expect(x).to.equal(y)` và `x.should.equal(y)` là các dòng `expect.equal` (`expect.not.equal` khi phủ định), còn `assert.equal(a, b)` là một dòng `assert.equal`. Bản chai mà các spec của bạn phân giải tới sẽ được ghi lại. Một plugin chai được đăng ký sau khi adapter nạp thì không.

Một assertion trên giá trị đọc từ trang sẽ nêu tên phần tử mà giá trị được đọc từ đó, nên khi chọn dòng này, phần tử đó sẽ được đóng khung. Ví dụ, `expect(await heading.getText()).toBe('Secure Area')` mang locator đã dùng để tìm `heading`. Các lỗi và đầu ra riêng của jest và chai không thay đổi.

</TabItem>
<TabItem value="python" label="Python">

Không có đối tượng tùy chọn nào, và không có gì dành riêng cho devtools phải xuất hiện trong mã test của bạn. Cách cấu hình tùy theo bối cảnh:

- Dưới pytest, bạn cấu hình adapter theo cách bạn cấu hình pytest.
- Một script truyền các đối số từ khóa cho `enable()`.
- Mọi thứ không có cờ là một biến môi trường.

| Cờ pytest | `[tool.pytest.ini_options]` | Tác dụng |
|---|---|---|
| `--devtools` | `devtools = true` | Ghi lại lần chạy này và mở dashboard. |
| `--devtools-trace` | `devtools_trace = true` | Ghi lại lần chạy này và ghi một archive trace thay vì mở dashboard. Ngầm bao gồm `--devtools`. |
| `--devtools-trace-resources <styles\|none>` | `devtools_trace_resources = none` | Chế độ trace: lưu các stylesheet và font mà các trang đã dùng (`styles`, mặc định) hoặc không lưu gì (`none`). Xem [Stylesheet và font](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `--devtools-trace-granularity <session\|test>` | `devtools_trace_granularity = test` | Một archive cho toàn bộ lần chạy (`session`, mặc định) hoặc một archive cho mỗi test. Ngầm bao gồm `--devtools-trace`, trừ khi một giá trị `devtools_trace` tường minh có thứ hạng cao hơn (xem [bảng thứ tự ưu tiên](#how-many-archives-and-which-ones-to-keep)). |
| `--devtools-trace-policy <policy>` | `devtools_trace_policy = "retain-on-failure"` | Những archive nào đáng giữ lại. Ngầm bao gồm `--devtools-trace` theo cùng cách. Xem [Bao nhiêu archive, và giữ lại những archive nào](#how-many-archives-and-which-ones-to-keep). |
| `--devtools-no-mask-inputs` | `devtools_mask_inputs = false` | Ghi các trường mật khẩu đúng như đã gõ trong trang được phát lại, và ngừng ẩn mật khẩu đã gõ cùng các header thông tin xác thực khỏi những gì adapter gửi đi. Xem [Che mật khẩu](/docs/devtools/dashboard#password-masking). |
| `--devtools-mask-selector <css>` (có thể lặp lại) | `devtools_mask_selectors` (mỗi dòng một giá trị) | Che thêm văn bản và giá trị của mọi phần tử khớp với selector trong trang được phát lại. |
| `--devtools-record-order` | `devtools_record_order = true` | Ghi lại thứ tự các phản hồi, timer, frame và sự kiện nhập liệu của mỗi trang, và đặt từng lệnh vào thứ tự đó, để Replay network phát lại theo đúng thứ tự này. Cũng có thể dùng `record_order=True` trong `enable()` và `DEVTOOLS_RECORD_ORDER=1`. Xem [Ghi lại thứ tự các sự kiện trang](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `--devtools-secret <value>` (có thể lặp lại) | | Ẩn giá trị này khỏi mọi thứ adapter gửi đi, từ đầu lần chạy. Giá trị bị loại khỏi các lệnh Run-all và lệnh chạy lại mà dashboard giữ, nên một lần chạy lại từ dashboard sẽ không ẩn nó. Nên ưu tiên `--devtools-secret-env`. Xem [Ẩn bí mật](/docs/devtools/dashboard#secret-redaction). |
| `--devtools-secret-env <NAME>` (có thể lặp lại) | `devtools_secret_envs` (tên biến, mỗi dòng một tên) | Ẩn giá trị của biến môi trường này, được đọc lúc khởi động. Một lần chạy lại sẽ thừa hưởng nó. `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` cũng có tác dụng tương tự. |

Nguồn cao nhất thắng: CLI, rồi đến ini, rồi đến các biến môi trường bên dưới. `pytest -o devtools=false` tắt một mặc định của dự án cho một lần chạy, và `pytest -o devtools_trace_policy=on` làm điều tương tự cho bất kỳ thiết lập nào khác.

| Biến | Tác dụng |
|---|---|
| `DEVTOOLS_ENABLE=1` | Bật ghi lại, khi chưa có cờ hay tùy chọn ini nào bật. |
| `DEVTOOLS_PORT=<n>` | Gắn vào một dashboard đang lắng nghe trên cổng này. Đồng thời bật ghi lại. |
| `DEVTOOLS_HOST=<host>` | Host dùng để truy cập dashboard (mặc định `localhost`). |
| `DEVTOOLS_TRACE=1` | Ghi một archive trace thay vì mở dashboard. Chọn chế độ cho script thuần. Dưới pytest, biến này không tự bật ghi lại cho lần chạy. |
| `DEVTOOLS_TRACE_GRANULARITY=<session\|test>` | Chế độ trace: một archive cho toàn bộ lần chạy, hoặc một archive cho mỗi test. Đây là biến ngầm từ môi trường, nên không bao giờ tự chọn chế độ trace; hãy dùng kèm `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_TRACE_RESOURCES=none` | Chế độ trace: không lưu stylesheet hay font nào trong archive. |
| `DEVTOOLS_TRACE_POLICY=<policy>` | Chế độ trace: những archive nào đáng giữ lại. Đây là biến ngầm từ môi trường, nên không bao giờ tự chọn chế độ trace; hãy dùng kèm `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_FILMSTRIP=0` | Chế độ trace: không đưa filmstrip dày đặc vào archive. |
| `DEVTOOLS_A11Y=0` | Chế độ trace: bỏ qua cây A11y và hình chữ nhật phần tử cho từng hành động. |
| `DEVTOOLS_MASK_INPUTS=0` | Ghi các trường mật khẩu đúng như đã gõ trong trang được phát lại, và ngừng ẩn mật khẩu đã gõ cùng các header thông tin xác thực khỏi những gì adapter gửi đi. |
| `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` | Ẩn giá trị của các biến môi trường này, được đọc lúc khởi động, khỏi mọi thứ adapter gửi đi. |
| `DEVTOOLS_MASK_SELECTORS=.a,.b` | Các CSS selector phân tách bằng dấu phẩy. Những phần tử khớp cũng bị che trong trang được phát lại. |
| `DEVTOOLS_OPEN=0` | Không mở cửa sổ dashboard (dùng cho CI). |
| `DEVTOOLS_BIDI=0` | Tắt BiDi, kéo theo tắt việc ghi lại console và mạng. |
| `DEVTOOLS_RUN_ID=<id>` | Gộp nhiều tiến trình vào một lần chạy. |
| `DEVTOOLS_BACKEND_CMD=<cmd>` | Khởi động backend bằng một lệnh tường minh thay vì lệnh được tự phân giải. |

Các biến sau được đặt tự động chứ không phải do bạn đặt. Chúng được liệt kê để bạn nhận ra khi gặp một giá trị lạ: `DEVTOOLS_RUNNER_CWD`, `DEVTOOLS_APP_REUSE` / `DEVTOOLS_APP_HOST` / `DEVTOOLS_APP_PORT`, và `DEVTOOLS_RERUN_LAUNCH_COMMAND`.

Backend là một ứng dụng Node, nên **Node.js 22.23.4+, 24.22.1+ hoặc 26.15.1+ phải có sẵn trong mọi chế độ**, kể cả chế độ trace, nơi không có cửa sổ dashboard nào được mở. Đây là các bản phát hành đầu tiên có bản sửa kho CA cho sự cố lộ CA trung gian eMudhra; riêng dòng 26 còn là bản đầu tiên có bản sửa `JSON.parse` cho CVE-2026-143945. Các dòng lẻ 23 và 25 bị từ chối.

Backend không chỉ phục vụ UI. Page collector được backend cung cấp, toàn bộ luồng sự kiện đi qua WebSocket của nó, và ở chế độ trace, backend cũng là thứ tạo ra archive. `enable()` kiểm tra Node ngay từ đầu và nêu rõ những gì còn thiếu, thay vì thất bại sau đó dưới dạng timeout khi sinh tiến trình.

Adapter tự tìm hoặc khởi chạy backend cho bạn, theo thứ tự sau:

1. Một backend đã sinh ra lần chạy này dưới dạng lần chạy lại.
2. `DEVTOOLS_PORT` (gắn vào).
3. `DEVTOOLS_BACKEND_CMD`.
4. Backend được cài bằng `selenium-devtools install-backend`.
5. `npx @wdio/devtools-backend@<pinned version>`.

Phiên bản ghim được cố định theo từng bản phát hành adapter, để backend luôn tuân theo giao thức truyền của adapter. Backend cũng phục vụ các script trang mà adapter chạy sau mỗi lệnh: probe kiểm tra sẵn sàng của collector, phần chèn và xả dữ liệu của nó, và phần đọc navigation timing. Vì vậy, các script này giống hệt các script mà adapter JavaScript chạy.

Một backend do bạn tự khởi động, hoặc được gắn vào qua `DEVTOOLS_PORT` hay `DEVTOOLS_BACKEND_CMD`, phải mới ít nhất bằng phiên bản ghim của adapter. Với một backend cũ hơn, lần chạy ghi một cảnh báo và tiếp tục với DOM replay và navigation timing bị tắt. Xem [chạy backend riêng](/docs/devtools/dashboard#running-the-backend-on-its-own) nếu bạn muốn tự quản lý nó. Bạn cũng có thể trỏ `DEVTOOLS_PORT` vào một backend bạn đang chạy sẵn; khi đó không cần Node cục bộ.

### Assertion {#assertions-1}

Các câu lệnh `assert` đạt và thất bại xuất hiện thành các dòng mang **expected** và **actual**, và các lỗi được đưa tới tab Errors. `assert` của Python là một câu lệnh chứ không phải lệnh gọi hàm. Vì vậy, khác với việc vá `node:assert` của adapter Node, không có gì để bọc lại; kết quả đến từ runner.

Một dòng assertion cũng nêu tên phần tử mà giá trị của nó được đọc từ đó, nên khi chọn dòng này, phần tử đó sẽ được đóng khung. Ví dụ, `assert heading.text == "Secure Area"` mang locator đã dùng để tìm `heading`. Điều tương tự áp dụng cho giá trị từ `get_attribute`, `is_displayed` hay bất kỳ lần đọc phần tử nào khác. Chỉ những lần đọc được thực hiện trước đó trong cùng một test mới được tính. Một giá trị đọc từ chính trang, như `driver.title` hay `driver.current_url`, không nêu tên phần tử nào, ngay cả khi văn bản của một phần tử nào đó trùng khớp.

**Dưới pytest**, các giá trị đến từ assertion rewriter, nên mọi dòng đều mang toán hạng thực. Để ghi lại các assertion *đạt*, cần có `enable_assertion_pass_hook` của pytest, và plugin tự bật hook này.

Có một lưu ý: pytest quyết định việc phát hook đó cho từng module, *trong lúc viết lại module đó*. Vì vậy, một module có bytecode đã viết lại được cache trước khi cài plugin sẽ chỉ tiếp tục báo cáo các lỗi. Adapter thông báo điều này một lần lúc thu thập test và nêu tên cache cần xóa. Cache này **không** phải lúc nào cũng là `__pycache__` bên cạnh các test của bạn, vì `sys.pycache_prefix` (được đặt sẵn mặc định trên Python hệ thống của macOS) gửi mọi module đã viết lại vào một cây thư mục trung tâm.

**Trong script thuần**, không có rewriter, nên kết quả đến từ các sự kiện dòng của trình thông dịch, và các giá trị được đọc từ frame sắp chạy câu lệnh assert. Chỉ những lần đọc không thể thực thi mã của bạn mới được phân giải: một literal hoặc biến cục bộ được phân giải, còn một thuộc tính hoặc lệnh gọi thì không, vì đánh giá `driver.current_url` lần thứ hai sẽ phát thêm một lệnh WebDriver. Một assertion mà giá trị quan sát được không đọc được theo cách này sẽ không nêu tên phần tử nào. Lý do là đoán chỉ từ giá trị mong đợi có thể đóng khung một phần tử từng có văn bản giống hệt.

</TabItem>
</Tabs>

## Chế độ trace {#trace-mode}

Đây là đường ghi lại headless, có ở **cả hai ngôn ngữ**. Không có cửa sổ UI DevTools nào mở ra, và lần chạy ghi một archive trace di động vào thư mục `test-results/`, có cùng cấu trúc với artifact trace của WebdriverIO. Hai ngôn ngữ chỉ khác nhau ở mức độ bạn có thể tinh chỉnh artifact, và ở việc ai tạo ra nó.

Đặt `DEVTOOLS_CAPTURE_TIMING=1` cho một lần chạy ở chế độ trace, ở ngôn ngữ nào cũng được, sẽ đo thời gian mọi lần chụp theo hành động. Khi trace được ghi, lần chạy in một bảng theo từng probe ra stderr và nối các bản ghi thô vào `capture-timing-<pid>.ndjson` bên cạnh trace. Tùy chọn này chỉ đo lường; xem [Đo chi phí ghi lại](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Khi phiên kết thúc, adapter tự ghi `trace-<sessionId>.zip` (hoặc một thư mục) vào `test-results/` bên cạnh thư mục test / config đã được phân giải.

```js
DevTools.configure({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // tùy chọn; mặc định 'zip'
})
```

Ở chế độ trace, việc gắn cổng backend, cửa sổ UI và tùy chọn `screencast` đều bị bỏ qua. Để xem tài liệu tham khảo đầy đủ về tính năng (nội dung artifact, trình xem, kiểm thử di động, khi nào chọn `zip` hay `ndjson-directory`), hãy xem [trang Trace Mode](/docs/devtools/wdio/trace-mode).

### Artifact theo từng test và việc giữ lại {#per-test-artifacts-and-retention}

Với `traceGranularity: 'test'`, mỗi test có thư mục artifact riêng, và `tracePolicy` quyết định thư mục nào được giữ lại (ví dụ `retain-on-failure`). Ở chế độ đó, bạn cũng có thể:

- ghi `screenshot` (PNG) và `video` (`.webm`) cho từng test;
- bật một `filmstrip` dày đặc được ghi vào trace để tua từng khung hình.

Khi một adapter runner `allure-js-commons` đang hoạt động, trace / ảnh chụp / video của từng test được đính kèm trực tiếp vào báo cáo Allure, và `emitArtifactsManifest` tự động bật. Nếu không, chúng được ghi vào `test-results/` và được ghi nhận trong manifest.

```js
DevTools.configure({
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure',
  filmstrip: true,
  screenshot: 'only-on-failure',
  video: 'retain-on-failure'
})
```

</TabItem>
<TabItem value="python" label="Python">

Không có đối tượng tùy chọn nào để đặt. Dưới pytest bạn dùng một cờ, còn trong script bạn dùng một đối số từ khóa:

```bash
pytest --devtools-trace tests/        # ngầm bao gồm --devtools
DEVTOOLS_TRACE=1 python3 login.py     # script thuần; giống devtools.enable(trace=True)
```

```python title="login.py"
devtools.enable(trace=True)           # ghi trace.zip thay vì mở dashboard
```

Archive được đặt trong `test-results/` bên cạnh tệp test chứa lệnh đầu tiên được ghi lại. Đây cũng là thư mục mà video screencast vẫn ghi vào. Archive có tên `trace-<sessionId>.zip`, hoặc được đặt tên theo từng test khi bạn yêu cầu [một archive cho mỗi test](#how-many-archives-and-which-ones-to-keep). Khi không có lệnh nào mang vị trí nguồn thuộc mã của bạn, archive được ghi vào `test-results/` trong thư mục hiện tại.

**Không có cửa sổ dashboard nào mở ra.** Artifact chính là đầu ra. Một lần chạy live bị chặn ở cửa sổ cho đến khi bạn đóng nó, nên một cửa sổ sẽ biến việc ghi tệp thành một phiên tương tác.

Backend vẫn khởi động, vì nó là thứ *tạo ra* archive. Các phép biến đổi trace được viết bằng TypeScript, nên một lần chạy Python yêu cầu backend thực hiện chúng thay vì mang theo một bản sao thứ hai. Đó là điểm khác biệt duy nhất so với chế độ trace không cần backend của adapter JavaScript, và là lý do [Node.js 22.23.4+, 24.22.1+ hoặc 26.15.1+ là bắt buộc trong mọi chế độ](#configuration-options).

Giống như adapter JavaScript, chế độ trace chỉ ghi lại trang (một ảnh chụp màn hình, cộng cây A11y nếu là trang web) sau một lệnh có thể thay đổi trang:

- Một lệnh đọc, chờ hoặc tra cứu (`find_element`, `.text`, `is_displayed()`, `is_enabled()`, `current_url`, `title`, `get_attribute`, ...) không chụp màn hình. Dòng của nó hiển thị lần chụp của lệnh gần nhất đã chụp.
- Một lệnh mà adapter không biết chắc là lệnh đọc sẽ được ghi lại, nên một script hay một chuỗi `actions` làm thay đổi trang cũng được ghi lại.
- Lệnh đầu tiên có dòng trong trace của mỗi test luôn được ghi lại, kể cả khi nó là lệnh đọc, nên một test mở đầu bằng các lệnh đọc vẫn có khung hình.
- Khi có các lệnh đọc sau lần chụp cuối cùng của một test, phần kết thúc test sẽ chụp thêm một lần, được gắn mốc thời gian tại lần chụp cuối đó và thay thế nó.
- Với ứng dụng native, lần chụp gồm ảnh chụp màn hình và page source.

Khi không có screencast được đẩy tới (ứng dụng native, Safari, Firefox), filmstrip được dựng từ các ảnh chụp màn hình này. Vì vậy, một lệnh không chụp vẫn có thể chụp một lần chỉ dành cho filmstrip, không có ảnh chụp cho dòng và không có cây A11y. Điều này xảy ra với:

- mọi lệnh mà `WebDriverWait` phát ra và trả về kết quả (một lần poll ném ngoại lệ, chẳng hạn `NoSuchElementException`, không chụp);
- bất kỳ lệnh đọc nào khác khi đã qua 200 ms kể từ khung hình cuối (khoảng poll của adapter JavaScript).

Lần chụp cuối test cũng là một khung hình, nên filmstrip kết thúc đúng nơi test kết thúc.

Ngoài các dòng lệnh, ảnh chụp màn hình, selector, console và mạng đã mô tả ở trên, archive còn mang:

| Trong archive | Mặc định | Tắt |
|---|---|---|
| DOM time-travel: luồng mutation mà trình phát phát lại từng bước | bật | - |
| Filmstrip dày đặc: các khung hình screencast, được đưa vào trace thay vì một tệp `.webm` | bật | `DEVTOOLS_FILMSTRIP=0` |
| Cây A11y và lớp phủ phần tử: được đọc kèm mỗi lệnh được ghi lại, tốn thêm hai lượt truy vấn mỗi lần | bật | `DEVTOOLS_A11Y=0` |

Chế độ trace không mã hóa `.webm` nào, nên không cần `ffmpeg`. Chính các khung hình *là* filmstrip.

**Việc xuất được yêu cầu khi lần chạy kết thúc, không phải khi tiến trình thoát.** pytest yêu cầu tại `sessionfinish`, còn `disable()` của một script xuất trước khi đóng kênh truyền. Nhờ vậy, CI luôn nhận được artifact dù có cửa sổ nào liên quan hay không.

### Bao nhiêu archive, và giữ lại những archive nào {#how-many-archives-and-which-ones-to-keep}

Hai thiết lập quyết định điều đó, và cả hai đều không có ý nghĩa gì ngoài chế độ trace.

**Granularity** quyết định lần chạy ghi bao nhiêu archive:

| `--devtools-trace-granularity` | Kết quả |
|---|---|
| `session` (mặc định) | Một archive cho toàn bộ lần chạy. |
| `test` | Một archive cho mỗi test. Mỗi archive chỉ chứa các lệnh, console, mạng, mutation DOM, cây a11y và khung hình screencast của riêng test đó. |

Ở đây cố ý không có giá trị `spec`. Spec của adapter này *chính là* tệp test của nó, nên một tên thứ ba chỉ có thể ngầm mang nghĩa của một trong hai giá trị trên.

**Policy** quyết định archive nào trong số đó được giữ lại:

| `--devtools-trace-policy` | Kết quả |
|---|---|
| `on` (mặc định) | Giữ tất cả. |
| `retain-on-failure` | Chỉ giữ những gì thất bại. |
| `retain-on-first-failure`, `on-first-retry`, `on-all-retries`, `retain-on-failure-and-retries` | Được chấp nhận, nhưng hiện tại chúng hoạt động **y hệt `retain-on-failure`**. |

Bốn giá trị cuối chưa nhận biết được các lần thử lại. Điều này nên được nói rõ thay vì để bạn tự phát hiện qua một archive bạn tưởng sẽ có. Không có gì mà adapter này gửi đi mang số thứ tự lần thử, nên một test được thử lại sẽ ghi đè kết quả trước đó của chính nó, và câu hỏi liên quan đến lần thử lại hoàn toàn không thể đặt ra. Backend ghi nhận sự suy giảm này thay vì giả vờ như không có. Chỉ chọn một trong các giá trị này nếu bạn muốn có `retain-on-failure` dưới một cái tên sẽ có ý nghĩa hơn về sau.

Hai thiết lập kết hợp với nhau như sau:

| Granularity | Policy | Bạn nhận được |
|---|---|---|
| `test` | `retain-on-failure` | Chỉ các test đã thất bại. |
| `session` | `retain-on-failure` | Archive của toàn bộ lần chạy, nếu có bất kỳ thứ gì trong đó thất bại. |
| bất kỳ | `on` | Tất cả. |

Mỗi archive được giữ ở granularity `test` được đặt tên theo test của nó (`trace-<test>-<hash>.zip`). Hash được lấy từ nodeid của test, nên hai trường hợp tham số hóa có cùng tiêu đề không thể ghi đè lẫn nhau. Một lần chạy không giữ gì thì không ghi gì cả, và đó chính là mục đích: các archive còn lại là những archive đáng mở. Một lần xuất bị từ chối là chính sách đang hoạt động, không phải một lỗi.

Đặt chúng cho một lần chạy:

```bash
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

Hoặc commit chúng, để một người đóng góp clone dự án sẽ ghi lại theo cùng cách mà không cần được dặn:

```ini title="pytest.ini"
[pytest]
devtools_trace = true
devtools_trace_granularity = test
devtools_trace_policy = retain-on-failure
```

`[tool.pytest.ini_options]` trong `pyproject.toml` nhận các khóa tương tự, và `pytest -o devtools_trace_policy=on tests/` ghi đè một trong số chúng cho một lần chạy mà không cần sửa tệp. Một phiên bản có chú thích đầy đủ, liệt kê mọi thiết lập và mọi biến môi trường cùng công dụng của từng cái, có trong repo tại [`examples/selenium-py/pytest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py/pytest).

Một script thuần truyền hai thiết lập này dưới dạng đối số từ khóa:

```python title="login.py"
devtools.enable(trace_granularity='test', trace_policy='retain-on-failure')
```

**Chỉ định tường minh một trong hai thiết lập sẽ chọn chế độ trace.** Cờ CLI, tùy chọn ini và đối số `enable()` đều ngầm bao gồm chế độ trace. Lý do là một policy hay granularity không có ý nghĩa gì ở chế độ live, và tuân theo chúng mà không có chế độ trace sẽ âm thầm bỏ đi điều bạn yêu cầu.

`DEVTOOLS_TRACE_POLICY` và `DEVTOOLS_TRACE_GRANULARITY` thì cố ý **không** làm vậy. Một biến đã export là ngầm từ môi trường và có thể đã được đặt cho một script khác trong cùng shell. Chuyển một lần chạy live sang chế độ trace dựa trên đó sẽ lấy mất dashboard mà không ai yêu cầu bỏ. Hãy dùng chúng kèm `DEVTOOLS_TRACE=1`. Một lần chạy cuối cùng bỏ qua một thiết lập trace đã export sẽ ghi một cảnh báo, thay vì để bạn tự nhận ra một archive không bao giờ xuất hiện.

Dưới pytest, một giá trị `devtools_trace` tường minh có thứ hạng cao hơn sự ngầm định đó ở cấp của chính nó và các cấp thấp hơn. Vì vậy, `pytest -o devtools_trace=false` cho ra một lần chạy live từ một dự án có tệp ini commit sẵn policy hoặc granularity. Dòng lệnh (các cờ `--devtools-trace*` và `-o`) là một cấp, tệp ini là cấp tiếp theo. Dòng đầu tiên phù hợp trong bảng dưới đây sẽ quyết định:

| Chế độ trace được quyết định bởi | Kết quả |
|---|---|
| `--devtools-trace` | bật |
| `-o devtools_trace=<bool>` | giá trị đó |
| `--devtools-trace-policy` / `--devtools-trace-granularity`, hoặc `-o` cho một trong hai | bật |
| `devtools_trace` trong tệp ini | giá trị đó |
| một policy hoặc granularity trong tệp ini | bật |
| `DEVTOOLS_TRACE` | được `enable()` đọc khi không có mục nào ở trên quyết định |

Không có cờ nào cho "tắt trace", nên `-o devtools_trace=false` là cách dòng lệnh diễn đạt điều đó. Một policy hoặc granularity không đi kèm chế độ trace sẽ không có tác dụng và không tự bật ghi lại. Lần chạy sẽ ghi một cảnh báo nêu tên thiết lập đó.

</TabItem>
</Tabs>

### Xem trace {#viewing-the-trace}

Mở bất kỳ tệp trace `.zip` nào trong trình phát chính thức. Đây chính là UI DevTools, chạy ở chế độ **player** riêng:

```bash
npx show-trace path/to/trace.zip      # trong một dự án có cài adapter
npx show-trace test-results/          # một thư mục chứa các zip theo từng test, được liệt kê theo test
pnpm show-trace path/to/trace.zip     # từ monorepo devtools
```

Lệnh `show-trace` đi kèm `@wdio/selenium-devtools`, nên có sẵn trong mọi dự án cài gói này mà không cần thêm dependency. Một dự án Python không cài adapter JavaScript, nhưng cùng trình phát đó đi kèm backend mà adapter đã tải sẵn cho bạn: `npx -p @wdio/devtools-backend show-trace path/to/trace.zip`.

Adapter Selenium ghi lại **luồng mutation DOM** của trang và một snapshot phần tử / accessibility cho từng lệnh, kèm theo mỗi ảnh chụp màn hình. Vì vậy, một trace Selenium khai thác toàn bộ tính năng của trình phát:

- DOM time-travel;
- tab A11y và lớp phủ chọn locator;
- tab Transcript với Copy-for-LLM;
- phân cấp Cucumber Feature → Scenario → Step;
- dòng thời gian có thể tua.

Một trace Python mang cùng luồng mutation và snapshot theo từng hành động. Ở Python, việc đọc phần tử / a11y chỉ có trong chế độ trace và được bật mặc định. Phân cấp Gherkin là mục duy nhất không có tương đương trong pytest.

Trace dùng một schema NDJSON di động, nên cùng tệp `.zip` (hoặc thư mục) đó cũng mở được trong các trình xem trace tương thích khác. Xem trang **[Trace Player](/docs/devtools/trace-player)** để có hướng dẫn đầy đủ.

Để mở một trace mà không cần cài gì, hoặc để chia sẻ liên kết tới một trace, hãy dùng [trình phát được lưu trữ sẵn](/docs/devtools/trace-player#hosted-player) tại [trace.webdriver.io](https://trace.webdriver.io). Trình phát này:

- phân tích tệp zip ngay trong tab trình duyệt và không tải lên gì cả;
- mở một zip từ URL bằng `?trace=<url>`;
- hỗ trợ [liên kết](/docs/devtools/trace-player#links) chỉ định hành động và tab sẽ mở.

## API công khai {#public-api}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure(opts)             // đặt các tùy chọn runtime (xem ở trên)
DevTools.startTest(name, meta?)      // đánh dấu một ranh giới test có tên (chỉ dành cho script Node thuần)
DevTools.endTest('passed'|'failed'|'skipped'|'pending')
```

Với Mocha / Jest / Cucumber, plugin tự gắn hook vào vòng đời của runner, nên bạn không cần gọi thủ công `startTest` / `endTest`. Gọi chúng sẽ tạo ra các dòng trùng lặp.

</TabItem>
<TabItem value="python" label="Python">

```python
import selenium_devtools as devtools

devtools.enable()                     # kết nối và gắn instrument; idempotent
devtools.disable()                    # dọn dẹp; an toàn khi gọi hai lần
devtools.wait_for_dashboard_close()   # chặn cho đến khi cửa sổ được đóng
devtools.get_capturer()               # SessionCapturer đang hoạt động, hoặc None
devtools.dashboard_url()              # URL mà dashboard được phục vụ
devtools.export_trace()               # ghi archive trace ngay bây giờ (chỉ chế độ trace)
```

`enable()` nhận `host` và `port` tùy chọn, cùng các đối số từ khóa:

```python
devtools.enable(trace=True)                            # ghi trace.zip; không mở cửa sổ nào
devtools.enable(trace=True, filmstrip=False)           # ... không có filmstrip dày đặc
devtools.enable(trace=True, a11y=False)                # ... không đọc phần tử / a11y theo từng hành động
devtools.enable(trace_granularity='test')              # ... một archive cho mỗi test (ngầm bao gồm trace=True)
devtools.enable(trace_policy='retain-on-failure')      # ... chỉ giữ những gì thất bại (ngầm bao gồm trace=True)
```

Các đối số này hoạt động như sau:

- `filmstrip` và `a11y` chỉ áp dụng cho chế độ trace, và mỗi cái mặc định là bật. `DEVTOOLS_FILMSTRIP` / `DEVTOOLS_A11Y` đặt cùng giá trị đó từ môi trường.
- `trace` dùng `DEVTOOLS_TRACE` làm giá trị dự phòng.
- `trace_granularity` và `trace_policy` dùng `DEVTOOLS_TRACE_GRANULARITY` / `DEVTOOLS_TRACE_POLICY` làm giá trị dự phòng. Truyền một trong hai sẽ tự bật chế độ trace; xem [Bao nhiêu archive, và giữ lại những archive nào](#how-many-archives-and-which-ones-to-keep).

Một giá trị nằm ngoài tập được chấp nhận sẽ gây cảnh báo và chuyển về giá trị mặc định, thay vì để bạn phát hiện sau đó dưới dạng một tệp bị thiếu.

Dưới pytest, plugin điều khiển tất cả những điều này từ `--devtools` / `--devtools-trace` (hoặc tùy chọn ini tương ứng, hoặc `DEVTOOLS_ENABLE=1`). Ranh giới test đến từ các hook của chính pytest, nên không có hàm tương đương `startTest` / `endTest` để gọi.

</TabItem>
</Tabs>

## Ví dụ {#examples}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Các ví dụ hoạt động được nằm trong thư mục `examples/` ở cấp cao nhất của repo. Build workspace một lần (`pnpm install && pnpm build`), rồi chạy từ thư mục gốc của repo. `pnpm demo:selenium` chạy ví dụ mặc định (Cucumber). Các biến thể theo từng runner là:

| Thư mục | Runner | Lệnh |
|-----------|--------|---------|
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha | `pnpm --filter @wdio/selenium-devtools example:mocha` |
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha + allure-mocha | `pnpm --filter @wdio/selenium-devtools example:mocha:allure` |
| [`examples/selenium-js/jest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/jest) | Jest | `pnpm --filter @wdio/selenium-devtools example:jest` |
| [`examples/selenium-js/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/cucumber) | Cucumber | `pnpm demo:selenium` |
| [`examples/selenium-js/mobile/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mobile) | Mocha trên Appium | `pnpm demo:selenium:mobile` |

</TabItem>
<TabItem value="python" label="Python">

Các ví dụ Python nằm trong [`examples/selenium-py/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py). Cài adapter và build workspace một lần (`pnpm install && pnpm build`, để backend tồn tại), rồi chạy từ thư mục gốc của repo. Các demo chạy bằng `python3` trần, nên adapter phải được cài vào trình thông dịch đó: `python3 -m venv .venv && source .venv/bin/activate && pip install -e packages/selenium-devtools-py`.

| Ví dụ | Nội dung minh họa | Lệnh |
|---|---|---|
| `scripts/web_form.py` | Thiết lập ba dòng cho script thuần | `pnpm demo:python` |
| `scripts/login.py` | Một script dài hơn: điều hướng, điền form, assertion | `pnpm demo:python:login` |
| `mobile/android/`, `mobile/ios/` | Appium: ứng dụng Đồng hồ trên Android, hoặc Cài đặt trên iOS với `DEVTOOLS_MOBILE_PLATFORM=ios` (chạy `pip install -r examples/selenium-py/requirements-mobile.txt` trước) | `pnpm demo:python:mobile` |
| `pytest/` | pytest với một class và một test cấp module, cùng một `pytest.ini` commit `devtools = true` và chú thích công dụng của mọi thiết lập khác. Ví dụ chạy ở chế độ live; `DEVTOOLS_MODE=trace` chuyển nó sang một archive cho mỗi test thất bại thông qua `conftest.py` riêng của ví dụ (bản thân adapter không đọc `DEVTOOLS_MODE`) | `pnpm demo:python:pytest` |

</TabItem>
</Tabs>

## Tính năng {#features}

Adapter Selenium cung cấp trải nghiệm UI DevTools giống như WebdriverIO, ở cả hai ngôn ngữ. Mọi tính năng dưới đây được ghi lại tự động mà không cần cấu hình riêng cho từng tính năng: chỉ cần `DevTools.configure({})` cơ bản trong JavaScript, hoặc `pytest --devtools` trong Python. Console và mạng được truyền qua các handler BiDi của Selenium; trong JavaScript còn có phương án dự phòng là một collector được chèn vào trang. Các liên kết dẫn tới tài liệu tham khảo đầy đủ của từng tính năng.

- **[Chạy lại test tương tác & trực quan hóa](/docs/devtools/wdio/interactive-test-rerunning)** - Xem trước trình duyệt trực tiếp, ảnh chụp màn hình cho từng lệnh, và chạy lại test/suite chỉ với một cú nhấp
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** - Chụp lại một test thất bại, chạy lại nó, và so sánh hai lần chạy cạnh nhau
- **[Hỗ trợ đa framework](/docs/devtools/wdio/multi-framework-support)** - Tự phát hiện Mocha, Jest, Cucumber hoặc script thuần trong JavaScript; pytest hoặc script thuần trong Python
- **[Console Logs](/docs/devtools/wdio/console-logs)** - Ghi lại và kiểm tra đầu ra console của trình duyệt
- **[Network Logs](/docs/devtools/wdio/network-logs)** - Theo dõi các lệnh gọi API và hoạt động mạng
- **[Metadata](/docs/devtools/wdio/metadata)** - Capabilities của phiên, môi trường và thời gian cho từng phiên trình duyệt
- **[TestLens](/docs/devtools/wdio/testlens)** - Nhảy từ bất kỳ lệnh nào tới dòng mã nguồn đã kích hoạt nó
- **[Session Screencast](/docs/devtools/wdio/screencast)** - Tự động quay video các phiên trình duyệt
- **Navigation timings** - Sau mỗi lệnh điều hướng, thời gian load / DOM-ready / response, số lượng tài nguyên, cookie và thông tin tài liệu được gắn vào dòng lệnh đó. Phần tóm tắt của dòng hiển thị thời gian tải tính bằng mili giây với hai chữ số thập phân, ví dụ `246.40 ms`. Các giá trị thời gian với độ chính xác đầy đủ vẫn nằm trong dữ liệu hiệu năng của dòng
- **[Trace Mode](/docs/devtools/wdio/trace-mode)** - Ghi lại headless tạo ra một tệp `trace.zip` di động (không có cửa sổ UI), ở cả hai ngôn ngữ. Cả hai đều hỗ trợ chia nhỏ và giữ lại theo từng test (`traceGranularity` / `tracePolicy` trong JavaScript; `--devtools-trace-granularity` / `--devtools-trace-policy` trong Python). `screenshot` / `video` theo từng test và đính kèm trực tiếp vào Allure vẫn chỉ có ở JavaScript; xem [Chế độ trace](#trace-mode)

Trong JavaScript, screencast là tính năng duy nhất có tùy chọn riêng (xem [Tùy chọn cấu hình](#configuration-options)):

```js
DevTools.configure({ screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 } })
```

Trong Python, đầu ra riêng của lần chạy cũng được đưa tới tab Console. Đầu ra này gồm các bản ghi `logging` của Python (của selenium và của adapter) và đầu ra `print()` của test. `print()` được tách luồng (tee), nên terminal của bạn vẫn hiển thị nó.

Trong Python, screencast không cần cấu hình:

- Chrome truyền khung hình qua CDP.
- Các trình duyệt khác dùng ảnh chụp màn hình của từng lệnh làm phương án dự phòng.
- Mã hóa `.webm` cần có `ffmpeg` trên `PATH`.

Ở chế độ trace, chính các khung hình đó trở thành filmstrip dày đặc của archive thay cho một tệp `.webm`, nên không có gì cần mã hóa và không cần `ffmpeg`. Khi không có luồng được đẩy tới, filmstrip đó được dựng từ ảnh chụp màn hình của các lệnh được ghi lại, cộng với các lần poll chờ và các lần đọc, tối đa mỗi 200 ms (xem [Chế độ trace](#trace-mode)).

## Cách hoạt động {#how-it-works}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Plugin vá các prototype `Builder`, `WebDriver` và `WebElement` của `selenium-webdriver` tại thời điểm import:

- **`Builder.build()`** - sau khi khởi tạo, driver được đăng ký với session capturer và backend DevTools được khởi động trong một tiến trình con tách rời.
- **Mọi phương thức công khai của `WebDriver` / `WebElement`** - được bọc để ghi lại lệnh (đối số + kết quả + ảnh chụp màn hình + nguồn gọi).
- **`WebDriver.quit()`** - một hook dọn dẹp được await sẽ xả việc mã hóa screencast, bộ đệm WebSocket và metadata cuối cùng trước khi lệnh quit gốc chạy.

Khi có BiDi (Chrome ≥114), console log, exception JavaScript và sự kiện mạng được truyền trực tiếp qua các handler BiDi của Selenium. Nếu không, plugin chuyển sang một script collector được chèn vào phía trình duyệt, nên một phiên Safari hay Appium vẫn liệt kê mọi yêu cầu, từ hai nguồn của chính trang:

- Một lệnh gọi `fetch` / `XMLHttpRequest` đi qua bản vá của collector và mang theo method, header, status và body.
- Mọi lần tải khác (tài liệu, script, style, hình ảnh, font) đến từ bộ đệm Resource Timing của trang, có thời gian và kích thước nhưng không có header hay body, và trên Safari thì không có status. Tab Network ghi chú điều này trên từng dòng như vậy.

Một `driver.wait()` là một dòng được đặt tên theo thứ nó chờ. Các lệnh mà điều kiện của nó phát ra được lồng bên dưới, thay vì mỗi lần poll là một dòng; xem [Waits](/docs/devtools/wdio/trace-mode#waits).

Collector phía trang được đăng ký ngay khi tài liệu bắt đầu thông qua BiDi (`script.addPreloadScript`), nên mọi trang đều tự gắn instrument trước khi bất kỳ script nào của trang chạy. Khi không có BiDi, plugin chuyển sang chèn một thẻ `<script>` sau mỗi lần điều hướng. Collector ghi lại **luồng mutation DOM** của trang và một snapshot phần tử / accessibility cho từng lệnh. Nhờ vậy, một trace mang đủ dữ liệu để dựng lại DOM thực ở mỗi bước (ánh xạ theo từng lần điều hướng). Đây là thứ cung cấp DOM time-travel và tab A11y cho trình phát, thay vì chỉ phát lại ảnh chụp màn hình.

</TabItem>
<TabItem value="python" label="Python">

Không có prototype nào để vá, nên adapter Python bọc phương thức duy nhất mà mọi lệnh đều đi qua, cộng với vòng lặp chờ của selenium:

- **`WebDriver.execute()`** - điểm thắt duy nhất mà mọi lệnh đều đi qua. Các phương thức phần tử cũng ủy quyền cho nó (`self._parent.execute`), nên `click`, `send_keys` và `text` được ghi lại bởi cùng một wrapper mà không cần động đến các class phần tử.
- **`WebDriverWait.until()` / `until_not()`** - một lệnh chờ là vòng lặp phía client mà `execute` chỉ thấy qua các lần poll, nên nó cũng được vá. Lệnh chờ trở thành một dòng được đặt tên theo thứ nó chờ, với các lệnh mà điều kiện của nó phát ra được lồng bên dưới. Một lệnh chờ bị hết thời gian là một dòng thất bại mang `TimeoutException`. Xem [Waits](/docs/devtools/wdio/trace-mode#waits).
- **Thiết lập phiên** - ở lệnh thực đầu tiên, driver được đăng ký, metadata được gửi đi, và BiDi, collector cùng screencast được kích hoạt.
- **`quit()`** - được chặn trước khi phiên bị hủy, để screencast được mã hóa và các khung hình cuối được xả trong khi driver vẫn còn tồn tại.

Console, exception JavaScript và mạng được truyền qua lớp BiDi của selenium (4.44+). Adapter bật BiDi cho bạn bằng cách chèn capability `webSocketUrl` vào yêu cầu `newSession`. Khi driver hoàn toàn không cung cấp BiDi (Safari, và mọi phiên mà Appium phục vụ), page collector được chèn vào sẽ điền tab Network thay thế, từ hai nguồn của chính trang:

- Một lệnh gọi `fetch` / `XMLHttpRequest` đi qua bản vá của nó và mang theo method, header, status và body.
- Mọi lần tải khác đến từ bộ đệm Resource Timing của tài liệu, có thời gian và kích thước nhưng không có header hay body, và trên Safari thì không có status.

**Luồng mutation DOM** đến từ cùng collector phía trình duyệt như JavaScript, được đăng ký ngay khi tài liệu bắt đầu thông qua BiDi, nên một trang tự gắn instrument trước khi bất kỳ script nào của nó chạy. Khi BiDi bị tắt (`DEVTOOLS_BIDI=0`), collector được chèn vào từng tài liệu bằng một thẻ `<script>`.

Trên Chrome, screencast được trình duyệt đẩy qua một websocket CDP riêng, tách biệt với kênh lệnh của phiên. Chính sự tách biệt này giúp một luồng khung hình thực sự được an toàn, vì một phiên Selenium không an toàn luồng (thread-safe).

</TabItem>
</Tabs>

## Di động (Appium) {#mobile-appium}

Các phiên Appium được ghi lại ở cả chế độ live lẫn trace, trong cả hai ngôn ngữ.

- **Phiên trình duyệt di động** được ghi lại giống như một phiên trên máy tính.
- **Ứng dụng native** nhận lệnh, ảnh chụp màn hình và dữ liệu phần tử từ cây XML của nền tảng, không có DOM. Ở chế độ trace, danh sách phần tử và cây accessibility của mỗi hành động được dựng từ page source của ứng dụng, đọc kèm ảnh chụp màn hình. Trên iOS, việc đọc này chiếm phần lớn chi phí của lần chụp. Adapter Python gửi page source tới backend của dashboard, và backend dựng chúng khi ghi trace.
- **Ứng dụng hybrid:** adapter này quyết định dựa trên capabilities lúc khởi động, nên phần webview của một ứng dụng hybrid được ghi lại như thể vẫn là native. Chỉ dịch vụ WebdriverIO mới theo dõi việc chuyển context.

Hãy thử với `pnpm demo:selenium:mobile` (JavaScript) hoặc `pnpm demo:python:mobile` (Python), chạy từ thư mục gốc của một bản checkout repo devtools đã build. Các bước thiết lập có trong [Chạy một ví dụ](/docs/devtools/mobile#running-an-example).

- `DEVTOOLS_MOBILE_PLATFORM=ios` chạy spec iOS.
- `DEVTOOLS_MOBILE=web` điều khiển trình duyệt riêng của thiết bị.

Các điều kiện tiên quyết có trong [`examples/MOBILE.md`](https://github.com/webdriverio/devtools/blob/main/examples/MOBILE.md). Xem [trang Kiểm thử di động](/docs/devtools/mobile) để có tài liệu tham khảo đầy đủ về di động. Mạng của một ứng dụng native được ghi lại khi phiên đặt `appium:intercept: true` và Appium chạy plugin appium-interceptor; xem [Mạng của ứng dụng native](/docs/devtools/mobile#native-app-network).

## Hạn chế {#limitations}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| Hạn chế | Chi tiết |
|-----------|--------|
| Chạy lại step lá của Cucumber | Bộ lọc `--name` của Cucumber nhắm vào scenario, không phải từng step Gherkin riêng lẻ. Tính năng chạy lại theo từng step của dashboard bị vô hiệu hóa dưới Cucumber. |
| Lưu ý về chế độ headless | `headless: true` chèn `--headless=old`, vì `--headless=new` tạo ra các khung hình CDP toàn màu đen trong screencast. |
| Viewport ban đầu | Iframe snapshot của dashboard dùng kích thước dự phòng 1280×800 cho đến khi lần điều hướng đầu tiên hoàn tất và collector phía trình duyệt báo cáo viewport thực. |
| Worker song song | Mỗi tiến trình worker của Jest/Vitest nạp plugin riêng và báo cáo thành một lần chạy riêng, nên dashboard chỉ giữ trạng thái của worker mới nhất. Chạy tuần tự (`--runInBand`) để có một lần chạy duy nhất trên dashboard. |
| Safari ở chế độ live | Safari chỉ chuyển input tổng hợp tới cửa sổ nằm trên cùng, nhưng vẫn báo thành công. Vì vậy, input được phát ra khi một cửa sổ khác đang ở trên sẽ không tới đâu cả. Trên Safari, plugin mở dashboard phía sau trình duyệt và đưa cửa sổ của phiên lên trước trước mỗi lần click phần tử, nhập phím, clear hoặc submit. Chế độ trace không mở cửa sổ nào nên không bị ảnh hưởng. |

</TabItem>
<TabItem value="python" label="Python">

| Hạn chế | Chi tiết |
|-----------|--------|
| Không có ảnh chụp màn hình, video hay đính kèm Allure theo từng test | **Archive trace** theo từng test được hỗ trợ (`--devtools-trace-granularity test`). Tuy nhiên, các tùy chọn `screenshot` và `video` theo từng test cùng việc đính kèm trực tiếp qua `allure-js-commons` của adapter JavaScript không có tương đương trong Python; các archive chính là artifact. |
| Việc giữ lại theo lần thử lại bị suy giảm | `retain-on-first-failure`, `on-first-retry`, `on-all-retries` và `retain-on-failure-and-retries` được chấp nhận nhưng hoạt động y hệt `retain-on-failure`. Không có gì được gửi đi mang số thứ tự lần thử, nên một test được thử lại sẽ ghi đè kết quả trước đó của chính nó. Backend ghi nhận sự suy giảm này. |
| Node là bắt buộc trong mọi chế độ | Backend là một ứng dụng Node: nó phục vụ page collector, chuyển luồng sự kiện và tạo archive trace. Vì vậy, Node.js 22.23.4+, 24.22.1+ hoặc 26.15.1+ phải có mặt ngay cả ở chế độ trace, nơi không có cửa sổ nào mở ra. Adapter tự tìm hoặc khởi chạy backend cho bạn. |
| Tùy chọn trình duyệt do bạn quản lý | Không có tùy chọn `headless`. Hãy cấu hình Chrome thông qua đối tượng `Options` của chính selenium như bạn vẫn làm. |
| Video ở chế độ live cần ffmpeg | Nếu không có `ffmpeg` trên `PATH`, việc mã hóa `.webm` bị bỏ qua kèm một cảnh báo thay vì một lỗi. Chế độ trace không mã hóa video nào, vì các khung hình được đưa vào filmstrip, nên không bao giờ cần ffmpeg. |

</TabItem>
</Tabs>