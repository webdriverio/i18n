---
id: wdio
title: WebDriverIO DevTools
description: "DOM रीप्ले, स्क्रीनशॉट, नेटवर्क और कंसोल कैप्चर तथा स्क्रीनकास्ट के साथ टेस्ट डीबग करने के लिए WebdriverIO DevTools सर्विस इंस्टॉल और कॉन्फ़िगर करें।"
---

WebdriverIO टेस्ट डीबग करने के लिए एक WebdriverIO सर्विस। यह एक लाइव डैशबोर्ड और रीप्ले की जा सकने वाली ट्रेस फ़ाइलें देती है, जिनमें हर स्टेप का स्क्रीनशॉट होता है। ब्राउज़र में इनके साथ DOM, नेटवर्क अनुरोध और कंसोल भी होते हैं, और नेटिव Appium ऐप्स में एलिमेंट ट्री। यह हर सेशन का स्क्रीनकास्ट भी रिकॉर्ड करती है और डैशबोर्ड से किसी एक टेस्ट को दोबारा चला सकती है।

## इंस्टॉलेशन {#installation}

```sh
npm install @wdio/devtools-service --save-dev
```

इसके लिए Node.js 22.23.4+, 24.22.1+ या 26.15.1+ और WebdriverIO v9 आवश्यक है।

## उपयोग {#usage}

### टेस्ट रनर {#test-runner}

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

### स्टैंडअलोन {#standalone}

```ts
import { remote } from 'webdriverio'
import { setupForDevtools } from '@wdio/devtools-service'

const browser = await remote(setupForDevtools({
  capabilities: { browserName: 'chrome' }
}))
await browser.url('https://example.com')
await browser.deleteSession()
```

इसके लिए WebDriver BiDi वाला ब्राउज़र सेशन आवश्यक है (Chrome 114+, Firefox 130+)। WebdriverIO इसे अपने-आप सक्षम कर देता है। Appium सेशन में वह पेज कैप्चर नहीं होता जिसे BiDi की ज़रूरत होती है। Appium capability ब्लॉक में `'wdio:enforceWebDriverClassic': true` सेट करें (देखें [मोबाइल टेस्टिंग](/docs/devtools/mobile))।

## सर्विस विकल्प {#service-options}

```ts
services: [['devtools', options]]
```

