---
id: customreporter
title: कस्टम रिपोर्टर
description: "@wdio/reporter के आधार पर WDIO टेस्टरनर के लिए एक कस्टम रिपोर्टर बनाएं, रनर इवेंट्स को हैंडल करें और इसे NPM पर प्रकाशित करें।"
---

आप WDIO टेस्ट रनर के लिए अपनी ज़रूरतों के अनुसार अपना खुद का कस्टम रिपोर्टर लिख सकते हैं। और यह आसान है!

आपको बस एक node मॉड्यूल बनाना है जो `@wdio/reporter` पैकेज से इनहेरिट करता हो, ताकि वह टेस्ट से संदेश प्राप्त कर सके।

बेसिक सेटअप कुछ इस तरह दिखना चाहिए:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    constructor(options) {
        /*
         * रिपोर्टर को डिफ़ॉल्ट रूप से आउटपुट स्ट्रीम में लिखने के लिए सेट करें
         */
        options = Object.assign(options, { stdout: true })
        super(options)
    }

    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

इस रिपोर्टर का उपयोग करने के लिए, आपको बस इसे अपने कॉन्फ़िगरेशन में `reporter` प्रॉपर्टी को असाइन करना है।


आपकी `wdio.conf.js` फ़ाइल कुछ इस तरह दिखनी चाहिए:

```js
import CustomReporter from './reporter/my.custom.reporter'

export const config = {
    // ...
    reporters: [
        /**
         * इम्पोर्ट की गई रिपोर्टर क्लास का उपयोग करें
         */
        [CustomReporter, {
            someOption: 'foobar'
        }],
        /**
         * रिपोर्टर के absolute path का उपयोग करें
         */
        ['/path/to/reporter.js', {
            someOption: 'foobar'
        }]
    ],
    // ...
}
```

आप रिपोर्टर को NPM पर भी प्रकाशित कर सकते हैं ताकि हर कोई इसका उपयोग कर सके। पैकेज का नाम अन्य रिपोर्टर्स की तरह `wdio-<reportername>-reporter` रखें, और इसे `wdio` या `wdio-reporter` जैसे कीवर्ड्स के साथ टैग करें।

## इवेंट हैंडलर {#event-handler}

आप टेस्टिंग के दौरान ट्रिगर होने वाले कई इवेंट्स के लिए एक इवेंट हैंडलर रजिस्टर कर सकते हैं। निम्नलिखित सभी हैंडलर्स को वर्तमान स्थिति और प्रगति के बारे में उपयोगी जानकारी वाले payloads प्राप्त होंगे।

इन payload ऑब्जेक्ट्स की संरचना इवेंट पर निर्भर करती है, और यह सभी फ्रेमवर्क्स (Mocha, Jasmine, Cucumber और Vitest) में एक समान होती है। एक बार जब आप कस्टम रिपोर्टर इम्प्लीमेंट कर लेते हैं, तो यह सभी फ्रेमवर्क्स के लिए काम करना चाहिए।

