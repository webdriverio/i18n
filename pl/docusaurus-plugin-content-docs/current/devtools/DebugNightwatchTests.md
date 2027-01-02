---
id: debug-nightwatch-tests
title: Debugowanie testów Nightwatch
description: "Debuguj testy Nightwatch.js bez ich modyfikowania, odtwarzając stronę, zrzut ekranu, żądania sieciowe i dane wyjściowe konsoli dla każdej komendy, na swojej maszynie i w CI."
---

Nieudany test Nightwatch mówi, która komenda lub asercja zawiodła, ale nie pokazuje, jak wyglądała strona, które żądanie się nie powiodło ani co w tym momencie wypisała konsola przeglądarki. [WebdriverIO DevTools](/docs/devtools) rejestruje to wszystko dla każdej komendy Nightwatch, wymagając jedynie jednego wpisu w konfiguracji Nightwatch i bez żadnych zmian w plikach testów. Użyj **trybu live**, aby obserwować nieudany test, analizować każdy krok i uruchamiać go ponownie na swojej maszynie, oraz **trybu trace**, aby zachowywać w CI plik z nieudanymi testami, który można odtworzyć. Działa z interfejsami `describe`/`it` i exports-object Nightwatch oraz z Cucumber, w przeglądarkach desktopowych i mobilnych oraz w aplikacjach Appium. Aplikacja natywna nie ma strony ani konsoli przeglądarki, więc DevTools rejestruje zamiast tego zrzut ekranu i drzewo elementów dla każdego kroku; zobacz [Testowanie mobilne](/docs/devtools/mobile).

## Konfiguracja DevTools {#set-up-devtools}

Zainstaluj adapter:

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

Dodaj go do swojej konfiguracji jako `globals`:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools()
    }
  }
}
```

`'goog:loggingPrefs'` pozwala adapterowi odczytywać żądania sieciowe z Chrome. `webSocketUrl: true` pozwala mu załadować rejestrator strony, zanim uruchomią się skrypty samej strony, dzięki czemu odtwarzana strona jest wierna tuż po nawigacji. Adapter wymaga Node.js 22.23.4+, 24.22.1+ lub 26.15.1+ oraz Nightwatch 3 lub nowszego. W przypadku Cucumber zarejestruj także jego hooki, jak pokazano na stronie [Nightwatch DevTools](/docs/devtools/nightwatch#cucumber--bdd).

Twoje testy pozostają bez zmian. To jest zwykły test Nightwatch:

```js title="tests/login.js"
describe('login', function () {
  it('logs in with valid credentials', function (browser) {
    browser
      .navigateTo('https://the-internet.herokuapp.com/login')
      .setValue('#username', 'tomsmith')
      .setValue('#password', 'SuperSecretPassword!')
      .click('button[type="submit"]')
      .assert.textContains('#flash', 'You logged into a secure area')
  })
})
```

## Debugowanie nieudanego testu na swojej maszynie {#debug-a-failing-test-on-your-machine}

Uruchom test, który kończy się niepowodzeniem:

```sh
npx nightwatch tests/login.js
```

Panel DevTools otwiera się w nowym oknie przeglądarki i wypełnia się w trakcie działania testu. Przebieg pozostaje otwarty po zakończeniu testów, abyś mógł przejrzeć wyniki; zamknij okno panelu, aby go zakończyć. Następnie:

1. Wybierz nieudany test na pasku bocznym. Lista **Actions** pokazuje jego komendy w kolejności wykonania, a ta, która zawiodła, jest oznaczona.
2. Wybierz komendę. Panel przeglądarki pokazuje stronę w stanie po wykonaniu tej komendy, więc możesz sprawdzić, czy oczekiwany element był obecny, ukryty lub zasłonięty.
3. Użyj dolnych zakładek, aby znaleźć przyczynę:

| Chcesz wiedzieć | Sprawdź |
| --- | --- |
| Jaki był błąd i która linia go zgłosiła | **Errors**, a następnie **Source**, aby zobaczyć kod testu |
| Z jakimi argumentami wywołano wybraną komendę i co zwróciła | **Log** |
| Czy wywołanie API się nie powiodło lub zwróciło coś nieoczekiwanego | **Network**, a następnie wybierz żądanie, aby zobaczyć jego nagłówki, status i czasy |
| Czy aplikacja zalogowała błąd lub rzuciła wyjątek | **Console** |

4. Popraw test lub aplikację, a następnie kliknij ▶ w wierszu testu, aby ponownie uruchomić tylko ten test. Ponowne uruchomienie startuje Nightwatch od nowa z Twoją konfiguracją, więc wykonuje zmieniony kod, i raportuje do tego samego okna.

Sprawdzenia `browser.assert` i `browser.verify`, w tym te z `.not`, są osobnymi wierszami zawierającymi wartości oczekiwane i rzeczywiste.

## Debugowanie testu, który przechodzi lokalnie, ale zawodzi w CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

CI nie ma ekranu, na którym można by otworzyć panel, więc zamiast tego zarejestruj trace. Przełącz się na tryb trace tylko w CI:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools(process.env.CI ? { mode: 'trace' } : {})
    }
  }
}
```

