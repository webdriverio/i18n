---
id: wdio
title: WebDriverIO DevTools
description: "Instale e configure o serviço WebdriverIO DevTools para depurar testes com replay do DOM, capturas de tela, captura de rede e console e screencasts."
---

Um serviço do WebdriverIO para depurar testes do WebdriverIO: um painel ao vivo e arquivos de trace reproduzíveis com a captura de tela de cada passo, além do DOM, das requisições de rede e do console em navegadores, ou da árvore de elementos em apps nativos com Appium. Ele também grava um screencast de cada sessão e executa novamente um único teste a partir do painel.

## Instalação {#installation}

```sh
npm install @wdio/devtools-service --save-dev
```

Requer Node.js 22.23.4+, 24.22.1+ ou 26.15.1+, além do WebdriverIO v9.

## Uso {#usage}

### Test Runner {#test-runner}

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

### Standalone {#standalone}

```ts
import { remote } from 'webdriverio'
import { setupForDevtools } from '@wdio/devtools-service'

const browser = await remote(setupForDevtools({
  capabilities: { browserName: 'chrome' }
}))
await browser.url('https://example.com')
await browser.deleteSession()
```

Requer uma sessão de navegador com WebDriver BiDi (Chrome 114+, Firefox 130+), que o WebdriverIO habilita automaticamente. Sessões do Appium ignoram a captura de página que depende dele; defina `'wdio:enforceWebDriverClassic': true` em um bloco de capability do Appium (veja [Testes Mobile](/docs/devtools/mobile)).

## Opções do Serviço {#service-options}

```ts
services: [['devtools', options]]
```

