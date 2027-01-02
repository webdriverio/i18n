---
id: resources
title: Recursos
description: "Leia o estado da sessão ao vivo, o histórico de sessões e os detalhes de configuração de provedores de nuvem por meio dos recursos somente leitura wdio:// do servidor MCP do WebdriverIO."
---

Os recursos MCP fornecem acesso somente leitura ao estado da sessão ao vivo. Diferentemente das ferramentas, os recursos são consultados pelo modelo de IA quando ele quiser; eles não executam ações. Todos os recursos usam o esquema de URI `wdio://`.

## Quando usar recursos vs ferramentas {#when-to-use-resources-vs-tools}

- **Recursos** — estado ambiente que muda conforme você interage: elementos atuais, captura de tela, cookies, árvore de acessibilidade. Leia-os antes de agir para entender o que está na tela.
- **Ferramentas** — ações que alteram o estado: clicar, navegar, definir valor.

Prefira `wdio://session/current/elements` em vez de `get_screenshot` para a descoberta de elementos; ele retorna seletores prontos para uso e custa muito menos tokens.

## Histórico de Sessões {#session-history}

### `wdio://sessions` {#wdiosessions}

Índice de todas as sessões de navegador e de aplicativo com metadados e contagem de etapas.

```json
{
  "sessions": [
    {
      "sessionId": "abc-123",
      "type": "browser",
      "startedAt": "2024-01-15T10:00:00.000Z",
      "endedAt": "2024-01-15T10:05:00.000Z",
      "stepCount": 12,
      "isCurrent": false
    }
  ]
}
```

---

### `wdio://session/current/steps` {#wdiosessioncurrentsteps}

Log de etapas em JSON da sessão atualmente ativa. Contém todas as etapas de automação registradas com nomes de ferramentas, parâmetros e timestamps.

---

### `wdio://session/current/code` {#wdiosessioncurrentcode}

JavaScript do WebdriverIO gerado para a sessão atualmente ativa. Gerado automaticamente a partir das etapas registradas. Cole em um arquivo de teste do WebdriverIO para reproduzir a sessão.

---

### `wdio://session/{sessionId}/steps` {#wdiosessionsessionidsteps}

Log de etapas de uma sessão específica por ID. Template de URI — substitua `{sessionId}` pelo ID obtido de `wdio://sessions`.

---

### `wdio://session/{sessionId}/code` {#wdiosessionsessionidcode}

JavaScript do WebdriverIO gerado para uma sessão específica por ID. Template de URI — substitua `{sessionId}` pelo ID obtido de `wdio://sessions`.

## Estado da Página ao Vivo (Sessão Atual) {#live-page-state-current-session}

### `wdio://session/current/elements` {#wdiosessioncurrentelements}

Elementos interativos na página atual. Retorna seletores prontos para uso, texto dos elementos e informações de visibilidade.

**Este é o principal recurso para entender o que está na tela.** Leia-o antes de clicar ou digitar. Muito mais rápido e barato do que uma captura de tela.

Para filtragem avançada (apenas viewport, contêineres, bounding boxes, paginação), use a ferramenta `get_elements`.

---

### `wdio://session/current/accessibility` {#wdiosessioncurrentaccessibility}

Árvore de acessibilidade da página atual. Retorna todos os nós por padrão com os atributos role, name, selector e de estado. Apenas para navegador. Em dispositivos móveis, use `wdio://session/current/elements`.

```json
{
  "total": 84,
  "showing": 84,
  "hasMore": false,
  "nodes": [
    {
      "role": "button",
      "name": "Submit",
      "selector": "button.submit-btn",
      "disabled": false
    }
  ]
}
```

Para resultados filtrados (por role, paginados), use a ferramenta `get_accessibility_tree`. Ela é listada apenas para sessões Electron; em navegadores, use `snapshot`.

---

### `wdio://session/current/screenshot` {#wdiosessioncurrentscreenshot}

