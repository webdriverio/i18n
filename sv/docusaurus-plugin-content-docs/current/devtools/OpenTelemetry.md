---
id: opentelemetry
title: OpenTelemetry
description: "Skicka DevTools-testresultat till en OpenTelemetry-backend som spans, med en uppspelningslänk till varje försöks trace-zip, med hjälp av @wdio/opentelemetry."
---

`@wdio/opentelemetry` skickar testresultat till en OpenTelemetry-backend via OTLP, så att de hamnar bredvid din övriga telemetri. Varje testförsök blir ett span. Med trace-zippar blir varje åtgärd i det sista försöket ett underordnat span. Zipparna ligger kvar i din egen bucket och öppnas i [Trace Player](/docs/devtools/trace-player) via en uppspelningslänk på spannet.

Paketet exporterar standard-OTLP/HTTP, så det fungerar med alla OTLP-backends. Exempelstacken använder Grafana med Tempo.

## Installera {#install}

```sh
npm i -D @wdio/opentelemetry
```

`@wdio/opentelemetry` är ett valfritt peer-beroende till `@wdio/devtools-service`, med intervallet `>=1.0.0 <2`. Alternativet `otel` kräver `@wdio/devtools-service` 11.5.0 eller senare. Utan `@wdio/opentelemetry` loggar en inställning av `otel` meddelandet `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry` och körningen fortsätter.

## WebdriverIO {#webdriverio}

Ange tjänstealternativet `otel`. Det fungerar i `mode: 'trace'` och `mode: 'telemetry'`.

```ts title="wdio.conf.ts"
process.env.DEVTOOLS_RUN_ID ??= `local-${Date.now()}`

export const config = {
    // ... your existing config ...
    services: [['devtools', {
        mode: 'trace',
        traceGranularity: 'test',
        otel: {
            artifactBaseUrl: `https://bucket.example/traces/${process.env.DEVTOOLS_RUN_ID}`,
            traceZips: true
        }
    }]]
}
```

| Alternativ | Typ | Standard | Anmärkningar |
|---|---|---|---|
| `artifactBaseUrl` | `string` | - | Bas-URL som trace-zipparna serveras från. Se [Uppspelningslänkar](#replay-links). |
| `traceZips` | `boolean` | `false` | Läs varje tests trace-zip och skicka dess åtgärder som underordnade spans. Endast zippar per test (`traceGranularity: 'test'`) har åtgärder att läsa. |
| `pushTimeoutMs` | `number` | `30000` | Hur länge körningen väntar på överföringen. |

- Överföringen körs i `wdio`-startprogrammet i slutet av körningen. Ange `OTEL_*`-variablerna i processen som kör `wdio`, inte i en worker.
- Att ange `otel` tvingar på artefaktmanifestet. Med `emitArtifactsManifest: false` varnar tjänsten `emitArtifactsManifest: false is ignored because otel is set` och skriver det ändå.
- När överföringen är klar skriver körningen ut en rad: `[devtools] pushed N test(s) from M manifest(s) across K run(s)`.
- En misslyckad eller tidsutlöst överföring loggar bara en varning. Körningens slutkod ändras inte.
- I `mode: 'live'` ignoreras alternativet med varningen `otel is ignored in live mode; use trace or telemetry`.

### Telemetriläge {#telemetry-mode}

`mode: 'telemetry'` skriver artefaktmanifestet och inga zippar. Du får ett rot-span per försök, utan åtgärds-spans och utan `devtools.failed_action`. Använd det när resultaten är allt du behöver. `traceZips` har ingen effekt där, och tjänsten varnar `telemetry mode writes no zips, so otel.traceZips has no effect`.

## Konfigurera collectorn {#configure-the-collector}

Collectorn konfigureras med de vanliga OpenTelemetry-variablerna, som läses från `process.env`:

| Variabel | Betydelse |
|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | Bas-URL. Spans skickas till `/v1/traces` under den. |
| `OTEL_EXPORTER_OTLP_HEADERS` | Autentiseringshuvuden, till exempel en token. Förvara den i CI-hemligheter. |
| `OTEL_SERVICE_NAME` | Tjänstenamn. Standard `devtools-tests`. |
| `OTEL_RESOURCE_ATTRIBUTES` | Kommaseparerade `key=value`-par, till exempel `deployment.environment.name=staging`. |

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
npx wdio run wdio.conf.ts
```