| विकल्प | प्रकार | डिफ़ॉल्ट | विवरण |
|---|---|---|---|
| `port` | `number` | `3000` (यदि यह व्यस्त हो तो कोई खाली पोर्ट उपयोग होता है) | वह पोर्ट जिस पर DevTools UI सर्वर सुनता है |
| `hostname` | `string` | `'localhost'` | वह होस्टनेम जिससे DevTools UI सर्वर बाइंड होता है |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600x1200 | DevTools UI विंडो खोलने के लिए उपयोग की जाने वाली capabilities |
| `warmReruns` | `boolean` | `true` | डैशबोर्ड के रीरन को हर spec फ़ाइल के लिए खुले रखे गए ब्राउज़र सेशन में चलाता है ([देखें इंटरैक्टिव टेस्ट रीरनिंग](/docs/devtools/wdio/interactive-test-rerunning)) |
| `screencast` | `ScreencastOptions` | - | सेशन वीडियो रिकॉर्डिंग ([देखें स्क्रीनकास्ट](/docs/devtools/wdio/screencast)) |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` DevTools UI खोलता है। `trace` UI नहीं खोलता और उसकी जगह एक पोर्टेबल आर्टिफ़ैक्ट लिखता है। [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) OpenTelemetry पुश के लिए केवल आर्टिफ़ैक्ट्स मैनिफ़ेस्ट लिखता है ([देखें ट्रेस मोड](/docs/devtools/wdio/trace-mode)) |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | ट्रेस आर्टिफ़ैक्ट का लेआउट: एकल आर्काइव या अनपैक की गई डायरेक्टरी। केवल `mode: 'trace'` होने पर लागू होता है |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | प्रति सेशन / spec फ़ाइल / टेस्ट एक ट्रेस। `'test'` हर ट्रेस को `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip` में लिखता है। केवल `mode: 'trace'` होने पर लागू होता है ([देखें ट्रेस मोड](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | कौन-से ट्रेस रखे जाएँ। `traceGranularity: 'test'` के साथ उपयोग होता है। केवल `mode: 'trace'` होने पर लागू होता है |
| `filmstrip` | `boolean` | `true` | प्लेयर में स्मूद, स्क्रब करने योग्य प्लेबैक के लिए ट्रेस के *अंदर* एक सघन, निरंतर स्क्रीनकास्ट फ़िल्मस्ट्रिप रिकॉर्ड करता है। प्रति-एक्शन फ़्रेम के साथ सघन फ़्रेम भी रखे जाते हैं, जिन्हें एक्सपोर्ट के समय छाँटा और content-addressed किया जाता है। यह स्क्रीनकास्ट रिकॉर्डर चलाता है (Chrome पर CDP पुश, अन्य जगह पोलिंग)। जब कोई कमांड या प्रति-एक्शन कैप्चर ड्राइवर को होल्ड किए हो, तो पोलिंग रिकॉर्डर उस टिक को छोड़ देता है। सबसे नया फ़्रेम तीन इंटरवल पुराना हो जाने पर यह फिर भी पोल करता है, इसलिए सबसे लंबा अंतराल लगभग तीन इंटरवल और एक स्क्रीनशॉट के बराबर होता है। यह क्लिक, टाइपिंग या कैप्चर के दौरान कभी पोल नहीं करता। यह हर प्रति-एक्शन कैप्चर के स्क्रीनशॉट को फ़्रेम के रूप में रखता है, ताकि इसके पोल टेस्ट से आगे कतार में न लगें। केवल `mode: 'trace'` होने पर लागू होता है |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | पेजों द्वारा उपयोग की गई स्टाइलशीट और फ़ॉन्ट संग्रहीत करता है, ताकि प्लेयर उन्हें साइट के बजाय आर्काइव से रीप्ले करे। `'none'` कुछ भी संग्रहीत नहीं करता। इमेज हमेशा साइट से ही रीप्ले होती हैं। केवल `mode: 'trace'` होने पर लागू होता है ([देखें ट्रेस मोड](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | प्रति-टेस्ट स्क्रीनशॉट, जो Allure में इनलाइन संलग्न होता है (`image/png`)। इसके लिए `mode: 'trace'` + `traceGranularity: 'test'` आवश्यक है |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | प्रति-टेस्ट स्क्रीनकास्ट वीडियो, जो दी गई पॉलिसी के अनुसार रखा जाता है और Allure में इनलाइन संलग्न होता है (`video/webm`)। इसके लिए `mode: 'trace'` + `traceGranularity: 'test'` आवश्यक है |
| `emitArtifactsManifest` | `boolean` | `false` | `devtools-artifacts-<sessionId>.json` लिखता है। यह रिपोर्टर/CI के लिए हर उत्पन्न आर्टिफ़ैक्ट और हर टेस्ट की स्थिति का एक सामान्य इंडेक्स है। कॉन्फ़िग में `@wdio/allure-reporter` होने पर यह अपने-आप सक्षम हो जाता है, और `otel` इसे ज़बरदस्ती चालू करता है। लाइव मोड में इसे अनदेखा किया जाता है। टेलीमेट्री मोड इसे हमेशा लिखता है |
| `captureAssertions` | `boolean` | `true` | असर्शन को ट्रेस एक्शन पंक्तियों के रूप में कैप्चर करता है: `node:assert` और पास/फ़ेल होने वाले `expect(...)` मैचर। इसे बंद करने के लिए `false` सेट करें |
| `recordOrder` | `boolean` | `false` | यह रिकॉर्ड करता है कि हर पेज ने अपने `fetch`/XHR उत्तर, टाइमर, एनिमेशन फ़्रेम और इनपुट इवेंट किस क्रम में देखे, और उस क्रम में हर कमांड कहाँ आई (प्रति कमांड एक अतिरिक्त पेज कॉल)। यह जानकारी संरक्षित टेस्ट और ट्रेस फ़ाइलों में रखी जाती है। फिर Replay network उसी क्रम में रीप्ले करता है ([देखें पेज इवेंट्स का क्रम रिकॉर्ड करना](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)) |
| `maskInputs` | `boolean` | `true` | रीप्ले किए गए पेज में पासवर्ड फ़ील्ड के मान को `••••` से बदलता है। यह उन फ़ील्ड में टाइप की गई सामग्री और `Authorization`, `Proxy-Authorization`, `Cookie` तथा `Set-Cookie` हेडर के मानों को भी छिपाता है। यह कमांड पंक्तियों, नेटवर्क, कंसोल और ट्रेस पर लागू होता है, लाइव और ट्रेस दोनों मोड में। `false` दोनों को बंद कर देता है ([देखें पासवर्ड मास्किंग](/docs/devtools/dashboard#password-masking) और [सीक्रेट रिडैक्शन](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | रीप्ले किए गए पेज में उन सभी एलिमेंट का टेक्स्ट और मान भी मास्क करता है जिनसे ये CSS सेलेक्टर मेल खाते हैं। उनके अंदर की हर चीज़ भी मास्क होती है |
| `secrets` | `Array<string \| { env: string }>` | `[]` | ऐसे मान जिन्हें डैशबोर्ड और ट्रेस को मिलने वाली हर चीज़ में `••••` से बदला जाता है: कमांड पंक्तियाँ, कंसोल, नेटवर्क, DOM और सोर्स। यह `maskInputs` द्वारा छिपाए गए टाइप किए गए पासवर्ड के अतिरिक्त है। `{ env: 'NAME' }` शुरुआत में उस वेरिएबल से मान पढ़ता है। 4 अक्षरों से छोटे मान को चेतावनी के साथ अनदेखा किया जाता है ([देखें सीक्रेट रिडैक्शन](/docs/devtools/dashboard#secret-redaction)) |
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | ट्रेस और टेलीमेट्री मोड के लिए। लाइव मोड में इसे चेतावनी के साथ अनदेखा किया जाता है। रन के अंत में यह इस रन के मैनिफ़ेस्ट को वैकल्पिक peer `@wdio/opentelemetry` के ज़रिए OpenTelemetry पर पुश करता है। `pushTimeoutMs` बताता है कि रन पुश के लिए कितनी देर प्रतीक्षा करेगा (डिफ़ॉल्ट `30000`)। देखें [OpenTelemetry](/docs/devtools/opentelemetry)। |

## टेस्ट ट्री {#test-tree}

साइडबार हर spec के सूट और टेस्ट को चलते समय सूचीबद्ध करता है (Cucumber में हर फ़ीचर के सिनेरियो और स्टेप)। यह WebdriverIO 9 और 10 पर एक जैसा काम करता है।

- **रीट्राई।** रीट्राई किया गया टेस्ट एक ही पंक्ति में दिखता है। अगला प्रयास विफल प्रयास की जगह ले लेता है, और पंक्ति अंतिम प्रयास का परिणाम और उसकी रीट्राई संख्या दिखाती है। `cucumberOpts.retry` से रीट्राई किए गए Cucumber सिनेरियो के लिए यह संख्या सिनेरियो पर दिखती है। विफल प्रयास फिर भी रिकॉर्ड होता है, इसलिए रीट्राई को ध्यान में रखने वाले `tracePolicy` मान उसे देख पाते हैं।
- **विफल Cucumber हुक।** हुक किसी स्टेप को विफल नहीं करता। इसलिए विफल `BeforeAll` या `AfterAll` उसके फ़ीचर की एक विफल पंक्ति के रूप में दिखता है (`AfterAll` सिनेरियो के नीचे)। विफल `Before` या `After` उसके सिनेरियो की एक विफल पंक्ति के रूप में दिखता है, जिसमें हुक की त्रुटि होती है। हर विफल हुक की अपनी अलग पंक्ति होती है। उसका शीर्षक उसी फ़ीचर या सिनेरियो पर उस प्रकार के हुक में उसकी स्थिति से बनता है, चाहे बाकी हुक पास हुए हों या विफल। उदाहरण के लिए, दूसरा `After` हुक `After #2` कहलाता है, भले ही पहला पास हो गया हो। जब रीट्राई किया गया सिनेरियो फिर से चलता है, तो पिछले प्रयास के विफल हुक उस प्रयास के बाकी हिस्से के साथ ट्री से हट जाते हैं। Mocha और Jasmine हुक की रिपोर्टिंग फ़्रेमवर्क पर ही छोड़ी जाती है।

