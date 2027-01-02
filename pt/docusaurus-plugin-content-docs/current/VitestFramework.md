---
id: vitest-framework
title: Framework Vitest
description: "Execute specs Vitest com o testrunner do WDIO: configure o framework 'vitest' e vitestOpts, compartilhe a configuração com globalSetup e setupFiles, e use fixtures, testes concorrentes, mocks, snapshots e retries."
---

Use o framework Vitest (`framework: 'vitest'`) quando quiser a API de testes do Vitest nas suas specs do WebdriverIO, especialmente [fixtures](pageobjects#page-objects-as-fixtures) com `test.extend` e `test.concurrent`. O Vitest agenda os testes, então o testrunner não inicia nenhum worker do WDIO. O Mocha continua sendo a escolha padrão para a maioria dos projetos, veja [Frameworks](frameworks).

## Instalação {#installation}

```bash npm2yarn
npm install @wdio/vitest-framework @wdio/local-runner @wdio/junit-reporter vitest --save-dev
```

`vitest` é uma peer dependency, então seu projeto e o adaptador compartilham uma única cópia. `expect-webdriverio` é instalado junto com o adaptador. `npm init wdio` oferece o Vitest para novos projetos E2E web e mobile, e `npx wdio install framework vitest` o configura em um projeto existente.

## Configuração {#configuration}

A configuração abaixo define todas as opções mencionadas neste guia.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    runner: 'local',
    framework: 'vitest',
    specs: ['./test/specs/**/*.spec.ts'],
    baseUrl: 'https://the-internet.herokuapp.com',
    maxInstances: 2,
    bail: 1,
    capabilities: [{
        browserName: 'chrome',
        webSocketUrl: true,
        'wdio:experimentalBiDiCommands': true,
        'goog:chromeOptions': { args: ['--headless=new'] }
    }],
    reporters: [['junit', { outputDir: './results' }]],
    vitestOpts: {
        parallelMode: 'contexts',
        maxParallelContexts: 4,
        globalSetup: ['./global-setup.ts'],
        setupFiles: ['./setup.ts'],
        retry: 2,
        testTimeout: 60_000,
        hookTimeout: 120_000,
        sequence: { shuffle: true, seed: 42 },
        reporters: ['default', ['junit', { outputFile: './results/vitest-junit.xml' }]]
    },
    before: async function () {
        await browser.setWindowSize(1280, 800)
    }
}
```

`vitestOpts` aceita as opções `test` do Vitest, exceto duas que o próprio framework lê:

- `parallelMode`: executa testes `test.concurrent` ao mesmo tempo, cada um em seu próprio contexto de navegação. Requer uma sessão WebDriver BiDi. Escolha `'userContexts'` quando os testes fizerem login ou alterarem cookies, porque isso dá a cada teste seu próprio armazenamento.
- `maxParallelContexts`: limita quantos testes concorrentes são executados ao mesmo tempo. Corresponde ao `maxConcurrency` do Vitest. Padrão: `os.cpus().length`.

O framework sempre define `include` (a partir das `specs` do WDIO) e `pool` por conta própria, então valores para eles em `vitestOpts` não têm efeito.

O `bail` de nível superior define o `bail` do Vitest, e `maxInstances` (ou `wdio:maxInstances` por capability) define o `maxWorkers` do Vitest. Os reporters do WDIO em `reporters` recebem os resultados, enquanto `vitestOpts.reporters` configura a saída do próprio Vitest, veja [Reporters](#reporters).

Execute-o como qualquer outro projeto WDIO:

```sh
npx wdio run wdio.conf.ts
```

## Globals e TypeScript {#globals-and-typescript}

Os globals do Vitest são habilitados em tempo de execução. `browser`, `driver`, `$`, `$$` e `expect` também são globals, então as specs não os importam. `waitforTimeout` e `waitforInterval` da configuração definem os padrões das esperas do `expect`.

Importe `describe`, `test` e os hooks de `vitest` para que o TypeScript conheça seus tipos.

O `expect` global é a [biblioteca de asserções](assertion) do WebdriverIO (`expect-webdriverio`), que substitui o próprio `expect` do Vitest. Nunca use `import { expect } from 'vitest'`: esse `expect` não possui matchers do WebdriverIO como `toBeDisplayed`. Para matchers do Vitest, como snapshots, use o `expect` do contexto do teste, veja [Snapshots](#snapshots).

Cada capability se torna um projeto Vitest, nomeado `<browserName>-<index>`, por exemplo `chrome-0`. Cada arquivo de spec abre sua própria sessão de navegador em `beforeAll` e a fecha em `afterAll`.

Para TypeScript, adicione `@wdio/globals/types` e `@wdio/vitest-framework` a `types` para que os globals e `vitestOpts` sejam tipados:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

## Global setup {#global-setup}

`vitestOpts.globalSetup` é executado uma vez por `wdio run` no processo principal do Vitest, e não uma vez por capability. Nenhuma sessão de navegador existe ali, então `browser` é undefined. Use-o para configuração de API ou de dados.
Passe valores para as specs com `project.provide(key, value)` no arquivo de setup e `inject(key)` de `vitest` na spec:

```ts title="global-setup.ts"
import type { TestProject } from 'vitest/node'

