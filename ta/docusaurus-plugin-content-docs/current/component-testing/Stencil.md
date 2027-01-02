---
id: stencil
title: Stencil
description: "Stencil காம்போனென்ட்களுக்கான WebdriverIO பிரவுசர் ரன்னரை அமைத்து, render ஹெல்பர் மூலம் அவற்றை ரெண்டர் செய்து, எலிமென்ட் புதுப்பிப்புகளுக்காகக் காத்திருங்கள்."
---

[Stencil](https://stenciljs.com/) என்பது மீண்டும் பயன்படுத்தக்கூடிய, அளவிடக்கூடிய காம்போனென்ட் லைப்ரரிகளை உருவாக்குவதற்கான ஒரு லைப்ரரி ஆகும். WebdriverIO மற்றும் அதன் [பிரவுசர் ரன்னர்](/docs/runner#browser-runner) மூலம் Stencil காம்போனென்ட்களை நேரடியாக ஒரு உண்மையான பிரவுசரில் சோதிக்கலாம்.

## அமைப்பு {#setup}

உங்கள் Stencil திட்டத்தில் WebdriverIO-வை அமைக்க, எங்கள் காம்போனென்ட் டெஸ்டிங் ஆவணங்களில் உள்ள [வழிமுறைகளைப்](/docs/component-testing#set-up) பின்பற்றவும். உங்கள் ரன்னர் விருப்பங்களில் `stencil`-ஐ preset ஆகத் தேர்ந்தெடுப்பதை உறுதிசெய்யவும், எ.கா.:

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

நீங்கள் Stencil-ஐ React அல்லது Vue போன்ற ஃப்ரேம்வொர்க்குடன் பயன்படுத்தினால், அந்த ஃப்ரேம்வொர்க்குகளுக்கான preset-ஐயே வைத்திருக்க வேண்டும்.

:::

பின்னர் பின்வருவதை இயக்குவதன் மூலம் சோதனைகளைத் தொடங்கலாம்:

```sh
npx wdio run ./wdio.conf.ts
```

## சோதனைகளை எழுதுதல் {#writing-tests}

உங்களிடம் பின்வரும் Stencil காம்போனென்ட்கள் உள்ளன என்று வைத்துக்கொள்வோம்:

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

உங்கள் சோதனையில், காம்போனென்டை சோதனைப் பக்கத்தில் இணைக்க `@wdio/browser-runner/stencil`-இலிருந்து `render` மெத்தடைப் பயன்படுத்தவும். காம்போனென்டுடன் ஊடாட, WebdriverIO கட்டளைகளைப் பயன்படுத்த பரிந்துரைக்கிறோம், ஏனெனில் அவை உண்மையான பயனர் ஊடாடல்களுக்கு நெருக்கமாகச் செயல்படுகின்றன, எ.கா.:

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

#### ரெண்டர் விருப்பங்கள் {#render-options}

`render` மெத்தட் பின்வரும் விருப்பங்களை வழங்குகிறது:

##### `components` {#components}

சோதிக்க வேண்டிய காம்போனென்ட்களின் ஒரு array. காம்போனென்ட் கிளாஸ்களை spec கோப்பில் import செய்யலாம், பின்னர் சோதனை முழுவதும் பயன்படுத்த அவற்றின் குறிப்பை `component` array-இல் சேர்க்க வேண்டும்.

__வகை:__ `CustomElementConstructor[]`<br />
__இயல்புநிலை:__ `[]`

##### `flushQueue` {#flushqueue}

`false` என்றால், ஆரம்ப சோதனை அமைப்பில் render queue-வை flush செய்யாது.

__வகை:__ `boolean`<br />
__இயல்புநிலை:__ `true`

##### `template` {#template}

சோதனையை உருவாக்கப் பயன்படுத்தப்படும் ஆரம்ப JSX. ஒரு காம்போனென்டை அதன் HTML attributes-க்குப் பதிலாக அதன் properties-ஐப் பயன்படுத்தி துவக்க விரும்பும்போது `template`-ஐப் பயன்படுத்தவும். இது குறிப்பிடப்பட்ட template-ஐ (JSX) `document.body`-இல் ரெண்டர் செய்யும்.

__வகை:__ `JSX.Template`

##### `html` {#html}

சோதனையை உருவாக்கப் பயன்படுத்தப்படும் ஆரம்ப HTML. ஒன்றாகச் செயல்படும் காம்போனென்ட்களின் தொகுப்பை உருவாக்கவும், HTML attributes-ஐ ஒதுக்கவும் இது பயனுள்ளதாக இருக்கும்.

__வகை:__ `string`

##### `language` {#language}

`<html>`-இல் mock செய்யப்பட்ட `lang` attribute-ஐ அமைக்கிறது.

__வகை:__ `string`

##### `autoApplyChanges` {#autoapplychanges}

இயல்பாக, காம்போனென்ட் properties மற்றும் attributes-இல் செய்யப்படும் எந்த மாற்றங்களையும் சோதிக்க `env.waitForChanges()` அழைக்கப்பட வேண்டும். ஒரு விருப்பமாக, `autoApplyChanges` பின்னணியில் queue-வைத் தொடர்ந்து flush செய்கிறது.

__வகை:__ `boolean`<br />
__இயல்புநிலை:__ `false`

##### `attachStyles` {#attachstyles}

இயல்பாக, styles DOM-உடன் இணைக்கப்படுவதில்லை, மேலும் அவை serialize செய்யப்பட்ட HTML-இல் பிரதிபலிப்பதில்லை. இந்த விருப்பத்தை `true` என அமைப்பது காம்போனென்டின் styles-ஐ serialize செய்யக்கூடிய வெளியீட்டில் சேர்க்கும்.

__வகை:__ `boolean`<br />
__இயல்புநிலை:__ `false`

#### ரெண்டர் சூழல் {#render-environment}

`render` மெத்தட் காம்போனென்டின் சூழலை நிர்வகிக்க சில பயன்பாட்டு உதவிகளை வழங்கும் ஒரு environment object-ஐத் திருப்பி அளிக்கிறது.

##### `flushAll` {#flushall}

ஒரு property அல்லது attribute புதுப்பிப்பு போன்ற மாற்றங்கள் காம்போனென்டில் செய்யப்பட்ட பிறகு, சோதனைப் பக்கம் தானாக மாற்றங்களைப் பயன்படுத்தாது. புதுப்பிப்புக்காகக் காத்திருந்து அதைப் பயன்படுத்த, `await flushAll()`-ஐ அழைக்கவும்

__வகை:__ `() => void`

##### `unmount` {#unmount}

container எலிமென்டை DOM-இலிருந்து நீக்குகிறது.

__வகை:__ `() => void`

##### `styles` {#styles}

காம்போனென்ட்களால் வரையறுக்கப்பட்ட அனைத்து styles.

__வகை:__ `Record<string, string>`

##### `container` {#container}

template ரெண்டர் செய்யப்படும் container எலிமென்ட்.

__வகை:__ `HTMLElement`

##### `$container` {#container-1}

WebdriverIO எலிமென்டாக உள்ள container எலிமென்ட்.

__வகை:__ `WebdriverIO.Element`

##### `root` {#root}

template-இன் root காம்போனென்ட்.

__வகை:__ `HTMLElement`

##### `$root` {#root-1}

WebdriverIO எலிமென்டாக உள்ள root காம்போனென்ட்.

__வகை:__ `WebdriverIO.Element`

### `waitForChanges` {#waitforchanges}

காம்போனென்ட் தயாராகும் வரை காத்திருக்க உதவும் மெத்தட்.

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

## எலிமென்ட் புதுப்பிப்புகள் {#element-updates}

உங்கள் Stencil காம்போனென்டில் properties அல்லது states-ஐ வரையறுத்தால், காம்போனென்ட் மீண்டும் ரெண்டர் செய்யப்பட இந்த மாற்றங்கள் எப்போது பயன்படுத்தப்பட வேண்டும் என்பதை நீங்கள் நிர்வகிக்க வேண்டும்.


## எடுத்துக்காட்டுகள் {#examples}

Stencil-க்கான WebdriverIO காம்போனென்ட் சோதனைத் தொகுப்பின் முழு எடுத்துக்காட்டை எங்கள் [எடுத்துக்காட்டு repository](https://github.com/webdriverio/component-testing-examples/tree/main/stencil-component-starter)-இல் காணலாம்.