Zapisuje to jeden trace na sesję przeglądarki do folderu `test-results/` obok Twoich testów. W przypadku scenariuszy Cucumber i interfejsu exports-object możesz zapisywać jeden trace na test i zachowywać tylko nieudane:

```js
globals: nightwatchDevtools(process.env.CI
  ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
  : {})
```

W interfejsie `describe`/`it` Nightwatch sygnalizuje rozpoczęcie testu tylko raz na plik, więc trace na test obejmuje cały plik i jest nazwany od pierwszego testu. W takim przypadku pozostaw domyślny jeden trace na sesję.

Prześlij foldery jako artefakt builda. W GitHub Actions:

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

Aby otworzyć trace'y, pobierz artefakt, rozpakuj go i uruchom:

```sh
npx show-trace test-results/
```

[Odtwarzacz trace](/docs/devtools/trace-player) wyświetla listę wszystkich trace'ów wraz z ich wynikiem, zaczynając od niepowodzeń. Ma te same zakładki co panel, a dodatkowo podróż w czasie po DOM, zakładkę **A11y** i nakładkę elementów, które kopiują lokator CSS, który możesz wkleić do komendy Nightwatch, oraz przewijalny filmstrip przebiegu. Aby otworzyć trace bez instalowania czegokolwiek, upuść folder na [trace.webdriver.io](https://trace.webdriver.io); plik jest odczytywany w karcie Twojej przeglądarki i nigdzie nie jest przesyłany.

Trace'y domyślnie maskują pola haseł oraz nagłówki `Authorization`, `Cookie` i `Set-Cookie`. Przed udostępnieniem trace'a dodaj opcję [`secrets`](/docs/devtools/dashboard#secret-redaction) dla innych wartości, takich jak tokeny API.

## Debugowanie niestabilnego testu {#debug-a-flaky-test}

Niestabilny (flaky) test zawodzi w jednym przebiegu, a przechodzi w następnym. Porównaj oba przebiegi, zamiast czytać dwa logi obok siebie.

Na swojej maszynie najedź kursorem na wiersz nieudanego testu i kliknij ikonę robaka z przyciskiem odtwarzania obok ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) zachowuje nieudany przebieg, uruchamia test ponownie i otwiera zakładkę **Compare** z oboma przebiegami zestawionymi komenda po komendzie. Pierwsza komenda, w której się różnią, jest wyróżniona wraz z oczekiwaną i otrzymaną wartością asercji.

W CI opcja `--retries` Nightwatch ponownie uruchamia test w ramach tego samego przebiegu, nie informując o tym adaptera, więc trace nie może zostać zachowany tylko dlatego, że test wymagał ponowienia: test, który najpierw zawiódł, a potem przeszedł, liczy się jako zaliczony. Aby wyłapać niestabilność w CI, zachowuj wszystkie trace'y w przebiegach, w których jej szukasz: pomiń `tracePolicy`, aby tryb trace zachowywał wszystko, jak w pierwszej konfiguracji CI powyżej.

## Przekazanie błędu agentowi kodującemu {#hand-a-failure-to-a-coding-agent}

Każdy trace zawiera `transcript.md`, podsumowanie w formacie Markdown komend testu wraz z ich selektorami, wartościami i błędami. Wskaż agentowi trace nieudanego testu i poproś go, aby najpierw przeczytał `transcript.md`, lub kliknij **Copy** w zakładce **Transcript** odtwarzacza, aby wkleić transkrypt i błędy do czatu.

## Rozwiązywanie problemów {#troubleshooting}

**Zakładka Network jest pusta.** Dodaj `'goog:loggingPrefs': { performance: 'ALL' }` do `desiredCapabilities`, jak pokazano w konfiguracji. Aby otrzymywać komunikaty konsoli i żądania sieciowe na bieżąco, przekaż także `bidi: true` do `nightwatchDevtools()` wraz z `webSocketUrl: true` w capabilities.

**Log wyświetla `Could not find nightwatch config` i `test rerun will be unavailable`.** Przyciski ▶ oraz Preserve & Rerun uruchamiają Nightwatch ponownie z Twoim plikiem konfiguracyjnym, więc adapter musi go znaleźć. Używa pliku przekazanego przez `--config` (lub `-c`), a w przeciwnym razie pierwszego pliku `nightwatch.conf.*` w bieżącym folderze lub w folderze nadrzędnym. Przekaż `--config` lub uruchamiaj Nightwatch z folderu, w którym znajduje się plik konfiguracyjny, lub z folderu poniżej niego.

**Przebieg nie kończy się po zakończeniu testów.** W trybie live przebieg czeka, aż zamkniesz okno panelu. Naciśnij Ctrl+C, aby go zakończyć i pozostawić okno otwarte, lub użyj trybu trace w CI.

## Dalsze kroki {#next-steps}

- [Nightwatch DevTools](/docs/devtools/nightwatch): wszystkie opcje, konfiguracja Cucumber, nagrania ekranu i przechwytywanie BiDi.
- [Tryb trace](/docs/devtools/wdio/trace-mode): co zawiera trace oraz jak działają granularność i retencja.
- [Odtwarzacz trace](/docs/devtools/trace-player): zakładki odtwarzacza, skróty klawiaturowe i linki do udostępniania.
- [Testowanie mobilne](/docs/devtools/mobile): debugowanie testów Appium na Androidzie i iOS.