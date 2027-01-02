---
id: devtools
title: DevTools
description: "Visualize, controle e inspecione execuções de testes em uma interface de depuração baseada em navegador que funciona com WebdriverIO, Nightwatch.js e Selenium WebDriver."
---

O DevTools ajuda você a descobrir por que um teste end-to-end falha. Ele mostra a captura de tela, a página, as requisições de rede e a saída do console de cada etapa em um painel ao vivo enquanto seus testes são executados, e mantém as mesmas informações em arquivos de trace reproduzíveis para falhas no CI. Ele funciona com **WebdriverIO**, **Nightwatch.js**, **Selenium WebDriver** (qualquer runner) e **Python Selenium**, em navegadores e em aplicativos Appium.

## O Que Ele Oferece {#what-it-provides}

- **Reexecute testes seletivamente** - Clique em qualquer caso de teste ou suíte para reexecutá-lo instantaneamente ([detalhes](/docs/devtools/wdio/interactive-test-rerunning))
- **Preservar e Reexecutar (Comparar)** - Tire um snapshot de um teste com falha, reexecute-o e compare as duas execuções lado a lado, alinhadas por comando ([detalhes](/docs/devtools/wdio/preserve-and-rerun))
- **Depure visualmente** - Veja pré-visualizações ao vivo do navegador com capturas de tela automáticas após cada comando
- **Acompanhe a execução** - Visualize logs detalhados de comandos com timestamps e resultados
- **Monitore rede e console** - Inspecione chamadas de API e logs de JavaScript ([rede](/docs/devtools/wdio/network-logs) · [console](/docs/devtools/wdio/console-logs))
- **Navegue até o código** - Vá diretamente para os arquivos-fonte dos testes com o TestLens ([detalhes](/docs/devtools/wdio/testlens))
- **Grave sessões** - Vídeo `.webm` contínuo do navegador, por sessão ([detalhes](/docs/devtools/wdio/screencast))
- **Mobile** - Sessões Appium (navegador mobile, aplicativos nativos e híbridos) nos modos ao vivo e trace ([detalhes](/docs/devtools/mobile))
- **Modo trace** - Caminho de captura headless que produz um artefato portátil `trace.zip` para reprodução offline ou consumo por agentes ([detalhes](/docs/devtools/wdio/trace-mode))

## Como Funciona {#how-it-works}

1. Inicie seus testes normalmente
2. O DevTools abre automaticamente uma janela do navegador em `http://localhost:3000`
3. A interface mostra a hierarquia de testes, a pré-visualização do navegador, a linha do tempo de comandos e os logs em tempo real
4. Após a conclusão dos testes, clique em qualquer teste para reexecutá-lo; a reexecução ocorre em um novo processo de teste e é transmitida para a mesma janela do painel

## Escolha Seu Framework {#choose-your-framework}

- **[WebdriverIO](/docs/devtools/wdio)**: `@wdio/devtools-service` depura testes WebdriverIO executados com Mocha, Jasmine ou Cucumber, em navegadores e aplicativos Appium.
- **[Nightwatch](/docs/devtools/nightwatch)**: `@wdio/nightwatch-devtools` depura testes Nightwatch.js, em navegadores e aplicativos Appium, sem nenhuma alteração nos seus testes.
- **[Selenium](/docs/devtools/selenium)**: `@wdio/selenium-devtools` depura testes Selenium WebDriver em JavaScript executados com Mocha, Jest, Cucumber ou um script simples.
- **[Python Selenium](/docs/devtools/selenium)**: `selenium-devtools-py` depura testes Python Selenium executados com pytest ou um script simples (veja as abas de Python).

Para abrir um arquivo de trace, execute `show-trace`. Ele é distribuído com cada adaptador e com o `@wdio/devtools-backend`, o servidor por trás do painel ([Trace Player](/docs/devtools/trace-player)).

## Depure um Teste com Falha {#debug-a-failing-test}

Guias passo a passo para descobrir por que um teste falha, na sua máquina, como um teste instável (flaky) ou apenas no CI: [WebdriverIO](/docs/devtools/debug-webdriverio-tests), [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript e Python) e [Nightwatch](/docs/devtools/debug-nightwatch-tests).