---
id: configuration
title: Configuração
description: "Configure o servidor MCP do WebdriverIO, incluindo opções de sessão, navegador, dispositivos móveis, provedores de nuvem, detecção de elementos e Appium."
---

Esta página documenta todas as opções de configuração do servidor MCP do WebdriverIO.

## Configuração do Servidor MCP {#mcp-server-configuration}

O servidor MCP é configurado por meio de arquivos de configuração ou comandos.

### Configuração Básica {#basic-configuration}

Edite seu arquivo de configuração do MCP (por exemplo, `./.mcp.json`) e adicione o seguinte:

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

## Variáveis de Ambiente {#environment-variables}

O servidor lê estas variáveis do ambiente que o inicia.

| Variável                | Padrão        | Descrição                                                                                                                                                                                                                                                                                    |
| ----------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WDIO_MCP_TOOLS`        | não definida  | Defina como `all` para listar todas as ferramentas desde a inicialização. Por padrão, ferramentas que não se aplicam à plataforma da sessão atual, e ferramentas em grupos opcionais, permanecem ocultas até que uma sessão correspondente seja iniciada ou o cliente chame `enable_tools`. Use `all` para clientes que ignoram mudanças na lista de ferramentas. |
| `WDIO_MCP_NETWORK_LOGS` | `none`        | `networkLogs` padrão para `start_session`: `none`, `failures` ou `all`. Um argumento `networkLogs` na chamada o sobrescreve. Um valor inválido faz a inicialização do servidor falhar.                                                                                                       |
| `WDIO_MCP_CACHE_DIR`    | `~/.wdio-mcp` | Diretório para o corpus de documentação do WebdriverIO em cache usado por `query_docs` e pelos recursos `wdio://docs/*`.                                                                                                                                                                      |
| `APPIUM_URL`            | `127.0.0.1`   | Nome do host do servidor Appium local, sem o esquema.                                                                                                                                                                                                                                        |
| `APPIUM_URL_PORT`       | `4723`        | Porta do servidor Appium local.                                                                                                                                                                                                                                                              |
| `APPIUM_PATH`           | `/`           | Caminho base do servidor Appium local.                                                                                                                                                                                                                                                       |
| `APPIUM_PROTOCOL`       | `http`        | Protocolo do servidor Appium local.                                                                                                                                                                                                                                                          |

`appiumConfig` em `start_session` sobrescreve os valores `APPIUM_*` para aquela sessão.

## Opções de Sessão {#session-options}

Todas as opções de sessão são passadas para a ferramenta `start_session`. Existe uma única ferramenta unificada para sessões de navegador e de dispositivos móveis; o parâmetro `platform` determina o tipo de sessão.

### Opções Comuns {#common-options}

#### `platform` {#platform}

<Option type={`"browser" | "electron" | "ios" | "android"`} required="Sim">

