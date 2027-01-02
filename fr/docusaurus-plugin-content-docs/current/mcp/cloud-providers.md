---
id: cloud-providers
title: Fournisseurs cloud
description: "Exécutez des sessions navigateur et mobiles WebdriverIO MCP sur des fermes d'appareils cloud, avec identifiants, téléversement d'applications, tunnels et reporting."
---

Le serveur WebdriverIO MCP prend en charge nativement l'exécution de sessions d'automatisation navigateur et mobile sur des fermes d'appareils cloud. Aucun driver local, émulateur ou simulateur n'est nécessaire. Cinq fournisseurs cloud sont pris en charge :

- **BrowserStack** — [Automate](https://www.browserstack.com/automate) (navigateurs) et [App Automate](https://www.browserstack.com/app-automate) (applications mobiles)
- **Sauce Labs** — cloud d'appareils réels et navigateurs virtuels [Sauce Labs](https://saucelabs.com)
- **TestMu AI (anciennement LambdaTest)** — cloud d'appareils réels et de navigateurs [TestMu AI](https://www.testmuai.com)
- **TestingBot** — cloud d'appareils réels et grille de navigateurs [TestingBot](https://testingbot.com)
- **Digital.ai Testing** — sessions navigateur et mobiles sur votre propre hôte cloud Digital.ai

Les cinq fournisseurs partagent le même workflow : définir les identifiants, éventuellement téléverser une application mobile, puis appeler `start_session` avec le nom du fournisseur. Les différences, comme la prise en charge des tunnels et les libellés de reporting, sont listées dans Notes spécifiques aux fournisseurs. Pour tout autre endpoint W3C WebDriver, consultez [Fournisseur externe](#external-provider).

## Prérequis {#prerequisites}

Définissez vos identifiants en tant que variables d'environnement avant de démarrer le serveur MCP :

```bash
# BrowserStack
export BROWSERSTACK_USERNAME="your_username"
export BROWSERSTACK_ACCESS_KEY="your_access_key"

# Sauce Labs
export SAUCE_USERNAME="your_username"
export SAUCE_ACCESS_KEY="your_access_key"

# TestMu
export TESTMU_USERNAME="your_username"
export TESTMU_ACCESS_KEY="your_access_key"

# TestingBot
export TESTINGBOT_KEY="your_key"
export TESTINGBOT_SECRET="your_secret"

# Digital.ai
export DIGITALAI_CLOUD_URL="https://cloud.example.com"
export DIGITALAI_ACCESS_KEY="your_access_key"
```

| Fournisseur  | Variable du nom d'utilisateur | Variable de la clé d'accès | Où la trouver                                                           |
| ------------ | ----------------------------- | -------------------------- | ----------------------------------------------------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`       | `BROWSERSTACK_ACCESS_KEY`  | [Paramètres du compte](https://www.browserstack.com/accounts/settings)  |
| Sauce Labs   | `SAUCE_USERNAME`              | `SAUCE_ACCESS_KEY`         | [Paramètres utilisateur](https://app.saucelabs.com/user-settings)       |
| TestMu       | `TESTMU_USERNAME`             | `TESTMU_ACCESS_KEY`        | [Paramètres du compte](https://accounts.lambdatest.com/detail/profile)  |
| TestingBot   | `TESTINGBOT_KEY`              | `TESTINGBOT_SECRET`        | [Paramètres du compte](https://testingbot.com/membership)               |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (hôte)  | `DIGITALAI_ACCESS_KEY`     | Votre compte Digital.ai Testing                                         |

## Automatisation navigateur {#browser-automation}

Exécutez une session navigateur sur n'importe quel fournisseur cloud en définissant `provider` dans `start_session` :

```js
// BrowserStack — Windows + Chrome
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})

// Sauce Labs — macOS + Safari
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "safari",
  browserVersion: "latest",
  os: "macOS",
  osVersion: "15"
})

// TestMu — Linux + Firefox
start_session({
  provider: "testmu",
  platform: "browser",
  browser: "firefox",
  browserVersion: "latest",
  os: "Linux"
})

// TestingBot — Windows + Chrome
start_session({
  provider: "testingbot",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})
