---
id: browsingContext
title: BrowsingContext ஆப்ஜெக்ட்
description: ஒரு tab, window அல்லது frame-ஐ ஒரு ஆப்ஜெக்டாக வைத்திருந்து, session-ஐ அதற்கு மாற்றாமல் நேரடியாக அதில் கட்டளைகளை இயக்குங்கள்.
---

ஒரு browsing context என்பது நீங்கள் ஒரு ஆப்ஜெக்டாக வைத்திருக்கும் ஒரு tab, window அல்லது frame ஆகும். அதில் நீங்கள் அழைக்கும் கட்டளைகள் அந்த tab அல்லது frame-இல் இயங்கும்; அதே நேரத்தில் session-உம் மற்ற எல்லா context-களும் அவை இருக்கும் இடத்திலேயே இருக்கும். v10 முதல், WebDriver BiDi session-இல் WebdriverIO tabs, windows மற்றும் frames-உடன் இவ்வாறுதான் செயல்படுகிறது, மேலும் அங்கு இது `switchWindow()` மற்றும் `switchFrame()` ஆகியவற்றுக்குப் பதிலாக வருகிறது.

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

## ஒரு browsing context-ஐப் பெறுதல் {#get-a-browsing-context}

| அழைப்பு | திருப்பி அளிப்பது |
| --- | --- |
| [`browser.url(url)`](/docs/api/browser/url) | session-இன் முதல் top-level context, அதை navigate செய்த பிறகு. `browser.url()` எப்போதும் இதையே navigate செய்கிறது. |
| [`browser.newWindow(url, { type })`](/docs/api/browser/newWindow) | ஒரு புதிய tab (`type: 'tab'`) அல்லது window, அதன் பக்கம் ஏற்றப்பட்டவுடன். session அதற்கு மாறாது. |
| [`browser.browsingContexts()`](/docs/api/browser/browsingContexts) | திறந்திருக்கும் ஒவ்வொரு top-level context-உம் (tabs மற்றும் windows, frames அல்ல), எ.கா. பக்கமே தானாகத் திறந்த ஒரு tab. |
| [`context.frame(query)`](/docs/api/browsingContext/frame) | ஒரு context-இன் frame, cross-origin மற்றும் nested frames உட்பட. |

ஆப்ஜெக்டை வைத்திருந்து அதில் கட்டளைகளை அழையுங்கள். மாறிச் செல்ல வேண்டிய "தற்போதைய" tab அல்லது frame என்று எதுவும் இல்லை, எனவே context-களை இணையாகவும் பயன்படுத்தலாம்:

```ts
const [titleA, titleB] = await Promise.all([pageA.getTitle(), pageB.getTitle()])
```

## WebDriver BiDi மற்றும் Classic sessions {#webdriver-bidi-and-classic-sessions}

Browsing context-களுக்கு WebDriver BiDi session தேவை; v10 முதல் Chrome, Edge மற்றும் Firefox-க்கு இதுவே இயல்புநிலை. WebDriver Classic session-இல், எ.கா. Appium அல்லது Safari உடன், session-இன் தற்போதைய context மட்டுமே உள்ளது. அங்கு:

- `browser.url()` browser-க்கான ஒரு மாற்று ஆப்ஜெக்டைத் திருப்பி அளிக்கிறது. `$`, `execute` அல்லது `getTitle` போன்ற கட்டளைகள் browser-இல் இயங்குகின்றன, `url`, `isFrame` மற்றும் `parent` தற்போதைய பக்கத்தை விவரிக்கின்றன, மேலும் `contextId` `undefined` ஆக இருக்கும்.
- `frame()`, `navigate()` மற்றும் `activate()` reject செய்து, அதற்குப் பதிலாகப் பயன்படுத்த வேண்டிய Classic கட்டளையைக் குறிப்பிடுகின்றன: [`browser.switchFrame()`](/docs/api/browser/switchFrame), [`browser.url()`](/docs/api/browser/url) அல்லது [`browser.switchWindow()`](/docs/api/browser/switchWindow).

ஒரே code இரண்டு வகை session-களிலும் இயங்கும்போது `browser.isBidi`-ஐச் சரிபாருங்கள்.

## Properties {#properties}