Captura de tela da página ou tela atual como uma imagem codificada em base64. Redimensionada automaticamente (máx. 2000px) e comprimida (máx. 1 MB).

Use para verificação visual ou depuração de layout. Para descoberta de elementos, prefira `wdio://session/current/elements`.

---

### `wdio://session/current/cookies` {#wdiosessioncurrentcookies}

Todos os cookies da sessão de navegador atual.

```json
[
  {
    "name": "session_token",
    "value": "abc123",
    "domain": "example.com",
    "path": "/",
    "httpOnly": true,
    "secure": true
  }
]
```

---

### `wdio://session/current/tabs` {#wdiosessioncurrenttabs}

Todas as abas do navegador abertas na sessão atual. Apenas para navegador.

```json
[
  {
    "handle": "CDwindow-ABC",
    "title": "My App",
    "url": "https://example.com/dashboard",
    "isActive": true
  }
]
```

Use antes de `switch_tab` para encontrar o handle ou índice de destino.

---

### `wdio://session/current/contexts` {#wdiosessioncurrentcontexts}

Contextos de automação disponíveis (NATIVE_APP, WEBVIEW). Apenas para dispositivos móveis.

```json
["NATIVE_APP", "WEBVIEW_com.example.app"]
```

---

### `wdio://session/current/context` {#wdiosessioncurrentcontext}

Contexto de automação atualmente ativo. Apenas para dispositivos móveis.

```json
"NATIVE_APP"
```

---

### `wdio://session/current/app-state/{bundleId}` {#wdiosessioncurrentapp-statebundleid}

Estado do ciclo de vida do aplicativo para um determinado bundle ID. Apenas para dispositivos móveis. Template de URI — substitua `{bundleId}` por um bundle ID do iOS ou nome de pacote do Android.

Retorna um dos seguintes:
- `0` — não instalado
- `1` — não está em execução
- `2` — em execução em segundo plano (suspenso)
- `3` — em execução em segundo plano
- `4` — em execução em primeiro plano

Para uma saída com nomes, use a ferramenta `get_app_state`.

---

### `wdio://session/current/geolocation` {#wdiosessioncurrentgeolocation}

Substituição atual da geolocalização do dispositivo definida por `set_geolocation`.

```json
{
  "latitude": 51.5074,
  "longitude": -0.1278,
  "altitude": 0
}
```

---

### `wdio://session/current/logs` {#wdiosessioncurrentlogs}

Logs da sessão atual. Retorna mensagens do console do navegador e exceções JavaScript (sessões Chromium), saída do logcat (Android) ou crash/syslog (iOS).

```json
{
  "type": "browser",
  "logs": [
    { "level": "SEVERE", "message": "Uncaught TypeError: ...", "source": "javascript" },
    { "level": "INFO", "message": "Page loaded", "source": "console" }
  ]
}
```

---

### `wdio://session/current/capabilities` {#wdiosessioncurrentcapabilities}

Capabilities brutas retornadas pelo servidor WebDriver ou Appium para a sessão atual. Use para depuração; mostra os valores reais que o driver aceitou, incluindo os padrões aplicados pelo provedor de nuvem ou pelo Appium.

## Provedores de Nuvem {#cloud-providers}

### `wdio://browserstack/local-binary` {#wdiobrowserstacklocal-binary}

URL de download específica da plataforma e instruções de configuração do daemon para o binário BrowserStack Local. Leia isto antes de usar `tunnel: true` ou `tunnel: "external"` com `provider: "browserstack"`; contém os comandos exatos para seu sistema operacional e arquitetura.

```json
{
  "platform": "macOS",
  "arch": "arm64",
  "downloadUrl": "https://...",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./BrowserStackLocal --key YOUR_KEY",
    "stop": "...",
    "status": "..."
  }
}
```

---

### `wdio://saucelabs/local-binary` {#wdiosaucelabslocal-binary}

