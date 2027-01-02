---
id: customreporter
title: Reporter Tùy chỉnh
description: "Xây dựng reporter tùy chỉnh cho WDIO testrunner dựa trên @wdio/reporter, xử lý các sự kiện của runner và xuất bản lên NPM."
---

Bạn có thể viết reporter tùy chỉnh của riêng mình cho WDIO test runner, phù hợp với nhu cầu của bạn. Và điều đó rất dễ dàng!

Tất cả những gì bạn cần làm là tạo một node module kế thừa từ package `@wdio/reporter`, để nó có thể nhận các thông điệp từ bài kiểm thử.

Thiết lập cơ bản sẽ trông như sau:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    constructor(options) {
        /*
         * mặc định cho reporter ghi vào output stream
         */
        options = Object.assign(options, { stdout: true })
        super(options)
    }

    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

Để sử dụng reporter này, bạn chỉ cần gán nó vào thuộc tính `reporter` trong cấu hình của bạn.


File `wdio.conf.js` của bạn sẽ trông như sau:

```js
import CustomReporter from './reporter/my.custom.reporter'

export const config = {
    // ...
    reporters: [
        /**
         * sử dụng class reporter đã import
         */
        [CustomReporter, {
            someOption: 'foobar'
        }],
        /**
         * sử dụng đường dẫn tuyệt đối tới reporter
         */
        ['/path/to/reporter.js', {
            someOption: 'foobar'
        }]
    ],
    // ...
}
```

Bạn cũng có thể xuất bản reporter lên NPM để mọi người có thể sử dụng. Hãy đặt tên package giống như các reporter khác là `wdio-<reportername>-reporter`, và gắn thẻ với các từ khóa như `wdio` hoặc `wdio-reporter`.

## Event Handler {#event-handler}

Bạn có thể đăng ký event handler cho một số sự kiện được kích hoạt trong quá trình kiểm thử. Tất cả các handler sau đây sẽ nhận được payload chứa thông tin hữu ích về trạng thái và tiến trình hiện tại.

Cấu trúc của các đối tượng payload này phụ thuộc vào sự kiện và được thống nhất giữa các framework (Mocha, Jasmine, Cucumber và Vitest). Một khi bạn đã triển khai một reporter tùy chỉnh, nó sẽ hoạt động với tất cả các framework.

