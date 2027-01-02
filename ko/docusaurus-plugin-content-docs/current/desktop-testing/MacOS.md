---
id: macos
title: MacOS
description: "프로젝트 설정 마법사부터 시작하여 Appium과 Mac2 드라이버를 사용해 WebdriverIO로 네이티브 macOS 애플리케이션을 자동화합니다."
---

WebdriverIO는 [Appium](https://appium.io/)을 사용하여 임의의 MacOS 애플리케이션을 자동화할 수 있습니다. 시스템에 [XCode](https://developer.apple.com/xcode/)가 설치되어 있고, Appium과 [Mac2 Driver](https://appium.github.io/appium-mac2-driver/)가 의존성으로 설치되어 있으며, 올바른 capabilities가 설정되어 있기만 하면 됩니다.

## 시작하기 {#getting-started}

새 WebdriverIO 프로젝트를 시작하려면 다음을 실행하세요:

```sh
npm create wdio@latest ./
```

설치 마법사가 과정을 안내합니다. 어떤 유형의 테스트를 수행할지 묻는 질문에서 _"Desktop Testing - of MacOS Applications"_ 를 선택해야 합니다. 그 이후에는 기본값을 유지하거나 원하는 대로 수정하면 됩니다.

구성 마법사는 필요한 모든 Appium 패키지를 설치하고 MacOS에서 테스트하는 데 필요한 구성이 포함된 `wdio.conf.js` 또는 `wdio.conf.ts`를 생성합니다. 일부 테스트 파일을 자동 생성하는 데 동의했다면 `npm run wdio`를 통해 첫 번째 테스트를 실행할 수 있습니다.

<CreateMacOSProjectAnimation />

이것으로 끝입니다 🎉

## 예제 {#example}

다음은 계산기 애플리케이션을 열고, 계산을 수행한 뒤 그 결과를 검증하는 간단한 테스트의 예시입니다:

```js
describe('My Login application', () => {
    it('should set a text to a text view', async function () {
        await $('//XCUIElementTypeButton[@label="seven"]').click()
        await $('//XCUIElementTypeButton[@label="multiply"]').click()
        await $('//XCUIElementTypeButton[@label="six"]').click()
        await $('//XCUIElementTypeButton[@title="="]').click()
        await expect($('//XCUIElementTypeStaticText[@label="main display"]')).toHaveText('42')
    });
})
```

__참고:__ `'appium:bundleId': 'com.apple.calculator'`가 capability 옵션으로 정의되어 있기 때문에 세션 시작 시 계산기 앱이 자동으로 열렸습니다. 세션 중에는 언제든지 앱을 전환할 수 있습니다.

## 추가 정보 {#more-information}

MacOS 테스트와 관련된 세부 사항에 대한 정보는 [Appium Mac2 Driver](https://appium.github.io/appium-mac2-driver/) 프로젝트를 확인해 보시기 바랍니다.