निम्नलिखित सूची में वे सभी संभावित मेथड्स हैं जिन्हें आप अपनी रिपोर्टर क्लास में जोड़ सकते हैं:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onRunnerStart() {}
    onBeforeCommand() {}
    onAfterCommand() {}
    onSuiteStart() {}
    onHookStart() {}
    onHookEnd() {}
    onTestStart() {}
    onTestPass() {}
    onTestFail() {}
    onTestRetry() {}
    onTestSkip() {}
    onTestPending() {}
    onTestEnd() {}
    onContextEnd() {} // प्रायोगिक, "रिपोर्टर और पैरेलल टेस्ट" देखें
    onSuiteRetry() {}
    onUnitStart() {} // प्रायोगिक, unit API देखें
    onUnitRetry() {} // प्रायोगिक, unit API देखें
    onUnitEnd() {} // प्रायोगिक, unit API देखें
    onSuiteEnd() {}
    onRunnerEnd() {}
}
```

मेथड्स के नाम काफ़ी हद तक स्वयं-व्याख्यात्मक हैं।

`onTestPass`, `onTestFail`, `onTestSkip` या `onTestPending` के बाद, हर फ्रेमवर्क उसी टेस्ट के लिए `onTestEnd` को कॉल करता है: Cucumber भी, हर स्टेप के लिए (या `scenarioLevelReporter` के साथ हर scenario के लिए)। जब किसी टेस्ट को retry किया जाता है, तो उसका विफल प्रयास `onTestRetry` के साथ समाप्त होता है और उसे कोई `onTestEnd` नहीं मिलता। स्टेप लेवल पर Cucumber के साथ, scenario को retry किया जाता है: जो स्टेप विफल होता है उसे `onTestFail` के बजाय `onTestRetry` मिलता है, विफल प्रयास का हर स्टेप सामान्य रूप से `onTestEnd` के साथ समाप्त होता है, और `onSuiteRetry` अगला प्रयास शुरू करता है और विफल प्रयास के स्टेप्स को `this.counts` से हटा देता है (`this.counts.hooks` हर प्रयास के हुक्स रखता है, जैसा कि Mocha retry में होता है)। `onSuiteRetry` नया `suite.retries` और विफल प्रयास के टेस्ट्स और हुक्स देखता है; base इसके बाद उन्हें साफ़ कर देता है। किसी टेस्ट के लिए अपना काम `onTestEnd` में पूरा करें, परिणाम वाले मेथड्स में नहीं। Cucumber का `BeforeAll` या `AfterAll` किसी भी scenario के बाहर एक बार चलता है: यह शुरू होने पर `onHookStart` के रूप में और समाप्त होने पर `onHookEnd` के रूप में आता है (विफल होने पर `error` के साथ), feature suite के अंतर्गत, `hookKind` `beforeAll` / `afterAll` और feature के uid पर सेट `hookSuiteUid` के साथ। पास होने वाला हुक भी आता है, ताकि उसके body के कमांड्स और लॉग्स उसी के हों। WebdriverIO के अपने `beforeFeature` / `afterFeature` हुक्स कोई हुक इवेंट नहीं भेजते।

किसी विशेष इवेंट पर कुछ प्रिंट करने के लिए, `this.write(...)` मेथड का उपयोग करें, जो पैरेंट `WDIOReporter` क्लास द्वारा प्रदान किया जाता है। यह कंटेंट को या तो `stdout` पर, या एक लॉग फ़ाइल में स्ट्रीम करता है (रिपोर्टर के विकल्पों के आधार पर)।

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

ध्यान दें कि आप किसी भी तरह से टेस्ट निष्पादन को स्थगित नहीं कर सकते।

सभी इवेंट हैंडलर्स को synchronous रूटीन्स निष्पादित करने चाहिए (अन्यथा आप race conditions में फंस जाएंगे)।

[उदाहरण सेक्शन](https://github.com/webdriverio/webdriverio/tree/main/examples/wdio) को अवश्य देखें जहाँ आपको एक उदाहरण कस्टम रिपोर्टर मिलेगा जो हर इवेंट के लिए इवेंट का नाम प्रिंट करता है।

यदि आपने एक ऐसा कस्टम रिपोर्टर इम्प्लीमेंट किया है जो समुदाय के लिए उपयोगी हो सकता है, तो Pull Request बनाने में संकोच न करें ताकि हम रिपोर्टर को सार्वजनिक रूप से उपलब्ध करा सकें!

साथ ही, यदि आप WDIO टेस्टरनर को `Launcher` इंटरफ़ेस के माध्यम से चलाते हैं, तो आप कस्टम रिपोर्टर को फ़ंक्शन के रूप में इस प्रकार लागू नहीं कर सकते:

```js
import Launcher from '@wdio/cli'

import CustomReporter from './reporter/my.custom.reporter'

