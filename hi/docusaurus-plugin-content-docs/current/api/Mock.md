---
id: mock
title: मॉक ऑब्जेक्ट
description: मॉक ऑब्जेक्ट नेटवर्क मॉक का प्रतिनिधित्व करता है और दिए गए url और filterOptions से मेल खाने वाले अनुरोधों की जानकारी रखता है। इसके गुणों, मेथड्स, इवेंट्स और उदाहरणों के बारे में जानें।
---

मॉक ऑब्जेक्ट एक ऐसा ऑब्जेक्ट है जो नेटवर्क मॉक का प्रतिनिधित्व करता है और इसमें उन अनुरोधों के बारे में जानकारी होती है जो दिए गए `url` और `filterOptions` से मेल खाते थे। इसे [`mock`](/docs/api/browser/mock) कमांड का उपयोग करके प्राप्त किया जा सकता है।

:::info

ध्यान दें कि `mock` कमांड का उपयोग करने के लिए Chrome DevTools प्रोटोकॉल के समर्थन की आवश्यकता होती है।
यह समर्थन तब उपलब्ध होता है जब आप Chromium आधारित ब्राउज़र में लोकली टेस्ट चलाते हैं या यदि
आप Selenium Grid v4 या उससे उच्च संस्करण का उपयोग करते हैं। क्लाउड में ऑटोमेटेड टेस्ट चलाते समय इस कमांड का उपयोग __नहीं__
किया जा सकता। [Automation Protocols](/docs/automationProtocols) अनुभाग में और जानें।

:::

आप WebdriverIO में अनुरोधों और प्रतिक्रियाओं को मॉक करने के बारे में हमारी [Mocks and Spies](/docs/mocksandspies) गाइड में और पढ़ सकते हैं।

## Multi-remote {#multi-remote}

[मल्टी-रिमोट](/docs/multiremote) ब्राउज़र पर, [`browser.mock()`](/docs/api/browser/mock) इस ऑब्जेक्ट के बजाय एक `MultiRemoteMock` लौटाता है। `instances` ब्राउज़र के नामों की सूची देता है, और `getInstance(name)` उस ब्राउज़र के लिए `Mock` लौटाता है। `respond()`, `restore()`, और नीचे दी गई अन्य मेथड्स हर इंस्टेंस पर चलती हैं। `calls` प्रत्येक इंस्टेंस के मॉक पर ही रहता है: `mock.getInstance('myChromeBrowser').calls`।

जब `name`, `instances` में से कोई नहीं होता, तो `getInstance` यह त्रुटि देता है: `Multi-remote object has no instance named "<name>"`।

## गुण (Properties) {#properties}

एक मॉक ऑब्जेक्ट में निम्नलिखित गुण होते हैं:

| नाम | प्रकार | विवरण |
| ---- | ---- | ------- |
| `url` | `String` | mock कमांड में पास किया गया url |
| `filterOptions` | `Object` | mock कमांड में पास किए गए रिसोर्स फ़िल्टर विकल्प |
| `browser` | `Object` | मॉक ऑब्जेक्ट प्राप्त करने के लिए उपयोग किया गया [Browser Object](/docs/api/browser)। |
| `calls` | `Object[]` | मेल खाने वाले ब्राउज़र अनुरोधों के बारे में जानकारी, जिसमें `url`, `method`, `headers`, `initialPriority`, `referrerPolic`, `statusCode`, `responseHeaders` और `body` जैसे गुण शामिल हैं |

## मेथड्स {#methods}

मॉक ऑब्जेक्ट विभिन्न कमांड प्रदान करते हैं, जो `mock` अनुभाग में सूचीबद्ध हैं, जो उपयोगकर्ताओं को अनुरोध या प्रतिक्रिया के व्यवहार को संशोधित करने की अनुमति देते हैं।

