---
id: interactive-test-rerunning
title: Reexecução Interativa de Testes e Visualização
description: "Acompanhe a execução dos testes com pré-visualizações do navegador ao vivo e capturas de tela por comando, e depois reexecute testes individuais ou suítes a partir da interface do DevTools."
---

Acompanhe a execução dos seus testes em tempo real com pré-visualizações do navegador ao vivo e capturas de tela automáticas feitas após cada comando WebDriver. A interface exibe uma linha do tempo visual completa da execução dos seus testes, mostrando o estado exato do navegador em cada etapa.

Após a conclusão da execução inicial dos testes, clique em qualquer caso de teste ou suíte na interface do DevTools para reexecutá-lo instantaneamente. Isso elimina a necessidade de reiniciar todo o seu test runner ou modificar seu código, acelerando drasticamente os ciclos de depuração.

**Principais Recursos:**
- **Visualização em tempo real** - Captura automática de tela após cada comando (click, toBeExisting, etc.)
- **Pré-visualização do navegador ao vivo** - Veja o estado atual da sua aplicação durante a execução dos testes
- **Linha do tempo de comandos** - Visualize logs detalhados com timestamps para cada ação
- **Reexecução interativa** - Clique em qualquer teste ou suíte para reexecutá-lo instantaneamente
- **Mesma janela do dashboard** - As reexecuções são transmitidas para a janela do dashboard existente, sem abrir novas abas
- **As reexecuções reutilizam um navegador** - A primeira reexecução de um arquivo de spec inicia um navegador e o mantém aberto; cada reexecução posterior desse arquivo se conecta a ele, de modo que não inicia nenhum launcher, driver ou navegador e carrega as páginas a partir do cache do navegador. O navegador é redefinido antes de cada uma dessas reexecuções (janelas extras fechadas, cookies excluídos, o armazenamento da última origem limpo, a página deixada em `about:blank`). Executar tudo, Cucumber, várias capabilities e outros runners iniciam um novo processo de teste como antes; desative esse comportamento com `warmReruns: false`. Parar encerra a sessão mantida, e fechar o dashboard encerra todas elas. O driver por trás de uma sessão mantida é parado junto com ela quando o WebdriverIO iniciou esse driver; um driver ao qual sua configuração se conecta (uma `port`, um host ou caminho remoto, ou credenciais de nuvem) é deixado em execução. Uma reexecução que termina antes de alcançar a sessão mantida, como uma cuja configuração editada falha ao carregar, encerra essa sessão, de modo que a próxima reexecução do arquivo inicia um novo navegador. O mesmo acontece com uma reexecução interrompida ou que travou antes de terminar a limpeza, já que a sessão ainda pode conter o que essa execução configurou
- **Histórico rolável** - Revise qualquer ponto da execução dos testes
- **Modo watch** - Com `wdio run wdio.conf.ts --watch`, cada execução após a alteração de um arquivo de spec é reportada no mesmo dashboard: a reexecução se conecta à sessão do navegador que a última execução deixou aberta e aparece como uma nova execução

## Demo {#demo}

### ▶️ Test Runner {#️-test-runner}
![Test Runner Demo](/img/devtools/test-runner.gif)

### 🛠️ Test Rerunner {#️-test-rerunner}
![Test Rerunner Demo](/img/devtools/test-rerunner.gif)

### 🛑 Parar o Test Runner {#-stop-test-runner}
![Stop Test Runner Demo](/img/devtools/stop-runner.gif)

### ⚡ Ações, Snapshot e Logs de Comandos {#-actions-snapshot--command-logs}
![Actions, Snapshot & Command Logs Demo](/img/devtools/actions-command-logs.gif)