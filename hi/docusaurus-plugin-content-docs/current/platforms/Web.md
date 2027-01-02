---
id: web
title: वेब ब्राउज़र
description: Chrome, Firefox, Microsoft Edge और Safari में WebdriverIO एंड-टू-एंड, कंपोनेंट, विज़ुअल और एक्सेसिबिलिटी टेस्ट सेट अप करें और चलाएं।
---

WebdriverIO मानक ब्राउज़र ड्राइवरों के माध्यम से डेस्कटॉप ब्राउज़रों (Chrome, Chromium, Firefox, Microsoft Edge और Safari) को स्वचालित करता है। डिफ़ॉल्ट रूप से यह एक [WebDriver BiDi](/docs/automationProtocols) सेशन खोलने का प्रयास करता है, जो क्लासिक WebDriver प्रोटोकॉल का द्वि-दिशात्मक (bi-directional) उत्तराधिकारी है। BiDi नेटवर्क मॉकिंग और Web API एमुलेशन जैसी सुविधाओं को संचालित करता है। इससे बाहर निकलने के लिए अपनी capabilities में `wdio:enforceWebDriverClassic: true` सेट करें। आपको ड्राइवर स्वयं इंस्टॉल करने की आवश्यकता नहीं है: एक `browserName` सेट करें और WebdriverIO मेल खाने वाले Chromedriver, Geckodriver या Edgedriver को डाउनलोड करके शुरू कर देता है। जब कोई लोकल इंस्टॉलेशन नहीं मिलता है, तो यह Chrome, Chromium या Firefox भी इंस्टॉल कर देता है। Microsoft Edge पहले से इंस्टॉल होना चाहिए, और Safaridriver macOS के साथ आता है। वही टेस्टरनर Browser Runner के साथ ब्राउज़र के अंदर भी टेस्ट चला सकता है। इसमें React, Vue, Svelte, SolidJS, Preact, Lit और Stencil के लिए यूनिट और कंपोनेंट टेस्ट शामिल हैं।

## त्वरित शुरुआत {#quick-start}

`npm init wdio@latest .` के साथ इंटरैक्टिव रूप से एक प्रोजेक्ट तैयार करें। `--yes` पास करने से डिफ़ॉल्ट विकल्प चुन लिए जाते हैं: Mocha, Chrome और पेज ऑब्जेक्ट्स। किसी प्रोजेक्ट को मैन्युअल रूप से सेट अप करने के लिए, टेस्टरनर, एक फ्रेमवर्क एडेप्टर, एक रिपोर्टर और TypeScript के लिए `tsx` इंस्टॉल करें:

```sh
npm install --save-dev @wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter tsx
```

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    maxInstances: 10,
    capabilities: [{
        browserName: 'chrome'
    }, {
        browserName: 'firefox'
    }],
    logLevel: 'info',
    waitforTimeout: 10000,
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/login.e2e.ts"
import { expect, browser, $ } from '@wdio/globals'