declare module 'vitest' {
    export interface ProvidedContext {
        testUser: { name: string, password: string }
    }
}

export default async function setup (project: TestProject) {
    project.provide('testUser', { name: `user-${Date.now()}`, password: 'SuperSecret!' })
}
```

```ts title="test/specs/login.spec.ts"
import { inject, test } from 'vitest'

test('logs in with the provided user', async ({ expect }) => {
    await browser.url('/login')
    expect(inject('testUser').name).toMatch(/^user-/)
})
```

A augmentation de `ProvidedContext` tipa `inject()` somente quando `global-setup.ts` faz parte do programa do seu `tsconfig.json`.

Os hooks `onPrepare` e `onComplete` do WDIO são a alternativa quando você precisa da configuração do WDIO ou dos serviços do launcher. Eles são executados uma vez no launcher. Alterações na configuração de nível superior feitas em `onPrepare` não chegam às specs, porque cada worker do Vitest analisa o arquivo de configuração novamente. Alterações nas capabilities chegam.

## Hooks globais e arquivos de setup {#global-hooks-and-setup-files}

Os hooks do WDIO em `wdio.conf.ts` são executados no worker do Vitest: `beforeSession`, `before`, `beforeTest`, `afterTest`, `beforeCommand`, `afterCommand`, `after` e `afterSession`. `beforeSession`, `before`, `after` e `afterSession` são executados uma vez por arquivo de spec, `beforeTest` e `afterTest` uma vez por teste. Os hooks do launcher `onPrepare` e `onComplete` são executados uma vez por execução.

Estes hooks não são executados: `beforeSuite`, `afterSuite`, `beforeHook`, `afterHook`, `beforeAssertion`, `afterAssertion`, `onWorkerStart` e `onWorkerEnd`.

Para código que deve ser executado em torno de cada teste de cada spec, use um arquivo de setup. `vitestOpts.setupFiles` é executado uma vez por arquivo de spec antes de seus testes. Registre hooks `beforeEach` ou `afterEach` de nível raiz ali, e eles se aplicam a todas as specs. Este exemplo tira uma captura de tela quando um teste falha:

```ts title="setup.ts"
import { mkdirSync } from 'node:fs'
import { beforeEach, onTestFailed } from 'vitest'

beforeEach(({ task }) => {
    onTestFailed(async () => {
        mkdirSync('./results', { recursive: true })
        await browser.saveScreenshot(`./results/${task.fullTestName.replace(/\W+/g, '_')}.png`)
    })
})
```

`onTestFailed` registra o handler apenas para o teste atual, então ele continua correto quando os testes são executados concorrentemente. Desestruture o argumento de contexto do hook (`({ task })`), não um parâmetro simples: assim que uma spec usa `test.extend`, o Vitest rejeita hooks cujo primeiro argumento não é um padrão de objeto com `FixtureParseError`.

## Fixtures {#fixtures}

Fixtures do Vitest, definidas com `test.extend`, dão a cada teste um page object que ele declara em sua assinatura. Uma fixture com escopo de arquivo (`{ scope: 'file' }`) é executada uma vez por arquivo de spec. O primeiro argumento de uma fixture deve ser desestruturado, mesmo quando ela não usa nenhuma outra fixture:

```ts title="test/fixtures.ts"
import { test as base } from 'vitest'

