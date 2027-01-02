---
id: interactive-test-rerunning
title: Interaktiv omkörning och visualisering av tester
description: "Se testerna köras med live-förhandsvisningar av webbläsaren och skärmbilder per kommando, och kör sedan om enskilda tester eller sviter från DevTools-gränssnittet."
---

Se dina tester köras i realtid med live-förhandsvisningar av webbläsaren och automatiska skärmbilder som tas efter varje WebDriver-kommando. Gränssnittet visar en fullständig visuell tidslinje över testkörningen och visar webbläsarens exakta tillstånd vid varje steg.

När din första testkörning är klar kan du klicka på valfritt testfall eller valfri svit i DevTools-gränssnittet för att köra om det direkt. Du behöver då inte starta om hela testkörningen eller ändra din kod, vilket avsevärt snabbar upp felsökningen.

**Huvudfunktioner:**
- **Visualisering i realtid** - Automatisk skärmbildstagning efter varje kommando (click, toBeExisting osv.)
- **Live-förhandsvisning av webbläsaren** - Se programmets aktuella tillstånd under testkörningen
- **Kommandotidslinje** - Visa detaljerade loggar med tidsstämplar för varje åtgärd
- **Interaktiv omkörning** - Klicka på valfritt test eller valfri svit för att köra om det direkt
- **Samma dashboard-fönster** - Omkörningar strömmas in i det befintliga dashboard-fönstret, utan att nya flikar öppnas
- **Omkörningar återanvänder en webbläsare** - Den första omkörningen av en spec-fil startar en webbläsare och håller den öppen; varje senare omkörning av den filen ansluter till den, så ingen launcher, drivrutin eller webbläsare startas och sidor laddas från webbläsarens cache. Webbläsaren återställs före varje sådan omkörning (extra fönster stängs, cookies raderas, lagringen för den senaste origin rensas och sidan lämnas på `about:blank`). Kör alla, Cucumber, flera capabilities och andra runners startar en ny testprocess som tidigare; stäng av det med `warmReruns: false`. Stopp avslutar den bevarade sessionen, och när dashboarden stängs avslutas alla. Drivrutinen bakom en bevarad session stoppas tillsammans med den om WebdriverIO startade drivrutinen; en drivrutin som din konfiguration ansluter till (en `port`, en fjärrvärd eller sökväg, eller molnuppgifter) lämnas igång. En omkörning som avslutas innan den når den bevarade sessionen, till exempel en vars redigerade konfiguration inte går att läsa in, avslutar den sessionen, så att nästa omkörning av filen startar en ny webbläsare. Detsamma gäller en omkörning som avbryts eller kraschar innan den hunnit städa upp, eftersom sessionen fortfarande kan innehålla det som den körningen satte upp
- **Rullningsbar historik** - Granska valfri tidpunkt i testkörningen
- **Bevakningsläge** - Med `wdio run wdio.conf.ts --watch` rapporterar varje körning efter att en spec-fil ändrats till samma dashboard: omkörningen ansluter till den webbläsarsession som den senaste körningen lämnade öppen och visas som en ny körning

## Demo {#demo}

### ▶️ Testkörare {#️-test-runner}
![Test Runner Demo](/img/devtools/test-runner.gif)

### 🛠️ Testomkörare {#️-test-rerunner}
![Test Rerunner Demo](/img/devtools/test-rerunner.gif)

### 🛑 Stoppa testkörare {#-stop-test-runner}
![Stop Test Runner Demo](/img/devtools/stop-runner.gif)

### ⚡ Åtgärder, ögonblicksbild och kommandologgar {#-actions-snapshot--command-logs}
![Actions, Snapshot & Command Logs Demo](/img/devtools/actions-command-logs.gif)