---
id: pageobjects
title: 페이지 객체 패턴
description: "셀렉터와 페이지별 동작을 재사용 가능한 페이지 클래스로 옮겨 페이지 객체 패턴으로 테스트를 구조화하고, 이를 Vitest 테스트에 픽스처로 전달하세요."
---

WebdriverIO 버전 5는 페이지 객체 패턴(Page Object Pattern) 지원을 염두에 두고 설계되었습니다. "요소를 일급 시민으로(elements as first class citizens)" 다루는 원칙을 도입함으로써, 이제 이 패턴을 사용하여 대규모 테스트 스위트를 구축할 수 있습니다.

페이지 객체를 만드는 데 추가 패키지는 필요하지 않습니다. 깔끔하고 현대적인 클래스만으로도 필요한 모든 기능을 제공한다는 것이 밝혀졌습니다:

- 페이지 객체 간의 상속
- 요소의 지연 로딩(lazy loading)
- 메서드와 동작의 캡슐화

페이지 객체를 사용하는 목적은 모든 페이지 정보를 실제 테스트로부터 추상화하는 것입니다. 이상적으로는 특정 페이지에 고유한 모든 셀렉터나 특정 명령을 페이지 객체에 저장하여, 페이지를 완전히 재설계한 후에도 테스트를 계속 실행할 수 있도록 해야 합니다.

## 페이지 객체 만들기 {#making-a-page-object}

먼저 `Page.js`라고 부르는 메인 페이지 객체가 필요합니다. 이 객체에는 모든 페이지 객체가 상속받을 일반적인 셀렉터나 메서드가 포함됩니다.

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

우리는 항상 페이지 객체의 인스턴스를 `export`하며, 테스트 내에서 해당 인스턴스를 생성하지 않습니다. 엔드 투 엔드 테스트를 작성하고 있으므로, 각 HTTP 요청이 상태가 없는(stateless) 구조인 것처럼 페이지도 항상 상태가 없는 구조로 간주합니다.

물론 브라우저는 세션 정보를 가질 수 있으므로 세션에 따라 다른 페이지를 표시할 수 있지만, 이는 페이지 객체 내에 반영되어서는 안 됩니다. 이러한 종류의 상태 변경은 실제 테스트에 있어야 합니다.

