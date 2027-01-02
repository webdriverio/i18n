---
id: devtools
title: DevTools
description: "Wizualizuj, kontroluj i analizuj przebiegi testów w przeglądarkowym interfejsie do debugowania, który działa z WebdriverIO, Nightwatch.js i Selenium WebDriver."
---

DevTools pomaga ustalić, dlaczego test end-to-end kończy się niepowodzeniem. Podczas wykonywania testów pokazuje zrzut ekranu, stronę, żądania sieciowe i dane wyjściowe konsoli dla każdego kroku w panelu na żywo, a w przypadku błędów w CI zachowuje te same informacje w plikach śladu, które można odtworzyć. Działa z **WebdriverIO**, **Nightwatch.js**, **Selenium WebDriver** (z dowolnym runnerem) oraz **Python Selenium**, zarówno w przeglądarkach, jak i w aplikacjach Appium.

## Co oferuje {#what-it-provides}

- **Selektywne ponowne uruchamianie testów** - Kliknij dowolny przypadek testowy lub zestaw testów, aby natychmiast wykonać go ponownie ([szczegóły](/docs/devtools/wdio/interactive-test-rerunning))
- **Zachowaj i uruchom ponownie (porównanie)** - Zapisz migawkę nieudanego testu, uruchom go ponownie i porównaj oba przebiegi obok siebie, wyrównane według poleceń ([szczegóły](/docs/devtools/wdio/preserve-and-rerun))
- **Debugowanie wizualne** - Oglądaj podgląd przeglądarki na żywo z automatycznymi zrzutami ekranu po każdym poleceniu
- **Śledzenie wykonania** - Przeglądaj szczegółowe logi poleceń ze znacznikami czasu i wynikami
- **Monitorowanie sieci i konsoli** - Analizuj wywołania API i logi JavaScript ([sieć](/docs/devtools/wdio/network-logs) · [konsola](/docs/devtools/wdio/console-logs))
- **Nawigacja do kodu** - Przechodź bezpośrednio do plików źródłowych testów dzięki TestLens ([szczegóły](/docs/devtools/wdio/testlens))
- **Nagrywanie sesji** - Ciągłe nagranie wideo `.webm` przeglądarki dla każdej sesji ([szczegóły](/docs/devtools/wdio/screencast))
- **Urządzenia mobilne** - Sesje Appium (przeglądarka mobilna, aplikacje natywne i hybrydowe) w trybie na żywo i w trybie śledzenia ([szczegóły](/docs/devtools/mobile))
- **Tryb śledzenia** - Bezinterfejsowa ścieżka przechwytywania, tworząca przenośny artefakt `trace.zip` do odtwarzania offline lub wykorzystania przez agentów ([szczegóły](/docs/devtools/wdio/trace-mode))

## Jak to działa {#how-it-works}

1. Uruchom testy w zwykły sposób
2. DevTools automatycznie otwiera okno przeglądarki pod adresem `http://localhost:3000`
3. Interfejs pokazuje w czasie rzeczywistym hierarchię testów, podgląd przeglądarki, oś czasu poleceń i logi
4. Po zakończeniu testów kliknij dowolny test, aby uruchomić go ponownie; ponowne uruchomienie odbywa się w nowym procesie testowym, a jego wyniki są przesyłane do tego samego okna panelu

## Wybierz swój framework {#choose-your-framework}

- **[WebdriverIO](/docs/devtools/wdio)**: `@wdio/devtools-service` debuguje testy WebdriverIO uruchamiane z Mocha, Jasmine lub Cucumber, w przeglądarkach i aplikacjach Appium.
- **[Nightwatch](/docs/devtools/nightwatch)**: `@wdio/nightwatch-devtools` debuguje testy Nightwatch.js w przeglądarkach i aplikacjach Appium, bez żadnych zmian w testach.
- **[Selenium](/docs/devtools/selenium)**: `@wdio/selenium-devtools` debuguje testy Selenium WebDriver w JavaScript uruchamiane z Mocha, Jest, Cucumber lub jako zwykły skrypt.
- **[Python Selenium](/docs/devtools/selenium)**: `selenium-devtools-py` debuguje testy Python Selenium uruchamiane z pytest lub jako zwykły skrypt (zobacz zakładki Python).

Aby otworzyć plik śladu, uruchom `show-trace`. Jest on dostarczany z każdym adapterem oraz z `@wdio/devtools-backend`, czyli serwerem obsługującym panel ([Trace Player](/docs/devtools/trace-player)).

## Debugowanie nieudanego testu {#debug-a-failing-test}

Przewodniki krok po kroku, jak ustalić, dlaczego test kończy się niepowodzeniem — na Twoim komputerze, jako test niestabilny (flaky) lub tylko w CI: [WebdriverIO](/docs/devtools/debug-webdriverio-tests), [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript i Python) oraz [Nightwatch](/docs/devtools/debug-nightwatch-tests).