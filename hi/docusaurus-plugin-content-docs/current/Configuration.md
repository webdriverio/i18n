---
id: configuration
title: कॉन्फ़िगरेशन
description: "WebDriver, standalone WebdriverIO और WDIO टेस्टरनर के लिए हर कॉन्फ़िगरेशन विकल्प देखें, जिसमें सभी टेस्टरनर हुक्स भी शामिल हैं।"
---

[सेटअप प्रकार](/docs/setuptypes) (जैसे raw protocol bindings का उपयोग, WebdriverIO को standalone पैकेज के रूप में या WDIO टेस्टरनर) के आधार पर, वातावरण को नियंत्रित करने के लिए विकल्पों का अलग-अलग सेट उपलब्ध होता है।

## WebDriver विकल्प {#webdriver-options}

[`webdriver`](https://www.npmjs.com/package/webdriver) प्रोटोकॉल पैकेज का उपयोग करते समय निम्नलिखित विकल्प परिभाषित होते हैं:

### protocol {#protocol}

<Option type="String" default="http">

ड्राइवर सर्वर के साथ संचार करते समय उपयोग किया जाने वाला प्रोटोकॉल।

</Option>

### hostname {#hostname}

<Option type="String" default="0.0.0.0">

आपके ड्राइवर सर्वर का होस्ट।

</Option>

### port {#port}

<Option type="Number" default="undefined">

वह पोर्ट जिस पर आपका ड्राइवर सर्वर चल रहा है।

</Option>

### path {#path}

<Option type="String" default="/">

ड्राइवर सर्वर एंडपॉइंट का पाथ।

</Option>

### queryParams {#queryparams}

<Option type="Object" default="undefined">

Query parameters जो ड्राइवर सर्वर तक भेजे जाते हैं।

</Option>

### user {#user}

<Option type="String" default="undefined">

आपका क्लाउड सेवा यूज़रनेम (केवल [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) या [TestMu AI](https://www.testmuai.com/) खातों के लिए काम करता है)। यदि सेट किया गया है, तो WebdriverIO आपके लिए कनेक्शन विकल्प स्वचालित रूप से सेट कर देगा। यदि आप किसी क्लाउड प्रदाता का उपयोग नहीं करते हैं, तो इसका उपयोग किसी अन्य WebDriver बैकएंड को प्रमाणित करने के लिए किया जा सकता है।

</Option>

### key {#key}

<Option type="String" default="undefined">

आपकी क्लाउड सेवा access key या secret key (केवल [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) या [TestMu AI](https://www.testmuai.com/) खातों के लिए काम करता है)। यदि सेट किया गया है, तो WebdriverIO आपके लिए कनेक्शन विकल्प स्वचालित रूप से सेट कर देगा। यदि आप किसी क्लाउड प्रदाता का उपयोग नहीं करते हैं, तो इसका उपयोग किसी अन्य WebDriver बैकएंड को प्रमाणित करने के लिए किया जा सकता है।

</Option>

### capabilities {#capabilities}

<Option type="Object" default="null">

उन capabilities को परिभाषित करता है जिन्हें आप अपने WebDriver सेशन में चलाना चाहते हैं। अधिक जानकारी के लिए [WebDriver Protocol](https://w3c.github.io/webdriver/#capabilities) देखें।

WebDriver आधारित capabilities के अलावा, आप ब्राउज़र और vendor विशिष्ट विकल्प लागू कर सकते हैं जो रिमोट ब्राउज़र या डिवाइस के गहन कॉन्फ़िगरेशन की अनुमति देते हैं। ये संबंधित vendor डॉक्स में प्रलेखित हैं, जैसे:

- `goog:chromeOptions`: [Google Chrome](https://chromedriver.chromium.org/capabilities#h.p_ID_106) के लिए
- `moz:firefoxOptions`: [Mozilla Firefox](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html) के लिए
- `ms:edgeOptions`: [Microsoft Edge](https://docs.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options#using-the-edgeoptions-class) के लिए
- `sauce:options`: [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#desktop-and-mobile-capabilities-sauce-specific--optional) के लिए
- `bstack:options`: [BrowserStack](https://www.browserstack.com/automate/capabilities?tag=selenium-4#) के लिए
- `selenoid:options`: [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc) के लिए

इसके अतिरिक्त, एक उपयोगी टूल Sauce Labs का [Automated Test Configurator](https://docs.saucelabs.com/basics/platform-configurator/) है, जो आपकी इच्छित capabilities को क्लिक करके यह ऑब्जेक्ट बनाने में आपकी मदद करता है।

</Option>
**उदाहरण:**

```js
{
    browserName: 'chrome', // विकल्प: `chrome`, `edge`, `firefox`, `safari`
    browserVersion: '27.0', // ब्राउज़र संस्करण
    platformName: 'Windows 10' // OS प्लेटफ़ॉर्म
}
```

यदि आप मोबाइल डिवाइस पर वेब या नेटिव टेस्ट चला रहे हैं, तो `capabilities` WebDriver प्रोटोकॉल से भिन्न होती हैं। अधिक जानकारी के लिए [Appium Docs](https://appium.io/docs/en/latest/guides/caps/) देखें।

### logLevel {#loglevel}

<Option type="String" default="info" values="trace | debug | info | warn | error | silent">

लॉगिंग की विस्तार-स्तर (verbosity)।

</Option>

### outputDir {#outputdir}

<Option type="String" default="null">

सभी टेस्टरनर लॉग फ़ाइलों (रिपोर्टर लॉग और `wdio` लॉग सहित) को संग्रहीत करने के लिए डायरेक्टरी। यदि सेट नहीं है, तो सभी लॉग `stdout` पर स्ट्रीम किए जाते हैं। चूंकि अधिकांश रिपोर्टर `stdout` पर लॉग करने के लिए बनाए गए हैं, इसलिए इस विकल्प का उपयोग केवल उन विशिष्ट रिपोर्टरों के लिए करने की अनुशंसा की जाती है जहां रिपोर्ट को फ़ाइल में डालना अधिक समझदारी भरा हो (उदाहरण के लिए `junit` रिपोर्टर)।

standalone मोड में चलाते समय, WebdriverIO द्वारा उत्पन्न एकमात्र लॉग `wdio` लॉग होगा।

</Option>

### connectionRetryTimeout {#connectionretrytimeout}

<Option type="Number" default="120000">

किसी ड्राइवर या ग्रिड के लिए किसी भी WebDriver अनुरोध का टाइमआउट।

</Option>

### connectionRetryCount {#connectionretrycount}

<Option type="Number" default="3">

WebDriver सर्वर पर अनुरोधों के पुनः प्रयासों की अधिकतम संख्या। नेटवर्क विफलताओं, पुनः प्रयास योग्य HTTP स्टेटस कोड और `unknown error` पर पुनः प्रयास किया जाता है। अधिकांश सही ढंग से बनी W3C त्रुटियों, जैसे `session not created` या `timeout`, पर पुनः प्रयास नहीं किया जाता।

</Option>

### bidiResponseTimeout {#bidiresponsetimeout}

<Option type="Number" default="180000">

किसी WebDriver Bidi कमांड को ब्राउज़र से प्रतिक्रिया प्राप्त करने के लिए टाइमआउट (ms में)। यदि आप ऐसे कमांड चलाते हैं, जैसे [`execute`](/docs/api/browser/execute), जिन्हें पूरा होने में वास्तव में डिफ़ॉल्ट से अधिक समय लगता है, तो इसे बढ़ाएं, अन्यथा WebdriverIO ब्राउज़र के काम पूरा करने से पहले ही प्रतीक्षा करना छोड़ देता है।

`execute` सेशन के `script` टाइमआउट (डिफ़ॉल्ट रूप से 30 सेकंड, [`setTimeout`](/docs/api/browser/setTimeout) देखें) पर भी रुक जाता है। `bidiResponseTimeout` से लंबे `script` टाइमआउट के लिए, दोनों को बढ़ाएं।

</Option>

### bidiConnectTimeout {#bidiconnecttimeout}

<Option type="Number" default="10000">

ब्राउज़र द्वारा WebDriver Bidi कनेक्शन स्वीकार करने के लिए टाइमआउट (ms में)। इसके बाद, सेशन WebDriver Classic के साथ जारी रहता है, और केवल-Bidi कमांड जैसे [`mock`](/docs/api/browser/mock) विफल हो जाते हैं। यदि स्टार्टअप के समय व्यस्त रहने वाला ब्राउज़र, जैसे CI रनर पर एक साथ शुरू होने वाले कई ब्राउज़र, कनेक्शन देर से स्वीकार करता है, तो इसे बढ़ाएं। यही टाइमआउट Appium ब्राउज़र सेशन में WebDriver Bidi सर्वर की जांच को भी सीमित करता है: जब सर्वर कोई उत्तर नहीं देता, तो सेशन WebDriver Classic के साथ जारी रहता है और एक चेतावनी लॉग करता है।

यह विकल्प Node.js में सेशन पर लागू होता है। ब्राउज़र में, उदाहरण के लिए [browser runner](/docs/runner#browser-runner) के साथ, कनेक्शन तब तक प्रतीक्षा करता है जब तक वह खुल नहीं जाता या विफल नहीं हो जाता।

</Option>

### agent {#agent}

<Option type="Object" default={`{
    http: new http.Agent({ keepAlive: true }),
    https: new https.Agent({ keepAlive: true })
}`}>

अनुरोध करने के लिए आपको custom` http`/`https`/`http2` [agent](https://www.npmjs.com/package/got#agent) का उपयोग करने की अनुमति देता है।

</Option>

### headers {#headers}

<Option type="Object" default={`{}`}>

हर WebDriver अनुरोध में भेजने के लिए custom `headers` निर्दिष्ट करें। यदि आपके Selenium Grid को Basic Authentication की आवश्यकता है, तो हम अनुशंसा करते हैं कि आप अपने WebDriver अनुरोधों को प्रमाणित करने के लिए इस विकल्प के माध्यम से एक `Authorization` header भेजें, जैसे:

```ts wdio.conf.ts
import { Buffer } from 'buffer';
// environment variables से username और password पढ़ें
const username = process.env.SELENIUM_GRID_USERNAME;
const password = process.env.SELENIUM_GRID_PASSWORD;

// username और password को colon विभाजक के साथ जोड़ें
const credentials = `${username}:${password}`;
// credentials को Base64 का उपयोग करके encode करें
const encodedCredentials = Buffer.from(credentials).toString('base64');

export const config: WebdriverIO.Config = {
    // ...
    headers: {
        Authorization: `Basic ${encodedCredentials}`
    }
    // ...
}
```

</Option>

### transformRequest {#transformrequest}

<Option type="(RequestOptions) => RequestOptions" default="none">

WebDriver अनुरोध किए जाने से पहले [HTTP request options](https://github.com/sindresorhus/got#options) को intercept करने वाला फ़ंक्शन

</Option>

### transformResponse {#transformresponse}

<Option type="(Response, RequestOptions) => Response" default="none">

WebDriver प्रतिक्रिया आने के बाद HTTP response ऑब्जेक्ट्स को intercept करने वाला फ़ंक्शन। फ़ंक्शन को पहले argument के रूप में मूल response ऑब्जेक्ट और दूसरे argument के रूप में संबंधित `RequestOptions` दिया जाता है।

</Option>

### strictSSL {#strictssl}

<Option type="Boolean" default="true">

क्या SSL प्रमाणपत्र का वैध होना आवश्यक नहीं है।

</Option>

### enableDirectConnect {#enabledirectconnect}

<Option type="Boolean" default="true">

क्या [Appium direct connection feature](https://appiumpro.com/editions/86-connecting-directly-to-appium-hosts-in-distributed-environments) सक्षम करना है।
यदि फ़्लैग सक्षम होने पर प्रतिक्रिया में उचित keys नहीं हैं, तो यह कुछ नहीं करता।

</Option>

### cacheDir {#cachedir}

<Option type="String" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

कैश डायरेक्टरी के रूट का पाथ। इस डायरेक्टरी का उपयोग उन सभी ड्राइवरों को संग्रहीत करने के लिए किया जाता है जो सेशन शुरू करने का प्रयास करते समय डाउनलोड किए जाते हैं।

</Option>

### maskingPatterns {#maskingpatterns}

<Option type="String" default="undefined">

अधिक सुरक्षित लॉगिंग के लिए, `maskingPatterns` के साथ सेट किए गए regular expressions लॉग से संवेदनशील जानकारी को छिपा सकते हैं।
 - स्ट्रिंग फ़ॉर्मेट flags के साथ या बिना एक regular expression है (जैसे `/.../i`) और कई regular expressions के लिए comma से अलग किया जाता है।
 - masking patterns के बारे में अधिक जानकारी के लिए, [WDIO Logger README में Masking Patterns अनुभाग](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns) देखें।

</Option>
**उदाहरण:**

```js
{
    maskingPatterns: '/--key=([^ ]*)/i,/RESULT (.*)/'
}
```

## WebdriverIO {#webdriverio}

निम्नलिखित विकल्प (ऊपर सूचीबद्ध विकल्पों सहित) standalone में WebdriverIO के साथ उपयोग किए जा सकते हैं:

### automationProtocol {#automationprotocol}

<Option type="String" default="webdriver">

वह प्रोटोकॉल परिभाषित करें जिसे आप अपने ब्राउज़र ऑटोमेशन के लिए उपयोग करना चाहते हैं। वर्तमान में केवल [`webdriver`](https://www.npmjs.com/package/webdriver) समर्थित है, क्योंकि यह मुख्य ब्राउज़र ऑटोमेशन तकनीक है जिसका WebdriverIO उपयोग करता है।

यदि आप किसी भिन्न ऑटोमेशन तकनीक का उपयोग करके ब्राउज़र को स्वचालित करना चाहते हैं, तो सुनिश्चित करें कि आप इस प्रॉपर्टी को ऐसे पाथ पर सेट करें जो एक ऐसे मॉड्यूल पर resolve हो जो निम्नलिखित इंटरफ़ेस का पालन करता हो:

```ts
import type { Capabilities } from '@wdio/types';
import type { Client, AttachOptions } from 'webdriver';

export default class YourAutomationLibrary {
    /**
     * एक ऑटोमेशन सेशन शुरू करें और संबंधित ऑटोमेशन कमांड्स के साथ एक WebdriverIO [monad](https://github.com/webdriverio/webdriverio/blob/940cd30939864bdbdacb2e94ee6e8ada9b1cc74c/packages/wdio-utils/src/monad.ts)
     * लौटाएं। संदर्भ कार्यान्वयन के रूप में [webdriver](https://www.npmjs.com/package/webdriver) पैकेज
     * देखें
     *
     * @param {Capabilities.RemoteConfig} options WebdriverIO विकल्प
     * @param {Function} hook जो फ़ंक्शन से रिलीज़ होने से पहले client को संशोधित करने की अनुमति देता है
     * @param {PropertyDescriptorMap} userPrototype उपयोगकर्ता को custom protocol commands जोड़ने की अनुमति देता है
     * @param {Function} customCommandWrapper कमांड निष्पादन को संशोधित करने की अनुमति देता है
     * @returns एक WebdriverIO संगत client instance
     */
    static newSession(
        options: Capabilities.RemoteConfig,
        modifier?: (...args: any[]) => any,
        userPrototype?: PropertyDescriptorMap,
        customCommandWrapper?: (...args: any[]) => any
    ): Promise<Client>;

    /**
     * उपयोगकर्ता को मौजूदा सेशन से जुड़ने की अनुमति देता है
     * @optional
     */
    static attachToSession(
        options?: AttachOptions,
        modifier?: (...args: any[]) => any, userPrototype?: {},
        commandWrapper?: (...args: any[]) => any
    ): Client;

    /**
     * नए सेशन के लिए instance की session id और browser capabilities को
     * सीधे पास किए गए browser ऑब्जेक्ट में बदलता है
     *
     * @optional
     * @param   {object} instance  नए browser सेशन से प्राप्त ऑब्जेक्ट।
     * @returns {string}           browser की नई session id
     */
    static reloadSession(
        instance: Client,
        newCapabilities?: WebdriverIO.Capabilitie
    ): Promise<string>;
}
```

</Option>

### baseUrl {#baseurl}

<Option type="String" default="null">

एक base URL सेट करके `url` कमांड कॉल को छोटा करें।
- यदि आपका `url` पैरामीटर `/` से शुरू होता है, तो `baseUrl` पहले जोड़ दिया जाता है (`baseUrl` पाथ को छोड़कर, यदि उसमें कोई है)।
- यदि आपका `url` पैरामीटर बिना scheme या `/` के शुरू होता है (जैसे `some/path`), तो पूरा `baseUrl` सीधे पहले जोड़ दिया जाता है।

</Option>

### waitforTimeout {#waitfortimeout}

<Option type="Number" default="5000">

सभी `waitFor*` कमांड्स के लिए डिफ़ॉल्ट टाइमआउट। (विकल्प नाम में छोटे अक्षर `f` पर ध्यान दें।) यह टाइमआउट __केवल__ `waitFor*` से शुरू होने वाले कमांड्स और उनके डिफ़ॉल्ट प्रतीक्षा समय को प्रभावित करता है।

किसी _test_ के लिए टाइमआउट बढ़ाने हेतु, कृपया फ़्रेमवर्क डॉक्स देखें।

</Option>

### waitforInterval {#waitforinterval}

<Option type="Number" default="100">

सभी `waitFor*` कमांड्स के लिए डिफ़ॉल्ट अंतराल, यह जांचने के लिए कि कोई अपेक्षित स्थिति (जैसे, दृश्यता) बदली है या नहीं।

</Option>

### strictSelectors {#strictselectors}

<Option type="Boolean" default="true">

जब दिया गया selector एक से अधिक एलिमेंट पर resolve होता है, तो [`$`](/docs/api/browser/$) कमांड को चुपचाप पहले मिलान का उपयोग करने के बजाय `StrictSelectorError` throw करने के लिए बाध्य करता है। `$$` इससे अप्रभावित रहता है।

आप दूसरे argument के रूप में `{ strict: false }` पास करके किसी एक query के लिए इससे बाहर हो सकते हैं, जैसे `$('button', { strict: false })`।

विवरण के लिए [Selectors](/docs/selectors#strict-mode) गाइड देखें।

</Option>

### maxSpyCollectedBodySize {#maxspycollectedbodysize}

<Option type="Number" default="10485760 (10MB)">

[`mock`](/docs/api/browser/mock) कमांड का उपयोग करते समय लौटाए जा सकने वाले response body का अधिकतम आकार (bytes में)। spied payload के डेटा संग्रह को अक्षम करने के लिए `0` का उपयोग करें।

</Option>

### region {#region}

<Option type="String" default="us" values="us | eu | us-west-1 | eu-central-1 | us-east-4 | asia-south-2 | staging">

यदि Sauce Labs पर चला रहे हैं, तो आप विभिन्न डेटा सेंटरों के बीच टेस्ट चलाना चुन सकते हैं।
छोटे region handles `us` (डिफ़ॉल्ट, `us-west-1` पर मैप होता है) या `eu` (`eu-central-1` पर मैप होता है) का उपयोग करें, या सीधे पूरे region नामों का उपयोग करें।

__नोट:__ इसका प्रभाव केवल तभी होता है जब आप ऐसे `user` और `key` विकल्प प्रदान करते हैं जो आपके Sauce Labs खाते से जुड़े हों।

</Option>
*(केवल vm और या em/simulators के लिए, `us-east-4` और `asia-south-2` को छोड़कर जो केवल real devices होस्ट करते हैं)*

## टेस्टरनर विकल्प {#testrunner-options}

निम्नलिखित विकल्प (ऊपर सूचीबद्ध विकल्पों सहित) केवल WDIO टेस्टरनर के साथ WebdriverIO चलाने के लिए परिभाषित हैं:

### specs {#specs}

<Option type="(String | String[])[]" default="[]">

टेस्ट निष्पादन के लिए specs परिभाषित करें। आप या तो एक साथ कई फ़ाइलों से मिलान करने के लिए glob pattern निर्दिष्ट कर सकते हैं, या किसी glob या पाथ के सेट को एक array में रखकर उन्हें एक ही worker process में चला सकते हैं। सभी पाथ को कॉन्फ़िग फ़ाइल पाथ के सापेक्ष माना जाता है।

</Option>

### exclude {#exclude}

<Option type="String[]" default="[]">

टेस्ट निष्पादन से specs को बाहर रखें। सभी पाथ को कॉन्फ़िग फ़ाइल पाथ के सापेक्ष माना जाता है।

</Option>

### suites {#suites}

<Option type="Object" default={`{}`}>

विभिन्न suites का वर्णन करने वाला एक ऑब्जेक्ट, जिन्हें आप फिर `wdio` CLI पर `--suite` विकल्प के साथ निर्दिष्ट कर सकते हैं।

</Option>

### capabilities {#capabilities-1}

<Option type="Object|Object[]" default={`[{ 'wdio:maxInstances': 5, browserName: 'firefox' }]`}>

ऊपर वर्णित `capabilities` अनुभाग के समान, सिवाय इसके कि इसमें या तो एक [multi-remote](/docs/multiremote) ऑब्जेक्ट, या समानांतर निष्पादन के लिए एक array में कई WebDriver सेशन निर्दिष्ट करने का विकल्प है।

आप [ऊपर](/docs/configuration#capabilities) परिभाषित समान vendor और ब्राउज़र विशिष्ट capabilities लागू कर सकते हैं।

</Option>

### maxInstances {#maxinstances}

<Option type="Number" default="100">

समानांतर रूप से चलने वाले कुल workers की अधिकतम संख्या।

__नोट:__ यह संख्या `100` जितनी अधिक हो सकती है, जब टेस्ट कुछ बाहरी vendors जैसे Sauce Labs की मशीनों पर किए जा रहे हों। वहां, टेस्ट किसी एक मशीन पर नहीं, बल्कि कई VMs पर चलाए जाते हैं। यदि टेस्ट किसी स्थानीय डेवलपमेंट मशीन पर चलाने हैं, तो अधिक उचित संख्या का उपयोग करें, जैसे `3`, `4`, या `5`। मूलतः, यह उन ब्राउज़रों की संख्या है जो एक साथ शुरू होंगे और एक ही समय में आपके टेस्ट चलाएंगे, इसलिए यह इस पर निर्भर करता है कि आपकी मशीन में कितनी RAM है, और आपकी मशीन पर कितने अन्य ऐप्स चल रहे हैं।

आप `wdio:maxInstances` capability का उपयोग करके अपने capability ऑब्जेक्ट्स के भीतर भी `maxInstances` लागू कर सकते हैं। यह उस विशेष capability के लिए समानांतर सेशनों की संख्या को सीमित करेगा।

</Option>

### maxInstancesPerCapability {#maxinstancespercapability}

<Option type="Number" default="100">

प्रति capability समानांतर रूप से चलने वाले कुल workers की अधिकतम संख्या।

</Option>

### injectGlobals {#injectglobals}

<Option type="Boolean" default="true">

WebdriverIO के globals (जैसे `browser`, `$` और `$$`) को global वातावरण में डालता है।
यदि आप इसे `false` पर सेट करते हैं, तो आपको `@wdio/globals` से import करना चाहिए, जैसे:

```ts
import { browser, $, $$, expect } from '@wdio/globals'
```

नोट: WebdriverIO टेस्ट फ़्रेमवर्क विशिष्ट globals के injection को संभालता नहीं है।

</Option>

### bail {#bail}

<Option type="Number" default="0 (don't bail; run all tests)">

यदि आप चाहते हैं कि आपका टेस्ट रन एक निश्चित संख्या में टेस्ट विफलताओं के बाद रुक जाए, तो `bail` का उपयोग करें।
(इसका डिफ़ॉल्ट `0` है, जो हर हाल में सभी टेस्ट चलाता है।) **नोट:** इस संदर्भ में एक टेस्ट का अर्थ एक ही spec फ़ाइल के भीतर सभी टेस्ट (Mocha या Jasmine का उपयोग करते समय) या एक feature फ़ाइल के भीतर सभी steps (Cucumber का उपयोग करते समय) है। यदि आप किसी एक टेस्ट फ़ाइल के टेस्टों के भीतर bail व्यवहार को नियंत्रित करना चाहते हैं, तो उपलब्ध [framework](frameworks) विकल्पों पर नज़र डालें।

</Option>

### globalTimeout {#globaltimeout}

<Option type="Number" default="0 (no limit)">

टेस्ट रन में लगने वाला अधिकतम समय, मिलीसेकंड में। समय की गिनती उस क्षण से होती है जब पहली spec फ़ाइल शुरू होती है, इसलिए `onPrepare` और ड्राइवर सेटअप इसमें नहीं गिने जाते।

जब समय समाप्त हो जाता है, तो WebdriverIO कोई और spec फ़ाइल शुरू नहीं करता, चल रही फ़ाइलों के WebDriver सेशन समाप्त करता है, उनके workers को रोकता है, `onComplete` हुक्स चलाता है, और कोड `1` के साथ बाहर निकलता है। रोकी गई spec फ़ाइलें विफल के रूप में रिपोर्ट की जाती हैं और उन पर पुनः प्रयास नहीं किया जाता। इसे अपने CI job के टाइमआउट से कुछ मिनट कम पर सेट करें, ताकि जो रिपोर्टर `onComplete` में अपनी रिपोर्ट बनाते हैं, जैसे Allure रिपोर्टर, CI job के kill होने से पहले उसे लिख सकें। watch मोड में इसे अनदेखा किया जाता है।

रोके गए worker को अपने हुक्स और रिपोर्टर्स पूरे करने के लिए 5 सेकंड मिलते हैं। ब्राउज़र पर प्रतीक्षा कर रही spec फ़ाइल अपने अगले कमांड पर विफल होती है और उस विफलता की रिपोर्ट करती है। जो spec फ़ाइल ब्राउज़र पर प्रतीक्षा नहीं कर रही है, जैसे लंबे `browser.pause()` के दौरान, उसे `Ctrl+C` की तरह बाधित किया जाता है, और हो सकता है कि उसके रिपोर्टर्स ने उसके लिए रिपोर्ट न लिखी हो। रन को रोकने में 15 सेकंड तक लग सकते हैं, इसलिए उसके लिए भी गुंजाइश छोड़ें।

ऐसे फ़्रेमवर्क के साथ जो spec फ़ाइलें स्वयं चलाता है, जैसे `vitest`, समय समाप्त होने पर WebdriverIO फ़्रेमवर्क का रन रद्द कर देता है। जो टेस्ट पूरे नहीं हुए हैं वे विफल के रूप में रिपोर्ट नहीं किए जाते, लेकिन रन फिर भी कोड `1` के साथ बाहर निकलता है।

```ts
export const config: WebdriverIO.Config = {
    // ...
    // CI job 60 मिनट के बाद kill हो जाता है, रिपोर्टिंग के लिए 5 मिनट छोड़ें
    globalTimeout: 55 * 60 * 1000,
}
```

आप इसे कमांड लाइन पर भी पास कर सकते हैं: `npx wdio run wdio.conf.ts --globalTimeout 3300000`।

</Option>

### specFileRetries {#specfileretries}

<Option type="Number" default="0">

जब पूरी specfile समग्र रूप से विफल हो जाए, तो उसे कितनी बार पुनः प्रयास करना है।

</Option>

### specFileRetriesDelay {#specfileretriesdelay}

<Option type="Number" default="0">

spec फ़ाइल पुनः प्रयासों के बीच सेकंड में विलंब

</Option>

### specFileRetriesDeferred {#specfileretriesdeferred}

<Option type="Boolean" default="true">

पुनः प्रयास की जाने वाली spec फ़ाइलों को तुरंत पुनः प्रयास किया जाना चाहिए या queue के अंत तक स्थगित किया जाना चाहिए।

</Option>

### groupLogsByTestSpec {#grouplogsbytestspec}

<Option type="Boolean" default="false">

लॉग आउटपुट व्यू चुनें।

यदि `false` पर सेट है, तो विभिन्न टेस्ट फ़ाइलों के लॉग real-time में प्रिंट किए जाएंगे। कृपया ध्यान दें कि समानांतर में चलाते समय इससे विभिन्न फ़ाइलों के लॉग आउटपुट मिश्रित हो सकते हैं।

यदि `true` पर सेट है, तो लॉग आउटपुट Test Spec के अनुसार समूहित किए जाएंगे और केवल तभी प्रिंट किए जाएंगे जब Test Spec पूरा हो जाएगा।

डिफ़ॉल्ट रूप से, यह `false` पर सेट है, इसलिए लॉग real-time में प्रिंट होते हैं।

</Option>

### autoAssertOnTestEnd {#autoassertontestend}

<Option type="Boolean" default="true">

नियंत्रित करता है कि क्या WebdriverIO प्रत्येक टेस्ट के अंत में सभी soft assertions को स्वचालित रूप से assert करता है। जब `true` पर सेट होता है, तो सभी संचित soft assertions स्वचालित रूप से जांचे जाएंगे और यदि कोई assertion विफल हुआ हो तो टेस्ट विफल हो जाएगा। जब `false` पर सेट होता है, तो soft assertions जांचने के लिए आपको `expect.assertSoftFailures()` कॉल करना होगा।

</Option>

### services {#services}

<Option type="String[]|Object[]" default="[]">

Services एक विशिष्ट काम संभाल लेती हैं जिसकी आप देखभाल नहीं करना चाहते। वे लगभग बिना किसी प्रयास के आपके टेस्ट सेटअप को बेहतर बनाती हैं।

</Option>

### snapshots {#snapshots}

<Option type="(String | [String, Object] | Object)[]" default="[]">

Selector providers जिनका उपयोग `wdio session` एलिमेंट selectors बनाने के लिए करता है। टेस्ट रनर इस विकल्प को नहीं पढ़ता। Provider candidates को built-in candidates से पहले रैंक किया जाता है। एक entry इनमें से एक होती है:

- एक फ़ाइल पाथ, कॉन्फ़िग फ़ाइल के सापेक्ष, जैसे `'./selectors/e2e.mjs'`;
- एक पैकेज नाम, जो `<package>/selector-provider` लोड करता है, या जब पैकेज में ऐसा export नहीं होता तो पैकेज का default export। `'e2e-tools'` जैसा साधारण नाम पहले `@wdio/e2e-tools-service/selector-provider` और `wdio-e2e-tools-service/selector-provider` को आज़माता है;
- एक `[path, options]` tuple, जैसे `['./selectors/e2e.mjs', { attribute: 'data-e2e' }]`। यदि default export एक फ़ंक्शन है, तो उसे options के साथ कॉल किया जाता है और वह एक provider या providers का array लौटाता है;
- एक inline provider ऑब्जेक्ट, `{ name, attributes?, candidates?, locator? }`।

[`services`](#services) की भी `<package>/selector-provider` export के लिए जांच की जाती है और यदि उनमें यह नहीं है तो उन्हें छोड़ दिया जाता है।

`candidates` और `locator` पेज में चलते हैं, इसलिए उन्हें self-contained होना चाहिए: बाहरी variables पर कोई closures नहीं और कोई imports नहीं। Generator methods और computed नामों वाले methods सेशन खुलने पर अस्वीकार कर दिए जाते हैं। एक `candidates` फ़ंक्शन promise लौटा सकता है; जो 2 सेकंड से अधिक समय लेता है वह कोई candidates प्रदान नहीं करता।

एक `name:arg` selector, `custom$` के माध्यम से provider के `locator` से resolve होता है, इसलिए केवल `locator` वाला provider ही उस रूप को स्वीकार करता है। `candidates` फ़ंक्शन द्वारा लौटाया गया हर अन्य selector ऐसा CSS होना चाहिए जो ठीक एक एलिमेंट से मेल खाता हो; पेज इसे `querySelectorAll` से जांचता है, इसलिए `aria/Save` या XPath जैसे WebdriverIO selectors हटा दिए जाते हैं। इसके बजाय उन्हें `name:arg` और एक `locator` के माध्यम से लौटाएं। Provider नाम `snapshots`, `services` और `--selector-provider` में अद्वितीय होने चाहिए।

```js
snapshots: [
    'e2e-tools',
    ['./selectors/ui5.mjs', { attribute: 'data-ui5' }],
    { name: 'e2e', attributes: ['data-e2e'] }
]
```

</Option>

### framework {#framework}

<Option type="String" default="mocha" values="mocha | jasmine | cucumber | vitest">

WDIO टेस्टरनर द्वारा उपयोग किए जाने वाले टेस्ट फ़्रेमवर्क को परिभाषित करता है।

</Option>

### mochaOpts, jasmineOpts and cucumberOpts {#mochaopts-jasmineopts-and-cucumberopts}

<Option type="Object" default={`{ timeout: 10000 }`}>

विशिष्ट फ़्रेमवर्क-संबंधित विकल्प। कौन से विकल्प उपलब्ध हैं, इसके लिए फ़्रेमवर्क adapter डॉक्यूमेंटेशन देखें। इसके बारे में [Frameworks](frameworks) में और पढ़ें। Vitest के साथ, key [`vitestOpts`](./VitestFramework.md#configuration) है।

</Option>

### cucumberFeaturesWithLineNumbers {#cucumberfeatureswithlinenumbers}

<Option type="String[]" default="[]">

line numbers के साथ cucumber features की सूची (जब [cucumber फ़्रेमवर्क का उपयोग](./Frameworks.md#using-cucumber) कर रहे हों)।

</Option>

### reporters {#reporters}

<Option type="String[]|Object[]" default="[]">

उपयोग किए जाने वाले रिपोर्टर्स की सूची। एक रिपोर्टर या तो एक string हो सकता है, या
`['reporterName', { /* reporter options */}]` का array, जहां पहला एलिमेंट रिपोर्टर नाम वाली string है और दूसरा एलिमेंट रिपोर्टर विकल्पों वाला ऑब्जेक्ट है।

</Option>
उदाहरण:

```js
reporters: [
    'dot',
    'spec'
    ['junit', {
        outputDir: `${__dirname}/reports`,
        otherOption: 'foobar'
    }]
]
```

### reporterSyncInterval {#reportersyncinterval}

<Option type="Number" default="100 (ms)">

यह निर्धारित करता है कि रिपोर्टर्स को किस अंतराल पर जांचना चाहिए कि वे synchronized हैं या नहीं, यदि वे अपने लॉग asynchronously रिपोर्ट करते हैं (जैसे यदि लॉग किसी 3rd party vendor को स्ट्रीम किए जाते हैं)।

</Option>

### reporterSyncTimeout {#reportersynctimeout}

<Option type="Number" default="5000 (ms)">

यह निर्धारित करता है कि टेस्टरनर द्वारा त्रुटि throw किए जाने से पहले रिपोर्टर्स के पास अपने सभी लॉग अपलोड करने के लिए अधिकतम कितना समय है।

</Option>

### execArgv {#execargv}

<Option type="String[]" default="null">

child processes लॉन्च करते समय निर्दिष्ट किए जाने वाले Node arguments।

</Option>

### cpuProf {#cpuprof}

<Option type="Boolean" default="false">

worker process के लिए CPU profiling सक्षम करें। worker process के बाहर निकलने पर profile स्वचालित रूप से उत्पन्न होगी।

</Option>

### heapProf {#heapprof}

<Option type="Boolean" default="false">

worker process के लिए Heap profiling सक्षम करें। worker process के बाहर निकलने पर snapshot स्वचालित रूप से उत्पन्न होगा (sampling heap profiler का उपयोग करता है)।

</Option>

### profileOutputDir {#profileoutputdir}

<Option type="String" default="./profiles">

वह डायरेक्टरी जहां CPU profiles (`.cpuprofile`) और Heap profiles (`.heapprofile`) सहेजे जाएंगे।

</Option>

### filesToWatch {#filestowatch}

<Option type="String[]" default="[]">

glob समर्थित string patterns की एक सूची जो टेस्टरनर को `--watch` फ़्लैग के साथ चलाते समय अतिरिक्त रूप से अन्य फ़ाइलों, जैसे एप्लिकेशन फ़ाइलों, पर नज़र रखने के लिए कहती है। डिफ़ॉल्ट रूप से टेस्टरनर पहले से ही सभी spec फ़ाइलों पर नज़र रखता है।

</Option>

### updateSnapshots {#updatesnapshots}

<Option type="'new' | 'all' | 'none'" default="'none' when the CI environment variable is nonempty, otherwise 'new'">

यह विकल्प नियंत्रित करता है कि assertions लापता या बदले हुए snapshots को, inline snapshots सहित, कैसे संभालते हैं।

- `'new'` लापता snapshots जोड़ता है। किसी मौजूदा snapshot के साथ mismatch होने पर assertion विफल हो जाता है।
- `'all'` लापता snapshots जोड़ता है और mismatches को अपडेट करता है।
- `'none'` snapshots को अपरिवर्तित छोड़ता है। लापता या mismatched snapshot होने पर assertion विफल हो जाता है।

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    updateSnapshots: 'none'
}
```

snapshots को जानबूझकर अपडेट करने के लिए, `wdio run wdio.conf.ts --updateSnapshots all` (या `-s all`) चलाएं। बिना मान के `-s` पास करने पर `'all'` चुना जाता है।

</Option>

### resolveSnapshotPath {#resolvesnapshotpath}

<Option type="(testPath: string, snapExtension: string) => string" default="stores snapshot files in __snapshots__ directory next to test file">

डिफ़ॉल्ट snapshot पाथ को override करता है। उदाहरण के लिए, snapshots को टेस्ट फ़ाइलों के बगल में संग्रहीत करने के लिए।

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    resolveSnapshotPath: (testPath, snapExtension) => testPath + snapExtension,
}
```

</Option>

### tsConfigPath {#tsconfigpath}

<Option type="String" default="null">

WDIO TypeScript फ़ाइलों को compile करने के लिए `tsx` का उपयोग करता है। आपका TSConfig वर्तमान working directory से स्वचालित रूप से पहचाना जाता है, लेकिन आप यहां या TSX_TSCONFIG_PATH environment variable सेट करके एक custom पाथ निर्दिष्ट कर सकते हैं।

`tsx` डॉक्स देखें: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path

</Option>

### displayServerEnabled {#displayserverenabled}

<Option type="Boolean" default="true">

Linux पर जब न तो `DISPLAY` और न ही `WAYLAND_DISPLAY` सेट हो, तो रन के लिए एक virtual display शुरू करें। जब आप headless या केवल किसी क्लाउड सेवा या रिमोट ग्रिड पर चलाते हैं, तो इसे `false` पर सेट करें। यह केवल यह नियंत्रित करता है कि display server शुरू होता है या नहीं: केवल `WAYLAND_DISPLAY` सेट होने पर, टेस्टरनर फिर भी रन के लिए `XDG_SESSION_TYPE`, `GDK_BACKEND` और `ELECTRON_OZONE_PLATFORM_HINT` को `wayland` पर सेट करता है। [Headless & Display Servers](/docs/headless-and-display-servers) देखें।

</Option>

### displayServer {#displayserver}

<Option type="String" default="auto" values="auto | wayland | xvfb">

कौन सा display server शुरू करना है। `auto` Weston को आज़माता है और जब Weston मौजूद न हो या शुरू होने में विफल हो, तो Xvfb पर वापस आ जाता है। `wayland` और `xvfb` केवल उसी server को आज़माते हैं।

</Option>

### displayServerAutoInstall {#displayserverautoinstall}

<Option type="Boolean" default="false">

जब कोई इंस्टॉल किया हुआ display server शुरू नहीं होता, तो system package manager के साथ लापता display server इंस्टॉल करें।

</Option>

### displayServerAutoInstallMode {#displayserverautoinstallmode}

<Option type="String" default="sudo" values="root | sudo">

built-in इंस्टॉल कैसे चलता है: `root` केवल root के रूप में चलने पर इंस्टॉल करता है, `sudo` root न होने पर non-interactive `sudo -n` का उपयोग करता है, या जब `sudo` इंस्टॉल नहीं है तो उसके बिना इंस्टॉल करता है।

</Option>

### displayServerAutoInstallCommand {#displayserverautoinstallcommand}

<Option type="String | String[]">

built-in इंस्टॉल के बजाय चलाने के लिए एक कमांड, जैसा है वैसा और बिना `sudo` के। यह केवल `displayServerAutoInstall: true` के साथ चलता है। एक string shell में चलती है, एक array बिना shell के चलता है। `auto` के साथ, यह पहले Weston के लिए चलता है, और फिर Xvfb के लिए केवल तभी जब Weston अभी भी उपलब्ध न हो या शुरू होने में विफल हो, और Xvfb अभी भी मौजूद न हो। दूसरे server के प्रयास को छोड़ने के लिए `displayServer` को उस server पर सेट करें जिसे यह इंस्टॉल करता है।

</Option>

### displayServerWidth {#displayserverwidth}

<Option type="Number" default="1920">

virtual display की स्क्रीन चौड़ाई, पिक्सेल में।

</Option>

### displayServerHeight {#displayserverheight}

<Option type="Number" default="1080">

virtual display की स्क्रीन ऊंचाई, पिक्सेल में।

</Option>

### displayServerDepth {#displayserverdepth}

<Option type="Number" default="24">

virtual display की color depth। केवल Xvfb।

</Option>

## हुक्स {#hooks}

WDIO टेस्टरनर आपको टेस्ट lifecycle के विशिष्ट समय पर ट्रिगर होने वाले हुक्स सेट करने की अनुमति देता है। यह custom actions की अनुमति देता है (जैसे यदि कोई टेस्ट विफल हो तो screenshot लेना)।

हर हुक को पैरामीटर के रूप में lifecycle के बारे में विशिष्ट जानकारी मिलती है (जैसे test suite या test के बारे में जानकारी)। सभी हुक प्रॉपर्टीज़ के बारे में [हमारे उदाहरण कॉन्फ़िग](https://github.com/webdriverio/webdriverio/blob/master/examples/wdio.conf.js#L183-L326) में और पढ़ें।

**नोट:** कुछ हुक्स (`onPrepare`, `onWorkerStart`, `onWorkerEnd` और `onComplete`) एक अलग process में निष्पादित होते हैं और इसलिए worker process में रहने वाले अन्य हुक्स के साथ कोई global डेटा साझा नहीं कर सकते।

**ऐसी त्रुटियां जिन्हें कोई टेस्ट रिपोर्ट नहीं करता:** Jasmine और Cucumber के साथ, worker के समाप्त होने से पहले, जब कोई टेस्ट या step नहीं चल रहा हो, तब reject होने वाला promise (उदाहरण के लिए अंतिम `afterEach` हुक में, या `after` हुक में `await` के बिना कोई कमांड) रन को विफल कर देता है, और worker इसे `Unhandled promise rejection that no test reports` के रूप में लॉग करता है। worker चलता रहता है, इसलिए रिपोर्टर्स फिर भी अपनी रिपोर्ट लिखते हैं। यदि कोई हुक उस promise की प्रतीक्षा करता है, तो worker अपनी अंतिम गतिविधि के 60 सेकंड बाद समाप्त होता है, वह भी अपनी रिपोर्टों के साथ। टेस्ट शुरू होने के बाद, जब कोई टेस्ट या step नहीं चल रहा हो, तब throw की गई त्रुटि (उदाहरण के लिए किसी timer में) worker को तुरंत उसकी रिपोर्टों के साथ समाप्त कर देती है। जब worker इस तरह समाप्त होता है, तो वे हुक्स जो अभी तक नहीं चले (उदाहरण के लिए `after` या `afterSession`) नहीं चलते। टेस्ट शुरू होने से पहले (`beforeSession` और `before` हुक्स में, या सेशन शुरू होने के दौरान), throw की गई त्रुटि worker को बिना रिपोर्ट के तुरंत समाप्त कर देती है, क्योंकि अभी तक कोई टेस्ट नहीं चला है, और reject होने वाला promise ऊपर दिए गए नियमों का पालन करता है। जब Mocha टेस्ट चलते हैं, तो Mocha इन त्रुटियों को स्वयं संभालता है: यह unhandled rejection को अनदेखा करता है, और रन के बाद throw की गई त्रुटि worker को समाप्त कर देती है। browser runner (`runner: 'browser'`) इन नियमों का उपयोग नहीं करता।

### onPrepare {#onprepare}

सभी workers लॉन्च होने से पहले एक बार निष्पादित होता है।

पैरामीटर:

- `config` (`object`): WebdriverIO कॉन्फ़िगरेशन ऑब्जेक्ट
- `param` (`object[]`): capabilities विवरण की सूची

### onWorkerStart {#onworkerstart}

किसी worker process के spawn होने से पहले निष्पादित होता है और इसका उपयोग उस worker के लिए विशिष्ट service को initialize करने के साथ-साथ runtime environments को async तरीके से संशोधित करने के लिए किया जा सकता है।

पैरामीटर:

- `cid` (`string`): capability id (जैसे 0-0)
- `caps` (`object`): उस सेशन की capabilities जो worker में spawn होगा
- `specs` (`string[]`): worker process में चलाए जाने वाले specs
- `args` (`object`): ऑब्जेक्ट जो worker initialize होने पर मुख्य कॉन्फ़िगरेशन के साथ merge किया जाएगा
- `execArgv` (`string[]`): worker process को पास किए गए string arguments की सूची

### onWorkerEnd {#onworkerend}

worker process के बाहर निकलने के ठीक बाद निष्पादित होता है।

पैरामीटर:

- `cid` (`string`): capability id (जैसे 0-0)
- `exitCode` (`number`): 0 - सफलता, 1 - विफलता। signal द्वारा समाप्त किया गया worker इसके बजाय `128` + signal संख्या रिपोर्ट करता है, जैसे `SIGSEGV` के लिए `139`
- `specs` (`string[]`): worker process में चलाए जाने वाले specs
- `retries` (`number`): [_"Add retries on a per-specfile basis"_](./Retry.md#add-retries-on-a-per-specfile-basis) में परिभाषित अनुसार उपयोग किए गए spec स्तर के पुनः प्रयासों की संख्या
- `signal` (`string`): वह signal जिसने worker को समाप्त किया, जैसे `SIGSEGV`, या `null` यदि यह स्वयं बाहर निकला

### beforeSession {#beforesession}

webdriver सेशन और टेस्ट फ़्रेमवर्क को initialize करने से ठीक पहले निष्पादित होता है। यह आपको capability या spec के आधार पर कॉन्फ़िगरेशन में बदलाव करने की अनुमति देता है।

पैरामीटर:

- `config` (`object`): WebdriverIO कॉन्फ़िगरेशन ऑब्जेक्ट
- `caps` (`object`): उस सेशन की capabilities जो worker में spawn होगा
- `specs` (`string[]`): worker process में चलाए जाने वाले specs

### before {#before}

टेस्ट निष्पादन शुरू होने से पहले निष्पादित होता है। इस बिंदु पर आप `browser` जैसे सभी global variables तक पहुंच सकते हैं। यह custom commands परिभाषित करने के लिए उत्तम स्थान है।

पैरामीटर:

- `caps` (`object`): उस सेशन की capabilities जो worker में spawn होगा
- `specs` (`string[]`): worker process में चलाए जाने वाले specs
- `browser` (`object`): बनाए गए browser/device सेशन का instance

### beforeSuite {#beforesuite}

हुक जो suite शुरू होने से पहले निष्पादित होता है (केवल Mocha/Jasmine में)

पैरामीटर:

- `suite` (`object`): suite विवरण

### beforeHook {#beforehook}

हुक जो suite के भीतर किसी हुक के शुरू होने से *पहले* निष्पादित होता है (जैसे Mocha में beforeEach कॉल करने से पहले चलता है)

पैरामीटर:

- `test` (`object`): test विवरण
- `context` (`object`): test context (Cucumber में World ऑब्जेक्ट को दर्शाता है)

### afterHook {#afterhook}

हुक जो suite के भीतर किसी हुक के समाप्त होने के *बाद* निष्पादित होता है (जैसे Mocha में afterEach कॉल करने के बाद चलता है)

पैरामीटर:

- `test` (`object`): test विवरण
- `context` (`object`): test context (Cucumber में World ऑब्जेक्ट को दर्शाता है)
- `result` (`object`): हुक परिणाम (इसमें `error`, `result`, `duration`, `passed`, `retries` प्रॉपर्टीज़ होती हैं)

### beforeTest {#beforetest}

किसी टेस्ट से पहले निष्पादित होने वाला फ़ंक्शन (केवल Mocha, Jasmine और Vitest में)।

पैरामीटर:

- `test` (`object`): test विवरण
- `context` (`object`): scope ऑब्जेक्ट जिसके साथ टेस्ट निष्पादित हुआ था

Mocha और Jasmine में, इस हुक में [`SevereServiceError`](./CustomServices.md#service-error-handling) throw करने से टेस्ट विफल हो जाता है: इसका body नहीं चलता, जबकि `afterTest` फिर भी त्रुटि के साथ कॉल किया जाता है।

### beforeCommand {#beforecommand}

WebdriverIO कमांड निष्पादित होने से पहले चलता है। किसी element कमांड के लिए, यह WebdriverIO द्वारा element की प्रतीक्षा करने से पहले चलता है ([Auto-waiting](./AutoWait.md) देखें)।

पैरामीटर:

- `commandName` (`string`): कमांड का नाम
- `args` (`*`): arguments जो कमांड को प्राप्त होंगे

### afterCommand {#aftercommand}

WebdriverIO कमांड निष्पादित होने के बाद चलता है। किसी element कमांड के लिए, यह element की प्रतीक्षा के बाद चलता है। जब WebdriverIO किसी element कमांड का पुनः प्रयास करता है (उदाहरण के लिए stale element के बाद), तो हुक को अंतिम प्रयास का परिणाम या त्रुटि मिलती है।

पैरामीटर:

- `commandName` (`string`): कमांड का नाम
- `args` (`*`): arguments जो कमांड को प्राप्त होंगे
- `result` (`*`): कमांड का परिणाम
- `error` (`Error`): त्रुटि ऑब्जेक्ट, यदि कोई हो

### afterTest {#aftertest}

किसी टेस्ट (Mocha, Jasmine और Vitest में) के समाप्त होने के बाद निष्पादित होने वाला फ़ंक्शन। यह किसी टेस्ट के time out होने के बाद भी चलता है। Mocha के साथ, अगला टेस्ट इस हुक के समाप्त होने के बाद शुरू होता है (Mocha इसके लिए टेस्ट के एक और टाइमआउट तक प्रतीक्षा करता है, [Timeouts](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks) देखें)।

पैरामीटर:

- `test` (`object`): test विवरण
- `context` (`object`): scope ऑब्जेक्ट जिसके साथ टेस्ट निष्पादित हुआ था
- `result.error` (`Error`): टेस्ट विफल होने की स्थिति में त्रुटि ऑब्जेक्ट, अन्यथा `undefined`
- `result.result` (`Any`): test फ़ंक्शन का return ऑब्जेक्ट
- `result.duration` (`Number`): टेस्ट की अवधि
- `result.passed` (`Boolean`): यदि टेस्ट पास हुआ है तो true, अन्यथा false
- `result.retries` (`Object`): [Mocha और Jasmine](./Retry.md#rerun-single-tests-in-jasmine-or-mocha) के साथ-साथ [Cucumber](./Retry.md#rerunning-in-cucumber) के लिए परिभाषित अनुसार एकल टेस्ट संबंधित पुनः प्रयासों के बारे में जानकारी, जैसे `{ attempts: 0, limit: 0 }`, देखें
- `result` (`object`): हुक परिणाम (इसमें `error`, `result`, `duration`, `passed`, `retries` प्रॉपर्टीज़ होती हैं)

Mocha और Jasmine में, इस हुक में [`SevereServiceError`](./CustomServices.md#service-error-handling) throw करने से पास हुआ टेस्ट विफल हो जाता है, जैसे यदि टेस्ट के दौरान ब्राउज़र ने त्रुटियां लॉग की हों। पहले से विफल टेस्ट अपनी स्वयं की त्रुटि रखता है, और skip किया गया टेस्ट skip ही रहता है। टेस्ट को विफल किए जाने से पहले सभी `afterTest` हुक्स कॉल किए जाते हैं, इसलिए उन्हें अभी भी `result.passed` `true` के रूप में मिलता है।

### afterSuite {#aftersuite}

हुक जो suite समाप्त होने के बाद निष्पादित होता है (केवल Mocha/Jasmine में)

पैरामीटर:

- `suite` (`object`): suite विवरण

### after {#after}

सभी टेस्ट पूरे होने के बाद निष्पादित होता है। आपके पास अभी भी टेस्ट के सभी global variables तक पहुंच होती है।

पैरामीटर:

- `result` (`number`): 0 - टेस्ट पास, 1 - टेस्ट विफल
- `caps` (`object`): उस सेशन की capabilities जो worker में spawn होगा
- `specs` (`string[]`): worker process में चलाए जाने वाले specs

### afterSession {#aftersession}

webdriver सेशन समाप्त करने के ठीक बाद निष्पादित होता है।

पैरामीटर:

- `config` (`object`): WebdriverIO कॉन्फ़िगरेशन ऑब्जेक्ट
- `caps` (`object`): उस सेशन की capabilities जो worker में spawn होगा
- `specs` (`string[]`): worker process में चलाए जाने वाले specs

### onComplete {#oncomplete}

सभी workers बंद होने और process के बाहर निकलने वाला होने के बाद निष्पादित होता है। onComplete हुक में throw की गई त्रुटि के परिणामस्वरूप टेस्ट रन विफल हो जाएगा।

पैरामीटर:

- `exitCode` (`number`): 0 - सफलता, 1 - विफलता
- `config` (`object`): WebdriverIO कॉन्फ़िगरेशन ऑब्जेक्ट
- `caps` (`object`): उस सेशन की capabilities जो worker में spawn होगा
- `result` (`object`): टेस्ट परिणामों वाला results ऑब्जेक्ट

### onReload {#onreload}

refresh होने पर निष्पादित होता है।

पैरामीटर:

- `oldSessionId` (`string`): पुराने सेशन की session ID
- `newSessionId` (`string`): नए सेशन की session ID

### beforeFeature {#beforefeature}

Cucumber Feature से पहले चलता है।

पैरामीटर:

- `uri` (`string`): feature फ़ाइल का पाथ
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): Cucumber feature ऑब्जेक्ट

### afterFeature {#afterfeature}

Cucumber Feature के बाद चलता है।

पैरामीटर:

- `uri` (`string`): feature फ़ाइल का पाथ
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): Cucumber feature ऑब्जेक्ट

### beforeScenario {#beforescenario}

Cucumber Scenario से पहले चलता है।

पैरामीटर:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): pickle और test step की जानकारी वाला world ऑब्जेक्ट
- `context` (`object`): Cucumber World ऑब्जेक्ट

### afterScenario {#afterscenario}

Cucumber Scenario के बाद चलता है।

पैरामीटर:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): pickle और test step की जानकारी वाला world ऑब्जेक्ट
- `result` (`object`): scenario परिणामों वाला results ऑब्जेक्ट
- `result.passed` (`boolean`): यदि scenario पास हुआ है तो true
- `result.error` (`string`): यदि scenario विफल हुआ तो error stack
- `result.duration` (`number`): मिलीसेकंड में scenario की अवधि
- `context` (`object`): Cucumber World ऑब्जेक्ट

### beforeStep {#beforestep}

Cucumber Step से पहले चलता है।

पैरामीटर:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): Cucumber step ऑब्जेक्ट
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): Cucumber scenario ऑब्जेक्ट
- `context` (`object`): Cucumber World ऑब्जेक्ट

### afterStep {#afterstep}

Cucumber Step के बाद चलता है।

पैरामीटर:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): Cucumber step ऑब्जेक्ट
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): Cucumber scenario ऑब्जेक्ट
- `result`: (`object`): step परिणामों वाला results ऑब्जेक्ट
- `result.passed` (`boolean`): यदि scenario पास हुआ है तो true
- `result.error` (`string`): यदि scenario विफल हुआ तो error stack
- `result.duration` (`number`): मिलीसेकंड में scenario की अवधि
- `context` (`object`): Cucumber World ऑब्जेक्ट

### beforeAssertion {#beforeassertion}

हुक जो WebdriverIO assertion होने से पहले निष्पादित होता है।

पैरामीटर:

- `params`: assertion जानकारी
- `params.matcherName` (`string`): उस matcher का नाम जिसे टेस्ट ने कॉल किया (जैसे `toHaveTitle`)। किसी alias के लिए, यह alias का नाम होता है (जैसे `toBeExisting`, न कि `toExist`)।
- `params.expectedValue`: matcher में पास किया गया मान
- `params.options`: assertion विकल्प

### afterAssertion {#afterassertion}

हुक जो WebdriverIO assertion होने के बाद निष्पादित होता है।

पैरामीटर:

- `params`: assertion जानकारी
- `params.matcherName` (`string`): उस matcher का नाम जिसे टेस्ट ने कॉल किया (जैसे `toHaveTitle`)। किसी alias के लिए, यह alias का नाम होता है (जैसे `toBeExisting`, न कि `toExist`)।
- `params.expectedValue`: matcher में पास किया गया मान
- `params.options`: assertion विकल्प
- `params.result` (`object`): matcher का परिणाम, `pass` (`boolean`) और `message()` के साथ। जब मान अपेक्षित मान से मेल खाता है तो `pass` `true` होता है, `.not` के साथ भी: `.not` के साथ, assertion तब पास होता है जब `pass` `false` होता है।