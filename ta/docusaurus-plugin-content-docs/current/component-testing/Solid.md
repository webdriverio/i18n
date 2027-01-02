---
id: solid
title: SolidJS
description: "solid முன்னமைவுடன் SolidJS திட்டத்திற்கு WebdriverIO உலாவி ரன்னரை அமைத்து, பக்கத்தில் ரெண்டர் செய்யும் கூறு சோதனைகளை எழுதுங்கள்."
---

[SolidJS](https://www.solidjs.com/) என்பது எளிமையான மற்றும் செயல்திறன் மிக்க எதிர்வினைத்தன்மையுடன் பயனர் இடைமுகங்களை உருவாக்குவதற்கான ஒரு கட்டமைப்பாகும். WebdriverIO மற்றும் அதன் [உலாவி ரன்னர்](/docs/runner#browser-runner) ஐப் பயன்படுத்தி SolidJS கூறுகளை நேரடியாக உண்மையான உலாவியில் சோதிக்கலாம்.

## அமைப்பு {#setup}

உங்கள் SolidJS திட்டத்தில் WebdriverIO ஐ அமைக்க, எங்கள் கூறு சோதனை ஆவணங்களில் உள்ள [வழிமுறைகளைப்](/docs/component-testing#set-up) பின்பற்றவும். உங்கள் ரன்னர் விருப்பங்களில் `solid` ஐ முன்னமைவாகத் தேர்ந்தெடுப்பதை உறுதிசெய்யவும், எ.கா.:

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

நீங்கள் ஏற்கனவே [Vite](https://vitejs.dev/) ஐ மேம்பாட்டு சேவையகமாகப் பயன்படுத்துகிறீர்கள் என்றால், `vite.config.ts` இல் உள்ள உங்கள் உள்ளமைவை உங்கள் WebdriverIO உள்ளமைவிலும் மீண்டும் பயன்படுத்தலாம். மேலும் தகவலுக்கு, [ரன்னர் விருப்பங்களில்](/docs/runner#runner-options) `viteConfig` ஐப் பார்க்கவும்.

:::

SolidJS முன்னமைவுக்கு `vite-plugin-solid` நிறுவப்பட்டிருக்க வேண்டும்:

```sh npm2yarn
npm install --save-dev vite-plugin-solid
```

பின்னர் பின்வருவதை இயக்குவதன் மூலம் சோதனைகளைத் தொடங்கலாம்:

```sh
npx wdio run ./wdio.conf.js
```

## சோதனைகளை எழுதுதல் {#writing-tests}

உங்களிடம் பின்வரும் SolidJS கூறு இருப்பதாகக் கொள்வோம்:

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

உங்கள் சோதனையில், கூறை சோதனைப் பக்கத்துடன் இணைக்க `solid-js/web` இலிருந்து `render` முறையைப் பயன்படுத்தவும். கூறுடன் தொடர்புகொள்ள WebdriverIO கட்டளைகளைப் பயன்படுத்துமாறு பரிந்துரைக்கிறோம், ஏனெனில் அவை உண்மையான பயனர் தொடர்புகளுக்கு மிக நெருக்கமாகச் செயல்படுகின்றன, எ.கா.:

```ts title="app.test.tsx"
import { expect } from '@wdio/globals'
import { render } from 'solid-js/web'

import App from './components/Component.jsx'

describe('Solid Component Testing', () => {
    /**
     * ஒவ்வொரு சோதனைக்கும் கூறை ஒரு
     * புதிய ரூட் கொள்கலனில் ரெண்டர் செய்வதை உறுதிசெய்க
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

SolidJS க்கான WebdriverIO கூறு சோதனைத் தொகுப்பின் முழு எடுத்துக்காட்டை எங்கள் [எடுத்துக்காட்டு களஞ்சியத்தில்](https://github.com/webdriverio/component-testing-examples/tree/main/solidjs-typescript-vite) காணலாம்.