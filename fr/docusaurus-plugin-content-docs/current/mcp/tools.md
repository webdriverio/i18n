---
id: tools
title: Outils
description: "Consultez les outils exposés par le serveur MCP WebdriverIO pour les sessions, la navigation, les snapshots de page, l'interaction avec les éléments, Electron, le mocking, les captures d'écran, les gestes et le cycle de vie des applications."
---

Le serveur MCP WebdriverIO expose 42 outils organisés par fonction. Ceux que votre client voit dépendent de la session active et des groupes que vous activez : lisez donc [Visibilité des outils](#tool-visibility) avant de compter sur la présence d'un outil dans la liste. Chaque section indique les éventuelles restrictions de plateforme ou de groupe qui s'appliquent à ses outils.

Tous les outils, sauf `start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs` et `enable_tools`, acceptent aussi un argument facultatif `session`. Il désigne une session active, soit par le `name` avec lequel elle a été démarrée, soit par son ID de session. Vous pouvez l'omettre pour utiliser la session par défaut. Lorsque vous passez `session`, ou lorsque plusieurs sessions sont actives, le résultat commence par une ligne telle que `[session: admin (1a2b3c4d)]` afin que vous sachiez quelle session a répondu. Les outils sans session n'acceptent pas `session`, car soit ils créent une session, soit ils n'en utilisent aucune.

## Visibilité des outils {#tool-visibility}

Chaque définition d'outil est envoyée avec chaque requête au modèle, c'est pourquoi le serveur masque les outils qui ne peuvent pas encore s'appliquer. Trois éléments déterminent ce qui est listé.

**Plateforme.** Certains outils ne fonctionnent que sur certaines plateformes. Ils ne sont listés que lorsqu'une session d'une plateforme correspondante est active. Sans session active, c'est l'ensemble navigateur qui s'applique. Les outils concernés sont :

| Plateforme    | Outils                                                                                                                                                             |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `browser`     | `select_option`, `press_key`                                                                                                                                       |
| `electron`    | `execute_electron_script`, `trigger_electron_deeplink`, `get_accessibility_tree`, `get_elements`                                                                   |
| `ios`, `android` | `tap_element`, `swipe`, `drag_and_drop`, `switch_context`, `get_contexts`, `rotate_device`, `hide_keyboard`, `get_app_state`, `get_elements`                    |

Tous les autres outils sont listés sur toutes les plateformes. `get_elements` n'est pas listé sur les sessions navigateur : lisez plutôt la ressource `wdio://session/current/elements` dans ce cas. Appeler un outil qui ne s'applique pas à la session active renvoie une erreur au lieu de s'exécuter.

**Groupes.** Les outils dont les agents ont rarement besoin sont masqués jusqu'à ce que leur groupe soit activé avec `enable_tools`. Les outils d'un groupe doivent toujours correspondre à la plateforme actuelle pour apparaître.

| Groupe       | Outils                                                   | Couvre                                                                                  |
| ------------ | -------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `mocks`      | `mock`, `get_mock_calls`, `manage_mock`                  | Simuler des requêtes réseau ou des API Electron                                         |
| `cookies`    | `get_cookies`, `set_cookie`, `delete_cookies`            | Lire, définir et supprimer des cookies                                                  |
| `device`     | `emulate_device`, `set_geolocation`                      | Émuler un téléphone ou une tablette, simuler la localisation                            |
| `extensions` | `open_web_extension`                                     | Installer et ouvrir une extension de navigateur                                         |
| `attach`     | `launch_chrome`, `attach_session`                        | Lancer Chrome avec le débogage à distance, s'attacher à une session WebDriver ou Appium en cours |
| `elements`   | `get_elements`                                           | Liste brute des éléments avec leurs limites                                             |
| `cloud-apps` | `list_apps`, `upload_app`                                | Téléverser et lister des applications mobiles sur BrowserStack, Sauce Labs, TestMu, TestingBot et Digital.ai |

**Tout dès le départ.** Certains clients ignorent les notifications de modification de la liste des outils. Pour ceux-ci, définissez `WDIO_MCP_TOOLS=all` dans l'environnement du serveur. Tous les outils sont alors listés dès le départ, et les règles de plateforme et de groupe ci-dessus ne masquent plus rien. Dans ce mode, `enable_tools` n'est pas du tout enregistré, le serveur expose donc 41 outils au lieu de 42. Les appels à un outil qui ne s'applique pas à la session active renvoient toujours une erreur.

### `enable_tools` {#enable_tools}

Ajoute à la liste les outils d'un ou plusieurs groupes. Les groupes activés restent activés pour le reste de la durée du processus serveur, et les outils apparaissent immédiatement dans les clients qui prennent en compte les modifications de la liste des outils. En lecture seule et sans session.

| Paramètre | Type                                                                                              | Requis   | Description                                            |
| --------- | ------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------ |
| `groups`  | array of `"mocks" \| "cookies" \| "device" \| "extensions" \| "attach" \| "elements" \| "cloud-apps"` | ✓        | Groupes à activer. Passez-en au moins un.              |

Le résultat indique les outils qui ont été ajoutés. Si aucun des outils des groupes demandés ne s'applique à la session actuelle, il l'indique à la place, par exemple lorsque vous activez `elements` sur une session navigateur.

```js
// Mocks et cookies, pour une session navigateur
enable_tools({ groups: ["mocks", "cookies"] })
```

## Gestion des sessions {#session-management}

### `start_session` {#start_session}

Démarre une session de navigateur, d'application Electron ou d'application mobile. Par défaut, il ferme d'abord la session active. Avec `onExisting: "keep"`, la nouvelle session s'exécute aux côtés des sessions déjà actives, et vous la ciblez par son `name` via l'argument `session`. Par défaut, les navigateurs s'exécutent en mode headless en 1280×800 ; passez `navigationUrl` pour ouvrir une page immédiatement.

| Paramètre              | Type                                                                                                   | Requis       | Par défaut       | Description                                                                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------ | ------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`                 | string                                                                                                 | —            | —                | Nom de cette session, unique parmi les sessions actives. Ciblez-la depuis d'autres outils avec `session: <name>`                                             |
| `onExisting`           | `"close" \| "keep"`                                                                                    | —            | `"close"`        | `close` remplace la session active. `keep` exécute la nouvelle session aux côtés des existantes et n'en fait pas la session par défaut                        |
| `platform`             | `"browser" \| "electron" \| "ios" \| "android"`                                                        | ✓            | —                | Plateforme de la session                                                                                                                                     |
| `provider`             | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"`    | —            | `"local"`        | Fournisseur de la session. Les fournisseurs cloud lisent les identifiants depuis l'environnement. `external` se connecte à un endpoint W3C WebDriver défini avec `webdriverConfig` |
| `browser`              | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                          | navigateur uniquement | —       | Navigateur à lancer                                                                                                                                          |
| `browserVersion`       | string                                                                                                 | —            | —                | Version du navigateur sur les fournisseurs cloud ; version d'Electron sur les sessions `electron`                                                            |
| `os`                   | string                                                                                                 | —            | —                | Système d'exploitation (fournisseurs cloud uniquement). Valeur native du fournisseur ; voir [Fournisseurs cloud](./cloud-providers#operating-system-values)  |
| `osVersion`            | string                                                                                                 | —            | —                | Version de l'OS (fournisseurs cloud uniquement). Valeur native du fournisseur ; voir [Fournisseurs cloud](./cloud-providers#operating-system-values)         |
| `headless`             | boolean                                                                                                | —            | `true`           | Exécuter le navigateur en mode headless                                                                                                                      |
| `windowWidth`          | number                                                                                                 | —            | `1280`           | Largeur de la fenêtre du navigateur (400–3840)                                                                                                               |
| `windowHeight`         | number                                                                                                 | —            | `800`            | Hauteur de la fenêtre du navigateur (400–2160)                                                                                                               |
| `navigationUrl`        | string                                                                                                 | —            | —                | URL à ouvrir après le démarrage                                                                                                                              |
| `electronRootDir`      | string                                                                                                 | conditionnel | —                | Racine du projet de l'application Electron, utilisée pour trouver la configuration Electron Builder ou Forge. Les sessions Electron ont besoin de ceci ou de `capabilities["wdio:electronServiceOptions"].appBinaryPath` / `.appEntryPoint` |
| `electronDeeplinkScheme` | string                                                                                               | —            | —                | Schéma d'URI sans les deux-points, comme `"myapp"`. Requis avant de pouvoir exécuter `trigger_electron_deeplink`. Stocké en minuscules                      |
| `deviceName`           | string                                                                                                 | mobile uniquement | —           | Nom de l'appareil, de l'émulateur ou du simulateur                                                                                                           |
| `deviceQuery`          | string                                                                                                 | —            | —                | Requête d'appareil mobile Digital.ai                                                                                                                         |
| `platformVersion`      | string                                                                                                 | —            | —                | Version de l'OS mobile (p. ex. `"17.0"`, `"14"`)                                                                                                             |
| `appPath`              | string                                                                                                 | —            | —                | Fichier local `.app`, `.apk` ou `.ipa` à installer                                                                                                           |
| `app`                  | string                                                                                                 | —            | —                | URL de l'application cloud issue de `upload_app` : `bs://…` (BrowserStack), `storage:filename=…` (Sauce Labs), `lt://…` (TestMu), `tb://…` (TestingBot) ou `cloud:<name>` (Digital.ai) |
| `automationName`       | `"XCUITest" \| "UiAutomator2"`                                                                         | —            | —                | Driver d'automatisation (mobile uniquement)                                                                                                                  |
| `autoGrantPermissions` | boolean                                                                                                | —            | `true`           | Accorder automatiquement les permissions de l'application (mobile uniquement)                                                                                |
| `autoAcceptAlerts`     | boolean                                                                                                | —            | `true`           | Accepter automatiquement les alertes (mobile uniquement)                                                                                                     |
| `autoDismissAlerts`    | boolean                                                                                                | —            | —                | Rejeter automatiquement les alertes (mobile uniquement)                                                                                                      |
| `appWaitActivity`      | string                                                                                                 | —            | —                | Activité Android à attendre au lancement                                                                                                                     |
| `udid`                 | string                                                                                                 | —            | —                | UDID d'un appareil iOS réel                                                                                                                                  |
| `noReset`              | boolean                                                                                                | —            | —                | Conserver les données de l'application entre les sessions                                                                                                    |
| `fullReset`            | boolean                                                                                                | —            | —                | Désinstaller l'application avant et après la session                                                                                                         |
| `newCommandTimeout`    | number                                                                                                 | —            | `300`            | Délai d'expiration des commandes Appium (secondes)                                                                                                           |
| `attach`               | boolean                                                                                                | —            | `false`          | S'attacher à un Chrome en cours d'exécution via CDP, en utilisant `attachConfig`. Exécutez d'abord `launch_chrome`                                           |
| `attachConfig`         | object                                                                                                 | —            | `{ port: 9222, host: "localhost" }` | Connexion CDP. Les clés manquantes reprennent ces valeurs par défaut                                                                        |
| `webdriverConfig`      | object                                                                                                 | `external` uniquement | `{ protocol: "http", hostname: "127.0.0.1", port: 4445, path: "/" }` | Endpoint W3C WebDriver pour `provider: "external"`. Les clés manquantes reprennent ces valeurs par défaut    |
| `appiumConfig`         | object                                                                                                 | —            | —                | Serveur Appium local : `{ host, port, path, protocol }`                                                                                                      |
| `tunnel`               | `boolean \| "external"`                                                                                | —            | `false`          | Fournisseurs cloud. `true` démarre un tunnel, `"external"` utilise un tunnel déjà en cours d'exécution                                                       |
| `tunnelName`           | string                                                                                                 | —            | —                | Nom d'identification du tunnel                                                                                                                               |
| `reporting`            | object                                                                                                 | —            | —                | Libellés de reporting du fournisseur cloud : `{ project, build, session }`                                                                                   |
| `trace`                | boolean                                                                                                | —            | `false`          | Enregistrer un zip de trace compatible Playwright dans `.trace/` lors de `close_session`                                                                     |
| `networkLogs`          | `"none" \| "failures" \| "all"`                                                                        | —            | `"none"`         | Capture locale des logs de performance Chromium. La valeur par défaut provient de `WDIO_MCP_NETWORK_LOGS` lorsqu'elle est définie                           |
| `region`               | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                                  | —            | `"eu-central-1"` | Région du centre de données Sauce Labs                                                                                                                       |
| `capabilities`         | object                                                                                                 | —            | —                | Capabilities brutes supplémentaires à fusionner, p. ex. `"wdio:electronServiceOptions"`                                                                      |

```js
// Navigateur Chrome local
start_session({ platform: "browser", browser: "chrome" })

// Une session navigateur nommée qui s'exécute aux côtés de la session active
start_session({ platform: "browser", browser: "chrome", name: "admin", onExisting: "keep" })

// Session navigateur avec WebDriver BiDi, nécessaire pour les mocks, emulate_device et open_web_extension
start_session({ platform: "browser", browser: "chrome", capabilities: { webSocketUrl: true } })

// Application Electron, avec un schéma de deeplink pour trigger_electron_deeplink
start_session({ platform: "electron", electronRootDir: "/path/to/app", electronDeeplinkScheme: "myapp" })

// Simulateur iOS
start_session({ platform: "ios", deviceName: "iPhone 16", platformVersion: "18.0", appPath: "/path/to/app.app" })

// BrowserStack Android
start_session({ platform: "android", provider: "browserstack", deviceName: "Samsung Galaxy S24", app: "bs://abc123" })

// Sauce Labs iOS
start_session({ platform: "ios", provider: "saucelabs", deviceName: "iPhone 15", platformVersion: "17.0", app: "storage:filename=MyApp.ipa" })

// Navigateur TestMu
start_session({ platform: "browser", provider: "testmu", browser: "chrome", os: "Windows", osVersion: "11" })

// Navigateur TestingBot
start_session({ platform: "browser", provider: "testingbot", browser: "chrome", os: "Windows", osVersion: "11" })

// Digital.ai Android
start_session({ platform: "android", provider: "digitalai", app: "cloud:<name>" })

// Fournisseur cloud avec tunnel
start_session({ platform: "browser", provider: "browserstack", browser: "chrome", tunnel: true })

// S'attacher à un Chrome existant (après launch_chrome ; le groupe attach doit être activé)
start_session({ platform: "browser", browser: "chrome", attach: true })
```

---

### `attach_session` {#attach_session}

S'attache à une session WebDriver ou Appium distante existante par son ID, sans créer de nouvelle session. Il ferme la session active, sauf si vous passez `onExisting: "keep"`. Avec seulement un `name`, sans `sessionId`, il recherche une session déjà active sous ce nom. Les noms sont limités à ce processus serveur. Par défaut, une session gérée en externe est détachée plutôt que terminée lors de sa fermeture. Sans session et masqué jusqu'à `enable_tools({ groups: ["attach"] })`. Il est impossible de s'attacher à des sessions Electron.

| Paramètre       | Type                                                                                           | Requis   | Par défaut | Description                                                                                                                                  |
| --------------- | ---------------------------------------------------------------------------------------------- | -------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `sessionId`     | string                                                                                         | —        | —         | ID d'une session WebDriver ou Appium distante existante. Requis, sauf si vous recherchez uniquement une session active par son `name`        |
| `name`          | string                                                                                         | —        | —         | Nom sous lequel enregistrer la session, ou nom d'une session active à rechercher lorsque `sessionId` est omis                                |
| `onExisting`    | `"close" \| "keep"`                                                                            | —        | `"close"` | `close` remplace la session active. `keep` exécute la session attachée aux côtés des existantes                                              |
| `provider`      | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"` | —        | `"local"` | Fournisseur hébergeant la session existante. Utilisez `"external"` pour un endpoint W3C WebDriver personnalisé                              |
| `platform`      | `"browser" \| "ios" \| "android"`                                                              | avec `sessionId` | —    | Plateforme de la session existante                                                                                                           |
| `browser`       | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                  | —        | `"chrome"` | Navigateur pour l'enregistrement local des commandes (plateforme navigateur uniquement)                                                     |
| `automationName` | `"XCUITest" \| "UiAutomator2"`                                                                | —        | —         | Driver d'automatisation Appium pour l'enregistrement local des commandes (mobile uniquement)                                                 |
| `webdriverConfig` | object                                                                                        | —        | `{ hostname: "127.0.0.1", port: 4445, path: "/", protocol: "http" }` | Endpoint W3C WebDriver, avec `provider: "external"`                                                    |
| `appiumConfig`  | object                                                                                         | —        | —         | Connexion au serveur Appium (fournisseur local uniquement) : `{ host, port, path, protocol }`                                                |
| `region`        | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                          | —        | `"eu-central-1"` | Région Sauce Labs, avec `provider: "saucelabs"`                                                                                       |
| `trace`         | boolean                                                                                        | —        | `false`   | Enregistrer une trace des commandes suivantes, sauvegardée dans `.trace/` lors de `close_session`                                            |
| `capabilities`  | object                                                                                         | —        | —         | Capabilities utilisées pour enregistrer localement la bonne surface de commandes navigateur ou Appium. Elles ne sont pas envoyées à l'endpoint distant |

```js
// S'attacher à une session déjà en cours sur un serveur Appium local
attach_session({ sessionId: "abc123", platform: "android", automationName: "UiAutomator2", name: "device" })

// Rechercher une session déjà active sous un nom
attach_session({ name: "device" })
```

---

### `close_session` {#close_session}

Ferme la session actuelle ou s'en détache.

| Paramètre | Type    | Requis   | Par défaut | Description                                                    |
| --------- | ------- | -------- | ------- | -------------------------------------------------------------- |
| `detach`  | boolean | —        | `false` | Se déconnecter sans terminer la session (préserve l'état de l'application sur Appium) |

Les sessions démarrées avec `noReset: true` se détachent automatiquement par défaut.

---

### `launch_chrome` {#launch_chrome}

Prépare une instance de Chrome avec le débogage à distance activé afin que `start_session({ attach: true })` puisse s'y connecter. Sans session et masqué jusqu'à `enable_tools({ groups: ["attach"] })`. Deux modes :

- `newInstance` (par défaut) : ouvre Chrome à côté de votre instance existante en utilisant un répertoire de profil distinct ; votre session actuelle n'est pas affectée.
- `freshSession` : lance Chrome avec un profil vide (pas de cookies, pas de connexions). Utilisez `copyProfileFiles: true` pour reprendre les cookies et les connexions.

| Paramètre          | Type                              | Requis   | Par défaut      | Description                                                      |
| ------------------ | --------------------------------- | -------- | --------------- | ---------------------------------------------------------------- |
| `port`             | number                            | —        | `9222`          | Port de débogage à distance                                      |
| `mode`             | `"newInstance" \| "freshSession"` | —        | `"newInstance"` | Mode de lancement                                                |
| `copyProfileFiles` | boolean                           | —        | `false`         | Copier le profil Chrome Default (cookies, connexions) dans la session de débogage |

Une fois cet outil exécuté avec succès, appelez `start_session({ platform: "browser", browser: "chrome", attach: true })`.

## Navigation et onglets {#navigation--tabs}

### `navigate` {#navigate}

Charge une URL dans l'onglet actuel et attend l'événement de chargement de la page. Réinitialise l'état de la page (DOM, runtime JS). **Navigateur uniquement.**

| Paramètre | Type   | Requis   | Description        |
| --------- | ------ | -------- | ------------------ |
| `url`     | string | ✓        | URL vers laquelle naviguer |

---

### `get_tabs` {#get_tabs}

Liste tous les onglets du navigateur avec leur handle, leur titre, leur URL et celui qui est actif. À utiliser avant `switch_tab` pour trouver le handle cible. **Navigateur uniquement.**

Aucun paramètre.

---

### `switch_tab` {#switch_tab}

Donne le focus à un onglet du navigateur par son handle de fenêtre ou son index (à partir de 0). Tous les appels d'outils suivants opèrent sur le nouvel onglet actif. **Navigateur uniquement.**

| Paramètre | Type   | Requis   | Description                |
| --------- | ------ | -------- | -------------------------- |
| `handle`  | string | —        | Handle de la fenêtre vers laquelle basculer |
| `index`   | number | —        | Index de l'onglet à partir de 0 (≥ 0) |

Fournissez soit `handle`, soit `index`. Obtenez les handles depuis `get_tabs` ou `wdio://session/current/tabs`.

---

### `switch_frame` {#switch_frame}

Bascule le contexte de frame WebDriver dans une iframe via un sélecteur CSS/XPath, ou revient au niveau supérieur si le sélecteur est omis. Les changements persistent ; tous les appels suivants à `click_element`, `set_value`, `get_elements` opèrent dans la frame sélectionnée jusqu'à ce que vous reveniez en arrière. Attend l'iframe jusqu'à 5 s. **Navigateur uniquement.**

| Paramètre  | Type   | Requis   | Description                                                                            |
| ---------- | ------ | -------- | -------------------------------------------------------------------------------------- |
| `selector` | string | —        | Sélecteur CSS/XPath de l'élément iframe. Omettez-le pour revenir à la frame de niveau supérieur. |

```js
// Basculer dans une iframe
switch_frame({ selector: "#my-iframe" })

// Interagir avec les éléments à l'intérieur de l'iframe
click_element({ selector: "button.submit" })

// Revenir au niveau supérieur
switch_frame()
```

## Interaction avec les éléments {#element-interaction}

### `click_element` {#click_element}

Clique sur un élément. Sur les pages web, le résultat liste ce qui a changé : les nouveaux éléments avec leurs refs, ou la nouvelle page. Dans les applications, ce n'est pas le cas : prenez donc un snapshot pour voir le nouvel écran. Plusieurs étapes successives doivent être regroupées dans un seul appel à `perform_actions`.

| Paramètre  | Type   | Requis   | Par défaut | Description                                                                                            |
| ---------- | ------ | -------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —       | Ref issue de `snapshot` (p. ex. `e12`), ou un sélecteur CSS, XPath, `button=Exact text` ou `a*=Partial text` |

---

### `set_value` {#set_value}

Remplace le texte d'un input ou d'un textarea. Sur les pages web, le résultat liste ce qui a changé. Dans les applications, ce n'est pas le cas : prenez donc un snapshot pour voir le nouvel écran. Pour remplir plusieurs champs, ou remplir puis cliquer, utilisez un seul appel à `perform_actions`.

| Paramètre  | Type   | Requis   | Par défaut | Description                                                                                            |
| ---------- | ------ | -------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —       | Ref issue de `snapshot` (p. ex. `e12`), ou un sélecteur CSS, XPath, `button=Exact text` ou `a*=Partial text` |
| `value`    | string | ✓        | —       | Texte à saisir dans l'élément                                                                          |

---

### `select_option` {#select_option}

Sélectionne une option d'un `<select>` par son texte. Le résultat liste ce qui a changé sur la page. **Navigateur uniquement.**

| Paramètre  | Type   | Requis   | Description                                                       |
| ---------- | ------ | -------- | ----------------------------------------------------------------- |
| `selector` | string | ✓        | Ref issue de `snapshot` (p. ex. `e12`), ou un sélecteur du `<select>` |
| `value`    | string | ✓        | Texte de l'option à sélectionner                                  |

---

### `press_key` {#press_key}

Appuie sur une touche ou une combinaison dans l'élément ayant le focus, comme `Enter`, `Tab`, `Escape` ou `Control+a`. Le résultat liste ce qui a changé sur la page. **Navigateur uniquement.**

| Paramètre | Type    | Requis   | Par défaut | Description                                                  |
| --------- | ------- | -------- | ------- | ------------------------------------------------------------ |
| `keys`    | string  | ✓        | —       | Touche ou combinaison                                        |
| `times`   | number  | —        | —       | Appuyer ce nombre de fois, p. ex. pour déplacer un curseur (1–100) |

---

### `perform_actions` {#perform_actions}

Exécute plusieurs actions en un seul appel, comme remplir un formulaire puis le soumettre, sur la page ou l'écran de l'application. Sur les pages web, il renvoie ce que chaque étape a modifié. Placez toutes les étapes d'une séquence dans un seul appel plutôt que d'envoyer un appel d'outil par étape.

Chaque entrée de `actions` indique l'une de ces valeurs d'`action` : `click`, `fill`, `select`, `check`, `uncheck` ou `press`. `value` est le texte pour `fill`, l'option pour `select` et les touches pour `press`. `times` s'applique uniquement à `press`.

L'exécution s'arrête au premier échec, lorsqu'une étape charge une nouvelle page, ou avant un appui de touche qui suit un click, select, check ou uncheck ayant modifié la page. Continuez avec les refs du nouveau résultat. Les étapes que la session actuelle ne prend pas en charge sont rejetées avant l'exécution de toute étape.

| Paramètre           | Type     | Requis   | Par défaut | Description                                                                 |
| ------------------- | -------- | -------- | ------- | --------------------------------------------------------------------------- |
| `actions`           | object[] | ✓        | —       | Étapes à exécuter dans l'ordre. Au moins une                                |
| `actions[].action`  | string   | ✓        | —       | `"click" \| "fill" \| "select" \| "check" \| "uncheck" \| "press"`          |
| `actions[].selector` | string  | —        | —       | Ref (p. ex. `e12`) ou sélecteur. Non utilisé par `press`                    |
| `actions[].value`   | string   | —        | —       | Texte pour `fill`, option pour `select`, touches pour `press`               |
| `actions[].times`   | number   | —        | —       | `press` uniquement : nombre de répétitions (1–100)                          |

```js
perform_actions({ actions: [
  { action: "fill", selector: "e4", value: "ada@example.com" },
  { action: "fill", selector: "e5", value: "correct horse" },
  { action: "click", selector: "e6" },
] })
```

---

### `scroll` {#scroll}

Fait défiler la page d'un certain nombre de pixels. **Navigateur uniquement.** Sur mobile, utilisez `swipe`.

| Paramètre   | Type             | Requis   | Par défaut | Description      |
| ----------- | ---------------- | -------- | ------- | ---------------- |
| `direction` | `"up" \| "down"` | ✓        | —       | Direction du défilement |
| `pixels`    | number           | —        | `500`   | Nombre de pixels à faire défiler |

## Analyse des éléments {#element-analysis}

### `snapshot` {#snapshot}

Renvoie la page ou l'écran de l'application sous forme d'arbre d'accessibilité avec des refs, comme `button "Save" [ref=e3]`. C'est la principale façon de lire une page : prenez un snapshot, puis passez une ref telle que `e12` à `click_element`, `set_value`, `select_option` ou `perform_actions`. Les refs du dernier résultat restent valides jusqu'à ce que la page change.

Par défaut, le snapshot liste uniquement les éléments interactifs et ignore le texte brut. Passez `full: true` pour inclure le texte. Passez `find` pour ne renvoyer que les parties de la page qui contiennent le texte, avec leurs refs. Passez `viewport: true` pour limiter le snapshot à ce qui est visible à l'écran. `find` ne peut pas être combiné avec `viewport`. Les snapshots sont limités à 12 000 caractères : utilisez donc `find` ou `scope` pour restreindre une page volumineuse.

| Paramètre  | Type    | Requis   | Par défaut | Description                                                                    |
| ---------- | ------- | -------- | ------- | ------------------------------------------------------------------------------ |
| `find`     | string  | —        | —       | Texte à rechercher. Renvoie uniquement les parties correspondantes de la page, avec leurs refs |
| `full`     | boolean | —        | `false` | Inclure le texte, pas seulement les éléments interactifs                       |
| `scope`    | string  | —        | —       | Uniquement la partie située sous cette ref ou ce sélecteur                     |
| `viewport` | boolean | —        | `false` | Uniquement ce qui est à l'écran (pas en combinaison avec `find`)               |

```js
// Lire la page, puis agir sur une ref issue du résultat
snapshot()
click_element({ selector: "e12" })

// Trouver la partie de la page qui mentionne un terme
snapshot({ find: "Shipping address" })
```

---

### `get_elements` {#get_elements}

Renvoie les éléments interactifs de la page actuelle avec des sélecteurs prêts à l'emploi. Préférez la ressource `wdio://session/current/elements` pour une vue d'ensemble ; utilisez cet outil lorsque vous avez besoin de filtrage ou de pagination.

**Plateforme :** listé uniquement sur les sessions `ios`, `android` et `electron`. Il n'est pas listé sur les sessions navigateur. **Groupe :** `elements`, activez-le donc d'abord avec `enable_tools({ groups: ["elements"] })`.

| Paramètre           | Type    | Requis   | Par défaut | Description                                 |
| ------------------- | ------- | -------- | ------- | ------------------------------------------- |
| `inViewportOnly`    | boolean | —        | `false` | Renvoyer uniquement les éléments visibles dans le viewport |
| `includeContainers` | boolean | —        | `false` | Inclure les éléments conteneurs (divs, sections) |
| `includeBounds`     | boolean | —        | `false` | Inclure les coordonnées de la boîte englobante |
| `limit`             | number  | —        | `0`     | Nombre maximal d'éléments à renvoyer (0 = illimité) |
| `offset`            | number  | —        | `0`     | Éléments à ignorer (pagination)             |

---

### `get_accessibility_tree` {#get_accessibility_tree}

Renvoie l'arbre d'accessibilité avec les rôles, les noms et les sélecteurs. Prend en charge le filtrage et la pagination. **Listé sur les sessions Electron :** le filtrage par plateforme décrit dans [Visibilité des outils](#tool-visibility) le liste uniquement sur les sessions `electron`. Il fonctionne dans n'importe quel contexte web : avec `WDIO_MCP_TOOLS=all`, il s'exécute donc aussi sur les sessions navigateur ; il rejette iOS et Android natifs.

| Paramètre | Type     | Requis   | Par défaut | Description                                                |
| --------- | -------- | -------- | ------- | ---------------------------------------------------------- |
| `limit`   | number   | —        | `0`     | Nombre maximal de nœuds à renvoyer (0 = illimité)          |
| `offset`  | number   | —        | `0`     | Nœuds à ignorer (pagination)                               |
| `roles`   | string[] | —        | —       | Filtrer par rôles ARIA, p. ex. `["button", "link", "heading"]` |

## Captures d'écran {#screenshots}

### `get_screenshot` {#get_screenshot}

Prend une capture d'écran de la page ou de l'écran actuel. Renvoie une image encodée en base64, automatiquement redimensionnée et compressée pour rester dans les limites du contexte du modèle (1 Mo max, 2000 px max).

Aucun paramètre. Préférez `wdio://session/current/elements` aux captures d'écran pour découvrir les éléments ; c'est plus rapide et consomme beaucoup moins de tokens. Utilisez les captures d'écran pour la vérification visuelle ou le débogage de la mise en page.

## Gestion des cookies {#cookie-management}

Les outils de cookies sont masqués jusqu'à `enable_tools({ groups: ["cookies"] })`.

### `get_cookies` {#get_cookies}

Renvoie tous les cookies de la session actuelle, ou un seul cookie par son nom. **Navigateur uniquement.**

| Paramètre | Type   | Requis   | Description                              |
| --------- | ------ | -------- | ---------------------------------------- |
| `name`    | string | —        | Nom du cookie. Omettez-le pour renvoyer tous les cookies. |

---

### `set_cookie` {#set_cookie}

Définit un cookie du navigateur. Le navigateur doit déjà se trouver sur le domaine cible — les cookies ne peuvent pas être définis pour un autre domaine. À utiliser pour injecter des jetons de session ou des feature flags sans passer par les parcours de connexion. **Navigateur uniquement.**

| Paramètre  | Type                          | Requis   | Description                                |
| ---------- | ----------------------------- | -------- | ------------------------------------------ |
| `name`     | string                        | ✓        | Nom du cookie                              |
| `value`    | string                        | ✓        | Valeur du cookie                           |
| `domain`   | string                        | —        | Domaine du cookie (par défaut, le domaine actuel) |
| `path`     | string                        | —        | Chemin du cookie (par défaut `/`)          |
| `expiry`   | number                        | —        | Expiration sous forme de timestamp Unix (secondes) |
| `httpOnly` | boolean                       | —        | Flag HttpOnly                              |
| `secure`   | boolean                       | —        | Flag Secure                                |
| `sameSite` | `"strict" \| "lax" \| "none"` | —        | Attribut SameSite                          |

---

### `delete_cookies` {#delete_cookies}

Supprime tous les cookies ou un cookie spécifique par son nom. **Navigateur uniquement.**

| Paramètre | Type   | Requis   | Description                                        |
| --------- | ------ | -------- | -------------------------------------------------- |
| `name`    | string | —        | Nom du cookie à supprimer. Omettez-le pour supprimer tous les cookies. |

## Gestes tactiles (mobile) {#touch-gestures-mobile}

### `tap_element` {#tap_element}

Appelle `element.tap()` sur un élément correspondant ou effectue un tap à des coordonnées absolues de l'écran. À utiliser sur iOS lorsque `click_element` est ignoré ; le tap est le geste natif auquel iOS répond. **Mobile uniquement.**

| Paramètre  | Type   | Requis   | Description                                  |
| ---------- | ------ | -------- | -------------------------------------------- |
| `selector` | string | —        | Sélecteur de l'élément                       |
| `x`        | number | —        | Coordonnée X du tap à l'écran (si aucun sélecteur) |
| `y`        | number | —        | Coordonnée Y du tap à l'écran (si aucun sélecteur) |

Fournissez soit `selector`, soit les coordonnées `x`/`y`.

---

### `swipe` {#swipe}

Effectue un geste de balayage sur tout l'écran. La direction correspond au sens de déplacement du contenu (p. ex. `"up"` fait défiler une liste vers le haut). À utiliser pour faire défiler au-delà des limites visibles. Pour déplacer un élément spécifique, utilisez `drag_and_drop`. **Mobile uniquement.** Pour les navigateurs, utilisez `scroll`.

| Paramètre   | Type                                  | Requis   | Par défaut     | Description                       |
| ----------- | ------------------------------------- | -------- | -------------- | --------------------------------- |
| `direction` | `"up" \| "down" \| "left" \| "right"` | ✓        | —              | Direction du balayage             |
| `duration`  | number                                | —        | `500`          | Durée du balayage (ms, 100–5000)  |
| `percent`   | number                                | —        | `0.5` / `0.95` | Fraction de l'écran à balayer (0–1) |

---

### `drag_and_drop` {#drag_and_drop}

Fait glisser un élément vers un autre élément ou vers des coordonnées. **Mobile uniquement.**

| Paramètre        | Type   | Requis   | Par défaut | Description                            |
| ---------------- | ------ | -------- | ------- | -------------------------------------- |
| `sourceSelector` | string | ✓        | —       | Élément source à faire glisser         |
| `targetSelector` | string | —        | —       | Élément cible sur lequel déposer       |
| `x`              | number | —        | —       | Décalage X de la cible (si pas de targetSelector) |
| `y`              | number | —        | —       | Décalage Y de la cible (si pas de targetSelector) |
| `duration`       | number | —        | —       | Durée du glissement (ms, 100–5000)     |

## Changement de contexte (mobile) {#context-switching-mobile}

### `get_contexts` {#get_contexts}

Renvoie les contextes d'automatisation disponibles et celui qui est actuellement actif. À utiliser avant `switch_context` pour découvrir les cibles `NATIVE_APP` et `WEBVIEW_*`. **Mobile uniquement.**

Aucun paramètre.

---

### `switch_context` {#switch_context}

Bascule entre les contextes d'automatisation natif et webview dans une application mobile hybride. Requis avant d'utiliser des sélecteurs CSS/XPath dans une webview intégrée. **Mobile uniquement.**

| Paramètre | Type   | Requis   | Description                                                    |
| --------- | ------ | -------- | -------------------------------------------------------------- |
| `context` | string | ✓        | Nom du contexte, p. ex. `"NATIVE_APP"`, `"WEBVIEW_com.example.app"` |

Obtenez les noms de contextes disponibles depuis `get_contexts` ou `wdio://session/current/contexts`.

```js
// 1. Vérifier ce qui est disponible
get_contexts()
// → { contexts: ["NATIVE_APP", "WEBVIEW_com.example.app"], currentContext: "NATIVE_APP" }

// 2. Basculer dans la webview pour CSS/XPath
switch_context({ context: "WEBVIEW_com.example.app" })

// 3. Interagir avec les éléments de la webview à l'aide de sélecteurs CSS
click_element({ selector: "#login-button" })

// 4. Revenir au natif pour l'UI native
switch_context({ context: "NATIVE_APP" })
```

## Contrôle de l'appareil (mobile) {#device-control-mobile}

### `rotate_device` {#rotate_device}

Fait pivoter l'appareil en mode portrait ou paysage et attend que la rotation de l'OS soit terminée. À utiliser pour tester les mises en page dépendantes de l'orientation. **Mobile uniquement.**

| Paramètre     | Type                        | Requis   | Description        |
| ------------- | --------------------------- | -------- | ------------------ |
| `orientation` | `"PORTRAIT" \| "LANDSCAPE"` | ✓        | Orientation cible  |

---

### `hide_keyboard` {#hide_keyboard}

Masque le clavier logiciel. À appeler après une saisie de texte lorsque le clavier masque les éléments dont vous avez besoin ensuite. Sans effet s'il est déjà masqué. **Mobile uniquement.**

Aucun paramètre.

---

### `set_geolocation` {#set_geolocation}

Remplace les coordonnées GPS de l'appareil pour la session. Affecte `navigator.geolocation` sur le web et les services de localisation sur mobile. Les permissions de localisation doivent avoir été accordées à l'application au préalable. Masqué jusqu'à `enable_tools({ groups: ["device"] })`.

| Paramètre   | Type   | Requis   | Description             |
| ----------- | ------ | -------- | ----------------------- |
| `latitude`  | number | ✓        | Latitude (−90 à 90)     |
| `longitude` | number | ✓        | Longitude (−180 à 180)  |
| `altitude`  | number | —        | Altitude en mètres      |

## Cycle de vie de l'application (mobile) {#app-lifecycle-mobile}

### `get_app_state` {#get_app_state}

Renvoie l'état actuel du cycle de vie d'une application mobile. **Mobile uniquement.**

| Paramètre  | Type   | Requis   | Description                                                     |
| ---------- | ------ | -------- | --------------------------------------------------------------- |
| `bundleId` | string | ✓        | Bundle ID iOS ou nom de package Android, p. ex. `"com.example.app"` |

Renvoie l'une des valeurs suivantes : `not installed`, `not running`, `background (suspended)`, `background`, `foreground`.

## Utilitaires du navigateur {#browser-utilities}

### `emulate_device` {#emulate_device}

Émule un appareil mobile ou une tablette dans la session navigateur actuelle (définit le viewport, le DPR, le user-agent et les événements tactiles). Nécessite une session avec BiDi activé : `start_session({ capabilities: { webSocketUrl: true } })`. **Navigateur uniquement.** Masqué jusqu'à `enable_tools({ groups: ["device"] })`.

| Paramètre | Type   | Requis   | Description                                                                                                             |
| --------- | ------ | -------- | ----------------------------------------------------------------------------------------------------------------------- |
| `device`  | string | —        | Nom du préréglage d'appareil (p. ex. `"iPhone 15"`, `"Pixel 7"`). Omettez-le pour lister les préréglages. Passez `"reset"` pour restaurer les valeurs par défaut du bureau. |

---

### `execute_script` {#execute_script}

Exécute du JavaScript dans le navigateur ou des commandes mobiles via Appium.

| Paramètre | Type   | Requis   | Description                                                   |
| --------- | ------ | -------- | ------------------------------------------------------------- |
| `script`  | string | ✓        | Code JS (navigateur) ou commande Appium comme `"mobile: pressKey"` |
| `args`    | any[]  | —        | Arguments passés au script ou à la commande                   |

**Navigateur :** utilisez `return` pour récupérer des valeurs.

```javascript
// Obtenir le titre de la page
execute_script({ script: "return document.title" })

// Faire défiler un élément jusqu'à ce qu'il soit visible
execute_script({ script: "arguments[0].scrollIntoView()", args: ["#my-element"] })
```

**Mobile (Appium) :** utilise la syntaxe `mobile: <command>`.

```javascript
// Appuyer sur la touche retour Android
execute_script({ script: "mobile: pressKey", args: [{ keycode: 4 }] })

// Activer l'application (iOS/Android)
execute_script({ script: "mobile: activateApp", args: [{ bundleId: "com.example.app" }] })

// Deep link (iOS)
execute_script({ script: "mobile: deepLink", args: [{ url: "myapp://route", bundleId: "com.example.app" }] })
```

---

### `open_web_extension` {#open_web_extension}

Installe une extension web via WebDriver BiDi et ouvre l'une de ses pages d'extension, afin que les autres outils puissent inspecter et piloter son interface. **Navigateur uniquement.** Nécessite une session avec BiDi activé : `start_session({ capabilities: { webSocketUrl: true } })`. Masqué jusqu'à `enable_tools({ groups: ["extensions"] })`.

Utilisez la forme `base64` pour les sessions cloud ou distantes où le driver du navigateur ne peut pas lire le système de fichiers du serveur MCP.

| Paramètre               | Type                                                  | Requis   | Description                                                                                  |
| ----------------------- | ----------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------- |
| `extensionData`         | object                                                | ✓        | L'un de `{ type: "path", path }` (répertoire décompressé), `{ type: "archivePath", path }` (archive empaquetée) ou `{ type: "base64", value }` (archive encodée en base64). Les chemins se trouvent côté distant |
| `path`                  | string                                                | ✓        | Page à l'intérieur de l'extension, comme `options.html` ou `popup.html`. Les barres obliques initiales sont ignorées |

```js
// Installer une extension décompressée et ouvrir sa page d'options
open_web_extension({ extensionData: { type: "path", path: "/tmp/my-extension" }, path: "options.html" })
```

## Electron {#electron}

Les outils Electron ne s'exécutent que dans les sessions Electron, démarrées avec `start_session({ platform: "electron" })`. Ils ne sont listés que tant qu'une telle session est active.

### `execute_electron_script` {#execute_electron_script}

Exécute du JavaScript dans le processus principal d'Electron, avec accès aux API Electron. Il s'agit d'une exécution de code privilégiée : utilisez-la donc uniquement avec des scripts de confiance. **Electron uniquement.**

| Paramètre | Type   | Requis   | Description                                                                                                  |
| --------- | ------ | -------- | ------------------------------------------------------------------------------------------------------------ |
| `script`  | string | ✓        | Corps JavaScript. `electron` donne accès aux API Electron, `args` aux valeurs fournies, et `return` renvoie un résultat |
| `args`    | any[]  | —        | Valeurs mises à disposition du script sous la forme `args[0]`, `args[1]`, etc.                               |

```js
execute_electron_script({ script: "return electron.app.getName()" })

execute_electron_script({ script: "return args[0] + 1", args: [41] })
```

---

### `trigger_electron_deeplink` {#trigger_electron_deeplink}

Déclenche un deeplink via l'application Electron en cours d'exécution. La session doit avoir été démarrée avec `electronDeeplinkScheme`, et le schéma de l'URL doit y correspondre. Des binaires empaquetés sont requis pour les deeplinks sous Windows et Linux. **Electron uniquement.**

| Paramètre | Type   | Requis   | Description                                                                        |
| --------- | ------ | -------- | ---------------------------------------------------------------------------------- |
| `url`     | string | ✓        | URI de deeplink, comme `myapp://route/settings`. Doit être une URL valide utilisant le schéma de la session |

## Mocking {#mocking}

Les mocks sont limités à la session qui les a créés. Les trois outils de mock sont masqués jusqu'à `enable_tools({ groups: ["mocks"] })`. Un mock cible soit le navigateur, soit une API Electron, sélectionné avec `mockType`. `mockType` vaut par défaut `browser` dans les sessions WebDriver et est requis dans les sessions Electron. Les sessions Appium ne prennent pas en charge les mocks.

| Paramètre    | Type                    | Requis                    | Description                                                                       |
| ------------ | ----------------------- | ------------------------- | --------------------------------------------------------------------------------- |
| `mockType`   | `"browser" \| "electron"` | Sessions Electron       | Type de mock à créer ou à lire. Vaut par défaut `browser` dans les sessions WebDriver |
| `apiName`    | string                  | Mocks `electron`          | Module d'API Electron, comme `dialog`, `app` ou `clipboard`                       |
| `funcName`   | string                  | Mocks `electron`          | Fonction de l'API, comme `showOpenDialog` ou `getName`                            |
| `url`        | string                  | Mocks `browser`           | Glob d'URL à intercepter, comme `**/api/todos`                                    |
| `method`     | string                  | —                         | Mocks navigateur uniquement : filtre sur la méthode de requête, comme `get`       |

### `mock` {#mock}

Configure un mock limité à la session. Les mocks navigateur interceptent les requêtes réseau qui correspondent à `url`. Ils nécessitent une session avec BiDi activé, démarrée avec `capabilities: { webSocketUrl: true }`. Les mocks Electron remplacent une fonction d'API Electron dans le processus principal et nécessitent une session Electron.

Omettez `behavior` pour observer. Le mock enregistre alors les requêtes correspondantes sans les modifier, et vous les lisez avec `get_mock_calls`. Un mock existant conserve son comportement configuré lorsque vous appelez à nouveau `mock` sans en préciser : utilisez donc `manage_mock` avec `action: "reset"` pour le remettre en mode observation seule.

| Paramètre    | Type                                                                                                              | Requis   | Par défaut                                           | Description                                                                                                                                           |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `behavior`   | `"mockReturnValue" \| "mockReturnValueOnce" \| "mockResolvedValue" \| "mockResolvedValueOnce" \| "mockRejectedValue" \| "mockRejectedValueOnce"` (Electron), ou `"respond" \| "respondOnce" \| "abort" \| "abortOnce" \| "redirect" \| "redirectOnce"` (navigateur) | — | Electron : `mockReturnValue`. Navigateur : aucun (observation) | Ce que fait le mock. Les comportements `Once` ne s'appliquent qu'au prochain appel correspondant          |
| `value`      | any JSON                                                                                                          | —        | —                                                    | Electron : la valeur à renvoyer, ou avec laquelle résoudre ou rejeter. Navigateur `respond` : le corps de la réponse, requis (`""` pour un corps vide). Navigateur `redirect` : l'URL cible, requise. À omettre pour `abort` et l'observation |
| `statusCode` | number                                                                                                            | —        | —                                                    | Comportements navigateur `respond` uniquement : code de statut de la réponse                                                                           |
| `headers`    | object of strings                                                                                                 | —        | —                                                    | Comportements navigateur `respond` uniquement : en-têtes de réponse à remplacer                                                                        |

Les appels répétés conservent l'historique des appels. Les valeurs `Once` en file d'attente survivent aux appels `Once` suivants, mais un comportement persistant ultérieur (un comportement non-`Once` comme `respond`, `abort`, `redirect` ou `mockResolvedValue`) remplace la file d'attente.

```js
// Observer chaque requête vers l'API sans la modifier
mock({ url: "**/api/**" })
get_mock_calls({ url: "**/api/**" })

// Répondre aux requêtes GET vers l'API avec une liste vide
mock({ url: "**/api/todos", method: "get", behavior: "respond", value: "[]", statusCode: 200, headers: { "content-type": "application/json" } })

// Faire en sorte que le prochain appel à dialog.showOpenDialog se résolve comme annulé, dans une session Electron
mock({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog", behavior: "mockResolvedValueOnce", value: { canceled: true, filePaths: [] } })
```

---

### `get_mock_calls` {#get_mock_calls}

Lit les arguments de chaque appel enregistré pour un mock, avec les mêmes champs de ciblage que `mock`. Renvoie `{ "calls": [...], "callCount": n }` au format JSON. Il échoue si aucun mock n'existe encore pour cette cible. **Lecture seule.**

```js
get_mock_calls({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog" })
```

---

### `manage_mock` {#manage_mock}

Gère un mock existant, avec les mêmes champs de ciblage que `mock`. L'`action` détermine l'étendue du nettoyage :

| `action`  | Effet                                                                                                     |
| --------- | --------------------------------------------------------------------------------------------------------- |
| `clear`   | Supprime l'historique des appels. Le comportement configuré reste en place                                |
| `reset`   | Supprime l'historique des appels, le comportement configuré et toutes les valeurs `Once` en file d'attente. Le mock continue d'observer |
| `restore` | Rétablit le comportement d'origine et libère le mock. Un appel ultérieur à `mock` le recrée               |

```js
manage_mock({ url: "**/api/todos", action: "restore" })
```

## Fournisseurs cloud {#cloud-providers}

### `list_apps` {#list_apps}

Liste les applications téléversées sur un fournisseur cloud (BrowserStack App Automate, Sauce Labs App Storage, TestMu, TestingBot Storage ou Digital.ai Applications). Lit les identifiants propres au fournisseur depuis l'environnement. Sans session et masqué jusqu'à `enable_tools({ groups: ["cloud-apps"] })`.

| Paramètre          | Type                                                                                       | Requis   | Par défaut       | Description                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------ | -------- | ---------------- | --------------------------------------------------------------------------- |
| `provider`         | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | Fournisseur cloud                                                           |
| `sortBy`           | `"app_name" \| "uploaded_at"`                                                               | —        | `"uploaded_at"`  | Ordre de tri                                                                |
| `organizationWide` | boolean                                                                                    | —        | `false`          | (BrowserStack uniquement) Lister les applications téléversées par tous les utilisateurs de l'organisation |
| `limit`            | number                                                                                     | —        | `20`             | Nombre maximal de résultats. S'applique lorsque `organizationWide` vaut `true` |
| `region`           | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Région Sauce Labs                                                           |

```js
// Lister les applications sur chaque fournisseur
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs", region: "us-west-1" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

---

### `upload_app` {#upload_app}

Téléverse un fichier local `.apk` ou `.ipa` sur un fournisseur cloud (BrowserStack, Sauce Labs, TestMu, TestingBot ou Digital.ai). Renvoie l'URL de l'application à utiliser dans `start_session`. Sans session et masqué jusqu'à `enable_tools({ groups: ["cloud-apps"] })`.

| Paramètre  | Type                                                                                       | Requis   | Par défaut       | Description                                      |
| ---------- | ------------------------------------------------------------------------------------------ | -------- | ---------------- | ------------------------------------------------ |
| `provider` | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | Fournisseur cloud                                |
| `path`     | string                                                                                     | ✓        | —                | Chemin absolu vers le fichier `.apk` ou `.ipa`   |
| `customId` | string                                                                                     | —        | —                | ID personnalisé facultatif pour référencer l'application ultérieurement |
| `region`   | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Région Sauce Labs                                |

```js
// Téléverser sur chaque fournisseur
upload_app({ provider: "browserstack", path: "/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", region: "us-west-1" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

## Documentation {#documentation}

### `query_docs` {#query_docs}

Recherche dans la documentation officielle de WebdriverIO et renvoie les extraits les plus pertinents, chacun avec le titre de sa page, son fil de sections, son `path` et son score. Le corpus est récupéré lors de la première utilisation et mis en cache localement. Sans session, en lecture seule et listé sur toutes les plateformes. Les résultats sont renvoyés au format TOON.

Interrogez avec 2 à 3 mots-clés distinctifs, pas avec une phrase. `appium setup`, `devtools trace.zip` et `allure reporter` renvoient chacun la bonne page en premier, alors qu'une question complète dilue le classement. Un mot peut aussi entrer en collision avec une page sans rapport : `wire` correspond à Wire Protocol, donc si une requête échoue, réessayez avec le titre exact de la page. Pour parcourir plutôt que rechercher, lisez la ressource `wdio://docs/index` pour obtenir le titre et le slug de chaque page, puis `wdio://docs/page/{slug}` pour une page complète.

Citez le `path` de toute page sur laquelle vous vous appuyez.

| Paramètre  | Type    | Requis   | Par défaut | Description                                                                        |
| ---------- | ------- | -------- | ------- | ---------------------------------------------------------------------------------- |
| `query`    | string  | ✓        | —       | 2 à 3 mots-clés distinctifs : un nom d'API, une clé de configuration, un titre de page ou une fonctionnalité |
| `limit`    | number  | —        | `5`     | Nombre de résultats (1–20)                                                         |
| `fullPage` | boolean | —        | `false` | Renvoyer les pages correspondantes complètes au lieu d'extraits                    |

```js
query_docs({ query: "appium setup" })
query_docs({ query: "devtools trace.zip", fullPage: true, limit: 3 })
```