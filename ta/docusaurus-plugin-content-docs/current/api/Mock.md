---
id: mock
title: மாக் ஆப்ஜெக்ட்
description: நெட்வொர்க் மாக்கைக் குறிக்கும் மாக் ஆப்ஜெக்ட், அதன் பண்புகள், முறைகள், நிகழ்வுகள் மற்றும் எந்த மாக் ஒரு கோரிக்கைக்குப் பதிலளிக்கிறது என்பது பற்றிய விவரங்கள்.
---

மாக் ஆப்ஜெக்ட் என்பது ஒரு நெட்வொர்க் மாக்கைக் குறிக்கும் ஒரு ஆப்ஜெக்ட் ஆகும், மேலும் இது கொடுக்கப்பட்ட `url` மற்றும் `filterOptions` உடன் பொருந்திய கோரிக்கைகள் பற்றிய தகவல்களைக் கொண்டுள்ளது. இதை [`mock`](/docs/api/browser/mock) கட்டளையைப் பயன்படுத்திப் பெறலாம்.

:::info

`mock` கட்டளையைப் பயன்படுத்த Chrome DevTools புரோட்டோகால் ஆதரவு தேவை என்பதைக் கவனிக்கவும்.
நீங்கள் Chromium அடிப்படையிலான உலாவியில் உள்ளூரில் சோதனைகளை இயக்கினால் அல்லது
Selenium Grid v4 அல்லது அதற்கு மேற்பட்டதைப் பயன்படுத்தினால் அந்த ஆதரவு கிடைக்கும். கிளவுடில் தானியங்கு சோதனைகளை இயக்கும்போது
இந்தக் கட்டளையைப் பயன்படுத்த __முடியாது__. மேலும் அறிய [Automation Protocols](/docs/automationProtocols) பிரிவைப் பார்க்கவும்.

:::

WebdriverIO-வில் கோரிக்கைகள் மற்றும் பதில்களை மாக் செய்வது பற்றி எங்கள் [Mocks and Spies](/docs/mocksandspies) வழிகாட்டியில் மேலும் படிக்கலாம்.

## மல்டி-ரிமோட் {#multi-remote}

ஒரு [மல்டி-ரிமோட்](/docs/multiremote) உலாவியில், [`browser.mock()`](/docs/api/browser/mock) இந்த ஆப்ஜெக்ட்டுக்குப் பதிலாக ஒரு `MultiRemoteMock`-ஐத் திருப்பி அனுப்புகிறது. `instances` உலாவிப் பெயர்களைப் பட்டியலிடுகிறது, மேலும் `getInstance(name)` அந்த உலாவிக்கான `Mock`-ஐத் திருப்பி அனுப்புகிறது. `respond()`, `restore()` மற்றும் கீழே உள்ள பிற முறைகள் ஒவ்வொரு இன்ஸ்டன்ஸிலும் இயங்குகின்றன. `calls` ஒவ்வொரு இன்ஸ்டன்ஸின் மாக்கிலும் இருக்கும்: `mock.getInstance('myChromeBrowser').calls`.

`name` என்பது `instances`-இல் ஒன்றாக இல்லாதபோது, `getInstance` ஆனது `Multi-remote object has no instance named "<name>"` என்ற பிழையை எழுப்புகிறது.

## பண்புகள் {#properties}

ஒரு மாக் ஆப்ஜெக்ட் பின்வரும் பண்புகளைக் கொண்டுள்ளது:

| பெயர் | வகை | விவரங்கள் |
| ---- | ---- | ------- |
| `url` | `String` | மாக் கட்டளைக்கு அனுப்பப்பட்ட url |
| `filterOptions` | `Object` | மாக் கட்டளைக்கு அனுப்பப்பட்ட ரிசோர்ஸ் ஃபில்டர் விருப்பங்கள் |
| `browser` | `Object` | மாக் ஆப்ஜெக்ட்டைப் பெறப் பயன்படுத்தப்பட்ட [Browser Object](/docs/api/browser). |
| `calls` | `Object[]` | பொருந்தும் உலாவிக் கோரிக்கைகள் பற்றிய தகவல்கள், இதில் `url`, `method`, `headers`, `initialPriority`, `referrerPolic`, `statusCode`, `responseHeaders` மற்றும் `body` போன்ற பண்புகள் அடங்கும் |

## முறைகள் {#methods}

மாக் ஆப்ஜெக்ட்கள் `mock` பிரிவில் பட்டியலிடப்பட்டுள்ள பல்வேறு கட்டளைகளை வழங்குகின்றன, அவை பயனர்கள் கோரிக்கை அல்லது பதிலின் நடத்தையை மாற்ற அனுமதிக்கின்றன.

