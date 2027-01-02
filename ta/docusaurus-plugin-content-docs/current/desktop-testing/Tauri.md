---
id: tauri
title: Tauri
description: "அமைவு வழிகாட்டி அல்லது கைமுறை உள்ளமைவைப் பயன்படுத்தி, WebdriverIO Tauri சேவையுடன் Windows, macOS மற்றும் Linux இல் Tauri டெஸ்க்டாப் பயன்பாடுகளைச் சோதிக்கவும்."
---

[Tauri](https://tauri.app/) என்பது Rust பின்தளம் மற்றும் இயக்க முறைமையின் நேட்டிவ் webview ஐப் பயன்படுத்தி இலகுவான, பாதுகாப்பான, பல-தள டெஸ்க்டாப் பயன்பாடுகளை உருவாக்குவதற்கான ஒரு கட்டமைப்பாகும். WebdriverIO இன் Tauri சேவை, Windows (WebView2), macOS (WKWebView) மற்றும் Linux (WebKitGTK) இல் Tauri பயன்பாடுகளைக் கண்டறிதல், தொடங்குதல் மற்றும் இயக்குதல் ஆகியவற்றைத் தானியக்கமாக்குகிறது. இதனால் ஒரே சோதனைத் தொகுப்பு எல்லா இடங்களிலும் செயல்படுகிறது.

Tauri பயன்பாடுகளைச் சோதிக்க WebdriverIO ஐப் பயன்படுத்துவதன் நன்மைகள்:

- 🚗 WebDriver அடுக்கின் தானியங்கு வழங்கல் — `tauri-driver`, CrabNebula இயக்கி அல்லது பயன்பாட்டினுள் உட்பொதிக்கப்பட்ட plugin ஆகியவற்றில் ஒன்றைத் தேர்ந்தெடுக்கலாம்
- 📦 பல-தள binary கண்டறிதல் (Windows இல் Edge WebView2 இயக்கி உள்ளடக்கப்பட்டுள்ளது)
- 🧩 மேம்பட்ட webview ஒருங்கிணைப்புக்கான விருப்பத்தேர்வு `@wdio/tauri-plugin` (`browser.tauri.execute`, mocking)
- 🔗 deeplink + protocol handler சோதனை
- 🪵 Rust + frontend பதிவுகளை WebdriverIO சோதனை அறிக்கையாளருக்கு அனுப்புதல்

## தொடங்குதல் {#getting-started}

புதிய WebdriverIO திட்டத்தைத் தொடங்க, இதை இயக்கவும்:

```sh
npm create wdio@latest ./
```

நீங்கள் எந்த வகையான சோதனையைச் செய்ய விரும்புகிறீர்கள் என்று வழிகாட்டி கேட்கும்போது, _"Desktop Testing - of Electron, Tauri, or macOS Applications"_ என்பதைத் தேர்ந்தெடுத்து, பின்னர் கட்டமைப்புக் கேள்வியில் _Tauri_ ஐத் தேர்வு செய்யவும். அதன் பிறகு, நீங்கள் எந்த WebDriver வழங்குநரைப் பயன்படுத்த விரும்புகிறீர்கள் (அதிகாரப்பூர்வ `tauri-driver`, CrabNebula அல்லது உட்பொதிக்கப்பட்ட plugin) என்றும், மேம்பட்ட ஒருங்கிணைப்புக்காக விருப்பத்தேர்வு `@wdio/tauri-plugin` வேண்டுமா என்றும் வழிகாட்டி கேட்கும்.

வழிகாட்டி npm தொகுப்புகளைத் தானாகவே நிறுவுகிறது. மேலும் தேவையான Cargo சேர்க்கைகளை stdout இல் அச்சிடுகிறது; அவற்றை உங்கள் `src-tauri/Cargo.toml` இல் ஒட்டவும்.

## கைமுறை அமைவு {#manual-setup}

உங்களிடம் ஏற்கனவே WebdriverIO திட்டம் இருந்தால், சேவையை நிறுவவும்:

```sh
npm install --save-dev @wdio/tauri-service
# விருப்பத்தேர்வு: மேம்பட்ட webview ஒருங்கிணைப்பு
npm install --save-dev @wdio/tauri-plugin
```

உட்பொதிக்கப்பட்ட WebDriver plugin க்கு (பரிந்துரைக்கப்படுகிறது — W3C சேவையகத்தை உங்கள் பயன்பாட்டினுள்ளேயே இயக்குகிறது, வெளிப்புற `tauri-driver` தேவையில்லை), Cargo crate ஐ `src-tauri/Cargo.toml` இல் சேர்க்கவும்:

```toml
[dependencies]
tauri-plugin-wdio-webdriver = "1"
```

…பின்னர் அதை `src-tauri/src/lib.rs` இல் பதிவு செய்யவும்:

```rust
tauri::Builder::default()
    .plugin(tauri_plugin_wdio_webdriver::init())
    // ...
```

அதன் பிறகு, சேவையை உங்கள் config இல் சேர்க்கவும்:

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

அவ்வளவுதான் 🎉

[Tauri சேவையை உள்ளமைத்தல்](/docs/desktop-testing/tauri/configuration), [Tauri plugin அமைவு](/docs/desktop-testing/tauri/plugin-setup), [தளம் சார்ந்த குறிப்புகள்](/docs/desktop-testing/tauri/platform-support) மற்றும் [பொதுவான பயன்பாட்டு முறைகள்](/docs/desktop-testing/tauri/usage-examples) பற்றி மேலும் அறிந்துகொள்ளுங்கள்.