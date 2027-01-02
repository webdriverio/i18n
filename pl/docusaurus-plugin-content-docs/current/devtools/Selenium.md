---
id: selenium
title: Selenium DevTools
description: "Dodaj interfejs debugowania DevTools do testów Selenium WebDriver w JavaScript lub Pythonie z dowolnym test runnerem i włącz tryb trace."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Adapter Selenium WebDriver dla [WebdriverIO DevTools](https://github.com/webdriverio/devtools), służący do debugowania testów Selenium w **JavaScript** lub **Pythonie** z dowolnym test runnerem. Oferuje dashboard na żywo oraz odtwarzalne pliki trace, w których każdy krok ma zrzut ekranu, stronę, żądania sieciowe i konsolę.

JavaScript działa z **Mocha**, **Jest**, **Cucumber** lub zwykłym skryptem. Plugin automatycznie wykrywa runner i odpowiednio podpina granice testów. Python działa z **pytest** lub zwykłym skryptem, a w pytest nie wymaga żadnych zmian w plikach testowych.

Aby ustalić, dlaczego test kończy się niepowodzeniem, na Twoim komputerze lub tylko w CI, skorzystaj z [Debugowanie testów Selenium](/docs/devtools/debug-selenium-tests). Ta strona jest dokumentacją referencyjną każdej konfiguracji i opcji.

Wybierz język w zakładkach poniżej. Wybór obowiązuje na całej stronie.

## Instalacja {#installation}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```bash
npm install @wdio/selenium-devtools
```

Wymaga Node.js 22.23.4+, 24.22.1+ lub 26.15.1+ oraz `selenium-webdriver` w wersji 4.8 lub nowszej. Kodowanie screencastu `.webm` wymaga `ffmpeg` w `PATH`.

</TabItem>
<TabItem value="python" label="Python">

```bash
pip install selenium-devtools-py
```

**Wymaga Pythona 3.10+ oraz `selenium>=4.44`.** Oba wymagania są zadeklarowane w metadanych pakietu, więc pip je egzekwuje. Dzięki temu nie odkryjesz ich dopiero przy pustej zakładce Network w trakcie działania. Przechwytywanie sieci subskrybuje zdarzenia przez publiczne API zdarzeń BiDi, które selenium wygenerowało na nowo w 4.44. Prywatne połączenie, które ono zastąpiło, usunięto w tym samym wydaniu, dlatego to 4.44 wyznacza minimalną wersję dla Pythona.

Następnie zainstaluj backend (jednorazowo):

```bash
selenium-devtools install-backend
```

pip nie zrobi tego za Ciebie: wheel nie ma hooka instalacyjnego, a backend jest pakietem Node. Jeśli pominiesz ten krok, uruchomienia nadal działają, bo przy pierwszym użyciu backend `@wdio/devtools-backend` jest pobierany przez `npx`. Taki fallback oznacza jednak zapytanie do rejestru przy każdym uruchomieniu i kończy się błędem w trakcie sesji, jeśli proxy zablokuje pakiet. `selenium-devtools backend-path` informuje, czy backend jest zainstalowany, `install-backend --force` ponownie instaluje uszkodzony backend, a `uninstall-backend` go usuwa. Instalacja trafia do `$XDG_CACHE_HOME` (domyślnie `~/.cache`).

`chromedriver` w `PATH`, który nie pasuje do Twojego Chrome, psuje każde uruchomienie Selenium. Jeśli w `PATH` nie ma żadnego, Selenium Manager sam znajdzie pasującą wersję.

</TabItem>
</Tabs>

## Konfiguracja {#setup}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Minimum to jeden import, `import '@wdio/selenium-devtools'`, w pliku testowym. W Mocha, Jest i Cucumber nic więcej nie jest potrzebne. `DevTools.configure(...)` jest opcjonalne i zmienia jedynie wartości domyślne.

Każdy poniższy blok to **kompletny przykład gotowy do skopiowania**, razem z wywołaniem `DevTools.configure(...)`. Wybierz używany runner, wklej fragment do projektu i uruchom go.

### Mocha {#mocha}

```js
// tests/example.test.js
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('smoke test', function () {
  let driver

  before(async function () {
    driver = await new Builder().forBrowser('chrome').build()
  })

  after(async function () {
    if (driver) {
      await driver.quit()
    }
  })

  it('loads the login page and reads the heading', async function () {
    await driver.get('https://the-internet.herokuapp.com/login')
    const heading = await driver.wait(until.elementLocated(By.css('h2')), 10000)
    assert.equal(await heading.getText(), 'Login Page')
  })
})
```

Uruchom:

```bash
mocha --timeout 60000 tests/example.test.js
```

> Alternatywa: pomiń import w każdym pliku i użyj `mocha --require @wdio/selenium-devtools`, aby załadować plugin raz dla całego uruchomienia. Jeśli chcesz użyć opcji innych niż domyślne, nadal potrzebujesz jednorazowego wywołania `DevTools.configure(...)` w dowolnym miejscu.

### Jest {#jest}

```js
// test/example.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('login flow', () => {
  let driver

  beforeEach(async () => {
    driver = await new Builder().forBrowser('chrome').build()
  }, 60000)

  afterEach(async () => {
    if (driver) {
      await driver.quit()
    }
  })

  test('logs in with valid credentials', async () => {
    await driver.get('https://the-internet.herokuapp.com/login')
    await driver.findElement(By.id('username')).sendKeys('tomsmith')
    await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
    await driver.findElement(By.css('button[type="submit"]')).click()

    await driver.wait(until.urlContains('/secure'), 10000)
    const flash = await driver.findElement(By.id('flash'))
    expect(await flash.getText()).toMatch(/You logged into a secure area/i)
  }, 60000)
})
```

`jest.config.json`:

```json
{
  "testEnvironment": "node",
  "testMatch": ["<rootDir>/test/example.js"],
  "testTimeout": 60000,
  "transform": {}
}
```

Uruchom (ESM wymaga flagi eksperymentalnej):

```bash
NODE_OPTIONS=--experimental-vm-modules jest --config jest.config.json
```

### Cucumber {#cucumber}

Rozdzielony układ Cucumbera oznacza trzy małe pliki: jeden ładuje plugin, drugi zawiera World/hooki, a trzeci definicje kroków.

`features/support/setup.js` ładuje plugin i konfiguruje go jeden raz:

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})
```

`features/support/world.js` obsługuje cykl życia drivera:

```js
import {
  setWorldConstructor,
  World,
  Before,
  After,
  setDefaultTimeout
} from '@cucumber/cucumber'
import { Builder } from 'selenium-webdriver'

setDefaultTimeout(60000)

class CustomWorld extends World {
  constructor (options) {
    super(options)
    this.driver = null
  }
}

setWorldConstructor(CustomWorld)

Before(async function () {
  this.driver = await new Builder().forBrowser('chrome').build()
})

After(async function () {
  if (this.driver) {
    await this.driver.quit()
    this.driver = null
  }
})
```

`cucumber.json` podpina plik setup jako **pierwszy**, aby plugin zmodyfikował Selenium, zanim wykona się jakikolwiek krok:

```json
{
  "default": {
    "import": [
      "features/support/setup.js",
      "features/support/world.js",
      "features/support/steps.js"
    ],
    "paths": ["features/*.feature"],
    "format": ["progress"]
  }
}
```

Uruchom:

```bash
cucumber-js --config cucumber.json
```

### Zwykły skrypt Node (bez test runnera) {#plain-node-script-no-test-runner}

Jeśli uruchamiasz bezpośrednio `node tests/google.test.js`, nie ma runnera, do którego plugin mógłby się automatycznie podpiąć. Domyślnie w dashboardzie pojawia się jeden test „Selenium Session”, który reprezentuje cały skrypt. Po zakończeniu skryptu zostaje on zamknięty jako zaliczony (albo zachowuje stan, który już miał), a jego suite zostaje sfinalizowany, więc dashboard pokazuje uruchomienie jako zakończone. Skrypt, który zamyka driver i tworzy kolejny, nadal stanowi ten jeden test.

Aby uzyskać nazwaną granicę testu, otocz swój kod wywołaniami `DevTools.startTest` / `endTest`. Test otwarty przez `startTest` zamyka Twoje własne `endTest`, a nie koniec skryptu:

```js
// tests/google.test.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until, Key } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 },
  headless: false
})

async function run () {
  DevTools.startTest('search Google for Selenium')   // opcjonalne - nadaje nazwę wierszowi testu

  const driver = await new Builder().forBrowser('chrome').build()
  try {
    await driver.get('https://www.google.com')
    const searchBox = await driver.findElement(By.name('q'))
    await searchBox.sendKeys('Selenium WebDriver JavaScript', Key.ENTER)
    await driver.wait(until.titleContains('Selenium'), 10000)
    DevTools.endTest('passed')
  } catch (err) {
    DevTools.endTest('failed')
    throw err
  } finally {
    await driver.quit()
  }
}

run()
```

```bash
node tests/google.test.js
```