| Opção | Tipo | Padrão | Descrição |
|---|---|---|---|
| `port` | `number` | `3000` (uma porta livre é usada se estiver ocupada) | Porta em que o servidor da UI do DevTools escuta |
| `hostname` | `string` | `'localhost'` | Hostname ao qual o servidor da UI do DevTools se vincula |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600x1200 | Capabilities usadas para abrir a janela da UI do DevTools |
| `warmReruns` | `boolean` | `true` | Executa as reexecuções do painel em uma sessão de navegador mantida aberta para cada arquivo de spec ([veja Reexecução Interativa de Testes](/docs/devtools/wdio/interactive-test-rerunning)) |
| `screencast` | `ScreencastOptions` | - | Gravação de vídeo da sessão ([veja Screencast](/docs/devtools/wdio/screencast)) |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` abre a UI do DevTools; `trace` a ignora e grava um artefato portátil em vez disso; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) grava apenas o manifesto de artefatos, para o envio ao OpenTelemetry ([veja Modo Trace](/docs/devtools/wdio/trace-mode)) |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Layout do artefato de trace — arquivo único vs diretório descompactado. Aplica-se apenas quando `mode: 'trace'` |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Um trace por sessão / arquivo de spec / teste. `'test'` grava cada um em `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Aplica-se apenas quando `mode: 'trace'` ([veja Modo Trace](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Quais traces manter. Combina com `traceGranularity: 'test'`. Aplica-se apenas quando `mode: 'trace'` |
| `filmstrip` | `boolean` | `true` | Grava um filmstrip de screencast denso e contínuo *dentro* do trace para uma reprodução suave e navegável no player: quadros densos junto com os quadros por ação, reduzidos e endereçados por conteúdo na exportação. Executa o gravador de screencast (push via CDP no Chrome, polling nos demais). O gravador por polling pula um ciclo enquanto um comando ou uma captura por ação ocupa o driver (quando o quadro mais recente tem três intervalos de idade, ele faz o polling mesmo assim, de modo que o maior intervalo é de cerca de três intervalos mais uma captura de tela; nunca durante um clique, digitação ou captura), e mantém a captura de tela de cada captura por ação como um quadro, para que seus pollings não fiquem na fila à frente do teste. Aplica-se apenas quando `mode: 'trace'` |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Armazena as folhas de estilo e fontes usadas pelas páginas, para que o player as reproduza a partir do arquivo em vez do site; `'none'` não armazena nada. Imagens sempre são reproduzidas a partir do site. Aplica-se apenas quando `mode: 'trace'` ([veja Modo Trace](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Captura de tela por teste, anexada inline ao Allure (`image/png`). Requer `mode: 'trace'` + `traceGranularity: 'test'` |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Vídeo de screencast por teste, mantido conforme a política informada e anexado inline ao Allure (`video/webm`). Requer `mode: 'trace'` + `traceGranularity: 'test'` |
| `emitArtifactsManifest` | `boolean` | `false` | Grava `devtools-artifacts-<sessionId>.json` — um índice genérico de todos os artefatos produzidos mais o estado de cada teste, para reporters/CI. Habilitado automaticamente quando `@wdio/allure-reporter` está na configuração, e forçado por `otel`. Ignorado no modo live; o modo telemetry sempre o grava |
| `captureAssertions` | `boolean` | `true` | Captura asserções como linhas de ação do trace — `node:assert` mais matchers `expect(...)` que passam/falham. Defina `false` para desativar |
| `recordOrder` | `boolean` | `false` | Registra a ordem em que cada página recebeu suas respostas de `fetch`/XHR, timers, animation frames e eventos de entrada, e onde cada comando se encaixou nela (uma chamada extra à página por comando), mantida com um teste preservado e nos arquivos de trace; o Replay network então reproduz nessa ordem ([veja Registrando a ordem dos eventos da página](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)) |
| `maskInputs` | `boolean` | `true` | Substitui o valor dos campos de senha por `••••` na página reproduzida e oculta o que foi digitado neles e os valores dos cabeçalhos `Authorization`, `Proxy-Authorization`, `Cookie` e `Set-Cookie` nas linhas de comando, na rede, no console e no trace, tanto no modo live quanto no trace. `false` desativa ambos ([veja Mascaramento de senhas](/docs/devtools/dashboard#password-masking) e [Ocultação de segredos](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Também mascara o texto e o valor de cada elemento correspondente a esses seletores CSS, e tudo dentro dele, na página reproduzida |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Valores substituídos por `••••` em tudo o que o painel e o trace recebem, além das senhas digitadas que `maskInputs` oculta: linhas de comando, console, rede, DOM, sources. `{ env: 'NAME' }` lê o valor dessa variável no início; um valor com menos de 4 caracteres é ignorado com um aviso ([veja Ocultação de segredos](/docs/devtools/dashboard#secret-redaction)) |
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Modos trace e telemetry; ignorado com um aviso no modo live. Envia os manifestos desta execução ao OpenTelemetry ao final da execução, por meio do peer opcional `@wdio/opentelemetry`. `pushTimeoutMs` é quanto tempo a execução aguarda o envio (padrão `30000`). Veja [OpenTelemetry](/docs/devtools/opentelemetry). |

## Árvore de testes {#test-tree}

A barra lateral lista as suites e os testes de cada spec (os cenários e passos de cada feature do Cucumber) conforme são executados, da mesma forma no WebdriverIO 9 e 10.

- **Retentativas.** Um teste com retentativa é uma única linha. A próxima tentativa substitui a que falhou no mesmo lugar, e a linha mostra o resultado da tentativa final com sua contagem de retentativas; para um cenário do Cucumber repetido com `cucumberOpts.retry`, a contagem fica no cenário. A tentativa que falhou continua registrada, de modo que os valores de `tracePolicy` que consideram retentativas a enxergam.
- **Hooks do Cucumber com falha.** Um hook não faz nenhum passo falhar, então um `BeforeAll` ou `AfterAll` com falha aparece como uma linha com falha da sua feature (um `AfterAll` abaixo dos cenários), e um `Before` ou `After` com falha como uma linha com falha do seu cenário, contendo o erro do hook. Cada hook com falha é uma linha própria, intitulada com sua posição entre os hooks desse tipo na mesma feature ou cenário, tenham eles passado ou falhado: o segundo hook `After` é `After #2` mesmo quando o primeiro passou. Quando um cenário com retentativa é executado novamente, os hooks com falha da tentativa anterior saem da árvore junto com o restante dessa tentativa. Hooks do Mocha e do Jasmine ficam a cargo do próprio relatório do framework.

## Snapshot em tempo de execução {#runtime-snapshot}

O serviço adiciona um comando `browser.getSnapshot()` que retorna uma árvore de acessibilidade legível por IA da página atual (`text`) mais um mapa `elements` de referências curtas (`e1`, `e2`, …) para seletores:

```ts
const { text, elements } = await browser.getSnapshot({ inViewportOnly: true })
```

Ele lê a página ao vivo diretamente, sem a sobrecarga do modo trace. Seus localizadores sempre usam CSS / XPath portáveis, então um localizador de texto pode diferir daquele no dialeto do WebdriverIO exibido na aba A11y do trace player.

## Primeiros Passos {#getting-started}

1. Execute seus testes do WebdriverIO
2. A UI do DevTools abre automaticamente em uma janela de navegador externa
3. Os testes começam a ser executados imediatamente com visualização em tempo real
4. Veja a pré-visualização do navegador ao vivo, o progresso dos testes e a execução dos comandos
5. Após a conclusão da execução inicial, use os botões de play para reexecutar testes ou suites individuais
6. Clique no botão de parar a qualquer momento para encerrar os testes em execução
7. Explore ações, metadados, logs do console e código-fonte nas abas do workbench

## Funcionalidades {#features}

Explore em detalhes as funcionalidades do WebDriverIO DevTools:

- **[Reexecução Interativa de Testes e Visualização](/docs/devtools/wdio/interactive-test-rerunning)** - Pré-visualizações do navegador em tempo real com reexecução de testes
- **[Preservar e Reexecutar (Comparar)](/docs/devtools/wdio/preserve-and-rerun)** - Tire um snapshot de um teste com falha, reexecute-o e compare as duas execuções lado a lado
- **[Suporte a Múltiplos Frameworks](/docs/devtools/wdio/multi-framework-support)** - Funciona com Mocha, Jasmine e Cucumber
- **[Logs do Console](/docs/devtools/wdio/console-logs)** - Capture e inspecione a saída do console do navegador
- **[Logs de Rede](/docs/devtools/wdio/network-logs)** - Monitore chamadas de API e atividade de rede
- **[Metadados](/docs/devtools/wdio/metadata)** - Capabilities da sessão, ambiente e tempos por sessão de navegador
- **[TestLens](/docs/devtools/wdio/testlens)** - Navegue até o código-fonte com navegação inteligente de código
- **[Screencast da Sessão](/docs/devtools/wdio/screencast)** - Gravação automática de vídeo das sessões de navegador
- **[Modo Trace](/docs/devtools/wdio/trace-mode)** - Caminho de captura headless que produz um artefato portátil `trace.zip` (sem janela de UI); suporta os formatos de saída `zip` e `ndjson-directory`, granularidade por sessão/spec/teste, políticas de retenção que consideram retentativas e um `filmstrip` denso opcional, tudo visualizável no player próprio `show-trace`. `DEVTOOLS_CAPTURE_TIMING=1` informa onde o tempo de captura é gasto; veja [Medindo o custo de captura](/docs/devtools/wdio/trace-mode#measuring-capture-cost)

## Trace Player {#trace-player}

Um trace gravado com `mode: 'trace'` abre no player próprio `show-trace` (`npx show-trace path/to/trace.zip`) — viagem no tempo pelo DOM, a aba A11y e a sobreposição de elementos do pick-locator, a aba Transcript com Copy-for-LLM, as abas Errors / Console / Network / Source e uma linha do tempo navegável (filmstrip denso, aninhamento Scenario → Step do Cucumber).

Veja a página **[Trace Player](/docs/devtools/trace-player)** para o passo a passo completo e outros visualizadores compatíveis.

## Relatórios com Allure {#allure-reporting}

Com `@wdio/allure-reporter` na configuração, os artefatos do modo trace (o zip do trace, além da captura de tela e do vídeo por teste com `traceGranularity: 'test'`) são anexados automaticamente ao relatório do Allure, e `emitArtifactsManifest` é habilitado automaticamente.

Veja **[Integração com Allure](/docs/devtools/allure)** para os detalhes dos anexos e as opções de silenciamento de passos do reporter.

## OpenTelemetry {#opentelemetry}

Defina `otel` para enviar cada tentativa de teste a um backend OpenTelemetry como um span quando a execução terminar. É necessário ter `@wdio/opentelemetry` instalado (um peer opcional) e funciona nos modos trace e telemetry.

```ts title="wdio.conf.ts"
services: [['devtools', {
    mode: 'trace',
    traceGranularity: 'test',
    otel: { artifactBaseUrl: 'https://bucket.example/traces/run-1', traceZips: true }
}]]
```

As configurações do collector, os links de replay e a CLI estão na página [OpenTelemetry](/docs/devtools/opentelemetry).