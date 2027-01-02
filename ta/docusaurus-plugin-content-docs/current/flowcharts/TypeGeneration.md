---
id: typegeneration
title: வகை உருவாக்கம்
description: "நெறிமுறை விவரக்குறிப்புகள் எவ்வாறு TypeScript வகைகள், typings சோதனைகள் மற்றும் API ஆவணங்களாக மாற்றப்படுகின்றன என்பதையும், மீண்டும் உருவாக்குவதற்கு முன் எந்த மூலக் கோப்புகளைத் திருத்த வேண்டும் என்பதையும் காணுங்கள்."
---
நெறிமுறை விவரக்குறிப்புகள் எவ்வாறு TypeScript வகைகள், typings சோதனைகள் மற்றும் API ஆவணங்களாக மாறுகின்றன.
Agents: உருவாக்கப்பட்ட கோப்புகளைக் கைமுறையாகத் திருத்த வேண்டாம் — இந்த விளக்கப்படத்தில் உள்ள மூலத்தை மாற்றி
மீண்டும் உருவாக்கவும்.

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

## எதைத் திருத்த வேண்டும் {#what-to-edit}

| நீங்கள் மாற்ற விரும்புவது | இதைத் திருத்தவும் | பின்னர் இயக்கவும் |
|--------------------|-----------|----------|
| ஒரு WebDriver / Appium / vendor கட்டளையின் வடிவம் | `packages/wdio-protocols/src/protocols/*.ts` | `pnpm run compile:all` மற்றும் `pnpm run test:typings:webdriver` |
| பயனர் பயன்படுத்தும் ஒரு `browser.*` / `$().*` கட்டளை | `packages/webdriverio/src/commands/**` உடன் அதன் unit சோதனை மற்றும் typings துணுக்கு | `pnpm run test:package webdriverio` மற்றும் `pnpm run test:typings:webdriverio` |
| BiDi வகைகள் | `infra/bidiCodegen/` | `pnpm run generate:bidi` |
| கட்டளை API ஆவண உரை | webdriverio கட்டளையில் உள்ள JSDoc | `pnpm run docs:generate` |
| நெறிமுறை API ஆவண உரை | நெறிமுறை விவரக்குறிப்பின் `description` / `ref` | `pnpm run docs:generate` |

[உயர்நிலை மேலோட்டம்](/docs/flowcharts/highleveloverview) என்பதையும் காணுங்கள். நெறிமுறை விவரக்குறிப்புகள்
`packages/wdio-protocols` இற்குச் சொந்தமானவை; compiler plugin
`infra/compiler/src/type-generation` இல் உள்ளது.