---
id: customreporter
title: Reporter Personalizado
description: "Crie um reporter personalizado para o testrunner do WDIO com base em @wdio/reporter, trate os eventos do runner e publique-o no NPM."
---

Você pode escrever seu próprio reporter personalizado para o test runner do WDIO, adaptado às suas necessidades. E é fácil!

Tudo o que você precisa fazer é criar um módulo node que herde do pacote `@wdio/reporter`, para que ele possa receber mensagens do teste.

A configuração básica deve ficar assim:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    constructor(options) {
        /*
         * faz o reporter escrever no stream de saída por padrão
         */
        options = Object.assign(options, { stdout: true })
        super(options)
    }

    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

Para usar este reporter, basta atribuí-lo à propriedade `reporter` na sua configuração.


Seu arquivo `wdio.conf.js` deve ficar assim:

```js
import CustomReporter from './reporter/my.custom.reporter'

export const config = {
    // ...
    reporters: [
        /**
         * usa a classe do reporter importada
         */
        [CustomReporter, {
            someOption: 'foobar'
        }],
        /**
         * usa o caminho absoluto para o reporter
         */
        ['/path/to/reporter.js', {
            someOption: 'foobar'
        }]
    ],
    // ...
}
```

Você também pode publicar o reporter no NPM para que todos possam usá-lo. Nomeie o pacote como os outros reporters, `wdio-<reportername>-reporter`, e marque-o com palavras-chave como `wdio` ou `wdio-reporter`.

## Manipulador de Eventos {#event-handler}

Você pode registrar um manipulador de eventos para vários eventos que são disparados durante os testes. Todos os manipuladores a seguir receberão payloads com informações úteis sobre o estado e o progresso atuais.

A estrutura desses objetos de payload depende do evento e é unificada entre os frameworks (Mocha, Jasmine, Cucumber e Vitest). Depois de implementar um reporter personalizado, ele deve funcionar para todos os frameworks.

A lista a seguir contém todos os métodos possíveis que você pode adicionar à sua classe de reporter:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onRunnerStart() {}
    onBeforeCommand() {}
    onAfterCommand() {}
    onSuiteStart() {}
    onHookStart() {}
    onHookEnd() {}
    onTestStart() {}
    onTestPass() {}
    onTestFail() {}
    onTestRetry() {}
    onTestSkip() {}
    onTestPending() {}
    onTestEnd() {}
    onContextEnd() {} // experimental, veja "Reporters e testes paralelos"
    onSuiteRetry() {}
    onUnitStart() {} // experimental, veja a API de unidades
    onUnitRetry() {} // experimental, veja a API de unidades
    onUnitEnd() {} // experimental, veja a API de unidades
    onSuiteEnd() {}
    onRunnerEnd() {}
}
```

Os nomes dos métodos são bastante autoexplicativos.

Depois de `onTestPass`, `onTestFail`, `onTestSkip` ou `onTestPending`, todo framework chama `onTestEnd` para o mesmo teste: o Cucumber também, para cada step (ou cada cenário com `scenarioLevelReporter`). Quando um teste é executado novamente (retry), sua tentativa com falha termina com `onTestRetry` e não recebe `onTestEnd`. Com o Cucumber no nível de step, o cenário é executado novamente: o step que falha recebe `onTestRetry` em vez de `onTestFail`, todo step da tentativa com falha termina com `onTestEnd` normalmente, e `onSuiteRetry` inicia a próxima tentativa e remove os steps da tentativa com falha de `this.counts` (`this.counts.hooks` mantém os hooks de todas as tentativas, como em um retry do Mocha). `onSuiteRetry` vê o novo `suite.retries` e os testes e hooks da tentativa com falha; a classe base os limpa depois disso. Finalize seu trabalho para um teste em `onTestEnd`, não nos métodos de resultado. Um `BeforeAll` ou `AfterAll` do Cucumber é executado uma vez, fora de qualquer cenário: ele chega como `onHookStart` quando começa e `onHookEnd` quando termina (com `error` quando falha), sob a suíte da feature, com `hookKind` `beforeAll` / `afterAll` e `hookSuiteUid` definido como o uid da feature. Um que passou também chega, de modo que os comandos e logs do seu corpo pertencem a ele. Os próprios hooks `beforeFeature` / `afterFeature` do WebdriverIO não enviam evento de hook.

Para imprimir algo em um determinado evento, use o método `this.write(...)`, fornecido pela classe pai `WDIOReporter`. Ele envia o conteúdo para `stdout` ou para um arquivo de log (dependendo das opções do reporter).

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

Observe que você não pode adiar a execução do teste de forma alguma.

Todos os manipuladores de eventos devem executar rotinas síncronas (ou você terá condições de corrida).

Não deixe de conferir a [seção de exemplos](https://github.com/webdriverio/webdriverio/tree/main/examples/wdio), onde você encontra um exemplo de reporter personalizado que imprime o nome de cada evento.

Se você implementou um reporter personalizado que pode ser útil para a comunidade, não hesite em abrir um Pull Request para que possamos disponibilizar o reporter ao público!

Além disso, se você executar o testrunner do WDIO pela interface `Launcher`, não é possível aplicar um reporter personalizado como função, da seguinte forma:

```js
import Launcher from '@wdio/cli'

