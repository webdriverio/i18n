---
id: debug-nightwatch-tests
title: Déboguer les tests Nightwatch
description: "Déboguez les tests Nightwatch.js sans les modifier, en rejouant la page, la capture d'écran, les requêtes réseau et la sortie console de chaque commande, sur votre machine et en CI."
---

Un test Nightwatch en échec vous indique quelle commande ou assertion a échoué, mais pas à quoi ressemblait la page, quelle requête a échoué ni ce qu'affichait la console du navigateur à ce moment-là. [WebdriverIO DevTools](/docs/devtools) enregistre tout cela pour chaque commande Nightwatch, à partir d'une seule entrée dans votre configuration Nightwatch et sans aucune modification de vos fichiers de test. Utilisez le **mode live** pour observer un test en échec, inspecter chaque étape et le relancer sur votre machine, et le **mode trace** pour conserver un fichier rejouable des échecs en CI. Il fonctionne avec les interfaces `describe`/`it` et exports-object de Nightwatch ainsi qu'avec Cucumber, dans les navigateurs de bureau et mobiles et dans les applications Appium. Une application native n'a ni page ni console de navigateur ; DevTools y enregistre donc plutôt la capture d'écran et l'arbre des éléments de chaque étape ; voir [Tests mobiles](/docs/devtools/mobile).

## Configurer DevTools {#set-up-devtools}

Installez l'adaptateur :

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

Ajoutez-le à votre configuration en tant que `globals` :

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools()
    }
  }
}
```

`'goog:loggingPrefs'` permet à l'adaptateur de lire les requêtes réseau depuis Chrome. `webSocketUrl: true` lui permet de charger son enregistreur de page avant l'exécution des propres scripts de chaque page, de sorte que la page rejouée soit exacte juste après une navigation. L'adaptateur nécessite Node.js 22.23.4+, 24.22.1+ ou 26.15.1+ et Nightwatch 3 ou une version ultérieure. Pour Cucumber, enregistrez également ses hooks comme indiqué sur la page [Nightwatch DevTools](/docs/devtools/nightwatch#cucumber--bdd).

Vos tests restent tels quels. Voici un test Nightwatch ordinaire :

```js title="tests/login.js"
describe('login', function () {
  it('logs in with valid credentials', function (browser) {
    browser
      .navigateTo('https://the-internet.herokuapp.com/login')
      .setValue('#username', 'tomsmith')
      .setValue('#password', 'SuperSecretPassword!')
      .click('button[type="submit"]')
      .assert.textContains('#flash', 'You logged into a secure area')
  })
})
```

## Déboguer un test en échec sur votre machine {#debug-a-failing-test-on-your-machine}

Lancez le test qui échoue :

```sh
npx nightwatch tests/login.js
```

Le tableau de bord DevTools s'ouvre dans une nouvelle fenêtre de navigateur et se remplit au fur et à mesure de l'exécution du test. L'exécution reste ouverte une fois les tests terminés afin que vous puissiez consulter les résultats ; fermez la fenêtre du tableau de bord pour y mettre fin. Ensuite :

1. Sélectionnez le test en échec dans la barre latérale. La liste **Actions** affiche ses commandes dans l'ordre de leur exécution, et celle qui a échoué est signalée.
2. Sélectionnez une commande. Le panneau du navigateur affiche la page telle qu'elle était après cette commande, ce qui vous permet de voir si l'élément attendu était présent, masqué ou recouvert.
3. Utilisez les onglets du bas pour trouver la cause :

| Vous voulez savoir | Consultez |
| --- | --- |
| L'erreur et la ligne qui l'a déclenchée | **Errors**, puis **Source** pour voir le code du test |
| Avec quels arguments la commande sélectionnée a été appelée et ce qu'elle a renvoyé | **Log** |
| Si un appel d'API a échoué ou a renvoyé quelque chose d'inattendu | **Network**, puis sélectionnez une requête pour voir ses en-têtes, son statut et sa durée |
| Si l'application a journalisé une erreur ou levé une exception | **Console** |

4. Corrigez le test ou l'application, puis cliquez sur ▶ dans la ligne du test pour relancer uniquement ce test. La relance redémarre Nightwatch avec votre configuration, elle exécute donc votre code modifié, et rend compte de ses résultats dans la même fenêtre.

Les vérifications `browser.assert` et `browser.verify`, y compris celles avec `.not`, sont des lignes à part entière indiquant les valeurs attendues et réelles.

## Déboguer un test qui réussit en local mais échoue en CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

La CI n'a pas d'écran sur lequel ouvrir un tableau de bord ; enregistrez donc plutôt une trace. Passez en mode trace uniquement en CI :

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools(process.env.CI ? { mode: 'trace' } : {})
    }
  }
}
```

