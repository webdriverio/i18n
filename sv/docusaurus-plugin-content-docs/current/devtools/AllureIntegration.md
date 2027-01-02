---
id: allure
title: Allure-integration
description: "Bifoga artefakter från DevTools trace-läge, såsom trace-zipfiler, skärmbilder och videor, automatiskt till din Allure-rapport."
---

Artefakter från trace-läge (trace-zipfilen samt varje tests skärmbild och video per test) bifogas automatiskt till en Allure-rapport, så att du kan öppna dem direkt från rapporten. Se [Trace Mode](/docs/devtools/wdio/trace-mode) för hur du aktiverar trace-läge och skapar dessa artefakter.

När en Allure-reporter finns bifogas artefakter från trace-läge automatiskt till Allure-rapporten, utan någon extra konfiguration:

- **`traceGranularity: 'test'`**: varje tests `trace.zip` (`application/zip`, en nedladdning som öppnas i `show-trace`), `screenshot` (`image/png`, inline) och `video` (`video/webm`, inline) bifogas till det testets kort. Det här är den granularitet som ska användas för en Allure-rapport per test. Kodning av `video` per test kräver `ffmpeg` i `PATH`.
- **`traceGranularity: 'session'` / `'spec'`**: en trace som spänner över en session/spec skrivs till disk och listas i [artefaktmanifestet](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest), men bifogas **inte** till enskilda testkort. En session-/spec-trace slutförs först efter att alla dess tester har körts, och då är deras Allure-kort redan stängda och det finns inget öppet test att bifoga till. För att ändå visa den kan du efterbearbeta manifestet i din egen `onComplete`-hook.

Stöd per adapter:

| Adapter | Bifogningsmekanism |
|---|---|
| **WebdriverIO** | Fullt stöd via `addAttachment` i `@wdio/allure-reporter`. |
| **Selenium** | Via `attachment()` i `allure-js-commons`. Den är runtime-agnostisk, bifogar under valfri Allure-runner-adapter och kräver en aktiv `allure-js-commons`-runtime. |
| **Nightwatch** | **Endast generering**: filer och manifest skrivs men bifogas inte inline (inget live-API för Allure-bifogning). |

**Inbäddad trace viewer.** Eftersom arkivet använder ett portabelt, standardiserat diskformat för trace viewer kan en Allure-rapports egen **inbäddade trace viewer** (Allure ≥ 2.35) öppna den bifogade `trace.zip` direkt i rapporten.

**Brus i rapporten.** I trace-läge tar inspelningen en `takeScreenshot` per åtgärd för att bygga tidslinjen. Allure loggar varje WebDriver-kommando som ett steg och en skärmbild per `takeScreenshot`. Tysta det flödet med reporterns egna alternativ. Trace-, skärmbilds- och videobilagorna påverkas inte:

```ts
reporters: [
  ['allure', {
    outputDir: 'allure-results',
    disableWebdriverStepsReporting: true,
    disableWebdriverScreenshotsReporting: true
  }]
]
```