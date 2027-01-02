---
id: trace-mode
title: Mode trace
description: "Capturez des artefacts de trace en mode headless avec le mode trace de DevTools et configurez le format, la granularité, la rétention, les captures d'écran, la vidéo et les assertions."
---

Chemin de capture headless : aucune fenêtre d'interface DevTools ne s'ouvre. À la fin de la session, l'adaptateur écrit les artefacts de trace dans un dossier `test-results/`. Pour WebdriverIO, ce dossier se trouve sous `outputDir` (ou `rootDir`). Pour Selenium et Nightwatch, il se trouve à côté du fichier de test, avec repli sur le répertoire de configuration, puis sur le répertoire courant. Pour les granularités `session` / `spec`, il s'agit d'un `trace-<sessionId>.zip` (ou d'un répertoire `trace-<sessionId>/`). Pour la granularité `test`, chaque test obtient son propre sous-dossier (voir [Granularité de la trace](#trace-granularity--tracegranularity)). L'artefact est portable et contient tout ce qui est nécessaire pour la relecture hors ligne, la comparaison par des agents IA ou tout consommateur qui préfère un fichier à une interface en direct.

Le mode trace est **mutuellement exclusif avec le mode live**. Choisissez-en un par session : les humains qui déboguent de manière interactive veulent le mode live ; les agents qui comparent des exécutions ou les bots de CI qui collectent des artefacts veulent le mode trace.

## Activation {#enable}

```ts
// wdio.conf.ts
services: [
  [
    'devtools',
    {
      mode: 'trace',
      traceFormat: 'zip' // facultatif ; 'zip' (par défaut) | 'ndjson-directory'
    }
  ]
]
```

Le mode trace nécessite WebDriver BiDi (Chrome 114+, Firefox 130+), que WebdriverIO active automatiquement.

Lorsqu'un worker termine, le service WebdriverIO affiche le chemin de chaque trace conservée, quel que soit le `logLevel` :

```text
DevTools trace saved to /path/to/project/test-results/trace-<sessionId>.zip
```

Une trace écartée par une [`tracePolicy`](#retention--tracepolicy) n'est ni écrite ni affichée.

Pour l'essayer, exécutez l'exemple mocha en mode trace avec `DEVTOOLS_MODE=trace pnpm demo:wdio:mocha`. Ajoutez `DEVTOOLS_TRACE_GRANULARITY=test DEVTOOLS_TRACE_POLICY=retain-on-failure` pour une rétention par test. La configuration se trouve dans [`examples/wdio/mocha/wdio.conf.ts`](https://github.com/webdriverio/devtools/blob/main/examples/wdio/mocha/wdio.conf.ts).

Selenium et Nightwatch embarquent le même pipeline de trace. Consultez les pages de leurs adaptateurs pour la syntaxe d'activation propre à chaque framework : [Selenium](/docs/devtools/selenium#trace-mode) · [Nightwatch](/docs/devtools/nightwatch#trace-mode).

## Contenu de l'artefact {#whats-inside-the-artifact}

| Fichier | Contenu |
|---|---|
| `trace.trace` | `context-options` NDJSON + événements d'action `before` / `after`, un enregistrement par ligne. Contient aussi un événement `frame-snapshot` par action, pour les visionneuses qui affichent une page par action : une page contenant la capture d'écran de cette action. Ses `resourceOverrides` pointent vers le fichier sous `resources/` au lieu de stocker l'image une seconde fois |
| `trace.network` | Entrées réseau de style HAR, une par ligne. Une entrée lue depuis le tampon Resource Timing de la page (sans BiDi, par ex. Safari ou Appium) porte `_source: "resource-timing"` et `_resourceType` |
| `trace.mutations` | Flux NDJSON des mutations du DOM, qui alimente le voyage dans le temps du DOM ; omis si rien n'a été capturé |
| `transcript.md` | Résumé Markdown lisible par un humain ou un LLM, avec le minutage, les sélecteurs et les annotations de valeurs |
| `resources/page@<id>-<ts>.png` (ou `.jpeg`) | Capture d'écran prise à chaque action utilisateur, nommée selon son format d'image réel |
| `resources/page@<id>-<ts>-elements.json` | Liste à plat des éléments interactifs au moment de cette action |
| `resources/page@<id>-<ts>-snapshot.txt` | Instantané de l'arbre d'accessibilité indenté par profondeur (adapté à l'IA) |
| `resources/<sha1>.png` (ou `.jpeg`) | Images de la pellicule dense, adressées par contenu, nommées selon leur format d'image réel |
| `resources/src@<sha1>.txt` | Source du test capturée pour l'onglet Source |
| `resources/<sha1>` | Corps des réponses réseau, ainsi que les feuilles de style et polices utilisées par les pages (voir [`traceResources`](#stylesheets-and-fonts-traceresources)), adressés par contenu |
| `page-resources.ndjson` | Index des feuilles de style et polices stockées, une ligne par URL ; omis si rien n'a été stocké |

### Ce qui compte comme une « action » {#what-counts-as-an-action}

Les commandes passent par une liste d'autorisation avant de produire des entrées de trace. Exemples de commandes qui apparaissent dans la trace :

- `url` / `get` → `Page.navigate`
- `click` → `Element.click`
- `setValue` / `sendKeys` → `Element.fill`
- `submit`, `clear`, `selectByVisibleText`, …

Certaines commandes sont délibérément exclues : la résolution des localisateurs (`$`, `$$`, `findElement(s)`), le polling `executeScript` de Selenium et le `clearValue` que `setValue` déclenche en interne. Elles ne représentent pas une intention de l'utilisateur et encombreraient la chronologie. Apparaissent en revanche :

- les attentes explicites (`waitFor*`, `waitUntil`, `waitForElement*` de Nightwatch, `driver.wait` de Selenium, `WebDriverWait` de Python ; voir [Attentes](#waits)) ;
- les lectures d'éléments (`getText`, `isDisplayed`, …) ;
- les lectures de page comme `getTitle` ;
- `execute`.

La liste d'autorisation est `ACTION_MAP` dans [`packages/shared/src/trace-actions.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/trace-actions.ts).

### Quelles actions capturent la page {#which-actions-capture-the-page}

En mode trace, une ligne d'action contient une capture de la page : une capture d'écran, l'arbre d'accessibilité et la liste des éléments, ainsi que la source de la page pour une application native. Chaque capture coûte des lectures de page via le driver. C'est pourquoi chaque adaptateur n'en effectue une que pour les commandes susceptibles de modifier la page.

Les lectures, les attentes (`getText`, `isDisplayed`, `waitForDisplayed`, …) et les assertions n'en effectuent aucune. Leurs lignes apparaissent quand même dans la trace et affichent la capture de la dernière commande qui en a effectué une. La première commande tracée de chaque test est capturée même s'il s'agit d'une lecture, afin qu'un test qui commence par une lecture ait une image à afficher. Avec l'interface `describe`/`it` de Nightwatch, il s'agit de la première commande de chaque module.

Selenium, Nightwatch et Python capturent toutes les autres commandes, y compris celles qui peuvent naviguer sans figurer dans la liste d'autorisation (`executeScript`, `actions`, `submitForm` de Nightwatch). Ils effectuent aussi une capture supplémentaire à la fin d'un test lorsque des lectures suivent sa dernière capture. Ainsi, les lectures qui suivent un clic provoquant une navigation affichent la page à laquelle le clic a mené.

### Attentes {#waits}

Une attente écrite par le test correspond à une seule ligne, nommée d'après ce qu'elle attendait :

- `Element.waitForExist` sur son sélecteur, pour une attente sur un localisateur d'élément ;
- `Element.waitForDisplayed`, pour une attente sur la visibilité d'un élément ;
- `Browser.waitForFunction`, pour une attente sur toute autre condition.

La ligne apparaît dès que l'attente commence et est mise à jour lorsqu'elle se termine. Le tableau de bord live affiche donc une longue attente comme étant en cours, au lieu de ne la lister qu'une fois terminée. Une attente qui expire devient une ligne en échec portant le délai d'expiration, dans la liste des actions, l'onglet Errors et la trace.

Les commandes émises par la condition de l'attente sont imbriquées sous sa ligne, à raison d'une ligne par appel distinct plutôt qu'une par interrogation. C'est le cas aussi bien dans le tableau de bord live que dans le lecteur de traces. Elles sont repliées par défaut et se déplient d'elles-mêmes lorsque l'attente a échoué ou contient la ligne sélectionnée. Le chevron à côté d'une attente est un bouton à part entière, accessible au clavier : `Enter` ou `Space` la déplie ou la replie, tandis que `Enter` sur la ligne sélectionne toujours l'attente. Une attente démarrée dans la condition d'une autre attente est imbriquée sous celle-ci.

Une commande sous une attente qui a échoué avant que l'attente ne réussisse n'est pas un échec : c'est une interrogation que l'attente a relancée. C'est le cas, par exemple, d'un `getText` sur un élément qui apparaît un instant plus tard. Une telle commande s'affiche de façon neutre, avec son erreur dans une infobulle. Elle ne déplie pas l'attente et est exclue de l'onglet Errors, des échecs copiés et des erreurs de la trace. Sous une attente qui a expiré, les mêmes commandes conservent leurs erreurs, car c'est la dernière interrogation qui explique l'expiration.

Ce que chaque adaptateur affiche :

| Adaptateur | Attentes | Imbriqué sous l'attente |
|---|---|---|
| WebdriverIO | `waitUntil` et la famille `waitFor*` | Les commandes émises par une condition `waitUntil`, et les interrogations d'une attente d'élément (comme `isExisting`). |
| Nightwatch | `waitUntil` et la famille `waitForElement*` | Les commandes émises par une condition `waitUntil`. Une ligne `waitForElement*` n'a pas d'enfants : Nightwatch interroge l'élément via son propre transport, que le plugin ne voit pas. |
| Selenium (JavaScript) | `driver.wait(...)`. `until.elementLocated` devient `waitForElementLocated` (`Element.waitForExist`) sur son localisateur, `until.elementIsVisible` devient `waitForElementVisible` (`Element.waitForDisplayed`), et toute autre condition devient `wait` (`Browser.waitForFunction`), libellée avec la description de la condition. | Les commandes émises par la condition. Les interrogations `findElement(s)` d'une attente d'élément sont imbriquées dans le tableau de bord live mais exclues de la trace, comme toute recherche de localisateur. |
| Selenium (Python) | `WebDriverWait(...).until(...)` et `until_not(...)`. `EC.presence_of_element_located` devient `waitForElementLocated` (`Element.waitForExist`), `EC.visibility_of_element_located` devient `waitForElementVisible` (`Element.waitForDisplayed`), et toute autre condition, y compris chaque `until_not`, devient `wait` (`Browser.waitForFunction`), libellée avec la condition (une condition `expected_conditions` par son nom et ses arguments). | Comme pour JavaScript. |

## Format de sortie — `traceFormat` {#output-format--traceformat}

```ts
{
  mode: 'trace',
  traceFormat: 'zip' | 'ndjson-directory'  // par défaut : 'zip'
}
```

- **`zip`** (par défaut) : une seule archive dans `test-results/trace-<sessionId>.zip`.
- **`ndjson-directory`** : les mêmes fichiers, décompressés dans `test-results/trace-<sessionId>/`. Cela évite une étape de décompression aux consommateurs scriptés ou agentiques qui veulent faire un grep ou lire le NDJSON en flux directement.

Le `zip` s'ouvre dans le [lecteur `show-trace`](/docs/devtools/trace-player) officiel ou dans le [lecteur hébergé](/docs/devtools/trace-player#hosted-player) sur trace.webdriver.io. Une trace `ndjson-directory` s'ouvre dans d'autres visionneuses de traces compatibles ; pour l'ouvrir dans `show-trace`, compressez-la d'abord en zip.

## Granularité de la trace — `traceGranularity` {#trace-granularity--tracegranularity}

Nombre d'artefacts de trace produits par une exécution :

```ts
{
  mode: 'trace',
  traceGranularity: 'session' | 'spec' | 'test' // par défaut : 'session'
}
```

| Valeur | Sortie |
|---|---|
| `session` (par défaut) | Une trace par worker/session : `test-results/trace-<sessionId>.zip`. |
| `spec` | Une trace par fichier de spec, dans `test-results/trace-<spec>-<hash>-<sessionId8>.zip`. Plus petite et plus facile à parcourir. |
| `test` | Une trace **par test**, chacune dans son propre dossier : `test-results/<spec>-<title>-<browser>[-retry<N>]/trace.zip`. |

Pour la granularité `test`, le nom du dossier est construit à partir de :

- le nom de base de la spec ;
- un slug du titre du test ;
- le navigateur ;
- un suffixe `-retry<N>` pour les nouvelles tentatives.

Par exemple : `test-results/login_e2e-logs-in-chrome/trace.zip`, et pour une première nouvelle tentative : `test-results/login_e2e-logs-in-chrome-retry1/trace.zip`. Les traces par test sont les plus faciles à parcourir. Elles se combinent idéalement avec une politique de rétention, afin que seules les traces qui vous intéressent soient écrites.

Ouvrez toute l'exécution d'un coup avec `npx show-trace test-results/` : le lecteur liste chaque test avec son résultat, les échecs en premier (voir [Ouvrir une exécution complète](/docs/devtools/trace-player#opening-a-whole-run)).

## Rétention — `tracePolicy` {#retention--tracepolicy}

Par défaut, chaque trace est conservée (`'on'`). Pour ne garder que les traces intéressantes, idéalement avec `traceGranularity: 'test'` :

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure' // par défaut : 'on'
}
```

| Politique | Conserve la trace lorsque… |
|---|---|
| `'on'` (par défaut) | Toujours : chaque trace est écrite. |
| `'retain-on-failure'` | La tentative **finale** du test a échoué. Une séquence échec puis réussite se termine par `passed` et n'est donc *pas* conservée : vous ne conservez pas inutilement un test instable qui a fini par passer au vert. |
| `'retain-on-first-failure'` | La **tentative 0** a échoué, qu'une nouvelle tentative ultérieure ait réussi ou non. |
| `'on-first-retry'` | Le test a été relancé au moins une fois (une tentative 1 existe). |
| `'on-all-retries'` | Une tentative relancée (tentative ≥ 1) existe. |
| `'retain-on-failure-and-retries'` | La tentative finale a échoué **ou** le test a été relancé. |

Une portion non conservée est écartée et n'est jamais écrite sur le disque. Les politiques tenant compte des nouvelles tentatives s'appuient sur un **registre des résultats** par tentative, que l'adaptateur tient pour chaque identifiant de test stable entre les tentatives. Ainsi, `retain-on-failure` et `retain-on-first-failure` évaluent la bonne tentative.

Lorsqu'un runner n'expose pas d'informations de nouvelle tentative par tentative, toutes les politiques sauf `retain-on-failure` se rabattent sur `retain-on-failure`. Une exécution sans aucun résultat observé (par ex. un simple script autonome) échoue en mode **ouvert** : elle conserve la trace plutôt que de risquer d'en supprimer une dont vous avez besoin.

> La rétention tenant compte des nouvelles tentatives est vérifiée de bout en bout pour **WebdriverIO** (mocha / cucumber) et **Selenium** (mocha). Pour **Nightwatch**, `retain-on-failure` fonctionne. Les autres politiques tenant compte des nouvelles tentatives s'y rabattent, car le `--retries` de Nightwatch relance un cas de test en interne sans redéclencher les hooks par test. Le `specFileRetries` inter-processus de WDIO échappe également au registre (par worker). Consultez la [page de l'adaptateur Nightwatch](/docs/devtools/nightwatch#trace-mode) pour les détails.

## Pellicule dense — `filmstrip` {#dense-filmstrip--filmstrip}

**Par défaut**, la trace enregistre un screencast **dense et continu**, afin que le lecteur offre une lecture fluide plutôt que de sauter d'image en image. Les images denses côtoient les images par action, qui portent les instantanés du DOM. Définissez `filmstrip: false` pour n'enregistrer qu'une image par action : la trace est plus petite et aucun enregistreur continu ne tourne.

```ts
{
  mode: 'trace',
  filmstrip: false // désactivation : une image par action (true par défaut)
}
```

- Les images denses sont ajoutées **à côté** des images par action, qui portent les instantanés du DOM. Aucune donnée du DOM n'est donc perdue. Lorsque des images denses sont présentes, elles remplacent la pellicule clairsemée par action pour la navigation dans la chronologie.
- Les images sont éclaircies à l'export (espacées d'au moins 100 ms) et adressées par contenu. Des images identiques (une attente statique) fusionnent donc en une seule ressource. Le tampon de la session live est limité par `screencast.maxBufferFrames` (2000 par défaut).
- L'enregistrement utilise l'enregistreur de screencast : push CDP sur Chrome/Chromium, interrogation par captures d'écran ailleurs. Sur les navigateurs autres que Chrome, l'interrogation émet de nombreuses commandes `takeScreenshot`. Combinez-la avec l'option de masquage des étapes de votre reporter (voir [Intégration Allure](/docs/devtools/allure)).
- L'enregistreur par interrogation saute un cycle lorsqu'une commande ou une capture par action occupe le driver, afin que ses interrogations ne passent pas devant le test.
  - Dès que l'image la plus récente date de trois intervalles, il interroge quand même. L'écart maximal est donc d'environ trois intervalles plus une capture d'écran.
  - Il n'interroge toutefois jamais pendant un clic, une saisie ou une capture.
  - La capture d'écran de chaque capture par action est conservée comme image.
- L'adaptateur Python n'a pas d'enregistreur par interrogation. Sans screencast poussé (application native, Safari, Firefox), sa pellicule est construite à partir de :
  - les captures d'écran des commandes capturées ;
  - une image pour chaque commande émise par un `WebDriverWait` qui renvoie un résultat ;
  - une image au plus toutes les 200 ms pour toute autre lecture ;
  - la capture de fin de test, comme dernière image.

`filmstrip` est disponible sur les trois adaptateurs (WebdriverIO / Selenium / Nightwatch).

## Feuilles de style et polices : `traceResources` {#stylesheets-and-fonts-traceresources}

Par défaut, une trace stocke les feuilles de style et les polices utilisées par ses pages. Le lecteur rejoue la page avec ces ressources depuis l'archive, plutôt que de les charger depuis le site testé. Une page rejouée s'affiche donc à l'identique même après une modification du site, et même pour une personne qui ne peut pas accéder au site. Les images sont toujours chargées depuis le site.

```ts
{
  mode: 'trace',
  traceResources: 'none' // 'styles' (par défaut) | 'none'
}
```

- **`'styles'`** (par défaut) stocke les feuilles de style et polices référencées par les pages de chaque archive. Chaque ressource est stockée une seule fois, par hachage de contenu, avec une limite de 1 Mio par ressource et de 8 Mio par archive. Une ressource qui dépasse une limite est rejouée depuis le site.
- **`'none'`** ne stocke rien : la page rejouée charge ses feuilles de style et polices depuis le site au moment de la lecture.

Le collecteur de page relit chaque ressource depuis le cache HTTP du navigateur. Les ressources cross-origin ne sont relues que si le site autorise CORS. Une feuille de style same-origin qu'il ne peut pas relire se rabat sur ses règles analysées. La trace exclut ces lectures de ses lignes réseau. Le mode live ne relit rien.

L'adaptateur Python les stocke aussi. Pour désactiver ce comportement, utilisez l'une de ces options :

- `--devtools-trace-resources none` ;
- la clé ini `devtools_trace_resources = none` ;
- `DEVTOOLS_TRACE_RESOURCES=none` ;
- `enable(trace_resources="none")`.

Il nécessite un backend au moins aussi récent que la version épinglée de l'adaptateur ; un backend plus ancien ne stocke rien.

Ce que cela ne couvre pas :

- Les images, les médias, ainsi que les feuilles de style ou polices provenant d'hôtes de tracking sont toujours rejoués depuis le site. C'est aussi le cas de tout ce qui dépasse les limites de taille et des feuilles de style cross-origin dont le serveur n'envoie pas d'en-têtes CORS.
- Les lectures du collecteur ont lieu dans la page testée, donc la page peut les voir. Elles apparaissent dans son propre `PerformanceObserver` et dans son tampon Resource Timing : un script de real-user-monitoring peut donc les signaler. Un service worker y répond comme à n'importe quel fetch.
- Une lecture cross-origin refusée par le serveur pour cause de CORS amène le navigateur à journaliser une erreur CORS dans la console de la page, et la trace l'enregistre.
- Une ligne réseau n'est supprimée que s'il s'agit à coup sûr d'une lecture. Une ligne sans l'heure de début propre au navigateur, ou que le navigateur a marquée comme chargement de feuille de style ou de police, est conservée. Une lecture peut donc parfois apparaître comme une seconde ligne.
- Une application native n'a pas de document : rien n'est stocké.

## Capture d'écran et vidéo par test — `screenshot` / `video` {#per-test-screenshot--video--screenshot--video}

Avec `traceGranularity: 'test'`, chaque test peut aussi produire une capture d'écran autonome et/ou un extrait vidéo par test, selon l'ergonomie familière des captures d'écran et vidéos en cas d'échec :

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  screenshot: 'only-on-failure', // 'off' (par défaut) | 'on' | 'only-on-failure'
  video: 'retain-on-failure'     // 'off' (par défaut) | toute valeur de tracePolicy
}
```

| Option | Valeurs | Comportement |
|---|---|---|
| `screenshot` | `'off'` (par défaut) · `'on'` · `'only-on-failure'` | `'on'` capture après chaque test ; `'only-on-failure'` uniquement après un test en échec. PNG. |
| `video` | `'off'` (par défaut) · toute valeur de `tracePolicy` | Enregistre le screencast en continu et conserve l'extrait de chaque test selon la même sémantique de rétention que `tracePolicy`. WebM ; l'encodage nécessite `ffmpeg` dans le `PATH`. Une valeur autre que `off` démarre l'enregistreur à elle seule : inutile d'activer aussi `filmstrip` ou `screencast.enabled`. |

Ces deux options ne fonctionnent qu'en mode trace avec `traceGranularity: 'test'`, la portée par test à laquelle elles se rattachent. Aux granularités plus grossières, elles n'ont aucun effet.

- **WebdriverIO** : `screenshot` / `video` sont des options du service. Elles sont jointes directement à Allure lorsque `@wdio/allure-reporter` est présent.
- **Selenium** : mêmes options sur son `DevToolsOptions`. Elles sont jointes directement à Allure via `allure-js-commons` lorsqu'un adaptateur de runner Allure est actif.
- **Nightwatch** : **production uniquement**. Les fichiers sont écrits dans le répertoire de sortie de la trace (et listés dans le manifeste), mais ne sont pas joints directement à Allure : Nightwatch n'a pas d'API de pièce jointe Allure en direct. Voir [Limitations du mode trace](/docs/devtools/limitations).

> `screencast.enabled` correspond à l'enregistrement `.webm` continu distinct du **mode live**, et est ignoré en mode trace. En mode trace, utilisez `filmstrip` (images denses dans la trace) ou `video` par test. Les champs de réglage du screencast (`quality`, `maxWidth`, `pollIntervalMs`, …) s'appliquent toujours à l'enregistreur utilisé.

## Manifeste des artefacts — `emitArtifactsManifest` {#artifacts-manifest--emitartifactsmanifest}

Cette option écrit un `devtools-artifacts-<sessionId>.json` à côté de la trace. Il s'agit d'un index générique que les reporters et la CI consomment pour découvrir les artefacts produits : chaque trace, capture d'écran et vidéo, ainsi que l'état de chaque test.

```ts
{
  mode: 'trace',
  emitArtifactsManifest: true // par défaut : désactivé ; activé automatiquement si Allure est détecté
}
```

- **Désactivé par défaut.** Il **s'active automatiquement** lorsqu'un reporter Allure est détecté : `@wdio/allure-reporter` de WebdriverIO dans la configuration, ou un runtime Selenium `allure-js-commons` actif.
- **Nightwatch nécessite une activation explicite** : il n'a aucun signal Allure en direct permettant une détection automatique (`nightwatch-allure` agit a posteriori). Le manifeste ne s'active donc jamais automatiquement ; définissez l'option explicitement si vous le voulez.

Le manifeste est au format version 2 (`manifestVersion: 2`).

- Les chemins des artefacts sont relatifs au répertoire du manifeste, qui peut donc être déplacé. Un chemin situé sur un autre lecteur Windows reste absolu.
- La tentative qui a déterminé le résultat d'un test porte `final: true`.
- Un `specFile` situé sous le répertoire de travail de l'exécution est stocké relativement à celui-ci. Un `specFile` situé en dehors reste tel que l'adaptateur l'a signalé, et peut donc être absolu.
- Sans `TRACEPARENT`, toutes les tentatives d'un même test partagent un identifiant de trace dérivé de `DEVTOOLS_RUN_ID` et de l'uid du test.

Référence des champs : [`artifacts-manifest.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/artifacts-manifest.ts).

## Assertions — `captureAssertions` {#assertions--captureassertions}

Les assertions apparaissent comme des lignes d'action à part entière dans la trace. Cette option est activée par défaut ; définissez `captureAssertions: false` pour la désactiver.

- **`node:assert`** : capturé sur les trois adaptateurs JavaScript sous forme de lignes `assert.<method>`. L'adaptateur Python capture de la même manière l'instruction `assert` propre à Python ; voir l'onglet Python de [Selenium → Assertions](/docs/devtools/selenium#assertions).
- **`expect` de WebdriverIO** : les matchers `expect(...)` qui réussissent *et* ceux qui échouent (`expect($el).toHaveText(...)`, `toBeExisting()`, …) apparaissent sous forme de lignes `expect.<matcher>`. Ces lignes portent la valeur attendue, l'emplacement dans le source de l'élément et un instantané. Les commandes d'interrogation internes du matcher sont masquées, de sorte que seule l'assertion s'affiche.
  - **Valeur simple** : un `expect` sur une valeur simple (`expect(text).toContain('x')`) exécute le matcher embarqué depuis Jest, qui ne déclenche aucun des hooks d'assertion de WebdriverIO. Il devient tout de même une ligne `expect.<matcher>`, qu'il réussisse ou échoue, placée à l'appel `expect`. En cas d'échec, la ligne porte le message du matcher.
  - **Portée** : ce comportement couvre l'`expect` global et `import { expect } from '@wdio/globals'`.
  - **Dans une attente** : un `expect` dans une condition `waitUntil` est imbriqué sous la ligne de l'attente, sous forme d'une seule ligne que chaque interrogation remplace.
  - **Matcher avec options** : un matcher d'élément ou de navigateur doté de ses propres options, comme `toHaveText('x', { wait: 0 })`, ne déclenche pas non plus de hook dans expect-webdriverio jusqu'à la version 8.1.0. Il est tout de même fusionné dans la lecture qu'il a effectuée, sous forme d'une seule ligne `expect.<matcher>`.
- **`browser.assert.*` / `browser.verify.*` de Nightwatch** : les assertions natives apparaissent sous forme de lignes `assert.<m>` / `verify.<m>`.

Les assertions réussies s'affichent en vert ; celles en échec s'affichent en rouge avec le message d'erreur.

Une ligne d'assertion nomme l'élément qu'elle concerne : la sélectionner encadre cet élément dans l'instantané. Un appel `node:assert` (ou un `assert` Python) prend des valeurs plutôt que des éléments. Son élément provient donc de l'endroit où la valeur testée a été lue. Par exemple, `assert.equal(await heading.getText(), 'Secure Area')` nomme le sélecteur de `heading`. Il en va de même pour une valeur issue de toute autre lecture d'élément, y compris `getHTML` et `getComputedRole`.

Seule une lecture effectuée plus tôt dans le même test (ou scénario Cucumber) compte. Une valeur lue depuis la page elle-même plutôt que depuis un élément, comme le titre ou l'URL, ne nomme aucun élément, même si le texte d'un élément est identique. Ainsi, `assert.notEqual(await browser.getTitle(), 'Secure Area')` n'encadre rien. Le `browser.getTitle()` de WebdriverIO est une ligne `Page.getTitle` à part entière, et `expect(browser).toHaveTitle(...)` est fusionné dans cette lecture sous forme d'une seule ligne `expect.toHaveTitle`.

## Mesurer le coût de capture {#measuring-capture-cost}

Une exécution en mode trace est plus lente qu'une exécution live. Pour chaque action capturée, l'adaptateur lit en effet la page via le driver : URL, titre, arbre d'accessibilité, liste des éléments et capture d'écran.

Une application native n'effectue aucune de ces lectures de page. Sa capture se compose d'une capture d'écran et de la source de la page, à partir de laquelle sont construits la liste des éléments et l'arbre d'accessibilité. La source de la page représente la partie coûteuse : environ la moitié d'une capture Android, et l'essentiel d'une capture iOS.

Définissez `DEVTOOLS_CAPTURE_TIMING=1` lors d'une exécution en mode trace pour voir où passe ce temps :

```sh
DEVTOOLS_CAPTURE_TIMING=1 npx wdio run wdio.conf.ts
```

Lorsque la trace est écrite, l'exécution affiche sur stderr un tableau indiquant, pour chaque lecture, le nombre, le total, la médiane, le p95 et le maximum. Le tableau indique aussi la part du temps réel de l'exécution consacrée à la capture. Les enregistrements bruts sont ajoutés, une ligne par capture, à `capture-timing-<pid>.ndjson` à côté de la trace (un fichier par processus worker).

Chaque enregistrement nomme la commande et ce qui a déclenché la capture :

- `action` pour une commande utilisateur ;
- `wait-poll` pour une commande émise par une attente ;
- `matcher-poll` pour une capture prise pendant l'interrogation d'un matcher `expect` de WebdriverIO ;
- `final` pour la capture WebdriverIO du résultat de la dernière action.

Détails par adaptateur :

- **Adaptateurs JavaScript** : ils émettent toutes les lectures d'une capture en même temps, et le driver les traite dans l'ordre. Le temps d'une lecture, de l'émission à la résolution, inclut donc l'attente derrière les lectures précédentes. Les colonnes `svc` soustraient cette attente et donnent le coût propre de la lecture. `process` correspond à l'étape en processus qui transforme les lectures en instantané, et `capture` à la capture entière.
- **Enregistreur de pellicule** : sans screencast CDP (Safari, Appium), l'enregistreur [`filmstrip`](#dense-filmstrip--filmstrip) interroge une capture d'écran toutes les 200 ms, en partageant le driver avec les captures. Une dernière ligne `filmstrip recorder:` indique :
  - le nombre de captures d'écran prises et leur temps de l'émission à la résolution ;
  - les cycles sautés et leur raison : `driver busy` (une commande ou une capture occupait le driver), `fresh frame` (la capture d'écran d'une capture, prise moins d'un intervalle plus tôt, sert déjà d'image) ou `shot in flight` (sa capture d'écran précédente n'avait pas encore répondu) ;
  - le nombre de captures d'écran de captures par action conservées comme images.

  Le mode push CDP ne prend aucune capture d'écran et n'affiche aucune ligne.
- **Adaptateur Python** : il lit une chose à la fois et mesure la capture d'écran et les deux lectures de page, dans le même format d'enregistrement. Il ne mesure que les commandes qui effectuent une capture. Sur une application native, il lit la capture d'écran et la source de la page. Une image de pellicule seule n'est pas mesurée.

La variable ne fait que mesurer : rien n'est capturé différemment, et si elle n'est pas définie, rien n'est mesuré ni écrit. Elle fonctionne de la même manière sur tous les adaptateurs.

## Tests mobiles {#mobile-testing}

Les sessions Appium sont capturées en mode live et en mode trace. Le critère de distinction est le **nom du navigateur** dans les capabilities, pas l'appareil :

- **Web mobile** (Chrome sur Android, Safari sur iOS) : même pipeline d'instantanés basé sur le DOM que sur desktop.
- **Application native** (sans `browserName`) : les scripts DOM injectés dans la page sont désactivés ; c'est l'arbre XML d'Appium qui alimente le sérialiseur d'instantanés.
- **Application hybride** : seul WebdriverIO suit la session dans sa webview ; les autres adaptateurs décident à partir des capabilities de démarrage.

Le `context-options` de la trace enregistre la plateforme, le modèle et la version de l'OS, afin que la visionneuse étiquette correctement les images. Lancez les exemples avec `pnpm demo:wdio:mobile` (ainsi que `:selenium:mobile`, `:nightwatch:mobile`, `:python:mobile`). Consultez **[Tests mobiles](/docs/devtools/mobile)** pour la référence complète.

## Visualiser l'artefact {#viewing-the-artifact}

Ouvrez une trace dans le **[Trace Player](/docs/devtools/trace-player)** officiel, l'interface WebdriverIO DevTools dans un mode lecteur dédié en lecture seule :

```sh
show-trace trace-<sessionId>.zip          # binaire dans le PATH après installation
npx show-trace trace-<sessionId>.zip      # ou via npx
npx show-trace test-results/              # tous les zip d'un dossier, listés par test
```

Le lecteur vous offre :

- le voyage dans le temps du DOM ;
- l'onglet A11y et la superposition de sélection de localisateur ;
- l'onglet Transcript avec Copy-for-LLM ;
- les onglets de dock Errors / Console / Network / Source ;
- une chronologie navigable.

Le même `.zip` portable s'ouvre aussi dans d'autres visionneuses de traces autonomes et dans la visionneuse intégrée d'un rapport Allure. Consultez la page **[Trace Player](/docs/devtools/trace-player)** pour la présentation complète, les fonctionnalités et les raccourcis clavier.

Pour ouvrir une trace sans rien installer, ou pour partager un lien vers une trace, utilisez le [lecteur hébergé](/docs/devtools/trace-player#hosted-player) sur [trace.webdriver.io](https://trace.webdriver.io) :

- il analyse le zip dans l'onglet de votre navigateur et n'envoie rien ;
- il ouvre un zip depuis une URL avec `?trace=<url>` ;
- un [lien](/docs/devtools/trace-player#links) peut indiquer l'action et l'onglet à ouvrir.

## Localisateurs dans l'onglet A11y {#locators-in-the-a11y-tab}

Le binaire `show-trace` fourni par chaque adaptateur ouvre la même archive dans le lecteur DevTools. Celui-ci expose en plus un **onglet A11y** : l'arbre d'accessibilité capturé pour chaque action, où cliquer sur une ligne copie le localisateur de l'élément correspondant.

Ces localisateurs sont écrits dans le dialecte propre au runner d'enregistrement, et se collent donc directement dans le framework qui a produit la trace :

- **WebdriverIO** : un élément identifié uniquement par son texte s'écrit `a*=Logout`.
- **Selenium** : le même élément s'écrit `//a[contains(., "Logout")]`, accompagné de l'appel qui le résout, `By.xpath()`.
- **Nightwatch** : il privilégie un localisateur CSS natif tel que `button[type="submit"]`, car c'est le seul runner qui lit une chaîne de sélecteur brute avec une stratégie CSS par défaut. Il ne se rabat sur XPath (accompagné de `useXpath()` / `locateStrategy: 'xpath'`) que lorsqu'aucun localisateur CSS unique n'existe.

Tous les autres localisateurs sont du CSS portable.

Pour une consommation par un LLM ou un agent, lisez directement `transcript.md` : c'est un rendu Markdown compact des actions, avec les sélecteurs et les valeurs.

## En savoir plus {#learn-more}

- **[Trace Player](/docs/devtools/trace-player)** : la présentation complète du lecteur `show-trace`, ses fonctionnalités et ses raccourcis clavier.
- **[Intégration Allure](/docs/devtools/allure)** : comment les artefacts de trace, de capture d'écran et de vidéo sont joints à un rapport Allure.
- **[Prise en charge multi-frameworks](/docs/devtools/cross-framework)** : la matrice des capacités par adaptateur (WebdriverIO / Selenium / Nightwatch).
- **[Limitations du mode trace](/docs/devtools/limitations)** : ce que le mode trace ignore et les lacunes connues par adaptateur.
- **[Référence de configuration](/docs/devtools/reference)** : toutes les options en un coup d'œil.