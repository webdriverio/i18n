---
id: web
title: இணைய உலாவிகள்
description: Chrome, Firefox, Microsoft Edge மற்றும் Safari-இல் WebdriverIO end-to-end, component, visual மற்றும் accessibility சோதனைகளை அமைத்து இயக்குங்கள்.
---

WebdriverIO நிலையான உலாவி டிரைவர்கள் மூலம் டெஸ்க்டாப் உலாவிகளை (Chrome, Chromium, Firefox, Microsoft Edge மற்றும் Safari) தானியக்கமாக்குகிறது. இயல்பாக, இது ஒரு [WebDriver BiDi](/docs/automationProtocols) அமர்வைத் திறக்க முயல்கிறது. இது கிளாசிக் WebDriver நெறிமுறையின் இருதிசை (bi-directional) வாரிசு ஆகும். நெட்வொர்க் மாக்கிங் மற்றும் Web API எமுலேஷன் போன்ற அம்சங்களை BiDi இயக்குகிறது. இதிலிருந்து விலக, உங்கள் capabilities-இல் `wdio:enforceWebDriverClassic: true` என அமைக்கவும். டிரைவர்களை நீங்களே நிறுவ வேண்டியதில்லை: ஒரு `browserName`-ஐ அமைத்தால், WebdriverIO பொருத்தமான Chromedriver, Geckodriver அல்லது Edgedriver-ஐப் பதிவிறக்கித் தொடங்குகிறது. உள்ளூர் நிறுவல் எதுவும் இல்லையெனில், இது Chrome, Chromium அல்லது Firefox-ஐயும் நிறுவுகிறது. Microsoft Edge ஏற்கனவே நிறுவப்பட்டிருக்க வேண்டும், மேலும் Safaridriver macOS உடன் வருகிறது. அதே testrunner, Browser Runner மூலம் உலாவிக்குள்ளேயே சோதனைகளையும் இயக்க முடியும். இது React, Vue, Svelte, SolidJS, Preact, Lit மற்றும் Stencil ஆகியவற்றுக்கான unit மற்றும் component சோதனைகளை உள்ளடக்குகிறது.

## விரைவுத் தொடக்கம் {#quick-start}

`npm init wdio@latest .` மூலம் ஒரு திட்டத்தை ஊடாடும் முறையில் உருவாக்குங்கள். `--yes` கொடுத்தால் இயல்புநிலைகள் தேர்ந்தெடுக்கப்படும்: Mocha, Chrome மற்றும் page objects. ஒரு திட்டத்தைக் கைமுறையாக அமைக்க, testrunner, ஒரு framework adapter, ஒரு reporter மற்றும் TypeScript-க்கான `tsx` ஆகியவற்றை நிறுவுங்கள்:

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

