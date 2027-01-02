---
id: nightwatch
title: Nightwatch DevTools
description: "टेस्ट बदले बिना किसी Nightwatch टेस्ट सूट में DevTools डिबगिंग UI जोड़ें, और screencasts, BiDi capture तथा trace mode कॉन्फ़िगर करें।"
---

[WebdriverIO DevTools](https://github.com/webdriverio/devtools) के लिए Nightwatch एडैप्टर, जिससे आप Nightwatch.js टेस्ट को बदले बिना डिबग कर सकते हैं। इसमें एक लाइव डैशबोर्ड और दोबारा चलाई जा सकने वाली trace फ़ाइलें मिलती हैं। इनमें हर स्टेप का स्क्रीनशॉट होता है। ब्राउज़र में इनके साथ DOM, नेटवर्क अनुरोध और कंसोल भी होते हैं, और नेटिव Appium ऐप्स में element tree होता है।

यह पता लगाने के लिए कि कोई टेस्ट क्यों विफल होता है, चाहे आपकी मशीन पर या केवल CI में, [Debug Nightwatch Tests](/docs/devtools/debug-nightwatch-tests) देखें। यह पेज हर सेटअप और विकल्प का संदर्भ है।

## इंस्टॉलेशन {#installation}

```bash
npm install @wdio/nightwatch-devtools
```

इसके लिए Node.js 22.23.4+, 24.22.1+ या 26.15.1+ और Nightwatch 3 या उसके बाद का संस्करण आवश्यक है। Cucumber के लिए, आपके प्रोजेक्ट में `@cucumber/cucumber` इंस्टॉल होना चाहिए। एडैप्टर अपनी कॉपी बंडल करने के बजाय आपकी कॉपी का उपयोग करता है।

## सेटअप {#setup}

### स्टैंडर्ड Nightwatch (mocha-style) {#standard-nightwatch-mocha-style}

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // नेटवर्क अनुरोध कैप्चर के लिए आवश्यक
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

अपने टेस्ट सामान्य रूप से चलाएँ। DevTools UI अपने आप एक नई ब्राउज़र विंडो में खुल जाता है:

```bash
nightwatch
```

> आपकी टेस्ट फ़ाइलों में किसी बदलाव की आवश्यकता नहीं है।

लाइव मोड में आपके टेस्ट समाप्त होने के बाद भी रन खुला रहता है, ताकि आप परिणामों की समीक्षा कर सकें। इसे समाप्त करने के लिए DevTools विंडो बंद करें। विंडो को खुला छोड़कर बाहर निकलने के लिए Ctrl+C दबाएँ।

### Cucumber / BDD {#cucumber--bdd}

मुख्य export के साथ `cucumberHooksPath` को import करें और इसे Cucumber के `require` विकल्प में पास करें। यह `Before` / `After` scenario hooks और `BeforeStep` / `AfterStep` step hooks रजिस्टर करता है। ये WebdriverIO service के `beforeScenario` / `afterScenario` व्यवहार की नकल करते हैं। quit से पहले चलने वाला एक `After` hook हर scenario की trace को तब flush करता है जब उसका ब्राउज़र सेशन अभी भी लाइव होता है।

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
      require: [cucumberHooksPath] // <-- DevTools Cucumber hooks रजिस्टर करें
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

## कॉन्फ़िगरेशन विकल्प {#configuration-options}

| विकल्प | प्रकार | डिफ़ॉल्ट | विवरण |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | DevTools बैकएंड सर्वर का पोर्ट। पहले से उपयोग में होने पर अपने आप बढ़ा दिया जाता है। |
| `hostname` | `string` | `'localhost'` | वह hostname जिस पर बैकएंड सर्वर bind होता है। |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | प्रति-सेशन `.webm` वीडियो रिकॉर्डिंग, केवल लाइव मोड में। trace mode में `filmstrip` / `video` का उपयोग करें। नीचे [Screencast](#screencast) देखें। |
| `bidi` | `boolean` | `false` | ब्राउज़र कंसोल, JS exceptions और नेटवर्क के लिए WebDriver BiDi capture चालू करें। इसके लिए आपकी capabilities में `webSocketUrl: true` और BiDi-सक्षम chromedriver आवश्यक है। attach होने पर प्रति-कमांड Chrome perf-log नेटवर्क पाथ बंद कर दिया जाता है, ताकि अनुरोध दोहराए न जाएँ। |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` DevTools UI खोलता है। `trace` इसे छोड़कर उसकी जगह एक portable artifact लिखता है। [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) केवल artifacts manifest लिखता है, कोई trace नहीं। [Trace Mode](/docs/devtools/wdio/trace-mode) देखें। |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Trace artifact का लेआउट। केवल `mode: 'trace'` होने पर लागू होता है। |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | प्रति session / spec फ़ाइल / test एक trace। `'test'` हर trace को `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip` में लिखता है। केवल `mode: 'trace'` होने पर लागू होता है। [Trace Mode](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) देखें। **सावधानी:** BDD `describe/it` interface एक ही session-scoped slice में सिमट जाता है ([Per-test slicing](#per-test-slicing--the-bdd-describeit-caveat) देखें)। |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | कौन-सी traces रखनी हैं। यह `traceGranularity: 'test'` के साथ काम करता है। केवल `mode: 'trace'` होने पर लागू होता है। trace mode के बाहर इसे सेट करने पर एक चेतावनी लॉग होती है। **सावधानी:** Nightwatch पर केवल `'retain-on-failure'` भरोसेमंद है। अन्य retry-aware policies इसी पर आ जाती हैं, क्योंकि `--retries` plugin के per-test hooks को दोबारा चलाए बिना testcase को आंतरिक रूप से फिर से चलाता है। |
| `filmstrip` | `boolean` | `true` | trace में एक घना, निरंतर screencast filmstrip रिकॉर्ड करें, ताकि trace player में scrub करके playback किया जा सके, न कि केवल प्रति action एक frame। यह सेशन के लिए screencast recorder चलाता है (Nightwatch पर polling mode)। जब कोई कमांड या प्रति-action capture driver को पकड़े होता है, तब polling recorder एक tick छोड़ देता है। सबसे नया frame तीन interval पुराना होने पर यह फिर भी poll करता है, इसलिए सबसे लंबा अंतराल लगभग तीन interval और एक स्क्रीनशॉट का होता है। ऐसा click, typing या capture के दौरान कभी नहीं होता। यह हर प्रति-action capture के स्क्रीनशॉट को भी एक frame के रूप में रखता है, इसलिए इसके polls टेस्ट के आगे queue नहीं होते। केवल `mode: 'trace'` होने पर लागू होता है। |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | पेजों द्वारा उपयोग की गई stylesheets और fonts को स्टोर करें, ताकि player उन्हें साइट के बजाय archive से replay करे। `'none'` कुछ भी स्टोर नहीं करता। Images हमेशा साइट से replay होती हैं। केवल `mode: 'trace'` होने पर लागू होता है। [Trace Mode](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) देखें। |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | प्रति-टेस्ट स्क्रीनशॉट। केवल trace mode + `traceGranularity: 'test'` में। **केवल निर्माण (produce-only)**: PNG trace output dir में लिखा जाता है (और `emitArtifactsManifest: true` होने पर manifest में भी), लेकिन Allure में inline attach नहीं होता (नीचे नोट देखें)। |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | प्रति-टेस्ट वीडियो slice, जिसे दी गई policy के अनुसार रखा जाता है (जैसे `'retain-on-failure'`)। केवल trace mode + `traceGranularity: 'test'` में। `off` के अलावा कोई भी मान screencast recorder को स्वयं शुरू कर देता है, इसलिए आपको `filmstrip` या `screencast.enabled` की **आवश्यकता नहीं** है। **केवल निर्माण (produce-only)**: `.webm` trace output dir में लिखा जाता है (और `emitArtifactsManifest: true` होने पर manifest में भी), लेकिन Allure में inline attach नहीं होता। |
| `emitArtifactsManifest` | `boolean` | `false` | trace के बगल में `devtools-artifacts-<sessionId>.json` manifest लिखें। यह वह सामान्य index है जिसे reporters/CI बनाए गए artifacts खोजने के लिए पढ़ते हैं। **Nightwatch के लिए opt-in**: इसके पास auto-detect करने के लिए कोई लाइव Allure signal नहीं है, इसलिए WDIO/Selenium के विपरीत यह कभी अपने आप चालू नहीं होता। केवल `mode: 'trace'` होने पर लागू होता है। |
| `captureAssertions` | `boolean` | `true` | Assertions को trace action rows के रूप में कैप्चर करें: `node:assert` और नेटिव `browser.assert`/`browser.verify`, जिनमें negated `.not.*` matchers भी शामिल हैं। इसे बंद करने के लिए `false` सेट करें। |
| `recordOrder` | `boolean` | `false` | हर पेज को उसके `fetch`/XHR उत्तर, timers, animation frames और input events किस क्रम में मिले, और उस क्रम में हर कमांड कहाँ आई, यह रिकॉर्ड करें (प्रति कमांड एक अतिरिक्त page call)। यह जानकारी preserved test और trace फ़ाइलों के साथ रखी जाती है। इसके बाद Replay network उसी क्रम में replay करता है। [Recording the order of page events](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) देखें। |
| `maskInputs` | `boolean` | `true` | replay किए गए पेज में password fields के मान को `••••` से बदलें। साथ ही उनमें टाइप किए गए मान और `Authorization`, `Proxy-Authorization`, `Cookie` तथा `Set-Cookie` headers के मान command rows, नेटवर्क, कंसोल और trace से redact करें। यह live और trace mode दोनों में लागू होता है। `false` दोनों को बंद कर देता है ([Password masking](/docs/devtools/dashboard#password-masking) और [Secret redaction](/docs/devtools/dashboard#secret-redaction) देखें) |
| `maskSelectors` | `string[]` | `[]` | replay किए गए पेज में उन सभी elements के text और value को भी mask करें जो इन CSS selectors से मेल खाते हैं, और उनके अंदर की हर चीज़ को भी। |
| `secrets` | `Array<string \| { env: string }>` | `[]` | वे मान जिन्हें डैशबोर्ड और trace तक पहुँचने वाली हर चीज़ में `••••` से बदला जाता है: command rows, कंसोल, नेटवर्क, DOM, sources। यह उन typed passwords के अतिरिक्त है जिन्हें `maskInputs` redact करता है। `{ env: 'NAME' }` शुरुआत में उस variable से मान पढ़ता है। 4 अक्षरों से छोटा मान एक चेतावनी के साथ अनदेखा कर दिया जाता है ([Secret redaction](/docs/devtools/dashboard#secret-redaction) देखें) |

> **Nightwatch के लिए Inline Allure attachment समर्थित नहीं है।** इसका आधिकारिक `nightwatch-allure` reporter post-hoc है (कोई लाइव attach API नहीं), और Nightwatch रन में `allure-js-commons` का `attachment()` कुछ नहीं करता। इसलिए `screenshot` / `video` artifacts trace output dir में *बनाए* जाते हैं (फ़ाइलें, और `emitArtifactsManifest: true` होने पर artifacts manifest भी), लेकिन किसी Allure test से attach नहीं होते। Per-test slicing, और इसलिए ये artifacts, Cucumber और exports-object interfaces के लिए सार्थक हैं। BDD `describe/it` interface session granularity में सिमट जाता है, इसलिए वहाँ per-test gate कुछ नहीं करता।

```js
globals: nightwatchDevtools({
  port: 3000,
  hostname: 'localhost',
  screencast: { enabled: true },
  bidi: true
})
```

## Screencast {#screencast}

ब्राउज़र सेशन का एक निरंतर `.webm` वीडियो रिकॉर्ड करें। हर WebDriver सेशन की अपनी रिकॉर्डिंग होती है। रन के बीच में `browser.end()` होने पर, या Cucumber में प्रति-scenario ब्राउज़र quit होने पर, मौजूदा वीडियो finalize हो जाता है और अगले सेशन के लिए एक नया वीडियो शुरू होता है। आख़िरी रिकॉर्डिंग Nightwatch के `after()` hook में finalize होती है। हर रिकॉर्डिंग को Screencast टैब के dropdown से चुना जा सकता है।

**केवल polling mode।** Nightwatch, WebdriverIO (`browser.getPuppeteer()`) और Selenium (`driver.createCDPConnection`) की तरह कोई स्थिर CDP escape hatch उपलब्ध नहीं कराता। इसलिए screencast एक तय interval पर WebDriver स्क्रीनशॉट का अनुरोध करके frames कैप्चर करता है। यह अनुरोध Nightwatch की command queue को छोड़कर सीधे WebDriver HTTP transport से जाता है, इसलिए यह कभी आपके टेस्ट की कमांड्स के पीछे इंतज़ार नहीं करता। यह Nightwatch द्वारा समर्थित हर ब्राउज़र पर काम करता है।

```js
globals: nightwatchDevtools({
  port: 3000,
  screencast: { enabled: true, pollIntervalMs: 200 }
})
```

| विकल्प | प्रकार | डिफ़ॉल्ट | नोट्स |
|--------|------|---------|-------|
| `enabled` | `boolean` | `false` | मुख्य स्विच। |
| `pollIntervalMs` | `number` | `200` | स्क्रीनशॉट interval (ms)। कम मान = smoother वीडियो, लेकिन ज़्यादा WebDriver round-trips। 200 ms ≈ 5 fps। |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | अंतिम `.webm` mux से पहले ffmpeg encoder को दिया जाने वाला प्रति-frame pixel format। polling mode में source स्क्रीनशॉट हमेशा PNG के रूप में कैप्चर होते हैं, इसलिए यह capture को **नहीं** बदलता, केवल वह format बदलता है जो encoder को प्रति frame मिलता है। |
| `maxBufferFrames` | `number` | `2000` | memory में रखे जाने वाले frames की सीमा। इससे आगे buffer को अपनी जगह पर पतला किया जाता है, और पहला व आख़िरी frame रखा जाता है। |
| `maxWidth` / `maxHeight` / `quality` | - | - | केवल CDP के विकल्प, polling mode में अनदेखे किए जाते हैं। WDIO/Selenium एडैप्टर्स के साथ shape compatibility के लिए सूचीबद्ध हैं। |

**पूर्वापेक्षाएँ:** `fluent-ffmpeg` (पहले से package की runtime dependency है) और PATH पर `ffmpeg` binary। macOS: `brew install ffmpeg`। Linux: `apt install ffmpeg`। ffmpeg के बिना भी recorder चलता है, लेकिन encode step एक चेतावनी लॉग करता है और फ़ाइल लिखना छोड़ देता है।

**आउटपुट:** `nightwatch-video-<sessionId>.webm` अभी चली टेस्ट फ़ाइल के बगल में एक `test-results/` फ़ोल्डर में लिखा जाता है। ऐसा न हो पाने पर यह `nightwatch.conf.*` डायरेक्टरी में, और फिर `process.cwd()` में लिखा जाता है। `node_modules/` के अंदर की डायरेक्टरीज़ छोड़ दी जाती हैं। चुनी गई डायरेक्टरी writable न हो तो फ़ाइल OS की temp डायरेक्टरी में जाती है। पूरा पाथ Nightwatch की log line `📹 Screencast video: <path>` में दिखता है, और वीडियो डैशबोर्ड के Screencast टैब में भी stream होता है।

पूरे screencast फ़ीचर संदर्भ (ब्राउज़र समर्थन, तीनों एडैप्टर्स में output paths) के लिए [Screencast पेज](/docs/devtools/wdio/screencast) देखें।

## BiDi capture (opt-in) {#bidi-capture-opt-in}

ब्राउज़र कंसोल संदेशों, JS exceptions और नेटवर्क अनुरोधों के लिए WebDriver BiDi capture सक्षम करें। यह वही पाथ है जो selenium-devtools उपयोग करता है। दोनों एडैप्टर `@wdio/devtools-core` में एक ही attach logic साझा करते हैं।

```js
globals: nightwatchDevtools({
  port: 3000,
  bidi: true
})
```

आपको अपनी capabilities में `webSocketUrl: true` भी चाहिए, ताकि chromedriver वास्तव में BiDi channel उपलब्ध कराए:

```js
desiredCapabilities: {
  browserName: 'chrome',
  webSocketUrl: true,                           // ← BiDi सक्षम करता है
  'goog:chromeOptions': { /* ... */ }
}
```

BiDi attach होने पर प्रति-कमांड Chrome performance-log नेटवर्क capture पाथ बंद कर दिया जाता है, ताकि अनुरोध डैशबोर्ड में दो बार न दिखें।

- **`fetch` / `XMLHttpRequest` calls:** पेज द्वारा की गई ऐसी call एक बार सूचीबद्ध होती है। उसकी BiDi row में driver की timing और headers होते हैं। उसी row में वे request और response bodies भी होती हैं जिन्हें पेज के अपने patch ने पढ़ा, क्योंकि BiDi इन्हें रिपोर्ट नहीं करता।
- **Redirected calls:** request body उस row पर जाती है जिसके रूप में वह भेजी गई थी, और response body उस पेज की row पर जहाँ वह पहुँची।
- **Page load और form submit:** इनकी row में वह HTML भी होता है जिससे उसका उत्तर दिया गया था। यह HTML ब्राउज़र से WebDriver BiDi data collector के ज़रिए पढ़ा जाता है।
- **Fallback:** यदि `webSocketUrl` मौजूद नहीं है या chromedriver संस्करण BiDi उपलब्ध नहीं कराता, तो attach एक चेतावनी लॉग करता है और perf-log fallback काम करता रहता है।

Inject किया गया collector भी पेज के अपने दो स्रोतों से हर अनुरोध सूचीबद्ध करता है:

- `fetch` / `XMLHttpRequest` call उसके patch से होकर जाती है, और उसमें method, headers, status और body होते हैं।
- बाकी हर load पेज के Resource Timing buffer से आता है, अपनी timing और size के साथ।

Chrome पर performance log फिर उन Resource Timing rows को उनकी जगह पर headers और status के साथ अपग्रेड करता है। Safari पर, या Appium द्वारा serve किए गए किसी भी सेशन पर, वे वैसी ही रहती हैं जैसी पेज ने उन्हें देखा था: headers या bodies के बिना, और Safari पर status के बिना भी। [Network Logs](/docs/devtools/wdio/network-logs#without-webdriver-bidi) देखें।

**`bidi: true` के बिना भी `webSocketUrl: true` सेट करें।** इसके साथ एडैप्टर हर पेज पर document start पर अपना page collector रजिस्टर करता है, जिससे DOM time-travel navigations के पार सटीक रहता है। इसके बिना एडैप्टर हर navigation के बाद collector inject करने पर आ जाता है, जिससे नए पेज के शुरुआती क्षण छूट सकते हैं।

## सीधे WebDriver reads और remote grids {#direct-webdriver-reads-and-remote-grids}

Plugin कुछ reads Nightwatch की command queue के बजाय सीधे WebDriver HTTP transport के ज़रिए driver से करता है:

- page collector के probes और drains
- प्रति-action snapshot probes और स्क्रीनशॉट
- screencast के स्क्रीनशॉट
- BiDi के बिना वाले सेशन पर, Chrome का performance log

किसी टेस्ट कमांड के चलते समय queue के ज़रिए भेजी गई कमांड उस कमांड का हिस्सा बन जाती, और उसके पूरा होने से पहले ही उसका `await` लौट आता। इसलिए ये reads कभी queue में शामिल नहीं होते और कभी किसी टेस्ट कमांड को बीच में नहीं काटते।

ये उसी connection का उपयोग करते हैं जिसके साथ Nightwatch स्वयं कॉन्फ़िगर है:

- https, जब `webdriver.ssl` सेट हो, या जब वह सेट न हो और पोर्ट 443 हो
- `webdriver.username` और `webdriver.access_key` से basic authentication

इसलिए https पर या credentials के पीछे चलने वाले remote grid के लिए plugin को किसी अतिरिक्त कॉन्फ़िगरेशन की आवश्यकता नहीं है।

## Trace mode {#trace-mode}

यह headless capture पाथ है, इसमें कोई DevTools UI विंडो नहीं खुलती। सेशन के अंत में एडैप्टर एक portable `trace-<sessionId>.zip` (या डायरेक्टरी) एक `test-results/` फ़ोल्डर में लिखता है। यह फ़ोल्डर resolved test / config डायरेक्टरी के बगल में होता है। artifact का shape WebdriverIO trace artifact जैसा ही होता है।

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // वैकल्पिक; डिफ़ॉल्ट 'zip'
})
```

### Granularity और Cucumber {#granularity-and-cucumber}

`traceGranularity` यह चुनता है कि एक artifact किसे कवर करता है: `'session'` (डिफ़ॉल्ट), `'spec'`, या `'test'`।

Nightwatch हर Cucumber scenario के बाद ब्राउज़र quit करता है। `'session'` trace इन सबको कवर करती है: पूरे रन के लिए एक zip, जिसमें हर scenario अपने feature के अंतर्गत nested होता है। `'test'` हर scenario के लिए उसके अपने फ़ोल्डर में एक zip लिखता है। Cucumber के लिए इसी की सिफ़ारिश है, क्योंकि इससे artifacts छोटे होते हैं और `tracePolicy` retention इसी granularity पर आधारित है।

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceGranularity: 'test'  // प्रति Cucumber scenario एक trace
})
```

BDD `describe/it` interface पर `'test'` एक ही session-scoped slice में सिमट जाता है। इसका कारण यह है कि Nightwatch हर `it()` को आंतरिक रूप से चलाता है और plugin के per-test hook को प्रति module केवल एक बार चलाता है। Action tree फिर भी हर `it` को उसके अपने group के रूप में दिखाता है।

Trace mode में backend port-bind और UI विंडो छोड़ दिए जाते हैं, और `screencast.enabled` अनदेखा किया जाता है। जब किसी और चीज़ को recorder की आवश्यकता न हो, तो एक चेतावनी लॉग होती है। इसके बजाय trace mode डिफ़ॉल्ट रूप से घना `filmstrip` रिकॉर्ड करता है, और screencast tuning fields (`pollIntervalMs`, `captureFormat`, `maxBufferFrames`) उस recorder पर भी लागू होते हैं। पूरे फ़ीचर संदर्भ (artifact की सामग्री, viewer, mobile testing, `zip` बनाम `ndjson-directory` कब चुनें) के लिए [Trace Mode पेज](/docs/devtools/wdio/trace-mode) देखें।

Trace-mode रन पर `DEVTOOLS_CAPTURE_TIMING=1` हर प्रति-action capture का समय मापता है। Trace लिखे जाने पर रन stderr पर एक प्रति-probe तालिका प्रिंट करता है, और raw records को trace के बगल में `capture-timing-<pid>.ndjson` में जोड़ता है। यह केवल मापता है। [Measuring capture cost](/docs/devtools/wdio/trace-mode#measuring-capture-cost) देखें।

Nightwatch, WebdriverIO और Selenium एडैप्टर्स जैसी ही trace pipeline साझा करता है, इसलिए artifact का shape एक जैसा रहता है, चाहे वह किसी भी एडैप्टर ने बनाया हो। Nightwatch trace में पूरा प्रति-action capture होता है:

- एक स्क्रीनशॉट
- depth-indented accessibility-tree snapshot
- interactable-element सूची
- Markdown transcript

इसलिए यह `show-trace` player में इन सुविधाओं के साथ खुलती है:

- DOM/snapshot time-travel
- **A11y**, **Transcript** और **Errors** टैब (jump-to-source के साथ failures)
- pick-locator element overlay
- Cucumber के लिए **Feature → Scenario** nesting

Steps लाइव डैशबोर्ड में ट्रैक किए जाते हैं, लेकिन trace में अभी उनके अपने groups के रूप में nested नहीं होते।

कॉपी किए गए locators सादे CSS को प्राथमिकता देते हैं, जिसे Nightwatch डिफ़ॉल्ट रूप से पढ़ता है। केवल जब कोई अद्वितीय CSS selector मौजूद न हो, तब player आपको XPath देता है, जिसके साथ `useXpath()` / `locateStrategy: 'xpath'` का कैप्शन होता है।

`@wdio/nightwatch-devtools` के साथ आने वाले `show-trace` bin से trace खोलें (कोई अतिरिक्त dependency नहीं):

```sh
npx show-trace test-results/trace-<sessionId>.zip   # ऐसे प्रोजेक्ट में जो एडैप्टर इंस्टॉल करता है
npx show-trace test-results/                        # प्रति-टेस्ट zips का फ़ोल्डर, टेस्ट के अनुसार सूचीबद्ध
pnpm show-trace test-results/trace-<sessionId>.zip  # devtools monorepo से
```

पूरे walkthrough और keyboard shortcuts के लिए [Trace Player](/docs/devtools/trace-player) पेज देखें।

कुछ भी इंस्टॉल किए बिना trace खोलने, या उसका link साझा करने के लिए [trace.webdriver.io](https://trace.webdriver.io) पर [hosted player](/docs/devtools/trace-player#hosted-player) का उपयोग करें:

- यह zip को आपके ब्राउज़र टैब में parse करता है और कुछ भी upload नहीं करता।
- यह `?trace=<url>` के साथ किसी URL से zip खोलता है।
- एक [link](/docs/devtools/trace-player#links) यह बता सकता है कि कौन-सा action और टैब खोलना है।

### Per-test slicing और BDD `describe/it` की सावधानी {#per-test-slicing--the-bdd-describeit-caveat}

Per-test विकल्पों को हर टेस्ट का slice काटने के लिए एक per-test hook चाहिए। ये विकल्प हैं `traceGranularity: 'test'`, और उसके साथ काम करने वाले `tracePolicy`, `screenshot` तथा `video` विकल्प।

- **exports-object (mocha-style)** interface और **Cucumber** (per-scenario hooks) यह hook उपलब्ध कराते हैं, इसलिए उन्हें वास्तविक per-test slicing मिलती है।
- **BDD `describe/it`** interface अपवाद है। Nightwatch हर `it()` को आंतरिक रूप से चलाता है और plugin के per-test hook को प्रति module केवल एक बार चलाता है। इसलिए `traceGranularity: 'test'` पहले टेस्ट से जुड़े एक ही **session-scoped** slice में सिमट जाता है।

Artifacts manifest फिर भी हर testcase को उसकी सही स्थिति के साथ सूचीबद्ध करता है। केवल per-test slice/artifact keying सिमटती है। Session- और spec-granularity traces पर कोई असर नहीं पड़ता।

## उदाहरण {#examples}

काम करने वाले उदाहरण repo की top-level `examples/` डायरेक्टरी में हैं। Workspace को एक बार build करें (`pnpm install && pnpm build`), फिर repo root से चलाएँ:

| डायरेक्टरी | Runner | कमांड |
|-----------|--------|---------|
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) | Nightwatch BDD `describe/it` (डिफ़ॉल्ट रूप से trace mode; UI के लिए `DEVTOOLS_MODE=live`) | `pnpm demo:nightwatch` (`pnpm demo:nightwatch:retry` में `--retries 1` जुड़ता है) |
| [`examples/nightwatch/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch/cucumber) | Nightwatch + Cucumber | `pnpm --filter @wdio/nightwatch-devtools example:cucumber` |
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) (`nightwatch.mobile.conf.cjs`) | Appium (Android Clock ऐप; `DEVTOOLS_MOBILE_PLATFORM=ios` के साथ iOS Settings) | `pnpm demo:nightwatch:mobile` |

