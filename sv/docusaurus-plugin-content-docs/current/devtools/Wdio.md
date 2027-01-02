---
id: wdio
title: WebDriverIO DevTools
description: "Installera och konfigurera WebdriverIO DevTools-tjänsten för att felsöka tester med DOM-uppspelning, skärmbilder, nätverks- och konsolinsamling samt skärminspelningar."
---

En WebdriverIO-tjänst för felsökning av WebdriverIO-tester: en live-instrumentpanel och uppspelningsbara spårfiler med en skärmbild för varje steg, plus DOM, nätverksförfrågningar och konsol i webbläsare, eller elementträdet i native Appium-appar. Den spelar också in en skärminspelning av varje session och kör om ett enskilt test från instrumentpanelen.

## Installation {#installation}

```sh
npm install @wdio/devtools-service --save-dev
```

Kräver Node.js 22.23.4+, 24.22.1+ eller 26.15.1+, samt WebdriverIO v9.

## Användning {#usage}

### Testkörare {#test-runner}

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

### Fristående {#standalone}

```ts
import { remote } from 'webdriverio'
import { setupForDevtools } from '@wdio/devtools-service'

const browser = await remote(setupForDevtools({
  capabilities: { browserName: 'chrome' }
}))
await browser.url('https://example.com')
await browser.deleteSession()
```

Kräver en webbläsarsession med WebDriver BiDi (Chrome 114+, Firefox 130+), vilket WebdriverIO aktiverar automatiskt. Appium-sessioner hoppar över den sidinsamling som kräver det; ange `'wdio:enforceWebDriverClassic': true` i ett Appium-capability-block (se [Mobiltestning](/docs/devtools/mobile)).

## Tjänstalternativ {#service-options}

```ts
services: [['devtools', options]]
```

