---
id: solid
title: SolidJS
description: "solid 프리셋으로 SolidJS 프로젝트에 WebdriverIO 브라우저 러너를 설정하고, 페이지에 렌더링되는 컴포넌트 테스트를 작성합니다."
---

[SolidJS](https://www.solidjs.com/)는 간단하고 성능이 뛰어난 반응성(reactivity)을 갖춘 사용자 인터페이스를 구축하기 위한 프레임워크입니다. WebdriverIO와 WebdriverIO의 [브라우저 러너](/docs/runner#browser-runner)를 사용하면 실제 브라우저에서 SolidJS 컴포넌트를 직접 테스트할 수 있습니다.

## 설정 {#setup}

SolidJS 프로젝트에 WebdriverIO를 설정하려면 컴포넌트 테스트 문서의 [지침](/docs/component-testing#set-up)을 따르세요. 러너 옵션에서 프리셋으로 `solid`를 선택해야 합니다. 예:

```js
// wdio.conf.js
export const config = {
    // ...
    runner: ['browser', {
        preset: 'solid'
    }],
    // ...
}
```

:::info

이미 [Vite](https://vitejs.dev/)를 개발 서버로 사용하고 있다면 `vite.config.ts`의 구성을 WebdriverIO 설정에서 그대로 재사용할 수도 있습니다. 자세한 내용은 [러너 옵션](/docs/runner#runner-options)의 `viteConfig`를 참조하세요.

:::

SolidJS 프리셋을 사용하려면 `vite-plugin-solid`가 설치되어 있어야 합니다:

```sh npm2yarn
npm install --save-dev vite-plugin-solid
```

그런 다음 다음 명령을 실행하여 테스트를 시작할 수 있습니다:

```sh
npx wdio run ./wdio.conf.js
```

## 테스트 작성 {#writing-tests}

다음과 같은 SolidJS 컴포넌트가 있다고 가정해 보겠습니다:

```html title="./components/Component.tsx"
import { createSignal } from 'solid-js'

function App() {
    const [theme, setTheme] = createSignal('light')

    const toggleTheme = () => {
        const nextTheme = theme() === 'light' ? 'dark' : 'light'
        setTheme(nextTheme)
    }

    return <button onClick={toggleTheme}>
        Current theme: {theme()}
    </button>
}

export default App
```

테스트에서는 `solid-js/web`의 `render` 메서드를 사용하여 컴포넌트를 테스트 페이지에 연결합니다. 컴포넌트와 상호작용할 때는 실제 사용자 상호작용에 더 가깝게 동작하는 WebdriverIO 명령을 사용하는 것을 권장합니다. 예:

```ts title="app.test.tsx"
import { expect } from '@wdio/globals'
import { render } from 'solid-js/web'

import App from './components/Component.jsx'

describe('Solid Component Testing', () => {
    /**
     * 모든 테스트마다 새로운 루트 컨테이너에
     * 컴포넌트를 렌더링하도록 보장합니다
     */
    let root: Element
    beforeEach(() => {
        if (root) {
            root.remove()
        }

        root = document.createElement('div')
        document.body.appendChild(root)
    })

    it('Test theme button toggle', async () => {
        render(<App />, root)
        const buttonEl = await $('button')

        await buttonEl.click()
        expect(buttonEl).toContainHTML('dark')
    })
})
```

SolidJS용 WebdriverIO 컴포넌트 테스트 스위트의 전체 예제는 [예제 저장소](https://github.com/webdriverio/component-testing-examples/tree/main/solidjs-typescript-vite)에서 확인할 수 있습니다.