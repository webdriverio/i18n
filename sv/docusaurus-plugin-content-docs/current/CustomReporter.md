---
id: customreporter
title: Anpassad rapportör
description: "Bygg en anpassad rapportör för WDIO-testköraren ovanpå @wdio/reporter, hantera körarens händelser och publicera den på NPM."
---

Du kan skriva en egen anpassad rapportör för WDIO-testköraren, skräddarsydd efter dina behov. Och det är enkelt!

Allt du behöver göra är att skapa en nodmodul som ärver från paketet `@wdio/reporter`, så att den kan ta emot meddelanden från testet.

Grundstrukturen bör se ut så här:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    constructor(options) {
        /*
         * låt rapportören skriva till utdataströmmen som standard
         */
        options = Object.assign(options, { stdout: true })
        super(options)
    }

    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

För att använda rapportören behöver du bara tilldela den till egenskapen `reporter` i din konfiguration.


Din `wdio.conf.js`-fil bör se ut så här:

```js
import CustomReporter from './reporter/my.custom.reporter'

export const config = {
    // ...
    reporters: [
        /**
         * använd importerad rapportörklass
         */
        [CustomReporter, {
            someOption: 'foobar'
        }],
        /**
         * använd absolut sökväg till rapportören
         */
        ['/path/to/reporter.js', {
            someOption: 'foobar'
        }]
    ],
    // ...
}
```

Du kan också publicera rapportören på NPM så att alla kan använda den. Namnge paketet som andra rapportörer, `wdio-<reportername>-reporter`, och tagga det med nyckelord som `wdio` eller `wdio-reporter`.

## Händelsehanterare {#event-handler}

Du kan registrera en händelsehanterare för flera händelser som utlöses under testningen. Alla följande hanterare tar emot payloads med användbar information om aktuellt tillstånd och förlopp.

Strukturen på dessa payload-objekt beror på händelsen och är enhetlig över ramverken (Mocha, Jasmine, Cucumber och Vitest). När du har implementerat en anpassad rapportör bör den fungera för alla ramverk.

Följande lista innehåller alla möjliga metoder som du kan lägga till i din rapportörklass:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onRunnerStart() {}
    onBeforeCommand() {}
    onAfterCommand() {}
    onSuiteStart() {}
    onHookStart() {}
    onHookEnd() {}
    onTestStart() {}
    onTestPass() {}
    onTestFail() {}
    onTestRetry() {}
    onTestSkip() {}
    onTestPending() {}
    onTestEnd() {}
    onContextEnd() {} // experimentell, se "Rapportörer och parallella tester"
    onSuiteRetry() {}
    onUnitStart() {} // experimentell, se enhets-API:t
    onUnitRetry() {} // experimentell, se enhets-API:t
    onUnitEnd() {} // experimentell, se enhets-API:t
    onSuiteEnd() {}
    onRunnerEnd() {}
}
```

Metodnamnen är ganska självförklarande.

Efter `onTestPass`, `onTestFail`, `onTestSkip` eller `onTestPending` anropar varje ramverk `onTestEnd` för samma test: även Cucumber, för varje steg (eller varje scenario med `scenarioLevelReporter`). När ett test körs om avslutas dess misslyckade försök med `onTestRetry` och får ingen `onTestEnd`. Med Cucumber på stegnivå körs scenariot om: steget som misslyckas får `onTestRetry` i stället för `onTestFail`, varje steg i det misslyckade försöket avslutas med `onTestEnd` som vanligt, och `onSuiteRetry` startar nästa försök och tar bort stegen från det misslyckade försöket ur `this.counts` (`this.counts.hooks` behåller hooks från varje försök, som vid en omkörning i Mocha). `onSuiteRetry` ser den nya `suite.retries` samt testerna och hooks från det misslyckade försöket; basklassen rensar dem efteråt. Avsluta ditt arbete för ett test i `onTestEnd`, inte i resultatmetoderna. En Cucumber-`BeforeAll` eller `AfterAll` körs en gång, utanför alla scenarier: den kommer som `onHookStart` när den startar och `onHookEnd` när den slutar (med `error` när den misslyckas), under feature-sviten, med `hookKind` `beforeAll` / `afterAll` och `hookSuiteUid` satt till featurens uid. Även en som lyckas kommer, så att kommandona och loggarna i dess kropp tillhör den. WebdriverIO:s egna hooks `beforeFeature` / `afterFeature` skickar ingen hook-händelse.

För att skriva ut något vid en viss händelse använder du metoden `this.write(...)`, som tillhandahålls av föräldraklassen `WDIOReporter`. Den strömmar antingen innehållet till `stdout` eller till en loggfil (beroende på rapportörens inställningar).

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

Observera att du inte på något sätt kan skjuta upp testkörningen.

Alla händelsehanterare bör köra synkrona rutiner (annars råkar du ut för kapplöpningsproblem).

Titta gärna i [exempelavsnittet](https://github.com/webdriverio/webdriverio/tree/main/examples/wdio), där du hittar ett exempel på en anpassad rapportör som skriver ut händelsenamnet för varje händelse.

Om du har implementerat en anpassad rapportör som kan vara användbar för gemenskapen, tveka inte att skapa en Pull Request så att vi kan göra rapportören tillgänglig för allmänheten!

Om du kör WDIO-testköraren via gränssnittet `Launcher` kan du inte heller använda en anpassad rapportör som funktion på följande sätt:

```js
import Launcher from '@wdio/cli'

