---
id: opentelemetry
title: OpenTelemetry
description: "@wdio/opentelemetry का उपयोग करके DevTools टेस्ट परिणामों को spans के रूप में OpenTelemetry बैकएंड पर भेजें, जिसमें हर attempt के trace zip का replay लिंक शामिल हो।"
---

`@wdio/opentelemetry` टेस्ट परिणामों को OTLP के माध्यम से OpenTelemetry बैकएंड पर भेजता है, ताकि वे आपकी बाकी telemetry के साथ रहें। हर टेस्ट attempt एक span बनता है। trace zips के साथ, अंतिम attempt का हर action एक child span बनता है। zips आपके अपने bucket में रहते हैं और span पर मौजूद replay लिंक से [Trace Player](/docs/devtools/trace-player) में खुलते हैं।

यह पैकेज मानक OTLP/HTTP export करता है, इसलिए यह किसी भी OTLP बैकएंड के साथ काम करता है। उदाहरण stack, Tempo के साथ Grafana का उपयोग करता है।

## इंस्टॉल करें {#install}

```sh
npm i -D @wdio/opentelemetry
```

`@wdio/opentelemetry`, `@wdio/devtools-service` का एक वैकल्पिक peer है, जिसकी range `>=1.0.0 <2` है। `otel` विकल्प के लिए `@wdio/devtools-service` 11.5.0 या उसके बाद का संस्करण चाहिए। `@wdio/opentelemetry` के बिना, `otel` सेट करने पर `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry` लॉग होता है और run जारी रहता है।

## WebdriverIO {#webdriverio}

`otel` service विकल्प सेट करें। यह `mode: 'trace'` और `mode: 'telemetry'` में काम करता है।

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

