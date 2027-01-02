---
id: visual-testing
title: காட்சி சோதனை
description: "@wdio/visual-service மூலம் திரைகள், உறுப்புகள் அல்லது முழுப் பக்கங்களின் ஸ்கிரீன்ஷாட்களை அடிப்படைப் படங்களுடன் (baselines) ஒப்பிடுதல், நிறுவல் மற்றும் பயன்பாடு உட்பட."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

## இது என்ன செய்ய முடியும்? {#what-can-it-do}

WebdriverIO பின்வருவனவற்றுக்குத் திரைகள், உறுப்புகள் அல்லது முழுப் பக்கத்தின் பட ஒப்பீடுகளை வழங்குகிறது:

-   🖥️ டெஸ்க்டாப் உலாவிகள் (Chrome / Firefox / Safari / Microsoft Edge)
-   📱 Appium வழியாக மொபைல் / டேப்லெட் உலாவிகள் (Android எமுலேட்டர்களில் Chrome / iOS சிமுலேட்டர்களில் Safari / சிமுலேட்டர்கள் / உண்மையான சாதனங்கள்)
-   📱 Appium வழியாக நேட்டிவ் ஆப்கள் (Android எமுலேட்டர்கள் / iOS சிமுலேட்டர்கள் / உண்மையான சாதனங்கள்) (🌟 **புதியது** 🌟)
-   📳 Appium வழியாக ஹைப்ரிட் ஆப்கள்

