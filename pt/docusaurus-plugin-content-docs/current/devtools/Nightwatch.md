---
id: nightwatch
title: Nightwatch DevTools
description: "Adicione a interface de depuração do DevTools a uma suíte de testes Nightwatch sem alterar os testes e configure screencasts, captura BiDi e modo trace."
---

Adaptador Nightwatch para o [WebdriverIO DevTools](https://github.com/webdriverio/devtools), para depurar testes Nightwatch.js sem alterá-los: um painel ao vivo e arquivos de trace reproduzíveis com a captura de tela de cada passo, além do DOM, das requisições de rede e do console em navegadores, ou da árvore de elementos em apps nativos Appium.

Para descobrir por que um teste falha, na sua máquina ou apenas no CI, siga [Depurar testes Nightwatch](/docs/devtools/debug-nightwatch-tests). Esta página é a referência para cada configuração e opção.

## Instalação {#installation}

```bash
npm install @wdio/nightwatch-devtools
```

Requer Node.js 22.23.4+, 24.22.1+ ou 26.15.1+ e Nightwatch 3 ou posterior. Para Cucumber, `@cucumber/cucumber` deve estar instalado no seu projeto; o adaptador usa a sua cópia em vez de incluir uma própria.

## Configuração {#setup}

### Nightwatch padrão (estilo mocha) {#standard-nightwatch-mocha-style}

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // Necessário para a captura de requisições de rede
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

Execute seus testes normalmente - a interface do DevTools abre automaticamente em uma nova janela do navegador:

```bash
nightwatch
```

> Nenhuma alteração nos seus arquivos de teste é necessária.

No modo live, a execução permanece aberta depois que seus testes terminam para que você possa revisar os resultados. Feche a janela do DevTools para encerrá-la, ou pressione Ctrl+C para sair e deixar a janela aberta.

### Cucumber / BDD {#cucumber--bdd}

Importe `cucumberHooksPath` junto com a exportação principal e passe-o para a opção `require` do Cucumber. Isso registra os hooks de cenário `Before` / `After` e os hooks de passo `BeforeStep` / `AfterStep`, que espelham o comportamento de `beforeScenario` / `afterScenario` do serviço WebdriverIO. Um hook `After` executado antes do encerramento grava o trace de cada cenário enquanto sua sessão do navegador ainda está ativa.

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default
const { cucumberHooksPath } = require('@wdio/nightwatch-devtools')

module.exports = {
  src_folders: ['features/step_definitions'],

  test_runner: {
    type: 'cucumber',
    options: {
      feature_path: 'features',
      require: [cucumberHooksPath] // <-- registra os hooks Cucumber do DevTools
    }
  },

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

## Opções de configuração {#configuration-options}

| Opção | Tipo | Padrão | Descrição |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | Porta para o servidor backend do DevTools. Incrementada automaticamente se já estiver em uso. |
| `hostname` | `string` | `'localhost'` | Hostname ao qual o servidor backend se vincula. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Gravação de vídeo `.webm` por sessão, apenas no modo live. No modo trace use `filmstrip` / `video`. Veja [Screencast](#screencast) abaixo. |
| `bidi` | `boolean` | `false` | Ativa a captura WebDriver BiDi para console do navegador + exceções JS + rede. Requer `webSocketUrl: true` nas suas capabilities e um chromedriver com suporte a BiDi. Quando conectado, o caminho de rede via perf-log do Chrome por comando é desativado para que as requisições não sejam duplicadas. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` abre a interface do DevTools; `trace` a ignora e grava um artefato portátil; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) grava apenas o manifesto de artefatos, sem trace. Veja [Modo Trace](/docs/devtools/wdio/trace-mode). |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Layout do artefato de trace. Aplica-se apenas quando `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Um trace por sessão / arquivo spec / teste. `'test'` grava cada um em `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Aplica-se apenas quando `mode: 'trace'`. Veja [Modo Trace](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). **Ressalva:** a interface BDD `describe/it` se reduz a uma única fatia com escopo de sessão (veja [Fatiamento por teste](#per-test-slicing--the-bdd-describeit-caveat)). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Quais traces manter. Combina com `traceGranularity: 'test'`. Aplica-se apenas quando `mode: 'trace'`; defini-la fora do modo trace registra um aviso. **Ressalva:** apenas `'retain-on-failure'` é confiável no Nightwatch. As outras políticas sensíveis a retentativas se degradam para ela, porque `--retries` reexecuta um testcase internamente sem disparar novamente os hooks por teste do plugin. |
| `filmstrip` | `boolean` | `true` | Grava um filmstrip de screencast denso e contínuo no trace para reprodução navegável no trace player, não apenas um quadro por ação. Executa o gravador de screencast (modo polling no Nightwatch) durante a sessão. O gravador por polling pula um ciclo enquanto um comando ou uma captura por ação ocupa o driver (quando o quadro mais recente tem três intervalos de idade, ele faz o polling mesmo assim, então o maior intervalo é de cerca de três intervalos mais uma captura de tela; nunca durante um clique, digitação ou captura), e mantém a captura de tela de cada captura por ação como um quadro, para que seus pollings não fiquem na fila à frente do teste. Aplica-se apenas quando `mode: 'trace'`. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Armazena as folhas de estilo e fontes que as páginas usaram, para que o player as reproduza a partir do arquivo em vez do site; `'none'` não armazena nada. Imagens sempre são reproduzidas a partir do site. Aplica-se apenas quando `mode: 'trace'`. Veja [Modo Trace](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Captura de tela por teste. Apenas modo trace + `traceGranularity: 'test'`. **Apenas produção** — o PNG é gravado no diretório de saída do trace (e no manifesto quando `emitArtifactsManifest: true`); não é anexado inline ao Allure (veja a nota abaixo). |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Fatia de vídeo por teste, retida conforme a política fornecida (ex.: `'retain-on-failure'`). Apenas modo trace + `traceGranularity: 'test'`. Um valor diferente de `off` inicia o próprio gravador de screencast — você **não** precisa também de `filmstrip` ou `screencast.enabled`. **Apenas produção** — o `.webm` é gravado no diretório de saída do trace (e no manifesto quando `emitArtifactsManifest: true`); não é anexado inline ao Allure. |
| `emitArtifactsManifest` | `boolean` | `false` | Grava o manifesto `devtools-artifacts-<sessionId>.json` (o índice genérico que reporters/CI consomem para descobrir os artefatos produzidos) ao lado do trace. **Opcional para Nightwatch** — ele não tem um sinal ao vivo do Allure para detecção automática, então, diferentemente do WDIO/Selenium, nunca é ativado automaticamente. Aplica-se apenas quando `mode: 'trace'`. |
| `captureAssertions` | `boolean` | `true` | Captura asserções como linhas de ação do trace — `node:assert` mais os nativos `browser.assert`/`browser.verify`, incluindo matchers negados `.not.*`. Defina `false` para desativar. |
| `recordOrder` | `boolean` | `false` | Registra a ordem em que cada página recebeu suas respostas de `fetch`/XHR, timers, animation frames e eventos de entrada, e onde cada comando se encaixou nela (uma chamada extra à página por comando), mantida com um teste preservado e nos arquivos de trace. O replay de rede então reproduz nessa ordem. Veja [Registrando a ordem dos eventos da página](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | Substitui o valor dos campos de senha por `••••` na página reproduzida, e oculta o que foi digitado neles e os valores dos cabeçalhos `Authorization`, `Proxy-Authorization`, `Cookie` e `Set-Cookie` nas linhas de comando, rede, console e no trace, tanto no modo live quanto no trace. `false` desativa ambos ([veja Mascaramento de senhas](/docs/devtools/dashboard#password-masking) e [Ocultação de segredos](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Também mascara o texto e o valor de cada elemento correspondente a esses seletores CSS, e tudo dentro dele, na página reproduzida. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Valores substituídos por `••••` em tudo o que o painel e o trace recebem, além das senhas digitadas que `maskInputs` oculta: linhas de comando, console, rede, DOM, fontes. `{ env: 'NAME' }` lê o valor dessa variável no início; um valor com menos de 4 caracteres é ignorado com um aviso ([veja Ocultação de segredos](/docs/devtools/dashboard#secret-redaction)) |

> **O anexo inline ao Allure não é suportado para Nightwatch.** Seu reporter oficial `nightwatch-allure` é post-hoc (sem API de anexo ao vivo), e o `attachment()` de `allure-js-commons` não faz nada em uma execução Nightwatch. Portanto, os artefatos `screenshot` / `video` são *produzidos* (arquivos, mais o manifesto de artefatos quando `emitArtifactsManifest: true`) no diretório de saída do trace, mas não anexados a um teste do Allure. O fatiamento por teste — e, portanto, esses artefatos — é significativo para as interfaces Cucumber e exports-object; a interface BDD `describe/it` se reduz à granularidade de sessão, então o controle por teste não tem efeito ali.

```js
globals: nightwatchDevtools({
  port: 3000,
  hostname: 'localhost',
  screencast: { enabled: true },
  bidi: true
})
```

## Screencast {#screencast}

Grave um vídeo `.webm` contínuo da sessão do navegador. Cada sessão WebDriver recebe sua própria gravação: um `browser.end()` no meio da execução, ou o encerramento do navegador por cenário no Cucumber, finaliza o vídeo atual e inicia um novo para a próxima sessão. A última gravação é finalizada no hook `after()` do Nightwatch, e cada gravação pode ser selecionada no dropdown da aba Screencast.

**Apenas modo polling.** O Nightwatch não expõe uma via de acesso estável ao CDP como o WebdriverIO (`browser.getPuppeteer()`) e o Selenium (`driver.createCDPConnection`) fazem, então o screencast captura quadros solicitando uma captura de tela WebDriver em um intervalo fixo. A requisição vai diretamente pelo transporte HTTP do WebDriver, contornando a fila de comandos do Nightwatch, então nunca espera atrás dos comandos do seu teste. Funciona em todos os navegadores que o Nightwatch suporta.

```js
globals: nightwatchDevtools({
  port: 3000,
  screencast: { enabled: true, pollIntervalMs: 200 }
})
```

| Opção | Tipo | Padrão | Notas |
|--------|------|---------|-------|
| `enabled` | `boolean` | `false` | Chave principal. |
| `pollIntervalMs` | `number` | `200` | Intervalo entre capturas de tela (ms). Menor = vídeo mais suave, mais idas e voltas WebDriver. 200 ms ≈ 5 fps. |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | Formato de pixel por quadro entregue ao encoder ffmpeg antes do mux final do `.webm`. No modo polling as capturas de origem são sempre feitas em PNG, então isso **não** altera a captura - apenas o formato que o encoder recebe por quadro. |
| `maxBufferFrames` | `number` | `2000` | Limite de quadros mantidos em memória. Acima dele o buffer é reduzido no lugar, mantendo o primeiro e o último quadros. |
| `maxWidth` / `maxHeight` / `quality` | - | - | Opções exclusivas do CDP, ignoradas no modo polling. Listadas para compatibilidade de formato com os adaptadores WDIO/Selenium. |

**Pré-requisitos:** `fluent-ffmpeg` (já é uma dependência de runtime do pacote) mais o binário `ffmpeg` no PATH. macOS: `brew install ffmpeg`. Linux: `apt install ffmpeg`. Sem o ffmpeg o gravador ainda é executado, mas a etapa de codificação registra um aviso e pula a gravação do arquivo.

**Saída:** `nightwatch-video-<sessionId>.webm` é gravado em uma pasta `test-results/` ao lado do arquivo de teste que acabou de ser executado, recorrendo ao diretório do `nightwatch.conf.*` e depois a `process.cwd()`. Diretórios sob `node_modules/` são ignorados e, se o diretório escolhido não for gravável, o arquivo vai para o diretório temporário do sistema operacional. O caminho completo aparece na linha de log do Nightwatch `📹 Screencast video: <path>` e o vídeo também é transmitido para a aba Screencast do painel.

Para a referência completa do recurso de screencast (suporte a navegadores, caminhos de saída nos três adaptadores), veja a [página de Screencast](/docs/devtools/wdio/screencast).

## Captura BiDi (opcional) {#bidi-capture-opt-in}

Ative a captura WebDriver BiDi para mensagens do console do navegador, exceções JS e requisições de rede. Equivalente ao caminho que o selenium-devtools usa - ambos os adaptadores compartilham a mesma lógica de conexão em `@wdio/devtools-core`.

```js
globals: nightwatchDevtools({
  port: 3000,
  bidi: true
})
```

Você também precisa de `webSocketUrl: true` nas suas capabilities para que o chromedriver realmente exponha o canal BiDi:

```js
desiredCapabilities: {
  browserName: 'chrome',
  webSocketUrl: true,                           // ← ativa o BiDi
  'goog:chromeOptions': { /* ... */ }
}
```

Quando o BiDi está conectado, o caminho de captura de rede via performance-log do Chrome por comando é desativado para que as requisições não apareçam duas vezes no painel. Uma chamada `fetch` / `XMLHttpRequest` feita pela página é listada uma vez: sua linha BiDi, com o timing e os cabeçalhos do driver, também carrega os corpos de requisição e resposta lidos pelo patch da própria página, que o BiDi não reporta. O corpo da requisição de uma chamada redirecionada vai na linha com que ela foi enviada e o corpo da resposta na linha da página em que ela chegou. A linha de um carregamento de página ou envio de formulário também carrega o HTML com que foi respondida, lido do navegador por meio de um data collector do WebDriver BiDi. Se `webSocketUrl` estiver ausente ou a versão do chromedriver não expuser BiDi, a conexão registra um aviso e o fallback via perf-log continua funcionando. O collector injetado também lista todas as requisições, a partir de duas fontes da própria página: uma chamada `fetch` / `XMLHttpRequest` passa pelo seu patch e carrega método, cabeçalhos, status e corpo, e todo outro carregamento vem do buffer de Resource Timing da página com seu timing e tamanho. No Chrome o performance log então atualiza essas linhas de Resource Timing no lugar com cabeçalhos e status; no Safari, ou em qualquer sessão servida pelo Appium, elas permanecem como a página as viu, sem cabeçalhos ou corpos, e no Safari sem status. Veja [Logs de rede](/docs/devtools/wdio/network-logs#without-webdriver-bidi).

**Defina `webSocketUrl: true` mesmo sem `bidi: true`.** Com ele, o adaptador registra seu collector de página no início do documento em cada página, então a viagem no tempo do DOM permanece precisa entre navegações. Sem ele, o adaptador recorre a injetar o collector após cada navegação, o que pode perder os primeiros momentos de uma nova página.

## Leituras diretas via WebDriver e grids remotos {#direct-webdriver-reads-and-remote-grids}

Algumas leituras que o plugin faz vão diretamente ao driver pelo transporte HTTP do WebDriver em vez de passar pela fila de comandos do Nightwatch: as sondagens e drenagens do collector de página, as sondagens de snapshot por ação e as capturas de tela, as capturas de tela do screencast e, em uma sessão sem BiDi, o performance log do Chrome. Um comando emitido pela fila enquanto um comando de teste está em execução se tornaria parte desse comando e permitiria que seu `await` retornasse antes de terminar, então essas leituras nunca entram na fila e nunca interrompem um comando de teste.

Elas usam a conexão com que o próprio Nightwatch está configurado: https quando `webdriver.ssl` está definido, ou quando não está definido e a porta é 443, e autenticação básica a partir de `webdriver.username` e `webdriver.access_key`. Um grid remoto em https ou protegido por credenciais, portanto, não precisa de configuração extra para o plugin.

## Modo trace {#trace-mode}

Caminho de captura headless — nenhuma janela da interface do DevTools é aberta. Ao final da sessão o adaptador grava um `trace-<sessionId>.zip` portátil (ou diretório) em uma pasta `test-results/` (ao lado do diretório de teste / configuração resolvido), com o mesmo formato do artefato de trace do WebdriverIO.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // opcional; padrão 'zip'
})
```

### Granularidade e Cucumber {#granularity-and-cucumber}

`traceGranularity` escolhe o que um artefato cobre — `'session'` (padrão), `'spec'` ou `'test'`.

O Nightwatch encerra o navegador após cada cenário Cucumber. Um trace `'session'` abrange isso: um zip para toda a execução, com cada cenário aninhado sob sua feature. `'test'` grava um zip por cenário em sua própria pasta, o que é a recomendação para Cucumber — artefatos menores, e a granularidade na qual a retenção de `tracePolicy` se baseia.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceGranularity: 'test'  // um trace por cenário Cucumber
})
```

Na interface BDD `describe/it`, `'test'` se reduz a uma única fatia com escopo de sessão: o Nightwatch executa cada `it()` internamente e dispara o hook por teste do plugin apenas uma vez por módulo. A árvore de ações ainda mostra cada `it` como seu próprio grupo.

A vinculação da porta do backend e a janela da interface são ignoradas no modo trace, e `screencast.enabled` é ignorado (um aviso é registrado quando nada mais precisa do gravador). O modo trace grava o `filmstrip` denso por padrão, e os campos de ajuste do screencast (`pollIntervalMs`, `captureFormat`, `maxBufferFrames`) ainda se aplicam a esse gravador. Para a referência completa do recurso (conteúdo do artefato, visualizador, testes mobile, quando escolher `zip` vs `ndjson-directory`), veja a [página do Modo Trace](/docs/devtools/wdio/trace-mode).

`DEVTOOLS_CAPTURE_TIMING=1` em uma execução no modo trace cronometra cada captura por ação. Quando o trace é gravado, a execução imprime uma tabela por sondagem no stderr e anexa os registros brutos a `capture-timing-<pid>.ndjson` ao lado do trace. Ele apenas mede; veja [Medindo o custo de captura](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

O Nightwatch compartilha o mesmo pipeline de trace dos adaptadores WebdriverIO e Selenium, então o formato do artefato é idêntico independentemente de qual adaptador o produziu. Um trace Nightwatch carrega a captura completa por ação — uma captura de tela, o snapshot da árvore de acessibilidade indentado por profundidade, a lista de elementos interativos e a transcrição em Markdown — então ele abre no player `show-trace` com viagem no tempo de DOM/snapshot, as abas **A11y**, **Transcript** e **Errors** (falhas com salto para o código-fonte), a sobreposição de elementos do seletor de locators e (para Cucumber) o aninhamento **Feature → Scenario**. Os passos são rastreados no painel ao vivo, mas ainda não são aninhados como grupos próprios no trace. Locators copiados preferem CSS simples, que o Nightwatch lê por padrão; somente quando não existe um seletor CSS único o player fornece XPath, com a legenda `useXpath()` / `locateStrategy: 'xpath'`.

Abra um trace com o binário `show-trace`, distribuído com `@wdio/nightwatch-devtools` (sem dependência extra):

```sh
npx show-trace test-results/trace-<sessionId>.zip   # in a project that installs the adapter
npx show-trace test-results/                        # a folder of per-test zips, listed by test
pnpm show-trace test-results/trace-<sessionId>.zip  # from the devtools monorepo
```

Veja a página do [Trace Player](/docs/devtools/trace-player) para o passo a passo completo e os atalhos de teclado.

Para abrir um trace sem instalar nada, ou para compartilhar um link para ele, use o [player hospedado](/docs/devtools/trace-player#hosted-player) em [trace.webdriver.io](https://trace.webdriver.io): ele analisa o zip na aba do seu navegador e não envia nada, abre um zip a partir de uma URL com `?trace=<url>`, e um [link](/docs/devtools/trace-player#links) pode indicar a ação e a aba a serem abertas.

### Fatiamento por teste e a ressalva do BDD `describe/it` {#per-test-slicing--the-bdd-describeit-caveat}

As opções por teste — `traceGranularity: 'test'`, e as opções `tracePolicy`, `screenshot` e `video` que combinam com ela — precisam de um hook por teste para cortar a fatia de cada teste. A interface **exports-object (estilo mocha)** e o **Cucumber** (hooks por cenário) expõem um, então recebem fatiamento real por teste. A interface **BDD `describe/it`** é a exceção: o Nightwatch executa cada `it()` internamente e dispara o hook por teste do plugin apenas uma vez por módulo, então `traceGranularity: 'test'` se reduz a uma única fatia **com escopo de sessão** associada ao primeiro teste. O manifesto de artefatos ainda lista cada testcase com seu estado correto; apenas a associação de fatia/artefato por teste é reduzida. Traces com granularidade de sessão e spec não são afetados.

## Exemplos {#examples}

Exemplos funcionais ficam no diretório `examples/` de nível superior do repositório. Compile o workspace uma vez (`pnpm install && pnpm build`) e então execute a partir da raiz do repositório:

| Diretório | Runner | Comando |
|-----------|--------|---------|
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) | Nightwatch BDD `describe/it` (modo trace por padrão; `DEVTOOLS_MODE=live` para a interface) | `pnpm demo:nightwatch` (`pnpm demo:nightwatch:retry` adiciona `--retries 1`) |
| [`examples/nightwatch/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch/cucumber) | Nightwatch + Cucumber | `pnpm --filter @wdio/nightwatch-devtools example:cucumber` |
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) (`nightwatch.mobile.conf.cjs`) | Appium (app Relógio do Android; Ajustes do iOS com `DEVTOOLS_MOBILE_PLATFORM=ios`) | `pnpm demo:nightwatch:mobile` |

