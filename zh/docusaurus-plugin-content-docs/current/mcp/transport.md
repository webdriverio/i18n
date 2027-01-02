---
id: transport
title: 传输方式
description: "通过默认的 stdio 传输或 Streamable HTTP 运行 WebdriverIO MCP 服务器，并为你的客户端选择合适的模式。"
---

WebdriverIO MCP 服务器支持两种传输模式：**stdio**（默认）和 **HTTP**。

## stdio（默认） {#stdio-default}

stdio 是标准的 MCP 传输方式。AI 客户端将服务器作为子进程启动，并通过 stdin/stdout 进行通信。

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

对于使用 Claude Desktop、Claude Code、Cursor 以及其他自行管理服务器生命周期的类似客户端的本地环境，请使用 stdio。

## HTTP（Streamable HTTP） {#http-streamable-http}

HTTP 模式将服务器作为监听某个端口的独立进程运行。客户端通过 HTTP 连接到服务器，而不是将其作为子进程启动。在以下情况下使用此模式：

- 你的客户端不支持基于子进程的 MCP（例如 llama.cpp 的 Web UI）
- 你希望在多个客户端之间共享同一个服务器实例
- 你在 Codex 安全模式下运行，子进程执行受到限制
- 你希望服务器在多个客户端会话之间保持运行

### 以 HTTP 模式启动 {#starting-in-http-mode}

```bash
npx @wdio/mcp --http --port 3000
```

服务器只暴露一个端点：`http://localhost:<port>/mcp`

### 完整选项 {#full-options}

```bash
npx @wdio/mcp --http \
  --port 3000 \
  --allowedHosts "localhost,127.0.0.1,::1" \
  --allowedOrigins "http://localhost:5173,https://myapp.example.com"
```

| 标志               | 默认值                      | 描述                                                                            |
| ------------------ | --------------------------- | ------------------------------------------------------------------------------- |
| `--http`           | —                           | 启用 HTTP 传输模式                                                              |
| `--port`           | `3000`                      | 监听的端口                                                                      |
| `--allowedHosts`   | `localhost,127.0.0.1,::1`   | 以逗号分隔的允许的 `Host` 请求头值（DNS 重绑定防护）                            |
| `--allowedOrigins` | _（无 — 浏览器请求被阻止）_ | 以逗号分隔的 CORS 允许的 `Origin` 值。使用 `*` 允许所有来源。                   |

### 安全性 {#security}

**`--allowedHosts`** — 防御 DNS 重绑定攻击。只有 `Host` 请求头与此列表匹配的请求才会被接受。默认值（`localhost,127.0.0.1,::1`）对于本地使用是安全的。如果你在公共网络接口上暴露服务器，请在此处添加你的主机名。

**`--allowedOrigins`** — 控制哪些浏览器来源可以发起跨域请求（CORS）。默认情况下，不允许任何浏览器来源。这会阻止来自任意网站的访问，同时仍允许非浏览器客户端（CLI 工具、API 客户端）访问。设置为 `*` 以允许所有来源，或列出特定来源。

来自非浏览器客户端的请求（没有 `Origin` 请求头）不受 CORS 检查约束；仅适用 `--allowedHosts`。

### 请求大小 {#request-size}

请求体超过 1 MiB（1,048,576 字节）的 HTTP 请求会在到达 MCP 处理程序之前被拒绝，并返回 `413 Payload too large`。

## 使用场景 {#use-cases}

### llama.cpp Web UI {#llamacpp-web-ui}

llama.cpp 的 Web UI 在浏览器中运行，并会在每个请求中发送 `Origin` 请求头。启动服务器时，请使用与 UI 来源匹配的 `--allowedOrigins`：

```bash
# llama.cpp web UI runs at http://localhost:8080
npx @wdio/mcp --http --port 3000 --allowedOrigins "http://localhost:8080"

# Or allow all local origins
npx @wdio/mcp --http --port 3000 --allowedOrigins "*"
```

在 llama.cpp 的设置中，添加一个指向 `http://localhost:3000/mcp` 的 MCP 服务器。

---

### Codex 安全模式 {#codex-secure-mode}

OpenAI Codex 在不支持子进程的沙盒环境中运行。请使用 HTTP 传输，以便 Codex 能够访问在你的主机上运行的 MCP 服务器：

```bash
# Start on your host
npx @wdio/mcp --http --port 3000
```

在你的 Codex MCP 配置中，将服务器 URL 设置为 `http://localhost:3000/mcp`（如果 Codex 在虚拟机中运行，则使用你主机的 IP）。

---

### 按请求架构 {#per-request-architecture}

每个 HTTP 请求都会创建一个全新的 MCP 服务器实例。这意味着：

- 客户端在连接断开后可以重新连接而不会出错。
- 多个客户端可以同时连接（每个客户端获得一个独立的 MCP 会话）。
- 会话状态（活动的浏览器/应用）通过全局状态共享，而不是通过传输状态共享。

这里没有互斥锁；请求是并发处理的。MCP 协议的有状态性（initialize → 工具调用）按每个请求进行处理。