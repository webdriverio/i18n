---
id: customreporter
title: Własny reporter
description: "Zbuduj własny reporter dla testrunnera WDIO w oparciu o @wdio/reporter, obsługuj zdarzenia runnera i opublikuj go w NPM."
---

Możesz napisać własny reporter dla test runnera WDIO, dopasowany do twoich potrzeb. I to jest proste!

Wystarczy utworzyć moduł node, który dziedziczy po pakiecie `@wdio/reporter`, aby mógł odbierać komunikaty z testu.

Podstawowa konfiguracja powinna wyglądać tak:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    constructor(options) {
        /*
         * domyślnie reporter zapisuje do strumienia wyjściowego
         */
        options = Object.assign(options, { stdout: true })
        super(options)
    }

    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

Aby użyć tego reportera, wystarczy przypisać go do właściwości `reporter` w konfiguracji.


Twój plik `wdio.conf.js` powinien wyglądać tak:

```js
import CustomReporter from './reporter/my.custom.reporter'

export const config = {
    // ...
    reporters: [
        /**
         * użyj zaimportowanej klasy reportera
         */
        [CustomReporter, {
            someOption: 'foobar'
        }],
        /**
         * użyj ścieżki bezwzględnej do reportera
         */
        ['/path/to/reporter.js', {
            someOption: 'foobar'
        }]
    ],
    // ...
}
```

Możesz też opublikować reporter w NPM, aby każdy mógł z niego korzystać. Nazwij pakiet tak jak inne reportery, `wdio-<reportername>-reporter`, i oznacz go słowami kluczowymi, takimi jak `wdio` lub `wdio-reporter`.

## Obsługa zdarzeń {#event-handler}

Możesz zarejestrować obsługę kilku zdarzeń wywoływanych podczas testowania. Wszystkie poniższe metody obsługi otrzymują dane (payload) z przydatnymi informacjami o bieżącym stanie i postępie.

Struktura tych obiektów zależy od zdarzenia i jest ujednolicona dla wszystkich frameworków (Mocha, Jasmine, Cucumber i Vitest). Gdy zaimplementujesz własny reporter, powinien on działać ze wszystkimi frameworkami.

Poniższa lista zawiera wszystkie metody, które możesz dodać do klasy reportera:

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
    onContextEnd() {} // eksperymentalne, zobacz "Reportery i testy równoległe"
    onSuiteRetry() {}
    onUnitStart() {} // eksperymentalne, zobacz API jednostek
    onUnitRetry() {} // eksperymentalne, zobacz API jednostek
    onUnitEnd() {} // eksperymentalne, zobacz API jednostek
    onSuiteEnd() {}
    onRunnerEnd() {}
}
```

Nazwy metod mówią same za siebie.

Po `onTestPass`, `onTestFail`, `onTestSkip` lub `onTestPending` każdy framework wywołuje `onTestEnd` dla tego samego testu: także Cucumber, dla każdego kroku (lub każdego scenariusza przy `scenarioLevelReporter`). Gdy test jest ponawiany, jego nieudana próba kończy się `onTestRetry` i nie otrzymuje `onTestEnd`. W Cucumberze na poziomie kroków ponawiany jest scenariusz: krok, który zawodzi, otrzymuje `onTestRetry` zamiast `onTestFail`, każdy krok nieudanej próby kończy się jak zwykle `onTestEnd`, a `onSuiteRetry` rozpoczyna następną próbę i usuwa kroki nieudanej próby z `this.counts` (`this.counts.hooks` zachowuje hooki każdej próby, tak jak przy ponowieniu w Mocha). `onSuiteRetry` widzi nowe `suite.retries` oraz testy i hooki nieudanej próby; klasa bazowa czyści je po nim. Kończ pracę dla testu w `onTestEnd`, a nie w metodach wyniku. `BeforeAll` lub `AfterAll` w Cucumberze uruchamia się raz, poza jakimkolwiek scenariuszem: przychodzi jako `onHookStart` na początku i `onHookEnd` na końcu (z `error`, gdy się nie powiedzie), pod suitem funkcjonalności (feature), z `hookKind` `beforeAll` / `afterAll` i `hookSuiteUid` ustawionym na uid funkcjonalności. Przychodzi także hook zakończony powodzeniem, więc polecenia i logi jego ciała należą do niego. Własne hooki WebdriverIO `beforeFeature` / `afterFeature` nie wysyłają zdarzenia hooka.

Aby wypisać coś przy określonym zdarzeniu, użyj metody `this.write(...)`, udostępnianej przez klasę nadrzędną `WDIOReporter`. Przesyła ona treść do `stdout` albo do pliku logu (w zależności od opcji reportera).

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

Pamiętaj, że w żaden sposób nie możesz opóźnić wykonania testu.

Wszystkie metody obsługi zdarzeń powinny wykonywać operacje synchroniczne (w przeciwnym razie napotkasz wyścigi, tzw. race conditions).

Koniecznie zajrzyj do [sekcji przykładów](https://github.com/webdriverio/webdriverio/tree/main/examples/wdio), gdzie znajdziesz przykładowy własny reporter, który wypisuje nazwę każdego zdarzenia.

Jeśli zaimplementowałeś własny reporter, który może być przydatny dla społeczności, nie wahaj się utworzyć Pull Requesta, abyśmy mogli udostępnić go publicznie!

Ponadto, jeśli uruchamiasz testrunner WDIO przez interfejs `Launcher`, nie możesz zastosować własnego reportera jako funkcji w następujący sposób:

```js
import Launcher from '@wdio/cli'

