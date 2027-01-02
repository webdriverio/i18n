---
id: debug-webdriverio-tests
title: WebdriverIO टेस्ट डीबग करें
description: "DevTools के साथ हर स्टेप का पेज, स्क्रीनशॉट, नेटवर्क रिक्वेस्ट और कंसोल आउटपुट दोबारा चलाकर पता करें कि कोई WebdriverIO टेस्ट आपकी मशीन पर या सिर्फ़ CI में क्यों फ़ेल होता है।"
---

फ़ेल होने वाला WebdriverIO टेस्ट आपको बताता है कि कौन-सा कमांड या असर्शन टूटा, लेकिन यह नहीं बताता कि उस समय पेज कैसा दिख रहा था, कौन-सी रिक्वेस्ट फ़ेल हुई या ब्राउज़र कंसोल में क्या लिखा था। [WebdriverIO DevTools](/docs/devtools) हर कमांड के लिए यह सब रिकॉर्ड करता है। फ़ेल होते टेस्ट को देखने, हर स्टेप की जाँच करने और उसे अपनी मशीन पर दोबारा चलाने के लिए **live mode** का उपयोग करें, और CI में हर फ़ेलियर की दोबारा चलाई जा सकने वाली फ़ाइल रखने के लिए **trace mode** का उपयोग करें। यह Mocha, Jasmine और Cucumber के साथ, डेस्कटॉप और मोबाइल ब्राउज़रों में और Appium ऐप्स में काम करता है। नेटिव ऐप में कोई पेज या ब्राउज़र कंसोल नहीं होता, इसलिए वहाँ DevTools इसके बजाय हर स्टेप का स्क्रीनशॉट और एलिमेंट ट्री रिकॉर्ड करता है; देखें [Mobile Testing](/docs/devtools/mobile)।

## DevTools सेट अप करें {#set-up-devtools}

सर्विस इंस्टॉल करें:

```sh
npm install @wdio/devtools-service --save-dev
```

इसे अपने कॉन्फ़िग में जोड़ें:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: ['devtools'],
}
```

इस सर्विस के लिए Node.js 22.23.4+, 24.22.1+ या 26.15.1+ और WebDriver BiDi वाला ब्राउज़र सेशन (Chrome 114+, Firefox 130+) ज़रूरी है, जिसे WebdriverIO अपने-आप सक्षम कर देता है। सभी विकल्प [WebdriverIO DevTools](/docs/devtools/wdio) पेज पर दिए गए हैं।

## अपनी मशीन पर फ़ेल होने वाले टेस्ट को डीबग करें {#debug-a-failing-test-on-your-machine}

फ़ेल होने वाला spec चलाएँ:

```sh
npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts
```

DevTools डैशबोर्ड एक नई ब्राउज़र विंडो में खुलता है और टेस्ट चलने के साथ-साथ भरता जाता है। रन खत्म होने पर:

1. साइडबार में फ़ेल हुआ टेस्ट चुनें। **Actions** सूची उसके कमांड उसी क्रम में दिखाती है जिसमें वे चले थे, और जो कमांड फ़ेल हुआ वह चिह्नित होता है।
2. कोई कमांड चुनें। ब्राउज़र पेन पेज को वैसा ही दिखाता है जैसा वह उस कमांड के बाद था, ताकि आप देख सकें कि जिस एलिमेंट की आपको उम्मीद थी वह मौजूद था, छिपा हुआ था या ढका हुआ था।
3. कारण खोजने के लिए नीचे के टैब का उपयोग करें:

| आप जानना चाहते हैं | कहाँ देखें |
| --- | --- |
| एरर और वह लाइन जिसने उसे उत्पन्न किया | **Errors**, फिर टेस्ट कोड देखने के लिए **Source** |
| चुना गया कमांड किन आर्ग्युमेंट्स के साथ कॉल हुआ और उसने क्या लौटाया | **Log** |
| क्या कोई API कॉल फ़ेल हुई या उसने कुछ अप्रत्याशित लौटाया | **Network**, फिर किसी रिक्वेस्ट के हेडर, स्टेटस और टाइमिंग देखने के लिए उसे चुनें |
| क्या ऐप ने कोई एरर लॉग किया या कोई एक्सेप्शन फेंका | **Console** |

4. टेस्ट या ऐप ठीक करें, फिर केवल उसी टेस्ट को दोबारा चलाने के लिए टेस्ट की पंक्ति पर ▶ पर क्लिक करें। रीरन एक नई टेस्ट प्रोसेस शुरू करता है, इसलिए यह आपका संपादित कोड चलाता है, और उसी विंडो में स्ट्रीम होता है।

इसके बजाय टेस्ट में किसी बिंदु पर रुककर हाथ से कमांड आज़माने के लिए [`browser.debug()`](/docs/debugging#the-debug-command) का उपयोग करें।

## ऐसे टेस्ट को डीबग करें जो लोकल पर पास होता है लेकिन CI में फ़ेल होता है {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI में डैशबोर्ड खोलने के लिए कोई स्क्रीन नहीं होती, इसलिए इसके बजाय एक ट्रेस रिकॉर्ड करें। केवल CI में trace mode पर स्विच करें, और केवल फ़ेल हुए टेस्ट रखें:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
            : {}
        ]
    ]
}
```