| பெயர் | வகை | விவரங்கள் |
| ---- | ---- | ------- |
| `contextId` | `String` | WebDriver BiDi browsing context id. Classic session-இல் `undefined`. |
| `url` | `String` | `browser.url()`, `navigate()` அல்லது `newWindow()` மூலம் context கடைசியாக navigate செய்யப்பட்ட URL. பக்கமே தானாகச் செய்யும் navigations (links, `location`, `history.pushState`) [`getUrl()`](/docs/api/browsingContext/getUrl)-க்குப் பிறகு மட்டுமே தெரியும். |
| `isFrame` | `Boolean` | frame-க்கு `true`, tab அல்லது window-க்கு `false`. |
| `parent` | `BrowsingContext \| undefined` | ஒரு frame-க்கு, `frame()` அழைக்கப்பட்ட context (அல்லது ஆழமாக nested செய்யப்பட்ட frame-க்கு, இடையில் உள்ள frame). tab அல்லது window-க்கு `undefined`. |
| `browser` | `Browser` | session-இன் [browser ஆப்ஜெக்ட்](/docs/api/browser). |
| `request` | `Request \| undefined` | `browser.url()` அல்லது `navigate()` மூலம் நடந்த கடைசி navigation-இன் ஏற்றத் தகவல்: URL, headers, response, redirects மற்றும் பக்கம் செய்த requests. |
| `sessionId` | `String` | Session id, `browser.sessionId`-ஐப் போன்றதே. |
| `capabilities` | `Object` | Session capabilities, `browser.capabilities`-ஐப் போன்றதே. |
| `options` | `Object` | WebdriverIO options, `browser.options`-ஐப் போன்றதே. |
| `isBidi` | `Boolean` | session WebDriver BiDi-ஐப் பயன்படுத்துகிறதா என்பது. |
| `isMobile` | `Boolean` | session ஒரு mobile சாதனத்தை automate செய்கிறதா என்பது. |

## Methods {#methods}

### ஒரு browsing context-இன் கட்டளைகள் {#commands-of-a-browsing-context}

இந்தக் கட்டளைகள் அவை அழைக்கப்படும் context-இல் செயல்படுகின்றன. ஒவ்வொன்றுக்கும் தனி reference பக்கம் உள்ளது.

| கட்டளை | விவரங்கள் |
| --- | --- |
| [`frame`](/docs/api/browsingContext/frame) | இந்த context-இன் ஒரு frame-ஐத் தனி browsing context-ஆகப் பெறுங்கள். |
| [`navigate`](/docs/api/browsingContext/navigate) | `browser.url()`-இன் அதே options உடன் இந்த context-ஐ navigate செய்யுங்கள். |
| [`refresh`](/docs/api/browsingContext/refresh) | இந்த context-ஐ மீண்டும் ஏற்றுங்கள். ஒரு frame தனது சொந்த document-ஐ மட்டுமே மீண்டும் ஏற்றுகிறது. |
| [`back`](/docs/api/browsingContext/back) / [`forward`](/docs/api/browsingContext/forward) | இந்த tab அல்லது window-இன் history-யில் முன்னும் பின்னும் நகருங்கள். |
| [`activate`](/docs/api/browsingContext/activate) | இந்த tab அல்லது window-ஐ முன்னால் கொண்டு வாருங்கள். |
| [`closeWindow`](/docs/api/browsingContext/closeWindow) | இந்த tab அல்லது window-ஐ மூடுங்கள். |
| [`getTitle`](/docs/api/browsingContext/getTitle) / [`getUrl`](/docs/api/browsingContext/getUrl) | இந்த context-இல் காட்டப்படும் document-இன் title அல்லது URL-ஐப் படியுங்கள். |
| [`acceptAlert`](/docs/api/browsingContext/acceptAlert) / [`dismissAlert`](/docs/api/browsingContext/dismissAlert) / [`getAlertText`](/docs/api/browsingContext/getAlertText) | இந்த context-இல் திறந்திருக்கும் user prompt-க்குப் பதிலளியுங்கள் அல்லது அதைப் படியுங்கள். |

### ஒரு context-இல் இயங்கும் browser கட்டளைகள் {#browser-commands-that-run-in-a-context}

இவை அதே பெயருடைய [browser கட்டளைகள்](/docs/api/browser), session-இன் முதல் context-க்குப் பதிலாக இந்த context-க்குப் பயன்படுத்தப்படுகின்றன. அவை அதே arguments-ஐ ஏற்கின்றன.