import CustomReporter from './reporter/my.custom.reporter'

const launcher = new Launcher('/path/to/config.file.js', {
    // detta fungerar INTE, eftersom CustomReporter inte är serialiserbar
    reporters: ['dot', CustomReporter]
})
```

## Rapportörer och parallella tester {#reporters-and-parallel-tests}

Med [parallella tester i en spec-fil](./ParallelTests.md) överlappar testerna i en spec-fil: `onTestStart` för ett test kan komma före `onTestEnd` för ett annat, och kommandon från olika tester flätas samman. `WDIOReporter` hanterar detta åt dig. I parallellt läge har ramverkets händelser två extra fält:

- `parentUid` på `suite:start`, `hook:start` och `test:start`: uid för den ägande sviten (`null` för en svit på toppnivå). Rapportören lägger till sviten, hooken eller testet i den sviten, inte i den svit som startade senast.
- `contextId` på test- och kommandohändelser: testets webbläsarkontext. Rapportören lägger till kommandoutdata till det test som kördes i den kontexten. Med Vitest har alla tester i en spec-fil som innehåller ett samtidigt test (`test.concurrent`, `describe.concurrent`) ett `contextId`: id:t för Vitest-testet, inte en webbläsarkontext.

Test-, hook- och svitstatistiken behåller dessa fält när händelsen har dem: i `onTestEnd(test)` är `test.contextId` testets webbläsarkontext och `test.parentUid` uid för dess svit. Utan parallellt läge har statistiken inga sådana egenskaper.

Rapportörens träd `suites`, `tests` och `hooks` är därför korrekta. Om din rapportör håller eget tillstånd, använd `uid` för testet eller sviten som nyckel i stället för att spåra ett enda aktuellt test.

Utdata som kommer utan en händelse, till exempel konsolutdata eller en anpassad `process.emit`-händelse, har inget `uid`. Anropa `this.getContextTest()` för att få det test vars webbläsarkontext skrev den. I parallellt läge returnerar den det test som startade senast i den kontexten, även efter dess `test:end`, när dess `afterEach`- och `after`-hooks körs, och `undefined` när inget test har startat i den kontexten eller efter dess `context:end`; utan parallellt läge returnerar den det test som startade senast. `before()`-hooks för ett parallellt test körs före dess `test:start`, så inget test äger kontexten ännu; `this.getContextId()` returnerar det råa kontext-id:t, som är detsamma under hela testet.

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestStart(test) {
        this.write(`start ${test.uid} ${test.title}\n`)
    }
    onTestEnd(test) {
        this.write(`end   ${test.uid} ${test.state}\n`)
    }
}
```