Danh sách sau đây chứa tất cả các phương thức có thể có mà bạn có thể thêm vào class reporter của mình:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onRunnerStart() {}
    onBeforeCommand() {}
    onAfterCommand() {}
    onSuiteStart() {}
    onHookStart() {}
    onHookEnd() {}
    onTestStart() {}
    onTestPass() {}
    onTestFail() {}
    onTestRetry() {}
    onTestSkip() {}
    onTestPending() {}
    onTestEnd() {}
    onContextEnd() {} // thử nghiệm, xem "Reporter và kiểm thử song song"
    onSuiteRetry() {}
    onUnitStart() {} // thử nghiệm, xem unit API
    onUnitRetry() {} // thử nghiệm, xem unit API
    onUnitEnd() {} // thử nghiệm, xem unit API
    onSuiteEnd() {}
    onRunnerEnd() {}
}
```

Tên các phương thức đã khá tự giải thích.

Sau `onTestPass`, `onTestFail`, `onTestSkip` hoặc `onTestPending`, mọi framework đều gọi `onTestEnd` cho cùng một test: Cucumber cũng vậy, cho mỗi step (hoặc mỗi scenario với `scenarioLevelReporter`). Khi một test được chạy lại (retry), lần thử thất bại của nó kết thúc bằng `onTestRetry` và không nhận `onTestEnd`. Với Cucumber ở cấp step, scenario sẽ được chạy lại: step thất bại nhận `onTestRetry` thay vì `onTestFail`, mọi step của lần thử thất bại kết thúc bằng `onTestEnd` như bình thường, và `onSuiteRetry` bắt đầu lần thử tiếp theo và loại bỏ các step của lần thử thất bại khỏi `this.counts` (`this.counts.hooks` giữ các hook của mọi lần thử, giống như khi retry trong Mocha). `onSuiteRetry` thấy `suite.retries` mới cùng các test và hook của lần thử thất bại; lớp cơ sở sẽ xóa chúng sau đó. Hãy hoàn tất công việc của bạn cho một test trong `onTestEnd`, không phải trong các phương thức kết quả. Một `BeforeAll` hoặc `AfterAll` của Cucumber chạy một lần, bên ngoài mọi scenario: nó đến dưới dạng `onHookStart` khi bắt đầu và `onHookEnd` khi kết thúc (kèm `error` khi thất bại), nằm dưới suite của feature, với `hookKind` là `beforeAll` / `afterAll` và `hookSuiteUid` được đặt bằng uid của feature. Hook thành công cũng được gửi, nên các lệnh và log trong thân của nó thuộc về nó. Các hook `beforeFeature` / `afterFeature` của chính WebdriverIO không gửi sự kiện hook nào.

Để in ra thứ gì đó tại một sự kiện nhất định, hãy sử dụng phương thức `this.write(...)`, được cung cấp bởi class cha `WDIOReporter`. Nó sẽ stream nội dung tới `stdout` hoặc tới một file log (tùy thuộc vào các tùy chọn của reporter).

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

Lưu ý rằng bạn không thể trì hoãn việc thực thi test theo bất kỳ cách nào.

Tất cả các event handler nên thực thi các routine đồng bộ (nếu không bạn sẽ gặp phải race condition).

Hãy nhớ xem qua [phần ví dụ](https://github.com/webdriverio/webdriverio/tree/main/examples/wdio), nơi bạn có thể tìm thấy một ví dụ reporter tùy chỉnh in ra tên sự kiện cho mỗi sự kiện.

Nếu bạn đã triển khai một reporter tùy chỉnh có thể hữu ích cho cộng đồng, đừng ngần ngại tạo một Pull Request để chúng tôi có thể công bố reporter đó cho mọi người!

Ngoài ra, nếu bạn chạy WDIO testrunner thông qua giao diện `Launcher`, bạn không thể áp dụng một reporter tùy chỉnh dưới dạng hàm như sau:

```js
import Launcher from '@wdio/cli'

import CustomReporter from './reporter/my.custom.reporter'

const launcher = new Launcher('/path/to/config.file.js', {
    // điều này sẽ KHÔNG hoạt động, vì CustomReporter không thể serialize
    reporters: ['dot', CustomReporter]
})
```

## Reporter và kiểm thử song song {#reporters-and-parallel-tests}

Với [kiểm thử song song trong một spec file](./ParallelTests.md), các test của một spec file chồng chéo lên nhau: `onTestStart` của một test có thể đến trước `onTestEnd` của test khác, và các lệnh của những test khác nhau đan xen. `WDIOReporter` xử lý điều này cho bạn. Ở chế độ song song, các sự kiện của framework mang thêm hai trường:

- `parentUid` trên `suite:start`, `hook:start` và `test:start`: uid của suite sở hữu (`null` với suite cấp cao nhất). Reporter thêm suite, hook hoặc test vào suite đó, không phải vào suite bắt đầu gần nhất.
- `contextId` trên các sự kiện test và lệnh: browsing context của test. Reporter thêm output của lệnh vào test đã chạy trong context đó. Với Vitest, tất cả các test của một spec file có test chạy đồng thời (`test.concurrent`, `describe.concurrent`) đều có `contextId`: id của test Vitest, không phải browsing context.

Các stats của test, hook và suite giữ lại các trường này khi sự kiện có chúng: trong `onTestEnd(test)`, `test.contextId` là browsing context của test và `test.parentUid` là uid của suite chứa nó. Khi không ở chế độ song song, các stats không có những thuộc tính này.

Vì vậy, các cây `suites`, `tests` và `hooks` của reporter là chính xác. Nếu reporter của bạn giữ trạng thái riêng, hãy dùng `uid` của test hoặc suite làm khóa thay vì theo dõi một test hiện tại duy nhất.

Output đến mà không có sự kiện, chẳng hạn như console output hoặc một sự kiện `process.emit` tùy chỉnh, không có `uid`. Gọi `this.getContextTest()` để lấy test có browsing context đã ghi ra nó. Ở chế độ song song, nó trả về test bắt đầu gần nhất trong context đó, kể cả sau `test:end` của nó, khi các hook `afterEach` và `after` chạy, và trả về `undefined` khi chưa có test nào bắt đầu trong context đó hoặc sau `context:end` của nó; khi không ở chế độ song song, nó trả về test bắt đầu gần nhất. Các hook `before()` của một test song song chạy trước `test:start` của nó, nên chưa có test nào sở hữu context; `this.getContextId()` trả về context id thô, vốn giữ nguyên trong suốt test.

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestStart(test) {
        this.write(`start ${test.uid} ${test.title}\n`)
    }
    onTestEnd(test) {
        this.write(`end   ${test.uid} ${test.state}\n`)
    }
}
```

