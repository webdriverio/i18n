---
id: cli-wizard
title: CLI 마법사
description: "OCR CLI 마법사를 사용하여 테스트를 실행하지 않고도 OCR 서비스가 이미지에서 어떤 텍스트를 찾을 수 있는지 확인하세요."
---

OCR CLI 마법사를 사용하면 테스트를 실행하지 않고도 이미지에서 어떤 텍스트를 찾을 수 있는지 검증할 수 있습니다. 필요한 것은 다음뿐입니다:

-   `@wdio/ocr-service`를 의존성으로 설치했어야 합니다. [시작하기](./getting-started)를 참조하세요
-   처리하려는 이미지

그런 다음 다음 명령을 실행하여 마법사를 시작합니다

```sh
npx ocr-service
```

이렇게 하면 이미지를 선택하고 haystack 및 고급 모드를 사용하는 단계를 안내하는 마법사가 시작됩니다. 다음과 같은 질문이 표시됩니다

## How would you like to specify the file? {#how-would-you-like-to-specify-the-file}

다음 옵션 중에서 선택할 수 있습니다

-   "파일 탐색기" 사용
-   파일 경로 직접 입력

### "파일 탐색기" 사용 {#use-a-file-explorer}

CLI 마법사는 시스템에서 파일을 검색할 수 있는 "파일 탐색기"를 사용하는 옵션을 제공합니다. 명령을 호출한 폴더에서 시작합니다. 이미지를 선택하면(화살표 키와 ENTER 키 사용) 다음 질문으로 넘어갑니다

### 파일 경로 직접 입력 {#type-the-file-path-manually}

로컬 컴퓨터 어딘가에 있는 파일에 대한 직접 경로입니다

### Would you like to use a haystack? {#would-you-like-to-use-a-haystack}

여기서는 처리할 영역을 선택하는 옵션이 있습니다. 이를 통해 처리 속도를 높이거나 OCR 엔진이 찾을 수 있는 텍스트의 양을 줄이거나 범위를 좁힐 수 있습니다. 다음 질문에 따라 `x`, `y`, `width`, `height` 데이터를 제공해야 합니다:

-   Enter the x coordinate:
-   Enter the y coordinate:
-   Enter the width:
-   Enter the height:

## Do you want to use the advanced mode? {#do-you-want-to-use-the-advanced-mode}

고급 모드에는 다음과 같은 추가 기능이 포함됩니다:

-   대비(contrast) 설정
-   향후 더 많은 기능 추가 예정

## 데모 {#demo}

다음은 데모입니다

<video controls width="100%">
  <source src="/img/ocr/ocr-service-cli.mp4" />
</video>