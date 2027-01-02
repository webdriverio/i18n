---
id: capabilities
title: திறன்கள் (Capabilities)
description: "உங்கள் சோதனைகள் இயங்க வேண்டிய பிரவுசர் அல்லது மொபைல் சூழலைத் தேர்ந்தெடுக்க capabilities-ஐ வரையறுக்கவும், இதில் தனிப்பயன் வழங்குநர் capabilities மற்றும் சிறப்பு பயன்பாட்டு நிகழ்வுகளும் அடங்கும்."
---

ஒரு capability என்பது ஒரு ரிமோட் இடைமுகத்திற்கான வரையறையாகும். உங்கள் சோதனைகளை எந்த பிரவுசர் அல்லது மொபைல் சூழலில் இயக்க விரும்புகிறீர்கள் என்பதை WebdriverIO புரிந்துகொள்ள இது உதவுகிறது. உள்ளூரில் சோதனைகளை உருவாக்கும்போது, பெரும்பாலான நேரங்களில் நீங்கள் ஒரே ரிமோட் இடைமுகத்தில் இயக்குவதால் Capabilities அவ்வளவு முக்கியமானவை அல்ல, ஆனால் CI/CD-இல் பெரிய அளவிலான ஒருங்கிணைப்பு சோதனைகளை இயக்கும்போது அவை மிகவும் முக்கியமானவையாகின்றன.

:::info

