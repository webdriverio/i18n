---
id: reference
title: Konfigurationsreferens
description: "Slå upp alla DevTools-alternativ för live-läge och trace-läge i adaptrarna för WebdriverIO, Selenium och Nightwatch, med standardvärden."
---

Alla DevTools-alternativ i en överblick, för de tre adaptrarna. Gemensamma alternativ har samma **namn, typer och standardvärden** i alla adaptrar; där beteende eller tillgänglighet skiljer sig åt anges det, och alternativ som bara finns i en adapter listas separat. Python-adaptern tar inget alternativobjekt; se Python-flikarna på sidan [Selenium](/docs/devtools/selenium#configuration-options). För en fullständig förklaring av varje trace-alternativ, se det länkade avsnittet på sidan [Trace Mode](/docs/devtools/wdio/trace-mode).

Skicka alternativ på det sätt som varje adapter tar emot dem:

- **WebdriverIO** — `services: [['devtools', { … }]]`
- **Selenium** — `DevTools.configure({ … })`
- **Nightwatch** — `globals: nightwatchDevtools({ … })`

## Alternativ för läge och live-läge {#mode--live-mode-options}

| Alternativ | Typ / värden | Standard | Anmärkningar |
|---|---|---|---|
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `'live'` öppnar DevTools UI-instrumentpanelen; `'trace'` hoppar över den och skriver en portabel artefakt; `'telemetry'` skriver bara artefaktmanifestet, för OpenTelemetry-pushen. Lägena utesluter varandra. |
| `port` | `number` | `3000` (en ledig port används om den är upptagen) | Port som DevTools UI / backend binder till. Endast live-läge. |
| `hostname` | `string` | `'localhost'` | Värdnamn som servern binder till. Endast live-läge. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Kontinuerlig sessionsvideo (`.webm`). Endast live-läge — för trace-läge, använd `video`. Inkluderar `maxBufferFrames` (standard `2000`), taket för antalet bildrutor som hålls i minnet. Se [Screencast](/docs/devtools/wdio/screencast). |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600×1200 | Capabilities som används för att öppna DevTools UI-fönstret. WebdriverIO, endast live-läge. |
| `warmReruns` | `boolean` | `true` | Kör instrumentpanelens omkörningar i en webbläsarsession som hålls öppen för varje spec-fil. WebdriverIO, endast live-läge: Mocha och Jasmine med en capability på den lokala runnern. Se [Interactive Test Rerunning](/docs/devtools/wdio/interactive-test-rerunning). |
| `recordOrder` | `boolean` | `false` | Registrera i vilken ordning varje sida tog emot sina `fetch`/XHR-svar, timers, animationsbildrutor och indatahändelser, och var varje testkommando hamnade i den ordningen (ett extra sidanrop per kommando), sparat med ett bevarat test och i trace-filer. Uppspelning av nätverk spelar sedan upp i den ordningen. Python-adaptern tar emot det som `record_order`. [Registrera ordningen på sidhändelser](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) |

## Maskeringsalternativ {#masking-options}

Gäller i både live- och trace-läge. Se [Lösenordsmaskering](/docs/devtools/dashboard#password-masking) för vad som omfattas och inte.

| Alternativ | Typ / värden | Standard | Anmärkningar |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | Ersätt värdet i lösenordsfält med `••••` på den uppspelade sidan, och dölj det som skrevs i dem samt värdena i headrarna `Authorization`, `Proxy-Authorization`, `Cookie` och `Set-Cookie` från kommandorader, nätverk, konsol och trace, i både live- och trace-läge. `false` stänger av båda ([se Lösenordsmaskering](/docs/devtools/dashboard#password-masking) och [Döljning av hemligheter](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Maskera även text, värde och textbärande attribut för varje element som dessa CSS-selektorer matchar, samt allt inuti det, på den uppspelade sidan. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Värden som ersätts med `••••` i allt som instrumentpanelen och trace tar emot, utöver de inskrivna lösenord som `maskInputs` döljer: kommandorader, konsol, nätverk, DOM, källor. `{ env: 'NAME' }` läser värdet från den variabeln vid start; ett värde kortare än 4 tecken ignoreras med en varning ([se Döljning av hemligheter](/docs/devtools/dashboard#secret-redaction)) |

## Alternativ för trace-läge {#trace-mode-options}

Gäller endast när `mode: 'trace'`.

| Alternativ | Typ / värden | Standard | Detaljer |
|---|---|---|---|
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Ett enda arkiv kontra en uppackad katalog. [Utdataformat](/docs/devtools/wdio/trace-mode#output-format--traceformat) |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | En trace per session / spec-fil / test. `'test'` krävs för skärmbild/video per test och inbäddad bifogning i Allure. [Trace-granularitet](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Vilka traces som ska behållas. Används tillsammans med `traceGranularity: 'test'`. [Lagring](/docs/devtools/wdio/trace-mode#retention--tracepolicy) |
| `filmstrip` | `boolean` | `true` | Tät, kontinuerlig screencast i trace för smidig bläddring; `false` registrerar en bildruta per åtgärd. Glesas ut vid export till bildrutor med minst 100 ms mellanrum, högst cirka 600. Utan CDP tar inspelaren skärmbilder med jämna mellanrum och hoppar över ett intervall medan drivrutinen är upptagen. [Tät filmremsa](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Spara de stilmallar och typsnitt som sidorna använde, så att uppspelningen inte läser in dem från webbplatsen; bilder läses alltid in därifrån. Begränsat till 1 MiB per resurs och 8 MiB per arkiv. [Stilmallar och typsnitt](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Skärmbild per test (kräver `traceGranularity: 'test'`). Bifogas inbäddat i Allure på WebdriverIO och Selenium; produceras endast på Nightwatch. [Skärmbild och video per test](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `video` | `'off' \| <tracePolicy value>` | `'off'` | Videoklipp per test (kräver `traceGranularity: 'test'`; kodning kräver `ffmpeg` i `PATH`). Bifogas inbäddat i Allure på WebdriverIO och Selenium; produceras endast på Nightwatch. [Skärmbild och video per test](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `emitArtifactsManifest` | `boolean` | `false` | Skriv `devtools-artifacts-<sessionId>.json`. Aktiveras automatiskt när en Allure-reporter upptäcks (måste aktiveras manuellt på Nightwatch). Telemetry-läget skriver det alltid; på WebdriverIO tvingar `otel` på det. [Artefaktmanifest](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest) |
| `captureAssertions` | `boolean` | `true` | Fånga `node:assert` (och ramverkets `expect`-matchare där det stöds) som trace-åtgärder. [Assertions](/docs/devtools/wdio/trace-mode#assertions--captureassertions) |

## Endast WebdriverIO {#webdriverio-only}

| Alternativ | Typ / värden | Standard | Anmärkningar |
|---|---|---|---|
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Trace- och telemetry-läge; ignoreras med en varning i live-läge. Tvingar på artefaktmanifestet. Pushar körningens manifest till OpenTelemetry i slutet av körningen, via det valfria peer-paketet `@wdio/opentelemetry`. `pushTimeoutMs` (standard `30000`) begränsar väntetiden. [OpenTelemetry](/docs/devtools/opentelemetry) |

## Endast Selenium (JavaScript) {#selenium-only-javascript}

| Alternativ | Typ / värden | Standard | Anmärkningar |
|---|---|---|---|
| `openUi` | `boolean` | `true` | Öppna instrumentpanelens fönster automatiskt. Sätt till `false` för CI. |
| `headless` | `boolean` | `false` | Kör testwebbläsaren headless (`--headless=old`). Instrumentpanelens fönster påverkas inte. |
| `rerunCommand` | `string` | auto | Kommandomall för omkörning per test; `{{testName}}` ersätts. Härleds från runnerns argv när det utelämnas. |

## Endast Nightwatch {#nightwatch-only}

| Alternativ | Typ / värden | Standard | Anmärkningar |
|---|---|---|---|
| `bidi` | `boolean` | `false` | Aktivera WebDriver BiDi-insamling (konsol + JS-undantag + nätverk). Kräver `webSocketUrl: true` i capabilities. På WebdriverIO och Selenium kopplas BiDi in automatiskt. Se [Nightwatch → BiDi capture](/docs/devtools/nightwatch#bidi-capture-opt-in). |

## Skillnader mellan adaptrar {#per-adapter-differences}

Vissa trace-funktioner är begränsade i vissa adaptrar — se [stödmatrisen för olika ramverk](/docs/devtools/cross-framework) för hela bilden. De viktigaste:

- **Nightwatch omförsöksmedveten lagring** — endast `retain-on-failure` är tillförlitlig; andra `tracePolicy`-värden faller tillbaka till den.
- **Nightwatch BDD `describe/it`** — `traceGranularity: 'test'` slås ihop till ett enda sessionsomfattande klipp.
- **Nightwatch Allure-bifogning** — `screenshot`/`video` per test produceras endast (filer + manifest) och bifogas inte inbäddat.