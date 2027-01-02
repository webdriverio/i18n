---
id: debug-appium-tests
title: Debugowanie testów Appium
description: "Nagraj przebieg testu Appium krok po kroku, ze zrzutem ekranu i drzewem elementów aplikacji po każdym kroku zmieniającym ekran, i odtwórz go po niepowodzeniu – na Androidzie i iOS, na swoim komputerze i w CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Nieudany test Appium zwraca błąd, taki jak `NoSuchElementError` albo przekroczony czas oczekiwania, ale nie pokazuje, co było na ekranie ani jakie elementy się na nim znajdowały w tym momencie. [WebdriverIO DevTools](/docs/devtools) nagrywa przebieg testu Appium krok po kroku: każde polecenie z jego argumentami i wynikiem, a po każdym poleceniu, które może zmienić ekran (dotknięcie, wpisywanie tekstu, przesunięcie), zrzut ekranu oraz – w aplikacji natywnej – drzewo elementów, jakie aplikacja miała w tym momencie. Nagranie odtwarzasz po zakończeniu przebiegu, dzięki czemu możesz zobaczyć, dlaczego test się nie powiódł, bez ponownego uruchamiania go. Działa to z WebdriverIO, Selenium (JavaScript), Nightwatch oraz Pythonem z klientem Appium, na Androidzie i iOS, dla aplikacji natywnych, hybrydowych i przeglądarek mobilnych. Działa na Twoim komputerze i w Twoim CI, a nagranie jest plikiem, który możesz zachować.

## Co zawiera nagranie {#what-a-recording-contains}

| Sesja | Każdy krok zawiera |
| --- | --- |
| **Aplikacja natywna** | polecenie, jego zrzut ekranu oraz drzewo elementów i drzewo dostępności odczytane ze źródła strony aplikacji |
| **Przeglądarka mobilna** (Chrome na Androidzie, Safari na iOS) | polecenie, jego zrzut ekranu, DOM strony, konsolę i żądania sieciowe |
| **Aplikacja hybrydowa** | kroki natywne jak w aplikacji. W WebdriverIO kroki w webview jak na stronie, bez danych o elementach dla poszczególnych kroków; pozostałe adaptery nagrywają kroki w webview jako natywne |

Aplikacja natywna nie ma DOM ani konsoli, a Appium nie udostępnia zdarzeń sieciowych. Aby wyświetlić żądania natywnej aplikacji na Androida, dodaj wtyczkę appium-interceptor zgodnie z opisem w sekcji [Sieć aplikacji natywnej](/docs/devtools/mobile#native-app-network). Na stronie [Testowanie mobilne](/docs/devtools/mobile) znajdziesz pełną listę tego, co przechwytuje każdy adapter.

## Konfiguracja DevTools {#set-up-devtools}

Poniższa konfiguracja nagrywa w **trybie śledzenia** (trace mode): zapisuje jeden odtwarzalny ślad na test i zachowuje tylko testy, które się nie powiodły (Nightwatch zapisuje jeden ślad na sesję i zachowuje wszystkie). To w trybie śledzenia kroki natywne otrzymują swoje drzewo elementów. Uruchom Appium tak jak zwykle; przykłady zakładają, że nasłuchuje on na `127.0.0.1:4723`.

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npm install @wdio/devtools-service --save-dev
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    hostname: '127.0.0.1',
    port: 4723,
    capabilities: [{
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:app': '/path/to/app.apk',
        'wdio:enforceWebDriverClassic': true
    }],
    services: [
        ['devtools', { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }]
    ]
}
```

`'wdio:enforceWebDriverClassic': true` jest potrzebne, ponieważ obsługa BiDi w Appium nie implementuje wszystkich poleceń używanych przez DevTools. Wszystkie opcje znajdziesz na stronie [WebdriverIO DevTools](/docs/devtools/wdio).

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npm install @wdio/selenium-devtools --save-dev
```

Skonfiguruj adapter w module, który Twoje pliki testowe importują przed utworzeniem drivera:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
    mode: 'trace',
    traceGranularity: 'test',
    tracePolicy: 'retain-on-failure'
})
```

```js title="test/app.test.js"
import './devtools.js'
import { Builder, By } from 'selenium-webdriver'

