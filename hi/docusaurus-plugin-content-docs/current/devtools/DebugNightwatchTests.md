---
id: debug-nightwatch-tests
title: Nightwatch टेस्ट डीबग करें
description: "Nightwatch.js टेस्ट को बिना बदले डीबग करें, हर कमांड का पेज, स्क्रीनशॉट, नेटवर्क रिक्वेस्ट और कंसोल आउटपुट रीप्ले करके, अपनी मशीन पर और CI में।"
---

एक फेल होता Nightwatch टेस्ट आपको बताता है कि कौन-सी कमांड या assertion टूटी, लेकिन यह नहीं बताता कि उस समय पेज कैसा दिख रहा था, कौन-सी रिक्वेस्ट फेल हुई या ब्राउज़र कंसोल ने क्या कहा। [WebdriverIO DevTools](/docs/devtools) हर Nightwatch कमांड के लिए यह सब रिकॉर्ड करता है, आपके Nightwatch config में सिर्फ़ एक एंट्री से और आपकी टेस्ट फ़ाइलों में कोई बदलाव किए बिना। फेल होते टेस्ट को देखने, हर स्टेप की जाँच करने और उसे अपनी मशीन पर दोबारा चलाने के लिए **live mode** का उपयोग करें, और CI में फेल्योर की रीप्ले की जा सकने वाली फ़ाइल रखने के लिए **trace mode** का उपयोग करें। यह Nightwatch के `describe`/`it` और exports-object इंटरफ़ेस तथा Cucumber के साथ, डेस्कटॉप और मोबाइल ब्राउज़रों में और Appium ऐप्स में काम करता है। नेटिव ऐप में कोई पेज या ब्राउज़र कंसोल नहीं होता, इसलिए वहाँ DevTools इसके बजाय हर स्टेप का स्क्रीनशॉट और एलिमेंट ट्री रिकॉर्ड करता है; देखें [Mobile Testing](/docs/devtools/mobile)।

## DevTools सेट अप करें {#set-up-devtools}

एडैप्टर इंस्टॉल करें:

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

इसे अपने config में `globals` के रूप में जोड़ें:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools()
    }
  }
}
```

`'goog:loggingPrefs'` एडैप्टर को Chrome से नेटवर्क रिक्वेस्ट पढ़ने देता है। `webSocketUrl: true` इसे हर पेज की अपनी स्क्रिप्ट चलने से पहले अपना पेज रिकॉर्डर लोड करने देता है, ताकि नेविगेशन के ठीक बाद भी रीप्ले किया गया पेज सटीक रहे। एडैप्टर को Node.js 22.23.4+, 24.22.1+ या 26.15.1+ और Nightwatch 3 या उसके बाद का संस्करण चाहिए। Cucumber के लिए, इसके hooks भी रजिस्टर करें जैसा कि [Nightwatch DevTools](/docs/devtools/nightwatch#cucumber--bdd) पेज पर दिखाया गया है।

आपके टेस्ट जैसे हैं वैसे ही रहते हैं। यह एक साधारण Nightwatch टेस्ट है:

```js title="tests/login.js"
describe('login', function () {
  it('logs in with valid credentials', function (browser) {
    browser
      .navigateTo('https://the-internet.herokuapp.com/login')
      .setValue('#username', 'tomsmith')
      .setValue('#password', 'SuperSecretPassword!')
      .click('button[type="submit"]')
      .assert.textContains('#flash', 'You logged into a secure area')
  })
})
```

## अपनी मशीन पर फेल होते टेस्ट को डीबग करें {#debug-a-failing-test-on-your-machine}

फेल होने वाला टेस्ट चलाएँ:

```sh
npx nightwatch tests/login.js
```

DevTools डैशबोर्ड एक नई ब्राउज़र विंडो में खुलता है और टेस्ट चलने के साथ भरता जाता है। टेस्ट खत्म होने के बाद भी रन खुला रहता है ताकि आप नतीजे देख सकें; इसे खत्म करने के लिए डैशबोर्ड विंडो बंद करें। फिर:

1. साइडबार में फेल हुआ टेस्ट चुनें। **Actions** सूची उसकी कमांड्स को उसी क्रम में दिखाती है जिसमें वे चलीं, और जो फेल हुई वह चिह्नित होती है।
2. एक कमांड चुनें। ब्राउज़र पैन पेज को वैसा ही दिखाता है जैसा वह उस कमांड के बाद था, ताकि आप देख सकें कि जिस एलिमेंट की आपको उम्मीद थी वह मौजूद था, छिपा हुआ था या ढका हुआ था।
3. कारण खोजने के लिए नीचे के टैब का उपयोग करें:

| आप जानना चाहते हैं | देखें |
| --- | --- |
| एरर और वह लाइन जिसने उसे उत्पन्न किया | **Errors**, फिर टेस्ट कोड देखने के लिए **Source** |
| चुनी गई कमांड किन मानों के साथ कॉल की गई और उसने क्या लौटाया | **Log** |
| क्या कोई API कॉल फेल हुई या कुछ अनपेक्षित लौटाया | **Network**, फिर उसके headers, status और timing के लिए कोई रिक्वेस्ट चुनें |
| क्या ऐप ने कोई एरर लॉग किया या exception फेंका | **Console** |

4. टेस्ट या ऐप ठीक करें, फिर केवल उस टेस्ट को दोबारा चलाने के लिए टेस्ट की पंक्ति पर ▶ क्लिक करें। रीरन आपके config के साथ Nightwatch को फिर से शुरू करता है, इसलिए यह आपका संपादित कोड चलाता है, और उसी विंडो में रिपोर्ट करता है।

`browser.assert` और `browser.verify` चेक, जिनमें `.not` वाले भी शामिल हैं, अपनी अलग पंक्तियों के रूप में दिखते हैं जिनमें अपेक्षित और वास्तविक मान होते हैं।

## ऐसे टेस्ट को डीबग करें जो लोकल पर पास होता है लेकिन CI में फेल होता है {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI में डैशबोर्ड खोलने के लिए कोई स्क्रीन नहीं होती, इसलिए इसके बजाय एक trace रिकॉर्ड करें। केवल CI में trace mode पर स्विच करें:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools(process.env.CI ? { mode: 'trace' } : {})
    }
  }
}
```