## रनटाइम स्नैपशॉट {#runtime-snapshot}

यह सर्विस एक `browser.getSnapshot()` कमांड जोड़ती है। यह वर्तमान पेज का AI द्वारा पढ़ने योग्य accessibility ट्री (`text`) लौटाती है, साथ ही एक `elements` मैप देती है जो छोटे refs (`e1`, `e2`, …) को सेलेक्टर से जोड़ता है:

```ts
const { text, elements } = await browser.getSnapshot({ inViewportOnly: true })
```

यह लाइव पेज को सीधे पढ़ती है, इसलिए ट्रेस-मोड का कोई अतिरिक्त भार नहीं होता। इसके लोकेटर हमेशा पोर्टेबल CSS / XPath का उपयोग करते हैं। इसलिए इसका टेक्स्ट लोकेटर ट्रेस प्लेयर के A11y टैब में दिखने वाले WebdriverIO-शैली के लोकेटर से अलग हो सकता है।

## शुरुआत करें {#getting-started}

1. अपने WebdriverIO टेस्ट चलाएँ
2. DevTools UI अपने-आप एक बाहरी ब्राउज़र विंडो में खुल जाता है
3. टेस्ट तुरंत चलने लगते हैं और उनका रीयल-टाइम विज़ुअलाइज़ेशन दिखता है
4. लाइव ब्राउज़र प्रीव्यू, टेस्ट की प्रगति और कमांड का निष्पादन देखें
5. प्रारंभिक रन पूरा होने के बाद, अलग-अलग टेस्ट या सूट दोबारा चलाने के लिए प्ले बटन का उपयोग करें
6. चल रहे टेस्ट को किसी भी समय रोकने के लिए स्टॉप बटन पर क्लिक करें
7. वर्कबेंच टैब में एक्शन, मेटाडेटा, कंसोल लॉग और सोर्स कोड देखें

