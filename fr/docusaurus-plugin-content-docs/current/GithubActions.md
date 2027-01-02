---
id: githubactions
title: Github Actions
description: "Exécutez vos tests WebdriverIO sur GitHub Actions en ajoutant un fichier de workflow à votre dépôt."
---

Si votre dépôt est hébergé sur Github, vous pouvez utiliser [Github Actions](https://docs.github.com/en/actions) pour exécuter vos tests sur l'infrastructure de Github :

1. chaque fois que vous poussez des modifications
2. à chaque création de pull request
3. à une heure planifiée
4. par déclenchement manuel

À la racine de votre dépôt, créez un répertoire `.github/workflows`. Ajoutez un fichier Yaml, par exemple `.github/workflows/ci.yaml`. C'est là que vous configurerez la façon d'exécuter vos tests.

Consultez [jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml) pour une implémentation de référence, ainsi que des [exemples d'exécutions de tests](https://github.com/webdriverio/jasmine-boilerplate/actions?query=workflow%3ACI).

```yaml reference
https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml
```

Consultez la [documentation Github](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/manually-running-a-workflow?tool=cli) pour plus d'informations sur la création de fichiers de workflow.

## Firefox sur les runners Windows {#firefox-on-windows-runners}

Par défaut, Geckodriver crée chaque profil Firefox temporaire dans `%TEMP%`, sur le disque système `C:`. Sur un runner Windows hébergé par GitHub, plusieurs sessions Firefox qui démarrent en même temps saturent la file d'attente du disque `C:`. Les sessions Firefox en cours cessent alors de répondre pendant 5 à 20 secondes, et les tests dépassent leur délai d'expiration.

Lorsque WebdriverIO démarre Geckodriver sous Windows dans GitHub Actions (`RUNNER_TEMP` est défini), il crée les profils Firefox dans `RUNNER_TEMP`, qui se trouve sur `D:` sur les runners hébergés par GitHub. Geckodriver supprime toujours chaque profil à la fin de la session. Un `profileRoot` que vous définissez est toujours prioritaire. Pour conserver les profils dans `%TEMP%` :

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

Mesures effectuées sur `windows-latest` (Windows Server 2025, 2 cœurs, 4 processeurs logiques), avec jusqu'à 4 sessions Chrome et Firefox simultanées, 10 jobs chacune :

| Profils dans | Blocages de Firefox de 5 s ou plus | Démarrage de session (`POST /session`), médiane / max |
|---|---|---|
| `%TEMP%` sur `C:` | 14, dans 7 jobs sur 10 | 7,3 s / 36,0 s |
| `RUNNER_TEMP` sur `D:` | 0 | 2,3 s / 13,0 s |

Les autres systèmes de CI ne définissent pas `RUNNER_TEMP`, donc les profils restent dans `%TEMP%`. Si vous y constatez les mêmes blocages, définissez `profileRoot` sur un dossier situé sur un disque autre que le disque système :

| Système de CI | Comportement par défaut dans WebdriverIO | Dossier temporaire de la CI |
|---|---|---|
| GitHub Actions, hébergé par GitHub | profils dans `RUNNER_TEMP` (`D:`) | `RUNNER_TEMP` |
| GitHub Actions, auto-hébergé | profils dans `RUNNER_TEMP` (vérifiez qu'il ne se trouve pas sur le disque système) | `RUNNER_TEMP` |
| Azure Pipelines | `%TEMP%` (non mesuré) | `AGENT_TEMPDIRECTORY` |
| Jenkins | `%TEMP%` | `WORKSPACE_TMP` |
| Autres systèmes de CI | `%TEMP%` | — |