हर worker के अंत में सर्विस रखे गए हर ट्रेस का पाथ प्रिंट करती है:

```text
DevTools trace saved to /path/to/project/test-results/login_e2e-logs-in-chrome/trace.zip
```

ट्रेस आपके WebdriverIO कॉन्फ़िग के बगल में एक `test-results/` फ़ोल्डर में लिखे जाते हैं, या अगर आपने `outputDir` सेट किया है तो उसके अंदर। पास होने वाला टेस्ट कुछ नहीं लिखता, इसलिए सफल रन के बाद अपलोड करने के लिए कुछ नहीं बचता। फ़ोल्डर को बिल्ड आर्टिफ़ैक्ट के रूप में अपलोड करें। GitHub Actions पर:

```yaml title=".github/workflows/test.yml"
      - name: Run tests
        run: npx wdio run wdio.conf.ts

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

ट्रेस खोलने के लिए, आर्टिफ़ैक्ट डाउनलोड करें, उसे अनज़िप करें और चलाएँ:

```sh
npx show-trace test-results/
```

[trace player](/docs/devtools/trace-player) हर टेस्ट को उसके परिणाम के साथ सूचीबद्ध करता है, फ़ेलियर सबसे पहले। इसमें डैशबोर्ड वाले ही टैब हैं, साथ ही DOM टाइम-ट्रैवल, काम करने वाला सेलेक्टर कॉपी करने के लिए **A11y** टैब और रन की एक स्क्रब करने योग्य फ़िल्मस्ट्रिप भी है। कुछ भी इंस्टॉल किए बिना ट्रेस खोलने के लिए, फ़ोल्डर को [trace.webdriver.io](https://trace.webdriver.io) पर ड्रॉप करें; फ़ाइल आपके ब्राउज़र टैब में ही पढ़ी जाती है और कहीं अपलोड नहीं होती।

ट्रेस डिफ़ॉल्ट रूप से पासवर्ड फ़ील्ड और `Authorization`, `Cookie` और `Set-Cookie` हेडर को मास्क करते हैं। ट्रेस शेयर करने से पहले API टोकन जैसी अन्य वैल्यू के लिए [`secrets`](/docs/devtools/dashboard#secret-redaction) विकल्प जोड़ें।

## फ़्लेकी टेस्ट को डीबग करें {#debug-a-flaky-test}

फ़्लेकी टेस्ट एक रन में फ़ेल होता है और अगले में पास हो जाता है। दो लॉग को साथ-साथ पढ़ने के बजाय दोनों रन की तुलना करें।

अपनी मशीन पर, फ़ेल हुए टेस्ट की पंक्ति पर होवर करें और ▶ के बगल में बग-और-प्ले आइकन पर क्लिक करें। [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) फ़ेल हुए रन को रखता है, टेस्ट को दोबारा चलाता है, और **Compare** टैब खोलता है जिसमें दोनों रन कमांड-दर-कमांड संरेखित होते हैं। पहला कमांड जहाँ वे अलग होते हैं, असर्शन की अपेक्षित और प्राप्त वैल्यू के साथ हाइलाइट किया जाता है।

CI में, फ़ेल हुए टेस्ट को एक बार रीट्राई करें, और पिछले सेक्शन की पॉलिसी बदलें ताकि यह उन सभी टेस्ट को भी रखे जिन्हें रीट्राई की ज़रूरत पड़ी:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    mochaOpts: {
        retries: 1
    },
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
            : {}
        ]
    ]
}
```

