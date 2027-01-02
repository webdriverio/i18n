---
id: timeouts
title: நேர வரம்புகள்
description: "சோதனைகளை நம்பகமானதாக வைத்திருக்க WebDriver அமர்வு நேர வரம்புகள், WebdriverIO waitfor நேர வரம்புகள் மற்றும் சோதனை framework நேர வரம்புகளை உள்ளமைக்கவும்."
---

WebdriverIO-வில் உள்ள ஒவ்வொரு கட்டளையும் ஒரு ஒத்திசைவற்ற (asynchronous) செயல்பாடாகும். Selenium சர்வருக்கு (அல்லது [Sauce Labs](https://saucelabs.com) போன்ற கிளவுட் சேவைக்கு) ஒரு கோரிக்கை அனுப்பப்படுகிறது, மேலும் செயல் முடிந்த பிறகு அல்லது தோல்வியடைந்த பிறகு அதன் பதிலில் முடிவு இருக்கும்.

எனவே, முழு சோதனை செயல்முறையிலும் நேரம் ஒரு முக்கியமான அங்கமாகும். ஒரு குறிப்பிட்ட செயல் வேறொரு செயலின் நிலையைச் சார்ந்திருக்கும்போது, அவை சரியான வரிசையில் இயக்கப்படுவதை நீங்கள் உறுதிசெய்ய வேண்டும். இந்தச் சிக்கல்களைக் கையாளும்போது நேர வரம்புகள் முக்கிய பங்கு வகிக்கின்றன.

<LiteYouTubeEmbed
    id="5oI37h4qxEw"
    title="Timeouts"
/>

## WebDriver நேர வரம்புகள் {#webdriver-timeouts}

### அமர்வு ஸ்கிரிப்ட் நேர வரம்பு {#session-script-timeout}

ஒரு அமர்வுக்கு ஒரு தொடர்புடைய அமர்வு ஸ்கிரிப்ட் நேர வரம்பு உள்ளது, இது ஒத்திசைவற்ற ஸ்கிரிப்ட்கள் இயங்குவதற்குக் காத்திருக்க வேண்டிய நேரத்தைக் குறிப்பிடுகிறது. வேறுவிதமாகக் குறிப்பிடப்படாவிட்டால், இது 30 வினாடிகள் ஆகும். இந்த நேர வரம்பை நீங்கள் இவ்வாறு அமைக்கலாம்:

```js
await browser.setTimeout({ 'script': 60000 })
await browser.execute(async () => {
    console.log('this should not fail')
    await new Promise((resolve) => setTimeout(resolve, 59000))
})
```

### அமர்வு பக்க ஏற்ற நேர வரம்பு {#session-page-load-timeout}

ஒரு அமர்வுக்கு ஒரு தொடர்புடைய அமர்வு பக்க ஏற்ற நேர வரம்பு உள்ளது, இது பக்கம் ஏற்றப்படுவது முடிவடையக் காத்திருக்க வேண்டிய நேரத்தைக் குறிப்பிடுகிறது. வேறுவிதமாகக் குறிப்பிடப்படாவிட்டால், இது 300,000 மில்லிவினாடிகள் ஆகும்.

இந்த நேர வரம்பை நீங்கள் இவ்வாறு அமைக்கலாம்:

```js
await browser.setTimeout({ 'pageLoad': 10000 })
```

> `pageLoad` என்பது WebDriver [timeouts](https://www.w3.org/TR/webdriver/#set-timeouts) பெயராகும். WebdriverIO v10 அந்த key-ஐ மட்டுமே ஏற்றுக்கொள்கிறது.

### அமர்வு மறைமுக காத்திருப்பு நேர வரம்பு {#session-implicit-wait-timeout}

ஒரு அமர்வுக்கு ஒரு தொடர்புடைய அமர்வு மறைமுக காத்திருப்பு (implicit wait) நேர வரம்பு உள்ளது. [`findElement`](/docs/api/webdriver#findelement) அல்லது [`findElements`](/docs/api/webdriver#findelements) கட்டளைகளைப் பயன்படுத்தி (WDIO testrunner உடன் அல்லது இல்லாமல் WebdriverIO-வை இயக்கும்போது முறையே [`$`](/docs/api/browser/$) அல்லது [`$$`](/docs/api/browser/$$)) elements-ஐக் கண்டறியும்போது, மறைமுக element இருப்பிட உத்திக்காகக் காத்திருக்க வேண்டிய நேரத்தை இது குறிப்பிடுகிறது. வேறுவிதமாகக் குறிப்பிடப்படாவிட்டால், இது 0 மில்லிவினாடிகள் ஆகும்.

இந்த நேர வரம்பை நீங்கள் இவ்வாறு அமைக்கலாம்:

```js
await browser.setTimeout({ 'implicit': 5000 })
```

## WebdriverIO தொடர்பான நேர வரம்புகள் {#webdriverio-related-timeouts}

### `WaitFor*` நேர வரம்பு {#waitfor-timeout}

Elements ஒரு குறிப்பிட்ட நிலையை (எ.கா. enabled, visible, existing) அடையும் வரை காத்திருக்க WebdriverIO பல கட்டளைகளை வழங்குகிறது. இந்தக் கட்டளைகள் ஒரு selector argument மற்றும் ஒரு timeout எண்ணை எடுத்துக்கொள்கின்றன, இது அந்த element அந்த நிலையை அடையும் வரை instance எவ்வளவு நேரம் காத்திருக்க வேண்டும் என்பதைத் தீர்மானிக்கிறது. `waitforTimeout` விருப்பம் அனைத்து `waitFor*` கட்டளைகளுக்கும் உலகளாவிய நேர வரம்பை அமைக்க உங்களை அனுமதிக்கிறது, எனவே அதே நேர வரம்பை மீண்டும் மீண்டும் அமைக்க வேண்டியதில்லை. _(சிறிய எழுத்து `f`-ஐக் கவனியுங்கள்!)_

```js
// wdio.conf.js
export const config = {
    // ...
    waitforTimeout: 5000,
    // ...
}
```

உங்கள் சோதனைகளில், இப்போது நீங்கள் இதைச் செய்யலாம்:

```js
const myElem = await $('#myElem')
await myElem.waitForDisplayed()

// தேவைப்பட்டால் இயல்புநிலை நேர வரம்பையும் மேலெழுதலாம்
await myElem.waitForDisplayed({ timeout: 10000 })
```

### பக்கம் அகற்றிய ஒரு element {#an-element-that-the-page-removed}

பக்கம் ஒரு element-ஐ அகற்றும்போது அல்லது மீண்டும் render செய்யும்போது, WebdriverIO அதன் selector மூலம் அதை மீண்டும் கண்டறிந்து `waitforTimeout` வரை காத்திருக்கிறது. அது இருந்தால், கட்டளை அதன் மீது இயங்கும். இல்லையென்றால், கட்டளை பின்வருவனவற்றுடன் தோல்வியடையும்:

- `message`: `Can't call <command> on element with selector "<selector>" because element wasn't found` (ஒரு `$$()` உருப்படி: `… "<selector>" at index <n> …`; அகற்றப்பட்ட parent: செய்தி parent பற்றியதாக இருக்கும்)
- `cause`: driver-இன் stale element reference பிழை

`waitUntil` மற்றும் `waitForEnabled` அவற்றின் சொந்தப் பிழையுடன் தோல்வியடைகின்றன, அதில் இந்தப் பிழை `cause` ஆக இருக்கும். அகற்றப்பட்ட element-இன் `isDisplayed` மற்றும் `isExisting` காத்திருக்காது: அவை `false` தருகின்றன. அகற்றப்பட்ட parent-இன் child-க்கு, அவை காத்திருந்து இந்தப் பிழையுடன் தோல்வியடைகின்றன.

```ts title="test/specs/removed.e2e.ts"
import { $, browser, expect } from '@wdio/globals'

describe('a removed element', () => {
    it('gives the error of an element that was not found again', async () => {
        await browser.url('https://webdriver.io')
        const title = await $('h1')
        await browser.execute(() => document.querySelectorAll('h1').forEach((h1) => h1.remove()))

        const error = await title.getText().then(() => null, (err: Error) => err)
        expect(error?.message).toContain('because element wasn\'t found')
    })
})
```

## Framework தொடர்பான நேர வரம்புகள் {#framework-related-timeouts}

WebdriverIO உடன் நீங்கள் பயன்படுத்தும் சோதனை framework நேர வரம்புகளைக் கையாள வேண்டும், குறிப்பாக எல்லாமே ஒத்திசைவற்றதாக இருப்பதால். ஏதேனும் தவறு நடந்தால் சோதனை செயல்முறை சிக்கிக்கொள்ளாமல் இருப்பதை இது உறுதிசெய்கிறது.

இயல்பாக, நேர வரம்பு 10 வினாடிகள் ஆகும், அதாவது ஒரு தனிச் சோதனை அதைவிட அதிக நேரம் எடுக்கக்கூடாது.

Mocha-வில் ஒரு தனிச் சோதனை இவ்வாறு இருக்கும்:

```js
it('should login into the application', async () => {
    await browser.url('/login')

    const form = await $('form')
    const username = await $('#username')
    const password = await $('#password')

    await username.setValue('userXY')
    await password.setValue('******')
    await form.submit()

    expect(await browser.getTitle()).to.be.equal('Admin Area')
})
```

Cucumber-இல், நேர வரம்பு ஒரு தனி step definition-க்குப் பொருந்தும். இருப்பினும், உங்கள் சோதனை இயல்புநிலை மதிப்பைவிட அதிக நேரம் எடுப்பதால் நேர வரம்பை அதிகரிக்க விரும்பினால், அதை framework விருப்பங்களில் அமைக்க வேண்டும்.

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
    {label: 'Cucumber', value: 'cucumber'}
  ]
}>
<TabItem value="mocha">

```js
// wdio.conf.js
export const config = {
    // ...
    framework: 'mocha',
    mochaOpts: {
        timeout: 20000
    },
    // ...
}
```

</TabItem>
<TabItem value="jasmine">

```js
// wdio.conf.js
export const config = {
    // ...
    framework: 'jasmine',
    jasmineOpts: {
        defaultTimeoutInterval: 20000
    },
    // ...
}
```

</TabItem>
<TabItem value="cucumber">

```js
// wdio.conf.js
export const config = {
    // ...
    framework: 'cucumber',
    cucumberOpts: {
        timeout: 20000
    },
    // ...
}
```

</TabItem>
</Tabs>

### Mocha நேர வரம்புகள் மற்றும் WebdriverIO hooks {#mocha-timeouts-and-the-webdriverio-hooks}

ஒரு Mocha சோதனை அல்லது hook `this.timeout(ms)` மூலம் தனது சொந்த நேர வரம்பை மாற்றலாம். `this`-ஐப் பெற, arrow function அல்ல, ஒரு `function`-ஐப் பயன்படுத்தவும். WebdriverIO இந்த மாற்றத்தைப் பின்பற்றுகிறது, நேர வரம்பை முடக்கும் `this.timeout(0)`-ஐயும் கூட. `mochaOpts.parallelMode` உடன், `mochaOpts.timeout` மட்டுமே பொருந்தும்: ஒரு சோதனை அல்லது hook-இல் உள்ள `this.timeout()` பிழையை எறிகிறது, மேலும் ஒரு suite-இன் அல்லது `it(...).timeout()`-இன் நேர வரம்பு ஒரு எச்சரிக்கையுடன் புறக்கணிக்கப்படுகிறது. [ஒரு Spec கோப்பில் இணையான சோதனைகள்](./ParallelTests.md#hooks-and-timeouts) என்பதைப் பார்க்கவும்.

Mocha hook-க்கு முன்பே டைமரைத் தொடங்குவதால், ஒரு சோதனையின் நேர வரம்பில் அதன் `beforeTest` hook-இன் நேரமும் அடங்கும். WebdriverIO-வின் [retry விருப்பத்துடன்](./Retry.md#rerun-single-tests-in-jasmine-or-mocha), ஒரு சோதனையின் அனைத்து முயற்சிகளும் ஒரே நேர வரம்பைப் பகிர்ந்துகொள்கின்றன.

ஒரு சோதனை அல்லது hook நேர வரம்பை மீறும்போது, Mocha அடுத்த சோதனையைத் தொடங்குவதற்கு முன் WebdriverIO `afterTest` (அல்லது `afterHook`)-ஐ இயக்குகிறது, இதனால் அந்த hook அடுத்த சோதனையின் அதே நேரத்தில் இயங்க முடியாது. Mocha இந்த hooks-க்காக சோதனையின் மேலும் ஒரு நேர வரம்பு வரை காத்திருக்கிறது.