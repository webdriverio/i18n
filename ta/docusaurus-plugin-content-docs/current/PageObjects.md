---
id: pageobjects
title: பக்க பொருள் முறை (Page Object Pattern)
description: "தேர்வுக்குறிகள் (selectors) மற்றும் பக்கத்திற்குரிய செயல்களை மீண்டும் பயன்படுத்தக்கூடிய பக்க வகுப்புகளுக்கு நகர்த்துவதன் மூலம் page object pattern கொண்டு உங்கள் சோதனைகளை கட்டமைக்கவும், மேலும் அவற்றை Vitest சோதனைகளுக்கு fixtures ஆக வழங்கவும்."
---

WebdriverIO-வின் பதிப்பு 5, Page Object Pattern ஆதரவைக் கருத்தில் கொண்டு வடிவமைக்கப்பட்டது. "கூறுகள் முதல்தர குடிமக்கள்" (elements as first class citizens) என்ற கொள்கையை அறிமுகப்படுத்தியதன் மூலம், இந்த முறையைப் பயன்படுத்தி பெரிய சோதனைத் தொகுப்புகளை உருவாக்குவது இப்போது சாத்தியமாகிறது.

பக்க பொருள்களை (page objects) உருவாக்க கூடுதல் தொகுப்புகள் எதுவும் தேவையில்லை. தெளிவான, நவீன வகுப்புகள் (classes) நமக்குத் தேவையான அனைத்து அம்சங்களையும் வழங்குகின்றன:

- பக்க பொருள்களுக்கு இடையிலான மரபுரிமை (inheritance)
- கூறுகளின் தாமதமான ஏற்றுதல் (lazy loading)
- முறைகள் மற்றும் செயல்களின் உறையிடல் (encapsulation)

பக்க பொருள்களைப் பயன்படுத்துவதன் நோக்கம், எந்தவொரு பக்கத் தகவலையும் உண்மையான சோதனைகளிலிருந்து பிரித்து வைப்பதாகும். ஒரு குறிப்பிட்ட பக்கத்திற்கு மட்டுமே உரிய அனைத்து தேர்வுக்குறிகள் அல்லது குறிப்பிட்ட வழிமுறைகளை ஒரு பக்க பொருளில் சேமித்து வைப்பது சிறந்தது, இதனால் உங்கள் பக்கத்தை முழுமையாக மறுவடிவமைத்த பிறகும் உங்கள் சோதனையை இயக்க முடியும்.

## ஒரு பக்க பொருளை உருவாக்குதல் {#making-a-page-object}

முதலில், `Page.js` என்று நாம் அழைக்கும் ஒரு முதன்மை பக்க பொருள் நமக்குத் தேவை. இது அனைத்து பக்க பொருள்களும் மரபுரிமையாகப் பெறும் பொதுவான தேர்வுக்குறிகள் அல்லது முறைகளைக் கொண்டிருக்கும்.

```js
// Page.js
export default class Page {
    constructor() {
        this.title = 'My Page'
    }

    async open (path) {
        await browser.url(path)
    }
}
```

நாம் எப்போதும் ஒரு பக்க பொருளின் instance-ஐ `export` செய்வோம், அந்த instance-ஐ சோதனையில் ஒருபோதும் உருவாக்க மாட்டோம். நாம் end-to-end சோதனைகளை எழுதுவதால், பக்கத்தை எப்போதும் நிலையற்ற (stateless) கட்டமைப்பாகவே கருதுகிறோம்&mdash;ஒவ்வொரு HTTP கோரிக்கையும் நிலையற்ற கட்டமைப்பாக இருப்பது போலவே.

நிச்சயமாக, உலாவி அமர்வுத் தகவலைக் கொண்டிருக்கலாம், எனவே வெவ்வேறு அமர்வுகளின் அடிப்படையில் வெவ்வேறு பக்கங்களைக் காட்டலாம், ஆனால் இது ஒரு பக்க பொருளில் பிரதிபலிக்கக் கூடாது. இத்தகைய நிலை மாற்றங்கள் உங்கள் உண்மையான சோதனைகளில் இருக்க வேண்டும்.

