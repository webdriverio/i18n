---
id: pageobjects
title: Padrão Page Object
description: "Estruture seus testes com o padrão page object, movendo seletores e ações específicas de página para classes de página reutilizáveis, e passe-as para os testes do Vitest como fixtures."
---

A versão 5 do WebdriverIO foi projetada com suporte ao Padrão Page Object em mente. Ao introduzir o princípio de "elementos como cidadãos de primeira classe", agora é possível construir grandes suítes de teste usando esse padrão.

Não são necessários pacotes adicionais para criar page objects. Acontece que classes limpas e modernas fornecem todos os recursos necessários de que precisamos:

- herança entre page objects
- carregamento lazy de elementos
- encapsulamento de métodos e ações

O objetivo de usar page objects é abstrair qualquer informação da página dos testes propriamente ditos. Idealmente, você deve armazenar todos os seletores ou instruções específicas que são exclusivas de uma determinada página em um page object, para que você ainda possa executar seu teste depois de ter redesenhado completamente sua página.

## Criando Um Page Object {#making-a-page-object}

Primeiro, precisamos de um page object principal que chamamos de `Page.js`. Ele conterá seletores ou métodos gerais dos quais todos os page objects herdarão.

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

Sempre faremos `export` de uma instância de um page object, e nunca criaremos essa instância no teste. Como estamos escrevendo testes end-to-end, sempre consideramos a página como uma construção sem estado&mdash;assim como cada requisição HTTP é uma construção sem estado.

Claro, o navegador pode carregar informações de sessão e, portanto, pode exibir páginas diferentes com base em sessões diferentes, mas isso não deve ser refletido dentro de um page object. Esses tipos de mudanças de estado devem ficar nos seus testes propriamente ditos.

Vamos começar a testar a primeira página. Para fins de demonstração, usamos o site [The Internet](http://the-internet.herokuapp.com) da [Elemental Selenium](http://elementalselenium.com) como cobaia. Vamos tentar construir um exemplo de page object para a [página de login](http://the-internet.herokuapp.com/login).

## Usando `Get` Para Seus Seletores {#get--ing-your-selectors}

O primeiro passo é escrever todos os seletores importantes que são necessários em nosso objeto `login.page` como funções getter:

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

Definir seletores em funções getter pode parecer um pouco estranho, mas é realmente útil. Essas funções são avaliadas _quando você acessa a propriedade_, não quando você gera o objeto. Com isso, você sempre solicita o elemento antes de realizar uma ação nele.

## Encadeando Comandos {#chaining-commands}

O WebdriverIO lembra internamente o último resultado de um comando. Se você encadear um comando de elemento com um comando de ação, ele encontra o elemento do comando anterior e usa o resultado para executar a ação. Com isso, você pode remover o seletor (primeiro parâmetro) e o comando fica tão simples quanto:

```js
await LoginPage.username.setValue('Max Mustermann')
```

O que é basicamente a mesma coisa que:

```js
let elem = await $('#username')
await elem.setValue('Max Mustermann')
```

ou

```js
await $('#username').setValue('Max Mustermann')
```

## Usando Page Objects Em Seus Testes {#using-page-objects-in-your-tests}

Depois de definir os elementos e métodos necessários para a página, você pode começar a escrever o teste para ela. Tudo o que você precisa fazer para usar o page object é fazer `import` (ou `require`) dele. É isso!

Como você exportou uma instância já criada do page object, importá-la permite que você comece a usá-la imediatamente.

Se você usar um framework de asserções, seus testes podem ser ainda mais expressivos:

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

Do ponto de vista estrutural, faz sentido separar arquivos de spec e page objects em diretórios diferentes. Além disso, você pode dar a cada page object a terminação: `.page.js`. Isso deixa mais claro que você está importando um page object.

## Page Objects Como Fixtures {#page-objects-as-fixtures}

Com o [framework Vitest](vitest-framework), você pode entregar page objects aos seus testes como [fixtures do Vitest](https://vitest.dev/guide/test-context.html#test-extend) em vez de importar uma instância compartilhada. Cada teste então recebe um page object novo, declara em sua assinatura quais páginas precisa e pode contar com setup e teardown (abrir a página, fazer login, fazer logout) que a fixture executa ao seu redor. Mocha, Jasmine e Cucumber não têm fixtures, então continue usando instâncias exportadas nesses casos.

Exporte a classe junto com a instância, para que uma fixture possa criar seu próprio objeto:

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

Defina as fixtures uma vez com `test.extend`. O código antes de `use()` é o setup, o código depois dele é o teardown, e uma fixture pode depender de outra fixture desestruturando-a:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

import { LoginPage } from './pageobjects/login.page.js'
import { SecurePage } from './pageobjects/secure.page.js'

type PageFixtures = {
    loginPage: LoginPage
    securePage: SecurePage
}

export const test = base.extend<PageFixtures>({
    // O Vitest exige que o primeiro argumento seja desestruturado, mesmo quando nenhuma fixture é usada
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

Importe esse `test` em suas specs e solicite os page objects pelo nome. Uma fixture só é executada para os testes que a utilizam, então `securePage` (e o login de que ela precisa) é ignorada no primeiro teste:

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

`expect` é a biblioteca de asserções global do WebdriverIO. Não o importe de `vitest` (veja [Globals e TypeScript](vitest-framework#globals-and-typescript)).

As fixtures também funcionam com `test.concurrent`. O setup e o teardown das fixtures são executados dentro do teste, então seus comandos têm como alvo a própria janela do teste. Use `parallelMode: 'userContexts'` para fixtures que fazem login, pois com `'contexts'` todos os testes concorrentes compartilham cookies, e o logout de um teste encerraria as sessões dos outros:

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

## Indo Além {#going-further}

Este é o princípio básico de como escrever page objects com o WebdriverIO. Mas você pode construir estruturas de page objects muito mais complexas do que esta! Por exemplo, você pode ter page objects específicos para modais, ou dividir um page object enorme em diferentes classes (cada uma representando uma parte diferente da página web como um todo) que herdam do page object principal. O padrão realmente oferece muitas oportunidades para separar as informações da página dos seus testes, o que é importante para manter sua suíte de testes estruturada e clara em tempos em que o projeto e o número de testes crescem.

Você pode encontrar este exemplo (e ainda mais exemplos de page objects) na [pasta `example`](https://github.com/webdriverio/webdriverio/tree/main/examples/pageobject) no GitHub.