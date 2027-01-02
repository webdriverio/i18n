---
id: devtools
title: DevTools
description: "Visualisieren, steuern und inspizieren Sie Testläufe in einer browserbasierten Debugging-Oberfläche, die mit WebdriverIO, Nightwatch.js und Selenium WebDriver funktioniert."
---

DevTools hilft Ihnen herauszufinden, warum ein End-to-End-Test fehlschlägt. Es zeigt den Screenshot, die Seite, die Netzwerkanfragen und die Konsolenausgabe jedes Schritts in einem Live-Dashboard an, während Ihre Tests laufen, und speichert dieselben Informationen für Fehler in CI in wiederabspielbaren Trace-Dateien. Es funktioniert mit **WebdriverIO**, **Nightwatch.js**, **Selenium WebDriver** (beliebiger Runner) und **Python Selenium**, in Browsern und in Appium-Apps.

## Was es bietet {#what-it-provides}

- **Tests gezielt erneut ausführen** - Klicken Sie auf einen beliebigen Testfall oder eine Suite, um sie sofort erneut auszuführen ([Details](/docs/devtools/wdio/interactive-test-rerunning))
- **Preserve & Rerun (Vergleichen)** - Erstellen Sie einen Snapshot eines fehlschlagenden Tests, führen Sie ihn erneut aus und vergleichen Sie die beiden Läufe nebeneinander, nach Befehlen ausgerichtet ([Details](/docs/devtools/wdio/preserve-and-rerun))
- **Visuell debuggen** - Sehen Sie Live-Browser-Vorschauen mit automatischen Screenshots nach jedem Befehl
- **Ausführung verfolgen** - Zeigen Sie detaillierte Befehlsprotokolle mit Zeitstempeln und Ergebnissen an
- **Netzwerk & Konsole überwachen** - Inspizieren Sie API-Aufrufe und JavaScript-Logs ([Netzwerk](/docs/devtools/wdio/network-logs) · [Konsole](/docs/devtools/wdio/console-logs))
- **Zum Code navigieren** - Springen Sie mit TestLens direkt zu den Testquelldateien ([Details](/docs/devtools/wdio/testlens))
- **Sitzungen aufzeichnen** - Durchgehendes `.webm`-Video des Browsers, pro Sitzung ([Details](/docs/devtools/wdio/screencast))
- **Mobile** - Appium-Sitzungen (mobiler Browser, native und hybride Apps) im Live- und Trace-Modus ([Details](/docs/devtools/mobile))
- **Trace-Modus** - Headless-Erfassung, die ein portables `trace.zip`-Artefakt für die Offline-Wiedergabe oder die Verarbeitung durch Agenten erzeugt ([Details](/docs/devtools/wdio/trace-mode))

## Wie es funktioniert {#how-it-works}

1. Starten Sie Ihre Tests wie gewohnt
2. DevTools öffnet automatisch ein Browserfenster unter `http://localhost:3000`
3. Die Oberfläche zeigt die Testhierarchie, die Browser-Vorschau, die Befehls-Timeline und die Logs in Echtzeit an
4. Nach Abschluss der Tests klicken Sie auf einen beliebigen Test, um ihn erneut auszuführen; der erneute Lauf erfolgt in einem neuen Testprozess und wird in dasselbe Dashboard-Fenster gestreamt

## Wählen Sie Ihr Framework {#choose-your-framework}

- **[WebdriverIO](/docs/devtools/wdio)**: `@wdio/devtools-service` debuggt WebdriverIO-Tests, die mit Mocha, Jasmine oder Cucumber ausgeführt werden, in Browsern und Appium-Apps.
- **[Nightwatch](/docs/devtools/nightwatch)**: `@wdio/nightwatch-devtools` debuggt Nightwatch.js-Tests in Browsern und Appium-Apps, ohne dass Sie Ihre Tests ändern müssen.
- **[Selenium](/docs/devtools/selenium)**: `@wdio/selenium-devtools` debuggt Selenium-WebDriver-Tests in JavaScript, die mit Mocha, Jest, Cucumber oder einem einfachen Skript ausgeführt werden.
- **[Python Selenium](/docs/devtools/selenium)**: `selenium-devtools-py` debuggt Python-Selenium-Tests, die mit pytest oder einem einfachen Skript ausgeführt werden (siehe die Python-Tabs).

Um eine Trace-Datei zu öffnen, führen Sie `show-trace` aus. Es wird mit jedem Adapter sowie mit `@wdio/devtools-backend`, dem Server hinter dem Dashboard, ausgeliefert ([Trace Player](/docs/devtools/trace-player)).

## Einen fehlschlagenden Test debuggen {#debug-a-failing-test}

Schritt-für-Schritt-Anleitungen, um herauszufinden, warum ein Test fehlschlägt – auf Ihrem Rechner, als flaky Test oder nur in CI: [WebdriverIO](/docs/devtools/debug-webdriverio-tests), [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript und Python) und [Nightwatch](/docs/devtools/debug-nightwatch-tests).