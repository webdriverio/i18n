---
id: browsingContext
title: BrowsingContext ऑब्जेक्ट
description: किसी टैब, विंडो या फ़्रेम को एक ऑब्जेक्ट के रूप में रखें और सेशन को उस पर स्विच किए बिना सीधे उसमें कमांड चलाएँ।
---

ब्राउज़िंग कॉन्टेक्स्ट एक टैब, विंडो या फ़्रेम है जिसे आप एक ऑब्जेक्ट के रूप में रखते हैं। आप उस पर जो कमांड कॉल करते हैं, वे उसी टैब या फ़्रेम में चलती हैं, जबकि सेशन और बाकी सभी कॉन्टेक्स्ट जहाँ हैं वहीं रहते हैं। v10 से WebdriverIO, WebDriver BiDi सेशन में टैब, विंडो और फ़्रेम के साथ इसी तरह काम करता है, और वहाँ यह `switchWindow()` और `switchFrame()` की जगह लेता है।

```ts title="test/specs/tabs.e2e.ts"
import { browser, expect } from '@wdio/globals'

describe('browsing contexts', () => {
    it('works with two tabs and a frame at the same time', async () => {
        const page = await browser.url('https://the-internet.herokuapp.com/nested_frames')
        const docs = await browser.newWindow('https://webdriver.io/docs/api', { type: 'tab' })

        const top = await page.frame({ selector: 'frame[name="frame-top"]' })
        const middle = await top.frame({ selector: 'frame[name="frame-middle"]' })

        await expect(middle.$('#content')).toHaveText('MIDDLE')
        await expect(docs.$('h1')).toBeDisplayed()
        console.log(await page.getTitle(), await docs.getTitle())
    })
})
```

## ब्राउज़िंग कॉन्टेक्स्ट प्राप्त करें {#get-a-browsing-context}

| कॉल | क्या लौटाता है |
| --- | --- |
| [`browser.url(url)`](/docs/api/browser/url) | सेशन का पहला टॉप-लेवल कॉन्टेक्स्ट, उस पर नेविगेट करने के बाद। `browser.url()` हमेशा इसी पर नेविगेट करता है। |
| [`browser.newWindow(url, { type })`](/docs/api/browser/newWindow) | एक नया टैब (`type: 'tab'`) या विंडो, उसका पेज लोड होने के बाद। सेशन उस पर स्विच नहीं होता। |
| [`browser.browsingContexts()`](/docs/api/browser/browsingContexts) | हर खुला टॉप-लेवल कॉन्टेक्स्ट (टैब और विंडो, फ़्रेम नहीं), जैसे कि वह टैब जिसे पेज ने स्वयं खोला हो। |
| [`context.frame(query)`](/docs/api/browsingContext/frame) | किसी कॉन्टेक्स्ट का एक फ़्रेम, cross-origin और नेस्टेड फ़्रेम भी। |

ऑब्जेक्ट को अपने पास रखें और उस पर कमांड कॉल करें। स्विच करने के लिए कोई "वर्तमान" टैब या फ़्रेम नहीं होता, इसलिए कॉन्टेक्स्ट का उपयोग समानांतर रूप से भी किया जा सकता है:

```ts
const [titleA, titleB] = await Promise.all([pageA.getTitle(), pageB.getTitle()])
```

## WebDriver BiDi और Classic सेशन {#webdriver-bidi-and-classic-sessions}

ब्राउज़िंग कॉन्टेक्स्ट के लिए WebDriver BiDi सेशन आवश्यक है, जो v10 से Chrome, Edge और Firefox के लिए डिफ़ॉल्ट है। WebDriver Classic सेशन में, जैसे Appium या Safari के साथ, केवल सेशन का वर्तमान कॉन्टेक्स्ट ही होता है। वहाँ:

- `browser.url()` ब्राउज़र का एक विकल्प (stand-in) लौटाता है। `$`, `execute` या `getTitle` जैसी कमांड ब्राउज़र पर चलती हैं, `url`, `isFrame` और `parent` वर्तमान पेज का वर्णन करते हैं, और `contextId` `undefined` होता है।
- `frame()`, `navigate()` और `activate()` reject करते हैं और उनकी जगह उपयोग की जाने वाली Classic कमांड का नाम बताते हैं: [`browser.switchFrame()`](/docs/api/browser/switchFrame), [`browser.url()`](/docs/api/browser/url) या [`browser.switchWindow()`](/docs/api/browser/switchWindow)।