| கட்டளை | ஒரு browsing context-இல் |
| --- | --- |
| [`$`](/docs/api/browser/$), [`$$`](/docs/api/browser/$$), [`custom$`](/docs/api/browser/custom$), [`custom$$`](/docs/api/browser/custom$$), [`react$`](/docs/api/browser/react$), [`react$$`](/docs/api/browser/react$$) | இந்த context-இன் document-இல் elements-ஐக் கண்டறியுங்கள். |
| [`execute`](/docs/api/browser/execute) | இந்த context-இன் document-இல் ஒரு script-ஐ இயக்குங்கள். |
| [`action`](/docs/api/browser/action), [`actions`](/docs/api/browser/actions), [`keys`](/docs/api/browser/keys), [`scroll`](/docs/api/browser/scroll) | இந்த context-க்கு input அனுப்புங்கள், அது background tab ஆக இருந்தாலும் கூட. |
| [`saveScreenshot`](/docs/api/browser/saveScreenshot), [`savePDF`](/docs/api/browser/savePDF) | இந்த context-ஐப் பதிவு செய்யுங்கள். |
| [`getCookies`](/docs/api/browser/getCookies), [`setCookies`](/docs/api/browser/setCookies), [`deleteCookies`](/docs/api/browser/deleteCookies) | இந்த context-இன் storage partition-இன் cookies-ஐப் படியுங்கள் மற்றும் மாற்றுங்கள். |
| [`setViewport`](/docs/api/browser/setViewport) | இந்த tab அல்லது window-இன் viewport அளவை மாற்றுங்கள். |
| [`addInitScript`](/docs/api/browser/addInitScript) | பக்க scripts-க்கு முன், இந்த tab அல்லது window-இல் மட்டும் ஒரு script-ஐ இயக்குங்கள். |
| [`mock`](/docs/api/browser/mock), [`mockClearAll`](/docs/api/browser/mockClearAll), [`mockRestoreAll`](/docs/api/browser/mockRestoreAll) | இந்த tab அல்லது window-இன் requests-ஐ மட்டும் mock செய்யுங்கள். ஒரு mock அதன் tab மூடப்படும்போது முடிவடைகிறது. `mockClearAll` மற்றும் `mockRestoreAll` இந்த tab-இன் mocks-ஐ மட்டுமே பாதிக்கின்றன. |
| [`emulate`](/docs/api/browser/emulate) | geolocation அல்லது clock போன்ற ஒரு சாதனப் பண்பை இந்த tab அல்லது window-இல் மட்டும் emulate செய்யுங்கள். |
| [`restore`](/docs/api/browser/restore) | emulations-ஐ மீட்டமையுங்கள், `browser.restore()`-ஐப் போன்றதே. |
| [`waitUntil`](/docs/api/browser/waitUntil), [`pause`](/docs/api/browser/pause) | browser-இல் உள்ளதைப் போன்றதே. |

```ts title="test/specs/mock.e2e.ts"
import { browser, expect } from '@wdio/globals'

it('mocks the requests of one tab only', async () => {
    const page = await browser.url('https://webdriver.io')
    const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })

    const mock = await tab.mock('**/api/users')
    mock.respond([{ name: 'Mocked user' }])

    // `tab`-இன் requests mock செய்யப்பட்ட response-ஐப் பெறுகின்றன, `page`-இன் requests server-ஐ அடைகின்றன
})
```

`browser.mock()`-இலிருந்து வரும் session முழுவதற்குமான mock ஒன்று அதே URL-ஐக் கொண்டிருக்கும்போது, tab-இன் mock அதன் tab-இல் பதிலளிக்கிறது, session முழுவதற்குமான mock மற்ற எல்லா tabs-இலும் பதிலளிக்கிறது. உருவாக்கப்படும் வரிசை எதுவாக இருந்தாலும் இது பொருந்தும். requests-ஐப் பதிவு மட்டும் செய்யும், அல்லது தனது `once` அழைப்புகளை (`respondOnce`) பயன்படுத்தி முடித்த tab-இன் mock, session முழுவதற்குமான mock-ஐத் தடுக்காது.

