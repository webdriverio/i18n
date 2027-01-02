---
id: preserve-and-rerun
title: Préserver et relancer (Comparer)
description: "Capturez un instantané d'une exécution en échec et relancez le test en un clic avec Préserver et relancer, puis comparez les deux exécutions pour identifier ce qui a changé."
---

Lorsqu'un test échoue, la boucle de débogage habituelle consiste à le relancer, puis à comparer deux murs de logs pour déterminer ce qui a changé. Preserve & Rerun réduit tout cela à un seul clic. Il **capture un instantané de l'exécution en échec et ré-exécute le test en une seule action**, puis affiche les deux exécutions côte à côte dans une vue **Compare** alignée commande par commande - vous voyez ainsi exactement où les deux ont divergé sans rien relire.

C'est le moyen le plus rapide de diagnostiquer un test instable (flaky) : la commande qui s'est comportée différemment entre la réussite et l'échec est mise en évidence pour vous, ainsi que l'assertion qui a échoué.

Disponible sur tous les adaptateurs - **WebdriverIO**, **[Selenium WebDriver](/docs/devtools/selenium)** (JavaScript et Python) et **[Nightwatch.js](/docs/devtools/nightwatch)**. Le filtre de relance diffère selon le framework (WebdriverIO `--spec` plus un grep, Selenium `--grep` / `--testNamePattern`, Nightwatch `DEVTOOLS_RERUN_LABEL`, identifiants de nœuds pytest) ; le tableau de bord est identique.

## Démo {#demo}

![Preserve & Rerun Demo](/img/devtools/preserve-rerun.gif)

## Fonctionnement {#how-it-works}

