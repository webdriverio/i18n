---
id: pageobjects
title: Modèle Page Object
description: "Structurez vos tests avec le modèle page object en déplaçant les sélecteurs et les actions propres à chaque page dans des classes de page réutilisables, et transmettez-les aux tests Vitest sous forme de fixtures."
---

La version 5 de WebdriverIO a été conçue en tenant compte de la prise en charge du modèle Page Object. En introduisant le principe des « éléments comme citoyens de première classe », il est désormais possible de construire de grandes suites de tests en utilisant ce modèle.

Aucun paquet supplémentaire n'est nécessaire pour créer des page objects. Il s'avère que des classes modernes et propres fournissent toutes les fonctionnalités dont nous avons besoin :

- l'héritage entre page objects
- le chargement paresseux (lazy loading) des éléments
- l'encapsulation des méthodes et des actions

L'objectif de l'utilisation des page objects est d'abstraire toute information relative à la page des tests eux-mêmes. Idéalement, vous devriez stocker tous les sélecteurs ou instructions spécifiques propres à une page donnée dans un page object, afin de pouvoir toujours exécuter votre test après avoir complètement repensé votre page.

## Créer un Page Object {#making-a-page-object}

Tout d'abord, nous avons besoin d'un page object principal que nous appelons `Page.js`. Il contiendra les sélecteurs ou méthodes généraux dont tous les page objects hériteront.

```js
// Page.js
export default class Page {
    constructor() {
        this.title = 'My Page'
    }

    async open (path) {
        await browser.url(path)
    }
}
```

Nous exporterons (`export`) toujours une instance d'un page object, et ne créerons jamais cette instance dans le test. Comme nous écrivons des tests de bout en bout, nous considérons toujours la page comme une construction sans état&mdash;tout comme chaque requête HTTP est une construction sans état.

Certes, le navigateur peut transporter des informations de session et peut donc afficher différentes pages en fonction de différentes sessions, mais cela ne devrait pas se refléter dans un page object. Ces types de changements d'état devraient se trouver dans vos tests eux-mêmes.

