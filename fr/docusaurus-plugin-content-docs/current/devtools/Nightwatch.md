---
id: nightwatch
title: Nightwatch DevTools
description: "Ajoutez l'interface de débogage DevTools à une suite de tests Nightwatch sans modifier les tests, et configurez les screencasts, la capture BiDi et le mode trace."
---

Adaptateur Nightwatch pour [WebdriverIO DevTools](https://github.com/webdriverio/devtools), permettant de déboguer les tests Nightwatch.js sans les modifier : un tableau de bord en direct et des fichiers de trace rejouables avec la capture d'écran de chaque étape, ainsi que le DOM, les requêtes réseau et la console dans les navigateurs, ou l'arborescence des éléments dans les applications natives Appium.

Pour découvrir pourquoi un test échoue, sur votre machine ou uniquement en CI, suivez [Déboguer les tests Nightwatch](/docs/devtools/debug-nightwatch-tests). Cette page est la référence pour chaque configuration et option.

## Installation {#installation}

```bash
npm install @wdio/nightwatch-devtools
```

Nécessite Node.js 22.23.4+, 24.22.1+ ou 26.15.1+ et Nightwatch 3 ou ultérieur. Pour Cucumber, `@cucumber/cucumber` doit être installé dans votre projet ; l'adaptateur utilise votre copie plutôt que d'en embarquer une.

## Configuration {#setup}

### Nightwatch standard (style mocha) {#standard-nightwatch-mocha-style}

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // Requis pour la capture des requêtes réseau
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

Exécutez vos tests normalement - l'interface DevTools s'ouvre automatiquement dans une nouvelle fenêtre de navigateur :

```bash
nightwatch
```

> Aucune modification de vos fichiers de test n'est nécessaire.

En mode live, l'exécution reste ouverte après la fin de vos tests afin que vous puissiez examiner les résultats. Fermez la fenêtre DevTools pour y mettre fin, ou appuyez sur Ctrl+C pour quitter en laissant la fenêtre ouverte.

### Cucumber / BDD {#cucumber--bdd}

Importez `cucumberHooksPath` en plus de l'export principal et passez-le à l'option `require` de Cucumber. Cela enregistre les hooks de scénario `Before` / `After` et les hooks d'étape `BeforeStep` / `AfterStep` qui reproduisent le comportement `beforeScenario` / `afterScenario` du service WebdriverIO. Un hook `After` exécuté avant la fermeture vide la trace de chaque scénario pendant que sa session de navigateur est encore active.

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default
const { cucumberHooksPath } = require('@wdio/nightwatch-devtools')

module.exports = {
  src_folders: ['features/step_definitions'],

  test_runner: {
    type: 'cucumber',
    options: {
      feature_path: 'features',
      require: [cucumberHooksPath] // <-- enregistre les hooks Cucumber de DevTools
    }
  },

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

## Options de configuration {#configuration-options}

| Option | Type | Défaut | Description |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | Port du serveur backend DevTools. Incrémenté automatiquement s'il est déjà utilisé. |
| `hostname` | `string` | `'localhost'` | Nom d'hôte auquel le serveur backend se lie. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Enregistrement vidéo `.webm` par session, en mode live uniquement. En mode trace, utilisez `filmstrip` / `video`. Voir [Screencast](#screencast) ci-dessous. |
| `bidi` | `boolean` | `false` | Active la capture WebDriver BiDi pour la console du navigateur + les exceptions JS + le réseau. Nécessite `webSocketUrl: true` dans vos capabilities et un chromedriver compatible BiDi. Une fois attaché, le chemin réseau par commande via le journal de performance Chrome est désactivé afin que les requêtes ne soient pas dupliquées. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` ouvre l'interface DevTools ; `trace` l'ignore et écrit à la place un artefact portable ; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) n'écrit que le manifeste des artefacts, sans trace. Voir [Mode trace](/docs/devtools/wdio/trace-mode). |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Structure de l'artefact de trace. S'applique uniquement avec `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Une trace par session / fichier de spec / test. `'test'` écrit chacune dans `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. S'applique uniquement avec `mode: 'trace'`. Voir [Mode trace](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). **Mise en garde :** l'interface BDD `describe/it` se réduit à une seule tranche à l'échelle de la session (voir [Découpage par test](#per-test-slicing--the-bdd-describeit-caveat)). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Quelles traces conserver. S'associe à `traceGranularity: 'test'`. S'applique uniquement avec `mode: 'trace'` ; la définir hors du mode trace journalise un avertissement. **Mise en garde :** seule `'retain-on-failure'` est fiable sur Nightwatch. Les autres politiques tenant compte des nouvelles tentatives s'y ramènent, car `--retries` réexécute un testcase en interne sans redéclencher les hooks par test du plugin. |
| `filmstrip` | `boolean` | `true` | Enregistre dans la trace une bande de screencast dense et continue pour une lecture navigable dans le lecteur de traces, et pas seulement une image par action. Exécute l'enregistreur de screencast (mode polling sur Nightwatch) pendant la session. L'enregistreur en polling saute un cycle lorsqu'une commande ou une capture par action occupe le driver (dès que l'image la plus récente a trois intervalles d'ancienneté, il interroge quand même, de sorte que l'écart maximal est d'environ trois intervalles plus une capture d'écran ; jamais pendant un clic, une saisie ou une capture), et conserve la capture d'écran de chaque capture par action comme image, afin que ses interrogations ne passent pas devant le test. S'applique uniquement avec `mode: 'trace'`. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Stocke les feuilles de style et les polices utilisées par les pages, afin que le lecteur les rejoue depuis l'archive plutôt que depuis le site ; `'none'` ne stocke rien. Les images sont toujours rejouées depuis le site. S'applique uniquement avec `mode: 'trace'`. Voir [Mode trace](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Capture d'écran par test. Mode trace + `traceGranularity: 'test'` uniquement. **Production uniquement** — le PNG est écrit dans le répertoire de sortie de la trace (et dans le manifeste lorsque `emitArtifactsManifest: true`) ; il n'est pas joint en ligne à Allure (voir la note ci-dessous). |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Tranche vidéo par test, conservée selon la politique donnée (par ex. `'retain-on-failure'`). Mode trace + `traceGranularity: 'test'` uniquement. Une valeur autre que `off` démarre elle-même l'enregistreur de screencast — vous n'avez **pas** besoin en plus de `filmstrip` ou `screencast.enabled`. **Production uniquement** — le `.webm` est écrit dans le répertoire de sortie de la trace (et dans le manifeste lorsque `emitArtifactsManifest: true`) ; il n'est pas joint en ligne à Allure. |
| `emitArtifactsManifest` | `boolean` | `false` | Écrit le manifeste `devtools-artifacts-<sessionId>.json` (l'index générique que les reporters/la CI consomment pour découvrir les artefacts produits) à côté de la trace. **Optionnel pour Nightwatch** — il n'existe aucun signal Allure en direct permettant une détection automatique, donc contrairement à WDIO/Selenium il n'est jamais activé automatiquement. S'applique uniquement avec `mode: 'trace'`. |
| `captureAssertions` | `boolean` | `true` | Capture les assertions comme lignes d'action de la trace — `node:assert` ainsi que les natifs `browser.assert`/`browser.verify`, y compris les matchers négatifs `.not.*`. Définissez `false` pour désactiver. |
| `recordOrder` | `boolean` | `false` | Enregistre l'ordre dans lequel chaque page a reçu ses réponses `fetch`/XHR, ses timers, ses frames d'animation et ses événements d'entrée, ainsi que la position de chaque commande dans cet ordre (un appel de page supplémentaire par commande), conservé avec un test préservé et dans les fichiers de trace. La relecture réseau rejoue alors dans cet ordre. Voir [Enregistrer l'ordre des événements de page](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | Remplace la valeur des champs de mot de passe par `••••` dans la page rejouée, et masque ce qui y a été saisi ainsi que les valeurs des en-têtes `Authorization`, `Proxy-Authorization`, `Cookie` et `Set-Cookie` dans les lignes de commande, le réseau, la console et la trace, en mode live comme en mode trace. `false` désactive les deux ([voir Masquage des mots de passe](/docs/devtools/dashboard#password-masking) et [Masquage des secrets](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Masque également le texte et la valeur de chaque élément correspondant à ces sélecteurs CSS, ainsi que tout son contenu, dans la page rejouée. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Valeurs remplacées par `••••` dans tout ce que reçoivent le tableau de bord et la trace, en plus des mots de passe saisis que `maskInputs` masque : lignes de commande, console, réseau, DOM, sources. `{ env: 'NAME' }` lit la valeur depuis cette variable au démarrage ; une valeur de moins de 4 caractères est ignorée avec un avertissement ([voir Masquage des secrets](/docs/devtools/dashboard#secret-redaction)) |

> **La pièce jointe Allure en ligne n'est pas prise en charge pour Nightwatch.** Son reporter officiel `nightwatch-allure` fonctionne a posteriori (pas d'API de pièce jointe en direct), et `attachment()` de `allure-js-commons` ne fait rien dans une exécution Nightwatch. Les artefacts `screenshot` / `video` sont donc *produits* (fichiers, plus le manifeste des artefacts lorsque `emitArtifactsManifest: true`) dans le répertoire de sortie de la trace, mais ne sont pas joints à un test Allure. Le découpage par test — et donc ces artefacts — a du sens pour les interfaces Cucumber et exports-object ; l'interface BDD `describe/it` se réduit à la granularité session, de sorte que le filtre par test n'y a aucun effet.

```js
globals: nightwatchDevtools({
  port: 3000,
  hostname: 'localhost',
  screencast: { enabled: true },
  bidi: true
})
```

## Screencast {#screencast}

Enregistrez une vidéo `.webm` continue de la session du navigateur. Chaque session WebDriver obtient son propre enregistrement : un `browser.end()` en cours d'exécution, ou la fermeture du navigateur après chaque scénario dans Cucumber, finalise la vidéo en cours et en démarre une nouvelle pour la session suivante. Le dernier enregistrement est finalisé dans le hook `after()` de Nightwatch, et chaque enregistrement peut être sélectionné dans la liste déroulante de l'onglet Screencast.

**Mode polling uniquement.** Nightwatch n'expose pas d'accès CDP stable comme le font WebdriverIO (`browser.getPuppeteer()`) et Selenium (`driver.createCDPConnection`), le screencast capture donc les images en demandant une capture d'écran WebDriver à intervalle fixe. La requête passe directement par le transport HTTP WebDriver, en contournant la file de commandes de Nightwatch, elle n'attend donc jamais derrière les commandes de votre test. Fonctionne sur tous les navigateurs pris en charge par Nightwatch.

```js
globals: nightwatchDevtools({
  port: 3000,
  screencast: { enabled: true, pollIntervalMs: 200 }
})
```

| Option | Type | Défaut | Remarques |
|--------|------|---------|-------|
| `enabled` | `boolean` | `false` | Interrupteur principal. |
| `pollIntervalMs` | `number` | `200` | Intervalle entre captures d'écran (ms). Plus bas = vidéo plus fluide, davantage d'allers-retours WebDriver. 200 ms ≈ 5 fps. |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | Format de pixel par image transmis à l'encodeur ffmpeg avant le multiplexage final en `.webm`. En mode polling, les captures d'écran sources sont toujours réalisées en PNG, cette option ne modifie donc **pas** la capture - uniquement le format que l'encodeur reçoit par image. |
| `maxBufferFrames` | `number` | `2000` | Limite du nombre d'images conservées en mémoire. Au-delà, le tampon est éclairci sur place, en conservant la première et la dernière image. |
| `maxWidth` / `maxHeight` / `quality` | - | - | Options propres à CDP, ignorées en mode polling. Listées pour la compatibilité de forme avec les adaptateurs WDIO/Selenium. |

**Prérequis :** `fluent-ffmpeg` (déjà une dépendance d'exécution du paquet) ainsi que le binaire `ffmpeg` dans le PATH. macOS : `brew install ffmpeg`. Linux : `apt install ffmpeg`. Sans ffmpeg, l'enregistreur fonctionne quand même, mais l'étape d'encodage journalise un avertissement et n'écrit pas le fichier.

**Sortie :** `nightwatch-video-<sessionId>.webm` est écrit dans un dossier `test-results/` à côté du fichier de test qui vient de s'exécuter, avec repli sur le répertoire de `nightwatch.conf.*`, puis sur `process.cwd()`. Les répertoires sous `node_modules/` sont ignorés, et si le répertoire choisi n'est pas accessible en écriture, le fichier est placé dans le répertoire temporaire du système. Le chemin complet apparaît dans la ligne de journal Nightwatch `📹 Screencast video: <path>` et la vidéo est également diffusée dans l'onglet Screencast du tableau de bord.

Pour la référence complète de la fonctionnalité screencast (prise en charge des navigateurs, chemins de sortie pour les trois adaptateurs), consultez la [page Screencast](/docs/devtools/wdio/screencast).

## Capture BiDi (optionnelle) {#bidi-capture-opt-in}

Activez la capture WebDriver BiDi pour les messages de la console du navigateur, les exceptions JS et les requêtes réseau. Équivalent au chemin utilisé par selenium-devtools - les deux adaptateurs partagent la même logique d'attachement dans `@wdio/devtools-core`.

```js
globals: nightwatchDevtools({
  port: 3000,
  bidi: true
})
```

Vous avez également besoin de `webSocketUrl: true` dans vos capabilities pour que chromedriver expose effectivement le canal BiDi :

```js
desiredCapabilities: {
  browserName: 'chrome',
  webSocketUrl: true,                           // ← active BiDi
  'goog:chromeOptions': { /* ... */ }
}
```

Lorsque BiDi est attaché, le chemin de capture réseau par commande via le journal de performance Chrome est désactivé afin que les requêtes n'apparaissent pas deux fois dans le tableau de bord. Un appel `fetch` / `XMLHttpRequest` effectué par la page n'est listé qu'une fois : sa ligne BiDi, avec le timing et les en-têtes du driver, contient aussi les corps de requête et de réponse lus par le patch propre à la page, que BiDi ne rapporte pas. Le corps de requête d'un appel redirigé figure sur la ligne sous laquelle il a été envoyé, et son corps de réponse sur la ligne de la page où il a abouti. La ligne d'un chargement de page ou d'une soumission de formulaire contient également le HTML reçu en réponse, lu depuis le navigateur via un collecteur de données WebDriver BiDi. Si `webSocketUrl` est absent ou si la version de chromedriver n'expose pas BiDi, l'attachement journalise un avertissement et le repli sur le journal de performance continue de fonctionner. Le collecteur injecté liste également chaque requête, à partir de deux sources propres à la page : un appel `fetch` / `XMLHttpRequest` passe par son patch et porte la méthode, les en-têtes, le statut et le corps, et tout autre chargement provient du tampon Resource Timing de la page avec son timing et sa taille. Sur Chrome, le journal de performance enrichit ensuite ces lignes Resource Timing sur place avec les en-têtes et le statut ; sur Safari, ou dans toute session servie par Appium, elles restent telles que la page les a vues, sans en-têtes ni corps, et sur Safari sans statut. Voir [Journaux réseau](/docs/devtools/wdio/network-logs#without-webdriver-bidi).

**Définissez `webSocketUrl: true` même sans `bidi: true`.** Avec cette option, l'adaptateur enregistre son collecteur de page au démarrage du document sur chaque page, de sorte que le voyage dans le temps du DOM reste précis d'une navigation à l'autre. Sans elle, l'adaptateur se rabat sur l'injection du collecteur après chaque navigation, ce qui peut manquer les premiers instants d'une nouvelle page.

## Lectures WebDriver directes et grilles distantes {#direct-webdriver-reads-and-remote-grids}

Certaines lectures effectuées par le plugin passent directement au driver via le transport HTTP WebDriver au lieu de passer par la file de commandes de Nightwatch : les sondes et vidages du collecteur de page, les sondes de snapshot et captures d'écran par action, les captures d'écran du screencast et, sur une session sans BiDi, le journal de performance de Chrome. Une commande émise via la file pendant l'exécution d'une commande de test ferait partie de cette commande et permettrait à son `await` de rendre la main avant qu'elle soit terminée ; ces lectures ne rejoignent donc jamais la file et n'interrompent jamais une commande de test.

Elles utilisent la connexion avec laquelle Nightwatch lui-même est configuré : https lorsque `webdriver.ssl` est défini, ou lorsqu'il ne l'est pas et que le port est 443, et l'authentification basique à partir de `webdriver.username` et `webdriver.access_key`. Une grille distante en https ou protégée par des identifiants ne nécessite donc aucune configuration supplémentaire pour le plugin.

## Mode trace {#trace-mode}

Chemin de capture headless — aucune fenêtre d'interface DevTools ne s'ouvre. En fin de session, l'adaptateur écrit un `trace-<sessionId>.zip` portable (ou un répertoire) dans un dossier `test-results/` (à côté du répertoire de test / de configuration résolu), avec la même forme que l'artefact de trace WebdriverIO.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // optionnel ; 'zip' par défaut
})
```

### Granularité et Cucumber {#granularity-and-cucumber}

`traceGranularity` choisit ce que couvre un artefact — `'session'` (par défaut), `'spec'` ou `'test'`.

Nightwatch ferme le navigateur après chaque scénario Cucumber. Une trace `'session'` couvre l'ensemble : un seul zip pour toute l'exécution, avec chaque scénario imbriqué sous sa feature. `'test'` écrit un zip par scénario dans son propre dossier, ce qui est recommandé pour Cucumber — des artefacts plus petits, et la granularité sur laquelle s'appuie la rétention `tracePolicy`.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceGranularity: 'test'  // une trace par scénario Cucumber
})
```

Sur l'interface BDD `describe/it`, `'test'` se réduit à une seule tranche à l'échelle de la session : Nightwatch exécute chaque `it()` en interne et ne déclenche le hook par test du plugin qu'une fois par module. L'arborescence des actions affiche toutefois chaque `it` comme son propre groupe.

La liaison du port backend et la fenêtre d'interface sont ignorées en mode trace, et `screencast.enabled` est ignoré (un avertissement est journalisé lorsque rien d'autre n'a besoin de l'enregistreur). Le mode trace enregistre à la place le `filmstrip` dense par défaut, et les paramètres de réglage du screencast (`pollIntervalMs`, `captureFormat`, `maxBufferFrames`) s'appliquent toujours à cet enregistreur. Pour la référence complète de la fonctionnalité (contenu des artefacts, visionneuse, tests mobiles, quand choisir `zip` ou `ndjson-directory`), consultez la [page Mode trace](/docs/devtools/wdio/trace-mode).

`DEVTOOLS_CAPTURE_TIMING=1` sur une exécution en mode trace chronomètre chaque capture par action. Lorsque la trace est écrite, l'exécution affiche un tableau par sonde sur stderr et ajoute les enregistrements bruts à `capture-timing-<pid>.ndjson` à côté de la trace. Cela ne fait que mesurer ; voir [Mesurer le coût de capture](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

Nightwatch partage le même pipeline de trace que les adaptateurs WebdriverIO et Selenium, de sorte que la forme de l'artefact est identique quel que soit l'adaptateur qui l'a produit. Une trace Nightwatch contient la capture complète par action — une capture d'écran, le snapshot de l'arbre d'accessibilité indenté par profondeur, la liste des éléments interactifs et la transcription Markdown — elle s'ouvre donc dans le lecteur `show-trace` avec le voyage dans le temps du DOM/snapshot, les onglets **A11y**, **Transcript** et **Errors** (échecs avec saut vers la source), la surcouche de sélection de locator sur les éléments et (pour Cucumber) l'imbrication **Feature → Scenario**. Les étapes sont suivies dans le tableau de bord en direct, mais ne sont pas encore imbriquées comme leurs propres groupes dans la trace. Les locators copiés privilégient le CSS simple, que Nightwatch lit par défaut ; ce n'est que lorsqu'aucun sélecteur CSS unique n'existe que le lecteur vous fournit du XPath, accompagné de `useXpath()` / `locateStrategy: 'xpath'`.

Ouvrez une trace avec le binaire `show-trace`, fourni avec `@wdio/nightwatch-devtools` (aucune dépendance supplémentaire) :

```sh
npx show-trace test-results/trace-<sessionId>.zip   # in a project that installs the adapter
npx show-trace test-results/                        # a folder of per-test zips, listed by test
pnpm show-trace test-results/trace-<sessionId>.zip  # from the devtools monorepo
```

Consultez la page [Lecteur de traces](/docs/devtools/trace-player) pour la présentation complète et les raccourcis clavier.

Pour ouvrir une trace sans rien installer, ou pour partager un lien vers celle-ci, utilisez le [lecteur hébergé](/docs/devtools/trace-player#hosted-player) sur [trace.webdriver.io](https://trace.webdriver.io) : il analyse le zip dans l'onglet de votre navigateur sans rien téléverser, ouvre un zip depuis une URL avec `?trace=<url>`, et un [lien](/docs/devtools/trace-player#links) peut désigner l'action et l'onglet à ouvrir.

### Découpage par test et la mise en garde BDD `describe/it` {#per-test-slicing--the-bdd-describeit-caveat}

Les options par test — `traceGranularity: 'test'`, ainsi que les options `tracePolicy`, `screenshot` et `video` qui s'y associent — nécessitent un hook par test pour découper la tranche de chaque test. L'interface **exports-object (style mocha)** et **Cucumber** (hooks par scénario) en exposent un, elles bénéficient donc d'un véritable découpage par test. L'interface **BDD `describe/it`** est l'exception : Nightwatch exécute chaque `it()` en interne et ne déclenche le hook par test du plugin qu'une fois par module, de sorte que `traceGranularity: 'test'` se réduit à une seule tranche **à l'échelle de la session** associée au premier test. Le manifeste des artefacts liste toujours chaque testcase avec son état correct ; seule l'association tranche/artefact par test est réduite. Les traces de granularité session et spec ne sont pas affectées.

## Exemples {#examples}

Des exemples fonctionnels se trouvent dans le répertoire `examples/` à la racine du dépôt. Compilez l'espace de travail une fois (`pnpm install && pnpm build`), puis exécutez depuis la racine du dépôt :

| Répertoire | Runner | Commande |
|-----------|--------|---------|
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) | Nightwatch BDD `describe/it` (mode trace par défaut ; `DEVTOOLS_MODE=live` pour l'interface) | `pnpm demo:nightwatch` (`pnpm demo:nightwatch:retry` ajoute `--retries 1`) |
| [`examples/nightwatch/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch/cucumber) | Nightwatch + Cucumber | `pnpm --filter @wdio/nightwatch-devtools example:cucumber` |
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) (`nightwatch.mobile.conf.cjs`) | Appium (application Horloge Android ; Réglages iOS avec `DEVTOOLS_MOBILE_PLATFORM=ios`) | `pnpm demo:nightwatch:mobile` |

