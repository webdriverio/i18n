---
id: retry
title: Repetir Testes Instáveis
description: "Repita testes instáveis no Mocha, Jasmine ou Cucumber, execute novamente arquivos de spec inteiros e execute um teste específico várias vezes para detectar instabilidade."
---

Você pode executar novamente certos testes com o testrunner do WebdriverIO que se revelam instáveis devido a fatores como uma rede instável ou condições de corrida. (No entanto, não é recomendado simplesmente aumentar a taxa de repetição se os testes se tornarem instáveis!)

## Executar novamente suítes no Mocha {#rerun-suites-in-mocha}

Desde a versão 3 do Mocha, você pode executar novamente suítes de teste inteiras (tudo dentro de um bloco `describe`). Se você usa o Mocha, deve preferir esse mecanismo de repetição em vez da implementação do WebdriverIO, que só permite executar novamente certos blocos de teste (tudo dentro de um bloco `it`). Para usar o método `this.retries()`, o bloco de suíte `describe` deve usar uma função não vinculada `function(){}` em vez de uma arrow function `() => {}`, conforme descrito na [documentação do Mocha](https://mochajs.org/#arrow-functions). Usando o Mocha, você também pode definir uma contagem de repetições para todas as specs usando `mochaOpts.retries` no seu `wdio.conf.js`.

Aqui está um exemplo:

```js
describe('retries', function () {
    // Repete todos os testes nesta suíte até 4 vezes
    this.retries(4)

    beforeEach(async () => {
        await browser.url('http://www.yahoo.com')
    })

    it('should succeed on the 3rd try', async function () {
        // Especifica que este teste deve ser repetido no máximo 2 vezes
        this.retries(2)
        console.log('run')
        await expect($('.foo')).toBeDisplayed()
    })
})
```

## Executar novamente testes individuais no Jasmine ou Mocha {#rerun-single-tests-in-jasmine-or-mocha}

Para executar novamente um determinado bloco de teste, basta informar o número de repetições como último parâmetro após a função do bloco de teste:

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
  ]
}>
<TabItem value="mocha">

```js
describe('my flaky app', () => {
    /**
     * spec que executa no máximo 4 vezes (1 execução real + 3 repetições)
     */
    it('should rerun a test at least 3 times', async function () {
        console.log(this.wdioRetries) // retorna o número de repetições
        // ...
    }, 3)
})
```

O mesmo funciona para hooks também:

```js
describe('my flaky app', () => {
    /**
     * hook que executa no máximo 2 vezes (1 execução real + 1 repetição)
     */
    beforeEach(async () => {
        // ...
    }, 1)

    // ...
})
```

</TabItem>
<TabItem value="jasmine">

```js
describe('my flaky app', () => {
    /**
     * spec que executa no máximo 4 vezes (1 execução real + 3 repetições)
     */
    it('should rerun a test at least 3 times', async function () {
        console.log(this.wdioRetries) // retorna o número de repetições
        // ...
    }, jasmine.DEFAULT_TIMEOUT_INTERVAL, 3)
})
```

O mesmo funciona para hooks também:

```js
describe('my flaky app', () => {
    /**
     * hook que executa no máximo 2 vezes (1 execução real + 1 repetição)
     */
    beforeEach(async () => {
        // ...
    }, jasmine.DEFAULT_TIMEOUT_INTERVAL, 1)

    // ...
})
```

Se você estiver usando o Jasmine, o segundo parâmetro é reservado para o timeout. Para aplicar um parâmetro de repetição, você precisa definir o timeout com seu valor padrão `jasmine.DEFAULT_TIMEOUT_INTERVAL` e então aplicar sua contagem de repetições.

</TabItem>
</Tabs>