describe('My Login application', () => {
    it('should login with valid credentials', async () => {
        await browser.url('https://the-internet.herokuapp.com/login')

        await $('#username').setValue('tomsmith')
        await $('#password').setValue('SuperSecretPassword!')
        await $('button[type="submit"]').click()

        await expect($('#flash')).toBeExisting()
        await expect($('#flash')).toHaveText(
            expect.stringContaining('You logged into a secure area!'))
    })
})
```

```sh
npx wdio run ./wdio.conf.ts
```

प्रत्येक capability को अपने स्वयं के वर्कर प्रोसेस मिलते हैं, इसलिए यह spec को Chrome और Firefox दोनों में चलाता है। अन्य मान्य `browserName` मान `chromium`, `msedge` और `safari` हैं। हेडलेस चलाने के लिए, `'goog:chromeOptions': { args: ['headless', 'disable-gpu'] }` जैसे ब्राउज़र आर्ग्युमेंट्स जोड़ें। Firefox और Edge के लिए [ब्राउज़र को हेडलेस चलाएं](/docs/capabilities#run-browser-headless) देखें; Safari में कोई हेडलेस मोड नहीं है।

## अपना मार्ग चुनें {#choose-your-path}

ब्राउज़रों में एंड-टू-एंड टेस्टिंग:

- [Capabilities](/docs/capabilities): ब्राउज़र विकल्प, हेडलेस मोड, ब्राउज़र चैनल (Canary, Nightly, Safari Technology Preview) और `wdio:*` ड्राइवर विकल्प।
- [ड्राइवर बायनरीज़](/docs/driverbinaries): स्वचालित ब्राउज़र और ड्राइवर सेटअप कैसे काम करता है, और कस्टम बायनरीज़ की ओर कैसे इंगित करें।
- [ऑटोमेशन प्रोटोकॉल](/docs/automationProtocols): WebDriver बनाम WebDriver BiDi।
- [WebDriver BiDi कमांड्स](/docs/api/webdriverBidi): `browser` ऑब्जेक्ट पर उपलब्ध रॉ BiDi प्रोटोकॉल कमांड्स।
- [सेलेक्टर्स](/docs/selectors): CSS, टेक्स्ट, ARIA, डीप (shadow DOM) और React सेलेक्टर्स।
- [ऑटो-वेटिंग](/docs/autowait) और [टाइमआउट्स](/docs/timeouts): WebdriverIO एलिमेंट्स के लिए कैसे प्रतीक्षा करता है और क्या ट्यून करना है।
- [मल्टी-रिमोट](/docs/multiremote): एक टेस्ट में कई ब्राउज़रों को नियंत्रित करें, उदाहरण के लिए चैट या WebRTC ऐप्स के लिए।

ब्राउज़र क्षमताएं जिन्हें WebDriver BiDi की आवश्यकता होती है (Chrome, Edge और Firefox; Safari नहीं):

- [रिक्वेस्ट मॉक्स और स्पाइज़](/docs/mocksandspies): `browser.mock()` के साथ नेटवर्क रिक्वेस्ट्स को इंटरसेप्ट, संशोधित या स्टब करें। [Mock ऑब्जेक्ट](/docs/api/mock) भी देखें।
- [एमुलेशन](/docs/emulation): `browser.emulate()` के साथ जियोलोकेशन, मीडिया फीचर्स, यूज़र एजेंट, ऑफ़लाइन स्थिति, लोकेल, टाइमज़ोन, स्क्रीन और डिवाइसों का एमुलेशन करें।

वास्तविक ब्राउज़र में कंपोनेंट और यूनिट टेस्टिंग:

- [कंपोनेंट टेस्टिंग](/docs/component-testing): Vite-आधारित [Browser Runner](/docs/runner#browser-runner) कैसे काम करता है और इसे कैसे सेट अप करें।
- फ्रेमवर्क गाइड्स: [React](/docs/component-testing/react), [Vue.js](/docs/component-testing/vue), [Svelte](/docs/component-testing/svelte), [SolidJS](/docs/component-testing/solid), [Preact](/docs/component-testing/preact), [Lit](/docs/component-testing/lit), [Stencil](/docs/component-testing/stencil)।
- कंपोनेंट टेस्ट के लिए [मॉकिंग](/docs/component-testing/mocking) और [कवरेज](/docs/component-testing/coverage)।

विज़ुअल और एक्सेसिबिलिटी टेस्टिंग:

- [विज़ुअल टेस्टिंग](/docs/visual-testing): `@wdio/visual-service` के साथ स्क्रीन, एलिमेंट और फुल-पेज इमेज तुलना।
- [स्नैपशॉट](/docs/snapshot): DOM और ऑब्जेक्ट स्नैपशॉट असर्शन्स।
- [Axe Core](/docs/accessibility-testing/axe-core): अपने टेस्ट से Deque axe एक्सेसिबिलिटी स्कैन चलाएं।

स्केलिंग:

- [Selenium Grid](/docs/seleniumgrid), [क्लाउड सेवाएं](/docs/cloudservices) और [Docker](/docs/docker): ब्राउज़रों को रिमोटली चलाएं।
- [शार्डिंग](/docs/sharding): एक सूट को CI मशीनों में विभाजित करें।

एक कंपोनेंट टेस्ट एक अलग रनर के साथ उसी कॉन्फ़िग फ़ाइल का उपयोग करता है। उदाहरण के लिए, React प्रीसेट का उपयोग करने के लिए:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: ['browser', {
        preset: 'react'
    }],
    specs: ['./src/**/*.test.tsx'],
    capabilities: [{
        browserName: 'chrome'
    }],
    framework: 'mocha',
    reporters: ['spec']
}
```