Cela écrit une trace par session de navigateur dans un dossier `test-results/` à côté de vos tests. Pour les scénarios Cucumber et l'interface exports-object, vous pouvez écrire une trace par test et ne conserver que celles des tests en échec :

```js
globals: nightwatchDevtools(process.env.CI
  ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
  : {})
```

Avec l'interface `describe`/`it`, Nightwatch ne signale le début d'un test qu'une seule fois par fichier ; une trace par test couvre donc le fichier entier et porte le nom de son premier test. Conservez dans ce cas le comportement par défaut, à savoir une trace par session.

Téléversez les dossiers en tant qu'artefact de build. Sur GitHub Actions :

```yaml title=".github/workflows/test.yml"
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

Le [lecteur de traces](/docs/devtools/trace-player) liste chaque trace avec son résultat, les échecs en premier. Il possède les mêmes onglets que le tableau de bord, ainsi que le voyage dans le temps du DOM, l'onglet **A11y** et la superposition d'éléments, qui copient un localisateur CSS que vous pouvez coller dans une commande Nightwatch, et une pellicule de l'exécution que vous pouvez faire défiler. Pour ouvrir une trace sans rien installer, déposez le dossier sur [trace.webdriver.io](https://trace.webdriver.io) ; le fichier est lu dans l'onglet de votre navigateur et n'est téléversé nulle part.

Par défaut, les traces masquent les champs de mot de passe ainsi que les en-têtes `Authorization`, `Cookie` et `Set-Cookie`. Ajoutez l'option [`secrets`](/docs/devtools/dashboard#secret-redaction) pour d'autres valeurs, comme les jetons d'API, avant de partager une trace.

## Déboguer un test instable {#debug-a-flaky-test}

Un test instable échoue lors d'une exécution et réussit lors de la suivante. Comparez les deux exécutions plutôt que de lire deux journaux côte à côte.

Sur votre machine, survolez la ligne du test en échec et cliquez sur l'icône insecte-et-lecture à côté de ▶. [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) conserve l'exécution en échec, relance le test et ouvre l'onglet **Compare** avec les deux exécutions alignées commande par commande. La première commande où elles diffèrent est mise en évidence, ainsi que les valeurs attendues et reçues de l'assertion.

En CI, l'option `--retries` de Nightwatch relance un test au sein de la même exécution sans en informer l'adaptateur ; une trace ne peut donc pas être conservée simplement parce qu'un test a nécessité une nouvelle tentative : un test qui a échoué puis réussi est compté comme réussi. Pour détecter une instabilité en CI, conservez toutes les traces des exécutions sur lesquelles vous la traquez : omettez `tracePolicy`, afin que le mode trace conserve tout, comme dans la première configuration CI ci-dessus.

## Confier un échec à un agent de code {#hand-a-failure-to-a-coding-agent}

Chaque trace contient `transcript.md`, un résumé Markdown des commandes du test avec leurs sélecteurs, valeurs et erreurs. Indiquez à votre agent la trace du test en échec et demandez-lui de lire d'abord `transcript.md`, ou cliquez sur **Copy** dans l'onglet **Transcript** du lecteur pour coller la transcription et les erreurs d'échec dans une conversation.

## Dépannage {#troubleshooting}

**L'onglet Network est vide.** Ajoutez `'goog:loggingPrefs': { performance: 'ALL' }` aux `desiredCapabilities` comme indiqué dans la configuration. Pour obtenir les messages de la console et les requêtes réseau en temps réel, passez également `bidi: true` à `nightwatchDevtools()` avec `webSocketUrl: true` dans les capabilities.

**Le journal indique `Could not find nightwatch config` et `test rerun will be unavailable`.** Les boutons ▶ et Preserve & Rerun redémarrent Nightwatch avec votre fichier de configuration ; l'adaptateur doit donc le trouver. Il utilise le fichier passé avec `--config` (ou `-c`), ou à défaut le premier `nightwatch.conf.*` dans le dossier courant ou dans un dossier parent. Passez `--config` ou lancez Nightwatch depuis le dossier du fichier de configuration ou l'un de ses sous-dossiers.

**L'exécution ne se termine pas une fois les tests terminés.** En mode live, l'exécution attend que vous fermiez la fenêtre du tableau de bord. Appuyez sur Ctrl+C pour y mettre fin tout en laissant la fenêtre ouverte, ou utilisez le mode trace en CI.

## Étapes suivantes {#next-steps}

- [Nightwatch DevTools](/docs/devtools/nightwatch) : toutes les options, la configuration de Cucumber, les enregistrements vidéo et la capture BiDi.
- [Mode trace](/docs/devtools/wdio/trace-mode) : ce que contient une trace et le fonctionnement de la granularité et de la rétention.
- [Lecteur de traces](/docs/devtools/trace-player) : les onglets du lecteur, les raccourcis clavier et les liens partageables.
- [Tests mobiles](/docs/devtools/mobile) : déboguer les tests Appium sur Android et iOS.