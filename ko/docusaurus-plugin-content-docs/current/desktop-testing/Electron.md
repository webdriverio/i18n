---
id: electron
title: Electron
description: "WebdriverIO Electron 서비스로 Electron 앱을 테스트하세요. 이 서비스는 Chromedriver를 설정하고, 앱 바이너리를 감지하며, Electron API를 모킹할 수 있게 해줍니다."
---

Electron은 JavaScript, HTML, CSS를 사용하여 데스크톱 애플리케이션을 구축하기 위한 프레임워크입니다. Chromium과 Node.js를 바이너리에 내장함으로써, Electron은 하나의 JavaScript 코드베이스를 유지하면서 Windows, macOS, Linux에서 작동하는 크로스 플랫폼 앱을 만들 수 있게 해줍니다. 네이티브 개발 경험은 필요하지 않습니다.

WebdriverIO는 Electron 앱과의 상호작용을 단순화하고 테스트를 매우 간단하게 만들어주는 통합 서비스를 제공합니다. Electron 애플리케이션 테스트에 WebdriverIO를 사용하면 다음과 같은 장점이 있습니다:

- 🚗 필요한 Chromedriver 자동 설정
- 📦 Electron 애플리케이션 경로 자동 감지 - [Electron Forge](https://www.electronforge.io/) 및 [Electron Builder](https://www.electron.build/) 지원
- 🧩 테스트 내에서 Electron API 접근
- 🕵️ Vitest와 유사한 API를 통한 Electron API 모킹

몇 가지 간단한 단계만으로 시작할 수 있습니다. [WebdriverIO YouTube](https://www.youtube.com/@webdriverio) 채널의 간단한 단계별 시작 가이드 비디오 튜토리얼을 시청하세요:

<LiteYouTubeEmbed
    id="iQNxTdWedk0"
    title="Getting Started with ElectronJS Testing in WebdriverIO"
/>

또는 다음 섹션의 가이드를 따라 하세요.

## 시작하기 {#getting-started}

새 WebdriverIO 프로젝트를 시작하려면 다음을 실행하세요:

```sh
npm create wdio@latest ./
```

설치 마법사가 과정을 안내합니다. 어떤 유형의 테스트를 수행할지 묻는 질문에 _"Desktop Testing - of Electron, Tauri, or macOS Applications"_ 를 선택한 다음, 프레임워크 프롬프트에서 _Electron_ 을 선택하세요. 그 후 컴파일된 Electron 애플리케이션의 경로(예: `./dist`)를 입력하고, 나머지는 기본값을 유지하거나 원하는 대로 수정하세요.

구성 마법사는 필요한 모든 패키지를 설치하고 애플리케이션 테스트에 필요한 구성이 포함된 `wdio.conf.js` 또는 `wdio.conf.ts`를 생성합니다. 테스트 파일 자동 생성에 동의했다면 `npm run wdio`를 통해 첫 번째 테스트를 실행할 수 있습니다.

## 수동 설정 {#manual-setup}

프로젝트에서 이미 WebdriverIO를 사용하고 있다면 설치 마법사를 건너뛰고 다음 의존성만 추가하면 됩니다:

```sh
npm install --save-dev @wdio/electron-service
```

그런 다음 다음 구성을 사용할 수 있습니다:

```ts
// wdio.conf.ts
export const config: WebdriverIO.Config = {
    // ...
    services: [['electron', {
        appEntryPoint: './path/to/bundled/electron/main.bundle.js',
        appArgs: [/** ... */],
    }]]
}
```

이것으로 끝입니다 🎉

[Electron 서비스 구성 방법](/docs/desktop-testing/electron/configuration), [Electron API 모킹 방법](/docs/desktop-testing/electron/api-reference), [Electron API 접근 방법](/docs/desktop-testing/electron/api)에 대해 자세히 알아보세요.