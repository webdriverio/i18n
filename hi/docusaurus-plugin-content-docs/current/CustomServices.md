---
id: customservices
title: कस्टम सर्विसेज़
description: "testrunner hooks का उपयोग करके WDIO testrunner के लिए एक कस्टम launcher या worker सर्विस लिखें, सर्विस त्रुटियों को संभालें और इसे NPM पर प्रकाशित करें।"
---

आप अपनी ज़रूरतों के अनुसार WDIO test runner के लिए अपनी खुद की कस्टम सर्विस लिख सकते हैं।

सर्विसेज़ ऐसे ऐड-ऑन हैं जो टेस्ट को सरल बनाने, आपके टेस्ट सूट को प्रबंधित करने और परिणामों को एकीकृत करने के लिए पुन: प्रयोज्य लॉजिक हेतु बनाए जाते हैं। सर्विसेज़ के पास वे सभी [hooks](/docs/configurationfile) उपलब्ध होते हैं जो `wdio.conf.js` में उपलब्ध हैं।

दो प्रकार की सर्विसेज़ परिभाषित की जा सकती हैं: एक launcher सर्विस, जिसके पास केवल `onPrepare`, `onWorkerStart`, `onWorkerEnd` और `onComplete` hook तक पहुँच होती है, जो प्रति टेस्ट रन केवल एक बार निष्पादित होते हैं, और एक worker सर्विस, जिसके पास अन्य सभी hooks तक पहुँच होती है और जो प्रत्येक worker के लिए निष्पादित होती है। ध्यान दें कि आप दोनों प्रकार की सर्विसेज़ के बीच (ग्लोबल) वेरिएबल साझा नहीं कर सकते क्योंकि worker सर्विसेज़ एक अलग (worker) प्रोसेस में चलती हैं।

एक launcher सर्विस को इस प्रकार परिभाषित किया जा सकता है:

```js
export default class CustomLauncherService {
    // यदि कोई hook एक promise लौटाता है, तो WebdriverIO आगे बढ़ने के लिए उस promise के resolve होने तक प्रतीक्षा करेगा।
    async onPrepare(config, capabilities) {
        // TODO: सभी workers लॉन्च होने से पहले कुछ करें
    }

    onComplete(exitCode, config, capabilities) {
        // TODO: workers के बंद होने के बाद कुछ करें
    }

    // कस्टम सर्विस मेथड्स ...
}
```

जबकि एक worker सर्विस कुछ इस तरह दिखनी चाहिए:

```js
export default class CustomWorkerService {
    /**
     * `serviceOptions` में सर्विस से संबंधित सभी विकल्प होते हैं
     * उदा. यदि इस प्रकार परिभाषित किया गया हो:
     *
     * ```
     * services: [['custom', { foo: 'bar' }]]
     * ```
     *
     * तो `serviceOptions` पैरामीटर होगा: `{ foo: 'bar' }`
     */
    constructor (serviceOptions, capabilities, config) {
        this.options = serviceOptions
    }

    /**
     * यह browser ऑब्जेक्ट यहाँ पहली बार पास किया जाता है
     */
    async before(config, capabilities, browser) {
        this.browser = browser

        // TODO: सभी टेस्ट चलने से पहले कुछ करें, उदा.:
        await this.browser.setWindowSize(1024, 768)
    }

    after(exitCode, config, capabilities) {
        // TODO: सभी टेस्ट चलने के बाद कुछ करें
    }

    beforeTest(test, context) {
        // TODO: प्रत्येक Mocha/Jasmine टेस्ट रन से पहले कुछ करें
    }

    beforeScenario(test, context) {
        // TODO: प्रत्येक Cucumber scenario रन से पहले कुछ करें
    }

    // अन्य hooks या कस्टम सर्विस मेथड्स ...
}
```

यह अनुशंसा की जाती है कि browser ऑब्जेक्ट को constructor में पास किए गए पैरामीटर के माध्यम से संग्रहीत किया जाए। अंत में दोनों प्रकार के workers को इस प्रकार expose करें:

```js
import CustomLauncherService from './launcher'
import CustomWorkerService from './service'

export default CustomWorkerService
export const launcher = CustomLauncherService
```

