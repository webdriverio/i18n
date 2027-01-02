---
id: cloud-providers
title: Provedores de Nuvem
description: "Execute sessões de navegador e mobile do WebdriverIO MCP em farms de dispositivos na nuvem, incluindo credenciais, upload de apps, túneis e relatórios."
---

O servidor WebdriverIO MCP tem suporte nativo para executar sessões de automação de navegador e mobile em farms de dispositivos na nuvem. Não são necessários drivers, emuladores ou simuladores locais. Cinco provedores de nuvem são suportados:

- **BrowserStack** — [Automate](https://www.browserstack.com/automate) (navegadores) e [App Automate](https://www.browserstack.com/app-automate) (apps mobile)
- **Sauce Labs** — nuvem de dispositivos reais e navegadores virtuais da [Sauce Labs](https://saucelabs.com)
- **TestMu AI (antigo LambdaTest)** — nuvem de dispositivos reais e navegadores da [TestMu AI](https://www.testmuai.com)
- **TestingBot** — nuvem de dispositivos reais e grid de navegadores da [TestingBot](https://testingbot.com)
- **Digital.ai Testing** — sessões de navegador e mobile no seu próprio host de nuvem Digital.ai

Todos os cinco provedores compartilham o mesmo fluxo de trabalho: defina as credenciais, opcionalmente faça upload de um app mobile e, em seguida, chame `start_session` com o nome do provedor. As diferenças, como suporte a túnel e rótulos de relatório, estão listadas em Notas Específicas por Provedor. Para qualquer outro endpoint W3C WebDriver, consulte [Provedor Externo](#external-provider).

## Pré-requisitos {#prerequisites}

Defina suas credenciais como variáveis de ambiente antes de iniciar o servidor MCP:

```bash
# BrowserStack
export BROWSERSTACK_USERNAME="your_username"
export BROWSERSTACK_ACCESS_KEY="your_access_key"

# Sauce Labs
export SAUCE_USERNAME="your_username"
export SAUCE_ACCESS_KEY="your_access_key"

# TestMu
export TESTMU_USERNAME="your_username"
export TESTMU_ACCESS_KEY="your_access_key"

# TestingBot
export TESTINGBOT_KEY="your_key"
export TESTINGBOT_SECRET="your_secret"

# Digital.ai
export DIGITALAI_CLOUD_URL="https://cloud.example.com"
export DIGITALAI_ACCESS_KEY="your_access_key"
```

| Provedor     | Variável de Usuário          | Variável de Chave de Acesso | Onde encontrar                                                          |
| ------------ | ---------------------------- | --------------------------- | ----------------------------------------------------------------------- |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY`   | [Configurações da conta](https://www.browserstack.com/accounts/settings) |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`          | [Configurações do usuário](https://app.saucelabs.com/user-settings)     |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`         | [Configurações da conta](https://accounts.lambdatest.com/detail/profile) |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`         | [Configurações da conta](https://testingbot.com/membership)             |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (host) | `DIGITALAI_ACCESS_KEY`      | Sua conta Digital.ai Testing                                            |

## Automação de Navegador {#browser-automation}

Execute uma sessão de navegador em qualquer provedor de nuvem definindo `provider` em `start_session`:

```js
// BrowserStack — Windows + Chrome
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})

// Sauce Labs — macOS + Safari
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "safari",
  browserVersion: "latest",
  os: "macOS",
  osVersion: "15"
})

// TestMu — Linux + Firefox
start_session({
  provider: "testmu",
  platform: "browser",
  browser: "firefox",
  browserVersion: "latest",
  os: "Linux"
})

// TestingBot — Windows + Chrome
start_session({
  provider: "testingbot",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})
```

Todos os provedores suportam `browser`: `"chrome"`, `"firefox"`, `"edge"`, `"safari"`. Se você omitir `os` / `osVersion`, o provedor usa padrões sensatos (normalmente o Linux mais recente para sessões de navegador).

### Valores de sistema operacional {#operating-system-values}

`os` e `osVersion` são repassados ao provedor sem alterações, então use os nomes que a API e a documentação do provedor utilizam. Os valores são nativos de cada provedor e não são normalizados entre provedores:

| Provedor     | macOS                                          | Windows                            |
| ------------ | ---------------------------------------------- | ---------------------------------- |
| BrowserStack | `os: "OS X"`, `osVersion: "Sequoia"`           | `os: "Windows"`, `osVersion: "11"` |
| Sauce Labs   | `os: "macOS"`, `osVersion: "15"`               | `os: "Windows"`, `osVersion: "11"` |
| TestMu       | `os: "macOS"`, `osVersion: "Sequoia"`          | `os: "Windows"`, `osVersion: "11"` |
| TestingBot   | `os: "SEQUOIA"`                                | `os: "WIN11"`                      |
| Digital.ai   | Use os nomes listados pela sua nuvem Digital.ai | `os: "Windows"`, `osVersion: "11"` |

A BrowserStack envia `os` e `osVersion` como capabilities separadas. Sauce Labs, TestMu, TestingBot e Digital.ai os unem com um espaço em um único nome de plataforma, então `macOS` e `15` tornam-se `macOS 15`. Um `osVersion` vazio é descartado.

### Regiões da Sauce Labs {#sauce-labs-regions}

A Sauce Labs suporta várias regiões de data center. Defina o parâmetro `region` em `start_session`:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  region: "us-west-1"
})
```

Valores suportados: `"us-west-1"`, `"eu-central-1"` (padrão), `"apac-southeast-1"`.

## Automação de Apps Mobile {#mobile-app-automation}

O fluxo de trabalho mobile tem três etapas, idênticas em todos os provedores:

### Etapa 1: Faça upload do seu app {#step-1-upload-your-app}

```js
upload_app({ provider: "browserstack", path: "/absolute/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

Cada um retorna uma referência do app que você usará em `start_session`:
- BrowserStack: `bs://abc123...`
- Sauce Labs: `storage:filename=MyApp.ipa`
- TestMu: `lt://abc123...`
- TestingBot: o `app_url` `tb://…` retornado pelo upload, usado literalmente
- Digital.ai: `cloud:<name>`

Opcionalmente, você pode definir um `customId` para referências estáveis entre uploads:

```js
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", customId: "MyApp-v2.1" })
```

Para a Sauce Labs, adicione `region` para corresponder à sua região de armazenamento (padrão `"eu-central-1"`).

### Etapa 2: Liste os apps disponíveis {#step-2-list-available-apps}

```js
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

Parâmetros opcionais para todos os provedores:
- `sortBy`: `"app_name"` ou `"uploaded_at"` (padrão)
- `limit`: número máximo de resultados (padrão 20)

A BrowserStack também suporta `organizationWide: true` para listar todos os uploads da organização. A Sauce Labs aceita `region`.

### Etapa 3: Inicie a sessão {#step-3-start-the-session}

Use a referência do app retornada por `upload_app`, ou um `customId`:

```js
// BrowserStack — Android
start_session({
  provider: "browserstack",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "bs://abc123..."
})

// Sauce Labs — iOS
start_session({
  provider: "saucelabs",
  platform: "ios",
  deviceName: "iPhone 15",
  platformVersion: "17.0",
  app: "storage:filename=MyApp.ipa"
})

// TestMu — Android
start_session({
  provider: "testmu",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "lt://abc123..."
})

// TestingBot — Android
start_session({
  provider: "testingbot",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "<app_url from upload_app>"
})
```

## Túnel Local {#local-tunnel}

BrowserStack, Sauce Labs, TestMu e TestingBot suportam um túnel local para que as sessões na nuvem possam acessar servidores na sua máquina (localhost, ambientes de staging, serviços internos). A Digital.ai não tem suporte a túnel, e `tunnel` não tem efeito com `provider: "digitalai"` ou `provider: "external"`.

O servidor MCP usa um **parâmetro `tunnel` unificado** que funciona de forma idêntica entre os provedores:

### Túnel gerenciado automaticamente (recomendado) {#auto-managed-tunnel-recommended}

O servidor MCP inicia e encerra o túnel automaticamente:

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  tunnel: true
})
```

Antes da sua primeira sessão com `tunnel: true`, o servidor MCP cuida do download e da inicialização do binário do túnel. Se quiser verificar a configuração manualmente, leia o recurso de binário local do provedor:

- `wdio://browserstack/local-binary`
- `wdio://saucelabs/local-binary`
- `wdio://testmu/local-binary`
- `wdio://testingbot/local-binary`

O túnel é encerrado automaticamente quando você fecha a sessão.

### Túnel externo {#external-tunnel}

Se você já estiver executando o túnel em um processo separado:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  tunnel: "external",
  tunnelName: "my-sauce-tunnel"
})
```

`"external"` informa ao servidor MCP que um túnel já está em execução; ele define as flags de capability apropriadas, mas não inicia nem encerra nenhum processo. Defina `tunnelName` para corresponder ao túnel em execução.

### Configuração manual do túnel {#manual-tunnel-setup}

Se preferir executar o túnel manualmente, leia as instruções de configuração no recurso MCP do seu provedor e plataforma. Por exemplo:

```text
// Leia as instruções de configuração (a partir do seu cliente de IA)
wdio://saucelabs/local-binary
wdio://testingbot/local-binary
```

Cada recurso retorna a URL de download, comandos específicos da plataforma e instruções para execução como daemon.

## Relatórios {#reporting}

Marque as sessões com rótulos de projeto, build e sessão para o painel do provedor. Isso funciona de forma idêntica na BrowserStack, Sauce Labs, TestMu e TestingBot. A Digital.ai usa o rótulo da sessão, ou o rótulo do projeto quando nenhum estiver definido, como nome do teste; `build` não é enviado.

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  reporting: {
    project: "My Project",
    build: "v2.1.0",
    session: "Login flow test"
  }
})
```

As sessões aparecem no painel do provedor sob o projeto e o build especificados:
- BrowserStack: [Painel do Automate](https://automate.browserstack.com)
- Sauce Labs: [Resultados dos testes](https://app.saucelabs.com/dashboard/builds)
- TestMu: [Painel de automação](https://automation.lambdatest.com)
- TestingBot: [Resultados dos testes](https://testingbot.com/members)

## Notas Específicas por Provedor {#provider-specific-notes}

### BrowserStack {#browserstack}

- Sessões de navegador: `os` aceita `"Windows"` ou `"OS X"`. Versões do Windows: `"10"`, `"11"`. Versões do macOS: `"Ventura"`, `"Sonoma"`, `"Sequoia"`.
- API de gerenciamento de apps: `organizationWide: true` em `list_apps` lista todos os uploads da equipe.

### Sauce Labs {#sauce-labs}

- **As regiões importam.** A região padrão é `eu-central-1`. Se sua conta estiver em uma região diferente, defina `region` em `start_session`, `list_apps` e `upload_app` para corresponder.
- Sessões mobile suportam `automationName` (`"XCUITest"` ou `"UiAutomator2"`); os padrões são sensatos para cada plataforma.
- `SAUCE_REGION` altera apenas a região no comando de inicialização retornado por `wdio://saucelabs/local-binary` (padrão `eu-central-1`). Ela não define a região para `start_session`; passe `region` para isso.
- O túnel Sauce Connect é gerenciado automaticamente via o pacote npm `saucelabs`. Nenhum binário externo é necessário para `tunnel: true`.

### TestMu {#testmu}

- O nome do provedor é `"testmu"` em `start_session`, `list_apps` e `upload_app`.
- Sessões de navegador conectam-se a `hub.lambdatest.com`; sessões mobile conectam-se a `mobile-hub.lambdatest.com`; isso é tratado automaticamente.
- O túnel é gerenciado automaticamente via o pacote npm `@lambdatest/node-tunnel`.
- O gerenciamento de apps mobile busca apps Android e iOS por meio de chamadas de API separadas e, em seguida, mescla os resultados.

### TestingBot {#testingbot}

- O nome do provedor é `"testingbot"` em `start_session`, `list_apps` e `upload_app`.
- Sessões de navegador e mobile conectam-se a `hub.testingbot.com` na porta 443 (tratado automaticamente).
- As credenciais usam `TESTINGBOT_KEY` e `TESTINGBOT_SECRET` (não um par usuário/chave de acesso como os outros provedores).
- O túnel é gerenciado automaticamente via o pacote npm `testingbot-tunnel-launcher` (requer Java 11+).
- Não há parâmetro de região — o hub da TestingBot é global.
- O modo de navegador/emulador mobile é suportado: defina `platform: "android"` ou `"ios"` com um nome de `browser` (por exemplo, `"chrome"`) em vez de `app`.

### Digital.ai {#digitalai}

- **Host.** `DIGITALAI_CLOUD_URL` é o seu host de nuvem. Um esquema, um `/wd/hub` no final e barras finais são removidos, então `https://cloud.example.com` e `cloud.example.com` funcionam. As sessões conectam-se a `https://<host>/wd/hub` na porta 443.
- **Credenciais.** As sessões enviam `DIGITALAI_ACCESS_KEY` como a capability de chave de acesso. `list_apps` e `upload_app` a enviam como um token Bearer.
- **Sessões de navegador.** As capabilities são planas: `digitalai:accessKey`, `browserName` e `digitalai:osName`. `edge` é enviado como `MicrosoftEdge`. `digitalai:osName` une `os` e `osVersion`, então `os: "Windows"` com `osVersion: "11"` torna-se `Windows 11`. `digitalai:testName` vem de `reporting.session`, recorrendo a `reporting.project`.
- **Sessões mobile.** As capabilities da Digital.ai ficam aninhadas em `digitalai:options` (`accessKey`, `testName`, `deviceQuery`). O provedor define `platformName`, `appium:automationName` (`XCUITest` para iOS, `UiAutomator2` para Android, a menos que você passe `automationName`) e `appium:newCommandTimeout` (300 por padrão). A versão do Appium é definida no projeto Digital.ai, não em `start_session`.
- **Dispositivos.** Passe `deviceQuery` para selecionar um dispositivo. Sem ele, o provedor monta uma query a partir de `platformVersion` e `deviceName`, por exemplo `@os='android' and @version='14' and @name='Pixel 7'`. Sem nenhum dos dois, nenhuma query é enviada. Dispositivos reais são selecionados por padrão; `deviceQuery: "@emulator='true'"` seleciona um emulador.
- **Apps.** Passe `app: "cloud:<name>"` obtido de `upload_app` ou `list_apps`. Com `browser` definido em uma plataforma mobile, a sessão é executada no modo de navegador mobile e nenhum app é necessário.
- **Apps e listagem.** `list_apps` e `upload_app` suportam `provider: "digitalai"`. `organizationWide` e `region` não se aplicam.
- **Sem túnel.** `tunnel` não tem efeito com a Digital.ai.
- **Relatórios.** Ao fechar, o provedor marca o teste como Passed ou Failed na nuvem. Se a Digital.ai retornar uma URL de relatório, `start_session` a exibe como `Report: <url>`.
- **Encerramento.** As sessões nunca são desanexadas automaticamente; `close_session` as encerra.

```js
start_session({
  provider: "digitalai",
  platform: "browser",
  browser: "edge",
  os: "Windows",
  osVersion: "11",
  reporting: { project: "Checkout", session: "Login flow" }
})

start_session({
  provider: "digitalai",
  platform: "android",
  deviceName: "Pixel 7",
  platformVersion: "14",
  app: "cloud:com.example.app"
})
```

## Provedor Externo {#external-provider}

`provider: "external"` executa uma sessão de navegador em qualquer endpoint W3C WebDriver, como um Selenium Grid ou um driver standalone. O servidor conecta-se ao endpoint e envia suas `capabilities`. Ele não inicia, encerra nem cria túneis para nada.

```js
start_session({
  provider: "external",
  platform: "browser",
  browser: "firefox",
  webdriverConfig: { hostname: "grid.internal", port: 4444, path: "/wd/hub" }
})
```

- **Endpoint.** O padrão é `http://127.0.0.1:4445/`. Cada campo de `webdriverConfig` recorre ao seu próprio padrão: `protocol` `http`, `hostname` `127.0.0.1`, `port` `4445`, `path` `/`.
- **Navegador.** `browser` tem como padrão `chrome`, enviado como `browserName`.
- **Capabilities.** As `capabilities` são mescladas sobre os padrões, então seus valores prevalecem.
- **Plataforma.** Apenas navegador. Requisições mobile e Electron retornam um erro.
- **Encerramento.** `close_session` desanexa por padrão, então a sessão remota continua em execução. Passe `detach: false` para encerrá-la.