Một số framework tính lỗi của một hook thất bại một lần, như là lỗi của một test. Vitest làm điều này với `beforeEach` và `afterEach`: test thất bại với lỗi của hook. Hook như vậy có `hook.failedTestUid`, là uid của test đó, và test cũng có lỗi đó (trong `test.errors`, bên cạnh lỗi riêng của nó, khi thân test cũng thất bại). Hãy hiển thị hook là thất bại, nhưng không tính nó là thêm một lỗi nữa. Các hook của một lần thử mà Vitest chạy lại (`retry`) cũng có `hook.retried === true`; lỗi của lần thử đó nằm trên `test:retry` của nó (`onTestRetry`), và test stats của nó có `test.retried === true` (với mọi framework). Để đếm lỗi, hãy dùng helper `hookCountsAsFailure(hook)` từ `@wdio/reporter` và bỏ qua các test có `test.retried`, để reporter của bạn tuân theo cùng quy tắc với các reporter của WebdriverIO:

```js
import WDIOReporter, { hookCountsAsFailure } from '@wdio/reporter'

export default class CountingReporter extends WDIOReporter {
    failures = 0
    onHookEnd(hook) {
        if (hookCountsAsFailure(hook)) {
            this.failures++
        }
    }
    onTestFail(test) {
        this.failures++
    }
    onTestRetry() {
        // một lần thử được chạy lại không được tính: test:retry của nó đến thay cho test:fail
    }
}
```

`failedTestUid`, `retried` và `hookCountsAsFailure` đang ở giai đoạn thử nghiệm.

Các hook `afterEach` và `after` của một test song song chạy sau `test:end` của nó. Để biết khi nào một context hoàn tất, hãy dùng `onContextEnd(payload)`. Nó được gọi sau hook cuối cùng của test (với Cucumber: sau các hook `After` của lần thử cuối cùng của scenario), và context không gửi thêm sự kiện nào sau đó. Payload có `cid`, `specs`, `uid` (test cuối cùng của context; với một scenario Cucumber không có step, là scenario đó) và `contextId`. Hãy đóng hoặc ghi ra những gì reporter của bạn giữ cho context đó tại đây.

:::warning Thử nghiệm

`context:end` và `onContextEnd` đang ở giai đoạn thử nghiệm: hiện tại chỉ `parallelMode` của Mocha và Cucumber cùng các test đồng thời của Vitest gửi chúng, và tên cũng như payload có thể thay đổi.

:::

### Unit {#units}

