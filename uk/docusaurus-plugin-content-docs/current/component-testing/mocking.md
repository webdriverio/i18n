---
id: mocking
title: Мокування
description: "Мокуйте функції, модулі та мережеві запити в компонентних тестах browser runner за допомогою fn, spyOn і mock з @wdio/browser-runner."
---

Під час написання тестів рано чи пізно виникає потреба створити «фейкову» версію внутрішнього — або зовнішнього — сервісу. Зазвичай це називають мокуванням. WebdriverIO надає допоміжні функції, які вам у цьому допоможуть. Ви можете виконати `import { fn, spyOn, mock, unmock } from '@wdio/browser-runner'`, щоб отримати до них доступ. Більше інформації про доступні утиліти для мокування дивіться в [документації API](/docs/api/modules#wdiobrowser-runner).

## Функції {#functions}

Щоб перевірити, чи викликаються певні обробники функцій у ваших компонентних тестах, модуль `@wdio/browser-runner` експортує примітиви мокування, за допомогою яких можна перевірити, чи були викликані ці функції. Ви можете імпортувати ці методи так:

```js
import { fn, spyOn } from '@wdio/browser-runner'
```

Імпортувавши `fn`, ви можете створити функцію-шпигуна (мок) для відстеження її виконання, а за допомогою `spyOn` — відстежувати метод уже створеного об'єкта.

<Tabs
  defaultValue="mocks"
  values={[
    {label: 'Mocks', value: 'mocks'},
    {label: 'Spies', value: 'spies'}
  ]
}>
<TabItem value="mocks">

Повний приклад можна знайти в репозиторії [Component Testing Example](https://github.com/webdriverio/component-testing-examples/blob/main/react-typescript-vite/src/tests/LoginForm.test.tsx).

```ts
import React from 'react'
import { $, expect } from '@wdio/globals'
import { fn } from '@wdio/browser-runner'
import { Key } from 'webdriverio'
import { render } from '@testing-library/react'

import LoginForm from '../components/LoginForm'

describe('LoginForm', () => {
    it('should call onLogin handler if username and password was provided', async () => {
        const onLogin = fn()
        render(<LoginForm onLogin={onLogin} />)
        await $('input[name="username"]').setValue('testuser123')
        await $('input[name="password"]').setValue('s3cret')
        await browser.keys(Key.Enter)

        /**
         * перевіряємо, що обробник було викликано
         */
        expect(onLogin).toBeCalledTimes(1)
        expect(onLogin).toBeCalledWith(expect.equal({
            username: 'testuser123',
            password: 's3cret'
        }))
    })
})
```

</TabItem>
<TabItem value="spies">

Повний приклад можна знайти в каталозі [examples](https://github.com/webdriverio/webdriverio/blob/main/examples/wdio/browser-runner/lit.test.js).

```js
import { expect, $ } from '@wdio/globals'
import { spyOn } from '@wdio/browser-runner'
import { html, render } from 'lit'
import { SimpleGreeting } from './components/LitComponent.ts'

const getQuestionFn = spyOn(SimpleGreeting.prototype, 'getQuestion')

describe('Lit Component testing', () => {
    it('should render component', async () => {
        render(
            html`<simple-greeting name="WebdriverIO" />`,
            document.body
        )

        const innerElem = await $('simple-greeting').$('p')
        expect(await innerElem.getText()).toBe('Hello, WebdriverIO! How are you today?')
    })

    it('should render with mocked component function', async () => {
        getQuestionFn.mockReturnValue('Does this work?')
        render(
            html`<simple-greeting name="WebdriverIO" />`,
            document.body
        )

        const innerElem = await $('simple-greeting').$('p')
        expect(await innerElem.getText()).toBe('Hello, WebdriverIO! Does this work?')
    })
})
```

</TabItem>
</Tabs>

Тут WebdriverIO просто реекспортує [`@vitest/spy`](https://www.npmjs.com/package/@vitest/spy) — легковагу, сумісну з Jest реалізацію шпигунів, яку можна використовувати з матчерами [`expect`](/docs/api/expect-webdriverio) WebdriverIO. Більше документації щодо цих мок-функцій можна знайти на [сторінці проєкту Vitest](https://vitest.dev/api/mock.html).

Звісно, ви також можете встановити та імпортувати будь-який інший фреймворк для шпигунів, наприклад [SinonJS](https://sinonjs.org/), якщо він підтримує браузерне середовище.

## Модулі {#modules}

Мокуйте локальні модулі або спостерігайте за сторонніми бібліотеками, які викликаються в іншому коді, що дає змогу перевіряти аргументи, результат або навіть перевизначати їхню реалізацію.

Існує два способи мокування функцій: або створити мок-функцію для використання в тестовому коді, або написати ручний мок, щоб перевизначити залежність модуля.

### Мокування імпортів файлів {#mocking-file-imports}

Уявімо, що наш компонент імпортує допоміжний метод із файлу для обробки кліку.

```js title=utils.js
export function handleClick () {
    // реалізація обробника
}
```

У нашому компоненті обробник кліку використовується так:

```ts title=LitComponent.js
import { handleClick } from './utils.js'

@customElement('simple-button')
export class SimpleButton extends LitElement {
    render() {
        return html`<button @click="${handleClick}">Click me!</button>`
    }
}
```

Щоб замокати `handleClick` з `utils.js`, ми можемо використати метод `mock` у нашому тесті таким чином:

```js title=LitComponent.test.js
import { expect, $ } from '@wdio/globals'
import { mock, fn } from '@wdio/browser-runner'
import { html, render } from 'lit'

import { SimpleButton } from './LitComponent.ts'
import { handleClick } from './utils.js'

/**
 * мокуємо іменований експорт "handleClick" файлу `utils.ts`
 */
mock('./utils.ts', () => ({
    handleClick: fn()
}))

describe('Simple Button Component Test', () => {
    it('call click handler', async () => {
        render(html`<simple-button />`, document.body)
        await $('simple-button').$('button').click()
        expect(handleClick).toHaveBeenCalledTimes(1)
    })
})
```

### Мокування залежностей {#mocking-dependencies}

Припустимо, у нас є клас, який отримує користувачів з нашого API. Клас використовує [`axios`](https://github.com/axios/axios) для виклику API, а потім повертає атрибут data, що містить усіх користувачів:

```js title=users.js
import axios from 'axios';

class Users {
  static all() {
    return axios.get('/users.json').then(resp => resp.data)
  }
}

export default Users
```

Тепер, щоб протестувати цей метод без реального звернення до API (і, відповідно, без створення повільних і нестабільних тестів), ми можемо використати функцію `mock(...)`, щоб автоматично замокати модуль axios.

Після того як ми замокали модуль, ми можемо надати [`mockResolvedValue`](https://vitest.dev/api/mock.html#mockresolvedvalue) для `.get`, який повертає дані, що їх має перевіряти наш тест. По суті, ми кажемо, що хочемо, аби `axios.get('/users.json')` повертав фейкову відповідь.

```js title=users.test.js
import axios from 'axios'; // імпортує визначений мок
import { mock, fn } from '@wdio/browser-runner'

import Users from './users.js'

/**
 * мокуємо експорт за замовчуванням залежності `axios`
 */
mock('axios', () => ({
    default: {
        get: fn()
    }
}))

describe('User API', () => {
    it('should fetch users', async () => {
        const users = [{name: 'Bob'}]
        const resp = {data: users}
        axios.get.mockResolvedValue(resp)

        // або, залежно від вашого випадку, можна використати таке:
        // axios.get.mockImplementation(() => Promise.resolve(resp))

        const data = await Users.all()
        expect(data).toEqual(users)
    })
})
```

## Часткове мокування {#partials}

Можна замокати лише частину модуля, а решта модуля збереже свою справжню реалізацію:

```js title=foo-bar-baz.js
export const foo = 'foo';
export const bar = () => 'bar';
export default () => 'baz';
```

Оригінальний модуль буде передано у фабрику моку, яку можна використати, наприклад, для часткового мокування залежності:

```js
import { mock, fn } from '@wdio/browser-runner'
import defaultExport, { bar, foo } from './foo-bar-baz.js';

mock('./foo-bar-baz.js', async (originalModule) => {
    // Мокуємо експорт за замовчуванням та іменований експорт 'foo'
    // і передаємо іменований експорт з оригінального модуля
    return {
        __esModule: true,
        ...originalModule,
        default: fn(() => 'mocked baz'),
        foo: 'mocked foo',
    }
})

describe('partial mock', () => {
    it('should do a partial mock', () => {
        const defaultExportResult = defaultExport();
        expect(defaultExportResult).toBe('mocked baz');
        expect(defaultExport).toHaveBeenCalled();

        expect(foo).toBe('mocked foo');
        expect(bar()).toBe('bar');
    })
})
```

## Ручні моки {#manual-mocks}

Ручні моки визначаються шляхом написання модуля в підкаталозі `__mocks__/` (див. також опцію `automockDir`). Якщо модуль, який ви мокуєте, є модулем Node (наприклад, `lodash`), мок слід розмістити в каталозі `__mocks__`, і його буде замокано автоматично. Немає потреби явно викликати `mock('module_name')`.

Модулі з областю видимості (також відомі як scoped packages) можна замокати, створивши файл у структурі каталогів, що відповідає назві такого модуля. Наприклад, щоб замокати модуль `@scope/project-name`, створіть файл `__mocks__/@scope/project-name.js`, відповідно створивши каталог `@scope/`.

```
.
├── config
├── __mocks__
│   ├── axios.js
│   ├── lodash.js
│   └── @scope
│       └── project-name.js
├── node_modules
└── views
```

Коли для певного модуля існує ручний мок, WebdriverIO використовуватиме його під час явного виклику `mock('moduleName')`. Однак якщо automock встановлено в true, реалізація ручного моку використовуватиметься замість автоматично створеного моку, навіть якщо `mock('moduleName')` не викликано. Щоб відмовитися від такої поведінки, потрібно явно викликати `unmock('moduleName')` у тестах, які мають використовувати справжню реалізацію модуля, наприклад:

```js
import { unmock } from '@wdio/browser-runner'

unmock('lodash')
```

## Підняття (hoisting) {#hoisting}

Щоб мокування працювало в браузері, WebdriverIO переписує тестові файли та піднімає виклики моків над усім іншим кодом (див. також [цей допис у блозі](https://www.coolcomputerclub.com/posts/jest-hoist-await/) про проблему підняття в Jest). Це обмежує спосіб передачі змінних у резолвер моку, наприклад:

```js title=component.test.js
import dep from 'dependency'
const variable = 'foobar'

/**
 * ❌ це не працює, оскільки `dep` і `variable` не визначені всередині резолвера моку
 */
mock('./some/module.ts', () => ({
    exportA: dep,
    exportB: variable
}))
```

Щоб це виправити, потрібно визначити всі використовувані змінні всередині резолвера, наприклад:

```js title=component.test.js
/**
 * ✔️ це працює, оскільки всі змінні визначені всередині резолвера
 */
mock('./some/module.ts', async () => {
    const dep = await import('dependency')
    const variable = 'foobar'

    return {
        exportA: dep,
        exportB: variable
    }
})
```

## Запити {#requests}

Якщо вам потрібно мокувати запити браузера, наприклад виклики API, перейдіть до розділу [Моки та шпигуни запитів](/docs/mocksandspies).

У компонентних тестах використовуйте для `browser.mock()` абсолютний шаблон URL із фіксованим протоколом та іменем хоста, наприклад `https://api.webdriver.io/api/*`. Шаблон без хоста, як-от `*/api/*`, перехоплює кожен запит сторінки, включно з власним трафіком Vite та драйвера, який генерує browser runner.

Одинарний `*` також відповідає символам скісної риски. У рядковому шаблоні `**` — це те саме, що й `*`; в об'єкті `URLPattern` використовуйте одинарний `*`. Див. [створення моку](/docs/mocksandspies#creating-a-mock).