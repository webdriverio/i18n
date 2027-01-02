---
id: faq
title: Perguntas Frequentes
description: "Encontre respostas para perguntas comuns sobre instalação, uso e solução de problemas do servidor MCP do WebdriverIO para automação de navegadores e dispositivos móveis."
---

Perguntas frequentes sobre o WebdriverIO MCP.

## Geral {#general}

### O que é MCP? {#what-is-mcp}

MCP (Model Context Protocol) é um protocolo aberto que permite que assistentes de IA como o Claude interajam com ferramentas e serviços externos. O WebdriverIO MCP implementa esse protocolo para fornecer recursos de automação de navegadores e dispositivos móveis ao Claude Desktop e ao Claude Code.

### O que posso automatizar com o WebdriverIO MCP? {#what-can-i-automate-with-webdriverio-mcp}

Você pode automatizar:
-   **Navegadores desktop** (Chrome, Firefox, Edge, Safari) - navegação, cliques, digitação, capturas de tela
-   **Apps iOS** - em simuladores ou dispositivos reais
-   **Apps Android** - em emuladores ou dispositivos reais
-   **Apps híbridos** - alternando entre contextos nativo e web
-   **Dispositivos na nuvem** - via nuvens de dispositivos BrowserStack, Sauce Labs, TestMu, TestingBot e Digital.ai

### Preciso escrever código? {#do-i-need-to-write-code}

Não! Esse é o principal benefício do MCP. Você pode descrever o que deseja fazer em linguagem natural, e o Claude usará as ferramentas apropriadas para realizar a tarefa.

**Exemplos de prompts:**
-   "Abra o Chrome e navegue até webdriver.io"
-   "Clique no botão Get Started"
-   "Tire uma captura de tela da página atual"
-   "Inicie meu app iOS e faça login como usuário de teste"

## Instalação e Configuração {#installation--setup}

### Como instalo o WebdriverIO MCP? {#how-do-i-install-webdriverio-mcp}

Você não precisa instalá-lo separadamente. O servidor MCP é executado automaticamente via npx quando você o configura no seu harness. Adicione isto à sua configuração:

```json
{
    "mcpServers": {
        "wdio-mcp": {
            "command": "npx",
            "args": ["-y", "@wdio/mcp"]
        }
    }
}
```

### Onde fica o arquivo de configuração do Claude Desktop? {#where-is-the-claude-desktop-config-file}

-   **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
-   **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

### Preciso do Appium para automação de navegadores? {#do-i-need-appium-for-browser-automation}

Não. A automação de navegadores requer apenas que o navegador de destino esteja instalado. O WebdriverIO gerencia os drivers automaticamente.

### Preciso do Appium para automação mobile? {#do-i-need-appium-for-mobile-automation}

Sim. A automação mobile requer:
1. Servidor Appium em execução (`npm install -g appium && appium`)
2. Drivers de plataforma instalados (`appium driver install xcuitest` para iOS, `appium driver install uiautomator2` para Android)
3. Ferramentas de desenvolvimento apropriadas (Xcode para iOS, Android SDK para Android)

## Automação de Navegadores {#browser-automation}

### Quais navegadores são suportados? {#which-browsers-are-supported}

Chrome, Firefox, Edge e Safari são todos suportados. Use o parâmetro `browser` em `start_session`:

```text
"Start a Firefox session"
"Start Chrome in headless mode"
```

### Posso executar o navegador em modo headless? {#can-i-run-the-browser-in-headless-mode}

Sim. Headless é o padrão (`headless: true`). Peça ao Claude para executar em modo com interface se quiser ver o navegador:

"Inicie o Chrome em modo com interface (não headless)"

### Posso definir o tamanho da janela do navegador? {#can-i-set-the-browser-window-size}

Sim. Você pode especificar as dimensões ao iniciar o navegador:

"Inicie o Chrome com uma janela de tamanho 1920x1080"

Dimensões suportadas: 400–3840 pixels de largura, 400–2160 pixels de altura. O padrão é 1280×800.

### Posso iniciar o navegador e navegar em uma única etapa? {#can-i-start-the-browser-and-navigate-in-one-step}

Sim! Use o parâmetro `navigationUrl`:

"Inicie o Chrome e navegue até https://webdriver.io"

Isso é mais eficiente do que iniciar o navegador e depois navegar separadamente.

### Como tiro capturas de tela? {#how-do-i-take-screenshots}

Basta pedir:

"Tire uma captura de tela da página atual"

As capturas de tela são otimizadas automaticamente:
- Redimensionadas para no máximo 2000px de dimensão
- Comprimidas para no máximo 1MB de tamanho de arquivo
- Formato: PNG ou JPEG (selecionado automaticamente para qualidade ideal)

### Posso interagir com iframes? {#can-i-interact-with-iframes}

