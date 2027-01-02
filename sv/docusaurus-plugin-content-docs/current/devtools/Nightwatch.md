---
id: nightwatch
title: Nightwatch DevTools
description: "Lägg till DevTools felsökningsgränssnitt i en Nightwatch-testsvit utan att ändra testerna, och konfigurera skärminspelningar, BiDi-insamling och trace-läge."
---

Nightwatch-adapter för [WebdriverIO DevTools](https://github.com/webdriverio/devtools), för att felsöka Nightwatch.js-tester utan att ändra dem: en live-dashboard och uppspelningsbara trace-filer med en skärmdump för varje steg, plus DOM, nätverksförfrågningar och konsol i webbläsare, eller elementträdet i native Appium-appar.

För att ta reda på varför ett test misslyckas, på din dator eller bara i CI, följ [Felsök Nightwatch-tester](/docs/devtools/debug-nightwatch-tests). Den här sidan är referensen för alla konfigurationer och alternativ.

## Installation {#installation}

```bash
npm install @wdio/nightwatch-devtools
```

Kräver Node.js 22.23.4+, 24.22.1+ eller 26.15.1+ och Nightwatch 3 eller senare. För Cucumber måste `@cucumber/cucumber` vara installerat i ditt projekt; adaptern använder din kopia i stället för att paketera en egen.

## Konfiguration {#setup}

### Standard-Nightwatch (mocha-stil) {#standard-nightwatch-mocha-style}

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // Krävs för insamling av nätverksförfrågningar
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

Kör dina tester som vanligt – DevTools-gränssnittet öppnas automatiskt i ett nytt webbläsarfönster:

```bash
nightwatch
```

> Inga ändringar i dina testfiler behövs.

I live-läge förblir körningen öppen efter att dina tester är klara så att du kan granska resultaten. Stäng DevTools-fönstret för att avsluta den, eller tryck Ctrl+C för att avsluta och lämna fönstret öppet.

### Cucumber / BDD {#cucumber--bdd}

Importera `cucumberHooksPath` tillsammans med huvudexporten och skicka den till Cucumber-alternativet `require`. Detta registrerar `Before` / `After`-scenariohooks och `BeforeStep` / `AfterStep`-stegshooks som speglar WebdriverIO-tjänstens beteende för `beforeScenario` / `afterScenario`. En `After`-hook som körs innan webbläsaren avslutas skriver ut varje scenarios trace medan dess webbläsarsession fortfarande är aktiv.

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default
const { cucumberHooksPath } = require('@wdio/nightwatch-devtools')

module.exports = {
  src_folders: ['features/step_definitions'],

  test_runner: {
    type: 'cucumber',
    options: {
      feature_path: 'features',
      require: [cucumberHooksPath] // <-- registrera DevTools Cucumber-hooks
    }
  },

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

## Konfigurationsalternativ {#configuration-options}

| Alternativ | Typ | Standard | Beskrivning |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | Port för DevTools backend-server. Räknas upp automatiskt om den redan används. |
| `hostname` | `string` | `'localhost'` | Värdnamnet som backend-servern binder till. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | `.webm`-videoinspelning per session, endast i live-läge. I trace-läge, använd `filmstrip` / `video`. Se [Screencast](#screencast) nedan. |
| `bidi` | `boolean` | `false` | Aktivera WebDriver BiDi-insamling för webbläsarkonsol + JS-undantag + nätverk. Kräver `webSocketUrl: true` i dina capabilities och en chromedriver med BiDi-stöd. När den är ansluten stängs nätverksvägen via Chromes prestandalogg per kommando av så att förfrågningar inte dupliceras. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` öppnar DevTools-gränssnittet; `trace` hoppar över det och skriver i stället en portabel artefakt; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) skriver endast artefaktmanifestet, ingen trace. Se [Trace-läge](/docs/devtools/wdio/trace-mode). |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Layout för trace-artefakten. Gäller endast när `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | En trace per session / spec-fil / test. `'test'` skriver var och en till `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Gäller endast när `mode: 'trace'`. Se [Trace-läge](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). **Förbehåll:** BDD-gränssnittet `describe/it` slås ihop till en enda sessionsomfattande del (se [Uppdelning per test](#per-test-slicing--the-bdd-describeit-caveat)). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Vilka traces som ska behållas. Används tillsammans med `traceGranularity: 'test'`. Gäller endast när `mode: 'trace'`; om det anges utanför trace-läge loggas en varning. **Förbehåll:** endast `'retain-on-failure'` är tillförlitligt i Nightwatch. De andra policyerna som tar hänsyn till omförsök degraderas till den, eftersom `--retries` kör om ett testfall internt utan att pluginets per-test-hooks triggas igen. |
| `filmstrip` | `boolean` | `true` | Spela in en tät, kontinuerlig screencast-filmremsa i tracen för uppspelning med scrubbning i trace-spelaren, inte bara en bildruta per åtgärd. Kör screencast-inspelaren (pollningsläge i Nightwatch) för sessionen. Den pollande inspelaren hoppar över ett tick medan ett kommando eller en insamling per åtgärd håller drivrutinen (när den senaste bildrutan är tre intervall gammal pollar den ändå, så det längsta glappet är ungefär tre intervall plus en skärmdump; aldrig under ett klick, inskrivning eller en insamling), och behåller varje insamlings skärmdump som en bildruta, så att dess pollningar inte köas framför testet. Gäller endast när `mode: 'trace'`. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Lagra de stilmallar och typsnitt som sidorna använde, så att spelaren spelar upp dem från arkivet i stället för från webbplatsen; `'none'` lagrar ingenting. Bilder spelas alltid upp från webbplatsen. Gäller endast när `mode: 'trace'`. Se [Trace-läge](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Skärmdump per test. Endast trace-läge + `traceGranularity: 'test'`. **Endast produktion** — PNG-filen skrivs till trace-utdatakatalogen (och manifestet när `emitArtifactsManifest: true`); bifogas inte inline i Allure (se anmärkning nedan). |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Videoklipp per test, behållet enligt angiven policy (t.ex. `'retain-on-failure'`). Endast trace-läge + `traceGranularity: 'test'`. Ett värde som inte är `off` startar screencast-inspelaren själv — du behöver **inte** också `filmstrip` eller `screencast.enabled`. **Endast produktion** — `.webm`-filen skrivs till trace-utdatakatalogen (och manifestet när `emitArtifactsManifest: true`); bifogas inte inline i Allure. |
| `emitArtifactsManifest` | `boolean` | `false` | Skriv manifestet `devtools-artifacts-<sessionId>.json` (det generiska index som rapportörer/CI läser för att hitta producerade artefakter) bredvid tracen. **Opt-in för Nightwatch** — det finns ingen live Allure-signal att automatiskt identifiera, så till skillnad från WDIO/Selenium aktiveras det aldrig automatiskt. Gäller endast när `mode: 'trace'`. |
| `captureAssertions` | `boolean` | `true` | Samla in assertions som åtgärdsrader i tracen — `node:assert` plus native `browser.assert`/`browser.verify`, inklusive negerade `.not.*`-matchers. Sätt till `false` för att avstå. |
| `recordOrder` | `boolean` | `false` | Registrera i vilken ordning varje sida fick sina `fetch`/XHR-svar, timers, animationsbildrutor och indatahändelser, och var varje kommando hamnade i den (ett extra sidanrop per kommando), sparat med ett bevarat test och i trace-filer. Uppspelning av nätverk sker då i den ordningen. Se [Registrera ordningen på sidhändelser](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | Ersätt värdet i lösenordsfält med `••••` på den uppspelade sidan, och dölj det som skrevs in i dem samt värdena i huvudena `Authorization`, `Proxy-Authorization`, `Cookie` och `Set-Cookie` från kommandorader, nätverk, konsol och trace, i både live- och trace-läge. `false` stänger av båda ([se Lösenordsmaskering](/docs/devtools/dashboard#password-masking) och [Döljning av hemligheter](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Maskera även texten och värdet i varje element som matchar dessa CSS-selektorer, och allt inuti det, på den uppspelade sidan. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Värden som ersätts med `••••` i allt som dashboarden och tracen tar emot, utöver de inskrivna lösenord som `maskInputs` döljer: kommandorader, konsol, nätverk, DOM, källkod. `{ env: 'NAME' }` läser värdet från den variabeln vid start; ett värde kortare än 4 tecken ignoreras med en varning ([se Döljning av hemligheter](/docs/devtools/dashboard#secret-redaction)) |

> **Inline-bifogning i Allure stöds inte för Nightwatch.** Dess officiella `nightwatch-allure`-rapportör arbetar i efterhand (inget API för live-bifogning), och `allure-js-commons` `attachment()` gör ingenting i en Nightwatch-körning. Därför *produceras* artefakterna `screenshot` / `video` (filer, plus artefaktmanifestet när `emitArtifactsManifest: true`) i trace-utdatakatalogen men bifogas inte till ett Allure-test. Uppdelning per test — och därmed dessa artefakter — är meningsfull för Cucumber- och exports-object-gränssnitten; BDD-gränssnittet `describe/it` slås ihop till sessionsgranularitet, så per-test-spärren gör ingenting där.

```js
globals: nightwatchDevtools({
  port: 3000,
  hostname: 'localhost',
  screencast: { enabled: true },
  bidi: true
})
```

## Screencast {#screencast}

Spela in en kontinuerlig `.webm`-video av webbläsarsessionen. Varje WebDriver-session får sin egen inspelning: ett `browser.end()` mitt i körningen, eller när webbläsaren avslutas per scenario i Cucumber, slutför den aktuella videon och startar en ny för nästa session. Den sista inspelningen slutförs i Nightwatchs `after()`-hook, och varje inspelning kan väljas från rullgardinsmenyn i fliken Screencast.

**Endast pollningsläge.** Nightwatch exponerar ingen stabil CDP-utväg på samma sätt som WebdriverIO (`browser.getPuppeteer()`) och Selenium (`driver.createCDPConnection`) gör, så screencasten samlar in bildrutor genom att begära en WebDriver-skärmdump med ett fast intervall. Förfrågan går direkt över WebDriver HTTP-transporten och kringgår Nightwatchs kommandokö, så den väntar aldrig bakom ditt tests kommandon. Fungerar i alla webbläsare som Nightwatch stöder.

```js
globals: nightwatchDevtools({
  port: 3000,
  screencast: { enabled: true, pollIntervalMs: 200 }
})
```

| Alternativ | Typ | Standard | Anmärkningar |
|--------|------|---------|-------|
| `enabled` | `boolean` | `false` | Huvudbrytare. |
| `pollIntervalMs` | `number` | `200` | Skärmdumpsintervall (ms). Lägre = jämnare video, fler WebDriver-rundturer. 200 ms ≈ 5 fps. |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | Pixelformat per bildruta som lämnas till ffmpeg-kodaren innan den slutliga `.webm`-muxningen. I pollningsläge tas källskärmdumparna alltid som PNG, så detta ändrar **inte** insamlingen – bara formatet som kodaren tar emot per bildruta. |
| `maxBufferFrames` | `number` | `2000` | Tak för antalet bildrutor i minnet. När det överskrids glesas bufferten ut på plats, med första och sista bildrutan bevarade. |
| `maxWidth` / `maxHeight` / `quality` | - | - | Endast CDP-alternativ, ignoreras i pollningsläge. Listade för formkompatibilitet med WDIO/Selenium-adaptrarna. |

**Förutsättningar:** `fluent-ffmpeg` (redan ett runtime-beroende i paketet) plus binären `ffmpeg` i PATH. macOS: `brew install ffmpeg`. Linux: `apt install ffmpeg`. Utan ffmpeg körs inspelaren ändå, men kodningssteget loggar en varning och hoppar över att skriva filen.

**Utdata:** `nightwatch-video-<sessionId>.webm` skrivs till en `test-results/`-mapp bredvid testfilen som just kördes, med reserv till katalogen för `nightwatch.conf.*` och därefter `process.cwd()`. Kataloger under `node_modules/` hoppas över, och om den valda katalogen inte är skrivbar hamnar filen i operativsystemets temp-katalog. Den fullständiga sökvägen visas i Nightwatch-loggraden `📹 Screencast video: <path>` och videon strömmas även till dashboardens Screencast-flik.

För den fullständiga referensen om screencast-funktionen (webbläsarstöd, utdatasökvägar för alla tre adaptrarna), se [Screencast-sidan](/docs/devtools/wdio/screencast).

## BiDi-insamling (opt-in) {#bidi-capture-opt-in}

Aktivera WebDriver BiDi-insamling för webbläsarens konsolmeddelanden, JS-undantag och nätverksförfrågningar. Motsvarar vägen som selenium-devtools använder – båda adaptrarna delar samma anslutningslogik i `@wdio/devtools-core`.

```js
globals: nightwatchDevtools({
  port: 3000,
  bidi: true
})
```

Du behöver också `webSocketUrl: true` i dina capabilities så att chromedriver faktiskt exponerar BiDi-kanalen:

```js
desiredCapabilities: {
  browserName: 'chrome',
  webSocketUrl: true,                           // ← aktiverar BiDi
  'goog:chromeOptions': { /* ... */ }
}
```

När BiDi är anslutet stängs nätverksinsamlingen via Chromes prestandalogg per kommando av, så att förfrågningar inte visas två gånger i dashboarden. Ett `fetch` / `XMLHttpRequest`-anrop som sidan gör listas en gång: dess BiDi-rad, med drivrutinens tidsdata och huvuden, innehåller också de förfrågnings- och svarskroppar som sidans egen patch läste, vilka BiDi inte rapporterar. Ett omdirigerat anrops förfrågningskropp hamnar på raden det skickades som, och dess svarskropp på raden för sidan det landade på. En sidladdnings eller formulärinskickningsrad innehåller även den HTML som den besvarades med, läst från webbläsaren via en WebDriver BiDi-datainsamlare. Om `webSocketUrl` saknas eller chromedriver-versionen inte exponerar BiDi loggar anslutningen en varning och reservlösningen med prestandaloggen fortsätter att fungera. Den injicerade insamlaren listar också varje förfrågan, från två av sidans egna källor: ett `fetch` / `XMLHttpRequest`-anrop går via dess patch och innehåller metod, huvuden, status och kropp, och varje annan laddning kommer från sidans Resource Timing-buffert med tidsdata och storlek. I Chrome uppgraderar prestandaloggen sedan dessa Resource Timing-rader på plats med huvuden och status; i Safari, eller i alla sessioner som Appium betjänar, förblir de som sidan såg dem, utan huvuden eller kroppar, och i Safari utan status. Se [Nätverksloggar](/docs/devtools/wdio/network-logs#without-webdriver-bidi).

**Sätt `webSocketUrl: true` även utan `bidi: true`.** Med det registrerar adaptern sin sidinsamlare vid dokumentstart på varje sida, så att DOM-tidsresor förblir korrekta över navigeringar. Utan det faller adaptern tillbaka på att injicera insamlaren efter varje navigering, vilket kan missa de första ögonblicken av en ny sida.

## Direkta WebDriver-läsningar och fjärrgrids {#direct-webdriver-reads-and-remote-grids}

Vissa läsningar som pluginet gör går direkt till drivrutinen över WebDriver HTTP-transporten i stället för via Nightwatchs kommandokö: sidinsamlarens sonderingar och tömningar, sonderingar och skärmdumpar för ögonblicksbilder per åtgärd, screencastens skärmdumpar och, i en session utan BiDi, Chromes prestandalogg. Ett kommando som skickas via kön medan ett testkommando körs skulle bli en del av det kommandot och låta dess `await` returnera innan det var klart, så dessa läsningar ansluter aldrig till kön och avbryter aldrig ett testkommando i förtid.

De använder samma anslutning som Nightwatch självt är konfigurerat med: https när `webdriver.ssl` är satt, eller när det inte är satt och porten är 443, samt basic-autentisering från `webdriver.username` och `webdriver.access_key`. En fjärrgrid på https eller bakom inloggningsuppgifter behöver därför ingen extra konfiguration för pluginet.

## Trace-läge {#trace-mode}

Headless insamlingsväg — inget DevTools-fönster öppnas. Vid sessionens slut skriver adaptern en portabel `trace-<sessionId>.zip` (eller katalog) till en `test-results/`-mapp (bredvid den upplösta test-/konfigurationskatalogen), med samma form som WebdriverIO:s trace-artefakt.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // optional; default 'zip'
})
```

### Granularitet och Cucumber {#granularity-and-cucumber}

`traceGranularity` väljer vad en artefakt omfattar — `'session'` (standard), `'spec'` eller `'test'`.

Nightwatch avslutar webbläsaren efter varje Cucumber-scenario. En `'session'`-trace spänner över det: en zip för hela körningen, med varje scenario nästlat under sin feature. `'test'` skriver en zip per scenario i en egen mapp, vilket rekommenderas för Cucumber — mindre artefakter, och den granularitet som `tracePolicy`-lagringen baseras på.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceGranularity: 'test'  // en trace per Cucumber-scenario
})
```

I BDD-gränssnittet `describe/it` slås `'test'` ihop till en enda sessionsomfattande del: Nightwatch kör varje `it()` internt och triggar pluginets per-test-hook bara en gång per modul. Åtgärdsträdet visar ändå varje `it` som en egen grupp.

Portbindningen för backend och gränssnittsfönstret hoppas över i trace-läge, och `screencast.enabled` ignoreras (en varning loggas när inget annat behöver inspelaren). Trace-läge spelar i stället in den täta `filmstrip` som standard, och screencast-inställningsfälten (`pollIntervalMs`, `captureFormat`, `maxBufferFrames`) gäller fortfarande för den inspelaren. För den fullständiga funktionsreferensen (artefaktinnehåll, visare, mobiltestning, när man ska välja `zip` eller `ndjson-directory`), se [Trace-läge-sidan](/docs/devtools/wdio/trace-mode).

`DEVTOOLS_CAPTURE_TIMING=1` vid en körning i trace-läge tar tid på varje insamling per åtgärd. När tracen skrivs skriver körningen ut en tabell per sondering till stderr och lägger till rådata i `capture-timing-<pid>.ndjson` bredvid tracen. Den mäter bara; se [Mäta insamlingskostnad](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

Nightwatch delar samma trace-pipeline som WebdriverIO- och Selenium-adaptrarna, så artefaktens form är identisk oavsett vilken adapter som producerade den. En Nightwatch-trace innehåller den fullständiga insamlingen per åtgärd — en skärmdump, den indragna ögonblicksbilden av tillgänglighetsträdet, listan över interagerbara element och Markdown-transkriptet — så den öppnas i `show-trace`-spelaren med DOM-/ögonblicksbilds-tidsresor, flikarna **A11y**, **Transcript** och **Errors** (fel med hopp till källkod), elementöverlägget för att välja lokalisator, och (för Cucumber) nästling **Feature → Scenario**. Steg spåras i live-dashboarden men nästlas ännu inte som egna grupper i tracen. Kopierade lokalisatorer föredrar ren CSS, som Nightwatch läser som standard; endast när ingen unik CSS-selektor finns ger spelaren dig XPath, med bildtexten `useXpath()` / `locateStrategy: 'xpath'`.

Öppna en trace med binären `show-trace`, som levereras med `@wdio/nightwatch-devtools` (inget extra beroende):

```sh
npx show-trace test-results/trace-<sessionId>.zip   # i ett projekt som installerar adaptern
npx show-trace test-results/                        # en mapp med zip-filer per test, listade per test
pnpm show-trace test-results/trace-<sessionId>.zip  # från devtools-monorepot
```

Se sidan [Trace-spelaren](/docs/devtools/trace-player) för en fullständig genomgång och kortkommandon.

För att öppna en trace utan att installera något, eller för att dela en länk till en, använd den [hostade spelaren](/docs/devtools/trace-player#hosted-player) på [trace.webdriver.io](https://trace.webdriver.io): den tolkar zip-filen i din webbläsarflik och laddar inte upp något, öppnar en zip från en URL med `?trace=<url>`, och en [länk](/docs/devtools/trace-player#links) kan ange vilken åtgärd och flik som ska öppnas.

### Uppdelning per test och förbehållet för BDD `describe/it` {#per-test-slicing--the-bdd-describeit-caveat}

Alternativen per test — `traceGranularity: 'test'`, samt alternativen `tracePolicy`, `screenshot` och `video` som hör ihop med det — behöver en per-test-hook för att skära ut varje tests del. Gränssnittet **exports-object (mocha-stil)** och **Cucumber** (hooks per scenario) exponerar en sådan, så de får riktig uppdelning per test. BDD-gränssnittet **`describe/it`** är undantaget: Nightwatch kör varje `it()` internt och triggar pluginets per-test-hook bara en gång per modul, så `traceGranularity: 'test'` slås ihop till en enda **sessionsomfattande** del kopplad till det första testet. Artefaktmanifestet listar fortfarande varje testfall med korrekt status; bara kopplingen av del/artefakt per test slås ihop. Traces med sessions- och spec-granularitet påverkas inte.

## Exempel {#examples}

Fungerande exempel finns i repots `examples/`-katalog på toppnivå. Bygg arbetsytan en gång (`pnpm install && pnpm build`) och kör sedan från repots rot:

| Katalog | Runner | Kommando |
|-----------|--------|---------|
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) | Nightwatch BDD `describe/it` (trace-läge som standard; `DEVTOOLS_MODE=live` för gränssnittet) | `pnpm demo:nightwatch` (`pnpm demo:nightwatch:retry` lägger till `--retries 1`) |
| [`examples/nightwatch/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch/cucumber) | Nightwatch + Cucumber | `pnpm --filter @wdio/nightwatch-devtools example:cucumber` |
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) (`nightwatch.mobile.conf.cjs`) | Appium (Android-appen Klocka; iOS Inställningar med `DEVTOOLS_MOBILE_PLATFORM=ios`) | `pnpm demo:nightwatch:mobile` |

