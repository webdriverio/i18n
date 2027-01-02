---
id: debug-webdriverio-tests
title: Déboguer les tests WebdriverIO
description: "Découvrez pourquoi un test WebdriverIO échoue, sur votre machine ou uniquement en CI, en rejouant la page, la capture d'écran, les requêtes réseau et la sortie console de chaque étape avec DevTools."
---

Un test WebdriverIO qui échoue vous indique quelle commande ou assertion a échoué, mais pas à quoi ressemblait la page, quelle requête a échoué ni ce que la console du navigateur affichait à ce moment-là. [WebdriverIO DevTools](/docs/devtools) enregistre tout cela pour chaque commande. Utilisez le **mode live** pour observer un test qui échoue, inspecter chaque étape et le relancer sur votre machine, et le **mode trace** pour conserver un fichier rejouable de chaque échec en CI. Il fonctionne avec Mocha, Jasmine et Cucumber, dans les navigateurs desktop et mobiles ainsi que dans les applications Appium. Une application native n'a ni page ni console de navigateur ; DevTools y enregistre donc plutôt la capture d'écran et l'arborescence des éléments de chaque étape ; voir [Tests mobiles](/docs/devtools/mobile).

## Configurer DevTools {#set-up-devtools}

Installez le service :

```sh
npm install @wdio/devtools-service --save-dev
```

Ajoutez-le à votre configuration :

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: ['devtools'],
}
```

Le service nécessite Node.js 22.23.4+, 24.22.1+ ou 26.15.1+ et une session de navigateur avec WebDriver BiDi (Chrome 114+, Firefox 130+), que WebdriverIO active automatiquement. Toutes les options se trouvent sur la page [WebdriverIO DevTools](/docs/devtools/wdio).

## Déboguer un test qui échoue sur votre machine {#debug-a-failing-test-on-your-machine}

Exécutez la spec qui échoue :

```sh
npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts
```

Le tableau de bord DevTools s'ouvre dans une nouvelle fenêtre de navigateur et se remplit au fur et à mesure de l'exécution du test. Une fois l'exécution terminée :

1. Sélectionnez le test en échec dans la barre latérale. La liste **Actions** affiche ses commandes dans l'ordre d'exécution, et celle qui a échoué est signalée.
2. Sélectionnez une commande. Le volet du navigateur affiche la page telle qu'elle était après cette commande, ce qui vous permet de voir si l'élément attendu était présent, masqué ou recouvert.
3. Utilisez les onglets du bas pour trouver la cause :

| Vous voulez savoir | Consultez |
| --- | --- |
| L'erreur et la ligne qui l'a déclenchée | **Errors**, puis **Source** pour voir le code du test |
| Avec quels arguments la commande sélectionnée a été appelée et ce qu'elle a renvoyé | **Log** |
| Si un appel d'API a échoué ou renvoyé quelque chose d'inattendu | **Network**, puis sélectionnez une requête pour voir ses en-têtes, son statut et sa durée |
| Si l'application a journalisé une erreur ou levé une exception | **Console** |

4. Corrigez le test ou l'application, puis cliquez sur ▶ sur la ligne du test pour relancer uniquement ce test. La relance démarre un nouveau processus de test, elle exécute donc votre code modifié, et s'affiche dans la même fenêtre.

Pour plutôt vous arrêter à un point du test et essayer des commandes manuellement, utilisez [`browser.debug()`](/docs/debugging#the-debug-command).

## Déboguer un test qui réussit en local mais échoue en CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

La CI n'a pas d'écran sur lequel ouvrir un tableau de bord, enregistrez donc plutôt une trace. Passez en mode trace uniquement en CI, et ne conservez que les tests qui ont échoué :

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
            : {}
        ]
    ]
}
```

À la fin de chaque worker, le service affiche le chemin de chaque trace conservée :

```text
DevTools trace saved to /path/to/project/test-results/login_e2e-logs-in-chrome/trace.zip
```

Les traces sont écrites dans un dossier `test-results/` situé à côté de votre configuration WebdriverIO, ou dans votre `outputDir` si vous en avez défini un. Un test qui réussit n'écrit rien, donc une exécution au vert ne laisse rien à téléverser. Téléversez le dossier en tant qu'artefact de build. Sur GitHub Actions :