- [`abort`](/docs/api/mock/abort)
- [`abortOnce`](/docs/api/mock/abortOnce)
- [`clear`](/docs/api/mock/clear)
- [`request`](/docs/api/mock/request)
- [`requestOnce`](/docs/api/mock/requestOnce)
- [`respond`](/docs/api/mock/respond)
- [`respondOnce`](/docs/api/mock/respondOnce)
- [`restore`](/docs/api/mock/restore)
- [`waitForResponse`](/docs/api/mock/waitForResponse)

## நிகழ்வுகள் {#events}

மாக் ஆப்ஜெக்ட் ஒரு EventEmitter ஆகும், மேலும் உங்கள் பயன்பாட்டுச் சூழல்களுக்காக சில நிகழ்வுகள் வெளியிடப்படுகின்றன.

நிகழ்வுகளின் பட்டியல் இதோ.

### `request` {#request}

மாக் பேட்டர்ன்களுடன் பொருந்தும் ஒரு நெட்வொர்க் கோரிக்கை தொடங்கப்படும்போது இந்த நிகழ்வு வெளியிடப்படுகிறது. கோரிக்கை நிகழ்வு கால்பேக்கிற்கு அனுப்பப்படுகிறது.

Request இன்டர்ஃபேஸ்:
```ts
interface RequestEvent {
    requestId: number
    request: Matches
    responseStatusCode: number
    responseHeaders: Record<string, string>
}
```

### `overwrite` {#overwrite}

நெட்வொர்க் பதில் [`respond`](/docs/api/mock/respond) அல்லது [`respondOnce`](/docs/api/mock/respondOnce) மூலம் மேலெழுதப்படும்போது இந்த நிகழ்வு வெளியிடப்படுகிறது. பதில் நிகழ்வு கால்பேக்கிற்கு அனுப்பப்படுகிறது.

Response இன்டர்ஃபேஸ்:
```ts
interface OverwriteEvent {
    requestId: number
    responseCode: number
    responseHeaders: Record<string, string>
    body?: string | Record<string, any>
}
```

### `fail` {#fail}

நெட்வொர்க் கோரிக்கை [`abort`](/docs/api/mock/abort) அல்லது [`abortOnce`](/docs/api/mock/abortOnce) மூலம் கைவிடப்படும்போது இந்த நிகழ்வு வெளியிடப்படுகிறது. Fail நிகழ்வு கால்பேக்கிற்கு அனுப்பப்படுகிறது.

Fail இன்டர்ஃபேஸ்:
```ts
interface FailEvent {
    requestId: number
    errorReason: Protocol.Network.ErrorReason
}
```

### `match` {#match}

`continue` அல்லது `overwrite`-க்கு முன், புதிய பொருத்தம் சேர்க்கப்படும்போது இந்த நிகழ்வு வெளியிடப்படுகிறது. Match நிகழ்வு கால்பேக்கிற்கு அனுப்பப்படுகிறது.

Match இன்டர்ஃபேஸ்:
```ts
interface MatchEvent {
    url: string // கோரிக்கை URL (ஃபிராக்மென்ட் இல்லாமல்).
    urlFragment?: string // கோரப்பட்ட URL-இன் ஹாஷுடன் தொடங்கும் ஃபிராக்மென்ட், இருந்தால்.
    method: string // HTTP கோரிக்கை முறை.
    headers: Record<string, string> // HTTP கோரிக்கை ஹெடர்கள்.
    postData?: string // HTTP POST கோரிக்கை தரவு.
    hasPostData?: boolean // கோரிக்கையில் POST தரவு இருக்கும்போது True.
    mixedContentType?: MixedContentType // கோரிக்கையின் கலப்பு உள்ளடக்க ஏற்றுமதி வகை.
    initialPriority: ResourcePriority // கோரிக்கை அனுப்பப்படும் நேரத்தில் ரிசோர்ஸ் கோரிக்கையின் முன்னுரிமை.
    referrerPolicy: ReferrerPolicy // https://www.w3.org/TR/referrer-policy/ இல் வரையறுக்கப்பட்டுள்ளபடி கோரிக்கையின் ரெஃபரர் கொள்கை
    isLinkPreload?: boolean // link preload மூலம் ஏற்றப்பட்டதா என்பது.
    body: string | Buffer | JsonCompatible // உண்மையான ரிசோர்ஸின் பதில் உள்ளடக்கம்.
    responseHeaders: Record<string, string> // HTTP பதில் ஹெடர்கள்.
    statusCode: number // HTTP பதில் நிலைக் குறியீடு.
    mockedResponse?: string | Buffer // நிகழ்வை வெளியிடும் மாக், அதன் பதிலையும் மாற்றியிருந்தால்.
}
```

