---
id: debugging
title: Gỡ lỗi
description: "Gỡ lỗi các bài kiểm thử WebdriverIO với browser.debug, phát lại các lần chạy thất bại bằng DevTools, breakpoint trong VS Code hoặc WebStorm, chiến lược xử lý flaky test, cùng với profiling CPU và heap."
---

Việc gỡ lỗi trở nên khó khăn hơn đáng kể khi có nhiều tiến trình khởi chạy hàng chục bài kiểm thử trên nhiều trình duyệt.

<iframe width="560" height="315" src="https://www.youtube.com/embed/_bw_VWn5IzU" frameborder="0" allowFullScreen></iframe>

Để bắt đầu, sẽ cực kỳ hữu ích nếu bạn giới hạn mức độ song song bằng cách đặt `maxInstances` thành `1`, và chỉ nhắm đến những spec và trình duyệt cần được gỡ lỗi.

Trong `wdio.conf`:

```js
export const config = {
    // ...
    maxInstances: 1,
    specs: [
        '**/myspec.spec.js'
    ],
    capabilities: [{
        browserName: 'firefox'
    }],
    // ...
}
```

## Lệnh Debug {#the-debug-command}

Trong nhiều trường hợp, bạn có thể sử dụng [`browser.debug()`](/docs/api/browser/debug) để tạm dừng bài kiểm thử và kiểm tra trình duyệt.

Giao diện dòng lệnh của bạn cũng sẽ chuyển sang chế độ REPL. Chế độ này cho phép bạn thử nghiệm với các lệnh và phần tử trên trang. Trong chế độ REPL, bạn có thể truy cập đối tượng `browser`&mdash;hoặc các hàm `$` và `$$`&mdash;giống như trong các bài kiểm thử của bạn.

Khi sử dụng `browser.debug()`, bạn có thể sẽ cần tăng thời gian chờ (timeout) của test runner để tránh việc test runner đánh dấu bài kiểm thử thất bại do chạy quá lâu. Ví dụ:

Trong `wdio.conf`:

```js
jasmineOpts: {
    defaultTimeoutInterval: (24 * 60 * 60 * 1000)
}
```

Xem [timeouts](timeouts) để biết thêm thông tin về cách thực hiện điều đó với các framework khác.

Để tiếp tục chạy các bài kiểm thử sau khi gỡ lỗi, trong shell hãy sử dụng phím tắt `^C` hoặc lệnh `.exit`.

### Tạm dừng cho coding agent (`--debug=agent`) {#pause-for-a-coding-agent---debugagent}

`wdio run --debug=agent` tăng timeout của framework lên 24 giờ và tạm dừng worker khi một spec gọi `await browser.debug()` hoặc khi một bài kiểm thử thất bại. Lần chạy sẽ in ra một dòng như sau:

```text
Paused in cart.e2e.ts › adds a blue t-shirt. Inspect with `wdio session -s debug-0-0 snapshot`, continue with `wdio session -s debug-0-0 resume`.
```

Kiểm tra trình duyệt đang tạm dừng bằng [`wdio session`](/docs/session/debug) (`snapshot`, `exec`, …), sau đó dùng `wdio session -s debug-0-0 resume` để tiếp tục. `wdio session -s debug-0-0 close` sẽ đánh dấu bài kiểm thử đang tạm dừng là thất bại với thông báo `Session closed from wdio session`. Tên session là `debug-<cid>` (`debug-0-0` cho worker đầu tiên). Phần còn lại của quy trình này nằm trong mục [WebdriverIO Session](/docs/session).

## Phát lại bài kiểm thử thất bại với DevTools {#replay-a-failed-test-with-devtools}

`browser.debug()` tạm dừng một bài kiểm thử vẫn đang chạy. Để tìm hiểu lý do một bài kiểm thử đã thất bại, kể cả bài chỉ thất bại trên CI, [WebdriverIO DevTools](/docs/devtools) ghi lại trang, ảnh chụp màn hình, các yêu cầu mạng và đầu ra console của từng lệnh, để bạn có thể xem lại từng bước của lần chạy sau đó. Cài đặt `@wdio/devtools-service`, thêm `'devtools'` vào `services` trong `wdio.conf`, chạy spec bị lỗi, và chọn lệnh thất bại trong dashboard. Trên CI, chế độ trace sẽ lưu giữ một tệp có thể phát lại cho mỗi bài kiểm thử thất bại.

Hướng dẫn [Debug WebdriverIO Tests](/docs/devtools/debug-webdriverio-tests) trình bày từng bước với một bài kiểm thử thất bại trên máy của bạn, một bài kiểm thử chỉ thất bại trên CI, và một flaky test. Cách làm tương tự cũng áp dụng cho các bài kiểm thử [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript và Python) và [Nightwatch](/docs/devtools/debug-nightwatch-tests).

## Cấu hình động {#dynamic-configuration}

