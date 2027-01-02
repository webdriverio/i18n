---
id: vitest-framework
title: Framework Vitest
description: "Chạy các spec Vitest với WDIO testrunner: cấu hình framework 'vitest' và vitestOpts, chia sẻ thiết lập bằng globalSetup và setupFiles, đồng thời sử dụng fixtures, test đồng thời, mock, snapshot và retry."
---

Sử dụng framework Vitest (`framework: 'vitest'`) khi bạn muốn dùng API kiểm thử của Vitest trong các spec WebdriverIO, đặc biệt là [fixtures](pageobjects#page-objects-as-fixtures) với `test.extend` và `test.concurrent`. Vitest lên lịch chạy các test, vì vậy testrunner không khởi động worker WDIO nào. Mocha vẫn là lựa chọn mặc định cho hầu hết các dự án, xem [Frameworks](frameworks).

## Cài đặt {#installation}

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner @wdio/junit-reporter vitest --save-dev
```

`vitest` là một peer dependency, vì vậy dự án của bạn và adapter dùng chung một bản sao. `expect-webdriverio` được cài đặt cùng với adapter. `npm init wdio` cung cấp tùy chọn Vitest cho các dự án E2E web và mobile mới, và `npx wdio install framework vitest` thiết lập nó trong một dự án hiện có.

## Cấu hình {#configuration}

Cấu hình dưới đây thiết lập mọi tùy chọn mà hướng dẫn này đề cập đến.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    framework: 'vitest',
    specs: ['./test/specs/**/*.spec.ts'],
    baseUrl: 'https://the-internet.herokuapp.com',
    maxInstances: 2,
    bail: 1,
    capabilities: [{
        browserName: 'chrome',
        webSocketUrl: true,
        'wdio:experimentalBiDiCommands': true,
        'goog:chromeOptions': { args: ['--headless=new'] }
    }],
    reporters: [['junit', { outputDir: './results' }]],
    vitestOpts: {
        parallelMode: 'contexts',
        maxParallelContexts: 4,
        globalSetup: ['./global-setup.ts'],
        setupFiles: ['./setup.ts'],
        retry: 2,
        testTimeout: 60_000,
        hookTimeout: 120_000,
        sequence: { shuffle: true, seed: 42 },
        reporters: ['default', ['junit', { outputFile: './results/vitest-junit.xml' }]]
    },
    before: async function () {
        await browser.setWindowSize(1280, 800)
    }
}
```

`vitestOpts` nhận các tùy chọn `test` của Vitest, ngoại trừ hai tùy chọn mà framework tự đọc:

- `parallelMode`: chạy các test `test.concurrent` cùng lúc, mỗi test trong browsing context riêng. Yêu cầu một phiên WebDriver BiDi. Chọn `'userContexts'` khi các test đăng nhập hoặc thay đổi cookie, vì nó cung cấp cho mỗi test một vùng lưu trữ riêng.
- `maxParallelContexts`: giới hạn số lượng test đồng thời chạy cùng lúc. Ánh xạ tới `maxConcurrency` của Vitest. Mặc định: `os.cpus().length`.

Framework luôn tự thiết lập `include` (từ `specs` của WDIO) và `pool`, vì vậy các giá trị cho chúng trong `vitestOpts` không có tác dụng.

`bail` ở cấp cao nhất thiết lập `bail` của Vitest, và `maxInstances` (hoặc `wdio:maxInstances` cho từng capability) thiết lập `maxWorkers` của Vitest. Các reporter WDIO trong `reporters` nhận kết quả, trong khi `vitestOpts.reporters` cấu hình đầu ra riêng của Vitest, xem [Reporters](#reporters).

Chạy nó như bất kỳ dự án WDIO nào khác:

```sh
npx wdio run wdio.conf.ts
```

## Globals và TypeScript {#globals-and-typescript}

Các global của Vitest được bật khi chạy. `browser`, `driver`, `$`, `$$` và `expect` cũng là global, vì vậy các spec không cần import chúng. `waitforTimeout` và `waitforInterval` từ cấu hình thiết lập giá trị mặc định cho các lần chờ của `expect`.

Import `describe`, `test` và các hook từ `vitest` để TypeScript biết kiểu của chúng.

`expect` global là [thư viện assertion](assertion) của WebdriverIO (`expect-webdriverio`), thay thế `expect` của chính Vitest. Đừng bao giờ `import { expect } from 'vitest'`: `expect` đó không có các matcher của WebdriverIO như `toBeDisplayed`. Đối với các matcher của Vitest như snapshot, hãy dùng `expect` từ test context, xem [Snapshots](#snapshots).

Mỗi capability trở thành một project Vitest, được đặt tên `<browserName>-<index>`, ví dụ `chrome-0`. Mỗi file spec mở phiên trình duyệt riêng trong `beforeAll` và đóng nó trong `afterAll`.

Đối với TypeScript, thêm `@wdio/globals/types` và `@wdio/vitest-framework` vào `types` để các global và `vitestOpts` có kiểu:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

## Thiết lập toàn cục {#global-setup}

`vitestOpts.globalSetup` chạy một lần cho mỗi lần `wdio run` trong tiến trình chính của Vitest, không phải một lần cho mỗi capability. Ở đó không có phiên trình duyệt nào, vì vậy `browser` là undefined. Hãy dùng nó cho việc thiết lập API hoặc dữ liệu.
Truyền giá trị cho các spec bằng `project.provide(key, value)` trong file thiết lập và `inject(key)` từ `vitest` trong spec:

```ts title="global-setup.ts"
import type { TestProject } from 'vitest/node'

declare module 'vitest' {
    export interface ProvidedContext {
        testUser: { name: string, password: string }
    }
}

export default async function setup (project: TestProject) {
    project.provide('testUser', { name: `user-${Date.now()}`, password: 'SuperSecret!' })
}
```

```ts title="test/specs/login.spec.ts"
import { inject, test } from 'vitest'

test('logs in with the provided user', async ({ expect }) => {
    await browser.url('/login')
    expect(inject('testUser').name).toMatch(/^user-/)
})
```

Phần mở rộng `ProvidedContext` chỉ cung cấp kiểu cho `inject()` khi `global-setup.ts` là một phần của chương trình trong `tsconfig.json` của bạn.

Các hook WDIO `onPrepare` và `onComplete` là giải pháp thay thế khi bạn cần cấu hình WDIO hoặc các service của launcher. Chúng chạy một lần trong launcher. Các thay đổi đối với cấu hình cấp cao nhất được thực hiện trong `onPrepare` không đến được các spec, vì mỗi worker Vitest phân tích lại file cấu hình. Các thay đổi đối với capabilities thì có đến được.

## Hook toàn cục và file thiết lập {#global-hooks-and-setup-files}

Các hook WDIO trong `wdio.conf.ts` chạy trong worker Vitest: `beforeSession`, `before`, `beforeTest`, `afterTest`, `beforeCommand`, `afterCommand`, `after` và `afterSession`. `beforeSession`, `before`, `after` và `afterSession` chạy một lần cho mỗi file spec, `beforeTest` và `afterTest` một lần cho mỗi test. Các hook của launcher `onPrepare` và `onComplete` chạy một lần cho mỗi lần chạy.

Các hook sau không chạy: `beforeSuite`, `afterSuite`, `beforeHook`, `afterHook`, `beforeAssertion`, `afterAssertion`, `onWorkerStart` và `onWorkerEnd`.

Đối với code cần chạy quanh mỗi test của mọi spec, hãy dùng file thiết lập. `vitestOpts.setupFiles` chạy một lần cho mỗi file spec trước các test của nó. Đăng ký các hook `beforeEach` hoặc `afterEach` gốc ở đó, và chúng sẽ áp dụng cho mọi spec. Ví dụ này chụp ảnh màn hình khi một test thất bại:

```ts title="setup.ts"
import { mkdirSync } from 'node:fs'
import { beforeEach, onTestFailed } from 'vitest'

beforeEach(({ task }) => {
    onTestFailed(async () => {
        mkdirSync('./results', { recursive: true })
        await browser.saveScreenshot(`./results/${task.fullTestName.replace(/\W+/g, '_')}.png`)
    })
})
```

`onTestFailed` chỉ đăng ký handler cho test hiện tại, vì vậy nó vẫn đúng khi các test chạy đồng thời. Hãy destructure đối số context của hook (`({ task })`), không dùng tham số thông thường: khi một spec sử dụng `test.extend`, Vitest từ chối các hook có đối số đầu tiên không phải là object pattern với lỗi `FixtureParseError`.

## Fixtures {#fixtures}

Fixtures của Vitest, được định nghĩa bằng `test.extend`, cung cấp cho mỗi test một page object mà nó khai báo trong chữ ký của mình. Một fixture phạm vi file (`{ scope: 'file' }`) thay vào đó chạy một lần cho mỗi file spec. Đối số đầu tiên của fixture phải được destructure, ngay cả khi nó không dùng fixture nào khác:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

export const test = base.extend<{ browserName: string }>({
    // Vitest yêu cầu đối số đầu tiên phải được destructure
    // eslint-disable-next-line no-empty-pattern
    browserName: [async ({}, use) => {
        await use(browser.capabilities.browserName)
    }, { scope: 'file' }]
})
```

Các page object phạm vi test hoạt động theo cách tương tự. Fixtures cũng chạy bên trong các test `test.concurrent`, vì vậy các lệnh của chúng nhắm vào cửa sổ của test đó. Phần [page objects dưới dạng fixtures](pageobjects#page-objects-as-fixtures) có một ví dụ đầy đủ với đăng nhập và đăng xuất.

## Test đồng thời {#concurrent-tests}

`describe.concurrent` và `test.concurrent` chạy các test của một file spec cùng lúc, mỗi test trong cửa sổ trình duyệt riêng. Chúng cần `vitestOpts.parallelMode` và một phiên WebDriver BiDi (`webSocketUrl: true`) với capability `'wdio:experimentalBiDiCommands': true`. Xem [Test song song trong một file spec](ParallelTests.md) để biết những gì thay đổi trong các lệnh element.

```ts title="test/specs/checkout.spec.ts"
import { describe, test } from 'vitest'

describe.concurrent('checkout', () => {
    test('guest', async () => {
        await browser.url('/checkout')
        await expect($('h1')).toHaveText('Checkout')
    })

    test('member', async () => {
        await browser.url('/checkout?member=1')
        await expect($('h1')).toHaveText('Checkout')
    })
})
```

Nếu không có `parallelMode`, lần chạy sẽ thất bại với lỗi này:

```
test.concurrent needs vitestOpts.parallelMode ('contexts' | 'userContexts'): concurrent tests would share one window
```

Nếu không có capability, nó thất bại với:

```
test.concurrent with vitestOpts.parallelMode needs the 'wdio:experimentalBiDiCommands': true capability, so commands run in the window of their test
```

## Test dạng bảng {#table-tests}

`test.for` truyền mỗi trường hợp làm đối số đầu tiên và test context làm đối số thứ hai, vì vậy bạn có thể dùng `expect` của context ở đó:

```ts title="test/specs/search.spec.ts"
import { describe, test } from 'vitest'

test.for(['webdriver', 'vitest'])('searches for %s', async (term, { expect }) => {
    await browser.url(`/search?q=${term}`)
    expect(await $('h1').getText()).toContain(term)
})

describe.each([
    { term: 'webdriver', expected: 'WebdriverIO' },
    { term: 'vitest', expected: 'Vitest' }
])('search for $term', ({ term, expected }) => {
    test('shows the result', async () => {
        await browser.url(`/search?q=${term}`)
        await expect($('h1')).toHaveText(expected, { containing: true })
    })
})
```

`test.each` hoạt động giống như `describe.each` nhưng cho từng test đơn lẻ.

## Retry {#retries}

`vitestOpts.retry` chạy lại mọi test thất bại. Một test có thể tự đặt số lần của nó làm đối số thứ hai, và `test.fails` pass khi test ném ra lỗi:

```ts title="test/specs/report.spec.ts"
import { test } from 'vitest'

test('loads the report', { retry: 2 }, async () => {
    await browser.url('/report')
    await expect($('#report')).toBeDisplayed()
})

test.fails('keeps the legacy banner hidden', async () => {
    await browser.url('/')
    await expect($('#legacy-banner')).toBeDisplayed()
})
```

Mọi lần thử đều được báo cáo tới các reporter WDIO: các lần thử thất bại dưới dạng retry, lần thử cuối cùng là kết quả. `specFileRetries` bị bỏ qua, hãy dùng `vitestOpts.retry` thay thế.

## Sharding và lọc {#sharding-and-filtering}

`wdio run --shard=1/2` được xử lý bởi launcher WDIO. Nó chia các file spec giữa các shard, và một shard không có file spec nào sẽ thoát mà không khởi động Vitest:

```sh
npx wdio run wdio.conf.ts --shard=1/2
```

`vitestOpts.shard` nhận chuỗi shard của Vitest, ví dụ `'1/2'`, và được truyền cho Vitest, vốn tự shard các test:

```ts title="wdio.conf.ts"
vitestOpts: {
    shard: '1/2'
}
```

Đừng kết hợp cả hai. Launcher chia các file spec trước, sau đó Vitest lại chia chúng một lần nữa bên trong mỗi shard, vì vậy sự kết hợp này shard hai lần và mỗi shard chỉ chạy một phần các spec của nó.

`--spec` và `exclude` chọn các file spec, như trong các framework khác. `wdio run` không có tùy chọn `--grep`, vì vậy để chỉ chạy các test có tên khớp, hãy dùng `vitestOpts.testNamePattern`:

```ts title="wdio.conf.ts"
vitestOpts: {
    testNamePattern: /checkout/
}
```

Dùng `sequence.shuffle` cùng với `sequence.seed` trong `vitestOpts` để chạy các test theo thứ tự ngẫu nhiên mà bạn có thể tái tạo lại, như được minh họa trong ví dụ [cấu hình](#configuration).

## Mocking {#mocking}

API mocking của Vitest hoạt động trong worker Vitest, vì vậy nó mock code Node của bạn, chẳng hạn như một module helper, và spy các lệnh trình duyệt:

```ts title="test/specs/mocking.spec.ts"
import { afterEach, describe, test, vi } from 'vitest'

import { formatPrice } from '../helpers/price.js'

vi.mock('../helpers/price.js', () => ({
    formatPrice: vi.fn(() => 'mocked price')
}))

describe('mocking', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    test('replaces a helper', async ({ expect }) => {
        expect(formatPrice(10)).toBe('mocked price')
    })

    test('spies on a browser command', async ({ expect }) => {
        const getTitle = vi.spyOn(browser, 'getTitle')
        await browser.url('/')
        await browser.getTitle()
        expect(getTitle).toHaveBeenCalledTimes(1)
    })
})
```

`vi.useFakeTimers()` chỉ giả lập các timer của worker Node, không phải đồng hồ của trình duyệt. Để điều khiển thời gian trong trang, hãy dùng `browser.emulate('clock')`.

## Snapshots {#snapshots}

`expect` global là thư viện assertion của WebdriverIO, vốn không có matcher snapshot. Hãy dùng `expect` từ test context cho `toMatchSnapshot` và `toMatchInlineSnapshot`. `expect` của context không có các matcher của WebdriverIO như `toBeDisplayed`, vì vậy hãy trích xuất văn bản trước:

```ts title="test/specs/todo.spec.ts"
import { test } from 'vitest'

test('matches the todo list', async ({ expect }) => {
    await browser.url('/todo')
    const items = await $$('#todo-list li').map((item) => item.getText())
    expect(items).toMatchSnapshot()
})
```

## Bỏ qua test {#skipping-tests}

Bỏ qua một test khi chạy bằng `ctx.skip(condition, note)`, lệnh này dừng test khi điều kiện là true:

```ts title="test/specs/banner.spec.ts"
import { test } from 'vitest'

test('shows the cookie banner', async (context) => {
    context.skip(browser.capabilities.browserName !== 'chrome', 'Chrome only')
    await browser.url('/')
    await expect($('#cookie-banner')).toBeDisplayed()
})
```

`test.skipIf` quyết định tại thời điểm thu thập, vì vậy chỉ dùng nó cho các giá trị tồn tại trước khi phiên bắt đầu, chẳng hạn như `process.env`. Một `test.skipIf(browser...)` sẽ thất bại khi thu thập với lỗi `ReferenceError: browser is not defined`, vì `browser` được thiết lập trong `beforeAll`.

## Reporters {#reporters}

- Các reporter file của WDIO trong `reporters`, chẳng hạn như `junit`, `allure`, `json` và `html`, nhận kết quả.
- Các reporter console `spec`, `dot` và `concise` bị bỏ qua, vì Vitest quản lý đầu ra console. Thiết lập `vitestOpts.reporters` để thay đổi nó.
- `vitestOpts.reporters` chấp nhận các reporter riêng của Vitest, chẳng hạn như `'junit'` hoặc `'json'`. Reporter `html` của Vitest cần cài đặt `@vitest/ui`.
- `ctx.annotate` và các tag của test chỉ đến được các reporter của Vitest.

## Chạy bằng lập trình {#running-programmatically}

`Launcher.run()` trả về exit code. Giống như các framework khác, nó không thiết lập `process.exitCode`, vì vậy bạn hãy tự truyền code cho `process.exit`:

```ts title="run.ts"
import { Launcher } from '@wdio/cli'

const wdio = new Launcher('./wdio.conf.ts')
const exitCode = await wdio.run()
process.exit(exitCode)
```

## Hạn chế {#limitations}

[README của package](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-vitest-framework/README.md) liệt kê mọi hạn chế. Những hạn chế phổ biến nhất:

- Capabilities multi-remote chưa được hỗ trợ.
- `expect.poll` không khả dụng, vì `expect` global đến từ `expect-webdriverio`.
- Các lệnh WebDriver không được báo cáo tới các reporter WDIO, vì vậy Allure không hiển thị các bước WebDriver và không có ảnh chụp màn hình tự động.
- `--watch`, `--repeat` và `wdio:specs` hoặc `wdio:exclude` cho từng capability không được hỗ trợ. Testrunner sẽ dừng với một lỗi thay vì bỏ qua chúng.