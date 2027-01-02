---
id: network-logs
title: Nätverksloggar
description: "Inspektera varje HTTP-förfrågan och -svar som DevTools fångar under ett test för att felsöka API-anrop, datalaster och långsamma förfrågningar."
---

Övervaka och inspektera all nätverksaktivitet under dina tester. DevTools fångar varje HTTP-förfrågan och -svar, vilket ger dig fullständig insyn i API-anrop, resursinläsning och nätverkstiming – precis som webbläsarens DevTools.

**Vad som fångas:**
- **Förfrågningsdetaljer** – URL, metod, headers, frågeparametrar, förfrågningskropp
- **Svarsdata** – statuskod, svarsheaders, svarskropp, timing
- **Resurstyper** – XHR/Fetch-förfrågningar, skript, stilmallar, bilder med mera
- **Prestandamått** – förfrågningstiming, varaktighet och nätverksvattenfall

Detta är ovärderligt för att felsöka API-problem, identifiera långsamma förfrågningar, validera datalaster och förstå din applikations nätverksbeteende under tester.

## Förfrågningar som fortfarande väntar {#requests-still-waiting}

En förfrågan listas när webbläsaren skickar den, och dess rad kompletteras när svaret anländer. En förfrågan som fortfarande väntar när testet avslutas, till exempel ett långsamt API som testet fick timeout på, ligger kvar i listan utan status, både i dashboarden och i en återöppnad trace, så att tracen visar att den skickades. En förfrågan som webbläsaren gav upp listas som misslyckad tillsammans med sitt fel, något som en förfrågan som fortfarande väntar aldrig har.

I Nightwatch utan dess `bidi`-alternativ listar Chromes prestandalogg en förfrågan när en läsning av loggen visar att den startat, och kompletterar dess rad vid den läsning som visar att den avslutats. Där endast sidans egen Resource Timing fyller fliken (se nedan) visas en förfrågan först när den är klar.

## Med WebDriver BiDi {#with-webdriver-bidi}

Chrome- och Firefox-sessioner rapporterar varje förfrågan via WebDriver BiDi, med drivrutinens timing, status och headers. BiDi rapporterar inga kroppar, så ett `fetch`- / `XMLHttpRequest`-anrop som sidan gör registreras även av den injicerade insamlarens patch, och dess BiDi-rad bär de förfrågnings- och svarskroppar som patchen läste. Förfrågan listas fortfarande bara en gång, i varje adapter. Ett omdirigerat anrop är en enda förfrågan för sidan men en rad per hopp: dess förfrågningskropp finns på raden den skickades som (och på nästa när omdirigeringen skickar den på nytt: en 307 eller 308, eller en 301 eller 302 för allt utom en `POST`), och dess svarskropp på raden för sidan den hamnade på.

En sidladdnings eller ett formulärinskicks rad bär även den HTML som den besvarades med. BiDis händelser innehåller aldrig någon kropp, så varje adapter registrerar en WebDriver BiDi-datainsamlare när den ansluter (WebdriverIO på nytt efter `reloadSession`) och läser varje sidas svar från webbläsaren, upp till 10 MiB per sida. Endast HTML-sidor som serveras som UTF-8 läses; en omdirigering som webbläsaren följde, en PDF som öppnats direkt, skript, stilmallar och bilder listas utan sitt innehåll. En webbläsare eller klient utan datainsamlare (WebdriverIO före 10) listar sidladdningar som tidigare.

## Utan WebDriver BiDi {#without-webdriver-bidi}

Safari och varje session som Appium betjänar (Safari på iOS, Chrome på Android) exponerar inget WebDriver BiDi, så där fylls Nätverksfliken av sidan själv, genom samma injicerade insamlare som registrerar DOM:en. Den använder två av sidans egna källor:

- **`fetch` / `XMLHttpRequest`-patch**: varje anrop som sidan gör bär sin metod, sina headers, sin status och sin kropp.
- **Resource Timing-buffert**: varje inläsning som webbläsaren gjort (dokumentet, skript, stilar, bilder, typsnitt) med sina timingfaser och sin storlek, plus en status i Chromium. Bufferten läses när insamlaren installeras, så inläsningar som gjordes innan den fanns inkluderas.

Resource Timing kan inte se headers eller kroppar, och i Safari rapporterar den ingen status. Varje sådan rad anger detta i sitt detaljkort, en rad utan status färgas som okänd snarare än som misslyckad eller pågående, och metodkolumnen visar ett streck där webbläsaren inte anger någon. I en trace bär radens `trace.network`-post `_source: "resource-timing"` och den fångade `_resourceType`, så att en återöppnad trace renderar samma rad. En förfrågan som båda källorna såg listas en gång.

När BiDi betjänar sessionen, vilket innebär att den har levererat en nätverkshändelse och inte bara accepterat en prenumeration, tas Resource Timing-raderna bort så att varje förfrågan listas en gång. I Nightwatch uppgraderar Chromes prestandalogg dessa rader på plats med de headers och den status den har.

En session för en native-app har inget dokument, så ingen av källorna är tillämplig. Dess nätverk kan i stället läsas från pluginet appium-interceptor när sessionen anger `appium:intercept: true` på en Appium 3-server; se [Nätverk för native-appar](/docs/devtools/mobile#native-app-network).

## Demo {#demo}

### 🌐 Nätverksloggar {#-network-logs}
![Network Logs](/img/devtools/network-logs.gif)