---
id: devtools
title: DevTools
description: "Visualisera, styr och inspektera testkörningar i ett webbläsarbaserat felsökningsgränssnitt som fungerar med WebdriverIO, Nightwatch.js och Selenium WebDriver."
---

DevTools hjälper dig att ta reda på varför ett end-to-end-test misslyckas. Det visar varje stegs skärmdump, sida, nätverksförfrågningar och konsolutdata i en live-dashboard medan dina tester körs, och sparar samma information i uppspelningsbara trace-filer för fel i CI. Det fungerar med **WebdriverIO**, **Nightwatch.js**, **Selenium WebDriver** (valfri runner) och **Python Selenium**, i webbläsare och i Appium-appar.

## Vad det erbjuder {#what-it-provides}

- **Kör om tester selektivt** - Klicka på valfritt testfall eller testsvit för att köra om det direkt ([detaljer](/docs/devtools/wdio/interactive-test-rerunning))
- **Bevara och kör om (Jämför)** - Ta en ögonblicksbild av ett misslyckat test, kör om det och jämför de två körningarna sida vid sida, justerade efter kommando ([detaljer](/docs/devtools/wdio/preserve-and-rerun))
- **Felsök visuellt** - Se live-förhandsvisningar av webbläsaren med automatiska skärmdumpar efter varje kommando
- **Följ körningen** - Visa detaljerade kommandologgar med tidsstämplar och resultat
- **Övervaka nätverk och konsol** - Inspektera API-anrop och JavaScript-loggar ([nätverk](/docs/devtools/wdio/network-logs) · [konsol](/docs/devtools/wdio/console-logs))
- **Navigera till koden** - Hoppa direkt till testets källfiler med TestLens ([detaljer](/docs/devtools/wdio/testlens))
- **Spela in sessioner** - Kontinuerlig `.webm`-video av webbläsaren, per session ([detaljer](/docs/devtools/wdio/screencast))
- **Mobil** - Appium-sessioner (mobilwebbläsare, native- och hybridappar) i live- och trace-läge ([detaljer](/docs/devtools/mobile))
- **Trace-läge** - Headless insamling som producerar en portabel `trace.zip`-artefakt för offline-uppspelning eller användning av AI-agenter ([detaljer](/docs/devtools/wdio/trace-mode))

## Hur det fungerar {#how-it-works}

1. Starta dina tester som vanligt
2. DevTools öppnar automatiskt ett webbläsarfönster på `http://localhost:3000`
3. Gränssnittet visar testhierarki, förhandsvisning av webbläsaren, kommandotidslinje och loggar i realtid
4. När testerna är klara kan du klicka på valfritt test för att köra om det; omkörningen sker i en ny testprocess och strömmas till samma dashboard-fönster

## Välj ditt ramverk {#choose-your-framework}

- **[WebdriverIO](/docs/devtools/wdio)**: `@wdio/devtools-service` felsöker WebdriverIO-tester som körs med Mocha, Jasmine eller Cucumber, i webbläsare och Appium-appar.
- **[Nightwatch](/docs/devtools/nightwatch)**: `@wdio/nightwatch-devtools` felsöker Nightwatch.js-tester, i webbläsare och Appium-appar, utan några ändringar i dina tester.
- **[Selenium](/docs/devtools/selenium)**: `@wdio/selenium-devtools` felsöker Selenium WebDriver-tester i JavaScript som körs med Mocha, Jest, Cucumber eller ett vanligt skript.
- **[Python Selenium](/docs/devtools/selenium)**: `selenium-devtools-py` felsöker Python Selenium-tester som körs med pytest eller ett vanligt skript (se Python-flikarna).

För att öppna en trace-fil, kör `show-trace`. Det följer med varje adapter och med `@wdio/devtools-backend`, servern bakom dashboarden ([Trace Player](/docs/devtools/trace-player)).

## Felsök ett misslyckat test {#debug-a-failing-test}

Steg-för-steg-guider för att ta reda på varför ett test misslyckas, på din egen maskin, som ett instabilt (flaky) test eller endast i CI: [WebdriverIO](/docs/devtools/debug-webdriverio-tests), [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript och Python) och [Nightwatch](/docs/devtools/debug-nightwatch-tests).