## Mobile (Appium) {#mobile-appium}

Les sessions Appium sont capturées en mode live et en mode trace. Déclarez Appium sous `selenium` avec `use_appium: true`, `start_process: false` et `default_path_prefix: ''`. Pour une application native, définissez `browserName: null` ; sinon Nightwatch renseigne Firefox et l'adaptateur considère que la session a une page web. Laissez `bidi` désactivé, car Appium ne fournit pas BiDi. Le réseau d'une application native est capturé lorsque `desiredCapabilities` définit `'appium:intercept': true` et qu'Appium exécute le plugin appium-interceptor ; voir [Réseau des applications natives](/docs/devtools/mobile#native-app-network).

```js
// nightwatch.mobile.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  selenium: {
    start_process: false,
    use_appium: true,
    host: '127.0.0.1',
    port: 4723,
    default_path_prefix: ''
  },
  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: null,
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2'
      },
      globals: nightwatchDevtools({ mode: 'trace', bidi: false })
    }
  }
}
```

Les sessions natives enregistrent les commandes, les captures d'écran et les données des éléments à partir de l'arbre XML de la plateforme, sans DOM : en mode trace, la liste des éléments et l'arbre d'accessibilité de chaque action sont construits à partir du code source de la page de l'application, lu à côté de sa capture d'écran, ce qui représente sur iOS l'essentiel du coût de la capture. La webview d'une application hybride est capturée comme si elle était encore native. Essayez avec `pnpm demo:nightwatch:mobile`, exécuté depuis la racine d'une copie compilée du dépôt devtools (étapes de configuration dans [Exécuter un exemple](/docs/devtools/mobile#running-an-example)). Consultez la [page Tests mobiles](/docs/devtools/mobile) pour la référence mobile complète.

