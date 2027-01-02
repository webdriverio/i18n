---
id: configuration
title: Configuration
description: "Consultez toutes les options de configuration de WebDriver, de WebdriverIO en mode autonome et du testrunner WDIO, y compris tous les hooks du testrunner."
---

Selon le [type d'installation](/docs/setuptypes) (par exemple en utilisant les liaisons de protocole brutes, WebdriverIO en tant que package autonome ou le testrunner WDIO), un ensemble différent d'options est disponible pour contrôler l'environnement.

## Options WebDriver {#webdriver-options}

Les options suivantes sont définies lors de l'utilisation du package de protocole [`webdriver`](https://www.npmjs.com/package/webdriver) :

### protocol {#protocol}

<Option type="String" default="http">

Protocole à utiliser pour communiquer avec le serveur du driver.

</Option>

### hostname {#hostname}

<Option type="String" default="0.0.0.0">

Hôte de votre serveur de driver.

</Option>

### port {#port}

<Option type="Number" default="undefined">

Port sur lequel se trouve votre serveur de driver.

</Option>

### path {#path}

<Option type="String" default="/">

Chemin vers le point de terminaison du serveur de driver.

</Option>

### queryParams {#queryparams}

<Option type="Object" default="undefined">

Paramètres de requête transmis au serveur de driver.

</Option>

### user {#user}

<Option type="String" default="undefined">

Votre nom d'utilisateur du service cloud (fonctionne uniquement pour les comptes [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) ou [TestMu AI](https://www.testmuai.com/)). S'il est défini, WebdriverIO configurera automatiquement les options de connexion pour vous. Si vous n'utilisez pas de fournisseur cloud, cette option peut être utilisée pour vous authentifier auprès de tout autre backend WebDriver.

</Option>

### key {#key}

<Option type="String" default="undefined">

Votre clé d'accès ou clé secrète du service cloud (fonctionne uniquement pour les comptes [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) ou [TestMu AI](https://www.testmuai.com/)). Si elle est définie, WebdriverIO configurera automatiquement les options de connexion pour vous. Si vous n'utilisez pas de fournisseur cloud, cette option peut être utilisée pour vous authentifier auprès de tout autre backend WebDriver.

</Option>

### capabilities {#capabilities}

<Option type="Object" default="null">

Définit les capabilities que vous souhaitez exécuter dans votre session WebDriver. Consultez le [protocole WebDriver](https://w3c.github.io/webdriver/#capabilities) pour plus de détails.

En plus des capabilities basées sur WebDriver, vous pouvez appliquer des options spécifiques au navigateur et au fournisseur qui permettent une configuration plus poussée du navigateur ou de l'appareil distant. Celles-ci sont documentées dans la documentation du fournisseur correspondant, par exemple :

- `goog:chromeOptions` : pour [Google Chrome](https://chromedriver.chromium.org/capabilities#h.p_ID_106)
- `moz:firefoxOptions` : pour [Mozilla Firefox](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html)
- `ms:edgeOptions` : pour [Microsoft Edge](https://docs.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options#using-the-edgeoptions-class)
- `sauce:options` : pour [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#desktop-and-mobile-capabilities-sauce-specific--optional)
- `bstack:options` : pour [BrowserStack](https://www.browserstack.com/automate/capabilities?tag=selenium-4#)
- `selenoid:options` : pour [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)

De plus, un utilitaire pratique est l'[Automated Test Configurator](https://docs.saucelabs.com/basics/platform-configurator/) de Sauce Labs, qui vous aide à créer cet objet en sélectionnant d'un simple clic les capabilities souhaitées.

</Option>
**Exemple :**

```js
{
    browserName: 'chrome', // options : `chrome`, `edge`, `firefox`, `safari`
    browserVersion: '27.0', // version du navigateur
    platformName: 'Windows 10' // plateforme du système d'exploitation
}
```

Si vous exécutez des tests web ou natifs sur des appareils mobiles, `capabilities` diffère du protocole WebDriver. Consultez la [documentation Appium](https://appium.io/docs/en/latest/guides/caps/) pour plus de détails.

### logLevel {#loglevel}

<Option type="String" default="info" values="trace | debug | info | warn | error | silent">

Niveau de verbosité des logs.

</Option>

### outputDir {#outputdir}

<Option type="String" default="null">

Répertoire dans lequel stocker tous les fichiers de log du testrunner (y compris les logs des reporters et les logs `wdio`). S'il n'est pas défini, tous les logs sont envoyés vers `stdout`. Comme la plupart des reporters sont conçus pour écrire dans `stdout`, il est recommandé de n'utiliser cette option que pour les reporters spécifiques pour lesquels il est plus logique d'écrire le rapport dans un fichier (comme le reporter `junit`, par exemple).

En mode autonome, le seul log généré par WebdriverIO sera le log `wdio`.

</Option>

### connectionRetryTimeout {#connectionretrytimeout}

<Option type="Number" default="120000">

Délai d'expiration pour toute requête WebDriver vers un driver ou une grid.

</Option>

### connectionRetryCount {#connectionretrycount}

<Option type="Number" default="3">

Nombre maximal de nouvelles tentatives de requête vers le serveur WebDriver. Les défaillances réseau, les codes de statut HTTP pouvant être retentés et `unknown error` donnent lieu à une nouvelle tentative. La plupart des erreurs W3C bien formées, comme `session not created` ou `timeout`, n'en donnent pas lieu.

</Option>

### bidiResponseTimeout {#bidiresponsetimeout}

<Option type="Number" default="180000">

Délai d'expiration (en ms) pour qu'une commande WebDriver Bidi reçoive une réponse du navigateur. Augmentez-le si vous exécutez des commandes, par exemple [`execute`](/docs/api/browser/execute), qui prennent légitimement plus de temps que la valeur par défaut pour se résoudre ; sinon, WebdriverIO cesse d'attendre avant que le navigateur n'ait terminé.

`execute` s'arrête également au timeout `script` de la session (30 secondes par défaut, voir [`setTimeout`](/docs/api/browser/setTimeout)). Pour un timeout `script` plus long que `bidiResponseTimeout`, augmentez les deux.

</Option>

### bidiConnectTimeout {#bidiconnecttimeout}

<Option type="Number" default="10000">

Délai d'expiration (en ms) pour que le navigateur accepte la connexion WebDriver Bidi. Passé ce délai, la session continue avec WebDriver Classic, et les commandes exclusivement Bidi comme [`mock`](/docs/api/browser/mock) échouent. Augmentez-le si un navigateur occupé au démarrage, par exemple plusieurs navigateurs qui démarrent en même temps sur un runner de CI, accepte la connexion tardivement. Le même délai limite la vérification du serveur WebDriver Bidi dans une session de navigateur Appium : lorsque le serveur ne répond pas, la session continue avec WebDriver Classic et enregistre un avertissement.

Cette option s'applique aux sessions dans Node.js. Dans un navigateur, par exemple avec le [browser runner](/docs/runner#browser-runner), la connexion attend jusqu'à ce qu'elle s'ouvre ou échoue.

</Option>

### agent {#agent}

<Option type="Object" default={`{
    http: new http.Agent({ keepAlive: true }),
    https: new https.Agent({ keepAlive: true })
}`}>

Vous permet d'utiliser un [agent](https://www.npmjs.com/package/got#agent) ` http`/`https`/`http2` personnalisé pour effectuer des requêtes.

</Option>

### headers {#headers}

<Option type="Object" default={`{}`}>

Spécifiez des `headers` personnalisés à transmettre dans chaque requête WebDriver. Si votre Selenium Grid nécessite une authentification Basic, nous vous recommandons de transmettre un en-tête `Authorization` via cette option pour authentifier vos requêtes WebDriver, par exemple :

```ts wdio.conf.ts
import { Buffer } from 'buffer';
// Lire le nom d'utilisateur et le mot de passe depuis les variables d'environnement
const username = process.env.SELENIUM_GRID_USERNAME;
const password = process.env.SELENIUM_GRID_PASSWORD;

// Combiner le nom d'utilisateur et le mot de passe avec un deux-points comme séparateur
const credentials = `${username}:${password}`;
// Encoder les identifiants en Base64
const encodedCredentials = Buffer.from(credentials).toString('base64');

export const config: WebdriverIO.Config = {
    // ...
    headers: {
        Authorization: `Basic ${encodedCredentials}`
    }
    // ...
}
```

</Option>

### transformRequest {#transformrequest}

<Option type="(RequestOptions) => RequestOptions" default="none">

Fonction interceptant les [options de requête HTTP](https://github.com/sindresorhus/got#options) avant qu'une requête WebDriver ne soit effectuée

</Option>

### transformResponse {#transformresponse}

<Option type="(Response, RequestOptions) => Response" default="none">

Fonction interceptant les objets de réponse HTTP après l'arrivée d'une réponse WebDriver. La fonction reçoit l'objet de réponse original comme premier argument et les `RequestOptions` correspondantes comme second argument.

</Option>

### strictSSL {#strictssl}

<Option type="Boolean" default="true">

Indique s'il est requis que le certificat SSL soit valide.

</Option>

### enableDirectConnect {#enabledirectconnect}

<Option type="Boolean" default="true">

Indique s'il faut activer la [fonctionnalité de connexion directe d'Appium](https://appiumpro.com/editions/86-connecting-directly-to-appium-hosts-in-distributed-environments).
Elle n'a aucun effet si la réponse ne contient pas les clés appropriées alors que l'option est activée.

</Option>

### cacheDir {#cachedir}

<Option type="String" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

Le chemin vers la racine du répertoire de cache. Ce répertoire est utilisé pour stocker tous les drivers téléchargés lors d'une tentative de démarrage de session.

</Option>

### maskingPatterns {#maskingpatterns}

<Option type="String" default="undefined">

Pour une journalisation plus sécurisée, les expressions régulières définies avec `maskingPatterns` peuvent masquer les informations sensibles dans les logs.
 - Le format de la chaîne est une expression régulière avec ou sans flags (par exemple `/.../i`), séparée par des virgules pour plusieurs expressions régulières.
 - Pour plus de détails sur les motifs de masquage, consultez la [section Masking Patterns du README de WDIO Logger](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns).

</Option>
**Exemple :**

```js
{
    maskingPatterns: '/--key=([^ ]*)/i,/RESULT (.*)/'
}
```

## WebdriverIO {#webdriverio}

Les options suivantes (y compris celles listées ci-dessus) peuvent être utilisées avec WebdriverIO en mode autonome :

### automationProtocol {#automationprotocol}

<Option type="String" default="webdriver">

Définissez le protocole que vous souhaitez utiliser pour l'automatisation de votre navigateur. Actuellement, seul [`webdriver`](https://www.npmjs.com/package/webdriver) est pris en charge, car il s'agit de la principale technologie d'automatisation de navigateur utilisée par WebdriverIO.

Si vous souhaitez automatiser le navigateur à l'aide d'une autre technologie d'automatisation, assurez-vous de définir cette propriété sur un chemin qui se résout vers un module respectant l'interface suivante :

```ts
import type { Capabilities } from '@wdio/types';
import type { Client, AttachOptions } from 'webdriver';

export default class YourAutomationLibrary {
    /**
     * Démarre une session d'automatisation et renvoie une [monade](https://github.com/webdriverio/webdriverio/blob/940cd30939864bdbdacb2e94ee6e8ada9b1cc74c/packages/wdio-utils/src/monad.ts) WebdriverIO
     * avec les commandes d'automatisation correspondantes. Voir le package [webdriver](https://www.npmjs.com/package/webdriver)
     * comme implémentation de référence
     *
     * @param {Capabilities.RemoteConfig} options options WebdriverIO
     * @param {Function} hook permettant de modifier le client avant qu'il ne soit renvoyé par la fonction
     * @param {PropertyDescriptorMap} userPrototype permet à l'utilisateur d'ajouter des commandes de protocole personnalisées
     * @param {Function} customCommandWrapper permet de modifier l'exécution des commandes
     * @returns une instance de client compatible avec WebdriverIO
     */
    static newSession(
        options: Capabilities.RemoteConfig,
        modifier?: (...args: any[]) => any,
        userPrototype?: PropertyDescriptorMap,
        customCommandWrapper?: (...args: any[]) => any
    ): Promise<Client>;

    /**
     * permet à l'utilisateur de se rattacher à des sessions existantes
     * @optional
     */
    static attachToSession(
        options?: AttachOptions,
        modifier?: (...args: any[]) => any, userPrototype?: {},
        commandWrapper?: (...args: any[]) => any
    ): Client;

    /**
     * Modifie l'identifiant de session de l'instance et les capabilities du navigateur pour la nouvelle session
     * directement dans l'objet navigateur transmis
     *
     * @optional
     * @param   {object} instance  l'objet obtenu à partir d'une nouvelle session de navigateur.
     * @returns {string}           le nouvel identifiant de session du navigateur
     */
    static reloadSession(
        instance: Client,
        newCapabilities?: WebdriverIO.Capabilitie
    ): Promise<string>;
}
```

</Option>

### baseUrl {#baseurl}

<Option type="String" default="null">

Raccourcissez les appels à la commande `url` en définissant une URL de base.
- Si votre paramètre `url` commence par `/`, alors `baseUrl` est ajoutée en préfixe (sauf le chemin de `baseUrl`, s'il en a un).
- Si votre paramètre `url` ne commence ni par un schéma ni par `/` (comme `some/path`), alors la `baseUrl` complète est directement ajoutée en préfixe.

</Option>

### waitforTimeout {#waitfortimeout}

<Option type="Number" default="5000">

Délai d'expiration par défaut pour toutes les commandes `waitFor*`. (Notez le `f` minuscule dans le nom de l'option.) Ce délai affecte __uniquement__ les commandes commençant par `waitFor*` et leur temps d'attente par défaut.

Pour augmenter le délai d'expiration d'un _test_, veuillez consulter la documentation du framework.

</Option>

### waitforInterval {#waitforinterval}

<Option type="Number" default="100">

Intervalle par défaut utilisé par toutes les commandes `waitFor*` pour vérifier si un état attendu (par exemple la visibilité) a changé.

</Option>

### strictSelectors {#strictselectors}

<Option type="Boolean" default="true">

Fait en sorte que la commande [`$`](/docs/api/browser/$) lève une `StrictSelectorError` lorsque le sélecteur donné correspond à plus d'un élément, au lieu d'utiliser silencieusement la première correspondance. `$$` n'est pas concerné.

Vous pouvez désactiver ce comportement pour une seule requête en passant `{ strict: false }` comme second argument, par exemple `$('button', { strict: false })`.

Consultez le guide des [sélecteurs](/docs/selectors#strict-mode) pour plus de détails.

</Option>

### maxSpyCollectedBodySize {#maxspycollectedbodysize}

<Option type="Number" default="10485760 (10MB)">

Taille maximale du corps de réponse (en octets) pouvant être renvoyé lors de l'utilisation de la commande [`mock`](/docs/api/browser/mock). Utilisez `0` pour désactiver la collecte des données du contenu espionné.

</Option>

### region {#region}

<Option type="String" default="us" values="us | eu | us-west-1 | eu-central-1 | us-east-4 | asia-south-2 | staging">

Si vous exécutez vos tests sur Sauce Labs, vous pouvez choisir de les exécuter dans différents centres de données.
Utilisez les identifiants de région courts `us` (par défaut, correspond à `us-west-1`) ou `eu` (correspond à `eu-central-1`), ou directement les noms de région complets.

__Remarque :__ Cela n'a d'effet que si vous fournissez des options `user` et `key` liées à votre compte Sauce Labs.

</Option>
*(uniquement pour les VM et/ou les émulateurs/simulateurs, sauf `us-east-4` et `asia-south-2` qui hébergent uniquement des appareils réels)*

## Options du testrunner {#testrunner-options}

Les options suivantes (y compris celles listées ci-dessus) sont définies uniquement pour l'exécution de WebdriverIO avec le testrunner WDIO :

### specs {#specs}

<Option type="(String | String[])[]" default="[]">

Définissez les specs pour l'exécution des tests. Vous pouvez soit spécifier un motif glob pour faire correspondre plusieurs fichiers à la fois, soit englober un glob ou un ensemble de chemins dans un tableau pour les exécuter au sein d'un seul processus worker. Tous les chemins sont considérés comme relatifs au chemin du fichier de configuration.

</Option>

### exclude {#exclude}

<Option type="String[]" default="[]">

Exclut des specs de l'exécution des tests. Tous les chemins sont considérés comme relatifs au chemin du fichier de configuration.

</Option>

### suites {#suites}

<Option type="Object" default={`{}`}>

Un objet décrivant différentes suites, que vous pouvez ensuite spécifier avec l'option `--suite` de la CLI `wdio`.

</Option>

### capabilities {#capabilities-1}

<Option type="Object|Object[]" default={`[{ 'wdio:maxInstances': 5, browserName: 'firefox' }]`}>

Identique à la section `capabilities` décrite ci-dessus, avec en plus la possibilité de spécifier soit un objet [multi-remote](/docs/multiremote), soit plusieurs sessions WebDriver dans un tableau pour une exécution en parallèle.

Vous pouvez appliquer les mêmes capabilities spécifiques aux fournisseurs et aux navigateurs que celles définies [ci-dessus](/docs/configuration#capabilities).

</Option>

### maxInstances {#maxinstances}

<Option type="Number" default="100">

Nombre maximal total de workers exécutés en parallèle.

__Remarque :__ ce nombre peut atteindre `100` lorsque les tests sont exécutés chez des fournisseurs externes, comme sur les machines de Sauce Labs. Dans ce cas, les tests ne sont pas exécutés sur une seule machine, mais sur plusieurs VM. Si les tests doivent être exécutés sur une machine de développement locale, utilisez un nombre plus raisonnable, comme `3`, `4` ou `5`. Il s'agit essentiellement du nombre de navigateurs qui seront démarrés simultanément et exécuteront vos tests en même temps ; cela dépend donc de la quantité de RAM de votre machine et du nombre d'autres applications qui y sont exécutées.

Vous pouvez également appliquer `maxInstances` au sein de vos objets de capabilities à l'aide de la capability `wdio:maxInstances`. Cela limitera le nombre de sessions parallèles pour cette capability en particulier.

</Option>

### maxInstancesPerCapability {#maxinstancespercapability}

<Option type="Number" default="100">

Nombre maximal total de workers exécutés en parallèle par capability.

</Option>

### injectGlobals {#injectglobals}

<Option type="Boolean" default="true">

Insère les globales de WebdriverIO (par exemple `browser`, `$` et `$$`) dans l'environnement global.
Si vous la définissez à `false`, vous devez importer depuis `@wdio/globals`, par exemple :

```ts
import { browser, $, $$, expect } from '@wdio/globals'
```

Remarque : WebdriverIO ne gère pas l'injection des globales spécifiques au framework de test.

</Option>

### bail {#bail}

<Option type="Number" default="0 (don't bail; run all tests)">

Si vous souhaitez que votre exécution de tests s'arrête après un nombre spécifique d'échecs, utilisez `bail`.
(La valeur par défaut est `0`, ce qui exécute tous les tests quoi qu'il arrive.) **Remarque :** Dans ce contexte, un test correspond à l'ensemble des tests d'un seul fichier de spec (avec Mocha ou Jasmine) ou à l'ensemble des étapes d'un fichier de feature (avec Cucumber). Si vous souhaitez contrôler le comportement de `bail` au sein des tests d'un seul fichier, consultez les options de [framework](frameworks) disponibles.

</Option>

### globalTimeout {#globaltimeout}

<Option type="Number" default="0 (no limit)">

Durée maximale en millisecondes que peut prendre l'exécution des tests. Le temps est compté à partir du moment où le premier fichier de spec démarre, donc `onPrepare` et la configuration du driver ne sont pas comptabilisés.

Lorsque le temps est écoulé, WebdriverIO ne démarre plus aucun fichier de spec, met fin aux sessions WebDriver de ceux en cours d'exécution, arrête leurs workers, exécute les hooks `onComplete` et se termine avec le code `1`. Les fichiers de spec arrêtés sont signalés comme ayant échoué et ne sont pas retentés. Définissez-le quelques minutes en dessous du timeout de votre job de CI, afin que les reporters qui génèrent leur rapport dans `onComplete`, par exemple le reporter Allure, aient encore le temps de l'écrire avant que le job de CI ne soit arrêté. Il est ignoré en mode watch.

Un worker arrêté dispose de 5 secondes pour terminer ses hooks et ses reporters. Un fichier de spec qui attend le navigateur échoue à sa commande suivante et signale cet échec. Un fichier de spec qui n'attend pas le navigateur, par exemple pendant un long `browser.pause()`, est interrompu comme avec `Ctrl+C`, et ses reporters peuvent ne pas avoir écrit de rapport pour lui. L'arrêt de l'exécution peut prendre jusqu'à 15 secondes, prévoyez donc également de la marge pour cela.

Avec un framework qui exécute lui-même les fichiers de spec, par exemple `vitest`, WebdriverIO annule l'exécution du framework lorsque le temps est écoulé. Les tests qui ne sont pas terminés ne sont pas signalés comme ayant échoué, mais l'exécution se termine tout de même avec le code `1`.

```ts
export const config: WebdriverIO.Config = {
    // ...
    // le job de CI est arrêté au bout de 60 minutes, on laisse 5 minutes pour les rapports
    globalTimeout: 55 * 60 * 1000,
}
```

Vous pouvez également le passer en ligne de commande : `npx wdio run wdio.conf.ts --globalTimeout 3300000`.

</Option>

### specFileRetries {#specfileretries}

<Option type="Number" default="0">

Le nombre de fois qu'un fichier de spec entier doit être retenté lorsqu'il échoue dans son ensemble.

</Option>

### specFileRetriesDelay {#specfileretriesdelay}

<Option type="Number" default="0">

Délai en secondes entre les tentatives de réexécution d'un fichier de spec

</Option>

### specFileRetriesDeferred {#specfileretriesdeferred}

<Option type="Boolean" default="true">

Indique si les fichiers de spec retentés doivent l'être immédiatement ou être reportés à la fin de la file d'attente.

</Option>

### groupLogsByTestSpec {#grouplogsbytestspec}

<Option type="Boolean" default="false">

Choisissez le mode d'affichage des logs.

Si la valeur est `false`, les logs des différents fichiers de test seront affichés en temps réel. Notez que cela peut entraîner un mélange des sorties de logs de différents fichiers lors d'une exécution en parallèle.

Si la valeur est `true`, les sorties de logs seront regroupées par spec de test et affichées uniquement lorsque la spec de test sera terminée.

Par défaut, la valeur est `false`, de sorte que les logs sont affichés en temps réel.

</Option>

### autoAssertOnTestEnd {#autoassertontestend}

<Option type="Boolean" default="true">

Contrôle si WebdriverIO vérifie automatiquement toutes les assertions souples (soft assertions) à la fin de chaque test. Si la valeur est `true`, toutes les assertions souples accumulées seront automatiquement vérifiées et feront échouer le test si l'une d'elles a échoué. Si la valeur est `false`, vous devez appeler `expect.assertSoftFailures()` pour vérifier les assertions souples.

</Option>

### services {#services}

<Option type="String[]|Object[]" default="[]">

Les services prennent en charge une tâche spécifique dont vous ne souhaitez pas vous occuper. Ils enrichissent votre configuration de test avec un effort quasi nul.

</Option>

### snapshots {#snapshots}

<Option type="(String | [String, Object] | Object)[]" default="[]">

Fournisseurs de sélecteurs que `wdio session` utilise pour construire les sélecteurs d'éléments. Le testrunner ne lit pas cette option. Les candidats des fournisseurs sont classés avant ceux intégrés. Une entrée est l'une des suivantes :

- un chemin de fichier, relatif au fichier de configuration, par exemple `'./selectors/e2e.mjs'` ;
- un nom de package, qui charge `<package>/selector-provider`, ou l'export par défaut du package lorsqu'il ne possède pas un tel export. Un nom simple comme `'e2e-tools'` essaie d'abord `@wdio/e2e-tools-service/selector-provider` et `wdio-e2e-tools-service/selector-provider` ;
- un tuple `[path, options]`, par exemple `['./selectors/e2e.mjs', { attribute: 'data-e2e' }]`. Un export par défaut qui est une fonction est appelé avec les options et renvoie un fournisseur ou un tableau de fournisseurs ;
- un objet fournisseur en ligne, `{ name, attributes?, candidates?, locator? }`.

Les [`services`](#services) sont également examinés à la recherche d'un export `<package>/selector-provider` et ignorés lorsqu'ils n'en ont pas.

`candidates` et `locator` s'exécutent dans la page, ils doivent donc être autonomes : pas de closures sur des variables externes ni d'imports. Les méthodes génératrices et les méthodes avec des noms calculés sont rejetées à l'ouverture de la session. Une fonction `candidates` peut renvoyer une promesse ; une promesse qui prend plus de 2 secondes ne fournit aucun candidat.

Un sélecteur `name:arg` est résolu via le `locator` du fournisseur au moyen de `custom$`, donc seul un fournisseur possédant un `locator` accepte cette forme. Tout autre sélecteur renvoyé par une fonction `candidates` doit être un sélecteur CSS correspondant à exactement un élément ; la page le vérifie avec `querySelectorAll`, donc les sélecteurs WebdriverIO comme `aria/Save` ou XPath sont écartés. Renvoyez-les plutôt via `name:arg` et un `locator`. Les noms des fournisseurs doivent être uniques entre `snapshots`, `services` et `--selector-provider`.

```js
snapshots: [
    'e2e-tools',
    ['./selectors/ui5.mjs', { attribute: 'data-ui5' }],
    { name: 'e2e', attributes: ['data-e2e'] }
]
```

</Option>

### framework {#framework}

<Option type="String" default="mocha" values="mocha | jasmine | cucumber | vitest">

Définit le framework de test à utiliser par le testrunner WDIO.

</Option>

### mochaOpts, jasmineOpts et cucumberOpts {#mochaopts-jasmineopts-and-cucumberopts}

<Option type="Object" default={`{ timeout: 10000 }`}>

Options spécifiques au framework. Consultez la documentation de l'adaptateur du framework pour connaître les options disponibles. Pour en savoir plus, consultez [Frameworks](frameworks). Avec Vitest, la clé est [`vitestOpts`](./VitestFramework.md#configuration).

</Option>

### cucumberFeaturesWithLineNumbers {#cucumberfeatureswithlinenumbers}

<Option type="String[]" default="[]">

Liste des features Cucumber avec numéros de ligne (lors de l'[utilisation du framework Cucumber](./Frameworks.md#using-cucumber)).

</Option>

### reporters {#reporters}

<Option type="String[]|Object[]" default="[]">

Liste des reporters à utiliser. Un reporter peut être soit une chaîne, soit un tableau de la forme
`['reporterName', { /* reporter options */}]` où le premier élément est une chaîne contenant le nom du reporter et le second un objet contenant les options du reporter.

</Option>
Exemple :

```js
reporters: [
    'dot',
    'spec'
    ['junit', {
        outputDir: `${__dirname}/reports`,
        otherOption: 'foobar'
    }]
]
```

### reporterSyncInterval {#reportersyncinterval}

<Option type="Number" default="100 (ms)">

Détermine l'intervalle auquel les reporters doivent vérifier s'ils sont synchronisés lorsqu'ils écrivent leurs logs de manière asynchrone (par exemple si les logs sont envoyés en flux vers un fournisseur tiers).

</Option>

### reporterSyncTimeout {#reportersynctimeout}

<Option type="Number" default="5000 (ms)">

Détermine le temps maximal dont disposent les reporters pour terminer l'envoi de tous leurs logs avant qu'une erreur ne soit levée par le testrunner.

</Option>

### execArgv {#execargv}

<Option type="String[]" default="null">

Arguments Node à spécifier lors du lancement des processus enfants.

</Option>

### cpuProf {#cpuprof}

<Option type="Boolean" default="false">

Active le profilage CPU pour le processus worker. Le profil sera généré automatiquement lorsque le processus worker se terminera.

</Option>

### heapProf {#heapprof}

<Option type="Boolean" default="false">

Active le profilage du tas (heap) pour le processus worker. Le snapshot sera généré automatiquement lorsque le processus worker se terminera (utilise le profileur de tas par échantillonnage).

</Option>

### profileOutputDir {#profileoutputdir}

<Option type="String" default="./profiles">

Répertoire dans lequel les profils CPU (`.cpuprofile`) et les profils de tas (`.heapprofile`) seront enregistrés.

</Option>

### filesToWatch {#filestowatch}

<Option type="String[]" default="[]">

Une liste de motifs de chaînes prenant en charge les globs, qui indiquent au testrunner de surveiller en plus d'autres fichiers, par exemple les fichiers de l'application, lorsqu'il est exécuté avec le flag `--watch`. Par défaut, le testrunner surveille déjà tous les fichiers de spec.

</Option>

### updateSnapshots {#updatesnapshots}

<Option type="'new' | 'all' | 'none'" default="'none' when the CI environment variable is nonempty, otherwise 'new'">

Cette option contrôle la manière dont les assertions gèrent les snapshots manquants ou modifiés, y compris les snapshots en ligne.

- `'new'` ajoute les snapshots manquants. Une différence avec un snapshot existant fait échouer l'assertion.
- `'all'` ajoute les snapshots manquants et met à jour ceux qui diffèrent.
- `'none'` laisse les snapshots inchangés. Un snapshot manquant ou différent fait échouer l'assertion.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    updateSnapshots: 'none'
}
```

Pour mettre à jour les snapshots intentionnellement, exécutez `wdio run wdio.conf.ts --updateSnapshots all` (ou `-s all`). Passer `-s` sans valeur sélectionne `'all'`.

</Option>

### resolveSnapshotPath {#resolvesnapshotpath}

<Option type="(testPath: string, snapExtension: string) => string" default="stores snapshot files in __snapshots__ directory next to test file">

Remplace le chemin par défaut des snapshots. Par exemple, pour stocker les snapshots à côté des fichiers de test.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    resolveSnapshotPath: (testPath, snapExtension) => testPath + snapExtension,
}
```

</Option>

### tsConfigPath {#tsconfigpath}

<Option type="String" default="null">

WDIO utilise `tsx` pour compiler les fichiers TypeScript. Votre TSConfig est automatiquement détecté à partir du répertoire de travail courant, mais vous pouvez spécifier un chemin personnalisé ici ou en définissant la variable d'environnement TSX_TSCONFIG_PATH.

Consultez la documentation de `tsx` : https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path

</Option>

### displayServerEnabled {#displayserverenabled}

<Option type="Boolean" default="true">

Démarre un affichage virtuel pour l'exécution sous Linux lorsque ni `DISPLAY` ni `WAYLAND_DISPLAY` ne sont définis. Définissez-la à `false` lorsque vous exécutez en mode headless ou uniquement sur un service cloud ou une grid distante. Elle contrôle uniquement le démarrage d'un serveur d'affichage : lorsque seul `WAYLAND_DISPLAY` est défini, le testrunner définit tout de même `XDG_SESSION_TYPE`, `GDK_BACKEND` et `ELECTRON_OZONE_PLATFORM_HINT` à `wayland` pour l'exécution. Voir [Headless & serveurs d'affichage](/docs/headless-and-display-servers).

</Option>

### displayServer {#displayserver}

<Option type="String" default="auto" values="auto | wayland | xvfb">

Le serveur d'affichage à démarrer. `auto` essaie Weston et se rabat sur Xvfb lorsque Weston est absent ou ne parvient pas à démarrer. `wayland` et `xvfb` n'essaient que le serveur correspondant.

</Option>

### displayServerAutoInstall {#displayserverautoinstall}

<Option type="Boolean" default="false">

Installe un serveur d'affichage manquant avec le gestionnaire de paquets du système lorsqu'aucun serveur installé ne démarre.

</Option>

### displayServerAutoInstallMode {#displayserverautoinstallmode}

<Option type="String" default="sudo" values="root | sudo">

Mode d'exécution de l'installation intégrée : `root` n'installe que lorsque le processus s'exécute en tant que root, `sudo` utilise `sudo -n` en mode non interactif lorsqu'il ne s'exécute pas en tant que root, ou installe sans lui lorsque `sudo` n'est pas installé.

</Option>

### displayServerAutoInstallCommand {#displayserverautoinstallcommand}

<Option type="String | String[]">

Une commande à exécuter à la place de l'installation intégrée, telle quelle et sans `sudo`. Elle ne s'exécute qu'avec `displayServerAutoInstall: true`. Une chaîne s'exécute dans un shell, un tableau s'exécute sans shell. Avec `auto`, elle s'exécute d'abord pour Weston, puis à nouveau pour Xvfb uniquement si Weston n'est toujours pas disponible ou ne parvient pas à démarrer, et que Xvfb est toujours absent. Définissez `displayServer` sur le serveur qu'elle installe pour éviter la tentative avec l'autre serveur.

</Option>

### displayServerWidth {#displayserverwidth}

<Option type="Number" default="1920">

Largeur de l'écran de l'affichage virtuel en pixels.

</Option>

### displayServerHeight {#displayserverheight}

<Option type="Number" default="1080">

Hauteur de l'écran de l'affichage virtuel en pixels.

</Option>

### displayServerDepth {#displayserverdepth}

<Option type="Number" default="24">

Profondeur de couleur de l'affichage virtuel. Xvfb uniquement.

</Option>

## Hooks {#hooks}

Le testrunner WDIO vous permet de définir des hooks qui se déclenchent à des moments précis du cycle de vie des tests. Cela permet d'effectuer des actions personnalisées (par exemple prendre une capture d'écran si un test échoue).

Chaque hook reçoit en paramètre des informations spécifiques sur le cycle de vie (par exemple des informations sur la suite de tests ou sur le test). Pour en savoir plus sur toutes les propriétés des hooks, consultez [notre exemple de configuration](https://github.com/webdriverio/webdriverio/blob/master/examples/wdio.conf.js#L183-L326).

**Remarque :** Certains hooks (`onPrepare`, `onWorkerStart`, `onWorkerEnd` et `onComplete`) sont exécutés dans un processus différent et ne peuvent donc pas partager de données globales avec les autres hooks qui s'exécutent dans le processus worker.

**Erreurs qu'aucun test ne signale :** avec Jasmine et Cucumber, une promesse rejetée alors qu'aucun test ou étape n'est en cours d'exécution, avant la fin du worker (par exemple une commande sans `await` dans le dernier hook `afterEach`, ou dans le hook `after`), fait échouer l'exécution, et le worker l'enregistre sous la forme `Unhandled promise rejection that no test reports`. Le worker continue, donc les reporters écrivent toujours leurs rapports. Si un hook attend cette promesse, le worker se termine 60 secondes après sa dernière activité, également avec ses rapports. Une erreur levée alors qu'aucun test ou étape n'est en cours d'exécution (par exemple dans un timer) après le démarrage des tests met immédiatement fin au worker, avec ses rapports. Lorsque le worker se termine de cette manière, les hooks qui n'ont pas encore été exécutés (par exemple `after` ou `afterSession`) ne s'exécutent pas. Avant le démarrage des tests (dans les hooks `beforeSession` et `before`, ou pendant le démarrage de la session), une erreur levée met immédiatement fin au worker sans rapports, car aucun test n'a encore été exécuté, et une promesse rejetée suit les règles ci-dessus. Pendant l'exécution des tests Mocha, Mocha gère lui-même ces erreurs : il ignore un rejet non géré, et une erreur levée après l'exécution met fin au worker. Le browser runner (`runner: 'browser'`) n'applique pas ces règles.

### onPrepare {#onprepare}

Est exécuté une seule fois avant le lancement de tous les workers.

Paramètres :

- `config` (`object`) : objet de configuration WebdriverIO
- `param` (`object[]`) : liste des détails des capabilities

### onWorkerStart {#onworkerstart}

Est exécuté avant la création d'un processus worker et peut être utilisé pour initialiser un service spécifique pour ce worker ainsi que pour modifier les environnements d'exécution de manière asynchrone.

Paramètres :

- `cid` (`string`) : identifiant de capability (par exemple 0-0)
- `caps` (`object`) : contient les capabilities de la session qui sera créée dans le worker
- `specs` (`string[]`) : specs à exécuter dans le processus worker
- `args` (`object`) : objet qui sera fusionné avec la configuration principale une fois le worker initialisé
- `execArgv` (`string[]`) : liste des arguments de type chaîne transmis au processus worker

### onWorkerEnd {#onworkerend}

Est exécuté juste après la fin d'un processus worker.

Paramètres :

- `cid` (`string`) : identifiant de capability (par exemple 0-0)
- `exitCode` (`number`) : 0 - succès, 1 - échec. Un worker terminé par un signal renvoie à la place `128` + le numéro du signal, par exemple `139` pour un `SIGSEGV`
- `specs` (`string[]`) : specs à exécuter dans le processus worker
- `retries` (`number`) : nombre de nouvelles tentatives au niveau des specs utilisées, tel que défini dans [_« Ajouter des nouvelles tentatives par fichier de spec »_](./Retry.md#add-retries-on-a-per-specfile-basis)
- `signal` (`string`) : signal ayant terminé le worker, par exemple `SIGSEGV`, ou `null` s'il s'est terminé de lui-même

### beforeSession {#beforesession}

Est exécuté juste avant l'initialisation de la session webdriver et du framework de test. Il vous permet de manipuler les configurations en fonction de la capability ou de la spec.

Paramètres :

- `config` (`object`) : objet de configuration WebdriverIO
- `caps` (`object`) : contient les capabilities de la session qui sera créée dans le worker
- `specs` (`string[]`) : specs à exécuter dans le processus worker

### before {#before}

Est exécuté avant le début de l'exécution des tests. À ce stade, vous avez accès à toutes les variables globales comme `browser`. C'est l'endroit idéal pour définir des commandes personnalisées.

Paramètres :

- `caps` (`object`) : contient les capabilities de la session qui sera créée dans le worker
- `specs` (`string[]`) : specs à exécuter dans le processus worker
- `browser` (`object`) : instance de la session navigateur/appareil créée

### beforeSuite {#beforesuite}

Hook exécuté avant le démarrage de la suite (dans Mocha/Jasmine uniquement)

Paramètres :

- `suite` (`object`) : détails de la suite

### beforeHook {#beforehook}

Hook exécuté *avant* le démarrage d'un hook au sein de la suite (par exemple exécuté avant l'appel de beforeEach dans Mocha)

Paramètres :

- `test` (`object`) : détails du test
- `context` (`object`) : contexte du test (représente l'objet World dans Cucumber)

### afterHook {#afterhook}

Hook exécuté *après* la fin d'un hook au sein de la suite (par exemple exécuté après l'appel de afterEach dans Mocha)

Paramètres :

- `test` (`object`) : détails du test
- `context` (`object`) : contexte du test (représente l'objet World dans Cucumber)
- `result` (`object`) : résultat du hook (contient les propriétés `error`, `result`, `duration`, `passed`, `retries`)

### beforeTest {#beforetest}

Fonction à exécuter avant un test (dans Mocha, Jasmine et Vitest uniquement).

Paramètres :

- `test` (`object`) : détails du test
- `context` (`object`) : objet de portée avec lequel le test a été exécuté

Dans Mocha et Jasmine, lever une [`SevereServiceError`](./CustomServices.md#service-error-handling) dans ce hook fait échouer le test : son corps n'est pas exécuté, tandis que `afterTest` est tout de même appelé avec l'erreur.

### beforeCommand {#beforecommand}

S'exécute avant l'exécution d'une commande WebdriverIO. Pour une commande d'élément, il s'exécute avant que WebdriverIO n'attende l'élément (voir [Attente automatique](./AutoWait.md)).

Paramètres :

- `commandName` (`string`) : nom de la commande
- `args` (`*`) : arguments que la commande recevrait

### afterCommand {#aftercommand}

S'exécute après l'exécution d'une commande WebdriverIO. Pour une commande d'élément, il s'exécute après l'attente de l'élément. Lorsque WebdriverIO retente une commande d'élément (par exemple après un élément obsolète), le hook reçoit le résultat ou l'erreur de la dernière tentative.

Paramètres :

- `commandName` (`string`) : nom de la commande
- `args` (`*`) : arguments que la commande recevrait
- `result` (`*`) : résultat de la commande
- `error` (`Error`) : objet d'erreur, le cas échéant

### afterTest {#aftertest}

Fonction à exécuter après la fin d'un test (dans Mocha, Jasmine et Vitest). Elle s'exécute également après qu'un test a dépassé son délai d'expiration. Avec Mocha, le test suivant démarre après la fin de ce hook (Mocha l'attend jusqu'à un timeout supplémentaire du test, voir [Timeouts](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)).

Paramètres :

- `test` (`object`) : détails du test
- `context` (`object`) : objet de portée avec lequel le test a été exécuté
- `result.error` (`Error`) : objet d'erreur si le test échoue, sinon `undefined`
- `result.result` (`Any`) : objet renvoyé par la fonction de test
- `result.duration` (`Number`) : durée du test
- `result.passed` (`Boolean`) : true si le test a réussi, sinon false
- `result.retries` (`Object`) : informations sur les nouvelles tentatives d'un test individuel, telles que définies pour [Mocha et Jasmine](./Retry.md#rerun-single-tests-in-jasmine-or-mocha) ainsi que pour [Cucumber](./Retry.md#rerunning-in-cucumber), par exemple `{ attempts: 0, limit: 0 }`, voir
- `result` (`object`) : résultat du hook (contient les propriétés `error`, `result`, `duration`, `passed`, `retries`)

Dans Mocha et Jasmine, lever une [`SevereServiceError`](./CustomServices.md#service-error-handling) dans ce hook fait échouer un test qui a réussi, par exemple si le navigateur a enregistré des erreurs pendant le test. Un test qui a déjà échoué conserve sa propre erreur, et un test ignoré reste ignoré. Tous les hooks `afterTest` sont appelés avant que le test ne soit marqué comme échoué, ils reçoivent donc toujours `result.passed` à `true`.

### afterSuite {#aftersuite}

Hook exécuté après la fin de la suite (dans Mocha/Jasmine uniquement)

Paramètres :

- `suite` (`object`) : détails de la suite

### after {#after}

Est exécuté une fois tous les tests terminés. Vous avez toujours accès à toutes les variables globales du test.

Paramètres :

- `result` (`number`) : 0 - test réussi, 1 - test échoué
- `caps` (`object`) : contient les capabilities de la session qui sera créée dans le worker
- `specs` (`string[]`) : specs à exécuter dans le processus worker

### afterSession {#aftersession}

Est exécuté juste après la fin de la session webdriver.

Paramètres :

- `config` (`object`) : objet de configuration WebdriverIO
- `caps` (`object`) : contient les capabilities de la session qui sera créée dans le worker
- `specs` (`string[]`) : specs à exécuter dans le processus worker

### onComplete {#oncomplete}

Est exécuté après l'arrêt de tous les workers, lorsque le processus est sur le point de se terminer. Une erreur levée dans le hook onComplete entraînera l'échec de l'exécution des tests.

Paramètres :

- `exitCode` (`number`) : 0 - succès, 1 - échec
- `config` (`object`) : objet de configuration WebdriverIO
- `caps` (`object`) : contient les capabilities de la session qui sera créée dans le worker
- `result` (`object`) : objet de résultats contenant les résultats des tests

### onReload {#onreload}

Est exécuté lorsqu'un rafraîchissement se produit.

Paramètres :

- `oldSessionId` (`string`) : identifiant de session de l'ancienne session
- `newSessionId` (`string`) : identifiant de session de la nouvelle session

### beforeFeature {#beforefeature}

S'exécute avant une Feature Cucumber.

Paramètres :

- `uri` (`string`) : chemin vers le fichier de feature
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)) : objet feature Cucumber

### afterFeature {#afterfeature}

S'exécute après une Feature Cucumber.

Paramètres :

- `uri` (`string`) : chemin vers le fichier de feature
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)) : objet feature Cucumber

### beforeScenario {#beforescenario}

S'exécute avant un Scenario Cucumber.

Paramètres :

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)) : objet world contenant des informations sur le pickle et l'étape de test
- `context` (`object`) : objet World de Cucumber

### afterScenario {#afterscenario}

S'exécute après un Scenario Cucumber.

Paramètres :

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)) : objet world contenant des informations sur le pickle et l'étape de test
- `result` (`object`) : objet de résultats contenant les résultats du scénario
- `result.passed` (`boolean`) : true si le scénario a réussi
- `result.error` (`string`) : pile d'erreur si le scénario a échoué
- `result.duration` (`number`) : durée du scénario en millisecondes
- `context` (`object`) : objet World de Cucumber

### beforeStep {#beforestep}

S'exécute avant une Step Cucumber.

Paramètres :

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)) : objet step Cucumber
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)) : objet scénario Cucumber
- `context` (`object`) : objet World de Cucumber

### afterStep {#afterstep}

S'exécute après une Step Cucumber.

Paramètres :

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)) : objet step Cucumber
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)) : objet scénario Cucumber
- `result` : (`object`) : objet de résultats contenant les résultats de l'étape
- `result.passed` (`boolean`) : true si le scénario a réussi
- `result.error` (`string`) : pile d'erreur si le scénario a échoué
- `result.duration` (`number`) : durée du scénario en millisecondes
- `context` (`object`) : objet World de Cucumber

### beforeAssertion {#beforeassertion}

Hook exécuté avant qu'une assertion WebdriverIO ne se produise.

Paramètres :

- `params` : informations sur l'assertion
- `params.matcherName` (`string`) : nom du matcher appelé par le test (par exemple `toHaveTitle`). Pour un alias, il s'agit du nom de l'alias (par exemple `toBeExisting`, et non `toExist`).
- `params.expectedValue` : valeur transmise au matcher
- `params.options` : options de l'assertion

### afterAssertion {#afterassertion}

Hook exécuté après qu'une assertion WebdriverIO s'est produite.

Paramètres :

- `params` : informations sur l'assertion
- `params.matcherName` (`string`) : nom du matcher appelé par le test (par exemple `toHaveTitle`). Pour un alias, il s'agit du nom de l'alias (par exemple `toBeExisting`, et non `toExist`).
- `params.expectedValue` : valeur transmise au matcher
- `params.options` : options de l'assertion
- `params.result` (`object`) : résultat du matcher, avec `pass` (`boolean`) et `message()`. `pass` vaut `true` lorsque la valeur correspond à la valeur attendue, y compris avec `.not` : avec `.not`, l'assertion réussit lorsque `pass` vaut `false`.