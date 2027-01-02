---
id: pageobjects
title: الگوی Page Object
description: "تست‌های خود را با الگوی page object ساختاربندی کنید؛ سلکتورها و اقدامات مختص هر صفحه را به کلاس‌های صفحهٔ قابل‌استفادهٔ مجدد منتقل کنید و آن‌ها را به‌عنوان fixture به تست‌های Vitest بدهید."
---

نسخهٔ ۵ WebdriverIO با در نظر گرفتن پشتیبانی از الگوی Page Object طراحی شده است. با معرفی اصل «عناصر به‌عنوان شهروندان درجه‌یک»، اکنون می‌توان مجموعه‌تست‌های بزرگی را با استفاده از این الگو ساخت.

برای ایجاد page objectها به هیچ پکیج اضافه‌ای نیاز نیست. مشخص شده است که کلاس‌های تمیز و مدرن همهٔ ویژگی‌های لازم را فراهم می‌کنند:

- وراثت بین page objectها
- بارگذاری تنبل (lazy loading) عناصر
- کپسوله‌سازی متدها و اقدامات

هدف از استفاده از page objectها، جدا کردن و انتزاع هرگونه اطلاعات صفحه از تست‌های واقعی است. در حالت ایده‌آل، باید تمام سلکتورها یا دستورالعمل‌های خاصی را که مختص یک صفحهٔ مشخص هستند در یک page object ذخیره کنید، تا حتی پس از طراحی مجدد کامل صفحه، همچنان بتوانید تست خود را اجرا کنید.

## ساختن یک Page Object {#making-a-page-object}

ابتدا به یک page object اصلی نیاز داریم که آن را `Page.js` می‌نامیم. این فایل شامل سلکتورها یا متدهای عمومی خواهد بود که همهٔ page objectها از آن ارث‌بری می‌کنند.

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

ما همیشه یک نمونه (instance) از page object را `export` می‌کنیم و هرگز آن نمونه را در تست ایجاد نمی‌کنیم. از آنجا که در حال نوشتن تست‌های end-to-end هستیم، همیشه صفحه را یک ساختار بدون حالت (stateless) در نظر می‌گیریم&mdash;درست همان‌طور که هر درخواست HTTP یک ساختار بدون حالت است.

البته مرورگر می‌تواند اطلاعات session را نگه دارد و در نتیجه بر اساس sessionهای مختلف، صفحات متفاوتی نمایش دهد، اما این موضوع نباید در page object منعکس شود. این نوع تغییرات حالت باید در تست‌های واقعی شما قرار بگیرند.

