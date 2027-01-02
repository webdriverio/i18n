---
id: v10-migration
title: Från v9 till v10
description: Uppdatera ett WebdriverIO v9-projekt till v10, inklusive varje brytande ändring och en skill för kodagenter som tillämpar den här guiden.
---

Den här guiden samlar de brytande ändringarna i WebdriverIO `v10` och vad du behöver göra åt dem.

Till skillnad från tidigare huvudversioner kan de flesta av dessa ändringar inte tillämpas av WebdriverIO:s [codemod](https://github.com/webdriverio/codemod), eftersom de beror på vad dina tester faktiskt betyder. De [äldre kommandosignaturerna](#legacy-command-signatures) nedan är mekaniska ersättningar. Varje övrigt avsnitt beskriver hur du hittar de berörda ställena i din testsvit.

## Migrera med en kodagent {#migrate-with-a-coding-agent}

Ge din agent migrerings-skillen för v10 och be den migrera testsviten till WebdriverIO v10 enligt den här sidan. Skillen är proceduren: vad som ska sökas efter, vilken codemod som ska köras och när den ska stanna. Den här sidan är sanningskällan för varje brytande ändring.

Installera den från projektet som du uppgraderar. [Skills-CLI:t](https://skills.sh) läser [`.agents/skills/wdio-v10-migration/SKILL.md`](https://github.com/webdriverio/webdriverio/blob/main/.agents/skills/wdio-v10-migration/SKILL.md) från det här repositoriet och skriver den till skill-katalogen för de agenter du väljer:

```sh
npx skills add webdriverio/webdriverio --skill wdio-v10-migration
```

`--skill wdio-v10-migration` installerar den här skillen. Skills för arbete med WebdriverIO-repositoriet är markerade som interna och erbjuds inte. CLI:t frågar vilka agenter den ska installeras för och skriver skillen till varje agents projektkatalog. Du kan också bifoga den filen i chatten.

Strikta selektorer och bara `specs`-/`exclude`-listor i capabilities syns först när sviten körs. Skillen kan inte avgöra dem enbart utifrån källkoden.

## Node.js {#nodejs}

WebdriverIO v10 kräver Node.js 22.23.4, 24.22.1 eller 26.12.1, eller en senare version i dessa linjer. Det är de första versionerna med det [uppdaterade CA-lagret](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases) efter att eMudhras mellanliggande CA komprometterades. Node.js 18 och 20 stöds inte längre, och Node.js 23 och 25 stöds inte. CI täcker Node.js 22, 24 och 26.

## Komponenttester {#component-tests}

Browser-runnern körs fortfarande i Chrome 90, Edge 90, Firefox 90 och Safari 14.1 eller nyare. Se [Webbläsarstöd](/docs/component-testing#browser-support).

Kod som skickas till `browser.execute` stannar på ES2021, så att den kan köras i äldre webbläsare som testas. Den nivån har inte ändrats.

## Mocha {#mocha}

`@wdio/mocha-framework` och `@wdio/browser-runner` är beroende av [Mocha 12](https://mochajs.org/blog/mocha-12-stable/). Mocha 12 kräver Node.js `^20.19.0 || >=22.12.0`, vilket täcks av v10:s lägstanivå Node.js 22.23.4.

```diff
- mochaOpts: { compilers: ['ts:ts-node/register'] }
+ mochaOpts: { require: ['ts-node/register'] }
```

`mochaOpts.compilers` är borta. Mocha tog bort den sedan länge föråldrade flaggan `--compilers`, så kvarvarande kompilatormappningar ignoreras. Ladda transpilerare eller andra setup-filer med `mochaOpts.require`.

WebdriverIO följer Mochas timeout: `this.timeout()` i ett test eller en hook, och `mochaOpts.timeout: 0`, som stänger av timeouten. I v9 ignorerade WebdriverIO `this.timeout()` i ett test, och från 9.22 fick `mochaOpts.timeout: 0` varje test att misslyckas ("Timeout after -3ms"). WebdriverIO:s `retry`-argument kör inte ett test igen efter en timeout. Se [Mocha-timeouter och WebdriverIO-hooks](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks), även för `mochaOpts.parallelMode`. Nytt i v10: [parallella tester i en spec-fil](./ParallelTests.md) med `mochaOpts.parallelMode` eller `cucumberOpts.parallelMode`, och [`@wdio/vitest-framework`](./VitestFramework.md) för att köra Vitest-specs med `framework: 'vitest'`.

`failHookAffectedTests` är som standard `true`. En misslyckad `before`- eller `beforeEach`-hook får de tester som hooken hoppade över att misslyckas. Sätt `mochaOpts.failHookAffectedTests` till `false` för att bara rapportera hooken.

En hook-titel har beskrivningen eller namnet på hook-funktionen, som i Mocha: `"before each" hook: login for "my test"` för `beforeEach('login', fn)` eller `beforeEach(function login () {})`, eller inget namn för en anonym hook: `"before each" hook for "my test"`. I v9 innehöll den `wrappedHook`, namnet på WebdriverIO:s omslag. Du ser den här titeln i felet för ett test som en misslyckad hook hoppade över, och i namnen på hooks på rotnivå, till exempel i Allure.

Använd `expect-webdriverio` 8, se [expect-webdriverio 8](#expect-webdriverio-8). Mocha kan ladda det paketet två gånger i en och samma process; det delar assertion-tillstånd mellan dessa kopior ([expect-webdriverio#2221](https://github.com/webdriverio/expect-webdriverio/pull/2221)).

Ändringar i Mocha 12 som kan läcka igenom `mochaOpts`:

- `grep` accepterar moderna RegExp-flaggor.
- `ui` är fortfarande `bdd`, `tdd`, `qunit` eller `exports`. Anpassade gränssnitt bör behålla suffixet `*-bdd`, `*-tdd` eller `*-qunit`.
- `parallel` stöds fortfarande inte. WDIO äger parallelliseringen av specs; Mochas worker-pool ger ett fel om du aktiverar den.

Mocha 12 är ESM-först (`"type": "module"`). Programmatisk `require('mocha')` fungerar fortfarande på Node 22 via `require(esm)`. WDIO:s Mocha-CLI (`wdio run … --mochaOpts.*`) är oförändrat; Mochas eget CLI använder nu `util.parseArgs` i stället för yargs.

## Cucumber {#cucumber}

`@wdio/cucumber-framework` är beroende av [`@cucumber/cucumber` 13](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300).

Cucumber 13 kräver Node.js 22, 24 eller 26 eller senare. Det körs inte på Node.js 20, 23 eller 25. Framework-paketet deklarerar v10-intervallet, som också utesluter Node.js 23 och 25.

```diff
- cucumberOpts: { tagExpression: '@smoke' }
+ cucumberOpts: { tags: '@smoke' }
```

`tagExpression` har inget alias. Om du sätter det kastas ett fel, så att ett kvarglömt filter inte i tysthet kör varje scenario.

Cucumber 13 exporterar inte längre `Cli`. Programmatiska körningar går via `runCucumber` från `@cucumber/cucumber/api`, vilket adaptern redan använder.

Andra brytande ändringar i Cucumber 13 (tvetydiga formatter-sökvägar, parallella workers, `BeforeAll` / `AfterAll`) beskrivs i [Cucumbers uppgraderingsguide](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300).

### `strict` och profiler {#strict-and-profiles}

`cucumberOpts.strict` är som standard `true`, som i Cucumber: ett väntande (pending) steg får körningen att misslyckas, och reportrarna visar fortfarande steget som pending. Sätt `strict: false` för att behålla beteendet från v9.

Värden i en Cucumber-profil eller konfigurationsfil används: filen i `cucumberOpts.file`, eller, utan den, Cucumbers standardfil i arbetsmappen (`cucumber.js`, `.cjs`, `.mjs`, `.json`, `.yaml` eller `.yml`). Ett värde i `cucumberOpts` vinner över profilen; tidigare vann även WebdriverIO:s standardvärden (till exempel `retry: 0`), så en profil kunde bara sätta några få alternativ. Profilens `require`- och `import`-listor laddas också, tillsammans med dem i `cucumberOpts`. Profilens `paths`, `requireModule` och `loader` används inte, och workern loggar en varning: använd `specs` och `cucumberOpts.requireModule` (WebdriverIO har sin egen TypeScript-loader). En mapp i profilens `require` eller `import` laddas inte heller, med en varning: använd en glob som `features/support/**/*.js`. Ta bort en Cucumber-konfigurationsfil som du inte använder, eller sätt `cucumberOpts.file: false`.

### `BeforeAll`- och `AfterAll`-hooks {#beforeall-and-afterall-hooks}

En Cucumber-`BeforeAll` / `AfterAll` rapporteras nu som en hook för featuren, godkänd eller misslyckad (tidigare fanns en misslyckad inte i någon rapport). Webbläsarkommandona och konsolloggarna i dess kropp hör till hooken: de från en `AfterAll` hamnade tidigare på det sista steget i det sista scenariot. Allure visar var och en som en fixture för featuren (sätt `disableMochaHooks: true` för att dölja de godkända), och `@wdio/json-reporter` listar den i featurens `hooks`. WebdriverIO:s egna `beforeFeature`-/`afterFeature`-hooks rapporteras inte.

### Feature-uid {#feature-uid}

En Cucumber-features uid är sökvägen till feature-filen från `rootDir`, inte filnamnet: `features/admin/login.feature:1:1` i stället för `login.feature:1:1`. Två feature-filer med samma namn i olika mappar delar inte längre uid. Ett scenarios `parent` och `fullTitle` använder denna uid. `%`, `:` och `#` i sökvägen kodas som `%25`, `%3A` och `%23`, så `uid.split(':')[1]` är fortfarande raden och ett `#` inleder bara ett delnummer. I grupperade specs med slumpmässig ordning får en feature som startar igen svitens uid `<uid>#2`.

Med `scenarioLevelReporter: true` kommer Allures `historyId` från `fullTitle`, så Allure-historiken för varje scenario börjar om med den här ändringen. Den börjar också om när `rootDir` eller sökvägen till feature-filen ändras. För att behålla en gemensam historik för konfigurationsfiler i olika mappar, sätt samma `rootDir` i var och en av dem.

## Jasmine {#jasmine}

`@wdio/jasmine-framework` är beroende av [Jasmine 6](https://jasmine.github.io/upgrade-guides/6.0). Jasmine 6 testas på Node.js 20, 22 och 24. v10:s lägstanivå Node.js 22.23.4 täcker redan det intervallet.

`jasmineNodeOpts` har tagits bort. Konfigurera Jasmine med `jasmineOpts`. Om du sätter `jasmineNodeOpts` kastas ett fel:

```text
The option "jasmineNodeOpts" was removed in WebdriverIO v10. Use "jasmineOpts" instead.
```

```diff
- jasmineNodeOpts: { defaultTimeoutInterval: 60000 }
+ jasmineOpts: { defaultTimeoutInterval: 60000 }
```

`jasmineOpts.failFast` läses inte längre. Använd `jasmineOpts.stopOnSpecFailure`. En kvarglömd `failFast` stoppar inte sviten. Cucumbers `failFast` är ett annat alternativ och fungerar fortfarande.

```diff
- jasmineOpts: { failFast: true }
+ jasmineOpts: { stopOnSpecFailure: true }
```

`jasmineOpts.stopSpecOnExpectationFailure` har tagits bort. Använd `jasmineOpts.oneFailurePerSpec`. Om du sätter den gamla nyckeln kastas ett fel:

```text
The option "jasmineOpts.stopSpecOnExpectationFailure" was removed in WebdriverIO v10. Use "jasmineOpts.oneFailurePerSpec" instead.
```

```diff
- jasmineOpts: { stopSpecOnExpectationFailure: true }
+ jasmineOpts: { oneFailurePerSpec: true }
```

Jasmines synkrona matchers är synkrona igen. I v9 var den globala `expect` Jasmines `expectAsync`, så `expect(1).toBe(1)` returnerade ett promise. I v10 returnerar Jasmines inbyggda matchers och de matchers du lägger till med `jasmine.addMatchers` `undefined`. WebdriverIO-matchers, Jasmines asynkrona matchers och matchers från `jasmine.addAsyncMatchers` returnerar fortfarande ett promise, så fortsätt att använda `await` med dem. Du behöver inte ändra `await expect($('#logo')).toBeDisplayed()` till `expectAsync()`: den globala `expect` skickar WebdriverIO-matchers till `expectAsync` åt dig. `await expect(1).toBe(1)` fortsätter att fungera.

En misslyckad synkron assertion utan `await` får nu specen att misslyckas. I v9 var det ett avvisat promise: om inget väntade på det kunde specen godkännas, med bara en ohanterad avvisning i loggen. Titta efter uppgraderingen på de specs som börjar misslyckas. De hade ett dolt fel i v9, och lösningen finns i testet eller i applikationen, inte i `expect`-anropet:

```js
it('saves the form', async () => {
    const onSave = jasmine.createSpy('onSave')
    await submitForm(onSave)
    // v9: godkändes även när `onSave` inte anropades
    // v10: misslyckas när `onSave` inte anropades
    expect(onSave).toHaveBeenCalled()
})
```

Resultatet av en synkron matcher är nu `undefined`, så `.then()` eller `.catch()` på det kastar ett `TypeError`:

```diff
- expect(total).toBe(3).then(() => log('ok'))
+ expect(total).toBe(3)
+ log('ok')
```

Andra effekter av den här ändringen:

- `oneFailurePerSpec` stoppar nu specen vid dess första misslyckade assertion: omedelbart för en synkron matcher, och när promiset avgörs för en asynkron matcher som väntas med `await`.
- Jasmines spy-matchers fungerar utan `await`. I v9 misslyckades `toHaveBeenCalled`, `toHaveSpyInteractions` och `toHaveNoOtherSpyInteractions` med "Does not take arguments", och en spy som inte anropats godkändes utan `await`.
- `jasmine.addMatchers` ersätts inte längre, så Jasmine visar inte längre sin varning "Monkey patching detected".

En misslyckad `afterAll` får nu körningen att misslyckas. I v9 visade reportern den misslyckade hooken, men körningen godkändes ändå. En spec-fil som börjar misslyckas på det här sättet hade ett dolt fel i v9: rätta hooken.

`toHaveSize` har två betydelser. På ett WebdriverIO-värde är det WebdriverIO-matchern och kontrollerar elementets storlek: ett element, en elementarray (inklusive resultatet av `$$().filter()`), en `Element[]`, ett multi-remote-element, en browser, en browsing context, en mock, `some()`-omslaget, eller ett promise som en kedjebar `$()`. På alla andra värden är det Jasmines matcher och kontrollerar längden. I v9 kördes alltid Jasmines matcher.

```js
expect([1, 2]).toHaveSize(2)                                   // Jasmine, synkron
await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO, asynkron
```

Typerna följer samma regler. `@wdio/jasmine-framework` typar nu den globala `expect` med Jasmines matchers, plus WebdriverIO-matchers och Jasmines asynkrona matchers, som returnerar ett promise. Ta bort `expect-webdriverio/jasmine-wdio-expect-async` från `types` i din `tsconfig.json`, eftersom den typar varje matcher som asynkron. Lägg till `jasmine` om den inte finns där:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "types": ["node", "@wdio/globals/types", "expect-webdriverio/jasmine-wdio-expect-async", "@wdio/jasmine-framework"]
+        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
     }
 }
```

`expect.oneOf()` och `expect.multiRemote()` fungerar nu också i Jasmine-specs. Tidigare fanns de inte på Jasmines `expect` vid körning.

## expect-webdriverio 8 {#expect-webdriverio-8}

`@wdio/globals`, `@wdio/runner` och `@wdio/browser-runner` kräver `expect-webdriverio` 8 som peer dependency. I v9 var det `expect-webdriverio` 5, 6 eller 7. Om din `package.json` listar `expect-webdriverio`, uppdatera den till version 8 i samma ändring som `@wdio/*`-paketen.

`expect-webdriverio` 8 har sina egna brytande ändringar. Dess [migreringsguide från v7 till v8](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v7-to-v8) listar varje ändring och dess ersättning. Från `expect-webdriverio` 5 eller 6, läs också dess [migreringsguide från v5 till v6](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v5-to-v6): version 8 tar bort de API:er som 5.6.9 till 6.0.0 markerade som föråldrade. Version 7 har ingen migreringsguide. Den lägger till stöd för multi-remote, och `toMatchSnapshot()` och `toMatchInlineSnapshot()` på `$$()` lagrar nu `outerHTML` för varje element: uppdatera de snapshotsen. Dessa ändringar är de som mest sannolikt påverkar en testsvit:

- `toHaveText` på `$$()` jämför elementen index för index. En förväntad array i en annan ordning än sidans misslyckas. Använd sidans ordning, `expect.oneOf()` eller `expect.arrayContaining()`.
- En array med förväntade värden på ett enskilt element får `toHaveText`, `toHaveHTML`, `toHaveComputedLabel`, `toHaveComputedRole` och `toHaveElementClass` att misslyckas. Använd `expect.oneOf()`. För `toHaveElementClass` betydde en array "har någon av dessa klasser": använd `expect.oneOf()`, eller en assertion per klass när elementet måste ha alla.
- En list-matcher (`expect.arrayContaining()`, `expect.arrayOf()`) på ett enskilt element, eller med `some()`, kastar ett fel. På `$$()` jämför den värdena för alla element på en gång.
- Ett saknat attribut eller en saknad property matchar aldrig, inte heller en matcher som accepterar inget värde, till exempel `expect.not.stringContaining()`.
- `URL`, `Set`, `Map` och binära värden jämförs efter sitt innehåll. En assertion som godkändes av misstag kan nu misslyckas.
- Hjälptyperna är inte längre globala. En fil som använder `Test`, `TestResult`, `Scenario` eller `WdioCustomMatchers` utan import misslyckas med `Cannot find name`: använd `Frameworks.Test`, `Frameworks.TestResult` och `Frameworks.Scenario` från `@wdio/types`, och `ExpectWebdriverIO.Matchers`.
- `setFeatureFlags()` och alternativet `featureFlags` har tagits bort.
- Dessa föråldrade API:er har tagits bort: `setOptions` (använd `setDefaultOptions`), `getConfig` (använd `getDefaultOptions`), `matchers` (använd `wdioCustomMatchers`), `toHaveAttr` (använd `toHaveAttribute`), `toHaveClass` (använd `toHaveElementClass`), `toBeRequestedWithResponse()` (använd `toBeRequestedWith({ response })`) och `expect-webdriverio/types` (använd `expect-webdriverio/expect-global`).
- Hookarna `beforeAssertion` och `afterAssertion` får namnet på det alias som testet anropade, för `toBeExisting`, `toBePresent`, `toHaveLink`, `toHaveValue` och `toBeRequested`. I v9 fick de namnet på den matcher som låg bakom aliaset, till exempel `toExist` för `toBeExisting`.
- På en multi-remote-browser, ge resultatet av `$$()` till `expect`. En vanlig array som `[...elements]` eller `Array.from(elements)` känns inte igen som element, och assertionen misslyckas.

På en multi-remote-browser kontrollerar en assertion varje instans, och `expect.multiRemote()` ger ett förväntat värde per instans. Se [Multiremote-assertions](/docs/multiremote#assertions).

`autoAssertOnTestEnd: false` har nu effekt. v9 ignorerade det, så fel i mjuka assertions fick alltid testet att misslyckas. Om du sätter det, anropa `expect.assertSoftFailures()` i dina tester, eller ta bort alternativet: annars får ett fel i en mjuk assertion inte längre testet att misslyckas.

## Drivrutinspaket {#driver-packages}

WebdriverIO v10 startar Firefox, Edge och Safari med `geckodriver` 8, `edgedriver` 8 och `safaridriver` 3. I v9 använde det `geckodriver` och `edgedriver` 6 eller 7, och `safaridriver` 1 eller 2. WebdriverIO installerar dem, så du listar dem inte själv. Om din `package.json` listar någon av dem, uppdatera den i samma ändring som `@wdio/*`-paketen.

`geckodriver` och `edgedriver` tar `@wdio/logger` som peer dependency, så de loggar via loggern i din WebdriverIO-installation. I v9 hade `geckodriver` och `edgedriver` en egen kopia av `@wdio/logger`, och den andra kopian tömde loggfilen i `outputDir`. Kör `npm ls @wdio/logger`: varje kopia ska vara version 10. Ett plugin eller en service som fortfarande är beroende av version 9 har samma effekt.

[Uppgraderingsanteckningarna för drivrutinerna](https://github.com/webdriverio/driver#upgrading-to-geckodriver-8-edgedriver-8-and-safaridriver-3) listar varje ändring. Dessa ändringar kan påverka ett WebdriverIO-projekt:

- Nedladdningarna av drivrutiner använder `HTTPS_PROXY` och `HTTP_PROXY`. I v9 ignorerade nedladdningarna av `geckodriver` och `edgedriver` dem. Om en proxy är satt i din miljö men drivrutinernas CDN måste nås direkt, lägg till dess host i `NO_PROXY`.
- `geckodriver` läser inte längre `GECKODRIVER_FILEPATH`. Använd `GECKODRIVER_PATH`.
- `wdio:edgedriverOptions` och `wdio:safaridriverOptions` accepterar `spawnOpts`, precis som `wdio:chromedriverOptions`.

## Nedladdning av webbläsare {#browser-downloads}

I v9 packade WebdriverIO själv upp zip-filerna för Chrome, Chromium och Chromedriver. I v10 använder det systemkommandot `unzip` på Linux och macOS (`tar.exe` eller PowerShell på Windows). Slimmade Docker-avbilder, som `node:24-slim`, har det inte: installera det, se [Docker](/docs/docker#images-where-webdriverio-downloads-the-browser).

I v9 använde nedladdningarna av Chrome, Chromium, Firefox och Chromedriver `HTTPS_PROXY` och `HTTP_PROXY`. I v10 använder de dem bara när `proxy-agent` är installerat i ditt projekt, eller när Node.js körs med `NODE_USE_ENV_PROXY=1`. WebdriverIO loggar en varning när en proxyvariabel är satt men nedladdningen skulle ignorera den. Se [Proxy för nedladdning av webbläsare och drivrutiner](/docs/proxy#proxy-for-browser-and-driver-downloads).

## Proxy med `setGlobalDispatcher` {#proxy-with-setglobaldispatcher}

WebdriverIO v10 använder `undici` 8. I v9 använde det `undici` 6. Om din konfiguration anropar `setGlobalDispatcher` från din egen `undici`, uppdatera det paketet till version 8. WebdriverIO ser inte en dispatcher som `undici` 6, eller `undici` 7 äldre än 7.27, sätter: dess förfrågningar går då förbi den proxyn, utan fel.

## Chrome-profil på Windows {#chrome-profile-on-windows}

I v9 gav en testrunner-worker på Windows Chrome profilmappen `wdio-chrome-<worker id>-<time>` i `outputDir` (eller den temporära mappen) när dina capabilities inte satte någon `--user-data-dir`. Mappen låg kvar på disken efter körningen, och två sessioner i samma worker, till exempel instanserna i en multi-remote-worker, kunde få samma mapp.

I v10 lägger WebdriverIO inte till någon profilmapp. ChromeDriver ger varje session sin egen temporära profil i systemets temporära mapp, även efter `reloadSession()`, som på Linux och macOS. För att behålla en profil, till exempel dess `Crashpad`-kraschdumpar, sätt din egen `--user-data-dir`. WebdriverIO ändrar eller tar aldrig bort den. Ge varje session en egen mapp: capabilities i konfigurationsfilen läses en gång av launchern, så sätt mappen i `beforeSession`, som körs i varje worker:

```js
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const config = {
    // ...
    beforeSession (config, capabilities) {
        if (!/chrom/i.test(capabilities.browserName ?? '')) {
            return
        }
        const chromeOptions = capabilities['goog:chromeOptions'] ??= {}
        if (chromeOptions.args?.some((arg) => arg.includes('user-data-dir'))) {
            return
        }
        chromeOptions.args = [...(chromeOptions.args ?? []), `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'my-profile-'))}`]
    }
}
```

Dessa mappar ligger kvar på disken efter körningen: ta bort dem när du inte längre behöver dem.

I en multi-remote-konfiguration har `capabilities` en post per instans: gör samma sak för varje `capabilities[name].capabilities`. Med W3C-capabilities, använd `capabilities.alwaysMatch`.

## Multi-remote-global {#multi-remote-global}

Den gemena globalen `multiremotebrowser` har tagits bort, från `@wdio/globals` och även från globalerna i `eslint-plugin-wdio`. Använd `multiRemoteBrowser`.

```diff
- import { multiremotebrowser } from '@wdio/globals'
+ import { multiRemoteBrowser } from '@wdio/globals'
```

## Capabilities {#capabilities}

`specs` och `exclude` i capabilities läses inte längre. Använd `wdio:specs` och `wdio:exclude`.

```diff
  capabilities: [{
      browserName: 'chrome',
-     specs: ['./test/specs/chrome/**/*.js'],
-     exclude: ['./test/specs/chrome/skip.js']
+     'wdio:specs': ['./test/specs/chrome/**/*.js'],
+     'wdio:exclude': ['./test/specs/chrome/skip.js']
  }]
```

Konfigurationsnycklarna på toppnivå förblir `specs` och `exclude`. En kvarglömd bar lista på en capability väljer inte filer för den capabilityn. Capabilityn använder då `specs` och `exclude` på toppnivå.

Aliasen `tunnelIdentifier` och `parentTunnel` har tagits bort från typerna för Sauce Labs-alternativ. Använd `tunnelName` och `tunnelOwner`.

## `--shard` {#--shard}

`--shard` är ettbaserad. I v9 körde `--shard 0/4` ingen spec och godkändes, och `--shard 0/1` körde alla specs. Båda misslyckas nu med `the "shard.current" value has to be an integer between 1 and "shard.total"`. En CI-matris med ett nollbaserat index måste använda 1 till 4.

## TypeScript {#typescript}

Typerna `Element`, `MultiRemoteBrowser` och `MultiRemoteElement` som exporterades av `webdriverio` har tagits bort. Använd det globala namnutrymmet `WebdriverIO`.

```diff
- import type { Element } from 'webdriverio'
- const elem: Element = await $('#foo')
+ const elem: WebdriverIO.Element = await $('#foo')
```

`ChainablePromiseElement` deklarerar nu `then`, och `ChainablePromiseArray` deklarerar `then`, `catch` och `finally`. De kedjebara typerna beskriver värdet före `await`. De passar inte längre det väntade värdet:

```ts
let elem: ChainablePromiseElement
elem = await $('h1')
// TS2741: Property 'then' is missing in type 'Element' but required in type 'ChainablePromiseElement'.

let elems: ChainablePromiseArray
elems = await $$('li')
// TS2322: Type 'ElementArray' is not assignable to type 'ChainablePromiseArray'.
```

Typa det väntade värdet som `WebdriverIO.Element` eller `WebdriverIO.ElementArray`:

```diff
- let elem: ChainablePromiseElement = await $('h1')
- let elems: ChainablePromiseArray = await $$('li')
+ let elem: WebdriverIO.Element = await $('h1')
+ let elems: WebdriverIO.ElementArray = await $$('li')
```

Båda kedjebara typerna matchar nu `T extends PromiseLike<unknown>`. En villkorstyp som kontrollerar `PromiseLike` tar en annan gren för `$()` och `$$()` än i v9. Till exempel är `Awaited<ChainablePromiseElement>` nu `WebdriverIO.Element`, och `Awaited<ChainablePromiseArray>` är `WebdriverIO.ElementArray`.

Egenskaperna hos en `$$()` som inte väntats med `await` har bytt typ. De är tillgängliga direkt, innan frågan har lösts, så läs dem utan `await` eller `.then()`:

| Egenskap | v9 | v10 |
|---|---|---|
| `selector` | `Promise<Selector>` | `Selector \| undefined` |
| `parent` | `Promise<...>` | föräldern, inte ett promise (se nedan) |
| `foundWith` | saknas | kommandot som hittade listan, t.ex. `$$` eller `custom$$` |
| `props` | saknas | de extra argumenten till det kommandot |

```diff
- const selector = await $$('li').selector
+ const selector = $$('li').selector
```

På en kedjad fråga som `$('form').$$('input')` är `parent` den kedjebara `$('form')` tills listan har lösts, och det lösta elementet därefter. Vänta på listan med `await` innan du använder `parent` som ett element.

Vid körning returnerar `filter()`, `filterSeries()` och `slice()` på en `$$()`-lista en elementlista, inte en vanlig array. Resultatet behåller `selector`, `foundWith`, `parent` och `props` från källistan. I v9 returnerade `filter()` en vanlig array utan dessa egenskaper. Typerna visar inte detta ännu: `filter()` och `filterSeries()` är deklarerade att returnera `Promise<WebdriverIO.Element[]>`, och `slice()` returnerar `WebdriverIO.Element[]`, så TypeScript rapporterar ett fel när du läser dessa egenskaper på resultatet.

WebdriverIO kör inte frågan igen för själva den härledda listan: ett index bortom dess slut väntar inte på fler träffar, och det returnerar aldrig ett element som filtret uteslöt. Dess medlemmar är fortfarande elementen från källfrågan, med sin ursprungliga `selector` och `index`. Om en medlem blir inaktuell (stale) hämtar WebdriverIO den igen från källfrågan vid det indexet, vilket kan vara ett annat element om sidan har ändrats. Kod som kör om en listas fråga utifrån listans egenskaper, till exempel `parent[foundWith](selector, ...props)`, får hela listan, inte den filtrerade.

Publicerade paket sätter `typeScriptVersion` till 6.0.3, vilket motsvarar den TypeScript-version som det här repositoriet kompileras med.

`browser.mock()` accepterar `URLPattern` från `urlpattern-polyfill` och den inbyggda `URLPattern` (global i Node.js 24, och typad av `dom`-biblioteket i TypeScript 6).

TypeScript 6 markerar `"moduleResolution": "node"` och `"baseUrl"` som föråldrade, och gör `strict` till standard. `create-wdio` genererar nu `"moduleResolution": "bundler"` för ESM-projekt och `"NodeNext"` för CommonJS-projekt. Om du uppdaterar TypeScript i ett befintligt projekt, ändra dessa alternativ i din `tsconfig.json`.

För ett ESM-projekt:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
+        "moduleResolution": "bundler",
         "module": "ESNext"
     }
 }
```

För ett CommonJS-projekt, använd `NodeNext` för båda alternativen, som `create-wdio` gör:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
-        "module": "CommonJS"
+        "moduleResolution": "NodeNext",
+        "module": "NodeNext"
     }
 }
