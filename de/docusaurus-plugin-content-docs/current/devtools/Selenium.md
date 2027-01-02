---
id: selenium
title: Selenium DevTools
description: "Fügen Sie Selenium-WebDriver-Tests in JavaScript oder Python mit jedem beliebigen Test-Runner die DevTools-Debugging-Oberfläche hinzu und aktivieren Sie den Trace-Modus."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Selenium-WebDriver-Adapter für [WebdriverIO DevTools](https://github.com/webdriverio/devtools) zum Debuggen von Selenium-Tests in **JavaScript** oder **Python** mit jedem beliebigen Test-Runner: ein Live-Dashboard und wiederabspielbare Trace-Dateien mit Screenshot, Seite, Netzwerkanfragen und Konsole für jeden Schritt.

JavaScript funktioniert mit **Mocha**, **Jest**, **Cucumber** oder einem einfachen Skript – das Plugin erkennt den Runner automatisch und verknüpft die Testgrenzen entsprechend. Python funktioniert mit **pytest** oder einem einfachen Skript und benötigt unter pytest überhaupt keine Änderungen an Ihren Testdateien.

Um herauszufinden, warum ein Test fehlschlägt – auf Ihrem Rechner oder nur in der CI –, folgen Sie [Selenium-Tests debuggen](/docs/devtools/debug-selenium-tests). Diese Seite ist die Referenz für jedes Setup und jede Option.

Wählen Sie Ihre Sprache in den Tabs unten aus; die Auswahl gilt für die gesamte Seite.

## Installation {#installation}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```bash
npm install @wdio/selenium-devtools
```

Erfordert Node.js 22.23.4+, 24.22.1+ oder 26.15.1+ und `selenium-webdriver` 4.8 oder neuer. Zum Kodieren eines Screencasts als `.webm` wird `ffmpeg` im `PATH` benötigt.

</TabItem>
<TabItem value="python" label="Python">

```bash
pip install selenium-devtools-py
```

**Erfordert Python 3.10+ und `selenium>=4.44`.** Beides ist in den Paketmetadaten deklariert, sodass pip es erzwingt, statt Sie zur Laufzeit einen leeren Network-Tab entdecken zu lassen. Die Netzwerkerfassung abonniert über die öffentliche BiDi-Event-API, die Selenium in 4.44 neu generiert hat; die private Verbindung, die sie ersetzt hat, wurde im selben Release entfernt, und 4.44 legt daher die Mindestversion für Python fest.

Installieren Sie dann einmalig das Backend:

```bash
selenium-devtools install-backend
```

pip kann das nicht für Sie erledigen: Ein Wheel hat keinen Installations-Hook, und das Backend ist ein Node-Paket. Lassen Sie diesen Schritt aus, funktionieren Läufe trotzdem, indem beim ersten Einsatz `@wdio/devtools-backend` mit `npx` abgerufen wird. Dieser Fallback kostet bei jedem Lauf einen Registry-Roundtrip und schlägt mitten in der Sitzung fehl, wenn ein Proxy das Paket ablehnt. `selenium-devtools backend-path` zeigt an, ob das Backend installiert ist, `install-backend --force` installiert ein defektes neu, und `uninstall-backend` entfernt es. Die Installation erfolgt unter `$XDG_CACHE_HOME` (Standard `~/.cache`).

Ein `chromedriver` im `PATH`, der nicht zu Ihrem Chrome passt, lässt jeden Selenium-Lauf scheitern; ist keiner im `PATH`, ermittelt Selenium Manager einen passenden.

</TabItem>
</Tabs>

## Setup {#setup}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Das Minimum ist ein einziger Import, `import '@wdio/selenium-devtools'`, in Ihrer Testdatei. Unter Mocha, Jest und Cucumber ist sonst nichts nötig; `DevTools.configure(...)` ist optional und ändert nur Standardwerte.

Jeder der folgenden Blöcke ist ein **vollständiges, direkt kopierbares Beispiel** einschließlich des Aufrufs `DevTools.configure(...)`. Wählen Sie Ihren Runner, fügen Sie das Snippet in Ihr Projekt ein und führen Sie es aus.

### Mocha {#mocha}

```js
// tests/example.test.js
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('smoke test', function () {
  let driver

  before(async function () {
    driver = await new Builder().forBrowser('chrome').build()
  })

  after(async function () {
    if (driver) {
      await driver.quit()
    }
  })

  it('loads the login page and reads the heading', async function () {
    await driver.get('https://the-internet.herokuapp.com/login')
    const heading = await driver.wait(until.elementLocated(By.css('h2')), 10000)
    assert.equal(await heading.getText(), 'Login Page')
  })
})
```

Ausführen:

```bash
mocha --timeout 60000 tests/example.test.js
```

> Alternative: Verzichten Sie auf den Import pro Datei und verwenden Sie `mocha --require @wdio/selenium-devtools`, um das Plugin einmal für den gesamten Lauf zu laden. Wenn Sie nicht-standardmäßige Optionen möchten, benötigen Sie trotzdem irgendwo einen einmaligen Aufruf `DevTools.configure(...)`.

### Jest {#jest}

```js
// test/example.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('login flow', () => {
  let driver

  beforeEach(async () => {
    driver = await new Builder().forBrowser('chrome').build()
  }, 60000)

  afterEach(async () => {
    if (driver) {
      await driver.quit()
    }
  })

  test('logs in with valid credentials', async () => {
    await driver.get('https://the-internet.herokuapp.com/login')
    await driver.findElement(By.id('username')).sendKeys('tomsmith')
    await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
    await driver.findElement(By.css('button[type="submit"]')).click()

    await driver.wait(until.urlContains('/secure'), 10000)
    const flash = await driver.findElement(By.id('flash'))
    expect(await flash.getText()).toMatch(/You logged into a secure area/i)
  }, 60000)
})
```

`jest.config.json`:

```json
{
  "testEnvironment": "node",
  "testMatch": ["<rootDir>/test/example.js"],
  "testTimeout": 60000,
  "transform": {}
}
```

Ausführen (ESM benötigt das experimentelle Flag):

```bash
NODE_OPTIONS=--experimental-vm-modules jest --config jest.config.json
```

### Cucumber {#cucumber}

Die aufgeteilte Struktur von Cucumber bedeutet drei kleine Dateien – eine zum Laden des Plugins, eine für World/Hooks und eine für Step-Definitionen.

`features/support/setup.js` – Plugin laden und einmal konfigurieren:

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})
```

`features/support/world.js` – Treiber-Lebenszyklus:

```js
import {
  setWorldConstructor,
  World,
  Before,
  After,
  setDefaultTimeout
} from '@cucumber/cucumber'
import { Builder } from 'selenium-webdriver'

setDefaultTimeout(60000)

class CustomWorld extends World {
  constructor (options) {
    super(options)
    this.driver = null
  }
}

setWorldConstructor(CustomWorld)

Before(async function () {
  this.driver = await new Builder().forBrowser('chrome').build()
})

After(async function () {
  if (this.driver) {
    await this.driver.quit()
    this.driver = null
  }
})
```

`cucumber.json` – binden Sie die Setup-Datei **zuerst** ein, damit das Plugin Selenium patcht, bevor irgendein Step ausgeführt wird:

```json
{
  "default": {
    "import": [
      "features/support/setup.js",
      "features/support/world.js",
      "features/support/steps.js"
    ],
    "paths": ["features/*.feature"],
    "format": ["progress"]
  }
}
```

Ausführen:

```bash
cucumber-js --config cucumber.json
```

### Einfaches Node-Skript (ohne Test-Runner) {#plain-node-script-no-test-runner}

Wenn Sie `node tests/google.test.js` direkt ausführen, gibt es keinen Runner, in den sich das Plugin automatisch einklinken kann. Standardmäßig erhalten Sie im Dashboard einen einzigen Test „Selenium Session“, der für das gesamte Skript steht: Wenn das Skript endet, wird er als bestanden abgeschlossen (oder behält den Status, den er bereits hatte), und seine Suite wird finalisiert, sodass das Dashboard den Lauf als beendet anzeigt. Ein Skript, das seinen Treiber beendet und einen neuen erstellt, bleibt dieser eine Test. Um eine benannte Testgrenze zu erhalten, rufen Sie `DevTools.startTest` / `endTest` um Ihre Arbeit herum auf; ein mit `startTest` geöffneter Test wird durch Ihr eigenes `endTest` geschlossen, nicht am Skriptende:

```js
// tests/google.test.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until, Key } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 },
  headless: false
})

async function run () {
  DevTools.startTest('search Google for Selenium')   // optional - benennt die Testzeile

  const driver = await new Builder().forBrowser('chrome').build()
  try {
    await driver.get('https://www.google.com')
    const searchBox = await driver.findElement(By.name('q'))
    await searchBox.sendKeys('Selenium WebDriver JavaScript', Key.ENTER)
    await driver.wait(until.titleContains('Selenium'), 10000)
    DevTools.endTest('passed')
  } catch (err) {
    DevTools.endTest('failed')
    throw err
  } finally {
    await driver.quit()
  }
}

run()
```

```bash
node tests/google.test.js
```

