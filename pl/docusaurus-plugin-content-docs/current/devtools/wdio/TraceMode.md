---
id: trace-mode
title: Tryb śledzenia
description: "Przechwytuj artefakty śledzenia w trybie headless za pomocą trybu trace w DevTools i konfiguruj format, granularność, retencję, zrzuty ekranu, wideo oraz asercje."
---

Ścieżka przechwytywania w trybie headless: nie otwiera się żadne okno interfejsu DevTools. Na koniec sesji adapter zapisuje artefakty śledzenia w folderze `test-results/`. W WebdriverIO jest to folder w `outputDir` (lub `rootDir`). W Selenium i Nightwatch folder powstaje obok pliku testu, a w razie jego braku w katalogu konfiguracji, a następnie w bieżącym katalogu. Przy granularności `session` / `spec` jest to plik `trace-<sessionId>.zip` (lub katalog `trace-<sessionId>/`). Przy granularności `test` każdy test otrzymuje własny podfolder (zobacz [Granularność śledzenia](#trace-granularity--tracegranularity)). Artefakt jest przenośny i zawiera wszystko, czego potrzeba do odtwarzania offline, porównywania przebiegów przez agentów AI lub dowolnego odbiorcy, który woli plik od interfejsu na żywo.

Tryb śledzenia **wyklucza się wzajemnie z trybem na żywo**. Wybierz jeden na sesję: osoby debugujące interaktywnie potrzebują trybu na żywo, a agenci porównujący przebiegi lub boty CI zbierające artefakty potrzebują trybu śledzenia.

## Włączanie {#enable}

```ts
// wdio.conf.ts
services: [
  [
    'devtools',
    {
      mode: 'trace',
      traceFormat: 'zip' // opcjonalne; 'zip' (domyślnie) | 'ndjson-directory'
    }
  ]
]
```

Tryb śledzenia wymaga WebDriver BiDi (Chrome 114+, Firefox 130+), które WebdriverIO włącza automatycznie.

Gdy worker kończy pracę, usługa WebdriverIO wypisuje ścieżkę każdego zachowanego śladu, niezależnie od `logLevel`:

```text
DevTools trace saved to /path/to/project/test-results/trace-<sessionId>.zip
```

Ślad odrzucony przez [`tracePolicy`](#retention--tracepolicy) nie jest zapisywany ani wypisywany.

Aby to wypróbować, uruchom przykład mocha w trybie śledzenia poleceniem `DEVTOOLS_MODE=trace pnpm demo:wdio:mocha`. Dodaj `DEVTOOLS_TRACE_GRANULARITY=test DEVTOOLS_TRACE_POLICY=retain-on-failure`, aby uzyskać retencję dla poszczególnych testów. Konfiguracja znajduje się w [`examples/wdio/mocha/wdio.conf.ts`](https://github.com/webdriverio/devtools/blob/main/examples/wdio/mocha/wdio.conf.ts).

Selenium i Nightwatch zawierają ten sam potok śledzenia. Składnię włączania specyficzną dla danego frameworka znajdziesz na stronach ich adapterów: [Selenium](/docs/devtools/selenium#trace-mode) · [Nightwatch](/docs/devtools/nightwatch#trace-mode).

## Zawartość artefaktu {#whats-inside-the-artifact}

| Plik | Zawartość |
|---|---|
| `trace.trace` | NDJSON `context-options` + zdarzenia akcji `before` / `after`, jeden wiersz na rekord. Zawiera też jedno zdarzenie `frame-snapshot` na akcję dla przeglądarek, które renderują stronę dla każdej akcji: stronę ze zrzutem ekranu tej akcji, który jej `resourceOverrides` mapuje na plik w `resources/`, zamiast przechowywać obraz drugi raz |
| `trace.network` | Wpisy sieciowe w stylu HAR, po jednym na wiersz. Wpis odczytany z bufora Resource Timing strony (bez BiDi, np. Safari lub Appium) zawiera `_source: "resource-timing"` i `_resourceType` |
| `trace.mutations` | Strumień mutacji DOM w formacie NDJSON, na którym opiera się podróż w czasie po DOM. Pomijany, gdy nic nie przechwycono |
| `transcript.md` | Czytelne dla ludzi i LLM podsumowanie w Markdown z czasami, selektorami i adnotacjami wartości |
| `resources/page@<id>-<ts>.png` (lub `.jpeg`) | Zrzut ekranu wykonany przy każdej akcji widocznej dla użytkownika, nazwany według rzeczywistego formatu obrazu |
| `resources/page@<id>-<ts>-elements.json` | Płaska lista elementów interaktywnych w momencie tej akcji |
| `resources/page@<id>-<ts>-snapshot.txt` | Migawka drzewa dostępności z wcięciami według głębokości (przyjazna dla AI) |
| `resources/<sha1>.png` (lub `.jpeg`) | Klatki gęstej taśmy filmowej, adresowane treścią, nazwane według rzeczywistego formatu obrazu |
| `resources/src@<sha1>.txt` | Przechwycony kod źródłowy testu dla karty Source |
| `resources/<sha1>` | Treści odpowiedzi sieciowych oraz arkusze stylów i czcionki używane przez strony (zobacz [`traceResources`](#stylesheets-and-fonts-traceresources)), adresowane treścią |
| `page-resources.ndjson` | Indeks przechowywanych arkuszy stylów i czcionek, jeden wiersz na URL. Pomijany, gdy nic nie zapisano |

### Co liczy się jako „akcja” {#what-counts-as-an-action}

Polecenia przechodzą przez listę dozwolonych, zanim utworzą wpisy w śladzie. Przykłady poleceń, które trafiają do śladu:

- `url` / `get` → `Page.navigate`
- `click` → `Element.click`
- `setValue` / `sendKeys` → `Element.fill`
- `submit`, `clear`, `selectByVisibleText`, …

Rozwiązywanie lokatorów (`$`, `$$`, `findElement(s)`), odpytywanie `executeScript` w Selenium oraz `clearValue` wywoływane wewnętrznie przez `setValue` są celowo wykluczone. Nie odzwierciedlają intencji użytkownika i zaśmiecałyby oś czasu. Pojawiają się natomiast jawne oczekiwania (`waitFor*`, `waitUntil`, `waitForElement*` w Nightwatch, `driver.wait` w Selenium, `WebDriverWait` w Pythonie; zobacz [Oczekiwania](#waits)), odczyty elementów (`getText`, `isDisplayed`, …), odczyty strony takie jak `getTitle` oraz `execute`. Lista dozwolonych to `ACTION_MAP` w [`packages/shared/src/trace-actions.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/trace-actions.ts).

### Które akcje przechwytują stronę {#which-actions-capture-the-page}

Wiersz akcji w trybie śledzenia zawiera przechwycenie strony: zrzut ekranu, drzewo dostępności i listę elementów, a w aplikacji natywnej także źródło strony. Każde przechwycenie kosztuje odczyty strony przez sterownik, więc każdy adapter wykonuje je tylko dla poleceń, które mogą zmienić stronę. Odczyty i oczekiwania (`getText`, `isDisplayed`, `waitForDisplayed`, …) oraz asercje nie wykonują przechwycenia. Ich wiersze nadal pojawiają się w śladzie i pokazują przechwycenie ostatniego polecenia, które je wykonało. Pierwsze śledzone polecenie każdego testu jest przechwytywane nawet wtedy, gdy jest odczytem, aby test rozpoczynający się od odczytu miał klatkę do pokazania. W interfejsie `describe`/`it` w Nightwatch dotyczy to pierwszego polecenia każdego modułu.

Selenium, Nightwatch i Python przechwytują każde inne polecenie, w tym takie, które mogą nawigować, choć nie ma ich na liście dozwolonych (`executeScript`, `actions`, `submitForm` w Nightwatch). Wykonują też dodatkowe przechwycenie na końcu testu, gdy po ostatnim przechwyceniu następują odczyty. Dzięki temu odczyty po kliknięciu, które powoduje nawigację, pokazują stronę, do której prowadziło kliknięcie.

### Oczekiwania {#waits}

Oczekiwanie napisane w teście to jeden wiersz, nazwany według tego, na co czekało:

- `Element.waitForExist` z jego selektorem dla oczekiwania na lokator elementu,
- `Element.waitForDisplayed` dla oczekiwania na widoczność elementu,
- `Browser.waitForFunction` dla oczekiwania na dowolny inny warunek.

Wiersz pojawia się, gdy tylko oczekiwanie się rozpocznie, i jest aktualizowany po jego zakończeniu. Dzięki temu dashboard na żywo pokazuje długie oczekiwanie jako trwające, zamiast wyświetlać je dopiero po zakończeniu. Oczekiwanie, które przekroczy limit czasu, jest nieudanym wierszem zawierającym limit czasu: na liście Actions, na karcie Errors i w śladzie.

Polecenia wydane przez warunek oczekiwania są zagnieżdżone pod jego wierszem, po jednym wierszu na odrębne wywołanie, a nie na każde odpytanie. Dotyczy to zarówno dashboardu na żywo, jak i odtwarzacza śladów. Domyślnie są zwinięte i rozwijają się same, gdy oczekiwanie się nie powiodło lub zawiera zaznaczony wiersz. Strzałka obok oczekiwania jest osobnym przyciskiem, więc można do niej dotrzeć klawiaturą (`Enter` lub `Space` rozwija lub zwija), a `Enter` na wierszu nadal zaznacza oczekiwanie. Oczekiwanie rozpoczęte wewnątrz warunku innego oczekiwania jest zagnieżdżone pod tym oczekiwaniem.

Polecenie pod oczekiwaniem, które nie powiodło się, zanim oczekiwanie zakończyło się sukcesem, nie jest błędem. Przykładem jest `getText` na elemencie, który pojawia się chwilę później. To odpytanie, które oczekiwanie ponowiło, więc:

- jest wyświetlane neutralnie, z błędem w podpowiedzi,
- nie rozwija oczekiwania,
- jest pomijane na karcie Errors, w kopiowanych błędach i w błędach śladu.

Pod oczekiwaniem, które przekroczyło limit czasu, te same polecenia zachowują swoje błędy, ponieważ to ostatnie odpytanie wyjaśnia przekroczenie limitu.

Co pokazuje każdy adapter:

| Adapter | Oczekiwania | Zagnieżdżone pod oczekiwaniem |
|---|---|---|
| WebdriverIO | `waitUntil` i rodzina `waitFor*` | Polecenia wydane przez warunek `waitUntil` oraz odpytania oczekiwania na element (np. `isExisting`). |
| Nightwatch | `waitUntil` i rodzina `waitForElement*` | Polecenia wydane przez warunek `waitUntil`. Wiersz `waitForElement*` nie ma dzieci: Nightwatch odpytuje o element przez własny transport, którego wtyczka nie widzi. |
| Selenium (JavaScript) | `driver.wait(...)`. `until.elementLocated` to `waitForElementLocated` (`Element.waitForExist`) na jego lokatorze, `until.elementIsVisible` to `waitForElementVisible` (`Element.waitForDisplayed`), a każdy inny warunek to `wait` (`Browser.waitForFunction`), opisany opisem warunku. | Polecenia wydane przez warunek. Odpytania `findElement(s)` oczekiwania na element są zagnieżdżone w dashboardzie na żywo, ale pomijane w śladzie, jak każde wyszukiwanie lokatora. |
| Selenium (Python) | `WebDriverWait(...).until(...)` i `until_not(...)`. `EC.presence_of_element_located` to `waitForElementLocated` (`Element.waitForExist`), `EC.visibility_of_element_located` to `waitForElementVisible` (`Element.waitForDisplayed`), a każdy inny warunek, w tym każde `until_not`, to `wait` (`Browser.waitForFunction`), opisany warunkiem (warunek z `expected_conditions` jego nazwą i argumentami). | Jak w JavaScript. |

## Format wyjściowy — `traceFormat` {#output-format--traceformat}

```ts
{
  mode: 'trace',
  traceFormat: 'zip' | 'ndjson-directory'  // domyślnie: 'zip'
}
```

- **`zip`** (domyślnie): pojedyncze archiwum w `test-results/trace-<sessionId>.zip`.
- **`ndjson-directory`**: te same pliki rozpakowane do `test-results/trace-<sessionId>/`. Oszczędza krok rozpakowywania skryptom i agentom, które chcą bezpośrednio przeszukiwać (grep) lub strumieniować NDJSON.

Plik `zip` otwiera się w oficjalnym [odtwarzaczu `show-trace`](/docs/devtools/trace-player) lub w [hostowanym odtwarzaczu](/docs/devtools/trace-player#hosted-player) pod adresem trace.webdriver.io. Ślad `ndjson-directory` otwiera się w innych zgodnych przeglądarkach śladów. Aby otworzyć go w `show-trace`, najpierw go spakuj.

## Granularność śledzenia — `traceGranularity` {#trace-granularity--tracegranularity}

Ile artefaktów śledzenia tworzy przebieg:

```ts
{
  mode: 'trace',
  traceGranularity: 'session' | 'spec' | 'test' // domyślnie: 'session'
}
```

| Wartość | Wynik |
|---|---|
| `session` (domyślnie) | Jeden ślad na worker/sesję: `test-results/trace-<sessionId>.zip`. |
| `spec` | Jeden ślad na plik spec, w `test-results/trace-<spec>-<hash>-<sessionId8>.zip`. Mniejszy i łatwiejszy w nawigacji. |
| `test` | Jeden ślad **na test**, każdy we własnym folderze: `test-results/<spec>-<title>-<browser>[-retry<N>]/trace.zip`. |

Przy granularności `test` nazwa folderu składa się z:

- nazwy bazowej pliku spec,
- sluga tytułu testu,
- przeglądarki,
- sufiksu `-retry<N>` przy ponownych próbach.

Na przykład `test-results/login_e2e-logs-in-chrome/trace.zip`, a pierwsza ponowna próba w `test-results/login_e2e-logs-in-chrome-retry1/trace.zip`. Ślady dla poszczególnych testów są najłatwiejsze w nawigacji i najlepiej łączą się z polityką retencji, dzięki której zapisywane są tylko interesujące Cię ślady.

Otwórz cały przebieg naraz poleceniem `npx show-trace test-results/`. Odtwarzacz wyświetla każdy test z jego wynikiem, najpierw nieudane (zobacz [Otwieranie całego przebiegu](/docs/devtools/trace-player#opening-a-whole-run)).

## Retencja — `tracePolicy` {#retention--tracepolicy}

Domyślnie zachowywany jest każdy ślad (`'on'`). Aby zachować tylko interesujące, co sprawdza się najlepiej z `traceGranularity: 'test'`:

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure' // domyślnie: 'on'
}
```

| Polityka | Zachowuje ślad, gdy… |
|---|---|
| `'on'` (domyślnie) | Zawsze: każdy ślad jest zapisywany. |
| `'retain-on-failure'` | **Ostatnia** próba testu zakończyła się niepowodzeniem. Sekwencja niepowodzenie-potem-sukces kończy się stanem `passed`, więc ślad *nie* jest zachowywany. Nie przechowujesz niestabilnego testu, który ostatecznie przeszedł. |
| `'retain-on-first-failure'` | **Próba 0** zakończyła się niepowodzeniem, niezależnie od tego, czy późniejsza ponowna próba się powiodła. |
| `'on-first-retry'` | Test był ponawiany co najmniej raz (istnieje próba 1). |
| `'on-all-retries'` | Istnieje dowolna ponowiona próba (próba ≥ 1). |
| `'retain-on-failure-and-retries'` | Ostatnia próba zakończyła się niepowodzeniem **lub** test był ponawiany. |

Niezachowany wycinek zostaje odrzucony i nigdy nie jest zapisywany na dysk. Polityki uwzględniające ponowienia opierają się na **rejestrze wyników** poszczególnych prób, który adapter prowadzi dla każdego stabilnego między ponowieniami identyfikatora testu. Dzięki temu `retain-on-failure` i `retain-on-first-failure` oceniają właściwą próbę.

Jeśli runner nie udostępnia informacji o poszczególnych próbach, każda polityka poza `retain-on-failure` degraduje się do `retain-on-failure`. Przebieg bez zaobserwowanych wyników (np. zwykły samodzielny skrypt) działa w trybie **otwartym** i zachowuje ślad, zamiast ryzykować utratę takiego, którego potrzebujesz.

> Retencja uwzględniająca ponowienia jest zweryfikowana end-to-end dla **WebdriverIO** (mocha / cucumber) i **Selenium** (mocha). W **Nightwatch** `retain-on-failure` działa, ale pozostałe polityki uwzględniające ponowienia degradują się do niej, ponieważ `--retries` w Nightwatch ponownie uruchamia przypadek testowy wewnętrznie, bez ponownego wywoływania hooków dla testu. Międzyprocesowe `specFileRetries` w WDIO również wykracza poza rejestr (prowadzony per worker). Szczegóły znajdziesz na [stronie adaptera Nightwatch](/docs/devtools/nightwatch#trace-mode).

## Gęsta taśma filmowa — `filmstrip` {#dense-filmstrip--filmstrip}

**Domyślnie** ślad rejestruje **gęsty, ciągły** screencast, dzięki czemu odtwarzacz przewija płynnie, zamiast przeskakiwać między klatkami. Gęste klatki znajdują się obok klatek poszczególnych akcji (które zawierają migawki DOM). Ustaw `filmstrip: false`, aby rejestrować tylko jedną klatkę na akcję. Powstaje wtedy mniejszy ślad bez ciągłego rejestratora:

```ts
{
  mode: 'trace',
  filmstrip: false // rezygnacja: jedna klatka na akcję (domyślnie true)
}
```

- Gęste klatki są dodawane **obok** klatek poszczególnych akcji (które zawierają migawki DOM), więc żadne dane DOM nie są tracone. Gdy gęste klatki są obecne, zastępują rzadką taśmę klatek akcji przy przewijaniu.
- Klatki są przerzedzane podczas eksportu (co najmniej 100 ms odstępu) i adresowane treścią, więc identyczne klatki (np. statyczne oczekiwanie) łączą się w jeden zasób. Bufor sesji na żywo jest ograniczony przez `screencast.maxBufferFrames` (domyślnie 2000).
- Nagrywanie korzysta z rejestratora screencastu: push CDP w Chrome/Chromium, odpytywanie zrzutami ekranu w pozostałych przeglądarkach. W przeglądarkach innych niż Chrome odpytywanie wysyła wiele poleceń `takeScreenshot`. Połącz to z opcją wyciszania kroków w swoim reporterze (zobacz [Integracja z Allure](/docs/devtools/allure)).
- Rejestrator odpytujący pomija takt, gdy polecenie lub przechwycenie akcji zajmuje sterownik, więc jego odpytania nie ustawiają się w kolejce przed testem. Gdy najnowsza klatka ma już trzy interwały, odpytuje mimo to. Najdłuższa przerwa wynosi więc około trzech interwałów plus jeden zrzut ekranu, ale nigdy nie następuje to w trakcie kliknięcia, pisania czy przechwytywania. Zrzut ekranu każdego przechwycenia akcji jest zachowywany jako klatka.
- Adapter Pythona nie ma rejestratora odpytującego. Bez screencastu push (aplikacja natywna, Safari, Firefox) jego taśma filmowa powstaje z:
  - zrzutów ekranu przechwyconych poleceń,
  - klatki dla każdego polecenia wydanego przez `WebDriverWait`, które zwraca wynik,
  - klatki dla każdego innego odczytu, najwyżej co 200 ms,
  - przechwycenia na końcu testu jako ostatniej klatki.

`filmstrip` jest dostępne we wszystkich trzech adapterach (WebdriverIO / Selenium / Nightwatch).

## Arkusze stylów i czcionki: `traceResources` {#stylesheets-and-fonts-traceresources}

Domyślnie ślad przechowuje arkusze stylów i czcionki używane przez jego strony. Odtwarzacz odtwarza stronę z ich użyciem z archiwum, zamiast ładować je z testowanej witryny. Odtworzona strona renderuje się więc tak samo po zmianach w witrynie, a także dla osoby, która nie ma dostępu do witryny. Obrazy nadal są ładowane z witryny.

```ts
{
  mode: 'trace',
  traceResources: 'none' // 'styles' (domyślnie) | 'none'
}
```

- **`'styles'`** (domyślnie) przechowuje arkusze stylów i czcionki, do których odwołują się strony każdego archiwum. Każdy zasób jest zapisywany raz według skrótu treści, z limitem 1 MiB na zasób i 8 MiB na archiwum. Zasób przekraczający limit jest odtwarzany z witryny.
- **`'none'`** nic nie przechowuje, a odtworzona strona ładuje arkusze stylów i czcionki z witryny w trakcie działania.

Kolektor strony odczytuje każdy zasób ponownie z pamięci podręcznej HTTP przeglądarki. Zasoby z innych domen odczytuje tylko wtedy, gdy witryna zezwala na CORS. Arkusz stylów z tej samej domeny, którego nie da się ponownie odczytać, jest zastępowany jego sparsowanymi regułami. Ślad pomija te odczyty w wierszach sieciowych. Tryb na żywo niczego ponownie nie odczytuje.

Adapter Pythona również je przechowuje. Możesz to wyłączyć na kilka sposobów:

- `--devtools-trace-resources none`,
- kluczem ini `devtools_trace_resources = none`,
- `DEVTOOLS_TRACE_RESOURCES=none`,
- `enable(trace_resources="none")`.

Wymaga to backendu co najmniej tak nowego jak przypięta wersja adaptera. Starszy backend niczego nie przechowuje.

Czego to nie obejmuje:

- Obrazy, multimedia oraz arkusze stylów i czcionki z hostów śledzących są zawsze odtwarzane z witryny. Dotyczy to także wszystkiego, co przekracza limity rozmiaru, oraz arkuszy stylów z innych domen, których serwer nie wysyła nagłówków CORS.
- Odczyty kolektora odbywają się w testowanej stronie, więc strona je widzi. Pojawiają się w jej własnym `PerformanceObserver` i buforze Resource Timing, więc skrypt monitorowania rzeczywistych użytkowników może je zgłaszać. Service worker odpowiada na nie jak na każde inne żądanie fetch.
- Odczyt z innej domeny, który serwer odrzuca ze względu na CORS, powoduje zarejestrowanie błędu CORS w konsoli strony, co ślad zapisuje.
- Wiersz sieciowy jest usuwany tylko wtedy, gdy na pewno jest odczytem. Wiersz bez czasu rozpoczęcia nadanego przez przeglądarkę lub oznaczony przez przeglądarkę jako ładowanie arkusza stylów lub czcionki pozostaje. Odczyt może więc czasem pojawić się jako drugi wiersz.
- Aplikacja natywna nie ma dokumentu, więc nic nie jest przechowywane.

## Zrzut ekranu i wideo dla testu — `screenshot` / `video` {#per-test-screenshot--video--screenshot--video}

Przy `traceGranularity: 'test'` każdy test może dodatkowo utworzyć samodzielny zrzut ekranu i/lub wycinek wideo, na wzór znanej ergonomii zrzutów ekranu i wideo przy niepowodzeniu:

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  screenshot: 'only-on-failure', // 'off' (domyślnie) | 'on' | 'only-on-failure'
  video: 'retain-on-failure'     // 'off' (domyślnie) | dowolna wartość tracePolicy
}
```

| Opcja | Wartości | Działanie |
|---|---|---|
| `screenshot` | `'off'` (domyślnie) · `'on'` · `'only-on-failure'` | `'on'` wykonuje zrzut po każdym teście, `'only-on-failure'` tylko po nieudanym teście. PNG. |
| `video` | `'off'` (domyślnie) · dowolna wartość `tracePolicy` | Nagrywa screencast w sposób ciągły i zachowuje wycinek każdego testu według tej samej semantyki retencji co `tracePolicy`. WebM. Kodowanie wymaga `ffmpeg` w `PATH`. Ustawienie wartości innej niż `off` samo uruchamia rejestrator, więc nie potrzebujesz dodatkowo `filmstrip` ani `screencast.enabled`. |

Obie opcje działają tylko w trybie śledzenia z `traceGranularity: 'test'` (zakres pojedynczego testu, do którego są dołączane). Przy grubszej granularności nic nie robią.

- **WebdriverIO**: `screenshot` / `video` to opcje usługi. Są dołączane bezpośrednio do Allure, gdy obecny jest `@wdio/allure-reporter`.
- **Selenium**: te same opcje w jego `DevToolsOptions`. Są dołączane bezpośrednio do Allure przez `allure-js-commons`, gdy aktywny jest adapter runnera Allure.
- **Nightwatch**: **tylko tworzenie plików**. Pliki są zapisywane w katalogu wyjściowym śladu (i wymieniane w manifeście), ale nie są dołączane bezpośrednio do Allure, ponieważ Nightwatch nie ma API do dołączania na żywo w Allure. Zobacz [Ograniczenia trybu śledzenia](/docs/devtools/limitations).

> `screencast.enabled` to osobne, ciągłe nagrywanie `.webm` w **trybie na żywo** i w trybie śledzenia jest ignorowane. W trybie śledzenia użyj `filmstrip` (gęste klatki w śladzie) lub `video` dla poszczególnych testów. Pola strojenia screencastu (`quality`, `maxWidth`, `pollIntervalMs`, …) nadal dotyczą rejestratora, który jest uruchomiony.

## Manifest artefaktów — `emitArtifactsManifest` {#artifacts-manifest--emitartifactsmanifest}

Zapisuje plik `devtools-artifacts-<sessionId>.json` obok śladu. To ogólny indeks, z którego reportery i CI korzystają, aby wykryć utworzone artefakty (każdy ślad, zrzut ekranu i wideo oraz stan każdego testu):

```ts
{
  mode: 'trace',
  emitArtifactsManifest: true // domyślnie wyłączone; włącza się automatycznie po wykryciu Allure
}
```

- **Domyślnie wyłączone.** **Włącza się automatycznie** po wykryciu reportera Allure: `@wdio/allure-reporter` w konfiguracji WebdriverIO lub aktywnego środowiska `allure-js-commons` w Selenium.
- **Nightwatch wymaga jawnego włączenia.** Nie ma sygnału Allure na żywo do automatycznego wykrycia (`nightwatch-allure` działa po fakcie), więc nigdy nie włącza się automatycznie. Ustaw tę opcję jawnie, jeśli chcesz mieć manifest.

Manifest ma format w wersji 2 (`manifestVersion: 2`).

- Ścieżki artefaktów są względne wobec katalogu manifestu, więc katalog można przenieść. Ścieżka na innym dysku Windows pozostaje bezwzględna.
- Próba, która przesądziła o wyniku testu, ma `final: true`.
- `specFile` w katalogu roboczym przebiegu jest zapisywany względnie wobec niego. Plik spoza tego katalogu pozostaje w postaci zgłoszonej przez adapter, więc nadal może być bezwzględny.
- Bez `TRACEPARENT` każda próba danego testu współdzieli identyfikator śladu wyprowadzony z `DEVTOOLS_RUN_ID` i uid testu.

Opis poszczególnych pól: [`artifacts-manifest.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/artifacts-manifest.ts).

## Asercje — `captureAssertions` {#assertions--captureassertions}

Asercje pojawiają się w śladzie jako pełnoprawne wiersze akcji. Opcja jest domyślnie włączona; ustaw `captureAssertions: false`, aby zrezygnować.

- **`node:assert`**: przechwytywane we wszystkich trzech adapterach JavaScript jako wiersze `assert.<method>`. Adapter Pythona w ten sam sposób przechwytuje własną instrukcję `assert` Pythona. Zobacz kartę Python w [Selenium → Asercje](/docs/devtools/selenium#assertions).
- **`expect` w WebdriverIO**: matchery `expect(...)` (`expect($el).toHaveText(...)`, `toBeExisting()`, …), zarówno udane, *jak i* nieudane, pojawiają się jako wiersze `expect.<matcher>`. Zawierają oczekiwaną wartość, lokalizację źródłową elementu i migawkę. Wewnętrzne polecenia odpytujące matchera są tłumione, więc widoczna jest tylko asercja.
  - `expect` na zwykłej wartości (`expect(text).toContain('x')`) uruchamia matcher dołączony z Jest, który nie wywołuje żadnego hooka asercji WebdriverIO. Nadal jest to wiersz `expect.<matcher>`, udany lub nieudany, umieszczony w miejscu wywołania `expect`. Nieudany zawiera komunikat matchera.
  - Dotyczy to globalnego `expect` oraz `import { expect } from '@wdio/globals'`.
  - `expect` w warunku `waitUntil` jest zagnieżdżone pod wierszem oczekiwania jako jeden wiersz, który każde odpytanie zastępuje.
  - Matcher elementu lub przeglądarki z własnymi opcjami, np. `toHaveText('x', { wait: 0 })`, również nie wywołuje hooka w expect-webdriverio do wersji 8.1.0 włącznie. Mimo to zostaje scalony z wykonanym przez siebie odczytem jako jeden wiersz `expect.<matcher>`.
- **`browser.assert.*` / `browser.verify.*` w Nightwatch**: natywne asercje pojawiają się jako wiersze `assert.<m>` / `verify.<m>`.

Udane asercje wyświetlają się na zielono, a nieudane na czerwono z komunikatem błędu.

Wiersz asercji wskazuje element, którego dotyczy, więc jego zaznaczenie obrysowuje ten element w migawce. Wywołanie `node:assert` (lub `assert` w Pythonie) przyjmuje wartości, a nie elementy. Jego element pochodzi więc z miejsca, w którym odczytano sprawdzaną wartość:

- `assert.equal(await heading.getText(), 'Secure Area')` wskazuje selektor `heading`.
- To samo dotyczy wartości z dowolnego innego odczytu elementu, w tym `getHTML` i `getComputedRole`.
- Liczy się tylko odczyt wykonany wcześniej w tym samym teście (lub scenariuszu Cucumber).
- Wartość odczytana ze strony, a nie z elementu, na przykład tytuł lub URL, nie wskazuje żadnego elementu, nawet gdy tekst jakiegoś elementu jest taki sam. `assert.notEqual(await browser.getTitle(), 'Secure Area')` niczego nie obrysowuje.

`browser.getTitle()` w WebdriverIO to osobny wiersz `Page.getTitle`, a `expect(browser).toHaveTitle(...)` zostaje scalone z tym odczytem jako jeden wiersz `expect.toHaveTitle`.

## Pomiar kosztu przechwytywania {#measuring-capture-cost}

Przebieg w trybie śledzenia jest wolniejszy niż na żywo, ponieważ przy każdej przechwyconej akcji adapter odczytuje stronę przez sterownik: URL, tytuł, drzewo dostępności, listę elementów i zrzut ekranu. Aplikacja natywna nie ma żadnych odczytów strony. Jej przechwycenie to zrzut ekranu plus źródło strony, z którego budowane są lista elementów i drzewo dostępności. Źródło strony stanowi kosztowniejszą połowę: około połowy przechwycenia na Androidzie i większość na iOS. Ustaw `DEVTOOLS_CAPTURE_TIMING=1` w przebiegu w trybie śledzenia, aby zobaczyć, na co idzie ten czas:

```sh
DEVTOOLS_CAPTURE_TIMING=1 npx wdio run wdio.conf.ts
```

Po zapisaniu śladu przebieg wypisuje na stderr tabelę z liczbą, sumą, medianą, p95 i maksimum dla każdego odczytu. Tabela pokazuje też, ile czasu rzeczywistego przebiegu zajęło przechwytywanie. Surowe rekordy, po jednym wierszu na przechwycenie, są dopisywane do `capture-timing-<pid>.ndjson` obok śladu (jeden plik na proces workera). Każdy rekord podaje polecenie i to, co wywołało przechwycenie:

- `action` dla polecenia użytkownika,
- `wait-poll` dla polecenia wydanego przez oczekiwanie,
- `matcher-poll` dla przechwycenia wykonanego podczas odpytywania matchera `expect` w WebdriverIO,
- `final` dla przechwycenia wyniku ostatniej akcji w WebdriverIO.

- Adaptery JavaScript wysyłają wszystkie odczyty przechwycenia naraz, a sterownik obsługuje je po kolei. Czas odczytu od wysłania do rozstrzygnięcia obejmuje więc oczekiwanie za wcześniejszymi odczytami. Kolumny `svc` odejmują to oczekiwanie i podają własny koszt odczytu. `process` to krok w procesie, który zamienia odczyty w migawkę, a `capture` to całe przechwycenie.
- Bez screencastu CDP (Safari, Appium) rejestrator [`filmstrip`](#dense-filmstrip--filmstrip) odpytuje o zrzut ekranu co 200 ms i współdzieli sterownik z przechwyceniami. Ostatni wiersz `filmstrip recorder:` podaje:
  - liczbę wykonanych zrzutów ekranu i ich czas od wysłania do rozstrzygnięcia,
  - pominięte takty i ich powód (`driver busy`: polecenie lub przechwycenie zajmowało sterownik; `fresh frame`: zrzut ekranu przechwycenia wykonany mniej niż jeden interwał wcześniej już jest klatką; `shot in flight`: poprzedni zrzut ekranu jeszcze nie odpowiedział),
  - ile zrzutów ekranu z przechwyceń akcji zachował jako klatki.

  Tryb push CDP nie wykonuje zrzutów ekranu i nie wypisuje tego wiersza.
- Adapter Pythona odczytuje jedną rzecz naraz i mierzy czas zrzutu ekranu oraz dwóch odczytów strony, w tym samym formacie rekordów. Mierzy tylko polecenia, które wykonują przechwycenie. W aplikacji natywnej odczytuje zrzut ekranu i źródło strony, a klatka wyłącznie z taśmy filmowej nie jest mierzona.

Zmienna służy tylko do pomiaru: nic nie jest przechwytywane inaczej, a gdy nie jest ustawiona, nic nie jest mierzone ani zapisywane. Działa tak samo w każdym adapterze.

## Testy mobilne {#mobile-testing}

Sesje Appium są przechwytywane w trybie na żywo i w trybie śledzenia. Rozróżnia je **nazwa przeglądarki** w capabilities, a nie urządzenie:

- **Mobilna sieć** (Chrome na Androidzie, Safari na iOS): ten sam potok migawek oparty na DOM co na desktopie.
- **Aplikacja natywna** (bez `browserName`): skrypty DOM wstrzykiwane do strony są wyłączone, a drzewo XML Appium zasila serializer migawek.
- **Aplikacja hybrydowa**: tylko WebdriverIO podąża za sesją do jej webview. Pozostałe adaptery decydują na podstawie początkowych capabilities.

`context-options` śladu zapisuje platformę, model i wersję systemu, aby przeglądarka poprawnie opisywała klatki. Uruchom przykłady poleceniem `pnpm demo:wdio:mobile` (a także `:selenium:mobile`, `:nightwatch:mobile`, `:python:mobile`). Pełne informacje znajdziesz w **[Testach mobilnych](/docs/devtools/mobile)**.

## Przeglądanie artefaktu {#viewing-the-artifact}

Otwórz ślad w oficjalnym **[Odtwarzaczu śladów](/docs/devtools/trace-player)**, czyli interfejsie WebdriverIO DevTools w dedykowanym trybie odtwarzacza tylko do odczytu:

```sh
show-trace trace-<sessionId>.zip          # plik bin w PATH po instalacji
npx show-trace trace-<sessionId>.zip      # lub przez npx
npx show-trace test-results/              # każdy zip w folderze, wyświetlany według testu
```

Odtwarzacz oferuje:

- podróż w czasie po DOM,
- kartę A11y i nakładkę wybierania lokatora,
- kartę Transcript z funkcją Copy-for-LLM,
- karty Errors / Console / Network / Source w panelu,
- przewijaną oś czasu.

Ten sam przenośny plik `.zip` otwiera się również w innych samodzielnych przeglądarkach śladów oraz we wbudowanej przeglądarce raportu Allure. Pełny przewodnik, funkcje i skróty klawiszowe znajdziesz na stronie **[Odtwarzacz śladów](/docs/devtools/trace-player)**.

Aby otworzyć ślad bez instalowania czegokolwiek lub udostępnić do niego link, użyj [hostowanego odtwarzacza](/docs/devtools/trace-player#hosted-player) pod adresem [trace.webdriver.io](https://trace.webdriver.io):

- parsuje plik zip w karcie przeglądarki i niczego nie przesyła,
- otwiera zip z adresu URL za pomocą `?trace=<url>`,
- [link](/docs/devtools/trace-player#links) może wskazywać akcję i kartę do otwarcia.

## Lokatory na karcie A11y {#locators-in-the-a11y-tab}

Plik bin `show-trace` dostarczany przez każdy adapter otwiera to samo archiwum w odtwarzaczu DevTools, który dodatkowo udostępnia **kartę A11y**. Zawiera ona drzewo dostępności przechwycone dla każdej akcji, a kliknięcie wiersza kopiuje lokator tego elementu.

Lokatory są zapisywane w dialekcie runnera, który nagrał ślad, więc można je wkleić bezpośrednio do frameworka, który go utworzył:

- Element identyfikowany wyłącznie tekstem to `a*=Logout` w WebdriverIO.
- W Selenium to `//a[contains(., "Logout")]`, z podpisem wywołania, które go rozwiązuje: `By.xpath()`.
- Nightwatch preferuje natywny lokator CSS, taki jak `button[type="submit"]`, ponieważ jako jedyny runner odczytuje goły ciąg selektora z domyślną strategią CSS. Do XPath (z podpisem `useXpath()` / `locateStrategy: 'xpath'`) przechodzi tylko wtedy, gdy nie istnieje unikalny lokator CSS.
- Każdy inny lokator to przenośny CSS.

Na potrzeby LLM i agentów odczytuj bezpośrednio `transcript.md`. To zwięzła reprezentacja akcji w Markdown z selektorami i wartościami.

## Dowiedz się więcej {#learn-more}

- **[Odtwarzacz śladów](/docs/devtools/trace-player)**: pełny przewodnik po odtwarzaczu `show-trace`, funkcje i skróty klawiszowe.
- **[Integracja z Allure](/docs/devtools/allure)**: jak artefakty śladów, zrzutów ekranu i wideo są dołączane do raportu Allure.
- **[Obsługa wielu frameworków](/docs/devtools/cross-framework)**: macierz możliwości poszczególnych adapterów (WebdriverIO / Selenium / Nightwatch).
- **[Ograniczenia trybu śledzenia](/docs/devtools/limitations)**: co tryb śledzenia pomija i znane luki poszczególnych adapterów.
- **[Dokumentacja konfiguracji](/docs/devtools/reference)**: wszystkie opcje w jednym miejscu.