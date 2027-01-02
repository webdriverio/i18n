---
id: browser
title: ब्राउज़र ऑब्जेक्ट
description: ब्राउज़र ऑब्जेक्ट सेशन इंस्टेंस है, जिससे आप ब्राउज़र या मोबाइल डिवाइस को नियंत्रित करते हैं। यहाँ इसकी प्रॉपर्टीज़, मेथड्स, मोबाइल फ्लैग्स और इवेंट्स का विवरण दिया गया है।
---

__विस्तार करता है:__ [EventEmitter](https://nodejs.org/api/events.html#class-eventemitter)

ब्राउज़र ऑब्जेक्ट वह सेशन इंस्टेंस है जिसका उपयोग आप ब्राउज़र या मोबाइल डिवाइस को नियंत्रित करने के लिए करते हैं। यदि आप WDIO टेस्ट रनर का उपयोग करते हैं, तो आप ग्लोबल `browser` या `driver` ऑब्जेक्ट के माध्यम से WebDriver इंस्टेंस तक पहुँच सकते हैं या इसे [`@wdio/globals`](/docs/api/globals) का उपयोग करके इम्पोर्ट कर सकते हैं। यदि आप WebdriverIO को स्टैंडअलोन मोड में उपयोग करते हैं, तो ब्राउज़र ऑब्जेक्ट [`remote`](/docs/api/modules#remoteoptions-modifier) मेथड द्वारा लौटाया जाता है।

सेशन को टेस्ट रनर द्वारा इनिशियलाइज़ किया जाता है। सेशन को समाप्त करने पर भी यही लागू होता है। यह भी टेस्ट रनर प्रोसेस द्वारा किया जाता है।

## प्रॉपर्टीज़ {#properties}

एक ब्राउज़र ऑब्जेक्ट में निम्नलिखित प्रॉपर्टीज़ होती हैं:

| नाम | प्रकार | विवरण |
| ---- | ---- | ------- |
| `capabilities` | `Object` | रिमोट सर्वर से असाइन की गई capabilities।<br /><b>उदाहरण:</b><pre>\{<br />  acceptInsecureCerts: false,<br />  browserName: 'chrome',<br />  browserVersion: '105.0.5195.125',<br />  chrome: \{<br />    chromedriverVersion: '105.0.5195.52',<br />    userDataDir: '/var/folders/3_/pzc_f56j15vbd9z3r0j050sh0000gn/T/.com.google.Chrome.76HD3S'<br />  \},<br />  'goog:chromeOptions': \{ debuggerAddress: 'localhost:64679' \},<br />  networkConnectionEnabled: false,<br />  pageLoadStrategy: 'normal',<br />  platformName: 'mac os x',<br />  proxy: \{},<br />  setWindowRect: true,<br />  strictFileInteractability: false,<br />  timeouts: \{ implicit: 0, pageLoad: 300000, script: 30000 \},<br />  unhandledPromptBehavior: 'dismiss and notify',<br />  'webauthn:extension:credBlob': true,<br />  'webauthn:extension:largeBlob': true,<br />  'webauthn:virtualAuthenticators': true<br />\}</pre> |
| `requestedCapabilities` | `Object` | रिमोट सर्वर से अनुरोध की गई capabilities।<br /><b>उदाहरण:</b><pre>\{ browserName: 'chrome' \}</pre>
| `sessionId` | `String` | रिमोट सर्वर से असाइन की गई सेशन id। |
| `options` | `Object` | WebdriverIO [विकल्प](/docs/configuration), जो इस पर निर्भर करते हैं कि ब्राउज़र ऑब्जेक्ट कैसे बनाया गया था। अधिक जानकारी के लिए [सेटअप प्रकार](/docs/setuptypes) देखें। |
| `commandList` | `String[]` | ब्राउज़र इंस्टेंस में रजिस्टर किए गए कमांड्स की सूची |
| `isChrome` | `Boolean` | दर्शाता है कि क्या यह Chrome इंस्टेंस है |
| `isFirefox` | `Boolean` | दर्शाता है कि क्या यह Firefox इंस्टेंस है |
| `isBidi` | `Boolean` | दर्शाता है कि क्या यह सेशन Bidi का उपयोग करता है |
| `isSauce` | `Boolean` | दर्शाता है कि क्या यह सेशन Sauce Labs पर चल रहा है |
| `isMacApp` | `Boolean` | दर्शाता है कि क्या यह सेशन किसी नेटिव Mac App के लिए चल रहा है |
| `isWindowsApp` | `Boolean` | दर्शाता है कि क्या यह सेशन किसी नेटिव Windows App के लिए चल रहा है |
| `isMobile` | `Boolean` | मोबाइल सेशन को दर्शाता है। अधिक जानकारी [मोबाइल फ्लैग्स](#mobile-flags) में देखें। |
| `isAppium` | `Boolean` | ऐसे सेशन को दर्शाता है जो Appium द्वारा संचालित है, जिसमें हर मोबाइल सेशन और Appium ड्राइवर का हर ऐसा सेशन शामिल है जो मोबाइल नहीं है, जैसे Appium `safari`, `gecko` या `chromium` ड्राइवर। अधिक जानकारी [Appium फ्लैग](#appium-flag) में देखें। |
| `isIOS` | `Boolean` | iOS सेशन को दर्शाता है। अधिक जानकारी [मोबाइल फ्लैग्स](#mobile-flags) में देखें। |
| `isAndroid` | `Boolean` | Android सेशन को दर्शाता है। अधिक जानकारी [मोबाइल फ्लैग्स](#mobile-flags) में देखें। |
| `isNativeContext` | `Boolean`  | दर्शाता है कि क्या मोबाइल `NATIVE_APP` कॉन्टेक्स्ट में है। अधिक जानकारी [मोबाइल फ्लैग्स](#mobile-flags) में देखें। |
| `mobileContext` | `string`  | यह वह **वर्तमान** कॉन्टेक्स्ट प्रदान करेगा जिसमें ड्राइवर है, उदाहरण के लिए `NATIVE_APP`, Android के लिए `WEBVIEW_<packageName>` या iOS के लिए `WEBVIEW_<pid>`। यह `driver.getContext()` के लिए एक अतिरिक्त WebDriver कॉल बचाएगा। अधिक जानकारी [मोबाइल फ्लैग्स](#mobile-flags) में देखें। |


## मेथड्स {#methods}

आपके सेशन के लिए उपयोग किए गए ऑटोमेशन बैकएंड के आधार पर, WebdriverIO यह पहचानता है कि कौन से [प्रोटोकॉल कमांड्स](/docs/api/protocols) [ब्राउज़र ऑब्जेक्ट](/docs/api/browser) से जोड़े जाएँगे। उदाहरण के लिए, यदि आप Chrome में एक ऑटोमेटेड सेशन चलाते हैं, तो आपको [`elementHover`](/docs/api/chromium#elementhover) जैसे Chromium विशिष्ट कमांड्स तक पहुँच मिलेगी, लेकिन किसी भी [Appium कमांड्स](/docs/api/appium) तक नहीं। ये Appium द्वारा संचालित हर सेशन से जोड़े जाते हैं, देखें [Appium फ्लैग](#appium-flag)।

इसके अलावा WebdriverIO सुविधाजनक मेथड्स का एक सेट प्रदान करता है जिनका उपयोग पेज पर [ब्राउज़र](/docs/api/browser) या [एलिमेंट्स](/docs/api/element) के साथ इंटरैक्ट करने के लिए अनुशंसित है।

इसके अतिरिक्त निम्नलिखित कमांड्स उपलब्ध हैं:

| नाम | पैरामीटर्स | विवरण |
| ---- | ---------- | ------- |
| `addCommand` | - `commandName` (प्रकार: `String`)<br />- `fn` (प्रकार: `Function`)<br />- `attachToElement` (प्रकार: `boolean`) | कम्पोज़िशन उद्देश्यों के लिए ब्राउज़र ऑब्जेक्ट से कॉल किए जा सकने वाले कस्टम कमांड्स परिभाषित करने की अनुमति देता है। [कस्टम कमांड](/docs/customcommands) गाइड में और पढ़ें। |
| `overwriteCommand` | - `commandName` (प्रकार: `String`)<br />- `fn` (प्रकार: `Function`)<br />- `attachToElement` (प्रकार: `boolean`) | किसी भी ब्राउज़र कमांड को कस्टम फ़ंक्शनैलिटी से ओवरराइट करने की अनुमति देता है। सावधानी से उपयोग करें क्योंकि यह फ्रेमवर्क उपयोगकर्ताओं को भ्रमित कर सकता है। [कस्टम कमांड](/docs/customcommands#overwriting-native-commands) गाइड में और पढ़ें। |
| `addLocatorStrategy` | - `strategyName` (प्रकार: `String`)<br />- `fn` (प्रकार: `Function`) | कस्टम सेलेक्टर स्ट्रैटेजी परिभाषित करने की अनुमति देता है, [सेलेक्टर्स](/docs/selectors#custom-selector-strategies) गाइड में और पढ़ें। |

## टिप्पणियाँ {#remarks}

### मोबाइल फ्लैग्स {#mobile-flags}

यदि आपको इस आधार पर अपने टेस्ट को संशोधित करने की आवश्यकता है कि आपका सेशन मोबाइल डिवाइस पर चल रहा है या नहीं, तो आप जाँच के लिए मोबाइल फ्लैग्स का उपयोग कर सकते हैं।

उदाहरण के लिए, यह कॉन्फ़िग दिया गया है:

```js
// wdio.conf.js
export const config = {
    // ...
    capabilities: \\{
        platformName: 'iOS',
        app: 'net.company.SafariLauncher',
        udid: '123123123123abc',
        deviceName: 'iPhone',
        // ...
    }
    // ...
}
```

आप अपने टेस्ट में इन फ्लैग्स तक इस प्रकार पहुँच सकते हैं:

```js
// नोट: `driver`, `browser` ऑब्जेक्ट के समतुल्य है लेकिन अर्थ की दृष्टि से अधिक सही है
// आप चुन सकते हैं कि आप कौन सा ग्लोबल वेरिएबल उपयोग करना चाहते हैं
console.log(driver.isMobile) // आउटपुट: true
console.log(driver.isIOS) // आउटपुट: true
console.log(driver.isAndroid) // आउटपुट: false
```

यह उपयोगी हो सकता है यदि, उदाहरण के लिए, आप डिवाइस के प्रकार के आधार पर अपने [पेज ऑब्जेक्ट्स](../pageobjects) में सेलेक्टर्स परिभाषित करना चाहते हैं, इस तरह:

```js
// mypageobject.page.js
import Page from './page'

class LoginPage extends Page {
    // ...
    get username() {
        const selectorAndroid = 'new UiSelector().text("Cancel").className("android.widget.Button")'
        const selectorIOS = 'UIATarget.localTarget().frontMostApp().mainWindow().buttons()[0]'
        const selectorType = driver.isAndroid ? 'android' : 'ios'
        const selector = driver.isAndroid ? selectorAndroid : selectorIOS
        return $(`${selectorType}=${selector}`)
    }
    // ...
}
```

आप इन फ्लैग्स का उपयोग कुछ विशेष डिवाइस प्रकारों के लिए केवल कुछ विशेष टेस्ट चलाने के लिए भी कर सकते हैं:

```js
// mytest.e2e.js
describe('my test', () => {
    // ...
    // केवल Android डिवाइसों के साथ टेस्ट चलाएँ
    if (driver.isAndroid) {
        it('tests something only for Android', () => {
            // ...
        })
    }
    // ...
})
```

### Appium फ्लैग {#appium-flag}

`isAppium` फ्लैग Appium द्वारा संचालित हर सेशन के लिए `true` होता है। इसमें सभी मोबाइल सेशन शामिल हैं, साथ ही Appium ड्राइवर्स के वे सेशन भी जो मोबाइल डिवाइस को ऑटोमेट नहीं करते और जिनके लिए `isMobile` `false` है, जैसे Appium `safari`, `gecko` या `chromium` ड्राइवर:

```js
// wdio.conf.js
export const config = {
    // ...
    capabilities: {
        platformName: 'mac',
        'appium:automationName': 'safari'
    }
    // ...
}
```

```js
console.log(driver.isMobile) // आउटपुट: false
console.log(driver.isAppium) // आउटपुट: true
```

WebdriverIO इन सभी सेशन्स से [Appium कमांड्स](/docs/api/appium) जोड़ता है। यह नहीं जानता कि कौन सा Appium ड्राइवर कौन सा कमांड सपोर्ट करता है: यदि कोई ड्राइवर किसी कमांड को लागू नहीं करता, तो कमांड उस एरर के साथ विफल हो जाता है जो ड्राइवर लौटाता है।

```js
if (driver.isAppium) {
    console.log(await driver.getAppiumCommands())
}
```

### इवेंट्स {#events}
ब्राउज़र ऑब्जेक्ट एक EventEmitter है और आपके उपयोग के मामलों के लिए कुछ इवेंट्स एमिट किए जाते हैं।

यहाँ इवेंट्स की एक सूची है। ध्यान रखें कि यह अभी उपलब्ध इवेंट्स की पूरी सूची नहीं है।
यहाँ और इवेंट्स के विवरण जोड़कर दस्तावेज़ को अपडेट करने में योगदान देने के लिए स्वतंत्र महसूस करें।

#### `command` {#command}

यह इवेंट तब एमिट होता है जब भी WebdriverIO कोई WebDriver Classic कमांड भेजता है। इसमें निम्नलिखित जानकारी होती है:

- `command`: कमांड का नाम, जैसे `navigateTo`
- `method`: कमांड रिक्वेस्ट भेजने के लिए उपयोग की गई HTTP मेथड, जैसे `POST`
- `endpoint`: कमांड एंडपॉइंट, जैसे `/session/fc8dbda381a8bea36a225bd5fd0c069b/url`
- `body`: कमांड पेलोड, जैसे `{ url: 'https://webdriver.io' }`

#### `result` {#result}

यह इवेंट तब एमिट होता है जब भी WebdriverIO को किसी WebDriver Classic कमांड का परिणाम प्राप्त होता है। इसमें `command` इवेंट जैसी ही जानकारी होती है, साथ ही निम्नलिखित अतिरिक्त जानकारी भी:

- `result`: कमांड का परिणाम

#### `bidiCommand` {#bidicommand}

यह इवेंट तब एमिट होता है जब भी WebdriverIO ब्राउज़र ड्राइवर को कोई WebDriver Bidi कमांड भेजता है। इसमें निम्नलिखित के बारे में जानकारी होती है:

- `method`: WebDriver Bidi कमांड मेथड
- `params`: संबंधित कमांड पैरामीटर ([API](/docs/api/webdriverBidi) देखें)
- `id`: कमांड id, जो इस कमांड के `bidiResult` इवेंट में मौजूद id के समान होती है

#### `bidiResult` {#bidiresult}

कमांड के सफल निष्पादन की स्थिति में, इवेंट पेलोड यह होगा:

- `type`: `success`
- `id`: कमांड id
- `result`: कमांड का परिणाम ([API](/docs/api/webdriverBidi) देखें)

कमांड एरर की स्थिति में, इवेंट पेलोड यह होगा:

- `type`: `error`
- `id`: कमांड id
- `error`: एरर कोड, जैसे `invalid argument`
- `message`: एरर के बारे में विवरण
- `stacktrace`: एक स्टैक ट्रेस

#### `request.start` {#requeststart}
यह इवेंट ड्राइवर को WebDriver रिक्वेस्ट भेजे जाने से पहले फ़ायर होता है। इसमें रिक्वेस्ट और उसके पेलोड के बारे में जानकारी होती है।

```ts
browser.on('request.start', (ev: RequestInit) => {
    // ...
})
```

#### `request.end` {#requestend}
यह इवेंट तब फ़ायर होता है जब ड्राइवर को भेजी गई रिक्वेस्ट का रिस्पॉन्स प्राप्त हो जाता है। इवेंट ऑब्जेक्ट में या तो परिणाम के रूप में रिस्पॉन्स बॉडी होती है या WebDriver कमांड विफल होने पर एक एरर।

```ts
browser.on('request.end', (ev: { result: unknown, error?: Error }) => {
    // ...
})
```

#### `request.retry` {#requestretry}
रीट्राई इवेंट आपको तब सूचित कर सकता है जब WebdriverIO कमांड को फिर से चलाने का प्रयास करता है, जैसे किसी नेटवर्क समस्या के कारण। इसमें उस एरर के बारे में जानकारी होती है जिसके कारण रीट्राई हुआ और पहले से किए गए रीट्राई की संख्या भी।

```ts
browser.on('request.retry', (ev: { error: Error, retryCount: number }) => {
    // ...
})
```

#### `request.performance` {#requestperformance}
यह WebDriver स्तर के ऑपरेशन्स को मापने के लिए एक इवेंट है। जब भी WebdriverIO, WebDriver बैकएंड को कोई रिक्वेस्ट भेजता है, यह इवेंट कुछ उपयोगी जानकारी के साथ एमिट होगा:

- `durationMillisecond`: मिलीसेकंड में रिक्वेस्ट की समय अवधि।
- `error`: रिक्वेस्ट विफल होने पर एरर ऑब्जेक्ट।
- `request`: रिक्वेस्ट ऑब्जेक्ट। आप इसमें url, method, headers आदि पा सकते हैं।
- `retryCount`: यदि यह `0` है, तो रिक्वेस्ट पहला प्रयास था। जब WebDriverIO आंतरिक रूप से रीट्राई करता है तो यह बढ़ जाएगा।
- `success`: Boolean जो दर्शाता है कि रिक्वेस्ट सफल हुई या नहीं। यदि यह `false` है, तो `error` प्रॉपर्टी भी प्रदान की जाएगी।

एक उदाहरण इवेंट:
```js
Object {
  "durationMillisecond": 0.01770925521850586,
  "error": [Error: Timeout],
  "request": Object { ... },
  "retryCount": 0,
  "success": false,
},
```

### कस्टम कमांड्स {#custom-commands}

आप सामान्य रूप से उपयोग किए जाने वाले वर्कफ़्लो को सरल बनाने के लिए ब्राउज़र स्कोप पर कस्टम कमांड्स सेट कर सकते हैं। अधिक जानकारी के लिए हमारी [कस्टम कमांड्स](/docs/customcommands#adding-custom-commands) गाइड देखें।