import CustomReporter from './reporter/my.custom.reporter'

const launcher = new Launcher('/path/to/config.file.js', {
    // isto NÃO vai funcionar, porque CustomReporter não é serializável
    reporters: ['dot', CustomReporter]
})
```

## Reporters e testes paralelos {#reporters-and-parallel-tests}

Com [testes paralelos em um arquivo de spec](./ParallelTests.md), os testes de um arquivo de spec se sobrepõem: o `onTestStart` de um teste pode vir antes do `onTestEnd` de outro, e os comandos de testes diferentes se intercalam. O `WDIOReporter` cuida disso para você. No modo paralelo, os eventos do framework carregam dois campos extras:

- `parentUid` em `suite:start`, `hook:start` e `test:start`: o uid da suíte proprietária (`null` para uma suíte de nível superior). O reporter adiciona a suíte, o hook ou o teste a essa suíte, e não à suíte que começou por último.
- `contextId` em eventos de teste e de comando: o browsing context do teste. O reporter adiciona a saída do comando ao teste que foi executado nesse contexto. Com o Vitest, todos os testes de um arquivo de spec que tem um teste concorrente (`test.concurrent`, `describe.concurrent`) têm um `contextId`: o id do teste do Vitest, não um browsing context.

As estatísticas de teste, hook e suíte mantêm esses campos quando o evento os possui: em `onTestEnd(test)`, `test.contextId` é o browsing context do teste e `test.parentUid` é o uid da sua suíte. Sem o modo paralelo, as estatísticas não têm essas propriedades.

As árvores `suites`, `tests` e `hooks` do reporter, portanto, estão corretas. Se o seu reporter mantém seu próprio estado, indexe-o pelo `uid` do teste ou da suíte, em vez de rastrear um único teste atual.

A saída que chega sem um evento, como saída do console ou um evento personalizado de `process.emit`, não tem `uid`. Chame `this.getContextTest()` para obter o teste cujo browsing context a escreveu. No modo paralelo, ele retorna o teste que começou por último nesse contexto, também depois do seu `test:end`, quando seus hooks `afterEach` e `after` são executados, e `undefined` quando nenhum teste começou nesse contexto ou após o seu `context:end`; sem o modo paralelo, ele retorna o teste que começou por último. Os hooks `before()` de um teste paralelo são executados antes do seu `test:start`, então nenhum teste é dono do contexto ainda; `this.getContextId()` retorna o id bruto do contexto, que permanece o mesmo durante todo o teste.

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestStart(test) {
        this.write(`start ${test.uid} ${test.title}\n`)
    }
    onTestEnd(test) {
        this.write(`end   ${test.uid} ${test.state}\n`)
    }
}
```

