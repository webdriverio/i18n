---
id: debug-webdriverio-tests
title: Depurar Testes do WebdriverIO
description: "Descubra por que um teste do WebdriverIO falha, na sua máquina ou apenas no CI, reproduzindo a página, a captura de tela, as requisições de rede e a saída do console de cada etapa com o DevTools."
---

Um teste do WebdriverIO que falha informa qual comando ou asserção quebrou, mas não como a página estava, qual requisição falhou ou o que o console do navegador dizia naquele momento. O [WebdriverIO DevTools](/docs/devtools) registra tudo isso para cada comando. Use o **modo ao vivo** para acompanhar um teste que falha, inspecionar cada etapa e executá-lo novamente na sua máquina, e o **modo trace** para manter um arquivo reproduzível de cada falha no CI. Ele funciona com Mocha, Jasmine e Cucumber, em navegadores desktop e móveis e em aplicativos Appium. Um aplicativo nativo não tem página nem console do navegador, então nesse caso o DevTools registra a captura de tela e a árvore de elementos de cada etapa; veja [Testes Móveis](/docs/devtools/mobile).

## Configurar o DevTools {#set-up-devtools}

Instale o serviço:

```sh
npm install @wdio/devtools-service --save-dev
```

Adicione-o à sua configuração:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: ['devtools'],
}
```

O serviço requer Node.js 22.23.4+, 24.22.1+ ou 26.15.1+ e uma sessão de navegador com WebDriver BiDi (Chrome 114+, Firefox 130+), que o WebdriverIO habilita automaticamente. Todas as opções estão na página [WebdriverIO DevTools](/docs/devtools/wdio).

## Depurar um teste que falha na sua máquina {#debug-a-failing-test-on-your-machine}

Execute a spec que falha:

```sh
npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts
```

O painel do DevTools abre em uma nova janela do navegador e é preenchido conforme o teste é executado. Quando a execução termina:

1. Selecione o teste que falhou na barra lateral. A lista **Actions** mostra seus comandos na ordem em que foram executados, e o que falhou fica marcado.
2. Selecione um comando. O painel do navegador mostra a página como estava após esse comando, para que você possa ver se o elemento esperado estava lá, oculto ou coberto.
3. Use as abas inferiores para encontrar a causa:

| Você quer saber | Veja |
| --- | --- |
| O erro e a linha que o gerou | **Errors**, depois **Source** para ver o código do teste |
| Com quais argumentos o comando selecionado foi chamado e o que ele retornou | **Log** |
| Se uma chamada de API falhou ou retornou algo inesperado | **Network**, depois selecione uma requisição para ver seus cabeçalhos, status e tempos |
| Se o aplicativo registrou um erro ou lançou uma exceção | **Console** |

4. Corrija o teste ou o aplicativo e clique em ▶ na linha do teste para executar novamente apenas esse teste. A nova execução inicia um novo processo de teste, portanto executa o seu código editado, e é transmitida para a mesma janela.

Para, em vez disso, parar em um ponto do teste e testar comandos manualmente, use [`browser.debug()`](/docs/debugging#the-debug-command).

## Depurar um teste que passa localmente mas falha no CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

O CI não tem tela para abrir um painel, então grave um trace. Mude para o modo trace apenas no CI e mantenha somente os testes que falharam:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }
            : {}
        ]
    ]
}
```

Ao final de cada worker, o serviço imprime o caminho de cada trace que manteve:

```text
DevTools trace saved to /path/to/project/test-results/login_e2e-logs-in-chrome/trace.zip
```

Os traces são gravados em uma pasta `test-results/` ao lado da sua configuração do WebdriverIO, ou dentro do seu `outputDir`, se você tiver definido um. Um teste que passa não grava nada, então uma execução bem-sucedida não deixa nada para enviar. Envie a pasta como um artefato de build. No GitHub Actions:

