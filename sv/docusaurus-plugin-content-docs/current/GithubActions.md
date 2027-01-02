---
id: githubactions
title: Github Actions
description: "Kör dina WebdriverIO-tester på GitHub Actions genom att lägga till en arbetsflödesfil i ditt repository."
---

Om ditt repository ligger på Github kan du använda [Github Actions](https://docs.github.com/en/actions) för att köra dina tester på Githubs infrastruktur.

1. varje gång du pushar ändringar
2. vid varje skapande av en pull request
3. vid schemalagd tid
4. genom manuell utlösning

Skapa en `.github/workflows`-katalog i roten av ditt repository. Lägg till en Yaml-fil, till exempel `.github/workflows/ci.yaml`. Där konfigurerar du hur dina tester ska köras.

Se [jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml) för en referensimplementation och [exempel på testkörningar](https://github.com/webdriverio/jasmine-boilerplate/actions?query=workflow%3ACI).

```yaml reference
https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml
```

Läs mer i [Github Docs](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/manually-running-a-workflow?tool=cli) om hur du skapar arbetsflödesfiler.

## Firefox på Windows-runners {#firefox-on-windows-runners}

Som standard skapar Geckodriver varje temporär Firefox-profil i `%TEMP%`, på systemdisken `C:`. På en GitHub-hostad Windows-runner fyller flera Firefox-sessioner som startar samtidigt diskkön för `C:`. De körande Firefox-sessionerna slutar då svara i 5 till 20 sekunder, och testerna får timeout.

När WebdriverIO startar Geckodriver på Windows i GitHub Actions (`RUNNER_TEMP` är satt) skapar det Firefox-profilerna i `RUNNER_TEMP`, som ligger på `D:` på GitHub-hostade runners. Geckodriver tar fortfarande bort varje profil när sessionen avslutas. En `profileRoot` som du själv anger har alltid företräde. För att behålla profilerna i `%TEMP%`:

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

Uppmätt på `windows-latest` (Windows Server 2025, 2 kärnor, 4 logiska processorer), med upp till 4 Chrome- och Firefox-sessioner samtidigt, 10 jobb vardera:

| Profiler i | Firefox-stopp på 5 s eller mer | Sessionsstart (`POST /session`), median / max |
|---|---|---|
| `%TEMP%` på `C:` | 14, i 7 av 10 jobb | 7,3 s / 36,0 s |
| `RUNNER_TEMP` på `D:` | 0 | 2,3 s / 13,0 s |

Andra CI-system sätter inte `RUNNER_TEMP`, så profilerna ligger kvar i `%TEMP%`. Om du ser samma stopp där, sätt `profileRoot` till en mapp på en disk som inte är systemdisken:

| CI-system | Standard i WebdriverIO | CI-systemets temporära mapp |
|---|---|---|
| GitHub Actions, GitHub-hostad | profiler i `RUNNER_TEMP` (`D:`) | `RUNNER_TEMP` |
| GitHub Actions, self-hosted | profiler i `RUNNER_TEMP` (kontrollera att den inte ligger på systemdisken) | `RUNNER_TEMP` |
| Azure Pipelines | `%TEMP%` (inte uppmätt) | `AGENT_TEMPDIRECTORY` |
| Jenkins | `%TEMP%` | `WORKSPACE_TMP` |
| Andra CI-system | `%TEMP%` | — |