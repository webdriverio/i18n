---
id: dashboard
title: Le tableau de bord
description: "Suivez les exécutions de tests en direct dans le tableau de bord DevTools, relancez des tests ou des suites individuellement, et configurez la fenêtre du tableau de bord et le backend."
---

Le mode live ouvre l'interface DevTools dans une fenêtre de navigateur externe et diffuse l'exécution de vos tests en temps réel. C'est le pendant interactif du [Trace Mode](/docs/devtools/wdio/trace-mode), qui se passe de l'interface et écrit à la place un artefact hors ligne portable. Le mode live est activé par défaut (`mode: 'live'`), il suffit donc d'exécuter vos tests WebdriverIO pour lancer le tableau de bord.

Lorsque vous exécutez vos tests, l'interface DevTools s'ouvre automatiquement dans une fenêtre de navigateur externe et les tests commencent immédiatement avec une visualisation en temps réel. Une fois la première exécution terminée, utilisez les boutons de lecture pour relancer des tests ou des suites individuellement, et le bouton d'arrêt pour interrompre à tout moment les tests en cours.

## Ce qu'affiche le tableau de bord {#what-the-dashboard-shows}

- **Aperçu du navigateur en direct** — observez le navigateur testé pendant l'exécution des commandes.
- **Progression des tests** — les suites et les tests se mettent à jour au fil de leur exécution.
- **Exécution des commandes** — chaque action apparaît en flux au moment où elle se produit. Une attente apparaît dès qu'elle commence, sous la forme d'une ligne regroupant les commandes émises par sa condition ; voir [Waits](/docs/devtools/wdio/trace-mode#waits). Dans WebdriverIO, un chargement de page ou un clic (`url`, `navigateTo`, `click`, `elementClick`) apparaît également dès qu'il commence, de sorte qu'une première page lente ne laisse pas la liste vide. Une ligne encore en cours affiche « running » à la place de sa durée jusqu'à ce qu'elle se termine.
- **Onglets de l'espace de travail** — Actions et Metadata, ainsi que Source, Log, Console, Network et Errors (chacun avec un badge indiquant un nombre), et Compare après un [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun).

## Fonctionnalités du mode live {#live-mode-features}

- **[Réexécution et visualisation interactives des tests](/docs/devtools/wdio/interactive-test-rerunning)** — Aperçus du navigateur en temps réel avec réexécution des tests
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** — Capturez un test en échec, relancez-le et comparez les deux exécutions côte à côte
- **[Console Logs](/docs/devtools/wdio/console-logs)** — Capturez et inspectez la sortie de la console du navigateur
- **[Network Logs](/docs/devtools/wdio/network-logs)** — Surveillez les appels d'API et l'activité réseau
- **[Metadata](/docs/devtools/wdio/metadata)** — Capabilities de session, environnement et minutage pour chaque session de navigateur
- **[TestLens](/docs/devtools/wdio/testlens)** — Accédez au code source grâce à une navigation intelligente dans le code
- **[Prise en charge de plusieurs frameworks](/docs/devtools/wdio/multi-framework-support)** — Fonctionne avec Mocha, Jasmine et Cucumber
- **[Session Screencast](/docs/devtools/wdio/screencast)** — Enregistrement vidéo automatique des sessions de navigateur

## Masquage des mots de passe {#password-masking}

La page rejouée par une exécution n'affiche jamais ce qui a été saisi dans un champ de mot de passe, en mode live comme en mode trace, sur les quatre adaptateurs. Le collecteur remplace la valeur de chaque `<input type="password">` par `••••`, un espace réservé fixe qui en masque la longueur, avant qu'elle ne quitte le navigateur : dans l'ancre DOM, dans les enregistrements d'état des champs et dans chaque mutation de l'attribut `value`, frappe après frappe. Un champ transformé en champ texte par un bouton « afficher le mot de passe » reste masqué. Un champ vide reste vide, et tous les autres champs (texte, e-mail, recherche, zones de texte, régions éditables) sont enregistrés tels que saisis.

Le même réglage caviarde le mot de passe saisi dans les lignes, le réseau, la console et la trace, sans qu'il soit nécessaire de le lister : voir [Caviardage des secrets](#secret-redaction). La ligne qui l'a saisi affiche `setValue("#password", "••••")`.

`maskSelectors` masque davantage d'éléments de la page rejouée : le texte, la valeur et les attributs `aria-label`, `title`, `alt` et `placeholder` de chaque élément correspondant à un sélecteur CSS, ainsi que de tout ce qu'il contient, qu'il s'agisse d'un mot de passe ou non (un numéro de compte, une adresse). L'onglet A11y nomme un tel élément `••••`, le nom d'un ancêtre affiche `••••` à l'emplacement du texte masqué, et ni l'onglet A11y ni la liste des éléments ne permettent de localiser l'un ou l'autre par son texte. `maskInputs: false` désactive le masquage des mots de passe et le caviardage automatique ; les sélecteurs indiqués dans `maskSelectors` et les valeurs listées dans `secrets` continuent de s'appliquer.

| Option | Valeurs | Défaut | Description |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | Masque les champs de mot de passe dans la page rejouée, et caviarde ce qui y a été saisi ainsi que les valeurs des en-têtes et cookies d'identification dans ce que l'adaptateur envoie et écrit. `false` les enregistre tels que saisis (la valeur en direct d'un mot de passe reste tout de même hors de l'ancre DOM). |
| `maskSelectors` | `string[]` | `[]` | Sélecteurs CSS dont les éléments correspondants voient également leur texte et leur valeur masqués dans la page rejouée. |

L'adaptateur Python accepte les mêmes options via `enable(mask_inputs=..., mask_selectors=[...])`, `--devtools-no-mask-inputs` / `--devtools-mask-selector`, les clés ini `devtools_mask_inputs` / `devtools_mask_selectors`, ou `DEVTOOLS_MASK_INPUTS=0` / `DEVTOOLS_MASK_SELECTORS=".a,.b"`.

**Non couvert** par le masquage de la page : le texte que la page affiche d'elle-même, sauf si une entrée de `maskSelectors` le couvre (sous un sélecteur, les attributs autres que `value`, `aria-label`, `title`, `alt` et `placeholder`, tels que `data-*` ou `href`, sont rejoués tels qu'écrits) ; un champ que la page crée en `type="password"` puis transforme en champ texte avant que le collecteur ne le lise ; une politique modifiée par le `configure()` de Selenium après la création d'un driver, qui s'applique à partir de la session suivante ; et les applications natives, qui n'ont pas de DOM. Ce que le caviardage laisse passer est listé ci-dessous.

