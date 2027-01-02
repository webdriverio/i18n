---
id: mocking
title: 모킹
description: "@wdio/browser-runner의 fn, spyOn, mock을 사용하여 브라우저 러너 컴포넌트 테스트에서 함수, 모듈 및 네트워크 요청을 모킹합니다."
---

테스트를 작성하다 보면 내부 또는 외부 서비스의 "가짜" 버전을 만들어야 하는 상황이 반드시 찾아옵니다. 이를 일반적으로 모킹(mocking)이라고 합니다. WebdriverIO는 이를 돕기 위한 유틸리티 함수를 제공합니다. `import { fn, spyOn, mock, unmock } from '@wdio/browser-runner'`를 통해 사용할 수 있습니다. 사용 가능한 모킹 유틸리티에 대한 자세한 내용은 [API 문서](/docs/api/modules#wdiobrowser-runner)를 참조하세요.

## 함수 {#functions}

컴포넌트 테스트의 일부로 특정 함수 핸들러가 호출되는지 검증하기 위해, `@wdio/browser-runner` 모듈은 이러한 함수가 호출되었는지 테스트하는 데 사용할 수 있는 모킹 프리미티브를 내보냅니다. 다음과 같이 이 메서드들을 가져올 수 있습니다:

```js
import { fn, spyOn } from '@wdio/browser-runner'
```

`fn`을 가져오면 실행을 추적하는 스파이 함수(mock)를 만들 수 있으며, `spyOn`을 사용하면 이미 생성된 객체의 메서드를 추적할 수 있습니다.

<Tabs
  defaultValue="mocks"
  values={[
    {label: 'Mocks', value: 'mocks'},
    {label: 'Spies', value: 'spies'}
  ]
}>
<TabItem value="mocks">

전체 예제는 [Component Testing Example](https://github.com/webdriverio/component-testing-examples/blob/main/react-typescript-vite/src/tests/LoginForm.test.tsx) 저장소에서 확인할 수 있습니다.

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
         * 핸들러가 호출되었는지 검증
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

전체 예제는 [examples](https://github.com/webdriverio/webdriverio/blob/main/examples/wdio/browser-runner/lit.test.js) 디렉터리에서 확인할 수 있습니다.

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

WebdriverIO는 여기서 [`@vitest/spy`](https://www.npmjs.com/package/@vitest/spy)를 그대로 다시 내보냅니다. 이는 WebdriverIO의 [`expect`](/docs/api/expect-webdriverio) 매처와 함께 사용할 수 있는 가벼운 Jest 호환 스파이 구현체입니다. 이러한 모의 함수에 대한 자세한 문서는 [Vitest 프로젝트 페이지](https://vitest.dev/api/mock.html)에서 확인할 수 있습니다.

물론 브라우저 환경을 지원하기만 한다면 [SinonJS](https://sinonjs.org/) 등 다른 스파이 프레임워크를 설치하여 가져와 사용할 수도 있습니다.

## 모듈 {#modules}

다른 코드에서 호출되는 로컬 모듈을 모킹하거나 서드파티 라이브러리를 관찰하여, 인수와 출력을 테스트하거나 구현을 재정의할 수도 있습니다.

함수를 모킹하는 방법은 두 가지입니다. 테스트 코드에서 사용할 모의 함수를 만들거나, 모듈 의존성을 재정의하는 수동 모킹을 작성하는 것입니다.

### 파일 임포트 모킹하기 {#mocking-file-imports}

컴포넌트가 클릭을 처리하기 위해 파일에서 유틸리티 메서드를 가져온다고 가정해 봅시다.

```js title=utils.js
export function handleClick () {
    // 핸들러 구현
}
```

컴포넌트에서는 클릭 핸들러가 다음과 같이 사용됩니다:

```ts title=LitComponent.js
import { handleClick } from './utils.js'

@customElement('simple-button')
export class SimpleButton extends LitElement {
    render() {
        return html`<button @click="${handleClick}">Click me!</button>`
    }
}
```

`utils.js`의 `handleClick`을 모킹하려면 테스트에서 다음과 같이 `mock` 메서드를 사용할 수 있습니다:

```js title=LitComponent.test.js
import { expect, $ } from '@wdio/globals'
import { mock, fn } from '@wdio/browser-runner'
import { html, render } from 'lit'

import { SimpleButton } from './LitComponent.ts'
import { handleClick } from './utils.js'

/**
 * `utils.ts` 파일의 named export "handleClick"을 모킹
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

### 의존성 모킹하기 {#mocking-dependencies}

API에서 사용자를 가져오는 클래스가 있다고 가정해 봅시다. 이 클래스는 [`axios`](https://github.com/axios/axios)를 사용하여 API를 호출한 다음 모든 사용자를 포함하는 data 속성을 반환합니다:

```js title=users.js
import axios from 'axios';

class Users {
  static all() {
    return axios.get('/users.json').then(resp => resp.data)
  }
}

export default Users
```

이제 실제로 API를 호출하지 않고(느리고 깨지기 쉬운 테스트를 만들지 않고) 이 메서드를 테스트하기 위해, `mock(...)` 함수를 사용하여 axios 모듈을 자동으로 모킹할 수 있습니다.

모듈을 모킹하고 나면 `.get`에 대해 테스트에서 검증하려는 데이터를 반환하는 [`mockResolvedValue`](https://vitest.dev/api/mock.html#mockresolvedvalue)를 제공할 수 있습니다. 사실상 `axios.get('/users.json')`이 가짜 응답을 반환하도록 지정하는 것입니다.

```js title=users.test.js
import axios from 'axios'; // 정의된 mock을 가져옴
import { mock, fn } from '@wdio/browser-runner'

import Users from './users.js'

/**
 * `axios` 의존성의 default export를 모킹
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

        // 사용 사례에 따라 다음과 같이 사용할 수도 있습니다:
        // axios.get.mockImplementation(() => Promise.resolve(resp))

        const data = await Users.all()
        expect(data).toEqual(users)
    })
})
```

## 부분 모킹 {#partials}

모듈의 일부만 모킹하고 나머지는 실제 구현을 유지할 수 있습니다:

```js title=foo-bar-baz.js
export const foo = 'foo';
export const bar = () => 'bar';
export default () => 'baz';
```

원본 모듈이 mock 팩토리에 전달되므로, 이를 사용하여 의존성을 부분적으로 모킹할 수 있습니다:

```js
import { mock, fn } from '@wdio/browser-runner'
import defaultExport, { bar, foo } from './foo-bar-baz.js';

mock('./foo-bar-baz.js', async (originalModule) => {
    // default export와 named export 'foo'를 모킹하고
    // 원본 모듈의 named export를 전달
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

## 수동 모킹 {#manual-mocks}

수동 모킹은 `__mocks__/` 하위 디렉터리(`automockDir` 옵션도 참조)에 모듈을 작성하여 정의합니다. 모킹하려는 모듈이 Node 모듈(예: `lodash`)인 경우, mock을 `__mocks__` 디렉터리에 배치하면 자동으로 모킹됩니다. `mock('module_name')`을 명시적으로 호출할 필요가 없습니다.

스코프 모듈(스코프 패키지라고도 함)은 스코프 모듈의 이름과 일치하는 디렉터리 구조에 파일을 만들어 모킹할 수 있습니다. 예를 들어 `@scope/project-name`이라는 스코프 모듈을 모킹하려면 `@scope/` 디렉터리를 적절히 생성하여 `__mocks__/@scope/project-name.js`에 파일을 만드세요.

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

특정 모듈에 대한 수동 mock이 존재하면, WebdriverIO는 `mock('moduleName')`을 명시적으로 호출할 때 해당 모듈을 사용합니다. 하지만 automock이 true로 설정된 경우, `mock('moduleName')`이 호출되지 않더라도 자동으로 생성된 mock 대신 수동 mock 구현이 사용됩니다. 이 동작을 원하지 않는다면 실제 모듈 구현을 사용해야 하는 테스트에서 `unmock('moduleName')`을 명시적으로 호출해야 합니다. 예:

```js
import { unmock } from '@wdio/browser-runner'

unmock('lodash')
```

## 호이스팅 {#hoisting}

브라우저에서 모킹이 작동하도록 하기 위해 WebdriverIO는 테스트 파일을 재작성하여 mock 호출을 다른 모든 코드보다 위로 호이스팅합니다(Jest의 호이스팅 문제에 대해서는 [이 블로그 게시물](https://www.coolcomputerclub.com/posts/jest-hoist-await/)도 참조하세요). 이로 인해 mock 리졸버에 변수를 전달하는 방식이 제한됩니다. 예:

```js title=component.test.js
import dep from 'dependency'
const variable = 'foobar'

/**
 * ❌ `dep`와 `variable`이 mock 리졸버 내부에 정의되어 있지 않으므로 실패합니다
 */
mock('./some/module.ts', () => ({
    exportA: dep,
    exportB: variable
}))
```

이를 해결하려면 사용하는 모든 변수를 리졸버 내부에 정의해야 합니다. 예:

```js title=component.test.js
/**
 * ✔️ 모든 변수가 리졸버 내부에 정의되어 있으므로 작동합니다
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

## 요청 {#requests}

API 호출과 같은 브라우저 요청을 모킹하려는 경우 [Request Mock and Spies](/docs/mocksandspies) 섹션을 참조하세요.

컴포넌트 테스트에서는 `browser.mock()`에 `https://api.webdriver.io/api/*`와 같이 프로토콜과 호스트 이름이 고정된 절대 URL 패턴을 사용하세요. `*/api/*`와 같이 호스트가 없는 패턴은 브라우저 러너 자체의 Vite 및 드라이버 트래픽을 포함하여 페이지의 모든 요청을 가로챕니다.

단일 `*`는 슬래시와도 일치합니다. 문자열 패턴에서 `**`는 `*`와 동일하며, `URLPattern` 객체에서는 단일 `*`를 사용하세요. [mock 생성하기](/docs/mocksandspies#creating-a-mock)를 참조하세요.