## Mobile (Appium) {#mobile-appium}

Sessões Appium são capturadas nos modos live e trace. Declare o Appium em `selenium` com `use_appium: true`, `start_process: false` e `default_path_prefix: ''`. Para um app nativo defina `browserName: null`; caso contrário o Nightwatch preenche Firefox e o adaptador trata a sessão como se tivesse uma página web. Deixe `bidi` desativado, já que o Appium não oferece BiDi. A rede de um app nativo é capturada quando `desiredCapabilities` define `'appium:intercept': true` e o Appium executa o plugin appium-interceptor; veja [Rede de apps nativos](/docs/devtools/mobile#native-app-network).

```js
// nightwatch.mobile.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  selenium: {
    start_process: false,
    use_appium: true,
    host: '127.0.0.1',
    port: 4723,
    default_path_prefix: ''
  },
  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: null,
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2'
      },
      globals: nightwatchDevtools({ mode: 'trace', bidi: false })
    }
  }
}
```

Sessões nativas registram comandos, capturas de tela e dados de elementos a partir da árvore XML da plataforma, sem DOM: no modo trace a lista de elementos e a árvore de acessibilidade de cada ação são construídas a partir do page source do app, lido junto com sua captura de tela, o que no iOS representa a maior parte do custo da captura. A webview de um app híbrido é capturada como se ainda fosse nativa. Experimente com `pnpm demo:nightwatch:mobile`, executado a partir da raiz de um checkout compilado do repositório devtools (passos de configuração em [Executando um exemplo](/docs/devtools/mobile#running-an-example)). Veja a [página de Testes Mobile](/docs/devtools/mobile) para a referência mobile completa.

## Recursos {#features}

O adaptador Nightwatch oferece a mesma experiência de interface do DevTools que o WebdriverIO. Cada recurso abaixo é capturado automaticamente com a configuração base `globals: nightwatchDevtools({ port: 3000 })` — sem configuração por recurso (logs de rede também precisam de `'goog:loggingPrefs': { performance: 'ALL' }`, mostrado em [Configuração](#setup)). Os links levam à referência completa de cada recurso.

- **[Reexecução e visualização interativa de testes](/docs/devtools/wdio/interactive-test-rerunning)** - Pré-visualizações ao vivo do navegador, capturas de tela por comando e reexecução de teste/suíte com um clique
- **[Preservar e reexecutar (Comparar)](/docs/devtools/wdio/preserve-and-rerun)** - Tire um snapshot de um teste com falha, reexecute-o e compare as duas execuções lado a lado. As reexecuções do Nightwatch relançam sua configuração com `DEVTOOLS_RERUN_LABEL` definido e filtram até aquele teste; elas precisam de um `nightwatch.conf.*` localizável, sem o qual o plugin emite um aviso e a reexecução fica indisponível
- **[Suporte a múltiplos frameworks](/docs/devtools/wdio/multi-framework-support)** - Runners padrão (estilo mocha) e Cucumber/BDD
- **[Logs do console](/docs/devtools/wdio/console-logs)** - Capture e inspecione a saída do console do navegador (em tempo real com `bidi: true`)
- **[Logs de rede](/docs/devtools/wdio/network-logs)** - Monitore chamadas de API e atividade de rede
- **[Metadados](/docs/devtools/wdio/metadata)** - Capabilities da sessão, ambiente e timing por sessão do navegador
- **[TestLens](/docs/devtools/wdio/testlens)** - Salte de qualquer comando para a linha de código que o disparou
- **[Screencast da sessão](/docs/devtools/wdio/screencast)** - Gravação `.webm` contínua da sessão do navegador
- **[Modo Trace](/docs/devtools/wdio/trace-mode)** - Captura headless que produz um `trace.zip` portátil (sem janela de interface)

O screencast é o único recurso com opções próprias (lista completa em [Screencast](#screencast)):

```js
globals: nightwatchDevtools({ port: 3000, screencast: { enabled: true, pollIntervalMs: 200 } })
```

## Limitações {#limitations}

O Nightwatch não oferece a mesma profundidade de hooks de framework que o WebdriverIO, então há algumas diferenças em relação ao serviço WDIO DevTools:

| Limitação | Detalhe |
|-----------|--------|
| Sem hooks nativos de comando | O Nightwatch não tem hook `beforeCommand` / `afterCommand`. Os comandos são interceptados por meio de um wrapper de proxy do navegador. |
| Contexto de teste limitado | `browser.currentTest` fornece menos metadados que o contexto do runner WDIO; nomes de testes e caminhos de arquivos exigem heurísticas adicionais. |
| Aninhamento de suítes plano | O Nightwatch não suporta nativamente blocos `describe` aninhados em vários níveis; o plugin reporta no máximo dois níveis. |
| Disponibilidade atrasada dos resultados | Os resultados dos testes só são finalizados em `afterEach`, não ficam disponíveis no meio do teste. |
| Screencast apenas em modo polling | Diferentemente do WDIO (push via CDP com `browser.getPuppeteer()`) e do Selenium (push via CDP com `driver.createCDPConnection`), o Nightwatch não tem uma via de acesso estável ao CDP, então os quadros são capturados por polling do endpoint de captura de tela do WebDriver. Funciona em todos os navegadores que o Nightwatch suporta; pequeno custo por quadro proporcional ao intervalo de polling. |
| Fatiamento de trace por teste (BDD `describe/it`) | A interface BDD dispara o hook por teste do plugin uma vez por módulo, então `traceGranularity: 'test'` se reduz a uma fatia com escopo de sessão. As interfaces exports-object (estilo mocha) e Cucumber recebem fatiamento real por teste. Veja [Fatiamento por teste](#per-test-slicing--the-bdd-describeit-caveat). |
| Retenção sensível a retentativas | Apenas `tracePolicy: 'retain-on-failure'` é confiável; as outras políticas sensíveis a retentativas se degradam para ela. |
| Esperas por elementos não mostram pollings | Uma espera `waitForElement*` é uma linha sem nada aninhado: o Nightwatch faz o polling do elemento por meio de seu próprio transporte, que o plugin não vê. Uma linha `waitUntil` aninha os comandos que sua condição emitiu. Veja [Esperas](/docs/devtools/wdio/trace-mode#waits). |
| Uma espera que nunca foi executada é uma linha com falha | O Nightwatch enfileira todos os comandos antecipadamente, então uma espera enfileirada atrás de um `assert` com falha nunca é executada. Sua linha é fechada ao final do teste como falha, "did not run", em vez de ficar parecendo que passou. |
| Artefatos de trace apenas produzidos | Arquivos `screenshot` / `video` por teste são gravados no diretório de saída do trace (e no manifesto quando `emitArtifactsManifest: true`), mas não são anexados inline ao Allure — o Nightwatch não tem API de anexo ao vivo do Allure. |

A paridade geral de recursos com o serviço WebdriverIO DevTools é de aproximadamente **80-90%**.