## Caviardage des secrets {#secret-redaction}

**Les mots de passe et identifiants sont caviardés par défaut.** Avant qu'un test ne saisisse du texte dans un `<input type="password">` (WebdriverIO `setValue` / `addValue`, Selenium `sendKeys`, Nightwatch `setValue` / `setPassword` / `sendKeys` / `updateValue`, Python `send_keys`), l'adaptateur lit le type du champ et, s'il s'agit d'un champ de mot de passe, ajoute la valeur saisie à l'ensemble de caviardage de l'exécution, de sorte que la ligne qui la saisit affiche déjà `••••`, un espace réservé fixe qui en masque la longueur. Dès lors, la valeur est remplacée dans tout ce que l'adaptateur envoie ou écrit : chaque ligne, résultat et erreur (la liste Actions, les titres des étapes une fois renvoyés, les sections Log et Errors), `transcript.md` et les événements d'action de la trace, les lignes de console et la sortie stdout capturée, les URL, en-têtes et corps réseau, l'ancre DOM et chaque mutation, les captures d'éléments et d'accessibilité, le source du test, l'arborescence des suites et les métadonnées de l'exécution. Indépendamment de toute saisie, les valeurs de `Authorization`, `Proxy-Authorization`, `Cookie` et `Set-Cookie` sont remplacées dans les `headers`, `requestHeaders` et `responseHeaders` de chaque ligne réseau, et donc dans le HAR de la trace, en conservant les noms des en-têtes ; la valeur de chaque cookie dans les `cookies` d'une ligne de navigation (`document.cookie`) est remplacée en conservant son nom, tout comme la `value` de chaque objet cookie renvoyé par une commande (`getCookies`). Tout cela suit `maskInputs` : `maskInputs: false` le désactive en même temps que le masquage de la page.

