---
id: debug-selenium-tests
title: Selenium-Tests debuggen
description: "Debuggen Sie Selenium-WebDriver-Tests in JavaScript oder Python mit pytest, indem Sie für jeden Befehl die Seite, den Screenshot, die Netzwerkanfragen und die Konsolenausgabe wiedergeben – auf Ihrem Rechner und in der CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Ein fehlschlagender Selenium-Test liefert Ihnen einen Stacktrace, etwa eine `NoSuchElementException` oder ein abgelaufenes Wait, aber nicht, wie die Seite aussah, welche Anfrage fehlschlug oder was die Browserkonsole in diesem Moment ausgab. [WebdriverIO DevTools](/docs/devtools) zeichnet all das für jeden WebDriver-Befehl eines Selenium-Tests auf, in JavaScript (Mocha, Jest, Cucumber oder ein einfaches Skript) und Python (pytest oder ein einfaches Skript). Verwenden Sie den **Live-Modus**, um einen fehlschlagenden Test zu beobachten, jeden Schritt zu untersuchen und ihn auf Ihrem Rechner erneut auszuführen, und den **Trace-Modus**, um in der CI eine wiedergabefähige Datei jedes Fehlschlags aufzubewahren. Sie müssen weder Ihre Tests umschreiben noch zu WebdriverIO wechseln.

## Einen fehlschlagenden Selenium-Test in Python mit pytest debuggen {#debug-a-failing-selenium-test-in-python-with-pytest}

Python-Nutzer installieren `selenium-devtools-py` von PyPI, nicht das npm-Paket `@wdio/selenium-devtools`. Der gesamte Ablauf besteht aus drei Befehlen, und Ihre Testdateien bleiben unverändert:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
pytest --devtools tests/test_login.py
```

`--devtools` öffnet das Dashboard, während die Tests laufen. Fügen Sie in der CI stattdessen `--devtools-trace-granularity test --devtools-trace-policy retain-on-failure` hinzu, um einen wiedergabefähigen Trace jedes fehlgeschlagenen Tests zu behalten. Wählen Sie unten in den Tabs **Python**, um die Details zu jedem Schritt zu sehen.

## DevTools einrichten {#set-up-devtools}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Installieren Sie den Adapter:

```sh
npm install @wdio/selenium-devtools --save-dev
```

Importieren Sie ihn am Anfang Ihrer Testdatei. Unter Mocha, Jest und Cucumber ist diese eine Zeile die gesamte Einrichtung; der Adapter findet den Runner und dessen Tests selbstständig.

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

Der Adapter benötigt Node.js 22.23.4+, 24.22.1+ oder 26.15.1+ sowie `selenium-webdriver` 4.8 oder neuer. Die Einrichtung für Jest, Cucumber und einfache Skripte finden Sie auf der Seite [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
<TabItem value="python" label="Python">

Installieren Sie den Adapter und anschließend einmalig das Dashboard-Backend:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
```

Unter pytest kommt nichts in Ihre Testdateien. Dies ist ein gewöhnlicher Selenium-Test:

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