Vissa ramverk räknar felet från en misslyckad hook en gång, som ett testfel. Vitest gör detta för `beforeEach` och `afterEach`: testet misslyckas med hookens fel. En sådan hook har `hook.failedTestUid`, uid för det testet, och testet har också felet (i `test.errors`, bredvid sitt eget fel, när även testkroppen misslyckades). Visa hooken som misslyckad, men räkna den inte som ytterligare ett fel. Hooks för ett försök som Vitest kör igen (`retry`) har också `hook.retried === true`; felet för det försöket finns på dess `test:retry` (`onTestRetry`), och dess teststatistik har `test.retried === true` (med alla ramverk). För att räkna fel, använd hjälpfunktionen `hookCountsAsFailure(hook)` från `@wdio/reporter` och hoppa över testerna med `test.retried`, så att din rapportör följer samma regel som WebdriverIO:s rapportörer:

```js
import WDIOReporter, { hookCountsAsFailure } from '@wdio/reporter'

export default class CountingReporter extends WDIOReporter {
    failures = 0
    onHookEnd(hook) {
        if (hookCountsAsFailure(hook)) {
            this.failures++
        }
    }
    onTestFail(test) {
        this.failures++
    }
    onTestRetry() {
        // ett omkört försök räknas inte: dess test:retry kommer i stället för test:fail
    }
}
```

`failedTestUid`, `retried` och `hookCountsAsFailure` är experimentella.

`afterEach`- och `after`-hooks för ett parallellt test körs efter dess `test:end`. För att veta när en kontext är klar, använd `onContextEnd(payload)`. Den anropas efter testets sista hook (med Cucumber: efter `After`-hooks för scenariots sista försök), och kontexten skickar inga fler händelser efter den. Payloaden har `cid`, `specs`, `uid` (kontextens sista test; för ett Cucumber-scenario utan steg, scenariot) och `contextId`. Stäng eller skriv där det som din rapportör håller för den kontexten.

:::warning Experimentell

`context:end` och `onContextEnd` är experimentella: för närvarande skickar endast Mocha och Cucumber `parallelMode` samt Vitests samtidiga tester dem, och namnet och payloaden kan ändras.

:::

### Enheter {#units}

En enhet är ett test eller scenario med alla dess försök. I parallellt läge är en enhet en webbläsarkontext, från dess första händelse till `context:end`. I en sekventiell körning är en enhet ett test, eller ett Cucumber-scenario (på stegnivå, scenariots svit). Enheten är nyckeln att använda för en rapportörs tillstånd per test, i båda lägena.

En `ReporterUnit` har följande fält:

| Fält | Beskrivning |
|-------|-------------|
| `contextId` | Webbläsarkontexten för en parallell enhet. `undefined` i en sekventiell körning. |
| `stats` | Scenariot (Cucumber på stegnivå) eller testet. `undefined` innan det startar, till exempel i en Mocha `parallelMode` `before all`-hook (dess enhet öppnas vid `hook:start`). |
| `test` | Det test eller steg som startade senast i enheten. |
| `attempt` | `0` för det första försöket. Det ändras vid starten av nästa försök: vid nästa `test:start`, eller vid `suite:retry` för ett Cucumber-scenario på stegnivå. |
| `ended` | `true` från och med `onUnitEnd`. |

Rapportören anropar dessa metoder. I dem använder `getContextUnit()`, `unitState()` och `attemptState()` händelsens enhet:

- `onUnitStart(unit)`: vid den första händelsen i en parallell kontext (en `test:start`, en `test:pending` eller en scenario-`suite:start` i en kontext som har avslutats startar en ny enhet), eller vid ett sekventiellt test eller scenario.
- `onUnitRetry(unit)`: ett försök misslyckades och körs igen (`test:retry`, `suite:retry`). Den kommer innan basklassen rensar försökets statistik.
- `onUnitEnd(unit)`: vid `context:end`. I en sekventiell körning, efter testets `afterEach`-hooks (vid nästa hook-, test- eller svithändelse), eller vid scenariots `suite:end`. Ett test utan `test:end` avslutas när nästa enhet startar eller i slutet av dess svit. Annars avslutas enheten vid `runner:end`. `onUnitEnd` kommer efter `onContextEnd` och efter scenariots `onSuiteEnd`, så dessa metoder ser fortfarande den öppna enheten. Vid alla andra händelser som avslutar enheten (nästa hook, test eller svit, `runner:end`) kommer den före den händelsens `on*`-metod.

