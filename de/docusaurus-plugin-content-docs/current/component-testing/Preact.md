---
id: preact
title: Preact
description: "Richten Sie den WebdriverIO Browser-Runner für ein Preact-Projekt mit dem preact-Preset ein und schreiben Sie Komponententests mit Testing Library."
---

[Preact](https://preactjs.com/) ist eine schnelle 3kB-Alternative zu React mit derselben modernen API. Sie können Preact-Komponenten direkt in einem echten Browser mit WebdriverIO und seinem [Browser-Runner](/docs/runner#browser-runner) testen.

## Einrichtung {#setup}

Um WebdriverIO in Ihrem Preact-Projekt einzurichten, folgen Sie den [Anweisungen](/docs/component-testing#set-up) in unserer Dokumentation zum Testen von Komponenten. Stellen Sie sicher, dass Sie `preact` als Preset in Ihren Runner-Optionen auswählen, z. B.:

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

Wenn Sie bereits [Vite](https://vitejs.dev/) als Entwicklungsserver verwenden, können Sie auch einfach Ihre Konfiguration aus `vite.config.ts` in Ihrer WebdriverIO-Konfiguration wiederverwenden. Weitere Informationen finden Sie unter `viteConfig` in den [Runner-Optionen](/docs/runner#runner-options).

:::

Das Preact-Preset erfordert, dass `@preact/preset-vite` installiert ist. Außerdem empfehlen wir, [Testing Library](https://testing-library.com/) zu verwenden, um die Komponente in die Testseite zu rendern. Daher müssen Sie die folgenden zusätzlichen Abhängigkeiten installieren:

```sh npm2yarn
npm install --save-dev @testing-library/preact @preact/preset-vite
```

Anschließend können Sie die Tests starten, indem Sie Folgendes ausführen:

```sh
npx wdio run ./wdio.conf.js
```

## Tests schreiben {#writing-tests}

Angenommen, Sie haben die folgende Preact-Komponente:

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

Verwenden Sie in Ihrem Test die `render`-Methode aus `@testing-library/preact`, um die Komponente an die Testseite anzuhängen. Für die Interaktion mit der Komponente empfehlen wir, WebdriverIO-Befehle zu verwenden, da diese sich näher an tatsächlichen Benutzerinteraktionen verhalten, z. B.:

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

Ein vollständiges Beispiel für eine WebdriverIO-Komponententest-Suite für Preact finden Sie in unserem [Beispiel-Repository](https://github.com/webdriverio/component-testing-examples/tree/main/preact-typescript-vite).