Under GitHub Actions och GitLab CI läggs pipeline och gren till som resursattribut automatiskt.

`DEVTOOLS_RUN_ID` grupperar en körning: varje span i en körning bär samma `devtools.run.id`. Sätt den till ditt CI-körnings-ID för ett stabilt värde. Kodsnutten ovan fyller bara i den när den inte är satt.

Om processen som startar körningen har en `TRACEPARENT`-variabel, vilket ett CI-jobb kan sätta, ansluter varje försök till den tracen som ett underordnat span till CI-spannet, så att hela jobbet blir en enda trace. En ogiltig `TRACEPARENT` loggas och ignoreras.

## Nightwatch och Selenium {#nightwatch-and-selenium}

Ingen av dem har ett `otel`-alternativ. Spela in ett manifest under körningen och skicka det sedan med CLI:t.

1. Ange läget. `telemetry` skriver endast manifestet. `trace` skriver zippar och manifestet.
   - Nightwatch: `globals: nightwatchDevtools({ mode: 'telemetry' })`. I trace-läge, ange `emitArtifactsManifest: true`; manifestet är opt-in där. För åtgärds-spans behöver Cucumber även `traceGranularity: 'test'`. Behåll standardgranulariteten för `describe`/`it`-tester och tester med exports-objekt; dessa tester får då endast rot-spans. Nightwatch kör deras hooks per test en gång per modul, så `'test'` skriver ett enda utsnitt kopplat till det första testet.
   - Selenium: `DevTools.configure({ mode: 'telemetry' })`, från `@wdio/selenium-devtools`. I trace-läge, ange `traceGranularity: 'test'` och `emitArtifactsManifest: true` om inte en Allure-runtime aktiverar manifestet.
2. Skicka efter körningen. Lämna globmönstret utan citattecken, så att skalet expanderar det:

```sh
npx --package=@wdio/opentelemetry wdio-otel push test-results/devtools-artifacts-*.json \
  --artifact-base-url https://bucket.example/traces/run-1 \
  --run-id run-1 \
  --trace-zips
```

Globmönstret fångar även upp manifest som tidigare körningar lämnat i `test-results/`, och `--run-id` märker om dem som den här körningen. Töm `test-results/` före körningen.

