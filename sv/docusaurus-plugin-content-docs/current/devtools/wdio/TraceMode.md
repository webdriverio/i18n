---
id: trace-mode
title: Spårningsläge
description: "Samla in headless-spårningsartefakter med DevTools spårningsläge och konfigurera format, granularitet, lagring, skärmdumpar, video och assertions."
---

Headless insamlingsväg – inget DevTools UI-fönster öppnas. När sessionen avslutas skriver adaptern spårningsartefakter till en `test-results/`-mapp: under WebdriverIO:s `outputDir` (eller `rootDir`), och för Selenium och Nightwatch bredvid testfilen, med konfigurationskatalogen och sedan den aktuella katalogen som reserv. För granulariteten `session` / `spec` blir det en `trace-<sessionId>.zip` (eller en katalog `trace-<sessionId>/`); för granulariteten `test` får varje test en egen undermapp (se [Spårningsgranularitet](#trace-granularity--tracegranularity)). Artefakten är portabel och innehåller allt som behövs för offline-uppspelning, diffning av AI-agenter eller vilken konsument som helst som föredrar en fil framför ett live-gränssnitt.

Spårningsläget är **ömsesidigt uteslutande med live-läget**. Välj ett per session: människor som felsöker interaktivt vill ha live; agenter som jämför körningar eller CI-botar som samlar in artefakter vill ha spårning.

## Aktivera {#enable}

```ts
// wdio.conf.ts
services: [
  [
    'devtools',
    {
      mode: 'trace',
      traceFormat: 'zip' // valfritt; 'zip' (standard) | 'ndjson-directory'
    }
  ]
]
```

Spårningsläget kräver WebDriver BiDi (Chrome 114+, Firefox 130+), vilket WebdriverIO aktiverar automatiskt.

När en worker är klar skriver WebdriverIO-tjänsten ut sökvägen till varje spårning den behöll, oavsett `logLevel`:

```text
DevTools trace saved to /path/to/project/test-results/trace-<sessionId>.zip
```

En spårning som en [`tracePolicy`](#retention--tracepolicy) valde bort skrivs inte och skrivs inte ut.

För att prova, kör mocha-exemplet i spårningsläge med `DEVTOOLS_MODE=trace pnpm demo:wdio:mocha`; lägg till `DEVTOOLS_TRACE_GRANULARITY=test DEVTOOLS_TRACE_POLICY=retain-on-failure` för lagring per test. Konfigurationen är [`examples/wdio/mocha/wdio.conf.ts`](https://github.com/webdriverio/devtools/blob/main/examples/wdio/mocha/wdio.conf.ts).

Selenium och Nightwatch levereras med samma spårningspipeline – se deras adaptersidor för ramverksspecifik syntax för aktivering: [Selenium](/docs/devtools/selenium#trace-mode) · [Nightwatch](/docs/devtools/nightwatch#trace-mode).

## Vad som finns i artefakten {#whats-inside-the-artifact}

| Fil | Innehåll |
|---|---|
| `trace.trace` | NDJSON `context-options` + `before` / `after`-händelser för åtgärder; en rad per post. Även en `frame-snapshot`-händelse per åtgärd för visare som renderar en sida per åtgärd: en sida som innehåller åtgärdens skärmdump, som dess `resourceOverrides` mappar till filen under `resources/` i stället för att lagra bilden en gång till |
| `trace.network` | Nätverksposter i HAR-stil, en per rad; en post som lästs från sidans Resource Timing-buffert (ingen BiDi, t.ex. Safari eller Appium) har `_source: "resource-timing"` och `_resourceType` |
| `trace.mutations` | NDJSON-ström av DOM-mutationer bakom DOM-tidsresor; utelämnas när inget samlades in |
| `transcript.md` | Markdown-sammanfattning läsbar för människor/LLM med tidsangivelser, selektorer och värdeannoteringar |
| `resources/page@<id>-<ts>.png` (eller `.jpeg`) | Skärmdump tagen vid varje användarriktad åtgärd, namngiven efter sitt faktiska bildformat |
| `resources/page@<id>-<ts>-elements.json` | Platt lista över interagerbara element vid den åtgärden |
| `resources/page@<id>-<ts>-snapshot.txt` | Djupindenterad ögonblicksbild av tillgänglighetsträdet (AI-vänlig) |
| `resources/<sha1>.png` (eller `.jpeg`) | Täta filmremsebildrutor, innehållsadresserade, namngivna efter sitt faktiska bildformat |
| `resources/src@<sha1>.txt` | Insamlad testkällkod för fliken Source |
| `resources/<sha1>` | Nätverkssvarskroppar, samt de stilmallar och typsnitt som sidorna använde (se [`traceResources`](#stylesheets-and-fonts-traceresources)), innehållsadresserade |
| `page-resources.ndjson` | Index över lagrade stilmallar och typsnitt, en rad per URL; utelämnas när inget lagrades |

### Vad som räknas som en "åtgärd" {#what-counts-as-an-action}

Kommandon filtreras genom en tillåtelselista innan de ger upphov till spårningsposter. Exempel som hamnar i spårningen:

- `url` / `get` → `Page.navigate`
- `click` → `Element.click`
- `setValue` / `sendKeys` → `Element.fill`
- `submit`, `clear`, `selectByVisibleText`, …

Lokaliseringsupplösning (`$`, `$$`, `findElement(s)`), Seleniums `executeScript`-pollning och den `clearValue` som `setValue` utlöser internt är medvetet undantagna: de representerar inte användarriktad avsikt och skulle skapa brus i tidslinjen. Explicita väntningar (`waitFor*`, `waitUntil`, Nightwatch `waitForElement*`, Selenium `driver.wait`, Python `WebDriverWait`; se [Väntningar](#waits)), elementläsningar (`getText`, `isDisplayed`, …), sidläsningar som `getTitle` och `execute` visas däremot. Tillåtelselistan är `ACTION_MAP` i [`packages/shared/src/trace-actions.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/trace-actions.ts).

### Vilka åtgärder som fångar sidan {#which-actions-capture-the-page}

En åtgärdsrad i spårningsläget bär en insamling av sidan: en skärmdump, tillgänglighetsträdet och elementlistan, samt sidkällan i en native-app. Varje insamling kostar sidläsningar via drivrutinen, så varje adapter tar en bara för kommandon som kan ändra sidan. Läsningar och väntningar (`getText`, `isDisplayed`, `waitForDisplayed`, …) samt assertions tar ingen: deras rader visas fortfarande i spårningen och visar insamlingen från det senaste kommandot som tog en. Det första spårade kommandot i varje test fångas även om det är en läsning, så att ett test som börjar med en läsning har en bildruta att visa (i Nightwatchs `describe`/`it`-gränssnitt, det första kommandot i varje modul).

Selenium, Nightwatch och Python fångar alla andra kommandon, inklusive sådana som kan navigera utan att finnas i tillåtelselistan (`executeScript`, `actions`, Nightwatch `submitForm`), och tar ytterligare en insamling i slutet av ett test när läsningar följer dess senaste insamling, så att läsningar efter ett klick som navigerar visar sidan som klicket ledde till.

### Väntningar {#waits}

En väntan som testet skrev är en rad, namngiven efter vad den väntade på: `Element.waitForExist` på sin selektor för en väntan på en elementlokaliserare, `Element.waitForDisplayed` för en väntan på ett elements synlighet, och `Browser.waitForFunction` för en väntan på något annat villkor. Raden visas så snart väntan börjar och uppdateras när den slutar, så live-instrumentpanelen visar en lång väntan som pågående i stället för att lista den först när den är över. En väntan som når timeout är en misslyckad rad med timeouten, i Actions-listan, fliken Errors och spårningen.

De kommandon som väntans villkor utfärdade kapslas under dess rad, en rad per distinkt anrop i stället för en per pollning, både i live-instrumentpanelen och i spårningsspelaren. De är hopfällda som standard och öppnas av sig själva när väntan misslyckades eller innehåller den valda raden. Vinkelpilen bredvid en väntan är en egen knapp, så tangentbordet når den (`Enter` eller `Space` fäller ut eller fäller ihop den) medan `Enter` på raden fortfarande väljer väntan. En väntan som startats inuti en annan väntans villkor kapslas under den väntan.

Ett kommando under en väntan som misslyckades innan väntan lyckades, till exempel en `getText` på ett element som dyker upp ett ögonblick senare, är en pollning som väntan försökte om förbi, inte ett fel: det visas neutralt med sitt fel i ett verktygstips, öppnar inte väntan och utelämnas från fliken Errors, de kopierade felen och spårningens fel. Under en väntan som nådde timeout behåller samma kommandon sina fel, eftersom den sista pollningen är det som förklarar timeouten.

Vad varje adapter visar:

| Adapter | Väntningar | Kapslat under väntan |
|---|---|---|
| WebdriverIO | `waitUntil` och `waitFor*`-familjen | De kommandon som ett `waitUntil`-villkor utfärdade, och pollningarna i en elementväntan (till exempel `isExisting`). |
| Nightwatch | `waitUntil` och `waitForElement*`-familjen | De kommandon som ett `waitUntil`-villkor utfärdade. En `waitForElement*`-rad har inga barn: Nightwatch pollar efter elementet via sin egen transport, som pluginet inte ser. |
| Selenium (JavaScript) | `driver.wait(...)`. `until.elementLocated` är `waitForElementLocated` (`Element.waitForExist`) på sin lokaliserare, `until.elementIsVisible` är `waitForElementVisible` (`Element.waitForDisplayed`), och alla andra villkor är `wait` (`Browser.waitForFunction`), märkta med villkorets beskrivning. | De kommandon som villkoret utfärdade. En elementväntans `findElement(s)`-pollningar kapslas i live-instrumentpanelen men utelämnas från spårningen, precis som alla lokaliseringsuppslag. |
| Selenium (Python) | `WebDriverWait(...).until(...)` och `until_not(...)`. `EC.presence_of_element_located` är `waitForElementLocated` (`Element.waitForExist`), `EC.visibility_of_element_located` är `waitForElementVisible` (`Element.waitForDisplayed`), och alla andra villkor, inklusive varje `until_not`, är `wait` (`Browser.waitForFunction`), märkta med villkoret (ett `expected_conditions`-villkor med sitt namn och sina argument). | Som för JavaScript. |

## Utdataformat — `traceFormat` {#output-format--traceformat}

```ts
{
  mode: 'trace',
  traceFormat: 'zip' | 'ndjson-directory'  // standard: 'zip'
}
```

- **`zip`** (standard) — ett enda arkiv i `test-results/trace-<sessionId>.zip`.
- **`ndjson-directory`** — samma filer uppackade i `test-results/trace-<sessionId>/`. Ett uppackningssteg mindre för skriptade eller agentbaserade konsumenter som vill greppa / strömma NDJSON direkt.

`zip`-filen öppnas i förstapartens [`show-trace`-spelare](/docs/devtools/trace-player) eller den [hostade spelaren](/docs/devtools/trace-player#hosted-player) på trace.webdriver.io; en `ndjson-directory`-spårning öppnas i andra kompatibla spårningsvisare, eller zippa den först för att öppna den i `show-trace`.

## Spårningsgranularitet — `traceGranularity` {#trace-granularity--tracegranularity}

Hur många spårningsartefakter en körning producerar:

```ts
{
  mode: 'trace',
  traceGranularity: 'session' | 'spec' | 'test' // standard: 'session'
}
```

| Värde | Utdata |
|---|---|
| `session` (standard) | En spårning per worker/session — `test-results/trace-<sessionId>.zip`. |
| `spec` | En spårning per spec-fil, i `test-results/trace-<spec>-<hash>-<sessionId8>.zip`. Mindre och lättare att navigera. |
| `test` | En spårning **per test**, var och en i sin egen mapp: `test-results/<spec>-<title>-<browser>[-retry<N>]/trace.zip`. |

För granulariteten `test` byggs mappnamnet av spec-filens basnamn, en slug av testets titel, webbläsaren och ett `-retry<N>`-suffix vid omförsök — t.ex. `test-results/login_e2e-logs-in-chrome/trace.zip`, med ett första omförsök i `test-results/login_e2e-logs-in-chrome-retry1/trace.zip`. Spårningar per test är lättast att navigera och passar bäst ihop med en lagringspolicy så att endast de spårningar du bryr dig om skrivs.

Öppna hela körningen på en gång med `npx show-trace test-results/`: spelaren listar varje test med dess utfall, fel först (se [Öppna en hel körning](/docs/devtools/trace-player#opening-a-whole-run)).

## Lagring — `tracePolicy` {#retention--tracepolicy}

Som standard behålls varje spårning (`'on'`). För att bara behålla de intressanta — idealiskt med `traceGranularity: 'test'`:

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure' // standard: 'on'
}
```

| Policy | Behåller spårningen när… |
|---|---|
| `'on'` (standard) | Alltid — varje spårning skrivs. |
| `'retain-on-failure'` | Testets **sista** försök misslyckades. En sekvens med misslyckande följt av lyckat omförsök slutar `passed`, så den behålls *inte* — du behåller inte i onödan en flaky test som till slut blev grön. |
| `'retain-on-first-failure'` | **Försök 0** misslyckades, oavsett om ett senare omförsök lyckades. |
| `'on-first-retry'` | Testet kördes om minst en gång (ett försök 1 finns). |
| `'on-all-retries'` | Något omförsök (försök ≥ 1) finns. |
| `'retain-on-failure-and-retries'` | Det sista försöket misslyckades **eller** testet kördes om. |

Ett segment som inte behålls väljs bort och skrivs aldrig till disk. De omförsöksmedvetna policyerna utgår från en **utfallsliggare** per försök som adaptern för per omförsöksstabilt test-id, så att `retain-on-failure` och `retain-on-first-failure` utvärderar rätt försök. Där en runner inte exponerar information om omförsök per försök degraderas varje policy utom `retain-on-failure` till `retain-on-failure`; en körning utan observerade utfall (t.ex. ett vanligt fristående skript) misslyckas **öppet** och behåller spårningen hellre än att riskera att tappa en du behöver.

> Omförsöksmedveten lagring är verifierad end-to-end för **WebdriverIO** (mocha / cucumber) och **Selenium** (mocha). För **Nightwatch** fungerar `retain-on-failure`, men de andra omförsöksmedvetna policyerna degraderas till den eftersom Nightwatchs `--retries` kör om ett testfall internt utan att utlösa hookarna per test igen. WDIO:s processöverskridande `specFileRetries` faller också utanför liggaren (som är per worker). Se [Nightwatch-adaptersidan](/docs/devtools/nightwatch#trace-mode) för detaljerna.

## Tät filmremsa — `filmstrip` {#dense-filmstrip--filmstrip}

**Som standard** spelar spårningen in en **tät, kontinuerlig** skärminspelning så att spelaren kan skrubba med mjuk uppspelning i stället för att hoppa bildruta för bildruta. De täta bildrutorna ligger bredvid bildrutorna per åtgärd (som bär DOM-ögonblicksbilderna). Sätt `filmstrip: false` för att bara spela in en bildruta per åtgärd — en mindre spårning utan kontinuerlig inspelare:

```ts
{
  mode: 'trace',
  filmstrip: false // välj bort — en bildruta per åtgärd (standard är true)
}
```

- Täta bildrutor läggs till **bredvid** bildrutorna per åtgärd (som bär DOM-ögonblicksbilderna), så ingen DOM-data går förlorad — när täta bildrutor finns ersätter de den glesa filmremsan per åtgärd vid skrubbning.
- Bildrutorna glesas ut vid export (≥100 ms mellanrum) och är innehållsadresserade, så identiska bildrutor (en statisk väntan) slås ihop till en resurs. Live-sessionens buffert begränsas av `screencast.maxBufferFrames` (standard 2000).
- Inspelningen använder skärminspelaren — CDP-push i Chrome/Chromium, skärmdumpspollning på andra ställen. I webbläsare som inte är Chrome utfärdar pollningen många `takeScreenshot`-kommandon; kombinera med din reporters alternativ för att tysta steg (se [Allure-integration](/docs/devtools/allure)).
- Den pollande inspelaren hoppar över ett tick medan ett kommando eller en insamling per åtgärd håller drivrutinen, så att dess pollningar inte köas framför testet. När den senaste bildrutan är tre intervall gammal pollar den ändå, så det längsta glappet är ungefär tre intervall plus en skärmdump, men aldrig under ett klick, inmatning eller en insamling. Varje insamlings skärmdump per åtgärd behålls som en bildruta.
- Python-adaptern har ingen pollande inspelare. Utan en pushad skärminspelning (en native-app, Safari, Firefox) byggs dess filmremsa av de insamlade kommandonas skärmdumpar, plus en bildruta för varje kommando som en `WebDriverWait` utfärdar och som returnerar, för övriga läsningar högst var 200:e ms, och insamlingen vid testets slut som sista bildruta.

`filmstrip` är tillgängligt i alla tre adaptrar (WebdriverIO / Selenium / Nightwatch).

## Stilmallar och typsnitt: `traceResources` {#stylesheets-and-fonts-traceresources}

Som standard lagrar en spårning de stilmallar och typsnitt som dess sidor använde, och spelaren spelar upp sidan med dem från arkivet i stället för att ladda dem från webbplatsen som testas. En uppspelad sida renderas därför likadant efter att webbplatsen har ändrats, och för en betraktare som inte kan nå webbplatsen. Bilder laddas fortfarande från webbplatsen.

```ts
{
  mode: 'trace',
  traceResources: 'none' // 'styles' (standard) | 'none'
}
```

- **`'styles'`** (standard) lagrar de stilmallar och typsnitt som varje arkivs sidor refererar till, var och en en gång efter innehållshash, med ett tak på 1 MiB per resurs och 8 MiB per arkiv. En resurs som överskrider ett tak spelas upp från webbplatsen.
- **`'none'`** lagrar ingenting, och den uppspelade sidan laddar sina stilmallar och typsnitt från webbplatsen medan den körs.

Sidinsamlaren läser tillbaka varje resurs från webbläsarens HTTP-cache, korsorigin-resurser endast där webbplatsen tillåter CORS (en stilmall med samma ursprung som den inte kan läsa igen faller tillbaka på sina tolkade regler), och spårningen utelämnar dessa läsningar från sina nätverksrader. Live-läget läser inget tillbaka.

Python-adaptern lagrar dem också: stäng av det med `--devtools-trace-resources none`, ini-nyckeln `devtools_trace_resources = none`, `DEVTOOLS_TRACE_RESOURCES=none` eller `enable(trace_resources="none")`. Det kräver en backend som är minst lika ny som adapterns fästa version; en äldre lagrar ingenting.

Vad det inte täcker:

- Bilder, media samt stilmallar eller typsnitt från spårningsvärdar spelas alltid upp från webbplatsen, liksom allt som överskrider storlekstaken eller en korsorigin-stilmall vars server inte skickar några CORS-headers.
- Insamlarens läsningar sker i sidan som testas, så sidan kan se dem: de dyker upp i dess egen `PerformanceObserver` och Resource Timing-buffert, så ett skript för övervakning av riktiga användare kan rapportera dem, och en service worker besvarar dem som vilken fetch som helst.
- En korsorigin-läsning som servern nekar på grund av CORS får webbläsaren att logga ett CORS-fel i sidans konsol, vilket spårningen registrerar.
- En nätverksrad tas bara bort när den med säkerhet är en läsning. En rad utan webbläsarens egen starttid, eller en som webbläsaren markerat som laddning av stilmall eller typsnitt, blir kvar, så en läsning kan ibland visas som en andra rad.
- En native-app har inget dokument, så ingenting lagras.

## Skärmdump och video per test — `screenshot` / `video` {#per-test-screenshot--video--screenshot--video}

Vid `traceGranularity: 'test'` kan varje test även producera en fristående skärmdump och/eller ett videosegment per test, i linje med den välbekanta ergonomin för skärmdump/video vid fel:

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  screenshot: 'only-on-failure', // 'off' (standard) | 'on' | 'only-on-failure'
  video: 'retain-on-failure'     // 'off' (standard) | valfritt tracePolicy-värde
}
```

| Alternativ | Värden | Beteende |
|---|---|---|
| `screenshot` | `'off'` (standard) · `'on'` · `'only-on-failure'` | `'on'` fångar efter varje test; `'only-on-failure'` bara efter ett misslyckat test. PNG. |
| `video` | `'off'` (standard) · valfritt `tracePolicy`-värde | Spelar in skärminspelningen kontinuerligt och behåller varje tests segment enligt samma lagringssemantik som `tracePolicy`. WebM; kodning kräver `ffmpeg` i `PATH`. Ett värde som inte är `off` startar inspelaren av sig själv — du behöver inte också `filmstrip` eller `screencast.enabled`. |

Båda är begränsade till spårningsläge + `traceGranularity: 'test'` (den omfattning per test som de kopplas till). Vid grövre granulariteter gör de ingenting.

- **WebdriverIO** — `screenshot` / `video` är tjänstealternativ; bifogas inline i Allure när `@wdio/allure-reporter` finns.
- **Selenium** — samma alternativ i dess `DevToolsOptions`; bifogas inline i Allure via `allure-js-commons` när en Allure runner-adapter är aktiv.
- **Nightwatch** — **endast produktion**: filerna skrivs till spårningens utdatakatalog (och listas i manifestet), men bifogas inte inline i Allure — Nightwatch har inget API för att bifoga till Allure live. Se [Begränsningar i spårningsläget](/docs/devtools/limitations).

> `screencast.enabled` är den separata kontinuerliga `.webm`-inspelningen för **live-läget** och ignoreras i spårningsläget. I spårningsläget använder du `filmstrip` (täta bildrutor i spårningen) eller `video` per test; inställningsfälten för skärminspelning (`quality`, `maxWidth`, `pollIntervalMs`, …) gäller fortfarande för den inspelare som körs.

## Artefaktmanifest — `emitArtifactsManifest` {#artifacts-manifest--emitartifactsmanifest}

Skriver en `devtools-artifacts-<sessionId>.json` bredvid spårningen — ett generiskt index som reportrar och CI använder för att upptäcka de producerade artefakterna (varje spårning / skärmdump / video, plus varje tests tillstånd):

```ts
{
  mode: 'trace',
  emitArtifactsManifest: true // standard: av; aktiveras automatiskt när Allure upptäcks
}
```

- **Av som standard.** Det **aktiveras automatiskt** när en Allure-reporter upptäcks — WebdriverIO:s `@wdio/allure-reporter` i konfigurationen, eller en aktiv Selenium `allure-js-commons`-runtime.
- **Nightwatch kräver aktivt val**: det finns ingen live-signal från Allure att automatiskt upptäcka (`nightwatch-allure` körs i efterhand), så det aktiveras aldrig automatiskt — ställ in det explicit om du vill ha manifestet.

Manifestet har formatversion 2 (`manifestVersion: 2`). Artefaktsökvägar är relativa till manifestets katalog, så katalogen kan flyttas; en sökväg på en annan Windows-enhet förblir absolut. Försöket som avgjorde ett test har `final: true`. En `specFile` under körningens arbetskatalog lagras relativt till den, och en utanför den förblir som adaptern rapporterade den, så den kan fortfarande vara absolut. Utan en `TRACEPARENT` delar varje försök av ett test ett spårnings-id som härleds från `DEVTOOLS_RUN_ID` och testets uid. Referens på fältnivå: [`artifacts-manifest.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/artifacts-manifest.ts).

## Assertions — `captureAssertions` {#assertions--captureassertions}

Assertions visas som förstklassiga åtgärdsrader i spårningen (på som standard; sätt `captureAssertions: false` för att välja bort):

- **`node:assert`** — fångas i alla tre JavaScript-adaptrar som `assert.<method>`-rader. Python-adaptern fångar Pythons egen `assert`-sats på samma sätt; se Python-fliken i [Selenium → Assertions](/docs/devtools/selenium#assertions).
- **WebdriverIO `expect`** — lyckade *och* misslyckade `expect(...)`-matchers (`expect($el).toHaveText(...)`, `toBeExisting()`, …) visas som `expect.<matcher>`-rader med förväntat värde, elementets källplats och en ögonblicksbild; matcherns interna pollningskommandon undertrycks så att endast assertionen visas. En `expect` på ett vanligt värde (`expect(text).toContain('x')`) kör den matcher som paketerats från Jest, vilken inte utlöser någon av WebdriverIO:s assertion-hookar; det blir ändå en `expect.<matcher>`-rad, lyckad eller misslyckad, placerad vid `expect`-anropet, och en misslyckad bär matcherns meddelande. Detta täcker den globala `expect` och `import { expect } from '@wdio/globals'`; en `expect` i ett `waitUntil`-villkor kapslas under väntans rad, en rad som varje pollning ersätter. En element- eller webbläsarmatcher som får egna alternativ, till exempel `toHaveText('x', { wait: 0 })`, utlöser inte heller någon hook i expect-webdriverio upp till 8.1.0; den viks ändå in i läsningen den gjorde, som en `expect.<matcher>`-rad.
- **Nightwatch `browser.assert.*` / `browser.verify.*`** — inbyggda assertions visas som `assert.<m>` / `verify.<m>`-rader.

Lyckade assertions visas i grönt; misslyckade visas i rött med felmeddelandet.

En assertion-rad namnger elementet den gäller, så att välja den ramar in det elementet i ögonblicksbilden. Ett `node:assert`-anrop (eller en Python-`assert`) tar värden snarare än element, så dess element kommer från var det kontrollerade värdet lästes: `assert.equal(await heading.getText(), 'Secure Area')` namnger `heading`:s selektor, och det gör även ett värde från vilken annan elementläsning som helst, inklusive `getHTML` och `getComputedRole`. Endast en läsning som gjorts tidigare i samma test (eller Cucumber-scenario) räknas, och ett värde som lästs från själva sidan snarare än från ett element, till exempel titeln eller URL:en, namnger inget element, även när något elements text lyder likadant: `assert.notEqual(await browser.getTitle(), 'Secure Area')` ramar inte in något. WebdriverIO:s `browser.getTitle()` är en egen `Page.getTitle`-rad, och `expect(browser).toHaveTitle(...)` viks in i den läsningen som en `expect.toHaveTitle`-rad.

## Mäta insamlingskostnad {#measuring-capture-cost}

En körning i spårningsläge är långsammare än en live-körning eftersom adaptern för varje insamlad åtgärd läser sidan via drivrutinen: url, titel, tillgänglighetsträd, elementlista och en skärmdump. En native-app har inga av sidläsningarna: dess insamling är en skärmdump plus sidkällan, från vilken elementlistan och tillgänglighetsträdet byggs, och sidkällan är den kostsamma halvan (ungefär hälften av en Android-insamling och större delen av en iOS-insamling). Sätt `DEVTOOLS_CAPTURE_TIMING=1` på en körning i spårningsläge för att se vart den tiden tar vägen:

```sh
DEVTOOLS_CAPTURE_TIMING=1 npx wdio run wdio.conf.ts
```

När spårningen skrivs skriver körningen ut en tabell till stderr med varje läsnings antal, totaltid, median, p95 och max, plus hur mycket av körningens väggklocktid som gick till insamling, och lägger till de råa posterna, en rad per insamling, i `capture-timing-<pid>.ndjson` bredvid spårningen (en fil per worker-process). Varje post namnger kommandot och vad som utlöste insamlingen: `action` för ett användarkommando, `wait-poll` för ett kommando som en väntan utfärdade, `matcher-poll` för en insamling som togs medan en WebdriverIO `expect`-matcher pollade, och `final` för WebdriverIO:s insamling av den sista åtgärdens resultat.

- JavaScript-adaptrarna utfärdar alla läsningar i en insamling på en gång och drivrutinen betjänar dem i ordning, så en läsnings tid från utfärdande till avslut inkluderar väntan bakom läsningarna före den. `svc`-kolumnerna drar bort den väntan och ger läsningens egen kostnad; `process` är steget i processen som omvandlar läsningarna till en ögonblicksbild, och `capture` hela insamlingen.
- Utan CDP-skärminspelning (Safari, Appium) pollar [`filmstrip`](#dense-filmstrip--filmstrip)-inspelaren en skärmdump var 200:e ms och delar drivrutinen med insamlingarna. En sista `filmstrip recorder:`-rad räknar skärmdumparna den tog och deras tid från utfärdande till avslut, de tick den lät passera och varför (`driver busy`: ett kommando eller en insamling höll drivrutinen; `fresh frame`: en insamlings skärmdump tagen mindre än ett intervall tidigare är redan bildrutan; `shot in flight`: dess föregående skärmdump hade ännu inte besvarats), och hur många skärmdumpar från insamlingar per åtgärd den behöll som bildrutor. CDP-pushläget tar inga skärmdumpar och skriver ingen rad.
- Python-adaptern läser en sak i taget och tidsmäter skärmdumpen och de två sidläsningarna, i samma postformat. Den tidsmäter bara de kommandon som tar en insamling; i en native-app läser den skärmdumpen och sidkällan, och en bildruta enbart för filmremsan tidsmäts inte.

Variabeln mäter bara: ingenting fångas annorlunda, och när den inte är satt tidsmäts eller skrivs ingenting. Den fungerar likadant i alla adaptrar.

## Mobiltestning {#mobile-testing}

Appium-sessioner fångas i live- och spårningsläge. Det som avgör är **webbläsarnamnet** i capabilities, inte enheten:

- **Mobilwebb** (Chrome på Android, Safari på iOS): samma DOM-baserade pipeline för ögonblicksbilder som på desktop.
- **Native-app** (ingen `browserName`): de DOM-skript som injiceras i sidan är avstängda; Appiums XML-träd matar istället serialiseraren för ögonblicksbilder.
- **Hybridapp**: endast WebdriverIO följer sessionen in i dess webview; de andra adaptrarna avgör utifrån startens capabilities.

Spårningens `context-options` registrerar plattform, modell och OS-version så att visaren märker bildrutorna korrekt. Kör exemplen med `pnpm demo:wdio:mobile` (även `:selenium:mobile`, `:nightwatch:mobile`, `:python:mobile`). Se **[Mobiltestning](/docs/devtools/mobile)** för den fullständiga referensen.

## Visa artefakten {#viewing-the-artifact}

Öppna en spårning i förstapartens **[Trace Player](/docs/devtools/trace-player)** — WebdriverIO DevTools UI i ett dedikerat skrivskyddat spelarläge:

```sh
show-trace trace-<sessionId>.zip          # bin i PATH efter installation
npx show-trace trace-<sessionId>.zip      # eller via npx
npx show-trace test-results/              # varje zip under en mapp, listade per test
```

Spelaren ger dig DOM-tidsresor, fliken A11y och överlägget för att välja lokaliserare, fliken Transcript med Copy-for-LLM, dockningsflikarna Errors / Console / Network / Source och en skrubbningsbar tidslinje. Samma portabla `.zip` öppnas även i andra fristående spårningsvisare och i en Allure-rapports inbäddade visare. Se sidan **[Trace Player](/docs/devtools/trace-player)** för den fullständiga genomgången, funktionerna och kortkommandona.

För att öppna en spårning utan att installera något, eller för att dela en länk till en, använd den [hostade spelaren](/docs/devtools/trace-player#hosted-player) på [trace.webdriver.io](https://trace.webdriver.io): den tolkar zip-filen i din webbläsarflik och laddar inte upp något, öppnar en zip från en URL med `?trace=<url>`, och en [länk](/docs/devtools/trace-player#links) kan ange vilken åtgärd och flik som ska öppnas.

## Lokaliserare i fliken A11y {#locators-in-the-a11y-tab}

`show-trace`-binären som levereras med varje adapter öppnar samma arkiv i DevTools-spelaren, som dessutom exponerar en **A11y-flik**: tillgänglighetsträdet som fångats per åtgärd, där ett klick på en rad kopierar elementets lokaliserare.

Dessa lokaliserare skrivs på den inspelande runnerns egen dialekt, så de kan klistras in direkt i ramverket som producerade spårningen. Ett element som bara identifieras av sin text är `a*=Logout` under WebdriverIO och `//a[contains(., "Logout")]` under Selenium — med en bildtext som anger anropet som löser upp det, `By.xpath()`. Nightwatch föredrar en inbyggd CSS-lokaliserare som `button[type="submit"]`, eftersom det är den enda runnern som läser en ren selektorsträng under en standard-CSS-strategi, och faller tillbaka på XPath (med bildtexten `useXpath()` / `locateStrategy: 'xpath'`) endast när ingen unik CSS-lokaliserare finns. Alla andra lokaliserare är portabel CSS.

För LLM-/agentkonsumtion, läs `transcript.md` direkt — det är en kompakt Markdown-återgivning av åtgärderna med selektorer och värden.

## Läs mer {#learn-more}

- **[Trace Player](/docs/devtools/trace-player)** — den fullständiga genomgången av `show-trace`-spelaren, funktioner och kortkommandon.
- **[Allure-integration](/docs/devtools/allure)** — hur spårnings-/skärmdumps-/videoartefakter bifogas till en Allure-rapport.
- **[Stöd för flera ramverk](/docs/devtools/cross-framework)** — kapacitetsmatrisen per adapter (WebdriverIO / Selenium / Nightwatch).
- **[Begränsningar i spårningsläget](/docs/devtools/limitations)** — vad spårningsläget hoppar över och kända luckor per adapter.
- **[Konfigurationsreferens](/docs/devtools/reference)** — alla alternativ i en överblick.