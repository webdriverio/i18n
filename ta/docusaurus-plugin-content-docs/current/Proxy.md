---
id: proxy
title: ப்ராக்ஸி அமைப்பு
description: "உங்கள் சோதனைகளுக்கும் டிரைவருக்கும் இடையில் அல்லது பிரவுசருக்கும் இணையத்திற்கும் இடையில் கோரிக்கைகளை ஒரு ப்ராக்ஸி வழியாக அனுப்பவும்."
---

நீங்கள் இரண்டு வெவ்வேறு வகையான கோரிக்கைகளை ஒரு ப்ராக்ஸி வழியாக அனுப்பலாம்:

- உங்கள் சோதனை ஸ்கிரிப்டுக்கும் பிரவுசர் டிரைவருக்கும் (அல்லது WebDriver endpoint) இடையிலான இணைப்பு
- பிரவுசருக்கும் இணையத்திற்கும் இடையிலான இணைப்பு

## டிரைவருக்கும் சோதனைக்கும் இடையிலான ப்ராக்ஸி {#proxy-between-driver-and-test}

உங்கள் நிறுவனத்தில் அனைத்து வெளிச்செல்லும் கோரிக்கைகளுக்கும் ஒரு கார்ப்பரேட் ப்ராக்ஸி (எ.கா. `http://my.corp.proxy.com:9090` இல்) இருந்தால், அந்த ப்ராக்ஸியைப் பயன்படுத்த WebdriverIO-வை உள்ளமைக்க உங்களுக்கு இரண்டு வழிகள் உள்ளன:

### விருப்பம் 1: சூழல் மாறிகளைப் பயன்படுத்துதல் (பரிந்துரைக்கப்படுகிறது) {#option-1-using-environment-variables-recommended}

WebdriverIO v9.12.0 முதல், நீங்கள் நிலையான ப்ராக்ஸி சூழல் மாறிகளை எளிதாக அமைக்கலாம்:

```bash
export HTTP_PROXY=http://my.corp.proxy.com:9090
export HTTPS_PROXY=http://my.corp.proxy.com:9090
# Optional: bypass proxy for certain hosts
export NO_PROXY=localhost,127.0.0.1,.internal.domain
```

பின்னர் வழக்கம்போல் உங்கள் சோதனைகளை இயக்கவும். ப்ராக்ஸி உள்ளமைவுக்கு WebdriverIO இந்த சூழல் மாறிகளைத் தானாகவே பயன்படுத்தும்.

### விருப்பம் 2: undici-யின் setGlobalDispatcher-ஐப் பயன்படுத்துதல் {#option-2-using-undicis-setglobaldispatcher}

மேம்பட்ட ப்ராக்ஸி உள்ளமைவுகளுக்கு அல்லது நிரல்ரீதியான கட்டுப்பாடு தேவைப்பட்டால், நீங்கள் undici-யின் `setGlobalDispatcher` முறையைப் பயன்படுத்தலாம்:

#### undici-ஐ நிறுவுதல் {#install-undici}

```bash npm2yarn
npm install undici@8 --save-dev
```

v10 முதல், WebdriverIO `undici` 8-ஐப் பயன்படுத்துகிறது. `undici` 6 அல்லது 7.27-க்கு முந்தைய `undici` 7 அமைக்கும் dispatcher-ஐ அது காணாது: அப்போது அதன் கோரிக்கைகள் எந்தப் பிழையும் இல்லாமல் ப்ராக்ஸியைத் தவிர்த்துவிடும்.

#### உங்கள் config கோப்பில் undici setGlobalDispatcher-ஐச் சேர்த்தல் {#add-undici-setglobaldispatcher-to-your-config-file}

உங்கள் config கோப்பின் மேற்பகுதியில் பின்வரும் require கூற்றைச் சேர்க்கவும்.

```js title="wdio.conf.js"
import { setGlobalDispatcher, ProxyAgent } from 'undici';

const dispatcher = new ProxyAgent({ uri: new URL(process.env.https_proxy || 'http://my.corp.proxy.com:9090').toString() });
setGlobalDispatcher(dispatcher);

export const config = {
    // ...
}
```

