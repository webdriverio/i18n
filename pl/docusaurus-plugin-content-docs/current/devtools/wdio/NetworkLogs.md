---
id: network-logs
title: Logi sieciowe
description: "Sprawdzaj każde żądanie i odpowiedź HTTP przechwycone przez DevTools podczas testu, aby debugować wywołania API, dane (payloady) i wolne żądania."
---

Monitoruj i sprawdzaj całą aktywność sieciową podczas testów. DevTools przechwytuje każde żądanie i odpowiedź HTTP, zapewniając pełny wgląd w wywołania API, ładowanie zasobów i czasy sieciowe - tak jak narzędzia deweloperskie przeglądarki.

**Co jest przechwytywane:**
- **Szczegóły żądania** - URL, metoda, nagłówki, parametry zapytania, treść żądania
- **Dane odpowiedzi** - kod statusu, nagłówki odpowiedzi, treść odpowiedzi, czasy
- **Typy zasobów** - żądania XHR/Fetch, skrypty, arkusze stylów, obrazy i inne
- **Metryki wydajności** - czasy żądań, czas trwania i wykres kaskadowy (waterfall) sieci

Jest to nieocenione przy debugowaniu problemów z API, identyfikowaniu wolnych żądań, walidacji przesyłanych danych (payloadów) oraz zrozumieniu zachowania sieciowego aplikacji podczas testów.

## Żądania wciąż oczekujące {#requests-still-waiting}

Żądanie pojawia się na liście, gdy przeglądarka je wyśle, a jego wiersz zostaje uzupełniony, gdy nadejdzie odpowiedź. Żądanie, które wciąż oczekuje w chwili zakończenia testu, np. wolne API, na którym test przekroczył limit czasu, pozostaje na liście bez statusu, zarówno w panelu, jak i w ponownie otwartym śladzie (trace), dzięki czemu ślad pokazuje, że zostało wysłane. Żądanie, z którego przeglądarka zrezygnowała, jest oznaczone jako nieudane wraz z błędem, którego żądanie wciąż oczekujące nigdy nie ma.

W Nightwatch bez opcji `bidi` log wydajności Chrome wyświetla żądanie, gdy odczyt logu pokaże jego rozpoczęcie, i uzupełnia jego wiersz przy odczycie, który pokaże jego zakończenie. Tam, gdzie kartę wypełnia wyłącznie własny Resource Timing strony (zobacz poniżej), żądanie pojawia się dopiero po jego zakończeniu.

## Z WebDriver BiDi {#with-webdriver-bidi}

Sesje Chrome i Firefox raportują każde żądanie przez WebDriver BiDi, wraz z czasami, statusem i nagłówkami pochodzącymi od sterownika. BiDi nie raportuje treści, dlatego wywołanie `fetch` / `XMLHttpRequest` wykonane przez stronę jest dodatkowo rejestrowane przez patch wstrzykniętego kolektora, a jego wiersz BiDi zawiera treści żądania i odpowiedzi odczytane przez ten patch. Żądanie nadal jest wyświetlane tylko raz, w każdym adapterze. Przekierowane wywołanie jest dla strony jednym żądaniem, ale ma osobny wiersz dla każdego przeskoku: jego treść żądania znajduje się w wierszu, pod którym zostało wysłane (oraz w następnym, gdy przekierowanie wysyła je ponownie: 307 lub 308, albo 301 lub 302 dla wszystkiego poza `POST`), a treść odpowiedzi w wierszu strony, na której ostatecznie wylądowało.

Wiersz ładowania strony lub wysłania formularza zawiera również HTML, którym na nie odpowiedziano. Zdarzenia BiDi nigdy nie zawierają treści, dlatego każdy adapter rejestruje kolektor danych WebDriver BiDi przy podłączaniu (WebdriverIO ponownie po `reloadSession`) i odczytuje odpowiedź każdej strony z przeglądarki, do 10 MiB na stronę. Odczytywane są tylko strony HTML serwowane w UTF-8; przekierowanie, za którym podążyła przeglądarka, bezpośrednio otwarty plik PDF, skrypty, arkusze stylów i obrazy są wyświetlane bez zawartości. Przeglądarka lub klient bez kolektorów danych (WebdriverIO przed wersją 10) wyświetla ładowania stron tak jak wcześniej.

## Bez WebDriver BiDi {#without-webdriver-bidi}

Safari i każda sesja obsługiwana przez Appium (Safari na iOS, Chrome na Androidzie) nie udostępniają WebDriver BiDi, więc tam karta Network jest wypełniana przez samą stronę, za pomocą tego samego wstrzykniętego kolektora, który rejestruje DOM. Korzysta on z dwóch własnych źródeł strony:

- **Patch `fetch` / `XMLHttpRequest`**: każde wywołanie wykonane przez stronę zawiera metodę, nagłówki, status i treść.
- **Bufor Resource Timing**: każde ładowanie wykonane przez przeglądarkę (dokument, skrypty, style, obrazy, czcionki) wraz z fazami czasowymi i rozmiarem, a w Chromium również ze statusem. Bufor jest odczytywany przy instalacji kolektora, więc uwzględnione są także ładowania wykonane przed jego powstaniem.

Resource Timing nie widzi nagłówków ani treści, a w Safari nie raportuje statusu. Każdy taki wiersz informuje o tym w swojej karcie szczegółów, wiersz bez statusu jest kolorowany jako nieznany, a nie jako nieudany czy wciąż trwający, a kolumna metody pokazuje myślnik, gdy przeglądarka jej nie podaje. W śladzie wpis `trace.network` danego wiersza zawiera `_source: "resource-timing"` oraz przechwycony `_resourceType`, dzięki czemu ponownie otwarty ślad wyświetla ten sam wiersz. Żądanie zarejestrowane przez oba źródła jest wyświetlane tylko raz.

Gdy BiDi obsługuje sesję, co oznacza, że dostarczyło zdarzenie sieciowe, a nie jedynie zaakceptowało subskrypcję, wiersze Resource Timing są pomijane, aby każde żądanie było wyświetlane tylko raz. W Nightwatch log wydajności Chrome uzupełnia te wiersze na miejscu o dostępne w nim nagłówki i status.

Sesja aplikacji natywnej nie ma dokumentu, więc żadne z tych źródeł nie ma zastosowania. Jej ruch sieciowy można zamiast tego odczytać z wtyczki appium-interceptor, gdy sesja ustawia `appium:intercept: true` na serwerze Appium 3; zobacz [Ruch sieciowy aplikacji natywnej](/docs/devtools/mobile#native-app-network).

## Demo {#demo}

### 🌐 Logi sieciowe {#-network-logs}
![Network Logs](/img/devtools/network-logs.gif)