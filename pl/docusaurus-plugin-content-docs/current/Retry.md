---
id: retry
title: Ponawianie niestabilnych testów
description: "Ponawiaj niestabilne testy w Mocha, Jasmine lub Cucumber, uruchamiaj ponownie całe pliki specyfikacji i uruchamiaj konkretny test wielokrotnie, aby wykryć niestabilność."
---

Za pomocą testrunnera WebdriverIO możesz ponownie uruchamiać określone testy, które okazują się niestabilne z powodu np. zawodnej sieci lub wyścigów (race conditions). (Nie zaleca się jednak po prostu zwiększania liczby ponownych uruchomień, gdy testy stają się niestabilne!)

## Ponowne uruchamianie zestawów testów w Mocha {#rerun-suites-in-mocha}

Od wersji 3 Mocha możesz ponownie uruchamiać całe zestawy testów (wszystko wewnątrz bloku `describe`). Jeśli używasz Mocha, powinieneś preferować ten mechanizm ponawiania zamiast implementacji WebdriverIO, która pozwala jedynie na ponowne uruchamianie określonych bloków testowych (wszystkiego wewnątrz bloku `it`). Aby użyć metody `this.retries()`, blok zestawu `describe` musi używać niepowiązanej funkcji `function(){}` zamiast funkcji strzałkowej `() => {}`, zgodnie z opisem w [dokumentacji Mocha](https://mochajs.org/#arrow-functions). Korzystając z Mocha, możesz również ustawić liczbę ponowień dla wszystkich specyfikacji za pomocą `mochaOpts.retries` w pliku `wdio.conf.js`.

Oto przykład:

```js
describe('retries', function () {
    // Ponów wszystkie testy w tym zestawie maksymalnie 4 razy
    this.retries(4)

    beforeEach(async () => {
        await browser.url('http://www.yahoo.com')
    })

    it('should succeed on the 3rd try', async function () {
        // Określ, że ten test ma być ponawiany maksymalnie 2 razy
        this.retries(2)
        console.log('run')
        await expect($('.foo')).toBeDisplayed()
    })
})
```

## Ponowne uruchamianie pojedynczych testów w Jasmine lub Mocha {#rerun-single-tests-in-jasmine-or-mocha}

Aby ponownie uruchomić określony blok testowy, wystarczy podać liczbę ponownych uruchomień jako ostatni parametr po funkcji bloku testowego:

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
  ]
}>
<TabItem value="mocha">

```js
describe('my flaky app', () => {
    /**
     * specyfikacja uruchamiana maksymalnie 4 razy (1 właściwe uruchomienie + 3 ponowienia)
     */
    it('should rerun a test at least 3 times', async function () {
        console.log(this.wdioRetries) // zwraca liczbę ponowień
        // ...
    }, 3)
})
```

To samo działa również dla hooków:

```js
describe('my flaky app', () => {
    /**
     * hook uruchamiany maksymalnie 2 razy (1 właściwe uruchomienie + 1 ponowienie)
     */
    beforeEach(async () => {
        // ...
    }, 1)

    // ...
})
```

</TabItem>
<TabItem value="jasmine">

```js
describe('my flaky app', () => {
    /**
     * specyfikacja uruchamiana maksymalnie 4 razy (1 właściwe uruchomienie + 3 ponowienia)
     */
    it('should rerun a test at least 3 times', async function () {
        console.log(this.wdioRetries) // zwraca liczbę ponowień
        // ...
    }, jasmine.DEFAULT_TIMEOUT_INTERVAL, 3)
})
```

To samo działa również dla hooków:

```js
describe('my flaky app', () => {
    /**
     * hook uruchamiany maksymalnie 2 razy (1 właściwe uruchomienie + 1 ponowienie)
     */
    beforeEach(async () => {
        // ...
    }, jasmine.DEFAULT_TIMEOUT_INTERVAL, 1)

    // ...
})
```

Jeśli używasz Jasmine, drugi parametr jest zarezerwowany dla limitu czasu (timeout). Aby zastosować parametr ponowień, musisz ustawić timeout na jego wartość domyślną `jasmine.DEFAULT_TIMEOUT_INTERVAL`, a następnie podać liczbę ponowień.

</TabItem>
</Tabs>