## Fonctionnalités {#features}

L'adaptateur Nightwatch offre la même expérience d'interface DevTools que WebdriverIO. Chaque fonctionnalité ci-dessous est capturée automatiquement avec la configuration de base `globals: nightwatchDevtools({ port: 3000 })` — aucune configuration par fonctionnalité (les journaux réseau nécessitent en plus `'goog:loggingPrefs': { performance: 'ALL' }`, montré dans [Configuration](#setup)). Les liens mènent à la référence complète de chaque fonctionnalité.

- **[Réexécution interactive des tests et visualisation](/docs/devtools/wdio/interactive-test-rerunning)** - Aperçus du navigateur en direct, captures d'écran par commande et réexécution de tests/suites en un clic
- **[Préserver et réexécuter (Comparer)](/docs/devtools/wdio/preserve-and-rerun)** - Capturez un test en échec, réexécutez-le et comparez les deux exécutions côte à côte. Les réexécutions Nightwatch relancent votre configuration avec `DEVTOOLS_RERUN_LABEL` défini et filtrent jusqu'à ce test ; elles nécessitent un `nightwatch.conf.*` détectable, sans lequel le plugin émet un avertissement et la réexécution n'est pas disponible
- **[Prise en charge multi-frameworks](/docs/devtools/wdio/multi-framework-support)** - Runners standard (style mocha) et Cucumber/BDD
- **[Journaux de console](/docs/devtools/wdio/console-logs)** - Capturez et inspectez la sortie de la console du navigateur (en temps réel avec `bidi: true`)
- **[Journaux réseau](/docs/devtools/wdio/network-logs)** - Surveillez les appels API et l'activité réseau
- **[Métadonnées](/docs/devtools/wdio/metadata)** - Capabilities de session, environnement et timing par session de navigateur
- **[TestLens](/docs/devtools/wdio/testlens)** - Passez de n'importe quelle commande à la ligne de source qui l'a déclenchée
- **[Screencast de session](/docs/devtools/wdio/screencast)** - Enregistrement `.webm` continu de la session du navigateur
- **[Mode trace](/docs/devtools/wdio/trace-mode)** - Capture headless produisant un `trace.zip` portable (sans fenêtre d'interface)

Le screencast est la seule fonctionnalité ayant ses propres options (liste complète sous [Screencast](#screencast)) :

```js
globals: nightwatchDevtools({ port: 3000, screencast: { enabled: true, pollIntervalMs: 200 } })
```

## Limitations {#limitations}

Nightwatch ne fournit pas la même profondeur de hooks de framework que WebdriverIO, il existe donc quelques différences par rapport au service WDIO DevTools :

| Limitation | Détail |
|-----------|--------|
| Pas de hooks de commande natifs | Nightwatch n'a pas de hook `beforeCommand` / `afterCommand`. Les commandes sont interceptées via un wrapper proxy du navigateur à la place. |
| Contexte de test limité | `browser.currentTest` fournit moins de métadonnées que le contexte du runner WDIO ; les noms de test et chemins de fichiers nécessitent des heuristiques supplémentaires. |
| Imbrication de suites à plat | Nightwatch ne prend pas en charge nativement les blocs `describe` imbriqués sur plusieurs niveaux ; le plugin rapporte au maximum deux niveaux. |
| Disponibilité différée des résultats | Les résultats des tests ne sont finalisés que dans `afterEach`, et ne sont pas disponibles en cours de test. |
| Screencast en mode polling uniquement | Contrairement à WDIO (push CDP via `browser.getPuppeteer()`) et Selenium (push CDP via `driver.createCDPConnection`), Nightwatch ne dispose pas d'un accès CDP stable, les images sont donc capturées en interrogeant le endpoint de capture d'écran WebDriver. Fonctionne sur tous les navigateurs pris en charge par Nightwatch ; faible coût par image proportionnel à l'intervalle d'interrogation. |
| Découpage de trace par test (BDD `describe/it`) | L'interface BDD déclenche le hook par test du plugin une fois par module, de sorte que `traceGranularity: 'test'` se réduit à une seule tranche à l'échelle de la session. Les interfaces exports-object (style mocha) et Cucumber bénéficient d'un véritable découpage par test. Voir [Découpage par test](#per-test-slicing--the-bdd-describeit-caveat). |
| Rétention tenant compte des nouvelles tentatives | Seule `tracePolicy: 'retain-on-failure'` est fiable ; les autres politiques tenant compte des nouvelles tentatives s'y ramènent. |
| Les attentes d'éléments n'affichent pas les interrogations | Une attente `waitForElement*` est une seule ligne sans rien d'imbriqué : Nightwatch interroge l'élément via son propre transport, que le plugin ne voit pas. Une ligne `waitUntil` imbrique les commandes émises par sa condition. Voir [Attentes](/docs/devtools/wdio/trace-mode#waits). |
| Une attente jamais exécutée est une ligne en échec | Nightwatch met en file toutes les commandes dès le départ, donc une attente placée derrière un `assert` en échec ne s'exécute jamais. Sa ligne est clôturée à la fin du test comme en échec, « did not run », plutôt que de laisser croire qu'elle a réussi. |
| Artefacts de trace en production uniquement | Les fichiers `screenshot` / `video` par test sont écrits dans le répertoire de sortie de la trace (et dans le manifeste lorsque `emitArtifactsManifest: true`) mais ne sont pas joints en ligne à Allure — Nightwatch n'a pas d'API de pièce jointe Allure en direct. |

La parité fonctionnelle globale avec le service WebdriverIO DevTools est d'environ **80-90 %**.