첫 번째 페이지 테스트를 시작해 봅시다. 데모 목적으로 [Elemental Selenium](http://elementalselenium.com)의 [The Internet](http://the-internet.herokuapp.com) 웹사이트를 실험 대상으로 사용합니다. [로그인 페이지](http://the-internet.herokuapp.com/login)에 대한 페이지 객체 예제를 만들어 보겠습니다.

## 셀렉터 `Get` 하기 {#get--ing-your-selectors}

첫 번째 단계는 `login.page` 객체에 필요한 모든 중요한 셀렉터를 getter 함수로 작성하는 것입니다:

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

getter 함수에서 셀렉터를 정의하는 것이 조금 이상해 보일 수 있지만, 정말 유용합니다. 이 함수들은 객체를 생성할 때가 아니라 _속성에 접근할 때_ 평가됩니다. 이를 통해 요소에 대해 동작을 수행하기 전에 항상 요소를 요청하게 됩니다.

## 명령 체이닝 {#chaining-commands}

WebdriverIO는 내부적으로 명령의 마지막 결과를 기억합니다. 요소 명령과 동작 명령을 체이닝하면, 이전 명령에서 요소를 찾고 그 결과를 사용하여 동작을 실행합니다. 이를 통해 셀렉터(첫 번째 매개변수)를 제거할 수 있으며, 명령은 다음과 같이 간단해집니다:

```js
await LoginPage.username.setValue('Max Mustermann')
```

이는 기본적으로 다음과 같습니다:

```js
let elem = await $('#username')
await elem.setValue('Max Mustermann')
```

또는

```js
await $('#username').setValue('Max Mustermann')
```

## 테스트에서 페이지 객체 사용하기 {#using-page-objects-in-your-tests}

페이지에 필요한 요소와 메서드를 정의한 후에는 해당 페이지에 대한 테스트를 작성할 수 있습니다. 페이지 객체를 사용하기 위해 해야 할 일은 그것을 `import`(또는 `require`)하는 것뿐입니다. 그게 전부입니다!

이미 생성된 페이지 객체 인스턴스를 export했기 때문에, import하면 바로 사용할 수 있습니다.

assertion 프레임워크를 사용하면 테스트를 더욱 표현력 있게 만들 수 있습니다:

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

구조적인 측면에서 스펙 파일과 페이지 객체를 서로 다른 디렉토리로 분리하는 것이 좋습니다. 또한 각 페이지 객체에 `.page.js`라는 확장자를 붙일 수 있습니다. 이렇게 하면 페이지 객체를 import한다는 것이 더 명확해집니다.

## 픽스처로서의 페이지 객체 {#page-objects-as-fixtures}

[Vitest 프레임워크](vitest-framework)를 사용하면 공유 인스턴스를 import하는 대신 페이지 객체를 [Vitest 픽스처](https://vitest.dev/guide/test-context.html#test-extend)로 테스트에 전달할 수 있습니다. 그러면 각 테스트는 새로운 페이지 객체를 받고, 필요한 페이지를 시그니처에 선언하며, 픽스처가 테스트 전후로 실행하는 설정 및 정리 작업(페이지 열기, 로그인, 로그아웃)에 의존할 수 있습니다. Mocha, Jasmine, Cucumber에는 픽스처가 없으므로 해당 프레임워크에서는 계속 export된 인스턴스를 사용하세요.

픽스처가 자체 객체를 생성할 수 있도록 인스턴스와 함께 클래스도 export하세요:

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

`test.extend`로 픽스처를 한 번 정의하세요. `use()` 이전의 코드는 설정(setup)이고, 이후의 코드는 정리(teardown)이며, 픽스처는 다른 픽스처를 구조 분해(destructuring)하여 해당 픽스처에 의존할 수 있습니다:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

import { LoginPage } from './pageobjects/login.page.js'
import { SecurePage } from './pageobjects/secure.page.js'

type PageFixtures = {
    loginPage: LoginPage
    securePage: SecurePage
}

export const test = base.extend<PageFixtures>({
    // Vitest는 픽스처를 사용하지 않더라도 첫 번째 인자를 구조 분해하도록 요구합니다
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

스펙 파일에서 해당 `test`를 import하고 이름으로 페이지 객체를 요청하세요. 픽스처는 이를 사용하는 테스트에서만 실행되므로, 첫 번째 테스트에서는 `securePage`(그리고 이에 필요한 로그인)가 건너뛰어집니다:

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

`expect`는 전역 WebdriverIO assertion 라이브러리입니다. `vitest`에서 import하지 마세요([전역 변수와 TypeScript](vitest-framework#globals-and-typescript) 참조).

픽스처는 `test.concurrent`에서도 작동합니다. 픽스처의 설정과 정리는 테스트 내부에서 실행되므로, 해당 명령들은 테스트 자체의 창을 대상으로 합니다. 로그인하는 픽스처에는 `parallelMode: 'userContexts'`를 사용하세요. `'contexts'`를 사용하면 모든 동시 테스트가 쿠키를 공유하므로, 한 테스트의 로그아웃이 다른 테스트의 세션을 종료시키기 때문입니다:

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

## 더 나아가기 {#going-further}

이것이 WebdriverIO로 페이지 객체를 작성하는 기본 원칙입니다. 하지만 이보다 훨씬 더 복잡한 페이지 객체 구조를 만들 수 있습니다! 예를 들어, 모달을 위한 특정 페이지 객체를 만들거나, 거대한 페이지 객체를 메인 페이지 객체를 상속하는 여러 클래스(각각 전체 웹 페이지의 다른 부분을 나타냄)로 분할할 수 있습니다. 이 패턴은 페이지 정보를 테스트로부터 분리할 수 있는 많은 기회를 제공하며, 이는 프로젝트와 테스트 수가 증가할 때 테스트 스위트를 구조화되고 명확하게 유지하는 데 중요합니다.

이 예제(그리고 더 많은 페이지 객체 예제)는 GitHub의 [`example` 폴더](https://github.com/webdriverio/webdriverio/tree/main/examples/pageobject)에서 찾을 수 있습니다.