ஒரு tab-இன் mock response-க்காகக் காத்திருக்கலாம், எடுத்துக்காட்டாக `statusCode` filter உடன். Chrome-இல், response அந்த filter-உடன் பொருந்தாதபோது session முழுவதற்குமான mock பதிலளிக்கிறது. Firefox-இல், response-க்காகக் காத்திருக்கும் mock, request புறப்பட்ட பிறகு body-ஐ அனுப்ப முடியாது. அது முன்கூட்டியே பதிலளிக்கும் session முழுவதற்குமான mock-க்கு வழிவிடுகிறது, மேலும் WebdriverIO அந்த mock-க்கு ஒரு எச்சரிக்கையைப் பதிவு செய்கிறது. [ஒரு request-க்கு எந்த mock பதிலளிக்கிறது](/docs/api/mock#which-mock-answers-a-request) என்பதைப் பாருங்கள்.

### Top-level மட்டும் {#top-level-only}

ஒரு frame தனது tab-இன் history, viewport, network மற்றும் emulation-ஐப் பகிர்ந்துகொள்கிறது, எனவே இந்தக் கட்டளைகள் ஒரு frame-இல் `` `<command>` is only available on a top-level browsing context `` என்ற பிழையுடன் reject செய்கின்றன. அவற்றை tab-இல் அழையுங்கள்: `parent` `undefined` ஆகும் வரை `frame.parent`, அல்லது நீங்கள் `frame()`-ஐ அழைத்த context.

`back`, `forward`, `activate`, `closeWindow`, `setViewport`, `addInitScript`, `mock`, `mockClearAll`, `mockRestoreAll`, `emulate`, `restore`

### ஒரு browsing context-இல் கிடைக்காதவை {#not-available-on-a-browsing-context}

`deleteSession`, `newWindow` அல்லது `browsingContexts` போன்ற session கட்டளைகள் [browser ஆப்ஜெக்டில்](/docs/api/browser) மட்டுமே உள்ளன. Custom கட்டளைகளும் அப்படியே: [`addCommand`](/docs/customcommands) மற்றும் `overwriteCommand` ஒரு context-இல் reject செய்கின்றன, அவற்றை `browser`-இல் பதிவு செய்யுங்கள்.

### Events {#events}

`on`, `once`, `off`, `emit`, `removeListener` மற்றும் `removeAllListeners` browser-இல் listeners-ஐப் பதிவு செய்கின்றன, எனவே events முழு session-உடையவை. எடுத்துக்காட்டாக, எந்த tab அல்லது frame-இல் உள்ள prompt-க்கும் ஒரு [`dialog`](/docs/api/dialog) event நிகழ்கிறது.

## ஒரு browsing context-இன் Elements {#elements-of-a-browsing-context}

ஒரு context மூலம் நீங்கள் பெறும் element அந்த context-க்கு உரியது. `click`, `setValue` அல்லது `getText` போன்ற element கட்டளைகள் அந்த context-இன் document-இல் இயங்குகின்றன, அது background tab அல்லது frame ஆக இருந்தாலும் கூட. அவை drivers செய்வதைப் போலவே WebDriver spec-ஐப் பின்பற்றுகின்றன, எனவே முன்னால் உள்ள பக்கத்தின் element-க்குக் கிடைக்கும் அதே முடிவுகளையும் அதே பிழைகளையும் (எ.கா. `element click intercepted`) திருப்பி அளிக்கின்றன. session-இன் முதல் context அல்லாத வேறொரு context-இன் element-க்கு `getComputedRole` மற்றும் `getComputedLabel` reject செய்கின்றன.

```ts
const page = await browser.url('https://the-internet.herokuapp.com/nested_frames')
const bottom = await page.frame({ selector: 'frame[name="frame-bottom"]' })
const body = await bottom.$('body')
console.log(await body.getText()) // வெளியீடு: "BOTTOM"
```

## சிக்கல் தீர்வு {#troubleshooting}

| பிழை | காரணம் மற்றும் தீர்வு |
| --- | --- |
| `` `switchFrame` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | `browser.url()` அல்லது `browser.newWindow()` திருப்பி அளிக்கும் context-இல் [`frame()`](/docs/api/browsingContext/frame)-ஐ அழையுங்கள். |
| `` `switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. `` | `browser.url()` அல்லது `browser.newWindow()` திருப்பி அளிக்கும் context-ஐ வைத்திருங்கள், அல்லது `browser.browsingContexts()` மூலம் ஒன்றைக் கண்டறியுங்கள். |
| `` `frame()` needs a WebDriver BiDi session, but this session uses WebDriver Classic `` | session ஒரு Classic session (எ.கா. Appium அல்லது Safari). செய்தி குறிப்பிடும் Classic கட்டளையைப் பயன்படுத்துங்கள். |
| `` `<command>` is only available on a top-level browsing context `` | கட்டளை ஒரு frame-இல் அழைக்கப்பட்டது. அதை frame-இன் tab-இல் அழையுங்கள், [Top-level மட்டும்](#top-level-only) என்பதைப் பாருங்கள். |
| `` `addCommand` is only available on the browser, not on a browsing context `` | custom கட்டளைகளை `browser`-இல் பதிவு செய்யுங்கள். |
| `no such frame: the frame "…" was discarded because the page it belongs to navigated away` | frame-ஐக் கொண்டிருந்த பக்கம் navigate செய்யப்பட்டது. புதிய பக்கத்தில் `frame()` மூலம் frame-ஐ மீண்டும் பெறுங்கள். |

## தொடர்புடையவை {#related}

- [Browser ஆப்ஜெக்ட்](/docs/api/browser)
- [v10-க்கு மாறுதல்: `switchToFrame`](/docs/v10-migration#switchtoframe)
- [Dialogs](/docs/api/dialog)