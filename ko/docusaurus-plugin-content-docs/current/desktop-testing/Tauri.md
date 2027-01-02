---
id: tauri
title: Tauri
description: "설정 마법사 또는 수동 구성을 통해 WebdriverIO Tauri 서비스로 Windows, macOS 및 Linux에서 Tauri 데스크톱 앱을 테스트하세요."
---

[Tauri](https://tauri.app/)는 Rust 백엔드와 운영 체제의 네이티브 웹뷰를 사용하여 가볍고 안전한 크로스 플랫폼 데스크톱 애플리케이션을 구축하기 위한 프레임워크입니다. WebdriverIO의 Tauri 서비스는 Windows(WebView2), macOS(WKWebView), Linux(WebKitGTK)에서 Tauri 앱의 탐색, 실행 및 제어를 자동화하므로 동일한 테스트 스위트가 모든 환경에서 동작합니다.

Tauri 애플리케이션 테스트에 WebdriverIO를 사용할 때의 장점은 다음과 같습니다:

- 🚗 WebDriver 계층 자동 프로비저닝 — `tauri-driver`, CrabNebula 드라이버 또는 앱 내장형 플러그인 중에서 선택
- 📦 크로스 플랫폼 바이너리 감지 (Windows에서는 Edge WebView2 드라이버 번들 제공)
- 🧩 보다 풍부한 웹뷰 내 통합을 위한 선택적 `@wdio/tauri-plugin` (`browser.tauri.execute`, 모킹)
- 🔗 딥링크 + 프로토콜 핸들러 테스트
- 🪵 Rust + 프론트엔드 로그를 WebdriverIO 테스트 리포터로 전달

## 시작하기 {#getting-started}

새 WebdriverIO 프로젝트를 시작하려면 다음을 실행하세요:

```sh
npm create wdio@latest ./
```

마법사가 어떤 유형의 테스트를 수행할지 물으면 _"Desktop Testing - of Electron, Tauri, or macOS Applications"_ 를 선택한 다음, 프레임워크 프롬프트에서 _Tauri_ 를 선택하세요. 그러면 마법사가 사용할 WebDriver 제공자(공식 `tauri-driver`, CrabNebula 또는 내장형 플러그인)와 보다 풍부한 통합을 위해 선택적 `@wdio/tauri-plugin`을 사용할지 여부를 묻습니다.

마법사는 npm 패키지를 자동으로 설치하고, 필요한 Cargo 추가 항목을 stdout에 출력하므로 이를 `src-tauri/Cargo.toml`에 붙여 넣으면 됩니다.

## 수동 설정 {#manual-setup}

이미 WebdriverIO 프로젝트가 있다면 서비스를 설치하세요:

```sh
npm install --save-dev @wdio/tauri-service
# 선택 사항: 보다 풍부한 웹뷰 내 통합
npm install --save-dev @wdio/tauri-plugin
```

내장형 WebDriver 플러그인(권장 — 앱 내부에서 W3C 서버를 실행하므로 외부 `tauri-driver`가 필요하지 않음)을 사용하려면 `src-tauri/Cargo.toml`에 Cargo crate를 추가하세요:

```toml
[dependencies]
tauri-plugin-wdio-webdriver = "1"
```

…그리고 `src-tauri/src/lib.rs`에 등록하세요:

```rust
tauri::Builder::default()
    .plugin(tauri_plugin_wdio_webdriver::init())
    // ...
```

그런 다음 설정에 서비스를 추가하세요:

```ts
// wdio.conf.ts
export const config: WebdriverIO.Config = {
    // ...
    services: [['tauri', {
        appBinaryPath: './src-tauri/target/release/my-tauri-app',
        driverProvider: 'embedded'
    }]]
}
```

이게 전부입니다 🎉

[Tauri 서비스 구성](/docs/desktop-testing/tauri/configuration), [Tauri 플러그인 설정](/docs/desktop-testing/tauri/plugin-setup), [플랫폼별 참고 사항](/docs/desktop-testing/tauri/platform-support), [일반적인 사용 패턴](/docs/desktop-testing/tauri/usage-examples)에 대해 자세히 알아보세요.