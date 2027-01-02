---
id: tools
title: Ferramentas
description: "Consulte as ferramentas expostas pelo servidor MCP do WebdriverIO para sessões, navegação, snapshots de página, interação com elementos, Electron, mocks, capturas de tela, gestos e ciclo de vida de apps."
---

O servidor MCP do WebdriverIO expõe 42 ferramentas organizadas por função. As ferramentas que o seu cliente vê dependem da sessão ativa e dos grupos que você habilita, portanto leia [Visibilidade das ferramentas](#tool-visibility) antes de contar com a presença de uma ferramenta na lista. Cada seção informa as restrições de plataforma ou de grupo que se aplicam às suas ferramentas.

Todas as ferramentas, exceto `start_session`, `attach_session`, `launch_chrome`, `list_apps`, `upload_app`, `query_docs` e `enable_tools`, também aceitam um argumento opcional `session`. Ele identifica uma sessão ativa, seja pelo `name` com que ela foi iniciada ou pelo seu ID de sessão. Você pode omiti-lo para usar a sessão padrão. Quando você passa `session`, ou quando há mais de uma sessão ativa, o resultado começa com uma linha como `[session: admin (1a2b3c4d)]`, para que você saiba qual sessão respondeu. As ferramentas sem sessão não aceitam `session`, porque elas criam uma sessão ou não usam nenhuma.

## Visibilidade das ferramentas {#tool-visibility}

Toda definição de ferramenta é enviada em cada requisição ao modelo. Por isso, o servidor oculta as ferramentas que ainda não podem ser usadas. Três fatores decidem o que é listado.

**Plataforma.** Algumas ferramentas funcionam apenas em certas plataformas. Elas são listadas somente enquanto houver uma sessão ativa de uma plataforma correspondente. Sem sessão ativa, aplica-se o conjunto do navegador. As ferramentas restritas são:

| Plataforma    | Ferramentas                                                                                                                                                        |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `browser`     | `select_option`, `press_key`                                                                                                                                       |
| `electron`    | `execute_electron_script`, `trigger_electron_deeplink`, `get_accessibility_tree`, `get_elements`                                                                   |
| `ios`, `android` | `tap_element`, `swipe`, `drag_and_drop`, `switch_context`, `get_contexts`, `rotate_device`, `hide_keyboard`, `get_app_state`, `get_elements`                    |

Todas as outras ferramentas são listadas em todas as plataformas. `get_elements` não é listada em sessões de navegador. Nesse caso, leia o recurso `wdio://session/current/elements`. Chamar uma ferramenta que não se aplica à sessão ativa retorna um erro, e a ferramenta não é executada.

**Grupos.** As ferramentas que os agentes raramente precisam ficam ocultas até que o grupo delas seja habilitado com `enable_tools`. Mesmo assim, as ferramentas de um grupo só aparecem se corresponderem à plataforma atual.

| Grupo        | Ferramentas                                              | Abrange                                                                                 |
| ------------ | -------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `mocks`      | `mock`, `get_mock_calls`, `manage_mock`                  | Simular requisições de rede ou APIs do Electron                                         |
| `cookies`    | `get_cookies`, `set_cookie`, `delete_cookies`            | Ler, definir e excluir cookies                                                          |
| `device`     | `emulate_device`, `set_geolocation`                      | Emular um celular ou tablet e simular a localização                                     |
| `extensions` | `open_web_extension`                                     | Instalar e abrir uma extensão de navegador                                              |
| `attach`     | `launch_chrome`, `attach_session`                        | Iniciar o Chrome com depuração remota e anexar a uma sessão WebDriver ou Appium em execução |
| `elements`   | `get_elements`                                           | Lista bruta de elementos com seus limites                                               |
| `cloud-apps` | `list_apps`, `upload_app`                                | Enviar e listar apps mobile no BrowserStack, Sauce Labs, TestMu, TestingBot e Digital.ai |

**Tudo desde o início.** Alguns clientes ignoram as notificações de alteração da lista de ferramentas. Para esses clientes, defina `WDIO_MCP_TOOLS=all` no ambiente do servidor. Assim, todas as ferramentas são listadas desde o início, e as regras de plataforma e de grupo acima deixam de ocultar qualquer ferramenta. Nesse modo, `enable_tools` não é registrada, então o servidor expõe 41 ferramentas em vez de 42. Chamadas a uma ferramenta que não se aplica à sessão ativa continuam retornando um erro.

### `enable_tools` {#enable_tools}

Adiciona à lista as ferramentas de um ou mais grupos. Os grupos habilitados permanecem habilitados pelo restante do processo do servidor. As ferramentas aparecem imediatamente nos clientes que respeitam as alterações da lista de ferramentas. Somente leitura e sem sessão.

| Parâmetro | Tipo                                                                                              | Obrigatório | Descrição                                              |
| --------- | ------------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------ |
| `groups`  | array de `"mocks" \| "cookies" \| "device" \| "extensions" \| "attach" \| "elements" \| "cloud-apps"` | ✓        | Grupos a habilitar. Passe pelo menos um.               |

O resultado informa o nome das ferramentas que foram adicionadas. Se nenhuma das ferramentas dos grupos solicitados se aplicar à sessão atual, o resultado informa isso. Por exemplo, isso acontece quando você habilita `elements` em uma sessão de navegador.

```js
// Mocks e cookies, para uma sessão de navegador
enable_tools({ groups: ["mocks", "cookies"] })
```

## Gerenciamento de sessões {#session-management}

### `start_session` {#start_session}

Inicia uma sessão de navegador, de app Electron ou de app mobile. Por padrão, a sessão ativa é fechada primeiro. Com `onExisting: "keep"`, a nova sessão é executada junto com as sessões que já estão ativas. Para usá-la, passe o `name` dela no argumento `session`. Por padrão, os navegadores são executados em modo headless com resolução de 1280×800. Passe `navigationUrl` para abrir uma página imediatamente.

| Parâmetro              | Tipo                                                                                                   | Obrigatório  | Padrão           | Descrição                                                                                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------ | ------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`                 | string                                                                                                 | —            | —                | Nome desta sessão, único entre as sessões ativas. Para usá-la em outras ferramentas, passe `session: <name>`                                                 |
| `onExisting`           | `"close" \| "keep"`                                                                                    | —            | `"close"`        | `close` substitui a sessão ativa. `keep` executa a nova sessão junto com as existentes e não a torna a sessão padrão                                         |
| `platform`             | `"browser" \| "electron" \| "ios" \| "android"`                                                        | ✓            | —                | Plataforma da sessão                                                                                                                                         |
| `provider`             | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"`    | —            | `"local"`        | Provedor da sessão. Os provedores de nuvem leem as credenciais do ambiente. `external` conecta-se a um endpoint W3C WebDriver definido com `webdriverConfig` |
| `browser`              | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                          | apenas navegador | —            | Navegador a ser iniciado                                                                                                                                     |
| `browserVersion`       | string                                                                                                 | —            | —                | Versão do navegador em provedores de nuvem. Em sessões `electron`, versão do Electron                                                                        |
| `os`                   | string                                                                                                 | —            | —                | Sistema operacional (apenas provedores de nuvem). Usa os valores nativos do provedor. Veja [Provedores de nuvem](./cloud-providers#operating-system-values)  |
| `osVersion`            | string                                                                                                 | —            | —                | Versão do SO (apenas provedores de nuvem). Usa os valores nativos do provedor. Veja [Provedores de nuvem](./cloud-providers#operating-system-values)         |
| `headless`             | boolean                                                                                                | —            | `true`           | Executar o navegador em modo headless                                                                                                                        |
| `windowWidth`          | number                                                                                                 | —            | `1280`           | Largura da janela do navegador (400–3840)                                                                                                                    |
| `windowHeight`         | number                                                                                                 | —            | `800`            | Altura da janela do navegador (400–2160)                                                                                                                     |
| `navigationUrl`        | string                                                                                                 | —            | —                | URL a abrir após a inicialização                                                                                                                             |
| `electronRootDir`      | string                                                                                                 | condicional  | —                | Raiz do projeto do app Electron, usada para encontrar a configuração do Electron Builder ou do Forge. As sessões Electron precisam deste parâmetro ou de `capabilities["wdio:electronServiceOptions"].appBinaryPath` / `.appEntryPoint` |
| `electronDeeplinkScheme` | string                                                                                               | —            | —                | Esquema de URI sem os dois-pontos, como `"myapp"`. É necessário para usar `trigger_electron_deeplink`. É armazenado em letras minúsculas                     |
| `deviceName`           | string                                                                                                 | apenas mobile | —               | Nome do dispositivo, emulador ou simulador                                                                                                                   |
| `deviceQuery`          | string                                                                                                 | —            | —                | Consulta de dispositivo mobile do Digital.ai                                                                                                                 |
| `platformVersion`      | string                                                                                                 | —            | —                | Versão do SO mobile (ex.: `"17.0"`, `"14"`)                                                                                                                  |
| `appPath`              | string                                                                                                 | —            | —                | Arquivo `.app`, `.apk` ou `.ipa` local a ser instalado                                                                                                       |
| `app`                  | string                                                                                                 | —            | —                | URL do app na nuvem retornada por `upload_app`: `bs://…` (BrowserStack), `storage:filename=…` (Sauce Labs), `lt://…` (TestMu), `tb://…` (TestingBot) ou `cloud:<name>` (Digital.ai) |
| `automationName`       | `"XCUITest" \| "UiAutomator2"`                                                                         | —            | —                | Driver de automação (apenas mobile)                                                                                                                          |
| `autoGrantPermissions` | boolean                                                                                                | —            | `true`           | Conceder automaticamente as permissões do app (apenas mobile)                                                                                                |
| `autoAcceptAlerts`     | boolean                                                                                                | —            | `true`           | Aceitar alertas automaticamente (apenas mobile)                                                                                                              |
| `autoDismissAlerts`    | boolean                                                                                                | —            | —                | Dispensar alertas automaticamente (apenas mobile)                                                                                                            |
| `appWaitActivity`      | string                                                                                                 | —            | —                | Activity do Android a aguardar na inicialização                                                                                                              |
| `udid`                 | string                                                                                                 | —            | —                | UDID de um dispositivo iOS real                                                                                                                              |
| `noReset`              | boolean                                                                                                | —            | —                | Preservar os dados do app entre sessões                                                                                                                      |
| `fullReset`            | boolean                                                                                                | —            | —                | Desinstalar o app antes e depois da sessão                                                                                                                   |
| `newCommandTimeout`    | number                                                                                                 | —            | `300`            | Timeout de comandos do Appium (segundos)                                                                                                                     |
| `attach`               | boolean                                                                                                | —            | `false`          | Anexar a um Chrome em execução via CDP, usando `attachConfig`. Execute `launch_chrome` antes                                                                 |
| `attachConfig`         | object                                                                                                 | —            | `{ port: 9222, host: "localhost" }` | Conexão CDP. As chaves ausentes usam estes valores padrão                                                                                   |
| `webdriverConfig`      | object                                                                                                 | apenas `external` | `{ protocol: "http", hostname: "127.0.0.1", port: 4445, path: "/" }` | Endpoint W3C WebDriver para `provider: "external"`. As chaves ausentes usam estes valores padrão                |
| `appiumConfig`         | object                                                                                                 | —            | —                | Servidor Appium local: `{ host, port, path, protocol }`                                                                                                      |
| `tunnel`               | `boolean \| "external"`                                                                                | —            | `false`          | Provedores de nuvem. `true` inicia um túnel. `"external"` usa um túnel que já está em execução                                                               |
| `tunnelName`           | string                                                                                                 | —            | —                | Nome que identifica o túnel                                                                                                                                  |
| `reporting`            | object                                                                                                 | —            | —                | Rótulos de relatório do provedor de nuvem: `{ project, build, session }`                                                                                     |
| `trace`                | boolean                                                                                                | —            | `false`          | Salvar um zip de trace compatível com o Playwright em `.trace/` quando `close_session` for chamada                                                           |
| `networkLogs`          | `"none" \| "failures" \| "all"`                                                                        | —            | `"none"`         | Captura de logs de desempenho do Chromium local. Quando `WDIO_MCP_NETWORK_LOGS` está definida, o padrão vem dessa variável                                   |
| `region`               | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                                  | —            | `"eu-central-1"` | Região do data center da Sauce Labs                                                                                                                          |
| `capabilities`         | object                                                                                                 | —            | —                | Capabilities brutas adicionais a serem mescladas, ex.: `"wdio:electronServiceOptions"`                                                                       |

```js
// Navegador Chrome local
start_session({ platform: "browser", browser: "chrome" })

// Uma sessão de navegador nomeada, executada junto com a sessão ativa
start_session({ platform: "browser", browser: "chrome", name: "admin", onExisting: "keep" })

// Sessão de navegador com WebDriver BiDi, necessária para mocks, emulate_device e open_web_extension
start_session({ platform: "browser", browser: "chrome", capabilities: { webSocketUrl: true } })

// App Electron, com um esquema de deeplink para trigger_electron_deeplink
start_session({ platform: "electron", electronRootDir: "/path/to/app", electronDeeplinkScheme: "myapp" })

// Simulador iOS
start_session({ platform: "ios", deviceName: "iPhone 16", platformVersion: "18.0", appPath: "/path/to/app.app" })

// Android no BrowserStack
start_session({ platform: "android", provider: "browserstack", deviceName: "Samsung Galaxy S24", app: "bs://abc123" })

// iOS na Sauce Labs
start_session({ platform: "ios", provider: "saucelabs", deviceName: "iPhone 15", platformVersion: "17.0", app: "storage:filename=MyApp.ipa" })

// Navegador no TestMu
start_session({ platform: "browser", provider: "testmu", browser: "chrome", os: "Windows", osVersion: "11" })

// Navegador no TestingBot
start_session({ platform: "browser", provider: "testingbot", browser: "chrome", os: "Windows", osVersion: "11" })

// Android no Digital.ai
start_session({ platform: "android", provider: "digitalai", app: "cloud:<name>" })

// Provedor de nuvem com túnel
start_session({ platform: "browser", provider: "browserstack", browser: "chrome", tunnel: true })

// Anexar a um Chrome existente (após launch_chrome; o grupo attach precisa estar habilitado)
start_session({ platform: "browser", browser: "chrome", attach: true })
```

---

### `attach_session` {#attach_session}

Anexa a uma sessão WebDriver ou Appium remota existente pelo ID, sem criar uma nova sessão. A sessão ativa é fechada, a menos que você passe `onExisting: "keep"`. Se você passar apenas um `name`, sem `sessionId`, a ferramenta procura uma sessão que já está ativa com esse nome. Os nomes valem apenas dentro deste processo do servidor. Por padrão, uma sessão gerenciada externamente é desanexada ao ser fechada, em vez de ser encerrada. Sem sessão e oculta até `enable_tools({ groups: ["attach"] })`. Não é possível anexar a sessões Electron.

| Parâmetro       | Tipo                                                                                           | Obrigatório | Padrão    | Descrição                                                                                                                                    |
| --------------- | ---------------------------------------------------------------------------------------------- | -------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `sessionId`     | string                                                                                         | —        | —         | ID de uma sessão WebDriver ou Appium remota existente. Obrigatório, a menos que você apenas procure uma sessão ativa pelo `name`             |
| `name`          | string                                                                                         | —        | —         | Nome com o qual registrar a sessão. Se `sessionId` for omitido, é o nome da sessão ativa a ser procurada                                    |
| `onExisting`    | `"close" \| "keep"`                                                                            | —        | `"close"` | `close` substitui a sessão ativa. `keep` executa a sessão anexada junto com as existentes                                                   |
| `provider`      | `"local" \| "browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai" \| "external"` | —        | `"local"` | Provedor que hospeda a sessão existente. Use `"external"` para um endpoint W3C WebDriver personalizado                                      |
| `platform`      | `"browser" \| "ios" \| "android"`                                                              | com `sessionId` | —    | Plataforma da sessão existente                                                                                                               |
| `browser`       | `"chrome" \| "firefox" \| "edge" \| "safari"`                                                  | —        | `"chrome"` | Navegador usado no registro local de comandos (apenas plataforma de navegador)                                                              |
| `automationName` | `"XCUITest" \| "UiAutomator2"`                                                                | —        | —         | Driver de automação do Appium usado no registro local de comandos (apenas mobile)                                                            |
| `webdriverConfig` | object                                                                                        | —        | `{ hostname: "127.0.0.1", port: 4445, path: "/", protocol: "http" }` | Endpoint W3C WebDriver, usado com `provider: "external"`                                               |
| `appiumConfig`  | object                                                                                         | —        | —         | Conexão com o servidor Appium (apenas provedor local): `{ host, port, path, protocol }`                                                      |
| `region`        | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                          | —        | `"eu-central-1"` | Região da Sauce Labs, usada com `provider: "saucelabs"`                                                                               |
| `trace`         | boolean                                                                                        | —        | `false`   | Gravar um trace dos comandos seguintes, salvo em `.trace/` quando `close_session` for chamada                                               |
| `capabilities`  | object                                                                                         | —        | —         | Capabilities usadas para registrar localmente o conjunto de comandos correto do navegador ou do Appium. Elas não são enviadas ao endpoint remoto |

```js
// Anexar a uma sessão que já está em execução em um servidor Appium local
attach_session({ sessionId: "abc123", platform: "android", automationName: "UiAutomator2", name: "device" })

// Procurar uma sessão que já está ativa com um nome
attach_session({ name: "device" })
```

---

### `close_session` {#close_session}

Fecha a sessão atual ou se desanexa dela.

| Parâmetro | Tipo    | Obrigatório | Padrão  | Descrição                                                      |
| --------- | ------- | -------- | ------- | -------------------------------------------------------------- |
| `detach`  | boolean | —        | `false` | Desconectar sem encerrar (preserva o estado do app no Appium)  |

Por padrão, as sessões iniciadas com `noReset: true` são desanexadas automaticamente.

---

### `launch_chrome` {#launch_chrome}

Prepara uma instância do Chrome com depuração remota habilitada, para que `start_session({ attach: true })` possa se conectar a ela. Sem sessão e oculta até `enable_tools({ groups: ["attach"] })`. Há dois modos:

- `newInstance` (padrão): abre o Chrome junto com a instância existente, usando um diretório de perfil separado. A sua sessão atual não é afetada.
- `freshSession`: inicia o Chrome com um perfil vazio (sem cookies e sem logins). Use `copyProfileFiles: true` para levar os cookies e os logins.

| Parâmetro          | Tipo                              | Obrigatório | Padrão          | Descrição                                                        |
| ------------------ | --------------------------------- | -------- | --------------- | ---------------------------------------------------------------- |
| `port`             | number                            | —        | `9222`          | Porta de depuração remota                                        |
| `mode`             | `"newInstance" \| "freshSession"` | —        | `"newInstance"` | Modo de inicialização                                            |
| `copyProfileFiles` | boolean                           | —        | `false`         | Copiar o perfil Default do Chrome (cookies, logins) para a sessão de depuração |

Depois que esta ferramenta for concluída com sucesso, chame `start_session({ platform: "browser", browser: "chrome", attach: true })`.

## Navegação e abas {#navigation--tabs}

### `navigate` {#navigate}

Carrega uma URL na aba atual e aguarda o evento de carregamento da página. Redefine o estado da página (DOM, runtime JS). **Apenas navegador.**

| Parâmetro | Tipo   | Obrigatório | Descrição              |
| --------- | ------ | -------- | ---------------------- |
| `url`     | string | ✓        | URL para a qual navegar |

---

### `get_tabs` {#get_tabs}

Lista todas as abas do navegador com handle, título, URL e qual delas está ativa. Use antes de `switch_tab` para encontrar o handle de destino. **Apenas navegador.**

Sem parâmetros.

---

### `switch_tab` {#switch_tab}

Foca uma aba do navegador pelo handle da janela ou pelo índice começando em 0. Todas as chamadas de ferramenta seguintes operam na aba que passou a estar ativa. **Apenas navegador.**

| Parâmetro | Tipo   | Obrigatório | Descrição                          |
| --------- | ------ | -------- | ---------------------------------- |
| `handle`  | string | —        | Handle da janela para a qual alternar |
| `index`   | number | —        | Índice da aba, começando em 0 (≥ 0) |

Forneça `handle` ou `index`. Obtenha os handles com `get_tabs` ou `wdio://session/current/tabs`.

---

### `switch_frame` {#switch_frame}

Alterna o contexto de frame do WebDriver para um iframe, usando um seletor CSS/XPath. Se o seletor for omitido, volta para o nível superior. A alteração persiste: todas as chamadas seguintes de `click_element`, `set_value` e `get_elements` operam dentro do frame selecionado até você voltar. Aguarda até 5 s pelo iframe. **Apenas navegador.**

| Parâmetro  | Tipo   | Obrigatório | Descrição                                                                              |
| ---------- | ------ | -------- | -------------------------------------------------------------------------------------- |
| `selector` | string | —        | Seletor CSS/XPath do elemento iframe. Omita para voltar ao frame de nível superior.    |

```js
// Alternar para dentro de um iframe
switch_frame({ selector: "#my-iframe" })

// Interagir com elementos dentro do iframe
click_element({ selector: "button.submit" })

// Voltar ao nível superior
switch_frame()
```

## Interação com elementos {#element-interaction}

### `click_element` {#click_element}

Clica em um elemento. Em páginas web, o resultado lista o que mudou: novos elementos com refs ou a nova página. Em apps, o resultado não lista as mudanças, então tire um snapshot para ver a nova tela. Várias etapas seguidas devem ser feitas em uma única chamada de `perform_actions`.

| Parâmetro  | Tipo   | Obrigatório | Padrão  | Descrição                                                                                              |
| ---------- | ------ | -------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —       | Ref de `snapshot` (ex.: `e12`) ou um seletor CSS, XPath, `button=Exact text` ou `a*=Partial text`      |

---

### `set_value` {#set_value}

Substitui o texto de um input ou textarea. Em páginas web, o resultado lista o que mudou. Em apps, o resultado não lista as mudanças, então tire um snapshot para ver a nova tela. Para preencher vários campos, ou preencher e depois clicar, use uma única chamada de `perform_actions`.

| Parâmetro  | Tipo   | Obrigatório | Padrão  | Descrição                                                                                              |
| ---------- | ------ | -------- | ------- | ------------------------------------------------------------------------------------------------------ |
| `selector` | string | ✓        | —       | Ref de `snapshot` (ex.: `e12`) ou um seletor CSS, XPath, `button=Exact text` ou `a*=Partial text`      |
| `value`    | string | ✓        | —       | Texto a ser inserido no elemento                                                                       |

---

### `select_option` {#select_option}

Seleciona uma opção de um `<select>` pelo texto dela. O resultado lista o que mudou na página. **Apenas navegador.**

| Parâmetro  | Tipo   | Obrigatório | Descrição                                                         |
| ---------- | ------ | -------- | ----------------------------------------------------------------- |
| `selector` | string | ✓        | Ref de `snapshot` (ex.: `e12`) ou um seletor do `<select>`        |
| `value`    | string | ✓        | Texto da opção a ser selecionada                                  |

---

### `press_key` {#press_key}

Pressiona uma tecla ou combinação de teclas no elemento focado, como `Enter`, `Tab`, `Escape` ou `Control+a`. O resultado lista o que mudou na página. **Apenas navegador.**

| Parâmetro | Tipo    | Obrigatório | Padrão  | Descrição                                                          |
| --------- | ------- | -------- | ------- | ------------------------------------------------------------------ |
| `keys`    | string  | ✓        | —       | Tecla ou combinação                                                |
| `times`   | number  | —        | —       | Quantas vezes pressionar, ex.: para mover um slider (1–100)        |

---

### `perform_actions` {#perform_actions}

Executa várias ações em uma única chamada, como preencher um formulário e enviá-lo, na página ou na tela do app. Em páginas web, retorna o que cada etapa mudou. Coloque todas as etapas de uma sequência em uma única chamada, em vez de enviar uma chamada de ferramenta por etapa.

Cada entrada em `actions` indica um destes valores de `action`: `click`, `fill`, `select`, `check`, `uncheck` ou `press`. `value` é o texto para `fill`, a opção para `select` e as teclas para `press`. `times` se aplica apenas a `press`.

A execução para na primeira falha, quando uma etapa carrega uma nova página, ou antes de um pressionamento de tecla que vem depois de um click, select, check ou uncheck que alterou a página. Continue com as refs do novo resultado. Se a sessão atual não suportar alguma etapa, a chamada é rejeitada antes que qualquer etapa seja executada.

| Parâmetro           | Tipo     | Obrigatório | Padrão  | Descrição                                                                   |
| ------------------- | -------- | -------- | ------- | --------------------------------------------------------------------------- |
| `actions`           | object[] | ✓        | —       | Etapas a executar em ordem. Pelo menos uma                                  |
| `actions[].action`  | string   | ✓        | —       | `"click" \| "fill" \| "select" \| "check" \| "uncheck" \| "press"`          |
| `actions[].selector` | string  | —        | —       | Ref (ex.: `e12`) ou seletor. Não é usado por `press`                        |
| `actions[].value`   | string   | —        | —       | Texto para `fill`, opção para `select`, teclas para `press`                 |
| `actions[].times`   | number   | —        | —       | Apenas `press`: número de repetições (1–100)                                |

```js
perform_actions({ actions: [
  { action: "fill", selector: "e4", value: "ada@example.com" },
  { action: "fill", selector: "e5", value: "correct horse" },
  { action: "click", selector: "e6" },
] })
```

---

### `scroll` {#scroll}

Rola a página por um número de pixels. **Apenas navegador.** Em dispositivos mobile, use `swipe`.

| Parâmetro   | Tipo             | Obrigatório | Padrão  | Descrição           |
| ----------- | ---------------- | -------- | ------- | ------------------- |
| `direction` | `"up" \| "down"` | ✓        | —       | Direção da rolagem  |
| `pixels`    | number           | —        | `500`   | Pixels a rolar      |

## Análise de elementos {#element-analysis}

### `snapshot` {#snapshot}

Retorna a página ou a tela do app como uma árvore de acessibilidade com refs, como `button "Save" [ref=e3]`. Esta é a principal forma de ler uma página: tire um snapshot e depois passe uma ref, como `e12`, para `click_element`, `set_value`, `select_option` ou `perform_actions`. As refs do resultado mais recente permanecem válidas até a página mudar.

Por padrão, o snapshot lista apenas os elementos interativos e descarta o texto simples. Passe `full: true` para incluir o texto. Passe `find` para retornar apenas as partes da página que contêm o texto, com suas refs. Passe `viewport: true` para limitar o snapshot ao que está visível na tela. `find` não pode ser combinado com `viewport`. Os snapshots são limitados a 12.000 caracteres, então use `find` ou `scope` para restringir uma página grande.

| Parâmetro  | Tipo    | Obrigatório | Padrão  | Descrição                                                                      |
| ---------- | ------- | -------- | ------- | ------------------------------------------------------------------------------ |
| `find`     | string  | —        | —       | Texto a procurar. Retorna apenas as partes correspondentes da página, com refs |
| `full`     | boolean | —        | `false` | Incluir o texto, não apenas os elementos interativos                           |
| `scope`    | string  | —        | —       | Apenas a parte abaixo desta ref ou seletor                                     |
| `viewport` | boolean | —        | `false` | Apenas o que está visível na tela (não pode ser usado com `find`)              |

```js
// Ler a página e depois agir sobre uma ref do resultado
snapshot()
click_element({ selector: "e12" })

// Encontrar a parte da página que menciona um termo
snapshot({ find: "Shipping address" })
```

---

### `get_elements` {#get_elements}

Retorna os elementos interativos da página atual com seletores prontos para uso. Para ter uma visão geral da página, prefira o recurso `wdio://session/current/elements`. Use esta ferramenta quando precisar de filtragem ou paginação.

**Plataforma:** listada apenas em sessões `ios`, `android` e `electron`. Não é listada em sessões de navegador. **Grupo:** `elements`, então habilite-o antes com `enable_tools({ groups: ["elements"] })`.

| Parâmetro           | Tipo    | Obrigatório | Padrão  | Descrição                                           |
| ------------------- | ------- | -------- | ------- | --------------------------------------------------- |
| `inViewportOnly`    | boolean | —        | `false` | Retornar apenas os elementos visíveis no viewport   |
| `includeContainers` | boolean | —        | `false` | Incluir elementos contêineres (divs, sections)      |
| `includeBounds`     | boolean | —        | `false` | Incluir as coordenadas da caixa delimitadora        |
| `limit`             | number  | —        | `0`     | Máximo de elementos a retornar (0 = ilimitado)      |
| `offset`            | number  | —        | `0`     | Elementos a pular (paginação)                       |

---

### `get_accessibility_tree` {#get_accessibility_tree}

Retorna a árvore de acessibilidade com papéis, nomes e seletores. Suporta filtragem e paginação. **Listada em sessões Electron:** a restrição de plataforma descrita em [Visibilidade das ferramentas](#tool-visibility) lista esta ferramenta apenas em sessões `electron`. Ela funciona em qualquer contexto web, então, com `WDIO_MCP_TOOLS=all`, também pode ser executada em sessões de navegador. Ela rejeita iOS e Android nativos.

| Parâmetro | Tipo     | Obrigatório | Padrão  | Descrição                                                          |
| --------- | -------- | -------- | ------- | ------------------------------------------------------------------ |
| `limit`   | number   | —        | `0`     | Máximo de nós a retornar (0 = ilimitado)                           |
| `offset`  | number   | —        | `0`     | Nós a pular (paginação)                                            |
| `roles`   | string[] | —        | —       | Filtrar por papéis ARIA, ex.: `["button", "link", "heading"]`      |

## Capturas de tela {#screenshots}

### `get_screenshot` {#get_screenshot}

Tira uma captura de tela da página ou da tela atual. Retorna uma imagem codificada em base64, redimensionada e comprimida automaticamente para respeitar os limites de contexto do modelo (máx. 1 MB, máx. 2000px).

Sem parâmetros. Para descobrir elementos, prefira `wdio://session/current/elements` em vez de capturas de tela, porque é mais rápido e usa muito menos tokens. Use capturas de tela para verificação visual ou para depurar o layout.

## Gerenciamento de cookies {#cookie-management}

As ferramentas de cookies ficam ocultas até `enable_tools({ groups: ["cookies"] })`.

### `get_cookies` {#get_cookies}

Retorna todos os cookies da sessão atual ou um único cookie pelo nome. **Apenas navegador.**

| Parâmetro | Tipo   | Obrigatório | Descrição                                          |
| --------- | ------ | -------- | -------------------------------------------------- |
| `name`    | string | —        | Nome do cookie. Omita para retornar todos os cookies. |

---

### `set_cookie` {#set_cookie}

Define um cookie do navegador. O navegador já precisa estar no domínio de destino, porque não é possível definir cookies entre domínios. Use para injetar tokens de sessão ou feature flags sem passar pelos fluxos de login. **Apenas navegador.**

| Parâmetro  | Tipo                          | Obrigatório | Descrição                                          |
| ---------- | ----------------------------- | -------- | -------------------------------------------------- |
| `name`     | string                        | ✓        | Nome do cookie                                     |
| `value`    | string                        | ✓        | Valor do cookie                                    |
| `domain`   | string                        | —        | Domínio do cookie (o padrão é o domínio atual)     |
| `path`     | string                        | —        | Caminho do cookie (o padrão é `/`)                 |
| `expiry`   | number                        | —        | Expiração como timestamp Unix (segundos)           |
| `httpOnly` | boolean                       | —        | Flag HttpOnly                                      |
| `secure`   | boolean                       | —        | Flag Secure                                        |
| `sameSite` | `"strict" \| "lax" \| "none"` | —        | Atributo SameSite                                  |

---

### `delete_cookies` {#delete_cookies}

Exclui todos os cookies ou um cookie específico pelo nome. **Apenas navegador.**

| Parâmetro | Tipo   | Obrigatório | Descrição                                                   |
| --------- | ------ | -------- | ----------------------------------------------------------- |
| `name`    | string | —        | Nome do cookie a excluir. Omita para excluir todos os cookies. |

## Gestos de toque (mobile) {#touch-gestures-mobile}

### `tap_element` {#tap_element}

Chama `element.tap()` em um elemento correspondente ou toca em coordenadas absolutas da tela. Use no iOS quando `click_element` for ignorado, porque o toque é o gesto nativo ao qual o iOS responde. **Apenas mobile.**

| Parâmetro  | Tipo   | Obrigatório | Descrição                                          |
| ---------- | ------ | -------- | -------------------------------------------------- |
| `selector` | string | —        | Seletor do elemento                                |
| `x`        | number | —        | Coordenada X do toque na tela (se não houver seletor) |
| `y`        | number | —        | Coordenada Y do toque na tela (se não houver seletor) |

Forneça `selector` ou as coordenadas `x`/`y`.

---

### `swipe` {#swipe}

Executa um gesto de deslizar em tela cheia. A direção é a direção do movimento do conteúdo (ex.: `"up"` rola uma lista para cima). Use para rolar além dos limites visíveis. Para mover um elemento específico, use `drag_and_drop`. **Apenas mobile.** Em navegadores, use `scroll`.

| Parâmetro   | Tipo                                  | Obrigatório | Padrão         | Descrição                               |
| ----------- | ------------------------------------- | -------- | -------------- | --------------------------------------- |
| `direction` | `"up" \| "down" \| "left" \| "right"` | ✓        | —              | Direção do deslize                      |
| `duration`  | number                                | —        | `500`          | Duração do deslize (ms, 100–5000)       |
| `percent`   | number                                | —        | `0.5` / `0.95` | Fração da tela a deslizar (0–1)         |

---

### `drag_and_drop` {#drag_and_drop}

Arrasta um elemento até outro elemento ou até coordenadas. **Apenas mobile.**

| Parâmetro        | Tipo   | Obrigatório | Padrão  | Descrição                                      |
| ---------------- | ------ | -------- | ------- | ---------------------------------------------- |
| `sourceSelector` | string | ✓        | —       | Elemento de origem a arrastar                  |
| `targetSelector` | string | —        | —       | Elemento de destino onde soltar                |
| `x`              | number | —        | —       | Deslocamento X do destino (se não houver targetSelector) |
| `y`              | number | —        | —       | Deslocamento Y do destino (se não houver targetSelector) |
| `duration`       | number | —        | —       | Duração do arrasto (ms, 100–5000)              |

## Alternância de contexto (mobile) {#context-switching-mobile}

### `get_contexts` {#get_contexts}

Retorna os contextos de automação disponíveis e o contexto ativo no momento. Use antes de `switch_context` para descobrir os destinos `NATIVE_APP` e `WEBVIEW_*`. **Apenas mobile.**

Sem parâmetros.

---

### `switch_context` {#switch_context}

Alterna entre os contextos de automação nativo e de webview em um app mobile híbrido. É necessário antes de usar seletores CSS/XPath dentro de uma webview incorporada. **Apenas mobile.**

| Parâmetro | Tipo   | Obrigatório | Descrição                                                          |
| --------- | ------ | -------- | ------------------------------------------------------------------ |
| `context` | string | ✓        | Nome do contexto, ex.: `"NATIVE_APP"`, `"WEBVIEW_com.example.app"` |

Obtenha os nomes de contexto disponíveis com `get_contexts` ou `wdio://session/current/contexts`.

```js
// 1. Verificar o que está disponível
get_contexts()
// → { contexts: ["NATIVE_APP", "WEBVIEW_com.example.app"], currentContext: "NATIVE_APP" }

// 2. Alternar para a webview para usar CSS/XPath
switch_context({ context: "WEBVIEW_com.example.app" })

// 3. Interagir com elementos da webview usando seletores CSS
click_element({ selector: "#login-button" })

// 4. Voltar ao contexto nativo para a UI nativa
switch_context({ context: "NATIVE_APP" })
```

## Controle do dispositivo (mobile) {#device-control-mobile}

### `rotate_device` {#rotate_device}

Gira o dispositivo para retrato ou paisagem e aguarda a rotação do SO terminar. Use para testar layouts que dependem da orientação. **Apenas mobile.**

| Parâmetro     | Tipo                        | Obrigatório | Descrição            |
| ------------- | --------------------------- | -------- | -------------------- |
| `orientation` | `"PORTRAIT" \| "LANDSCAPE"` | ✓        | Orientação de destino |

---

### `hide_keyboard` {#hide_keyboard}

Fecha o teclado virtual. Chame após digitar texto quando o teclado cobrir elementos de que você precisa em seguida. Se o teclado já estiver oculto, nada acontece. **Apenas mobile.**

Sem parâmetros.

---

### `set_geolocation` {#set_geolocation}

Substitui as coordenadas de GPS do dispositivo durante a sessão. Afeta `navigator.geolocation` na web e os serviços de localização no mobile. As permissões de localização precisam ter sido concedidas ao app antes. Oculta até `enable_tools({ groups: ["device"] })`.

| Parâmetro   | Tipo   | Obrigatório | Descrição                  |
| ----------- | ------ | -------- | -------------------------- |
| `latitude`  | number | ✓        | Latitude (−90 a 90)        |
| `longitude` | number | ✓        | Longitude (−180 a 180)     |
| `altitude`  | number | —        | Altitude em metros         |

## Ciclo de vida do app (mobile) {#app-lifecycle-mobile}

### `get_app_state` {#get_app_state}

Retorna o estado atual do ciclo de vida de um app mobile. **Apenas mobile.**

| Parâmetro  | Tipo   | Obrigatório | Descrição                                                                 |
| ---------- | ------ | -------- | ------------------------------------------------------------------------- |
| `bundleId` | string | ✓        | Bundle ID do iOS ou nome do pacote Android, ex.: `"com.example.app"`      |

Retorna um destes valores: `not installed`, `not running`, `background (suspended)`, `background`, `foreground`.

## Utilitários de navegador {#browser-utilities}

### `emulate_device` {#emulate_device}

Emula um dispositivo mobile ou tablet na sessão de navegador atual (define viewport, DPR, user-agent e eventos de toque). Requer uma sessão com BiDi habilitado: `start_session({ capabilities: { webSocketUrl: true } })`. **Apenas navegador.** Oculta até `enable_tools({ groups: ["device"] })`.

| Parâmetro | Tipo   | Obrigatório | Descrição                                                                                                                              |
| --------- | ------ | -------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `device`  | string | —        | Nome do preset de dispositivo (ex.: `"iPhone 15"`, `"Pixel 7"`). Omita para listar os presets. Passe `"reset"` para restaurar os padrões de desktop. |

---

### `execute_script` {#execute_script}

Executa JavaScript no navegador ou comandos mobile via Appium.

| Parâmetro | Tipo   | Obrigatório | Descrição                                                          |
| --------- | ------ | -------- | ------------------------------------------------------------------ |
| `script`  | string | ✓        | Código JS (navegador) ou comando do Appium, como `"mobile: pressKey"` |
| `args`    | any[]  | —        | Argumentos passados ao script ou ao comando                        |

**Navegador:** use `return` para obter valores de volta.

```javascript
// Obter o título da página
execute_script({ script: "return document.title" })

// Rolar o elemento até a área visível
execute_script({ script: "arguments[0].scrollIntoView()", args: ["#my-element"] })
```

**Mobile (Appium):** usa a sintaxe `mobile: <command>`.

```javascript
// Pressionar a tecla Voltar do Android
execute_script({ script: "mobile: pressKey", args: [{ keycode: 4 }] })

// Ativar o app (iOS/Android)
execute_script({ script: "mobile: activateApp", args: [{ bundleId: "com.example.app" }] })

// Deep link (iOS)
execute_script({ script: "mobile: deepLink", args: [{ url: "myapp://route", bundleId: "com.example.app" }] })
```

---

### `open_web_extension` {#open_web_extension}

Instala uma extensão web por meio do WebDriver BiDi e abre uma das páginas da extensão, para que as outras ferramentas possam inspecionar e controlar a interface dela. **Apenas navegador.** Requer uma sessão com BiDi habilitado: `start_session({ capabilities: { webSocketUrl: true } })`. Oculta até `enable_tools({ groups: ["extensions"] })`.

Use a forma `base64` em sessões na nuvem ou remotas, nas quais o driver do navegador não consegue ler o sistema de arquivos do servidor MCP.

| Parâmetro               | Tipo                                                  | Obrigatório | Descrição                                                                                    |
| ----------------------- | ----------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------- |
| `extensionData`         | object                                                | ✓        | Um destes: `{ type: "path", path }` (diretório descompactado), `{ type: "archivePath", path }` (arquivo empacotado) ou `{ type: "base64", value }` (arquivo codificado em base64). Os caminhos se referem à máquina remota |
| `path`                  | string                                                | ✓        | Página dentro da extensão, como `options.html` ou `popup.html`. Barras iniciais são ignoradas |

```js
// Instalar uma extensão descompactada e abrir sua página de opções
open_web_extension({ extensionData: { type: "path", path: "/tmp/my-extension" }, path: "options.html" })
```

## Electron {#electron}

As ferramentas do Electron funcionam apenas em sessões Electron, iniciadas com `start_session({ platform: "electron" })`. Elas são listadas somente enquanto uma sessão desse tipo estiver ativa.

### `execute_electron_script` {#execute_electron_script}

Executa JavaScript no processo principal do Electron, com acesso às APIs do Electron. Trata-se de execução de código privilegiado, então use apenas com scripts confiáveis. **Apenas Electron.**

| Parâmetro | Tipo   | Obrigatório | Descrição                                                                                                          |
| --------- | ------ | -------- | ------------------------------------------------------------------------------------------------------------------ |
| `script`  | string | ✓        | Corpo do JavaScript. `electron` dá acesso às APIs do Electron, `args` contém os valores fornecidos e `return` devolve um resultado |
| `args`    | any[]  | —        | Valores disponibilizados ao script como `args[0]`, `args[1]` e assim por diante                                    |

```js
execute_electron_script({ script: "return electron.app.getName()" })

execute_electron_script({ script: "return args[0] + 1", args: [41] })
```

---

### `trigger_electron_deeplink` {#trigger_electron_deeplink}

Dispara um deeplink por meio do app Electron em execução. A sessão precisa ter sido iniciada com `electronDeeplinkScheme`, e o esquema da URL precisa corresponder a ele. No Windows e no Linux, os deeplinks exigem binários empacotados. **Apenas Electron.**

| Parâmetro | Tipo   | Obrigatório | Descrição                                                                                      |
| --------- | ------ | -------- | ---------------------------------------------------------------------------------------------- |
| `url`     | string | ✓        | URI do deeplink, como `myapp://route/settings`. Precisa ser uma URL válida com o esquema da sessão |

## Mocks {#mocking}

Os mocks pertencem à sessão que os criou. As três ferramentas de mock ficam ocultas até `enable_tools({ groups: ["mocks"] })`. Um mock tem como alvo o navegador ou uma API do Electron, conforme o valor de `mockType`. Em sessões WebDriver, `mockType` tem `browser` como padrão. Em sessões Electron, ele é obrigatório. Sessões Appium não suportam mocks.

| Parâmetro    | Tipo                    | Obrigatório               | Descrição                                                                                  |
| ------------ | ----------------------- | ------------------------- | ------------------------------------------------------------------------------------------ |
| `mockType`   | `"browser" \| "electron"` | Sessões Electron        | Tipo de mock a criar ou ler. Em sessões WebDriver, o padrão é `browser`                    |
| `apiName`    | string                  | mocks `electron`          | Módulo da API do Electron, como `dialog`, `app` ou `clipboard`                             |
| `funcName`   | string                  | mocks `electron`          | Função da API, como `showOpenDialog` ou `getName`                                          |
| `url`        | string                  | mocks `browser`           | Glob de URL a interceptar, como `**/api/todos`                                             |
| `method`     | string                  | —                         | Apenas mocks de navegador: filtro pelo método da requisição, como `get`                    |

### `mock` {#mock}

Configura um mock da sessão. Os mocks de navegador interceptam as requisições de rede que correspondem a `url`. Eles precisam de uma sessão com BiDi habilitado, iniciada com `capabilities: { webSocketUrl: true }`. Os mocks do Electron substituem uma função da API do Electron no processo principal e precisam de uma sessão Electron.

Omita `behavior` para apenas observar. Nesse caso, o mock registra as requisições correspondentes sem alterá-las, e você as lê com `get_mock_calls`. Se você chamar `mock` de novo sem `behavior`, um mock existente mantém o comportamento que já tinha. Para que ele volte a apenas observar, use `manage_mock` com `action: "reset"`.

| Parâmetro    | Tipo                                                                                                              | Obrigatório | Padrão                                               | Descrição                                                                                                                                             |
| ------------ | ----------------------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `behavior`   | `"mockReturnValue" \| "mockReturnValueOnce" \| "mockResolvedValue" \| "mockResolvedValueOnce" \| "mockRejectedValue" \| "mockRejectedValueOnce"` (Electron), ou `"respond" \| "respondOnce" \| "abort" \| "abortOnce" \| "redirect" \| "redirectOnce"` (navegador) | — | Electron: `mockReturnValue`. Navegador: nenhum (observar) | O que o mock faz. Os comportamentos `Once` se aplicam apenas à próxima chamada correspondente          |
| `value`      | qualquer JSON                                                                                                     | —        | —                                                    | Electron: o valor a retornar, a resolver ou com o qual rejeitar. `respond` no navegador: o corpo da resposta, obrigatório (`""` para um corpo vazio). `redirect` no navegador: a URL de destino, obrigatória. Omita para `abort` e para observar |
| `statusCode` | number                                                                                                            | —        | —                                                    | Apenas comportamentos `respond` do navegador: código de status da resposta                                                                             |
| `headers`    | objeto de strings                                                                                                 | —        | —                                                    | Apenas comportamentos `respond` do navegador: cabeçalhos da resposta a substituir                                                                      |

Chamadas repetidas mantêm o histórico de chamadas. Os valores `Once` enfileirados continuam na fila após novas chamadas `Once`. Já um comportamento permanente posterior (um comportamento que não é `Once`, como `respond`, `abort`, `redirect` ou `mockResolvedValue`) substitui a fila.

```js
// Observar todas as requisições à API sem alterá-las
mock({ url: "**/api/**" })
get_mock_calls({ url: "**/api/**" })

// Responder às requisições GET da API com uma lista vazia
mock({ url: "**/api/todos", method: "get", behavior: "respond", value: "[]", statusCode: 200, headers: { "content-type": "application/json" } })

// Fazer a próxima chamada de dialog.showOpenDialog resolver como cancelada, em uma sessão Electron
mock({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog", behavior: "mockResolvedValueOnce", value: { canceled: true, filePaths: [] } })
```

---

### `get_mock_calls` {#get_mock_calls}

Lê os argumentos de todas as chamadas registradas por um mock, usando os mesmos campos de alvo de `mock`. Retorna `{ "calls": [...], "callCount": n }` como JSON. Falha se ainda não existir um mock para esse alvo. **Somente leitura.**

```js
get_mock_calls({ mockType: "electron", apiName: "dialog", funcName: "showOpenDialog" })
```

---

### `manage_mock` {#manage_mock}

Gerencia um mock existente, usando os mesmos campos de alvo de `mock`. O valor de `action` define o alcance da limpeza:

| `action`  | Efeito                                                                                                          |
| --------- | --------------------------------------------------------------------------------------------------------------- |
| `clear`   | Remove o histórico de chamadas. O comportamento configurado é mantido                                           |
| `reset`   | Remove o histórico de chamadas, o comportamento configurado e quaisquer valores `Once` enfileirados. O mock continua observando |
| `restore` | Restaura o comportamento original e libera o mock. Uma chamada posterior de `mock` o cria novamente             |

```js
manage_mock({ url: "**/api/todos", action: "restore" })
```

## Provedores de nuvem {#cloud-providers}

### `list_apps` {#list_apps}

Lista os apps enviados a um provedor de nuvem (BrowserStack App Automate, Sauce Labs App Storage, TestMu, TestingBot Storage ou Digital.ai Applications). Lê do ambiente as credenciais específicas de cada provedor. Sem sessão e oculta até `enable_tools({ groups: ["cloud-apps"] })`.

| Parâmetro          | Tipo                                                                                       | Obrigatório | Padrão           | Descrição                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------ | -------- | ---------------- | ------------------------------------------------------------------------------------ |
| `provider`         | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | Provedor de nuvem                                                                    |
| `sortBy`           | `"app_name" \| "uploaded_at"`                                                               | —        | `"uploaded_at"`  | Ordem de classificação                                                               |
| `organizationWide` | boolean                                                                                    | —        | `false`          | (Apenas BrowserStack) Listar os apps enviados por todos os usuários da organização   |
| `limit`            | number                                                                                     | —        | `20`             | Máximo de resultados. Aplica-se quando `organizationWide` é `true`                   |
| `region`           | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Região da Sauce Labs                                                                 |

```js
// Listar os apps em cada provedor
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs", region: "us-west-1" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

---

### `upload_app` {#upload_app}

Envia um `.apk` ou `.ipa` local para um provedor de nuvem (BrowserStack, Sauce Labs, TestMu, TestingBot ou Digital.ai). Retorna a URL do app para uso em `start_session`. Sem sessão e oculta até `enable_tools({ groups: ["cloud-apps"] })`.

| Parâmetro  | Tipo                                                                                       | Obrigatório | Padrão           | Descrição                                                   |
| ---------- | ------------------------------------------------------------------------------------------ | -------- | ---------------- | ----------------------------------------------------------- |
| `provider` | `"browserstack" \| "saucelabs" \| "testmu" \| "testingbot" \| "digitalai"`                  | ✓        | —                | Provedor de nuvem                                           |
| `path`     | string                                                                                     | ✓        | —                | Caminho absoluto do arquivo `.apk` ou `.ipa`                |
| `customId` | string                                                                                     | —        | —                | ID personalizado opcional para referenciar o app depois     |
| `region`   | `"us-west-1" \| "eu-central-1" \| "apac-southeast-1"`                                      | —        | `"eu-central-1"` | Região da Sauce Labs                                        |

```js
// Enviar para cada provedor
upload_app({ provider: "browserstack", path: "/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", region: "us-west-1" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

## Documentação {#documentation}

### `query_docs` {#query_docs}

Pesquisa a documentação oficial do WebdriverIO e retorna os trechos mais relevantes. Cada trecho inclui o título da página, a trilha de seções, o `path` e a pontuação. O conteúdo é baixado no primeiro uso e armazenado em cache localmente. Sem sessão, somente leitura e listada em todas as plataformas. Os resultados são retornados no formato TOON.

Pesquise com 2 a 3 palavras-chave distintivas, e não com uma frase. `appium setup`, `devtools trace.zip` e `allure reporter` retornam a página certa em primeiro lugar, enquanto uma pergunta completa dilui a classificação. Uma palavra também pode coincidir com uma página não relacionada: `wire` corresponde a Wire Protocol. Por isso, se uma consulta não encontrar o que você procura, tente novamente com o título exato da página. Para navegar em vez de pesquisar, leia o recurso `wdio://docs/index`, que contém o título e o slug de cada página, e depois `wdio://docs/page/{slug}` para ler uma página completa.

Cite o `path` de qualquer página em que você se basear.

| Parâmetro  | Tipo    | Obrigatório | Padrão  | Descrição                                                                                          |
| ---------- | ------- | -------- | ------- | -------------------------------------------------------------------------------------------------- |
| `query`    | string  | ✓        | —       | 2–3 palavras-chave distintivas: um nome de API, uma chave de configuração, um título de página ou um recurso |
| `limit`    | number  | —        | `5`     | Número de resultados (1–20)                                                                        |
| `fullPage` | boolean | —        | `false` | Retornar as páginas correspondentes completas em vez de trechos                                    |

```js
query_docs({ query: "appium setup" })
query_docs({ query: "devtools trace.zip", fullPage: true, limit: 3 })
```