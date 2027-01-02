---
id: v10-migration
title: Z v9 do v10
description: Aktualizacja projektu WebdriverIO v9 do v10, obejmująca wszystkie zmiany niekompatybilne wstecz oraz skill dla agenta kodującego, który stosuje ten przewodnik.
---

Ten przewodnik zbiera zmiany niekompatybilne wstecz w WebdriverIO `v10` i opisuje, co należy z nimi zrobić.

W przeciwieństwie do poprzednich wersji głównych większości tych zmian nie można zastosować za pomocą [codemoda](https://github.com/webdriverio/codemod) WebdriverIO, ponieważ zależą one od tego, co faktycznie oznaczają Twoje testy. Opisane poniżej [starsze sygnatury poleceń](#legacy-command-signatures) to mechaniczne zamiany. Każda z pozostałych sekcji opisuje, jak znaleźć miejsca w zestawie testów, których dotyczy zmiana.

## Migracja z agentem kodującym {#migrate-with-a-coding-agent}

Przekaż agentowi skill migracji do v10 i poproś go o migrację zestawu testów do WebdriverIO v10 zgodnie z tą stroną. Skill to procedura: czego szukać, który codemod uruchomić i kiedy się zatrzymać. Ta strona jest źródłem prawdy dla każdej zmiany.

Zainstaluj go z poziomu projektu, który aktualizujesz. [CLI skills](https://skills.sh) odczytuje [`.agents/skills/wdio-v10-migration/SKILL.md`](https://github.com/webdriverio/webdriverio/blob/main/.agents/skills/wdio-v10-migration/SKILL.md) z tego repozytorium i zapisuje go w katalogu skilli wybranych agentów:

```sh
npx skills add webdriverio/webdriverio --skill wdio-v10-migration
```

`--skill wdio-v10-migration` instaluje ten skill. Skille do pracy nad repozytorium WebdriverIO są oznaczone jako wewnętrzne i nie są oferowane. CLI pyta, dla których agentów zainstalować skill, i zapisuje go w katalogu projektu każdego agenta. Możesz też dołączyć ten plik do czatu.

Ścisłe selektory oraz gołe listy `specs` / `exclude` w capabilities ujawniają się dopiero podczas uruchomienia zestawu testów. Skill nie może rozstrzygnąć ich na podstawie samego kodu źródłowego.

## Node.js {#nodejs}

WebdriverIO v10 wymaga Node.js 22.23.4, 24.22.1 lub 26.12.1 albo nowszego wydania z tych linii. Są to pierwsze wydania ze [zaktualizowanym magazynem CA](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases) w związku z kompromitacją pośredniego CA eMudhra. Node.js 18 i 20 nie są już wspierane, a Node.js 23 i 25 nie są wspierane. CI obejmuje Node.js 22, 24 i 26.

## Testy komponentów {#component-tests}

Browser runner nadal działa w Chrome 90, Edge 90, Firefox 90 i Safari 14.1 lub nowszych. Zobacz [Obsługa przeglądarek](/docs/component-testing#browser-support).

Kod przekazywany do `browser.execute` pozostaje na poziomie ES2021, więc może działać w starszych testowanych przeglądarkach. Ten próg się nie zmienił.

## Mocha {#mocha}

`@wdio/mocha-framework` i `@wdio/browser-runner` zależą od [Mocha 12](https://mochajs.org/blog/mocha-12-stable/). Mocha 12 wymaga Node.js `^20.19.0 || >=22.12.0`, co jest pokryte przez minimalną wersję Node.js 22.23.4 w v10.

```diff
- mochaOpts: { compilers: ['ts:ts-node/register'] }
+ mochaOpts: { require: ['ts-node/register'] }
```

`mochaOpts.compilers` zostało usunięte. Mocha usunęła dawno przestarzałą flagę `--compilers`, więc pozostawione mapowania kompilatorów są ignorowane. Ładuj transpilery lub inne pliki konfiguracyjne za pomocą `mochaOpts.require`.

WebdriverIO stosuje się do timeoutu Mocha: `this.timeout()` w teście lub hooku oraz `mochaOpts.timeout: 0`, które wyłącza timeout. W v9 WebdriverIO ignorowało `this.timeout()` w teście, a od wersji 9.22 `mochaOpts.timeout: 0` powodowało niepowodzenie każdego testu ("Timeout after -3ms"). Argument `retry` WebdriverIO nie uruchamia ponownie testu po przekroczeniu limitu czasu. Zobacz [Timeouty Mocha i hooki WebdriverIO](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks), również w kwestii `mochaOpts.parallelMode`. Nowość w v10: [równoległe testy w pliku spec](./ParallelTests.md) z `mochaOpts.parallelMode` lub `cucumberOpts.parallelMode` oraz [`@wdio/vitest-framework`](./VitestFramework.md) do uruchamiania specyfikacji Vitest z `framework: 'vitest'`.

`failHookAffectedTests` domyślnie ma wartość `true`. Nieudany hook `before` lub `beforeEach` powoduje niepowodzenie testów, które ten hook pominął. Ustaw `mochaOpts.failHookAffectedTests` na `false`, aby raportować tylko hook.

Tytuł hooka zawiera opis lub nazwę funkcji hooka, tak jak w Mocha: `"before each" hook: login for "my test"` dla `beforeEach('login', fn)` lub `beforeEach(function login () {})`, albo nie zawiera nazwy w przypadku anonimowego hooka: `"before each" hook for "my test"`. W v9 zawierał `wrappedHook`, nazwę wrappera WebdriverIO. Ten tytuł widać w błędzie testu, który został pominięty przez nieudany hook, oraz w nazwach hooków na poziomie głównym, na przykład w Allure.

Używaj `expect-webdriverio` 8, zobacz [expect-webdriverio 8](#expect-webdriverio-8). Mocha może załadować ten pakiet dwukrotnie w jednym procesie; współdzieli on stan asercji między tymi kopiami ([expect-webdriverio#2221](https://github.com/webdriverio/expect-webdriverio/pull/2221)).

Zmiany w Mocha 12, które mogą przeniknąć przez `mochaOpts`:

- `grep` akceptuje nowoczesne flagi RegExp.
- `ui` to nadal `bdd`, `tdd`, `qunit` lub `exports`. Niestandardowe interfejsy powinny zachować przyrostek `*-bdd`, `*-tdd` lub `*-qunit`.
- `parallel` nadal nie jest obsługiwane. Za równoległość specyfikacji odpowiada WDIO; pula workerów Mocha zgłosi błąd, jeśli ją włączysz.

Mocha 12 jest przede wszystkim ESM (`"type": "module"`). Programowe `require('mocha')` nadal działa na Node 22 dzięki `require(esm)`. CLI Mocha w WDIO (`wdio run … --mochaOpts.*`) pozostaje bez zmian; własne CLI Mocha używa teraz `util.parseArgs` zamiast yargs.

## Cucumber {#cucumber}

`@wdio/cucumber-framework` zależy od [`@cucumber/cucumber` 13](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300).

Cucumber 13 wymaga Node.js 22, 24 lub 26 albo nowszego. Nie działa na Node.js 20, 23 ani 25. Pakiet frameworka deklaruje zakres v10, który również wyklucza Node.js 23 i 25.

```diff
- cucumberOpts: { tagExpression: '@smoke' }
+ cucumberOpts: { tags: '@smoke' }
```

`tagExpression` nie ma aliasu. Ustawienie go zgłasza błąd, więc pozostawiony filtr nie może po cichu uruchomić wszystkich scenariuszy.

Cucumber 13 nie eksportuje już `Cli`. Uruchomienia programowe przechodzą przez `runCucumber` z `@cucumber/cucumber/api`, którego adapter już używa.

Inne zmiany niekompatybilne w Cucumber 13 (niejednoznaczne ścieżki formaterów, równoległe workery, `BeforeAll` / `AfterAll`) opisano w [przewodniku aktualizacji Cucumber](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300).

### `strict` i profile {#strict-and-profiles}

`cucumberOpts.strict` domyślnie ma wartość `true`, tak jak w Cucumber: oczekujący krok (pending) powoduje niepowodzenie uruchomienia, a reportery nadal pokazują krok jako oczekujący. Ustaw `strict: false`, aby zachować zachowanie z v9.

Używane są wartości z profilu lub pliku konfiguracyjnego Cucumber: pliku z `cucumberOpts.file` lub, jeśli go nie ustawiono, domyślnego pliku Cucumber w katalogu roboczym (`cucumber.js`, `.cjs`, `.mjs`, `.json`, `.yaml` lub `.yml`). Wartość w `cucumberOpts` ma pierwszeństwo przed profilem; wcześniej pierwszeństwo miały także wartości domyślne WebdriverIO (na przykład `retry: 0`), więc profil mógł ustawić tylko kilka opcji. Ładowane są także listy `require` i `import` z profilu, razem z tymi z `cucumberOpts`. `paths`, `requireModule` i `loader` z profilu nie są używane, a worker loguje ostrzeżenie: użyj `specs` i `cucumberOpts.requireModule` (WebdriverIO ma własny loader TypeScript). Folder w `require` lub `import` profilu również nie jest ładowany i zostaje zalogowane ostrzeżenie: użyj globu, takiego jak `features/support/**/*.js`. Usuń plik konfiguracyjny Cucumber, którego nie używasz, lub ustaw `cucumberOpts.file: false`.

### Hooki `BeforeAll` i `AfterAll` {#beforeall-and-afterall-hooks}

`BeforeAll` / `AfterAll` z Cucumber jest teraz raportowany jako hook funkcjonalności (feature), zarówno zakończony sukcesem, jak i niepowodzeniem (wcześniej nieudany nie pojawiał się w żadnym raporcie). Polecenia przeglądarki i logi konsoli z jego ciała należą do hooka: wcześniej te z `AfterAll` były przypisane do ostatniego kroku ostatniego scenariusza. Allure pokazuje każdy z nich jako fixture funkcjonalności (ustaw `disableMochaHooks: true`, aby ukryć te zakończone sukcesem), a `@wdio/json-reporter` wymienia go w `hooks` funkcjonalności. Własne hooki WebdriverIO `beforeFeature` / `afterFeature` nie są raportowane.

### Uid funkcjonalności {#feature-uid}

Uid funkcjonalności Cucumber to ścieżka pliku feature względem `rootDir`, a nie nazwa pliku: `features/admin/login.feature:1:1` zamiast `login.feature:1:1`. Dwa pliki feature o tej samej nazwie w różnych folderach nie współdzielą już uid. `parent` i `fullTitle` scenariusza używają tego uid. `%`, `:` i `#` w ścieżce są kodowane jako `%25`, `%3A` i `%23`, więc `uid.split(':')[1]` to nadal numer linii, a `#` rozpoczyna jedynie numer części. W zgrupowanych specyfikacjach z losową kolejnością funkcjonalność, która zaczyna się ponownie, ma uid zestawu `<uid>#2`.

Przy `scenarioLevelReporter: true` `historyId` w Allure pochodzi z `fullTitle`, więc wraz z tą zmianą historia Allure każdego scenariusza zaczyna się od nowa. Zaczyna się od nowa także wtedy, gdy zmienia się `rootDir` lub ścieżka pliku feature. Aby zachować jedną historię dla plików konfiguracyjnych w różnych folderach, ustaw w każdym z nich ten sam `rootDir`.

## Jasmine {#jasmine}

`@wdio/jasmine-framework` zależy od [Jasmine 6](https://jasmine.github.io/upgrade-guides/6.0). Jasmine 6 jest testowany na Node.js 20, 22 i 24. Minimalna wersja Node.js 22.23.4 w v10 już mieści się w tym zakresie.

`jasmineNodeOpts` zostało usunięte. Konfiguruj Jasmine za pomocą `jasmineOpts`. Ustawienie `jasmineNodeOpts` zgłasza błąd:

```text
The option "jasmineNodeOpts" was removed in WebdriverIO v10. Use "jasmineOpts" instead.
```

```diff
- jasmineNodeOpts: { defaultTimeoutInterval: 60000 }
+ jasmineOpts: { defaultTimeoutInterval: 60000 }
```

`jasmineOpts.failFast` nie jest już odczytywane. Użyj `jasmineOpts.stopOnSpecFailure`. Pozostawione `failFast` nie zatrzymuje zestawu testów. `failFast` w Cucumber to inna opcja i nadal działa.

```diff
- jasmineOpts: { failFast: true }
+ jasmineOpts: { stopOnSpecFailure: true }
```

`jasmineOpts.stopSpecOnExpectationFailure` zostało usunięte. Użyj `jasmineOpts.oneFailurePerSpec`. Ustawienie starego klucza zgłasza błąd:

```text
The option "jasmineOpts.stopSpecOnExpectationFailure" was removed in WebdriverIO v10. Use "jasmineOpts.oneFailurePerSpec" instead.
```

```diff
- jasmineOpts: { stopSpecOnExpectationFailure: true }
+ jasmineOpts: { oneFailurePerSpec: true }
```

Synchroniczne matchery Jasmine znów są synchroniczne. W v9 globalne `expect` było `expectAsync` z Jasmine, więc `expect(1).toBe(1)` zwracało promise. W v10 wbudowane matchery Jasmine oraz matchery dodane przez `jasmine.addMatchers` zwracają `undefined`. Matchery WebdriverIO, asynchroniczne matchery Jasmine i matchery z `jasmine.addAsyncMatchers` nadal zwracają promise, więc nadal używaj z nimi `await`. Nie musisz zmieniać `await expect($('#logo')).toBeDisplayed()` na `expectAsync()`: globalne `expect` samo przekazuje matchery WebdriverIO do `expectAsync`. `await expect(1).toBe(1)` nadal działa.

Nieudana synchroniczna asercja bez `await` powoduje teraz niepowodzenie specyfikacji. W v9 był to odrzucony promise: jeśli nic na niego nie czekało, specyfikacja mogła przejść, a w logu pojawiało się jedynie nieobsłużone odrzucenie. Po aktualizacji przyjrzyj się specyfikacjom, które zaczynają kończyć się niepowodzeniem. Miały one ukryty błąd w v9, a poprawka należy do testu lub aplikacji, nie do wywołania `expect`:

```js
it('saves the form', async () => {
    const onSave = jasmine.createSpy('onSave')
    await submitForm(onSave)
    // v9: przechodził nawet wtedy, gdy `onSave` nie zostało wywołane
    // v10: kończy się niepowodzeniem, gdy `onSave` nie zostało wywołane
    expect(onSave).toHaveBeenCalled()
})
```

Wynik synchronicznego matchera to teraz `undefined`, więc `.then()` lub `.catch()` na nim zgłasza `TypeError`:

```diff
- expect(total).toBe(3).then(() => log('ok'))
+ expect(total).toBe(3)
+ log('ok')
```

Inne skutki tej zmiany:

- `oneFailurePerSpec` zatrzymuje teraz specyfikację przy pierwszej nieudanej asercji: natychmiast w przypadku synchronicznego matchera, a w przypadku asynchronicznego matchera z `await` — gdy promise się rozstrzygnie.
- Matchery szpiegów Jasmine działają bez `await`. W v9 `toHaveBeenCalled`, `toHaveSpyInteractions` i `toHaveNoOtherSpyInteractions` kończyły się błędem "Does not take arguments", a niewywołany szpieg przechodził bez `await`.
- `jasmine.addMatchers` nie jest już podmieniane, więc Jasmine nie wyświetla już ostrzeżenia "Monkey patching detected".

Nieudany `afterAll` powoduje teraz niepowodzenie uruchomienia. W v9 reporter pokazywał nieudany hook, ale uruchomienie i tak kończyło się sukcesem. Plik spec, który zaczyna w ten sposób kończyć się niepowodzeniem, miał ukryty błąd w v9: popraw hook.

`toHaveSize` ma dwa znaczenia. Na wartości WebdriverIO jest to matcher WebdriverIO i sprawdza rozmiar elementu: elementu, tablicy elementów (w tym wyniku `$$().filter()`), `Element[]`, elementu multi-remote, przeglądarki, kontekstu przeglądania, mocka, wrappera `some()` lub promise, takiego jak łańcuchowe `$()`. Na każdej innej wartości jest to matcher Jasmine i sprawdza długość. W v9 zawsze uruchamiany był matcher Jasmine.

```js
expect([1, 2]).toHaveSize(2)                                   // Jasmine, synchronicznie
await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO, asynchronicznie
```

Typy podlegają tym samym regułom. `@wdio/jasmine-framework` typuje teraz globalne `expect` matcherami Jasmine oraz matcherami WebdriverIO i asynchronicznymi matcherami Jasmine, które zwracają promise. Usuń `expect-webdriverio/jasmine-wdio-expect-async` z `types` w swoim `tsconfig.json`, ponieważ typuje on każdy matcher jako asynchroniczny. Dodaj `jasmine`, jeśli go tam nie ma:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "types": ["node", "@wdio/globals/types", "expect-webdriverio/jasmine-wdio-expect-async", "@wdio/jasmine-framework"]
+        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
     }
 }
```

`expect.oneOf()` i `expect.multiRemote()` działają teraz także w specyfikacjach Jasmine. Wcześniej nie było ich w `expect` Jasmine w czasie wykonania.

## expect-webdriverio 8 {#expect-webdriverio-8}

`@wdio/globals`, `@wdio/runner` i `@wdio/browser-runner` wymagają `expect-webdriverio` 8 jako zależności peer. W v9 był to `expect-webdriverio` 5, 6 lub 7. Jeśli Twój `package.json` wymienia `expect-webdriverio`, zaktualizuj go do wersji 8 w tej samej zmianie co pakiety `@wdio/*`.

`expect-webdriverio` 8 ma własne zmiany niekompatybilne wstecz. Jego [przewodnik migracji z v7 do v8](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v7-to-v8) wymienia każdą zmianę i jej zamiennik. Przy przejściu z `expect-webdriverio` 5 lub 6 przeczytaj także jego [przewodnik migracji z v5 do v6](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v5-to-v6): wersja 8 usuwa API, które zostały oznaczone jako przestarzałe w wersjach od 5.6.9 do 6.0.0. Wersja 7 nie ma przewodnika migracji. Dodaje obsługę multi-remote, a `toMatchSnapshot()` i `toMatchInlineSnapshot()` na `$$()` zapisują teraz `outerHTML` każdego elementu: zaktualizuj te snapshoty. Te zmiany najprawdopodobniej wpłyną na zestaw testów:

- `toHaveText` na `$$()` porównuje elementy indeks po indeksie. Oczekiwana tablica w innej kolejności niż na stronie kończy się niepowodzeniem. Użyj kolejności ze strony, `expect.oneOf()` lub `expect.arrayContaining()`.
- Tablica oczekiwanych wartości na pojedynczym elemencie powoduje niepowodzenie `toHaveText`, `toHaveHTML`, `toHaveComputedLabel`, `toHaveComputedRole` i `toHaveElementClass`. Użyj `expect.oneOf()`. W przypadku `toHaveElementClass` tablica oznaczała „ma którąkolwiek z tych klas”: użyj `expect.oneOf()` lub jednej asercji dla każdej klasy, gdy element musi mieć je wszystkie.
- Matcher listy (`expect.arrayContaining()`, `expect.arrayOf()`) na pojedynczym elemencie lub z `some()` zgłasza błąd. Na `$$()` porównuje wartości wszystkich elementów naraz.
- Brakujący atrybut lub właściwość nigdy nie pasuje, nawet do matchera, który akceptuje brak wartości, takiego jak `expect.not.stringContaining()`.
- `URL`, `Set`, `Map` i wartości binarne są porównywane według zawartości. Asercja, która przechodziła przez pomyłkę, może teraz zakończyć się niepowodzeniem.
- Typy pomocnicze nie są już globalne. Plik, który używa `Test`, `TestResult`, `Scenario` lub `WdioCustomMatchers` bez importu, kończy się błędem `Cannot find name`: użyj `Frameworks.Test`, `Frameworks.TestResult` i `Frameworks.Scenario` z `@wdio/types` oraz `ExpectWebdriverIO.Matchers`.
- `setFeatureFlags()` i opcja `featureFlags` zostały usunięte.
- Usunięto te przestarzałe API: `setOptions` (użyj `setDefaultOptions`), `getConfig` (użyj `getDefaultOptions`), `matchers` (użyj `wdioCustomMatchers`), `toHaveAttr` (użyj `toHaveAttribute`), `toHaveClass` (użyj `toHaveElementClass`), `toBeRequestedWithResponse()` (użyj `toBeRequestedWith({ response })`) oraz `expect-webdriverio/types` (użyj `expect-webdriverio/expect-global`).
- Hooki `beforeAssertion` i `afterAssertion` otrzymują nazwę aliasu wywołanego przez test dla `toBeExisting`, `toBePresent`, `toHaveLink`, `toHaveValue` i `toBeRequested`. W v9 otrzymywały nazwę matchera kryjącego się za aliasem, na przykład `toExist` dla `toBeExisting`.
- Na przeglądarce multi-remote przekazuj do `expect` wynik `$$()`. Zwykła tablica, taka jak `[...elements]` lub `Array.from(elements)`, nie jest rozpoznawana jako elementy i asercja kończy się niepowodzeniem.

Na przeglądarce multi-remote jedna asercja sprawdza każdą instancję, a `expect.multiRemote()` podaje jedną oczekiwaną wartość na instancję. Zobacz [Asercje multiremote](/docs/multiremote#assertions).

`autoAssertOnTestEnd: false` teraz działa. v9 je ignorowało, więc niepowodzenia miękkich asercji zawsze powodowały niepowodzenie testu. Jeśli ustawiasz tę opcję, wywołuj `expect.assertSoftFailures()` w testach lub usuń opcję: w przeciwnym razie niepowodzenie miękkiej asercji nie powoduje już niepowodzenia testu.

## Pakiety sterowników {#driver-packages}

WebdriverIO v10 uruchamia Firefox, Edge i Safari za pomocą `geckodriver` 8, `edgedriver` 8 i `safaridriver` 3. W v9 używało `geckodriver` i `edgedriver` 6 lub 7 oraz `safaridriver` 1 lub 2. WebdriverIO je instaluje, więc nie musisz ich samodzielnie wymieniać. Jeśli Twój `package.json` wymienia któryś z nich, zaktualizuj go w tej samej zmianie co pakiety `@wdio/*`.

`geckodriver` i `edgedriver` przyjmują `@wdio/logger` jako zależność peer, więc logują przez logger Twojej instalacji WebdriverIO. W v9 `geckodriver` i `edgedriver` dostarczały własną kopię `@wdio/logger`, a ta druga kopia opróżniała plik logu w `outputDir`. Uruchom `npm ls @wdio/logger`: każda kopia powinna mieć wersję 10. Wtyczka lub usługa, która nadal zależy od wersji 9, ma ten sam skutek.

[Uwagi dotyczące aktualizacji sterowników](https://github.com/webdriverio/driver#upgrading-to-geckodriver-8-edgedriver-8-and-safaridriver-3) wymieniają każdą zmianę. Te zmiany mogą wpłynąć na projekt WebdriverIO:

- Pobieranie sterowników używa `HTTPS_PROXY` i `HTTP_PROXY`. W v9 pobieranie `geckodriver` i `edgedriver` je ignorowało. Jeśli w Twoim środowisku ustawiono proxy, ale CDN sterowników musi być osiągany bezpośrednio, dodaj jego host do `NO_PROXY`.
- `geckodriver` nie odczytuje już `GECKODRIVER_FILEPATH`. Użyj `GECKODRIVER_PATH`.
- `wdio:edgedriverOptions` i `wdio:safaridriverOptions` akceptują `spawnOpts`, tak jak `wdio:chromedriverOptions`.

## Pobieranie przeglądarek {#browser-downloads}

W v9 WebdriverIO samodzielnie rozpakowywało pliki zip Chrome, Chromium i Chromedriver. W v10 używa systemowego polecenia `unzip` na Linuksie i macOS (`tar.exe` lub PowerShell na Windows). Odchudzone obrazy Docker, takie jak `node:24-slim`, go nie mają: zainstaluj je, zobacz [Docker](/docs/docker#images-where-webdriverio-downloads-the-browser).

W v9 pobieranie Chrome, Chromium, Firefox i Chromedriver używało `HTTPS_PROXY` i `HTTP_PROXY`. W v10 używa ich tylko wtedy, gdy w Twoim projekcie zainstalowano `proxy-agent` lub gdy Node.js działa z `NODE_USE_ENV_PROXY=1`. WebdriverIO loguje ostrzeżenie, gdy zmienna proxy jest ustawiona, ale pobieranie by ją zignorowało. Zobacz [Proxy dla pobierania przeglądarek i sterowników](/docs/proxy#proxy-for-browser-and-driver-downloads).

## Proxy z `setGlobalDispatcher` {#proxy-with-setglobaldispatcher}

WebdriverIO v10 używa `undici` 8. W v9 używało `undici` 6. Jeśli Twoja konfiguracja wywołuje `setGlobalDispatcher` z Twojego własnego `undici`, zaktualizuj ten pakiet do wersji 8. WebdriverIO nie widzi dispatchera ustawionego przez `undici` 6 ani przez `undici` 7 starsze niż 7.27: jego żądania omijają wtedy to proxy, bez żadnego błędu.

## Profil Chrome na Windows {#chrome-profile-on-windows}

W v9 worker testrunnera na Windows przekazywał Chrome folder profilu `wdio-chrome-<worker id>-<time>` w `outputDir` (lub w folderze tymczasowym), gdy Twoje capabilities nie ustawiały `--user-data-dir`. Folder pozostawał na dysku po uruchomieniu, a dwie sesje jednego workera, na przykład instancje workera multi-remote, mogły otrzymać ten sam folder.

W v10 WebdriverIO nie dodaje folderu profilu. ChromeDriver przydziela każdej sesji własny tymczasowy profil w systemowym folderze tymczasowym, także po `reloadSession()`, tak jak na Linuksie i macOS. Aby zachować profil, na przykład jego zrzuty awarii `Crashpad`, ustaw własny `--user-data-dir`. WebdriverIO nigdy go nie zmienia ani nie usuwa. Przydziel każdej sesji własny folder: capabilities w pliku konfiguracyjnym są odczytywane raz przez launcher, więc ustaw folder w `beforeSession`, który działa w każdym workerze:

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

Te foldery pozostają na dysku po uruchomieniu: usuń je, gdy nie będą już potrzebne.

W konfiguracji multi-remote `capabilities` ma jeden wpis dla każdej instancji: zrób to samo dla każdego `capabilities[name].capabilities`. W przypadku capabilities W3C użyj `capabilities.alwaysMatch`.

## Globalna zmienna multi-remote {#multi-remote-global}

Globalna zmienna `multiremotebrowser` pisana małymi literami została usunięta z `@wdio/globals`, a także z globalnych zmiennych `eslint-plugin-wdio`. Użyj `multiRemoteBrowser`.

```diff
- import { multiremotebrowser } from '@wdio/globals'
+ import { multiRemoteBrowser } from '@wdio/globals'
```

## Capabilities {#capabilities}

`specs` i `exclude` w capabilities nie są już odczytywane. Użyj `wdio:specs` i `wdio:exclude`.

```diff
  capabilities: [{
      browserName: 'chrome',
-     specs: ['./test/specs/chrome/**/*.js'],
-     exclude: ['./test/specs/chrome/skip.js']
+     'wdio:specs': ['./test/specs/chrome/**/*.js'],
+     'wdio:exclude': ['./test/specs/chrome/skip.js']
  }]
```

Klucze konfiguracji najwyższego poziomu pozostają `specs` i `exclude`. Pozostawiona goła lista w capability nie wybiera plików dla tej capability. Capability używa wtedy `specs` i `exclude` z najwyższego poziomu.

Aliasy `tunnelIdentifier` i `parentTunnel` zostały usunięte z typów opcji Sauce Labs. Użyj `tunnelName` i `tunnelOwner`.

## `--shard` {#--shard}

`--shard` jest numerowany od jedynki. W v9 `--shard 0/4` nie uruchamiało żadnej specyfikacji i kończyło się sukcesem, a `--shard 0/1` uruchamiało wszystkie specyfikacje. Oba kończą się teraz błędem `the "shard.current" value has to be an integer between 1 and "shard.total"`. Macierz CI z indeksem liczonym od 0 musi używać wartości od 1 do 4.

## TypeScript {#typescript}

Typy `Element`, `MultiRemoteBrowser` i `MultiRemoteElement` eksportowane przez `webdriverio` zostały usunięte. Użyj globalnej przestrzeni nazw `WebdriverIO`.

```diff
- import type { Element } from 'webdriverio'
- const elem: Element = await $('#foo')
+ const elem: WebdriverIO.Element = await $('#foo')
```

`ChainablePromiseElement` deklaruje teraz `then`, a `ChainablePromiseArray` deklaruje `then`, `catch` i `finally`. Typy łańcuchowe opisują wartość przed `await`. Nie pasują już do wartości po `await`:

```ts
let elem: ChainablePromiseElement
elem = await $('h1')
// TS2741: Property 'then' is missing in type 'Element' but required in type 'ChainablePromiseElement'.

let elems: ChainablePromiseArray
elems = await $$('li')
// TS2322: Type 'ElementArray' is not assignable to type 'ChainablePromiseArray'.
```

Typuj wartość po `await` jako `WebdriverIO.Element` lub `WebdriverIO.ElementArray`:

```diff
- let elem: ChainablePromiseElement = await $('h1')
- let elems: ChainablePromiseArray = await $$('li')
+ let elem: WebdriverIO.Element = await $('h1')
+ let elems: WebdriverIO.ElementArray = await $$('li')
```

Oba typy łańcuchowe pasują teraz do `T extends PromiseLike<unknown>`. Typ warunkowy, który sprawdza `PromiseLike`, wybiera dla `$()` i `$$()` inną gałąź niż w v9. Na przykład `Awaited<ChainablePromiseElement>` to teraz `WebdriverIO.Element`, a `Awaited<ChainablePromiseArray>` to `WebdriverIO.ElementArray`.

Właściwości `$$()` bez `await` zmieniły typ. Są dostępne od razu, zanim zapytanie zostanie rozwiązane, więc odczytuj je bez `await` czy `.then()`:

| Właściwość | v9 | v10 |
|---|---|---|
| `selector` | `Promise<Selector>` | `Selector \| undefined` |
| `parent` | `Promise<...>` | rodzic, nie promise (zobacz poniżej) |
| `foundWith` | brak | polecenie, które znalazło listę, np. `$$` lub `custom$$` |
| `props` | brak | dodatkowe argumenty tego polecenia |

```diff
- const selector = await $$('li').selector
+ const selector = $$('li').selector
```

W zapytaniu łańcuchowym, takim jak `$('form').$$('input')`, `parent` to łańcuchowe `$('form')` do momentu rozwiązania listy, a potem rozwiązany element. Użyj `await` na liście, zanim użyjesz `parent` jako elementu.

W czasie wykonania `filter()`, `filterSeries()` i `slice()` na liście `$$()` zwracają listę elementów, a nie zwykłą tablicę. Wynik zachowuje `selector`, `foundWith`, `parent` i `props` listy źródłowej. W v9 `filter()` zwracało zwykłą tablicę bez tych właściwości. Typy jeszcze tego nie odzwierciedlają: `filter()` i `filterSeries()` są zadeklarowane jako zwracające `Promise<WebdriverIO.Element[]>`, a `slice()` zwraca `WebdriverIO.Element[]`, więc TypeScript zgłasza błąd, gdy odczytujesz te właściwości na wyniku.

WebdriverIO nie uruchamia ponownie zapytania dla samej listy pochodnej: indeks poza jej końcem nie czeka na kolejne dopasowania i nigdy nie zwraca elementu wykluczonego przez filtr. Jej elementy to nadal elementy zapytania źródłowego, z ich oryginalnymi `selector` i `index`. Jeśli element stanie się nieaktualny (stale), WebdriverIO pobiera go ponownie z zapytania źródłowego pod tym indeksem, co może dać inny element, jeśli strona się zmieniła. Kod, który ponownie uruchamia zapytanie listy na podstawie jej właściwości, na przykład `parent[foundWith](selector, ...props)`, otrzymuje pełną listę, a nie przefiltrowaną.

Publikowane pakiety ustawiają `typeScriptVersion` na 6.0.3, zgodnie z wersją TypeScript, z którą kompilowane jest to repozytorium.

`browser.mock()` akceptuje `URLPattern` z `urlpattern-polyfill` oraz natywny `URLPattern` (globalny w Node.js 24 i typowany przez bibliotekę `dom` w TypeScript 6).

TypeScript 6 oznacza jako przestarzałe `"moduleResolution": "node"` i `"baseUrl"` oraz czyni `strict` wartością domyślną. `create-wdio` generuje teraz `"moduleResolution": "bundler"` dla projektów ESM i `"NodeNext"` dla projektów CommonJS. Jeśli aktualizujesz TypeScript w istniejącym projekcie, zmień te opcje w swoim `tsconfig.json`.

Dla projektu ESM:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
+        "moduleResolution": "bundler",
         "module": "ESNext"
     }
 }
```

Dla projektu CommonJS użyj `NodeNext` dla obu opcji, tak jak robi to `create-wdio`:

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

TypeScript 6 zmienia także wartość domyślną `types` na `[]`, więc nie ładuje już każdego zainstalowanego pakietu `@types/*`. Jeśli Twój `tsconfig.json` nie ma listy `types`, zmienne globalne, takie jak `describe` i `it` z Mocha, kończą się błędem `Cannot find name`. Wymień pakiety typów, których używają Twoje testy, tak jak robi to `create-wdio`. Na przykład z Mocha:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
+        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
     }
 }