const launcher = new Launcher('/path/to/config.file.js', {
    // यह काम नहीं करेगा, क्योंकि CustomReporter serializable नहीं है
    reporters: ['dot', CustomReporter]
})
```

## रिपोर्टर और पैरेलल टेस्ट {#reporters-and-parallel-tests}

[एक spec फ़ाइल में पैरेलल टेस्ट](./ParallelTests.md) के साथ, एक spec फ़ाइल के टेस्ट एक-दूसरे पर ओवरलैप होते हैं: एक टेस्ट का `onTestStart` दूसरे के `onTestEnd` से पहले आ सकता है, और अलग-अलग टेस्ट्स के कमांड्स आपस में मिल जाते हैं। `WDIOReporter` आपके लिए इसे संभालता है। पैरेलल मोड में फ्रेमवर्क इवेंट्स दो अतिरिक्त फ़ील्ड्स रखते हैं:

- `suite:start`, `hook:start` और `test:start` पर `parentUid`: स्वामी suite का uid (top-level suite के लिए `null`)। रिपोर्टर suite, हुक या टेस्ट को उसी suite में जोड़ता है, न कि उस suite में जो सबसे आख़िर में शुरू हुआ।
- टेस्ट और कमांड इवेंट्स पर `contextId`: टेस्ट का browsing context। रिपोर्टर कमांड आउटपुट को उस टेस्ट में जोड़ता है जो उस context में चला। Vitest के साथ, किसी concurrent टेस्ट (`test.concurrent`, `describe.concurrent`) वाली spec फ़ाइल के सभी टेस्ट्स के पास `contextId` होता है: Vitest टेस्ट का id, न कि कोई browsing context।

जब इवेंट में ये फ़ील्ड्स होते हैं, तो टेस्ट, हुक और suite stats इन्हें रखते हैं: `onTestEnd(test)` में, `test.contextId` टेस्ट का browsing context है और `test.parentUid` उसके suite का uid। पैरेलल मोड के बिना, stats में ऐसी कोई प्रॉपर्टी नहीं होती।

इसलिए रिपोर्टर के `suites`, `tests` और `hooks` ट्री सही होते हैं। यदि आपका रिपोर्टर अपना स्वयं का state रखता है, तो एक ही वर्तमान टेस्ट को ट्रैक करने के बजाय उसे टेस्ट या suite के `uid` से key करें।

बिना इवेंट के आने वाला आउटपुट, जैसे console आउटपुट या कोई कस्टम `process.emit` इवेंट, का कोई `uid` नहीं होता। उस टेस्ट को पाने के लिए जिसके browsing context ने इसे लिखा, `this.getContextTest()` को कॉल करें। पैरेलल मोड में यह उस context में सबसे आख़िर में शुरू हुआ टेस्ट लौटाता है, उसके `test:end` के बाद भी, जब उसके `afterEach` और `after` हुक्स चलते हैं, और `undefined` लौटाता है जब उस context में कोई टेस्ट शुरू नहीं हुआ या उसके `context:end` के बाद; पैरेलल मोड के बिना यह सबसे आख़िर में शुरू हुआ टेस्ट लौटाता है। पैरेलल टेस्ट के `before()` हुक्स उसके `test:start` से पहले चलते हैं, इसलिए अभी तक कोई टेस्ट उस context का स्वामी नहीं होता; `this.getContextId()` raw context id लौटाता है, जो पूरे टेस्ट के दौरान समान रहता है।

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestStart(test) {
        this.write(`start ${test.uid} ${test.title}\n`)
    }
    onTestEnd(test) {
        this.write(`end   ${test.uid} ${test.state}\n`)
    }
}
```

कुछ फ्रेमवर्क्स विफल हुक की त्रुटि को एक बार, किसी टेस्ट की विफलता के रूप में गिनते हैं। Vitest `beforeEach` और `afterEach` के लिए ऐसा करता है: टेस्ट हुक की त्रुटि के साथ विफल होता है। ऐसे हुक में `hook.failedTestUid` होता है, यानी उस टेस्ट का uid, और टेस्ट में भी वह त्रुटि होती है (`test.errors` में, उसकी अपनी त्रुटि के साथ, जब टेस्ट body भी विफल हुआ हो)। हुक को विफल के रूप में दिखाएं, लेकिन इसे एक और विफलता के रूप में न गिनें। जिस प्रयास को Vitest फिर से चलाता है (`retry`), उसके हुक्स में भी `hook.retried === true` होता है; उस प्रयास की त्रुटि उसके `test:retry` (`onTestRetry`) पर होती है, और उसके टेस्ट stats में `test.retried === true` होता है (हर फ्रेमवर्क के साथ)। विफलताओं को गिनने के लिए, `@wdio/reporter` के helper `hookCountsAsFailure(hook)` का उपयोग करें और `test.retried` वाले टेस्ट्स को छोड़ दें, ताकि आपका रिपोर्टर WebdriverIO रिपोर्टर्स के समान नियम का पालन करे:

