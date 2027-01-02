---
id: svelte
title: Svelte
description: "Налаштуйте браузерний раннер WebdriverIO для проєкту Svelte за допомогою пресету svelte та пишіть тести компонентів із Testing Library."
---

[Svelte](https://svelte.dev/) — це радикально новий підхід до створення користувацьких інтерфейсів. Тоді як традиційні фреймворки, такі як React і Vue, виконують основну частину своєї роботи в браузері, Svelte переносить цю роботу на етап компіляції, який відбувається під час збирання вашого застосунку. Ви можете тестувати компоненти Svelte безпосередньо в реальному браузері за допомогою WebdriverIO та його [браузерного раннера](/docs/runner#browser-runner).

## Налаштування {#setup}

Щоб налаштувати WebdriverIO у вашому проєкті Svelte, дотримуйтесь [інструкцій](/docs/component-testing#set-up) у нашій документації з тестування компонентів. Обов'язково виберіть `svelte` як пресет у параметрах раннера, наприклад:

```js
// wdio.conf.js
export const config = {
    // ...
    runner: ['browser', {
        preset: 'svelte'
    }],
    // ...
}
```

:::info

Якщо ви вже використовуєте [Vite](https://vitejs.dev/) як сервер розробки, ви також можете просто повторно використати свою конфігурацію з `vite.config.ts` у конфігурації WebdriverIO. Для отримання додаткової інформації дивіться `viteConfig` у [параметрах раннера](/docs/runner#runner-options).

:::

Пресет Svelte потребує встановлення `@sveltejs/vite-plugin-svelte`. Також ми рекомендуємо використовувати [Testing Library](https://testing-library.com/) для рендерингу компонента на тестовій сторінці. Тому вам потрібно встановити такі додаткові залежності:

```sh npm2yarn
npm install --save-dev @testing-library/svelte @sveltejs/vite-plugin-svelte
```

Потім ви можете запустити тести, виконавши:

```sh
npx wdio run ./wdio.conf.js
```

## Написання тестів {#writing-tests}

Припустимо, у вас є такий компонент Svelte:

```html title="./components/Component.svelte"
<script>
    export let name

    let buttonText = 'Button'

    function handleClick() {
      buttonText = 'Button Clicked'
    }
</script>

<h1>Hello {name}!</h1>
<button on:click="{handleClick}">{buttonText}</button>
```

У своєму тесті використовуйте метод `render` з `@testing-library/svelte`, щоб додати компонент на тестову сторінку. Для взаємодії з компонентом ми рекомендуємо використовувати команди WebdriverIO, оскільки вони поводяться ближче до реальних дій користувача, наприклад:

```ts title="svelte.test.js"
import expect from 'expect'

import { render, fireEvent, screen } from '@testing-library/svelte'
import '@testing-library/jest-dom'

import Component from './components/Component.svelte'

describe('Svelte Component Testing', () => {
    it('changes button text on click', async () => {
        render(Component, { name: 'World' })
        const button = await $('button')
        await expect(button).toHaveText('Button')
        await button.click()
        await expect(button).toHaveText('Button Clicked')
    })
})
```

Повний приклад набору тестів компонентів WebdriverIO для Svelte ви можете знайти в нашому [репозиторії прикладів](https://github.com/webdriverio/component-testing-examples/tree/main/svelte-typescript-vite).