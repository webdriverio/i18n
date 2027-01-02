---
id: trace-player
title: Trace Player
description: "Öffnen Sie Trace-Mode-Artefakte im show-trace-Player oder im gehosteten Player unter trace.webdriver.io zur Wiedergabe und Überprüfung, verlinken Sie direkt darauf oder laden Sie sie in andere Trace-Viewer."
---

Der `show-trace`-Player öffnet jeden im [Trace Mode](/docs/devtools/wdio/trace-mode) erzeugten Trace direkt in der WebdriverIO DevTools UI – ein eigener, schreibgeschützter **Player**-Modus für Offline-Wiedergabe, Überprüfung und Diffing durch KI-Agenten.

Derselbe Player läuft auch als Webseite unter [trace.webdriver.io](https://trace.webdriver.io), ohne dass etwas installiert werden muss; siehe [Gehosteter Player](#hosted-player).

## Demo {#demo}

![Trace Player Demo](/img/devtools/trace-player.gif)

## `show-trace` — der First-Party-Player {#show-trace--the-first-party-player}

Einen Trace in der DevTools UI öffnen:

```sh
show-trace trace-<sessionId>.zip          # bin on PATH after install
npx show-trace trace-<sessionId>.zip      # or via npx
pnpm show-trace trace-<sessionId>.zip     # from the devtools monorepo
npx show-trace test-results/              # a folder of per-test zips opens as a list of tests
```

Das `show-trace`-Bin wird mit jedem Adapter ausgeliefert (`@wdio/devtools-service`, `@wdio/nightwatch-devtools`, `@wdio/selenium-devtools`) und ist daher in jedem Projekt verfügbar, das einen davon installiert, ohne zusätzliche Abhängigkeit. Es ist außerdem ein Bin von `@wdio/devtools-backend` selbst, sodass ein Projekt ohne JavaScript-Adapter (zum Beispiel ein Python-Projekt) `npx -p @wdio/devtools-backend show-trace <trace.zip>` ausführen kann. Es startet dieselbe DevTools UI in einem eigenen **Player**-Modus und öffnet sie in Ihrem Browser:

- **Aktionsliste** (links) — die aufgezeichneten Befehle, daneben ein **Metadata**-Tab. Ein Wait ist eine Zeile, unter der die von seiner Bedingung ausgelösten Befehle verschachtelt sind; sie ist eingeklappt, sofern der Wait nicht fehlgeschlagen ist oder die ausgewählte Zeile enthält; siehe [Waits](/docs/devtools/wdio/trace-mode#waits).
- **Browser-Bereich** (Mitte) — die rekonstruierte Seite für die ausgewählte Aktion (siehe [DOM-Zeitreise](#trace-player-features) unten). Wenn der Trace einen Filmstreifen/ein Video enthält, wechselt ein **Snapshot / Screencast**-Umschalter zum aufgezeichneten Video.
- **Timeline-Leiste** (oben) — ein Filmstreifen aus Vorschaubildern an ihren Echtzeitpositionen sowie eine Scrub-Leiste mit verschiebbarem Abspielkopf. Klicken Sie auf ein Vorschaubild oder ziehen Sie an eine beliebige Stelle, um dorthin zu springen.
- **Steuerleiste** — Wiedergabe/Pause, Einzelschritt und Geschwindigkeit.
- **Dock-Tabs** (unten) — **Source**, **Log**, **Console**, **Network**, **Errors** (jeweils mit einem Zähler-Badge) sowie die nur im Player verfügbaren Tabs **A11y** und **Transcript**. Klicken Sie auf eine **Network**-Zeile für die Request-Details (Header, Timing, Status).
- **Tastenkürzel** — `Space` Wiedergabe/Pause, `←`/`→` zwischen Aktionen wechseln, `Home`/`End` zur ersten/letzten springen, `,`/`.` Geschwindigkeit ändern, `/` Filter fokussieren, `?` alle Tastenkürzel anzeigen.

> Akzeptiert `.zip`-Dateien oder Ordner, die danach durchsucht werden; packen Sie einen `ndjson-directory`-Trace zuerst als Zip oder öffnen Sie ihn in einem anderen kompatiblen Viewer. Dieselben Tastenkürzel funktionieren im Live-Dashboard (`←`/`→` durchlaufen die Befehlsliste, `?` zeigt die Hilfe).

### Einen ganzen Lauf öffnen {#opening-a-whole-run}

Mit [`traceGranularity: 'test'`](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) schreibt jeder Test seine eigene `trace.zip`, sodass ein Lauf ein Ordner voller Zips ist. Übergeben Sie `show-trace` den Ordner oder mehrere Zips, und der Player listet jeden Trace neben der Timeline auf: eine Zeile pro Test mit ihrem Ergebnis, zuerst die Fehlschläge und dann in der Ausführungsreihenfolge. Das Auswählen einer Zeile spielt diesen Trace ohne Neuladen ab (`↑`/`↓` wechseln zwischen Zeilen, `Enter` öffnet eine).

```sh
npx show-trace test-results/                     # every zip under the folder, subfolders included
npx show-trace a/trace.zip b/trace.zip           # several zips
```

- Jede Zip wird einmal gelesen, während sich die Liste füllt, und für den Zeitpunkt ihrer Auswahl vorgehalten.
- Alles im Ordner, was keine `.zip` ist (Screenshots, Videos, das Artefakt-Manifest), wird übersprungen. Eine Zip, die nicht geöffnet werden kann, bleibt mit dem Grund in der Liste, und die übrigen öffnen sich normal.
- Eine Zip speichert keinen Teststatus, daher wird das Ergebnis aus dem Trace selbst gelesen: **failed**, wenn eine Aktion oder ein Schritt darin fehlgeschlagen ist, **passed**, wenn sie Aktionen enthält und keine fehlgeschlagen ist, **unknown**, wenn sie keine enthält. Eine Assertion, die keine Zeile aufzeichnet (Nightwatchs `expect`-API oder ein `expect`, das eine Spec aus `@jest/globals` importiert, statt das globale von Jest zu verwenden), kann einen Test fehlschlagen lassen, dessen Trace dennoch als bestanden gelesen wird.
- Eine einzelne Zip öffnet sich genau wie zuvor, ohne Liste.

### Einen von jemand anderem aufgezeichneten Trace öffnen {#opening-a-trace-someone-else-recorded}

Ein wiedergegebener Trace führt kein Skript aus. Die von einem Trace aufgezeichnete Seite wird in einem Sandbox-Frame gerendert, und ihre Skripte, Inline-Event-Handler, `srcdoc`- und `javascript:`-URLs werden bei jeder Aktualisierung entfernt, in `show-trace` wie im Live-Dashboard, sodass ein Trace von jemand anderem sicher geöffnet werden kann. Ihre Stylesheets und Schriftarten werden aus dem Trace wiedergegeben, sofern er sie gespeichert hat (`traceResources`, standardmäßig aktiviert); ihre Bilder und Stylesheets, die ein Trace nicht gespeichert hat, werden weiterhin von der getesteten Seite geladen.

Einen Trace zu öffnen bedeutet dennoch, eine Aufzeichnung dieses Laufs zu öffnen: Sie enthält alles, was der Lauf angezeigt oder eingegeben hat (siehe [Trace Mode Limitations](/docs/devtools/limitations)).

### Funktionen des Trace Players {#trace-player-features}

Über das statische Durchschalten von Frames hinaus rekonstruiert der Player den Lauf und verknüpft ihn:

- **DOM-Zeitreise** — der Browser-Bereich spielt den aufgezeichneten DOM-Mutations-Stream ab (sowie den Zustand von Formularfeldern — Input-`value`, Checkbox-`checked`, einschließlich wieder geleerter Felder), um das *echte* DOM zum Zeitpunkt der ausgewählten Aktion wiederherzustellen, nicht nur einen Screenshot. Punkte ohne aufgezeichneten Frame (Assertions, statische Waits) zeigen dennoch den tatsächlichen Seitenzustand.
- **Gespeicherte Stylesheets und Schriftarten**: Die wiedergegebene Seite wird mit den Stylesheets und Schriftarten gerendert, die der Lauf verwendet hat, ausgeliefert aus dem Archiv statt von der getesteten Seite, sodass sie auch nach Änderungen an der Seite und für eine nicht erreichbare Seite gleich aussieht. Bilder werden weiterhin von der Seite geladen. Siehe [`traceResources`](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources).
- **A11y-Tab + Element-Overlay („Locator auswählen“)** — der **A11y**-Tab zeigt den für den ausgewählten Befehl erfassten Accessibility-Baum (Rollen + zugängliche Namen). Schalten Sie das Element-Overlay in der Browser-Oberfläche ein, um jedes Element zu umranden, mit dem der Test interagiert hat; **fahren Sie mit der Maus** über einen Rahmen, um seine Zeile im A11y-Baum hervorzuheben, **klicken** Sie, um einen robusten Locator zu kopieren. Locators werden im Dialekt des aufzeichnenden Runners geschrieben: `a*=Logout` unter WebdriverIO, `//a[contains(., "Logout")]` mit einer `By.xpath()`-Beschriftung unter Selenium und einfaches CSS mit XPath-Fallback unter Nightwatch. In einer nativen Appium-Session lauten sie `android=new UiSelector()…` oder `-ios predicate string:…`. Die Verknüpfung funktioniert in beide Richtungen — das Überfahren einer Baumzeile hebt das Element im Snapshot hervor.
- **Transcript-Tab + Copy-for-LLM** — der **Transcript**-Tab rendert die `transcript.md` des Laufs (eine für Menschen/LLMs lesbare Zusammenfassung in Ausführungsreihenfolge). Ein Klick auf **Copy** bündelt das Transcript mit allen Fehlern fehlgeschlagener Befehle als einfügefertigen Kontext für ein LLM.
- **Eingabemarker in der Timeline** — jede Aktion wird auf der Scrub-Leiste nach Art markiert: Tastaturaktionen als grüner Balken, Zeigeraktionen (die einen Trefferpunkt tragen) als blauer Punkt, andere als einfacher Strich — so erkennen Sie den Interaktionsrhythmus auf einen Blick.
- **Cucumber-Verschachtelung** — Cucumber-Läufe werden im Aktionsbaum unter ihrem Szenario verschachtelt. Die Tiefe variiert je nach Adapter (Selenium verschachtelt Feature → Scenario → Step, WebdriverIO Scenario → Step, Nightwatch Feature → Scenario); siehe [Cross-Framework Support](/docs/devtools/cross-framework).
- **Dichtes Filmstreifen-Scrubbing** — mit aktiviertem [`filmstrip`](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) packt die Timeline die dichten Frames für flüssiges Scrubbing statt Sprüngen von einem Frame pro Aktion.
- **Gespeicherte Stylesheets und Schriftarten**: Die wiedergegebene Seite wird mit den Stylesheets und Schriftarten gerendert, die der Lauf verwendet hat, ausgeliefert aus dem Archiv statt von der getesteten Seite, sodass sie auch nach Änderungen an der Seite, für eine vom Viewer nicht erreichbare Seite und von einer `https`-Seite aus bei Wiedergabe einer `http`-Seite gleich aussieht. Bilder werden weiterhin von der Seite geladen. Die Adapter-Option `traceResources` bestimmt, was ein Trace speichert: `'styles'` (der Standard) speichert Stylesheets und Schriftarten, `'none'` speichert nichts.

## Gehosteter Player {#hosted-player}

[trace.webdriver.io](https://trace.webdriver.io) ist derselbe Player als Webseite, um einen Trace ohne Installation zu öffnen. Wählen Sie über die Open-Schaltfläche eine oder mehrere `.zip`-Dateien aus oder ziehen Sie Zips oder einen Ordner davon auf die Seite; mehrere Zips öffnen sich als Lauf, nach Test aufgelistet, wie in `show-trace`. Der Dateidialog eines Browsers wählt entweder Dateien oder Ordner, nie beides, ziehen Sie einen Ordner daher per Drag-and-drop auf die Seite, statt ihn auszuwählen.

- **Es wird nichts hochgeladen.** Das Archiv wird im Browser-Tab verarbeitet und nirgendwohin gesendet, was wichtig ist, da ein Trace alles aufzeichnet, was der Lauf angezeigt oder eingegeben hat.
- **Schreibgeschützt.** Steuerelemente zur Ausführung fehlen, wie in `show-trace`.
- **Nicht vertrauenswürdige Traces können sicher geöffnet werden.** Ein Trace von jemand anderem führt kein Skript aus: Seine wiedergegebene Seite wird ohne ihre Skripte gerendert, im gehosteten Player wie in `show-trace` und im Live-Dashboard.
- **Styles stammen aus dem Archiv.** Eine wiedergegebene Seite bezieht ihre Stylesheets und Schriftarten aus dem Trace und lädt ihre Bilder von der getesteten Seite, wie in `show-trace`. Von einer `https`-Seite aus blockiert der Browser `http`-Bilder sowie jedes Stylesheet, das der Trace nicht gespeichert hat, sodass ein mit `traceResources: 'none'` geschriebener Trace einer `http`-Seite im gehosteten Player ohne Styles, in `show-trace` jedoch vollständig gerendert werden kann.

### Einen Trace über eine URL öffnen {#opening-a-trace-from-a-url}

Fügen Sie `?trace=<url>` hinzu, um eine Zip herunterzuladen und zu öffnen, sodass ein CI-Job oder ein Fehlerbericht direkt auf einen Trace verlinken kann:

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip
```

- Die URL muss `https` sein oder ein Pfad auf dem eigenen Origin des Players.
- Ihr Host muss einen `Access-Control-Allow-Origin`-Header senden, der den Player zulässt (`*` oder `https://trace.webdriver.io`). Ohne ihn verweigert der Browser den Download, und der Player weist darauf hin.
- Die Anfrage enthält keine Cookies, Zugangsdaten oder Referrer, daher benötigt ein privates Artefakt eine URL, die selbst als Zugangsberechtigung dient, etwa einen vorsignierten Link. Der Player benennt einen Download nur nach Host und Pfad, niemals nach seinem Query-String.
- Eine URL mit eigenem Query-String, etwa ein signierter Link, kann unverändert eingefügt werden, wenn `trace` der letzte Parameter ist: Alles nach `trace=` wird dann als URL übernommen, einschließlich `&`-Parametern. An jeder anderen Stelle muss sie prozentkodiert werden; eine kodierte URL endet am ersten unkodierten `&`, sodass weitere Parameter folgen können.
- Ein leeres `trace=` wird abgelehnt, ebenso eine Zip über 512 MB (das Öffnen benötigt ein Mehrfaches ihrer Größe an Arbeitsspeicher) und ein Body, der nicht wie eine Zip beginnt. Bei einem Host, der 30 Sekunden lang nichts sendet, wird abgebrochen.

Die heruntergeladene Zip wird dann wie eine ausgewählte Datei im Tab verarbeitet und nirgendwohin gesendet.

## Links {#links}

Der Teil der Adresse nach `#` benennt eine Position im Trace, im gehosteten Player wie in `show-trace`:

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip#action=call@12&tab=network
```

- `action=<callId>` öffnet den Trace bei dieser Aktion, anhand ihrer `callId` in der Zip (`call@12`, stabil für die Lebensdauer der Zip).
- `tab=<tab>` öffnet diesen unteren Tab: `source`, `log`, `console`, `network`, `errors`, `a11y` oder `transcript`.

Der Player schreibt die Adresse um, während Sie Aktionen und Tabs auswählen, ohne Verlaufseinträge hinzuzufügen, sodass die Adressleiste immer auf das verlinkt, was Sie gerade betrachten; kopieren Sie sie, um diese Ansicht zu teilen. Ein Link gilt für den Trace, mit dem die Seite geöffnet wurde, und erneut, sobald Sie den Teil nach `#` selbst bearbeiten. Das manuelle Öffnen eines anderen Trace entfernt den Link und die `?trace=`-URL, da die Adresse nicht mehr benennt, was auf dem Bildschirm zu sehen ist. Eine Aktion oder ein Tab, die der Trace nicht enthält, wird ignoriert. Wenn mehrere Traces als Lauf geöffnet sind, enthält der Link nur den Tab, da er keinen Eintrag des Laufs benennt.

Beim Öffnen eines Trace bleibt der zuletzt geöffnete untere Tab erhalten, statt zu **Log** zu wechseln; das `tab=` eines Links hat Vorrang. Das Auswählen einer Aktion zeigt dann ihre Details in **Log**.

## Andere Trace-Viewer {#other-trace-viewers}

Da das Artefakt ein portables, standardisiertes Trace-Viewer-Dateiformat verwendet, öffnet sich dieselbe `.zip` (oder dasselbe Verzeichnis) auch in kompatiblen **eigenständigen Trace-Viewern** und – da sie dieses Format teilen – im **eingebetteten Trace-Viewer eines Allure-Reports** (Allure ≥ 2.35). Diese rendern:
- Timeline der Aktionen mit Zeitangaben
- Screenshots pro Aktion
- Element-Snapshots
- Netzwerk-Wasserfall
- Konsolenereignisse

Für die Verwendung durch LLMs / Agenten lesen Sie `transcript.md` direkt — es ist eine kompakte Markdown-Darstellung der Aktionen mit Selektoren und Werten.

Die Trace-Pipeline (Action-Mapping, Snapshot-Serializer, NDJSON-Writer, Zip-/Verzeichnis-Writer) wird über [`@wdio/devtools-trace`](https://github.com/webdriverio/devtools/tree/main/packages/trace) von allen Adaptern gemeinsam genutzt, sodass die Struktur des Artefakts identisch ist, unabhängig davon, welcher Adapter es erzeugt hat — siehe [Cross-Framework Support](/docs/devtools/cross-framework).