```js
import WDIOReporter, { hookCountsAsFailure } from '@wdio/reporter'

export default class CountingReporter extends WDIOReporter {
    failures = 0
    onHookEnd(hook) {
        if (hookCountsAsFailure(hook)) {
            this.failures++
        }
    }
    onTestFail(test) {
        this.failures++
    }
    onTestRetry() {
        // retry किया गया प्रयास नहीं गिना जाता: test:fail के बजाय इसका test:retry आता है
    }
}
```

`failedTestUid`, `retried` और `hookCountsAsFailure` प्रायोगिक हैं।

पैरेलल टेस्ट के `afterEach` और `after` हुक्स उसके `test:end` के बाद चलते हैं। यह जानने के लिए कि कोई context कब समाप्त हुआ, `onContextEnd(payload)` का उपयोग करें। इसे टेस्ट के अंतिम हुक के बाद कॉल किया जाता है (Cucumber के साथ: scenario के अंतिम प्रयास के `After` हुक्स के बाद), और इसके बाद context कोई और इवेंट नहीं भेजता। payload में `cid`, `specs`, `uid` (context का अंतिम टेस्ट; बिना स्टेप वाले Cucumber scenario के लिए, वह scenario) और `contextId` होते हैं। आपका रिपोर्टर उस context के लिए जो कुछ रखता है, उसे वहीं बंद करें या लिखें।

:::warning Experimental

`context:end` और `onContextEnd` प्रायोगिक हैं: फ़िलहाल केवल Mocha और Cucumber `parallelMode` तथा Vitest concurrent टेस्ट्स ही इन्हें भेजते हैं, और नाम तथा payload बदल सकते हैं।

:::

### Units {#units}

एक unit एक टेस्ट या scenario होता है, उसके सभी प्रयासों के साथ। पैरेलल मोड में, एक unit एक browsing context होता है, उसके पहले इवेंट से `context:end` तक। क्रमिक (sequential) रन में, एक unit एक टेस्ट होता है, या एक Cucumber scenario (स्टेप लेवल पर, scenario का suite)। दोनों मोड्स में, रिपोर्टर के प्रति-टेस्ट state के लिए unit ही उपयोग की जाने वाली key है।

एक `ReporterUnit` में ये फ़ील्ड्स होते हैं:

| फ़ील्ड | विवरण |
|-------|-------------|
| `contextId` | पैरेलल unit का browsing context। क्रमिक रन में `undefined`। |
| `stats` | scenario (Cucumber स्टेप लेवल) या टेस्ट। इसके शुरू होने से पहले `undefined`, उदाहरण के लिए Mocha `parallelMode` के `before all` हुक में (इसका unit `hook:start` पर खुलता है)। |
| `test` | वह टेस्ट या स्टेप जो unit में सबसे आख़िर में शुरू हुआ। |
| `attempt` | पहले प्रयास के लिए `0`। यह अगले प्रयास की शुरुआत में बदलता है: अगले `test:start` पर, या स्टेप लेवल पर Cucumber scenario के लिए `suite:retry` पर। |
| `ended` | `onUnitEnd` से आगे `true`। |

रिपोर्टर इन मेथड्स को कॉल करता है। इनमें, `getContextUnit()`, `unitState()` और `attemptState()` इवेंट के unit का उपयोग करते हैं:

- `onUnitStart(unit)`: किसी पैरेलल context के पहले इवेंट पर (समाप्त हो चुके context में `test:start`, `test:pending` या scenario `suite:start` एक नया unit शुरू करता है), या किसी क्रमिक टेस्ट या scenario पर।
- `onUnitRetry(unit)`: कोई प्रयास विफल हुआ और फिर से चलता है (`test:retry`, `suite:retry`)। यह base द्वारा प्रयास के stats साफ़ करने से पहले आता है।
- `onUnitEnd(unit)`: `context:end` पर। क्रमिक रन में, टेस्ट के `afterEach` हुक्स के बाद (अगले हुक, टेस्ट या suite इवेंट पर), या scenario के `suite:end` पर। बिना `test:end` वाला टेस्ट तब समाप्त होता है जब अगला unit शुरू होता है या उसके suite के अंत में। अन्यथा unit `runner:end` पर समाप्त होता है। `onUnitEnd`, `onContextEnd` के बाद और scenario के `onSuiteEnd` के बाद आता है, ताकि ये मेथड्स अभी भी खुले unit को देख सकें। unit को समाप्त करने वाले किसी भी अन्य इवेंट (अगला हुक, टेस्ट या suite, `runner:end`) पर, यह उस इवेंट के `on*` मेथड से पहले आता है।

unit को खोजने और उसके लिए state रखने हेतु इन मेथड्स का उपयोग करें:

- `this.getContextUnit(contextId?)`: कॉलर का unit। किसी `on*` मेथड में, यह इवेंट का unit होता है। अन्यथा यह कॉलर के पैरेलल context का unit होता है, या क्रमिक unit। `contextId` के साथ, यह उस context का अंतिम unit होता है। units और उनका state रिपोर्टर के पूरे जीवनकाल तक रहते हैं, `runner:end` के बाद भी। यह runner इवेंट्स, suite इवेंट्स (Cucumber scenario को छोड़कर), `hookKind` वाले और बिना context वाले `beforeAll` / `afterAll` हुक, और पहले पैरेलल context के बाद हर context के बाहर के कोड के लिए `undefined` लौटाता है।
- `this.unitOf(stats)`: किसी suite, हुक या टेस्ट stats का unit।
- `this.unitState(key, init, target?)`: unit के लिए आपके रिपोर्टर का state। `init(unit)` पहली कॉल पर चलता है, और उसके बाद वही मान वापस आता है। जब कोई unit नहीं होता तो यह `undefined` लौटाता है। `target` एक context id या एक unit होता है।
- `this.attemptState(key, init, target?)`: `unitState` की तरह, लेकिन unit के हर प्रयास के लिए नया।

किसी async `on*` मेथड में, इवेंट का unit केवल पहले `await` से पहले ज्ञात होता है। इसे रख लें (`const unit = this.unitOf(test)`) और `await` के बाद इसे `unitState()` / `attemptState()` को पास करें:

```ts
async onTestEnd(test: TestStats) {
    const unit = this.unitOf(test)
    await this.upload(test)
    this.unitState('uploads', () => [] as string[], unit)?.push(test.title)
}
```

यह रिपोर्टर हर टेस्ट की पंक्तियों को `unitState` में रखता है और उन्हें `onUnitEnd` पर प्रिंट करता है, तब भी जब टेस्ट्स एक ही समय पर चलते हैं:

```ts
import WDIOReporter, { type ReporterUnit, type TestStats } from '@wdio/reporter'

export default class PerTestReporter extends WDIOReporter {
    #lines = (unit: ReporterUnit) => this.unitState('lines', () => [] as string[], unit)!

    onTestEnd(test: TestStats) {
        const unit = this.unitOf(test)
        if (unit) {
            this.#lines(unit).push(`${test.state} ${test.title}`)
        }
    }

    onUnitEnd(unit: ReporterUnit) {
        const lines = this.#lines(unit)
        this.write(`${unit.stats?.title} (attempt ${unit.attempt})\n  ${lines.join('\n  ')}\n`)
    }
}
```

### Tree helpers {#tree-helpers}

रिपोर्टर हर stats ऑब्जेक्ट का suite रखता है। अपनी स्वयं की bookkeeping के बिना ट्री को पढ़ने के लिए इन मेथड्स का उपयोग करें:

- `this.parentOf(stats)`: वह suite जिसमें suite, हुक या टेस्ट stats है। root suite के अंतर्गत किसी stats ऑब्जेक्ट के लिए `undefined`।
- `this.pathOf(stats)`: stats के ऊपर के suites, सबसे बाहरी पहले, root suite के बिना।
- `this.depthOf(stats)`: इन suites की संख्या।

### लॉग और कमांड का स्वामी {#owner-of-a-log-and-a-command}

बिना इवेंट वाले लॉग के लिए, `getContextTest()` हमेशा उसका स्वामी नहीं लौटाता। किसी हुक में, यह `undefined` या सबसे आख़िर में शुरू हुआ टेस्ट लौटा सकता है। कॉलर के आउटपुट के स्वामी stats पाने के लिए `this.getContextOwner()` को कॉल करें: उसके पैरेलल context का टेस्ट, अन्यथा उस context का खुला हुक (उसके टेस्ट से पहले, और `suite:retry` के बाद जब तक अगला प्रयास कोई स्टेप शुरू नहीं करता), अन्यथा `hookKind` वाला और बिना context वाला खुला `beforeAll` / `afterAll` हुक, अन्यथा क्रमिक Cucumber scenario में उसके पहले स्टेप से पहले उस scenario का खुला हुक (`hookKind` के साथ)। यदि पैरेलल रन में कोई context नहीं है और कोई पैरेलल टेस्ट नहीं चल रहा है, तो स्वामी सबसे आख़िर में खुले unit का अंतिम टेस्ट होता है, न कि सबसे आख़िर में शुरू हुआ टेस्ट। अन्य सभी मामलों में, यह `getContextTest()` के समान होता है। `getContextTest()` और `getContextId()` का व्यवहार नहीं बदलता।

### Hooks {#hooks}

फ्रेमवर्क्स किसी हुक पर ये फ़ील्ड्स भेज सकते हैं। जो फ्रेमवर्क कोई `hookKind` नहीं भेजता, वह रिपोर्टर के पुराने स्वामित्व नियमों को रखता है, जो हुक के title का उपयोग करते हैं। यदि आप किसी फ्रेमवर्क के लिए adapter लिखते हैं, तो नए नियम पाने के लिए `hookKind` भेजें।

- `hook.hookKind`: `'beforeAll'`, `'beforeEach'`, `'afterEach'`, `'afterAll'`, `'beforeStep'` या `'afterStep'`।
- `hook.hookSuiteUid`: उस suite का uid जो `beforeAll` / `afterAll` हुक घोषित करता है।
- `this.hookOwner(hook)`: किसी हुक का स्वामी (`ReporterUnit | SuiteStats | undefined`)। यह उसका unit होता है, या `undefined` जब हुक का कोई unit नहीं होता। `hookKind` वाले और बिना context वाले `beforeAll` / `afterAll` हुक के लिए, यह suite होता है (`hookSuiteUid`, अन्यथा `parentOf(hook)`)। जब वह हुक root suite का हुक हो (उदाहरण के लिए root Mocha `before`), तो यह भी `undefined` होता है।
- `isContextlessAllHook(hook)` (`@wdio/reporter` का एक export): `hookKind` वाले और बिना context वाले `beforeAll` / `afterAll` हुक के लिए `true`। ऐसा हुक अपने suite का होता है, किसी unit का नहीं।
- `this.isFeatureHook(hook)`: Cucumber feature (`BeforeAll` / `AfterAll`) के हुक के लिए `true`: हुक का suite एक `feature` होता है।
- `hook.output`: `hookKind` वाले और बिना context वाले `beforeAll` / `afterAll` हुक के, अपने टेस्ट से पहले चलने वाले पैरेलल context के हुक के, और क्रमिक Cucumber scenario में उसके पहले स्टेप से पहले `hookKind` वाले हुक (एक `Before`) के कमांड्स। यह array पहले कमांड के बाद मौजूद होता है।
- `suite.isRoot`: केवल रिपोर्टर के root suite (`this.currentSuites[0]`) के लिए `true`। इसमें वे टेस्ट्स और हुक्स होते हैं जो किसी suite में नहीं हैं, उदाहरण के लिए बिना `describe()` के Mocha `it()` या `before()`। इसे कोई `suite:start` नहीं मिलता। इसे खोजने के लिए इस फ़ील्ड का उपयोग करें, title `(root)` का नहीं।
- `test.file`: टेस्ट की spec फ़ाइल का path (Cucumber के लिए feature फ़ाइल), जब फ्रेमवर्क इसे भेजता है (Mocha, Jasmine, Cucumber और Vitest भेजते हैं)। grouped spec फ़ाइलों के साथ, हर `describe()` के बाहर के प्रत्येक Mocha टेस्ट की अपनी spec फ़ाइल होती है। हर `describe()` के बाहर के Jasmine टेस्ट की कोई फ़ाइल नहीं होती।
- `hookStats.state`: base रिपोर्टर `'failed'` सेट करता है जब हुक विफल हुआ, या `'skipped'` जब फ्रेमवर्क ने हुक को skip किया (Mocha `this.skip()`, Cucumber हुक परिणाम `SKIPPED`)। पास हुआ हुक `undefined` रखता है। कोई रिपोर्टर अपने स्वयं के stats पर `'passed'` सेट कर सकता है (`AllureReporter` ऐसा करता है)। हर रिपोर्टर का अपना `HookStats` होता है।