முதல் பக்கத்தைச் சோதிக்கத் தொடங்குவோம். செயல்விளக்க நோக்கங்களுக்காக, [Elemental Selenium](http://elementalselenium.com) வழங்கும் [The Internet](http://the-internet.herokuapp.com) இணையதளத்தை சோதனைக் களமாகப் பயன்படுத்துகிறோம். [உள்நுழைவுப் பக்கத்திற்கு](http://the-internet.herokuapp.com/login) ஒரு பக்க பொருள் எடுத்துக்காட்டை உருவாக்க முயற்சிப்போம்.

## உங்கள் தேர்வுக்குறிகளை `Get` செய்தல் {#get--ing-your-selectors}

முதல் படி, நமது `login.page` பொருளில் தேவைப்படும் அனைத்து முக்கியமான தேர்வுக்குறிகளையும் getter செயல்பாடுகளாக எழுதுவதாகும்:

```js
// login.page.js
import Page from './page'

class LoginPage extends Page {

    get username () { return $('#username') }
    get password () { return $('#password') }
    get submitBtn () { return $('form button[type="submit"]') }
    get flash () { return $('#flash') }
    get headerLinks () { return $$('#header a') }

    async open () {
        await super.open('login')
    }

    async submit () {
        await this.submitBtn.click()
    }

}

export default new LoginPage()
```

getter செயல்பாடுகளில் தேர்வுக்குறிகளை வரையறுப்பது சற்று விசித்திரமாகத் தோன்றலாம், ஆனால் இது மிகவும் பயனுள்ளதாகும். இந்தச் செயல்பாடுகள் பொருளை உருவாக்கும்போது அல்ல, _நீங்கள் property-ஐ அணுகும்போது_ மதிப்பிடப்படுகின்றன. இதன் மூலம், ஒரு கூறின் மீது செயலைச் செய்வதற்கு முன் நீங்கள் எப்போதும் அந்தக் கூறைக் கோருகிறீர்கள்.

## கட்டளைகளைச் சங்கிலியாக்குதல் {#chaining-commands}

WebdriverIO ஒரு கட்டளையின் கடைசி முடிவை உள்ளார்ந்த முறையில் நினைவில் கொள்கிறது. நீங்கள் ஒரு element கட்டளையை ஒரு action கட்டளையுடன் சங்கிலியாக்கினால், அது முந்தைய கட்டளையிலிருந்து கூறைக் கண்டறிந்து, அந்த முடிவைப் பயன்படுத்தி செயலை நிறைவேற்றுகிறது. இதன் மூலம் நீங்கள் தேர்வுக்குறியை (முதல் அளவுரு) நீக்கலாம், கட்டளை இவ்வளவு எளிமையாகத் தோன்றும்:

```js
await LoginPage.username.setValue('Max Mustermann')
```

இது அடிப்படையில் இதற்குச் சமமானது:

```js
let elem = await $('#username')
await elem.setValue('Max Mustermann')
```

அல்லது

```js
await $('#username').setValue('Max Mustermann')
```

## உங்கள் சோதனைகளில் பக்க பொருள்களைப் பயன்படுத்துதல் {#using-page-objects-in-your-tests}

பக்கத்திற்குத் தேவையான கூறுகள் மற்றும் முறைகளை வரையறுத்த பிறகு, அதற்கான சோதனையை எழுதத் தொடங்கலாம். பக்க பொருளைப் பயன்படுத்த நீங்கள் செய்ய வேண்டியது அதை `import` (அல்லது `require`) செய்வது மட்டுமே. அவ்வளவுதான்!

நீங்கள் ஏற்கனவே உருவாக்கப்பட்ட பக்க பொருளின் instance-ஐ export செய்ததால், அதை import செய்தவுடனேயே பயன்படுத்தத் தொடங்கலாம்.

நீங்கள் ஒரு assertion framework-ஐப் பயன்படுத்தினால், உங்கள் சோதனைகள் இன்னும் தெளிவாக வெளிப்படுத்தக்கூடியதாக இருக்கும்:

```js
// login.spec.js
import LoginPage from '../pageobjects/login.page'

describe('login form', () => {
    it('should deny access with wrong creds', async () => {
        await LoginPage.open()
        await LoginPage.username.setValue('foo')
        await LoginPage.password.setValue('bar')
        await LoginPage.submit()

        await expect(LoginPage.flash).toHaveText('Your username is invalid!')
    })

    it('should allow access with correct creds', async () => {
        await LoginPage.open()
        await LoginPage.username.setValue('tomsmith')
        await LoginPage.password.setValue('SuperSecretPassword!')
        await LoginPage.submit()

        await expect(LoginPage.flash).toHaveText('You logged into a secure area!')
    })
})
```

கட்டமைப்புப் பார்வையில், spec கோப்புகளையும் பக்க பொருள்களையும் வெவ்வேறு கோப்பகங்களில் பிரித்து வைப்பது பொருத்தமானது. கூடுதலாக, ஒவ்வொரு பக்க பொருளுக்கும் `.page.js` என்ற முடிவைக் கொடுக்கலாம். இது நீங்கள் ஒரு பக்க பொருளை import செய்கிறீர்கள் என்பதை மேலும் தெளிவாக்குகிறது.

## பக்க பொருள்களை Fixtures ஆகப் பயன்படுத்துதல் {#page-objects-as-fixtures}

[Vitest framework](vitest-framework) மூலம், பகிரப்பட்ட instance-ஐ import செய்வதற்குப் பதிலாக, பக்க பொருள்களை [Vitest fixtures](https://vitest.dev/guide/test-context.html#test-extend) ஆக உங்கள் சோதனைகளுக்கு வழங்கலாம். அப்போது ஒவ்வொரு சோதனையும் ஒரு புதிய பக்க பொருளைப் பெறுகிறது, தனக்குத் தேவையான பக்கங்களை அதன் signature-இல் அறிவிக்கிறது, மேலும் fixture அதைச் சுற்றி இயக்கும் setup மற்றும் teardown (பக்கத்தைத் திறத்தல், உள்நுழைதல், வெளியேறுதல்) செயல்களை நம்பியிருக்கலாம். Mocha, Jasmine மற்றும் Cucumber-இல் fixtures இல்லை, எனவே அவற்றில் export செய்யப்பட்ட instances-ஐயே தொடர்ந்து பயன்படுத்துங்கள்.

ஒரு fixture தனது சொந்த பொருளை உருவாக்க முடியும் வகையில், instance-உடன் சேர்த்து வகுப்பையும் export செய்யுங்கள்:

```ts title="test/pageobjects/page.ts"
export default class Page {
    async open (path: string) {
        await browser.url(path)
    }
}
```

```ts title="test/pageobjects/login.page.ts"
import Page from './page.js'

export class LoginPage extends Page {
    get username () { return $('#username') }
    get password () { return $('#password') }
    get submitBtn () { return $('form button[type="submit"]') }
    get flash () { return $('#flash') }

    async open () {
        await super.open('/login')
    }

    async login (username: string, password: string) {
        await this.username.setValue(username)
        await this.password.setValue(password)
        await this.submitBtn.click()
    }
}

export default new LoginPage()
```

```ts title="test/pageobjects/secure.page.ts"
import Page from './page.js'

export class SecurePage extends Page {
    get flash () { return $('#flash') }
    get logoutBtn () { return $('a[href="/logout"]') }

    async logout () {
        await this.logoutBtn.click()
    }
}

export default new SecurePage()
```

`test.extend` மூலம் fixtures-ஐ ஒருமுறை வரையறுக்கவும். `use()`-க்கு முந்தைய குறியீடு setup, அதற்குப் பிந்தைய குறியீடு teardown ஆகும், மேலும் ஒரு fixture மற்றொரு fixture-ஐ destructure செய்வதன் மூலம் அதைச் சார்ந்திருக்கலாம்:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

import { LoginPage } from './pageobjects/login.page.js'
import { SecurePage } from './pageobjects/secure.page.js'

type PageFixtures = {
    loginPage: LoginPage
    securePage: SecurePage
}

export const test = base.extend<PageFixtures>({
    // எந்த fixture-உம் பயன்படுத்தப்படாவிட்டாலும், முதல் argument destructure செய்யப்பட வேண்டும் என Vitest கோருகிறது
    // eslint-disable-next-line no-empty-pattern
    loginPage: async ({}, use) => {
        const loginPage = new LoginPage()
        await loginPage.open()
        await use(loginPage)
    },
    securePage: async ({ loginPage }, use) => {
        await loginPage.login('tomsmith', 'SuperSecretPassword!')
        const securePage = new SecurePage()
        await use(securePage)
        await securePage.logout()
    }
})
```

அந்த `test`-ஐ உங்கள் specs-இல் import செய்து, பக்க பொருள்களைப் பெயர் மூலம் கோருங்கள். ஒரு fixture அதைப் பயன்படுத்தும் சோதனைகளுக்கு மட்டுமே இயங்கும், எனவே முதல் சோதனையில் `securePage` (மற்றும் அதற்குத் தேவையான உள்நுழைவு) தவிர்க்கப்படுகிறது:

```ts title="test/specs/login.spec.ts"
import { describe } from 'vitest'

import { test } from '../fixtures.js'

describe('login form', () => {
    test('should deny access with wrong creds', async ({ loginPage }) => {
        await loginPage.login('foo', 'bar')
        await expect(loginPage.flash).toHaveText('Your username is invalid!', { containing: true })
    })

    test('should allow access with correct creds', async ({ securePage }) => {
        await expect(securePage.flash).toHaveText('You logged into a secure area!', { containing: true })
    })
})
```

`expect` என்பது உலகளாவிய (global) WebdriverIO assertion library ஆகும். அதை `vitest`-இலிருந்து import செய்ய வேண்டாம் ([Globals and TypeScript](vitest-framework#globals-and-typescript) பார்க்கவும்).

Fixtures `test.concurrent` உடனும் செயல்படுகின்றன. Fixture setup மற்றும் teardown சோதனைக்குள்ளேயே இயங்குவதால், அவற்றின் கட்டளைகள் அந்தச் சோதனையின் சொந்த சாளரத்தை இலக்காகக் கொள்கின்றன. உள்நுழையும் fixtures-க்கு `parallelMode: 'userContexts'` பயன்படுத்துங்கள், ஏனெனில் `'contexts'` உடன் அனைத்து ஒரே நேர சோதனைகளும் cookies-ஐப் பகிர்ந்து கொள்கின்றன, மேலும் ஒரு சோதனையின் வெளியேற்றம் மற்றவற்றின் அமர்வுகளை முடித்துவிடும்:

```ts title="test/specs/secure.spec.ts"
import { describe } from 'vitest'

import { test } from '../fixtures.js'

describe('secure area', () => {
    test.concurrent('shows the welcome message', async ({ securePage }) => {
        await expect(securePage.flash).toHaveText('You logged into a secure area!', { containing: true })
    })

    test.concurrent('shows the logout button', async ({ securePage }) => {
        await expect(securePage.logoutBtn).toBeDisplayed()
    })
})
```

## மேலும் முன்னேறுதல் {#going-further}

WebdriverIO மூலம் பக்க பொருள்களை எவ்வாறு எழுதுவது என்பதற்கான அடிப்படைக் கொள்கை இதுவே. ஆனால் இதைவிட மிகவும் சிக்கலான பக்க பொருள் கட்டமைப்புகளை நீங்கள் உருவாக்கலாம்! எடுத்துக்காட்டாக, modals-க்கென குறிப்பிட்ட பக்க பொருள்களை வைத்திருக்கலாம், அல்லது ஒரு பெரிய பக்க பொருளை முதன்மை பக்க பொருளிலிருந்து மரபுரிமை பெறும் வெவ்வேறு வகுப்புகளாக (ஒவ்வொன்றும் முழு வலைப்பக்கத்தின் வெவ்வேறு பகுதியைக் குறிக்கும்) பிரிக்கலாம். இந்த முறை உங்கள் சோதனைகளிலிருந்து பக்கத் தகவலைப் பிரிக்க உண்மையிலேயே பல வாய்ப்புகளை வழங்குகிறது, இது திட்டமும் சோதனைகளின் எண்ணிக்கையும் வளரும் காலங்களில் உங்கள் சோதனைத் தொகுப்பைக் கட்டமைப்புடனும் தெளிவாகவும் வைத்திருக்க முக்கியமானது.

இந்த எடுத்துக்காட்டை (மேலும் பல பக்க பொருள் எடுத்துக்காட்டுகளை) GitHub-இல் உள்ள [`example` கோப்புறையில்](https://github.com/webdriverio/webdriverio/tree/main/examples/pageobject) காணலாம்.