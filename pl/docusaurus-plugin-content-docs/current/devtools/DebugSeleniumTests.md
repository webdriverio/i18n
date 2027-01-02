---
id: debug-selenium-tests
title: Debugowanie testów Selenium
description: "Debuguj testy Selenium WebDriver w JavaScript lub Pythonie z pytest, odtwarzając dla każdej komendy stronę, zrzut ekranu, żądania sieciowe i wyjście konsoli — na własnej maszynie i w CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Nieudany test Selenium daje ci stack trace, na przykład `NoSuchElementException` lub przekroczony czas oczekiwania, ale nie pokazuje, jak wyglądała strona, które żądanie się nie powiodło ani co w tym momencie wypisała konsola przeglądarki. [WebdriverIO DevTools](/docs/devtools) rejestruje to wszystko dla każdej komendy WebDriver w teście Selenium, w JavaScript (Mocha, Jest, Cucumber lub zwykły skrypt) i Pythonie (pytest lub zwykły skrypt). Używaj **trybu na żywo** (live mode), aby obserwować nieudany test, sprawdzać każdy krok i uruchamiać go ponownie na swojej maszynie, oraz **trybu śledzenia** (trace mode), aby zachować w CI plik do odtworzenia dla każdego niepowodzenia. Nie musisz przepisywać testów ani przechodzić na WebdriverIO.

## Debugowanie nieudanego testu Selenium w Pythonie z pytest {#debug-a-failing-selenium-test-in-python-with-pytest}

Użytkownicy Pythona instalują `selenium-devtools-py` z PyPI, a nie pakiet npm `@wdio/selenium-devtools`. Cała procedura to trzy komendy, a twoje pliki testowe pozostają bez zmian:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
pytest --devtools tests/test_login.py
```

`--devtools` otwiera panel (dashboard) podczas wykonywania testów. W CI dodaj zamiast tego `--devtools-trace-granularity test --devtools-trace-policy retain-on-failure`, aby zachować możliwy do odtworzenia ślad (trace) każdego nieudanego testu. Wybierz **Python** w zakładkach poniżej, aby zobaczyć szczegóły każdego kroku.

## Konfiguracja DevTools {#set-up-devtools}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Zainstaluj adapter:

```sh
npm install @wdio/selenium-devtools --save-dev
```

Zaimportuj go na początku pliku testowego. W przypadku Mocha, Jest i Cucumber ta jedna linia to cała konfiguracja; adapter sam odnajduje runner i jego testy.

```js title="test/login.test.js"
import '@wdio/selenium-devtools'
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'