| Alternativ | Typ | Standard | Beskrivning |
|---|---|---|---|
| `port` | `number` | `3000` (en ledig port används om den är upptagen) | Porten som DevTools UI-servern lyssnar på |
| `hostname` | `string` | `'localhost'` | Värdnamnet som DevTools UI-servern binder till |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600x1200 | Capabilities som används för att öppna DevTools UI-fönstret |
| `warmReruns` | `boolean` | `true` | Kör instrumentpanelens omkörningar i en webbläsarsession som hålls öppen för varje spec-fil ([se Interaktiv omkörning av tester](/docs/devtools/wdio/interactive-test-rerunning)) |
| `screencast` | `ScreencastOptions` | - | Videoinspelning av sessionen ([se Skärminspelning](/docs/devtools/wdio/screencast)) |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` öppnar DevTools UI; `trace` hoppar över det och skriver i stället en portabel artefakt; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) skriver endast artefaktmanifestet, för OpenTelemetry-pushen ([se Spårläge](/docs/devtools/wdio/trace-mode)) |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Layout för spårartefakten — ett enda arkiv eller en uppackad katalog. Gäller endast när `mode: 'trace'` |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Ett spår per session / spec-fil / test. `'test'` skriver varje till `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Gäller endast när `mode: 'trace'` ([se Spårläge](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Vilka spår som ska behållas. Används tillsammans med `traceGranularity: 'test'`. Gäller endast när `mode: 'trace'` |
| `filmstrip` | `boolean` | `true` | Spelar in en tät, kontinuerlig filmremsa av skärminspelningen *in i* spåret för mjuk, bläddringsbar uppspelning i spelaren: täta bildrutor vid sidan av bildrutorna per åtgärd, glesade och innehållsadresserade vid export. Kör skärminspelaren (CDP-push i Chrome, polling på andra håll). Polling-inspelaren hoppar över ett intervall medan ett kommando eller en insamling per åtgärd håller drivrutinen (när den senaste bildrutan är tre intervall gammal pollar den ändå, så det längsta glappet är ungefär tre intervall plus en skärmbild; aldrig under ett klick, inmatning eller en insamling), och behåller varje insamlings skärmbild per åtgärd som en bildruta, så att dess pollningar inte köas före testet. Gäller endast när `mode: 'trace'` |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Lagrar de formatmallar och typsnitt som sidorna använde, så att spelaren spelar upp dem från arkivet i stället för från webbplatsen; `'none'` lagrar ingenting. Bilder spelas alltid upp från webbplatsen. Gäller endast när `mode: 'trace'` ([se Spårläge](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Skärmbild per test, bifogad inline i Allure (`image/png`). Kräver `mode: 'trace'` + `traceGranularity: 'test'` |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Skärminspelningsvideo per test, som behålls enligt den angivna policyn och bifogas inline i Allure (`video/webm`). Kräver `mode: 'trace'` + `traceGranularity: 'test'` |
| `emitArtifactsManifest` | `boolean` | `false` | Skriver `devtools-artifacts-<sessionId>.json` — ett generiskt index över varje producerad artefakt samt varje tests tillstånd, för rapportörer/CI. Aktiveras automatiskt när `@wdio/allure-reporter` finns i konfigurationen, och tvingas på av `otel`. Ignoreras i live-läge; telemetriläge skriver det alltid |
| `captureAssertions` | `boolean` | `true` | Samla in assertions som åtgärdsrader i spåret — `node:assert` samt godkända/misslyckade `expect(...)`-matchers. Ange `false` för att välja bort |
| `recordOrder` | `boolean` | `false` | Registrera i vilken ordning varje sida såg sina `fetch`/XHR-svar, timers, animationsbildrutor och inmatningshändelser, och var varje kommando hamnade i den (ett extra sidanrop per kommando), sparat med ett bevarat test och i spårfiler; Replay network spelar sedan upp i den ordningen ([se Registrera ordningen på sidhändelser](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)) |
| `maskInputs` | `boolean` | `true` | Ersätt värdet i lösenordsfält med `••••` på den uppspelade sidan, och dölj det som skrevs i dem samt värdena för `Authorization`-, `Proxy-Authorization`-, `Cookie`- och `Set-Cookie`-headers i kommandorader, nätverk, konsol och spåret, i både live- och spårläge. `false` stänger av båda ([se Lösenordsmaskering](/docs/devtools/dashboard#password-masking) och [Döljning av hemligheter](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Maskera även text och värde för varje element som dessa CSS-selektorer matchar, och allt inuti det, på den uppspelade sidan |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Värden som ersätts med `••••` i allt som instrumentpanelen och spåret tar emot, utöver de inskrivna lösenord som `maskInputs` döljer: kommandorader, konsol, nätverk, DOM, källkod. `{ env: 'NAME' }` läser värdet från den variabeln vid start; ett värde med färre än 4 tecken ignoreras med en varning ([se Döljning av hemligheter](/docs/devtools/dashboard#secret-redaction)) |
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Spår- och telemetrilägen; ignoreras med en varning i live-läge. Pushar den här körningens manifest till OpenTelemetry i slutet av körningen, via den valfria peer-beroendet `@wdio/opentelemetry`. `pushTimeoutMs` anger hur länge körningen väntar på pushen (standard `30000`). Se [OpenTelemetry](/docs/devtools/opentelemetry). |

## Testträd {#test-tree}

Sidopanelen listar varje specs sviter och tester (varje Cucumber-features scenarier och steg) medan de körs, likadant i WebdriverIO 9 och 10.

- **Omförsök.** Ett test som körs om är en rad. Dess nästa försök ersätter det misslyckade på samma plats, och raden visar det sista försökets resultat med antalet omförsök; för ett Cucumber-scenario som körs om med `cucumberOpts.retry` visas antalet på scenariot. Det misslyckade försöket registreras fortfarande, så att de omförsöksmedvetna `tracePolicy`-värdena ser det.
- **Misslyckade Cucumber-hooks.** En hook får inget steg att misslyckas, så en misslyckad `BeforeAll` eller `AfterAll` visas som en misslyckad rad i sin feature (en `AfterAll` under scenarierna), och en misslyckad `Before` eller `After` som en misslyckad rad i sitt scenario, med hookens fel. Varje misslyckad hook är en egen rad, namngiven efter sin position bland hooks av samma typ i samma feature eller scenario, oavsett om de lyckades eller misslyckades: den andra `After`-hooken är `After #2` även när den första lyckades. När ett omkört scenario körs igen försvinner de misslyckade hooksen från det tidigare försöket ur trädet tillsammans med resten av det försöket. Mocha- och Jasmine-hooks lämnas åt ramverkets egen rapportering.

## Ögonblicksbild under körning {#runtime-snapshot}

Tjänsten lägger till ett `browser.getSnapshot()`-kommando som returnerar ett AI-läsbart tillgänglighetsträd för den aktuella sidan (`text`) samt en `elements`-mappning från korta referenser (`e1`, `e2`, …) till selektorer:

```ts
const { text, elements } = await browser.getSnapshot({ inViewportOnly: true })
```

Den läser den levande sidan direkt, utan overhead från spårläget. Dess lokaliserare använder alltid portabel CSS / XPath, så en textlokaliserare kan skilja sig från den i WebdriverIO-dialekt som spårspelarens A11y-flik visar.

## Kom igång {#getting-started}

1. Kör dina WebdriverIO-tester
2. DevTools UI öppnas automatiskt i ett externt webbläsarfönster
3. Testerna börjar köras omedelbart med visualisering i realtid
4. Se live-förhandsvisning av webbläsaren, testförlopp och kommandokörning
5. När den första körningen är klar kan du använda uppspelningsknapparna för att köra om enskilda tester eller sviter
6. Klicka på stoppknappen när som helst för att avbryta pågående tester
7. Utforska åtgärder, metadata, konsolloggar och källkod i arbetsytans flikar

## Funktioner {#features}

Utforska WebDriverIO DevTools funktioner i detalj:

- **[Interaktiv omkörning och visualisering av tester](/docs/devtools/wdio/interactive-test-rerunning)** - Webbläsarförhandsvisningar i realtid med omkörning av tester
- **[Bevara och kör om (Jämför)](/docs/devtools/wdio/preserve-and-rerun)** - Ta en ögonblicksbild av ett misslyckat test, kör om det och jämför de två körningarna sida vid sida
- **[Stöd för flera ramverk](/docs/devtools/wdio/multi-framework-support)** - Fungerar med Mocha, Jasmine och Cucumber
- **[Konsolloggar](/docs/devtools/wdio/console-logs)** - Samla in och granska webbläsarens konsolutdata
- **[Nätverksloggar](/docs/devtools/wdio/network-logs)** - Övervaka API-anrop och nätverksaktivitet
- **[Metadata](/docs/devtools/wdio/metadata)** - Sessionens capabilities, miljö och tidsåtgång per webbläsarsession
- **[TestLens](/docs/devtools/wdio/testlens)** - Navigera till källkod med intelligent kodnavigering
- **[Skärminspelning av session](/docs/devtools/wdio/screencast)** - Automatisk videoinspelning av webbläsarsessioner
- **[Spårläge](/docs/devtools/wdio/trace-mode)** - Headless insamlingsväg som producerar en portabel `trace.zip`-artefakt (inget UI-fönster); stöder utdataformaten `zip` och `ndjson-directory`, granularitet per session/spec/test, omförsöksmedvetna lagringspolicyer och en valfri tät `filmstrip`, allt visningsbart i den förstapartsutvecklade `show-trace`-spelaren. `DEVTOOLS_CAPTURE_TIMING=1` rapporterar var insamlingstiden går åt; se [Mäta insamlingskostnad](/docs/devtools/wdio/trace-mode#measuring-capture-cost)

## Spårspelare {#trace-player}

Ett spår som spelats in med `mode: 'trace'` öppnas i den förstapartsutvecklade `show-trace`-spelaren (`npx show-trace path/to/trace.zip`) — DOM-tidsresor, A11y-fliken och elementöverlägget för att välja lokaliserare, Transcript-fliken med Copy-for-LLM, flikarna Errors / Console / Network / Source samt en bläddringsbar tidslinje (tät filmremsa, Cucumber-nästling Scenario → Step).

Se sidan **[Spårspelare](/docs/devtools/trace-player)** för en fullständig genomgång och andra kompatibla visare.

## Allure-rapportering {#allure-reporting}

Med `@wdio/allure-reporter` i konfigurationen bifogas artefakter från spårläget (spår-zip-filen, samt skärmbilden och videon per test vid `traceGranularity: 'test'`) automatiskt till Allure-rapporten, och `emitArtifactsManifest` aktiveras automatiskt.

Se **[Allure-integration](/docs/devtools/allure)** för detaljer om bilagorna och rapportörens alternativ för att tysta steg.

## OpenTelemetry {#opentelemetry}

Ange `otel` för att pusha varje testförsök till en OpenTelemetry-backend som ett span när körningen avslutas. Det kräver att `@wdio/opentelemetry` är installerat (ett valfritt peer-beroende) och fungerar i spår- och telemetrilägen.

```ts title="wdio.conf.ts"
services: [['devtools', {
    mode: 'trace',
    traceGranularity: 'test',
    otel: { artifactBaseUrl: 'https://bucket.example/traces/run-1', traceZips: true }
}]]
```

Inställningarna för collectorn, uppspelningslänkarna och CLI:t finns på sidan [OpenTelemetry](/docs/devtools/opentelemetry).