Alguns frameworks contam o erro de um hook com falha uma única vez, como a falha de um teste. O Vitest faz isso para `beforeEach` e `afterEach`: o teste falha com o erro do hook. Esse hook tem `hook.failedTestUid`, o uid desse teste, e o teste também tem o erro (em `test.errors`, ao lado do seu próprio erro, quando o corpo do teste também falhou). Mostre o hook como falho, mas não o conte como mais uma falha. Os hooks de uma tentativa que o Vitest executa novamente (`retry`) também têm `hook.retried === true`; o erro dessa tentativa está no seu `test:retry` (`onTestRetry`), e as estatísticas do seu teste têm `test.retried === true` (com todos os frameworks). Para contar falhas, use o helper `hookCountsAsFailure(hook)` de `@wdio/reporter` e ignore os testes com `test.retried`, para que seu reporter siga a mesma regra dos reporters do WebdriverIO:

```js
import WDIOReporter, { hookCountsAsFailure } from '@wdio/reporter'

export default class CountingReporter extends WDIOReporter {
    failures = 0
    onHookEnd(hook) {
        if (hookCountsAsFailure(hook)) {
            this.failures++
        }
    }
    onTestFail(test) {
        this.failures++
    }
    onTestRetry() {
        // uma tentativa repetida não conta: seu test:retry vem no lugar de test:fail
    }
}
```

`failedTestUid`, `retried` e `hookCountsAsFailure` são experimentais.

Os hooks `afterEach` e `after` de um teste paralelo são executados depois do seu `test:end`. Para saber quando um contexto terminou, use `onContextEnd(payload)`. Ele é chamado após o último hook do teste (com o Cucumber: após os hooks `After` da última tentativa do cenário), e o contexto não envia mais eventos depois disso. O payload tem `cid`, `specs`, `uid` (o último teste do contexto; para um cenário do Cucumber sem step, o cenário) e `contextId`. Feche ou escreva ali o que o seu reporter mantém para esse contexto.

:::warning Experimental

`context:end` e `onContextEnd` são experimentais: por enquanto, apenas o `parallelMode` do Mocha e do Cucumber e os testes concorrentes do Vitest os enviam, e o nome e o payload podem mudar.

:::

### Unidades {#units}

Uma unidade é um teste ou cenário com todas as suas tentativas. No modo paralelo, uma unidade é um browsing context, desde o seu primeiro evento até `context:end`. Em uma execução sequencial, uma unidade é um teste ou um cenário do Cucumber (no nível de step, a suíte do cenário). A unidade é a chave a ser usada para o estado por teste de um reporter, em ambos os modos.

Um `ReporterUnit` tem estes campos:

| Campo | Descrição |
|-------|-------------|
| `contextId` | O browsing context de uma unidade paralela. `undefined` em uma execução sequencial. |
| `stats` | O cenário (nível de step do Cucumber) ou o teste. `undefined` antes de começar, por exemplo em um hook `before all` do `parallelMode` do Mocha (sua unidade abre em `hook:start`). |
| `test` | O teste ou step que começou por último na unidade. |
| `attempt` | `0` para a primeira tentativa. Muda no início da próxima tentativa: no próximo `test:start`, ou em `suite:retry` para um cenário do Cucumber no nível de step. |
| `ended` | `true` a partir de `onUnitEnd`. |

O reporter chama estes métodos. Neles, `getContextUnit()`, `unitState()` e `attemptState()` usam a unidade do evento:

- `onUnitStart(unit)`: no primeiro evento de um contexto paralelo (um `test:start`, um `test:pending` ou um `suite:start` de cenário em um contexto que terminou inicia uma nova unidade), ou em um teste ou cenário sequencial.
- `onUnitRetry(unit)`: uma tentativa falhou e é executada novamente (`test:retry`, `suite:retry`). Vem antes de a classe base limpar as estatísticas da tentativa.
- `onUnitEnd(unit)`: em `context:end`. Em uma execução sequencial, após os hooks `afterEach` do teste (no próximo evento de hook, teste ou suíte), ou no `suite:end` do cenário. Um teste sem `test:end` termina quando a próxima unidade começa ou no fim da sua suíte. Caso contrário, a unidade termina em `runner:end`. `onUnitEnd` vem depois de `onContextEnd` e depois do `onSuiteEnd` do cenário, então esses métodos ainda veem a unidade aberta. Em qualquer outro evento que encerre a unidade (o próximo hook, teste ou suíte, `runner:end`), ele vem antes do método `on*` desse evento.

