---
id: trace-mode
title: Modo Trace
description: "Capture artefatos de trace em modo headless com o modo trace do DevTools e configure formato, granularidade, retenção, screenshots, vídeo e asserções."
---

Caminho de captura headless: nenhuma janela da UI do DevTools é aberta. Ao final da sessão, o adaptador grava os artefatos de trace em uma pasta `test-results/`. No WebdriverIO, ela fica sob o `outputDir` (ou `rootDir`). No Selenium e no Nightwatch, ela fica ao lado do arquivo de teste, com fallback para o diretório de configuração e depois para o diretório atual. Para as granularidades `session` / `spec`, o artefato é um `trace-<sessionId>.zip` (ou um diretório `trace-<sessionId>/`). Para a granularidade `test`, cada teste recebe sua própria subpasta (veja [Granularidade do trace](#trace-granularity--tracegranularity)). O artefato é portátil e inclui tudo o que é necessário para replay offline, comparação (diffing) por agentes de IA ou qualquer consumidor que prefira um arquivo a uma UI ao vivo.

O modo trace é **mutuamente exclusivo com o modo live**. Escolha um por sessão: pessoas depurando de forma interativa querem o live; agentes comparando execuções ou bots de CI coletando artefatos querem o trace.

## Habilitar {#enable}

```ts
// wdio.conf.ts
services: [
  [
    'devtools',
    {
      mode: 'trace',
      traceFormat: 'zip' // opcional; 'zip' (padrão) | 'ndjson-directory'
    }
  ]
]
```

O modo trace precisa do WebDriver BiDi (Chrome 114+, Firefox 130+), que o WebdriverIO habilita automaticamente.

Quando um worker termina, o serviço do WebdriverIO imprime o caminho de cada trace mantido, independentemente do `logLevel`:

```text
DevTools trace saved to /path/to/project/test-results/trace-<sessionId>.zip
```

Um trace descartado por uma [`tracePolicy`](#retention--tracepolicy) não é gravado nem impresso.

Para experimentar, execute o exemplo mocha em modo trace com `DEVTOOLS_MODE=trace pnpm demo:wdio:mocha`. Adicione `DEVTOOLS_TRACE_GRANULARITY=test DEVTOOLS_TRACE_POLICY=retain-on-failure` para retenção por teste. A configuração está em [`examples/wdio/mocha/wdio.conf.ts`](https://github.com/webdriverio/devtools/blob/main/examples/wdio/mocha/wdio.conf.ts).

Selenium e Nightwatch incluem o mesmo pipeline de trace. Veja as páginas dos respectivos adaptadores para a sintaxe de habilitação específica de cada framework: [Selenium](/docs/devtools/selenium#trace-mode) · [Nightwatch](/docs/devtools/nightwatch#trace-mode).

## O que há dentro do artefato {#whats-inside-the-artifact}

| Arquivo | Conteúdo |
|---|---|
| `trace.trace` | NDJSON com `context-options` + eventos de ação `before` / `after`; uma linha por registro. Também contém um evento `frame-snapshot` por ação, para visualizadores que renderizam uma página por ação. Essa página contém a screenshot da ação, que seu `resourceOverrides` mapeia para o arquivo em `resources/` em vez de armazenar a imagem uma segunda vez |
| `trace.network` | Entradas de rede no estilo HAR, uma por linha. Uma entrada lida do buffer de Resource Timing da página (sem BiDi, por exemplo Safari ou Appium) carrega `_source: "resource-timing"` e `_resourceType` |
| `trace.mutations` | Stream NDJSON de mutações do DOM por trás da viagem no tempo do DOM; omitido quando nada foi capturado |
| `transcript.md` | Resumo em Markdown legível por humanos/LLMs, com tempos, seletores e anotações de valores |
| `resources/page@<id>-<ts>.png` (ou `.jpeg`) | Screenshot tirada a cada ação voltada ao usuário, nomeada pelo seu formato de imagem real |
| `resources/page@<id>-<ts>-elements.json` | Lista plana de elementos interagíveis naquela ação |
| `resources/page@<id>-<ts>-snapshot.txt` | Snapshot da árvore de acessibilidade indentada por profundidade (amigável para IA) |
| `resources/<sha1>.png` (ou `.jpeg`) | Frames densos da filmstrip, endereçados por conteúdo e nomeados pelo seu formato de imagem real |
| `resources/src@<sha1>.txt` | Código-fonte do teste capturado para a aba Source |
| `resources/<sha1>` | Corpos de respostas de rede e as folhas de estilo e fontes usadas pelas páginas (veja [`traceResources`](#stylesheets-and-fonts-traceresources)), endereçados por conteúdo |
| `page-resources.ndjson` | Índice das folhas de estilo e fontes armazenadas, uma linha por URL; omitido quando nada foi armazenado |

### O que conta como uma "ação" {#what-counts-as-an-action}

Os comandos passam por uma allow-list antes de produzir entradas no trace. Exemplos que entram no trace:

- `url` / `get` → `Page.navigate`
- `click` → `Element.click`
- `setValue` / `sendKeys` → `Element.fill`
- `submit`, `clear`, `selectByVisibleText`, …

Alguns comandos são excluídos de propósito: a resolução de locators (`$`, `$$`, `findElement(s)`), o polling de `executeScript` do Selenium e o `clearValue` que o `setValue` dispara internamente. Eles não representam intenção voltada ao usuário e poluiriam a linha do tempo. Outros comandos aparecem no trace:

- esperas explícitas (`waitFor*`, `waitUntil`, `waitForElement*` do Nightwatch, `driver.wait` do Selenium, `WebDriverWait` do Python; veja [Esperas](#waits));
- leituras de elementos (`getText`, `isDisplayed`, …);
- leituras da página, como `getTitle`;
- `execute`.

A allow-list é o `ACTION_MAP` em [`packages/shared/src/trace-actions.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/trace-actions.ts).

### Quais ações capturam a página {#which-actions-capture-the-page}

Uma linha de ação no modo trace carrega uma captura da página: uma screenshot, a árvore de acessibilidade e a lista de elementos, além do código-fonte da página em um app nativo. Cada captura custa leituras da página através do driver. Por isso, todo adaptador só captura em comandos que podem alterar a página.

Leituras e esperas (`getText`, `isDisplayed`, `waitForDisplayed`, …) e asserções não fazem captura. Suas linhas ainda aparecem no trace e mostram a captura do último comando que fez uma. O primeiro comando rastreado de cada teste é capturado mesmo quando é uma leitura, para que um teste que começa lendo tenha um frame para exibir. Na interface `describe`/`it` do Nightwatch, isso vale para o primeiro comando de cada módulo.

Selenium, Nightwatch e Python capturam todos os outros comandos, incluindo os que podem navegar sem estar na allow-list (`executeScript`, `actions`, `submitForm` do Nightwatch). Eles também fazem mais uma captura ao final do teste quando há leituras depois da última captura. Assim, leituras feitas após um clique que navega mostram a página para a qual o clique levou.

### Esperas {#waits}

Uma espera escrita pelo teste é uma única linha, nomeada conforme o que ela aguardou:

- `Element.waitForExist` com o seletor, para uma espera em um locator de elemento;
- `Element.waitForDisplayed`, para uma espera na visibilidade de um elemento;
- `Browser.waitForFunction`, para uma espera em qualquer outra condição.

A linha aparece assim que a espera começa e é atualizada quando ela termina. Dessa forma, o dashboard ao vivo mostra uma espera longa como em execução, em vez de listá-la só depois que termina. Uma espera que atinge o timeout é uma linha com falha que carrega o timeout, na lista de Actions, na aba Errors e no trace.

Os comandos emitidos pela condição da espera ficam aninhados sob a linha dela, com uma linha por chamada distinta em vez de uma por poll. Isso vale tanto no dashboard ao vivo quanto no trace player. Eles ficam recolhidos por padrão e se abrem sozinhos quando a espera falhou ou contém a linha selecionada. A seta ao lado de uma espera é um botão próprio, então o teclado chega até ela (`Enter` ou `Space` expande ou recolhe), enquanto `Enter` na linha continua selecionando a espera. Uma espera iniciada dentro da condição de outra espera fica aninhada sob essa espera.

Considere um comando sob uma espera que falhou antes de a espera passar, como um `getText` em um elemento que aparece um instante depois. Ele é um poll que a espera retentou até superar, não uma falha. Por isso, aparece neutro com o erro em um tooltip, não abre a espera e fica de fora da aba Errors, das falhas copiadas e dos erros do trace. Sob uma espera que atingiu o timeout, os mesmos comandos mantêm seus erros, já que o último poll é o que explica o timeout.

O que cada adaptador mostra:

| Adaptador | Esperas | Aninhado sob a espera |
|---|---|---|
| WebdriverIO | `waitUntil` e a família `waitFor*` | Os comandos emitidos por uma condição de `waitUntil` e os polls de uma espera de elemento (como `isExisting`). |
| Nightwatch | `waitUntil` e a família `waitForElement*` | Os comandos emitidos por uma condição de `waitUntil`. Uma linha `waitForElement*` não tem filhos: o Nightwatch faz o polling do elemento pelo seu próprio transporte, que o plugin não enxerga. |
| Selenium (JavaScript) | `driver.wait(...)`. `until.elementLocated` vira `waitForElementLocated` (`Element.waitForExist`) com seu locator, `until.elementIsVisible` vira `waitForElementVisible` (`Element.waitForDisplayed`), e qualquer outra condição vira `wait` (`Browser.waitForFunction`), rotulada com a descrição da condição. | Os comandos emitidos pela condição. Os polls de `findElement(s)` de uma espera de elemento ficam aninhados no dashboard ao vivo, mas ficam de fora do trace, como toda busca de locator. |
| Selenium (Python) | `WebDriverWait(...).until(...)` e `until_not(...)`. `EC.presence_of_element_located` vira `waitForElementLocated` (`Element.waitForExist`), `EC.visibility_of_element_located` vira `waitForElementVisible` (`Element.waitForDisplayed`), e qualquer outra condição, incluindo todo `until_not`, vira `wait` (`Browser.waitForFunction`), rotulada com a condição (uma condição de `expected_conditions` pelo nome e pelos argumentos). | Igual ao JavaScript. |

## Formato de saída — `traceFormat` {#output-format--traceformat}

```ts
{
  mode: 'trace',
  traceFormat: 'zip' | 'ndjson-directory'  // padrão: 'zip'
}
```

- **`zip`** (padrão): arquivo único em `test-results/trace-<sessionId>.zip`.
- **`ndjson-directory`**: os mesmos arquivos descompactados em `test-results/trace-<sessionId>/`. Poupa uma etapa de descompactação para consumidores scriptados ou agênticos que querem fazer grep / stream do NDJSON diretamente.

O `zip` abre no [player `show-trace`](/docs/devtools/trace-player) oficial ou no [player hospedado](/docs/devtools/trace-player#hosted-player) em trace.webdriver.io. Um trace `ndjson-directory` abre em outros visualizadores de trace compatíveis; para abri-lo no `show-trace`, compacte-o primeiro.

## Granularidade do trace — `traceGranularity` {#trace-granularity--tracegranularity}

Quantos artefatos de trace uma execução produz:

```ts
{
  mode: 'trace',
  traceGranularity: 'session' | 'spec' | 'test' // padrão: 'session'
}
```

| Valor | Saída |
|---|---|
| `session` (padrão) | Um trace por worker/sessão: `test-results/trace-<sessionId>.zip`. |
| `spec` | Um trace por arquivo de spec, em `test-results/trace-<spec>-<hash>-<sessionId8>.zip`. Menor e mais fácil de navegar. |
| `test` | Um trace **por teste**, cada um em sua própria pasta: `test-results/<spec>-<title>-<browser>[-retry<N>]/trace.zip`. |

Na granularidade `test`, o nome da pasta é formado por:

- o nome base do spec;
- um slug do título do teste;
- o navegador;
- um sufixo `-retry<N>` nas tentativas repetidas.

Por exemplo, `test-results/login_e2e-logs-in-chrome/trace.zip`, com uma primeira nova tentativa em `test-results/login_e2e-logs-in-chrome-retry1/trace.zip`. Traces por teste são os mais navegáveis e funcionam melhor com uma política de retenção, para que apenas os traces que interessam sejam gravados.

Abra a execução inteira de uma vez com `npx show-trace test-results/`. O player lista cada teste com seu resultado, com as falhas primeiro (veja [Abrindo uma execução inteira](/docs/devtools/trace-player#opening-a-whole-run)).

## Retenção — `tracePolicy` {#retention--tracepolicy}

Por padrão, todo trace é mantido (`'on'`). Para manter apenas os interessantes, ideal com `traceGranularity: 'test'`:

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure' // padrão: 'on'
}
```

| Política | Mantém o trace quando… |
|---|---|
| `'on'` (padrão) | Sempre: todo trace é gravado. |
| `'retain-on-failure'` | A tentativa **final** do teste falhou. Uma sequência de retry falha-depois-passa termina como `passed`, então o trace *não* é mantido. Assim você não retém em excesso um teste flaky que acabou ficando verde. |
| `'retain-on-first-failure'` | A **tentativa 0** falhou, independentemente de uma nova tentativa posterior ter passado. |
| `'on-first-retry'` | O teste foi repetido pelo menos uma vez (existe uma tentativa 1). |
| `'on-all-retries'` | Existe qualquer tentativa repetida (tentativa ≥ 1). |
| `'retain-on-failure-and-retries'` | A tentativa final falhou **ou** o teste foi repetido. |

Um trecho não retido é descartado e nunca gravado em disco. As políticas sensíveis a retries se baseiam em um **registro de resultados** por tentativa, que o adaptador mantém por id de teste estável entre retries. Assim, `retain-on-failure` e `retain-on-first-failure` avaliam a tentativa correta.

Quando um runner não expõe informações de retry por tentativa, toda política exceto `retain-on-failure` é rebaixada para `retain-on-failure`. Uma execução sem resultados observados (por exemplo, um script standalone simples) falha de forma **aberta**: ela mantém o trace em vez de arriscar descartar um de que você precisa.

> A retenção sensível a retries é verificada de ponta a ponta para **WebdriverIO** (mocha / cucumber) e **Selenium** (mocha). No **Nightwatch**, `retain-on-failure` funciona, mas as outras políticas sensíveis a retries são rebaixadas para ela, porque o `--retries` do Nightwatch reexecuta um testcase internamente sem disparar novamente os hooks por teste. O `specFileRetries` entre processos do WDIO também fica fora do registro (que é por worker). Veja a [página do adaptador Nightwatch](/docs/devtools/nightwatch#trace-mode) para os detalhes.

## Filmstrip densa — `filmstrip` {#dense-filmstrip--filmstrip}

**Por padrão**, o trace grava um screencast **denso e contínuo**, para que o player reproduza com fluidez em vez de pular de frame em frame. Os frames densos ficam ao lado dos frames por ação (que carregam os snapshots do DOM). Defina `filmstrip: false` para gravar apenas um frame por ação, o que gera um trace menor e sem gravador contínuo:

```ts
{
  mode: 'trace',
  filmstrip: false // desativar — um frame por ação (o padrão é true)
}
```

- Os frames densos são adicionados **ao lado** dos frames por ação (que carregam os snapshots do DOM), então nenhum dado do DOM é perdido. Quando há frames densos, eles substituem a filmstrip esparsa por ação na navegação pela linha do tempo.
- Os frames são reduzidos na exportação (≥100 ms de distância) e endereçados por conteúdo. Com isso, frames idênticos (como durante uma espera estática) se reduzem a um único recurso. O buffer da sessão ao vivo é limitado por `screencast.maxBufferFrames` (padrão 2000).
- A gravação usa o gravador de screencast: push via CDP no Chrome/Chromium e polling de screenshots nos demais. Em navegadores que não são Chrome, o polling emite muitos comandos `takeScreenshot`. Combine com a opção de silenciar steps do seu reporter (veja [Integração com Allure](/docs/devtools/allure)).
- O gravador por polling pula um ciclo enquanto um comando ou uma captura por ação ocupa o driver, para que seus polls não fiquem na fila à frente do teste. Quando o frame mais recente tem três intervalos de idade, ele faz o polling mesmo assim. O maior intervalo fica em torno de três intervalos mais uma screenshot, mas o polling nunca acontece durante um clique, uma digitação ou uma captura. A screenshot de cada captura por ação é mantida como frame.
- O adaptador Python não tem gravador por polling. Sem um screencast por push (app nativo, Safari, Firefox), sua filmstrip é montada a partir de:
  - as screenshots dos comandos capturados;
  - um frame para cada comando emitido por um `WebDriverWait` que retorna;
  - um frame para qualquer outra leitura, no máximo a cada 200 ms;
  - a captura de fim de teste, como último frame.

`filmstrip` está disponível nos três adaptadores (WebdriverIO / Selenium / Nightwatch).

## Folhas de estilo e fontes: `traceResources` {#stylesheets-and-fonts-traceresources}

Por padrão, um trace armazena as folhas de estilo e fontes que suas páginas usaram. O player reproduz a página com esses arquivos a partir do arquivo compactado, em vez de carregá-los do site em teste. Por isso, uma página reproduzida é renderizada da mesma forma depois que o site muda, e também para quem não consegue acessar o site. As imagens continuam sendo carregadas do site.

```ts
{
  mode: 'trace',
  traceResources: 'none' // 'styles' (padrão) | 'none'
}
```

- **`'styles'`** (padrão) armazena as folhas de estilo e fontes referenciadas pelas páginas de cada arquivo compactado, cada uma uma única vez por hash de conteúdo. O limite é de 1 MiB por recurso e 8 MiB por arquivo compactado. Um recurso acima de um limite é reproduzido a partir do site.
- **`'none'`** não armazena nada, e a página reproduzida carrega suas folhas de estilo e fontes do site durante a execução.

O coletor da página relê cada recurso do cache HTTP do navegador. Recursos de outras origens só são relidos quando o site permite CORS; uma folha de estilo de mesma origem que não pode ser relida usa como fallback suas regras já interpretadas. O trace deixa essas leituras de fora das suas linhas de rede. O modo live não relê nada.

O adaptador Python também armazena esses recursos. Para desativar, use qualquer uma destas opções:

- `--devtools-trace-resources none`;
- a chave ini `devtools_trace_resources = none`;
- `DEVTOOLS_TRACE_RESOURCES=none`;
- `enable(trace_resources="none")`.

O adaptador precisa de um backend pelo menos tão novo quanto a versão fixada do adaptador; um backend mais antigo não armazena nada.

O que não é coberto:

- Imagens, mídia e folhas de estilo ou fontes de hosts de rastreamento sempre são reproduzidas a partir do site. O mesmo vale para qualquer coisa acima dos limites de tamanho e para folhas de estilo de outra origem cujo servidor não envia headers CORS.
- As leituras do coletor acontecem na página em teste, então a página pode vê-las. Elas aparecem no `PerformanceObserver` e no buffer de Resource Timing da própria página, então um script de monitoramento de usuário real pode reportá-las. Um service worker também as responde como qualquer outro fetch.
- Uma leitura de outra origem recusada pelo servidor por CORS faz o navegador registrar um erro de CORS no console da página, e o trace grava esse erro.
- Uma linha de rede só é descartada quando é certamente uma leitura. Uma linha sem o horário de início do próprio navegador, ou que o navegador marcou como carregamento de folha de estilo ou fonte, permanece. Por isso, uma leitura pode ocasionalmente aparecer como uma segunda linha.
- Um app nativo não tem documento, então nada é armazenado.

## Screenshot e vídeo por teste — `screenshot` / `video` {#per-test-screenshot--video--screenshot--video}

Com `traceGranularity: 'test'`, cada teste também pode produzir uma screenshot independente e/ou um trecho de vídeo por teste, seguindo a ergonomia conhecida de screenshot/vídeo em caso de falha:

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  screenshot: 'only-on-failure', // 'off' (padrão) | 'on' | 'only-on-failure'
  video: 'retain-on-failure'     // 'off' (padrão) | qualquer valor de tracePolicy
}
```

| Opção | Valores | Comportamento |
|---|---|---|
| `screenshot` | `'off'` (padrão) · `'on'` · `'only-on-failure'` | `'on'` captura após cada teste; `'only-on-failure'` apenas após um teste com falha. PNG. |
| `video` | `'off'` (padrão) · qualquer valor de `tracePolicy` | Grava o screencast continuamente e mantém o trecho de cada teste com a mesma semântica de retenção de `tracePolicy`. WebM; a codificação precisa de `ffmpeg` no `PATH`. Definir um valor diferente de `off` inicia o gravador por conta própria; você não precisa também de `filmstrip` ou `screencast.enabled`. |

Ambos só funcionam no modo trace + `traceGranularity: 'test'` (o escopo por teste ao qual se vinculam). Em granularidades mais amplas, não fazem nada.

- **WebdriverIO**: `screenshot` / `video` são opções do serviço e são anexadas inline ao Allure quando `@wdio/allure-reporter` está presente.
- **Selenium**: as mesmas opções no seu `DevToolsOptions`. São anexadas inline ao Allure via `allure-js-commons` quando um adaptador de runner do Allure está ativo.
- **Nightwatch**: **apenas produção**. Os arquivos são gravados no diretório de saída do trace (e listados no manifesto), mas não são anexados inline ao Allure, porque o Nightwatch não tem API de anexo do Allure ao vivo. Veja [Limitações do Modo Trace](/docs/devtools/limitations).

> `screencast.enabled` é a gravação contínua `.webm` separada do **modo live** e é ignorada no modo trace. No modo trace, use `filmstrip` (frames densos no trace) ou `video` por teste. Os campos de ajuste do screencast (`quality`, `maxWidth`, `pollIntervalMs`, …) continuam valendo para o gravador que estiver em execução.

## Manifesto de artefatos — `emitArtifactsManifest` {#artifacts-manifest--emitartifactsmanifest}

Grava um `devtools-artifacts-<sessionId>.json` ao lado do trace. É um índice genérico que reporters e CI consomem para descobrir os artefatos produzidos (todo trace / screenshot / vídeo, além do estado de cada teste):

```ts
{
  mode: 'trace',
  emitArtifactsManifest: true // padrão: desativado; ativado automaticamente quando o Allure é detectado
}
```

- **Desativado por padrão.** É **ativado automaticamente** quando um reporter do Allure é detectado: o `@wdio/allure-reporter` do WebdriverIO na configuração, ou um runtime `allure-js-commons` do Selenium ativo.
- **No Nightwatch, é opt-in**: não há sinal do Allure ao vivo para detectar automaticamente (`nightwatch-allure` é post-hoc), então ele nunca é ativado sozinho. Defina-o explicitamente se quiser o manifesto.

Detalhes do manifesto:

- Usa a versão de formato 2 (`manifestVersion: 2`).
- Os caminhos dos artefatos são relativos ao diretório do manifesto, então o diretório pode ser movido. Um caminho em outra unidade do Windows permanece absoluto.
- A tentativa que decidiu um teste carrega `final: true`.
- Um `specFile` dentro do diretório de trabalho da execução é armazenado relativo a ele. Um fora dele fica como o adaptador o reportou, então ainda pode ser absoluto.
- Sem um `TRACEPARENT`, todas as tentativas de um teste compartilham um trace id derivado de `DEVTOOLS_RUN_ID` e do uid do teste.

Referência por campo: [`artifacts-manifest.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/artifacts-manifest.ts).

## Asserções — `captureAssertions` {#assertions--captureassertions}

As asserções aparecem como linhas de ação de primeira classe no trace (ativado por padrão; defina `captureAssertions: false` para desativar):

- **`node:assert`**: capturado nos três adaptadores JavaScript como linhas `assert.<method>`. O adaptador Python captura da mesma forma a instrução `assert` do próprio Python; veja a aba Python de [Selenium → Asserções](/docs/devtools/selenium#assertions).
- **`expect` do WebdriverIO**:
  - Matchers `expect(...)` que passam *e* que falham (`expect($el).toHaveText(...)`, `toBeExisting()`, …) aparecem como linhas `expect.<matcher>`. Essas linhas carregam o valor esperado, a localização no código-fonte do elemento e um snapshot. Os comandos internos de polling do matcher são suprimidos, então apenas a asserção aparece.
  - Um `expect` sobre um valor simples (`expect(text).toContain('x')`) executa o matcher empacotado do Jest, que não dispara nenhum dos hooks de asserção do WebdriverIO. Mesmo assim, ele vira uma linha `expect.<matcher>`, passando ou falhando, posicionada na chamada do `expect`. Se falhar, a linha carrega a mensagem do matcher.
  - Isso cobre o `expect` global e `import { expect } from '@wdio/globals'`. Um `expect` em uma condição de `waitUntil` fica aninhado sob a linha da espera, como uma única linha que cada poll substitui.
  - Um matcher de elemento ou navegador que recebe suas próprias opções, como `toHaveText('x', { wait: 0 })`, também não dispara nenhum hook no expect-webdriverio até a versão 8.1.0. Ainda assim, ele é incorporado à leitura que fez, como uma única linha `expect.<matcher>`.
- **`browser.assert.*` / `browser.verify.*` do Nightwatch**: as asserções nativas aparecem como linhas `assert.<m>` / `verify.<m>`.

Asserções que passam são exibidas em verde; as que falham aparecem em vermelho com a mensagem de erro.

Uma linha de asserção nomeia o elemento a que se refere, então selecioná-la destaca esse elemento com uma caixa no snapshot. Uma chamada `node:assert` (ou um `assert` do Python) recebe valores em vez de elementos, então seu elemento vem de onde o valor verificado foi lido:

- `assert.equal(await heading.getText(), 'Secure Area')` nomeia o seletor de `heading`, assim como um valor vindo de qualquer outra leitura de elemento, incluindo `getHTML` e `getComputedRole`.
- Só conta uma leitura feita anteriormente no mesmo teste (ou cenário do Cucumber).
- Um valor lido da própria página, e não de um elemento, como o título ou a URL, não nomeia nenhum elemento, mesmo quando o texto de algum elemento é igual. Por exemplo, `assert.notEqual(await browser.getTitle(), 'Secure Area')` não destaca nada.

O `browser.getTitle()` do WebdriverIO é uma linha `Page.getTitle` própria, e `expect(browser).toHaveTitle(...)` é incorporado a essa leitura como uma única linha `expect.toHaveTitle`.

## Medindo o custo de captura {#measuring-capture-cost}

Uma execução em modo trace é mais lenta que uma em modo live. Para cada ação capturada, o adaptador lê a página através do driver: url, título, árvore de acessibilidade, lista de elementos e uma screenshot.

Um app nativo não tem nenhuma dessas leituras de página. Sua captura é uma screenshot mais o código-fonte da página, a partir do qual a lista de elementos e a árvore de acessibilidade são construídas. O código-fonte da página é a metade cara (cerca de metade de uma captura Android e a maior parte de uma iOS).

Defina `DEVTOOLS_CAPTURE_TIMING=1` em uma execução em modo trace para ver para onde vai esse tempo:

```sh
DEVTOOLS_CAPTURE_TIMING=1 npx wdio run wdio.conf.ts
```

Quando o trace é gravado, a execução imprime no stderr uma tabela com a contagem, o total, a mediana, o p95 e o máximo de cada leitura, além de quanto do tempo total da execução foi gasto capturando. Ela também anexa os registros brutos, uma linha por captura, a `capture-timing-<pid>.ndjson` ao lado do trace (um arquivo por processo worker).

Cada registro nomeia o comando e o que disparou a captura:

- `action`: um comando do usuário;
- `wait-poll`: um comando emitido por uma espera;
- `matcher-poll`: uma captura feita enquanto um matcher `expect` do WebdriverIO fazia polling;
- `final`: a captura do WebdriverIO do resultado da última ação.

Detalhes por adaptador:

- Os adaptadores JavaScript emitem todas as leituras de uma captura de uma vez, e o driver as atende em ordem. Por isso, o tempo de uma leitura, da emissão até a conclusão, inclui a espera atrás das leituras anteriores. As colunas `svc` subtraem essa espera e mostram o custo próprio da leitura. `process` é a etapa em processo que transforma as leituras em um snapshot, e `capture` é a captura inteira.
- Sem screencast CDP (Safari, Appium), o gravador da [`filmstrip`](#dense-filmstrip--filmstrip) faz polling de uma screenshot a cada 200 ms, compartilhando o driver com as capturas. Uma última linha `filmstrip recorder:` informa:
  - quantas screenshots ele tirou e o tempo delas da emissão até a conclusão;
  - os ciclos que ele deixou passar e o motivo: `driver busy` (um comando ou uma captura ocupava o driver), `fresh frame` (a screenshot de uma captura, tirada menos de um intervalo antes, já é o frame) ou `shot in flight` (sua screenshot anterior ainda não havia respondido);
  - quantas screenshots de captura por ação ele manteve como frames.

  O modo push via CDP não tira screenshots e não imprime essa linha.
- O adaptador Python lê uma coisa de cada vez e mede o tempo da screenshot e das duas leituras de página, no mesmo formato de registro. Ele mede apenas os comandos que fazem captura. Em um app nativo, ele lê a screenshot e o código-fonte da página. Um frame exclusivo da filmstrip não é medido.

A variável apenas mede: nada é capturado de forma diferente, e, sem ela definida, nada é medido nem gravado. Ela funciona da mesma forma em todos os adaptadores.

## Testes mobile {#mobile-testing}

Sessões Appium são capturadas nos modos live e trace. O critério de distinção é o **nome do navegador** nas capabilities, não o dispositivo:

- **Web mobile** (Chrome no Android, Safari no iOS): o mesmo pipeline de snapshot baseado em DOM do desktop.
- **App nativo** (sem `browserName`): os scripts de DOM injetados na página são desativados; a árvore XML do Appium alimenta o serializador de snapshot.
- **App híbrido**: apenas o WebdriverIO acompanha a sessão até a webview; os outros adaptadores decidem a partir das capabilities de inicialização.

O `context-options` do trace registra a plataforma, o modelo e a versão do SO para que o visualizador rotule os frames corretamente. Execute os exemplos com `pnpm demo:wdio:mobile` (também `:selenium:mobile`, `:nightwatch:mobile`, `:python:mobile`). Veja **[Testes Mobile](/docs/devtools/mobile)** para a referência completa.

## Visualizando o artefato {#viewing-the-artifact}

Abra um trace no **[Trace Player](/docs/devtools/trace-player)** oficial, a UI do WebdriverIO DevTools em um modo de player dedicado e somente leitura:

```sh
show-trace trace-<sessionId>.zip          # bin no PATH após a instalação
npx show-trace trace-<sessionId>.zip      # ou via npx
npx show-trace test-results/              # todos os zips em uma pasta, listados por teste
```

O player oferece:

- viagem no tempo do DOM;
- a aba A11y e o overlay de seleção de locator;
- a aba Transcript com Copy-for-LLM;
- as abas Errors / Console / Network / Source;
- uma linha do tempo navegável.

O mesmo `.zip` portátil também abre em outros visualizadores de trace standalone e no visualizador embutido de um relatório Allure. Veja a página do **[Trace Player](/docs/devtools/trace-player)** para o passo a passo completo, os recursos e os atalhos de teclado.

Para abrir um trace sem instalar nada, ou para compartilhar um link para ele, use o [player hospedado](/docs/devtools/trace-player#hosted-player) em [trace.webdriver.io](https://trace.webdriver.io). Ele:

- processa o zip na aba do seu navegador e não faz upload de nada;
- abre um zip a partir de uma URL com `?trace=<url>`;
- aceita um [link](/docs/devtools/trace-player#links) que pode indicar a ação e a aba a abrir.

## Locators na aba A11y {#locators-in-the-a11y-tab}

O bin `show-trace` incluído em cada adaptador abre o mesmo arquivo no player do DevTools, que também expõe uma **aba A11y**. Ela mostra a árvore de acessibilidade capturada por ação, e clicar em uma linha copia o locator daquele elemento.

Esses locators são escritos no dialeto do runner que fez a gravação, então podem ser colados diretamente no framework que produziu o trace:

- Um elemento identificado apenas pelo texto é `a*=Logout` no WebdriverIO.
- No Selenium, o mesmo elemento é `//a[contains(., "Logout")]`, com a legenda da chamada que o resolve, `By.xpath()`.
- O Nightwatch prefere um locator CSS nativo como `button[type="submit"]`, porque é o único runner que lê uma string de seletor simples sob uma estratégia CSS padrão. Ele recorre ao XPath (com a legenda `useXpath()` / `locateStrategy: 'xpath'`) apenas quando não existe um locator CSS único.

Todos os outros locators são CSS portátil.

Para consumo por LLMs / agentes, leia o `transcript.md` diretamente: é uma renderização compacta em Markdown das ações, com seletores e valores.

## Saiba mais {#learn-more}

- **[Trace Player](/docs/devtools/trace-player)**: o passo a passo completo do player `show-trace`, recursos e atalhos de teclado.
- **[Integração com Allure](/docs/devtools/allure)**: como os artefatos de trace / screenshot / vídeo são anexados a um relatório Allure.
- **[Suporte Cross-Framework](/docs/devtools/cross-framework)**: a matriz de capacidades por adaptador (WebdriverIO / Selenium / Nightwatch).
- **[Limitações do Modo Trace](/docs/devtools/limitations)**: o que o modo trace ignora e as lacunas conhecidas por adaptador.
- **[Referência de Configuração](/docs/devtools/reference)**: todas as opções em um só lugar.