Ten mechanizm ponawiania pozwala jedynie na ponawianie pojedynczych hooków lub bloków testowych. Jeśli Twojemu testowi towarzyszy hook konfigurujący aplikację, ten hook nie jest uruchamiany ponownie. [Mocha oferuje](https://mochajs.org/#retry-tests) natywne ponawianie testów, które zapewnia takie zachowanie, natomiast Jasmine nie. Liczbę wykonanych ponowień możesz odczytać w hooku `afterTest`.

W Mocha wszystkie próby testu lub hooka współdzielą jego limit czasu: Mocha uruchamia licznik czasu raz i oznacza test jako nieudany, gdy wszystkie próby łącznie trwają dłużej niż limit czasu. Dlatego ten mechanizm ponawia test lub hook, który zakończy się niepowodzeniem (na przykład nieudana asercja lub komenda), ale nie taki, który przekroczy limit czasu, ponieważ kolejna próba nie zdążyłaby się zakończyć na czas. Błąd przekroczenia limitu czasu testu lub hooka z ponowieniami WebdriverIO wskazuje próbę, w której nastąpiło przekroczenie, na przykład `(WDIO attempt 2/3)`. W przypadku testów, które mogą przekroczyć limit czasu, używaj [ponowień Mocha](https://mochajs.org/#retry-tests) (`this.retries()`): Mocha uruchamia każdą próbę ponownie z pełnym limitem czasu.

## Ponowne uruchamianie w Cucumber {#rerunning-in-cucumber}

### Ponowne uruchamianie pełnych zestawów w Cucumber {#rerun-full-suites-in-cucumber}

Dla cucumber >=6 możesz podać opcję konfiguracyjną [`retry`](https://github.com/cucumber/cucumber-js/blob/master/docs/cli.md#retry-failing-tests) wraz z opcjonalnym parametrem `retryTagFilter`, aby wszystkie lub niektóre z nieudanych scenariuszy były dodatkowo ponawiane aż do skutku.

### Ponowne uruchamianie definicji kroków w Cucumber {#rerun-step-definitions-in-cucumber}

Aby zdefiniować liczbę ponownych uruchomień dla określonych definicji kroków, wystarczy zastosować do nich opcję retry, na przykład:

```js
export default function () {
    /**
     * definicja kroku uruchamiana maksymalnie 3 razy (1 właściwe uruchomienie + 2 ponowienia)
     */
    this.Given(/^some step definition$/, { wrapperOptions: { retry: 2 } }, async () => {
        // ...
    })
    // ...
})
```

Ponowne uruchomienia można definiować wyłącznie w pliku definicji kroków, nigdy w pliku feature.

## Dodawanie ponowień na poziomie pliku specyfikacji {#add-retries-on-a-per-specfile-basis}

Wcześniej dostępne były jedynie ponowienia na poziomie testu i zestawu testów, które w większości przypadków są wystarczające.

Jednak w testach, które wiążą się ze stanem (np. na serwerze lub w bazie danych), stan może pozostać nieprawidłowy po pierwszym niepowodzeniu testu. Kolejne ponowienia mogą nie mieć szans na powodzenie z powodu nieprawidłowego stanu, od którego by się zaczynały.

Dla każdego pliku specyfikacji tworzona jest nowa instancja `browser`, co czyni to idealnym miejscem do podpięcia się i skonfigurowania wszelkich innych stanów (serwer, bazy danych). Ponowienia na tym poziomie oznaczają, że cały proces konfiguracji zostanie po prostu powtórzony, tak jakby dotyczył nowego pliku specyfikacji.

Framework Vitest ignoruje `specFileRetries`: użyj `vitestOpts.retry`.

```js title="wdio.conf.js"
export const config = {
    // ...
    /**
     * Liczba ponowień całego pliku specyfikacji, gdy zakończy się on niepowodzeniem jako całość
     */
    specFileRetries: 1,
    /**
     * Opóźnienie w sekundach między kolejnymi próbami ponowienia pliku specyfikacji
     */
    specFileRetriesDelay: 0,
    /**
     * Ponawiane pliki specyfikacji są wstawiane na początek kolejki i ponawiane natychmiast
     */
    specFileRetriesDeferred: false
}
```

## Wielokrotne uruchamianie konkretnego testu {#run-a-specific-test-multiple-times}

Pomaga to zapobiegać wprowadzaniu niestabilnych testów do bazy kodu. Dodanie opcji CLI `--repeat` spowoduje uruchomienie wskazanych specyfikacji lub zestawów N razy. Przy użyciu tej flagi CLI należy również podać flagę `--spec` lub `--suite`.

Podczas dodawania nowych testów do bazy kodu, zwłaszcza w ramach procesu CI/CD, testy mogą przejść i zostać scalone, ale później stać się niestabilne. Ta niestabilność może wynikać z wielu czynników, takich jak problemy z siecią, obciążenie serwera, rozmiar bazy danych itp. Użycie flagi `--repeat` w procesie CI/CD może pomóc wychwycić takie niestabilne testy, zanim zostaną scalone z główną bazą kodu.

Jedną ze strategii jest uruchamianie testów w zwykły sposób w procesie CI/CD, a w przypadku wprowadzania nowego testu uruchomienie dodatkowego zestawu testów z nową specyfikacją wskazaną w `--spec` wraz z `--repeat`, tak aby nowy test został uruchomiony x razy. Jeśli test zakończy się niepowodzeniem w którymkolwiek z tych uruchomień, nie zostanie scalony i trzeba będzie zbadać, dlaczego się nie powiódł.

```sh
# To uruchomi specyfikację example.e2e.js 5 razy
npx wdio run ./wdio.conf.js --spec example.e2e.js --repeat 5
```