La lecture du type de champ représente un aller-retour avec le driver par commande de saisie dont la valeur compte 4 caractères ou plus et n'est pas déjà connue, effectué avant l'envoi des touches. WebdriverIO la lance dans le `beforeCommand` du `elementSendKeys` émis par `setValue` / `addValue` (en lisant la propriété `type` de l'élément) sans bloquer ce hook, et ne l'attend qu'avant l'enregistrement de la ligne ; Selenium attend `getProperty('type')` sur l'élément avant que `sendKeys` n'atteigne le driver ; Nightwatch place dans la file, avant la commande de saisie, un `perform` qui exécute un script sur le transport WebDriver brut, en résolvant le sélecteur comme le fait une recherche WebDriver : sa première correspondance, selon l'argument `using` de l'appel ou le `locateStrategy` de la définition, à défaut la stratégie du client (`useXpath()` / `useCss()` tels que le test les a appelés en dernier, puis le paramètre `use_xpath`), CSS ou XPath uniquement ; Python lit `getElementProperty` avant l'exécution de `sendKeysToElement`. Chaque lecture est plafonnée à 2 s. Les trames que les adaptateurs JavaScript envoient pendant qu'une lecture est en cours sont retenues jusqu'à ce que toutes les lectures en cours soient terminées, afin qu'aucune ne puisse transporter un mot de passe avant qu'il ne soit connu. Une lecture retient les trames pendant au plus 2 s ; des lectures qui se chevauchent les retiennent jusqu'à la fin de la dernière. Au-delà de 1000 trames retenues, les trames suivantes sont abandonnées au lieu d'être retenues. Cette rétention se trouve dans la couche de capture partagée par les trois adaptateurs JavaScript, et elle compte là où la lecture s'exécute en parallèle de la saisie (WebdriverIO). Selenium attend sa lecture avant que `sendKeys` n'atteigne le driver. Python n'a pas de rétention : sa lecture s'exécute de manière synchrone avant `sendKeysToElement` via le `execute` non patché, et son capteur ne retient aucune trame. Une lecture qui échoue ou expire, ou un champ que l'adaptateur ne parvient pas à localiser pour le lire (sur Nightwatch, un champ localisé par une stratégie autre que CSS ou XPath, ou sans sélecteur), est considéré comme un champ de mot de passe : la valeur saisie est caviardée, car caviarder une valeur qui n'était pas un mot de passe est l'erreur la plus sûre, et l'exécution consigne un avertissement qui ne mentionne aucune valeur. Le `setPassword` de Nightwatch est considéré comme un mot de passe sans lecture. En Python, une session dont la lecture a expiré n'effectue plus de lecture, puisque la lecture abandonnée est toujours en cours sur la session, et ce qu'elle saisit ensuite est caviardé de la même manière. Un champ qui ne renvoie aucun type (un élément qui n'est pas un contrôle de formulaire) n'est pas un champ de mot de passe, sauf sur une session web mobile Appium avec WebdriverIO, dont la lecture directe ne peut distinguer cette réponse d'un échec et caviarde donc. Les sessions d'applications natives ignorent cette lecture sur tous les adaptateurs ; sur une session web mobile Appium, WebdriverIO lit directement depuis le driver plutôt que via `browser`, comme le font ses autres sondes dans les hooks.

**`secrets` couvre toute autre valeur** : un jeton d'API, un nom d'utilisateur, un identifiant de session, du texte saisi dans un champ qui n'est pas un champ de mot de passe.

```ts
secrets: ['SuperSecretPassword!', { env: 'LOGIN_PASSWORD' }]
```

Une chaîne correspond à la valeur elle-même. `{ env: 'NAME' }` lit la valeur depuis cette variable d'environnement au démarrage de l'adaptateur, de sorte qu'une configuration versionnée nomme la variable plutôt que de contenir la valeur. Une valeur listée est caviardée dès le début de l'exécution, et pas seulement une fois saisie. Le `DevTools.configure()` de Selenium relit `secrets` et conserve les mots de passe déjà appris, sauf s'il définit `maskInputs: false`.

