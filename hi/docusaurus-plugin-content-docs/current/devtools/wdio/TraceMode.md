---
id: trace-mode
title: ट्रेस मोड
description: "DevTools ट्रेस मोड से headless ट्रेस आर्टिफ़ैक्ट कैप्चर करें और फ़ॉर्मैट, granularity, retention, स्क्रीनशॉट, वीडियो और assertions कॉन्फ़िगर करें।"
---

यह headless कैप्चर पाथ है, जिसमें कोई DevTools UI विंडो नहीं खुलती। सेशन के अंत में एडैप्टर ट्रेस आर्टिफ़ैक्ट एक `test-results/` फ़ोल्डर में लिखता है। WebdriverIO में यह फ़ोल्डर `outputDir` (या `rootDir`) के अंदर बनता है। Selenium और Nightwatch में यह टेस्ट फ़ाइल के बगल में बनता है; वह न मिले तो config डायरेक्टरी में, और फिर वर्तमान डायरेक्टरी में। `session` / `spec` granularity के लिए यह एक `trace-<sessionId>.zip` (या एक `trace-<sessionId>/` डायरेक्टरी) होता है। `test` granularity में हर टेस्ट को अपना अलग सबफ़ोल्डर मिलता है (देखें [Trace granularity](#trace-granularity--tracegranularity))। आर्टिफ़ैक्ट portable है और इसमें वह सब कुछ शामिल है जो ऑफ़लाइन replay, AI-एजेंट द्वारा diffing, या ऐसे किसी भी consumer के लिए ज़रूरी है जो live UI की बजाय फ़ाइल पसंद करता है।

ट्रेस मोड **live मोड के साथ mutually exclusive** है, यानी हर सेशन के लिए इनमें से एक चुनें। इंटरैक्टिव रूप से डिबग करने वाले लोगों के लिए live मोड सही है। रन की तुलना (diff) करने वाले एजेंट या आर्टिफ़ैक्ट इकट्ठा करने वाले CI बॉट के लिए trace मोड सही है।

## सक्षम करें {#enable}

```ts
// wdio.conf.ts
services: [
  [
    'devtools',
    {
      mode: 'trace',
      traceFormat: 'zip' // वैकल्पिक; 'zip' (डिफ़ॉल्ट) | 'ndjson-directory'
    }
  ]
]
```

ट्रेस मोड को WebDriver BiDi (Chrome 114+, Firefox 130+) की ज़रूरत होती है, जिसे WebdriverIO अपने-आप सक्षम कर देता है।

जब कोई worker समाप्त होता है, तो WebdriverIO सर्विस हर रखे गए ट्रेस का पाथ प्रिंट करती है, `logLevel` चाहे जो भी हो:

```text
DevTools trace saved to /path/to/project/test-results/trace-<sessionId>.zip
```

जिस ट्रेस को [`tracePolicy`](#retention--tracepolicy) ने न रखने का निर्णय लिया हो, वह न लिखा जाता है और न प्रिंट होता है।

इसे आज़माने के लिए mocha उदाहरण को ट्रेस मोड में `DEVTOOLS_MODE=trace pnpm demo:wdio:mocha` से चलाएँ। प्रति-टेस्ट retention के लिए `DEVTOOLS_TRACE_GRANULARITY=test DEVTOOLS_TRACE_POLICY=retain-on-failure` जोड़ें। config [`examples/wdio/mocha/wdio.conf.ts`](https://github.com/webdriverio/devtools/blob/main/examples/wdio/mocha/wdio.conf.ts) में है।

Selenium और Nightwatch भी यही ट्रेस पाइपलाइन देते हैं। फ़्रेमवर्क-विशिष्ट enable सिंटैक्स के लिए उनके एडैप्टर पेज देखें: [Selenium](/docs/devtools/selenium#trace-mode) · [Nightwatch](/docs/devtools/nightwatch#trace-mode)।

## आर्टिफ़ैक्ट के अंदर क्या है {#whats-inside-the-artifact}

| फ़ाइल | सामग्री |
|---|---|
| `trace.trace` | NDJSON `context-options` + `before` / `after` action events, हर रिकॉर्ड के लिए एक पंक्ति। इसमें हर action के लिए एक `frame-snapshot` event भी होता है, उन viewers के लिए जो हर action के लिए एक पेज render करते हैं। यह पेज उस action का स्क्रीनशॉट रखता है। इमेज को दोबारा स्टोर करने की बजाय उसका `resourceOverrides` उसे `resources/` के अंतर्गत मौजूद फ़ाइल से मैप करता है |
| `trace.network` | HAR-शैली की नेटवर्क एंट्रियाँ, प्रति पंक्ति एक। पेज के Resource Timing buffer से पढ़ी गई एंट्री (जहाँ BiDi नहीं है, जैसे Safari या Appium) में `_source: "resource-timing"` और `_resourceType` होते हैं |
| `trace.mutations` | DOM time-travel के पीछे की NDJSON DOM mutation stream। कुछ भी कैप्चर न होने पर यह फ़ाइल नहीं बनती |
| `transcript.md` | मनुष्य/LLM के पढ़ने योग्य Markdown सारांश, जिसमें timing, selectors और value annotations होते हैं |
| `resources/page@<id>-<ts>.png` (या `.jpeg`) | हर user-facing action पर लिया गया स्क्रीनशॉट, जिसका नाम उसके वास्तविक इमेज फ़ॉर्मैट के अनुसार होता है |
| `resources/page@<id>-<ts>-elements.json` | उस action के समय interactable elements की flat सूची |
| `resources/page@<id>-<ts>-snapshot.txt` | गहराई के अनुसार indented accessibility-tree snapshot (AI-friendly) |
| `resources/<sha1>.png` (या `.jpeg`) | Dense filmstrip फ़्रेम, content-addressed, जिनका नाम उनके वास्तविक इमेज फ़ॉर्मैट के अनुसार होता है |
| `resources/src@<sha1>.txt` | Source टैब के लिए कैप्चर किया गया टेस्ट source |
| `resources/<sha1>` | नेटवर्क response bodies, और पेजों द्वारा उपयोग की गई stylesheets और fonts (देखें [`traceResources`](#stylesheets-and-fonts-traceresources)), content-addressed |
| `page-resources.ndjson` | स्टोर की गई stylesheets और fonts का index, प्रति URL एक पंक्ति। कुछ भी स्टोर न होने पर यह फ़ाइल नहीं बनती |

### "action" किसे माना जाता है {#what-counts-as-an-action}

ट्रेस एंट्री बनने से पहले commands एक allow-list से छाने जाते हैं। ट्रेस में आने वाले उदाहरण:

- `url` / `get` → `Page.navigate`
- `click` → `Element.click`
- `setValue` / `sendKeys` → `Element.fill`
- `submit`, `clear`, `selectByVisibleText`, …

कुछ commands जानबूझकर बाहर रखे गए हैं: locator resolution (`$`, `$$`, `findElement(s)`), Selenium की `executeScript` polling, और `setValue` द्वारा आंतरिक रूप से चलाया गया `clearValue`। ये user-facing इरादे को नहीं दर्शाते और timeline में बेवजह शोर बढ़ाते। ये commands ट्रेस में दिखते हैं:

- Explicit waits (`waitFor*`, `waitUntil`, Nightwatch `waitForElement*`, Selenium `driver.wait`, Python `WebDriverWait`; देखें [Waits](#waits))
- element reads (`getText`, `isDisplayed`, …)
- `getTitle` जैसे page reads
- `execute`

यह allow-list [`packages/shared/src/trace-actions.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/trace-actions.ts) में `ACTION_MAP` है।

### कौन-से actions पेज कैप्चर करते हैं {#which-actions-capture-the-page}

ट्रेस-मोड की हर action row में पेज का एक capture होता है: स्क्रीनशॉट, accessibility tree और element सूची, और native app पर page source भी। हर capture के लिए driver से पेज पढ़ना पड़ता है, जिसमें समय लगता है। इसलिए हर एडैप्टर capture सिर्फ़ उन्हीं commands के लिए लेता है जो पेज बदल सकते हैं।

Reads और waits (`getText`, `isDisplayed`, `waitForDisplayed`, …) तथा assertions कोई capture नहीं लेते। उनकी rows ट्रेस में फिर भी दिखती हैं, और उनमें पिछले capture लेने वाले command का capture दिखता है। हर टेस्ट का पहला traced command हमेशा कैप्चर होता है, भले ही वह read हो। इससे read से शुरू होने वाले टेस्ट के पास भी दिखाने के लिए एक frame रहता है। Nightwatch के `describe`/`it` इंटरफ़ेस पर यह हर module का पहला command होता है।

Selenium, Nightwatch और Python बाकी हर command को कैप्चर करते हैं। इसमें वे commands भी शामिल हैं जो allow-list में न होते हुए भी navigate कर सकते हैं (`executeScript`, `actions`, Nightwatch `submitForm`)। अगर किसी टेस्ट के आख़िरी capture के बाद reads आते हैं, तो ये टेस्ट के अंत में एक और capture लेते हैं। इससे navigate करने वाले click के बाद के reads में वही पेज दिखता है जिस पर click ले गया था।

### Waits {#waits}

टेस्ट में लिखा गया हर wait एक row होता है, जिसका नाम उस चीज़ पर रखा जाता है जिसका इंतज़ार किया गया:

- element locator पर wait के लिए उसके selector पर `Element.waitForExist`
- किसी element की visibility पर wait के लिए `Element.waitForDisplayed`
- किसी अन्य condition पर wait के लिए `Browser.waitForFunction`

Row wait शुरू होते ही दिखाई देती है और wait ख़त्म होने पर अपडेट होती है। इसलिए live डैशबोर्ड लंबे wait को उसके ख़त्म होने के बाद ही सूचीबद्ध करने की बजाय उसे चलता हुआ दिखाता है। Timeout होने वाला wait एक failed row बनता है जिसमें timeout दर्ज होता है। यह Actions सूची, Errors टैब और ट्रेस, तीनों में दिखता है।

Wait की condition द्वारा चलाए गए commands उसकी row के नीचे nest होते हैं, हर poll के लिए एक row की बजाय हर अलग call के लिए एक row। यह live डैशबोर्ड और trace player दोनों में होता है। ये डिफ़ॉल्ट रूप से collapsed रहते हैं। Wait fail होने पर या चुनी गई row उसके अंदर होने पर ये अपने-आप खुल जाते हैं। Wait के बगल का chevron अपना अलग बटन है, इसलिए keyboard से उस तक पहुँचा जा सकता है: `Enter` या `Space` उसे expand या collapse करता है, जबकि row पर `Enter` अब भी wait को चुनता है। किसी दूसरे wait की condition के अंदर शुरू हुआ wait उसी wait के नीचे nest होता है।

मान लीजिए wait के पास होने से पहले उसके अंदर का कोई command fail हुआ, जैसे ऐसे element पर `getText` जो एक पल बाद दिखाई देता है। यह failure नहीं है, बल्कि एक poll है जिसके बाद wait ने दोबारा कोशिश की। यह neutral दिखता है और इसकी error एक tooltip में रहती है। यह wait को नहीं खोलता, और Errors टैब, कॉपी की गई failures तथा ट्रेस की errors से बाहर रहता है। Timeout हुए wait के अंदर वही commands अपनी errors बनाए रखते हैं, क्योंकि आख़िरी poll ही timeout की वजह बताता है।

हर एडैप्टर क्या दिखाता है:

| एडैप्टर | Waits | Wait के नीचे nested |
|---|---|---|
| WebdriverIO | `waitUntil` और `waitFor*` family | `waitUntil` condition द्वारा चलाए गए commands, और element wait के polls (जैसे `isExisting`)। |
| Nightwatch | `waitUntil` और `waitForElement*` family | `waitUntil` condition द्वारा चलाए गए commands। `waitForElement*` row का कोई child नहीं होता: Nightwatch element के लिए अपने transport से poll करता है, जिसे plugin नहीं देख पाता। |
| Selenium (JavaScript) | `driver.wait(...)`। `until.elementLocated` उसके locator पर `waitForElementLocated` (`Element.waitForExist`) है, `until.elementIsVisible` `waitForElementVisible` (`Element.waitForDisplayed`) है, और कोई भी अन्य condition `wait` (`Browser.waitForFunction`) है, जिसका label condition का description होता है। | Condition द्वारा चलाए गए commands। Element wait के `findElement(s)` polls live डैशबोर्ड में nest होते हैं, लेकिन हर locator lookup की तरह ट्रेस से बाहर रहते हैं। |
| Selenium (Python) | `WebDriverWait(...).until(...)` और `until_not(...)`। `EC.presence_of_element_located` `waitForElementLocated` (`Element.waitForExist`) है, `EC.visibility_of_element_located` `waitForElementVisible` (`Element.waitForDisplayed`) है, और कोई भी अन्य condition, हर `until_not` सहित, `wait` (`Browser.waitForFunction`) है। इसका label condition होता है (`expected_conditions` condition के लिए उसका नाम और arguments)। | JavaScript जैसा ही। |

## आउटपुट फ़ॉर्मैट — `traceFormat` {#output-format--traceformat}

```ts
{
  mode: 'trace',
  traceFormat: 'zip' | 'ndjson-directory'  // डिफ़ॉल्ट: 'zip'
}
```

- **`zip`** (डिफ़ॉल्ट): `test-results/trace-<sessionId>.zip` पर एक ही archive।
- **`ndjson-directory`**: वही फ़ाइलें unpacked रूप में `test-results/trace-<sessionId>/` में। जो scripted या agentic consumers NDJSON को सीधे grep / stream करना चाहते हैं, उन्हें unzip का एक कदम कम करना पड़ता है।

`zip` फ़र्स्ट-पार्टी [`show-trace` player](/docs/devtools/trace-player) में या trace.webdriver.io पर [hosted player](/docs/devtools/trace-player#hosted-player) में खुलता है। `ndjson-directory` ट्रेस अन्य compatible trace viewers में खुलता है। इसे `show-trace` में खोलने के लिए पहले zip कर लें।

## ट्रेस granularity — `traceGranularity` {#trace-granularity--tracegranularity}

एक रन कितने ट्रेस आर्टिफ़ैक्ट बनाता है:

```ts
{
  mode: 'trace',
  traceGranularity: 'session' | 'spec' | 'test' // डिफ़ॉल्ट: 'session'
}
```

| मान | आउटपुट |
|---|---|
| `session` (डिफ़ॉल्ट) | हर worker/session के लिए एक ट्रेस: `test-results/trace-<sessionId>.zip`। |
| `spec` | हर spec फ़ाइल के लिए एक ट्रेस, `test-results/trace-<spec>-<hash>-<sessionId8>.zip` पर। छोटा और navigate करने में आसान। |
| `test` | **हर टेस्ट के लिए** एक ट्रेस, हर एक अपने फ़ोल्डर में: `test-results/<spec>-<title>-<browser>[-retry<N>]/trace.zip`। |

`test` granularity के लिए फ़ोल्डर का नाम इन हिस्सों से बनता है:

- spec का basename
- टेस्ट title का slug
- browser
- retry किए गए प्रयासों पर `-retry<N>` suffix

उदाहरण: `test-results/login_e2e-logs-in-chrome/trace.zip`, और पहला retry `test-results/login_e2e-logs-in-chrome-retry1/trace.zip` पर। प्रति-टेस्ट ट्रेस सबसे आसानी से navigate होते हैं। इन्हें retention policy के साथ उपयोग करना सबसे अच्छा है, ताकि सिर्फ़ वही ट्रेस लिखे जाएँ जिनकी आपको ज़रूरत है।

पूरे रन को एक साथ `npx show-trace test-results/` से खोलें। player हर टेस्ट को उसके परिणाम के साथ सूचीबद्ध करता है, failures पहले (देखें [पूरा रन खोलना](/docs/devtools/trace-player#opening-a-whole-run))।

## Retention — `tracePolicy` {#retention--tracepolicy}

डिफ़ॉल्ट रूप से हर ट्रेस रखा जाता है (`'on'`)। सिर्फ़ काम के ट्रेस रखने के लिए policy सेट करें। यह `traceGranularity: 'test'` के साथ आदर्श है:

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure' // डिफ़ॉल्ट: 'on'
}
```

| Policy | ट्रेस तब रखा जाता है जब… |
|---|---|
| `'on'` (डिफ़ॉल्ट) | हमेशा, हर ट्रेस लिखा जाता है। |
| `'retain-on-failure'` | टेस्ट का **अंतिम** प्रयास fail हुआ। Fail-फिर-pass वाला retry क्रम `passed` पर ख़त्म होता है, इसलिए उसे *नहीं* रखा जाता। इससे आख़िरकार हरे हो गए flaky टेस्ट के ट्रेस बेवजह जमा नहीं होते। |
| `'retain-on-first-failure'` | **प्रयास 0** fail हुआ, भले ही बाद का कोई retry pass हुआ हो। |
| `'on-first-retry'` | टेस्ट कम से कम एक बार retry हुआ (प्रयास 1 मौजूद है)। |
| `'on-all-retries'` | कोई भी retry किया गया प्रयास (प्रयास ≥ 1) मौजूद है। |
| `'retain-on-failure-and-retries'` | अंतिम प्रयास fail हुआ **या** टेस्ट retry हुआ। |

जिस हिस्से को न रखने का निर्णय होता है, वह कभी disk पर नहीं लिखा जाता।

Retry-aware policies एक प्रति-प्रयास **outcome ledger** पर आधारित हैं। एडैप्टर इसे हर retry-stable test id के लिए रखता है, ताकि `retain-on-failure` और `retain-on-first-failure` सही प्रयास का मूल्यांकन करें। जहाँ runner प्रति-प्रयास retry जानकारी नहीं देता, वहाँ `retain-on-failure` के अलावा हर policy `retain-on-failure` में बदल जाती है। जिस रन में कोई outcome दर्ज नहीं हुआ (जैसे एक साधारण standalone script), वह **open** fail होता है: ज़रूरी ट्रेस खोने का जोखिम लेने की बजाय ट्रेस रख लिया जाता है।

> Retry-aware retention **WebdriverIO** (mocha / cucumber) और **Selenium** (mocha) के लिए end-to-end सत्यापित है। **Nightwatch** में `retain-on-failure` काम करता है, लेकिन बाकी retry-aware policies उसी में बदल जाती हैं। वजह यह है कि Nightwatch का `--retries` किसी testcase को आंतरिक रूप से फिर चलाता है और प्रति-टेस्ट hooks दोबारा नहीं चलाता। WDIO का cross-process `specFileRetries` भी (प्रति-worker) ledger के दायरे से बाहर है। विवरण के लिए [Nightwatch एडैप्टर पेज](/docs/devtools/nightwatch#trace-mode) देखें।

## Dense filmstrip — `filmstrip` {#dense-filmstrip--filmstrip}

**डिफ़ॉल्ट रूप से** ट्रेस एक **dense, निरंतर** screencast रिकॉर्ड करता है, ताकि player में scrub करते समय playback एक frame से दूसरे पर कूदने की बजाय smooth चले। Dense frames प्रति-action frames (जिनमें DOM snapshots होते हैं) के साथ रहते हैं। हर action के लिए सिर्फ़ एक frame रिकॉर्ड करने के लिए `filmstrip: false` सेट करें। इससे ट्रेस छोटा होता है और कोई निरंतर recorder नहीं चलता:

```ts
{
  mode: 'trace',
  filmstrip: false // opt out — हर action के लिए एक frame (डिफ़ॉल्ट true है)
}
```

- Dense frames प्रति-action frames (जिनमें DOM snapshots होते हैं) के **साथ** जोड़े जाते हैं, इसलिए कोई DOM डेटा नहीं खोता। Dense frames मौजूद होने पर scrubbing के लिए वे sparse प्रति-action filmstrip की जगह ले लेते हैं।
- Export के समय frames छाँटे जाते हैं (कम से कम 100 ms के अंतर पर) और content-addressed होते हैं, इसलिए एक जैसे frames (जैसे static wait) एक ही resource में समा जाते हैं। Live session buffer की सीमा `screencast.maxBufferFrames` (डिफ़ॉल्ट 2000) से तय होती है।
- रिकॉर्डिंग screencast recorder से होती है: Chrome/Chromium पर CDP push, बाकी जगह screenshot polling। गैर-Chrome browsers पर polling कई `takeScreenshot` commands भेजती है। इसलिए इसे अपने reporter के step-silencing विकल्प के साथ उपयोग करें (देखें [Allure Integration](/docs/devtools/allure))।
- Polling recorder तब एक tick छोड़ देता है जब कोई command या प्रति-action capture driver को पकड़े हो, ताकि उसके polls टेस्ट के आगे queue न हों। सबसे नया frame तीन intervals पुराना हो जाने पर वह फिर भी poll करता है, इसलिए सबसे लंबा अंतराल लगभग तीन intervals और एक screenshot का होता है। हालाँकि click, typing या capture के दौरान ऐसा कभी नहीं होता। हर प्रति-action capture का screenshot एक frame के रूप में रखा जाता है।
- Python एडैप्टर में कोई polling recorder नहीं है। Pushed screencast के बिना (native app, Safari, Firefox) उसकी filmstrip इन frames से बनती है:
  - कैप्चर किए गए commands के screenshots
  - `WebDriverWait` द्वारा चलाए गए हर उस command के लिए एक frame जो return होता है
  - किसी भी अन्य read के लिए एक frame, अधिकतम हर 200 ms पर
  - अंतिम frame के रूप में end-of-test capture

`filmstrip` तीनों एडैप्टरों (WebdriverIO / Selenium / Nightwatch) पर उपलब्ध है।

## Stylesheets और fonts: `traceResources` {#stylesheets-and-fonts-traceresources}

डिफ़ॉल्ट रूप से ट्रेस अपने पेजों द्वारा उपयोग की गई stylesheets और fonts को स्टोर करता है। Player पेज को replay करते समय इन्हें टेस्ट की जा रही साइट से लोड करने की बजाय archive से लेता है। इसलिए साइट बदलने के बाद भी, और उस viewer के लिए भी जो साइट तक नहीं पहुँच सकता, replay किया गया पेज वैसा ही render होता है। Images अब भी साइट से लोड होती हैं।

```ts
{
  mode: 'trace',
  traceResources: 'none' // 'styles' (डिफ़ॉल्ट) | 'none'
}
```

- **`'styles'`** (डिफ़ॉल्ट): हर archive के पेज जिन stylesheets और fonts को reference करते हैं, उन्हें content hash के आधार पर एक-एक बार स्टोर करता है। सीमा प्रति resource 1 MiB और प्रति archive 8 MiB है। सीमा से बड़ा resource साइट से replay होता है।
- **`'none'`**: कुछ भी स्टोर नहीं करता, और replay किया गया पेज चलते समय अपनी stylesheets और fonts साइट से लोड करता है।

Page collector हर resource को browser के HTTP cache से दोबारा पढ़ता है। Cross-origin resources वह सिर्फ़ तभी पढ़ता है जब साइट CORS की अनुमति देती हो। जिस same-origin stylesheet को वह दोबारा नहीं पढ़ पाता, उसके लिए वह उसके parsed rules का उपयोग करता है। ट्रेस इन reads को अपनी network rows से बाहर रखता है। Live मोड कुछ भी दोबारा नहीं पढ़ता।

Python एडैप्टर भी इन्हें स्टोर करता है। इसे बंद करने के तरीके:

- `--devtools-trace-resources none`
- ini key `devtools_trace_resources = none`
- `DEVTOOLS_TRACE_RESOURCES=none`
- `enable(trace_resources="none")`

इसके लिए backend कम से कम एडैप्टर के pinned version जितना नया होना चाहिए। पुराना backend कुछ भी स्टोर नहीं करता।

यह किन चीज़ों को कवर नहीं करता:

- Images, media, और tracking hosts की stylesheets या fonts हमेशा साइट से replay होते हैं। यही उन resources पर लागू होता है जो आकार की सीमा से बड़े हों, या उस cross-origin stylesheet पर जिसका server कोई CORS headers नहीं भेजता।
- Collector के reads टेस्ट हो रहे पेज के अंदर होते हैं, इसलिए पेज उन्हें देख सकता है। वे पेज के अपने `PerformanceObserver` और Resource Timing buffer में दिखते हैं, इसलिए कोई real-user-monitoring script उन्हें report कर सकती है। Service worker भी उन्हें किसी भी अन्य fetch की तरह जवाब देता है।
- अगर server किसी cross-origin read को CORS के कारण मना करता है, तो browser पेज console में एक CORS error log करता है, जिसे ट्रेस रिकॉर्ड करता है।
- कोई network row तभी हटाई जाती है जब वह निश्चित रूप से read हो। Browser के अपने start time के बिना वाली row, या जिसे browser ने stylesheet या font load के रूप में चिह्नित किया हो, बनी रहती है। इसलिए कभी-कभी कोई read दूसरी row के रूप में दिख सकता है।
- Native app में कोई document नहीं होता, इसलिए कुछ भी स्टोर नहीं होता।

## प्रति-टेस्ट screenshot और video — `screenshot` / `video` {#per-test-screenshot--video--screenshot--video}

`traceGranularity: 'test'` पर हर टेस्ट एक standalone screenshot और/या एक प्रति-टेस्ट video slice भी बना सकता है। यह failure पर screenshot/video लेने के जाने-पहचाने तरीके जैसा ही है:

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  screenshot: 'only-on-failure', // 'off' (डिफ़ॉल्ट) | 'on' | 'only-on-failure'
  video: 'retain-on-failure'     // 'off' (डिफ़ॉल्ट) | कोई भी tracePolicy मान
}
```

| विकल्प | मान | व्यवहार |
|---|---|---|
| `screenshot` | `'off'` (डिफ़ॉल्ट) · `'on'` · `'only-on-failure'` | `'on'` हर टेस्ट के बाद capture करता है; `'only-on-failure'` सिर्फ़ fail होने वाले टेस्ट के बाद। PNG। |
| `video` | `'off'` (डिफ़ॉल्ट) · कोई भी `tracePolicy` मान | Screencast को लगातार रिकॉर्ड करता है और हर टेस्ट का slice `tracePolicy` वाले retention नियमों के अनुसार रखता है। WebM; encoding के लिए `PATH` पर `ffmpeg` चाहिए। `off` के अलावा कोई मान सेट करने पर recorder अपने-आप शुरू हो जाता है, इसके लिए `filmstrip` या `screencast.enabled` की ज़रूरत नहीं है। |

दोनों सिर्फ़ trace मोड + `traceGranularity: 'test'` में काम करते हैं, क्योंकि ये प्रति-टेस्ट दायरे से जुड़ते हैं। इससे बड़ी granularities पर ये कुछ नहीं करते।

- **WebdriverIO**: `screenshot` / `video` service विकल्प हैं। `@wdio/allure-reporter` मौजूद होने पर ये Allure में inline attach होते हैं।
- **Selenium**: इसके `DevToolsOptions` पर यही विकल्प हैं। Allure runner adapter सक्रिय होने पर ये `allure-js-commons` के ज़रिए Allure में inline attach होते हैं।
- **Nightwatch**: **सिर्फ़ produce करता है**। फ़ाइलें ट्रेस output dir में लिखी जाती हैं (और manifest में सूचीबद्ध होती हैं), लेकिन Allure में inline attach नहीं होतीं, क्योंकि Nightwatch के पास कोई live Allure attach API नहीं है। देखें [ट्रेस मोड की सीमाएँ](/docs/devtools/limitations)।

> `screencast.enabled` अलग है: यह **live-मोड** की निरंतर `.webm` रिकॉर्डिंग है और trace मोड में अनदेखा किया जाता है। Trace मोड में `filmstrip` (ट्रेस में dense frames) या प्रति-टेस्ट `video` का उपयोग करें। Screencast tuning फ़ील्ड (`quality`, `maxWidth`, `pollIntervalMs`, …) अब भी उसी recorder पर लागू होते हैं जो चल रहा हो।

## Artifacts manifest — `emitArtifactsManifest` {#artifacts-manifest--emitartifactsmanifest}

यह ट्रेस के बगल में एक `devtools-artifacts-<sessionId>.json` लिखता है। यह एक सामान्य index है जिसे reporters और CI बनाए गए आर्टिफ़ैक्ट खोजने के लिए पढ़ते हैं: हर ट्रेस / screenshot / video, और हर टेस्ट की स्थिति।

```ts
{
  mode: 'trace',
  emitArtifactsManifest: true // डिफ़ॉल्ट: बंद; Allure मिलने पर अपने-आप चालू
}
```

- **डिफ़ॉल्ट रूप से बंद।** Allure reporter मिलने पर यह **अपने-आप सक्षम** हो जाता है। यह reporter config में WebdriverIO का `@wdio/allure-reporter`, या एक सक्रिय Selenium `allure-js-commons` runtime हो सकता है।
- **Nightwatch में यह opt-in है।** Nightwatch में auto-detect करने के लिए कोई live Allure संकेत नहीं है (`nightwatch-allure` बाद में चलता है), इसलिए यह कभी अपने-आप सक्षम नहीं होता। Manifest चाहिए तो इसे स्पष्ट रूप से सेट करें।

Manifest के फ़ॉर्मैट से जुड़ी बातें:

- फ़ॉर्मैट version 2 है (`manifestVersion: 2`)।
- आर्टिफ़ैक्ट पाथ manifest की डायरेक्टरी के सापेक्ष होते हैं, इसलिए डायरेक्टरी को कहीं और ले जाया जा सकता है। किसी दूसरे Windows drive का पाथ absolute ही रहता है।
- जिस प्रयास ने टेस्ट का परिणाम तय किया, उसमें `final: true` होता है।
- रन की working directory के अंदर का `specFile` उसके सापेक्ष स्टोर होता है। उसके बाहर का `specFile` वैसे ही रहता है जैसा एडैप्टर ने report किया, इसलिए वह absolute भी हो सकता है।
- `TRACEPARENT` के बिना, एक टेस्ट के सभी प्रयास एक ही trace id साझा करते हैं, जो `DEVTOOLS_RUN_ID` और टेस्ट के uid से बनता है।

फ़ील्ड-स्तर का reference: [`artifacts-manifest.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/artifacts-manifest.ts)।

## Assertions — `captureAssertions` {#assertions--captureassertions}

Assertions ट्रेस में पूर्ण action rows के रूप में दिखती हैं। यह डिफ़ॉल्ट रूप से चालू है; बंद करने के लिए `captureAssertions: false` सेट करें।

- **`node:assert`**: तीनों JavaScript एडैप्टरों में `assert.<method>` rows के रूप में कैप्चर होता है। Python एडैप्टर Python के अपने `assert` statement को इसी तरह कैप्चर करता है; देखें [Selenium → Assertions](/docs/devtools/selenium#assertions) का Python टैब।
- **WebdriverIO `expect`**: पास *और* fail दोनों तरह के `expect(...)` matchers (`expect($el).toHaveText(...)`, `toBeExisting()`, …) `expect.<matcher>` rows के रूप में दिखते हैं। इन rows में अपेक्षित मान, element की source location और एक snapshot होता है। Matcher के आंतरिक polling commands दबा दिए जाते हैं, ताकि सिर्फ़ assertion दिखे। इसके अलावा:
  - किसी सामान्य मान पर `expect` (`expect(text).toContain('x')`) Jest से bundled matcher चलाता है, जो WebdriverIO का कोई भी assertion hook नहीं चलाता। फिर भी यह एक `expect.<matcher>` row बनता है, चाहे pass हो या fail। यह row `expect` call की जगह पर रखी जाती है, और fail होने पर उसमें matcher का message होता है।
  - यह global `expect` और `import { expect } from '@wdio/globals'` दोनों को कवर करता है। `waitUntil` condition के अंदर का `expect` wait की row के नीचे nest होता है, एक ही row के रूप में जिसे हर poll बदल देता है।
  - अपने विकल्पों के साथ दिया गया element या browser matcher, जैसे `toHaveText('x', { wait: 0 })`, expect-webdriverio 8.1.0 तक कोई hook नहीं चलाता। फिर भी यह अपने द्वारा किए गए read में एक `expect.<matcher>` row के रूप में समा जाता है।
- **Nightwatch `browser.assert.*` / `browser.verify.*`**: native assertions `assert.<m>` / `verify.<m>` rows के रूप में दिखती हैं।

पास होने वाली assertions हरे रंग में दिखती हैं, और fail होने वाली error message के साथ लाल रंग में।

Assertion row उस element का नाम बताती है जिसके बारे में वह है, इसलिए उसे चुनने पर snapshot में वह element box हो जाता है। `node:assert` call (या Python `assert`) elements की बजाय मान लेता है, इसलिए उसका element वहाँ से आता है जहाँ से assert किया गया मान पढ़ा गया था:

- `assert.equal(await heading.getText(), 'Secure Area')` `heading` के selector का नाम बताता है। किसी भी अन्य element read से आए मान पर भी यही लागू होता है, `getHTML` और `getComputedRole` सहित।
- सिर्फ़ उसी टेस्ट (या Cucumber scenario) में पहले किया गया read गिना जाता है।
- Element की बजाय सीधे पेज से पढ़ा गया मान, जैसे title या URL, किसी element का नाम नहीं बताता, भले ही किसी element का text वही हो। उदाहरण के लिए `assert.notEqual(await browser.getTitle(), 'Secure Area')` कुछ भी box नहीं करता।

WebdriverIO का `browser.getTitle()` अपनी अलग `Page.getTitle` row है, और `expect(browser).toHaveTitle(...)` उस read में एक `expect.toHaveTitle` row के रूप में समा जाता है।

## Capture की लागत मापना {#measuring-capture-cost}

Trace-मोड रन live रन से धीमा होता है, क्योंकि हर कैप्चर किए गए action के लिए एडैप्टर driver के ज़रिए पेज पढ़ता है: url, title, accessibility tree, element सूची और एक screenshot। Native app में इनमें से कोई page read नहीं होता। उसका capture एक screenshot और page source होता है, और element सूची तथा accessibility tree page source से ही बनते हैं। Page source सबसे महँगा हिस्सा है: Android capture का लगभग आधा, और iOS capture का ज़्यादातर हिस्सा। यह समय कहाँ जाता है, यह देखने के लिए trace-मोड रन पर `DEVTOOLS_CAPTURE_TIMING=1` सेट करें:

```sh
DEVTOOLS_CAPTURE_TIMING=1 npx wdio run wdio.conf.ts
```

ट्रेस लिखे जाने पर रन stderr पर एक table प्रिंट करता है। इसमें हर read की गिनती, कुल समय, median, p95 और max होते हैं, और यह भी कि रन के wall time का कितना हिस्सा capture में गया। रन raw records को ट्रेस के बगल में `capture-timing-<pid>.ndjson` में जोड़ता है, प्रति capture एक पंक्ति (हर worker process के लिए एक फ़ाइल)। हर record command का नाम और capture का कारण बताता है:

- `action`: user command के लिए
- `wait-poll`: wait द्वारा चलाए गए command के लिए
- `matcher-poll`: WebdriverIO `expect` matcher के polling के दौरान लिए गए capture के लिए
- `final`: आख़िरी action के परिणाम के WebdriverIO capture के लिए

एडैप्टर के अनुसार मापने का तरीका:

- JavaScript एडैप्टर एक capture के सभी reads एक साथ भेजते हैं और driver उन्हें क्रम से पूरा करता है। इसलिए किसी read के भेजे जाने से पूरे होने तक के समय में उससे पहले के reads के पीछे इंतज़ार भी शामिल होता है। `svc` columns उस इंतज़ार को घटाकर read की अपनी लागत देते हैं। `process` वह in-process चरण है जो reads को snapshot में बदलता है, और `capture` पूरा capture है।
- CDP screencast न होने पर (Safari, Appium) [`filmstrip`](#dense-filmstrip--filmstrip) recorder हर 200 ms पर एक screenshot poll करता है और captures के साथ driver साझा करता है। आख़िर में एक `filmstrip recorder:` पंक्ति ये बातें बताती है:
  - लिए गए screenshots की गिनती और उनके भेजे जाने से पूरे होने तक का समय
  - छोड़े गए ticks और उनकी वजह: `driver busy` (किसी command या capture ने driver पकड़ रखा था), `fresh frame` (एक interval से कम पहले लिया गया capture का screenshot पहले से frame है), `shot in flight` (उसके पिछले screenshot का जवाब अभी नहीं आया था)
  - कितने प्रति-action capture screenshots frames के रूप में रखे गए

  CDP push मोड कोई screenshot नहीं लेता और कोई पंक्ति प्रिंट नहीं करता।
- Python एडैप्टर एक बार में एक चीज़ पढ़ता है और screenshot तथा दो page reads का समय उसी record फ़ॉर्मैट में मापता है। यह सिर्फ़ capture लेने वाले commands का समय मापता है। Native app पर यह screenshot और page source पढ़ता है, और सिर्फ़ filmstrip वाले frame का समय नहीं मापा जाता।

यह variable सिर्फ़ मापता है: कुछ भी अलग तरीके से कैप्चर नहीं होता। इसे सेट न करने पर कुछ भी मापा या लिखा नहीं जाता। यह हर एडैप्टर पर एक जैसा काम करता है।

## मोबाइल टेस्टिंग {#mobile-testing}

Appium sessions live और trace दोनों मोड में कैप्चर होते हैं। इनके बीच अंतर device से नहीं, बल्कि capabilities में मौजूद **browser name** से तय होता है:

- **Mobile web** (Android पर Chrome, iOS पर Safari): desktop जैसी ही DOM-आधारित snapshot पाइपलाइन।
- **Native app** (`browserName` नहीं): पेज में inject होने वाली DOM scripts बंद रहती हैं, और उनकी जगह Appium XML tree snapshot serializer को डेटा देता है।
- **Hybrid app**: सिर्फ़ WebdriverIO session के साथ उसके webview में जाता है। बाकी एडैप्टर startup capabilities से तय करते हैं।

ट्रेस का `context-options` platform, model और OS version रिकॉर्ड करता है, ताकि viewer frames को सही label दे। उदाहरण `pnpm demo:wdio:mobile` से चलाएँ (साथ ही `:selenium:mobile`, `:nightwatch:mobile`, `:python:mobile`)। पूरे reference के लिए **[Mobile Testing](/docs/devtools/mobile)** देखें।

## आर्टिफ़ैक्ट देखना {#viewing-the-artifact}

ट्रेस को फ़र्स्ट-पार्टी **[Trace Player](/docs/devtools/trace-player)** में खोलें। यह एक समर्पित read-only player मोड में WebdriverIO DevTools UI है:

```sh
show-trace trace-<sessionId>.zip          # install के बाद bin PATH पर होता है
npx show-trace trace-<sessionId>.zip      # या npx के ज़रिए
npx show-trace test-results/              # किसी फ़ोल्डर के सभी zip, टेस्ट के अनुसार सूचीबद्ध
```

Player आपको ये सुविधाएँ देता है:

- DOM time-travel
- A11y टैब और pick-locator overlay
- Copy-for-LLM के साथ Transcript टैब
- Errors / Console / Network / Source dock टैब
- scrub की जा सकने वाली timeline

वही portable `.zip` अन्य standalone trace viewers में और Allure report के embedded viewer के अंदर भी खुलता है। पूरे walkthrough, सुविधाओं और keyboard shortcuts के लिए **[Trace Player](/docs/devtools/trace-player)** पेज देखें।

बिना कुछ install किए ट्रेस खोलने, या उसका link साझा करने के लिए [trace.webdriver.io](https://trace.webdriver.io) पर [hosted player](/docs/devtools/trace-player#hosted-player) का उपयोग करें। यह zip को आपके browser टैब में ही parse करता है और कुछ भी upload नहीं करता। यह `?trace=<url>` से किसी URL का zip खोलता है, और एक [link](/docs/devtools/trace-player#links) यह बता सकता है कि कौन-सा action और टैब खुलना चाहिए।

## A11y टैब में locators {#locators-in-the-a11y-tab}

हर एडैप्टर के साथ आने वाला `show-trace` bin उसी archive को DevTools player में खोलता है। Player में एक अतिरिक्त **A11y टैब** होता है: हर action पर कैप्चर किया गया accessibility tree, जहाँ किसी row पर क्लिक करने से उस element का locator कॉपी हो जाता है।

ये locators रिकॉर्ड करने वाले runner की अपनी शैली में लिखे जाते हैं, इसलिए ये ट्रेस बनाने वाले फ़्रेमवर्क में सीधे paste किए जा सकते हैं:

- **WebdriverIO**: सिर्फ़ text से पहचाना जाने वाला element `a*=Logout` होता है।
- **Selenium**: वही element `//a[contains(., "Logout")]` होता है, जिसके caption में उसे resolve करने वाली call `By.xpath()` होती है।
- **Nightwatch**: `button[type="submit"]` जैसे native CSS locator को प्राथमिकता देता है, क्योंकि यही एकमात्र runner है जो default CSS strategy के तहत साधारण selector string पढ़ता है। यह XPath (caption `useXpath()` / `locateStrategy: 'xpath'`) का उपयोग सिर्फ़ तब करता है जब कोई unique CSS locator मौजूद न हो।

बाकी हर locator portable CSS है।

LLM / एजेंट के उपयोग के लिए `transcript.md` सीधे पढ़ें। यह actions का selectors और values के साथ एक संक्षिप्त Markdown रूप है।

## और जानें {#learn-more}

- **[Trace Player](/docs/devtools/trace-player)**: पूरा `show-trace` player walkthrough, सुविधाएँ और keyboard shortcuts।
- **[Allure Integration](/docs/devtools/allure)**: trace / screenshot / video आर्टिफ़ैक्ट Allure report से कैसे जुड़ते हैं।
- **[Cross-Framework Support](/docs/devtools/cross-framework)**: प्रति-एडैप्टर क्षमता matrix (WebdriverIO / Selenium / Nightwatch)।
- **[ट्रेस मोड की सीमाएँ](/docs/devtools/limitations)**: ट्रेस मोड क्या छोड़ देता है और प्रति-एडैप्टर ज्ञात कमियाँ।
- **[Configuration Reference](/docs/devtools/reference)**: हर विकल्प एक नज़र में।