---
id: githubactions
title: Github Actions
description: "Esegui i tuoi test WebdriverIO su GitHub Actions aggiungendo un file di workflow al tuo repository."
---

Se il tuo repository è ospitato su Github, puoi utilizzare [Github Actions](https://docs.github.com/en/actions) per eseguire i tuoi test sull'infrastruttura di Github.

1. ogni volta che effettui il push delle modifiche
2. alla creazione di ogni pull request
3. in orari programmati
4. tramite avvio manuale

Nella root del tuo repository, crea una directory `.github/workflows`. Aggiungi un file Yaml, ad esempio `.github/workflows/ci.yaml`. Al suo interno configurerai come eseguire i tuoi test.

Consulta [jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml) per un'implementazione di riferimento e alcuni [esempi di esecuzione dei test](https://github.com/webdriverio/jasmine-boilerplate/actions?query=workflow%3ACI).

```yaml reference
https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml
```

Trova maggiori informazioni sulla creazione dei file di workflow nella [documentazione di Github](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/manually-running-a-workflow?tool=cli).

## Firefox sui runner Windows {#firefox-on-windows-runners}

Per impostazione predefinita, Geckodriver crea ogni profilo temporaneo di Firefox in `%TEMP%`, sul disco di sistema `C:`. Su un runner Windows ospitato da GitHub, diverse sessioni di Firefox avviate contemporaneamente saturano la coda del disco `C:`. Le sessioni di Firefox in esecuzione smettono quindi di rispondere per 5-20 secondi e i test vanno in timeout.

Quando WebdriverIO avvia Geckodriver su Windows in GitHub Actions (`RUNNER_TEMP` è impostata), crea i profili di Firefox in `RUNNER_TEMP`, che sui runner ospitati da GitHub si trova su `D:`. Geckodriver elimina comunque ogni profilo al termine della sessione. Un `profileRoot` impostato da te ha sempre la precedenza. Per mantenere i profili in `%TEMP%`:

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

Misurazioni su `windows-latest` (Windows Server 2025, 2 core, 4 processori logici), con fino a 4 sessioni di Chrome e Firefox contemporanee, 10 job ciascuna:

| Profili in | Blocchi di Firefox di 5 s o più | Avvio della sessione (`POST /session`), mediana / massimo |
|---|---|---|
| `%TEMP%` su `C:` | 14, in 7 job su 10 | 7,3 s / 36,0 s |
| `RUNNER_TEMP` su `D:` | 0 | 2,3 s / 13,0 s |

Gli altri sistemi di CI non impostano `RUNNER_TEMP`, quindi i profili restano in `%TEMP%`. Se riscontri gli stessi blocchi anche lì, imposta `profileRoot` su una cartella che si trova su un disco diverso dal disco di sistema:

| Sistema di CI | Impostazione predefinita in WebdriverIO | Cartella temporanea della CI |
|---|---|---|
| GitHub Actions, ospitato da GitHub | profili in `RUNNER_TEMP` (`D:`) | `RUNNER_TEMP` |
| GitHub Actions, self-hosted | profili in `RUNNER_TEMP` (verifica che non si trovi sul disco di sistema) | `RUNNER_TEMP` |
| Azure Pipelines | `%TEMP%` (non misurato) | `AGENT_TEMPDIRECTORY` |
| Jenkins | `%TEMP%` | `WORKSPACE_TMP` |
| Altri sistemi di CI | `%TEMP%` | — |