import CustomReporter from './reporter/my.custom.reporter'

const launcher = new Launcher('/path/to/config.file.js', {
    // to NIE zadziała, ponieważ CustomReporter nie jest serializowalny
    reporters: ['dot', CustomReporter]
})
```

## Reportery i testy równoległe {#reporters-and-parallel-tests}

Przy [testach równoległych w pliku spec](./ParallelTests.md) testy jednego pliku spec nakładają się na siebie: `onTestStart` jednego testu może nastąpić przed `onTestEnd` innego, a polecenia różnych testów przeplatają się. `WDIOReporter` obsługuje to za ciebie. W trybie równoległym zdarzenia frameworka zawierają dwa dodatkowe pola:

- `parentUid` w `suite:start`, `hook:start` i `test:start`: uid suite'a-właściciela (`null` dla suite'a najwyższego poziomu). Reporter dodaje suite, hook lub test do tego suite'a, a nie do suite'a, który wystartował jako ostatni.
- `contextId` w zdarzeniach testów i poleceń: kontekst przeglądania (browsing context) testu. Reporter dodaje wynik polecenia do testu, który działał w tym kontekście. W Vitest wszystkie testy pliku spec zawierającego test współbieżny (`test.concurrent`, `describe.concurrent`) mają `contextId`: jest to id testu Vitest, a nie kontekst przeglądania.

Statystyki testów, hooków i suite'ów zachowują te pola, gdy zdarzenie je zawiera: w `onTestEnd(test)` `test.contextId` to kontekst przeglądania testu, a `test.parentUid` to uid jego suite'a. Bez trybu równoległego statystyki nie mają takich właściwości.

Drzewa `suites`, `tests` i `hooks` reportera są więc poprawne. Jeśli twój reporter przechowuje własny stan, indeksuj go po `uid` testu lub suite'a, zamiast śledzić pojedynczy bieżący test.

Wyjście, które pojawia się bez zdarzenia, takie jak wyjście konsoli lub własne zdarzenie `process.emit`, nie ma `uid`. Wywołaj `this.getContextTest()`, aby uzyskać test, którego kontekst przeglądania je zapisał. W trybie równoległym zwraca test, który wystartował jako ostatni w tym kontekście, także po jego `test:end`, gdy działają jego hooki `afterEach` i `after`, oraz `undefined`, gdy w tym kontekście nie wystartował żaden test lub po jego `context:end`; bez trybu równoległego zwraca test, który wystartował jako ostatni. Hooki `before()` testu równoległego działają przed jego `test:start`, więc żaden test nie jest jeszcze właścicielem kontekstu; `this.getContextId()` zwraca surowe id kontekstu, które pozostaje takie samo przez cały test.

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

Niektóre frameworki liczą błąd nieudanego hooka jeden raz, jako niepowodzenie testu. Vitest robi tak dla `beforeEach` i `afterEach`: test kończy się niepowodzeniem z błędem hooka. Taki hook ma `hook.failedTestUid`, czyli uid tego testu, a test również ma ten błąd (w `test.errors`, obok własnego błędu, gdy ciało testu także zawiodło). Pokaż hook jako nieudany, ale nie licz go jako kolejnego niepowodzenia. Hooki próby, którą Vitest uruchamia ponownie (`retry`), mają też `hook.retried === true`; błąd tej próby znajduje się w jej `test:retry` (`onTestRetry`), a statystyki jej testu mają `test.retried === true` (w każdym frameworku). Aby liczyć niepowodzenia, użyj funkcji pomocniczej `hookCountsAsFailure(hook)` z `@wdio/reporter` i pomijaj testy z `test.retried`, aby twój reporter stosował tę samą regułę co reportery WebdriverIO:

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
        // ponowiona próba się nie liczy: jej test:retry przychodzi zamiast test:fail
    }
}
```

