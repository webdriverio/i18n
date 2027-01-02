---
id: githubactions
title: Github Actions
description: "Uruchamiaj testy WebdriverIO w GitHub Actions, dodając plik workflow do swojego repozytorium."
---

Jeśli Twoje repozytorium jest hostowane na Github, możesz użyć [Github Actions](https://docs.github.com/en/actions), aby uruchamiać testy na infrastrukturze Github.

1. za każdym razem, gdy wypychasz zmiany
2. przy każdym utworzeniu pull requesta
3. o zaplanowanym czasie
4. poprzez ręczne wywołanie

W katalogu głównym repozytorium utwórz katalog `.github/workflows`. Dodaj plik Yaml, na przykład `.github/workflows/ci.yaml`. W nim skonfigurujesz sposób uruchamiania testów.

Zobacz [jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml) jako przykładową implementację oraz [przykładowe uruchomienia testów](https://github.com/webdriverio/jasmine-boilerplate/actions?query=workflow%3ACI).

```yaml reference
https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml
```

Więcej informacji na temat tworzenia plików workflow znajdziesz w [dokumentacji Github](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/manually-running-a-workflow?tool=cli).

## Firefox na runnerach Windows {#firefox-on-windows-runners}

Domyślnie Geckodriver tworzy każdy tymczasowy profil Firefoksa w `%TEMP%`, na dysku systemowym `C:`. Na hostowanym przez GitHub runnerze Windows kilka sesji Firefoksa uruchamianych w tym samym czasie zapełnia kolejkę dyskową `C:`. Działające sesje Firefoksa przestają wtedy odpowiadać na 5 do 20 sekund, a testy kończą się przekroczeniem limitu czasu.

Gdy WebdriverIO uruchamia Geckodriver na Windows w GitHub Actions (ustawiona jest zmienna `RUNNER_TEMP`), tworzy profile Firefoksa w `RUNNER_TEMP`, który na runnerach hostowanych przez GitHub znajduje się na dysku `D:`. Geckodriver nadal usuwa każdy profil po zakończeniu sesji. Ustawiony przez Ciebie `profileRoot` zawsze ma pierwszeństwo. Aby zachować profile w `%TEMP%`:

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

Pomiary na `windows-latest` (Windows Server 2025, 2 rdzenie, 4 procesory logiczne), z maksymalnie 4 sesjami Chrome i Firefoksa jednocześnie, po 10 zadań każda:

| Profile w | Zawieszenia Firefoksa trwające 5 s lub dłużej | Start sesji (`POST /session`), mediana / maks. |
|---|---|---|
| `%TEMP%` na `C:` | 14, w 7 z 10 zadań | 7,3 s / 36,0 s |
| `RUNNER_TEMP` na `D:` | 0 | 2,3 s / 13,0 s |

Inne systemy CI nie ustawiają `RUNNER_TEMP`, więc profile pozostają w `%TEMP%`. Jeśli zaobserwujesz tam takie same zawieszenia, ustaw `profileRoot` na folder na dysku, który nie jest dyskiem systemowym:

| System CI | Domyślnie w WebdriverIO | Folder tymczasowy CI |
|---|---|---|
| GitHub Actions, hostowane przez GitHub | profile w `RUNNER_TEMP` (`D:`) | `RUNNER_TEMP` |
| GitHub Actions, self-hosted | profile w `RUNNER_TEMP` (sprawdź, czy nie znajduje się na dysku systemowym) | `RUNNER_TEMP` |
| Azure Pipelines | `%TEMP%` (nie mierzono) | `AGENT_TEMPDIRECTORY` |
| Jenkins | `%TEMP%` | `WORKSPACE_TMP` |
| Inne systemy CI | `%TEMP%` | — |