यदि आप TypeScript का उपयोग कर रहे हैं और यह सुनिश्चित करना चाहते हैं कि hook मेथड्स के पैरामीटर type safe हों, तो आप अपनी सर्विस क्लास को इस प्रकार परिभाषित कर सकते हैं:

```ts
import type { Capabilities, Options, Services } from '@wdio/types'

export default class CustomWorkerService implements Services.ServiceInstance {
    constructor (
        private _options: MyServiceOptions,
        private _capabilities: Capabilities.RemoteCapability,
        private _config: WebdriverIO.Config,
    ) {
        // ...
    }

    // ...
}
```

## सशर्त Worker सर्विसेज़ {#conditional-worker-services}

एक सर्विस यह तय कर सकती है कि उसके worker कोड की किसी टेस्ट रन या किसी विशेष worker के लिए आवश्यकता है या नहीं। इसके लिए दो वैकल्पिक जाँचें हैं:

| जाँच | यह कहाँ चलती है | आर्ग्युमेंट्स | `false` लौटाने का प्रभाव |
| --- | --- | --- | --- |
| नामित मॉड्यूल export `shouldLoad` | Launcher प्रोसेस, सर्विस मॉड्यूल import करने के बाद | कॉन्फ़िगरेशन, सभी कॉन्फ़िगर की गई capabilities | सर्विस मॉड्यूल किसी भी worker में import नहीं किया जाता। इसकी launcher सर्विस फिर भी चलती है। |
| स्टैटिक worker सर्विस मेथड `shouldRun` | Worker प्रोसेस, सर्विस बनाने से पहले | सर्विस विकल्प, उस worker की capabilities, कॉन्फ़िगरेशन | Worker सर्विस नहीं बनाई जाती, इसलिए उस worker में इसका कोई भी hook नहीं चलता। |

नाम या पाथ द्वारा कॉन्फ़िगर किए गए सर्विस मॉड्यूल के लिए `shouldLoad(config, capabilities)` का उपयोग करें। यह पूरे पैकेज के स्तर का निर्णय है: यदि एक ही सर्विस अलग-अलग विकल्पों के साथ एक से अधिक बार दिखाई देती है, तो परिणाम उन सभी प्रविष्टियों पर लागू होता है। उदाहरण के लिए, रिमोट क्रेडेंशियल्स की आवश्यकता वाली एक कस्टम सर्विस यह export कर सकती है:

```js
// wdio-custom-service/index.js
import CustomLauncherService from './launcher.js'
import CustomWorkerService from './service.js'

export function shouldLoad(config, capabilities) {
    return Boolean(config.user && config.key)
}

export default CustomWorkerService
export const launcher = CustomLauncherService
```

प्रत्येक सर्विस प्रविष्टि और worker के लिए अलग-अलग निर्णय लेने हेतु `static shouldRun(options, capabilities, config)` का उपयोग करें। यह सीधे `services` में पास की गई कस्टम सर्विस क्लासेज़ के साथ भी काम करता है। उदाहरण के लिए, यह सर्विस अपने hooks को एक कॉन्फ़िगर किए गए ब्राउज़र तक सीमित कर सकती है:

```js
// wdio-custom-service/service.js
export default class CustomWorkerService {
    static shouldRun(options, capabilities, config) {
        return !options.browserName || options.browserName === capabilities.browserName
    }

    before(capabilities, specs, browser) {
        // केवल उन्हीं workers में चलता है जिन्होंने shouldRun पास किया हो।
    }
}
```

`services: [['custom', { browserName: 'chrome' }]]` के साथ, यह worker सर्विस केवल Chrome capabilities के लिए बनाई जाती है, बशर्ते पैकेज की `shouldLoad` जाँच भी इसकी अनुमति दे। `shouldRun` को कॉल करने के लिए worker को सर्विस मॉड्यूल import करना ही होगा; इस मेथड से `false` लौटाने पर न तो वह import रुकता है और न ही launcher सर्विस प्रभावित होती है।

दोनों जाँचें एक boolean या boolean का promise लौटा सकती हैं। WebdriverIO प्रत्येक परिणाम की प्रतीक्षा करता है, और केवल `false` ही लोडिंग या निर्माण को अक्षम करता है। इन जाँचों के बिना सर्विसेज़ का मौजूदा व्यवहार बना रहता है। Hooks वाले पहले से बनाए गए सर्विस ऑब्जेक्ट्स अपरिवर्तित रहते हैं।

