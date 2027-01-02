---
id: mobile
title: Mobilappar
description: Konfigurera och kör WebdriverIO-tester för native-, hybrid- och mobila webbappar på Android- och iOS-emulatorer, simulatorer, riktiga enheter och enhetsmoln.
---

WebdriverIO automatiserar Android och iOS via [Appium](/docs/appium), som talar WebDriver-protokollet. Dina tester använder samma `browser`-objekt (med aliaset `driver`), samma `$`/`$$`-selektorer och samma `expect`-matchare som webbläsartester. Appium dirigerar varje session till en plattformsdrivrutin som väljs av `appium:automationName`. För Android är det `UiAutomator2`, med Espresso som ett alternativ som låser upp extra selektorstrategier. För iOS och iPadOS är det `XCUITest`. Med dessa drivrutiner kan du testa native-appar och mobilwebb i Chrome på Android eller Safari på iOS. Du kan också testa hybridappar och växla mellan native-kontexten och inbäddade webviews. Sessioner kan köras på Android-emulatorer, iOS-simulatorer, riktiga enheter eller enhetsmoln som Sauce Labs, BrowserStack, TestingBot och TestMu AI. [`@wdio/appium-service`](/docs/appium-service) startar och stoppar en lokal Appium-server åt dig. Utöver det råa Appium-API:et lägger WebdriverIO till plattformsoberoende [mobilkommandon](/docs/api/mobile) som `tap`, `swipe`, `longPress`, `scrollIntoView` och `switchContext`.

## Snabbstart {#quick-start}

Förutsättningar: Android Studio med ett Android SDK och en emulator för Android; Xcode och en simulator på macOS för iOS. `npx appium-installer` guidar dig genom konfigurationen av miljön, och `npm init wdio@latest .` skapar grundstrukturen för ett mobilprojekt (välj Android eller iOS). För att konfigurera manuellt:

```sh
npm install --save-dev @wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter @wdio/appium-service appium tsx
npx appium driver install uiautomator2   # Android
npx appium driver install xcuitest       # iOS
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
    port: 4723,
    specs: ['./test/specs/**/*.ts'],
    capabilities: [{
        platformName: 'Android',
        'appium:deviceName': 'Android GoogleAPI Emulator',
        'appium:platformVersion': '12.0',
        'appium:automationName': 'UiAutomator2',
        'appium:app': './path/to/app.apk'
    }],
    services: ['appium'],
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

```ts title="test/specs/app.e2e.ts"
import { expect, driver, $ } from '@wdio/globals'

describe('My app', () => {
    it('should open the contacts screen', async () => {
        await $('~Contacts').click()
        await expect($('~Add contact')).toBeDisplayed()
    })

    it('should interact with a webview', async () => {
        await driver.switchContext({ title: 'My Webview Title' })
        await expect($('h1')).toBeDisplayed()
    })
})
```

```sh
npx wdio run ./wdio.conf.ts
```

`~` är selektorn för accessibility id: den mappas till `content-description` på Android och `accessibilityIdentifier` på iOS, och är den föredragna plattformsoberoende strategin. Ersätt exemplens id:n, webview-titeln och appsökvägen med dina egna.

Andra mål ändrar endast capabilities:

```ts title="iOS simulator (native app)"
{
    platformName: 'iOS',
    'appium:deviceName': 'iPhone Simulator',
    'appium:platformVersion': '16.4',
    'appium:automationName': 'XCUITest',
    'appium:app': './path/to/MyApp.app' // .app för simulatorer, signerad .ipa för riktiga enheter
}
```

```ts title="Mobile web (Chrome on an Android emulator)"
{
    platformName: 'Android',
    browserName: 'Chrome',
    'appium:deviceName': 'Android GoogleAPI Emulator',
    'appium:platformVersion': '12.0',
    'appium:automationName': 'UiAutomator2'
}
```

För mobilwebb på iOS, använd `platformName: 'iOS'`, `browserName: 'Safari'` och `'appium:automationName': 'XCUITest'`.

## Välj din väg {#choose-your-path}

- [Appium-konfiguration](/docs/appium): vilka plattformar Appium täcker (iOS, Android, Tizen, TV-appar) och hur du installerar verktygskedjan.
- [Appium Service](/docs/appium-service): tjänstens alternativ (`args`, `command`, `logPath`), `npx start-appium-inspector` för att öppna Appium Inspector, samt en betaoptimerare för långsamma XPath-selektorer.
- [Mobilkommandon](/docs/api/mobile): plattformsoberoende gester och hjälpfunktioner. Täcker hybridappar med [`getContexts`](/docs/api/mobile/getContexts) och [`switchContext`](/docs/api/mobile/switchContext), samt webview-capabilities för iOS.
- [Mobilselektorer](/docs/selectors#mobile-selectors): accessibility id, Android UiAutomator, Espresso data/view-matchare samt iOS predicate strings och class chains.
- [Appium-protokollkommandon](/docs/api/appium): de råa Appium-endpoints som finns tillgängliga på `driver`.
- [Flutter-appar](/docs/flutter-testing/introduction): varför Flutter behöver Appium Flutter Driver, och sedan [förbered appen](/docs/flutter-testing/preparing-flutter-application), [konfigurera Appium](/docs/flutter-testing/base-appium-configuration), [konfigurera WebdriverIO](/docs/flutter-testing/setting-up-webdriverio) och [skriv tester](/docs/flutter-testing/writing-tests).
- [Molntjänster](/docs/cloudservices): anslut till Sauce Labs, BrowserStack, TestingBot, TestMu AI, Perfecto eller RobotActions för att köra på värdbaserade riktiga enheter.
- [Visuell testning](/docs/visual-testing): bildjämförelse för native-appar, hybridappar och mobila webbläsare. För Percy på mobil, se [App Percy](/docs/visual-testing/integrate-with-app-percy).
- [Multi-remote](/docs/multiremote): samordna flera enheter eller webbläsare i ett och samma test.

Att emulera en enhets viewport i en skrivbordswebbläsare med [`browser.emulate('device', ...)`](/docs/emulation) är inte mobiltestning. Skrivbordswebbläsarnas motorer skiljer sig från de mobila, så använd istället Appium med en riktig mobil webbläsare.

## Felsökning {#troubleshooting}

- Sessionen startar inte: se till att Appium-drivrutinen för din `appium:automationName` är installerad och att emulatorn eller simulatorn körs. Använd `port: 4723` om du inte har ändrat Appium-porten.
- iOS hittar ingen webview: prova `appium:webviewConnectRetries`, `appium:webviewConnectTimeout` eller `appium:includeSafariInWebviews` (se [Hybridappar](/docs/api/mobile#hybrid-apps)).
- Android-webview dyker upp långsamt: justera `androidWebviewConnectionRetryTime` och `androidWebviewConnectTimeout` på `getContexts`/`switchContext`.
- Flutter-widgets hittas inte med native-selektorer: det är förväntat. Använd Flutter-drivrutinen och de finders som beskrivs i [Flutter-guiden](/docs/flutter-testing/introduction).

## Nästa steg {#next-steps}

- Referenserna för [Konfiguration](/docs/configuration) och [Capabilities](/docs/capabilities).
- [Page Object-mönstret](/docs/pageobjects) för att dela skärmar mellan Android- och iOS-specifikationer.
- [MCP](/docs/mcp) för att låta en AI-agent styra iOS- och Android-sessioner via Appium.
- Andra plattformar: [Webbläsare](/docs/platforms/web), [Skrivbordsappar](/docs/platforms/desktop), [Tillägg och editorer](/docs/platforms/apps-and-extensions).