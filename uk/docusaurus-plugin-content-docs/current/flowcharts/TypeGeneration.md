---
id: typegeneration
title: Генерація типів
description: "Дізнайтеся, як специфікації протоколів перетворюються на типи TypeScript, тести типізації та документацію API, і які вихідні файли слід редагувати перед повторною генерацією."
---
Як специфікації протоколів перетворюються на типи TypeScript, тести типізації та документацію API.
Агенти: не редагуйте згенеровані файли вручну — змініть джерело на цій діаграмі
та виконайте генерацію повторно.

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

## Що редагувати {#what-to-edit}

| Що ви хочете змінити | Редагуйте це | Потім виконайте |
|--------------------|-----------|----------|
| Структуру команди WebDriver / Appium / постачальника | `packages/wdio-protocols/src/protocols/*.ts` | `pnpm run compile:all` та `pnpm run test:typings:webdriver` |
| Команду `browser.*` / `$().*`, доступну користувачам | `packages/webdriverio/src/commands/**`, а також її модульний тест і фрагмент типізації | `pnpm run test:package webdriverio` та `pnpm run test:typings:webdriverio` |
| Типи BiDi | `infra/bidiCodegen/` | `pnpm run generate:bidi` |
| Текст документації API команд | JSDoc для команди webdriverio | `pnpm run docs:generate` |
| Текст документації API протоколу | `description` / `ref` у специфікації протоколу | `pnpm run docs:generate` |

Див. також [Загальний огляд](/docs/flowcharts/highleveloverview). Специфікації протоколів
належать пакету `packages/wdio-protocols`; плагін компілятора знаходиться в
`infra/compiler/src/type-generation`.