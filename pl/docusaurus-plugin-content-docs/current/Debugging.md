---
id: debugging
title: Debugowanie
description: "Debuguj testy WebdriverIO za pomocą browser.debug, odtwarzania nieudanych uruchomień w DevTools, punktów przerwania w VS Code lub WebStorm, strategii dla niestabilnych testów oraz profilowania CPU i sterty."
---

Debugowanie jest znacznie trudniejsze, gdy kilka procesów uruchamia dziesiątki testów w wielu przeglądarkach.

<iframe width="560" height="315" src="https://www.youtube.com/embed/_bw_VWn5IzU" frameborder="0" allowFullScreen></iframe>

Na początek niezwykle pomocne jest ograniczenie równoległości poprzez ustawienie `maxInstances` na `1` i uruchamianie tylko tych specyfikacji i przeglądarek, które wymagają debugowania.

W `wdio.conf`:

```js
export const config = {
    // ...
    maxInstances: 1,
    specs: [
        '**/myspec.spec.js'
    ],
    capabilities: [{
        browserName: 'firefox'
    }],
    // ...
}
```

## Polecenie Debug {#the-debug-command}

W wielu przypadkach możesz użyć [`browser.debug()`](/docs/api/browser/debug), aby wstrzymać test i zbadać przeglądarkę.

Twój interfejs wiersza poleceń przełączy się również w tryb REPL. Ten tryb pozwala eksperymentować z poleceniami i elementami na stronie. W trybie REPL możesz uzyskać dostęp do obiektu `browser`&mdash;lub funkcji `$` i `$$`&mdash;tak jak w swoich testach.

Podczas korzystania z `browser.debug()` prawdopodobnie będziesz musiał zwiększyć limit czasu test runnera, aby zapobiec oznaczeniu testu jako nieudanego z powodu zbyt długiego wykonywania. Na przykład:

W `wdio.conf`:

```js
jasmineOpts: {
    defaultTimeoutInterval: (24 * 60 * 60 * 1000)
}
```

Zobacz [limity czasu](timeouts), aby uzyskać więcej informacji o tym, jak zrobić to w innych frameworkach.

Aby kontynuować testy po debugowaniu, użyj w powłoce skrótu `^C` lub polecenia `.exit`.

### Wstrzymanie dla agenta kodującego (`--debug=agent`) {#pause-for-a-coding-agent---debugagent}

`wdio run --debug=agent` podnosi limit czasu frameworka do 24 godzin i wstrzymuje proces roboczy, gdy specyfikacja wywoła `await browser.debug()` lub gdy test się nie powiedzie. Uruchomienie wypisuje linię podobną do:

```text
Paused in cart.e2e.ts › adds a blue t-shirt. Inspect with `wdio session -s debug-0-0 snapshot`, continue with `wdio session -s debug-0-0 resume`.
```

Zbadaj wstrzymaną przeglądarkę za pomocą [`wdio session`](/docs/session/debug) (`snapshot`, `exec`, …), a następnie użyj `wdio session -s debug-0-0 resume`, aby kontynuować. `wdio session -s debug-0-0 close` oznacza wstrzymany test jako nieudany z komunikatem `Session closed from wdio session`. Nazwa sesji to `debug-<cid>` (`debug-0-0` dla pierwszego procesu roboczego). Pozostała część tego przepływu pracy znajduje się w sekcji [WebdriverIO Session](/docs/session).

## Odtwarzanie nieudanego testu za pomocą DevTools {#replay-a-failed-test-with-devtools}

`browser.debug()` wstrzymuje test, który wciąż trwa. Aby dowiedzieć się, dlaczego test już się nie powiódł, w tym taki, który zawodzi tylko w CI, [WebdriverIO DevTools](/docs/devtools) rejestruje dla każdego polecenia stronę, zrzut ekranu, żądania sieciowe i dane wyjściowe konsoli, dzięki czemu możesz później przejść przez uruchomienie krok po kroku. Zainstaluj `@wdio/devtools-service`, dodaj `'devtools'` do `services` w `wdio.conf`, uruchom nieudaną specyfikację i wybierz nieudane polecenie w panelu. W CI tryb śledzenia zachowuje plik do odtworzenia dla każdego nieudanego testu.

Przewodnik [Debugowanie testów WebdriverIO](/docs/devtools/debug-webdriverio-tests) omawia test, który nie przechodzi na Twoim komputerze, test, który zawodzi tylko w CI, oraz niestabilny test. To samo działa dla testów [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript i Python) oraz [Nightwatch](/docs/devtools/debug-nightwatch-tests).

## Dynamiczna konfiguracja {#dynamic-configuration}

