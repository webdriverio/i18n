---
id: typescript
title: Configuration TypeScript
description: "Écrivez des tests WebdriverIO en TypeScript avec tsx, configurez tsconfig.json et ajoutez des définitions de types pour les frameworks, services et commandes personnalisées."
---

Vous pouvez écrire des tests en utilisant [TypeScript](http://www.typescriptlang.org) pour bénéficier de l'auto-complétion et de la sécurité des types.

Vous devrez installer [`tsx`](https://github.com/privatenumber/tsx) dans les `devDependencies`, via :

```bash npm2yarn
$ npm install tsx --save-dev
```

WebdriverIO détectera automatiquement si ces dépendances sont installées et compilera votre configuration et vos tests pour vous. Assurez-vous d'avoir un fichier `tsconfig.json` dans le même répertoire que votre configuration WDIO.

#### TSConfig personnalisé {#custom-tsconfig}

Si vous devez définir un chemin différent pour `tsconfig.json`, veuillez définir la variable d'environnement TSCONFIG_PATH avec le chemin souhaité, ou utiliser le [paramètre tsConfigPath](/docs/configurationfile) de la configuration wdio.

Alternativement, vous pouvez utiliser la [variable d'environnement](https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path) pour `tsx`.

#### Conditions d'exportation personnalisées {#custom-export-conditions}

Si un package utilise une condition personnalisée dans les `exports` ou `imports` de son `package.json`, par exemple un monorepo qui utilise une condition `development` pour charger le code source TypeScript au lieu du JavaScript compilé, vous devez activer cette condition dans Node.js lors du démarrage de WebdriverIO. Définir `compilerOptions.customConditions` dans votre `tsconfig.json` ne suffit pas : cela configure uniquement la résolution des types de TypeScript et [`tsx` ne le prend pas en compte](https://github.com/privatenumber/tsx/issues/574) à l'exécution.

Passez plutôt la condition via `NODE_OPTIONS` :

```bash
NODE_OPTIONS="--conditions=development" npx wdio run ./wdio.conf.ts
```

Sous Windows, définissez la variable avec `$env:NODE_OPTIONS = "--conditions=development"` dans PowerShell avant d'exécuter la commande, ou utilisez un outil comme [`cross-env`](https://www.npmjs.com/package/cross-env). Pour activer plusieurs conditions, répétez le flag, par exemple `--conditions=development --conditions=custom`. Si vous définissez déjà `NODE_OPTIONS`, ajoutez le flag à la valeur existante au lieu de la remplacer.

Définir la variable dans l'environnement applique la condition au fichier `wdio.conf.ts`, à tout ce qu'il importe, ainsi qu'à tous les processus workers. Si seuls vos fichiers de test ont besoin de la condition et que vous utilisez Mocha, Jasmine ou Cucumber, vous pouvez plutôt la définir via `runnerEnv` dans votre configuration :

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    runnerEnv: {
        NODE_OPTIONS: '--conditions=development'
    }
}
```

Notez que `runnerEnv` n'affecte que les processus workers. Il n'a aucun effet sur le fichier de configuration ou ses imports, puisque WebdriverIO doit charger la configuration avant de pouvoir lire `runnerEnv`. Il ne fonctionne pas non plus avec le [framework Vitest](vitest-framework) : Vitest démarre ses propres workers et ne reçoit `runnerEnv` qu'une fois ceux-ci en cours d'exécution, ce qui est trop tard pour que Node.js applique le flag. Dans ces deux cas, définissez `NODE_OPTIONS` lors du démarrage de `wdio` comme indiqué ci-dessus.

Consultez la documentation de Node.js sur la [résolution des conditions utilisateur](https://nodejs.org/api/packages.html#resolving-user-conditions) pour comprendre comment les conditions sélectionnent les exports des packages.

#### Vérification des types {#type-checking}

Notez que `tsx` ne prend pas en charge la vérification des types - si vous souhaitez vérifier vos types, vous devrez le faire dans une étape distincte avec `tsc`.

## Configuration du framework {#framework-setup}

Votre `tsconfig.json` nécessite les éléments suivants :

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types"]
    }
}
```

Veuillez éviter d'importer explicitement `webdriverio` ou `@wdio/sync`.
Les types `WebdriverIO` et `WebDriver` sont accessibles depuis n'importe où une fois ajoutés à `types` dans `tsconfig.json`. Si vous utilisez des services WebdriverIO supplémentaires, des plugins ou le package d'automatisation `devtools`, veuillez également les ajouter à la liste `types`, car beaucoup fournissent des typages supplémentaires.

## Types de framework {#framework-types}

Selon le framework que vous utilisez, vous devrez ajouter les types de ce framework à la propriété types de votre `tsconfig.json`, ainsi qu'installer ses définitions de types. C'est particulièrement important si vous souhaitez bénéficier de la prise en charge des types pour la bibliothèque d'assertions intégrée [`expect-webdriverio`](https://www.npmjs.com/package/expect-webdriverio).

Par exemple, si vous décidez d'utiliser le framework Mocha, vous devez installer `@types/mocha` et l'ajouter comme ceci pour que tous les types soient disponibles globalement :

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
    {label: 'Cucumber', value: 'cucumber'},
    {label: 'Vitest', value: 'vitest'},
  ]
}>
<TabItem value="mocha">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

</TabItem>
<TabItem value="jasmine">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
    }
}
```

`jasmine` charge `@types/jasmine`, qui fournit `jasmine`, `spyOn` et `expectAsync`. Avec `@wdio/jasmine-framework`, le `expect` global retourne `void` pour les matchers synchrones de Jasmine et une `Promise` pour les matchers WebdriverIO et les matchers asynchrones de Jasmine. `expectAsync` dispose également des matchers WebdriverIO. L'export `expect` de `expect-webdriverio` conserve ses matchers Jest.

</TabItem>
<TabItem value="cucumber">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/cucumber-framework"]
    }
}
```

