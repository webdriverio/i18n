---
id: typescript
title: Thiết lập TypeScript
description: "Viết các bài kiểm thử WebdriverIO bằng TypeScript với tsx, thiết lập tsconfig.json và thêm định nghĩa kiểu cho các framework, service và lệnh tùy chỉnh."
---

Bạn có thể viết các bài kiểm thử bằng [TypeScript](http://www.typescriptlang.org) để có tính năng tự động hoàn thành mã và đảm bảo an toàn kiểu dữ liệu.

Bạn sẽ cần cài đặt [`tsx`](https://github.com/privatenumber/tsx) trong `devDependencies`, bằng lệnh:

```bash npm2yarn
$ npm install tsx --save-dev
```

WebdriverIO sẽ tự động phát hiện nếu các dependency này đã được cài đặt và sẽ biên dịch cấu hình cũng như các bài kiểm thử cho bạn. Hãy đảm bảo có một tệp `tsconfig.json` trong cùng thư mục với tệp cấu hình WDIO của bạn.

#### TSConfig tùy chỉnh {#custom-tsconfig}

Nếu bạn cần đặt một đường dẫn khác cho `tsconfig.json`, hãy đặt biến môi trường TSCONFIG_PATH với đường dẫn mong muốn, hoặc sử dụng [thiết lập tsConfigPath](/docs/configurationfile) trong cấu hình wdio.

Ngoài ra, bạn có thể sử dụng [biến môi trường](https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path) dành cho `tsx`.

#### Điều kiện export tùy chỉnh {#custom-export-conditions}

Nếu một package sử dụng điều kiện tùy chỉnh trong `exports` hoặc `imports` của `package.json`, ví dụ một monorepo sử dụng điều kiện `development` để tải mã nguồn TypeScript thay vì JavaScript đã được build, bạn cần bật điều kiện đó trong Node.js khi khởi động WebdriverIO. Việc đặt `compilerOptions.customConditions` trong `tsconfig.json` là không đủ: nó chỉ cấu hình việc phân giải kiểu của TypeScript và [`tsx` không nhận nó](https://github.com/privatenumber/tsx/issues/574) khi chạy.

Thay vào đó, hãy truyền điều kiện thông qua `NODE_OPTIONS`:

```bash
NODE_OPTIONS="--conditions=development" npx wdio run ./wdio.conf.ts
```

Trên Windows, hãy đặt biến bằng `$env:NODE_OPTIONS = "--conditions=development"` trong PowerShell trước khi chạy lệnh, hoặc sử dụng một công cụ như [`cross-env`](https://www.npmjs.com/package/cross-env). Để bật nhiều hơn một điều kiện, hãy lặp lại flag, ví dụ `--conditions=development --conditions=custom`. Nếu bạn đã đặt `NODE_OPTIONS`, hãy thêm flag vào giá trị hiện có thay vì thay thế nó.

Việc đặt biến trong môi trường sẽ áp dụng điều kiện cho tệp `wdio.conf.ts`, mọi thứ mà nó import, và tất cả các worker process. Nếu chỉ có các tệp kiểm thử của bạn cần điều kiện này và bạn sử dụng Mocha, Jasmine hoặc Cucumber, bạn có thể đặt nó thông qua `runnerEnv` trong cấu hình:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    runnerEnv: {
        NODE_OPTIONS: '--conditions=development'
    }
}
```

Lưu ý rằng `runnerEnv` chỉ ảnh hưởng đến các worker process. Nó không có tác dụng đối với tệp cấu hình hoặc các import của nó, vì WebdriverIO phải tải cấu hình trước khi có thể đọc `runnerEnv`. Nó cũng không hoạt động với [framework Vitest](vitest-framework): Vitest khởi động các worker riêng của nó và chỉ nhận `runnerEnv` sau khi chúng đã chạy, lúc đó đã quá muộn để Node.js áp dụng flag. Trong cả hai trường hợp, hãy đặt `NODE_OPTIONS` khi khởi động `wdio` như được trình bày ở trên.

Xem tài liệu Node.js về [phân giải điều kiện người dùng](https://nodejs.org/api/packages.html#resolving-user-conditions) để biết cách các điều kiện chọn export của package.

#### Kiểm tra kiểu {#type-checking}

Lưu ý rằng `tsx` không hỗ trợ kiểm tra kiểu - nếu bạn muốn kiểm tra kiểu thì bạn cần thực hiện điều này trong một bước riêng biệt với `tsc`.

## Thiết lập Framework {#framework-setup}

Tệp `tsconfig.json` của bạn cần có nội dung sau:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types"]
    }
}
```

Vui lòng tránh import `webdriverio` hoặc `@wdio/sync` một cách tường minh.
Các kiểu `WebdriverIO` và `WebDriver` có thể truy cập từ bất kỳ đâu sau khi được thêm vào `types` trong `tsconfig.json`. Nếu bạn sử dụng thêm các service, plugin của WebdriverIO hoặc package tự động hóa `devtools`, vui lòng thêm chúng vào danh sách `types` vì nhiều package cung cấp thêm các định nghĩa kiểu.

## Các kiểu Framework {#framework-types}

Tùy thuộc vào framework bạn sử dụng, bạn sẽ cần thêm các kiểu cho framework đó vào thuộc tính types trong `tsconfig.json`, cũng như cài đặt các định nghĩa kiểu của nó. Điều này đặc biệt quan trọng nếu bạn muốn có hỗ trợ kiểu cho thư viện assertion tích hợp sẵn [`expect-webdriverio`](https://www.npmjs.com/package/expect-webdriverio).

Ví dụ, nếu bạn quyết định sử dụng framework Mocha, bạn cần cài đặt `@types/mocha` và thêm nó như sau để tất cả các kiểu đều khả dụng trên toàn cục:

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
    {label: 'Cucumber', value: 'cucumber'},
    {label: 'Vitest', value: 'vitest'},
  ]
}>
<TabItem value="mocha">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

</TabItem>
<TabItem value="jasmine">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
    }
}
```

`jasmine` tải `@types/jasmine`, cung cấp `jasmine`, `spyOn` và `expectAsync`. Với `@wdio/jasmine-framework`, `expect` toàn cục trả về `void` cho các matcher đồng bộ của Jasmine và trả về một `Promise` cho các matcher của WebdriverIO và các matcher bất đồng bộ của Jasmine. `expectAsync` cũng có các matcher của WebdriverIO. Export `expect` của `expect-webdriverio` vẫn giữ các matcher của Jest.

</TabItem>
<TabItem value="cucumber">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/cucumber-framework"]
    }
}
```

