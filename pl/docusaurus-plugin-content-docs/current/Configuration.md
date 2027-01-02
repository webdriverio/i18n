---
id: configuration
title: Konfiguracja
description: "Poznaj wszystkie opcje konfiguracyjne dla WebDriver, samodzielnego WebdriverIO i testrunnera WDIO, w tym wszystkie hooki testrunnera."
---

W zależności od [typu konfiguracji](/docs/setuptypes) (np. korzystanie z surowych powiązań protokołu, WebdriverIO jako samodzielnego pakietu lub testrunnera WDIO) dostępny jest inny zestaw opcji do sterowania środowiskiem.

## Opcje WebDriver {#webdriver-options}

Poniższe opcje są definiowane podczas korzystania z pakietu protokołu [`webdriver`](https://www.npmjs.com/package/webdriver):

### protocol {#protocol}

<Option type="String" default="http">

Protokół używany do komunikacji z serwerem sterownika.

</Option>

### hostname {#hostname}

<Option type="String" default="0.0.0.0">

Host Twojego serwera sterownika.

</Option>

### port {#port}

<Option type="Number" default="undefined">

Port, na którym działa Twój serwer sterownika.

</Option>

### path {#path}

<Option type="String" default="/">

Ścieżka do punktu końcowego serwera sterownika.

</Option>

### queryParams {#queryparams}

<Option type="Object" default="undefined">

Parametry zapytania przekazywane do serwera sterownika.

</Option>

### user {#user}

<Option type="String" default="undefined">

Nazwa użytkownika Twojej usługi chmurowej (działa tylko dla kont [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) lub [TestMu AI](https://www.testmuai.com/)). Jeśli jest ustawiona, WebdriverIO automatycznie skonfiguruje za Ciebie opcje połączenia. Jeśli nie korzystasz z dostawcy chmurowego, możesz jej użyć do uwierzytelnienia w dowolnym innym backendzie WebDriver.

</Option>

### key {#key}

<Option type="String" default="undefined">

Klucz dostępu lub klucz tajny Twojej usługi chmurowej (działa tylko dla kont [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) lub [TestMu AI](https://www.testmuai.com/)). Jeśli jest ustawiony, WebdriverIO automatycznie skonfiguruje za Ciebie opcje połączenia. Jeśli nie korzystasz z dostawcy chmurowego, możesz go użyć do uwierzytelnienia w dowolnym innym backendzie WebDriver.

</Option>

### capabilities {#capabilities}

<Option type="Object" default="null">

Definiuje capabilities, które chcesz uruchomić w swojej sesji WebDriver. Więcej szczegółów znajdziesz w [protokole WebDriver](https://w3c.github.io/webdriver/#capabilities).

Oprócz capabilities opartych na WebDriver możesz zastosować opcje specyficzne dla przeglądarki i dostawcy, które pozwalają na głębszą konfigurację zdalnej przeglądarki lub urządzenia. Są one opisane w dokumentacji odpowiednich dostawców, np.:

- `goog:chromeOptions`: dla [Google Chrome](https://chromedriver.chromium.org/capabilities#h.p_ID_106)
- `moz:firefoxOptions`: dla [Mozilla Firefox](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html)
- `ms:edgeOptions`: dla [Microsoft Edge](https://docs.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options#using-the-edgeoptions-class)
- `sauce:options`: dla [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#desktop-and-mobile-capabilities-sauce-specific--optional)
- `bstack:options`: dla [BrowserStack](https://www.browserstack.com/automate/capabilities?tag=selenium-4#)
- `selenoid:options`: dla [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)

Przydatnym narzędziem jest również [Automated Test Configurator](https://docs.saucelabs.com/basics/platform-configurator/) od Sauce Labs, który pomaga utworzyć ten obiekt poprzez wyklikanie żądanych capabilities.

</Option>
**Przykład:**

```js
{
    browserName: 'chrome', // opcje: `chrome`, `edge`, `firefox`, `safari`
    browserVersion: '27.0', // wersja przeglądarki
    platformName: 'Windows 10' // platforma systemu operacyjnego
}
```

Jeśli uruchamiasz testy webowe lub natywne na urządzeniach mobilnych, `capabilities` różnią się od protokołu WebDriver. Więcej szczegółów znajdziesz w [dokumentacji Appium](https://appium.io/docs/en/latest/guides/caps/).

### logLevel {#loglevel}

<Option type="String" default="info" values="trace | debug | info | warn | error | silent">

Poziom szczegółowości logowania.

</Option>

### outputDir {#outputdir}

<Option type="String" default="null">

Katalog do przechowywania wszystkich plików logów testrunnera (w tym logów reporterów i logów `wdio`). Jeśli nie jest ustawiony, wszystkie logi są przesyłane do `stdout`. Ponieważ większość reporterów jest przystosowana do logowania do `stdout`, zaleca się używanie tej opcji tylko dla konkretnych reporterów, dla których bardziej sensowne jest zapisywanie raportu do pliku (jak na przykład reporter `junit`).

W trybie samodzielnym jedynym logiem generowanym przez WebdriverIO będzie log `wdio`.

</Option>

### connectionRetryTimeout {#connectionretrytimeout}

<Option type="Number" default="120000">

Limit czasu dla każdego żądania WebDriver do sterownika lub gridu.

</Option>

### connectionRetryCount {#connectionretrycount}

<Option type="Number" default="3">

Maksymalna liczba ponownych prób żądania do serwera WebDriver. Ponawiane są awarie sieci, kody statusu HTTP kwalifikujące się do ponowienia oraz `unknown error`. Większość poprawnie sformułowanych błędów W3C, takich jak `session not created` czy `timeout`, nie jest ponawiana.

</Option>

### bidiResponseTimeout {#bidiresponsetimeout}

<Option type="Number" default="180000">

Limit czasu (w ms) na otrzymanie odpowiedzi z przeglądarki na polecenie WebDriver Bidi. Zwiększ go, jeśli uruchamiasz polecenia, np. [`execute`](/docs/api/browser/execute), których rozwiązanie w uzasadniony sposób trwa dłużej niż domyślny limit, w przeciwnym razie WebdriverIO przestanie czekać, zanim przeglądarka skończy.

`execute` zatrzymuje się również na limicie czasu `script` sesji (domyślnie 30 sekund, zobacz [`setTimeout`](/docs/api/browser/setTimeout)). Aby uzyskać limit czasu `script` dłuższy niż `bidiResponseTimeout`, zwiększ oba.

</Option>

### bidiConnectTimeout {#bidiconnecttimeout}

<Option type="Number" default="10000">

Limit czasu (w ms) na zaakceptowanie przez przeglądarkę połączenia WebDriver Bidi. Po jego upływie sesja kontynuuje z WebDriver Classic, a polecenia dostępne tylko w Bidi, takie jak [`mock`](/docs/api/browser/mock), kończą się niepowodzeniem. Zwiększ go, jeśli przeglądarka zajęta podczas uruchamiania, np. kilka przeglądarek uruchamianych jednocześnie na runnerze CI, akceptuje połączenie z opóźnieniem. Ten sam limit czasu ogranicza sprawdzanie serwera WebDriver Bidi w sesji przeglądarki Appium: gdy serwer nie odpowiada, sesja kontynuuje z WebDriver Classic i zapisuje ostrzeżenie w logu.

Ta opcja dotyczy sesji w Node.js. W przeglądarce, na przykład z [browser runnerem](/docs/runner#browser-runner), połączenie czeka, aż zostanie otwarte lub zakończy się niepowodzeniem.

</Option>

### agent {#agent}

<Option type="Object" default={`{
    http: new http.Agent({ keepAlive: true }),
    https: new https.Agent({ keepAlive: true })
}`}>

Pozwala na użycie niestandardowego [agenta](https://www.npmjs.com/package/got#agent)` http`/`https`/`http2` do wykonywania żądań.

</Option>

### headers {#headers}

<Option type="Object" default={`{}`}>

Określ niestandardowe `headers`, które mają być przekazywane w każdym żądaniu WebDriver. Jeśli Twój Selenium Grid wymaga uwierzytelniania Basic, zalecamy przekazanie nagłówka `Authorization` przez tę opcję, aby uwierzytelnić żądania WebDriver, np.:

```ts wdio.conf.ts
import { Buffer } from 'buffer';
// Odczytaj nazwę użytkownika i hasło ze zmiennych środowiskowych
const username = process.env.SELENIUM_GRID_USERNAME;
const password = process.env.SELENIUM_GRID_PASSWORD;

// Połącz nazwę użytkownika i hasło separatorem w postaci dwukropka
const credentials = `${username}:${password}`;
// Zakoduj dane uwierzytelniające przy użyciu Base64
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

Funkcja przechwytująca [opcje żądania HTTP](https://github.com/sindresorhus/got#options) przed wykonaniem żądania WebDriver

</Option>

### transformResponse {#transformresponse}

<Option type="(Response, RequestOptions) => Response" default="none">

Funkcja przechwytująca obiekty odpowiedzi HTTP po nadejściu odpowiedzi WebDriver. Funkcja otrzymuje oryginalny obiekt odpowiedzi jako pierwszy argument i odpowiadające mu `RequestOptions` jako drugi argument.

</Option>

### strictSSL {#strictssl}

<Option type="Boolean" default="true">

Określa, czy certyfikat SSL musi być ważny.

</Option>

### enableDirectConnect {#enabledirectconnect}

<Option type="Boolean" default="true">

Określa, czy włączyć [funkcję bezpośredniego połączenia Appium](https://appiumpro.com/editions/86-connecting-directly-to-appium-hosts-in-distributed-environments).
Nie robi nic, jeśli odpowiedź nie zawierała odpowiednich kluczy przy włączonej fladze.

</Option>

### cacheDir {#cachedir}

<Option type="String" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

Ścieżka do katalogu głównego pamięci podręcznej. Ten katalog służy do przechowywania wszystkich sterowników pobieranych podczas próby uruchomienia sesji.

</Option>

### maskingPatterns {#maskingpatterns}

<Option type="String" default="undefined">

Dla bezpieczniejszego logowania wyrażenia regularne ustawione w `maskingPatterns` mogą ukrywać wrażliwe informacje w logu.
 - Format ciągu znaków to wyrażenie regularne z flagami lub bez nich (np. `/.../i`), a kilka wyrażeń regularnych oddziela się przecinkami.
 - Więcej szczegółów na temat wzorców maskowania znajdziesz w [sekcji Masking Patterns w README WDIO Logger](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns).

</Option>
**Przykład:**

```js
{
    maskingPatterns: '/--key=([^ ]*)/i,/RESULT (.*)/'
}
```

## WebdriverIO {#webdriverio}

Poniższe opcje (w tym te wymienione powyżej) mogą być używane z WebdriverIO w trybie samodzielnym:

### automationProtocol {#automationprotocol}

<Option type="String" default="webdriver">

Określ protokół, którego chcesz używać do automatyzacji przeglądarki. Obecnie obsługiwany jest tylko [`webdriver`](https://www.npmjs.com/package/webdriver), ponieważ jest to główna technologia automatyzacji przeglądarki używana przez WebdriverIO.

Jeśli chcesz automatyzować przeglądarkę przy użyciu innej technologii automatyzacji, ustaw tę właściwość na ścieżkę wskazującą na moduł zgodny z następującym interfejsem:

```ts
import type { Capabilities } from '@wdio/types';
import type { Client, AttachOptions } from 'webdriver';

export default class YourAutomationLibrary {
    /**
     * Uruchamia sesję automatyzacji i zwraca [monadę](https://github.com/webdriverio/webdriverio/blob/940cd30939864bdbdacb2e94ee6e8ada9b1cc74c/packages/wdio-utils/src/monad.ts) WebdriverIO
     * z odpowiednimi poleceniami automatyzacji. Zobacz pakiet [webdriver](https://www.npmjs.com/package/webdriver)
     * jako implementację referencyjną
     *
     * @param {Capabilities.RemoteConfig} options opcje WebdriverIO
     * @param {Function} hook, który pozwala zmodyfikować klienta, zanim zostanie zwrócony z funkcji
     * @param {PropertyDescriptorMap} userPrototype pozwala użytkownikowi dodać niestandardowe polecenia protokołu
     * @param {Function} customCommandWrapper pozwala zmodyfikować wykonywanie poleceń
     * @returns instancja klienta zgodna z WebdriverIO
     */
    static newSession(
        options: Capabilities.RemoteConfig,
        modifier?: (...args: any[]) => any,
        userPrototype?: PropertyDescriptorMap,
        customCommandWrapper?: (...args: any[]) => any
    ): Promise<Client>;

    /**
     * pozwala użytkownikowi podłączyć się do istniejących sesji
     * @optional
     */
    static attachToSession(
        options?: AttachOptions,
        modifier?: (...args: any[]) => any, userPrototype?: {},
        commandWrapper?: (...args: any[]) => any
    ): Client;

    /**
     * Zmienia identyfikator sesji instancji i capabilities przeglądarki dla nowej sesji
     * bezpośrednio w przekazanym obiekcie przeglądarki
     *
     * @optional
     * @param   {object} instance  obiekt otrzymany z nowej sesji przeglądarki.
     * @returns {string}           nowy identyfikator sesji przeglądarki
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

Skróć wywołania polecenia `url`, ustawiając bazowy URL.
- Jeśli Twój parametr `url` zaczyna się od `/`, to `baseUrl` jest dodawany na początku (z wyjątkiem ścieżki `baseUrl`, jeśli ją posiada).
- Jeśli Twój parametr `url` nie zaczyna się od schematu ani od `/` (np. `some/path`), to pełny `baseUrl` jest dodawany bezpośrednio na początku.

</Option>

### waitforTimeout {#waitfortimeout}

<Option type="Number" default="5000">

Domyślny limit czasu dla wszystkich poleceń `waitFor*`. (Zwróć uwagę na małą literę `f` w nazwie opcji). Ten limit czasu wpływa __wyłącznie__ na polecenia zaczynające się od `waitFor*` i ich domyślny czas oczekiwania.

Aby zwiększyć limit czasu dla _testu_, zapoznaj się z dokumentacją frameworka.

</Option>

### waitforInterval {#waitforinterval}

<Option type="Number" default="100">

Domyślny interwał, w jakim wszystkie polecenia `waitFor*` sprawdzają, czy oczekiwany stan (np. widoczność) uległ zmianie.

</Option>

### strictSelectors {#strictselectors}

<Option type="Boolean" default="true">

Sprawia, że polecenie [`$`](/docs/api/browser/$) rzuca `StrictSelectorError`, gdy podany selektor pasuje do więcej niż jednego elementu, zamiast po cichu używać pierwszego dopasowania. Nie wpływa to na `$$`.

Możesz zrezygnować z tego dla pojedynczego zapytania, przekazując `{ strict: false }` jako drugi argument, np. `$('button', { strict: false })`.

Szczegóły znajdziesz w przewodniku [Selektory](/docs/selectors#strict-mode).

</Option>

### maxSpyCollectedBodySize {#maxspycollectedbodysize}

<Option type="Number" default="10485760 (10MB)">

Maksymalny rozmiar treści odpowiedzi (w bajtach), która może zostać zwrócona podczas korzystania z polecenia [`mock`](/docs/api/browser/mock). Użyj `0`, aby wyłączyć zbieranie danych szpiegowanego ładunku.

</Option>

### region {#region}

<Option type="String" default="us" values="us | eu | us-west-1 | eu-central-1 | us-east-4 | asia-south-2 | staging">

Jeśli uruchamiasz testy w Sauce Labs, możesz wybrać uruchamianie testów w różnych centrach danych.
Użyj krótkich oznaczeń regionów `us` (domyślne, odpowiada `us-west-1`) lub `eu` (odpowiada `eu-central-1`) albo bezpośrednio pełnych nazw regionów.

__Uwaga:__ Ma to wpływ tylko wtedy, gdy podasz opcje `user` i `key` powiązane z Twoim kontem Sauce Labs.

</Option>
*(tylko dla maszyn wirtualnych i/lub emulatorów/symulatorów, z wyjątkiem `us-east-4` i `asia-south-2`, które udostępniają wyłącznie prawdziwe urządzenia)*

## Opcje testrunnera {#testrunner-options}

Poniższe opcje (w tym te wymienione powyżej) są zdefiniowane wyłącznie dla uruchamiania WebdriverIO z testrunnerem WDIO:

### specs {#specs}

<Option type="(String | String[])[]" default="[]">

Definiuje specyfikacje (specs) do wykonania testów. Możesz określić wzorzec glob, aby dopasować wiele plików naraz, lub opakować glob albo zestaw ścieżek w tablicę, aby uruchomić je w ramach jednego procesu workera. Wszystkie ścieżki są traktowane jako względne wobec ścieżki pliku konfiguracyjnego.

</Option>

### exclude {#exclude}

<Option type="String[]" default="[]">

Wyklucza specyfikacje z wykonywania testów. Wszystkie ścieżki są traktowane jako względne wobec ścieżki pliku konfiguracyjnego.

</Option>

### suites {#suites}

<Option type="Object" default={`{}`}>

Obiekt opisujący różne zestawy testów (suites), które możesz następnie wskazać za pomocą opcji `--suite` w CLI `wdio`.

</Option>

### capabilities {#capabilities-1}

<Option type="Object|Object[]" default={`[{ 'wdio:maxInstances': 5, browserName: 'firefox' }]`}>

To samo co opisana powyżej sekcja `capabilities`, z tą różnicą, że można określić obiekt [multi-remote](/docs/multiremote) lub wiele sesji WebDriver w tablicy w celu równoległego wykonywania.

Możesz zastosować te same capabilities specyficzne dla dostawcy i przeglądarki, które zdefiniowano [powyżej](/docs/configuration#capabilities).

</Option>

### maxInstances {#maxinstances}

<Option type="Number" default="100">

Maksymalna łączna liczba równolegle działających workerów.

__Uwaga:__ może to być liczba nawet tak wysoka jak `100`, gdy testy są wykonywane u zewnętrznych dostawców, np. na maszynach Sauce Labs. Tam testy nie są uruchamiane na jednej maszynie, lecz na wielu maszynach wirtualnych. Jeśli testy mają być uruchamiane na lokalnej maszynie deweloperskiej, użyj rozsądniejszej liczby, np. `3`, `4` lub `5`. Zasadniczo jest to liczba przeglądarek, które zostaną uruchomione jednocześnie i będą w tym samym czasie wykonywać Twoje testy, więc zależy ona od ilości pamięci RAM na Twojej maszynie oraz od tego, ile innych aplikacji na niej działa.

Możesz również zastosować `maxInstances` w obiektach capabilities, używając capability `wdio:maxInstances`. Ograniczy to liczbę równoległych sesji dla danej capability.

</Option>

### maxInstancesPerCapability {#maxinstancespercapability}

<Option type="Number" default="100">

Maksymalna łączna liczba równolegle działających workerów na jedną capability.

</Option>

### injectGlobals {#injectglobals}

<Option type="Boolean" default="true">

Wstawia zmienne globalne WebdriverIO (np. `browser`, `$` i `$$`) do środowiska globalnego.
Jeśli ustawisz `false`, powinieneś importować je z `@wdio/globals`, np.:

```ts
import { browser, $, $$, expect } from '@wdio/globals'
```

Uwaga: WebdriverIO nie obsługuje wstrzykiwania zmiennych globalnych specyficznych dla frameworka testowego.

</Option>

### bail {#bail}

<Option type="Number" default="0 (don't bail; run all tests)">

Jeśli chcesz, aby przebieg testów zatrzymał się po określonej liczbie niepowodzeń, użyj `bail`.
(Domyślnie wynosi `0`, co oznacza uruchomienie wszystkich testów bez względu na wszystko). **Uwaga:** Test w tym kontekście to wszystkie testy w jednym pliku spec (przy użyciu Mocha lub Jasmine) lub wszystkie kroki w pliku feature (przy użyciu Cucumber). Jeśli chcesz kontrolować zachowanie bail w obrębie testów pojedynczego pliku testowego, zapoznaj się z dostępnymi opcjami [frameworka](frameworks).

</Option>

### globalTimeout {#globaltimeout}

<Option type="Number" default="0 (no limit)">

Maksymalny czas w milisekundach, jaki może zająć przebieg testów. Czas jest liczony od momentu uruchomienia pierwszego pliku spec, więc `onPrepare` i konfiguracja sterownika się do niego nie wliczają.

Po upływie czasu WebdriverIO nie uruchamia kolejnych plików spec, kończy sesje WebDriver tych, które są uruchomione, zatrzymuje ich workery, uruchamia hooki `onComplete` i kończy działanie z kodem `1`. Zatrzymane pliki spec są raportowane jako nieudane i nie są ponawiane. Ustaw tę wartość kilka minut poniżej limitu czasu zadania CI, aby reportery generujące raport w `onComplete`, np. reporter Allure, zdążyły go zapisać, zanim zadanie CI zostanie przerwane. W trybie watch jest ona ignorowana.

Zatrzymany worker ma 5 sekund na dokończenie swoich hooków i reporterów. Plik spec, który czeka na przeglądarkę, kończy się niepowodzeniem przy następnym poleceniu i raportuje ten błąd. Plik spec, który nie czeka na przeglądarkę, np. podczas długiego `browser.pause()`, zostaje przerwany jak przy `Ctrl+C`, a jego reportery mogą nie zapisać dla niego raportu. Zatrzymanie przebiegu może zająć do 15 sekund, więc zostaw na to również zapas.

W przypadku frameworka, który sam uruchamia pliki spec, np. `vitest`, WebdriverIO anuluje przebieg frameworka po upływie czasu. Niedokończone testy nie są raportowane jako nieudane, ale przebieg i tak kończy się kodem `1`.

```ts
export const config: WebdriverIO.Config = {
    // ...
    // zadanie CI jest przerywane po 60 minutach, zostaw 5 minut na raportowanie
    globalTimeout: 55 * 60 * 1000,
}
```

Możesz ją również przekazać w wierszu poleceń: `npx wdio run wdio.conf.ts --globalTimeout 3300000`.

</Option>

### specFileRetries {#specfileretries}

<Option type="Number" default="0">

Liczba ponownych prób uruchomienia całego pliku spec, gdy zakończy się on niepowodzeniem jako całość.

</Option>

### specFileRetriesDelay {#specfileretriesdelay}

<Option type="Number" default="0">

Opóźnienie w sekundach między kolejnymi próbami ponownego uruchomienia pliku spec

</Option>

### specFileRetriesDeferred {#specfileretriesdeferred}

<Option type="Boolean" default="true">

Określa, czy ponawiane pliki spec mają być ponawiane natychmiast, czy przesunięte na koniec kolejki.

</Option>

### groupLogsByTestSpec {#grouplogsbytestspec}

<Option type="Boolean" default="false">

Wybierz sposób wyświetlania logów.

Jeśli ustawiono `false`, logi z różnych plików testowych będą wypisywane w czasie rzeczywistym. Pamiętaj, że przy uruchamianiu równoległym może to powodować przemieszanie logów z różnych plików.

Jeśli ustawiono `true`, logi będą grupowane według Test Spec i wypisywane dopiero po zakończeniu danego Test Spec.

Domyślnie ustawione jest `false`, więc logi są wypisywane w czasie rzeczywistym.

</Option>

### autoAssertOnTestEnd {#autoassertontestend}

<Option type="Boolean" default="true">

Określa, czy WebdriverIO automatycznie sprawdza wszystkie asercje miękkie (soft assertions) na końcu każdego testu. Gdy ustawiono `true`, wszystkie zgromadzone asercje miękkie zostaną automatycznie sprawdzone, a test zakończy się niepowodzeniem, jeśli którakolwiek z nich nie przeszła. Gdy ustawiono `false`, musisz wywołać `expect.assertSoftFailures()`, aby sprawdzić asercje miękkie.

</Option>

### services {#services}

<Option type="String[]|Object[]" default="[]">

Usługi (services) przejmują konkretne zadanie, którym nie chcesz się zajmować. Wzbogacają konfigurację testów niemal bez wysiłku.

</Option>

### snapshots {#snapshots}

<Option type="(String | [String, Object] | Object)[]" default="[]">

Dostawcy selektorów, których `wdio session` używa do budowania selektorów elementów. Testrunner nie odczytuje tej opcji. Kandydaci od dostawców mają pierwszeństwo przed wbudowanymi. Wpis może być jednym z:

- ścieżka do pliku, względna wobec pliku konfiguracyjnego, np. `'./selectors/e2e.mjs'`;
- nazwa pakietu, która ładuje `<package>/selector-provider` lub domyślny eksport pakietu, jeśli nie ma on takiego eksportu. Zwykła nazwa, taka jak `'e2e-tools'`, najpierw próbuje `@wdio/e2e-tools-service/selector-provider` i `wdio-e2e-tools-service/selector-provider`;
- krotka `[path, options]`, np. `['./selectors/e2e.mjs', { attribute: 'data-e2e' }]`. Domyślny eksport będący funkcją jest wywoływany z opcjami i zwraca dostawcę lub tablicę dostawców;
- obiekt dostawcy zdefiniowany inline, `{ name, attributes?, candidates?, locator? }`.

[`services`](#services) są również sprawdzane pod kątem eksportu `<package>/selector-provider` i pomijane, jeśli go nie mają.

`candidates` i `locator` są uruchamiane na stronie, więc muszą być samowystarczalne: bez domknięć nad zmiennymi zewnętrznymi i bez importów. Metody generatorów i metody z obliczanymi nazwami są odrzucane przy otwieraniu sesji. Funkcja `candidates` może zwracać promise; taka, która trwa dłużej niż 2 sekundy, nie dostarcza żadnych kandydatów.

Selektor `name:arg` jest rozwiązywany przez `locator` dostawcy za pomocą `custom$`, więc tę formę akceptuje tylko dostawca posiadający `locator`. Każdy inny selektor zwracany przez funkcję `candidates` musi być selektorem CSS dopasowującym dokładnie jeden element; strona sprawdza go za pomocą `querySelectorAll`, więc selektory WebdriverIO, takie jak `aria/Save` czy XPath, są odrzucane. Zamiast tego zwracaj je przez `name:arg` i `locator`. Nazwy dostawców muszą być unikalne w obrębie `snapshots`, `services` i `--selector-provider`.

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

Określa framework testowy używany przez testrunner WDIO.

</Option>

### mochaOpts, jasmineOpts i cucumberOpts {#mochaopts-jasmineopts-and-cucumberopts}

<Option type="Object" default={`{ timeout: 10000 }`}>

Opcje specyficzne dla danego frameworka. Sprawdź w dokumentacji adaptera frameworka, jakie opcje są dostępne. Więcej na ten temat przeczytasz w sekcji [Frameworki](frameworks). W przypadku Vitest kluczem jest [`vitestOpts`](./VitestFramework.md#configuration).

</Option>

### cucumberFeaturesWithLineNumbers {#cucumberfeatureswithlinenumbers}

<Option type="String[]" default="[]">

Lista funkcji (features) Cucumbera z numerami wierszy (przy [użyciu frameworka Cucumber](./Frameworks.md#using-cucumber)).

</Option>

### reporters {#reporters}

<Option type="String[]|Object[]" default="[]">

Lista używanych reporterów. Reporter może być ciągiem znaków lub tablicą
`['reporterName', { /* reporter options */}]`, gdzie pierwszym elementem jest ciąg znaków z nazwą reportera, a drugim obiekt z opcjami reportera.

</Option>
Przykład:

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

Określa, w jakim interwale reportery powinny sprawdzać, czy są zsynchronizowane, jeśli raportują swoje logi asynchronicznie (np. gdy logi są przesyłane do zewnętrznego dostawcy).

</Option>

### reporterSyncTimeout {#reportersynctimeout}

<Option type="Number" default="5000 (ms)">

Określa maksymalny czas, jaki reportery mają na zakończenie przesyłania wszystkich swoich logów, zanim testrunner zgłosi błąd.

</Option>

### execArgv {#execargv}

<Option type="String[]" default="null">

Argumenty Node do przekazania podczas uruchamiania procesów potomnych.

</Option>

### cpuProf {#cpuprof}

<Option type="Boolean" default="false">

Włącza profilowanie CPU dla procesu workera. Profil zostanie wygenerowany automatycznie po zakończeniu procesu workera.

</Option>

### heapProf {#heapprof}

<Option type="Boolean" default="false">

Włącza profilowanie sterty (Heap) dla procesu workera. Zrzut zostanie wygenerowany automatycznie po zakończeniu procesu workera (używa próbkującego profilera sterty).

</Option>

### profileOutputDir {#profileoutputdir}

<Option type="String" default="./profiles">

Katalog, w którym zostaną zapisane profile CPU (`.cpuprofile`) i profile sterty (`.heapprofile`).

</Option>

### filesToWatch {#filestowatch}

<Option type="String[]" default="[]">

Lista wzorców tekstowych obsługujących glob, które informują testrunner, aby dodatkowo obserwował inne pliki, np. pliki aplikacji, podczas uruchamiania z flagą `--watch`. Domyślnie testrunner obserwuje już wszystkie pliki spec.

</Option>

### updateSnapshots {#updatesnapshots}

<Option type="'new' | 'all' | 'none'" default="'none' when the CI environment variable is nonempty, otherwise 'new'">

Ta opcja kontroluje, jak asercje obsługują brakujące lub zmienione snapshoty, w tym snapshoty inline.

- `'new'` dodaje brakujące snapshoty. Niezgodność z istniejącym snapshotem powoduje niepowodzenie asercji.
- `'all'` dodaje brakujące snapshoty i aktualizuje niezgodne.
- `'none'` pozostawia snapshoty bez zmian. Brakujący lub niezgodny snapshot powoduje niepowodzenie asercji.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    updateSnapshots: 'none'
}
```

Aby celowo zaktualizować snapshoty, uruchom `wdio run wdio.conf.ts --updateSnapshots all` (lub `-s all`). Przekazanie `-s` bez wartości wybiera `'all'`.

</Option>

### resolveSnapshotPath {#resolvesnapshotpath}

<Option type="(testPath: string, snapExtension: string) => string" default="stores snapshot files in __snapshots__ directory next to test file">

Nadpisuje domyślną ścieżkę snapshotów. Na przykład, aby przechowywać snapshoty obok plików testowych.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    resolveSnapshotPath: (testPath, snapExtension) => testPath + snapExtension,
}
```

</Option>

### tsConfigPath {#tsconfigpath}

<Option type="String" default="null">

WDIO używa `tsx` do kompilowania plików TypeScript. Twój TSConfig jest automatycznie wykrywany w bieżącym katalogu roboczym, ale możesz tutaj podać niestandardową ścieżkę lub ustawić zmienną środowiskową TSX_TSCONFIG_PATH.

Zobacz dokumentację `tsx`: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path

</Option>

### displayServerEnabled {#displayserverenabled}

<Option type="Boolean" default="true">

Uruchamia wirtualny ekran na czas przebiegu w systemie Linux, gdy nie jest ustawiona ani zmienna `DISPLAY`, ani `WAYLAND_DISPLAY`. Ustaw `false`, gdy uruchamiasz testy w trybie headless lub wyłącznie w usłudze chmurowej bądź zdalnym gridzie. Opcja ta kontroluje jedynie, czy uruchamiany jest serwer wyświetlania: gdy ustawiona jest tylko `WAYLAND_DISPLAY`, testrunner i tak ustawia `XDG_SESSION_TYPE`, `GDK_BACKEND` i `ELECTRON_OZONE_PLATFORM_HINT` na `wayland` na czas przebiegu. Zobacz [Headless i serwery wyświetlania](/docs/headless-and-display-servers).

</Option>

### displayServer {#displayserver}

<Option type="String" default="auto" values="auto | wayland | xvfb">

Który serwer wyświetlania uruchomić. `auto` próbuje Weston i przełącza się na Xvfb, gdy Weston jest niedostępny lub nie uda się go uruchomić. `wayland` i `xvfb` próbują tylko danego serwera.

</Option>

### displayServerAutoInstall {#displayserverautoinstall}

<Option type="Boolean" default="false">

Instaluje brakujący serwer wyświetlania za pomocą systemowego menedżera pakietów, gdy żaden zainstalowany się nie uruchamia.

</Option>

### displayServerAutoInstallMode {#displayserverautoinstallmode}

<Option type="String" default="sudo" values="root | sudo">

Sposób działania wbudowanej instalacji: `root` instaluje tylko przy uruchomieniu jako root, `sudo` używa nieinteraktywnego `sudo -n`, gdy nie jest uruchomiony jako root, lub instaluje bez niego, gdy `sudo` nie jest zainstalowane.

</Option>

### displayServerAutoInstallCommand {#displayserverautoinstallcommand}

<Option type="String | String[]">

Polecenie uruchamiane zamiast wbudowanej instalacji, w niezmienionej postaci i bez `sudo`. Jest uruchamiane tylko przy `displayServerAutoInstall: true`. Ciąg znaków jest uruchamiany w powłoce, tablica bez niej. W trybie `auto` jest uruchamiane najpierw dla Weston, a ponownie dla Xvfb tylko wtedy, gdy Weston nadal nie jest dostępny lub nie uda się go uruchomić, a Xvfb nadal brakuje. Ustaw `displayServer` na serwer, który to polecenie instaluje, aby pominąć próbę dla drugiego serwera.

</Option>

### displayServerWidth {#displayserverwidth}

<Option type="Number" default="1920">

Szerokość ekranu wirtualnego wyświetlacza w pikselach.

</Option>

### displayServerHeight {#displayserverheight}

<Option type="Number" default="1080">

Wysokość ekranu wirtualnego wyświetlacza w pikselach.

</Option>

### displayServerDepth {#displayserverdepth}

<Option type="Number" default="24">

Głębia kolorów wirtualnego wyświetlacza. Tylko Xvfb.

</Option>

## Hooki {#hooks}

Testrunner WDIO pozwala ustawić hooki wywoływane w określonych momentach cyklu życia testu. Umożliwia to wykonywanie niestandardowych akcji (np. zrobienie zrzutu ekranu, jeśli test się nie powiedzie).

Każdy hook otrzymuje jako parametr określone informacje o cyklu życia (np. informacje o zestawie testów lub teście). Więcej o wszystkich właściwościach hooków przeczytasz w [naszej przykładowej konfiguracji](https://github.com/webdriverio/webdriverio/blob/master/examples/wdio.conf.js#L183-L326).

**Uwaga:** Niektóre hooki (`onPrepare`, `onWorkerStart`, `onWorkerEnd` i `onComplete`) są wykonywane w innym procesie i dlatego nie mogą współdzielić żadnych danych globalnych z pozostałymi hookami działającymi w procesie workera.

**Błędy, których nie raportuje żaden test:** w Jasmine i Cucumber promise, który zostaje odrzucony, gdy nie jest uruchomiony żaden test ani krok, przed zakończeniem workera (na przykład polecenie bez `await` w ostatnim hooku `afterEach` lub w hooku `after`), powoduje niepowodzenie przebiegu, a worker zapisuje go w logu jako `Unhandled promise rejection that no test reports`. Worker kontynuuje działanie, więc reportery nadal zapisują swoje raporty. Jeśli hook czeka na ten promise, worker kończy działanie 60 sekund po swojej ostatniej aktywności, również ze swoimi raportami. Błąd rzucony, gdy nie jest uruchomiony żaden test ani krok (na przykład w timerze), po rozpoczęciu testów natychmiast kończy workera, wraz z jego raportami. Gdy worker kończy działanie w ten sposób, hooki, które jeszcze się nie wykonały (na przykład `after` lub `afterSession`), nie są uruchamiane. Przed rozpoczęciem testów (w hookach `beforeSession` i `before` lub podczas uruchamiania sesji) rzucony błąd natychmiast kończy workera bez raportów, ponieważ żaden test jeszcze się nie wykonał, a odrzucony promise podlega powyższym zasadom. Podczas działania testów Mocha sama obsługuje te błędy: ignoruje nieobsłużone odrzucenie, a błąd rzucony po zakończeniu przebiegu kończy workera. Browser runner (`runner: 'browser'`) nie stosuje tych zasad.

### onPrepare {#onprepare}

Wykonywany raz przed uruchomieniem wszystkich workerów.

Parametry:

- `config` (`object`): obiekt konfiguracji WebdriverIO
- `param` (`object[]`): lista szczegółów capabilities

### onWorkerStart {#onworkerstart}

Wykonywany przed utworzeniem procesu workera; może służyć do zainicjowania określonej usługi dla tego workera, a także do asynchronicznej modyfikacji środowiska uruchomieniowego.

Parametry:

- `cid` (`string`): identyfikator capability (np. 0-0)
- `caps` (`object`): zawiera capabilities dla sesji, która zostanie utworzona w workerze
- `specs` (`string[]`): specyfikacje do uruchomienia w procesie workera
- `args` (`object`): obiekt, który zostanie scalony z główną konfiguracją po zainicjowaniu workera
- `execArgv` (`string[]`): lista argumentów tekstowych przekazanych do procesu workera

### onWorkerEnd {#onworkerend}

Wykonywany zaraz po zakończeniu procesu workera.

Parametry:

- `cid` (`string`): identyfikator capability (np. 0-0)
- `exitCode` (`number`): 0 - sukces, 1 - niepowodzenie. Worker zakończony sygnałem zgłasza zamiast tego `128` + numer sygnału, np. `139` dla `SIGSEGV`
- `specs` (`string[]`): specyfikacje do uruchomienia w procesie workera
- `retries` (`number`): liczba użytych ponownych prób na poziomie spec, zgodnie z definicją w [_"Dodawanie ponownych prób dla poszczególnych plików spec"_](./Retry.md#add-retries-on-a-per-specfile-basis)
- `signal` (`string`): sygnał, który zakończył workera, np. `SIGSEGV`, lub `null`, jeśli zakończył się samodzielnie

### beforeSession {#beforesession}

Wykonywany tuż przed zainicjowaniem sesji webdriver i frameworka testowego. Pozwala modyfikować konfigurację w zależności od capability lub spec.

Parametry:

- `config` (`object`): obiekt konfiguracji WebdriverIO
- `caps` (`object`): zawiera capabilities dla sesji, która zostanie utworzona w workerze
- `specs` (`string[]`): specyfikacje do uruchomienia w procesie workera

### before {#before}

Wykonywany przed rozpoczęciem wykonywania testów. W tym momencie masz dostęp do wszystkich zmiennych globalnych, takich jak `browser`. To idealne miejsce do definiowania niestandardowych poleceń.

Parametry:

- `caps` (`object`): zawiera capabilities dla sesji, która zostanie utworzona w workerze
- `specs` (`string[]`): specyfikacje do uruchomienia w procesie workera
- `browser` (`object`): instancja utworzonej sesji przeglądarki/urządzenia

### beforeSuite {#beforesuite}

Hook wykonywany przed rozpoczęciem zestawu testów (tylko w Mocha/Jasmine)

Parametry:

- `suite` (`object`): szczegóły zestawu testów

### beforeHook {#beforehook}

Hook wykonywany *przed* rozpoczęciem hooka w obrębie zestawu testów (np. uruchamiany przed wywołaniem beforeEach w Mocha)

Parametry:

- `test` (`object`): szczegóły testu
- `context` (`object`): kontekst testu (reprezentuje obiekt World w Cucumber)

### afterHook {#afterhook}

Hook wykonywany *po* zakończeniu hooka w obrębie zestawu testów (np. uruchamiany po wywołaniu afterEach w Mocha)

Parametry:

- `test` (`object`): szczegóły testu
- `context` (`object`): kontekst testu (reprezentuje obiekt World w Cucumber)
- `result` (`object`): wynik hooka (zawiera właściwości `error`, `result`, `duration`, `passed`, `retries`)

### beforeTest {#beforetest}

Funkcja wykonywana przed testem (tylko w Mocha, Jasmine i Vitest).

Parametry:

- `test` (`object`): szczegóły testu
- `context` (`object`): obiekt zakresu, w którym wykonano test

W Mocha i Jasmine rzucenie [`SevereServiceError`](./CustomServices.md#service-error-handling) w tym hooku powoduje niepowodzenie testu: jego treść nie jest wykonywana, natomiast `afterTest` jest nadal wywoływany z tym błędem.

### beforeCommand {#beforecommand}

Uruchamiany przed wykonaniem polecenia WebdriverIO. W przypadku polecenia elementu jest uruchamiany, zanim WebdriverIO zacznie czekać na element (zobacz [Automatyczne oczekiwanie](./AutoWait.md)).

Parametry:

- `commandName` (`string`): nazwa polecenia
- `args` (`*`): argumenty, które otrzymałoby polecenie

### afterCommand {#aftercommand}

Uruchamiany po wykonaniu polecenia WebdriverIO. W przypadku polecenia elementu jest uruchamiany po zakończeniu oczekiwania na element. Gdy WebdriverIO ponawia polecenie elementu (na przykład po napotkaniu nieaktualnego elementu), hook otrzymuje wynik lub błąd ostatniej próby.

Parametry:

- `commandName` (`string`): nazwa polecenia
- `args` (`*`): argumenty, które otrzymałoby polecenie
- `result` (`*`): wynik polecenia
- `error` (`Error`): obiekt błędu, jeśli wystąpił

### afterTest {#aftertest}

Funkcja wykonywana po zakończeniu testu (w Mocha, Jasmine i Vitest). Jest również uruchamiana po przekroczeniu limitu czasu testu. W Mocha następny test rozpoczyna się po zakończeniu tego hooka (Mocha czeka na niego maksymalnie przez jeszcze jeden limit czasu testu, zobacz [Limity czasu](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)).

Parametry:

- `test` (`object`): szczegóły testu
- `context` (`object`): obiekt zakresu, w którym wykonano test
- `result.error` (`Error`): obiekt błędu w przypadku niepowodzenia testu, w przeciwnym razie `undefined`
- `result.result` (`Any`): obiekt zwrócony przez funkcję testową
- `result.duration` (`Number`): czas trwania testu
- `result.passed` (`Boolean`): true, jeśli test przeszedł, w przeciwnym razie false
- `result.retries` (`Object`): informacje o ponownych próbach pojedynczego testu, zgodnie z definicją dla [Mocha i Jasmine](./Retry.md#rerun-single-tests-in-jasmine-or-mocha) oraz [Cucumber](./Retry.md#rerunning-in-cucumber), np. `{ attempts: 0, limit: 0 }`, zobacz
- `result` (`object`): wynik hooka (zawiera właściwości `error`, `result`, `duration`, `passed`, `retries`)

W Mocha i Jasmine rzucenie [`SevereServiceError`](./CustomServices.md#service-error-handling) w tym hooku powoduje niepowodzenie testu, który przeszedł, np. jeśli przeglądarka zalogowała błędy podczas testu. Test, który już się nie powiódł, zachowuje swój własny błąd, a pominięty test pozostaje pominięty. Wszystkie hooki `afterTest` są wywoływane, zanim test zostanie oznaczony jako nieudany, więc nadal otrzymują `result.passed` równe `true`.

### afterSuite {#aftersuite}

Hook wykonywany po zakończeniu zestawu testów (tylko w Mocha/Jasmine)

Parametry:

- `suite` (`object`): szczegóły zestawu testów

### after {#after}

Wykonywany po zakończeniu wszystkich testów. Nadal masz dostęp do wszystkich zmiennych globalnych z testu.

Parametry:

- `result` (`number`): 0 - test przeszedł, 1 - test nie przeszedł
- `caps` (`object`): zawiera capabilities dla sesji, która zostanie utworzona w workerze
- `specs` (`string[]`): specyfikacje do uruchomienia w procesie workera

### afterSession {#aftersession}

Wykonywany zaraz po zakończeniu sesji webdriver.

Parametry:

- `config` (`object`): obiekt konfiguracji WebdriverIO
- `caps` (`object`): zawiera capabilities dla sesji, która zostanie utworzona w workerze
- `specs` (`string[]`): specyfikacje do uruchomienia w procesie workera

### onComplete {#oncomplete}

Wykonywany po zamknięciu wszystkich workerów, gdy proces ma się zakończyć. Błąd rzucony w hooku onComplete spowoduje niepowodzenie przebiegu testów.

Parametry:

- `exitCode` (`number`): 0 - sukces, 1 - niepowodzenie
- `config` (`object`): obiekt konfiguracji WebdriverIO
- `caps` (`object`): zawiera capabilities dla sesji, która zostanie utworzona w workerze
- `result` (`object`): obiekt wyników zawierający wyniki testów

### onReload {#onreload}

Wykonywany, gdy następuje odświeżenie.

Parametry:

- `oldSessionId` (`string`): identyfikator sesji starej sesji
- `newSessionId` (`string`): identyfikator sesji nowej sesji

### beforeFeature {#beforefeature}

Uruchamiany przed Feature w Cucumber.

Parametry:

- `uri` (`string`): ścieżka do pliku feature
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): obiekt feature Cucumbera

### afterFeature {#afterfeature}

Uruchamiany po Feature w Cucumber.

Parametry:

- `uri` (`string`): ścieżka do pliku feature
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): obiekt feature Cucumbera

### beforeScenario {#beforescenario}

Uruchamiany przed scenariuszem (Scenario) w Cucumber.

Parametry:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): obiekt world zawierający informacje o pickle i kroku testu
- `context` (`object`): obiekt World Cucumbera

### afterScenario {#afterscenario}

Uruchamiany po scenariuszu (Scenario) w Cucumber.

Parametry:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): obiekt world zawierający informacje o pickle i kroku testu
- `result` (`object`): obiekt wyników zawierający wyniki scenariusza
- `result.passed` (`boolean`): true, jeśli scenariusz przeszedł
- `result.error` (`string`): stos błędu, jeśli scenariusz się nie powiódł
- `result.duration` (`number`): czas trwania scenariusza w milisekundach
- `context` (`object`): obiekt World Cucumbera

### beforeStep {#beforestep}

Uruchamiany przed krokiem (Step) w Cucumber.

Parametry:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): obiekt kroku Cucumbera
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): obiekt scenariusza Cucumbera
- `context` (`object`): obiekt World Cucumbera

### afterStep {#afterstep}

Uruchamiany po kroku (Step) w Cucumber.

Parametry:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): obiekt kroku Cucumbera
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): obiekt scenariusza Cucumbera
- `result`: (`object`): obiekt wyników zawierający wyniki kroku
- `result.passed` (`boolean`): true, jeśli scenariusz przeszedł
- `result.error` (`string`): stos błędu, jeśli scenariusz się nie powiódł
- `result.duration` (`number`): czas trwania scenariusza w milisekundach
- `context` (`object`): obiekt World Cucumbera

### beforeAssertion {#beforeassertion}

Hook wykonywany przed wykonaniem asercji WebdriverIO.

Parametry:

- `params`: informacje o asercji
- `params.matcherName` (`string`): nazwa matchera wywołanego przez test (np. `toHaveTitle`). W przypadku aliasu jest to nazwa aliasu (np. `toBeExisting`, a nie `toExist`).
- `params.expectedValue`: wartość przekazana do matchera
- `params.options`: opcje asercji

### afterAssertion {#afterassertion}

Hook wykonywany po wykonaniu asercji WebdriverIO.

Parametry:

- `params`: informacje o asercji
- `params.matcherName` (`string`): nazwa matchera wywołanego przez test (np. `toHaveTitle`). W przypadku aliasu jest to nazwa aliasu (np. `toBeExisting`, a nie `toExist`).
- `params.expectedValue`: wartość przekazana do matchera
- `params.options`: opcje asercji
- `params.result` (`object`): wynik matchera, zawierający `pass` (`boolean`) i `message()`. `pass` ma wartość `true`, gdy wartość odpowiada wartości oczekiwanej, również przy `.not`: przy `.not` asercja przechodzi, gdy `pass` ma wartość `false`.