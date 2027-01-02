---
id: gettingstarted
title: Bắt đầu
description: Tạo dự án WebdriverIO bằng npm init wdio@latest, chạy bài kiểm thử đầu tiên và tìm hướng dẫn tiếp theo cho nền tảng của bạn.
---

Thiết lập WebdriverIO trong một dự án hiện có hoặc dự án mới chỉ với một lệnh, sau đó chạy bài kiểm thử đầu tiên của bạn. Trình hướng dẫn cấu hình sẽ hỏi bạn muốn kiểm thử gì (web, di động, máy tính để bàn hoặc tiện ích mở rộng VS Code), sử dụng framework và reporter nào, rồi cài đặt mọi thứ cho bạn.

:::info
Đây là tài liệu dành cho WebdriverIO __v10__. Vẫn đang dùng v9? Hãy sử dụng [tài liệu v9](https://v9.webdriver.io) hoặc làm theo [hướng dẫn chuyển đổi sang v10](/docs/v10-migration).
:::

:::tip Đang sử dụng coding agent?
Hãy trỏ nó tới [`https://webdriver.io/llms.txt`](https://webdriver.io/llms.txt) hoặc kết nối với máy chủ MCP của tài liệu tại `https://webdriver.io/mcp`. Xem [WebdriverIO cho Coding Agent](/docs/ai-agents).
:::

## Khởi tạo thiết lập WebdriverIO {#initiate-a-webdriverio-setup}

[WebdriverIO Starter Toolkit](https://www.npmjs.com/package/create-wdio) bổ sung một thiết lập WebdriverIO hoàn chỉnh vào dự án hiện có hoặc dự án mới. Trong thư mục gốc của một dự án hiện có, hãy chạy:

<Tabs
  defaultValue="npm"
  values={[
    {label: 'NPM', value: 'npm'},
    {label: 'Yarn', value: 'yarn'},
    {label: 'pnpm', value: 'pnpm'},
    {label: 'bun', value: 'bun'},
  ]
}>
<TabItem value="npm">

```sh
npm init wdio@latest .
```

hoặc nếu bạn muốn tạo một dự án mới:

```sh
npm init wdio@latest ./path/to/new/project
```

</TabItem>
<TabItem value="yarn">

:::note

Với Yarn 2 trở lên, Plug'n'Play không được hỗ trợ. Trước khi chạy trình hướng dẫn, hãy thêm `nodeLinker: node-modules` vào tệp `.yarnrc.yml` của dự án:

```sh
echo 'nodeLinker: node-modules' >> .yarnrc.yml
```

Yarn 1 không được hỗ trợ.

:::

```sh
yarn create wdio .
```

hoặc nếu bạn muốn tạo một dự án mới:

```sh
yarn create wdio ./path/to/new/project
```

</TabItem>
<TabItem value="pnpm">

```sh
pnpm create wdio@latest .
```

hoặc nếu bạn muốn tạo một dự án mới:

```sh
pnpm create wdio@latest ./path/to/new/project
```

Với pnpm 11 trở lên, trình hướng dẫn sẽ lưu `strictDepBuilds: false` vào tệp `pnpm-workspace.yaml` của dự án: khi đó pnpm sẽ bỏ qua các build script của các gói đã cài đặt thay vì báo lỗi. WebdriverIO không cần các script này. Khi chỉ có thư mục cha chứa tệp `pnpm-workspace.yaml`, trình hướng dẫn sẽ không thay đổi tệp nào và cho bạn biết nơi cần thêm thiết lập này.

</TabItem>
<TabItem value="bun">

```sh
bun create wdio@latest .
```

hoặc nếu bạn muốn tạo một dự án mới:

```sh
bun create wdio@latest ./path/to/new/project
```

</TabItem>
</Tabs>

Lệnh duy nhất này sẽ tải xuống công cụ WebdriverIO CLI và chạy một trình hướng dẫn cấu hình giúp bạn cấu hình bộ kiểm thử của mình.

<CreateProjectAnimation />

Trình hướng dẫn sẽ đưa ra một loạt câu hỏi để hướng dẫn bạn qua quá trình thiết lập. Bạn có thể truyền tham số `--yes` để chọn thiết lập mặc định, sử dụng Mocha với Chrome theo mẫu [Page Object](https://martinfowler.com/bliki/PageObject.html).

<Tabs
  defaultValue="npm"
  values={[
    {label: 'NPM', value: 'npm'},
    {label: 'Yarn', value: 'yarn'},
    {label: 'pnpm', value: 'pnpm'},
    {label: 'bun', value: 'bun'},
  ]
}>
<TabItem value="npm">

```sh
npm init wdio@latest . -- --yes
```

</TabItem>
<TabItem value="yarn">

Với Yarn 2 trở lên, trước tiên hãy thêm `nodeLinker: node-modules` vào tệp `.yarnrc.yml` của dự án: Plug'n'Play không được hỗ trợ.

```sh
yarn create wdio . --yes
```

</TabItem>
<TabItem value="pnpm">

```sh
pnpm create wdio@latest . --yes
```

</TabItem>
<TabItem value="bun">

```sh
bun create wdio@latest . --yes
```

</TabItem>
</Tabs>

### Trả lời trình hướng dẫn bằng cờ {#answer-the-wizard-with-flags}

Mỗi câu hỏi trong trình hướng dẫn đều có một cờ dòng lệnh tương ứng. Một cờ sẽ trả lời câu hỏi của nó và trình hướng dẫn chỉ hỏi những câu còn lại. Khi kết hợp với `--yes`, trình hướng dẫn sẽ dùng giá trị mặc định cho các câu còn lại và không bao giờ hỏi, đây chính là điều mà một coding agent hoặc một CI job cần:

```sh
# Cucumber in JavaScript, with the spec and JUnit reporters
npm init wdio@latest . -- --yes --framework cucumber --no-typescript --reporters spec,junit

# Firefox and Edge instead of Chrome
npm init wdio@latest . -- --yes --browsers firefox,edge

# An Android app with Appium
npm init wdio@latest . -- --yes --mobile-environment android

# React component tests
npm init wdio@latest . -- --yes --runner component --preset react

# Write the config, but install the dependencies yourself
npm init wdio@latest . -- --yes --no-npm-install
```

Với Yarn, pnpm và bun, hãy truyền các cờ mà không cần dấu phân cách `--`, ví dụ: `pnpm create wdio@latest . --yes --framework cucumber`.

Các cờ phổ biến nhất:

| Cờ | Giá trị |
| --- | --- |
| `--runner` | `e2e` (mặc định), `component`, `desktop`, `vscode`, `roku` |
| `--framework` | `mocha` (mặc định), `jasmine`, `cucumber`, `vitest`, `serenity-mocha`, `serenity-jasmine`, `serenity-cucumber` |
| `--typescript` / `--no-typescript` | TypeScript là mặc định khi dự án có tệp `tsconfig.json` |
| `--browsers` | Danh sách phân tách bằng dấu phẩy gồm `chrome` (mặc định), `firefox`, `safari`, `edge` |
| `--mobile-environment` | `android`, `ios` |
| `--backend` | `local` (mặc định), `saucelabs`, `browserstack`, `experitest`, `grid`, `other` |
| `--preset` | `lit`, `vue`, `svelte`, `solid`, `stencil`, `react`, `preact`, `other`, dùng với `--runner component` |
| `--desktop-framework` | `electron`, `tauri`, `dioxus`, `macos`, dùng với `--runner desktop` |
| `--reporters`, `--services`, `--plugins` | Tên rút gọn phân tách bằng dấu phẩy, ví dụ: `--reporters spec,junit --services visual` |
| `--agent-support` / `--no-agent-support` | Ghi phần `AGENTS.md` và skill `wdio-session` (bật theo mặc định) |
| `--npm-install` / `--no-npm-install` | Cài đặt các dependency (bật theo mặc định) |

`npm init wdio@latest -- --help` liệt kê mọi cờ, các giá trị mà cờ chấp nhận và câu hỏi mà cờ đó trả lời. Các cờ boolean nhận tiền tố `--no-`. Các cờ tương tự cũng hoạt động với `npx wdio config`.

Trình hướng dẫn kiểm tra từng cờ dựa trên thiết lập của bạn. Một giá trị không xác định, một cờ cho câu hỏi mà trình hướng dẫn sẽ không hỏi, hoặc một giá trị mà nó sẽ không đưa ra cho thiết lập của bạn sẽ khiến trình hướng dẫn dừng lại với mã thoát 2 trước khi ghi bất kỳ tệp nào:

```
Error: --preset does not apply to this setup. UI framework of your components (with --runner component).
```

## Cài đặt CLI thủ công {#install-cli-manually}

Bạn cũng có thể thêm gói CLI vào dự án của mình theo cách thủ công bằng:

```sh
npm i --save-dev @wdio/cli
npx wdio --version # prints e.g. `8.13.10`

# run configuration wizard
npx wdio config
```

pnpm 11 sẽ dừng quá trình cài đặt với lỗi `ERR_PNPM_IGNORED_BUILDS` đối với các install script của `edgedriver` và `geckodriver`. Các script này chỉ tải trước các driver, và WebdriverIO sẽ tải xuống driver còn thiếu khi một phiên bắt đầu. Để bỏ qua chúng, hãy thêm chúng vào `allowBuilds` trong tệp `pnpm-workspace.yaml` của bạn. Thay vào đó, hãy đặt một mục thành `true` để giữ việc tải trước:

```yaml
allowBuilds:
  edgedriver: false
  geckodriver: false
```

## Chạy kiểm thử {#run-test}

Bạn có thể khởi chạy bộ kiểm thử của mình bằng lệnh `run` và trỏ tới tệp cấu hình WebdriverIO mà bạn vừa tạo:

```sh
npx wdio run ./wdio.conf.js
```

Nếu bạn muốn chạy các tệp kiểm thử cụ thể, bạn có thể thêm tham số `--spec`:

```sh
npx wdio run ./wdio.conf.js --spec example.e2e.js
```

hoặc định nghĩa các suite trong tệp cấu hình và chỉ chạy các tệp kiểm thử được định nghĩa trong một suite:

```sh
npx wdio run ./wdio.conf.js --suite exampleSuiteName
```

## Chạy trong một script {#run-in-a-script}

Nếu bạn muốn sử dụng WebdriverIO như một công cụ tự động hóa ở [Chế độ Standalone](/docs/setuptypes#standalone-mode) trong một script Node.JS, bạn cũng có thể cài đặt trực tiếp WebdriverIO và sử dụng nó như một gói, ví dụ để chụp ảnh màn hình một trang web:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fc362f2f8dd823d294b9bb5f92bd5991339d4591/getting-started/run-in-script.js#L2-L19
```

__Lưu ý:__ tất cả các lệnh WebdriverIO đều là bất đồng bộ và cần được xử lý đúng cách bằng [`async/await`](https://javascript.info/async-await).

## Ghi lại kiểm thử {#record-tests}

WebdriverIO cung cấp các công cụ giúp bạn bắt đầu bằng cách ghi lại các thao tác kiểm thử trên màn hình và tự động tạo các script kiểm thử WebdriverIO. Xem [Ghi lại kiểm thử với Chrome DevTools Recorder](/docs/record) để biết thêm thông tin.

## Yêu cầu hệ thống {#system-requirements}

Bạn cần cài đặt [Node.js](http://nodejs.org).

- Cài đặt tối thiểu v22.23.4, v24.22.1 hoặc v26.12.1 (hoặc bản phát hành mới hơn của các dòng này). Đây là những bản phát hành đầu tiên có [kho CA được cập nhật](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases) cho sự cố xâm phạm CA trung gian eMudhra
- Chỉ những bản phát hành đã hoặc sẽ trở thành bản LTS mới được hỗ trợ chính thức

Nếu Node hiện chưa được cài đặt trên hệ thống của bạn, chúng tôi khuyên bạn nên sử dụng một công cụ như [NVM](https://github.com/creationix/nvm) hoặc [Volta](https://volta.sh/) để hỗ trợ quản lý nhiều phiên bản Node.js đang hoạt động. NVM là một lựa chọn phổ biến, trong khi Volta cũng là một lựa chọn thay thế tốt.

## Xem phần giới thiệu {#watch-the-introduction}

<LiteYouTubeEmbed
    id="rA4IFNyW54c"
    title="Getting Started with WebdriverIO"
/>

Thêm nhiều video khác trên [kênh YouTube chính thức](https://youtube.com/@webdriverio).

## Các bước tiếp theo {#next-steps}

- Chọn nền tảng của bạn: [Trình duyệt web](/docs/platforms/web), [Ứng dụng di động](/docs/platforms/mobile), [Ứng dụng máy tính để bàn](/docs/platforms/desktop) hoặc [Tiện ích mở rộng & Trình soạn thảo](/docs/platforms/apps-and-extensions)
- Tìm hiểu cách [chọn phần tử](/docs/selectors) và viết [assertion](/docs/assertion)
- Cấu hình test runner trong [`wdio.conf.ts`](/docs/configurationfile)
- Nhận trợ giúp trên [Discord](https://discord.webdriver.io)