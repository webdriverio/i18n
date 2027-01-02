---
id: githubactions
title: Github Actions
description: "Führen Sie Ihre WebdriverIO-Tests auf GitHub Actions aus, indem Sie Ihrem Repository eine Workflow-Datei hinzufügen."
---

Wenn Ihr Repository auf Github gehostet wird, können Sie [Github Actions](https://docs.github.com/en/actions) verwenden, um Ihre Tests auf der Infrastruktur von Github auszuführen:

1. jedes Mal, wenn Sie Änderungen pushen
2. bei jeder Erstellung eines Pull Requests
3. zu geplanten Zeiten
4. durch manuelles Auslösen

Erstellen Sie im Stammverzeichnis Ihres Repositorys ein Verzeichnis `.github/workflows`. Fügen Sie eine Yaml-Datei hinzu, zum Beispiel `.github/workflows/ci.yaml`. Darin konfigurieren Sie, wie Ihre Tests ausgeführt werden.

Siehe [jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml) für eine Referenzimplementierung sowie [Beispiel-Testläufe](https://github.com/webdriverio/jasmine-boilerplate/actions?query=workflow%3ACI).

```yaml reference
https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml
```

Weitere Informationen zum Erstellen von Workflow-Dateien finden Sie in den [Github Docs](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/manually-running-a-workflow?tool=cli).

## Firefox auf Windows-Runnern {#firefox-on-windows-runners}

Standardmäßig erstellt Geckodriver jedes temporäre Firefox-Profil in `%TEMP%` auf dem Systemlaufwerk `C:`. Auf einem von GitHub gehosteten Windows-Runner füllen mehrere gleichzeitig startende Firefox-Sitzungen die Festplatten-Warteschlange von `C:`. Die laufenden Firefox-Sitzungen reagieren dann 5 bis 20 Sekunden lang nicht mehr, und Tests laufen in ein Timeout.

Wenn WebdriverIO Geckodriver unter Windows in GitHub Actions startet (`RUNNER_TEMP` ist gesetzt), erstellt es die Firefox-Profile in `RUNNER_TEMP`, das sich auf von GitHub gehosteten Runnern auf `D:` befindet. Geckodriver löscht jedes Profil weiterhin, wenn die Sitzung endet. Ein von Ihnen gesetztes `profileRoot` hat immer Vorrang. So behalten Sie die Profile in `%TEMP%`:

```ts title="wdio.conf.ts"
import os from 'node:os'

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'firefox',
        'wdio:geckodriverOptions': { profileRoot: os.tmpdir() }
    }]
}
```

Gemessen auf `windows-latest` (Windows Server 2025, 2 Kerne, 4 logische Prozessoren) mit bis zu 4 gleichzeitigen Chrome- und Firefox-Sitzungen, jeweils 10 Jobs:

| Profile in | Firefox-Hänger von 5 s oder mehr | Sitzungsstart (`POST /session`), Median / Max |
|---|---|---|
| `%TEMP%` auf `C:` | 14, in 7 von 10 Jobs | 7,3 s / 36,0 s |
| `RUNNER_TEMP` auf `D:` | 0 | 2,3 s / 13,0 s |

Andere CI-Systeme setzen `RUNNER_TEMP` nicht, daher bleiben die Profile dort in `%TEMP%`. Wenn Sie dort dieselben Hänger beobachten, setzen Sie `profileRoot` auf einen Ordner auf einem Laufwerk, das nicht das Systemlaufwerk ist:

| CI-System | Standard in WebdriverIO | Temporärer Ordner des CI |
|---|---|---|
| GitHub Actions, von GitHub gehostet | Profile in `RUNNER_TEMP` (`D:`) | `RUNNER_TEMP` |
| GitHub Actions, selbst gehostet | Profile in `RUNNER_TEMP` (prüfen Sie, dass es sich nicht auf dem Systemlaufwerk befindet) | `RUNNER_TEMP` |
| Azure Pipelines | `%TEMP%` (nicht gemessen) | `AGENT_TEMPDIRECTORY` |
| Jenkins | `%TEMP%` | `WORKSPACE_TMP` |
| Andere CI-Systeme | `%TEMP%` | — |