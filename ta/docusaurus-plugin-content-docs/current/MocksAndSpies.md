---
id: mocksandspies
title: கோரிக்கை மாக்குகள் மற்றும் ஸ்பைகள்
description: "browser.mock மூலம் உங்கள் சோதனைகளில் நெட்வொர்க் கோரிக்கைகள் மற்றும் பதில்களை மாக் செய்யுங்கள், கோரிக்கைகளை நிறுத்துங்கள் மற்றும் ஸ்பைகள் மூலம் அழைப்புகளை ஆய்வு செய்யுங்கள்."
---

WebdriverIO நெட்வொர்க் பதில்களை மாற்றுவதற்கான உள்ளமைக்கப்பட்ட ஆதரவுடன் வருகிறது. இது உங்கள் பேக்எண்ட் அல்லது மாக் சர்வரை அமைக்காமலேயே உங்கள் ஃப்ரண்ட்எண்ட் பயன்பாட்டைச் சோதிப்பதில் கவனம் செலுத்த உதவுகிறது. உங்கள் சோதனையில் REST API கோரிக்கைகள் போன்ற வலை வளங்களுக்கான தனிப்பயன் பதில்களை வரையறுத்து, அவற்றை இயக்கநிலையில் மாற்றலாம்.

:::info

`mock` கட்டளையைப் பயன்படுத்த WebDriver Bidi ஆதரவு தேவை என்பதை நினைவில் கொள்ளுங்கள். Chromium அடிப்படையிலான உலாவியில் அல்லது Firefox-இல் உள்ளூரில் சோதனைகளை இயக்கும்போதும், Selenium Grid v4 அல்லது அதற்கு மேற்பட்ட பதிப்பைப் பயன்படுத்தும்போதும் பொதுவாக இந்த ஆதரவு இருக்கும். நீங்கள் கிளவுடில் சோதனைகளை இயக்கினால், உங்கள் கிளவுட் வழங்குநர் WebDriver Bidi-ஐ ஆதரிக்கிறாரா என்பதை உறுதிப்படுத்திக் கொள்ளுங்கள்.

:::

## மாக் ஒன்றை உருவாக்குதல் {#creating-a-mock}