```

`npm create wdio@latest` zapisuje `compilerOptions.target` i `compilerOptions.lib` jako `es2024`. Sprawdzanie typów tego pliku wymaga TypeScript 5.7 lub nowszego. `tsx`, który uruchamia konfigurację i testy, nie sprawdza typów, więc starszy kompilator ma znaczenie tylko wtedy, gdy samodzielnie uruchamiasz `tsc`.

Istniejący `tsconfig.json` nie jest nadpisywany. Wygenerowana konfiguracja, która rozszerza inną konfigurację, zachowuje `target` i `lib` konfiguracji nadrzędnej.

W hooku `afterAssertion` typ `params.result` to teraz `{ pass, message }`, tak jak zwracają go matchery. W v9 typ był `{ result, message }`, ale `params.result.result` w czasie wykonania zawsze miało wartość `undefined`. Odczytuj `params.result.pass`:

```diff
  afterAssertion (params) {
-     console.log(params.matcherName, params.result.result)
+     console.log(params.matcherName, params.result.pass)
  }
```

`pass` ma wartość `true`, gdy wartość pasuje do oczekiwanej, również z `.not`. Zatem z `.not` asercja przechodzi, gdy `pass` ma wartość `false`. Hook nie informuje, czy test użył `.not`.

## Hooki poleceń {#command-hooks}

Polecenie elementu uruchamia hooki `beforeCommand` i `afterCommand` raz, z argumentami polecenia. W v9 uruchamiało je 2 lub 3 razy, a pierwsze wywołanie otrzymywało `[]` jako `args`. Polecenie uruchamiane wewnątrz innego (na przykład `getElementText` w `getText`) nadal ma własną parę. Hooki nie są uruchamiane dla funkcji zdarzeń `emit`. Hook, który zlicza polecenia lub mierzy ich czas, widzi każde polecenie raz.

W przypadku polecenia elementu `beforeCommand` jest uruchamiany, zanim WebdriverIO zaczeka na element, więc elementu może tam jeszcze nie być. `afterCommand` jest uruchamiany po oczekiwaniu i ewentualnych ponowieniach, z wynikiem lub błędem ostatniej próby. Hook, który potrzebuje znalezionego elementu, używa `afterCommand`.

Polecenie zmienione za pomocą `overwriteCommand()` oraz zapytanie łańcuchowe na promise (`$('a').$('b')`) nadal mogą uruchomić hooki więcej niż raz.

## Reportery {#reporters}

Zdarzenie przeglądarki `result` jest przekazywane do reporterów jako `client:afterCommand`. Ten ładunek (payload) i typ `AfterCommandArgs` nie mają już właściwości `name`. Zamiast niej odczytuj `command`. Niestandardowe polecenia już wysyłały `command`.

```diff
  onAfterCommand(args) {
-     console.log(args.name)
+     console.log(args.command)
  }
