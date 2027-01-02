---
id: testrunner
title: Testrunner
description: "Cài đặt WDIO testrunner từ @wdio/cli và sử dụng các lệnh config, run, install, repl và session để thiết lập và chạy các bộ kiểm thử."
---

WebdriverIO testrunner chạy bộ kiểm thử của bạn từ một tệp cấu hình. Nó khởi động một worker cho mỗi capability, kết nối framework, services và reporters của bạn, và chạy các spec song song. Hãy sử dụng nó cho mọi dự án kiểm thử; chỉ sử dụng [chế độ standalone](/docs/setuptypes) khi bạn nhúng WebdriverIO vào công cụ của riêng bạn.

Testrunner được cung cấp trong gói `@wdio/cli`:

```sh npm2yarn
npm install --save-dev @wdio/cli
```

`npx wdio` chạy cùng CLI đó khi `@wdio/cli` chưa được cài đặt. npm sẽ cài đặt gói không có scope [`wdio`](https://www.npmjs.com/package/wdio), và gói đó khởi động `@wdio/cli`.

Để thiết lập một dự án mới, hãy chạy trình hướng dẫn cấu hình. Nó sẽ hỏi một vài câu hỏi, cài đặt các gói và tạo tệp `wdio.conf.ts`:

```sh
npx wdio config
```

Sau đó chạy các bài kiểm thử của bạn:

```sh
npx wdio run wdio.conf.ts
```

`run` là lệnh mặc định, vì vậy `npx wdio wdio.conf.ts` cũng có tác dụng tương tự. Trong các spec của bạn, hãy import session từ `@wdio/globals`:

```ts title="test/specs/example.e2e.ts"
import { browser, $, expect } from '@wdio/globals'

describe('webdriver.io', () => {
    it('has a title', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle(expect.stringContaining('WebdriverIO'))
    })
})
```

Xem [Tệp cấu hình](/docs/configurationfile) để biết mọi tùy chọn của `wdio.conf.ts`.

## Các lệnh {#commands}

```sh
$ npx wdio --help

wdio [command]

Commands:
  wdio config                           Initialize WebdriverIO and setup
                                        configuration in your current project.
  wdio install <type> <name>            Add a `reporter`, `service`, or
                                        `framework` to your WebdriverIO project.
  wdio repl [option] [capabilities]     Run WebDriver session in command line
  wdio run <configPath>                 Run your WDIO configuration file to
                                        initialize your tests. (default)
  wdio session [action..]               Drive a browser, mobile app or desktop
                                        app from the shell

Options:
  --help     Show help                                                 [boolean]
  --version  Show version number                                       [boolean]
```

Mỗi lệnh đều in ra các tùy chọn riêng của nó với `--help`, ví dụ `npx wdio run --help`.

### `wdio config` {#wdio-config}

Lệnh `config` chạy trình hướng dẫn cấu hình và tạo tệp `wdio.conf.ts` (hoặc `wdio.conf.js`) dựa trên câu trả lời của bạn.

```sh
npx wdio config
```

Truyền `--yes` để sử dụng các giá trị mặc định (Mocha, Chrome và page objects) mà không cần hỏi. Mỗi câu hỏi của trình hướng dẫn cũng có một flag tương ứng, vì vậy bạn có thể trả lời một vài hoặc tất cả các câu hỏi trên dòng lệnh:

```sh
npx wdio config --yes --framework cucumber --no-typescript --reporters spec,junit
```

Tùy chọn:

```
-y, --yes      will fill in all config defaults without prompting
                                                      [boolean] [default: false]
-t, --npmTag   define NPM tag to use for WebdriverIO related packages
                                                    [string] [default: "latest"]
    --help     Show help, including a flag for every wizard question   [boolean]
```

Trình hướng dẫn cài đặt các gói bằng trình quản lý gói đã chạy nó: `pnpm wdio config` sử dụng pnpm, `yarn wdio config` sử dụng Yarn, và `npx` sử dụng npm.

`npx wdio config --help` liệt kê các flag của trình hướng dẫn và các giá trị mà chúng chấp nhận. Một flag dành cho câu hỏi mà trình hướng dẫn không hỏi đối với thiết lập của bạn sẽ gây ra lỗi, và một giá trị mà trình hướng dẫn không cung cấp cũng vậy. Xem [Trả lời trình hướng dẫn bằng flag](/docs/gettingstarted#answer-the-wizard-with-flags) để biết các ví dụ.

### `wdio run` {#wdio-run}

> Đây là lệnh mặc định để chạy cấu hình của bạn.

Lệnh `run` tải tệp cấu hình của bạn và chạy các bài kiểm thử. Các tùy chọn dòng lệnh sẽ ghi đè các tùy chọn tương ứng trong tệp cấu hình.

```sh
npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts
```

Tùy chọn:

```
    --watch            Run WebdriverIO in watch mode                   [boolean]
-h, --hostname         automation driver host address                   [string]
-p, --port             automation driver port                           [number]
    --path             path to WebDriver endpoints (default "/")        [string]
-u, --user             username if using a cloud service as automation backend
                                                                        [string]
-k, --key              corresponding access key to the user             [string]
-l, --logLevel         level of logging verbosity
                [choices: "trace", "debug", "info", "warn", "error", "silent"]
    --bail             stop test runner after specific amount of tests have
                       failed                                           [number]
    --globalTimeout    stop test runner after the run took this many
                       milliseconds, still running onComplete hooks     [number]
    --baseUrl          shorten url command calls by setting a base url  [string]
-w, --waitforTimeout   timeout for all waitForXXX commands              [number]
-s, --updateSnapshots  update DOM, image or test snapshots              [string]
-f, --framework        defines the framework (Mocha, Jasmine or Cucumber) to
                       run the specs                                    [string]
-r, --reporters        reporters to print out the results on stdout      [array]
    --suite            overwrites the specs attribute and runs the defined
                       suite                                             [array]
    --spec             run only a certain spec file or wildcard - overrides
                       specs piped from stdin                            [array]
    --exclude          exclude certain spec file or wildcard from the test run
                       - overrides exclude piped from stdin              [array]
    --repeat           Repeat specific specs and/or suites N times      [number]
    --mochaOpts        Mocha options
    --jasmineOpts      Jasmine options
    --cucumberOpts     Cucumber options
    --coverage         Enable coverage for browser runner
    --headless         run all browser instances in headless mode, overrides
                       capability settings in wdio.conf.js             [boolean]
    --shard            Shard tests and execute only the selected shard.
                       Specify in the one-based form like `--shard x/y`, where
                       x is the current and y the total shard.
    --cpuProf          Enable Node.js CPU profiling for worker processes
                       (--cpu-prof)                                    [boolean]
    --heapProf         Enable Node.js heap profiling for worker processes
                       (--heap-prof)                                   [boolean]
    --debug            Pause failing tests and browser.debug() in an agent
                       session. Only `agent` is supported
                                                   [string] [choices: "agent"]
    --tsConfigPath     custom path for `tsconfig.json`                  [string]
```

Ví dụ:

```sh
# chạy một suite
npx wdio run wdio.conf.ts --suite login

# chạy shard đầu tiên trong bốn shard, ví dụ trong một CI matrix
npx wdio run wdio.conf.ts --shard 1/4

# chạy tất cả trình duyệt ở chế độ headless, hoặc bắt buộc chế độ có giao diện
npx wdio run wdio.conf.ts --headless
npx wdio run wdio.conf.ts --headless=false

# đặt tùy chọn framework bằng ký hiệu dấu chấm
npx wdio run wdio.conf.ts --mochaOpts.timeout 60000

# chạy một kịch bản Cucumber theo số dòng
npx wdio run wdio.conf.ts --spec ./features/login.feature:5

# sử dụng tsconfig.json tùy chỉnh
npx wdio run wdio.conf.ts --tsConfigPath=./configs/bdd-tsconfig.json

# tạm dừng các bài kiểm thử thất bại và browser.debug() để một coding agent có thể kiểm tra chúng
npx wdio run wdio.conf.ts --debug=agent
```

`--tsConfigPath` ghi đè thiết lập [`tsConfigPath`](/docs/configurationfile) trong cấu hình của bạn. Xem [TypeScript](/docs/typescript) để biết cách WebdriverIO biên dịch các spec của bạn với `tsx`.

### `wdio install` {#wdio-install}

Lệnh `install` thêm một reporter, service, framework, plugin hoặc runner vào một dự án hiện có. Nó cài đặt gói, thêm gói vào `package.json` của bạn và cập nhật tệp cấu hình.

```sh
npx wdio install service sauce        # installs @wdio/sauce-service
npx wdio install reporter dot         # installs @wdio/dot-reporter
npx wdio install framework mocha      # installs @wdio/mocha-framework
```

Các gói được cài đặt bằng trình quản lý gói đã chạy lệnh, vì vậy `pnpm wdio install reporter dot` cài đặt bằng pnpm và `yarn wdio install reporter dot` cài đặt bằng Yarn. `npx` và các lệnh gọi trực tiếp sử dụng npm.

Nếu tệp cấu hình của bạn không phải là `wdio.conf.(js|ts|cjs|mjs)` trong thư mục hiện tại, hãy truyền vị trí của nó:

```sh
npx wdio install service sauce --config="./path/to/wdio.conf.ts"
```

`npx wdio install --help` in ra mọi gói được hỗ trợ cùng với tên npm của chúng.

#### Danh sách các service được hỗ trợ {#list-of-supported-services}

```
visual, ai, vite, nuxt, firefox-profile, gmail, sauce, testingbot,
browserstack, lighthouse, vscode, electron, tauri, tauri-plugin, dioxus,
appium, camera, eslinter, lambdatest, tvlabs, zafira-listener, reportportal,
docker, ui5, wiremock, ng-apimock, slack, cucumber-viewport-logger, intercept,
novus-visual-regression, rerun, winappdriver, ywinappdriver, performancetotal,
cleanuptotal, aws-device-farm, ms-teams, tesults, azure-devops, google-chat,
qmate-service, robonut, qunit, roku, obsidian, null-driver
```

#### Danh sách các reporter được hỗ trợ {#list-of-supported-reporters}

```
spec, dot, junit, allure, sumologic, concise, json, reportportal, video,
cucumberjs-json, mochawesome, timeline, html, slack, teamcity, delta,
testrail, light, jsonhtml
```

#### Danh sách các framework được hỗ trợ {#list-of-supported-frameworks}

```
mocha, jasmine, cucumber
```

#### Danh sách các plugin và runner được hỗ trợ {#list-of-supported-plugins-and-runners}

```
plugin: wait-for, harness, testing-library
runner: local, browser
```

### `wdio repl` {#wdio-repl}

Lệnh `repl` khởi động một phiên WebDriver và mở một dấu nhắc tương tác, nơi bạn có thể chạy các lệnh WebdriverIO. Sử dụng nó để thử nghiệm các selector và lệnh mà không cần viết spec. Xem [Giao diện REPL](/docs/repl) để biết thêm.

Khởi động Chrome cục bộ:

```sh
npx wdio repl chrome
```

Chạy trên đám mây Sauce Labs:

```sh
npx wdio repl chrome --user $SAUCE_USERNAME --key $SAUCE_ACCESS_KEY
```

Sử dụng một capability từ tệp cấu hình của bạn, theo chỉ số hoặc theo tên multi-remote của nó:

```sh
npx wdio repl ./wdio.conf.ts 0 -p 9515
```

Kết nối vào một [`wdio session`](/docs/session) đang chạy thay vì khởi động một trình duyệt mới:

```sh
npx wdio repl --session default
```

`repl` chấp nhận các tùy chọn kết nối của [lệnh run](#wdio-run) (`--hostname`, `--port`, `--path`, `--user`, `--key`, `--logLevel`, ...) và các tùy chọn di động sau đây. Hãy sử dụng dạng dài `--user` và `--udid`: `-u` là bí danh ngắn của cả hai.

```
-v, --platformVersion  Version of OS for mobile devices                 [string]
-d, --deviceName       Device name for mobile devices                   [string]
    --udid             UDID of real mobile devices                      [string]
-s, --session          Attach to a running `wdio session` instead of starting a
                       browser                                          [string]
```

### `wdio session` {#wdio-session}

Lệnh `session` điều khiển một trình duyệt, ứng dụng di động hoặc ứng dụng desktop từ shell, mỗi lần gọi một lệnh. Nó được xây dựng dành cho các coding agent: chúng mở một phiên, chụp snapshot, nhấp và nhập liệu, rồi xuất những gì chúng đã làm thành một bài kiểm thử. Xem [wdio session](/docs/session) để biết quy trình làm việc và [các lệnh wdio session](/docs/session-commands) để biết mọi hành động.

```sh
npx wdio session --help
```

## Các bước tiếp theo {#next-steps}

- [Tệp cấu hình](/docs/configurationfile): mọi tùy chọn của `wdio.conf.ts`
- [Bắt đầu](/docs/gettingstarted): thiết lập dự án bằng trình hướng dẫn
- [Giao diện REPL](/docs/repl): gỡ lỗi các lệnh một cách tương tác
- [wdio session](/docs/session): điều khiển trình duyệt từ shell hoặc một agent