जब एक ही कोड दोनों प्रकार के सेशन में चलता हो, तो `browser.isBidi` जाँचें।

## प्रॉपर्टीज़ {#properties}

| नाम | टाइप | विवरण |
| ---- | ---- | ------- |
| `contextId` | `String` | WebDriver BiDi ब्राउज़िंग कॉन्टेक्स्ट id। Classic सेशन में `undefined`। |
| `url` | `String` | वह URL जिस पर कॉन्टेक्स्ट को आख़िरी बार `browser.url()`, `navigate()` या `newWindow()` से नेविगेट किया गया था। पेज द्वारा स्वयं किए गए नेविगेशन (लिंक, `location`, `history.pushState`) केवल [`getUrl()`](/docs/api/browsingContext/getUrl) के बाद दिखते हैं। |
| `isFrame` | `Boolean` | फ़्रेम के लिए `true`, टैब या विंडो के लिए `false`। |
| `parent` | `BrowsingContext \| undefined` | फ़्रेम के लिए, वह कॉन्टेक्स्ट जिस पर `frame()` कॉल किया गया था (या अधिक गहराई में नेस्टेड फ़्रेम के लिए, बीच वाला फ़्रेम)। टैब या विंडो के लिए `undefined`। |
| `browser` | `Browser` | सेशन का [browser ऑब्जेक्ट](/docs/api/browser)। |
| `request` | `Request \| undefined` | `browser.url()` या `navigate()` के माध्यम से हुए आख़िरी नेविगेशन की लोड जानकारी: URL, headers, response, redirects और पेज द्वारा किए गए requests। |
| `sessionId` | `String` | सेशन id, `browser.sessionId` के समान। |
| `capabilities` | `Object` | सेशन capabilities, `browser.capabilities` के समान। |
| `options` | `Object` | WebdriverIO options, `browser.options` के समान। |
| `isBidi` | `Boolean` | क्या सेशन WebDriver BiDi का उपयोग करता है। |
| `isMobile` | `Boolean` | क्या सेशन किसी मोबाइल डिवाइस को automate करता है। |

## मेथड्स {#methods}

### ब्राउज़िंग कॉन्टेक्स्ट की कमांड {#commands-of-a-browsing-context}

ये कमांड उसी कॉन्टेक्स्ट पर काम करती हैं जिस पर इन्हें कॉल किया जाता है। हर एक का अपना रेफ़रेंस पेज है।

| कमांड | विवरण |
| --- | --- |
| [`frame`](/docs/api/browsingContext/frame) | इस कॉन्टेक्स्ट के किसी फ़्रेम को उसके अपने ब्राउज़िंग कॉन्टेक्स्ट के रूप में प्राप्त करें। |
| [`navigate`](/docs/api/browsingContext/navigate) | इस कॉन्टेक्स्ट को नेविगेट करें, `browser.url()` जैसे ही options के साथ। |
| [`refresh`](/docs/api/browsingContext/refresh) | इस कॉन्टेक्स्ट को रीलोड करें। फ़्रेम केवल अपना ही डॉक्यूमेंट रीलोड करता है। |
| [`back`](/docs/api/browsingContext/back) / [`forward`](/docs/api/browsingContext/forward) | इस टैब या विंडो की हिस्ट्री में आगे-पीछे जाएँ। |
| [`activate`](/docs/api/browsingContext/activate) | इस टैब या विंडो को सामने लाएँ। |
| [`closeWindow`](/docs/api/browsingContext/closeWindow) | इस टैब या विंडो को बंद करें। |
| [`getTitle`](/docs/api/browsingContext/getTitle) / [`getUrl`](/docs/api/browsingContext/getUrl) | इस कॉन्टेक्स्ट में दिखाए गए डॉक्यूमेंट का title या URL पढ़ें। |
| [`acceptAlert`](/docs/api/browsingContext/acceptAlert) / [`dismissAlert`](/docs/api/browsingContext/dismissAlert) / [`getAlertText`](/docs/api/browsingContext/getAlertText) | इस कॉन्टेक्स्ट में खुले user prompt का उत्तर दें या उसे पढ़ें। |

### कॉन्टेक्स्ट में चलने वाली ब्राउज़र कमांड {#browser-commands-that-run-in-a-context}

