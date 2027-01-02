---
id: debug-nightwatch-tests
title: Depurar Testes do Nightwatch
description: "Depure testes do Nightwatch.js sem alterá-los, reproduzindo a página, a captura de tela, as requisições de rede e a saída do console de cada comando, na sua máquina e no CI."
---

Um teste do Nightwatch que falha informa qual comando ou asserção quebrou, mas não como a página estava, qual requisição falhou ou o que o console do navegador dizia naquele momento. O [WebdriverIO DevTools](/docs/devtools) registra tudo isso para cada comando do Nightwatch, a partir de uma única entrada na configuração do Nightwatch e sem nenhuma alteração nos seus arquivos de teste. Use o **live mode** para acompanhar um teste que falha, inspecionar cada etapa e executá-lo novamente na sua máquina, e o **trace mode** para manter um arquivo reproduzível das falhas no CI. Funciona com as interfaces `describe`/`it` e exports-object do Nightwatch e com Cucumber, em navegadores desktop e mobile e em apps Appium. Um app nativo não tem página nem console do navegador, então nesse caso o DevTools registra a captura de tela e a árvore de elementos de cada etapa; veja [Mobile Testing](/docs/devtools/mobile).

## Configurar o DevTools {#set-up-devtools}

Instale o adaptador:

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

Adicione-o à sua configuração como `globals`:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools()
    }
  }
}
```

`'goog:loggingPrefs'` permite que o adaptador leia as requisições de rede do Chrome. `webSocketUrl: true` permite que ele carregue seu gravador de página antes que os scripts da própria página sejam executados, de modo que a página reproduzida fique precisa logo após uma navegação. O adaptador requer Node.js 22.23.4+, 24.22.1+ ou 26.15.1+ e Nightwatch 3 ou posterior. Para Cucumber, registre também os hooks dele conforme mostrado na página [Nightwatch DevTools](/docs/devtools/nightwatch#cucumber--bdd).

Seus testes permanecem como estão. Este é um teste comum do Nightwatch:

```js title="tests/login.js"
describe('login', function () {
  it('logs in with valid credentials', function (browser) {
    browser
      .navigateTo('https://the-internet.herokuapp.com/login')
      .setValue('#username', 'tomsmith')
      .setValue('#password', 'SuperSecretPassword!')
      .click('button[type="submit"]')
      .assert.textContains('#flash', 'You logged into a secure area')
  })
})
```

## Depurar um teste que falha na sua máquina {#debug-a-failing-test-on-your-machine}

Execute o teste que falha:

```sh
npx nightwatch tests/login.js
```

O dashboard do DevTools abre em uma nova janela do navegador e é preenchido conforme o teste é executado. A execução permanece aberta após o término dos testes para que você possa analisar os resultados; feche a janela do dashboard para encerrá-la. Em seguida:

1. Selecione o teste que falhou na barra lateral. A lista **Actions** mostra seus comandos na ordem em que foram executados, e o que falhou fica marcado.
2. Selecione um comando. O painel do navegador mostra a página como ela estava após aquele comando, para que você veja se o elemento esperado estava lá, oculto ou coberto.
3. Use as abas inferiores para encontrar a causa:

| Você quer saber | Veja |
| --- | --- |
| O erro e a linha que o gerou | **Errors**, depois **Source** para ver o código do teste |
| Com quais argumentos o comando selecionado foi chamado e o que ele retornou | **Log** |
| Se uma chamada de API falhou ou retornou algo inesperado | **Network**, depois selecione uma requisição para ver seus headers, status e tempo |
| Se o app registrou um erro ou lançou uma exceção | **Console** |

4. Corrija o teste ou o app e clique em ▶ na linha do teste para executar novamente apenas esse teste. A nova execução inicia o Nightwatch novamente com a sua configuração, portanto executa o código editado, e reporta na mesma janela.

As verificações `browser.assert` e `browser.verify`, incluindo as com `.not`, aparecem como linhas próprias contendo os valores esperado e real.

## Depurar um teste que passa localmente mas falha no CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

O CI não tem uma tela para abrir um dashboard, então grave um trace. Mude para o trace mode apenas no CI:

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        webSocketUrl: true,
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools(process.env.CI ? { mode: 'trace' } : {})
    }
  }
}
```

Isso grava um trace por sessão do navegador em uma pasta `test-results/` ao lado dos seus testes. Para cenários do Cucumber e para a interface exports-object, você pode gravar um trace por teste e manter apenas os que falharam:

```js
globals: nightwatchDevtools(process.env.CI
  ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
  : {})
```