ஒரு capability ஆப்ஜெக்டின் வடிவம் [WebDriver விவரக்குறிப்பால்](https://w3c.github.io/webdriver/#capabilities) தெளிவாக வரையறுக்கப்பட்டுள்ளது. பயனர் வரையறுத்த capabilities அந்த விவரக்குறிப்பைப் பின்பற்றவில்லை என்றால், WebdriverIO testrunner ஆரம்பத்திலேயே தோல்வியடையும்.

:::

## தனிப்பயன் Capabilities {#custom-capabilities}

நிலையாக வரையறுக்கப்பட்ட capabilities-இன் எண்ணிக்கை மிகக் குறைவாக இருந்தாலும், ஆட்டோமேஷன் டிரைவர் அல்லது ரிமோட் இடைமுகத்திற்குக் குறிப்பிட்ட தனிப்பயன் capabilities-ஐ யார் வேண்டுமானாலும் வழங்கலாம் மற்றும் ஏற்கலாம்:

### பிரவுசர் சார்ந்த Capability நீட்டிப்புகள் {#browser-specific-capability-extensions}

- `goog:chromeOptions`: [Chromedriver](https://chromedriver.chromium.org/capabilities) நீட்டிப்புகள், Chrome-இல் சோதிக்கும்போது மட்டுமே பொருந்தும்
- `moz:firefoxOptions`: [Geckodriver](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html) நீட்டிப்புகள், Firefox-இல் சோதிக்கும்போது மட்டுமே பொருந்தும்
- `ms:edgeOptions`: Chromium Edge-ஐ சோதிக்க EdgeDriver-ஐப் பயன்படுத்தும்போது சூழலைக் குறிப்பிடுவதற்கான [EdgeOptions](https://learn.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options)

### கிளவுட் வழங்குநர் Capability நீட்டிப்புகள் {#cloud-vendor-capability-extensions}

- `sauce:options`: [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#w3c-webdriver-browser-capabilities--optional)
- `bstack:options`: [BrowserStack](https://www.browserstack.com/docs/automate/selenium/organize-tests)
- `tb:options`: [TestingBot](https://testingbot.com/support/other/test-options)
- `LT:Options`: [TestMu AI (முன்னர் LambdaTest)](https://www.testmuai.com/support/docs/javascript-with-selenium-running-javascript-automation-scripts-on-testmu-selenium-grid/?framework=webdriverio)
- மேலும் பல...

### ஆட்டோமேஷன் இன்ஜின் Capability நீட்டிப்புகள் {#automation-engine-capability-extensions}

- `appium:xxx`: [Appium](https://appium.io/docs/en/latest/guides/caps/)
- `selenoid:xxx`: [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)
- மேலும் பல...

### பிரவுசர் டிரைவர் விருப்பங்களை நிர்வகிக்க WebdriverIO Capabilities {#webdriverio-capabilities-to-manage-browser-driver-options}

WebdriverIO உங்களுக்காக பிரவுசர் டிரைவரை நிறுவுதல் மற்றும் இயக்குதலை நிர்வகிக்கிறது. டிரைவருக்கு அளவுருக்களை அனுப்ப உங்களை அனுமதிக்கும் ஒரு தனிப்பயன் capability-ஐ WebdriverIO பயன்படுத்துகிறது.

#### `wdio:chromedriverOptions` {#wdiochromedriveroptions}

Chromedriver-ஐத் தொடங்கும்போது அதற்கு அனுப்பப்படும் குறிப்பிட்ட விருப்பங்கள்.

#### `wdio:geckodriverOptions` {#wdiogeckodriveroptions}

Geckodriver-ஐத் தொடங்கும்போது அதற்கு அனுப்பப்படும் குறிப்பிட்ட விருப்பங்கள். உதாரணமாக, `profileRoot` என்பது Geckodriver தற்காலிக Firefox சுயவிவரத்தை உருவாக்கும் கோப்புறையாகும். GitHub Actions-இல் Windows-இல், WebdriverIO இதை `RUNNER_TEMP` என அமைக்கிறது; [Windows runners-இல் Firefox](githubactions#firefox-on-windows-runners) என்பதைப் பார்க்கவும்.

#### `wdio:edgedriverOptions` {#wdioedgedriveroptions}

Edgedriver-ஐத் தொடங்கும்போது அதற்கு அனுப்பப்படும் குறிப்பிட்ட விருப்பங்கள்.

#### `wdio:safaridriverOptions` {#wdiosafaridriveroptions}

Safari-ஐத் தொடங்கும்போது அதற்கு அனுப்பப்படும் குறிப்பிட்ட விருப்பங்கள்.

#### `wdio:maxInstances` {#wdiomaxinstances}

<Option type="number">

குறிப்பிட்ட பிரவுசர்/capability-க்கு இணையாக இயங்கும் மொத்த workers-இன் அதிகபட்ச எண்ணிக்கை. [maxInstances](configuration/#maxinstances) மற்றும் [maxInstancesPerCapability](configuration/#maxinstancespercapability) ஆகியவற்றை விட இது முன்னுரிமை பெறுகிறது.

</Option>

#### `wdio:specs` {#wdiospecs}

<Option type="(String | String[])[]">

அந்த பிரவுசர்/capability-க்கான சோதனை செயல்பாட்டிற்கான specs-ஐ வரையறுக்கவும். [வழக்கமான `specs` கட்டமைப்பு விருப்பத்தைப்](configuration#specs) போன்றதே, ஆனால் பிரவுசர்/capability-க்குக் குறிப்பிட்டது. `specs`-ஐ விட முன்னுரிமை பெறுகிறது.

</Option>

#### `wdio:exclude` {#wdioexclude}

<Option type="String[]">

அந்த பிரவுசர்/capability-க்கான சோதனை செயல்பாட்டிலிருந்து specs-ஐ விலக்கவும். [வழக்கமான `exclude` கட்டமைப்பு விருப்பத்தைப்](configuration#exclude) போன்றதே, ஆனால் பிரவுசர்/capability-க்குக் குறிப்பிட்டது. உலகளாவிய `exclude` கட்டமைப்பு விருப்பம் பயன்படுத்தப்பட்ட பிறகு விலக்குகிறது.

</Option>

#### `wdio:enforceWebDriverClassic` {#wdioenforcewebdriverclassic}

<Option type="boolean">

இயல்பாக, WebdriverIO ஒரு WebDriver Bidi அமர்வை நிறுவ முயற்சிக்கிறது. நீங்கள் அதை விரும்பவில்லை என்றால், இந்த நடத்தையை முடக்க இந்த flag-ஐ அமைக்கலாம்.

Appium (UiAutomator2 driver) மூலம் Android-இல் Chrome-க்கு, WebdriverIO `appium:chromedriverForwardBiDi: true` என்பதையும் அமைக்கிறது, இதனால் Appium WebDriver Bidi-ஐ Chromedriver-க்கு அனுப்புகிறது. இதற்கு Appium 3.9.0 அல்லது அதற்குப் பிந்தையது மற்றும் UiAutomator2 8.7.3 அல்லது அதற்குப் பிந்தையது தேவை. ஒரு Appium பிரவுசர் அமர்வின் WebDriver Bidi சர்வரால் பிரவுசர் கட்டளைகளை இயக்க முடியாதபோது (உதாரணமாக பழைய பதிப்புகளில்), WebdriverIO அமர்வை WebDriver Classic உடன் தொடர்ந்து ஒரு எச்சரிக்கையைப் பதிவு செய்கிறது.

</Option>

#### `wdio:experimentalBiDiCommands` {#wdioexperimentalbidicommands}

<Option type="boolean" default="false">

ஒரு WebDriver BiDi அமர்வில், element கட்டளைகள் மற்றும் `getTitle`, `getUrl`, `refresh` மற்றும் `takeScreenshot` போன்ற பிரவுசர் கட்டளைகளை WebDriver Classic-க்குப் பதிலாக WebDriver BiDi மூலம் இயக்குகிறது. [ஒரு spec கோப்பில் இணையான சோதனைகளுக்கு](./ParallelTests.md) இது தேவை. சோதனை நிலையில் உள்ளது: இது ஒவ்வொரு சோதனையிலும் சில கட்டளைகளின் நடத்தையை மாற்றுகிறது, எ.கா. `addValue` மற்றும் `clearValue` செயற்கை DOM நிகழ்வுகளை அனுப்புகின்றன, மேலும் `click` Actions API மூலம் அனுப்பப்படுகிறது. [BiDi element கட்டளைகளின் நடத்தை மாற்றங்கள்](./ParallelTests.md#behavior-changes-of-the-bidi-element-commands) என்பதைப் பார்க்கவும்.

```ts
{
    browserName: 'chrome',
    'wdio:experimentalBiDiCommands': true
}
```

Chrome மற்றும் Edge 137 முதல் 156 வரையிலான பதிப்புகள் ஒவ்வொரு பெரிய BiDi செய்திக்கும் பிறகு மெதுவாகின்றன, எ.கா. ஒரு screenshot ([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). Chrome 157 அல்லது Edge 158 மற்றும் அதற்குப் பிந்தையவற்றைப் பயன்படுத்தவும்.

</Option>

#### `wdio:electronVersion` {#wdioelectronversion}

<Option type="string">

`goog:chromeOptions.binary` ஆக அமைக்கப்பட்ட ஒரு Electron செயலியைச் சோதிப்பதற்காக, Chrome for Testing-இலிருந்து வரும் Chromedriver-க்குப் பதிலாக இந்த Electron வெளியீட்டுடன் இணைக்கப்பட்ட Chromedriver-ஐப் பதிவிறக்குகிறது. `browserVersion` உம் அமைக்கப்பட்டிருந்தால், Electron வெளியீட்டைப் பதிவிறக்க முடியாதபோது அல்லது `CHROMEDRIVER_CDNURL` அமைக்கப்பட்டிருக்கும்போது, WebdriverIO அதற்குப் பதிலாக அந்தப் பதிப்பிற்கான Chromedriver-ஐப் பயன்படுத்துகிறது. Nightly பதிப்புகள் [electron/nightlies](https://github.com/electron/nightlies/releases)-இலிருந்து வருகின்றன. Electron சேவை இதைச் செயலியின் Electron பதிப்பிலிருந்து உங்களுக்காக அமைக்கிறது.

```ts
{
    browserName: 'chrome',
    'wdio:electronVersion': '33.2.1',
    // ஒரு BiDi அமர்வு செயலியின் சாளரத்தை `data:,` கொண்டு மாற்றுகிறது
    'wdio:enforceWebDriverClassic': true,
    'goog:chromeOptions': {
        binary: './out/my-app-darwin-arm64/my-app.app/Contents/MacOS/my-app'
    }
}
```

</Option>

#### Playwright-இன் Chromium-ஐப் பயன்படுத்துதல் {#use-playwrights-chromium}

`playwright-core` நிறுவப்பட்டு அதன் பிரவுசர் பதிவிறக்கப்பட்ட நிலையில் (`npx playwright-core install chromium`), Chrome binary-ஐ Playwright நிறுவிய Chromium-ஐ நோக்கிச் சுட்டவும்:

```ts
import { chromium } from 'playwright-core'

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': { binary: chromium.executablePath() }
    }]
}
```

WebdriverIO பிரவுசர் டிரைவரை உள்ளூரில் தொடங்கும்போது மட்டுமே இது பொருந்தும்.

Windows-இல், WebdriverIO-வால் இந்த binary-இன் பதிப்பைப் படிக்க முடியாது, எனவே நிறுவப்பட்ட Chrome இருந்தால் அதற்கான Chromedriver-ஐத் தேர்ந்தெடுக்கிறது, இல்லையெனில் சமீபத்திய stable ஒன்றைத் தேர்ந்தெடுக்கிறது. பொருந்தும் Chromedriver-ஐப் பெற, `npx playwright-core install --dry-run chromium` அச்சிடும் பதிப்பிற்கு `browserVersion`-ஐ அமைக்கவும், எ.கா. `browserVersion: '160.0.8195.19'`.

#### பொதுவான டிரைவர் விருப்பங்கள் {#common-driver-options}

எல்லா டிரைவர்களும் கட்டமைப்பிற்காக வெவ்வேறு அளவுருக்களை வழங்கினாலும், உங்கள் டிரைவர் அல்லது பிரவுசரை அமைக்க WebdriverIO புரிந்துகொண்டு பயன்படுத்தும் சில பொதுவானவை உள்ளன:

##### `cacheDir` {#cachedir}

<Option type="string" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

cache கோப்பகத்தின் root-க்கான பாதை. ஒரு அமர்வைத் தொடங்க முயற்சிக்கும்போது பதிவிறக்கப்படும் அனைத்து டிரைவர்களையும் சேமிக்க இந்தக் கோப்பகம் பயன்படுத்தப்படுகிறது.

</Option>

##### `binary` {#binary}

<Option type="string">

தனிப்பயன் டிரைவர் binary-க்கான பாதை. அமைக்கப்பட்டால், WebdriverIO ஒரு டிரைவரைப் பதிவிறக்க முயற்சிக்காது, ஆனால் இந்தப் பாதையால் வழங்கப்பட்டதைப் பயன்படுத்தும். நீங்கள் பயன்படுத்தும் பிரவுசருடன் டிரைவர் இணக்கமாக இருப்பதை உறுதிசெய்யவும்.

இந்தப் பாதையை `CHROMEDRIVER_PATH`, `GECKODRIVER_PATH` அல்லது `EDGEDRIVER_PATH` சூழல் மாறிகள் மூலம் வழங்கலாம்.

</Option>
:::caution

டிரைவர் `binary` அமைக்கப்பட்டால், WebdriverIO ஒரு டிரைவரைப் பதிவிறக்க முயற்சிக்காது, ஆனால் இந்தப் பாதையால் வழங்கப்பட்டதைப் பயன்படுத்தும். நீங்கள் பயன்படுத்தும் பிரவுசருடன் டிரைவர் இணக்கமாக இருப்பதை உறுதிசெய்யவும்.

:::

#### தனிப்பயன் டிரைவர் பதிவிறக்க Host {#custom-driver-download-host}

பொது டிரைவர் CDN-கள் உங்கள் சூழலிலிருந்து அணுக முடியாதவையாக இருந்தால், எ.கா. நீங்கள் ஒரு நிறுவன proxy-க்குப் பின்னால் சோதனைகளை இயக்குவதால் அல்லது டிரைவர்களை ஒரு உள் artifact registry-இல் mirror செய்வதால், பின்வரும் சூழல் மாறிகளைப் பயன்படுத்தி பதிவிறக்கத்தை ஒரு தனிப்பயன் host-க்குச் சுட்டலாம்:

- Chrome: `CHROMEDRIVER_CDNURL`, இயல்புநிலை `https://storage.googleapis.com/chrome-for-testing-public`
- Microsoft Edge: `EDGEDRIVER_CDNURL`, இயல்புநிலை `https://msedgedriver.microsoft.com`

mirror, அசல் CDN-இன் அதே பாதைகளின் கீழ் டிரைவர் archives-ஐ வழங்க வேண்டும் என எதிர்பார்க்கப்படுகிறது, எ.கா. Chrome-க்கு:

```sh
CHROMEDRIVER_CDNURL=https://artifactory.company.com/chrome-for-testing npx wdio run wdio.conf.js
```

இது டிரைவரை `https://artifactory.company.com/chrome-for-testing/<buildId>/<platform>/chromedriver-<platform>.zip` என்பதற்குத் தீர்க்கிறது, இங்கு `<platform>` என்பது `linux64`, `linux-arm64`, `mac-x64`, `mac-arm64`, `win32` அல்லது `win64` ஆகியவற்றில் ஒன்றாகும், எ.கா. `.../140.0.7339.207/mac-arm64/chromedriver-mac-arm64.zip`.

:::info முழுமையாக offline சூழல்கள்

இந்த மாறிகள் டிரைவர் பதிவிறக்கத்தை மட்டுமே திசைதிருப்புகின்றன. WebdriverIO பொது இணையத்தை அணுகுவதை முற்றிலும் தடுக்க, மேலும் நான்கு நிபந்தனைகள் பூர்த்தி செய்யப்பட வேண்டும்:

- **ஒரு பிரவுசர் உள்ளூரில் கிடைக்க வேண்டும்.** நிறுவப்பட்ட Chrome அல்லது Firefox-ஐ WebdriverIO-வால் கண்டுபிடிக்க முடியவில்லை என்றால், அது பிரவுசரையும் பதிவிறக்குகிறது, அந்தப் பதிவிறக்கம் இந்த மாறிகளைப் பின்பற்றாது. கணினியில் பிரவுசரை நிறுவவும் அல்லது `goog:chromeOptions.binary` / `moz:firefoxOptions.binary` மூலம் WebdriverIO-வை அதை நோக்கிச் சுட்டவும்.
- **முழு பதிப்பு எண்ணைப் பயன்படுத்தவும்.** `browserVersion` தவிர்க்கப்பட்டால், WebdriverIO உள்ளூர் பிரவுசரிலிருந்து சரியான பதிப்பைப் படிக்கிறது, பதிப்புத் தேடல் தேவையில்லை. நீங்கள் அதை அமைத்தால், முழுமையான நான்கு பகுதி பதிப்பைப் பயன்படுத்தவும், எ.கா. `140.0.7339.207`. ஒரு வெளியீட்டு சேனல் (`stable`), ஒரு milestone (`140`) அல்லது ஒரு பகுதி பதிப்பு (`140.0.7339`) ஆகியவற்றிற்கு, திசைதிருப்ப முடியாத ஒரு பொது Google endpoint-க்கு எதிராக பதிப்புத் தேடல் தேவைப்படுகிறது.
- **Chromedriver, Chrome for Testing-இலிருந்து வர வேண்டும்.** Linux ARM64-இல் `153.0.8001.0`-ஐ விடப் பழைய Chrome-க்கும், `browserVersion` இல்லாமல் `wdio:electronVersion` உடனும், Chromedriver Electron-இன் GitHub releases-இலிருந்து பதிவிறக்கப்படுகிறது, இதை இந்த மாறிகள் திசைதிருப்புவதில்லை.
- **உங்களுக்குத் தேவையான பதிப்பு mirror-இல் உண்மையில் இருப்பதை உறுதிசெய்யவும்.** உங்கள் host-இலிருந்து டிரைவரைப் பெற முடியவில்லை என்றால் — பதிப்பு mirror செய்யப்படாததால், அல்லது அதேபோல url தவறாக இருப்பதால் அல்லது நற்சான்றுகள் நிராகரிக்கப்பட்டதால் — WebdriverIO ஒரு எச்சரிக்கையைப் பதிவுசெய்து, பின்னர் மிக நெருக்கமான அறியப்பட்ட நல்ல பதிப்பைத் தேடுகிறது, இது மீண்டும் பொது endpoint-ஐ வினவுகிறது. ஒரு இயக்கம் எதிர்பாராத விதமாக இணையத்தை அணுகினால் அல்லது நீங்கள் கேட்காத பதிப்பைத் தேர்ந்தெடுத்தால், அது முயற்சித்த host-க்கான எச்சரிக்கையைச் சரிபார்க்கவும்.

:::

#### பிரவுசர் சார்ந்த டிரைவர் விருப்பங்கள் {#browser-specific-driver-options}

டிரைவருக்கு விருப்பங்களை அனுப்ப, நீங்கள் பின்வரும் தனிப்பயன் capabilities-ஐப் பயன்படுத்தலாம்:

- Chrome அல்லது Chromium: `wdio:chromedriverOptions`
- Firefox: `wdio:geckodriverOptions`
- Microsoft Egde: `wdio:edgedriverOptions`
- Safari: `wdio:safaridriverOptions`

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'wdio:chromedriverOptions', value: 'chrome'},
    {label: 'wdio:geckodriverOptions', value: 'firefox'},
    {label: 'wdio:edgedriverOptions', value: 'msedge'},
    {label: 'wdio:safaridriverOptions', value: 'safari'},
  ]
}>
<TabItem value="chrome">

##### adbPort {#adbport}

<Option type="number">

ADB டிரைவர் இயங்க வேண்டிய port.

உதாரணம்: `9515`

</Option>

##### urlBase {#urlbase}

<Option type="string">

கட்டளைகளுக்கான அடிப்படை URL பாதை முன்னொட்டு, எ.கா. `wd/url`.

உதாரணம்: `/`

</Option>

##### logPath {#logpath}

<Option type="string">

சர்வர் பதிவை stderr-க்குப் பதிலாகக் கோப்பில் எழுதும், பதிவு நிலையை `INFO` ஆக அதிகரிக்கும்

</Option>

##### logLevel {#loglevel}

<Option type="string">

பதிவு நிலையை அமைக்கவும். சாத்தியமான விருப்பங்கள் `ALL`, `DEBUG`, `INFO`, `WARNING`, `SEVERE`, `OFF`.

</Option>

##### verbose {#verbose}

<Option type="boolean">

விரிவாகப் பதிவு செய்யும் (`--log-level=ALL`-க்குச் சமம்)

</Option>

##### silent {#silent}

<Option type="boolean">

எதையும் பதிவு செய்யாது (`--log-level=OFF`-க்குச் சமம்)

</Option>

##### appendLog {#appendlog}

<Option type="boolean">

பதிவுக் கோப்பை மீண்டும் எழுதுவதற்குப் பதிலாக அதில் சேர்க்கும்.

</Option>

##### replayable {#replayable}

<Option type="boolean">

பதிவை மீண்டும் இயக்க முடியும் வகையில் விரிவாகப் பதிவுசெய்து, நீண்ட strings-ஐச் சுருக்காது (சோதனை நிலை).

</Option>

##### readableTimestamp {#readabletimestamp}

<Option type="boolean">

பதிவில் படிக்கக்கூடிய நேர முத்திரைகளைச் சேர்க்கும்.

</Option>

##### enableChromeLogs {#enablechromelogs}

<Option type="boolean">

பிரவுசரிலிருந்து வரும் பதிவுகளைக் காட்டும் (மற்ற பதிவு விருப்பங்களை மேலெழுதும்).

</Option>

##### bidiMapperPath {#bidimapperpath}

<Option type="string">

தனிப்பயன் bidi mapper பாதை.

</Option>

##### allowedIps {#allowedips}

<Option type="string[]" default="['']">

EdgeDriver-உடன் இணைக்க அனுமதிக்கப்பட்ட ரிமோட் IP முகவரிகளின் காற்புள்ளியால் பிரிக்கப்பட்ட அனுமதிப் பட்டியல்.

</Option>

##### allowedOrigins {#allowedorigins}

<Option type="string[]" default="['*']">

EdgeDriver-உடன் இணைக்க அனுமதிக்கப்பட்ட request origins-இன் காற்புள்ளியால் பிரிக்கப்பட்ட அனுமதிப் பட்டியல். எந்த host origin-ஐயும் அனுமதிக்க `*`-ஐப் பயன்படுத்துவது ஆபத்தானது!

</Option>

##### spawnOpts {#spawnopts}

<Option type="SpawnOptionsWithoutStdio | SpawnOptionsWithStdioTuple<StdioOption, StdioOption, StdioOption>" default="undefined">

டிரைவர் செயல்முறைக்கு அனுப்பப்பட வேண்டிய விருப்பங்கள்.

</Option>
</TabItem>
<TabItem value="firefox">

அனைத்து Geckodriver விருப்பங்களையும் அதிகாரப்பூர்வ [driver package](https://github.com/webdriverio-community/node-geckodriver#options)-இல் பார்க்கவும்.

</TabItem>
<TabItem value="msedge">

அனைத்து Edgedriver விருப்பங்களையும் அதிகாரப்பூர்வ [driver package](https://github.com/webdriverio-community/node-edgedriver#options)-இல் பார்க்கவும்.

</TabItem>
<TabItem value="safari">

அனைத்து Safaridriver விருப்பங்களையும் அதிகாரப்பூர்வ [driver package](https://github.com/webdriverio-community/node-safaridriver#options)-இல் பார்க்கவும்.

</TabItem>
</Tabs>

## குறிப்பிட்ட பயன்பாட்டு நிகழ்வுகளுக்கான சிறப்பு Capabilities {#special-capabilities-for-specific-use-cases}

ஒரு குறிப்பிட்ட பயன்பாட்டு நிகழ்வை அடைய எந்த capabilities பயன்படுத்தப்பட வேண்டும் என்பதைக் காட்டும் உதாரணங்களின் பட்டியல் இது.

### பிரவுசரை Headless ஆக இயக்குதல் {#run-browser-headless}

headless பிரவுசரை இயக்குவது என்பது சாளரம் அல்லது UI இல்லாமல் ஒரு பிரவுசர் நிகழ்வை இயக்குவதாகும். காட்சித் திரை பயன்படுத்தப்படாத CI/CD சூழல்களில் இது பெரும்பாலும் பயன்படுத்தப்படுகிறது. ஒரு பிரவுசரை headless பயன்முறையில் இயக்க, பின்வரும் capabilities-ஐப் பயன்படுத்தவும்:

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'Chrome', value: 'chrome'},
    {label: 'Firefox', value: 'firefox'},
    {label: 'Microsoft Edge', value: 'msedge'},
    {label: 'Safari', value: 'safari'},
  ]
}>
<TabItem value="chrome">

```ts
{
    browserName: 'chrome',   // அல்லது 'chromium'
    'goog:chromeOptions': {
        args: ['headless', 'disable-gpu']
    }
}
```

</TabItem>
<TabItem value="firefox">

```ts
    browserName: 'firefox',
    'moz:firefoxOptions': {
        args: ['-headless']
    }
```

</TabItem>
<TabItem value="msedge">

```ts
    browserName: 'msedge',
    'ms:edgeOptions': {
        args: ['--headless']
    }
```

</TabItem>
<TabItem value="safari">

Safari headless பயன்முறையில் இயங்குவதை [ஆதரிக்கவில்லை](https://discussions.apple.com/thread/251837694) எனத் தெரிகிறது.

</TabItem>
</Tabs>

### வெவ்வேறு பிரவுசர் சேனல்களை ஆட்டோமேட் செய்தல் {#automate-different-browser-channels}

இன்னும் stable ஆக வெளியிடப்படாத ஒரு பிரவுசர் பதிப்பை, எ.கா. Chrome Canary, சோதிக்க விரும்பினால், capabilities-ஐ அமைத்து நீங்கள் தொடங்க விரும்பும் பிரவுசரைச் சுட்டுவதன் மூலம் அதைச் செய்யலாம், எ.கா.:

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'Chrome', value: 'chrome'},
    {label: 'Firefox', value: 'firefox'},
    {label: 'Microsoft Edge', value: 'msedge'},
    {label: 'Safari', value: 'safari'},
  ]
}>
<TabItem value="chrome">

Chrome-இல் சோதிக்கும்போது, வரையறுக்கப்பட்ட `browserVersion`-இன் அடிப்படையில் WebdriverIO தேவையான பிரவுசர் பதிப்பையும் டிரைவரையும் உங்களுக்காகத் தானாகவே பதிவிறக்கும், எ.கா.:

```ts
{
    browserName: 'chrome', // அல்லது 'chromium'
    browserVersion: '116' // அல்லது '116.0.5845.96', 'stable', 'dev', 'canary', 'beta' அல்லது 'latest' ('canary' போன்றதே)
}
```

கைமுறையாகப் பதிவிறக்கப்பட்ட பிரவுசரைச் சோதிக்க விரும்பினால், பிரவுசருக்கான binary பாதையை இவ்வாறு வழங்கலாம்:

```ts
{
    browserName: 'chrome',  // அல்லது 'chromium'
    'goog:chromeOptions': {
        binary: '/Applications/Google\ Chrome\ Canary.app/Contents/MacOS/Google\ Chrome\ Canary'
    }
}
```

கூடுதலாக, கைமுறையாகப் பதிவிறக்கப்பட்ட டிரைவரைப் பயன்படுத்த விரும்பினால், டிரைவருக்கான binary பாதையை இவ்வாறு வழங்கலாம்:

```ts
{
    browserName: 'chrome', // அல்லது 'chromium'
    'wdio:chromedriverOptions': {
        binary: '/path/to/chromdriver'
    }
}
```

</TabItem>
<TabItem value="firefox">

Firefox-இல் சோதிக்கும்போது, வரையறுக்கப்பட்ட `browserVersion`-இன் அடிப்படையில் WebdriverIO தேவையான பிரவுசர் பதிப்பையும் டிரைவரையும் உங்களுக்காகத் தானாகவே பதிவிறக்கும், எ.கா.:

```ts
{
    browserName: 'firefox',
    browserVersion: '119.0a1' // அல்லது 'latest'
}
```

கைமுறையாகப் பதிவிறக்கப்பட்ட பதிப்பைச் சோதிக்க விரும்பினால், பிரவுசருக்கான binary பாதையை இவ்வாறு வழங்கலாம்:

```ts
{
    browserName: 'firefox',
    'moz:firefoxOptions': {
        binary: '/Applications/Firefox\ Nightly.app/Contents/MacOS/firefox'
    }
}
```

கூடுதலாக, கைமுறையாகப் பதிவிறக்கப்பட்ட டிரைவரைப் பயன்படுத்த விரும்பினால், டிரைவருக்கான binary பாதையை இவ்வாறு வழங்கலாம்:

```ts
{
    browserName: 'firefox',
    'wdio:geckodriverOptions': {
        binary: '/path/to/geckodriver'
    }
}
```

</TabItem>
<TabItem value="msedge">

Microsoft Edge-இல் சோதிக்கும்போது, தேவையான பிரவுசர் பதிப்பு உங்கள் கணினியில் நிறுவப்பட்டிருப்பதை உறுதிசெய்யவும். இயக்க வேண்டிய பிரவுசரை நோக்கி WebdriverIO-வை இவ்வாறு சுட்டலாம்:

```ts
{
    browserName: 'msedge',
    'ms:edgeOptions': {
        binary: '/Applications/Microsoft\ Edge\ Canary.app/Contents/MacOS/Microsoft\ Edge\ Canary'
    }
}
```

வரையறுக்கப்பட்ட `browserVersion`-இன் அடிப்படையில் WebdriverIO தேவையான டிரைவர் பதிப்பை உங்களுக்காகத் தானாகவே பதிவிறக்கும், எ.கா.:

```ts
{
    browserName: 'msedge',
    browserVersion: '109' // அல்லது '109.0.1467.0', 'stable', 'dev', 'canary', 'beta'
}
```

கூடுதலாக, கைமுறையாகப் பதிவிறக்கப்பட்ட டிரைவரைப் பயன்படுத்த விரும்பினால், டிரைவருக்கான binary பாதையை இவ்வாறு வழங்கலாம்:

```ts
{
    browserName: 'msedge',
    'wdio:edgedriverOptions': {
        binary: '/path/to/msedgedriver'
    }
}
```

</TabItem>
<TabItem value="safari">

Safari-இல் சோதிக்கும்போது, [Safari Technology Preview](https://developer.apple.com/safari/technology-preview/) உங்கள் கணினியில் நிறுவப்பட்டிருப்பதை உறுதிசெய்யவும். அந்தப் பதிப்பை நோக்கி WebdriverIO-வை இவ்வாறு சுட்டலாம்:

```ts
{
    browserName: 'safari technology preview'
}
```

</TabItem>
</Tabs>

## தனிப்பயன் Capabilities-ஐ நீட்டித்தல் {#extend-custom-capabilities}

உங்கள் சொந்த capabilities தொகுப்பை வரையறுக்க விரும்பினால், எ.கா. அந்தக் குறிப்பிட்ட capability-க்கான சோதனைகளுக்குள் பயன்படுத்த வேண்டிய தன்னிச்சையான தரவைச் சேமிக்க, நீங்கள் இவ்வாறு அமைப்பதன் மூலம் அதைச் செய்யலாம்:

```js title=wdio.conf.ts
export const config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'custom:caps': {
            // தனிப்பயன் கட்டமைப்புகள்
        }
    }]
}
```

capability பெயரிடலைப் பொறுத்தவரை [W3C நெறிமுறையைப்](https://w3c.github.io/webdriver/#dfn-extension-capability) பின்பற்ற அறிவுறுத்தப்படுகிறது, இதற்கு ஒரு செயல்படுத்தல் சார்ந்த namespace-ஐக் குறிக்கும் `:` (முக்காற்புள்ளி) எழுத்து தேவைப்படுகிறது. உங்கள் சோதனைகளுக்குள் உங்கள் தனிப்பயன் capability-ஐ இவ்வாறு அணுகலாம், எ.கா.:

```ts
browser.capabilities['custom:caps']
```

வகை பாதுகாப்பை (type safety) உறுதிசெய்ய, WebdriverIO-வின் capability இடைமுகத்தை இவ்வாறு நீட்டிக்கலாம்:

```ts
declare global {
    namespace WebdriverIO {
        interface Capabilities {
            'custom:caps': {
                // ...
            }
        }
    }
}
```