1. Exécutez vos tests normalement. Lorsqu'un test se termine à l'état **failed**, survolez sa ligne dans la barre latérale.
2. Une icône bug-play (🐞▶) apparaît à côté du bouton de relance ▶ habituel. Elle ne s'affiche que sur les lignes de test/suite en échec, là où une relance simple est déjà prise en charge (par ex. les scénarios Cucumber sur la ligne du scénario, les tests Mocha/Jasmine sur la ligne du test ou de la suite).
3. Cliquez dessus. DevTools capture un instantané de l'exécution en échec, puis relance uniquement ce test avec les réponses réseau enregistrées lors de l'exécution en échec (voir [Rejouer le réseau enregistré, ou relancer en direct](#replay-the-recorded-network-or-rerun-live)).
4. L'onglet **Compare** s'ouvre avec les deux exécutions alignées par commande. Le point de divergence et l'erreur d'assertion (**Expected vs Received**) sont signalés.

## Rejouer le réseau enregistré, ou relancer en direct {#replay-the-recorded-network-or-rerun-live}

Preserve & Rerun relance l'échec tel qu'il s'est produit : avec les réponses réseau enregistrées lors de l'exécution en échec. Une fois que vous avez choisi **Rerun live** dans Compare, Preserve & Rerun sur ce test relance également en direct, jusqu'à ce que vous choisissiez de nouveau **Replay network**. L'onglet **Compare** relance ensuite le test par rapport à cette même référence, aussi souvent que vous le souhaitez, de deux manières :

- **Replay network** le relance en répondant à chaque appel `fetch` / `XMLHttpRequest` à partir de l'enregistrement de la référence plutôt que du serveur. Un appel est mis en correspondance par méthode et URL, ainsi que par le nombre de fois où le test l'avait effectué, de sorte que le troisième appel à un endpoint reçoit la troisième réponse enregistrée. Le comptage commence au démarrage du test, donc les requêtes effectuées par la mise en place de la session et les hooks `before` ne sont pas affectées. Dans Firefox, les chargements de page et les soumissions de formulaires sont également rejoués.
- **Rerun live** relance le test contre le vrai serveur.

Compare met en évidence le bouton d'où provient la dernière exécution. Lancez les deux et interprétez-les ensemble :

| Rerun live | Replay network | Ce que cela vous indique |
|---|---|---|
| réussit | échoue | Les données envoyées par le serveur cette fois-là ont causé l'échec, et le rejeu le reproduit à la demande |
| échoue | réussit | Ce ne sont pas les données : examinez le timing, l'ordre ou l'application |
| réussit | réussit | Une situation de concurrence (race) de timing que les données enregistrées ne reproduisent pas |
| échoue | échoue | Pas instable : le test ou l'application est cassé |

Compare interprète la paire pour vous : une fois que la dernière relance rejouée et la dernière relance en direct sont toutes deux terminées, l'interprétation apparaît sous **Latest run**, par exemple « Failed when replayed, passed live: the recorded data caused it. » Après une seule d'entre elles, il indique la relance à essayer ensuite. Seules les relances lancées depuis le tableau de bord comptent : une exécution lancée depuis un terminal n'enregistre rien, pas plus qu'une relance lancée alors que ce test est encore en cours d'exécution.

Dans une relance rejouée, la section réseau de Compare marque chaque requête servie depuis l'enregistrement comme **replayed**, et les détails de la requête dans l'onglet Network indiquent qu'elle a été servie depuis l'enregistrement de la référence. Une requête non marquée a atteint le serveur. Nightwatch ne les marque qu'avec son option `bidi: true`, car sans elle ses lignes réseau ne proviennent pas de WebDriver BiDi.

Le rejeu nécessite WebDriver BiDi, que fournissent Chrome, Edge et Firefox. Dans Chrome et Edge, les chargements de page, les scripts et les images atteignent toujours le serveur : ChromeDriver ne peut pas répondre à un chargement de page retenu pendant qu'un clic ou une autre commande WebDriver l'attend. Si la référence n'a rien enregistré que ce navigateur puisse servir (une page rendue côté serveur dans Chrome, ou une session Safari ou Appium), Preserve & Rerun relance en direct à la place et **Replay network** ne relance pas, et un avis dans le tableau de bord en indique la raison. Un navigateur de relance sans BiDi journalise un avertissement et laisse ses requêtes atteindre le serveur.

## Fonctionnalités clés {#key-features}

- **Instantané + relance en un clic** - Préservez l'exécution en échec et ré-exécutez-la avec son réseau enregistré en une seule action, sans modification de code ni redémarrage de toute la suite.
- **Alignement commande par commande** - Les deux exécutions sont disposées côte à côte et alignées par commande, de sorte que les différences ressortent instantanément.
- **Point d'échec mis en évidence** - Vous amène directement à la commande où les deux exécutions ont divergé.
- **Diff d'assertion** - Affiche l'assertion qui a échoué avec Expected vs Received côte à côte.
- **Différences réseau** - Sous les commandes, Compare liste les requêtes des deux exécutions et marque chacune dont l'ordre, le statut, le corps de réponse ou la présence diffère entre elles ; avec **Differences only** activé, il ne liste que celles-ci. Chaque requête indique la commande avant laquelle elle s'est terminée, de sorte qu'une réponse arrivée avant un clic dans une exécution et après celui-ci dans l'autre est marquée `order` ; cliquez sur sa position pour ouvrir cette commande. Les requêtes sont mises en correspondance par méthode, chemin et nombre d'appels, donc les changements d'hôtes, de ports et de chaînes de requête ne comptent pas comme des différences. Chaque requête affiche son hôte, et les requêtes vers d'autres sites que celui de la page (publicités, analytics, polices) sont regroupées sous **Other sites** avec leur propre décompte, car elles diffèrent à chaque exécution.
- **Ordre des réponses** - Un `fetch` ou XHR ayant reçu sa réponse avant un autre dans une exécution et après celui-ci dans l'autre est marqué `answer order`, et la cellule de chaque exécution indique sa place parmi les réponses de cette exécution (« answered 1st », « answered 2nd »). Un test qui échoue lorsque les mêmes réponses arrivent dans un ordre différent révèle ici la situation de concurrence : par exemple, un message d'accueil affiché avant que l'utilisateur dont il a besoin n'ait reçu de réponse. Les requêtes vers d'autres sites et celles en échec sont exclues. Un rejeu sans ordre enregistré répond à chaque requête enregistrée dès que la page la demande, de sorte que les requêtes auxquelles il a répondu ne portent ni marque ni rang ; ses requêtes en direct restent comparées.
- **Corps de réponse côte à côte** - Cliquez sur une requête pour ouvrir les corps de réponse des deux exécutions l'un à côté de l'autre, avec les lignes qui diffèrent marquées. Le JSON est indenté avec un champ par ligne, et chaque valeur reste telle que le serveur l'a envoyée.
- **La réponse à l'origine de l'échec** - Lorsque l'exécution préservée a échoué sur une valeur reçue, telle que `Received string: "playa"`, la réponse contenant cette valeur est marquée `has "playa"` et listée en premier, même avec **Differences only** activé, et ses lignes correspondantes sont encadrées. Une valeur ne compte que si elle est isolée, donc `100` n'est pas trouvé dans `1000`.
- **Fenêtre détachée** - Ouvrez la comparaison dans une fenêtre séparée et thématisée pour une vue plus spacieuse.
- **Tri des tests instables** - Voyez quelle commande a différé entre une réussite et un échec sans relire les logs.
- **Rejouer ou relancer en direct** - Relancez par rapport à la même référence avec des réponses d'API enregistrées ou en direct, pour distinguer une cause liée aux données d'une cause liée au timing ou au code.

## Limitations {#limitations}

- **Replay** ne sert que les appels effectués par la page avec `fetch` ou `XMLHttpRequest` (et, dans Firefox, les chargements de page dont le HTML a été enregistré). Une redirection n'est pas elle-même rejouée ; la requête vers laquelle elle mène l'est.
- **Ordre réseau et décalage d'horloge** : la position d'une requête est déterminée à partir de l'horloge du navigateur et celle de chaque commande à partir de celle du test runner. Sur une grille distante dont les horloges diffèrent, une requête peut se retrouver du mauvais côté d'une commande et afficher une différence `order` qui n'a pas eu lieu.
- **Cucumber** : la relance par étape est désactivée car le filtre `--name` de Cucumber cible les scénarios, et non les étapes Gherkin individuelles. Preserve & Rerun au niveau du scénario fonctionne toujours.

## Enregistrer l'ordre des événements de la page {#recording-the-order-of-page-events}

Une relance rejouée répond à chaque requête avec le corps qu'elle avait dans l'exécution préservée. Un test qui n'échoue que lorsque les mêmes réponses arrivent dans un ordre différent, une instabilité liée au timing, réussirait ou échouerait toujours aléatoirement si le rejeu ignorait cet ordre. `recordOrder: true` l'enregistre, et Replay network le reproduit ensuite.

Avec l'option activée, chaque page numérote les événements qui lui parviennent de l'extérieur, dans l'ordre où elle les a vus :

- un `fetch` ou `XMLHttpRequest` ayant reçu une réponse, ou ayant échoué ;
- un callback `setTimeout` ou `setInterval`, et une frame d'animation ;
- un clic, une frappe de touche, une saisie, un changement ou une soumission de formulaire déclenchés par le navigateur (les événements qu'un script de la page crée lui-même sont exclus).

Chaque commande de test est également placée dans cet ordre : avant son exécution, l'adaptateur lit la position de la page, ce qui coûte un appel à la page par commande. Chaque adaptateur l'enregistre : WebdriverIO, Selenium (JavaScript) et Nightwatch avec `recordOrder: true`, et l'adaptateur Python avec `record_order` (voir [Selenium](/docs/devtools/selenium)). L'ordre est conservé avec le test que Preserve & Rerun préserve, et les fichiers de trace le contiennent sous `trace.order`. Avec l'option désactivée, ce qui est le comportement par défaut, rien n'est enregistré et aucun appel supplémentaire n'est effectué.

### Rejouer dans l'ordre enregistré {#replaying-in-the-recorded-order}

Lorsque l'exécution préservée a enregistré son ordre, Replay network rejoue cet ordre ainsi que les corps. Chaque réponse `fetch` ou `XMLHttpRequest`, timer et frame d'animation est retenu, puis libéré un par un dans l'ordre où la page de l'exécution préservée l'a vu, avant la commande de test qui le suivait dans cette exécution. L'horloge de la page n'avance qu'à l'heure enregistrée de chaque événement libéré, et `Math.random` reçoit une graine. Un échec causé par l'ordre dans lequel les choses se sont produites, par exemple une réponse arrivant avant une autre ou après un clic, échoue alors à chaque rejeu.

Ce que le rejeu ne peut pas suivre (une requête que la page n'effectue jamais, un timer qu'elle ne définit jamais) est ignoré et journalisé, et ce sont les propres assertions du test qui déterminent le résultat. Seule la frame principale est ordonnée, et un timer retenu que le rejeu n'a pas libéré 5 secondes après son échéance s'exécute de lui-même, de sorte qu'un script qui l'attend ne peut pas rester bloqué.

### Marques d'ordre dans Compare {#order-marks-in-compare}

La section réseau de Compare marque une requête `order` lorsque sa réponse est arrivée avant une commande dans une exécution et après celle-ci dans l'autre, et `answer order` lorsqu'elle a reçu sa réponse avant une autre requête dans une exécution et après celle-ci dans l'autre. Chaque `fetch` ou XHR ayant reçu une réponse dans les deux exécutions affiche sa place parmi les réponses de cette exécution (« answered 1st »), en rouge là où elle a changé. Avec `recordOrder`, la ligne sous le verdict indique aussi l'ordre dans lequel la page de l'exécution en échec a vu ses réponses, timers et saisies, par exemple « Failed run's page saw: answer /settings › timer › answer /user › click », de sorte qu'un rejeu ayant conservé cet ordre, et qui correspond donc sur chaque ligne, le mentionne tout de même.

Un rejeu sans ordre enregistré répond à chaque requête enregistrée dès que la page la demande, de sorte que les requêtes auxquelles il a répondu ne portent ni marque ni rang ; ses requêtes en direct restent comparées.

### Vérifier si un rejeu a suivi l'enregistrement {#whether-a-replay-followed-the-recording}

Chaque rejeu se vérifie par rapport à l'enregistrement, et l'interprétation de Compare sous **Latest run** commence par le résultat. Il n'y a pas de mode distinct à choisir.

- « Replay followed the recording: 4 recorded events released in order, the page matched at every check » signifie que le rejeu a fidèlement représenté l'exécution enregistrée, donc sa réussite ou son échec s'interprète comme celui de la référence.
- « Replay left the recording: ... » indique le premier endroit où ce n'était pas le cas, et ne donne alors aucune interprétation, puisque cette réussite ou cet échec n'est pas celui de la référence. Ces endroits incluent des requêtes que le rejeu n'a pas pu intercepter (pas de WebDriver BiDi), un événement enregistré qu'il n'a pas pu libérer, une commande enregistrée avant laquelle le test s'est terminé, un appel à une URL enregistrée ayant atteint le serveur (l'enregistrement n'a pas de réponse pour lui, ou le navigateur a refusé la réponse enregistrée), ou une page dont l'apparence diffère de la page enregistrée.
- Un rejeu sans ordre enregistré indique combien de réponses enregistrées il a servies.

WebdriverIO, Selenium (JavaScript) et Nightwatch comparent la page avec l'enregistrement lorsque l'exécution a enregistré son ordre. L'adaptateur Python rapporte les événements et les appels, sans la comparaison de page.

### Requêtes absentes de l'enregistrement {#requests-the-recording-does-not-have}

Un `fetch` ou `XMLHttpRequest` absent de l'enregistrement n'atteint jamais le serveur pendant un rejeu. La page refuse, avant son envoi, une requête dont l'exécution préservée n'a jamais demandé la méthode et le chemin, comme le ferait une erreur réseau, et un appel au-delà de ceux que l'enregistrement a effectués vers une URL est mis en échec lors de l'interception. Une requête dont l'URL change à chaque exécution, comme un paramètre de requête anti-cache ou de session, correspond tout de même : lorsque son URL exacte ne correspond pas, elle prend le prochain appel enregistré ayant la même méthode et le même chemin.

Un appel pour lequel l'exécution enregistrée n'a jamais reçu de réponse, comme un long polling encore ouvert à la fin de celle-ci, reste ouvert dans le rejeu jusqu'à la fin de l'exécution, où il est mis en échec afin qu'aucun ne survive à l'exécution ; le rejeu ne le compte ni comme servi ni comme ayant atteint le serveur. Une réponse enregistrée sans contenu (un beacon 204) est servie depuis l'enregistrement.

Un rejeu ayant bloqué des requêtes a tout de même suivi l'enregistrement, et l'interprétation de Compare ajoute ce qu'il a bloqué, par exemple « 1 request the recording does not have was blocked (first: GET http://127.0.0.1:4570/extra) ». Les chargements de page, scripts, feuilles de style, polices et images atteignent toujours le serveur, et seule la frame principale est protégée.