```

Tous les fournisseurs prennent en charge `browser` : `"chrome"`, `"firefox"`, `"edge"`, `"safari"`. Si vous omettez `os` / `osVersion`, le fournisseur utilise des valeurs par défaut raisonnables (généralement la dernière version de Linux pour les sessions navigateur).

### Valeurs du système d'exploitation {#operating-system-values}

`os` et `osVersion` sont transmis au fournisseur sans modification ; utilisez donc les noms employés par l'API et la documentation de ce fournisseur. Les valeurs sont propres à chaque fournisseur et ne sont pas normalisées entre eux :

| Fournisseur  | macOS                                                  | Windows                            |
| ------------ | ------------------------------------------------------ | ---------------------------------- |
| BrowserStack | `os: "OS X"`, `osVersion: "Sequoia"`                   | `os: "Windows"`, `osVersion: "11"` |
| Sauce Labs   | `os: "macOS"`, `osVersion: "15"`                       | `os: "Windows"`, `osVersion: "11"` |
| TestMu       | `os: "macOS"`, `osVersion: "Sequoia"`                  | `os: "Windows"`, `osVersion: "11"` |
| TestingBot   | `os: "SEQUOIA"`                                        | `os: "WIN11"`                      |
| Digital.ai   | Utilisez les noms listés par votre cloud Digital.ai    | `os: "Windows"`, `osVersion: "11"` |

BrowserStack envoie `os` et `osVersion` sous forme de capabilities distinctes. Sauce Labs, TestMu, TestingBot et Digital.ai les joignent avec un espace en un seul nom de plateforme, ainsi `macOS` et `15` deviennent `macOS 15`. Un `osVersion` vide est ignoré.

### Régions Sauce Labs {#sauce-labs-regions}

Sauce Labs prend en charge plusieurs régions de centres de données. Définissez le paramètre `region` dans `start_session` :

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  region: "us-west-1"
})
```

Valeurs prises en charge : `"us-west-1"`, `"eu-central-1"` (par défaut), `"apac-southeast-1"`.

## Automatisation d'applications mobiles {#mobile-app-automation}

Le workflow mobile comporte trois étapes, identiques pour tous les fournisseurs :

### Étape 1 : Téléverser votre application {#step-1-upload-your-app}

```js
upload_app({ provider: "browserstack", path: "/absolute/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

Chacun renvoie une référence d'application que vous utiliserez dans `start_session` :
- BrowserStack : `bs://abc123...`
- Sauce Labs : `storage:filename=MyApp.ipa`
- TestMu : `lt://abc123...`
- TestingBot : l'`app_url` `tb://…` renvoyée par le téléversement, utilisée telle quelle
- Digital.ai : `cloud:<name>`

Vous pouvez éventuellement définir un `customId` pour disposer de références stables d'un téléversement à l'autre :

```js
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", customId: "MyApp-v2.1" })
```

Pour Sauce Labs, ajoutez `region` afin de correspondre à votre région de stockage (par défaut `"eu-central-1"`).

### Étape 2 : Lister les applications disponibles {#step-2-list-available-apps}

```js
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

Paramètres optionnels pour tous les fournisseurs :
- `sortBy` : `"app_name"` ou `"uploaded_at"` (par défaut)
- `limit` : nombre maximal de résultats (20 par défaut)

BrowserStack prend également en charge `organizationWide: true` pour lister tous les téléversements de l'organisation. Sauce Labs accepte `region`.

### Étape 3 : Démarrer la session {#step-3-start-the-session}

Utilisez la référence d'application obtenue via `upload_app`, ou un `customId` :

```js
// BrowserStack — Android
start_session({
  provider: "browserstack",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "bs://abc123..."
})

// Sauce Labs — iOS
start_session({
  provider: "saucelabs",
  platform: "ios",
  deviceName: "iPhone 15",
  platformVersion: "17.0",
  app: "storage:filename=MyApp.ipa"
})

// TestMu — Android
start_session({
  provider: "testmu",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "lt://abc123..."
})

// TestingBot — Android
start_session({
  provider: "testingbot",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "<app_url from upload_app>"
})
```

## Tunnel local {#local-tunnel}

BrowserStack, Sauce Labs, TestMu et TestingBot prennent en charge un tunnel local afin que les sessions cloud puissent atteindre des serveurs sur votre machine (localhost, environnements de staging, services internes). Digital.ai ne prend pas en charge les tunnels, et `tunnel` n'a aucun effet avec `provider: "digitalai"` ou `provider: "external"`.

Le serveur MCP utilise un **paramètre `tunnel` unifié** qui fonctionne de manière identique chez tous les fournisseurs :

### Tunnel géré automatiquement (recommandé) {#auto-managed-tunnel-recommended}

Le serveur MCP démarre et arrête le tunnel automatiquement :

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  tunnel: true
})
```

Avant votre première session avec `tunnel: true`, le serveur MCP se charge de télécharger et de démarrer le binaire du tunnel. Si vous souhaitez vérifier la configuration manuellement, lisez la ressource local-binary du fournisseur :