Använd dessa metoder för att hitta enheten och hålla tillstånd för den:

- `this.getContextUnit(contextId?)`: anroparens enhet. I en `on*`-metod är detta händelsens enhet. Annars är det enheten för anroparens parallella kontext, eller den sekventiella enheten. Med `contextId` är det den kontextens senaste enhet. Enheterna och deras tillstånd finns kvar under rapportörens hela livstid, även efter `runner:end`. Den returnerar `undefined` för körarhändelser, svithändelser (förutom ett Cucumber-scenario), en `beforeAll` / `afterAll`-hook som har ett `hookKind` och ingen kontext, och för kod utanför alla kontexter efter den första parallella kontexten.
- `this.unitOf(stats)`: enheten för statistiken för en svit, hook eller ett test.
- `this.unitState(key, init, target?)`: din rapportörs tillstånd för enheten. `init(unit)` körs vid första anropet, och samma värde returneras därefter. Den returnerar `undefined` när det inte finns någon enhet. `target` är ett kontext-id eller en enhet.
- `this.attemptState(key, init, target?)`: som `unitState`, men nytt för varje försök i enheten.

I en asynkron `on*`-metod är händelsens enhet känd endast före den första `await`. Spara den (`const unit = this.unitOf(test)`) och skicka den till `unitState()` / `attemptState()` efter `await`:

```ts
async onTestEnd(test: TestStats) {
    const unit = this.unitOf(test)
    await this.upload(test)
    this.unitState('uploads', () => [] as string[], unit)?.push(test.title)
}
```

Den här rapportören sparar raderna för varje test i `unitState` och skriver ut dem vid `onUnitEnd`, även när tester körs samtidigt:

```ts
import WDIOReporter, { type ReporterUnit, type TestStats } from '@wdio/reporter'

export default class PerTestReporter extends WDIOReporter {
    #lines = (unit: ReporterUnit) => this.unitState('lines', () => [] as string[], unit)!

    onTestEnd(test: TestStats) {
        const unit = this.unitOf(test)
        if (unit) {
            this.#lines(unit).push(`${test.state} ${test.title}`)
        }
    }

    onUnitEnd(unit: ReporterUnit) {
        const lines = this.#lines(unit)
        this.write(`${unit.stats?.title} (attempt ${unit.attempt})\n  ${lines.join('\n  ')}\n`)
    }
}
```

### Trädhjälpare {#tree-helpers}

Rapportören håller reda på sviten för varje statistikobjekt. Använd dessa metoder för att läsa trädet utan egen bokföring:

- `this.parentOf(stats)`: sviten som innehåller statistiken för sviten, hooken eller testet. `undefined` för ett statistikobjekt under rotsviten.
- `this.pathOf(stats)`: sviterna ovanför statistiken, den yttersta först, utan rotsviten.
- `this.depthOf(stats)`: antalet sådana sviter.

### Ägare till en logg och ett kommando {#owner-of-a-log-and-a-command}

För en logg som saknar händelse returnerar `getContextTest()` inte alltid dess ägare. I en hook kan den returnera `undefined` eller det test som startade senast. Anropa `this.getContextOwner()` för att få den statistik som äger anroparens utdata: testet i dess parallella kontext, annars den öppna hooken i den kontexten (före dess test, och efter en `suite:retry` tills nästa försök startar ett steg), annars den öppna `beforeAll` / `afterAll`-hooken som har ett `hookKind` och ingen kontext, annars, i ett sekventiellt Cucumber-scenario före dess första steg, scenariots öppna hook (med ett `hookKind`). Om det inte finns någon kontext i en parallell körning och inget parallellt test körs, är ägaren det sista testet i den enhet som öppnades senast, inte det test som startade senast. I alla andra fall är det samma som `getContextTest()`. Beteendet hos `getContextTest()` och `getContextId()` ändras inte.

### Hooks {#hooks}