- [`abort`](/docs/api/mock/abort)
- [`abortOnce`](/docs/api/mock/abortOnce)
- [`clear`](/docs/api/mock/clear)
- [`request`](/docs/api/mock/request)
- [`requestOnce`](/docs/api/mock/requestOnce)
- [`respond`](/docs/api/mock/respond)
- [`respondOnce`](/docs/api/mock/respondOnce)
- [`restore`](/docs/api/mock/restore)
- [`waitForResponse`](/docs/api/mock/waitForResponse)

## इवेंट्स {#events}

मॉक ऑब्जेक्ट एक EventEmitter है और आपके उपयोग के मामलों के लिए कुछ इवेंट्स एमिट किए जाते हैं।

यहाँ इवेंट्स की सूची दी गई है।

### `request` {#request}

यह इवेंट तब एमिट होता है जब कोई ऐसा नेटवर्क अनुरोध शुरू किया जाता है जो मॉक पैटर्न से मेल खाता है। अनुरोध इवेंट कॉलबैक में पास किया जाता है।

Request इंटरफ़ेस:
```ts
interface RequestEvent {
    requestId: number
    request: Matches
    responseStatusCode: number
    responseHeaders: Record<string, string>
}
```

### `overwrite` {#overwrite}

यह इवेंट तब एमिट होता है जब नेटवर्क प्रतिक्रिया को [`respond`](/docs/api/mock/respond) या [`respondOnce`](/docs/api/mock/respondOnce) के साथ ओवरराइट किया जाता है। प्रतिक्रिया इवेंट कॉलबैक में पास की जाती है।

Response इंटरफ़ेस:
```ts
interface OverwriteEvent {
    requestId: number
    responseCode: number
    responseHeaders: Record<string, string>
    body?: string | Record<string, any>
}
```

### `fail` {#fail}

यह इवेंट तब एमिट होता है जब नेटवर्क अनुरोध को [`abort`](/docs/api/mock/abort) या [`abortOnce`](/docs/api/mock/abortOnce) के साथ रद्द किया जाता है। Fail इवेंट कॉलबैक में पास किया जाता है।

Fail इंटरफ़ेस:
```ts
interface FailEvent {
    requestId: number
    errorReason: Protocol.Network.ErrorReason
}
```

### `match` {#match}

यह इवेंट तब एमिट होता है जब कोई नया मैच जोड़ा जाता है, `continue` या `overwrite` से पहले। Match इवेंट कॉलबैक में पास किया जाता है।

Match इंटरफ़ेस:
```ts
interface MatchEvent {
    url: string // अनुरोध URL (फ़्रैगमेंट के बिना)।
    urlFragment?: string // हैश से शुरू होने वाला अनुरोधित URL का फ़्रैगमेंट, यदि मौजूद हो।
    method: string // HTTP अनुरोध मेथड।
    headers: Record<string, string> // HTTP अनुरोध हेडर्स।
    postData?: string // HTTP POST अनुरोध डेटा।
    hasPostData?: boolean // True जब अनुरोध में POST डेटा हो।
    mixedContentType?: MixedContentType // अनुरोध का मिश्रित सामग्री एक्सपोर्ट प्रकार।
    initialPriority: ResourcePriority // अनुरोध भेजे जाने के समय रिसोर्स अनुरोध की प्राथमिकता।
    referrerPolicy: ReferrerPolicy // अनुरोध की रेफ़रर नीति, जैसा कि https://www.w3.org/TR/referrer-policy/ में परिभाषित है
    isLinkPreload?: boolean // क्या यह लिंक प्रीलोड के माध्यम से लोड किया गया है।
    body: string | Buffer | JsonCompatible // वास्तविक रिसोर्स की बॉडी प्रतिक्रिया।
    responseHeaders: Record<string, string> // HTTP प्रतिक्रिया हेडर्स।
    statusCode: number // HTTP प्रतिक्रिया स्टेटस कोड।
    mockedResponse?: string | Buffer // यदि इवेंट एमिट करने वाले मॉक ने इसकी प्रतिक्रिया को भी संशोधित किया हो।
}
```

