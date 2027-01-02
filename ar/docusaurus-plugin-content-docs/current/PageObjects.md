---
id: pageobjects
title: نمط كائن الصفحة
description: "نظّم اختباراتك باستخدام نمط كائن الصفحة عبر نقل المحددات والإجراءات الخاصة بالصفحة إلى فئات صفحات قابلة لإعادة الاستخدام، ومرّرها إلى اختبارات Vitest كـ fixtures."
---

صُمم الإصدار 5 من WebdriverIO مع مراعاة دعم نمط كائن الصفحة (Page Object Pattern). ومن خلال تقديم مبدأ "العناصر كمواطنين من الدرجة الأولى"، أصبح من الممكن الآن بناء مجموعات اختبار كبيرة باستخدام هذا النمط.

لا توجد حاجة إلى حزم إضافية لإنشاء كائنات الصفحات. فقد تبيّن أن الفئات الحديثة والنظيفة توفر جميع الميزات الضرورية التي نحتاجها:

- الوراثة بين كائنات الصفحات
- التحميل الكسول للعناصر
- تغليف الدوال والإجراءات

الهدف من استخدام كائنات الصفحات هو فصل أي معلومات خاصة بالصفحة عن الاختبارات الفعلية. من الناحية المثالية، يجب أن تخزن جميع المحددات أو التعليمات المحددة الفريدة لصفحة معينة في كائن صفحة، بحيث تظل قادرًا على تشغيل اختبارك حتى بعد إعادة تصميم صفحتك بالكامل.

## إنشاء كائن صفحة {#making-a-page-object}

أولاً، نحتاج إلى كائن صفحة رئيسي نسميه `Page.js`. سيحتوي على محددات أو دوال عامة ترثها جميع كائنات الصفحات.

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

سنقوم دائمًا بـ `export` نسخة من كائن الصفحة، ولن ننشئ تلك النسخة أبدًا داخل الاختبار. وبما أننا نكتب اختبارات شاملة (end-to-end)، فإننا نعتبر الصفحة دائمًا بنية عديمة الحالة&mdash;تمامًا كما أن كل طلب HTTP هو بنية عديمة الحالة.

بالتأكيد، يمكن للمتصفح أن يحمل معلومات الجلسة وبالتالي يمكنه عرض صفحات مختلفة بناءً على جلسات مختلفة، لكن لا ينبغي أن ينعكس ذلك داخل كائن الصفحة. يجب أن توجد هذه الأنواع من تغييرات الحالة في اختباراتك الفعلية.