- `wdio://browserstack/local-binary`
- `wdio://saucelabs/local-binary`
- `wdio://testmu/local-binary`
- `wdio://testingbot/local-binary`

Le tunnel s'arrête automatiquement lorsque vous fermez la session.

### Tunnel externe {#external-tunnel}

Si vous exécutez déjà le tunnel dans un processus séparé :

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  tunnel: "external",
  tunnelName: "my-sauce-tunnel"
})
```

`"external"` indique au serveur MCP qu'un tunnel est déjà en cours d'exécution ; il définit les flags de capabilities appropriés mais ne démarre ni n'arrête aucun processus. Définissez `tunnelName` pour qu'il corresponde au tunnel en cours d'exécution.

### Configuration manuelle du tunnel {#manual-tunnel-setup}

Si vous préférez exécuter le tunnel manuellement, lisez les instructions de configuration depuis la ressource MCP correspondant à votre fournisseur et à votre plateforme. Par exemple :

```text
// Lire les instructions de configuration (depuis votre client IA)
wdio://saucelabs/local-binary
wdio://testingbot/local-binary
```

Chaque ressource renvoie l'URL de téléchargement, les commandes spécifiques à la plateforme et les instructions pour le daemon.

## Reporting {#reporting}

Étiquetez les sessions avec des libellés de projet, de build et de session pour le tableau de bord du fournisseur. Cela fonctionne de manière identique sur BrowserStack, Sauce Labs, TestMu et TestingBot. Digital.ai utilise le libellé de session, ou le libellé de projet si aucun n'est défini, comme nom de test ; `build` n'est pas envoyé.

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  reporting: {
    project: "My Project",
    build: "v2.1.0",
    session: "Login flow test"
  }
})
```

