---
id: allure
title: Allure 통합
description: "trace zip, 스크린샷, 비디오 등 DevTools trace 모드 아티팩트를 Allure 리포트에 자동으로 첨부합니다."
---

trace 모드 아티팩트(trace zip과 각 테스트별 스크린샷 및 비디오)는 Allure 리포트에 자동으로 첨부되므로 리포트에서 바로 열어볼 수 있습니다. trace 모드를 활성화하고 이러한 아티팩트를 생성하는 방법은 [Trace Mode](/docs/devtools/wdio/trace-mode)를 참조하세요.

Allure 리포터가 있으면 trace 모드 아티팩트가 Allure 리포트에 자동으로 첨부되며, 별도의 연결 작업이 필요하지 않습니다.

- **`traceGranularity: 'test'`** — 각 테스트의 `trace.zip`(`application/zip`, `show-trace`에서 열 수 있는 다운로드 파일), `screenshot`(`image/png`, 인라인), `video`(`video/webm`, 인라인)가 해당 테스트의 카드에 첨부됩니다. 테스트별 Allure 리포트에는 이 단위(granularity)를 사용하세요. 테스트별 `video`를 인코딩하려면 `PATH`에 `ffmpeg`가 있어야 합니다.
- **`traceGranularity: 'session'` / `'spec'`** — 세션/스펙 전체에 걸친 trace는 디스크에 기록되고 [아티팩트 매니페스트](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest)에 나열되지만, 개별 테스트 카드에는 **첨부되지 않습니다**. 세션/스펙 trace는 해당 테스트가 모두 실행된 후에야 완료되며, 그 시점에는 Allure 카드가 이미 닫혀 있어 첨부할 열린 테스트가 없기 때문입니다. 그래도 이를 리포트에 표시하려면 직접 작성한 `onComplete` 훅에서 매니페스트를 후처리하세요.

어댑터별 지원:

| 어댑터 | 첨부 방식 |
|---|---|
| **WebdriverIO** | `@wdio/allure-reporter`의 `addAttachment`를 통해 정식 지원됩니다. |
| **Selenium** | `allure-js-commons`의 `attachment()`를 통해 지원됩니다. 런타임에 구애받지 않으며 모든 Allure 러너 어댑터에서 첨부되고, 활성화된 `allure-js-commons` 런타임이 있을 때만 동작합니다. |
| **Nightwatch** | **생성 전용** — 파일과 매니페스트는 기록되지만 인라인으로 첨부되지는 않습니다(실시간 Allure 첨부 API가 없음). |

**내장 trace 뷰어.** 아카이브는 이식 가능한 표준 trace 뷰어 디스크 형식을 사용하므로, Allure 리포트 자체의 **내장 trace 뷰어**(Allure ≥ 2.35)에서 첨부된 `trace.zip`을 리포트 안에서 바로 열 수 있습니다.

**리포트 노이즈.** trace 모드에서는 타임라인을 구성하기 위해 액션마다 `takeScreenshot`을 수행하며, Allure는 모든 WebDriver 명령을 스텝으로, `takeScreenshot`마다 스크린샷을 기록합니다. 리포터 자체 옵션으로 이러한 과도한 기록을 끌 수 있으며, trace / 스크린샷 / 비디오 첨부에는 영향을 주지 않습니다.

```ts
reporters: [
  ['allure', {
    outputDir: 'allure-results',
    disableWebdriverStepsReporting: true,
    disableWebdriverScreenshotsReporting: true
  }]
]
```