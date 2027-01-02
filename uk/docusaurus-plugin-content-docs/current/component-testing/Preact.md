---
id: preact
title: Preact
description: "Налаштуйте браузерний раннер WebdriverIO для проєкту Preact за допомогою пресету preact і пишіть тести компонентів за допомогою Testing Library."
---

[Preact](https://preactjs.com/) — це швидка альтернатива React розміром 3 кБ із тим самим сучасним API. Ви можете тестувати компоненти Preact безпосередньо в реальному браузері за допомогою WebdriverIO та його [браузерного раннера](/docs/runner#browser-runner).

## Налаштування {#setup}

Щоб налаштувати WebdriverIO у вашому проєкті Preact, дотримуйтесь [інструкцій](/docs/component-testing#set-up) у нашій документації з тестування компонентів. Обов'язково виберіть `preact` як пресет у параметрах раннера, наприклад:

```js
// wdio.conf.js
export const config = {
    // ...
    runner: ['browser', {
        preset: 'preact'
    }],
    // ...
}
```

:::info

Якщо ви вже використовуєте [Vite](https://vitejs.dev/) як сервер розробки, ви також можете просто повторно використати свою конфігурацію з `vite.config.ts` у конфігурації WebdriverIO. Для отримання додаткової інформації дивіться `viteConfig` у [параметрах раннера](/docs/runner#runner-options).

:::

Пресет Preact потребує встановлення `@preact/preset-vite`. Також ми рекомендуємо використовувати [Testing Library](https://testing-library.com/) для рендерингу компонента на тестовій сторінці. Тому вам потрібно встановити такі додаткові залежності:

```sh npm2yarn
npm install --save-dev @testing-library/preact @preact/preset-vite
```

Після цього ви можете запустити тести, виконавши:

```sh
npx wdio run ./wdio.conf.js
```

## Написання тестів {#writing-tests}

Припустимо, у вас є такий компонент Preact:

```tsx title="./components/Component.jsx"
import { h } from 'preact'
import { useState } from 'preact/hooks'

interface Props {
    initialCount: number
}

export function Counter({ initialCount }: Props) {
    const [count, setCount] = useState(initialCount)
    const increment = () => setCount(count + 1)

    return (
        <div>
            Current value: {count}
            <button onClick={increment}>Increment</button>
        </div>
    )
}

```

У своєму тесті використовуйте метод `render` з `@testing-library/preact`, щоб приєднати компонент до тестової сторінки. Для взаємодії з компонентом ми рекомендуємо використовувати команди WebdriverIO, оскільки вони поводяться ближче до реальних дій користувача, наприклад:

```ts title="app.test.tsx"
import { expect } from 'expect'
import { render, screen } from '@testing-library/preact'

import { Counter } from './components/PreactComponent.js'

describe('Preact Component Testing', () => {
    it('should increment after "Increment" button is clicked', async () => {
        const component = await $(render(<Counter initialCount={5} />))
        await expect(component).toHaveText(expect.stringContaining('Current value: 5'))

        const incrElem = await $(screen.getByText('Increment'))
        await incrElem.click()
        await expect(component).toHaveText(expect.stringContaining('Current value: 6'))
    })
})
```

Повний приклад набору тестів компонентів WebdriverIO для Preact ви можете знайти в нашому [репозиторії з прикладами](https://github.com/webdriverio/component-testing-examples/tree/main/preact-typescript-vite).