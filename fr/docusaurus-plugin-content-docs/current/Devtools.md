---
id: devtools
title: DevTools
description: "Visualisez, contrôlez et inspectez les exécutions de tests dans une interface de débogage basée sur le navigateur qui fonctionne avec WebdriverIO, Nightwatch.js et Selenium WebDriver."
---

DevTools vous aide à comprendre pourquoi un test de bout en bout échoue. Il affiche la capture d'écran, la page, les requêtes réseau et la sortie de la console de chaque étape dans un tableau de bord en direct pendant l'exécution de vos tests, et conserve ces mêmes informations dans des fichiers de trace rejouables pour les échecs en CI. Il fonctionne avec **WebdriverIO**, **Nightwatch.js**, **Selenium WebDriver** (n'importe quel runner) et **Python Selenium**, dans les navigateurs et dans les applications Appium.

## Ce qu'il offre {#what-it-provides}

- **Relancer des tests de manière sélective** - Cliquez sur n'importe quel cas de test ou suite pour le réexécuter instantanément ([détails](/docs/devtools/wdio/interactive-test-rerunning))
- **Conserver et relancer (Comparer)** - Prenez un instantané d'un test en échec, relancez-le et comparez les deux exécutions côte à côte, alignées par commande ([détails](/docs/devtools/wdio/preserve-and-rerun))
- **Déboguer visuellement** - Consultez des aperçus du navigateur en direct avec des captures d'écran automatiques après chaque commande
- **Suivre l'exécution** - Affichez des journaux de commandes détaillés avec horodatages et résultats
- **Surveiller le réseau et la console** - Inspectez les appels d'API et les journaux JavaScript ([réseau](/docs/devtools/wdio/network-logs) · [console](/docs/devtools/wdio/console-logs))
- **Naviguer vers le code** - Accédez directement aux fichiers source des tests avec TestLens ([détails](/docs/devtools/wdio/testlens))
- **Enregistrer les sessions** - Vidéo `.webm` continue du navigateur, par session ([détails](/docs/devtools/wdio/screencast))
- **Mobile** - Sessions Appium (navigateur mobile, applications natives et hybrides) en mode direct et en mode trace ([détails](/docs/devtools/mobile))
- **Mode trace** - Chemin de capture headless produisant un artefact `trace.zip` portable pour une relecture hors ligne ou une utilisation par des agents ([détails](/docs/devtools/wdio/trace-mode))

## Comment ça fonctionne {#how-it-works}

1. Lancez vos tests normalement
2. DevTools ouvre automatiquement une fenêtre de navigateur à l'adresse `http://localhost:3000`
3. L'interface affiche la hiérarchie des tests, l'aperçu du navigateur, la chronologie des commandes et les journaux en temps réel
4. Une fois les tests terminés, cliquez sur n'importe quel test pour le relancer ; la nouvelle exécution s'effectue dans un nouveau processus de test et s'affiche dans la même fenêtre du tableau de bord

## Choisissez votre framework {#choose-your-framework}

- **[WebdriverIO](/docs/devtools/wdio)** : `@wdio/devtools-service` débogue les tests WebdriverIO exécutés avec Mocha, Jasmine ou Cucumber, dans les navigateurs et les applications Appium.
- **[Nightwatch](/docs/devtools/nightwatch)** : `@wdio/nightwatch-devtools` débogue les tests Nightwatch.js, dans les navigateurs et les applications Appium, sans aucune modification de vos tests.
- **[Selenium](/docs/devtools/selenium)** : `@wdio/selenium-devtools` débogue les tests Selenium WebDriver en JavaScript exécutés avec Mocha, Jest, Cucumber ou un simple script.
- **[Python Selenium](/docs/devtools/selenium)** : `selenium-devtools-py` débogue les tests Python Selenium exécutés avec pytest ou un simple script (voir les onglets Python).

Pour ouvrir un fichier de trace, exécutez `show-trace`. Il est fourni avec chaque adaptateur ainsi qu'avec `@wdio/devtools-backend`, le serveur derrière le tableau de bord ([Trace Player](/docs/devtools/trace-player)).

## Déboguer un test en échec {#debug-a-failing-test}

Guides étape par étape pour découvrir pourquoi un test échoue, sur votre machine, en tant que test instable (flaky) ou uniquement en CI : [WebdriverIO](/docs/devtools/debug-webdriverio-tests), [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript et Python) et [Nightwatch](/docs/devtools/debug-nightwatch-tests).