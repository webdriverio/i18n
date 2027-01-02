---
id: dioxus
title: Dioxus
description: "WebdriverIO Dioxus சேவையைப் பயன்படுத்தி, அமைவு வழிகாட்டி அல்லது கைமுறை உள்ளமைவு மூலம் Windows, macOS மற்றும் Linux இல் Dioxus டெஸ்க்டாப் பயன்பாடுகளைச் சோதிக்கவும்."
---

[Dioxus](https://dioxuslabs.com/) என்பது ஒரே codebase இலிருந்து cross-platform பயன்பாடுகளை உருவாக்குவதற்கான ஒரு Rust framework ஆகும். அதன் டெஸ்க்டாப் பயன்பாடுகள் இயக்க முறைமையின் native webview (Wry) இல் render செய்யப்படுகின்றன. WebdriverIO இன் Dioxus சேவை Windows (WebView2), macOS (WKWebView) மற்றும் Linux (WebKitGTK) இல் அவற்றைக் கண்டறிதல், தொடங்குதல் மற்றும் இயக்குதல் ஆகியவற்றைத் தானியக்கமாக்குகிறது, இதனால் ஒரே test suite எல்லா இடங்களிலும் வேலை செய்யும்.

Dioxus பயன்பாடுகளைச் சோதிக்க WebdriverIO ஐப் பயன்படுத்துவதன் நன்மைகள்:

- 🚗 WebDriver அடுக்கின் தானியங்கி வழங்கல் — பரிந்துரைக்கப்பட்ட embedded in-process driver க்கு எந்த தளத்திலும் வெளிப்புற driver binary தேவையில்லை
- 📦 cross-platform binary கண்டறிதல் (`external` provider க்காக Windows இல் Edge WebView2 driver இணைக்கப்பட்டுள்ளது)
- 🧩 `browser.dioxus.execute()`, mocking மற்றும் சாளர மேலாண்மை, `wdio-dioxus-bridge` crate வழியாகச் சேவையால் வழங்கப்படுகின்றன
- 🔗 deeplink + protocol handler சோதனை
- 🪵 Rust + frontend logs ஐ WebdriverIO test reporter க்கு அனுப்புதல்

## தொடங்குதல் {#getting-started}

புதிய WebdriverIO திட்டத்தைத் தொடங்க, இயக்கவும்:

```sh
npm create wdio@latest ./
```

நீங்கள் எந்த வகையான சோதனையைச் செய்ய விரும்புகிறீர்கள் என்று வழிகாட்டி கேட்கும்போது, _"Desktop Testing - of Electron, Tauri, Dioxus, or macOS Applications"_ என்பதைத் தேர்ந்தெடுத்து, பின்னர் framework கேள்வியில் _Dioxus_ ஐத் தேர்வுசெய்யவும். அதன் பிறகு நீங்கள் எந்த WebDriver provider ஐப் பயன்படுத்த விரும்புகிறீர்கள் (பரிந்துரைக்கப்பட்ட embedded in-process driver, அல்லது Windows க்கு மட்டுமான external driver) மற்றும் உங்கள் build செய்யப்பட்ட debug binary இன் பாதை ஆகியவற்றை வழிகாட்டி கேட்கும்.

வழிகாட்டி npm தொகுப்புகளைத் தானாக நிறுவி, உங்கள் `Cargo.toml` இல் ஒட்டுவதற்குத் தேவையான Cargo சேர்க்கைகளை stdout இல் அச்சிடும்.

## கைமுறை அமைவு {#manual-setup}

உங்களிடம் ஏற்கனவே WebdriverIO திட்டம் இருந்தால், சேவையை நிறுவவும்:

```sh
npm install --save-dev @wdio/dioxus-service
```

சோதனைக்கு `wdio-dioxus-bridge` crate தேவை — இது `browser.dioxus.execute()`, mocking மற்றும் log பிடிப்பு ஆகியவற்றைச் செயல்படுத்துகிறது. அதை உங்கள் `Cargo.toml` இல் சேர்க்கவும்:

```toml
[dependencies]
wdio-dioxus-bridge = "1"
```

…மேலும் அதை `src/main.rs` இல் உள்ள உங்கள் Dioxus டெஸ்க்டாப் config இல் நிறுவவும். `#[cfg(debug_assertions)]` பாதுகாப்பு bridge ஐ release builds இலிருந்து விலக்கி வைக்கிறது:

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

சோதனைக்காகப் பயன்பாட்டை build செய்யவும் (debug build ஆனது bridge ஐ செயலில் வைத்திருக்கும்):

```sh
cargo build
```

பின்னர் சேவையையும் capabilities ஐயும் உங்கள் config இல் சேர்க்கவும்:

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

அவ்வளவுதான் 🎉

[Dioxus சேவையை உள்ளமைத்தல்](/docs/desktop-testing/dioxus/configuration), [bridge அமைவு](/docs/desktop-testing/dioxus/plugin-setup), [தளம் சார்ந்த குறிப்புகள்](/docs/desktop-testing/dioxus/platform-support) மற்றும் [பொதுவான பயன்பாட்டு முறைகள்](/docs/desktop-testing/dioxus/usage-examples) பற்றி மேலும் அறிக.