Ramverk kan skicka dessa fält på en hook. Ett ramverk som inte skickar något `hookKind` behåller rapportörens gamla ägarregler, som använder hookens titel. Om du skriver en adapter för ett ramverk, skicka `hookKind` för att få de nya reglerna.

- `hook.hookKind`: `'beforeAll'`, `'beforeEach'`, `'afterEach'`, `'afterAll'`, `'beforeStep'` eller `'afterStep'`.
- `hook.hookSuiteUid`: uid för den svit som deklarerar en `beforeAll` / `afterAll`-hook.
- `this.hookOwner(hook)`: ägaren till en hook (`ReporterUnit | SuiteStats | undefined`). Detta är dess enhet, eller `undefined` när hooken saknar enhet. För en `beforeAll` / `afterAll`-hook som har ett `hookKind` och ingen kontext är det sviten (`hookSuiteUid`, annars `parentOf(hook)`). När den hooken tillhör rotsviten (till exempel en `before` i Mochas rot) är den också `undefined`.
- `isContextlessAllHook(hook)` (en export från `@wdio/reporter`): `true` för en `beforeAll` / `afterAll`-hook som har ett `hookKind` och ingen kontext. En sådan hook tillhör sin svit, inte en enhet.
- `this.isFeatureHook(hook)`: `true` för en hook i en Cucumber-feature (`BeforeAll` / `AfterAll`): hookens svit är en `feature`.
- `hook.output`: kommandona för en `beforeAll` / `afterAll`-hook som har ett `hookKind` och ingen kontext, för en hook i en parallell kontext som körs före sitt test, och för en hook med ett `hookKind` i ett sekventiellt Cucumber-scenario före dess första steg (en `Before`). Arrayen finns efter det första kommandot.
- `suite.isRoot`: `true` endast för rapportörens rotsvit (`this.currentSuites[0]`). Den innehåller de tester och hooks som inte ligger i någon svit, till exempel en Mocha-`it()` eller `before()` utan `describe()`. Den får ingen `suite:start`. Använd detta fält, inte titeln `(root)`, för att hitta den.
- `test.file`: sökvägen till testets spec-fil (feature-filen för Cucumber), när ramverket skickar den (Mocha, Jasmine, Cucumber och Vitest gör det). Med grupperade spec-filer har varje Mocha-test utanför alla `describe()` sin egen spec-fil. Ett Jasmine-test utanför alla `describe()` har ingen fil.
- `hookStats.state`: basrapportören sätter `'failed'` när hooken misslyckades, eller `'skipped'` när ramverket hoppade över hooken (Mocha `this.skip()`, Cucumber-hookresultat `SKIPPED`). En hook som lyckas behåller `undefined`. En rapportör kan sätta `'passed'` på sin egen statistik (`AllureReporter` gör det). Varje rapportör har sin egen `HookStats`.

### Webbläsarnamn {#browser-name}

`runner.capabilities` är sessionens capabilities (i en multi-remote-körning, en mappning från instansnamnen till deras capabilities). För att visa vilken webbläsare som kördes, använd `getBrowserNames(runner.capabilities, runner.isMultiRemote)` (en export från `@wdio/reporter`). Den returnerar ett namn för varje session, i multi-remote-instansernas ordning: resultatet av `getBrowserName(caps)` (webbläsaren, annars Appium-appen), annars Appium-enhetens namn. En session som saknar alla dessa får ingen post. Om din rapportör har ett alternativ för webbläsarnamnet, visa det alternativet när användaren anger det, annars dessa namn. För att sätta in capabilities i ett filnamn eller paketnamn, använd `sanitizeCaps(caps)`: den returnerar en capability-sträng. För att få varje sessions capabilities med namnet på dess multi-remote-instans, använd `getSessions(runner.capabilities, runner.isMultiRemote)`: den returnerar `{ name?, capabilities }[]` (`name` sätts endast i en multi-remote-körning), packar upp `alwaysMatch` och behåller en multi-remote-instans utan capabilities med dess namn och tomma capabilities. För att visa en mobil session med dess enhet och plattform, använd `getSessionNames(runner.capabilities, runner.isMultiRemote)`: den lägger till ` on <device> (<platform> <version>)` till namnet, till exempel `MyApp.app on iPhone 17 (iOS 18.2)`, och lämnar en skrivbordswebbläsare som den är.

