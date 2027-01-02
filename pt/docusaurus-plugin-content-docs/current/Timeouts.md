---
id: timeouts
title: Timeouts
description: "Configure os timeouts de sessão do WebDriver, os timeouts de waitfor do WebdriverIO e os timeouts do framework de teste para manter os testes confiáveis."
---

Cada comando no WebdriverIO é uma operação assíncrona. Uma requisição é enviada ao servidor Selenium (ou a um serviço em nuvem como [Sauce Labs](https://saucelabs.com)), e sua resposta contém o resultado assim que a ação é concluída ou falha.

Portanto, o tempo é um componente crucial em todo o processo de teste. Quando uma determinada ação depende do estado de uma ação diferente, você precisa garantir que elas sejam executadas na ordem correta. Os timeouts desempenham um papel importante ao lidar com essas questões.

<LiteYouTubeEmbed
    id="5oI37h4qxEw"
    title="Timeouts"
/>

## Timeouts do WebDriver {#webdriver-timeouts}

### Timeout de Script da Sessão {#session-script-timeout}

Uma sessão possui um timeout de script da sessão associado que especifica um tempo de espera para a execução de scripts assíncronos. Salvo indicação em contrário, é de 30 segundos. Você pode definir este timeout assim:

```js
await browser.setTimeout({ 'script': 60000 })
await browser.execute(async () => {
    console.log('this should not fail')
    await new Promise((resolve) => setTimeout(resolve, 59000))
})
```

### Timeout de Carregamento de Página da Sessão {#session-page-load-timeout}

Uma sessão possui um timeout de carregamento de página da sessão associado que especifica um tempo de espera para que o carregamento da página seja concluído. Salvo indicação em contrário, é de 300.000 milissegundos.

Você pode definir este timeout assim:

```js
await browser.setTimeout({ 'pageLoad': 10000 })
```

> `pageLoad` é o nome dos [timeouts](https://www.w3.org/TR/webdriver/#set-timeouts) do WebDriver. O WebdriverIO v10 aceita apenas essa chave.

### Timeout de Espera Implícita da Sessão {#session-implicit-wait-timeout}

Uma sessão possui um timeout de espera implícita da sessão associado. Ele especifica o tempo de espera para a estratégia implícita de localização de elementos ao localizar elementos usando os comandos [`findElement`](/docs/api/webdriver#findelement) ou [`findElements`](/docs/api/webdriver#findelements) ([`$`](/docs/api/browser/$) ou [`$$`](/docs/api/browser/$$), respectivamente, ao executar o WebdriverIO com ou sem o testrunner do WDIO). Salvo indicação em contrário, é de 0 milissegundos.

Você pode definir este timeout via:

```js
await browser.setTimeout({ 'implicit': 5000 })
```

## Timeouts relacionados ao WebdriverIO {#webdriverio-related-timeouts}

### Timeout `WaitFor*` {#waitfor-timeout}

O WebdriverIO fornece vários comandos para aguardar que os elementos atinjam um determinado estado (por exemplo, habilitado, visível, existente). Esses comandos recebem um argumento de seletor e um número de timeout, que determina quanto tempo a instância deve aguardar para que o elemento atinja o estado. A opção `waitforTimeout` permite definir o timeout global para todos os comandos `waitFor*`, para que você não precise definir o mesmo timeout repetidamente. _(Observe o `f` minúsculo!)_

```js
// wdio.conf.js
export const config = {
    // ...
    waitforTimeout: 5000,
    // ...
}
```

Nos seus testes, agora você pode fazer isto:

```js
const myElem = await $('#myElem')
await myElem.waitForDisplayed()

// you can also overwrite the default timeout if needed
await myElem.waitForDisplayed({ timeout: 10000 })
```

### Um elemento que a página removeu {#an-element-that-the-page-removed}

Quando a página remove ou renderiza novamente um elemento, o WebdriverIO o encontra novamente com seu seletor e aguarda até `waitforTimeout`. Se ele estiver lá, o comando é executado nele. Caso contrário, o comando falha com:

- `message`: `Can't call <command> on element with selector "<selector>" because element wasn't found` (um item de `$$()`: `… "<selector>" at index <n> …`; um pai removido: a mensagem se refere ao pai)
- `cause`: o erro de referência de elemento obsoleto (stale element reference) do driver

`waitUntil` e `waitForEnabled` falham com seu próprio erro, que tem este erro como `cause`. `isDisplayed` e `isExisting` do elemento removido não aguardam: eles retornam `false`. Para um filho de um pai removido, eles aguardam e falham com este erro.

```ts title="test/specs/removed.e2e.ts"
import { $, browser, expect } from '@wdio/globals'

describe('a removed element', () => {
    it('gives the error of an element that was not found again', async () => {
        await browser.url('https://webdriver.io')
        const title = await $('h1')
        await browser.execute(() => document.querySelectorAll('h1').forEach((h1) => h1.remove()))

        const error = await title.getText().then(() => null, (err: Error) => err)
        expect(error?.message).toContain('because element wasn\'t found')
    })
})
```

## Timeouts relacionados ao framework {#framework-related-timeouts}

O framework de teste que você está usando com o WebdriverIO precisa lidar com timeouts, especialmente porque tudo é assíncrono. Ele garante que o processo de teste não fique travado se algo der errado.

Por padrão, o timeout é de 10 segundos, o que significa que um único teste não deve demorar mais do que isso.

Um único teste no Mocha se parece com:

```js
it('should login into the application', async () => {
    await browser.url('/login')

    const form = await $('form')
    const username = await $('#username')
    const password = await $('#password')

    await username.setValue('userXY')
    await password.setValue('******')
    await form.submit()

    expect(await browser.getTitle()).to.be.equal('Admin Area')
})
```

No Cucumber, o timeout se aplica a uma única definição de step. No entanto, se você quiser aumentar o timeout porque seu teste demora mais do que o valor padrão, você precisa defini-lo nas opções do framework.

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
    {label: 'Cucumber', value: 'cucumber'}
  ]
}>
<TabItem value="mocha">

```js
// wdio.conf.js
export const config = {
    // ...
    framework: 'mocha',
    mochaOpts: {
        timeout: 20000
    },
    // ...
}
```

</TabItem>
<TabItem value="jasmine">

```js
// wdio.conf.js
export const config = {
    // ...
    framework: 'jasmine',
    jasmineOpts: {
        defaultTimeoutInterval: 20000
    },
    // ...
}
```

</TabItem>
<TabItem value="cucumber">

```js
// wdio.conf.js
export const config = {
    // ...
    framework: 'cucumber',
    cucumberOpts: {
        timeout: 20000
    },
    // ...
}
```

</TabItem>
</Tabs>

### Timeouts do Mocha e os hooks do WebdriverIO {#mocha-timeouts-and-the-webdriverio-hooks}

Um teste ou hook do Mocha pode alterar seu próprio timeout com `this.timeout(ms)`. Use uma `function`, e não uma arrow function, para obter `this`. O WebdriverIO acompanha a alteração, inclusive `this.timeout(0)`, que desativa o timeout. Com `mochaOpts.parallelMode`, apenas `mochaOpts.timeout` se aplica: `this.timeout()` em um teste ou hook lança um erro, e um timeout de uma suíte ou de `it(...).timeout()` é ignorado, com um aviso. Veja [Testes Paralelos em um Arquivo de Spec](./ParallelTests.md#hooks-and-timeouts).

O timeout de um teste inclui o tempo do seu hook `beforeTest`, pois o Mocha inicia o cronômetro antes do hook. Com a [opção de retry](./Retry.md#rerun-single-tests-in-jasmine-or-mocha) do WebdriverIO, todas as tentativas de um teste compartilham um único timeout.

Quando um teste ou hook excede o timeout, o WebdriverIO executa `afterTest` (ou `afterHook`) antes que o Mocha inicie o próximo teste, de modo que esse hook não possa ser executado ao mesmo tempo que o próximo teste. O Mocha aguarda esses hooks por até mais um timeout do teste.