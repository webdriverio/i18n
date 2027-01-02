---
id: preact
title: Preact
description: "preact preset உடன் ஒரு Preact திட்டத்திற்காக WebdriverIO browser runner-ஐ அமைத்து, Testing Library மூலம் component சோதனைகளை எழுதுங்கள்."
---

[Preact](https://preactjs.com/) என்பது அதே நவீன API-ஐக் கொண்ட, React-க்கு மாற்றான வேகமான 3kB நூலகமாகும். WebdriverIO மற்றும் அதன் [browser runner](/docs/runner#browser-runner) ஐப் பயன்படுத்தி Preact components-ஐ நேரடியாக ஒரு உண்மையான உலாவியில் சோதிக்கலாம்.

## அமைப்பு {#setup}

உங்கள் Preact திட்டத்தில் WebdriverIO-ஐ அமைக்க, எங்கள் component testing ஆவணங்களில் உள்ள [வழிமுறைகளைப்](/docs/component-testing#set-up) பின்பற்றவும். உங்கள் runner விருப்பங்களில் preset ஆக `preact` ஐத் தேர்ந்தெடுப்பதை உறுதிசெய்யவும், எ.கா.:

```js
// wdio.conf.js
export const config = {
    // ...
    runner: ['browser', {
        preset: 'preact'
    }],
    // ...
}
```

:::info

நீங்கள் ஏற்கனவே [Vite](https://vitejs.dev/) ஐ development server ஆகப் பயன்படுத்தினால், `vite.config.ts` இல் உள்ள உங்கள் கட்டமைப்பை WebdriverIO config-இல் மீண்டும் பயன்படுத்தலாம். மேலும் தகவலுக்கு, [runner options](/docs/runner#runner-options) இல் உள்ள `viteConfig` ஐப் பார்க்கவும்.

:::

Preact preset-க்கு `@preact/preset-vite` நிறுவப்பட்டிருக்க வேண்டும். மேலும், component-ஐ சோதனைப் பக்கத்தில் render செய்ய [Testing Library](https://testing-library.com/) ஐப் பயன்படுத்த பரிந்துரைக்கிறோம். எனவே, நீங்கள் பின்வரும் கூடுதல் dependencies-ஐ நிறுவ வேண்டும்:

```sh npm2yarn
npm install --save-dev @testing-library/preact @preact/preset-vite
```

பின்னர் பின்வருவதை இயக்குவதன் மூலம் சோதனைகளைத் தொடங்கலாம்:

```sh
npx wdio run ./wdio.conf.js
```

## சோதனைகளை எழுதுதல் {#writing-tests}

உங்களிடம் பின்வரும் Preact component உள்ளது என்று வைத்துக்கொள்வோம்:

```tsx title="./components/Component.jsx"
import { h } from 'preact'
import { useState } from 'preact/hooks'

interface Props {
    initialCount: number
}

export function Counter({ initialCount }: Props) {
    const [count, setCount] = useState(initialCount)
    const increment = () => setCount(count + 1)

    return (
        <div>
            Current value: {count}
            <button onClick={increment}>Increment</button>
        </div>
    )
}

```

உங்கள் சோதனையில், component-ஐ சோதனைப் பக்கத்துடன் இணைக்க `@testing-library/preact` இலிருந்து `render` method-ஐப் பயன்படுத்தவும். Component உடன் தொடர்புகொள்ள WebdriverIO commands-ஐப் பயன்படுத்த பரிந்துரைக்கிறோம், ஏனெனில் அவை உண்மையான பயனர் தொடர்புகளுக்கு மிக நெருக்கமாகச் செயல்படுகின்றன, எ.கா.:

```ts title="app.test.tsx"
import { expect } from 'expect'
import { render, screen } from '@testing-library/preact'

import { Counter } from './components/PreactComponent.js'

describe('Preact Component Testing', () => {
    it('should increment after "Increment" button is clicked', async () => {
        const component = await $(render(<Counter initialCount={5} />))
        await expect(component).toHaveText(expect.stringContaining('Current value: 5'))

        const incrElem = await $(screen.getByText('Increment'))
        await incrElem.click()
        await expect(component).toHaveText(expect.stringContaining('Current value: 6'))
    })
})
```

Preact-க்கான WebdriverIO component test suite-இன் முழுமையான உதாரணத்தை எங்கள் [example repository](https://github.com/webdriverio/component-testing-examples/tree/main/preact-typescript-vite) இல் காணலாம்.