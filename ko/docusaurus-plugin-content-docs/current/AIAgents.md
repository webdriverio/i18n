---
id: ai-agents
title: 코딩 에이전트를 위한 WebdriverIO
description: 머신 리더블 문서, WebdriverIO MCP 서버, DevTools 트레이스를 사용하여 Cursor, Claude Code, Copilot 또는 기타 코딩 에이전트가 WebdriverIO 테스트를 작성, 실행 및 디버깅할 수 있도록 설정합니다.
---

오늘날 대부분의 WebdriverIO 테스트는 코딩 에이전트와 함께 작성됩니다. 이 페이지에서는 에이전트가 이를 잘 수행하는 데 필요한 세 가지를 제공하는 방법을 보여줍니다: **최신 문서**(추측 대신 v10 코드를 작성하도록), **테스트 대상 앱을 조작할 수 있는 방법**(UI를 탐색하고 셀렉터를 검증할 수 있도록), 그리고 **디버깅 가능한 테스트 실행**(실패한 테스트를 스스로 수정할 수 있도록)입니다.

## 1. 에이전트에게 문서 제공하기 {#1-give-your-agent-the-documentation}

이 사이트의 모든 페이지는 내비게이션, 스크립트, 스타일링 없이 깔끔한 Markdown으로 제공됩니다:

