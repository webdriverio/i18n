---
id: react
title: React
description: "react 프리셋으로 React 프로젝트에 WebdriverIO 브라우저 러너를 설정하고 Testing Library로 컴포넌트 테스트를 작성합니다."
---

[React](https://reactjs.org/)를 사용하면 인터랙티브한 UI를 손쉽게 만들 수 있습니다. 애플리케이션의 각 상태에 맞는 간단한 뷰를 설계하면, React는 데이터가 변경될 때 필요한 컴포넌트만 효율적으로 업데이트하고 렌더링합니다. WebdriverIO와 [브라우저 러너](/docs/runner#browser-runner)를 사용하면 실제 브라우저에서 React 컴포넌트를 직접 테스트할 수 있습니다.

## 설정 {#setup}

React 프로젝트에 WebdriverIO를 설정하려면 컴포넌트 테스트 문서의 [안내](/docs/component-testing#set-up)를 따르세요. 러너 옵션에서 프리셋으로 `react`를 선택해야 합니다. 예:

```js
// wdio.conf.js
export const config = {
    // ...
    runner: ['browser', {
        preset: 'react'
    }],
    // ...
}
```

:::info

이미 [Vite](https://vitejs.dev/)를 개발 서버로 사용하고 있다면, WebdriverIO 설정에서 `vite.config.ts`의 구성을 그대로 재사용할 수도 있습니다. 자세한 내용은 [러너 옵션](/docs/runner#runner-options)의 `viteConfig`를 참조하세요.

:::

React 프리셋을 사용하려면 `@vitejs/plugin-react`가 설치되어 있어야 합니다. 또한 컴포넌트를 테스트 페이지에 렌더링할 때 [Testing Library](https://testing-library.com/)를 사용하는 것을 권장합니다. 따라서 다음 추가 의존성을 설치해야 합니다:

```sh npm2yarn
npm install --save-dev @testing-library/react @vitejs/plugin-react
```

그런 다음 다음 명령어를 실행하여 테스트를 시작할 수 있습니다:

```sh
npx wdio run ./wdio.conf.js
```

## 테스트 작성 {#writing-tests}

다음과 같은 React 컴포넌트가 있다고 가정해 보겠습니다:

```tsx title="./components/Component.jsx"
import React, { useState } from 'react'

function App() {
    const [theme, setTheme] = useState('light')

    const toggleTheme = () => {
        const nextTheme = theme === 'light' ? 'dark' : 'light'
        setTheme(nextTheme)
    }

    return <button onClick={toggleTheme}>
        Current theme: {theme}
    </button>
}

export default App
```

테스트에서는 `@testing-library/react`의 `render` 메서드를 사용하여 컴포넌트를 테스트 페이지에 연결합니다. 컴포넌트와 상호작용할 때는 실제 사용자 상호작용에 더 가깝게 동작하는 WebdriverIO 명령어를 사용하는 것을 권장합니다. 예:

```ts title="app.test.tsx"
import { expect } from '@wdio/globals'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import * as matchers from '@testing-library/jest-dom/matchers'
expect.extend(matchers)

import App from './components/Component.jsx'

describe('React Component Testing', () => {
    it('Test theme button toggle', async () => {
        render(<App />)
        const buttonEl = screen.getByText(/Current theme/i)

        await $(buttonEl).click()
        expect(buttonEl).toContainHTML('dark')
    })
})
```

React용 WebdriverIO 컴포넌트 테스트 스위트의 전체 예제는 [예제 저장소](https://github.com/webdriverio/component-testing-examples/tree/main/react-typescript-vite)에서 확인할 수 있습니다.