ஒவ்வொரு capability-க்கும் தனித்தனி worker செயல்முறைகள் கிடைக்கின்றன, எனவே இது spec-ஐ Chrome மற்றும் Firefox இரண்டிலும் இயக்குகிறது. பிற செல்லுபடியான `browserName` மதிப்புகள் `chromium`, `msedge` மற்றும் `safari` ஆகும். headless முறையில் இயக்க, `'goog:chromeOptions': { args: ['headless', 'disable-gpu'] }` போன்ற உலாவி arguments-ஐச் சேர்க்கவும். Firefox மற்றும் Edge-க்கு [Run Browser Headless](/docs/capabilities#run-browser-headless) பார்க்கவும்; Safari-இல் headless முறை இல்லை.

## உங்கள் பாதையைத் தேர்ந்தெடுங்கள் {#choose-your-path}

உலாவிகள் முழுவதும் end-to-end சோதனை:

- [Capabilities](/docs/capabilities): உலாவி விருப்பங்கள், headless முறை, உலாவி சேனல்கள் (Canary, Nightly, Safari Technology Preview) மற்றும் `wdio:*` டிரைவர் விருப்பங்கள்.
- [Driver Binaries](/docs/driverbinaries): தானியங்கு உலாவி மற்றும் டிரைவர் அமைப்பு எவ்வாறு செயல்படுகிறது, மற்றும் தனிப்பயன் binaries-ஐ எவ்வாறு சுட்டுவது.
- [Automation Protocols](/docs/automationProtocols): WebDriver vs. WebDriver BiDi.
- [WebDriver BiDi commands](/docs/api/webdriverBidi): `browser` object-இல் கிடைக்கும் நேரடி BiDi நெறிமுறைக் கட்டளைகள்.
- [Selectors](/docs/selectors): CSS, text, ARIA, deep (shadow DOM) மற்றும் React selectors.
- [Auto-waiting](/docs/autowait) மற்றும் [Timeouts](/docs/timeouts): WebdriverIO elements-க்காக எவ்வாறு காத்திருக்கிறது மற்றும் எதைச் சரிசெய்யலாம்.
- [Multi-remote](/docs/multiremote): ஒரே சோதனையில் பல உலாவிகளைக் கட்டுப்படுத்துங்கள், எ.கா. chat அல்லது WebRTC பயன்பாடுகளுக்கு.

WebDriver BiDi தேவைப்படும் உலாவித் திறன்கள் (Chrome, Edge மற்றும் Firefox; Safari அல்ல):

- [Request Mocks and Spies](/docs/mocksandspies): `browser.mock()` மூலம் நெட்வொர்க் கோரிக்கைகளை இடைமறிக்கவும், மாற்றவும் அல்லது stub செய்யவும். [Mock object](/docs/api/mock)-ஐயும் பார்க்கவும்.
- [Emulation](/docs/emulation): `browser.emulate()` மூலம் geolocation, media features, user agent, offline நிலை, locale, timezone, திரை மற்றும் சாதனங்களை எமுலேட் செய்யுங்கள்.

உண்மையான உலாவியில் component மற்றும் unit சோதனை:

- [Component Testing](/docs/component-testing): Vite அடிப்படையிலான [Browser Runner](/docs/runner#browser-runner) எவ்வாறு செயல்படுகிறது மற்றும் அதை எவ்வாறு அமைப்பது.
- Framework வழிகாட்டிகள்: [React](/docs/component-testing/react), [Vue.js](/docs/component-testing/vue), [Svelte](/docs/component-testing/svelte), [SolidJS](/docs/component-testing/solid), [Preact](/docs/component-testing/preact), [Lit](/docs/component-testing/lit), [Stencil](/docs/component-testing/stencil).
- component சோதனைகளுக்கான [Mocking](/docs/component-testing/mocking) மற்றும் [Coverage](/docs/component-testing/coverage).

Visual மற்றும் accessibility சோதனை:

- [Visual Testing](/docs/visual-testing): `@wdio/visual-service` மூலம் திரை, element மற்றும் முழுப் பக்கப் படங்களின் ஒப்பீடு.
- [Snapshot](/docs/snapshot): DOM மற்றும் object snapshot assertions.
- [Axe Core](/docs/accessibility-testing/axe-core): உங்கள் சோதனைகளிலிருந்து Deque axe accessibility ஸ்கேன்களை இயக்குங்கள்.

விரிவாக்குதல்:

- [Selenium Grid](/docs/seleniumgrid), [Cloud Services](/docs/cloudservices) மற்றும் [Docker](/docs/docker): உலாவிகளைத் தொலைவிலிருந்து இயக்குங்கள்.
- [Sharding](/docs/sharding): ஒரு suite-ஐ CI இயந்திரங்களுக்கிடையே பிரித்திடுங்கள்.

ஒரு component சோதனை அதே config கோப்பை வேறொரு runner உடன் பயன்படுத்துகிறது. உதாரணமாக, React preset-ஐப் பயன்படுத்த:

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

Browser Runner-க்கு `@wdio/browser-runner` தேவை. React preset-க்கு `@vitejs/plugin-react`-உம் தேவை, மேலும் rendering-க்கு `@testing-library/react`-ஐ வழிகாட்டிகள் பரிந்துரைக்கின்றன. `vue`, `svelte`, `solid`, `react`, `preact` மற்றும் `stencil` ஆகியவற்றுக்கு presets உள்ளன. பிற எதற்கும், அதற்குப் பதிலாக `viteConfig`-ஐப் பயன்படுத்துங்கள்.

## சிக்கல் தீர்வு {#troubleshooting}

- CI-இல் "user data directory is already in use" அல்லது "DevToolsActivePort file doesn't exist" பிழையுடன் Chrome தொடங்கத் தவறினால்: [Headless & Display Servers](/docs/headless-and-display-servers#troubleshooting) பார்க்கவும்.
- Windows-இல் அல்லது Linux-இல் Xvfb-இன் கீழ், headed உலாவி மற்றும் இணை workers உடன் Hover அல்லது `moveTo()` சோதனைகள் இடையிடையே தோல்வியடைந்தால்: OS pointer-இன் கீழ் மற்றொரு worker-இன் உலாவிச் சாளரம் திறக்கும்போது அல்லது மூடும்போது, அதன் கீழுள்ள பக்கம் உண்மையான மவுஸ் நிகழ்வுகளைப் பெறுகிறது. `wdio run --headless` மூலம் அல்லது [Run Browser Headless](/docs/capabilities#run-browser-headless)-இல் உள்ள args மூலம் headless முறையில் இயக்குங்கள். Linux-இல், [Weston](/docs/headless-and-display-servers#which-display-server-is-used) (`displayServer: 'wayland'`) இதையும் தவிர்க்கிறது.
- `browser.mock()` அல்லது `browser.emulate()` எந்த விளைவும் ஏற்படுத்தவில்லை என்றால்: அமர்வு WebDriver BiDi-ஐப் பயன்படுத்தவில்லை. உங்கள் உலாவி (Safari-இல் BiDi ஆதரவு இல்லை), உங்கள் cloud வழங்குநர் மற்றும் `wdio:enforceWebDriverClassic` ஆகியவற்றைச் சரிபார்க்கவும்.
- proxy-க்குப் பின்னால் டிரைவர்கள் அல்லது உலாவிகளைப் பதிவிறக்க முடியவில்லை என்றால்: [Custom Driver Download Host](/docs/capabilities#custom-driver-download-host) மற்றும் [Proxy Setup](/docs/proxy) பார்க்கவும்.
- நிலையற்ற (flaky) சோதனைகள்: [Retry Flaky Tests](/docs/retry) மற்றும் [Debugging](/docs/debugging) பார்க்கவும்.

## அடுத்த படிகள் {#next-steps}

- ஒவ்வொரு `wdio.conf.ts` விருப்பத்திற்குமான [Configuration](/docs/configuration) குறிப்பு.
- [TypeScript Setup](/docs/typescript) மற்றும் [Frameworks](/docs/frameworks) (Mocha, Jasmine, Cucumber).
- பெரிய suites-ஐக் கட்டமைக்க [Page Object Pattern](/docs/pageobjects).
- WebdriverIO மூலம் ஒரு AI agent உலாவி அமர்வை இயக்க அனுமதிக்க [MCP](/docs/mcp).
- பிற தளங்கள்: [Mobile Apps](/docs/platforms/mobile), [Desktop Apps](/docs/platforms/desktop), [Extensions & Editors](/docs/platforms/apps-and-extensions).