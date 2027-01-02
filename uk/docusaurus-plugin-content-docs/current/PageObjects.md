---
id: pageobjects
title: Патерн Page Object
description: "Структуруйте свої тести за допомогою патерну Page Object, переносячи селектори та дії, специфічні для сторінки, у багаторазові класи сторінок, і передавайте їх у тести Vitest як фікстури."
---

Версію 5 WebdriverIO було розроблено з урахуванням підтримки патерну Page Object. Завдяки впровадженню принципу «елементи як повноправні об'єкти» тепер можна створювати великі набори тестів за допомогою цього патерну.

Для створення об'єктів сторінок не потрібні жодні додаткові пакети. Виявляється, що чисті, сучасні класи надають усі необхідні нам можливості:

- успадкування між об'єктами сторінок
- ліниве завантаження елементів
- інкапсуляцію методів і дій

Мета використання об'єктів сторінок — абстрагувати будь-яку інформацію про сторінку від самих тестів. В ідеалі вам слід зберігати всі селектори або специфічні інструкції, унікальні для певної сторінки, в об'єкті сторінки, щоб ви могли запускати свій тест навіть після повного редизайну сторінки.

## Створення об'єкта сторінки {#making-a-page-object}

Перш за все, нам потрібен головний об'єкт сторінки, який ми назвемо `Page.js`. Він міститиме загальні селектори або методи, які успадковуватимуть усі об'єкти сторінок.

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

Ми завжди будемо експортувати (`export`) екземпляр об'єкта сторінки і ніколи не створюватимемо цей екземпляр у тесті. Оскільки ми пишемо наскрізні (end-to-end) тести, ми завжди розглядаємо сторінку як конструкцію без стану&mdash;так само, як кожен HTTP-запит є конструкцією без стану.

Звісно, браузер може зберігати інформацію про сесію і, отже, відображати різні сторінки залежно від різних сесій, але це не повинно відображатися в об'єкті сторінки. Такі зміни стану мають бути у ваших тестах.

Почнімо тестувати першу сторінку. Для демонстрації ми використовуємо вебсайт [The Internet](http://the-internet.herokuapp.com) від [Elemental Selenium](http://elementalselenium.com) як піддослідного. Спробуймо створити приклад об'єкта сторінки для [сторінки входу](http://the-internet.herokuapp.com/login).

## Отримання селекторів через `Get` {#get--ing-your-selectors}

Першим кроком є написання всіх важливих селекторів, необхідних у нашому об'єкті `login.page`, у вигляді функцій-гетерів:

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

Визначення селекторів у функціях-гетерах може виглядати дещо дивно, але це дійсно корисно. Ці функції обчислюються _в момент звернення до властивості_, а не під час створення об'єкта. Завдяки цьому ви завжди запитуєте елемент перед виконанням дії над ним.

## Ланцюжки команд {#chaining-commands}

WebdriverIO внутрішньо запам'ятовує останній результат команди. Якщо ви об'єднуєте команду елемента з командою дії в ланцюжок, він знаходить елемент із попередньої команди і використовує результат для виконання дії. Таким чином ви можете прибрати селектор (перший параметр), і команда виглядатиме так просто:

```js
await LoginPage.username.setValue('Max Mustermann')
```

Що по суті те саме, що й:

```js
let elem = await $('#username')
await elem.setValue('Max Mustermann')
```

або

```js
await $('#username').setValue('Max Mustermann')
```

## Використання об'єктів сторінок у тестах {#using-page-objects-in-your-tests}

Після того як ви визначили необхідні елементи та методи для сторінки, можна починати писати для неї тест. Усе, що потрібно зробити для використання об'єкта сторінки, — це імпортувати його за допомогою `import` (або `require`). От і все!

Оскільки ви експортували вже створений екземпляр об'єкта сторінки, після імпорту ви можете одразу почати ним користуватися.

Якщо ви використовуєте фреймворк для перевірок (assertions), ваші тести можуть бути ще виразнішими:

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

Зі структурного погляду має сенс розділити файли специфікацій і об'єкти сторінок по різних каталогах. Крім того, ви можете надати кожному об'єкту сторінки закінчення `.page.js`. Так стає зрозуміліше, що ви імпортуєте об'єкт сторінки.

## Об'єкти сторінок як фікстури {#page-objects-as-fixtures}

З [фреймворком Vitest](vitest-framework) ви можете передавати об'єкти сторінок у свої тести як [фікстури Vitest](https://vitest.dev/guide/test-context.html#test-extend) замість імпорту спільного екземпляра. Тоді кожен тест отримує новий об'єкт сторінки, оголошує у своїй сигнатурі, які сторінки йому потрібні, і може покладатися на налаштування та завершальні дії (відкрити сторінку, увійти, вийти), які фікстура виконує навколо нього. Mocha, Jasmine і Cucumber не мають фікстур, тому там продовжуйте використовувати експортовані екземпляри.

Експортуйте клас поряд з екземпляром, щоб фікстура могла створити власний об'єкт:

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

Визначте фікстури один раз за допомогою `test.extend`. Код перед `use()` — це налаштування, код після нього — завершальні дії, а фікстура може залежати від іншої фікстури через її деструктуризацію:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

import { LoginPage } from './pageobjects/login.page.js'
import { SecurePage } from './pageobjects/secure.page.js'

type PageFixtures = {
    loginPage: LoginPage
    securePage: SecurePage
}

export const test = base.extend<PageFixtures>({
    // Vitest вимагає деструктуризації першого аргументу, навіть якщо жодна фікстура не використовується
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

Імпортуйте цей `test` у свої специфікації та запитуйте об'єкти сторінок за іменем. Фікстура виконується лише для тих тестів, які її використовують, тому `securePage` (і необхідний для неї вхід) пропускається в першому тесті:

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

`expect` — це глобальна бібліотека перевірок WebdriverIO. Не імпортуйте її з `vitest` (див. [Глобальні змінні та TypeScript](vitest-framework#globals-and-typescript)).

Фікстури також працюють із `test.concurrent`. Налаштування та завершальні дії фікстур виконуються всередині тесту, тому їхні команди спрямовані на власне вікно тесту. Використовуйте `parallelMode: 'userContexts'` для фікстур, які виконують вхід, оскільки з `'contexts'` усі паралельні тести спільно використовують cookie, і вихід в одному тесті завершив би сесії інших:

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

## Що далі {#going-further}

Це основний принцип написання об'єктів сторінок за допомогою WebdriverIO. Але ви можете створювати набагато складніші структури об'єктів сторінок! Наприклад, у вас можуть бути окремі об'єкти сторінок для модальних вікон, або ви можете розділити величезний об'єкт сторінки на різні класи (кожен з яких представляє окрему частину вебсторінки), що успадковуються від головного об'єкта сторінки. Цей патерн справді надає багато можливостей для відокремлення інформації про сторінки від ваших тестів, що важливо для підтримання структурованості та зрозумілості набору тестів у міру зростання проєкту та кількості тестів.

Цей приклад (і ще більше прикладів об'єктів сторінок) можна знайти в [папці `example`](https://github.com/webdriverio/webdriverio/tree/main/examples/pageobject) на GitHub.