---
id: interactive-test-rerunning
title: Réexécution interactive des tests et visualisation
description: "Suivez l'exécution des tests avec des aperçus du navigateur en direct et des captures d'écran après chaque commande, puis réexécutez des tests ou des suites individuels depuis l'interface DevTools."
---

Suivez l'exécution de vos tests en temps réel grâce à des aperçus du navigateur en direct et à des captures d'écran automatiques prises après chaque commande WebDriver. L'interface affiche une chronologie visuelle complète de l'exécution de vos tests, montrant l'état exact du navigateur à chaque étape.

Une fois votre première exécution de tests terminée, cliquez sur n'importe quel cas de test ou suite dans l'interface DevTools pour le réexécuter instantanément. Cela vous évite de redémarrer entièrement votre test runner ou de modifier votre code, ce qui accélère considérablement les cycles de débogage.

**Fonctionnalités clés :**
- **Visualisation en temps réel** - Capture d'écran automatique après chaque commande (click, toBeExisting, etc.)
- **Aperçu du navigateur en direct** - Visualisez l'état actuel de votre application pendant l'exécution des tests
- **Chronologie des commandes** - Consultez des journaux détaillés avec horodatage pour chaque action
- **Réexécution interactive** - Cliquez sur n'importe quel test ou suite pour le réexécuter instantanément
- **Même fenêtre de tableau de bord** - Les réexécutions sont diffusées dans la fenêtre de tableau de bord existante, sans ouvrir de nouveaux onglets
- **Les réexécutions réutilisent un navigateur** - La première réexécution d'un fichier de spec démarre un navigateur et le garde ouvert ; chaque réexécution ultérieure de ce fichier s'y rattache, de sorte qu'elle ne démarre ni launcher, ni driver, ni navigateur, et charge les pages depuis le cache du navigateur. Le navigateur est réinitialisé avant chacune de ces réexécutions (fenêtres supplémentaires fermées, cookies supprimés, stockage de la dernière origine effacé, page laissée sur `about:blank`). « Run all », Cucumber, les capabilities multiples et les autres runners démarrent un nouveau processus de test comme auparavant ; désactivez cette fonctionnalité avec `warmReruns: false`. Le bouton Stop met fin à la session conservée, et la fermeture du tableau de bord les termine toutes. Le driver associé à une session conservée est arrêté avec elle lorsque c'est WebdriverIO qui a démarré ce driver ; un driver auquel votre configuration se connecte (un `port`, un hôte ou chemin distant, ou des identifiants cloud) reste en cours d'exécution. Une réexécution qui se termine avant d'atteindre la session conservée, par exemple lorsque la configuration modifiée ne parvient pas à se charger, met fin à cette session, de sorte que la réexécution suivante du fichier démarre un nouveau navigateur. Il en va de même pour une réexécution interrompue ou plantée avant la fin de son nettoyage, car la session peut encore contenir ce que cette exécution a mis en place
- **Historique défilable** - Revenez sur n'importe quel moment de l'exécution des tests
- **Mode watch** - Avec `wdio run wdio.conf.ts --watch`, chaque exécution déclenchée par la modification d'un fichier de spec est rapportée dans le même tableau de bord : la réexécution se rattache à la session de navigateur laissée ouverte par la dernière exécution et s'affiche comme une nouvelle exécution

## Démo {#demo}

### ▶️ Test Runner {#️-test-runner}
![Test Runner Demo](/img/devtools/test-runner.gif)

### 🛠️ Test Rerunner {#️-test-rerunner}
![Test Rerunner Demo](/img/devtools/test-rerunner.gif)

### 🛑 Arrêter le Test Runner {#-stop-test-runner}
![Stop Test Runner Demo](/img/devtools/stop-runner.gif)

### ⚡ Actions, snapshot et journaux de commandes {#-actions-snapshot--command-logs}
![Actions, Snapshot & Command Logs Demo](/img/devtools/actions-command-logs.gif)