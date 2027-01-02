---
id: web
title: Webbläsare
description: Konfigurera och kör WebdriverIO-tester för end-to-end, komponenter, visuell testning och tillgänglighet i Chrome, Firefox, Microsoft Edge och Safari.
---

WebdriverIO automatiserar skrivbordswebbläsare (Chrome, Chromium, Firefox, Microsoft Edge och Safari) via standardiserade webbläsardrivrutiner. Som standard försöker den öppna en [WebDriver BiDi](/docs/automationProtocols)-session, den dubbelriktade efterföljaren till det klassiska WebDriver-protokollet. BiDi möjliggör funktioner som nätverksmockning och emulering av webb-API:er. Ange `wdio:enforceWebDriverClassic: true` i dina capabilities för att avstå från detta. Du behöver inte installera drivrutiner själv: ange en `browserName` så laddar WebdriverIO ner och startar motsvarande Chromedriver, Geckodriver eller Edgedriver. Den installerar också Chrome, Chromium eller Firefox när ingen lokal installation hittas. Microsoft Edge måste redan vara installerad, och Safaridriver levereras med macOS. Samma testrunner kan också köra tester inuti webbläsaren med Browser Runner. Detta omfattar enhets- och komponenttester för React, Vue, Svelte, SolidJS, Preact, Lit och Stencil.

## Snabbstart {#quick-start}

Skapa ett projekt interaktivt med `npm init wdio@latest .`. Om du anger `--yes` väljs standardinställningarna: Mocha, Chrome och page objects. För att konfigurera ett projekt manuellt, installera testrunnern, en ramverksadapter, en reporter och `tsx` för TypeScript:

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

Varje capability får sina egna arbetsprocesser, så detta kör specen i både Chrome och Firefox. Andra giltiga `browserName`-värden är `chromium`, `msedge` och `safari`. För att köra headless, lägg till webbläsarargument som `'goog:chromeOptions': { args: ['headless', 'disable-gpu'] }`. Se [Kör webbläsaren headless](/docs/capabilities#run-browser-headless) för Firefox och Edge; Safari har inget headless-läge.

## Välj din väg {#choose-your-path}

End-to-end-testning i olika webbläsare:

- [Capabilities](/docs/capabilities): webbläsaralternativ, headless-läge, webbläsarkanaler (Canary, Nightly, Safari Technology Preview) och `wdio:*`-drivrutinsalternativ.
- [Drivrutinsbinärer](/docs/driverbinaries): hur automatisk konfiguration av webbläsare och drivrutiner fungerar, och hur du pekar på anpassade binärer.
- [Automatiseringsprotokoll](/docs/automationProtocols): WebDriver kontra WebDriver BiDi.
- [WebDriver BiDi-kommandon](/docs/api/webdriverBidi): råa BiDi-protokollkommandon som finns tillgängliga på `browser`-objektet.
- [Selektorer](/docs/selectors): CSS-, text-, ARIA-, djupa (shadow DOM) och React-selektorer.
- [Automatisk väntan](/docs/autowait) och [Timeouts](/docs/timeouts): hur WebdriverIO väntar på element och vad du kan justera.
- [Multi-remote](/docs/multiremote): styr flera webbläsare i ett test, t.ex. för chatt- eller WebRTC-appar.

Webbläsarfunktioner som kräver WebDriver BiDi (Chrome, Edge och Firefox; inte Safari):

- [Request-mockar och spioner](/docs/mocksandspies): fånga upp, modifiera eller stubba nätverksförfrågningar med `browser.mock()`. Se även [Mock-objektet](/docs/api/mock).
- [Emulering](/docs/emulation): emulera geolokalisering, mediefunktioner, user agent, offlineläge, språkinställning, tidszon, skärm och enheter med `browser.emulate()`.

Komponent- och enhetstestning i en riktig webbläsare:

- [Komponenttestning](/docs/component-testing): hur den Vite-baserade [Browser Runner](/docs/runner#browser-runner) fungerar och hur du konfigurerar den.
- Ramverksguider: [React](/docs/component-testing/react), [Vue.js](/docs/component-testing/vue), [Svelte](/docs/component-testing/svelte), [SolidJS](/docs/component-testing/solid), [Preact](/docs/component-testing/preact), [Lit](/docs/component-testing/lit), [Stencil](/docs/component-testing/stencil).
- [Mockning](/docs/component-testing/mocking) och [Täckning](/docs/component-testing/coverage) för komponenttester.

Visuell testning och tillgänglighetstestning:

- [Visuell testning](/docs/visual-testing): bildjämförelse av skärm, element och helsida med `@wdio/visual-service`.
- [Snapshot](/docs/snapshot): snapshot-assertions för DOM och objekt.
- [Axe Core](/docs/accessibility-testing/axe-core): kör Deque axe-tillgänglighetsskanningar från dina tester.

Skalning:

- [Selenium Grid](/docs/seleniumgrid), [Molntjänster](/docs/cloudservices) och [Docker](/docs/docker): kör webbläsare på distans.
- [Sharding](/docs/sharding): dela upp en testsvit över flera CI-maskiner.

Ett komponenttest använder samma konfigurationsfil med en annan runner. Till exempel, för att använda React-förinställningen:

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

Browser Runner kräver `@wdio/browser-runner`. React-förinställningen behöver också `@vitejs/plugin-react`, och guiderna rekommenderar `@testing-library/react` för rendering. Förinställningar finns för `vue`, `svelte`, `solid`, `react`, `preact` och `stencil`. För allt annat, använd `viteConfig` istället.

## Felsökning {#troubleshooting}

- Chrome startar inte i CI med "user data directory is already in use" eller "DevToolsActivePort file doesn't exist": se [Headless och displayservrar](/docs/headless-and-display-servers#troubleshooting).
- Hover- eller `moveTo()`-tester misslyckas sporadiskt med en synlig webbläsare och parallella arbetsprocesser, på Windows eller under Xvfb på Linux: när en annan arbetsprocess webbläsarfönster öppnas eller stängs under operativsystemets muspekare tar sidan under den emot verkliga mushändelser. Kör headless, med `wdio run --headless` eller argumenten i [Kör webbläsaren headless](/docs/capabilities#run-browser-headless). På Linux undviker även [Weston](/docs/headless-and-display-servers#which-display-server-is-used) (`displayServer: 'wayland'`) detta.
- `browser.mock()` eller `browser.emulate()` har ingen effekt: sessionen använder inte WebDriver BiDi. Kontrollera din webbläsare (Safari saknar stöd för BiDi), din molnleverantör och `wdio:enforceWebDriverClassic`.
- Drivrutiner eller webbläsare kan inte laddas ner bakom en proxy: se [Anpassad nedladdningsvärd för drivrutiner](/docs/capabilities#custom-driver-download-host) och [Proxykonfiguration](/docs/proxy).
- Instabila tester: se [Kör om instabila tester](/docs/retry) och [Felsökning](/docs/debugging).

## Nästa steg {#next-steps}

- [Konfiguration](/docs/configuration)-referens för varje `wdio.conf.ts`-alternativ.
- [TypeScript-konfiguration](/docs/typescript) och [Ramverk](/docs/frameworks) (Mocha, Jasmine, Cucumber).
- [Page Object-mönstret](/docs/pageobjects) för att strukturera större testsviter.
- [MCP](/docs/mcp) för att låta en AI-agent styra en webbläsarsession via WebdriverIO.
- Andra plattformar: [Mobilappar](/docs/platforms/mobile), [Skrivbordsappar](/docs/platforms/desktop), [Tillägg och editorer](/docs/platforms/apps-and-extensions).