---
id: typescript
title: TypeScript 设置
description: "使用 tsx 以 TypeScript 编写 WebdriverIO 测试，配置 tsconfig.json，并为框架、服务和自定义命令添加类型定义。"
---

你可以使用 [TypeScript](http://www.typescriptlang.org) 编写测试，以获得自动补全和类型安全。

你需要在 `devDependencies` 中安装 [`tsx`](https://github.com/privatenumber/tsx)，方法如下：

```bash npm2yarn
$ npm install tsx --save-dev
```

WebdriverIO 会自动检测这些依赖是否已安装，并为你编译配置和测试。请确保在与 WDIO 配置相同的目录中有一个 `tsconfig.json`。

#### 自定义 TSConfig {#custom-tsconfig}

如果你需要为 `tsconfig.json` 设置不同的路径，请将 TSCONFIG_PATH 环境变量设置为你想要的路径，或者使用 wdio 配置的 [tsConfigPath 设置](/docs/configurationfile)。

或者，你也可以使用 `tsx` 的[环境变量](https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path)。

#### 自定义导出条件 {#custom-export-conditions}

如果某个包在其 `package.json` 的 `exports` 或 `imports` 中使用了自定义条件，例如某个 monorepo 使用 `development` 条件来加载 TypeScript 源码而不是构建后的 JavaScript，那么你需要在启动 WebdriverIO 时在 Node.js 中启用该条件。仅在 `tsconfig.json` 中设置 `compilerOptions.customConditions` 是不够的：它只配置 TypeScript 的类型解析，而 [`tsx` 在运行时不会读取它](https://github.com/privatenumber/tsx/issues/574)。

请改为通过 `NODE_OPTIONS` 传递该条件：

```bash
NODE_OPTIONS="--conditions=development" npx wdio run ./wdio.conf.ts
```

在 Windows 上，请在运行命令之前在 PowerShell 中使用 `$env:NODE_OPTIONS = "--conditions=development"` 设置该变量，或者使用 [`cross-env`](https://www.npmjs.com/package/cross-env) 之类的工具。要启用多个条件，请重复该标志，例如 `--conditions=development --conditions=custom`。如果你已经设置了 `NODE_OPTIONS`，请将该标志追加到现有值中，而不是替换它。

在环境中设置该变量会将该条件应用于 `wdio.conf.ts` 文件、它导入的所有内容以及所有 worker 进程。如果只有你的测试文件需要该条件，并且你使用的是 Mocha、Jasmine 或 Cucumber，则可以改为在配置中通过 `runnerEnv` 进行设置：

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    runnerEnv: {
        NODE_OPTIONS: '--conditions=development'
    }
}
```

请注意，`runnerEnv` 只影响 worker 进程。它对配置文件及其导入的内容没有任何作用，因为 WebdriverIO 必须先加载配置，然后才能读取 `runnerEnv`。它也不适用于 [Vitest 框架](vitest-framework)：Vitest 会启动自己的 worker，并且只有在它们运行之后才会接收到 `runnerEnv`，这时 Node.js 已来不及应用该标志。在这两种情况下，请如上所示在启动 `wdio` 时设置 `NODE_OPTIONS`。

有关条件如何选择包导出的信息，请参阅 Node.js 文档中关于[解析用户条件](https://nodejs.org/api/packages.html#resolving-user-conditions)的内容。

#### 类型检查 {#type-checking}

请注意，`tsx` 不支持类型检查——如果你希望检查类型，则需要使用 `tsc` 在单独的步骤中进行。

## 框架设置 {#framework-setup}

你的 `tsconfig.json` 需要包含以下内容：

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types"]
    }
}
```

请避免显式导入 `webdriverio` 或 `@wdio/sync`。
一旦将 `WebdriverIO` 和 `WebDriver` 类型添加到 `tsconfig.json` 的 `types` 中，就可以在任何地方访问它们。如果你使用了额外的 WebdriverIO 服务、插件或 `devtools` 自动化包，也请将它们添加到 `types` 列表中，因为其中许多都提供了额外的类型定义。

## 框架类型 {#framework-types}

根据你使用的框架，你需要将该框架的类型添加到 `tsconfig.json` 的 types 属性中，并安装其类型定义。如果你希望获得内置断言库 [`expect-webdriverio`](https://www.npmjs.com/package/expect-webdriverio) 的类型支持，这一点尤为重要。

例如，如果你决定使用 Mocha 框架，则需要安装 `@types/mocha` 并像下面这样添加它，以使所有类型全局可用：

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

`jasmine` 会加载 `@types/jasmine`，从而提供 `jasmine`、`spyOn` 和 `expectAsync`。使用 `@wdio/jasmine-framework` 时，全局 `expect` 对于 Jasmine 同步匹配器返回 `void`，对于 WebdriverIO 匹配器和 Jasmine 异步匹配器则返回 `Promise`。`expectAsync` 同样具有 WebdriverIO 匹配器。`expect-webdriverio` 导出的 `expect` 保留其 Jest 匹配器。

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

## 服务 {#services}

如果你使用了向浏览器作用域添加命令的服务，也需要将它们包含到 `tsconfig.json` 中。例如，如果你使用 `@wdio/lighthouse-service`，请确保也将其添加到 `types` 中，例如：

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

将服务和报告器添加到你的 TypeScript 配置中，还可以增强 WebdriverIO 配置文件的类型安全性。

## 类型定义 {#type-definitions}

运行 WebdriverIO 命令时，所有属性通常都已带有类型，因此你无需处理额外类型的导入。但在某些情况下，你希望预先定义变量。为了确保这些变量是类型安全的，你可以使用 [`@wdio/types`](https://www.npmjs.com/package/@wdio/types) 包中定义的所有类型。例如，如果你想为 `webdriverio` 定义 remote 选项，可以这样做：

```ts
import type { Options } from '@wdio/types'

// 这是一个你可能希望直接导入类型的示例
const remoteConfig: Options.WebdriverIO = {
    hostname: 'http://localhost',
    port: '4444' // 错误：类型“string”不能赋值给类型“number”。ts(2322)
    capabilities: {
        browserName: 'chrome'
    }
}

// 对于其他情况，你可以使用 `WebdriverIO` 命名空间
export const config: WebdriverIO.Config = {
  ...remoteConfig
  // 其他配置选项
}
```

## 技巧与提示 {#tips-and-hints}

### 编译与 Lint {#compile--lint}

为了完全安全，你可以考虑遵循以下最佳实践：使用 TypeScript 编译器编译代码（运行 `tsc` 或 `npx tsc`），并在 [pre-commit hook](https://github.com/typicode/husky) 上运行 [eslint](https://www.npmjs.com/package/@typescript-eslint/eslint-plugin)。