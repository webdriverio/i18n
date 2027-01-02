---
id: pageobjects
title: Паттерн Page Object
description: "Структурируйте тесты с помощью паттерна Page Object, вынося селекторы и действия, специфичные для страницы, в переиспользуемые классы страниц, и передавайте их в тесты Vitest как фикстуры."
---

Версия 5 WebdriverIO была разработана с учётом поддержки паттерна Page Object. Благодаря принципу «элементы как полноправные объекты» (elements as first class citizens) теперь можно создавать большие наборы тестов с использованием этого паттерна.

Для создания page objects не требуются дополнительные пакеты. Оказывается, чистые современные классы предоставляют все необходимые нам возможности:

- наследование между page objects
- ленивая загрузка элементов
- инкапсуляция методов и действий

Цель использования page objects — отделить всю информацию о странице от самих тестов. В идеале все селекторы или специфические инструкции, уникальные для определённой страницы, следует хранить в page object, чтобы вы могли запускать свои тесты даже после полного редизайна страницы.

## Создание Page Object {#making-a-page-object}

Прежде всего, нам нужен основной page object, который мы назовём `Page.js`. Он будет содержать общие селекторы или методы, которые унаследуют все page objects.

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

Мы всегда будем экспортировать (`export`) экземпляр page object и никогда не будем создавать этот экземпляр в тесте. Поскольку мы пишем end-to-end тесты, мы всегда рассматриваем страницу как конструкцию без состояния&mdash;так же, как каждый HTTP-запрос является конструкцией без состояния.

Конечно, браузер может хранить информацию о сессии и, следовательно, отображать разные страницы в зависимости от разных сессий, но это не должно отражаться в page object. Подобные изменения состояния должны находиться в ваших тестах.

Давайте начнём тестировать первую страницу. В демонстрационных целях мы используем в качестве подопытного сайт [The Internet](http://the-internet.herokuapp.com) от [Elemental Selenium](http://elementalselenium.com). Попробуем создать пример page object для [страницы входа](http://the-internet.herokuapp.com/login).

## Получение селекторов через `Get` {#get--ing-your-selectors}

Первый шаг — записать все важные селекторы, необходимые в нашем объекте `login.page`, в виде функций-геттеров:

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

Определение селекторов в функциях-геттерах может показаться немного странным, но это действительно полезно. Эти функции вычисляются _в момент обращения к свойству_, а не при создании объекта. Благодаря этому вы всегда запрашиваете элемент непосредственно перед выполнением действия над ним.

## Цепочки команд {#chaining-commands}

WebdriverIO внутренне запоминает последний результат команды. Если вы объединяете в цепочку команду элемента с командой действия, он находит элемент из предыдущей команды и использует результат для выполнения действия. Благодаря этому можно убрать селектор (первый параметр), и команда выглядит так просто:

```js
await LoginPage.username.setValue('Max Mustermann')
```

Что по сути то же самое, что и:

```js
let elem = await $('#username')
await elem.setValue('Max Mustermann')
```

или

```js
await $('#username').setValue('Max Mustermann')
```

## Использование Page Objects в тестах {#using-page-objects-in-your-tests}

После того как вы определили необходимые элементы и методы для страницы, можно приступать к написанию теста для неё. Всё, что нужно сделать для использования page object, — это импортировать его с помощью `import` (или `require`). Вот и всё!

Поскольку вы экспортировали уже созданный экземпляр page object, после импорта его можно сразу использовать.

Если вы используете фреймворк утверждений, ваши тесты могут быть ещё выразительнее:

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

С точки зрения структуры имеет смысл разделять spec-файлы и page objects по разным директориям. Кроме того, можно давать каждому page object окончание `.page.js`. Так становится понятнее, что вы импортируете page object.

## Page Objects как фикстуры {#page-objects-as-fixtures}

С [фреймворком Vitest](vitest-framework) вы можете передавать page objects в тесты как [фикстуры Vitest](https://vitest.dev/guide/test-context.html#test-extend) вместо импорта общего экземпляра. В этом случае каждый тест получает новый page object, объявляет в своей сигнатуре, какие страницы ему нужны, и может полагаться на подготовку и очистку (открыть страницу, войти, выйти), которые фикстура выполняет вокруг него. В Mocha, Jasmine и Cucumber фикстур нет, поэтому там продолжайте использовать экспортированные экземпляры.

Экспортируйте класс рядом с экземпляром, чтобы фикстура могла создать собственный объект:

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

Определите фикстуры один раз с помощью `test.extend`. Код до `use()` — это подготовка, код после него — очистка, а фикстура может зависеть от другой фикстуры через деструктуризацию:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

import { LoginPage } from './pageobjects/login.page.js'
import { SecurePage } from './pageobjects/secure.page.js'

type PageFixtures = {
    loginPage: LoginPage
    securePage: SecurePage
}

export const test = base.extend<PageFixtures>({
    // Vitest требует деструктуризации первого аргумента, даже если фикстуры не используются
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

Импортируйте этот `test` в свои spec-файлы и запрашивайте page objects по имени. Фикстура выполняется только для тех тестов, которые её используют, поэтому `securePage` (и необходимый для неё вход) пропускается в первом тесте:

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

`expect` — это глобальная библиотека утверждений WebdriverIO. Не импортируйте его из `vitest` (см. [Глобальные переменные и TypeScript](vitest-framework#globals-and-typescript)).

Фикстуры также работают с `test.concurrent`. Подготовка и очистка фикстур выполняются внутри теста, поэтому их команды направлены в собственное окно теста. Используйте `parallelMode: 'userContexts'` для фикстур, которые выполняют вход, потому что при `'contexts'` все параллельные тесты используют общие cookies, и выход из системы в одном тесте завершит сессии остальных:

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

## Что дальше {#going-further}

Это основной принцип написания page objects с WebdriverIO. Но вы можете создавать гораздо более сложные структуры page objects! Например, можно иметь отдельные page objects для модальных окон или разделить огромный page object на разные классы (каждый из которых представляет отдельную часть веб-страницы), наследующие основной page object. Этот паттерн действительно предоставляет множество возможностей для отделения информации о странице от тестов, что важно для поддержания структурированности и ясности набора тестов по мере роста проекта и количества тестов.

Этот пример (и ещё больше примеров page objects) можно найти в [папке `example`](https://github.com/webdriverio/webdriverio/tree/main/examples/pageobject) на GitHub.