### `continue` {#continue}

यह इवेंट तब एमिट होता है जब नेटवर्क प्रतिक्रिया को न तो ओवरराइट किया गया है और न ही बाधित किया गया है, या यदि प्रतिक्रिया पहले ही किसी अन्य मॉक द्वारा भेजी जा चुकी है। `requestId` इवेंट कॉलबैक में पास किया जाता है।

## कौन सा मॉक अनुरोध का उत्तर देता है {#which-mock-answers-a-request}

कई मॉक एक ही अनुरोध से मेल खा सकते हैं। अनुरोध के प्रत्येक चरण में (अनुरोध भेजे जाने से पहले, और जब प्रतिक्रिया शुरू होती है), एक मॉक उस पर कार्य करता है, इस क्रम में:

1. एक मॉक जो कार्य करता है (`respond`, `abort`, `request`) उस मॉक पर प्राथमिकता पाता है जो केवल अनुरोध को आगे जाने देता है, जैसे कि एक spy या एक मॉक जिसने अपनी `once` कॉल्स का उपयोग कर लिया है।
2. किसी टैब या समानांतर टेस्ट का मॉक `browser.mock()` से बने सेशन-व्यापी मॉक पर प्राथमिकता पाता है।
3. जो मॉक पहले बनाया गया था, वह जीतता है।

अन्य मॉक इस अनुरोध के लिए `continue` एमिट करते हैं। एक `abort()` जो रास्ता छोड़ देता है और प्रतिक्रिया शुरू होने पर अनुरोध को विफल करता है, वह इसके बजाय `fail` एमिट करता है।

प्रत्येक चरण का अपना विजेता होता है, इसलिए दो मॉक एक ही अनुरोध पर कार्य कर सकते हैं। उदाहरण के लिए, किसी टैब का `request()` ओवरराइट अनुरोध को बदल सकता है, और फिर एक सेशन-व्यापी `respond()` प्रतिक्रिया को बदल सकता है।

`browser.mock()` किसी मौजूदा मॉक को केवल तभी बदलता है जब URL परिभाषा और स्कोप (सेशन-व्यापी, टैब या समानांतर टेस्ट) समान हों।

यदि कोई मॉक प्रतिक्रिया की प्रतीक्षा करता है (उदाहरण के लिए `statusCode` फ़िल्टर के साथ) और प्रतिक्रिया मेल नहीं खाती, तो Chrome में इस क्रम में अगला मॉक उत्तर देता है। Firefox में, प्रतिक्रिया की प्रतीक्षा करने वाला मॉक अनुरोध के जाने के बाद बॉडी नहीं भेज सकता। वह जल्दी उत्तर देने वाले मॉक को रास्ता दे देता है, और WebdriverIO ऐसे प्रत्येक मॉक के लिए एक चेतावनी लॉग करता है।

एक मॉक जो अनुरोध भेजे जाने से पहले रास्ता दे देता है, अनुरोध को सर्वर तक पहुँचने देता है। उसका `request()` या `redirect()` ओवरराइट इस अनुरोध पर लागू नहीं होता। यह `abort()` और `fetchResponse: false` वाले `respond()` के लिए भी सच है। जब ऐसा `respond()` प्रतिक्रिया के समय उत्तर देता है, तो वह स्टेटस 200, या अपना `statusCode` विकल्प भेजता है। Firefox में, यह प्रतिक्रिया के समय बॉडी नहीं भेज सकता, इसलिए वास्तविक प्रतिक्रिया आगे चली जाती है। Chrome में, एक सेशन-व्यापी `abort()` जो प्रतिक्रिया की प्रतीक्षा करने वाले मॉक को रास्ता देता है, अनुरोध को केवल सर्वर के उत्तर देने के बाद ही विफल करता है, और केवल तब जब प्रतिक्रिया उस मॉक के फ़िल्टर से मेल नहीं खाती। यही हस्तांतरण दो `browser.mock()` मॉक्स के बीच भी लागू होता है जब पुराना मॉक प्रतिक्रिया की प्रतीक्षा करता है। Firefox में, `abort()` अनुरोध भेजे जाने से पहले ही जीत जाता है।