Les deux types sont détectés de la même manière : une valeur contenue dans une chaîne plus longue est remplacée, tout comme ses formes échappées JSON, encodées URL, encodées formulaire et échappées XML (`SuperSecretPassword!` dans le corps d'un POST de connexion devient `SuperSecretPassword%21`, et `token&1234` dans le source de page d'une application native devient `token&amp;1234`), une charge utile W3C Send Keys épelée à raison d'un caractère par élément (caviardée comme le texte qu'elle épelle, de sorte que le tableau prend les quatre éléments de l'espace réservé), et une valeur saisie avec des touches spéciales telles que Shift pressées entre ses parties (`sendKeys('Super', Key.SHIFT, 'Secret')`), dont la ligne est remplacée entièrement. Un préfixe d'une valeur n'est jamais remplacé : les frappes d'un mot de passe saisi se trouvent dans son propre champ, dont le collecteur de page masque déjà la valeur frappe après frappe, si bien qu'un attribut tel que `type="password"`, un `id`, un nom d'utilisateur ou une URL qui commence de la même façon est conservé. Une valeur de moins de 4 caractères après suppression des espaces n'est jamais caviardée, car la remplacer réécrirait du texte sans rapport dans toute la trace ; une valeur listée de ce type est ignorée, tout comme une variable non définie, et un avertissement indique le nombre d'entrées ignorées, sans jamais mentionner de valeur ni de nom de variable. Le caviardage s'exécute dans l'adaptateur sur la copie envoyée ou écrite, de sorte que le test et le driver voient toujours la valeur réelle ; le tableau de bord live, un zip de trace ou `ndjson-directory` et l'archive de l'adaptateur Python (construite par le backend à partir de ce que l'adaptateur a envoyé) sont tous couverts. Une archive par spec ou par test écrite avant qu'un test ultérieur ne saisisse un mot de passe est réécrite sans celui-ci lors de la finalisation des traces de l'exécution, puisque chaque tranche contient l'intégralité du source de la spec. Une trame sans rien à caviarder n'est pas copiée : le parcours n'alloue que les conteneurs situés sur le chemin d'une valeur qu'il modifie.

| Option | Valeurs | Défaut | Description |
|---|---|---|---|
| `secrets` | `Array<string \| { env: string }>` | `[]` | Valeurs remplacées par `••••` dans tout ce que reçoivent le tableau de bord et la trace, en plus de ce que `maskInputs` caviarde. |

L'adaptateur Python accepte `enable(secrets=["...", {"env": "LOGIN_PASSWORD"}])`, `--devtools-secret VALUE` et `--devtools-secret-env NAME` (tous deux répétables), la clé ini `devtools_secret_envs` (noms de variables, un par ligne) ou `DEVTOOLS_SECRET_ENVS=LOGIN_PASSWORD,API_TOKEN`. Une valeur `--devtools-secret` est retirée des commandes Run-all et de réexécution conservées par le tableau de bord, de sorte qu'une réexécution lancée depuis le tableau de bord ne la caviarde pas : utilisez `--devtools-secret-env`, dont une réexécution hérite via l'environnement, lorsque les réexécutions comptent. Les adaptateurs JavaScript envoient leurs commandes Run-all et de réexécution dans les métadonnées de l'exécution, qui sont caviardées comme toute trame, de sorte qu'un secret présent dans leur ligne de commande arrive dans Run-all et Rerun sous la forme `••••` : transmettez-le plutôt via une variable d'environnement.

**Non couvert :**

- **Les pixels.** Les captures d'écran, le screencast, la pellicule et la vidéo montrent ce que le navigateur a affiché.
- **Ce qu'une exécution live a envoyé avant la saisie du mot de passe.** Le tableau de bord détient déjà ces trames : le source de la spec (envoyé lorsque la première commande du test s'exécute, de sorte qu'un mot de passe écrit en littéral apparaît dans l'onglet Source en direct), une arborescence de suites contenant du code de test ou un titre d'étape le mentionnant jusqu'à ce qu'il soit renvoyé, et le texte propre à la page de connexion. Une trace est écrite à la fin et ne contient rien de tout cela.
- **Les saisies clavier brutes sans élément cible** : `browser.keys()` de WebdriverIO, `actions().sendKeys()` de Selenium, `keys()` de Nightwatch et `ActionChains` de Python, qui ne désignent aucun champ à lire. Listez la valeur dans `secrets`.
- **Les valeurs saisies dans des champs qui ne sont pas des champs de mot de passe**, un champ de mot de passe que la page transforme en champ texte avant la saisie du test et, sur Nightwatch, un champ dont le sélecteur correspond d'abord à un autre élément. Listez la valeur dans `secrets` ; aucune valeur n'étant remplacée comme préfixe de frappe, les valeurs partielles saisies dans un champ que la page ne masque pas restent dans ses mutations de valeur.
- **Un mot de passe écrit en plusieurs morceaux dans le source du test**, comme `sendKeys('Super', Key.SHIFT, 'Secret')` : la ligne de saisie est caviardée, mais le source conserve chaque littéral, et aucun d'eux n'est à lui seul la valeur. Listez la valeur dans `secrets` et saisissez-la depuis cette variable, ou lisez-la depuis l'environnement.
- **Un mot de passe saisi dans une application native**, qui n'a pas de type de champ à lire.
- **Une pièce jointe Allure créée avant qu'un test ultérieur ne saisisse le mot de passe.** La trace, la capture d'écran et la vidéo d'un test sont jointes à la fin de ce test ; l'archive sur disque est réécrite à la fin de l'exécution, mais pas la copie présente dans les résultats Allure. Listez la valeur dans `secrets` pour qu'elle soit caviardée dès le début.
- **Les données binaires et base64** : une image, une police, un corps base64 de 256 caractères ou plus, et toute chaîne située sous une clé `screenshot` ou sous une clé `data` à côté d'un `mimeType` (une feuille de style stockée), quelle que soit sa longueur, qui sont laissées telles quelles sauf si l'une d'elles est exactement le secret, car un secret court apparaît par hasard dans du base64 et le réécrire corromprait le fichier.
- **Les autres encodages** de la valeur que ceux mentionnés ci-dessus, comme du base64 dans un en-tête autre que les quatre en-têtes d'identification, ou les entités HTML.
- **Les clés d'objet** dans les données capturées (la clé d'un corps JSON) et les noms de fichiers, qui sont conservés afin que les données gardent leur structure.
- **Le terminal.** Ce que le lanceur de tests affiche lui-même relève du lanceur, pas de l'adaptateur.

