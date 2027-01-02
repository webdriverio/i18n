---
id: configurationfile
title: Plik konfiguracyjny
description: "Przejrzyj opatrzony komentarzami przykładowy plik wdio.conf.js, który zawiera wszystkie obsługiwane opcje testrunnera, capabilities i hooki wraz z objaśnieniami."
---

Plik konfiguracyjny zawiera wszystkie informacje niezbędne do uruchomienia zestawu testów. Jest to moduł NodeJS, który eksportuje obiekt JSON.

Oto przykładowa konfiguracja ze wszystkimi obsługiwanymi właściwościami i dodatkowymi informacjami:

```js
export const config = {

    // ==================================
    // Gdzie mają zostać uruchomione testy
    // ==================================
    //
    runner: 'local',
    //
    // =====================
    // Konfiguracja serwera
    // =====================
    // Adres hosta działającego serwera Selenium. Ta informacja jest zwykle zbędna, ponieważ
    // WebdriverIO automatycznie łączy się z localhost. Również jeśli korzystasz z jednej z
    // obsługiwanych usług chmurowych, takich jak Sauce Labs, Browserstack, Testing Bot lub TestMu AI (dawniej LambdaTest),
    // nie musisz definiować informacji o hoście i porcie (ponieważ WebdriverIO potrafi je ustalić
    // na podstawie Twojego użytkownika i klucza). Jeśli jednak korzystasz z prywatnego backendu
    // Selenium, powinieneś zdefiniować tutaj `hostname`, `port` i `path`.
    //
    hostname: 'localhost',
    port: 4444,
    path: '/',
    // Protokół: http | https
    // protocol: 'http',
    //
    // =================
    // Dostawcy usług
    // =================
    // WebdriverIO obsługuje Sauce Labs, Browserstack, Testing Bot i TestMu AI (dawniej LambdaTest). (Inni dostawcy
    // chmurowi również powinni działać.) Te usługi definiują określone wartości `user` i `key` (lub klucz dostępu),
    // które musisz tutaj podać, aby połączyć się z tymi usługami.
    //
    user: 'webdriverio',
    key:  'xxxxxxxxxxxxxxxx-xxxxxx-xxxxx-xxxxxxxxx',

    // Jeśli uruchamiasz testy w Sauce Labs, możesz określić region, w którym mają być uruchamiane,
    // za pomocą właściwości `region`. Dostępne skróty regionów to `us` (domyślny) i `eu`.
    // Regiony te są używane w chmurze maszyn wirtualnych Sauce Labs oraz w Sauce Labs Real Device Cloud.
    // Jeśli nie podasz regionu, domyślnie zostanie użyty `us`.
    region: 'us',
    //
    // Sauce Labs oferuje [usługę headless](https://saucelabs.com/products/web-testing/sauce-headless-testing),
    // która pozwala uruchamiać testy w Chrome i Firefox w trybie headless.
    //
    headless: false,
    //
    // ==================
    // Określenie plików testowych
    // ==================
    // Zdefiniuj, które specyfikacje testów mają zostać uruchomione. Wzorzec jest względny
    // wobec katalogu uruchamianego pliku konfiguracyjnego.
    //
    // Specyfikacje są definiowane jako tablica plików spec (opcjonalnie z użyciem symboli wieloznacznych,
    // które zostaną rozwinięte). Testy z każdego pliku spec zostaną uruchomione w osobnym
    // procesie roboczym. Aby grupa plików spec była uruchamiana w tym samym procesie
    // roboczym, umieść je w tablicy wewnątrz tablicy specs.
    //
    // Ścieżka plików spec zostanie rozwiązana względem katalogu
    // pliku konfiguracyjnego, chyba że jest bezwzględna.
    //
    specs: [
        'test/spec/**',
        ['group/spec/**']
    ],
    // Wzorce do wykluczenia.
    exclude: [
        'test/spec/multibrowser/**',
        'test/spec/mobile/**'
    ],
    //
    // ============
    // Capabilities
    // ============
    // Zdefiniuj tutaj swoje capabilities. WebdriverIO może uruchamiać wiele capabilities jednocześnie.
    // W zależności od liczby capabilities WebdriverIO uruchamia kilka sesji
    // testowych. W ramach `capabilities` możesz nadpisać, które pliki są uruchamiane, za pomocą
    // `wdio:specs` i `wdio:exclude`, aby przypisać określone specyfikacje do określonej capability.
    //
    // Najpierw możesz zdefiniować, ile instancji ma zostać uruchomionych jednocześnie. Załóżmy,
    // że masz 3 różne capabilities (Chrome, Firefox i Safari) i ustawiłeś
    // `maxInstances` na 1. wdio uruchomi 3 procesy.
    //
    // Zatem jeśli masz 10 plików spec i ustawisz `maxInstances` na 10, wszystkie pliki spec
    // zostaną przetestowane jednocześnie i zostanie uruchomionych 30 procesów.
    //
    // Ta właściwość określa, ile capabilities z tego samego testu ma uruchamiać testy.
    //
    maxInstances: 10,
    //
    // Lub ustaw limit uruchamiania testów z określoną capability.
    maxInstancesPerCapability: 10,
    //
    // Wstawia globalne obiekty WebdriverIO (np. `browser`, `$` i `$$`) do środowiska globalnego.
    // Jeśli ustawisz `false`, powinieneś importować je z `@wdio/globals`. Uwaga: WebdriverIO nie
    // obsługuje wstrzykiwania globalnych obiektów specyficznych dla frameworka testowego.
    //
    injectGlobals: true,
    //
    // Jeśli masz problem z zebraniem wszystkich ważnych capabilities, sprawdź
    // konfigurator platformy Sauce Labs - świetne narzędzie do konfigurowania capabilities:
    // https://docs.saucelabs.com/basics/platform-configurator
    //
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': {
        // aby uruchomić chrome w trybie headless, wymagane są następujące flagi
        // (zobacz https://developers.google.com/web/updates/2017/04/headless-chrome)
        // args: ['--headless', '--disable-gpu'],
        }
        //
        // Parametr do ignorowania niektórych lub wszystkich domyślnych flag
        // - jeśli wartość to true: ignoruje wszystkie 'domyślne flagi' DevTools i 'domyślne argumenty' Puppeteer
        // - jeśli wartość to tablica: DevTools filtruje podane domyślne argumenty
        // 'wdio:devtoolsOptions': {
        //    ignoreDefaultArgs: true,
        //    ignoreDefaultArgs: ['--disable-sync', '--disable-extensions'],
        // }
    }, {
        // maxInstances można nadpisać dla każdej capability. Jeśli więc masz wewnętrzny grid Selenium
        // z dostępnymi tylko 5 instancjami firefox, możesz upewnić się, że jednocześnie
        // nie zostanie uruchomionych więcej niż 5 instancji.
        'wdio:maxInstances': 5,
        browserName: 'firefox',
        'wdio:specs': [
            'test/ffOnly/*'
        ],
        'moz:firefoxOptions': {
          // flaga aktywująca tryb headless w Firefox (zobacz https://github.com/mozilla/geckodriver/blob/master/README.md#firefox-capabilities, aby uzyskać więcej informacji o moz:firefoxOptions)
          // args: ['-headless']
        },
        // Jeśli podano outputDir, WebdriverIO może przechwytywać logi sesji sterownika
        // można skonfigurować, które logTypes mają zostać wykluczone.
        // excludeDriverLogs: ['*'], // przekaż '*', aby wykluczyć wszystkie logi sesji sterownika
        excludeDriverLogs: ['bugreport', 'server'],
        //
        // Parametr do ignorowania niektórych lub wszystkich domyślnych argumentów Puppeteer
        // ignoreDefaultArgs: ['-foreground'], // ustaw wartość na true, aby zignorować wszystkie domyślne argumenty
    }],
    //
    // Dodatkowa lista argumentów node używanych podczas uruchamiania procesów potomnych
    execArgv: [],
    //
    // ===================
    // Konfiguracja testów
    // ===================
    // Zdefiniuj tutaj wszystkie opcje istotne dla instancji WebdriverIO
    //
    // Poziom szczegółowości logowania: trace | debug | info | warn | error | silent
    logLevel: 'info',
    //
    // Ustaw określone poziomy logowania dla poszczególnych loggerów
    // użyj poziomu 'silent', aby wyłączyć logger
    logLevels: {
        webdriver: 'info',
        '@wdio/appium-service': 'info'
    },
    //
    // Ustaw katalog, w którym mają być przechowywane wszystkie logi
    outputDir: __dirname,
    //
    // Jeśli chcesz uruchamiać testy tylko do momentu, gdy określona liczba testów zakończy się niepowodzeniem, użyj
    // bail (domyślnie 0 - bez przerywania, uruchom wszystkie testy).
    bail: 0,
    //
    // Zatrzymaj przebieg testów, gdy trwa on dłużej niż podana liczba milisekund, licząc od startu
    // pierwszego pliku spec. Uruchomione pliki spec są kończone, a hooki onComplete nadal się wykonują, dzięki czemu
    // reportery mogą zapisać swoje wyniki, zanim np. timeout zadania CI zabije proces
    // (domyślnie 0 - bez limitu).
    globalTimeout: 0,
    //
    // Ustaw bazowy URL, aby skrócić wywołania polecenia `url()`. Jeśli parametr `url` zaczyna się
    // od `/`, `baseUrl` jest dodawany na początku, bez części ścieżki z `baseUrl`.
    //
    // Jeśli parametr `url` zaczyna się bez schematu lub `/` (np. `some/path`), `baseUrl`
    // jest dodawany bezpośrednio na początku.
    baseUrl: 'http://localhost:8080',
    //
    // Domyślny timeout dla wszystkich poleceń waitForXXX.
    waitforTimeout: 1000,
    //
    // Dodaj pliki do obserwowania (np. kod aplikacji lub page objects) podczas uruchamiania polecenia `wdio`
    // z flagą `--watch`. Obsługiwane są wzorce glob.
    filesToWatch: [
        // np. uruchom ponownie testy, jeśli zmienię kod aplikacji
        // './app/**/*.js'
    ],
    //
    // Framework, z którym chcesz uruchamiać swoje specyfikacje.
    // Obsługiwane są: 'mocha', 'jasmine', 'cucumber' i 'vitest'
    // Zobacz także: https://webdriver.io/docs/frameworks.html
    //
    // Przed uruchomieniem testów upewnij się, że masz zainstalowany pakiet adaptera wdio dla danego frameworka.
    framework: 'mocha',
    //
    // Liczba ponownych prób uruchomienia całego pliku spec, gdy zakończy się on niepowodzeniem jako całość
    specFileRetries: 1,
    // Opóźnienie w sekundach między kolejnymi próbami ponownego uruchomienia pliku spec
    specFileRetriesDelay: 0,
    // Czy ponawiane pliki spec mają być uruchamiane natychmiast, czy odkładane na koniec kolejki
    specFileRetriesDeferred: false,
    //
    // Reporter testów dla stdout.
    // Jedynym domyślnie obsługiwanym jest 'dot'
    // Zobacz także: https://webdriver.io/docs/dot-reporter.html i kliknij "Reporters" w lewej kolumnie
    reporters: [
        'dot',
        ['allure', {
            //
            // Jeśli używasz reportera "allure", powinieneś zdefiniować katalog, w którym
            // WebdriverIO ma zapisywać wszystkie raporty allure.
            outputDir: './'
        }]
    ],
    //
    // Opcje przekazywane do Mocha.
    // Pełną listę znajdziesz na: http://mochajs.org
    mochaOpts: {
        ui: 'bdd'
    },
    //
    // Opcje przekazywane do Jasmine.
    // Zobacz także: https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-jasmine-framework#jasmineopts-options
    jasmineOpts: {
        //
        // Domyślny timeout Jasmine
        defaultTimeoutInterval: 5000,
        //
        // Framework Jasmine pozwala przechwycić każdą asercję, aby zalogować stan aplikacji
        // lub strony w zależności od wyniku. Na przykład bardzo przydatne jest robienie zrzutu ekranu za każdym razem,
        // gdy asercja się nie powiedzie.
        expectationResultHandler: function(passed, assertion) {
            // zrób coś
        },
        //
        // Skorzystaj z funkcjonalności grep specyficznej dla Jasmine
        grep: null,
        invertGrep: null
    },
    //
    // Jeśli używasz Cucumber, musisz określić, gdzie znajdują się definicje kroków.
    // Zobacz także: https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-cucumber-framework#cucumberopts-options
    cucumberOpts: {
        require: [],        // <string[]> (plik/katalog) wczytaj pliki przed wykonaniem features
        backtrace: false,   // <boolean> pokaż pełny backtrace dla błędów
        compiler: [],       // <string[]> ("extension:module") wczytaj pliki z podanym ROZSZERZENIEM po wczytaniu MODUŁU (powtarzalne)
        dryRun: false,      // <boolean> wywołaj formatery bez wykonywania kroków
        failFast: false,    // <boolean> przerwij przebieg przy pierwszym niepowodzeniu
        snippets: true,     // <boolean> ukryj fragmenty definicji kroków dla oczekujących kroków
        source: true,       // <boolean> ukryj URI źródeł
        strict: true,       // <boolean> zakończ przebieg niepowodzeniem przy oczekującym kroku
        tags: '',           // <string> (wyrażenie) wykonuj tylko features lub scenariusze z tagami pasującymi do wyrażenia
        timeout: 60000,     // <number> timeout dla definicji kroków
        ignoreUndefinedDefinitions: false, // <boolean> Włącz tę opcję, aby traktować niezdefiniowane definicje jako ostrzeżenia.
        scenarioLevelReporter: false // Włącz tę opcję, aby webdriver.io zachowywał się tak, jakby testami były scenariusze, a nie kroki.
    },
    // Określ niestandardową ścieżkę tsconfig - WDIO używa `tsx` do kompilowania plików TypeScript
    // Twój TSConfig jest automatycznie wykrywany z bieżącego katalogu roboczego,
    // ale możesz określić tutaj niestandardową ścieżkę lub ustawić zmienną środowiskową TSX_TSCONFIG_PATH
    // Zobacz dokumentację `tsx`: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path
    //
    // Uwaga: To ustawienie zostanie nadpisane przez zmienną środowiskową TSX_TSCONFIG_PATH i/lub argument CLI --tsConfigPath, jeśli zostały podane.
    // To ustawienie zostanie zignorowane, jeśli node nie będzie w stanie sparsować pliku wdio.conf.ts bez pomocy tsx, np. jeśli masz
    // skonfigurowane aliasy ścieżek w tsconfig.json i używasz tych aliasów w pliku wdio.config.ts.
    // Używaj tej opcji tylko wtedy, gdy korzystasz z pliku konfiguracyjnego .js lub gdy Twój plik konfiguracyjny .ts jest poprawnym JavaScriptem.
    tsConfigPath: 'path/to/tsconfig.json',
    //
    // =====
    // Hooki
    // =====
    // WebdriverIO udostępnia kilka hooków, których możesz użyć, aby ingerować w proces testowy w celu jego rozszerzenia
    // i budowania wokół niego usług. Możesz przypisać do nich pojedynczą funkcję lub tablicę
    // metod. Jeśli któraś z nich zwróci promise, WebdriverIO poczeka, aż ten promise zostanie
    // rozwiązany, zanim będzie kontynuować.
    //
    /**
     * Wykonywany raz przed uruchomieniem wszystkich workerów.
     * @param {object} config obiekt konfiguracji wdio
     * @param {Array.<Object>} capabilities lista szczegółów capabilities
     */
    onPrepare: function (config, capabilities) {
    },
    /**
     * Wykonywany przed uruchomieniem procesu roboczego; może służyć do zainicjowania określonej usługi
     * dla tego workera, a także do asynchronicznej modyfikacji środowisk uruchomieniowych.
     * @param  {string} cid      id capability (np. 0-0)
     * @param  {object} caps     obiekt zawierający capabilities dla sesji, która zostanie uruchomiona w workerze
     * @param  {object} specs    specyfikacje do uruchomienia w procesie roboczym
     * @param  {object} args     obiekt, który zostanie scalony z główną konfiguracją po zainicjowaniu workera
     * @param  {object} execArgv lista argumentów tekstowych przekazywanych do procesu roboczego
     */
    onWorkerStart: function (cid, caps, specs, args, execArgv) {
    },
    /**
     * Wykonywany po zakończeniu procesu roboczego.
     * @param  {string} cid      id capability (np. 0-0)
     * @param  {number} exitCode 0 - sukces, 1 - niepowodzenie
     * @param  {object} specs    specyfikacje do uruchomienia w procesie roboczym
     * @param  {number} retries  liczba wykorzystanych ponownych prób
     */
    onWorkerEnd: function (cid, exitCode, specs, retries) {
    },
    /**
     * Wykonywany przed zainicjowaniem sesji webdriver i frameworka testowego. Pozwala
     * modyfikować konfiguracje w zależności od capability lub specyfikacji.
     * @param {object} config obiekt konfiguracji wdio
     * @param {Array.<Object>} capabilities lista szczegółów capabilities
     * @param {Array.<String>} specs lista ścieżek plików spec, które mają zostać uruchomione
     */
    beforeSession: function (config, capabilities, specs) {
    },
    /**
     * Wykonywany przed rozpoczęciem wykonywania testów. W tym momencie masz dostęp do wszystkich
     * zmiennych globalnych, takich jak `browser`. To idealne miejsce do definiowania niestandardowych poleceń.
     * @param {Array.<Object>} capabilities lista szczegółów capabilities
     * @param {Array.<String>} specs        lista ścieżek plików spec, które mają zostać uruchomione
     * @param {object}         browser      instancja utworzonej sesji przeglądarki/urządzenia
     */
    before: function (capabilities, specs, browser) {
    },
    /**
     * Wykonywany przed rozpoczęciem suite (tylko w Mocha/Jasmine).
     * @param {object} suite szczegóły suite
     */
    beforeSuite: function (suite) {
    },
    /**
     * Ten hook jest wykonywany _przed_ rozpoczęciem każdego hooka w ramach suite.
     * (Na przykład jest uruchamiany przed wywołaniem `before`, `beforeEach`, `after`, `afterEach` w Mocha.). W Cucumber `context` to obiekt World.
     *
     */
    beforeHook: function (test, context, hookName) {
    },
    /**
     * Hook wykonywany _po_ zakończeniu każdego hooka w ramach suite.
     * (Na przykład jest uruchamiany po wywołaniu `before`, `beforeEach`, `after`, `afterEach` w Mocha.). W Cucumber `context` to obiekt World.
     */
    afterHook: function (test, context, { error, result, duration, passed, retries }, hookName) {
    },
    /**
     * Funkcja wykonywana przed testem (tylko w Mocha, Jasmine i Vitest)
     * @param {object} test    obiekt testu
     * @param {object} context obiekt zakresu, w którym test został wykonany
     */
    beforeTest: function (test, context) {
    },
    /**
     * Uruchamiany przed wykonaniem polecenia WebdriverIO.
     * @param {string} commandName nazwa polecenia hooka
     * @param {Array} args argumenty, które otrzymałoby polecenie
     */
    beforeCommand: function (commandName, args) {
    },
    /**
     * Uruchamiany po wykonaniu polecenia WebdriverIO
     * @param {string} commandName nazwa polecenia hooka
     * @param {Array} args argumenty, które otrzymałoby polecenie
     * @param {*} result wynik polecenia
     * @param {Error} error obiekt błędu, jeśli wystąpił
     */
    afterCommand: function (commandName, args, result, error) {
    },
    /**
     * Funkcja wykonywana po teście (tylko w Mocha, Jasmine i Vitest)
     * @param {object}  test             obiekt testu
     * @param {object}  context          obiekt zakresu, w którym test został wykonany
     * @param {Error}   result.error     obiekt błędu w przypadku niepowodzenia testu, w przeciwnym razie `undefined`
     * @param {*}       result.result    obiekt zwracany przez funkcję testu
     * @param {number}  result.duration  czas trwania testu
     * @param {boolean} result.passed    true, jeśli test zakończył się powodzeniem, w przeciwnym razie false
     * @param {object}  result.retries   informacje o ponownych próbach związanych ze specyfikacją, np. `{ attempts: 0, limit: 0 }`
     */
    afterTest: function (test, context, { error, result, duration, passed, retries }) {
    },
    /**
     * Hook wykonywany po zakończeniu suite (tylko w Mocha/Jasmine).
     * @param {object} suite szczegóły suite
     */
    afterSuite: function (suite) {
    },
    /**
     * Wykonywany po zakończeniu wszystkich testów. Nadal masz dostęp do wszystkich zmiennych globalnych
     * z testu.
     * @param {number} result 0 - test zaliczony, 1 - test niezaliczony
     * @param {Array.<Object>} capabilities lista szczegółów capabilities
     * @param {Array.<String>} specs lista ścieżek plików spec, które zostały uruchomione
     */
    after: function (result, capabilities, specs) {
    },
    /**
     * Wykonywany zaraz po zakończeniu sesji webdriver.
     * @param {object} config obiekt konfiguracji wdio
     * @param {Array.<Object>} capabilities lista szczegółów capabilities
     * @param {Array.<String>} specs lista ścieżek plików spec, które zostały uruchomione
     */
    afterSession: function (config, capabilities, specs) {
    },
    /**
     * Wykonywany po zamknięciu wszystkich workerów, gdy proces ma się zakończyć.
     * Błąd rzucony w hooku `onComplete` spowoduje niepowodzenie przebiegu testów.
     * @param {object} exitCode 0 - sukces, 1 - niepowodzenie
     * @param {object} config obiekt konfiguracji wdio
     * @param {Array.<Object>} capabilities lista szczegółów capabilities
     * @param {<Object>} results obiekt zawierający wyniki testów
     */
    onComplete: function (exitCode, config, capabilities, results) {
    },
    /**
    * Wykonywany, gdy nastąpi odświeżenie.
    * @param {string} oldSessionId ID sesji starej sesji
    * @param {string} newSessionId ID sesji nowej sesji
    */
    onReload: function(oldSessionId, newSessionId) {
    },
    /**
     * Hooki Cucumber
     *
     * Uruchamiany przed Feature w Cucumber.
     * @param {string}                   uri      ścieżka do pliku feature
     * @param {GherkinDocument.IFeature} feature  obiekt feature Cucumber
     */
    beforeFeature: function (uri, feature) {
    },
    /**
     *
     * Uruchamiany przed scenariuszem Cucumber.
     * @param {ITestCaseHookParameter} world    obiekt world zawierający informacje o pickle i kroku testu
     * @param {object}                 context  obiekt World Cucumber
     */
    beforeScenario: function (world, context) {
    },
    /**
     *
     * Uruchamiany przed krokiem Cucumber.
     * @param {Pickle.IPickleStep} step     dane kroku
     * @param {IPickle}            scenario pickle scenariusza
     * @param {object}             context  obiekt World Cucumber
     */
    beforeStep: function (step, scenario, context) {
    },
    /**
     *
     * Uruchamiany po kroku Cucumber.
     * @param {Pickle.IPickleStep} step             dane kroku
     * @param {IPickle}            scenario         pickle scenariusza
     * @param {object}             result           obiekt wyników zawierający wyniki scenariusza
     * @param {boolean}            result.passed    true, jeśli scenariusz zakończył się powodzeniem
     * @param {string}             result.error     stos błędu, jeśli scenariusz zakończył się niepowodzeniem
     * @param {number}             result.duration  czas trwania scenariusza w milisekundach
     * @param {object}             context          obiekt World Cucumber
     */
    afterStep: function (step, scenario, result, context) {
    },
    /**
     *
     * Uruchamiany po scenariuszu Cucumber.
     * @param {ITestCaseHookParameter} world            obiekt world zawierający informacje o pickle i kroku testu
     * @param {object}                 result           obiekt wyników zawierający wyniki scenariusza `{passed: boolean, error: string, duration: number}`
     * @param {boolean}                result.passed    true, jeśli scenariusz zakończył się powodzeniem
     * @param {string}                 result.error     stos błędu, jeśli scenariusz zakończył się niepowodzeniem
     * @param {number}                 result.duration  czas trwania scenariusza w milisekundach
     * @param {object}                 context          obiekt World Cucumber
     */
    afterScenario: function (world, result, context) {
    },
    /**
     *
     * Uruchamiany po Feature w Cucumber.
     * @param {string}                   uri      ścieżka do pliku feature
     * @param {GherkinDocument.IFeature} feature  obiekt feature Cucumber
     */
    afterFeature: function (uri, feature) {
    },
    /**
     * Uruchamiany, zanim biblioteka asercji WebdriverIO wykona asercję.
     * @param {object} params                 informacje o asercji
     * @param {string} params.matcherName     nazwa matchera wywołanego przez test (w przypadku aliasu - nazwa aliasu)
     * @param {*}      params.expectedValue   wartość przekazana do matchera
     * @param {object} params.options         opcje asercji
     */
    beforeAssertion: function (params) {
    },
    /**
     * Uruchamiany po wykonaniu asercji przez bibliotekę asercji WebdriverIO.
     * @param {object} params                 informacje o asercji, takie same jak w `beforeAssertion`
     * @param {object} params.result          wynik matchera, z `pass` (boolean) i `message()`.
     *                                        `pass` ma wartość true, gdy wartość pasuje, również z `.not`
     */
    afterAssertion: function (params) {
    }
}
```

Plik ze wszystkimi możliwymi opcjami i wariantami znajdziesz również w [folderze z przykładami](https://github.com/webdriverio/webdriverio/blob/main/examples/wdio.conf.js).