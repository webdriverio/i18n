---
id: wdio
title: WebDriverIO DevTools
description: "Installez et configurez le service WebdriverIO DevTools pour déboguer vos tests grâce à la relecture du DOM, aux captures d'écran, à la capture du réseau et de la console, et aux screencasts."
---

Un service WebdriverIO pour déboguer les tests WebdriverIO : un tableau de bord en direct et des fichiers de trace rejouables avec la capture d'écran de chaque étape, ainsi que le DOM, les requêtes réseau et la console dans les navigateurs, ou l'arbre des éléments dans les applications Appium natives. Il enregistre également un screencast de chaque session et permet de relancer un test individuel depuis le tableau de bord.

## Installation {#installation}

```sh
npm install @wdio/devtools-service --save-dev
```

Nécessite Node.js 22.23.4+, 24.22.1+ ou 26.15.1+, ainsi que WebdriverIO v9.

## Utilisation {#usage}

### Test Runner {#test-runner}

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

### Standalone {#standalone}

```ts
import { remote } from 'webdriverio'
import { setupForDevtools } from '@wdio/devtools-service'

const browser = await remote(setupForDevtools({
  capabilities: { browserName: 'chrome' }
}))
await browser.url('https://example.com')
await browser.deleteSession()
```

Nécessite une session de navigateur avec WebDriver BiDi (Chrome 114+, Firefox 130+), que WebdriverIO active automatiquement. Les sessions Appium ignorent la capture de page qui en a besoin ; définissez `'wdio:enforceWebDriverClassic': true` dans un bloc de capabilities Appium (voir [Tests mobiles](/docs/devtools/mobile)).

## Options du service {#service-options}

```ts
services: [['devtools', options]]
```

