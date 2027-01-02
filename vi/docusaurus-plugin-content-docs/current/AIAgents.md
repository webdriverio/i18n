---
id: ai-agents
title: WebdriverIO cho Coding Agent
description: Thiết lập Cursor, Claude Code, Copilot hoặc bất kỳ coding agent nào khác để viết, chạy và gỡ lỗi các bài kiểm thử WebdriverIO bằng tài liệu dạng máy đọc được, WebdriverIO MCP server và DevTools trace.
---

Hầu hết các bài kiểm thử WebdriverIO ngày nay được viết cùng với một coding agent. Trang này hướng dẫn cách cung cấp cho agent ba thứ nó cần để làm tốt việc đó: **tài liệu cập nhật** (để nó viết code v10 thay vì phỏng đoán), **một cách để điều khiển ứng dụng đang được kiểm thử** (để nó có thể khám phá giao diện và xác minh selector), và **các lần chạy kiểm thử có thể gỡ lỗi** (để nó có thể tự sửa các bài kiểm thử bị lỗi).

## 1. Cung cấp tài liệu cho agent của bạn {#1-give-your-agent-the-documentation}

Mọi trang trên trang web này đều có sẵn dưới dạng Markdown sạch, không có thanh điều hướng, script hay định dạng kiểu:

| Tài nguyên | URL | Dùng cho |
| --- | --- | --- |
| Mục lục tài liệu | [`https://webdriver.io/llms.txt`](https://webdriver.io/llms.txt) | Bản đồ được chọn lọc của tất cả các trang kèm tóm tắt một dòng. Hãy bắt đầu từ đây. |
| Toàn bộ tài liệu | [`https://webdriver.io/llms-full.txt`](https://webdriver.io/llms-full.txt) | Toàn bộ tài liệu trong một tệp duy nhất, dành cho các agent có context window lớn. |
| Một trang bất kỳ | Thêm `.md` vào cuối URL, ví dụ [`/docs/api/browser/url.md`](https://webdriver.io/docs/api/browser/url.md) | Tải chính xác trang mà agent cần. |
| Content negotiation | Gửi yêu cầu đến bất kỳ URL `/docs/*` nào với `Accept: text/markdown` | Các agent và công cụ tải URL nguyên trạng. |

Mỗi trang tài liệu cũng có menu **Copy page** với các tùy chọn để sao chép trang dưới dạng Markdown hoặc mở trực tiếp trong ChatGPT, Claude hay Cursor.

### Docs MCP server {#docs-mcp-server}

Tài liệu cũng có sẵn dưới dạng một MCP server từ xa tại `https://webdriver.io/mcp`. Nó cung cấp cho agent ba công cụ: `search_docs` để tìm đúng trang, `get_page` để đọc trang dưới dạng Markdown, và `list_sections` để tải toàn bộ một phần cùng lúc. Hãy thêm nó bên cạnh WebdriverIO MCP server được mô tả bên dưới:

```json title=".mcp.json"
{
    "mcpServers": {
        "webdriverio-docs": {
            "url": "https://webdriver.io/mcp"
        }
    }
}
```

Với Claude Code, hãy chạy `claude mcp add --transport http webdriverio-docs https://webdriver.io/mcp`.

## Cho phép agent sử dụng `wdio session` {#let-your-agent-use-wdio-session}

[`wdio session`](/docs/session) giữ một phiên WebdriverIO hoạt động giữa các lệnh shell. Agent có thể mở trình duyệt, điện thoại hoặc ứng dụng desktop, chụp snapshot những gì hiển thị trên màn hình, thao tác trên các ref và xuất các bước đã thành công thành một bài kiểm thử. Đó là cách mặc định để điều khiển ứng dụng từ một coding agent. [MCP server](/docs/mcp) trong phần tiếp theo là giải pháp thay thế khi agent cần gọi công cụ thay vì dùng shell.

Cài đặt skill vào dự án:

```sh
npx wdio session skill --install .
```

Lệnh này ghi tệp `.agents/skills/wdio-session/SKILL.md`. `npm init wdio` cũng ghi cùng tệp đó khi bạn chấp nhận hỗ trợ coding agent, đồng thời thêm các quy tắc dự án bên dưới.

Agent có thể tự tạo dự án. Trình hướng dẫn (wizard) nhận một flag cho mỗi câu hỏi, và `--yes` điền giá trị mặc định cho các câu còn lại, vì vậy nó không bao giờ phải chờ nhập liệu:

```sh
npm init wdio@latest . -- --yes --typescript --framework mocha --browsers chrome --reporters spec
```

`npm init wdio@latest -- --help` liệt kê mọi flag và các giá trị của chúng. Xem [Trả lời wizard bằng flag](/docs/gettingstarted#answer-the-wizard-with-flags). Phần [WebdriverIO Session](/docs/session) trình bày về target, snapshot, `exec`, xuất và gỡ lỗi. Tham khảo lệnh: [các lệnh wdio session](/docs/session-commands).

### Thêm tài liệu vào agent của bạn {#add-the-docs-to-your-agent}

Để tài liệu có sẵn trong mọi cuộc trò chuyện, hãy thêm mục lục vào agent của bạn:

- **Cursor**: thêm `https://webdriver.io/llms.txt` làm tài liệu tùy chỉnh trong phần cài đặt của Cursor (_Indexing & Docs_), sau đó tham chiếu nó trong chat bằng `@` và tên bạn đã đặt.
- **Claude Code / Codex / các CLI agent khác**: thêm liên kết vào `AGENTS.md` hoặc `CLAUDE.md` của dự án (xem [quy tắc dự án](#3-add-project-rules) bên dưới). Các agent sẽ tải những trang cần thiết khi có nhu cầu.

## 2. Cho phép agent điều khiển trình duyệt hoặc ứng dụng {#2-let-your-agent-drive-the-browser-or-app}

[WebdriverIO MCP server](/docs/mcp) (`@wdio/mcp`) cho phép agent mở trình duyệt (Chrome, Firefox, Edge, Safari), ứng dụng di động native và hybrid (thông qua Appium) và thiết bị đám mây, kiểm tra cây accessibility, nhấp chuột, nhập liệu và chụp ảnh màn hình. Agent sử dụng nó để khám phá một trang trước khi viết bài kiểm thử, để tìm các selector ổn định, và để tái hiện lỗi từng bước một.

Thêm nó vào cấu hình MCP client của bạn (ví dụ `.mcp.json` hoặc `.cursor/mcp.json` trong dự án):

```json title=".mcp.json"
{
    "mcpServers": {
        "wdio-mcp": {
            "command": "npx",
            "args": ["-y", "@wdio/mcp"]
        }
    }
}
```

Với Claude Code, hãy đăng ký nó từ dòng lệnh:

```sh
claude mcp add --transport stdio wdio-mcp -- npx -y @wdio/mcp
```

Xem [cấu hình MCP](/docs/mcp/configuration) để biết các tùy chọn phiên, và [Cloud Providers](/docs/mcp/cloud-providers) để chạy trên BrowserStack, Sauce Labs, TestMu AI hoặc TestingBot.

## 3. Thêm quy tắc dự án {#3-add-project-rules}

Agent tuân theo các quy ước của dự án đáng tin cậy hơn nhiều khi chúng được ghi lại bằng văn bản. Hãy thêm một phần như sau vào `AGENTS.md` (hoặc `CLAUDE.md`, `.cursor/rules`) của dự án kiểm thử và điều chỉnh các đường dẫn cũng như lệnh:

````md title="AGENTS.md"
## End-to-end tests (WebdriverIO v10)

- Docs: https://webdriver.io/llms.txt - fetch the relevant page as Markdown (append `.md`) before using an API you are not sure about. Do not use APIs from WebdriverIO v8 or older.
- Config: `wdio.conf.ts`. Specs: `test/specs/**/*.e2e.ts`. Page objects: `test/pageobjects/`.
- Run all tests: `npx wdio run wdio.conf.ts`
- Run a single spec: `npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts`
- Tests are async: always `await` commands, e.g. `await $('button').click()`. Never use the removed sync mode.
- Prefer user-facing selectors: accessibility name or text (`$('aria/Submit')`, `$('button=Submit')`), then `data-testid`. Avoid XPath and generated CSS classes.
- Rely on auto-waiting and `expect-webdriverio` matchers (`await expect($('h1')).toHaveText('Welcome')`) instead of `browser.pause()`.
- To explore the app or verify a selector, use the `wdio-mcp` MCP server.
- To drive the app from the shell, follow `.agents/skills/wdio-session/SKILL.md` (`npx wdio session`).
- When a test fails, read the DevTools trace in `test-results/` (see `transcript.md`) before changing code.
````

Các quy tắc trên phản ánh những khuyến nghị trong [Best Practices](/docs/bestpractices), [Selectors](/docs/selectors) và [Auto-waiting](/docs/autowait).

## 4. Cho phép agent gỡ lỗi các bài kiểm thử thất bại {#4-let-the-agent-debug-failing-tests}

Service [WebdriverIO DevTools](/docs/devtools) có thể ghi lại một **trace** cho mỗi lần chạy: một artifact di động chứa bản ghi Markdown từng bước, ảnh chụp màn hình, snapshot cây accessibility và nhật ký mạng cho mỗi hành động. Điều này cung cấp cho agent cùng lượng thông tin mà con người có được khi quan sát bài kiểm thử, mà không cần cửa sổ trình duyệt.

Cài đặt service và bật chế độ trace:

```sh
npm install @wdio/devtools-service --save-dev
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: [
        ['devtools', {
            mode: 'trace',
            // mỗi bài kiểm thử một trace giúp dễ dàng giao một lỗi riêng lẻ cho agent
            traceGranularity: 'test',
            // các tệp thông thường thay vì tệp zip, để agent có thể đọc trực tiếp
            traceFormat: 'ndjson-directory'
        }]
    ]
}
```

Sau mỗi lần chạy, các trace được ghi vào `test-results/`. Hãy chỉ cho agent thư mục của bài kiểm thử bị lỗi và yêu cầu nó đọc `transcript.md` trước. Xem [Trace Mode](/docs/devtools/wdio/trace-mode) để biết tất cả các tùy chọn, bao gồm độ chi tiết (granularity) và thời gian lưu giữ (retention).

## Quy trình làm việc được khuyến nghị {#recommended-workflow}

1. Yêu cầu agent khám phá tính năng đang được kiểm thử bằng MCP server và đề xuất các selector.
2. Để nó viết spec và page object theo quy tắc dự án của bạn, tải các trang tài liệu WebdriverIO khi cần.
3. Yêu cầu nó chạy riêng spec đó với `--spec` và lặp lại cho đến khi bài kiểm thử thành công.
4. Nếu một bài kiểm thử thất bại trong CI, hãy đưa cho agent trace của bài kiểm thử đó và để nó sửa bài kiểm thử hoặc báo cáo lỗi.

## Các bước tiếp theo {#next-steps}

- [Getting Started](/docs/gettingstarted) - tạo dự án với `npm init wdio@latest`
- [WebdriverIO MCP](/docs/mcp) - tất cả các công cụ mà MCP server cung cấp
- [DevTools](/docs/devtools) - chế độ live và chế độ trace
- [Best Practices](/docs/bestpractices) - một bài kiểm thử WebdriverIO tốt trông như thế nào
- [Từ v9 lên v10](/docs/v10-migration#migrate-with-a-coding-agent) - skill chuyển đổi dành cho bộ kiểm thử hiện có