यह हर ब्राउज़र सेशन के लिए एक trace आपके टेस्ट के बगल में `test-results/` फ़ोल्डर में लिखता है। Cucumber scenarios और exports-object इंटरफ़ेस के लिए आप हर टेस्ट के लिए एक trace लिख सकते हैं और केवल फेल हुए traces रख सकते हैं:

```js
globals: nightwatchDevtools(process.env.CI
  ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
  : {})
```

`describe`/`it` इंटरफ़ेस के साथ, Nightwatch हर फ़ाइल में टेस्ट की शुरुआत का संकेत केवल एक बार देता है, इसलिए प्रति-टेस्ट trace पूरी फ़ाइल को कवर करता है और उसका नाम उसके पहले टेस्ट के नाम पर रखा जाता है। वहाँ डिफ़ॉल्ट प्रति सेशन एक trace ही रखें।

फ़ोल्डरों को build artifact के रूप में अपलोड करें। GitHub Actions पर:

```yaml title=".github/workflows/test.yml"
      - name: Upload DevTools traces
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v4
        with:
          name: devtools-traces
          path: |
            **/test-results/
            !**/node_modules/**
          if-no-files-found: ignore
```

traces खोलने के लिए, artifact डाउनलोड करें, उसे unzip करें और चलाएँ:

```sh
npx show-trace test-results/
```