| Option | Type | Valeur par défaut | Description |
|---|---|---|---|
| `port` | `number` | `3000` (un port libre est utilisé s'il est occupé) | Port sur lequel le serveur de l'interface DevTools écoute |
| `hostname` | `string` | `'localhost'` | Nom d'hôte auquel le serveur de l'interface DevTools se lie |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600x1200 | Capabilities utilisées pour ouvrir la fenêtre de l'interface DevTools |
| `warmReruns` | `boolean` | `true` | Exécute les relances du tableau de bord dans une session de navigateur maintenue ouverte pour chaque fichier de spec ([voir Relance interactive des tests](/docs/devtools/wdio/interactive-test-rerunning)) |
| `screencast` | `ScreencastOptions` | - | Enregistrement vidéo de la session ([voir Screencast](/docs/devtools/wdio/screencast)) |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` ouvre l'interface DevTools ; `trace` l'ignore et écrit à la place un artefact portable ; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) écrit uniquement le manifeste des artefacts, pour l'envoi OpenTelemetry ([voir Mode trace](/docs/devtools/wdio/trace-mode)) |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Structure de l'artefact de trace — archive unique ou répertoire décompressé. S'applique uniquement avec `mode: 'trace'` |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Une trace par session / fichier de spec / test. `'test'` écrit chacune dans `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. S'applique uniquement avec `mode: 'trace'` ([voir Mode trace](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Les traces à conserver. S'utilise avec `traceGranularity: 'test'`. S'applique uniquement avec `mode: 'trace'` |
| `filmstrip` | `boolean` | `true` | Enregistre une pellicule de screencast dense et continue *dans* la trace pour une lecture fluide et navigable dans le lecteur : des images denses en plus des images par action, allégées et adressées par contenu lors de l'export. Exécute l'enregistreur de screencast (push CDP sur Chrome, interrogation périodique ailleurs). L'enregistreur par interrogation saute un cycle lorsqu'une commande ou une capture par action occupe le driver (dès que l'image la plus récente a trois intervalles d'ancienneté, il interroge quand même, de sorte que l'écart le plus long est d'environ trois intervalles plus une capture d'écran ; jamais pendant un clic, une saisie ou une capture), et conserve la capture d'écran de chaque capture par action comme image, afin que ses interrogations ne s'intercalent pas devant le test. S'applique uniquement avec `mode: 'trace'` |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Stocke les feuilles de style et les polices utilisées par les pages, afin que le lecteur les rejoue depuis l'archive plutôt que depuis le site ; `'none'` ne stocke rien. Les images sont toujours rejouées depuis le site. S'applique uniquement avec `mode: 'trace'` ([voir Mode trace](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Capture d'écran par test, jointe directement à Allure (`image/png`). Nécessite `mode: 'trace'` + `traceGranularity: 'test'` |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Vidéo screencast par test, conservée selon la politique indiquée et jointe directement à Allure (`video/webm`). Nécessite `mode: 'trace'` + `traceGranularity: 'test'` |
| `emitArtifactsManifest` | `boolean` | `false` | Écrit `devtools-artifacts-<sessionId>.json` — un index générique de tous les artefacts produits ainsi que l'état de chaque test, pour les reporters/la CI. Activé automatiquement lorsque `@wdio/allure-reporter` est présent dans la configuration, et forcé par `otel`. Ignoré en mode live ; le mode telemetry l'écrit toujours |
| `captureAssertions` | `boolean` | `true` | Capture les assertions sous forme de lignes d'action dans la trace — `node:assert` ainsi que les matchers `expect(...)` réussis/échoués. Définissez `false` pour désactiver |
| `recordOrder` | `boolean` | `false` | Enregistre l'ordre dans lequel chaque page a reçu ses réponses `fetch`/XHR, ses timers, ses animation frames et ses événements d'entrée, ainsi que la position de chaque commande dans cet ordre (un appel de page supplémentaire par commande), conservé avec un test préservé et dans les fichiers de trace ; le rejeu réseau rejoue alors dans cet ordre ([voir Enregistrer l'ordre des événements de la page](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)) |
| `maskInputs` | `boolean` | `true` | Remplace la valeur des champs de mot de passe par `••••` dans la page rejouée, et masque ce qui y a été saisi ainsi que les valeurs des en-têtes `Authorization`, `Proxy-Authorization`, `Cookie` et `Set-Cookie` dans les lignes de commande, le réseau, la console et la trace, en mode live comme en mode trace. `false` désactive les deux ([voir Masquage des mots de passe](/docs/devtools/dashboard#password-masking) et [Masquage des secrets](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Masque également le texte et la valeur de chaque élément correspondant à ces sélecteurs CSS, ainsi que tout son contenu, dans la page rejouée |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Valeurs remplacées par `••••` dans tout ce que reçoivent le tableau de bord et la trace, en plus des mots de passe saisis que `maskInputs` masque : lignes de commande, console, réseau, DOM, sources. `{ env: 'NAME' }` lit la valeur depuis cette variable au démarrage ; une valeur de moins de 4 caractères est ignorée avec un avertissement ([voir Masquage des secrets](/docs/devtools/dashboard#secret-redaction)) |
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Modes trace et telemetry ; ignoré avec un avertissement en mode live. Envoie les manifestes de cette exécution à OpenTelemetry à la fin de l'exécution, via la dépendance pair optionnelle `@wdio/opentelemetry`. `pushTimeoutMs` correspond à la durée pendant laquelle l'exécution attend l'envoi (par défaut `30000`). Voir [OpenTelemetry](/docs/devtools/opentelemetry). |

## Arborescence des tests {#test-tree}

La barre latérale liste les suites et tests de chaque spec (les scénarios et étapes de chaque feature Cucumber) au fur et à mesure de leur exécution, de la même manière sur WebdriverIO 9 et 10.

- **Nouvelles tentatives.** Un test relancé occupe une seule ligne. Sa tentative suivante remplace sur place celle qui a échoué, et la ligne affiche le résultat de la dernière tentative avec son nombre de tentatives ; pour un scénario Cucumber relancé avec `cucumberOpts.retry`, le nombre figure sur le scénario. La tentative échouée reste enregistrée, de sorte que les valeurs de `tracePolicy` tenant compte des tentatives la prennent en compte.
- **Hooks Cucumber échoués.** Un hook ne fait échouer aucune étape ; un `BeforeAll` ou `AfterAll` échoué apparaît donc comme une ligne en échec de sa feature (un `AfterAll` sous les scénarios), et un `Before` ou `After` échoué comme une ligne en échec de son scénario, portant l'erreur du hook. Chaque hook échoué constitue sa propre ligne, intitulée selon sa position parmi les hooks de ce type sur la même feature ou le même scénario, qu'ils aient réussi ou échoué : le deuxième hook `After` est `After #2` même si le premier a réussi. Lorsqu'un scénario relancé s'exécute à nouveau, les hooks échoués de la tentative précédente quittent l'arborescence avec le reste de cette tentative. Les hooks Mocha et Jasmine sont laissés au reporting propre du framework.

## Snapshot à l'exécution {#runtime-snapshot}

Le service ajoute une commande `browser.getSnapshot()` qui renvoie un arbre d'accessibilité lisible par une IA de la page courante (`text`) ainsi qu'une map `elements` associant des références courtes (`e1`, `e2`, …) à des sélecteurs :

```ts
const { text, elements } = await browser.getSnapshot({ inViewportOnly: true })
```

Elle lit directement la page en direct, sans le surcoût du mode trace. Ses localisateurs utilisent toujours du CSS / XPath portable, de sorte qu'un localisateur textuel peut différer de celui au dialecte WebdriverIO affiché par l'onglet A11y du lecteur de traces.

## Prise en main {#getting-started}

1. Exécutez vos tests WebdriverIO
2. L'interface DevTools s'ouvre automatiquement dans une fenêtre de navigateur externe
3. Les tests commencent à s'exécuter immédiatement avec une visualisation en temps réel
4. Consultez l'aperçu du navigateur en direct, la progression des tests et l'exécution des commandes
5. Une fois l'exécution initiale terminée, utilisez les boutons de lecture pour relancer des tests ou des suites individuels
6. Cliquez à tout moment sur le bouton d'arrêt pour interrompre les tests en cours
7. Explorez les actions, les métadonnées, les logs de la console et le code source dans les onglets de l'espace de travail

## Fonctionnalités {#features}

Découvrez en détail les fonctionnalités de WebDriverIO DevTools :

- **[Relance interactive et visualisation des tests](/docs/devtools/wdio/interactive-test-rerunning)** - Aperçus du navigateur en temps réel avec relance des tests
- **[Préserver et relancer (comparer)](/docs/devtools/wdio/preserve-and-rerun)** - Capturez un test en échec, relancez-le et comparez les deux exécutions côte à côte
- **[Prise en charge multi-frameworks](/docs/devtools/wdio/multi-framework-support)** - Fonctionne avec Mocha, Jasmine et Cucumber
- **[Logs de la console](/docs/devtools/wdio/console-logs)** - Capturez et inspectez la sortie de la console du navigateur
- **[Logs réseau](/docs/devtools/wdio/network-logs)** - Surveillez les appels d'API et l'activité réseau
- **[Métadonnées](/docs/devtools/wdio/metadata)** - Capabilities de session, environnement et durées pour chaque session de navigateur
- **[TestLens](/docs/devtools/wdio/testlens)** - Accédez au code source grâce à une navigation intelligente dans le code
- **[Screencast de session](/docs/devtools/wdio/screencast)** - Enregistrement vidéo automatique des sessions de navigateur
- **[Mode trace](/docs/devtools/wdio/trace-mode)** - Chemin de capture headless produisant un artefact portable `trace.zip` (sans fenêtre d'interface) ; prend en charge les formats de sortie `zip` et `ndjson-directory`, une granularité par session/spec/test, des politiques de rétention tenant compte des nouvelles tentatives et une `filmstrip` dense optionnelle, le tout consultable dans le lecteur officiel `show-trace`. `DEVTOOLS_CAPTURE_TIMING=1` indique où est passé le temps de capture ; voir [Mesurer le coût de la capture](/docs/devtools/wdio/trace-mode#measuring-capture-cost)

## Lecteur de traces {#trace-player}

Une trace enregistrée avec `mode: 'trace'` s'ouvre dans le lecteur officiel `show-trace` (`npx show-trace path/to/trace.zip`) — voyage dans le temps du DOM, onglet A11y et superposition d'éléments pour la sélection de localisateurs, onglet Transcript avec Copy-for-LLM, onglets Errors / Console / Network / Source, et une timeline navigable (filmstrip dense, imbrication Scenario → Step de Cucumber).

Consultez la page **[Lecteur de traces](/docs/devtools/trace-player)** pour une présentation complète et d'autres visionneuses compatibles.

## Reporting Allure {#allure-reporting}

Lorsque `@wdio/allure-reporter` est présent dans la configuration, les artefacts du mode trace (le zip de trace, ainsi que la capture d'écran et la vidéo par test avec `traceGranularity: 'test'`) sont automatiquement joints au rapport Allure, et `emitArtifactsManifest` est activé automatiquement.

Consultez **[Intégration Allure](/docs/devtools/allure)** pour les détails des pièces jointes et les options permettant de masquer les étapes du reporter.

## OpenTelemetry {#opentelemetry}

Définissez `otel` pour envoyer chaque tentative de test à un backend OpenTelemetry sous forme de span à la fin de l'exécution. Cela nécessite l'installation de `@wdio/opentelemetry` (une dépendance pair optionnelle) et fonctionne dans les modes trace et telemetry.

```ts title="wdio.conf.ts"
services: [['devtools', {
    mode: 'trace',
    traceGranularity: 'test',
    otel: { artifactBaseUrl: 'https://bucket.example/traces/run-1', traceZips: true }
}]]
```

Les paramètres du collecteur, les liens de rejeu et la CLI sont décrits sur la page [OpenTelemetry](/docs/devtools/opentelemetry).