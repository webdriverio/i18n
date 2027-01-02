---
id: configuration
title: Configuration
description: "Configurez le serveur MCP WebdriverIO, y compris les options de session, de navigateur, de mobile, de fournisseur cloud, de détection d'éléments et d'Appium."
---

Cette page documente toutes les options de configuration du serveur MCP WebdriverIO.

## Configuration du serveur MCP {#mcp-server-configuration}

Le serveur MCP se configure au moyen de fichiers de configuration ou de commandes.

### Configuration de base {#basic-configuration}

Modifiez votre fichier de configuration MCP (par ex. `./.mcp.json`) et ajoutez ce qui suit :

```json
{
    "mcpServers": {
        "wdio-mcp": {
            "command": "npx",
            "args": ["-y", "@wdio/mcp"]
        }
    }
}
```

## Variables d'environnement {#environment-variables}

Le serveur lit ces variables depuis l'environnement qui le démarre.

| Variable                | Défaut        | Description                                                                                                                                                                                                                                                                                  |
| ----------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WDIO_MCP_TOOLS`        | non défini    | Définissez-la sur `all` pour lister tous les outils dès le démarrage. Par défaut, les outils qui ne s'appliquent pas à la plateforme de la session en cours, ainsi que les outils des groupes optionnels, restent masqués jusqu'à ce qu'une session correspondante démarre ou que le client appelle `enable_tools`. Utilisez `all` pour les clients qui ignorent les changements de la liste des outils. |
| `WDIO_MCP_NETWORK_LOGS` | `none`        | Valeur par défaut de `networkLogs` pour `start_session` : `none`, `failures` ou `all`. Un argument `networkLogs` passé lors de l'appel la remplace. Une valeur invalide fait échouer le démarrage du serveur.                                                                               |
| `WDIO_MCP_CACHE_DIR`    | `~/.wdio-mcp` | Répertoire du corpus de documentation WebdriverIO mis en cache, utilisé par `query_docs` et les ressources `wdio://docs/*`.                                                                                                                                                                  |
| `APPIUM_URL`            | `127.0.0.1`   | Nom d'hôte du serveur Appium local, sans schéma.                                                                                                                                                                                                                                             |
| `APPIUM_URL_PORT`       | `4723`        | Port du serveur Appium local.                                                                                                                                                                                                                                                                |
| `APPIUM_PATH`           | `/`           | Chemin de base du serveur Appium local.                                                                                                                                                                                                                                                      |
| `APPIUM_PROTOCOL`       | `http`        | Protocole du serveur Appium local.                                                                                                                                                                                                                                                           |

`appiumConfig` dans `start_session` remplace les valeurs `APPIUM_*` pour cette session.

## Options de session {#session-options}

Toutes les options de session sont transmises à l'outil `start_session`. Il existe un outil unique et unifié pour les sessions navigateur et mobiles ; le paramètre `platform` détermine le type de session.

### Options communes {#common-options}

#### `platform` {#platform}

<Option type={`"browser" | "electron" | "ios" | "android"`} required="Yes">

