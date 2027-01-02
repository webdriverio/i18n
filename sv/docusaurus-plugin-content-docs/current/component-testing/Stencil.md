---
id: stencil
title: Stencil
description: "Konfigurera WebdriverIO:s browser runner för Stencil-komponenter, rendera dem med hjälpfunktionen render och vänta på elementuppdateringar."
---

[Stencil](https://stenciljs.com/) är ett bibliotek för att bygga återanvändbara, skalbara komponentbibliotek. Du kan testa Stencil-komponenter direkt i en riktig webbläsare med WebdriverIO och dess [browser runner](/docs/runner#browser-runner).

## Konfiguration {#setup}

För att konfigurera WebdriverIO i ditt Stencil-projekt, följ [instruktionerna](/docs/component-testing#set-up) i vår dokumentation om komponenttestning. Se till att välja `stencil` som preset i dina runner-alternativ, t.ex.:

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

Om du använder Stencil med ett ramverk som React eller Vue bör du behålla preset för dessa ramverk.

:::

Du kan sedan starta testerna genom att köra:

```sh
npx wdio run ./wdio.conf.ts
```

## Skriva tester {#writing-tests}

Anta att du har följande Stencil-komponenter:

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

Använd metoden `render` från `@wdio/browser-runner/stencil` i ditt test för att fästa komponenten på testsidan. För att interagera med komponenten rekommenderar vi att du använder WebdriverIO-kommandon eftersom de beter sig mer likt faktiska användarinteraktioner, t.ex.:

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

#### Renderingsalternativ {#render-options}

Metoden `render` tillhandahåller följande alternativ:

##### `components` {#components}

En array med komponenter som ska testas. Komponentklasser kan importeras till spec-filen, och sedan ska deras referens läggas till i `component`-arrayen för att kunna användas genom hela testet.

__Typ:__ `CustomElementConstructor[]`<br />
__Standard:__ `[]`

##### `flushQueue` {#flushqueue}

Om `false`, töms inte renderingskön vid den initiala testkonfigurationen.

__Typ:__ `boolean`<br />
__Standard:__ `true`

##### `template` {#template}

Den initiala JSX som används för att generera testet. Använd `template` när du vill initiera en komponent med hjälp av dess egenskaper istället för dess HTML-attribut. Den renderar den angivna mallen (JSX) i `document.body`.

__Typ:__ `JSX.Template`

##### `html` {#html}

Den initiala HTML som används för att generera testet. Detta kan vara användbart för att konstruera en samling komponenter som samverkar och för att tilldela HTML-attribut.

__Typ:__ `string`

##### `language` {#language}

Sätter det mockade `lang`-attributet på `<html>`.

__Typ:__ `string`

##### `autoApplyChanges` {#autoapplychanges}

Som standard måste alla ändringar av komponentens egenskaper och attribut anropa `env.waitForChanges()` för att testa uppdateringarna. Som ett alternativ tömmer `autoApplyChanges` kontinuerligt kön i bakgrunden.

__Typ:__ `boolean`<br />
__Standard:__ `false`

##### `attachStyles` {#attachstyles}

Som standard fästs inte stilar till DOM och de återspeglas inte i den serialiserade HTML:en. Om detta alternativ sätts till `true` inkluderas komponentens stilar i den serialiserbara utdatan.

__Typ:__ `boolean`<br />
__Standard:__ `false`

#### Renderingsmiljö {#render-environment}

Metoden `render` returnerar ett miljöobjekt som tillhandahåller vissa hjälpfunktioner för att hantera komponentens miljö.

##### `flushAll` {#flushall}

När ändringar har gjorts i en komponent, till exempel en uppdatering av en egenskap eller ett attribut, tillämpar testsidan inte ändringarna automatiskt. För att vänta på och tillämpa uppdateringen, anropa `await flushAll()`

__Typ:__ `() => void`

##### `unmount` {#unmount}

Tar bort containerelementet från DOM.

__Typ:__ `() => void`

##### `styles` {#styles}

Alla stilar som definieras av komponenter.

__Typ:__ `Record<string, string>`

##### `container` {#container}

Containerelementet som mallen renderas i.

__Typ:__ `HTMLElement`

##### `$container` {#container-1}

Containerelementet som ett WebdriverIO-element.

__Typ:__ `WebdriverIO.Element`

##### `root` {#root}

Mallens rotkomponent.

__Typ:__ `HTMLElement`

##### `$root` {#root-1}

Rotkomponenten som ett WebdriverIO-element.

__Typ:__ `WebdriverIO.Element`

### `waitForChanges` {#waitforchanges}

Hjälpmetod för att vänta på att komponenten ska bli redo.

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

## Elementuppdateringar {#element-updates}

Om du definierar egenskaper eller tillstånd i din Stencil-komponent måste du hantera när dessa ändringar ska tillämpas på komponenten så att den renderas om.


## Exempel {#examples}

Du hittar ett fullständigt exempel på en WebdriverIO-komponenttestsvit för Stencil i vårt [exempelrepository](https://github.com/webdriverio/component-testing-examples/tree/main/stencil-component-starter).