Browser Runner के लिए `@wdio/browser-runner` आवश्यक है। React प्रीसेट को `@vitejs/plugin-react` की भी आवश्यकता होती है, और गाइड्स रेंडरिंग के लिए `@testing-library/react` की सलाह देते हैं। `vue`, `svelte`, `solid`, `react`, `preact` और `stencil` के लिए प्रीसेट मौजूद हैं। किसी अन्य चीज़ के लिए, इसके बजाय `viteConfig` का उपयोग करें।

## समस्या निवारण {#troubleshooting}

- CI में Chrome "user data directory is already in use" या "DevToolsActivePort file doesn't exist" के साथ शुरू होने में विफल रहता है: [हेडलेस और डिस्प्ले सर्वर](/docs/headless-and-display-servers#troubleshooting) देखें।
- Windows पर या Linux पर Xvfb के अंतर्गत, हेडेड ब्राउज़र और पैरेलल वर्कर्स के साथ Hover या `moveTo()` टेस्ट रुक-रुक कर विफल होते हैं: जब किसी अन्य वर्कर की ब्राउज़र विंडो OS पॉइंटर के नीचे खुलती या बंद होती है, तो उसके नीचे का पेज वास्तविक माउस इवेंट्स प्राप्त करता है। हेडलेस चलाएं, `wdio run --headless` के साथ या [ब्राउज़र को हेडलेस चलाएं](/docs/capabilities#run-browser-headless) में दिए गए आर्ग्युमेंट्स के साथ। Linux पर, [Weston](/docs/headless-and-display-servers#which-display-server-is-used) (`displayServer: 'wayland'`) भी इससे बचाता है।
- `browser.mock()` या `browser.emulate()` का कोई प्रभाव नहीं होता: सेशन WebDriver BiDi का उपयोग नहीं कर रहा है। अपने ब्राउज़र (Safari में BiDi सपोर्ट नहीं है), अपने क्लाउड वेंडर, और `wdio:enforceWebDriverClassic` की जांच करें।
- प्रॉक्सी के पीछे ड्राइवर या ब्राउज़र डाउनलोड नहीं हो पाते: [कस्टम ड्राइवर डाउनलोड होस्ट](/docs/capabilities#custom-driver-download-host) और [प्रॉक्सी सेटअप](/docs/proxy) देखें।
- अस्थिर (flaky) टेस्ट: [अस्थिर टेस्ट को पुनः प्रयास करें](/docs/retry) और [डीबगिंग](/docs/debugging) देखें।

## अगले चरण {#next-steps}

- प्रत्येक `wdio.conf.ts` विकल्प के लिए [कॉन्फ़िगरेशन](/docs/configuration) संदर्भ।
- [TypeScript सेटअप](/docs/typescript) और [फ्रेमवर्क्स](/docs/frameworks) (Mocha, Jasmine, Cucumber)।
- बड़े सूट्स को संरचित करने के लिए [पेज ऑब्जेक्ट पैटर्न](/docs/pageobjects)।
- [MCP](/docs/mcp) ताकि एक AI एजेंट WebdriverIO के माध्यम से ब्राउज़र सेशन चला सके।
- अन्य प्लेटफ़ॉर्म: [मोबाइल ऐप्स](/docs/platforms/mobile), [डेस्कटॉप ऐप्स](/docs/platforms/desktop), [एक्सटेंशन और एडिटर्स](/docs/platforms/apps-and-extensions)।