```

TypeScript 6 ändrar också standardvärdet för `types` till `[]`, så det laddar inte längre varje installerat `@types/*`-paket. Om din `tsconfig.json` saknar en `types`-lista misslyckas globaler som Mochas `describe` och `it` med `Cannot find name`. Lista de typpaket som dina tester använder, som `create-wdio` gör. Till exempel, med Mocha:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
+        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
     }
 }
```

`npm create wdio@latest` skriver `compilerOptions.target` och `compilerOptions.lib` som `es2024`. Typkontroll av den filen kräver TypeScript 5.7 eller nyare. `tsx`, som kör konfigurationen och testerna, gör ingen typkontroll, så en äldre kompilator spelar bara roll när du själv kör `tsc`.

En befintlig `tsconfig.json` skrivs inte om. En genererad konfiguration som utökar en annan konfiguration behåller förälderns `target` och `lib`.

I hooken `afterAssertion` är typen för `params.result` nu `{ pass, message }`, som matchers ger den. I v9 var typen `{ result, message }`, men `params.result.result` var alltid `undefined` vid körning. Läs `params.result.pass`:

```diff
  afterAssertion (params) {
-     console.log(params.matcherName, params.result.result)
+     console.log(params.matcherName, params.result.pass)
  }
```

`pass` är `true` när värdet matchar det förväntade värdet, även med `.not`. Med `.not` godkänns alltså assertionen när `pass` är `false`. Hooken talar inte om ifall testet använde `.not`.

## Kommando-hooks {#command-hooks}

Ett elementkommando kör hookarna `beforeCommand` och `afterCommand` en gång, med kommandots argument. I v9 kördes de 2 eller 3 gånger, och det första anropet fick `[]` som `args`. Ett kommando som körs inuti ett annat (till exempel `getElementText` i `getText`) har fortfarande sitt eget par. Hookarna körs inte för händelsefunktionen `emit`. En hook som räknar kommandon eller mäter deras tid ser varje kommando en gång.

För ett elementkommando körs `beforeCommand` innan WebdriverIO väntar på elementet, så elementet kan fortfarande saknas där. `afterCommand` körs efter väntan och eventuella omförsök, med resultatet eller felet från det sista försöket. En hook som behöver det hittade elementet använder `afterCommand`.

Ett kommando som ändrats med `overwriteCommand()`, och en kedjad fråga på ett promise (`$('a').$('b')`), kan fortfarande köra hookarna mer än en gång.

## Reportrar {#reporters}

Webbläsarens `result`-händelse vidarebefordras till reportrar som `client:afterCommand`. Den payloaden och typen `AfterCommandArgs` har inte längre någon `name`-egenskap. Läs `command` i stället. Anpassade kommandon skickade redan `command`.

```diff
  onAfterCommand(args) {
-     console.log(args.name)
+     console.log(args.command)
  }
```

### Anpassade reportrar med Cucumber {#custom-reporters-with-cucumber}

I en sekventiell körning skickar Cucumber nu `test:end` efter varje steg (eller varje scenario med `scenarioLevelReporter`), så `onTestEnd` körs som med Mocha och Jasmine. Ett scenarioförsök som Cucumber kör igen med `scenarioLevelReporter` avslutas med `onTestRetry` och får ingen `onTestEnd`. Avsluta ditt arbete för ett test i `onTestEnd`, och för ett sådant försök i `onTestRetry`. En reporter som gör det här arbetet i `onTestPass` eller `onTestFail` och även i `onTestEnd`, eftersom Cucumber inte skickade `onTestEnd`, gör det nu 2 gånger.

Steget som misslyckas i ett försök som Cucumber kör igen anropar nu `onTestRetry`, inte `onTestFail`. WebdriverIO tar bort det försöket från `this.counts` innan det anropar `onSuiteRetry`. Se [Anpassad reporter](/docs/customreporter).

### Allure {#allure}

`addEnvironment(name, value)` på `@wdio/allure-reporter` har tagits bort. Den hade ingen effekt. Sätt miljörader med [`reportedEnvironmentVars`](/docs/allure-reporter) i Allure-reporterns alternativ.

### JSON-reporter {#json-reporter}

`state.failed` räknar bara det sista försöket av ett test som körts om. I v9 räknades varje misslyckat försök. Med Mochas `retries`, Cucumbers `retry` med `scenarioLevelReporter` och Vitests `retry` ligger de tidigare försöken kvar i `suites[].tests` med `state: 'failed'` och `retried: true`: hoppa över dem när ditt skript räknar tester. Med Cucumbers `retry` på stegnivå finns de tidigare försöken inte i filen. Med Vitest räknas inte en hook i ett omkört försök, och en hook vars fel är dess tests misslyckande, i `state.failed`.

### JUnit-reporter {#junit-reporter}

I en multi-remote-körning namnger `classname` för ett testfall och egenskapen `capabilities` varje instans och dess webbläsare, till exempel `chromeA-chrome_155_0_8059_85_mac+chromeB-chrome_155_0_8059_85_mac.a_test_case`. I v9 var denna del tom (`.a_test_case`). Uppdatera filter på dessa värden. Testhistoriken för dessa tester i ditt CI-verktyg börjar om en gång.

### Cucumber JSON-reporter {#cucumber-json-reporter}

`wdio-cucumberjs-json-reporter` har flyttats in i WebdriverIO-repositoriet som [`@wdio/cucumberjs-json-reporter`](/docs/cucumberjs-json-reporter). Community-paketet är endast för v9: det installerar `@wdio/reporter` 9 och `@wdio/logger` 9.

```sh
npm uninstall wdio-cucumberjs-json-reporter
npm install @wdio/cucumberjs-json-reporter --save-dev
```

`reporters: ['cucumberjs-json']` förblir detsamma: WebdriverIO laddar `@wdio/cucumberjs-json-reporter` för det namnet. Ersätt importerna i dina stegfiler:

```diff
- import cucumberJson from 'wdio-cucumberjs-json-reporter'
+ import cucumberJson from '@wdio/cucumberjs-json-reporter'
```

Alternativen är desamma. JSON-filerna följer Cucumber JSON-formatet närmare. Kontrollera de verktyg och skript som läser dem:

- Scenariots `id` är `<feature id>;<scenario id>`, och `<feature id>;<rule id>;<scenario id>` för ett scenario i en `Rule:`, som i Cucumber JSON-formatet. Tidigare hade delarna ingen avgränsare.
- Featurens `id` behåller tecken som `:` och `/` (bara mellanslag blir `-`), som i Cucumber JSON-formatet. Namnen på JSON-filerna ändras inte, men en feature-del på mer än 200 byte (till exempel många icke-ASCII-tecken) kortas av och slutar med en hash (Linux tillåter 255 byte i ett filnamn), och ett Windows-enhetsnamn som `con` börjar med `_`.
- Featurens och scenariots `keyword` är nyckelorden från filen, till exempel `Scenario Outline` eller `Fonctionnalité`, som i Cucumber JSON-formatet. Tidigare var de alltid `Feature` och `Scenario`.
- Scenarier och steg har en `line`.
- Taggar är `{ name, line }`, som i Cucumber JSON-formatet; taggarna för ett scenario får raden i feature-filen. Tidigare var de interna Cucumber-objekt med `location`, `id` eller `astNodeId` (slumpmässigt vid varje körning), och taggarna för ett scenario hade ingen rad.
- Hooks är steg med `hidden: true` och inget `name`. Tidigare hade en hook ett tomt `name`.
- Ett doc string-argument är `{ content, line }`. Tidigare var det texten i doc stringen.
- En hook som Cucumber hoppar över (efter en misslyckad hook, eller en hook som returnerar `'skipped'`) har statusen `skipped`, och en hook som returnerar `'pending'` har `pending`, som i Cucumber JSON-formatet. Tidigare var de `passed`.
- Statusen för ett tvetydigt steg är `ambiguous`, som i Cucumber JSON-formatet, och dess `error_message` listar de matchande stegdefinitionerna. Tidigare var den `skipped` utan anledning, eller `failed` med `cucumberOpts.failAmbiguousDefinitions`.
- Statusen för ett odefinierat steg är `undefined`. Tidigare var den `failed`, eller `pending` med `cucumberOpts.ignoreUndefinedDefinitions`.
- Ett scenario som Cucumber kör igen (`cucumberOpts.retry`) har bara stegen från sitt sista försök. Tidigare hade det stegen från alla försök.
- Med `cucumberOpts.tagsInTitle` har feature- och scenarionamnen, id:na och filnamnen inga taggar.
- När en worker kör flera feature-filer (grupperade specs) skriver reportern en fil per feature. Tidigare hamnade alla scenarier i filen för den första featuren.
- I en multi-remote-session kommer metadatan från den första instansen.

Följande saknades eller var fel tidigare: `*`-steg, nyckelordet för `But`-steg, bilagor från WebdriverIO:s `before`-hook, ett objekt bifogat som `text/plain` (det är JSON-text, inte `[object Object]`), och en JSON-sträng bifogad som `application/json` (den förblir som den är, den kodas inte en andra gång). Stegnyckelorden följer `# language:`-huvudet i feature-filen, sedan `cucumberOpts.language` (reporterns `language`-alternativ bara när `cucumberOpts.language` inte är satt). Med `cucumberOpts.scenarioLevelReporter: true` skriver reportern ingen fil och loggar en varning: formatet kräver stegen.

### Videoreporter {#video-reporter}

`wdio-video-reporter` har flyttats in i WebdriverIO-repositoriet som [`@wdio/video-reporter`](/docs/video-reporter). Community-paketet är endast för v9: det installerar `@wdio/reporter` 9 och `@wdio/logger` 9.

```sh
npm uninstall wdio-video-reporter
npm install @wdio/video-reporter --save-dev
```

Community-paketet installerade ffmpeg självt. `@wdio/video-reporter` gör det inte: [installera ffmpeg](/docs/video-reporter#install-ffmpeg) på varje maskin som kör testerna, även i CI och i Docker-avbilder, eller sätt alternativet `ffmpegPath` eller miljövariabeln `FFMPEG_PATH`. Utan ffmpeg loggar reportern en varning och skapar ingen video.

```sh
brew install ffmpeg                                         # macOS
sudo apt-get update && sudo apt-get install -y ffmpeg       # Ubuntu, Debian
winget install --id Gyan.FFmpeg -e                          # Windows
```

`reporters: ['video']` förblir detsamma: WebdriverIO laddar `@wdio/video-reporter` för det namnet. Ersätt importer från `wdio-video-reporter` med `@wdio/video-reporter`. Alternativen är desamma, med dessa ändringar:

- `snapshotCommands` använder den sista delen av W3C WebDriver-endpointerna. Den gamla standardlistan innehöll även JSON Wire Protocol-namn som `buttonup`, `moveto`, `keys` eller `accept_alert`. Dessa namn matchar aldrig ett v10-kommando. Använd namnen i [standardlistan](/docs/video-reporter#snapshotcommands), till exempel `actions`, `value` eller `accept`.
- I en WebDriver BiDi-session tar reportern också en bildruta efter `url`, `back`, `forward`, `refresh` och `actions`.
- I en WebDriver BiDi-session tar reportern bildrutorna med WebDriver BiDi, och nästa kommando väntar på bildrutan för kommandot före det (cirka 50 till 70 ms i Chrome), så att varje bildruta visar sidan för sitt kommando. Tidigare, i Chrome, kunde en skärmdump i början av en WebDriver BiDi-navigering få testet att vänta 10 sekunder.
- I en multi-remote-session tar bara kommandona från den första instansen en bildruta. Tidigare tog kommandona från varje instans en bildruta av den första instansen.
- Ett `GET`-kommando läser bara sidan, så det ger ingen bildruta, utom med `recordAllActions`. Tidigare gav `getUrl`, `getSize` eller `getValue` en bildruta, eftersom den sista delen av deras endpoint (`url`, `rect`, `value`) finns i `snapshotCommands`.
- Datumet i videofilnamnen är `YYYY-MM-DD--HH-MM-SS-mmm` på varje maskin. Tidigare användes maskinens locale.
- `videoFormat` accepterar `webm` (standard) och `mp4`. Tidigare gav `videoFormat: 'default'` mp4-videor; nu loggar det en varning och skapar webm-videor. Använd `videoFormat: 'mp4'`.
- Med Allure-reportern får ett test utan video inte längre en tom videobilaga.

### HTML-reporter {#html-reporter}

`wdio-html-nice-reporter` har flyttats in i WebdriverIO-repositoriet som [`@wdio/html-reporter`](/docs/html-reporter). Det gamla paketet är endast för v9.

```sh
npm uninstall wdio-html-nice-reporter
npm install @wdio/html-reporter --save-dev
```

Reporterns namn är `html`. Ändra namnet i `reporters` och importerna:

```diff
- import { ReportAggregator } from 'wdio-html-nice-reporter'
+ import { ReportAggregator } from '@wdio/html-reporter'

  reporters: [
-     ['html-nice', { outputDir: './reports/html-reports/' }]
+     ['html', { outputDir: './reports/html-reports/' }]
  ]
```

Alternativen är desamma. Ändra även följande:

- `ReportEvents` kommer från `@wdio/html-reporter`. Tester som fortfarande använder `@rpii/wdio-report-events` fungerar, eftersom båda skickar samma händelser.
- Kommandoradsskriptet är `node_modules/@wdio/html-reporter/build/makeReport.js`. Det var `node_modules/wdio-html-nice-reporter/lib/makeReport.js`.
- Med Cucumber räknar rapporten scenarier, inte steg, och räknar bara det sista försöket av ett omkört scenario.
- Skriptet `makeReport.js` avslutas med exit code 1 när det inte skapar en fullständig rapport, så ett CI-steg kan nu misslyckas. Tidigare avslutades det alltid med 0. Det använder nu sitt mappargument, tar rapportens titel som tredje argument och öppnar ingen webbläsare när `CI` är satt.
- JSON-filerna innehåller inga inloggningsuppgifter. `info` behåller bara de fält som rapporten använder, och `info.capabilities` behåller bara namnen på webbläsare, plattform och enhet. Sviter har ingen `hooksAndTests`, och `info.retry` är spec-filens försök. Kontrollera de skript som läser dessa filer.

## `$` är strikt {#-is-strict}

`$` representerar nu __exakt ett__ element. Om selektorn matchar mer än ett element kastar kommandot ett `StrictSelectorError` i stället för att i tysthet använda den första träffen:

```js
// v9 — klickar på den första knappen, även om det finns 12
await $('button').click()

// v10
await $('button').click()
// StrictSelectorError: strict mode violation: `$("button")` resolved to 12 elements, expected 1.
// Use `$$("button")` to work with all matches, `$$("button")[0]` if you explicitly want the first one,
// or narrow down the selector so it matches a single element.
```

Detta motsvarar [Playwrights locators](https://playwright.dev/docs/locators#strictness). Cypress skiljer sig åt: dess frågor kan matcha flera element, och det är åtgärdskommandona som [`.click()`](https://docs.cypress.io/api/commands/click#Click-all-elements-with-id-starting-with-btn) som som standard avvisar ett subjekt med flera element. En selektor som i tysthet matchar flera element är nästan alltid en latent bugg: den godkänns i dag och interagerar med fel element så fort någon lägger till en andra knapp på sidan.

Regeln gäller för varje steg i en kedja (`$('form').$('input')`) och för varje selektortyp som `$` accepterar — strängselektorer (inklusive sådana som tränger igenom shadow DOM), JS-funktioner, mobilselektorer och referenser till anpassade strategier.

### Vad som inte ändrades {#what-did-not-change}

- `$$` returnerar fortfarande noll eller många element.
- De dedikerade hjälpkommandona `custom$`, `shadow$` och `react$` är inte strikta — de returnerar fortfarande sin första träff, liksom deras `$$`-motsvarigheter.
- En selektor som inte matchar något returnerar fortfarande ett lat löst element, så `waitForExist` och [auto-waiting](/docs/autowait) beter sig som tidigare.
- Att skicka en elementreferens, t.ex. `$(await browser.getActiveElement())`, avser alltid en enskild nod och kontrolleras aldrig.

### Hur du granskar din svit {#how-to-audit-your-suite}

Det finns ingen codemod för detta: bara du kan avgöra om en andra träff är en bugg eller avsiktlig. Två praktiska tillvägagångssätt:

1. __Kör din svit.__ Varje överträdelse kastar ett fel med selektorn och antalet träffar, vilket oftast räcker för att rätta det på plats.
2. __Kontrollera de breda selektorerna i förväg.__ För varje generisk `$(...)` i dina page objects, skriv ut hur många element den faktiskt matchar:

   ```js
   console.log(await $$('button').length) // 12 → `$('button')` är för bred
   ```

Smalna sedan av selektorn — helst mot en användarorienterad fråga som `$('button=Submit')` eller `$('aria/Submit')`, se [Selektorer](/docs/selectors) — eller ange uttryckligen att du vill ha den första träffen:

```js
await $('button[type="submit"]').click()
// ...eller, om det verkligen är den första du menar
await $$('button')[0].click()
```

### Att välja bort {#opting-out}

För en enskild fråga:

```js
await $('button', { strict: false }).click()
```

För ett helt projekt, för att återställa beteendet från v9:

```js title="wdio.conf.js"
export const config = {
    // ...
    strictSelectors: false
}
```

Ett element minns hur det hämtades, så att hämta det igen — efter en inaktuell elementreferens, eller via `waitForExist` — behåller striktheten från det ursprungliga anropet.

:::info

Under huven skickar en strikt `$` en `findElements`-förfrågan i stället för `findElement`, eftersom att räkna träffarna är det enda sättet att upprätthålla regeln. Det är en enda rundtur i båda fallen, men det syns för anpassade services och WebDriver-mockar som utgår från kommandot `findElement`.

:::

## Länktextselektorer {#link-text-selectors}

I en WebDriver BiDi-session matchar `=text` och `*=text` nu bara länkar, som i WebDriver Classic. I v9, i en BiDi-session, matchade de även andra element, till exempel en `<button>` med den texten. En sådan selektor hittar nu inget element. För ett annat element, ange dess tagg eller använd dess tillgängliga namn:

```diff
- await $('=Save').click()
+ await $('button=Save').click()

- await $('*=Sav').click()
+ await $('button*=Sav').click()
```

`aria/Save` fungerar också. Se [Selektorer](/docs/selectors).

## Elementlistor före `await` {#element-lists-before-await}

Sedan v10 returnerar `$$()` en [`ElementArray`](/docs/api/browser/$$): en riktig array som du kan använda `await` på. I v9 var en `$$()` som du inte väntade på ett promise.

| `$$('li')` före `await` | v9 | v10 |
| --- | --- | --- |
| `instanceof Promise` | `true` | `false` |
| `Array.isArray()` | `false` | `true` |
| `then`, `catch`, `finally` | funktioner | funktioner, tills listan är laddad |

Tills listan är laddad är `length` ett promise, och `[...list]`, `Array.from(list)` och `for...of` kastar `Cannot synchronously iterate over an element list that has not resolved yet`.

Detsamma gäller för `custom$$`, `shadow$$` och `react$$`, och för `$$()` på en multi-remote-browser. En `$()` som du inte väntade på är fortfarande ett promise.

`await` ger samma lista, laddad och utan `then`. Då är `length` ett tal, och `for...of`, `[...list]` och `Array.from()` fungerar. Före `await` kan du använda `for await`, ett index (`$$('li')[0]`), `at()`, `slice()` och de asynkrona iterationsmetoderna (`map`, `filter`, `forEach`, ...). Dessa metoder ger ett promise: använd `await` på resultatet av `filter()` innan du läser ett index.

Ett index bortom slutet av en `$$(selector)`-lista är inte `undefined`, inte heller efter `await`. Det är ett element som väntar på att listan ska nå det indexet, som `$$('li')[5]` gör före `await`: `isExisting()` ger `false` och ett kommando som `getText()` kastar `Index out of bounds`, båda efter `waitforTimeout`. I v9 var `(await $$('li'))[5]` `undefined`. Så `if (list[5])` är alltid sant, och `list.at(5)` är aldrig `undefined`. Jämför indexet med `length`, som inte väntar:

```diff
  const list = await $$('li')
- if (list[5]) {
+ if (list.length > 5) {
```

Efter `await` ger ett negativt index, och en lista från `slice()` eller `filter()`, `undefined` bortom slutet. Före `await` ger `list[i]` med ett heltalsindex på 0 eller mer, och `at()`, ett promise, som alltid är sanningsvärt.

Kod som bara väntar på ett värde när det är ett `Promise`, eller som läser `length` utan `await`, kastar inget fel. Den läser ett promise som längden: `list.length > 0` och en loop som `for (let i = 0; i < list.length; i++)` ser `false`, men `if (list.length)` och `list.length !== 0` ser `true`. Använd alltid `await` på värdet. `await` på ett värde som redan är laddat ger det värdet:

```diff
- if (value instanceof Promise) {
-     value = await value
- }
+ value = await value
```

```diff
- if ($$('button').length > 0) {
+ if (await $$('button').length > 0) {
```

## Äldre kommandosignaturer {#legacy-command-signatures}

v9 accepterade fortfarande äldre positionella former och varnade. v10 accepterar bara options-objektet.

v10:s [codemod](https://github.com/webdriverio/codemod) skriver om `addCommand` och `overwriteCommand` när det tredje argumentet är en boolean, `getHTML(true)` och `getHTML(false)`, och `getCookies` när filtret är en sträng eller en array med ett element. Ett `getCookies`-anrop med mer än ett namn lämnas oförändrat, eftersom ett filter matchar ett namn.

Installera codemoden först. WebdriverIO är inte beroende av den.

```sh
npm install jscodeshift @wdio/codemod
npx jscodeshift -t ./node_modules/@wdio/codemod/v10 ./e2e/
```

Använd `--parser=tsx` för TypeScript-filer.

### `addCommand` och `overwriteCommand` {#addcommand-and-overwritecommand}

```diff
- browser.addCommand('myFn', fn, true)
+ browser.addCommand('myFn', fn, { attachToElement: true })

- browser.overwriteCommand('click', fn, true)
+ browser.overwriteCommand('click', fn, { attachToElement: true })
```

Ett booleskt tredje argument är ett TypeScript-fel. Vid körning kastas:

```
Passing a boolean as the third argument to `addCommand` was removed in WebdriverIO v10. Use `addCommand(name, fn, { attachToElement: true })`.
```

`proto` och `instances` hör hemma i samma options-objekt. Utelämna det tredje argumentet för att koppla ett kommando till browsern.

### `getCookies` {#getcookies}

Sträng- och strängarrayfilter avvisas. Skicka ett [cookie-filterobjekt](https://w3c.github.io/webdriver-bidi/#type-storage-CookieFilter). Ett anrop filtrerar ett namn; anropa igen för ett annat namn.

```diff
- await browser.getCookies('session')
- await browser.getCookies(['session', 'auth'])
+ await browser.getCookies({ name: 'session' })
+ await browser.getCookies({ name: 'auth' })
```

`getCookies()` utan argument returnerar fortfarande varje cookie som är synlig för sidan.

### `getHTML` {#gethtml}

```diff
- await $('h1').getHTML(false)
+ await $('h1').getHTML({ includeSelectorTag: false })
```

`getHTML()` utan argument inkluderar fortfarande elementets egen tagg.

### `newWindow` {#newwindow}

`windowName` och `windowFeatures` är borta. De gällde bara WebDriver Classic. Kommandot accepterar fortfarande `type`:

```diff
- await browser.newWindow('https://webdriver.io', {
-     windowName: 'WebdriverIO window',
-     windowFeatures: 'width=420,height=230,resizable,scrollbars=yes,status=1',
- })
+ await browser.newWindow('https://webdriver.io', { type: 'window' })
```

Använd `type: 'tab'` för att öppna en flik.

I en WebDriver BiDi-session returnerar `newWindow()` den nya [browsing contexten](/docs/api/browsingContext) och växlar inte till den. I v9 växlade den. Därför stänger `browser.closeWindow()` efter `newWindow()` nu den första fliken, inte den nya. Kör kommandona för den nya fliken på den context som `newWindow()` returnerar, och stäng den med `closeWindow()` på den contexten:

```diff
- await browser.newWindow('https://webdriver.io', { type: 'tab' })
- console.log(await browser.getTitle())
- await browser.closeWindow()
+ const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })
+ console.log(await tab.getTitle())
+ await tab.closeWindow()
```

I TypeScript är resultattypen `WebdriverIO.BrowsingContext | { handle, type }`, eftersom en WebDriver Classic-session returnerar fönsterhandtaget. I en BiDi-session, smalna av den: `await browser.newWindow(url, { type: 'tab' }) as WebdriverIO.BrowsingContext`.

Webbläsaren stannar på den första fliken. Ta bort ett `switchWindow()`-anrop som gick tillbaka till den: `switchWindow` kastar ett fel i en BiDi-session. Se [`switchToFrame`](#switchtoframe) för browsing context-modellen.

### `startActivity` {#startactivity}

Bara options-objektet accepteras. `appWaitPackage`, `appWaitActivity` och `optionalIntentArguments` är borta. De gällde bara den borttagna Appium HTTP-endpointen. `mobile: startActivity` accepterar dem inte, och att skicka dem kastar ett fel.

```diff
- await browser.startActivity('com.example.app', '.MainActivity')
- await browser.startActivity({
-     appPackage: 'com.example.app',
-     appActivity: '.MainActivity',
-     appWaitPackage: 'com.example.app',
-     appWaitActivity: '.MainActivity',
-     optionalIntentArguments: '--ez extra true',
- })
+ await browser.startActivity({
+     appPackage: 'com.example.app',
+     appActivity: '.MainActivity',
+ })
```

## Borttagna kommandon {#removed-commands}

`browser.throttle` och de föråldrade `touchAction`-kommandona har tagits bort.

| v9 | v10 |
| --- | --- |
| `browser.throttle('Regular3G')` | [`browser.throttleNetwork('Regular3G')`](/docs/api/browser/throttleNetwork) |
| `browser.touchAction(...)` / `element.touchAction(...)` | [Actions API](/docs/api/browser/action) med en touch-pekare, eller mobilkommandona [`tap`](/docs/api/mobile/tap) och [`swipe`](/docs/api/mobile/swipe) |

En touch-gest med Actions API:

```js
await browser.action('pointer', { parameters: { pointerType: 'touch' } })
    .move({ x: 100, y: 500 })
    .down()
    .move({ x: 100, y: 100, duration: 300 })
    .up()
    .perform()
```

## `setValue` på date-, time-, range- och color-fält {#setvalue-on-date-time-range-and-color-inputs}

På ett input-fält av typen `range`, `date`, `datetime-local`, `month`, `week`, `time` eller `color` sätter `setValue` nu värdet direkt och utlöser bara händelserna `input` och `change`. I v9 tömde det fältet och skrev in tangenterna, så datumformatet följde webbläsarens locale.

Skicka värdet i fältets format. Ett värde som webbläsaren inte kan tolka kastar `The browser rejected the value "<value>" for this input, which keeps its previous value.`, och det gör även ett tomt värde på ett range-fält:

```diff
- await $('input[type="date"]').setValue('10/04/2026')
+ await $('input[type="date"]').setValue('2026-10-04')
```

Använd `2026-10-04` för ett datum, `14:30` för en tid, `#rrggbb` för en färg och ett tal för ett range-fält. En app eller ett test som väntar på tangenthändelser på dessa fält får inga.

## `uploadFile` {#uploadfile}

`browser.uploadFile()` har tagits bort. Den zippade en lokal fil och skickade den till Seleniums `file`-endpoint, som inte är en del av WebDriver eller WebDriver BiDi. Sätt ett filfält med [`element.setFiles()`](/docs/api/element/setFiles).

```diff
- const remotePath = await browser.uploadFile('/path/to/file.png')
- await $('#file-upload').setValue(remotePath)
+ await $('#file-upload').setFiles('/path/to/file.png')
+ await $('#file-upload').setFiles(['/path/to/a.png', '/path/to/b.png'])
```

`setFiles` kräver en BiDi-session. Sökvägarna öppnas av webbläsaren. En relativ sökväg löses mot `process.cwd()`. Fil-staging för Selenium Grid ingår inte i v10. En svit som förlitade sig på `uploadFile` för att skicka byte till en nod måste lägga filen där webbläsaren kan läsa den och sedan anropa `setFiles`.

I en lokal classic-session skriver `element.setValue('/local/path')` fortfarande in en sökväg som den lokala webbläsaren redan kan se. Den råa Selenium-endpointen finns kvar som `browser.file()` för Grid-användare som anropar den direkt.

## `executeAsync` {#executeasync}

`browser.executeAsync` och `element.executeAsync` har tagits bort. Skicka en `async`-funktion till [`execute`](/docs/api/browser/execute). Funktionens returvärde, inklusive ett returnerat promise, är kommandots resultat. `script`-timeouten gäller fortfarande, även i en WebDriver BiDi-session: ett skript som körs längre misslyckas med ett `script timeout`-fel. För en `script`-timeout som är längre än [`bidiResponseTimeout`](/docs/configuration#bidiresponsetimeout) (180 sekunder som standard), öka båda.

```ts
const result = await browser.execute(async (a, b) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    return a + b
}, 1, 2)
```

Ta bort WebDriver-callbacken `done`. Ett strängskript som förväntade sig den callbacken som sitt sista argument måste i stället returnera ett promise. Vid körning är `executeAsync` inte en funktion.

## `switchToFrame` {#switchtoframe}

`browser.switchToFrame` är inte längre ett publikt kommando.

I en WebDriver BiDi-session kastar `switchFrame` och `switchWindow` ett fel. En flik, ett fönster och en frame är en `WebdriverIO.BrowsingContext` som du håller i. `browser.url()` navigerar sessionens ursprungliga top-level-context och returnerar den. `browser.newWindow()` returnerar den nya contexten och växlar inte till den. `context.frame()` returnerar en underordnad frame. `context.parent` är den frame du öppnade den från.

```ts
const page = await browser.url('https://example.com')
const other = await browser.newWindow('https://webdriver.io', { type: 'tab' })
console.log(await page.getTitle())
const frame = await page.frame('iframe')
console.log(await frame.$('h1').getText())
const pages = await browser.browsingContexts()
```

`context.url` är dokumentets URL-sträng. Navigera en context som du håller i med `context.navigate(url)`. Laddningsmetadata från `browser.url()` är `context.request`.

I en Classic-session, fortsätt att anropa `switchFrame` med ett element, eller `null` för den översta framen. En sträng eller en funktion avvisas där.

```diff
- await browser.switchToFrame(await $('iframe'))
- await browser.switchToFrame(null)
+ await browser.switchFrame($('iframe'))
+ await browser.switchFrame(null)
```

## `setTimeout` {#settimeout}

JSON Wire Protocol-nyckeln `page load` avvisas. Använd `pageLoad`.

```diff
- await browser.setTimeout({ 'page load': 10000 })
+ await browser.setTimeout({ pageLoad: 10000 })
```

`implicit` och `script` är oförändrade.

## Åtkomst till multi-remote-instanser {#multi-remote-instance-access}

En multi-remote-browser lagrar inte längre varje session som en egen egenskap. Detsamma gäller för ett multi-remote-element. `getInstance` och `select` är sättet att adressera en session.

```diff
- await browser.myChromeBrowser.url('https://webdriver.io')
- await (await browser.$('button')).myChromeBrowser.click()
+ await browser.getInstance('myChromeBrowser').url('https://webdriver.io')
+ await (await browser.$('button')).getInstance('myChromeBrowser').click()
```

En TypeScript-augmentation som lägger till `myChromeBrowser: WebdriverIO.Browser` i `WebdriverIO.MultiRemoteBrowser` motsvarar inte längre en egenskap vid körning. Ta bort den augmentationen och anropa `getInstance`.

Med testrunnern och `injectGlobals` påslaget är instansnamnet fortfarande en global (`myChromeBrowser.url(...)`). Den globalen är den enskilda sessionen. Den är inte `browser.myChromeBrowser`.

Kommandoresultat förblir i capability-ordning: den första posten hör till den första nyckeln i capabilities-objektet.

`browser.$$()` på en multi-remote-browser returnerar en `WebdriverIO.MultiRemoteElementArray`, inte en vanlig `MultiRemoteElement[]`. Det är fortfarande en array, så en indexläsning som `elements[0]` fungerar fortfarande.

Dess metoder `map`, `filter`, `forEach`, `find`, `findIndex`, `some`, `every` och `reduce` är asynkrona, som på en `WebdriverIO.ElementArray`, och returnerar ett promise, även efter `await`. Detsamma gäller för listorna som `custom$$()`, `react$$()` och `shadow$$()` returnerar. I v9 var dessa de synkrona metoderna på en vanlig array:

```diff
  const items = await browser.$$('li')
- const ids = items.map((item) => item.selector)
+ const ids = await items.map((item) => item.selector)
```

`custom$()`, `react$()` och, på ett element, `shadow$()`, `nextElement()`, `previousElement()` och `parentElement()` returnerar ett `WebdriverIO.MultiRemoteElement`, som `$()` gör. I v9 returnerade de ett element per instans i en vanlig array. Läs elementet för en webbläsare med `getInstance`:

```diff
- const [chromeHost, firefoxHost] = await browser.custom$('byTestId', 'host')
- await chromeHost.click()
+ const host = await browser.custom$('byTestId', 'host')
+ await host.getInstance('myChromeBrowser').click()
```

`custom$$()`, `react$$()` och, på ett element, `shadow$$()` returnerar en `WebdriverIO.MultiRemoteElementArray`, som `$$()` gör. I v9 returnerade de en lista per instans i en vanlig array. Varje post adresserar varje instans. En instans som hittar färre element har inget element vid det indexet:

```diff
- const [chromeItems, firefoxItems] = await browser.custom$$('byTestId', 'item')
- await chromeItems[0].click()
+ const items = await browser.custom$$('byTestId', 'item')
+ await items[0].getInstance('myChromeBrowser').click()
```

`WebdriverIO.MultiRemoteElement['selector']` har typen `Selector`, som `WebdriverIO.Element['selector']` har. I v9 hade den typen `string`, men värdet kunde också vara en funktion eller en referens till en anpassad strategi. TypeScript-kod som använder den som en sträng, till exempel `element.selector.includes('…')`, måste först kontrollera typen.

`WDIO_ENABLE_MULTI_REMOTE_SELECT` och `WDIO_ENABLE_MULTI_REMOTE_ELEMENT_ARRAY` har tagits bort. `select()` är alltid tillgänglig, och `$$()` returnerar alltid elementarrayen ovan. Ta bort båda variablerna.

## Binära mock-svar {#binary-mock-responses}

`mock.respond()` och `mock.respondOnce()` accepterar `Uint8Array`- och `ArrayBuffer`-payloads, inklusive en polyfillad `Buffer` i komponenttester utan en global `Buffer`.

`mock.getBinaryResponse()` är nu typad som `Uint8Array | null`. Den returnerar fortfarande en `Buffer` i Node.js, men returnerar en `Uint8Array` i webbläsaren. För att använda Buffer-specifika metoder i Node.js, konvertera först ett resultat som inte är null:

```diff
- const base64 = mock.getBinaryResponse(requestId)?.toString('base64')
+ const bytes = mock.getBinaryResponse(requestId)
+ const base64 = bytes === null ? undefined : Buffer.from(bytes).toString('base64')
```

## Nätverksmockar med multi-remote {#multi-remote-network-mocks}

`browser.mock()` på en multi-remote-browser returnerar en `WebdriverIO.MultiRemoteMock`, inte en array av mockar. `respond`, `restore` och de andra mock-metoderna körs på varje instans. Läs fångade förfrågningar från mocken för en webbläsare. Använd typen `WebdriverIO.MultiRemoteMock` från det globala namnutrymmet `WebdriverIO`.

```diff
- const [chromeMock, firefoxMock] = await browser.mock('*/api')
- expect(chromeMock.calls).toHaveLength(1)
+ const mock = await browser.mock('*/api')
+ mock.respond({ ok: true })
+ expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
+ expect(mock.instances).toEqual(['myChromeBrowser', 'myFirefoxBrowser'])
```

`getInstance` kastar `Multi-remote object has no instance named "<name>"` när namnet inte är ett av `instances`. En mock från `browser.select('myFirefoxBrowser', 'myChromeBrowser')` listar dessa instanser i den ordningen, vilket kan skilja sig från `browser.instances`. Anta inte att `mocks[0]` är en viss webbläsare.

## Mock-svar som hoppar över backend {#mock-responses-that-skip-the-backend}

`mock.respond(..., { fetchResponse: false })` anropar inte backend. I v9 ignorerade en mock som även filtrerade på `statusCode` eller `responseHeaders` det filtret och svarade ändå på varje matchande förfrågan. I v10 kastar `respond()` och `respondOnce()` ett fel, eftersom de filtren bara kan avgöras utifrån backend-svaret.

```diff
- const mock = await browser.mock('**/users', { statusCode: 200 })
- mock.respond({ name: 'Ada' }, { fetchResponse: false })
+ const mock = await browser.mock('**/users')
+ mock.respond({ name: 'Ada' }, { fetchResponse: false })
```

För att behålla filtret, utelämna `fetchResponse` så att mocken hämtar svaret, kontrollerar status eller headers och sedan ersätter kroppen.

## Mockar och `reloadSession` {#mocks-and-reloadsession}

`browser.reloadSession()` återställer mockarna från den gamla sessionen. De slutar svara på förfrågningar, deras `calls` töms, och `respond()`, `abort()` eller `request()` på dem kastar `This can't be done on restored mock`. I v9 gick `calls` fortfarande att läsa efter omladdningen. Läs `calls` före omladdningen, och skapa mockarna igen efter den.