### ब्राउज़र का नाम {#browser-name}

`runner.capabilities` सेशन की capabilities हैं (multi-remote रन में, instance नामों से उनकी capabilities का एक map)। जो ब्राउज़र चला उसे दिखाने के लिए, `getBrowserNames(runner.capabilities, runner.isMultiRemote)` (`@wdio/reporter` का एक export) का उपयोग करें। यह हर सेशन के लिए एक नाम लौटाता है, multi-remote instances के क्रम में: `getBrowserName(caps)` का परिणाम (ब्राउज़र, अन्यथा Appium app), अन्यथा Appium device का नाम। इनमें से किसी के बिना वाले सेशन की कोई entry नहीं होती। यदि आपके रिपोर्टर में ब्राउज़र नाम के लिए कोई विकल्प है, तो जब उपयोगकर्ता उसे सेट करे तो वह विकल्प दिखाएं, अन्यथा ये नाम। capabilities को किसी फ़ाइल नाम या पैकेज नाम में डालने के लिए, `sanitizeCaps(caps)` का उपयोग करें: यह एक capability string लौटाता है। हर सेशन की capabilities उसके multi-remote instance के नाम के साथ पाने के लिए, `getSessions(runner.capabilities, runner.isMultiRemote)` का उपयोग करें: यह `{ name?, capabilities }[]` लौटाता है (`name` केवल multi-remote रन में सेट होता है), `alwaysMatch` को unwrap करता है, और बिना capabilities वाले multi-remote instance को उसके नाम और खाली capabilities के साथ रखता है। किसी मोबाइल सेशन को उसके device और platform के साथ दिखाने के लिए, `getSessionNames(runner.capabilities, runner.isMultiRemote)` का उपयोग करें: यह नाम में ` on <device> (<platform> <version>)` जोड़ता है, उदाहरण के लिए `MyApp.app on iPhone 17 (iOS 18.2)`, और डेस्कटॉप ब्राउज़र को जैसा है वैसा छोड़ देता है।

`runner.specFileAttempt`, `specFileRetries` के साथ spec फ़ाइल का प्रयास है: पहले के लिए `0`। जो रिपोर्टर `process` पर सुनता है, उसे protected `this.onProcess(event, handler)` का उपयोग करना चाहिए: एक process प्रति job एक रिपोर्टर बना सकता है, उदाहरण के लिए Vitest के साथ, और जब रिपोर्टर का runner समाप्त होता है तो listener हट जाता है। `@wdio/reporter` `knownFramework(name)` (runner config का फ्रेमवर्क), `specFilePath(file)` (किसी spec फ़ाइल का path, `file://` के बिना) और `relativeSpecFile(file)` (working folder से उसका path) भी export करता है।

:::warning Experimental

