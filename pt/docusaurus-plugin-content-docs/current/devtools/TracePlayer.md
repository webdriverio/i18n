---
id: trace-player
title: Player de Trace
description: "Abra artefatos do modo trace no player show-trace ou no player hospedado em trace.webdriver.io para reprodução e revisão, crie links para eles ou carregue-os em outros visualizadores de trace."
---

O player `show-trace` abre qualquer trace produzido no [Modo Trace](/docs/devtools/wdio/trace-mode) na própria interface do WebdriverIO DevTools — um modo **player** dedicado e somente leitura para reprodução offline, revisão e comparação por agentes de IA.

O mesmo player também roda como página web em [trace.webdriver.io](https://trace.webdriver.io), sem nada para instalar; veja [Player hospedado](#hosted-player).

## Demonstração {#demo}

![Trace Player Demo](/img/devtools/trace-player.gif)

## `show-trace` — o player oficial {#show-trace--the-first-party-player}

Abra um trace na interface do DevTools:

```sh
show-trace trace-<sessionId>.zip          # bin on PATH after install
npx show-trace trace-<sessionId>.zip      # or via npx
pnpm show-trace trace-<sessionId>.zip     # from the devtools monorepo
npx show-trace test-results/              # a folder of per-test zips opens as a list of tests
```

O bin `show-trace` é distribuído com cada adaptador (`@wdio/devtools-service`, `@wdio/nightwatch-devtools`, `@wdio/selenium-devtools`), portanto está disponível em qualquer projeto que instale um deles, sem dependência extra. Ele também é um bin do próprio `@wdio/devtools-backend`, então um projeto sem um adaptador JavaScript (por exemplo, um projeto Python) pode executar `npx -p @wdio/devtools-backend show-trace <trace.zip>`. Ele inicia a mesma interface do DevTools em um modo **player** dedicado e a abre no seu navegador:

- **Lista de ações** (esquerda) — os comandos capturados, com uma aba **Metadata** ao lado. Uma espera é uma única linha com os comandos emitidos por sua condição aninhados abaixo dela, recolhidos a menos que a espera tenha falhado ou contenha a linha selecionada; veja [Esperas](/docs/devtools/wdio/trace-mode#waits).
- **Painel do navegador** (centro) — a página reconstruída para a ação selecionada (veja [Viagem no tempo do DOM](#trace-player-features) abaixo). Quando o trace contém um filmstrip/vídeo, um botão **Snapshot / Screencast** alterna para o vídeo gravado.
- **Faixa da linha do tempo** (topo) — um filmstrip de miniaturas em suas posições de tempo real, além de uma barra de navegação com um cursor de reprodução arrastável. Clique em uma miniatura ou arraste em qualquer lugar para navegar.
- **Barra de controles** — reproduzir/pausar, avançar passo a passo e velocidade.
- **Abas do painel** (parte inferior) — **Source**, **Log**, **Console**, **Network**, **Errors** (cada uma com um indicador de contagem), além das abas exclusivas do player **A11y** e **Transcript**. Clique em uma linha de **Network** para ver os detalhes da requisição (cabeçalhos, tempos, status).
- **Atalhos de teclado** — `Space` reproduzir/pausar, `←`/`→` avançar entre ações, `Home`/`End` ir para a primeira/última, `,`/`.` alterar a velocidade, `/` focar o filtro, `?` mostrar todos os atalhos.

> Aceita arquivos `.zip` ou pastas nas quais eles são procurados; compacte primeiro um trace `ndjson-directory` ou abra-o em outro visualizador compatível. Os mesmos atalhos funcionam no dashboard ao vivo (`←`/`→` percorrem a lista de comandos, `?` mostra a ajuda).

### Abrindo uma execução inteira {#opening-a-whole-run}

Com [`traceGranularity: 'test'`](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity), cada teste grava seu próprio `trace.zip`, então uma execução é uma pasta com vários deles. Passe a pasta, ou vários zips, para o `show-trace`, e o player lista todos os traces ao lado da linha do tempo: uma linha por teste com seu resultado, falhas primeiro e depois na ordem em que foram executados. Selecionar uma linha reproduz aquele trace sem recarregar (`↑`/`↓` movem entre as linhas, `Enter` abre uma).

```sh
npx show-trace test-results/                     # every zip under the folder, subfolders included
npx show-trace a/trace.zip b/trace.zip           # several zips
```

- Cada zip é lido uma única vez, à medida que a lista é preenchida, e mantido para quando for selecionado.
- Qualquer coisa na pasta que não seja um `.zip` (screenshots, vídeos, o manifesto de artefatos) é ignorada. Um zip que não pode ser aberto permanece na lista com o motivo, e os demais abrem normalmente.
- Um zip não registra o estado do teste, então o resultado é lido a partir do próprio trace: **failed** quando uma ação ou etapa nele falhou, **passed** quando contém ações e nenhuma falhou, **unknown** quando não contém nenhuma. Uma asserção que não registra nenhuma linha (a API `expect` do Nightwatch, ou um `expect` que um spec importa de `@jest/globals` em vez de usar o global do jest) pode fazer um teste falhar enquanto seu trace ainda aparece como aprovado.
- Um único zip abre exatamente como antes, sem lista.

### Abrindo um trace gravado por outra pessoa {#opening-a-trace-someone-else-recorded}

Um trace reproduzido não executa nenhum script. A página gravada por um trace é renderizada em um frame isolado (sandbox), e seus scripts, manipuladores de eventos inline, `srcdoc` e URLs `javascript:` são removidos a cada atualização, tanto no `show-trace` quanto no dashboard ao vivo, de modo que um trace de outra pessoa pode ser aberto com segurança. Suas folhas de estilo e fontes são reproduzidas a partir do trace quando ele as armazenou (`traceResources`, ativado por padrão); suas imagens, e as folhas de estilo que um trace não armazenou, ainda são carregadas do site em teste.

Abrir um trace continua sendo abrir uma gravação daquela execução: ele contém tudo o que a execução exibiu ou digitou (veja [Limitações do Modo Trace](/docs/devtools/limitations)).

### Recursos do player de trace {#trace-player-features}

Além da navegação estática quadro a quadro, o player reconstrói e cruza as informações da execução:

- **Viagem no tempo do DOM** — o painel do navegador reproduz o fluxo capturado de mutações do DOM (e o estado dos campos de formulário — `value` de inputs, `checked` de checkboxes, incluindo campos limpos de volta ao vazio) para reconstruir o DOM *real* no momento da ação selecionada, e não apenas uma captura de tela. Pontos que não possuem quadro capturado (asserções, esperas estáticas) ainda mostram o estado verdadeiro da página.
- **Folhas de estilo e fontes armazenadas**: a página reproduzida é renderizada com as folhas de estilo e fontes usadas na execução, servidas a partir do arquivo em vez do site em teste, de modo que é renderizada da mesma forma após mudanças no site e para um site que você não consegue acessar. As imagens ainda são carregadas do site. Veja [`traceResources`](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources).
- **Aba A11y + sobreposição de elementos ("pick locator")** — a aba **A11y** mostra a árvore de acessibilidade (roles + nomes acessíveis) capturada para o comando selecionado. Ative a sobreposição de elementos na interface do navegador para contornar cada elemento com o qual o teste interagiu; **passe o mouse** sobre uma caixa para destacar sua linha na árvore A11y, **clique** para copiar um localizador resiliente. Os localizadores são escritos no dialeto do runner que gravou: `a*=Logout` no WebdriverIO, `//a[contains(., "Logout")]` com uma legenda `By.xpath()` no Selenium, e CSS simples no Nightwatch com fallback para XPath. Em uma sessão nativa do Appium, eles aparecem como `android=new UiSelector()…` ou `-ios predicate string:…`. A ligação é bidirecional — passar o mouse sobre uma linha da árvore destaca o elemento de volta no snapshot.
- **Aba Transcript + Copy-for-LLM** — a aba **Transcript** renderiza o `transcript.md` da execução (um resumo legível por humanos/LLMs em ordem de execução). Um **Copy** com um clique agrupa a transcrição com os erros de quaisquer comandos com falha como contexto pronto para colar em um LLM.
- **Marcadores de entrada na linha do tempo** — cada ação é marcada na barra de navegação por tipo: ações de teclado como uma barra verde, ações de ponteiro (que possuem um ponto de acerto) como um ponto azul, as demais como um traço simples — para que você possa ler o ritmo da interação rapidamente.
- **Aninhamento do Cucumber** — execuções do Cucumber são aninhadas sob seu cenário na árvore de ações. A profundidade varia conforme o adaptador (Selenium aninha Feature → Scenario → Step, WebdriverIO Scenario → Step, Nightwatch Feature → Scenario); veja [Suporte Multi-Framework](/docs/devtools/cross-framework).
- **Navegação com filmstrip denso** — com [`filmstrip`](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) ativado, a linha do tempo agrupa os quadros densos para uma navegação suave em vez de saltos de um quadro por ação.
- **Folhas de estilo e fontes armazenadas**: a página reproduzida é renderizada com as folhas de estilo e fontes usadas na execução, servidas a partir do arquivo em vez do site em teste, de modo que é renderizada da mesma forma após mudanças no site, para um site que o visualizador não consegue acessar, e a partir de uma página `https` reproduzindo um site `http`. As imagens ainda são carregadas do site. A opção de adaptador `traceResources` decide o que um trace armazena: `'styles'` (o padrão) armazena folhas de estilo e fontes, `'none'` não armazena nada.

## Player hospedado {#hosted-player}

[trace.webdriver.io](https://trace.webdriver.io) é o mesmo player como página web, para abrir um trace sem instalar nada. Selecione um ou vários arquivos `.zip` com o botão Open, ou arraste zips ou uma pasta com eles para a página; vários zips abrem como uma execução, listados por teste, assim como no `show-trace`. A caixa de diálogo de arquivos de um navegador seleciona arquivos ou pastas, nunca ambos, então arraste uma pasta em vez de selecioná-la.

- **Nada é enviado.** O arquivo é processado na aba do navegador e não é enviado a lugar nenhum, o que é importante porque um trace registra tudo o que a execução exibiu ou digitou.
- **Somente leitura.** Os controles de execução estão ausentes, como no `show-trace`.
- **Traces não confiáveis podem ser abertos com segurança.** Um trace de outra pessoa não executa nenhum script: sua página reproduzida é renderizada sem nenhum de seus scripts, no player hospedado assim como no `show-trace` e no dashboard ao vivo.
- **Os estilos vêm do arquivo.** Uma página reproduzida obtém suas folhas de estilo e fontes a partir do trace e carrega suas imagens do site em teste, como no `show-trace`. A partir de uma página `https`, o navegador bloqueia imagens `http` e qualquer folha de estilo que o trace não armazenou, então um trace de um site `http` gravado com `traceResources: 'none'` pode ser renderizado sem estilos no player hospedado e completamente no `show-trace`.

### Abrindo um trace a partir de uma URL {#opening-a-trace-from-a-url}

Adicione `?trace=<url>` para baixar um zip e abri-lo, para que um job de CI ou um relatório de bug possa apontar diretamente para um trace:

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip
```

- A URL deve ser `https`, ou um caminho na própria origem do player.
- Seu host deve enviar um cabeçalho `Access-Control-Allow-Origin` que admita o player (`*` ou `https://trace.webdriver.io`). Sem ele, o navegador recusa o download e o player informa isso.
- A requisição não carrega cookies, credenciais ou referrer, então um artefato privado precisa de uma URL que seja sua própria credencial, como um link pré-assinado. O player nomeia um download apenas pelo seu host e caminho, nunca pela sua query.
- Uma URL com sua própria query, como um link assinado, pode ser colada como está quando `trace` é o último parâmetro: tudo após `trace=` é então considerado como a URL, incluindo parâmetros com `&`. Em qualquer outra posição, aplique percent-encoding; uma URL codificada termina no primeiro `&` não codificado, então outros parâmetros podem vir depois dela.
- Um `trace=` vazio é recusado, assim como um zip com mais de 512 MB (abrir um ocupa algumas vezes o seu tamanho em memória) e um conteúdo que não comece como um zip. Um host que não envia nada por 30 segundos é abandonado.

O zip baixado é então processado na aba como um arquivo selecionado e não é enviado a lugar nenhum.

## Links {#links}

A parte do endereço após `#` indica uma posição no trace, tanto no player hospedado quanto no `show-trace`:

```text
https://trace.webdriver.io/?trace=https%3A%2F%2Fci.example.com%2Fartifacts%2Ftrace.zip#action=call@12&tab=network
```

- `action=<callId>` abre o trace naquela ação, pelo seu `callId` no zip (`call@12`, estável durante a vida útil do zip).
- `tab=<tab>` abre aquela aba inferior: `source`, `log`, `console`, `network`, `errors`, `a11y` ou `transcript`.

O player reescreve o endereço conforme você seleciona ações e abas, sem adicionar entradas ao histórico, de modo que a barra de endereço sempre aponta para o que você está vendo; copie-a para compartilhar essa visualização. Um link se aplica ao trace com o qual a página foi aberta, e novamente sempre que você mesmo editar a parte após `#`. Abrir outro trace manualmente limpa o link e a URL `?trace=`, já que o endereço não indica mais o que está na tela. Uma ação ou aba que o trace não possui é ignorada. Quando vários traces estão abertos como uma execução, o link carrega apenas a aba, já que não indica nenhuma entrada da execução.

Abrir um trace mantém a aba inferior que você tinha aberto por último em vez de mudar para **Log**; o `tab=` de um link tem precedência. Selecionar uma ação então mostra seus detalhes em **Log**.

## Outros visualizadores de trace {#other-trace-viewers}

Como o artefato usa um formato em disco portável e padrão de visualizador de trace, o mesmo `.zip` (ou diretório) também abre em **visualizadores de trace independentes** compatíveis e — por compartilhar esse formato — dentro do **visualizador de trace embutido de um relatório Allure** (Allure ≥ 2.35). Eles renderizam:
- Linha do tempo das ações com tempos
- Screenshots por ação
- Snapshots de elementos
- Cascata de rede
- Eventos de console

Para consumo por LLMs / agentes, leia o `transcript.md` diretamente — é uma renderização compacta em Markdown das ações com seletores e valores.

O pipeline de trace (mapeamento de ações, serializadores de snapshot, escritor NDJSON, escritor de zip / diretório) é compartilhado entre os adaptadores via [`@wdio/devtools-trace`](https://github.com/webdriverio/devtools/tree/main/packages/trace), então o formato do artefato é idêntico independentemente de qual adaptador o produziu — veja [Suporte Multi-Framework](/docs/devtools/cross-framework).