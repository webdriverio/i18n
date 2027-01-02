---
id: typegeneration
title: 타입 생성
description: "프로토콜 스펙이 TypeScript 타입, 타입 테스트, API 문서로 변환되는 과정과 재생성 전에 수정해야 하는 소스 파일을 알아봅니다."
---
프로토콜 스펙이 TypeScript 타입, 타입 테스트, API 문서로 변환되는 과정입니다.
에이전트: 생성된 파일을 직접 수정하지 마세요. 이 차트에 있는 소스를 변경한 후
다시 생성하세요.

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

## 수정할 항목 {#what-to-edit}

| 변경하려는 대상 | 수정할 위치 | 실행할 명령 |
|--------------------|-----------|----------|
| WebDriver / Appium / 벤더 명령의 형태 | `packages/wdio-protocols/src/protocols/*.ts` | `pnpm run compile:all` 및 `pnpm run test:typings:webdriver` |
| 사용자 대상 `browser.*` / `$().*` 명령 | `packages/webdriverio/src/commands/**` 및 해당 단위 테스트와 타입 스니펫 | `pnpm run test:package webdriverio` 및 `pnpm run test:typings:webdriverio` |
| BiDi 타입 | `infra/bidiCodegen/` | `pnpm run generate:bidi` |
| 명령 API 문서 텍스트 | webdriverio 명령의 JSDoc | `pnpm run docs:generate` |
| 프로토콜 API 문서 텍스트 | 프로토콜 스펙의 `description` / `ref` | `pnpm run docs:generate` |

[상위 수준 개요](/docs/flowcharts/highleveloverview)도 참조하세요. 프로토콜 스펙은
`packages/wdio-protocols`에서 관리하며, 컴파일러 플러그인은
`infra/compiler/src/type-generation`에 있습니다.