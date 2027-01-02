---
id: interactive-test-rerunning
title: Interaktywne ponowne uruchamianie i wizualizacja testów
description: "Obserwuj wykonywanie testów z podglądem przeglądarki na żywo i zrzutami ekranu po każdej komendzie, a następnie uruchamiaj ponownie pojedyncze testy lub zestawy z poziomu interfejsu DevTools."
---

Obserwuj wykonywanie testów w czasie rzeczywistym dzięki podglądowi przeglądarki na żywo i automatycznym zrzutom ekranu wykonywanym po każdej komendzie WebDriver. Interfejs wyświetla pełną wizualną oś czasu wykonania testu, pokazując dokładny stan przeglądarki na każdym etapie.

Po zakończeniu pierwszego uruchomienia testów kliknij dowolny przypadek testowy lub zestaw w interfejsie DevTools, aby natychmiast wykonać go ponownie. Eliminuje to konieczność ponownego uruchamiania całego test runnera lub modyfikowania kodu, znacznie przyspieszając cykle debugowania.

**Kluczowe funkcje:**
- **Wizualizacja w czasie rzeczywistym** - Automatyczne przechwytywanie zrzutu ekranu po każdej komendzie (click, toBeExisting itp.)
- **Podgląd przeglądarki na żywo** - Zobacz bieżący stan aplikacji podczas wykonywania testu
- **Oś czasu komend** - Przeglądaj szczegółowe logi ze znacznikami czasu dla każdej akcji
- **Interaktywne ponowne uruchamianie** - Kliknij dowolny test lub zestaw, aby natychmiast wykonać go ponownie
- **To samo okno dashboardu** - Ponowne uruchomienia są przesyłane do istniejącego okna dashboardu, bez otwierania nowych kart
- **Ponowne uruchomienia korzystają z tej samej przeglądarki** - Pierwsze ponowne uruchomienie pliku spec uruchamia przeglądarkę i pozostawia ją otwartą; każde kolejne ponowne uruchomienie tego pliku dołącza do niej, więc nie uruchamia launchera, drivera ani przeglądarki i wczytuje strony z pamięci podręcznej przeglądarki. Przeglądarka jest resetowana przed każdym takim ponownym uruchomieniem (dodatkowe okna są zamykane, ciasteczka usuwane, pamięć ostatniego originu czyszczona, a strona pozostaje na `about:blank`). Opcja „Uruchom wszystkie”, Cucumber, wiele capabilities i inne runnery uruchamiają nowy proces testowy tak jak wcześniej; wyłącz tę funkcję za pomocą `warmReruns: false`. Przycisk Stop kończy zachowaną sesję, a zamknięcie dashboardu kończy wszystkie. Driver obsługujący zachowaną sesję jest zatrzymywany razem z nią, jeśli uruchomił go WebdriverIO; driver, z którym łączy się Twoja konfiguracja (`port`, zdalny host lub ścieżka albo dane uwierzytelniające chmury), pozostaje uruchomiony. Ponowne uruchomienie, które zakończy się, zanim dotrze do zachowanej sesji, na przykład takie, w którym nie udało się wczytać zmodyfikowanej konfiguracji, kończy tę sesję, więc następne ponowne uruchomienie pliku startuje nową przeglądarkę. Podobnie dzieje się w przypadku ponownego uruchomienia przerwanego lub zakończonego awarią przed zakończeniem sprzątania, ponieważ sesja może nadal zawierać to, co przygotował ten przebieg
- **Przewijalna historia** - Przeglądaj dowolny moment wykonania testu
- **Tryb obserwowania** - Przy `wdio run wdio.conf.ts --watch` każdy przebieg po zmianie pliku spec raportuje do tego samego dashboardu: ponowne uruchomienie dołącza do sesji przeglądarki pozostawionej otwartej przez ostatni przebieg i jest wyświetlane jako nowy przebieg

## Demo {#demo}

### ▶️ Test Runner {#️-test-runner}
![Test Runner Demo](/img/devtools/test-runner.gif)

### 🛠️ Ponowne uruchamianie testów {#️-test-rerunner}
![Test Rerunner Demo](/img/devtools/test-rerunner.gif)

### 🛑 Zatrzymywanie Test Runnera {#-stop-test-runner}
![Stop Test Runner Demo](/img/devtools/stop-runner.gif)

### ⚡ Akcje, migawki i logi komend {#-actions-snapshot--command-logs}
![Actions, Snapshot & Command Logs Demo](/img/devtools/actions-command-logs.gif)