இவை அனைத்தும் இலகுரக WebdriverIO சேவையான [`@wdio/visual-service`](https://www.npmjs.com/package/@wdio/visual-service) மூலம் வழங்கப்படுகின்றன.

இது உங்களுக்குப் பின்வருவனவற்றைச் செய்ய அனுமதிக்கிறது:

-   **திரைகள்/உறுப்புகள்/முழுப் பக்கத்** திரைகளை ஒரு அடிப்படைப் படத்துடன் (baseline) சேமிக்க அல்லது ஒப்பிட
-   அடிப்படைப் படம் இல்லாதபோது தானாகவே **ஒரு அடிப்படைப் படத்தை உருவாக்க**
-   ஒப்பீட்டின்போது **தனிப்பயன் பகுதிகளை மறைக்க** மற்றும் நிலைப் பட்டை (status bar) மற்றும்/அல்லது கருவிப்பட்டைகளைக் கூட **தானாகவே விலக்க** (மொபைல் மட்டும்)
-   உறுப்பு ஸ்கிரீன்ஷாட்களின் பரிமாணங்களை அதிகரிக்க
-   வலைத்தள ஒப்பீட்டின்போது **உரையை மறைக்க**, இதன் மூலம்:
    -   **நிலைத்தன்மையை மேம்படுத்த** மற்றும் எழுத்துரு ரெண்டரிங் காரணமான நிலையற்ற முடிவுகளைத் தடுக்க
    -   வலைத்தளத்தின் **அமைப்பில் (layout)** மட்டும் கவனம் செலுத்த
-   சிறப்பாகப் படிக்கக்கூடிய சோதனைகளுக்கு **வெவ்வேறு ஒப்பீட்டு முறைகள்** மற்றும் **கூடுதல் மேட்சர்களின்** தொகுப்பைப் பயன்படுத்த
-   உங்கள் வலைத்தளம் **விசைப்பலகை மூலம் டேபிங்கை எவ்வாறு ஆதரிக்கும்** என்பதைச் சரிபார்க்க, [வலைத்தளத்தில் டேபிங் செய்தல்](#tabbing-through-a-website) என்பதையும் பார்க்கவும்
-   மேலும் பல, [சேவை](./visual-testing/service-options) மற்றும் [முறை](./visual-testing/method-options) விருப்பங்களைப் பார்க்கவும்

இந்தச் சேவை அனைத்து உலாவிகள்/சாதனங்களுக்கும் தேவையான தரவு மற்றும் ஸ்கிரீன்ஷாட்களைப் பெறுவதற்கான ஒரு இலகுரக தொகுதியாகும். ஒப்பீட்டுத் திறன் [Pixelmatch](https://github.com/mapbox/pixelmatch) என்ற வேகமான மற்றும் துல்லியமான புலனுணர்வு சார்ந்த பட ஒப்பீட்டு நூலகத்திலிருந்து வருகிறது. v11 முதல், இது OKLab வண்ண வெளியில் HyAB தூரத்துடன் (pixelmatch 8) வண்ண வேறுபாடுகளை அளவிடுகிறது, இது மக்கள் வண்ணங்களைப் பார்க்கும் விதத்திற்கு நெருக்கமானது. படங்கள் [fast-png](https://github.com/image-js/fast-png) மூலம் செயலாக்கப்படுகின்றன, இது நேட்டிவ் சார்புகள் எதுவும் இல்லாத PNG கோடெக் ஆகும்.

:::info நேட்டிவ்/ஹைப்ரிட் ஆப்களுக்கான குறிப்பு
`saveScreen`, `saveElement`, `checkScreen`, `checkElement` ஆகிய முறைகளையும் `toMatchScreenSnapshot` மற்றும் `toMatchElementSnapshot` ஆகிய மேட்சர்களையும் நேட்டிவ் ஆப்கள்/Context-க்குப் பயன்படுத்தலாம்.

ஹைப்ரிட் ஆப்களுக்குப் பயன்படுத்த விரும்பினால், உங்கள் சேவை அமைப்புகளில் `isHybridApp:true` என்ற பண்பைப் பயன்படுத்தவும்.
:::

:::caution v10-இலிருந்து மேம்படுத்துகிறீர்களா?

`@wdio/visual-service` **v11** **WebdriverIO v10**-ஐ மட்டுமே ஆதரிக்கிறது (மற்றும் Node.js 22.23.4+, 24.22.1+ அல்லது 26.12.1+). WebdriverIO v9 உடன், `@wdio/visual-service@10`-இலேயே தொடரவும்.

v11 வண்ணங்களை YIQ-க்குப் பதிலாக pixelmatch 8 (OKLab வண்ண வெளி, HyAB தூரம்) மூலம் ஒப்பிடுகிறது. threshold அளவுகோலும் `ignore*` முன்னமைவுகளும் மாறவில்லை, ஆனால் அதே படங்களுக்கு **பொருந்தாமை சதவீதங்கள் v10-இலிருந்து சற்று வேறுபடலாம்**. உங்கள் சோதனைக் குறியீட்டை மாற்றத் தேவையில்லை. ஒரு சரிபார்ப்பு துல்லியமான பொருந்தாமை சதவீதத்தையோ அல்லது குறுகிய சகிப்புத்தன்மையையோ சார்ந்திருந்தால், மேம்படுத்திய பிறகு அதை மீண்டும் சரிபார்க்கவும்.

v11-இல் உள்ள சில திருத்தங்கள் ஒரு அடிப்படைப் படத்தை ஒருமுறை மாற்றவும் கூடும்:

-   **பெரிய உறுப்புகளின் iOS உறுப்பு ஸ்கிரீன்ஷாட்கள்:** viewport-க்குள் முழுமையாக இல்லாத ஒரு உறுப்புக்கு, படம் முழு உறுப்பின் அளவைக் கொண்டிருந்தது, ஆனால் viewport-க்கு வெளியே உள்ள பகுதி கருப்பாக இருந்தது ([appium/appium#22939](https://github.com/appium/appium/issues/22939)). இப்போது Android-இல் உள்ளது போலவே, படத்தில் உறுப்பின் தெரியும் பகுதி மட்டுமே உள்ளது.
-   **`biDiOrigin: 'viewport'` உடனான உறுப்பு ஸ்கிரீன்ஷாட்கள்:** WebDriver BiDi அமர்வில், பக்கம் ஸ்க்ரோல் செய்யப்பட்டிருந்தாலும் கூட, ஸ்கிரீன்ஷாட் இப்போது உறுப்பையே வெட்டி எடுக்கிறது.
-   **மீண்டும் ஸ்க்ரோல் செய்தல்:** உறுப்பு சரிபார்ப்புகள் (`autoElementScroll` உடன்) மற்றும் முழுப் பக்கச் சரிபார்ப்புகள் இப்போது பக்கத்தை அது முன்பு இருந்த இடத்திற்கே மீண்டும் ஸ்க்ரோல் செய்கின்றன. அவற்றுக்குப் பிறகு உடனடியாக இயங்கும் viewport சரிபார்ப்பு வேறு படத்தைத் தரக்கூடும்.

அனைத்து மாற்றங்களுக்கும் [v11 இடம்பெயர்வு வழிகாட்டியைப்](https://github.com/webdriverio/visual-testing/blob/main/docs/v11-migration.md) பார்க்கவும்.

:::

:::caution v9 (அல்லது அதற்கும் குறைவான பதிப்பிலிருந்து) மேம்படுத்துகிறீர்களா?

`@wdio/visual-service` **v10** ஒப்பீட்டு இயந்திரத்தை **ResembleJS**-இலிருந்து **[Pixelmatch](https://github.com/mapbox/pixelmatch)**-க்கு மாற்றியது. Pixelmatch மூல RGB-க்குப் பதிலாக புலனுணர்வு சார்ந்த (YIQ) வண்ண மாதிரியைப் பயன்படுத்துகிறது, எனவே பொருந்தாமை சதவீதங்கள் v9-இலிருந்து வேறுபடும். இதன் பொருள்:

-   **உங்கள் சோதனைக் குறியீட்டை மாற்றத் தேவையில்லை.** அனைத்து முறைப் பெயர்கள், விருப்பப் பெயர்கள் மற்றும் மேட்சர்கள் ஒரே மாதிரியாக உள்ளன.
-   **உங்கள் அடிப்படைப் படங்களைப் புதுப்பிக்க வேண்டியிருக்கலாம்.** மேம்படுத்திய பிறகு, உங்கள் சோதனைத் தொகுப்பை இயக்கி, ஏதேனும் காட்சி வேறுபாடுகள் இருந்தால் அவற்றை மதிப்பாய்வு செய்யவும். தோல்வியடையும் தனிப்பட்ட அடிப்படைப் படங்களை `--update-visual-baseline` மூலம் புதுப்பிக்கலாம், அல்லது உங்கள் முழு அடிப்படைப் படக் கோப்புறையையும் நீக்கி `autoSaveBaseline` அதைப் புதிதாக உருவாக்க அனுமதிக்கலாம். விவரங்களுக்கு [FAQ](/docs/visual-testing/faq#my-visual-tests-fail-with-a-difference-how-can-i-update-my-baseline)-ஐப் பார்க்கவும்.

:::

## நிறுவல் {#installation}

`@wdio/visual-service`-ஐ உங்கள் `package.json`-இல் ஒரு dev-dependency ஆக வைத்திருப்பதே எளிதான வழி, இதன் மூலம்:

```sh
npm install --save-dev @wdio/visual-service
```

இது v11-ஐ நிறுவுகிறது, இதற்கு WebdriverIO v10 தேவை. WebdriverIO v9 திட்டத்திற்கு, சேவையின் v10-ஐ நிறுவவும்:

```sh
npm install --save-dev @wdio/visual-service@10
```

## பயன்பாடு {#usage}

`@wdio/visual-service`-ஐ ஒரு சாதாரண சேவையாகப் பயன்படுத்தலாம். உங்கள் கட்டமைப்புக் கோப்பில் பின்வருமாறு அதை அமைக்கலாம்:

```js
import path from "node:path";

// wdio.conf.ts
export const config = {
    // ...
    // =====
    // Setup
    // =====
    services: [
        [
            "visual",
            {
                // சில விருப்பங்கள், மேலும் அறிய ஆவணங்களைப் பார்க்கவும்
                baselineFolder: path.join(process.cwd(), "tests", "baseline"),
                formatImageName: "{tag}-{logName}-{width}x{height}",
                screenshotPath: path.join(process.cwd(), "tmp"),
                savePerInstance: true,
                // ... மேலும் விருப்பங்கள்
            },
        ],
    ],
    // ...
};
```

மேலும் சேவை விருப்பங்களை [இங்கே](/docs/visual-testing/service-options) காணலாம்.

உங்கள் WebdriverIO கட்டமைப்பில் அமைத்தவுடன், [உங்கள் சோதனைகளில்](/docs/visual-testing/writing-tests) காட்சி உறுதிப்படுத்தல்களைச் (visual assertions) சேர்க்கலாம்.

### Capabilities {#capabilities}
காட்சி சோதனைத் தொகுதியைப் பயன்படுத்த, **உங்கள் capabilities-இல் கூடுதல் விருப்பங்கள் எதையும் சேர்க்கத் தேவையில்லை**. இருப்பினும், சில சந்தர்ப்பங்களில், உங்கள் காட்சி சோதனைகளுக்கு `logName` போன்ற கூடுதல் மெட்டாடேட்டாவைச் சேர்க்க விரும்பலாம்.

`logName` ஒவ்வொரு capability-க்கும் ஒரு தனிப்பயன் பெயரை ஒதுக்க உங்களை அனுமதிக்கிறது, அதைப் படக் கோப்புப் பெயர்களில் சேர்க்கலாம். வெவ்வேறு உலாவிகள், சாதனங்கள் அல்லது கட்டமைப்புகளில் எடுக்கப்பட்ட ஸ்கிரீன்ஷாட்களை வேறுபடுத்துவதற்கு இது குறிப்பாகப் பயனுள்ளதாக இருக்கும்.

இதை இயக்க, `capabilities` பிரிவில் `logName`-ஐ வரையறுத்து, காட்சி சோதனைச் சேவையில் உள்ள `formatImageName` விருப்பம் அதைக் குறிப்பிடுவதை உறுதிசெய்யவும். இதை எவ்வாறு அமைப்பது என்பது இங்கே:

```js
import path from "node:path";

// wdio.conf.ts
export const config = {
    // ...
    // =====
    // Setup
    // =====
    capabilities: [
        {
            browserName: 'chrome',
            'wdio-ics:options': {
                logName: 'chrome-mac-15', // Chrome-க்கான தனிப்பயன் log பெயர்
            },
        }
        {
            browserName: 'firefox',
            'wdio-ics:options': {
                logName: 'firefox-mac-15', // Firefox-க்கான தனிப்பயன் log பெயர்
            },
        }
    ],
    services: [
        [
            "visual",
            {
                // சில விருப்பங்கள், மேலும் அறிய ஆவணங்களைப் பார்க்கவும்
                baselineFolder: path.join(process.cwd(), "tests", "baseline"),
                screenshotPath: path.join(process.cwd(), "tmp"),
                // கீழே உள்ள வடிவம் capabilities-இலிருந்து `logName`-ஐப் பயன்படுத்தும்
                formatImageName: "{tag}-{logName}-{width}x{height}",
                // ... மேலும் விருப்பங்கள்
            },
        ],
    ],
    // ...
};
```

#### இது எவ்வாறு செயல்படுகிறது {#how-it-works}
1. `logName`-ஐ அமைத்தல்:

    - `capabilities` பிரிவில், ஒவ்வொரு உலாவி அல்லது சாதனத்திற்கும் ஒரு தனித்துவமான `logName`-ஐ ஒதுக்கவும். எடுத்துக்காட்டாக, `chrome-mac-15` என்பது macOS பதிப்பு 15-இல் Chrome-இல் இயங்கும் சோதனைகளை அடையாளம் காட்டுகிறது.

2. தனிப்பயன் படப் பெயரிடல்:

    - `formatImageName` விருப்பம் `logName`-ஐ ஸ்கிரீன்ஷாட் கோப்புப் பெயர்களில் ஒருங்கிணைக்கிறது. எடுத்துக்காட்டாக, `tag` என்பது homepage ஆகவும் தெளிவுத்திறன் `1920x1080` ஆகவும் இருந்தால், விளைவான கோப்புப் பெயர் இப்படி இருக்கலாம்:

        `homepage-chrome-mac-15-1920x1080.png`

3. தனிப்பயன் பெயரிடலின் நன்மைகள்:

    - வெவ்வேறு உலாவிகள் அல்லது சாதனங்களிலிருந்து எடுக்கப்பட்ட ஸ்கிரீன்ஷாட்களை வேறுபடுத்துவது மிகவும் எளிதாகிறது, குறிப்பாக அடிப்படைப் படங்களை நிர்வகிக்கும்போதும் முரண்பாடுகளைப் பிழைத்திருத்தும்போதும்.

4. இயல்புநிலைகள் பற்றிய குறிப்பு:

    -capabilities-இல் `logName` அமைக்கப்படவில்லை என்றால், `formatImageName` விருப்பம் கோப்புப் பெயர்களில் அதை வெற்றுச் சரமாகக் காட்டும் (`homepage--15-1920x1080.png`)

### WebdriverIO multi-remote {#webdriverio-multi-remote}

நாங்கள் [multi-remote](https://webdriver.io/docs/multiremote/)-ஐயும் ஆதரிக்கிறோம். இது சரியாகச் செயல்பட, கீழே காணப்படுவது போல் உங்கள்
capabilities-இல் `wdio-ics:options`-ஐச் சேர்ப்பதை உறுதிசெய்யவும். இது ஒவ்வொரு ஸ்கிரீன்ஷாட்டுக்கும் அதன் சொந்த தனித்துவமான பெயர் இருப்பதை உறுதி செய்யும்.

[உங்கள் சோதனைகளை எழுதுவது](/docs/visual-testing/writing-tests) [testrunner](https://webdriver.io/docs/testrunner)-ஐப் பயன்படுத்துவதுடன் ஒப்பிடும்போது எந்த வகையிலும் வேறுபடாது

```js
// wdio.conf.js
export const config = {
    capabilities: {
        chromeBrowserOne: {
            capabilities: {
                browserName: "chrome",
                "goog:chromeOptions": {
                    args: ["disable-infobars"],
                },
                // இது!!!
                "wdio-ics:options": {
                    logName: "chrome-latest-one",
                },
            },
        },
        chromeBrowserTwo: {
            capabilities: {
                browserName: "chrome",
                "goog:chromeOptions": {
                    args: ["disable-infobars"],
                },
                // இது!!!
                "wdio-ics:options": {
                    logName: "chrome-latest-two",
                },
            },
        },
    },
};
```

### நிரல்ரீதியாக இயக்குதல் {#running-programmatically}

`remote` விருப்பங்கள் வழியாக `@wdio/visual-service`-ஐ எவ்வாறு பயன்படுத்துவது என்பதற்கான ஒரு குறைந்தபட்ச எடுத்துக்காட்டு இங்கே:

```js
import { remote } from "webdriverio";
import VisualService from "@wdio/visual-service";

let visualService = new VisualService({
    autoSaveBaseline: true,
});

const browser = await remote({
    logLevel: "silent",
    capabilities: {
        browserName: "chrome",
    },
});

// `browser`-இல் தனிப்பயன் கட்டளைகளைச் சேர்க்க சேவையை "தொடங்கு"
visualService.remoteSetup(browser);

await browser.url("https://webdriver.io/");

// அல்லது ஒரு ஸ்கிரீன்ஷாட்டை மட்டும் சேமிக்க இதைப் பயன்படுத்தவும்
await browser.saveFullPageScreen("examplePaged", {});

// அல்லது சரிபார்ப்பதற்கு இதைப் பயன்படுத்தவும். இரண்டு முறைகளையும் இணைக்கத் தேவையில்லை, FAQ-ஐப் பார்க்கவும்
await browser.checkFullPageScreen("examplePaged", {});

await browser.deleteSession();
```

### வலைத்தளத்தில் டேபிங் செய்தல் {#tabbing-through-a-website}

விசைப்பலகையின் <kbd>TAB</kbd>-விசையைப் பயன்படுத்தி ஒரு வலைத்தளம் அணுகக்கூடியதா என்பதைச் சரிபார்க்கலாம். அணுகல்தன்மையின் இந்தப் பகுதியைச் சோதிப்பது எப்போதுமே நேரம் எடுக்கும் (கைமுறை) வேலையாகவும், ஆட்டோமேஷன் மூலம் செய்வது மிகவும் கடினமானதாகவும் இருந்து வருகிறது.
`saveTabbablePage` மற்றும் `checkTabbablePage` முறைகள் மூலம், டேபிங் வரிசையைச் சரிபார்க்க இப்போது உங்கள் வலைத்தளத்தில் கோடுகளையும் புள்ளிகளையும் வரையலாம்.

இது டெஸ்க்டாப் உலாவிகளுக்கு மட்டுமே பயனுள்ளது, மொபைல் சாதனங்களுக்கு **அல்ல\*\*** என்பதைக் கவனத்தில் கொள்ளவும். அனைத்து டெஸ்க்டாப் உலாவிகளும் இந்த அம்சத்தை ஆதரிக்கின்றன.

:::note

இந்த வேலை [Viv Richards](https://github.com/vivrichards600) அவர்களின் ["AUTOMATING PAGE TABABILITY (IS THAT A WORD?) WITH VISUAL TESTING"](https://vivrichards.co.uk/accessibility/automating-page-tab-flows-using-visual-testing-and-javascript) என்ற வலைப்பதிவு இடுகையால் ஈர்க்கப்பட்டது.

டேப் செய்யக்கூடிய உறுப்புகள் தேர்ந்தெடுக்கப்படும் விதம் [tabbable](https://github.com/davidtheclark/tabbable) என்ற தொகுதியை அடிப்படையாகக் கொண்டது. டேபிங் தொடர்பாக ஏதேனும் சிக்கல்கள் இருந்தால், [README.md](https://github.com/davidtheclark/tabbable/blob/master/README.md)-ஐயும், குறிப்பாக [More ](https://github.com/davidtheclark/tabbable/blob/master/README.md#more-details)Details பிரிவையும் பார்க்கவும்.

:::

#### இது எவ்வாறு செயல்படுகிறது {#how-does-it-work}

இரண்டு முறைகளும் உங்கள் வலைத்தளத்தில் ஒரு `canvas` உறுப்பை உருவாக்கி, ஒரு இறுதிப் பயனர் TAB-ஐப் பயன்படுத்தினால் அது எங்கே செல்லும் என்பதைக் காட்ட கோடுகளையும் புள்ளிகளையும் வரையும். அதன் பிறகு, ஓட்டத்தின் நல்ல கண்ணோட்டத்தை உங்களுக்கு வழங்க ஒரு முழுப் பக்க ஸ்கிரீன்ஷாட்டை உருவாக்கும்.

:::important

**ஒரு ஸ்கிரீன்ஷாட்டை உருவாக்க வேண்டும், ஆனால் அதை **ஒரு **அடிப்படைப்** படத்துடன் ஒப்பிட விரும்பவில்லை என்றால் மட்டுமே `saveTabbablePage`-ஐப் பயன்படுத்தவும்.\*\*\*\*

:::

டேபிங் ஓட்டத்தை ஒரு அடிப்படைப் படத்துடன் ஒப்பிட விரும்பினால், `checkTabbablePage`-முறையைப் பயன்படுத்தலாம். இரண்டு முறைகளையும் ஒன்றாகப் பயன்படுத்த **தேவையில்லை**. ஏற்கனவே ஒரு அடிப்படைப் படம் உருவாக்கப்பட்டிருந்தால் (சேவையை நிறுவும்போது `autoSaveBaseline: true` வழங்குவதன் மூலம் இதைத் தானாகச் செய்யலாம்),
`checkTabbablePage` முதலில் _உண்மையான_ படத்தை உருவாக்கி, பின்னர் அதை அடிப்படைப் படத்துடன் ஒப்பிடும்.

##### விருப்பங்கள் {#options}

இரண்டு முறைகளும் `saveFullPageScreen` அல்லது `compareFullPageScreen` பயன்படுத்தும் அதே விருப்பங்களையே பயன்படுத்துகின்றன.

#### எடுத்துக்காட்டு {#example}

எங்கள் [guinea pig வலைத்தளத்தில்](https://guinea-pig.webdriver.io/image-compare.html) டேபிங் எவ்வாறு செயல்படுகிறது என்பதற்கான எடுத்துக்காட்டு இது:

![WDIO tabbing example](/img/visual/tabbable-chrome-latest-1366x768.png)

### தோல்வியடைந்த காட்சி ஸ்னாப்ஷாட்களைத் தானாகப் புதுப்பித்தல் {#automatically-update-failed-visual-snapshots}

`--update-visual-baseline` என்ற அளவுருவைச் சேர்ப்பதன் மூலம் கட்டளை வரி வழியாக அடிப்படைப் படங்களைப் புதுப்பிக்கவும். இது

-   எடுக்கப்பட்ட உண்மையான ஸ்கிரீன்ஷாட்டைத் தானாக நகலெடுத்து அடிப்படைப் படக் கோப்புறையில் வைக்கும்
-   வேறுபாடுகள் இருந்தால், அடிப்படைப் படம் புதுப்பிக்கப்பட்டதால் சோதனையைத் தேர்ச்சி பெற அனுமதிக்கும்

**பயன்பாடு:**

```sh
npm run test.local.desktop  --update-visual-baseline
```

info/debug பயன்முறையில் logs-ஐ இயக்கும்போது, பின்வரும் logs சேர்க்கப்பட்டிருப்பதைக் காண்பீர்கள்

```logs
[0-0] ..............
[0-0] #####################################################################################
[0-0]  INFO:
[0-0]  Updated the actual image to
[0-0]  /Users/wswebcreation/Git/wdio/visual-testing/localBaseline/chromel/demo-chrome-1366x768.png
[0-0] #####################################################################################
[0-0] ..........
```

## Typescript ஆதரவு {#typescript-support}

இந்தத் தொகுதி TypeScript ஆதரவை உள்ளடக்கியது, இது காட்சி சோதனைச் சேவையைப் பயன்படுத்தும்போது auto-completion, வகைப் பாதுகாப்பு (type safety) மற்றும் மேம்படுத்தப்பட்ட டெவலப்பர் அனுபவத்தின் பலன்களைப் பெற உங்களை அனுமதிக்கிறது.

### படி 1: வகை வரையறைகளைச் சேர்க்கவும் {#step-1-add-type-definitions}
TypeScript தொகுதி வகைகளை அங்கீகரிப்பதை உறுதிசெய்ய, உங்கள் tsconfig.json-இல் உள்ள types புலத்தில் பின்வரும் உள்ளீட்டைச் சேர்க்கவும்:

```json
{
    "compilerOptions": {
        "types": ["@wdio/visual-service"]
    }
}
```

### படி 2: சேவை விருப்பங்களுக்கு வகைப் பாதுகாப்பை இயக்கவும் {#step-2-enable-type-safety-for-service-options}
சேவை விருப்பங்களில் வகைச் சரிபார்ப்பைச் செயல்படுத்த, உங்கள் WebdriverIO கட்டமைப்பைப் புதுப்பிக்கவும்:

```ts
// wdio.conf.ts
import { join } from 'node:path';
// வகை வரையறையை இறக்குமதி செய்யவும்
import type { VisualServiceOptions } from '@wdio/visual-service';

export const config = {
    // ...
    // =====
    // Setup
    // =====
    services: [
        [
            "visual",
            {
                // சேவை விருப்பங்கள்
                baselineFolder: join(process.cwd(), './__snapshots__/'),
                formatImageName: '{tag}-{logName}-{width}x{height}',
                screenshotPath: join(process.cwd(), '.tmp/'),
            } satisfies VisualServiceOptions, // வகைப் பாதுகாப்பை உறுதி செய்கிறது
        ],
    ],
    // ...
};
```

## கணினித் தேவைகள் {#system-requirements}

### பதிப்பு 10 மற்றும் அதற்கு மேல் (தற்போதையது) {#version-10-and-up-current}

பதிப்பு 10 மற்றும் அதற்கு மேல், இந்தத் தொகுதிக்குப் பொதுவான [திட்டத் தேவைகளைத்](/docs/gettingstarted#system-requirements) தவிர கூடுதல் கணினிச் சார்புகள் எதுவும் இல்லை. இது புலனுணர்வு சார்ந்த பட ஒப்பீட்டிற்கு [Pixelmatch](https://github.com/mapbox/pixelmatch)-ஐயும், பட குறியாக்கம்/குறிவிலக்கத்திற்கு [fast-png](https://github.com/image-js/fast-png)-ஐயும் பயன்படுத்துகிறது. இரண்டும் நேட்டிவ் சார்புகள் எதுவும் இல்லாத தூய JavaScript ஆகும்.

பதிப்பு 11-க்கு WebdriverIO v10 மற்றும் Node.js 22.23.4+, 24.22.1+ அல்லது 26.12.1+ தேவை. பதிப்பு 10 WebdriverIO v9 (9.29.1 அல்லது அதற்குப் பிந்தையது) மற்றும் v10 உடன் செயல்படுகிறது.

### பதிப்பு 5 முதல் 9 வரை (பழையவை) {#version-5-to-9-legacy}

பதிப்புகள் 5 முதல் 9 வரை [Jimp](https://github.com/jimp-dev/jimp)-ஐப் பயன்படுத்தின, இது முழுவதுமாக JavaScript-இல் எழுதப்பட்ட, நேட்டிவ் சார்புகள் எதுவும் இல்லாத Node-க்கான பட செயலாக்க நூலகமாகும். கூடுதல் கணினிச் சார்புகள் எதுவும் தேவைப்படவில்லை.

### பதிப்பு 4 மற்றும் அதற்குக் கீழ் {#version-4-and-lower}

பதிப்பு 4 மற்றும் அதற்குக் கீழ், இந்தத் தொகுதி Node.js-க்கான canvas செயலாக்கமான [Canvas](https://github.com/Automattic/node-canvas)-ஐச் சார்ந்துள்ளது. Canvas [Cairo](https://cairographics.org/)-ஐச் சார்ந்துள்ளது.

#### நிறுவல் விவரங்கள் {#installation-details}

இயல்பாக, உங்கள் திட்டத்தின் `npm install`-இன்போது macOS, Linux மற்றும் Windows-க்கான பைனரிகள் பதிவிறக்கம் செய்யப்படும். உங்களிடம் ஆதரிக்கப்படும் OS அல்லது செயலி கட்டமைப்பு இல்லையென்றால், தொகுதி உங்கள் கணினியில் தொகுக்கப்படும். இதற்கு Cairo மற்றும் Pango உட்பட பல சார்புகள் தேவை.

விரிவான நிறுவல் தகவலுக்கு, [node-canvas wiki](https://github.com/Automattic/node-canvas/wiki/_pages)-ஐப் பார்க்கவும். பொதுவான இயக்க முறைமைகளுக்கான ஒரு-வரி நிறுவல் வழிமுறைகள் கீழே உள்ளன. `libgif/giflib`, `librsvg` மற்றும் `libjpeg` ஆகியவை விருப்பத்தேர்வுகள் மற்றும் முறையே GIF, SVG மற்றும் JPEG ஆதரவுக்கு மட்டுமே தேவை என்பதைக் கவனிக்கவும். Cairo v1.10.0 அல்லது அதற்குப் பிந்தைய பதிப்பு தேவை.

<Tabs
defaultValue="osx"
values={[
{label: 'OS', value: 'osx'},
{label: 'Ubuntu', value: 'ubuntu'},
{label: 'Fedora', value: 'fedora'},
{label: 'Solaris', value: 'solaris'},
{label: 'OpenBSD', value: 'openbsd'},
{label: 'Window', value: 'windows'},
{label: 'Others', value: 'others'},
]}

> <TabItem value="osx">

     [Homebrew](https://brew.sh/)-ஐப் பயன்படுத்தி:

     ```sh
     brew install pkg-config cairo pango libpng jpeg giflib librsvg pixman
     ```

    **Mac OS X v10.11+:** நீங்கள் சமீபத்தில் Mac OS X v10.11+-க்கு மேம்படுத்தியிருந்து, தொகுக்கும்போது சிக்கலை எதிர்கொண்டால், பின்வரும் கட்டளையை இயக்கவும்: `xcode-select --install`. இந்தச் சிக்கலைப் பற்றி [Stack Overflow-இல்](http://stackoverflow.com/a/32929012/148072) மேலும் படிக்கவும்.
    உங்களிடம் Xcode 10.0 அல்லது அதற்கு மேற்பட்ட பதிப்பு நிறுவப்பட்டிருந்தால், மூலத்திலிருந்து உருவாக்க NPM 6.4.1 அல்லது அதற்கு மேற்பட்ட பதிப்பு தேவை.

</TabItem>
<TabItem value="ubuntu">

    ```sh
    sudo apt-get install build-essential libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev
    ```

</TabItem>
<TabItem value="fedora">

    ```sh
    sudo yum install gcc-c++ cairo-devel pango-devel libjpeg-turbo-devel giflib-devel
    ```

</TabItem>
<TabItem value="solaris">

    ```sh
    pkgin install cairo pango pkg-config xproto renderproto kbproto xextproto
    ```

</TabItem>
<TabItem value="openbsd">

    ```sh
    doas pkg_add cairo pango png jpeg giflib
    ```

</TabItem>
<TabItem value="windows">

    [wiki](https://github.com/Automattic/node-canvas/wiki/Installation:-Windows)-ஐப் பார்க்கவும்

</TabItem>
<TabItem value="others">

    [wiki](https://github.com/Automattic/node-canvas/wiki)-ஐப் பார்க்கவும்

</TabItem>
</Tabs>