## Mobil (Appium) {#mobile-appium}

Appium-sessioner samlas in i live- och trace-läge. Deklarera Appium under `selenium` med `use_appium: true`, `start_process: false` och `default_path_prefix: ''`. För en native app, sätt `browserName: null`; annars fyller Nightwatch i Firefox och adaptern behandlar sessionen som om den har en webbsida. Lämna `bidi` avstängt, eftersom Appium inte erbjuder BiDi. En native apps nätverk samlas in när `desiredCapabilities` sätter `'appium:intercept': true` och Appium kör pluginet appium-interceptor; se [Nätverk i native appar](/docs/devtools/mobile#native-app-network).

```js
// nightwatch.mobile.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  selenium: {
    start_process: false,
    use_appium: true,
    host: '127.0.0.1',
    port: 4723,
    default_path_prefix: ''
  },
  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: null,
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2'
      },
      globals: nightwatchDevtools({ mode: 'trace', bidi: false })
    }
  }
}
```

Native sessioner registrerar kommandon, skärmdumpar och elementdata från plattformens XML-träd, utan DOM: i trace-läge byggs varje åtgärds elementlista och tillgänglighetsträd från appens sidkälla, som läses bredvid dess skärmdump, vilket på iOS står för största delen av insamlingens kostnad. En hybridapps webview samlas in som om den fortfarande vore native. Prova det med `pnpm demo:nightwatch:mobile`, kört från roten av en byggd utcheckning av devtools-repot (installationssteg i [Köra ett exempel](/docs/devtools/mobile#running-an-example)). Se [Mobiltestning-sidan](/docs/devtools/mobile) för den fullständiga mobilreferensen.

## Funktioner {#features}

Nightwatch-adaptern ger samma DevTools-upplevelse som WebdriverIO. Varje funktion nedan samlas in automatiskt med grundkonfigurationen `globals: nightwatchDevtools({ port: 3000 })` — ingen konfiguration per funktion (nätverksloggar behöver dessutom `'goog:loggingPrefs': { performance: 'ALL' }`, som visas i [Konfiguration](#setup)). Länkarna leder till varje funktions fullständiga referens.

- **[Interaktiv omkörning av tester och visualisering](/docs/devtools/wdio/interactive-test-rerunning)** - Live-förhandsvisningar av webbläsaren, skärmdumpar per kommando och omkörning av test/svit med ett klick
- **[Bevara och kör om (Jämför)](/docs/devtools/wdio/preserve-and-rerun)** - Ta en ögonblicksbild av ett misslyckat test, kör om det och jämför de två körningarna sida vid sida. Nightwatch-omkörningar startar om din konfiguration med `DEVTOOLS_RERUN_LABEL` satt och filtrerar ned till det testet; de kräver en `nightwatch.conf.*` som kan hittas, annars varnar pluginet och omkörning är inte tillgänglig
- **[Stöd för flera ramverk](/docs/devtools/wdio/multi-framework-support)** - Standard- (mocha-stil) och Cucumber/BDD-runners
- **[Konsolloggar](/docs/devtools/wdio/console-logs)** - Samla in och granska webbläsarens konsolutdata (i realtid med `bidi: true`)
- **[Nätverksloggar](/docs/devtools/wdio/network-logs)** - Övervaka API-anrop och nätverksaktivitet
- **[Metadata](/docs/devtools/wdio/metadata)** - Sessionens capabilities, miljö och tidsdata per webbläsarsession
- **[TestLens](/docs/devtools/wdio/testlens)** - Hoppa från valfritt kommando till källkodsraden som utlöste det
- **[Sessions-screencast](/docs/devtools/wdio/screencast)** - Kontinuerlig `.webm`-inspelning av webbläsarsessionen
- **[Trace-läge](/docs/devtools/wdio/trace-mode)** - Headless insamling som producerar en portabel `trace.zip` (inget gränssnittsfönster)

Screencast är den enda funktionen med egna alternativ (fullständig lista under [Screencast](#screencast)):

```js
globals: nightwatchDevtools({ port: 3000, screencast: { enabled: true, pollIntervalMs: 200 } })
```

## Begränsningar {#limitations}

Nightwatch erbjuder inte samma djup av ramverkshooks som WebdriverIO, så det finns några skillnader jämfört med WDIO DevTools-tjänsten:

| Begränsning | Detalj |
|-----------|--------|
| Inga native kommandohooks | Nightwatch har ingen `beforeCommand` / `afterCommand`-hook. Kommandon fångas i stället upp via en proxy-wrapper runt browser. |
| Begränsad testkontext | `browser.currentTest` ger mindre metadata än WDIO-runnerns kontext; testnamn och filsökvägar kräver ytterligare heuristik. |
| Platt svitnästling | Nightwatch stöder inte nativt flerfaldigt nästlade `describe`-block; pluginet rapporterar högst två nivåer. |
| Fördröjd tillgång till resultat | Testresultat slutförs först i `afterEach` och är inte tillgängliga mitt i ett test. |
| Screencast endast i pollningsläge | Till skillnad från WDIO (CDP-push via `browser.getPuppeteer()`) och Selenium (CDP-push via `driver.createCDPConnection`) saknar Nightwatch en stabil CDP-utväg, så bildrutor samlas in genom pollning av WebDrivers skärmdumpsendpoint. Fungerar i alla webbläsare som Nightwatch stöder; liten kostnad per bildruta, proportionell mot pollningsintervallet. |
| Trace-uppdelning per test (BDD `describe/it`) | BDD-gränssnittet triggar pluginets per-test-hook en gång per modul, så `traceGranularity: 'test'` slås ihop till en sessionsomfattande del. Gränssnitten exports-object (mocha-stil) och Cucumber får riktig uppdelning per test. Se [Uppdelning per test](#per-test-slicing--the-bdd-describeit-caveat). |
| Lagring med hänsyn till omförsök | Endast `tracePolicy: 'retain-on-failure'` är tillförlitligt; de andra policyerna som tar hänsyn till omförsök degraderas till den. |
| Elementväntan visar inga pollningar | En `waitForElement*`-väntan är en rad utan något nästlat under sig: Nightwatch pollar efter elementet via sin egen transport, som pluginet inte ser. En `waitUntil`-rad nästlar de kommandon som dess villkor skickade. Se [Väntan](/docs/devtools/wdio/trace-mode#waits). |
| En väntan som aldrig kördes är en misslyckad rad | Nightwatch köar alla kommandon i förväg, så en väntan som köats bakom en misslyckad `assert` körs aldrig. Dess rad stängs i slutet av testet som misslyckad, "did not run", i stället för att se ut som om den lyckades. |
| Trace-artefakter endast i produktion | Filer för `screenshot` / `video` per test skrivs till trace-utdatakatalogen (och manifestet när `emitArtifactsManifest: true`) men bifogas inte inline i Allure — Nightwatch har inget API för live-bifogning i Allure. |

Den totala funktionsparitet med WebdriverIO DevTools-tjänsten är ungefär **80–90 %**.