---
id: proxy
title: Configuration du proxy
description: "Faites passer les requêtes par un proxy, soit entre vos tests et le driver, soit entre le navigateur et Internet."
---

Vous pouvez faire transiter deux types de requêtes différents par un proxy :

- la connexion entre votre script de test et le driver du navigateur (ou l'endpoint WebDriver)
- la connexion entre le navigateur et Internet

## Proxy entre le driver et le test {#proxy-between-driver-and-test}

Si votre entreprise dispose d'un proxy d'entreprise (par exemple sur `http://my.corp.proxy.com:9090`) pour toutes les requêtes sortantes, vous avez deux options pour configurer WebdriverIO afin qu'il utilise le proxy :

### Option 1 : Utiliser des variables d'environnement (recommandé) {#option-1-using-environment-variables-recommended}

À partir de WebdriverIO v9.12.0, vous pouvez simplement définir les variables d'environnement standard de proxy :

```bash
export HTTP_PROXY=http://my.corp.proxy.com:9090
export HTTPS_PROXY=http://my.corp.proxy.com:9090
# Optionnel : contourner le proxy pour certains hôtes
export NO_PROXY=localhost,127.0.0.1,.internal.domain
```

Ensuite, exécutez vos tests comme d'habitude. WebdriverIO utilisera automatiquement ces variables d'environnement pour la configuration du proxy.

### Option 2 : Utiliser setGlobalDispatcher d'undici {#option-2-using-undicis-setglobaldispatcher}

Pour des configurations de proxy plus avancées ou si vous avez besoin d'un contrôle programmatique, vous pouvez utiliser la méthode `setGlobalDispatcher` d'undici :

#### Installer undici {#install-undici}

```bash npm2yarn
npm install undici@8 --save-dev
```

Depuis la v10, WebdriverIO utilise `undici` 8. Il ne voit pas un dispatcher défini par `undici` 6, ou par une version de `undici` 7 antérieure à 7.27 : ses requêtes contournent alors le proxy, sans aucune erreur.

#### Ajouter setGlobalDispatcher d'undici à votre fichier de configuration {#add-undici-setglobaldispatcher-to-your-config-file}

Ajoutez l'instruction require suivante en haut de votre fichier de configuration.

```js title="wdio.conf.js"
import { setGlobalDispatcher, ProxyAgent } from 'undici';

const dispatcher = new ProxyAgent({ uri: new URL(process.env.https_proxy || 'http://my.corp.proxy.com:9090').toString() });
setGlobalDispatcher(dispatcher);

export const config = {
    // ...
}
```

Des informations supplémentaires sur la configuration du proxy sont disponibles [ici](https://github.com/nodejs/undici/blob/main/docs/docs/api/ProxyAgent.md).

### Quelle méthode dois-je utiliser ? {#which-method-should-i-use}

- **Utilisez les variables d'environnement** si vous souhaitez une approche simple et standard qui fonctionne avec différents outils et ne nécessite aucune modification du code.
- **Utilisez setGlobalDispatcher** si vous avez besoin de fonctionnalités de proxy avancées comme une authentification personnalisée, des configurations de proxy différentes selon l'environnement, ou si vous souhaitez contrôler le comportement du proxy de manière programmatique.

Les deux méthodes sont entièrement prises en charge, et WebdriverIO vérifiera d'abord la présence d'un dispatcher global avant de se rabattre sur les variables d'environnement.

### Sauce Connect Proxy {#sauce-connect-proxy}

Si vous utilisez [Sauce Connect Proxy](https://docs.saucelabs.com/secure-connections/sauce-connect-5), démarrez-le via :

```sh
sc -u $SAUCE_USERNAME -k $SAUCE_ACCESS_KEY --no-autodetect -p http://my.corp.proxy.com:9090
```

## Proxy pour les téléchargements du navigateur et du driver {#proxy-for-browser-and-driver-downloads}

WebdriverIO télécharge le navigateur et le driver dont il a besoin lorsqu'ils ne sont pas encore installés.

- Les téléchargements de **Geckodriver et Edgedriver** utilisent `HTTPS_PROXY`, `HTTP_PROXY` et `NO_PROXY`. Un dispatcher défini avec `setGlobalDispatcher` a la priorité sur ces variables.
- Les téléchargements de **Chrome, Chromium, Firefox et Chromedriver** utilisent `HTTPS_PROXY`, `HTTP_PROXY` et `NO_PROXY` uniquement lorsque l'une de ces conditions est remplie :
  - le paquet `proxy-agent` est installé dans votre projet :

    ```bash
    npm install --save-dev proxy-agent
    ```

  - Node.js s'exécute avec sa prise en charge intégrée du proxy :

    ```bash
    NODE_USE_ENV_PROXY=1 npx wdio run ./wdio.conf.ts
    ```

  WebdriverIO n'installe pas `proxy-agent` pour vous, car son arbre de dépendances comporte des avis de sécurité sans correctif. Lorsqu'une variable de proxy est définie et qu'aucune de ces options n'est active, WebdriverIO affiche un avertissement avant le premier téléchargement.

## Proxy entre le navigateur et Internet {#proxy-between-browser-and-internet}

Afin de faire transiter la connexion entre le navigateur et Internet, vous pouvez configurer un proxy, ce qui peut être utile (par exemple) pour capturer des informations réseau et d'autres données avec des outils comme [BrowserMob Proxy](https://github.com/lightbody/browsermob-proxy).

Les paramètres `proxy` peuvent être appliqués via les capabilities standard de la manière suivante :

```js title="wdio.conf.js"
export const config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        // ...
        proxy: {
            proxyType: "manual",
            httpProxy: "corporate.proxy:8080",
            socksUsername: "codeceptjs",
            socksPassword: "secret",
            noProxy: "127.0.0.1,localhost"
        },
        // ...
    }],
    // ...
}
```

Pour plus d'informations, consultez la [spécification WebDriver](https://w3c.github.io/webdriver/#proxy).