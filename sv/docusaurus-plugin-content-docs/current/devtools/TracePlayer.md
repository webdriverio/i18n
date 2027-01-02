---
id: trace-player
title: Trace-spelare
description: "Öppna artefakter från trace-läget i show-trace-spelaren eller i den webbaserade spelaren på trace.webdriver.io för uppspelning och granskning, länka till dem eller läs in dem i andra trace-visare."
---

`show-trace`-spelaren öppnar alla traces som skapats i [Trace Mode](/docs/devtools/wdio/trace-mode) direkt i WebdriverIO DevTools-gränssnittet – ett dedikerat, skrivskyddat **spelarläge** för uppspelning offline, granskning och diffning av AI-agenter.

Samma spelare finns också som webbsida på [trace.webdriver.io](https://trace.webdriver.io), utan att något behöver installeras; se [Webbaserad spelare](#hosted-player).

## Demo {#demo}

![Trace Player Demo](/img/devtools/trace-player.gif)

## `show-trace` – förstapartsspelaren {#show-trace--the-first-party-player}

Öppna en trace i DevTools-gränssnittet:

```sh
show-trace trace-<sessionId>.zip          # bin on PATH after install
npx show-trace trace-<sessionId>.zip      # or via npx
pnpm show-trace trace-<sessionId>.zip     # from the devtools monorepo
npx show-trace test-results/              # a folder of per-test zips opens as a list of tests
```

`show-trace`-binären levereras med varje adapter (`@wdio/devtools-service`, `@wdio/nightwatch-devtools`, `@wdio/selenium-devtools`), så den finns tillgänglig i alla projekt som installerar någon av dem, utan extra beroenden. Den är också en binär i själva `@wdio/devtools-backend`, så ett projekt utan JavaScript-adapter (till exempel ett Python-projekt) kan köra `npx -p @wdio/devtools-backend show-trace <trace.zip>`. Den startar samma DevTools-gränssnitt i ett dedikerat **spelarläge** och öppnar det i din webbläsare:

- **Åtgärdslista** (vänster) – de inspelade kommandona, med en **Metadata**-flik bredvid. En väntan är en rad med de kommandon som dess villkor utfärdade kapslade under sig, hopfällda om inte väntan misslyckades eller innehåller den markerade raden; se [Waits](/docs/devtools/wdio/trace-mode#waits).
- **Webbläsarpanel** (mitten) – den rekonstruerade sidan för den valda åtgärden (se [DOM-tidsresor](#trace-player-features) nedan). När tracen innehåller en filmremsa/video växlar en **Snapshot / Screencast**-knapp till den inspelade videon.
- **Tidslinjeremsa** (överst) – en filmremsa med miniatyrer på sina positioner i verklig tid plus en skrubbningslist med ett dragbart uppspelningshuvud. Klicka på en miniatyr eller dra var som helst för att söka.
- **Kontrollfält** – spela upp/pausa, stega och hastighet.
- **Dockningsflikar** (nederst) – **Source**, **Log**, **Console**, **Network**, **Errors** (var och en med en siffra för antalet), plus de spelarspecifika flikarna **A11y** och **Transcript**. Klicka på en rad i **Network** för att se detaljer om begäran (headers, timing, status).
- **Kortkommandon** – `Space` spela upp/pausa, `←`/`→` stega mellan åtgärder, `Home`/`End` hoppa till första/sista, `,`/`.` ändra hastighet, `/` fokusera filtret, `?` visa alla kortkommandon.

> Accepterar `.zip`-filer, eller mappar som genomsöks efter sådana; zippa en `ndjson-directory`-trace först, eller öppna den i en annan kompatibel visare. Samma kortkommandon fungerar i den live-dashboarden (`←`/`→` går igenom kommandolistan, `?` visar hjälp).

### Öppna en hel körning {#opening-a-whole-run}

Med [`traceGranularity: 'test'`](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) skriver varje test sin egen `trace.zip`, så en körning är en mapp med sådana. Ge `show-trace` mappen, eller flera zip-filer, så listar spelaren varje trace bredvid tidslinjen: en rad per test med dess utfall, misslyckade först och därefter i den ordning de kördes. Att välja en rad spelar upp den tracen utan att ladda om (`↑`/`↓` flyttar mellan rader, `Enter` öppnar en).

```sh
npx show-trace test-results/                     # every zip under the folder, subfolders included
npx show-trace a/trace.zip b/trace.zip           # several zips
```

- Varje zip-fil läses en gång, medan listan fylls på, och sparas tills den väljs.
- Allt i mappen som inte är en `.zip` (skärmbilder, videor, artefaktmanifestet) hoppas över. En zip-fil som inte kan öppnas ligger kvar i listan med orsaken, och resten öppnas som vanligt.
- En zip-fil registrerar inget teststatus, så utfallet läses från själva tracen: **failed** när en åtgärd eller ett steg i den misslyckades, **passed** när den innehåller åtgärder och ingen misslyckades, **unknown** när den inte innehåller några. En assertion som inte registrerar någon rad (Nightwatchs `expect`-API, eller en `expect` som en spec importerar från `@jest/globals` i stället för att använda jests globala) kan få ett test att misslyckas vars trace ändå visas som godkänd.
- En enskild zip-fil öppnas precis som tidigare, utan lista.

### Öppna en trace som någon annan har spelat in {#opening-a-trace-someone-else-recorded}

En uppspelad trace kör inga skript. Sidan som en trace spelade in renderas i en sandlådad ram, och dess skript, inline-händelsehanterare, `srcdoc`- och `javascript:`-URL:er tas bort vid varje uppdatering, i `show-trace` såväl som i live-dashboarden, så en trace från någon annan kan öppnas säkert. Dess stilmallar och typsnitt spelas upp från tracen när den har sparat dem (`traceResources`, på som standard); dess bilder, och stilmallar som en trace inte har sparat, laddas fortfarande från webbplatsen som testas.

Att öppna en trace innebär ändå att öppna en inspelning av den körningen: den innehåller allt som körningen visade eller skrev (se [Begränsningar för Trace Mode](/docs/devtools/limitations)).

### Funktioner i trace-spelaren {#trace-player-features}

Utöver att stega mellan statiska bildrutor rekonstruerar och korsrefererar spelaren körningen:

- **DOM-tidsresor** – webbläsarpanelen spelar upp den inspelade strömmen av DOM-mutationer (och formulärfältens tillstånd – inmatningens `value`, kryssrutans `checked`, inklusive fält som rensats tillbaka till tomma) för att bygga upp den *verkliga* DOM:en vid tidpunkten för den valda åtgärden, inte bara en skärmbild. Punkter som saknar inspelad bildruta (assertions, statiska väntningar) visar ändå sidans verkliga tillstånd.
- **Sparade stilmallar och typsnitt**: den uppspelade sidan renderas med de stilmallar och typsnitt som körningen använde, hämtade från arkivet i stället för från webbplatsen som testas, så den renderas likadant efter att webbplatsen har ändrats och för en webbplats du inte kan nå. Bilder laddas fortfarande från webbplatsen. Se [`traceResources`](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources).
- **A11y-flik + elementöverlägg ("pick locator")** – fliken **A11y** visar tillgänglighetsträdet (roller + tillgängliga namn) som spelades in för det valda kommandot. Slå på elementöverlägget i webbläsarramen för att markera varje element som testet interagerade med; **hovra** över en ruta för att markera dess rad i A11y-trädet, **klicka** för att kopiera en robust lokaliserare. Lokaliserare skrivs i den inspelande testkörarens dialekt: `a*=Logout` under WebdriverIO, `//a[contains(., "Logout")]` med en `By.xpath()`-bildtext under Selenium, och vanlig CSS under Nightwatch med XPath som reserv. I en inbyggd Appium-session visas de som `android=new UiSelector()…` eller `-ios predicate string:…`. Kopplingen är dubbelriktad – att hovra över en rad i trädet markerar elementet i ögonblicksbilden.
- **Transcript-flik + Copy-for-LLM** – fliken **Transcript** renderar körningens `transcript.md` (en sammanfattning i körningsordning som kan läsas av människor/LLM:er). Ett enda klick på **Copy** paketerar transkriptet med eventuella fel från misslyckade kommandon som färdig kontext att klistra in i en LLM.
- **Inmatningsmarkörer på tidslinjen** – varje åtgärd markeras på skrubbningslisten efter typ: tangentbordsåtgärder som en grön stapel, pekaråtgärder (som har en träffpunkt) som en blå punkt, övriga som ett vanligt streck – så att du kan se interaktionsrytmen med en blick.
- **Cucumber-kapsling** – Cucumber-körningar kapslas under sitt scenario i åtgärdsträdet. Djupet varierar mellan adaptrar (Selenium kapslar Feature → Scenario → Step, WebdriverIO Scenario → Step, Nightwatch Feature → Scenario); se [Stöd för flera ramverk](/docs/devtools/cross-framework).
- **Tät filmremsskrubbning** – med [`filmstrip`](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) aktiverat packar tidslinjen de täta bildrutorna för mjuk skrubbning i stället för hopp med en bildruta per åtgärd.
- **Sparade stilmallar och typsnitt**: den uppspelade sidan renderas med de stilmallar och typsnitt som körningen använde, hämtade från arkivet i stället för från webbplatsen som testas, så den renderas likadant efter att webbplatsen har ändrats, för en webbplats som visaren inte kan nå, och från en `https`-sida som spelar upp en `http`-webbplats. Bilder laddas fortfarande från webbplatsen. Adapteralternativet `traceResources` avgör vad en trace sparar: `'styles'` (standard) sparar stilmallar och typsnitt, `'none'` sparar ingenting.

## Webbaserad spelare {#hosted-player}

[trace.webdriver.io](https://trace.webdriver.io) är samma spelare som en webbsida, för att öppna en trace utan att installera något. Välj en eller flera `.zip`-filer med dess Open-knapp, eller släpp zip-filer eller en mapp med sådana på sidan; flera zip-filer öppnas som en körning, listade per test, precis som i `show-trace`. En webbläsares fildialog väljer filer eller mappar, aldrig båda, så släpp en mapp i stället för att välja den.

- **Ingenting laddas upp.** Arkivet tolkas i webbläsarfliken och skickas ingenstans, vilket är viktigt eftersom en trace registrerar allt som körningen visade eller skrev.
- **Skrivskyddad.** Körkontroller saknas, precis som i `show-trace`.
- **Opålitliga traces är säkra att öppna.** En trace från någon annan kör inga skript: dess uppspelade sida renderas utan något av dess skript, i den webbaserade spelaren precis som i `show-trace` och live-dashboarden.
- **Stilar kommer från arkivet.** En uppspelad sida hämtar sina stilmallar och typsnitt från tracen och laddar sina bilder från webbplatsen som testas, precis som i `show-trace`. Från en `https`-sida blockerar webbläsaren `http`-bilder, och alla stilmallar som tracen inte har sparat, så en trace av en `http`-webbplats skriven med `traceResources: 'none'` kan renderas utan stil i den webbaserade spelaren men fullständigt i `show-trace`.

### Öppna en trace från en URL {#opening-a-trace-from-a-url}

Lägg till `?trace=<url>` för att ladda ner en zip-fil och öppna den, så att ett CI-jobb eller en felrapport kan länka direkt till en trace:

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip
```

- URL:en måste vara `https`, eller en sökväg på spelarens eget ursprung.
- Dess värd måste skicka en `Access-Control-Allow-Origin`-header som tillåter spelaren (`*` eller `https://trace.webdriver.io`). Utan den vägrar webbläsaren nedladdningen och spelaren meddelar detta.
- Begäran skickar inga cookies, autentiseringsuppgifter eller referrer, så en privat artefakt behöver en URL som själv utgör autentiseringen, till exempel en försignerad länk. Spelaren namnger en nedladdning endast efter dess värd och sökväg, aldrig dess query.
- En URL med en egen query, till exempel en signerad länk, kan klistras in som den är när `trace` är den sista parametern: allt efter `trace=` tolkas då som URL:en, inklusive `&`-parametrar. I alla andra fall ska den procentkodas; en kodad URL slutar vid första okodade `&`, så andra parametrar kan följa efter den.
- En tom `trace=` avvisas, liksom en zip-fil över 512 MB (att öppna en sådan kräver några gånger dess storlek i minne) och ett innehåll som inte börjar som en zip-fil. En värd som inte skickar något på 30 sekunder ges upp.

Den nedladdade zip-filen tolkas sedan i fliken precis som en vald fil och skickas ingenstans.

## Länkar {#links}

Delen av adressen efter `#` anger en position i tracen, i den webbaserade spelaren och i `show-trace` likaså:

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip#action=call@12&tab=network
```

- `action=<callId>` öppnar tracen på den åtgärden, via dess `callId` i zip-filen (`call@12`, stabilt under zip-filens livstid).
- `tab=<tab>` öppnar den nedre fliken: `source`, `log`, `console`, `network`, `errors`, `a11y` eller `transcript`.

Spelaren skriver om adressen när du väljer åtgärder och flikar, utan att lägga till historikposter, så adressfältet länkar alltid till det du tittar på; kopiera det för att dela den vyn. En länk gäller för den trace som sidan öppnades med, och igen varje gång du själv redigerar delen efter `#`. Att öppna en annan trace manuellt rensar länken och `?trace=`-URL:en, eftersom adressen inte längre anger det som visas på skärmen. En åtgärd eller flik som tracen inte har ignoreras. När flera traces är öppna som en körning innehåller länken endast fliken, eftersom den inte anger någon post i körningen.

När en trace öppnas behålls den nedre flik du senast hade öppen i stället för att växla till **Log**; en länks `tab=` har företräde. Att välja en åtgärd visar sedan dess detaljer i **Log**.

## Andra trace-visare {#other-trace-viewers}

Eftersom artefakten använder ett portabelt, standardiserat diskformat för trace-visare öppnas samma `.zip` (eller katalog) även i kompatibla **fristående trace-visare**, och – eftersom formatet är detsamma – i en **Allure-rapports inbäddade trace-visare** (Allure ≥ 2.35). De renderar:
- Tidslinje över åtgärder med tidsåtgång
- Skärmbilder per åtgärd
- Ögonblicksbilder av element
- Nätverksvattenfall
- Konsolhändelser

För användning av LLM:er/agenter, läs `transcript.md` direkt – det är en kompakt Markdown-rendering av åtgärderna med selektorer och värden.

Trace-pipelinen (åtgärdsmappning, serialiserare för ögonblicksbilder, NDJSON-skrivare, zip-/katalogskrivare) delas mellan adaptrar via [`@wdio/devtools-trace`](https://github.com/webdriverio/devtools/tree/main/packages/trace), så artefaktens struktur är identisk oavsett vilken adapter som skapade den – se [Stöd för flera ramverk](/docs/devtools/cross-framework).