> Używaj `startTest` / `endTest` tylko w zwykłych skryptach Node. W Mocha / Jest / Cucumber plugin już wie, kiedy każdy test się zaczyna i kończy. Ręczne wywołania utworzyłyby zduplikowane wiersze.

</TabItem>
<TabItem value="python" label="Python">

### pytest {#pytest}

W plikach testowych nic nie trzeba dodawać. Plugin jest wykrywany automatycznie, a flaga włącza go dla danego uruchomienia:

```bash
pytest --devtools tests/              # dashboard na żywo
pytest --devtools-trace tests/        # zamiast tego zapisz archiwum trace (implikuje --devtools)
```

Możesz też zapisać ten wybór w repozytorium, aby nikt nie musiał pamiętać o fladze:

```toml title="pyproject.toml"
[tool.pytest.ini_options]
devtools = true
# devtools_trace = true                          # archiwum trace zamiast dashboardu
# devtools_trace_granularity = "test"            # ... jedno archiwum na test
# devtools_trace_policy = "retain-on-failure"    # ... zachowując tylko to, co się nie powiodło
```

`pytest.ini` z sekcją `[pytest]` przyjmuje te same klucze. Oba ustawienia trace opisano w sekcji [Ile archiwów i które zachować](#how-many-archives-and-which-ones-to-keep).

Przechwytywanie zawsze wymaga wyraźnej zgody, ponieważ sama instalacja pakietu nie może zmienić działania istniejącego zestawu testów. Różni się jedynie to, *jak* tę zgodę wyrażasz:

| Sposób włączenia | Zakres |
|---|---|
| `--devtools` / `--devtools-trace` | to uruchomienie |
| `devtools` / `devtools_trace` w `[tool.pytest.ini_options]` | ten projekt |
| `DEVTOOLS_ENABLE=1` (lub `DEVTOOLS_PORT=<n>`, który dodatkowo podłącza się do już działającego dashboardu) | ta powłoka, przydatne w CI |

Pierwszeństwo ma najwyższy poziom: CLI, potem ini, potem środowisko. `pytest -o devtools=false` wyłącza domyślne ustawienie projektu dla pojedynczego uruchomienia, dlatego nie istnieje `--no-devtools`. `DEVTOOLS_TRACE=1` wybiera tryb trace, ale **nie** włącza samo z siebie przechwytywania. Eksportowanie tej zmiennej na potrzeby własnych skryptów nie spowoduje więc przechwycenia uruchomienia pytest, o które nie prosiłeś.

W trybie na żywo dashboard otwiera się w osobnym oknie przeglądarki i **pozostaje otwarty po zakończeniu uruchomienia**, abyś mógł przejrzeć, co się stało. Zamknij go (lub naciśnij `Ctrl-C`), aby zakończyć. Dwa rodzaje uruchomień nie są przechwytywane nawet po włączeniu:

- `--collect-only`, gdzie nic się nie wykonuje,
- uruchomienie, które nie zebrało żadnych testów. W przeciwnym razie błędnie wpisana ścieżka zostawiłaby terminal zawieszony na pustym dashboardzie.

### Zwykły skrypt Pythona (bez test runnera) {#plain-python-script-no-test-runner}

Wystarczą dwie linie wokół istniejącego kodu Selenium:

```python title="login.py"
import selenium_devtools as devtools
from selenium import webdriver

devtools.enable()                     # otwórz dashboard, przechwytuj każde polecenie
# devtools.enable(trace=True)         # lub: zapisz trace.zip i nie otwieraj okna

driver = webdriver.Chrome()
driver.get('https://the-internet.herokuapp.com/login')
driver.find_element('id', 'username').send_keys('tomsmith')
driver.quit()

devtools.wait_for_dashboard_close()   # pozostaw UI otwarte do inspekcji (nic nie robi, gdy okno nie jest otwarte)
devtools.disable()
```

Jeśli backendu nie da się uruchomić ani z nim połączyć, `enable()` zapisuje ostrzeżenie w logu i zwraca `None`. Przechwytywanie zostaje pominięte, a testy nadal się wykonują. Brak dashboardu nigdy nie powoduje niepowodzenia zestawu testów.

### Uruchomienia równoległe (`pytest -n`) {#parallel-runs-pytest--n}

**pytest-xdist działa bez dodatkowej konfiguracji.** Każdy proces raportujący do jednego uruchomienia musi używać tego samego identyfikatora uruchomienia. W przeciwnym razie backend traktuje każde połączenie jako nowe uruchomienie i czyści to, co przechwyciło poprzednie. Z xdist identyfikator jest wspólny: plugin ładuje się również w procesie **kontrolera**, a włączenie tam przechwytywania ustala identyfikator, zanim xdist uruchomi jakiegokolwiek workera. Workery są procesami potomnymi, więc go dziedziczą.

Jako osobne uruchomienia faktycznie widoczne są dwa niezależne wywołania `pytest` albo worker uruchomiony bez tego środowiska. Aby połączyć takie procesy w jedno uruchomienie, sam wyeksportuj `DEVTOOLS_RUN_ID`.

### Sterowanie uruchomieniami (Run, Rerun, Run-all) {#run-controls-run-rerun-run-all}

Wszystkie trzy przyciski działają w pytest i w zwykłym skrypcie. Ponowne uruchomienie nie jest komunikatem wysyłanym do działającego procesu. Backend uruchamia nowy proces na podstawie polecenia, które adapter publikuje przy starcie. Przycisk, którego backend nie może obsłużyć, pozostaje wyłączony, a obok podana jest przyczyna.

- W pytest każdy przycisk wybiera swój wiersz po **nodeid** (`file.py`, `file.py::Class`, `file.py::Class::test`) i używa interpretera, który wykonał Twoje testy. W zwykłym skrypcie wszystkie trzy ponownie uruchamiają skrypt.
- Opcje zawężające uruchomienie są usuwane z ukierunkowanego ponownego uruchomienia: `-k`, `-m`, `--deselect`, `--lf`/`--ff`/`--sw` oraz `-n`/`--dist`. Pozostawiony filtr mógłby jedynie zawęzić wskazany test do zera, co pytest raportuje jako czyste zakończenie.
- Ponowne uruchomienie startuje w **rootdir** pytest, a ścieżki pozycyjne w poleceniu Run-all są zamieniane na bezwzględne. Opcja zawierająca ścieżkę *względną* (`-c`, `--junitxml`) jest przy ponownym uruchomieniu rozwiązywana względem rootdir.
- Ponowne uruchomienie raportuje do **dashboardu, w którym nacisnąłeś przycisk**, i nie otwiera drugiego okna. Run-all zachowuje Twoje pierwotne wywołanie nawet po ukierunkowanym ponownym uruchomieniu.

Obowiązują dwa ograniczenia. Dashboard, który działał już w momencie połączenia, zachowuje katalog, w którym go uruchomiono. W `pytest -n` stan dashboardu należy do tego workera, który połączył się jako ostatni.

### Preserve & Rerun {#preserve--rerun}

Nieudany wiersz ma obok Rerun drugi przycisk. Zapisuje on snapshot próby i ponownie uruchamia test, a zakładka **Compare** porównuje oba przebiegi: polecenia, konsolę i sieć obok siebie. Snapshot powstaje przed rozpoczęciem ponownego uruchomienia. Próba zachowania po połączeniu nowego uruchomienia jest odrzucana (HTTP 409). Zwykły Rerun usuwa wszystkie punkty odniesienia, więc po zwykłym ponownym uruchomieniu zakładka Compare znika.

</TabItem>
</Tabs>

## Opcje konfiguracji {#configuration-options}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| Opcja | Typ | Domyślnie | Opis |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | Port serwera backendu DevTools. Zwiększany automatycznie, jeśli jest już zajęty. |
| `hostname` | `string` | `'localhost'` | Nazwa hosta, na którym nasłuchuje serwer backendu. |
| `openUi` | `boolean` | `true` | Automatycznie otwiera UI DevTools w nowym oknie Chrome. W CI ustaw `false`. |
| `captureScreenshots` | `boolean` | `true` | Wykonuje zrzut ekranu po każdym udanym poleceniu WebDriver. |
| `headless` | `boolean` | `false` | Uruchamia przeglądarkę **testową** w trybie headless (wstrzykuje `--headless=old`). Nie wpływa na okno UI DevTools. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Nagrywanie wideo `.webm` dla każdej sesji. Opcje są takie same jak na stronie [WebdriverIO Screencast](/docs/devtools/wdio/screencast). |
| `rerunCommand` | `string` | auto | Szablon polecenia do ponownego uruchomienia pojedynczego testu. Za `{{testName}}` podstawiana jest nazwa testu. Jeśli go pominiesz, zostanie wyprowadzony z argv runnera. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` otwiera UI DevTools. `trace` je pomija i zamiast tego zapisuje przenośny artefakt. [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) zapisuje tylko manifest artefaktów, bez trace. Zobacz [Tryb trace](/docs/devtools/wdio/trace-mode). Nadpisuje `openUi`. |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Układ artefaktu trace. Ma zastosowanie tylko przy `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Jeden trace na sesję / plik spec / test. `'test'` zapisuje każdy do `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Ma zastosowanie tylko przy `mode: 'trace'`. Zobacz [Tryb trace](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Określa, które trace zachować. Używana razem z `traceGranularity: 'test'`. Ma zastosowanie tylko przy `mode: 'trace'`. |
| `filmstrip` | `boolean` | `true` | Nagrywa do trace gęsty, ciągły screencast, który pozwala przewijać w odtwarzaczu klatka po klatce. Ma zastosowanie tylko przy `mode: 'trace'`. Rejestrator odpytujący pomija takt, gdy polecenie lub przechwytywanie akcji zajmuje driver. Gdy najnowsza klatka ma już trzy interwały, odpytuje mimo to, więc najdłuższa przerwa wynosi około trzech interwałów plus jeden zrzut ekranu (nigdy podczas kliknięcia, wpisywania ani przechwytywania). Zrzut ekranu z każdego przechwycenia akcji zachowuje jako klatkę, dzięki czemu jego odpytania nie ustawiają się w kolejce przed testem. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Zapisuje arkusze stylów i fonty używane przez strony, aby odtwarzacz odtwarzał je z archiwum, a nie ze strony. `'none'` nie zapisuje niczego. Obrazy są zawsze odtwarzane ze strony. Ma zastosowanie tylko przy `mode: 'trace'`. Zobacz [Tryb trace](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Tryb trace + `traceGranularity: 'test'`. Zrzut ekranu dla każdego testu, dołączany inline do Allure (`image/png`) przez `allure-js-commons`, gdy aktywny jest adapter runnera Allure. |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Tryb trace + `traceGranularity: 'test'`. Wideo screencast dla każdego testu, zachowywane zgodnie z podaną polityką i dołączane inline do Allure (`video/webm`) przez `allure-js-commons`, gdy aktywny jest adapter runnera Allure. |
| `emitArtifactsManifest` | `boolean` | auto | Zapisuje obok trace manifest `devtools-artifacts-<sessionId>.json`, czyli ogólny indeks, z którego reportery i CI odczytują wytworzone artefakty. Domyślnie wyłączone. **Włącza się automatycznie**, gdy aktywne jest środowisko `allure-js-commons`. Tylko tryb trace. |
| `captureAssertions` | `boolean` | `true` | Przechwytuje asercje `node:assert`, jest `expect` i chai (udane i nieudane) jako wiersze akcji w trace. Zobacz [Asercje](#assertions). Ustaw `false`, aby zrezygnować. |
| `recordOrder` | `boolean` | `false` | Rejestruje kolejność, w jakiej każda strona otrzymała odpowiedzi `fetch`/XHR, timery, klatki animacji i zdarzenia wejściowe, oraz miejsce każdego polecenia w tej kolejności (jedno dodatkowe wywołanie strony na polecenie). Dane są przechowywane razem z zachowanym testem i w plikach trace. Replay network odtwarza następnie w tej kolejności. Zobacz [Rejestrowanie kolejności zdarzeń strony](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | Zastępuje wartość pól hasła ciągiem `••••` na odtwarzanej stronie. Usuwa też to, co w nie wpisano, oraz wartości nagłówków `Authorization`, `Proxy-Authorization`, `Cookie` i `Set-Cookie` z wierszy poleceń, sieci, konsoli i trace, zarówno w trybie na żywo, jak i trace. `false` wyłącza oba mechanizmy ([zobacz Maskowanie haseł](/docs/devtools/dashboard#password-masking) i [Redagowanie sekretów](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Na odtwarzanej stronie maskuje również tekst i wartość każdego elementu dopasowanego przez te selektory CSS, wraz z całą jego zawartością. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Wartości zastępowane przez `••••` we wszystkim, co trafia do dashboardu i trace: w wierszach poleceń, konsoli, sieci, DOM i źródłach. Działa dodatkowo obok wpisanych haseł redagowanych przez `maskInputs`. `{ env: 'NAME' }` odczytuje wartość z tej zmiennej przy starcie. Wartość krótsza niż 4 znaki jest ignorowana z ostrzeżeniem ([zobacz Redagowanie sekretów](/docs/devtools/dashboard#secret-redaction)) |

```js
DevTools.configure({
  port: 3000,
  hostname: 'localhost',
  headless: false,
  openUi: true
})
```

> `port` i `hostname` działają tylko przed uruchomieniem backendu, co następuje przy tworzeniu pierwszego drivera. Wywołaj więc `DevTools.configure(...)` wcześniej, bo późniejsze wywołanie zignoruje te opcje z ostrzeżeniem. Ponowne uruchomienie zawsze korzysta z backendu procesu nadrzędnego, niezależnie od ich wartości.

> **W CI** ustaw zarówno `headless: true` (ukrywa przeglądarkę testową), jak i `openUi: false` (nie próbuje otwierać okna dashboardu, bo środowiska CI nie mają ekranu). Backend nadal działa na skonfigurowanym porcie, więc w razie potrzeby możesz później otworzyć UI.

### Asercje {#assertions}

Udane i nieudane asercje pojawiają się jako wiersze na liście Actions i w trace, a niepowodzenia trafiają do zakładki Errors:

- **`node:assert`:** `assert.equal(actual, expected)` daje wiersz `assert.equal` z wartościami **expected** i **actual**.
- **globalne `expect` z jest:** każde wywołanie matchera daje wiersz nazwany od tego wywołania, np. `expect.toBe`, `expect.not.toBe` lub `expect.resolves.toEqual`. Nieudany wiersz zawiera komunikat jest i wartości porównywane przez matcher. `expect` importowane przez spec (`import { expect } from '@jest/globals'`) jest osobną kopią i nie jest przechwytywane.
- **chai:** `expect(x).to.equal(y)` i `x.should.equal(y)` dają wiersze `expect.equal` (`expect.not.equal` po zanegowaniu), a `assert.equal(a, b)` daje wiersz `assert.equal`. Przechwytywana jest ta kopia chai, którą rozwiązują Twoje speki. Plugin chai zarejestrowany po załadowaniu adaptera nie jest przechwytywany.

Asercja na wartości odczytanej ze strony wskazuje element, z którego ją odczytano, więc zaznaczenie wiersza obrysowuje ten element. Przykładowo `expect(await heading.getText()).toBe('Secure Area')` zawiera lokator, którym znaleziono `heading`. Błędy i wyjście jest oraz chai pozostają bez zmian.

</TabItem>
<TabItem value="python" label="Python">

Nie ma obiektu opcji, a w kodzie testów nie musi pojawić się nic specyficznego dla devtools. W pytest konfigurujesz adapter tak samo jak pytest. Skrypt przekazuje argumenty nazwane do `enable()`. Wszystko, co nie ma flagi, jest zmienną środowiskową.

| Flaga pytest | `[tool.pytest.ini_options]` | Działanie |
|---|---|---|
| `--devtools` | `devtools = true` | Przechwytuje to uruchomienie i otwiera dashboard. |
| `--devtools-trace` | `devtools_trace = true` | Przechwytuje to uruchomienie i zamiast otwierać dashboard, zapisuje archiwum trace. Implikuje `--devtools`. |
| `--devtools-trace-resources <styles\|none>` | `devtools_trace_resources = none` | Tryb trace: zapisuje arkusze stylów i fonty używane przez strony (`styles`, domyślnie) albo nic (`none`). Zobacz [Arkusze stylów i fonty](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `--devtools-trace-granularity <session\|test>` | `devtools_trace_granularity = test` | Jedno archiwum na całe uruchomienie (`session`, domyślnie) lub jedno na test. Implikuje `--devtools-trace`, chyba że ma pierwszeństwo jawna wartość `devtools_trace` (zobacz [tabelę pierwszeństwa](#how-many-archives-and-which-ones-to-keep)). |
| `--devtools-trace-policy <policy>` | `devtools_trace_policy = "retain-on-failure"` | Określa, które archiwa warto zachować. Implikuje `--devtools-trace` w ten sam sposób. Zobacz [Ile archiwów i które zachować](#how-many-archives-and-which-ones-to-keep). |
| `--devtools-no-mask-inputs` | `devtools_mask_inputs = false` | Rejestruje pola hasła na odtwarzanej stronie tak, jak je wpisano, i przestaje redagować wpisane hasła oraz nagłówki z poświadczeniami w tym, co wysyła adapter. Zobacz [Maskowanie haseł](/docs/devtools/dashboard#password-masking). |
| `--devtools-mask-selector <css>` (powtarzalna) | `devtools_mask_selectors` (jeden na linię) | Na odtwarzanej stronie maskuje również tekst i wartość każdego elementu dopasowanego przez selektor. |
| `--devtools-record-order` | `devtools_record_order = true` | Rejestruje kolejność odpowiedzi, timerów, klatek i zdarzeń wejściowych każdej strony oraz umieszcza w niej każde polecenie, dzięki czemu Replay network odtwarza w tej kolejności. To samo robią `record_order=True` w `enable()` i `DEVTOOLS_RECORD_ORDER=1`. Zobacz [Rejestrowanie kolejności zdarzeń strony](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `--devtools-secret <value>` (powtarzalna) | | Redaguje tę wartość we wszystkim, co wysyła adapter, od początku uruchomienia. Jest usuwana z poleceń Run-all i rerun przechowywanych przez dashboard, więc ponowne uruchomienie z dashboardu jej nie redaguje. Lepiej użyj `--devtools-secret-env`. Zobacz [Redagowanie sekretów](/docs/devtools/dashboard#secret-redaction). |
| `--devtools-secret-env <NAME>` (powtarzalna) | `devtools_secret_envs` (nazwy zmiennych, jedna na linię) | Redaguje wartość tej zmiennej środowiskowej, odczytaną przy starcie. Ponowne uruchomienie ją dziedziczy. `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` działa tak samo. |

Pierwszeństwo ma najwyższy poziom: CLI, potem ini, potem poniższe zmienne środowiskowe. `pytest -o devtools=false` wyłącza domyślne ustawienie projektu dla jednego uruchomienia, a `pytest -o devtools_trace_policy=on` robi to samo dla każdej z pozostałych opcji.

| Zmienna | Działanie |
|---|---|
| `DEVTOOLS_ENABLE=1` | Włącza przechwytywanie, jeśli nie zrobiła tego już żadna flaga ani opcja ini. |
| `DEVTOOLS_PORT=<n>` | Podłącza się do dashboardu już nasłuchującego na tym porcie. Również włącza przechwytywanie. |
| `DEVTOOLS_HOST=<host>` | Host, pod którym dostępny jest dashboard (domyślnie `localhost`). |
| `DEVTOOLS_TRACE=1` | Zapisuje archiwum trace zamiast otwierać dashboard. Wybiera tryb dla zwykłego skryptu. W pytest samo nie włącza przechwytywania uruchomienia. |
| `DEVTOOLS_TRACE_GRANULARITY=<session\|test>` | Tryb trace: jedno archiwum na całe uruchomienie lub jedno na test. Zmienna otoczenia, więc nigdy sama nie wybiera trybu trace. Użyj jej razem z `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_TRACE_RESOURCES=none` | Tryb trace: nie zapisuje w archiwum arkuszy stylów ani fontów. |
| `DEVTOOLS_TRACE_POLICY=<policy>` | Tryb trace: określa, które archiwa warto zachować. Zmienna otoczenia, więc nigdy sama nie wybiera trybu trace. Użyj jej razem z `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_FILMSTRIP=0` | Tryb trace: pomija w archiwum gęsty filmstrip. |
| `DEVTOOLS_A11Y=0` | Tryb trace: pomija drzewo A11y i prostokąty elementów dla każdej akcji. |
| `DEVTOOLS_MASK_INPUTS=0` | Rejestruje pola hasła na odtwarzanej stronie tak, jak je wpisano, i przestaje redagować wpisane hasła oraz nagłówki z poświadczeniami w tym, co wysyła adapter. |
| `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` | Redaguje wartości tych zmiennych środowiskowych, odczytane przy starcie, we wszystkim, co wysyła adapter. |
| `DEVTOOLS_MASK_SELECTORS=.a,.b` | Selektory CSS rozdzielone przecinkami, których dopasowania są również maskowane na odtwarzanej stronie. |
| `DEVTOOLS_OPEN=0` | Nie otwiera okna dashboardu (CI). |
| `DEVTOOLS_BIDI=0` | Wyłącza BiDi, a wraz z nim przechwytywanie konsoli i sieci. |
| `DEVTOOLS_RUN_ID=<id>` | Łączy kilka procesów w jedno uruchomienie. |
| `DEVTOOLS_BACKEND_CMD=<cmd>` | Uruchamia backend jawnie podanym poleceniem zamiast rozwiązanego automatycznie. |

Następujące zmienne są ustawiane automatycznie, a nie przez Ciebie. Wymieniamy je, aby nieoczekiwana wartość była rozpoznawalna: `DEVTOOLS_RUNNER_CWD`, `DEVTOOLS_APP_REUSE` / `DEVTOOLS_APP_HOST` / `DEVTOOLS_APP_PORT` oraz `DEVTOOLS_RERUN_LAUNCH_COMMAND`.

Backend jest aplikacją Node, więc **Node.js 22.23.4+, 24.22.1+ lub 26.15.1+ musi być dostępny w każdym trybie**, także w trybie trace, w którym okno dashboardu nigdy się nie otwiera. Są to pierwsze wydania z poprawką magazynu CA po kompromitacji pośredniego CA eMudhra, a w linii 26 pierwsze z poprawką `JSON.parse` dla CVE-2026-143945. Nieparzyste linie 23 i 25 są odrzucane.

Backend to nie tylko UI:

- serwuje kolektor strony,
- przenosi cały strumień zdarzeń przez swój WebSocket,
- w trybie trace buduje archiwum.

`enable()` sprawdza obecność Node na początku i wskazuje, czego brakuje, zamiast zakończyć się później błędem przekroczenia czasu przy uruchamianiu procesu.

Adapter sam znajduje lub uruchamia backend, w tej kolejności:

1. backend, który uruchomił to uruchomienie jako rerun,
2. `DEVTOOLS_PORT` (podłączenie),
3. `DEVTOOLS_BACKEND_CMD`,
4. backend zainstalowany przez `selenium-devtools install-backend`,
5. `npx @wdio/devtools-backend@<pinned version>`.

Przypięta wersja jest stała dla danego wydania adaptera, dzięki czemu backend zawsze obsługuje protokół adaptera. Backend serwuje też skrypty strony, które adapter uruchamia po każdym poleceniu: sondę gotowości kolektora, jego wstrzyknięcie i opróżnianie oraz odczyt czasów nawigacji. Są to więc te same skrypty, których używają adaptery JavaScript.

Backend uruchomiony samodzielnie lub podłączony przez `DEVTOOLS_PORT` albo `DEVTOOLS_BACKEND_CMD` musi być co najmniej tak nowy jak przypięta wersja adaptera. Przy starszym uruchomienie zapisuje ostrzeżenie w logu i kontynuuje z wyłączonym odtwarzaniem DOM i czasami nawigacji. Jeśli wolisz zarządzać backendem samodzielnie, zobacz [uruchamianie backendu samodzielnie](/docs/devtools/dashboard#running-the-backend-on-its-own). Możesz też wskazać w `DEVTOOLS_PORT` backend, który już działa. Wtedy lokalny Node nie jest potrzebny.

### Asercje {#assertions-1}

Udane i nieudane instrukcje `assert` pojawiają się jako wiersze z wartościami **expected** i **actual**, a niepowodzenia trafiają do zakładki Errors. W Pythonie `assert` jest instrukcją, a nie wywołaniem, więc w przeciwieństwie do modyfikacji `node:assert` w adapterze Node nie ma czego opakować. Wynik pochodzi od runnera.

Wiersz asercji wskazuje też element, z którego odczytano wartość, więc zaznaczenie wiersza obrysowuje ten element. `assert heading.text == "Secure Area"` zawiera lokator, którym znaleziono `heading`. Tak samo jest z wartością z `get_attribute`, `is_displayed` i każdego innego odczytu elementu. Liczy się tylko odczyt wykonany wcześniej w tym samym teście. Wartość odczytana z samej strony, np. `driver.title` lub `driver.current_url`, nie wskazuje żadnego elementu, nawet jeśli tekst któregoś elementu brzmi tak samo.

**W pytest** wartości pochodzą z mechanizmu przepisywania asercji, więc każdy wiersz zawiera prawdziwe operandy. Przechwytywanie *udanych* asercji wymaga `enable_assertion_pass_hook` pytest, który plugin włącza sam.

Jest jedno zastrzeżenie. pytest decyduje dla każdego modułu osobno, *podczas jego przepisywania*, czy emitować ten hook. Moduł, którego przepisany bajtkod trafił do cache przed instalacją pluginu, nadal raportuje więc tylko niepowodzenia. Adapter informuje o tym raz podczas zbierania testów i wskazuje cache do usunięcia. **Nie** zawsze jest to `__pycache__` obok Twoich testów, ponieważ `sys.pycache_prefix` (domyślnie ustawione w systemowym Pythonie na macOS) kieruje wszystkie przepisane moduły do jednego centralnego drzewa.

**W zwykłym skrypcie** nie ma mechanizmu przepisywania. Wyniki pochodzą ze zdarzeń liniowych interpretera, a wartości są odczytywane z ramki, która ma wykonać assert. Rozwiązywane są tylko odczyty, które nie mogą wykonać Twojego kodu: literał lub zmienna lokalna tak, atrybut lub wywołanie nie. Ponowne obliczenie `driver.current_url` wysłałoby bowiem kolejne polecenie WebDriver. Asercja, której obserwowanej wartości nie dało się w ten sposób odczytać, nie wskazuje żadnego elementu. Zgadywanie na podstawie samej oczekiwanej wartości mogłoby obrysować element, który kiedyś miał ten sam tekst.

</TabItem>
</Tabs>

## Tryb trace {#trace-mode}

Ścieżka przechwytywania bez UI, dostępna w **obu językach**. Nie otwiera się okno UI DevTools, a uruchomienie zapisuje przenośne archiwum trace w folderze `test-results/`, o takim samym kształcie jak artefakt trace WebdriverIO. Języki różnią się tylko zakresem możliwości dostrajania artefaktu i tym, kto go buduje.

`DEVTOOLS_CAPTURE_TIMING=1` w uruchomieniu w trybie trace, w obu językach, mierzy czas każdego przechwycenia akcji. Po zapisaniu trace uruchomienie wypisuje na stderr tabelę dla każdej sondy i dopisuje surowe rekordy do `capture-timing-<pid>.ndjson` obok trace. Ta zmienna tylko mierzy. Zobacz [Mierzenie kosztu przechwytywania](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Na koniec sesji adapter sam zapisuje `trace-<sessionId>.zip` (lub katalog) do `test-results/` obok rozwiązanego katalogu testu / konfiguracji.

```js
DevTools.configure({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // opcjonalne; domyślnie 'zip'
})
```

W trybie trace pomijane są: nasłuchiwanie backendu na porcie, okno UI i opcja `screencast`. Pełną dokumentację funkcji (zawartość artefaktu, przeglądarka, testowanie mobilne, kiedy wybrać `zip`, a kiedy `ndjson-directory`) znajdziesz na [stronie Tryb trace](/docs/devtools/wdio/trace-mode).

### Artefakty dla każdego testu i ich zachowywanie {#per-test-artifacts-and-retention}

Przy `traceGranularity: 'test'` każdy test dostaje własny folder z artefaktami, a `tracePolicy` decyduje, które z nich zachować (np. `retain-on-failure`). W tym trybie możesz też przechwytywać dla każdego testu `screenshot` (PNG) i `video` (`.webm`) oraz włączyć gęsty `filmstrip`, nagrywany do trace na potrzeby przewijania klatka po klatce.

Gdy aktywny jest adapter runnera `allure-js-commons`, trace, zrzuty ekranu i wideo każdego testu są dołączane inline do raportu Allure, a `emitArtifactsManifest` włącza się automatycznie. W przeciwnym razie są zapisywane do `test-results/` i rejestrowane w manifeście.

```js
DevTools.configure({
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure',
  filmstrip: true,
  screenshot: 'only-on-failure',
  video: 'retain-on-failure'
})
```

</TabItem>
<TabItem value="python" label="Python">

Nie ma obiektu opcji do ustawienia. W pytest używasz flagi, w skrypcie argumentu nazwanego:

```bash
pytest --devtools-trace tests/        # implikuje --devtools
DEVTOOLS_TRACE=1 python3 login.py     # zwykły skrypt; to samo co devtools.enable(trace=True)
```

```python title="login.py"
devtools.enable(trace=True)           # zapisz trace.zip zamiast otwierać dashboard
```

Archiwum trafia do `test-results/` obok pliku testowego, z którego pochodziło pierwsze przechwycone polecenie. To ten sam katalog, do którego zapisywane są już wideo screencastu. Archiwum nosi nazwę `trace-<sessionId>.zip` albo, jeśli poprosisz o [jedno archiwum na test](#how-many-archives-and-which-ones-to-keep), nazwę od każdego testu. Gdy żadne polecenie nie miało lokalizacji w Twoim kodzie źródłowym, używany jest `test-results/` w bieżącym katalogu.

**Nie otwiera się okno dashboardu.** Wynikiem jest artefakt, a uruchomienie na żywo czeka na okno, dopóki go nie zamkniesz. Okno zamieniłoby więc zapis pliku w sesję interaktywną.

Backend nadal startuje, ponieważ to on *buduje* archiwum. Transformacje trace są napisane w TypeScript, więc uruchomienie Pythona prosi o nie backend, zamiast dostarczać ich drugą kopię. To jedyna różnica względem trybu trace adaptera JavaScript, który działa bez backendu. Z tego powodu [Node.js 22.23.4+, 24.22.1+ lub 26.15.1+ jest wymagany w każdym trybie](#configuration-options).

Tryb trace przechwytuje stronę (zrzut ekranu oraz, na stronie, drzewo A11y) tylko po poleceniu, które może ją zmienić, tak jak adapter JavaScript:

- Odczyt, oczekiwanie lub wyszukiwanie (`find_element`, `.text`, `is_displayed()`, `is_enabled()`, `current_url`, `title`, `get_attribute`, ...) nie wykonuje zrzutu ekranu. Jego wiersz pokazuje przechwycenie ostatniego polecenia, które je wykonało.
- Polecenie, o którym adapter nie wie, że jest odczytem, jest przechwytywane. Przechwytywany jest więc skrypt lub łańcuch `actions`, który zmienia stronę.
- Pierwsze polecenie każdego testu, które ma wiersz w trace, jest przechwytywane nawet wtedy, gdy jest odczytem. Dzięki temu test zaczynający się od odczytów ma klatkę.
- Gdy po ostatnim przechwyceniu testu następują odczyty, koniec testu wykonuje jeszcze jedno przechwycenie, oznaczone znacznikiem czasu tamtego przechwycenia i zastępujące je.

W aplikacji natywnej przechwycenie to zrzut ekranu i źródło strony.

Bez wypychanego screencastu (aplikacja natywna, Safari, Firefox) filmstrip jest budowany z tych zrzutów ekranu. Polecenie, które nie wykonuje przechwycenia, może więc wykonać je tylko na potrzeby filmstripu, bez zrzutu ekranu wiersza i bez drzewa A11y. Dotyczy to:

- każdego polecenia wysłanego przez `WebDriverWait`, które zwraca wynik (odpytanie zgłaszające wyjątek, np. `NoSuchElementException`, nie wykonuje żadnego),
- każdego innego odczytu, gdy od ostatniej klatki minęło 200 ms (interwał odpytywania adaptera JavaScript).

Przechwycenie na końcu testu również jest klatką, więc filmstrip kończy się tam, gdzie zakończył się test.

Oprócz opisanych wyżej wierszy poleceń, zrzutów ekranu i selektorów, konsoli i sieci archiwum zawiera:

| W archiwum | Domyślnie | Wyłączenie |
|---|---|---|
| Podróż w czasie po DOM: strumień mutacji, który odtwarzacz odtwarza krok po kroku | wł. | - |
| Gęsty filmstrip: klatki screencastu, przeniesione do trace zamiast do `.webm` | wł. | `DEVTOOLS_FILMSTRIP=0` |
| Drzewo A11y i nakładka elementów: odczytywane przy każdym przechwyconym poleceniu, kosztem dwóch dodatkowych zapytań | wł. | `DEVTOOLS_A11Y=0` |

Tryb trace nie koduje `.webm`, więc nie potrzebuje `ffmpeg`, bo klatki *stanowią* filmstrip.

**Eksport jest zlecany po zakończeniu uruchomienia, a nie przy wyjściu procesu.** pytest zleca go w `sessionfinish`, a `disable()` w skrypcie eksportuje przed zamknięciem transportu. CI otrzymuje więc artefakt niezależnie od tego, czy kiedykolwiek pojawiło się okno.

### Ile archiwów i które zachować {#how-many-archives-and-which-ones-to-keep}

Decydują o tym dwa ustawienia. Żadne z nich nie ma znaczenia poza trybem trace.

**Granularność** określa, ile archiwów zapisuje uruchomienie:

| `--devtools-trace-granularity` | Wynik |
|---|---|
| `session` (domyślnie) | Jedno archiwum na całe uruchomienie. |
| `test` | Jedno archiwum na test. Każde zawiera tylko własne polecenia, konsolę, sieć, mutacje DOM, drzewa a11y i klatki screencastu danego testu. |

Celowo nie ma tu wartości `spec`. W tym adapterze spec *jest* plikiem testowym, więc trzecia nazwa mogłaby jedynie po cichu oznaczać jedną z dwóch powyższych.

**Polityka** określa, które z tych archiwów są zachowywane:

| `--devtools-trace-policy` | Wynik |
|---|---|
| `on` (domyślnie) | Zachowuje wszystko. |
| `retain-on-failure` | Zachowuje tylko to, co się nie powiodło. |
| `retain-on-first-failure`, `on-first-retry`, `on-all-retries`, `retain-on-failure-and-retries` | Akceptowane, ale obecnie działają **dokładnie jak `retain-on-failure`**. |

Te cztery ostatnie nie uwzględniają jeszcze ponownych prób. Lepiej powiedzieć to wprost, niż żebyś odkrył to po brakującym archiwum. Nic, co ten adapter wysyła, nie zawiera numeru próby, więc ponownie wykonany test nadpisuje swój wcześniejszy wynik i pytania o ponowne próby w ogóle nie da się zadać. Backend zapisuje w logu to ograniczenie, zamiast udawać, że go nie ma. Wybierz którąś z nich tylko wtedy, gdy chcesz działania `retain-on-failure` pod nazwą, która w przyszłości będzie znaczyć więcej.

Oba ustawienia się łączą:

| Granularność | Polityka | Co otrzymujesz |
|---|---|---|
| `test` | `retain-on-failure` | Tylko testy, które się nie powiodły. |
| `session` | `retain-on-failure` | Archiwum całego uruchomienia, jeśli cokolwiek w nim się nie powiodło. |
| dowolna | `on` | Wszystko. |

Każde archiwum zachowane przy granularności `test` nosi nazwę swojego testu (`trace-<test>-<hash>.zip`). Hash jest liczony z nodeid testu, więc dwa sparametryzowane przypadki o tym samym tytule nie nadpiszą się nawzajem. Uruchomienie, które niczego nie zachowuje, niczego nie zapisuje, i o to chodzi: zostają Ci tylko archiwa warte otwarcia. Odrzucony eksport oznacza, że polityka działa, a nie że wystąpił błąd.

Ustaw je dla jednego uruchomienia:

```bash
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

Możesz też zapisać je w repozytorium, aby osoba, która sklonuje projekt, przechwytywała w ten sam sposób bez dodatkowych instrukcji:

```ini title="pytest.ini"
[pytest]
devtools_trace = true
devtools_trace_granularity = test
devtools_trace_policy = retain-on-failure
```

`[tool.pytest.ini_options]` w `pyproject.toml` przyjmuje te same klucze, a `pytest -o devtools_trace_policy=on tests/` nadpisuje jeden z nich dla pojedynczego uruchomienia bez edycji pliku. W pełni skomentowana wersja, z każdym ustawieniem i każdą zmienną środowiskową oraz opisem ich przeznaczenia, znajduje się w repozytorium w [`examples/selenium-py/pytest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py/pytest).

Zwykły skrypt przekazuje te same dwa ustawienia jako argumenty nazwane:

```python title="login.py"
devtools.enable(trace_granularity='test', trace_policy='retain-on-failure')
```

**Jawne podanie któregokolwiek z nich wybiera tryb trace.** Flaga CLI, opcja ini i argument `enable()` implikują ten tryb, ponieważ polityka lub granularność nic nie znaczy w trybie na żywo, a respektowanie jej bez tego trybu po cichu pominęłoby to, o co prosiłeś.

`DEVTOOLS_TRACE_POLICY` i `DEVTOOLS_TRACE_GRANULARITY` celowo tego **nie** robią. Wyeksportowana zmienna należy do otoczenia i mogła zostać ustawiona dla innego skryptu w tej samej powłoce. Przełączenie na tej podstawie uruchomienia na żywo w tryb trace odebrałoby dashboard komuś, kto nie chciał go stracić, więc używaj ich razem z `DEVTOOLS_TRACE=1`. Uruchomienie, które ostatecznie ignoruje wyeksportowane ustawienie trace, zapisuje ostrzeżenie w logu, abyś nie musiał sam zauważyć brakującego archiwum.

W pytest jawna wartość `devtools_trace` ma pierwszeństwo przed tą implikacją na swoim poziomie i poniżej. Dzięki temu `pytest -o devtools_trace=false` daje uruchomienie na żywo w projekcie, którego plik ini zapisuje politykę lub granularność. Wiersz poleceń (flagi `--devtools-trace*` i `-o`) to jeden poziom, plik ini to następny. Decyduje pierwszy pasujący wiersz poniższej tabeli:

| O trybie trace decyduje | Wynik |
|---|---|
| `--devtools-trace` | wł. |
| `-o devtools_trace=<bool>` | ta wartość |
| `--devtools-trace-policy` / `--devtools-trace-granularity` lub `-o` dla któregoś z nich | wł. |
| `devtools_trace` w pliku ini | ta wartość |
| polityka lub granularność w pliku ini | wł. |
| `DEVTOOLS_TRACE` | odczytywane przez `enable()`, gdy nic powyżej nie zdecydowało |

Nie ma flagi „trace wyłączony”, dlatego w wierszu poleceń służy do tego `-o devtools_trace=false`. Polityka lub granularność pozostawiona bez trybu trace nie ma żadnego efektu i sama nie włącza przechwytywania, a uruchomienie zapisuje jedno ostrzeżenie, które ją wskazuje.

</TabItem>
</Tabs>

### Przeglądanie trace {#viewing-the-trace}

Otwórz dowolny plik trace `.zip` we własnym odtwarzaczu projektu, czyli tym samym UI DevTools w dedykowanym trybie **player**:

```bash
npx show-trace path/to/trace.zip      # w projekcie, który instaluje adapter
npx show-trace test-results/          # folder z plikami zip dla poszczególnych testów, wylistowanymi według testu
pnpm show-trace path/to/trace.zip     # z monorepo devtools
```

Plik wykonywalny `show-trace` jest dostarczany z `@wdio/selenium-devtools`, więc jest dostępny w każdym projekcie, który go instaluje, bez dodatkowej zależności. Projekt w Pythonie nie instaluje adaptera JavaScript, ale ten sam odtwarzacz jest dostarczany z backendem, który adapter już za Ciebie pobiera: `npx -p @wdio/devtools-backend show-trace path/to/trace.zip`.

Adapter Selenium przechwytuje **strumień mutacji DOM** strony oraz, obok każdego zrzutu ekranu, snapshot elementów i dostępności dla każdego polecenia. Dzięki temu trace Selenium obsługuje pełen zestaw funkcji odtwarzacza:

- podróż w czasie po DOM,
- zakładkę A11y i nakładkę pick-locator,
- zakładkę Transcript z Copy-for-LLM,
- zagnieżdżenie Cucumber Feature → Scenario → Step,
- przewijaną oś czasu.

Trace z Pythona zawiera ten sam strumień mutacji i snapshot dla każdej akcji. Odczyt elementów / a11y działa tam tylko w trybie trace i jest domyślnie włączony. Jedynie zagnieżdżenie Gherkin nie ma odpowiednika w pytest.

Trace używa przenośnego schematu NDJSON, więc ten sam `.zip` (lub katalog) otwiera się też w innych zgodnych przeglądarkach trace. Pełny przewodnik znajdziesz na stronie **[Trace Player](/docs/devtools/trace-player)**.

Aby otworzyć trace bez instalowania czegokolwiek lub udostępnić do niego link, użyj [hostowanego odtwarzacza](/docs/devtools/trace-player#hosted-player) pod adresem [trace.webdriver.io](https://trace.webdriver.io). Przetwarza on plik zip w karcie przeglądarki i niczego nie wysyła. Otwiera zip z adresu URL przez `?trace=<url>`, a [link](/docs/devtools/trace-player#links) może wskazywać akcję i zakładkę, od których ma się otworzyć.

## Publiczne API {#public-api}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure(opts)             // ustaw opcje w czasie działania (patrz wyżej)
DevTools.startTest(name, meta?)      // oznacz nazwaną granicę testu (tylko zwykłe skrypty Node)
DevTools.endTest('passed'|'failed'|'skipped'|'pending')
```

W Mocha / Jest / Cucumber plugin automatycznie podpina się do cyklu życia runnera, więc nie musisz ręcznie wywoływać `startTest` / `endTest`. Takie wywołania utworzyłyby zduplikowane wiersze.

</TabItem>
<TabItem value="python" label="Python">

```python
import selenium_devtools as devtools

devtools.enable()                     # połącz i zinstrumentuj; idempotentne
devtools.disable()                    # zakończ; bezpieczne przy dwukrotnym wywołaniu
devtools.wait_for_dashboard_close()   # blokuj, dopóki okno nie zostanie zamknięte
devtools.get_capturer()               # aktywny SessionCapturer lub None
devtools.dashboard_url()              # URL, pod którym serwowany jest dashboard
devtools.export_trace()               # zapisz archiwum trace teraz (tylko tryb trace)
```

`enable()` przyjmuje opcjonalne `host` i `port` oraz argumenty nazwane:

```python
devtools.enable(trace=True)                            # zapisz trace.zip; nie otwieraj okna
devtools.enable(trace=True, filmstrip=False)           # ... bez gęstego filmstripu
devtools.enable(trace=True, a11y=False)                # ... bez odczytu elementów / a11y dla każdej akcji
devtools.enable(trace_granularity='test')              # ... jedno archiwum na test (implikuje trace=True)
devtools.enable(trace_policy='retain-on-failure')      # ... zachowaj tylko to, co się nie powiodło (implikuje trace=True)
```

`filmstrip` i `a11y` dotyczą tylko trybu trace i oba są domyślnie włączone. `DEVTOOLS_FILMSTRIP` / `DEVTOOLS_A11Y` ustawiają to samo ze środowiska. Wartości zastępcze:

- `trace` korzysta z `DEVTOOLS_TRACE`,
- `trace_granularity` i `trace_policy` korzystają z `DEVTOOLS_TRACE_GRANULARITY` / `DEVTOOLS_TRACE_POLICY`.

Przekazanie `trace_granularity` lub `trace_policy` samo włącza tryb trace. Zobacz [Ile archiwów i które zachować](#how-many-archives-and-which-ones-to-keep). Wartość spoza akceptowanego zbioru wywołuje ostrzeżenie i zastępowana jest wartością domyślną, zamiast ujawnić się później jako brakujący plik.

W pytest plugin steruje tym wszystkim na podstawie `--devtools` / `--devtools-trace` (lub odpowiadającej im opcji ini albo `DEVTOOLS_ENABLE=1`), a granice testów pochodzą z własnych hooków pytest. Nie ma odpowiednika `startTest` / `endTest` do wywołania.

</TabItem>
</Tabs>

## Przykłady {#examples}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Działające przykłady znajdują się w katalogu `examples/` na najwyższym poziomie repozytorium. Zbuduj workspace jeden raz (`pnpm install && pnpm build`), a następnie uruchamiaj z katalogu głównego repozytorium. `pnpm demo:selenium` uruchamia domyślny przykład (Cucumber). Warianty dla poszczególnych runnerów:

| Katalog | Runner | Polecenie |
|-----------|--------|---------|
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha | `pnpm --filter @wdio/selenium-devtools example:mocha` |
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha + allure-mocha | `pnpm --filter @wdio/selenium-devtools example:mocha:allure` |
| [`examples/selenium-js/jest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/jest) | Jest | `pnpm --filter @wdio/selenium-devtools example:jest` |
| [`examples/selenium-js/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/cucumber) | Cucumber | `pnpm demo:selenium` |
| [`examples/selenium-js/mobile/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mobile) | Mocha na Appium | `pnpm demo:selenium:mobile` |

</TabItem>
<TabItem value="python" label="Python">

Przykłady w Pythonie znajdują się w [`examples/selenium-py/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py). Zainstaluj adapter i zbuduj workspace jeden raz (`pnpm install && pnpm build`, aby istniał backend), a następnie uruchamiaj z katalogu głównego repozytorium. Dema uruchamiają samo `python3`, więc adapter musi być zainstalowany w tym interpreterze: `python3 -m venv .venv && source .venv/bin/activate && pip install -e packages/selenium-devtools-py`.

| Przykład | Co pokazuje | Polecenie |
|---|---|---|
| `scripts/web_form.py` | Trzyliniowa konfiguracja zwykłego skryptu | `pnpm demo:python` |
| `scripts/login.py` | Dłuższy skrypt: nawigacja, wypełnianie formularza, asercje | `pnpm demo:python:login` |
| `mobile/android/`, `mobile/ios/` | Appium: aplikacja Zegar na Androidzie lub Ustawienia iOS z `DEVTOOLS_MOBILE_PLATFORM=ios` (najpierw `pip install -r examples/selenium-py/requirements-mobile.txt`) | `pnpm demo:python:mobile` |
| `pytest/` | pytest z testem w klasie i testem na poziomie modułu oraz `pytest.ini`, który zapisuje `devtools = true` i opisuje w komentarzach każde pozostałe ustawienie. Działa na żywo. `DEVTOOLS_MODE=trace` przełącza go na jedno archiwum na każdy nieudany test za pomocą własnego `conftest.py` przykładu (sam adapter nie odczytuje `DEVTOOLS_MODE`) | `pnpm demo:python:pytest` |

</TabItem>
</Tabs>

## Funkcje {#features}

Adapter Selenium zapewnia to samo doświadczenie UI DevTools co WebdriverIO, w obu językach. Każda poniższa funkcja jest przechwytywana automatycznie, bez osobnej konfiguracji: wystarczy podstawowe `DevTools.configure({})` w JavaScript lub `pytest --devtools` w Pythonie. Konsola i sieć są przesyłane przez handlery BiDi Selenium, a w JavaScript dodatkowo dostępny jest fallback w postaci wstrzykiwanego kolektora. Linki prowadzą do pełnej dokumentacji każdej funkcji.

- **[Interaktywne ponowne uruchamianie testów i wizualizacja](/docs/devtools/wdio/interactive-test-rerunning)** - podglądy przeglądarki na żywo, zrzuty ekranu dla każdego polecenia i ponowne uruchamianie testów/suite jednym kliknięciem
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** - zapisz snapshot nieudanego testu, uruchom go ponownie i porównaj oba przebiegi obok siebie
- **[Obsługa wielu frameworków](/docs/devtools/wdio/multi-framework-support)** - automatycznie wykrywa Mocha, Jest, Cucumber lub zwykły skrypt w JavaScript oraz pytest lub zwykły skrypt w Pythonie
- **[Logi konsoli](/docs/devtools/wdio/console-logs)** - przechwytywanie i przeglądanie wyjścia konsoli przeglądarki
- **[Logi sieciowe](/docs/devtools/wdio/network-logs)** - monitorowanie wywołań API i aktywności sieciowej
- **[Metadane](/docs/devtools/wdio/metadata)** - capabilities sesji, środowisko i czasy dla każdej sesji przeglądarki
- **[TestLens](/docs/devtools/wdio/testlens)** - przejście z dowolnego polecenia do linii źródłowej, która je wywołała
- **[Screencast sesji](/docs/devtools/wdio/screencast)** - automatyczne nagrywanie wideo sesji przeglądarki
- **Czasy nawigacji** - po każdym poleceniu nawigacji do jego wiersza dołączane są czasy load / DOM-ready / response, liczba zasobów, ciasteczka i informacje o dokumencie. Podsumowanie wiersza pokazuje czas ładowania w milisekundach z dwoma miejscami po przecinku, np. `246.40 ms`, a czasy z pełną precyzją pozostają w danych wydajności wiersza
- **[Tryb trace](/docs/devtools/wdio/trace-mode)** - przechwytywanie bez UI, tworzące przenośny `trace.zip` (bez okna UI). Działa w obu językach i w obu obsługuje podział na testy oraz ich zachowywanie (`traceGranularity` / `tracePolicy` w JavaScript, `--devtools-trace-granularity` / `--devtools-trace-policy` w Pythonie). `screenshot` / `video` dla każdego testu oraz dołączanie inline do Allure pozostają dostępne tylko w JavaScript. Zobacz [Tryb trace](#trace-mode)

W JavaScript screencast jest jedyną funkcją z własnymi opcjami (zobacz [Opcje konfiguracji](#configuration-options)):

```js
DevTools.configure({ screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 } })
```

W Pythonie do zakładki Console trafia też własne wyjście uruchomienia: rekordy `logging` Pythona (selenium i adaptera) oraz wyjście `print()` testu. To wyjście jest duplikowane, więc terminal nadal je pokazuje.

W Pythonie screencast nie wymaga konfiguracji. Chrome przesyła klatki przez CDP, inne przeglądarki korzystają ze zrzutu ekranu każdego polecenia, a kodowanie `.webm` wymaga `ffmpeg` w `PATH`. W trybie trace te same klatki stają się gęstym filmstripem archiwum zamiast `.webm`, więc nic nie jest kodowane i `ffmpeg` nie jest potrzebny. Bez wypychanego strumienia filmstrip jest budowany ze zrzutów ekranu przechwyconych poleceń oraz z odpytań oczekiwań i odczytów, najczęściej co 200 ms (zobacz [Tryb trace](#trace-mode)).

## Jak to działa {#how-it-works}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Plugin modyfikuje prototypy `Builder`, `WebDriver` i `WebElement` z `selenium-webdriver` w momencie importu:

- **`Builder.build()`** - po utworzeniu driver jest rejestrowany w mechanizmie przechwytywania sesji, a backend DevTools jest uruchamiany w odłączonym procesie potomnym.
- **Każda publiczna metoda `WebDriver` / `WebElement`** - opakowana mechanizmem przechwytywania poleceń (argumenty + wynik + zrzut ekranu + miejsce wywołania).
- **`WebDriver.quit()`** - oczekiwany hook czyszczący opróżnia kodowanie screencastu, bufor WebSocket i końcowe metadane, zanim wykona się oryginalne quit.

Gdy BiDi jest dostępne (Chrome ≥114), logi konsoli, wyjątki JavaScript i zdarzenia sieciowe są przesyłane bezpośrednio przez handlery BiDi Selenium. W przeciwnym razie plugin korzysta ze wstrzykiwanego skryptu kolektora po stronie przeglądarki. Dzięki temu sesja Safari lub Appium nadal wyświetla każde żądanie, na podstawie dwóch źródeł danych samej strony:

- Wywołanie `fetch` / `XMLHttpRequest` przechodzi przez modyfikację kolektora i zawiera metodę, nagłówki, status i treść.
- Każde inne ładowanie (dokument, skrypty, style, obrazy, fonty) pochodzi z bufora Resource Timing strony. Ma czas i rozmiar, ale bez nagłówków i treści, a w Safari także bez statusu. Zakładka Network informuje o tym przy każdym takim wierszu.

`driver.wait()` to jeden wiersz nazwany od tego, na co czekał. Polecenia wysłane przez jego warunek są w nim zagnieżdżone, zamiast tworzyć osobny wiersz dla każdego odpytania. Zobacz [Oczekiwania](/docs/devtools/wdio/trace-mode#waits).

Kolektor po stronie strony jest rejestrowany na początku dokumentu przez BiDi (`script.addPreloadScript`), więc każda strona instrumentuje się, zanim uruchomi się jakikolwiek jej własny skrypt. Bez BiDi kolektor jest wstrzykiwany jako `<script>` po każdej nawigacji. Rejestruje on **strumień mutacji DOM** strony oraz snapshot elementów i dostępności dla każdego polecenia. Trace zawiera więc dość danych, aby odbudować aktywny DOM na każdym kroku (z mapowaniem dla każdej nawigacji). To właśnie zasila podróż w czasie po DOM i zakładkę A11y w odtwarzaczu, zamiast odtwarzania opartego wyłącznie na zrzutach ekranu.

</TabItem>
<TabItem value="python" label="Python">

Nie ma prototypów do modyfikowania, więc adapter Pythona opakowuje jedną metodę, przez którą przechodzi każde polecenie, oraz pętlę oczekiwania selenium:

- **`WebDriver.execute()`** - jedyny punkt, przez który przechodzi każde polecenie. Metody elementów również do niego delegują (`self._parent.execute`), więc `click`, `send_keys` i `text` są przechwytywane przez ten sam wrapper bez ingerencji w klasy elementów.
- **`WebDriverWait.until()` / `until_not()`** - oczekiwanie to pętla po stronie klienta, którą `execute` widzi tylko jako jej odpytania, dlatego również jest modyfikowana. Staje się jednym wierszem nazwanym od tego, na co czekała, z zagnieżdżonymi poleceniami wysłanymi przez jej warunek. Oczekiwanie, które przekroczyło limit czasu, jest nieudanym wierszem z `TimeoutException`. Zobacz [Oczekiwania](/docs/devtools/wdio/trace-mode#waits).
- **Konfiguracja sesji** - przy pierwszym rzeczywistym poleceniu driver jest rejestrowany, wysyłane są metadane, a BiDi, kolektor i screencast zostają uruchomione.
- **`quit()`** - przechwytywane przed zamknięciem sesji, aby screencast został zakodowany, a ostatnie klatki opróżnione, póki driver jeszcze istnieje.

Konsola, wyjątki JavaScript i sieć są przesyłane przez warstwę BiDi selenium (4.44+). Adapter włącza ją za Ciebie, wstrzykując capability `webSocketUrl` do żądania `newSession`. Tam, gdzie driver w ogóle nie udostępnia BiDi (Safari i każda sesja obsługiwana przez Appium), zakładkę Network wypełnia wstrzykiwany kolektor strony, na podstawie dwóch źródeł danych samej strony:

- Wywołanie `fetch` / `XMLHttpRequest` przechodzi przez jego modyfikację i zawiera metodę, nagłówki, status i treść.
- Każde inne ładowanie pochodzi z bufora Resource Timing dokumentu. Ma czas i rozmiar, ale bez nagłówków i treści, a w Safari także bez statusu.

**Strumień mutacji DOM** pochodzi z tego samego kolektora po stronie przeglądarki co w JavaScript. Jest on rejestrowany na początku dokumentu przez BiDi, więc strona instrumentuje się, zanim uruchomi się jakikolwiek jej własny skrypt. Przy wyłączonym BiDi (`DEVTOOLS_BIDI=0`) kolektor jest wstrzykiwany do każdego dokumentu jako `<script>`.

W Chrome screencast jest wypychany przez przeglądarkę własnym websocketem CDP, oddzielonym od kanału poleceń sesji. To właśnie pozwala bezpiecznie przesyłać rzeczywisty strumień klatek, mimo że sesja Selenium nie jest bezpieczna wątkowo.

</TabItem>
</Tabs>

## Urządzenia mobilne (Appium) {#mobile-appium}

Sesje Appium są przechwytywane w trybie na żywo i w trybie trace, w obu językach. Sesja przeglądarki mobilnej jest przechwytywana tak jak desktopowa.

Aplikacja natywna dostarcza polecenia, zrzuty ekranu i dane elementów z drzewa XML platformy, bez DOM. W trybie trace lista elementów i drzewo dostępności każdej akcji są budowane ze źródła strony aplikacji, odczytywanego obok jej zrzutu ekranu. Na iOS stanowi to większość kosztu przechwytywania. Adapter Pythona wysyła źródło strony do backendu dashboardu, który buduje te dane podczas zapisu trace.

Ten adapter podejmuje decyzję na podstawie capabilities z momentu startu. Część webview aplikacji hybrydowej jest więc przechwytywana tak, jakby nadal była natywna. Przełączanie kontekstów śledzi tylko usługa WebdriverIO.

Wypróbuj to poleceniem `pnpm demo:selenium:mobile` (JavaScript) lub `pnpm demo:python:mobile` (Python), uruchomionym z katalogu głównego zbudowanej kopii repozytorium devtools. Kroki konfiguracji opisano w [Uruchamianie przykładu](/docs/devtools/mobile#running-an-example).

- `DEVTOOLS_MOBILE_PLATFORM=ios` uruchamia spec iOS.
- `DEVTOOLS_MOBILE=web` steruje wbudowaną przeglądarką urządzenia.

Wymagania wstępne znajdziesz w [`examples/MOBILE.md`](https://github.com/webdriverio/devtools/blob/main/examples/MOBILE.md), a pełną dokumentację dotyczącą urządzeń mobilnych na [stronie Testowanie mobilne](/docs/devtools/mobile). Sieć aplikacji natywnej jest przechwytywana, gdy sesja ustawia `appium:intercept: true`, a Appium uruchamia plugin appium-interceptor. Zobacz [Sieć aplikacji natywnej](/docs/devtools/mobile#native-app-network).

## Ograniczenia {#limitations}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| Ograniczenie | Szczegóły |
|-----------|--------|
| Ponowne uruchamianie pojedynczych kroków Cucumber | Filtr `--name` Cucumbera dotyczy scenariuszy, a nie pojedynczych kroków Gherkin. W Cucumber ponowne uruchamianie pojedynczego kroku w dashboardzie jest wyłączone. |
| Zastrzeżenie dotyczące trybu headless | `headless: true` wstrzykuje `--headless=old`. `--headless=new` daje w screencaście całkowicie czarne klatki CDP. |
| Początkowy viewport | Iframe ze snapshotem w dashboardzie używa rozmiaru 1280×800, dopóki nie zakończy się pierwsza nawigacja i kolektor po stronie przeglądarki nie zgłosi rzeczywistego viewportu. |
| Równoległe workery | Każdy proces workera Jest/Vitest ładuje plugin i raportuje jako osobne uruchomienie, więc dashboard zachowuje tylko stan ostatniego workera. Aby uzyskać jedno uruchomienie w dashboardzie, uruchamiaj testy sekwencyjnie (`--runInBand`). |
| Safari w trybie na żywo | Safari dostarcza syntetyczne zdarzenia wejściowe tylko do okna na pierwszym planie i mimo to zgłasza sukces. Zdarzenia wysłane, gdy na pierwszym planie jest inne okno, nigdzie nie docierają. W Safari plugin otwiera dashboard za przeglądarką i przed każdym kliknięciem elementu, wpisaniem klawiszy, wyczyszczeniem lub wysłaniem przenosi na pierwszy plan własne okno sesji. Tryb trace nie otwiera okna i nie jest tym objęty. |

</TabItem>
<TabItem value="python" label="Python">

| Ograniczenie | Szczegóły |
|-----------|--------|
| Brak zrzutu ekranu, wideo i załączników Allure dla każdego testu | **Archiwa trace** dla każdego testu są obsługiwane (`--devtools-trace-granularity test`). Opcje `screenshot` i `video` dla każdego testu oraz dołączanie inline przez `allure-js-commons` z adaptera JavaScript nie mają jednak odpowiednika w Pythonie. Artefaktami są archiwa. |
| Polityki uwzględniające ponowne próby działają w ograniczonym zakresie | `retain-on-first-failure`, `on-first-retry`, `on-all-retries` i `retain-on-failure-and-retries` są akceptowane, ale działają dokładnie jak `retain-on-failure`. Nic w przesyłanych danych nie zawiera numeru próby, więc ponownie wykonany test nadpisuje swój wcześniejszy wynik. Backend zapisuje to ograniczenie w logu. |
| Node jest wymagany w każdym trybie | Backend jest aplikacją Node: serwuje kolektor strony, przenosi strumień zdarzeń i buduje archiwum trace. Node.js 22.23.4+, 24.22.1+ lub 26.15.1+ musi więc być obecny nawet w trybie trace, w którym okno się nie otwiera. Adapter sam go znajduje lub uruchamia. |
| Opcje przeglądarki należą do Ciebie | Nie ma opcji `headless`. Skonfiguruj Chrome jak zwykle, przez obiekt `Options` z selenium. |
| Wideo w trybie na żywo wymaga ffmpeg | Bez `ffmpeg` w `PATH` kodowanie `.webm` jest pomijane z ostrzeżeniem, a nie z błędem. Tryb trace niczego nie koduje, bo jego klatki trafiają do filmstripu, więc nigdy nie potrzebuje ffmpeg. |

</TabItem>
</Tabs>