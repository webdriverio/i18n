---
id: pageobjects
title: Patrón Page Object
description: "Estructura tus pruebas con el patrón page object moviendo los selectores y las acciones específicas de cada página a clases de página reutilizables, y pásalas a las pruebas de Vitest como fixtures."
---

La versión 5 de WebdriverIO fue diseñada teniendo en cuenta el soporte del patrón Page Object. Al introducir el principio de "elementos como ciudadanos de primera clase", ahora es posible construir grandes suites de pruebas usando este patrón.

No se requieren paquetes adicionales para crear page objects. Resulta que las clases limpias y modernas proporcionan todas las características necesarias que necesitamos:

- herencia entre page objects
- carga diferida (lazy loading) de elementos
- encapsulación de métodos y acciones

El objetivo de usar page objects es abstraer cualquier información de la página fuera de las pruebas reales. Idealmente, deberías almacenar todos los selectores o instrucciones específicas que son únicos para una página determinada en un page object, de modo que aún puedas ejecutar tu prueba después de haber rediseñado completamente tu página.

## Creando un Page Object {#making-a-page-object}

En primer lugar, necesitamos un page object principal al que llamaremos `Page.js`. Contendrá selectores o métodos generales de los que heredarán todos los page objects.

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

Siempre haremos `export` de una instancia de un page object, y nunca crearemos esa instancia en la prueba. Como estamos escribiendo pruebas end-to-end, siempre consideramos la página como una construcción sin estado&mdash;al igual que cada solicitud HTTP es una construcción sin estado.

Claro, el navegador puede llevar información de sesión y, por lo tanto, puede mostrar diferentes páginas según diferentes sesiones, pero esto no debería reflejarse dentro de un page object. Este tipo de cambios de estado deberían residir en tus pruebas reales.

Comencemos a probar la primera página. Para fines de demostración, usamos el sitio web [The Internet](http://the-internet.herokuapp.com) de [Elemental Selenium](http://elementalselenium.com) como conejillo de indias. Intentemos construir un ejemplo de page object para la [página de inicio de sesión](http://the-internet.herokuapp.com/login).

## Obteniendo tus selectores con `Get` {#get--ing-your-selectors}

El primer paso es escribir todos los selectores importantes que se requieren en nuestro objeto `login.page` como funciones getter:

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

Definir selectores en funciones getter puede parecer un poco extraño, pero es realmente útil. Estas funciones se evalúan _cuando accedes a la propiedad_, no cuando generas el objeto. Con eso, siempre solicitas el elemento antes de realizar una acción sobre él.

## Encadenando comandos {#chaining-commands}

WebdriverIO recuerda internamente el último resultado de un comando. Si encadenas un comando de elemento con un comando de acción, encuentra el elemento del comando anterior y usa el resultado para ejecutar la acción. Con eso puedes eliminar el selector (primer parámetro) y el comando se ve tan simple como:

```js
await LoginPage.username.setValue('Max Mustermann')
```

Lo cual es básicamente lo mismo que:

```js
let elem = await $('#username')
await elem.setValue('Max Mustermann')
```

o

```js
await $('#username').setValue('Max Mustermann')
```

## Usando Page Objects en tus pruebas {#using-page-objects-in-your-tests}

Después de haber definido los elementos y métodos necesarios para la página, puedes comenzar a escribir la prueba para ella. Todo lo que necesitas hacer para usar el page object es hacer `import` (o `require`) de él. ¡Eso es todo!

Como exportaste una instancia ya creada del page object, importarla te permite empezar a usarla de inmediato.

Si usas un framework de aserciones, tus pruebas pueden ser aún más expresivas:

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

Desde el punto de vista estructural, tiene sentido separar los archivos de especificación y los page objects en diferentes directorios. Además, puedes dar a cada page object la terminación: `.page.js`. Esto deja más claro que estás importando un page object.

## Page Objects como fixtures {#page-objects-as-fixtures}

Con el [framework Vitest](vitest-framework) puedes entregar page objects a tus pruebas como [fixtures de Vitest](https://vitest.dev/guide/test-context.html#test-extend) en lugar de importar una instancia compartida. Así, cada prueba obtiene un page object nuevo, declara en su firma qué páginas necesita y puede confiar en la configuración y limpieza (abrir la página, iniciar sesión, cerrar sesión) que el fixture ejecuta a su alrededor. Mocha, Jasmine y Cucumber no tienen fixtures, así que sigue usando instancias exportadas en ellos.

Exporta la clase junto a la instancia, para que un fixture pueda crear su propio objeto:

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

Define los fixtures una vez con `test.extend`. El código antes de `use()` es la configuración, el código después es la limpieza, y un fixture puede depender de otro fixture desestructurándolo:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

import { LoginPage } from './pageobjects/login.page.js'
import { SecurePage } from './pageobjects/secure.page.js'

type PageFixtures = {
    loginPage: LoginPage
    securePage: SecurePage
}

export const test = base.extend<PageFixtures>({
    // Vitest requiere que el primer argumento esté desestructurado, incluso cuando no se usa ningún fixture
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

Importa ese `test` en tus especificaciones y solicita los page objects por nombre. Un fixture solo se ejecuta para las pruebas que lo usan, por lo que `securePage` (y el inicio de sesión que necesita) se omite en la primera prueba:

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

`expect` es la biblioteca de aserciones global de WebdriverIO. No lo importes desde `vitest` (consulta [Globals and TypeScript](vitest-framework#globals-and-typescript)).

Los fixtures también funcionan con `test.concurrent`. La configuración y limpieza de los fixtures se ejecutan dentro de la prueba, por lo que sus comandos apuntan a la propia ventana de la prueba. Usa `parallelMode: 'userContexts'` para los fixtures que inician sesión, porque con `'contexts'` todas las pruebas concurrentes comparten cookies, y el cierre de sesión de una prueba terminaría las sesiones de las demás:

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

## Yendo más allá {#going-further}

Este es el principio básico de cómo escribir page objects con WebdriverIO. ¡Pero puedes construir estructuras de page objects mucho más complejas que esta! Por ejemplo, podrías tener page objects específicos para modales, o dividir un page object enorme en diferentes clases (cada una representando una parte diferente de la página web general) que hereden del page object principal. El patrón realmente ofrece muchas oportunidades para separar la información de la página de tus pruebas, lo cual es importante para mantener tu suite de pruebas estructurada y clara en momentos en que el proyecto y el número de pruebas crecen.

Puedes encontrar este ejemplo (y aún más ejemplos de page objects) en la [carpeta `example`](https://github.com/webdriverio/webdriverio/tree/main/examples/pageobject) en GitHub.