ये इसी नाम की [browser कमांड](/docs/api/browser) हैं, जो सेशन के पहले कॉन्टेक्स्ट के बजाय इस कॉन्टेक्स्ट पर लागू होती हैं। ये वही arguments लेती हैं।

| कमांड | ब्राउज़िंग कॉन्टेक्स्ट में |
| --- | --- |
| [`$`](/docs/api/browser/$), [`$$`](/docs/api/browser/$$), [`custom$`](/docs/api/browser/custom$), [`custom$$`](/docs/api/browser/custom$$), [`react$`](/docs/api/browser/react$), [`react$$`](/docs/api/browser/react$$) | इस कॉन्टेक्स्ट के डॉक्यूमेंट में elements खोजें। |
| [`execute`](/docs/api/browser/execute) | इस कॉन्टेक्स्ट के डॉक्यूमेंट में एक script चलाएँ। |
| [`action`](/docs/api/browser/action), [`actions`](/docs/api/browser/actions), [`keys`](/docs/api/browser/keys), [`scroll`](/docs/api/browser/scroll) | इस कॉन्टेक्स्ट को input भेजें, तब भी जब यह एक background टैब हो। |
| [`saveScreenshot`](/docs/api/browser/saveScreenshot), [`savePDF`](/docs/api/browser/savePDF) | इस कॉन्टेक्स्ट को capture करें। |
| [`getCookies`](/docs/api/browser/getCookies), [`setCookies`](/docs/api/browser/setCookies), [`deleteCookies`](/docs/api/browser/deleteCookies) | इस कॉन्टेक्स्ट के storage partition की cookies पढ़ें और बदलें। |
| [`setViewport`](/docs/api/browser/setViewport) | इस टैब या विंडो के viewport का आकार बदलें। |
| [`addInitScript`](/docs/api/browser/addInitScript) | पेज scripts से पहले एक script चलाएँ, केवल इस टैब या विंडो में। |
| [`mock`](/docs/api/browser/mock), [`mockClearAll`](/docs/api/browser/mockClearAll), [`mockRestoreAll`](/docs/api/browser/mockRestoreAll) | केवल इस टैब या विंडो के requests को mock करें। टैब बंद होने पर उसका mock समाप्त हो जाता है। `mockClearAll` और `mockRestoreAll` केवल इस टैब के mocks को प्रभावित करते हैं। |
| [`emulate`](/docs/api/browser/emulate) | किसी device property, जैसे geolocation या clock, को केवल इस टैब या विंडो में emulate करें। |
| [`restore`](/docs/api/browser/restore) | Emulations को restore करें, `browser.restore()` के समान। |
| [`waitUntil`](/docs/api/browser/waitUntil), [`pause`](/docs/api/browser/pause) | ब्राउज़र पर जैसे ही। |

```ts title="test/specs/mock.e2e.ts"
import { browser, expect } from '@wdio/globals'

it('mocks the requests of one tab only', async () => {
    const page = await browser.url('https://webdriver.io')
    const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })

    const mock = await tab.mock('**/api/users')
    mock.respond([{ name: 'Mocked user' }])

    // `tab` के requests को mocked response मिलता है, `page` के requests सर्वर तक पहुँचते हैं
})
```

जब `browser.mock()` से बने किसी सेशन-व्यापी mock का URL समान हो, तो टैब का mock अपने टैब में उत्तर देता है और सेशन-व्यापी mock बाकी सभी टैब में उत्तर देता है। यह बनाने के दोनों क्रमों में सही है। टैब का ऐसा mock जो केवल requests रिकॉर्ड करता है, या जिसने अपनी `once` कॉल्स (`respondOnce`) समाप्त कर ली हैं, सेशन-व्यापी mock को ब्लॉक नहीं करता।

