---
id: transport
title: 전송 방식
description: "WebdriverIO MCP 서버를 기본 stdio 전송 방식 또는 Streamable HTTP로 실행하고, 클라이언트에 맞는 모드를 선택하세요."
---

WebdriverIO MCP 서버는 두 가지 전송 모드를 지원합니다: **stdio**(기본값)와 **HTTP**.

## stdio (기본값) {#stdio-default}

stdio는 표준 MCP 전송 방식입니다. AI 클라이언트가 서버를 자식 프로세스로 실행하고 stdin/stdout을 통해 통신합니다.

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

Claude Desktop, Claude Code, Cursor 등 서버 수명 주기를 직접 관리하는 클라이언트를 사용하는 로컬 환경에서는 stdio를 사용하세요.

## HTTP (Streamable HTTP) {#http-streamable-http}

HTTP 모드는 서버를 포트에서 수신 대기하는 독립 실행형 프로세스로 실행합니다. 클라이언트는 서버를 하위 프로세스로 실행하는 대신 HTTP를 통해 연결합니다. 다음과 같은 경우에 사용하세요:

- 클라이언트가 하위 프로세스 기반 MCP를 지원하지 않는 경우 (예: llama.cpp의 웹 UI)
- 하나의 서버 인스턴스를 여러 클라이언트에서 공유하려는 경우
- 하위 프로세스 실행이 제한되는 Codex 보안 모드에서 실행하는 경우
- 여러 클라이언트 세션에 걸쳐 서버를 계속 실행하려는 경우

### HTTP 모드로 시작하기 {#starting-in-http-mode}

```bash
npx @wdio/mcp --http --port 3000
```

서버는 단일 엔드포인트를 제공합니다: `http://localhost:<port>/mcp`

### 전체 옵션 {#full-options}

```bash
npx @wdio/mcp --http \
  --port 3000 \
  --allowedHosts "localhost,127.0.0.1,::1" \
  --allowedOrigins "http://localhost:5173,https://myapp.example.com"
```

| 플래그             | 기본값                      | 설명                                                                            |
| ------------------ | --------------------------- | ------------------------------------------------------------------------------- |
| `--http`           | —                           | HTTP 전송 모드 활성화                                                           |
| `--port`           | `3000`                      | 수신 대기할 포트                                                                |
| `--allowedHosts`   | `localhost,127.0.0.1,::1`   | 쉼표로 구분된 허용 `Host` 헤더 값 (DNS 리바인딩 보호)                           |
| `--allowedOrigins` | _(없음 — 브라우저 차단)_    | 쉼표로 구분된 CORS 허용 `Origin` 값. 모든 출처를 허용하려면 `*`를 사용하세요.   |

### 보안 {#security}

**`--allowedHosts`** — DNS 리바인딩 공격을 방지합니다. 이 목록과 일치하는 `Host` 헤더를 가진 요청만 허용됩니다. 기본값(`localhost,127.0.0.1,::1`)은 로컬 사용에 안전합니다. 서버를 공용 인터페이스에 노출하는 경우 여기에 호스트 이름을 추가하세요.

**`--allowedOrigins`** — 어떤 브라우저 출처가 교차 출처 요청(CORS)을 할 수 있는지 제어합니다. 기본적으로 어떤 브라우저 출처도 허용되지 않습니다. 이는 임의의 웹사이트로부터의 접근을 차단하면서도 브라우저가 아닌 클라이언트(CLI 도구, API 클라이언트)의 접근은 허용합니다. 모든 출처를 허용하려면 `*`로 설정하거나, 특정 출처를 나열하세요.

브라우저가 아닌 클라이언트의 요청(`Origin` 헤더 없음)은 CORS 검사 대상이 아니며, `--allowedHosts`만 적용됩니다.

### 요청 크기 {#request-size}

본문이 1 MiB(1,048,576바이트)를 초과하는 HTTP 요청은 MCP 핸들러에 도달하기 전에 `413 Payload too large`로 거부됩니다.

## 사용 사례 {#use-cases}

### llama.cpp 웹 UI {#llamacpp-web-ui}

llama.cpp의 웹 UI는 브라우저에서 실행되며 모든 요청에 `Origin` 헤더를 전송합니다. UI의 출처와 일치하는 `--allowedOrigins`로 서버를 시작하세요:

```bash
# llama.cpp 웹 UI는 http://localhost:8080에서 실행됩니다
npx @wdio/mcp --http --port 3000 --allowedOrigins "http://localhost:8080"

# 또는 모든 로컬 출처 허용
npx @wdio/mcp --http --port 3000 --allowedOrigins "*"
```

llama.cpp 설정에서 `http://localhost:3000/mcp`를 가리키는 MCP 서버를 추가하세요.

---

### Codex 보안 모드 {#codex-secure-mode}

OpenAI Codex는 하위 프로세스를 지원하지 않는 샌드박스 환경에서 실행됩니다. Codex가 호스트 머신에서 실행 중인 MCP 서버에 접근할 수 있도록 HTTP 전송 방식을 사용하세요:

```bash
# 호스트에서 시작
npx @wdio/mcp --http --port 3000
```

Codex MCP 구성에서 서버 URL을 `http://localhost:3000/mcp`로 설정하세요(Codex가 VM에서 실행되는 경우 호스트의 IP 사용).

---

### 요청별 아키텍처 {#per-request-architecture}

각 HTTP 요청은 새로운 MCP 서버 인스턴스를 생성합니다. 이는 다음을 의미합니다:

- 클라이언트는 연결이 끊어진 후 오류 없이 다시 연결할 수 있습니다.
- 여러 클라이언트가 동시에 연결할 수 있습니다(각각 독립적인 MCP 세션을 가집니다).
- 세션 상태(활성 브라우저/앱)는 전송 상태가 아닌 전역 상태를 통해 공유됩니다.

뮤텍스는 없으며, 요청은 동시에 처리됩니다. MCP 프로토콜의 상태 유지(initialize → 도구 호출)는 요청별로 처리됩니다.