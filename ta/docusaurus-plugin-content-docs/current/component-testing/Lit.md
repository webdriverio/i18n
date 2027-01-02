---
id: lit
title: Lit
description: "Lit web components-க்காக WebdriverIO browser runner-ஐ அமைத்து, nested shadow roots-க்குள் உள்ள elements-ஐ query செய்யும் tests-ஐ எழுதுங்கள்."
---

Lit என்பது வேகமான, இலகுவான web components-ஐ உருவாக்குவதற்கான ஒரு எளிய library ஆகும். WebdriverIO-வின் [shadow DOM selectors](/docs/selectors#deep-selectors) காரணமாக, Lit web components-ஐ WebdriverIO மூலம் சோதிப்பது மிகவும் எளிது. ஒரே ஒரு command மூலம் shadow roots-க்குள் nested ஆக உள்ள elements-ஐ நீங்கள் query செய்யலாம்.

## அமைப்பு {#setup}

உங்கள் Lit project-இல் WebdriverIO-வை அமைக்க, எங்கள் component testing ஆவணங்களில் உள்ள [வழிமுறைகளைப்](/docs/component-testing#set-up) பின்பற்றவும். Lit web components ஒரு compiler மூலம் இயங்க வேண்டிய அவசியமில்லை, அவை தூய web component மேம்பாடுகள் என்பதால், Lit-க்கு உங்களுக்கு preset தேவையில்லை.

அமைத்தவுடன், பின்வருவதை இயக்குவதன் மூலம் tests-ஐத் தொடங்கலாம்:

```sh
npx wdio run ./wdio.conf.js
```

## Tests எழுதுதல் {#writing-tests}

உங்களிடம் பின்வரும் Lit component இருப்பதாக வைத்துக்கொள்வோம்:

```ts title="./components/Component.ts"
import { LitElement, css, html } from 'lit'
import { customElement, property } from 'lit/decorators.js'

@customElement('simple-greeting')
export class SimpleGreeting extends LitElement {
    @property()
    name?: string = 'World'

    // component state-இன் function ஆக UI-ஐ render செய்யவும்
    render() {
        return html`<p>Hello, ${this.name}!</p>`
    }
}
```

Component-ஐ சோதிக்க, test தொடங்குவதற்கு முன் அதை test page-இல் render செய்து, பின்னர் அது cleanup செய்யப்படுவதை உறுதிசெய்ய வேண்டும்:

```ts title="lit.test.js"
import expect from 'expect'
import { waitFor } from '@testing-library/dom'

// Lit component-ஐ import செய்யவும்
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

Lit-க்கான WebdriverIO component test suite-இன் முழுமையான உதாரணத்தை எங்கள் [example repository](https://github.com/webdriverio/component-testing-examples/tree/main/lit-typescript-vite)-இல் காணலாம்.