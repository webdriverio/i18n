---
id: faq
title: FAQ
description: "Trouvez des réponses aux questions courantes sur l'installation, l'utilisation et le dépannage du serveur MCP WebdriverIO pour l'automatisation des navigateurs et des applications mobiles."
---

Questions fréquemment posées sur WebdriverIO MCP.

## Général {#general}

### Qu'est-ce que MCP ? {#what-is-mcp}

MCP (Model Context Protocol) est un protocole ouvert qui permet aux assistants IA comme Claude d'interagir avec des outils et services externes. WebdriverIO MCP implémente ce protocole pour fournir des capacités d'automatisation de navigateurs et d'applications mobiles à Claude Desktop et Claude Code.

### Que puis-je automatiser avec WebdriverIO MCP ? {#what-can-i-automate-with-webdriverio-mcp}

Vous pouvez automatiser :
-   **Les navigateurs de bureau** (Chrome, Firefox, Edge, Safari) - navigation, clics, saisie, captures d'écran
-   **Les applications iOS** - sur simulateurs ou appareils réels
-   **Les applications Android** - sur émulateurs ou appareils réels
-   **Les applications hybrides** - basculement entre les contextes natif et web
-   **Les appareils cloud** - via les clouds d'appareils BrowserStack, Sauce Labs, TestMu, TestingBot et Digital.ai

### Dois-je écrire du code ? {#do-i-need-to-write-code}

Non ! C'est le principal avantage de MCP. Vous pouvez décrire ce que vous voulez faire en langage naturel, et Claude utilisera les outils appropriés pour accomplir la tâche.

**Exemples de prompts :**
-   "Ouvre Chrome et navigue vers webdriver.io"
-   "Clique sur le bouton Get Started"
-   "Prends une capture d'écran de la page actuelle"
-   "Démarre mon application iOS et connecte-toi en tant qu'utilisateur de test"

## Installation et configuration {#installation--setup}

### Comment installer WebdriverIO MCP ? {#how-do-i-install-webdriverio-mcp}

Vous n'avez pas besoin de l'installer séparément. Le serveur MCP s'exécute automatiquement via npx lorsque vous le configurez dans votre harnais. Ajoutez ceci à votre configuration :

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

### Où se trouve le fichier de configuration de Claude Desktop ? {#where-is-the-claude-desktop-config-file}

-   **macOS :** `~/Library/Application Support/Claude/claude_desktop_config.json`
-   **Windows :** `%APPDATA%\Claude\claude_desktop_config.json`

### Ai-je besoin d'Appium pour l'automatisation des navigateurs ? {#do-i-need-appium-for-browser-automation}

Non. L'automatisation des navigateurs nécessite uniquement que le navigateur cible soit installé. WebdriverIO gère automatiquement les drivers.

### Ai-je besoin d'Appium pour l'automatisation mobile ? {#do-i-need-appium-for-mobile-automation}

Oui. L'automatisation mobile nécessite :
1. Un serveur Appium en cours d'exécution (`npm install -g appium && appium`)
2. Les drivers de plateforme installés (`appium driver install xcuitest` pour iOS, `appium driver install uiautomator2` pour Android)
3. Les outils de développement appropriés (Xcode pour iOS, Android SDK pour Android)

## Automatisation des navigateurs {#browser-automation}

### Quels navigateurs sont pris en charge ? {#which-browsers-are-supported}

Chrome, Firefox, Edge et Safari sont tous pris en charge. Utilisez le paramètre `browser` dans `start_session` :

```text
"Start a Firefox session"
"Start Chrome in headless mode"
```

### Puis-je exécuter le navigateur en mode headless ? {#can-i-run-the-browser-in-headless-mode}

Oui. Le mode headless est activé par défaut (`headless: true`). Demandez à Claude d'utiliser le mode headed si vous voulez voir le navigateur :

"Démarre Chrome en mode headed (pas headless)"

### Puis-je définir la taille de la fenêtre du navigateur ? {#can-i-set-the-browser-window-size}

Oui. Vous pouvez spécifier les dimensions lors du démarrage du navigateur :

"Démarre Chrome avec une taille de fenêtre de 1920x1080"

