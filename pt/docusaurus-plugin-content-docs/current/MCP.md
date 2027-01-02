---
id: mcp
title: MCP (Model Context Protocol)
description: "Permita que assistentes de IA automatizem navegadores e aplicativos móveis por meio do servidor MCP do WebdriverIO, incluindo instalação, uso com o Claude e ferramentas disponíveis."
---

## O que ele pode fazer? {#what-can-it-do}

O WebdriverIO MCP é um **servidor Model Context Protocol (MCP)** que permite que assistentes de IA automatizem e interajam com navegadores web e aplicativos móveis.

### Por que o WebdriverIO MCP? {#why-webdriverio-mcp}

-   **Mobile-First**: Diferente de servidores MCP exclusivos para navegadores, o WebdriverIO MCP oferece suporte à automação de aplicativos nativos iOS e Android via Appium
-   **Seletores Multiplataforma**: A detecção inteligente de elementos gera automaticamente várias estratégias de localização (accessibility ID, XPath, UiAutomator, predicates do iOS)
-   **Ecossistema WebdriverIO**: Construído sobre o framework WebdriverIO, testado em batalha, com seu rico ecossistema de services e reporters

Ele fornece uma interface unificada para:

-   🖥️ **Navegadores Desktop** (Chrome, Firefox, Edge, Safari, com interface ou headless)
-   **Aplicativos Electron** (automação do renderer, scripts do processo principal e deeplinks)
-   📱 **Aplicativos Móveis Nativos** (Simuladores iOS / Emuladores Android / Dispositivos Reais via Appium)
-   📳 **Aplicativos Móveis Híbridos** (Alternância de contexto entre Nativo + WebView via Appium)
-   ☁️ **Dispositivos na Nuvem** (nuvens de dispositivos reais e navegadores da BrowserStack, Sauce Labs, TestMu, TestingBot e Digital.ai)

