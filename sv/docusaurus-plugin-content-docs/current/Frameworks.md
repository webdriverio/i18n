---
id: frameworks
title: Ramverk
description: "Konfigurera Mocha, Jasmine, Cucumber.js eller Vitest som testramverk för WDIO-testrunnern, eller integrera tredjepartsramverk som Serenity/JS."
---

WebdriverIO Runner har inbyggt stöd för [Mocha](http://mochajs.org/), [Jasmine](http://jasmine.github.io/), [Cucumber.js](https://cucumber.io/) och [Vitest](vitest-framework). Du kan också integrera den med öppen källkodsramverk från tredje part, som [Serenity/JS](#using-serenityjs).

:::tip Integrera WebdriverIO med testramverk
För att integrera WebdriverIO med ett testramverk behöver du ett adapterpaket som finns på NPM.
Observera att adapterpaketet måste installeras på samma plats där WebdriverIO är installerat.
Så om du installerade WebdriverIO globalt, se till att även installera adapterpaketet globalt.
:::

Genom att integrera WebdriverIO med ett testramverk kan du komma åt WebDriver-instansen via den globala variabeln `browser`
i dina spec-filer eller stegdefinitioner.
Observera att WebdriverIO också tar hand om att skapa och avsluta Selenium-sessionen, så du behöver inte göra det
själv.

## Använda Mocha {#using-mocha}

Installera först adapterpaketet från NPM:

```bash npm2yarn
npm install @wdio/mocha-framework --save-dev
```

Som standard tillhandahåller WebdriverIO ett inbyggt [assertionsbibliotek](assertion) som du kan börja använda direkt:

```js
describe('my awesome website', () => {
    it('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

WebdriverIO v10 levereras med [Mocha 12](https://mochajs.org/) och stöder Mochas [gränssnitt](https://mochajs.org/#interfaces) `BDD` (standard), `TDD` och `QUnit`.

Om du vill skriva dina specs i TDD-stil, sätt egenskapen `ui` i din `mochaOpts`-konfiguration till `tdd`. Nu ska dina testfiler skrivas så här:

```js
suite('my awesome website', () => {
    test('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

Om du vill definiera andra Mocha-specifika inställningar kan du göra det med nyckeln `mochaOpts` i din konfigurationsfil. En lista över alla alternativ finns på [Mocha-projektets webbplats](https://mochajs.org/api/mocha).

__Obs:__ WebdriverIO stöder inte den föråldrade användningen av `done`-callbacks i Mocha:

```js
it('should test something', (done) => {
    done() // kastar "done is not a function"
})
```

### Mocha-alternativ {#mocha-options}

Följande alternativ kan användas i din `wdio.conf.js` för att konfigurera din Mocha-miljö. __Obs:__ alla Mocha-alternativ stöds inte. `parallel` hör fortfarande till Mochas egen worker-pool och ger ett fel här — WDIO-testrunnern parallelliserar redan specs över capabilities och workers. För att köra testerna i en spec-fil samtidigt, använd [`parallelMode`](#parallelmode). Mocha 12:s CLI har också gått från yargs till Nodes `util.parseArgs`; det påverkar bara ett direkt anrop av `mocha`, inte `mochaOpts` som skickas via `wdio`. Du kan skicka dessa ramverksalternativ som argument, t.ex.:

```sh
wdio run wdio.conf.ts --mochaOpts.grep "my test" --mochaOpts.bail --no-mochaOpts.checkLeaks
```

Detta skickar vidare följande Mocha-alternativ:

```ts
{
    grep: ['my-test'],
    bail: true
    checkLeacks: false
}
```

Följande Mocha-alternativ stöds:

#### require {#require}

<Option type="string|string[]" default="[]">

Alternativet `require` är användbart när du vill lägga till eller utöka grundläggande funktionalitet (WebdriverIO-ramverksalternativ).

</Option>

#### allowUncaught {#allowuncaught}

<Option type="boolean" default="false">

Propagera ofångade fel.

</Option>

#### bail {#bail}

<Option type="boolean" default="false">

Avbryt efter första misslyckade test.

</Option>

#### checkLeaks {#checkleaks}

<Option type="boolean" default="false">

Kontrollera läckor av globala variabler.

</Option>

#### delay {#delay}

<Option type="boolean" default="false">

Fördröj körningen av rotsviten.

</Option>

#### failHookAffectedTests {#failhookaffectedtests}

<Option type="boolean" default="true">

Rapportera varje test som hoppas över på grund av en misslyckad `before`- eller `beforeEach`-hook som ett misslyckande. WebdriverIO aktiverar detta så att en trasig setup-hook syns på varje spec som den hoppade över. Sätt det till `false` för att bara rapportera hooken.

</Option>

#### fgrep {#fgrep}

<Option type="string" default="null">

Testfilter baserat på given sträng.

</Option>

#### forbidOnly {#forbidonly}

<Option type="boolean" default="false">

Tester markerade med `only` får sviten att misslyckas.

</Option>

#### forbidPending {#forbidpending}

<Option type="boolean" default="false">

Väntande tester får sviten att misslyckas.

</Option>

#### fullTrace {#fulltrace}

<Option type="boolean" default="false">

Fullständig stacktrace vid misslyckande.

</Option>

#### global {#global}

<Option type="string[]" default="[]">

Variabler som förväntas i det globala scopet.

</Option>

#### grep {#grep}

<Option type="RegExp|string" default="null">

Testfilter baserat på givet reguljärt uttryck. Mocha 12 accepterar moderna RegExp-flaggor i detta filter (till exempel `s` eller `d`).

</Option>

#### invert {#invert}

<Option type="boolean" default="false">

Invertera träffar för testfiltret.

</Option>

#### maxParallelContexts {#maxparallelcontexts}

<Option type="number" default="os.cpus().length">

Antal tester som körs samtidigt när [`parallelMode`](#parallelmode) är satt. Se [Parallella tester i en spec-fil](./ParallelTests.md#options).

</Option>

#### parallelMode {#parallelmode}

<Option type="'contexts' | 'userContexts'" default="undefined">

Kör testerna i en spec-fil samtidigt, var och en i sin egen WebDriver BiDi browsing context. `'contexts'` delar cookies och lagring mellan tester, `'userContexts'` isolerar dem. Kräver capabilityn `'wdio:experimentalBiDiCommands': true`. `bail` och `retries` stöds inte i detta läge. Se [Parallella tester i en spec-fil](./ParallelTests.md).

</Option>

#### retries {#retries}

<Option type="number" default="0">

Antal gånger misslyckade tester ska köras om.

</Option>

#### timeout {#timeout}

<Option type="number" default="30000">

Tröskelvärde för timeout (i ms).

</Option>

## Använda Jasmine {#using-jasmine}

Installera först adapterpaketet från NPM:

```bash npm2yarn
npm install @wdio/jasmine-framework --save-dev
```

Du kan sedan konfigurera din Jasmine-miljö genom att sätta egenskapen `jasmineOpts` i din konfiguration. En lista över alla alternativ finns på [Jasmine-projektets webbplats](https://jasmine.github.io/api/edge/Configuration.html).

### Jasmine-alternativ {#jasmine-options}

Följande alternativ kan användas i din `wdio.conf.js` för att konfigurera din Jasmine-miljö med egenskapen `jasmineOpts`. För mer information om dessa konfigurationsalternativ, se [Jasmine-dokumentationen](https://jasmine.github.io/api/edge/Configuration). Du kan skicka dessa ramverksalternativ som argument, t.ex.:

```sh
wdio run wdio.conf.ts --jasmineOpts.grep "my test" --jasmineOpts.failSpecWithNoExpectations --no-jasmineOpts.random
```

Detta skickar vidare följande Jasmine-alternativ:

```ts
{
    grep: 'my test',
    failSpecWithNoExpectations: true,
    random: false
}
```

Följande Jasmine-alternativ stöds:

#### defaultTimeoutInterval {#defaulttimeoutinterval}

<Option type="number" default="60000">

Standardintervall för timeout för Jasmine-operationer.

</Option>

#### helpers {#helpers}

<Option type="string[]" default="[]">

Array med filsökvägar (och globs) relativa till spec_dir som ska inkluderas före jasmine-specs.

</Option>

#### requires {#requires}

<Option type="string[]" default="[]">

Alternativet `requires` är användbart när du vill lägga till eller utöka grundläggande funktionalitet.

</Option>

#### random {#random}

<Option type="boolean" default="false">

Om körningsordningen för specs ska slumpas. Jasmines egen standard är `true`, men WebdriverIO kör specs i ordning om du inte sätter detta alternativ.

</Option>

#### seed {#seed}

<Option type="Function" default="null">

Seed som används som grund för slumpningen. Null gör att seed bestäms slumpmässigt vid körningens start.

</Option>

#### failSpecWithNoExpectations {#failspecwithnoexpectations}

<Option type="boolean" default="false">

Om specen ska misslyckas om den inte körde några expectations. Som standard rapporteras en spec som inte körde några expectations som godkänd. Om detta sätts till true rapporteras en sådan spec som misslyckad.

</Option>

#### oneFailurePerSpec {#onefailureperspec}

<Option type="boolean" default="false">

Stoppa en spec vid dess första misslyckade expectation. En misslyckad synkron matcher stoppar specen direkt, och en awaitad asynkron matcher stoppar den när dess promise avgörs. De andra specsen fortsätter att köras.

</Option>

#### specFilter {#specfilter}

<Option type="Function" default="(spec) => true">

Funktion som används för att filtrera specs.

</Option>

#### grep {#grep-1}

<Option type="string|Regexp" default="null">

Kör bara tester som matchar denna sträng eller detta regexp. (Gäller endast om ingen egen `specFilter`-funktion är satt)

</Option>

#### invertGrep {#invertgrep}

<Option type="boolean" default="false">

Om true inverteras de matchande testerna och endast tester som inte matchar uttrycket i `grep` körs. (Gäller endast om ingen egen `specFilter`-funktion är satt)

</Option>

#### stopOnSpecFailure {#stoponspecfailure}

<Option type="boolean" default="false">

Stoppa spec-filen vid dess första misslyckade spec (`it`): de andra specsen i filen körs inte, inte heller i andra `describe`-block. Andra spec-filer körs i sina egna workers och fortsätter.

</Option>

#### cleanStack {#cleanstack}

<Option type="boolean" default="true">

Ta bort raderna från `node_modules`-paket i stacktraces för misslyckanden.

</Option>

#### expectationResultHandler {#expectationresulthandler}

<Option type="Function" default="null">

Anropas med `(passed, assertion)` för varje expectation, till exempel för att ta en skärmdump när en expectation misslyckas. Om funktionen kastar ett fel för en godkänd expectation misslyckas expectationen med det felet.

</Option>

### Assertions {#assertions}

Med Jasmine kombinerar den globala `expect` Jasmines matchers och [WebdriverIO-matchers](/docs/api/expect-webdriverio):

- Jasmines matchers (`toBe`, `toEqual`, `toHaveBeenCalled`, …) och de matchers som du lägger till med `jasmine.addMatchers` är synkrona. De returnerar `undefined`, så du behöver inte `await`.
- WebdriverIO-matchers, Jasmines asynkrona matchers (`toBeResolved`, `toBeRejectedWith`, …) och de matchers som du lägger till med `jasmine.addAsyncMatchers` returnerar ett promise. Använd alltid `await` med dem.

Använd `expect()` för båda typerna: den skickar varje matcher till Jasmines `expect` eller `expectAsync` åt dig. `await expectAsync($('#logo')).toBeDisplayed()` fungerar också. För TypeScript ger `@wdio/jasmine-framework` i `types` även `expectAsync()` WebdriverIO-matchers.

```js
it('checks the page', async () => {
    expect([1, 2]).toHaveSize(2)                                   // Jasmine, synkron
    await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO, asynkron
    await expect(loadData()).toBeResolved()                        // Jasmines asynkrona matcher
})
```

`toHaveSize` finns i båda biblioteken. WebdriverIO-matchern körs på WebdriverIO-värden: ett element, en elementarray eller `Element[]` (till exempel resultatet av `$$().filter()`), ett multi-remote-element, en browser, en browsing context, en mock, `some()`-wrappern eller ett promise som en kedjebar `$()`. Jasmines matcher körs på alla andra värden.

De asymmetriska matchers från båda biblioteken fungerar, i Jasmine och i WebdriverIO-matchers: `jasmine.any()`, `jasmine.objectContaining()`, `jasmine.stringMatching()`, … och `expect.any()`, `expect.stringContaining()`, `expect.oneOf()`, `expect.multiRemote()`, `expect.not.stringContaining()`, …. För att använda `some()`, importera den:

```js
import { some } from 'expect-webdriverio/api'

await expect(some($$('li'))).toHaveAttribute('data-state', 'on')
```

Jest-delarna av `expect` är inte tillgängliga med Jasmine: Jest-specifika matchers som `toStrictEqual` eller `toHaveLength`, samt `expect.soft()`. För att lägga till en egen matcher, använd `expect.extend()` i en spec-fil eller i `before`-hooken (se [Egna matchers](/docs/custommatchers)), eller `jasmine.addMatchers` för en synkron matcher och `jasmine.addAsyncMatchers` för en asynkron matcher.

För TypeScript, lägg till `jasmine` i `types`, se [TypeScript-konfiguration](/docs/typescript).

## Använda Cucumber {#using-cucumber}

Installera först adapterpaketet från NPM:

```bash npm2yarn
npm install @wdio/cucumber-framework --save-dev
```

Om du vill använda Cucumber, sätt egenskapen `framework` till `cucumber` genom att lägga till `framework: 'cucumber'` i [konfigurationsfilen](configurationfile).

Alternativ för Cucumber kan anges i konfigurationsfilen med `cucumberOpts`. Se hela listan med alternativ [här](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-cucumber-framework#cucumberopts-options). Adaptern använder Cucumber 13. `tagExpression` har tagits bort; filtrera med `tags`. Se [migreringsguiden för v10](v10-migration#cucumber).

För att snabbt komma igång med Cucumber, ta en titt på vårt projekt [`cucumber-boilerplate`](https://github.com/webdriverio/cucumber-boilerplate) som innehåller alla stegdefinitioner du behöver för att komma igång, så att du kan börja skriva feature-filer direkt.

### Cucumber-alternativ {#cucumber-options}

Följande alternativ kan användas i din `wdio.conf.js` för att konfigurera din Cucumber-miljö med egenskapen `cucumberOpts`:

:::tip Justera alternativ via kommandoraden
`cucumberOpts`, som egna `tags` för att filtrera tester, kan anges via kommandoraden. Detta görs med formatet `cucumberOpts.{optionName}="value"`.

Om du till exempel bara vill köra testerna som är taggade med `@smoke` kan du använda följande kommando:

```sh
# När du bara vill köra tester som har taggen "@smoke"
npx wdio run ./wdio.conf.js --cucumberOpts.tags="@smoke"
npx wdio run ./wdio.conf.js --cucumberOpts.name="some scenario name" --cucumberOpts.failFast
```

Detta kommando sätter alternativet `tags` i `cucumberOpts` till `@smoke`, vilket säkerställer att endast tester med denna tagg körs.

:::

#### backtrace {#backtrace}

<Option type="Boolean" default="false">

Visa fullständig backtrace för fel.

</Option>

#### requireModule {#requiremodule}

<Option type="string[]" default="[]">

Läs in moduler innan några supportfiler läses in.

</Option>
Exempel:

```js
cucumberOpts: {
    requireModule: ['@babel/register']
    // eller
    requireModule: [
        [
            '@babel/register',
            {
                rootMode: 'upward',
                ignore: ['node_modules']
            }
        ]
    ]
 }
 ```

#### failFast {#failfast}

<Option type="boolean" default="false">

Avbryt körningen vid första misslyckandet.

</Option>

#### name {#name}

<Option type="RegExp[]" default="[]">

Kör endast scenarier vars namn matchar uttrycket (upprepningsbart).

</Option>

#### require {#require-1}

<Option type="string[]" default="[]">

Läs in filer som innehåller dina stegdefinitioner innan features körs. Du kan också ange en glob till dina stegdefinitioner.

</Option>
Exempel:

```js
cucumberOpts: {
    require: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### import {#import}

<Option type="String[]" default="[]">

Sökvägar till var din supportkod finns, för ESM.

</Option>
Exempel:

```js
cucumberOpts: {
    import: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### strict {#strict}

<Option type="boolean" default="true">

Låt körningen misslyckas vid ett väntande steg. Standard är `true`, som i Cucumber. Reportrarna visar fortfarande steget som väntande (Cucumber visar det som en varning), och workern loggar en varning som namnger scenarierna med ett väntande steg eller en väntande hook. Ett odefinierat steg får körningen att misslyckas även utan `strict`, såvida inte [`ignoreUndefinedDefinitions`](#ignoreundefineddefinitions) är `true`.

</Option>

#### tags {#tags}

<Option type="String" default="">

Kör endast de features eller scenarier vars taggar matchar uttrycket. En feature-fil utan matchande scenario rapporteras som överhoppad och startar ingen webbläsarsession.
Se [Cucumber-dokumentationen](https://docs.cucumber.io/cucumber/api/#tag-expressions) för mer information.

</Option>

#### timeout {#timeout-1}

<Option type="Number" default="60000">

Timeout i millisekunder för stegdefinitioner.

</Option>

#### retry {#retry}

<Option type="Number" default="0">

Ange hur många gånger misslyckade testfall ska köras om.

</Option>

#### retryTagFilter {#retrytagfilter}

<Option type="String">

Kör endast om de scenarier vars taggar matchar tagguttrycket. Kräver [`retry`](#retry).

</Option>

#### language {#language}

<Option type="String" default="en">

Standardspråk för dina feature-filer

</Option>

#### order {#order}

<Option type="String" default="defined">

Kör scenarierna i feature-filernas ordning (`'defined'`) eller i slumpmässig ordning (`'random'`). Med `'random:<seed>'`, till exempel `'random:42'`, blir den slumpmässiga ordningen densamma vid varje körning. Med `'random'` visar loggen körningens seed (`Random order using seed: 42`).

</Option>

#### format {#format}

<Option type="string[]">

Namn och sökväg till utdatafil för den formatter som ska användas.
WebdriverIO stöder främst endast de [formatters](https://github.com/cucumber/cucumber-js/blob/main/docs/formatters.md) som skriver utdata till en fil. Formatters körs inte med [`parallelMode`](#parallelmode-1).

</Option>

#### formatOptions {#formatoptions}

<Option type="object">

Alternativ som ska skickas till formatters

</Option>

#### tagsInTitle {#tagsintitle}

<Option type="Boolean" default="false">

Lägg till cucumber-taggar i feature- eller scenarionamnet

</Option>
***Observera att detta är ett alternativ specifikt för @wdio/cucumber-framework och inte känns igen av cucumber-js självt***<br/>

#### ignoreUndefinedDefinitions {#ignoreundefineddefinitions}

<Option type="Boolean" default="false">

Rapportera ett odefinierat steg som väntande, med ` (undefined step)` i slutet av dess titel, och låt inte körningen misslyckas på grund av det.

</Option>
***Observera att detta är ett alternativ specifikt för @wdio/cucumber-framework och inte känns igen av cucumber-js självt***<br/>

#### failAmbiguousDefinitions {#failambiguousdefinitions}

<Option type="Boolean" default="false">

Rapportera ett tvetydigt steg (ett steg som matchar mer än en stegdefinition) som misslyckat, med listan över de matchande stegdefinitionerna. Med `false` rapporteras steget som överhoppat, med listan som orsak. I båda fallen misslyckas körningen. Undantag: utan `parallelMode` godkänns körningen med `ignoreUndefinedDefinitions: true` och `failAmbiguousDefinitions: false`.

</Option>
***Observera att detta är ett alternativ specifikt för @wdio/cucumber-framework och inte känns igen av cucumber-js självt***<br/>

#### profiles {#profiles}

<Option type="string[]" default="[]">

De profiler i Cucumbers konfigurationsfil som ska användas.

</Option>
Cucumber slår samman värdena i denna ordning: Cucumbers standardvärden, sedan profilerna eller konfigurationsfilen (utan [`file`](#file), Cucumbers standardfil i arbetsmappen, till exempel `cucumber.js`), sedan `cucumberOpts`. Ett värde i `cucumberOpts` vinner alltså över profilen, och ett profilvärde vinner över Cucumbers standard. `tags` och `retryTagFilter` från båda kombineras med `and`, och listor (till exempel `require`, `import`, `name`) läggs ihop. En mapp i `require` eller `import` för en profil läses inte in (använd en glob). `paths`, `requireModule` och `loader` från en profil eller konfigurationsfil används inte: feature-filerna kommer från `specs`, modulerna från `cucumberOpts.requireModule`, och workern loggar en varning. `parallel` och `shard` från en profil används inte heller (WebdriverIO kör workers), och en profil aktiverar inte `publish`: sätt det i `cucumberOpts`.

#### file {#file}

<Option type="string | false" default="undefined">

Sökväg till Cucumbers konfigurationsfil som ska läsas in (absolut, eller från arbetsmappen), eller `false` för att inte läsa in någon. Utan det letar Cucumber efter sina standardkonfigurationsfiler.

</Option>

#### dryRun {#dryrun}

<Option type="Boolean" default="false">

Kör inga steg och inga hooks: Cucumber matchar bara varje steg mot dess stegdefinitioner, så odefinierade och tvetydiga steg rapporteras fortfarande. Körningen misslyckas inte.

</Option>

#### worldParameters {#worldparameters}

<Option type="object" default="{}">

Parametrar för din World, som `this.parameters`.

</Option>

#### scenarioLevelReporter {#scenariolevelreporter}

<Option type="Boolean" default="false">

Rapportera varje scenario som ett test. Dess steg och hooks rapporteras inte. En `BeforeAll` / `AfterAll` rapporteras fortfarande, som en hook för featuren.

</Option>
***Observera att detta är ett alternativ specifikt för @wdio/cucumber-framework och inte känns igen av cucumber-js självt***<br/>

#### parallelMode {#parallelmode-1}

<Option type="'contexts' | 'userContexts'" default="undefined">

Kör scenarierna i en feature-fil samtidigt, var och en i sin egen WebDriver BiDi browsing context. `'contexts'` delar cookies och lagring mellan scenarier, `'userContexts'` isolerar dem. Kräver capabilityn `'wdio:experimentalBiDiCommands': true`. Se [Parallella tester i en spec-fil](./ParallelTests.md).

</Option>
***Observera att detta är ett alternativ specifikt för @wdio/cucumber-framework och inte känns igen av cucumber-js självt***<br/>

#### maxParallelContexts {#maxparallelcontexts-1}

<Option type="number" default="os.cpus().length">

Antal scenarier som körs samtidigt när [`parallelMode`](#parallelmode-1) är satt. Se [Parallella tester i en spec-fil](./ParallelTests.md#options).

</Option>
***Observera att detta är ett alternativ specifikt för @wdio/cucumber-framework och inte känns igen av cucumber-js självt***<br/>

### Hoppa över tester i cucumber {#skipping-tests-in-cucumber}

Observera att om du vill hoppa över ett test med de vanliga filtreringsmöjligheterna för cucumber-tester som finns i `cucumberOpts`, gör du det för alla webbläsare och enheter som är konfigurerade i capabilities. För att kunna hoppa över scenarier endast för specifika kombinationer av capabilities utan att en session startas i onödan, tillhandahåller webdriverio följande specifika taggsyntax för cucumber:

`@skip([condition])`

där condition är en valfri kombination av capabilities-egenskaper med sina värden som, när **alla** matchar, gör att det taggade scenariot eller featuren hoppas över. Du kan naturligtvis lägga till flera taggar på scenarier och features för att hoppa över ett test under flera olika villkor.

Du kan också använda annoteringen '@skip' för att hoppa över tester utan att ändra `tags`. I det fallet visas de överhoppade testerna i testrapporten.

Här är några exempel på denna syntax:
- `@skip` eller `@skip()`: hoppar alltid över det taggade objektet
- `@skip(browserName="chrome")`: testet körs inte mot chrome-webbläsare.
- `@skip(browserName="firefox";platformName="linux")`: hoppar över testet vid körningar i firefox på linux.
- `@skip(browserName=["chrome","firefox"])`: taggade objekt hoppas över för både chrome- och firefox-webbläsare.
- `@skip(browserName=/i.*explorer/)`: capabilities med webbläsare som matchar regexp hoppas över (som `iexplorer`, `internet explorer`, `internet-explorer`, ...).

### Importera hjälpfunktioner för stegdefinitioner {#import-step-definition-helper}

För att använda hjälpfunktioner för stegdefinitioner som `Given`, `When` eller `Then` eller hooks ska du importera dem från `@cucumber/cucumber`, t.ex. så här:

```js
import { Given, When, Then } from '@cucumber/cucumber'
```

Om du redan använder Cucumber för andra typer av tester som inte är relaterade till WebdriverIO, och för vilka du använder en specifik version, behöver du importera dessa hjälpfunktioner i dina e2e-tester från WebdriverIO:s Cucumber-paket, t.ex.:

```js
import { Given, When, Then, world, context } from '@wdio/cucumber-framework'
```

Detta säkerställer att du använder rätt hjälpfunktioner inom WebdriverIO-ramverket och gör att du kan använda en oberoende Cucumber-version för andra typer av tester.

### Publicera rapport {#publishing-report}

Cucumber har en funktion för att publicera dina testkörningsrapporter till `https://reports.cucumber.io/`, vilket kan styras antingen genom att sätta flaggan `publish` i `cucumberOpts` eller genom att konfigurera miljövariabeln `CUCUMBER_PUBLISH_TOKEN`. När du använder `WebdriverIO` för testkörning finns dock en begränsning med detta tillvägagångssätt. Rapporterna uppdateras separat för varje feature-fil, vilket gör det svårt att se en sammanställd rapport.

För att komma runt denna begränsning har vi introducerat en promise-baserad metod som heter `publishCucumberReport` i `@wdio/cucumber-framework`. Denna metod ska anropas i hooken `onComplete`, som är det optimala stället att anropa den. `publishCucumberReport` kräver att du anger rapportkatalogen där cucumber message-rapporter lagras.

Du kan generera `cucumber message`-rapporter genom att konfigurera alternativet `format` i dina `cucumberOpts`. Det rekommenderas starkt att ange ett dynamiskt filnamn i formatalternativet `cucumber message` för att förhindra att rapporter skrivs över och säkerställa att varje testkörning registreras korrekt.

Innan du använder denna funktion, se till att sätta följande miljövariabler:
- CUCUMBER_PUBLISH_REPORT_URL: URL:en dit du vill publicera Cucumber-rapporten. Om den inte anges används standard-URL:en 'https://messages.cucumber.io/api/reports'.
- CUCUMBER_PUBLISH_REPORT_TOKEN: Auktoriseringstoken som krävs för att publicera rapporten. Om denna token inte är satt avslutas funktionen utan att publicera rapporten.

Här är ett exempel på nödvändiga konfigurationer och kodexempel för implementeringen:

```javascript
import { v4 as uuidv4 } from 'uuid'
import { publishCucumberReport } from '@wdio/cucumber-framework';

export const config = {
    // ... Övriga konfigurationsalternativ
    cucumberOpts: {
        // ... Konfiguration av Cucumber-alternativ
        format: [
            ['message', `./reports/${uuidv4()}.ndjson`],
            ['json', './reports/test-report.json']
        ]
    },
    async onComplete() {
        await publishCucumberReport('./reports');
    }
}
```

Observera att `./reports/` är katalogen där `cucumber message`-rapporter kommer att lagras.

## Använda Vitest {#using-vitest}

`@wdio/vitest-framework` kör specs skrivna med [Vitest](https://vitest.dev/)-syntax via WDIO-testrunnern. Använd det när du vill ha Vitests API, särskilt [fixtures](pageobjects#page-objects-as-fixtures) och `test.concurrent`. Annars är Mocha standardvalet. Guiden [Vitest-ramverket](vitest-framework) täcker alternativ, globaler, hooks, mockning, snapshots, omkörningar och begränsningar.

För ett nytt E2E-projekt för webb eller mobil, kör `npm init wdio@latest . -- --framework vitest`, eller välj Vitest i guiden. För ett befintligt projekt, kör `npx wdio install framework vitest`. Det installerar adaptern och `vitest`, och sätter `framework: 'vitest'`. Det lägger inte till `vitestOpts`.

För att installera paketen själv, följ stegen nedan.

Installera adapterpaketet, `@wdio/local-runner` och `vitest` från NPM:

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner vitest --save-dev
```

Sätt sedan `framework: 'vitest'` i din [konfigurationsfil](configurationfile):

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    framework: 'vitest',
    specs: ['./test/specs/**/*.spec.ts'],
    baseUrl: 'https://the-internet.herokuapp.com',
    capabilities: [{ browserName: 'chrome', webSocketUrl: true, 'wdio:experimentalBiDiCommands': true }],
    vitestOpts: {
        parallelMode: 'userContexts'
    }
}
```

Kör det med `npx wdio run wdio.conf.ts`.

## Använda Serenity/JS {#using-serenityjs}

[Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) är ett ramverk med öppen källkod som är utformat för att göra acceptans- och regressionstestning av komplexa mjukvarusystem snabbare, mer samarbetsinriktad och lättare att skala.

För WebdriverIO-testsviter erbjuder Serenity/JS:
- [Förbättrad rapportering](https://serenity-js.org/handbook/reporting/?pk_campaign=wdio8&pk_source=webdriver.io) - Du kan använda Serenity/JS
  som en direkt ersättning för vilket inbyggt WebdriverIO-ramverk som helst för att skapa djupgående rapporter om testkörningar och levande dokumentation för ditt projekt.
- [Screenplay Pattern-API:er](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) - För att göra din testkod portabel och återanvändbar mellan projekt och team
  ger Serenity/JS dig ett valfritt [abstraktionslager](https://serenity-js.org/api/webdriverio?pk_campaign=wdio8&pk_source=webdriver.io) ovanpå WebdriverIO:s inbyggda API:er.
- [Integrationsbibliotek](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io) - För testsviter som följer Screenplay Pattern
  tillhandahåller Serenity/JS även valfria integrationsbibliotek som hjälper dig att skriva [API-tester](https://serenity-js.org/api/rest/?pk_campaign=wdio8&pk_source=webdriver.io),
  [hantera lokala servrar](https://serenity-js.org/api/local-server/?pk_campaign=wdio8&pk_source=webdriver.io), [utföra assertions](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io) och mycket mer!

![Serenity BDD Report Example](/img/serenity-bdd-reporter.png)

### Installera Serenity/JS {#installing-serenityjs}

För att lägga till Serenity/JS i ett [befintligt WebdriverIO-projekt](https://webdriver.io/docs/gettingstarted), installera följande Serenity/JS-moduler från NPM:

```sh npm2yarn
npm install @serenity-js/{core,web,webdriverio,assertions,console-reporter,serenity-bdd} --save-dev
```

Läs mer om Serenity/JS-modulerna:
- [`@serenity-js/core`](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/web`](https://serenity-js.org/api/web/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/webdriverio`](https://serenity-js.org/api/webdriverio/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/assertions`](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/console-reporter`](https://serenity-js.org/api/console-reporter/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io)

### Konfigurera Serenity/JS {#configuring-serenityjs}

För att aktivera integrationen med Serenity/JS, konfigurera WebdriverIO enligt följande:

<Tabs>
<TabItem value="wdio-conf-typescript" label="TypeScript" default>

```typescript title="wdio.conf.ts"
import { WebdriverIOConfig } from '@serenity-js/webdriverio';

export const config: WebdriverIOConfig = {

    // Tala om för WebdriverIO att använda Serenity/JS-ramverket
    framework: '@serenity-js/webdriverio',

    // Serenity/JS-konfiguration
    serenity: {
        // Konfigurera Serenity/JS att använda rätt adapter för din testrunner
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // Registrera Serenity/JS-rapporteringstjänster, även kallade "stage crew"
        crew: [
            // Valfritt, skriv ut testkörningsresultat till standard output
            '@serenity-js/console-reporter',

            // Valfritt, skapa Serenity BDD-rapporter och levande dokumentation (HTML)
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],

            // Valfritt, ta automatiskt skärmdumpar när en interaktion misslyckas
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // Konfigurera din Cucumber-runner
    cucumberOpts: {
        // se Cucumbers konfigurationsalternativ nedan
    },

    // ... eller Jasmine-runner
    jasmineOpts: {
        // se Jasmines konfigurationsalternativ nedan
    },

    // ... eller Mocha-runner
    mochaOpts: {
        // se Mochas konfigurationsalternativ nedan
    },

    runner: 'local',

    // All annan WebdriverIO-konfiguration
};
```

</TabItem>
<TabItem value="wdio-conf-javascript" label="JavaScript">

```typescript title="wdio.conf.js"
export const config = {

    // Tala om för WebdriverIO att använda Serenity/JS-ramverket
    framework: '@serenity-js/webdriverio',

    // Serenity/JS-konfiguration
    serenity: {
        // Konfigurera Serenity/JS att använda rätt adapter för din testrunner
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // Registrera Serenity/JS-rapporteringstjänster, även kallade "stage crew"
        crew: [
            '@serenity-js/console-reporter',
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // Konfigurera din Cucumber-runner
    cucumberOpts: {
        // se Cucumbers konfigurationsalternativ nedan
    },

    // ... eller Jasmine-runner
    jasmineOpts: {
        // se Jasmines konfigurationsalternativ nedan
    },

    // ... eller Mocha-runner
    mochaOpts: {
        // se Mochas konfigurationsalternativ nedan
    },

    runner: 'local',

    // All annan WebdriverIO-konfiguration
};
```

</TabItem>
</Tabs>

Läs mer om:
- [Serenity/JS konfigurationsalternativ för Cucumber](https://serenity-js.org/api/cucumber-adapter/interface/CucumberConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Serenity/JS konfigurationsalternativ för Jasmine](https://serenity-js.org/api/jasmine-adapter/interface/JasmineConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Serenity/JS konfigurationsalternativ för Mocha](https://serenity-js.org/api/mocha-adapter/interface/MochaConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [WebdriverIO:s konfigurationsfil](configurationfile)

### Skapa Serenity BDD-rapporter och levande dokumentation {#producing-serenity-bdd-reports-and-living-documentation}

[Serenity BDD-rapporter och levande dokumentation](https://serenity-bdd.github.io/docs/reporting/the_serenity_reports) genereras av [Serenity BDD CLI](https://github.com/serenity-bdd/serenity-core/tree/main/serenity-cli),
ett Java-program som laddas ned och hanteras av modulen [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io).

För att skapa Serenity BDD-rapporter måste din testsvit:
- ladda ned Serenity BDD CLI genom att anropa `serenity-bdd update`, som cachar CLI-`jar`-filen lokalt
- skapa mellanliggande Serenity BDD-rapporter i `.json`-format genom att registrera [`SerenityBDDReporter`](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io) enligt [konfigurationsinstruktionerna](#configuring-serenityjs)
- anropa Serenity BDD CLI när du vill skapa rapporten, genom att anropa `serenity-bdd run`

Mönstret som används av alla [Serenity/JS-projektmallar](https://serenity-js.org/handbook/project-templates/?pk_campaign=wdio8&pk_source=webdriver.io#webdriverio) bygger
på att använda:
- ett [`postinstall`](https://docs.npmjs.com/cli/v9/using-npm/scripts#life-cycle-operation-order)-NPM-skript för att ladda ned Serenity BDD CLI
- [`npm-failsafe`](https://www.npmjs.com/package/npm-failsafe) för att köra rapporteringsprocessen även om själva testsviten har misslyckats (vilket är precis när du behöver testrapporter som mest...).
- [`rimraf`](https://www.npmjs.com/package/rimraf) som en bekväm metod för att ta bort eventuella testrapporter som finns kvar från föregående körning

```json title="package.json"
{
  "scripts": {
    "postinstall": "serenity-bdd update",
    "clean": "rimraf target",
    "test": "failsafe clean test:execute test:report",
    "test:execute": "wdio wdio.conf.ts",
    "test:report": "serenity-bdd run"
  }
}
```

För att lära dig mer om `SerenityBDDReporter`, se:
- installationsinstruktionerna i [dokumentationen för `@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io),
- konfigurationsexemplen i [API-dokumentationen för `SerenityBDDReporter`](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io),
- [Serenity/JS-exempel på GitHub](https://github.com/serenity-js/serenity-js/tree/main/examples).

### Använda Serenity/JS Screenplay Pattern-API:er {#using-serenityjs-screenplay-pattern-apis}

[Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) är ett innovativt, användarcentrerat tillvägagångssätt för att skriva automatiserade acceptanstester av hög kvalitet. Det styr dig mot en effektiv användning av abstraktionslager,
hjälper dina testscenarier att fånga ditt domänområdes affärsspråk och uppmuntrar goda test- och mjukvaruutvecklingsvanor i ditt team.

När du registrerar `@serenity-js/webdriverio` som ditt WebdriverIO-`framework`
konfigurerar Serenity/JS som standard en [cast](https://serenity-js.org/api/core/class/Cast/?pk_campaign=wdio8&pk_source=webdriver.io) av [aktörer](https://serenity-js.org/api/core/class/Actor/?pk_campaign=wdio8&pk_source=webdriver.io),
där varje aktör kan:
- [`BrowseTheWebWithWebdriverIO`](https://serenity-js.org/api/webdriverio/class/BrowseTheWebWithWebdriverIO/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`TakeNotes.usingAnEmptyNotepad()`](https://serenity-js.org/api/core/class/TakeNotes/?pk_campaign=wdio8&pk_source=webdriver.io)

Detta bör räcka för att hjälpa dig att komma igång med att införa testscenarier som följer Screenplay Pattern, även i en befintlig testsvit, till exempel:

```typescript title="specs/example.spec.ts"
import { actorCalled } from '@serenity-js/core'
import { Navigate, Page } from '@serenity-js/web'
import { Ensure, equals } from '@serenity-js/assertions'

describe('My awesome website', () => {
    it('can have test scenarios that follow the Screenplay Pattern', async () => {
        await actorCalled('Alice').attemptsTo(
            Navigate.to(`https://webdriver.io`),
            Ensure.that(
                Page.current().title(),
                equals(`WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO`)
            ),
        )
    })

    it('can have non-Screenplay scenarios too', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser)
            .toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

För att lära dig mer om Screenplay Pattern, se:
- [The Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Webbtestning med Serenity/JS](https://serenity-js.org/handbook/web-testing/?pk_campaign=wdio8&pk_source=webdriver.io)
- ["BDD in Action, Second Edition"](https://www.manning.com/books/bdd-in-action-second-edition)