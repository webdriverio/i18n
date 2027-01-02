---
id: transport
title: トランスポート
description: "WebdriverIO MCPサーバーをデフォルトのstdioトランスポートまたはStreamable HTTP経由で実行し、クライアントに適したモードを選択します。"
---

WebdriverIO MCPサーバーは、**stdio**（デフォルト）と**HTTP**の2つのトランスポートモードをサポートしています。

## stdio (default) {#stdio-default}

stdioは標準的なMCPトランスポートです。AIクライアントがサーバーを子プロセスとして起動し、stdin/stdout経由で通信します。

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

Claude Desktop、Claude Code、Cursorなど、サーバーのライフサイクルを自身で管理するクライアントを使用したローカル環境では、stdioを使用してください。

## HTTP (Streamable HTTP) {#http-streamable-http}

HTTPモードでは、サーバーはポートをリッスンするスタンドアロンプロセスとして実行されます。クライアントはサーバーをサブプロセスとして起動するのではなく、HTTP経由で接続します。次のような場合に使用してください：

- クライアントがサブプロセスベースのMCPをサポートしていない場合（例：llama.cppのWeb UI）
- 1つのサーバーインスタンスを複数のクライアントで共有したい場合
- サブプロセスの実行が制限されているCodexのセキュアモードで実行している場合
- 複数のクライアントセッションにわたってサーバーを実行し続けたい場合

### HTTPモードでの起動 {#starting-in-http-mode}

```bash
npx @wdio/mcp --http --port 3000
```

サーバーは単一のエンドポイント`http://localhost:<port>/mcp`を公開します。

### 全オプション {#full-options}

```bash
npx @wdio/mcp --http \
  --port 3000 \
  --allowedHosts "localhost,127.0.0.1,::1" \
  --allowedOrigins "http://localhost:5173,https://myapp.example.com"
```

| フラグ             | デフォルト                  | 説明                                                                            |
| ------------------ | --------------------------- | ------------------------------------------------------------------------------- |
| `--http`           | —                           | HTTPトランスポートモードを有効にする                                            |
| `--port`           | `3000`                      | リッスンするポート                                                              |
| `--allowedHosts`   | `localhost,127.0.0.1,::1`   | 許可する`Host`ヘッダー値のカンマ区切りリスト（DNSリバインディング保護）         |
| `--allowedOrigins` | _（なし — ブラウザはブロック）_ | CORSで許可する`Origin`値のカンマ区切りリスト。すべてのオリジンを許可するには`*`を使用します。 |

### セキュリティ {#security}

**`--allowedHosts`** — DNSリバインディング攻撃から保護します。このリストに一致する`Host`ヘッダーを持つリクエストのみが受け入れられます。デフォルト（`localhost,127.0.0.1,::1`）はローカルでの使用において安全です。サーバーをパブリックインターフェースで公開する場合は、ここにホスト名を追加してください。

**`--allowedOrigins`** — クロスオリジンリクエスト（CORS）を行えるブラウザのオリジンを制御します。デフォルトでは、ブラウザのオリジンは一切許可されません。これにより、任意のWebサイトからのアクセスをブロックしつつ、ブラウザ以外のクライアント（CLIツール、APIクライアント）からのアクセスは引き続き許可されます。すべてのオリジンを許可するには`*`を設定するか、特定のオリジンを列挙してください。

ブラウザ以外のクライアントからのリクエスト（`Origin`ヘッダーなし）はCORSチェックの対象外であり、`--allowedHosts`のみが適用されます。

### リクエストサイズ {#request-size}

ボディが1 MiB（1,048,576バイト）を超えるHTTPリクエストは、MCPハンドラーに到達する前に`413 Payload too large`で拒否されます。

## ユースケース {#use-cases}

### llama.cpp Web UI {#llamacpp-web-ui}

llama.cppのWeb UIはブラウザ上で動作し、すべてのリクエストで`Origin`ヘッダーを送信します。UIのオリジンに一致する`--allowedOrigins`を指定してサーバーを起動してください：

```bash
# llama.cpp web UI runs at http://localhost:8080
npx @wdio/mcp --http --port 3000 --allowedOrigins "http://localhost:8080"

# Or allow all local origins
npx @wdio/mcp --http --port 3000 --allowedOrigins "*"
```

llama.cppの設定で、`http://localhost:3000/mcp`を指すMCPサーバーを追加してください。

---

### Codexセキュアモード {#codex-secure-mode}

OpenAI Codexはサブプロセスをサポートしないサンドボックス環境で実行されます。Codexがホストマシン上で実行されているMCPサーバーにアクセスできるよう、HTTPトランスポートを使用してください：

```bash
# Start on your host
npx @wdio/mcp --http --port 3000
```

CodexのMCP設定で、サーバーURLを`http://localhost:3000/mcp`（CodexがVM内で実行されている場合はホストのIP）に設定してください。

---

### リクエストごとのアーキテクチャ {#per-request-architecture}

各HTTPリクエストごとに新しいMCPサーバーインスタンスが作成されます。これは次のことを意味します：

- クライアントは接続が切断された後でも、エラーなく再接続できます。
- 複数のクライアントが同時に接続できます（それぞれが独立したMCPセッションを持ちます）。
- セッション状態（アクティブなブラウザ/アプリ）は、トランスポートの状態ではなくグローバルな状態を介して共有されます。

ミューテックスはなく、リクエストは並行して処理されます。MCPプロトコルのステートフル性（initialize → ツール呼び出し）はリクエストごとに処理されます。