```

### Niestandardowe reportery z Cucumber {#custom-reporters-with-cucumber}

W sekwencyjnym uruchomieniu Cucumber wysyła teraz `test:end` po każdym kroku (lub po każdym scenariuszu z `scenarioLevelReporter`), więc `onTestEnd` działa tak jak w Mocha i Jasmine. Próba scenariusza, którą Cucumber uruchamia ponownie z `scenarioLevelReporter`, kończy się `onTestRetry` i nie otrzymuje `onTestEnd`. Kończ pracę dla testu w `onTestEnd`, a dla takiej próby w `onTestRetry`. Reporter, który wykonuje tę pracę zarówno w `onTestPass` lub `onTestFail`, jak i w `onTestEnd`, ponieważ Cucumber nie wysyłał `onTestEnd`, teraz wykonuje ją 2 razy.

Krok, który kończy się niepowodzeniem w próbie uruchamianej ponownie przez Cucumber, wywołuje teraz `onTestRetry`, a nie `onTestFail`. WebdriverIO usuwa tę próbę z `this.counts`, zanim wywoła `onSuiteRetry`. Zobacz [Niestandardowy reporter](/docs/customreporter).

### Allure {#allure}

`addEnvironment(name, value)` w `@wdio/allure-reporter` zostało usunięte. Nie miało żadnego efektu. Ustawiaj wiersze środowiska za pomocą [`reportedEnvironmentVars`](/docs/allure-reporter) w opcjach reportera Allure.

### Reporter JSON {#json-reporter}

`state.failed` zlicza tylko ostatnią próbę ponawianego testu. W v9 zliczało każdą nieudaną próbę. Przy `retries` w Mocha, `retry` w Cucumber z `scenarioLevelReporter` i `retry` w Vitest wcześniejsze próby pozostają w `suites[].tests` z `state: 'failed'` i `retried: true`: pomijaj je, gdy Twój skrypt zlicza testy. Przy `retry` w Cucumber na poziomie kroków wcześniejszych prób nie ma w pliku. W Vitest hook ponawianej próby oraz hook, którego błąd jest niepowodzeniem jego testu, nie są liczone w `state.failed`.

### Reporter JUnit {#junit-reporter}

W uruchomieniu multi-remote `classname` przypadku testowego i nazwa właściwości `capabilities` zawierają nazwę każdej instancji i jej przeglądarki, na przykład `chromeA-chrome_155_0_8059_85_mac+chromeB-chrome_155_0_8059_85_mac.a_test_case`. W v9 ta część była pusta (`.a_test_case`). Zaktualizuj filtry oparte na tych wartościach. Historia tych testów w Twoim narzędziu CI jednorazowo zacznie się od nowa.

### Reporter Cucumber JSON {#cucumber-json-reporter}

`wdio-cucumberjs-json-reporter` został przeniesiony do repozytorium WebdriverIO jako [`@wdio/cucumberjs-json-reporter`](/docs/cucumberjs-json-reporter). Pakiet społeczności jest przeznaczony tylko dla v9: instaluje `@wdio/reporter` 9 i `@wdio/logger` 9.

```sh
npm uninstall wdio-cucumberjs-json-reporter
npm install @wdio/cucumberjs-json-reporter --save-dev
```

`reporters: ['cucumberjs-json']` pozostaje bez zmian: WebdriverIO ładuje `@wdio/cucumberjs-json-reporter` dla tej nazwy. Zamień importy w plikach kroków:

```diff
- import cucumberJson from 'wdio-cucumberjs-json-reporter'
+ import cucumberJson from '@wdio/cucumberjs-json-reporter'
```

Opcje są takie same. Pliki JSON dokładniej odpowiadają formatowi Cucumber JSON. Sprawdź narzędzia i skrypty, które je odczytują:

- `id` scenariusza to `<feature id>;<scenario id>`, a `<feature id>;<rule id>;<scenario id>` dla scenariusza w `Rule:`, tak jak w formacie Cucumber JSON. Wcześniej części nie miały separatora.
- `id` funkcjonalności zachowuje znaki takie jak `:` i `/` (tylko spacje stają się `-`), tak jak w formacie Cucumber JSON. Nazwy plików JSON się nie zmieniają, ale część z nazwą funkcjonalności dłuższa niż 200 bajtów (na przykład z wieloma znakami spoza ASCII) jest przycinana i kończy się hashem (Linux dopuszcza 255 bajtów w nazwie pliku), a nazwa urządzenia Windows, taka jak `con`, zaczyna się od `_`.
- `keyword` funkcjonalności i scenariusza to słowa kluczowe z pliku, na przykład `Scenario Outline` lub `Fonctionnalité`, tak jak w formacie Cucumber JSON. Wcześniej zawsze były to `Feature` i `Scenario`.
- Scenariusze i kroki mają `line`.
- Tagi mają postać `{ name, line }`, tak jak w formacie Cucumber JSON; tagi scenariusza otrzymują linię z pliku feature. Wcześniej były to wewnętrzne obiekty Cucumber z `location`, `id` lub `astNodeId` (losowym przy każdym uruchomieniu), a tagi scenariusza nie miały linii.
- Hooki to kroki z `hidden: true` i bez `name`. Wcześniej hook miał puste `name`.
- Argument doc string ma postać `{ content, line }`. Wcześniej był to tekst doc stringa.
- Hook, który Cucumber pomija (po nieudanym hooku lub hook zwracający `'skipped'`), ma status `skipped`, a hook zwracający `'pending'` ma status `pending`, tak jak w formacie Cucumber JSON. Wcześniej miały status `passed`.
- Status niejednoznacznego kroku to `ambiguous`, tak jak w formacie Cucumber JSON, a jego `error_message` wymienia pasujące definicje kroków. Wcześniej był to `skipped` bez podania powodu lub `failed` z `cucumberOpts.failAmbiguousDefinitions`.
- Status niezdefiniowanego kroku to `undefined`. Wcześniej był to `failed` lub `pending` z `cucumberOpts.ignoreUndefinedDefinitions`.
- Scenariusz, który Cucumber uruchamia ponownie (`cucumberOpts.retry`), zawiera tylko kroki ostatniej próby. Wcześniej zawierał kroki wszystkich prób.
- Z `cucumberOpts.tagsInTitle` nazwy funkcjonalności i scenariuszy, identyfikatory i nazwy plików nie zawierają tagów.
- Gdy worker uruchamia kilka plików feature (zgrupowane specyfikacje), reporter zapisuje jeden plik dla każdej funkcjonalności. Wcześniej wszystkie scenariusze trafiały do pliku pierwszej funkcjonalności.
- W sesji multi-remote metadane pochodzą z pierwszej instancji.

Wcześniej brakowało tych elementów lub były błędne: kroki `*`, słowo kluczowe kroków `But`, załączniki z hooka `before` WebdriverIO, obiekt załączony jako `text/plain` (jest to tekst JSON, a nie `[object Object]`) oraz ciąg JSON załączony jako `application/json` (pozostaje bez zmian, nie jest kodowany drugi raz). Słowa kluczowe kroków są zgodne z nagłówkiem `# language:` pliku feature, a następnie z `cucumberOpts.language` (opcja `language` reportera jest używana tylko wtedy, gdy `cucumberOpts.language` nie jest ustawione). Z `cucumberOpts.scenarioLevelReporter: true` reporter nie zapisuje żadnego pliku i loguje ostrzeżenie: format wymaga kroków.

### Reporter wideo {#video-reporter}

`wdio-video-reporter` został przeniesiony do repozytorium WebdriverIO jako [`@wdio/video-reporter`](/docs/video-reporter). Pakiet społeczności jest przeznaczony tylko dla v9: instaluje `@wdio/reporter` 9 i `@wdio/logger` 9.

```sh
npm uninstall wdio-video-reporter
npm install @wdio/video-reporter --save-dev
```

Pakiet społeczności sam instalował ffmpeg. `@wdio/video-reporter` tego nie robi: [zainstaluj ffmpeg](/docs/video-reporter#install-ffmpeg) na każdej maszynie, która uruchamia testy, także w CI i w obrazach Docker, albo ustaw opcję `ffmpegPath` lub zmienną środowiskową `FFMPEG_PATH`. Bez ffmpeg reporter loguje ostrzeżenie i nie tworzy wideo.

```sh
brew install ffmpeg                                         # macOS
sudo apt-get update && sudo apt-get install -y ffmpeg       # Ubuntu, Debian
winget install --id Gyan.FFmpeg -e                          # Windows
```

`reporters: ['video']` pozostaje bez zmian: WebdriverIO ładuje `@wdio/video-reporter` dla tej nazwy. Zamień importy z `wdio-video-reporter` na `@wdio/video-reporter`. Opcje są takie same, z następującymi zmianami:

- `snapshotCommands` używa ostatniej części endpointów W3C WebDriver. Stara wartość domyślna wymieniała także nazwy z JSON Wire Protocol, takie jak `buttonup`, `moveto`, `keys` lub `accept_alert`. Te nazwy nigdy nie pasują do polecenia v10. Użyj nazw z [listy domyślnej](/docs/video-reporter#snapshotcommands), na przykład `actions`, `value` lub `accept`.
- W sesji WebDriver BiDi reporter wykonuje także klatkę po `url`, `back`, `forward`, `refresh` i `actions`.
- W sesji WebDriver BiDi reporter wykonuje klatki za pomocą WebDriver BiDi, a następne polecenie czeka na klatkę polecenia poprzedniego (około 50–70 ms w Chrome), dzięki czemu każda klatka pokazuje stronę swojego polecenia. Wcześniej w Chrome zrzut ekranu na początku nawigacji WebDriver BiDi mógł sprawić, że test czekał 10 sekund.
- W sesji multi-remote klatkę wykonują tylko polecenia pierwszej instancji. Wcześniej polecenia każdej instancji wykonywały klatkę pierwszej instancji.
- Polecenie `GET` tylko odczytuje stronę, więc nie tworzy klatki, chyba że z `recordAllActions`. Wcześniej `getUrl`, `getSize` lub `getValue` tworzyły klatkę, ponieważ ostatnia część ich endpointu (`url`, `rect`, `value`) znajduje się w `snapshotCommands`.
- Data w nazwach plików wideo ma format `YYYY-MM-DD--HH-MM-SS-mmm` na każdej maszynie. Wcześniej zależała od ustawień regionalnych maszyny.
- `videoFormat` akceptuje `webm` (domyślnie) i `mp4`. Wcześniej `videoFormat: 'default'` tworzyło wideo mp4; teraz loguje ostrzeżenie i tworzy wideo webm. Użyj `videoFormat: 'mp4'`.
- Z reporterem Allure test bez wideo nie otrzymuje już pustego załącznika wideo.

### Reporter HTML {#html-reporter}

`wdio-html-nice-reporter` został przeniesiony do repozytorium WebdriverIO jako [`@wdio/html-reporter`](/docs/html-reporter). Stary pakiet jest przeznaczony tylko dla v9.

```sh
npm uninstall wdio-html-nice-reporter
npm install @wdio/html-reporter --save-dev
```

Nazwa reportera to `html`. Zmień nazwę w `reporters` oraz importy:

```diff
- import { ReportAggregator } from 'wdio-html-nice-reporter'
+ import { ReportAggregator } from '@wdio/html-reporter'

  reporters: [
-     ['html-nice', { outputDir: './reports/html-reports/' }]
+     ['html', { outputDir: './reports/html-reports/' }]
  ]
```

Opcje są takie same. Zmień także:

- `ReportEvents` pochodzi z `@wdio/html-reporter`. Testy, które nadal używają `@rpii/wdio-report-events`, działają, ponieważ oba wysyłają te same zdarzenia.
- Skrypt wiersza poleceń to `node_modules/@wdio/html-reporter/build/makeReport.js`. Wcześniej był to `node_modules/wdio-html-nice-reporter/lib/makeReport.js`.
- Z Cucumber raport zlicza scenariusze, a nie kroki, i zlicza tylko ostatnią próbę ponawianego scenariusza.
- Skrypt `makeReport.js` kończy się kodem wyjścia 1, gdy nie tworzy kompletnego raportu, więc krok CI może teraz zakończyć się niepowodzeniem. Wcześniej zawsze kończył się kodem 0. Teraz używa swojego argumentu folderu, przyjmuje tytuł raportu jako trzeci argument i nie otwiera przeglądarki, gdy ustawiono `CI`.
- Pliki JSON nie zawierają danych uwierzytelniających. `info` zachowuje tylko pola, których używa raport, a `info.capabilities` zachowuje tylko nazwy przeglądarki, platformy i urządzenia. Zestawy nie mają `hooksAndTests`, a `info.retry` to próba pliku spec. Sprawdź skrypty, które odczytują te pliki.

## `$` jest ścisły {#-is-strict}

`$` reprezentuje teraz __dokładnie jeden__ element. Jeśli selektor zostanie rozwiązany do więcej niż jednego elementu, polecenie zgłasza `StrictSelectorError` zamiast po cichu użyć pierwszego dopasowania:

```js
// v9 — klika pierwszy przycisk, nawet jeśli jest ich 12
await $('button').click()

// v10
await $('button').click()
// StrictSelectorError: strict mode violation: `$("button")` resolved to 12 elements, expected 1.
// Use `$$("button")` to work with all matches, `$$("button")[0]` if you explicitly want the first one,
// or narrow down the selector so it matches a single element.
```

Odpowiada to [lokatorom Playwright](https://playwright.dev/docs/locators#strictness). Cypress działa inaczej: jego zapytania mogą zostać rozwiązane do kilku elementów, a to polecenia akcji, takie jak [`.click()`](https://docs.cypress.io/api/commands/click#Click-all-elements-with-id-starting-with-btn), domyślnie odrzucają podmiot składający się z wielu elementów. Selektor, który po cichu zostaje rozwiązany do kilku elementów, to niemal zawsze ukryty błąd: dziś przechodzi, a wchodzi w interakcję z niewłaściwym elementem, gdy tylko ktoś doda na stronie drugi przycisk.

Reguła dotyczy każdego kroku łańcucha (`$('form').$('input')`) i każdego typu selektora akceptowanego przez `$` — selektorów tekstowych (w tym tych, które przebijają shadow DOM), funkcji JS, selektorów mobilnych i odwołań do niestandardowych strategii.

### Co się nie zmieniło {#what-did-not-change}

- `$$` nadal zwraca zero lub wiele elementów.
- Dedykowane polecenia pomocnicze `custom$`, `shadow$` i `react$` nie są ścisłe — nadal zwracają pierwsze dopasowanie, podobnie jak ich odpowiedniki `$$`.
- Selektor, który niczego nie dopasowuje, nadal zwraca leniwie rozwiązywany element, więc `waitForExist` i [automatyczne oczekiwanie](/docs/autowait) działają jak wcześniej.
- Przekazanie referencji elementu, np. `$(await browser.getActiveElement())`, zawsze odnosi się do pojedynczego węzła i nigdy nie jest sprawdzane.

### Jak przeprowadzić audyt zestawu testów {#how-to-audit-your-suite}

Nie ma do tego codemoda: tylko Ty możesz ocenić, czy drugie dopasowanie to błąd, czy zamierzone działanie. Dwa praktyczne podejścia:

1. __Uruchom zestaw testów.__ Każde naruszenie zgłasza błąd z selektorem i liczbą dopasowań, co zwykle wystarcza, aby od razu je naprawić.
2. __Sprawdź z góry szerokie selektory.__ Dla każdego ogólnego `$(...)` w Twoich page objectach wypisz, ile elementów faktycznie dopasowuje:

   ```js
   console.log(await $$('button').length) // 12 → `$('button')` jest zbyt szeroki
   ```

Następnie albo zawęź selektor — najlepiej w stronę zapytania zorientowanego na użytkownika, takiego jak `$('button=Submit')` lub `$('aria/Submit')`, zobacz [Selektory](/docs/selectors) — albo wyraźnie zaznacz, że chcesz pierwsze dopasowanie:

```js
await $('button[type="submit"]').click()
// ...lub, jeśli naprawdę chodzi Ci o pierwszy
await $$('button')[0].click()
```

### Rezygnacja {#opting-out}

Dla pojedynczego zapytania:

```js
await $('button', { strict: false }).click()
```

Dla całego projektu, przywracając zachowanie z v9:

```js title="wdio.conf.js"
export const config = {
    // ...
    strictSelectors: false
}
```

Element pamięta, w jaki sposób został wyszukany, więc jego ponowne pobranie — po nieaktualnej referencji elementu lub przez `waitForExist` — zachowuje ścisłość pierwotnego wywołania.

:::info

Pod spodem ścisłe `$` wysyła żądanie `findElements` zamiast `findElement`, ponieważ zliczenie dopasowań to jedyny sposób egzekwowania reguły. W obu przypadkach jest to pojedyncza wymiana z serwerem, ale jest to widoczne dla niestandardowych usług i mocków WebDriver, które opierają się na poleceniu `findElement`.

:::

## Selektory tekstu linku {#link-text-selectors}

W sesji WebDriver BiDi `=text` i `*=text` dopasowują teraz tylko linki, tak jak w WebDriver Classic. W v9 w sesji BiDi dopasowywały także inne elementy, na przykład `<button>` z tym tekstem. Taki selektor nie znajduje teraz żadnego elementu. W przypadku innego elementu podaj jego tag lub użyj jego nazwy dostępnej (accessible name):

```diff
- await $('=Save').click()
+ await $('button=Save').click()

- await $('*=Sav').click()
+ await $('button*=Sav').click()
```

`aria/Save` również działa. Zobacz [Selektory](/docs/selectors).

## Listy elementów przed `await` {#element-lists-before-await}

Od v10 `$$()` zwraca [`ElementArray`](/docs/api/browser/$$): prawdziwą tablicę, na której możesz użyć `await`. W v9 `$$()` bez `await` było promise.

| `$$('li')` przed `await` | v9 | v10 |
| --- | --- | --- |
| `instanceof Promise` | `true` | `false` |
| `Array.isArray()` | `false` | `true` |
| `then`, `catch`, `finally` | funkcje | funkcje, dopóki lista nie zostanie załadowana |

Dopóki lista nie zostanie załadowana, `length` jest promise, a `[...list]`, `Array.from(list)` i `for...of` zgłaszają `Cannot synchronously iterate over an element list that has not resolved yet`.

To samo dotyczy `custom$$`, `shadow$$` i `react$$` oraz `$$()` na przeglądarce multi-remote. `$()` bez `await` nadal jest promise.

`await` zwraca tę samą listę, załadowaną i bez `then`. Wtedy `length` jest liczbą, a `for...of`, `[...list]` i `Array.from()` działają. Przed `await` możesz używać `for await`, indeksu (`$$('li')[0]`), `at()`, `slice()` i asynchronicznych metod iteracji (`map`, `filter`, `forEach`, ...). Te metody zwracają promise: użyj `await` na wyniku `filter()`, zanim odczytasz indeks.

Indeks poza końcem listy `$$(selector)` nie jest `undefined`, także po `await`. Jest to element, który czeka, aż lista osiągnie ten indeks, tak jak `$$('li')[5]` przed `await`: `isExisting()` zwraca `false`, a polecenie takie jak `getText()` zgłasza `Index out of bounds`, oba po upływie `waitforTimeout`. W v9 `(await $$('li'))[5]` było `undefined`. Zatem `if (list[5])` jest zawsze prawdziwe, a `list.at(5)` nigdy nie jest `undefined`. Porównuj indeks z `length`, które nie czeka:

```diff
  const list = await $$('li')
- if (list[5]) {
+ if (list.length > 5) {
```

Po `await` ujemny indeks oraz lista z `slice()` lub `filter()` dają `undefined` poza końcem. Przed `await` `list[i]` z całkowitym indeksem 0 lub większym oraz `at()` zwracają promise, który zawsze jest prawdziwy (truthy).

Kod, który czeka na wartość tylko wtedy, gdy jest ona `Promise`, albo odczytuje `length` bez `await`, nie zgłasza błędu. Odczytuje promise jako długość: `list.length > 0` i pętla taka jak `for (let i = 0; i < list.length; i++)` widzą `false`, ale `if (list.length)` i `list.length !== 0` widzą `true`. Zawsze używaj `await` na wartości. `await` na wartości, która jest już załadowana, zwraca tę wartość:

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

## Starsze sygnatury poleceń {#legacy-command-signatures}

v9 nadal akceptowało starsze formy pozycyjne i wyświetlało ostrzeżenie. v10 akceptuje tylko obiekt opcji.

[Codemod](https://github.com/webdriverio/codemod) v10 przepisuje `addCommand` i `overwriteCommand`, gdy trzeci argument jest wartością logiczną, `getHTML(true)` i `getHTML(false)` oraz `getCookies`, gdy filtr jest ciągiem znaków lub tablicą jednoelementową. Wywołanie `getCookies` z więcej niż jedną nazwą pozostaje bez zmian, ponieważ jeden filtr pasuje do jednej nazwy.

Najpierw zainstaluj codemod. WebdriverIO od niego nie zależy.

```sh
npm install jscodeshift @wdio/codemod
npx jscodeshift -t ./node_modules/@wdio/codemod/v10 ./e2e/
```

Dla plików TypeScript użyj `--parser=tsx`.

### `addCommand` i `overwriteCommand` {#addcommand-and-overwritecommand}

```diff
- browser.addCommand('myFn', fn, true)
+ browser.addCommand('myFn', fn, { attachToElement: true })

- browser.overwriteCommand('click', fn, true)
+ browser.overwriteCommand('click', fn, { attachToElement: true })
```

Trzeci argument typu boolean to błąd TypeScript. W czasie wykonania zgłasza:

```
Passing a boolean as the third argument to `addCommand` was removed in WebdriverIO v10. Use `addCommand(name, fn, { attachToElement: true })`.
```

`proto` i `instances` należą do tego samego obiektu opcji. Pomiń trzeci argument, aby dołączyć polecenie do przeglądarki.

### `getCookies` {#getcookies}

Filtry w postaci ciągu znaków i tablicy ciągów znaków są odrzucane. Przekaż [obiekt filtra ciasteczek](https://w3c.github.io/webdriver-bidi/#type-storage-CookieFilter). Jedno wywołanie filtruje jedną nazwę; wywołaj je ponownie dla kolejnej nazwy.

```diff
- await browser.getCookies('session')
- await browser.getCookies(['session', 'auth'])
+ await browser.getCookies({ name: 'session' })
+ await browser.getCookies({ name: 'auth' })
```

`getCookies()` bez argumentów nadal zwraca wszystkie ciasteczka widoczne dla strony.

### `getHTML` {#gethtml}

```diff
- await $('h1').getHTML(false)
+ await $('h1').getHTML({ includeSelectorTag: false })
```

`getHTML()` bez argumentów nadal uwzględnia własny tag elementu.

### `newWindow` {#newwindow}

`windowName` i `windowFeatures` zostały usunięte. Dotyczyły tylko WebDriver Classic. Polecenie nadal akceptuje `type`:

```diff
- await browser.newWindow('https://webdriver.io', {
-     windowName: 'WebdriverIO window',
-     windowFeatures: 'width=420,height=230,resizable,scrollbars=yes,status=1',
- })
+ await browser.newWindow('https://webdriver.io', { type: 'window' })
```

Użyj `type: 'tab'`, aby otworzyć kartę.

W sesji WebDriver BiDi `newWindow()` zwraca nowy [kontekst przeglądania](/docs/api/browsingContext) i nie przełącza się na niego. W v9 się przełączało. Zatem `browser.closeWindow()` po `newWindow()` zamyka teraz pierwszą kartę, a nie nową. Uruchamiaj polecenia dla nowej karty na kontekście zwróconym przez `newWindow()` i zamykaj go za pomocą `closeWindow()` na tym kontekście:

```diff
- await browser.newWindow('https://webdriver.io', { type: 'tab' })
- console.log(await browser.getTitle())
- await browser.closeWindow()
+ const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })
+ console.log(await tab.getTitle())
+ await tab.closeWindow()
```

W TypeScript typ wyniku to `WebdriverIO.BrowsingContext | { handle, type }`, ponieważ sesja WebDriver Classic zwraca uchwyt okna. W sesji BiDi zawęź go: `await browser.newWindow(url, { type: 'tab' }) as WebdriverIO.BrowsingContext`.

Przeglądarka pozostaje na pierwszej karcie. Usuń wywołanie `switchWindow()`, które do niej wracało: `switchWindow` zgłasza błąd w sesji BiDi. Model kontekstów przeglądania opisano w sekcji [`switchToFrame`](#switchtoframe).

### `startActivity` {#startactivity}

Akceptowany jest tylko obiekt opcji. `appWaitPackage`, `appWaitActivity` i `optionalIntentArguments` zostały usunięte. Dotyczyły tylko usuniętego endpointu HTTP Appium. `mobile: startActivity` ich nie akceptuje, a ich przekazanie zgłasza błąd.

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

## Usunięte polecenia {#removed-commands}

`browser.throttle` i przestarzałe polecenia `touchAction` zostały usunięte.

| v9 | v10 |
| --- | --- |
| `browser.throttle('Regular3G')` | [`browser.throttleNetwork('Regular3G')`](/docs/api/browser/throttleNetwork) |
| `browser.touchAction(...)` / `element.touchAction(...)` | [Actions API](/docs/api/browser/action) ze wskaźnikiem dotykowym lub polecenia mobilne [`tap`](/docs/api/mobile/tap) i [`swipe`](/docs/api/mobile/swipe) |

Gest dotykowy z Actions API:

```js
await browser.action('pointer', { parameters: { pointerType: 'touch' } })
    .move({ x: 100, y: 500 })
    .down()
    .move({ x: 100, y: 100, duration: 300 })
    .up()
    .perform()
```

## `setValue` na polach date, time, range i color {#setvalue-on-date-time-range-and-color-inputs}

Na polu input typu `range`, `date`, `datetime-local`, `month`, `week`, `time` lub `color` `setValue` ustawia teraz wartość bezpośrednio i wywołuje tylko zdarzenia `input` i `change`. W v9 czyściło pole i wpisywało klawisze, więc format daty zależał od ustawień regionalnych przeglądarki.

Przekaż wartość w formacie pola. Wartość, której przeglądarka nie potrafi sparsować, zgłasza `The browser rejected the value "<value>" for this input, which keeps its previous value.`, podobnie jak pusta wartość w polu range:

```diff
- await $('input[type="date"]').setValue('10/04/2026')
+ await $('input[type="date"]').setValue('2026-10-04')
```

Użyj `2026-10-04` dla daty, `14:30` dla czasu, `#rrggbb` dla koloru i liczby dla zakresu. Aplikacja lub test, który czeka na zdarzenia klawiszy w tych polach, nie otrzyma żadnych.

## `uploadFile` {#uploadfile}

`browser.uploadFile()` zostało usunięte. Pakowało lokalny plik do archiwum zip i wysyłało go do endpointu Selenium `file`, który nie jest częścią WebDriver ani WebDriver BiDi. Ustaw pole pliku za pomocą [`element.setFiles()`](/docs/api/element/setFiles).

```diff
- const remotePath = await browser.uploadFile('/path/to/file.png')
- await $('#file-upload').setValue(remotePath)
+ await $('#file-upload').setFiles('/path/to/file.png')
+ await $('#file-upload').setFiles(['/path/to/a.png', '/path/to/b.png'])
```

`setFiles` wymaga sesji BiDi. Ścieżki są otwierane przez przeglądarkę. Ścieżka względna jest rozwiązywana względem `process.cwd()`. Przekazywanie plików do Selenium Grid nie jest częścią v10. Zestaw testów, który polegał na `uploadFile` do przesyłania bajtów na węzeł, musi umieścić plik tam, gdzie przeglądarka może go odczytać, a następnie wywołać `setFiles`.

W klasycznej sesji lokalnej `element.setValue('/local/path')` nadal wpisuje ścieżkę, którą lokalna przeglądarka już widzi. Surowy endpoint Selenium pozostaje dostępny jako `browser.file()` dla użytkowników Grid, którzy wywołują go bezpośrednio.

## `executeAsync` {#executeasync}

`browser.executeAsync` i `element.executeAsync` zostały usunięte. Przekaż funkcję `async` do [`execute`](/docs/api/browser/execute). Wartość zwracana przez funkcję, w tym zwrócony promise, jest wynikiem polecenia. Timeout `script` nadal obowiązuje, także w sesji WebDriver BiDi: skrypt działający dłużej kończy się błędem `script timeout`. W przypadku timeoutu `script` dłuższego niż [`bidiResponseTimeout`](/docs/configuration#bidiresponsetimeout) (domyślnie 180 sekund) zwiększ oba.

```ts
const result = await browser.execute(async (a, b) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    return a + b
}, 1, 2)
```

Usuń callback `done` WebDrivera. Skrypt w postaci ciągu znaków, który oczekiwał tego callbacku jako ostatniego argumentu, musi zamiast tego zwracać promise. W czasie wykonania `executeAsync` nie jest funkcją.

## `switchToFrame` {#switchtoframe}

`browser.switchToFrame` nie jest już publicznym poleceniem.

W sesji WebDriver BiDi `switchFrame` i `switchWindow` zgłaszają błąd. Karta, okno i ramka to `WebdriverIO.BrowsingContext`, który przechowujesz. `browser.url()` nawiguje w początkowym kontekście najwyższego poziomu sesji i go zwraca. `browser.newWindow()` zwraca nowy kontekst i nie przełącza się na niego. `context.frame()` zwraca ramkę podrzędną. `context.parent` to ramka, z której ją otwarto.

```ts
const page = await browser.url('https://example.com')
const other = await browser.newWindow('https://webdriver.io', { type: 'tab' })
console.log(await page.getTitle())
const frame = await page.frame('iframe')
console.log(await frame.$('h1').getText())
const pages = await browser.browsingContexts()
```

`context.url` to ciąg znaków z URL dokumentu. Nawiguj w przechowywanym kontekście za pomocą `context.navigate(url)`. Metadane ładowania z `browser.url()` są dostępne jako `context.request`.

W sesji Classic nadal wywołuj `switchFrame` z elementem lub `null` dla ramki najwyższego poziomu. Ciąg znaków lub funkcja są tam odrzucane.

```diff
- await browser.switchToFrame(await $('iframe'))
- await browser.switchToFrame(null)
+ await browser.switchFrame($('iframe'))
+ await browser.switchFrame(null)
```

## `setTimeout` {#settimeout}

Klucz JSON Wire Protocol `page load` jest odrzucany. Użyj `pageLoad`.

```diff
- await browser.setTimeout({ 'page load': 10000 })
+ await browser.setTimeout({ pageLoad: 10000 })
```

`implicit` i `script` pozostają bez zmian.

## Dostęp do instancji multi-remote {#multi-remote-instance-access}

Przeglądarka multi-remote nie przechowuje już każdej sesji jako osobnej właściwości. To samo dotyczy elementu multi-remote. Do odwoływania się do jednej sesji służą `getInstance` i `select`.

```diff
- await browser.myChromeBrowser.url('https://webdriver.io')
- await (await browser.$('button')).myChromeBrowser.click()
+ await browser.getInstance('myChromeBrowser').url('https://webdriver.io')
+ await (await browser.$('button')).getInstance('myChromeBrowser').click()
```

Rozszerzenie (augmentation) TypeScript, które dodaje `myChromeBrowser: WebdriverIO.Browser` do `WebdriverIO.MultiRemoteBrowser`, nie odpowiada już właściwości w czasie wykonania. Usuń to rozszerzenie i wywołuj `getInstance`.

Z testrunnerem i pozostawionym włączonym `injectGlobals` nazwa instancji nadal jest zmienną globalną (`myChromeBrowser.url(...)`). Ta zmienna globalna to pojedyncza sesja. Nie jest to `browser.myChromeBrowser`.

Wyniki poleceń pozostają w kolejności capabilities: pierwszy wpis należy do pierwszego klucza w obiekcie capabilities.

`browser.$$()` na przeglądarce multi-remote zwraca `WebdriverIO.MultiRemoteElementArray`, a nie zwykłe `MultiRemoteElement[]`. Nadal jest to tablica, więc odczyt indeksu, taki jak `elements[0]`, nadal działa.

Jej metody `map`, `filter`, `forEach`, `find`, `findIndex`, `some`, `every` i `reduce` są asynchroniczne, tak jak w `WebdriverIO.ElementArray`, i zwracają promise, również po `await`. To samo dotyczy list zwracanych przez `custom$$()`, `react$$()` i `shadow$$()`. W v9 były to synchroniczne metody zwykłej tablicy:

```diff
  const items = await browser.$$('li')
- const ids = items.map((item) => item.selector)
+ const ids = await items.map((item) => item.selector)
```

`custom$()`, `react$()` oraz, na elemencie, `shadow$()`, `nextElement()`, `previousElement()` i `parentElement()` zwracają jeden `WebdriverIO.MultiRemoteElement`, tak jak `$()`. W v9 zwracały jeden element na instancję w zwykłej tablicy. Element jednej przeglądarki odczytasz za pomocą `getInstance`:

```diff
- const [chromeHost, firefoxHost] = await browser.custom$('byTestId', 'host')
- await chromeHost.click()
+ const host = await browser.custom$('byTestId', 'host')
+ await host.getInstance('myChromeBrowser').click()
```

`custom$$()`, `react$$()` oraz, na elemencie, `shadow$$()` zwracają jeden `WebdriverIO.MultiRemoteElementArray`, tak jak `$$()`. W v9 zwracały jedną listę na instancję w zwykłej tablicy. Każdy wpis odnosi się do każdej instancji. Instancja, która znajduje mniej elementów, nie ma elementu pod danym indeksem:

```diff
- const [chromeItems, firefoxItems] = await browser.custom$$('byTestId', 'item')
- await chromeItems[0].click()
+ const items = await browser.custom$$('byTestId', 'item')
+ await items[0].getInstance('myChromeBrowser').click()
```

`WebdriverIO.MultiRemoteElement['selector']` ma typ `Selector`, tak jak `WebdriverIO.Element['selector']`. W v9 miał typ `string`, ale wartość mogła być też funkcją lub odwołaniem do niestandardowej strategii. Kod TypeScript, który używa go jako ciągu znaków, na przykład `element.selector.includes('…')`, musi najpierw sprawdzić typ.

`WDIO_ENABLE_MULTI_REMOTE_SELECT` i `WDIO_ENABLE_MULTI_REMOTE_ELEMENT_ARRAY` zostały usunięte. `select()` jest zawsze dostępne, a `$$()` zawsze zwraca opisaną powyżej tablicę elementów. Usuń obie zmienne.

## Binarne odpowiedzi mocków {#binary-mock-responses}

`mock.respond()` i `mock.respondOnce()` akceptują ładunki `Uint8Array` i `ArrayBuffer`, w tym `Buffer` z polyfillem w testach komponentów bez globalnego `Buffer`.

`mock.getBinaryResponse()` jest teraz typowane jako `Uint8Array | null`. W Node.js nadal zwraca `Buffer`, ale w przeglądarce zwraca `Uint8Array`. Aby używać metod specyficznych dla Buffer w Node.js, najpierw przekonwertuj wynik różny od null:

```diff
- const base64 = mock.getBinaryResponse(requestId)?.toString('base64')
+ const bytes = mock.getBinaryResponse(requestId)
+ const base64 = bytes === null ? undefined : Buffer.from(bytes).toString('base64')
```

## Mocki sieciowe multi-remote {#multi-remote-network-mocks}

`browser.mock()` na przeglądarce multi-remote zwraca `WebdriverIO.MultiRemoteMock`, a nie tablicę mocków. `respond`, `restore` i pozostałe metody mocka działają na każdej instancji. Przechwycone żądania odczytuj z mocka dla jednej przeglądarki. Używaj typu `WebdriverIO.MultiRemoteMock` z globalnej przestrzeni nazw `WebdriverIO`.

```diff
- const [chromeMock, firefoxMock] = await browser.mock('*/api')
- expect(chromeMock.calls).toHaveLength(1)
+ const mock = await browser.mock('*/api')
+ mock.respond({ ok: true })
+ expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
+ expect(mock.instances).toEqual(['myChromeBrowser', 'myFirefoxBrowser'])
```

`getInstance` zgłasza `Multi-remote object has no instance named "<name>"`, gdy nazwa nie należy do `instances`. Mock z `browser.select('myFirefoxBrowser', 'myChromeBrowser')` wymienia te instancje w tej kolejności, która może różnić się od `browser.instances`. Nie zakładaj, że `mocks[0]` to konkretna przeglądarka.

## Odpowiedzi mocków pomijające backend {#mock-responses-that-skip-the-backend}

`mock.respond(..., { fetchResponse: false })` nie wywołuje backendu. W v9 mock, który dodatkowo filtrował po `statusCode` lub `responseHeaders`, ignorował ten filtr i nadal odpowiadał na każde pasujące żądanie. W v10 `respond()` i `respondOnce()` zgłaszają błąd, ponieważ o tych filtrach można zdecydować tylko na podstawie odpowiedzi backendu.

```diff
- const mock = await browser.mock('**/users', { statusCode: 200 })
- mock.respond({ name: 'Ada' }, { fetchResponse: false })
+ const mock = await browser.mock('**/users')
+ mock.respond({ name: 'Ada' }, { fetchResponse: false })
```

Aby zachować filtr, pomiń `fetchResponse`, aby mock pobrał odpowiedź, sprawdził status lub nagłówki, a następnie podmienił treść.

## Mocki i `reloadSession` {#mocks-and-reloadsession}

`browser.reloadSession()` przywraca mocki starej sesji. Przestają one odpowiadać na żądania, ich `calls` są czyszczone, a `respond()`, `abort()` lub `request()` na nich zgłasza `This can't be done on restored mock`. W v9 `calls` pozostawało czytelne po przeładowaniu. Odczytaj `calls` przed przeładowaniem i utwórz mocki ponownie po nim.

## Referencje elementów {#element-references}

Identyfikatory elementów używają klucza W3C WebDriver `element-6066-11e4-a52e-4f735466cecf` i właściwości `elementId`. Pole JSON Wire Protocol `ELEMENT` nie jest już częścią kontraktu elementu.

`WebdriverIO.Element` nie deklaruje już `ELEMENT`. Odczytuj `element.elementId`, które instancje elementów już udostępniają.

`browser.execute` oraz wbudowane skrypty, które przekazują element do strony (`getHTML`, `isClickable`, `isDisplayed`, `scrollIntoView` i pozostałe), przekazują tylko referencję W3C:

```diff
- await browser.execute((el) => el.ELEMENT, elem)
+ await browser.execute(
+     (el) => el['element-6066-11e4-a52e-4f735466cecf'],
+     elem
+ )
```

Treść odpowiedzi find-element, która zawiera tylko `{ ELEMENT: '...' }`, nie jest elementem. Dołącz klucz W3C. Jeśli obecne są oba klucze, WebdriverIO używa identyfikatora W3C.

Jasmine wypisuje wynik łańcuchowego `$()` przez `toJSON`. Ta wartość to ta sama referencja W3C, `{ 'element-6066-11e4-a52e-4f735466cecf': elementId }`.

W WebDriver BiDi skrypt, który zwraca `NodeList` (na przykład z `querySelectorAll`) lub `HTMLCollection` (na przykład `element.children`), daje teraz listę referencji elementów, tak jak WebDriver Classic. W v9 dawał surowe wartości BiDi, więc `browser.execute` zwracało obiekty, które nie są elementami, a strategia `custom$` lub `custom$$` zwracająca `querySelectorAll(...)` nie znajdowała żadnego elementu. Obejście takie jak `Array.from(document.querySelectorAll(...))` nadal działa i możesz je usunąć:

```diff
  browser.addLocatorStrategy('byCss', (selector) =>
-     Array.from(document.querySelectorAll(selector))
+     document.querySelectorAll(selector)
  )
```

## Selektory React {#react-selectors}

`react$` i `react$$` działają teraz z React od 16 do 19, dla aplikacji uruchamianej przez `createRoot` lub `ReactDOM.render`. Wcześniej `browser.react$` i `browser.react$$` kończyły się błędem z React 18 i nowszymi (`Could not find the root element of your application`), a w każdej wersji wynik mógł pochodzić z renderowania sprzed ostatniej aktualizacji, więc komponent dodany przez zmianę stanu nie był znajdowany.

Na stronie, na której React nie wyrenderował jeszcze korzenia (root), polecenia czekają teraz na niego do 5 sekund, zanim zakończą się błędem. Wcześniej kończyły się błędem od razu, więc aplikacja, która uruchamiała się z opóźnieniem, nie była znajdowana.

Polecenia nie używają już biblioteki [resq](https://github.com/baruchvlz/resq), a WebdriverIO już jej nie instaluje. Reguły selektorów się nie zmieniają (zobacz [Selektory React](/docs/selectors#react-selectors)), z następującymi wyjątkami:

- `react$` z `props` i `state` znajduje komponent, który pasuje do obu. Wcześniej ignorował `props`, gdy podano także `state`.
- `react$$` zwraca każdy węzeł DOM raz. Wcześniej komponent wyższego rzędu i jego dziecko dawały w niektórych przeglądarkach ten sam element dwukrotnie.
- Fragment zawierający fragment daje jedną płaską listę węzłów. Wcześniej `react$` mógł zwrócić listę.
- Filtr z wartością `null` działa. Wcześniej kończył się błędem `Cannot convert undefined or null to object`.
- Bez zakresu elementu polecenia przeszukują wszystkie korzenie React na stronie, w kolejności dokumentu, także korzenie wewnątrz innych korzeni i korzenie w otwartych shadow rootach. `react$` zwraca pierwsze dopasowanie. Wcześniej przeszukiwały tylko pierwszy korzeń, także taki, którego React jeszcze nie wyrenderował lub już odmontował, i nie przeszukiwały shadow rootów. Na stronie z więcej niż jednym korzeniem `react$$` może teraz zwrócić więcej elementów: aby przeszukać tylko jeden korzeń, wywołaj polecenie na jego kontenerze, na przykład `$('#root').react$$('MyComponent')`.
- Na kontenerze korzenia znajdującego się wewnątrz innego korzenia polecenia przeszukują wewnętrzny korzeń. Wcześniej przeszukiwały zewnętrzny korzeń.
- Na kontekście przeglądania ramki i na elemencie ramki polecenia działają. Wcześniej polecenie kontekstu kończyło się błędem `this.executeScript is not a function`, a polecenie elementu kończyło się błędem `Could not find instance of React in given element`.

Wewnętrzny skrypt `webdriverio/scripts/resq` został usunięty.

## Testowanie komponentów {#component-testing}

`@wdio/browser-runner` ponownie eksportuje `fn`, `spyOn` i typy mocków z `@vitest/spy` 5 (wcześniej 3). Mock, który Twój kod wywołuje z `new`, wymaga implementacji w postaci `function` lub `class`. Funkcja strzałkowa zgłasza `is not a constructor`, a `mockReturnValue` zgłasza błąd, gdy mock jest wywoływany z `new`.

```diff
- const Client = fn(() => ({ close: fn() }))
+ const Client = fn(function () { return { close: fn() } })
```

Inne zmiany dotyczące szpiegów opisano w [przewodniku migracji Vitest](https://vitest.dev/guide/migration).

## Puppeteer {#puppeteer}

`webdriverio` akceptuje `puppeteer-core` `>=24 <26`, w tym Puppeteer 25. `getPuppeteer()` i `@wdio/lighthouse-service` są testowane z tą linią wersji.

## ESLint {#eslint}

`eslint-plugin-wdio` wymaga ESLint 10. ESLint 9 osiągnął [koniec wsparcia](https://eslint.org/version-support/) 2026-08-06 i nie jest już wspierany. Z TypeScript używaj `typescript-eslint` 8.56.0 lub nowszego.

```sh
npm install --save-dev eslint@10 eslint-plugin-wdio
```

`eslint-plugin-wdio` eksportuje tylko płaską konfigurację `flat/recommended`. Nazwa eslintrc `plugin:wdio/recommended` została usunięta.

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    wdioConfig['flat/recommended'],
]
```

Zalecana konfiguracja przełącza się na świadomą typów regułę `wdio/no-floating-promise` zamiast `wdio/await-expect`, gdy zainstalowany jest pakiet `typescript-eslint`. Zainstalowanie samego `@typescript-eslint/eslint-plugin` nie wystarczy.

```sh
npm install --save-dev typescript typescript-eslint
```

W tym trybie konfiguracja parsuje każdy dopasowany plik za pomocą TypeScript project service. Ogranicz ją do plików TypeScript i upewnij się, że należą one do `tsconfig.json`:

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    { files: ['**/*.{ts,mts,cts,tsx}'], ...wdioConfig['flat/recommended'] },
]
```

Dopasowany plik JavaScript, który nie należy do projektu TypeScript, taki jak `wdio.conf.js`, kończy się błędem "was not found by the project service". Aby lintować także pliki JavaScript, ustaw `"allowJs": true`, dodaj je do `include` w `tsconfig.json` i rozszerz wzorzec do `**/*.{js,mjs,cjs,ts,mts,cts,tsx}`.

## Niestandardowe frameworki {#custom-frameworks}

`setupExpect` w adapterze niestandardowego frameworka nie akceptuje już `Map` matcherów, a runner nie dodaje już metody `entries` do obiektu matcherów. Iteruj za pomocą `Object.entries(wdioMatchers)`.

## Profil Firefox {#firefox-profile}

`@wdio/firefox-profile-service` nie traktuje już `legacy` jako opcji usługi. Ta flaga dotyczyła tylko Firefox 55 i starszych. Usuń ją. Pozostawione `legacy: true` zostaje zapisane w profilu jako preferencja o nazwie `legacy`.

## Usługa shared store {#shared-store-service}

`get`, `getValue` i `getValueFromPool` z `@wdio/shared-store-service` zwracają zapisane `null` jako `null`. W v9 zwracały `undefined`. `get` i `getValue` nadal zwracają `undefined` dla klucza, który nie istnieje. Jeśli czyścisz wartość za pomocą `set(key, null)`, sprawdzaj także `null`.

## Protokół WebDriver {#webdriver-protocol}

Każda sesja jest sesją [W3C WebDriver](https://w3c.github.io/webdriver/). WebdriverIO nie obsługuje JSON Wire Protocol ani Mobile JSON Wire Protocol. v9 usunęło te polecenia. v10 porzuca także kopertę odpowiedzi używaną przez te protokoły, więc serwer, który nadal ją zwraca, nie może rozpocząć sesji.

`browser.isW3C` zostało usunięte, w tym wartość przekazywana wcześniej w komunikacie workera `sessionStarted`. Przekazanie `isW3C` do `attach` jest ignorowane. Zestaw poleceń BiDi pozostaje w kliencie. Aktywne połączenie BiDi nadal zależy od `webSocketUrl`.

### `browser.back()` i `browser.forward()` w BiDi {#browserback-and-browserforward-on-bidi}

Wywołania pozostają `await browser.back()` i `await browser.forward()`. Żadne z tych poleceń nie przyjmuje argumentu ani nie zwraca wartości.

W sesji BiDi te polecenia wywołują `browsingContext.traverseHistory` z `delta` równym `-1` lub `1` w kontekście przeglądania najwyższego poziomu, a następnie czekają na gotowość dokumentu odpowiadającą `pageLoadStrategy`. `none` kończy się, gdy polecenie przejścia zostanie zaakceptowane. `eager` czeka na `browsingContext.domContentLoaded`. `normal`, wartość domyślna, czeka na `browsingContext.load`. Przywrócenie z back-forward cache nie emituje tych zdarzeń; polecenie kończy się, gdy `readyState` zatwierdzonego dokumentu już odpowiada strategii. Oczekiwanie używa timeoutu ładowania strony sesji (`timeouts.pageLoad`, 300000 ms, gdy nie ustawiono). Sesje Classic nadal wysyłają `POST /session/:sessionId/back` i `POST /session/:sessionId/forward`.

Brakujący wpis historii nadal powoduje odrzucenie. W BiDi komunikat pochodzi z `browsingContext.traverseHistory` i zawiera `no such history entry`, a nie tekst błędu klasycznego WebDrivera. Przejście, które nigdy nie osiąga oczekiwanej gotowości, zostaje odrzucone z komunikatem `History traversal timed out after <ms>ms waiting for browsingContext.domContentLoaded` lub `browsingContext.load`.

### Odpowiedź nowej sesji {#new-session-response}

Create Session musi zwracać treść W3C. WebdriverIO odczytuje `value.sessionId` i `value.capabilities`:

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

Treść JSON Wire Protocol jest odrzucana. Taka treść umieszcza `sessionId` i `status` obok `value`, a capabilities w samym `value`:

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

Tworzenie sesji zgłasza wtedy `WebDriver new session response is missing a session id or capabilities. WebdriverIO requires a W3C WebDriver server.` Ten sam błąd jest zgłaszany, gdy brakuje `value.capabilities`, nawet jeśli `value.sessionId` jest obecne.

Płaski obiekt capabilities w konfiguracji jest nadal poprawny. WebdriverIO opakowuje `{ browserName: 'chrome' }` w `alwaysMatch` przed wysłaniem żądania. Klucze z prefiksem dostawcy pomieszane z kluczami spoza zestawu capabilities W3C są nadal odrzucane. Umieść ustawienia dostawcy w `sauce:options`, `bstack:options`, `appium:options` lub innym kluczu z prefiksem.

### Odpowiedzi poleceń {#command-responses}

Wynik polecenia to `{ "value": … }`. HTTP 200 bez `error` w `value` oznacza sukces. Brakujący element to HTTP 404 z `value.error` ustawionym na `"no such element"`, co nadal umożliwia leniwe wyszukiwanie elementu. Liczbowe `status` w treści jest ignorowane, w tym `status: 0` i stary kod `status: 7` ("no such element"). Zamiast tego wysyłaj obiekt błędu W3C.

Większość poprawnie sformułowanych błędów W3C, takich jak `session not created`, `timeout`, `script timeout`, `javascript error` czy `unknown command`, nie jest ponawiana. W v9 WebdriverIO wysyłało te żądania ponownie, maksymalnie [`connectionRetryCount`](/docs/configuration#connectionretrycount) razy. Ta opcja nadal dotyczy awarii sieci, kodów statusu HTTP kwalifikujących się do ponowienia i `unknown error`. Jeśli Grid lub usługa chmurowa może na krótko odmówić sesji, użyj [`specFileRetries`](/docs/retry#add-retries-on-a-per-specfile-basis).

Eksportowany typ błędu `JSONWPCommandError` to teraz `SessionRequestError`.

### Serwery {#servers}

Sterowniki, z którymi działa WebdriverIO, już komunikują się w W3C na połączeniu klienta:

- ChromeDriver domyślnie używa W3C od Chrome 75. Edge oparty na Chromium działa tak samo. Obecny ChromeDriver nadal akceptuje `goog:chromeOptions.w3c: false`, co przełącza tę jedną sesję z powrotem na starszy protokół. WebdriverIO nie obsługuje tego przełączenia.
- geckodriver i safaridriver Apple obsługują wyłącznie W3C. Odpowiedź Safari, w której brakuje `platformName` lub `browserVersion`, nadal jest W3C.
- Selenium 4 i Grid 4 obsługują W3C. Grid przestał tłumaczyć JSON Wire Protocol w wersji 4.9.
- Appium 2 porzucił JSON Wire Protocol i Mobile JSON Wire Protocol. Appium 3 porzucił także pozostałe kształty parametrów. v10 wymaga Appium 3, co opisano poniżej. Sesja mobilna bez `setWindowRect` nadal jest W3C; ta capability oznacza, że urządzenie nie może zmieniać rozmiaru okna.

Te serwery nadal używają JSON Wire Protocol i nie są wspierane: Selenium 3, PhantomJS, EdgeHTML (`--jwp`) oraz WinAppDriver, z którym łączysz się bezpośrednio. Sterownik Appium Windows pozostaje wspierany jako klient W3C. Tłumaczy polecenia na WinAppDriver, w tym Get Element Property na endpoint atrybutu. Kieruj WebdriverIO na Appium, a nie na port WinAppDriver.

[`@wdio/jsonwp-service`](https://www.npmjs.com/package/@wdio/jsonwp-service) nie sprawia, że te serwery działają z v10. Uruchomienie sesji nadal wymaga opisanej powyżej treści W3C, a wyniki poleceń nadal ignorują liczbowe `status`. Pozostań przy WebdriverIO 9, jeśli ten serwer jest nadal wymagany.

`webdriver.remote.sessionid` nie oznacza już sesji Selenium standalone. Selenium Grid 4 jest nadal wykrywany na podstawie `se:cdp`.

Klucz timeoutu `page load` opisano w sekcji [`setTimeout`](#settimeout). Identyfikatory elementów opisano w sekcji [Referencje elementów](#element-references). Na desktopie `[name="..."]` to selektor CSS. Strategia lokalizowania `name` pozostaje dla sesji mobilnych.

## Appium {#appium}

WebdriverIO 10 wymaga **Appium 3** i aktualnych oficjalnych sterowników (UiAutomator2, XCUITest, Espresso, Windows, Mac2 i tak dalej). Appium 1.x i 2.x nie są wspierane. Pozostań przy WebdriverIO 9, jeśli nie możesz zaktualizować serwera.

```sh
npm i -D appium@^3
appium driver update installed
```

`@wdio/appium-service` deklaruje opcjonalną zależność peer `appium` w wersji `>=3` i odmawia uruchomienia starszego serwera. `create-wdio` instaluje `appium@^3`, gdy brakuje Appium lub jest on starszy niż 3.

Dostawcy chmurowi, którzy nadal udostępniają Appium 2, potrzebują obrazu z Appium 3; w przeciwnym razie musisz pozostać przy WebdriverIO 9.

### Polecenia mobilne nie przechodzą już awaryjnie na HTTP {#mobile-commands-no-longer-fall-back-to-http}

W v9 wiele mobilnych poleceń pomocniczych próbowało `browser.execute('mobile: …')` i, w razie błędu nieznanej metody, przechodziło awaryjnie na usunięty endpoint HTTP Appium. W v10 tego mechanizmu już nie ma: ten sam błąd informuje o konieczności aktualizacji do Appium 3. Preferuj polecenia mobilne WebdriverIO (`browser.lock()`, `browser.shake()`, …) lub bezpośrednie `browser.execute('mobile: …')`.

### Usunięte polecenia protokołu {#removed-protocol-commands}

Appium 3 [usunął wiele przestarzałych endpointów base-drivera](https://appium.io/docs/en/latest/guides/migrating-2-to-3/). WebdriverIO nie udostępnia już metod klienta dla większości tych tras (na przykład `appiumLock`, `touchPerform` i mapy Mobile JSON Wire Protocol). Zamiast tego użyj W3C Actions, odpowiedniego polecenia mobilnego lub metody `mobile:` execute sterownika.

### Zakres `--allow-insecure` w Appium {#appium---allow-insecure-scope}

Appium 3 wymaga prefiksu zakresu w postaci nazwy sterownika lub `*` w funkcjach `--allow-insecure`, na przykład `uiautomator2:adb_shell` lub `*:adb_shell`.

### Capabilities Appium bez prefiksu nie wybierają już sesji Appium {#unprefixed-appium-capabilities-no-longer-select-an-appium-session}

`automationName`, `deviceName` i `appiumVersion` bez prefiksu `appium:` nie sprawiają już, że WebdriverIO pomija sterownik przeglądarki i dołącza usługę Appium. Użyj capability z prefiksem lub zagnieźdź ją w `appium:options`:

```diff
- capabilities: { platformName: 'Android', automationName: 'UiAutomator2', deviceName: 'emulator' }
+ capabilities: {
+     platformName: 'Android',
+     'appium:automationName': 'UiAutomator2',
+     'appium:deviceName': 'emulator'
+ }
```

`wdio repl` emituje teraz te klucze z prefiksem, w tym `appium:app`, `appium:platformVersion` i `appium:udid`.

### `getValue` na urządzeniach mobilnych odczytuje właściwość elementu {#getvalue-on-mobile-reads-the-element-property}

`element.getValue()` wywołuje Get Element Property w każdej sesji, w tym w Appium 3. W sesji mobilnej wcześniej wywoływało Get Element Attribute.

### Sygnatura `stopRecordingScreen` ujednolicona ze `startRecordingScreen` {#stoprecordingscreen-signature-aligned-with-startrecordingscreen}

`driver.stopRecordingScreen` akceptuje teraz tylko jeden argument `options` zamiast dotychczasowych 4 argumentów, zgodnie z `driver.startRecordingScreen`. Przenieś poszczególne argumenty do obiektu:

```diff
- driver.stopRecordingScreen('webdriver.io', undefined, undefined, 'POST')
+ driver.stopRecordingScreen({ remotePath: 'webdriver.io', method: 'POST' })
```

## Nazewnictwo multi-remote {#multi-remote-naming}

API zapisywane jako `multiremote` lub `Multiremote` używają teraz camelCase / PascalCase: `multiRemote` / `MultiRemote`. Stare nazwy nie mają aliasów.

| v9 | v10 |
|----|-----|
| `multiremote()` (`webdriverio`) | `multiRemote()` |
| `WebdriverIO.MultiremoteConfig` | `WebdriverIO.MultiRemoteConfig` |
| `isMultiremote` w przeglądarce oraz w wynikach `$` i `$$` | `isMultiRemote` |
| `Capabilities.RequestedMultiremoteCapabilities` | `Capabilities.RequestedMultiRemoteCapabilities` |
| `Capabilities.WithRequestedMultiremoteCapabilities` | `Capabilities.WithRequestedMultiRemoteCapabilities` |
| `runner.isMultiremote` (reportery) | `runner.isMultiRemote` |
| `Launcher#isMultiremote`, `Launcher#isParallelMultiremote` (`@wdio/cli`) | `isMultiRemote`, `isParallelMultiRemote` |
| `isMultiremote` w `Workers.WorkerMessage`, `WorkerInstance` (`@wdio/local-runner`) i `SpecReporter#getTestLink()` | `isMultiRemote` |
| `browser.multiremoteFetch()` (`@wdio/webdriver-mock-service`) | `browser.multiRemoteFetch()` |

Wyszukaj `multiremote` i `Multiremote` (z uwzględnieniem wielkości liter) i zamień każde dopasowanie. Raporty Allure oznaczają też testy multi-remote etykietą `isMultiRemote` zamiast `isMultiremote`.

## Wirtualne ekrany na Linuksie {#virtual-displays-on-linux}

`@wdio/xvfb` zostaje zastąpione przez `@wdio/display-server`. Zamiast opakowywać każdego workera w `xvfb-run`, testrunner uruchamia jeden serwer wyświetlania dla całego uruchomienia, przed hookiem `onPrepare` jakiejkolwiek usługi. Preferuje Weston w trybie headless, a w razie potrzeby przechodzi na Xvfb. Szczegóły znajdziesz w [Headless i serwery wyświetlania](/docs/headless-and-display-servers).

Opcje mają nowe nazwy. Stare nazwy nadal działają w v10, ale logują ostrzeżenie o przestarzałości i zostaną usunięte w v11. Jeśli ustawisz obie nazwy, pierwszeństwo ma nowa:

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

`xvfbMaxRetries` i `xvfbRetryDelay` nie mają żadnego efektu i również zostaną usunięte w v11. Uruchamianie nie jest już ponawiane: jeśli Weston się nie uruchomi, testrunner próbuje Xvfb, a jeśli żaden się nie uruchomi, uruchomienie jest kontynuowane bez ekranu.

Konfiguracja, która ustawia jedną z czterech przemianowanych opcji bez jej zamiennika i nie ustawia `displayServer`, nadal używa Xvfb, jak w v9. O ile nie wyłącza serwera wyświetlania, loguje także `Preferring Xvfb, as v9 did, because the config sets v9 display keys`. Po zmianie nazw opcji dodaj `displayServer: 'xvfb'`, aby zachować Xvfb, lub pomiń to ustawienie, aby preferować Weston. W trybie auto niestandardowe polecenie instalacji uruchamia się najpierw dla Weston, a ponownie dla Xvfb tylko wtedy, gdy Weston nadal nie jest dostępny lub nie chce się uruchomić, a Xvfb nadal brakuje, więc ustaw `displayServer` na serwer, który to polecenie instaluje, aby pominąć próbę z drugim serwerem.

Automatyczna instalacja nie obsługuje już `yum`, którego v9 używało na hostach bez `dnf`. v10 wykrywa tylko `apt-get`, `dnf`, `zypper`, `pacman`, `apk` i `xbps-install`, więc na hoście, który ma tylko `yum`, zainstaluj Xvfb samodzielnie.

Tablica `xvfbAutoInstallCommand` w v9 była uruchamiana przez powłokę, więc elementy takie jak `&&` lub `VAR=value` działały. Tablice są teraz uruchamiane bez powłoki przy obu nazwach opcji, więc dla składni powłoki użyj ciągu znaków.

Inne zmiany, które możesz zauważyć:

- Wszystkie workery współdzielą jeden ekran. W v9 każdy worker miał własny ekran. Strony Chrome i Edge mogą teraz nie mieć fokusu, zobacz [Fokus okna](/docs/headless-and-display-servers#window-focus).
- Numer ekranu Xvfb nie jest stały. Odczytaj go z `DISPLAY`, zamiast zakładać `:99`.
- Host z ustawionym tylko `WAYLAND_DISPLAY` jest teraz traktowany jako mający ekran. v9 uruchamiało tam workery pod Xvfb, ponieważ `DISPLAY` nie było ustawione. v10 niczego nie uruchamia, otwiera okna przeglądarek w Twoim kompozytorze i na czas uruchomienia ustawia `XDG_SESSION_TYPE`, `GDK_BACKEND` i `ELECTRON_OZONE_PLATFORM_HINT` na `wayland`. Aby uruchamiać je pod Xvfb jak wcześniej, usuń `WAYLAND_DISPLAY` i ustaw `displayServer: 'xvfb'`.
- Domyślny ekran ma rozdzielczość 1920x1080. v9 używało wartości domyślnej `xvfb-run`, czyli 1280x1024 w Debianie i Ubuntu oraz 640x480 w Fedorze, RHEL i Arch. Aby zachować rozmiar używany przez Twoje wzorce (baselines), ustaw na niego `displayServerWidth` i `displayServerHeight`.
- Przeglądarki wybierają Wayland lub X11 na podstawie `XDG_SESSION_TYPE` ustawianego przez serwer wyświetlania. Pod Westonem WebdriverIO dodaje także `--ozone-platform=wayland` do uruchamianych przez siebie Chrome i Edge, ponieważ Chrome i Edge przed wersją 140 (Chrome for Testing przed 135) ignorują `XDG_SESSION_TYPE`. Weston nie udostępnia `DISPLAY`, więc jeśli Twoje testy lub narzędzia potrzebują X11, ustaw `displayServer: 'xvfb'`.
- Jeśli używałeś bezpośrednio `XvfbManager` lub instancji `xvfb` z `@wdio/xvfb`, użyj zamiast tego `DisplayServerManager` z `@wdio/display-server`. Tam, gdzie uruchamiałeś `xvfb.init()` i opakowywałeś polecenia w `xvfb-run` lub uruchamiałeś procesy przez `ProcessFactory`, uruchom ekran i przekaż jego środowisko procesom, które go potrzebują. Przykład używa Xvfb w rozdzielczości 1280x1024, jak v9 w Debianie i Ubuntu. Na hoście, na którym ustawiono tylko `WAYLAND_DISPLAY`, najpierw usuń tę zmienną, w przeciwnym razie `startDaemon()` niczego nie uruchomi:

  ```js
  import { spawn } from 'node:child_process'
  import { once } from 'node:events'
  import { DisplayServerManager } from '@wdio/display-server'

  const manager = new DisplayServerManager({ displayServer: 'xvfb' })
  const daemon = await manager.startDaemon({ width: 1280, height: 1024 })
  // startDaemon() zwraca także null, gdy ekran już istnieje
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

## Emulacja {#emulation}

`browser.emulate()` steruje modułem emulacji WebDriver BiDi dla bieżącego kontekstu przeglądania najwyższego poziomu. v9 wstrzykiwało skrypt preload, który patchował `navigator.geolocation.getCurrentPosition`, `navigator.userAgent`, `window.matchMedia` i `navigator.onLine`. Tych skryptów już nie ma. `browser.emulate('clock', …)` nadal instaluje fałszywe timery na bieżącej stronie i na stronach otwieranych później.

Przeładowanie nie jest już wymagane dla zakresów BiDi.

```diff
  await browser.emulate('onLine', false)
- // zmieniło się tylko `navigator.onLine`; ruch sieciowy nadal przepływał
+ // kontekst przeglądania jest offline, w tym fetch, WebSocket i WebTransport
```

- `onLine: false` wywołuje `emulation.setNetworkConditions` z `{ type: 'offline' }`. `true` i przywrócenie zakresu czyszczą to ustawienie. Przepustowość i opóźnienie pozostają w `browser.throttleNetwork()`.
- `colorScheme` ustawia cechę mediów `prefers-color-scheme`, więc CSS `@media (prefers-color-scheme)` jest zgodne z `matchMedia`.
- `userAgent` to nadpisanie user agenta przeglądarki, a nie spatchowana właściwość `navigator.userAgent`.
- `geolocation` używa stosu geolokalizacji przeglądarki. Strona może nadal wymagać `browser.setPermissions({ name: 'geolocation' }, 'granted')`. `{ error: 'positionUnavailable' }` zgłasza ten błąd zamiast współrzędnych.
- `colorScheme` i `media` współdzielą jedną mapę cech mediów. Późniejsze wywołanie zastępuje całą mapę, a przywrócenie któregokolwiek z tych zakresów ją czyści.
- `device` ustawia user agenta, viewport, obsługę dotyku, mobilny układ tekstu i viewport meta na podstawie deskryptora urządzenia. Chrome i Edge nie otrzymują viewport meta, zobacz [Urządzenie](/docs/emulation#device). Nie zmienia `screen` ani `orientation`.

Nowe zakresy to `media`, `locale`, `timezone`, `touch`, `orientation`, `screen`, `viewportMeta`, `textLayout`, `scripting`, `scrollbar` i `forcedColors`. Przeglądarka, która nie implementuje danego polecenia, odrzuca wywołanie własnym błędem (`unknown command` lub `unsupported operation`). WebdriverIO nie przechodzi awaryjnie na skrypt preload ani na CDP. Jeśli `device` zostanie odrzucone w trakcie, poprzedni user agent, viewport, obsługa dotyku, układ tekstu i viewport meta zostają przywrócone.

`wdio session emulate` akceptuje te same zakresy. Nie informuje już o konieczności przeładowania w przypadku nadpisania, które działa natychmiast. Presety `emulate network` i `emulate cpu` pozostają bez zmian i nadal działają tylko w Chromium. Zobacz [Emulacja](/docs/emulation).

## Następne kroki {#next-steps}

- Skopiuj [skill migracji](#migrate-with-a-coding-agent) do projektu i poproś agenta o jego zastosowanie.
- [WebdriverIO dla agentów kodujących](/docs/ai-agents) — do pisania nowych testów v10.
- [Headless i serwery wyświetlania](/docs/headless-and-display-servers) — gdy zestaw testów działa na Linuksie.