> Verwenden Sie `startTest` / `endTest` nur für einfache Node-Skripte. Unter Mocha / Jest / Cucumber weiß das Plugin bereits, wann jeder Test beginnt und endet – ein manueller Aufruf würde doppelte Zeilen erzeugen.

</TabItem>
<TabItem value="python" label="Python">

### pytest {#pytest}

In Ihre Testdateien kommt nichts – das Plugin wird automatisch erkannt, und ein Flag schaltet es für den Lauf ein:

```bash
pytest --devtools tests/              # live dashboard
pytest --devtools-trace tests/        # write a trace archive instead (implies --devtools)
```

Oder legen Sie die Wahl fest, damit sich niemand das Flag merken muss:

```toml title="pyproject.toml"
[tool.pytest.ini_options]
devtools = true
# devtools_trace = true                          # Trace-Archiv statt Dashboard
# devtools_trace_granularity = "test"            # ... ein Archiv pro Test
# devtools_trace_policy = "retain-on-failure"    # ... nur Fehlgeschlagenes behalten
```

Eine `pytest.ini` mit einem `[pytest]`-Abschnitt akzeptiert dieselben Schlüssel. Die beiden Trace-Einstellungen werden unter [Wie viele Archive und welche behalten werden](#how-many-archives-and-which-ones-to-keep) behandelt.

Die Erfassung ist immer Opt-in – die Installation des Pakets darf niemals das Verhalten einer bestehenden Suite verändern. Der Unterschied liegt nur darin, *wie* Sie zustimmen:

| Wie Sie zustimmen | Geltungsbereich |
|---|---|
| `--devtools` / `--devtools-trace` | dieser Lauf |
| `devtools` / `devtools_trace` in `[tool.pytest.ini_options]` | dieses Projekt |
| `DEVTOOLS_ENABLE=1` (oder `DEVTOOLS_PORT=<n>`, das sich zudem mit einem bereits laufenden Dashboard verbindet) | diese Shell – für CI |

Die höchste Ebene gewinnt: CLI, dann ini, dann Umgebung. `pytest -o devtools=false` schaltet einen Projektstandard für einen einzelnen Lauf ab, weshalb es kein `--no-devtools` gibt. `DEVTOOLS_TRACE=1` wählt den Trace-Modus, schaltet die Erfassung aber **nicht** von selbst ein, sodass ein Export für Ihre eigenen Skripte niemals einen pytest-Lauf erfasst, den Sie nicht angefordert haben.

Im Live-Modus öffnet sich das Dashboard in einem eigenen Browserfenster und **bleibt nach dem Lauf geöffnet**, damit Sie untersuchen können, was passiert ist; schließen Sie es (oder `Ctrl-C`), um zu beenden. Zwei Arten von Läufen bleiben auch bei Zustimmung unerfasst: `--collect-only`, bei dem nichts ausgeführt wird, und ein Lauf, der keine Tests gesammelt hat – ein vertippter Pfad würde Ihr Terminal sonst vor einem leeren Dashboard parken.

### Einfaches Python-Skript (ohne Test-Runner) {#plain-python-script-no-test-runner}

Zwei Zeilen um Ihren bestehenden Selenium-Code:

```python title="login.py"
import selenium_devtools as devtools
from selenium import webdriver

devtools.enable()                     # Dashboard öffnen, jeden Befehl erfassen
# devtools.enable(trace=True)         # oder: eine trace.zip schreiben und kein Fenster öffnen

driver = webdriver.Chrome()
driver.get('https://the-internet.herokuapp.com/login')
driver.find_element('id', 'username').send_keys('tomsmith')
driver.quit()

devtools.wait_for_dashboard_close()   # UI zum Untersuchen offen halten (No-op, wenn kein Fenster offen ist)
devtools.disable()
```

Wenn das Backend nicht gestartet oder erreicht werden kann, protokolliert `enable()` eine Warnung und gibt `None` zurück. Die Erfassung wird übersprungen und Ihre Tests laufen trotzdem – ein fehlendes Dashboard lässt niemals eine Suite fehlschlagen.

### Parallele Läufe (`pytest -n`) {#parallel-runs-pytest--n}

**pytest-xdist funktioniert ohne zusätzliche Konfiguration.** Jeder Prozess, der in einen Lauf berichtet, muss sich auf eine Run-ID einigen, sonst behandelt das Backend jede Verbindung als neuen Lauf und löscht, was der vorherige erfasst hat. Mit xdist einigen sie sich: Das Plugin wird auch im **Controller** geladen, und das Aktivieren der Erfassung dort ermittelt die ID, bevor xdist Worker startet – Worker sind Kindprozesse und erben sie daher.

Was tatsächlich als separate Läufe erscheint: zwei unabhängige `pytest`-Aufrufe oder ein ohne die Umgebung gestarteter Worker. Exportieren Sie `DEVTOOLS_RUN_ID` selbst, um solche Prozesse zu einem Lauf zusammenzuführen.

### Laufsteuerung (Run, Rerun, Run-all) {#run-controls-run-rerun-run-all}

Alle drei funktionieren unter pytest und für ein einfaches Skript. Ein Rerun ist keine Nachricht an den laufenden Prozess: Das Backend startet einen neuen aus einem Befehl, den der Adapter beim Start veröffentlicht, und eine Steuerung, die es nicht bedienen kann, bleibt mit Begründung deaktiviert.

- Unter pytest wählt jede Steuerung ihre Zeile per **nodeid** aus (`file.py`, `file.py::Class`, `file.py::Class::test`), mit dem Interpreter, der Ihre Tests ausgeführt hat. Bei einem einfachen Skript starten alle drei das Skript neu.
- Optionen, die einen Lauf eingrenzen, werden bei einem gezielten Rerun verworfen: `-k`, `-m`, `--deselect`, `--lf`/`--ff`/`--sw` und `-n`/`--dist`. Ein verbleibender Filter könnte den benannten Test nur auf nichts eingrenzen, was pytest als sauberes Beenden meldet.
- Der Rerun startet im **rootdir** von pytest, und positionale Pfade im Run-all-Befehl werden absolut gemacht. Eine Option mit einem *relativen* Pfad (`-c`, `--junitxml`) wird bei einem Rerun relativ zum rootdir aufgelöst.
- Ein Rerun berichtet in **das Dashboard, in dem Sie die Schaltfläche gedrückt haben**, und öffnet kein zweites Fenster. Run-all behält Ihren ursprünglichen Aufruf auch nach einem gezielten Rerun bei.

Zwei Einschränkungen: Ein Dashboard, das bereits lief, als Sie sich verbunden haben, behält das Verzeichnis, in dem es gestartet wurde, und unter `pytest -n` gehört der Zustand des Dashboards dem Worker, der sich zuletzt verbunden hat.

### Preserve & Rerun {#preserve--rerun}

Eine fehlgeschlagene Zeile hat neben Rerun eine zweite Schaltfläche. Sie erstellt einen Snapshot des Versuchs, führt den Test erneut aus, und der Tab **Compare** vergleicht beide: Befehle, Konsole und Netzwerk nebeneinander. Der Snapshot wird erstellt, bevor der Rerun beginnt; ein Preserve, nachdem sich ein neuer Lauf verbunden hat, wird abgelehnt (HTTP 409). Ein einfacher Rerun verwirft alle Baselines, sodass der Compare-Tab nach einem gewöhnlichen Rerun verschwindet.

</TabItem>
</Tabs>

## Konfigurationsoptionen {#configuration-options}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| Option | Typ | Standard | Beschreibung |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | Port für den DevTools-Backend-Server. Wird automatisch erhöht, wenn er bereits belegt ist. |
| `hostname` | `string` | `'localhost'` | Hostname, an den sich der Backend-Server bindet. |
| `openUi` | `boolean` | `true` | Öffnet die DevTools-UI automatisch in einem neuen Chrome-Fenster. Für CI auf `false` setzen. |
| `captureScreenshots` | `boolean` | `true` | Erfasst nach jedem erfolgreichen WebDriver-Befehl einen Screenshot. |
| `headless` | `boolean` | `false` | Führt den **Test**-Browser headless aus (injiziert `--headless=old`). Das DevTools-UI-Fenster ist nicht betroffen. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | `.webm`-Videoaufzeichnung pro Sitzung. Die Optionen entsprechen der Seite [WebdriverIO Screencast](/docs/devtools/wdio/screencast). |
| `rerunCommand` | `string` | auto | Befehlsvorlage für den Rerun pro Test. `{{testName}}` wird ersetzt. Wird aus dem argv des Runners abgeleitet, falls weggelassen. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` öffnet die DevTools-UI; `trace` überspringt sie und schreibt stattdessen ein portables Artefakt; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) schreibt nur das Artefakt-Manifest, keinen Trace. Siehe [Trace-Modus](/docs/devtools/wdio/trace-mode). Überschreibt `openUi`. |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Layout des Trace-Artefakts. Gilt nur bei `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Ein Trace pro Sitzung / Spec-Datei / Test. `'test'` schreibt jeden nach `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Gilt nur bei `mode: 'trace'`. Siehe [Trace-Modus](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Welche Traces behalten werden. Wird mit `traceGranularity: 'test'` kombiniert. Gilt nur bei `mode: 'trace'`. |
| `filmstrip` | `boolean` | `true` | Zeichnet einen dichten, kontinuierlichen Screencast in den Trace auf, um im Player Bild für Bild zu scrubben. Gilt nur bei `mode: 'trace'`. Der abfragende Recorder überspringt einen Takt, während ein Befehl oder eine Erfassung pro Aktion den Treiber belegt (sobald das neueste Bild drei Intervalle alt ist, fragt er trotzdem ab, sodass die längste Lücke etwa drei Intervalle plus ein Screenshot beträgt; niemals während eines Klicks, einer Eingabe oder einer Erfassung), und übernimmt den Screenshot jeder Erfassung pro Aktion als Bild, sodass seine Abfragen sich nicht vor dem Test einreihen. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Speichert die von den Seiten verwendeten Stylesheets und Schriften, sodass der Player sie aus dem Archiv statt von der Website wiedergibt; `'none'` speichert nichts. Bilder werden immer von der Website wiedergegeben. Gilt nur bei `mode: 'trace'`. Siehe [Trace-Modus](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Trace-Modus + `traceGranularity: 'test'`. Screenshot pro Test, inline an Allure angehängt (`image/png`) über `allure-js-commons`, wenn ein Allure-Runner-Adapter aktiv ist. |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Trace-Modus + `traceGranularity: 'test'`. Screencast-Video pro Test, gemäß der angegebenen Policy behalten, inline an Allure angehängt (`video/webm`) über `allure-js-commons`, wenn ein Allure-Runner-Adapter aktiv ist. |
| `emitArtifactsManifest` | `boolean` | auto | Schreibt das Manifest `devtools-artifacts-<sessionId>.json` – den generischen Index, den Reporter/CI nutzen, um erzeugte Artefakte zu finden – neben den Trace. Standardmäßig aus; **aktiviert sich automatisch**, wenn eine `allure-js-commons`-Runtime aktiv ist. Nur im Trace-Modus. |
| `captureAssertions` | `boolean` | `true` | Erfasst `node:assert`-, Jest-`expect`- und Chai-Assertions (bestandene und fehlgeschlagene) als Aktionszeilen im Trace. Siehe [Assertions](#assertions). Zum Deaktivieren auf `false` setzen. |
| `recordOrder` | `boolean` | `false` | Zeichnet die Reihenfolge auf, in der jede Seite ihre `fetch`/XHR-Antworten, Timer, Animation-Frames und Eingabeereignisse gesehen hat, und wo jeder Befehl darin lag (ein zusätzlicher Seitenaufruf pro Befehl); wird mit einem gesicherten Test und in Trace-Dateien aufbewahrt. Replay network spielt dann in dieser Reihenfolge ab. Siehe [Die Reihenfolge von Seitenereignissen aufzeichnen](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | Ersetzt den Wert von Passwortfeldern in der wiedergegebenen Seite durch `••••` und schwärzt das darin Eingetippte sowie die Werte der Header `Authorization`, `Proxy-Authorization`, `Cookie` und `Set-Cookie` in Befehlszeilen, Netzwerk, Konsole und Trace, im Live- wie im Trace-Modus. `false` schaltet beides ab ([siehe Passwortmaskierung](/docs/devtools/dashboard#password-masking) und [Schwärzung von Geheimnissen](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Maskiert in der wiedergegebenen Seite zusätzlich Text und Wert jedes Elements, auf das diese CSS-Selektoren passen, sowie alles darin. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Werte, die in allem, was Dashboard und Trace erhalten, durch `••••` ersetzt werden, zusätzlich zu den eingetippten Passwörtern, die `maskInputs` schwärzt: Befehlszeilen, Konsole, Netzwerk, DOM, Quellen. `{ env: 'NAME' }` liest den Wert beim Start aus dieser Variablen; ein Wert unter 4 Zeichen wird mit einer Warnung ignoriert ([siehe Schwärzung von Geheimnissen](/docs/devtools/dashboard#secret-redaction)) |

```js
DevTools.configure({
  port: 3000,
  hostname: 'localhost',
  headless: false,
  openUi: true
})
```

> `port` und `hostname` wirken nur, bevor das Backend startet, was beim Erstellen des ersten Treibers geschieht; rufen Sie `DevTools.configure(...)` also davor auf. Ein späterer Aufruf ignoriert sie mit einer Warnung. Ein Rerun behält das Backend seines Elternprozesses, unabhängig davon, was sie angeben.

> **Für CI** setzen Sie sowohl `headless: true` (Test-Browser ausblenden) als auch `openUi: false` (nicht versuchen, das Dashboard-Fenster zu öffnen – CI-Umgebungen haben kein Display). Das Backend läuft auf dem konfigurierten Port weiter, sodass Sie die UI bei Bedarf später noch öffnen können.

### Assertions {#assertions}

Bestandene und fehlgeschlagene Assertions erscheinen als Zeilen in der Actions-Liste und im Trace, und Fehlschläge landen im Errors-Tab:

- **`node:assert`:** `assert.equal(actual, expected)` ist eine `assert.equal`-Zeile mit **expected** und **actual**.
- **Jests globales `expect`:** Jeder Matcher-Aufruf ist eine nach dem Aufruf benannte Zeile, etwa `expect.toBe`, `expect.not.toBe` oder `expect.resolves.toEqual`. Eine fehlgeschlagene Zeile enthält Jests Meldung und die Werte, die der Matcher verglichen hat. Ein `expect`, das eine Spec importiert (`import { expect } from '@jest/globals'`), ist ein eigenes und wird nicht erfasst.
- **Chai:** `expect(x).to.equal(y)` und `x.should.equal(y)` sind `expect.equal`-Zeilen (`expect.not.equal` bei Negation), und `assert.equal(a, b)` ist eine `assert.equal`-Zeile. Die Chai-Kopie, die Ihre Specs auflösen, wird erfasst; ein Chai-Plugin, das nach dem Laden des Adapters registriert wird, nicht.

Eine Assertion auf einen von der Seite gelesenen Wert benennt das Element, aus dem er gelesen wurde, sodass das Auswählen der Zeile dieses Element umrahmt: `expect(await heading.getText()).toBe('Secure Area')` enthält den Locator, über den `heading` gefunden wurde. Die eigenen Fehler und Ausgaben von Jest und Chai bleiben unverändert.

</TabItem>
<TabItem value="python" label="Python">

Es gibt kein Options-Objekt – nichts DevTools-Spezifisches muss in Ihrem Testcode erscheinen. Unter pytest konfigurieren Sie den Adapter so, wie Sie pytest konfigurieren; ein Skript übergibt Keyword-Argumente an `enable()`; alles ohne Flag ist eine Umgebungsvariable.

| pytest-Flag | `[tool.pytest.ini_options]` | Wirkung |
|---|---|---|
| `--devtools` | `devtools = true` | Diesen Lauf erfassen und das Dashboard öffnen. |
| `--devtools-trace` | `devtools_trace = true` | Diesen Lauf erfassen und ein Trace-Archiv schreiben, statt ein Dashboard zu öffnen. Impliziert `--devtools`. |
| `--devtools-trace-resources <styles\|none>` | `devtools_trace_resources = none` | Trace-Modus: die von den Seiten verwendeten Stylesheets und Schriften speichern (`styles`, Standard) oder nichts (`none`). Siehe [Stylesheets und Schriften](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `--devtools-trace-granularity <session\|test>` | `devtools_trace_granularity = test` | Ein Archiv für den ganzen Lauf (`session`, Standard) oder eines pro Test. Impliziert `--devtools-trace`, sofern nicht ein expliziter `devtools_trace`-Wert Vorrang hat (siehe [die Vorrangtabelle](#how-many-archives-and-which-ones-to-keep)). |
| `--devtools-trace-policy <policy>` | `devtools_trace_policy = "retain-on-failure"` | Welche Archive es wert sind, behalten zu werden. Impliziert `--devtools-trace` auf dieselbe Weise. Siehe [Wie viele Archive und welche behalten werden](#how-many-archives-and-which-ones-to-keep). |
| `--devtools-no-mask-inputs` | `devtools_mask_inputs = false` | Passwortfelder in der wiedergegebenen Seite wie eingetippt aufzeichnen und das Schwärzen eingetippter Passwörter und Credential-Header in dem, was der Adapter sendet, einstellen. Siehe [Passwortmaskierung](/docs/devtools/dashboard#password-masking). |
| `--devtools-mask-selector <css>` (wiederholbar) | `devtools_mask_selectors` (einer pro Zeile) | Zusätzlich Text und Wert jedes Elements, auf das der Selektor passt, in der wiedergegebenen Seite maskieren. |
| `--devtools-record-order` | `devtools_record_order = true` | Die Reihenfolge der Antworten, Timer, Frames und Eingabeereignisse jeder Seite aufzeichnen und jeden Befehl darin einordnen, sodass Replay network in dieser Reihenfolge abspielt. Auch `record_order=True` in `enable()` und `DEVTOOLS_RECORD_ORDER=1`. Siehe [Die Reihenfolge von Seitenereignissen aufzeichnen](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `--devtools-secret <value>` (wiederholbar) | | Diesen Wert ab Beginn des Laufs aus allem schwärzen, was der Adapter sendet. Er wird aus den Run-all- und Rerun-Befehlen entfernt, die das Dashboard hält, sodass ein Dashboard-Rerun ihn nicht schwärzt; bevorzugen Sie `--devtools-secret-env`. Siehe [Schwärzung von Geheimnissen](/docs/devtools/dashboard#secret-redaction). |
| `--devtools-secret-env <NAME>` (wiederholbar) | `devtools_secret_envs` (Variablennamen, einer pro Zeile) | Den beim Start gelesenen Wert dieser Umgebungsvariablen schwärzen; ein Rerun erbt ihn. `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` bewirkt dasselbe. |

Die höchste Ebene gewinnt: CLI, dann ini, dann die Umgebung unten. `pytest -o devtools=false` schaltet einen Projektstandard für einen Lauf ab, und `pytest -o devtools_trace_policy=on` tut dasselbe für jede der anderen Optionen.

| Variable | Wirkung |
|---|---|
| `DEVTOOLS_ENABLE=1` | Erfassung einschalten, wenn kein Flag und keine ini-Option dies bereits getan hat. |
| `DEVTOOLS_PORT=<n>` | Mit einem Dashboard verbinden, das bereits auf diesem Port lauscht; stimmt ebenfalls zu. |
| `DEVTOOLS_HOST=<host>` | Host, unter dem das Dashboard erreicht wird (Standard `localhost`). |
| `DEVTOOLS_TRACE=1` | Ein Trace-Archiv schreiben, statt ein Dashboard zu öffnen. Wählt den Modus für ein einfaches Skript; unter pytest stimmt es den Lauf nicht von selbst zu. |
| `DEVTOOLS_TRACE_GRANULARITY=<session\|test>` | Trace-Modus: ein Archiv für den ganzen Lauf oder eines pro Test. Ambient, wählt daher nie von selbst den Trace-Modus – kombinieren Sie es mit `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_TRACE_RESOURCES=none` | Trace-Modus: keine Stylesheets oder Schriften im Archiv speichern. |
| `DEVTOOLS_TRACE_POLICY=<policy>` | Trace-Modus: welche Archive es wert sind, behalten zu werden. Ambient, wählt daher nie von selbst den Trace-Modus – kombinieren Sie es mit `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_FILMSTRIP=0` | Trace-Modus: den dichten Filmstreifen aus dem Archiv weglassen. |
| `DEVTOOLS_A11Y=0` | Trace-Modus: den A11y-Baum und die Element-Rechtecke pro Aktion überspringen. |
| `DEVTOOLS_MASK_INPUTS=0` | Passwortfelder in der wiedergegebenen Seite wie eingetippt aufzeichnen und das Schwärzen eingetippter Passwörter und Credential-Header in dem, was der Adapter sendet, einstellen. |
| `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` | Die beim Start gelesenen Werte dieser Umgebungsvariablen aus allem schwärzen, was der Adapter sendet. |
| `DEVTOOLS_MASK_SELECTORS=.a,.b` | Kommagetrennte CSS-Selektoren, deren Treffer in der wiedergegebenen Seite ebenfalls maskiert werden. |
| `DEVTOOLS_OPEN=0` | Das Dashboard-Fenster nicht öffnen (CI). |
| `DEVTOOLS_BIDI=0` | BiDi deaktivieren und damit die Konsolen- und Netzwerkerfassung. |
| `DEVTOOLS_RUN_ID=<id>` | Mehrere Prozesse zu einem Lauf zusammenführen. |
| `DEVTOOLS_BACKEND_CMD=<cmd>` | Das Backend mit einem expliziten Befehl statt des ermittelten starten. |

Für Sie gesetzt statt von Ihnen (aufgeführt, damit ein unerwarteter Wert erkennbar ist): `DEVTOOLS_RUNNER_CWD`, `DEVTOOLS_APP_REUSE` / `DEVTOOLS_APP_HOST` / `DEVTOOLS_APP_PORT` und `DEVTOOLS_RERUN_LAUNCH_COMMAND`.

Das Backend ist eine Node-Anwendung, daher **muss Node.js 22.23.4+, 24.22.1+ oder 26.15.1+ in jedem Modus verfügbar sein** (die ersten Releases mit dem CA-Store-Fix für die Kompromittierung der eMudhra-Intermediate-CA und auf 26 die ersten mit dem `JSON.parse`-Fix für CVE-2026-143945; die ungeraden Linien 23 und 25 werden abgelehnt) – selbst im Trace-Modus, in dem sich nie ein Dashboard-Fenster öffnet. Es geht nicht nur um die UI: Der Seiten-Collector wird vom Backend bereitgestellt, der gesamte Ereignisstrom läuft über dessen WebSocket, und im Trace-Modus erstellt es auch das Archiv. `enable()` prüft vorab auf Node und benennt, was fehlt, statt später mit einem Spawn-Timeout zu scheitern. Der Adapter findet oder startet das Backend für Sie, in dieser Reihenfolge: ein Backend, das diesen Lauf als Rerun gestartet hat, dann `DEVTOOLS_PORT` (Verbinden), dann `DEVTOOLS_BACKEND_CMD`, dann das durch `selenium-devtools install-backend` installierte Backend, dann `npx @wdio/devtools-backend@<pinned version>`. Die festgelegte Version ist pro Adapter-Release fixiert, sodass das Backend immer den Wire-Vertrag des Adapters spricht. Das Backend stellt auch die Seitenskripte bereit, die der Adapter nach jedem Befehl ausführt (die Bereitschaftsprüfung des Collectors, seine Injektion und sein Drain sowie das Auslesen der Navigations-Timings), sodass es dieselben Skripte sind, die die JavaScript-Adapter ausführen. Ein Backend, das Sie selbst starten oder mit dem Sie sich über `DEVTOOLS_PORT` oder `DEVTOOLS_BACKEND_CMD` verbinden, muss mindestens so neu sein wie die festgelegte Version des Adapters: Bei einem älteren protokolliert der Lauf eine Warnung und fährt ohne DOM-Replay und Navigations-Timings fort. Siehe [das Backend eigenständig betreiben](/docs/devtools/dashboard#running-the-backend-on-its-own), wenn Sie es lieber selbst verwalten möchten, oder richten Sie `DEVTOOLS_PORT` auf eines, das bereits läuft – dann ist kein lokales Node nötig.

### Assertions {#assertions-1}

Bestandene und fehlgeschlagene `assert`-Anweisungen erscheinen als Zeilen mit **expected** und **actual**, und Fehlschläge landen im Errors-Tab. Pythons `assert` ist eine Anweisung und kein Aufruf, daher gibt es – anders als beim `node:assert`-Patching des Node-Adapters – nichts zu umhüllen; das Ergebnis kommt vom Runner.

Eine Assertion-Zeile benennt auch das Element, aus dem ihr Wert gelesen wurde, sodass das Auswählen der Zeile dieses Element umrahmt: `assert heading.text == "Secure Area"` enthält den Locator, über den `heading` gefunden wurde, ebenso ein Wert aus `get_attribute`, `is_displayed` oder jedem anderen Element-Lesevorgang. Es zählt nur ein Lesevorgang, der früher im selben Test stattfand. Ein von der Seite selbst gelesener Wert, etwa `driver.title` oder `driver.current_url`, benennt kein Element, selbst wenn der Text eines Elements gleich lautet.

**Unter pytest** stammen die Werte vom Assertion-Rewriter, sodass jede Zeile echte Operanden enthält. Das Erfassen *bestandener* Assertions benötigt pytests `enable_assertion_pass_hook`, den das Plugin selbst einschaltet. Eine Einschränkung: pytest entscheidet pro Modul *beim Umschreiben*, ob dieser Hook ausgegeben wird, sodass ein Modul, dessen umgeschriebener Bytecode vor der Installation des Plugins gecacht wurde, weiterhin nur Fehlschläge meldet. Der Adapter weist beim Sammeln einmal darauf hin und nennt den zu löschenden Cache – das ist **nicht** immer der `__pycache__` neben Ihren Tests, da `sys.pycache_prefix` (standardmäßig beim System-Python von macOS gesetzt) jedes umgeschriebene Modul in einen zentralen Baum schickt.

**In einem einfachen Skript** gibt es keinen Rewriter, daher stammen die Ergebnisse aus den Line-Events des Interpreters, und die Werte werden aus dem Frame gelesen, der gleich das assert ausführt. Nur Lesevorgänge, die keinen Code von Ihnen ausführen können, werden aufgelöst: Ein Literal oder eine lokale Variable wird aufgelöst, ein Attribut oder ein Aufruf nicht, denn eine zweite Auswertung von `driver.current_url` würde einen weiteren WebDriver-Befehl auslösen. Eine Assertion, deren beobachteter Wert auf diese Weise nicht gelesen werden konnte, benennt kein Element, da ein Raten allein anhand des erwarteten Werts ein Element umrahmen könnte, das einmal denselben Text hatte.

</TabItem>
</Tabs>

## Trace-Modus {#trace-mode}

Headless-Erfassungspfad in **beiden Sprachen** – es öffnet sich kein DevTools-UI-Fenster, und der Lauf schreibt ein portables Trace-Archiv in einen Ordner `test-results/`, mit derselben Form wie das WebdriverIO-Trace-Artefakt. Die beiden unterscheiden sich nur darin, wie viel vom Artefakt Sie anpassen können und wer es erstellt.

`DEVTOOLS_CAPTURE_TIMING=1` bei einem Lauf im Trace-Modus misst in beiden Sprachen die Zeit jeder Erfassung pro Aktion. Wenn der Trace geschrieben wird, gibt der Lauf eine Tabelle pro Probe auf stderr aus und hängt die Rohdatensätze an `capture-timing-<pid>.ndjson` neben dem Trace an. Es misst nur; siehe [Erfassungskosten messen](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Am Sitzungsende schreibt der Adapter `trace-<sessionId>.zip` (oder ein Verzeichnis) selbst nach `test-results/` neben dem ermittelten Test-/Konfigurationsverzeichnis.

```js
DevTools.configure({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // optional; Standard 'zip'
})
```

Die Port-Bindung des Backends, das UI-Fenster und die Option `screencast` werden im Trace-Modus alle übersprungen. Für die vollständige Funktionsreferenz (Artefaktinhalte, Viewer, mobiles Testen, wann `zip` vs. `ndjson-directory` zu wählen ist) siehe die [Seite zum Trace-Modus](/docs/devtools/wdio/trace-mode).

### Artefakte pro Test und Aufbewahrung {#per-test-artifacts-and-retention}

Bei `traceGranularity: 'test'` erhält jeder Test seinen eigenen Artefaktordner, und `tracePolicy` entscheidet, welche behalten werden (z. B. `retain-on-failure`). In diesem Modus können Sie auch pro Test einen `screenshot` (PNG) und ein `video` (`.webm`) erfassen und einen dichten `filmstrip` aktivieren, der für Bild-für-Bild-Scrubbing in den Trace aufgezeichnet wird. Wenn ein `allure-js-commons`-Runner-Adapter aktiv ist, werden Traces / Screenshots / Videos pro Test inline an den Allure-Bericht angehängt (und `emitArtifactsManifest` aktiviert sich automatisch); andernfalls werden sie nach `test-results/` geschrieben und im Manifest erfasst.

```js
DevTools.configure({
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure',
  filmstrip: true,
  screenshot: 'only-on-failure',
  video: 'retain-on-failure'
})
```

</TabItem>
<TabItem value="python" label="Python">

Es gibt kein Options-Objekt zu setzen – ein Flag unter pytest, ein Keyword-Argument in einem Skript:

```bash
pytest --devtools-trace tests/        # impliziert --devtools
DEVTOOLS_TRACE=1 python3 login.py     # einfaches Skript; entspricht devtools.enable(trace=True)
```

```python title="login.py"
devtools.enable(trace=True)           # eine trace.zip schreiben, statt ein Dashboard zu öffnen
```

Das Archiv landet in `test-results/` neben der Testdatei, aus der der erste erfasste Befehl stammt – demselben Verzeichnis, in das Screencast-Videos bereits schreiben – und heißt `trace-<sessionId>.zip` oder ist nach jedem Test benannt, wenn Sie [ein Archiv pro Test](#how-many-archives-and-which-ones-to-keep) anfordern. Wenn kein Befehl eine Quellposition aus Ihrem Code enthielt, wird auf `test-results/` im aktuellen Verzeichnis zurückgegriffen.

**Es öffnet sich kein Dashboard-Fenster.** Das Artefakt ist die Ausgabe, und ein Live-Lauf blockiert am Fenster, bis Sie es schließen – ein Fenster würde das Schreiben einer Datei in eine interaktive Sitzung verwandeln. Das Backend startet trotzdem, denn es ist das, was das Archiv *erstellt*: Die Trace-Transformationen sind TypeScript, daher fragt ein Python-Lauf das Backend danach, statt eine zweite Kopie davon mitzuliefern. Das ist der einzige Unterschied zum backendfreien Trace-Modus des JavaScript-Adapters und der Grund, warum [Node.js 22.23.4+, 24.22.1+ oder 26.15.1+ in jedem Modus erforderlich ist](#configuration-options).

Der Trace-Modus erfasst die Seite (einen Screenshot plus den A11y-Baum auf einer Seite) nur nach einem Befehl, der sie verändern kann, wie es der JavaScript-Adapter tut. Ein Lese-, Warte- oder Suchvorgang (`find_element`, `.text`, `is_displayed()`, `is_enabled()`, `current_url`, `title`, `get_attribute`, ...) macht keinen Screenshot, und seine Zeile zeigt die Erfassung des letzten Befehls, der einen gemacht hat. Ein Befehl, von dem der Adapter nicht weiß, dass er nur liest, wird erfasst, also auch ein Skript oder eine `actions`-Kette, die die Seite bewegt. Der erste Befehl jedes Tests mit einer Zeile im Trace wird auch dann erfasst, wenn er liest, sodass ein Test, der mit Lesevorgängen beginnt, ein Bild hat; und wenn auf die letzte Erfassung eines Tests Lesevorgänge folgen, macht das Testende eine weitere, die zum Zeitpunkt jener Erfassung gestempelt wird und sie ersetzt. Bei einer nativen App besteht die Erfassung aus Screenshot und Page Source.

Ohne gepushten Screencast (eine native App, Safari, Firefox) wird der Filmstreifen aus diesen Screenshots erstellt, sodass ein Befehl ohne Erfassung dennoch eine nur für den Filmstreifen machen kann, ohne Zeilen-Screenshot und ohne A11y-Baum: jeder Befehl eines `WebDriverWait`, der zurückkehrt (eine Abfrage, die eine Ausnahme wirft, etwa `NoSuchElementException`, macht keine), und jeder andere Lesevorgang, sobald 200 ms (das Abfrageintervall des JavaScript-Adapters) seit dem letzten Bild vergangen sind. Die Erfassung am Testende ist ebenfalls ein Bild, sodass der Filmstreifen dort endet, wo der Test endete.

Über die oben beschriebenen Befehlszeilen, Screenshots und Selektoren, Konsole und Netzwerk hinaus enthält das Archiv:

| Im Archiv | Standard | Deaktivieren |
|---|---|---|
| DOM-Zeitreise – der Mutationsstrom, den der Player Schritt für Schritt wiedergibt | an | - |
| Dichter Filmstreifen – die Screencast-Bilder, in den Trace übernommen statt eines `.webm` | an | `DEVTOOLS_FILMSTRIP=0` |
| A11y-Baum und Element-Overlay – neben jedem erfassten Befehl gelesen, mit je zwei zusätzlichen Roundtrips | an | `DEVTOOLS_A11Y=0` |

Der Trace-Modus kodiert kein `.webm`, braucht also kein `ffmpeg` – die Bilder *sind* der Filmstreifen.

**Der Export wird angefordert, wenn der Lauf endet, nicht wenn der Prozess beendet wird** – pytest fordert ihn bei `sessionfinish` an, und `disable()` eines Skripts exportiert, bevor es den Transport schließt, sodass die CI das Artefakt erhält, unabhängig davon, ob jemals ein Fenster beteiligt war.

### Wie viele Archive und welche behalten werden {#how-many-archives-and-which-ones-to-keep}

Zwei Einstellungen entscheiden das, und keine hat außerhalb des Trace-Modus eine Bedeutung.

**Granularität** – wie viele Archive der Lauf schreibt:

| `--devtools-trace-granularity` | Ergebnis |
|---|---|
| `session` (Standard) | Ein Archiv für den ganzen Lauf. |
| `test` | Ein Archiv pro Test, jedes nur mit den eigenen Befehlen, Konsole, Netzwerk, DOM-Mutationen, A11y-Bäumen und Screencast-Bildern dieses Tests. |

Einen Wert `spec` gibt es hier bewusst nicht. Die Spec dieses Adapters *ist* seine Testdatei, sodass ein dritter Name stillschweigend nur einen der beiden obigen bedeuten könnte.

**Policy** – welche dieser Archive behalten werden:

| `--devtools-trace-policy` | Ergebnis |
|---|---|
| `on` (Standard) | Alles behalten. |
| `retain-on-failure` | Nur Fehlgeschlagenes behalten. |
| `retain-on-first-failure`, `on-first-retry`, `on-all-retries`, `retain-on-failure-and-retries` | Akzeptiert, verhalten sich aber derzeit **genau wie `retain-on-failure`**. |

Diese letzten vier berücksichtigen Wiederholungen noch nicht, und das sollte klar gesagt werden, statt es anhand eines erwarteten Archivs zu entdecken: Nichts, was dieser Adapter überträgt, enthält eine Versuchsnummer, sodass ein wiederholter Test sein eigenes früheres Ergebnis überschreibt und die wiederholungsbezogene Frage gar nicht gestellt werden kann. Das Backend protokolliert diese Einschränkung, statt etwas anderes vorzutäuschen. Wählen Sie eine davon nur, wenn Sie `retain-on-failure` unter einem Namen möchten, der später mehr bedeuten wird.

Die beiden lassen sich kombinieren:

| Granularität | Policy | Was Sie erhalten |
|---|---|---|
| `test` | `retain-on-failure` | Nur die fehlgeschlagenen Tests. |
| `session` | `retain-on-failure` | Das Archiv des ganzen Laufs, falls darin etwas fehlgeschlagen ist. |
| beliebig | `on` | Alles. |

Jedes bei `test`-Granularität behaltene Archiv ist nach seinem Test benannt (`trace-<test>-<hash>.zip`, wobei der Hash aus der nodeid des Tests gebildet wird, damit sich zwei parametrisierte Fälle mit gleichem Titel nicht gegenseitig überschreiben). Ein Lauf, der nichts behält, schreibt überhaupt nichts, und genau das ist der Sinn – die verbleibenden Archive sind die, die es wert sind, geöffnet zu werden, und ein abgelehnter Export ist die funktionierende Policy, kein Fehler.

Für einen Lauf setzen:

```bash
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

Oder festschreiben, damit ein Mitwirkender, der das Projekt klont, ohne Hinweis auf dieselbe Weise erfasst:

```ini title="pytest.ini"
[pytest]
devtools_trace = true
devtools_trace_granularity = test
devtools_trace_policy = retain-on-failure
```

`[tool.pytest.ini_options]` in `pyproject.toml` akzeptiert dieselben Schlüssel, und `pytest -o devtools_trace_policy=on tests/` überschreibt einen davon für einen einzelnen Lauf, ohne die Datei zu bearbeiten. Eine vollständig kommentierte Version – jede Einstellung und jede Umgebungsvariable mit ihrem Zweck – befindet sich im Repo unter [`examples/selenium-py/pytest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py/pytest).

Ein einfaches Skript übergibt dieselben beiden als Keyword-Argumente:

```python title="login.py"
devtools.enable(trace_granularity='test', trace_policy='retain-on-failure')
```

**Die explizite Angabe einer der beiden wählt den Trace-Modus.** Das CLI-Flag, die ini-Option und das `enable()`-Argument implizieren ihn alle, da eine Policy oder Granularität im Live-Modus bedeutungslos ist und deren Berücksichtigung ohne den Modus stillschweigend verwerfen würde, was Sie angefordert haben. `DEVTOOLS_TRACE_POLICY` und `DEVTOOLS_TRACE_GRANULARITY` tun dies bewusst **nicht**: Eine exportierte Variable ist ambient und könnte für ein anderes Skript in derselben Shell gesetzt worden sein, sodass ein Umschalten eines Live-Laufs in den Trace-Modus auf dieser Grundlage das Dashboard wegnehmen würde, auf das niemand verzichten wollte – kombinieren Sie sie mit `DEVTOOLS_TRACE=1`. Ein Lauf, der eine exportierte Trace-Einstellung letztlich ignoriert, protokolliert eine Warnung, statt Sie ein nie erschienenes Archiv bemerken zu lassen.

Unter pytest hat ein expliziter `devtools_trace`-Wert auf seiner eigenen Ebene und darunter Vorrang vor dieser Implikation, sodass `pytest -o devtools_trace=false` einen Live-Lauf aus einem Projekt erhält, dessen ini-Datei eine Policy oder Granularität festschreibt. Die Kommandozeile (die `--devtools-trace*`-Flags und `-o`) ist eine Ebene, die ini-Datei die nächste, und die erste zutreffende Zeile unten entscheidet:

| Der Trace-Modus wird entschieden durch | Ergebnis |
|---|---|
| `--devtools-trace` | an |
| `-o devtools_trace=<bool>` | dieser Wert |
| `--devtools-trace-policy` / `--devtools-trace-granularity` oder `-o` für eine davon | an |
| `devtools_trace` in der ini-Datei | dieser Wert |
| eine Policy oder Granularität in der ini-Datei | an |
| `DEVTOOLS_TRACE` | von `enable()` gelesen, wenn nichts davon entschieden hat |

Es gibt kein Flag für „Trace aus“, daher sagt die Kommandozeile es mit `-o devtools_trace=false`. Eine Policy oder Granularität ohne Trace-Modus hat keine Wirkung, schaltet die Erfassung nicht von selbst ein, und der Lauf protokolliert eine Warnung, die sie benennt.

</TabItem>
</Tabs>

### Den Trace ansehen {#viewing-the-trace}

Öffnen Sie jede Trace-`.zip` im First-Party-Player – derselben DevTools-UI in einem eigenen **Player**-Modus:

```bash
npx show-trace path/to/trace.zip      # in einem Projekt, das den Adapter installiert
npx show-trace test-results/          # ein Ordner mit Zips pro Test, nach Test aufgelistet
pnpm show-trace path/to/trace.zip     # aus dem devtools-Monorepo
```

Das `show-trace`-Binary wird mit `@wdio/selenium-devtools` ausgeliefert und ist daher in jedem Projekt verfügbar, das es installiert – ohne zusätzliche Abhängigkeit. Ein Python-Projekt installiert keinen JavaScript-Adapter, aber derselbe Player wird mit dem Backend ausgeliefert, das der Adapter bereits für Sie abruft: `npx -p @wdio/devtools-backend show-trace path/to/trace.zip`.

Da der Selenium-Adapter den **DOM-Mutationsstrom** der Seite und pro Befehl einen Element-/Accessibility-Snapshot neben jedem Screenshot erfasst, nutzt ein Selenium-Trace den vollen Funktionsumfang des Players – DOM-Zeitreise, den A11y-Tab und das Pick-Locator-Overlay, den Transcript-Tab mit Copy-for-LLM, die Cucumber-Verschachtelung Feature → Scenario → Step und die scrubbare Zeitleiste. Ein Python-Trace enthält denselben Mutationsstrom und Snapshot pro Aktion (das Element-/A11y-Auslesen gibt es dort nur im Trace-Modus, standardmäßig aktiviert); die Gherkin-Verschachtelung ist der einzige Eintrag ohne pytest-Entsprechung.

Der Trace verwendet ein portables NDJSON-Schema, sodass sich dieselbe `.zip` (oder dasselbe Verzeichnis) auch in anderen kompatiblen Trace-Viewern öffnen lässt. Die vollständige Anleitung finden Sie auf der Seite **[Trace Player](/docs/devtools/trace-player)**.

Um einen Trace ohne Installation zu öffnen oder einen Link darauf zu teilen, verwenden Sie den [gehosteten Player](/docs/devtools/trace-player#hosted-player) unter [trace.webdriver.io](https://trace.webdriver.io): Er parst die Zip in Ihrem Browser-Tab und lädt nichts hoch, öffnet eine Zip von einer URL mit `?trace=<url>`, und ein [Link](/docs/devtools/trace-player#links) kann die Aktion und den Tab angeben, die geöffnet werden sollen.

## Öffentliche API {#public-api}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure(opts)             // Laufzeitoptionen setzen (siehe oben)
DevTools.startTest(name, meta?)      // eine benannte Testgrenze markieren (nur einfache Node-Skripte)
DevTools.endTest('passed'|'failed'|'skipped'|'pending')
```

Unter Mocha / Jest / Cucumber klinkt sich das Plugin automatisch in den Lebenszyklus des Runners ein, daher brauchen Sie `startTest` / `endTest` nicht manuell – ein Aufruf würde doppelte Zeilen erzeugen.

</TabItem>
<TabItem value="python" label="Python">

```python
import selenium_devtools as devtools

devtools.enable()                     # verbinden und instrumentieren; idempotent
devtools.disable()                    # abbauen; zweimaliger Aufruf ist sicher
devtools.wait_for_dashboard_close()   # blockieren, bis das Fenster geschlossen ist
devtools.get_capturer()               # der aktive SessionCapturer oder None
devtools.dashboard_url()              # die URL, unter der das Dashboard bereitgestellt wird
devtools.export_trace()               # das Trace-Archiv jetzt schreiben (nur Trace-Modus)
```

`enable()` akzeptiert optional `host` und `port` sowie Keyword-Argumente:

```python
devtools.enable(trace=True)                            # eine trace.zip schreiben; kein Fenster öffnen
devtools.enable(trace=True, filmstrip=False)           # ... ohne den dichten Filmstreifen
devtools.enable(trace=True, a11y=False)                # ... ohne das Element-/A11y-Auslesen pro Aktion
devtools.enable(trace_granularity='test')              # ... ein Archiv pro Test (impliziert trace=True)
devtools.enable(trace_policy='retain-on-failure')      # ... nur Fehlgeschlagenes behalten (impliziert trace=True)
```

`filmstrip` und `a11y` gelten nur für den Trace-Modus und sind jeweils standardmäßig aktiviert (`DEVTOOLS_FILMSTRIP` / `DEVTOOLS_A11Y` setzen dasselbe über die Umgebung). `trace` fällt auf `DEVTOOLS_TRACE` zurück. `trace_granularity` und `trace_policy` fallen auf `DEVTOOLS_TRACE_GRANULARITY` / `DEVTOOLS_TRACE_POLICY` zurück, und die Übergabe einer der beiden schaltet den Trace-Modus von selbst ein – siehe [Wie viele Archive und welche behalten werden](#how-many-archives-and-which-ones-to-keep). Ein Wert außerhalb der akzeptierten Menge erzeugt eine Warnung und fällt auf den Standard zurück, statt später als fehlende Datei entdeckt zu werden.

Unter pytest steuert das Plugin all dies über `--devtools` / `--devtools-trace` (oder die entsprechende ini-Option oder `DEVTOOLS_ENABLE=1`), und die Testgrenzen stammen aus pytests eigenen Hooks – es gibt kein `startTest` / `endTest`-Äquivalent zum Aufrufen.

</TabItem>
</Tabs>

## Beispiele {#examples}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Funktionierende Beispiele befinden sich im obersten `examples/`-Verzeichnis des Repos. Bauen Sie den Workspace einmal (`pnpm install && pnpm build`) und führen Sie sie dann vom Repo-Root aus. `pnpm demo:selenium` führt das Standardbeispiel (Cucumber) aus; die Varianten pro Runner sind:

| Verzeichnis | Runner | Befehl |
|-----------|--------|---------|
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha | `pnpm --filter @wdio/selenium-devtools example:mocha` |
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha + allure-mocha | `pnpm --filter @wdio/selenium-devtools example:mocha:allure` |
| [`examples/selenium-js/jest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/jest) | Jest | `pnpm --filter @wdio/selenium-devtools example:jest` |
| [`examples/selenium-js/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/cucumber) | Cucumber | `pnpm demo:selenium` |
| [`examples/selenium-js/mobile/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mobile) | Mocha auf Appium | `pnpm demo:selenium:mobile` |

</TabItem>
<TabItem value="python" label="Python">

Die Python-Beispiele befinden sich in [`examples/selenium-py/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py). Installieren Sie den Adapter und bauen Sie den Workspace einmal (`pnpm install && pnpm build`, damit das Backend existiert) und führen Sie sie dann vom Repo-Root aus. Die Demos rufen einfach `python3` auf, daher muss der Adapter in diesen Interpreter installiert sein: `python3 -m venv .venv && source .venv/bin/activate && pip install -e packages/selenium-devtools-py`.

| Beispiel | Was es zeigt | Befehl |
|---|---|---|
| `scripts/web_form.py` | Das dreizeilige Setup für ein einfaches Skript | `pnpm demo:python` |
| `scripts/login.py` | Ein längeres Skript: Navigation, Formular ausfüllen, Assertions | `pnpm demo:python:login` |
| `mobile/android/`, `mobile/ios/` | Appium: die Android-Uhr-App oder die iOS-Einstellungen mit `DEVTOOLS_MOBILE_PLATFORM=ios` (zuerst `pip install -r examples/selenium-py/requirements-mobile.txt`) | `pnpm demo:python:mobile` |
| `pytest/` | pytest mit einer Klasse und einem Test auf Modulebene, plus eine `pytest.ini`, die `devtools = true` festschreibt und jede andere Einstellung mit ihrer Wirkung kommentiert. Es läuft live; `DEVTOOLS_MODE=trace` schaltet es über die eigene `conftest.py` des Beispiels auf ein Archiv pro fehlgeschlagenem Test um (der Adapter selbst liest `DEVTOOLS_MODE` nicht) | `pnpm demo:python:pytest` |

</TabItem>
</Tabs>

## Funktionen {#features}

Der Selenium-Adapter bietet in beiden Sprachen dieselbe DevTools-UI-Erfahrung wie WebdriverIO. Jede der folgenden Funktionen wird automatisch ohne funktionsspezifische Konfiguration erfasst – mit dem grundlegenden `DevTools.configure({})` in JavaScript oder `pytest --devtools` in Python. Konsole und Netzwerk werden über Seleniums BiDi-Handler gestreamt, in JavaScript mit einem injizierten Collector als Fallback. Die Links führen zur vollständigen Referenz jeder Funktion.

- **[Interaktives Wiederholen & Visualisieren von Tests](/docs/devtools/wdio/interactive-test-rerunning)** – Live-Browservorschau, Screenshots pro Befehl und Test-/Suite-Wiederholung mit einem Klick
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** – Snapshot eines fehlschlagenden Tests erstellen, ihn erneut ausführen und beide Läufe nebeneinander vergleichen
- **[Multi-Framework-Unterstützung](/docs/devtools/wdio/multi-framework-support)** – Erkennt in JavaScript automatisch Mocha, Jest, Cucumber oder ein einfaches Skript; in Python pytest oder ein einfaches Skript
- **[Konsolen-Logs](/docs/devtools/wdio/console-logs)** – Browser-Konsolenausgabe erfassen und untersuchen
- **[Netzwerk-Logs](/docs/devtools/wdio/network-logs)** – API-Aufrufe und Netzwerkaktivität überwachen
- **[Metadaten](/docs/devtools/wdio/metadata)** – Sitzungs-Capabilities, Umgebung und Timing pro Browsersitzung
- **[TestLens](/docs/devtools/wdio/testlens)** – Von jedem Befehl zur Quellzeile springen, die ihn ausgelöst hat
- **[Sitzungs-Screencast](/docs/devtools/wdio/screencast)** – Automatische Videoaufzeichnung von Browsersitzungen
- **Navigations-Timings** – Nach jedem Navigationsbefehl werden Load-/DOM-Ready-/Response-Timings, Ressourcenzahlen, Cookies und Dokumentinformationen an die Zeile dieses Befehls angehängt. Die Zusammenfassung der Zeile zeigt die Ladezeit in Millisekunden mit zwei Nachkommastellen, etwa `246.40 ms`; die Timings in voller Genauigkeit bleiben in den Performance-Daten der Zeile
- **[Trace-Modus](/docs/devtools/wdio/trace-mode)** – Headless-Erfassung, die eine portable `trace.zip` erzeugt (kein UI-Fenster), in beiden Sprachen, mit Aufteilung und Aufbewahrung pro Test in beiden (`traceGranularity` / `tracePolicy` in JavaScript; `--devtools-trace-granularity` / `--devtools-trace-policy` in Python). `screenshot` / `video` pro Test und der Inline-Anhang an Allure bleiben JavaScript vorbehalten; siehe [Trace-Modus](#trace-mode)

In JavaScript ist der Screencast die einzige Funktion mit eigenen Optionen (siehe [Konfigurationsoptionen](#configuration-options)):

```js
DevTools.configure({ screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 } })
```

In Python erreicht auch die eigene Ausgabe des Laufs den Console-Tab: Python-`logging`-Datensätze (die von Selenium und die des Adapters) und die `print()`-Ausgabe des Tests, die per Tee weitergeleitet wird, sodass Ihr Terminal sie weiterhin anzeigt.

In Python benötigt der Screencast keine Konfiguration: Chrome streamt Bilder über CDP, andere Browser greifen auf den Screenshot jedes Befehls zurück, und das Kodieren des `.webm` benötigt `ffmpeg` im `PATH`. Im Trace-Modus werden dieselben Bilder statt eines `.webm` zum dichten Filmstreifen des Archivs, sodass nichts kodiert wird und `ffmpeg` nicht benötigt wird; ohne gepushten Stream wird dieser Filmstreifen aus den Screenshots der erfassten Befehle sowie aus Warte-Abfragen und Lesevorgängen höchstens alle 200 ms erstellt (siehe [Trace-Modus](#trace-mode)).

## Funktionsweise {#how-it-works}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Das Plugin patcht beim Import die Prototypen `Builder`, `WebDriver` und `WebElement` von `selenium-webdriver`:

- **`Builder.build()`** – nach der Erstellung wird der Treiber beim Session-Capturer registriert und das DevTools-Backend in einem abgekoppelten Kindprozess gestartet.
- **Jede öffentliche `WebDriver`- / `WebElement`-Methode** – wird mit Befehlserfassung umhüllt (Argumente + Ergebnis + Screenshot + Aufrufquelle).
- **`WebDriver.quit()`** – ein abgewarteter Cleanup-Hook schließt die Screencast-Kodierung, den WebSocket-Puffer und die finalen Metadaten ab, bevor das ursprüngliche quit ausgeführt wird.

Wenn BiDi verfügbar ist (Chrome ≥114), werden Konsolen-Logs, JavaScript-Exceptions und Netzwerkereignisse direkt über die Selenium-BiDi-Handler gestreamt. Andernfalls greift das Plugin auf ein injiziertes browserseitiges Collector-Skript zurück, sodass auch eine Safari- oder Appium-Sitzung jede Anfrage auflistet, aus zwei seiteneigenen Quellen. Ein `fetch`- / `XMLHttpRequest`-Aufruf läuft über den Patch des Collectors und enthält Methode, Header, Status und Body. Jeder andere Ladevorgang (das Dokument, Skripte, Styles, Bilder, Schriften) stammt aus dem Resource-Timing-Puffer der Seite mit Timing und Größe, aber ohne Header oder Body und bei Safari ohne Status; der Network-Tab weist bei jeder solchen Zeile darauf hin.

Ein `driver.wait()` ist eine Zeile, benannt nach dem, worauf gewartet wurde, mit den von seiner Bedingung ausgelösten Befehlen darunter verschachtelt statt einer Zeile pro Abfrage; siehe [Waits](/docs/devtools/wdio/trace-mode#waits).

Der seitenseitige Collector wird beim Dokumentstart über BiDi (`script.addPreloadScript`) registriert, sodass jede Seite sich instrumentiert, bevor eines ihrer eigenen Skripte läuft; ohne BiDi wird stattdessen nach jeder Navigation ein `<script>` injiziert. Er zeichnet den **DOM-Mutationsstrom** der Seite und pro Befehl einen Element-/Accessibility-Snapshot auf, sodass ein Trace genug enthält, um das Live-DOM bei jedem Schritt wiederherzustellen (Zuordnung pro Navigation) – das ermöglicht die DOM-Zeitreise und den A11y-Tab des Players statt einer reinen Screenshot-Wiedergabe.

</TabItem>
<TabItem value="python" label="Python">

Es gibt keine Prototypen zu patchen, daher umhüllt der Python-Adapter die eine Methode, durch die jeder Befehl läuft, sowie Seleniums Warteschleife:

- **`WebDriver.execute()`** – der einzige Engpass, durch den jeder Befehl läuft. Auch Element-Methoden delegieren dorthin (`self._parent.execute`), sodass `click`, `send_keys` und `text` von demselben Wrapper erfasst werden, ohne die Element-Klassen anzufassen.
- **`WebDriverWait.until()` / `until_not()`** – ein Wait ist eine clientseitige Schleife, die `execute` nur als ihre Abfragen sieht, daher wird sie ebenfalls gepatcht: Sie wird zu einer Zeile, benannt nach dem, worauf gewartet wurde, mit den von ihrer Bedingung ausgelösten Befehlen darunter verschachtelt, und ein abgelaufener Wait ist eine fehlgeschlagene Zeile mit der `TimeoutException`. Siehe [Waits](/docs/devtools/wdio/trace-mode#waits).
- **Sitzungs-Setup** – beim ersten echten Befehl wird der Treiber registriert, Metadaten werden gesendet, und BiDi, der Collector und der Screencast werden scharfgeschaltet.
- **`quit()`** – wird abgefangen, bevor die Sitzung abgebaut wird, sodass der Screencast kodiert und die letzten Bilder geschrieben werden, solange der Treiber noch existiert.

Konsole, JavaScript-Exceptions und Netzwerk werden über Seleniums BiDi-Schicht (4.44+) gestreamt, die der Adapter für Sie aktiviert, indem er die Capability `webSocketUrl` in die `newSession`-Anfrage injiziert. Wo der Treiber überhaupt kein BiDi bereitstellt (Safari und jede von Appium bediente Sitzung), füllt stattdessen der injizierte Seiten-Collector den Network-Tab, aus zwei seiteneigenen Quellen. Ein `fetch`- / `XMLHttpRequest`-Aufruf läuft über seinen Patch und enthält Methode, Header, Status und Body. Jeder andere Ladevorgang stammt aus dem Resource-Timing-Puffer des Dokuments mit Timing und Größe, aber ohne Header oder Body und bei Safari ohne Status.

Der **DOM-Mutationsstrom** stammt vom selben browserseitigen Collector wie bei JavaScript, beim Dokumentstart über BiDi registriert, sodass eine Seite sich instrumentiert, bevor eines ihrer eigenen Skripte läuft. Bei deaktiviertem BiDi (`DEVTOOLS_BIDI=0`) wird der Collector stattdessen pro Dokument per `<script>` injiziert. Auf Chrome wird der Screencast vom Browser über einen eigenen CDP-WebSocket gepusht – getrennt vom Befehlskanal der Sitzung, was einen echten Bildstrom sicher macht, obwohl eine Selenium-Sitzung nicht threadsicher ist.

</TabItem>
</Tabs>

## Mobil (Appium) {#mobile-appium}

Appium-Sitzungen werden in beiden Sprachen im Live- und im Trace-Modus erfasst. Eine Sitzung in einem mobilen Browser wird wie eine Desktop-Sitzung erfasst; eine native App liefert Befehle, Screenshots und Elementdaten aus dem XML-Baum der Plattform, ohne DOM: Im Trace-Modus werden Elementliste und Accessibility-Baum jeder Aktion aus dem Page Source der App erstellt, der neben ihrem Screenshot gelesen wird, was unter iOS den Großteil der Erfassungskosten ausmacht. Der Python-Adapter sendet den Page Source an das Dashboard-Backend, das sie beim Schreiben des Traces erstellt. Dieser Adapter entscheidet anhand der Start-Capabilities, sodass die Webview-Hälfte einer Hybrid-App so erfasst wird, als wäre sie noch nativ (nur der WebdriverIO-Service folgt Kontextwechseln).

Probieren Sie es mit `pnpm demo:selenium:mobile` (JavaScript) oder `pnpm demo:python:mobile` (Python) aus, ausgeführt vom Root eines gebauten Checkouts des devtools-Repos (Setup-Schritte unter [Ein Beispiel ausführen](/docs/devtools/mobile#running-an-example)). `DEVTOOLS_MOBILE_PLATFORM=ios` führt die iOS-Spec aus, und `DEVTOOLS_MOBILE=web` steuert den eigenen Browser des Geräts. Die Voraussetzungen stehen in [`examples/MOBILE.md`](https://github.com/webdriverio/devtools/blob/main/examples/MOBILE.md); die vollständige Mobile-Referenz finden Sie auf der [Seite zum mobilen Testen](/docs/devtools/mobile). Das Netzwerk einer nativen App wird erfasst, wenn die Sitzung `appium:intercept: true` setzt und Appium das Plugin appium-interceptor ausführt; siehe [Netzwerk nativer Apps](/docs/devtools/mobile#native-app-network).

## Einschränkungen {#limitations}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| Einschränkung | Detail |
|-----------|--------|
| Rerun einzelner Cucumber-Steps | Cucumbers `--name`-Filter zielt auf Szenarien, nicht auf einzelne Gherkin-Steps. Der Rerun pro Step im Dashboard ist unter Cucumber deaktiviert. |
| Hinweis zum Headless-Modus | `headless: true` injiziert `--headless=old`; `--headless=new` erzeugt im Screencast komplett schwarze CDP-Bilder. |
| Anfänglicher Viewport | Das Snapshot-iframe des Dashboards fällt auf 1280×800 zurück, bis die erste Navigation abgeschlossen ist und der browserseitige Collector den echten Viewport meldet. |
| Parallele Worker | Jest/Vitest-Worker-Prozesse laden jeweils das Plugin und berichten als separater Lauf, sodass das Dashboard nur den Zustand des neuesten Workers behält. Führen Sie seriell aus (`--runInBand`), um einen einzigen Dashboard-Lauf zu erhalten. |
| Safari im Live-Modus | Safari liefert synthetische Eingaben nur an sein vorderstes Fenster und meldet trotzdem Erfolg, sodass Eingaben, die erfolgen, während ein anderes Fenster vorne ist, nirgends ankommen. Auf Safari öffnet das Plugin das Dashboard hinter dem Browser und holt vor jedem Element-Klick, jeder Tasteneingabe, jedem Clear oder Submit das eigene Fenster der Sitzung nach vorne. Der Trace-Modus öffnet kein Fenster und ist nicht betroffen. |

</TabItem>
<TabItem value="python" label="Python">

| Einschränkung | Detail |
|-----------|--------|
| Kein Screenshot, Video oder Allure-Anhang pro Test | **Trace-Archive** pro Test werden unterstützt (`--devtools-trace-granularity test`), aber die Optionen `screenshot` und `video` pro Test des JavaScript-Adapters und sein Inline-Anhang über `allure-js-commons` haben keine Python-Entsprechung – die Archive sind die Artefakte. |
| Wiederholungsbezogene Aufbewahrung eingeschränkt | `retain-on-first-failure`, `on-first-retry`, `on-all-retries` und `retain-on-failure-and-retries` werden akzeptiert, verhalten sich aber genau wie `retain-on-failure`: Nichts in der Übertragung enthält eine Versuchsnummer, sodass ein wiederholter Test sein eigenes früheres Ergebnis überschreibt. Das Backend protokolliert diese Einschränkung. |
| Node ist in jedem Modus erforderlich | Das Backend ist eine Node-Anwendung – es stellt den Seiten-Collector bereit, transportiert den Ereignisstrom und erstellt das Trace-Archiv –, daher muss Node.js 22.23.4+, 24.22.1+ oder 26.15.1+ selbst im Trace-Modus vorhanden sein, in dem sich kein Fenster öffnet. Der Adapter findet oder startet es für Sie. |
| Browser-Optionen liegen bei Ihnen | Es gibt keine `headless`-Option; konfigurieren Sie Chrome wie gewohnt über Seleniums eigenes `Options`-Objekt. |
| Video im Live-Modus braucht ffmpeg | Ohne `ffmpeg` im `PATH` wird die `.webm`-Kodierung mit einer Warnung statt eines Fehlers übersprungen. Der Trace-Modus kodiert nichts – seine Bilder gehen in den Filmstreifen –, daher braucht er nie ffmpeg. |

</TabItem>
</Tabs>