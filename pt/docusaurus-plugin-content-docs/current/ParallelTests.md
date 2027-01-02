---
id: parallel-tests
title: Testes Paralelos em um Arquivo de Spec
description: "Execute os testes Mocha ou cenários Cucumber de um arquivo de spec ao mesmo tempo, cada um em seu próprio browsing context WebDriver BiDi, com mochaOpts.parallelMode ou cucumberOpts.parallelMode, uma forma de browser pooling semelhante ao fullyParallel do Playwright."
---

Desde a v10, o WebdriverIO pode executar os testes de um arquivo de spec ao mesmo tempo. Cada `it()` do Mocha ou cenário do Cucumber recebe sua própria janela do navegador (um [browsing context](https://w3c.github.io/webdriver-bidi/#browsing-context) do WebDriver BiDi) em um único worker e uma única sessão do navegador. Use isso para arquivos de spec com muitos testes independentes: eles terminam mais rápido, e você não precisa de mais processos worker ou sessões de navegador, porque cada teste só paga o custo de abrir uma janela.

É uma forma de browser pooling: os testes compartilham um pool de janelas em um navegador, não um pool de navegadores. Se você vem do Playwright, `parallelMode: 'userContexts'` é o equivalente mais próximo de [`fullyParallel: true`](https://playwright.dev/docs/test-parallel#parallelize-tests-in-a-single-file): cada teste recebe seu próprio contexto isolado. A diferença é que o Playwright distribui os testes de um arquivo entre processos worker, cada um com seu próprio navegador, enquanto o WebdriverIO os executa ao mesmo tempo em um worker e um navegador.

Isso é separado de [`maxInstances`](./OrganizingTestSuites.md), que executa arquivos de spec inteiros em paralelo, um worker e uma sessão por spec. Você pode combinar os dois: `maxInstances` define quantos arquivos de spec são executados ao mesmo tempo, e `maxParallelContexts` define quantos testes são executados ao mesmo tempo dentro de cada um desses arquivos.

:::warning Experimental
O modo paralelo requer a capability experimental `'wdio:experimentalBiDiCommands'`, que muda como os comandos de elemento são implementados em todos os testes, não apenas nos paralelos. Veja [Mudanças de comportamento dos comandos de elemento BiDi](#behavior-changes-of-the-bidi-element-commands).
:::

## Ativar o modo paralelo {#enable-parallel-mode}

Você precisa de:

- uma sessão WebDriver BiDi (o padrão, a menos que você defina `'wdio:enforceWebDriverClassic': true`),
- a capability `'wdio:experimentalBiDiCommands': true`,
- `@wdio/mocha-framework` ou `@wdio/cucumber-framework`. O Jasmine não suporta o modo paralelo. Com o Vitest, use `test.concurrent` e [`vitestOpts.parallelMode`](./VitestFramework.md#configuration).

O Chrome e o Edge de 137 a 156 ficam mais lentos após cada mensagem BiDi grande, por exemplo, uma captura de tela ([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). Use o Chrome 157 ou o Edge 158 e posteriores.

Se a sessão não usar BiDi, ou a capability estiver ausente, o WebdriverIO registra um aviso e executa os testes um após o outro. Sem `parallelMode`, nada muda.

### Mocha {#mocha}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./test/specs/**/*.e2e.ts'],
    maxInstances: 1,
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'mocha',
    mochaOpts: {
        ui: 'bdd',
        timeout: 60000,
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

O arquivo de spec não precisa de alterações:

```ts title="test/specs/pages.e2e.ts"
import { browser, $, expect } from '@wdio/globals'

describe('webdriver.io', () => {
    it('shows the API page', async () => {
        await browser.url('https://webdriver.io/docs/api')
        await expect($('h1')).toHaveText('Introduction')
    })

    it('shows the getting started page', async () => {
        await browser.url('https://webdriver.io/docs/gettingstarted')
        await expect($('h1')).toHaveText('Getting Started')
    })
})
```

Ambos os testes são executados ao mesmo tempo, cada um em sua própria janela. `browser.url()`, `$()` e `expect()` atuam na janela do teste que os chama.

### Cucumber {#cucumber}

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    specs: ['./features/**/*.feature'],
    capabilities: [{
        browserName: 'chrome',
        'wdio:experimentalBiDiCommands': true
    }],
    framework: 'cucumber',
    cucumberOpts: {
        require: ['./features/step-definitions/**/*.ts'],
        parallelMode: 'contexts',
        maxParallelContexts: 4
    }
}
```

Cada cenário de um arquivo de feature é executado em sua própria janela. Perfis (`cucumberOpts.profiles`, `cucumberOpts.file`), specs com números de linha (`--spec ./features/login.feature:5`) e as opções `tags`, `name`, `order`, `strict`, `dryRun`, `failFast`, `retry` e `retryTagFilter` funcionam como em uma execução sequencial. Features, cenários, steps e hooks são reportados como em uma execução sequencial, também com `ignoreUndefinedDefinitions`, `failAmbiguousDefinitions`, `tagsInTitle` e `scenarioLevelReporter`.

## Opções {#options}

| Opção | Valores | Padrão | Descrição |
| --- | --- | --- | --- |
| `parallelMode` | `'contexts'`, `'userContexts'` | não definido (sequencial) | Ativa o modo paralelo e escolhe o quanto os testes compartilham. |
| `maxParallelContexts` | número | `os.cpus().length` | Quantos testes são executados ao mesmo tempo. |

Defina ambos em `mochaOpts` ou em `cucumberOpts`.

`maxParallelContexts` define o número de slots. Cada slot executa um teste por vez, abre a janela para seu próximo teste enquanto o teste atual é executado e fecha a janela anterior em segundo plano. Até 3 × `maxParallelContexts` janelas, mais a primeira janela da sessão, podem, portanto, ficar abertas por um curto período: cada slot pode conter uma janela ativa, uma pré-carregada e uma sendo fechada. O modo paralelo fecha apenas as janelas que ele abriu.

## Escolher entre `contexts` e `userContexts` {#choose-between-contexts-and-usercontexts}

| | `'contexts'` | `'userContexts'` |
| --- | --- | --- |
| Janela por teste | sim | sim |
| Cookies, `localStorage`, service workers | compartilhados por todos os testes | isolados por teste ([user context](https://w3c.github.io/webdriver-bidi/#user-context)) |
| Login | uma vez, se os testes reutilizarem o cookie de sessão | em cada teste |
| Suporte do driver | qualquer navegador BiDi | precisa de suporte a `browser.createUserContext()`, caso contrário a execução falha |

Escolha `'contexts'` por padrão. Escolha `'userContexts'` quando os testes não devem ver os cookies ou o armazenamento uns dos outros, por exemplo, testes que fazem login como usuários diferentes. Assim como `'contexts'`, `'userContexts'` recorre a uma execução sequencial com um aviso quando a sessão não é WebDriver BiDi ou quando `'wdio:experimentalBiDiCommands'` está ausente das capabilities. Se o driver não suportar `browser.createUserContext`, a execução falha em vez de recorrer à execução sequencial.

Uma aba ou janela que um teste abre com `browser.newWindow(url)` é aberta a partir da janela do teste, portanto tem os cookies e o armazenamento do teste. Para abrir uma janela fora do isolamento de cookies e armazenamento do teste, crie-a com `browser.browsingContextCreate()` e obtenha seu browsing context a partir de `browser.browsingContexts()`:

```js
const { context } = await browser.browsingContextCreate({ type: 'window' })
await browser.browsingContextNavigate({ context, url: 'https://example.com', wait: 'complete' })
const outside = (await browser.browsingContexts()).find((c) => c.contextId === context)
await outside.$('h1').getText()
```

## O que pertence a cada teste {#what-each-test-owns}

Dentro de um teste paralelo, estes comandos atuam na própria janela do teste:

- navegação: `url`, `back`, `forward`, `refresh`, `getUrl`, `getTitle`
- comandos de elemento: `$`, `$$`, `shadow$`, `click`, `setValue`, `getText`, os comandos `waitFor*` e outros
- `execute`, `actions`, `addInitScript`
- cookies: `getCookies`, `setCookies`, `deleteCookies` usam os cookies da janela do teste (seu user context com `'userContexts'`), conforme descrito em [Mudanças de comportamento dos comandos de elemento BiDi](#behavior-changes-of-the-bidi-element-commands)
- `mock()`: um mock criado em um teste paralelo só intercepta e registra requisições da janela desse teste e de seus frames, então dois testes podem fazer mock da mesma URL. Um teste pode sobrescrever um mock da mesma URL que o `beforeSuite` em `wdio.conf.ts` criou: o mock do teste responde em sua janela, e o mock do `beforeSuite` continua respondendo nas outras janelas. Crie um mock padrão no `beforeSuite` e sobrescreva-o no teste, ou em um hook `before()` ou `beforeEach()` do arquivo de spec. Veja [Qual mock responde a uma requisição](/docs/api/mock#which-mock-answers-a-request)
- `mockClearAll()`, `mockRestoreAll()`: apenas os mocks que o teste criou, também em seu hook `before()` e em abas que ele abriu. Mocks criados no hook `beforeSuite` em `wdio.conf.ts`, fora das janelas de teste, permanecem
- capturas de tela: `saveScreenshot`, `takeElementScreenshot`

## Comandos que lançam erro no modo paralelo {#commands-that-throw-in-parallel-mode}

Alguns comandos atuam no navegador inteiro ou na sessão inteira, portanto não podem ter como alvo a janela de um único teste. Dentro de um teste paralelo, eles lançam um erro em vez de afetar outro teste:

| Comandos | Por quê | Use em vez disso |
| --- | --- | --- |
| `getWindowSize`, `setWindowSize` | a janela do sistema operacional é compartilhada | use `browser.setViewport()` para dimensionar a página de um teste. Os testes paralelos compartilham uma janela do sistema operacional |
| `throttleNetwork`, `throttleCPU` | eles se aplicam ao navegador inteiro | execute esses testes sem o modo paralelo |
| `closeWindow`, `switchToParentFrame` | eles mudam a janela em foco, que todos os testes compartilham | mantenha cada teste em sua própria janela |
| `reloadSession`, `setTimeout` | eles mudam a sessão que todos os testes compartilham | chame-os no hook `before` em `wdio.conf.ts` |
| `acceptAlert`, `dismissAlert`, `getAlertText`, `sendAlertText` | alertas pertencem a um browsing context | chame-os no contexto que `browser.url()` retorna: `const page = await browser.url('https://webdriver.io'); await page.acceptAlert()`. Use `page.acceptAlert(text)` em vez de `sendAlertText(text)`. `dismissAlert()` e `getAlertText()` também funcionam no contexto |
| `getComputedRole`, `getComputedLabel` | o WebDriver BiDi não consegue lê-los | execute esses testes sem o modo paralelo |

`switchWindow` foi removido para todas as sessões WebDriver BiDi na v10, não apenas no modo paralelo. Ele lança ``switchWindow` was removed for WebDriver BiDi sessions in WebdriverIO v10. Hold the browsing context returned by `browser.url()` or `browser.newWindow()`, or find one with `browser.browsingContexts()`.`` Mantenha o objeto de contexto em vez de alternar para ele.

O WebdriverIO descarta prompts automaticamente, a menos que algo escute o evento `dialog`, então registre um listener (`browser.on('dialog', () => {})`) antes de responder a um prompt a partir de um teste.

Todos os outros comandos WebDriver Classic também lançam erro. Apenas `status`, `getTimeouts` e `getWindowHandles` são permitidos. Se um comando do WebdriverIO recorrer ao WebDriver Classic no modo paralelo sem que você tenha chamado um comando Classic, por favor [reporte](https://github.com/webdriverio/webdriverio/issues/new/choose).

## Hooks e timeouts {#hooks-and-timeouts}

### Mocha {#mocha-1}

- `before()` e `after()` em um arquivo de spec são executados **uma vez por teste**, não uma vez por `describe`, porque cada teste tem sua própria janela. Cada teste executa `before`, `beforeEach`, o teste, `afterEach` e `after` em sua janela. Coloque a configuração que deve ser executada uma vez por arquivo de spec nos hooks `beforeSuite` / `afterSuite` em `wdio.conf.ts`. Eles são executados uma vez, fora de qualquer janela de teste.
- Como cada teste executa seus próprios hooks, um hook que falha afeta apenas seu próprio teste. Um `before()` ou `after()` que falha é reportado uma vez para cada teste, não uma vez para o `describe`, porque o modo paralelo o executa uma vez para cada teste. Um `beforeEach()` ou `afterEach()` que falha não interrompe os outros testes do `describe`. Em uma execução sequencial, o Mocha os pula. Com `failHookAffectedTests` (o padrão), o teste que um `before()` ou `beforeEach()` com falha pula falha com o mesmo texto de uma execução sequencial. Apenas o título do hook pode diferir: um `beforeEach()` com falha nomeia o teste de sua própria janela (`"before each" hook for "t2"`), enquanto uma execução sequencial nomeia o primeiro teste para todos eles.
- Apenas `mochaOpts.timeout` se aplica. `this.timeout()` em um teste ou hook lança erro, e `it(...).timeout()` ou um timeout de `describe` é ignorado com um aviso. Veja [Timeouts do Mocha e os hooks do WebdriverIO](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks).
- `mochaOpts.bail` e os retries do Mocha não são suportados e fazem a execução falhar: `mochaOpts.retries`, `this.retries(n)` em um `describe` e `it(...).retries(n)`. `this.retries()` em um teste ou hook lança erro. Os [retries do WebdriverIO](./Retry.md) (`it(title, fn, retries)`) funcionam no modo paralelo.
- `.only()`, `this.skip()`, `grep`, `fgrep` e `invert` funcionam como em uma execução sequencial.
- Um erro que nenhum teste aguarda (por exemplo, um timer que lança erro) faz falhar o teste ou hook da janela de onde ele vem, e os outros testes continuam. Como em uma execução sequencial, uma rejeição não tratada não faz um teste falhar, e com `mochaOpts.allowUncaught` o erro encerra o worker. Um erro que surge após o fim de seu teste, enquanto outros testes ainda são executados, faz a execução falhar e é registrado, mas nenhum teste o mostra (uma execução sequencial o mostra no teste que está sendo executado naquele momento). Depois que a última janela é fechada, tal erro encerra o worker, como em uma execução sequencial. O mesmo vale para um erro de um event emitter que seu código criou fora de um teste, e no Node.js 22 para um erro de `queueMicrotask()`, porque a janela do teste não é conhecida ali.
- `mochaOpts.dryRun`, `forbidPending` e `checkLeaks` ainda não se aplicam no modo paralelo: os testes são executados, um teste pendente não falha, e um vazamento global não é reportado.

### Cucumber {#cucumber-1}

- `BeforeAll` / `AfterAll` e os hooks `beforeFeature` / `afterFeature` em `wdio.conf.ts` são executados uma vez por worker, não uma vez por feature. Um `BeforeAll` / `AfterAll` é reportado uma vez, quando começa e quando termina: um `BeforeAll` como hook da primeira feature, um `AfterAll` como hook da última feature, como em uma execução sequencial. `beforeFeature` / `afterFeature` recebem a uri e a feature apenas do primeiro arquivo de feature, o que importa quando um worker executa vários arquivos de feature, por exemplo, specs agrupadas. Eles são executados fora da janela de qualquer cenário, portanto não devem usar comandos que precisem de uma.
- `Before` / `After`, `BeforeStep` / `AfterStep` e os hooks de cenário e step em `wdio.conf.ts` são executados para cada cenário, na janela desse cenário.
- `cucumberOpts.strict` tem como padrão `true`, como no Cucumber: um step pendente faz a execução falhar. Defina `strict: false` para deixá-lo passar.
- Com `failFast`, os cenários que já estão sendo executados em outras janelas terminam após a primeira falha. Os cenários que não começaram são reportados como pulados, como em uma execução sequencial.
- Com `ignoreUndefinedDefinitions: true`, um step ambíguo (com `failAmbiguousDefinitions: false`) faz a execução falhar. Uma execução sequencial, nesse caso, passa.
- Os formatters do Cucumber (`format`, `formatOptions`, `publish`) não são executados, portanto não gravam nenhum arquivo.
- Um erro que nenhum step aguarda (por exemplo, um timer que lança erro, ou uma rejeição não tratada) faz falhar o step ou hook da janela de onde ele vem, como em uma execução sequencial, e os outros cenários continuam. Um erro que surge após o fim de seu cenário, enquanto outros cenários ainda são executados, faz a execução falhar e é registrado, mas nenhum step o mostra (uma execução sequencial o mostra no step que está sendo executado naquele momento). O mesmo vale para um erro de um event emitter que seu código criou fora de um cenário, e no Node.js 22 para um erro de `queueMicrotask()`, porque a janela do cenário não é conhecida ali. Um erro em `BeforeAll` / `AfterAll` faz esse hook falhar, como em uma execução sequencial.

### Ambos os frameworks {#both-frameworks}

A janela de um teste é fechada assim que o teste termina. Não inicie timers ou promises que continuem sendo executados após o fim do teste.

## Mudanças de comportamento dos comandos de elemento BiDi {#behavior-changes-of-the-bidi-element-commands}

`'wdio:experimentalBiDiCommands': true` troca a implementação de vários comandos de elemento em todos os testes da sessão, sequenciais ou paralelos:

- `addValue` e `clearValue` disparam eventos DOM sintéticos, não eventos de tecla confiáveis.
- `getAttribute` segue as regras do WebDriver para valores de propriedades e atributos.
- `click` é enviado pela Actions API.
- Em uma página sem host, como `about:blank`, `setCookies` lança erro para um cookie sem `domain`.
- `getCookies`, `setCookies` e `deleteCookies` usam o cookie jar da janela (a partição de armazenamento WebDriver BiDi de seu user context), como o Puppeteer faz. `getCookies` e `deleteCookies` mantêm os cookies que a página vê por domínio e caminho, ou, com um `domain` no filtro, os cookies desse domínio, independentemente da página aberta. Cookies seguros e cookies particionados (CHIPS) permanecem no resultado, incluindo um cookie do host da página que está particionado sob outro site de nível superior. `setCookies` envia `domain` como fornecido: `example.com` é um cookie somente do host, `.example.com` também vai para os subdomínios. `getCookies(filter, sourceOrigin)` lê a partição de armazenamento WebDriver BiDi dessa origem, e `getCookies(filter, null)` todos os cookies da janela. `sameSite` está em minúsculas no resultado. Erros BiDi não são repetidos com o WebDriver Classic.

Execute sua suíte uma vez com a capability e sem `parallelMode` para encontrar testes que dependem do comportamento Classic.

## Reporters {#reporters}

Reporters que estendem [`@wdio/reporter`](./CustomReporter.md) reportam testes paralelos sob a suíte correta e anexam um comando ao teste cujo browsing context o enviou.

`@wdio/allure-reporter` suporta o modo paralelo com Mocha e Cucumber. Com o Mocha, ele grava o resultado de um teste quando o teste e seus hooks `afterEach()` e `after()` terminam. Os hooks `before()` e `after()` são executados uma vez por teste no modo paralelo, então o relatório mostra suas fixtures uma vez por teste. Com o Cucumber, cada cenário mantém seu próprio resultado, steps e anexos.

`@wdio/spec-reporter` suporta o modo paralelo: cada bloco `describe` do Mocha e cada cenário do Cucumber é mostrado sob seu próprio pai, também quando os testes são executados ao mesmo tempo.

`@wdio/cucumberjs-json-reporter` suporta o modo paralelo: cada cenário mantém seus próprios steps, hooks, linhas de step e anexos. Um anexo de código que é executado fora de um cenário, como o hook `after` do WebdriverIO, vai para o cenário que começou por último. Um hook `BeforeAll` ou `AfterAll` com falha não aparece no JSON, porque não tem um cenário ao qual ser anexado.

`@wdio/html-reporter` suporta o modo paralelo com Mocha e Cucumber. Ele mostra cada log, captura de tela e vídeo sob o teste que o enviou, também quando vem de um hook ou após o fim do teste. Um evento de código que é executado fora de um teste, como um hook `AfterAll` ou um callback de `browser.on()` (um listener vale para a sessão inteira e recebe os eventos de todas as janelas de teste), vai para o teste que começou por último, e o reporter registra um aviso. Um evento de antes do primeiro teste (por exemplo, o hook `before` da configuração) vai para o primeiro teste que começar.

`@wdio/video-reporter` grava cada teste paralelo em seu próprio vídeo e o anexa a esse teste no Allure.

Um reporter personalizado não deve presumir que um teste termina antes de o próximo começar. Veja [Reporters e testes paralelos](./CustomReporter.md#reporters-and-parallel-tests).

## Provedores de nuvem {#cloud-vendors}

Provedores de nuvem gravam um vídeo, um conjunto de logs e um status de teste por sessão de navegador. No modo paralelo, muitos testes compartilham essa sessão, então o painel do provedor não consegue separar o vídeo, os logs ou o status de aprovação/falha por teste. `userContexts` também precisa que a grid do provedor suporte `browser.createUserContext` (e `browser.removeUserContext` com o Mocha). O modo paralelo ainda não foi testado em nenhum provedor de nuvem.

Recomendamos que você deixe o modo paralelo desativado ao executar em um provedor de nuvem e use [`maxInstances`](./OrganizingTestSuites.md) para executar arquivos de spec em paralelo. Para desativá-lo, remova `parallelMode` das opções do framework. Se você remover apenas `'wdio:experimentalBiDiCommands'`, os testes são executados um após o outro e cada execução registra um aviso.

## Solução de problemas {#troubleshooting}

### `parallelMode: "contexts" requires 'wdio:experimentalBiDiCommands': true to be set in capabilities` {#parallelmode-contexts-requires-wdioexperimentalbidicommands-true-to-be-set-in-capabilities}

Adicione `'wdio:experimentalBiDiCommands': true` à capability. Sem ela, os testes são executados um após o outro. Com o Cucumber, a mensagem é `Parallel mode (cucumberOpts.parallelMode: "contexts") requires "wdio:experimentalBiDiCommands" to be set in capabilities`.

### `... is set but the browser session does not support WebDriver Bidi` {#-is-set-but-the-browser-session-does-not-support-webdriver-bidi}

A sessão usa WebDriver Classic. Remova `'wdio:enforceWebDriverClassic': true` da capability, ou use um navegador e driver com suporte a WebDriver BiDi. Com o Cucumber, a mensagem é `Parallel mode (cucumberOpts.parallelMode: "contexts") requires a WebDriver Bidi session. Falling back to sequential execution.`

### `parallelMode: "userContexts" requires browser.createUserContext and browser.removeUserContext, which this driver does not support` {#parallelmode-usercontexts-requires-browsercreateusercontext-and-browserremoveusercontext-which-this-driver-does-not-support}

O driver não consegue criar user contexts. Use `parallelMode: 'contexts'` ou atualize o navegador e o driver. Com o Cucumber, a mensagem é `cucumberOpts.parallelMode "userContexts" requires browser.createUserContext, which this driver does not provide. Use a driver with BiDi user context support or set parallelMode to "contexts" (shares cookies and storage between scenarios).`

### `... is not supported inside parallel mode tests because ...` ou `... is not supported in parallel mode` {#-is-not-supported-inside-parallel-mode-tests-because--or--is-not-supported-in-parallel-mode}

O teste chamou um comando de [Comandos que lançam erro no modo paralelo](#commands-that-throw-in-parallel-mode). Use a alternativa da tabela.

### `bail is not supported in parallel mode` / `retries is not supported in parallel mode` {#bail-is-not-supported-in-parallel-mode--retries-is-not-supported-in-parallel-mode}

Remova `mochaOpts.bail` ou `mochaOpts.retries`, ou o `this.retries(n)` / `.retries(n)` do teste que o erro nomeia, ou execute o arquivo de spec sem `parallelMode`. Para repetir um teste no modo paralelo, use os [retries do WebdriverIO](./Retry.md) (`it(title, fn, retries)`).

### `Suite-level hooks (before()/after()) run once per test in parallel mode` {#suite-level-hooks-beforeafter-run-once-per-test-in-parallel-mode}

O arquivo de spec tem hooks `before()` ou `after()`. Eles são executados para cada teste. Mova a configuração que deve ser executada apenas uma vez para `beforeSuite` / `afterSuite` em `wdio.conf.ts`.

## Páginas relacionadas {#related-pages}

- [Organizando Suítes de Teste](./OrganizingTestSuites.md): execute arquivos de spec em paralelo com `maxInstances`
- [Sharding](./Sharding.md): divida a suíte entre máquinas
- [Frameworks](./Frameworks.md): todas as opções do Mocha e do Cucumber
- [Protocolos de Automação](./AutomationProtocols.md): WebDriver BiDi e WebDriver Classic