---
id: stencil
title: Stencil
description: "Налаштуйте браузерний ранер WebdriverIO для компонентів Stencil, рендерте їх за допомогою хелпера render та очікуйте на оновлення елементів."
---

[Stencil](https://stenciljs.com/) — це бібліотека для створення багаторазових, масштабованих бібліотек компонентів. Ви можете тестувати компоненти Stencil безпосередньо в реальному браузері за допомогою WebdriverIO та його [браузерного ранера](/docs/runner#browser-runner).

## Налаштування {#setup}

Щоб налаштувати WebdriverIO у вашому проєкті Stencil, дотримуйтесь [інструкцій](/docs/component-testing#set-up) у нашій документації з компонентного тестування. Обов'язково виберіть `stencil` як пресет у параметрах вашого ранера, наприклад:

```js
// wdio.conf.js
export const config = {
    // ...
    runner: ['browser', {
        preset: 'stencil'
    }],
    // ...
}
```

:::info

Якщо ви використовуєте Stencil разом із фреймворком, таким як React або Vue, вам слід залишити пресет для цих фреймворків.

:::

Потім ви можете запустити тести, виконавши:

```sh
npx wdio run ./wdio.conf.ts
```

## Написання тестів {#writing-tests}

Припустимо, у вас є такі компоненти Stencil:

```tsx title="./components/Component.tsx"
import { Component, Prop, h } from '@stencil/core'

@Component({
    tag: 'my-name',
    shadow: true
})
export class MyName {
    @Prop() name: string

    normalize(name: string): string {
        if (name) {
            return name.slice(0, 1).toUpperCase() + name.slice(1).toLowerCase()
        }
        return ''
    }

    render() {
        return (
            <div class="text">
                <p>Hello! My name is {this.normalize(this.name)}.</p>
            </div>
        )
    }
}
```

### `render` {#render}

У вашому тесті використовуйте метод `render` з `@wdio/browser-runner/stencil`, щоб приєднати компонент до тестової сторінки. Для взаємодії з компонентом ми рекомендуємо використовувати команди WebdriverIO, оскільки вони поводяться ближче до реальних дій користувача, наприклад:

```tsx title="app.test.tsx"
import { expect } from '@wdio/globals'
import { render } from '@wdio/browser-runner/stencil'

import MyNameComponent from './components/Component.tsx'

describe('Stencil Component Testing', () => {
    it('should render component correctly', async () => {
        await render({
            components: [MyNameComponent],
            template: () => (
                <my-name name={'stencil'}></my-name>
            )
        })
        await expect($('.text')).toHaveText('Hello! My name is Stencil.')
    })
})
```

#### Параметри рендерингу {#render-options}

Метод `render` надає такі параметри:

##### `components` {#components}

Масив компонентів для тестування. Класи компонентів можна імпортувати у файл специфікації, а потім додати посилання на них до масиву `component`, щоб використовувати їх упродовж усього тесту.

__Тип:__ `CustomElementConstructor[]`<br />
__За замовчуванням:__ `[]`

##### `flushQueue` {#flushqueue}

Якщо `false`, черга рендерингу не очищується під час початкового налаштування тесту.

__Тип:__ `boolean`<br />
__За замовчуванням:__ `true`

##### `template` {#template}

Початковий JSX, який використовується для створення тесту. Використовуйте `template`, коли хочете ініціалізувати компонент за допомогою його властивостей, а не HTML-атрибутів. Він відрендерить вказаний шаблон (JSX) у `document.body`.

__Тип:__ `JSX.Template`

##### `html` {#html}

Початковий HTML, який використовується для створення тесту. Це може бути корисно для побудови набору компонентів, що працюють разом, і призначення HTML-атрибутів.

__Тип:__ `string`

##### `language` {#language}

Встановлює змодельований атрибут `lang` для `<html>`.

__Тип:__ `string`

##### `autoApplyChanges` {#autoapplychanges}

За замовчуванням для тестування будь-яких змін властивостей і атрибутів компонента необхідно викликати `env.waitForChanges()`. Як альтернатива, `autoApplyChanges` безперервно очищує чергу у фоновому режимі.

__Тип:__ `boolean`<br />
__За замовчуванням:__ `false`

##### `attachStyles` {#attachstyles}

За замовчуванням стилі не приєднуються до DOM і не відображаються в серіалізованому HTML. Встановлення цього параметра в `true` додасть стилі компонента до серіалізованого виводу.

__Тип:__ `boolean`<br />
__За замовчуванням:__ `false`

#### Середовище рендерингу {#render-environment}

Метод `render` повертає об'єкт середовища, який надає певні допоміжні утиліти для керування середовищем компонента.

##### `flushAll` {#flushall}

Після внесення змін до компонента, наприклад оновлення властивості чи атрибута, тестова сторінка не застосовує зміни автоматично. Щоб дочекатися оновлення та застосувати його, викличте `await flushAll()`

__Тип:__ `() => void`

##### `unmount` {#unmount}

Видаляє елемент-контейнер із DOM.

__Тип:__ `() => void`

##### `styles` {#styles}

Усі стилі, визначені компонентами.

__Тип:__ `Record<string, string>`

##### `container` {#container}

Елемент-контейнер, у якому рендериться шаблон.

__Тип:__ `HTMLElement`

##### `$container` {#container-1}

Елемент-контейнер як елемент WebdriverIO.

__Тип:__ `WebdriverIO.Element`

##### `root` {#root}

Кореневий компонент шаблону.

__Тип:__ `HTMLElement`

##### `$root` {#root-1}

Кореневий компонент як елемент WebdriverIO.

__Тип:__ `WebdriverIO.Element`

### `waitForChanges` {#waitforchanges}

Допоміжний метод для очікування готовності компонента.

```ts
import { render, waitForChanges } from '@wdio/browser-runner/stencil'
import { MyComponent } from './component.tsx'

const page = render({
    components: [MyComponent],
    html: '<my-component></my-component>'
})

expect(page.root.querySelector('div')).not.toBeDefined()
await waitForChanges()
expect(page.root.querySelector('div')).toBeDefined()
```

## Оновлення елементів {#element-updates}

Якщо ви визначаєте властивості або стани у своєму компоненті Stencil, вам потрібно керувати тим, коли ці зміни мають бути застосовані до компонента для його повторного рендерингу.


## Приклади {#examples}

Повний приклад набору компонентних тестів WebdriverIO для Stencil можна знайти в нашому [репозиторії прикладів](https://github.com/webdriverio/component-testing-examples/tree/main/stencil-component-starter).