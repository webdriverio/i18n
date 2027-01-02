---
id: vue
title: Vue.js
description: "Vue.js-க்கான WebdriverIO browser runner-ஐ அமைத்து, Testing Library மூலம் component சோதனைகளை எழுதி, async components மற்றும் Nuxt பயன்பாடுகளைச் சோதிக்கவும்."
---

[Vue.js](https://vuejs.org/) என்பது வலை பயனர் இடைமுகங்களை உருவாக்குவதற்கான எளிதில் அணுகக்கூடிய, செயல்திறன் மிக்க மற்றும் பன்முகத்தன்மை கொண்ட ஒரு framework ஆகும். WebdriverIO மற்றும் அதன் [browser runner](/docs/runner#browser-runner) பயன்படுத்தி Vue.js components-ஐ நேரடியாக ஒரு உண்மையான உலாவியில் சோதிக்கலாம்.

## அமைப்பு {#setup}

உங்கள் Vue.js திட்டத்தில் WebdriverIO-ஐ அமைக்க, எங்கள் component testing ஆவணங்களில் உள்ள [வழிமுறைகளைப்](/docs/component-testing#set-up) பின்பற்றவும். உங்கள் runner options-இல் preset ஆக `vue` என்பதைத் தேர்ந்தெடுக்க உறுதிசெய்யவும், எ.கா.:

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

நீங்கள் ஏற்கனவே [Vite](https://vitejs.dev/)-ஐ development server ஆகப் பயன்படுத்தினால், `vite.config.ts`-இல் உள்ள உங்கள் configuration-ஐ உங்கள் WebdriverIO config-இல் மீண்டும் பயன்படுத்திக்கொள்ளலாம். மேலும் தகவலுக்கு, [runner options](/docs/runner#runner-options)-இல் `viteConfig` என்பதைப் பார்க்கவும்.

:::

Vue preset-க்கு `@vitejs/plugin-vue` நிறுவப்பட்டிருக்க வேண்டும். மேலும், component-ஐ சோதனைப் பக்கத்தில் render செய்ய [Testing Library](https://testing-library.com/)-ஐப் பயன்படுத்த பரிந்துரைக்கிறோம். எனவே, பின்வரும் கூடுதல் dependencies-ஐ நீங்கள் நிறுவ வேண்டும்:

```sh npm2yarn
npm install --save-dev @testing-library/vue @vitejs/plugin-vue
```

பின்னர் பின்வருவதை இயக்குவதன் மூலம் சோதனைகளைத் தொடங்கலாம்:

```sh
npx wdio run ./wdio.conf.js
```

## சோதனைகளை எழுதுதல் {#writing-tests}

உங்களிடம் பின்வரும் Vue.js component இருப்பதாகக் கொள்வோம்:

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

உங்கள் சோதனையில் component-ஐ DOM-இல் render செய்து, அதன் மீது assertions-ஐ இயக்கவும். Component-ஐ சோதனைப் பக்கத்துடன் இணைக்க [`@vue/test-utils`](https://test-utils.vuejs.org/) அல்லது [`@testing-library/vue`](https://testing-library.com/docs/vue-testing-library/intro/) ஆகியவற்றில் ஒன்றைப் பயன்படுத்த பரிந்துரைக்கிறோம். Component உடன் தொடர்புகொள்ள WebdriverIO commands-ஐப் பயன்படுத்தவும், ஏனெனில் அவை உண்மையான பயனர் தொடர்புகளுக்கு நெருக்கமாகச் செயல்படுகின்றன, எ.கா.:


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
        // render method உங்கள் component-ஐ query செய்வதற்கான utilities தொகுப்பை வழங்குகிறது.
        const wrapper = mount(Component, { attachTo: document.body })
        expect(wrapper.text()).toContain('Times clicked: 0')

        const button = await $('aria/increment')

        // நமது button element-க்கு ஒரு native click event-ஐ அனுப்பவும்.
        await button.click()
        await button.click()

        expect(wrapper.text()).toContain('Times clicked: 2')
        await expect($('p=Times clicked: 2')).toExist() // WebdriverIO உடன் அதே assertion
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
        // render method உங்கள் component-ஐ query செய்வதற்கான utilities தொகுப்பை வழங்குகிறது.
        const { getByText } = render(Component)

        // getByText வழங்கப்பட்ட text-உடன் பொருந்தும் முதல் node-ஐ வழங்குகிறது, மேலும்
        // எந்த elements-உம் பொருந்தவில்லை அல்லது ஒன்றுக்கு மேற்பட்டவை பொருந்தினால் error-ஐ எறிகிறது.
        getByText('Times clicked: 0')

        const button = await $(getByText('increment'))

        // நமது button element-க்கு ஒரு native click event-ஐ அனுப்பவும்.
        await button.click()
        await button.click()

        getByText('Times clicked: 2') // Testing Library உடன் assert செய்யவும்
        await expect($('p=Times clicked: 2')).toExist() // WebdriverIO உடன் assert செய்யவும்
    })
})
```

</TabItem>
</Tabs>

Vue.js-க்கான WebdriverIO component test suite-இன் முழுமையான உதாரணத்தை எங்கள் [example repository](https://github.com/webdriverio/component-testing-examples/tree/main/vue-typescript-vite)-இல் காணலாம்.

## Vue3-இல் Async Components-ஐச் சோதித்தல் {#testing-async-components-in-vue3}

நீங்கள் Vue v3-ஐப் பயன்படுத்தி, பின்வருவது போன்ற [async components](https://vuejs.org/guide/built-ins/suspense.html#async-setup)-ஐச் சோதிக்கிறீர்கள் என்றால்:

```vue
<script setup>
const res = await fetch(...)
const posts = await res.json()
</script>

<template>
  {{ posts }}
</template>
```

Component-ஐ render செய்ய [`@vue/test-utils`](https://www.npmjs.com/package/@vue/test-utils) மற்றும் ஒரு சிறிய suspense wrapper-ஐப் பயன்படுத்த பரிந்துரைக்கிறோம். துரதிர்ஷ்டவசமாக [`@testing-library/vue`](https://github.com/testing-library/vue-testing-library/issues/230) இதற்கு இன்னும் ஆதரவு வழங்கவில்லை. பின்வரும் உள்ளடக்கத்துடன் ஒரு `helper.ts` கோப்பை உருவாக்கவும்:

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

பின்னர் component-ஐ பின்வருமாறு import செய்து சோதிக்கவும்:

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

## Nuxt-இல் Vue Components-ஐச் சோதித்தல் {#testing-vue-components-in-nuxt}

நீங்கள் [Nuxt](https://nuxt.com/) என்ற web framework-ஐப் பயன்படுத்தினால், WebdriverIO தானாகவே [auto-import](https://nuxt.com/docs/guide/concepts/auto-imports) அம்சத்தை இயக்கி, உங்கள் Vue components மற்றும் Nuxt pages-ஐச் சோதிப்பதை எளிதாக்குகிறது. இருப்பினும், உங்கள் config-இல் நீங்கள் வரையறுக்கக்கூடிய மற்றும் Nuxt பயன்பாட்டின் context தேவைப்படும் எந்த [Nuxt modules](https://nuxt.com/modules)-உம் ஆதரிக்கப்பட முடியாது.

__அதற்கான காரணங்கள்:__
- WebdriverIO ஒரு Nuxt பயன்பாட்டை உலாவிச் சூழலில் மட்டும் தொடங்க முடியாது
- Component சோதனைகள் Nuxt சூழலை அதிகமாகச் சார்ந்திருப்பது சிக்கலை உருவாக்குகிறது, எனவே இந்தச் சோதனைகளை e2e சோதனைகளாக இயக்க பரிந்துரைக்கிறோம்

:::info

Nuxt பயன்பாடுகளில் e2e சோதனைகளை இயக்குவதற்கான ஒரு service-ஐயும் WebdriverIO வழங்குகிறது, தகவலுக்கு [`webdriverio-community/wdio-nuxt-service`](https://github.com/webdriverio-community/wdio-nuxt-service)-ஐப் பார்க்கவும்.

:::

### Built-in composables-ஐ mock செய்தல் {#mocking-built-in-composables}

உங்கள் component ஒரு native Nuxt composable-ஐப் பயன்படுத்தினால், எ.கா. [`useNuxtData`](https://nuxt.com/docs/api/composables/use-nuxt-data), WebdriverIO தானாகவே இந்த functions-ஐ mock செய்து, அவற்றின் நடத்தையை மாற்றவோ அல்லது அவற்றுக்கு எதிராக assert செய்யவோ உங்களை அனுமதிக்கிறது, எ.கா.:

```ts
import { mocked } from '@wdio/browser-runner'

// எ.கா. உங்கள் component `useNuxtData`-ஐ பின்வரும் வழியில் அழைக்கிறது
// `const { data: posts } = useNuxtData('posts')`
// உங்கள் சோதனையில் அதற்கு எதிராக assert செய்யலாம்
expect(useNuxtData).toBeCalledWith('posts')
// மற்றும் அவற்றின் நடத்தையை மாற்றலாம்
mocked(useNuxtData).mockReturnValue({
    data: [...]
})
```

### 3rd party composables-ஐக் கையாளுதல் {#handling-3rd-party-composables}

உங்கள் Nuxt திட்டத்தை மேம்படுத்தக்கூடிய அனைத்து [3rd party modules](https://nuxt.com/modules)-உம் தானாக mock செய்யப்பட முடியாது. அந்தச் சூழ்நிலைகளில் அவற்றை நீங்கள் கைமுறையாக mock செய்ய வேண்டும், எ.கா. உங்கள் பயன்பாடு [Supabase](https://nuxt.com/modules/supabase) module plugin-ஐப் பயன்படுத்துகிறது எனக் கொள்வோம்:

```js title=""
export default defineNuxtConfig({
  modules: [
    "@nuxtjs/supabase",
    // ...
  ],
  // ...
});
```

மேலும் உங்கள் composables-இல் எங்காவது Supabase-இன் ஒரு instance-ஐ உருவாக்குகிறீர்கள், எ.கா.:

```ts
const superbase = useSupabaseClient()
```

பின்வரும் காரணத்தால் சோதனை தோல்வியடையும்:

```
ReferenceError: useSupabaseClient is not defined
```

இங்கே, `useSupabaseClient` function-ஐப் பயன்படுத்தும் முழு module-ஐயும் mock செய்ய அல்லது இந்த function-ஐ mock செய்யும் ஒரு global variable-ஐ உருவாக்க பரிந்துரைக்கிறோம், எ.கா.:

```ts
import { fn } from '@wdio/browser-runner'
globalThis.useSupabaseClient = fn().mockReturnValue({})
```