URL de download específica da plataforma e instruções de configuração do daemon para o Sauce Connect Proxy. Leia isto antes de usar `tunnel: "external"` com `provider: "saucelabs"`; para `tunnel: true`, o SDK gerencia o Sauce Connect automaticamente.

```json
{
  "platform": "Linux",
  "arch": "x64",
  "downloadUrl": "https://saucelabs.com/downloads/sc-4.9.2-linux.tar.gz",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./sc -u YOUR_USERNAME -k YOUR_ACCESS_KEY --region eu-central-1",
    "stop": "./sc --stop",
    "status": "./sc --status"
  }
}
```

---

### `wdio://testmu/local-binary` {#wdiotestmulocal-binary}

URL de download específica da plataforma e instruções de configuração do daemon para o TestMu Tunnel. Necessário apenas para `tunnel: "external"` com `provider: "testmu"` — para `tunnel: true`, o SDK gerencia o túnel automaticamente via `@lambdatest/node-tunnel`.

```json
{
  "platform": "Linux",
  "arch": "x64",
  "downloadUrl": "https://downloads.lambdatest.com/tunnel/v4/linux/64bit/LT_Linux.zip",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./LT --user YOUR_USERNAME --key YOUR_ACCESS_KEY",
    "stop": "./LT --user YOUR_USERNAME --key YOUR_ACCESS_KEY --stop",
    "status": "./LT --status"
  }
}
```

---

### `wdio://testingbot/local-binary` {#wdiotestingbotlocal-binary}

URL de download e instruções de configuração do daemon para o TestingBot Tunnel. O túnel é um JAR Java multiplataforma (requer Java 11+). Necessário apenas para `tunnel: "external"` com `provider: "testingbot"` — para `tunnel: true`, o SDK gerencia o túnel automaticamente via `testingbot-tunnel-launcher`.

```json
{
  "requirement": "MUST start the TestingBot Tunnel BEFORE calling start_session with tunnel: \"external\".",
  "runtime": "Java 11+ (17 LTS recommended)",
  "downloadUrl": "https://testingbot.com/downloads/testingbot-tunnel.zip",
  "setup": [
    "1. Download: curl -O https://testingbot.com/downloads/testingbot-tunnel.zip",
    "2. Unzip: unzip testingbot-tunnel.zip",
    "3. Start: java -jar testingbot-tunnel.jar YOUR_KEY YOUR_SECRET"
  ],
  "commands": {
    "start": "java -jar testingbot-tunnel.jar YOUR_KEY YOUR_SECRET",
    "stop": "Press Ctrl+C in the tunnel terminal, or kill the java process."
  }
}
```

## Documentação do WebdriverIO {#webdriverio-documentation}

Os recursos de documentação disponibilizam a documentação oficial do WebdriverIO. O corpus é obtido de `https://webdriver.io/llms-full.txt` e armazenado em cache localmente; `WDIO_MCP_CACHE_DIR` altera o local do cache. Use esses recursos quando um trecho de `query_docs` não for suficiente.

### `wdio://docs/index` {#wdiodocsindex}

Todas as páginas da documentação como linhas separadas por tabulação: título, caminho de origem e slug. Encontre aqui o título exato antes de pesquisar com `query_docs` e, em seguida, leia a página por meio de `wdio://docs/page/{slug}`. Páginas sem um caminho no site da documentação são omitidas, pois são seções de páginas de pacotes de terceiros e não têm slug.

---

### `wdio://docs/page/{slug}` {#wdiodocspageslug}

Template de URI: substitua `{slug}` por um slug de `wdio://docs/index`. Retorna a página em markdown, truncada em 40.000 caracteres com uma nota. Um slug é o caminho da página sem a `/` inicial, com cada `/` restante substituída por `~`. Por exemplo, `/docs/appium.md` se torna `docs~appium.md`. Um slug desconhecido retorna uma mensagem em texto simples.