Esse mecanismo de repetição permite apenas repetir hooks ou blocos de teste individuais. Se o seu teste for acompanhado de um hook para configurar sua aplicação, esse hook não será executado. [O Mocha oferece](https://mochajs.org/#retry-tests) repetições de teste nativas que fornecem esse comportamento, enquanto o Jasmine não. Você pode acessar o número de repetições executadas no hook `afterTest`.

Com o Mocha, todas as tentativas de um teste ou hook compartilham o mesmo timeout: o Mocha inicia o cronômetro uma única vez e faz o teste falhar quando todas as tentativas juntas demoram mais do que o timeout. Portanto, esse mecanismo repete um teste ou hook que falha (por exemplo, uma asserção ou comando com falha), mas não um que atinge seu timeout, porque uma tentativa posterior não conseguiria terminar a tempo. O erro de timeout de um teste ou hook com repetições do WebdriverIO indica a tentativa que atingiu o timeout, por exemplo `(WDIO attempt 2/3)`. Para testes que podem atingir o timeout, use as [repetições do Mocha](https://mochajs.org/#retry-tests) (`this.retries()`): o Mocha executa cada tentativa novamente com um timeout completo.

## Executando novamente no Cucumber {#rerunning-in-cucumber}

### Executar novamente suítes completas no Cucumber {#rerun-full-suites-in-cucumber}

Para o cucumber >=6, você pode fornecer a opção de configuração [`retry`](https://github.com/cucumber/cucumber-js/blob/master/docs/cli.md#retry-failing-tests) junto com um parâmetro opcional `retryTagFilter` para que todos ou alguns dos seus cenários com falha recebam repetições adicionais até serem bem-sucedidos.

### Executar novamente Step Definitions no Cucumber {#rerun-step-definitions-in-cucumber}

Para definir uma taxa de repetição para determinadas step definitions, basta aplicar uma opção de repetição a ela, como:

```js
export default function () {
    /**
     * step definition que executa no máximo 3 vezes (1 execução real + 2 repetições)
     */
    this.Given(/^some step definition$/, { wrapperOptions: { retry: 2 } }, async () => {
        // ...
    })
    // ...
})
```

As repetições só podem ser definidas no seu arquivo de step definitions, nunca no seu arquivo de feature.

## Adicionar repetições por arquivo de spec {#add-retries-on-a-per-specfile-basis}

Anteriormente, apenas repetições em nível de teste e de suíte estavam disponíveis, o que é suficiente na maioria dos casos.

Mas em testes que envolvem estado (como em um servidor ou em um banco de dados), o estado pode ficar inválido após a primeira falha do teste. Quaisquer repetições subsequentes podem não ter chance de passar, devido ao estado inválido com o qual começariam.

Uma nova instância de `browser` é criada para cada arquivo de spec, o que torna este um lugar ideal para fazer hooks e configurar quaisquer outros estados (servidor, bancos de dados). Repetições neste nível significam que todo o processo de configuração será simplesmente repetido, como se fosse para um novo arquivo de spec.

O framework Vitest ignora `specFileRetries`: use `vitestOpts.retry`.

```js title="wdio.conf.js"
export const config = {
    // ...
    /**
     * O número de vezes para repetir o arquivo de spec inteiro quando ele falha como um todo
     */
    specFileRetries: 1,
    /**
     * Atraso em segundos entre as tentativas de repetição do arquivo de spec
     */
    specFileRetriesDelay: 0,
    /**
     * Arquivos de spec repetidos são inseridos no início da fila e repetidos imediatamente
     */
    specFileRetriesDeferred: false
}
```

## Executar um teste específico várias vezes {#run-a-specific-test-multiple-times}

Isso ajuda a evitar que testes instáveis sejam introduzidos em uma base de código. Ao adicionar a opção de cli `--repeat`, as specs ou suítes especificadas serão executadas N vezes. Ao usar essa flag de cli, a flag `--spec` ou `--suite` também deve ser especificada.

Ao adicionar novos testes a uma base de código, especialmente por meio de um processo de CI/CD, os testes podem passar e ser mesclados, mas se tornarem instáveis mais tarde. Essa instabilidade pode vir de vários fatores, como problemas de rede, carga do servidor, tamanho do banco de dados, etc. Usar a flag `--repeat` no seu processo de CD/CD pode ajudar a detectar esses testes instáveis antes que sejam mesclados a uma base de código principal.

Uma estratégia a ser usada é executar seus testes normalmente no seu processo de CI/CD, mas, se você estiver introduzindo um novo teste, pode então executar outro conjunto de testes com a nova spec especificada em `--spec` junto com `--repeat`, para que o novo teste seja executado x vezes. Se o teste falhar em qualquer uma dessas vezes, ele não será mesclado e será necessário investigar por que falhou.

```sh
# Isso executará a spec example.e2e.js 5 vezes
npx wdio run ./wdio.conf.js --spec example.e2e.js --repeat 5
```