```yaml title=".github/workflows/test.yml"
      - name: Run tests
        run: npx wdio run wdio.conf.ts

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

O [trace player](/docs/devtools/trace-player) lista todos os testes com seus resultados, com as falhas primeiro. Ele tem as mesmas abas do painel, além de viagem no tempo pelo DOM, a aba **A11y** para copiar um seletor funcional e uma filmstrip navegável da execução. Para abrir um trace sem instalar nada, arraste a pasta para [trace.webdriver.io](https://trace.webdriver.io); o arquivo é lido na aba do seu navegador e não é enviado para lugar nenhum.

Os traces mascaram campos de senha e os cabeçalhos `Authorization`, `Cookie` e `Set-Cookie` por padrão. Adicione a opção [`secrets`](/docs/devtools/dashboard#secret-redaction) para outros valores, como tokens de API, antes de compartilhar um trace.

## Depurar um teste instável {#debug-a-flaky-test}

Um teste instável (flaky) falha em uma execução e passa na seguinte. Compare as duas execuções em vez de ler dois logs lado a lado.

Na sua máquina, passe o mouse sobre a linha do teste que falhou e clique no ícone de inseto com play ao lado do ▶. O [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) mantém a execução que falhou, executa o teste novamente e abre a aba **Compare** com as duas execuções alinhadas comando por comando. O primeiro comando em que elas diferem é destacado, junto com os valores esperado e recebido da asserção.

No CI, repita os testes que falharam uma vez e altere a política da seção anterior para que ela também mantenha todos os testes que precisaram de uma nova tentativa:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    mochaOpts: {
        retries: 1
    },
    services: [
        ['devtools', process.env.CI
            ? { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
            : {}
        ]
    ]
}
```

Cada tentativa grava sua própria pasta, por exemplo `test-results/login_e2e-logs-in-chrome/trace.zip` para a primeira tentativa e `test-results/login_e2e-logs-in-chrome-retry1/trace.zip` para a nova tentativa, para que você possa abrir a tentativa que falhou ao lado da que passou. Novas tentativas definidas com `specFileRetries` são executadas em um novo worker e não são rastreadas como novas tentativas; use as novas tentativas do próprio framework (`mochaOpts.retries` ou `cucumberOpts.retry`). As outras políticas estão listadas em [Retenção](/docs/devtools/wdio/trace-mode#retention--tracepolicy).

## Entregar uma falha a um agente de programação {#hand-a-failure-to-a-coding-agent}

Todo trace contém `transcript.md`, um resumo em Markdown dos comandos do teste com seus seletores, valores e erros. Aponte seu agente para a pasta do teste que falhou e peça que ele leia `transcript.md` primeiro, ou clique em **Copy** na aba **Transcript** do player para colar a transcrição e os erros da falha em um chat. Defina `traceFormat: 'ndjson-directory'` para gravar o trace como arquivos simples que o agente pode ler sem descompactar. [Agentes de IA](/docs/ai-agents) cobre o restante dessa configuração.

## Solução de problemas {#troubleshooting}

**`test-results/` está vazia após uma execução que falhou.** Verifique se o job é executado com `CI` definido, para que a configuração acima selecione o modo trace, e procure a linha `DevTools trace saved to` na saída. Com `tracePolicy: 'retain-on-failure'`, um teste que falhou e depois passou em uma nova tentativa conta como aprovado e não é mantido; use `'retain-on-failure-and-retries'` para mantê-lo.

**A aba Network está vazia para um aplicativo nativo.** Um aplicativo nativo não tem página da qual ler requisições, e o Appium não oferece WebDriver BiDi. Capture o tráfego do aplicativo com o plugin appium-interceptor, que funciona no Android com Appium 3, conforme descrito em [Rede de aplicativos nativos](/docs/devtools/mobile#native-app-network). Para sessões Appium, defina também `'wdio:enforceWebDriverClassic': true` no bloco de capabilities.

## Próximos passos {#next-steps}

- [Modo Trace](/docs/devtools/wdio/trace-mode): todas as opções de trace, incluindo granularidade, retenção, capturas de tela e vídeo.
- [Trace Player](/docs/devtools/trace-player): as abas do player, atalhos de teclado e links compartilháveis.
- [Testes Móveis](/docs/devtools/mobile): depure testes Appium no Android e iOS.
- [Integração com Allure](/docs/devtools/allure): anexe traces a um relatório Allure.
- [Depuração](/docs/debugging): `browser.debug()`, breakpoints na IDE e profiling.