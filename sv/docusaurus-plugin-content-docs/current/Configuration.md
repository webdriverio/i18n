---
id: configuration
title: Konfiguration
description: "Slå upp alla konfigurationsalternativ för WebDriver, fristående WebdriverIO och WDIO-testrunnern, inklusive alla testrunner-hooks."
---

Beroende på [installationstypen](/docs/setuptypes) (t.ex. att använda de råa protokollbindningarna, WebdriverIO som fristående paket eller WDIO-testrunnern) finns det olika uppsättningar alternativ för att styra miljön.

## WebDriver-alternativ {#webdriver-options}

Följande alternativ definieras när du använder protokollpaketet [`webdriver`](https://www.npmjs.com/package/webdriver):

### protocol {#protocol}

<Option type="String" default="http">

Protokoll som används vid kommunikation med drivrutinsservern.

</Option>

### hostname {#hostname}

<Option type="String" default="0.0.0.0">

Värd för din drivrutinsserver.

</Option>

### port {#port}

<Option type="Number" default="undefined">

Porten som din drivrutinsserver körs på.

</Option>

### path {#path}

<Option type="String" default="/">

Sökväg till drivrutinsserverns endpoint.

</Option>

### queryParams {#queryparams}

<Option type="Object" default="undefined">

Frågeparametrar som skickas vidare till drivrutinsservern.

</Option>

### user {#user}

<Option type="String" default="undefined">

Ditt användarnamn för molntjänsten (fungerar endast för konton hos [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) eller [TestMu AI](https://www.testmuai.com/)). Om det anges ställer WebdriverIO automatiskt in anslutningsalternativen åt dig. Om du inte använder en molnleverantör kan detta användas för att autentisera mot vilken annan WebDriver-backend som helst.

</Option>

### key {#key}

<Option type="String" default="undefined">

Din åtkomstnyckel eller hemliga nyckel för molntjänsten (fungerar endast för konton hos [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) eller [TestMu AI](https://www.testmuai.com/)). Om den anges ställer WebdriverIO automatiskt in anslutningsalternativen åt dig. Om du inte använder en molnleverantör kan detta användas för att autentisera mot vilken annan WebDriver-backend som helst.

</Option>

### capabilities {#capabilities}

<Option type="Object" default="null">

Definierar de capabilities du vill köra i din WebDriver-session. Se [WebDriver-protokollet](https://w3c.github.io/webdriver/#capabilities) för mer information.

Utöver de WebDriver-baserade capabilities kan du ange webbläsar- och leverantörsspecifika alternativ som möjliggör en djupare konfiguration av fjärrwebbläsaren eller enheten. Dessa dokumenteras i respektive leverantörs dokumentation, t.ex.:

- `goog:chromeOptions`: för [Google Chrome](https://chromedriver.chromium.org/capabilities#h.p_ID_106)
- `moz:firefoxOptions`: för [Mozilla Firefox](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html)
- `ms:edgeOptions`: för [Microsoft Edge](https://docs.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options#using-the-edgeoptions-class)
- `sauce:options`: för [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#desktop-and-mobile-capabilities-sauce-specific--optional)
- `bstack:options`: för [BrowserStack](https://www.browserstack.com/automate/capabilities?tag=selenium-4#)
- `selenoid:options`: för [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)

Ett användbart verktyg är dessutom Sauce Labs [Automated Test Configurator](https://docs.saucelabs.com/basics/platform-configurator/), som hjälper dig att skapa detta objekt genom att klicka ihop dina önskade capabilities.

</Option>
**Exempel:**

```js
{
    browserName: 'chrome', // alternativ: `chrome`, `edge`, `firefox`, `safari`
    browserVersion: '27.0', // webbläsarversion
    platformName: 'Windows 10' // OS-plattform
}
```

Om du kör webb- eller native-tester på mobila enheter skiljer sig `capabilities` från WebDriver-protokollet. Se [Appium-dokumentationen](https://appium.io/docs/en/latest/guides/caps/) för mer information.

### logLevel {#loglevel}

<Option type="String" default="info" values="trace | debug | info | warn | error | silent">

Loggningsnivå.

</Option>

### outputDir {#outputdir}

<Option type="String" default="null">

Katalog där alla loggfiler från testrunnern lagras (inklusive reporter-loggar och `wdio`-loggar). Om den inte anges strömmas alla loggar till `stdout`. Eftersom de flesta reporters är gjorda för att logga till `stdout` rekommenderas det att endast använda detta alternativ för specifika reporters där det är mer rimligt att skriva rapporten till en fil (som till exempel `junit`-reportern).

När du kör i fristående läge är den enda logg som genereras av WebdriverIO `wdio`-loggen.

</Option>

### connectionRetryTimeout {#connectionretrytimeout}

<Option type="Number" default="120000">

Timeout för alla WebDriver-förfrågningar till en drivrutin eller ett grid.

</Option>

### connectionRetryCount {#connectionretrycount}

<Option type="Number" default="3">

Maximalt antal återförsök för förfrågningar till WebDriver-servern. Nätverksfel, HTTP-statuskoder som kan försökas igen och `unknown error` försöks igen. De flesta korrekt formade W3C-fel, som `session not created` eller `timeout`, försöks inte igen.

</Option>

### bidiResponseTimeout {#bidiresponsetimeout}

<Option type="Number" default="180000">

Timeout (i ms) för att ett WebDriver Bidi-kommando ska få ett svar från webbläsaren. Öka detta om du kör kommandon, t.ex. [`execute`](/docs/api/browser/execute), som av goda skäl tar längre tid än standardvärdet att slutföras, annars slutar WebdriverIO vänta innan webbläsaren är klar.

`execute` stoppar också vid sessionens `script`-timeout (30 sekunder som standard, se [`setTimeout`](/docs/api/browser/setTimeout)). För en `script`-timeout som är längre än `bidiResponseTimeout`, öka båda.

</Option>

### bidiConnectTimeout {#bidiconnecttimeout}

<Option type="Number" default="10000">

Timeout (i ms) för att webbläsaren ska acceptera WebDriver Bidi-anslutningen. Därefter fortsätter sessionen med WebDriver Classic, och kommandon som endast stöds av Bidi, som [`mock`](/docs/api/browser/mock), misslyckas. Öka den om en webbläsare som är upptagen vid uppstart, t.ex. flera webbläsare som startar samtidigt på en CI-runner, accepterar anslutningen sent. Samma timeout begränsar kontrollen av WebDriver Bidi-servern i en Appium-webbläsarsession: när servern inte svarar fortsätter sessionen med WebDriver Classic och loggar en varning.

Detta alternativ gäller sessioner i Node.js. I en webbläsare, till exempel med [browser runner](/docs/runner#browser-runner), väntar anslutningen tills den öppnas eller misslyckas.

</Option>

### agent {#agent}

<Option type="Object" default={`{
    http: new http.Agent({ keepAlive: true }),
    https: new https.Agent({ keepAlive: true })
}`}>

Gör det möjligt att använda en anpassad ` http`/`https`/`http2`-[agent](https://www.npmjs.com/package/got#agent) för att göra förfrågningar.

</Option>

### headers {#headers}

<Option type="Object" default={`{}`}>

Ange anpassade `headers` som skickas med i varje WebDriver-förfrågan. Om ditt Selenium Grid kräver Basic-autentisering rekommenderar vi att du skickar med en `Authorization`-header via detta alternativ för att autentisera dina WebDriver-förfrågningar, t.ex.:

```ts wdio.conf.ts
import { Buffer } from 'buffer';
// Läs användarnamn och lösenord från miljövariabler
const username = process.env.SELENIUM_GRID_USERNAME;
const password = process.env.SELENIUM_GRID_PASSWORD;

// Kombinera användarnamn och lösenord med ett kolon som avgränsare
const credentials = `${username}:${password}`;
// Koda inloggningsuppgifterna med Base64
const encodedCredentials = Buffer.from(credentials).toString('base64');

export const config: WebdriverIO.Config = {
    // ...
    headers: {
        Authorization: `Basic ${encodedCredentials}`
    }
    // ...
}
```

</Option>

### transformRequest {#transformrequest}

<Option type="(RequestOptions) => RequestOptions" default="none">

Funktion som fångar upp [HTTP-förfrågningsalternativ](https://github.com/sindresorhus/got#options) innan en WebDriver-förfrågan görs

</Option>

### transformResponse {#transformresponse}

<Option type="(Response, RequestOptions) => Response" default="none">

Funktion som fångar upp HTTP-svarsobjekt efter att ett WebDriver-svar har anlänt. Funktionen får det ursprungliga svarsobjektet som första argument och motsvarande `RequestOptions` som andra argument.

</Option>

### strictSSL {#strictssl}

<Option type="Boolean" default="true">

Huruvida SSL-certifikatet inte behöver vara giltigt.

</Option>

### enableDirectConnect {#enabledirectconnect}

<Option type="Boolean" default="true">

Huruvida [Appiums direktanslutningsfunktion](https://appiumpro.com/editions/86-connecting-directly-to-appium-hosts-in-distributed-environments) ska aktiveras.
Den gör ingenting om svaret inte innehöll rätt nycklar medan flaggan är aktiverad.

</Option>

### cacheDir {#cachedir}

<Option type="String" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

Sökvägen till rotkatalogen för cachen. Denna katalog används för att lagra alla drivrutiner som laddas ner när en session försöker startas.

</Option>

### maskingPatterns {#maskingpatterns}

<Option type="String" default="undefined">

För säkrare loggning kan reguljära uttryck som anges med `maskingPatterns` dölja känslig information i loggen.
 - Strängformatet är ett reguljärt uttryck med eller utan flaggor (t.ex. `/.../i`), kommaseparerat för flera reguljära uttryck.
 - För mer information om maskeringsmönster, se [avsnittet Masking Patterns i WDIO Logger README](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns).

</Option>
**Exempel:**

```js
{
    maskingPatterns: '/--key=([^ ]*)/i,/RESULT (.*)/'
}
```

## WebdriverIO {#webdriverio}

Följande alternativ (inklusive de som listas ovan) kan användas med WebdriverIO i fristående läge:

### automationProtocol {#automationprotocol}

<Option type="String" default="webdriver">

Definiera vilket protokoll du vill använda för din webbläsarautomation. För närvarande stöds endast [`webdriver`](https://www.npmjs.com/package/webdriver), eftersom det är den huvudsakliga webbläsarautomationstekniken som WebdriverIO använder.

Om du vill automatisera webbläsaren med en annan automationsteknik, se till att sätta denna egenskap till en sökväg som pekar på en modul som följer detta gränssnitt:

```ts
import type { Capabilities } from '@wdio/types';
import type { Client, AttachOptions } from 'webdriver';

export default class YourAutomationLibrary {
    /**
     * Startar en automationssession och returnerar en WebdriverIO-[monad](https://github.com/webdriverio/webdriverio/blob/940cd30939864bdbdacb2e94ee6e8ada9b1cc74c/packages/wdio-utils/src/monad.ts)
     * med respektive automationskommandon. Se paketet [webdriver](https://www.npmjs.com/package/webdriver)
     * som referensimplementation
     *
     * @param {Capabilities.RemoteConfig} options WebdriverIO-alternativ
     * @param {Function} hook som gör det möjligt att modifiera klienten innan den returneras från funktionen
     * @param {PropertyDescriptorMap} userPrototype låter användaren lägga till anpassade protokollkommandon
     * @param {Function} customCommandWrapper gör det möjligt att modifiera kommandokörningen
     * @returns en WebdriverIO-kompatibel klientinstans
     */
    static newSession(
        options: Capabilities.RemoteConfig,
        modifier?: (...args: any[]) => any,
        userPrototype?: PropertyDescriptorMap,
        customCommandWrapper?: (...args: any[]) => any
    ): Promise<Client>;

    /**
     * låter användaren ansluta till befintliga sessioner
     * @optional
     */
    static attachToSession(
        options?: AttachOptions,
        modifier?: (...args: any[]) => any, userPrototype?: {},
        commandWrapper?: (...args: any[]) => any
    ): Client;

    /**
     * Ändrar instansens sessions-id och webbläsarens capabilities för den nya sessionen
     * direkt i det medskickade webbläsarobjektet
     *
     * @optional
     * @param   {object} instance  objektet vi får från en ny webbläsarsession.
     * @returns {string}           webbläsarens nya sessions-id
     */
    static reloadSession(
        instance: Client,
        newCapabilities?: WebdriverIO.Capabilitie
    ): Promise<string>;
}
```

</Option>

### baseUrl {#baseurl}

<Option type="String" default="null">

Förkorta anrop till `url`-kommandot genom att ange en bas-URL.
- Om din `url`-parameter börjar med `/` läggs `baseUrl` till i början (förutom `baseUrl`-sökvägen, om den har en).
- Om din `url`-parameter börjar utan schema eller `/` (som `some/path`) läggs hela `baseUrl` till direkt i början.

</Option>

### waitforTimeout {#waitfortimeout}

<Option type="Number" default="5000">

Standardtimeout för alla `waitFor*`-kommandon. (Observera det gemena `f` i alternativets namn.) Denna timeout påverkar __endast__ kommandon som börjar med `waitFor*` och deras standardväntetid.

För att öka timeouten för ett _test_, se ramverkets dokumentation.

</Option>

### waitforInterval {#waitforinterval}

<Option type="Number" default="100">

Standardintervall för alla `waitFor*`-kommandon för att kontrollera om ett förväntat tillstånd (t.ex. synlighet) har ändrats.

</Option>

### strictSelectors {#strictselectors}

<Option type="Boolean" default="true">

Gör att kommandot [`$`](/docs/api/browser/$) kastar ett `StrictSelectorError` när den angivna selektorn matchar mer än ett element, i stället för att tyst använda den första träffen. `$$` påverkas inte.

Du kan välja bort detta för en enskild fråga genom att skicka `{ strict: false }` som andra argument, t.ex. `$('button', { strict: false })`.

Se guiden [Selektorer](/docs/selectors#strict-mode) för mer information.

</Option>

### maxSpyCollectedBodySize {#maxspycollectedbodysize}

<Option type="Number" default="10485760 (10MB)">

Maximal storlek (i byte) på svarskroppen som kan returneras när kommandot [`mock`](/docs/api/browser/mock) används. Använd `0` för att inaktivera insamling av data från den spionerade nyttolasten.

</Option>

### region {#region}

<Option type="String" default="us" values="us | eu | us-west-1 | eu-central-1 | us-east-4 | asia-south-2 | staging">

Om du kör på Sauce Labs kan du välja att köra tester i olika datacenter.
Använd de korta regionbeteckningarna `us` (standard, motsvarar `us-west-1`) eller `eu` (motsvarar `eu-central-1`), eller de fullständiga regionnamnen direkt.

__Obs:__ Detta har endast effekt om du anger alternativen `user` och `key` som är kopplade till ditt Sauce Labs-konto.

</Option>
*(endast för vm och/eller em/simulatorer, förutom `us-east-4` och `asia-south-2` som endast har riktiga enheter)*

## Testrunner-alternativ {#testrunner-options}

Följande alternativ (inklusive de som listas ovan) är endast definierade för att köra WebdriverIO med WDIO-testrunnern:

### specs {#specs}

<Option type="(String | String[])[]" default="[]">

Definiera specs för testkörning. Du kan antingen ange ett glob-mönster för att matcha flera filer samtidigt eller omsluta ett glob-mönster eller en uppsättning sökvägar i en array för att köra dem i en och samma worker-process. Alla sökvägar tolkas som relativa till konfigurationsfilens sökväg.

</Option>

### exclude {#exclude}

<Option type="String[]" default="[]">

Exkludera specs från testkörningen. Alla sökvägar tolkas som relativa till konfigurationsfilens sökväg.

</Option>

### suites {#suites}

<Option type="Object" default={`{}`}>

Ett objekt som beskriver olika sviter, som du sedan kan ange med alternativet `--suite` i `wdio`-CLI:t.

</Option>

### capabilities {#capabilities-1}

<Option type="Object|Object[]" default={`[{ 'wdio:maxInstances': 5, browserName: 'firefox' }]`}>

Samma som avsnittet `capabilities` som beskrivs ovan, men med möjligheten att ange antingen ett [multi-remote](/docs/multiremote)-objekt eller flera WebDriver-sessioner i en array för parallell körning.

Du kan använda samma leverantörs- och webbläsarspecifika capabilities som definieras [ovan](/docs/configuration#capabilities).

</Option>

### maxInstances {#maxinstances}

<Option type="Number" default="100">

Maximalt totalt antal parallellt körande workers.

__Obs:__ det kan vara ett så högt tal som `100` när testerna körs hos externa leverantörer, som på Sauce Labs maskiner. Där körs testerna inte på en enda maskin, utan på flera virtuella maskiner. Om testerna ska köras på en lokal utvecklingsmaskin, använd ett mer rimligt tal, som `3`, `4` eller `5`. I grund och botten är detta antalet webbläsare som startas samtidigt och kör dina tester parallellt, så det beror på hur mycket RAM din maskin har och hur många andra appar som körs på den.

Du kan också ange `maxInstances` i dina capability-objekt med capabilityn `wdio:maxInstances`. Detta begränsar antalet parallella sessioner för just den capabilityn.

</Option>

### maxInstancesPerCapability {#maxinstancespercapability}

<Option type="Number" default="100">

Maximalt totalt antal parallellt körande workers per capability.

</Option>

### injectGlobals {#injectglobals}

<Option type="Boolean" default="true">

Infogar WebdriverIO:s globala variabler (t.ex. `browser`, `$` och `$$`) i den globala miljön.
Om du sätter det till `false` bör du importera från `@wdio/globals`, t.ex.:

```ts
import { browser, $, $$, expect } from '@wdio/globals'
```

Obs: WebdriverIO hanterar inte infogning av globala variabler som är specifika för testramverket.

</Option>

### bail {#bail}

<Option type="Number" default="0 (don't bail; run all tests)">

Om du vill att din testkörning ska stoppas efter ett visst antal misslyckade tester, använd `bail`.
(Standardvärdet är `0`, vilket kör alla tester oavsett.) **Obs:** Ett test i detta sammanhang är alla tester i en enskild spec-fil (när Mocha eller Jasmine används) eller alla steg i en feature-fil (när Cucumber används). Om du vill styra bail-beteendet inom tester i en enskild testfil, ta en titt på de tillgängliga [ramverks](frameworks)-alternativen.

</Option>

### globalTimeout {#globaltimeout}

<Option type="Number" default="0 (no limit)">

Maximal tid i millisekunder som testkörningen får ta. Tiden räknas från det ögonblick då den första spec-filen startar, så `onPrepare` och drivrutinsuppsättningen räknas inte in.

När tiden är slut startar WebdriverIO inga fler spec-filer, avslutar WebDriver-sessionerna för de som körs, stoppar deras workers, kör `onComplete`-hooks och avslutar med kod `1`. Spec-filer som stoppades rapporteras som misslyckade och försöks inte igen. Sätt värdet några minuter under timeouten för ditt CI-jobb, så att reporters som genererar sin rapport i `onComplete`, t.ex. Allure-reportern, fortfarande hinner skriva den innan CI-jobbet avbryts. Det ignoreras i watch-läge.

En worker som stoppas får 5 sekunder på sig att slutföra sina hooks och reporters. En spec-fil som väntar på webbläsaren misslyckas vid sitt nästa kommando och rapporterar det felet. En spec-fil som inte väntar på webbläsaren, t.ex. under en lång `browser.pause()`, avbryts som med `Ctrl+C`, och dess reporters kanske inte har skrivit någon rapport för den. Att stoppa körningen kan ta upp till 15 sekunder, så lämna utrymme även för det.

Med ett ramverk som själv kör spec-filerna, t.ex. `vitest`, avbryter WebdriverIO ramverkets körning när tiden är slut. Tester som inte har slutförts rapporteras inte som misslyckade, men körningen avslutas ändå med kod `1`.

```ts
export const config: WebdriverIO.Config = {
    // ...
    // CI-jobbet avbryts efter 60 minuter, lämna 5 minuter för rapportering
    globalTimeout: 55 * 60 * 1000,
}
```

Du kan också ange det på kommandoraden: `npx wdio run wdio.conf.ts --globalTimeout 3300000`.

</Option>

### specFileRetries {#specfileretries}

<Option type="Number" default="0">

Antalet gånger en hel spec-fil ska försökas igen när den misslyckas som helhet.

</Option>

### specFileRetriesDelay {#specfileretriesdelay}

<Option type="Number" default="0">

Fördröjning i sekunder mellan återförsöken för spec-filen

</Option>

### specFileRetriesDeferred {#specfileretriesdeferred}

<Option type="Boolean" default="true">

Huruvida spec-filer som ska försökas igen ska köras omedelbart eller skjutas upp till slutet av kön.

</Option>

### groupLogsByTestSpec {#grouplogsbytestspec}

<Option type="Boolean" default="false">

Välj vy för loggutdata.

Om det sätts till `false` skrivs loggar från olika testfiler ut i realtid. Observera att detta kan leda till att loggutdata från olika filer blandas när de körs parallellt.

Om det sätts till `true` grupperas loggutdata per test-spec och skrivs endast ut när test-specen är klar.

Som standard är det satt till `false` så att loggar skrivs ut i realtid.

</Option>

### autoAssertOnTestEnd {#autoassertontestend}

<Option type="Boolean" default="true">

Styr om WebdriverIO automatiskt utvärderar alla mjuka assertions i slutet av varje test. När det är satt till `true` kontrolleras alla ackumulerade mjuka assertions automatiskt och gör att testet misslyckas om någon assertion misslyckades. När det är satt till `false` måste du anropa `expect.assertSoftFailures()` för att kontrollera mjuka assertions.

</Option>

### services {#services}

<Option type="String[]|Object[]" default="[]">

Tjänster tar över en specifik uppgift som du inte vill ta hand om själv. De förbättrar din testuppsättning med nästan ingen ansträngning.

</Option>

### snapshots {#snapshots}

<Option type="(String | [String, Object] | Object)[]" default="[]">

Selektor-providers som `wdio session` använder för att bygga elementselektorer. Testrunnern läser inte detta alternativ. Providerns kandidater rangordnas före de inbyggda. En post är något av följande:

- en filsökväg, relativ till konfigurationsfilen, t.ex. `'./selectors/e2e.mjs'`;
- ett paketnamn, som laddar `<package>/selector-provider`, eller paketets standardexport när det inte har någon sådan export. Ett enkelt namn som `'e2e-tools'` provar först `@wdio/e2e-tools-service/selector-provider` och `wdio-e2e-tools-service/selector-provider`;
- en `[path, options]`-tupel, t.ex. `['./selectors/e2e.mjs', { attribute: 'data-e2e' }]`. En standardexport som är en funktion anropas med alternativen och returnerar en provider eller en array av providers;
- ett inline provider-objekt, `{ name, attributes?, candidates?, locator? }`.

[`services`](#services) kontrolleras också efter en `<package>/selector-provider`-export och hoppas över när de inte har någon.

`candidates` och `locator` körs på sidan, så de måste vara självständiga: inga closures över yttre variabler och inga importer. Generatormetoder och metoder med beräknade namn avvisas när sessionen öppnas. En `candidates`-funktion får returnera ett promise; ett som tar längre tid än 2 sekunder bidrar inte med några kandidater.

En `name:arg`-selektor löses upp via providerns `locator` genom `custom$`, så endast en provider med en `locator` accepterar den formen. Varje annan selektor som en `candidates`-funktion returnerar måste vara CSS som matchar exakt ett element; sidan kontrollerar det med `querySelectorAll`, så WebdriverIO-selektorer som `aria/Save` eller XPath tas bort. Returnera dem i stället via `name:arg` och en `locator`. Providernamn måste vara unika över `snapshots`, `services` och `--selector-provider`.

```js
snapshots: [
    'e2e-tools',
    ['./selectors/ui5.mjs', { attribute: 'data-ui5' }],
    { name: 'e2e', attributes: ['data-e2e'] }
]
```

</Option>

### framework {#framework}

<Option type="String" default="mocha" values="mocha | jasmine | cucumber | vitest">

Definierar vilket testramverk som ska användas av WDIO-testrunnern.

</Option>

### mochaOpts, jasmineOpts and cucumberOpts {#mochaopts-jasmineopts-and-cucumberopts}

<Option type="Object" default={`{ timeout: 10000 }`}>

Specifika ramverksrelaterade alternativ. Se dokumentationen för ramverksadaptern för vilka alternativ som finns tillgängliga. Läs mer om detta i [Ramverk](frameworks). Med Vitest är nyckeln [`vitestOpts`](./VitestFramework.md#configuration).

</Option>

### cucumberFeaturesWithLineNumbers {#cucumberfeatureswithlinenumbers}

<Option type="String[]" default="[]">

Lista över cucumber-features med radnummer (när [cucumber-ramverket används](./Frameworks.md#using-cucumber)).

</Option>

### reporters {#reporters}

<Option type="String[]|Object[]" default="[]">

Lista över reporters som ska användas. En reporter kan vara antingen en sträng eller en array av
`['reporterName', { /* reporter options */}]` där det första elementet är en sträng med reporterns namn och det andra elementet ett objekt med reporteralternativ.

</Option>
Exempel:

```js
reporters: [
    'dot',
    'spec'
    ['junit', {
        outputDir: `${__dirname}/reports`,
        otherOption: 'foobar'
    }]
]
```

### reporterSyncInterval {#reportersyncinterval}

<Option type="Number" default="100 (ms)">

Bestämmer med vilket intervall reporters ska kontrollera om de är synkroniserade om de rapporterar sina loggar asynkront (t.ex. om loggar strömmas till en tredjepartsleverantör).

</Option>

### reporterSyncTimeout {#reportersynctimeout}

<Option type="Number" default="5000 (ms)">

Bestämmer den maximala tid som reporters har på sig att slutföra uppladdningen av alla sina loggar innan ett fel kastas av testrunnern.

</Option>

### execArgv {#execargv}

<Option type="String[]" default="null">

Node-argument som ska anges när barnprocesser startas.

</Option>

### cpuProf {#cpuprof}

<Option type="Boolean" default="false">

Aktivera CPU-profilering för worker-processen. Profilen genereras automatiskt när worker-processen avslutas.

</Option>

### heapProf {#heapprof}

<Option type="Boolean" default="false">

Aktivera heap-profilering för worker-processen. Ögonblicksbilden genereras automatiskt när worker-processen avslutas (använder en samplande heap-profilerare).

</Option>

### profileOutputDir {#profileoutputdir}

<Option type="String" default="./profiles">

Katalog där CPU-profiler (`.cpuprofile`) och heap-profiler (`.heapprofile`) sparas.

</Option>

### filesToWatch {#filestowatch}

<Option type="String[]" default="[]">

En lista med strängmönster med glob-stöd som talar om för testrunnern att även bevaka andra filer, t.ex. applikationsfiler, när den körs med flaggan `--watch`. Som standard bevakar testrunnern redan alla spec-filer.

</Option>

### updateSnapshots {#updatesnapshots}

<Option type="'new' | 'all' | 'none'" default="'none' when the CI environment variable is nonempty, otherwise 'new'">

Detta alternativ styr hur assertions hanterar saknade eller ändrade snapshots, inklusive inline-snapshots.

- `'new'` lägger till saknade snapshots. En avvikelse från en befintlig snapshot gör att assertionen misslyckas.
- `'all'` lägger till saknade snapshots och uppdaterar avvikelser.
- `'none'` lämnar snapshots oförändrade. En saknad eller avvikande snapshot gör att assertionen misslyckas.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    updateSnapshots: 'none'
}
```

För att avsiktligt uppdatera snapshots, kör `wdio run wdio.conf.ts --updateSnapshots all` (eller `-s all`). Att ange `-s` utan värde väljer `'all'`.

</Option>

### resolveSnapshotPath {#resolvesnapshotpath}

<Option type="(testPath: string, snapExtension: string) => string" default="stores snapshot files in __snapshots__ directory next to test file">

Åsidosätter standardsökvägen för snapshots. Till exempel för att lagra snapshots bredvid testfilerna.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    resolveSnapshotPath: (testPath, snapExtension) => testPath + snapExtension,
}
```

</Option>

### tsConfigPath {#tsconfigpath}

<Option type="String" default="null">

WDIO använder `tsx` för att kompilera TypeScript-filer. Din TSConfig identifieras automatiskt från den aktuella arbetskatalogen, men du kan ange en anpassad sökväg här eller genom att sätta miljövariabeln TSX_TSCONFIG_PATH.

Se `tsx`-dokumentationen: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path

</Option>

### displayServerEnabled {#displayserverenabled}

<Option type="Boolean" default="true">

Starta en virtuell skärm för körningen på Linux när varken `DISPLAY` eller `WAYLAND_DISPLAY` är satt. Sätt till `false` när du kör headless eller endast på en molntjänst eller ett fjärr-grid. Det styr endast om en skärmserver startas: när endast `WAYLAND_DISPLAY` är satt sätter testrunnern ändå `XDG_SESSION_TYPE`, `GDK_BACKEND` och `ELECTRON_OZONE_PLATFORM_HINT` till `wayland` för körningen. Se [Headless & skärmservrar](/docs/headless-and-display-servers).

</Option>

### displayServer {#displayserver}

<Option type="String" default="auto" values="auto | wayland | xvfb">

Vilken skärmserver som ska startas. `auto` provar Weston och faller tillbaka på Xvfb när Weston saknas eller inte kan startas. `wayland` och `xvfb` provar endast den servern.

</Option>

### displayServerAutoInstall {#displayserverautoinstall}

<Option type="Boolean" default="false">

Installera en saknad skärmserver med systemets pakethanterare när ingen installerad startar.

</Option>

### displayServerAutoInstallMode {#displayserverautoinstallmode}

<Option type="String" default="sudo" values="root | sudo">

Hur den inbyggda installationen körs: `root` installerar endast när den körs som root, `sudo` använder icke-interaktiv `sudo -n` när den inte körs som root, eller installerar utan det när `sudo` inte är installerat.

</Option>

### displayServerAutoInstallCommand {#displayserverautoinstallcommand}

<Option type="String | String[]">

Ett kommando som körs i stället för den inbyggda installationen, som det är och utan `sudo`. Det körs endast med `displayServerAutoInstall: true`. En sträng körs i ett skal, en array körs utan. Med `auto` körs det först för Weston, och igen för Xvfb endast om Weston fortfarande inte är tillgängligt eller inte kan startas, och Xvfb fortfarande saknas. Sätt `displayServer` till den server som kommandot installerar för att hoppa över försöket med den andra servern.

</Option>

### displayServerWidth {#displayserverwidth}

<Option type="Number" default="1920">

Skärmbredd för den virtuella skärmen i pixlar.

</Option>

### displayServerHeight {#displayserverheight}

<Option type="Number" default="1080">

Skärmhöjd för den virtuella skärmen i pixlar.

</Option>

### displayServerDepth {#displayserverdepth}

<Option type="Number" default="24">

Färgdjup för den virtuella skärmen. Endast Xvfb.

</Option>

## Hooks {#hooks}

WDIO-testrunnern låter dig ställa in hooks som triggas vid specifika tidpunkter i testets livscykel. Detta möjliggör anpassade åtgärder (t.ex. att ta en skärmdump om ett test misslyckas).

Varje hook har som parameter specifik information om livscykeln (t.ex. information om testsviten eller testet). Läs mer om alla hook-egenskaper i [vår exempelkonfiguration](https://github.com/webdriverio/webdriverio/blob/master/examples/wdio.conf.js#L183-L326).

**Obs:** Vissa hooks (`onPrepare`, `onWorkerStart`, `onWorkerEnd` och `onComplete`) körs i en annan process och kan därför inte dela någon global data med de andra hooks som finns i worker-processen.

**Fel som inget test rapporterar:** med Jasmine och Cucumber gör ett promise som avvisas när inget test eller steg körs, innan workern avslutas (till exempel ett kommando utan `await` i den sista `afterEach`-hooken, eller i `after`-hooken), att körningen misslyckas, och workern loggar det som `Unhandled promise rejection that no test reports`. Workern fortsätter, så reporters skriver fortfarande sina rapporter. Om en hook väntar på det promiset avslutas workern 60 sekunder efter sin senaste aktivitet, också med sina rapporter. Ett fel som kastas när inget test eller steg körs (till exempel i en timer) efter att testerna har startat avslutar workern omedelbart, med sina rapporter. När workern avslutas på detta sätt körs inte de hooks som ännu inte har körts (till exempel `after` eller `afterSession`). Innan testerna startar (i hooks `beforeSession` och `before`, eller medan sessionen startar) avslutar ett kastat fel workern omedelbart utan rapporter, eftersom inget test har körts än, och ett promise som avvisas följer reglerna ovan. Medan Mocha-testerna körs hanterar Mocha dessa fel själv: den ignorerar en ohanterad avvisning, och ett fel som kastas efter körningen avslutar workern. Browser runnern (`runner: 'browser'`) använder inte dessa regler.

### onPrepare {#onprepare}

Körs en gång innan alla workers startas.

Parametrar:

- `config` (`object`): WebdriverIO-konfigurationsobjekt
- `param` (`object[]`): lista med capability-detaljer

### onWorkerStart {#onworkerstart}

Körs innan en worker-process skapas och kan användas för att initiera en specifik tjänst för den workern samt för att modifiera körmiljöer asynkront.

Parametrar:

- `cid` (`string`): capability-id (t.ex. 0-0)
- `caps` (`object`): innehåller capabilities för sessionen som kommer att skapas i workern
- `specs` (`string[]`): specs som ska köras i worker-processen
- `args` (`object`): objekt som slås samman med huvudkonfigurationen när workern har initierats
- `execArgv` (`string[]`): lista med strängargument som skickas till worker-processen

### onWorkerEnd {#onworkerend}

Körs precis efter att en worker-process har avslutats.

Parametrar:

- `cid` (`string`): capability-id (t.ex. 0-0)
- `exitCode` (`number`): 0 - lyckades, 1 - misslyckades. En worker som avslutades av en signal rapporterar i stället `128` + signalnumret, t.ex. `139` för en `SIGSEGV`
- `specs` (`string[]`): specs som ska köras i worker-processen
- `retries` (`number`): antal återförsök på spec-nivå som används enligt definitionen i [_"Lägg till återförsök per spec-fil"_](./Retry.md#add-retries-on-a-per-specfile-basis)
- `signal` (`string`): signalen som avslutade workern, t.ex. `SIGSEGV`, eller `null` om den avslutades av sig själv

### beforeSession {#beforesession}

Körs precis innan webdriver-sessionen och testramverket initieras. Den låter dig manipulera konfigurationer beroende på capability eller spec.

Parametrar:

- `config` (`object`): WebdriverIO-konfigurationsobjekt
- `caps` (`object`): innehåller capabilities för sessionen som kommer att skapas i workern
- `specs` (`string[]`): specs som ska köras i worker-processen

### before {#before}

Körs innan testkörningen börjar. Vid denna tidpunkt har du tillgång till alla globala variabler som `browser`. Det är det perfekta stället att definiera anpassade kommandon.

Parametrar:

- `caps` (`object`): innehåller capabilities för sessionen som kommer att skapas i workern
- `specs` (`string[]`): specs som ska köras i worker-processen
- `browser` (`object`): instans av den skapade webbläsar-/enhetssessionen

### beforeSuite {#beforesuite}

Hook som körs innan sviten startar (endast i Mocha/Jasmine)

Parametrar:

- `suite` (`object`): svitdetaljer

### beforeHook {#beforehook}

Hook som körs *innan* en hook i sviten startar (t.ex. körs innan beforeEach anropas i Mocha)

Parametrar:

- `test` (`object`): testdetaljer
- `context` (`object`): testkontext (representerar World-objektet i Cucumber)

### afterHook {#afterhook}

Hook som körs *efter* att en hook i sviten har avslutats (t.ex. körs efter att afterEach har anropats i Mocha)

Parametrar:

- `test` (`object`): testdetaljer
- `context` (`object`): testkontext (representerar World-objektet i Cucumber)
- `result` (`object`): hook-resultat (innehåller egenskaperna `error`, `result`, `duration`, `passed`, `retries`)

### beforeTest {#beforetest}

Funktion som körs före ett test (endast i Mocha, Jasmine och Vitest).

Parametrar:

- `test` (`object`): testdetaljer
- `context` (`object`): scope-objekt som testet kördes med

I Mocha och Jasmine gör ett kastat [`SevereServiceError`](./CustomServices.md#service-error-handling) i denna hook att testet misslyckas: dess kropp körs inte, medan `afterTest` fortfarande anropas med felet.

### beforeCommand {#beforecommand}

Körs innan ett WebdriverIO-kommando utförs. För ett elementkommando körs den innan WebdriverIO väntar på elementet (se [Automatisk väntan](./AutoWait.md)).

Parametrar:

- `commandName` (`string`): kommandonamn
- `args` (`*`): argument som kommandot skulle ta emot

### afterCommand {#aftercommand}

Körs efter att ett WebdriverIO-kommando har utförts. För ett elementkommando körs den efter väntan på elementet. När WebdriverIO försöker ett elementkommando igen (till exempel efter ett inaktuellt element) får hooken resultatet eller felet från det sista försöket.

Parametrar:

- `commandName` (`string`): kommandonamn
- `args` (`*`): argument som kommandot skulle ta emot
- `result` (`*`): kommandots resultat
- `error` (`Error`): felobjekt om sådant finns

### afterTest {#aftertest}

Funktion som körs efter att ett test (i Mocha, Jasmine och Vitest) har avslutats. Den körs också efter att ett test har fått timeout. Med Mocha startar nästa test efter att denna hook har avslutats (Mocha väntar på den i upp till ytterligare en timeout för testet, se [Timeouts](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)).

Parametrar:

- `test` (`object`): testdetaljer
- `context` (`object`): scope-objekt som testet kördes med
- `result.error` (`Error`): felobjekt om testet misslyckas, annars `undefined`
- `result.result` (`Any`): returobjekt från testfunktionen
- `result.duration` (`Number`): testets varaktighet
- `result.passed` (`Boolean`): true om testet har lyckats, annars false
- `result.retries` (`Object`): information om återförsök för enskilda tester enligt definitionen för [Mocha och Jasmine](./Retry.md#rerun-single-tests-in-jasmine-or-mocha) samt [Cucumber](./Retry.md#rerunning-in-cucumber), t.ex. `{ attempts: 0, limit: 0 }`, se
- `result` (`object`): hook-resultat (innehåller egenskaperna `error`, `result`, `duration`, `passed`, `retries`)

I Mocha och Jasmine gör ett kastat [`SevereServiceError`](./CustomServices.md#service-error-handling) i denna hook att ett test som har lyckats misslyckas, t.ex. om webbläsaren loggade fel under testet. Ett test som redan har misslyckats behåller sitt eget fel, och ett överhoppat test förblir överhoppat. Alla `afterTest`-hooks anropas innan testet markeras som misslyckat, så de får fortfarande `result.passed` som `true`.

### afterSuite {#aftersuite}

Hook som körs efter att sviten har avslutats (endast i Mocha/Jasmine)

Parametrar:

- `suite` (`object`): svitdetaljer

### after {#after}

Körs efter att alla tester är klara. Du har fortfarande tillgång till alla globala variabler från testet.

Parametrar:

- `result` (`number`): 0 - testet lyckades, 1 - testet misslyckades
- `caps` (`object`): innehåller capabilities för sessionen som kommer att skapas i workern
- `specs` (`string[]`): specs som ska köras i worker-processen

### afterSession {#aftersession}

Körs direkt efter att webdriver-sessionen har avslutats.

Parametrar:

- `config` (`object`): WebdriverIO-konfigurationsobjekt
- `caps` (`object`): innehåller capabilities för sessionen som kommer att skapas i workern
- `specs` (`string[]`): specs som ska köras i worker-processen

### onComplete {#oncomplete}

Körs efter att alla workers har stängts ner och processen är på väg att avslutas. Ett fel som kastas i onComplete-hooken leder till att testkörningen misslyckas.

Parametrar:

- `exitCode` (`number`): 0 - lyckades, 1 - misslyckades
- `config` (`object`): WebdriverIO-konfigurationsobjekt
- `caps` (`object`): innehåller capabilities för sessionen som kommer att skapas i workern
- `result` (`object`): resultatobjekt som innehåller testresultat

### onReload {#onreload}

Körs när en uppdatering sker.

Parametrar:

- `oldSessionId` (`string`): sessions-id för den gamla sessionen
- `newSessionId` (`string`): sessions-id för den nya sessionen

### beforeFeature {#beforefeature}

Körs före en Cucumber-feature.

Parametrar:

- `uri` (`string`): sökväg till feature-filen
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): Cucumber feature-objekt

### afterFeature {#afterfeature}

Körs efter en Cucumber-feature.

Parametrar:

- `uri` (`string`): sökväg till feature-filen
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): Cucumber feature-objekt

### beforeScenario {#beforescenario}

Körs före ett Cucumber-scenario.

Parametrar:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): world-objekt som innehåller information om pickle och teststeg
- `context` (`object`): Cucumber World-objekt

### afterScenario {#afterscenario}

Körs efter ett Cucumber-scenario.

Parametrar:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): world-objekt som innehåller information om pickle och teststeg
- `result` (`object`): resultatobjekt som innehåller scenarioresultat
- `result.passed` (`boolean`): true om scenariot har lyckats
- `result.error` (`string`): felstack om scenariot misslyckades
- `result.duration` (`number`): scenariots varaktighet i millisekunder
- `context` (`object`): Cucumber World-objekt

### beforeStep {#beforestep}

Körs före ett Cucumber-steg.

Parametrar:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): Cucumber steg-objekt
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): Cucumber scenario-objekt
- `context` (`object`): Cucumber World-objekt

### afterStep {#afterstep}

Körs efter ett Cucumber-steg.

Parametrar:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): Cucumber steg-objekt
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): Cucumber scenario-objekt
- `result`: (`object`): resultatobjekt som innehåller stegresultat
- `result.passed` (`boolean`): true om scenariot har lyckats
- `result.error` (`string`): felstack om scenariot misslyckades
- `result.duration` (`number`): scenariots varaktighet i millisekunder
- `context` (`object`): Cucumber World-objekt

### beforeAssertion {#beforeassertion}

Hook som körs innan en WebdriverIO-assertion sker.

Parametrar:

- `params`: information om assertionen
- `params.matcherName` (`string`): namnet på matchern som testet anropade (t.ex. `toHaveTitle`). För ett alias är det aliasets namn (t.ex. `toBeExisting`, inte `toExist`).
- `params.expectedValue`: värde som skickas till matchern
- `params.options`: alternativ för assertionen

### afterAssertion {#afterassertion}

Hook som körs efter att en WebdriverIO-assertion har skett.

Parametrar:

- `params`: information om assertionen
- `params.matcherName` (`string`): namnet på matchern som testet anropade (t.ex. `toHaveTitle`). För ett alias är det aliasets namn (t.ex. `toBeExisting`, inte `toExist`).
- `params.expectedValue`: värde som skickas till matchern
- `params.options`: alternativ för assertionen
- `params.result` (`object`): matcherns resultat, med `pass` (`boolean`) och `message()`. `pass` är `true` när värdet matchar det förväntade värdet, även med `.not`: med `.not` lyckas assertionen när `pass` är `false`.