Use estes métodos para encontrar a unidade e manter estado para ela:

- `this.getContextUnit(contextId?)`: a unidade de quem chama. Em um método `on*`, é a unidade do evento. Caso contrário, é a unidade do contexto paralelo de quem chama, ou a unidade sequencial. Com `contextId`, é a última unidade desse contexto. As unidades e seu estado permanecem durante toda a vida do reporter, também após `runner:end`. Retorna `undefined` para eventos do runner, eventos de suíte (exceto um cenário do Cucumber), um hook `beforeAll` / `afterAll` que tem um `hookKind` e nenhum contexto, e para código fora de qualquer contexto após o primeiro contexto paralelo.
- `this.unitOf(stats)`: a unidade das estatísticas de uma suíte, hook ou teste.
- `this.unitState(key, init, target?)`: estado do seu reporter para a unidade. `init(unit)` é executado na primeira chamada, e o mesmo valor é retornado depois disso. Retorna `undefined` quando não há unidade. `target` é um id de contexto ou uma unidade.
- `this.attemptState(key, init, target?)`: como `unitState`, mas novo para cada tentativa da unidade.

Em um método `on*` assíncrono, a unidade do evento só é conhecida antes do primeiro `await`. Guarde-a (`const unit = this.unitOf(test)`) e passe-a para `unitState()` / `attemptState()` após o `await`:

```ts
async onTestEnd(test: TestStats) {
    const unit = this.unitOf(test)
    await this.upload(test)
    this.unitState('uploads', () => [] as string[], unit)?.push(test.title)
}
```

Este reporter mantém as linhas de cada teste em `unitState` e as imprime em `onUnitEnd`, também quando os testes são executados ao mesmo tempo:

```ts
import WDIOReporter, { type ReporterUnit, type TestStats } from '@wdio/reporter'

export default class PerTestReporter extends WDIOReporter {
    #lines = (unit: ReporterUnit) => this.unitState('lines', () => [] as string[], unit)!

    onTestEnd(test: TestStats) {
        const unit = this.unitOf(test)
        if (unit) {
            this.#lines(unit).push(`${test.state} ${test.title}`)
        }
    }

    onUnitEnd(unit: ReporterUnit) {
        const lines = this.#lines(unit)
        this.write(`${unit.stats?.title} (attempt ${unit.attempt})\n  ${lines.join('\n  ')}\n`)
    }
}
```

### Helpers de árvore {#tree-helpers}

O reporter mantém a suíte de cada objeto de estatísticas. Use estes métodos para ler a árvore sem precisar de controle próprio:

- `this.parentOf(stats)`: a suíte que contém as estatísticas da suíte, hook ou teste. `undefined` para um objeto de estatísticas sob a suíte raiz.
- `this.pathOf(stats)`: as suítes acima das estatísticas, da mais externa para a mais interna, sem a suíte raiz.
- `this.depthOf(stats)`: o número dessas suítes.

### Dono de um log e de um comando {#owner-of-a-log-and-a-command}

Para um log que não tem evento, `getContextTest()` nem sempre retorna o seu dono. Em um hook, ele pode retornar `undefined` ou o teste que começou por último. Chame `this.getContextOwner()` para obter as estatísticas que são donas da saída de quem chama: o teste do seu contexto paralelo; senão, o hook aberto desse contexto (antes do seu teste, e após um `suite:retry` até que a próxima tentativa inicie um step); senão, o hook `beforeAll` / `afterAll` aberto que tem um `hookKind` e nenhum contexto; senão, em um cenário sequencial do Cucumber antes do seu primeiro step, o hook aberto (com um `hookKind`) desse cenário. Se não houver contexto em uma execução paralela e nenhum teste paralelo estiver em execução, o dono é o último teste da unidade que abriu por último, não o teste que começou por último. Em todos os outros casos, é o mesmo que `getContextTest()`. O comportamento de `getContextTest()` e `getContextId()` não muda.

### Hooks {#hooks}

Os frameworks podem enviar estes campos em um hook. Um framework que não envia `hookKind` mantém as regras antigas de dono do reporter, que usam o título do hook. Se você escrever um adaptador para um framework, envie `hookKind` para obter as novas regras.

