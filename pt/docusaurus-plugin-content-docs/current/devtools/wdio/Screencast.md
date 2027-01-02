---
id: screencast
title: Screencast da Sessão
description: "Grave sessões do navegador como vídeos .webm com o screencast do DevTools, configure as opções de captura e encontre os arquivos de saída."
---

Grava sessões do navegador como vídeos `.webm`. Os vídeos são exibidos na interface do DevTools junto com as visualizações de snapshot e de mutações do DOM.

Disponível em todos os três adaptadores - **WebdriverIO**, **[Selenium WebDriver](/docs/devtools/selenium)** e **[Nightwatch.js](/docs/devtools/nightwatch#screencast)**. O modo de captura difere de acordo com o framework (CDP push quando possível, polling nos demais casos - veja [Suporte a Navegadores](#browser-support) abaixo).

## Demonstração {#demo}

![Screencast Demo](/img/devtools/screencast.gif)

## Configuração Inicial {#setup}

A codificação do screencast requer o binário **ffmpeg** no `PATH`. O wrapper `fluent-ffmpeg` é instalado junto com o adaptador, então não há mais nada a adicionar:

```sh
# Install ffmpeg - https://ffmpeg.org/download.html
brew install ffmpeg        # macOS
sudo apt install ffmpeg    # Ubuntu/Debian
```

Sem o ffmpeg, o gravador ainda é executado, mas a etapa de codificação registra um aviso e nenhum arquivo é gerado.

## Configuração {#configuration}

```ts
services: [
  [
    'devtools',
    {
      screencast: {
        enabled: true,
        captureFormat: 'jpeg',
        quality: 70,
        maxWidth: 1280,
        maxHeight: 720,
      }
    }
  ]
]
```

## Opções {#options}

| Opção | Tipo | Padrão | Descrição |
|---|---|---|---|
| `enabled` | `boolean` | `false` | Ativa a gravação da sessão |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | Formato de imagem dos frames. **Somente Chrome/Chromium** - controla o formato que o Chrome envia via CDP. Ignorado no modo polling (Firefox, Safari), onde as capturas de tela são sempre PNG. Não afeta o contêiner do vídeo de saída, que é sempre `.webm` |
| `quality` | `number` | `70` | Qualidade de compressão JPEG de 0 a 100. Aplica-se apenas no modo CDP do Chrome/Chromium com `captureFormat: 'jpeg'` |
| `maxWidth` | `number` | `1280` | Largura máxima do frame em pixels. **Somente Chrome/Chromium** - o Chrome redimensiona os frames antes de enviá-los via CDP. Ignorado no modo polling |
| `maxHeight` | `number` | `720` | Altura máxima do frame em pixels. **Somente Chrome/Chromium** - igual ao anterior |
| `pollIntervalMs` | `number` | `200` | Intervalo entre capturas de tela em milissegundos para navegadores que não são Chrome (modo polling). Menor = vídeo mais fluido, porém mais round-trips do WebDriver durante a execução dos testes |
| `maxBufferFrames` | `number` | `2000` | Limite de frames mantidos em memória. Ao ultrapassá-lo, o buffer é reduzido no próprio local, mantendo o primeiro e o último frame |

## Suporte a Navegadores {#browser-support}

A gravação funciona em todos os principais navegadores usando seleção automática de modo:

| Navegador | Modo | Observações |
|---|---|---|
| Chrome / Chromium / Edge | **CDP push** | O Chrome envia frames pelo DevTools Protocol. Eficiente - sem impacto no tempo dos comandos de teste |
| Firefox / Safari / outros | **BiDi polling** | Recorre a chamadas de `browser.takeScreenshot()` em intervalos de `pollIntervalMs`. Funciona onde quer que capturas de tela do WebDriver sejam suportadas; adiciona uma pequena sobrecarga proporcional ao intervalo |

Nenhuma alteração de configuração é necessária para alternar entre os modos - o serviço detecta automaticamente as capacidades do navegador e registra no log qual modo está ativo.

## Comportamento {#behaviour}

- A gravação começa quando a sessão do navegador é aberta e para quando ela é fechada.
- Frames em branco iniciais (capturados antes da primeira navegação para uma URL) são removidos automaticamente, para que os vídeos comecem na primeira ação significativa da página.
- Se `browser.reloadSession()` for chamado durante a execução, o serviço finaliza a gravação atual e inicia uma nova para a nova sessão. Cada sessão gera seu próprio arquivo `.webm`.
- Quando existem várias gravações, a interface do DevTools mostra um menu suspenso **Recording N** para alternar entre elas.

### Onde os arquivos de saída são salvos {#where-output-files-land}

Todos os adaptadores gravam em uma pasta `test-results/`; o diretório base onde ela fica varia, pois os adaptadores compartilham um mesmo resolvedor, mas fornecem entradas diferentes a ele:

| Adaptador | Local de saída |
|---|---|
| **WebdriverIO** | `<outputDir>/test-results/` se `outputDir` estiver definido explicitamente em `wdio.conf.ts`; caso contrário, `<rootDir>/test-results/` (`rootDir` é o diretório que contém a configuração). Evite definir `outputDir` apenas para controlar os caminhos dos vídeos - o WDIO também redireciona os logs dos workers para lá. |
| **Selenium** | `test-results/` no diretório do arquivo de teste que acabou de ser executado, recorrendo a `process.cwd()` como alternativa. |
| **Nightwatch** | `test-results/` no diretório do arquivo de teste, recorrendo ao diretório que contém `nightwatch.conf.*` e, em seguida, a `process.cwd()`. |

Diretórios dentro de `node_modules/` são ignorados no caminho do Selenium/Nightwatch, para que workspaces com links simbólicos não despejem vídeos em uma pasta de dependência, e um diretório sem permissão de escrita é ignorado em favor do próximo candidato.

## Arquivos de Saída {#output-files}

O modo live transmite os dados capturados para o painel via WebSocket e **não grava nenhum arquivo de trace em disco** — para um artefato portátil, use o [modo trace](/docs/devtools/wdio/trace-mode) (`trace.zip`). O único arquivo que o modo live grava é o vídeo do screencast, e somente quando `screencast.enabled: true`. Os nomes dos arquivos são específicos de cada adaptador (o nome do framework aparece no prefixo):

| Adaptador | Vídeo do screencast |
|---|---|
| WebdriverIO | `wdio-video-{sessionId}.webm` |
| Selenium | `selenium-video-{sessionId}.webm` |
| Nightwatch | `nightwatch-video-{sessionId}.webm` |