---
id: electron
title: Electron
description: "WebdriverIO Electron சேவையைக் கொண்டு Electron பயன்பாடுகளைச் சோதிக்கவும். இது Chromedriver-ஐ அமைக்கிறது, உங்கள் பயன்பாட்டின் binary-ஐக் கண்டறிகிறது மற்றும் Electron API-களை mock செய்ய உங்களை அனுமதிக்கிறது."
---

Electron என்பது JavaScript, HTML மற்றும் CSS பயன்படுத்தி டெஸ்க்டாப் பயன்பாடுகளை உருவாக்குவதற்கான ஒரு framework ஆகும். Chromium மற்றும் Node.js-ஐ அதன் binary-இல் உட்பொதிப்பதன் மூலம், ஒரே JavaScript codebase-ஐப் பராமரித்து Windows, macOS மற்றும் Linux-இல் இயங்கும் cross-platform பயன்பாடுகளை உருவாக்க Electron உங்களை அனுமதிக்கிறது — native development அனுபவம் எதுவும் தேவையில்லை.

WebdriverIO உங்கள் Electron பயன்பாட்டுடனான தொடர்பை எளிதாக்கி, அதைச் சோதிப்பதை மிகவும் எளிமையாக்கும் ஒருங்கிணைந்த சேவையை வழங்குகிறது. Electron பயன்பாடுகளைச் சோதிக்க WebdriverIO-வைப் பயன்படுத்துவதன் நன்மைகள்:

- 🚗 தேவையான Chromedriver-இன் தானியங்கி அமைப்பு
- 📦 உங்கள் Electron பயன்பாட்டின் path-ஐத் தானாகக் கண்டறிதல் - [Electron Forge](https://www.electronforge.io/) மற்றும் [Electron Builder](https://www.electron.build/) ஆகியவற்றை ஆதரிக்கிறது
- 🧩 உங்கள் சோதனைகளுக்குள் Electron API-களை அணுகுதல்
- 🕵️ Vitest போன்ற API மூலம் Electron API-களை mock செய்தல்

தொடங்குவதற்கு உங்களுக்குச் சில எளிய படிகள் மட்டுமே தேவை. [WebdriverIO YouTube](https://www.youtube.com/@webdriverio) சேனலில் உள்ள இந்த எளிய படிப்படியான தொடக்க வீடியோ பயிற்சியைப் பாருங்கள்:

<LiteYouTubeEmbed
    id="iQNxTdWedk0"
    title="Getting Started with ElectronJS Testing in WebdriverIO"
/>

அல்லது பின்வரும் பகுதியில் உள்ள வழிகாட்டியைப் பின்பற்றவும்.

## தொடங்குதல் {#getting-started}

புதிய WebdriverIO திட்டத்தைத் தொடங்க, இதை இயக்கவும்:

```sh
npm create wdio@latest ./
```

ஒரு நிறுவல் wizard இந்தச் செயல்முறையின் வழியாக உங்களை வழிநடத்தும். நீங்கள் எந்த வகையான சோதனையைச் செய்ய விரும்புகிறீர்கள் என்று கேட்கப்படும்போது, _"Desktop Testing - of Electron, Tauri, or macOS Applications"_ என்பதைத் தேர்ந்தெடுத்து, பின்னர் framework கேள்வியில் _Electron_ என்பதைத் தேர்வு செய்யவும். அதன் பிறகு உங்கள் compile செய்யப்பட்ட Electron பயன்பாட்டின் path-ஐ வழங்கவும், எ.கா. `./dist`, பின்னர் இயல்புநிலை அமைப்புகளையே வைத்துக்கொள்ளவும் அல்லது உங்கள் விருப்பத்திற்கேற்ப மாற்றவும்.

கட்டமைப்பு wizard தேவையான அனைத்து packages-ஐயும் நிறுவி, உங்கள் பயன்பாட்டைச் சோதிக்கத் தேவையான கட்டமைப்புடன் ஒரு `wdio.conf.js` அல்லது `wdio.conf.ts` கோப்பை உருவாக்கும். சில சோதனைக் கோப்புகளைத் தானாக உருவாக்க நீங்கள் ஒப்புக்கொண்டால், `npm run wdio` மூலம் உங்கள் முதல் சோதனையை இயக்கலாம்.

## கைமுறை அமைப்பு {#manual-setup}

உங்கள் திட்டத்தில் ஏற்கனவே WebdriverIO-வைப் பயன்படுத்துகிறீர்கள் என்றால், நிறுவல் wizard-ஐத் தவிர்த்து பின்வரும் dependencies-ஐ மட்டும் சேர்க்கலாம்:

```sh
npm install --save-dev @wdio/electron-service
```

பின்னர் பின்வரும் கட்டமைப்பைப் பயன்படுத்தலாம்:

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

அவ்வளவுதான் 🎉

[Electron Service-ஐ எவ்வாறு கட்டமைப்பது](/docs/desktop-testing/electron/configuration), [Electron API-களை எவ்வாறு mock செய்வது](/docs/desktop-testing/electron/api-reference) மற்றும் [Electron API-களை எவ்வாறு அணுகுவது](/docs/desktop-testing/electron/api) என்பது பற்றி மேலும் அறிக.