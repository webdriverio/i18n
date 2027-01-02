---
id: testlens
title: TestLens
description: "Hoppa från ett test eller kommando i DevTools-gränssnittet direkt till dess källkodsrad, i fliken Source eller i VS Code, med TestLens."
---

TestLens erbjuder intelligent kodnavigering mellan DevTools-gränssnittet och dina testkällfiler. Klicka på valfritt test eller kommando i gränssnittet för att öppna dess källkod på exakt rätt rad i instrumentpanelens **Source**-flik, och därifrån öppna filen i VS Code.

**Så fungerar det:**
- **Visuell testhierarki** - Se din teststruktur (sviter, tester, scenarier) i en trädvy
- **Källmappning** - Varje test länkar till sin exakta plats i dina källfiler
- **Navigering med ett klick** - Klicka på valfritt test eller kommando för att visa dess källkodsrad i **Source**-fliken
- **Redigeringslänk** - Source-flikens länk **Open in editor** öppnar filen på den raden i VS Code (`vscode://file/...`)

Denna sömlösa koppling mellan gränssnitt och kod snabbar upp felsökningen genom att eliminera manuellt kodsökande när du undersöker misslyckade tester.

## Demo {#demo}

### 🔍︎ TestLens {#︎-testlens}
![TestLens Demo](/img/devtools/testlens.gif)