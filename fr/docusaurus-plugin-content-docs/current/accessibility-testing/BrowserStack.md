---
id: browserstack
title: Tests d'accessibilité BrowserStack
description: "Ajoutez des analyses d'accessibilité automatisées aux tests WebdriverIO exécutés sur BrowserStack Automate et consultez les problèmes détectés dans les rapports BrowserStack."
---

# Tests d'accessibilité BrowserStack

Vous pouvez facilement intégrer des tests d'accessibilité dans vos suites de tests WebdriverIO en utilisant la [fonctionnalité de tests automatisés de BrowserStack Accessibility Testing](https://www.browserstack.com/docs/accessibility/automated-tests?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation).

## Avantages des tests automatisés dans BrowserStack Accessibility Testing {#advantages-of-automated-tests-in-browserstack-accessibility-testing}

Pour utiliser les tests automatisés dans BrowserStack Accessibility Testing, vos tests doivent être exécutés sur BrowserStack Automate.

Voici les avantages des tests automatisés :

* S'intègre parfaitement à votre suite de tests d'automatisation existante.
* Aucune modification de code n'est requise dans les cas de test.
* Ne nécessite aucune maintenance supplémentaire pour les tests d'accessibilité.
* Permet de comprendre les tendances historiques et d'obtenir des informations sur les cas de test.

## Premiers pas avec BrowserStack Accessibility Testing {#get-started-with-browserstack-accessibility-testing}

Suivez ces étapes pour intégrer vos suites de tests WebdriverIO avec BrowserStack Accessibility Testing :

1. Installez le package npm `@wdio/browserstack-service`.

```bash npm2yarn
npm install --save-dev @wdio/browserstack-service
```

2. Mettez à jour le fichier de configuration `wdio.conf.js`.

```javascript
exports.config = {
    //...
    user: '<browserstack_username>' || process.env.BROWSERSTACK_USERNAME,
    key: '<browserstack_access_key>' || process.env.BROWSERSTACK_ACCESS_KEY,
    commonCapabilities: {
      'bstack:options': {
        projectName: "Your static project name goes here",
        buildName: "Your static build/job name goes here"
      }
    },
    services: [
      ['browserstack', {
        accessibility: true,
        // Options de configuration facultatives
        accessibilityOptions: {
          'wcagVersion': 'wcag21a',
          'includeIssueType': {
            'bestPractice': false,
            'needsReview': true
          },
          'includeTagsInTestingScope': ['Specify tags of test cases to be included'],
          'excludeTagsInTestingScope': ['Specify tags of test cases to be excluded']
        },
      }]
    ],
    //...
  };
```

Vous pouvez consulter les instructions détaillées [ici](https://www.browserstack.com/docs/accessibility/automated-tests/get-started/webdriverio?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation).