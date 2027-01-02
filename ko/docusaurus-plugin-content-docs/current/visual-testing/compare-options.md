---
id: compare-options
title: 비교 옵션
description: "시각적 민감도, pixelmatch, 모바일 블록아웃 및 리포팅 옵션을 사용하여 visual 서비스에서 스크린샷을 비교하는 방식을 조정합니다."
---

비교 옵션은 비교가 실행되는 방식에 영향을 주는 옵션입니다.

:::info NOTE
모든 비교 옵션은 서비스 인스턴스화 시점 또는 각각의 `checkElement`, `checkScreen`, `checkFullPageScreen`에서 사용할 수 있습니다. 메서드 옵션이 서비스 인스턴스화 시 설정된 옵션과 동일한 키를 가지는 경우, 메서드 비교 옵션이 서비스 비교 옵션 값을 덮어씁니다.
:::

## 시각적 민감도 {#visual-sensitivity}

---

:::info `ignore*` 옵션의 버전 히스토리
비교 엔진이 ResembleJS에서 Pixelmatch로 전환되면서 `ignore*` 프리셋의 동작이 브레이킹 체인지로 한 번 변경되었습니다:

| 버전 | 엔진 | 참고 |
| --- | --- | --- |
| v9 이하 | ResembleJS | 기존 `ignore*` 의미 체계(RGB/밝기 기반, resemble 자체의 프리셋 순서). |
| v10 이상 | Pixelmatch | `ignore*` 프리셋이 pixelmatch threshold/AA 설정에 매핑됩니다. 현재 기본값과 동작은 아래 각 옵션별로 문서화되어 있으며, 이후 추가된 새 기능/수정 사항은 해당 옵션에 "Since" 항목으로 표시됩니다. |
| v11 이상 | Pixelmatch 8 | 색상은 OKLab 색 공간에서 HyAB 거리로 비교됩니다(이전: YIQ). threshold 스케일과 `ignore*` 프리셋은 변경되지 않았지만, 불일치 비율은 v10과 약간 다를 수 있습니다. |

:::

**마지막 우선(Last-wins) 순서:** 둘 이상의 `ignore*` 플래그가 동시에 활성화된 경우, 다음 순서(나중 것이 우선)에 따라 하나의 프리셋만 실제로 적용됩니다: `ignoreAlpha` → `ignoreAntialiasing` → `ignoreColors` → `ignoreLess` → `ignoreNothing`. 어떤 프리셋이 적용되었는지 명시하는 경고가 로그에 기록됩니다.

### `ignoreColors` {#ignorecolors}

<Option type="boolean" default="false" required="no">

-   **비고:** _`checkElement`, `checkScreen()`, `checkFullPageScreen()`에서도 사용할 수 있습니다. 플러그인 설정을 덮어씁니다_
-   **Since:** `v10.1.0`: resemble 휘도 가중치(`0.3/0.59/0.11`)를 사용한 밝기 전용 비교.

색조/색상 차이를 무시하고 밝기만 비교합니다. 프리셋: 엄격한 threshold(~16/255), 안티앨리어싱 허용 안 함.

**다음과 같은 경우에 사용하세요:** 색상 자체가 달라질 것으로 예상되지만(예: 테마 적용 가능한 UI, 환경별로 색이 바뀌는 이미지) 레이아웃이나 밝기 변화는 여전히 감지하고 싶을 때.

</Option>
### `ignoreAlpha` {#ignorealpha}

<Option type="boolean" default="false" required="no">

-   **비고:** _`checkElement`, `checkScreen()`, `checkFullPageScreen()`에서도 사용할 수 있습니다. 플러그인 설정을 덮어씁니다_
-   **Since:** `v10.1.0`: 다른 `ignore*` 플래그와 독립적으로 자체 threshold/AA 규칙을 적용합니다.

알파 채널 차이를 무시하고 이미지를 비교합니다. 프리셋: 엄격한 threshold(~16/255), 안티앨리어싱 허용 안 함.

**다음과 같은 경우에 사용하세요:** 투명도/불투명도 렌더링이 불안정하지만(예: 오버레이, 반투명 요소) 그 아래의 실제 픽셀 색상은 중요할 때.

