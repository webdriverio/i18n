---
id: react
title: React
description: "Налаштуйте браузерний ранер WebdriverIO для проєкту React за допомогою пресету react і пишіть тести компонентів з Testing Library."
---

[React](https://reactjs.org/) робить створення інтерактивних інтерфейсів легким. Створюйте прості представлення для кожного стану вашого застосунку, і React ефективно оновлюватиме та рендеритиме саме ті компоненти, які потрібно, коли ваші дані змінюються. Ви можете тестувати компоненти React безпосередньо в реальному браузері за допомогою WebdriverIO та його [браузерного ранера](/docs/runner#browser-runner).

## Налаштування {#setup}

Щоб налаштувати WebdriverIO у вашому проєкті React, дотримуйтесь [інструкцій](/docs/component-testing#set-up) у нашій документації з тестування компонентів. Обов'язково виберіть `react` як пресет у параметрах вашого ранера, наприклад:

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

Якщо ви вже використовуєте [Vite](https://vitejs.dev/) як сервер розробки, ви також можете просто повторно використати свою конфігурацію з `vite.config.ts` у конфігурації WebdriverIO. Для отримання додаткової інформації дивіться `viteConfig` у [параметрах ранера](/docs/runner#runner-options).

:::

Пресет React потребує встановленого `@vitejs/plugin-react`. Також ми рекомендуємо використовувати [Testing Library](https://testing-library.com/) для рендерингу компонента на тестовій сторінці. Тому вам потрібно встановити такі додаткові залежності:

```sh npm2yarn
npm install --save-dev @testing-library/react @vitejs/plugin-react
```

Після цього ви можете запустити тести, виконавши:

```sh
npx wdio run ./wdio.conf.js
```

## Написання тестів {#writing-tests}

Припустимо, у вас є такий компонент React:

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

У своєму тесті використовуйте метод `render` з `@testing-library/react`, щоб прикріпити компонент до тестової сторінки. Для взаємодії з компонентом ми рекомендуємо використовувати команди WebdriverIO, оскільки вони поводяться ближче до реальних дій користувача, наприклад:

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

Повний приклад набору тестів компонентів WebdriverIO для React ви можете знайти в нашому [репозиторії прикладів](https://github.com/webdriverio/component-testing-examples/tree/main/react-typescript-vite).