---
id: reference
title: Referência de Configuração
description: "Consulte todas as opções do DevTools para o modo ao vivo e o modo de rastreamento nos adaptadores WebdriverIO, Selenium e Nightwatch, com os valores padrão."
---

Todas as opções do DevTools em um relance, nos três adaptadores. As opções compartilhadas têm os mesmos **nomes, tipos e valores padrão** em todos os adaptadores; onde o comportamento ou a disponibilidade diferem, isso é indicado, e as opções exclusivas de um adaptador são listadas separadamente. O adaptador Python não recebe um objeto de opções; veja as abas Python na página do [Selenium](/docs/devtools/selenium#configuration-options). Para a explicação completa de cada opção de rastreamento, veja a seção vinculada na página [Modo de Rastreamento](/docs/devtools/wdio/trace-mode).

Passe as opções da forma como cada adaptador as recebe:

- **WebdriverIO** — `services: [['devtools', { … }]]`
- **Selenium** — `DevTools.configure({ … })`
- **Nightwatch** — `globals: nightwatchDevtools({ … })`

## Opções de modo e do modo ao vivo {#mode--live-mode-options}

| Opção | Tipo / valores | Padrão | Observações |
|---|---|---|---|
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `'live'` abre o painel da interface do DevTools; `'trace'` o ignora e grava um artefato portátil; `'telemetry'` grava apenas o manifesto de artefatos, para o envio ao OpenTelemetry. Os modos são mutuamente exclusivos. |
| `port` | `number` | `3000` (uma porta livre é usada se estiver ocupada) | Porta à qual a interface / backend do DevTools se vincula. Somente no modo ao vivo. |
| `hostname` | `string` | `'localhost'` | Nome de host ao qual o servidor se vincula. Somente no modo ao vivo. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Vídeo contínuo da sessão (`.webm`). Somente no modo ao vivo — para o modo de rastreamento, use `video`. Inclui `maxBufferFrames` (padrão `2000`), o limite de quadros mantidos em memória. Veja [Screencast](/docs/devtools/wdio/screencast). |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600×1200 | Capabilities usadas para abrir a janela da interface do DevTools. WebdriverIO, somente no modo ao vivo. |
| `warmReruns` | `boolean` | `true` | Executa as reexecuções do painel em uma sessão de navegador mantida aberta para cada arquivo de spec. WebdriverIO, somente no modo ao vivo: Mocha e Jasmine com uma capability no runner local. Veja [Reexecução Interativa de Testes](/docs/devtools/wdio/interactive-test-rerunning). |
| `recordOrder` | `boolean` | `false` | Registra a ordem em que cada página recebeu suas respostas de `fetch`/XHR, timers, animation frames e eventos de entrada, e onde cada comando de teste se encaixou nela (uma chamada extra à página por comando), mantida com um teste preservado e nos arquivos de rastreamento. A reprodução de rede então reproduz nessa ordem. O adaptador Python a recebe como `record_order`. [Registrando a ordem dos eventos da página](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) |

## Opções de mascaramento {#masking-options}

Aplicam-se tanto no modo ao vivo quanto no modo de rastreamento. Veja [Mascaramento de senhas](/docs/devtools/dashboard#password-masking) para saber o que é e o que não é coberto.

| Opção | Tipo / valores | Padrão | Observações |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | Substitui o valor dos campos de senha por `••••` na página reproduzida e oculta o que foi digitado neles e os valores dos cabeçalhos `Authorization`, `Proxy-Authorization`, `Cookie` e `Set-Cookie` das linhas de comando, da rede, do console e do rastreamento, tanto no modo ao vivo quanto no modo de rastreamento. `false` desativa ambos ([veja Mascaramento de senhas](/docs/devtools/dashboard#password-masking) e [Ocultação de segredos](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Também mascara o texto, o valor e os atributos com texto de cada elemento correspondido por esses seletores CSS, e tudo o que estiver dentro dele, na página reproduzida. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Valores substituídos por `••••` em tudo o que o painel e o rastreamento recebem, além das senhas digitadas que `maskInputs` oculta: linhas de comando, console, rede, DOM, fontes. `{ env: 'NAME' }` lê o valor dessa variável na inicialização; um valor com menos de 4 caracteres é ignorado com um aviso ([veja Ocultação de segredos](/docs/devtools/dashboard#secret-redaction)) |

## Opções do modo de rastreamento {#trace-mode-options}

Aplicam-se somente quando `mode: 'trace'`.

| Opção | Tipo / valores | Padrão | Detalhes |
|---|---|---|---|
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Arquivo único vs. um diretório descompactado. [Formato de saída](/docs/devtools/wdio/trace-mode#output-format--traceformat) |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Um rastreamento por sessão / arquivo de spec / teste. `'test'` é necessário para captura de tela/vídeo por teste e anexo inline no Allure. [Granularidade do rastreamento](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Quais rastreamentos manter. Combina com `traceGranularity: 'test'`. [Retenção](/docs/devtools/wdio/trace-mode#retention--tracepolicy) |
| `filmstrip` | `boolean` | `true` | Screencast denso e contínuo no rastreamento para uma navegação suave; `false` grava um quadro por ação. Reduzido na exportação a quadros com pelo menos 100 ms de intervalo, no máximo cerca de 600. Sem CDP, o gravador captura screenshots periodicamente, pulando um ciclo enquanto o driver está ocupado. [Filmstrip denso](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Armazena as folhas de estilo e fontes usadas pelas páginas, para que a reprodução não as carregue do site; as imagens sempre são carregadas do site. Limitado a 1 MiB por recurso e 8 MiB por arquivo. [Folhas de estilo e fontes](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Captura de tela por teste (requer `traceGranularity: 'test'`). Anexada inline ao Allure no WebdriverIO e no Selenium; apenas gerada no Nightwatch. [Captura de tela e vídeo por teste](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `video` | `'off' \| <tracePolicy value>` | `'off'` | Trecho de vídeo por teste (requer `traceGranularity: 'test'`; a codificação requer `ffmpeg` no `PATH`). Anexado inline ao Allure no WebdriverIO e no Selenium; apenas gerado no Nightwatch. [Captura de tela e vídeo por teste](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `emitArtifactsManifest` | `boolean` | `false` | Grava `devtools-artifacts-<sessionId>.json`. Ativado automaticamente quando um reporter Allure é detectado (opcional no Nightwatch). O modo de telemetria sempre o grava; no WebdriverIO, `otel` o força a ser ativado. [Manifesto de artefatos](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest) |
| `captureAssertions` | `boolean` | `true` | Captura `node:assert` (e matchers `expect` do framework, onde houver suporte) como ações do rastreamento. [Asserções](/docs/devtools/wdio/trace-mode#assertions--captureassertions) |

## Exclusivas do WebdriverIO {#webdriverio-only}

| Opção | Tipo / valores | Padrão | Observações |
|---|---|---|---|
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Modos de rastreamento e telemetria; ignorada com um aviso no modo ao vivo. Força a ativação do manifesto de artefatos. Envia os manifestos da execução ao OpenTelemetry no final da execução, por meio da dependência peer opcional `@wdio/opentelemetry`. `pushTimeoutMs` (padrão `30000`) limita a espera. [OpenTelemetry](/docs/devtools/opentelemetry) |

## Exclusivas do Selenium (JavaScript) {#selenium-only-javascript}

| Opção | Tipo / valores | Padrão | Observações |
|---|---|---|---|
| `openUi` | `boolean` | `true` | Abre a janela do painel automaticamente. Defina como `false` para CI. |
| `headless` | `boolean` | `false` | Executa o navegador de teste em modo headless (`--headless=old`). A janela do painel não é afetada. |
| `rerunCommand` | `string` | auto | Modelo de comando para a reexecução por teste; `{{testName}}` é substituído. Derivado do argv do runner quando omitido. |

## Exclusivas do Nightwatch {#nightwatch-only}

| Opção | Tipo / valores | Padrão | Observações |
|---|---|---|---|
| `bidi` | `boolean` | `false` | Ativa a captura via WebDriver BiDi (console + exceções JS + rede). Requer `webSocketUrl: true` nas capabilities. No WebdriverIO e no Selenium, o BiDi é anexado automaticamente. Veja [Nightwatch → Captura BiDi](/docs/devtools/nightwatch#bidi-capture-opt-in). |

## Diferenças por adaptador {#per-adapter-differences}

Alguns recursos de rastreamento ficam limitados em certos adaptadores — veja a [matriz de suporte entre frameworks](/docs/devtools/cross-framework) para o panorama completo. Os mais notáveis:

- **Retenção com reconhecimento de retentativas no Nightwatch** — somente `retain-on-failure` é confiável; os outros valores de `tracePolicy` são reduzidos a ele.
- **`describe/it` BDD no Nightwatch** — `traceGranularity: 'test'` é reduzido a um único trecho com escopo de sessão.
- **Anexo ao Allure no Nightwatch** — `screenshot`/`video` por teste são apenas gerados (arquivos + manifesto), não anexados inline.