| Flagga | Betydelse |
|---|---|
| `--artifact-base-url <url>` | Bas-URL som zipparna serveras från. Se [Uppspelningslänkar](#replay-links). |
| `--run-id <id>` | Körningsidentitet för varje span. Standard: varje manifests `runId`, annars dess `sessionId`, med en varning. |
| `--trace-zips` | Läs varje tests zip från det sista försöket och skicka dess åtgärder som underordnade spans. |
| `--console-messages` | Skicka konsolvarningar och -fel som span-händelser. Kräver `--trace-zips`. |
| `--ignore-parent-sampling` | Skicka ändå manifest som spelats in under en icke-samplad `TRACEPARENT`. |
| `--dry-run` | Skriv ut spans till stdout i stället för att exportera. Kräver ingen collector. |

Ett oläsbart eller ogiltigt manifest stoppar hela överföringen innan något exporteras, och CLI:t avslutas med en slutkod som inte är noll.

## Uppspelningslänkar {#replay-links}

Ladda upp `test-results/` till bucketen med mappstrukturen intakt. En zips `devtools.artifact.url` är bas-URL:en med zippens sökväg, relativ till manifestets mapp, tillagd. En query på basen, till exempel en SAS-token för hela containern, finns kvar på varje länk. Endast det sista försöket får `devtools.artifact.url`.

Överföringen läser zippar från disk, så den väntar inte på uppladdningen. Uppspelningen öppnar zippen i den hostade spelaren: `https://trace.webdriver.io/?trace=<zip URL>`. Spelaren öppnar bara `https:`-zippar, och bucketen måste tillåta anonym `GET` och CORS från spelarens ursprung. För en lokal `http`-bucket, ladda ner zippen och släpp den i [Trace Player](/docs/devtools/trace-player).

:::warning
Bas-URL:ens query exporteras i varje `devtools.artifact.url`-attribut. Använd en token med container-omfattning, aldrig en försignerad URL per objekt, som inte kan användas som bas. Överföringen lägger inte till någon egen maskering: span-text maskeras endast där `maskInputs` och `secrets` redan täckte den i manifestet och zipparna. Följande exporteras: meddelanden för misslyckade tester och misslyckade åtgärder, varje åtgärds titel och selektor (med `traceZips` / `--trace-zips`), sökvägar för misslyckade förfrågningar och konsoltext (med `--console-messages`). Alla som kan nå bucketen kan ladda ner dess zippar utan inloggningsuppgifter. Zippar innehåller det som körningen skrev in och visade, och `maskInputs` och `secrets` maskerar bara det de täcker ([Maskering av hemligheter](/docs/devtools/dashboard#secret-redaction)).
:::

## Prova lokalt {#try-it-locally}

[o11y-exemplet](https://github.com/webdriverio/devtools/tree/main/examples/o11y) i devtools-repot kör hela stacken. Från dess mapp:

```sh
docker compose up -d
```

Använd `127.0.0.1`, inte `localhost`. Portarna är:

- Grafana: `127.0.0.1:3001`
- OTLP: `127.0.0.1:4317` (gRPC), `127.0.0.1:4318` (HTTP)
- Bucketens S3-API: `127.0.0.1:9000` (`devtools` / `devtools-secret`, endast för lokal användning)

Öppna dashboarden "WebdriverIO DevTools - Test Results". Dess paneler är Results by status, Test executions, Failures, Flaky (endast omförsök inom processen), Executions by status, p95 test duration, Top failing actions, Failing test traces (Tempo) och Test results. Kolumnen Replay öppnar zippar via variabeln `player_base`, som har standardvärdet `https://trace.webdriver.io`. Panelen Flaky räknar varje test som lyckades efter ett omförsök, inklusive omkörningar via `specFileRetries`, trots att dess titel och beskrivning säger endast inom processen. Ställ in dashboardens tidsintervall till när testerna kördes; standard är de senaste 6 timmarna.

## Felsökning {#troubleshooting}

- `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`: installera paketet. Se [Installera](#install).
- `OpenTelemetry push timed out after <ms> ms; it may be partial or incomplete`: höj `pushTimeoutMs`, eller kontrollera collectorn. Om överföringen körs igen skickas hela uppsättningen på nytt.
- `[devtools] OpenTelemetry push failed: ...`: överföringen med `otel`-alternativet kastade ett fel. Åtgärda orsaken och kör testkörningen igen.
- `wdio-otel: export failed: ...`: CLI:t kunde inte exportera spans, så collectorn accepterade inte en batch. Åtgärda collectorn och kör överföringen igen.
- `Could not open the trace URL: Only https URLs can be opened`: zippen ligger i en `http`-bucket. Använd en `https`-bucket, eller ladda ner zippen lokalt.

## Referens {#reference}

Attributtabellen finns i [paketets README](https://github.com/webdriverio/devtools/tree/main/packages/otel#stable-attributes). Dessa nycklar är mest användbara när du söker bland körningar:

- `devtools.run.id`: körningen. Ett värde per körning.
- `test.case.result.status`: `pass`, `fail`, `skipped` eller försökets tillstånd.
- `devtools.failed_action`: nyckel för den första misslyckade åtgärden i det sista försöket. Kräver `--trace-zips`.
- `devtools.artifact.url`: länk till uppspelningszip. Endast sista försöket.

Ett test som körts om har ett rot-span per försök. Filtrera på `devtools.test.final_attempt=true` för att räkna det en gång.

För innehållet i tracen, se [Trace Mode](/docs/devtools/wdio/trace-mode). För alla alternativ, se [Referens](/docs/devtools/reference).