```yaml title=".github/workflows/test.yml"
      - name: Run tests
        run: npx wdio run wdio.conf.ts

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

Pour ouvrir les traces, téléchargez l'artefact, décompressez-le et exécutez :

```sh
npx show-trace test-results/
```

Le [lecteur de traces](/docs/devtools/trace-player) liste chaque test avec son résultat, les échecs en premier. Il dispose des mêmes onglets que le tableau de bord, ainsi que du voyage dans le temps du DOM, de l'onglet **A11y** pour copier un sélecteur fonctionnel et d'une pellicule de l'exécution que vous pouvez parcourir. Pour ouvrir une trace sans rien installer, déposez le dossier sur [trace.webdriver.io](https://trace.webdriver.io) ; le fichier est lu dans l'onglet de votre navigateur et n'est téléversé nulle part.

Par défaut, les traces masquent les champs de mot de passe ainsi que les en-têtes `Authorization`, `Cookie` et `Set-Cookie`. Ajoutez l'option [`secrets`](/docs/devtools/dashboard#secret-redaction) pour d'autres valeurs, comme des jetons d'API, avant de partager une trace.

## Déboguer un test instable {#debug-a-flaky-test}

Un test instable échoue lors d'une exécution et réussit lors de la suivante. Comparez les deux exécutions plutôt que de lire deux journaux côte à côte.

Sur votre machine, survolez la ligne du test en échec et cliquez sur l'icône insecte-et-lecture à côté de ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) conserve l'exécution en échec, relance le test et ouvre l'onglet **Compare** avec les deux exécutions alignées commande par commande. La première commande où elles diffèrent est mise en évidence, ainsi que les valeurs attendue et reçue de l'assertion.

En CI, relancez une fois les tests en échec, et modifiez la politique de la section précédente pour qu'elle conserve aussi chaque test ayant nécessité une relance :

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    mochaOpts: {
        retries: 1
    },
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
            : {}
        ]
    ]
}
```

Chaque tentative écrit son propre dossier, par exemple `test-results/login_e2e-logs-in-chrome/trace.zip` pour la première tentative et `test-results/login_e2e-logs-in-chrome-retry1/trace.zip` pour la relance, ce qui vous permet d'ouvrir la tentative en échec à côté de celle qui a réussi. Les relances définies avec `specFileRetries` s'exécutent dans un nouveau worker et ne sont pas suivies comme des relances ; utilisez les relances propres au framework (`mochaOpts.retries` ou `cucumberOpts.retry`). Les autres politiques sont listées dans [Rétention](/docs/devtools/wdio/trace-mode#retention--tracepolicy).

## Confier un échec à un agent de code {#hand-a-failure-to-a-coding-agent}

Chaque trace contient `transcript.md`, un résumé Markdown des commandes du test avec leurs sélecteurs, valeurs et erreurs. Indiquez à votre agent le dossier du test en échec et demandez-lui de lire d'abord `transcript.md`, ou cliquez sur **Copy** dans l'onglet **Transcript** du lecteur pour coller la transcription et les erreurs dans une conversation. Définissez `traceFormat: 'ndjson-directory'` pour écrire la trace sous forme de fichiers bruts que l'agent peut lire sans décompression. [Agents IA](/docs/ai-agents) couvre le reste de cette configuration.

## Dépannage {#troubleshooting}

**`test-results/` est vide après une exécution en échec.** Vérifiez que le job s'exécute avec `CI` défini, afin que la configuration ci-dessus choisisse le mode trace, et recherchez la ligne `DevTools trace saved to` dans la sortie. Avec `tracePolicy: 'retain-on-failure'`, un test qui a échoué puis réussi lors d'une relance est considéré comme réussi et n'est pas conservé ; utilisez `'retain-on-failure-and-retries'` pour le conserver.

**L'onglet Network est vide pour une application native.** Une application native n'a pas de page depuis laquelle lire les requêtes, et Appium ne fournit pas WebDriver BiDi. Capturez le trafic de l'application avec le plugin appium-interceptor, qui fonctionne sur Android avec Appium 3, comme décrit dans [Réseau des applications natives](/docs/devtools/mobile#native-app-network). Pour les sessions Appium, définissez également `'wdio:enforceWebDriverClassic': true` dans le bloc de capacités.

## Étapes suivantes {#next-steps}

- [Mode trace](/docs/devtools/wdio/trace-mode) : toutes les options de trace, notamment la granularité, la rétention, les captures d'écran et la vidéo.
- [Lecteur de traces](/docs/devtools/trace-player) : les onglets du lecteur, les raccourcis clavier et les liens partageables.
- [Tests mobiles](/docs/devtools/mobile) : déboguer les tests Appium sur Android et iOS.
- [Intégration Allure](/docs/devtools/allure) : joindre des traces à un rapport Allure.
- [Débogage](/docs/debugging) : `browser.debug()`, points d'arrêt de l'IDE et profilage.