## सुविधाएँ {#features}

WebDriverIO DevTools की सुविधाओं के बारे में विस्तार से जानें:

- **[इंटरैक्टिव टेस्ट रीरनिंग और विज़ुअलाइज़ेशन](/docs/devtools/wdio/interactive-test-rerunning)** - टेस्ट रीरनिंग के साथ रीयल-टाइम ब्राउज़र प्रीव्यू
- **[प्रिज़र्व और रीरन (तुलना)](/docs/devtools/wdio/preserve-and-rerun)** - विफल टेस्ट का स्नैपशॉट लें, उसे दोबारा चलाएँ, और दोनों रन का साथ-साथ अंतर देखें
- **[मल्टी-फ़्रेमवर्क सपोर्ट](/docs/devtools/wdio/multi-framework-support)** - Mocha, Jasmine और Cucumber के साथ काम करता है
- **[कंसोल लॉग](/docs/devtools/wdio/console-logs)** - ब्राउज़र कंसोल आउटपुट कैप्चर करें और उसकी जाँच करें
- **[नेटवर्क लॉग](/docs/devtools/wdio/network-logs)** - API कॉल और नेटवर्क गतिविधि की निगरानी करें
- **[मेटाडेटा](/docs/devtools/wdio/metadata)** - हर ब्राउज़र सेशन की capabilities, एनवायरनमेंट और टाइमिंग
- **[TestLens](/docs/devtools/wdio/testlens)** - इंटेलिजेंट कोड नेविगेशन के साथ सोर्स कोड तक पहुँचें
- **[सेशन स्क्रीनकास्ट](/docs/devtools/wdio/screencast)** - ब्राउज़र सेशन की स्वचालित वीडियो रिकॉर्डिंग
- **[ट्रेस मोड](/docs/devtools/wdio/trace-mode)** - हेडलेस कैप्चर पथ, जो एक पोर्टेबल `trace.zip` आर्टिफ़ैक्ट बनाता है (कोई UI विंडो नहीं)। यह `zip` और `ndjson-directory` आउटपुट फ़ॉर्मेट, प्रति-सेशन/spec/टेस्ट ग्रैन्युलैरिटी, रीट्राई-आधारित रिटेंशन पॉलिसी और वैकल्पिक सघन `filmstrip` को सपोर्ट करता है। इन सभी को first-party `show-trace` प्लेयर में देखा जा सकता है। `DEVTOOLS_CAPTURE_TIMING=1` बताता है कि कैप्चर का समय कहाँ खर्च होता है; देखें [कैप्चर लागत मापना](/docs/devtools/wdio/trace-mode#measuring-capture-cost)

## ट्रेस प्लेयर {#trace-player}

`mode: 'trace'` से रिकॉर्ड किया गया ट्रेस first-party `show-trace` प्लेयर (`npx show-trace path/to/trace.zip`) में खुलता है। इसमें ये सुविधाएँ हैं:

- DOM टाइम-ट्रैवल
- A11y टैब और pick-locator एलिमेंट ओवरले
- Copy-for-LLM के साथ Transcript टैब
- Errors / Console / Network / Source टैब
- स्क्रब करने योग्य टाइमलाइन (सघन फ़िल्मस्ट्रिप, Cucumber Scenario → Step नेस्टिंग)

पूरे वॉकथ्रू और अन्य संगत व्यूअर के लिए **[ट्रेस प्लेयर](/docs/devtools/trace-player)** पेज देखें।

## Allure रिपोर्टिंग {#allure-reporting}

कॉन्फ़िग में `@wdio/allure-reporter` होने पर, ट्रेस-मोड आर्टिफ़ैक्ट अपने-आप Allure रिपोर्ट में संलग्न हो जाते हैं, और `emitArtifactsManifest` अपने-आप सक्षम हो जाता है। इन आर्टिफ़ैक्ट में ट्रेस zip शामिल है, और `traceGranularity: 'test'` पर प्रति-टेस्ट स्क्रीनशॉट और वीडियो भी।

अटैचमेंट के विवरण और रिपोर्टर में स्टेप छिपाने के विकल्पों के लिए **[Allure इंटीग्रेशन](/docs/devtools/allure)** देखें।

## OpenTelemetry {#opentelemetry}

रन समाप्त होने पर हर टेस्ट प्रयास को span के रूप में OpenTelemetry बैकएंड पर पुश करने के लिए `otel` सेट करें। इसके लिए `@wdio/opentelemetry` इंस्टॉल होना चाहिए (एक वैकल्पिक peer)। यह ट्रेस और टेलीमेट्री मोड में काम करता है।

```ts title="wdio.conf.ts"
services: [['devtools', {
    mode: 'trace',
    traceGranularity: 'test',
    otel: { artifactBaseUrl: 'https://bucket.example/traces/run-1', traceZips: true }
}]]
```

कलेक्टर सेटिंग्स, रीप्ले लिंक और CLI की जानकारी [OpenTelemetry](/docs/devtools/opentelemetry) पेज पर है।