ப்ராக்ஸியை உள்ளமைப்பது பற்றிய கூடுதல் தகவல்களை [இங்கே](https://github.com/nodejs/undici/blob/main/docs/docs/api/ProxyAgent.md) காணலாம்.

### எந்த முறையை நான் பயன்படுத்த வேண்டும்? {#which-method-should-i-use}

- வெவ்வேறு கருவிகளில் செயல்படும், குறியீட்டு மாற்றங்கள் தேவையில்லாத எளிய, நிலையான அணுகுமுறை உங்களுக்கு வேண்டுமென்றால் **சூழல் மாறிகளைப் பயன்படுத்தவும்**.
- தனிப்பயன் அங்கீகாரம், ஒவ்வொரு சூழலுக்கும் வெவ்வேறு ப்ராக்ஸி உள்ளமைவுகள் போன்ற மேம்பட்ட ப்ராக்ஸி அம்சங்கள் தேவைப்பட்டால், அல்லது ப்ராக்ஸி நடத்தையை நிரல்ரீதியாகக் கட்டுப்படுத்த விரும்பினால் **setGlobalDispatcher-ஐப் பயன்படுத்தவும்**.

இரண்டு முறைகளும் முழுமையாக ஆதரிக்கப்படுகின்றன, மேலும் WebdriverIO சூழல் மாறிகளுக்குத் திரும்புவதற்கு முன் முதலில் ஒரு global dispatcher உள்ளதா எனச் சரிபார்க்கும்.

### Sauce Connect Proxy {#sauce-connect-proxy}

நீங்கள் [Sauce Connect Proxy](https://docs.saucelabs.com/secure-connections/sauce-connect-5)-ஐப் பயன்படுத்தினால், அதை இவ்வாறு தொடங்கவும்:

```sh
sc -u $SAUCE_USERNAME -k $SAUCE_ACCESS_KEY --no-autodetect -p http://my.corp.proxy.com:9090
```

## பிரவுசர் மற்றும் டிரைவர் பதிவிறக்கங்களுக்கான ப்ராக்ஸி {#proxy-for-browser-and-driver-downloads}

தேவையான பிரவுசரும் டிரைவரும் இன்னும் நிறுவப்படாதபோது WebdriverIO அவற்றைப் பதிவிறக்குகிறது.

- **Geckodriver மற்றும் Edgedriver** பதிவிறக்கங்கள் `HTTPS_PROXY`, `HTTP_PROXY` மற்றும் `NO_PROXY`-ஐப் பயன்படுத்துகின்றன. `setGlobalDispatcher` மூலம் அமைக்கப்பட்ட dispatcher இந்த மாறிகளை விட முன்னுரிமை பெறுகிறது.
- **Chrome, Chromium, Firefox மற்றும் Chromedriver** பதிவிறக்கங்கள் பின்வருவனவற்றில் ஏதேனும் ஒன்று உண்மையாக இருக்கும்போது மட்டுமே `HTTPS_PROXY`, `HTTP_PROXY` மற்றும் `NO_PROXY`-ஐப் பயன்படுத்துகின்றன:
  - உங்கள் திட்டத்தில் `proxy-agent` தொகுப்பு நிறுவப்பட்டுள்ளது:

    ```bash
    npm install --save-dev proxy-agent
    ```

  - Node.js அதன் உள்ளமைந்த ப்ராக்ஸி ஆதரவுடன் இயங்குகிறது:

    ```bash
    NODE_USE_ENV_PROXY=1 npx wdio run ./wdio.conf.ts
    ```

  `proxy-agent`-இன் சார்பு மரத்தில் தீர்வு இல்லாத பாதுகாப்பு அறிவிப்புகள் உள்ளதால், WebdriverIO அதை உங்களுக்காக நிறுவுவதில்லை. ஒரு ப்ராக்ஸி மாறி அமைக்கப்பட்டு, இரண்டு விருப்பங்களில் எதுவும் செயலில் இல்லாதபோது, முதல் பதிவிறக்கத்திற்கு முன் WebdriverIO ஒரு எச்சரிக்கையைப் பதிவு செய்கிறது.

## பிரவுசருக்கும் இணையத்திற்கும் இடையிலான ப்ராக்ஸி {#proxy-between-browser-and-internet}

பிரவுசருக்கும் இணையத்திற்கும் இடையிலான இணைப்பை ப்ராக்ஸி வழியாக அனுப்ப, நீங்கள் ஒரு ப்ராக்ஸியை அமைக்கலாம். இது (எடுத்துக்காட்டாக) [BrowserMob Proxy](https://github.com/lightbody/browsermob-proxy) போன்ற கருவிகளைக் கொண்டு நெட்வொர்க் தகவல்கள் மற்றும் பிற தரவுகளைப் பிடிக்கப் பயனுள்ளதாக இருக்கும்.

`proxy` அளவுருக்களை நிலையான capabilities வழியாகப் பின்வருமாறு பயன்படுத்தலாம்:

```js title="wdio.conf.js"
export const config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        // ...
        proxy: {
            proxyType: "manual",
            httpProxy: "corporate.proxy:8080",
            socksUsername: "codeceptjs",
            socksPassword: "secret",
            noProxy: "127.0.0.1,localhost"
        },
        // ...
    }],
    // ...
}
```

மேலும் தகவலுக்கு, [WebDriver விவரக்குறிப்பைப்](https://w3c.github.io/webdriver/#proxy) பார்க்கவும்.