`failedTestUid`, `retried` i `hookCountsAsFailure` są eksperymentalne.

Hooki `afterEach` i `after` testu równoległego działają po jego `test:end`. Aby wiedzieć, kiedy kontekst się zakończył, użyj `onContextEnd(payload)`. Jest wywoływana po ostatnim hooku testu (w Cucumberze: po hookach `After` ostatniej próby scenariusza), a kontekst nie wysyła po niej więcej zdarzeń. Payload zawiera `cid`, `specs`, `uid` (ostatni test kontekstu; dla scenariusza Cucumbera bez kroków — scenariusz) oraz `contextId`. Tam zamknij lub zapisz to, co twój reporter przechowuje dla tego kontekstu.

:::warning Eksperymentalne

`context:end` i `onContextEnd` są eksperymentalne: na razie wysyłają je tylko `parallelMode` w Mocha i Cucumberze oraz współbieżne testy Vitest, a nazwa i payload mogą się zmienić.

:::

### Jednostki {#units}

Jednostka (unit) to jeden test lub scenariusz wraz ze wszystkimi jego próbami. W trybie równoległym jednostka to jeden kontekst przeglądania, od jego pierwszego zdarzenia do `context:end`. W uruchomieniu sekwencyjnym jednostka to test lub scenariusz Cucumbera (na poziomie kroków — suite scenariusza). Jednostka jest kluczem, którego należy używać dla stanu reportera przypisanego do testu, w obu trybach.

`ReporterUnit` ma następujące pola:

| Pole | Opis |
|-------|-------------|
| `contextId` | Kontekst przeglądania jednostki równoległej. `undefined` w uruchomieniu sekwencyjnym. |
| `stats` | Scenariusz (Cucumber na poziomie kroków) lub test. `undefined` przed jego startem, na przykład w hooku `before all` w `parallelMode` Mocha (jego jednostka otwiera się przy `hook:start`). |
| `test` | Test lub krok, który wystartował jako ostatni w jednostce. |
| `attempt` | `0` dla pierwszej próby. Zmienia się na początku następnej próby: przy następnym `test:start` lub przy `suite:retry` dla scenariusza Cucumbera na poziomie kroków. |
| `ended` | `true` od `onUnitEnd`. |

Reporter wywołuje te metody. W nich `getContextUnit()`, `unitState()` i `attemptState()` używają jednostki zdarzenia:

- `onUnitStart(unit)`: przy pierwszym zdarzeniu kontekstu równoległego (`test:start`, `test:pending` lub `suite:start` scenariusza w kontekście, który się zakończył, rozpoczyna nową jednostkę) albo przy sekwencyjnym teście lub scenariuszu.
- `onUnitRetry(unit)`: próba nie powiodła się i jest uruchamiana ponownie (`test:retry`, `suite:retry`). Następuje, zanim klasa bazowa wyczyści statystyki próby.
- `onUnitEnd(unit)`: przy `context:end`. W uruchomieniu sekwencyjnym — po hookach `afterEach` testu (przy następnym zdarzeniu hooka, testu lub suite'a) albo przy `suite:end` scenariusza. Test bez `test:end` kończy się, gdy startuje następna jednostka, lub na końcu swojego suite'a. W przeciwnym razie jednostka kończy się przy `runner:end`. `onUnitEnd` następuje po `onContextEnd` i po `onSuiteEnd` scenariusza, więc te metody nadal widzą otwartą jednostkę. Przy każdym innym zdarzeniu kończącym jednostkę (następny hook, test lub suite, `runner:end`) następuje przed metodą `on*` tego zdarzenia.

Użyj tych metod, aby znaleźć jednostkę i przechowywać dla niej stan:

- `this.getContextUnit(contextId?)`: jednostka wywołującego. W metodzie `on*` jest to jednostka zdarzenia. W przeciwnym razie jest to jednostka kontekstu równoległego wywołującego lub jednostka sekwencyjna. Z `contextId` jest to ostatnia jednostka tego kontekstu. Jednostki i ich stan istnieją przez cały czas życia reportera, także po `runner:end`. Zwraca `undefined` dla zdarzeń runnera, zdarzeń suite'ów (z wyjątkiem scenariusza Cucumbera), hooka `beforeAll` / `afterAll`, który ma `hookKind` i nie ma kontekstu, oraz dla kodu poza wszystkimi kontekstami po pierwszym kontekście równoległym.
- `this.unitOf(stats)`: jednostka statystyk suite'a, hooka lub testu.
- `this.unitState(key, init, target?)`: stan twojego reportera dla jednostki. `init(unit)` uruchamia się przy pierwszym wywołaniu, a później zwracana jest ta sama wartość. Zwraca `undefined`, gdy nie ma jednostki. `target` to id kontekstu lub jednostka.
- `this.attemptState(key, init, target?)`: jak `unitState`, ale nowy dla każdej próby jednostki.

W asynchronicznej metodzie `on*` jednostka zdarzenia jest znana tylko przed pierwszym `await`. Zachowaj ją (`const unit = this.unitOf(test)`) i przekaż do `unitState()` / `attemptState()` po `await`:

```ts
async onTestEnd(test: TestStats) {
    const unit = this.unitOf(test)
    await this.upload(test)
    this.unitState('uploads', () => [] as string[], unit)?.push(test.title)
}
```

Ten reporter przechowuje linie każdego testu w `unitState` i wypisuje je w `onUnitEnd`, także gdy testy działają w tym samym czasie:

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

### Funkcje pomocnicze drzewa {#tree-helpers}

Reporter przechowuje suite każdego obiektu statystyk. Użyj tych metod, aby odczytać drzewo bez własnej ewidencji:

- `this.parentOf(stats)`: suite zawierający statystyki suite'a, hooka lub testu. `undefined` dla obiektu statystyk pod suitem głównym (root).
- `this.pathOf(stats)`: suite'y powyżej statystyk, od najbardziej zewnętrznego, bez suite'a głównego.
- `this.depthOf(stats)`: liczba tych suite'ów.

### Właściciel logu i polecenia {#owner-of-a-log-and-a-command}

Dla logu, który nie ma zdarzenia, `getContextTest()` nie zawsze zwraca jego właściciela. W hooku może zwrócić `undefined` lub test, który wystartował jako ostatni. Wywołaj `this.getContextOwner()`, aby uzyskać statystyki będące właścicielem wyjścia wywołującego: test jego kontekstu równoległego, w przeciwnym razie otwarty hook tego kontekstu (przed jego testem oraz po `suite:retry`, dopóki następna próba nie rozpocznie kroku), w przeciwnym razie otwarty hook `beforeAll` / `afterAll`, który ma `hookKind` i nie ma kontekstu, w przeciwnym razie — w sekwencyjnym scenariuszu Cucumbera przed jego pierwszym krokiem — otwarty hook (z `hookKind`) tego scenariusza. Jeśli w uruchomieniu równoległym nie ma kontekstu i nie działa żaden test równoległy, właścicielem jest ostatni test jednostki, która została otwarta jako ostatnia, a nie test, który wystartował jako ostatni. We wszystkich innych przypadkach jest to to samo co `getContextTest()`. Zachowanie `getContextTest()` i `getContextId()` się nie zmienia.

### Hooki {#hooks}

Frameworki mogą wysyłać te pola w hooku. Framework, który nie wysyła `hookKind`, zachowuje dotychczasowe reguły właściciela reportera, oparte na tytule hooka. Jeśli piszesz adapter dla frameworka, wysyłaj `hookKind`, aby uzyskać nowe reguły.

- `hook.hookKind`: `'beforeAll'`, `'beforeEach'`, `'afterEach'`, `'afterAll'`, `'beforeStep'` lub `'afterStep'`.
- `hook.hookSuiteUid`: uid suite'a, który deklaruje hook `beforeAll` / `afterAll`.
- `this.hookOwner(hook)`: właściciel hooka (`ReporterUnit | SuiteStats | undefined`). Jest to jego jednostka lub `undefined`, gdy hook nie ma jednostki. Dla hooka `beforeAll` / `afterAll`, który ma `hookKind` i nie ma kontekstu, jest to suite (`hookSuiteUid`, w przeciwnym razie `parentOf(hook)`). Gdy ten hook jest hookiem suite'a głównego (na przykład główny `before` w Mocha), również jest to `undefined`.
- `isContextlessAllHook(hook)` (eksport `@wdio/reporter`): `true` dla hooka `beforeAll` / `afterAll`, który ma `hookKind` i nie ma kontekstu. Taki hook należy do swojego suite'a, a nie do jednostki.
- `this.isFeatureHook(hook)`: `true` dla hooka funkcjonalności Cucumbera (`BeforeAll` / `AfterAll`): suite hooka jest typu `feature`.
- `hook.output`: polecenia hooka `beforeAll` / `afterAll`, który ma `hookKind` i nie ma kontekstu, hooka kontekstu równoległego uruchamianego przed jego testem oraz hooka z `hookKind` sekwencyjnego scenariusza Cucumbera przed jego pierwszym krokiem (`Before`). Tablica istnieje po pierwszym poleceniu.
- `suite.isRoot`: `true` tylko dla suite'a głównego reportera (`this.currentSuites[0]`). Zawiera testy i hooki, które nie należą do żadnego suite'a, na przykład `it()` lub `before()` w Mocha bez `describe()`. Nie otrzymuje `suite:start`. Aby go znaleźć, używaj tego pola, a nie tytułu `(root)`.
- `test.file`: ścieżka pliku spec testu (plik funkcjonalności w przypadku Cucumbera), gdy framework ją wysyła (Mocha, Jasmine, Cucumber i Vitest to robią). Przy zgrupowanych plikach spec każdy test Mocha poza wszystkimi `describe()` ma własny plik spec. Test Jasmine poza wszystkimi `describe()` nie ma pliku.
- `hookStats.state`: bazowy reporter ustawia `'failed'`, gdy hook się nie powiódł, lub `'skipped'`, gdy framework pominął hook (`this.skip()` w Mocha, wynik hooka Cucumbera `SKIPPED`). Hook zakończony powodzeniem zachowuje `undefined`. Reporter może ustawić `'passed'` we własnych statystykach (robi tak `AllureReporter`). Każdy reporter ma własne `HookStats`.

### Nazwa przeglądarki {#browser-name}

`runner.capabilities` to capabilities sesji (w uruchomieniu multi-remote — mapa nazw instancji na ich capabilities). Aby pokazać przeglądarkę, która była uruchomiona, użyj `getBrowserNames(runner.capabilities, runner.isMultiRemote)` (eksport `@wdio/reporter`). Zwraca jedną nazwę dla każdej sesji, w kolejności instancji multi-remote: wynik `getBrowserName(caps)` (przeglądarka, w przeciwnym razie aplikacja Appium), w przeciwnym razie nazwę urządzenia Appium. Sesja bez żadnej z tych wartości nie ma wpisu. Jeśli twój reporter ma opcję nazwy przeglądarki, pokaż tę opcję, gdy użytkownik ją ustawi, w przeciwnym razie te nazwy. Aby umieścić capabilities w nazwie pliku lub nazwie pakietu, użyj `sanitizeCaps(caps)`: zwraca jeden ciąg capabilities. Aby uzyskać capabilities każdej sesji wraz z nazwą jej instancji multi-remote, użyj `getSessions(runner.capabilities, runner.isMultiRemote)`: zwraca `{ name?, capabilities }[]` (`name` jest ustawione tylko w uruchomieniu multi-remote), rozpakowuje `alwaysMatch` i zachowuje instancję multi-remote bez capabilities z jej nazwą i pustymi capabilities. Aby pokazać sesję mobilną wraz z jej urządzeniem i platformą, użyj `getSessionNames(runner.capabilities, runner.isMultiRemote)`: dodaje ` on <device> (<platform> <version>)` do nazwy, na przykład `MyApp.app on iPhone 17 (iOS 18.2)`, a przeglądarkę desktopową pozostawia bez zmian.

`runner.specFileAttempt` to próba pliku spec przy `specFileRetries`: `0` dla pierwszej. Reporter, który nasłuchuje na `process`, powinien używać chronionej metody `this.onProcess(event, handler)`: jeden proces może tworzyć reporter dla każdego zadania, na przykład w Vitest, a listener jest usuwany, gdy kończy się runner reportera. `@wdio/reporter` eksportuje także `knownFramework(name)` (framework konfiguracji runnera), `specFilePath(file)` (ścieżka pliku spec, bez `file://`) i `relativeSpecFile(file)` (jego ścieżka względem folderu roboczego).

:::warning Eksperymentalne

API jednostek, `getBrowserNames`, `getSessionNames`, `getSessions`, `sanitizeCaps`, `specFileAttempt`, `onProcess`, `knownFramework`, `specFilePath` i `relativeSpecFile` są eksperymentalne: `ReporterUnit`, `onUnitStart`, `onUnitRetry`, `onUnitEnd`, `getContextUnit`, `unitOf`, `unitState`, `attemptState`, `parentOf`, `pathOf`, `depthOf`, `getContextOwner`, `hookOwner`, `isContextlessAllHook`, `isFeatureHook`, `HookKind`, `hookKind`, `hookSuiteUid`, `hook.output`, `suite.isRoot`, `test.file`, `SuiteStats.clearAttempt()` oraz stan `'skipped'` hooka. Nazwy i wyniki mogą się zmienić.

:::

## Czekanie do `isSynchronised` {#wait-until-issynchronised}

Jeśli twój reporter musi wykonywać operacje asynchroniczne, aby raportować dane (np. przesyłanie plików logów lub innych zasobów), możesz nadpisać metodę `isSynchronised` we własnym reporterze, aby runner WebdriverIO poczekał, aż wszystko zostanie przetworzone. Przykład można zobaczyć w [`@wdio/sumologic-reporter`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sumologic-reporter/src/index.ts):

```js
export default class SumoLogicReporter extends WDIOReporter {
    constructor (options) {
        // ...
        this.unsynced = []
        this.interval = setInterval(::this.sync, this.options.syncInterval)
        // ...
    }

    /**
     * nadpisz metodę isSynchronised
     */
    get isSynchronised () {
        return this.unsynced.length === 0
    }

    /**
     * synchronizuj pliki logów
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
             * usuń przesłane logi z bufora logów
             */
            this.unsynced.splice(0, MAX_LINES)
            // ...
        }
    }
}
```

W ten sposób runner poczeka, aż wszystkie informacje z logów zostaną przesłane.

## Publikowanie reportera w NPM {#publish-reporter-on-npm}

Aby społeczność WebdriverIO mogła łatwiej znaleźć i używać twojego reportera, postępuj zgodnie z tymi zaleceniami:

* Usługi powinny stosować konwencję nazewnictwa: `wdio-*-reporter`
* Używaj słów kluczowych NPM: `wdio-plugin`, `wdio-reporter`
* Wpis `main` powinien eksportować (`export`) instancję reportera
* Przykładowy reporter: [`@wdio/dot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-dot-reporter)

Stosowanie zalecanego wzorca nazewnictwa pozwala dodawać usługi po nazwie:

```js
// Dodaj wdio-custom-reporter
export const config = {
    // ...
    reporter: ['custom'],
    // ...
}
```

### Dodaj opublikowaną usługę do WDIO CLI i dokumentacji {#add-published-service-to-wdio-cli-and-docs}

Naprawdę doceniamy każdy nowy plugin, który może pomóc innym uruchamiać lepsze testy! Jeśli stworzyłeś taki plugin, rozważ dodanie go do naszego CLI i dokumentacji, aby łatwiej było go znaleźć.

Utwórz pull request z następującymi zmianami:

- dodaj swoją usługę do listy [obsługiwanych reporterów](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L74-L91)) w module CLI
- rozszerz [listę reporterów](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/reporters.json), aby dodać swoją dokumentację do oficjalnej strony Webdriver.io