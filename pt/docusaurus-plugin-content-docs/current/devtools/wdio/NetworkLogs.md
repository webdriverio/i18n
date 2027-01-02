---
id: network-logs
title: Logs de Rede
description: "Inspecione cada requisição e resposta HTTP capturada pelo DevTools durante um teste para depurar chamadas de API, payloads e requisições lentas."
---

Monitore e inspecione toda a atividade de rede durante seus testes. O DevTools captura cada requisição e resposta HTTP, oferecendo visibilidade completa sobre chamadas de API, carregamento de recursos e tempos de rede - assim como o DevTools do navegador.

**O que é capturado:**
- **Detalhes da requisição** - URL, método, headers, parâmetros de query, corpo da requisição
- **Dados da resposta** - Código de status, headers da resposta, corpo da resposta, tempos
- **Tipos de recurso** - Requisições XHR/Fetch, scripts, folhas de estilo, imagens e mais
- **Métricas de desempenho** - Tempos da requisição, duração e cascata de rede (waterfall)

Isso é inestimável para depurar problemas de API, identificar requisições lentas, validar payloads de dados e entender o comportamento de rede da sua aplicação durante os testes.

## Requisições ainda aguardando {#requests-still-waiting}

Uma requisição é listada quando o navegador a envia, e sua linha é completada quando a resposta chega. Uma requisição ainda aguardando quando o teste termina, como uma API lenta na qual o teste atingiu o timeout, permanece na lista sem status, no dashboard e em um trace reaberto, de modo que o trace mostra que ela foi enviada. Uma requisição da qual o navegador desistiu é listada como falha com seu erro, algo que uma requisição ainda aguardando nunca tem.

No Nightwatch sem a opção `bidi`, o log de desempenho do Chrome lista uma requisição assim que uma leitura do log mostra seu início, e completa sua linha na leitura que mostra seu término. Onde apenas o próprio Resource Timing da página preenche a aba (veja abaixo), uma requisição aparece assim que termina.

## Com WebDriver BiDi {#with-webdriver-bidi}

Sessões do Chrome e do Firefox reportam cada requisição via WebDriver BiDi, com os tempos, o status e os headers do driver. O BiDi não reporta corpos, então uma chamada `fetch` / `XMLHttpRequest` feita pela página também é registrada pelo patch do coletor injetado, e sua linha BiDi carrega os corpos da requisição e da resposta que esse patch leu. A requisição continua sendo listada uma única vez, em todos os adaptadores. Uma chamada redirecionada é uma única requisição para a página, mas uma linha por salto: seu corpo de requisição fica na linha com que foi enviada (e na seguinte quando o redirecionamento a reenvia: um 307 ou 308, ou um 301 ou 302 para qualquer coisa que não seja um `POST`), e seu corpo de resposta fica na linha da página em que ela chegou.

A linha de um carregamento de página ou envio de formulário também carrega o HTML com que foi respondida. Os eventos do BiDi nunca incluem um corpo, então cada adaptador registra um data collector do WebDriver BiDi quando se conecta (o WebdriverIO novamente após `reloadSession`) e lê a resposta de cada página a partir do navegador, até 10 MiB por página. Apenas páginas HTML servidas como UTF-8 são lidas; um redirecionamento seguido pelo navegador, um PDF aberto diretamente, scripts, folhas de estilo e imagens são listados sem seu conteúdo. Um navegador ou cliente sem data collectors (WebdriverIO anterior à versão 10) lista carregamentos de página como antes.

## Sem WebDriver BiDi {#without-webdriver-bidi}

O Safari e toda sessão servida pelo Appium (Safari no iOS, Chrome no Android) não expõem WebDriver BiDi, então ali a aba Network é preenchida pela própria página, por meio do mesmo coletor injetado que registra o DOM. Ele usa duas fontes da própria página:

- **Patch de `fetch` / `XMLHttpRequest`**: cada chamada feita pela página carrega seu método, headers, status e corpo.
- **Buffer de Resource Timing**: todo carregamento feito pelo navegador (o documento, scripts, estilos, imagens, fontes) com suas fases de tempo e tamanho, além de um status no Chromium. O buffer é lido quando o coletor é instalado, então carregamentos feitos antes de ele existir são incluídos.

O Resource Timing não consegue ver headers nem corpos, e no Safari não reporta status. Cada linha desse tipo indica isso em seu cartão de detalhes, uma linha sem status é colorida como desconhecida em vez de como falha ou ainda em andamento, e a coluna de método mostra um traço quando o navegador não informa nenhum. Em um trace, a entrada `trace.network` da linha carrega `_source: "resource-timing"` e o `_resourceType` capturado, de modo que um trace reaberto renderiza a mesma linha. Uma requisição vista por ambas as fontes é listada uma única vez.

Quando o BiDi está servindo a sessão, ou seja, quando entregou um evento de rede e não apenas aceitou uma inscrição, as linhas de Resource Timing são descartadas para que cada requisição seja listada uma única vez. No Nightwatch, o log de desempenho do Chrome atualiza essas linhas no próprio lugar com os headers e o status que possui.

Uma sessão de app nativo não tem documento, então nenhuma das fontes se aplica. Sua rede pode ser lida a partir do plugin appium-interceptor quando a sessão define `appium:intercept: true` em um servidor Appium 3; veja [Rede de app nativo](/docs/devtools/mobile#native-app-network).

## Demonstração {#demo}

### 🌐 Logs de Rede {#-network-logs}
![Network Logs](/img/devtools/network-logs.gif)