[trace player](/docs/devtools/trace-player) हर trace को उसके परिणाम के साथ सूचीबद्ध करता है, फेल्योर पहले। इसमें डैशबोर्ड वाले ही टैब हैं, साथ ही DOM time-travel, **A11y** टैब और element overlay, जो एक CSS locator कॉपी करते हैं जिसे आप किसी Nightwatch कमांड में पेस्ट कर सकते हैं, और रन की एक स्क्रब करने योग्य filmstrip। बिना कुछ इंस्टॉल किए trace खोलने के लिए, फ़ोल्डर को [trace.webdriver.io](https://trace.webdriver.io) पर ड्रॉप करें; फ़ाइल आपके ब्राउज़र टैब में पढ़ी जाती है और कहीं अपलोड नहीं होती।

Traces डिफ़ॉल्ट रूप से password फ़ील्ड और `Authorization`, `Cookie` और `Set-Cookie` headers को मास्क करते हैं। trace साझा करने से पहले, API tokens जैसे अन्य मानों के लिए [`secrets`](/docs/devtools/dashboard#secret-redaction) विकल्प जोड़ें।

## एक flaky टेस्ट को डीबग करें {#debug-a-flaky-test}

एक flaky टेस्ट एक रन में फेल होता है और अगले में पास हो जाता है। दो लॉग साथ-साथ पढ़ने के बजाय दोनों रन की तुलना करें।

अपनी मशीन पर, फेल हुए टेस्ट की पंक्ति पर hover करें और ▶ के बगल में bug-and-play आइकन पर क्लिक करें। [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) फेल हुए रन को रखता है, टेस्ट को दोबारा चलाता है, और **Compare** टैब खोलता है जिसमें दोनों रन कमांड-दर-कमांड संरेखित होते हैं। पहली कमांड जहाँ वे अलग होते हैं, उसे assertion के अपेक्षित और प्राप्त मानों के साथ हाइलाइट किया जाता है।

CI में, Nightwatch का `--retries` एडैप्टर को बताए बिना उसी रन के भीतर टेस्ट को दोबारा चलाता है, इसलिए किसी trace को सिर्फ़ इसलिए नहीं रखा जा सकता कि टेस्ट को retry की ज़रूरत पड़ी: जो टेस्ट फेल हुआ और फिर पास हुआ, उसे पास गिना जाता है। CI में किसी flake को पकड़ने के लिए, जिन रन में आप उसे खोज रहे हैं उनमें हर trace रखें: `tracePolicy` को छोड़ दें, ताकि trace mode सब कुछ रखे, जैसा कि ऊपर के पहले CI config में है।

## किसी फेल्योर को coding agent को सौंपें {#hand-a-failure-to-a-coding-agent}

हर trace में `transcript.md` होती है, जो टेस्ट की कमांड्स का उनके selectors, मानों और errors के साथ एक Markdown सारांश है। अपने agent को फेल हुए टेस्ट के trace की ओर इंगित करें और उसे पहले `transcript.md` पढ़ने को कहें, या transcript और फेल होने वाले errors को किसी चैट में पेस्ट करने के लिए player के **Transcript** टैब पर **Copy** क्लिक करें।

## समस्या निवारण {#troubleshooting}

**Network टैब खाली है।** सेटअप में दिखाए अनुसार `desiredCapabilities` में `'goog:loggingPrefs': { performance: 'ALL' }` जोड़ें। कंसोल संदेशों और नेटवर्क रिक्वेस्ट को होते ही पाने के लिए, capabilities में `webSocketUrl: true` के साथ `nightwatchDevtools()` को `bidi: true` भी पास करें।

**लॉग में `Could not find nightwatch config` और `test rerun will be unavailable` दिखता है।** ▶ और Preserve & Rerun बटन आपकी config फ़ाइल के साथ Nightwatch को फिर से शुरू करते हैं, इसलिए एडैप्टर को उसे ढूँढना होता है। यह `--config` (या `-c`) के साथ पास की गई फ़ाइल का उपयोग करता है, अन्यथा वर्तमान फ़ोल्डर या उसके ऊपर के किसी फ़ोल्डर में पहली `nightwatch.conf.*` फ़ाइल का। `--config` पास करें या Nightwatch को config फ़ाइल वाले फ़ोल्डर या उसके नीचे के किसी फ़ोल्डर से चलाएँ।

**टेस्ट खत्म होने के बाद रन समाप्त नहीं होता।** live mode में रन आपके डैशबोर्ड विंडो बंद करने का इंतज़ार करता है। विंडो खुली छोड़कर इसे समाप्त करने के लिए Ctrl+C दबाएँ, या CI में trace mode का उपयोग करें।

## अगले कदम {#next-steps}

- [Nightwatch DevTools](/docs/devtools/nightwatch): हर विकल्प, Cucumber सेटअप, screencasts और BiDi capture।
- [Trace Mode](/docs/devtools/wdio/trace-mode): एक trace में क्या होता है और granularity तथा retention कैसे काम करते हैं।
- [Trace Player](/docs/devtools/trace-player): player के टैब, keyboard shortcuts और साझा करने योग्य links।
- [Mobile Testing](/docs/devtools/mobile): Android और iOS पर Appium टेस्ट डीबग करें।