Một unit là một test hoặc scenario cùng với tất cả các lần thử của nó. Ở chế độ song song, một unit là một browsing context, từ sự kiện đầu tiên của nó đến `context:end`. Trong lần chạy tuần tự, một unit là một test, hoặc một scenario Cucumber (ở cấp step, là suite của scenario). Unit là khóa để dùng cho trạng thái theo từng test của một reporter, ở cả hai chế độ.

Một `ReporterUnit` có các trường sau:

| Trường | Mô tả |
|-------|-------------|
| `contextId` | Browsing context của một unit song song. `undefined` trong lần chạy tuần tự. |
| `stats` | Scenario (Cucumber cấp step) hoặc test. `undefined` trước khi nó bắt đầu, ví dụ trong một hook `before all` của Mocha `parallelMode` (unit của nó mở tại `hook:start`). |
| `test` | Test hoặc step bắt đầu gần nhất trong unit. |
| `attempt` | `0` cho lần thử đầu tiên. Nó thay đổi khi bắt đầu lần thử tiếp theo: tại `test:start` tiếp theo, hoặc tại `suite:retry` với một scenario Cucumber ở cấp step. |
| `ended` | `true` kể từ `onUnitEnd` trở đi. |

Reporter gọi các phương thức sau. Bên trong chúng, `getContextUnit()`, `unitState()` và `attemptState()` dùng unit của sự kiện:

- `onUnitStart(unit)`: tại sự kiện đầu tiên của một context song song (một `test:start`, một `test:pending` hoặc một `suite:start` của scenario trong một context đã kết thúc sẽ bắt đầu một unit mới), hoặc tại một test hoặc scenario tuần tự.
- `onUnitRetry(unit)`: một lần thử thất bại và được chạy lại (`test:retry`, `suite:retry`). Nó đến trước khi lớp cơ sở xóa stats của lần thử.
- `onUnitEnd(unit)`: tại `context:end`. Trong lần chạy tuần tự, sau các hook `afterEach` của test (tại sự kiện hook, test hoặc suite tiếp theo), hoặc tại `suite:end` của scenario. Một test không có `test:end` kết thúc khi unit tiếp theo bắt đầu hoặc khi suite của nó kết thúc. Nếu không, unit kết thúc tại `runner:end`. `onUnitEnd` đến sau `onContextEnd` và sau `onSuiteEnd` của scenario, nên các phương thức này vẫn thấy unit đang mở. Tại bất kỳ sự kiện nào khác kết thúc unit (hook, test hoặc suite tiếp theo, `runner:end`), nó đến trước phương thức `on*` của sự kiện đó.

Dùng các phương thức sau để tìm unit và giữ trạng thái cho nó:

- `this.getContextUnit(contextId?)`: unit của bên gọi. Trong một phương thức `on*`, đây là unit của sự kiện. Nếu không, đó là unit của context song song của bên gọi, hoặc unit tuần tự. Với `contextId`, đó là unit cuối cùng của context đó. Các unit và trạng thái của chúng tồn tại suốt vòng đời của reporter, kể cả sau `runner:end`. Nó trả về `undefined` với các sự kiện runner, sự kiện suite (trừ scenario Cucumber), một hook `beforeAll` / `afterAll` có `hookKind` và không có context, và với code nằm ngoài mọi context sau context song song đầu tiên.
- `this.unitOf(stats)`: unit của stats của một suite, hook hoặc test.
- `this.unitState(key, init, target?)`: trạng thái của reporter của bạn cho unit. `init(unit)` chạy ở lần gọi đầu tiên, và cùng giá trị đó được trả về sau đó. Nó trả về `undefined` khi không có unit. `target` là một context id hoặc một unit.
- `this.attemptState(key, init, target?)`: giống `unitState`, nhưng mới cho mỗi lần thử của unit.

Trong một phương thức `on*` bất đồng bộ, unit của sự kiện chỉ được biết trước lệnh `await` đầu tiên. Hãy giữ nó lại (`const unit = this.unitOf(test)`) và truyền nó cho `unitState()` / `attemptState()` sau `await`:

```ts
async onTestEnd(test: TestStats) {
    const unit = this.unitOf(test)
    await this.upload(test)
    this.unitState('uploads', () => [] as string[], unit)?.push(test.title)
}
```

Reporter này giữ các dòng của mỗi test trong `unitState` và in chúng ra tại `onUnitEnd`, kể cả khi các test chạy cùng lúc:

```ts
import WDIOReporter, { type ReporterUnit, type TestStats } from '@wdio/reporter'

export default class PerTestReporter extends WDIOReporter {
    #lines = (unit: ReporterUnit) => this.unitState('lines', () => [] as string[], unit)!

    onTestEnd(test: TestStats) {
        const unit = this.unitOf(test)
        if (unit) {
            this.#lines(unit).push(`${test.state} ${test.title}`)
        }
    }

    onUnitEnd(unit: ReporterUnit) {
        const lines = this.#lines(unit)
        this.write(`${unit.stats?.title} (attempt ${unit.attempt})\n  ${lines.join('\n  ')}\n`)
    }
}
```

### Helper cho cây {#tree-helpers}

Reporter giữ suite của mỗi đối tượng stats. Dùng các phương thức sau để đọc cây mà không cần tự quản lý:

- `this.parentOf(stats)`: suite chứa stats của suite, hook hoặc test. `undefined` với một đối tượng stats nằm dưới root suite.
- `this.pathOf(stats)`: các suite phía trên stats, ngoài cùng trước, không bao gồm root suite.
- `this.depthOf(stats)`: số lượng các suite này.

### Chủ sở hữu của một log và một lệnh {#owner-of-a-log-and-a-command}

Với một log không có sự kiện, `getContextTest()` không phải lúc nào cũng trả về chủ sở hữu của nó. Trong một hook, nó có thể trả về `undefined` hoặc test bắt đầu gần nhất. Gọi `this.getContextOwner()` để lấy stats sở hữu output của bên gọi: test của context song song của nó, nếu không thì hook đang mở của context đó (trước test của nó, và sau một `suite:retry` cho đến khi lần thử tiếp theo bắt đầu một step), nếu không thì hook `beforeAll` / `afterAll` đang mở có `hookKind` và không có context, nếu không thì trong một scenario Cucumber tuần tự trước step đầu tiên của nó là hook đang mở (có `hookKind`) của scenario đó. Nếu không có context trong lần chạy song song và không có test song song nào đang chạy, chủ sở hữu là test cuối cùng của unit mở gần nhất, không phải test bắt đầu gần nhất. Trong mọi trường hợp khác, nó giống như `getContextTest()`. Hành vi của `getContextTest()` và `getContextId()` không thay đổi.

### Hook {#hooks}

Các framework có thể gửi các trường sau trên một hook. Một framework không gửi `hookKind` sẽ giữ các quy tắc chủ sở hữu cũ của reporter, vốn dựa trên tiêu đề của hook. Nếu bạn viết adapter cho một framework, hãy gửi `hookKind` để có các quy tắc mới.

