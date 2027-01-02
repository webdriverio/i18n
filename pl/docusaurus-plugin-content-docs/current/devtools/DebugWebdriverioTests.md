---
id: debug-webdriverio-tests
title: Debugowanie testów WebdriverIO
description: "Dowiedz się, dlaczego test WebdriverIO kończy się niepowodzeniem, na Twoim komputerze lub tylko w CI, odtwarzając stronę, zrzut ekranu, żądania sieciowe i wyjście konsoli z każdego kroku za pomocą DevTools."
---

Nieudany test WebdriverIO mówi Ci, które polecenie lub asercja zawiodły, ale nie pokazuje, jak wyglądała strona, które żądanie się nie powiodło ani co w tym momencie wypisała konsola przeglądarki. [WebdriverIO DevTools](/docs/devtools) rejestruje to wszystko dla każdego polecenia. Użyj **trybu na żywo** (live mode), aby obserwować nieudany test, sprawdzać każdy krok i uruchamiać go ponownie na swoim komputerze, oraz **trybu śledzenia** (trace mode), aby zachować w CI plik do odtworzenia dla każdego niepowodzenia. Działa z Mocha, Jasmine i Cucumber, w przeglądarkach desktopowych i mobilnych oraz w aplikacjach Appium. Aplikacja natywna nie ma strony ani konsoli przeglądarki, więc w takim przypadku DevTools rejestruje zamiast tego zrzut ekranu i drzewo elementów dla każdego kroku; zobacz [Testowanie mobilne](/docs/devtools/mobile).

## Konfiguracja DevTools {#set-up-devtools}

Zainstaluj usługę:

```sh
npm install @wdio/devtools-service --save-dev
```

Dodaj ją do swojej konfiguracji:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: ['devtools'],
}
```

Usługa wymaga Node.js 22.23.4+, 24.22.1+ lub 26.15.1+ oraz sesji przeglądarki z WebDriver BiDi (Chrome 114+, Firefox 130+), którą WebdriverIO włącza automatycznie. Wszystkie opcje znajdziesz na stronie [WebdriverIO DevTools](/docs/devtools/wdio).

## Debugowanie nieudanego testu na Twoim komputerze {#debug-a-failing-test-on-your-machine}

Uruchom specyfikację, która kończy się niepowodzeniem:

```sh
npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts
```

Panel DevTools otwiera się w nowym oknie przeglądarki i zapełnia się w trakcie działania testu. Po zakończeniu przebiegu:

1. Wybierz nieudany test na pasku bocznym. Lista **Actions** pokazuje jego polecenia w kolejności wykonania, a to, które zawiodło, jest oznaczone.
2. Wybierz polecenie. Panel przeglądarki pokazuje stronę w stanie po wykonaniu tego polecenia, dzięki czemu możesz sprawdzić, czy oczekiwany element był obecny, ukryty lub zasłonięty.
3. Użyj dolnych zakładek, aby znaleźć przyczynę:

| Chcesz wiedzieć | Sprawdź |
| --- | --- |
| Błąd i linię, która go spowodowała | **Errors**, a następnie **Source**, aby zobaczyć kod testu |
| Z jakimi argumentami wywołano wybrane polecenie i co zwróciło | **Log** |
| Czy wywołanie API się nie powiodło lub zwróciło coś nieoczekiwanego | **Network**, a następnie wybierz żądanie, aby zobaczyć jego nagłówki, status i czasy |
| Czy aplikacja zalogowała błąd lub rzuciła wyjątek | **Console** |

4. Popraw test lub aplikację, a następnie kliknij ▶ w wierszu testu, aby ponownie uruchomić tylko ten test. Ponowne uruchomienie startuje nowy proces testowy, więc wykonuje Twój zmieniony kod, a wyniki są przesyłane do tego samego okna.

Aby zamiast tego zatrzymać się w określonym miejscu testu i wypróbowywać polecenia ręcznie, użyj [`browser.debug()`](/docs/debugging#the-debug-command).

## Debugowanie testu, który przechodzi lokalnie, ale nie w CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

W CI nie ma ekranu, na którym można by otworzyć panel, więc zamiast tego nagraj ślad (trace). Przełącz się na tryb śledzenia tylko w CI i zachowuj wyłącznie testy, które się nie powiodły:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
            : {}
        ]
    ]
}
```

Na końcu działania każdego workera usługa wypisuje ścieżkę każdego zachowanego śladu:

```text
DevTools trace saved to /path/to/project/test-results/login_e2e-logs-in-chrome/trace.zip
```

Ślady są zapisywane w folderze `test-results/` obok Twojej konfiguracji WebdriverIO lub wewnątrz `outputDir`, jeśli go ustawisz. Test zakończony powodzeniem niczego nie zapisuje, więc udany przebieg nie pozostawia nic do przesłania. Prześlij folder jako artefakt builda. W GitHub Actions:

```yaml title=".github/workflows/test.yml"
      - name: Run tests
        run: npx wdio run wdio.conf.ts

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

Aby otworzyć ślady, pobierz artefakt, rozpakuj go i uruchom:

```sh
npx show-trace test-results/
```

[Odtwarzacz śladów](/docs/devtools/trace-player) wyświetla listę wszystkich testów wraz z ich wynikiem, zaczynając od niepowodzeń. Ma te same zakładki co panel, a dodatkowo podróż w czasie po DOM, zakładkę **A11y** do kopiowania działającego selektora oraz przewijaną taśmę klatek (filmstrip) z przebiegu. Aby otworzyć ślad bez instalowania czegokolwiek, upuść folder na [trace.webdriver.io](https://trace.webdriver.io); plik jest odczytywany w karcie Twojej przeglądarki i nigdzie nie jest przesyłany.

Ślady domyślnie maskują pola haseł oraz nagłówki `Authorization`, `Cookie` i `Set-Cookie`. Zanim udostępnisz ślad, dodaj opcję [`secrets`](/docs/devtools/dashboard#secret-redaction) dla innych wartości, takich jak tokeny API.

## Debugowanie niestabilnego testu {#debug-a-flaky-test}

Niestabilny (flaky) test kończy się niepowodzeniem w jednym przebiegu, a w następnym przechodzi. Porównaj oba przebiegi, zamiast czytać dwa logi obok siebie.

Na swoim komputerze najedź kursorem na wiersz nieudanego testu i kliknij ikonę robaka z przyciskiem odtwarzania obok ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) zachowuje nieudany przebieg, ponownie uruchamia test i otwiera zakładkę **Compare** z oboma przebiegami zestawionymi polecenie po poleceniu. Pierwsze polecenie, w którym się różnią, jest wyróżnione wraz z oczekiwanymi i otrzymanymi wartościami asercji.

W CI ponawiaj nieudane testy jeden raz i zmień politykę z poprzedniej sekcji tak, aby zachowywała również każdy test, który wymagał ponowienia:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    mochaOpts: {
        retries: 1
    },
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
            : {}
        ]
    ]
}
```

Każda próba zapisuje własny folder, na przykład `test-results/login_e2e-logs-in-chrome/trace.zip` dla pierwszej próby i `test-results/login_e2e-logs-in-chrome-retry1/trace.zip` dla ponowienia, dzięki czemu możesz otworzyć nieudaną próbę obok tej, która się powiodła. Ponowienia ustawione za pomocą `specFileRetries` działają w nowym workerze i nie są śledzone jako ponowienia; używaj mechanizmu ponowień samego frameworka (`mochaOpts.retries` lub `cucumberOpts.retry`). Pozostałe polityki są opisane w sekcji [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy).

## Przekazanie niepowodzenia agentowi programistycznemu {#hand-a-failure-to-a-coding-agent}

Każdy ślad zawiera plik `transcript.md` — podsumowanie w formacie Markdown poleceń testu wraz z ich selektorami, wartościami i błędami. Wskaż swojemu agentowi folder nieudanego testu i poproś, aby najpierw przeczytał `transcript.md`, albo kliknij **Copy** w zakładce **Transcript** odtwarzacza, aby wkleić transkrypt i błędy do czatu. Ustaw `traceFormat: 'ndjson-directory'`, aby zapisać ślad jako zwykłe pliki, które agent może odczytać bez rozpakowywania. Resztę tej konfiguracji opisuje strona [AI Agents](/docs/ai-agents).

## Rozwiązywanie problemów {#troubleshooting}

**`test-results/` jest pusty po przebiegu zakończonym niepowodzeniem.** Sprawdź, czy zadanie działa z ustawioną zmienną `CI`, tak aby powyższa konfiguracja wybrała tryb śledzenia, i poszukaj w wyjściu linii `DevTools trace saved to`. Przy `tracePolicy: 'retain-on-failure'` test, który się nie powiódł, a następnie przeszedł przy ponowieniu, liczy się jako zaliczony i nie jest zachowywany; użyj `'retain-on-failure-and-retries'`, aby go zachować.

**Zakładka Network jest pusta dla aplikacji natywnej.** Aplikacja natywna nie ma strony, z której można by odczytać żądania, a Appium nie udostępnia WebDriver BiDi. Przechwyć ruch aplikacji za pomocą wtyczki appium-interceptor, która działa na Androidzie z Appium 3, zgodnie z opisem w sekcji [Native app network](/docs/devtools/mobile#native-app-network). W przypadku sesji Appium ustaw także `'wdio:enforceWebDriverClassic': true` w bloku capabilities.

## Kolejne kroki {#next-steps}

- [Trace Mode](/docs/devtools/wdio/trace-mode): wszystkie opcje śledzenia, w tym szczegółowość, przechowywanie, zrzuty ekranu i wideo.
- [Trace Player](/docs/devtools/trace-player): zakładki odtwarzacza, skróty klawiszowe i linki do udostępniania.
- [Testowanie mobilne](/docs/devtools/mobile): debugowanie testów Appium na Androidzie i iOS.
- [Integracja z Allure](/docs/devtools/allure): dołączanie śladów do raportu Allure.
- [Debugowanie](/docs/debugging): `browser.debug()`, punkty przerwania w IDE i profilowanie.