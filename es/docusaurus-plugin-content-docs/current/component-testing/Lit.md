---
id: lit
title: Lit
description: "Configura el browser runner de WebdriverIO para componentes web de Lit y escribe pruebas que consulten elementos dentro de shadow roots anidados."
---

Lit es una biblioteca sencilla para crear componentes web rápidos y ligeros. Probar componentes web de Lit con WebdriverIO es muy fácil gracias a los [selectores de shadow DOM](/docs/selectors#deep-selectors) de WebdriverIO, con los que puedes consultar elementos anidados en shadow roots con un solo comando.

## Configuración {#setup}

Para configurar WebdriverIO en tu proyecto de Lit, sigue las [instrucciones](/docs/component-testing#set-up) de nuestra documentación sobre pruebas de componentes. Para Lit no necesitas un preset, ya que los componentes web de Lit no necesitan pasar por un compilador; son mejoras puras de componentes web.

Una vez configurado, puedes iniciar las pruebas ejecutando:

```sh
npx wdio run ./wdio.conf.js
```

## Escribir pruebas {#writing-tests}

Supongamos que tienes el siguiente componente de Lit:

```ts title="./components/Component.ts"
import { LitElement, css, html } from 'lit'
import { customElement, property } from 'lit/decorators.js'

@customElement('simple-greeting')
export class SimpleGreeting extends LitElement {
    @property()
    name?: string = 'World'

    // Renderiza la interfaz de usuario como una función del estado del componente
    render() {
        return html`<p>Hello, ${this.name}!</p>`
    }
}
```

Para probar el componente, tienes que renderizarlo en la página de prueba antes de que comience la prueba y asegurarte de que se limpie después:

```ts title="lit.test.js"
import expect from 'expect'
import { waitFor } from '@testing-library/dom'

// importar el componente de Lit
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

Puedes encontrar un ejemplo completo de una suite de pruebas de componentes de WebdriverIO para Lit en nuestro [repositorio de ejemplos](https://github.com/webdriverio/component-testing-examples/tree/main/lit-typescript-vite).