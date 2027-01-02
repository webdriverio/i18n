---
id: v10-migration
title: Da v9 para a v10
description: Atualize um projeto WebdriverIO v9 para a v10, incluindo todas as mudanças incompatíveis e uma skill para agentes de programação que aplica este guia.
---

Este guia reúne as mudanças incompatíveis do WebdriverIO `v10` e o que você precisa fazer a respeito delas.

Ao contrário das versões principais anteriores, a maioria dessas mudanças não pode ser aplicada pelo [codemod](https://github.com/webdriverio/codemod) do WebdriverIO, porque elas dependem do que seus testes realmente significam. As [assinaturas de comandos legadas](#legacy-command-signatures) abaixo são substituições mecânicas. Cada uma das outras seções descreve como encontrar os pontos afetados na sua suíte.

## Migrar com um agente de programação {#migrate-with-a-coding-agent}

Dê ao seu agente a skill de migração para a v10 e peça que ele migre a suíte para o WebdriverIO v10, seguindo esta página. A skill é o procedimento: o que procurar, qual codemod executar e quando parar. Esta página é a fonte da verdade para cada mudança incompatível.

Instale-a a partir do projeto que você está atualizando. A [CLI de skills](https://skills.sh) lê [`.agents/skills/wdio-v10-migration/SKILL.md`](https://github.com/webdriverio/webdriverio/blob/main/.agents/skills/wdio-v10-migration/SKILL.md) deste repositório e a grava no diretório de skills dos agentes que você escolher:

```sh
npx skills add webdriverio/webdriverio --skill wdio-v10-migration
```

`--skill wdio-v10-migration` instala esta skill. Skills para trabalhar no repositório do WebdriverIO são marcadas como internas e não são oferecidas. A CLI pergunta para quais agentes instalar e grava a skill no diretório de projeto de cada agente. Você também pode anexar esse arquivo ao chat.

Seletores estritos e listas `specs` / `exclude` sem prefixo nas capabilities só aparecem quando a suíte é executada. A skill não consegue decidir esses casos apenas a partir do código-fonte.

## Node.js {#nodejs}

O WebdriverIO v10 requer Node.js 22.23.4, 24.22.1 ou 26.12.1, ou uma versão posterior dessas linhas. Essas são as primeiras versões com o [armazenamento de CAs atualizado](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases) para o comprometimento da CA intermediária eMudhra. O Node.js 18 e 20 não são mais suportados, e o Node.js 23 e 25 não são suportados. A CI cobre Node.js 22, 24 e 26.

## Testes de componentes {#component-tests}

O browser runner continua rodando no Chrome 90, Edge 90, Firefox 90 e Safari 14.1 ou mais recentes. Veja [Suporte a navegadores](/docs/component-testing#browser-support).

O código passado para `browser.execute` permanece em ES2021, para que possa rodar em navegadores mais antigos sob teste. Esse mínimo não mudou.

## Mocha {#mocha}

`@wdio/mocha-framework` e `@wdio/browser-runner` dependem do [Mocha 12](https://mochajs.org/blog/mocha-12-stable/). O Mocha 12 precisa de Node.js `^20.19.0 || >=22.12.0`, o que é coberto pelo mínimo da v10 de Node.js 22.23.4.

```diff
- mochaOpts: { compilers: ['ts:ts-node/register'] }
+ mochaOpts: { require: ['ts-node/register'] }
```

`mochaOpts.compilers` foi removido. O Mocha removeu a flag `--compilers`, obsoleta há muito tempo, então mapeamentos de compiladores remanescentes são ignorados. Carregue transpiladores ou outros arquivos de configuração com `mochaOpts.require`.

O WebdriverIO segue o timeout do Mocha: `this.timeout()` em um teste ou hook, e `mochaOpts.timeout: 0`, que desativa o timeout. Na v9, o WebdriverIO ignorava `this.timeout()` em um teste, e a partir da 9.22 `mochaOpts.timeout: 0` fazia todos os testes falharem ("Timeout after -3ms"). O argumento `retry` do WebdriverIO não executa um teste novamente após um timeout. Veja [Timeouts do Mocha e os hooks do WebdriverIO](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks), também para `mochaOpts.parallelMode`. Novidade na v10: [testes paralelos em um arquivo de spec](./ParallelTests.md) com `mochaOpts.parallelMode` ou `cucumberOpts.parallelMode`, e [`@wdio/vitest-framework`](./VitestFramework.md) para executar specs do Vitest com `framework: 'vitest'`.

`failHookAffectedTests` tem como padrão `true`. Um hook `before` ou `beforeEach` que falha faz falhar os testes que esse hook pulou. Defina `mochaOpts.failHookAffectedTests` como `false` para reportar apenas o hook.

O título de um hook contém a descrição ou o nome da função do hook, como no Mocha: `"before each" hook: login for "my test"` para `beforeEach('login', fn)` ou `beforeEach(function login () {})`, ou nenhum nome para um hook anônimo: `"before each" hook for "my test"`. Na v9 ele continha `wrappedHook`, o nome do wrapper do WebdriverIO. Você vê esse título no erro de um teste que um hook com falha pulou, e nos nomes de hooks de nível raiz, por exemplo no Allure.

Use `expect-webdriverio` 8, veja [expect-webdriverio 8](#expect-webdriverio-8). O Mocha pode carregar esse pacote duas vezes em um mesmo processo; ele compartilha o estado das asserções entre essas cópias ([expect-webdriverio#2221](https://github.com/webdriverio/expect-webdriverio/pull/2221)).

Mudanças do Mocha 12 que podem vazar por meio de `mochaOpts`:

- `grep` aceita flags modernas de RegExp.
- `ui` continua sendo `bdd`, `tdd`, `qunit` ou `exports`. Interfaces personalizadas devem manter o sufixo `*-bdd`, `*-tdd` ou `*-qunit`.
- `parallel` continua sem suporte. O WDIO controla o paralelismo de specs; o pool de workers do Mocha gerará um erro se você o habilitar.

O Mocha 12 é ESM-first (`"type": "module"`). O `require('mocha')` programático continua funcionando no Node 22 via `require(esm)`. A CLI do Mocha no WDIO (`wdio run … --mochaOpts.*`) não mudou; a própria CLI do Mocha agora usa `util.parseArgs` em vez de yargs.

## Cucumber {#cucumber}

`@wdio/cucumber-framework` depende do [`@cucumber/cucumber` 13](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300).

O Cucumber 13 requer Node.js 22, 24 ou 26 ou posterior. Ele não roda no Node.js 20, 23 ou 25. O pacote do framework declara a faixa da v10, que também exclui o Node.js 23 e 25.

```diff
- cucumberOpts: { tagExpression: '@smoke' }
+ cucumberOpts: { tags: '@smoke' }
```

`tagExpression` não possui alias. Defini-lo lança um erro, para que um filtro remanescente não execute silenciosamente todos os cenários.

O Cucumber 13 não exporta mais `Cli`. Execuções programáticas passam por `runCucumber` de `@cucumber/cucumber/api`, que é o que o adaptador já usa.

Outras mudanças incompatíveis do Cucumber 13 (caminhos ambíguos de formatadores, workers paralelos, `BeforeAll` / `AfterAll`) estão descritas no [guia de atualização do Cucumber](https://github.com/cucumber/cucumber-js/blob/main/UPGRADING.md#1300).

### `strict` e perfis {#strict-and-profiles}

`cucumberOpts.strict` tem como padrão `true`, como no Cucumber: um passo pendente faz a execução falhar, e os reporters ainda mostram o passo como pendente. Defina `strict: false` para manter o comportamento da v9.

Os valores em um perfil ou arquivo de configuração do Cucumber são usados: o arquivo em `cucumberOpts.file` ou, sem ele, o arquivo padrão do Cucumber na pasta de trabalho (`cucumber.js`, `.cjs`, `.mjs`, `.json`, `.yaml` ou `.yml`). Um valor em `cucumberOpts` prevalece sobre o perfil; antes, os padrões do WebdriverIO (por exemplo `retry: 0`) também prevaleciam, então um perfil só podia definir algumas opções. As listas `require` e `import` do perfil também são carregadas, junto com as de `cucumberOpts`. Os valores `paths`, `requireModule` e `loader` do perfil não são usados, e o worker registra um aviso: use `specs` e `cucumberOpts.requireModule` (o WebdriverIO tem seu próprio loader de TypeScript). Uma pasta no `require` ou `import` do perfil também não é carregada, com um aviso: use um glob como `features/support/**/*.js`. Remova um arquivo de configuração do Cucumber que você não usa, ou defina `cucumberOpts.file: false`.

### Hooks `BeforeAll` e `AfterAll` {#beforeall-and-afterall-hooks}

Um `BeforeAll` / `AfterAll` do Cucumber agora é reportado como um hook da feature, com sucesso ou falha (antes, um com falha não aparecia em nenhum relatório). Os comandos do navegador e os logs de console do seu corpo pertencem ao hook: os de um `AfterAll` ficavam antes no último passo do último cenário. O Allure mostra cada um como um fixture da feature (defina `disableMochaHooks: true` para ocultar os que passaram), e o `@wdio/json-reporter` o lista nos `hooks` da feature. Os próprios hooks `beforeFeature` / `afterFeature` do WebdriverIO não são reportados.

### uid da feature {#feature-uid}

O uid de uma feature do Cucumber é o caminho do arquivo da feature a partir de `rootDir`, não o nome do arquivo: `features/admin/login.feature:1:1` em vez de `login.feature:1:1`. Dois arquivos de feature com o mesmo nome em pastas diferentes não compartilham mais um uid. O `parent` e o `fullTitle` de um cenário usam esse uid. `%`, `:` e `#` no caminho são codificados como `%25`, `%3A` e `%23`, então `uid.split(':')[1]` continua sendo a linha e um `#` apenas inicia um número de parte. Em specs agrupadas com ordem aleatória, uma feature que começa novamente tem o uid de suíte `<uid>#2`.

Com `scenarioLevelReporter: true`, o `historyId` do Allure vem de `fullTitle`, então o histórico do Allure de cada cenário recomeça com essa mudança. Ele também recomeça quando o `rootDir` ou o caminho do arquivo da feature muda. Para manter um único histórico para arquivos de configuração em pastas diferentes, defina o mesmo `rootDir` em cada um deles.

## Jasmine {#jasmine}

`@wdio/jasmine-framework` depende do [Jasmine 6](https://jasmine.github.io/upgrade-guides/6.0). O Jasmine 6 é testado no Node.js 20, 22 e 24. O mínimo da v10 de Node.js 22.23.4 já cobre essa faixa.

`jasmineNodeOpts` foi removido. Configure o Jasmine com `jasmineOpts`. Definir `jasmineNodeOpts` lança um erro:

```text
The option "jasmineNodeOpts" was removed in WebdriverIO v10. Use "jasmineOpts" instead.
```

```diff
- jasmineNodeOpts: { defaultTimeoutInterval: 60000 }
+ jasmineOpts: { defaultTimeoutInterval: 60000 }
```

`jasmineOpts.failFast` não é mais lido. Use `jasmineOpts.stopOnSpecFailure`. Um `failFast` remanescente não interrompe a suíte. O `failFast` do Cucumber é uma opção diferente e continua funcionando.

```diff
- jasmineOpts: { failFast: true }
+ jasmineOpts: { stopOnSpecFailure: true }
```

`jasmineOpts.stopSpecOnExpectationFailure` foi removido. Use `jasmineOpts.oneFailurePerSpec`. Definir a chave antiga lança um erro:

```text
The option "jasmineOpts.stopSpecOnExpectationFailure" was removed in WebdriverIO v10. Use "jasmineOpts.oneFailurePerSpec" instead.
```

```diff
- jasmineOpts: { stopSpecOnExpectationFailure: true }
+ jasmineOpts: { oneFailurePerSpec: true }
```

Os matchers síncronos do Jasmine voltaram a ser síncronos. Na v9, o `expect` global era o `expectAsync` do Jasmine, então `expect(1).toBe(1)` retornava uma promise. Na v10, os matchers embutidos do Jasmine e os matchers que você adiciona com `jasmine.addMatchers` retornam `undefined`. Os matchers do WebdriverIO, os matchers assíncronos do Jasmine e os matchers de `jasmine.addAsyncMatchers` ainda retornam uma promise, então continue usando `await` neles. Você não precisa mudar `await expect($('#logo')).toBeDisplayed()` para `expectAsync()`: o `expect` global encaminha os matchers do WebdriverIO para `expectAsync` por você. `await expect(1).toBe(1)` continua funcionando.

Uma asserção síncrona com falha sem `await` agora faz a spec falhar. Na v9, ela era uma promise rejeitada: se nada a aguardasse, a spec podia passar, com apenas uma rejeição não tratada no log. Após a atualização, observe as specs que começarem a falhar. Elas tinham uma falha oculta na v9, e a correção está no teste ou na aplicação, não na chamada de `expect`:

```js
it('saves the form', async () => {
    const onSave = jasmine.createSpy('onSave')
    await submitForm(onSave)
    // v9: passava mesmo quando `onSave` não era chamado
    // v10: falha quando `onSave` não é chamado
    expect(onSave).toHaveBeenCalled()
})
```

O resultado de um matcher síncrono agora é `undefined`, então `.then()` ou `.catch()` sobre ele lança um `TypeError`:

```diff
- expect(total).toBe(3).then(() => log('ok'))
+ expect(total).toBe(3)
+ log('ok')
```

Outros efeitos dessa mudança:

- `oneFailurePerSpec` agora interrompe a spec na sua primeira asserção com falha: imediatamente para um matcher síncrono, e quando a promise é resolvida para um matcher assíncrono aguardado.
- Os matchers de spy do Jasmine funcionam sem `await`. Na v9, `toHaveBeenCalled`, `toHaveSpyInteractions` e `toHaveNoOtherSpyInteractions` falhavam com "Does not take arguments", e um spy não chamado passava sem `await`.
- `jasmine.addMatchers` não é mais substituído, então o Jasmine não mostra mais seu aviso "Monkey patching detected".

Um `afterAll` com falha agora faz a execução falhar. Na v9, o reporter mostrava o hook com falha, mas a execução ainda passava. Um arquivo de spec que começa a falhar dessa forma tinha uma falha oculta na v9: corrija o hook.

`toHaveSize` tem dois significados. Em um valor do WebdriverIO, ele é o matcher do WebdriverIO e verifica o tamanho do elemento: um elemento, um array de elementos (incluindo o resultado de `$$().filter()`), um `Element[]`, um elemento multi-remote, um navegador, um browsing context, um mock, o wrapper `some()` ou uma promise como um `$()` encadeável. Em qualquer outro valor, ele é o matcher do Jasmine e verifica o comprimento. Na v9, o matcher do Jasmine sempre era executado.

```js
expect([1, 2]).toHaveSize(2)                                   // Jasmine, síncrono
await expect($('#logo')).toHaveSize({ width: 32, height: 32 }) // WebdriverIO, assíncrono
```

Os tipos seguem as mesmas regras. `@wdio/jasmine-framework` agora tipa o `expect` global com os matchers do Jasmine, mais os matchers do WebdriverIO e os matchers assíncronos do Jasmine, que retornam uma promise. Remova `expect-webdriverio/jasmine-wdio-expect-async` de `types` no seu `tsconfig.json`, porque ele tipa todos os matchers como assíncronos. Adicione `jasmine` se ainda não estiver lá:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "types": ["node", "@wdio/globals/types", "expect-webdriverio/jasmine-wdio-expect-async", "@wdio/jasmine-framework"]
+        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
     }
 }
```

`expect.oneOf()` e `expect.multiRemote()` agora também funcionam em specs do Jasmine. Antes, eles não estavam no `expect` do Jasmine em tempo de execução.

## expect-webdriverio 8 {#expect-webdriverio-8}

`@wdio/globals`, `@wdio/runner` e `@wdio/browser-runner` requerem `expect-webdriverio` 8 como peer dependency. Na v9, era `expect-webdriverio` 5, 6 ou 7. Se o seu `package.json` lista `expect-webdriverio`, atualize-o para a versão 8 na mesma mudança que os pacotes `@wdio/*`.

O `expect-webdriverio` 8 tem suas próprias mudanças incompatíveis. Seu [guia de migração da v7 para a v8](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v7-to-v8) lista cada mudança e sua substituição. Vindo do `expect-webdriverio` 5 ou 6, leia também seu [guia de migração da v5 para a v6](https://github.com/webdriverio/expect-webdriverio/blob/main/docs/Migrations.md#migration-guide-v5-to-v6): a versão 8 remove as APIs que da 5.6.9 à 6.0.0 foram marcadas como obsoletas. A versão 7 não tem guia de migração. Ela adiciona suporte a multi-remote, e `toMatchSnapshot()` e `toMatchInlineSnapshot()` em `$$()` agora armazenam o `outerHTML` de cada elemento: atualize esses snapshots. Estas mudanças são as que mais provavelmente afetarão uma suíte de testes:

- `toHaveText` em `$$()` compara os elementos índice por índice. Um array esperado em ordem diferente da página falha. Use a ordem da página, `expect.oneOf()` ou `expect.arrayContaining()`.
- Um array de valores esperados em um único elemento faz falhar `toHaveText`, `toHaveHTML`, `toHaveComputedLabel`, `toHaveComputedRole` e `toHaveElementClass`. Use `expect.oneOf()`. Para `toHaveElementClass`, um array significava "tem qualquer uma destas classes": use `expect.oneOf()`, ou uma asserção para cada classe quando o elemento precisar ter todas elas.
- Um matcher de lista (`expect.arrayContaining()`, `expect.arrayOf()`) em um único elemento, ou com `some()`, lança um erro. Em `$$()`, ele compara os valores de todos os elementos de uma vez.
- Um atributo ou propriedade ausente nunca corresponde, nem mesmo com um matcher que aceita a ausência de valor, como `expect.not.stringContaining()`.
- Valores `URL`, `Set`, `Map` e binários são comparados pelo seu conteúdo. Uma asserção que passava por engano agora pode falhar.
- Os tipos auxiliares não são mais globais. Um arquivo que usa `Test`, `TestResult`, `Scenario` ou `WdioCustomMatchers` sem um import falha com `Cannot find name`: use `Frameworks.Test`, `Frameworks.TestResult` e `Frameworks.Scenario` de `@wdio/types`, e `ExpectWebdriverIO.Matchers`.
- `setFeatureFlags()` e a opção `featureFlags` foram removidos.
- Estas APIs obsoletas foram removidas: `setOptions` (use `setDefaultOptions`), `getConfig` (use `getDefaultOptions`), `matchers` (use `wdioCustomMatchers`), `toHaveAttr` (use `toHaveAttribute`), `toHaveClass` (use `toHaveElementClass`), `toBeRequestedWithResponse()` (use `toBeRequestedWith({ response })`) e `expect-webdriverio/types` (use `expect-webdriverio/expect-global`).
- Os hooks `beforeAssertion` e `afterAssertion` recebem o nome do alias que o teste chamou, para `toBeExisting`, `toBePresent`, `toHaveLink`, `toHaveValue` e `toBeRequested`. Na v9, eles recebiam o nome do matcher por trás do alias, por exemplo `toExist` para `toBeExisting`.
- Em um navegador multi-remote, passe o resultado de `$$()` para `expect`. Um array simples como `[...elements]` ou `Array.from(elements)` não é reconhecido como elementos, e a asserção falha.

Em um navegador multi-remote, uma asserção verifica todas as instâncias, e `expect.multiRemote()` fornece um valor esperado por instância. Veja [Asserções multi-remote](/docs/multiremote#assertions).

`autoAssertOnTestEnd: false` agora tem efeito. A v9 o ignorava, então falhas de soft assertion sempre faziam o teste falhar. Se você o define, chame `expect.assertSoftFailures()` nos seus testes, ou remova a opção: caso contrário, uma falha de soft assertion não faz mais o teste falhar.

## Pacotes de drivers {#driver-packages}

O WebdriverIO v10 inicia o Firefox, o Edge e o Safari com `geckodriver` 8, `edgedriver` 8 e `safaridriver` 3. Na v9, ele usava `geckodriver` e `edgedriver` 6 ou 7, e `safaridriver` 1 ou 2. O WebdriverIO os instala, então você não precisa listá-los. Se o seu `package.json` lista algum deles, atualize-o na mesma mudança que os pacotes `@wdio/*`.

`geckodriver` e `edgedriver` usam `@wdio/logger` como peer dependency, então registram logs pelo logger da sua instalação do WebdriverIO. Na v9, `geckodriver` e `edgedriver` traziam sua própria cópia do `@wdio/logger`, e essa segunda cópia esvaziava o arquivo de log em `outputDir`. Execute `npm ls @wdio/logger`: todas as cópias devem ser da versão 10. Um plugin ou serviço que ainda depende da versão 9 tem o mesmo efeito.

As [notas de atualização dos drivers](https://github.com/webdriverio/driver#upgrading-to-geckodriver-8-edgedriver-8-and-safaridriver-3) listam todas as mudanças. Estas mudanças podem afetar um projeto WebdriverIO:

- Os downloads dos drivers usam `HTTPS_PROXY` e `HTTP_PROXY`. Na v9, os downloads do `geckodriver` e do `edgedriver` os ignoravam. Se um proxy está definido no seu ambiente, mas a CDN do driver precisa ser acessada diretamente, adicione seu host a `NO_PROXY`.
- O `geckodriver` não lê mais `GECKODRIVER_FILEPATH`. Use `GECKODRIVER_PATH`.
- `wdio:edgedriverOptions` e `wdio:safaridriverOptions` aceitam `spawnOpts`, assim como `wdio:chromedriverOptions`.

## Downloads de navegadores {#browser-downloads}

Na v9, o WebdriverIO extraía ele mesmo os arquivos zip do Chrome, Chromium e Chromedriver. Na v10 ele usa o comando de sistema `unzip` no Linux e no macOS (`tar.exe` ou PowerShell no Windows). Imagens Docker enxutas, como `node:24-slim`, não o possuem: instale-o, veja [Docker](/docs/docker#images-where-webdriverio-downloads-the-browser).

Na v9, os downloads do Chrome, Chromium, Firefox e Chromedriver usavam `HTTPS_PROXY` e `HTTP_PROXY`. Na v10 eles os usam apenas quando `proxy-agent` está instalado no seu projeto, ou quando o Node.js é executado com `NODE_USE_ENV_PROXY=1`. O WebdriverIO registra um aviso quando uma variável de proxy está definida, mas o download a ignoraria. Veja [Proxy para downloads de navegadores e drivers](/docs/proxy#proxy-for-browser-and-driver-downloads).

## Proxy com `setGlobalDispatcher` {#proxy-with-setglobaldispatcher}

O WebdriverIO v10 usa `undici` 8. Na v9, usava `undici` 6. Se a sua configuração chama `setGlobalDispatcher` do seu próprio `undici`, atualize esse pacote para a versão 8. O WebdriverIO não enxerga um dispatcher definido pelo `undici` 6, ou pelo `undici` 7 anterior ao 7.27: suas requisições então ignoram esse proxy, sem erro.

## Perfil do Chrome no Windows {#chrome-profile-on-windows}

Na v9, um worker do testrunner no Windows dava ao Chrome a pasta de perfil `wdio-chrome-<worker id>-<time>` em `outputDir` (ou na pasta temporária) quando suas capabilities não definiam `--user-data-dir`. A pasta permanecia no disco após a execução, e duas sessões de um mesmo worker, por exemplo as instâncias de um worker multi-remote, podiam receber a mesma pasta.

Na v10, o WebdriverIO não adiciona nenhuma pasta de perfil. O ChromeDriver dá a cada sessão seu próprio perfil temporário na pasta temporária do sistema, também após `reloadSession()`, como no Linux e no macOS. Para manter um perfil, por exemplo seus crash dumps do `Crashpad`, defina seu próprio `--user-data-dir`. O WebdriverIO nunca o altera nem o exclui. Dê a cada sessão sua própria pasta: as capabilities no arquivo de configuração são lidas uma vez pelo launcher, então defina a pasta em `beforeSession`, que é executado em cada worker:

```js
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const config = {
    // ...
    beforeSession (config, capabilities) {
        if (!/chrom/i.test(capabilities.browserName ?? '')) {
            return
        }
        const chromeOptions = capabilities['goog:chromeOptions'] ??= {}
        if (chromeOptions.args?.some((arg) => arg.includes('user-data-dir'))) {
            return
        }
        chromeOptions.args = [...(chromeOptions.args ?? []), `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'my-profile-'))}`]
    }
}
```

Essas pastas permanecem no disco após a execução: exclua-as quando não precisar mais delas.

Em uma configuração multi-remote, `capabilities` tem uma entrada para cada instância: faça o mesmo para cada `capabilities[name].capabilities`. Com capabilities W3C, use `capabilities.alwaysMatch`.

## Global multi-remote {#multi-remote-global}

O global em minúsculas `multiremotebrowser` foi removido, do `@wdio/globals` e também dos globais do `eslint-plugin-wdio`. Use `multiRemoteBrowser`.

```diff
- import { multiremotebrowser } from '@wdio/globals'
+ import { multiRemoteBrowser } from '@wdio/globals'
```

## Capabilities {#capabilities}

`specs` e `exclude` nas capabilities não são mais lidos. Use `wdio:specs` e `wdio:exclude`.

```diff
  capabilities: [{
      browserName: 'chrome',
-     specs: ['./test/specs/chrome/**/*.js'],
-     exclude: ['./test/specs/chrome/skip.js']
+     'wdio:specs': ['./test/specs/chrome/**/*.js'],
+     'wdio:exclude': ['./test/specs/chrome/skip.js']
  }]
```

As chaves de configuração de nível superior continuam sendo `specs` e `exclude`. Uma lista sem prefixo remanescente em uma capability não seleciona arquivos para essa capability. A capability então usa os `specs` e `exclude` de nível superior.

Os aliases `tunnelIdentifier` e `parentTunnel` foram removidos dos tipos de opções do Sauce Labs. Use `tunnelName` e `tunnelOwner`.

## `--shard` {#--shard}

`--shard` começa em 1. Na v9, `--shard 0/4` não executava nenhuma spec e passava, e `--shard 0/1` executava todas as specs. Ambos agora falham com `the "shard.current" value has to be an integer between 1 and "shard.total"`. Uma matriz de CI com índice baseado em 0 deve usar de 1 a 4.

## TypeScript {#typescript}

Os tipos `Element`, `MultiRemoteBrowser` e `MultiRemoteElement` exportados por `webdriverio` foram removidos. Use o namespace global `WebdriverIO`.

```diff
- import type { Element } from 'webdriverio'
- const elem: Element = await $('#foo')
+ const elem: WebdriverIO.Element = await $('#foo')
```

`ChainablePromiseElement` agora declara `then`, e `ChainablePromiseArray` declara `then`, `catch` e `finally`. Os tipos encadeáveis descrevem o valor antes do `await`. Eles não correspondem mais ao valor aguardado:

```ts
let elem: ChainablePromiseElement
elem = await $('h1')
// TS2741: Property 'then' is missing in type 'Element' but required in type 'ChainablePromiseElement'.

let elems: ChainablePromiseArray
elems = await $$('li')
// TS2322: Type 'ElementArray' is not assignable to type 'ChainablePromiseArray'.
```

Tipe o valor aguardado como `WebdriverIO.Element` ou `WebdriverIO.ElementArray`:

```diff
- let elem: ChainablePromiseElement = await $('h1')
- let elems: ChainablePromiseArray = await $$('li')
+ let elem: WebdriverIO.Element = await $('h1')
+ let elems: WebdriverIO.ElementArray = await $$('li')
```

Ambos os tipos encadeáveis agora correspondem a `T extends PromiseLike<unknown>`. Um tipo condicional que verifica `PromiseLike` segue outro ramo para `$()` e `$$()` em relação à v9. Por exemplo, `Awaited<ChainablePromiseElement>` agora é `WebdriverIO.Element`, e `Awaited<ChainablePromiseArray>` é `WebdriverIO.ElementArray`.

As propriedades de um `$$()` não aguardado mudaram de tipo. Elas estão disponíveis imediatamente, antes de a consulta ser resolvida, então leia-as sem `await` ou `.then()`:

| Propriedade | v9 | v10 |
|---|---|---|
| `selector` | `Promise<Selector>` | `Selector \| undefined` |
| `parent` | `Promise<...>` | o pai, não uma promise (veja abaixo) |
| `foundWith` | nenhuma | o comando que encontrou a lista, por exemplo `$$` ou `custom$$` |
| `props` | nenhuma | os argumentos extras desse comando |

```diff
- const selector = await $$('li').selector
+ const selector = $$('li').selector
```

Em uma consulta encadeada como `$('form').$$('input')`, `parent` é o encadeável `$('form')` até a lista ser resolvida, e o elemento resolvido depois disso. Aguarde a lista antes de usar `parent` como elemento.

Em tempo de execução, `filter()`, `filterSeries()` e `slice()` em uma lista `$$()` retornam uma lista de elementos, não um array simples. O resultado mantém `selector`, `foundWith`, `parent` e `props` da lista de origem. Na v9, `filter()` retornava um array simples sem essas propriedades. Os tipos ainda não refletem isso: `filter()` e `filterSeries()` são declarados como retornando `Promise<WebdriverIO.Element[]>`, e `slice()` retorna `WebdriverIO.Element[]`, então o TypeScript reporta um erro quando você lê essas propriedades no resultado.

O WebdriverIO não executa a consulta novamente para a própria lista derivada: um índice além do seu fim não espera por mais correspondências, e nunca retorna um elemento que o filtro excluiu. Seus membros continuam sendo os elementos da consulta de origem, com seus `selector` e `index` originais. Se um membro ficar obsoleto (stale), o WebdriverIO o busca novamente a partir da consulta de origem naquele índice, o que pode ser outro elemento se a página tiver mudado. Código que executa novamente a consulta de uma lista a partir das propriedades da lista, por exemplo `parent[foundWith](selector, ...props)`, obtém a lista completa, não a filtrada.

Os pacotes publicados definem `typeScriptVersion` como 6.0.3, correspondendo à versão do TypeScript com a qual este repositório é compilado.

`browser.mock()` aceita o `URLPattern` do `urlpattern-polyfill` e o `URLPattern` nativo (global no Node.js 24, e tipado pela biblioteca `dom` do TypeScript 6).

O TypeScript 6 torna obsoletos `"moduleResolution": "node"` e `"baseUrl"`, e faz de `strict` o padrão. O `create-wdio` agora gera `"moduleResolution": "bundler"` para projetos ESM e `"NodeNext"` para projetos CommonJS. Se você atualizar o TypeScript em um projeto existente, altere essas opções no seu `tsconfig.json`.

Para um projeto ESM:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
+        "moduleResolution": "bundler",
         "module": "ESNext"
     }
 }
```

Para um projeto CommonJS, use `NodeNext` para ambas as opções, como o `create-wdio` faz:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
-        "moduleResolution": "node",
-        "module": "CommonJS"
+        "moduleResolution": "NodeNext",
+        "module": "NodeNext"
     }
 }
```

O TypeScript 6 também muda o padrão de `types` para `[]`, então ele não carrega mais todos os pacotes `@types/*` instalados. Se o seu `tsconfig.json` não tem uma lista `types`, globais como `describe` e `it` do Mocha falham com `Cannot find name`. Liste os pacotes de tipos que seus testes usam, como o `create-wdio` faz. Por exemplo, com Mocha:

```diff title="tsconfig.json"
 {
     "compilerOptions": {
+        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
     }
 }
```

`npm create wdio@latest` grava `compilerOptions.target` e `compilerOptions.lib` como `es2024`. Verificar os tipos desse arquivo requer TypeScript 5.7 ou mais recente. O `tsx`, que executa a configuração e os testes, não verifica tipos, então um compilador mais antigo só importa quando você mesmo executa o `tsc`.

Um `tsconfig.json` existente não é reescrito. Uma configuração gerada que estende outra configuração mantém o `target` e o `lib` da configuração pai.

No hook `afterAssertion`, o tipo de `params.result` agora é `{ pass, message }`, como os matchers o fornecem. Na v9, o tipo era `{ result, message }`, mas `params.result.result` era sempre `undefined` em tempo de execução. Leia `params.result.pass`:

```diff
  afterAssertion (params) {
-     console.log(params.matcherName, params.result.result)
+     console.log(params.matcherName, params.result.pass)
  }
```

`pass` é `true` quando o valor corresponde ao valor esperado, também com `.not`. Assim, com `.not`, a asserção passa quando `pass` é `false`. O hook não informa se o teste usou `.not`.

## Hooks de comando {#command-hooks}

Um comando de elemento executa os hooks `beforeCommand` e `afterCommand` uma vez, com os argumentos do comando. Na v9, ele os executava 2 ou 3 vezes, e a primeira chamada recebia `[]` como `args`. Um comando executado dentro de outro (por exemplo `getElementText` em `getText`) ainda tem seu próprio par. Os hooks não são executados para a função de evento `emit`. Um hook que conta comandos ou mede seu tempo vê cada comando uma vez.

Para um comando de elemento, `beforeCommand` é executado antes de o WebdriverIO esperar pelo elemento, então o elemento ainda pode estar ausente nesse ponto. `afterCommand` é executado após a espera e qualquer nova tentativa, com o resultado ou o erro da última tentativa. Um hook que precisa do elemento encontrado usa `afterCommand`.

Um comando alterado com `overwriteCommand()`, e uma consulta encadeada sobre uma promise (`$('a').$('b')`), ainda podem executar os hooks mais de uma vez.

## Reporters {#reporters}

O evento `result` do navegador é encaminhado aos reporters como `client:afterCommand`. Esse payload e o tipo `AfterCommandArgs` não têm mais a propriedade `name`. Leia `command` em vez disso. Comandos personalizados já enviavam `command`.

```diff
  onAfterCommand(args) {
-     console.log(args.name)
+     console.log(args.command)
  }
```

### Reporters personalizados com Cucumber {#custom-reporters-with-cucumber}

Em uma execução sequencial, o Cucumber agora envia `test:end` após cada passo (ou cada cenário com `scenarioLevelReporter`), então `onTestEnd` é executado como no Mocha e no Jasmine. Uma tentativa de cenário que o Cucumber executa novamente com `scenarioLevelReporter` termina com `onTestRetry` e não recebe `onTestEnd`. Finalize seu trabalho para um teste em `onTestEnd` e, para essa tentativa, em `onTestRetry`. Um reporter que faz esse trabalho em `onTestPass` ou `onTestFail` além de em `onTestEnd`, porque o Cucumber não enviava `onTestEnd`, agora o faz 2 vezes.

O passo que falha em uma tentativa que o Cucumber executa novamente agora chama `onTestRetry`, não `onTestFail`. O WebdriverIO remove essa tentativa de `this.counts` antes de chamar `onSuiteRetry`. Veja [Reporter personalizado](/docs/customreporter).

### Allure {#allure}

`addEnvironment(name, value)` no `@wdio/allure-reporter` foi removido. Ele não tinha efeito. Defina as linhas de ambiente com [`reportedEnvironmentVars`](/docs/allure-reporter) nas opções do reporter Allure.

### Reporter JSON {#json-reporter}

`state.failed` conta apenas a última tentativa de um teste com nova tentativa. Na v9, contava cada tentativa com falha. Com `retries` do Mocha, `retry` do Cucumber com `scenarioLevelReporter` e `retry` do Vitest, as tentativas anteriores permanecem em `suites[].tests` com `state: 'failed'` e `retried: true`: ignore-as quando seu script contar testes. Com `retry` do Cucumber no nível de passo, as tentativas anteriores não estão no arquivo. Com o Vitest, um hook de uma tentativa repetida, e um hook cujo erro é a falha do seu teste, não contam em `state.failed`.

### Reporter JUnit {#junit-reporter}

Em uma execução multi-remote, o `classname` de um caso de teste e a propriedade `capabilities` nomeiam cada instância e seu navegador, por exemplo `chromeA-chrome_155_0_8059_85_mac+chromeB-chrome_155_0_8059_85_mac.a_test_case`. Na v9, essa parte era vazia (`.a_test_case`). Atualize os filtros sobre esses valores. O histórico desses testes na sua ferramenta de CI recomeça uma vez.

### Reporter Cucumber JSON {#cucumber-json-reporter}

`wdio-cucumberjs-json-reporter` foi movido para o repositório do WebdriverIO como [`@wdio/cucumberjs-json-reporter`](/docs/cucumberjs-json-reporter). O pacote da comunidade é apenas para a v9: ele instala `@wdio/reporter` 9 e `@wdio/logger` 9.

```sh
npm uninstall wdio-cucumberjs-json-reporter
npm install @wdio/cucumberjs-json-reporter --save-dev
```

`reporters: ['cucumberjs-json']` continua igual: o WebdriverIO carrega `@wdio/cucumberjs-json-reporter` para esse nome. Substitua os imports nos seus arquivos de passos:

```diff
- import cucumberJson from 'wdio-cucumberjs-json-reporter'
+ import cucumberJson from '@wdio/cucumberjs-json-reporter'
```

As opções são as mesmas. Os arquivos JSON seguem o formato Cucumber JSON mais de perto. Verifique as ferramentas e scripts que os leem:

- O `id` do cenário é `<feature id>;<scenario id>`, e `<feature id>;<rule id>;<scenario id>` para um cenário dentro de um `Rule:`, como no formato Cucumber JSON. Antes, as partes não tinham separador.
- O `id` da feature mantém caracteres como `:` e `/` (apenas espaços se tornam `-`), como no formato Cucumber JSON. Os nomes dos arquivos JSON não mudam, mas uma parte de feature com mais de 200 bytes (por exemplo, muitos caracteres não ASCII) é cortada e termina com um hash (o Linux permite 255 bytes em um nome de arquivo), e um nome de dispositivo do Windows como `con` começa com `_`.
- As `keyword` da feature e do cenário são as palavras-chave do arquivo, por exemplo `Scenario Outline` ou `Fonctionnalité`, como no formato Cucumber JSON. Antes, elas eram sempre `Feature` e `Scenario`.
- Cenários e passos têm uma `line`.
- Tags são `{ name, line }`, como no formato Cucumber JSON; as tags de um cenário recebem a linha do arquivo da feature. Antes, elas eram objetos internos do Cucumber com `location`, `id` ou `astNodeId` (aleatório a cada execução), e as tags de um cenário não tinham linha.
- Hooks são passos com `hidden: true` e sem `name`. Antes, um hook tinha um `name` vazio.
- Um argumento doc string é `{ content, line }`. Antes, era o texto da doc string.
- Um hook que o Cucumber pula (após um hook com falha, ou um hook que retorna `'skipped'`) tem o status `skipped`, e um hook que retorna `'pending'` tem `pending`, como no formato Cucumber JSON. Antes, eles eram `passed`.
- O status de um passo ambíguo é `ambiguous`, como no formato Cucumber JSON, e seu `error_message` lista as definições de passo correspondentes. Antes, era `skipped` sem motivo, ou `failed` com `cucumberOpts.failAmbiguousDefinitions`.
- O status de um passo indefinido é `undefined`. Antes, era `failed`, ou `pending` com `cucumberOpts.ignoreUndefinedDefinitions`.
- Um cenário que o Cucumber executa novamente (`cucumberOpts.retry`) tem apenas os passos da sua última tentativa. Antes, tinha os passos de todas as tentativas.
- Com `cucumberOpts.tagsInTitle`, os nomes da feature e do cenário, os ids e os nomes de arquivo não têm tags.
- Quando um worker executa vários arquivos de feature (specs agrupadas), o reporter grava um arquivo para cada feature. Antes, todos os cenários iam para o arquivo da primeira feature.
- Em uma sessão multi-remote, os metadados vêm da primeira instância.

Estes estavam ausentes ou errados antes: passos `*`, a palavra-chave dos passos `But`, anexos do hook `before` do WebdriverIO, um objeto anexado como `text/plain` (é texto JSON, não `[object Object]`) e uma string JSON anexada como `application/json` (ela permanece como está, não é codificada uma segunda vez). As palavras-chave dos passos seguem o cabeçalho `# language:` do arquivo da feature, depois `cucumberOpts.language` (a opção `language` do reporter apenas quando `cucumberOpts.language` não está definida). Com `cucumberOpts.scenarioLevelReporter: true`, o reporter não grava nenhum arquivo e registra um aviso: o formato precisa dos passos.

### Reporter de vídeo {#video-reporter}

`wdio-video-reporter` foi movido para o repositório do WebdriverIO como [`@wdio/video-reporter`](/docs/video-reporter). O pacote da comunidade é apenas para a v9: ele instala `@wdio/reporter` 9 e `@wdio/logger` 9.

```sh
npm uninstall wdio-video-reporter
npm install @wdio/video-reporter --save-dev
```

O pacote da comunidade instalava o ffmpeg ele mesmo. O `@wdio/video-reporter` não faz isso: [instale o ffmpeg](/docs/video-reporter#install-ffmpeg) em cada máquina que executa os testes, também na CI e em imagens Docker, ou defina a opção `ffmpegPath` ou a variável de ambiente `FFMPEG_PATH`. Sem o ffmpeg, o reporter registra um aviso e não gera vídeo.

```sh
brew install ffmpeg                                         # macOS
sudo apt-get update && sudo apt-get install -y ffmpeg       # Ubuntu, Debian
winget install --id Gyan.FFmpeg -e                          # Windows
```

`reporters: ['video']` continua igual: o WebdriverIO carrega `@wdio/video-reporter` para esse nome. Substitua os imports de `wdio-video-reporter` por `@wdio/video-reporter`. As opções são as mesmas, com estas mudanças:

- `snapshotCommands` usa a última parte dos endpoints do W3C WebDriver. O padrão antigo também listava nomes do JSON Wire Protocol, como `buttonup`, `moveto`, `keys` ou `accept_alert`. Esses nomes nunca correspondem a um comando da v10. Use os nomes da [lista padrão](/docs/video-reporter#snapshotcommands), por exemplo `actions`, `value` ou `accept`.
- Em uma sessão WebDriver BiDi, o reporter também captura um quadro após `url`, `back`, `forward`, `refresh` e `actions`.
- Em uma sessão WebDriver BiDi, o reporter captura os quadros com WebDriver BiDi, e o próximo comando espera pelo quadro do comando anterior (cerca de 50 a 70 ms no Chrome), para que cada quadro mostre a página do seu comando. Antes, no Chrome, uma captura de tela no início de uma navegação WebDriver BiDi podia fazer o teste esperar 10 segundos.
- Em uma sessão multi-remote, apenas os comandos da primeira instância capturam um quadro. Antes, os comandos de cada instância capturavam um quadro da primeira instância.
- Um comando `GET` apenas lê a página, então não gera quadro, exceto com `recordAllActions`. Antes, `getUrl`, `getSize` ou `getValue` geravam um quadro, porque a última parte do seu endpoint (`url`, `rect`, `value`) está em `snapshotCommands`.
- A data nos nomes dos arquivos de vídeo é `YYYY-MM-DD--HH-MM-SS-mmm` em todas as máquinas. Antes, usava a localidade da máquina.
- `videoFormat` aceita `webm` (o padrão) e `mp4`. Antes, `videoFormat: 'default'` gerava vídeos mp4; agora registra um aviso e gera vídeos webm. Use `videoFormat: 'mp4'`.
- Com o reporter Allure, um teste sem vídeo não recebe mais um anexo de vídeo vazio.

### Reporter HTML {#html-reporter}

`wdio-html-nice-reporter` foi movido para o repositório do WebdriverIO como [`@wdio/html-reporter`](/docs/html-reporter). O pacote antigo é apenas para a v9.

```sh
npm uninstall wdio-html-nice-reporter
npm install @wdio/html-reporter --save-dev
```

O nome do reporter é `html`. Altere o nome em `reporters` e nos imports:

```diff
- import { ReportAggregator } from 'wdio-html-nice-reporter'
+ import { ReportAggregator } from '@wdio/html-reporter'

  reporters: [
-     ['html-nice', { outputDir: './reports/html-reports/' }]
+     ['html', { outputDir: './reports/html-reports/' }]
  ]
```

As opções são as mesmas. Altere também estes pontos:

- `ReportEvents` vem de `@wdio/html-reporter`. Testes que ainda usam `@rpii/wdio-report-events` funcionam, porque ambos enviam os mesmos eventos.
- O script de linha de comando é `node_modules/@wdio/html-reporter/build/makeReport.js`. Era `node_modules/wdio-html-nice-reporter/lib/makeReport.js`.
- Com o Cucumber, o relatório conta cenários, não passos, e conta apenas a última tentativa de um cenário repetido.
- O script `makeReport.js` termina com código de saída 1 quando não gera um relatório completo, então um passo de CI agora pode falhar. Antes, ele sempre terminava com 0. Agora ele usa seu argumento de pasta, recebe o título do relatório como terceiro argumento e não abre nenhum navegador quando `CI` está definida.
- Os arquivos JSON não têm credenciais. `info` mantém apenas os campos que o relatório usa, e `info.capabilities` mantém apenas os nomes do navegador, plataforma e dispositivo. As suítes não têm `hooksAndTests`, e `info.retry` é a tentativa do arquivo de spec. Verifique os scripts que leem esses arquivos.

## `$` é estrito {#-is-strict}

`$` agora representa __exatamente um__ elemento. Se o seletor resolver para mais de um elemento, o comando lança um `StrictSelectorError` em vez de usar silenciosamente a primeira correspondência:

```js
// v9 — clica no primeiro botão, mesmo que existam 12
await $('button').click()

// v10
await $('button').click()
// StrictSelectorError: strict mode violation: `$("button")` resolved to 12 elements, expected 1.
// Use `$$("button")` to work with all matches, `$$("button")[0]` if you explicitly want the first one,
// or narrow down the selector so it matches a single element.
```

Isso corresponde aos [locators do Playwright](https://playwright.dev/docs/locators#strictness). O Cypress é diferente: suas consultas podem resolver para vários elementos, e são os comandos de ação, como [`.click()`](https://docs.cypress.io/api/commands/click#Click-all-elements-with-id-starting-with-btn), que rejeitam por padrão um sujeito com vários elementos. Um seletor que silenciosamente resolve para vários elementos é quase sempre um bug latente: ele passa hoje e interage com o elemento errado assim que alguém adiciona um segundo botão à página.

A regra se aplica a cada etapa de uma cadeia (`$('form').$('input')`) e a todo tipo de seletor que `$` aceita — seletores de string (incluindo os que atravessam o shadow DOM), funções JS, seletores mobile e referências a estratégias personalizadas.

### O que não mudou {#what-did-not-change}

- `$$` ainda retorna zero ou muitos elementos.
- Os comandos auxiliares dedicados `custom$`, `shadow$` e `react$` não são estritos — eles ainda retornam sua primeira correspondência, assim como seus equivalentes `$$`.
- Um seletor que não corresponde a nada ainda retorna um elemento resolvido de forma lazy, então `waitForExist` e a [espera automática](/docs/autowait) se comportam como antes.
- Passar uma referência de elemento, por exemplo `$(await browser.getActiveElement())`, sempre se refere a um único nó e nunca é verificado.

### Como auditar sua suíte {#how-to-audit-your-suite}

Não há codemod para isso: só você pode dizer se uma segunda correspondência é um bug ou intencional. Duas abordagens práticas:

1. __Execute sua suíte.__ Cada violação lança um erro com o seletor e o número de correspondências, o que geralmente é suficiente para corrigi-la na hora.
2. __Verifique os seletores amplos antecipadamente.__ Para cada `$(...)` genérico nos seus page objects, imprima quantos elementos ele realmente encontra:

   ```js
   console.log(await $$('button').length) // 12 → `$('button')` é amplo demais
   ```

Em seguida, restrinja o seletor — de preferência para uma consulta voltada ao usuário, como `$('button=Submit')` ou `$('aria/Submit')`, veja [Seletores](/docs/selectors) — ou declare explicitamente que você quer a primeira correspondência:

```js
await $('button[type="submit"]').click()
// ...ou, se o primeiro for realmente o que você quer
await $$('button')[0].click()
```

### Desativando {#opting-out}

Para uma única consulta:

```js
await $('button', { strict: false }).click()
```

Para um projeto inteiro, restaurando o comportamento da v9:

```js title="wdio.conf.js"
export const config = {
    // ...
    strictSelectors: false
}
```

Um elemento lembra como foi consultado, então buscá-lo novamente — após uma referência de elemento obsoleta, ou por meio de `waitForExist` — mantém o modo estrito da chamada original.

:::info

Internamente, um `$` estrito emite uma requisição `findElements` em vez de `findElement`, pois contar as correspondências é a única forma de aplicar a regra. É uma única ida e volta em ambos os casos, mas isso é visível para serviços personalizados e mocks de WebDriver que se baseiam no comando `findElement`.

:::

## Seletores de texto de link {#link-text-selectors}

Em uma sessão WebDriver BiDi, `=text` e `*=text` agora correspondem apenas a links, como no WebDriver Classic. Na v9, em uma sessão BiDi, eles também correspondiam a outros elementos, por exemplo um `<button>` com esse texto. Esse seletor agora não encontra nenhum elemento. Para outro elemento, nomeie sua tag ou use seu nome acessível:

```diff
- await $('=Save').click()
+ await $('button=Save').click()

- await $('*=Sav').click()
+ await $('button*=Sav').click()
```

`aria/Save` também funciona. Veja [Seletores](/docs/selectors).

## Listas de elementos antes do `await` {#element-lists-before-await}

Desde a v10, `$$()` retorna um [`ElementArray`](/docs/api/browser/$$): um array real que você pode aguardar com `await`. Na v9, um `$$()` que você não aguardava era uma promise.

| `$$('li')` antes do `await` | v9 | v10 |
| --- | --- | --- |
| `instanceof Promise` | `true` | `false` |
| `Array.isArray()` | `false` | `true` |
| `then`, `catch`, `finally` | funções | funções, até a lista ser carregada |

Até a lista ser carregada, `length` é uma promise, e `[...list]`, `Array.from(list)` e `for...of` lançam `Cannot synchronously iterate over an element list that has not resolved yet`.

O mesmo vale para `custom$$`, `shadow$$` e `react$$`, e para `$$()` em um navegador multi-remote. Um `$()` que você não aguardou ainda é uma promise.

`await` fornece a mesma lista, carregada e sem `then`. Então `length` é um número, e `for...of`, `[...list]` e `Array.from()` funcionam. Antes do `await`, você pode usar `for await`, um índice (`$$('li')[0]`), `at()`, `slice()` e os métodos de iteração assíncronos (`map`, `filter`, `forEach`, ...). Esses métodos retornam uma promise: aguarde o resultado de `filter()` antes de ler um índice.

Um índice além do fim de uma lista `$$(selector)` não é `undefined`, também após o `await`. É um elemento que espera a lista alcançar aquele índice, como `$$('li')[5]` faz antes do `await`: `isExisting()` retorna `false` e um comando como `getText()` lança `Index out of bounds`, ambos após `waitforTimeout`. Na v9, `(await $$('li'))[5]` era `undefined`. Portanto, `if (list[5])` é sempre verdadeiro, e `list.at(5)` nunca é `undefined`. Compare o índice com `length`, que não espera:

```diff
  const list = await $$('li')
- if (list[5]) {
+ if (list.length > 5) {
```

Após o `await`, um índice negativo, e uma lista de `slice()` ou `filter()`, retornam `undefined` além do fim. Antes do `await`, `list[i]` com um índice inteiro de 0 ou mais, e `at()`, retornam uma promise, que é sempre truthy.

Código que aguarda um valor apenas quando ele é uma `Promise`, ou que lê `length` sem `await`, não lança erro. Ele lê uma promise como o comprimento: `list.length > 0` e um loop como `for (let i = 0; i < list.length; i++)` veem `false`, mas `if (list.length)` e `list.length !== 0` veem `true`. Sempre aguarde o valor com `await`. `await` em um valor já carregado retorna esse valor:

```diff
- if (value instanceof Promise) {
-     value = await value
- }
+ value = await value
```

```diff
- if ($$('button').length > 0) {
+ if (await $$('button').length > 0) {
```

## Assinaturas de comandos legadas {#legacy-command-signatures}

A v9 ainda aceitava formas posicionais mais antigas e emitia avisos. A v10 aceita apenas o objeto de opções.

O [codemod](https://github.com/webdriverio/codemod) da v10 reescreve `addCommand` e `overwriteCommand` quando o terceiro argumento é um booleano, `getHTML(true)` e `getHTML(false)`, e `getCookies` quando o filtro é uma string ou um array de um elemento. Uma chamada `getCookies` com mais de um nome é deixada inalterada, porque um filtro corresponde a um nome.

Instale o codemod primeiro. O WebdriverIO não depende dele.

```sh
npm install jscodeshift @wdio/codemod
npx jscodeshift -t ./node_modules/@wdio/codemod/v10 ./e2e/
```

Use `--parser=tsx` para arquivos TypeScript.

### `addCommand` e `overwriteCommand` {#addcommand-and-overwritecommand}

```diff
- browser.addCommand('myFn', fn, true)
+ browser.addCommand('myFn', fn, { attachToElement: true })

- browser.overwriteCommand('click', fn, true)
+ browser.overwriteCommand('click', fn, { attachToElement: true })
```

Um terceiro argumento booleano é um erro de TypeScript. Em tempo de execução, ele lança:

```
Passing a boolean as the third argument to `addCommand` was removed in WebdriverIO v10. Use `addCommand(name, fn, { attachToElement: true })`.
```

`proto` e `instances` pertencem a esse mesmo objeto de opções. Omita o terceiro argumento para anexar um comando ao navegador.

### `getCookies` {#getcookies}

Filtros de string e de array de strings são rejeitados. Passe um [objeto de filtro de cookie](https://w3c.github.io/webdriver-bidi/#type-storage-CookieFilter). Uma chamada filtra um nome; chame novamente para outro nome.

```diff
- await browser.getCookies('session')
- await browser.getCookies(['session', 'auth'])
+ await browser.getCookies({ name: 'session' })
+ await browser.getCookies({ name: 'auth' })
```

`getCookies()` sem argumentos ainda retorna todos os cookies visíveis para a página.

### `getHTML` {#gethtml}

```diff
- await $('h1').getHTML(false)
+ await $('h1').getHTML({ includeSelectorTag: false })
```

`getHTML()` sem argumentos ainda inclui a própria tag do elemento.

### `newWindow` {#newwindow}

`windowName` e `windowFeatures` foram removidos. Eles só se aplicavam ao WebDriver Classic. O comando ainda aceita `type`:

```diff
- await browser.newWindow('https://webdriver.io', {
-     windowName: 'WebdriverIO window',
-     windowFeatures: 'width=420,height=230,resizable,scrollbars=yes,status=1',
- })
+ await browser.newWindow('https://webdriver.io', { type: 'window' })
```

Use `type: 'tab'` para abrir uma aba.

Em uma sessão WebDriver BiDi, `newWindow()` retorna o novo [browsing context](/docs/api/browsingContext) e não alterna para ele. Na v9 ele alternava. Assim, `browser.closeWindow()` após `newWindow()` agora fecha a primeira aba, não a nova. Execute os comandos para a nova aba no contexto que `newWindow()` retorna, e feche-a com `closeWindow()` nesse contexto:

```diff
- await browser.newWindow('https://webdriver.io', { type: 'tab' })
- console.log(await browser.getTitle())
- await browser.closeWindow()
+ const tab = await browser.newWindow('https://webdriver.io', { type: 'tab' })
+ console.log(await tab.getTitle())
+ await tab.closeWindow()
```

Em TypeScript, o tipo do resultado é `WebdriverIO.BrowsingContext | { handle, type }`, porque uma sessão WebDriver Classic retorna o handle da janela. Em uma sessão BiDi, restrinja-o: `await browser.newWindow(url, { type: 'tab' }) as WebdriverIO.BrowsingContext`.

O navegador permanece na primeira aba. Remova uma chamada `switchWindow()` que voltava para ela: `switchWindow` lança um erro em uma sessão BiDi. Veja [`switchToFrame`](#switchtoframe) para o modelo de browsing context.

### `startActivity` {#startactivity}

Apenas o objeto de opções é aceito. `appWaitPackage`, `appWaitActivity` e `optionalIntentArguments` foram removidos. Eles só se aplicavam ao endpoint HTTP do Appium que foi removido. `mobile: startActivity` não os aceita, e passá-los lança um erro.

```diff
- await browser.startActivity('com.example.app', '.MainActivity')
- await browser.startActivity({
-     appPackage: 'com.example.app',
-     appActivity: '.MainActivity',
-     appWaitPackage: 'com.example.app',
-     appWaitActivity: '.MainActivity',
-     optionalIntentArguments: '--ez extra true',
- })
+ await browser.startActivity({
+     appPackage: 'com.example.app',
+     appActivity: '.MainActivity',
+ })
```

## Comandos removidos {#removed-commands}

`browser.throttle` e os comandos obsoletos `touchAction` foram removidos.

| v9 | v10 |
| --- | --- |
| `browser.throttle('Regular3G')` | [`browser.throttleNetwork('Regular3G')`](/docs/api/browser/throttleNetwork) |
| `browser.touchAction(...)` / `element.touchAction(...)` | A [Actions API](/docs/api/browser/action) com um ponteiro de toque, ou os comandos mobile [`tap`](/docs/api/mobile/tap) e [`swipe`](/docs/api/mobile/swipe) |

Um gesto de toque com a Actions API:

```js
await browser.action('pointer', { parameters: { pointerType: 'touch' } })
    .move({ x: 100, y: 500 })
    .down()
    .move({ x: 100, y: 100, duration: 300 })
    .up()
    .perform()
```

## `setValue` em inputs de data, hora, intervalo e cor {#setvalue-on-date-time-range-and-color-inputs}

Em um input do tipo `range`, `date`, `datetime-local`, `month`, `week`, `time` ou `color`, `setValue` agora define o valor diretamente e dispara apenas os eventos `input` e `change`. Na v9, ele limpava o input e digitava as teclas, então o formato de uma data seguia a localidade do navegador.

Passe o valor no formato do input. Um valor que o navegador não consegue interpretar lança `The browser rejected the value "<value>" for this input, which keeps its previous value.`, assim como um valor vazio em um input range:

```diff
- await $('input[type="date"]').setValue('10/04/2026')
+ await $('input[type="date"]').setValue('2026-10-04')
```

Use `2026-10-04` para uma data, `14:30` para uma hora, `#rrggbb` para uma cor e um número para um intervalo. Uma aplicação ou teste que espera eventos de teclado nesses inputs não recebe nenhum.

## `uploadFile` {#uploadfile}

`browser.uploadFile()` foi removido. Ele compactava um arquivo local e o enviava para o endpoint `file` do Selenium, que não faz parte do WebDriver nem do WebDriver BiDi. Defina um input de arquivo com [`element.setFiles()`](/docs/api/element/setFiles).

```diff
- const remotePath = await browser.uploadFile('/path/to/file.png')
- await $('#file-upload').setValue(remotePath)
+ await $('#file-upload').setFiles('/path/to/file.png')
+ await $('#file-upload').setFiles(['/path/to/a.png', '/path/to/b.png'])
```

`setFiles` precisa de uma sessão BiDi. Os caminhos são abertos pelo navegador. Um caminho relativo é resolvido em relação a `process.cwd()`. O envio de arquivos para o Selenium Grid não faz parte da v10. Uma suíte que dependia de `uploadFile` para enviar bytes a um nó precisa colocar o arquivo onde o navegador possa lê-lo e, em seguida, chamar `setFiles`.

Em uma sessão clássica local, `element.setValue('/local/path')` ainda digita um caminho que o navegador local já consegue ver. O endpoint bruto do Selenium permanece como `browser.file()` para usuários do Grid que o chamam diretamente.

## `executeAsync` {#executeasync}

`browser.executeAsync` e `element.executeAsync` foram removidos. Passe uma função `async` para [`execute`](/docs/api/browser/execute). O valor de retorno da função, incluindo uma promise retornada, é o resultado do comando. O timeout `script` ainda se aplica, também em uma sessão WebDriver BiDi: um script que executa por mais tempo falha com um erro `script timeout`. Para um timeout `script` maior que [`bidiResponseTimeout`](/docs/configuration#bidiresponsetimeout) (180 segundos por padrão), aumente ambos.

```ts
const result = await browser.execute(async (a, b) => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    return a + b
}, 1, 2)
```

Remova o callback `done` do WebDriver. Um script em string que esperava esse callback como último argumento precisa retornar uma promise em vez disso. Em tempo de execução, `executeAsync` não é uma função.

## `switchToFrame` {#switchtoframe}

`browser.switchToFrame` não é mais um comando público.

Em uma sessão WebDriver BiDi, `switchFrame` e `switchWindow` lançam erros. Uma aba, uma janela e um frame são um `WebdriverIO.BrowsingContext` que você mantém. `browser.url()` navega o contexto de nível superior inicial da sessão e o retorna. `browser.newWindow()` retorna o novo contexto e não alterna para ele. `context.frame()` retorna um frame filho. `context.parent` é o frame a partir do qual você o abriu.

```ts
const page = await browser.url('https://example.com')
const other = await browser.newWindow('https://webdriver.io', { type: 'tab' })
console.log(await page.getTitle())
const frame = await page.frame('iframe')
console.log(await frame.$('h1').getText())
const pages = await browser.browsingContexts()
```

`context.url` é a string da URL do documento. Navegue um contexto mantido com `context.navigate(url)`. Os metadados de carregamento de `browser.url()` estão em `context.request`.

Em uma sessão Classic, continue chamando `switchFrame` com um elemento, ou `null` para o frame superior. Uma string ou uma função é rejeitada nesse caso.

```diff
- await browser.switchToFrame(await $('iframe'))
- await browser.switchToFrame(null)
+ await browser.switchFrame($('iframe'))
+ await browser.switchFrame(null)
```

## `setTimeout` {#settimeout}

A chave `page load` do JSON Wire Protocol é rejeitada. Use `pageLoad`.

```diff
- await browser.setTimeout({ 'page load': 10000 })
+ await browser.setTimeout({ pageLoad: 10000 })
```

`implicit` e `script` não mudaram.

## Acesso a instâncias multi-remote {#multi-remote-instance-access}

Um navegador multi-remote não armazena mais cada sessão como uma propriedade própria. O mesmo vale para um elemento multi-remote. `getInstance` e `select` são a forma de endereçar uma sessão.

```diff
- await browser.myChromeBrowser.url('https://webdriver.io')
- await (await browser.$('button')).myChromeBrowser.click()
+ await browser.getInstance('myChromeBrowser').url('https://webdriver.io')
+ await (await browser.$('button')).getInstance('myChromeBrowser').click()
```

Uma augmentation de TypeScript que adiciona `myChromeBrowser: WebdriverIO.Browser` a `WebdriverIO.MultiRemoteBrowser` não corresponde mais a uma propriedade em tempo de execução. Exclua essa augmentation e chame `getInstance`.

Com o testrunner e `injectGlobals` ativado, o nome da instância ainda é um global (`myChromeBrowser.url(...)`). Esse global é a sessão única. Não é `browser.myChromeBrowser`.

Os resultados dos comandos permanecem na ordem das capabilities: a primeira entrada pertence à primeira chave no objeto de capabilities.

`browser.$$()` em um navegador multi-remote retorna um `WebdriverIO.MultiRemoteElementArray`, não um `MultiRemoteElement[]` simples. Ele ainda é um array, então uma leitura por índice como `elements[0]` continua funcionando.

Seus métodos `map`, `filter`, `forEach`, `find`, `findIndex`, `some`, `every` e `reduce` são assíncronos, como em um `WebdriverIO.ElementArray`, e retornam uma promise, também após o `await`. O mesmo vale para as listas que `custom$$()`, `react$$()` e `shadow$$()` retornam. Na v9, esses eram os métodos síncronos de um array simples:

```diff
  const items = await browser.$$('li')
- const ids = items.map((item) => item.selector)
+ const ids = await items.map((item) => item.selector)
```

`custom$()`, `react$()` e, em um elemento, `shadow$()`, `nextElement()`, `previousElement()` e `parentElement()` retornam um `WebdriverIO.MultiRemoteElement`, como `$()` faz. Na v9 eles retornavam um elemento por instância em um array simples. Leia o elemento de um navegador com `getInstance`:

```diff
- const [chromeHost, firefoxHost] = await browser.custom$('byTestId', 'host')
- await chromeHost.click()
+ const host = await browser.custom$('byTestId', 'host')
+ await host.getInstance('myChromeBrowser').click()
```

`custom$$()`, `react$$()` e, em um elemento, `shadow$$()` retornam um `WebdriverIO.MultiRemoteElementArray`, como `$$()` faz. Na v9 eles retornavam uma lista por instância em um array simples. Cada entrada endereça todas as instâncias. Uma instância que encontra menos elementos não tem elemento naquele índice:

```diff
- const [chromeItems, firefoxItems] = await browser.custom$$('byTestId', 'item')
- await chromeItems[0].click()
+ const items = await browser.custom$$('byTestId', 'item')
+ await items[0].getInstance('myChromeBrowser').click()
```

`WebdriverIO.MultiRemoteElement['selector']` tem o tipo `Selector`, assim como `WebdriverIO.Element['selector']`. Na v9 ele tinha o tipo `string`, mas o valor também podia ser uma função ou uma referência a uma estratégia personalizada. Código TypeScript que o usa como string, por exemplo `element.selector.includes('…')`, deve verificar o tipo primeiro.

`WDIO_ENABLE_MULTI_REMOTE_SELECT` e `WDIO_ENABLE_MULTI_REMOTE_ELEMENT_ARRAY` foram removidas. `select()` está sempre disponível, e `$$()` sempre retorna o array de elementos descrito acima. Exclua ambas as variáveis.

## Respostas binárias de mocks {#binary-mock-responses}

`mock.respond()` e `mock.respondOnce()` aceitam payloads `Uint8Array` e `ArrayBuffer`, incluindo um `Buffer` via polyfill em testes de componentes sem um `Buffer` global.

`mock.getBinaryResponse()` agora é tipado como `Uint8Array | null`. Ele ainda retorna um `Buffer` no Node.js, mas retorna um `Uint8Array` no navegador. Para usar métodos específicos de Buffer no Node.js, converta primeiro um resultado não nulo:

```diff
- const base64 = mock.getBinaryResponse(requestId)?.toString('base64')
+ const bytes = mock.getBinaryResponse(requestId)
+ const base64 = bytes === null ? undefined : Buffer.from(bytes).toString('base64')
```

## Mocks de rede multi-remote {#multi-remote-network-mocks}

`browser.mock()` em um navegador multi-remote retorna um `WebdriverIO.MultiRemoteMock`, não um array de mocks. `respond`, `restore` e os outros métodos de mock são executados em todas as instâncias. Leia as requisições capturadas a partir do mock de um navegador. Use o tipo `WebdriverIO.MultiRemoteMock` do namespace global `WebdriverIO`.

```diff
- const [chromeMock, firefoxMock] = await browser.mock('*/api')
- expect(chromeMock.calls).toHaveLength(1)
+ const mock = await browser.mock('*/api')
+ mock.respond({ ok: true })
+ expect(mock.getInstance('myChromeBrowser').calls).toHaveLength(1)
+ expect(mock.instances).toEqual(['myChromeBrowser', 'myFirefoxBrowser'])
```

`getInstance` lança `Multi-remote object has no instance named "<name>"` quando o nome não está entre as `instances`. Um mock de `browser.select('myFirefoxBrowser', 'myChromeBrowser')` lista essas instâncias nessa ordem, que pode ser diferente de `browser.instances`. Não presuma que `mocks[0]` seja um navegador específico.

## Respostas de mock que ignoram o backend {#mock-responses-that-skip-the-backend}

`mock.respond(..., { fetchResponse: false })` não chama o backend. Na v9, um mock que também filtrava por `statusCode` ou `responseHeaders` ignorava esse filtro e ainda respondia a todas as requisições correspondentes. Na v10, `respond()` e `respondOnce()` lançam um erro, porque esses filtros só podem ser decididos a partir da resposta do backend.

```diff
- const mock = await browser.mock('**/users', { statusCode: 200 })
- mock.respond({ name: 'Ada' }, { fetchResponse: false })
+ const mock = await browser.mock('**/users')
+ mock.respond({ name: 'Ada' }, { fetchResponse: false })
```

Para manter o filtro, omita `fetchResponse` para que o mock busque a resposta, verifique o status ou os cabeçalhos e depois substitua o corpo.

## Mocks e `reloadSession` {#mocks-and-reloadsession}

`browser.reloadSession()` restaura os mocks da sessão antiga. Eles param de responder às requisições, seus `calls` são limpos, e `respond()`, `abort()` ou `request()` sobre eles lança `This can't be done on restored mock`. Na v9, `calls` permanecia legível após o recarregamento. Leia `calls` antes do recarregamento e crie os mocks novamente depois dele.

## Referências de elementos {#element-references}

Os ids de elementos usam a chave do W3C WebDriver `element-6066-11e4-a52e-4f735466cecf` e a propriedade `elementId`. O campo `ELEMENT` do JSON Wire Protocol não faz mais parte do contrato de elementos.

`WebdriverIO.Element` não declara mais `ELEMENT`. Leia `element.elementId`, que as instâncias de elementos já expõem.

`browser.execute` e os scripts embutidos que enviam um elemento para a página (`getHTML`, `isClickable`, `isDisplayed`, `scrollIntoView` e os demais) passam apenas a referência W3C:

```diff
- await browser.execute((el) => el.ELEMENT, elem)
+ await browser.execute(
+     (el) => el['element-6066-11e4-a52e-4f735466cecf'],
+     elem
+ )
```

Um corpo de find-element que contém apenas `{ ELEMENT: '...' }` não é um elemento. Inclua a chave W3C. Se ambas as chaves estiverem presentes, o WebdriverIO usa o id W3C.

O Jasmine imprime um resultado encadeado de `$()` por meio de `toJSON`. Esse valor é a mesma referência W3C, `{ 'element-6066-11e4-a52e-4f735466cecf': elementId }`.

Com WebDriver BiDi, um script que retorna um `NodeList` (por exemplo de `querySelectorAll`) ou um `HTMLCollection` (por exemplo `element.children`) agora fornece uma lista de referências de elementos, como o WebDriver Classic faz. Na v9 ele fornecia valores BiDi brutos, então `browser.execute` retornava objetos que não são elementos, e uma estratégia `custom$` ou `custom$$` que retornava `querySelectorAll(...)` não encontrava nenhum elemento. Uma solução alternativa como `Array.from(document.querySelectorAll(...))` ainda funciona, e você pode removê-la:

```diff
  browser.addLocatorStrategy('byCss', (selector) =>
-     Array.from(document.querySelectorAll(selector))
+     document.querySelectorAll(selector)
  )
```

## Seletores React {#react-selectors}

`react$` e `react$$` agora funcionam com React 16 a 19, para uma aplicação que inicia com `createRoot` ou com `ReactDOM.render`. Antes, `browser.react$` e `browser.react$$` falhavam com React 18 e posteriores (`Could not find the root element of your application`), e em todas as versões um resultado podia vir da renderização anterior à última atualização, então um componente adicionado por uma mudança de estado não era encontrado.

Em uma página onde o React ainda não renderizou uma raiz, os comandos agora esperam até 5 segundos por ela antes de falhar. Antes, eles falhavam imediatamente, então uma aplicação que iniciava tarde não era encontrada.

Os comandos não usam mais a biblioteca [resq](https://github.com/baruchvlz/resq), e o WebdriverIO não a instala mais. As regras de seletores não mudam (veja [Seletores React](/docs/selectors#react-selectors)), com estas exceções:

- `react$` com `props` e `state` encontra um componente que corresponde a ambos. Antes, ele ignorava `props` quando `state` também era fornecido.
- `react$$` fornece cada nó do DOM uma vez. Antes, um componente de ordem superior e seu filho forneciam o mesmo elemento duas vezes em alguns navegadores.
- Um fragment que contém um fragment fornece uma lista plana de nós. Antes, `react$` podia retornar uma lista.
- Um filtro com valor `null` funciona. Antes, falhava com `Cannot convert undefined or null to object`.
- Sem um escopo de elemento, os comandos pesquisam todas as raízes React da página, na ordem do documento, incluindo raízes dentro de outras raízes e raízes em shadow roots abertos. `react$` fornece a primeira correspondência. Antes, eles pesquisavam apenas a primeira raiz, mesmo uma que o React ainda não havia renderizado ou havia desmontado, e não pesquisavam shadow roots. Em uma página com mais de uma raiz, `react$$` agora pode fornecer mais elementos: para pesquisar apenas uma raiz, chame o comando no seu contêiner, por exemplo `$('#root').react$$('MyComponent')`.
- No contêiner de uma raiz dentro de outra raiz, os comandos pesquisam a raiz interna. Antes, pesquisavam a raiz externa.
- No browsing context de um frame, e em um elemento de um frame, os comandos funcionam. Antes, o comando de contexto falhava com `this.executeScript is not a function`, e o comando de elemento falhava com `Could not find instance of React in given element`.

O script interno `webdriverio/scripts/resq` foi removido.

## Testes de componentes {#component-testing}

`@wdio/browser-runner` reexporta `fn`, `spyOn` e os tipos de mock de `@vitest/spy` 5 (antes 3). Um mock que seu código chama com `new` precisa de uma implementação `function` ou `class`. Uma arrow function lança `is not a constructor`, e `mockReturnValue` lança um erro quando o mock é chamado com `new`.

```diff
- const Client = fn(() => ({ close: fn() }))
+ const Client = fn(function () { return { close: fn() } })
```

Para outras mudanças em spies, veja o [guia de migração do Vitest](https://vitest.dev/guide/migration).

## Puppeteer {#puppeteer}

`webdriverio` aceita `puppeteer-core` `>=24 <26`, incluindo o Puppeteer 25. `getPuppeteer()` e `@wdio/lighthouse-service` são testados com essa linha.

## ESLint {#eslint}

`eslint-plugin-wdio` requer ESLint 10. O ESLint 9 chegou ao [fim da vida útil](https://eslint.org/version-support/) em 2026-08-06 e não é mais suportado. Com TypeScript, use `typescript-eslint` 8.56.0 ou posterior.

```sh
npm install --save-dev eslint@10 eslint-plugin-wdio
```

`eslint-plugin-wdio` exporta apenas a flat config `flat/recommended`. O nome eslintrc `plugin:wdio/recommended` foi removido.

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    wdioConfig['flat/recommended'],
]
```

A configuração recomendada passa a usar a regra `wdio/no-floating-promise`, que considera tipos, no lugar de `wdio/await-expect`, quando o pacote `typescript-eslint` está instalado. Instalar apenas `@typescript-eslint/eslint-plugin` não é suficiente.

```sh
npm install --save-dev typescript typescript-eslint
```

Nesse modo, a configuração analisa cada arquivo que ela abrange com o project service do TypeScript. Limite-a a arquivos TypeScript, e garanta que eles façam parte de um `tsconfig.json`:

```js
import { configs as wdioConfig } from 'eslint-plugin-wdio'

export default [
    { files: ['**/*.{ts,mts,cts,tsx}'], ...wdioConfig['flat/recommended'] },
]
```

Um arquivo JavaScript abrangido que não está no projeto TypeScript, como `wdio.conf.js`, falha com "was not found by the project service". Para também fazer lint de arquivos JavaScript, defina `"allowJs": true`, adicione-os a `include` no `tsconfig.json` e amplie o padrão para `**/*.{js,mjs,cjs,ts,mts,cts,tsx}`.

## Frameworks personalizados {#custom-frameworks}

`setupExpect` em um adaptador de framework personalizado não aceita mais um `Map` de matchers, e o runner não adiciona mais um método `entries` ao objeto de matchers. Itere com `Object.entries(wdioMatchers)`.

## Perfil do Firefox {#firefox-profile}

`@wdio/firefox-profile-service` não trata mais `legacy` como uma opção do serviço. Essa flag só se aplicava ao Firefox 55 e anteriores. Exclua-a. Um `legacy: true` remanescente é gravado no perfil como uma preferência chamada `legacy`.

## Serviço shared store {#shared-store-service}

`get`, `getValue` e `getValueFromPool` do `@wdio/shared-store-service` retornam um `null` armazenado como `null`. Na v9, retornavam `undefined`. `get` e `getValue` ainda retornam `undefined` para uma chave que não existe. Se você limpa um valor com `set(key, null)`, verifique também `null`.

## Protocolo WebDriver {#webdriver-protocol}

Toda sessão é uma sessão [W3C WebDriver](https://w3c.github.io/webdriver/). O WebdriverIO não fala o JSON Wire Protocol nem o Mobile JSON Wire Protocol. A v9 removeu esses comandos. A v10 também descarta o envelope de resposta que esses protocolos usavam, então um servidor que ainda o retorna não consegue iniciar uma sessão.

`browser.isW3C` foi removido, incluindo o valor antes encaminhado na mensagem `sessionStarted` do worker. Passar `isW3C` para `attach` é ignorado. O conjunto de comandos BiDi permanece no cliente. Uma conexão BiDi ativa ainda depende de `webSocketUrl`.

### `browser.back()` e `browser.forward()` no BiDi {#browserback-and-browserforward-on-bidi}

As chamadas continuam sendo `await browser.back()` e `await browser.forward()`. Nenhum dos comandos recebe argumento ou retorna um valor.

Em uma sessão BiDi, esses comandos chamam `browsingContext.traverseHistory` com `delta` `-1` ou `1` no browsing context de nível superior e, em seguida, esperam pelo estado de prontidão do documento mapeado por `pageLoadStrategy`. `none` retorna quando o comando de navegação pelo histórico é aceito. `eager` espera por `browsingContext.domContentLoaded`. `normal`, o padrão, espera por `browsingContext.load`. Uma restauração do back-forward cache não emite esses eventos; o comando retorna quando o `readyState` do documento confirmado já corresponde à estratégia. A espera usa o timeout de carregamento de página da sessão (`timeouts.pageLoad`, 300000 ms quando não definido). Sessões Classic ainda enviam para `POST /session/:sessionId/back` e `POST /session/:sessionId/forward`.

Uma entrada de histórico ausente ainda resulta em rejeição. No BiDi, a mensagem vem de `browsingContext.traverseHistory` e contém `no such history entry`, em vez do texto de erro clássico do WebDriver. Uma navegação pelo histórico que nunca alcança a prontidão esperada é rejeitada com `History traversal timed out after <ms>ms waiting for browsingContext.domContentLoaded` ou `browsingContext.load`.

### Resposta de nova sessão {#new-session-response}

Create Session deve retornar o corpo W3C. O WebdriverIO lê `value.sessionId` e `value.capabilities`:

```json
{
  "value": {
    "sessionId": "8e8a5c2e",
    "capabilities": {
      "browserName": "chrome",
      "browserVersion": "131.0.6778.85"
    }
  }
}
```

Um corpo do JSON Wire Protocol é rejeitado. Esse corpo coloca `sessionId` e `status` ao lado de `value`, e coloca as capabilities no próprio `value`:

```json
{
  "sessionId": "8e8a5c2e",
  "status": 0,
  "value": {
    "browserName": "chrome",
    "version": "131.0"
  }
}
```

A criação da sessão então lança `WebDriver new session response is missing a session id or capabilities. WebdriverIO requires a W3C WebDriver server.` O mesmo erro é gerado quando `value.capabilities` está ausente, mesmo que `value.sessionId` esteja presente.

Um objeto de capabilities plano na sua configuração ainda é válido. O WebdriverIO envolve `{ browserName: 'chrome' }` em `alwaysMatch` antes de enviar a requisição. Chaves com prefixo de fornecedor misturadas com chaves fora do conjunto de capabilities W3C ainda são rejeitadas. Coloque as configurações do fornecedor em `sauce:options`, `bstack:options`, `appium:options` ou outra chave com prefixo.

### Respostas de comandos {#command-responses}

Um resultado de comando é `{ "value": … }`. HTTP 200 sem `error` em `value` é sucesso. Um elemento ausente é HTTP 404 com `value.error` definido como `"no such element"`, o que ainda permite uma busca lazy de elementos. Um `status` numérico no corpo é ignorado, incluindo `status: 0` e o antigo código `status: 7` ("no such element"). Envie o objeto de erro W3C em vez disso.

A maioria dos erros W3C bem formados, como `session not created`, `timeout`, `script timeout`, `javascript error` ou `unknown command`, não é repetida. Na v9, o WebdriverIO enviava essas requisições novamente, até [`connectionRetryCount`](/docs/configuration#connectionretrycount) vezes. Essa opção ainda se aplica a falhas de rede, códigos de status HTTP passíveis de nova tentativa e `unknown error`. Se um Grid ou serviço em nuvem pode recusar uma sessão por um curto período, use [`specFileRetries`](/docs/retry#add-retries-on-a-per-specfile-basis).

O tipo de erro exportado `JSONWPCommandError` agora é `SessionRequestError`.

### Servidores {#servers}

Os drivers com os quais o WebdriverIO trabalha já falam W3C na conexão do cliente:

- O ChromeDriver é W3C por padrão desde o Chrome 75. O Edge baseado em Chromium acompanha isso. O ChromeDriver atual ainda aceita `goog:chromeOptions.w3c: false`, que volta aquela sessão específica para o protocolo legado. O WebdriverIO não suporta essa opção.
- O geckodriver e o safaridriver da Apple são apenas W3C. Uma resposta do Safari que omite `platformName` ou `browserVersion` ainda é W3C.
- O Selenium 4 e o Grid 4 falam W3C. O Grid parou de traduzir o JSON Wire Protocol na versão 4.9.
- O Appium 2 abandonou o JSON Wire Protocol e o Mobile JSON Wire Protocol. O Appium 3 também abandonou os formatos de parâmetros remanescentes. A v10 requer o Appium 3, abordado abaixo. Uma sessão mobile que omite `setWindowRect` ainda é W3C; essa capability significa que o dispositivo não pode redimensionar uma janela.

Estes servidores ainda falam o JSON Wire Protocol e não são suportados: Selenium 3, PhantomJS, EdgeHTML (`--jwp`) e o WinAppDriver conectado diretamente. O driver Windows do Appium continua suportado como cliente W3C. Ele traduz comandos para o WinAppDriver, incluindo Get Element Property para o endpoint de atributo. Aponte o WebdriverIO para o Appium, não para a porta do WinAppDriver.

[`@wdio/jsonwp-service`](https://www.npmjs.com/package/@wdio/jsonwp-service) não faz esses servidores funcionarem com a v10. A inicialização da sessão ainda requer o corpo W3C acima, e os resultados de comandos ainda ignoram um `status` numérico. Permaneça no WebdriverIO 9 se esse servidor ainda for necessário.

`webdriver.remote.sessionid` não marca mais uma sessão standalone do Selenium. O Selenium Grid 4 ainda é detectado a partir de `se:cdp`.

A chave de timeout `page load` é abordada em [`setTimeout`](#settimeout). Os ids de elementos são abordados em [Referências de elementos](#element-references). No desktop, `[name="..."]` é um seletor CSS. A estratégia de localização `name` permanece para sessões mobile.

## Appium {#appium}

O WebdriverIO 10 requer o **Appium 3** e os drivers oficiais atuais (UiAutomator2, XCUITest, Espresso, Windows, Mac2 e assim por diante). O Appium 1.x e 2.x não são suportados. Permaneça no WebdriverIO 9 se não puder atualizar o servidor.

```sh
npm i -D appium@^3
appium driver update installed
```

`@wdio/appium-service` declara um peer opcional `appium` de `>=3` e se recusa a iniciar um servidor mais antigo. O `create-wdio` instala `appium@^3` quando o Appium está ausente ou é anterior à versão 3.

Fornecedores de nuvem que ainda expõem o Appium 2 precisam de uma imagem com Appium 3, ou você precisa permanecer no WebdriverIO 9.

### Comandos mobile não recorrem mais ao HTTP {#mobile-commands-no-longer-fall-back-to-http}

Na v9, muitos auxiliares mobile tentavam `browser.execute('mobile: …')` e, em caso de erro de método desconhecido, recorriam a um endpoint HTTP do Appium que foi removido. Na v10 esse fallback não existe mais: o mesmo erro indica que você deve atualizar para o Appium 3. Prefira os comandos mobile do WebdriverIO (`browser.lock()`, `browser.shake()`, …) ou `browser.execute('mobile: …')` diretamente.

### Comandos de protocolo removidos {#removed-protocol-commands}

O Appium 3 [removeu muitos endpoints obsoletos do driver base](https://appium.io/docs/en/latest/guides/migrating-2-to-3/). O WebdriverIO não expõe mais métodos de cliente para a maioria dessas rotas (por exemplo `appiumLock`, `touchPerform` e o mapa do Mobile JSON Wire Protocol). Use W3C Actions, o comando mobile correspondente ou um método `mobile:` execute do driver em vez disso.

### Escopo do `--allow-insecure` do Appium {#appium---allow-insecure-scope}

O Appium 3 requer um prefixo de escopo de driver ou `*` nas funcionalidades de `--allow-insecure`, por exemplo `uiautomator2:adb_shell` ou `*:adb_shell`.

### Capabilities do Appium sem prefixo não selecionam mais uma sessão Appium {#unprefixed-appium-capabilities-no-longer-select-an-appium-session}

`automationName`, `deviceName` e `appiumVersion` sem o prefixo `appium:` não dizem mais ao WebdriverIO para ignorar o driver do navegador e anexar o serviço Appium. Use a capability com prefixo, ou aninhe-a em `appium:options`:

```diff
- capabilities: { platformName: 'Android', automationName: 'UiAutomator2', deviceName: 'emulator' }
+ capabilities: {
+     platformName: 'Android',
+     'appium:automationName': 'UiAutomator2',
+     'appium:deviceName': 'emulator'
+ }
```

`wdio repl` agora emite essas chaves com prefixo, incluindo `appium:app`, `appium:platformVersion` e `appium:udid`.

### `getValue` no mobile lê a propriedade do elemento {#getvalue-on-mobile-reads-the-element-property}

`element.getValue()` chama Get Element Property em todas as sessões, incluindo Appium 3. Em uma sessão mobile, antes ele chamava Get Element Attribute.

### Assinatura de `stopRecordingScreen` alinhada com `startRecordingScreen` {#stoprecordingscreen-signature-aligned-with-startrecordingscreen}

`driver.stopRecordingScreen` agora aceita apenas um único argumento `options`, em vez dos 4 argumentos anteriores, alinhando-se com `driver.startRecordingScreen`. Mova os argumentos individuais para dentro de um objeto:

```diff
- driver.stopRecordingScreen('webdriver.io', undefined, undefined, 'POST')
+ driver.stopRecordingScreen({ remotePath: 'webdriver.io', method: 'POST' })
```

## Nomenclatura multi-remote {#multi-remote-naming}

APIs escritas como `multiremote` ou `Multiremote` agora usam camelCase / PascalCase como `multiRemote` / `MultiRemote`. Os nomes antigos não têm alias.

| v9 | v10 |
|----|-----|
| `multiremote()` (`webdriverio`) | `multiRemote()` |
| `WebdriverIO.MultiremoteConfig` | `WebdriverIO.MultiRemoteConfig` |
| `isMultiremote` no navegador e nos resultados de `$` e `$$` | `isMultiRemote` |
| `Capabilities.RequestedMultiremoteCapabilities` | `Capabilities.RequestedMultiRemoteCapabilities` |
| `Capabilities.WithRequestedMultiremoteCapabilities` | `Capabilities.WithRequestedMultiRemoteCapabilities` |
| `runner.isMultiremote` (reporters) | `runner.isMultiRemote` |
| `Launcher#isMultiremote`, `Launcher#isParallelMultiremote` (`@wdio/cli`) | `isMultiRemote`, `isParallelMultiRemote` |
| `isMultiremote` em `Workers.WorkerMessage`, `WorkerInstance` (`@wdio/local-runner`) e `SpecReporter#getTestLink()` | `isMultiRemote` |
| `browser.multiremoteFetch()` (`@wdio/webdriver-mock-service`) | `browser.multiRemoteFetch()` |

Pesquise por `multiremote` e `Multiremote` (diferenciando maiúsculas de minúsculas) e substitua cada ocorrência. Os relatórios do Allure também rotulam testes multi-remote com `isMultiRemote` em vez de `isMultiremote`.

## Displays virtuais no Linux {#virtual-displays-on-linux}

`@wdio/xvfb` é substituído por `@wdio/display-server`. Em vez de envolver cada worker em `xvfb-run`, o testrunner inicia um único servidor de display para toda a execução, antes do hook `onPrepare` de qualquer serviço. Ele prefere o Weston em modo headless e recorre ao Xvfb como alternativa. Veja [Headless e servidores de display](/docs/headless-and-display-servers) para detalhes.

As opções foram renomeadas. Os nomes antigos ainda funcionam na v10, mas registram um aviso de obsolescência, e serão removidos na v11. Se você definir ambos os nomes, o novo prevalece:

```diff
- autoXvfb: false,
+ displayServerEnabled: false,
- xvfbAutoInstall: true,
+ displayServerAutoInstall: true,
- xvfbAutoInstallMode: 'sudo',
+ displayServerAutoInstallMode: 'sudo',
- xvfbAutoInstallCommand: 'my-install-command',
+ displayServerAutoInstallCommand: 'my-install-command',
```

`xvfbMaxRetries` e `xvfbRetryDelay` não têm efeito, e também serão removidos na v11. A inicialização não é mais repetida: se o Weston falhar ao iniciar, o testrunner tenta o Xvfb e, se nenhum iniciar, a execução continua sem display.

Uma configuração que define uma das quatro opções renomeadas sem sua substituta, e não define `displayServer`, continua usando o Xvfb como a v9 fazia. A menos que desative o servidor de display, ela também registra `Preferring Xvfb, as v9 did, because the config sets v9 display keys`. Depois de renomear as opções, adicione `displayServer: 'xvfb'` para manter o Xvfb, ou deixe-o de fora para preferir o Weston. No modo automático, um comando de instalação personalizado é executado primeiro para o Weston, e novamente para o Xvfb apenas se o Weston ainda não estiver disponível ou falhar ao iniciar e o Xvfb ainda estiver ausente, então defina `displayServer` como o servidor que ele instala para pular a tentativa do outro servidor.

A instalação automática não suporta mais o `yum`, que a v9 usava em hosts sem `dnf`. A v10 detecta apenas `apt-get`, `dnf`, `zypper`, `pacman`, `apk` e `xbps-install`, então instale o Xvfb você mesmo em um host que tenha apenas `yum`.

Um array em `xvfbAutoInstallCommand` era executado por meio de um shell na v9, então elementos como `&&` ou `VAR=value` funcionavam. Arrays agora são executados sem shell em qualquer um dos nomes de opção, então use uma string para sintaxe de shell.

Outras mudanças que você pode notar:

- Todos os workers compartilham um display. Na v9, cada worker tinha seu próprio display. Páginas do Chrome e do Edge agora podem ficar sem foco, veja [Foco da janela](/docs/headless-and-display-servers#window-focus).
- O número do display do Xvfb não é fixo. Leia-o de `DISPLAY` em vez de presumir `:99`.
- Um host com apenas `WAYLAND_DISPLAY` definido agora conta como tendo um display. A v9 executava os workers sob Xvfb nesse caso, já que `DISPLAY` não estava definido. A v10 não inicia nada, abre as janelas do navegador no seu compositor e define `XDG_SESSION_TYPE`, `GDK_BACKEND` e `ELECTRON_OZONE_PLATFORM_HINT` como `wayland` para a execução. Para executá-los sob Xvfb como antes, remova `WAYLAND_DISPLAY` e defina `displayServer: 'xvfb'`.
- A tela padrão é 1920x1080. A v9 usava o padrão do `xvfb-run`, que é 1280x1024 no Debian e Ubuntu e 640x480 no Fedora, RHEL e Arch. Para manter o tamanho que suas baselines usam, defina `displayServerWidth` e `displayServerHeight` com esse tamanho.
- Os navegadores escolhem Wayland ou X11 a partir do `XDG_SESSION_TYPE` que o servidor de display define. Sob o Weston, o WebdriverIO também adiciona `--ozone-platform=wayland` ao Chrome e ao Edge que ele inicia, já que o Chrome e o Edge anteriores à 140 (Chrome for Testing anterior à 135) ignoram `XDG_SESSION_TYPE`. O Weston não fornece `DISPLAY`, então, se seus testes ou ferramentas precisam de X11, defina `displayServer: 'xvfb'`.
- Se você usava `XvfbManager` ou a instância `xvfb` de `@wdio/xvfb` diretamente, use `DisplayServerManager` de `@wdio/display-server` em vez disso. Onde você executava `xvfb.init()` e envolvia comandos em `xvfb-run`, ou criava processos por meio de `ProcessFactory`, inicie um display e passe seu ambiente para os processos que precisam dele. O exemplo usa Xvfb em 1280x1024, como a v9 fazia no Debian e no Ubuntu. Em um host onde apenas `WAYLAND_DISPLAY` está definido, remova-o primeiro, ou `startDaemon()` não inicia nada:

  ```js
  import { spawn } from 'node:child_process'
  import { once } from 'node:events'
  import { DisplayServerManager } from '@wdio/display-server'

  const manager = new DisplayServerManager({ displayServer: 'xvfb' })
  const daemon = await manager.startDaemon({ width: 1280, height: 1024 })
  // startDaemon() também retorna null quando já existe um display
  if (!daemon && manager.shouldRun()) {
      throw new Error('Xvfb could not be started')
  }
  try {
      const child = spawn('your-command', { shell: true, stdio: 'inherit', env: { ...process.env, ...daemon?.env } })
      const [code] = await once(child, 'exit')
      process.exitCode = code ?? 1
  } finally {
      await daemon?.stop()
  }
  ```

## Emulação {#emulation}

`browser.emulate()` controla o módulo de emulação do WebDriver BiDi para o browsing context de nível superior atual. A v9 injetava um preload script que modificava `navigator.geolocation.getCurrentPosition`, `navigator.userAgent`, `window.matchMedia` e `navigator.onLine`. Esses scripts não existem mais. `browser.emulate('clock', …)` ainda instala timers falsos na página atual e nas páginas abertas depois.

Um recarregamento não é mais necessário para os escopos BiDi.

```diff
  await browser.emulate('onLine', false)
- // apenas `navigator.onLine` mudava; o tráfego continuava fluindo
+ // o browsing context fica offline, incluindo fetch, WebSocket e WebTransport
```

- `onLine: false` chama `emulation.setNetworkConditions` com `{ type: 'offline' }`. `true` e a restauração do escopo o limpam. Vazão e latência continuam em `browser.throttleNetwork()`.
- `colorScheme` define a media feature `prefers-color-scheme`, então o CSS `@media (prefers-color-scheme)` acompanha `matchMedia`.
- `userAgent` é a substituição do user agent do navegador, não uma propriedade `navigator.userAgent` modificada.
- `geolocation` usa a pilha de geolocalização do navegador. Uma página ainda pode precisar de `browser.setPermissions({ name: 'geolocation' }, 'granted')`. `{ error: 'positionUnavailable' }` reporta esse erro em vez de coordenadas.
- `colorScheme` e `media` compartilham um mesmo mapa de media features. A chamada posterior substitui o mapa inteiro, e restaurar qualquer um dos escopos o limpa.
- `device` define o user agent, a viewport, o toque, o layout de texto mobile e a viewport meta a partir do descritor do dispositivo. O Chrome e o Edge não recebem a viewport meta, veja [Dispositivo](/docs/emulation#device). Ele não altera `screen` nem `orientation`.

Os novos escopos são `media`, `locale`, `timezone`, `touch`, `orientation`, `screen`, `viewportMeta`, `textLayout`, `scripting`, `scrollbar` e `forcedColors`. Um navegador que não implementa um comando rejeita a chamada com seu próprio erro (`unknown command` ou `unsupported operation`). O WebdriverIO não recorre a um preload script nem ao CDP. Se `device` for rejeitado no meio do processo, o user agent, a viewport, o toque, o layout de texto e a viewport meta anteriores são restaurados.

`wdio session emulate` aceita os mesmos escopos. Ele não pede mais para você recarregar para uma substituição que se aplica imediatamente. Os presets de `emulate network` e `emulate cpu` não mudaram e continuam exclusivos do Chromium. Veja [Emulação](/docs/emulation).

## Próximos passos {#next-steps}

- Copie a [skill de migração](#migrate-with-a-coding-agent) para o projeto e peça a um agente que a aplique.
- [WebdriverIO para agentes de programação](/docs/ai-agents) para escrever novos testes da v10.
- [Headless e servidores de display](/docs/headless-and-display-servers) quando a suíte é executada no Linux.