Les sessions apparaissent dans le tableau de bord du fournisseur sous le projet et le build spécifiés :
- BrowserStack : [Tableau de bord Automate](https://automate.browserstack.com)
- Sauce Labs : [Résultats des tests](https://app.saucelabs.com/dashboard/builds)
- TestMu : [Tableau de bord Automation](https://automation.lambdatest.com)
- TestingBot : [Résultats des tests](https://testingbot.com/members)

## Notes spécifiques aux fournisseurs {#provider-specific-notes}

### BrowserStack {#browserstack}

- Sessions navigateur : `os` accepte `"Windows"` ou `"OS X"`. Versions de Windows : `"10"`, `"11"`. Versions de macOS : `"Ventura"`, `"Sonoma"`, `"Sequoia"`.
- API de gestion des applications : `organizationWide: true` sur `list_apps` liste tous les téléversements de l'équipe.

### Sauce Labs {#sauce-labs}

- **Les régions comptent.** La région par défaut est `eu-central-1`. Si votre compte se trouve dans une autre région, définissez `region` sur `start_session`, `list_apps` et `upload_app` en conséquence.
- Les sessions mobiles prennent en charge `automationName` (`"XCUITest"` ou `"UiAutomator2"`) ; les valeurs par défaut sont adaptées à chaque plateforme.
- `SAUCE_REGION` modifie uniquement la région dans la commande de démarrage renvoyée par `wdio://saucelabs/local-binary` (par défaut `eu-central-1`). Elle ne définit pas la région pour `start_session` ; passez `region` pour cela.
- Le tunnel Sauce Connect est géré automatiquement via le package npm `saucelabs`. Aucun binaire externe n'est nécessaire pour `tunnel: true`.

### TestMu {#testmu}

- Le nom du fournisseur est `"testmu"` dans `start_session`, `list_apps` et `upload_app`.
- Les sessions navigateur se connectent à `hub.lambdatest.com` ; les sessions mobiles se connectent à `mobile-hub.lambdatest.com` ; cela est géré automatiquement.
- Le tunnel est géré automatiquement via le package npm `@lambdatest/node-tunnel`.
- La gestion des applications mobiles récupère les applications Android et iOS via des appels API distincts, puis fusionne les résultats.

### TestingBot {#testingbot}

- Le nom du fournisseur est `"testingbot"` dans `start_session`, `list_apps` et `upload_app`.
- Les sessions navigateur et mobiles se connectent toutes deux à `hub.testingbot.com` sur le port 443 (géré automatiquement).
- Les identifiants utilisent `TESTINGBOT_KEY` et `TESTINGBOT_SECRET` (et non une paire nom d'utilisateur/clé d'accès comme les autres fournisseurs).
- Le tunnel est géré automatiquement via le package npm `testingbot-tunnel-launcher` (nécessite Java 11+).
- Pas de paramètre de région — le hub de TestingBot est global.
- Le mode navigateur mobile/émulateur est pris en charge : définissez `platform: "android"` ou `"ios"` avec un nom de `browser` (par ex. `"chrome"`) au lieu de `app`.

### Digital.ai {#digitalai}

- **Hôte.** `DIGITALAI_CLOUD_URL` est votre hôte cloud. Le schéma, un `/wd/hub` final et les barres obliques finales sont supprimés, de sorte que `https://cloud.example.com` et `cloud.example.com` fonctionnent tous les deux. Les sessions se connectent à `https://<host>/wd/hub` sur le port 443.
- **Identifiants.** Les sessions envoient `DIGITALAI_ACCESS_KEY` comme capability de clé d'accès. `list_apps` et `upload_app` l'envoient en tant que jeton Bearer.
- **Sessions navigateur.** Les capabilities sont à plat : `digitalai:accessKey`, `browserName` et `digitalai:osName`. `edge` est envoyé sous la forme `MicrosoftEdge`. `digitalai:osName` joint `os` et `osVersion`, ainsi `os: "Windows"` avec `osVersion: "11"` devient `Windows 11`. `digitalai:testName` provient de `reporting.session`, avec repli sur `reporting.project`.
- **Sessions mobiles.** Les capabilities Digital.ai sont imbriquées sous `digitalai:options` (`accessKey`, `testName`, `deviceQuery`). Le fournisseur définit `platformName`, `appium:automationName` (`XCUITest` pour iOS, `UiAutomator2` pour Android, sauf si vous passez `automationName`) et `appium:newCommandTimeout` (300 par défaut). La version d'Appium est définie dans le projet Digital.ai, et non dans `start_session`.
- **Appareils.** Passez `deviceQuery` pour cibler un appareil. Sans celui-ci, le fournisseur construit une requête à partir de `platformVersion` et `deviceName`, par exemple `@os='android' and @version='14' and @name='Pixel 7'`. Sans aucun des deux, aucune requête n'est envoyée. Les appareils réels sont sélectionnés par défaut ; `deviceQuery: "@emulator='true'"` sélectionne un émulateur.
- **Applications.** Passez `app: "cloud:<name>"` obtenu via `upload_app` ou `list_apps`. Avec `browser` défini sur une plateforme mobile, la session s'exécute en mode navigateur mobile et aucune application n'est nécessaire.
- **Applications et listage.** `list_apps` et `upload_app` prennent en charge `provider: "digitalai"`. `organizationWide` et `region` ne s'appliquent pas.
- **Pas de tunnel.** `tunnel` n'a aucun effet avec Digital.ai.
- **Reporting.** À la fermeture, le fournisseur marque le test comme Passed ou Failed sur le cloud. Si Digital.ai renvoie une URL de rapport, `start_session` l'affiche sous la forme `Report: <url>`.
- **Fermeture.** Les sessions ne sont jamais détachées automatiquement ; `close_session` y met fin.

```js
start_session({
  provider: "digitalai",
  platform: "browser",
  browser: "edge",
  os: "Windows",
  osVersion: "11",
  reporting: { project: "Checkout", session: "Login flow" }
})

start_session({
  provider: "digitalai",
  platform: "android",
  deviceName: "Pixel 7",
  platformVersion: "14",
  app: "cloud:com.example.app"
})
```

## Fournisseur externe {#external-provider}

`provider: "external"` exécute une session navigateur sur n'importe quel endpoint W3C WebDriver, comme une Selenium Grid ou un driver autonome. Le serveur se connecte à l'endpoint et envoie vos `capabilities`. Il ne démarre, n'arrête ni ne tunnelise rien.

```js
start_session({
  provider: "external",
  platform: "browser",
  browser: "firefox",
  webdriverConfig: { hostname: "grid.internal", port: 4444, path: "/wd/hub" }
})
```

- **Endpoint.** Par défaut `http://127.0.0.1:4445/`. Chaque champ de `webdriverConfig` se replie sur sa propre valeur par défaut : `protocol` `http`, `hostname` `127.0.0.1`, `port` `4445`, `path` `/`.
- **Navigateur.** `browser` vaut `chrome` par défaut, envoyé en tant que `browserName`.
- **Capabilities.** Les `capabilities` sont fusionnées par-dessus les valeurs par défaut, donc vos valeurs l'emportent.
- **Plateforme.** Navigateur uniquement. Les requêtes mobiles et Electron renvoient une erreur.
- **Fermeture.** `close_session` se détache par défaut, de sorte que la session distante continue de s'exécuter. Passez `detach: false` pour y mettre fin.