हर प्रयास अपना अलग फ़ोल्डर लिखता है, उदाहरण के लिए पहले प्रयास के लिए `test-results/login_e2e-logs-in-chrome/trace.zip` और रीट्राई के लिए `test-results/login_e2e-logs-in-chrome-retry1/trace.zip`, ताकि आप फ़ेल हुए प्रयास को पास हुए प्रयास के बगल में खोल सकें। `specFileRetries` से सेट किए गए रीट्राई एक नए worker में चलते हैं और उन्हें रीट्राई के रूप में ट्रैक नहीं किया जाता; फ़्रेमवर्क के अपने रीट्राई (`mochaOpts.retries` या `cucumberOpts.retry`) का उपयोग करें। अन्य पॉलिसी [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy) के अंतर्गत सूचीबद्ध हैं।

## किसी फ़ेलियर को कोडिंग एजेंट को सौंपें {#hand-a-failure-to-a-coding-agent}

हर ट्रेस में `transcript.md` होता है, जो टेस्ट के कमांड का उनके सेलेक्टर, वैल्यू और एरर के साथ एक Markdown सारांश है। अपने एजेंट को फ़ेल हुए टेस्ट के फ़ोल्डर की ओर निर्देशित करें और उससे पहले `transcript.md` पढ़ने को कहें, या ट्रांसक्रिप्ट और फ़ेल होने वाले एरर को किसी चैट में पेस्ट करने के लिए प्लेयर के **Transcript** टैब पर **Copy** पर क्लिक करें। ट्रेस को ऐसी सादी फ़ाइलों के रूप में लिखने के लिए जिन्हें एजेंट बिना अनज़िप किए पढ़ सके, `traceFormat: 'ndjson-directory'` सेट करें। बाकी सेटअप [AI Agents](/docs/ai-agents) में बताया गया है।

## समस्या निवारण {#troubleshooting}

**फ़ेल हुए रन के बाद `test-results/` खाली है।** जाँचें कि जॉब `CI` सेट के साथ चलता है, ताकि ऊपर दिया गया कॉन्फ़िग trace mode चुने, और आउटपुट में `DevTools trace saved to` लाइन देखें। `tracePolicy: 'retain-on-failure'` के साथ, जो टेस्ट फ़ेल हुआ और फिर रीट्राई पर पास हो गया, उसे पास माना जाता है और रखा नहीं जाता; उसे रखने के लिए `'retain-on-failure-and-retries'` का उपयोग करें।

**नेटिव ऐप के लिए Network टैब खाली है।** नेटिव ऐप में रिक्वेस्ट पढ़ने के लिए कोई पेज नहीं होता, और Appium WebDriver BiDi प्रदान नहीं करता। appium-interceptor प्लगइन से ऐप का ट्रैफ़िक कैप्चर करें, जो Appium 3 के साथ Android पर काम करता है, जैसा कि [Native app network](/docs/devtools/mobile#native-app-network) में बताया गया है। Appium सेशन के लिए, capability ब्लॉक में `'wdio:enforceWebDriverClassic': true` भी सेट करें।

## अगले कदम {#next-steps}

- [Trace Mode](/docs/devtools/wdio/trace-mode): ग्रैन्युलैरिटी, रिटेंशन, स्क्रीनशॉट और वीडियो सहित हर ट्रेस विकल्प।
- [Trace Player](/docs/devtools/trace-player): प्लेयर के टैब, कीबोर्ड शॉर्टकट और शेयर करने योग्य लिंक।
- [Mobile Testing](/docs/devtools/mobile): Android और iOS पर Appium टेस्ट डीबग करें।
- [Allure Integration](/docs/devtools/allure): ट्रेस को Allure रिपोर्ट से जोड़ें।
- [Debugging](/docs/debugging): `browser.debug()`, IDE ब्रेकपॉइंट और प्रोफ़ाइलिंग।