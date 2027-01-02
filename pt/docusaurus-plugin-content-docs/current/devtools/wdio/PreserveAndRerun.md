---
id: preserve-and-rerun
title: Preservar e Reexecutar (Comparar)
description: "Capture um snapshot de uma execução com falha e reexecute o teste com um clique usando Preservar e Reexecutar, depois compare as duas execuções para descobrir o que mudou."
---

Quando um teste falha, o ciclo habitual de depuração é: reexecutá-lo e depois comparar duas enormes paredes de logs para descobrir o que mudou. O Preserve & Rerun reduz isso a um único clique. Ele **captura um snapshot da execução com falha e reexecuta o teste em uma única ação**, depois mostra as duas execuções lado a lado em uma visualização **Compare** alinhada comando por comando - para que você veja exatamente onde as duas divergiram sem precisar reler nada.

Esta é a maneira mais rápida de diagnosticar um teste instável (flaky): o comando que se comportou de forma diferente entre a aprovação e a falha é destacado para você, junto com a asserção que quebrou.

Disponível em todos os adaptadores - **WebdriverIO**, **[Selenium WebDriver](/docs/devtools/selenium)** (JavaScript e Python) e **[Nightwatch.js](/docs/devtools/nightwatch)**. O filtro de reexecução difere por framework (WebdriverIO `--spec` mais um grep, Selenium `--grep` / `--testNamePattern`, Nightwatch `DEVTOOLS_RERUN_LABEL`, node ids do pytest); o dashboard é idêntico.

## Demo {#demo}

![Preserve & Rerun Demo](/img/devtools/preserve-rerun.gif)

## Como funciona {#how-it-works}