export const test = base.extend<{ browserName: string }>({
    // O Vitest exige que o primeiro argumento seja desestruturado
    // eslint-disable-next-line no-empty-pattern
    browserName: [async ({}, use) => {
        await use(browser.capabilities.browserName)
    }, { scope: 'file' }]
})
```

Page objects com escopo de teste funcionam da mesma forma. As fixtures também são executadas dentro de testes `test.concurrent`, então seus comandos têm como alvo a janela daquele teste. A seção [page objects como fixtures](pageobjects#page-objects-as-fixtures) tem um exemplo completo com login e logout.

## Testes concorrentes {#concurrent-tests}

`describe.concurrent` e `test.concurrent` executam testes de um arquivo de spec ao mesmo tempo, cada um em sua própria janela do navegador. Eles precisam de `vitestOpts.parallelMode` e de uma sessão WebDriver BiDi (`webSocketUrl: true`) com a capability `'wdio:experimentalBiDiCommands': true`. Veja [Testes paralelos em um arquivo de spec](ParallelTests.md) para saber o que muda nos comandos de elemento.

```ts title="test/specs/checkout.spec.ts"
import { describe, test } from 'vitest'

describe.concurrent('checkout', () => {
    test('guest', async () => {
        await browser.url('/checkout')
        await expect($('h1')).toHaveText('Checkout')
    })

    test('member', async () => {
        await browser.url('/checkout?member=1')
        await expect($('h1')).toHaveText('Checkout')
    })
})
```

Sem `parallelMode`, a execução falha com este erro:

```
test.concurrent needs vitestOpts.parallelMode ('contexts' | 'userContexts'): concurrent tests would share one window
```

Sem a capability, ela falha com:

```
test.concurrent with vitestOpts.parallelMode needs the 'wdio:experimentalBiDiCommands': true capability, so commands run in the window of their test
```

## Testes em tabela {#table-tests}

`test.for` passa cada caso como primeiro argumento e o contexto do teste como segundo, então você pode usar o `expect` do contexto ali:

```ts title="test/specs/search.spec.ts"
import { describe, test } from 'vitest'

test.for(['webdriver', 'vitest'])('searches for %s', async (term, { expect }) => {
    await browser.url(`/search?q=${term}`)
    expect(await $('h1').getText()).toContain(term)
})

describe.each([
    { term: 'webdriver', expected: 'WebdriverIO' },
    { term: 'vitest', expected: 'Vitest' }
])('search for $term', ({ term, expected }) => {
    test('shows the result', async () => {
        await browser.url(`/search?q=${term}`)
        await expect($('h1')).toHaveText(expected, { containing: true })
    })
})
```

`test.each` funciona da mesma forma que `describe.each` para testes individuais.

## Retries {#retries}

`vitestOpts.retry` repete todo teste que falha. Um teste pode definir sua própria contagem como segundo argumento, e `test.fails` passa quando o teste lança um erro:

```ts title="test/specs/report.spec.ts"
import { test } from 'vitest'

test('loads the report', { retry: 2 }, async () => {
    await browser.url('/report')
    await expect($('#report')).toBeDisplayed()
})

test.fails('keeps the legacy banner hidden', async () => {
    await browser.url('/')
    await expect($('#legacy-banner')).toBeDisplayed()
})
```

Cada tentativa é reportada aos reporters do WDIO: tentativas com falha como retries, a última tentativa como resultado. `specFileRetries` é ignorado, use `vitestOpts.retry` em seu lugar.

## Sharding e filtragem {#sharding-and-filtering}

`wdio run --shard=1/2` é tratado pelo launcher do WDIO. Ele divide os arquivos de spec entre os shards, e um shard sem arquivos de spec encerra sem iniciar o Vitest:

```sh
npx wdio run wdio.conf.ts --shard=1/2
```

`vitestOpts.shard` aceita a string de shard do Vitest, por exemplo `'1/2'`, e é repassado ao Vitest, que faz o sharding dos testes por conta própria:

```ts title="wdio.conf.ts"
vitestOpts: {
    shard: '1/2'
}
```

Não combine os dois. O launcher divide os arquivos de spec primeiro, depois o Vitest os divide novamente dentro de cada shard, então a combinação faz o sharding duas vezes e cada shard executa apenas parte de suas specs.

`--spec` e `exclude` selecionam os arquivos de spec, como nos outros frameworks. `wdio run` não tem a opção `--grep`, então, para executar apenas os testes cujos nomes correspondem, use `vitestOpts.testNamePattern`:

```ts title="wdio.conf.ts"
vitestOpts: {
    testNamePattern: /checkout/
}
```

Use `sequence.shuffle` com `sequence.seed` em `vitestOpts` para executar os testes em uma ordem aleatória que você possa reproduzir, como mostrado no exemplo de [configuração](#configuration).

## Mocking {#mocking}

A API de mocking do Vitest funciona no worker do Vitest, então ela faz mock do seu código Node, como um módulo auxiliar, e espiona comandos do navegador:

```ts title="test/specs/mocking.spec.ts"
import { afterEach, describe, test, vi } from 'vitest'

