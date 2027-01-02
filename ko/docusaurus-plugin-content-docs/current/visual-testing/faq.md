---
id: faq
title: 자주 묻는 질문
description: "베이스라인 업데이트, canvas 설치 오류 해결, v10으로의 업그레이드 등 비주얼 테스트에 관한 자주 묻는 질문에 대한 답변을 찾아보세요."
---

### `check(Screen/Element/FullPageScreen)`을 실행하려면 `save(Screen/Element/FullPageScreen)` 메서드를 사용해야 하나요? {#do-i-need-to-use-a-savescreenelementfullpagescreen-methods-when-i-want-to-run-checkscreenelementfullpagescreen}

아니요, 그럴 필요는 없습니다. `check(Screen/Element/FullPageScreen)`이 이 작업을 자동으로 수행합니다.

### 비주얼 테스트가 차이로 인해 실패합니다. 베이스라인을 어떻게 업데이트할 수 있나요? {#my-visual-tests-fail-with-a-difference-how-can-i-update-my-baseline}

커맨드 라인에 `--update-visual-baseline` 인수를 추가하여 베이스라인 이미지를 업데이트할 수 있습니다. 이렇게 하면

-   실제로 촬영된 스크린샷을 자동으로 복사하여 베이스라인 폴더에 넣습니다
-   차이가 있더라도 베이스라인이 업데이트되었기 때문에 테스트를 통과시킵니다

**사용법:**

```sh
npm run test.local.desktop  --update-visual-baseline
```

로그를 info/debug 모드로 실행하면 다음과 같은 로그가 추가된 것을 확인할 수 있습니다

```logs
[0-0] ..............
[0-0] #####################################################################################
[0-0]  INFO:
[0-0]  Updated the actual image to
[0-0]  /Users/wswebcreation/Git/wdio/visual-testing/localBaseline/chromel/demo-chrome-1366x768.png
[0-0] #####################################################################################
[0-0] ..........
```

### Width and height cannot be negative {#width-and-height-cannot-be-negative}

`Width and height cannot be negative` 오류가 발생할 수 있습니다. 10번 중 9번은 화면에 보이지 않는 요소의 이미지를 생성하려는 것과 관련이 있습니다. 요소의 이미지를 생성하기 전에 항상 해당 요소가 화면에 보이는지 확인하세요.

### Windows에서 Node-Gyp 로그와 함께 Canvas 설치가 실패했습니다 {#installation-of-canvas-on-windows-failed-with-node-gyp-logs}

Windows에서 Node-Gyp 오류로 인해 Canvas 설치에 문제가 발생하는 경우, 이는 버전 4 이하에만 해당된다는 점에 유의하세요. 이러한 문제를 피하려면 이러한 의존성이 없는 버전 5 이상으로 업데이트하는 것을 고려하세요. 버전 5부터 9까지는 이미지 처리에 [Jimp](https://github.com/jimp-dev/jimp)를 사용했으며, 버전 10 이상은 네이티브 의존성이 없는 [fast-png](https://github.com/image-js/fast-png)와 [Pixelmatch](https://github.com/mapbox/pixelmatch)를 사용합니다.

버전 4에서 여전히 문제를 해결해야 하는 경우 다음을 확인하세요:

-   [시작하기](/docs/visual-testing#system-requirements) 가이드의 Node Canvas 섹션
-   Windows에서 Node-Gyp 문제를 해결하는 방법에 대한 [이 게시물](https://spin.atomicobject.com/2019/03/27/node-gyp-windows/) ([IgorSasovets](https://github.com/IgorSasovets)님께 감사드립니다)

### v11로 업그레이드했는데, 왜 불일치 비율이 변경되었나요? {#i-upgraded-to-v11-why-did-a-mismatch-percentage-change}

v11에서 비교 엔진은 pixelmatch 8이며, YIQ 대신 HyAB 거리를 사용하여 OKLab 색 공간에서 색상 차이를 측정합니다. 임계값 범위(`0`에서 `1`)와 `ignore*` 프리셋은 변경되지 않았지만, 동일한 이미지에 대해서도 다른 픽셀 수가 약간 달라질 수 있습니다(실제 스크린샷 기준 약 −3%에서 +3%). 검사가 정확한 불일치 비율이나 엄격한 허용 오차에 의존하는 경우 다시 확인하고, 새로운 결과가 올바른 경우에만 `--update-visual-baseline`으로 베이스라인을 업데이트하세요. 일부 수정 사항으로 인해 베이스라인이 한 번 변경될 수도 있습니다. 예를 들어 뷰포트보다 큰 요소의 iOS 요소 스크린샷은 더 이상 검은 영역을 포함하지 않습니다. [v11 마이그레이션 가이드](https://github.com/webdriverio/visual-testing/blob/main/docs/v11-migration.md)를 참조하세요.

### v10으로 업그레이드했는데, 왜 비주얼 테스트가 실패하나요? {#i-upgraded-to-v10-why-are-my-visual-tests-failing}

v10에서 비교 엔진이 ResembleJS에서 [Pixelmatch](https://github.com/mapbox/pixelmatch)로 변경되었습니다. Pixelmatch는 원시 RGB 대신 지각적(YIQ) 색상 모델을 사용하므로 불일치 비율이 v9와 다릅니다. 테스트가 고장 난 것이 아니며, 베이스라인을 한 번만 다시 생성하면 됩니다. `--update-visual-baseline`으로 테스트를 실행하여 새로운 값을 적용하거나, 베이스라인 폴더를 삭제하고 `autoSaveBaseline`이 다시 생성하도록 하세요.