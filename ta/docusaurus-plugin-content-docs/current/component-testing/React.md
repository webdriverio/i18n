---
id: react
title: React
description: "react preset உடன் React திட்டத்திற்கான WebdriverIO browser runner-ஐ அமைத்து, Testing Library மூலம் component சோதனைகளை எழுதுங்கள்."
---

[React](https://reactjs.org/) ஊடாடும் UI-களை உருவாக்குவதை எளிதாக்குகிறது. உங்கள் பயன்பாட்டின் ஒவ்வொரு நிலைக்கும் எளிய காட்சிகளை வடிவமைக்கவும், உங்கள் தரவு மாறும்போது React சரியான components-ஐ மட்டும் திறமையாகப் புதுப்பித்து render செய்யும். WebdriverIO மற்றும் அதன் [browser runner](/docs/runner#browser-runner) ஐப் பயன்படுத்தி React components-ஐ நேரடியாக ஒரு உண்மையான உலாவியில் சோதிக்கலாம்.

## அமைப்பு {#setup}

உங்கள் React திட்டத்தில் WebdriverIO-ஐ அமைக்க, எங்கள் component testing ஆவணங்களில் உள்ள [வழிமுறைகளைப்](/docs/component-testing#set-up) பின்பற்றவும். உங்கள் runner விருப்பங்களில் preset ஆக `react` ஐத் தேர்ந்தெடுக்கவும், எ.கா.:

```js
// wdio.conf.js
export const config = {
    // ...
    runner: ['browser', {
        preset: 'react'
    }],
    // ...
}
```

:::info

நீங்கள் ஏற்கனவே [Vite](https://vitejs.dev/) ஐ development server ஆகப் பயன்படுத்துகிறீர்கள் என்றால், `vite.config.ts` இல் உள்ள உங்கள் கட்டமைப்பை WebdriverIO config-க்குள் மீண்டும் பயன்படுத்தலாம். மேலும் தகவலுக்கு, [runner options](/docs/runner#runner-options) இல் `viteConfig` ஐப் பார்க்கவும்.

:::

React preset-க்கு `@vitejs/plugin-react` நிறுவப்பட்டிருக்க வேண்டும். மேலும் component-ஐ சோதனைப் பக்கத்தில் render செய்ய [Testing Library](https://testing-library.com/) ஐப் பயன்படுத்த பரிந்துரைக்கிறோம். எனவே நீங்கள் பின்வரும் கூடுதல் dependencies-ஐ நிறுவ வேண்டும்:

```sh npm2yarn
npm install --save-dev @testing-library/react @vitejs/plugin-react
```

பின்னர் பின்வருவதை இயக்குவதன் மூலம் சோதனைகளைத் தொடங்கலாம்:

```sh
npx wdio run ./wdio.conf.js
```

## சோதனைகளை எழுதுதல் {#writing-tests}

உங்களிடம் பின்வரும் React component இருப்பதாகக் கொள்வோம்:

```tsx title="./components/Component.jsx"
import React, { useState } from 'react'

function App() {
    const [theme, setTheme] = useState('light')

    const toggleTheme = () => {
        const nextTheme = theme === 'light' ? 'dark' : 'light'
        setTheme(nextTheme)
    }

    return <button onClick={toggleTheme}>
        Current theme: {theme}
    </button>
}

export default App
```

உங்கள் சோதனையில், component-ஐ சோதனைப் பக்கத்துடன் இணைக்க `@testing-library/react` இலிருந்து `render` method-ஐப் பயன்படுத்தவும். Component-உடன் தொடர்பு கொள்ள WebdriverIO commands-ஐப் பயன்படுத்த பரிந்துரைக்கிறோம், ஏனெனில் அவை உண்மையான பயனர் தொடர்புகளுக்கு மிக நெருக்கமாகச் செயல்படுகின்றன, எ.கா.:

```ts title="app.test.tsx"
import { expect } from '@wdio/globals'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import * as matchers from '@testing-library/jest-dom/matchers'
expect.extend(matchers)

import App from './components/Component.jsx'

describe('React Component Testing', () => {
    it('Test theme button toggle', async () => {
        render(<App />)
        const buttonEl = screen.getByText(/Current theme/i)

        await $(buttonEl).click()
        expect(buttonEl).toContainHTML('dark')
    })
})
```

React-க்கான WebdriverIO component test suite-இன் முழு உதாரணத்தை எங்கள் [example repository](https://github.com/webdriverio/component-testing-examples/tree/main/react-typescript-vite) இல் காணலாம்.