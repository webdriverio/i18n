---
id: lit
title: Lit
description: "Lit 웹 컴포넌트를 위한 WebdriverIO 브라우저 러너를 설정하고 중첩된 shadow root 내부의 요소를 쿼리하는 테스트를 작성합니다."
---

Lit은 빠르고 가벼운 웹 컴포넌트를 만들기 위한 간단한 라이브러리입니다. WebdriverIO의 [shadow DOM 선택자](/docs/selectors#deep-selectors) 덕분에 단 하나의 명령어로 shadow root 안에 중첩된 요소를 쿼리할 수 있어, WebdriverIO로 Lit 웹 컴포넌트를 테스트하는 것은 매우 쉽습니다.

## Setup {#setup}

Lit 프로젝트에 WebdriverIO를 설정하려면 컴포넌트 테스트 문서의 [안내](/docs/component-testing#set-up)를 따르세요. Lit 웹 컴포넌트는 컴파일러를 거칠 필요가 없는 순수한 웹 컴포넌트 확장이므로, Lit에서는 프리셋이 필요하지 않습니다.

설정이 완료되면 다음 명령어를 실행하여 테스트를 시작할 수 있습니다:

```sh
npx wdio run ./wdio.conf.js
```

## Writing Tests {#writing-tests}

다음과 같은 Lit 컴포넌트가 있다고 가정해 보겠습니다:

```ts title="./components/Component.ts"
import { LitElement, css, html } from 'lit'
import { customElement, property } from 'lit/decorators.js'

@customElement('simple-greeting')
export class SimpleGreeting extends LitElement {
    @property()
    name?: string = 'World'

    // 컴포넌트 상태에 따라 UI를 렌더링합니다
    render() {
        return html`<p>Hello, ${this.name}!</p>`
    }
}
```

컴포넌트를 테스트하려면 테스트가 시작되기 전에 컴포넌트를 테스트 페이지에 렌더링하고, 테스트가 끝난 후에는 정리되도록 해야 합니다:

```ts title="lit.test.js"
import expect from 'expect'
import { waitFor } from '@testing-library/dom'

// Lit 컴포넌트 가져오기
import './components/Component.ts'

describe('Lit Component testing', () => {
    let elem: HTMLElement

    beforeEach(() => {
        elem = document.createElement('simple-greeting')
    })

    it('should render component', async () => {
        elem.setAttribute('name', 'WebdriverIO')
        document.body.appendChild(elem)

        await waitFor(() => {
            expect(elem.shadowRoot.textContent).toBe('Hello, WebdriverIO!')
        })
    })

    afterEach(() => {
        elem.remove()
    })
})
```

Lit을 위한 WebdriverIO 컴포넌트 테스트 스위트의 전체 예제는 [예제 저장소](https://github.com/webdriverio/component-testing-examples/tree/main/lit-typescript-vite)에서 확인할 수 있습니다.