- `hook.hookKind`: `'beforeAll'`, `'beforeEach'`, `'afterEach'`, `'afterAll'`, `'beforeStep'` ou `'afterStep'`.
- `hook.hookSuiteUid`: o uid da suíte que declara um hook `beforeAll` / `afterAll`.
- `this.hookOwner(hook)`: o dono de um hook (`ReporterUnit | SuiteStats | undefined`). É a sua unidade, ou `undefined` quando o hook não tem unidade. Para um hook `beforeAll` / `afterAll` que tem um `hookKind` e nenhum contexto, é a suíte (`hookSuiteUid`, senão `parentOf(hook)`). Quando esse hook é um hook da suíte raiz (por exemplo, um `before` raiz do Mocha), também é `undefined`.
- `isContextlessAllHook(hook)` (uma exportação de `@wdio/reporter`): `true` para um hook `beforeAll` / `afterAll` que tem um `hookKind` e nenhum contexto. Esse hook pertence à sua suíte, não a uma unidade.
- `this.isFeatureHook(hook)`: `true` para um hook de uma feature do Cucumber (`BeforeAll` / `AfterAll`): a suíte do hook é uma `feature`.
- `hook.output`: os comandos de um hook `beforeAll` / `afterAll` que tem um `hookKind` e nenhum contexto, de um hook de um contexto paralelo executado antes do seu teste, e de um hook com um `hookKind` de um cenário sequencial do Cucumber antes do seu primeiro step (um `Before`). O array existe após o primeiro comando.
- `suite.isRoot`: `true` apenas para a suíte raiz do reporter (`this.currentSuites[0]`). Ela contém os testes e hooks que não estão em nenhuma suíte, por exemplo um `it()` ou `before()` do Mocha sem `describe()`. Ela não recebe `suite:start`. Use este campo, e não o título `(root)`, para encontrá-la.
- `test.file`: o caminho do arquivo de spec do teste (o arquivo de feature para o Cucumber), quando o framework o envia (Mocha, Jasmine, Cucumber e Vitest enviam). Com arquivos de spec agrupados, cada teste do Mocha fora de qualquer `describe()` tem seu próprio arquivo de spec. Um teste do Jasmine fora de qualquer `describe()` não tem arquivo.
- `hookStats.state`: o reporter base define `'failed'` quando o hook falhou, ou `'skipped'` quando o framework pulou o hook (`this.skip()` do Mocha, resultado de hook `SKIPPED` do Cucumber). Um hook que passou mantém `undefined`. Um reporter pode definir `'passed'` em suas próprias estatísticas (o `AllureReporter` faz isso). Cada reporter tem seu próprio `HookStats`.

### Nome do navegador {#browser-name}

`runner.capabilities` são as capabilities da sessão (em uma execução multi-remote, um mapa dos nomes das instâncias para suas capabilities). Para mostrar o navegador que foi executado, use `getBrowserNames(runner.capabilities, runner.isMultiRemote)` (uma exportação de `@wdio/reporter`). Ele retorna um nome para cada sessão, na ordem das instâncias multi-remote: o resultado de `getBrowserName(caps)` (o navegador, senão o app do Appium), senão o nome do dispositivo do Appium. Uma sessão sem nenhum desses não tem entrada. Se o seu reporter tem uma opção para o nome do navegador, mostre essa opção quando o usuário a definir; caso contrário, esses nomes. Para colocar as capabilities em um nome de arquivo ou de pacote, use `sanitizeCaps(caps)`: ele retorna uma string de capability. Para obter as capabilities de cada sessão com o nome da sua instância multi-remote, use `getSessions(runner.capabilities, runner.isMultiRemote)`: ele retorna `{ name?, capabilities }[]` (`name` é definido apenas em uma execução multi-remote), desembrulha `alwaysMatch` e mantém uma instância multi-remote sem capabilities com seu nome e capabilities vazias. Para mostrar uma sessão mobile com seu dispositivo e plataforma, use `getSessionNames(runner.capabilities, runner.isMultiRemote)`: ele adiciona ` on <device> (<platform> <version>)` ao nome, por exemplo `MyApp.app on iPhone 17 (iOS 18.2)`, e deixa um navegador desktop como está.

