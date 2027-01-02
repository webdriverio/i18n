---
id: pageobjects
title: पेज ऑब्जेक्ट पैटर्न
description: "सेलेक्टर्स और पेज-विशिष्ट क्रियाओं को पुन: उपयोग योग्य पेज क्लासेस में ले जाकर पेज ऑब्जेक्ट पैटर्न के साथ अपने टेस्ट्स को संरचित करें, और उन्हें फ़िक्स्चर के रूप में Vitest टेस्ट्स को पास करें।"
---

WebdriverIO का संस्करण 5 पेज ऑब्जेक्ट पैटर्न सपोर्ट को ध्यान में रखकर डिज़ाइन किया गया था। "एलिमेंट्स को फर्स्ट क्लास सिटिज़न" के सिद्धांत को पेश करके, अब इस पैटर्न का उपयोग करके बड़े टेस्ट सूट्स बनाना संभव है।

पेज ऑब्जेक्ट्स बनाने के लिए किसी अतिरिक्त पैकेज की आवश्यकता नहीं है। यह पता चलता है कि साफ़, आधुनिक क्लासेस वे सभी आवश्यक फ़ीचर्स प्रदान करती हैं जिनकी हमें ज़रूरत है:

- पेज ऑब्जेक्ट्स के बीच इनहेरिटेंस
- एलिमेंट्स की लेज़ी लोडिंग
- मेथड्स और एक्शन्स का एनकैप्सुलेशन

पेज ऑब्जेक्ट्स का उपयोग करने का लक्ष्य किसी भी पेज जानकारी को वास्तविक टेस्ट्स से अलग करना है। आदर्श रूप से, आपको सभी सेलेक्टर्स या विशिष्ट निर्देश जो किसी विशेष पेज के लिए अद्वितीय हैं, एक पेज ऑब्जेक्ट में संग्रहीत करने चाहिए, ताकि आप अपने पेज को पूरी तरह से रीडिज़ाइन करने के बाद भी अपना टेस्ट चला सकें।

## पेज ऑब्जेक्ट बनाना {#making-a-page-object}

सबसे पहले, हमें एक मुख्य पेज ऑब्जेक्ट की आवश्यकता है जिसे हम `Page.js` कहते हैं। इसमें सामान्य सेलेक्टर्स या मेथड्स होंगे जिनसे सभी पेज ऑब्जेक्ट्स इनहेरिट करेंगे।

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

हम हमेशा एक पेज ऑब्जेक्ट का इंस्टेंस `export` करेंगे, और कभी भी टेस्ट में वह इंस्टेंस नहीं बनाएंगे। चूंकि हम एंड-टू-एंड टेस्ट्स लिख रहे हैं, हम हमेशा पेज को एक स्टेटलेस संरचना मानते हैं&mdash;ठीक वैसे ही जैसे प्रत्येक HTTP रिक्वेस्ट एक स्टेटलेस संरचना है।

बेशक, ब्राउज़र सेशन जानकारी रख सकता है और इसलिए विभिन्न सेशन्स के आधार पर अलग-अलग पेज प्रदर्शित कर सकता है, लेकिन यह पेज ऑब्जेक्ट के भीतर प्रतिबिंबित नहीं होना चाहिए। इस प्रकार के स्टेट परिवर्तन आपके वास्तविक टेस्ट्स में होने चाहिए।