describe('login', function () {
    let driver

    before(async function () {
        driver = await new Builder().forBrowser('chrome').build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('logs in with valid credentials', async function () {
        await driver.get('https://the-internet.herokuapp.com/login')
        await driver.findElement(By.id('username')).sendKeys('tomsmith')
        await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
        await driver.findElement(By.css('button[type="submit"]')).click()
        const flash = await driver.wait(until.elementLocated(By.id('flash')), 10000)
        assert.match(await flash.getText(), /You logged into a secure area/)
    })
})
```

Adapter wymaga Node.js 22.23.4+, 24.22.1+ lub 26.15.1+ oraz `selenium-webdriver` w wersji 4.8 lub nowszej. Konfiguracje dla Jest, Cucumber i zwykłego skryptu znajdziesz na stronie [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
<TabItem value="python" label="Python">

Zainstaluj adapter, a następnie jednorazowo backend panelu:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
```

W przypadku pytest nie musisz niczego dodawać do plików testowych. To jest zwykły test Selenium:

```python title="tests/test_login.py"
import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


@pytest.fixture
def driver():
    driver = webdriver.Chrome()
    yield driver
    driver.quit()


def test_login(driver):
    driver.get("https://the-internet.herokuapp.com/login")
    driver.find_element(By.ID, "username").send_keys("tomsmith")
    driver.find_element(By.ID, "password").send_keys("SuperSecretPassword!")
    driver.find_element(By.CSS_SELECTOR, 'button[type="submit"]').click()
    flash = WebDriverWait(driver, 10).until(EC.visibility_of_element_located((By.ID, "flash")))
    assert "You logged into a secure area" in flash.text
```

Adapter wymaga Pythona 3.10+, `selenium>=4.44` oraz Node.js 22.23.4+, 24.22.1+ lub 26.15.1+ w `PATH`, ponieważ backend panelu jest aplikacją Node. Konfigurację dla zwykłego skryptu znajdziesz na stronie [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
</Tabs>

## Debugowanie nieudanego testu na własnej maszynie {#debug-a-failing-test-on-your-machine}

Uruchom test, który kończy się niepowodzeniem:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx mocha --timeout 60000 test/login.test.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools tests/test_login.py
```

</TabItem>
</Tabs>

Panel DevTools otwiera się w nowym oknie przeglądarki i wypełnia się w trakcie wykonywania testu. Po zakończeniu przebiegu:

1. Wybierz nieudany test na pasku bocznym. Lista **Actions** pokazuje jego komendy WebDriver w kolejności wykonania, a ta, która się nie powiodła, jest oznaczona.
2. Wybierz komendę. Panel przeglądarki pokazuje stronę w stanie po wykonaniu tej komendy, dzięki czemu widzisz, czy element, na który czekałeś, był obecny, ukryty czy zasłonięty.
3. Użyj dolnych zakładek, aby znaleźć przyczynę:

| Chcesz wiedzieć | Sprawdź |
| --- | --- |
| Błąd i linię, która go zgłosiła | **Errors**, a następnie **Source**, aby zobaczyć kod testu |
| Z jakimi argumentami wywołano wybraną komendę i co zwróciła | **Log** |
| Czy wywołanie API się nie powiodło lub zwróciło coś nieoczekiwanego | **Network**, a następnie wybierz żądanie, aby zobaczyć jego nagłówki, status i czasy |
| Czy aplikacja zalogowała błąd lub rzuciła wyjątek | **Console** |

4. Popraw test lub aplikację, a następnie kliknij ▶ w wierszu testu, aby ponownie uruchomić tylko ten test. Ponowne uruchomienie startuje nowy proces, więc wykonuje twój zmieniony kod, i raportuje do tego samego okna.

Asercje, z `node:assert` w JavaScript i zwykłe `assert` w pytest, mają własne wiersze z wartościami oczekiwanymi i rzeczywistymi, więc błędna wartość pojawia się na liście obok komend, które ją odczytały.

## Debugowanie testu, który przechodzi lokalnie, ale nie w CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

W CI nie ma ekranu, na którym można otworzyć panel, więc zamiast tego zapisz ślad (trace) i zachowaj tylko testy, które się nie powiodły.

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Skonfiguruj adapter raz w module importowanym przez twoje pliki testowe i przełączaj się na tryb śledzenia tylko w CI:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure'
    })
}
```

W każdym pliku testowym importuj ten moduł zamiast `@wdio/selenium-devtools`:

```js title="test/login.test.js"
import './devtools.js'
import { Builder, By, until } from 'selenium-webdriver'
// ... the rest of the test as above
```

Moduł wykonuje się tylko raz, niezależnie od tego, ile plików testowych go importuje, i to przed utworzeniem pierwszego drivera, czyli w momencie, w którym adapter odczytuje swoje opcje.

</TabItem>
<TabItem value="python" label="Python">

Przekaż opcje śledzenia w wierszu poleceń CI. Podanie granularności lub polityki samo w sobie włącza tryb śledzenia:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

</TabItem>
</Tabs>

Ślady są zapisywane w folderze `test-results/` obok plików testowych. Test, który przechodzi, niczego nie zapisuje, więc udany przebieg nie pozostawia nic do przesłania. Prześlij foldery jako artefakt builda. W GitHub Actions:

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

Aby otworzyć ślady, pobierz artefakt, rozpakuj go i uruchom:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace test-results/
```

</TabItem>
</Tabs>

[Odtwarzacz śladów](/docs/devtools/trace-player) (trace player) wyświetla listę wszystkich testów wraz z ich wynikiem, zaczynając od niepowodzeń. Ma te same zakładki co panel, a do tego podróż w czasie po DOM, zakładkę **A11y** i nakładkę elementów, które kopiują działający lokator dla dowolnego elementu, z którym test miał do czynienia, oraz przewijalną taśmę klatek (filmstrip) z przebiegu. Aby otworzyć ślad bez instalowania czegokolwiek, upuść folder na [trace.webdriver.io](https://trace.webdriver.io); plik jest odczytywany w karcie twojej przeglądarki i nigdzie nie jest przesyłany.

Ślady domyślnie maskują pola haseł oraz nagłówki `Authorization`, `Cookie` i `Set-Cookie`. Zanim udostępnisz ślad, dodaj [sekrety](/docs/devtools/dashboard#secret-redaction) dla innych wartości, takich jak tokeny API: opcję `secrets` w JavaScript, `--devtools-secret-env <NAME>` w pytest.

## Debugowanie niestabilnego testu {#debug-a-flaky-test}

Niestabilny (flaky) test nie przechodzi w jednym przebiegu, a w następnym przechodzi. Zamiast czytać dwa logi obok siebie, porównaj oba przebiegi.

Na swojej maszynie najedź kursorem na wiersz nieudanego testu i kliknij ikonę robaka z przyciskiem odtwarzania obok ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) zachowuje nieudany przebieg, ponownie uruchamia test i otwiera zakładkę **Compare** z oboma przebiegami zestawionymi komenda po komendzie, łącznie z ich konsolą i siecią. Pierwsza komenda, w której się różnią, jest wyróżniona. Działa to zarówno dla JavaScript, jak i Pythona.

W CI ponawiaj nieudane testy i zachowuj ślad każdego testu, który wymagał ponowienia:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Zmień politykę w `test/devtools.js` z poprzedniej sekcji:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure-and-retries'
    })
}
```

Następnie uruchom Mocha z ponowieniami:

```sh
npx mocha --retries 1 --timeout 60000 test/
```

Każda próba zapisuje własny folder, z sufiksem `-retry1` dla ponowienia, więc możesz otworzyć nieudaną próbę obok tej, która przeszła. Zachowywanie uwzględniające ponowienia zostało zweryfikowane z Mocha; pozostałe polityki są wymienione w sekcji [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy).

</TabItem>
<TabItem value="python" label="Python">

Adapter dla Pythona nie wie, którą próbę testu rejestruje, więc polityki uwzględniające ponowienia zachowują się jak `retain-on-failure`: test, który się nie powiódł, a potem przeszedł przy ponowieniu, nie jest zachowywany. Aby wyłapać niestabilność w CI, zachowuj ślad każdego testu w przebiegach, w których jej szukasz:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy on tests/
```

</TabItem>
</Tabs>

## Przekazanie niepowodzenia agentowi kodującemu {#hand-a-failure-to-a-coding-agent}

Każdy ślad zawiera `transcript.md`, podsumowanie w Markdown komend testu wraz z ich selektorami, wartościami i błędami. Wskaż agentowi ślad nieudanego testu i poproś go, aby najpierw przeczytał `transcript.md`, albo kliknij **Copy** w zakładce **Transcript** odtwarzacza, aby wkleić transkrypt i błędy do czatu.

## Rozwiązywanie problemów {#troubleshooting}

**`Chrome binary not found. Open manually: <url>`** (JavaScript). Adapter nie mógł znaleźć Chrome, aby otworzyć w nim okno panelu. Przebieg jest kontynuowany; otwórz wyświetlony URL w dowolnej przeglądarce.

**Okno panelu próbuje się otworzyć w CI.** Używaj w CI trybu śledzenia, jak pokazano powyżej. Aby zachować tryb na żywo bez okna, ustaw `openUi: false` w `DevTools.configure()` (JavaScript) lub `DEVTOOLS_OPEN=0` (Python).

**Przebieg w Pythonie niczego nie rejestruje.** Rejestrowanie trzeba jawnie włączyć: przekaż `--devtools` lub `--devtools-trace` albo ustaw `devtools = true` w konfiguracji pytest. Sprawdź, czy Node.js jest w `PATH`, ponieważ backend jest potrzebny również w trybie śledzenia, i uruchom `selenium-devtools backend-path`, aby sprawdzić, czy backend jest zainstalowany.

**Dla jednego testu pojawiają się dwa wiersze.** `DevTools.startTest()` i `DevTools.endTest()` są przeznaczone tylko dla zwykłych skryptów. W Mocha, Jest lub Cucumber adapter już wie, gdzie każdy test się zaczyna i kończy; usuń te wywołania.

## Kolejne kroki {#next-steps}

- [Selenium DevTools](/docs/devtools/selenium): wszystkie opcje dla JavaScript i Pythona oraz konfiguracje dla Jest, Cucumber i zwykłego skryptu.
- [Trace Mode](/docs/devtools/wdio/trace-mode): co zawiera ślad oraz jak działają granularność i zachowywanie śladów.
- [Trace Player](/docs/devtools/trace-player): zakładki odtwarzacza, skróty klawiszowe i linki do udostępniania.
- [Mobile Testing](/docs/devtools/mobile): debugowanie testów Appium na Androidzie i iOS.
- [Allure Integration](/docs/devtools/allure): dołączanie śladów do raportu Allure.