بیایید تست اولین صفحه را شروع کنیم. برای اهداف نمایشی، از وب‌سایت [The Internet](http://the-internet.herokuapp.com) ساختهٔ [Elemental Selenium](http://elementalselenium.com) به‌عنوان نمونهٔ آزمایشی استفاده می‌کنیم. بیایید یک نمونه page object برای [صفحهٔ ورود](http://the-internet.herokuapp.com/login) بسازیم.

## `Get` کردن سلکتورها {#get--ing-your-selectors}

اولین قدم این است که همهٔ سلکتورهای مهمی را که در شیء `login.page` نیاز داریم، به‌صورت توابع getter بنویسیم:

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

تعریف سلکتورها در توابع getter ممکن است کمی عجیب به نظر برسد، اما واقعاً مفید است. این توابع _هنگام دسترسی به property_ ارزیابی می‌شوند، نه هنگام ایجاد شیء. به این ترتیب همیشه پیش از انجام یک اقدام روی عنصر، آن را درخواست می‌کنید.

## زنجیره کردن دستورات {#chaining-commands}

WebdriverIO به‌صورت داخلی آخرین نتیجهٔ یک دستور را به خاطر می‌سپارد. اگر یک دستور عنصر را با یک دستور اقدام زنجیره کنید، عنصر را از دستور قبلی پیدا کرده و از نتیجه برای اجرای اقدام استفاده می‌کند. با این کار می‌توانید سلکتور (پارامتر اول) را حذف کنید و دستور به همین سادگی خواهد بود:

```js
await LoginPage.username.setValue('Max Mustermann')
```

که اساساً همان کار زیر است:

```js
let elem = await $('#username')
await elem.setValue('Max Mustermann')
```

یا

```js
await $('#username').setValue('Max Mustermann')
```

## استفاده از Page Objectها در تست‌ها {#using-page-objects-in-your-tests}

پس از تعریف عناصر و متدهای لازم برای صفحه، می‌توانید نوشتن تست برای آن را شروع کنید. تنها کاری که برای استفاده از page object باید انجام دهید، `import` (یا `require`) کردن آن است. همین!

از آنجا که یک نمونهٔ از پیش ایجادشده از page object را export کرده‌اید، import کردن آن به شما امکان می‌دهد بلافاصله از آن استفاده کنید.

اگر از یک فریم‌ورک assertion استفاده کنید، تست‌های شما می‌توانند حتی گویاتر باشند:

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

از نظر ساختاری، منطقی است که فایل‌های spec و page objectها را در دایرکتوری‌های جداگانه قرار دهید. علاوه بر این، می‌توانید به هر page object پسوند `.page.js` بدهید. این کار مشخص‌تر می‌کند که در حال import کردن یک page object هستید.

## Page Objectها به‌عنوان Fixture {#page-objects-as-fixtures}

با [فریم‌ورک Vitest](vitest-framework) می‌توانید به‌جای import کردن یک نمونهٔ مشترک، page objectها را به‌عنوان [fixtureهای Vitest](https://vitest.dev/guide/test-context.html#test-extend) به تست‌های خود بدهید. در این صورت هر تست یک page object تازه دریافت می‌کند، در امضای خود اعلام می‌کند به کدام صفحات نیاز دارد، و می‌تواند به setup و teardown (باز کردن صفحه، ورود، خروج) که fixture پیرامون آن اجرا می‌کند، تکیه کند. Mocha، Jasmine و Cucumber فاقد fixture هستند، پس در آن‌ها همچنان از نمونه‌های export‌شده استفاده کنید.

کلاس را در کنار نمونه export کنید تا یک fixture بتواند شیء خودش را ایجاد کند:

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

fixtureها را یک‌بار با `test.extend` تعریف کنید. کد قبل از `use()` مربوط به setup و کد بعد از آن مربوط به teardown است، و یک fixture می‌تواند با destructure کردن fixture دیگر، به آن وابسته باشد:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

import { LoginPage } from './pageobjects/login.page.js'
import { SecurePage } from './pageobjects/secure.page.js'

type PageFixtures = {
    loginPage: LoginPage
    securePage: SecurePage
}

export const test = base.extend<PageFixtures>({
    // Vitest الزام می‌کند که آرگومان اول destructure شود، حتی اگر از هیچ fixtureای استفاده نشود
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

آن `test` را در specهای خود import کنید و page objectها را با نامشان درخواست کنید. یک fixture فقط برای تست‌هایی اجرا می‌شود که از آن استفاده می‌کنند، بنابراین `securePage` (و ورودی که به آن نیاز دارد) در تست اول نادیده گرفته می‌شود:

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

`expect` کتابخانهٔ assertion سراسری WebdriverIO است. آن را از `vitest` import نکنید (به [Globals and TypeScript](vitest-framework#globals-and-typescript) مراجعه کنید).

fixtureها با `test.concurrent` نیز کار می‌کنند. setup و teardown هر fixture درون خود تست اجرا می‌شوند، بنابراین دستورات آن‌ها پنجرهٔ مختص همان تست را هدف قرار می‌دهند. برای fixtureهایی که عمل ورود انجام می‌دهند از `parallelMode: 'userContexts'` استفاده کنید، زیرا با `'contexts'` همهٔ تست‌های هم‌زمان cookieها را به اشتراک می‌گذارند و خروج یک تست، sessionهای تست‌های دیگر را پایان می‌دهد:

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

## فراتر رفتن {#going-further}

این اصل پایه‌ای نوشتن page objectها با WebdriverIO است. اما می‌توانید ساختارهای page object بسیار پیچیده‌تری از این بسازید! برای مثال، ممکن است page objectهای مخصوصی برای modalها داشته باشید، یا یک page object بزرگ را به کلاس‌های مختلف تقسیم کنید (که هر کدام بخش متفاوتی از کل صفحهٔ وب را نمایندگی می‌کنند) و از page object اصلی ارث‌بری کنند. این الگو واقعاً فرصت‌های زیادی برای جدا کردن اطلاعات صفحه از تست‌ها فراهم می‌کند، که برای ساختارمند و شفاف نگه داشتن مجموعه‌تست در زمانی که پروژه و تعداد تست‌ها رشد می‌کند، اهمیت دارد.

می‌توانید این مثال (و حتی مثال‌های بیشتری از page object) را در [پوشهٔ `example`](https://github.com/webdriverio/webdriverio/tree/main/examples/pageobject) در GitHub پیدا کنید.