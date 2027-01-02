---
id: opentelemetry
title: OpenTelemetry
description: "@wdio/opentelemetry-ஐப் பயன்படுத்தி, DevTools சோதனை முடிவுகளை spans ஆக OpenTelemetry backend-க்கு அனுப்பவும், ஒவ்வொரு முயற்சியின் trace zip-க்கான replay இணைப்புடன்."
---

`@wdio/opentelemetry` சோதனை முடிவுகளை OTLP வழியாக OpenTelemetry backend-க்கு அனுப்புகிறது, இதனால் அவை உங்கள் மற்ற telemetry-யுடன் சேர்ந்து இருக்கும். ஒவ்வொரு சோதனை முயற்சியும் ஒரு span ஆகிறது. Trace zips உடன், இறுதி முயற்சியின் ஒவ்வொரு action-உம் ஒரு child span ஆகிறது. Zips உங்கள் சொந்த bucket-இலேயே இருக்கும், மேலும் span-இல் உள்ள replay இணைப்பிலிருந்து [Trace Player](/docs/devtools/trace-player)-இல் திறக்கப்படும்.

இந்த package நிலையான OTLP/HTTP-ஐ export செய்கிறது, எனவே இது எந்த OTLP backend உடனும் வேலை செய்யும். எடுத்துக்காட்டு stack, Tempo உடன் Grafana-வைப் பயன்படுத்துகிறது.

## நிறுவுதல் {#install}

```sh
npm i -D @wdio/opentelemetry
```

`@wdio/opentelemetry` என்பது `@wdio/devtools-service`-இன் ஒரு விருப்பத்தேர்வு peer ஆகும், range `>=1.0.0 <2`. `otel` option-க்கு `@wdio/devtools-service` 11.5.0 அல்லது அதற்குப் பிந்தைய பதிப்பு தேவை. `@wdio/opentelemetry` இல்லாமல் `otel`-ஐ அமைத்தால், `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry` என்று log செய்யப்படும், run தொடர்ந்து நடக்கும்.

## WebdriverIO {#webdriverio}

`otel` service option-ஐ அமைக்கவும். இது `mode: 'trace'` மற்றும் `mode: 'telemetry'` இரண்டிலும் வேலை செய்யும்.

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

