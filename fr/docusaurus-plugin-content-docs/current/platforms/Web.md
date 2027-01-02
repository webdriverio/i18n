---
id: web
title: Navigateurs Web
description: Configurez et exécutez des tests WebdriverIO de bout en bout, de composants, visuels et d'accessibilité dans Chrome, Firefox, Microsoft Edge et Safari.
---

WebdriverIO automatise les navigateurs de bureau (Chrome, Chromium, Firefox, Microsoft Edge et Safari) via des pilotes de navigateur standard. Par défaut, il tente d'ouvrir une session [WebDriver BiDi](/docs/automationProtocols), le successeur bidirectionnel du protocole WebDriver classique. BiDi permet des fonctionnalités telles que la simulation réseau et l'émulation des API Web. Définissez `wdio:enforceWebDriverClassic: true` dans vos capabilities pour le désactiver. Vous n'avez pas besoin d'installer les pilotes vous-même : définissez un `browserName` et WebdriverIO télécharge et démarre le Chromedriver, Geckodriver ou Edgedriver correspondant. Il installe également Chrome, Chromium ou Firefox lorsqu'aucune installation locale n'est trouvée. Microsoft Edge doit déjà être installé, et Safaridriver est fourni avec macOS. Le même testrunner peut également exécuter des tests à l'intérieur du navigateur avec le Browser Runner. Cela couvre les tests unitaires et de composants pour React, Vue, Svelte, SolidJS, Preact, Lit et Stencil.

## Démarrage rapide {#quick-start}

Créez un projet de manière interactive avec `npm init wdio@latest .`. Passer `--yes` sélectionne les valeurs par défaut : Mocha, Chrome et les page objects. Pour configurer un projet manuellement, installez le testrunner, un adaptateur de framework, un reporter et `tsx` pour TypeScript :

```sh
npm install --save-dev @wdio/cli @wdio/local-runner @wdio/mocha-framework @wdio/spec-reporter tsx
```

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    specs: ['./test/specs/**/*.ts'],
    maxInstances: 10,
    capabilities: [{
        browserName: 'chrome'
    }, {
        browserName: 'firefox'
    }],
    logLevel: 'info',
    waitforTimeout: 10000,
    framework: 'mocha',
    reporters: ['spec'],
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

```ts title="test/specs/login.e2e.ts"
import { expect, browser, $ } from '@wdio/globals'

describe('My Login application', () => {
    it('should login with valid credentials', async () => {
        await browser.url('https://the-internet.herokuapp.com/login')

        await $('#username').setValue('tomsmith')
        await $('#password').setValue('SuperSecretPassword!')
        await $('button[type="submit"]').click()

        await expect($('#flash')).toBeExisting()
        await expect($('#flash')).toHaveText(
            expect.stringContaining('You logged into a secure area!'))
    })
})
```

```sh
npx wdio run ./wdio.conf.ts
```

Chaque capability dispose de ses propres processus workers, donc cela exécute la spec à la fois dans Chrome et Firefox. Les autres valeurs valides de `browserName` sont `chromium`, `msedge` et `safari`. Pour une exécution headless, ajoutez des arguments de navigateur tels que `'goog:chromeOptions': { args: ['headless', 'disable-gpu'] }`. Consultez [Exécuter le navigateur en mode headless](/docs/capabilities#run-browser-headless) pour Firefox et Edge ; Safari n'a pas de mode headless.

## Choisissez votre parcours {#choose-your-path}

Tests de bout en bout sur plusieurs navigateurs :

- [Capabilities](/docs/capabilities) : options du navigateur, mode headless, canaux de navigateur (Canary, Nightly, Safari Technology Preview) et options de pilote `wdio:*`.
- [Binaires des pilotes](/docs/driverbinaries) : fonctionnement de la configuration automatique des navigateurs et des pilotes, et comment pointer vers des binaires personnalisés.
- [Protocoles d'automatisation](/docs/automationProtocols) : WebDriver vs WebDriver BiDi.
- [Commandes WebDriver BiDi](/docs/api/webdriverBidi) : commandes brutes du protocole BiDi disponibles sur l'objet `browser`.
- [Sélecteurs](/docs/selectors) : sélecteurs CSS, texte, ARIA, profonds (shadow DOM) et React.
- [Attente automatique](/docs/autowait) et [Délais d'attente](/docs/timeouts) : comment WebdriverIO attend les éléments et ce qu'il faut ajuster.
- [Multi-remote](/docs/multiremote) : contrôlez plusieurs navigateurs dans un seul test, par exemple pour des applications de chat ou WebRTC.

Fonctionnalités du navigateur nécessitant WebDriver BiDi (Chrome, Edge et Firefox ; pas Safari) :

- [Mocks et espions de requêtes](/docs/mocksandspies) : interceptez, modifiez ou simulez des requêtes réseau avec `browser.mock()`. Voir aussi l'[objet Mock](/docs/api/mock).
- [Émulation](/docs/emulation) : émulez la géolocalisation, les fonctionnalités média, l'agent utilisateur, l'état hors ligne, la langue, le fuseau horaire, l'écran et les appareils avec `browser.emulate()`.

Tests de composants et tests unitaires dans un vrai navigateur :

- [Tests de composants](/docs/component-testing) : fonctionnement du [Browser Runner](/docs/runner#browser-runner) basé sur Vite et comment le configurer.
- Guides par framework : [React](/docs/component-testing/react), [Vue.js](/docs/component-testing/vue), [Svelte](/docs/component-testing/svelte), [SolidJS](/docs/component-testing/solid), [Preact](/docs/component-testing/preact), [Lit](/docs/component-testing/lit), [Stencil](/docs/component-testing/stencil).
- [Mocking](/docs/component-testing/mocking) et [Couverture](/docs/component-testing/coverage) pour les tests de composants.

Tests visuels et d'accessibilité :

- [Tests visuels](/docs/visual-testing) : comparaison d'images de l'écran, d'éléments et de pages complètes avec `@wdio/visual-service`.
- [Snapshot](/docs/snapshot) : assertions de snapshots du DOM et d'objets.
- [Axe Core](/docs/accessibility-testing/axe-core) : exécutez des analyses d'accessibilité Deque axe depuis vos tests.

Mise à l'échelle :

- [Selenium Grid](/docs/seleniumgrid), [Services cloud](/docs/cloudservices) et [Docker](/docs/docker) : exécutez des navigateurs à distance.
- [Sharding](/docs/sharding) : répartissez une suite sur plusieurs machines de CI.

Un test de composant utilise le même fichier de configuration avec un runner différent. Par exemple, pour utiliser le preset React :

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: ['browser', {
        preset: 'react'
    }],
    specs: ['./src/**/*.test.tsx'],
    capabilities: [{
        browserName: 'chrome'
    }],
    framework: 'mocha',
    reporters: ['spec']
}
```

Le Browser Runner nécessite `@wdio/browser-runner`. Le preset React nécessite également `@vitejs/plugin-react`, et les guides recommandent `@testing-library/react` pour le rendu. Des presets existent pour `vue`, `svelte`, `solid`, `react`, `preact` et `stencil`. Pour tout le reste, utilisez plutôt `viteConfig`.

## Dépannage {#troubleshooting}

- Chrome ne démarre pas en CI avec « user data directory is already in use » ou « DevToolsActivePort file doesn't exist » : consultez [Headless et serveurs d'affichage](/docs/headless-and-display-servers#troubleshooting).
- Les tests de survol ou de `moveTo()` échouent de manière intermittente avec un navigateur visible et des workers parallèles, sous Windows ou sous Xvfb sous Linux : lorsque la fenêtre du navigateur d'un autre worker s'ouvre ou se ferme sous le pointeur du système, la page située en dessous reçoit de véritables événements de souris. Exécutez en mode headless, avec `wdio run --headless` ou les arguments décrits dans [Exécuter le navigateur en mode headless](/docs/capabilities#run-browser-headless). Sous Linux, [Weston](/docs/headless-and-display-servers#which-display-server-is-used) (`displayServer: 'wayland'`) permet également d'éviter ce problème.
- `browser.mock()` ou `browser.emulate()` n'a aucun effet : la session n'utilise pas WebDriver BiDi. Vérifiez votre navigateur (Safari ne prend pas en charge BiDi), votre fournisseur cloud et `wdio:enforceWebDriverClassic`.
- Les pilotes ou les navigateurs ne peuvent pas être téléchargés derrière un proxy : consultez [Hôte de téléchargement de pilote personnalisé](/docs/capabilities#custom-driver-download-host) et [Configuration du proxy](/docs/proxy).
- Tests instables : consultez [Relancer les tests instables](/docs/retry) et [Débogage](/docs/debugging).

## Étapes suivantes {#next-steps}

- Référence de [Configuration](/docs/configuration) pour chaque option de `wdio.conf.ts`.
- [Configuration TypeScript](/docs/typescript) et [Frameworks](/docs/frameworks) (Mocha, Jasmine, Cucumber).
- [Pattern Page Object](/docs/pageobjects) pour structurer des suites plus importantes.
- [MCP](/docs/mcp) pour permettre à un agent IA de piloter une session de navigateur via WebdriverIO.
- Autres plateformes : [Applications mobiles](/docs/platforms/mobile), [Applications de bureau](/docs/platforms/desktop), [Extensions et éditeurs](/docs/platforms/apps-and-extensions).