---
id: frameworks
title: Frameworki
description: "Skonfiguruj Mocha, Jasmine, Cucumber.js lub Vitest jako framework testowy dla testrunnera WDIO albo zintegruj frameworki zewnętrzne, takie jak Serenity/JS."
---

WebdriverIO Runner ma wbudowaną obsługę [Mocha](http://mochajs.org/), [Jasmine](http://jasmine.github.io/), [Cucumber.js](https://cucumber.io/) oraz [Vitest](vitest-framework). Możesz go również zintegrować z zewnętrznymi frameworkami open source, takimi jak [Serenity/JS](#using-serenityjs).

:::tip Integracja WebdriverIO z frameworkami testowymi
Aby zintegrować WebdriverIO z frameworkiem testowym, potrzebujesz pakietu adaptera dostępnego w NPM.
Pamiętaj, że pakiet adaptera musi być zainstalowany w tym samym miejscu, w którym zainstalowano WebdriverIO.
Jeśli więc zainstalowałeś WebdriverIO globalnie, pamiętaj, aby pakiet adaptera również zainstalować globalnie.
:::

Integracja WebdriverIO z frameworkiem testowym pozwala na dostęp do instancji WebDriver za pomocą globalnej zmiennej `browser`
w plikach spec lub definicjach kroków.
Pamiętaj, że WebdriverIO zajmie się również utworzeniem i zakończeniem sesji Selenium, więc nie musisz robić tego
samodzielnie.

## Korzystanie z Mocha {#using-mocha}

Najpierw zainstaluj pakiet adaptera z NPM:

```bash npm2yarn
npm install @wdio/mocha-framework --save-dev
```

Domyślnie WebdriverIO udostępnia wbudowaną [bibliotekę asercji](assertion), z której możesz od razu korzystać:

```js
describe('my awesome website', () => {
    it('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

WebdriverIO v10 zawiera [Mocha 12](https://mochajs.org/) i obsługuje [interfejsy](https://mochajs.org/#interfaces) Mocha: `BDD` (domyślny), `TDD` oraz `QUnit`.

Jeśli chcesz pisać specyfikacje w stylu TDD, ustaw właściwość `ui` w konfiguracji `mochaOpts` na `tdd`. Twoje pliki testowe powinny wtedy wyglądać tak:

```js
suite('my awesome website', () => {
    test('should do some assertions', async () => {
        await browser.url('https://webdriver.io')
        await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js | WebdriverIO')
    })
})
```

Jeśli chcesz zdefiniować inne ustawienia specyficzne dla Mocha, możesz to zrobić za pomocą klucza `mochaOpts` w pliku konfiguracyjnym. Listę wszystkich opcji znajdziesz na [stronie projektu Mocha](https://mochajs.org/api/mocha).

__Uwaga:__ WebdriverIO nie obsługuje przestarzałego użycia callbacków `done` w Mocha:

```js
it('should test something', (done) => {
    done() // rzuca "done is not a function"
})
```

### Opcje Mocha {#mocha-options}

Poniższe opcje można zastosować w pliku `wdio.conf.js`, aby skonfigurować środowisko Mocha. __Uwaga:__ nie wszystkie opcje Mocha są obsługiwane. `parallel` nadal należy do własnej puli workerów Mocha i spowoduje tu błąd — testrunner WDIO już zrównolegla specyfikacje pomiędzy capabilities i workerami. Aby uruchomić testy jednego pliku spec jednocześnie, użyj [`parallelMode`](#parallelmode). CLI Mocha 12 przeszło również z yargs na `util.parseArgs` z Node; dotyczy to tylko bezpośredniego wywołania `mocha`, a nie `mochaOpts` przekazywanych przez `wdio`. Możesz przekazać te opcje frameworka jako argumenty, np.:

```sh
wdio run wdio.conf.ts --mochaOpts.grep "my test" --mochaOpts.bail --no-mochaOpts.checkLeaks
```

Spowoduje to przekazanie następujących opcji Mocha:

```ts
{
    grep: ['my-test'],
    bail: true
    checkLeacks: false
}
```

Obsługiwane są następujące opcje Mocha:

#### require {#require}

<Option type="string|string[]" default="[]">

Opcja `require` jest przydatna, gdy chcesz dodać lub rozszerzyć jakąś podstawową funkcjonalność (opcja frameworka WebdriverIO).

</Option>

#### allowUncaught {#allowuncaught}

<Option type="boolean" default="false">

Propaguj nieprzechwycone błędy.

</Option>

#### bail {#bail}

<Option type="boolean" default="false">

Przerwij po pierwszym nieudanym teście.

</Option>

#### checkLeaks {#checkleaks}

<Option type="boolean" default="false">

Sprawdzaj wycieki zmiennych globalnych.

</Option>

#### delay {#delay}

<Option type="boolean" default="false">

Opóźnij wykonanie głównego zestawu testów (root suite).

</Option>

#### failHookAffectedTests {#failhookaffectedtests}

<Option type="boolean" default="true">

Raportuj każdy test pominięty przez nieudany hook `before` lub `beforeEach` jako niepowodzenie. WebdriverIO włącza tę opcję, aby zepsuty hook konfiguracyjny był widoczny przy każdej pominiętej przez niego specyfikacji. Ustaw ją na `false`, aby raportować tylko hook.

</Option>

#### fgrep {#fgrep}

<Option type="string" default="null">

Filtruj testy według podanego ciągu znaków.

</Option>

#### forbidOnly {#forbidonly}

<Option type="boolean" default="false">

Testy oznaczone jako `only` powodują niepowodzenie zestawu.

</Option>

#### forbidPending {#forbidpending}

<Option type="boolean" default="false">

Oczekujące (pending) testy powodują niepowodzenie zestawu.

</Option>

#### fullTrace {#fulltrace}

<Option type="boolean" default="false">

Pełny stacktrace w przypadku niepowodzenia.

</Option>

#### global {#global}

<Option type="string[]" default="[]">

Zmienne oczekiwane w zakresie globalnym.

</Option>

#### grep {#grep}

<Option type="RegExp|string" default="null">

Filtruj testy według podanego wyrażenia regularnego. Mocha 12 akceptuje w tym filtrze nowoczesne flagi RegExp (na przykład `s` lub `d`).

</Option>

#### invert {#invert}

<Option type="boolean" default="false">

Odwróć dopasowania filtra testów.

</Option>

#### maxParallelContexts {#maxparallelcontexts}

<Option type="number" default="os.cpus().length">

Liczba testów uruchamianych jednocześnie, gdy ustawiona jest opcja [`parallelMode`](#parallelmode). Zobacz [Testy równoległe w pliku spec](./ParallelTests.md#options).

</Option>

#### parallelMode {#parallelmode}

<Option type="'contexts' | 'userContexts'" default="undefined">

Uruchamiaj testy pliku spec jednocześnie, każdy we własnym kontekście przeglądania WebDriver BiDi. `'contexts'` współdzieli ciasteczka i pamięć (storage) między testami, `'userContexts'` je izoluje. Wymaga capability `'wdio:experimentalBiDiCommands': true`. Opcje `bail` i `retries` nie są obsługiwane w tym trybie. Zobacz [Testy równoległe w pliku spec](./ParallelTests.md).

</Option>

#### retries {#retries}

<Option type="number" default="0">

Liczba ponownych prób dla nieudanych testów.

</Option>

#### timeout {#timeout}

<Option type="number" default="30000">

Wartość progowa limitu czasu (w ms).

</Option>

## Korzystanie z Jasmine {#using-jasmine}

Najpierw zainstaluj pakiet adaptera z NPM:

```bash npm2yarn
npm install @wdio/jasmine-framework --save-dev
```

Następnie możesz skonfigurować środowisko Jasmine, ustawiając właściwość `jasmineOpts` w konfiguracji. Listę wszystkich opcji znajdziesz na [stronie projektu Jasmine](https://jasmine.github.io/api/edge/Configuration.html).

### Opcje Jasmine {#jasmine-options}

Poniższe opcje można zastosować w pliku `wdio.conf.js`, aby skonfigurować środowisko Jasmine za pomocą właściwości `jasmineOpts`. Więcej informacji o tych opcjach konfiguracyjnych znajdziesz w [dokumentacji Jasmine](https://jasmine.github.io/api/edge/Configuration). Możesz przekazać te opcje frameworka jako argumenty, np.:

```sh
wdio run wdio.conf.ts --jasmineOpts.grep "my test" --jasmineOpts.failSpecWithNoExpectations --no-jasmineOpts.random
```

Spowoduje to przekazanie następujących opcji Jasmine:

```ts
{
    grep: 'my test',
    failSpecWithNoExpectations: true,
    random: false
}
```

Obsługiwane są następujące opcje Jasmine:

#### defaultTimeoutInterval {#defaulttimeoutinterval}

<Option type="number" default="60000">

Domyślny limit czasu dla operacji Jasmine.

</Option>

#### helpers {#helpers}

<Option type="string[]" default="[]">

Tablica ścieżek plików (i globów) względnych do spec_dir, dołączanych przed specyfikacjami Jasmine.

</Option>

#### requires {#requires}

<Option type="string[]" default="[]">

Opcja `requires` jest przydatna, gdy chcesz dodać lub rozszerzyć jakąś podstawową funkcjonalność.

</Option>

#### random {#random}

<Option type="boolean" default="false">

Czy losować kolejność wykonywania specyfikacji. Domyślną wartością w samym Jasmine jest `true`, ale WebdriverIO uruchamia specyfikacje po kolei, chyba że ustawisz tę opcję.

</Option>

#### seed {#seed}

<Option type="Function" default="null">

Ziarno (seed) używane jako podstawa losowania. Wartość null powoduje, że ziarno jest wyznaczane losowo na początku wykonania.

</Option>

#### failSpecWithNoExpectations {#failspecwithnoexpectations}

<Option type="boolean" default="false">

Czy oznaczać specyfikację jako nieudaną, jeśli nie wykonała żadnych oczekiwań (expectations). Domyślnie specyfikacja, która nie wykonała żadnych oczekiwań, jest raportowana jako zaliczona. Ustawienie tej opcji na true spowoduje raportowanie takiej specyfikacji jako niepowodzenia.

</Option>

#### oneFailurePerSpec {#onefailureperspec}

<Option type="boolean" default="false">

Zatrzymaj specyfikację przy pierwszym nieudanym oczekiwaniu. Nieudany synchroniczny matcher natychmiast zatrzymuje specyfikację, a oczekiwany (awaited) asynchroniczny matcher zatrzymuje ją, gdy jego promise zostanie rozstrzygnięty. Pozostałe specyfikacje są uruchamiane dalej.

</Option>

#### specFilter {#specfilter}

<Option type="Function" default="(spec) => true">

Funkcja używana do filtrowania specyfikacji.

</Option>

#### grep {#grep-1}

<Option type="string|Regexp" default="null">

Uruchamiaj tylko testy pasujące do tego ciągu znaków lub wyrażenia regularnego. (Ma zastosowanie tylko wtedy, gdy nie ustawiono niestandardowej funkcji `specFilter`)

</Option>

#### invertGrep {#invertgrep}

<Option type="boolean" default="false">

Jeśli true, odwraca dopasowanie testów i uruchamia tylko testy, które nie pasują do wyrażenia użytego w `grep`. (Ma zastosowanie tylko wtedy, gdy nie ustawiono niestandardowej funkcji `specFilter`)

</Option>

#### stopOnSpecFailure {#stoponspecfailure}

<Option type="boolean" default="false">

Zatrzymaj plik spec przy pierwszej nieudanej specyfikacji (`it`): pozostałe specyfikacje pliku nie są uruchamiane, także w innych blokach `describe`. Inne pliki spec działają we własnych workerach i są kontynuowane.

</Option>

#### cleanStack {#cleanstack}

<Option type="boolean" default="true">

Usuń linie pakietów z `node_modules` ze stack trace'ów niepowodzeń.

</Option>

#### expectationResultHandler {#expectationresulthandler}

<Option type="Function" default="null">

Wywoływana z `(passed, assertion)` dla każdego oczekiwania, na przykład w celu wykonania zrzutu ekranu, gdy oczekiwanie się nie powiedzie. Jeśli funkcja rzuci wyjątek dla zaliczonego oczekiwania, oczekiwanie kończy się niepowodzeniem z tym błędem.

</Option>

### Asercje {#assertions}

W Jasmine globalne `expect` łączy matchery Jasmine i [matchery WebdriverIO](/docs/api/expect-webdriverio):

- Matchery Jasmine (`toBe`, `toEqual`, `toHaveBeenCalled`, …) oraz matchery dodawane za pomocą `jasmine.addMatchers` są synchroniczne. Zwracają `undefined`, więc nie potrzebujesz `await`.
- Matchery WebdriverIO, asynchroniczne matchery Jasmine (`toBeResolved`, `toBeRejectedWith`, …) oraz matchery dodawane za pomocą `jasmine.addAsyncMatchers` zwracają promise. Zawsze używaj z nimi `await`.

Używaj `expect()` dla obu rodzajów: samo przekazuje każdy matcher do `expect` lub `expectAsync` z Jasmine. `await expectAsync($('#logo')).toBeDisplayed()` również działa. W TypeScript dodanie `@wdio/jasmine-framework` do `types` udostępnia matchery WebdriverIO również w `expectAsync()`.

```js
it('checks the page', async () => {
    expect([1, 2]).toHaveSize(2)                                   // Jasmine, synchronicznie
    await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO, asynchronicznie
    await expect(loadData()).toBeResolved()                        // asynchroniczny matcher Jasmine
})
```

`toHaveSize` istnieje w obu bibliotekach. Matcher WebdriverIO działa na wartościach WebdriverIO: elemencie, tablicy elementów lub `Element[]` (na przykład wyniku `$$().filter()`), elemencie multi-remote, przeglądarce, kontekście przeglądania, mocku, wrapperze `some()` lub promise, takim jak łańcuchowe `$()`. Matcher Jasmine działa na wszystkich innych wartościach.

Asymetryczne matchery obu bibliotek działają zarówno w matcherach Jasmine, jak i WebdriverIO: `jasmine.any()`, `jasmine.objectContaining()`, `jasmine.stringMatching()`, … oraz `expect.any()`, `expect.stringContaining()`, `expect.oneOf()`, `expect.multiRemote()`, `expect.not.stringContaining()`, …. Aby użyć `some()`, zaimportuj je:

```js
import { some } from 'expect-webdriverio/api'

await expect(some($$('li'))).toHaveAttribute('data-state', 'on')
```

Części `expect` pochodzące z Jest nie są dostępne w Jasmine: matchery dostępne tylko w Jest, takie jak `toStrictEqual` czy `toHaveLength`, oraz `expect.soft()`. Aby dodać własny matcher, użyj `expect.extend()` w pliku spec lub w hooku `before` (zobacz [Własne matchery](/docs/custommatchers)), albo `jasmine.addMatchers` dla matchera synchronicznego i `jasmine.addAsyncMatchers` dla matchera asynchronicznego.

W TypeScript dodaj `jasmine` do `types`, zobacz [Konfiguracja TypeScript](/docs/typescript).

## Korzystanie z Cucumber {#using-cucumber}

Najpierw zainstaluj pakiet adaptera z NPM:

```bash npm2yarn
npm install @wdio/cucumber-framework --save-dev
```

Jeśli chcesz używać Cucumber, ustaw właściwość `framework` na `cucumber`, dodając `framework: 'cucumber'` do [pliku konfiguracyjnego](configurationfile).

Opcje dla Cucumber można podać w pliku konfiguracyjnym za pomocą `cucumberOpts`. Pełną listę opcji znajdziesz [tutaj](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-cucumber-framework#cucumberopts-options). Adapter używa Cucumber 13. Opcja `tagExpression` została usunięta; do filtrowania używaj `tags`. Zobacz [przewodnik migracji do v10](v10-migration#cucumber).

Aby szybko zacząć pracę z Cucumber, zajrzyj do naszego projektu [`cucumber-boilerplate`](https://github.com/webdriverio/cucumber-boilerplate), który zawiera wszystkie definicje kroków potrzebne na start, dzięki czemu od razu zaczniesz pisać pliki feature.

### Opcje Cucumber {#cucumber-options}

Poniższe opcje można zastosować w pliku `wdio.conf.js`, aby skonfigurować środowisko Cucumber za pomocą właściwości `cucumberOpts`:

:::tip Dostosowywanie opcji z wiersza poleceń
Opcje `cucumberOpts`, takie jak niestandardowe `tags` do filtrowania testów, można określić z wiersza poleceń. Robi się to w formacie `cucumberOpts.{optionName}="value"`.

Na przykład, jeśli chcesz uruchomić tylko testy oznaczone tagiem `@smoke`, możesz użyć następującego polecenia:

```sh
# Gdy chcesz uruchomić tylko testy oznaczone tagiem "@smoke"
npx wdio run ./wdio.conf.js --cucumberOpts.tags="@smoke"
npx wdio run ./wdio.conf.js --cucumberOpts.name="some scenario name" --cucumberOpts.failFast
```

To polecenie ustawia opcję `tags` w `cucumberOpts` na `@smoke`, dzięki czemu wykonywane są tylko testy z tym tagiem.

:::

#### backtrace {#backtrace}

<Option type="Boolean" default="false">

Pokazuj pełny backtrace dla błędów.

</Option>

#### requireModule {#requiremodule}

<Option type="string[]" default="[]">

Wczytaj moduły przed wczytaniem jakichkolwiek plików wspierających (support files).

</Option>
Przykład:

```js
cucumberOpts: {
    requireModule: ['@babel/register']
    // lub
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

Przerwij uruchomienie przy pierwszym niepowodzeniu.

</Option>

#### name {#name}

<Option type="RegExp[]" default="[]">

Wykonuj tylko scenariusze o nazwie pasującej do wyrażenia (można powtarzać).

</Option>

#### require {#require-1}

<Option type="string[]" default="[]">

Wczytaj pliki zawierające definicje kroków przed wykonaniem feature'ów. Możesz również podać glob do definicji kroków.

</Option>
Przykład:

```js
cucumberOpts: {
    require: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### import {#import}

<Option type="String[]" default="[]">

Ścieżki do kodu wspierającego (support code), dla ESM.

</Option>
Przykład:

```js
cucumberOpts: {
    import: [path.join(__dirname, 'step-definitions', 'my-steps.js')]
}
```

#### strict {#strict}

<Option type="boolean" default="true">

Oznacz uruchomienie jako nieudane przy oczekującym (pending) kroku. Domyślnie `true`, tak jak w Cucumber. Reportery nadal pokazują krok jako oczekujący (Cucumber pokazuje go jako ostrzeżenie), a worker loguje ostrzeżenie z nazwami scenariuszy zawierających oczekujący krok lub hook. Niezdefiniowany krok powoduje niepowodzenie uruchomienia również bez `strict`, chyba że [`ignoreUndefinedDefinitions`](#ignoreundefineddefinitions) ma wartość `true`.

</Option>

#### tags {#tags}

<Option type="String" default="">

Wykonuj tylko feature'y lub scenariusze z tagami pasującymi do wyrażenia. Plik feature bez pasującego scenariusza jest raportowany jako pominięty i nie uruchamia sesji przeglądarki.
Więcej szczegółów znajdziesz w [dokumentacji Cucumber](https://docs.cucumber.io/cucumber/api/#tag-expressions).

</Option>

#### timeout {#timeout-1}

<Option type="Number" default="60000">

Limit czasu w milisekundach dla definicji kroków.

</Option>

#### retry {#retry}

<Option type="Number" default="0">

Określ, ile razy ponawiać nieudane przypadki testowe.

</Option>

#### retryTagFilter {#retrytagfilter}

<Option type="String">

Ponawiaj tylko scenariusze z tagami pasującymi do wyrażenia tagów. Wymaga [`retry`](#retry).

</Option>

#### language {#language}

<Option type="String" default="en">

Domyślny język plików feature

</Option>

#### order {#order}

<Option type="String" default="defined">

Uruchamiaj scenariusze w kolejności z plików feature (`'defined'`) lub w kolejności losowej (`'random'`). Przy `'random:<seed>'`, na przykład `'random:42'`, losowa kolejność jest taka sama przy każdym uruchomieniu. Przy `'random'` log pokazuje ziarno danego uruchomienia (`Random order using seed: 42`).

</Option>

#### format {#format}

<Option type="string[]">

Nazwa i ścieżka pliku wyjściowego używanego formattera.
WebdriverIO obsługuje przede wszystkim tylko [Formattery](https://github.com/cucumber/cucumber-js/blob/main/docs/formatters.md), które zapisują wynik do pliku. Formattery nie działają z [`parallelMode`](#parallelmode-1).

</Option>

#### formatOptions {#formatoptions}

<Option type="object">

Opcje przekazywane do formatterów

</Option>

#### tagsInTitle {#tagsintitle}

<Option type="Boolean" default="false">

Dodaj tagi cucumber do nazwy feature'a lub scenariusza

</Option>
***Pamiętaj, że jest to opcja specyficzna dla @wdio/cucumber-framework i nie jest rozpoznawana przez samo cucumber-js***<br/>

#### ignoreUndefinedDefinitions {#ignoreundefineddefinitions}

<Option type="Boolean" default="false">

Raportuj niezdefiniowany krok jako oczekujący (pending), z ` (undefined step)` na końcu jego tytułu, i nie oznaczaj z jego powodu uruchomienia jako nieudanego.

</Option>
***Pamiętaj, że jest to opcja specyficzna dla @wdio/cucumber-framework i nie jest rozpoznawana przez samo cucumber-js***<br/>

#### failAmbiguousDefinitions {#failambiguousdefinitions}

<Option type="Boolean" default="false">

Raportuj niejednoznaczny krok (krok pasujący do więcej niż jednej definicji kroku) jako nieudany, wraz z listą pasujących definicji kroków. Przy `false` krok jest raportowany jako pominięty, z listą jako powodem. W obu przypadkach uruchomienie kończy się niepowodzeniem. Wyjątek: bez `parallelMode` uruchomienie kończy się sukcesem przy `ignoreUndefinedDefinitions: true` i `failAmbiguousDefinitions: false`.

</Option>
***Pamiętaj, że jest to opcja specyficzna dla @wdio/cucumber-framework i nie jest rozpoznawana przez samo cucumber-js***<br/>

#### profiles {#profiles}

<Option type="string[]" default="[]">

Profile z pliku konfiguracyjnego Cucumber, których należy użyć.

</Option>
Cucumber łączy wartości w następującej kolejności: wartości domyślne Cucumber, następnie profile lub plik konfiguracyjny (bez [`file`](#file) — domyślny plik Cucumber w folderze roboczym, na przykład `cucumber.js`), a następnie `cucumberOpts`. Wartość w `cucumberOpts` ma więc pierwszeństwo przed profilem, a wartość z profilu ma pierwszeństwo przed wartością domyślną Cucumber. `tags` i `retryTagFilter` z obu źródeł są łączone za pomocą `and`, a listy (na przykład `require`, `import`, `name`) są sumowane. Folder w `require` lub `import` profilu nie jest wczytywany (użyj globu). Opcje `paths`, `requireModule` i `loader` z profilu lub pliku konfiguracyjnego nie są używane: pliki feature pochodzą ze `specs`, moduły z `cucumberOpts.requireModule`, a worker loguje ostrzeżenie. Opcje `parallel` i `shard` z profilu również nie są używane (to WebdriverIO uruchamia workery), a profil nie włącza `publish`: ustaw tę opcję w `cucumberOpts`.

#### file {#file}

<Option type="string | false" default="undefined">

Ścieżka do pliku konfiguracyjnego Cucumber do wczytania (bezwzględna lub względem folderu roboczego) albo `false`, aby nie wczytywać żadnego. Bez tej opcji Cucumber szuka swoich domyślnych plików konfiguracyjnych.

</Option>

#### dryRun {#dryrun}

<Option type="Boolean" default="false">

Nie uruchamiaj żadnego kroku ani hooka: Cucumber jedynie dopasowuje każdy krok do jego definicji kroków, więc niezdefiniowane i niejednoznaczne kroki są nadal raportowane. Uruchomienie nie kończy się niepowodzeniem.

</Option>

#### worldParameters {#worldparameters}

<Option type="object" default="{}">

Parametry dla Twojego World, dostępne jako `this.parameters`.

</Option>

#### scenarioLevelReporter {#scenariolevelreporter}

<Option type="Boolean" default="false">

Raportuj każdy scenariusz jako jeden test. Jego kroki i hooki nie są raportowane. `BeforeAll` / `AfterAll` jest nadal raportowany, jako hook feature'a.

</Option>
***Pamiętaj, że jest to opcja specyficzna dla @wdio/cucumber-framework i nie jest rozpoznawana przez samo cucumber-js***<br/>

#### parallelMode {#parallelmode-1}

<Option type="'contexts' | 'userContexts'" default="undefined">

Uruchamiaj scenariusze pliku feature jednocześnie, każdy we własnym kontekście przeglądania WebDriver BiDi. `'contexts'` współdzieli ciasteczka i pamięć (storage) między scenariuszami, `'userContexts'` je izoluje. Wymaga capability `'wdio:experimentalBiDiCommands': true`. Zobacz [Testy równoległe w pliku spec](./ParallelTests.md).

</Option>
***Pamiętaj, że jest to opcja specyficzna dla @wdio/cucumber-framework i nie jest rozpoznawana przez samo cucumber-js***<br/>

#### maxParallelContexts {#maxparallelcontexts-1}

<Option type="number" default="os.cpus().length">

Liczba scenariuszy uruchamianych jednocześnie, gdy ustawiona jest opcja [`parallelMode`](#parallelmode-1). Zobacz [Testy równoległe w pliku spec](./ParallelTests.md#options).

</Option>
***Pamiętaj, że jest to opcja specyficzna dla @wdio/cucumber-framework i nie jest rozpoznawana przez samo cucumber-js***<br/>

### Pomijanie testów w cucumber {#skipping-tests-in-cucumber}

Pamiętaj, że jeśli chcesz pominąć test, korzystając ze standardowych możliwości filtrowania testów cucumber dostępnych w `cucumberOpts`, zrobisz to dla wszystkich przeglądarek i urządzeń skonfigurowanych w capabilities. Aby móc pomijać scenariusze tylko dla określonych kombinacji capabilities, bez uruchamiania sesji, jeśli nie jest to konieczne, webdriverio udostępnia następującą specjalną składnię tagów dla cucumber:

`@skip([condition])`

gdzie condition to opcjonalna kombinacja właściwości capabilities wraz z ich wartościami, które — gdy **wszystkie** zostaną dopasowane — spowodują pominięcie oznaczonego scenariusza lub feature'a. Oczywiście możesz dodać kilka tagów do scenariuszy i feature'ów, aby pomijać testy w kilku różnych warunkach.

Możesz również użyć adnotacji '@skip', aby pominąć testy bez zmieniania `tags`. W takim przypadku pominięte testy zostaną wyświetlone w raporcie z testów.

Oto kilka przykładów tej składni:
- `@skip` lub `@skip()`: zawsze pominie oznaczony element
- `@skip(browserName="chrome")`: test nie zostanie wykonany w przeglądarkach chrome.
- `@skip(browserName="firefox";platformName="linux")`: pominie test przy uruchomieniach firefox na linuxie.
- `@skip(browserName=["chrome","firefox"])`: oznaczone elementy zostaną pominięte zarówno dla przeglądarek chrome, jak i firefox.
- `@skip(browserName=/i.*explorer/)`: capabilities z przeglądarkami pasującymi do wyrażenia regularnego zostaną pominięte (np. `iexplorer`, `internet explorer`, `internet-explorer`, ...).

### Importowanie helperów definicji kroków {#import-step-definition-helper}

Aby używać helperów definicji kroków, takich jak `Given`, `When` czy `Then`, lub hooków, należy je zaimportować z `@cucumber/cucumber`, np. tak:

```js
import { Given, When, Then } from '@cucumber/cucumber'
```

Jeśli jednak używasz już Cucumber do innych rodzajów testów niezwiązanych z WebdriverIO, dla których używasz określonej wersji, musisz importować te helpery w testach e2e z pakietu WebdriverIO Cucumber, np.:

```js
import { Given, When, Then, world, context } from '@wdio/cucumber-framework'
```

Dzięki temu używasz właściwych helperów w ramach frameworka WebdriverIO i możesz korzystać z niezależnej wersji Cucumber do innych rodzajów testowania.

### Publikowanie raportu {#publishing-report}

Cucumber udostępnia funkcję publikowania raportów z uruchomień testów na `https://reports.cucumber.io/`, którą można kontrolować, ustawiając flagę `publish` w `cucumberOpts` lub konfigurując zmienną środowiskową `CUCUMBER_PUBLISH_TOKEN`. Jednak gdy używasz `WebdriverIO` do wykonywania testów, to podejście ma ograniczenie. Raporty są aktualizowane osobno dla każdego pliku feature, co utrudnia przeglądanie skonsolidowanego raportu.

Aby obejść to ograniczenie, wprowadziliśmy w `@wdio/cucumber-framework` metodę opartą na promise o nazwie `publishCucumberReport`. Metodę tę należy wywołać w hooku `onComplete`, który jest najlepszym miejscem do jej wywołania. `publishCucumberReport` wymaga podania katalogu, w którym przechowywane są raporty cucumber message.

Raporty `cucumber message` możesz generować, konfigurując opcję `format` w `cucumberOpts`. Zdecydowanie zaleca się podanie dynamicznej nazwy pliku w opcji formatu `cucumber message`, aby zapobiec nadpisywaniu raportów i zapewnić dokładne zapisanie każdego uruchomienia testów.

Przed użyciem tej funkcji upewnij się, że ustawiono następujące zmienne środowiskowe:
- CUCUMBER_PUBLISH_REPORT_URL: URL, pod którym chcesz opublikować raport Cucumber. Jeśli nie zostanie podany, zostanie użyty domyślny URL 'https://messages.cucumber.io/api/reports'.
- CUCUMBER_PUBLISH_REPORT_TOKEN: Token autoryzacyjny wymagany do opublikowania raportu. Jeśli ten token nie zostanie ustawiony, funkcja zakończy działanie bez publikowania raportu.

Oto przykład niezbędnej konfiguracji i kodu implementacji:

```javascript
import { v4 as uuidv4 } from 'uuid'
import { publishCucumberReport } from '@wdio/cucumber-framework';

export const config = {
    // ... Inne opcje konfiguracyjne
    cucumberOpts: {
        // ... Konfiguracja opcji Cucumber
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

Pamiętaj, że `./reports/` to katalog, w którym będą przechowywane raporty `cucumber message`.

## Korzystanie z Vitest {#using-vitest}

`@wdio/vitest-framework` uruchamia specyfikacje napisane w składni [Vitest](https://vitest.dev/) za pomocą testrunnera WDIO. Używaj go, gdy chcesz korzystać z API Vitest, zwłaszcza z [fixtures](pageobjects#page-objects-as-fixtures) i `test.concurrent`. W pozostałych przypadkach domyślnym wyborem jest Mocha. Przewodnik [Framework Vitest](vitest-framework) opisuje opcje, zmienne globalne, hooki, mockowanie, snapshoty, ponawianie i ograniczenia.

W przypadku nowego projektu E2E dla web lub mobile uruchom `npm init wdio@latest . -- --framework vitest` albo wybierz Vitest w kreatorze. W przypadku istniejącego projektu uruchom `npx wdio install framework vitest`. Polecenie instaluje adapter i `vitest` oraz ustawia `framework: 'vitest'`. Nie dodaje `vitestOpts`.

Aby samodzielnie zainstalować pakiety, wykonaj poniższe kroki.

Zainstaluj z NPM pakiet adaptera, `@wdio/local-runner` oraz `vitest`:

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner vitest --save-dev
```

Następnie ustaw `framework: 'vitest'` w [pliku konfiguracyjnym](configurationfile):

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

Uruchom go za pomocą `npx wdio run wdio.conf.ts`.

## Korzystanie z Serenity/JS {#using-serenityjs}

[Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) to framework open source zaprojektowany, aby testy akceptacyjne i regresyjne złożonych systemów oprogramowania były szybsze, bardziej oparte na współpracy i łatwiejsze do skalowania.

Dla zestawów testów WebdriverIO Serenity/JS oferuje:
- [Rozszerzone raportowanie](https://serenity-js.org/handbook/reporting/?pk_campaign=wdio8&pk_source=webdriver.io) - Możesz używać Serenity/JS
  jako bezpośredniego zamiennika dowolnego wbudowanego frameworka WebdriverIO, aby tworzyć szczegółowe raporty z wykonania testów oraz żywą dokumentację projektu.
- [API wzorca Screenplay](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) - Aby Twój kod testowy był przenośny i wielokrotnego użytku między projektami i zespołami,
  Serenity/JS udostępnia opcjonalną [warstwę abstrakcji](https://serenity-js.org/api/webdriverio?pk_campaign=wdio8&pk_source=webdriver.io) nad natywnymi API WebdriverIO.
- [Biblioteki integracyjne](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io) - Dla zestawów testów zgodnych ze wzorcem Screenplay
  Serenity/JS udostępnia również opcjonalne biblioteki integracyjne, które pomagają pisać [testy API](https://serenity-js.org/api/rest/?pk_campaign=wdio8&pk_source=webdriver.io),
  [zarządzać lokalnymi serwerami](https://serenity-js.org/api/local-server/?pk_campaign=wdio8&pk_source=webdriver.io), [wykonywać asercje](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io) i wiele więcej!

![Serenity BDD Report Example](/img/serenity-bdd-reporter.png)

### Instalacja Serenity/JS {#installing-serenityjs}

Aby dodać Serenity/JS do [istniejącego projektu WebdriverIO](https://webdriver.io/docs/gettingstarted), zainstaluj z NPM następujące moduły Serenity/JS:

```sh npm2yarn
npm install @serenity-js/{core,web,webdriverio,assertions,console-reporter,serenity-bdd} --save-dev
```

Dowiedz się więcej o modułach Serenity/JS:
- [`@serenity-js/core`](https://serenity-js.org/api/core/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/web`](https://serenity-js.org/api/web/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/webdriverio`](https://serenity-js.org/api/webdriverio/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/assertions`](https://serenity-js.org/api/assertions/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/console-reporter`](https://serenity-js.org/api/console-reporter/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io)

### Konfiguracja Serenity/JS {#configuring-serenityjs}

Aby włączyć integrację z Serenity/JS, skonfiguruj WebdriverIO w następujący sposób:

<Tabs>
<TabItem value="wdio-conf-typescript" label="TypeScript" default>

```typescript title="wdio.conf.ts"
import { WebdriverIOConfig } from '@serenity-js/webdriverio';

export const config: WebdriverIOConfig = {

    // Poinstruuj WebdriverIO, aby używał frameworka Serenity/JS
    framework: '@serenity-js/webdriverio',

    // Konfiguracja Serenity/JS
    serenity: {
        // Skonfiguruj Serenity/JS, aby używał odpowiedniego adaptera dla Twojego test runnera
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // Zarejestruj usługi raportowania Serenity/JS, czyli tzw. "ekipę techniczną" (stage crew)
        crew: [
            // Opcjonalnie: wypisuj wyniki wykonania testów na standardowe wyjście
            '@serenity-js/console-reporter',

            // Opcjonalnie: generuj raporty Serenity BDD i żywą dokumentację (HTML)
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],

            // Opcjonalnie: automatycznie wykonuj zrzuty ekranu przy nieudanej interakcji
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // Skonfiguruj runner Cucumber
    cucumberOpts: {
        // zobacz opcje konfiguracyjne Cucumber poniżej
    },

    // ... lub runner Jasmine
    jasmineOpts: {
        // zobacz opcje konfiguracyjne Jasmine poniżej
    },

    // ... lub runner Mocha
    mochaOpts: {
        // zobacz opcje konfiguracyjne Mocha poniżej
    },

    runner: 'local',

    // Dowolna inna konfiguracja WebdriverIO
};
```

</TabItem>
<TabItem value="wdio-conf-javascript" label="JavaScript">

```typescript title="wdio.conf.js"
export const config = {

    // Poinstruuj WebdriverIO, aby używał frameworka Serenity/JS
    framework: '@serenity-js/webdriverio',

    // Konfiguracja Serenity/JS
    serenity: {
        // Skonfiguruj Serenity/JS, aby używał odpowiedniego adaptera dla Twojego test runnera
        runner: 'cucumber',
        // runner: 'mocha',
        // runner: 'jasmine',

        // Zarejestruj usługi raportowania Serenity/JS, czyli tzw. "ekipę techniczną" (stage crew)
        crew: [
            '@serenity-js/console-reporter',
            '@serenity-js/serenity-bdd',
            [ '@serenity-js/core:ArtifactArchiver', { outputDirectory: 'target/site/serenity' } ],
            [ '@serenity-js/web:Photographer', { strategy: 'TakePhotosOfFailures' } ],
        ]
    },

    // Skonfiguruj runner Cucumber
    cucumberOpts: {
        // zobacz opcje konfiguracyjne Cucumber poniżej
    },

    // ... lub runner Jasmine
    jasmineOpts: {
        // zobacz opcje konfiguracyjne Jasmine poniżej
    },

    // ... lub runner Mocha
    mochaOpts: {
        // zobacz opcje konfiguracyjne Mocha poniżej
    },

    runner: 'local',

    // Dowolna inna konfiguracja WebdriverIO
};
```

</TabItem>
</Tabs>

Dowiedz się więcej o:
- [Opcjach konfiguracyjnych Cucumber w Serenity/JS](https://serenity-js.org/api/cucumber-adapter/interface/CucumberConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Opcjach konfiguracyjnych Jasmine w Serenity/JS](https://serenity-js.org/api/jasmine-adapter/interface/JasmineConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Opcjach konfiguracyjnych Mocha w Serenity/JS](https://serenity-js.org/api/mocha-adapter/interface/MochaConfig/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Pliku konfiguracyjnym WebdriverIO](configurationfile)

### Generowanie raportów Serenity BDD i żywej dokumentacji {#producing-serenity-bdd-reports-and-living-documentation}

[Raporty Serenity BDD i żywa dokumentacja](https://serenity-bdd.github.io/docs/reporting/the_serenity_reports) są generowane przez [Serenity BDD CLI](https://github.com/serenity-bdd/serenity-core/tree/main/serenity-cli),
program w Javie pobierany i zarządzany przez moduł [`@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io).

Aby generować raporty Serenity BDD, Twój zestaw testów musi:
- pobrać Serenity BDD CLI, wywołując `serenity-bdd update`, które zapisuje `jar` CLI lokalnie w pamięci podręcznej
- generować pośrednie raporty Serenity BDD w formacie `.json`, rejestrując [`SerenityBDDReporter`](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io) zgodnie z [instrukcjami konfiguracji](#configuring-serenityjs)
- wywołać Serenity BDD CLI, gdy chcesz wygenerować raport, za pomocą `serenity-bdd run`

Wzorzec używany we wszystkich [szablonach projektów Serenity/JS](https://serenity-js.org/handbook/project-templates/?pk_campaign=wdio8&pk_source=webdriver.io#webdriverio) opiera się
na użyciu:
- skryptu NPM [`postinstall`](https://docs.npmjs.com/cli/v9/using-npm/scripts#life-cycle-operation-order) do pobrania Serenity BDD CLI
- [`npm-failsafe`](https://www.npmjs.com/package/npm-failsafe) do uruchomienia procesu raportowania nawet wtedy, gdy sam zestaw testów zakończył się niepowodzeniem (czyli właśnie wtedy, gdy raporty z testów są najbardziej potrzebne...).
- [`rimraf`](https://www.npmjs.com/package/rimraf) jako wygodnej metody usuwania raportów z testów pozostałych po poprzednim uruchomieniu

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

Aby dowiedzieć się więcej o `SerenityBDDReporter`, zapoznaj się z:
- instrukcjami instalacji w [dokumentacji `@serenity-js/serenity-bdd`](https://serenity-js.org/api/serenity-bdd/?pk_campaign=wdio8&pk_source=webdriver.io),
- przykładami konfiguracji w [dokumentacji API `SerenityBDDReporter`](https://serenity-js.org/api/serenity-bdd/class/SerenityBDDReporter/?pk_campaign=wdio8&pk_source=webdriver.io),
- [przykładami Serenity/JS na GitHubie](https://github.com/serenity-js/serenity-js/tree/main/examples).

### Korzystanie z API wzorca Screenplay w Serenity/JS {#using-serenityjs-screenplay-pattern-apis}

[Wzorzec Screenplay](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io) to innowacyjne, skoncentrowane na użytkowniku podejście do pisania wysokiej jakości automatycznych testów akceptacyjnych. Prowadzi Cię w stronę efektywnego wykorzystania warstw abstrakcji,
pomaga, aby Twoje scenariusze testowe oddawały język biznesowy Twojej domeny, i zachęca Twój zespół do dobrych nawyków w zakresie testowania i inżynierii oprogramowania.

Domyślnie, gdy zarejestrujesz `@serenity-js/webdriverio` jako `framework` WebdriverIO,
Serenity/JS konfiguruje domyślną [obsadę](https://serenity-js.org/api/core/class/Cast/?pk_campaign=wdio8&pk_source=webdriver.io) [aktorów](https://serenity-js.org/api/core/class/Actor/?pk_campaign=wdio8&pk_source=webdriver.io),
w której każdy aktor może:
- [`BrowseTheWebWithWebdriverIO`](https://serenity-js.org/api/webdriverio/class/BrowseTheWebWithWebdriverIO/?pk_campaign=wdio8&pk_source=webdriver.io)
- [`TakeNotes.usingAnEmptyNotepad()`](https://serenity-js.org/api/core/class/TakeNotes/?pk_campaign=wdio8&pk_source=webdriver.io)

To powinno wystarczyć, aby zacząć wprowadzać scenariusze testowe zgodne ze wzorcem Screenplay nawet do istniejącego zestawu testów, na przykład:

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

Aby dowiedzieć się więcej o wzorcu Screenplay, zajrzyj do:
- [Wzorzec Screenplay](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
- [Testowanie aplikacji webowych z Serenity/JS](https://serenity-js.org/handbook/web-testing/?pk_campaign=wdio8&pk_source=webdriver.io)
- ["BDD in Action, Second Edition"](https://www.manning.com/books/bdd-in-action-second-edition)