### `continue` {#continue}

நெட்வொர்க் பதில் மேலெழுதப்படவோ குறுக்கிடப்படவோ இல்லாதபோது, அல்லது பதில் ஏற்கனவே மற்றொரு மாக் மூலம் அனுப்பப்பட்டிருந்தால் இந்த நிகழ்வு வெளியிடப்படுகிறது. `requestId` நிகழ்வு கால்பேக்கிற்கு அனுப்பப்படுகிறது.

## எந்த மாக் ஒரு கோரிக்கைக்குப் பதிலளிக்கிறது {#which-mock-answers-a-request}

பல மாக்குகள் ஒரு கோரிக்கையுடன் பொருந்தலாம். கோரிக்கையின் ஒவ்வொரு கட்டத்திலும் (கோரிக்கை அனுப்பப்படுவதற்கு முன், மற்றும் பதில் தொடங்கும்போது), ஒரு மாக் அதன் மீது செயல்படுகிறது, இந்த வரிசையில்:

1. செயல்படும் ஒரு மாக் (`respond`, `abort`, `request`), கோரிக்கையை வெறுமனே அனுமதிக்கும் ஒரு மாக்கை (ஸ்பை அல்லது தனது `once` அழைப்புகளைப் பயன்படுத்தி முடித்த மாக் போன்றவை) விட முன்னுரிமை பெறுகிறது.
2. ஒரு டேப் அல்லது இணையான சோதனையின் மாக், `browser.mock()`-இலிருந்து வரும் அமர்வு முழுவதுமான மாக்கை விட முன்னுரிமை பெறுகிறது.
3. முதலில் உருவாக்கப்பட்ட மாக் வெற்றி பெறுகிறது.

மற்ற மாக்குகள் இந்தக் கோரிக்கைக்கு `continue`-ஐ வெளியிடுகின்றன. வழிவிட்டு, பதில் தொடங்கும்போது கோரிக்கையைத் தோல்வியடையச் செய்யும் ஒரு `abort()` அதற்குப் பதிலாக `fail`-ஐ வெளியிடுகிறது.

ஒவ்வொரு கட்டத்திற்கும் தனி வெற்றியாளர் உண்டு, எனவே இரண்டு மாக்குகள் ஒரு கோரிக்கையின் மீது செயல்படலாம். எடுத்துக்காட்டாக, ஒரு டேப்பின் `request()` மேலெழுதல் கோரிக்கையை மாற்றலாம், பின்னர் அமர்வு முழுவதுமான `respond()` பதிலை மாற்றலாம்.

URL வரையறையும் நோக்கமும் (அமர்வு முழுவதும், டேப் அல்லது இணையான சோதனை) ஒன்றாக இருக்கும்போது மட்டுமே `browser.mock()` ஏற்கனவே உள்ள ஒரு மாக்கை மாற்றுகிறது.

ஒரு மாக் பதிலுக்காகக் காத்திருந்து (எடுத்துக்காட்டாக `statusCode` ஃபில்டருடன்) பதில் பொருந்தவில்லை என்றால், Chrome-இல் இந்த வரிசையில் அடுத்த மாக் பதிலளிக்கிறது. Firefox-இல், பதிலுக்காகக் காத்திருக்கும் ஒரு மாக், கோரிக்கை வெளியேறிய பிறகு body-ஐ அனுப்ப முடியாது. அது முன்கூட்டியே பதிலளிக்கும் மாக்கிற்கு வழிவிடுகிறது, மேலும் WebdriverIO அத்தகைய ஒவ்வொரு மாக்கிற்கும் ஒரு எச்சரிக்கையைப் பதிவு செய்கிறது.

கோரிக்கை அனுப்பப்படுவதற்கு முன் வழிவிடும் ஒரு மாக், கோரிக்கை சர்வரை அடைய அனுமதிக்கிறது. அதன் `request()` அல்லது `redirect()` மேலெழுதல் இந்தக் கோரிக்கைக்குப் பொருந்தாது. இது ஒரு `abort()`-க்கும், `fetchResponse: false` உடனான ஒரு `respond()`-க்கும் பொருந்தும். அத்தகைய `respond()` பதில் கட்டத்தில் பதிலளிக்கும்போது, அது நிலை 200 அல்லது அதன் `statusCode` விருப்பத்தை அனுப்புகிறது. Firefox-இல், அது பதில் கட்டத்தில் body-ஐ அனுப்ப முடியாது, எனவே உண்மையான பதில் செல்கிறது. Chrome-இல், பதிலுக்காகக் காத்திருக்கும் ஒரு மாக்கிற்கு வழிவிடும் அமர்வு முழுவதுமான `abort()`, சர்வர் பதிலளித்த பிறகு மட்டுமே, மற்றும் பதில் அந்த மாக்கின் ஃபில்டருடன் பொருந்தாதபோது மட்டுமே கோரிக்கையைத் தோல்வியடையச் செய்கிறது. பழைய மாக் பதிலுக்காகக் காத்திருக்கும்போது, இரண்டு `browser.mock()` மாக்குகளுக்கு இடையிலும் இதே ஒப்படைப்பு பொருந்தும். Firefox-இல், கோரிக்கை அனுப்பப்படுவதற்கு முன்பே `abort()` வெற்றி பெறுகிறது.

