---
id: typegeneration
title: 类型生成
description: "了解协议规范如何转换为 TypeScript 类型、类型测试和 API 文档，以及在重新生成之前应编辑哪些源文件。"
---
协议规范如何转换为 TypeScript 类型、类型测试和 API 文档。
Agent 须知：不要手动编辑生成的文件——请修改本图中的源文件，然后重新生成。

```mermaid
graph TD
    SPEC["Hand-authored specs<br>packages/wdio-protocols/src/protocols/*.ts"] --> AGG["infra/utils/src/protocols.ts<br>exports PROTOCOLS"]
    AGG --> COMP["@wdio/compiler<br>infra/compiler type-generation plugin"]
    COMP --> GEN["Generated types<br>packages/wdio-protocols/src/commands<br>gitignored — do not edit"]
    GEN --> WD["webdriver client<br>implements protocol HTTP / BiDi"]
    GEN --> WDIO["webdriverio commands<br>JSDoc on src/commands/**"]
    WD --> TYPWD["tests/typings/webdriver"]
    WDIO --> TYPWDIO["tests/typings/webdriverio<br>mocha / jasmine / cucumber"]
    TYPWD --> TSC["pnpm run test:typings"]
    TYPWDIO --> TSC
    WDIO --> DOCS["pnpm run docs:generate<br>website/docs/api command pages"]
    SPEC --> PROTODOCS["protocolDocs.ts<br>website protocol API pages"]
    CDDL["infra/bidiCodegen CDDL pipeline"] --> BIDI["packages/webdriver/src/bidi<br>pnpm run generate:bidi"]
    BIDI --> WD
```

## 需要编辑的内容 {#what-to-edit}

| 你想要修改的内容 | 编辑此处 | 然后运行 |
|--------------------|-----------|----------|
| WebDriver / Appium / 厂商命令的结构 | `packages/wdio-protocols/src/protocols/*.ts` | `pnpm run compile:all` 和 `pnpm run test:typings:webdriver` |
| 面向用户的 `browser.*` / `$().*` 命令 | `packages/webdriverio/src/commands/**` 及其单元测试和类型片段 | `pnpm run test:package webdriverio` 和 `pnpm run test:typings:webdriverio` |
| BiDi 类型 | `infra/bidiCodegen/` | `pnpm run generate:bidi` |
| 命令 API 文档文本 | webdriverio 命令上的 JSDoc | `pnpm run docs:generate` |
| 协议 API 文档文本 | 协议规范中的 `description` / `ref` | `pnpm run docs:generate` |

另请参阅[高层概览](/docs/flowcharts/highleveloverview)。协议规范由 `packages/wdio-protocols` 负责维护；编译器插件位于 `infra/compiler/src/type-generation`。