| 리소스 | URL | 용도 |
| --- | --- | --- |
| 문서 인덱스 | [`https://webdriver.io/llms.txt`](https://webdriver.io/llms.txt) | 한 줄 요약이 포함된 모든 페이지의 큐레이션된 맵입니다. 여기서 시작하세요. |
| 전체 문서 | [`https://webdriver.io/llms-full.txt`](https://webdriver.io/llms-full.txt) | 컨텍스트 윈도우가 큰 에이전트를 위한 단일 파일 형태의 전체 문서입니다. |
| 개별 페이지 | URL에 `.md`를 추가합니다. 예: [`/docs/api/browser/url.md`](https://webdriver.io/docs/api/browser/url.md) | 에이전트에 필요한 페이지만 정확히 불러올 때 사용합니다. |
| 콘텐츠 협상 | `Accept: text/markdown` 헤더와 함께 `/docs/*` URL을 요청합니다 | URL을 그대로 가져오는 에이전트와 도구에 사용합니다. |

각 문서 페이지에는 **Copy page** 메뉴도 있어 페이지를 Markdown으로 복사하거나 ChatGPT, Claude 또는 Cursor에서 바로 열 수 있습니다.

### Docs MCP 서버 {#docs-mcp-server}

문서는 `https://webdriver.io/mcp`에서 원격 MCP 서버로도 제공됩니다. 이 서버는 에이전트에게 세 가지 도구를 제공합니다: 적절한 페이지를 찾는 `search_docs`, 페이지를 Markdown으로 읽는 `get_page`, 그리고 전체 섹션을 한 번에 불러오는 `list_sections`입니다. 아래에서 설명하는 WebdriverIO MCP 서버와 함께 추가하세요:

```json title=".mcp.json"
{
    "mcpServers": {
        "webdriverio-docs": {
            "url": "https://webdriver.io/mcp"
        }
    }
}
```

Claude Code의 경우 `claude mcp add --transport http webdriverio-docs https://webdriver.io/mcp`를 실행하세요.

## 에이전트가 `wdio session`을 사용하도록 하기 {#let-your-agent-use-wdio-session}

[`wdio session`](/docs/session)은 셸 명령 사이에서 WebdriverIO 세션을 유지합니다. 에이전트는 브라우저, 휴대폰 또는 데스크톱 앱을 열고, 화면에 표시된 내용의 스냅샷을 찍고, ref를 기반으로 동작을 수행하며, 성공한 단계를 테스트로 내보낼 수 있습니다. 이것이 코딩 에이전트에서 앱을 조작하는 기본 방법입니다. 다음 섹션의 [MCP 서버](/docs/mcp)는 에이전트가 셸 대신 도구를 호출해야 할 때 사용하는 대안입니다.

프로젝트에 스킬을 설치하세요:

```sh
npx wdio session skill --install .
```

이 명령은 `.agents/skills/wdio-session/SKILL.md`를 생성합니다. `npm init wdio`에서 코딩 에이전트 지원을 수락하면 동일한 파일이 생성되며, 아래의 프로젝트 규칙도 추가됩니다.

에이전트가 프로젝트를 직접 생성할 수도 있습니다. 마법사는 모든 질문에 대해 플래그를 받으며, `--yes`는 나머지 항목을 기본값으로 채우므로 입력을 기다리지 않습니다:

```sh
npm init wdio@latest . -- --yes --typescript --framework mocha --browsers chrome --reporters spec
```

`npm init wdio@latest -- --help`는 모든 플래그와 그 값을 나열합니다. [플래그로 마법사에 응답하기](/docs/gettingstarted#answer-the-wizard-with-flags)를 참조하세요. [WebdriverIO Session](/docs/session) 섹션에서는 대상, 스냅샷, `exec`, 내보내기 및 디버깅을 다룹니다. 명령어 레퍼런스: [wdio session 명령어](/docs/session-commands).

### 에이전트에 문서 추가하기 {#add-the-docs-to-your-agent}

모든 채팅에서 문서를 사용할 수 있도록 하려면 에이전트에 인덱스를 추가하세요:

- **Cursor**: Cursor 설정(_Indexing & Docs_)에서 `https://webdriver.io/llms.txt`를 커스텀 문서로 추가한 다음, 채팅에서 `@`와 지정한 이름으로 참조하세요.
- **Claude Code / Codex / 기타 CLI 에이전트**: 프로젝트의 `AGENTS.md` 또는 `CLAUDE.md`에 링크를 추가하세요(아래의 [프로젝트 규칙](#3-add-project-rules) 참조). 에이전트는 필요할 때 필요한 페이지를 가져옵니다.

## 2. 에이전트가 브라우저나 앱을 조작하도록 하기 {#2-let-your-agent-drive-the-browser-or-app}

[WebdriverIO MCP 서버](/docs/mcp)(`@wdio/mcp`)를 사용하면 에이전트가 브라우저(Chrome, Firefox, Edge, Safari), 네이티브 및 하이브리드 모바일 앱(Appium 사용), 클라우드 디바이스를 열고, 접근성 트리를 검사하고, 클릭, 입력, 스크린샷 촬영을 할 수 있습니다. 에이전트는 이를 사용하여 테스트를 작성하기 전에 페이지를 탐색하고, 견고한 셀렉터를 찾고, 실패를 단계별로 재현합니다.

MCP 클라이언트 구성(예: 프로젝트의 `.mcp.json` 또는 `.cursor/mcp.json`)에 추가하세요:

```json title=".mcp.json"
{
    "mcpServers": {
        "wdio-mcp": {
            "command": "npx",
            "args": ["-y", "@wdio/mcp"]
        }
    }
}
```

Claude Code의 경우 커맨드 라인에서 등록하세요:

```sh
claude mcp add --transport stdio wdio-mcp -- npx -y @wdio/mcp
```

세션 옵션은 [MCP 구성](/docs/mcp/configuration)을, BrowserStack, Sauce Labs, TestMu AI 또는 TestingBot에서 실행하려면 [클라우드 제공업체](/docs/mcp/cloud-providers)를 참조하세요.

## 3. 프로젝트 규칙 추가하기 {#3-add-project-rules}

에이전트는 프로젝트의 규칙이 문서로 작성되어 있을 때 훨씬 더 안정적으로 따릅니다. 테스트 프로젝트의 `AGENTS.md`(또는 `CLAUDE.md`, `.cursor/rules`)에 다음과 같은 섹션을 추가하고 경로와 명령어를 조정하세요:

````md title="AGENTS.md"
## End-to-end tests (WebdriverIO v10)

- Docs: https://webdriver.io/llms.txt - fetch the relevant page as Markdown (append `.md`) before using an API you are not sure about. Do not use APIs from WebdriverIO v8 or older.
- Config: `wdio.conf.ts`. Specs: `test/specs/**/*.e2e.ts`. Page objects: `test/pageobjects/`.
- Run all tests: `npx wdio run wdio.conf.ts`
- Run a single spec: `npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts`
- Tests are async: always `await` commands, e.g. `await $('button').click()`. Never use the removed sync mode.
- Prefer user-facing selectors: accessibility name or text (`$('aria/Submit')`, `$('button=Submit')`), then `data-testid`. Avoid XPath and generated CSS classes.
- Rely on auto-waiting and `expect-webdriverio` matchers (`await expect($('h1')).toHaveText('Welcome')`) instead of `browser.pause()`.
- To explore the app or verify a selector, use the `wdio-mcp` MCP server.
- To drive the app from the shell, follow `.agents/skills/wdio-session/SKILL.md` (`npx wdio session`).
- When a test fails, read the DevTools trace in `test-results/` (see `transcript.md`) before changing code.
````

위 규칙은 [모범 사례](/docs/bestpractices), [셀렉터](/docs/selectors) 및 [자동 대기](/docs/autowait)의 권장 사항을 반영합니다.

## 4. 에이전트가 실패한 테스트를 디버깅하도록 하기 {#4-let-the-agent-debug-failing-tests}

[WebdriverIO DevTools](/docs/devtools) 서비스는 모든 실행의 **트레이스**를 기록할 수 있습니다. 트레이스는 각 액션에 대한 단계별 Markdown 트랜스크립트, 스크린샷, 접근성 트리 스냅샷 및 네트워크 로그를 포함하는 이식 가능한 아티팩트입니다. 이를 통해 에이전트는 브라우저 창 없이도 사람이 테스트를 지켜보며 얻는 것과 동일한 정보를 얻을 수 있습니다.

서비스를 설치하고 트레이스 모드를 활성화하세요:

```sh
npm install @wdio/devtools-service --save-dev
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: [
        ['devtools', {
            mode: 'trace',
            // 테스트당 하나의 트레이스를 생성하면 단일 실패를 에이전트에게 쉽게 전달할 수 있습니다
            traceGranularity: 'test',
            // zip 대신 일반 파일로 저장하여 에이전트가 직접 읽을 수 있습니다
            traceFormat: 'ndjson-directory'
        }]
    ]
}
```

실행 후 트레이스는 `test-results/`에 기록됩니다. 에이전트에게 실패한 테스트의 폴더를 지정하고 `transcript.md`를 먼저 읽도록 요청하세요. 세분성 및 보존 기간을 포함한 모든 옵션은 [트레이스 모드](/docs/devtools/wdio/trace-mode)를 참조하세요.

## 권장 워크플로 {#recommended-workflow}

1. 에이전트에게 MCP 서버로 테스트 대상 기능을 탐색하고 셀렉터를 제안하도록 요청합니다.
2. 필요에 따라 WebdriverIO 문서 페이지를 가져오면서 프로젝트 규칙에 따라 스펙과 페이지 객체를 작성하도록 합니다.
3. `--spec`으로 단일 스펙을 실행하고 통과할 때까지 반복하도록 합니다.
4. CI에서 테스트가 실패하면 해당 테스트의 트레이스를 에이전트에게 제공하고 테스트를 수정하거나 버그를 보고하도록 합니다.

## 다음 단계 {#next-steps}

- [시작하기](/docs/gettingstarted) - `npm init wdio@latest`로 프로젝트 생성하기
- [WebdriverIO MCP](/docs/mcp) - MCP 서버가 제공하는 모든 도구
- [DevTools](/docs/devtools) - 라이브 모드와 트레이스 모드
- [모범 사례](/docs/bestpractices) - 좋은 WebdriverIO 테스트의 모습
- [v9에서 v10으로](/docs/v10-migration#migrate-with-a-coding-agent) - 기존 테스트 스위트를 위한 마이그레이션 스킬