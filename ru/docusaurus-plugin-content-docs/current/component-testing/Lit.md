---
id: lit
title: Lit
description: "Настройка браузерного раннера WebdriverIO для веб-компонентов Lit и написание тестов, которые запрашивают элементы внутри вложенных shadow root."
---

Lit — это простая библиотека для создания быстрых и легковесных веб-компонентов. Тестировать веб-компоненты Lit с помощью WebdriverIO очень легко благодаря [селекторам shadow DOM](/docs/selectors#deep-selectors) в WebdriverIO: вы можете обращаться к элементам, вложенным в shadow root, всего одной командой.

## Настройка {#setup}

Чтобы настроить WebdriverIO в вашем проекте Lit, следуйте [инструкциям](/docs/component-testing#set-up) в нашей документации по тестированию компонентов. Для Lit не нужен пресет, так как веб-компоненты Lit не требуют компиляции — это чистые расширения веб-компонентов.

После настройки вы можете запустить тесты с помощью команды:

```sh
npx wdio run ./wdio.conf.js
```

## Написание тестов {#writing-tests}

Предположим, у вас есть следующий компонент Lit:

```ts title="./components/Component.ts"
import { LitElement, css, html } from 'lit'
import { customElement, property } from 'lit/decorators.js'

@customElement('simple-greeting')
export class SimpleGreeting extends LitElement {
    @property()
    name?: string = 'World'

    // Рендерим UI как функцию от состояния компонента
    render() {
        return html`<p>Hello, ${this.name}!</p>`
    }
}
```

Чтобы протестировать компонент, необходимо отрендерить его на тестовой странице перед началом теста и убедиться, что после теста он будет удалён:

```ts title="lit.test.js"
import expect from 'expect'
import { waitFor } from '@testing-library/dom'

// импортируем компонент Lit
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

Полный пример набора тестов компонентов WebdriverIO для Lit можно найти в нашем [репозитории с примерами](https://github.com/webdriverio/component-testing-examples/tree/main/lit-typescript-vite).