Lưu ý rằng `wdio.conf.js` có thể chứa Javascript. Vì có lẽ bạn không muốn thay đổi vĩnh viễn giá trị timeout thành 1 ngày, nên việc thay đổi các cài đặt này từ dòng lệnh bằng biến môi trường thường sẽ rất hữu ích.

Sử dụng kỹ thuật này, bạn có thể thay đổi cấu hình một cách linh hoạt:

```js
const debug = process.env.DEBUG
const defaultCapabilities = ...
const defaultTimeoutInterval = ...
const defaultSpecs = ...

export const config = {
    // ...
    maxInstances: debug ? 1 : 100,
    capabilities: debug ? [{ browserName: 'chrome' }] : defaultCapabilities,
    execArgv: debug ? ['--inspect'] : [],
    jasmineOpts: {
      defaultTimeoutInterval: debug ? (24 * 60 * 60 * 1000) : defaultTimeoutInterval
    }
    // ...
}
```

Sau đó bạn có thể thêm cờ `debug` vào trước lệnh `wdio`:

```
$ DEBUG=true npx wdio wdio.conf.js --spec ./tests/e2e/myspec.test.js
```

...và gỡ lỗi tệp spec của bạn với DevTools!

## Gỡ lỗi với Visual Studio Code (VSCode) {#debugging-with-visual-studio-code-vscode}

Nếu bạn muốn gỡ lỗi các bài kiểm thử với breakpoint trong phiên bản VSCode mới nhất, bạn có hai lựa chọn để khởi động trình gỡ lỗi, trong đó lựa chọn 1 là cách dễ nhất:
 1. tự động gắn (attach) trình gỡ lỗi
 2. gắn trình gỡ lỗi bằng tệp cấu hình

### VSCode Toggle Auto Attach {#vscode-toggle-auto-attach}

Bạn có thể tự động gắn trình gỡ lỗi bằng cách làm theo các bước sau trong VSCode:
 - Nhấn CMD + Shift + P (Linux và Macos) hoặc CTRL + Shift + P (Windows)
 - Gõ "attach" vào ô nhập liệu
 - Chọn "Debug: Toggle Auto Attach"
 - Chọn "Only With Flag"

 Vậy là xong! Giờ đây khi bạn chạy các bài kiểm thử (hãy nhớ rằng bạn cần đặt cờ --inspect trong cấu hình như đã trình bày ở trên), trình gỡ lỗi sẽ tự động khởi động và dừng tại breakpoint đầu tiên mà nó gặp.

### Tệp cấu hình VSCode {#vscode-configuration-file}

Bạn có thể chạy tất cả hoặc (các) tệp spec được chọn. (Các) cấu hình gỡ lỗi phải được thêm vào `.vscode/launch.json`, để gỡ lỗi spec được chọn, hãy thêm cấu hình sau:
```
{
    "name": "run select spec",
    "type": "node",
    "request": "launch",
    "args": ["wdio.conf.js", "--spec", "${file}"],
    "cwd": "${workspaceFolder}",
    "autoAttachChildProcesses": true,
    "program": "${workspaceRoot}/node_modules/@wdio/cli/bin/wdio.js",
    "console": "integratedTerminal",
    "skipFiles": [
        "${workspaceFolder}/node_modules/**/*.js",
        "${workspaceFolder}/lib/**/*.js",
        "<node_internals>/**/*.js"
    ]
},
```

Để chạy tất cả các tệp spec, hãy xóa `"--spec", "${file}"` khỏi `"args"`

