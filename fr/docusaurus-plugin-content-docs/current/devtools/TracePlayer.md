---
id: trace-player
title: Lecteur de traces
description: "Ouvrez les artefacts du mode trace dans le lecteur show-trace ou dans le lecteur hébergé sur trace.webdriver.io pour les rejouer et les examiner, créer des liens vers eux, ou les charger dans d'autres visionneuses de traces."
---

Le lecteur `show-trace` ouvre toute trace produite en [Mode Trace](/docs/devtools/wdio/trace-mode) directement dans l'interface WebdriverIO DevTools — un mode **lecteur** dédié, en lecture seule, pour la relecture hors ligne, l'examen et la comparaison par des agents IA.

Le même lecteur fonctionne aussi comme une page web sur [trace.webdriver.io](https://trace.webdriver.io), sans rien à installer ; voir [Lecteur hébergé](#hosted-player).

## Démo {#demo}

![Trace Player Demo](/img/devtools/trace-player.gif)

## `show-trace` — le lecteur officiel {#show-trace--the-first-party-player}

Ouvrez une trace dans l'interface DevTools :

```sh
show-trace trace-<sessionId>.zip          # bin on PATH after install
npx show-trace trace-<sessionId>.zip      # or via npx
pnpm show-trace trace-<sessionId>.zip     # from the devtools monorepo
npx show-trace test-results/              # a folder of per-test zips opens as a list of tests
```

Le bin `show-trace` est fourni avec chaque adaptateur (`@wdio/devtools-service`, `@wdio/nightwatch-devtools`, `@wdio/selenium-devtools`), il est donc disponible dans tout projet qui en installe un, sans dépendance supplémentaire. C'est aussi un bin de `@wdio/devtools-backend` lui-même, de sorte qu'un projet sans adaptateur JavaScript (par exemple un projet Python) peut exécuter `npx -p @wdio/devtools-backend show-trace <trace.zip>`. Il démarre la même interface DevTools dans un mode **lecteur** dédié et l'ouvre dans votre navigateur :

- **Liste des actions** (à gauche) — les commandes capturées, avec un onglet **Metadata** à côté. Une attente correspond à une seule ligne, sous laquelle sont imbriquées les commandes émises par sa condition, repliée sauf si l'attente a échoué ou contient la ligne sélectionnée ; voir [Attentes](/docs/devtools/wdio/trace-mode#waits).
- **Volet navigateur** (au centre) — la page reconstruite pour l'action sélectionnée (voir [Voyage dans le temps du DOM](#trace-player-features) ci-dessous). Lorsque la trace contient une pellicule/vidéo, un bouton **Snapshot / Screencast** bascule vers la vidéo enregistrée.
- **Bande chronologique** (en haut) — une pellicule de miniatures placées à leur position temporelle réelle, plus une barre de défilement avec une tête de lecture déplaçable. Cliquez sur une miniature ou faites glisser n'importe où pour vous positionner.
- **Barre de contrôle** — lecture/pause, pas à pas et vitesse.
- **Onglets du dock** (en bas) — **Source**, **Log**, **Console**, **Network**, **Errors** (chacun avec un badge indiquant son nombre d'éléments), plus les onglets **A11y** et **Transcript** propres au lecteur. Cliquez sur une ligne de **Network** pour voir le détail de la requête (en-têtes, durées, statut).
- **Raccourcis clavier** — `Space` lecture/pause, `←`/`→` passer d'une action à l'autre, `Home`/`End` aller à la première/dernière, `,`/`.` changer la vitesse, `/` activer le filtre, `?` afficher tous les raccourcis.

> Accepte des fichiers `.zip`, ou des dossiers dans lesquels ils sont recherchés ; compressez d'abord une trace `ndjson-directory` en zip, ou ouvrez-la dans une autre visionneuse compatible. Les mêmes raccourcis fonctionnent dans le tableau de bord en direct (`←`/`→` parcourent la liste des commandes, `?` affiche l'aide).

### Ouvrir une exécution complète {#opening-a-whole-run}

Avec [`traceGranularity: 'test'`](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity), chaque test écrit son propre `trace.zip`, une exécution est donc un dossier de ces fichiers. Donnez le dossier, ou plusieurs zips, à `show-trace`, et le lecteur liste toutes les traces à côté de la chronologie : une ligne par test avec son résultat, les échecs en premier, puis dans l'ordre d'exécution. Sélectionner une ligne lit cette trace sans rechargement (`↑`/`↓` passent d'une ligne à l'autre, `Enter` en ouvre une).

```sh
npx show-trace test-results/                     # every zip under the folder, subfolders included
npx show-trace a/trace.zip b/trace.zip           # several zips
```

- Chaque zip est lu une seule fois, au fur et à mesure que la liste se remplit, et conservé pour le moment où il est sélectionné.
- Tout ce qui, dans le dossier, n'est pas un `.zip` (captures d'écran, vidéos, manifeste des artefacts) est ignoré. Un zip qui ne peut pas être ouvert reste dans la liste avec la raison, et les autres s'ouvrent normalement.
- Un zip n'enregistre aucun état de test, le résultat est donc déduit de la trace elle-même : **failed** lorsqu'une action ou une étape y a échoué, **passed** lorsqu'elle contient des actions et qu'aucune n'a échoué, **unknown** lorsqu'elle n'en contient aucune. Une assertion qui n'enregistre aucune ligne (l'API `expect` de Nightwatch, ou un `expect` qu'une spec importe depuis `@jest/globals` au lieu d'utiliser celui global de jest) peut faire échouer un test dont la trace apparaît pourtant comme réussie.
- Un seul zip s'ouvre exactement comme avant, sans liste.

### Ouvrir une trace enregistrée par quelqu'un d'autre {#opening-a-trace-someone-else-recorded}

Une trace rejouée n'exécute aucun script. La page enregistrée par une trace est rendue dans un cadre isolé (sandbox), et ses scripts, gestionnaires d'événements en ligne, `srcdoc` et URL `javascript:` sont supprimés à chaque mise à jour, aussi bien dans `show-trace` que dans le tableau de bord en direct, de sorte qu'une trace provenant de quelqu'un d'autre peut être ouverte en toute sécurité. Ses feuilles de style et polices sont rejouées depuis la trace lorsque celle-ci les a stockées (`traceResources`, activé par défaut) ; ses images, ainsi que les feuilles de style que la trace n'a pas stockées, sont toujours chargées depuis le site testé.

Ouvrir une trace reste ouvrir un enregistrement de cette exécution : elle contient tout ce que l'exécution a affiché ou saisi (voir [Limitations du Mode Trace](/docs/devtools/limitations)).

### Fonctionnalités du lecteur de traces {#trace-player-features}

Au-delà du simple défilement image par image, le lecteur reconstruit l'exécution et en croise les informations :

- **Voyage dans le temps du DOM** — le volet navigateur rejoue le flux de mutations du DOM capturé (ainsi que l'état des champs de formulaire — `value` des inputs, `checked` des cases à cocher, y compris les champs vidés) pour reconstruire le DOM *réel* au moment de l'action sélectionnée, et pas seulement une capture d'écran. Les points sans image capturée (assertions, attentes statiques) affichent tout de même le véritable état de la page.
- **Feuilles de style et polices stockées** : la page rejouée s'affiche avec les feuilles de style et les polices utilisées lors de l'exécution, servies depuis l'archive plutôt que depuis le site testé, de sorte que le rendu reste identique après une modification du site et pour un site inaccessible. Les images sont toujours chargées depuis le site. Voir [`traceResources`](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources).
- **Onglet A11y + superposition des éléments (« pick locator »)** — l'onglet **A11y** affiche l'arbre d'accessibilité (rôles + noms accessibles) capturé pour la commande sélectionnée. Activez la superposition des éléments dans le cadre du navigateur pour entourer chaque élément avec lequel le test a interagi ; **survolez** un cadre pour mettre en évidence sa ligne dans l'arbre A11y, **cliquez** pour copier un sélecteur robuste. Les sélecteurs sont écrits dans le dialecte du runner ayant enregistré la trace : `a*=Logout` avec WebdriverIO, `//a[contains(., "Logout")]` avec une légende `By.xpath()` avec Selenium, et du CSS simple avec un repli XPath avec Nightwatch. Sur une session Appium native, ils prennent la forme `android=new UiSelector()…` ou `-ios predicate string:…`. Le lien est bidirectionnel — survoler une ligne de l'arbre met en évidence l'élément dans l'instantané.
- **Onglet Transcript + Copy-for-LLM** — l'onglet **Transcript** affiche le `transcript.md` de l'exécution (un résumé lisible par un humain ou un LLM, dans l'ordre d'exécution). Un bouton **Copy** regroupe en un clic la transcription et les erreurs des commandes en échec, sous forme de contexte prêt à coller pour un LLM.
- **Marqueurs d'entrée sur la chronologie** — chaque action est marquée sur la barre de défilement selon son type : les actions clavier par une barre verte, les actions de pointeur (qui comportent un point d'impact) par un point bleu, les autres par un simple trait — ce qui permet de saisir d'un coup d'œil le rythme des interactions.
- **Imbrication Cucumber** — les exécutions Cucumber sont imbriquées sous leur scénario dans l'arbre des actions. La profondeur varie selon l'adaptateur (Selenium imbrique Feature → Scenario → Step, WebdriverIO Scenario → Step, Nightwatch Feature → Scenario) ; voir [Prise en charge multi-frameworks](/docs/devtools/cross-framework).
- **Défilement dense de la pellicule** — avec [`filmstrip`](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) activé, la chronologie regroupe les images denses pour un défilement fluide au lieu de sauts d'une image par action.
- **Feuilles de style et polices stockées** : la page rejouée s'affiche avec les feuilles de style et les polices utilisées lors de l'exécution, servies depuis l'archive plutôt que depuis le site testé, de sorte que le rendu reste identique après une modification du site, pour un site que la visionneuse ne peut pas atteindre, et depuis une page `https` rejouant un site `http`. Les images sont toujours chargées depuis le site. L'option d'adaptateur `traceResources` détermine ce qu'une trace stocke : `'styles'` (par défaut) stocke les feuilles de style et les polices, `'none'` ne stocke rien.

## Lecteur hébergé {#hosted-player}

[trace.webdriver.io](https://trace.webdriver.io) est le même lecteur sous forme de page web, pour ouvrir une trace sans rien installer. Sélectionnez un ou plusieurs fichiers `.zip` avec son bouton Open, ou déposez des zips ou un dossier en contenant sur la page ; plusieurs zips s'ouvrent comme une exécution, listés par test, comme dans `show-trace`. La boîte de dialogue de fichiers d'un navigateur permet de sélectionner des fichiers ou des dossiers, jamais les deux, alors déposez un dossier plutôt que de le sélectionner.

- **Rien n'est envoyé.** L'archive est analysée dans l'onglet du navigateur et n'est envoyée nulle part, ce qui est important car une trace enregistre tout ce que l'exécution a affiché ou saisi.
- **Lecture seule.** Les contrôles d'exécution sont absents, comme dans `show-trace`.
- **Les traces non fiables peuvent être ouvertes sans risque.** Une trace provenant de quelqu'un d'autre n'exécute aucun script : sa page rejouée est rendue sans aucun de ses scripts, dans le lecteur hébergé comme dans `show-trace` et le tableau de bord en direct.
- **Les styles proviennent de l'archive.** Une page rejouée tire ses feuilles de style et polices de la trace et charge ses images depuis le site testé, comme dans `show-trace`. Depuis une page `https`, le navigateur bloque les images `http`, ainsi que toute feuille de style que la trace n'a pas stockée, de sorte qu'une trace d'un site `http` écrite avec `traceResources: 'none'` peut s'afficher sans style dans le lecteur hébergé et entièrement dans `show-trace`.

### Ouvrir une trace depuis une URL {#opening-a-trace-from-a-url}

Ajoutez `?trace=<url>` pour télécharger un zip et l'ouvrir, afin qu'un job de CI ou un rapport de bug puisse pointer directement vers une trace :

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip
```

- L'URL doit être en `https`, ou un chemin sur la propre origine du lecteur.
- Son hôte doit envoyer un en-tête `Access-Control-Allow-Origin` qui autorise le lecteur (`*` ou `https://trace.webdriver.io`). Sans cela, le navigateur refuse le téléchargement et le lecteur l'indique.
- La requête ne transporte ni cookies, ni identifiants, ni referrer ; un artefact privé nécessite donc une URL qui constitue elle-même l'identifiant, comme un lien pré-signé. Le lecteur nomme un téléchargement uniquement par son hôte et son chemin, jamais par sa chaîne de requête.
- Une URL possédant sa propre chaîne de requête, comme un lien signé, peut être collée telle quelle lorsque `trace` est le dernier paramètre : tout ce qui suit `trace=` est alors considéré comme l'URL, paramètres `&` compris. Dans les autres cas, encodez-la en pourcentage ; une URL encodée se termine au premier `&` brut, de sorte que d'autres paramètres peuvent la suivre.
- Un `trace=` vide est refusé, tout comme un zip de plus de 512 Mo (en ouvrir un nécessite plusieurs fois sa taille en mémoire) et un contenu qui ne commence pas comme un zip. Un hôte qui n'envoie rien pendant 30 secondes est abandonné.

Le zip téléchargé est ensuite analysé dans l'onglet comme un fichier sélectionné et n'est envoyé nulle part.

## Liens {#links}

La partie de l'adresse située après `#` désigne une position dans la trace, aussi bien dans le lecteur hébergé que dans `show-trace` :

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip#action=call@12&tab=network
```

- `action=<callId>` ouvre la trace sur cette action, par son `callId` dans le zip (`call@12`, stable pendant toute la durée de vie du zip).
- `tab=<tab>` ouvre cet onglet du bas : `source`, `log`, `console`, `network`, `errors`, `a11y` ou `transcript`.

Le lecteur réécrit l'adresse au fur et à mesure que vous sélectionnez des actions et des onglets, sans ajouter d'entrées à l'historique, de sorte que la barre d'adresse pointe toujours vers ce que vous regardez ; copiez-la pour partager cette vue. Un lien s'applique à la trace avec laquelle la page a été ouverte, et de nouveau chaque fois que vous modifiez vous-même la partie après `#`. Ouvrir manuellement une autre trace efface le lien et l'URL `?trace=`, puisque l'adresse ne désigne plus ce qui est affiché. Une action ou un onglet que la trace ne contient pas est ignoré. Lorsque plusieurs traces sont ouvertes comme une exécution, le lien ne porte que l'onglet, puisqu'il ne désigne aucune entrée de l'exécution.

Ouvrir une trace conserve l'onglet du bas que vous aviez ouvert en dernier au lieu de basculer vers **Log** ; le `tab=` d'un lien est prioritaire. Sélectionner une action affiche ensuite son détail dans **Log**.

## Autres visionneuses de traces {#other-trace-viewers}

Comme l'artefact utilise un format sur disque standard et portable de visionneuse de traces, le même `.zip` (ou répertoire) s'ouvre aussi dans des **visionneuses de traces autonomes** compatibles et — puisqu'elle partage ce format — dans la **visionneuse de traces intégrée d'un rapport Allure** (Allure ≥ 2.35). Elles affichent :
- La chronologie des actions avec leurs durées
- Les captures d'écran par action
- Les instantanés d'éléments
- La cascade réseau
- Les événements de console

Pour une utilisation par un LLM / agent, lisez directement `transcript.md` — c'est un rendu Markdown concis des actions avec leurs sélecteurs et valeurs.

Le pipeline de traces (mappage des actions, sérialiseurs d'instantanés, writer NDJSON, writer zip / répertoire) est partagé entre les adaptateurs via [`@wdio/devtools-trace`](https://github.com/webdriverio/devtools/tree/main/packages/trace), de sorte que la forme de l'artefact est identique quel que soit l'adaptateur qui l'a produit — voir [Prise en charge multi-frameworks](/docs/devtools/cross-framework).