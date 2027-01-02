---
id: debug-appium-tests
title: Appium-Tests debuggen
description: "Zeichnen Sie einen Appium-Testlauf Schritt für Schritt auf, mit einem Screenshot und dem Elementbaum der App nach jedem Schritt, der den Bildschirm verändert, und spielen Sie ihn nach einem Fehlschlag erneut ab – auf Android und iOS, auf Ihrem Rechner und in der CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Ein fehlschlagender Appium-Test liefert Ihnen einen Fehler, etwa einen `NoSuchElementError` oder ein Warten mit Zeitüberschreitung, aber nicht, was der Bildschirm zeigte oder welche Elemente in diesem Moment darauf zu sehen waren. [WebdriverIO DevTools](/docs/devtools) zeichnet einen Appium-Testlauf Schritt für Schritt auf: jeden Befehl mit seinen Argumenten und seinem Ergebnis und, nach jedem Befehl, der den Bildschirm verändern kann (ein Tippen, eine Texteingabe, ein Wischen), einen Screenshot sowie – bei einer nativen App – den Elementbaum, den die App zu diesem Zeitpunkt hatte. Sie spielen die Aufzeichnung nach dem Lauf ab und können so nachvollziehen, warum ein Test fehlgeschlagen ist, ohne ihn erneut auszuführen. Das funktioniert mit WebdriverIO, Selenium (JavaScript), Nightwatch und Python mit dem Appium-Client, auf Android und iOS, für native Apps, hybride Apps und mobile Browser. Es läuft auf Ihrem Rechner und in Ihrer CI, und die Aufzeichnung ist eine Datei, die Sie behalten.

## Was eine Aufzeichnung enthält {#what-a-recording-contains}

| Sitzung | Jeder Schritt enthält |
| --- | --- |
| **Native App** | den Befehl, seinen Screenshot sowie den Elementbaum und den Accessibility-Baum, die aus dem Page Source der App gelesen werden |
| **Mobiler Browser** (Chrome auf Android, Safari auf iOS) | den Befehl, seinen Screenshot, das DOM der Seite, Konsole und Netzwerkanfragen |
| **Hybride App** | native Schritte als App. Unter WebdriverIO werden Webview-Schritte als Seite aufgezeichnet, ohne Elementdaten pro Schritt; die anderen Adapter zeichnen Webview-Schritte als nativ auf |

Eine native App hat kein DOM und keine Konsole, und Appium liefert keine Netzwerkereignisse. Um die Anfragen einer nativen Android-App aufzulisten, fügen Sie das appium-interceptor-Plugin hinzu, wie unter [Native app network](/docs/devtools/mobile#native-app-network) beschrieben. Die Seite [Mobile Testing](/docs/devtools/mobile) enthält die vollständige Liste dessen, was jeder Adapter erfasst.

## DevTools einrichten {#set-up-devtools}

Die folgende Einrichtung zeichnet im **Trace-Modus** auf: Sie schreibt einen abspielbaren Trace pro Test und behält nur die fehlgeschlagenen Tests (Nightwatch schreibt einen pro Sitzung und behält alle). Im Trace-Modus erhalten native Schritte ihren Elementbaum. Starten Sie Appium wie gewohnt; die Beispiele gehen davon aus, dass es auf `127.0.0.1:4723` lauscht.

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npm install @wdio/devtools-service --save-dev
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    hostname: '127.0.0.1',
    port: 4723,
    capabilities: [{
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:app': '/path/to/app.apk',
        'wdio:enforceWebDriverClassic': true
    }],
    services: [
        ['devtools', { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }]
    ]
}
```

`'wdio:enforceWebDriverClassic': true` ist erforderlich, da die BiDi-Unterstützung von Appium nicht jeden Befehl implementiert, den DevTools verwendet. Alle Optionen finden Sie auf der Seite [WebdriverIO DevTools](/docs/devtools/wdio).

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npm install @wdio/selenium-devtools --save-dev
```

Konfigurieren Sie den Adapter in einem Modul, das Ihre Testdateien importieren, bevor sie einen Driver erstellen:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
    mode: 'trace',
    traceGranularity: 'test',
    tracePolicy: 'retain-on-failure'
})
```

```js title="test/app.test.js"
import './devtools.js'
import { Builder, By } from 'selenium-webdriver'