| विकल्प | प्रकार | डिफ़ॉल्ट | टिप्पणियाँ |
|---|---|---|---|
| `artifactBaseUrl` | `string` | - | वह Base URL जहाँ से trace zips serve किए जाते हैं। [Replay लिंक](#replay-links) देखें। |
| `traceZips` | `boolean` | `false` | हर टेस्ट का trace zip पढ़ें और उसके actions को child spans के रूप में भेजें। केवल per-test zips (`traceGranularity: 'test'`) में पढ़ने योग्य actions होते हैं। |
| `pushTimeoutMs` | `number` | `30000` | run, push के लिए कितनी देर प्रतीक्षा करता है। |

- push, run के अंत में `wdio` launcher में चलता है। `OTEL_*` variables उस process पर सेट करें जो `wdio` चलाता है, किसी worker में नहीं।
- `otel` सेट करने से artifacts manifest अनिवार्य रूप से चालू हो जाता है। `emitArtifactsManifest: false` होने पर, service चेतावनी `emitArtifactsManifest: false is ignored because otel is set` देती है और फिर भी इसे लिखती है।
- push पूरा होने पर, run एक पंक्ति प्रिंट करता है: `[devtools] pushed N test(s) from M manifest(s) across K run(s)`।
- विफल या timed-out push केवल एक चेतावनी लॉग करता है। run का exit code नहीं बदलता।
- `mode: 'live'` में यह विकल्प `otel is ignored in live mode; use trace or telemetry` चेतावनी के साथ अनदेखा कर दिया जाता है।

### Telemetry मोड {#telemetry-mode}

`mode: 'telemetry'` artifacts manifest लिखता है और कोई zips नहीं। आपको हर attempt के लिए एक root span मिलता है, बिना action spans और बिना `devtools.failed_action` के। इसका उपयोग तब करें जब आपको केवल परिणाम चाहिए। वहाँ `traceZips` का कोई प्रभाव नहीं होता, और service चेतावनी `telemetry mode writes no zips, so otel.traceZips has no effect` देती है।

## Collector कॉन्फ़िगर करें {#configure-the-collector}

Collector मानक OpenTelemetry variables से सेट होता है, जो `process.env` से पढ़े जाते हैं:

| Variable | अर्थ |
|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | Base URL। Spans इसके अंतर्गत `/v1/traces` पर भेजे जाते हैं। |
| `OTEL_EXPORTER_OTLP_HEADERS` | Auth headers, जैसे कोई token। इसे CI secrets में रखें। |
| `OTEL_SERVICE_NAME` | Service का नाम। डिफ़ॉल्ट `devtools-tests`। |
| `OTEL_RESOURCE_ATTRIBUTES` | Comma से अलग किए गए `key=value` जोड़े, जैसे `deployment.environment.name=staging`। |

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
npx wdio run wdio.conf.ts
```

GitHub Actions और GitLab CI में, pipeline और branch स्वचालित रूप से resource attributes के रूप में जोड़ दिए जाते हैं।

`DEVTOOLS_RUN_ID` एक run को समूहित करता है: किसी run के हर span में एक ही `devtools.run.id` होता है। स्थिर मान के लिए इसे अपने CI run ID पर सेट करें। ऊपर दिया गया snippet इसे केवल तभी भरता है जब यह सेट न हो।

यदि run शुरू करने वाले process में `TRACEPARENT` variable है, जैसा कि कोई CI job सेट कर सकता है, तो हर attempt उस trace में CI span के child के रूप में जुड़ जाता है, जिससे पूरा job एक ही trace बन जाता है। अमान्य `TRACEPARENT` लॉग किया जाता है और अनदेखा कर दिया जाता है।

## Nightwatch और Selenium {#nightwatch-and-selenium}

इनमें से किसी में भी `otel` विकल्प नहीं है। run के दौरान एक manifest रिकॉर्ड करें, फिर CLI से उसे push करें।

1. मोड सेट करें। `telemetry` केवल manifest लिखता है। `trace` zips और manifest दोनों लिखता है।
   - Nightwatch: `globals: nightwatchDevtools({ mode: 'telemetry' })`। trace मोड में, `emitArtifactsManifest: true` सेट करें; वहाँ manifest opt-in है। action spans के लिए, Cucumber को `traceGranularity: 'test'` भी चाहिए। `describe`/`it` और exports-object टेस्ट को डिफ़ॉल्ट granularity पर रखें; उन टेस्ट को तब केवल root spans मिलते हैं। Nightwatch उनके per-test hooks को प्रति module एक बार चलाता है, इसलिए `'test'` पहले टेस्ट से जुड़ा एक ही slice लिखता है।
   - Selenium: `@wdio/selenium-devtools` से `DevTools.configure({ mode: 'telemetry' })`। trace मोड में, `traceGranularity: 'test'` और `emitArtifactsManifest: true` सेट करें, जब तक कि कोई Allure runtime manifest को सक्षम न करे।
2. run के बाद push करें। glob को बिना quotes के छोड़ें, ताकि shell उसे expand करे:

```sh
npx --package=@wdio/opentelemetry wdio-otel push test-results/devtools-artifacts-*.json \
  --artifact-base-url https://bucket.example/traces/run-1 \
  --run-id run-1 \
  --trace-zips
```

glob उन manifests को भी उठा लेता है जो पिछले runs ने `test-results/` में छोड़े थे, और `--run-id` उन्हें इस run के रूप में relabel कर देता है। run से पहले `test-results/` को साफ़ करें।

| Flag | अर्थ |
|---|---|
| `--artifact-base-url <url>` | वह Base URL जहाँ से zips serve किए जाते हैं। [Replay लिंक](#replay-links) देखें। |
| `--run-id <id>` | हर span के लिए run की पहचान। डिफ़ॉल्ट: हर manifest का `runId`, अन्यथा उसका `sessionId`, एक चेतावनी के साथ। |
| `--trace-zips` | हर टेस्ट का अंतिम-attempt zip पढ़ें और उसके actions को child spans के रूप में भेजें। |
| `--console-messages` | console warnings और errors को span events के रूप में भेजें। `--trace-zips` आवश्यक है। |
| `--ignore-parent-sampling` | unsampled `TRACEPARENT` के अंतर्गत रिकॉर्ड किए गए manifests को भी push करें। |
| `--dry-run` | export करने के बजाय spans को stdout पर प्रिंट करें। किसी collector की आवश्यकता नहीं। |

एक अपठनीय या अमान्य manifest कुछ भी export होने से पहले पूरे push को रोक देता है, और CLI non-zero के साथ exit होता है।

## Replay लिंक {#replay-links}

`test-results/` को उसकी folder संरचना बरकरार रखते हुए bucket पर upload करें। किसी zip का `devtools.artifact.url`, base URL के साथ manifest के folder के सापेक्ष zip का path जोड़कर बनता है। base पर मौजूद query, जैसे container-wide SAS token, हर लिंक पर बनी रहती है। केवल अंतिम attempt को `devtools.artifact.url` मिलता है।

push, zips को disk से पढ़ता है, इसलिए यह upload की प्रतीक्षा नहीं करता। replay, zip को hosted player में खोलता है: `https://trace.webdriver.io/?trace=<zip URL>`। player केवल `https:` zips खोलता है, और bucket को anonymous `GET` और player के origin से CORS की अनुमति देनी चाहिए। local `http` bucket के लिए, zip डाउनलोड करें और उसे [Trace Player](/docs/devtools/trace-player) पर drop करें।

:::warning
base URL की query हर `devtools.artifact.url` attribute में export होती है। container-scoped token का उपयोग करें, कभी भी per-object pre-signed URL का नहीं, जो base नहीं हो सकता। push अपनी ओर से कोई redaction नहीं जोड़ता: span text केवल वहीं redact होता है जहाँ `maskInputs` और `secrets` ने उसे पहले से manifest और zips में कवर किया हो। ये export होते हैं: failed-test और failed-action संदेश, हर action का title और selector (`traceZips` / `--trace-zips` के साथ), failed request paths, और console text (`--console-messages` के साथ)। जो कोई भी bucket तक पहुँच सकता है, वह बिना credentials के उसके zips डाउनलोड कर सकता है। Zips में वह सब होता है जो run ने टाइप और प्रदर्शित किया, और `maskInputs` और `secrets` केवल वही redact करते हैं जो वे कवर करते हैं ([Secret redaction](/docs/devtools/dashboard#secret-redaction))।
:::

## इसे लोकल रूप से आज़माएँ {#try-it-locally}

devtools repo में [o11y example](https://github.com/webdriverio/devtools/tree/main/examples/o11y) पूरा stack चलाता है। उसके folder से:

```sh
docker compose up -d
```

`localhost` नहीं, बल्कि `127.0.0.1` का उपयोग करें। Ports ये हैं:

- Grafana: `127.0.0.1:3001`
- OTLP: `127.0.0.1:4317` (gRPC), `127.0.0.1:4318` (HTTP)
- Bucket S3 API: `127.0.0.1:9000` (`devtools` / `devtools-secret`, केवल लोकल उपयोग के लिए)

"WebdriverIO DevTools - Test Results" dashboard खोलें। इसके panels हैं: Results by status, Test executions, Failures, Flaky (केवल in-process retries), Executions by status, p95 test duration, Top failing actions, Failing test traces (Tempo) और Test results। Replay column zips को `player_base` variable पर खोलता है, जिसका डिफ़ॉल्ट `https://trace.webdriver.io` है। Flaky panel हर उस टेस्ट की गिनती करता है जो retry के बाद pass हुआ, जिसमें `specFileRetries` reruns भी शामिल हैं, भले ही इसका title और description केवल in-process कहते हों। dashboard की time range को उस समय पर सेट करें जब टेस्ट चले थे; इसका डिफ़ॉल्ट पिछले 6 घंटे है।

## समस्या निवारण {#troubleshooting}

- `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`: पैकेज इंस्टॉल करें। [इंस्टॉल करें](#install) देखें।
- `OpenTelemetry push timed out after <ms> ms; it may be partial or incomplete`: `pushTimeoutMs` बढ़ाएँ, या collector जाँचें। push दोबारा चलाने पर पूरा set फिर से भेजा जाता है।
- `[devtools] OpenTelemetry push failed: ...`: `otel` विकल्प वाले push ने error throw किया। कारण ठीक करें और test run फिर से चलाएँ।
- `wdio-otel: export failed: ...`: CLI spans export नहीं कर सका, इसलिए collector ने एक batch स्वीकार नहीं किया। collector ठीक करें और push फिर से चलाएँ।
- `Could not open the trace URL: Only https URLs can be opened`: zip एक `http` bucket पर है। `https` bucket का उपयोग करें, या zip को लोकल रूप से डाउनलोड करें।

## संदर्भ {#reference}

Attribute तालिका [package README](https://github.com/webdriverio/devtools/tree/main/packages/otel#stable-attributes) में है। runs को query करते समय ये keys सबसे उपयोगी हैं:

- `devtools.run.id`: run। प्रति run एक मान।
- `test.case.result.status`: `pass`, `fail`, `skipped`, या attempt की स्थिति।
- `devtools.failed_action`: अंतिम attempt में पहले विफल action की key। `--trace-zips` आवश्यक है।
- `devtools.artifact.url`: replay zip लिंक। केवल अंतिम attempt।

retry किए गए टेस्ट में प्रति attempt एक root span होता है। उसे एक बार गिनने के लिए `devtools.test.final_attempt=true` पर filter करें।

trace की सामग्री के लिए, [Trace Mode](/docs/devtools/wdio/trace-mode) देखें। हर विकल्प के लिए, [Reference](/docs/devtools/reference) देखें।