</TabItem>
<TabItem value="vitest">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

</TabItem>
</Tabs>

## Các Service {#services}

Nếu bạn sử dụng các service thêm lệnh vào phạm vi browser, bạn cũng cần đưa chúng vào `tsconfig.json`. Ví dụ, nếu bạn sử dụng `@wdio/lighthouse-service`, hãy đảm bảo rằng bạn cũng thêm nó vào `types`, ví dụ:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": [
            "node",
            "@wdio/globals/types",
            "@wdio/mocha-framework",
            "@wdio/lighthouse-service"
        ]
    }
}
```

Việc thêm các service và reporter vào cấu hình TypeScript cũng giúp tăng cường tính an toàn kiểu cho tệp cấu hình WebdriverIO của bạn.

## Định nghĩa kiểu {#type-definitions}

Khi chạy các lệnh WebdriverIO, tất cả các thuộc tính thường đã được định kiểu nên bạn không phải xử lý việc import thêm các kiểu. Tuy nhiên, có những trường hợp bạn muốn định nghĩa biến từ trước. Để đảm bảo chúng an toàn về kiểu, bạn có thể sử dụng tất cả các kiểu được định nghĩa trong package [`@wdio/types`](https://www.npmjs.com/package/@wdio/types). Ví dụ, nếu bạn muốn định nghĩa tùy chọn remote cho `webdriverio`, bạn có thể làm như sau:

```ts
import type { Options } from '@wdio/types'

// Đây là một ví dụ mà bạn có thể muốn import các kiểu trực tiếp
const remoteConfig: Options.WebdriverIO = {
    hostname: 'http://localhost',
    port: '4444' // Error: Type 'string' is not assignable to type 'number'.ts(2322)
    capabilities: {
        browserName: 'chrome'
    }
}

// Đối với các trường hợp khác, bạn có thể sử dụng namespace `WebdriverIO`
export const config: WebdriverIO.Config = {
  ...remoteConfig
  // Các tùy chọn cấu hình khác
}
```

## Mẹo và gợi ý {#tips-and-hints}

### Biên dịch & Lint {#compile--lint}

Để hoàn toàn an toàn, bạn có thể cân nhắc tuân theo các phương pháp tốt nhất: biên dịch mã của bạn bằng trình biên dịch TypeScript (chạy `tsc` hoặc `npx tsc`) và chạy [eslint](https://www.npmjs.com/package/@typescript-eslint/eslint-plugin) trên [pre-commit hook](https://github.com/typicode/husky).