## Mobile (Appium) {#mobile-appium}

Appium सेशन live और trace mode दोनों में कैप्चर होते हैं। Appium को `selenium` के अंतर्गत इन मानों के साथ घोषित करें: `use_appium: true`, `start_process: false` और `default_path_prefix: ''`।

- **नेटिव ऐप:** `browserName: null` सेट करें। वरना Nightwatch Firefox भर देता है और एडैप्टर सेशन को वेब पेज वाला मान लेता है।
- **BiDi:** `bidi` बंद रखें, क्योंकि Appium BiDi serve नहीं करता।
- **नेटवर्क:** नेटिव ऐप का नेटवर्क तब कैप्चर होता है जब `desiredCapabilities` में `'appium:intercept': true` सेट हो और Appium appium-interceptor plugin चलाए। [Native app network](/docs/devtools/mobile#native-app-network) देखें।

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

नेटिव सेशन बिना DOM के, platform के XML tree से कमांड, स्क्रीनशॉट और element data रिकॉर्ड करते हैं। Trace mode में हर action की element सूची और accessibility tree ऐप के page source से बनाए जाते हैं, जिसे उसके स्क्रीनशॉट के साथ पढ़ा जाता है। iOS पर capture की अधिकांश लागत इसी की होती है। Hybrid ऐप का webview ऐसे कैप्चर होता है मानो वह अभी भी नेटिव हो।

इसे `pnpm demo:nightwatch:mobile` से आज़माएँ। इसे devtools repo के built checkout के root से चलाएँ (setup के चरण [Running an example](/docs/devtools/mobile#running-an-example) में हैं)। पूरे mobile संदर्भ के लिए [Mobile Testing पेज](/docs/devtools/mobile) देखें।

## सुविधाएँ {#features}

Nightwatch एडैप्टर WebdriverIO जैसा ही DevTools UI अनुभव देता है। नीचे दी गई हर सुविधा बुनियादी `globals: nightwatchDevtools({ port: 3000 })` सेटअप के साथ अपने आप कैप्चर होती है, किसी प्रति-सुविधा config के बिना। नेटवर्क logs के लिए अतिरिक्त रूप से `'goog:loggingPrefs': { performance: 'ALL' }` चाहिए, जो [सेटअप](#setup) में दिखाया गया है। Links हर सुविधा के पूरे संदर्भ पर ले जाते हैं।

- **[Interactive Test Rerunning & Visualization](/docs/devtools/wdio/interactive-test-rerunning)** - लाइव ब्राउज़र previews, प्रति-कमांड स्क्रीनशॉट, और एक क्लिक में test/suite दोबारा चलाना
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** - विफल टेस्ट का snapshot लें, उसे दोबारा चलाएँ, और दोनों रन का side-by-side diff देखें। Nightwatch reruns आपके config को `DEVTOOLS_RERUN_LABEL` सेट करके फिर से लॉन्च करते हैं और उसी टेस्ट तक filter करते हैं। इनके लिए एक खोजी जा सकने वाली `nightwatch.conf.*` चाहिए; इसके बिना plugin चेतावनी देता है और rerun उपलब्ध नहीं होता
- **[Multi-Framework Support](/docs/devtools/wdio/multi-framework-support)** - स्टैंडर्ड (mocha-style) और Cucumber/BDD runners
- **[Console Logs](/docs/devtools/wdio/console-logs)** - ब्राउज़र कंसोल आउटपुट कैप्चर और निरीक्षण करें (`bidi: true` के साथ real-time)
- **[Network Logs](/docs/devtools/wdio/network-logs)** - API calls और नेटवर्क गतिविधि की निगरानी करें
- **[Metadata](/docs/devtools/wdio/metadata)** - प्रति ब्राउज़र सेशन capabilities, environment और timing
- **[TestLens](/docs/devtools/wdio/testlens)** - किसी भी कमांड से उस source line पर जाएँ जिसने उसे चलाया
- **[Session Screencast](/docs/devtools/wdio/screencast)** - ब्राउज़र सेशन की निरंतर `.webm` रिकॉर्डिंग
- **[Trace Mode](/docs/devtools/wdio/trace-mode)** - Headless capture जो एक portable `trace.zip` बनाता है (कोई UI विंडो नहीं)

Screencast ही एकमात्र सुविधा है जिसके अपने विकल्प हैं (पूरी सूची [Screencast](#screencast) के अंतर्गत):

```js
globals: nightwatchDevtools({ port: 3000, screencast: { enabled: true, pollIntervalMs: 200 } })
```

## सीमाएँ {#limitations}

Nightwatch, WebdriverIO जितनी गहराई वाले framework hooks उपलब्ध नहीं कराता, इसलिए WDIO DevTools service से कुछ अंतर हैं:

| सीमा | विवरण |
|-----------|--------|
| कोई नेटिव command hooks नहीं | Nightwatch में कोई `beforeCommand` / `afterCommand` hook नहीं है। इसके बजाय कमांड्स को एक browser proxy wrapper के ज़रिए intercept किया जाता है। |
| सीमित test context | `browser.currentTest`, WDIO runner context की तुलना में कम metadata देता है। टेस्ट के नाम और फ़ाइल पाथ के लिए अतिरिक्त heuristics की आवश्यकता होती है। |
| Flat suite nesting | Nightwatch नेटिव रूप से कई स्तरों वाले nested `describe` blocks का समर्थन नहीं करता। Plugin अधिकतम दो स्तर रिपोर्ट करता है। |
| परिणाम देर से उपलब्ध | टेस्ट परिणाम केवल `afterEach` में finalize होते हैं, टेस्ट के बीच में उपलब्ध नहीं होते। |
| Screencast केवल polling mode में | WDIO (`browser.getPuppeteer()` के ज़रिए CDP push) और Selenium (`driver.createCDPConnection` के ज़रिए CDP push) के विपरीत, Nightwatch में स्थिर CDP escape hatch नहीं है। इसलिए frames WebDriver screenshot endpoint को poll करके कैप्चर किए जाते हैं। यह Nightwatch द्वारा समर्थित हर ब्राउज़र पर काम करता है। प्रति frame लागत छोटी है और polling interval के अनुपात में है। |
| Per-test trace slicing (BDD `describe/it`) | BDD interface, plugin के per-test hook को प्रति module एक बार चलाता है, इसलिए `traceGranularity: 'test'` एक session-scoped slice में सिमट जाता है। exports-object (mocha-style) और Cucumber interfaces को वास्तविक per-test slicing मिलती है। [Per-test slicing](#per-test-slicing--the-bdd-describeit-caveat) देखें। |
| Retry-aware retention | केवल `tracePolicy: 'retain-on-failure'` भरोसेमंद है। अन्य retry-aware policies इसी पर आ जाती हैं। |
| Element waits में polls नहीं दिखते | `waitForElement*` wait एक row होती है जिसके नीचे कुछ nested नहीं होता। Nightwatch element के लिए अपने transport से poll करता है, जिसे plugin नहीं देखता। `waitUntil` row उन कमांड्स को nest करती है जो उसकी condition ने चलाईं। [Waits](/docs/devtools/wdio/trace-mode#waits) देखें। |
| कभी न चला wait एक failed row होता है | Nightwatch हर कमांड को पहले से queue कर देता है, इसलिए विफल होने वाले `assert` के पीछे queue किया गया wait कभी नहीं चलता। उसकी row टेस्ट के अंत में failed, "did not run" के रूप में बंद की जाती है, न कि ऐसे छोड़ी जाती है मानो वह पास हो गया हो। |
| केवल निर्माण (produce-only) trace artifacts | प्रति-टेस्ट `screenshot` / `video` फ़ाइलें trace output dir में लिखी जाती हैं (और `emitArtifactsManifest: true` होने पर manifest में भी), लेकिन Allure में inline attach नहीं होतीं, क्योंकि Nightwatch में कोई लाइव Allure attach API नहीं है। |

WebdriverIO DevTools service के साथ कुल फ़ीचर समानता लगभग **80-90%** है।

**अनुवाद संबंधी नोट:** जिन शीर्षकों से पेज के अंदर link किया गया है (`#setup`, `#screencast`, `#per-test-slicing--the-bdd-describeit-caveat`), उनमें मैंने Docusaurus के स्पष्ट heading ID (`{#...}`) जोड़े हैं। ऐसा इसलिए किया है ताकि शीर्षक का अनुवाद होने के बाद भी मौजूदा anchor links काम करते रहें। यदि आप मूल Markdown को बिल्कुल अपरिवर्तित रखना चाहते हैं, तो इन्हें हटा दें। लेकिन तब ये तीनों links टूट जाएँगे।