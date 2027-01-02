---
id: typegeneration
title: Tạo kiểu dữ liệu
description: "Tìm hiểu cách các đặc tả giao thức được chuyển thành kiểu TypeScript, bài kiểm thử typings và tài liệu API, cùng những tệp nguồn cần chỉnh sửa trước khi tạo lại."
---
Cách các đặc tả giao thức trở thành kiểu TypeScript, bài kiểm thử typings và tài liệu API.
Dành cho agent: không chỉnh sửa thủ công các tệp được tạo tự động. Hãy thay đổi mã nguồn trong sơ đồ này
rồi tạo lại.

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

## Cần chỉnh sửa gì {#what-to-edit}

| Bạn muốn thay đổi | Chỉnh sửa tại | Sau đó chạy |
|--------------------|-----------|----------|
| Cấu trúc của một lệnh WebDriver / Appium / lệnh riêng của nhà cung cấp | `packages/wdio-protocols/src/protocols/*.ts` | `pnpm run compile:all` và `pnpm run test:typings:webdriver` |
| Một lệnh `browser.*` / `$().*` dành cho người dùng | `packages/webdriverio/src/commands/**` cùng với unit test và đoạn mã typings tương ứng | `pnpm run test:package webdriverio` và `pnpm run test:typings:webdriverio` |
| Kiểu BiDi | `infra/bidiCodegen/` | `pnpm run generate:bidi` |
| Nội dung tài liệu API của lệnh | JSDoc trên lệnh webdriverio | `pnpm run docs:generate` |
| Nội dung tài liệu API của giao thức | `description` / `ref` trong đặc tả giao thức | `pnpm run docs:generate` |

Xem thêm [Tổng quan cấp cao](/docs/flowcharts/highleveloverview). Các đặc tả giao thức
thuộc quyền quản lý của `packages/wdio-protocols`; plugin của trình biên dịch nằm trong
`infra/compiler/src/type-generation`.