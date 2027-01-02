---
id: gettingstarted
title: 시작하기
description: npm init wdio@latest로 WebdriverIO 프로젝트를 만들고, 첫 번째 테스트를 실행한 다음 사용 중인 플랫폼에 맞는 다음 가이드를 찾아보세요.
---

명령어 하나로 기존 프로젝트나 새 프로젝트에 WebdriverIO를 설정한 다음 첫 번째 테스트를 실행하세요. 구성 마법사는 무엇을 테스트할지(웹, 모바일, 데스크톱 또는 VS Code 확장), 어떤 프레임워크와 리포터를 사용할지 묻고 필요한 모든 것을 설치해 줍니다.

:::info
이 문서는 WebdriverIO __v10__용 문서입니다. 아직 v9를 사용 중이신가요? [v9 문서](https://v9.webdriver.io)를 사용하거나 [v10 마이그레이션 가이드](/docs/v10-migration)를 따르세요.
:::

:::tip 코딩 에이전트를 사용하시나요?
에이전트에 [`https://webdriver.io/llms.txt`](https://webdriver.io/llms.txt)를 알려주거나 `https://webdriver.io/mcp`에서 문서 MCP 서버를 연결하세요. [코딩 에이전트를 위한 WebdriverIO](/docs/ai-agents)를 참조하세요.
:::

## WebdriverIO 설정 시작하기 {#initiate-a-webdriverio-setup}

[WebdriverIO Starter Toolkit](https://www.npmjs.com/package/create-wdio)은 기존 프로젝트나 새 프로젝트에 완전한 WebdriverIO 설정을 추가합니다. 기존 프로젝트의 루트 디렉터리에서 다음을 실행하세요:

<Tabs
  defaultValue="npm"
  values={[
    {label: 'NPM', value: 'npm'},
    {label: 'Yarn', value: 'yarn'},
    {label: 'pnpm', value: 'pnpm'},
    {label: 'bun', value: 'bun'},
  ]
}>
<TabItem value="npm">

```sh
npm init wdio@latest .
```

또는 새 프로젝트를 만들고 싶다면:

```sh
npm init wdio@latest ./path/to/new/project
```

</TabItem>
<TabItem value="yarn">

:::note

Yarn 2 이상에서는 Plug'n'Play가 지원되지 않습니다. 마법사를 실행하기 전에 프로젝트의 `.yarnrc.yml` 파일에 `nodeLinker: node-modules`를 추가하세요:

```sh
echo 'nodeLinker: node-modules' >> .yarnrc.yml
```

Yarn 1은 지원되지 않습니다.

:::

```sh
yarn create wdio .
```

또는 새 프로젝트를 만들고 싶다면:

```sh
yarn create wdio ./path/to/new/project
```

</TabItem>
<TabItem value="pnpm">

```sh
pnpm create wdio@latest .
```

또는 새 프로젝트를 만들고 싶다면:

```sh
pnpm create wdio@latest ./path/to/new/project
```

pnpm 11 이상에서는 마법사가 프로젝트의 `pnpm-workspace.yaml` 파일에 `strictDepBuilds: false`를 저장합니다. 그러면 pnpm은 설치된 패키지의 빌드 스크립트에서 실패하는 대신 해당 스크립트를 건너뜁니다. WebdriverIO에는 이 스크립트가 필요하지 않습니다. 상위 폴더에만 `pnpm-workspace.yaml` 파일이 있는 경우, 마법사는 어떤 파일도 변경하지 않고 설정을 추가할 위치를 알려줍니다.

</TabItem>
<TabItem value="bun">

```sh
bun create wdio@latest .
```

또는 새 프로젝트를 만들고 싶다면:

```sh
bun create wdio@latest ./path/to/new/project
```

</TabItem>
</Tabs>

이 단일 명령어는 WebdriverIO CLI 도구를 다운로드하고 테스트 스위트 구성을 도와주는 구성 마법사를 실행합니다.

<CreateProjectAnimation />

마법사는 설정 과정을 안내하는 일련의 질문을 표시합니다. `--yes` 매개변수를 전달하면 [Page Object](https://martinfowler.com/bliki/PageObject.html) 패턴을 사용하여 Chrome과 함께 Mocha를 사용하는 기본 설정을 선택할 수 있습니다.

<Tabs
  defaultValue="npm"
  values={[
    {label: 'NPM', value: 'npm'},
    {label: 'Yarn', value: 'yarn'},
    {label: 'pnpm', value: 'pnpm'},
    {label: 'bun', value: 'bun'},
  ]
}>
<TabItem value="npm">

```sh
npm init wdio@latest . -- --yes
```

</TabItem>
<TabItem value="yarn">

Yarn 2 이상에서는 먼저 프로젝트의 `.yarnrc.yml` 파일에 `nodeLinker: node-modules`를 추가하세요. Plug'n'Play는 지원되지 않습니다.

```sh
yarn create wdio . --yes
```

</TabItem>
<TabItem value="pnpm">

```sh
pnpm create wdio@latest . --yes
```

</TabItem>
<TabItem value="bun">

```sh
bun create wdio@latest . --yes
```

</TabItem>
</Tabs>

### 플래그로 마법사에 답하기 {#answer-the-wizard-with-flags}

마법사의 모든 질문에는 명령줄 플래그가 있습니다. 플래그는 해당 질문에 답하며, 마법사는 나머지 질문만 묻습니다. `--yes`와 함께 사용하면 마법사는 나머지 질문에 기본값을 사용하고 아무것도 묻지 않는데, 이는 코딩 에이전트나 CI 작업에 필요한 방식입니다:

```sh
# JavaScript로 작성된 Cucumber, spec 및 JUnit 리포터 사용
npm init wdio@latest . -- --yes --framework cucumber --no-typescript --reporters spec,junit

# Chrome 대신 Firefox와 Edge 사용
npm init wdio@latest . -- --yes --browsers firefox,edge

# Appium을 사용하는 Android 앱
npm init wdio@latest . -- --yes --mobile-environment android

# React 컴포넌트 테스트
npm init wdio@latest . -- --yes --runner component --preset react

# 구성 파일은 작성하되, 의존성은 직접 설치
npm init wdio@latest . -- --yes --no-npm-install
```

Yarn, pnpm, bun에서는 `--` 구분자 없이 플래그를 전달하세요. 예: `pnpm create wdio@latest . --yes --framework cucumber`.

가장 일반적인 플래그:

| 플래그 | 값 |
| --- | --- |
| `--runner` | `e2e` (기본값), `component`, `desktop`, `vscode`, `roku` |
| `--framework` | `mocha` (기본값), `jasmine`, `cucumber`, `vitest`, `serenity-mocha`, `serenity-jasmine`, `serenity-cucumber` |
| `--typescript` / `--no-typescript` | 프로젝트에 `tsconfig.json`이 있으면 TypeScript가 기본값입니다 |
| `--browsers` | `chrome` (기본값), `firefox`, `safari`, `edge`의 쉼표로 구분된 목록 |
| `--mobile-environment` | `android`, `ios` |
| `--backend` | `local` (기본값), `saucelabs`, `browserstack`, `experitest`, `grid`, `other` |
| `--preset` | `lit`, `vue`, `svelte`, `solid`, `stencil`, `react`, `preact`, `other`, `--runner component`와 함께 사용 |
| `--desktop-framework` | `electron`, `tauri`, `dioxus`, `macos`, `--runner desktop`과 함께 사용 |
| `--reporters`, `--services`, `--plugins` | 쉼표로 구분된 짧은 이름, 예: `--reporters spec,junit --services visual` |
| `--agent-support` / `--no-agent-support` | `AGENTS.md` 섹션과 `wdio-session` 스킬 작성 (기본적으로 활성화) |
| `--npm-install` / `--no-npm-install` | 의존성 설치 (기본적으로 활성화) |

`npm init wdio@latest -- --help`는 모든 플래그와 각 플래그가 허용하는 값, 그리고 답하는 질문을 나열합니다. 불리언 플래그는 `--no-` 접두사를 사용할 수 있습니다. 동일한 플래그는 `npx wdio config`에서도 작동합니다.

마법사는 각 플래그를 사용자의 설정과 대조하여 확인합니다. 알 수 없는 값, 마법사가 묻지 않을 질문에 대한 플래그, 또는 사용자의 설정에서 제공하지 않을 값이 있으면 파일을 작성하기 전에 종료 코드 2와 함께 중단됩니다:

```
Error: --preset does not apply to this setup. UI framework of your components (with --runner component).
```

## CLI 수동 설치 {#install-cli-manually}

다음과 같이 CLI 패키지를 프로젝트에 수동으로 추가할 수도 있습니다:

```sh
npm i --save-dev @wdio/cli
npx wdio --version # 예: `8.13.10` 출력

# 구성 마법사 실행
npx wdio config
```

pnpm 11은 `edgedriver` 및 `geckodriver` 설치 스크립트 때문에 `ERR_PNPM_IGNORED_BUILDS`와 함께 설치를 중단합니다. 이 스크립트는 드라이버를 미리 다운로드할 뿐이며, WebdriverIO는 세션이 시작될 때 누락된 드라이버를 다운로드합니다. 이를 건너뛰려면 `pnpm-workspace.yaml`의 `allowBuilds`에 추가하세요. 사전 다운로드를 유지하려면 대신 항목을 `true`로 설정하세요:

```yaml
allowBuilds:
  edgedriver: false
  geckodriver: false
```

## 테스트 실행 {#run-test}

`run` 명령어를 사용하고 방금 생성한 WebdriverIO 구성 파일을 지정하여 테스트 스위트를 시작할 수 있습니다:

```sh
npx wdio run ./wdio.conf.js
```

특정 테스트 파일을 실행하려면 `--spec` 매개변수를 추가할 수 있습니다:

```sh
npx wdio run ./wdio.conf.js --spec example.e2e.js
```

또는 구성 파일에 스위트를 정의하고 해당 스위트에 정의된 테스트 파일만 실행할 수 있습니다:

```sh
npx wdio run ./wdio.conf.js --suite exampleSuiteName
```

## 스크립트에서 실행 {#run-in-a-script}

Node.JS 스크립트 내에서 [Standalone 모드](/docs/setuptypes#standalone-mode)의 자동화 엔진으로 WebdriverIO를 사용하려면 WebdriverIO를 직접 설치하고 패키지로 사용할 수도 있습니다. 예를 들어 웹사이트의 스크린샷을 생성하려면:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fc362f2f8dd823d294b9bb5f92bd5991339d4591/getting-started/run-in-script.js#L2-L19
```

__참고:__ 모든 WebdriverIO 명령은 비동기식이며 [`async/await`](https://javascript.info/async-await)를 사용하여 적절히 처리해야 합니다.

## 테스트 녹화 {#record-tests}

WebdriverIO는 화면에서 테스트 동작을 녹화하고 WebdriverIO 테스트 스크립트를 자동으로 생성하여 시작을 도와주는 도구를 제공합니다. 자세한 내용은 [Chrome DevTools Recorder로 테스트 녹화하기](/docs/record)를 참조하세요.

## 시스템 요구 사항 {#system-requirements}

[Node.js](http://nodejs.org)가 설치되어 있어야 합니다.

- 최소 v22.23.4, v24.22.1 또는 v26.12.1(또는 해당 라인의 이후 릴리스)을 설치하세요. 이 버전들은 eMudhra 중간 CA 침해에 대응하여 [업데이트된 CA 저장소](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases)가 포함된 첫 번째 릴리스입니다
- LTS 릴리스이거나 LTS 릴리스가 될 릴리스만 공식적으로 지원됩니다

현재 시스템에 Node가 설치되어 있지 않다면, 여러 활성 Node.js 버전을 관리하는 데 도움이 되는 [NVM](https://github.com/creationix/nvm)이나 [Volta](https://volta.sh/) 같은 도구를 사용하는 것을 권장합니다. NVM은 널리 사용되는 선택지이며, Volta도 좋은 대안입니다.

## 소개 영상 보기 {#watch-the-introduction}

<LiteYouTubeEmbed
    id="rA4IFNyW54c"
    title="Getting Started with WebdriverIO"
/>

더 많은 영상은 [공식 YouTube 채널](https://youtube.com/@webdriverio)에서 볼 수 있습니다.

## 다음 단계 {#next-steps}

- 플랫폼 선택: [웹 브라우저](/docs/platforms/web), [모바일 앱](/docs/platforms/mobile), [데스크톱 앱](/docs/platforms/desktop) 또는 [확장 프로그램 및 에디터](/docs/platforms/apps-and-extensions)
- [요소 선택](/docs/selectors) 및 [어설션](/docs/assertion) 작성 방법 알아보기
- [`wdio.conf.ts`](/docs/configurationfile)에서 테스트 러너 구성하기
- [Discord](https://discord.webdriver.io)에서 도움 받기