यदि किसी मेल खाने वाले मॉक का फ़िल्टर फ़ंक्शन या `request` इवेंट हैंडलर त्रुटि फेंकता है, तो WebdriverIO त्रुटि को लॉग करता है और अनुरोध को विफल कर देता है।

यह क्रम एक ब्राउज़र ऑब्जेक्ट के मॉक्स पर लागू होता है। एक सेशन के दो `attach()` क्लाइंट इसे साझा नहीं करते: एक क्लाइंट का मॉक दूसरे क्लाइंट के मॉक को रास्ता नहीं देता। लेकिन एक क्लाइंट पर समान URL परिभाषा वाला `browser.mock()` दूसरे क्लाइंट के मॉक को बदल देता है, क्योंकि दोनों क्लाइंट एक ही सेशन का उपयोग करते हैं।

## उदाहरण {#examples}

लंबित अनुरोधों की संख्या प्राप्त करना:

```js
let pendingRequests = 0
const mock = await browser.mock('**') // सभी अनुरोधों से मेल खाना महत्वपूर्ण है, अन्यथा परिणामी मान बहुत भ्रमित करने वाला हो सकता है।
mock.on('request', ({request}) => {
    pendingRequests++
    console.log(`matched request to ${request.url}, pending ${pendingRequests} requests`)
})
mock.on('match', ({url}) => {
    pendingRequests--
    console.log(`resolved request to ${url}, pending ${pendingRequests} requests`)
})
```

404 नेटवर्क विफलता पर त्रुटि फेंकना:

```js
browser.addCommand('loadPageWithout404', (url, {selector, predicate}) => new Promise(async (resolve, reject) => {
    const mock = await this.mock('**')

    mock.on('match', ({url, statusCode}) => {
        if (statusCode === 404) {
            reject(new Error(`request to ${url} failed with "Not Found"`))
        }
    })

    await this.url(url).catch(reject)

    // यहाँ प्रतीक्षा कर रहे हैं, क्योंकि कुछ अनुरोध अभी भी लंबित हो सकते हैं
    if (selector) {
        await this.$(selector).waitForExist().catch(reject)
    }

    if (predicate) {
        await this.waitUntil(predicate).catch(reject)
    }

    resolve()
}))

await browser.loadPageWithout404(browser, 'some/url', { selector: 'main' })
```

यह निर्धारित करना कि मॉक respond मान का उपयोग किया गया था या नहीं:

```js
const firstMock = await browser.mock('**/foo/**')
const secondMock = await browser.mock('**/foo/bar/**')

firstMock.respondOnce({id: 3, title: 'three'})
secondMock.respond({id: 4, title: 'four'})

firstMock.on('overwrite', () => {
    // '**/foo/**' के पहले अनुरोध के लिए ट्रिगर होता है
}).on('continue', () => {
    // '**/foo/**' के बाकी अनुरोधों के लिए ट्रिगर होता है
})

secondMock.on('continue', () => {
    // '**/foo/bar/**' के पहले अनुरोध के लिए ट्रिगर होता है
}).on('overwrite', () => {
    // '**/foo/bar/**' के बाकी अनुरोधों के लिए ट्रिगर होता है
})
```

इस उदाहरण में, `firstMock` पहले परिभाषित किया गया था और इसमें एक `respondOnce` कॉल है, इसलिए पहले अनुरोध के लिए `secondMock` प्रतिक्रिया मान का उपयोग नहीं किया जाएगा। `firstMock` द्वारा अपनी प्रतिक्रिया का उपयोग करने के बाद, यह केवल अनुरोधों को आगे जाने देता है, इसलिए बाकी अनुरोधों के लिए `secondMock` प्रतिक्रिया मान का उपयोग किया जाता है।