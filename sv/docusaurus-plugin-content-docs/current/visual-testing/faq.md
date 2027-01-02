---
id: faq
title: Vanliga frågor
description: "Hitta svar på vanliga frågor om visuell testning, till exempel hur du uppdaterar baslinjer, åtgärdar installationsfel för canvas och uppgraderar till v10."
---

### Behöver jag använda metoderna `save(Screen/Element/FullPageScreen)` när jag vill köra `check(Screen/Element/FullPageScreen)`? {#do-i-need-to-use-a-savescreenelementfullpagescreen-methods-when-i-want-to-run-checkscreenelementfullpagescreen}

Nej, det behöver du inte. `check(Screen/Element/FullPageScreen)` gör detta automatiskt åt dig.

### Mina visuella tester misslyckas med en skillnad, hur kan jag uppdatera min baslinje? {#my-visual-tests-fail-with-a-difference-how-can-i-update-my-baseline}

Du kan uppdatera baslinjebilderna via kommandoraden genom att lägga till argumentet `--update-visual-baseline`. Detta kommer att

-   automatiskt kopiera den faktiska skärmdumpen och lägga den i baslinjemappen
-   låta testet passera om det finns skillnader, eftersom baslinjen har uppdaterats

**Användning:**

```sh
npm run test.local.desktop  --update-visual-baseline
```

När du kör med loggning i info-/debug-läge kommer du att se följande loggar

```logs
[0-0] ..............
[0-0] #####################################################################################
[0-0]  INFO:
[0-0]  Updated the actual image to
[0-0]  /Users/wswebcreation/Git/wdio/visual-testing/localBaseline/chromel/demo-chrome-1366x768.png
[0-0] #####################################################################################
[0-0] ..........
```

### Width and height cannot be negative {#width-and-height-cannot-be-negative}

Det kan hända att felet `Width and height cannot be negative` kastas. I 9 fall av 10 beror detta på att man skapar en bild av ett element som inte är i vyn. Se alltid till att elementet är i vyn innan du försöker skapa en bild av elementet.

### Installationen av Canvas på Windows misslyckades med Node-Gyp-loggar {#installation-of-canvas-on-windows-failed-with-node-gyp-logs}

Om du stöter på problem med Canvas-installationen på Windows på grund av Node-Gyp-fel, observera att detta endast gäller version 4 och lägre. För att undvika dessa problem kan du överväga att uppdatera till version 5 eller högre, som inte har dessa beroenden. Version 5 till 9 använde [Jimp](https://github.com/jimp-dev/jimp) för bildbehandling; version 10 och senare använder [fast-png](https://github.com/image-js/fast-png) och [Pixelmatch](https://github.com/mapbox/pixelmatch) utan några native-beroenden.

Om du fortfarande behöver lösa problemen med version 4, se:

-   avsnittet Node Canvas i guiden [Kom igång](/docs/visual-testing#system-requirements)
-   [det här inlägget](https://spin.atomicobject.com/2019/03/27/node-gyp-windows/) om att åtgärda Node-Gyp-problem på Windows. (Tack till [IgorSasovets](https://github.com/IgorSasovets))

### Jag uppgraderade till v11, varför ändrades en procentsats för avvikelse? {#i-upgraded-to-v11-why-did-a-mismatch-percentage-change}

I v11 är jämförelsemotorn pixelmatch 8, som mäter färgskillnader i färgrymden OKLab med HyAB-avståndet i stället för YIQ. Tröskelskalan (`0` till `1`) och `ignore*`-förinställningarna har inte ändrats, men antalet avvikande pixlar kan ändras något för samma bilder (ungefär −3 % till +3 % på verkliga skärmdumpar). Om en kontroll är beroende av en exakt procentsats för avvikelse eller en snäv tolerans, kontrollera den igen och uppdatera baslinjen med `--update-visual-baseline` endast när det nya resultatet är korrekt. Vissa korrigeringar kan också ändra en baslinje en gång, till exempel iOS-skärmdumpar av element som är större än visningsområdet, vilka inte längre har ett svart område. Se [migreringsguiden för v11](https://github.com/webdriverio/visual-testing/blob/main/docs/v11-migration.md).

### Jag uppgraderade till v10, varför misslyckas mina visuella tester? {#i-upgraded-to-v10-why-are-my-visual-tests-failing}

Jämförelsemotorn ändrades från ResembleJS till [Pixelmatch](https://github.com/mapbox/pixelmatch) i v10. Pixelmatch använder en perceptuell (YIQ) färgmodell i stället för rå RGB, så procentsatserna för avvikelse skiljer sig från v9. Dina tester är inte trasiga; baslinjerna behöver bara återskapas en gång. Kör dina tester med `--update-visual-baseline` för att acceptera de nya värdena, eller ta bort din baslinjemapp och låt `autoSaveBaseline` återskapa den.