por meio do pacote [`@wdio/mcp`](https://www.npmjs.com/package/@wdio/mcp).

Isso permite que assistentes de IA:

-   **Iniciem e controlem navegadores** com dimensões configuráveis, modo headless e navegação inicial opcional
-   **Naveguem por sites** e interajam com elementos (clicar, digitar, rolar)
-   **Analisem o conteúdo da página** por meio da árvore de acessibilidade e da detecção de elementos visíveis com suporte a paginação
-   **Capturem screenshots** otimizadas automaticamente (redimensionadas, comprimidas para no máximo 1MB)
-   **Gerenciem cookies** para o tratamento de sessões
-   **Controlem dispositivos móveis** incluindo gestos (tocar, deslizar, arrastar e soltar)
-   **Alternem contextos** em aplicativos híbridos entre nativo e webview
-   **Executem scripts** - JavaScript em navegadores, comandos móveis do Appium em dispositivos
-   **Lidem com recursos do dispositivo** como rotação, teclado, geolocalização
-   e muito mais, veja as opções de [Ferramentas](./mcp/tools) e [Configuração](./mcp/configuration)

:::info

OBSERVAÇÃO Para Aplicativos Móveis
A automação móvel requer um servidor Appium em execução com os drivers apropriados instalados. Veja [Pré-requisitos](#prerequisites) para instruções de configuração.

:::

## Instalação {#installation}

A maneira mais fácil de usar o `@wdio/mcp` é via npx, sem nenhuma instalação local:

```sh
npx @wdio/mcp
```

Ou instale-o globalmente:

```sh
npm install -g @wdio/mcp
```

## Uso com o Claude {#usage-with-claude}

Para usar o WebdriverIO MCP com o Claude, modifique o arquivo de configuração:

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

Após adicionar a configuração, reinicie seu harness. As ferramentas do WebdriverIO MCP estarão disponíveis para tarefas de automação de navegadores e dispositivos móveis.

### Uso com o Claude Code {#usage-with-claude-code}

O Claude Code detecta servidores MCP automaticamente. Você pode configurá-lo no `.claude/settings.json` do seu projeto, ou no `.mcp.json`.

Ou adicione-o globalmente ao .claude.json executando:
```bash
claude mcp add --transport stdio wdio-mcp -- npx -y @wdio/mcp
```
Valide executando o comando `/mcp` dentro do claude code.

## Exemplos de Início Rápido {#quick-start-examples}

### Automação de Navegador {#browser-automation}

Peça ao Claude para automatizar tarefas no navegador:

```
"Open Chrome and navigate to https://webdriver.io"
"Click the 'Get Started' button"
"Take a screenshot of the page"
"Find all visible links on the page"
```

### Automação de Aplicativos Móveis {#mobile-app-automation}

Peça ao Claude para automatizar aplicativos móveis:

```
"Start my iOS app on the iPhone 15 simulator"
"Tap the login button"
"Swipe up to scroll down"
"Take a screenshot of the current screen"
```

## Capacidades {#capabilities}

### Automação de Navegador {#browser-automation-1}

| Recurso | Descrição |
|---------|-------------|
| **Gerenciamento de Sessão** | Inicie o Chrome, Firefox, Edge ou Safari em modo com interface/headless com dimensões personalizadas; conecte-se a uma instância existente do Chrome via CDP |
| **Navegação** | Navegue para URLs; gerencie várias abas |
| **Interação com Elementos** | Clique em elementos, digite texto, encontre elementos por vários seletores |
| **Análise de Página** | Obtenha elementos interagíveis (com paginação), árvore de acessibilidade (com filtragem por role) |
| **Screenshots** | Capture screenshots (otimizadas automaticamente para no máximo 1MB) |
| **Rolagem** | Role para cima/baixo por quantidades de pixels configuráveis |
| **Gerenciamento de Cookies** | Obtenha, defina e exclua cookies |
| **Emulação de Dispositivo** | Emule viewports de celular/tablet no navegador (requer BiDi) |
| **Execução de Scripts** | Execute JavaScript personalizado no contexto do navegador |

### Automação de Electron {#electron-automation}

| Recurso | Descrição |
|---------|-------------|
| **Gerenciamento de Sessão** | Inicie um aplicativo Electron com `platform: "electron"`; o esquema de deeplink e a raiz do projeto são definidos na inicialização |
| **Automação do Renderer** | Automatize a interface do renderer do aplicativo |
| **Scripts do Processo Principal** | Execute JavaScript com acesso às APIs do Electron no processo principal |
| **Deeplinks** | Acione deeplinks por meio do aplicativo em execução |
| **Mocking** | Faça mock de funções da API do Electron (requer `enable_tools` para o grupo `mocks`) |

### Automação de Aplicativos Móveis (iOS/Android) {#mobile-app-automation-iosandroid}

| Recurso | Descrição |
|---------|-------------|
| **Gerenciamento de Sessão** | Inicie aplicativos em simuladores, emuladores ou dispositivos reais |
| **Gestos de Toque** | Tocar (elemento ou coordenadas), deslizar, arrastar e soltar |
| **Detecção de Elementos** | Detecção inteligente de elementos com várias estratégias de localização e paginação |
| **Ciclo de Vida do App** | Obtenha o estado do aplicativo (primeiro plano, segundo plano, não em execução, não instalado) |
| **Alternância de Contexto** | Alterne entre contextos nativo e webview em aplicativos híbridos |
| **Controle do Dispositivo** | Rotacionar o dispositivo, controle do teclado, substituição de GPS |
| **Permissões** | Tratamento automático de permissões e alertas |
| **Execução de Scripts** | Execute comandos móveis do Appium (pressKey, deepLink, shell, etc.) |

### Provedores de Nuvem {#cloud-providers}

| Recurso | Descrição |
|---------|-------------|
| **Sessões de Navegador** | Execute sessões de navegador na BrowserStack, Sauce Labs, TestMu, TestingBot ou Digital.ai (Windows, macOS, Linux) |
| **Sessões Móveis** | Execute sessões de aplicativos em dispositivos reais via BrowserStack, Sauce Labs, TestMu, TestingBot ou Digital.ai |
| **Gerenciamento de Apps** | Faça upload de arquivos `.apk`/`.ipa`; liste aplicativos enviados anteriormente em todos os cinco provedores |
| **Túnel Local** | Gerencie automaticamente os binários de túnel específicos de cada provedor para acessar o localhost |
| **Relatórios** | Marque sessões com rótulos de projeto/build/sessão (funciona de forma idêntica em todos os provedores) |

## Pré-requisitos {#prerequisites}

### Automação de Navegador {#browser-automation-2}

-   **Chrome, Firefox, Edge ou Safari** deve estar instalado
-   O WebdriverIO cuida do gerenciamento automatizado de drivers

### Automação Móvel {#mobile-automation}

#### iOS {#ios}

1. **Instale o Xcode** pela Mac App Store
2. **Instale as Xcode Command Line Tools**:
   ```sh
   xcode-select --install
   ```
3. **Instale o Appium**:
   ```sh
   npm install -g appium
   ```
4. **Instale o driver XCUITest**:
   ```sh
   appium driver install xcuitest
   ```
5. **Inicie o servidor Appium**:
   ```sh
   appium
   ```
6. **Para Simuladores**: Abra o Xcode → Window → Devices and Simulators para criar/gerenciar simuladores
7. **Para Dispositivos Reais**: Você precisará do UDID do dispositivo (identificador único de 40 caracteres)

#### Android {#android}

1. **Instale o Android Studio** e configure o Android SDK
2. **Defina as variáveis de ambiente**:
   ```sh
   export ANDROID_HOME=$HOME/Library/Android/sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   ```
3. **Instale o Appium**:
   ```sh
   npm install -g appium
   ```
4. **Instale o driver UiAutomator2**:
   ```sh
   appium driver install uiautomator2
   ```
5. **Inicie o servidor Appium**:
   ```sh
   appium
   ```
6. **Crie um emulador** via Android Studio → Virtual Device Manager
7. **Inicie o emulador** antes de executar os testes

## Arquitetura {#architecture}

### Como Funciona {#how-it-works}

O WebdriverIO MCP atua como uma ponte entre assistentes de IA e a automação de navegadores/dispositivos móveis:

```
┌─────────────────┐     MCP Protocol      ┌─────────────────┐
│  Claude Desktop │ ◄──────────────────►  │    @wdio/mcp    │
│  or Claude Code │   (stdio or HTTP)     │     Server      │
└─────────────────┘                       └────────┬────────┘
                                                   │
                                             WebDriverIO API
                                                   │
                    ┌──────────────────────────────┼──────────────────────────────┐
                    │                              │                              │
            ┌───────▼───────┐             ┌───────▼───────┐             ┌───────▼───────┐
            │    Browser    │             │    Appium     │             │   Cloud        │
            │ (local/CDP)   │             │  (iOS/Android)│             │   Providers    │
            └───────────────┘             └───────────────┘             └───────────────┘
```

### Gerenciamento de Sessão {#session-management}

-   **Múltiplas sessões nomeadas**: dê um `name` a uma sessão em `start_session` ou `attach_session`, e ela será executada junto com as outras quando iniciada com `onExisting: "keep"`. Sem `keep`, uma nova sessão substitui a ativa
-   **Direcionamento**: todas as ferramentas, exceto as que não dependem de sessão (`start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs`, `enable_tools`), aceitam um argumento `session` com o nome ou ID de uma sessão. Sem ele, a ferramenta usa a sessão padrão. Os resultados recebem o prefixo `[session: name (id8)]` quando um alvo é informado ou quando há mais de uma sessão ativa
-   **O estado da sessão** é mantido globalmente entre as chamadas de ferramentas
-   **Desconexão automática**: Sessões com estado preservado (`noReset: true`) são desconectadas automaticamente ao fechar

### Detecção de Elementos {#element-detection}

#### Navegador (Web) {#browser-web}

-   Usa um script de navegador otimizado para encontrar todos os elementos visíveis e interagíveis
-   Retorna elementos com seletores CSS, IDs, classes e informações ARIA
-   Suporta filtragem por viewport e paginação

#### Móvel (Aplicativos Nativos) {#mobile-native-apps}

-   Usa análise eficiente do XML do page source (2 chamadas HTTP vs 600+ em consultas tradicionais)
-   Classificação de elementos específica da plataforma para Android e iOS
-   Gera várias estratégias de localização por elemento:
    -   Accessibility ID (multiplataforma, mais estável)
    -   Resource ID / atributo Name
    -   Correspondência por Text / Label
    -   XPath (completo e simplificado)
    -   UiAutomator (Android) / Predicates (iOS)

## Sintaxe de Seletores {#selector-syntax}

O servidor MCP suporta várias estratégias de seletores. Veja [Seletores](./mcp/selectors) para a documentação detalhada.

### Web (CSS/XPath) {#web-cssxpath}

```
# Seletores CSS
button.my-class
#element-id
[data-testid="login"]

# XPath
//button[@class='submit']
//a[contains(text(), 'Click')]

# Seletores de Texto (específicos do WebdriverIO)
button=Exact Button Text
a*=Partial Link Text
```

### Móvel (Multiplataforma) {#mobile-cross-platform}

```
# Accessibility ID (recomendado - funciona no iOS e Android)
~loginButton

# Android UiAutomator
android=new UiSelector().text("Login")

# iOS Predicate String
-ios predicate string:label == "Login"

# iOS Class Chain
-ios class chain:**/XCUIElementTypeButton[`label == "Login"`]

# XPath (funciona em ambas as plataformas)
//android.widget.Button[@text="Login"]
//XCUIElementTypeButton[@label="Login"]
```

## Ferramentas Disponíveis {#available-tools}

O servidor MCP fornece 42 ferramentas para automação de navegadores, Electron e dispositivos móveis. Veja [Ferramentas](./mcp/tools) para a referência completa, incluindo quais ferramentas ficam ocultas até que um grupo seja habilitado com `enable_tools` (veja [Visibilidade das ferramentas](./mcp/tools#tool-visibility)).

### Fluxo de Trabalho Recomendado {#recommended-workflow}

1. Tire um `snapshot` para ler a página. Suas refs, como `e12`, são o que as outras ferramentas aceitam como seletores.
2. Atue sobre essas refs com `click_element`, `set_value` ou `select_option`.
3. Para vários passos em sequência, como preencher um formulário e depois enviá-lo, envie uma única chamada `perform_actions` em vez de uma chamada por passo.

As refs do resultado mais recente permanecem válidas até que a página mude. Depois disso, tire um novo snapshot.

| Ferramenta | Plataforma | Descrição |
|------|----------|-------------|
| `start_session` | all | Inicia uma sessão de navegador, Electron ou móvel (local ou em provedor de nuvem) |
| `attach_session` | all | Conecta-se a uma sessão existente do WebDriver ou Appium por ID ou nome (grupo `attach`) |
| `close_session` | all | Fecha ou desconecta de uma sessão |
| `launch_chrome` | browser | Abre o Chrome com depuração remota para conexão via CDP (grupo `attach`) |
| `navigate` | browser | Carrega uma URL na aba atual |
| `get_tabs` | browser | Lista todas as abas abertas |
| `switch_tab` | browser | Foca uma aba por handle ou índice |
| `switch_frame` | browser | Entra em um iframe por seletor, ou volta para o nível superior |
| `scroll` | browser | Rola a página para cima ou para baixo |
| `click_element` | all | Clica em um elemento (ref ou seletor) |
| `set_value` | all | Substitui o texto de um input (ref ou seletor) |
| `select_option` | browser | Seleciona uma opção de `<select>` pelo seu texto |
| `press_key` | browser | Pressiona uma tecla ou combinação no elemento focado |
| `perform_actions` | all | Executa vários passos de click, fill, select, check, uncheck ou press em uma única chamada |
| `snapshot` | all | Árvore de acessibilidade com refs para a página ou tela do aplicativo |
| `get_elements` | ios, android, electron | Obtém elementos interagíveis (com filtragem + paginação) (grupo `elements`) |
| `get_accessibility_tree` | electron | Obtém a árvore de acessibilidade (com filtragem por role) |
| `get_screenshot` | all | Captura screenshot (otimizada automaticamente) |
| `get_cookies` | browser | Obtém todos os cookies ou um cookie específico (grupo `cookies`) |
| `set_cookie` | browser | Define um cookie do navegador (grupo `cookies`) |
| `delete_cookies` | browser | Exclui todos os cookies ou um deles (grupo `cookies`) |
| `emulate_device` | browser | Emula o viewport de um dispositivo celular/tablet (grupo `device`) |
| `set_geolocation` | all | Substitui as coordenadas de GPS do dispositivo (grupo `device`) |
| `execute_script` | all | Executa JavaScript (navegador) ou comandos do Appium (móvel) |
| `execute_electron_script` | electron | Executa JavaScript no processo principal do Electron |
| `trigger_electron_deeplink` | electron | Aciona um deeplink por meio do aplicativo Electron em execução |
| `mock` | all | Faz mock de requisições do navegador ou de APIs do Electron (grupo `mocks`) |
| `get_mock_calls` | all | Lê as chamadas registradas de um mock (grupo `mocks`) |
| `manage_mock` | all | Limpa, reinicia ou restaura um mock (grupo `mocks`) |
| `open_web_extension` | browser | Instala uma extensão web e abre uma de suas páginas (grupo `extensions`) |
| `query_docs` | all | Pesquisa a documentação do WebdriverIO por palavra-chave |
| `tap_element` | mobile | Toca em um elemento ou em coordenadas da tela |
| `swipe` | mobile | Gesto de deslizar em uma direção |
| `drag_and_drop` | mobile | Arrasta entre elementos ou coordenadas |
| `get_contexts` | mobile | Lista os contextos nativo/webview disponíveis |
| `switch_context` | mobile | Alterna entre contextos nativo e webview |
| `rotate_device` | mobile | Rotaciona para retrato ou paisagem |
| `hide_keyboard` | mobile | Fecha o teclado virtual |
| `get_app_state` | mobile | Obtém o estado do ciclo de vida do aplicativo |
| `list_apps` | cloud | Lista aplicativos enviados (BrowserStack, Sauce Labs, TestMu, TestingBot, Digital.ai) (grupo `cloud-apps`) |
| `upload_app` | cloud | Faz upload de um `.apk`/`.ipa` para um provedor de nuvem (grupo `cloud-apps`) |
| `enable_tools` | all | Exibe as ferramentas ocultas de um ou mais grupos |

## Recursos MCP {#mcp-resources}

Além das ferramentas, o servidor expõe o estado da sessão em tempo real como recursos MCP. Veja [Recursos](./mcp/resources) para a referência completa.

| URI do Recurso | Descrição |
|-------------|-------------|
| `wdio://sessions` | Índice de todas as sessões |
| `wdio://session/current/elements` | Elementos interagíveis (preferível à screenshot) |
| `wdio://session/current/screenshot` | Screenshot em base64 |
| `wdio://session/current/accessibility` | Árvore de acessibilidade |
| `wdio://session/current/cookies` | Cookies do navegador |
| `wdio://session/current/tabs` | Abas abertas do navegador |
| `wdio://session/current/contexts` | Contextos móveis disponíveis |
| `wdio://session/current/context` | Contexto móvel ativo |
| `wdio://session/current/app-state/{bundleId}` | Estado do ciclo de vida do aplicativo móvel |
| `wdio://session/current/geolocation` | Substituição de GPS atual |
| `wdio://session/current/logs` | Logs da sessão (console do navegador, logcat, crashlog) |
| `wdio://session/current/capabilities` | Capabilities brutas do WebDriver |
| `wdio://session/current/code` | JS do WebdriverIO gerado |
| `wdio://session/current/steps` | Log de passos da sessão |
| `wdio://session/{sessionId}/code` | JS gerado para sessão anterior |
| `wdio://session/{sessionId}/steps` | Passos de sessão anterior |
| `wdio://browserstack/local-binary` | Instruções de configuração do BrowserStack Local |
| `wdio://saucelabs/local-binary` | Instruções de configuração do Sauce Connect Proxy |
| `wdio://testmu/local-binary` | Instruções de configuração do TestMu Tunnel |
| `wdio://testingbot/local-binary` | Instruções de configuração do TestingBot Tunnel |

## Tratamento Automático {#automatic-handling}

### Permissões {#permissions}

Por padrão, o servidor MCP concede automaticamente as permissões do aplicativo (`autoGrantPermissions: true`), eliminando a necessidade de lidar manualmente com diálogos de permissão durante a automação.

### Alertas do Sistema {#system-alerts}

Alertas do sistema (como "Permitir notificações?") são aceitos automaticamente por padrão (`autoAcceptAlerts: true`). Isso pode ser configurado para recusá-los com `autoDismissAlerts: true`.

## Transporte {#transport}

Por padrão, o servidor é executado via **stdio** (iniciado como um subprocesso pelo cliente de IA). Para clientes que não suportam MCP baseado em subprocesso (llama.cpp, modo seguro do Codex), use o **transporte HTTP**:

```bash
npx @wdio/mcp --http --port 3000
```

Veja [Transporte](./mcp/transport) para todas as opções, incluindo `--allowedHosts` e `--allowedOrigins`.

## Otimização de Desempenho {#performance-optimization}

O servidor MCP é otimizado para uma comunicação eficiente com assistentes de IA:

-   **Formato TOON**: Usa Token-Oriented Object Notation para um uso mínimo de tokens
-   **Análise de XML**: A detecção de elementos móveis usa 2 chamadas HTTP (vs 600+ tradicionalmente)
-   **Compressão de Screenshots**: Imagens são comprimidas automaticamente para no máximo 1MB
-   **Filtragem por Viewport**: Apenas elementos visíveis são retornados por padrão
-   **Paginação**: Listas grandes de elementos podem ser paginadas para reduzir o tamanho da resposta

## Tratamento de Erros {#error-handling}

Todas as ferramentas são projetadas com um tratamento de erros robusto:

-   Erros são retornados como conteúdo de texto (nunca lançados), mantendo a estabilidade do protocolo MCP
-   Mensagens de erro descritivas ajudam a diagnosticar problemas
-   O estado da sessão é preservado mesmo quando operações individuais falham

## Casos de Uso {#use-cases}

### Garantia de Qualidade {#quality-assurance}

-   Execução de casos de teste com IA
-   Testes de regressão visual com screenshots
-   Auditoria de acessibilidade via análise da árvore de acessibilidade

### Web Scraping e Extração de Dados {#web-scraping--data-extraction}

-   Navegar por fluxos complexos de várias páginas
-   Extrair dados estruturados de conteúdo dinâmico
-   Lidar com autenticação e gerenciamento de sessão

### Testes de Aplicativos Móveis {#mobile-app-testing}

-   Automação de testes multiplataforma (iOS + Android)
-   Validação de fluxos de onboarding
-   Testes de deep linking e navegação

### Testes de Integração {#integration-testing}

-   Testes de fluxo de trabalho de ponta a ponta
-   Verificação de integração entre API + UI
-   Verificações de consistência entre plataformas

## Solução de Problemas {#troubleshooting}

### O navegador não inicia {#browser-wont-start}

-   Certifique-se de que o navegador de destino está instalado
-   Verifique se nenhum outro processo está usando a porta de depuração padrão (9222)
-   Tente o modo headless caso ocorram problemas de exibição

### Falha na conexão com o Appium {#appium-connection-failed}

-   Verifique se o servidor Appium está em execução (`appium`)
-   Verifique o host e a porta do Appium em `appiumConfig`
-   Certifique-se de que o driver apropriado está instalado (`appium driver list`)

### Problemas com o Simulador iOS {#ios-simulator-issues}

-   Certifique-se de que o Xcode está instalado e atualizado
-   Verifique se os simuladores estão disponíveis (`xcrun simctl list devices`)
-   Para dispositivos reais, verifique se o UDID está correto

### Problemas com o Emulador Android {#android-emulator-issues}

-   Certifique-se de que o Android SDK está configurado corretamente
-   Verifique se o emulador está em execução (`adb devices`)
-   Verifique se a variável de ambiente `ANDROID_HOME` está definida

## Recursos {#resources}

-   [Referência de Ferramentas](./mcp/tools) - Lista completa de ferramentas disponíveis
-   [Referência de Recursos](./mcp/resources) - Recursos MCP para o estado da sessão em tempo real
-   [Guia de Seletores](./mcp/selectors) - Documentação da sintaxe de seletores
-   [Configuração](./mcp/configuration) - Opções de configuração
-   [Transporte](./mcp/transport) - Configuração do transporte HTTP
-   [Provedores de Nuvem](./mcp/cloud-providers) - Integração com as nuvens da BrowserStack, Sauce Labs, TestMu e TestingBot
-   [FAQ](./mcp/faq) - Perguntas frequentes
-   [Repositório no GitHub](https://github.com/webdriverio/mcp) - Código-fonte e issues
-   [Pacote no NPM](https://www.npmjs.com/package/@wdio/mcp) - Pacote no npm
-   [Model Context Protocol](https://modelcontextprotocol.io/) - Especificação do MCP