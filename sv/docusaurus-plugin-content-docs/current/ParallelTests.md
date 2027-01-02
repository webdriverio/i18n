---
id: parallel-tests
title: Parallella tester i en specfil
description: "Kör Mocha-testerna eller Cucumber-scenarierna i en specfil samtidigt, vart och ett i sin egen WebDriver BiDi-browsing context, med mochaOpts.parallelMode eller cucumberOpts.parallelMode, en form av browser pooling som liknar Playwrights fullyParallel."
---

Sedan v10 kan WebdriverIO köra testerna i en specfil samtidigt. Varje Mocha-`it()` eller Cucumber-scenario får sitt eget webbläsarfönster (en WebDriver BiDi-[browsing context](https://w3c.github.io/webdriver-bidi/#browsing-context)) i en worker och en webbläsarsession. Använd det för specfiler med många oberoende tester: de blir klara snabbare, och du behöver inte fler worker-processer eller webbläsarsessioner, eftersom varje test bara kostar öppnandet av ett fönster.

Det är en form av browser pooling: testerna delar en pool av fönster i en webbläsare, inte en pool av webbläsare. Om du kommer från Playwright är `parallelMode: 'userContexts'` den närmaste motsvarigheten till [`fullyParallel: true`](https://playwright.dev/docs/test-parallel#parallelize-tests-in-a-single-file): varje test får sin egen isolerade kontext. Skillnaden är att Playwright fördelar testerna i en fil över worker-processer, var och en med sin egen webbläsare, medan WebdriverIO kör dem samtidigt i en worker och en webbläsare.

Detta är skilt från [`maxInstances`](./OrganizingTestSuites.md), som kör hela specfiler parallellt, en worker och en session per spec. Du kan kombinera de två: `maxInstances` anger hur många specfiler som körs samtidigt, och `maxParallelContexts` anger hur många tester som körs samtidigt inuti var och en av dessa filer.

:::warning Experimentell
Parallellt läge kräver den experimentella capabilityn `'wdio:experimentalBiDiCommands'`, som ändrar hur elementkommandon implementeras i varje test, inte bara parallella. Se [Beteendeändringar i BiDi-elementkommandona](#behavior-changes-of-the-bidi-element-commands).
:::

## Aktivera parallellt läge {#enable-parallel-mode}

Du behöver:

- en WebDriver BiDi-session (standard, om du inte anger `'wdio:enforceWebDriverClassic': true`),
- capabilityn `'wdio:experimentalBiDiCommands': true`,
- `@wdio/mocha-framework` eller `@wdio/cucumber-framework`. Jasmine stöder inte parallellt läge. Med Vitest, använd `test.concurrent` och [`vitestOpts.parallelMode`](./VitestFramework.md#configuration).

Chrome och Edge 137 till 156 blir långsammare efter varje stort BiDi-meddelande, t.ex. en skärmdump ([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). Använd Chrome 157 eller Edge 158 och senare.

Om sessionen inte använder BiDi, eller om capabilityn saknas, loggar WebdriverIO en varning och kör testerna ett efter ett. Utan `parallelMode` ändras ingenting.

### Mocha {#mocha}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./test/specs/**/*.e2e.ts'],
    maxInstances: 1,
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'mocha',
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000,
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

Specfilen behöver inga ändringar:

```ts title="test/specs/pages.e2e.ts"
import { browser, $, expect } from '@wdio/globals'

describe('webdriver.io', () => {
    it('shows the API page', async () => {
        await browser.url('https://webdriver.io/docs/api')
        await expect($('h1')).toHaveText('Introduction')
    })

    it('shows the getting started page', async () => {
        await browser.url('https://webdriver.io/docs/gettingstarted')
        await expect($('h1')).toHaveText('Getting Started')
    })
})
```

Båda testerna körs samtidigt, vart och ett i sitt eget fönster. `browser.url()`, `$()` och `expect()` verkar på fönstret för det test som anropar dem.

### Cucumber {#cucumber}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./features/**/*.feature'],
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'cucumber',
    cucumberOpts: {
        require: ['./features/step-definitions/**/*.ts'],
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

Varje scenario i en feature-fil körs i sitt eget fönster. Profiler (`cucumberOpts.profiles`, `cucumberOpts.file`), specar med radnummer (`--spec ./features/login.feature:5`) och alternativen `tags`, `name`, `order`, `strict`, `dryRun`, `failFast`, `retry` och `retryTagFilter` fungerar som i en sekventiell körning. Features, scenarier, steg och hooks rapporteras som i en sekventiell körning, även med `ignoreUndefinedDefinitions`, `failAmbiguousDefinitions`, `tagsInTitle` och `scenarioLevelReporter`.

## Alternativ {#options}

| Alternativ | Värden | Standard | Beskrivning |
| --- | --- | --- | --- |
| `parallelMode` | `'contexts'`, `'userContexts'` | inte satt (sekventiellt) | Aktiverar parallellt läge och väljer hur mycket testerna delar. |
| `maxParallelContexts` | tal | `os.cpus().length` | Hur många tester som körs samtidigt. |

Ange båda i `mochaOpts` eller i `cucumberOpts`.

`maxParallelContexts` anger antalet platser (slots). Varje plats kör ett test i taget, öppnar fönstret för sitt nästa test medan det aktuella testet körs, och stänger det föregående fönstret i bakgrunden. Upp till 3 × `maxParallelContexts` fönster, plus sessionens första fönster, kan därför vara öppna under en kort tid: varje plats kan ha ett aktivt, ett förhämtat och ett stängande fönster. Parallellt läge stänger bara de fönster det självt har öppnat.

## Välj mellan `contexts` och `userContexts` {#choose-between-contexts-and-usercontexts}

| | `'contexts'` | `'userContexts'` |
| --- | --- | --- |
| Fönster per test | ja | ja |
| Cookies, `localStorage`, service workers | delas av alla tester | isolerade per test ([user context](https://w3c.github.io/webdriver-bidi/#user-context)) |
| Inloggning | en gång, om testerna återanvänder sessionscookien | i varje test |
| Drivrutinsstöd | alla BiDi-webbläsare | kräver stöd för `browser.createUserContext()`, annars misslyckas körningen |

Välj `'contexts'` som standard. Välj `'userContexts'` när tester inte får se varandras cookies eller lagring, till exempel tester som loggar in som olika användare. Precis som `'contexts'` faller `'userContexts'` tillbaka till en sekventiell körning med en varning när sessionen inte är WebDriver BiDi eller när `'wdio:experimentalBiDiCommands'` saknas i capabilities. Om drivrutinen inte stöder `browser.createUserContext` misslyckas körningen i stället för att falla tillbaka.

En flik eller ett fönster som ett test öppnar med `browser.newWindow(url)` öppnas från testets fönster, så det har testets cookies och lagring. För att öppna ett fönster utanför testets isolering av cookies och lagring, skapa det med `browser.browsingContextCreate()` och hämta dess browsing context från `browser.browsingContexts()`:

```js
const { context } = await browser.browsingContextCreate({ type: 'window' })
await browser.browsingContextNavigate({ context, url: 'https://example.com', wait: 'complete' })
const outside = (await browser.browsingContexts()).find((c) => c.contextId === context)
await outside.$('h1').getText()
```

## Vad varje test äger {#what-each-test-owns}

Inuti ett parallellt test verkar dessa kommandon på testets eget fönster:

- navigering: `url`, `back`, `forward`, `refresh`, `getUrl`, `getTitle`
- elementkommandon: `$`, `$$`, `shadow$`, `click`, `setValue`, `getText`, `waitFor*`-kommandona och andra
- `execute`, `actions`, `addInitScript`
- cookies: `getCookies`, `setCookies`, `deleteCookies` använder cookies för testets fönster (dess user context med `'userContexts'`), enligt beskrivningen i [Beteendeändringar i BiDi-elementkommandona](#behavior-changes-of-the-bidi-element-commands)
- `mock()`: en mock som skapas i ett parallellt test fångar och registrerar bara förfrågningar från det testets fönster och dess frames, så två tester kan mocka samma URL. Ett test kan åsidosätta en mock för samma URL som `beforeSuite` i `wdio.conf.ts` skapade: testets mock svarar i dess fönster, och `beforeSuite`-mocken fortsätter att svara i de andra fönstren. Skapa en standardmock i `beforeSuite` och åsidosätt den i testet, eller i en `before()`- eller `beforeEach()`-hook i specfilen. Se [Which mock answers a request](/docs/api/mock#which-mock-answers-a-request)
- `mockClearAll()`, `mockRestoreAll()`: bara de mockar som testet skapade, även i dess `before()`-hook och på flikar det öppnade. Mockar som skapats i `beforeSuite`-hooken i `wdio.conf.ts`, utanför testfönstren, finns kvar
- skärmdumpar: `saveScreenshot`, `takeElementScreenshot`

## Kommandon som kastar fel i parallellt läge {#commands-that-throw-in-parallel-mode}

Vissa kommandon verkar på hela webbläsaren eller hela sessionen, så de kan inte rikta sig mot ett enskilt tests fönster. Inuti ett parallellt test kastar de ett fel i stället för att påverka ett annat test:

| Kommandon | Varför | Använd i stället |
| --- | --- | --- |
| `getWindowSize`, `setWindowSize` | OS-fönstret är delat | använd `browser.setViewport()` för att ställa in storleken på ett tests sida. Parallella tester delar ett OS-fönster |
| `throttleNetwork`, `throttleCPU` | de gäller hela webbläsaren | kör de testerna utan parallellt läge |
| `closeWindow`, `switchToParentFrame` | de ändrar det fokuserade fönstret, som alla tester delar | håll varje test i sitt eget fönster |
| `reloadSession`, `setTimeout` | de ändrar sessionen som alla tester delar | anropa dem i `before`-hooken i `wdio.conf.ts` |
| `acceptAlert`, `dismissAlert`, `getAlertText`, `sendAlertText` | alerts tillhör en browsing context | anropa dem på den kontext som `browser.url()` returnerar: `const page = await browser.url('https://webdriver.io'); await page.acceptAlert()`. Använd `page.acceptAlert(text)` i stället för `sendAlertText(text)`. `dismissAlert()` och `getAlertText()` fungerar också på kontexten |
| `getComputedRole`, `getComputedLabel` | WebDriver BiDi kan inte läsa dem | kör de testerna utan parallellt läge |

`switchWindow` togs bort för alla WebDriver BiDi-sessioner i v10, inte bara i parallellt läge. Det kastar ``switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. Hold the browsing context returned by `browser.url()` or `browser.newWindow()`, or find one with `browser.browsingContexts()`.`` Behåll kontextobjektet i stället för att byta till det.

WebdriverIO avfärdar prompter automatiskt om inget lyssnar på `dialog`-händelsen, så registrera en lyssnare (`browser.on('dialog', () => {})`) innan du besvarar en prompt från ett test.

Alla andra WebDriver Classic-kommandon kastar också fel. Endast `status`, `getTimeouts` och `getWindowHandles` är tillåtna. Om ett WebdriverIO-kommando faller tillbaka till WebDriver Classic i parallellt läge utan att du anropar ett Classic-kommando, vänligen [rapportera det](https://github.com/webdriverio/webdriverio/issues/new/choose).

## Hooks och timeouts {#hooks-and-timeouts}

### Mocha {#mocha-1}

- `before()` och `after()` i en specfil körs **en gång per test**, inte en gång per `describe`, eftersom varje test har sitt eget fönster. Varje test kör `before`, `beforeEach`, testet, `afterEach` och `after` i sitt fönster. Lägg setup som ska köras en gång per specfil i hookarna `beforeSuite` / `afterSuite` i `wdio.conf.ts`. Dessa körs en gång, utanför alla testfönster.
- Eftersom varje test kör sina egna hooks påverkar en misslyckad hook bara sitt eget test. En misslyckad `before()` eller `after()` rapporteras en gång för varje test, inte en gång för `describe`, eftersom parallellt läge kör den en gång för varje test. En misslyckad `beforeEach()` eller `afterEach()` stoppar inte de andra testerna i `describe`. I en sekventiell körning hoppar Mocha över dem. Med `failHookAffectedTests` (standard) misslyckas testet som en misslyckad `before()` eller `beforeEach()` hoppar över med samma text som i en sekventiell körning. Bara hookens titel kan skilja sig: en misslyckad `beforeEach()` namnger testet i sitt eget fönster (`"before each" hook for "t2"`), medan en sekventiell körning namnger det första testet för alla.
- Endast `mochaOpts.timeout` gäller. `this.timeout()` i ett test eller en hook kastar fel, och `it(...).timeout()` eller en `describe`-timeout ignoreras med en varning. Se [Mocha timeouts and the WebdriverIO hooks](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks).
- `mochaOpts.bail` och Mocha-retries stöds inte och får körningen att misslyckas: `mochaOpts.retries`, `this.retries(n)` i en `describe` och `it(...).retries(n)`. `this.retries()` i ett test eller en hook kastar fel. [WebdriverIO-retries](./Retry.md) (`it(title, fn, retries)`) fungerar i parallellt läge.
- `.only()`, `this.skip()`, `grep`, `fgrep` och `invert` fungerar som i en sekventiell körning.
- Ett fel som inget test väntar på (till exempel en timer som kastar fel) får testet eller hooken i det fönster det kommer från att misslyckas, och de andra testerna fortsätter. Precis som i en sekventiell körning får en ohanterad rejection inte ett test att misslyckas, och med `mochaOpts.allowUncaught` avslutar felet workern. Ett fel som kommer efter att dess test har avslutats, medan andra tester fortfarande körs, får körningen att misslyckas och loggas, men inget test visar det (en sekventiell körning visar det på det test som körs vid den tidpunkten). Efter att det sista fönstret har stängts avslutar ett sådant fel workern, som i en sekventiell körning. Detsamma gäller för ett fel från en event emitter som din kod skapade utanför ett test, och på Node.js 22 för ett fel från `queueMicrotask()`, eftersom testets fönster inte är känt där.
- `mochaOpts.dryRun`, `forbidPending` och `checkLeaks` gäller inte i parallellt läge ännu: testerna körs, ett väntande (pending) test misslyckas inte, och en global läcka rapporteras inte.

### Cucumber {#cucumber-1}

- `BeforeAll` / `AfterAll` och hookarna `beforeFeature` / `afterFeature` i `wdio.conf.ts` körs en gång per worker, inte en gång per feature. En `BeforeAll` / `AfterAll` rapporteras en gång, när den startar och när den slutar: en `BeforeAll` som en hook i den första featuren, en `AfterAll` som en hook i den sista featuren, som i en sekventiell körning. `beforeFeature` / `afterFeature` tar bara emot uri och feature för den första feature-filen, vilket spelar roll när en worker kör flera feature-filer, till exempel grupperade specar. De körs utanför alla scenariers fönster, så de får inte använda kommandon som kräver ett.
- `Before` / `After`, `BeforeStep` / `AfterStep` och scenario- och steg-hookarna i `wdio.conf.ts` körs för varje scenario, i det scenariots fönster.
- `cucumberOpts.strict` är som standard `true`, som i Cucumber: ett väntande steg får körningen att misslyckas. Ange `strict: false` för att låta det passera.
- Med `failFast` slutförs de scenarier som redan körs i andra fönster efter det första misslyckandet. De scenarier som inte har startat rapporteras som överhoppade, som i en sekventiell körning.
- Med `ignoreUndefinedDefinitions: true` får ett tvetydigt steg (med `failAmbiguousDefinitions: false`) körningen att misslyckas. En sekventiell körning passerar då.
- Cucumber-formatters (`format`, `formatOptions`, `publish`) körs inte, så de skriver ingen fil.
- Ett fel som inget steg väntar på (till exempel en timer som kastar fel, eller en ohanterad rejection) får steget eller hooken i det fönster det kommer från att misslyckas, som i en sekventiell körning, och de andra scenarierna fortsätter. Ett fel som kommer efter att dess scenario har avslutats, medan andra scenarier fortfarande körs, får körningen att misslyckas och loggas, men inget steg visar det (en sekventiell körning visar det på det steg som körs vid den tidpunkten). Detsamma gäller för ett fel från en event emitter som din kod skapade utanför ett scenario, och på Node.js 22 för ett fel från `queueMicrotask()`, eftersom scenariots fönster inte är känt där. Ett fel i `BeforeAll` / `AfterAll` får den hooken att misslyckas, som i en sekventiell körning.

### Båda ramverken {#both-frameworks}

Ett tests fönster stängs så snart testet är klart. Starta inte timers eller promises som fortsätter att köras efter att testet har avslutats.

## Beteendeändringar i BiDi-elementkommandona {#behavior-changes-of-the-bidi-element-commands}

`'wdio:experimentalBiDiCommands': true` byter ut implementationen av flera elementkommandon i varje test i sessionen, sekventiellt eller parallellt:

- `addValue` och `clearValue` skickar syntetiska DOM-händelser, inte betrodda tangenthändelser.
- `getAttribute` följer WebDriver-reglerna för egenskaps- och attributvärden.
- `click` skickas via Actions API.
- På en sida utan värd, såsom `about:blank`, kastar `setCookies` fel för en cookie utan `domain`.
- `getCookies`, `setCookies` och `deleteCookies` använder fönstrets cookie-burk (WebDriver BiDi-lagringspartitionen för dess user context), som Puppeteer gör. `getCookies` och `deleteCookies` behåller de cookies som sidan ser efter domän och sökväg, eller med en `domain` i filtret cookies för den domänen, oavsett vilken sida som är öppen. Säkra cookies och partitionerade (CHIPS) cookies finns kvar i resultatet, även en cookie för sidans värd som är partitionerad under en annan toppnivåwebbplats. `setCookies` skickar `domain` som angivet: `example.com` är en cookie endast för värden, `.example.com` går även till underdomänerna. `getCookies(filter, sourceOrigin)` läser WebDriver BiDi-lagringspartitionen för det ursprunget, och `getCookies(filter, null)` alla cookies i fönstret. `sameSite` är i gemener i resultatet. BiDi-fel görs inte om med WebDriver Classic.

Kör din svit en gång med capabilityn och utan `parallelMode` för att hitta tester som är beroende av Classic-beteendet.

## Reporters {#reporters}

Reporters som utökar [`@wdio/reporter`](./CustomReporter.md) rapporterar parallella tester under rätt svit och kopplar ett kommando till det test vars browsing context skickade det.

`@wdio/allure-reporter` stöder parallellt läge med Mocha och Cucumber. Med Mocha skriver den ett tests resultat när testet och dess `afterEach()`- och `after()`-hooks avslutas. `before()`- och `after()`-hooks körs en gång per test i parallellt läge, så rapporten visar deras fixtures en gång per test. Med Cucumber behåller varje scenario sitt eget resultat, sina egna steg och bilagor.

`@wdio/spec-reporter` stöder parallellt läge: varje Mocha-`describe`-block och varje Cucumber-scenario visas under sin egen förälder, även när tester körs samtidigt.

`@wdio/cucumberjs-json-reporter` stöder parallellt läge: varje scenario behåller sina egna steg, hooks, stegrader och bilagor. En bilaga från kod som körs utanför ett scenario, såsom WebdriverIO-hooken `after`, hamnar på det scenario som startade sist. En misslyckad `BeforeAll`- eller `AfterAll`-hook finns inte i JSON-filen, eftersom den inte har något scenario att kopplas till.

`@wdio/html-reporter` stöder parallellt läge med Mocha och Cucumber. Den visar varje logg, skärmdump och video under det test som skickade den, även när den kommer från en hook eller efter att testet har avslutats. En händelse från kod som körs utanför ett test, såsom en `AfterAll`-hook eller en `browser.on()`-callback (en lyssnare gäller hela sessionen och får händelserna från alla testfönster), hamnar på det test som startade sist, och reportern loggar en varning. En händelse från före det första testet (till exempel konfigurationens `before`-hook) hamnar på det första test som startar.

`@wdio/video-reporter` spelar in varje parallellt test i en egen video och kopplar den till det testet i Allure.

En anpassad reporter får inte anta att ett test avslutas innan nästa startar. Se [Reporters and parallel tests](./CustomReporter.md#reporters-and-parallel-tests).

## Molnleverantörer {#cloud-vendors}

Molnleverantörer spelar in en video, en uppsättning loggar och en teststatus per webbläsarsession. I parallellt läge delar många tester den sessionen, så leverantörens dashboard kan inte dela upp video, loggar eller godkänd/misslyckad-status per test. `userContexts` kräver också att leverantörens grid stöder `browser.createUserContext` (och `browser.removeUserContext` med Mocha). Parallellt läge har ännu inte testats hos någon molnleverantör.

Vi rekommenderar att du har parallellt läge avstängt när du kör hos en molnleverantör och använder [`maxInstances`](./OrganizingTestSuites.md) för att köra specfiler parallellt. För att stänga av det, ta bort `parallelMode` från ramverksalternativen. Om du bara tar bort `'wdio:experimentalBiDiCommands'` körs testerna ett efter ett och varje körning loggar en varning.

## Felsökning {#troubleshooting}

### `parallelMode: "contexts" requires 'wdio:experimentalBiDiCommands': true to be set in capabilities` {#parallelmode-contexts-requires-wdioexperimentalbidicommands-true-to-be-set-in-capabilities}

Lägg till `'wdio:experimentalBiDiCommands': true` i capabilityn. Utan den körs testerna ett efter ett. Med Cucumber lyder meddelandet `Parallel mode (cucumberOpts.parallelMode: "contexts") requires "wdio:experimentalBiDiCommands" to be set in capabilities`.

### `... is set but the browser session does not support WebDriver Bidi` {#-is-set-but-the-browser-session-does-not-support-webdriver-bidi}

Sessionen använder WebDriver Classic. Ta bort `'wdio:enforceWebDriverClassic': true` från capabilityn, eller använd en webbläsare och drivrutin med stöd för WebDriver BiDi. Med Cucumber lyder meddelandet `Parallel mode (cucumberOpts.parallelMode: "contexts") requires a WebDriver Bidi session. Falling back to sequential execution.`

### `parallelMode: "userContexts" requires browser.createUserContext and browser.removeUserContext, which this driver does not support` {#parallelmode-usercontexts-requires-browsercreateusercontext-and-browserremoveusercontext-which-this-driver-does-not-support}

Drivrutinen kan inte skapa user contexts. Använd `parallelMode: 'contexts'` eller uppdatera webbläsaren och drivrutinen. Med Cucumber lyder meddelandet `cucumberOpts.parallelMode "userContexts" requires browser.createUserContext, which this driver does not provide. Use a driver with BiDi user context support or set parallelMode to "contexts" (shares cookies and storage between scenarios).`

### `... is not supported inside parallel mode tests because ...` or `... is not supported in parallel mode` {#-is-not-supported-inside-parallel-mode-tests-because--or--is-not-supported-in-parallel-mode}

Testet anropade ett kommando från [Kommandon som kastar fel i parallellt läge](#commands-that-throw-in-parallel-mode). Använd alternativet från tabellen.

### `bail is not supported in parallel mode` / `retries is not supported in parallel mode` {#bail-is-not-supported-in-parallel-mode--retries-is-not-supported-in-parallel-mode}

Ta bort `mochaOpts.bail` eller `mochaOpts.retries`, eller `this.retries(n)` / `.retries(n)` i det test som felet nämner, eller kör specfilen utan `parallelMode`. För att köra om ett test i parallellt läge, använd [WebdriverIO-retries](./Retry.md) (`it(title, fn, retries)`).

### `Suite-level hooks (before()/after()) run once per test in parallel mode` {#suite-level-hooks-beforeafter-run-once-per-test-in-parallel-mode}

Specfilen har `before()`- eller `after()`-hooks. De körs för varje test. Flytta setup som bara ska köras en gång till `beforeSuite` / `afterSuite` i `wdio.conf.ts`.

## Relaterade sidor {#related-pages}

- [Organisera testsviter](./OrganizingTestSuites.md): kör specfiler parallellt med `maxInstances`
- [Sharding](./Sharding.md): dela upp sviten över flera maskiner
- [Ramverk](./Frameworks.md): alla alternativ för Mocha och Cucumber
- [Automatiseringsprotokoll](./AutomationProtocols.md): WebDriver BiDi och WebDriver Classic