</Option>
### `ignoreAntialiasing` {#ignoreantialiasing}

<Option type="boolean" default="true" required="no">

-   **비고:** _`checkElement`, `checkScreen()`, `checkFullPageScreen()`에서도 사용할 수 있습니다. 플러그인 설정을 덮어씁니다_
-   **Since:** `v10`: 기본값이 `true`로 변경되었습니다(v9 이하에서는 `false`).

비교 중 안티앨리어싱된 픽셀을 허용합니다(완화된 threshold ~32/255). 안티앨리어싱을 허용하는 유일한 프리셋이며, 서브픽셀 렌더링 노이즈로 인해 비교가 기본적으로 실패하지 않도록 기본값으로 활성화되어 있습니다. 안티앨리어싱된 픽셀을 불일치로 간주하는 엄격한 비교를 원한다면 `false`로 설정하세요.

**이 옵션을 사용하여** 시각적 테스트 불안정성의 가장 흔한 원인을 해결할 수 있습니다: 실제로는 아무것도 변경되지 않았는데도 머신/브라우저 간에 텍스트와 도형의 가장자리가 약간 다른 안티앨리어싱으로 렌더링되는 문제.

</Option>
### `ignoreLess` {#ignoreless}

<Option type="boolean" default="false" required="no">

-   **비고:** _`checkElement`, `checkScreen()`, `checkFullPageScreen()`에서도 사용할 수 있습니다. 플러그인 설정을 덮어씁니다_
-   **Since:** `v10.1.0`: 다른 `ignore*` 플래그와 독립적으로 자체 threshold/AA 규칙을 적용합니다.

완화된 RGB 허용 오차(YIQ 공간에서 채널당 ~16/255)를 사용하여 이미지를 비교합니다. 프리셋: 엄격한 threshold, 안티앨리어싱 허용 안 함.

**다음과 같은 경우에 사용하세요:** 안티앨리어싱은 허용하지 않으면서 사소한 렌더링 노이즈(JPEG 스타일의 압축 아티팩트, 약간의 색상 반올림)에 대해 약간의 여유를 두고 싶을 때.

</Option>
### `ignoreNothing` {#ignorenothing}

<Option type="boolean" default="false" required="no">

-   **비고:** _`checkElement`, `checkScreen()`, `checkFullPageScreen()`에서도 사용할 수 있습니다. 플러그인 설정을 덮어씁니다_
-   **Since:** `v10.1.0`: 다른 `ignore*` 플래그와 독립적으로 자체 threshold/AA 규칙을 적용합니다.

허용 오차 0을 사용합니다: 안티앨리어싱을 포함한 모든 픽셀 차이가 불일치로 간주됩니다.

**다음과 같은 경우에 사용하세요:** 아무것도 변경되지 않았다는 픽셀 단위의 완벽한 증명이 필요할 때. 예를 들어 수정 사항이 아무리 작은 회귀라도 발생시키지 않았는지 검증할 때.

</Option>
### `scaleImagesToSameSize` {#scaleimagestosamesize}

<Option type="boolean" default="false" required="no">

-   **비고:** _`checkElement`, `checkScreen()`, `checkFullPageScreen()`에서도 사용할 수 있습니다. 플러그인 설정을 덮어씁니다_

비교를 실행하기 전에 2개의 이미지를 동일한 크기로 조정합니다. `ignoreAntialiasing`과 `ignoreAlpha`를 활성화하는 것을 강력히 권장합니다

</Option>
## pixelmatch 직접 제어 {#direct-pixelmatch-control}

---

:::info v10.1.0에서 추가됨
`compareOptions.pixelmatch`는 v9(ResembleJS)에 대응하는 기능이 없습니다. `ignore*` 프리셋을 사용하는 대신 비교 엔진을 직접 제어하는 완전히 새로운 방법입니다.
:::

### `compareOptions.pixelmatch` {#compareoptionspixelmatch}

<Option type="object" default="undefined" required="no">

-   **비고:** _`checkElement`, `checkScreen()`, `checkFullPageScreen()`에서도 사용할 수 있습니다. 해당 메서드에 대해 플러그인 설정을 덮어씁니다_
-   **추가된 버전:** `v10.1.0`