Dimensions prises en charge : 400 à 3840 pixels de large, 400 à 2160 pixels de haut. La valeur par défaut est 1280×800.

### Puis-je démarrer le navigateur et naviguer en une seule étape ? {#can-i-start-the-browser-and-navigate-in-one-step}

Oui ! Utilisez le paramètre `navigationUrl` :

"Démarre Chrome et navigue vers https://webdriver.io"

C'est plus efficace que de démarrer le navigateur puis de naviguer séparément.

### Comment prendre des captures d'écran ? {#how-do-i-take-screenshots}

Demandez simplement :

"Prends une capture d'écran de la page actuelle"

Les captures d'écran sont automatiquement optimisées :
- Redimensionnées à 2000px maximum
- Compressées à 1 Mo maximum
- Format : PNG ou JPEG (sélectionné automatiquement pour une qualité optimale)

### Puis-je interagir avec des iframes ? {#can-i-interact-with-iframes}

Oui. Utilisez l'outil `switch_frame` pour basculer dans une iframe via un sélecteur CSS ou XPath. Les outils suivants agissent à l'intérieur de la frame sélectionnée jusqu'à ce que vous reveniez en arrière. Omettez le sélecteur pour revenir à la frame de niveau supérieur. Les iframes doivent provenir de la même origine que la page principale.

### Puis-je exécuter du JavaScript personnalisé ? {#can-i-execute-custom-javascript}

Oui ! Utilisez l'outil `execute_script` :

"Exécute un script pour obtenir le titre de la page"
"Exécute le script : return document.querySelectorAll('button').length"

### Puis-je me connecter à une session Chrome existante ? {#can-i-attach-to-an-existing-chrome-session}

Oui. Utilisez d'abord `launch_chrome` (ouvre Chrome avec le débogage à distance), puis `start_session` avec `attach: true`.

"Lance Chrome avec le débogage à distance, puis connecte-toi à celui-ci"

### Puis-je travailler avec plusieurs onglets ? {#can-i-work-with-multiple-tabs}

Oui. Utilisez `get_tabs` pour lister les onglets ouverts et `switch_tab` pour passer à un onglet spécifique :

"Récupère tous les onglets ouverts"
"Bascule vers l'onglet à l'index 1"

## Automatisation mobile {#mobile-automation}

### Comment démarrer une session iOS ou Android ? {#how-do-i-start-an-ios-or-android-session}

Utilisez `start_session` avec la plateforme appropriée :

"Démarre mon application iOS située à /path/to/MyApp.app sur le simulateur iPhone 15"

"Démarre mon application Android à /path/to/app.apk sur l'émulateur Pixel 7"

Ou pour une application déjà installée :

"Démarre l'application avec noReset activé sur le simulateur iPhone 15"

### Puis-je tester sur des appareils réels ? {#can-i-test-on-real-devices}

Oui ! Pour les appareils réels, vous aurez besoin de l'UDID de l'appareil :

-   **iOS :** Connectez l'appareil, ouvrez le Finder, cliquez sur l'appareil, puis cliquez sur le numéro de série pour afficher l'UDID
-   **Android :** Exécutez `adb devices` dans le terminal

Puis demandez :

"Démarre mon application iOS sur l'appareil réel avec l'UDID abc123..."

### Comment gérer les boîtes de dialogue d'autorisation ? {#how-do-i-handle-permission-dialogs}

Par défaut, les autorisations sont accordées automatiquement (`autoGrantPermissions: true`). Si vous devez tester les flux d'autorisation, vous pouvez désactiver cette option :

"Démarre mon application sans accorder automatiquement les autorisations"

### Quels gestes sont pris en charge ? {#what-gestures-are-supported}

-   **Tap :** Toucher des éléments ou des coordonnées (`tap_element`)
-   **Swipe :** Balayer vers le haut, le bas, la gauche ou la droite (`swipe`)
-   **Glisser-déposer :** Faire glisser d'un élément vers un autre ou vers des coordonnées (`drag_and_drop`)

`long_press` n'est pas un outil. Exécutez la commande Appium `mobile:` d'appui long via `execute_script`.

### Comment faire défiler dans les applications mobiles ? {#how-do-i-scroll-in-mobile-apps}

Utilisez les gestes de balayage :

"Balaie vers le haut pour défiler vers le bas"
"Balaie vers le bas pour défiler vers le haut"

### Puis-je faire pivoter l'appareil ? {#can-i-rotate-the-device}

Oui :

"Fais pivoter l'appareil en mode paysage"
"Fais pivoter l'appareil en mode portrait"

### Comment gérer les applications hybrides ? {#how-do-i-handle-hybrid-apps}

Pour les applications avec des webviews, vous pouvez changer de contexte :

"Récupère les contextes disponibles"
"Bascule vers le contexte webview"
"Reviens au contexte natif"

### Puis-je exécuter des commandes mobiles Appium ? {#can-i-execute-appium-mobile-commands}

Oui ! Utilisez l'outil `execute_script` :

```text
Execute script "mobile: pressKey" with args [{ keycode: 4 }]  // Appuie sur RETOUR sur Android
Execute script "mobile: activateApp" with args [{ bundleId: "com.example.app" }]
Execute script "mobile: terminateApp" with args [{ bundleId: "com.example.app" }]
```

## Sélection des éléments {#element-selection}

### Comment l'assistant IA sait-il avec quel élément interagir ? {#how-does-the-ai-assistant-know-which-element-to-interact-with}

Il utilise la ressource `wdio://session/current/elements` ou, sur mobile et Electron, l'outil `get_elements` pour identifier les éléments interactifs de la page ou de l'écran. Chaque élément est fourni avec des sélecteurs prêts à l'emploi. Dans les navigateurs, `snapshot` offre la même vue sous forme d'arbre d'accessibilité avec des refs.

### Que faire s'il y a trop d'éléments sur la page ? {#what-if-there-are-too-many-elements-on-the-page}

Utilisez la pagination pour gérer de grandes listes d'éléments :

"Récupère les 20 premiers éléments"
"Récupère les éléments avec un offset de 20 et une limite de 20"

La réponse inclut `total`, `showing` et `hasMore` pour vous aider à parcourir les éléments.

### Que faire si Claude clique sur le mauvais élément ? {#what-if-claude-clicks-the-wrong-element}

Vous pouvez être plus précis :

-   Fournir le texte exact : "Clique sur le bouton qui indique 'Submit Order'"
-   Fournir un sélecteur : "Clique sur l'élément avec le sélecteur #submit-btn"
-   Fournir un accessibility ID : "Clique sur l'élément avec l'accessibility ID loginButton"

### Quelle est la meilleure stratégie de sélecteurs pour le mobile ? {#whats-the-best-selector-strategy-for-mobile}

1. **Accessibility ID** (meilleure option) - `~loginButton`
2. **Resource ID** (Android) - `id=login_button`
3. **Predicate String** (iOS) - `-ios predicate string:label == "Login"`
4. **XPath** (dernier recours) - plus lent mais fonctionne partout

### Qu'est-ce que l'arbre d'accessibilité et quand dois-je l'utiliser ? {#what-is-the-accessibility-tree-and-when-should-i-use-it}

L'arbre d'accessibilité fournit des informations sémantiques sur les éléments de la page (rôles, noms, états). Dans les navigateurs, `snapshot` le renvoie avec des refs. Utilisez-le lorsque :
- Vous devez trouver des éléments par leur texte ou par leur rôle d'accessibilité (button, link, textbox, etc.)
- Vous avez besoin d'informations sémantiques détaillées sur les éléments

`get_accessibility_tree` n'est disponible que pour les sessions Electron. Utilisez-le dans ce cas pour filtrer par rôle :

"Récupère l'arbre d'accessibilité filtré sur les rôles button et link"

## Gestion des sessions {#session-management}

### Puis-je avoir plusieurs sessions en même temps ? {#can-i-have-multiple-sessions-at-once}

Oui. Donnez un `name` à chaque session, et démarrez les sessions supplémentaires avec `onExisting: "keep"` afin que la session par défaut continue de s'exécuter. Ciblez une session avec `session: "<name>"` sur n'importe quel outil. Les résultats d'une session nommée commencent par `[session: <name> (<id8>)]` lorsque vous la ciblez ou lorsque plusieurs sessions sont actives.

"Démarre une session Firefox nommée admin et garde la session Chrome en cours d'exécution"

### Que se passe-t-il lorsque je ferme une session ? {#what-happens-when-i-close-a-session}

Cela dépend du type de session et des paramètres :

-   **Navigateur :** Le navigateur se ferme complètement
-   **Mobile avec `noReset: false` :** L'application se termine
-   **Mobile avec `noReset: true` ou sans `appPath` :** L'application reste ouverte (la session se détache automatiquement)

### Puis-je conserver l'état de l'application entre les sessions ? {#can-i-preserve-app-state-between-sessions}

Oui ! Utilisez l'option `noReset` :

"Démarre mon application avec noReset activé"

Cela préserve l'état de connexion, les préférences et les autres données de l'application.

### Quelle est la différence entre fermer et détacher ? {#whats-the-difference-between-close-and-detach}

-   **Fermer :** Termine complètement le navigateur/l'application
-   **Détacher :** Déconnecte l'automatisation mais garde le navigateur/l'application en cours d'exécution

Le détachement est utile lorsque vous souhaitez inspecter manuellement l'état après l'automatisation.

### Ma session expire constamment pendant le débogage {#my-session-keeps-timing-out-during-debugging}

Augmentez le délai d'expiration des commandes :

"Démarre mon application avec un newCommandTimeout de 300 secondes"

La valeur par défaut est de 300 secondes. Pour des sessions de débogage très longues, essayez 600 secondes.

## Dépannage {#troubleshooting}

### Erreur "Session not found" {#session-not-found-error}

Cela signifie qu'aucune session active n'existe. Démarrez d'abord une session de navigateur ou d'application :

"Démarre Chrome et navigue vers google.com"

### Erreur "Element not found" {#element-not-found-error}

L'élément n'est peut-être pas visible ou possède un sélecteur différent. Essayez de :

1. Demander d'abord à Claude de récupérer tous les éléments visibles
2. Fournir un sélecteur plus précis
3. Attendre que la page/l'application soit entièrement chargée
4. Rechercher les éléments hors écran : sur mobile ou Electron, utilisez `get_elements` avec `inViewportOnly: false`. Dans les navigateurs, `snapshot` n'est pas limité au viewport, sauf si vous passez `viewport: true`.

### Le navigateur ne démarre pas {#browser-wont-start}

1. Assurez-vous que le navigateur cible est installé
2. Vérifiez si un autre processus utilise le port de débogage (9222)
3. Essayez le mode headless

### Échec de la connexion à Appium {#appium-connection-failed}

C'est le problème le plus courant lors du démarrage de l'automatisation mobile.

1. **Vérifiez qu'Appium est en cours d'exécution** : `curl http://localhost:4723/status`
2. Démarrez Appium si nécessaire : `appium`
3. Vérifiez que votre connexion Appium correspond au serveur (utilisez `appiumConfig` dans `start_session`)
4. Assurez-vous que les drivers sont installés : `appium driver list --installed`

:::tip
Le serveur MCP nécessite qu'Appium soit en cours d'exécution avant de démarrer des sessions mobiles. Assurez-vous de démarrer Appium en premier :
```sh
appium
```
Les versions futures pourraient inclure une gestion automatique du service Appium.
:::

### Le simulateur iOS ne démarre pas {#ios-simulator-wont-start}

1. Assurez-vous que Xcode est installé : `xcode-select --install`
2. Listez les simulateurs disponibles : `xcrun simctl list devices`
3. Recherchez les erreurs spécifiques au simulateur dans Console.app

### L'émulateur Android ne démarre pas {#android-emulator-wont-start}

1. Définissez `ANDROID_HOME` : `export ANDROID_HOME=$HOME/Library/Android/sdk`
2. Vérifiez les émulateurs : `emulator -list-avds`
3. Démarrez l'émulateur manuellement : `emulator -avd <avd-name>`
4. Vérifiez que l'appareil est connecté : `adb devices`

### Les captures d'écran ne fonctionnent pas {#screenshots-arent-working}