Com a interface `describe`/`it`, o Nightwatch sinaliza o início de um teste apenas uma vez por arquivo, então um trace por teste cobre o arquivo inteiro e recebe o nome do primeiro teste. Nesse caso, mantenha o padrão de um trace por sessão.

Envie as pastas como um artefato do build. No GitHub Actions:

```yaml title=".github/workflows/test.yml"
      - name: Upload DevTools traces
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v4
        with:
          name: devtools-traces
          path: |
            **/test-results/
            !**/node_modules/**
          if-no-files-found: ignore
```

Para abrir os traces, baixe o artefato, descompacte-o e execute:

```sh
npx show-trace test-results/
```

O [trace player](/docs/devtools/trace-player) lista todos os traces com seus resultados, com as falhas primeiro. Ele tem as mesmas abas do dashboard, além de viagem no tempo pelo DOM, a aba **A11y** e a sobreposição de elementos, que copiam um localizador CSS que você pode colar em um comando do Nightwatch, e uma filmstrip navegável da execução. Para abrir um trace sem instalar nada, arraste a pasta para [trace.webdriver.io](https://trace.webdriver.io); o arquivo é lido na aba do seu navegador e não é enviado para lugar nenhum.

Os traces mascaram campos de senha e os headers `Authorization`, `Cookie` e `Set-Cookie` por padrão. Adicione a opção [`secrets`](/docs/devtools/dashboard#secret-redaction) para outros valores, como tokens de API, antes de compartilhar um trace.

## Depurar um teste instável {#debug-a-flaky-test}

Um teste instável (flaky) falha em uma execução e passa na seguinte. Compare as duas execuções em vez de ler dois logs lado a lado.

Na sua máquina, passe o mouse sobre a linha do teste que falhou e clique no ícone de inseto com play ao lado de ▶. O [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) mantém a execução que falhou, executa o teste novamente e abre a aba **Compare** com as duas execuções alinhadas comando a comando. O primeiro comando em que elas diferem é destacado, junto com os valores esperado e recebido da asserção.

No CI, o `--retries` do Nightwatch executa novamente um teste dentro da mesma execução sem avisar o adaptador, portanto não é possível manter um trace só porque um teste precisou de uma nova tentativa: um teste que falhou e depois passou conta como aprovado. Para capturar uma instabilidade no CI, mantenha todos os traces nas execuções em que você a investiga: omita `tracePolicy`, para que o trace mode mantenha tudo, como na primeira configuração de CI acima.

## Entregar uma falha a um agente de código {#hand-a-failure-to-a-coding-agent}

Todo trace contém `transcript.md`, um resumo em Markdown dos comandos do teste com seus seletores, valores e erros. Aponte seu agente para o trace do teste que falhou e peça que ele leia `transcript.md` primeiro, ou clique em **Copy** na aba **Transcript** do player para colar a transcrição e os erros da falha em um chat.

## Solução de problemas {#troubleshooting}

**A aba Network está vazia.** Adicione `'goog:loggingPrefs': { performance: 'ALL' }` a `desiredCapabilities` conforme mostrado na configuração. Para receber mensagens do console e requisições de rede em tempo real, passe também `bidi: true` para `nightwatchDevtools()` com `webSocketUrl: true` nas capabilities.

**O log diz `Could not find nightwatch config` e `test rerun will be unavailable`.** Os botões ▶ e Preserve & Rerun iniciam o Nightwatch novamente com o seu arquivo de configuração, então o adaptador precisa encontrá-lo. Ele usa o arquivo passado com `--config` (ou `-c`) ou, caso contrário, o primeiro `nightwatch.conf.*` na pasta atual ou em uma pasta acima dela. Passe `--config` ou execute o Nightwatch a partir de uma pasta no mesmo nível ou abaixo do arquivo de configuração.

**A execução não termina após o fim dos testes.** No live mode, a execução espera você fechar a janela do dashboard. Pressione Ctrl+C para encerrá-la e deixar a janela aberta, ou use o trace mode no CI.

## Próximos passos {#next-steps}

- [Nightwatch DevTools](/docs/devtools/nightwatch): todas as opções, configuração do Cucumber, screencasts e captura via BiDi.
- [Trace Mode](/docs/devtools/wdio/trace-mode): o que um trace contém e como funcionam a granularidade e a retenção.
- [Trace Player](/docs/devtools/trace-player): as abas do player, atalhos de teclado e links compartilháveis.
- [Mobile Testing](/docs/devtools/mobile): depure testes Appium no Android e iOS.