describe('app', function () {
    let driver

    before(async function () {
        driver = await new Builder()
            .usingServer('http://127.0.0.1:4723')
            .withCapabilities({
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            })
            .build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('opens the login screen', async function () {
        await driver.findElement(By.xpath('//*[@content-desc="Login"]')).click()
    })
})
```

Mocha, Jest i Cucumber działają bez dodatkowej konfiguracji. Wszystkie opcje znajdziesz na stronie [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
    selenium: {
        start_process: false,
        use_appium: true,
        host: '127.0.0.1',
        port: 4723,
        default_path_prefix: ''
    },
    test_settings: {
        default: {
            desiredCapabilities: {
                browserName: null,
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            },
            globals: nightwatchDevtools({ mode: 'trace', bidi: false })
        }
    }
}
```

Ustaw `browserName: null` dla aplikacji natywnej, w przeciwnym razie Nightwatch wstawi Firefoksa. Ta konfiguracja zapisuje jeden ślad na sesję; ślady dla poszczególnych testów i ich zachowywanie opisano w [Debugowanie testów Nightwatch](/docs/devtools/debug-nightwatch-tests). Wszystkie opcje znajdziesz na stronie [Nightwatch DevTools](/docs/devtools/nightwatch).

</TabItem>
<TabItem value="python" label="Python">

```sh
pip install selenium-devtools-py Appium-Python-Client
selenium-devtools install-backend
```

W pytest nie musisz niczego dodawać do plików testowych. Zwykły test Appium:

```python title="tests/test_app.py"
import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy


@pytest.fixture
def driver():
    options = UiAutomator2Options()
    options.app = "/path/to/app.apk"
    driver = webdriver.Remote("http://127.0.0.1:4723", options=options)
    yield driver
    driver.quit()


def test_open_login(driver):
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Login").click()
```

Opcje śledzenia podaje się w wierszu poleceń w następnej sekcji. Adapter wymaga Pythona 3.10+ oraz Node.js w `PATH` dla modułu zapisującego ślady. Wszystkie opcje znajdziesz na stronie [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
</Tabs>

Dla iOS użyj `'appium:automationName': 'XCUITest'` oraz pliku `.app` lub bundle id swojej aplikacji. Konfiguracja urządzenia, wersje driverów oraz Appium 3 lub 4 zostały omówione w sekcji [Wymagania wstępne](/docs/devtools/mobile#prerequisites).

## Odtwarzanie nieudanego testu Appium krok po kroku {#replay-a-failed-appium-test-step-by-step}

Uruchom test, który się nie powodzi:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx wdio run wdio.conf.ts --spec test/specs/app.e2e.ts
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx mocha --timeout 120000 test/app.test.js
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx nightwatch tests/app.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/test_app.py
```

</TabItem>
</Tabs>

Ślad każdego nieudanego testu jest zapisywany w folderze `test-results/`: obok konfiguracji WebdriverIO (lub wewnątrz `outputDir`, jeśli go ustawisz), a w przypadku pozostałych adapterów obok plików testowych. Przy powyższych przykładach otwórz go w odtwarzaczu śladów z katalogu głównego projektu:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx show-trace test/test-results/
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx show-trace tests/test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace tests/test-results/
```

</TabItem>
</Tabs>

Odtwarzacz prezentuje nagranie w ramce urządzenia, na którym zostało wykonane:

![A test of Android's Clock app in the trace player: the test's Appium commands on the left, the phone's screen in the middle, and the test code beside it](/img/devtools/mobile-tests.gif)

Następnie:

1. Wybierz nieudany test. Jego polecenia Appium są wymienione pod nim w kolejności wykonania, a to, które się nie powiodło, jest oznaczone.
2. Przechodź przez kolejne polecenia lub przeciągaj wzdłuż osi czasu pod ekranem. Ekran pokazuje zrzut wykonany po wybranym poleceniu. Odczyty, oczekiwania i wyszukiwania elementów nie wykonują własnego przechwycenia: pokazują to z ostatniego polecenia, które mogło zmienić ekran. Oczekiwanie, które przekroczyło limit czasu, pokazuje więc aplikację w stanie z chwili rozpoczęcia oczekiwania, a nie z chwili jego zakończenia.
3. Użyj paneli przy prawej krawędzi, aby znaleźć przyczynę:

| Chcesz wiedzieć | Sprawdź |
| --- | --- |
| Jaki był błąd i w której linii wystąpił | **Errors**, a następnie **Source**, aby zobaczyć kod testu |
| Czy szukany element był na ekranie i pod jakim id lub etykietą | **A11y**, drzewo elementów aplikacji przy wybranym poleceniu |
| Z jakimi argumentami wywołano polecenie i co zwróciło | **Log** |
| Jakie żądania wykonała aplikacja (przeglądarka mobilna lub natywna aplikacja na Androida z appium-interceptor) | **Network** |

Selektor, który kończy się błędem „element not found”, podczas gdy zrzut ekranu pokazuje element, zwykle oznacza, że id, etykieta lub tekst elementu różnią się od selektora; zakładka **A11y** pokazuje, co aplikacja faktycznie udostępnia. Lokatory są tam zapisane w formie używanej przez Appium, np. `android=new UiSelector()…` lub `-ios predicate string:…`.

Aby otworzyć ślad bez instalowania czegokolwiek, upuść folder na [trace.webdriver.io](https://trace.webdriver.io); plik jest odczytywany w karcie przeglądarki i nigdzie nie jest przesyłany.

## Odtwarzanie testu, który nie powodzi się tylko w CI {#replay-a-test-that-fails-only-in-ci}

Ta sama konfiguracja działa w CI, gdzie nie można otworzyć żadnego okna. Prześlij foldery `test-results/` jako artefakt kompilacji i otwórz je jak powyżej; przy `retain-on-failure` udany przebieg nie pozostawia niczego do przesłania. W GitHub Actions:

```yaml title=".github/workflows/test.yml"
      - name: Upload DevTools traces
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v4
        with:
          name: devtools-traces
          path: |
            **/test-results/
            !**/node_modules/**
          if-no-files-found: ignore
```

Zanim udostępnisz ślad, dodaj [sekrety](/docs/devtools/dashboard#secret-redaction) dla haseł, tokenów API i innych poufnych wartości.

## Debugowanie niestabilnego testu Appium {#debug-a-flaky-appium-test}

Niestabilny test nie powodzi się w jednym przebiegu, a w następnym przechodzi – często dlatego, że element nie pojawił się jeszcze na ekranie, animacja wciąż trwała albo klawiatura zasłoniła cel. Zachowaj nieudaną próbę obok udanej i porównaj ich kroki.

W WebdriverIO lub Selenium z Mocha ponawiaj nieudane testy raz i zmień politykę tak, aby zachować każdy test, który wymagał ponowienia:

```ts
{ mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
```

Każda próba zapisuje własny folder, a ponowienie ma przyrostek `-retry1`. Otwórz oba i znajdź pierwszy krok, w którym zrzuty ekranu lub drzewo elementów się różnią. Adaptery Python i Nightwatch nie wiedzą, którą próbę nagrywają, więc w przebiegach, w których szukasz niestabilności, zachowuj każdy ślad: `--devtools-trace-policy on` w pytest. Powyższa konfiguracja Nightwatch już zachowuje każdy ślad.

## Obserwowanie przebiegu na żywo {#watch-a-run-live}

Pomiń `mode: 'trace'` (lub opcje `--devtools-trace-*` w pytest, przekazując zamiast nich `--devtools`), aby otworzyć panel DevTools podczas wykonywania testu. Pokazuje on każde polecenie i jego zrzut ekranu na bieżąco. Drzewo elementów dla poszczególnych kroków jest nagrywane tylko w trybie śledzenia.

## Przekazanie błędu agentowi programistycznemu {#hand-a-failure-to-a-coding-agent}

Każdy ślad zawiera `transcript.md` – podsumowanie w formacie Markdown poleceń testu wraz z ich selektorami, wartościami i błędami. Wskaż agentowi ślad nieudanego testu i poproś go, aby najpierw przeczytał `transcript.md`, albo kliknij **Copy** w zakładce **Transcript** odtwarzacza. Pozostałą część tej konfiguracji opisuje strona [Agenci AI](/docs/ai-agents).

## Następne kroki {#next-steps}

- [Testowanie mobilne](/docs/devtools/mobile): co przechwytuje każdy adapter na Androidzie i iOS, sieć aplikacji natywnej oraz gotowe do uruchomienia przykłady mobilne.
- [Tryb śledzenia](/docs/devtools/wdio/trace-mode): wszystkie opcje śledzenia, w tym szczegółowość i zachowywanie śladów.
- [Odtwarzacz śladów](/docs/devtools/trace-player): zakładki odtwarzacza, skróty klawiaturowe i linki do udostępniania.