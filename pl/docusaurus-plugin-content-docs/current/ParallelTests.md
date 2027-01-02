---
id: parallel-tests
title: Testy równoległe w pliku spec
description: "Uruchamiaj testy Mocha lub scenariusze Cucumber z jednego pliku spec jednocześnie, każdy w osobnym kontekście przeglądania WebDriver BiDi, za pomocą mochaOpts.parallelMode lub cucumberOpts.parallelMode. To forma puli przeglądarek podobna do fullyParallel w Playwright."
---

Od wersji v10 WebdriverIO może uruchamiać testy z jednego pliku spec jednocześnie. Każdy `it()` w Mocha lub scenariusz Cucumber dostaje własne okno przeglądarki ([kontekst przeglądania](https://w3c.github.io/webdriver-bidi/#browsing-context) WebDriver BiDi) w jednym workerze i jednej sesji przeglądarki. Używaj tego w plikach spec z wieloma niezależnymi testami. Kończą się one szybciej i nie potrzebujesz więcej procesów workerów ani sesji przeglądarki, ponieważ każdy test ponosi jedynie koszt otwarcia okna.

Jest to forma puli przeglądarek: testy współdzielą pulę okien w jednej przeglądarce, a nie pulę przeglądarek. Jeśli znasz Playwright, najbliższym odpowiednikiem [`fullyParallel: true`](https://playwright.dev/docs/test-parallel#parallelize-tests-in-a-single-file) jest `parallelMode: 'userContexts'`: każdy test dostaje własny, izolowany kontekst. Różnica polega na tym, że Playwright rozdziela testy pliku między procesy workerów, z których każdy ma własną przeglądarkę. WebdriverIO uruchamia je natomiast jednocześnie w jednym workerze i jednej przeglądarce.

Jest to coś innego niż [`maxInstances`](./OrganizingTestSuites.md), które uruchamia całe pliki spec równolegle, z jednym workerem i jedną sesją na plik. Możesz połączyć oba mechanizmy: `maxInstances` określa, ile plików spec działa jednocześnie, a `maxParallelContexts` określa, ile testów działa jednocześnie w każdym z tych plików.

:::warning Eksperymentalne
Tryb równoległy wymaga eksperymentalnej capability `'wdio:experimentalBiDiCommands'`. Zmienia ona sposób implementacji poleceń elementów w każdym teście, nie tylko w testach równoległych. Zobacz [Zmiany zachowania poleceń elementów BiDi](#behavior-changes-of-the-bidi-element-commands).
:::

## Włączanie trybu równoległego {#enable-parallel-mode}

Potrzebujesz:

- sesji WebDriver BiDi (domyślnie, chyba że ustawisz `'wdio:enforceWebDriverClassic': true`),
- capability `'wdio:experimentalBiDiCommands': true`,
- `@wdio/mocha-framework` lub `@wdio/cucumber-framework`. Jasmine nie obsługuje trybu równoległego. W przypadku Vitest użyj `test.concurrent` i [`vitestOpts.parallelMode`](./VitestFramework.md#configuration).

Chrome i Edge w wersjach od 137 do 156 zwalniają po każdej dużej wiadomości BiDi, np. po zrzucie ekranu ([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). Używaj Chrome 157 lub Edge 158 i nowszych.

Jeśli sesja nie używa BiDi lub brakuje capability, WebdriverIO zapisuje ostrzeżenie w logu i uruchamia testy jeden po drugim. Bez `parallelMode` nic się nie zmienia.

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

Plik spec nie wymaga żadnych zmian:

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

Oba testy działają jednocześnie, każdy we własnym oknie. `browser.url()`, `$()` i `expect()` działają na oknie testu, który je wywołuje.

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

Każdy scenariusz pliku feature działa we własnym oknie. Profile (`cucumberOpts.profiles`, `cucumberOpts.file`), specy z numerami linii (`--spec ./features/login.feature:5`) oraz opcje `tags`, `name`, `order`, `strict`, `dryRun`, `failFast`, `retry` i `retryTagFilter` działają tak samo jak w uruchomieniu sekwencyjnym. Funkcjonalności, scenariusze, kroki i hooki są raportowane tak samo jak w uruchomieniu sekwencyjnym, również z `ignoreUndefinedDefinitions`, `failAmbiguousDefinitions`, `tagsInTitle` i `scenarioLevelReporter`.

## Opcje {#options}

| Opcja | Wartości | Domyślnie | Opis |
| --- | --- | --- | --- |
| `parallelMode` | `'contexts'`, `'userContexts'` | nieustawiona (sekwencyjnie) | Włącza tryb równoległy i określa, ile testy współdzielą. |
| `maxParallelContexts` | liczba | `os.cpus().length` | Ile testów działa jednocześnie. |

Ustaw obie opcje w `mochaOpts` lub w `cucumberOpts`.

`maxParallelContexts` ustawia liczbę slotów. Każdy slot uruchamia jeden test naraz. W trakcie bieżącego testu otwiera okno dla kolejnego testu i zamyka poprzednie okno w tle. Dlatego przez krótki czas może być otwartych do 3 × `maxParallelContexts` okien oraz pierwsze okno sesji: każdy slot może mieć jedno aktywne okno, jedno otwarte z wyprzedzeniem i jedno w trakcie zamykania. Tryb równoległy zamyka tylko te okna, które sam otworzył.

## Wybór między `contexts` a `userContexts` {#choose-between-contexts-and-usercontexts}

| | `'contexts'` | `'userContexts'` |
| --- | --- | --- |
| Okno na test | tak | tak |
| Cookies, `localStorage`, service workers | współdzielone przez wszystkie testy | izolowane dla każdego testu ([user context](https://w3c.github.io/webdriver-bidi/#user-context)) |
| Logowanie | raz, jeśli testy ponownie używają cookie sesji | w każdym teście |
| Obsługa przez sterownik | każda przeglądarka BiDi | wymaga obsługi `browser.createUserContext()`, w przeciwnym razie uruchomienie kończy się błędem |

Domyślnie wybieraj `'contexts'`. Wybierz `'userContexts'`, gdy testy nie mogą widzieć nawzajem swoich cookies ani storage, np. gdy logują się jako różni użytkownicy. Podobnie jak `'contexts'`, tryb `'userContexts'` przełącza się na uruchomienie sekwencyjne z ostrzeżeniem, gdy sesja nie jest sesją WebDriver BiDi lub w capabilities brakuje `'wdio:experimentalBiDiCommands'`. Jeśli sterownik nie obsługuje `browser.createUserContext`, uruchomienie kończy się błędem zamiast przełączenia na tryb sekwencyjny.

Karta lub okno otwarte przez test za pomocą `browser.newWindow(url)` otwiera się z okna testu, więc ma cookies i storage tego testu. Aby otworzyć okno poza izolacją cookies i storage testu, utwórz je za pomocą `browser.browsingContextCreate()`, a jego kontekst przeglądania pobierz z `browser.browsingContexts()`:

```js
const { context } = await browser.browsingContextCreate({ type: 'window' })
await browser.browsingContextNavigate({ context, url: 'https://example.com', wait: 'complete' })
const outside = (await browser.browsingContexts()).find((c) => c.contextId === context)
await outside.$('h1').getText()
```

## Co należy do każdego testu {#what-each-test-owns}

Wewnątrz testu równoległego następujące polecenia działają na własnym oknie testu:

- nawigacja: `url`, `back`, `forward`, `refresh`, `getUrl`, `getTitle`
- polecenia elementów: `$`, `$$`, `shadow$`, `click`, `setValue`, `getText`, polecenia `waitFor*` i inne
- `execute`, `actions`, `addInitScript`
- cookies: `getCookies`, `setCookies` i `deleteCookies` używają cookies okna testu (jego user context w przypadku `'userContexts'`), jak opisano w [Zmiany zachowania poleceń elementów BiDi](#behavior-changes-of-the-bidi-element-commands)
- `mock()`: mock utworzony w teście równoległym przechwytuje i rejestruje tylko żądania okna tego testu i jego ramek, więc dwa testy mogą mockować ten sam URL. Test może nadpisać mock tego samego URL utworzony przez `beforeSuite` w `wdio.conf.ts`. Mock testu odpowiada wtedy w jego oknie, a mock z `beforeSuite` nadal odpowiada w pozostałych oknach. Utwórz domyślny mock w `beforeSuite` i nadpisz go w teście albo w hooku `before()` lub `beforeEach()` pliku spec. Zobacz [Który mock odpowiada na żądanie](/docs/api/mock#which-mock-answers-a-request)
- `mockClearAll()`, `mockRestoreAll()`: tylko mocki utworzone przez test, również w jego hooku `before()` i na otwartych przez niego kartach. Mocki utworzone w hooku `beforeSuite` w `wdio.conf.ts`, poza oknami testów, pozostają
- zrzuty ekranu: `saveScreenshot`, `takeElementScreenshot`

## Polecenia, które rzucają błąd w trybie równoległym {#commands-that-throw-in-parallel-mode}

Niektóre polecenia działają na całej przeglądarce lub całej sesji, więc nie mogą być skierowane do okna pojedynczego testu. Wewnątrz testu równoległego rzucają błąd, zamiast wpływać na inny test:

| Polecenia | Dlaczego | Zamiast tego |
| --- | --- | --- |
| `getWindowSize`, `setWindowSize` | okno systemu operacyjnego jest współdzielone | użyj `browser.setViewport()`, aby ustawić rozmiar strony testu. Testy równoległe współdzielą jedno okno systemu operacyjnego |
| `throttleNetwork`, `throttleCPU` | dotyczą całej przeglądarki | uruchamiaj te testy bez trybu równoległego |
| `closeWindow`, `switchToParentFrame` | zmieniają okno z fokusem, które współdzielą wszystkie testy | utrzymuj każdy test we własnym oknie |
| `reloadSession`, `setTimeout` | zmieniają sesję, którą współdzielą wszystkie testy | wywołuj je w hooku `before` w `wdio.conf.ts` |
| `acceptAlert`, `dismissAlert`, `getAlertText`, `sendAlertText` | alerty należą do kontekstu przeglądania | wywołuj je na kontekście zwracanym przez `browser.url()`: `const page = await browser.url('https://webdriver.io'); await page.acceptAlert()`. Zamiast `sendAlertText(text)` użyj `page.acceptAlert(text)`. `dismissAlert()` i `getAlertText()` również działają na kontekście |
| `getComputedRole`, `getComputedLabel` | WebDriver BiDi nie może ich odczytać | uruchamiaj te testy bez trybu równoległego |

`switchWindow` zostało usunięte dla wszystkich sesji WebDriver BiDi w v10, nie tylko w trybie równoległym. Rzuca błąd ``switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. Hold the browsing context returned by `browser.url()` or `browser.newWindow()`, or find one with `browser.browsingContexts()`.`` Zachowaj obiekt kontekstu zamiast się na niego przełączać.

WebdriverIO automatycznie odrzuca okna dialogowe, chyba że coś nasłuchuje zdarzenia `dialog`, więc zarejestruj listener (`browser.on('dialog', () => {})`), zanim odpowiesz na okno dialogowe z poziomu testu.

Każde inne polecenie WebDriver Classic również rzuca błąd. Dozwolone są tylko `status`, `getTimeouts` i `getWindowHandles`. Jeśli polecenie WebdriverIO w trybie równoległym przełącza się na WebDriver Classic, mimo że nie wywołujesz polecenia Classic, [zgłoś to](https://github.com/webdriverio/webdriverio/issues/new/choose).

## Hooki i limity czasu {#hooks-and-timeouts}

### Mocha {#mocha-1}

- `before()` i `after()` w pliku spec uruchamiają się **raz na test**, a nie raz na `describe`, ponieważ każdy test ma własne okno. Każdy test uruchamia w swoim oknie `before`, `beforeEach`, sam test, `afterEach` i `after`. Konfigurację, która ma się wykonać raz na plik spec, umieść w hookach `beforeSuite` / `afterSuite` w `wdio.conf.ts`. Uruchamiają się one raz, poza oknami testów.
- Ponieważ każdy test uruchamia własne hooki, nieudany hook wpływa tylko na swój test. Nieudany `before()` lub `after()` jest raportowany raz dla każdego testu, a nie raz dla `describe`, ponieważ tryb równoległy uruchamia go raz dla każdego testu. Nieudany `beforeEach()` lub `afterEach()` nie zatrzymuje pozostałych testów w `describe`. W uruchomieniu sekwencyjnym Mocha je pomija. Przy `failHookAffectedTests` (domyślnie) test pominięty z powodu nieudanego `before()` lub `beforeEach()` kończy się błędem z tym samym tekstem co w uruchomieniu sekwencyjnym. Różnić się może tylko tytuł hooka: nieudany `beforeEach()` wskazuje test ze swojego okna (`"before each" hook for "t2"`), a uruchomienie sekwencyjne wskazuje dla wszystkich pierwszy test.
- Obowiązuje tylko `mochaOpts.timeout`. `this.timeout()` w teście lub hooku rzuca błąd, a `it(...).timeout()` lub limit czasu `describe` jest ignorowany z ostrzeżeniem. Zobacz [Limity czasu Mocha i hooki WebdriverIO](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks).
- `mochaOpts.bail` i ponowienia Mocha nie są obsługiwane i powodują błąd uruchomienia: `mochaOpts.retries`, `this.retries(n)` w `describe` oraz `it(...).retries(n)`. `this.retries()` w teście lub hooku rzuca błąd. [Ponowienia WebdriverIO](./Retry.md) (`it(title, fn, retries)`) działają w trybie równoległym.
- `.only()`, `this.skip()`, `grep`, `fgrep` i `invert` działają tak samo jak w uruchomieniu sekwencyjnym.
- Błąd, na który nie czeka żaden test (np. rzucający timer), powoduje niepowodzenie testu lub hooka okna, z którego pochodzi, a pozostałe testy działają dalej. Tak jak w uruchomieniu sekwencyjnym, nieobsłużone odrzucenie promise nie powoduje niepowodzenia testu, a przy `mochaOpts.allowUncaught` błąd kończy workera. Błąd, który pojawia się po zakończeniu swojego testu, gdy inne testy jeszcze działają, powoduje niepowodzenie uruchomienia i jest zapisywany w logu, ale żaden test go nie pokazuje (uruchomienie sekwencyjne pokazuje go przy teście, który działa w tym momencie). Po zamknięciu ostatniego okna taki błąd kończy workera, tak jak w uruchomieniu sekwencyjnym. To samo dotyczy błędu z emitera zdarzeń, który Twój kod utworzył poza testem, a w Node.js 22 także błędu z `queueMicrotask()`, ponieważ okno testu nie jest tam znane.
- `mochaOpts.dryRun`, `forbidPending` i `checkLeaks` nie działają jeszcze w trybie równoległym: testy są uruchamiane, oczekujący test nie kończy się błędem, a wyciek zmiennej globalnej nie jest raportowany.

### Cucumber {#cucumber-1}

- `BeforeAll` / `AfterAll` oraz hooki `beforeFeature` / `afterFeature` w `wdio.conf.ts` uruchamiają się raz na workera, a nie raz na funkcjonalność. `BeforeAll` / `AfterAll` jest raportowany raz, gdy się zaczyna i gdy się kończy: `BeforeAll` jako hook pierwszej funkcjonalności, a `AfterAll` jako hook ostatniej funkcjonalności, tak jak w uruchomieniu sekwencyjnym. `beforeFeature` / `afterFeature` otrzymują uri i funkcjonalność tylko pierwszego pliku feature, co ma znaczenie, gdy jeden worker uruchamia kilka plików feature, np. zgrupowane specy. Działają poza oknem jakiegokolwiek scenariusza, więc nie mogą używać poleceń, które okna wymagają.
- `Before` / `After`, `BeforeStep` / `AfterStep` oraz hooki scenariuszy i kroków w `wdio.conf.ts` uruchamiają się dla każdego scenariusza, w oknie tego scenariusza.
- `cucumberOpts.strict` domyślnie ma wartość `true`, tak jak w Cucumber: oczekujący krok powoduje niepowodzenie uruchomienia. Ustaw `strict: false`, aby go przepuścić.
- Przy `failFast` scenariusze, które już działają w innych oknach, kończą się po pierwszym błędzie. Scenariusze, które się nie rozpoczęły, są raportowane jako pominięte, tak jak w uruchomieniu sekwencyjnym.
- Przy `ignoreUndefinedDefinitions: true` niejednoznaczny krok (przy `failAmbiguousDefinitions: false`) powoduje niepowodzenie uruchomienia. Uruchomienie sekwencyjne w takim przypadku kończy się powodzeniem.
- Formattery Cucumber (`format`, `formatOptions`, `publish`) nie są uruchamiane, więc nie zapisują żadnych plików.
- Błąd, na który nie czeka żaden krok (np. rzucający timer lub nieobsłużone odrzucenie promise), powoduje niepowodzenie kroku lub hooka okna, z którego pochodzi, tak jak w uruchomieniu sekwencyjnym, a pozostałe scenariusze działają dalej. Błąd, który pojawia się po zakończeniu swojego scenariusza, gdy inne scenariusze jeszcze działają, powoduje niepowodzenie uruchomienia i jest zapisywany w logu, ale żaden krok go nie pokazuje (uruchomienie sekwencyjne pokazuje go przy kroku, który działa w tym momencie). To samo dotyczy błędu z emitera zdarzeń, który Twój kod utworzył poza scenariuszem, a w Node.js 22 także błędu z `queueMicrotask()`, ponieważ okno scenariusza nie jest tam znane. Błąd w `BeforeAll` / `AfterAll` powoduje niepowodzenie tego hooka, tak jak w uruchomieniu sekwencyjnym.

### Oba frameworki {#both-frameworks}

Okno testu zamyka się, gdy tylko test się zakończy. Nie uruchamiaj timerów ani promise, które działają dalej po zakończeniu testu.

## Zmiany zachowania poleceń elementów BiDi {#behavior-changes-of-the-bidi-element-commands}

`'wdio:experimentalBiDiCommands': true` podmienia implementację kilku poleceń elementów w każdym teście sesji, sekwencyjnym i równoległym:

- `addValue` i `clearValue` wysyłają syntetyczne zdarzenia DOM, a nie zaufane zdarzenia klawiszy.
- `getAttribute` stosuje reguły WebDriver dotyczące wartości właściwości i atrybutów.
- `click` jest wysyłane przez Actions API.
- Na stronie bez hosta, np. `about:blank`, `setCookies` rzuca błąd dla cookie bez `domain`.
- `getCookies`, `setCookies` i `deleteCookies` używają magazynu cookies okna (partycji storage WebDriver BiDi jego user context), tak jak robi to Puppeteer. `getCookies` i `deleteCookies` obejmują cookies, które strona widzi według domeny i ścieżki, a jeśli filtr zawiera `domain`, cookies tej domeny, niezależnie od tego, jaka strona jest otwarta. Bezpieczne cookies i partycjonowane cookies (CHIPS) pozostają w wyniku, również cookie hosta strony partycjonowane pod inną witryną najwyższego poziomu. `setCookies` wysyła `domain` w podanej postaci: `example.com` to cookie tylko dla hosta, a `.example.com` trafia również do subdomen. `getCookies(filter, sourceOrigin)` odczytuje partycję storage WebDriver BiDi danego originu, a `getCookies(filter, null)` wszystkie cookies okna. `sameSite` jest w wyniku zapisane małymi literami. Błędy BiDi nie są ponawiane przez WebDriver Classic.

Uruchom swój zestaw testów raz z tą capability i bez `parallelMode`, aby znaleźć testy zależne od zachowania Classic.

## Reportery {#reporters}

Reportery rozszerzające [`@wdio/reporter`](./CustomReporter.md) raportują testy równoległe pod właściwym suite i przypisują polecenie do testu, którego kontekst przeglądania je wysłał.

`@wdio/allure-reporter` obsługuje tryb równoległy z Mocha i Cucumber. W przypadku Mocha zapisuje wynik testu, gdy kończą się test oraz jego hooki `afterEach()` i `after()`. Hooki `before()` i `after()` w trybie równoległym uruchamiają się raz na test, więc raport pokazuje ich fixtures raz dla każdego testu. W przypadku Cucumber każdy scenariusz zachowuje własny wynik, kroki i załączniki.

`@wdio/spec-reporter` obsługuje tryb równoległy: każdy blok `describe` w Mocha i każdy scenariusz Cucumber jest wyświetlany pod własnym rodzicem, również gdy testy działają jednocześnie.

`@wdio/cucumberjs-json-reporter` obsługuje tryb równoległy: każdy scenariusz zachowuje własne kroki, hooki, linie kroków i załączniki. Załącznik z kodu działającego poza scenariuszem, np. z hooka `after` WebdriverIO, trafia do scenariusza, który rozpoczął się jako ostatni. Nieudany hook `BeforeAll` lub `AfterAll` nie pojawia się w JSON, ponieważ nie ma scenariusza, do którego można by go przypisać.

`@wdio/html-reporter` obsługuje tryb równoległy z Mocha i Cucumber. Pokazuje każdy log, zrzut ekranu i film pod testem, który go wysłał, również gdy pochodzi z hooka lub pojawia się po zakończeniu testu. Zdarzenie z kodu działającego poza testem, np. z hooka `AfterAll` lub callbacku `browser.on()` (listener dotyczy całej sesji i otrzymuje zdarzenia ze wszystkich okien testów), trafia do testu, który rozpoczął się jako ostatni, a reporter zapisuje ostrzeżenie w logu. Zdarzenie sprzed pierwszego testu (np. z hooka `before` konfiguracji) trafia do pierwszego testu, który się rozpocznie.

`@wdio/video-reporter` nagrywa każdy test równoległy w osobnym filmie i dołącza go do tego testu w Allure.

Własny reporter nie może zakładać, że test kończy się przed rozpoczęciem następnego. Zobacz [Reportery i testy równoległe](./CustomReporter.md#reporters-and-parallel-tests).

## Dostawcy chmurowi {#cloud-vendors}

Dostawcy chmurowi nagrywają jeden film, jeden zestaw logów i jeden status testu na sesję przeglądarki. W trybie równoległym wiele testów współdzieli tę sesję, więc panel dostawcy nie może podzielić filmu, logów ani statusu powodzenia/niepowodzenia według testów. `userContexts` wymaga również, aby grid dostawcy obsługiwał `browser.createUserContext` (oraz `browser.removeUserContext` w przypadku Mocha). Tryb równoległy nie był jeszcze testowany u żadnego dostawcy chmurowego.

Zalecamy wyłączenie trybu równoległego podczas uruchamiania testów u dostawcy chmurowego i używanie [`maxInstances`](./OrganizingTestSuites.md) do równoległego uruchamiania plików spec. Aby go wyłączyć, usuń `parallelMode` z opcji frameworka. Jeśli usuniesz tylko `'wdio:experimentalBiDiCommands'`, testy będą uruchamiane jeden po drugim, a każde uruchomienie zapisze ostrzeżenie w logu.

## Rozwiązywanie problemów {#troubleshooting}

### `parallelMode: "contexts" requires 'wdio:experimentalBiDiCommands': true to be set in capabilities` {#parallelmode-contexts-requires-wdioexperimentalbidicommands-true-to-be-set-in-capabilities}

Dodaj `'wdio:experimentalBiDiCommands': true` do capability. Bez tego testy są uruchamiane jeden po drugim. W przypadku Cucumber komunikat brzmi `Parallel mode (cucumberOpts.parallelMode: "contexts") requires "wdio:experimentalBiDiCommands" to be set in capabilities`.

### `... is set but the browser session does not support WebDriver Bidi` {#-is-set-but-the-browser-session-does-not-support-webdriver-bidi}

Sesja używa WebDriver Classic. Usuń `'wdio:enforceWebDriverClassic': true` z capability lub użyj przeglądarki i sterownika obsługujących WebDriver BiDi. W przypadku Cucumber komunikat brzmi `Parallel mode (cucumberOpts.parallelMode: "contexts") requires a WebDriver Bidi session. Falling back to sequential execution.`

### `parallelMode: "userContexts" requires browser.createUserContext and browser.removeUserContext, which this driver does not support` {#parallelmode-usercontexts-requires-browsercreateusercontext-and-browserremoveusercontext-which-this-driver-does-not-support}

Sterownik nie może tworzyć user contexts. Użyj `parallelMode: 'contexts'` lub zaktualizuj przeglądarkę i sterownik. W przypadku Cucumber komunikat brzmi `cucumberOpts.parallelMode "userContexts" requires browser.createUserContext, which this driver does not provide. Use a driver with BiDi user context support or set parallelMode to "contexts" (shares cookies and storage between scenarios).`

### `... is not supported inside parallel mode tests because ...` lub `... is not supported in parallel mode` {#-is-not-supported-inside-parallel-mode-tests-because--or--is-not-supported-in-parallel-mode}

Test wywołał polecenie z sekcji [Polecenia, które rzucają błąd w trybie równoległym](#commands-that-throw-in-parallel-mode). Użyj alternatywy z tabeli.

### `bail is not supported in parallel mode` / `retries is not supported in parallel mode` {#bail-is-not-supported-in-parallel-mode--retries-is-not-supported-in-parallel-mode}

Usuń `mochaOpts.bail` lub `mochaOpts.retries` albo `this.retries(n)` / `.retries(n)` testu wskazanego w błędzie, lub uruchom plik spec bez `parallelMode`. Aby ponowić test w trybie równoległym, użyj [ponowień WebdriverIO](./Retry.md) (`it(title, fn, retries)`).

### `Suite-level hooks (before()/after()) run once per test in parallel mode` {#suite-level-hooks-beforeafter-run-once-per-test-in-parallel-mode}

Plik spec zawiera hooki `before()` lub `after()`. Uruchamiają się one dla każdego testu. Przenieś konfigurację, która ma się wykonać tylko raz, do `beforeSuite` / `afterSuite` w `wdio.conf.ts`.

## Powiązane strony {#related-pages}

- [Organizowanie zestawów testów](./OrganizingTestSuites.md): równoległe uruchamianie plików spec za pomocą `maxInstances`
- [Sharding](./Sharding.md): podział zestawu testów między maszyny
- [Frameworki](./Frameworks.md): wszystkie opcje Mocha i Cucumber
- [Protokoły automatyzacji](./AutomationProtocols.md): WebDriver BiDi i WebDriver Classic