Zauważ, że `wdio.conf.js` może zawierać kod JavaScript. Ponieważ prawdopodobnie nie chcesz na stałe zmieniać wartości limitu czasu na 1 dzień, często pomocna jest zmiana tych ustawień z wiersza poleceń za pomocą zmiennej środowiskowej.

Korzystając z tej techniki, możesz dynamicznie zmieniać konfigurację:

```js
const debug = process.env.DEBUG
const defaultCapabilities = ...
const defaultTimeoutInterval = ...
const defaultSpecs = ...

export const config = {
    // ...
    maxInstances: debug ? 1 : 100,
    capabilities: debug ? [{ browserName: 'chrome' }] : defaultCapabilities,
    execArgv: debug ? ['--inspect'] : [],
    jasmineOpts: {
      defaultTimeoutInterval: debug ? (24 * 60 * 60 * 1000) : defaultTimeoutInterval
    }
    // ...
}
```

Następnie możesz poprzedzić polecenie `wdio` flagą `debug`:

```
$ DEBUG=true npx wdio wdio.conf.js --spec ./tests/e2e/myspec.test.js
```

...i debugować swój plik specyfikacji za pomocą DevTools!

## Debugowanie w Visual Studio Code (VSCode) {#debugging-with-visual-studio-code-vscode}

Jeśli chcesz debugować swoje testy z punktami przerwania w najnowszym VSCode, masz dwie możliwości uruchomienia debugera, z których opcja 1 jest najłatwiejsza:
 1. automatyczne dołączanie debugera
 2. dołączanie debugera za pomocą pliku konfiguracyjnego

### VSCode Toggle Auto Attach {#vscode-toggle-auto-attach}

Możesz automatycznie dołączyć debuger, wykonując następujące kroki w VSCode:
 - Naciśnij CMD + Shift + P (Linux i macOS) lub CTRL + Shift + P (Windows)
 - Wpisz "attach" w polu wejściowym
 - Wybierz "Debug: Toggle Auto Attach"
 - Wybierz "Only With Flag"

 To wszystko! Teraz, gdy uruchomisz swoje testy (pamiętaj, że musisz mieć ustawioną flagę --inspect w konfiguracji, jak pokazano wcześniej), debuger uruchomi się automatycznie i zatrzyma na pierwszym napotkanym punkcie przerwania.

### Plik konfiguracyjny VSCode {#vscode-configuration-file}

Możliwe jest uruchomienie wszystkich lub wybranych plików specyfikacji. Konfiguracje debugowania należy dodać do `.vscode/launch.json`. Aby debugować wybraną specyfikację, dodaj następującą konfigurację:
```
{
    "name": "run select spec",
    "type": "node",
    "request": "launch",
    "args": ["wdio.conf.js", "--spec", "${file}"],
    "cwd": "${workspaceFolder}",
    "autoAttachChildProcesses": true,
    "program": "${workspaceRoot}/node_modules/@wdio/cli/bin/wdio.js",
    "console": "integratedTerminal",
    "skipFiles": [
        "${workspaceFolder}/node_modules/**/*.js",
        "${workspaceFolder}/lib/**/*.js",
        "<node_internals>/**/*.js"
    ]
},
```

Aby uruchomić wszystkie pliki specyfikacji, usuń `"--spec", "${file}"` z `"args"`