`ignore*` 프리셋을 사용하는 대신 [pixelmatch](https://github.com/mapbox/pixelmatch)에 설정을 직접 전달합니다. **다섯 가지 `ignore*` 프리셋이 너무 대략적일 때 사용하세요:** 프리셋이 제공하지 않는 특정 threshold 값이 필요하거나, 기본 마젠타 하이라이트 대신 리포트/CI 출력에서 실제로 읽기 쉬운 diff 이미지가 필요한 경우입니다.

:::warning 동일한 옵션 객체 내에서 상호 배타적
**동일한** 옵션 객체에 `ignore*` 키와 `pixelmatch`를 함께 넣으면, `ignore*` 값이 `false`인 경우에도 `CompareOptionsConflictError`가 발생합니다(아래의 잘못된 예시 참조). 객체당 하나의 모드만 선택하세요: `ignore*` 프리셋 또는 `pixelmatch` 중 하나이며, 둘 다 사용해서는 안 됩니다.

이는 하나의 객체 내에서만 적용됩니다. 서비스 설정과 메서드 호출 옵션은 별개의 객체이므로, `check*` 호출은 서비스 설정과 다른 모드를 사용하는 것이 **허용됩니다**. 예를 들어 서비스는 `ignore*` 프리셋을 사용하지만 특정 호출에서는 대신 `pixelmatch`를 전달할 수 있습니다(반대의 경우도 마찬가지). 이 경우 오류는 발생하지 않으며, 비교 모드 전환을 알리는 경고만 로그에 기록됩니다.
:::

| 필드 | 타입 | 기본값 | 용도 |
| --- | --- | --- | --- |
| `threshold` | `number` | `0.1` | 0(모든 픽셀 차이가 실패)부터 1(거의 아무것도 실패하지 않음)까지의 민감도. 가장 가까운 `ignore*` 프리셋을 고르는 대신 정확한 민감도 값을 설정할 때 사용합니다. |
| `includeAA` | `boolean` | `false` | `true`는 안티앨리어싱된 가장자리 픽셀을 불일치로 간주하고, `false`는 이를 허용합니다. 폰트/도형 가장자리 렌더링 차이로 인해 불안정한 실패가 발생한다면 이 옵션을 끄세요. |
| `diffColor` | `[number, number, number]` | `[255, 0, 255]` (마젠타) | diff 이미지에서 불일치 픽셀의 RGB 색상. 마젠타가 UI에 섞여(예: 핑크/보라색 테마) 불일치를 찾기 어려운 경우 변경하세요. |
| `aaColor` | `[number, number, number]` | `[255, 0, 255]` (마젠타) | 안티앨리어싱된 픽셀의 RGB 색상. 실제 불일치와 시각적으로 구분되어 "렌더링 노이즈"와 "실제 버그"를 한눈에 구별할 수 있습니다. |
| `diffColorAlt` | `[number, number, number]` | `[255, 0, 255]` (마젠타) | 단순히 색상이 바뀐 것이 아니라 추가되거나 제거된 픽셀의 RGB 색상. 레이아웃 이동과 색상 변경을 구분하는 데 유용합니다. |
| `alpha` | `number` | `0.1` | 실제 스크린샷 위에 표시되는 diff 오버레이의 불투명도. 리포트에서 diff를 더 눈에 띄게 하려면 값을 높이고, 기본 UI를 선명하게 보려면 낮추세요. `ignoreAlpha` 프리셋과는 관련이 없습니다. |
| `diffMask` | `boolean` | `false` | `true`로 설정하면 스크린샷 위에 그려진 diff 대신 원시 diff(투명 배경)만 출력합니다. 자체 diff 뷰어/리포트를 만들 때 유용합니다. |
| `checkerboard` | `boolean` | `true` | diff에서 반투명 픽셀이 렌더링되는 방식을 제어합니다. 체커보드 패턴이 스크린샷의 실제 콘텐츠와 혼동되기 쉽다면 끄세요. |

**서비스 설정:**

```js
// wdio.conf.js
export const config = {
    // ...
    services: [
        ['visual', {
            compareOptions: {
                pixelmatch: {
                    threshold: 0.063,
                    includeAA: true,
                },
            },
        }],
    ],
}
```

**서비스가 `ignore*` 프리셋을 사용할 때의 메서드 오버라이드:**

```js
await browser.checkScreen('homepage', {
    pixelmatch: { threshold: 0.05 },
})
```

**서비스가 `pixelmatch`를 사용할 때의 메서드 오버라이드:**

```js
await browser.checkScreen('homepage', {
    ignoreLess: true,
})
```

**잘못된 예시: `CompareOptionsConflictError` 발생**

```js
compareOptions: {
    ignoreLess: false,
    pixelmatch: { threshold: 0.063 },
}
```

전체 옵션의 의미는 [pixelmatch 문서](https://github.com/mapbox/pixelmatch)를 참조하세요.

</Option>
## 모바일 블록아웃 {#mobile-block-outs}

---

### `blockOutStatusBar` {#blockoutstatusbar}

<Option type="boolean" default="true" required="no">

-   **비고:** _`checkElement`, `checkScreen()`, `checkFullPageScreen()`에서도 사용할 수 있습니다. 플러그인 설정을 덮어씁니다. **모바일 전용**입니다_

비교 중에 상태 표시줄과 주소 표시줄을 자동으로 가립니다. 이를 통해 시간, Wi-Fi 또는 배터리 상태로 인한 실패를 방지합니다.

</Option>
### `blockOutToolBar` {#blockouttoolbar}

<Option type="boolean" default="true" required="no">

-   **비고:** _`checkElement`, `checkScreen()`, `checkFullPageScreen()`에서도 사용할 수 있습니다. 플러그인 설정을 덮어씁니다. **모바일 전용**입니다_

툴바를 자동으로 가립니다.

</Option>
### `blockOutSideBar` {#blockoutsidebar}

<Option type="boolean" default="true" required="no">

-   **비고:** _`checkScreen()`에서만 사용할 수 있습니다. 플러그인 설정을 덮어씁니다. **iPad 전용**입니다_

비교 중에 가로 모드의 iPad에서 사이드바를 자동으로 가립니다. 이를 통해 탭/비공개/북마크 네이티브 컴포넌트로 인한 실패를 방지합니다.

</Option>
## 결과 및 리포팅 {#results--reporting}

---

### `rawMisMatchPercentage` {#rawmismatchpercentage}

<Option type="boolean" default="false" required="no">

-   **비고:** _`checkElement`, `checkScreen()`, `checkFullPageScreen()`에서도 사용할 수 있습니다. 플러그인 설정을 덮어씁니다_

true인 경우 반환되는 비율이 `0.12345678`과 같은 형식이 되며, 기본값은 `0.12`입니다

</Option>
### `returnAllCompareData` {#returnallcomparedata}

<Option type="boolean" default="false" required="no">

-   **비고:** _`checkElement`, `checkScreen()`, `checkFullPageScreen()`에서도 사용할 수 있습니다. 플러그인 설정을 덮어씁니다_

불일치 비율뿐만 아니라 모든 비교 데이터를 반환합니다

</Option>
### `saveAboveTolerance` {#saveabovetolerance}

<Option type="number" default="0" required="no">

-   **비고:** _`checkElement`, `checkScreen()`, `checkFullPageScreen()`에서도 사용할 수 있습니다. 플러그인 설정을 덮어씁니다_

차이가 있는 이미지의 저장을 방지하는 `misMatchPercentage`의 허용 값

</Option>
### `diffPixelBoundingBoxProximity` {#diffpixelboundingboxproximity}

<Option type="number" default="5" required="no">

-   **비고:** _`checkElement`, `checkScreen()`, `checkFullPageScreen()`에서도 사용할 수 있습니다. [`createJsonReportFiles`](/docs/visual-testing/service-options#createjsonreportfiles)가 활성화된 경우에만 해당됩니다._

JSON 리포트에서 diff 픽셀을 그룹화하는 데 사용되는 픽셀 근접도입니다. 값이 높을수록 더 많은 픽셀이 더 적은 수의 바운딩 박스로 그룹화되고, 값이 낮을수록 더 정확하지만 더 많은 수의 박스가 생성됩니다.

</Option>