- `hook.hookKind`: `'beforeAll'`, `'beforeEach'`, `'afterEach'`, `'afterAll'`, `'beforeStep'` hoặc `'afterStep'`.
- `hook.hookSuiteUid`: uid của suite khai báo một hook `beforeAll` / `afterAll`.
- `this.hookOwner(hook)`: chủ sở hữu của một hook (`ReporterUnit | SuiteStats | undefined`). Đây là unit của nó, hoặc `undefined` khi hook không có unit. Với một hook `beforeAll` / `afterAll` có `hookKind` và không có context, đó là suite (`hookSuiteUid`, nếu không thì `parentOf(hook)`). Khi hook đó là hook của root suite (ví dụ một `before` ở root của Mocha), nó cũng là `undefined`.
- `isContextlessAllHook(hook)` (một export của `@wdio/reporter`): `true` với một hook `beforeAll` / `afterAll` có `hookKind` và không có context. Hook như vậy thuộc về suite của nó, không thuộc về một unit.
- `this.isFeatureHook(hook)`: `true` với một hook của feature Cucumber (`BeforeAll` / `AfterAll`): suite của hook là một `feature`.
- `hook.output`: các lệnh của một hook `beforeAll` / `afterAll` có `hookKind` và không có context, của một hook của context song song chạy trước test của nó, và của một hook có `hookKind` của scenario Cucumber tuần tự trước step đầu tiên của nó (một `Before`). Mảng này tồn tại sau lệnh đầu tiên.
- `suite.isRoot`: `true` chỉ với root suite của reporter (`this.currentSuites[0]`). Nó chứa các test và hook không nằm trong suite nào, ví dụ một `it()` hoặc `before()` của Mocha không có `describe()`. Nó không nhận `suite:start`. Hãy dùng trường này, không phải tiêu đề `(root)`, để tìm nó.
- `test.file`: đường dẫn của spec file của test (file feature với Cucumber), khi framework gửi nó (Mocha, Jasmine, Cucumber và Vitest có gửi). Với các spec file được nhóm, mỗi test Mocha nằm ngoài mọi `describe()` có spec file riêng. Một test Jasmine nằm ngoài mọi `describe()` không có file.
- `hookStats.state`: reporter cơ sở đặt `'failed'` khi hook thất bại, hoặc `'skipped'` khi framework bỏ qua hook (Mocha `this.skip()`, kết quả hook Cucumber `SKIPPED`). Hook thành công giữ `undefined`. Một reporter có thể tự đặt `'passed'` trên stats của riêng nó (`AllureReporter` làm vậy). Mỗi reporter có `HookStats` riêng.

### Tên trình duyệt {#browser-name}

`runner.capabilities` là các capability của session (trong lần chạy multi-remote, là một map từ tên instance tới capability của chúng). Để hiển thị trình duyệt đã chạy, hãy dùng `getBrowserNames(runner.capabilities, runner.isMultiRemote)` (một export của `@wdio/reporter`). Nó trả về một tên cho mỗi session, theo thứ tự của các instance multi-remote: kết quả của `getBrowserName(caps)` (trình duyệt, nếu không thì ứng dụng Appium), nếu không thì tên thiết bị Appium. Một session không có những thông tin này sẽ không có mục nào. Nếu reporter của bạn có tùy chọn cho tên trình duyệt, hãy hiển thị tùy chọn đó khi người dùng đặt nó, nếu không thì hiển thị các tên này. Để đưa các capability vào tên file hoặc tên package, hãy dùng `sanitizeCaps(caps)`: nó trả về một chuỗi capability. Để lấy capability của mỗi session cùng tên instance multi-remote của nó, hãy dùng `getSessions(runner.capabilities, runner.isMultiRemote)`: nó trả về `{ name?, capabilities }[]` (`name` chỉ được đặt trong lần chạy multi-remote), gỡ bỏ `alwaysMatch`, và giữ một instance multi-remote không có capability với tên của nó và capability rỗng. Để hiển thị một session di động cùng thiết bị và nền tảng của nó, hãy dùng `getSessionNames(runner.capabilities, runner.isMultiRemote)`: nó thêm ` on <device> (<platform> <version>)` vào tên, ví dụ `MyApp.app on iPhone 17 (iOS 18.2)`, và giữ nguyên trình duyệt desktop.

`runner.specFileAttempt` là lần thử của spec file với `specFileRetries`: `0` cho lần đầu tiên. Một reporter lắng nghe trên `process` nên dùng phương thức protected `this.onProcess(event, handler)`: một process có thể tạo một reporter cho mỗi job, ví dụ với Vitest, và listener sẽ bị gỡ bỏ khi runner của reporter kết thúc. `@wdio/reporter` cũng export `knownFramework(name)` (framework của cấu hình runner), `specFilePath(file)` (đường dẫn của spec file, không có `file://`) và `relativeSpecFile(file)` (đường dẫn của nó tính từ thư mục làm việc).