## Configurer la fenêtre du tableau de bord {#configuring-the-dashboard-window}

Les options `port`, `hostname` et `devtoolsCapabilities` contrôlent le serveur de l'interface DevTools et la fenêtre dans laquelle elle s'ouvre. Consultez la [référence de configuration](/docs/devtools/reference) pour plus de détails. Dans WebdriverIO, le launcher démarre d'abord le serveur et ouvre la fenêtre en même temps que le premier test, afin que les tests n'attendent pas le démarrage du navigateur de la fenêtre ; ce qu'ils envoient avant la connexion de la fenêtre s'affiche dès qu'elle se connecte.

## Exécuter le backend de manière autonome {#running-the-backend-on-its-own}

Les adaptateurs démarrent le serveur du tableau de bord dans le même processus, vous n'avez donc normalement jamais à vous en occuper. Il est également distribué sous forme de binaire autonome, ce qui est utile lorsque le tableau de bord doit survivre à une seule exécution — ou lorsque les tests ne sont pas en JavaScript, comme avec l'adaptateur Python (voir la page [Selenium](/docs/devtools/selenium)).

```bash
npx @wdio/devtools-backend
```

```
Usage: devtools-backend [options]

Options:
  --port <number>     Preferred port; a free one is chosen if it is taken
  --hostname <host>   Host to bind (default: localhost)
  -h, --help          Show this message
```

Les formes `--port 8080` et `--port=8080` sont toutes deux acceptées. `--port` est une *préférence*, pas une garantie : si ce port est occupé, le serveur se lie à un port libre au lieu d'échouer. Il affiche le port auquel il s'est réellement lié, et c'est cette ligne qu'il faut lire plutôt que le port demandé :

```
devtools-backend listening at http://localhost:3000
```

L'adaptateur Python se connecte à un serveur déjà à l'écoute lorsque `DEVTOOLS_PORT` est défini, au lieu d'en démarrer un second. Les adaptateurs JavaScript démarrent leur backend dans le même processus ; utilisez leur option `port` pour choisir le port.

Un second binaire, `show-trace`, ouvre une archive de trace dans le lecteur hors ligne ; ce même lecteur fonctionne également comme page web à l'adresse [trace.webdriver.io](https://trace.webdriver.io). Voir [Trace Player](/docs/devtools/trace-player).