| Option | Type | Default | குறிப்புகள் |
|---|---|---|---|
| `artifactBaseUrl` | `string` | - | Trace zips வழங்கப்படும் base URL. [Replay இணைப்புகள்](#replay-links) பார்க்கவும். |
| `traceZips` | `boolean` | `false` | ஒவ்வொரு சோதனையின் trace zip-ஐப் படித்து, அதன் actions-ஐ child spans ஆக அனுப்பும். ஒவ்வொரு சோதனைக்குமான zips (`traceGranularity: 'test'`) மட்டுமே படிக்கக்கூடிய actions-ஐக் கொண்டிருக்கும். |
| `pushTimeoutMs` | `number` | `30000` | Push-க்காக run எவ்வளவு நேரம் காத்திருக்கும். |

- Push, run-இன் முடிவில் `wdio` launcher-இல் இயங்குகிறது. `OTEL_*` மாறிகளை worker-இல் அல்லாமல், `wdio`-ஐ இயக்கும் process-இல் அமைக்கவும்.
- `otel`-ஐ அமைப்பது artifacts manifest-ஐக் கட்டாயமாக இயக்குகிறது. `emitArtifactsManifest: false` இருந்தால், service `emitArtifactsManifest: false is ignored because otel is set` என்று எச்சரித்து, எப்படியும் அதை எழுதும்.
- Push முடிந்ததும், run ஒரு வரியை அச்சிடும்: `[devtools] pushed N test(s) from M manifest(s) across K run(s)`.
- தோல்வியடைந்த அல்லது நேரம் கடந்த push ஒரு எச்சரிக்கையை மட்டுமே log செய்யும். Run-இன் exit code மாறாது.
- `mode: 'live'`-இல் இந்த option `otel is ignored in live mode; use trace or telemetry` என்ற எச்சரிக்கையுடன் புறக்கணிக்கப்படும்.

### Telemetry mode {#telemetry-mode}

`mode: 'telemetry'` artifacts manifest-ஐ மட்டும் எழுதும், zips எதையும் எழுதாது. ஒவ்வொரு முயற்சிக்கும் ஒரு root span கிடைக்கும், action spans மற்றும் `devtools.failed_action` இருக்காது. முடிவுகள் மட்டுமே உங்களுக்குத் தேவைப்படும்போது இதைப் பயன்படுத்தவும். அங்கு `traceZips`-க்கு எந்த விளைவும் இல்லை, மேலும் service `telemetry mode writes no zips, so otel.traceZips has no effect` என்று எச்சரிக்கும்.

## Collector-ஐ உள்ளமைத்தல் {#configure-the-collector}

Collector, `process.env`-இலிருந்து படிக்கப்படும் நிலையான OpenTelemetry மாறிகளால் அமைக்கப்படுகிறது:

| மாறி | பொருள் |
|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | Base URL. Spans அதன் கீழ் உள்ள `/v1/traces`-க்கு அனுப்பப்படும். |
| `OTEL_EXPORTER_OTLP_HEADERS` | Token போன்ற auth headers. இதை CI secrets-இல் வைக்கவும். |
| `OTEL_SERVICE_NAME` | Service பெயர். Default `devtools-tests`. |
| `OTEL_RESOURCE_ATTRIBUTES` | `deployment.environment.name=staging` போன்ற, காற்புள்ளியால் பிரிக்கப்பட்ட `key=value` ஜோடிகள். |

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
npx wdio run wdio.conf.ts
```

GitHub Actions மற்றும் GitLab CI-இல், pipeline மற்றும் branch தானாகவே resource attributes ஆகச் சேர்க்கப்படும்.

`DEVTOOLS_RUN_ID` ஒரு run-ஐக் குழுவாக்குகிறது: ஒரு run-இன் ஒவ்வொரு span-உம் அதே `devtools.run.id`-ஐக் கொண்டிருக்கும். நிலையான மதிப்புக்கு இதை உங்கள் CI run ID-ஆக அமைக்கவும். மேலே உள்ள snippet அது அமைக்கப்படாதபோது மட்டுமே அதை நிரப்பும்.

Run-ஐத் தொடங்கும் process-இல் ஒரு CI job அமைக்கக்கூடியது போல `TRACEPARENT` மாறி இருந்தால், ஒவ்வொரு முயற்சியும் CI span-இன் child ஆக அந்த trace-இல் இணையும், இதனால் முழு job-உம் ஒரே trace ஆக இருக்கும். தவறான `TRACEPARENT` log செய்யப்பட்டுப் புறக்கணிக்கப்படும்.

## Nightwatch மற்றும் Selenium {#nightwatch-and-selenium}

இரண்டிலும் `otel` option இல்லை. Run-இன் போது ஒரு manifest-ஐப் பதிவுசெய்து, பின்னர் அதை CLI மூலம் push செய்யவும்.

1. Mode-ஐ அமைக்கவும். `telemetry` manifest-ஐ மட்டும் எழுதும். `trace` zips மற்றும் manifest இரண்டையும் எழுதும்.
   - Nightwatch: `globals: nightwatchDevtools({ mode: 'telemetry' })`. Trace mode-இல், `emitArtifactsManifest: true` அமைக்கவும்; அங்கு manifest விருப்பத்தின் பேரில் மட்டுமே இயங்கும். Action spans-க்கு, Cucumber-க்கு `traceGranularity: 'test'`-உம் தேவை. `describe`/`it` மற்றும் exports-object சோதனைகளை default granularity-இல் வைக்கவும்; அப்போது அந்தச் சோதனைகளுக்கு root spans மட்டுமே கிடைக்கும். Nightwatch அவற்றின் per-test hooks-ஐ ஒரு module-க்கு ஒருமுறை இயக்குவதால், `'test'` முதல் சோதனையுடன் இணைக்கப்பட்ட ஒரே slice-ஐ எழுதும்.
   - Selenium: `@wdio/selenium-devtools`-இலிருந்து `DevTools.configure({ mode: 'telemetry' })`. Trace mode-இல், Allure runtime manifest-ஐ இயக்காவிட்டால், `traceGranularity: 'test'` மற்றும் `emitArtifactsManifest: true` அமைக்கவும்.
2. Run-க்குப் பிறகு push செய்யவும். Shell அதை விரிவாக்கும் வகையில் glob-ஐ மேற்கோள்குறிகள் இல்லாமல் விடவும்:

```sh
npx --package=@wdio/opentelemetry wdio-otel push test-results/devtools-artifacts-*.json \
  --artifact-base-url https://bucket.example/traces/run-1 \
  --run-id run-1 \
  --trace-zips
```

முந்தைய runs `test-results/`-இல் விட்டுச்சென்ற manifests-ஐயும் glob எடுத்துக்கொள்ளும், மேலும் `--run-id` அவற்றை இந்த run-ஆக மறுபெயரிடும். Run-க்கு முன் `test-results/`-ஐ அழிக்கவும்.

| Flag | பொருள் |
|---|---|
| `--artifact-base-url <url>` | Zips வழங்கப்படும் base URL. [Replay இணைப்புகள்](#replay-links) பார்க்கவும். |
| `--run-id <id>` | ஒவ்வொரு span-க்குமான run அடையாளம். Default: ஒவ்வொரு manifest-இன் `runId`, இல்லையெனில் அதன் `sessionId`, ஒரு எச்சரிக்கையுடன். |
| `--trace-zips` | ஒவ்வொரு சோதனையின் இறுதி முயற்சி zip-ஐப் படித்து, அதன் actions-ஐ child spans ஆக அனுப்பும். |
| `--console-messages` | Console எச்சரிக்கைகள் மற்றும் பிழைகளை span events ஆக அனுப்பும். `--trace-zips` தேவை. |
| `--ignore-parent-sampling` | Sample செய்யப்படாத `TRACEPARENT`-இன் கீழ் பதிவான manifests-ஐயும் எப்படியும் அனுப்பும். |
| `--dry-run` | Export செய்வதற்குப் பதிலாக spans-ஐ stdout-இல் அச்சிடும். Collector தேவையில்லை. |

படிக்க முடியாத அல்லது தவறான manifest, எதுவும் export செய்யப்படுவதற்கு முன்பே முழு push-ஐயும் நிறுத்திவிடும், மேலும் CLI non-zero உடன் வெளியேறும்.

## Replay இணைப்புகள் {#replay-links}

`test-results/`-ஐ அதன் folder அமைப்பு மாறாமல் bucket-இல் பதிவேற்றவும். ஒரு zip-இன் `devtools.artifact.url` என்பது, manifest-இன் folder-ஐப் பொறுத்த zip-இன் path சேர்க்கப்பட்ட base URL ஆகும். Container முழுவதற்குமான SAS token போன்ற base-இல் உள்ள query, ஒவ்வொரு இணைப்பிலும் இருக்கும். இறுதி முயற்சிக்கு மட்டுமே `devtools.artifact.url` கிடைக்கும்.

Push, zips-ஐ disk-இலிருந்து படிப்பதால், அது upload-க்காகக் காத்திருக்காது. Replay, zip-ஐ hosted player-இல் திறக்கும்: `https://trace.webdriver.io/?trace=<zip URL>`. Player `https:` zips-ஐ மட்டுமே திறக்கும், மேலும் bucket அநாமதேய `GET`-ஐயும் player-இன் origin-இலிருந்து CORS-ஐயும் அனுமதிக்க வேண்டும். உள்ளூர் `http` bucket-க்கு, zip-ஐப் பதிவிறக்கி [Trace Player](/docs/devtools/trace-player)-இல் இழுத்து விடவும்.

:::warning
Base URL-இன் query ஒவ்வொரு `devtools.artifact.url` attribute-இலும் export செய்யப்படும். Container அளவிலான token-ஐப் பயன்படுத்தவும், ஒருபோதும் ஒரு object-க்கான pre-signed URL-ஐப் பயன்படுத்த வேண்டாம், அது base ஆக இருக்க முடியாது. Push தானாக எந்த redaction-ஐயும் சேர்க்காது: manifest மற்றும் zips-இல் `maskInputs` மற்றும் `secrets` ஏற்கனவே உள்ளடக்கிய இடங்களில் மட்டுமே span உரை மறைக்கப்படும். இவை export செய்யப்படும்: தோல்வியடைந்த சோதனை மற்றும் தோல்வியடைந்த action செய்திகள், ஒவ்வொரு action-இன் தலைப்பு மற்றும் selector (`traceZips` / `--trace-zips` உடன்), தோல்வியடைந்த request paths, மற்றும் console உரை (`--console-messages` உடன்). Bucket-ஐ அணுகக்கூடிய எவரும் credentials இல்லாமல் அதன் zips-ஐப் பதிவிறக்கலாம். Run தட்டச்சு செய்தவற்றையும் காட்டியவற்றையும் zips கொண்டிருக்கும், மேலும் `maskInputs` மற்றும் `secrets` அவை உள்ளடக்குவதை மட்டுமே மறைக்கும் ([Secret redaction](/docs/devtools/dashboard#secret-redaction)).
:::

## உள்ளூரில் முயற்சிக்கவும் {#try-it-locally}

Devtools repo-வில் உள்ள [o11y example](https://github.com/webdriverio/devtools/tree/main/examples/o11y) முழு stack-ஐயும் இயக்குகிறது. அதன் folder-இலிருந்து:

```sh
docker compose up -d
```

`localhost` அல்ல, `127.0.0.1`-ஐப் பயன்படுத்தவும். Ports:

- Grafana: `127.0.0.1:3001`
- OTLP: `127.0.0.1:4317` (gRPC), `127.0.0.1:4318` (HTTP)
- Bucket S3 API: `127.0.0.1:9000` (`devtools` / `devtools-secret`, உள்ளூர் பயன்பாட்டிற்கு மட்டும்)

"WebdriverIO DevTools - Test Results" dashboard-ஐத் திறக்கவும். அதன் panels: Results by status, Test executions, Failures, Flaky (in-process retries மட்டும்), Executions by status, p95 test duration, Top failing actions, Failing test traces (Tempo) மற்றும் Test results. Replay column, `player_base` மாறியில் zips-ஐத் திறக்கும், இதன் default `https://trace.webdriver.io`. Flaky panel-இன் தலைப்பும் விளக்கமும் in-process மட்டும் என்று கூறினாலும், அது `specFileRetries` reruns உட்பட, retry-க்குப் பிறகு தேர்ச்சி பெற்ற ஒவ்வொரு சோதனையையும் கணக்கிடுகிறது. சோதனைகள் இயங்கிய நேரத்திற்கு dashboard நேர வரம்பை அமைக்கவும்; அதன் default கடந்த 6 மணிநேரம்.

## சிக்கல் தீர்வு {#troubleshooting}

- `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`: package-ஐ நிறுவவும். [நிறுவுதல்](#install) பார்க்கவும்.
- `OpenTelemetry push timed out after <ms> ms; it may be partial or incomplete`: `pushTimeoutMs`-ஐ அதிகரிக்கவும், அல்லது collector-ஐச் சரிபார்க்கவும். Push-ஐ மீண்டும் இயக்குவது முழுத் தொகுப்பையும் மீண்டும் அனுப்பும்.
- `[devtools] OpenTelemetry push failed: ...`: `otel` option உடனான push பிழையை எறிந்தது. காரணத்தைச் சரிசெய்து, test run-ஐ மீண்டும் இயக்கவும்.
- `wdio-otel: export failed: ...`: CLI-ஆல் spans-ஐ export செய்ய முடியவில்லை, எனவே collector ஒரு batch-ஐ ஏற்கவில்லை. Collector-ஐச் சரிசெய்து, push-ஐ மீண்டும் இயக்கவும்.
- `Could not open the trace URL: Only https URLs can be opened`: zip ஒரு `http` bucket-இல் உள்ளது. `https` bucket-ஐப் பயன்படுத்தவும், அல்லது zip-ஐ உள்ளூரில் பதிவிறக்கவும்.

## குறிப்பு {#reference}

Attribute அட்டவணை [package README](https://github.com/webdriverio/devtools/tree/main/packages/otel#stable-attributes)-இல் உள்ளது. Runs-ஐ query செய்யும்போது இந்த keys மிகவும் பயனுள்ளவை:

- `devtools.run.id`: run. ஒரு run-க்கு ஒரு மதிப்பு.
- `test.case.result.status`: `pass`, `fail`, `skipped`, அல்லது முயற்சியின் நிலை.
- `devtools.failed_action`: இறுதி முயற்சியில் முதலில் தோல்வியடைந்த action-இன் key. `--trace-zips` தேவை.
- `devtools.artifact.url`: replay zip இணைப்பு. இறுதி முயற்சிக்கு மட்டும்.

மீண்டும் முயற்சிக்கப்பட்ட சோதனைக்கு ஒவ்வொரு முயற்சிக்கும் ஒரு root span இருக்கும். அதை ஒருமுறை மட்டும் கணக்கிட `devtools.test.final_attempt=true`-இல் filter செய்யவும்.

Trace உள்ளடக்கங்களுக்கு, [Trace Mode](/docs/devtools/wdio/trace-mode) பார்க்கவும். ஒவ்வொரு option-க்கும், [Reference](/docs/devtools/reference) பார்க்கவும்.