---
id: githubactions
title: Github Actions
description: "저장소에 워크플로 파일을 추가하여 GitHub Actions에서 WebdriverIO 테스트를 실행하세요."
---

저장소가 Github에 호스팅되어 있다면, [Github Actions](https://docs.github.com/en/actions)를 사용하여 Github의 인프라에서 테스트를 실행할 수 있습니다.

1. 변경 사항을 푸시할 때마다
2. 풀 리퀘스트가 생성될 때마다
3. 예약된 시간에
4. 수동 트리거로

저장소의 루트에 `.github/workflows` 디렉터리를 생성하세요. 그리고 Yaml 파일을 추가하세요. 예를 들어 `.github/workflows/ci.yaml`과 같습니다. 이 파일에서 테스트 실행 방법을 구성합니다.

참조 구현은 [jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml)를, 테스트 실행 예시는 [sample test runs](https://github.com/webdriverio/jasmine-boilerplate/actions?query=workflow%3ACI)를 참고하세요.

```yaml reference
https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml
```

워크플로 파일 생성에 대한 자세한 내용은 [Github Docs](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/manually-running-a-workflow?tool=cli)에서 확인하세요.

## Windows 러너에서의 Firefox {#firefox-on-windows-runners}

기본적으로 Geckodriver는 각 임시 Firefox 프로필을 `C:` 시스템 디스크의 `%TEMP%`에 생성합니다. GitHub 호스팅 Windows 러너에서는 동시에 시작되는 여러 Firefox 세션이 `C:`의 디스크 큐를 가득 채웁니다. 그러면 실행 중인 Firefox 세션이 5~20초 동안 응답하지 않게 되고, 테스트가 시간 초과됩니다.

WebdriverIO가 GitHub Actions의 Windows 환경(`RUNNER_TEMP`가 설정된 경우)에서 Geckodriver를 시작하면, Firefox 프로필을 `RUNNER_TEMP`에 생성합니다. 이 폴더는 GitHub 호스팅 러너에서 `D:`에 있습니다. Geckodriver는 세션이 종료되면 여전히 각 프로필을 삭제합니다. 직접 설정한 `profileRoot`가 항상 우선합니다. 프로필을 `%TEMP%`에 유지하려면 다음과 같이 설정하세요:

```ts title="wdio.conf.ts"
import os from 'node:os'

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'firefox',
        'wdio:geckodriverOptions': { profileRoot: os.tmpdir() }
    }]
}
```

`windows-latest`(Windows Server 2025, 2 코어, 4 논리 프로세서)에서 최대 4개의 Chrome 및 Firefox 세션을 동시에 실행하고, 각각 10개의 작업으로 측정한 결과입니다:

| 프로필 위치 | 5초 이상의 Firefox 멈춤 | 세션 시작(`POST /session`), 중앙값 / 최대값 |
|---|---|---|
| `C:`의 `%TEMP%` | 14회, 10개 작업 중 7개 | 7.3초 / 36.0초 |
| `D:`의 `RUNNER_TEMP` | 0 | 2.3초 / 13.0초 |

다른 CI 시스템은 `RUNNER_TEMP`를 설정하지 않으므로 프로필은 `%TEMP%`에 그대로 남습니다. 그곳에서도 동일한 멈춤 현상이 발생한다면, `profileRoot`를 시스템 디스크가 아닌 디스크의 폴더로 설정하세요:

| CI 시스템 | WebdriverIO의 기본값 | CI의 임시 폴더 |
|---|---|---|
| GitHub Actions, GitHub 호스팅 | `RUNNER_TEMP`(`D:`)의 프로필 | `RUNNER_TEMP` |
| GitHub Actions, 자체 호스팅 | `RUNNER_TEMP`의 프로필(시스템 디스크에 있지 않은지 확인하세요) | `RUNNER_TEMP` |
| Azure Pipelines | `%TEMP%`(측정되지 않음) | `AGENT_TEMPDIRECTORY` |
| Jenkins | `%TEMP%` | `WORKSPACE_TMP` |
| 기타 CI 시스템 | `%TEMP%` | — |