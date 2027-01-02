---
id: arm64-chromedriver
title: Chromedriver на ARM64
description: Як WebdriverIO налаштовує Chromedriver на ARM64 у macOS, Windows та Linux, і що робити, коли відповідного драйвера для Linux ARM64 не існує.
---

WebdriverIO автоматично налаштовує Chromedriver на ARM64. На **macOS** (Apple silicon) Chrome for Testing публікує нативний `mac-arm64` Chromedriver для кожної версії, тож нічого налаштовувати не потрібно. На **Windows 11 on Arm** усе також працює без жодної конфігурації: Chrome for Testing не публікує `win-arm64` Chromedriver, але його `win64` (x64) Chromedriver працює через прозору [емуляцію x64](https://learn.microsoft.com/en-us/windows/arm/apps-on-arm-x86-emulation) у Windows і керує як встановленим ARM64 Chrome, так і браузером x64 Chrome for Testing, який WebdriverIO завантажує в іншому випадку. На **Linux ARM64** версії Chrome, старіші за `153.0.8001.0`, потребують детальнішого розгляду, про що йдеться нижче.

## Linux ARM64 {#linux-arm64}

Chrome for Testing збирає `linux-arm64` Chromedriver починаючи з Chrome **`153.0.8001.0`**, і WebdriverIO використовує його напряму. Для старішого Chrome або Chromium, наприклад заданого як `goog:chromeOptions.binary`, він завантажує Chromedriver, що входить до складу [релізу Electron](https://github.com/electron/electron/releases), який відповідає потрібній мажорній версії Chromium. Це завантаження відбувається з GitHub навіть тоді, коли встановлено `CHROMEDRIVER_CDNURL`, оскільки Chrome for Testing не має `linux-arm64` Chromedriver нижче `153.0.8001.0`, який могло б роздавати дзеркало; в офлайн-режимі використовуйте Chromium і драйвер із вашого дистрибутива, як показано [нижче](#no-electron-release-ships-a-matching-chromedriver).

Chrome for Testing також не має збірок браузера `linux-arm64` до `153.0.8001.0`, тому фіксуйте `browserVersion` нижче цієї версії лише разом із `goog:chromeOptions.binary`, що вказує на браузер ARM64.

## Застосунки Electron {#electron-apps}

`wdio:electronVersion` завантажує Chromedriver, що входить до складу певного релізу Electron, на будь-якій платформі ARM64. Для застосунку Electron сервіс Electron встановлює це значення відповідно до версії Electron застосунку. Докладніше див. у розділі [Capabilities](capabilities#wdioelectronversion).

## Усунення несправностей {#troubleshooting}

### Жоден реліз Electron не містить відповідного Chromedriver {#no-electron-release-ships-a-matching-chromedriver}

Декілька мажорних версій Chromium, наприклад 145, ніколи не потрапляли до релізів Electron. У такому разі WebdriverIO завершується з помилкою, замість того щоб встановити невідповідний драйвер:

```
Chrome for Testing has no linux-arm64 Chromedriver before v153.0.8001.0, and no Electron release ships one for Chrome v145.0.7632.117. See https://webdriver.io/docs/arm64-chromedriver
```

Щоб розв'язати цю проблему:

- **Використовуйте Chrome/Chromium `153.0.8001.0` або новіший**, щоб Chrome for Testing надавав драйвер напряму.
- **На Debian використовуйте його Chromium і драйвер** — узгоджену пару для arm64:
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
- **Використовуйте власний Chromedriver** за допомогою `wdio:chromedriverOptions.binary`, що повністю вимикає завантаження.

## Пов'язані матеріали {#related}

- [Driver Binaries](driverbinaries): як WebdriverIO завантажує та кешує драйвери браузерів, зокрема резервний варіант у разі збою Chrome for Testing.
- [Capabilities](capabilities#wdioelectronversion): параметр `wdio:electronVersion`.