Sim. Use a ferramenta `switch_frame` para entrar em um iframe por meio de um seletor CSS ou XPath. As ferramentas seguintes atuam dentro do frame selecionado até que você volte. Omita o seletor para voltar ao frame de nível superior. Os iframes devem ser da mesma origem que a página principal.

### Posso executar JavaScript personalizado? {#can-i-execute-custom-javascript}

Sim! Use a ferramenta `execute_script`:

"Execute um script para obter o título da página"
"Execute o script: return document.querySelectorAll('button').length"

### Posso me conectar a uma sessão existente do Chrome? {#can-i-attach-to-an-existing-chrome-session}

Sim. Use `launch_chrome` primeiro (abre o Chrome com depuração remota) e depois `start_session` com `attach: true`.

"Inicie o Chrome com depuração remota e depois conecte-se a ele"

### Posso trabalhar com várias abas? {#can-i-work-with-multiple-tabs}

Sim. Use `get_tabs` para listar as abas abertas e `switch_tab` para focar em uma específica:

"Obtenha todas as abas abertas"
"Mude para a aba no índice 1"

## Automação Mobile {#mobile-automation}

### Como inicio uma sessão iOS ou Android? {#how-do-i-start-an-ios-or-android-session}

Use `start_session` com a plataforma apropriada:

"Inicie meu app iOS localizado em /path/to/MyApp.app no simulador do iPhone 15"

"Inicie meu app Android em /path/to/app.apk no emulador do Pixel 7"

Ou, para um app já instalado:

"Inicie o app com noReset habilitado no simulador do iPhone 15"

### Posso testar em dispositivos reais? {#can-i-test-on-real-devices}

Sim! Para dispositivos reais, você precisará do UDID do dispositivo:

-   **iOS:** Conecte o dispositivo, abra o Finder, clique no dispositivo e clique no número de série para revelar o UDID
-   **Android:** Execute `adb devices` no terminal

Depois peça:

"Inicie meu app iOS no dispositivo real com UDID abc123..."

### Como lido com diálogos de permissão? {#how-do-i-handle-permission-dialogs}

Por padrão, as permissões são concedidas automaticamente (`autoGrantPermissions: true`). Se precisar testar fluxos de permissão, você pode desabilitar isso:

"Inicie meu app sem conceder permissões automaticamente"

### Quais gestos são suportados? {#what-gestures-are-supported}

-   **Toque:** Tocar em elementos ou coordenadas (`tap_element`)
-   **Deslizar:** Deslizar para cima, para baixo, para a esquerda ou para a direita (`swipe`)
-   **Arrastar e Soltar:** Arrastar de um elemento para outro ou para coordenadas (`drag_and_drop`)

`long_press` não é uma ferramenta. Execute o comando `mobile:` de pressionamento longo do Appium através de `execute_script`.

### Como faço rolagem em apps mobile? {#how-do-i-scroll-in-mobile-apps}

Use gestos de deslizar:

"Deslize para cima para rolar para baixo"
"Deslize para baixo para rolar para cima"

### Posso girar o dispositivo? {#can-i-rotate-the-device}

Sim:

"Gire o dispositivo para paisagem"
"Gire o dispositivo para retrato"

### Como lido com apps híbridos? {#how-do-i-handle-hybrid-apps}

Para apps com webviews, você pode alternar contextos:

"Obtenha os contextos disponíveis"
"Mude para o contexto webview"
"Volte para o contexto nativo"

### Posso executar comandos mobile do Appium? {#can-i-execute-appium-mobile-commands}

Sim! Use a ferramenta `execute_script`:

```text
Execute script "mobile: pressKey" with args [{ keycode: 4 }]  // Pressiona VOLTAR no Android
Execute script "mobile: activateApp" with args [{ bundleId: "com.example.app" }]
Execute script "mobile: terminateApp" with args [{ bundleId: "com.example.app" }]
```

## Seleção de Elementos {#element-selection}

### Como o assistente de IA sabe com qual elemento interagir? {#how-does-the-ai-assistant-know-which-element-to-interact-with}

Ele usa o recurso `wdio://session/current/elements` ou, em mobile e Electron, a ferramenta `get_elements` para identificar elementos interativos na página/tela. Cada elemento vem com seletores prontos para uso. Em navegadores, `snapshot` oferece a mesma visão como uma árvore de acessibilidade com refs.

### E se houver elementos demais na página? {#what-if-there-are-too-many-elements-on-the-page}

Use paginação para gerenciar listas grandes de elementos:

"Obtenha os primeiros 20 elementos"
"Obtenha elementos com offset 20 e limit 20"

A resposta inclui `total`, `showing` e `hasMore` para ajudar a navegar pelos elementos.

### E se o Claude clicar no elemento errado? {#what-if-claude-clicks-the-wrong-element}

Você pode ser mais específico:

-   Forneça o texto exato: "Clique no botão que diz 'Submit Order'"
-   Forneça o seletor: "Clique no elemento com o seletor #submit-btn"
-   Forneça o accessibility ID: "Clique no elemento com accessibility ID loginButton"

### Qual é a melhor estratégia de seletores para mobile? {#whats-the-best-selector-strategy-for-mobile}

1. **Accessibility ID** (melhor) - `~loginButton`
2. **Resource ID** (Android) - `id=login_button`
3. **Predicate String** (iOS) - `-ios predicate string:label == "Login"`
4. **XPath** (último recurso) - mais lento, mas funciona em qualquer lugar

### O que é a árvore de acessibilidade e quando devo usá-la? {#what-is-the-accessibility-tree-and-when-should-i-use-it}

A árvore de acessibilidade fornece informações semânticas sobre os elementos da página (papéis, nomes, estados). Em navegadores, `snapshot` a retorna com refs. Use-a quando:
- Precisar encontrar elementos por texto ou por papel de acessibilidade (button, link, textbox, etc.)
- Precisar de informações semânticas detalhadas sobre os elementos

`get_accessibility_tree` está disponível apenas para sessões Electron. Use-a nesse caso para filtrar por papel:

"Obtenha a árvore de acessibilidade filtrada pelos papéis button e link"

## Gerenciamento de Sessões {#session-management}

### Posso ter várias sessões ao mesmo tempo? {#can-i-have-multiple-sessions-at-once}

Sim. Dê um `name` a cada sessão e inicie as sessões extras com `onExisting: "keep"` para que a sessão padrão continue em execução. Direcione uma sessão com `session: "<name>"` em qualquer ferramenta. Os resultados de uma sessão nomeada começam com `[session: <name> (<id8>)]` quando você a direciona ou quando há mais de uma sessão ativa.

"Inicie uma sessão do Firefox chamada admin e mantenha a sessão do Chrome em execução"

### O que acontece quando fecho uma sessão? {#what-happens-when-i-close-a-session}

Depende do tipo de sessão e das configurações:

-   **Navegador:** O navegador fecha completamente
-   **Mobile com `noReset: false`:** O app é encerrado
-   **Mobile com `noReset: true` ou sem `appPath`:** O app permanece aberto (a sessão é desconectada automaticamente)

### Posso preservar o estado do app entre sessões? {#can-i-preserve-app-state-between-sessions}

Sim! Use a opção `noReset`:

"Inicie meu app com noReset habilitado"

Isso preserva o estado de login, preferências e outros dados do app.

### Qual é a diferença entre fechar e desconectar? {#whats-the-difference-between-close-and-detach}

-   **Fechar:** Encerra o navegador/app completamente
-   **Desconectar:** Desconecta a automação, mas mantém o navegador/app em execução

Desconectar é útil quando você deseja inspecionar manualmente o estado após a automação.

### Minha sessão continua expirando durante a depuração {#my-session-keeps-timing-out-during-debugging}

Aumente o timeout de comandos:

"Inicie meu app com newCommandTimeout de 300 segundos"

O padrão é 300 segundos. Para sessões de depuração muito longas, tente 600 segundos.

## Solução de Problemas {#troubleshooting}

### Erro "Session not found" {#session-not-found-error}

Isso significa que não existe nenhuma sessão ativa. Inicie primeiro uma sessão de navegador ou de app:

"Inicie o Chrome e navegue até google.com"

### Erro "Element not found" {#element-not-found-error}

O elemento pode não estar visível ou pode ter um seletor diferente. Tente:

1. Pedir ao Claude para obter primeiro todos os elementos visíveis
2. Fornecer um seletor mais específico
3. Aguardar a página/app carregar completamente
4. Procurar elementos fora da tela: em mobile ou Electron, use `get_elements` com `inViewportOnly: false`. Em navegadores, `snapshot` não é limitado à viewport, a menos que você passe `viewport: true`.

### O navegador não inicia {#browser-wont-start}

1. Certifique-se de que o navegador de destino está instalado
2. Verifique se outro processo está usando a porta de depuração (9222)
3. Tente o modo headless

### Falha na conexão com o Appium {#appium-connection-failed}

Este é o problema mais comum ao iniciar a automação mobile.

1. **Verifique se o Appium está em execução**: `curl http://localhost:4723/status`
2. Inicie o Appium, se necessário: `appium`
3. Verifique se sua conexão com o Appium corresponde ao servidor (use `appiumConfig` em `start_session`)
4. Certifique-se de que os drivers estão instalados: `appium driver list --installed`

:::tip
O servidor MCP requer que o Appium esteja em execução antes de iniciar sessões mobile. Certifique-se de iniciar o Appium primeiro:
```sh
appium
```
Versões futuras podem incluir gerenciamento automático do serviço Appium.
:::

