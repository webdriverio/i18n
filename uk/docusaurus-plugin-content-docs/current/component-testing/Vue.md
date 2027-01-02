---
id: vue
title: Vue.js
description: "Налаштуйте браузерний раннер WebdriverIO для Vue.js, пишіть тести компонентів за допомогою Testing Library та тестуйте асинхронні компоненти й застосунки Nuxt."
---

[Vue.js](https://vuejs.org/) — це доступний, продуктивний і універсальний фреймворк для створення вебінтерфейсів користувача. Ви можете тестувати компоненти Vue.js безпосередньо в реальному браузері за допомогою WebdriverIO та його [браузерного раннера](/docs/runner#browser-runner).

## Налаштування {#setup}

Щоб налаштувати WebdriverIO у вашому проєкті Vue.js, дотримуйтесь [інструкцій](/docs/component-testing#set-up) у нашій документації з тестування компонентів. Переконайтеся, що ви вибрали `vue` як пресет у параметрах раннера, наприклад:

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

Якщо ви вже використовуєте [Vite](https://vitejs.dev/) як сервер розробки, ви також можете просто повторно використати свою конфігурацію з `vite.config.ts` у конфігурації WebdriverIO. Для отримання додаткової інформації дивіться `viteConfig` у [параметрах раннера](/docs/runner#runner-options).

:::

Пресет Vue потребує встановлення `@vitejs/plugin-vue`. Також ми рекомендуємо використовувати [Testing Library](https://testing-library.com/) для рендерингу компонента на тестовій сторінці. Тому вам потрібно встановити такі додаткові залежності:

```sh npm2yarn
npm install --save-dev @testing-library/vue @vitejs/plugin-vue
```

Потім ви можете запустити тести, виконавши:

```sh
npx wdio run ./wdio.conf.js
```

## Написання тестів {#writing-tests}

Припустимо, у вас є такий компонент Vue.js:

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

У своєму тесті відрендеріть компонент у DOM і виконайте над ним перевірки. Ми рекомендуємо використовувати [`@vue/test-utils`](https://test-utils.vuejs.org/) або [`@testing-library/vue`](https://testing-library.com/docs/vue-testing-library/intro/), щоб приєднати компонент до тестової сторінки. Для взаємодії з компонентом використовуйте команди WebdriverIO, оскільки вони поводяться ближче до реальних дій користувача, наприклад:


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
        // Метод render повертає набір утиліт для запитів до вашого компонента.
        const wrapper = mount(Component, { attachTo: document.body })
        expect(wrapper.text()).toContain('Times clicked: 0')

        const button = await $('aria/increment')

        // Надсилаємо нативну подію кліку нашому елементу кнопки.
        await button.click()
        await button.click()

        expect(wrapper.text()).toContain('Times clicked: 2')
        await expect($('p=Times clicked: 2')).toExist() // та сама перевірка з WebdriverIO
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
        // Метод render повертає набір утиліт для запитів до вашого компонента.
        const { getByText } = render(Component)

        // getByText повертає перший вузол, що відповідає вказаному тексту, і
        // викидає помилку, якщо жоден елемент не збігається або знайдено більше одного збігу.
        getByText('Times clicked: 0')

        const button = await $(getByText('increment'))

        // Надсилаємо нативну подію кліку нашому елементу кнопки.
        await button.click()
        await button.click()

        getByText('Times clicked: 2') // перевірка з Testing Library
        await expect($('p=Times clicked: 2')).toExist() // перевірка з WebdriverIO
    })
})
```

</TabItem>
</Tabs>

Повний приклад набору тестів компонентів WebdriverIO для Vue.js ви можете знайти в нашому [репозиторії прикладів](https://github.com/webdriverio/component-testing-examples/tree/main/vue-typescript-vite).

## Тестування асинхронних компонентів у Vue3 {#testing-async-components-in-vue3}

Якщо ви використовуєте Vue v3 і тестуєте [асинхронні компоненти](https://vuejs.org/guide/built-ins/suspense.html#async-setup), як-от наведений нижче:

```vue
<script setup>
const res = await fetch(...)
const posts = await res.json()
</script>

<template>
  {{ posts }}
</template>
```

Ми рекомендуємо використовувати [`@vue/test-utils`](https://www.npmjs.com/package/@vue/test-utils) і невелику обгортку suspense, щоб відрендерити компонент. На жаль, [`@testing-library/vue`](https://github.com/testing-library/vue-testing-library/issues/230) поки що не підтримує цього. Створіть файл `helper.ts` з таким вмістом:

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

Потім імпортуйте та протестуйте компонент таким чином:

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

## Тестування компонентів Vue у Nuxt {#testing-vue-components-in-nuxt}

Якщо ви використовуєте вебфреймворк [Nuxt](https://nuxt.com/), WebdriverIO автоматично ввімкне функцію [автоімпорту](https://nuxt.com/docs/guide/concepts/auto-imports) і спростить тестування ваших компонентів Vue та сторінок Nuxt. Однак будь-які [модулі Nuxt](https://nuxt.com/modules), які ви можете визначити у своїй конфігурації і які потребують контексту застосунку Nuxt, не можуть підтримуватися.

__Причини цього такі:__
- WebdriverIO не може ініціалізувати застосунок Nuxt лише в середовищі браузера
- Надмірна залежність тестів компонентів від середовища Nuxt створює складність, тому ми рекомендуємо запускати такі тести як e2e-тести

:::info

WebdriverIO також надає сервіс для запуску e2e-тестів у застосунках Nuxt, дивіться [`webdriverio-community/wdio-nuxt-service`](https://github.com/webdriverio-community/wdio-nuxt-service) для отримання інформації.

:::

### Мокування вбудованих composables {#mocking-built-in-composables}

Якщо ваш компонент використовує нативний composable Nuxt, наприклад [`useNuxtData`](https://nuxt.com/docs/api/composables/use-nuxt-data), WebdriverIO автоматично замокає ці функції та дозволить вам змінювати їхню поведінку або виконувати перевірки щодо них, наприклад:

```ts
import { mocked } from '@wdio/browser-runner'

// наприклад, ваш компонент викликає `useNuxtData` таким чином
// `const { data: posts } = useNuxtData('posts')`
// у своєму тесті ви можете виконати перевірку щодо нього
expect(useNuxtData).toBeCalledWith('posts')
// і змінити його поведінку
mocked(useNuxtData).mockReturnValue({
    data: [...]
})
```

### Обробка сторонніх composables {#handling-3rd-party-composables}

Усі [сторонні модулі](https://nuxt.com/modules), які можуть розширити можливості вашого проєкту Nuxt, не можуть бути замоковані автоматично. У таких випадках вам потрібно замокати їх вручну, наприклад, якщо ваш застосунок використовує плагін модуля [Supabase](https://nuxt.com/modules/supabase):

```js title=""
export default defineNuxtConfig({
  modules: [
    "@nuxtjs/supabase",
    // ...
  ],
  // ...
});
```

і ви створюєте екземпляр Supabase десь у своїх composables, наприклад:

```ts
const superbase = useSupabaseClient()
```

тест завершиться невдачею через:

```
ReferenceError: useSupabaseClient is not defined
```

У цьому випадку ми рекомендуємо або замокати весь модуль, який використовує функцію `useSupabaseClient`, або створити глобальну змінну, яка мокає цю функцію, наприклад:

```ts
import { fn } from '@wdio/browser-runner'
globalThis.useSupabaseClient = fn().mockReturnValue({})
```