பொருந்தும் மாக்கின் ஃபில்டர் ஃபங்ஷன் அல்லது `request` நிகழ்வு ஹேண்ட்லர் பிழையை எழுப்பினால், WebdriverIO அந்தப் பிழையைப் பதிவுசெய்து கோரிக்கையைத் தோல்வியடையச் செய்கிறது.

இந்த வரிசை ஒரு browser ஆப்ஜெக்ட்டின் மாக்குகளுக்குப் பொருந்தும். ஒரு அமர்வின் இரண்டு `attach()` கிளையன்ட்கள் இதைப் பகிர்ந்து கொள்வதில்லை: ஒரு கிளையன்ட்டின் மாக் மற்ற கிளையன்ட்டின் மாக்கிற்கு வழிவிடாது. ஆனால் இரு கிளையன்ட்களும் ஒரே அமர்வைப் பயன்படுத்துவதால், ஒரு கிளையன்ட்டில் அதே URL வரையறையுடன் கூடிய `browser.mock()` மற்ற கிளையன்ட்டின் மாக்கை மாற்றுகிறது.

## எடுத்துக்காட்டுகள் {#examples}

நிலுவையில் உள்ள கோரிக்கைகளின் எண்ணிக்கையைப் பெறுதல்:

```js
let pendingRequests = 0
const mock = await browser.mock('**') // அனைத்து கோரிக்கைகளையும் பொருத்துவது முக்கியம், இல்லையெனில் விளைவு மதிப்பு மிகவும் குழப்பமாக இருக்கலாம்.
mock.on('request', ({request}) => {
    pendingRequests++
    console.log(`matched request to ${request.url}, pending ${pendingRequests} requests`)
})
mock.on('match', ({url}) => {
    pendingRequests--
    console.log(`resolved request to ${url}, pending ${pendingRequests} requests`)
})
```

404 நெட்வொர்க் தோல்வியில் பிழையை எழுப்புதல்:

```js
browser.addCommand('loadPageWithout404', (url, {selector, predicate}) => new Promise(async (resolve, reject) => {
    const mock = await this.mock('**')

    mock.on('match', ({url, statusCode}) => {
        if (statusCode === 404) {
            reject(new Error(`request to ${url} failed with "Not Found"`))
        }
    })

    await this.url(url).catch(reject)

    // இங்கே காத்திருக்கிறோம், ஏனெனில் சில கோரிக்கைகள் இன்னும் நிலுவையில் இருக்கலாம்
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

மாக் respond மதிப்பு பயன்படுத்தப்பட்டதா என்பதைத் தீர்மானித்தல்:

```js
const firstMock = await browser.mock('**/foo/**')
const secondMock = await browser.mock('**/foo/bar/**')

firstMock.respondOnce({id: 3, title: 'three'})
secondMock.respond({id: 4, title: 'four'})

firstMock.on('overwrite', () => {
    // '**/foo/**'-க்கான முதல் கோரிக்கைக்குத் தூண்டப்படுகிறது
}).on('continue', () => {
    // '**/foo/**'-க்கான மீதமுள்ள கோரிக்கைகளுக்குத் தூண்டப்படுகிறது
})

secondMock.on('continue', () => {
    // '**/foo/bar/**'-க்கான முதல் கோரிக்கைக்குத் தூண்டப்படுகிறது
}).on('overwrite', () => {
    // '**/foo/bar/**'-க்கான மீதமுள்ள கோரிக்கைகளுக்குத் தூண்டப்படுகிறது
})
```

இந்த எடுத்துக்காட்டில், `firstMock` முதலில் வரையறுக்கப்பட்டு ஒரு `respondOnce` அழைப்பைக் கொண்டுள்ளது, எனவே முதல் கோரிக்கைக்கு `secondMock` பதில் மதிப்பு பயன்படுத்தப்படாது. `firstMock` தனது பதிலைப் பயன்படுத்திய பிறகு, அது கோரிக்கைகளை வெறுமனே அனுமதிக்கிறது, எனவே மீதமுள்ள கோரிக்கைகளுக்கு `secondMock` பதில் மதிப்பு பயன்படுத்தப்படுகிறது.