import { formatPrice } from '../helpers/price.js'

vi.mock('../helpers/price.js', () => ({
    formatPrice: vi.fn(() => 'mocked price')
}))

describe('mocking', () => {
    afterEach(() => {
        vi.restoreAllMocks()
    })

    test('replaces a helper', async ({ expect }) => {
        expect(formatPrice(10)).toBe('mocked price')
    })

    test('spies on a browser command', async ({ expect }) => {
        const getTitle = vi.spyOn(browser, 'getTitle')
        await browser.url('/')
        await browser.getTitle()
        expect(getTitle).toHaveBeenCalledTimes(1)
    })
})
```

`vi.useFakeTimers()` simula apenas os timers do worker Node, não o relógio do navegador. Para controlar o tempo na página, use `browser.emulate('clock')`.

## Snapshots {#snapshots}

O `expect` global é a biblioteca de asserções do WebdriverIO, que não tem matchers de snapshot. Use o `expect` do contexto do teste para `toMatchSnapshot` e `toMatchInlineSnapshot`. O `expect` do contexto não tem matchers do WebdriverIO como `toBeDisplayed`, então extraia o texto primeiro:

```ts title="test/specs/todo.spec.ts"
import { test } from 'vitest'

test('matches the todo list', async ({ expect }) => {
    await browser.url('/todo')
    const items = await $$('#todo-list li').map((item) => item.getText())
    expect(items).toMatchSnapshot()
})
```

## Pulando testes {#skipping-tests}

Pule um teste em tempo de execução com `ctx.skip(condition, note)`, que interrompe o teste quando a condição é verdadeira:

```ts title="test/specs/banner.spec.ts"
import { test } from 'vitest'

test('shows the cookie banner', async (context) => {
    context.skip(browser.capabilities.browserName !== 'chrome', 'Chrome only')
    await browser.url('/')
    await expect($('#cookie-banner')).toBeDisplayed()
})
```

`test.skipIf` decide no momento da coleta, então use-o apenas para valores que existem antes de a sessão começar, como `process.env`. Um `test.skipIf(browser...)` falha na coleta com `ReferenceError: browser is not defined`, porque `browser` é definido em `beforeAll`.

## Reporters {#reporters}

- Os reporters de arquivo do WDIO em `reporters`, como `junit`, `allure`, `json` e `html`, recebem os resultados.
- Os reporters de console `spec`, `dot` e `concise` são ignorados, porque o Vitest controla a saída do console. Defina `vitestOpts.reporters` para alterá-la.
- `vitestOpts.reporters` aceita os próprios reporters do Vitest, como `'junit'` ou `'json'`. O reporter `html` do Vitest precisa que `@vitest/ui` esteja instalado.
- `ctx.annotate` e as tags de teste chegam apenas aos reporters do Vitest.

## Executando programaticamente {#running-programmatically}

`Launcher.run()` resolve com o código de saída. Assim como nos outros frameworks, ele não define `process.exitCode`, então passe o código para `process.exit` você mesmo:

```ts title="run.ts"
import { Launcher } from '@wdio/cli'

const wdio = new Launcher('./wdio.conf.ts')
const exitCode = await wdio.run()
process.exit(exitCode)
```

## Limitações {#limitations}

O [README do pacote](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-vitest-framework/README.md) lista todas as limitações. As mais comuns:

- Capabilities multi-remote ainda não são suportadas.
- `expect.poll` não está disponível, porque o `expect` global vem de `expect-webdriverio`.
- Comandos WebDriver não são reportados aos reporters do WDIO, então o Allure não mostra passos do WebDriver nem capturas de tela automáticas.
- `--watch`, `--repeat` e `wdio:specs` ou `wdio:exclude` por capability não são suportados. O testrunner para com um erro em vez de ignorá-los.