टैब का mock response की प्रतीक्षा कर सकता है, उदाहरण के लिए `statusCode` फ़िल्टर के साथ। Chrome में, जब response उस फ़िल्टर से मेल नहीं खाता, तो सेशन-व्यापी mock उत्तर देता है। Firefox में, response की प्रतीक्षा करने वाला mock request निकल जाने के बाद body नहीं भेज सकता। वह जल्दी उत्तर देने वाले सेशन-व्यापी mock को रास्ता देता है, और WebdriverIO उस mock के लिए एक चेतावनी log करता है। देखें [Which mock answers a request](/docs/api/mock#which-mock-answers-a-request)।

### केवल टॉप-लेवल {#top-level-only}

एक फ़्रेम अपने टैब की हिस्ट्री, viewport, network और emulation साझा करता है, इसलिए ये कमांड फ़्रेम पर `` `<command>` is only available on a top-level browsing context `` के साथ reject करती हैं। इन्हें टैब पर कॉल करें: `frame.parent` तब तक जब तक `parent` `undefined` न हो, या वह कॉन्टेक्स्ट जिस पर आपने `frame()` कॉल किया था।

`back`, `forward`, `activate`, `closeWindow`, `setViewport`, `addInitScript`, `mock`, `mockClearAll`, `mockRestoreAll`, `emulate`, `restore`

### ब्राउज़िंग कॉन्टेक्स्ट पर उपलब्ध नहीं {#not-available-on-a-browsing-context}

सेशन कमांड, जैसे `deleteSession`, `newWindow` या `browsingContexts`, केवल [browser ऑब्जेक्ट](/docs/api/browser) पर हैं। Custom कमांड भी: [`addCommand`](/docs/customcommands) और `overwriteCommand` कॉन्टेक्स्ट पर reject करते हैं, उन्हें `browser` पर register करें।

### Events {#events}

`on`, `once`, `off`, `emit`, `removeListener` और `removeAllListeners` ब्राउज़र पर listeners register करते हैं, इसलिए events पूरे सेशन के होते हैं। उदाहरण के लिए, किसी भी टैब या फ़्रेम में prompt के लिए [`dialog`](/docs/api/dialog) event fire होता है।

## ब्राउज़िंग कॉन्टेक्स्ट के Elements {#elements-of-a-browsing-context}

जो element आप किसी कॉन्टेक्स्ट के माध्यम से प्राप्त करते हैं, वह उसी कॉन्टेक्स्ट का होता है। `click`, `setValue` या `getText` जैसी element कमांड उस कॉन्टेक्स्ट के डॉक्यूमेंट में चलती हैं, तब भी जब वह एक background टैब या फ़्रेम हो। ये drivers की तरह ही WebDriver spec का पालन करती हैं, इसलिए ये सामने वाले पेज के element के समान ही परिणाम और समान errors (जैसे `element click intercepted`) लौटाती हैं। `getComputedRole` और `getComputedLabel` सेशन के पहले कॉन्टेक्स्ट के अलावा किसी अन्य कॉन्टेक्स्ट के element के लिए reject करते हैं।

```ts
const page = await browser.url('https://the-internet.herokuapp.com/nested_frames')
const bottom = await page.frame({ selector: 'frame[name="frame-bottom"]' })
const body = await bottom.$('body')
console.log(await body.getText()) // outputs: "BOTTOM"
```

## समस्या निवारण {#troubleshooting}

| Error | कारण और समाधान |
| --- | --- |
| `` `switchFrame` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | `browser.url()` या `browser.newWindow()` द्वारा लौटाए गए कॉन्टेक्स्ट पर [`frame()`](/docs/api/browsingContext/frame) कॉल करें। |
| `` `switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | `browser.url()` या `browser.newWindow()` द्वारा लौटाए गए कॉन्टेक्स्ट को रखें, या `browser.browsingContexts()` से एक खोजें। |
| `` `frame()` needs a WebDriver BiDi session, but this session uses WebDriver Classic `` | सेशन एक Classic सेशन है (जैसे Appium या Safari)। संदेश में बताई गई Classic कमांड का उपयोग करें। |
| `` `<command>` is only available on a top-level browsing context `` | कमांड किसी फ़्रेम पर कॉल की गई थी। इसे फ़्रेम के टैब पर कॉल करें, देखें [केवल टॉप-लेवल](#top-level-only)। |
| `` `addCommand` is only available on the browser, not on a browsing context `` | Custom कमांड को `browser` पर register करें। |
| `no such frame: the frame "…" was discarded because the page it belongs to navigated away` | जिस पेज में फ़्रेम था, वह नेविगेट हो गया। नए पेज पर `frame()` से फ़्रेम को फिर से प्राप्त करें। |

## संबंधित {#related}

- [Browser ऑब्जेक्ट](/docs/api/browser)
- [v10 पर माइग्रेट करें: `switchToFrame`](/docs/v10-migration#switchtoframe)
- [Dialogs](/docs/api/dialog)