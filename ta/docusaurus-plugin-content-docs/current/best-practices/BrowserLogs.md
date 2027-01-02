---
id: browser-logs
title: உலாவி பதிவுகள்
description: "WebDriver Bidi log நிகழ்வுகளைப் பயன்படுத்தி சோதனையின் போது உலாவி console பதிவுகளைப் பிடித்து, சேகரிக்கப்பட்ட செய்திகளுக்கு எதிராக assert செய்யவும்."
---

சோதனைகளை இயக்கும்போது, நீங்கள் ஆர்வமாக உள்ள அல்லது assert செய்ய விரும்பும் முக்கியமான தகவல்களை உலாவி பதிவு செய்யக்கூடும்.

<Tabs
defaultValue="bidi"
values={[
    {label: 'Bidi', value: 'bidi'},
    {label: 'Classic (Deprecated)', value: 'classic'
}]
}>

<TabItem value='bidi'>

WebdriverIO உலாவியை தானியக்கமாக்கும் இயல்புநிலை வழியான WebDriver Bidi-ஐப் பயன்படுத்தும்போது, உலாவியிலிருந்து வரும் நிகழ்வுகளுக்கு நீங்கள் subscribe செய்யலாம். Log நிகழ்வுகளுக்கு நீங்கள் `log.entryAdded'`-ஐக் கேட்க வேண்டும், எ.கா.:

```ts
await browser.sessionSubscribe({ events: ['log.entryAdded'] })

/**
 * returns: {"type":"console","method":"log","realm":null,"args":[{"type":"string","value":"Hello Bidi"}],"level":"info","text":"Hello Bidi","timestamp":1657282076037}
 */
browser.on('log.entryAdded', (entryAdded) => console.log('received %s', entryAdded))
```

ஒரு சோதனையில், நீங்கள் log நிகழ்வுகளை ஒரு array-இல் சேர்த்து, உங்கள் செயல் முடிந்தவுடன் அந்த array-ஐ assert செய்யலாம், எ.கா.:

```ts
import type { local } from 'webdriver'

describe('should log when doing a certain action', () => {
    const logs: string[] = []

    function logEvents (event: local.LogEntry) {
        logs.push(event.text) // log செய்தியை array-இல் சேர்க்கவும்
    }

    before(async () => {
        await browser.sessionSubscribe({ events: ['log.entryAdded'] })
        browser.on('log.entryAdded', logEvents)
    })

    it('should trigger the console event', () => {
        // உலாவி console-க்கு ஒரு செய்தியை அனுப்பத் தூண்டவும்
        ...

        // log பிடிக்கப்பட்டதா என்று assert செய்யவும்
        expect(logs).toContain('Hello Bidi')
    })

    // பின்னர் listener-ஐ சுத்தம் செய்யவும்
    after(() => {
        browser.off('log.entryAdded', logEvents)
    })
})
```

</TabItem>

<TabItem value='classic'>

`'wdio:enforceWebDriverClassic': true` capability மூலம் Bidi முடக்கப்பட்டிருந்தால், Chromium sessions இன்னும் `getLogs` மூலம் உலாவி log buffer-ஐப் படிக்க முடியும்:

```ts
const logs = await browser.getLogs('browser')
const logMessage = logs.find((log) => log.message.includes('Hello Bidi'))
expect(logMessage).toBeTruthy()
```

குறிப்பு: `getLogs` கட்டளை உலாவியிலிருந்து மிகச் சமீபத்திய பதிவுகளை மட்டுமே பெற முடியும். Log செய்திகள் மிகவும் பழையதாகிவிட்டால், அவை இறுதியில் நீக்கப்படலாம்.
</TabItem>

</Tabs>

பிழைச் செய்திகளைப் பெறவும், உங்கள் பயன்பாடு ஏதேனும் பிழைகளை எதிர்கொண்டதா என்பதைச் சரிபார்க்கவும் இந்த முறையைப் பயன்படுத்தலாம் என்பதை நினைவில் கொள்ளவும்.