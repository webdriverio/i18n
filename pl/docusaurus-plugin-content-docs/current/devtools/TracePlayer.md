---
id: trace-player
title: Odtwarzacz śladów
description: "Otwieraj artefakty trybu śledzenia w odtwarzaczu show-trace lub w hostowanym odtwarzaczu pod adresem trace.webdriver.io, aby je odtwarzać i przeglądać, linkować do nich lub wczytywać je w innych przeglądarkach śladów."
---

Odtwarzacz `show-trace` otwiera każdy ślad wygenerowany w [Trybie śledzenia](/docs/devtools/wdio/trace-mode) bezpośrednio w interfejsie WebdriverIO DevTools — w dedykowanym trybie **odtwarzacza** tylko do odczytu, przeznaczonym do odtwarzania offline, przeglądu i porównywania przez agentów AI.

Ten sam odtwarzacz działa także jako strona internetowa pod adresem [trace.webdriver.io](https://trace.webdriver.io), bez konieczności instalowania czegokolwiek; zobacz [Hostowany odtwarzacz](#hosted-player).

## Demo {#demo}

![Trace Player Demo](/img/devtools/trace-player.gif)

## `show-trace` — własny odtwarzacz {#show-trace--the-first-party-player}

Otwórz ślad w interfejsie DevTools:

```sh
show-trace trace-<sessionId>.zip          # bin on PATH after install
npx show-trace trace-<sessionId>.zip      # or via npx
pnpm show-trace trace-<sessionId>.zip     # from the devtools monorepo
npx show-trace test-results/              # a folder of per-test zips opens as a list of tests
```

Plik wykonywalny `show-trace` jest dostarczany z każdym adapterem (`@wdio/devtools-service`, `@wdio/nightwatch-devtools`, `@wdio/selenium-devtools`), więc jest dostępny w każdym projekcie, który zainstaluje jeden z nich, bez dodatkowych zależności. Jest on także plikiem wykonywalnym samego `@wdio/devtools-backend`, dzięki czemu projekt bez adaptera JavaScript (na przykład projekt w Pythonie) może uruchomić `npx -p @wdio/devtools-backend show-trace <trace.zip>`. Uruchamia on ten sam interfejs DevTools w dedykowanym trybie **odtwarzacza** i otwiera go w przeglądarce:

- **Lista akcji** (po lewej) — przechwycone polecenia, wraz z zakładką **Metadata** obok. Oczekiwanie (wait) to jeden wiersz, pod którym zagnieżdżone są polecenia wydane przez jego warunek; jest zwinięty, chyba że oczekiwanie zakończyło się niepowodzeniem lub zawiera zaznaczony wiersz; zobacz [Oczekiwania](/docs/devtools/wdio/trace-mode#waits).
- **Panel przeglądarki** (pośrodku) — zrekonstruowana strona dla zaznaczonej akcji (zobacz [Podróż w czasie po DOM](#trace-player-features) poniżej). Gdy ślad zawiera filmstrip/wideo, przełącznik **Snapshot / Screencast** przełącza na nagrane wideo.
- **Pasek osi czasu** (u góry) — filmstrip z miniaturami umieszczonymi zgodnie z czasem rzeczywistym oraz pasek przewijania z przeciąganym wskaźnikiem odtwarzania. Kliknij miniaturę lub przeciągnij w dowolnym miejscu, aby przeskoczyć.
- **Pasek sterowania** — odtwarzanie/pauza, krok i prędkość.
- **Zakładki doku** (na dole) — **Source**, **Log**, **Console**, **Network**, **Errors** (każda z plakietką z liczbą elementów), a także dostępne tylko w odtwarzaczu zakładki **A11y** i **Transcript**. Kliknij wiersz w **Network**, aby zobaczyć szczegóły żądania (nagłówki, czasy, status).
- **Skróty klawiaturowe** — `Space` odtwarzanie/pauza, `←`/`→` przechodzenie między akcjami, `Home`/`End` skok do pierwszej/ostatniej, `,`/`.` zmiana prędkości, `/` fokus na filtrze, `?` pokazanie wszystkich skrótów.

> Akceptuje pliki `.zip` lub foldery, w których są one wyszukiwane; ślad `ndjson-directory` najpierw spakuj do zip albo otwórz go w innej zgodnej przeglądarce. Te same skróty działają w panelu na żywo (`←`/`→` przechodzą po liście poleceń, `?` wyświetla pomoc).

### Otwieranie całego przebiegu {#opening-a-whole-run}

Przy [`traceGranularity: 'test'`](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) każdy test zapisuje własny `trace.zip`, więc przebieg to folder takich plików. Przekaż `show-trace` folder lub kilka plików zip, a odtwarzacz wyświetli wszystkie ślady obok osi czasu: jeden wiersz na test wraz z jego wynikiem, najpierw niepowodzenia, a potem w kolejności uruchamiania. Wybranie wiersza odtwarza dany ślad bez przeładowania (`↑`/`↓` przechodzą między wierszami, `Enter` otwiera wiersz).

```sh
npx show-trace test-results/                     # every zip under the folder, subfolders included
npx show-trace a/trace.zip b/trace.zip           # several zips
```

- Każdy plik zip jest odczytywany raz, w miarę wypełniania listy, i przechowywany do momentu wybrania.
- Wszystko w folderze, co nie jest plikiem `.zip` (zrzuty ekranu, wideo, manifest artefaktów), jest pomijane. Plik zip, którego nie da się otworzyć, pozostaje na liście wraz z przyczyną, a pozostałe otwierają się normalnie.
- Plik zip nie zapisuje stanu testu, więc wynik jest odczytywany z samego śladu: **failed**, gdy jakaś akcja lub krok w nim zakończył się niepowodzeniem, **passed**, gdy zawiera akcje i żadna nie zakończyła się niepowodzeniem, **unknown**, gdy nie zawiera żadnych. Asercja, która nie zapisuje żadnego wiersza (API `expect` w Nightwatch lub `expect` importowany przez specyfikację z `@jest/globals` zamiast globalnego `expect` z jest), może sprawić, że test zakończy się niepowodzeniem, a jego ślad nadal będzie odczytany jako passed.
- Pojedynczy plik zip otwiera się dokładnie tak jak wcześniej, bez listy.

### Otwieranie śladu nagranego przez kogoś innego {#opening-a-trace-someone-else-recorded}

Odtwarzany ślad nie wykonuje żadnych skryptów. Strona zapisana w śladzie jest renderowana w odizolowanej ramce (sandbox), a jej skrypty, wbudowane procedury obsługi zdarzeń, `srcdoc` i adresy URL `javascript:` są usuwane przy każdej aktualizacji, zarówno w `show-trace`, jak i w panelu na żywo, więc ślad od kogoś innego można bezpiecznie otworzyć. Arkusze stylów i czcionki są odtwarzane ze śladu, jeśli zostały w nim zapisane (`traceResources`, domyślnie włączone); obrazy oraz arkusze stylów, których ślad nie zapisał, nadal są wczytywane z testowanej witryny.

Otwarcie śladu to nadal otwarcie nagrania danego przebiegu: zawiera ono wszystko, co przebieg wyświetlił lub wpisał (zobacz [Ograniczenia trybu śledzenia](/docs/devtools/limitations)).

### Funkcje odtwarzacza śladów {#trace-player-features}

Poza statycznym przechodzeniem klatka po klatce odtwarzacz rekonstruuje przebieg i powiązuje ze sobą jego elementy:

- **Podróż w czasie po DOM** — panel przeglądarki odtwarza przechwycony strumień mutacji DOM (oraz stan pól formularzy — `value` pól input, `checked` pól wyboru, w tym pola wyczyszczone z powrotem do pustych), aby odbudować *rzeczywisty* DOM w chwili zaznaczonej akcji, a nie tylko zrzut ekranu. Punkty bez przechwyconej klatki (asercje, statyczne oczekiwania) nadal pokazują prawdziwy stan strony.
- **Zapisane arkusze stylów i czcionki**: odtwarzana strona jest renderowana z arkuszami stylów i czcionkami użytymi w przebiegu, serwowanymi z archiwum, a nie z testowanej witryny, więc renderuje się tak samo po zmianach witryny oraz dla witryny, do której nie masz dostępu. Obrazy nadal są wczytywane z witryny. Zobacz [`traceResources`](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources).
- **Zakładka A11y + nakładka elementów („pick locator”)** — zakładka **A11y** pokazuje drzewo dostępności (role + nazwy dostępne) przechwycone dla zaznaczonego polecenia. Włącz nakładkę elementów w ramce przeglądarki, aby obrysować każdy element, z którym test wchodził w interakcję; **najedź** na ramkę, aby podświetlić jej wiersz w drzewie A11y, **kliknij**, aby skopiować odporny lokator. Lokatory są zapisywane w dialekcie runnera, który nagrał ślad: `a*=Logout` w WebdriverIO, `//a[contains(., "Logout")]` z podpisem `By.xpath()` w Selenium oraz zwykły CSS w Nightwatch z XPath jako rozwiązaniem zapasowym. W natywnej sesji Appium mają postać `android=new UiSelector()…` lub `-ios predicate string:…`. Powiązanie działa w obie strony — najechanie na wiersz drzewa podświetla element w migawce.
- **Zakładka Transcript + Copy-for-LLM** — zakładka **Transcript** renderuje plik `transcript.md` przebiegu (czytelne dla człowieka/LLM podsumowanie w kolejności wykonania). Przycisk **Copy** jednym kliknięciem łączy transkrypcję z błędami nieudanych poleceń w gotowy do wklejenia kontekst dla LLM.
- **Znaczniki wejścia na osi czasu** — każda akcja jest oznaczona na pasku przewijania według rodzaju: akcje klawiatury jako zielony pasek, akcje wskaźnika (które mają punkt trafienia) jako niebieska kropka, pozostałe jako zwykła kreska — dzięki temu rytm interakcji można odczytać na pierwszy rzut oka.
- **Zagnieżdżanie Cucumber** — przebiegi Cucumber są zagnieżdżane pod swoim scenariuszem w drzewie akcji. Głębokość zależy od adaptera (Selenium zagnieżdża Feature → Scenario → Step, WebdriverIO Scenario → Step, Nightwatch Feature → Scenario); zobacz [Obsługa wielu frameworków](/docs/devtools/cross-framework).
- **Przewijanie gęstego filmstripu** — przy włączonym [`filmstrip`](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) oś czasu zawiera gęste klatki, co zapewnia płynne przewijanie zamiast skoków o jedną klatkę na akcję.
- **Zapisane arkusze stylów i czcionki**: odtwarzana strona jest renderowana z arkuszami stylów i czcionkami użytymi w przebiegu, serwowanymi z archiwum, a nie z testowanej witryny, więc renderuje się tak samo po zmianach witryny, dla witryny, do której przeglądający nie ma dostępu, oraz ze strony `https` odtwarzającej witrynę `http`. Obrazy nadal są wczytywane z witryny. Opcja adaptera `traceResources` decyduje, co zapisuje ślad: `'styles'` (domyślnie) zapisuje arkusze stylów i czcionki, `'none'` nie zapisuje niczego.

## Hostowany odtwarzacz {#hosted-player}

[trace.webdriver.io](https://trace.webdriver.io) to ten sam odtwarzacz w formie strony internetowej, pozwalający otworzyć ślad bez instalowania czegokolwiek. Wybierz jeden lub kilka plików `.zip` przyciskiem Open albo upuść pliki zip lub folder z nimi na stronę; kilka plików zip otwiera się jako przebieg z listą testów, tak jak w `show-trace`. Okno wyboru plików w przeglądarce pozwala wybrać pliki albo foldery, nigdy jedno i drugie, więc folder lepiej upuścić, niż go wybierać.

- **Nic nie jest przesyłane.** Archiwum jest analizowane w karcie przeglądarki i nigdzie nie jest wysyłane, co ma znaczenie, ponieważ ślad zapisuje wszystko, co przebieg wyświetlił lub wpisał.
- **Tylko do odczytu.** Brak elementów sterowania uruchamianiem, tak jak w `show-trace`.
- **Niezaufane ślady można bezpiecznie otwierać.** Ślad od kogoś innego nie wykonuje żadnych skryptów: odtwarzana strona jest renderowana bez żadnych swoich skryptów, zarówno w hostowanym odtwarzaczu, jak i w `show-trace` oraz panelu na żywo.
- **Style pochodzą z archiwum.** Odtwarzana strona pobiera arkusze stylów i czcionki ze śladu, a obrazy wczytuje z testowanej witryny, tak jak w `show-trace`. Na stronie `https` przeglądarka blokuje obrazy `http` oraz każdy arkusz stylów, którego ślad nie zapisał, więc ślad witryny `http` zapisany z `traceResources: 'none'` może wyświetlić się bez stylów w hostowanym odtwarzaczu, a w pełni w `show-trace`.

### Otwieranie śladu z adresu URL {#opening-a-trace-from-a-url}

Dodaj `?trace=<url>`, aby pobrać plik zip i go otworzyć — dzięki temu zadanie CI lub zgłoszenie błędu może linkować bezpośrednio do śladu:

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip
```

- Adres URL musi używać `https` lub być ścieżką w tym samym originie co odtwarzacz.
- Jego host musi wysyłać nagłówek `Access-Control-Allow-Origin`, który dopuszcza odtwarzacz (`*` lub `https://trace.webdriver.io`). Bez niego przeglądarka odmawia pobrania, a odtwarzacz o tym informuje.
- Żądanie nie zawiera plików cookie, danych uwierzytelniających ani nagłówka referrer, więc prywatny artefakt wymaga adresu URL, który sam stanowi poświadczenie, np. linku z podpisem (pre-signed). Odtwarzacz nazywa pobrany plik wyłącznie na podstawie hosta i ścieżki, nigdy parametrów zapytania.
- Adres URL z własnymi parametrami zapytania, np. podpisany link, można wkleić bez zmian, gdy `trace` jest ostatnim parametrem: wszystko po `trace=` jest wtedy traktowane jako adres URL, łącznie z parametrami `&`. W każdym innym przypadku zakoduj go procentowo; zakodowany adres URL kończy się na pierwszym niezakodowanym `&`, więc po nim mogą następować inne parametry.
- Puste `trace=` jest odrzucane, podobnie jak plik zip większy niż 512 MB (jego otwarcie zajmuje w pamięci kilkukrotność jego rozmiaru) oraz treść, która nie zaczyna się jak plik zip. Jeśli host nie wyśle niczego przez 30 sekund, odtwarzacz rezygnuje.

Pobrany plik zip jest następnie analizowany w karcie tak jak wybrany plik i nigdzie nie jest wysyłany.

## Linki {#links}

Część adresu po `#` wskazuje pozycję w śladzie, zarówno w hostowanym odtwarzaczu, jak i w `show-trace`:

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip#action=call@12&tab=network
```

- `action=<callId>` otwiera ślad na danej akcji, według jej `callId` w pliku zip (`call@12`, stały przez cały czas istnienia pliku zip).
- `tab=<tab>` otwiera wskazaną dolną zakładkę: `source`, `log`, `console`, `network`, `errors`, `a11y` lub `transcript`.

Odtwarzacz aktualizuje adres w miarę wybierania akcji i zakładek, bez dodawania wpisów do historii, więc pasek adresu zawsze linkuje do tego, co oglądasz; skopiuj go, aby udostępnić ten widok. Link dotyczy śladu, z którym strona została otwarta, i ponownie za każdym razem, gdy samodzielnie edytujesz część po `#`. Ręczne otwarcie innego śladu czyści link oraz adres URL `?trace=`, ponieważ adres nie wskazuje już tego, co jest na ekranie. Akcja lub zakładka, której ślad nie zawiera, jest ignorowana. Gdy kilka śladów jest otwartych jako przebieg, link zawiera tylko zakładkę, ponieważ nie wskazuje żadnego wpisu przebiegu.

Otwarcie śladu zachowuje ostatnio otwartą dolną zakładkę zamiast przełączać na **Log**; parametr `tab=` w linku ma pierwszeństwo. Wybranie akcji wyświetla następnie jej szczegóły w **Log**.

## Inne przeglądarki śladów {#other-trace-viewers}

Ponieważ artefakt korzysta z przenośnego, standardowego formatu dyskowego przeglądarek śladów, ten sam plik `.zip` (lub katalog) otwiera się także w zgodnych **samodzielnych przeglądarkach śladów**, a — dzięki wspólnemu formatowi — również we **wbudowanej przeglądarce śladów raportu Allure** (Allure ≥ 2.35). Wyświetlają one:
- Oś czasu akcji wraz z czasami
- Zrzuty ekranu dla każdej akcji
- Migawki elementów
- Wykres kaskadowy sieci
- Zdarzenia konsoli

Na potrzeby LLM / agentów czytaj bezpośrednio `transcript.md` — to zwięzła reprezentacja akcji w Markdown wraz z selektorami i wartościami.

Potok śladów (mapowanie akcji, serializatory migawek, zapis NDJSON, zapis zip / katalogu) jest współdzielony między adapterami za pośrednictwem [`@wdio/devtools-trace`](https://github.com/webdriverio/devtools/tree/main/packages/trace), więc struktura artefaktu jest identyczna niezależnie od tego, który adapter go wygenerował — zobacz [Obsługa wielu frameworków](/docs/devtools/cross-framework).