---
id: preserve-and-rerun
title: Preserve & Rerun (porównanie)
description: "Zachowaj migawkę nieudanego uruchomienia i uruchom test ponownie jednym kliknięciem dzięki Preserve & Rerun, a następnie porównaj oba uruchomienia, aby sprawdzić, co się zmieniło."
---

Gdy test kończy się niepowodzeniem, typowy cykl debugowania wygląda tak: uruchom go ponownie, a potem porównaj dwie ściany logów, żeby ustalić, co się zmieniło. Preserve & Rerun sprowadza to do jednego kliknięcia. **Wykonuje migawkę nieudanego uruchomienia i ponownie uruchamia test w jednej akcji**, a następnie pokazuje oba uruchomienia obok siebie w widoku **Compare**, wyrównane polecenie po poleceniu. Dzięki temu dokładnie widzisz, gdzie się rozeszły, bez ponownego czytania czegokolwiek.

To najszybszy sposób diagnozowania niestabilnego testu: polecenie, które zachowało się inaczej w udanym i nieudanym uruchomieniu, zostaje wyróżnione, razem z asercją, która zawiodła.

Funkcja jest dostępna w każdym adapterze: **WebdriverIO**, **[Selenium WebDriver](/docs/devtools/selenium)** (JavaScript i Python) oraz **[Nightwatch.js](/docs/devtools/nightwatch)**. Filtr ponownego uruchomienia zależy od frameworka (WebdriverIO `--spec` plus grep, Selenium `--grep` / `--testNamePattern`, Nightwatch `DEVTOOLS_RERUN_LABEL`, identyfikatory węzłów pytest). Dashboard jest identyczny.

## Demo {#demo}

![Preserve & Rerun Demo](/img/devtools/preserve-rerun.gif)

## Jak to działa {#how-it-works}

