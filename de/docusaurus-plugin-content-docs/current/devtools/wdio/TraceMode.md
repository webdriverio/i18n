---
id: trace-mode
title: Trace-Modus
description: "Headless-Trace-Artefakte mit dem DevTools-Trace-Modus erfassen und Format, Granularität, Aufbewahrung, Screenshots, Video und Assertions konfigurieren."
---

Headless-Erfassungspfad – es öffnet sich kein DevTools-UI-Fenster. Am Ende der Session schreibt der Adapter Trace-Artefakte in einen `test-results/`-Ordner: unter WebdriverIOs `outputDir` (oder `rootDir`), bei Selenium und Nightwatch neben die Testdatei, ersatzweise in das Konfigurationsverzeichnis und dann in das aktuelle Verzeichnis. Bei der Granularität `session` / `spec` ist das eine `trace-<sessionId>.zip` (oder ein Verzeichnis `trace-<sessionId>/`); bei der Granularität `test` erhält jeder Test einen eigenen Unterordner (siehe [Trace-Granularität](#trace-granularity--tracegranularity)). Das Artefakt ist portabel und enthält alles, was für Offline-Wiedergabe, Diffing durch KI-Agenten oder jeden anderen Konsumenten nötig ist, der eine Datei einer Live-UI vorzieht.

Der Trace-Modus **schließt den Live-Modus aus**. Wählen Sie einen pro Session: Menschen, die interaktiv debuggen, wollen Live; Agenten, die Läufe vergleichen, oder CI-Bots, die Artefakte sammeln, wollen Trace.

## Aktivieren {#enable}

```ts
// wdio.conf.ts
services: [
  [
    'devtools',
    {
      mode: 'trace',
      traceFormat: 'zip' // optional; 'zip' (default) | 'ndjson-directory'
    }
  ]
]
```

Der Trace-Modus benötigt WebDriver BiDi (Chrome 114+, Firefox 130+), das WebdriverIO automatisch aktiviert.

Wenn ein Worker fertig ist, gibt der WebdriverIO-Service unabhängig vom `logLevel` den Pfad jedes behaltenen Traces aus:

```text
DevTools trace saved to /path/to/project/test-results/trace-<sessionId>.zip
```

Ein Trace, gegen den eine [`tracePolicy`](#retention--tracepolicy) entschieden hat, wird weder geschrieben noch ausgegeben.

Zum Ausprobieren führen Sie das Mocha-Beispiel im Trace-Modus mit `DEVTOOLS_MODE=trace pnpm demo:wdio:mocha` aus; fügen Sie `DEVTOOLS_TRACE_GRANULARITY=test DEVTOOLS_TRACE_POLICY=retain-on-failure` für die Aufbewahrung pro Test hinzu. Die Konfiguration ist [`examples/wdio/mocha/wdio.conf.ts`](https://github.com/webdriverio/devtools/blob/main/examples/wdio/mocha/wdio.conf.ts).

Selenium und Nightwatch liefern dieselbe Trace-Pipeline – die frameworkspezifische Syntax zum Aktivieren finden Sie auf deren Adapter-Seiten: [Selenium](/docs/devtools/selenium#trace-mode) · [Nightwatch](/docs/devtools/nightwatch#trace-mode).

## Was das Artefakt enthält {#whats-inside-the-artifact}

| Datei | Inhalt |
|---|---|
| `trace.trace` | NDJSON-`context-options` + `before`- / `after`-Aktionsereignisse; eine Zeile pro Eintrag. Außerdem ein `frame-snapshot`-Ereignis pro Aktion für Viewer, die pro Aktion eine Seite rendern: eine Seite mit dem Screenshot dieser Aktion, deren `resourceOverrides` auf die Datei unter `resources/` verweist, statt das Bild ein zweites Mal zu speichern |
| `trace.network` | Netzwerkeinträge im HAR-Stil, einer pro Zeile; ein aus dem Resource-Timing-Puffer der Seite gelesener Eintrag (ohne BiDi, z. B. Safari oder Appium) trägt `_source: "resource-timing"` und `_resourceType` |
| `trace.mutations` | NDJSON-Stream der DOM-Mutationen hinter der DOM-Zeitreise; entfällt, wenn nichts erfasst wurde |
| `transcript.md` | Für Menschen/LLMs lesbare Markdown-Zusammenfassung mit Zeitangaben, Selektoren und Wert-Annotationen |
| `resources/page@<id>-<ts>.png` (oder `.jpeg`) | Screenshot bei jeder nutzerseitigen Aktion, benannt nach seinem tatsächlichen Bildformat |
| `resources/page@<id>-<ts>-elements.json` | Flache Liste der interagierbaren Elemente bei dieser Aktion |
| `resources/page@<id>-<ts>-snapshot.txt` | Nach Tiefe eingerückter Snapshot des Accessibility-Baums (KI-freundlich) |
| `resources/<sha1>.png` (oder `.jpeg`) | Dichte Filmstreifen-Frames, inhaltsadressiert, benannt nach ihrem tatsächlichen Bildformat |
| `resources/src@<sha1>.txt` | Erfasster Testquellcode für den Source-Tab |
| `resources/<sha1>` | Netzwerk-Antwortinhalte sowie die von den Seiten verwendeten Stylesheets und Schriftarten (siehe [`traceResources`](#stylesheets-and-fonts-traceresources)), inhaltsadressiert |
| `page-resources.ndjson` | Index der gespeicherten Stylesheets und Schriftarten, eine Zeile pro URL; entfällt, wenn nichts gespeichert wurde |

### Was als „Aktion“ zählt {#what-counts-as-an-action}

Befehle werden durch eine Allow-List gefiltert, bevor sie Trace-Einträge erzeugen. Beispiele, die im Trace landen:

- `url` / `get` → `Page.navigate`
- `click` → `Element.click`
- `setValue` / `sendKeys` → `Element.fill`
- `submit`, `clear`, `selectByVisibleText`, …

Die Locator-Auflösung (`$`, `$$`, `findElement(s)`), Seleniums `executeScript`-Polling und das `clearValue`, das `setValue` intern auslöst, sind bewusst ausgeschlossen: Sie stellen keine nutzerseitige Absicht dar und würden die Zeitleiste verrauschen. Explizite Waits (`waitFor*`, `waitUntil`, Nightwatch `waitForElement*`, Selenium `driver.wait`, Python `WebDriverWait`; siehe [Waits](#waits)), Element-Lesevorgänge (`getText`, `isDisplayed`, …), Seiten-Lesevorgänge wie `getTitle` sowie `execute` erscheinen dagegen. Die Allow-List ist `ACTION_MAP` in [`packages/shared/src/trace-actions.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/trace-actions.ts).

### Welche Aktionen die Seite erfassen {#which-actions-capture-the-page}

Eine Aktionszeile im Trace-Modus trägt eine Erfassung der Seite: einen Screenshot, den Accessibility-Baum und die Elementliste sowie bei einer nativen App den Seitenquelltext. Jede Erfassung kostet Seiten-Lesevorgänge über den Treiber, daher nimmt jeder Adapter eine nur für Befehle vor, die die Seite verändern können. Lesevorgänge und Waits (`getText`, `isDisplayed`, `waitForDisplayed`, …) sowie Assertions nehmen keine vor: Ihre Zeilen erscheinen trotzdem im Trace und zeigen die Erfassung des letzten Befehls, der eine vorgenommen hat. Der erste getracte Befehl jedes Tests wird auch dann erfasst, wenn er ein Lesevorgang ist, sodass ein Test, der mit einem Lesevorgang beginnt, einen Frame zum Anzeigen hat (bei Nightwatchs `describe`/`it`-Interface der erste Befehl jedes Moduls).

Selenium, Nightwatch und Python erfassen jeden anderen Befehl, einschließlich solcher, die navigieren können, ohne in der Allow-List zu stehen (`executeScript`, `actions`, Nightwatch `submitForm`), und nehmen am Ende eines Tests eine weitere Erfassung vor, wenn auf dessen letzte Erfassung Lesevorgänge folgen, sodass Lesevorgänge nach einem navigierenden Klick die Seite zeigen, zu der der Klick geführt hat.

### Waits {#waits}

Ein Wait, den der Test geschrieben hat, ist eine Zeile, benannt nach dem, worauf gewartet wurde: `Element.waitForExist` auf seinem Selektor für ein Warten auf einen Element-Locator, `Element.waitForDisplayed` für ein Warten auf die Sichtbarkeit eines Elements und `Browser.waitForFunction` für ein Warten auf jede andere Bedingung. Die Zeile erscheint, sobald der Wait beginnt, und wird aktualisiert, wenn er endet, sodass das Live-Dashboard einen langen Wait als laufend anzeigt, statt ihn erst nach seinem Ende aufzulisten. Ein Wait mit Timeout ist eine fehlgeschlagene Zeile mit dem Timeout – in der Actions-Liste, im Errors-Tab und im Trace.

Die Befehle, die die Bedingung des Waits abgesetzt hat, sind unter seiner Zeile verschachtelt, eine Zeile pro unterschiedlichem Aufruf statt einer pro Poll, im Live-Dashboard wie im Trace-Player. Sie sind standardmäßig eingeklappt und öffnen sich von selbst, wenn der Wait fehlgeschlagen ist oder die ausgewählte Zeile enthält. Der Chevron neben einem Wait ist ein eigener Button, sodass die Tastatur ihn erreicht (`Enter` oder `Space` klappt ihn auf oder zu), während `Enter` auf der Zeile weiterhin den Wait auswählt. Ein Wait, der innerhalb der Bedingung eines anderen Waits gestartet wird, ist unter diesem Wait verschachtelt.

Ein Befehl unter einem Wait, der fehlschlug, bevor der Wait erfolgreich war, etwa ein `getText` auf einem Element, das einen Moment später erscheint, ist ein Poll, über den der Wait hinweg erneut versucht hat, kein Fehler: Er wird neutral mit seinem Fehler in einem Tooltip angezeigt, öffnet den Wait nicht und wird im Errors-Tab, in den kopierten Fehlern und in den Fehlern des Traces ausgelassen. Unter einem Wait mit Timeout behalten dieselben Befehle ihre Fehler, da der letzte Poll das Timeout erklärt.

Was jeder Adapter anzeigt:

| Adapter | Waits | Unter dem Wait verschachtelt |
|---|---|---|
| WebdriverIO | `waitUntil` und die `waitFor*`-Familie | Die Befehle, die eine `waitUntil`-Bedingung abgesetzt hat, und die Polls eines Element-Waits (wie `isExisting`). |
| Nightwatch | `waitUntil` und die `waitForElement*`-Familie | Die Befehle, die eine `waitUntil`-Bedingung abgesetzt hat. Eine `waitForElement*`-Zeile hat keine Kinder: Nightwatch pollt das Element über seinen eigenen Transport, den das Plugin nicht sieht. |
| Selenium (JavaScript) | `driver.wait(...)`. `until.elementLocated` ist `waitForElementLocated` (`Element.waitForExist`) auf seinem Locator, `until.elementIsVisible` ist `waitForElementVisible` (`Element.waitForDisplayed`), und jede andere Bedingung ist `wait` (`Browser.waitForFunction`), beschriftet mit der Beschreibung der Bedingung. | Die Befehle, die die Bedingung abgesetzt hat. Die `findElement(s)`-Polls eines Element-Waits sind im Live-Dashboard verschachtelt, werden aber wie jede Locator-Suche im Trace ausgelassen. |
| Selenium (Python) | `WebDriverWait(...).until(...)` und `until_not(...)`. `EC.presence_of_element_located` ist `waitForElementLocated` (`Element.waitForExist`), `EC.visibility_of_element_located` ist `waitForElementVisible` (`Element.waitForDisplayed`), und jede andere Bedingung, jedes `until_not` eingeschlossen, ist `wait` (`Browser.waitForFunction`), beschriftet mit der Bedingung (eine `expected_conditions`-Bedingung mit ihrem Namen und ihren Argumenten). | Wie bei JavaScript. |

## Ausgabeformat — `traceFormat` {#output-format--traceformat}

```ts
{
  mode: 'trace',
  traceFormat: 'zip' | 'ndjson-directory'  // default: 'zip'
}
```

- **`zip`** (Standard) — ein einzelnes Archiv unter `test-results/trace-<sessionId>.zip`.
- **`ndjson-directory`** — dieselben Dateien entpackt in `test-results/trace-<sessionId>/`. Ein Entpackschritt weniger für skriptbasierte oder agentische Konsumenten, die das NDJSON direkt greppen / streamen wollen.

Die `zip` öffnet sich im hauseigenen [`show-trace`-Player](/docs/devtools/trace-player) oder im [gehosteten Player](/docs/devtools/trace-player#hosted-player) unter trace.webdriver.io; ein `ndjson-directory`-Trace öffnet sich in anderen kompatiblen Trace-Viewern, oder packen Sie es zuerst als Zip, um es in `show-trace` zu öffnen.

## Trace-Granularität — `traceGranularity` {#trace-granularity--tracegranularity}

Wie viele Trace-Artefakte ein Lauf erzeugt:

```ts
{
  mode: 'trace',
  traceGranularity: 'session' | 'spec' | 'test' // default: 'session'
}
```

| Wert | Ausgabe |
|---|---|
| `session` (Standard) | Ein Trace pro Worker/Session — `test-results/trace-<sessionId>.zip`. |
| `spec` | Ein Trace pro Spec-Datei, unter `test-results/trace-<spec>-<hash>-<sessionId8>.zip`. Kleiner, leichter zu navigieren. |
| `test` | Ein Trace **pro Test**, jeweils in einem eigenen Ordner: `test-results/<spec>-<title>-<browser>[-retry<N>]/trace.zip`. |

Bei der Granularität `test` wird der Ordnername aus dem Basisnamen der Spec, einem Slug des Testtitels, dem Browser und einem Suffix `-retry<N>` bei Wiederholungsversuchen gebildet – z. B. `test-results/login_e2e-logs-in-chrome/trace.zip`, mit einer ersten Wiederholung unter `test-results/login_e2e-logs-in-chrome-retry1/trace.zip`. Traces pro Test sind am besten navigierbar und lassen sich am besten mit einer Aufbewahrungsrichtlinie kombinieren, sodass nur die Traces geschrieben werden, die Sie interessieren.

Öffnen Sie den gesamten Lauf auf einmal mit `npx show-trace test-results/`: Der Player listet jeden Test mit seinem Ergebnis auf, Fehlschläge zuerst (siehe [Einen ganzen Lauf öffnen](/docs/devtools/trace-player#opening-a-whole-run)).

## Aufbewahrung — `tracePolicy` {#retention--tracepolicy}

Standardmäßig wird jeder Trace behalten (`'on'`). Um nur die interessanten zu behalten – ideal mit `traceGranularity: 'test'`:

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure' // default: 'on'
}
```

| Richtlinie | Behält den Trace, wenn… |
|---|---|
| `'on'` (Standard) | Immer — jeder Trace wird geschrieben. |
| `'retain-on-failure'` | Der **letzte** Versuch des Tests fehlgeschlagen ist. Eine Wiederholungsfolge aus Fehlschlag und anschließendem Erfolg endet mit `passed` und wird daher *nicht* behalten — Sie bewahren keinen Flake übermäßig auf, der schließlich grün wurde. |
| `'retain-on-first-failure'` | **Versuch 0** fehlgeschlagen ist, unabhängig davon, ob eine spätere Wiederholung erfolgreich war. |
| `'on-first-retry'` | Der Test mindestens einmal wiederholt wurde (ein Versuch 1 existiert). |
| `'on-all-retries'` | Irgendein Wiederholungsversuch (Versuch ≥ 1) existiert. |
| `'retain-on-failure-and-retries'` | Der letzte Versuch fehlgeschlagen ist **oder** der Test wiederholt wurde. |

Gegen einen nicht behaltenen Ausschnitt wird entschieden, und er wird nie auf die Festplatte geschrieben. Die wiederholungsbewussten Richtlinien stützen sich auf ein **Ergebnis-Ledger** pro Versuch, das der Adapter pro wiederholungsstabiler Test-ID führt, sodass `retain-on-failure` und `retain-on-first-failure` den richtigen Versuch auswerten. Wo ein Runner keine Wiederholungsinformationen pro Versuch bereitstellt, fällt jede Richtlinie außer `retain-on-failure` auf `retain-on-failure` zurück; ein Lauf ohne beobachtete Ergebnisse (z. B. ein einfaches Standalone-Skript) schlägt **offen** fehl und behält den Trace, statt zu riskieren, einen benötigten zu verwerfen.

> Wiederholungsbewusste Aufbewahrung ist für **WebdriverIO** (Mocha / Cucumber) und **Selenium** (Mocha) End-to-End verifiziert. Für **Nightwatch** funktioniert `retain-on-failure`, aber die anderen wiederholungsbewussten Richtlinien fallen darauf zurück, da Nightwatchs `--retries` einen Testfall intern erneut ausführt, ohne die Hooks pro Test erneut auszulösen. WDIOs prozessübergreifende `specFileRetries` liegen ebenfalls außerhalb des (pro Worker geführten) Ledgers. Details finden Sie auf der [Nightwatch-Adapter-Seite](/docs/devtools/nightwatch#trace-mode).

## Dichter Filmstreifen — `filmstrip` {#dense-filmstrip--filmstrip}

**Standardmäßig** zeichnet der Trace einen **dichten, kontinuierlichen** Screencast auf, sodass der Player eine flüssige Wiedergabe durchspult, statt von Frame zu Frame zu springen. Die dichten Frames liegen neben den Frames pro Aktion (die die DOM-Snapshots tragen). Setzen Sie `filmstrip: false`, um nur einen Frame pro Aktion aufzuzeichnen – ein kleinerer Trace ohne kontinuierlichen Recorder:

```ts
{
  mode: 'trace',
  filmstrip: false // opt out — one frame per action (default is true)
}
```

- Dichte Frames werden **zusätzlich** zu den Frames pro Aktion (die die DOM-Snapshots tragen) hinzugefügt, sodass keine DOM-Daten verloren gehen — wenn dichte Frames vorhanden sind, ersetzen sie beim Durchspulen den spärlichen Filmstreifen pro Aktion.
- Frames werden beim Export ausgedünnt (≥100 ms Abstand) und inhaltsadressiert, sodass identische Frames (ein statischer Wait) zu einer Ressource zusammenfallen. Der Live-Session-Puffer ist durch `screencast.maxBufferFrames` begrenzt (Standard 2000).
- Die Aufzeichnung nutzt den Screencast-Recorder — CDP-Push in Chrome/Chromium, Screenshot-Polling anderswo. In Nicht-Chrome-Browsern setzt das Polling viele `takeScreenshot`-Befehle ab; kombinieren Sie es mit der Option Ihres Reporters zum Stummschalten von Schritten (siehe [Allure-Integration](/docs/devtools/allure)).
- Der Polling-Recorder überspringt einen Tick, während ein Befehl oder eine Erfassung pro Aktion den Treiber belegt, damit sich seine Polls nicht vor dem Test anstauen. Sobald der neueste Frame drei Intervalle alt ist, pollt er trotzdem, sodass die längste Lücke etwa drei Intervalle plus einen Screenshot beträgt, aber nie während eines Klicks, einer Texteingabe oder einer Erfassung. Der Screenshot jeder Erfassung pro Aktion wird als Frame behalten.
- Der Python-Adapter hat keinen Polling-Recorder. Ohne gepushten Screencast (eine native App, Safari, Firefox) wird sein Filmstreifen aus den Screenshots der erfassten Befehle aufgebaut, plus einem Frame für jeden zurückkehrenden Befehl, den ein `WebDriverWait` absetzt, für jeden anderen Lesevorgang höchstens alle 200 ms, und der Erfassung am Testende als letztem Frame.

`filmstrip` ist in allen drei Adaptern (WebdriverIO / Selenium / Nightwatch) verfügbar.

## Stylesheets und Schriftarten: `traceResources` {#stylesheets-and-fonts-traceresources}

Standardmäßig speichert ein Trace die Stylesheets und Schriftarten, die seine Seiten verwendet haben, und der Player gibt die Seite mit diesen aus dem Archiv wieder, statt sie von der getesteten Website zu laden. Eine wiedergegebene Seite wird daher auch nach Änderungen an der Website gleich dargestellt, ebenso für einen Betrachter, der die Website nicht erreichen kann. Bilder werden weiterhin von der Website geladen.

```ts
{
  mode: 'trace',
  traceResources: 'none' // 'styles' (default) | 'none'
}
```

- **`'styles'`** (Standard) speichert die Stylesheets und Schriftarten, auf die die Seiten jedes Archivs verweisen, jeweils einmal per Inhalts-Hash, begrenzt auf 1 MiB pro Ressource und 8 MiB pro Archiv. Eine Ressource jenseits einer Grenze wird von der Website wiedergegeben.
- **`'none'`** speichert nichts, und die wiedergegebene Seite lädt ihre Stylesheets und Schriftarten während der Wiedergabe von der Website.

Der Seiten-Collector liest jede Ressource aus dem HTTP-Cache des Browsers zurück, Cross-Origin-Ressourcen nur, wo die Website CORS erlaubt (ein Same-Origin-Stylesheet, das er nicht erneut lesen kann, fällt auf seine geparsten Regeln zurück), und der Trace lässt diese Lesevorgänge aus seinen Netzwerkzeilen heraus. Der Live-Modus liest nichts zurück.

Der Python-Adapter speichert sie ebenfalls: Deaktivieren Sie dies mit `--devtools-trace-resources none`, dem ini-Schlüssel `devtools_trace_resources = none`, `DEVTOOLS_TRACE_RESOURCES=none` oder `enable(trace_resources="none")`. Er benötigt ein Backend, das mindestens so neu ist wie die festgelegte Version des Adapters; ein älteres speichert nichts.

Was nicht abgedeckt ist:

- Bilder, Medien sowie Stylesheets oder Schriftarten von Tracking-Hosts werden immer von der Website wiedergegeben, ebenso alles jenseits der Größengrenzen oder ein Cross-Origin-Stylesheet, dessen Server keine CORS-Header sendet.
- Die Lesevorgänge des Collectors finden in der getesteten Seite statt, sodass die Seite sie sehen kann: Sie erscheinen in ihrem eigenen `PerformanceObserver` und Resource-Timing-Puffer, sodass ein Real-User-Monitoring-Skript sie melden kann, und ein Service Worker beantwortet sie wie jeden anderen Fetch.
- Ein Cross-Origin-Lesevorgang, den der Server wegen CORS ablehnt, führt dazu, dass der Browser einen CORS-Fehler in der Seitenkonsole protokolliert, den der Trace aufzeichnet.
- Eine Netzwerkzeile wird nur verworfen, wenn sie sicher ein Lesevorgang ist. Eine Zeile ohne die eigene Startzeit des Browsers oder eine, die der Browser als Laden eines Stylesheets oder einer Schriftart markiert hat, bleibt bestehen, sodass ein Lesevorgang gelegentlich als zweite Zeile erscheinen kann.
- Eine native App hat kein Dokument, daher wird nichts gespeichert.

## Screenshot & Video pro Test — `screenshot` / `video` {#per-test-screenshot--video--screenshot--video}

Bei `traceGranularity: 'test'` kann jeder Test außerdem einen eigenständigen Screenshot und/oder einen Videoausschnitt pro Test erzeugen, analog zur vertrauten Ergonomie von Screenshot/Video bei Fehlschlag:

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  screenshot: 'only-on-failure', // 'off' (default) | 'on' | 'only-on-failure'
  video: 'retain-on-failure'     // 'off' (default) | any tracePolicy value
}
```

| Option | Werte | Verhalten |
|---|---|---|
| `screenshot` | `'off'` (Standard) · `'on'` · `'only-on-failure'` | `'on'` erfasst nach jedem Test; `'only-on-failure'` nur nach einem fehlgeschlagenen Test. PNG. |
| `video` | `'off'` (Standard) · jeder `tracePolicy`-Wert | Zeichnet den Screencast kontinuierlich auf und behält den Ausschnitt jedes Tests nach derselben Aufbewahrungssemantik wie `tracePolicy`. WebM; die Kodierung benötigt `ffmpeg` im `PATH`. Ein Wert ungleich `off` startet den Recorder eigenständig — Sie brauchen nicht zusätzlich `filmstrip` oder `screencast.enabled`. |

Beide sind an den Trace-Modus + `traceGranularity: 'test'` gebunden (den Pro-Test-Bereich, an den sie angehängt werden). Bei gröberen Granularitäten tun sie nichts.

- **WebdriverIO** — `screenshot` / `video` sind Service-Optionen; sie werden inline an Allure angehängt, wenn `@wdio/allure-reporter` vorhanden ist.
- **Selenium** — dieselben Optionen in seinen `DevToolsOptions`; sie werden über `allure-js-commons` inline an Allure angehängt, wenn ein Allure-Runner-Adapter aktiv ist.
- **Nightwatch** — **nur Erzeugung**: Die Dateien werden in das Trace-Ausgabeverzeichnis geschrieben (und im Manifest aufgeführt), aber nicht inline an Allure angehängt — Nightwatch hat keine Live-Allure-Attach-API. Siehe [Einschränkungen des Trace-Modus](/docs/devtools/limitations).

> `screencast.enabled` ist die separate kontinuierliche `.webm`-Aufzeichnung des **Live-Modus** und wird im Trace-Modus ignoriert. Verwenden Sie im Trace-Modus `filmstrip` (dichte Frames im Trace) oder `video` pro Test; die Screencast-Tuning-Felder (`quality`, `maxWidth`, `pollIntervalMs`, …) gelten weiterhin für den jeweils laufenden Recorder.

## Artefakt-Manifest — `emitArtifactsManifest` {#artifacts-manifest--emitartifactsmanifest}

Schreibt eine `devtools-artifacts-<sessionId>.json` neben den Trace — einen generischen Index, den Reporter und CI nutzen, um die erzeugten Artefakte zu finden (jeden Trace / Screenshot / jedes Video sowie den Zustand jedes Tests):

```ts
{
  mode: 'trace',
  emitArtifactsManifest: true // default: off; auto-on when Allure is detected
}
```

- **Standardmäßig aus.** Es **aktiviert sich automatisch**, wenn ein Allure-Reporter erkannt wird — WebdriverIOs `@wdio/allure-reporter` in der Konfiguration oder eine aktive Selenium-`allure-js-commons`-Runtime.
- **Nightwatch ist Opt-in**: Es hat kein Live-Allure-Signal für die automatische Erkennung (`nightwatch-allure` arbeitet nachträglich), daher aktiviert es sich nie automatisch — setzen Sie die Option explizit, wenn Sie das Manifest möchten.

Das Manifest hat die Formatversion 2 (`manifestVersion: 2`). Artefaktpfade sind relativ zum Verzeichnis des Manifests, sodass das Verzeichnis verschoben werden kann; ein Pfad auf einem anderen Windows-Laufwerk bleibt absolut. Der Versuch, der über einen Test entschieden hat, trägt `final: true`. Eine `specFile` unterhalb des Arbeitsverzeichnisses des Laufs wird relativ dazu gespeichert, eine außerhalb bleibt so, wie der Adapter sie gemeldet hat, und kann daher weiterhin absolut sein. Ohne `TRACEPARENT` teilen sich alle Versuche eines Tests eine Trace-ID, die aus `DEVTOOLS_RUN_ID` und der UID des Tests abgeleitet wird. Referenz auf Feldebene: [`artifacts-manifest.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/artifacts-manifest.ts).

## Assertions — `captureAssertions` {#assertions--captureassertions}

Assertions erscheinen als vollwertige Aktionszeilen im Trace (standardmäßig aktiviert; setzen Sie `captureAssertions: false` zum Deaktivieren):

- **`node:assert`** — wird in allen drei JavaScript-Adaptern als `assert.<method>`-Zeilen erfasst. Der Python-Adapter erfasst Pythons eigene `assert`-Anweisung auf dieselbe Weise; siehe den Python-Tab unter [Selenium → Assertions](/docs/devtools/selenium#assertions).
- **WebdriverIO `expect`** — erfolgreiche *und* fehlgeschlagene `expect(...)`-Matcher (`expect($el).toHaveText(...)`, `toBeExisting()`, …) erscheinen als `expect.<matcher>`-Zeilen mit dem erwarteten Wert, der Quellposition des Elements und einem Snapshot; die internen Polling-Befehle des Matchers werden unterdrückt, sodass nur die Assertion angezeigt wird. Ein `expect` auf einem einfachen Wert (`expect(text).toContain('x')`) führt den aus Jest gebündelten Matcher aus, der keinen der Assertion-Hooks von WebdriverIO auslöst; er ist dennoch eine `expect.<matcher>`-Zeile, erfolgreich oder fehlgeschlagen, platziert am `expect`-Aufruf, und eine fehlgeschlagene trägt die Meldung des Matchers. Das gilt für das globale `expect` und `import { expect } from '@wdio/globals'`; ein `expect` in einer `waitUntil`-Bedingung ist unter der Zeile des Waits verschachtelt, als eine Zeile, die jeder Poll ersetzt. Ein Element- oder Browser-Matcher mit eigenen Optionen, etwa `toHaveText('x', { wait: 0 })`, löst in expect-webdriverio bis 8.1.0 ebenfalls keinen Hook aus; er wird dennoch in den von ihm vorgenommenen Lesevorgang als eine `expect.<matcher>`-Zeile eingefaltet.
- **Nightwatch `browser.assert.*` / `browser.verify.*`** — native Assertions erscheinen als `assert.<m>`- / `verify.<m>`-Zeilen.

Erfolgreiche Assertions werden grün dargestellt; fehlgeschlagene rot mit der Fehlermeldung.

Eine Assertion-Zeile benennt das Element, auf das sie sich bezieht, sodass deren Auswahl dieses Element im Snapshot umrahmt. Ein `node:assert`-Aufruf (oder ein Python-`assert`) nimmt Werte statt Elemente entgegen, daher stammt sein Element daher, wo der geprüfte Wert gelesen wurde: `assert.equal(await heading.getText(), 'Secure Area')` benennt den Selektor von `heading`, ebenso ein Wert aus jedem anderen Element-Lesevorgang, `getHTML` und `getComputedRole` eingeschlossen. Nur ein früherer Lesevorgang im selben Test (oder Cucumber-Szenario) zählt, und ein Wert, der von der Seite selbst statt von einem Element gelesen wurde, etwa der Titel oder die URL, benennt kein Element, selbst wenn der Text eines Elements gleich lautet: `assert.notEqual(await browser.getTitle(), 'Secure Area')` umrahmt nichts. WebdriverIOs `browser.getTitle()` ist eine eigene `Page.getTitle`-Zeile, und `expect(browser).toHaveTitle(...)` wird in diesen Lesevorgang als eine `expect.toHaveTitle`-Zeile eingefaltet.

## Erfassungskosten messen {#measuring-capture-cost}

Ein Lauf im Trace-Modus ist langsamer als ein Live-Lauf, weil der Adapter für jede erfasste Aktion die Seite über den Treiber liest: URL, Titel, Accessibility-Baum, Elementliste und einen Screenshot. Eine native App hat keine dieser Seiten-Lesevorgänge: Ihre Erfassung ist ein Screenshot plus der Seitenquelltext, aus dem Elementliste und Accessibility-Baum aufgebaut werden, und der Seitenquelltext ist die kostspielige Hälfte (etwa die Hälfte einer Android-Erfassung und der Großteil einer iOS-Erfassung). Setzen Sie `DEVTOOLS_CAPTURE_TIMING=1` bei einem Lauf im Trace-Modus, um zu sehen, wohin diese Zeit fließt:

```sh
DEVTOOLS_CAPTURE_TIMING=1 npx wdio run wdio.conf.ts
```

Wenn der Trace geschrieben wird, gibt der Lauf auf stderr eine Tabelle mit Anzahl, Summe, Median, p95 und Maximum jedes Lesevorgangs aus, dazu, wie viel der Wall-Clock-Zeit des Laufs auf das Erfassen entfiel, und hängt die Rohdatensätze, eine Zeile pro Erfassung, an `capture-timing-<pid>.ndjson` neben dem Trace an (eine Datei pro Worker-Prozess). Jeder Datensatz nennt den Befehl und den Auslöser der Erfassung: `action` für einen Nutzerbefehl, `wait-poll` für einen von einem Wait abgesetzten Befehl, `matcher-poll` für eine Erfassung, während ein WebdriverIO-`expect`-Matcher pollte, und `final` für die WebdriverIO-Erfassung des Ergebnisses der letzten Aktion.

- Die JavaScript-Adapter setzen alle Lesevorgänge einer Erfassung gleichzeitig ab, und der Treiber bedient sie der Reihe nach, sodass die Zeit eines Lesevorgangs vom Absetzen bis zum Abschluss das Warten hinter den vorherigen Lesevorgängen einschließt. Die `svc`-Spalten ziehen dieses Warten ab und geben die eigenen Kosten des Lesevorgangs an; `process` ist der prozessinterne Schritt, der die Lesevorgänge in einen Snapshot umwandelt, und `capture` die gesamte Erfassung.
- Ohne CDP-Screencast (Safari, Appium) pollt der [`filmstrip`](#dense-filmstrip--filmstrip)-Recorder alle 200 ms einen Screenshot und teilt sich den Treiber mit den Erfassungen. Eine abschließende Zeile `filmstrip recorder:` zählt die aufgenommenen Screenshots und deren Zeit vom Absetzen bis zum Abschluss, die ausgelassenen Ticks und den Grund (`driver busy`: ein Befehl oder eine Erfassung belegte den Treiber; `fresh frame`: der weniger als ein Intervall zuvor aufgenommene Screenshot einer Erfassung ist bereits der Frame; `shot in flight`: sein vorheriger Screenshot hatte noch nicht geantwortet) sowie, wie viele Screenshots von Erfassungen pro Aktion er als Frames behalten hat. Der CDP-Push-Modus nimmt keine Screenshots auf und gibt keine Zeile aus.
- Der Python-Adapter liest eins nach dem anderen und misst den Screenshot und die beiden Seiten-Lesevorgänge im selben Datensatzformat. Er misst nur die Befehle, die eine Erfassung vornehmen; bei einer nativen App liest er den Screenshot und den Seitenquelltext, und ein reiner Filmstreifen-Frame wird nicht gemessen.

Die Variable misst nur: Nichts wird anders erfasst, und ohne sie wird nichts gemessen oder geschrieben. Sie funktioniert in jedem Adapter gleich.

## Mobile Tests {#mobile-testing}

Appium-Sessions werden im Live- und im Trace-Modus erfasst. Das Unterscheidungsmerkmal ist der **Browsername** in den Capabilities, nicht das Gerät:

- **Mobile Web** (Chrome auf Android, Safari auf iOS): dieselbe DOM-basierte Snapshot-Pipeline wie auf dem Desktop.
- **Native App** (kein `browserName`): Die in die Seite injizierten DOM-Skripte werden abgeschaltet; stattdessen speist der Appium-XML-Baum den Snapshot-Serializer.
- **Hybride App**: Nur WebdriverIO folgt der Session in ihre Webview; die anderen Adapter entscheiden anhand der Start-Capabilities.

Die `context-options` des Traces zeichnen Plattform, Modell und OS-Version auf, damit der Viewer die Frames korrekt beschriftet. Führen Sie die Beispiele mit `pnpm demo:wdio:mobile` aus (ebenso `:selenium:mobile`, `:nightwatch:mobile`, `:python:mobile`). Die vollständige Referenz finden Sie unter **[Mobile Tests](/docs/devtools/mobile)**.

## Das Artefakt ansehen {#viewing-the-artifact}

Öffnen Sie einen Trace im hauseigenen **[Trace Player](/docs/devtools/trace-player)** — der WebdriverIO-DevTools-UI in einem dedizierten schreibgeschützten Player-Modus:

```sh
show-trace trace-<sessionId>.zip          # bin on PATH after install
npx show-trace trace-<sessionId>.zip      # or via npx
npx show-trace test-results/              # every zip under a folder, listed by test
```

Der Player bietet Ihnen DOM-Zeitreise, den A11y-Tab und das Pick-Locator-Overlay, den Transcript-Tab mit Copy-for-LLM, die Dock-Tabs Errors / Console / Network / Source und eine durchspulbare Zeitleiste. Dieselbe portable `.zip` öffnet sich auch in anderen eigenständigen Trace-Viewern und im eingebetteten Viewer eines Allure-Reports. Auf der Seite **[Trace Player](/docs/devtools/trace-player)** finden Sie die vollständige Anleitung, Funktionen und Tastenkürzel.

Um einen Trace ohne Installation zu öffnen oder einen Link darauf zu teilen, verwenden Sie den [gehosteten Player](/docs/devtools/trace-player#hosted-player) unter [trace.webdriver.io](https://trace.webdriver.io): Er parst die Zip in Ihrem Browser-Tab und lädt nichts hoch, öffnet eine Zip von einer URL mit `?trace=<url>`, und ein [Link](/docs/devtools/trace-player#links) kann die Aktion und den Tab angeben, die geöffnet werden sollen.

## Locators im A11y-Tab {#locators-in-the-a11y-tab}

Das von jedem Adapter mitgelieferte `show-trace`-Binary öffnet dasselbe Archiv im DevTools-Player, der zusätzlich einen **A11y-Tab** bereitstellt: den pro Aktion erfassten Accessibility-Baum, in dem ein Klick auf eine Zeile den Locator dieses Elements kopiert.

Diese Locators sind im eigenen Dialekt des aufzeichnenden Runners geschrieben, sodass sie sich direkt in das Framework einfügen lassen, das den Trace erzeugt hat. Ein nur durch seinen Text identifiziertes Element ist unter WebdriverIO `a*=Logout` und unter Selenium `//a[contains(., "Logout")]` — beschriftet mit dem Aufruf, der es auflöst, `By.xpath()`. Nightwatch bevorzugt einen nativen CSS-Locator wie `button[type="submit"]`, da es der einzige Runner ist, der einen bloßen Selektor-String mit einer Standard-CSS-Strategie liest, und fällt nur dann auf XPath zurück (beschriftet mit `useXpath()` / `locateStrategy: 'xpath'`), wenn kein eindeutiger CSS-Locator existiert. Jeder andere Locator ist portables CSS.

Für die Nutzung durch LLMs / Agenten lesen Sie `transcript.md` direkt — es ist eine kompakte Markdown-Darstellung der Aktionen mit Selektoren und Werten.

## Mehr erfahren {#learn-more}

- **[Trace Player](/docs/devtools/trace-player)** — die vollständige Anleitung zum `show-trace`-Player, Funktionen und Tastenkürzel.
- **[Allure-Integration](/docs/devtools/allure)** — wie Trace-, Screenshot- und Video-Artefakte an einen Allure-Report angehängt werden.
- **[Framework-übergreifende Unterstützung](/docs/devtools/cross-framework)** — die Fähigkeitsmatrix pro Adapter (WebdriverIO / Selenium / Nightwatch).
- **[Einschränkungen des Trace-Modus](/docs/devtools/limitations)** — was der Trace-Modus auslässt und die bekannten Lücken pro Adapter.
- **[Konfigurationsreferenz](/docs/devtools/reference)** — alle Optionen auf einen Blick.