A plataforma a ser automatizada. Consulte [Opções de Sessão Electron](#electron-session-options) para `"electron"`.

</Option>
#### `provider` {#provider}

<Option type={`"local" | "browserstack" | "saucelabs" | "testmu" | "testingbot" | "digitalai" | "external"`} default={`"local"`} required="Não">

Onde a sessão é executada. Use o nome de um provedor de nuvem para dispositivos remotos; cada um requer suas próprias variáveis de ambiente. Use `external` para qualquer endpoint W3C WebDriver. Consulte [Provedores de Nuvem](./cloud-providers) para mais detalhes.

</Option>
## Opções de Sessão de Navegador {#browser-session-options}

Opções para sessões com `platform: "browser"`.

### `browser` {#browser}

<Option type={`"chrome" | "firefox" | "edge" | "safari"`} required="Sim (para a plataforma browser)">

Navegador a ser iniciado.

</Option>
### `browserVersion` {#browserversion}

<Option type="string" default={`"latest"`} required="Não">

Versão do navegador. Apenas para provedores de nuvem (padrão: latest).

</Option>
### `os` / `osVersion` {#os--osversion}

<Option type="string" required="Não">

Sistema operacional para sessões de navegador em provedores de nuvem. Os valores são nativos do provedor e repassados sem alterações; consulte [Valores de sistema operacional](./cloud-providers#operating-system-values).

</Option>
### `headless` {#headless}

<Option type="boolean" default="true" required="Não">

Executa o navegador no modo headless (sem janela visível). Defina como `false` para ver o navegador.

</Option>
### `windowWidth` {#windowwidth}

<Option type="number" default="1280" required="Não">

-   **Intervalo:** `400` - `3840`

Largura inicial da janela do navegador em pixels.

</Option>
### `windowHeight` {#windowheight}

<Option type="number" default="800" required="Não">

-   **Intervalo:** `400` - `2160`

Altura inicial da janela do navegador em pixels.

</Option>
### `navigationUrl` {#navigationurl}

<Option type="string" required="Não">

URL para a qual navegar imediatamente após iniciar o navegador. Mais eficiente do que chamar `start_session` seguido de `navigate` separadamente.

</Option>
### `attach` {#attach}

<Option type="boolean" default="false" required="Não">

Conecta-se a uma instância existente do Chrome em vez de iniciar uma nova. Use após `launch_chrome` para conectar via CDP.

</Option>
### `attachConfig` {#attachconfig}

<Option type={`{ port?: number; host?: string }`} default={`{ port: 9222, host: "localhost" }`} required="Não">

Configuração da conexão de depuração remota do Chrome. Aplica-se apenas quando `attach: true`.

</Option>
## Opções de Sessão Mobile {#mobile-session-options}

Opções para sessões com `platform: "ios"` ou `platform: "android"`.

### `deviceName` {#devicename}

<Option type="string" required="Sim (para plataformas mobile)">

Nome do dispositivo, simulador ou emulador.

**Exemplos:**
-   Simulador iOS: `"iPhone 16"`, `"iPad Air (5th generation)"`
-   Emulador Android: `"Pixel 7"`, `"Nexus 5X"`
-   Dispositivo real: o nome do dispositivo conforme exibido no seu sistema

</Option>
### `platformVersion` {#platformversion}

<Option type="string" required="Não">

Versão do sistema operacional do dispositivo/simulador/emulador (por exemplo, `"18.0"` para iOS, `"14"` para Android).

</Option>
### `automationName` {#automationname}

<Option type={`"XCUITest" | "UiAutomator2"`} required="Não">

Driver de automação. O padrão é `XCUITest` para iOS e `UiAutomator2` para Android.

</Option>
### `udid` {#udid}

<Option type="string" required="Não (Obrigatório para dispositivos iOS reais)">

Identificador Único do Dispositivo (UDID). Obrigatório para dispositivos iOS reais (identificador de 40 caracteres).

**Encontrando o UDID:**
-   **iOS:** Conecte o dispositivo, abra o Finder, clique no dispositivo → Número de Série (clique para revelar o UDID)
-   **Android:** Execute `adb devices` no terminal

</Option>
### `appPath` {#apppath}

<Option type="string" required="Não">

Caminho para o arquivo do aplicativo a ser instalado e iniciado.

**Formatos suportados:**
-   Simulador iOS: diretório `.app`
-   Dispositivo iOS real: arquivo `.ipa`
-   Android: arquivo `.apk`

É necessário fornecer `appPath` ou `noReset: true` para conectar a um aplicativo que já esteja em execução.

</Option>
### `app` {#app}

<Option type="string" required="Não">

URL do aplicativo no provedor de nuvem (`bs://...` para BrowserStack, `storage:filename=` para Sauce Labs, `lt://...` para TestMu, app_url do TestingBot, `cloud:<name>` para Digital.ai) ou `customId`. Usado em vez de `appPath` para sessões mobile na nuvem.

</Option>
### `appWaitActivity` {#appwaitactivity}

<Option type="string" required="Não (apenas Android)">

Activity a aguardar na inicialização do aplicativo. Se não for especificada, a activity principal/launcher do aplicativo é usada.

**Exemplo:** `"com.example.app.MainActivity"`

</Option>
### Opções de Estado da Sessão {#session-state-options}

#### `noReset` {#noreset}

<Option type="boolean" required="Não">

Preserva o estado do aplicativo entre sessões. Quando `true`:
-   Os dados do aplicativo são preservados (estado de login, preferências etc.)
-   A sessão será **desconectada** (detach) em vez de encerrada (mantém o aplicativo em execução)
-   Pode ser usado sem `appPath` para conectar a um aplicativo que já esteja em execução

</Option>
#### `fullReset` {#fullreset}

<Option type="boolean" required="Não">

Redefine completamente o aplicativo antes da sessão:
-   iOS: Desinstala e reinstala o aplicativo
-   Android: Limpa os dados e o cache do aplicativo

Defina `fullReset: false` com `noReset: true` para preservar completamente o estado do aplicativo.

</Option>
### Timeout da Sessão {#session-timeout}

#### `newCommandTimeout` {#newcommandtimeout}

<Option type="number" default="300" required="Não">

Quanto tempo (em segundos) o Appium aguardará por um novo comando antes de encerrar a sessão. Aumente para sessões de depuração mais longas.

</Option>
### Tratamento Automático {#automatic-handling}

#### `autoGrantPermissions` {#autograntpermissions}

<Option type="boolean" default="true" required="Não">

Concede automaticamente as permissões do aplicativo na instalação/inicialização (câmera, microfone, localização etc.).

:::note Apenas Android
Esta opção afeta principalmente o Android. As permissões do iOS precisam ser tratadas de forma diferente devido a restrições do sistema.
:::

</Option>
#### `autoAcceptAlerts` {#autoacceptalerts}

<Option type="boolean" default="true" required="Não">

Aceita automaticamente alertas do sistema (diálogos) durante a automação ("Permitir notificações?" etc.).

</Option>
#### `autoDismissAlerts` {#autodismissalerts}

<Option type="boolean" default="false" required="Não">

Dispensa os alertas do sistema em vez de aceitá-los. Tem precedência sobre `autoAcceptAlerts` quando `true`.

</Option>
### Conexão com o Servidor Appium {#appium-server-connection}

Sobrescreva a conexão com o servidor Appium por sessão usando `appiumConfig`:

```js
start_session({
  platform: "ios",
  deviceName: "iPhone 16",
  appPath: "/path/to/app.app",
  appiumConfig: { host: "192.168.1.100", port: 4724, path: "/wd/hub" }
})
```

#### `appiumConfig` {#appiumconfig}

<Option type={`{ host?: string; port?: number; path?: string; protocol?: string }`} required="Não">

Conexão com o servidor Appium. O padrão são as variáveis de ambiente `APPIUM_*`, ou `{ host: "127.0.0.1", port: 4723, path: "/" }` quando elas não estão definidas.

</Option>
## Opções de Sessão Electron {#electron-session-options}

Opções para sessões com `platform: "electron"`. O Electron é executado apenas localmente (`provider: "local"`), e o servidor gerencia seu ciclo de vida: não é possível se conectar (attach) a sessões Electron, e `close_session` não consegue desconectá-las (detach).

Aponte a sessão para o aplicativo com `electronRootDir`, ou com `capabilities` contendo `wdio:electronServiceOptions` com `appBinaryPath` ou `appEntryPoint`.

### `electronRootDir` {#electronrootdir}

<Option type="string" required="Condicional">

Raiz do projeto usada para descobrir a configuração do Electron Builder ou Forge. Obrigatório, a menos que `capabilities` defina `wdio:electronServiceOptions` com `appBinaryPath` ou `appEntryPoint`.

</Option>
### `electronDeeplinkScheme` {#electrondeeplinkscheme}

<Option type="string" required="Não">

Esquema de URI sem os dois-pontos (por exemplo, `myapp`) que `trigger_electron_deeplink` usa. Armazenado em letras minúsculas.

</Option>
## Opções de Provedores de Nuvem {#cloud-provider-options}

### Credenciais {#credentials}

Cada provedor de nuvem requer suas próprias variáveis de ambiente:

| Provedor     | Variável de Usuário          | Variável de Chave de Acesso |
| ------------ | ---------------------------- | --------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY`   |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`          |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`         |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`         |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (host) | `DIGITALAI_ACCESS_KEY`      |

Defina-as antes de iniciar o servidor MCP.

### `region` {#region}

<Option type={`"us-west-1" | "eu-central-1" | "apac-southeast-1"`} default={`"eu-central-1"`} required="Não">

Região do data center da Sauce Labs. Ignorado para outros provedores.

</Option>
### `tunnel` {#tunnel}

<Option type={`boolean | "external"`} default="false" required="Não">

Habilita o roteamento por túnel local para sessões em provedores de nuvem (acesso a localhost, ambientes de staging, serviços internos). Apenas BrowserStack, Sauce Labs, TestMu e TestingBot iniciam túneis; o Digital.ai não tem suporte a túneis, então a flag não tem efeito nele.

-   `true` — Inicia automaticamente o túnel antes da sessão e o encerra ao fechar
-   `"external"` — O túnel já está em execução externamente; define apenas as flags apropriadas para o provedor

Antes de usar `true`, leia o recurso de binário local do provedor (`wdio://browserstack/local-binary`, `wdio://saucelabs/local-binary`, `wdio://testmu/local-binary` ou `wdio://testingbot/local-binary`) para obter instruções de configuração específicas para seu sistema operacional e arquitetura.

</Option>
### `tunnelName` {#tunnelname}

<Option type="string" required="Não">

Nome identificador do túnel. Obrigatório quando `tunnel: "external"` para corresponder ao túnel em execução. Quando `tunnel: true`, um nome único é gerado automaticamente se não for fornecido.

</Option>
### `reporting` {#reporting}

<Option type={`{ project?: string; build?: string; session?: string }`} required="Não">

Rótulos de sessão do provedor de nuvem visíveis no painel do provedor. Funciona de forma idêntica no BrowserStack, Sauce Labs, TestMu e TestingBot. O Digital.ai usa o rótulo da sessão, ou o rótulo do projeto quando nenhum estiver definido, como nome do teste; `build` não é enviado.

</Option>
### `trace` {#trace}

<Option type="boolean" default="false" required="Não">

Habilita a gravação de traces. Quando a sessão é encerrada, ou quando um `start_session` posterior a substitui, o servidor grava um zip compatível com o Playwright em `.trace/` no diretório de trabalho, chamado `<timestamp>-<id8>.zip`. `<timestamp>` é o horário ISO com `:` e `.` substituídos por `-`, e `<id8>` são os primeiros oito caracteres do ID da sessão. Consulte [Visualizando Traces](#viewing-traces).

</Option>
## Opções de Detecção de Elementos {#element-detection-options}

Opções para a ferramenta `get_elements`.

### `inViewportOnly` {#inviewportonly}

<Option type="boolean" default="false" required="Não">

Retorna apenas os elementos visíveis na viewport atual. Defina como `true` para reduzir os resultados em páginas longas.

</Option>
### `includeContainers` {#includecontainers}

<Option type="boolean" default="false" required="Não">

Inclui elementos de contêiner/layout nos resultados:

**Contêineres Android:** `ViewGroup`, `FrameLayout`, `LinearLayout`, `RelativeLayout`, `ConstraintLayout`, `ScrollView`, `RecyclerView`

**Contêineres iOS:** `View`, `StackView`, `CollectionView`, `ScrollView`, `TableView`

</Option>
### `includeBounds` {#includebounds}

<Option type="boolean" default="false" required="Não">

Inclui as coordenadas da caixa delimitadora do elemento (x, y, largura, altura) na resposta.

</Option>
### Paginação {#pagination}

#### `limit` {#limit}

<Option type="number" default="0 (ilimitado)" required="Não">

Número máximo de elementos a retornar.

</Option>
#### `offset` {#offset}

<Option type="number" default="0" required="Não">

Número de elementos a pular antes de retornar os resultados.

**Exemplo:** Obter os elementos 21–40:
```text
Get elements with limit 20 and offset 20
```

</Option>
## Opções da Árvore de Acessibilidade {#accessibility-tree-options}

Opções para a ferramenta `get_accessibility_tree`, que é listada apenas para sessões Electron. Navegadores usam `snapshot`.

### `limit` {#limit-1}

<Option type="number" default="0 (ilimitado)" required="Não">

Número máximo de nós a retornar.

</Option>
### `offset` {#offset-1}

<Option type="number" default="0" required="Não">

Número de nós a pular para paginação.

</Option>
### `roles` {#roles}

<Option type="string[]" default="Todos os papéis" required="Não">

Filtra por papéis (roles) de acessibilidade específicos.

**Papéis comuns:** `button`, `link`, `textbox`, `checkbox`, `radio`, `heading`, `img`, `listitem`

**Exemplo:** Obter apenas botões e links:
```text
Get accessibility tree filtered to button and link roles
```

</Option>
## Captura de Tela {#screenshot}

A ferramenta `get_screenshot` não recebe parâmetros. As capturas de tela são processadas automaticamente:

| Otimização          | Valor    | Descrição                                                   |
| ------------------- | -------- | ----------------------------------------------------------- |
| Dimensão máxima     | 2000px   | Imagens maiores que 2000px são reduzidas                    |
| Tamanho máximo      | 1MB      | Imagens são comprimidas para ficar abaixo de 1MB            |
| Formato             | PNG/JPEG | PNG com compressão máxima; JPEG se necessário pelo tamanho  |

## Visualizando Traces {#viewing-traces}

`wdio-show-trace` é um binário do pacote `@wdio/mcp`. Ele serve um zip de trace em uma porta local e o abre no visualizador de traces em [player.vibium.dev](https://player.vibium.dev).

```sh
# Newest zip in ./.trace
npx -p @wdio/mcp wdio-show-trace

# A specific zip
npx -p @wdio/mcp wdio-show-trace path/to/trace.zip
```

Sem um caminho, ele abre o `.zip` mais recente em `./.trace` pela data de modificação. Pressione Ctrl+C para parar o servidor.

## Comportamento da Sessão {#session-behavior}

### Tipos de Sessão {#session-types}

| Tipo       | Descrição                  | Detach Automático                            |
| ---------- | -------------------------- | -------------------------------------------- |
| `browser`  | Sessão de navegador        | Não                                          |
| `electron` | Sessão de aplicativo Electron | Não                                       |
| `ios`      | Sessão de aplicativo iOS   | Sim (se `noReset: true` ou sem `appPath`)    |
| `android`  | Sessão de aplicativo Android | Sim (se `noReset: true` ou sem `appPath`)  |

### Sessões Nomeadas {#named-sessions}

O servidor pode executar várias sessões ao mesmo tempo. Toda sessão tem um ID de sessão e também pode ter um nome.

-   Dê um `name` a uma sessão em `start_session` ou `attach_session`. Os nomes devem ser únicos entre as sessões ativas.
-   `onExisting: "close"` (padrão) substitui a sessão ativa. `onExisting: "keep"` mantém as sessões existentes em execução. Uma sessão mantida não se torna a padrão quando já existe uma, então direcione-a pelo nome.
-   Passe `session` (um nome ou um ID de sessão) para qualquer ferramenta para direcioná-la àquela sessão. Sem isso, a ferramenta atua na sessão padrão.
-   Os resultados de uma chamada direcionada, ou de qualquer chamada enquanto houver mais de uma sessão ativa, começam com `[session: <name> (<id8>)]`. Sessões sem nome exibem `[session: <id8>]`.
-   Uma ferramenta que não se aplica à plataforma de uma sessão retorna um erro para aquela sessão.
-   Os nomes duram apenas enquanto o processo do servidor estiver em execução.

```js
start_session({ name: "shop", platform: "browser", browser: "chrome", navigationUrl: "https://example.com" })
start_session({ name: "admin", onExisting: "keep", platform: "browser", browser: "firefox" })
snapshot({ session: "admin" })
```

### Detach vs Close {#detach-vs-close}

| Ação              | `detach: false` (Close)                  | `detach: true` (Detach)                           |
| ----------------- | ---------------------------------------- | ------------------------------------------------- |
| Navegador         | Fecha o navegador completamente          | Mantém o navegador em execução, desconecta o WebDriver |
| Aplicativo Mobile | Encerra o aplicativo                     | Mantém o aplicativo em execução no estado atual   |
| Caso de Uso       | Ambiente limpo para a próxima sessão     | Preservar estado, inspeção manual                 |

## Considerações de Desempenho {#performance-considerations}

### Automação de Navegador {#browser-automation}

-   O **modo headless** é mais rápido, mas não renderiza elementos visuais
-   **Tamanhos de janela menores** reduzem o tempo de captura de tela
-   A **detecção de elementos** é otimizada com uma única execução de script
-   A **otimização de capturas de tela** mantém as imagens abaixo de 1MB para um processamento eficiente

### Automação Mobile {#mobile-automation}

-   A **análise do XML do page source** usa apenas 2 chamadas HTTP (vs 600+ em consultas tradicionais de elementos)
-   **Seletores de Accessibility ID** são os mais rápidos e confiáveis
-   **Seletores XPath** são os mais lentos; use apenas como último recurso
-   A **paginação** (`limit` e `offset`) reduz o uso de tokens em telas com muitos elementos

### Dicas de Uso de Tokens {#token-usage-tips}

| Configuração               | Impacto                                                    |
| -------------------------- | ---------------------------------------------------------- |
| `inViewportOnly: true`     | Filtra elementos fora da tela, reduzindo o tamanho da resposta |
| `includeContainers: false` | Exclui elementos de layout (ViewGroup etc.)                |
| `includeBounds: false`     | Omite os dados de x/y/largura/altura                       |
| `limit` com paginação      | Processa elementos em lotes em vez de todos de uma vez     |

## Configuração do Servidor Appium {#appium-server-setup}

Antes de usar a automação mobile, certifique-se de que o Appium está configurado corretamente.

### Configuração Básica {#basic-setup}

```sh
# Instalar o Appium globalmente
npm install -g appium

# Instalar os drivers
appium driver install xcuitest    # iOS
appium driver install uiautomator2  # Android

# Iniciar o servidor
appium
```

### Configuração Personalizada do Servidor {#custom-server-configuration}

```sh
# Iniciar com host e porta personalizados
appium --address 0.0.0.0 --port 4724

# Iniciar com logs
appium --log-level debug

# Iniciar com um caminho base específico
appium --base-path /wd/hub
```

### Verificar a Instalação {#verify-installation}

```sh
# Verificar os drivers instalados
appium driver list --installed

# Verificar a versão do Appium
appium --version

# Testar a conexão
curl http://localhost:4723/status
```

## Solução de Problemas de Configuração {#troubleshooting-configuration}

### O Servidor MCP Não Inicia {#mcp-server-not-starting}

1. Verifique se o npm/npx está instalado: `npm --version`
2. Tente executar manualmente: `npx @wdio/mcp`
3. Verifique os logs do seu harness em busca de erros

### Problemas de Conexão com o Appium {#appium-connection-issues}

1. Verifique se o Appium está em execução: `curl http://localhost:4723/status`
2. Verifique se o `appiumConfig` em `start_session` corresponde às configurações do servidor Appium
3. Certifique-se de que o firewall permite conexões na porta do Appium

### A Sessão Não Inicia {#session-wont-start}

1. **Navegador:** Certifique-se de que o navegador de destino está instalado
2. **iOS:** Verifique se o Xcode e os simuladores estão disponíveis
3. **Android:** Verifique o `ANDROID_HOME` e se o emulador está em execução
4. Revise os logs do servidor Appium para obter mensagens de erro detalhadas

### Timeouts de Sessão {#session-timeouts}

Se as sessões estiverem expirando durante a depuração:
1. Aumente o `newCommandTimeout` ao iniciar a sessão
2. Use `noReset: true` para preservar o estado entre sessões
3. Use `detach: true` ao fechar para manter o aplicativo em execução