1. Execute seus testes normalmente. Quando um teste terminar em estado de **falha**, passe o mouse sobre sua linha na barra lateral.
2. Um ícone de bug-play (🐞▶) aparece ao lado do botão normal de reexecução ▶. Ele só aparece em linhas de testes/suítes com falha, onde quer que uma reexecução simples já seja suportada (por exemplo, cenários do Cucumber na linha do cenário, testes Mocha/Jasmine na linha do teste ou da suíte).
3. Clique nele. O DevTools captura um snapshot da execução com falha e, em seguida, reinicia apenas aquele teste com as respostas de rede que a execução com falha gravou (veja [Reproduzir a rede gravada ou reexecutar ao vivo](#replay-the-recorded-network-or-rerun-live)).
4. A aba **Compare** é aberta com as duas execuções alinhadas por comando. O ponto de divergência e o erro de asserção (**Expected vs Received**) são destacados.

## Reproduzir a rede gravada ou reexecutar ao vivo {#replay-the-recorded-network-or-rerun-live}

O Preserve & Rerun reexecuta a falha tal como aconteceu: com as respostas de rede que a execução com falha gravou. Depois que você escolher **Rerun live** no Compare, o Preserve & Rerun nesse teste também reexecuta ao vivo, até que você escolha **Replay network** novamente. A aba **Compare** então reexecuta o teste contra essa mesma linha de base, quantas vezes quiser, de duas maneiras:

- **Replay network** reexecuta o teste com cada chamada `fetch` / `XMLHttpRequest` respondida a partir da gravação da linha de base em vez do servidor. Uma chamada é correspondida pelo método e pela URL, e pelo número de vezes que o teste a havia feito, de modo que a terceira chamada a um endpoint recebe a terceira resposta gravada. A contagem começa quando o teste começa, então as requisições feitas pela configuração da sessão e pelos hooks `before` não são afetadas. No Firefox, carregamentos de página e envios de formulário também são reproduzidos.
- **Rerun live** reexecuta o teste contra o servidor real.

O Compare destaca o botão de onde veio a execução mais recente. Execute ambos e leia-os em conjunto:

| Rerun live | Replay network | O que isso indica |
|---|---|---|
| passa | falha | Os dados que o servidor enviou naquela vez causaram a falha, e o replay a reproduz sob demanda |
| falha | passa | Não são os dados: verifique o timing, a ordem ou a aplicação |
| passa | passa | Uma condição de corrida de timing que os dados gravados não reproduzem |
| falha | falha | Não é instável: o teste ou a aplicação está quebrado |

O Compare interpreta o par para você: assim que a reexecução reproduzida mais recente e a reexecução ao vivo mais recente tiverem terminado, a interpretação aparece em **Latest run**, por exemplo "Failed when replayed, passed live: the recorded data caused it." Após apenas uma delas, ele indica a reexecução a tentar em seguida. Apenas reexecuções iniciadas a partir do dashboard contam: uma execução iniciada a partir de um terminal não grava nada, assim como uma reexecução iniciada enquanto aquele teste ainda está em execução.

Em uma reexecução reproduzida, a seção de rede do Compare marca cada requisição respondida a partir da gravação como **replayed**, e os detalhes da requisição na aba Network informam que ela foi servida a partir da gravação da linha de base. Uma requisição sem marcação chegou ao servidor. O Nightwatch as marca apenas com sua opção `bidi: true`, já que sem ela suas linhas de rede não vêm do WebDriver BiDi.

O replay requer WebDriver BiDi, que Chrome, Edge e Firefox fornecem. No Chrome e no Edge, carregamentos de página, scripts e imagens sempre chegam ao servidor: o ChromeDriver não consegue responder a um carregamento de página retido enquanto um clique ou outro comando WebDriver aguarda por ele. Se a linha de base não gravou nada que este navegador possa servir (uma página renderizada no servidor no Chrome, ou uma sessão Safari ou Appium), o Preserve & Rerun reexecuta ao vivo e o **Replay network** não reexecuta, e um aviso no dashboard explica o motivo. Um navegador de reexecução sem BiDi registra um aviso e deixa suas requisições chegarem ao servidor.

## Principais Funcionalidades {#key-features}

- **Snapshot + reexecução com um clique** - Preserve a execução com falha e reexecute-a com sua rede gravada em uma única ação, sem alterações de código nem reinício da suíte completa.
- **Alinhamento comando por comando** - Ambas as execuções são dispostas lado a lado e alinhadas por comando, para que as diferenças se destaquem instantaneamente.
- **Ponto de falha destacado** - Leva você diretamente ao comando em que as duas execuções divergiram.
- **Diff de asserção** - Mostra a asserção que quebrou com Expected vs Received lado a lado.
- **Diferenças de rede** - Abaixo dos comandos, o Compare lista as requisições de ambas as execuções e marca cada uma cuja ordem, status, corpo da resposta ou presença difere entre elas; com **Differences only** ativado, lista apenas essas. Cada requisição mostra o comando antes do qual terminou, de modo que uma resposta que chegou antes de um clique em uma execução e depois dele na outra é marcada como `order`; clique em sua posição para abrir esse comando. As requisições são correspondidas por método, caminho e contagem de chamadas, portanto mudanças de hosts, portas e query strings não contam como diferenças. Cada requisição mostra seu host, e requisições para outros sites além do da página (anúncios, analytics, fontes) são agrupadas em **Other sites** com sua própria contagem, já que diferem a cada execução.
- **Ordem de resposta** - Um `fetch` ou XHR respondido antes de outro em uma execução e depois dele na outra é marcado como `answer order`, e a célula de cada execução mostra sua posição entre as respostas daquela execução ("answered 1st", "answered 2nd"). Um teste que falha com as mesmas respostas chegando em uma ordem diferente mostra a condição de corrida aqui: uma saudação desenhada antes que o usuário de que ela precisa tenha respondido, por exemplo. Requisições de outros sites e as que falharam são deixadas de fora. Um replay sem ordem gravada responde a cada requisição gravada assim que a página a solicita, então as requisições que ele respondeu não recebem nem marca nem posição; suas requisições ao vivo ainda são comparadas.
- **Corpos de resposta lado a lado** - Clique em uma requisição para abrir os corpos de resposta de ambas as execuções lado a lado, com as linhas diferentes marcadas. O JSON é indentado com um campo por linha, e cada valor permanece como o servidor o enviou.
- **A resposta por trás da falha** - Quando a execução preservada falhou em um valor recebido, como `Received string: "playa"`, a resposta que contém esse valor é marcada como `has "playa"` e listada primeiro, mesmo com **Differences only** ativado, e suas linhas correspondentes são contornadas. Um valor só conta isoladamente, então `100` não é encontrado em `1000`.
- **Janela destacável** - Abra a comparação em uma janela separada e com tema para uma visualização mais espaçosa.
- **Triagem de testes instáveis** - Veja qual comando diferiu entre uma aprovação e uma falha sem reler logs.
- **Replay ou reexecução ao vivo** - Reexecute contra a mesma linha de base com respostas de API gravadas ou ao vivo, para distinguir uma causa de dados de uma causa de timing ou de código.

## Limitações {#limitations}

- O **Replay** serve apenas chamadas que a página fez com `fetch` ou `XMLHttpRequest` (e, no Firefox, carregamentos de página cujo HTML foi gravado). Um redirecionamento não é reproduzido em si; a requisição à qual ele leva, sim.
- **Ordem de rede e diferença de relógio**: a posição de uma requisição é calculada a partir do relógio do navegador, e a de cada comando a partir do relógio do test runner. Em um grid remoto cujos relógios diferem, uma requisição pode cair do lado errado de um comando e mostrar uma diferença de `order` que não aconteceu.
- **Cucumber**: a reexecução por step é desabilitada porque o filtro `--name` do Cucumber tem como alvo cenários, e não steps Gherkin individuais. O Preserve & Rerun em nível de cenário continua funcionando.

## Gravando a ordem dos eventos da página {#recording-the-order-of-page-events}

Uma reexecução reproduzida responde a cada requisição com o corpo que ela tinha na execução preservada. Um teste que falha apenas quando as mesmas respostas chegam em uma ordem diferente, um flake de timing, ainda passaria ou falharia aleatoriamente se o replay ignorasse essa ordem. `recordOrder: true` a grava, e o Replay network então a repete.

Com a opção ativada, cada página numera os eventos que chegam a ela de fora, na ordem em que os viu:

- um `fetch` ou `XMLHttpRequest` respondido, ou que falhou;
- um callback de `setTimeout` ou `setInterval`, e um animation frame;
- um clique, pressionamento de tecla, input, change ou envio de formulário disparado pelo navegador (eventos que um script da própria página cria são deixados de fora).

Cada comando de teste também é posicionado nessa ordem: antes de ser executado, o adaptador lê a posição da página, o que custa uma chamada à página por comando. Todos os adaptadores a gravam: WebdriverIO, Selenium (JavaScript) e Nightwatch com `recordOrder: true`, e o adaptador Python com `record_order` (veja [Selenium](/docs/devtools/selenium)). A ordem é mantida junto com o teste que o Preserve & Rerun preserva, e os arquivos de trace a carregam como `trace.order`. Com a opção desativada, o padrão, nada é gravado e nenhuma chamada extra é feita.

### Reproduzindo na ordem gravada {#replaying-in-the-recorded-order}

Quando a execução preservada gravou sua ordem, o Replay network reproduz essa ordem assim como os corpos. Cada resposta de `fetch` ou `XMLHttpRequest`, timer e animation frame é retido e depois liberado um de cada vez na ordem em que a página da execução preservada o viu, antes do comando de teste que veio depois dele naquela execução. O relógio da página avança apenas até o horário gravado de cada evento liberado, e `Math.random` recebe uma seed. Uma falha causada pela ordem em que as coisas aconteceram, como uma resposta chegando antes de outra ou depois de um clique, passa então a falhar em todo replay.

O que o replay não consegue seguir (uma requisição que a página nunca faz, um timer que ela nunca define) é ignorado e registrado em log, e as próprias asserções do teste decidem o resultado. Apenas o frame superior é ordenado, e um timer retido que o replay não tenha liberado 5 segundos após o momento previsto é executado por conta própria, para que um script que o aguarda não trave.

### Marcas de ordem no Compare {#order-marks-in-compare}

A seção de rede do Compare marca uma requisição como `order` quando sua resposta chegou antes de um comando em uma execução e depois dele na outra, e como `answer order` quando foi respondida antes de outra requisição em uma execução e depois dela na outra. Cada `fetch` ou XHR respondido em ambas as execuções mostra sua posição entre as respostas daquela execução ("answered 1st"), em vermelho onde mudou. Com `recordOrder`, a linha abaixo do veredito também informa a ordem em que a página da execução com falha viu suas respostas, timers e inputs, por exemplo "Failed run's page saw: answer /settings › timer › answer /user › click", de modo que um replay que manteve essa ordem, e portanto corresponde a ela em todas as linhas, ainda a indica.

Um replay sem ordem gravada responde a cada requisição gravada assim que a página a solicita, então as requisições que ele respondeu não recebem nem marca nem posição; suas requisições ao vivo ainda são comparadas.

### Se um replay seguiu a gravação {#whether-a-replay-followed-the-recording}

Todo replay se verifica em relação à gravação, e a interpretação do Compare em **Latest run** começa com o resultado. Não há um modo separado a escolher.

- "Replay followed the recording: 4 recorded events released in order, the page matched at every check" significa que o replay representou a execução gravada, então sua aprovação ou falha interpreta a linha de base.
- "Replay left the recording: ..." indica o primeiro ponto em que isso não aconteceu e então não dá nenhuma interpretação, já que aquela aprovação ou falha não corresponde à linha de base. Esses pontos incluem requisições que o replay não conseguiu interceptar (sem WebDriver BiDi), um evento gravado que ele não conseguiu liberar, um comando gravado antes do qual o teste terminou, uma chamada a uma URL gravada que chegou ao servidor (a gravação não tem resposta para ela, ou o navegador recusou a resposta gravada), ou a página parecendo diferente da página gravada.
- Um replay sem ordem gravada informa quantas respostas gravadas ele serviu.

WebdriverIO, Selenium (JavaScript) e Nightwatch comparam a página com a gravação quando a execução gravou sua ordem. O adaptador Python relata os eventos e as chamadas, sem a comparação da página.

### Requisições que a gravação não possui {#requests-the-recording-does-not-have}

Um `fetch` ou `XMLHttpRequest` que a gravação não possui nunca chega ao servidor durante um replay. A página recusa, antes que saia, uma requisição cujo método e caminho a execução preservada nunca solicitou, como faria um erro de rede, e uma chamada além das que a gravação fez a uma URL falha na interceptação. Uma requisição cuja URL muda a cada execução, como uma query de cache-busting ou de sessão, ainda corresponde: quando sua URL exata não é encontrada, ela recebe a próxima chamada gravada ao mesmo método e caminho.

Uma chamada para a qual a execução gravada nunca recebeu resposta, como um long poll ainda aberto quando ela terminou, permanece aberta no replay até o fim da execução, quando falha para que nenhuma sobreviva à execução; o replay não a conta nem como servida nem como tendo chegado ao servidor. Uma resposta gravada sem conteúdo (um beacon 204) é servida a partir da gravação.

Um replay que bloqueou requisições ainda seguiu a gravação, e a interpretação do Compare acrescenta o que foi bloqueado, por exemplo "1 request the recording does not have was blocked (first: GET http://127.0.0.1:4570/extra)". Carregamentos de página, scripts, folhas de estilo, fontes e imagens ainda chegam ao servidor, e apenas o frame superior é protegido.