`runner.specFileAttempt` är spec-filens försök med `specFileRetries`: `0` för det första. En rapportör som lyssnar på `process` bör använda den skyddade metoden `this.onProcess(event, handler)`: en process kan skapa en rapportör per jobb, till exempel med Vitest, och lyssnaren tas bort när rapportörens körare avslutas. `@wdio/reporter` exporterar också `knownFramework(name)` (ramverket för en körarkonfiguration), `specFilePath(file)` (sökvägen till en spec-fil, utan `file://`) och `relativeSpecFile(file)` (dess sökväg från arbetskatalogen).

:::warning Experimentell

Enhets-API:t, `getBrowserNames`, `getSessionNames`, `getSessions`, `sanitizeCaps`, `specFileAttempt`, `onProcess`, `knownFramework`, `specFilePath` och `relativeSpecFile` är experimentella: `ReporterUnit`, `onUnitStart`, `onUnitRetry`, `onUnitEnd`, `getContextUnit`, `unitOf`, `unitState`, `attemptState`, `parentOf`, `pathOf`, `depthOf`, `getContextOwner`, `hookOwner`, `isContextlessAllHook`, `isFeatureHook`, `HookKind`, `hookKind`, `hookSuiteUid`, `hook.output`, `suite.isRoot`, `test.file`, `SuiteStats.clearAttempt()` och tillståndet `'skipped'` för en hook. Namnen och resultaten kan ändras.

:::

## Vänta tills `isSynchronised` {#wait-until-issynchronised}

Om din rapportör behöver utföra asynkrona operationer för att rapportera data (t.ex. uppladdning av loggfiler eller andra resurser) kan du skriva över metoden `isSynchronised` i din anpassade rapportör för att låta WebdriverIO-köraren vänta tills du har beräknat allt. Ett exempel på detta finns i [`@wdio/sumologic-reporter`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sumologic-reporter/src/index.ts):

```js
export default class SumoLogicReporter extends WDIOReporter {
    constructor (options) {
        // ...
        this.unsynced = []
        this.interval = setInterval(::this.sync, this.options.syncInterval)
        // ...
    }

    /**
     * skriv över metoden isSynchronised
     */
    get isSynchronised () {
        return this.unsynced.length === 0
    }

    /**
     * synkronisera loggfiler
     */
    sync () {
        // ...
        request({
            method: 'POST',
            uri: this.options.sourceAddress,
            body: logLines
        }, (err, resp) => {
            // ...
            /**
             * ta bort överförda loggar från logghinken
             */
            this.unsynced.splice(0, MAX_LINES)
            // ...
        }
    }
}
```

På så sätt väntar köraren tills all logginformation har laddats upp.

## Publicera rapportören på NPM {#publish-reporter-on-npm}

För att göra rapportören lättare att använda och upptäcka för WebdriverIO-gemenskapen, följ gärna dessa rekommendationer:

* Tjänster bör använda denna namnkonvention: `wdio-*-reporter`
* Använd NPM-nyckelord: `wdio-plugin`, `wdio-reporter`
* `main`-ingången bör `export`:a en instans av rapportören
* Exempelrapportör: [`@wdio/dot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-dot-reporter)

Genom att följa det rekommenderade namnmönstret kan tjänster läggas till med namn:

```js
// Lägg till wdio-custom-reporter
export const config = {
    // ...
    reporter: ['custom'],
    // ...
}
```

### Lägg till publicerad tjänst i WDIO CLI och dokumentationen {#add-published-service-to-wdio-cli-and-docs}

Vi uppskattar verkligen varje nytt plugin som kan hjälpa andra att köra bättre tester! Om du har skapat ett sådant plugin, överväg gärna att lägga till det i vår CLI och dokumentation så att det blir lättare att hitta.

Skapa en pull request med följande ändringar:

- lägg till din tjänst i listan över [rapportörer som stöds](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L74-L91)) i CLI-modulen
- utöka [rapportörlistan](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/reporters.json) för att lägga till din dokumentation på den officiella Webdriver.io-sidan