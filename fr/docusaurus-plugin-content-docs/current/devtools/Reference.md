---
id: reference
title: Référence de configuration
description: "Consultez toutes les options DevTools du mode live et du mode trace pour les adaptateurs WebdriverIO, Selenium et Nightwatch, avec leurs valeurs par défaut."
---

Toutes les options DevTools en un coup d'œil, pour les trois adaptateurs. Les options partagées ont les mêmes **noms, types et valeurs par défaut** sur chaque adaptateur ; lorsque le comportement ou la disponibilité diffère, cela est indiqué, et les options propres à un adaptateur sont listées séparément. L'adaptateur Python ne prend pas d'objet d'options ; consultez les onglets Python de la page [Selenium](/docs/devtools/selenium#configuration-options). Pour l'explication complète de chaque option de trace, consultez la section liée de la page [Mode trace](/docs/devtools/wdio/trace-mode).

Passez les options de la manière attendue par chaque adaptateur :

- **WebdriverIO** — `services: [['devtools', { … }]]`
- **Selenium** — `DevTools.configure({ … })`
- **Nightwatch** — `globals: nightwatchDevtools({ … })`

## Options de mode et du mode live {#mode--live-mode-options}

| Option | Type / valeurs | Défaut | Remarques |
|---|---|---|---|
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `'live'` ouvre le tableau de bord de l'interface DevTools ; `'trace'` l'ignore et écrit un artefact portable ; `'telemetry'` écrit uniquement le manifeste des artefacts, pour l'envoi OpenTelemetry. Les modes sont mutuellement exclusifs. |
| `port` | `number` | `3000` (un port libre est utilisé s'il est occupé) | Port sur lequel l'interface / le backend DevTools écoute. Mode live uniquement. |
| `hostname` | `string` | `'localhost'` | Nom d'hôte sur lequel le serveur écoute. Mode live uniquement. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Vidéo continue de la session (`.webm`). Mode live uniquement — pour le mode trace, utilisez `video`. Inclut `maxBufferFrames` (par défaut `2000`), le nombre maximal d'images conservées en mémoire. Voir [Screencast](/docs/devtools/wdio/screencast). |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600×1200 | Capabilities utilisées pour ouvrir la fenêtre de l'interface DevTools. WebdriverIO, mode live uniquement. |
| `warmReruns` | `boolean` | `true` | Exécute les relances du tableau de bord dans une session de navigateur maintenue ouverte pour chaque fichier de spec. WebdriverIO, mode live uniquement : Mocha et Jasmine avec une seule capability sur le runner local. Voir [Relance interactive des tests](/docs/devtools/wdio/interactive-test-rerunning). |
| `recordOrder` | `boolean` | `false` | Enregistre l'ordre dans lequel chaque page a reçu ses réponses `fetch`/XHR, timers, animation frames et événements d'entrée, ainsi que la position de chaque commande de test dans cet ordre (un appel supplémentaire à la page par commande), conservé avec un test préservé et dans les fichiers de trace. Le rejeu réseau rejoue alors dans cet ordre. L'adaptateur Python le prend sous la forme `record_order`. [Enregistrer l'ordre des événements de la page](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) |

## Options de masquage {#masking-options}

S'appliquent aussi bien en mode live qu'en mode trace. Voir [Masquage des mots de passe](/docs/devtools/dashboard#password-masking) pour ce qui est couvert ou non.

| Option | Type / valeurs | Défaut | Remarques |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | Remplace la valeur des champs de mot de passe par `••••` dans la page rejouée, et masque ce qui y a été saisi ainsi que les valeurs des en-têtes `Authorization`, `Proxy-Authorization`, `Cookie` et `Set-Cookie` dans les lignes de commande, le réseau, la console et la trace, en mode live comme en mode trace. `false` désactive les deux ([voir Masquage des mots de passe](/docs/devtools/dashboard#password-masking) et [Masquage des secrets](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Masque également le texte, la valeur et les attributs porteurs de texte de chaque élément correspondant à ces sélecteurs CSS, ainsi que tout son contenu, dans la page rejouée. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Valeurs remplacées par `••••` dans tout ce que reçoivent le tableau de bord et la trace, en plus des mots de passe saisis que `maskInputs` masque : lignes de commande, console, réseau, DOM, sources. `{ env: 'NAME' }` lit la valeur de cette variable au démarrage ; une valeur de moins de 4 caractères est ignorée avec un avertissement ([voir Masquage des secrets](/docs/devtools/dashboard#secret-redaction)) |

## Options du mode trace {#trace-mode-options}

S'appliquent uniquement lorsque `mode: 'trace'`.

| Option | Type / valeurs | Défaut | Détails |
|---|---|---|---|
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Archive unique ou répertoire décompressé. [Format de sortie](/docs/devtools/wdio/trace-mode#output-format--traceformat) |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Une trace par session / fichier de spec / test. `'test'` est requis pour la capture d'écran/vidéo par test et l'attachement inline dans Allure. [Granularité des traces](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Quelles traces conserver. S'associe à `traceGranularity: 'test'`. [Rétention](/docs/devtools/wdio/trace-mode#retention--tracepolicy) |
| `filmstrip` | `boolean` | `true` | Screencast dense et continu dans la trace pour une navigation fluide ; `false` enregistre une image par action. Réduit à l'export à des images espacées d'au moins 100 ms, environ 600 au maximum. Sans CDP, l'enregistreur interroge une capture d'écran, en sautant un cycle lorsque le driver est occupé. [Filmstrip dense](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Stocke les feuilles de style et les polices utilisées par les pages, afin que le rejeu ne les charge pas depuis le site ; les images, elles, le sont toujours. Limité à 1 Mio par ressource et 8 Mio par archive. [Feuilles de style et polices](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Capture d'écran par test (nécessite `traceGranularity: 'test'`). Attachée inline à Allure sur WebdriverIO et Selenium ; uniquement produite sur Nightwatch. [Capture d'écran et vidéo par test](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `video` | `'off' \| <tracePolicy value>` | `'off'` | Segment vidéo par test (nécessite `traceGranularity: 'test'` ; l'encodage nécessite `ffmpeg` dans le `PATH`). Attaché inline à Allure sur WebdriverIO et Selenium ; uniquement produit sur Nightwatch. [Capture d'écran et vidéo par test](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `emitArtifactsManifest` | `boolean` | `false` | Écrit `devtools-artifacts-<sessionId>.json`. Activé automatiquement lorsqu'un reporter Allure est détecté (sur activation explicite sur Nightwatch). Le mode telemetry l'écrit toujours ; sur WebdriverIO, `otel` force son activation. [Manifeste des artefacts](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest) |
| `captureAssertions` | `boolean` | `true` | Capture `node:assert` (et les matchers `expect` des frameworks lorsque c'est pris en charge) comme actions de trace. [Assertions](/docs/devtools/wdio/trace-mode#assertions--captureassertions) |

## Spécifique à WebdriverIO {#webdriverio-only}

| Option | Type / valeurs | Défaut | Remarques |
|---|---|---|---|
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Modes trace et telemetry ; ignoré avec un avertissement en mode live. Force l'activation du manifeste des artefacts. Envoie les manifestes de l'exécution à OpenTelemetry à la fin de l'exécution, via la dépendance peer optionnelle `@wdio/opentelemetry`. `pushTimeoutMs` (par défaut `30000`) limite le temps d'attente. [OpenTelemetry](/docs/devtools/opentelemetry) |

## Spécifique à Selenium (JavaScript) {#selenium-only-javascript}

| Option | Type / valeurs | Défaut | Remarques |
|---|---|---|---|
| `openUi` | `boolean` | `true` | Ouvre automatiquement la fenêtre du tableau de bord. Définissez `false` pour la CI. |
| `headless` | `boolean` | `false` | Exécute le navigateur de test en mode headless (`--headless=old`). La fenêtre du tableau de bord n'est pas affectée. |
| `rerunCommand` | `string` | auto | Modèle de commande pour la relance d'un test ; `{{testName}}` est substitué. Déduit de l'argv du runner s'il est omis. |

## Spécifique à Nightwatch {#nightwatch-only}

| Option | Type / valeurs | Défaut | Remarques |
|---|---|---|---|
| `bidi` | `boolean` | `false` | Active la capture WebDriver BiDi (console + exceptions JS + réseau). Nécessite `webSocketUrl: true` dans les capabilities. Sur WebdriverIO et Selenium, BiDi est attaché automatiquement. Voir [Nightwatch → Capture BiDi](/docs/devtools/nightwatch#bidi-capture-opt-in). |

## Différences selon l'adaptateur {#per-adapter-differences}

Certaines fonctionnalités de trace sont dégradées sur certains adaptateurs — consultez la [matrice de compatibilité multi-frameworks](/docs/devtools/cross-framework) pour une vue complète. Les plus notables :

- **Rétention tenant compte des relances sur Nightwatch** — seul `retain-on-failure` est fiable ; les autres valeurs de `tracePolicy` se replient sur celle-ci.
- **BDD `describe/it` sur Nightwatch** — `traceGranularity: 'test'` se réduit à un seul segment à l'échelle de la session.
- **Attachement Allure sur Nightwatch** — les `screenshot`/`video` par test sont uniquement produits (fichiers + manifeste), et non attachés inline.