Der Adapter benötigt Python 3.10+, `selenium>=4.44` sowie Node.js 22.23.4+, 24.22.1+ oder 26.15.1+ im `PATH`, da das Dashboard-Backend eine Node-Anwendung ist. Die Einrichtung für einfache Skripte finden Sie auf der Seite [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
</Tabs>

## Einen fehlschlagenden Test auf Ihrem Rechner debuggen {#debug-a-failing-test-on-your-machine}

Führen Sie den fehlschlagenden Test aus:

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

Das DevTools-Dashboard öffnet sich in einem neuen Browserfenster und füllt sich, während der Test läuft. Wenn der Lauf beendet ist:

1. Wählen Sie den fehlgeschlagenen Test in der Seitenleiste aus. Die Liste **Actions** zeigt seine WebDriver-Befehle in der Reihenfolge ihrer Ausführung, und der fehlgeschlagene Befehl ist markiert.
2. Wählen Sie einen Befehl aus. Der Browserbereich zeigt die Seite so, wie sie nach diesem Befehl war, sodass Sie sehen können, ob das Element, auf das Sie gewartet haben, vorhanden, verborgen oder verdeckt war.
3. Nutzen Sie die unteren Tabs, um die Ursache zu finden:

| Sie möchten wissen | Schauen Sie in |
| --- | --- |
| Den Fehler und die Zeile, die ihn ausgelöst hat | **Errors**, dann **Source**, um den Testcode zu sehen |
| Mit welchen Argumenten der ausgewählte Befehl aufgerufen wurde und was er zurückgegeben hat | **Log** |
| Ob ein API-Aufruf fehlgeschlagen ist oder etwas Unerwartetes zurückgegeben hat | **Network**, dann eine Anfrage auswählen, um Header, Status und Timing zu sehen |
| Ob die App einen Fehler geloggt oder eine Exception geworfen hat | **Console** |

4. Beheben Sie den Fehler im Test oder in der App und klicken Sie dann in der Zeile des Tests auf ▶, um nur diesen Test erneut auszuführen. Die erneute Ausführung startet einen neuen Prozess, führt also Ihren bearbeiteten Code aus, und berichtet in dasselbe Fenster.

Assertions – aus `node:assert` in JavaScript und einfaches `assert` unter pytest – sind eigene Zeilen mit dem erwarteten und dem tatsächlichen Wert, sodass ein falscher Wert in der Liste neben den Befehlen erscheint, die ihn gelesen haben.

## Einen Test debuggen, der lokal besteht, aber in der CI fehlschlägt {#debug-a-test-that-passes-locally-but-fails-in-ci}

In der CI gibt es keinen Bildschirm, auf dem ein Dashboard geöffnet werden könnte. Zeichnen Sie daher stattdessen einen Trace auf und behalten Sie nur die fehlgeschlagenen Tests.

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Konfigurieren Sie den Adapter einmalig in einem Modul, das Ihre Testdateien importieren, und wechseln Sie nur in der CI in den Trace-Modus:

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

Importieren Sie in jeder Testdatei dieses Modul anstelle von `@wdio/selenium-devtools`:

```js title="test/login.test.js"
import './devtools.js'
import { Builder, By, until } from 'selenium-webdriver'
// ... the rest of the test as above
```

Das Modul wird nur einmal ausgeführt, egal wie viele Testdateien es importieren, und zwar bevor der erste Driver erstellt wird – dann liest der Adapter seine Optionen.

</TabItem>
<TabItem value="python" label="Python">

Übergeben Sie die Trace-Optionen in der CI über die Kommandozeile. Die Angabe einer Granularität oder einer Policy aktiviert den Trace-Modus automatisch:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

</TabItem>
</Tabs>

Traces werden in einen Ordner `test-results/` neben den Testdateien geschrieben. Ein bestandener Test schreibt nichts, sodass ein grüner Lauf nichts zum Hochladen hinterlässt. Laden Sie die Ordner als Build-Artefakt hoch. Bei GitHub Actions:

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

Um die Traces zu öffnen, laden Sie das Artefakt herunter, entpacken Sie es und führen Sie Folgendes aus:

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

Der [Trace Player](/docs/devtools/trace-player) listet jeden Test mit seinem Ergebnis auf, Fehlschläge zuerst. Er hat dieselben Tabs wie das Dashboard, dazu DOM-Zeitreisen, den Tab **A11y** und das Element-Overlay, die einen funktionierenden Locator für jedes Element kopieren, das der Test berührt hat, sowie einen durchsuchbaren Filmstreifen des Laufs. Um einen Trace ohne Installation zu öffnen, ziehen Sie den Ordner auf [trace.webdriver.io](https://trace.webdriver.io); die Datei wird in Ihrem Browser-Tab gelesen und nirgendwohin hochgeladen.

Traces maskieren standardmäßig Passwortfelder sowie die Header `Authorization`, `Cookie` und `Set-Cookie`. Fügen Sie [Secrets](/docs/devtools/dashboard#secret-redaction) für weitere Werte wie API-Tokens hinzu, bevor Sie einen Trace teilen: die Option `secrets` in JavaScript, `--devtools-secret-env <NAME>` unter pytest.

## Einen flaky Test debuggen {#debug-a-flaky-test}

Ein flaky Test schlägt in einem Lauf fehl und besteht im nächsten. Vergleichen Sie die beiden Läufe, statt zwei Logs nebeneinander zu lesen.

Fahren Sie auf Ihrem Rechner mit der Maus über die Zeile des fehlgeschlagenen Tests und klicken Sie auf das Bug-and-Play-Symbol neben ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) behält den fehlgeschlagenen Lauf, führt den Test erneut aus und öffnet den Tab **Compare**, in dem beide Läufe Befehl für Befehl nebeneinander ausgerichtet sind, einschließlich Konsole und Netzwerk. Der erste Befehl, bei dem sie sich unterscheiden, wird hervorgehoben. Das funktioniert für JavaScript und Python gleichermaßen.

Wiederholen Sie in der CI fehlgeschlagene Tests und behalten Sie den Trace jedes Tests, der eine Wiederholung benötigte:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Ändern Sie die Policy in `test/devtools.js` aus dem vorherigen Abschnitt:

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

Führen Sie dann Mocha mit Wiederholungen aus:

```sh
npx mocha --retries 1 --timeout 60000 test/
```

Jeder Versuch schreibt seinen eigenen Ordner, bei der Wiederholung mit dem Suffix `-retry1`, sodass Sie den fehlgeschlagenen Versuch neben dem bestandenen öffnen können. Die wiederholungsbewusste Aufbewahrung ist mit Mocha verifiziert; die anderen Policies sind unter [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy) aufgeführt.

</TabItem>
<TabItem value="python" label="Python">

Der Python-Adapter weiß nicht, welchen Versuch eines Tests er aufzeichnet, daher verhalten sich die wiederholungsbewussten Policies wie `retain-on-failure`: Ein Test, der fehlschlug und dann bei einer Wiederholung bestand, wird nicht behalten. Um einen flaky Test in der CI zu erwischen, behalten Sie in den Läufen, in denen Sie ihn jagen, den Trace jedes Tests:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy on tests/
```

</TabItem>
</Tabs>

## Einen Fehlschlag an einen Coding-Agenten übergeben {#hand-a-failure-to-a-coding-agent}

Jeder Trace enthält `transcript.md`, eine Markdown-Zusammenfassung der Befehle des Tests mit ihren Selektoren, Werten und Fehlern. Verweisen Sie Ihren Agenten auf den Trace des fehlgeschlagenen Tests und bitten Sie ihn, zuerst `transcript.md` zu lesen, oder klicken Sie im Tab **Transcript** des Players auf **Copy**, um das Transkript und die Fehler in einen Chat einzufügen.

## Fehlerbehebung {#troubleshooting}

**`Chrome binary not found. Open manually: <url>`** (JavaScript). Der Adapter konnte Chrome nicht finden, um das Dashboard-Fenster darin zu öffnen. Der Lauf wird fortgesetzt; öffnen Sie die ausgegebene URL in einem beliebigen Browser.

**Das Dashboard-Fenster versucht, sich in der CI zu öffnen.** Verwenden Sie in der CI den Trace-Modus wie oben gezeigt. Um den Live-Modus ohne Fenster beizubehalten, setzen Sie `openUi: false` in `DevTools.configure()` (JavaScript) oder `DEVTOOLS_OPEN=0` (Python).

**Ein Python-Lauf zeichnet nichts auf.** Die Aufzeichnung ist Opt-in: Übergeben Sie `--devtools` oder `--devtools-trace` oder setzen Sie `devtools = true` in Ihrer pytest-Konfiguration. Prüfen Sie, ob Node.js im `PATH` ist, da das Backend auch im Trace-Modus benötigt wird, und führen Sie `selenium-devtools backend-path` aus, um zu sehen, ob das Backend installiert ist.

**Für einen Test erscheinen zwei Zeilen.** `DevTools.startTest()` und `DevTools.endTest()` sind nur für einfache Skripte gedacht. Unter Mocha, Jest oder Cucumber weiß der Adapter bereits, wo jeder Test beginnt und endet; entfernen Sie die Aufrufe.

## Nächste Schritte {#next-steps}

- [Selenium DevTools](/docs/devtools/selenium): alle Optionen für JavaScript und Python sowie die Einrichtung für Jest, Cucumber und einfache Skripte.
- [Trace Mode](/docs/devtools/wdio/trace-mode): was ein Trace enthält und wie Granularität und Aufbewahrung funktionieren.
- [Trace Player](/docs/devtools/trace-player): die Tabs des Players, Tastenkürzel und teilbare Links.
- [Mobile Testing](/docs/devtools/mobile): Appium-Tests auf Android und iOS debuggen.
- [Allure Integration](/docs/devtools/allure): Traces an einen Allure-Report anhängen.