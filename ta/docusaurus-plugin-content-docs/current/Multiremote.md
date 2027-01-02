---
id: multiremote
title: மல்டி-ரிமோட்
description: "மல்டி-ரிமோட் மூலம் ஒரே சோதனையிலிருந்து பல உலாவி அல்லது சாதன அமர்வுகளைக் கட்டுப்படுத்துங்கள், standalone பயன்முறையில் அல்லது WDIO testrunner உடன்."
---

WebdriverIO ஒரே சோதனையில் பல தானியங்கு அமர்வுகளை இயக்க உங்களை அனுமதிக்கிறது. பல பயனர்கள் தேவைப்படும் அம்சங்களை (எடுத்துக்காட்டாக, chat அல்லது WebRTC பயன்பாடுகள்) நீங்கள் சோதிக்கும்போது இது பயனுள்ளதாக இருக்கும்.

ஒவ்வொரு instance-இலும் [`newSession`](/docs/api/webdriver#newsession) அல்லது [`url`](/docs/api/browser/url) போன்ற பொதுவான கட்டளைகளை இயக்க வேண்டிய பல remote instances-ஐ உருவாக்குவதற்குப் பதிலாக, நீங்கள் வெறுமனே ஒரு **multi-remote** instance-ஐ உருவாக்கி அனைத்து உலாவிகளையும் ஒரே நேரத்தில் கட்டுப்படுத்தலாம்.

அவ்வாறு செய்ய, `multiRemote()` செயல்பாட்டைப் பயன்படுத்தி, பெயர்களை key-களாகவும் `capabilities`-ஐ மதிப்புகளாகவும் கொண்ட ஒரு object-ஐ அனுப்புங்கள். ஒவ்வொரு capability-க்கும் ஒரு பெயர் கொடுப்பதன் மூலம், ஒரு தனி instance-இல் கட்டளைகளை இயக்கும்போது அந்த instance-ஐ எளிதாகத் தேர்ந்தெடுத்து அணுகலாம்.

:::info

MultiRemote உங்கள் அனைத்து சோதனைகளையும் இணையாக இயக்குவதற்காக _அல்ல_.
சிறப்பு ஒருங்கிணைப்புச் சோதனைகளுக்காக (எ.கா. chat பயன்பாடுகள்) பல உலாவிகள் மற்றும்/அல்லது மொபைல் சாதனங்களை ஒருங்கிணைக்க உதவுவதே இதன் நோக்கம்.

:::

பெரும்பாலான multi-remote கட்டளைகள் முடிவுகளின் array-ஐத் திருப்பி அனுப்புகின்றன. முதல் முடிவு capability object-இல் முதலில் வரையறுக்கப்பட்ட capability-ஐக் குறிக்கிறது, இரண்டாவது முடிவு இரண்டாவது capability-ஐக் குறிக்கிறது, இப்படியே தொடரும். `mock()` ஒரு array-க்குப் பதிலாக `MultiRemoteMock`-ஐத் திருப்பி அனுப்புகிறது. [mock() எதைத் திருப்பி அனுப்புகிறது](#what-mock-returns) என்பதைப் பார்க்கவும்.

## Standalone பயன்முறையைப் பயன்படுத்துதல் {#using-standalone-mode}

__standalone பயன்முறையில்__ ஒரு multi-remote instance-ஐ எவ்வாறு உருவாக்குவது என்பதற்கான எடுத்துக்காட்டு இங்கே:

```js
import { multiRemote } from 'webdriverio'

(async () => {
    const browser = await multiRemote({
        myChromeBrowser: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        myFirefoxBrowser: {
            capabilities: {
                browserName: 'firefox'
            }
        }
    })

    // இரண்டு உலாவிகளிலும் ஒரே நேரத்தில் url-ஐத் திறக்கவும்
    await browser.url('http://json.org')

    // ஒரே நேரத்தில் கட்டளைகளை அழைக்கவும்
    const title = await browser.getTitle()
    expect(title).toEqual(['JSON', 'JSON'])

    // ஒரே நேரத்தில் ஒரு element-ஐக் கிளிக் செய்யவும்
    const elem = await browser.$('#someElem')
    await elem.click()

    // ஒரு உலாவியில் மட்டும் கிளிக் செய்யவும் (Firefox)
    await elem.getInstance('myFirefoxBrowser').click()
})()
```

## WDIO Testrunner-ஐப் பயன்படுத்துதல் {#using-wdio-testrunner}

WDIO testrunner-இல் multi-remote-ஐப் பயன்படுத்த, உங்கள் `wdio.conf.js`-இல் `capabilities` object-ஐ (capabilities பட்டியலுக்குப் பதிலாக) உலாவிப் பெயர்களை key-களாகக் கொண்ட ஒரு object-ஆக வரையறுக்கவும்:

```js
export const config = {
    // ...
    capabilities: {
        myChromeBrowser: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        myFirefoxBrowser: {
            capabilities: {
                browserName: 'firefox'
            }
        }
    }
    // ...
}
```

இது Chrome மற்றும் Firefox உடன் இரண்டு WebDriver அமர்வுகளை உருவாக்கும். Chrome மற்றும் Firefox மட்டுமல்லாமல், [Appium](http://appium.io) பயன்படுத்தி இரண்டு மொபைல் சாதனங்களையோ அல்லது ஒரு மொபைல் சாதனம் மற்றும் ஒரு உலாவியையோ கூட நீங்கள் தொடங்கலாம்.

உலாவி capabilities object-ஐ ஒரு array-இல் வைப்பதன் மூலம் multi-remote-ஐ இணையாகவும் இயக்கலாம். ஒவ்வொரு உலாவியிலும் `capabilities` புலம் சேர்க்கப்பட்டுள்ளதை உறுதிசெய்யவும், ஏனெனில் இதன் மூலமே ஒவ்வொரு பயன்முறையையும் நாங்கள் வேறுபடுத்துகிறோம்.

```js
export const config = {
    // ...
    capabilities: [{
        myChromeBrowser0: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        myFirefoxBrowser0: {
            capabilities: {
                browserName: 'firefox'
            }
        }
    }, {
        myChromeBrowser1: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        myFirefoxBrowser1: {
            capabilities: {
                browserName: 'firefox'
            }
        }
    }]
    // ...
}
```

உள்ளூர் Webdriver/Appium அல்லது Selenium Standalone instances-உடன் சேர்த்து [cloud services backend](https://webdriver.io/docs/cloudservices.html)-இல் ஒன்றையும் நீங்கள் தொடங்கலாம். உலாவி capabilities-இல் `bstack:options` ([Browserstack](https://webdriver.io/docs/browserstack-service.html)), `sauce:options` ([SauceLabs](https://webdriver.io/docs/sauce-service.html)), அல்லது `tb:options` ([TestingBot](https://webdriver.io/docs/testingbot-service.html)) ஆகியவற்றில் ஏதேனும் ஒன்றைக் குறிப்பிட்டிருந்தால், WebdriverIO cloud backend capabilities-ஐ தானாகவே கண்டறியும்.

```js
export const config = {
    // ...
    user: process.env.BROWSERSTACK_USERNAME,
    key: process.env.BROWSERSTACK_ACCESS_KEY,
    capabilities: {
        myChromeBrowser: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        myBrowserStackFirefoxBrowser: {
            capabilities: {
                browserName: 'firefox',
                'bstack:options': {
                    // ...
                }
            }
        }
    },
    services: [
        ['browserstack', 'selenium-standalone']
    ],
    // ...
}
```

இங்கே எந்த வகையான OS/உலாவி சேர்க்கையும் சாத்தியமாகும் (மொபைல் மற்றும் டெஸ்க்டாப் உலாவிகள் உட்பட). உங்கள் சோதனைகள் `browser` மாறி மூலம் அழைக்கும் அனைத்து கட்டளைகளும் ஒவ்வொரு instance-உடனும் இணையாக இயக்கப்படுகின்றன. இது உங்கள் ஒருங்கிணைப்புச் சோதனைகளை நெறிப்படுத்தவும் அவற்றின் இயக்கத்தை விரைவுபடுத்தவும் உதவுகிறது.

எடுத்துக்காட்டாக, நீங்கள் ஒரு URL-ஐத் திறந்தால்:

```js
browser.url('https://socketio-chat-h9jt.herokuapp.com/')
```

ஒவ்வொரு கட்டளையின் முடிவும் உலாவிப் பெயர்களை key-ஆகவும், கட்டளை முடிவை மதிப்பாகவும் கொண்ட ஒரு object-ஆக இருக்கும், இது போல:

```js
// wdio testrunner எடுத்துக்காட்டு
await browser.url('https://www.whatismybrowser.com')

const elem = await $('.string-major')
const result = await elem.getText()

console.log(result[0]) // திருப்பி அனுப்புவது: 'Chrome 40 on Mac OS X (Yosemite)'
console.log(result[1]) // திருப்பி அனுப்புவது: 'Firefox 35 on Mac OS X (Yosemite)'
```

ஒவ்வொரு கட்டளையும் ஒன்றன் பின் ஒன்றாக இயக்கப்படுவதைக் கவனியுங்கள். அதாவது, அனைத்து உலாவிகளும் கட்டளையை இயக்கியவுடன் அந்தக் கட்டளை முடிவடைகிறது. இது உலாவிச் செயல்களை ஒத்திசைவாக வைத்திருப்பதால் பயனுள்ளதாக இருக்கிறது, இதனால் தற்போது என்ன நடக்கிறது என்பதைப் புரிந்துகொள்வது எளிதாகிறது.

சில நேரங்களில் ஒன்றைச் சோதிப்பதற்காக ஒவ்வொரு உலாவியிலும் வெவ்வேறு விஷயங்களைச் செய்ய வேண்டியிருக்கும். உதாரணமாக, ஒரு chat பயன்பாட்டைச் சோதிக்க விரும்பினால், ஒரு உலாவி உரைச் செய்தியை அனுப்ப வேண்டும், மற்றொரு உலாவி அதைப் பெறக் காத்திருக்க வேண்டும், பின்னர் அதன் மீது ஒரு assertion இயக்கப்பட வேண்டும்.

WDIO testrunner-ஐப் பயன்படுத்தும்போது, அது உலாவிப் பெயர்களை அவற்றின் instances-உடன் global scope-இல் பதிவு செய்கிறது:

```js
const myChromeBrowser = browser.getInstance('myChromeBrowser')
await myChromeBrowser.$('#message').setValue('Hi, I am Chrome')
await myChromeBrowser.$('#send').click()

// செய்திகள் வரும் வரை காத்திருக்கவும்
await $('.messages').waitForExist()
// செய்திகளில் ஒன்றில் Chrome செய்தி உள்ளதா எனச் சரிபார்க்கவும்
assert.true(
    (
        await $$('.messages').map((m) => m.getText())
    ).includes('Hi, I am Chrome')
)
```

இந்த எடுத்துக்காட்டில், `myChromeBrowser` instance `#send` பொத்தானைக் கிளிக் செய்தவுடன் `myFirefoxBrowser` instance ஒரு செய்திக்காகக் காத்திருக்கத் தொடங்கும்.

பல உலாவிகள் ஒரே விஷயத்தை இணையாகச் செய்ய வேண்டுமா, அல்லது வெவ்வேறு விஷயங்களை ஒருங்கிணைந்து செய்ய வேண்டுமா என்பதைப் பொருட்படுத்தாமல், MultiRemote அவற்றைக் கட்டுப்படுத்துவதை எளிதாகவும் வசதியாகவும் ஆக்குகிறது.

### `$` எதைத் திருப்பி அனுப்புகிறது {#what--returns}

ஒரு multi-remote உலாவியில், `$`, `custom$` மற்றும் `react$` ஒரு `MultiRemoteElement`-ஐத் திருப்பி அனுப்புகின்றன. ஒரு multi-remote element-இல், `shadow$`, `nextElement`, `previousElement` மற்றும் `parentElement` ஆகியவையும் ஒன்றைத் திருப்பி அனுப்புகின்றன. அதன் கட்டளைகள் ஒவ்வொரு instance-இலும் இயங்குகின்றன, மேலும் `getInstance` ஒரு உலாவியின் element-ஐத் தருகிறது.

```js
const host = await $('my-component')
const button = await host.shadow$('button')

await button.click()                                  // ஒவ்வொரு உலாவியிலும் கிளிக் செய்கிறது
await button.getInstance('myChromeBrowser').click()  // Chrome-இல் மட்டும் கிளிக் செய்கிறது
```

### `$$` எதைத் திருப்பி அனுப்புகிறது {#what--returns-1}

ஒரு multi-remote உலாவியில், `$$` ஒரு `MultiRemoteElementArray`-ஐத் திருப்பி அனுப்புகிறது. ஒவ்வொரு உள்ளீடும் அனைத்து instances-ஐயும் ஒரே நேரத்தில் அணுகும் ஒரு `MultiRemoteElement` ஆகும், மேலும் array தானே ஒரு சாதாரண `ElementArray` கொண்டிருக்கும் அதே தகவலைக் கொண்டுள்ளது. `custom$$`, `react$$` மற்றும், ஒரு multi-remote element-இல், `shadow$$` ஆகியவை அதே வகையான பட்டியலைத் திருப்பி அனுப்புகின்றன.

```js
const messages = await $$('.messages')

messages.length      // ஒரு instance கண்டறிந்த அதிகபட்ச element-களின் எண்ணிக்கை
messages[0]          // அனைத்து instances-ஐயும் அணுகும் ஒரு MultiRemoteElement
messages.selector    // '.messages'
messages.foundWith   // '$$'
messages.parent      // இது பெறப்பட்ட multi-remote உலாவி அல்லது element
messages.isMultiRemote // true, எனவே இதை ஒரு சாதாரண ElementArray-இலிருந்து வேறுபடுத்தலாம்

// ஒரு தனி உலாவியில் உள்ளது போலவே, async array உதவிகள் கிடைக்கின்றன
await messages.map((m) => m.getText())
await messages.filter(async (m) => await m.isDisplayed())
```

instances வெவ்வேறு எண்ணிக்கையிலான element-களைக் கண்டறியும்போது, குறைவாகக் கண்டறிந்த instance-க்கு ஒரு உள்ளீட்டில் element இருக்காது. அந்த instance-க்கு, `getInstance()` பிழையை எறிகிறது, மேலும் அந்த உள்ளீட்டின் மீதான கட்டளை தோல்வியடைகிறது. element உள்ள instances-உடன் `select()`-ஐப் பயன்படுத்தவும். முழுப் பட்டியலின் மீதான ஒரு `expect` matcher ஒவ்வொரு instance-ஐயும் அதன் சொந்த element-களுடன் சரிபார்க்கிறது:

```js
// myChromeBrowser 3 செய்திகளைக் கண்டறிகிறது, myFirefoxBrowser 2 செய்திகளைக் கண்டறிகிறது
const messages = await $$('.messages')

messages.length                                       // 3
await messages[2].select('myChromeBrowser').click()  // Chrome-இல் மட்டுமே மூன்றாவது செய்தி உள்ளது
await expect(messages).toBeElementsArrayOfSize(expect.multiRemote({
    myChromeBrowser: 3,
    myFirefoxBrowser: 2
}))
```

:::info

v10-க்கு முன்பு, `WDIO_ENABLE_MULTI_REMOTE_ELEMENT_ARRAY=true` அமைக்கப்படாவிட்டால் இது ஒரு சாதாரண array-ஐத் திருப்பி அனுப்பியது. இப்போது array இயல்புநிலையாக உள்ளது, மேலும் அந்த environment variable அகற்றப்பட்டுள்ளது. Index அணுகல் மாறவில்லை, எனவே `elements[0]`-ஐ மட்டும் படித்த code தொடர்ந்து செயல்படும்.

:::

### mock() எதைத் திருப்பி அனுப்புகிறது {#what-mock-returns}

ஒரு multi-remote உலாவியில், `mock()` ஒரு `MultiRemoteMock`-ஐத் திருப்பி அனுப்புகிறது. இது ஒரு array அல்ல. `respond()`, `restore()`, மற்றும் பிற mock methods ஒவ்வொரு instance-இலும் இயங்குகின்றன. பிடிக்கப்பட்ட requests ஒரு உலாவிக்கான mock-இல் இருக்கும், எனவே அவற்றை `getInstance` மூலம் படிக்கவும்:

```ts
const mock = await browser.mock('*/users/list')

mock.instances // ['myChromeBrowser', 'myFirefoxBrowser']
mock.respond([{ id: 1 }])

const chromeCalls = mock.getInstance('myChromeBrowser').calls
const firefoxCalls = mock.getInstance('myFirefoxBrowser').calls
```

`examples/bidi/multiremote-mock.js` இதை இரண்டு headless Chrome அமர்வுகளுக்கு எதிராக இயக்குகிறது.

`instances` mocks உருவாக்கப்பட்ட வரிசையைப் பின்பற்றுகிறது. `select()`-க்குப் பிறகு, அந்த வரிசை `browser.instances`-இலிருந்து வேறுபடலாம்:

```ts
const selected = await browser.select('myFirefoxBrowser', 'myChromeBrowser').mock('*/users/list')

selected.instances // ['myFirefoxBrowser', 'myChromeBrowser']
selected.getInstance('myChromeBrowser') // வரிசை எதுவாக இருந்தாலும், Chrome mock
```

`name` ஆனது `instances`-இல் இல்லாதபோது `getInstance` `Multi-remote object has no instance named "<name>"` என்ற பிழையை எறிகிறது.

ஒரு உலாவியை மட்டும் mock செய்ய, அந்த instance-இல் `mock()`-ஐ அழைக்கவும்:

```ts
const chromeOnly = await browser.getInstance('myChromeBrowser').mock('*/users/list')
```

## browser object மூலம் strings பயன்படுத்தி உலாவி instances-ஐ அணுகுதல் {#accessing-browser-instances-using-strings-via-the-browser-object}
உலாவி instance-ஐ அவற்றின் global மாறிகள் (எ.கா. `myChromeBrowser`, `myFirefoxBrowser`) மூலம் அணுகுவதுடன், `browser` object மூலமாகவும் அணுகலாம், எ.கா. `browser["myChromeBrowser"]` அல்லது `browser["myFirefoxBrowser"]`. உங்கள் அனைத்து instances-இன் பட்டியலையும் `browser.instances` மூலம் பெறலாம். எந்த உலாவியிலும் செய்யக்கூடிய மீண்டும் பயன்படுத்தக்கூடிய சோதனைப் படிகளை எழுதும்போது இது குறிப்பாகப் பயனுள்ளதாக இருக்கும், எ.கா.:

wdio.conf.js:
```js
    capabilities: {
        userA: {
            capabilities: {
                browserName: 'chrome'
            }
        },
        userB: {
            capabilities: {
                browserName: 'chrome'
            }
        }
    }
```

Cucumber கோப்பு:
    ```feature
    When User A types a message into the chat
    ```

Step definition கோப்பு:
```js
When(/^User (.) types a message into the chat/, async (userId) => {
    await browser.getInstance(`user${userId}`).$('#message').setValue('Hi, I am Chrome')
    await browser.getInstance(`user${userId}`).$('#send').click()
})
```

## Assertions {#assertions}

`expect` matchers multi-remote உலாவிகள், element-கள் மற்றும் mocks-ஐ ஆதரிக்கின்றன. இயல்பாக, ஒவ்வொரு instance-உம் எதிர்பார்க்கப்படும் மதிப்புடன் பொருந்த வேண்டும்:

```js
import { multiRemoteBrowser, expect } from '@wdio/globals'

await expect(multiRemoteBrowser).toHaveTitle('My App')
await expect(multiRemoteBrowser.$('h1')).toHaveText('Welcome')
```

ஒவ்வொரு instance-க்கும் வெவ்வேறு மதிப்பை எதிர்பார்க்க, ஒவ்வொரு instance பெயருக்கும் ஒரு மதிப்புடன் `expect.multiRemote()`-ஐப் பயன்படுத்தவும்:

```js
import { multiRemoteBrowser, expect } from '@wdio/globals'

await expect(multiRemoteBrowser).toHaveTitle(expect.multiRemote({
    myChromeBrowser: 'My App',
    myFirefoxBrowser: expect.stringContaining('App')
}))
```

ஆதரிக்கப்படும் அனைத்து matchers மற்றும் தேவையான உள்ளமைவுக்கு, [expect-webdriverio multi-remote வழிகாட்டியைப்](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/MultiRemote.md) பார்க்கவும்.

## ஒரு instance-ஐ அணுகுதல் {#accessing-one-instance}

Instance பெயர்கள் multi-remote உலாவியின் அல்லது multi-remote element-இன் properties அல்ல. `browser.myChromeBrowser` மற்றும் `elem.myChromeDriver` அமைக்கப்படுவதில்லை. `getInstance` மூலம் அமர்வைக் கேட்கவும், அல்லது `select` மூலம் multi-remote object-ஐச் சுருக்கவும்:

```ts
const myChromeBrowser = browser.getInstance('myChromeBrowser')
await myChromeBrowser?.$$('button')

const myChromeElement = (await browser.$('button')).getInstance('myChromeBrowser')
await myChromeElement.click()

await browser.select('myChromeBrowser').url('https://webdriver.io')
```

`injectGlobals` இயக்கத்தில் விடப்பட்டிருக்கும்போது, testrunner இன்னும் ஒவ்வொரு instance பெயரையும் அதன் சொந்த global-ஆக ஒதுக்குகிறது, எனவே ஒரு சோதனை `browser` வழியாகச் செல்லாமலேயே `myChromeBrowser.$('button')`-ஐ அழைக்கலாம். அந்த global என்பது `getInstance`-இலிருந்து பெறப்படும் தனி அமர்வு ஆகும், multi-remote object-இல் உள்ள ஒரு புலம் அல்ல.