यदि कोई भी जाँच throw या reject करती है, तो सर्विस इनिशियलाइज़ेशन एक ऐसी त्रुटि के साथ विफल हो जाता है जो सर्विस की पहचान बताती है। यह सर्विस hooks द्वारा throw की गई त्रुटियों से भिन्न है, जिनका वर्णन नीचे किया गया है।

## सर्विस त्रुटि प्रबंधन {#service-error-handling}

किसी सर्विस hook के दौरान throw की गई Error लॉग की जाएगी जबकि runner चलता रहेगा। यदि आपकी सर्विस में कोई hook test runner के setup या teardown के लिए महत्वपूर्ण है, तो runner को रोकने के लिए `webdriverio` पैकेज से expose किए गए `SevereServiceError` का उपयोग किया जा सकता है।

```js
import { SevereServiceError } from 'webdriverio'

export default class CustomServiceLauncher {
    async onPrepare(config, capabilities) {
        // TODO: सभी workers लॉन्च होने से पहले setup के लिए कुछ महत्वपूर्ण करें

        throw new SevereServiceError('Something went wrong.')
    }

    // कस्टम सर्विस मेथड्स ...
}
```

`beforeTest` और `afterTest` hooks में एक `SevereServiceError` runner के बजाय वर्तमान टेस्ट को विफल करता है, और runner अगले टेस्ट के साथ जारी रहता है। यह Node.js में चलाए गए Mocha और Jasmine टेस्ट पर लागू होता है; [browser runner](./Runner.md#browser-runner) के साथ त्रुटि केवल लॉग की जाती है।

## मॉड्यूल से सर्विस Import करें {#import-service-from-module}

अब इस सर्विस का उपयोग करने के लिए बस इसे `services` प्रॉपर्टी को असाइन करना है।

अपनी `wdio.conf.js` फ़ाइल को इस प्रकार संशोधित करें:

```js
import CustomService from './service/my.custom.service'

export const config = {
    // ...
    services: [
        /**
         * import की गई सर्विस क्लास का उपयोग करें
         */
        [CustomService, {
            someOption: true
        }],
        /**
         * सर्विस के absolute पाथ का उपयोग करें
         */
        ['/path/to/service.js', {
            someOption: true
        }]
    ],
    // ...
}
```

## NPM पर सर्विस प्रकाशित करें {#publish-service-on-npm}

WebdriverIO समुदाय द्वारा सर्विसेज़ को उपयोग करना और खोजना आसान बनाने के लिए, कृपया इन अनुशंसाओं का पालन करें:

* सर्विसेज़ को इस नामकरण परिपाटी का उपयोग करना चाहिए: `wdio-*-service`
* NPM keywords का उपयोग करें: `wdio-plugin`, `wdio-service`
* `main` एंट्री को सर्विस का एक instance `export` करना चाहिए
* उदाहरण सर्विसेज़: [`@wdio/sauce-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-sauce-service)

अनुशंसित नामकरण पैटर्न का पालन करने से सर्विसेज़ को नाम से जोड़ा जा सकता है:

```js
// wdio-custom-service जोड़ें
export const config = {
    // ...
    services: ['custom'],
    // ...
}
```

### प्रकाशित सर्विस को WDIO CLI और Docs में जोड़ें {#add-published-service-to-wdio-cli-and-docs}

हम हर उस नए प्लगइन की वास्तव में सराहना करते हैं जो अन्य लोगों को बेहतर टेस्ट चलाने में मदद कर सकता है! यदि आपने ऐसा कोई प्लगइन बनाया है, तो कृपया इसे आसानी से खोजे जाने योग्य बनाने के लिए हमारे CLI और docs में जोड़ने पर विचार करें।

कृपया निम्नलिखित परिवर्तनों के साथ एक pull request बनाएँ:

- CLI मॉड्यूल में [समर्थित सर्विसेज़](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L92-L128)) की सूची में अपनी सर्विस जोड़ें
- आधिकारिक Webdriver.io पेज पर अपने docs जोड़ने के लिए [सर्विस सूची](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/services.json) को अपडेट करें