Przykład: [.vscode/launch.json](https://github.com/mgrybyk/webdriverio-devtools/blob/master/.vscode/launch.json)

Dodatkowe informacje: https://code.visualstudio.com/docs/nodejs/nodejs-debugging

## Dynamiczny REPL z Atom {#dynamic-repl-with-atom}

Jeśli jesteś hakerem [Atom](https://atom.io/), możesz wypróbować [`wdio-repl`](https://github.com/kurtharriger/wdio-repl) autorstwa [@kurtharriger](https://github.com/kurtharriger), który jest dynamicznym REPL pozwalającym wykonywać pojedyncze linie kodu w Atom. Obejrzyj [ten](https://www.youtube.com/watch?v=kdM05ChhLQE) film na YouTube, aby zobaczyć demonstrację.

## Debugowanie w WebStorm / Intellij {#debugging-with-webstorm--intellij}
Możesz utworzyć konfigurację debugowania node.js w ten sposób:
![Screenshot from 2021-05-29 17-33-33](https://user-images.githubusercontent.com/18728354/120088460-81844c00-c0a5-11eb-916b-50f21c8472a8.png)
Obejrzyj ten [film na YouTube](https://www.youtube.com/watch?v=Qcqnmle6Wu8), aby uzyskać więcej informacji o tym, jak utworzyć konfigurację.

## Debugowanie niestabilnych testów {#debugging-flaky-tests}

Niestabilne testy mogą być naprawdę trudne do debugowania, dlatego oto kilka wskazówek, jak spróbować odtworzyć lokalnie niestabilny wynik uzyskany w CI.

### Porównanie nieudanego uruchomienia z udanym {#compare-a-failed-run-with-a-passing-one}
Funkcja DevTools [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) zachowuje nieudane uruchomienie, ponownie uruchamia test i zestawia oba uruchomienia polecenie po poleceniu, wraz z ich ruchem sieciowym i konsolą, dzięki czemu pierwszy punkt, w którym się różnią, zostaje wyróżniony. Zobacz [Debugowanie niestabilnego testu](/docs/devtools/debug-webdriverio-tests#debug-a-flaky-test).

### Sieć {#network}
Aby debugować niestabilność związaną z siecią, użyj polecenia [throttleNetwork](https://webdriver.io/docs/api/browser/throttleNetwork).
```js
await browser.throttleNetwork('Regular3G')
```

### Szybkość renderowania {#rendering-speed}
Aby debugować niestabilność związaną z szybkością urządzenia, użyj polecenia [throttleCPU](https://webdriver.io/docs/api/browser/throttleCPU).
Spowoduje to wolniejsze renderowanie stron, co może mieć wiele przyczyn, na przykład uruchamianie wielu procesów w CI, które mogą spowalniać testy.
```js
await browser.throttleCPU(4)
```

### Szybkość wykonywania testów {#test-execution-speed}

Jeśli wydaje się, że nie ma to wpływu na Twoje testy, możliwe, że WebdriverIO jest szybszy niż aktualizacja frameworka frontendowego / przeglądarki. Dzieje się tak przy korzystaniu z synchronicznych asercji, ponieważ WebdriverIO nie ma już możliwości ponowienia tych asercji. Kilka przykładów kodu, który może z tego powodu zawodzić:
```js
expect(elementList.length).toEqual(7) // lista może nie być jeszcze wypełniona w momencie asercji
expect(await elem.getText()).toEqual('this button was clicked 3 times') // tekst może nie być jeszcze zaktualizowany w momencie asercji, co skutkuje błędem ("this button was clicked 2 times" nie pasuje do oczekiwanego "this button was clicked 3 times")
expect(await elem.isDisplayed()).toBe(true) // element może nie być jeszcze wyświetlony
```
Aby rozwiązać ten problem, należy zamiast tego używać asynchronicznych asercji. Powyższe przykłady wyglądałyby następująco:
```js
await expect(elementList).toBeElementsArrayOfSize(7)
await expect(elem).toHaveText('this button was clicked 3 times')
await expect(elem).toBeDisplayed()
```
Korzystając z tych asercji, WebdriverIO automatycznie poczeka, aż warunek zostanie spełniony. W przypadku sprawdzania tekstu oznacza to, że element musi istnieć, a tekst musi być równy oczekiwanej wartości.
Więcej na ten temat piszemy w naszym [Przewodniku po najlepszych praktykach](https://webdriver.io/docs/bestpractices#use-the-built-in-assertions).

## Profilowanie wydajności {#performance-profiling}

WebdriverIO pozwala przechwytywać profile wydajności testów w celu zidentyfikowania wąskich gardeł w ich wykonywaniu lub wycieków pamięci. Wykorzystuje to natywne możliwości profilowania Node.js.

### Profilowanie CPU {#cpu-profiling}

Aby przechwycić profil CPU, możesz użyć flagi CLI `--cpu-prof` lub ustawić `cpuProf: true` w konfiguracji.

```bash
npx wdio run wdio.conf.js --cpu-prof
```

Spowoduje to wygenerowanie pliku `.cpuprofile` w katalogu `./profiles` (domyślnie) dla każdego procesu roboczego. Możesz wczytać ten plik w **Chrome DevTools > Performance > Load Profile**, aby przeanalizować wykonanie.

### Profilowanie sterty {#heap-profiling}

Aby przechwycić profil sterty, użyj flagi CLI `--heap-prof` lub ustaw `heapProf: true` w konfiguracji.

```bash
npx wdio run wdio.conf.js --heap-prof
```

Generuje to plik `.heapprofile` w katalogu `./profiles` (wykorzystuje próbkujący profiler sterty). Możesz wczytać go w **Chrome DevTools > Memory > Load**, aby przeanalizować użycie pamięci.

### Metryki czasowe {#timing-metrics}

Gdy profilowanie jest włączone, WebdriverIO automatycznie rejestruje również metryki czasowe dla faz przygotowania, wykonania i zakończenia testu, pomagając zrozumieć, na co poświęcany jest czas.

```
📊 Performance Metrics:
────────────────────────────────────────
  Setup:     1.25s
  Execution: 3.42s
  Teardown:  0.15s
```