## Elementreferenser {#element-references}

Element-id:n använder W3C WebDriver-nyckeln `element-6066-11e4-a52e-4f735466cecf` och egenskapen `elementId`. JSON Wire Protocol-fältet `ELEMENT` är inte längre en del av elementkontraktet.

`WebdriverIO.Element` deklarerar inte längre `ELEMENT`. Läs `element.elementId`, som elementinstanser redan exponerar.

`browser.execute`, och de inbyggda skripten som skickar in ett element i sidan (`getHTML`, `isClickable`, `isDisplayed`, `scrollIntoView` och resten), skickar bara W3C-referensen:

```diff
- await browser.execute((el) => el.ELEMENT, elem)
+ await browser.execute(
+     (el) => el['element-6066-11e4-a52e-4f735466cecf'],
+     elem
+ )
```

En find-element-kropp som bara innehåller `{ ELEMENT: '...' }` är inte ett element. Inkludera W3C-nyckeln. Om båda nycklarna finns använder WebdriverIO W3C-id:t.

Jasmine skriver ut ett kedjat `$()`-resultat via `toJSON`. Det värdet är samma W3C-referens, `{ 'element-6066-11e4-a52e-4f735466cecf': elementId }`.

Med WebDriver BiDi ger ett skript som returnerar en `NodeList` (till exempel från `querySelectorAll`) eller en `HTMLCollection` (till exempel `element.children`) nu en lista med elementreferenser, som WebDriver Classic gör. I v9 gav det råa BiDi-värden, så `browser.execute` returnerade objekt som inte är element, och en `custom$`- eller `custom$$`-strategi som returnerade `querySelectorAll(...)` hittade inget element. En lösning som `Array.from(document.querySelectorAll(...))` fungerar fortfarande, och du kan ta bort den:

```diff
  browser.addLocatorStrategy('byCss', (selector) =>
-     Array.from(document.querySelectorAll(selector))
+     document.querySelectorAll(selector)
  )
```

## React-selektorer {#react-selectors}

`react$` och `react$$` fungerar nu med React 16 till 19, för en app som startar med `createRoot` eller med `ReactDOM.render`. Tidigare misslyckades `browser.react$` och `browser.react$$` med React 18 och senare (`Could not find the root element of your application`), och i varje version kunde ett resultat komma från renderingen före den senaste uppdateringen, så en komponent som en tillståndsändring lade till hittades inte.

På en sida där React ännu inte har renderat en rot väntar kommandona nu upp till 5 sekunder på den innan de misslyckas. Tidigare misslyckades de omedelbart, så en app som startade sent hittades inte.

Kommandona använder inte längre biblioteket [resq](https://github.com/baruchvlz/resq), och WebdriverIO installerar det inte längre. Selektorreglerna ändras inte (se [React-selektorer](/docs/selectors#react-selectors)), med dessa undantag:

- `react$` med både `props` och `state` hittar en komponent som matchar båda. Tidigare ignorerades `props` när även `state` angavs.
- `react$$` ger varje DOM-nod en gång. Tidigare gav en higher-order component och dess barn samma element två gånger i vissa webbläsare.
- Ett fragment som innehåller ett fragment ger en platt lista med noder. Tidigare kunde `react$` returnera en lista.
- Ett filter med ett `null`-värde fungerar. Tidigare misslyckades det med `Cannot convert undefined or null to object`.
- Utan ett elementomfång söker kommandona igenom alla React-rötter på sidan, i dokumentordning, även rötter inuti andra rötter och rötter i öppna shadow roots. `react$` ger den första träffen. Tidigare sökte de bara i den första roten, även en som React ännu inte hade renderat eller hade avmonterat, och sökte inte i shadow roots. På en sida med mer än en rot kan `react$$` nu ge fler element: för att bara söka i en rot, anropa kommandot på dess container, till exempel `$('#root').react$$('MyComponent')`.
- På containern för en rot inuti en annan rot söker kommandona i den inre roten. Tidigare sökte de i den yttre roten.
- På en frames browsing context, och på ett element i en frame, fungerar kommandona. Tidigare misslyckades context-kommandot med `this.executeScript is not a function`, och elementkommandot misslyckades med `Could not find instance of React in given element`.

Det interna skriptet `webdriverio/scripts/resq` har tagits bort.

## Komponenttestning {#component-testing}

`@wdio/browser-runner` återexporterar `fn`, `spyOn` och mock-typerna från `@vitest/spy` 5 (tidigare 3). En mock som din kod anropar med `new` behöver en `function`- eller `class`-implementation. En pilfunktion kastar `is not a constructor`, och `mockReturnValue` kastar ett fel när mocken anropas med `new`.

```diff
- const Client = fn(() => ({ close: fn() }))
+ const Client = fn(function () { return { close: fn() } })
```

För andra spy-ändringar, se [Vitests migreringsguide](https://vitest.dev/guide/migration).

## Puppeteer {#puppeteer}

`webdriverio` accepterar `puppeteer-core` `>=24 <26`, inklusive Puppeteer 25. `getPuppeteer()` och `@wdio/lighthouse-service` testas mot den linjen.

## ESLint {#eslint}

`eslint-plugin-wdio` kräver ESLint 10. ESLint 9 nådde [end of life](https://eslint.org/version-support/) 2026-08-06 och stöds inte längre. Med TypeScript, använd `typescript-eslint` 8.56.0 eller senare.

```sh
npm install --save-dev eslint@10 eslint-plugin-wdio
```

`eslint-plugin-wdio` exporterar bara flat config-konfigurationen `flat/recommended`. eslintrc-namnet `plugin:wdio/recommended` har tagits bort.

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    wdioConfig['flat/recommended'],
]
```

Den rekommenderade konfigurationen byter till den typmedvetna regeln `wdio/no-floating-promise`, i stället för `wdio/await-expect`, när paketet `typescript-eslint` är installerat. Att bara installera `@typescript-eslint/eslint-plugin` räcker inte.

```sh
npm install --save-dev typescript typescript-eslint
```

I det läget tolkar konfigurationen varje fil den matchar med TypeScripts project service. Begränsa den till TypeScript-filer, och se till att de ingår i en `tsconfig.json`:

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    { files: ['**/*.{ts,mts,cts,tsx}'], ...wdioConfig['flat/recommended'] },
]
```

En matchad JavaScript-fil som inte finns i TypeScript-projektet, som `wdio.conf.js`, misslyckas med "was not found by the project service". För att även linta JavaScript-filer, sätt `"allowJs": true`, lägg till dem i `include` i `tsconfig.json`, och bredda mönstret till `**/*.{js,mjs,cjs,ts,mts,cts,tsx}`.

## Anpassade ramverk {#custom-frameworks}

`setupExpect` på en anpassad ramverksadapter accepterar inte längre en `Map` med matchers, och runnern lägger inte längre till en `entries`-metod på matchers-objektet. Iterera med `Object.entries(wdioMatchers)`.

## Firefox-profil {#firefox-profile}

`@wdio/firefox-profile-service` behandlar inte längre `legacy` som ett service-alternativ. Den flaggan gällde bara Firefox 55 och äldre. Ta bort den. En kvarglömd `legacy: true` skrivs in i profilen som en preference med namnet `legacy`.

## Shared store service {#shared-store-service}

`get`, `getValue` och `getValueFromPool` i `@wdio/shared-store-service` returnerar ett lagrat `null` som `null`. I v9 returnerade de `undefined`. `get` och `getValue` returnerar fortfarande `undefined` för en nyckel som inte finns. Om du rensar ett värde med `set(key, null)`, kontrollera även `null`.

## WebDriver-protokoll {#webdriver-protocol}

Varje session är en [W3C WebDriver](https://w3c.github.io/webdriver/)-session. WebdriverIO talar inte JSON Wire Protocol eller Mobile JSON Wire Protocol. v9 tog bort de kommandona. v10 tar även bort det svarskuvert som dessa protokoll använde, så en server som fortfarande returnerar det kan inte starta en session.

`browser.isW3C` har tagits bort, inklusive värdet som tidigare vidarebefordrades i workerns `sessionStarted`-meddelande. Att skicka `isW3C` till `attach` ignoreras. BiDi-kommandouppsättningen finns kvar på klienten. En aktiv BiDi-anslutning är fortfarande beroende av `webSocketUrl`.

### `browser.back()` och `browser.forward()` med BiDi {#browserback-and-browserforward-on-bidi}

Anropsställena förblir `await browser.back()` och `await browser.forward()`. Inget av kommandona tar ett argument eller returnerar ett värde.

I en BiDi-session anropar dessa kommandon `browsingContext.traverseHistory` med `delta` `-1` eller `1` på top-level browsing contexten, och väntar sedan på den dokumentberedskap som `pageLoadStrategy` motsvarar. `none` returnerar när traverseringskommandot har accepterats. `eager` väntar på `browsingContext.domContentLoaded`. `normal`, standardvärdet, väntar på `browsingContext.load`. En återställning från back-forward-cachen utlöser inte de händelserna; kommandot returnerar när det fastställda dokumentets `readyState` redan motsvarar strategin. Väntan använder sessionens timeout för sidladdning (`timeouts.pageLoad`, 300000 ms när den inte är satt). Classic-sessioner skickar fortfarande till `POST /session/:sessionId/back` och `POST /session/:sessionId/forward`.

En saknad historikpost avvisas fortfarande. Med BiDi kommer meddelandet från `browsingContext.traverseHistory` och innehåller `no such history entry`, i stället för den klassiska WebDriver-feltexten. En traversering som aldrig når förväntad beredskap avvisas med `History traversal timed out after <ms>ms waiting for browsingContext.domContentLoaded` eller `browsingContext.load`.

### Svar på ny session {#new-session-response}

Create Session måste returnera W3C-kroppen. WebdriverIO läser `value.sessionId` och `value.capabilities`:

```json
{
  "value": {
    "sessionId": "8e8a5c2e",
    "capabilities": {
      "browserName": "chrome",
      "browserVersion": "131.0.6778.85"
    }
  }
}
```

En JSON Wire Protocol-kropp avvisas. Den kroppen lägger `sessionId` och `status` bredvid `value`, och lägger capabilities direkt i `value`:

```json
{
  "sessionId": "8e8a5c2e",
  "status": 0,
  "value": {
    "browserName": "chrome",
    "version": "131.0"
  }
}
```

Sessionsskapandet kastar då `WebDriver new session response is missing a session id or capabilities. WebdriverIO requires a W3C WebDriver server.` Samma fel uppstår när `value.capabilities` saknas, även om `value.sessionId` finns.

Ett platt capability-objekt i din konfiguration är fortfarande giltigt. WebdriverIO slår in `{ browserName: 'chrome' }` i `alwaysMatch` innan förfrågan skickas. Leverantörsprefixade nycklar blandade med nycklar utanför W3C:s capability-uppsättning avvisas fortfarande. Lägg leverantörsinställningar i `sauce:options`, `bstack:options`, `appium:options` eller en annan prefixad nyckel.

### Kommandosvar {#command-responses}

Ett kommandoresultat är `{ "value": … }`. HTTP 200 utan `error` i `value` är ett lyckat svar. Ett saknat element är HTTP 404 med `value.error` satt till `"no such element"`, vilket fortfarande möjliggör en lat elementuppslagning. En numerisk `status` i kroppen ignoreras, inklusive `status: 0` och den gamla koden `status: 7` ("no such element"). Skicka W3C-felobjektet i stället.

De flesta välformade W3C-fel, som `session not created`, `timeout`, `script timeout`, `javascript error` eller `unknown command`, görs inga omförsök för. I v9 skickade WebdriverIO dessa förfrågningar igen, upp till [`connectionRetryCount`](/docs/configuration#connectionretrycount) gånger. Det alternativet gäller fortfarande för nätverksfel, HTTP-statuskoder som kan försökas igen och `unknown error`. Om en Grid eller molntjänst kan neka en session under en kort tid, använd [`specFileRetries`](/docs/retry#add-retries-on-a-per-specfile-basis).

Den exporterade feltypen `JSONWPCommandError` är nu `SessionRequestError`.

### Servrar {#servers}

De drivrutiner som WebdriverIO körs mot talar redan W3C på klientanslutningen:

- ChromeDriver har varit W3C som standard sedan Chrome 75. Chromium-baserade Edge motsvarar den. Nuvarande ChromeDriver accepterar fortfarande `goog:chromeOptions.w3c: false`, som växlar just den sessionen tillbaka till det äldre protokollet. WebdriverIO stöder inte den växlingen.
- geckodriver och Apples safaridriver är enbart W3C. Ett Safari-svar som utelämnar `platformName` eller `browserVersion` är fortfarande W3C.
- Selenium 4 och Grid 4 talar W3C. Grid slutade översätta JSON Wire Protocol i 4.9.
- Appium 2 tog bort JSON Wire Protocol och Mobile JSON Wire Protocol. Appium 3 tog även bort de kvarvarande parameterformerna. v10 kräver Appium 3, som beskrivs nedan. En mobilsession som utelämnar `setWindowRect` är fortfarande W3C; den capabilityn betyder att enheten inte kan ändra storlek på ett fönster.

Dessa servrar talar fortfarande JSON Wire Protocol och stöds inte: Selenium 3, PhantomJS, EdgeHTML (`--jwp`) och WinAppDriver vid direkt anslutning. Appiums Windows-drivrutin stöds fortfarande som en W3C-klient. Den översätter kommandon till WinAppDriver, inklusive Get Element Property till attribut-endpointen. Peka WebdriverIO mot Appium, inte mot WinAppDrivers port.

[`@wdio/jsonwp-service`](https://www.npmjs.com/package/@wdio/jsonwp-service) får inte de servrarna att fungera med v10. Sessionsstarten kräver fortfarande W3C-kroppen ovan, och kommandoresultat ignorerar fortfarande en numerisk `status`. Stanna på WebdriverIO 9 om den servern fortfarande krävs.

`webdriver.remote.sessionid` markerar inte längre en fristående Selenium-session. Selenium Grid 4 detekteras fortfarande från `se:cdp`.

Timeout-nyckeln `page load` beskrivs under [`setTimeout`](#settimeout). Element-id:n beskrivs under [Elementreferenser](#element-references). På desktop är `[name="..."]` en CSS-selektor. Lokaliseringsstrategin `name` finns kvar för mobilsessioner.

## Appium {#appium}

WebdriverIO 10 kräver **Appium 3** och aktuella officiella drivrutiner (UiAutomator2, XCUITest, Espresso, Windows, Mac2 och så vidare). Appium 1.x och 2.x stöds inte. Stanna på WebdriverIO 9 om du inte kan uppgradera servern.

```sh
npm i -D appium@^3
appium driver update installed
```

`@wdio/appium-service` deklarerar en valfri `appium`-peer på `>=3` och vägrar starta en äldre server. `create-wdio` installerar `appium@^3` när Appium saknas eller är äldre än 3.

Molnleverantörer som fortfarande exponerar Appium 2 behöver en Appium 3-avbild, annars behöver du stanna på WebdriverIO 9.

### Mobilkommandon faller inte längre tillbaka på HTTP {#mobile-commands-no-longer-fall-back-to-http}

I v9 försökte många mobilhjälpare `browser.execute('mobile: …')` och föll, vid ett fel om okänd metod, tillbaka på en borttagen Appium HTTP-endpoint. I v10 är den reservlösningen borta: samma fel säger åt dig att uppgradera till Appium 3. Föredra WebdriverIO:s mobilkommandon (`browser.lock()`, `browser.shake()`, …) eller `browser.execute('mobile: …')` direkt.

### Borttagna protokollkommandon {#removed-protocol-commands}

Appium 3 [tog bort många föråldrade base-driver-endpoints](https://appium.io/docs/en/latest/guides/migrating-2-to-3/). WebdriverIO exponerar inte längre klientmetoder för de flesta av dessa rutter (till exempel `appiumLock`, `touchPerform` och Mobile JSON Wire Protocol-mappningen). Använd W3C Actions, motsvarande mobilkommando eller en drivrutins `mobile:`-execute-metod i stället.

### Omfång för Appium `--allow-insecure` {#appium---allow-insecure-scope}

Appium 3 kräver ett drivrutins- eller `*`-omfångsprefix på `--allow-insecure`-funktioner, till exempel `uiautomator2:adb_shell` eller `*:adb_shell`.

### Oprefixade Appium-capabilities väljer inte längre en Appium-session {#unprefixed-appium-capabilities-no-longer-select-an-appium-session}

`automationName`, `deviceName` och `appiumVersion` utan ett `appium:`-prefix säger inte längre åt WebdriverIO att hoppa över webbläsardrivrutinen och koppla på Appium-servicen. Använd den prefixade capabilityn, eller nästla den under `appium:options`:

```diff
- capabilities: { platformName: 'Android', automationName: 'UiAutomator2', deviceName: 'emulator' }
+ capabilities: {
+     platformName: 'Android',
+     'appium:automationName': 'UiAutomator2',
+     'appium:deviceName': 'emulator'
+ }
```

`wdio repl` genererar nu de prefixade nycklarna, inklusive `appium:app`, `appium:platformVersion` och `appium:udid`.

### `getValue` på mobil läser elementets property {#getvalue-on-mobile-reads-the-element-property}

`element.getValue()` anropar Get Element Property i varje session, inklusive Appium 3. I en mobilsession anropade den tidigare Get Element Attribute.

### Signaturen för `stopRecordingScreen` anpassad efter `startRecordingScreen` {#stoprecordingscreen-signature-aligned-with-startrecordingscreen}

`driver.stopRecordingScreen` accepterar nu bara ett enda `options`-argument, i stället för de tidigare 4 argumenten, i linje med `driver.startRecordingScreen`. Flytta de enskilda argumenten in i ett objekt:

```diff
- driver.stopRecordingScreen('webdriver.io', undefined, undefined, 'POST')
+ driver.stopRecordingScreen({ remotePath: 'webdriver.io', method: 'POST' })
```

## Namngivning för multi-remote {#multi-remote-naming}

API:er som stavas `multiremote` eller `Multiremote` skrivs nu i camelCase / PascalCase som `multiRemote` / `MultiRemote`. De gamla namnen har inga alias.

| v9 | v10 |
|----|-----|
| `multiremote()` (`webdriverio`) | `multiRemote()` |
| `WebdriverIO.MultiremoteConfig` | `WebdriverIO.MultiRemoteConfig` |
| `isMultiremote` på browsern och på resultat från `$` och `$$` | `isMultiRemote` |
| `Capabilities.RequestedMultiremoteCapabilities` | `Capabilities.RequestedMultiRemoteCapabilities` |
| `Capabilities.WithRequestedMultiremoteCapabilities` | `Capabilities.WithRequestedMultiRemoteCapabilities` |
| `runner.isMultiremote` (reportrar) | `runner.isMultiRemote` |
| `Launcher#isMultiremote`, `Launcher#isParallelMultiremote` (`@wdio/cli`) | `isMultiRemote`, `isParallelMultiRemote` |
| `isMultiremote` i `Workers.WorkerMessage`, `WorkerInstance` (`@wdio/local-runner`) och `SpecReporter#getTestLink()` | `isMultiRemote` |
| `browser.multiremoteFetch()` (`@wdio/webdriver-mock-service`) | `browser.multiRemoteFetch()` |

Sök efter `multiremote` och `Multiremote` (skiftlägeskänsligt) och ersätt varje träff. Allure-rapporter märker också multi-remote-tester med `isMultiRemote` i stället för `isMultiremote`.

## Virtuella skärmar på Linux {#virtual-displays-on-linux}

`@wdio/xvfb` ersätts av `@wdio/display-server`. I stället för att slå in varje worker i `xvfb-run` startar testrunnern en display server för hela körningen, före varje services `onPrepare`-hook. Den föredrar Weston i headless-läge och faller tillbaka på Xvfb. Se [Headless och display servers](/docs/headless-and-display-servers) för detaljer.

Alternativen har bytt namn. De gamla namnen fungerar fortfarande i v10 men loggar en varning om att de är föråldrade, och kommer att tas bort i v11. Om du sätter båda namnen vinner det nya:

```diff
- autoXvfb: false,
+ displayServerEnabled: false,
- xvfbAutoInstall: true,
+ displayServerAutoInstall: true,
- xvfbAutoInstallMode: 'sudo',
+ displayServerAutoInstallMode: 'sudo',
- xvfbAutoInstallCommand: 'my-install-command',
+ displayServerAutoInstallCommand: 'my-install-command',
```

`xvfbMaxRetries` och `xvfbRetryDelay` har ingen effekt och kommer också att tas bort i v11. Starten görs inte längre om: om Weston inte startar försöker testrunnern med Xvfb, och om ingen av dem startar fortsätter körningen utan skärm.

En konfiguration som sätter något av de fyra omdöpta alternativen utan dess ersättare, och som inte sätter `displayServer`, fortsätter att använda Xvfb som v9 gjorde. Om den inte stänger av display servern loggar den också `Preferring Xvfb, as v9 did, because the config sets v9 display keys`. När du har döpt om alternativen, lägg till `displayServer: 'xvfb'` för att behålla Xvfb, eller utelämna det för att föredra Weston. I automatiskt läge körs ett anpassat installationskommando först för Weston, och igen för Xvfb bara om Weston fortfarande inte är tillgänglig eller inte startar och Xvfb fortfarande saknas, så sätt `displayServer` till den server som kommandot installerar för att hoppa över försöket med den andra servern.

Automatisk installation stöder inte längre `yum`, som v9 använde på värdar utan `dnf`. v10 detekterar bara `apt-get`, `dnf`, `zypper`, `pacman`, `apk` och `xbps-install`, så installera Xvfb själv på en värd som bara har `yum`.

En `xvfbAutoInstallCommand`-array kördes via ett skal i v9, så element som `&&` eller `VAR=value` fungerade. Arrayer körs nu utan skal under båda alternativnamnen, så använd en sträng för skalsyntax.

Andra ändringar som du kan märka:

- Alla workers delar en skärm. I v9 hade varje worker en egen skärm. Sidor i Chrome och Edge kan nu sakna fokus, se [Fönsterfokus](/docs/headless-and-display-servers#window-focus).
- Xvfb-skärmnumret är inte fast. Läs det från `DISPLAY` i stället för att anta `:99`.
- En värd där bara `WAYLAND_DISPLAY` är satt räknas nu som att den har en skärm. v9 körde workers under Xvfb där, eftersom `DISPLAY` inte var satt. v10 startar ingenting, öppnar webbläsarfönster i din compositor och sätter `XDG_SESSION_TYPE`, `GDK_BACKEND` och `ELECTRON_OZONE_PLATFORM_HINT` till `wayland` för körningen. För att köra dem under Xvfb som tidigare, avmarkera `WAYLAND_DISPLAY` och sätt `displayServer: 'xvfb'`.
- Standardskärmen är 1920x1080. v9 använde standardvärdet för `xvfb-run`, som är 1280x1024 på Debian och Ubuntu och 640x480 på Fedora, RHEL och Arch. För att behålla den storlek som dina baslinjer använder, sätt `displayServerWidth` och `displayServerHeight` till den.
- Webbläsare väljer Wayland eller X11 utifrån den `XDG_SESSION_TYPE` som display servern sätter. Under Weston lägger WebdriverIO även till `--ozone-platform=wayland` till den Chrome och Edge som den startar, eftersom Chrome och Edge före 140 (Chrome for Testing före 135) ignorerar `XDG_SESSION_TYPE`. Weston tillhandahåller ingen `DISPLAY`, så om dina tester eller verktyg behöver X11, sätt `displayServer: 'xvfb'`.
- Om du använde `XvfbManager` eller `xvfb`-instansen från `@wdio/xvfb` direkt, använd `DisplayServerManager` från `@wdio/display-server` i stället. Där du körde `xvfb.init()` och slog in kommandon i `xvfb-run`, eller startade processer via `ProcessFactory`, starta en skärm och skicka dess miljö till de processer som behöver den. Exemplet använder Xvfb i 1280x1024, som v9 gjorde på Debian och Ubuntu. På en värd där bara `WAYLAND_DISPLAY` är satt, avmarkera den först, annars startar `startDaemon()` ingenting:

  ```js
  import { spawn } from 'node:child_process'
  import { once } from 'node:events'
  import { DisplayServerManager } from '@wdio/display-server'

  const manager = new DisplayServerManager({ displayServer: 'xvfb' })
  const daemon = await manager.startDaemon({ width: 1280, height: 1024 })
  // startDaemon() returnerar också null när en skärm redan finns
  if (!daemon && manager.shouldRun()) {
      throw new Error('Xvfb could not be started')
  }
  try {
      const child = spawn('your-command', { shell: true, stdio: 'inherit', env: { ...process.env, ...daemon?.env } })
      const [code] = await once(child, 'exit')
      process.exitCode = code ?? 1
  } finally {
      await daemon?.stop()
  }
  ```

## Emulering {#emulation}

`browser.emulate()` styr WebDriver BiDi:s emuleringsmodul för den aktuella top-level browsing contexten. v9 injicerade ett preload-skript som patchade `navigator.geolocation.getCurrentPosition`, `navigator.userAgent`, `window.matchMedia` och `navigator.onLine`. De skripten är borta. `browser.emulate('clock', …)` installerar fortfarande falska timers i den aktuella sidan och i sidor som öppnas därefter.

En omladdning krävs inte längre för BiDi-omfången.

```diff
  await browser.emulate('onLine', false)
- // bara `navigator.onLine` ändrades; trafiken flödade fortfarande
+ // browsing contexten är offline, inklusive fetch, WebSocket och WebTransport
```

- `onLine: false` anropar `emulation.setNetworkConditions` med `{ type: 'offline' }`. `true` och återställning av omfånget rensar det. Genomströmning och latens ligger kvar på `browser.throttleNetwork()`.
- `colorScheme` sätter mediefunktionen `prefers-color-scheme`, så CSS `@media (prefers-color-scheme)` följer `matchMedia`.
- `userAgent` är webbläsarens user-agent-åsidosättning, inte en patchad `navigator.userAgent`-egenskap.
- `geolocation` använder webbläsarens geolokaliseringsstack. En sida kan fortfarande behöva `browser.setPermissions({ name: 'geolocation' }, 'granted')`. `{ error: 'positionUnavailable' }` rapporterar det felet i stället för koordinater.
- `colorScheme` och `media` delar en mediefunktionskarta. Det senare anropet ersätter hela kartan, och återställning av något av omfången rensar den.
- `device` sätter user agent, viewport, touch, mobil textlayout och viewport meta utifrån enhetsbeskrivningen. Chrome och Edge får inte viewport meta, se [Enhet](/docs/emulation#device). Det ändrar inte `screen` eller `orientation`.

Nya omfång är `media`, `locale`, `timezone`, `touch`, `orientation`, `screen`, `viewportMeta`, `textLayout`, `scripting`, `scrollbar` och `forcedColors`. En webbläsare som inte implementerar ett kommando avvisar anropet med sitt eget fel (`unknown command` eller `unsupported operation`). WebdriverIO faller inte tillbaka på ett preload-skript eller på CDP. Om `device` avvisas halvvägs återställs tidigare user agent, viewport, touch, textlayout och viewport meta.

`wdio session emulate` accepterar samma omfång. Det säger inte längre åt dig att ladda om för en åsidosättning som gäller omedelbart. `emulate network`-förinställningar och `emulate cpu` är oförändrade och fungerar fortfarande bara i Chromium. Se [Emulering](/docs/emulation).

## Nästa steg {#next-steps}

- Kopiera [migrerings-skillen](#migrate-with-a-coding-agent) till projektet och be en agent att tillämpa den.
- [WebdriverIO för kodagenter](/docs/ai-agents) för att skriva nya v10-tester.
- [Headless och display servers](/docs/headless-and-display-servers) när sviten körs på Linux.