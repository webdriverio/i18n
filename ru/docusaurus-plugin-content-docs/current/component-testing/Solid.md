---
id: solid
title: SolidJS
description: "Настройка браузерного раннера WebdriverIO для проекта на SolidJS с пресетом solid и написание компонентных тестов, которые рендерятся на странице."
---

[SolidJS](https://www.solidjs.com/) — это фреймворк для создания пользовательских интерфейсов с простой и производительной реактивностью. Вы можете тестировать компоненты SolidJS непосредственно в реальном браузере с помощью WebdriverIO и его [браузерного раннера](/docs/runner#browser-runner).

## Настройка {#setup}

Чтобы настроить WebdriverIO в вашем проекте на SolidJS, следуйте [инструкциям](/docs/component-testing#set-up) в нашей документации по компонентному тестированию. Обязательно выберите `solid` в качестве пресета в параметрах раннера, например:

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

Если вы уже используете [Vite](https://vitejs.dev/) в качестве сервера разработки, вы также можете просто повторно использовать свою конфигурацию из `vite.config.ts` в конфигурации WebdriverIO. Подробнее см. `viteConfig` в [параметрах раннера](/docs/runner#runner-options).

:::

Для пресета SolidJS требуется установить `vite-plugin-solid`:

```sh npm2yarn
npm install --save-dev vite-plugin-solid
```

Затем вы можете запустить тесты, выполнив:

```sh
npx wdio run ./wdio.conf.js
```

## Написание тестов {#writing-tests}

Допустим, у вас есть следующий компонент SolidJS:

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

В своём тесте используйте метод `render` из `solid-js/web`, чтобы прикрепить компонент к тестовой странице. Для взаимодействия с компонентом мы рекомендуем использовать команды WebdriverIO, так как они ведут себя ближе к реальным действиям пользователя, например:

```ts title="app.test.tsx"
import { expect } from '@wdio/globals'
import { render } from 'solid-js/web'

import App from './components/Component.jsx'

describe('Solid Component Testing', () => {
    /**
     * обеспечиваем рендеринг компонента для каждого теста
     * в новом корневом контейнере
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

Полный пример набора компонентных тестов WebdriverIO для SolidJS вы можете найти в нашем [репозитории с примерами](https://github.com/webdriverio/component-testing-examples/tree/main/solidjs-typescript-vite).