आइए पहले पेज का परीक्षण शुरू करें। डेमो उद्देश्यों के लिए, हम [Elemental Selenium](http://elementalselenium.com) द्वारा [The Internet](http://the-internet.herokuapp.com) वेबसाइट को प्रयोग के रूप में उपयोग करते हैं। आइए [लॉगिन पेज](http://the-internet.herokuapp.com/login) के लिए एक पेज ऑब्जेक्ट उदाहरण बनाने का प्रयास करें।

## अपने सेलेक्टर्स को `Get` करना {#get--ing-your-selectors}

पहला कदम उन सभी महत्वपूर्ण सेलेक्टर्स को लिखना है जो हमारे `login.page` ऑब्जेक्ट में गेटर फ़ंक्शन्स के रूप में आवश्यक हैं:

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

गेटर फ़ंक्शन्स में सेलेक्टर्स को परिभाषित करना थोड़ा अजीब लग सकता है, लेकिन यह वास्तव में उपयोगी है। ये फ़ंक्शन्स _जब आप प्रॉपर्टी एक्सेस करते हैं_ तब मूल्यांकित होते हैं, न कि जब आप ऑब्जेक्ट जनरेट करते हैं। इससे आप हमेशा किसी एलिमेंट पर एक्शन करने से पहले उसे रिक्वेस्ट करते हैं।

## कमांड्स को चेन करना {#chaining-commands}

WebdriverIO आंतरिक रूप से किसी कमांड के अंतिम परिणाम को याद रखता है। यदि आप किसी एलिमेंट कमांड को एक्शन कमांड के साथ चेन करते हैं, तो यह पिछले कमांड से एलिमेंट ढूंढता है और एक्शन को निष्पादित करने के लिए परिणाम का उपयोग करता है। इससे आप सेलेक्टर (पहला पैरामीटर) हटा सकते हैं और कमांड इतना सरल दिखता है:

```js
await LoginPage.username.setValue('Max Mustermann')
```

जो मूल रूप से इसी के समान है:

```js
let elem = await $('#username')
await elem.setValue('Max Mustermann')
```

या

```js
await $('#username').setValue('Max Mustermann')
```

## अपने टेस्ट्स में पेज ऑब्जेक्ट्स का उपयोग करना {#using-page-objects-in-your-tests}

पेज के लिए आवश्यक एलिमेंट्स और मेथड्स को परिभाषित करने के बाद, आप इसके लिए टेस्ट लिखना शुरू कर सकते हैं। पेज ऑब्जेक्ट का उपयोग करने के लिए आपको बस इसे `import` (या `require`) करना है। बस इतना ही!

चूंकि आपने पेज ऑब्जेक्ट का पहले से बनाया हुआ इंस्टेंस एक्सपोर्ट किया है, इसे इम्पोर्ट करके आप तुरंत इसका उपयोग शुरू कर सकते हैं।

यदि आप किसी असर्शन फ़्रेमवर्क का उपयोग करते हैं, तो आपके टेस्ट्स और भी अधिक अभिव्यंजक हो सकते हैं:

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

संरचनात्मक दृष्टि से, स्पेक फ़ाइलों और पेज ऑब्जेक्ट्स को अलग-अलग डायरेक्टरीज़ में रखना समझदारी है। इसके अतिरिक्त, आप प्रत्येक पेज ऑब्जेक्ट को यह अंत दे सकते हैं: `.page.js`। इससे यह अधिक स्पष्ट हो जाता है कि आप एक पेज ऑब्जेक्ट इम्पोर्ट कर रहे हैं।

## फ़िक्स्चर के रूप में पेज ऑब्जेक्ट्स {#page-objects-as-fixtures}

[Vitest फ़्रेमवर्क](vitest-framework) के साथ आप एक साझा इंस्टेंस इम्पोर्ट करने के बजाय पेज ऑब्जेक्ट्स को [Vitest फ़िक्स्चर](https://vitest.dev/guide/test-context.html#test-extend) के रूप में अपने टेस्ट्स को सौंप सकते हैं। तब प्रत्येक टेस्ट को एक नया पेज ऑब्जेक्ट मिलता है, वह अपने सिग्नेचर में घोषित करता है कि उसे किन पेजों की आवश्यकता है, और वह उस सेटअप और टियरडाउन (पेज खोलना, लॉग इन करना, लॉग आउट करना) पर भरोसा कर सकता है जो फ़िक्स्चर उसके इर्द-गिर्द चलाता है। Mocha, Jasmine और Cucumber में फ़िक्स्चर नहीं होते, इसलिए वहां एक्सपोर्ट किए गए इंस्टेंस का ही उपयोग करते रहें।

इंस्टेंस के साथ क्लास को भी एक्सपोर्ट करें, ताकि फ़िक्स्चर अपना स्वयं का ऑब्जेक्ट बना सके:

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

`test.extend` के साथ फ़िक्स्चर को एक बार परिभाषित करें। `use()` से पहले का कोड सेटअप है, उसके बाद का कोड टियरडाउन है, और एक फ़िक्स्चर किसी अन्य फ़िक्स्चर को डीस्ट्रक्चर करके उस पर निर्भर हो सकता है:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

import { LoginPage } from './pageobjects/login.page.js'
import { SecurePage } from './pageobjects/secure.page.js'

type PageFixtures = {
    loginPage: LoginPage
    securePage: SecurePage
}

export const test = base.extend<PageFixtures>({
    // Vitest के लिए पहले आर्गुमेंट का डीस्ट्रक्चर होना आवश्यक है, भले ही कोई फ़िक्स्चर उपयोग न किया गया हो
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

अपने स्पेक्स में उस `test` को इम्पोर्ट करें और पेज ऑब्जेक्ट्स को नाम से मांगें। एक फ़िक्स्चर केवल उन्हीं टेस्ट्स के लिए चलता है जो उसका उपयोग करते हैं, इसलिए पहले टेस्ट में `securePage` (और उसके लिए आवश्यक लॉगिन) छोड़ दिया जाता है:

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

`expect` ग्लोबल WebdriverIO असर्शन लाइब्रेरी है। इसे `vitest` से इम्पोर्ट न करें ([Globals और TypeScript](vitest-framework#globals-and-typescript) देखें)।

फ़िक्स्चर `test.concurrent` के साथ भी काम करते हैं। फ़िक्स्चर का सेटअप और टियरडाउन टेस्ट के अंदर चलता है, इसलिए उनके कमांड्स टेस्ट की अपनी विंडो को लक्षित करते हैं। लॉग इन करने वाले फ़िक्स्चर के लिए `parallelMode: 'userContexts'` का उपयोग करें, क्योंकि `'contexts'` के साथ सभी समवर्ती टेस्ट्स कुकीज़ साझा करते हैं, और एक टेस्ट का लॉगआउट दूसरों के सेशन्स को समाप्त कर देगा:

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

## आगे बढ़ना {#going-further}

यह WebdriverIO के साथ पेज ऑब्जेक्ट्स लिखने का मूल सिद्धांत है। लेकिन आप इससे कहीं अधिक जटिल पेज ऑब्जेक्ट संरचनाएं बना सकते हैं! उदाहरण के लिए, आपके पास मोडल्स के लिए विशिष्ट पेज ऑब्जेक्ट्स हो सकते हैं, या आप एक बड़े पेज ऑब्जेक्ट को विभिन्न क्लासेस में विभाजित कर सकते हैं (प्रत्येक समग्र वेब पेज के एक अलग हिस्से का प्रतिनिधित्व करती है) जो मुख्य पेज ऑब्जेक्ट से इनहेरिट करती हैं। यह पैटर्न वास्तव में आपके टेस्ट्स से पेज जानकारी को अलग करने के कई अवसर प्रदान करता है, जो ऐसे समय में आपके टेस्ट सूट को संरचित और स्पष्ट रखने के लिए महत्वपूर्ण है जब प्रोजेक्ट और टेस्ट्स की संख्या बढ़ती है।

आप यह उदाहरण (और इससे भी अधिक पेज ऑब्जेक्ट उदाहरण) GitHub पर [`example` फ़ोल्डर](https://github.com/webdriverio/webdriverio/tree/main/examples/pageobject) में पा सकते हैं।