---
id: emulation
title: एम्युलेशन
description: "emulate कमांड के साथ geolocation, media features, user agent, network, locale, timezone, screen और devices को एम्युलेट करें।"
---

WebdriverIO के साथ आप [`emulate`](/docs/api/browser/emulate) कमांड का उपयोग करके ब्राउज़र के व्यवहार को एम्युलेट कर सकते हैं। यह कमांड वर्तमान टॉप-लेवल ब्राउज़िंग कॉन्टेक्स्ट के लिए [WebDriver BiDi emulation module](https://w3c.github.io/webdriver-bidi/#module-emulation) को संचालित करती है। ओवरराइड तुरंत लागू होता है। आपको पेज को रीलोड करने की आवश्यकता नहीं है। `clock` इसका अपवाद है: BiDi में कोई clock कमांड नहीं है, इसलिए वह स्कोप अभी भी fake timers इंस्टॉल करता है।

<LiteYouTubeEmbed
    id="2bQXzIB_97M"
    title="WebdriverIO Tutorials: The Emulate Command - Emulate Web APIs at Runtime with WebdriverIO"
/>

:::info

इस फीचर के लिए ब्राउज़र में WebDriver Bidi सपोर्ट आवश्यक है। जबकि Chrome, Edge और Firefox के हाल के संस्करणों में यह सपोर्ट है, Safari में __नहीं है__। अपडेट के लिए [wpt.fyi](https://wpt.fyi/results/webdriver/tests/bidi/emulation?label=experimental&label=master&aligned) को फॉलो करें। इसके अलावा, यदि आप ब्राउज़र चलाने के लिए किसी क्लाउड वेंडर का उपयोग करते हैं, तो सुनिश्चित करें कि आपका वेंडर भी WebDriver Bidi को सपोर्ट करता हो।

अपने टेस्ट के लिए WebDriver Bidi को सक्षम करने के लिए, सुनिश्चित करें कि आपकी capabilities में `webSocketUrl: true` सेट हो।

जो ब्राउज़र किसी कमांड को इम्प्लीमेंट नहीं करता, वह कॉल को अपनी स्वयं की त्रुटि, `unknown command` या `unsupported operation`, के साथ अस्वीकार कर देता है। WebdriverIO वही त्रुटि लौटाता है। यह किसी preload script या CDP पर फ़ॉलबैक नहीं करता।

:::

`emulate` एक फ़ंक्शन लौटाता है जो उस स्कोप को साफ़ करता है। [`browser.restore()`](/docs/api/browser/restore) सभी सक्रिय स्कोप्स को, या आपके द्वारा सूचीबद्ध स्कोप्स को साफ़ करता है।

## Geolocation {#geolocation}

ब्राउज़र की geolocation को किसी विशिष्ट क्षेत्र में बदलें, उदाहरण के लिए:

```ts
await browser.emulate('geolocation', {
    latitude: 52.52,
    longitude: 13.39,
    accuracy: 100
})
await browser.setPermissions({ name: 'geolocation' }, 'granted')
await browser.url('https://www.google.com/maps')
await browser.$('aria/Show Your Location').click()
await browser.pause(5000)
console.log(await browser.getUrl()) // आउटपुट: "https://www.google.com/maps/@52.52,13.39,16z?entry=ttu"
```

यह ब्राउज़र के geolocation स्टैक का उपयोग करता है, जिसमें `getCurrentPosition` और `watchPosition` शामिल हैं। किसी पेज को फिर भी geolocation अनुमति प्रदान करने की आवश्यकता हो सकती है, जैसा कि उदाहरण में है। वैकल्पिक फ़ील्ड्स `accuracy`, `altitude`, `altitudeAccuracy`, `heading` और `speed` हैं।

पेज को पोज़िशन पढ़ने में विफल करने के लिए:

```ts
await browser.emulate('geolocation', { error: 'positionUnavailable' })
```

## Color Scheme और अन्य media features {#color-scheme-and-other-media-features}

`prefers-color-scheme` media feature को बदलें:

```ts
await browser.emulate('colorScheme', 'light')
await browser.url('https://webdriver.io')
const backgroundColor = await browser.$('nav').getCSSProperty('background-color')
console.log(backgroundColor.parsed.hex) // आउटपुट: "#efefef"

await browser.emulate('colorScheme', 'dark')
const backgroundColorDark = await browser.$('nav').getCSSProperty('background-color')
console.log(backgroundColorDark.parsed.hex) // आउटपुट: "#000000"
```

यह CSS `@media (prefers-color-scheme)` के साथ-साथ [`window.matchMedia`](https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia) को भी अपडेट करता है। रीलोड की आवश्यकता नहीं है।

`media` बाकी media-feature मैप को सेट करता है, उदाहरण के लिए reduced motion:

```ts
await browser.emulate('media', { prefersReducedMotion: 'reduce', hover: 'none' })
```

`colorScheme` और `media` एक ही मैप साझा करते हैं। BiDi कमांड पूरे मैप को बदल देती है, इसलिए बाद वाली कॉल प्रभावी होती है। किसी भी स्कोप को restore करने से मैप साफ़ हो जाता है।

`forcedColors` एक अलग कमांड है। यह forced-colors थीम (`'light'` या `'dark'`) सेट करता है, न कि `forced-colors` media feature को। वह media feature `media` पर `forcedColors: 'none' | 'active'` के रूप में ही रहता है।

## User Agent {#user-agent}

ब्राउज़र का user agent इस प्रकार बदलें:

```ts
await browser.emulate('userAgent', 'Chrome/1.2.3.4 Safari/537.36')
```

यह ब्राउज़र का user-agent ओवरराइड है। यह कोई पैच की गई `navigator.userAgent` प्रॉपर्टी नहीं है। ब्राउज़र वेंडर्स धीरे-धीरे User Agent को deprecate कर रहे हैं।

## Online स्थिति {#online-state}

ब्राउज़िंग कॉन्टेक्स्ट को ऑफ़लाइन करें:

```ts
await browser.emulate('onLine', false)
```

`false`, `{ type: 'offline' }` के साथ `emulation.setNetworkConditions` भेजता है। Fetch, WebSocket और WebTransport विफल हो जाते हैं, और [`navigator.onLine`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine) भी उसी के अनुसार बदलता है। `true`, और स्कोप को restore करना, इस स्थिति को साफ़ करता है। Throughput और latency [`throttleNetwork`](/docs/api/browser/throttleNetwork) पर ही रहते हैं। BiDi network conditions केवल offline को सपोर्ट करती हैं।

## Locale, timezone और touch {#locale-timezone-and-touch}

```ts
await browser.emulate('locale', 'fr-FR')
await browser.emulate('timezone', 'Pacific/Honolulu')
await browser.emulate('touch', 1)
```

`locale` एक BCP 47 टैग है। `timezone` एक IANA नाम या `+02:00` जैसा ऑफ़सेट है। `touch`, `maxTouchPoints` है और यह `>= 1` का एक पूर्णांक होना चाहिए। `touch` को restore करने से ओवरराइड साफ़ हो जाता है। यह `0` सेट नहीं कर सकता।

## Screen, orientation और layout {#screen-orientation-and-layout}

```ts
await browser.emulate('screen', { width: 390, height: 844 })
await browser.emulate('orientation', { natural: 'portrait', type: 'portrait-primary' })
await browser.emulate('viewportMeta', true)
await browser.emulate('textLayout', 'mobile')
await browser.emulate('scrollbar', 'overlay')
await browser.emulate('scripting', false)
```

`screen` वेब पर उपलब्ध स्क्रीन क्षेत्र है, viewport नहीं। `orientation.natural`, `'portrait'` या `'landscape'` है। `orientation.type`, `'portrait-primary'`, `'portrait-secondary'`, `'landscape-primary'` या `'landscape-secondary'` है।

`viewportMeta` केवल `true` स्वीकार करता है। spec मान `true | null` है, इसलिए कोई `false` नहीं है। Restore इसे साफ़ करता है। `textLayout` केवल `'mobile'` स्वीकार करता है। `scripting` को केवल अक्षम किया जा सकता है। spec scripting को ज़बरदस्ती चालू नहीं कर सकता। `scrollbar`, `'classic'` या `'overlay'` है।

## Clock {#clock}

आप [`emulate`](/docs/emulation) कमांड का उपयोग करके ब्राउज़र की सिस्टम क्लॉक को संशोधित कर सकते हैं। यह समय से संबंधित नेटिव ग्लोबल फ़ंक्शंस को ओवरराइड करता है, जिससे उन्हें `clock.tick()` या प्राप्त clock ऑब्जेक्ट के माध्यम से सिंक्रोनस रूप से नियंत्रित किया जा सकता है। इसमें निम्नलिखित का नियंत्रण शामिल है:

- `setTimeout`
- `clearTimeout`
- `setInterval`
- `clearInterval`
- `Date Objects`

क्लॉक unix epoch (timestamp 0) से शुरू होती है। इसका अर्थ है कि जब आप अपने एप्लिकेशन में new Date बनाते हैं, तो उसका समय 1 जनवरी, 1970 होगा, यदि आप `emulate` कमांड को कोई अन्य विकल्प पास नहीं करते हैं।

##### उदाहरण {#example}

`browser.emulate('clock', { ... })` को कॉल करने पर यह वर्तमान पेज के साथ-साथ आगे के सभी पेजों के लिए ग्लोबल फ़ंक्शंस को तुरंत ओवरराइट कर देगा, उदाहरण के लिए:

```ts
const clock = await browser.emulate('clock', { now: new Date(1989, 7, 4) })

console.log(await browser.execute(() => (new Date()).toString()))
// लौटाता है "Fri Aug 04 1989 00:00:00 GMT-0700 (Pacific Daylight Time)"

await browser.url('https://webdriverio')
console.log(await browser.execute(() => (new Date()).toString()))
// लौटाता है "Fri Aug 04 1989 00:00:00 GMT-0700 (Pacific Daylight Time)"

await clock.restore()

console.log(await browser.execute(() => (new Date()).toString()))
// लौटाता है "Thu Aug 01 2024 17:59:59 GMT-0700 (Pacific Daylight Time)"

await browser.url('https://guinea-pig.webdriver.io/pointer.html')
console.log(await browser.execute(() => (new Date()).toString()))
// लौटाता है "Thu Aug 01 2024 17:59:59 GMT-0700 (Pacific Daylight Time)"
```

आप [`setSystemTime`](/docs/api/clock/setSystemTime) या [`tick`](/docs/api/clock/tick) को कॉल करके सिस्टम समय को संशोधित कर सकते हैं।

`FakeTimerInstallOpts` ऑब्जेक्ट में निम्नलिखित प्रॉपर्टीज़ हो सकती हैं:

 ```ts
interface FakeTimerInstallOpts {
    // निर्दिष्ट unix epoch के साथ fake timers इंस्टॉल करता है
    // @default: 0
    now?: number | Date | undefined;

    // fake करने के लिए ग्लोबल मेथड्स और APIs के नामों की एक ऐरे। डिफ़ॉल्ट रूप से, WebdriverIO
    // `nextTick()` और `queueMicrotask()` को प्रतिस्थापित नहीं करता। उदाहरण के लिए,
    // `browser.emulate('clock', { toFake: ['setTimeout', 'nextTick'] })` केवल
    // `setTimeout()` और `nextTick()` को fake करेगा
    toFake?: FakeMethod[] | undefined;

    // runAll() कॉल करने पर चलाए जाने वाले टाइमर्स की अधिकतम संख्या (डिफ़ॉल्ट: 1000)
    loopLimit?: number | undefined;

    // WebdriverIO को वास्तविक सिस्टम समय के बदलाव के आधार पर mocked समय को स्वचालित रूप से
    // बढ़ाने के लिए कहता है (उदा. वास्तविक सिस्टम समय में प्रत्येक 20ms बदलाव पर mocked समय
    // 20ms बढ़ाया जाएगा)
    // @default false
    shouldAdvanceTime?: boolean | undefined;

    // केवल shouldAdvanceTime: true के साथ उपयोग करने पर प्रासंगिक। वास्तविक सिस्टम समय में
    // प्रत्येक advanceTimeDelta ms बदलाव पर mocked समय को advanceTimeDelta ms बढ़ाता है
    // @default: 20
    advanceTimeDelta?: number | undefined;

    // FakeTimers को 'native' (अर्थात् fake नहीं) टाइमर्स को उनके संबंधित हैंडलर्स को
    // सौंपकर साफ़ करने के लिए कहता है। ये डिफ़ॉल्ट रूप से साफ़ नहीं होते, जिससे FakeTimers
    // इंस्टॉल करने से पहले टाइमर्स मौजूद होने पर संभावित रूप से अप्रत्याशित व्यवहार हो सकता है।
    // @default: false
    shouldClearNativeTimers?: boolean | undefined;
}
```

## Device {#device}

`emulate` कमांड किसी विशेष मोबाइल या डेस्कटॉप डिवाइस को एम्युलेट करने का भी समर्थन करती है। इसका उपयोग किसी भी स्थिति में मोबाइल टेस्टिंग के लिए नहीं किया जाना चाहिए, क्योंकि डेस्कटॉप ब्राउज़र इंजन मोबाइल इंजनों से भिन्न होते हैं। इसका उपयोग केवल तभी किया जाना चाहिए जब आपका एप्लिकेशन छोटे viewport आकारों के लिए कोई विशिष्ट व्यवहार प्रदान करता हो।

किसी डिवाइस के लिए, WebdriverIO:

- descriptor से user agent सेट करता है
- viewport और device scale factor सेट करता है
- descriptor में touch होने पर `maxTouchPoints` को `1` पर सेट करता है, अन्यथा touch को साफ़ करता है
- descriptor मोबाइल होने पर mobile text layout और viewport meta tag सेट करता है, अन्यथा उन्हें साफ़ करता है

Chrome और Edge में मोबाइल डिवाइस viewport meta tag सेट नहीं करता। उस ओवरराइड के साथ Chromium, `position: fixed` एलिमेंट्स को viewport से चार गुना बड़े बॉक्स में लेआउट करता है। यदि आपके पेज को अपने viewport meta tag की आवश्यकता है, उदाहरण के लिए `width=1024`, तो `browser.emulate('viewportMeta', true)` को भी कॉल करें। तब fixed एलिमेंट्स फिर से बहुत बड़े हो जाते हैं।

यह डिवाइस के नाम से कोई screen size या orientation नहीं गढ़ता। Viewport, `screen.width` नहीं है। उनके लिए `screen` और `orientation` स्कोप्स का उपयोग करें।

viewport परिवर्तन उस टॉप-लेवल कॉन्टेक्स्ट को भेजा जाता है जो `emulate` कॉल किए जाने के समय वर्तमान था। डिवाइस को restore करने पर उसी कॉन्टेक्स्ट का आकार बदला जाता है, किसी अन्य विंडो पर स्विच करने के बाद भी।

यदि ब्राउज़र इनमें से किसी कमांड को अस्वीकार करता है, तो पिछले user agent, viewport, touch, text layout और viewport meta को वापस रख दिया जाता है और त्रुटि लौटाई जाती है। कस्टम user agent या `setViewport` आकार को किसी डिफ़ॉल्ट से प्रतिस्थापित नहीं किया जाता।

```ts
const restore = await browser.emulate('device', 'iPhone 15')
// अपने एप्लिकेशन का परीक्षण करें ...

// user agent, viewport, touch, text layout और viewport meta को रीसेट करें
await restore()
```

WebdriverIO [सभी परिभाषित डिवाइसेज़](https://github.com/webdriverio/webdriverio/blob/main/packages/webdriverio/src/deviceDescriptorsSource.ts) की एक निश्चित सूची रखता है।