Ví dụ: [.vscode/launch.json](https://github.com/mgrybyk/webdriverio-devtools/blob/master/.vscode/launch.json)

Thông tin bổ sung: https://code.visualstudio.com/docs/nodejs/nodejs-debugging

## Repl động với Atom {#dynamic-repl-with-atom}

Nếu bạn là một người dùng [Atom](https://atom.io/), bạn có thể thử [`wdio-repl`](https://github.com/kurtharriger/wdio-repl) của [@kurtharriger](https://github.com/kurtharriger), một repl động cho phép bạn thực thi từng dòng code trong Atom. Xem video YouTube [này](https://www.youtube.com/watch?v=kdM05ChhLQE) để xem bản demo.

## Gỡ lỗi với WebStorm / Intellij {#debugging-with-webstorm--intellij}
Bạn có thể tạo một cấu hình gỡ lỗi node.js như sau:
![Screenshot from 2021-05-29 17-33-33](https://user-images.githubusercontent.com/18728354/120088460-81844c00-c0a5-11eb-916b-50f21c8472a8.png)
Xem [Video YouTube](https://www.youtube.com/watch?v=Qcqnmle6Wu8) này để biết thêm thông tin về cách tạo cấu hình.

## Gỡ lỗi flaky test {#debugging-flaky-tests}

Flaky test có thể rất khó gỡ lỗi, vì vậy dưới đây là một số mẹo giúp bạn thử tái hiện lại kết quả flaky mà bạn gặp trên CI ở máy local.

### So sánh lần chạy thất bại với lần chạy thành công {#compare-a-failed-run-with-a-passing-one}
Tính năng [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) của DevTools giữ lại lần chạy thất bại, chạy lại bài kiểm thử, và đối chiếu hai lần chạy theo từng lệnh, cùng với network và console của chúng, để điểm khác biệt đầu tiên được làm nổi bật. Xem [Debug a flaky test](/docs/devtools/debug-webdriverio-tests#debug-a-flaky-test).

### Mạng {#network}
Để gỡ lỗi tình trạng flaky liên quan đến mạng, hãy sử dụng lệnh [throttleNetwork](https://webdriver.io/docs/api/browser/throttleNetwork).
```js
await browser.throttleNetwork('Regular3G')
```

### Tốc độ hiển thị {#rendering-speed}
Để gỡ lỗi tình trạng flaky liên quan đến tốc độ thiết bị, hãy sử dụng lệnh [throttleCPU](https://webdriver.io/docs/api/browser/throttleCPU).
Lệnh này sẽ khiến các trang của bạn hiển thị chậm hơn, điều có thể xảy ra do nhiều nguyên nhân như việc chạy nhiều tiến trình trên CI làm chậm các bài kiểm thử của bạn.
```js
await browser.throttleCPU(4)
```

### Tốc độ thực thi bài kiểm thử {#test-execution-speed}

Nếu các bài kiểm thử của bạn dường như không bị ảnh hưởng, có thể WebdriverIO đang chạy nhanh hơn tốc độ cập nhật của frontend framework / trình duyệt. Điều này xảy ra khi sử dụng các assertion đồng bộ vì WebdriverIO không còn cơ hội để thử lại các assertion này. Một số ví dụ về code có thể bị lỗi vì lý do này:
```js
expect(elementList.length).toEqual(7) // list might not be populated at the time of the assertion
expect(await elem.getText()).toEqual('this button was clicked 3 times') // text might not be updated yet at the time of assertion resulting in an error ("this button was clicked 2 times" does not match the expected "this button was clicked 3 times")
expect(await elem.isDisplayed()).toBe(true) // might not be displayed yet
```
Để giải quyết vấn đề này, nên sử dụng các assertion bất đồng bộ thay thế. Các ví dụ trên sẽ trông như sau:
```js
await expect(elementList).toBeElementsArrayOfSize(7)
await expect(elem).toHaveText('this button was clicked 3 times')
await expect(elem).toBeDisplayed()
```
Khi sử dụng các assertion này, WebdriverIO sẽ tự động chờ cho đến khi điều kiện được thỏa mãn. Khi kiểm tra văn bản, điều này có nghĩa là phần tử cần tồn tại và văn bản cần bằng với giá trị mong đợi.
Chúng tôi trình bày chi tiết hơn về vấn đề này trong [Hướng dẫn Best Practices](https://webdriver.io/docs/bestpractices#use-the-built-in-assertions) của chúng tôi.

## Profiling hiệu năng {#performance-profiling}

WebdriverIO cho phép bạn thu thập performance profile của các bài kiểm thử để xác định các điểm nghẽn trong quá trình thực thi hoặc rò rỉ bộ nhớ. Tính năng này sử dụng khả năng profiling gốc của Node.js.

### CPU Profiling {#cpu-profiling}

Để thu thập CPU profile, bạn có thể sử dụng cờ CLI `--cpu-prof` hoặc đặt `cpuProf: true` trong cấu hình của bạn.

```bash
npx wdio run wdio.conf.js --cpu-prof
```

Lệnh này sẽ tạo một tệp `.cpuprofile` trong thư mục `./profiles` (mặc định) cho mỗi tiến trình worker. Bạn có thể tải tệp này vào **Chrome DevTools > Performance > Load Profile** để phân tích quá trình thực thi.

### Heap Profiling {#heap-profiling}

Để thu thập Heap profile, hãy sử dụng cờ CLI `--heap-prof` hoặc đặt `heapProf: true` trong cấu hình của bạn.

```bash
npx wdio run wdio.conf.js --heap-prof
```

Lệnh này tạo một tệp `.heapprofile` trong thư mục `./profiles` (sử dụng sampling heap profiler). Bạn có thể tải tệp này vào **Chrome DevTools > Memory > Load** để phân tích mức sử dụng bộ nhớ.

### Chỉ số thời gian {#timing-metrics}

Khi profiling được bật, WebdriverIO cũng tự động ghi log các chỉ số thời gian cho các giai đoạn setup, thực thi và teardown của bài kiểm thử, giúp bạn hiểu thời gian đang được sử dụng vào đâu.

```
📊 Performance Metrics:
────────────────────────────────────────
  Setup:     1.25s
  Execution: 3.42s
  Teardown:  0.15s
```