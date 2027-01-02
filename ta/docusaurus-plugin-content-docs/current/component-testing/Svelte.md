---
id: svelte
title: Svelte
description: "svelte preset உடன் ஒரு Svelte திட்டத்திற்கான WebdriverIO browser runner-ஐ அமைத்து, Testing Library மூலம் component சோதனைகளை எழுதுங்கள்."
---

[Svelte](https://svelte.dev/) என்பது பயனர் இடைமுகங்களை உருவாக்குவதற்கான ஒரு புரட்சிகரமான புதிய அணுகுமுறையாகும். React மற்றும் Vue போன்ற பாரம்பரிய frameworks தங்கள் பெரும்பாலான வேலையை browser-இல் செய்யும் அதே வேளையில், Svelte அந்த வேலையை நீங்கள் உங்கள் app-ஐ build செய்யும்போது நடைபெறும் compile படிநிலைக்கு மாற்றுகிறது. WebdriverIO மற்றும் அதன் [browser runner](/docs/runner#browser-runner) பயன்படுத்தி Svelte components-ஐ நேரடியாக ஒரு உண்மையான browser-இல் சோதிக்கலாம்.

## அமைப்பு {#setup}

உங்கள் Svelte திட்டத்தில் WebdriverIO-ஐ அமைக்க, எங்கள் component testing ஆவணங்களில் உள்ள [வழிமுறைகளைப்](/docs/component-testing#set-up) பின்பற்றவும். உங்கள் runner options-இல் `svelte`-ஐ preset ஆகத் தேர்ந்தெடுப்பதை உறுதிசெய்யவும், எ.கா.:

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

நீங்கள் ஏற்கனவே [Vite](https://vitejs.dev/)-ஐ development server ஆகப் பயன்படுத்துகிறீர்கள் என்றால், `vite.config.ts`-இல் உள்ள உங்கள் configuration-ஐ உங்கள் WebdriverIO config-இல் மீண்டும் பயன்படுத்திக்கொள்ளலாம். மேலும் தகவலுக்கு, [runner options](/docs/runner#runner-options)-இல் `viteConfig`-ஐப் பார்க்கவும்.

:::

Svelte preset-க்கு `@sveltejs/vite-plugin-svelte` நிறுவப்பட்டிருக்க வேண்டும். மேலும், component-ஐ சோதனைப் பக்கத்தில் render செய்வதற்கு [Testing Library](https://testing-library.com/)-ஐப் பயன்படுத்துமாறு பரிந்துரைக்கிறோம். எனவே நீங்கள் பின்வரும் கூடுதல் dependencies-ஐ நிறுவ வேண்டும்:

```sh npm2yarn
npm install --save-dev @testing-library/svelte @sveltejs/vite-plugin-svelte
```

பின்னர் பின்வருவதை இயக்குவதன் மூலம் சோதனைகளைத் தொடங்கலாம்:

```sh
npx wdio run ./wdio.conf.js
```

## சோதனைகளை எழுதுதல் {#writing-tests}

உங்களிடம் பின்வரும் Svelte component இருப்பதாகக் கொள்வோம்:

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

உங்கள் சோதனையில், component-ஐ சோதனைப் பக்கத்துடன் இணைக்க `@testing-library/svelte`-இலிருந்து `render` method-ஐப் பயன்படுத்தவும். Component-உடன் தொடர்புகொள்ள WebdriverIO commands-ஐப் பயன்படுத்துமாறு பரிந்துரைக்கிறோம், ஏனெனில் அவை உண்மையான பயனர் தொடர்புகளுக்கு மிக நெருக்கமாகச் செயல்படுகின்றன, எ.கா.:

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

Svelte-க்கான WebdriverIO component test suite-இன் முழுமையான எடுத்துக்காட்டை எங்கள் [example repository](https://github.com/webdriverio/component-testing-examples/tree/main/svelte-typescript-vite)-இல் காணலாம்.