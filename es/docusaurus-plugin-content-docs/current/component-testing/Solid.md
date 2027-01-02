---
id: solid
title: SolidJS
description: "Configura el browser runner de WebdriverIO para un proyecto SolidJS con el preset solid y escribe pruebas de componentes que se renderizan en la página."
---

[SolidJS](https://www.solidjs.com/) es un framework para construir interfaces de usuario con una reactividad simple y de alto rendimiento. Puedes probar componentes de SolidJS directamente en un navegador real usando WebdriverIO y su [browser runner](/docs/runner#browser-runner).

## Configuración {#setup}

Para configurar WebdriverIO dentro de tu proyecto SolidJS, sigue las [instrucciones](/docs/component-testing#set-up) de nuestra documentación de pruebas de componentes. Asegúrate de seleccionar `solid` como preset dentro de las opciones de tu runner, por ejemplo:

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

Si ya estás usando [Vite](https://vitejs.dev/) como servidor de desarrollo, también puedes reutilizar tu configuración de `vite.config.ts` dentro de tu configuración de WebdriverIO. Para más información, consulta `viteConfig` en las [opciones del runner](/docs/runner#runner-options).

:::

El preset de SolidJS requiere que `vite-plugin-solid` esté instalado:

```sh npm2yarn
npm install --save-dev vite-plugin-solid
```

Luego puedes iniciar las pruebas ejecutando:

```sh
npx wdio run ./wdio.conf.js
```

## Escribir pruebas {#writing-tests}

Supongamos que tienes el siguiente componente de SolidJS:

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

En tu prueba, usa el método `render` de `solid-js/web` para adjuntar el componente a la página de prueba. Para interactuar con el componente, recomendamos usar los comandos de WebdriverIO, ya que se comportan de forma más parecida a las interacciones reales de un usuario, por ejemplo:

```ts title="app.test.tsx"
import { expect } from '@wdio/globals'
import { render } from 'solid-js/web'

import App from './components/Component.jsx'

describe('Solid Component Testing', () => {
    /**
     * asegura que renderizamos el componente para cada prueba en un
     * nuevo contenedor raíz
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

Puedes encontrar un ejemplo completo de una suite de pruebas de componentes de WebdriverIO para SolidJS en nuestro [repositorio de ejemplos](https://github.com/webdriverio/component-testing-examples/tree/main/solidjs-typescript-vite).