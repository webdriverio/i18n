---
id: reference
title: कॉन्फ़िगरेशन संदर्भ
description: "WebdriverIO, Selenium और Nightwatch एडेप्टर में live mode और trace mode के लिए हर DevTools विकल्प को उसके डिफ़ॉल्ट मानों के साथ देखें।"
---

तीनों एडेप्टर के सभी DevTools विकल्प एक नज़र में। साझा विकल्पों के **नाम, प्रकार और डिफ़ॉल्ट मान** हर एडेप्टर पर समान होते हैं; जहाँ व्यवहार या उपलब्धता अलग है, वहाँ इसका उल्लेख किया गया है, और केवल किसी एक एडेप्टर के विकल्प अलग से सूचीबद्ध हैं। Python एडेप्टर कोई options object नहीं लेता; [Selenium](/docs/devtools/selenium#configuration-options) पेज पर Python टैब देखें। प्रत्येक trace विकल्प की पूरी व्याख्या के लिए [Trace Mode](/docs/devtools/wdio/trace-mode) पेज पर लिंक किया गया सेक्शन देखें।

विकल्पों को उसी तरह पास करें जैसे प्रत्येक एडेप्टर उन्हें लेता है:

- **WebdriverIO** — `services: [['devtools', { … }]]`
- **Selenium** — `DevTools.configure({ … })`
- **Nightwatch** — `globals: nightwatchDevtools({ … })`

## Mode और live-mode विकल्प {#mode--live-mode-options}

| विकल्प | प्रकार / मान | डिफ़ॉल्ट | टिप्पणियाँ |
|---|---|---|---|
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `'live'` DevTools UI डैशबोर्ड खोलता है; `'trace'` इसे छोड़ देता है और एक portable artifact लिखता है; `'telemetry'` OpenTelemetry push के लिए केवल artifacts manifest लिखता है। ये modes परस्पर अनन्य हैं। |
| `port` | `number` | `3000` (यदि यह व्यस्त है तो एक खाली port उपयोग किया जाता है) | वह port जिस पर DevTools UI / backend bind होता है। केवल live mode। |
| `hostname` | `string` | `'localhost'` | वह hostname जिस पर server bind होता है। केवल live mode। |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | निरंतर session वीडियो (`.webm`)। केवल live mode — trace mode के लिए `video` का उपयोग करें। इसमें `maxBufferFrames` (डिफ़ॉल्ट `2000`) शामिल है, जो memory में रखे गए frames की अधिकतम सीमा है। [Screencast](/docs/devtools/wdio/screencast) देखें। |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600×1200 | DevTools UI विंडो खोलने के लिए उपयोग की जाने वाली capabilities। WebdriverIO, केवल live mode। |
| `warmReruns` | `boolean` | `true` | डैशबोर्ड के reruns को प्रत्येक spec फ़ाइल के लिए खुले रखे गए browser session में चलाएँ। WebdriverIO, केवल live mode: local runner पर एक capability के साथ Mocha और Jasmine। [Interactive Test Rerunning](/docs/devtools/wdio/interactive-test-rerunning) देखें। |
| `recordOrder` | `boolean` | `false` | रिकॉर्ड करें कि प्रत्येक पेज ने अपने `fetch`/XHR उत्तरों, timers, animation frames और input events को किस क्रम में देखा, और प्रत्येक test command उस क्रम में कहाँ आया (प्रति command एक अतिरिक्त page call), जिसे preserved test के साथ और trace फ़ाइलों में रखा जाता है। इसके बाद Replay network उसी क्रम में replay करता है। Python एडेप्टर इसे `record_order` के रूप में लेता है। [पेज events का क्रम रिकॉर्ड करना](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) |

## Masking विकल्प {#masking-options}

live और trace mode दोनों में समान रूप से लागू होते हैं। क्या कवर होता है और क्या नहीं, इसके लिए [Password masking](/docs/devtools/dashboard#password-masking) देखें।

| विकल्प | प्रकार / मान | डिफ़ॉल्ट | टिप्पणियाँ |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | replay किए गए पेज में password fields के मान को `••••` से बदलें, और उनमें टाइप की गई सामग्री तथा `Authorization`, `Proxy-Authorization`, `Cookie` और `Set-Cookie` headers के मानों को command rows, network, console और trace से redact करें, live और trace mode दोनों में समान रूप से। `false` दोनों को बंद कर देता है ([Password masking](/docs/devtools/dashboard#password-masking) और [Secret redaction](/docs/devtools/dashboard#secret-redaction) देखें) |
| `maskSelectors` | `string[]` | `[]` | replay किए गए पेज में उन सभी elements के text, value और text वाले attributes को, और उनके अंदर की हर चीज़ को भी mask करें, जो इन CSS selectors से मेल खाते हैं। |
| `secrets` | `Array<string \| { env: string }>` | `[]` | वे मान जिन्हें डैशबोर्ड और trace को मिलने वाली हर चीज़ में `••••` से बदल दिया जाता है, `maskInputs` द्वारा redact किए गए टाइप किए गए passwords के अतिरिक्त: command rows, console, network, DOM, sources। `{ env: 'NAME' }` शुरुआत में उस variable से मान पढ़ता है; 4 अक्षरों से कम का मान एक चेतावनी के साथ अनदेखा कर दिया जाता है ([Secret redaction](/docs/devtools/dashboard#secret-redaction) देखें) |

## Trace-mode विकल्प {#trace-mode-options}

केवल तब लागू होते हैं जब `mode: 'trace'` हो।

| विकल्प | प्रकार / मान | डिफ़ॉल्ट | विवरण |
|---|---|---|---|
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | एकल archive बनाम unpacked directory। [Output format](/docs/devtools/wdio/trace-mode#output-format--traceformat) |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | प्रति session / spec फ़ाइल / test एक trace। प्रति-test screenshot/video और inline Allure attach के लिए `'test'` आवश्यक है। [Trace granularity](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | कौन से traces रखने हैं। `traceGranularity: 'test'` के साथ जोड़ा जाता है। [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy) |
| `filmstrip` | `boolean` | `true` | सहज scrubbing के लिए trace में सघन, निरंतर screencast; `false` प्रति action एक frame रिकॉर्ड करता है। export के समय इसे कम से कम 100 ms के अंतराल वाले frames तक घटाया जाता है, अधिकतम लगभग 600। CDP के बिना recorder screenshot के लिए poll करता है, और driver व्यस्त होने पर एक tick छोड़ देता है। [Dense filmstrip](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | पेजों द्वारा उपयोग की गई stylesheets और fonts को संग्रहीत करें, ताकि replay उन्हें साइट से लोड न करे; images हमेशा साइट से लोड होती हैं। प्रति resource 1 MiB और प्रति archive 8 MiB की सीमा। [Stylesheets और fonts](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | प्रति-test screenshot (`traceGranularity: 'test'` आवश्यक)। WebdriverIO और Selenium पर Allure में inline attach होता है; Nightwatch पर केवल produce होता है। [Per-test screenshot & video](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `video` | `'off' \| <tracePolicy value>` | `'off'` | प्रति-test video slice (`traceGranularity: 'test'` आवश्यक; encoding के लिए `PATH` पर `ffmpeg` आवश्यक)। WebdriverIO और Selenium पर Allure में inline attach होता है; Nightwatch पर केवल produce होता है। [Per-test screenshot & video](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `emitArtifactsManifest` | `boolean` | `false` | `devtools-artifacts-<sessionId>.json` लिखें। Allure reporter का पता चलने पर स्वतः सक्षम (Nightwatch पर opt-in)। Telemetry mode इसे हमेशा लिखता है; WebdriverIO पर, `otel` इसे ज़बरदस्ती चालू कर देता है। [Artifacts manifest](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest) |
| `captureAssertions` | `boolean` | `true` | `node:assert` (और जहाँ समर्थित हो, framework के `expect` matchers) को trace actions के रूप में capture करें। [Assertions](/docs/devtools/wdio/trace-mode#assertions--captureassertions) |

## केवल WebdriverIO {#webdriverio-only}

| विकल्प | प्रकार / मान | डिफ़ॉल्ट | टिप्पणियाँ |
|---|---|---|---|
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Trace और telemetry modes; live mode में एक चेतावनी के साथ अनदेखा किया जाता है। artifacts manifest को ज़बरदस्ती चालू करता है। run के अंत में, वैकल्पिक peer `@wdio/opentelemetry` के माध्यम से, run के manifests को OpenTelemetry पर push करता है। `pushTimeoutMs` (डिफ़ॉल्ट `30000`) प्रतीक्षा समय को सीमित करता है। [OpenTelemetry](/docs/devtools/opentelemetry) |

## केवल Selenium (JavaScript) {#selenium-only-javascript}

| विकल्प | प्रकार / मान | डिफ़ॉल्ट | टिप्पणियाँ |
|---|---|---|---|
| `openUi` | `boolean` | `true` | डैशबोर्ड विंडो स्वचालित रूप से खोलें। CI के लिए `false` सेट करें। |
| `headless` | `boolean` | `false` | test browser को headless (`--headless=old`) चलाएँ। डैशबोर्ड विंडो पर कोई प्रभाव नहीं पड़ता। |
| `rerunCommand` | `string` | auto | प्रति-test rerun के लिए command template; `{{testName}}` प्रतिस्थापित किया जाता है। छोड़ दिए जाने पर runner के argv से प्राप्त किया जाता है। |

## केवल Nightwatch {#nightwatch-only}

| विकल्प | प्रकार / मान | डिफ़ॉल्ट | टिप्पणियाँ |
|---|---|---|---|
| `bidi` | `boolean` | `false` | WebDriver BiDi capture (console + JS exceptions + network) के लिए opt in करें। capabilities में `webSocketUrl: true` आवश्यक है। WebdriverIO और Selenium पर, BiDi स्वतः attach होता है। [Nightwatch → BiDi capture](/docs/devtools/nightwatch#bidi-capture-opt-in) देखें। |

## प्रति-एडेप्टर अंतर {#per-adapter-differences}

कुछ trace क्षमताएँ कुछ एडेप्टर पर सीमित हो जाती हैं — पूरी जानकारी के लिए [cross-framework support matrix](/docs/devtools/cross-framework) देखें। उल्लेखनीय अंतर:

- **Nightwatch retry-aware retention** — केवल `retain-on-failure` विश्वसनीय है; अन्य `tracePolicy` मान इसी पर आ जाते हैं।
- **Nightwatch BDD `describe/it`** — `traceGranularity: 'test'` एक session-scoped slice में सिमट जाता है।
- **Nightwatch Allure attach** — प्रति-test `screenshot`/`video` केवल produce होते हैं (फ़ाइलें + manifest), inline attach नहीं होते।