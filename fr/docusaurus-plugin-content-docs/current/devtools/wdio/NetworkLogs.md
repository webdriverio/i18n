---
id: network-logs
title: Journaux réseau
description: "Inspectez chaque requête et réponse HTTP capturée par DevTools pendant un test pour déboguer les appels API, les payloads et les requêtes lentes."
---

Surveillez et inspectez toute l'activité réseau pendant vos tests. DevTools capture chaque requête et réponse HTTP, vous offrant une visibilité complète sur les appels API, le chargement des ressources et les temps réseau - exactement comme les DevTools du navigateur.

**Ce qui est capturé :**
- **Détails de la requête** - URL, méthode, en-têtes, paramètres de requête, corps de la requête
- **Données de réponse** - Code de statut, en-têtes de réponse, corps de la réponse, temps
- **Types de ressources** - Requêtes XHR/Fetch, scripts, feuilles de style, images, et plus encore
- **Métriques de performance** - Temps de requête, durée et cascade réseau (waterfall)

C'est inestimable pour déboguer les problèmes d'API, identifier les requêtes lentes, valider les payloads de données et comprendre le comportement réseau de votre application pendant les tests.

## Requêtes toujours en attente {#requests-still-waiting}

Une requête est listée lorsque le navigateur l'envoie, et sa ligne est complétée lorsque la réponse arrive. Une requête toujours en attente à la fin du test, comme une API lente sur laquelle le test a expiré, reste dans la liste sans statut, dans le tableau de bord et dans une trace rouverte, de sorte que la trace montre qu'elle a été envoyée. Une requête que le navigateur a abandonnée est listée comme ayant échoué avec son erreur, ce qu'une requête toujours en attente n'a jamais.

Sur Nightwatch sans son option `bidi`, le journal de performance de Chrome liste une requête dès qu'une lecture du journal montre son démarrage, et complète sa ligne lors de la lecture qui montre sa fin. Là où seul le Resource Timing de la page elle-même remplit l'onglet (voir ci-dessous), une requête apparaît une fois terminée.

## Avec WebDriver BiDi {#with-webdriver-bidi}

Les sessions Chrome et Firefox signalent chaque requête via WebDriver BiDi, avec les temps, le statut et les en-têtes du driver. BiDi ne signale aucun corps, donc un appel `fetch` / `XMLHttpRequest` effectué par la page est également enregistré par le patch du collecteur injecté, et sa ligne BiDi porte les corps de requête et de réponse lus par ce patch. La requête n'est toujours listée qu'une seule fois, sur chaque adaptateur. Un appel redirigé est une seule requête pour la page mais une ligne par saut : son corps de requête se trouve sur la ligne sous laquelle il a été envoyé (et sur la suivante lorsque la redirection le renvoie : un 307 ou 308, ou un 301 ou 302 pour tout sauf un `POST`), et son corps de réponse sur la ligne de la page sur laquelle il a abouti.

La ligne d'un chargement de page ou d'une soumission de formulaire porte également le HTML reçu en réponse. Les événements de BiDi n'incluent jamais de corps, donc chaque adaptateur enregistre un collecteur de données WebDriver BiDi lorsqu'il s'attache (WebdriverIO à nouveau après `reloadSession`) et lit la réponse de chaque page depuis le navigateur, jusqu'à 10 Mio par page. Seules les pages HTML servies en UTF-8 sont lues ; une redirection suivie par le navigateur, un PDF ouvert directement, les scripts, feuilles de style et images sont listés sans leur contenu. Un navigateur ou client sans collecteurs de données (WebdriverIO avant la version 10) liste les chargements de page comme auparavant.

## Sans WebDriver BiDi {#without-webdriver-bidi}

Safari et chaque session servie par Appium (Safari sur iOS, Chrome sur Android) n'exposent pas WebDriver BiDi, donc l'onglet Network y est rempli par la page elle-même, via le même collecteur injecté qui enregistre le DOM. Il utilise deux sources propres à la page :

- **Patch `fetch` / `XMLHttpRequest`** : chaque appel effectué par la page porte sa méthode, ses en-têtes, son statut et son corps.
- **Buffer Resource Timing** : chaque chargement effectué par le navigateur (le document, les scripts, les styles, les images, les polices) avec ses phases de temps et sa taille, ainsi qu'un statut sur Chromium. Le buffer est lu lorsque le collecteur s'installe, donc les chargements effectués avant son existence sont inclus.

Resource Timing ne peut pas voir les en-têtes ni les corps, et sur Safari il ne signale aucun statut. Chacune de ces lignes l'indique dans sa carte de détail, une ligne sans statut est colorée comme inconnue plutôt que comme échouée ou toujours en cours, et la colonne de méthode affiche un tiret là où le navigateur n'en nomme aucune. Dans une trace, l'entrée `trace.network` de la ligne porte `_source: "resource-timing"` et le `_resourceType` capturé, de sorte qu'une trace rouverte affiche la même ligne. Une requête vue par les deux sources n'est listée qu'une seule fois.

Lorsque BiDi sert la session, c'est-à-dire qu'il a délivré un événement réseau et n'a pas simplement accepté un abonnement, les lignes Resource Timing sont supprimées afin que chaque requête ne soit listée qu'une seule fois. Sur Nightwatch, le journal de performance de Chrome met à niveau ces lignes sur place avec les en-têtes et le statut dont il dispose.

Une session d'application native n'a pas de document, donc aucune des deux sources ne s'applique. Son réseau peut être lu depuis le plugin appium-interceptor à la place lorsque la session définit `appium:intercept: true` sur un serveur Appium 3 ; voir [Réseau des applications natives](/docs/devtools/mobile#native-app-network).

## Démo {#demo}

### 🌐 Journaux réseau {#-network-logs}
![Network Logs](/img/devtools/network-logs.gif)