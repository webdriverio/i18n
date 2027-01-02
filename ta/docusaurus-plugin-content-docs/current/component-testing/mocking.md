---
id: mocking
title: மாக்கிங்
description: "@wdio/browser-runner இலிருந்து fn, spyOn மற்றும் mock ஆகியவற்றைப் பயன்படுத்தி browser runner கூறு சோதனைகளில் functions, modules மற்றும் network requests ஆகியவற்றை மாக் செய்யுங்கள்."
---

சோதனைகளை எழுதும்போது, ஒரு உள் — அல்லது வெளிப்புற — சேவையின் "போலி" பதிப்பை உருவாக்க வேண்டிய தேவை விரைவில் அல்லது தாமதமாக வந்தே தீரும். இது பொதுவாக மாக்கிங் (mocking) என்று அழைக்கப்படுகிறது. WebdriverIO உங்களுக்கு உதவ utility functions-ஐ வழங்குகிறது. அவற்றை அணுக நீங்கள் `import { fn, spyOn, mock, unmock } from '@wdio/browser-runner'` செய்யலாம். கிடைக்கக்கூடிய மாக்கிங் utilities பற்றிய கூடுதல் தகவல்களை [API ஆவணங்களில்](/docs/api/modules#wdiobrowser-runner) காணலாம்.

## Functions {#functions}

உங்கள் கூறு சோதனைகளின் ஒரு பகுதியாக குறிப்பிட்ட function handlers அழைக்கப்படுகின்றனவா என்பதைச் சரிபார்க்க, `@wdio/browser-runner` module மாக்கிங் primitives-ஐ export செய்கிறது. இந்த functions அழைக்கப்பட்டனவா என்பதைச் சோதிக்க அவற்றை நீங்கள் பயன்படுத்தலாம். இந்த methods-ஐ பின்வருமாறு import செய்யலாம்:

```js
import { fn, spyOn } from '@wdio/browser-runner'
```

`fn`-ஐ import செய்வதன் மூலம் அதன் செயல்பாட்டைக் கண்காணிக்க ஒரு spy function-ஐ (mock) உருவாக்கலாம், மேலும் `spyOn` மூலம் ஏற்கனவே உருவாக்கப்பட்ட ஒரு object-இல் உள்ள method-ஐக் கண்காணிக்கலாம்.

<Tabs
  defaultValue="mocks"
  values={[
    {label: 'Mocks', value: 'mocks'},
    {label: 'Spies', value: 'spies'}
  ]
}>
<TabItem value="mocks">

முழு எடுத்துக்காட்டை [Component Testing Example](https://github.com/webdriverio/component-testing-examples/blob/main/react-typescript-vite/src/tests/LoginForm.test.tsx) repository-இல் காணலாம்.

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
         * handler அழைக்கப்பட்டதா என்பதைச் சரிபார்க்கவும்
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

முழு எடுத்துக்காட்டை [examples](https://github.com/webdriverio/webdriverio/blob/main/examples/wdio/browser-runner/lit.test.js) directory-இல் காணலாம்.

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

இங்கே WebdriverIO வெறுமனே [`@vitest/spy`](https://www.npmjs.com/package/@vitest/spy)-ஐ மீண்டும் export செய்கிறது. இது WebdriverIO-வின் [`expect`](/docs/api/expect-webdriverio) matchers உடன் பயன்படுத்தக்கூடிய, இலகுவான Jest-இணக்கமான spy செயலாக்கமாகும். இந்த mock functions பற்றிய கூடுதல் ஆவணங்களை [Vitest project page](https://vitest.dev/api/mock.html)-இல் காணலாம்.

நிச்சயமாக, browser சூழலை ஆதரிக்கும் வரை, [SinonJS](https://sinonjs.org/) போன்ற வேறு எந்த spy framework-ஐயும் நீங்கள் நிறுவி import செய்யலாம்.

## Modules {#modules}

வேறு ஏதேனும் code-இல் அழைக்கப்படும் local modules-ஐ மாக் செய்யவும் அல்லது third-party libraries-ஐக் கண்காணிக்கவும். இதன் மூலம் arguments, output ஆகியவற்றைச் சோதிக்கலாம் அல்லது அதன் செயலாக்கத்தையே மீண்டும் வரையறுக்கலாம்.

functions-ஐ மாக் செய்ய இரண்டு வழிகள் உள்ளன: சோதனை code-இல் பயன்படுத்த ஒரு mock function-ஐ உருவாக்குவது, அல்லது ஒரு module dependency-ஐ override செய்ய manual mock ஒன்றை எழுதுவது.

### File Imports-ஐ மாக் செய்தல் {#mocking-file-imports}

ஒரு click-ஐக் கையாள, நமது கூறு ஒரு கோப்பிலிருந்து utility method ஒன்றை import செய்கிறது என்று கற்பனை செய்து கொள்வோம்.

```js title=utils.js
export function handleClick () {
    // handler செயலாக்கம்
}
```

நமது கூறில் click handler பின்வருமாறு பயன்படுத்தப்படுகிறது:

```ts title=LitComponent.js
import { handleClick } from './utils.js'

@customElement('simple-button')
export class SimpleButton extends LitElement {
    render() {
        return html`<button @click="${handleClick}">Click me!</button>`
    }
}
```

`utils.js`-இலிருந்து `handleClick`-ஐ மாக் செய்ய, நமது சோதனையில் `mock` method-ஐ பின்வருமாறு பயன்படுத்தலாம்:

```js title=LitComponent.test.js
import { expect, $ } from '@wdio/globals'
import { mock, fn } from '@wdio/browser-runner'
import { html, render } from 'lit'

import { SimpleButton } from './LitComponent.ts'
import { handleClick } from './utils.js'

/**
 * `utils.ts` கோப்பின் "handleClick" named export-ஐ மாக் செய்யவும்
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

### Dependencies-ஐ மாக் செய்தல் {#mocking-dependencies}

நமது API-இலிருந்து users-ஐப் பெறும் ஒரு class நம்மிடம் இருப்பதாக வைத்துக் கொள்வோம். அந்த class API-ஐ அழைக்க [`axios`](https://github.com/axios/axios)-ஐப் பயன்படுத்தி, பின்னர் அனைத்து users-ஐயும் கொண்ட data attribute-ஐத் திருப்பி அனுப்புகிறது:

```js title=users.js
import axios from 'axios';

class Users {
  static all() {
    return axios.get('/users.json').then(resp => resp.data)
  }
}

export default Users
```

இப்போது, உண்மையில் API-ஐ அழைக்காமல் (அதனால் மெதுவான மற்றும் நிலையற்ற சோதனைகளை உருவாக்காமல்) இந்த method-ஐச் சோதிக்க, axios module-ஐ தானாக மாக் செய்ய `mock(...)` function-ஐப் பயன்படுத்தலாம்.

module-ஐ மாக் செய்தவுடன், நமது சோதனை சரிபார்க்க வேண்டிய data-வைத் திருப்பி அனுப்பும் ஒரு [`mockResolvedValue`](https://vitest.dev/api/mock.html#mockresolvedvalue)-ஐ `.get`-க்கு வழங்கலாம். உண்மையில், `axios.get('/users.json')` ஒரு போலி response-ஐத் திருப்பி அனுப்ப வேண்டும் என்று நாம் கூறுகிறோம்.

```js title=users.test.js
import axios from 'axios'; // வரையறுக்கப்பட்ட mock-ஐ import செய்கிறது
import { mock, fn } from '@wdio/browser-runner'

import Users from './users.js'

/**
 * `axios` dependency-இன் default export-ஐ மாக் செய்யவும்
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

        // அல்லது உங்கள் பயன்பாட்டைப் பொறுத்து பின்வருவதைப் பயன்படுத்தலாம்:
        // axios.get.mockImplementation(() => Promise.resolve(resp))

        const data = await Users.all()
        expect(data).toEqual(users)
    })
})
```

## Partials {#partials}

ஒரு module-இன் துணைப் பகுதிகளை மாக் செய்யலாம், மீதமுள்ள module அதன் உண்மையான செயலாக்கத்தையே வைத்துக் கொள்ளலாம்:

```js title=foo-bar-baz.js
export const foo = 'foo';
export const bar = () => 'bar';
export default () => 'baz';
```

அசல் module, mock factory-க்குள் அனுப்பப்படும். அதைப் பயன்படுத்தி, எடுத்துக்காட்டாக, ஒரு dependency-ஐ பகுதியளவில் மாக் செய்யலாம்:

```js
import { mock, fn } from '@wdio/browser-runner'
import defaultExport, { bar, foo } from './foo-bar-baz.js';

mock('./foo-bar-baz.js', async (originalModule) => {
    // default export மற்றும் 'foo' named export-ஐ மாக் செய்யவும்
    // அசல் module-இலிருந்து named export-ஐப் பரப்பவும்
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

## Manual Mocks {#manual-mocks}

Manual mocks, `__mocks__/` துணை directory-இல் (`automockDir` option-ஐயும் பார்க்கவும்) ஒரு module-ஐ எழுதுவதன் மூலம் வரையறுக்கப்படுகின்றன. நீங்கள் மாக் செய்யும் module ஒரு Node module ஆக இருந்தால் (எ.கா.: `lodash`), mock-ஐ `__mocks__` directory-இல் வைக்க வேண்டும், அது தானாகவே மாக் செய்யப்படும். `mock('module_name')`-ஐ வெளிப்படையாக அழைக்க வேண்டிய அவசியமில்லை.

Scoped modules-ஐ (scoped packages என்றும் அழைக்கப்படுகின்றன) அந்த scoped module-இன் பெயருடன் பொருந்தும் directory அமைப்பில் ஒரு கோப்பை உருவாக்குவதன் மூலம் மாக் செய்யலாம். எடுத்துக்காட்டாக, `@scope/project-name` எனப்படும் scoped module-ஐ மாக் செய்ய, `__mocks__/@scope/project-name.js` என்ற இடத்தில் ஒரு கோப்பை உருவாக்கி, அதற்கேற்ப `@scope/` directory-ஐ உருவாக்கவும்.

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

ஒரு குறிப்பிட்ட module-க்கு manual mock இருக்கும்போது, `mock('moduleName')`-ஐ வெளிப்படையாக அழைக்கும்போது WebdriverIO அந்த module-ஐப் பயன்படுத்தும். இருப்பினும், automock true என அமைக்கப்பட்டிருக்கும்போது, `mock('moduleName')` அழைக்கப்படாவிட்டாலும், தானாக உருவாக்கப்பட்ட mock-க்குப் பதிலாக manual mock செயலாக்கம் பயன்படுத்தப்படும். இந்த நடத்தையிலிருந்து விலக, உண்மையான module செயலாக்கத்தைப் பயன்படுத்த வேண்டிய சோதனைகளில் `unmock('moduleName')`-ஐ வெளிப்படையாக அழைக்க வேண்டும், எ.கா.:

```js
import { unmock } from '@wdio/browser-runner'

unmock('lodash')
```

## Hoisting {#hoisting}

browser-இல் மாக்கிங் வேலை செய்ய, WebdriverIO சோதனைக் கோப்புகளை மீண்டும் எழுதி, mock அழைப்புகளை மற்ற அனைத்திற்கும் மேலே hoist செய்கிறது (Jest-இல் உள்ள hoisting சிக்கல் பற்றிய [இந்த வலைப்பதிவு இடுகையையும்](https://www.coolcomputerclub.com/posts/jest-hoist-await/) பார்க்கவும்). இது mock resolver-க்குள் variables-ஐ அனுப்பும் முறையைக் கட்டுப்படுத்துகிறது, எ.கா.:

```js title=component.test.js
import dep from 'dependency'
const variable = 'foobar'

/**
 * ❌ `dep` மற்றும் `variable` ஆகியவை mock resolver-க்குள் வரையறுக்கப்படாததால் இது தோல்வியடைகிறது
 */
mock('./some/module.ts', () => ({
    exportA: dep,
    exportB: variable
}))
```

இதைச் சரிசெய்ய, பயன்படுத்தப்படும் அனைத்து variables-ஐயும் resolver-க்குள் வரையறுக்க வேண்டும், எ.கா.:

```js title=component.test.js
/**
 * ✔️ அனைத்து variables-உம் resolver-க்குள் வரையறுக்கப்பட்டுள்ளதால் இது வேலை செய்கிறது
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

## Requests {#requests}

API அழைப்புகள் போன்ற browser requests-ஐ மாக் செய்ய நீங்கள் விரும்பினால், [Request Mock and Spies](/docs/mocksandspies) பகுதிக்குச் செல்லவும்.

கூறு சோதனைகளில், `browser.mock()`-க்கு `https://api.webdriver.io/api/*` போன்ற நிலையான protocol மற்றும் hostname கொண்ட முழுமையான (absolute) URL pattern-ஐப் பயன்படுத்தவும். `*/api/*` போன்ற host இல்லாத pattern, browser runner-இன் சொந்த Vite மற்றும் driver traffic உட்பட, பக்கத்தின் ஒவ்வொரு request-ஐயும் இடைமறிக்கும்.

ஒற்றை `*` slashes-உடனும் பொருந்தும். ஒரு string pattern-இல், `**` என்பது `*`-க்குச் சமம்; ஒரு `URLPattern` object-இல், ஒற்றை `*`-ஐப் பயன்படுத்தவும். [mock ஒன்றை உருவாக்குதல்](/docs/mocksandspies#creating-a-mock) பகுதியைப் பார்க்கவும்.