### O Simulador iOS não inicia {#ios-simulator-wont-start}

1. Certifique-se de que o Xcode está instalado: `xcode-select --install`
2. Liste os simuladores disponíveis: `xcrun simctl list devices`
3. Verifique erros específicos do simulador no Console.app

### O Emulador Android não inicia {#android-emulator-wont-start}

1. Defina `ANDROID_HOME`: `export ANDROID_HOME=$HOME/Library/Android/sdk`
2. Verifique os emuladores: `emulator -list-avds`
3. Inicie o emulador manualmente: `emulator -avd <avd-name>`
4. Verifique se o dispositivo está conectado: `adb devices`

### As capturas de tela não estão funcionando {#screenshots-arent-working}

1. Para mobile, certifique-se de que a sessão está ativa
2. Para navegador, tente uma página diferente (algumas páginas bloqueiam capturas de tela)
3. Verifique os logs do Claude Desktop em busca de erros

As capturas de tela são comprimidas automaticamente para no máximo 1MB, então capturas grandes funcionarão, mas podem ter qualidade inferior.

## Desempenho {#performance}

### Por que a automação mobile é lenta? {#why-is-mobile-automation-slow}

A automação mobile envolve:
1. Comunicação de rede com o servidor Appium
2. O Appium se comunicando com o dispositivo/simulador
3. Renderização e resposta do dispositivo

Dicas para uma automação mais rápida:
-   Use emuladores/simuladores em vez de dispositivos reais durante o desenvolvimento
-   Use accessibility IDs em vez de XPath
-   Habilite `inViewportOnly: true` para a detecção de elementos
-   Use paginação (`limit`) para reduzir o uso de tokens

### Como posso acelerar a detecção de elementos? {#how-can-i-speed-up-element-detection}

O servidor MCP já otimiza a detecção de elementos usando a análise do XML do page source (2 chamadas HTTP vs. mais de 600 para consultas de elementos tradicionais). Dicas adicionais:

-   Defina `inViewportOnly: true` para filtrar elementos fora da tela
-   Defina `includeContainers: false` (padrão)
-   Use `limit` e `offset` para paginação em telas grandes
-   Use seletores específicos em vez de buscar todos os elementos

### As capturas de tela estão lentas ou falhando {#screenshots-are-slow-or-failing}

As capturas de tela são otimizadas automaticamente:
- Redimensionadas se forem maiores que 2000px
- Comprimidas para ficarem abaixo de 1MB
- Convertidas para JPEG se o PNG for grande demais

Essa otimização reduz o tempo de processamento e garante que o Claude consiga lidar com a imagem.

## Limitações {#limitations}

### Quais são as limitações atuais? {#what-are-the-current-limitations}

-   **Nomes de sessão:** Sessões nomeadas existem apenas enquanto o processo do servidor está em execução
-   **Suporte a iframes:** Iframes da mesma origem são suportados via `switch_frame`; iframes de origem cruzada não são acessíveis devido às restrições de segurança do navegador
-   **Upload de arquivos:** Não suportado diretamente pelas ferramentas
-   **Áudio/Vídeo:** Não é possível interagir com a reprodução de mídia
-   **Extensões de navegador:** Não suportadas

### Posso usar isso para testes em produção? {#can-i-use-this-for-production-testing}

O WebdriverIO MCP foi projetado para automação interativa assistida por IA. Para testes de CI/CD em produção, considere usar o test runner tradicional do WebdriverIO com controle programático completo.

## Segurança {#security}

### Meus dados estão seguros? {#is-my-data-secure}

O servidor MCP é executado localmente na sua máquina. Toda a automação acontece por meio de conexões locais com o navegador/Appium. Nenhum dado é enviado a servidores externos além daquilo para onde você navega explicitamente.

Ao usar o modo de transporte HTTP (`--http`), o servidor, por padrão, aceita apenas conexões de `localhost`; use `--allowedHosts` e `--allowedOrigins` para controlar o acesso. Consulte [Transport](./transport) para mais detalhes.

### O Claude pode acessar minhas senhas? {#can-claude-access-my-passwords}

O Claude pode ver o conteúdo da página e interagir com os elementos, mas:
-   Senhas em campos `<input type="password">` são mascaradas
-   Você deve evitar automatizar credenciais sensíveis
-   Use contas de teste para automação

## Contribuindo {#contributing}

### Como posso contribuir? {#how-can-i-contribute}

Visite o [repositório no GitHub](https://github.com/webdriverio/mcp) para:
-   Relatar bugs
-   Solicitar funcionalidades
-   Enviar pull requests

### Onde posso obter ajuda? {#where-can-i-get-help}

-   [Discord do WebdriverIO](https://discord.webdriver.io/)
-   [GitHub Issues](https://github.com/webdriverio/mcp/issues)
-   [Documentação do WebdriverIO](https://webdriver.io/)