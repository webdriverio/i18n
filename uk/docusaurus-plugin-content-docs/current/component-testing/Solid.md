---
id: solid
title: SolidJS
description: "Налаштуйте браузерний раннер WebdriverIO для проєкту SolidJS за допомогою пресету solid і пишіть тести компонентів, які рендеряться на сторінці."
---

[SolidJS](https://www.solidjs.com/) — це фреймворк для створення користувацьких інтерфейсів із простою та продуктивною реактивністю. Ви можете тестувати компоненти SolidJS безпосередньо в реальному браузері за допомогою WebdriverIO та його [браузерного раннера](/docs/runner#browser-runner).

## Налаштування {#setup}

Щоб налаштувати WebdriverIO у вашому проєкті SolidJS, дотримуйтесь [інструкцій](/docs/component-testing#set-up) у нашій документації з тестування компонентів. Обов'язково виберіть `solid` як пресет у параметрах раннера, наприклад:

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

Якщо ви вже використовуєте [Vite](https://vitejs.dev/) як сервер розробки, ви також можете просто повторно використати свою конфігурацію з `vite.config.ts` у конфігурації WebdriverIO. Докладніше дивіться `viteConfig` у [параметрах раннера](/docs/runner#runner-options).

:::

Пресет SolidJS потребує встановлення `vite-plugin-solid`:

```sh npm2yarn
npm install --save-dev vite-plugin-solid
```

Потім ви можете запустити тести, виконавши:

```sh
npx wdio run ./wdio.conf.js
```

## Написання тестів {#writing-tests}

Припустимо, у вас є такий компонент SolidJS:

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

У своєму тесті використовуйте метод `render` з `solid-js/web`, щоб прикріпити компонент до тестової сторінки. Для взаємодії з компонентом ми рекомендуємо використовувати команди WebdriverIO, оскільки вони поводяться ближче до реальних дій користувача, наприклад:

```ts title="app.test.tsx"
import { expect } from '@wdio/globals'
import { render } from 'solid-js/web'

import App from './components/Component.jsx'

describe('Solid Component Testing', () => {
    /**
     * переконуємося, що компонент рендериться для кожного тесту
     * в новому кореневому контейнері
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

Повний приклад набору тестів компонентів WebdriverIO для SolidJS ви можете знайти в нашому [репозиторії прикладів](https://github.com/webdriverio/component-testing-examples/tree/main/solidjs-typescript-vite).