unit API, `getBrowserNames`, `getSessionNames`, `getSessions`, `sanitizeCaps`, `specFileAttempt`, `onProcess`, `knownFramework`, `specFilePath` और `relativeSpecFile` प्रायोगिक हैं: `ReporterUnit`, `onUnitStart`, `onUnitRetry`, `onUnitEnd`, `getContextUnit`, `unitOf`, `unitState`, `attemptState`, `parentOf`, `pathOf`, `depthOf`, `getContextOwner`, `hookOwner`, `isContextlessAllHook`, `isFeatureHook`, `HookKind`, `hookKind`, `hookSuiteUid`, `hook.output`, `suite.isRoot`, `test.file`, `SuiteStats.clearAttempt()` और हुक की `'skipped'` स्थिति। नाम और परिणाम बदल सकते हैं।

:::

## `isSynchronised` तक प्रतीक्षा करें {#wait-until-issynchronised}

यदि आपके रिपोर्टर को डेटा रिपोर्ट करने के लिए async ऑपरेशन्स निष्पादित करने हैं (जैसे लॉग फ़ाइलों या अन्य assets का अपलोड), तो आप अपने कस्टम रिपोर्टर में `isSynchronised` मेथड को overwrite कर सकते हैं ताकि WebdriverIO runner तब तक प्रतीक्षा करे जब तक आप सब कुछ compute नहीं कर लेते। इसका एक उदाहरण [`@wdio/sumologic-reporter`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sumologic-reporter/src/index.ts) में देखा जा सकता है:

```js
export default class SumoLogicReporter extends WDIOReporter {
    constructor (options) {
        // ...
        this.unsynced = []
        this.interval = setInterval(::this.sync, this.options.syncInterval)
        // ...
    }

    /**
     * isSynchronised मेथड को overwrite करें
     */
    get isSynchronised () {
        return this.unsynced.length === 0
    }

    /**
     * लॉग फ़ाइलों को sync करें
     */
    sync () {
        // ...
        request({
            method: 'POST',
            uri: this.options.sourceAddress,
            body: logLines
        }, (err, resp) => {
            // ...
            /**
             * स्थानांतरित लॉग्स को log bucket से हटाएं
             */
            this.unsynced.splice(0, MAX_LINES)
            // ...
        }
    }
}
```

इस तरह runner तब तक प्रतीक्षा करेगा जब तक सारी लॉग जानकारी अपलोड नहीं हो जाती।

## रिपोर्टर को NPM पर प्रकाशित करें {#publish-reporter-on-npm}

रिपोर्टर को WebdriverIO समुदाय द्वारा उपयोग करने और खोजने में आसान बनाने के लिए, कृपया इन सिफ़ारिशों का पालन करें:

* Services को इस नामकरण परंपरा का उपयोग करना चाहिए: `wdio-*-reporter`
* NPM कीवर्ड्स का उपयोग करें: `wdio-plugin`, `wdio-reporter`
* `main` entry को रिपोर्टर का एक instance `export` करना चाहिए
* उदाहरण रिपोर्टर: [`@wdio/dot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-dot-reporter)

अनुशंसित नामकरण पैटर्न का पालन करने से services को नाम द्वारा जोड़ा जा सकता है:

```js
// wdio-custom-reporter जोड़ें
export const config = {
    // ...
    reporter: ['custom'],
    // ...
}
```

### प्रकाशित Service को WDIO CLI और Docs में जोड़ें {#add-published-service-to-wdio-cli-and-docs}

हम हर उस नए प्लगइन की वास्तव में सराहना करते हैं जो अन्य लोगों को बेहतर टेस्ट चलाने में मदद कर सके! यदि आपने ऐसा कोई प्लगइन बनाया है, तो कृपया इसे हमारे CLI और docs में जोड़ने पर विचार करें ताकि इसे खोजना आसान हो सके।

कृपया निम्नलिखित बदलावों के साथ एक pull request बनाएं:

- CLI मॉड्यूल में [समर्थित रिपोर्टर्स](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L74-L91)) की सूची में अपनी service जोड़ें
- आधिकारिक Webdriver.io पेज पर अपने docs जोड़ने के लिए [रिपोर्टर सूची](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/reporters.json) को बढ़ाएं