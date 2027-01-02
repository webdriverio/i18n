---
id: visual-reporter
title: 비주얼 리포터
description: "@wdio/visual-service의 JSON 출력으로 비주얼 리포터를 생성하고 탐색하여 로컬 또는 CI 환경에서 비주얼 테스트 차이를 검토합니다."
---

비주얼 리포터(Visual Reporter)는 `@wdio/visual-service` 버전 [v5.2.0](https://github.com/webdriverio/visual-testing/releases/tag/%40wdio%2Fvisual-service%405.2.0)부터 도입된 새로운 기능입니다. 이 리포터를 사용하면 Visual Testing 서비스가 생성한 JSON diff 리포트를 시각화하고 사람이 읽기 쉬운 형식으로 변환할 수 있습니다. 출력 결과를 검토할 수 있는 그래픽 인터페이스를 제공하여 팀이 비주얼 테스트 결과를 더 잘 분석하고 관리할 수 있도록 도와줍니다.

이 기능을 활용하려면 필요한 `output.json` 파일을 생성하기 위한 설정이 되어 있어야 합니다. 이 문서는 비주얼 리포터의 설정, 실행 및 이해 방법을 안내합니다.

# 사전 요구 사항

비주얼 리포터를 사용하기 전에 Visual Testing 서비스가 JSON 리포트 파일을 생성하도록 설정했는지 확인하세요:

```ts
export const config = {
    // ...
    services: [
        [
            "visual",
            {
                createJsonReportFiles: true, // Generates the output.json file
            },
        ],
    ],
};
```

더 자세한 설정 방법은 WebdriverIO [Visual Testing 문서](./) 또는 [`createJsonReportFiles`](./service-options.md#createjsonreportfiles-new)를 참조하세요.

# 설치

비주얼 리포터를 설치하려면 npm을 사용하여 프로젝트에 개발 의존성으로 추가하세요:

```bash
npm install @wdio/visual-reporter --save-dev
```

이렇게 하면 비주얼 테스트로부터 리포트를 생성하는 데 필요한 파일을 사용할 수 있습니다.

# 사용법

## 비주얼 리포트 빌드하기 {#building-the-visual-report}

비주얼 테스트를 실행하여 `output.json` 파일이 생성되면, CLI 또는 대화형 프롬프트를 사용하여 비주얼 리포트를 빌드할 수 있습니다.

### CLI 사용법 {#cli-usage}

다음 CLI 명령어를 실행하여 리포트를 생성할 수 있습니다:

```bash
npx wdio-visual-reporter --jsonOutput=<path-to-output.json> --reportFolder=<path-to-store-report> --logLevel=debug
```

#### 필수 옵션: {#required-options}

-   `--jsonOutput`: Visual Testing 서비스가 생성한 `output.json` 파일의 상대 경로입니다. 이 경로는 명령어를 실행하는 디렉터리를 기준으로 합니다.
-   `--reportFolder`: 생성된 리포트가 저장될 상대 디렉터리입니다. 이 경로 역시 명령어를 실행하는 디렉터리를 기준으로 합니다.

#### 선택 옵션: {#optional-options}

-   `--logLevel`: 상세한 로그를 출력하려면 `debug`로 설정하세요. 특히 문제 해결 시 유용합니다.

#### 예시 {#example}

```bash
npx wdio-visual-reporter --jsonOutput=/path/to/output.json --reportFolder=/path/to/report --logLevel=debug
```

이 명령어는 지정된 폴더에 리포트를 생성하고 콘솔에 피드백을 제공합니다. 예를 들면 다음과 같습니다:

```bash
✔ Build output copied successfully to "/path/to/report".
⠋ Prepare report assets...
✔ Successfully generated the report assets.
```

#### 리포트 보기 {#viewing-the-report}

:::warning
**로컬 서버에서 제공하지 않고** 브라우저에서 `path/to/report/index.html`을 직접 여는 방식은 **작동하지 않습니다**.
:::

리포트를 보려면 [sirv-cli](https://www.npmjs.com/package/sirv-cli)와 같은 간단한 서버를 사용해야 합니다. 다음 명령어로 서버를 시작할 수 있습니다:

```bash
npx sirv-cli /path/to/report --single
```

아래 예시와 유사한 로그가 출력됩니다. 포트 번호는 다를 수 있습니다:

```logs
  Your application is ready~! 🚀

  - Local:      http://localhost:8080
  - Network:    Add `--host` to expose

────────────────── LOGS ──────────────────
```

이제 브라우저에서 제공된 URL을 열어 리포트를 볼 수 있습니다.

### 대화형 프롬프트 사용하기 {#using-interactive-prompts}

또는 다음 명령어를 실행하고 프롬프트에 답하여 리포트를 생성할 수도 있습니다:

```bash
npx @wdio/visual-reporter
```

프롬프트가 필요한 경로와 옵션을 입력하도록 안내합니다. 마지막에는 리포트를 보기 위해 서버를 시작할지 여부도 묻습니다. 서버 시작을 선택하면 도구가 간단한 서버를 실행하고 로그에 URL을 표시합니다. 브라우저에서 이 URL을 열어 리포트를 볼 수 있습니다.

![Visual Reporter CLI](/img/visual/cli-screen-recording.gif)

![Visual Reporter](/img/visual/visual-reporter.gif)

#### 리포트 보기 {#viewing-the-report-1}

:::warning
**로컬 서버에서 제공하지 않고** 브라우저에서 `path/to/report/index.html`을 직접 여는 방식은 **작동하지 않습니다**.
:::

대화형 프롬프트에서 서버를 시작하지 **않기로** 선택한 경우에도, 다음 명령어를 수동으로 실행하여 리포트를 볼 수 있습니다:

```bash
npx sirv-cli /path/to/report --single
```

아래 예시와 유사한 로그가 출력됩니다. 포트 번호는 다를 수 있습니다:

```logs
  Your application is ready~! 🚀

  - Local:      http://localhost:8080
  - Network:    Add `--host` to expose

────────────────── LOGS ──────────────────
```

이제 브라우저에서 제공된 URL을 열어 리포트를 볼 수 있습니다.

# 리포트 데모

리포트가 어떻게 보이는지 예시를 확인하려면 [GitHub Pages 데모](https://webdriverio.github.io/visual-testing/)를 방문하세요.

# 비주얼 리포트 이해하기

비주얼 리포터는 비주얼 테스트 결과를 체계적으로 정리하여 보여줍니다. 각 테스트 실행에 대해 다음을 할 수 있습니다:

-   테스트 케이스 간을 쉽게 탐색하고 집계된 결과를 확인할 수 있습니다.
-   테스트 이름, 사용된 브라우저, 비교 결과와 같은 메타데이터를 검토할 수 있습니다.
-   시각적 차이가 감지된 위치를 보여주는 diff 이미지를 확인할 수 있습니다.

이러한 시각적 표현은 테스트 결과 분석을 단순화하여 시각적 회귀(visual regression)를 더 쉽게 식별하고 해결할 수 있도록 해줍니다.

# CI 통합

Jenkins, GitHub Actions 등 다양한 CI 도구를 지원하기 위해 작업 중입니다. 도움을 주고 싶으시다면 [Discord - Visual Testing](https://discord.com/channels/1097401827202445382/1186908940286574642)으로 연락해 주세요.