---
id: mcp
title: MCP (Model Context Protocol)
description: "Permettez aux assistants IA d'automatiser les navigateurs et les applications mobiles grâce au serveur MCP de WebdriverIO, y compris l'installation, l'utilisation avec Claude et les outils disponibles."
---

## Que peut-il faire ? {#what-can-it-do}

WebdriverIO MCP est un **serveur Model Context Protocol (MCP)** qui permet aux assistants IA d'automatiser et d'interagir avec les navigateurs web et les applications mobiles.

### Pourquoi WebdriverIO MCP ? {#why-webdriverio-mcp}

-   **Priorité au mobile** : contrairement aux serveurs MCP limités aux navigateurs, WebdriverIO MCP prend en charge l'automatisation des applications natives iOS et Android via Appium
-   **Sélecteurs multiplateformes** : la détection intelligente des éléments génère automatiquement plusieurs stratégies de localisation (accessibility ID, XPath, UiAutomator, prédicats iOS)
-   **Écosystème WebdriverIO** : construit sur le framework éprouvé WebdriverIO et son riche écosystème de services et de reporters

Il fournit une interface unifiée pour :

-   🖥️ **Navigateurs de bureau** (Chrome, Firefox, Edge, Safari, avec ou sans interface graphique)
-   **Applications Electron** (automatisation du renderer, scripts du processus principal et deeplinks)
-   📱 **Applications mobiles natives** (simulateurs iOS / émulateurs Android / appareils réels via Appium)
-   📳 **Applications mobiles hybrides** (basculement de contexte natif + WebView via Appium)
-   ☁️ **Appareils dans le cloud** (clouds d'appareils réels et de navigateurs BrowserStack, Sauce Labs, TestMu, TestingBot et Digital.ai)

grâce au package [`@wdio/mcp`](https://www.npmjs.com/package/@wdio/mcp).

Cela permet aux assistants IA de :

-   **Lancer et contrôler des navigateurs** avec des dimensions configurables, un mode headless et une navigation initiale optionnelle
-   **Naviguer sur des sites web** et interagir avec les éléments (cliquer, saisir du texte, faire défiler)
-   **Analyser le contenu des pages** via l'arbre d'accessibilité et la détection des éléments visibles avec prise en charge de la pagination
-   **Prendre des captures d'écran** automatiquement optimisées (redimensionnées, compressées à 1 Mo maximum)
-   **Gérer les cookies** pour la gestion des sessions
-   **Contrôler des appareils mobiles**, y compris les gestes (appui, balayage, glisser-déposer)
-   **Changer de contexte** dans les applications hybrides entre natif et webview
-   **Exécuter des scripts** - JavaScript dans les navigateurs, commandes mobiles Appium sur les appareils
-   **Gérer les fonctionnalités de l'appareil** comme la rotation, le clavier, la géolocalisation
-   et bien plus encore, consultez les options [Outils](./mcp/tools) et [Configuration](./mcp/configuration)

:::info

REMARQUE pour les applications mobiles
L'automatisation mobile nécessite un serveur Appium en cours d'exécution avec les pilotes appropriés installés. Consultez les [Prérequis](#prerequisites) pour les instructions de configuration.

:::

## Installation {#installation}

La façon la plus simple d'utiliser `@wdio/mcp` est via npx, sans aucune installation locale :

```sh
npx @wdio/mcp
```

Ou installez-le globalement :

```sh
npm install -g @wdio/mcp
```

## Utilisation avec Claude {#usage-with-claude}

Pour utiliser WebdriverIO MCP avec Claude, modifiez le fichier de configuration :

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

Après avoir ajouté la configuration, redémarrez votre environnement. Les outils WebdriverIO MCP seront disponibles pour les tâches d'automatisation de navigateurs et d'applications mobiles.

### Utilisation avec Claude Code {#usage-with-claude-code}

Claude Code détecte automatiquement les serveurs MCP. Vous pouvez le configurer dans le fichier `.claude/settings.json` ou `.mcp.json` de votre projet.

Ou ajoutez-le globalement à .claude.json en exécutant :
```bash
claude mcp add --transport stdio wdio-mcp -- npx -y @wdio/mcp
```
Vérifiez-le en exécutant la commande `/mcp` dans Claude Code.

## Exemples de démarrage rapide {#quick-start-examples}

### Automatisation de navigateur {#browser-automation}

Demandez à Claude d'automatiser des tâches dans le navigateur :

```
"Open Chrome and navigate to https://webdriver.io"
"Click the 'Get Started' button"
"Take a screenshot of the page"
"Find all visible links on the page"
```

### Automatisation d'applications mobiles {#mobile-app-automation}

Demandez à Claude d'automatiser des applications mobiles :

```
"Start my iOS app on the iPhone 15 simulator"
"Tap the login button"
"Swipe up to scroll down"
"Take a screenshot of the current screen"
```

## Fonctionnalités {#capabilities}

### Automatisation de navigateur {#browser-automation-1}

| Fonctionnalité | Description |
|---------|-------------|
| **Gestion des sessions** | Lancer Chrome, Firefox, Edge ou Safari en mode avec interface/headless avec des dimensions personnalisées ; s'attacher à une instance Chrome existante via CDP |
| **Navigation** | Naviguer vers des URL ; gérer plusieurs onglets |
| **Interaction avec les éléments** | Cliquer sur des éléments, saisir du texte, trouver des éléments à l'aide de différents sélecteurs |
| **Analyse de page** | Obtenir les éléments interactifs (avec pagination), l'arbre d'accessibilité (avec filtrage par rôle) |
| **Captures d'écran** | Capturer des écrans (optimisées automatiquement à 1 Mo maximum) |
| **Défilement** | Faire défiler vers le haut/bas d'un nombre de pixels configurable |
| **Gestion des cookies** | Obtenir, définir et supprimer des cookies |
| **Émulation d'appareils** | Émuler des viewports mobile/tablette dans le navigateur (BiDi requis) |
| **Exécution de scripts** | Exécuter du JavaScript personnalisé dans le contexte du navigateur |

### Automatisation Electron {#electron-automation}

| Fonctionnalité | Description |
|---------|-------------|
| **Gestion des sessions** | Démarrer une application Electron avec `platform: "electron"` ; le schéma de deeplink et la racine du projet sont définis au démarrage |
| **Automatisation du renderer** | Automatiser l'interface du renderer de l'application |
| **Scripts du processus principal** | Exécuter du JavaScript avec accès aux API Electron dans le processus principal |
| **Deeplinks** | Déclencher des deeplinks via l'application en cours d'exécution |
| **Mocking** | Simuler des fonctions de l'API Electron (nécessite `enable_tools` pour le groupe `mocks`) |

### Automatisation d'applications mobiles (iOS/Android) {#mobile-app-automation-iosandroid}

| Fonctionnalité | Description |
|---------|-------------|
| **Gestion des sessions** | Lancer des applications sur des simulateurs, émulateurs ou appareils réels |
| **Gestes tactiles** | Appui (élément ou coordonnées), balayage, glisser-déposer |
| **Détection des éléments** | Détection intelligente des éléments avec plusieurs stratégies de localisation et pagination |
| **Cycle de vie de l'application** | Obtenir l'état de l'application (premier plan, arrière-plan, non lancée, non installée) |
| **Changement de contexte** | Basculer entre les contextes natif et webview dans les applications hybrides |
| **Contrôle de l'appareil** | Rotation de l'appareil, contrôle du clavier, remplacement de la position GPS |
| **Autorisations** | Gestion automatique des autorisations et des alertes |
| **Exécution de scripts** | Exécuter des commandes mobiles Appium (pressKey, deepLink, shell, etc.) |

### Fournisseurs cloud {#cloud-providers}

| Fonctionnalité | Description |
|---------|-------------|
| **Sessions navigateur** | Exécuter des sessions navigateur sur BrowserStack, Sauce Labs, TestMu, TestingBot ou Digital.ai (Windows, macOS, Linux) |
| **Sessions mobiles** | Exécuter des sessions d'application sur des appareils réels via BrowserStack, Sauce Labs, TestMu, TestingBot ou Digital.ai |
| **Gestion des applications** | Téléverser des fichiers `.apk`/`.ipa` ; lister les applications précédemment téléversées chez les cinq fournisseurs |
| **Tunnel local** | Gérer automatiquement les binaires de tunnel propres à chaque fournisseur pour accéder à localhost |
| **Rapports** | Étiqueter les sessions avec des libellés de projet/build/session (fonctionne de la même manière chez tous les fournisseurs) |

## Prérequis {#prerequisites}

### Automatisation de navigateur {#browser-automation-2}

-   **Chrome, Firefox, Edge ou Safari** doit être installé
-   WebdriverIO gère automatiquement les pilotes

### Automatisation mobile {#mobile-automation}

#### iOS {#ios}

1. **Installez Xcode** depuis le Mac App Store
2. **Installez les outils en ligne de commande Xcode** :
   ```sh
   xcode-select --install
   ```
3. **Installez Appium** :
   ```sh
   npm install -g appium
   ```
4. **Installez le pilote XCUITest** :
   ```sh
   appium driver install xcuitest
   ```
5. **Démarrez le serveur Appium** :
   ```sh
   appium
   ```
6. **Pour les simulateurs** : ouvrez Xcode → Window → Devices and Simulators pour créer/gérer des simulateurs
7. **Pour les appareils réels** : vous aurez besoin de l'UDID de l'appareil (identifiant unique de 40 caractères)

#### Android {#android}

1. **Installez Android Studio** et configurez le SDK Android
2. **Définissez les variables d'environnement** :
   ```sh
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   ```
3. **Installez Appium** :
   ```sh
   npm install -g appium
   ```
4. **Installez le pilote UiAutomator2** :
   ```sh
   appium driver install uiautomator2
   ```
5. **Démarrez le serveur Appium** :
   ```sh
   appium
   ```
6. **Créez un émulateur** via Android Studio → Virtual Device Manager
7. **Démarrez l'émulateur** avant d'exécuter les tests

## Architecture {#architecture}

### Fonctionnement {#how-it-works}

WebdriverIO MCP sert de passerelle entre les assistants IA et l'automatisation de navigateurs/mobiles :

```
┌─────────────────┐     MCP Protocol      ┌─────────────────┐
│  Claude Desktop │ ◄──────────────────►  │    @wdio/mcp    │
│  or Claude Code │   (stdio or HTTP)     │     Server      │
└─────────────────┘                       └────────┬────────┘
                                                   │
                                             WebDriverIO API
                                                   │
                    ┌──────────────────────────────┼──────────────────────────────┐
                    │                              │                              │
            ┌───────▼───────┐             ┌───────▼───────┐             ┌───────▼───────┐
            │    Browser    │             │    Appium     │             │   Cloud        │
            │ (local/CDP)   │             │  (iOS/Android)│             │   Providers    │
            └───────────────┘             └───────────────┘             └───────────────┘
```

### Gestion des sessions {#session-management}

-   **Sessions multiples nommées** : donnez un `name` à une session dans `start_session` ou `attach_session`, et elle s'exécute en parallèle des autres lorsqu'elle est démarrée avec `onExisting: "keep"`. Sans `keep`, une nouvelle session remplace la session active
-   **Ciblage** : tous les outils, à l'exception de ceux sans session (`start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs`, `enable_tools`), acceptent un argument `session` contenant un nom ou un ID de session. Sans cet argument, l'outil utilise la session par défaut. Les résultats sont préfixés par `[session: name (id8)]` lorsqu'une cible est transmise ou que plusieurs sessions sont actives
-   **L'état de la session** est conservé globalement entre les appels d'outils
-   **Détachement automatique** : les sessions dont l'état est préservé (`noReset: true`) se détachent automatiquement à la fermeture

### Détection des éléments {#element-detection}

#### Navigateur (Web) {#browser-web}

-   Utilise un script de navigateur optimisé pour trouver tous les éléments visibles et interactifs
-   Renvoie les éléments avec leurs sélecteurs CSS, ID, classes et informations ARIA
-   Prend en charge le filtrage par viewport et la pagination

#### Mobile (applications natives) {#mobile-native-apps}

-   Utilise une analyse efficace de la source XML de la page (2 appels HTTP contre plus de 600 pour les requêtes traditionnelles)
-   Classification des éléments propre à chaque plateforme pour Android et iOS
-   Génère plusieurs stratégies de localisation par élément :
    -   Accessibility ID (multiplateforme, le plus stable)
    -   Resource ID / attribut Name
    -   Correspondance par texte / libellé
    -   XPath (complet et simplifié)
    -   UiAutomator (Android) / Prédicats (iOS)

## Syntaxe des sélecteurs {#selector-syntax}

Le serveur MCP prend en charge plusieurs stratégies de sélection. Consultez [Sélecteurs](./mcp/selectors) pour une documentation détaillée.

### Web (CSS/XPath) {#web-cssxpath}

```
# Sélecteurs CSS
button.my-class
#element-id
[data-testid="login"]

# XPath
//button[@class='submit']
//a[contains(text(), 'Click')]

# Sélecteurs de texte (spécifiques à WebdriverIO)
button=Exact Button Text
a*=Partial Link Text
```

### Mobile (multiplateforme) {#mobile-cross-platform}

```
# Accessibility ID (recommandé - fonctionne sur iOS et Android)
~loginButton

# Android UiAutomator
android=new UiSelector().text("Login")

# Chaîne de prédicat iOS
-ios predicate string:label == "Login"

# Chaîne de classes iOS
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# XPath (fonctionne sur les deux plateformes)
//android.widget.Button[@text="Login"]
//XCUIElementTypeButton[@label="Login"]
```

## Outils disponibles {#available-tools}

Le serveur MCP fournit 42 outils pour l'automatisation de navigateurs, d'Electron et d'applications mobiles. Consultez [Outils](./mcp/tools) pour la référence complète, y compris les outils masqués jusqu'à ce qu'un groupe soit activé avec `enable_tools` (voir [Visibilité des outils](./mcp/tools#tool-visibility)).

### Flux de travail recommandé {#recommended-workflow}

1. Prenez un `snapshot` pour lire la page. Ses refs, comme `e12`, sont ce que les autres outils acceptent comme sélecteurs.
2. Agissez sur ces refs avec `click_element`, `set_value` ou `select_option`.
3. Pour plusieurs étapes consécutives, comme remplir un formulaire puis le soumettre, envoyez un seul appel `perform_actions` plutôt qu'un appel par étape.

Les refs du dernier résultat restent valides jusqu'à ce que la page change. Ensuite, prenez un nouveau snapshot.

| Outil | Plateforme | Description |
|------|----------|-------------|
| `start_session` | all | Démarrer une session navigateur, Electron ou mobile (locale ou chez un fournisseur cloud) |
| `attach_session` | all | S'attacher à une session WebDriver ou Appium existante par ID ou par nom (groupe `attach`) |
| `close_session` | all | Fermer une session ou s'en détacher |
| `launch_chrome` | browser | Ouvrir Chrome avec le débogage à distance pour l'attachement CDP (groupe `attach`) |
| `navigate` | browser | Charger une URL dans l'onglet actuel |
| `get_tabs` | browser | Lister tous les onglets ouverts |
| `switch_tab` | browser | Activer un onglet par handle ou par index |
| `switch_frame` | browser | Basculer dans une iframe par sélecteur, ou revenir au niveau supérieur |
| `scroll` | browser | Faire défiler la page vers le haut ou vers le bas |
| `click_element` | all | Cliquer sur un élément (ref ou sélecteur) |
| `set_value` | all | Remplacer le texte d'un champ de saisie (ref ou sélecteur) |
| `select_option` | browser | Sélectionner une option d'un `<select>` par son texte |
| `press_key` | browser | Appuyer sur une touche ou une combinaison dans l'élément ayant le focus |
| `perform_actions` | all | Exécuter plusieurs étapes click, fill, select, check, uncheck ou press en un seul appel |
| `snapshot` | all | Arbre d'accessibilité avec refs pour la page ou l'écran de l'application |
| `get_elements` | ios, android, electron | Obtenir les éléments interactifs (avec filtrage + pagination) (groupe `elements`) |
| `get_accessibility_tree` | electron | Obtenir l'arbre d'accessibilité (avec filtrage par rôle) |
| `get_screenshot` | all | Capturer l'écran (optimisé automatiquement) |
| `get_cookies` | browser | Obtenir tous les cookies ou un cookie spécifique (groupe `cookies`) |
| `set_cookie` | browser | Définir un cookie du navigateur (groupe `cookies`) |
| `delete_cookies` | browser | Supprimer tous les cookies ou un seul (groupe `cookies`) |
| `emulate_device` | browser | Émuler le viewport d'un appareil mobile/tablette (groupe `device`) |
| `set_geolocation` | all | Remplacer les coordonnées GPS de l'appareil (groupe `device`) |
| `execute_script` | all | Exécuter du JavaScript (navigateur) ou des commandes Appium (mobile) |
| `execute_electron_script` | electron | Exécuter du JavaScript dans le processus principal Electron |
| `trigger_electron_deeplink` | electron | Déclencher un deeplink via l'application Electron en cours d'exécution |
| `mock` | all | Simuler des requêtes du navigateur ou des API Electron (groupe `mocks`) |
| `get_mock_calls` | all | Lire les appels enregistrés d'un mock (groupe `mocks`) |
| `manage_mock` | all | Effacer, réinitialiser ou restaurer un mock (groupe `mocks`) |
| `open_web_extension` | browser | Installer une extension web et ouvrir l'une de ses pages (groupe `extensions`) |
| `query_docs` | all | Rechercher dans la documentation WebdriverIO par mot-clé |
| `tap_element` | mobile | Appuyer sur un élément ou des coordonnées à l'écran |
| `swipe` | mobile | Geste de balayage dans une direction |
| `drag_and_drop` | mobile | Glisser entre des éléments ou des coordonnées |
| `get_contexts` | mobile | Lister les contextes natif/webview disponibles |
| `switch_context` | mobile | Basculer entre les contextes natif et webview |
| `rotate_device` | mobile | Passer en mode portrait ou paysage |
| `hide_keyboard` | mobile | Masquer le clavier logiciel |
| `get_app_state` | mobile | Obtenir l'état du cycle de vie de l'application |
| `list_apps` | cloud | Lister les applications téléversées (BrowserStack, Sauce Labs, TestMu, TestingBot, Digital.ai) (groupe `cloud-apps`) |
| `upload_app` | cloud | Téléverser un `.apk`/`.ipa` chez un fournisseur cloud (groupe `cloud-apps`) |
| `enable_tools` | all | Afficher les outils masqués d'un ou plusieurs groupes |

## Ressources MCP {#mcp-resources}

En plus des outils, le serveur expose l'état des sessions en temps réel sous forme de ressources MCP. Consultez [Ressources](./mcp/resources) pour la référence complète.

| URI de ressource | Description |
|-------------|-------------|
| `wdio://sessions` | Index de toutes les sessions |
| `wdio://session/current/elements` | Éléments interactifs (à privilégier par rapport aux captures d'écran) |
| `wdio://session/current/screenshot` | Capture d'écran en base64 |
| `wdio://session/current/accessibility` | Arbre d'accessibilité |
| `wdio://session/current/cookies` | Cookies du navigateur |
| `wdio://session/current/tabs` | Onglets ouverts du navigateur |
| `wdio://session/current/contexts` | Contextes mobiles disponibles |
| `wdio://session/current/context` | Contexte mobile actif |
| `wdio://session/current/app-state/{bundleId}` | État du cycle de vie de l'application mobile |
| `wdio://session/current/geolocation` | Remplacement GPS actuel |
| `wdio://session/current/logs` | Journaux de session (console du navigateur, logcat, crashlog) |
| `wdio://session/current/capabilities` | Capabilities WebDriver brutes |
| `wdio://session/current/code` | Code JS WebdriverIO généré |
| `wdio://session/current/steps` | Journal des étapes de la session |
| `wdio://session/{sessionId}/code` | Code JS généré pour une session passée |
| `wdio://session/{sessionId}/steps` | Étapes d'une session passée |
| `wdio://browserstack/local-binary` | Instructions de configuration de BrowserStack Local |
| `wdio://saucelabs/local-binary` | Instructions de configuration de Sauce Connect Proxy |
| `wdio://testmu/local-binary` | Instructions de configuration de TestMu Tunnel |
| `wdio://testingbot/local-binary` | Instructions de configuration de TestingBot Tunnel |

## Gestion automatique {#automatic-handling}

### Autorisations {#permissions}

Par défaut, le serveur MCP accorde automatiquement les autorisations aux applications (`autoGrantPermissions: true`), ce qui évite d'avoir à gérer manuellement les boîtes de dialogue d'autorisation pendant l'automatisation.

### Alertes système {#system-alerts}

Les alertes système (comme « Autoriser les notifications ? ») sont acceptées automatiquement par défaut (`autoAcceptAlerts: true`). Il est possible de les configurer pour qu'elles soient plutôt rejetées avec `autoDismissAlerts: true`.

## Transport {#transport}

Par défaut, le serveur fonctionne via **stdio** (lancé comme sous-processus par le client IA). Pour les clients qui ne prennent pas en charge le MCP basé sur des sous-processus (llama.cpp, mode sécurisé de Codex), utilisez le **transport HTTP** :

```bash
npx @wdio/mcp --http --port 3000
```

Consultez [Transport](./mcp/transport) pour toutes les options, y compris `--allowedHosts` et `--allowedOrigins`.

## Optimisation des performances {#performance-optimization}

Le serveur MCP est optimisé pour une communication efficace avec les assistants IA :

-   **Format TOON** : utilise la Token-Oriented Object Notation pour minimiser l'utilisation de tokens
-   **Analyse XML** : la détection des éléments mobiles utilise 2 appels HTTP (contre plus de 600 traditionnellement)
-   **Compression des captures d'écran** : images compressées automatiquement à 1 Mo maximum
-   **Filtrage par viewport** : seuls les éléments visibles sont renvoyés par défaut
-   **Pagination** : les grandes listes d'éléments peuvent être paginées pour réduire la taille des réponses

## Gestion des erreurs {#error-handling}

Tous les outils sont conçus avec une gestion robuste des erreurs :

-   Les erreurs sont renvoyées sous forme de contenu textuel (jamais levées), ce qui préserve la stabilité du protocole MCP
-   Des messages d'erreur descriptifs aident à diagnostiquer les problèmes
-   L'état de la session est conservé même lorsque des opérations individuelles échouent

## Cas d'utilisation {#use-cases}

### Assurance qualité {#quality-assurance}

-   Exécution de cas de test assistée par l'IA
-   Tests de régression visuelle avec captures d'écran
-   Audit d'accessibilité via l'analyse de l'arbre d'accessibilité

### Web scraping et extraction de données {#web-scraping--data-extraction}

-   Naviguer dans des parcours complexes sur plusieurs pages
-   Extraire des données structurées à partir de contenu dynamique
-   Gérer l'authentification et les sessions

### Tests d'applications mobiles {#mobile-app-testing}

-   Automatisation des tests multiplateforme (iOS + Android)
-   Validation des parcours d'onboarding
-   Tests des deep links et de la navigation

### Tests d'intégration {#integration-testing}

-   Tests de workflows de bout en bout
-   Vérification de l'intégration API + UI
-   Contrôles de cohérence multiplateforme

## Dépannage {#troubleshooting}

### Le navigateur ne démarre pas {#browser-wont-start}

-   Assurez-vous que le navigateur cible est installé
-   Vérifiez qu'aucun autre processus n'utilise le port de débogage par défaut (9222)
-   Essayez le mode headless en cas de problèmes d'affichage

### Échec de la connexion à Appium {#appium-connection-failed}

-   Vérifiez que le serveur Appium est en cours d'exécution (`appium`)
-   Vérifiez l'hôte et le port Appium dans `appiumConfig`
-   Assurez-vous que le pilote approprié est installé (`appium driver list`)

### Problèmes avec le simulateur iOS {#ios-simulator-issues}

-   Assurez-vous que Xcode est installé et à jour
-   Vérifiez que des simulateurs sont disponibles (`xcrun simctl list devices`)
-   Pour les appareils réels, vérifiez que l'UDID est correct

### Problèmes avec l'émulateur Android {#android-emulator-issues}

-   Assurez-vous que le SDK Android est correctement configuré
-   Vérifiez que l'émulateur est en cours d'exécution (`adb devices`)
-   Vérifiez que la variable d'environnement `ANDROID_HOME` est définie

## Ressources {#resources}

-   [Référence des outils](./mcp/tools) - Liste complète des outils disponibles
-   [Référence des ressources](./mcp/resources) - Ressources MCP pour l'état des sessions en temps réel
-   [Guide des sélecteurs](./mcp/selectors) - Documentation de la syntaxe des sélecteurs
-   [Configuration](./mcp/configuration) - Options de configuration
-   [Transport](./mcp/transport) - Configuration du transport HTTP
-   [Fournisseurs cloud](./mcp/cloud-providers) - Intégration cloud avec BrowserStack, Sauce Labs, TestMu et TestingBot
-   [FAQ](./mcp/faq) - Questions fréquentes
-   [Dépôt GitHub](https://github.com/webdriverio/mcp) - Code source et issues
-   [Package NPM](https://www.npmjs.com/package/@wdio/mcp) - Package sur npm
-   [Model Context Protocol](https://modelcontextprotocol.io/) - Spécification MCP