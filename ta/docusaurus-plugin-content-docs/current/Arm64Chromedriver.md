---
id: arm64-chromedriver
title: ARM64 இல் Chromedriver
description: ARM64 macOS, Windows மற்றும் Linux இல் WebdriverIO எவ்வாறு Chromedriver ஐ அமைக்கிறது, மேலும் பொருந்தும் Linux ARM64 driver இல்லாதபோது என்ன செய்ய வேண்டும் என்பது பற்றி.
---

WebdriverIO ஆனது ARM64 இல் Chromedriver ஐத் தானாகவே அமைக்கிறது. **macOS** (Apple silicon) இல், Chrome for Testing ஒவ்வொரு பதிப்பிற்கும் ஒரு native `mac-arm64` Chromedriver ஐ வெளியிடுகிறது, எனவே அமைக்க வேண்டியது எதுவும் இல்லை. **Windows 11 on Arm** இலும் எந்த configuration உம் இல்லாமல் இது வேலை செய்கிறது: Chrome for Testing எந்த `win-arm64` Chromedriver ஐயும் வெளியிடுவதில்லை, ஆனால் அதன் `win64` (x64) Chromedriver ஆனது Windows இன் வெளிப்படையான [x64 emulation](https://learn.microsoft.com/en-us/windows/arm/apps-on-arm-x86-emulation) இன் கீழ் இயங்குகிறது, மேலும் நிறுவப்பட்ட ARM64 Chrome மற்றும் இல்லையெனில் WebdriverIO பதிவிறக்கும் x64 Chrome for Testing browser ஆகிய இரண்டையும் இயக்குகிறது. **Linux ARM64** இல், `153.0.8001.0` ஐ விடப் பழைய Chrome பதிப்புகளுக்குக் கூடுதல் கவனம் தேவை; அது கீழே விளக்கப்பட்டுள்ளது.

## Linux ARM64 {#linux-arm64}

Chrome for Testing ஆனது Chrome **`153.0.8001.0`** முதல் `linux-arm64` Chromedriver ஐ உருவாக்குகிறது, WebdriverIO அதை நேரடியாகப் பயன்படுத்துகிறது. `goog:chromeOptions.binary` ஆக அமைக்கப்பட்டது போன்ற பழைய Chrome அல்லது Chromium க்கு, தேவையான Chromium major பதிப்புடன் பொருந்தும் [Electron release](https://github.com/electron/electron/releases) இல் தொகுக்கப்பட்டுள்ள Chromedriver ஐ அது பதிவிறக்குகிறது. `CHROMEDRIVER_CDNURL` அமைக்கப்பட்டிருந்தாலும் இந்தப் பதிவிறக்கம் GitHub இலிருந்தே வருகிறது, ஏனெனில் `153.0.8001.0` க்குக் கீழே ஒரு mirror வழங்குவதற்கு Chrome for Testing இடம் `linux-arm64` Chromedriver இல்லை; offline நிலையில், [கீழே](#no-electron-release-ships-a-matching-chromedriver) காட்டப்பட்டுள்ளபடி உங்கள் distribution இன் Chromium மற்றும் driver ஐப் பயன்படுத்தவும்.

`153.0.8001.0` க்கு முன்பு Chrome for Testing இடம் `linux-arm64` browser builds உம் இல்லை, எனவே `browserVersion` ஐ அதற்குக் கீழே pin செய்வதானால், ஒரு ARM64 browser ஐச் சுட்டும் `goog:chromeOptions.binary` உடன் சேர்த்து மட்டுமே செய்யவும்.

## Electron apps {#electron-apps}

`wdio:electronVersion` ஆனது ஒவ்வொரு ARM64 platform இலும், குறிப்பிட்ட Electron release உடன் தொகுக்கப்பட்ட Chromedriver ஐப் பதிவிறக்குகிறது. ஒரு Electron app க்கு, Electron service ஆனது app இன் Electron பதிப்பிலிருந்து இதை அமைக்கிறது. விவரங்களுக்கு [Capabilities](capabilities#wdioelectronversion) ஐப் பார்க்கவும்.

## சிக்கல் தீர்த்தல் {#troubleshooting}

### பொருந்தும் Chromedriver ஐ எந்த Electron release உம் கொண்டிருக்கவில்லை {#no-electron-release-ships-a-matching-chromedriver}

145 போன்ற சில Chromium major பதிப்புகள் எந்த Electron release இலும் வெளியிடப்படவில்லை. அப்போது WebdriverIO பொருந்தாத driver ஐ நிறுவுவதற்குப் பதிலாகத் தோல்வியடைகிறது:

```
Chrome for Testing has no linux-arm64 Chromedriver before v153.0.8001.0, and no Electron release ships one for Chrome v145.0.7632.117. See https://webdriver.io/docs/arm64-chromedriver
```

இதைத் தீர்க்க:

- **Chrome/Chromium `153.0.8001.0` அல்லது அதற்குப் பிந்தைய பதிப்பைப் பயன்படுத்தவும்**, அப்போது Chrome for Testing driver ஐ நேரடியாக வழங்கும்.
- **Debian இல், அதன் Chromium மற்றும் driver ஐப் பயன்படுத்தவும்**, இவை பொருந்தும் arm64 ஜோடி:
  ```bash
  sudo apt-get install -y chromium chromium-driver
  ```
  ```ts title="wdio.conf.ts"
  export const config: WebdriverIO.Config = {
      // ...
      capabilities: [{
          browserName: 'chrome',
          'goog:chromeOptions': { binary: '/usr/bin/chromium' },
          'wdio:chromedriverOptions': { binary: '/usr/bin/chromedriver' }
      }]
  }
  ```
- **உங்கள் சொந்த Chromedriver ஐக் கொண்டு வாருங்கள்** `wdio:chromedriverOptions.binary` மூலம்; இது பதிவிறக்கத்தை முழுமையாக முடக்குகிறது.

## தொடர்புடையவை {#related}

- [Driver Binaries](driverbinaries): Chrome for Testing தோல்வியடையும்போது உள்ள fallback உட்பட, WebdriverIO எவ்வாறு browser drivers ஐப் பதிவிறக்கி cache செய்கிறது என்பது பற்றி.
- [Capabilities](capabilities#wdioelectronversion): `wdio:electronVersion` option.