</TabItem>
<TabItem value="vitest">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

</TabItem>
</Tabs>

## Services {#services}

Si vous utilisez des services qui ajoutent des commandes à la portée du navigateur, vous devez également les inclure dans votre `tsconfig.json`. Par exemple, si vous utilisez `@wdio/lighthouse-service`, assurez-vous de l'ajouter également aux `types`, par exemple :

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": [
            "node",
            "@wdio/globals/types",
            "@wdio/mocha-framework",
            "@wdio/lighthouse-service"
        ]
    }
}
```

L'ajout des services et des reporters à votre configuration TypeScript renforce également la sécurité des types de votre fichier de configuration WebdriverIO.

## Définitions de types {#type-definitions}

Lors de l'exécution des commandes WebdriverIO, toutes les propriétés sont généralement typées, de sorte que vous n'avez pas à importer de types supplémentaires. Cependant, il existe des cas où vous souhaitez définir des variables à l'avance. Pour vous assurer qu'elles sont typées de manière sûre, vous pouvez utiliser tous les types définis dans le package [`@wdio/types`](https://www.npmjs.com/package/@wdio/types). Par exemple, si vous souhaitez définir l'option remote pour `webdriverio`, vous pouvez faire :

```ts
import type { Options } from '@wdio/types'

// Voici un exemple où vous pourriez vouloir importer les types directement
const remoteConfig: Options.WebdriverIO = {
    hostname: 'http://localhost',
    port: '4444' // Erreur : le type 'string' n'est pas assignable au type 'number'.ts(2322)
    capabilities: {
        browserName: 'chrome'
    }
}

// Pour les autres cas, vous pouvez utiliser l'espace de noms `WebdriverIO`
export const config: WebdriverIO.Config = {
  ...remoteConfig
  // Autres options de configuration
}
```

## Conseils et astuces {#tips-and-hints}

### Compilation et lint {#compile--lint}

Pour être totalement en sécurité, vous pouvez envisager de suivre les bonnes pratiques : compilez votre code avec le compilateur TypeScript (exécutez `tsc` ou `npx tsc`) et faites tourner [eslint](https://www.npmjs.com/package/@typescript-eslint/eslint-plugin) dans un [hook de pré-commit](https://github.com/typicode/husky).