Commençons à tester la première page. À des fins de démonstration, nous utilisons le site [The Internet](http://the-internet.herokuapp.com) d'[Elemental Selenium](http://elementalselenium.com) comme cobaye. Essayons de construire un exemple de page object pour la [page de connexion](http://the-internet.herokuapp.com/login).

## Obtenir vos sélecteurs avec `Get` {#get--ing-your-selectors}

La première étape consiste à écrire tous les sélecteurs importants nécessaires dans notre objet `login.page` sous forme de fonctions getter :

```js
// login.page.js
import Page from './page'

class LoginPage extends Page {

    get username () { return $('#username') }
    get password () { return $('#password') }
    get submitBtn () { return $('form button[type="submit"]') }
    get flash () { return $('#flash') }
    get headerLinks () { return $$('#header a') }

    async open () {
        await super.open('login')
    }

    async submit () {
        await this.submitBtn.click()
    }

}

export default new LoginPage()
```

Définir des sélecteurs dans des fonctions getter peut sembler un peu étrange, mais c'est vraiment utile. Ces fonctions sont évaluées _lorsque vous accédez à la propriété_, et non lorsque vous générez l'objet. Ainsi, vous demandez toujours l'élément avant d'effectuer une action sur celui-ci.

## Enchaîner les commandes {#chaining-commands}

WebdriverIO mémorise en interne le dernier résultat d'une commande. Si vous enchaînez une commande d'élément avec une commande d'action, il trouve l'élément de la commande précédente et utilise le résultat pour exécuter l'action. Vous pouvez ainsi supprimer le sélecteur (premier paramètre) et la commande devient aussi simple que :

```js
await LoginPage.username.setValue('Max Mustermann')
```

Ce qui revient essentiellement à :

```js
let elem = await $('#username')
await elem.setValue('Max Mustermann')
```

ou

```js
await $('#username').setValue('Max Mustermann')
```

## Utiliser les Page Objects dans vos tests {#using-page-objects-in-your-tests}

Après avoir défini les éléments et méthodes nécessaires pour la page, vous pouvez commencer à écrire le test correspondant. Tout ce que vous avez à faire pour utiliser le page object est de l'importer avec `import` (ou `require`). C'est tout !

Comme vous avez exporté une instance déjà créée du page object, l'importer vous permet de commencer à l'utiliser immédiatement.

Si vous utilisez un framework d'assertion, vos tests peuvent être encore plus expressifs :

```js
// login.spec.js
import LoginPage from '../pageobjects/login.page'

describe('login form', () => {
    it('should deny access with wrong creds', async () => {
        await LoginPage.open()
        await LoginPage.username.setValue('foo')
        await LoginPage.password.setValue('bar')
        await LoginPage.submit()

        await expect(LoginPage.flash).toHaveText('Your username is invalid!')
    })

    it('should allow access with correct creds', async () => {
        await LoginPage.open()
        await LoginPage.username.setValue('tomsmith')
        await LoginPage.password.setValue('SuperSecretPassword!')
        await LoginPage.submit()

        await expect(LoginPage.flash).toHaveText('You logged into a secure area!')
    })
})
```

Du point de vue structurel, il est judicieux de séparer les fichiers de spécification et les page objects dans des répertoires différents. De plus, vous pouvez donner à chaque page object la terminaison : `.page.js`. Cela rend plus clair le fait que vous importez un page object.

## Les Page Objects comme fixtures {#page-objects-as-fixtures}

Avec le [framework Vitest](vitest-framework), vous pouvez transmettre les page objects à vos tests sous forme de [fixtures Vitest](https://vitest.dev/guide/test-context.html#test-extend) au lieu d'importer une instance partagée. Chaque test reçoit alors un page object neuf, déclare dans sa signature les pages dont il a besoin, et peut s'appuyer sur la mise en place et le nettoyage (ouvrir la page, se connecter, se déconnecter) que la fixture exécute autour de lui. Mocha, Jasmine et Cucumber n'ont pas de fixtures, continuez donc à utiliser des instances exportées avec ces frameworks.

Exportez la classe à côté de l'instance, afin qu'une fixture puisse créer son propre objet :

```ts title="test/pageobjects/page.ts"
export default class Page {
    async open (path: string) {
        await browser.url(path)
    }
}
```

```ts title="test/pageobjects/login.page.ts"
import Page from './page.js'

export class LoginPage extends Page {
    get username () { return $('#username') }
    get password () { return $('#password') }
    get submitBtn () { return $('form button[type="submit"]') }
    get flash () { return $('#flash') }

    async open () {
        await super.open('/login')
    }

    async login (username: string, password: string) {
        await this.username.setValue(username)
        await this.password.setValue(password)
        await this.submitBtn.click()
    }
}

export default new LoginPage()
```

```ts title="test/pageobjects/secure.page.ts"
import Page from './page.js'

export class SecurePage extends Page {
    get flash () { return $('#flash') }
    get logoutBtn () { return $('a[href="/logout"]') }

    async logout () {
        await this.logoutBtn.click()
    }
}

export default new SecurePage()
```

Définissez les fixtures une seule fois avec `test.extend`. Le code avant `use()` constitue la mise en place, le code après constitue le nettoyage, et une fixture peut dépendre d'une autre fixture en la déstructurant :

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

import { LoginPage } from './pageobjects/login.page.js'
import { SecurePage } from './pageobjects/secure.page.js'

type PageFixtures = {
    loginPage: LoginPage
    securePage: SecurePage
}

export const test = base.extend<PageFixtures>({
    // Vitest exige que le premier argument soit déstructuré, même si aucune fixture n'est utilisée
    // eslint-disable-next-line no-empty-pattern
    loginPage: async ({}, use) => {
        const loginPage = new LoginPage()
        await loginPage.open()
        await use(loginPage)
    },
    securePage: async ({ loginPage }, use) => {
        await loginPage.login('tomsmith', 'SuperSecretPassword!')
        const securePage = new SecurePage()
        await use(securePage)
        await securePage.logout()
    }
})
```

Importez ce `test` dans vos spécifications et demandez les page objects par leur nom. Une fixture ne s'exécute que pour les tests qui l'utilisent, donc `securePage` (et la connexion dont elle a besoin) est ignorée dans le premier test :

```ts title="test/specs/login.spec.ts"
import { describe } from 'vitest'

import { test } from '../fixtures.js'

describe('login form', () => {
    test('should deny access with wrong creds', async ({ loginPage }) => {
        await loginPage.login('foo', 'bar')
        await expect(loginPage.flash).toHaveText('Your username is invalid!', { containing: true })
    })

    test('should allow access with correct creds', async ({ securePage }) => {
        await expect(securePage.flash).toHaveText('You logged into a secure area!', { containing: true })
    })
})
```

`expect` est la bibliothèque d'assertion globale de WebdriverIO. Ne l'importez pas depuis `vitest` (voir [Globals and TypeScript](vitest-framework#globals-and-typescript)).

Les fixtures fonctionnent également avec `test.concurrent`. La mise en place et le nettoyage des fixtures s'exécutent à l'intérieur du test, de sorte que leurs commandes ciblent la fenêtre propre au test. Utilisez `parallelMode: 'userContexts'` pour les fixtures qui effectuent une connexion, car avec `'contexts'` tous les tests concurrents partagent les cookies, et la déconnexion d'un test mettrait fin aux sessions des autres :

```ts title="test/specs/secure.spec.ts"
import { describe } from 'vitest'

import { test } from '../fixtures.js'

describe('secure area', () => {
    test.concurrent('shows the welcome message', async ({ securePage }) => {
        await expect(securePage.flash).toHaveText('You logged into a secure area!', { containing: true })
    })

    test.concurrent('shows the logout button', async ({ securePage }) => {
        await expect(securePage.logoutBtn).toBeDisplayed()
    })
})
```

## Aller plus loin {#going-further}

Voici le principe de base pour écrire des page objects avec WebdriverIO. Mais vous pouvez construire des structures de page objects bien plus complexes que celle-ci ! Par exemple, vous pourriez avoir des page objects spécifiques pour les fenêtres modales, ou diviser un énorme page object en différentes classes (chacune représentant une partie différente de la page web globale) qui héritent du page object principal. Ce modèle offre vraiment de nombreuses possibilités pour séparer les informations de page de vos tests, ce qui est important pour garder votre suite de tests structurée et claire à mesure que le projet et le nombre de tests augmentent.

Vous pouvez trouver cet exemple (et encore plus d'exemples de page objects) dans le [dossier `example`](https://github.com/webdriverio/webdriverio/tree/main/examples/pageobject) sur GitHub.