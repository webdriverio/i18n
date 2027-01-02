---
id: modules
title: मॉड्यूल्स
description: WebdriverIO द्वारा NPM और अन्य रजिस्ट्री पर प्रकाशित मॉड्यूल्स, जिनका उपयोग आप अपना स्वयं का ऑटोमेशन फ्रेमवर्क बनाने के लिए कर सकते हैं।
---

WebdriverIO विभिन्न मॉड्यूल्स को NPM और अन्य रजिस्ट्री पर प्रकाशित करता है जिनका उपयोग आप अपना स्वयं का ऑटोमेशन फ्रेमवर्क बनाने के लिए कर सकते हैं। WebdriverIO सेटअप प्रकारों पर अधिक दस्तावेज़ीकरण [यहाँ](/docs/setuptypes) देखें।

## `webdriver` और `devtools` {#webdriver-and-devtools}

प्रोटोकॉल पैकेज ([`webdriver`](https://www.npmjs.com/package/webdriver) और [`devtools`](https://www.npmjs.com/package/devtools)) एक क्लास प्रदान करते हैं जिसमें निम्नलिखित स्टैटिक फ़ंक्शन जुड़े होते हैं, जो आपको सेशन शुरू करने की अनुमति देते हैं:

#### `newSession(options, modifier, userPrototype, customCommandWrapper)` {#newsessionoptions-modifier-userprototype-customcommandwrapper}

विशिष्ट capabilities के साथ एक नया सेशन शुरू करता है। सेशन रिस्पॉन्स के आधार पर विभिन्न प्रोटोकॉल से कमांड्स प्रदान की जाएंगी।

##### पैरामीटर्स {#paramaters}

- `options`: [WebDriver Options](/docs/configuration#webdriver-options)
- `modifier`: फ़ंक्शन जो क्लाइंट इंस्टेंस को रिटर्न किए जाने से पहले संशोधित करने की अनुमति देता है
- `userPrototype`: प्रॉपर्टीज़ ऑब्जेक्ट जो इंस्टेंस प्रोटोटाइप को विस्तारित करने की अनुमति देता है
- `customCommandWrapper`: फ़ंक्शन जो फ़ंक्शन कॉल्स के चारों ओर कार्यक्षमता को रैप करने की अनुमति देता है

##### रिटर्न करता है {#returns}

- [Browser](/docs/api/browser) ऑब्जेक्ट

##### उदाहरण {#example}

```js
const client = await WebDriver.newSession({
    capabilities: { browserName: 'chrome' }
})
```

#### `attachToSession(attachInstance, modifier, userPrototype, customCommandWrapper)` {#attachtosessionattachinstance-modifier-userprototype-customcommandwrapper}

एक चल रहे WebDriver या DevTools सेशन से जुड़ता है।

##### पैरामीटर्स {#paramaters-1}

- `attachInstance`: वह इंस्टेंस जिससे सेशन को जोड़ना है या कम से कम `sessionId` प्रॉपर्टी वाला एक ऑब्जेक्ट (जैसे `{ sessionId: 'xxx' }`)
- `modifier`: फ़ंक्शन जो क्लाइंट इंस्टेंस को रिटर्न किए जाने से पहले संशोधित करने की अनुमति देता है
- `userPrototype`: प्रॉपर्टीज़ ऑब्जेक्ट जो इंस्टेंस प्रोटोटाइप को विस्तारित करने की अनुमति देता है
- `customCommandWrapper`: फ़ंक्शन जो फ़ंक्शन कॉल्स के चारों ओर कार्यक्षमता को रैप करने की अनुमति देता है

##### रिटर्न करता है {#returns-1}

- [Browser](/docs/api/browser) ऑब्जेक्ट

##### उदाहरण {#example-1}

```js
const client = await WebDriver.newSession({...})
const clonedClient = await WebDriver.attachToSession(client)
```

#### `reloadSession(instance)` {#reloadsessioninstance}

प्रदान किए गए इंस्टेंस के आधार पर सेशन को रीलोड करता है।

##### पैरामीटर्स {#paramaters-2}

- `instance`: रीलोड करने के लिए पैकेज इंस्टेंस

##### उदाहरण {#example-2}

```js
const client = await WebDriver.newSession({...})
await WebDriver.reloadSession(client)
```

## `webdriverio` {#webdriverio}

प्रोटोकॉल पैकेज (`webdriver` और `devtools`) के समान, आप सेशन प्रबंधित करने के लिए WebdriverIO पैकेज APIs का भी उपयोग कर सकते हैं। APIs को `import { remote, attach, multiRemote, attachMultiRemote } from 'webdriverio` का उपयोग करके इम्पोर्ट किया जा सकता है और इनमें निम्नलिखित कार्यक्षमता शामिल है:

#### `remote(options, modifier)` {#remoteoptions-modifier}

एक WebdriverIO सेशन शुरू करता है। इंस्टेंस में प्रोटोकॉल पैकेज की सभी कमांड्स होती हैं लेकिन अतिरिक्त हायर ऑर्डर फ़ंक्शंस के साथ, [API docs](/docs/api) देखें।

##### पैरामीटर्स {#paramaters-3}

- `options`: [WebdriverIO Options](/docs/configuration#webdriverio)
- `modifier`: फ़ंक्शन जो क्लाइंट इंस्टेंस को रिटर्न किए जाने से पहले संशोधित करने की अनुमति देता है

##### रिटर्न करता है {#returns-2}

- [Browser](/docs/api/browser) ऑब्जेक्ट

##### उदाहरण {#example-3}

```js
import { remote } from 'webdriverio'

const browser = await remote({
    capabilities: { browserName: 'chrome' }
})
```

#### `attach(attachOptions)` {#attachattachoptions}

एक चल रहे WebdriverIO सेशन से जुड़ता है।

##### पैरामीटर्स {#paramaters-4}

- `attachOptions`: वह इंस्टेंस जिससे सेशन को जोड़ना है या कम से कम `sessionId` प्रॉपर्टी वाला एक ऑब्जेक्ट (जैसे `{ sessionId: 'xxx' }`)

##### रिटर्न करता है {#returns-3}

- [Browser](/docs/api/browser) ऑब्जेक्ट

##### उदाहरण {#example-4}

```js
import { remote, attach } from 'webdriverio'

const browser = await remote({...})
const newBrowser = await attach(browser)
```

#### `multiRemote(multiRemoteOptions)` {#multiremotemultiremoteoptions}

एक मल्टी-रिमोट इंस्टेंस शुरू करता है जो आपको एक ही इंस्टेंस के भीतर कई सेशन नियंत्रित करने की अनुमति देता है। ठोस उपयोग के मामलों के लिए हमारे [multi-remote उदाहरण](https://github.com/webdriverio/webdriverio/tree/main/examples/multiremote) देखें।

##### पैरामीटर्स {#paramaters-5}

- `multiRemoteOptions`: एक ऑब्जेक्ट जिसकी keys ब्राउज़र के नाम और उनके [WebdriverIO Options](/docs/configuration#webdriverio) को दर्शाती हैं।

##### रिटर्न करता है {#returns-4}

- [Browser](/docs/api/browser) ऑब्जेक्ट

##### उदाहरण {#example-5}

```js
import { multiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: {
        capabilities: { browserName: 'chrome' }
    },
    myFirefoxBrowser: {
        capabilities: { browserName: 'firefox' }
    }
})
await matrix.url('http://json.org')
await matrix.getInstance('browserA').url('https://google.com')

console.log(await matrix.getTitle())
// returns ['Google', 'JSON']
```

#### `attachMultiRemote(attachOptions, { automationProtocol })` {#attachmultiremoteattachoptions--automationprotocol-}

एक मल्टी-रिमोट इंस्टेंस को पहले से चल रहे सेशन से जोड़ता है, जैसे किसी पिछले `multiRemote` कॉल के सेशन का पुन: उपयोग करने के लिए। यदि कोई एक इंस्टेंस जुड़ने में विफल रहता है, तो फ़ंक्शन उसी एरर के साथ reject हो जाता है और सेशन खुले रहते हैं: वे कॉलर के होते हैं। जो इंस्टेंस जुड़ गए थे, वे अपना WebDriver Bidi कनेक्शन बंद कर देते हैं।

##### पैरामीटर्स {#paramaters-6}

- `attachOptions`: एक ऑब्जेक्ट जिसकी keys ब्राउज़र के नाम और उनके सेशन के [`attach`](#attachattachoptions) विकल्पों (कम से कम `sessionId`) को दर्शाती हैं
- `automationProtocol` (वैकल्पिक): मल्टी-रिमोट इंस्टेंस का ऑटोमेशन प्रोटोकॉल, जैसा कि `multiRemote` के लिए

##### रिटर्न करता है {#returns-5}

- जुड़े हुए इंस्टेंस के साथ [Browser](/docs/api/browser) ऑब्जेक्ट, `attachOptions` के क्रम में

##### उदाहरण {#example-6}

```js
import { multiRemote, attachMultiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: { capabilities: { browserName: 'chrome' } },
    myFirefoxBrowser: { capabilities: { browserName: 'firefox' } }
})

const attachOptions = Object.fromEntries(matrix.instances.map((name) => {
    const { sessionId, capabilities, options } = matrix.getInstance(name)
    return [name, { sessionId, capabilities, options }]
}))
const sameMatrix = await attachMultiRemote(attachOptions)
```

#### `Key` {#key}

[`browser.keys`](/docs/api/browser/keys) कमांड के साथ उपयोग के लिए विशेष कैरेक्टर कॉन्स्टेंट्स वाला एक ऑब्जेक्ट। ये कॉन्स्टेंट्स उन विशेष keys को दर्शाते हैं जिन्हें ब्राउज़र को भेजा जा सकता है, जैसे `Enter`, `Tab`, `Escape`, एरो keys, फ़ंक्शन keys, और अन्य।

##### उदाहरण {#example-7}

```js
import { Key } from 'webdriverio'

// Enter key दबाएं
await browser.keys(Key.Enter)

// सब कुछ चुनने के लिए Ctrl+A का उपयोग करें (क्रॉस-प्लेटफ़ॉर्म काम करता है)
await browser.keys([Key.Ctrl, 'a'])

// एरो keys के साथ नेविगेट करें
await browser.keys([Key.ArrowDown, Key.ArrowDown, Key.Enter])
```

##### उपलब्ध Keys {#available-keys}

निम्नलिखित विशेष keys `Key` ऑब्जेक्ट के माध्यम से उपलब्ध हैं:

**मॉडिफ़ायर Keys:**

| कॉन्स्टेंट | विवरण |
|----------|-------------|
| `Key.Ctrl` | क्रॉस-प्लेटफ़ॉर्म कंट्रोल key (Mac पर Command, Windows/Linux पर Control) |
| `Key.Control` | Control key |
| `Key.Shift` | Shift key |
| `Key.Alt` | Alt key |
| `Key.Command` | Command key (Mac) |
| `Key.NULL` | Null/release key — वर्तमान में दबी हुई सभी मॉडिफ़ायर keys को रिलीज़ करती है |

**नेविगेशन Keys:**

| कॉन्स्टेंट | विवरण |
|----------|-------------|
| `Key.Cancel` | Cancel key |
| `Key.Help` | Help key |
| `Key.Backspace` | Backspace key |
| `Key.Tab` | Tab key |
| `Key.Clear` | Clear key |
| `Key.Return` | Return key |
| `Key.Enter` | Enter key |
| `Key.Pause` | Pause key |
| `Key.Escape` | Escape key |
| `Key.Space` | Space key |
| `Key.PageUp` | Page Up key |
| `Key.PageDown` | Page Down key |
| `Key.End` | End key |
| `Key.Home` | Home key |
| `Key.ArrowLeft` | Left Arrow key |
| `Key.ArrowUp` | Up Arrow key |
| `Key.ArrowRight` | Right Arrow key |
| `Key.ArrowDown` | Down Arrow key |
| `Key.Insert` | Insert key |
| `Key.Delete` | Delete key |

**कैरेक्टर Keys:**

| कॉन्स्टेंट | विवरण |
|----------|-------------|
| `Key.Semicolon` | Semicolon key |
| `Key.Equals` | Equals key |

**न्यूमपैड Keys:**

| कॉन्स्टेंट | विवरण |
|----------|-------------|
| `Key.Numpad0` - `Key.Numpad9` | Numpad 0-9 |
| `Key.Multiply` | Numpad Multiply |
| `Key.Add` | Numpad Add |
| `Key.Separator` | Numpad Separator |
| `Key.Subtract` | Numpad Subtract |
| `Key.Decimal` | Numpad Decimal |
| `Key.Divide` | Numpad Divide |

**फ़ंक्शन Keys:**

| कॉन्स्टेंट | विवरण |
|----------|-------------|
| `Key.F1` - `Key.F12` | फ़ंक्शन keys F1 से F12 तक |

**अन्य Keys:**

| कॉन्स्टेंट | विवरण |
|----------|-------------|
| `Key.ZenkakuHankaku` | Zenkaku/Hankaku key (जापानी) |

:::info क्रॉस-प्लेटफ़ॉर्म मॉडिफ़ायर Keys

`Key.Ctrl` कॉन्स्टेंट विभिन्न ऑपरेटिंग सिस्टम्स में "control" मॉडिफ़ायर का उपयोग करने का एक सुविधाजनक तरीका प्रदान करता है। macOS पर, यह `Command` key से मैप होता है, जबकि Windows और Linux पर यह `Control` key से मैप होता है। यह उन टेस्ट्स को लिखते समय उपयोगी है जिन्हें कई प्लेटफ़ॉर्म्स पर काम करना होता है, जैसे select-all (`Ctrl+A`), copy (`Ctrl+C`), या paste (`Ctrl+V`) ऑपरेशंस के लिए।

:::

## `@wdio/cli` {#wdiocli}

`wdio` कमांड को कॉल करने के बजाय, आप टेस्ट रनर को मॉड्यूल के रूप में शामिल करके किसी भी वातावरण में चला सकते हैं। इसके लिए, आपको `@wdio/cli` पैकेज को मॉड्यूल के रूप में require करना होगा, इस तरह:

<Tabs
  defaultValue="esm"
  values={[
    {label: 'EcmaScript Modules', value: 'esm'},
    {label: 'CommonJS', value: 'cjs'}
  ]
}>
<TabItem value="esm">

```js
import Launcher from '@wdio/cli'
```

</TabItem>
<TabItem value="cjs">

```js
const Launcher = require('@wdio/cli').default
```

</TabItem>
</Tabs>

इसके बाद, लॉन्चर का एक इंस्टेंस बनाएं, और टेस्ट चलाएं।

#### `Launcher(configPath, opts)` {#launcherconfigpath-opts}

`Launcher` क्लास कंस्ट्रक्टर को कॉन्फ़िग फ़ाइल का URL, और सेटिंग्स वाला एक `opts` ऑब्जेक्ट चाहिए जो कॉन्फ़िग की सेटिंग्स को ओवरराइट करेगा।

##### पैरामीटर्स {#paramaters-7}

- `configPath`: चलाने के लिए `wdio.conf.js` का पाथ
- `opts`: कॉन्फ़िग फ़ाइल के मानों को ओवरराइट करने के लिए आर्गुमेंट्स ([`<RunCommandArguments>`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/types.ts#L51-L77))

##### उदाहरण {#example-8}

```js
const wdio = new Launcher(
    '/path/to/my/wdio.conf.js',
    { spec: '/path/to/a/single/spec.e2e.js' }
)

wdio.run().then((exitCode) => {
    process.exit(exitCode)
}, (error) => {
    console.error('Launcher failed to start the test', error.stacktrace)
    process.exit(1)
})
```

`run` कमांड एक [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) रिटर्न करता है। यदि टेस्ट सफलतापूर्वक चले या विफल हुए तो यह resolve होता है, और यदि लॉन्चर टेस्ट चलाना शुरू करने में असमर्थ रहा तो यह reject होता है।

## `@wdio/browser-runner` {#wdiobrowser-runner}

WebdriverIO के [browser runner](/docs/runner#browser-runner) का उपयोग करके यूनिट या कंपोनेंट टेस्ट चलाते समय आप अपने टेस्ट्स के लिए मॉकिंग यूटिलिटीज़ इम्पोर्ट कर सकते हैं, जैसे:

```ts
import { fn, spyOn, mock, unmock } from '@wdio/browser-runner'
```

निम्नलिखित नेम्ड एक्सपोर्ट्स उपलब्ध हैं:

#### `fn` {#fn}

मॉक फ़ंक्शन, आधिकारिक [Vitest docs](https://vitest.dev/api/mock.html#mock-functions) में अधिक देखें।

#### `spyOn` {#spyon}

स्पाई फ़ंक्शन, आधिकारिक [Vitest docs](https://vitest.dev/api/mock.html#mock-functions) में अधिक देखें।

#### `mock` {#mock}

फ़ाइल या डिपेंडेंसी मॉड्यूल को मॉक करने की मेथड।

##### पैरामीटर्स {#paramaters-8}

- `moduleName`: या तो मॉक की जाने वाली फ़ाइल का रिलेटिव पाथ या एक मॉड्यूल नाम।
- `factory`: मॉक किया गया मान रिटर्न करने वाला फ़ंक्शन (वैकल्पिक)

##### उदाहरण {#example-9}

```js
mock('../src/constants.ts', () => ({
    SOME_DEFAULT: 'mocked out'
}))

mock('lodash', (origModuleFactory) => {
    const origModule = await origModuleFactory()
    return {
        ...origModule,
        pick: fn()
    }
})
```

#### `unmock` {#unmock}

उस डिपेंडेंसी को अनमॉक करें जो मैनुअल मॉक (`__mocks__`) डायरेक्टरी के भीतर परिभाषित है।

##### पैरामीटर्स {#paramaters-9}

- `moduleName`: अनमॉक किए जाने वाले मॉड्यूल का नाम।

##### उदाहरण {#example-10}

```js
unmock('lodash')
```