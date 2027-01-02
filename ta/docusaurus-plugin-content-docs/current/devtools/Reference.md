---
id: reference
title: கட்டமைப்பு குறிப்பு
description: "WebdriverIO, Selenium மற்றும் Nightwatch அடாப்டர்களில் live mode மற்றும் trace mode-க்கான ஒவ்வொரு DevTools விருப்பத்தையும், அவற்றின் இயல்புநிலை மதிப்புகளுடன் பாருங்கள்."
---

மூன்று அடாப்டர்களிலும் உள்ள அனைத்து DevTools விருப்பங்களும் ஒரே பார்வையில். பகிரப்பட்ட விருப்பங்கள் ஒவ்வொரு அடாப்டரிலும் ஒரே **பெயர்கள், வகைகள் மற்றும் இயல்புநிலைகளை** கொண்டுள்ளன; நடத்தை அல்லது கிடைக்கும் தன்மை வேறுபடும் இடங்களில் அது குறிப்பிடப்பட்டுள்ளது, மேலும் குறிப்பிட்ட அடாப்டருக்கு மட்டுமான விருப்பங்கள் தனியாக பட்டியலிடப்பட்டுள்ளன. Python அடாப்டர் எந்த options object-ஐயும் ஏற்காது; [Selenium](/docs/devtools/selenium#configuration-options) பக்கத்தில் உள்ள Python தாவல்களைப் பாருங்கள். ஒவ்வொரு trace விருப்பத்தின் முழு விளக்கத்திற்கு [Trace Mode](/docs/devtools/wdio/trace-mode) பக்கத்தில் இணைக்கப்பட்ட பகுதியைப் பாருங்கள்.

ஒவ்வொரு அடாப்டரும் ஏற்கும் முறையில் விருப்பங்களை அனுப்புங்கள்:

- **WebdriverIO** — `services: [['devtools', { … }]]`
- **Selenium** — `DevTools.configure({ … })`
- **Nightwatch** — `globals: nightwatchDevtools({ … })`

## Mode & live-mode விருப்பங்கள் {#mode--live-mode-options}

| விருப்பம் | வகை / மதிப்புகள் | இயல்புநிலை | குறிப்புகள் |
|---|---|---|---|
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `'live'` DevTools UI dashboard-ஐத் திறக்கிறது; `'trace'` அதைத் தவிர்த்து ஒரு எடுத்துச் செல்லக்கூடிய artifact-ஐ எழுதுகிறது; `'telemetry'` OpenTelemetry push-க்காக artifacts manifest-ஐ மட்டும் எழுதுகிறது. இந்த modes ஒன்றையொன்று விலக்குபவை. |
| `port` | `number` | `3000` (அது பயன்பாட்டில் இருந்தால் காலியான port பயன்படுத்தப்படும்) | DevTools UI / backend இணையும் port. Live mode-இல் மட்டும். |
| `hostname` | `string` | `'localhost'` | Server இணையும் hostname. Live mode-இல் மட்டும். |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | தொடர்ச்சியான session வீடியோ (`.webm`). Live mode-இல் மட்டும் — trace mode-க்கு `video`-ஐப் பயன்படுத்துங்கள். நினைவகத்தில் வைக்கப்படும் frames-இன் உச்சவரம்பான `maxBufferFrames` (இயல்புநிலை `2000`) இதில் அடங்கும். [Screencast](/docs/devtools/wdio/screencast) பார்க்கவும். |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600×1200 | DevTools UI சாளரத்தைத் திறக்கப் பயன்படுத்தப்படும் capabilities. WebdriverIO, live mode-இல் மட்டும். |
| `warmReruns` | `boolean` | `true` | ஒவ்வொரு spec கோப்புக்கும் திறந்தே வைக்கப்படும் browser session-இல் dashboard-இன் reruns-ஐ இயக்குகிறது. WebdriverIO, live mode-இல் மட்டும்: local runner-இல் ஒரு capability உடன் Mocha மற்றும் Jasmine. [Interactive Test Rerunning](/docs/devtools/wdio/interactive-test-rerunning) பார்க்கவும். |
| `recordOrder` | `boolean` | `false` | ஒவ்வொரு பக்கமும் தனது `fetch`/XHR பதில்கள், timers, animation frames மற்றும் input events-ஐப் பெற்ற வரிசையையும், ஒவ்வொரு test command அதில் எங்கு இடம்பெற்றது என்பதையும் பதிவு செய்கிறது (ஒவ்வொரு command-க்கும் ஒரு கூடுதல் page call), இது பாதுகாக்கப்பட்ட test உடனும் trace கோப்புகளிலும் வைக்கப்படுகிறது. பின்னர் Replay network அந்த வரிசையில் மீண்டும் இயக்குகிறது. Python அடாப்டர் இதை `record_order` ஆக ஏற்கிறது. [Recording the order of page events](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) |

## Masking விருப்பங்கள் {#masking-options}

Live மற்றும் trace mode இரண்டிலும் ஒரே மாதிரி பொருந்தும். எவை உள்ளடக்கப்படுகின்றன, எவை இல்லை என்பதற்கு [Password masking](/docs/devtools/dashboard#password-masking) பார்க்கவும்.

| விருப்பம் | வகை / மதிப்புகள் | இயல்புநிலை | குறிப்புகள் |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | Replay செய்யப்பட்ட பக்கத்தில் password புலங்களின் மதிப்பை `••••` கொண்டு மாற்றுகிறது, மேலும் அவற்றில் தட்டச்சு செய்யப்பட்டவற்றையும் `Authorization`, `Proxy-Authorization`, `Cookie` மற்றும் `Set-Cookie` headers-இன் மதிப்புகளையும் command rows, network, console மற்றும் trace ஆகியவற்றிலிருந்து live மற்றும் trace mode இரண்டிலும் மறைக்கிறது. `false` இரண்டையும் அணைக்கிறது ([Password masking](/docs/devtools/dashboard#password-masking) மற்றும் [Secret redaction](/docs/devtools/dashboard#secret-redaction) பார்க்கவும்) |
| `maskSelectors` | `string[]` | `[]` | Replay செய்யப்பட்ட பக்கத்தில், இந்த CSS selectors பொருந்தும் ஒவ்வொரு element-இன் text, value மற்றும் text கொண்ட attributes-ஐயும், அதனுள் உள்ள அனைத்தையும் மறைக்கிறது. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | `maskInputs` மறைக்கும் தட்டச்சு செய்யப்பட்ட passwords-க்கு கூடுதலாக, dashboard மற்றும் trace பெறும் அனைத்திலும் `••••` கொண்டு மாற்றப்படும் மதிப்புகள்: command rows, console, network, DOM, sources. `{ env: 'NAME' }` தொடக்கத்தில் அந்த variable-இலிருந்து மதிப்பைப் படிக்கிறது; 4 எழுத்துகளுக்குக் குறைவான மதிப்பு ஒரு எச்சரிக்கையுடன் புறக்கணிக்கப்படும் ([Secret redaction](/docs/devtools/dashboard#secret-redaction) பார்க்கவும்) |

## Trace-mode விருப்பங்கள் {#trace-mode-options}

`mode: 'trace'` ஆக இருக்கும்போது மட்டுமே பொருந்தும்.

| விருப்பம் | வகை / மதிப்புகள் | இயல்புநிலை | விவரங்கள் |
|---|---|---|---|
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | ஒற்றை archive அல்லது பிரிக்கப்பட்ட directory. [Output format](/docs/devtools/wdio/trace-mode#output-format--traceformat) |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | ஒவ்வொரு session / spec கோப்பு / test-க்கும் ஒரு trace. Per-test screenshot/video மற்றும் inline Allure attach-க்கு `'test'` தேவை. [Trace granularity](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | எந்த traces-ஐ வைத்திருக்க வேண்டும். `traceGranularity: 'test'` உடன் இணைகிறது. [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy) |
| `filmstrip` | `boolean` | `true` | சீரான scrubbing-க்காக trace-இல் அடர்த்தியான, தொடர்ச்சியான screencast; `false` ஒவ்வொரு action-க்கும் ஒரு frame-ஐப் பதிவு செய்கிறது. Export-இன்போது குறைந்தது 100 ms இடைவெளியுள்ள frames-ஆக, அதிகபட்சம் சுமார் 600 ஆகக் குறைக்கப்படுகிறது. CDP இல்லாமல் recorder ஒரு screenshot-ஐ poll செய்கிறது, driver பிஸியாக இருக்கும்போது ஒரு tick-ஐத் தவிர்க்கிறது. [Dense filmstrip](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | பக்கங்கள் பயன்படுத்திய stylesheets மற்றும் fonts-ஐச் சேமிக்கிறது, இதனால் replay அவற்றை தளத்திலிருந்து ஏற்றுவதில்லை; images எப்போதும் தளத்திலிருந்தே ஏற்றப்படும். ஒவ்வொரு resource-க்கும் 1 MiB மற்றும் ஒவ்வொரு archive-க்கும் 8 MiB வரம்பு. [Stylesheets and fonts](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Per-test screenshot (`traceGranularity: 'test'` தேவை). WebdriverIO மற்றும் Selenium-இல் Allure-உடன் inline ஆக இணைக்கப்படுகிறது; Nightwatch-இல் உருவாக்கம் மட்டும். [Per-test screenshot & video](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `video` | `'off' \| <tracePolicy value>` | `'off'` | Per-test video பகுதி (`traceGranularity: 'test'` தேவை; encoding-க்கு `PATH`-இல் `ffmpeg` தேவை). WebdriverIO மற்றும் Selenium-இல் Allure-உடன் inline ஆக இணைக்கப்படுகிறது; Nightwatch-இல் உருவாக்கம் மட்டும். [Per-test screenshot & video](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `emitArtifactsManifest` | `boolean` | `false` | `devtools-artifacts-<sessionId>.json`-ஐ எழுதுகிறது. Allure reporter கண்டறியப்படும்போது தானாக இயக்கப்படும் (Nightwatch-இல் விருப்பத்தின் பேரில்). Telemetry mode எப்போதும் இதை எழுதுகிறது; WebdriverIO-இல், `otel` இதை கட்டாயமாக இயக்குகிறது. [Artifacts manifest](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest) |
| `captureAssertions` | `boolean` | `true` | `node:assert`-ஐ (ஆதரிக்கப்படும் இடங்களில் framework `expect` matchers-ஐயும்) trace actions ஆகப் பிடிக்கிறது. [Assertions](/docs/devtools/wdio/trace-mode#assertions--captureassertions) |

## WebdriverIO-க்கு மட்டும் {#webdriverio-only}

| விருப்பம் | வகை / மதிப்புகள் | இயல்புநிலை | குறிப்புகள் |
|---|---|---|---|
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Trace மற்றும் telemetry modes; live mode-இல் ஒரு எச்சரிக்கையுடன் புறக்கணிக்கப்படுகிறது. Artifacts manifest-ஐ கட்டாயமாக இயக்குகிறது. ஓட்டத்தின் முடிவில், விருப்பத்தேர்வான peer `@wdio/opentelemetry` வழியாக ஓட்டத்தின் manifests-ஐ OpenTelemetry-க்கு push செய்கிறது. `pushTimeoutMs` (இயல்புநிலை `30000`) காத்திருப்பை வரம்பிடுகிறது. [OpenTelemetry](/docs/devtools/opentelemetry) |

## Selenium-க்கு மட்டும் (JavaScript) {#selenium-only-javascript}

| விருப்பம் | வகை / மதிப்புகள் | இயல்புநிலை | குறிப்புகள் |
|---|---|---|---|
| `openUi` | `boolean` | `true` | Dashboard சாளரத்தை தானாகத் திறக்கிறது. CI-க்கு `false` என அமைக்கவும். |
| `headless` | `boolean` | `false` | Test browser-ஐ headless ஆக இயக்குகிறது (`--headless=old`). Dashboard சாளரம் பாதிக்கப்படாது. |
| `rerunCommand` | `string` | auto | Per-test rerun-க்கான command template; `{{testName}}` மாற்றீடு செய்யப்படுகிறது. குறிப்பிடப்படாதபோது runner-இன் argv-இலிருந்து பெறப்படுகிறது. |

## Nightwatch-க்கு மட்டும் {#nightwatch-only}

| விருப்பம் | வகை / மதிப்புகள் | இயல்புநிலை | குறிப்புகள் |
|---|---|---|---|
| `bidi` | `boolean` | `false` | WebDriver BiDi capture-ஐ (console + JS exceptions + network) தேர்ந்தெடுக்கிறது. Capabilities-இல் `webSocketUrl: true` தேவை. WebdriverIO மற்றும் Selenium-இல், BiDi தானாக இணைக்கப்படுகிறது. [Nightwatch → BiDi capture](/docs/devtools/nightwatch#bidi-capture-opt-in) பார்க்கவும். |

## அடாப்டர் வாரியான வேறுபாடுகள் {#per-adapter-differences}

சில trace திறன்கள் குறிப்பிட்ட அடாப்டர்களில் குறைவாகச் செயல்படுகின்றன — முழு விவரத்திற்கு [cross-framework support matrix](/docs/devtools/cross-framework) பார்க்கவும். குறிப்பிடத்தக்கவை:

- **Nightwatch retry-aware retention** — `retain-on-failure` மட்டுமே நம்பகமானது; மற்ற `tracePolicy` மதிப்புகள் அதற்கே குறைகின்றன.
- **Nightwatch BDD `describe/it`** — `traceGranularity: 'test'` ஒரே session-அளவிலான பகுதியாகச் சுருங்குகிறது.
- **Nightwatch Allure attach** — per-test `screenshot`/`video` உருவாக்கம் மட்டுமே (கோப்புகள் + manifest), inline ஆக இணைக்கப்படுவதில்லை.