`runner.specFileAttempt` é a tentativa do arquivo de spec com `specFileRetries`: `0` para a primeira. Um reporter que escuta em `process` deve usar o método protegido `this.onProcess(event, handler)`: um processo pode criar um reporter por job, por exemplo com o Vitest, e o listener é removido quando o runner do reporter termina. `@wdio/reporter` também exporta `knownFramework(name)` (o framework de uma configuração do runner), `specFilePath(file)` (o caminho de um arquivo de spec, sem `file://`) e `relativeSpecFile(file)` (seu caminho a partir da pasta de trabalho).

:::warning Experimental

A API de unidades, `getBrowserNames`, `getSessionNames`, `getSessions`, `sanitizeCaps`, `specFileAttempt`, `onProcess`, `knownFramework`, `specFilePath` e `relativeSpecFile` são experimentais: `ReporterUnit`, `onUnitStart`, `onUnitRetry`, `onUnitEnd`, `getContextUnit`, `unitOf`, `unitState`, `attemptState`, `parentOf`, `pathOf`, `depthOf`, `getContextOwner`, `hookOwner`, `isContextlessAllHook`, `isFeatureHook`, `HookKind`, `hookKind`, `hookSuiteUid`, `hook.output`, `suite.isRoot`, `test.file`, `SuiteStats.clearAttempt()` e o estado `'skipped'` de um hook. Os nomes e os resultados podem mudar.

:::

## Aguardar até `isSynchronised` {#wait-until-issynchronised}

Se o seu reporter precisa executar operações assíncronas para reportar os dados (por exemplo, upload de arquivos de log ou outros recursos), você pode sobrescrever o método `isSynchronised` no seu reporter personalizado para fazer o runner do WebdriverIO aguardar até que você tenha processado tudo. Um exemplo disso pode ser visto no [`@wdio/sumologic-reporter`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sumologic-reporter/src/index.ts):

```js
export default class SumoLogicReporter extends WDIOReporter {
    constructor (options) {
        // ...
        this.unsynced = []
        this.interval = setInterval(::this.sync, this.options.syncInterval)
        // ...
    }

    /**
     * sobrescreve o método isSynchronised
     */
    get isSynchronised () {
        return this.unsynced.length === 0
    }

    /**
     * sincroniza os arquivos de log
     */
    sync () {
        // ...
        request({
            method: 'POST',
            uri: this.options.sourceAddress,
            body: logLines
        }, (err, resp) => {
            // ...
            /**
             * remove os logs transferidos do bucket de logs
             */
            this.unsynced.splice(0, MAX_LINES)
            // ...
        }
    }
}
```

Dessa forma, o runner aguardará até que todas as informações de log tenham sido enviadas.

## Publicar o Reporter no NPM {#publish-reporter-on-npm}

Para tornar o reporter mais fácil de usar e de ser descoberto pela comunidade WebdriverIO, siga estas recomendações:

* Os serviços devem usar esta convenção de nomenclatura: `wdio-*-reporter`
* Use as palavras-chave do NPM: `wdio-plugin`, `wdio-reporter`
* A entrada `main` deve fazer `export` de uma instância do reporter
* Exemplo de reporter: [`@wdio/dot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-dot-reporter)

Seguir o padrão de nomenclatura recomendado permite que os serviços sejam adicionados pelo nome:

```js
// Adiciona wdio-custom-reporter
export const config = {
    // ...
    reporter: ['custom'],
    // ...
}
```

### Adicionar o Serviço Publicado à CLI e à Documentação do WDIO {#add-published-service-to-wdio-cli-and-docs}

Agradecemos muito cada novo plugin que possa ajudar outras pessoas a executar testes melhores! Se você criou um plugin assim, considere adicioná-lo à nossa CLI e à documentação para que ele seja encontrado mais facilmente.

Abra um pull request com as seguintes alterações:

- adicione seu serviço à lista de [reporters suportados](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L74-L91)) no módulo da CLI
- amplie a [lista de reporters](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/reporters.json) para adicionar sua documentação à página oficial do Webdriver.io