La plateforme à automatiser. Voir [Options de session Electron](#electron-session-options) pour `"electron"`.

</Option>
#### `provider` {#provider}

<Option type={`"local" | "browserstack" | "saucelabs" | "testmu" | "testingbot" | "digitalai" | "external"`} default={`"local"`} required="No">

L'endroit où la session s'exécute. Utilisez le nom d'un fournisseur cloud pour les appareils distants ; chacun nécessite ses propres variables d'environnement. Utilisez `external` pour tout endpoint W3C WebDriver. Voir [Fournisseurs cloud](./cloud-providers) pour plus de détails.

</Option>
## Options de session navigateur {#browser-session-options}

Options pour les sessions `platform: "browser"`.

### `browser` {#browser}

<Option type={`"chrome" | "firefox" | "edge" | "safari"`} required="Yes (for browser platform)">

Navigateur à lancer.

</Option>
### `browserVersion` {#browserversion}

<Option type="string" default={`"latest"`} required="No">

Version du navigateur. Fournisseurs cloud uniquement (par défaut : latest).

</Option>
### `os` / `osVersion` {#os--osversion}

<Option type="string" required="No">

Système d'exploitation pour les sessions navigateur chez un fournisseur cloud. Les valeurs sont propres au fournisseur et transmises telles quelles ; voir [Valeurs de système d'exploitation](./cloud-providers#operating-system-values).

</Option>
### `headless` {#headless}

<Option type="boolean" default="true" required="No">

Exécute le navigateur en mode headless (sans fenêtre visible). Définissez-le sur `false` pour voir le navigateur.

</Option>
### `windowWidth` {#windowwidth}

<Option type="number" default="1280" required="No">

-   **Plage :** `400` - `3840`

Largeur initiale de la fenêtre du navigateur en pixels.

</Option>
### `windowHeight` {#windowheight}

<Option type="number" default="800" required="No">

-   **Plage :** `400` - `2160`

Hauteur initiale de la fenêtre du navigateur en pixels.

</Option>
### `navigationUrl` {#navigationurl}

<Option type="string" required="No">

URL vers laquelle naviguer immédiatement après le démarrage du navigateur. Plus efficace que d'appeler `start_session` puis `navigate` séparément.

</Option>
### `attach` {#attach}

<Option type="boolean" default="false" required="No">

S'attacher à une instance Chrome existante au lieu d'en lancer une nouvelle. À utiliser après `launch_chrome` pour se connecter via CDP.

</Option>
### `attachConfig` {#attachconfig}

<Option type={`{ port?: number; host?: string }`} default={`{ port: 9222, host: "localhost" }`} required="No">

Configuration de connexion au débogage distant de Chrome. S'applique uniquement lorsque `attach: true`.

</Option>
## Options de session mobile {#mobile-session-options}

Options pour les sessions `platform: "ios"` ou `platform: "android"`.

### `deviceName` {#devicename}

<Option type="string" required="Yes (for mobile platforms)">

Nom de l'appareil, du simulateur ou de l'émulateur.

**Exemples :**
-   Simulateur iOS : `"iPhone 16"`, `"iPad Air (5th generation)"`
-   Émulateur Android : `"Pixel 7"`, `"Nexus 5X"`
-   Appareil réel : le nom de l'appareil tel qu'affiché dans votre système

</Option>
### `platformVersion` {#platformversion}

<Option type="string" required="No">

Version du système d'exploitation de l'appareil/simulateur/émulateur (par ex. `"18.0"` pour iOS, `"14"` pour Android).

</Option>
### `automationName` {#automationname}

<Option type={`"XCUITest" | "UiAutomator2"`} required="No">

Driver d'automatisation. Par défaut `XCUITest` pour iOS et `UiAutomator2` pour Android.

</Option>
### `udid` {#udid}

<Option type="string" required="No (Required for real iOS devices)">

Identifiant unique de l'appareil (Unique Device Identifier). Requis pour les appareils iOS réels (identifiant de 40 caractères).

**Trouver l'UDID :**
-   **iOS :** Connectez l'appareil, ouvrez le Finder, cliquez sur l'appareil → Numéro de série (cliquez pour afficher l'UDID)
-   **Android :** Exécutez `adb devices` dans le terminal

</Option>
### `appPath` {#apppath}

<Option type="string" required="No">

Chemin vers le fichier de l'application à installer et lancer.

**Formats pris en charge :**
-   Simulateur iOS : répertoire `.app`
-   Appareil iOS réel : fichier `.ipa`
-   Android : fichier `.apk`

Il faut soit fournir `appPath`, soit utiliser `noReset: true` pour se connecter à une application déjà en cours d'exécution.

</Option>
### `app` {#app}

<Option type="string" required="No">

URL de l'application chez le fournisseur cloud (`bs://...` pour BrowserStack, `storage:filename=` pour Sauce Labs, `lt://...` pour TestMu, app_url TestingBot, `cloud:<name>` pour Digital.ai) ou `customId`. Utilisé à la place de `appPath` pour les sessions mobiles dans le cloud.

</Option>
### `appWaitActivity` {#appwaitactivity}

<Option type="string" required="No (Android only)">

Activity à attendre au lancement de l'application. Si elle n'est pas spécifiée, l'activity principale/de lancement de l'application est utilisée.

**Exemple :** `"com.example.app.MainActivity"`

</Option>
### Options d'état de session {#session-state-options}

#### `noReset` {#noreset}

<Option type="boolean" required="No">

Préserve l'état de l'application entre les sessions. Lorsque `true` :
-   Les données de l'application sont préservées (état de connexion, préférences, etc.)
-   La session se **détache** au lieu de se fermer (l'application reste en cours d'exécution)
-   Peut être utilisé sans `appPath` pour se connecter à une application déjà en cours d'exécution

</Option>
#### `fullReset` {#fullreset}

<Option type="boolean" required="No">

Réinitialise complètement l'application avant la session :
-   iOS : désinstalle puis réinstalle l'application
-   Android : efface les données et le cache de l'application

Définissez `fullReset: false` avec `noReset: true` pour préserver complètement l'état de l'application.

</Option>
### Délai d'expiration de session {#session-timeout}

#### `newCommandTimeout` {#newcommandtimeout}

<Option type="number" default="300" required="No">

Durée (en secondes) pendant laquelle Appium attend une nouvelle commande avant de mettre fin à la session. Augmentez-la pour des sessions de débogage plus longues.

</Option>
### Gestion automatique {#automatic-handling}

#### `autoGrantPermissions` {#autograntpermissions}

<Option type="boolean" default="true" required="No">

Accorde automatiquement les permissions de l'application à l'installation/au lancement (caméra, microphone, localisation, etc.).

:::note Android uniquement
Cette option concerne principalement Android. Les permissions iOS doivent être gérées différemment en raison des restrictions du système.
:::

</Option>
#### `autoAcceptAlerts` {#autoacceptalerts}

<Option type="boolean" default="true" required="No">

Accepte automatiquement les alertes système (boîtes de dialogue) pendant l'automatisation (« Autoriser les notifications ? », etc.).

</Option>
#### `autoDismissAlerts` {#autodismissalerts}

<Option type="boolean" default="false" required="No">

Rejette les alertes système au lieu de les accepter. Prend le pas sur `autoAcceptAlerts` lorsque `true`.

</Option>
### Connexion au serveur Appium {#appium-server-connection}

Remplacez la connexion au serveur Appium pour chaque session à l'aide de `appiumConfig` :

```js
start_session({
  platform: "ios",
  deviceName: "iPhone 16",
  appPath: "/path/to/app.app",
  appiumConfig: { host: "192.168.1.100", port: 4724, path: "/wd/hub" }
})
```

#### `appiumConfig` {#appiumconfig}

<Option type={`{ host?: string; port?: number; path?: string; protocol?: string }`} required="No">

Connexion au serveur Appium. Utilise par défaut les variables d'environnement `APPIUM_*`, ou `{ host: "127.0.0.1", port: 4723, path: "/" }` lorsqu'elles ne sont pas définies.

</Option>
## Options de session Electron {#electron-session-options}

Options pour les sessions `platform: "electron"`. Electron s'exécute uniquement en local (`provider: "local"`), et le serveur gère son cycle de vie : les sessions Electron ne peuvent pas être attachées, et `close_session` ne peut pas les détacher.

Indiquez l'application à la session avec `electronRootDir`, ou avec des `capabilities` contenant `wdio:electronServiceOptions` avec `appBinaryPath` ou `appEntryPoint`.

### `electronRootDir` {#electronrootdir}

<Option type="string" required="Conditional">

Racine du projet utilisée pour découvrir la configuration Electron Builder ou Forge. Requis sauf si `capabilities` définit `wdio:electronServiceOptions` avec `appBinaryPath` ou `appEntryPoint`.

</Option>
### `electronDeeplinkScheme` {#electrondeeplinkscheme}

<Option type="string" required="No">

Schéma d'URI sans les deux-points (par exemple `myapp`) utilisé par `trigger_electron_deeplink`. Stocké en minuscules.

</Option>
## Options des fournisseurs cloud {#cloud-provider-options}

### Identifiants {#credentials}

Chaque fournisseur cloud nécessite ses propres variables d'environnement :

| Fournisseur  | Variable du nom d'utilisateur | Variable de la clé d'accès |
| ------------ | ----------------------------- | -------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`       | `BROWSERSTACK_ACCESS_KEY`  |
| Sauce Labs   | `SAUCE_USERNAME`              | `SAUCE_ACCESS_KEY`         |
| TestMu       | `TESTMU_USERNAME`             | `TESTMU_ACCESS_KEY`        |
| TestingBot   | `TESTINGBOT_KEY`              | `TESTINGBOT_SECRET`        |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (hôte)  | `DIGITALAI_ACCESS_KEY`     |

Définissez-les avant de démarrer le serveur MCP.

### `region` {#region}

<Option type={`"us-west-1" | "eu-central-1" | "apac-southeast-1"`} default={`"eu-central-1"`} required="No">

Région du centre de données Sauce Labs. Ignorée pour les autres fournisseurs.

</Option>
### `tunnel` {#tunnel}

<Option type={`boolean | "external"`} default="false" required="No">

Active le routage par tunnel local pour les sessions chez un fournisseur cloud (accès à localhost, aux environnements de staging, aux services internes). Seuls BrowserStack, Sauce Labs, TestMu et TestingBot démarrent des tunnels ; Digital.ai ne prend pas en charge les tunnels, l'option n'a donc aucun effet dans ce cas.

-   `true` — Démarre automatiquement le tunnel avant la session et l'arrête à la fermeture
-   `"external"` — Le tunnel est déjà en cours d'exécution en externe ; définit uniquement les options appropriées au fournisseur

Avant d'utiliser `true`, consultez la ressource local-binary du fournisseur (`wdio://browserstack/local-binary`, `wdio://saucelabs/local-binary`, `wdio://testmu/local-binary` ou `wdio://testingbot/local-binary`) pour les instructions d'installation propres à votre système d'exploitation et à votre architecture.

</Option>
### `tunnelName` {#tunnelname}

<Option type="string" required="No">

Nom d'identification du tunnel. Requis lorsque `tunnel: "external"` afin de correspondre au tunnel en cours d'exécution. Lorsque `tunnel: true`, un nom unique est généré automatiquement s'il n'est pas fourni.

</Option>
### `reporting` {#reporting}

<Option type={`{ project?: string; build?: string; session?: string }`} required="No">

Libellés de session visibles dans le tableau de bord du fournisseur cloud. Fonctionne de manière identique sur BrowserStack, Sauce Labs, TestMu et TestingBot. Digital.ai utilise le libellé de session, ou le libellé de projet si aucun n'est défini, comme nom de test ; `build` n'est pas envoyé.

</Option>
### `trace` {#trace}

<Option type="boolean" default="false" required="No">

Active l'enregistrement de traces. Lorsque la session se ferme, ou qu'un `start_session` ultérieur la remplace, le serveur écrit un zip compatible Playwright dans `.trace/` du répertoire de travail, nommé `<timestamp>-<id8>.zip`. `<timestamp>` est l'heure ISO où `:` et `.` sont remplacés par `-`, et `<id8>` correspond aux huit premiers caractères de l'ID de session. Voir [Visualiser les traces](#viewing-traces).

</Option>
## Options de détection d'éléments {#element-detection-options}

Options pour l'outil `get_elements`.

### `inViewportOnly` {#inviewportonly}

<Option type="boolean" default="false" required="No">

Renvoie uniquement les éléments visibles dans le viewport actuel. Définissez-le sur `true` pour réduire les résultats sur les pages longues.

</Option>
### `includeContainers` {#includecontainers}

<Option type="boolean" default="false" required="No">

Inclut les éléments conteneurs/de mise en page dans les résultats :

**Conteneurs Android :** `ViewGroup`, `FrameLayout`, `LinearLayout`, `RelativeLayout`, `ConstraintLayout`, `ScrollView`, `RecyclerView`

**Conteneurs iOS :** `View`, `StackView`, `CollectionView`, `ScrollView`, `TableView`

</Option>
### `includeBounds` {#includebounds}

<Option type="boolean" default="false" required="No">

Inclut les coordonnées de la boîte englobante de l'élément (x, y, largeur, hauteur) dans la réponse.

</Option>
### Pagination {#pagination}

#### `limit` {#limit}

<Option type="number" default="0 (unlimited)" required="No">

Nombre maximal d'éléments à renvoyer.

</Option>
#### `offset` {#offset}

<Option type="number" default="0" required="No">

Nombre d'éléments à ignorer avant de renvoyer les résultats.

**Exemple :** obtenir les éléments 21 à 40 :
```text
Get elements with limit 20 and offset 20
```

</Option>
## Options de l'arbre d'accessibilité {#accessibility-tree-options}

Options pour l'outil `get_accessibility_tree`, qui n'est listé que pour les sessions Electron. Les navigateurs utilisent `snapshot`.

### `limit` {#limit-1}

<Option type="number" default="0 (unlimited)" required="No">

Nombre maximal de nœuds à renvoyer.

</Option>
### `offset` {#offset-1}

<Option type="number" default="0" required="No">

Nombre de nœuds à ignorer pour la pagination.

</Option>
### `roles` {#roles}

<Option type="string[]" default="All roles" required="No">

Filtre sur des rôles d'accessibilité spécifiques.

**Rôles courants :** `button`, `link`, `textbox`, `checkbox`, `radio`, `heading`, `img`, `listitem`

**Exemple :** obtenir uniquement les boutons et les liens :
```text
Get accessibility tree filtered to button and link roles
```

</Option>
## Capture d'écran {#screenshot}

L'outil `get_screenshot` ne prend aucun paramètre. Les captures d'écran sont traitées automatiquement :

| Optimisation         | Valeur   | Description                                                      |
| -------------------- | -------- | ---------------------------------------------------------------- |
| Dimension maximale   | 2000px   | Les images de plus de 2000px sont réduites                       |
| Taille max. fichier  | 1MB      | Les images sont compressées pour rester sous 1MB                 |
| Format               | PNG/JPEG | PNG avec compression maximale ; JPEG si nécessaire pour la taille |

## Visualiser les traces {#viewing-traces}

`wdio-show-trace` est un exécutable (bin) du paquet `@wdio/mcp`. Il sert un zip de trace sur un port local et l'ouvre dans le visualiseur de traces sur [player.vibium.dev](https://player.vibium.dev).

```sh
# Zip le plus récent dans ./.trace
npx -p @wdio/mcp wdio-show-trace

# Un zip spécifique
npx -p @wdio/mcp wdio-show-trace path/to/trace.zip
```

Sans chemin, il ouvre le `.zip` le plus récent de `./.trace` selon la date de modification. Appuyez sur Ctrl+C pour arrêter le serveur.

## Comportement des sessions {#session-behavior}

### Types de session {#session-types}

| Type       | Description                  | Détachement automatique                     |
| ---------- | ---------------------------- | ------------------------------------------- |
| `browser`  | Session navigateur           | Non                                         |
| `electron` | Session d'application Electron | Non                                       |
| `ios`      | Session d'application iOS    | Oui (si `noReset: true` ou pas d'`appPath`) |
| `android`  | Session d'application Android | Oui (si `noReset: true` ou pas d'`appPath`) |

### Sessions nommées {#named-sessions}

Le serveur peut exécuter plusieurs sessions simultanément. Chaque session possède un ID de session et peut également avoir un nom.

-   Donnez un `name` à une session dans `start_session` ou `attach_session`. Les noms doivent être uniques parmi les sessions actives.
-   `onExisting: "close"` (par défaut) remplace la session active. `onExisting: "keep"` laisse les sessions existantes en cours d'exécution. Une session conservée ne devient pas la session par défaut lorsqu'il en existe déjà une ; ciblez-la donc par son nom.
-   Passez `session` (un nom ou un ID de session) à n'importe quel outil pour cibler cette session. Sans ce paramètre, l'outil agit sur la session par défaut.
-   Les résultats d'un appel ciblé, ou de tout appel effectué lorsque plusieurs sessions sont actives, commencent par `[session: <name> (<id8>)]`. Les sessions sans nom affichent `[session: <id8>]`.
-   Un outil qui ne s'applique pas à la plateforme d'une session renvoie une erreur pour cette session.
-   Les noms ne persistent que pendant l'exécution du processus serveur.

```js
start_session({ name: "shop", platform: "browser", browser: "chrome", navigationUrl: "https://example.com" })
start_session({ name: "admin", onExisting: "keep", platform: "browser", browser: "firefox" })
snapshot({ session: "admin" })
```

### Détacher ou fermer {#detach-vs-close}

| Action               | `detach: false` (Fermer)                 | `detach: true` (Détacher)                              |
| -------------------- | ---------------------------------------- | ------------------------------------------------------ |
| Navigateur           | Ferme complètement le navigateur         | Laisse le navigateur ouvert, déconnecte WebDriver      |
| Application mobile   | Termine l'application                    | Laisse l'application en cours d'exécution dans son état actuel |
| Cas d'usage          | Repartir de zéro pour la session suivante | Préserver l'état, inspection manuelle                 |

## Considérations de performance {#performance-considerations}

### Automatisation du navigateur {#browser-automation}

-   Le **mode headless** est plus rapide mais n'affiche pas les éléments visuels
-   Des **tailles de fenêtre plus petites** réduisent le temps de capture d'écran
-   La **détection d'éléments** est optimisée avec une seule exécution de script
-   L'**optimisation des captures d'écran** maintient les images sous 1MB pour un traitement efficace

### Automatisation mobile {#mobile-automation}

-   L'**analyse du source XML de la page** n'utilise que 2 appels HTTP (contre plus de 600 pour les requêtes d'éléments traditionnelles)
-   Les **sélecteurs Accessibility ID** sont les plus rapides et les plus fiables
-   Les **sélecteurs XPath** sont les plus lents ; à n'utiliser qu'en dernier recours
-   La **pagination** (`limit` et `offset`) réduit la consommation de tokens pour les écrans comportant de nombreux éléments

### Conseils sur la consommation de tokens {#token-usage-tips}

| Paramètre                  | Impact                                                          |
| -------------------------- | --------------------------------------------------------------- |
| `inViewportOnly: true`     | Filtre les éléments hors écran, réduisant la taille de la réponse |
| `includeContainers: false` | Exclut les éléments de mise en page (ViewGroup, etc.)           |
| `includeBounds: false`     | Omet les données x/y/largeur/hauteur                            |
| `limit` avec pagination    | Traite les éléments par lots plutôt que tous en même temps      |

## Configuration du serveur Appium {#appium-server-setup}

Avant d'utiliser l'automatisation mobile, assurez-vous qu'Appium est correctement configuré.

### Configuration de base {#basic-setup}

```sh
# Installer Appium globalement
npm install -g appium

# Installer les drivers
appium driver install xcuitest    # iOS
appium driver install uiautomator2  # Android

# Démarrer le serveur
appium
```

### Configuration personnalisée du serveur {#custom-server-configuration}

```sh
# Démarrer avec un hôte et un port personnalisés
appium --address 0.0.0.0 --port 4724

# Démarrer avec la journalisation
appium --log-level debug

# Démarrer avec un chemin de base spécifique
appium --base-path /wd/hub
```

### Vérifier l'installation {#verify-installation}

```sh
# Vérifier les drivers installés
appium driver list --installed

# Vérifier la version d'Appium
appium --version

# Tester la connexion
curl http://localhost:4723/status
```

## Dépannage de la configuration {#troubleshooting-configuration}

### Le serveur MCP ne démarre pas {#mcp-server-not-starting}

1. Vérifiez que npm/npx est installé : `npm --version`
2. Essayez de le lancer manuellement : `npx @wdio/mcp`
3. Consultez les logs de votre harness pour détecter d'éventuelles erreurs

### Problèmes de connexion à Appium {#appium-connection-issues}

1. Vérifiez qu'Appium est en cours d'exécution : `curl http://localhost:4723/status`
2. Vérifiez que `appiumConfig` dans `start_session` correspond aux paramètres du serveur Appium
3. Assurez-vous que le pare-feu autorise les connexions sur le port Appium

### La session ne démarre pas {#session-wont-start}

1. **Navigateur :** assurez-vous que le navigateur cible est installé
2. **iOS :** vérifiez que Xcode et les simulateurs sont disponibles
3. **Android :** vérifiez `ANDROID_HOME` et que l'émulateur est en cours d'exécution
4. Consultez les logs du serveur Appium pour obtenir des messages d'erreur détaillés

### Expiration des sessions {#session-timeouts}

Si les sessions expirent pendant le débogage :
1. Augmentez `newCommandTimeout` lors du démarrage de la session
2. Utilisez `noReset: true` pour préserver l'état entre les sessions
3. Utilisez `detach: true` lors de la fermeture pour laisser l'application en cours d'exécution