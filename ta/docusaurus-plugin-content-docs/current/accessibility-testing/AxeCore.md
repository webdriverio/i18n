---
id: axe-core
title: Axe Core
description: "Deque வழங்கும் திறந்த மூல Axe அடாப்டரைப் பயன்படுத்தி, standalone அல்லது testrunner பயன்முறையில் உங்கள் சோதனைகளில் தானியங்கு அணுகல்தன்மை சோதனைகளை இயக்குங்கள்."
---

[Deque வழங்கும் Axe](https://www.deque.com/axe/) எனப்படும் திறந்த மூல அணுகல்தன்மை கருவிகளைப் பயன்படுத்தி, உங்கள் WebdriverIO சோதனைத் தொகுப்பில் அணுகல்தன்மை சோதனைகளைச் சேர்க்கலாம். இதை அமைப்பது மிகவும் எளிது. நீங்கள் செய்ய வேண்டியதெல்லாம் பின்வருமாறு WebdriverIO Axe அடாப்டரை நிறுவுவது மட்டுமே:

```bash npm2yarn
npm install -g @axe-core/webdriverio
```

Axe அடாப்டரை இறக்குமதி செய்து, [browser object](/docs/api/browser) மூலம் துவக்குவதன் வாயிலாக, அதை [standalone அல்லது testrunner](/docs/setuptypes) பயன்முறையில் பயன்படுத்தலாம். எடுத்துக்காட்டாக:

```ts
import { browser } from '@wdio/globals'
import AxeBuilder from '@axe-core/webdriverio'

describe('Accessibility Test', () => {
    it('should get the accessibility results from a page', async () => {
        const builder = new AxeBuilder({ client: browser })

        await browser.url('https://testingbot.com')
        const result = await builder.analyze()
        console.log('Acessibility Results:', result)
    })
})
```

Axe WebdriverIO அடாப்டர் பற்றிய கூடுதல் ஆவணங்களை [GitHub-இல்](https://github.com/dequelabs/axe-core-npm/tree/develop/packages/webdriverio#usage) காணலாம்.