لنبدأ باختبار الصفحة الأولى. لأغراض العرض التوضيحي، نستخدم موقع [The Internet](http://the-internet.herokuapp.com) من [Elemental Selenium](http://elementalselenium.com) كحقل تجارب. لنحاول بناء مثال لكائن صفحة خاص بـ [صفحة تسجيل الدخول](http://the-internet.herokuapp.com/login).

## الحصول على المحددات باستخدام `Get` {#get--ing-your-selectors}

الخطوة الأولى هي كتابة جميع المحددات المهمة المطلوبة في كائن `login.page` الخاص بنا كدوال getter:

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

قد يبدو تعريف المحددات في دوال getter غريبًا بعض الشيء، لكنه مفيد حقًا. يتم تقييم هذه الدوال _عند الوصول إلى الخاصية_، وليس عند إنشاء الكائن. وبذلك فإنك تطلب العنصر دائمًا قبل تنفيذ أي إجراء عليه.

## تسلسل الأوامر {#chaining-commands}

يتذكر WebdriverIO داخليًا آخر نتيجة لأمر ما. إذا قمت بتسلسل أمر عنصر مع أمر إجراء، فإنه يجد العنصر من الأمر السابق ويستخدم النتيجة لتنفيذ الإجراء. وبذلك يمكنك إزالة المحدد (المعامل الأول) ويبدو الأمر بسيطًا كالتالي:

```js
await LoginPage.username.setValue('Max Mustermann')
```

وهو في الأساس نفس الشيء كما يلي:

```js
let elem = await $('#username')
await elem.setValue('Max Mustermann')
```

أو

```js
await $('#username').setValue('Max Mustermann')
```

## استخدام كائنات الصفحات في اختباراتك {#using-page-objects-in-your-tests}

بعد أن تحدد العناصر والدوال اللازمة للصفحة، يمكنك البدء في كتابة الاختبار الخاص بها. كل ما عليك فعله لاستخدام كائن الصفحة هو `import` (أو `require`). هذا كل شيء!

بما أنك صدّرت نسخة منشأة مسبقًا من كائن الصفحة، فإن استيرادها يتيح لك البدء في استخدامها على الفور.

إذا كنت تستخدم إطار عمل للتأكيدات (assertion framework)، يمكن أن تكون اختباراتك أكثر تعبيرًا:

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

من الناحية الهيكلية، من المنطقي فصل ملفات المواصفات (spec files) وكائنات الصفحات في مجلدات مختلفة. بالإضافة إلى ذلك، يمكنك إعطاء كل كائن صفحة اللاحقة: `.page.js`. هذا يجعل من الأوضح أنك تستورد كائن صفحة.

## كائنات الصفحات كـ Fixtures {#page-objects-as-fixtures}

باستخدام [إطار عمل Vitest](vitest-framework) يمكنك تمرير كائنات الصفحات إلى اختباراتك كـ [Vitest fixtures](https://vitest.dev/guide/test-context.html#test-extend) بدلاً من استيراد نسخة مشتركة. يحصل كل اختبار حينها على كائن صفحة جديد، ويُعلن في توقيعه عن الصفحات التي يحتاجها، ويمكنه الاعتماد على الإعداد والتنظيف (فتح الصفحة، تسجيل الدخول، تسجيل الخروج) التي تنفذها الـ fixture حوله. لا تحتوي Mocha وJasmine وCucumber على fixtures، لذا استمر في استخدام النسخ المُصدّرة هناك.

صدّر الفئة إلى جانب النسخة، حتى تتمكن الـ fixture من إنشاء كائنها الخاص:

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

عرّف الـ fixtures مرة واحدة باستخدام `test.extend`. الكود الموجود قبل `use()` هو الإعداد، والكود الموجود بعده هو التنظيف، ويمكن لـ fixture أن تعتمد على fixture أخرى عن طريق تفكيكها (destructuring):

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

import { LoginPage } from './pageobjects/login.page.js'
import { SecurePage } from './pageobjects/secure.page.js'

type PageFixtures = {
    loginPage: LoginPage
    securePage: SecurePage
}

export const test = base.extend<PageFixtures>({
    // يتطلب Vitest تفكيك المعامل الأول، حتى عندما لا يتم استخدام أي fixture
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

استورد `test` هذا في ملفات المواصفات الخاصة بك واطلب كائنات الصفحات بأسمائها. لا تعمل الـ fixture إلا للاختبارات التي تستخدمها، لذا يتم تخطي `securePage` (وتسجيل الدخول الذي تحتاجه) في الاختبار الأول:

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

`expect` هي مكتبة التأكيدات العامة الخاصة بـ WebdriverIO. لا تستوردها من `vitest` (راجع [Globals and TypeScript](vitest-framework#globals-and-typescript)).

تعمل الـ fixtures أيضًا مع `test.concurrent`. يتم تشغيل إعداد وتنظيف الـ fixture داخل الاختبار، لذا تستهدف أوامرها النافذة الخاصة بالاختبار نفسه. استخدم `parallelMode: 'userContexts'` للـ fixtures التي تقوم بتسجيل الدخول، لأنه مع `'contexts'` تتشارك جميع الاختبارات المتزامنة ملفات تعريف الارتباط (cookies)، وسيؤدي تسجيل الخروج في أحد الاختبارات إلى إنهاء جلسات الاختبارات الأخرى:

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

## التعمق أكثر {#going-further}

هذا هو المبدأ الأساسي لكيفية كتابة كائنات الصفحات باستخدام WebdriverIO. لكن يمكنك بناء هياكل كائنات صفحات أكثر تعقيدًا بكثير من هذا! على سبيل المثال، قد يكون لديك كائنات صفحات محددة للنوافذ المنبثقة (modals)، أو تقسيم كائن صفحة ضخم إلى فئات مختلفة (تمثل كل منها جزءًا مختلفًا من صفحة الويب الكلية) ترث من كائن الصفحة الرئيسي. يوفر هذا النمط حقًا الكثير من الفرص لفصل معلومات الصفحة عن اختباراتك، وهو أمر مهم للحفاظ على مجموعة اختباراتك منظمة وواضحة في الأوقات التي ينمو فيها المشروع وعدد الاختبارات.

يمكنك العثور على هذا المثال (وحتى المزيد من أمثلة كائنات الصفحات) في [مجلد `example`](https://github.com/webdriverio/webdriverio/tree/main/examples/pageobject) على GitHub.