எந்தப் பதில்களையும் மாற்றுவதற்கு முன், முதலில் ஒரு மாக்கை வரையறுக்க வேண்டும். இந்த மாக் வள url மூலம் விவரிக்கப்படுகிறது, மேலும் [கோரிக்கை முறை](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods) அல்லது [headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers) மூலம் வடிகட்டலாம். வளம் ஒரு [`URLPattern`](https://developer.mozilla.org/en-US/docs/Web/API/URLPattern) மூலம் பொருத்தப்படுகிறது, இதில் `*` எந்த எழுத்து வரிசையுடனும் பொருந்தும். protocol இல்லாத url கோரிக்கையின் path-உடன் மட்டுமே பொருத்தப்படுகிறது, எனவே `*/users/list` எந்த origin-இலும் அந்த path-உடன் பொருந்தும்:

```js
// "/users/list" என்று முடியும் அனைத்து வளங்களையும் மாக் செய்யவும்
const userListMock = await browser.mock('*/users/list')

// அல்லது headers அல்லது status code மூலம் வளங்களை வடிகட்டி மாக்கைக்
// குறிப்பிடலாம், json வளங்களுக்கான வெற்றிகரமான கோரிக்கைகளை மட்டும் மாக் செய்யவும்
const strictMock = await browser.mock('*', {
    // அனைத்து json பதில்களையும் மாக் செய்யவும்
    requestHeaders: { 'Content-Type': 'application/json' },
    // வெற்றிகரமாக இருந்தவை
    statusCode: 200
})

// string-க்குப் பதிலாக ஒரு `URLPattern`-ஐயும் அனுப்பலாம்; polyfill
// இயல்பான URLPattern ஆதரவு இல்லாத runtime-களிலும் வேலை செய்யும்
import { URLPattern } from 'urlpattern-polyfill'
const patternMock = await browser.mock(new URLPattern({ pathname: '/users/list' }))
```

:::info

ஒற்றை `*` `/` உட்பட எந்த எழுத்துகளுடனும் பொருந்தும். ஒரு string pattern-இல், WebdriverIO `**`-ஐ `*` ஆக மாற்றுகிறது, எனவே `'**/api/**'` என்பது `'*/api/*'`-க்குச் சமம்.

அதே URL pattern மற்றும் அதே வடிகட்டி விருப்பங்களைக் கொண்ட இரண்டாவது மாக் முதல் மாக்கை மாற்றிவிடும்: WebdriverIO முதல் மாக்கை restore செய்கிறது, எனவே அது இனி கோரிக்கைகளை மாற்றாது அல்லது அழைப்புகளைப் பதிவு செய்யாது. இரண்டு மாக்குகளையும் வைத்திருக்க, அவற்றுக்கு வெவ்வேறு வடிகட்டி விருப்பங்களைக் கொடுங்கள். எடுத்துக்காட்டாக, `'**/users'` மற்றும் `'*/users'` ஆகிய strings ஒரே மாக் ஆகும், அதேசமயம் `'*/users'` மற்றும் `{ method: 'POST' }` உடன் கூடிய `'*/users'` இரண்டு மாக்குகள் ஆகும்.

:::

:::warning

WebdriverIO ஒரு `URLPattern` object-ஐ மாற்றுவதில்லை. ஒரு object-இல், ஒற்றை `*`-ஐப் பயன்படுத்துங்கள்: `{ pathname: '**/api/**' }` போன்ற நிலையான உரைக்கு முன் மீண்டும் மீண்டும் வரும் wildcards, பொருந்தாத நீண்ட URL-இல் பொருத்தத்தை மிகவும் மெதுவாக்கி, சோதனையை முடக்கிவிடக்கூடும். [issue #13548](https://github.com/webdriverio/webdriverio/issues/13548)-ஐப் பார்க்கவும்.

component சோதனைகளில், runner போக்குவரத்தை intercept-க்கு வெளியே வைத்திருக்க நிலையான protocol மற்றும் hostname-ஐப் பயன்படுத்துங்கள்; [component testing request mocks](/docs/component-testing/mocking#requests)-ஐப் பார்க்கவும்.

:::

## தனிப்பயன் பதில்களைக் குறிப்பிடுதல் {#specifying-custom-responses}

ஒரு மாக்கை வரையறுத்தவுடன், அதற்கான தனிப்பயன் பதில்களை வரையறுக்கலாம். அந்தத் தனிப்பயன் பதில்கள் JSON-ஐப் பதிலளிக்க ஒரு object ஆகவோ, தனிப்பயன் fixture-உடன் பதிலளிக்க ஒரு உள்ளூர் கோப்பாகவோ, அல்லது இணையத்திலிருந்து ஒரு வளத்தைக் கொண்டு பதிலை மாற்ற ஒரு வலை வளமாகவோ இருக்கலாம்.

### API கோரிக்கைகளை மாக் செய்தல் {#mocking-api-requests}

JSON பதிலை எதிர்பார்க்கும் API கோரிக்கைகளை மாக் செய்ய, நீங்கள் திருப்பியனுப்ப விரும்பும் ஏதேனும் ஒரு object-உடன் மாக் object-இல் `respond`-ஐ அழைத்தால் போதும், எ.கா.:

```js
const mock = await browser.mock('https://todo-backend-express-knex.herokuapp.com/')

mock.respond([{
    title: 'Injected (non) completed Todo',
    order: null,
    completed: false
}, {
    title: 'Injected completed Todo',
    order: null,
    completed: true
}], {
    headers: {
        'Access-Control-Allow-Origin': '*'
    },
    fetchResponse: false
})

await browser.url('https://todobackend.com/client/index.html?https://todo-backend-express-knex.herokuapp.com/')

await $('#todo-list li').waitForExist()
console.log(await $$('#todo-list li').map(el => el.getText()))
// வெளியீடு: "[ 'Injected (non) completed Todo', 'Injected completed Todo' ]"
```

பின்வருமாறு சில மாக் பதில் அளவுருக்களை அனுப்புவதன் மூலம் பதில் headers மற்றும் status code-ஐயும் மாற்றலாம்:

```js
mock.respond({ ... }, {
    // status code 404 உடன் பதிலளிக்கவும்
    statusCode: 404,
    // பதில் headers-ஐப் பின்வரும் headers உடன் இணைக்கவும்
    headers: { 'x-custom-header': 'foobar' }
})
```

மாக் பேக்எண்டை அழைக்கவே கூடாது என்று நீங்கள் விரும்பினால், `fetchResponse` flag-க்கு `false`-ஐ அனுப்பலாம்.

```js
mock.respond({ ... }, {
    // உண்மையான பேக்எண்டை அழைக்க வேண்டாம்
    fetchResponse: false
})
```

`fetchResponse: false` பேக்எண்டை ஒருபோதும் அழைக்காது. `statusCode` அல்லது `responseHeaders` வடிகட்டியுடன் உருவாக்கப்பட்ட மாக் பொருந்துகிறதா என்பதைத் தீர்மானிக்க அந்தப் பதில் தேவை, எனவே நீங்கள் அவற்றை இணைத்தால் `respond()` மற்றும் `respondOnce()` பிழையை எழுப்பும். பதில் வடிகட்டியை நீக்குங்கள், அல்லது மாக் பேக்எண்ட் பதிலைப் படித்து பின்னர் அதை மாற்றும் வகையில் `fetchResponse`-ஐ அமைக்காமல் விடுங்கள்.

தனிப்பயன் பதில்களை fixture கோப்புகளில் சேமிக்கப் பரிந்துரைக்கப்படுகிறது, இதனால் அவற்றை உங்கள் சோதனையில் பின்வருமாறு எளிதாக require செய்யலாம்:

```js
import responseFixture from './__fixtures__/apiResponse.json' with { type: 'json' }
mock.respond(responseFixture)
```

### உரை வளங்களை மாக் செய்தல் {#mocking-text-resources}

JavaScript, CSS கோப்புகள் அல்லது பிற உரை அடிப்படையிலான வளங்களை மாற்ற விரும்பினால், ஒரு கோப்பு path-ஐ அனுப்பினால் போதும், WebdriverIO அசல் வளத்தை அதைக் கொண்டு மாற்றும், எ.கா.:

```js
const scriptMock = await browser.mock('*/script.min.js')
scriptMock.respond('./tests/fixtures/script.js')

// அல்லது உங்கள் தனிப்பயன் JS உடன் பதிலளிக்கவும்
scriptMock.respond('alert("I am a mocked resource")')
```

### வலை வளங்களைத் திசைதிருப்புதல் {#redirect-web-resources}

நீங்கள் விரும்பும் பதில் ஏற்கனவே வலையில் hosted செய்யப்பட்டிருந்தால், ஒரு வலை வளத்தை மற்றொரு வலை வளத்தைக் கொண்டு மாற்றலாம். இது தனிப்பட்ட பக்க வளங்களுடனும் ஒரு வலைப்பக்கத்துடனும் வேலை செய்யும், எ.கா.:

```js
const pageMock = await browser.mock('https://google.com/')
await pageMock.respond('https://webdriver.io')
await browser.url('https://google.com')
console.log(await browser.getTitle()) // "WebdriverIO · Next-gen browser and mobile automation test framework for Node.js" என்பதைத் திருப்பியனுப்பும்
```

### இயக்கநிலை பதில்கள் {#dynamic-responses}

உங்கள் மாக் பதில் அசல் வளப் பதிலைச் சார்ந்திருந்தால், அசல் பதிலை அளவுருவாகப் பெற்று, திருப்பியனுப்பும் மதிப்பின் அடிப்படையில் மாக்கை அமைக்கும் ஒரு function-ஐ அனுப்புவதன் மூலம் வளத்தை இயக்கநிலையில் மாற்றலாம், எ.கா.:

```js
const mock = await browser.mock('https://todo-backend-express-knex.herokuapp.com/', {
    method: 'get'
})

mock.respond((req) => {
    // todo உள்ளடக்கத்தை அவற்றின் பட்டியல் எண்ணைக் கொண்டு மாற்றவும்
    return req.body.map((item, i) => ({ ...item, title: i }))
})

await browser.url('https://todobackend.com/client/index.html?https://todo-backend-express-knex.herokuapp.com/')

await $('#todo-list li').waitForExist()
console.log(await $$('#todo-list li label').map((el) => el.getText()))
// திருப்பியனுப்புவது
// [
//   '0',  '1',  '2',  '19', '20',
//   '21', '3',  '4',  '5',  '6',
//   '7',  '8',  '9',  '10', '11',
//   '12', '13', '14', '15', '16',
//   '17', '18', '22'
// ]
```

## மாக்குகளை நிறுத்துதல் {#aborting-mocks}

தனிப்பயன் பதிலைத் திருப்பியனுப்புவதற்குப் பதிலாக, பின்வரும் HTTP பிழைகளில் ஒன்றைக் கொண்டு கோரிக்கையை நிறுத்தலாம்:

- Failed
- Aborted
- TimedOut
- AccessDenied
- ConnectionClosed
- ConnectionReset
- ConnectionRefused
- ConnectionAborted
- ConnectionFailed
- NameNotResolved
- InternetDisconnected
- AddressUnreachable
- BlockedByClient
- BlockedByResponse

உங்கள் செயல்பாட்டுச் சோதனையில் எதிர்மறையான தாக்கத்தை ஏற்படுத்தும் மூன்றாம் தரப்பு script-ஐ உங்கள் பக்கத்திலிருந்து தடுக்க விரும்பினால் இது மிகவும் பயனுள்ளதாக இருக்கும். `abort` அல்லது `abortOnce`-ஐ அழைப்பதன் மூலம் ஒரு மாக்கை நிறுத்தலாம், எ.கா.:

```js
const mock = await browser.mock('https://www.google-analytics.com/*')
mock.abort('Failed')
```

## ஸ்பைகள் {#spies}

ஒவ்வொரு மாக்கும் தானாகவே ஒரு ஸ்பை ஆகும், அது உலாவி அந்த வளத்திற்குச் செய்த கோரிக்கைகளின் எண்ணிக்கையைக் கணக்கிடுகிறது. மாக்கிற்கு தனிப்பயன் பதில் அல்லது நிறுத்தக் காரணத்தைப் பயன்படுத்தாவிட்டால், நீங்கள் வழக்கமாகப் பெறும் இயல்புநிலை பதிலுடன் அது தொடரும். இது உலாவி எத்தனை முறை கோரிக்கையைச் செய்தது என்பதைச் சரிபார்க்க உதவுகிறது, எ.கா. ஒரு குறிப்பிட்ட API endpoint-க்கு.

```js
const mock = await browser.mock('*/user', { method: 'post' })
console.log(mock.calls.length) // 0 என்பதைத் திருப்பியனுப்பும்

// பயனரைப் பதிவு செய்யவும்
await $('#username').setValue('randomUser')
await $('password').setValue('password123')
await $('password_repeat').setValue('password123')
await $('button[type="submit"]').click()

// API கோரிக்கை செய்யப்பட்டதா எனச் சரிபார்க்கவும்
expect(mock.calls.length).toBe(1)

// பதிலை உறுதிப்படுத்தவும்
expect(mock.calls[0].body).toEqual({ success: true })
```

பொருந்தும் கோரிக்கை பதிலளிக்கும் வரை காத்திருக்க வேண்டுமெனில், `mock.waitForResponse(options)`-ஐப் பயன்படுத்துங்கள். API குறிப்பைப் பார்க்கவும்: [waitForResponse](/docs/api/mock/waitForResponse).

## Multi-remote {#multi-remote}

ஒரு [multi-remote](/docs/multiremote) உலாவியில், `mock()` ஒரு `Mock`-க்குப் பதிலாக `MultiRemoteMock`-ஐத் திருப்பியனுப்புகிறது. `respond()` மற்றும் `restore()` போன்ற methods ஒவ்வொரு instance-இலும் இயங்கும். ஒவ்வொரு instance-க்கும் பொருந்தும் பதில் கிடைக்கும் வரை `waitForResponse()` காத்திருக்கும். பிடிக்கப்பட்ட கோரிக்கைகள் அந்த உலாவிக்கான மாக்கிலேயே இருக்கும்:

```ts
const mock = await browser.mock('*/user', { method: 'post' })
mock.respond({ success: true })

// ஒவ்வொரு session-உம் கோரிக்கையை அனுப்பும் வகையில் ஒவ்வொரு உலாவியிலும் ஒரு பயனரைப் பதிவு செய்யவும்
await browser.$('#username').setValue('randomUser')
await browser.$('#password').setValue('password123')
await browser.$('#password_repeat').setValue('password123')
await browser.$('button[type="submit"]').click()

await mock.waitForResponse()

expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
expect(mock.getInstance('myFirefoxBrowser').calls).toHaveLength(1)
```

`mock.instances` அந்தப் பெயர்களை மாக்குகள் உருவாக்கப்பட்ட வரிசையில் பட்டியலிடுகிறது. பெயர் அந்தப் பட்டியலில் இல்லாதபோது `getInstance` `Multi-remote object has no instance named "<name>"` என்ற பிழையை எழுப்பும். `browser.select('myFirefoxBrowser', 'myChromeBrowser')`-இலிருந்து உருவாக்கப்பட்ட மாக் Firefox-ஐ முதலில் பட்டியலிடுகிறது, இது `browser.instances`-இலிருந்து வேறுபடலாம்.

ஒரு உலாவியை மட்டும் stub செய்ய, அந்த instance-இல் `mock()`-ஐ அழைக்கவும்:

```ts
const chromeOnly = await browser.getInstance('myChromeBrowser').mock('*/user')
```