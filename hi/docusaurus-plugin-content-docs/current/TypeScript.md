---
id: typescript
title: TypeScript सेटअप
description: "tsx के साथ TypeScript में WebdriverIO टेस्ट लिखें, tsconfig.json सेट करें और फ्रेमवर्क, सर्विसेज और कस्टम कमांड्स के लिए टाइप डेफिनिशन जोड़ें।"
---

ऑटो-कम्प्लीशन और टाइप सेफ्टी पाने के लिए आप [TypeScript](http://www.typescriptlang.org) का उपयोग करके टेस्ट लिख सकते हैं।

आपको [`tsx`](https://github.com/privatenumber/tsx) को `devDependencies` में इंस्टॉल करना होगा, इसके माध्यम से:

```bash npm2yarn
$ npm install tsx --save-dev
```

WebdriverIO स्वचालित रूप से पता लगा लेगा कि ये डिपेंडेंसीज़ इंस्टॉल हैं या नहीं और आपके कॉन्फिग और टेस्ट को आपके लिए कंपाइल कर देगा। सुनिश्चित करें कि आपके WDIO कॉन्फिग वाली डायरेक्टरी में ही एक `tsconfig.json` मौजूद हो।

#### कस्टम TSConfig {#custom-tsconfig}

यदि आपको `tsconfig.json` के लिए कोई अलग पाथ सेट करना है, तो कृपया TSCONFIG_PATH एनवायरनमेंट वेरिएबल को अपने इच्छित पाथ के साथ सेट करें, या wdio कॉन्फिग की [tsConfigPath सेटिंग](/docs/configurationfile) का उपयोग करें।

वैकल्पिक रूप से, आप `tsx` के लिए [एनवायरनमेंट वेरिएबल](https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path) का उपयोग कर सकते हैं।

#### कस्टम एक्सपोर्ट कंडीशंस {#custom-export-conditions}

यदि कोई पैकेज अपने `package.json` के `exports` या `imports` में किसी कस्टम कंडीशन का उपयोग करता है, उदाहरण के लिए एक मोनोरेपो जो बिल्ट JavaScript के बजाय TypeScript सोर्स लोड करने के लिए `development` कंडीशन का उपयोग करता है, तो आपको WebdriverIO शुरू करते समय Node.js में उस कंडीशन को सक्षम करना होगा। आपके `tsconfig.json` में `compilerOptions.customConditions` सेट करना पर्याप्त नहीं है: यह केवल TypeScript के टाइप रिज़ॉल्यूशन को कॉन्फ़िगर करता है और रनटाइम पर [`tsx` इसे नहीं पढ़ता](https://github.com/privatenumber/tsx/issues/574)।

इसके बजाय कंडीशन को `NODE_OPTIONS` के माध्यम से पास करें:

```bash
NODE_OPTIONS="--conditions=development" npx wdio run ./wdio.conf.ts
```

Windows पर, कमांड चलाने से पहले PowerShell में `$env:NODE_OPTIONS = "--conditions=development"` के साथ वेरिएबल सेट करें, या [`cross-env`](https://www.npmjs.com/package/cross-env) जैसे टूल का उपयोग करें। एक से अधिक कंडीशन सक्षम करने के लिए, फ्लैग को दोहराएं, जैसे `--conditions=development --conditions=custom`। यदि आपने पहले से `NODE_OPTIONS` सेट किया है, तो मौजूदा वैल्यू को बदलने के बजाय उसमें फ्लैग जोड़ें।

एनवायरनमेंट में वेरिएबल सेट करने से कंडीशन `wdio.conf.ts` फ़ाइल, उसके द्वारा इम्पोर्ट की गई हर चीज़, और सभी वर्कर प्रोसेस पर लागू होती है। यदि केवल आपकी टेस्ट फ़ाइलों को कंडीशन की आवश्यकता है और आप Mocha, Jasmine या Cucumber का उपयोग करते हैं, तो आप इसके बजाय अपने कॉन्फिग में `runnerEnv` के माध्यम से इसे सेट कर सकते हैं:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    runnerEnv: {
        NODE_OPTIONS: '--conditions=development'
    }
}
```

ध्यान दें कि `runnerEnv` केवल वर्कर प्रोसेस को प्रभावित करता है। इसका कॉन्फिग फ़ाइल या उसके इम्पोर्ट्स पर कोई प्रभाव नहीं पड़ता, क्योंकि WebdriverIO को `runnerEnv` पढ़ने से पहले कॉन्फिग लोड करना होता है। यह [Vitest फ्रेमवर्क](vitest-framework) के साथ भी काम नहीं करता: Vitest अपने स्वयं के वर्कर शुरू करता है और उनके चलने के बाद ही `runnerEnv` प्राप्त करता है, जो Node.js के लिए फ्लैग लागू करने के लिए बहुत देर हो चुकी होती है। दोनों ही मामलों में ऊपर दिखाए अनुसार `wdio` शुरू करते समय `NODE_OPTIONS` सेट करें।

कंडीशंस पैकेज एक्सपोर्ट्स का चयन कैसे करती हैं, इसके लिए [यूज़र कंडीशंस को रिज़ॉल्व करने](https://nodejs.org/api/packages.html#resolving-user-conditions) पर Node.js डॉक्यूमेंटेशन देखें।

#### टाइप चेकिंग {#type-checking}

ध्यान दें कि `tsx` टाइप-चेकिंग का समर्थन नहीं करता - यदि आप अपने टाइप्स की जांच करना चाहते हैं तो आपको इसे `tsc` के साथ एक अलग चरण में करना होगा।

## फ्रेमवर्क सेटअप {#framework-setup}

आपके `tsconfig.json` में निम्नलिखित की आवश्यकता है:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types"]
    }
}
```

कृपया `webdriverio` या `@wdio/sync` को स्पष्ट रूप से इम्पोर्ट करने से बचें।
`tsconfig.json` में `types` में जोड़े जाने के बाद `WebdriverIO` और `WebDriver` टाइप्स कहीं से भी एक्सेस किए जा सकते हैं। यदि आप अतिरिक्त WebdriverIO सर्विसेज, प्लगइन्स या `devtools` ऑटोमेशन पैकेज का उपयोग करते हैं, तो कृपया उन्हें भी `types` सूची में जोड़ें क्योंकि कई अतिरिक्त टाइपिंग्स प्रदान करते हैं।

## फ्रेमवर्क टाइप्स {#framework-types}

आप जिस फ्रेमवर्क का उपयोग करते हैं, उसके आधार पर आपको उस फ्रेमवर्क के टाइप्स को अपने `tsconfig.json` की types प्रॉपर्टी में जोड़ना होगा, साथ ही उसकी टाइप डेफिनिशन्स इंस्टॉल करनी होंगी। यह विशेष रूप से महत्वपूर्ण है यदि आप बिल्ट-इन असर्शन लाइब्रेरी [`expect-webdriverio`](https://www.npmjs.com/package/expect-webdriverio) के लिए टाइप सपोर्ट चाहते हैं।

उदाहरण के लिए, यदि आप Mocha फ्रेमवर्क का उपयोग करने का निर्णय लेते हैं, तो आपको `@types/mocha` इंस्टॉल करना होगा और सभी टाइप्स को ग्लोबली उपलब्ध कराने के लिए इसे इस तरह जोड़ना होगा:

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
    {label: 'Cucumber', value: 'cucumber'},
    {label: 'Vitest', value: 'vitest'},
  ]
}>
<TabItem value="mocha">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

</TabItem>
<TabItem value="jasmine">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
    }
}
```

`jasmine` से `@types/jasmine` लोड होता है, जो `jasmine`, `spyOn` और `expectAsync` प्रदान करता है। `@wdio/jasmine-framework` के साथ, ग्लोबल `expect` Jasmine सिंक मैचर्स के लिए `void` और WebdriverIO मैचर्स तथा Jasmine async मैचर्स के लिए एक `Promise` रिटर्न करता है। `expectAsync` में भी WebdriverIO मैचर्स होते हैं। `expect-webdriverio` का `expect` एक्सपोर्ट अपने Jest मैचर्स बनाए रखता है।

</TabItem>
<TabItem value="cucumber">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/cucumber-framework"]
    }
}
```

</TabItem>
<TabItem value="vitest">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

</TabItem>
</Tabs>

## सर्विसेज {#services}

यदि आप ऐसी सर्विसेज का उपयोग करते हैं जो ब्राउज़र स्कोप में कमांड्स जोड़ती हैं, तो आपको इन्हें भी अपने `tsconfig.json` में शामिल करना होगा। उदाहरण के लिए, यदि आप `@wdio/lighthouse-service` का उपयोग करते हैं, तो सुनिश्चित करें कि आप इसे भी `types` में जोड़ें, जैसे:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": [
            "node",
            "@wdio/globals/types",
            "@wdio/mocha-framework",
            "@wdio/lighthouse-service"
        ]
    }
}
```

अपने TypeScript कॉन्फिग में सर्विसेज और रिपोर्टर्स जोड़ने से आपकी WebdriverIO कॉन्फिग फ़ाइल की टाइप सेफ्टी भी मजबूत होती है।

## टाइप डेफिनिशन्स {#type-definitions}

WebdriverIO कमांड्स चलाते समय सभी प्रॉपर्टीज़ आमतौर पर टाइप्ड होती हैं ताकि आपको अतिरिक्त टाइप्स इम्पोर्ट करने की चिंता न करनी पड़े। हालांकि, ऐसे मामले होते हैं जहां आप वेरिएबल्स को पहले से परिभाषित करना चाहते हैं। यह सुनिश्चित करने के लिए कि ये टाइप सेफ हैं, आप [`@wdio/types`](https://www.npmjs.com/package/@wdio/types) पैकेज में परिभाषित सभी टाइप्स का उपयोग कर सकते हैं। उदाहरण के लिए, यदि आप `webdriverio` के लिए रिमोट ऑप्शन परिभाषित करना चाहते हैं, तो आप ऐसा कर सकते हैं:

```ts
import type { Options } from '@wdio/types'

// यहां एक उदाहरण है जहां आप टाइप्स को सीधे इम्पोर्ट करना चाह सकते हैं
const remoteConfig: Options.WebdriverIO = {
    hostname: 'http://localhost',
    port: '4444' // Error: Type 'string' is not assignable to type 'number'.ts(2322)
    capabilities: {
        browserName: 'chrome'
    }
}

// अन्य मामलों के लिए, आप `WebdriverIO` नेमस्पेस का उपयोग कर सकते हैं
export const config: WebdriverIO.Config = {
  ...remoteConfig
  // अन्य कॉन्फिग विकल्प
}
```

## टिप्स और संकेत {#tips-and-hints}

### कंपाइल और लिंट {#compile--lint}

पूरी तरह सुरक्षित रहने के लिए, आप सर्वोत्तम प्रथाओं का पालन करने पर विचार कर सकते हैं: अपने कोड को TypeScript कंपाइलर से कंपाइल करें (`tsc` या `npx tsc` चलाएं) और [pre-commit hook](https://github.com/typicode/husky) पर [eslint](https://www.npmjs.com/package/@typescript-eslint/eslint-plugin) चलाएं।