:::warning Thử nghiệm

Unit API, `getBrowserNames`, `getSessionNames`, `getSessions`, `sanitizeCaps`, `specFileAttempt`, `onProcess`, `knownFramework`, `specFilePath` và `relativeSpecFile` đang ở giai đoạn thử nghiệm: `ReporterUnit`, `onUnitStart`, `onUnitRetry`, `onUnitEnd`, `getContextUnit`, `unitOf`, `unitState`, `attemptState`, `parentOf`, `pathOf`, `depthOf`, `getContextOwner`, `hookOwner`, `isContextlessAllHook`, `isFeatureHook`, `HookKind`, `hookKind`, `hookSuiteUid`, `hook.output`, `suite.isRoot`, `test.file`, `SuiteStats.clearAttempt()` và trạng thái `'skipped'` của một hook. Tên và kết quả có thể thay đổi.

:::

## Chờ đến khi `isSynchronised` {#wait-until-issynchronised}

Nếu reporter của bạn phải thực thi các thao tác bất đồng bộ để báo cáo dữ liệu (ví dụ: tải lên file log hoặc các tài nguyên khác), bạn có thể ghi đè phương thức `isSynchronised` trong reporter tùy chỉnh của mình để WebdriverIO runner chờ cho đến khi bạn đã xử lý xong mọi thứ. Một ví dụ về điều này có thể thấy trong [`@wdio/sumologic-reporter`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sumologic-reporter/src/index.ts):

```js
export default class SumoLogicReporter extends WDIOReporter {
    constructor (options) {
        // ...
        this.unsynced = []
        this.interval = setInterval(::this.sync, this.options.syncInterval)
        // ...
    }

    /**
     * ghi đè phương thức isSynchronised
     */
    get isSynchronised () {
        return this.unsynced.length === 0
    }

    /**
     * đồng bộ các file log
     */
    sync () {
        // ...
        request({
            method: 'POST',
            uri: this.options.sourceAddress,
            body: logLines
        }, (err, resp) => {
            // ...
            /**
             * xóa các log đã được truyền khỏi log bucket
             */
            this.unsynced.splice(0, MAX_LINES)
            // ...
        }
    }
}
```

Bằng cách này, runner sẽ chờ cho đến khi toàn bộ thông tin log được tải lên.

## Xuất bản Reporter lên NPM {#publish-reporter-on-npm}

Để giúp cộng đồng WebdriverIO dễ dàng sử dụng và khám phá reporter hơn, vui lòng tuân theo các khuyến nghị sau:

* Service nên sử dụng quy ước đặt tên này: `wdio-*-reporter`
* Sử dụng các từ khóa NPM: `wdio-plugin`, `wdio-reporter`
* Mục `main` nên `export` một instance của reporter
* Reporter ví dụ: [`@wdio/dot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-dot-reporter)

Tuân theo mẫu đặt tên được khuyến nghị cho phép thêm service theo tên:

```js
// Thêm wdio-custom-reporter
export const config = {
    // ...
    reporter: ['custom'],
    // ...
}
```

### Thêm Service đã xuất bản vào WDIO CLI và Tài liệu {#add-published-service-to-wdio-cli-and-docs}

Chúng tôi thực sự trân trọng mọi plugin mới có thể giúp người khác chạy test tốt hơn! Nếu bạn đã tạo một plugin như vậy, hãy cân nhắc thêm nó vào CLI và tài liệu của chúng tôi để nó dễ được tìm thấy hơn.

Vui lòng tạo một pull request với các thay đổi sau:

- thêm service của bạn vào danh sách [các reporter được hỗ trợ](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L74-L91)) trong module CLI
- bổ sung [danh sách reporter](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/reporters.json) để thêm tài liệu của bạn vào trang chính thức của Webdriver.io