---
id: vue
title: Vue.js
description: "Configura il browser runner di WebdriverIO per Vue.js, scrivi test dei componenti con Testing Library e testa componenti asincroni e applicazioni Nuxt."
---

[Vue.js](https://vuejs.org/) è un framework accessibile, performante e versatile per la creazione di interfacce utente web. Puoi testare i componenti Vue.js direttamente in un browser reale utilizzando WebdriverIO e il suo [browser runner](/docs/runner#browser-runner).

## Configurazione {#setup}

Per configurare WebdriverIO all'interno del tuo progetto Vue.js, segui le [istruzioni](/docs/component-testing#set-up) nella nostra documentazione sul component testing. Assicurati di selezionare `vue` come preset nelle opzioni del runner, ad esempio:

```js
// wdio.conf.js
export const config = {
    // ...
    runner: ['browser', {
        preset: 'vue'
    }],
    // ...
}
```

:::info

Se stai già utilizzando [Vite](https://vitejs.dev/) come server di sviluppo, puoi anche semplicemente riutilizzare la tua configurazione in `vite.config.ts` all'interno della configurazione di WebdriverIO. Per maggiori informazioni, consulta `viteConfig` nelle [opzioni del runner](/docs/runner#runner-options).

:::

Il preset Vue richiede che `@vitejs/plugin-vue` sia installato. Inoltre, consigliamo di utilizzare [Testing Library](https://testing-library.com/) per renderizzare il componente nella pagina di test. Pertanto dovrai installare le seguenti dipendenze aggiuntive:

```sh npm2yarn
npm install --save-dev @testing-library/vue @vitejs/plugin-vue
```

Puoi quindi avviare i test eseguendo:

```sh
npx wdio run ./wdio.conf.js
```

## Scrivere i Test {#writing-tests}

Supponendo di avere il seguente componente Vue.js:

```tsx title="./components/Component.vue"
<template>
    <div>
        <p>Times clicked: {{ count }}</p>
        <button @click="increment">increment</button>
    </div>
</template>

<script>
export default {
    data: () => ({
        count: 0,
    }),

    methods: {
        increment() {
            this.count++
        },
    },
}
</script>
```

Nel tuo test, renderizza il componente nel DOM ed esegui le asserzioni su di esso. Consigliamo di utilizzare [`@vue/test-utils`](https://test-utils.vuejs.org/) oppure [`@testing-library/vue`](https://testing-library.com/docs/vue-testing-library/intro/) per collegare il componente alla pagina di test. Per interagire con il componente, utilizza i comandi di WebdriverIO, poiché si comportano in modo più simile alle reali interazioni dell'utente, ad esempio:


<Tabs
  defaultValue="utils"
  values={[
    {label: '@vue/test-utils', value: 'utils'},
    {label: '@testing-library/vue', value: 'testinglib'}
 ]
}>
<TabItem value="utils">

```ts title="vue.test.js"
import { $, expect } from '@wdio/globals'
import { mount } from '@vue/test-utils'
import Component from './components/Component.vue'

describe('Vue Component Testing', () => {
    it('increments value on click', async () => {
        // Il metodo render restituisce una raccolta di utility per interrogare il tuo componente.
        const wrapper = mount(Component, { attachTo: document.body })
        expect(wrapper.text()).toContain('Times clicked: 0')

        const button = await $('aria/increment')

        // Invia un evento click nativo al nostro elemento button.
        await button.click()
        await button.click()

        expect(wrapper.text()).toContain('Times clicked: 2')
        await expect($('p=Times clicked: 2')).toExist() // stessa asserzione con WebdriverIO
    })
})
```

</TabItem>
<TabItem value="testinglib">

```ts title="vue.test.js"
import { $, expect } from '@wdio/globals'
import { render } from '@testing-library/vue'
import Component from './components/Component.vue'

describe('Vue Component Testing', () => {
    it('increments value on click', async () => {
        // Il metodo render restituisce una raccolta di utility per interrogare il tuo componente.
        const { getByText } = render(Component)

        // getByText restituisce il primo nodo corrispondente al testo fornito e
        // genera un errore se nessun elemento corrisponde o se ne viene trovato più di uno.
        getByText('Times clicked: 0')

        const button = await $(getByText('increment'))

        // Invia un evento click nativo al nostro elemento button.
        await button.click()
        await button.click()

        getByText('Times clicked: 2') // asserzione con Testing Library
        await expect($('p=Times clicked: 2')).toExist() // asserzione con WebdriverIO
    })
})
```

</TabItem>
</Tabs>

Puoi trovare un esempio completo di una suite di test dei componenti WebdriverIO per Vue.js nel nostro [repository di esempi](https://github.com/webdriverio/component-testing-examples/tree/main/vue-typescript-vite).

## Testare Componenti Asincroni in Vue3 {#testing-async-components-in-vue3}

Se stai utilizzando Vue v3 e stai testando [componenti asincroni](https://vuejs.org/guide/built-ins/suspense.html#async-setup) come il seguente:

```vue
<script setup>
const res = await fetch(...)
const posts = await res.json()
</script>

<template>
  {{ posts }}
</template>
```

Consigliamo di utilizzare [`@vue/test-utils`](https://www.npmjs.com/package/@vue/test-utils) e un piccolo wrapper suspense per far renderizzare il componente. Purtroppo [`@testing-library/vue`](https://github.com/testing-library/vue-testing-library/issues/230) non lo supporta ancora. Crea un file `helper.ts` con il seguente contenuto:

```ts
import { mount, type VueWrapper as VueWrapperImport } from '@vue/test-utils'
import { Suspense } from 'vue'

export type VueWrapper = VueWrapperImport<any>
const scheduler = typeof setImmediate === 'function' ? setImmediate : setTimeout

export function flushPromises(): Promise<void> {
  return new Promise((resolve) => {
    scheduler(resolve, 0)
  })
}

export function wrapInSuspense(
  component: ReturnType<typeof defineComponent>,
  { props }: { props: object },
): ReturnType<typeof defineComponent> {
  return defineComponent({
    render() {
      return h(
        'div',
        { id: 'root' },
        h(Suspense, null, {
          default() {
            return h(component, props)
          },
          fallback: h('div', 'fallback'),
        }),
      )
    },
  })
}

export function renderAsyncComponent(vueComponent: ReturnType<typeof defineComponent>, props: object): VueWrapper{
    const component = wrapInSuspense(vueComponent, { props })
    return mount(component, { attachTo: document.body })
}
```

Quindi importa e testa il componente come segue:

```ts
import { $, expect } from '@wdio/globals'

import { renderAsyncComponent, flushPromises, type VueWrapper } from './helpers.js'
import AsyncComponent from '/components/SomeAsyncComponent.vue'

describe('Testing Async Components', () => {
    let wrapper: VueWrapper

    it('should display component correctly', async () => {
        const props = {}
        wrapper = renderAsyncComponent(AsyncComponent, { props })
        await flushPromises()
        await expect($('...')).toBePresent()
    })

    afterEach(() => {
        wrapper.unmount()
    })
})
```

## Testare Componenti Vue in Nuxt {#testing-vue-components-in-nuxt}

Se stai utilizzando il framework web [Nuxt](https://nuxt.com/), WebdriverIO abiliterà automaticamente la funzionalità di [auto-import](https://nuxt.com/docs/guide/concepts/auto-imports) e renderà semplice testare i tuoi componenti Vue e le pagine Nuxt. Tuttavia, non è possibile supportare eventuali [moduli Nuxt](https://nuxt.com/modules) che potresti definire nella tua configurazione e che richiedono il contesto dell'applicazione Nuxt.

__I motivi sono i seguenti:__
- WebdriverIO non può avviare un'applicazione Nuxt esclusivamente in un ambiente browser
- Far dipendere troppo i test dei componenti dall'ambiente Nuxt crea complessità e consigliamo di eseguire questi test come test e2e

:::info

WebdriverIO fornisce anche un servizio per eseguire test e2e su applicazioni Nuxt, consulta [`webdriverio-community/wdio-nuxt-service`](https://github.com/webdriverio-community/wdio-nuxt-service) per maggiori informazioni.

:::

### Mocking dei composable integrati {#mocking-built-in-composables}

Nel caso in cui il tuo componente utilizzi un composable nativo di Nuxt, ad esempio [`useNuxtData`](https://nuxt.com/docs/api/composables/use-nuxt-data), WebdriverIO simulerà automaticamente queste funzioni e ti permetterà di modificarne il comportamento o di effettuare asserzioni su di esse, ad esempio:

```ts
import { mocked } from '@wdio/browser-runner'

// ad esempio, il tuo componente chiama `useNuxtData` nel modo seguente
// `const { data: posts } = useNuxtData('posts')`
// nel tuo test puoi effettuare asserzioni su di esso
expect(useNuxtData).toBeCalledWith('posts')
// e modificarne il comportamento
mocked(useNuxtData).mockReturnValue({
    data: [...]
})
```

### Gestione dei composable di terze parti {#handling-3rd-party-composables}

Tutti i [moduli di terze parti](https://nuxt.com/modules) che possono potenziare il tuo progetto Nuxt non possono essere simulati automaticamente. In questi casi è necessario simularli manualmente, ad esempio se la tua applicazione utilizza il plugin del modulo [Supabase](https://nuxt.com/modules/supabase):

```js title=""
export default defineNuxtConfig({
  modules: [
    "@nuxtjs/supabase",
    // ...
  ],
  // ...
});
```

e crei un'istanza di Supabase da qualche parte nei tuoi composable, ad esempio:

```ts
const superbase = useSupabaseClient()
```

il test fallirà a causa di:

```
ReferenceError: useSupabaseClient is not defined
```

In questo caso, consigliamo di simulare l'intero modulo che utilizza la funzione `useSupabaseClient` oppure di creare una variabile globale che simuli questa funzione, ad esempio:

```ts
import { fn } from '@wdio/browser-runner'
globalThis.useSupabaseClient = fn().mockReturnValue({})
```