1. Pour le mobile, assurez-vous que la session est active
2. Pour le navigateur, essayez une autre page (certaines pages bloquent les captures d'écran)
3. Consultez les logs de Claude Desktop pour détecter les erreurs

Les captures d'écran sont automatiquement compressées à 1 Mo maximum, donc les grandes captures fonctionneront mais peuvent être de qualité inférieure.

## Performances {#performance}

### Pourquoi l'automatisation mobile est-elle lente ? {#why-is-mobile-automation-slow}

L'automatisation mobile implique :
1. La communication réseau avec le serveur Appium
2. La communication d'Appium avec l'appareil/le simulateur
3. Le rendu et la réponse de l'appareil

Conseils pour une automatisation plus rapide :
-   Utilisez des émulateurs/simulateurs plutôt que des appareils réels pour le développement
-   Utilisez des accessibility IDs plutôt que XPath
-   Activez `inViewportOnly: true` pour la détection des éléments
-   Utilisez la pagination (`limit`) pour réduire la consommation de tokens

### Comment accélérer la détection des éléments ? {#how-can-i-speed-up-element-detection}

Le serveur MCP optimise déjà la détection des éléments en analysant le code source XML de la page (2 appels HTTP contre plus de 600 pour les requêtes d'éléments traditionnelles). Conseils supplémentaires :

-   Définissez `inViewportOnly: true` pour filtrer les éléments hors écran
-   Définissez `includeContainers: false` (valeur par défaut)
-   Utilisez `limit` et `offset` pour la pagination sur les grands écrans
-   Utilisez des sélecteurs spécifiques au lieu de rechercher tous les éléments

### Les captures d'écran sont lentes ou échouent {#screenshots-are-slow-or-failing}

Les captures d'écran sont automatiquement optimisées :
- Redimensionnées si elles dépassent 2000px
- Compressées pour rester sous 1 Mo
- Converties en JPEG si le PNG est trop volumineux

Cette optimisation réduit le temps de traitement et garantit que Claude peut gérer l'image.

## Limitations {#limitations}

### Quelles sont les limitations actuelles ? {#what-are-the-current-limitations}

-   **Noms de session :** Les sessions nommées n'existent que tant que le processus du serveur est en cours d'exécution
-   **Prise en charge des iframes :** Les iframes de même origine sont prises en charge via `switch_frame` ; les iframes cross-origin ne sont pas accessibles en raison des restrictions de sécurité du navigateur
-   **Téléversement de fichiers :** Non pris en charge directement via les outils
-   **Audio/Vidéo :** Impossible d'interagir avec la lecture de médias
-   **Extensions de navigateur :** Non prises en charge

### Puis-je l'utiliser pour des tests en production ? {#can-i-use-this-for-production-testing}

WebdriverIO MCP est conçu pour l'automatisation interactive assistée par IA. Pour les tests CI/CD en production, envisagez d'utiliser le test runner traditionnel de WebdriverIO avec un contrôle programmatique complet.

## Sécurité {#security}

### Mes données sont-elles sécurisées ? {#is-my-data-secure}

Le serveur MCP s'exécute localement sur votre machine. Toute l'automatisation passe par des connexions locales au navigateur/à Appium. Aucune donnée n'est envoyée à des serveurs externes au-delà de ce vers quoi vous naviguez explicitement.

Lors de l'utilisation du mode de transport HTTP (`--http`), le serveur n'accepte par défaut que les connexions provenant de `localhost` ; utilisez `--allowedHosts` et `--allowedOrigins` pour contrôler l'accès. Consultez [Transport](./transport) pour plus de détails.

### Claude peut-il accéder à mes mots de passe ? {#can-claude-access-my-passwords}

Claude peut voir le contenu de la page et interagir avec les éléments, mais :
-   Les mots de passe dans les champs `<input type="password">` sont masqués
-   Vous devriez éviter d'automatiser des identifiants sensibles
-   Utilisez des comptes de test pour l'automatisation

## Contribuer {#contributing}

### Comment puis-je contribuer ? {#how-can-i-contribute}

Rendez-vous sur le [dépôt GitHub](https://github.com/webdriverio/mcp) pour :
-   Signaler des bugs
-   Demander des fonctionnalités
-   Soumettre des pull requests

### Où puis-je obtenir de l'aide ? {#where-can-i-get-help}

-   [Discord WebdriverIO](https://discord.webdriver.io/)
-   [GitHub Issues](https://github.com/webdriverio/mcp/issues)
-   [Documentation WebdriverIO](https://webdriver.io/)