1. Uruchom testy jak zwykle. Gdy test zakończy się w stanie **failed**, najedź kursorem na jego wiersz na pasku bocznym.
2. Obok zwykłego przycisku ponownego uruchomienia ▶ pojawi się ikona bug-play (🐞▶). Jest widoczna tylko w wierszach nieudanych testów i zestawów, wszędzie tam, gdzie zwykłe ponowne uruchomienie jest już obsługiwane (np. scenariusze Cucumber w wierszu scenariusza, testy Mocha/Jasmine w wierszu testu lub zestawu).
3. Kliknij ją. DevTools zapisuje migawkę nieudanego uruchomienia, a następnie ponownie uruchamia tylko ten test z odpowiedziami sieciowymi zarejestrowanymi podczas nieudanego uruchomienia (zobacz [Odtwórz zarejestrowaną sieć lub uruchom ponownie na żywo](#replay-the-recorded-network-or-rerun-live)).
4. Otwiera się karta **Compare** z oboma uruchomieniami wyrównanymi według poleceń. Punkt rozbieżności i błąd asercji (**Expected vs Received**) są wyraźnie wskazane.

## Odtwórz zarejestrowaną sieć lub uruchom ponownie na żywo {#replay-the-recorded-network-or-rerun-live}

Preserve & Rerun uruchamia ponownie błąd dokładnie tak, jak wystąpił: z odpowiedziami sieciowymi zarejestrowanymi w nieudanym uruchomieniu. Gdy w Compare wybierzesz **Rerun live**, Preserve & Rerun dla tego testu również będzie uruchamiać go na żywo, dopóki ponownie nie wybierzesz **Replay network**. Karta **Compare** pozwala następnie uruchamiać test ponownie względem tego samego punktu odniesienia, dowolną liczbę razy, na dwa sposoby:

- **Replay network** uruchamia test ponownie, odpowiadając na każde wywołanie `fetch` / `XMLHttpRequest` z nagrania punktu odniesienia zamiast z serwera. Wywołanie jest dopasowywane według metody i adresu URL oraz według tego, ile razy test już je wykonał, więc trzecie wywołanie endpointu otrzymuje trzecią zarejestrowaną odpowiedź. Liczenie zaczyna się wraz ze startem testu, więc żądania wykonane podczas konfiguracji sesji i w hookach `before` pozostają nietknięte. W Firefoksie odtwarzane są również ładowania stron i wysyłki formularzy.
- **Rerun live** uruchamia test ponownie z prawdziwym serwerem.

Compare wyróżnia przycisk, z którego pochodzi ostatnie uruchomienie. Uruchom oba warianty i interpretuj je razem:

| Rerun live | Replay network | Co to oznacza |
|---|---|---|
| przechodzi | nie przechodzi | Przyczyną błędu były dane, które serwer wtedy wysłał, a odtworzenie reprodukuje go na żądanie |
| nie przechodzi | przechodzi | To nie dane: sprawdź timing, kolejność lub aplikację |
| przechodzi | przechodzi | Wyścig czasowy, którego zarejestrowane dane nie odtwarzają |
| nie przechodzi | nie przechodzi | Test nie jest niestabilny: zepsuty jest test lub aplikacja |

Compare interpretuje tę parę za Ciebie: gdy zakończą się zarówno ostatnie uruchomienie odtworzone, jak i ostatnie uruchomienie na żywo, interpretacja pojawia się pod **Latest run**, na przykład „Failed when replayed, passed live: the recorded data caused it.” Po zakończeniu tylko jednego z nich wskazuje, które ponowne uruchomienie wypróbować jako następne. Liczą się tylko ponowne uruchomienia rozpoczęte z dashboardu: uruchomienie rozpoczęte z terminala niczego nie rejestruje, podobnie jak ponowne uruchomienie rozpoczęte, gdy ten test wciąż działa.

W odtworzonym uruchomieniu sekcja sieci w Compare oznacza każde żądanie obsłużone z nagrania jako **replayed**, a szczegóły żądania na karcie Network informują, że zostało ono obsłużone z nagrania punktu odniesienia. Żądanie bez oznaczenia dotarło do serwera. Nightwatch oznacza je tylko z opcją `bidi: true`, ponieważ bez niej jego wiersze sieciowe nie pochodzą z WebDriver BiDi.

Odtwarzanie wymaga WebDriver BiDi, które zapewniają Chrome, Edge i Firefox. W Chrome i Edge ładowania stron, skrypty i obrazy zawsze docierają do serwera: ChromeDriver nie może odpowiedzieć na wstrzymane ładowanie strony, gdy czeka na nie kliknięcie lub inne polecenie WebDriver. Jeśli punkt odniesienia nie zarejestrował niczego, co ta przeglądarka może obsłużyć (strona renderowana po stronie serwera w Chrome albo sesja Safari lub Appium), Preserve & Rerun uruchamia test ponownie na żywo, a **Replay network** go nie uruchamia — komunikat w dashboardzie wyjaśnia dlaczego. Przeglądarka ponownego uruchomienia bez BiDi zapisuje ostrzeżenie w logach i przepuszcza swoje żądania do serwera.

## Kluczowe funkcje {#key-features}

- **Migawka + ponowne uruchomienie jednym kliknięciem** – zachowaj nieudane uruchomienie i wykonaj je ponownie z zarejestrowaną siecią w jednej akcji, bez zmian w kodzie i bez restartu całego zestawu.
- **Wyrównanie polecenie po poleceniu** – oba uruchomienia są wyświetlane obok siebie i wyrównane według poleceń, więc różnice od razu rzucają się w oczy.
- **Wyróżniony punkt awarii** – przenosi Cię bezpośrednio do polecenia, w którym uruchomienia się rozeszły.
- **Różnica asercji** – pokazuje asercję, która zawiodła, z wartościami Expected vs Received obok siebie.
- **Różnice w sieci** – pod poleceniami Compare wyświetla żądania z obu uruchomień i oznacza każde, którego kolejność, status, treść odpowiedzi lub obecność różni się między nimi; przy włączonej opcji **Differences only** pokazuje tylko te żądania. Przy każdym żądaniu widać polecenie, przed którym się zakończyło, więc odpowiedź, która w jednym uruchomieniu nadeszła przed kliknięciem, a w drugim po nim, jest oznaczona jako `order`; kliknij jej pozycję, aby otworzyć to polecenie. Żądania są dopasowywane według metody, ścieżki i liczby wywołań, więc zmieniające się hosty, porty i query stringi nie są liczone jako różnice. Każde żądanie pokazuje swój host, a żądania do innych witryn niż strona (reklamy, analityka, fonty) są zwinięte w sekcji **Other sites** z własnym licznikiem, ponieważ różnią się przy każdym uruchomieniu.
- **Kolejność odpowiedzi** – `fetch` lub XHR, na które w jednym uruchomieniu odpowiedziano przed innym żądaniem, a w drugim po nim, jest oznaczone jako `answer order`, a komórka każdego uruchomienia pokazuje jego miejsce wśród odpowiedzi tego uruchomienia („answered 1st”, „answered 2nd”). Test, który nie przechodzi przy tych samych odpowiedziach nadchodzących w innej kolejności, ujawnia tu wyścig: na przykład powitanie wyrenderowane, zanim nadeszła odpowiedź z potrzebnym mu użytkownikiem. Żądania do innych witryn oraz żądania zakończone błędem są pomijane. Odtworzenie bez zarejestrowanej kolejności odpowiada na każde zarejestrowane żądanie, gdy tylko strona o nie poprosi, więc obsłużone przez nie żądania nie mają ani oznaczenia, ani pozycji; jego żądania na żywo są nadal porównywane.
- **Treści odpowiedzi obok siebie** – kliknij żądanie, aby otworzyć treści odpowiedzi z obu uruchomień obok siebie, z oznaczonymi różniącymi się liniami. JSON jest formatowany z jednym polem w linii, a każda wartość pozostaje taka, jaką wysłał serwer.
- **Odpowiedź stojąca za błędem** – gdy zachowane uruchomienie zakończyło się błędem na otrzymanej wartości, np. `Received string: "playa"`, odpowiedź zawierająca tę wartość jest oznaczona jako `has "playa"` i wyświetlana jako pierwsza, nawet przy włączonej opcji **Differences only**, a pasujące linie są obramowane. Wartość liczy się tylko jako samodzielna, więc `100` nie zostanie znalezione w `1000`.
- **Osobne okno** – otwórz porównanie w osobnym oknie z motywem, aby mieć więcej miejsca.
- **Analiza niestabilnych testów** – zobacz, które polecenie różniło się między udanym a nieudanym uruchomieniem, bez ponownego czytania logów.
- **Odtworzenie lub uruchomienie na żywo** – uruchom test ponownie względem tego samego punktu odniesienia z zarejestrowanymi lub rzeczywistymi odpowiedziami API, aby odróżnić przyczynę związaną z danymi od przyczyny związanej z timingiem lub kodem.

## Ograniczenia {#limitations}

- **Replay** obsługuje tylko wywołania, które strona wykonała przez `fetch` lub `XMLHttpRequest` (a w Firefoksie także ładowania stron, których HTML został zarejestrowany). Samo przekierowanie nie jest odtwarzane; odtwarzane jest żądanie, do którego prowadzi.
- **Kolejność sieci i rozbieżność zegarów**: pozycja żądania jest wyznaczana na podstawie zegara przeglądarki, a pozycja polecenia na podstawie zegara test runnera. Na zdalnym gridzie o różniących się zegarach żądanie może trafić po złej stronie polecenia i pokazać różnicę `order`, która w rzeczywistości nie wystąpiła.
- **Cucumber**: ponowne uruchamianie pojedynczych kroków jest wyłączone, ponieważ filtr `--name` w Cucumberze wskazuje scenariusze, a nie poszczególne kroki Gherkin. Preserve & Rerun na poziomie scenariusza nadal działa.

## Rejestrowanie kolejności zdarzeń strony {#recording-the-order-of-page-events}

Odtworzone uruchomienie odpowiada na każde żądanie treścią, którą miało ono w zachowanym uruchomieniu. Test, który nie przechodzi tylko wtedy, gdy te same odpowiedzi nadchodzą w innej kolejności (niestabilność związana z timingiem), nadal przechodziłby lub nie losowo, gdyby odtworzenie ignorowało tę kolejność. `recordOrder: true` ją rejestruje, a Replay network następnie ją powtarza.

Przy włączonej opcji każda strona numeruje docierające do niej z zewnątrz zdarzenia w kolejności, w jakiej je zaobserwowała:

- odpowiedź na `fetch` lub `XMLHttpRequest` albo jego niepowodzenie;
- callback `setTimeout` lub `setInterval` oraz klatkę animacji;
- kliknięcie, naciśnięcie klawisza, input, change lub wysłanie formularza wywołane przez przeglądarkę (zdarzenia tworzone samodzielnie przez skrypt strony są pomijane).

Każde polecenie testu również zostaje umieszczone w tej kolejności: przed jego wykonaniem adapter odczytuje pozycję strony, co kosztuje jedno wywołanie strony na polecenie. Każdy adapter to rejestruje: WebdriverIO, Selenium (JavaScript) i Nightwatch z `recordOrder: true`, a adapter Pythona z `record_order` (zobacz [Selenium](/docs/devtools/selenium)). Kolejność jest przechowywana razem z testem zachowanym przez Preserve & Rerun, a pliki trace zawierają ją jako `trace.order`. Przy wyłączonej opcji (domyślnie) nic nie jest rejestrowane i nie są wykonywane żadne dodatkowe wywołania.

### Odtwarzanie w zarejestrowanej kolejności {#replaying-in-the-recorded-order}

Gdy zachowane uruchomienie zarejestrowało swoją kolejność, Replay network odtwarza zarówno tę kolejność, jak i treści. Każda odpowiedź `fetch` lub `XMLHttpRequest`, timer i klatka animacji są wstrzymywane, a następnie zwalniane pojedynczo w kolejności, w jakiej zaobserwowała je strona zachowanego uruchomienia, przed poleceniem testu, które następowało po nich w tamtym uruchomieniu. Zegar strony przesuwa się tylko do zarejestrowanego czasu każdego zwolnionego zdarzenia, a `Math.random` otrzymuje ziarno. Błąd spowodowany kolejnością zdarzeń, np. nadejściem jednej odpowiedzi przed inną lub po kliknięciu, występuje wtedy przy każdym odtworzeniu.

To, czego odtworzenie nie może odwzorować (żądanie, którego strona nigdy nie wykonuje, timer, którego nigdy nie ustawia), jest pomijane i logowane, a o wyniku decydują własne asercje testu. Porządkowana jest tylko ramka najwyższego poziomu, a wstrzymany timer, którego odtworzenie nie zwolniło w ciągu 5 sekund od terminu, uruchamia się samodzielnie, więc czekający na niego skrypt nie może się zawiesić.

### Oznaczenia kolejności w Compare {#order-marks-in-compare}

Sekcja sieci w Compare oznacza żądanie jako `order`, gdy jego odpowiedź w jednym uruchomieniu nadeszła przed poleceniem, a w drugim po nim, oraz jako `answer order`, gdy w jednym uruchomieniu odpowiedziano na nie przed innym żądaniem, a w drugim po nim. Każde `fetch` lub XHR, na które odpowiedziano w obu uruchomieniach, pokazuje swoje miejsce wśród odpowiedzi danego uruchomienia („answered 1st”), na czerwono tam, gdzie się przesunęło. Z `recordOrder` linia pod werdyktem podaje również kolejność, w jakiej strona nieudanego uruchomienia zaobserwowała odpowiedzi, timery i dane wejściowe, na przykład „Failed run's page saw: answer /settings › timer › answer /user › click”, więc odtworzenie, które zachowało tę kolejność i w związku z tym zgadza się w każdym wierszu, nadal ją wymienia.

Odtworzenie bez zarejestrowanej kolejności odpowiada na każde zarejestrowane żądanie, gdy tylko strona o nie poprosi, więc obsłużone przez nie żądania nie mają ani oznaczenia, ani pozycji; jego żądania na żywo są nadal porównywane.

### Czy odtworzenie było zgodne z nagraniem {#whether-a-replay-followed-the-recording}

Każde odtworzenie sprawdza samo siebie względem nagrania, a interpretacja w Compare pod **Latest run** zaczyna się od wyniku. Nie ma osobnego trybu do wybrania.

- „Replay followed the recording: 4 recorded events released in order, the page matched at every check” oznacza, że odtworzenie odpowiadało zarejestrowanemu uruchomieniu, więc jego wynik (pozytywny lub negatywny) odzwierciedla punkt odniesienia.
- „Replay left the recording: ...” wskazuje pierwsze miejsce, w którym odtworzenie było niezgodne, a następnie nie podaje interpretacji, ponieważ taki wynik nie odzwierciedla punktu odniesienia. Takie miejsca to m.in. żądania, których odtworzenie nie mogło przechwycić (brak WebDriver BiDi), zarejestrowane zdarzenie, którego nie mogło zwolnić, zarejestrowane polecenie, przed którym test się zakończył, wywołanie zarejestrowanego adresu URL, które dotarło do serwera (nagranie nie ma dla niego odpowiedzi albo przeglądarka odrzuciła zarejestrowaną odpowiedź), lub strona wyglądająca inaczej niż zarejestrowana.
- Odtworzenie bez zarejestrowanej kolejności podaje, ile zarejestrowanych odpowiedzi obsłużyło.

WebdriverIO, Selenium (JavaScript) i Nightwatch porównują stronę z nagraniem, gdy uruchomienie zarejestrowało swoją kolejność. Adapter Pythona raportuje zdarzenia i wywołania, bez porównania strony.

### Żądania, których nie ma w nagraniu {#requests-the-recording-does-not-have}

`fetch` lub `XMLHttpRequest`, którego nie ma w nagraniu, nigdy nie dociera do serwera podczas odtwarzania. Strona odrzuca żądanie, którego metody i ścieżki zachowane uruchomienie nigdy nie wywołało, zanim zostanie ono wysłane — tak jak zrobiłby to błąd sieci — a wywołanie wykraczające poza liczbę wywołań danego adresu URL w nagraniu kończy się niepowodzeniem na etapie przechwycenia. Żądanie, którego adres URL zmienia się przy każdym uruchomieniu, np. przez parametr cache-busting lub sesji, nadal jest dopasowywane: gdy jego dokładny adres URL nie pasuje, otrzymuje kolejne zarejestrowane wywołanie o tej samej metodzie i ścieżce.

Wywołanie, na które zarejestrowane uruchomienie nigdy nie otrzymało odpowiedzi, np. long polling wciąż otwarty w chwili zakończenia, pozostaje w odtworzeniu otwarte do końca uruchomienia, kiedy zostaje zakończone niepowodzeniem, aby żadne nie przetrwało uruchomienia; odtworzenie nie liczy go ani jako obsłużonego, ani jako docierającego do serwera. Zarejestrowana odpowiedź bez treści (beacon 204) jest obsługiwana z nagrania.

Odtworzenie, które zablokowało żądania, nadal jest zgodne z nagraniem, a interpretacja w Compare dodaje informację o tym, co zostało zablokowane, na przykład „1 request the recording does not have was blocked (first: GET http://127.0.0.1:4570/extra)”. Ładowania stron, skrypty, arkusze stylów, fonty i obrazy nadal docierają do serwera, a chroniona jest tylko ramka najwyższego poziomu.