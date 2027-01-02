---
id: transport
title: Transporte
description: "Execute o servidor MCP do WebdriverIO pelo transporte stdio padrão ou via Streamable HTTP, e escolha o modo certo para o seu cliente."
---

O servidor MCP do WebdriverIO suporta dois modos de transporte: **stdio** (padrão) e **HTTP**.

## stdio (padrão) {#stdio-default}

stdio é o transporte MCP padrão. O cliente de IA inicia o servidor como um processo filho e se comunica via stdin/stdout.

```json
{
  "mcpServers": {
    "webdriverio": {
      "command": "npx",
      "args": ["-y", "@wdio/mcp"]
    }
  }
}
```

Use stdio para configurações locais com Claude Desktop, Claude Code, Cursor e clientes semelhantes que gerenciam o ciclo de vida do servidor por conta própria.

## HTTP (Streamable HTTP) {#http-streamable-http}

O modo HTTP executa o servidor como um processo independente que escuta em uma porta. Os clientes se conectam a ele via HTTP em vez de iniciá-lo como um subprocesso. Use este modo quando:

- Seu cliente não suporta MCP baseado em subprocesso (por exemplo, a interface web do llama.cpp)
- Você deseja compartilhar uma única instância do servidor entre vários clientes
- Você está executando no modo seguro do Codex, onde a execução de subprocessos é restrita
- Você deseja manter o servidor em execução entre várias sessões de cliente

### Iniciando no modo HTTP {#starting-in-http-mode}

```bash
npx @wdio/mcp --http --port 3000
```

O servidor expõe um único endpoint: `http://localhost:<port>/mcp`

### Opções completas {#full-options}

```bash
npx @wdio/mcp --http \
  --port 3000 \
  --allowedHosts "localhost,127.0.0.1,::1" \
  --allowedOrigins "http://localhost:5173,https://myapp.example.com"
```

| Flag               | Padrão                      | Descrição                                                                                       |
| ------------------ | --------------------------- | ----------------------------------------------------------------------------------------------- |
| `--http`           | —                           | Ativa o modo de transporte HTTP                                                                 |
| `--port`           | `3000`                      | Porta na qual escutar                                                                           |
| `--allowedHosts`   | `localhost,127.0.0.1,::1`   | Valores permitidos do cabeçalho `Host`, separados por vírgula (proteção contra DNS rebinding)    |
| `--allowedOrigins` | _(nenhum — navegadores bloqueados)_ | Valores de `Origin` permitidos para CORS, separados por vírgula. Use `*` para permitir todas as origens. |

### Segurança {#security}

**`--allowedHosts`** — Protege contra ataques de DNS rebinding. Apenas requisições com um cabeçalho `Host` correspondente a esta lista são aceitas. O padrão (`localhost,127.0.0.1,::1`) é seguro para uso local. Se você expuser o servidor em uma interface pública, adicione seu hostname aqui.

**`--allowedOrigins`** — Controla quais origens de navegador podem fazer requisições de origem cruzada (CORS). Por padrão, nenhuma origem de navegador é permitida. Isso bloqueia o acesso de sites arbitrários, enquanto ainda permite clientes que não são navegadores (ferramentas de CLI, clientes de API). Defina como `*` para permitir todas as origens, ou liste origens específicas.

Requisições de clientes que não são navegadores (sem cabeçalho `Origin`) não estão sujeitas à verificação de CORS; apenas `--allowedHosts` se aplica.

### Tamanho da requisição {#request-size}

Requisições HTTP com um corpo acima de 1 MiB (1.048.576 bytes) são rejeitadas com `413 Payload too large` antes de chegarem ao handler MCP.

## Casos de uso {#use-cases}

### Interface web do llama.cpp {#llamacpp-web-ui}

A interface web do llama.cpp é executada no navegador e envia um cabeçalho `Origin` em todas as requisições. Inicie o servidor com `--allowedOrigins` correspondente à origem da interface:

```bash
# A interface web do llama.cpp é executada em http://localhost:8080
npx @wdio/mcp --http --port 3000 --allowedOrigins "http://localhost:8080"

# Ou permita todas as origens locais
npx @wdio/mcp --http --port 3000 --allowedOrigins "*"
```

Nas configurações do llama.cpp, adicione um servidor MCP apontando para `http://localhost:3000/mcp`.

---

### Modo seguro do Codex {#codex-secure-mode}

O OpenAI Codex é executado em um ambiente isolado (sandbox) sem suporte a subprocessos. Use o transporte HTTP para que o Codex possa alcançar o servidor MCP em execução na sua máquina host:

```bash
# Inicie no seu host
npx @wdio/mcp --http --port 3000
```

Na sua configuração MCP do Codex, defina a URL do servidor como `http://localhost:3000/mcp` (ou o IP do seu host, se o Codex for executado em uma VM).

---

### Arquitetura por requisição {#per-request-architecture}

Cada requisição HTTP cria uma nova instância do servidor MCP. Isso significa que:

- Os clientes podem se reconectar após perder uma conexão sem erros.
- Vários clientes podem se conectar simultaneamente (cada um recebe uma sessão MCP independente).
- O estado da sessão (o navegador/aplicativo ativo) é compartilhado por meio de estado global, não do estado do transporte.

Não há mutex; as requisições são tratadas de forma concorrente. O caráter stateful do protocolo MCP (initialize → chamadas de ferramentas) é tratado por requisição.