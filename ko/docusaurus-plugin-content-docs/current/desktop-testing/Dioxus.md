---
id: dioxus
title: Dioxus
description: "설정 마법사 또는 수동 구성을 사용하여 WebdriverIO Dioxus 서비스로 Windows, macOS 및 Linux에서 Dioxus 데스크톱 앱을 테스트하세요."
---

[Dioxus](https://dioxuslabs.com/)는 단일 코드베이스로 크로스 플랫폼 앱을 구축하기 위한 Rust 프레임워크입니다. Dioxus 데스크톱 앱은 운영 체제의 네이티브 웹뷰(Wry)에서 렌더링되며, WebdriverIO의 Dioxus 서비스는 Windows(WebView2), macOS(WKWebView), Linux(WebKitGTK)에서 앱의 탐색, 실행 및 제어를 자동화하므로 동일한 테스트 스위트가 모든 환경에서 동작합니다.

Dioxus 애플리케이션 테스트에 WebdriverIO를 사용하면 다음과 같은 이점이 있습니다:

- 🚗 WebDriver 계층 자동 프로비저닝 — 권장되는 임베디드 인프로세스 드라이버는 어떤 플랫폼에서도 외부 드라이버 바이너리가 필요하지 않습니다
- 📦 크로스 플랫폼 바이너리 감지 (`external` 프로바이더의 경우 Windows에서 Edge WebView2 드라이버 번들 제공)
- 🧩 `wdio-dioxus-bridge` 크레이트를 통해 서비스가 제공하는 `browser.dioxus.execute()`, 모킹 및 창 관리
- 🔗 딥링크 + 프로토콜 핸들러 테스트
- 🪵 Rust + 프론트엔드 로그를 WebdriverIO 테스트 리포터로 전달

## 시작하기 {#getting-started}

새 WebdriverIO 프로젝트를 시작하려면 다음을 실행하세요:

```sh
npm create wdio@latest ./
```

마법사가 어떤 유형의 테스트를 수행할지 물으면 _"Desktop Testing - of Electron, Tauri, Dioxus, or macOS Applications"_ 를 선택한 다음, 프레임워크 선택 단계에서 _Dioxus_ 를 선택하세요. 그러면 마법사가 사용할 WebDriver 프로바이더(권장되는 임베디드 인프로세스 드라이버 또는 Windows 전용 외부 드라이버)와 빌드된 디버그 바이너리의 경로를 묻습니다.

마법사는 npm 패키지를 자동으로 설치하고, `Cargo.toml`에 붙여넣어야 할 Cargo 추가 항목을 stdout에 출력합니다.

## 수동 설정 {#manual-setup}

이미 WebdriverIO 프로젝트가 있다면 서비스를 설치하세요:

```sh
npm install --save-dev @wdio/dioxus-service
```

테스트를 위해서는 `wdio-dioxus-bridge` 크레이트가 필요합니다 — 이 크레이트는 `browser.dioxus.execute()`, 모킹 및 로그 캡처를 활성화합니다. `Cargo.toml`에 추가하세요:

```toml
[dependencies]
wdio-dioxus-bridge = "1"
```

…그리고 `src/main.rs`의 Dioxus 데스크톱 설정에 설치하세요. `#[cfg(debug_assertions)]` 가드는 릴리스 빌드에서 브리지를 제외합니다:

```rust
fn main() {
    let mut config = dioxus::desktop::Config::new();

    #[cfg(debug_assertions)]
    {
        config = wdio_dioxus_bridge::install(config);
    }

    dioxus::LaunchBuilder::desktop()
        .with_cfg(config)
        .launch(App);
}
```

테스트용으로 앱을 빌드하세요 (디버그 빌드에서는 브리지가 활성화된 상태로 유지됩니다):

```sh
cargo build
```

그런 다음 설정에 서비스와 capabilities를 추가하세요:

```ts
// wdio.conf.ts
export const config: WebdriverIO.Config = {
    // ...
    services: [['dioxus', { driverProvider: 'embedded' }]],
    capabilities: [{
        browserName: 'dioxus',
        'dioxus:options': {
            application: './target/debug/my-app'
        }
    }]
}
```

이제 끝났습니다 🎉

[Dioxus 서비스 구성](/docs/desktop-testing/dioxus/configuration), [브리지 설정](/docs/desktop-testing/dioxus/plugin-setup), [플랫폼별 참고 사항](/docs/desktop-testing/dioxus/platform-support) 및 [일반적인 사용 패턴](/docs/desktop-testing/dioxus/usage-examples)에 대해 자세히 알아보세요.