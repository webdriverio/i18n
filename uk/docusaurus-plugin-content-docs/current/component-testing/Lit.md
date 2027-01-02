---
id: lit
title: Lit
description: "Налаштуйте браузерний раннер WebdriverIO для вебкомпонентів Lit і пишіть тести, які шукають елементи всередині вкладених shadow root."
---

Lit — це проста бібліотека для створення швидких і легких вебкомпонентів. Тестувати вебкомпоненти Lit за допомогою WebdriverIO дуже легко завдяки [селекторам shadow DOM](/docs/selectors#deep-selectors) у WebdriverIO: ви можете шукати вкладені елементи в shadow root лише однією командою.

## Налаштування {#setup}

Щоб налаштувати WebdriverIO у вашому проєкті Lit, дотримуйтесь [інструкцій](/docs/component-testing#set-up) у нашій документації з тестування компонентів. Для Lit вам не потрібен пресет, оскільки вебкомпоненти Lit не потребують обробки компілятором — це чисті розширення вебкомпонентів.

Після налаштування ви можете запустити тести, виконавши:

```sh
npx wdio run ./wdio.conf.js
```

## Написання тестів {#writing-tests}

Припустимо, у вас є такий компонент Lit:

```ts title="./components/Component.ts"
import { LitElement, css, html } from 'lit'
import { customElement, property } from 'lit/decorators.js'

@customElement('simple-greeting')
export class SimpleGreeting extends LitElement {
    @property()
    name?: string = 'World'

    // Рендеримо UI як функцію від стану компонента
    render() {
        return html`<p>Hello, ${this.name}!</p>`
    }
}
```

Щоб протестувати компонент, вам потрібно відрендерити його на тестовій сторінці перед початком тесту та переконатися, що після тесту його буде прибрано:

```ts title="lit.test.js"
import expect from 'expect'
import { waitFor } from '@testing-library/dom'

// імпортуємо компонент Lit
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

Повний приклад набору тестів компонентів WebdriverIO для Lit ви можете знайти в нашому [репозиторії прикладів](https://github.com/webdriverio/component-testing-examples/tree/main/lit-typescript-vite).