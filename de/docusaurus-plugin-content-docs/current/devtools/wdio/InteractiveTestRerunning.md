---
id: interactive-test-rerunning
title: Interaktives erneutes Ausführen von Tests & Visualisierung
description: "Verfolgen Sie die Testausführung mit Live-Browser-Vorschauen und Screenshots nach jedem Befehl und führen Sie dann einzelne Tests oder Suites direkt über die DevTools-Oberfläche erneut aus."
---

Beobachten Sie die Ausführung Ihrer Tests in Echtzeit mit Live-Browser-Vorschauen und automatischen Screenshots, die nach jedem WebDriver-Befehl aufgenommen werden. Die Oberfläche zeigt eine vollständige visuelle Zeitleiste Ihrer Testausführung und stellt den genauen Browserzustand bei jedem Schritt dar.

Nach Abschluss Ihres ersten Testlaufs klicken Sie auf einen beliebigen Testfall oder eine Suite in der DevTools-Oberfläche, um diese sofort erneut auszuführen. Dadurch entfällt die Notwendigkeit, Ihren gesamten Test-Runner neu zu starten oder Ihren Code zu ändern, was Debugging-Zyklen erheblich beschleunigt.

**Hauptfunktionen:**
- **Echtzeit-Visualisierung** - Automatische Screenshot-Aufnahme nach jedem Befehl (click, toBeExisting usw.)
- **Live-Browser-Vorschau** - Sehen Sie den aktuellen Zustand Ihrer Anwendung während der Testausführung
- **Befehls-Zeitleiste** - Zeigen Sie detaillierte Logs mit Zeitstempeln für jede Aktion an
- **Interaktives erneutes Ausführen** - Klicken Sie auf einen beliebigen Test oder eine Suite, um sie sofort erneut auszuführen
- **Dasselbe Dashboard-Fenster** - Erneute Ausführungen werden in das bestehende Dashboard-Fenster gestreamt, ohne neue Tabs zu öffnen
- **Erneute Ausführungen verwenden einen Browser wieder** - Die erste erneute Ausführung einer Spec-Datei startet einen Browser und hält ihn offen; jede weitere erneute Ausführung dieser Datei verbindet sich mit ihm, sodass weder Launcher, Treiber noch Browser gestartet werden und Seiten aus dem Cache des Browsers geladen werden. Der Browser wird vor jeder solchen erneuten Ausführung zurückgesetzt (zusätzliche Fenster geschlossen, Cookies gelöscht, der Speicher des letzten Origins geleert, die Seite auf `about:blank` belassen). „Alle ausführen“, Cucumber, mehrere Capabilities und andere Runner starten wie bisher einen neuen Testprozess; deaktivieren Sie dieses Verhalten mit `warmReruns: false`. „Stopp“ beendet die gehaltene Session, und das Schließen des Dashboards beendet alle. Der Treiber hinter einer gehaltenen Session wird mit ihr gestoppt, wenn WebdriverIO diesen Treiber gestartet hat; ein Treiber, mit dem sich Ihre Konfiguration verbindet (ein `port`, ein entfernter Host oder Pfad oder Cloud-Zugangsdaten), läuft weiter. Eine erneute Ausführung, die beendet wird, bevor sie die gehaltene Session erreicht – etwa eine, deren bearbeitete Konfiguration nicht geladen werden kann –, beendet diese Session, sodass die nächste erneute Ausführung der Datei einen frischen Browser startet. Dasselbe gilt für eine erneute Ausführung, die abgebrochen wurde oder abgestürzt ist, bevor sie das Aufräumen abgeschlossen hat, da die Session möglicherweise noch enthält, was dieser Lauf eingerichtet hat
- **Scrollbarer Verlauf** - Überprüfen Sie jeden beliebigen Zeitpunkt der Testausführung
- **Watch-Modus** - Unter `wdio run wdio.conf.ts --watch` meldet jeder Lauf nach einer Änderung an einer Spec-Datei an dasselbe Dashboard: Die erneute Ausführung verbindet sich mit der Browser-Session, die der letzte Lauf offen gelassen hat, und wird als neuer Lauf angezeigt

## Demo {#demo}

### ▶️ Test-Runner {#️-test-runner}
![Test Runner Demo](/img/devtools/test-runner.gif)

### 🛠️ Test-Rerunner {#️-test-rerunner}
![Test Rerunner Demo](/img/devtools/test-rerunner.gif)

### 🛑 Test-Runner stoppen {#-stop-test-runner}
![Stop Test Runner Demo](/img/devtools/stop-runner.gif)

### ⚡ Aktionen, Snapshot & Befehls-Logs {#-actions-snapshot--command-logs}
![Actions, Snapshot & Command Logs Demo](/img/devtools/actions-command-logs.gif)