describe('app', function () {
    let driver

    before(async function () {
        driver = await new Builder()
            .usingServer('http://127.0.0.1:4723')
            .withCapabilities({
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            })
            .build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('opens the login screen', async function () {
        await driver.findElement(By.xpath('//*[@content-desc="Login"]')).click()
    })
})
```

Mocha, Jest und Cucumber funktionieren ohne weitere Einrichtung. Alle Optionen finden Sie auf der Seite [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
    selenium: {
        start_process: false,
        use_appium: true,
        host: '127.0.0.1',
        port: 4723,
        default_path_prefix: ''
    },
    test_settings: {
        default: {
            desiredCapabilities: {
                browserName: null,
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            },
            globals: nightwatchDevtools({ mode: 'trace', bidi: false })
        }
    }
}
```

Setzen Sie `browserName: null` für eine native App, da Nightwatch sonst Firefox einträgt. Dies schreibt einen Trace pro Sitzung; Traces pro Test und die Aufbewahrung sind unter [Debug Nightwatch Tests](/docs/devtools/debug-nightwatch-tests) beschrieben. Alle Optionen finden Sie auf der Seite [Nightwatch DevTools](/docs/devtools/nightwatch).

</TabItem>
<TabItem value="python" label="Python">

```sh
pip install selenium-devtools-py Appium-Python-Client
selenium-devtools install-backend
```

Unter pytest müssen Sie nichts in Ihre Testdateien einfügen. Ein gewöhnlicher Appium-Test:

```python title="tests/test_app.py"
import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy


@pytest.fixture
def driver():
    options = UiAutomator2Options()
    options.app = "/path/to/app.apk"
    driver = webdriver.Remote("http://127.0.0.1:4723", options=options)
    yield driver
    driver.quit()


def test_open_login(driver):
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Login").click()
```

Die Trace-Optionen werden im nächsten Abschnitt auf der Kommandozeile angegeben. Der Adapter benötigt Python 3.10+ und Node.js im `PATH` für den Trace-Writer. Alle Optionen finden Sie auf der Seite [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
</Tabs>

Verwenden Sie für iOS `'appium:automationName': 'XCUITest'` und die `.app` oder Bundle-ID Ihrer App. Geräteeinrichtung, Treiberversionen sowie Appium 3 oder 4 werden unter [Prerequisites](/docs/devtools/mobile#prerequisites) behandelt.

## Einen fehlgeschlagenen Appium-Test Schritt für Schritt abspielen {#replay-a-failed-appium-test-step-by-step}

Führen Sie den fehlschlagenden Test aus:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx wdio run wdio.conf.ts --spec test/specs/app.e2e.ts
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx mocha --timeout 120000 test/app.test.js
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx nightwatch tests/app.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/test_app.py
```

</TabItem>
</Tabs>

Der Trace jedes fehlgeschlagenen Tests wird in einen Ordner `test-results/` geschrieben: neben Ihrer WebdriverIO-Konfiguration (oder in `outputDir`, falls Sie eines festgelegt haben) und bei den anderen Adaptern neben den Testdateien. Mit den obigen Beispielen öffnen Sie ihn vom Projektstammverzeichnis aus im Trace-Player:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx show-trace test/test-results/
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx show-trace tests/test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace tests/test-results/
```

</TabItem>
</Tabs>

Der Player stellt die Aufzeichnung im Rahmen des Geräts dar, auf dem sie lief:

![A test of Android's Clock app in the trace player: the test's Appium commands on the left, the phone's screen in the middle, and the test code beside it](/img/devtools/mobile-tests.gif)

Dann:

1. Wählen Sie den fehlgeschlagenen Test aus. Seine Appium-Befehle sind darunter in der Reihenfolge ihrer Ausführung aufgelistet, und der fehlgeschlagene Befehl ist markiert.
2. Gehen Sie die Befehle schrittweise durch oder ziehen Sie entlang der Zeitleiste unter dem Bildschirm. Der Bildschirm zeigt den Screenshot, der nach dem ausgewählten Befehl aufgenommen wurde. Lesezugriffe, Wartevorgänge und Elementsuchen erzeugen keine eigene Aufnahme: Sie zeigen die des letzten Befehls, der den Bildschirm verändern konnte. Ein Wartevorgang mit Zeitüberschreitung zeigt die App daher so, wie sie zu Beginn des Wartens war, nicht zum Zeitpunkt des Abbruchs.
3. Nutzen Sie die Panels am rechten Rand, um die Ursache zu finden:

| Sie möchten wissen | Schauen Sie in |
| --- | --- |
| Den Fehler und die Zeile, die ihn ausgelöst hat | **Errors**, dann **Source**, um den Testcode zu sehen |
| Ob das gesuchte Element auf dem Bildschirm war, und unter welcher ID oder Bezeichnung | **A11y**, den Elementbaum der App beim ausgewählten Befehl |
| Womit der Befehl aufgerufen wurde und was er zurückgegeben hat | **Log** |
| Welche Anfragen die App gestellt hat (mobiler Browser oder eine native Android-App mit appium-interceptor) | **Network** |

Schlägt ein Selektor mit „element not found“ fehl, während der Screenshot das Element zeigt, bedeutet das meist, dass sich ID, Bezeichnung oder Text des Elements vom Selektor unterscheiden; der Tab **A11y** zeigt, was die App tatsächlich bereitstellt. Locators werden dort in der Appium-Form angezeigt, etwa `android=new UiSelector()…` oder `-ios predicate string:…`.

Um einen Trace ohne jegliche Installation zu öffnen, ziehen Sie den Ordner auf [trace.webdriver.io](https://trace.webdriver.io); die Datei wird in Ihrem Browser-Tab gelesen und nirgendwohin hochgeladen.

## Einen Test abspielen, der nur in der CI fehlschlägt {#replay-a-test-that-fails-only-in-ci}

Dieselbe Konfiguration funktioniert in der CI, wo sich kein Fenster öffnen kann. Laden Sie die `test-results/`-Ordner als Build-Artefakt hoch und öffnen Sie sie wie oben beschrieben; mit `retain-on-failure` hinterlässt ein erfolgreicher Lauf nichts zum Hochladen. Auf GitHub Actions:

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

Fügen Sie [secrets](/docs/devtools/dashboard#secret-redaction) für Passwörter, API-Tokens und andere Werte hinzu, bevor Sie einen Trace teilen.

## Einen instabilen Appium-Test debuggen {#debug-a-flaky-appium-test}

Ein instabiler (flaky) Test schlägt in einem Lauf fehl und ist im nächsten erfolgreich, oft weil ein Element noch nicht auf dem Bildschirm war, eine Animation noch lief oder die Tastatur das Ziel verdeckte. Behalten Sie den fehlgeschlagenen Versuch neben einem erfolgreichen und vergleichen Sie deren Schritte.

Mit WebdriverIO oder Selenium unter Mocha wiederholen Sie fehlgeschlagene Tests einmal und ändern die Policy so, dass jeder Test behalten wird, der eine Wiederholung benötigte:

```ts
{ mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
```

Jeder Versuch schreibt seinen eigenen Ordner, bei der Wiederholung mit dem Suffix `-retry1`. Öffnen Sie beide und suchen Sie den ersten Schritt, an dem sich die Screenshots oder der Elementbaum unterscheiden. Die Python- und Nightwatch-Adapter wissen nicht, welchen Versuch sie aufzeichnen; behalten Sie daher bei den Läufen, in denen Sie der Instabilität nachgehen, jeden Trace: `--devtools-trace-policy on` unter pytest. Die obige Nightwatch-Konfiguration behält bereits jeden Trace.

## Einen Lauf live beobachten {#watch-a-run-live}

Lassen Sie `mode: 'trace'` weg (bzw. unter pytest die `--devtools-trace-*`-Optionen und übergeben Sie stattdessen `--devtools`), um das DevTools-Dashboard zu öffnen, während der Test läuft. Es zeigt jeden Befehl und seinen Screenshot in dem Moment, in dem er ausgeführt wird. Der Elementbaum pro Schritt wird nur im Trace-Modus aufgezeichnet.

## Einen Fehler an einen Coding-Agenten übergeben {#hand-a-failure-to-a-coding-agent}

Jeder Trace enthält `transcript.md`, eine Markdown-Zusammenfassung der Befehle des Tests mit ihren Selektoren, Werten und Fehlern. Verweisen Sie Ihren Agenten auf den Trace des fehlgeschlagenen Tests und bitten Sie ihn, zuerst `transcript.md` zu lesen, oder klicken Sie im Tab **Transcript** des Players auf **Copy**. [AI Agents](/docs/ai-agents) behandelt den Rest dieser Einrichtung.

## Nächste Schritte {#next-steps}

- [Mobile Testing](/docs/devtools/mobile): was jeder Adapter auf Android und iOS erfasst, Netzwerk nativer Apps und die ausführbaren Mobile-Beispiele.
- [Trace Mode](/docs/devtools/wdio/trace-mode): alle Trace-Optionen, einschließlich Granularität und Aufbewahrung.
- [Trace Player](/docs/devtools/trace-player): die Tabs des Players, Tastenkürzel und teilbare Links.