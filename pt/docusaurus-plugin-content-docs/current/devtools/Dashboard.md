---
id: dashboard
title: O Dashboard
description: "Acompanhe as execuções de testes ao vivo no dashboard do DevTools, execute novamente testes ou suítes individuais e configure a janela e o backend do dashboard."
---

O modo live abre a UI do DevTools em uma janela externa do navegador e transmite a execução dos seus testes em tempo real. Ele é a contraparte interativa do [Trace Mode](/docs/devtools/wdio/trace-mode), que dispensa a UI e, em vez disso, grava um artefato offline portátil. O modo live vem ativado por padrão (`mode: 'live'`), portanto basta executar seus testes WebdriverIO para abrir o dashboard.

Quando você executa seus testes, a UI do DevTools é aberta automaticamente em uma janela externa do navegador e os testes começam a ser executados imediatamente, com visualização em tempo real. Depois que a execução inicial termina, use os botões de play para executar novamente testes ou suítes individuais, e o botão de parar para encerrar os testes em execução a qualquer momento.

## O que o dashboard mostra {#what-the-dashboard-shows}

- **Pré-visualização do navegador ao vivo** — acompanhe o navegador em teste enquanto os comandos são executados.
- **Progresso dos testes** — suítes e testes são atualizados conforme são executados.
- **Execução de comandos** — cada ação aparece no momento em que acontece. Uma espera aparece assim que começa, como uma linha com os comandos emitidos por sua condição aninhados abaixo dela; veja [Waits](/docs/devtools/wdio/trace-mode#waits). No WebdriverIO, um carregamento de página ou clique (`url`, `navigateTo`, `click`, `elementClick`) também aparece assim que começa, de modo que uma primeira página lenta não deixa a lista vazia. Uma linha que ainda está em execução exibe "running" no lugar de sua duração até terminar.
- **Abas do workbench** — Actions e Metadata, além de Source, Log, Console, Network e Errors (cada uma com um contador), e Compare após um [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun).

## Recursos do modo live {#live-mode-features}

- **[Reexecução e Visualização Interativa de Testes](/docs/devtools/wdio/interactive-test-rerunning)** — Pré-visualizações do navegador em tempo real com reexecução de testes
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** — Capture um teste com falha, execute-o novamente e compare as duas execuções lado a lado
- **[Console Logs](/docs/devtools/wdio/console-logs)** — Capture e inspecione a saída do console do navegador
- **[Network Logs](/docs/devtools/wdio/network-logs)** — Monitore chamadas de API e atividade de rede
- **[Metadata](/docs/devtools/wdio/metadata)** — Capabilities da sessão, ambiente e tempos por sessão do navegador
- **[TestLens](/docs/devtools/wdio/testlens)** — Navegue até o código-fonte com navegação de código inteligente
- **[Suporte a Múltiplos Frameworks](/docs/devtools/wdio/multi-framework-support)** — Funciona com Mocha, Jasmine e Cucumber
- **[Session Screencast](/docs/devtools/wdio/screencast)** — Gravação automática de vídeo das sessões do navegador

## Mascaramento de senhas {#password-masking}

A página que uma execução reproduz nunca mostra o que foi digitado em um campo de senha, tanto no modo live quanto no modo trace, em todos os quatro adapters. O collector substitui o valor de todo `<input type="password">` por `••••`, um placeholder fixo que oculta seu comprimento, antes que ele saia do navegador: no DOM anchor, nos registros de estado dos campos e em toda mutação do atributo `value`, tecla por tecla. Um campo que um botão de mostrar senha transformou em campo de texto continua mascarado. Um campo vazio continua vazio, e todos os outros campos (text, email, search, textareas, regiões editáveis) são registrados como foram digitados.

A mesma opção remove a senha digitada das linhas, da rede, do console e do trace, sem que seja preciso listá-la: veja [Remoção de segredos](#secret-redaction). A linha que a digitou exibe `setValue("#password", "••••")`.

`maskSelectors` mascara mais partes da página reproduzida: o texto, o valor e os atributos `aria-label`, `title`, `alt` e `placeholder` de todo elemento correspondente a um seletor CSS, e de tudo o que estiver dentro dele, seja senha ou não (um número de conta, um endereço). A aba A11y nomeia esse elemento como `••••`, o nome de um ancestral exibe `••••` onde estava o texto mascarado, e nem a aba A11y nem a lista de elementos localizam qualquer um deles pelo texto. `maskInputs: false` desativa o mascaramento de senhas e a remoção automática; os seletores informados em `maskSelectors` e os valores listados em `secrets` continuam valendo.

| Opção | Valores | Padrão | Descrição |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | Mascara campos de senha na página reproduzida e remove o que foi digitado neles, bem como valores de headers de credenciais e de cookies, de tudo o que o adapter envia e grava. `false` os registra como foram digitados (o valor atual de uma senha ainda assim fica fora do DOM anchor). |
| `maskSelectors` | `string[]` | `[]` | Seletores CSS cujas correspondências também têm texto e valor mascarados na página reproduzida. |

O adapter Python aceita as mesmas opções como `enable(mask_inputs=..., mask_selectors=[...])`, `--devtools-no-mask-inputs` / `--devtools-mask-selector`, as chaves ini `devtools_mask_inputs` / `devtools_mask_selectors`, ou `DEVTOOLS_MASK_INPUTS=0` / `DEVTOOLS_MASK_SELECTORS=".a,.b"`.

**Não coberto** pelo mascaramento da página: texto que a própria página exibe, a menos que uma entrada de `maskSelectors` o cubra (sob um seletor, atributos além de `value`, `aria-label`, `title`, `alt` e `placeholder`, como `data-*` ou `href`, são reproduzidos como foram escritos); um campo que a página cria como `type="password"` e transforma em campo de texto antes que o collector o leia; uma política alterada pelo `configure()` do Selenium depois que um driver foi criado, que passa a valer a partir da próxima sessão; e apps nativos, que não têm DOM. O que a remoção deixa de fora está listado abaixo.

## Remoção de segredos {#secret-redaction}

**Senhas e credenciais são removidas por padrão.** Antes que um teste digite em um `<input type="password">` (WebdriverIO `setValue` / `addValue`, Selenium `sendKeys`, Nightwatch `setValue` / `setPassword` / `sendKeys` / `updateValue`, Python `send_keys`), o adapter lê o tipo do campo e, no caso de um campo de senha, adiciona o valor digitado ao conjunto de remoção da execução, de modo que a linha que o digita já exibe `••••`, um placeholder fixo que oculta seu comprimento. A partir daí, o valor é substituído em tudo o que o adapter envia ou grava: cada linha, resultado e erro (a lista de Actions, títulos de steps após serem reenviados, as seções Log e Errors), `transcript.md` e os eventos de ação do trace, linhas do console e stdout capturado, URLs, headers e bodies de rede, o DOM anchor e cada mutação, as capturas de elementos e de acessibilidade, o código-fonte do teste, a árvore de suítes e os metadados da execução. Independentemente de qualquer digitação, os valores de `Authorization`, `Proxy-Authorization`, `Cookie` e `Set-Cookie` são substituídos em `headers`, `requestHeaders` e `responseHeaders` de cada linha de rede e, portanto, no HAR do trace, mantendo os nomes dos headers; o valor de cada cookie em `cookies` (`document.cookie`) de uma linha de navegação é substituído, mantendo seu nome, assim como o `value` de todo objeto de cookie que um comando retorna (`getCookies`). Tudo isso segue `maskInputs`: `maskInputs: false` desativa isso junto com o mascaramento da página.

A leitura do tipo do campo é uma ida e volta ao driver por comando de digitação cujo valor tenha 4 caracteres ou mais e ainda não seja conhecido, feita antes de as teclas serem enviadas. O WebdriverIO a inicia no `beforeCommand` do `elementSendKeys` que `setValue` / `addValue` emitem (lendo a propriedade `type` do elemento) sem bloquear esse hook, e espera por ela apenas antes de a linha ser registrada; o Selenium aguarda `getProperty('type')` no elemento antes que `sendKeys` chegue ao driver; o Nightwatch enfileira um `perform` antes do comando de digitação, que executa um script sobre o transporte WebDriver bruto, resolvendo o seletor como uma busca WebDriver faz: sua primeira correspondência, pelo argumento `using` da chamada ou pelo `locateStrategy` da definição, caso contrário pela estratégia do client (`useXpath()` / `useCss()` conforme o teste os chamou por último, depois a configuração `use_xpath`), apenas CSS ou XPath; o Python lê `getElementProperty` antes de `sendKeysToElement` ser executado. Cada leitura é limitada a 2 s. Os frames que os adapters JavaScript enviam enquanto uma leitura está em andamento são retidos até que todas as leituras em andamento sejam concluídas, para que nenhum possa carregar uma senha antes que ela seja conhecida. Uma leitura retém frames por no máximo 2 s; leituras sobrepostas os retêm até que a última seja concluída. Acima de 1000 frames retidos, os frames seguintes são descartados em vez de retidos. A retenção fica na camada de captura compartilhada pelos três adapters JavaScript, e é relevante onde a leitura ocorre em paralelo à digitação (WebdriverIO). O Selenium aguarda sua leitura antes que `sendKeys` chegue ao driver. O Python não tem retenção: sua leitura é executada de forma síncrona antes de `sendKeysToElement` por meio do `execute` não modificado, e seu capturador não retém frames. Uma leitura que falha ou expira, ou um campo que o adapter não consegue localizar para ler (no Nightwatch, um localizado por uma estratégia diferente de CSS ou XPath, ou sem seletor), é tratado como campo de senha: o valor digitado é removido, já que remover um valor que não era senha é o erro mais seguro, e a execução registra um único aviso que não menciona nenhum valor. O `setPassword` do Nightwatch é tratado como senha sem leitura. No Python, uma sessão cuja leitura expirou não faz mais leituras, já que a leitura abandonada ainda está na sessão, e o que ela digitar depois é removido da mesma forma. Um campo que não responde com nenhum tipo (um elemento que não é um controle de formulário) não é um campo de senha, exceto em uma sessão mobile-web do Appium no WebdriverIO, cuja leitura direta não consegue distinguir essa resposta de uma falha e faz a remoção. Sessões de apps nativos ignoram essa leitura em todos os adapters; em uma sessão mobile-web do Appium, o WebdriverIO lê diretamente do driver em vez de por meio do `browser`, assim como fazem suas outras verificações dentro do hook.

**`secrets` cobre qualquer outro valor**: um token de API, um nome de usuário, um id de sessão, texto digitado em um campo que não é de senha.

```ts
secrets: ['SuperSecretPassword!', { env: 'LOGIN_PASSWORD' }]
```

Uma string é o próprio valor. `{ env: 'NAME' }` lê o valor dessa variável de ambiente quando o adapter inicia, de modo que uma configuração versionada nomeia a variável em vez de conter o valor. Um valor listado é removido desde o início da execução, e não apenas depois de ser digitado. O `DevTools.configure()` do Selenium relê `secrets` e mantém as senhas já aprendidas, a menos que defina `maskInputs: false`.

Ambos os tipos são correspondidos da mesma forma: um valor dentro de uma string mais longa é substituído, assim como suas formas com escape JSON, codificadas em URL, codificadas em formulário e com escape XML (`SuperSecretPassword!` em um body POST de login é `SuperSecretPassword%21`, e `token&1234` no page source de um app nativo é `token&amp;1234`), um payload W3C Send Keys escrito com um caractere por item (removido como o texto que forma, de modo que o array recebe os quatro itens do placeholder), e um valor digitado com teclas especiais como Shift pressionadas entre suas partes (`sendKeys('Super', Key.SHIFT, 'Secret')`), cuja linha é substituída por inteiro. Um prefixo de um valor nunca é substituído: as teclas de uma senha digitada ficam em seu próprio campo, cujo valor o collector da página já mascara tecla por tecla, então um atributo como `type="password"`, um `id`, um nome de usuário ou uma URL que comece da mesma forma é mantido. Um valor com menos de 4 caracteres após o trim nunca é removido, pois substituí-lo reescreveria textos não relacionados em todo o trace; um valor listado nessas condições é ignorado, assim como uma variável que não está definida, e um único aviso informa a quantidade de entradas ignoradas, nunca um valor ou nome de variável. A remoção é executada no adapter sobre a cópia que é enviada ou gravada, então o teste e o driver continuam vendo o valor real; o dashboard ao vivo, um zip de trace ou `ndjson-directory` e o arquivo do adapter Python (gerado pelo backend a partir do que o adapter enviou) estão todos cobertos. Um arquivo por spec ou por teste gravado antes de um teste posterior digitar uma senha é regravado sem ela quando os traces da execução são finalizados, já que cada fatia carrega todo o código-fonte da spec. Um frame sem nada a remover não é copiado: a varredura só aloca os contêineres no caminho até um valor que ela altera.

| Opção | Valores | Padrão | Descrição |
|---|---|---|---|
| `secrets` | `Array<string \| { env: string }>` | `[]` | Valores substituídos por `••••` em tudo o que o dashboard e o trace recebem, além do que `maskInputs` remove. |

O adapter Python aceita `enable(secrets=["...", {"env": "LOGIN_PASSWORD"}])`, `--devtools-secret VALUE` e `--devtools-secret-env NAME` (ambos repetíveis), a chave ini `devtools_secret_envs` (nomes de variáveis, um por linha) ou `DEVTOOLS_SECRET_ENVS=LOGIN_PASSWORD,API_TOKEN`. Um valor de `--devtools-secret` é removido dos comandos Run-all e de reexecução que o dashboard mantém, então uma reexecução iniciada a partir do dashboard não o remove: use `--devtools-secret-env`, que uma reexecução herda pelo ambiente, quando as reexecuções forem importantes. Os adapters JavaScript enviam seus comandos Run-all e de reexecução nos metadados da execução, que são removidos como qualquer frame, então um segredo na linha de comando deles chega a Run-all e Rerun como `••••`: passe-o por uma variável de ambiente.

**Não coberto:**

- **Pixels.** Screenshots, o screencast, o filmstrip e o vídeo mostram o que o navegador renderizou.
- **O que uma execução ao vivo enviou antes de a senha ser digitada.** O dashboard já possui esses frames: o código-fonte da spec (enviado quando o primeiro comando do teste é executado, então uma senha escrita como literal aparece na aba Source ao vivo), uma árvore de suítes contendo código de teste ou um título de step que a mencione até ser reenviado, e o próprio texto da página de login. Um trace é gravado no final e não contém nada disso.
- **Entrada bruta de teclado sem elemento alvo**: WebdriverIO `browser.keys()`, Selenium `actions().sendKeys()`, Nightwatch `keys()` e Python `ActionChains`, que não indicam nenhum campo para ler. Liste o valor em `secrets`.
- **Valores digitados em campos que não são de senha**, um campo de senha que a página transforma em campo de texto antes que o teste digite e, no Nightwatch, um campo cujo seletor corresponde primeiro a outro elemento. Liste o valor em `secrets`; nenhum valor é substituído como prefixo de digitação, então os valores parciais digitados em um campo que a página não mascara permanecem em suas mutações de valor.
- **Uma senha escrita em partes no código-fonte do teste**, como `sendKeys('Super', Key.SHIFT, 'Secret')`: a linha digitada é removida, mas o código-fonte mantém cada literal, e nenhum deles isoladamente é o valor. Liste o valor em `secrets` e digite-o a partir dessa variável, ou leia-o do ambiente.
- **Uma senha digitada em um app nativo**, que não tem tipo de campo para ler.
- **Um anexo do Allure criado antes de um teste posterior digitar a senha.** O trace, a screenshot e o vídeo de um teste são anexados quando esse teste termina; o arquivo em disco é regravado no final da execução, mas a cópia nos resultados do Allure não. Liste o valor em `secrets` para que ele seja removido desde o início.
- **Dados binários e base64**: uma imagem, uma fonte, um body base64 com 256 caracteres ou mais, e qualquer string sob uma chave `screenshot` ou sob uma chave `data` ao lado de um `mimeType` (uma folha de estilo armazenada), por menor que seja, que são mantidos intactos a menos que um deles seja exatamente o segredo, porque um segredo curto aparece em base64 por acaso e reescrevê-lo corromperia o arquivo.
- **Outras codificações** do valor além das citadas acima, como base64 dentro de um header que não seja um dos quatro de credenciais, ou entidades HTML.
- **Chaves de objetos** nos dados capturados (a chave de um body JSON) e nomes de arquivos, que são mantidos para que os dados preservem sua estrutura.
- **O terminal.** O que o próprio test runner imprime pertence ao runner, não ao adapter.

## Configurando a janela do dashboard {#configuring-the-dashboard-window}

As opções `port`, `hostname` e `devtoolsCapabilities` controlam o servidor da UI do DevTools e a janela em que ela é aberta. Veja a [Referência de Configuração](/docs/devtools/reference) para mais detalhes. No WebdriverIO, o launcher inicia o servidor primeiro e abre a janela junto com o primeiro teste, para que os testes não esperem o navegador da janela iniciar; o que eles enviam antes de a janela se conectar é exibido assim que ela se conecta.

## Executando o backend separadamente {#running-the-backend-on-its-own}

Os adapters iniciam o servidor do dashboard no mesmo processo, então normalmente você nunca precisa mexer nele. Ele também é distribuído como um binário independente, que é o que você quer quando o dashboard deve sobreviver a uma única execução - ou quando os testes não são em JavaScript, como no adapter Python (veja a página do [Selenium](/docs/devtools/selenium)).

```bash
npx @wdio/devtools-backend
```

```
Usage: devtools-backend [options]

Options:
  --port <number>     Preferred port; a free one is chosen if it is taken
  --hostname <host>   Host to bind (default: localhost)
  -h, --help          Show this message
```

As formas `--port 8080` e `--port=8080` são aceitas. `--port` é uma *preferência*, não uma garantia: se essa porta estiver ocupada, o servidor usa uma porta livre em vez de falhar. Ele imprime a porta que realmente utilizou, que é a linha a ser lida, e não a que você solicitou:

```
devtools-backend listening at http://localhost:3000
```

O adapter Python se conecta a um servidor que já está escutando quando `DEVTOOLS_PORT` está definido, em vez de iniciar um segundo. Os adapters JavaScript iniciam seu backend no mesmo processo; use a opção `port` deles para escolher a porta.

Um segundo binário, `show-trace`, abre um arquivo de trace no player offline; o mesmo player também é executado como página web em [trace.webdriver.io](https://trace.webdriver.io). Veja [Trace Player](/docs/devtools/trace-player).