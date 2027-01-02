---
id: security
title: பாதுகாப்பு
description: "பாதுகாப்பு சிறந்த நடைமுறைகளைப் பின்பற்றுவதன் மூலமும், பதிவுகள் மற்றும் அறிக்கைகளில் கடவுச்சொற்கள் மற்றும் விசைகளை மறைப்பதன் மூலமும் முக்கியமான சோதனைத் தரவைப் பாதுகாக்கவும்."
---

WebdriverIO தீர்வுகளை வழங்கும்போது பாதுகாப்பு அம்சத்தைக் கருத்தில் கொள்கிறது. உங்கள் சோதனையை மேலும் பாதுகாப்பாக்க சில வழிகள் கீழே உள்ளன.

## சிறந்த நடைமுறை {#best-practice}

- தெளிவான உரையாக வெளிப்பட்டால் உங்கள் நிறுவனத்திற்குத் தீங்கு விளைவிக்கக்கூடிய முக்கியமான தரவை ஒருபோதும் hardcode செய்யாதீர்கள்.
- விசைகள் மற்றும் கடவுச்சொற்களைப் பாதுகாப்பாகச் சேமிக்கவும், உங்கள் end-to-end சோதனைகளைத் தொடங்கும்போது அவற்றைப் பெறவும் ஒரு பொறிமுறையை (vault போன்றது) பயன்படுத்துங்கள்.
- பதிவுகளிலும் (Logs) கிளவுட் வழங்குநராலும் எந்த முக்கியமான தரவும் வெளிப்படுத்தப்படவில்லை என்பதைச் சரிபார்க்கவும், எடுத்துக்காட்டாக Network Logs-இல் உள்ள அங்கீகார டோக்கன்கள்.

:::info

சோதனைத் தரவாக இருந்தாலும், தவறான கைகளில் சென்றால், தீங்கிழைக்கும் நபர் தகவலைப் பெறவோ அல்லது அந்த வளங்களைத் தீய நோக்கத்துடன் பயன்படுத்தவோ முடியுமா என்று கேட்பது அவசியம்.

:::

## முக்கியமான தரவை மறைத்தல் {#masking-sensitive-data}

உங்கள் சோதனையின்போது முக்கியமான தரவைப் பயன்படுத்தினால், அவை பதிவுகள் போன்றவற்றில் அனைவருக்கும் தெரியாமல் இருப்பதை உறுதி செய்வது அவசியம். மேலும், கிளவுட் வழங்குநரைப் பயன்படுத்தும்போது, தனிப்பட்ட விசைகள் (private keys) பெரும்பாலும் சம்பந்தப்பட்டிருக்கும். இந்தத் தகவல் பதிவுகள், ரிப்போர்ட்டர்கள் மற்றும் பிற தொடர்பு புள்ளிகளிலிருந்து மறைக்கப்பட வேண்டும். அந்த மதிப்புகளை வெளிப்படுத்தாமல் சோதனைகளை இயக்குவதற்கான சில மறைத்தல் தீர்வுகளைப் பின்வருவன வழங்குகின்றன.

### WebDriverIO {#webdriverio}

#### கட்டளைகளின் உரை மதிப்பை மறைத்தல் {#mask-commands-text-value}

`addValue` மற்றும் `setValue` கட்டளைகள் பதிவுகளிலும் ரிப்போர்ட்டர்களிலும் மறைப்பதற்கான boolean mask மதிப்பை ஆதரிக்கின்றன. மேலும், செயல்திறன் கருவிகள் மற்றும் மூன்றாம் தரப்பு கருவிகள் போன்ற பிற கருவிகளும் மறைக்கப்பட்ட பதிப்பையே பெறும், இது பாதுகாப்பை மேம்படுத்துகிறது.

எடுத்துக்காட்டாக, நீங்கள் உண்மையான production பயனரைப் பயன்படுத்தி, மறைக்க விரும்பும் கடவுச்சொல்லை உள்ளிட வேண்டியிருந்தால், பின்வருவதன் மூலம் அது இப்போது சாத்தியமாகும்:

```ts
  async enterPassword(userPassword) {
    const passwordInputElement = $('Password');

    // Get focus
    await passwordInputElement.click();

    await passwordInputElement.setValue(userPassword, { mask: true });
  }
```

மேலே உள்ளது WDIO பதிவுகளிலிருந்து உரை மதிப்பைப் பின்வருமாறு மறைக்கும்:

பதிவுகள் எடுத்துக்காட்டு:
```text
INFO webdriver: DATA { text: "**MASKED**" }
```

Allure ரிப்போர்ட்டர்கள் போன்ற ரிப்போர்ட்டர்களும், BrowserStack-இன் Percy போன்ற மூன்றாம் தரப்பு கருவிகளும் மறைக்கப்பட்ட பதிப்பையே கையாளும்.
சரியான Appium பதிப்புடன் இணைக்கப்படும்போது, Appium பதிவுகளிலும் உங்கள் முக்கியமான தரவு இடம்பெறாது.

:::info

வரம்புகள்:
  - Appium-இல், தகவலை மறைக்கக் கேட்டாலும் கூடுதல் plugins தகவலைக் கசியவிடக்கூடும்.
  - கிளவுட் வழங்குநர்கள் HTTP பதிவுக்காக proxy-ஐப் பயன்படுத்தக்கூடும், இது நடைமுறைப்படுத்தப்பட்ட மறைத்தல் பொறிமுறையைத் தவிர்த்துவிடும்.
  - `getValue` கட்டளை ஆதரிக்கப்படவில்லை. மேலும், அதே element-இல் பயன்படுத்தப்பட்டால், `addValue` அல்லது `setValue` பயன்படுத்தும்போது மறைக்க நினைத்த மதிப்பை அது வெளிப்படுத்தக்கூடும்.

தேவையான குறைந்தபட்ச பதிப்பு:
 - WDIO v9.15.0
 - Appium v3.0.0

:::

#### WDIO பதிவுகளில் மறைத்தல் {#mask-in-wdio-logs}

`maskingPatterns` கட்டமைப்பைப் பயன்படுத்தி, WDIO பதிவுகளிலிருந்து முக்கியமான தகவலை மறைக்கலாம். இருப்பினும், Appium பதிவுகள் இதில் அடங்காது.

எடுத்துக்காட்டாக, நீங்கள் ஒரு கிளவுட் வழங்குநரைப் பயன்படுத்தி info நிலையைப் பயன்படுத்தினால், கீழே காட்டப்பட்டுள்ளபடி பயனரின் விசையை நிச்சயமாக "கசியவிடுவீர்கள்":

```text
INFO @wdio/local-runner: Start worker 0-0 with arg: ./wdio.conf.ts --user=cloud_user --key=myCloudSecretExposedKey --spec myTest.test.ts
```

அதைத் தடுக்க `'--key=([^ ]*)'` என்ற regular expression-ஐ அனுப்பலாம், இப்போது பதிவுகளில் நீங்கள் பார்ப்பது

```text
INFO @wdio/local-runner: Start worker 0-0 with arg: ./wdio.conf.ts --user=cloud_user --key=**MASKED** --spec myTest.test.ts
```

கட்டமைப்பின் `maskingPatterns` புலத்திற்கு regular expression-ஐ வழங்குவதன் மூலம் மேலே உள்ளதை அடையலாம்.
  - பல regular expressions-க்கு, காற்புள்ளியால் பிரிக்கப்பட்ட மதிப்புடன் ஒரே string-ஐப் பயன்படுத்தவும்.
  - masking patterns பற்றிய கூடுதல் விவரங்களுக்கு, [WDIO Logger README-இல் உள்ள Masking Patterns பகுதியைப்](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns) பார்க்கவும்.

```ts
export const config: WebdriverIO.Config = {
    specs: [...],
    capabilities: [{...}],
    services: ['lighthouse'],

    /**
     * test configurations
     */
    logLevel: 'info',
    maskingPatterns: '/--key=([^ ]*)/',
    framework: 'mocha',
    outputDir: __dirname,

    reporters: ['spec'],

    mochaOpts: {
        ui: 'bdd',
        timeout: 60000
    }
}
```

:::info
தேவையான குறைந்தபட்ச பதிப்பு:
 - WDIO v9.15.0
:::

:::warning
கட்டளை வரி வழியாக அனுப்பப்படும் ரகசியங்களுக்கு, wdio.conf.ts கோப்பு செயல்பாட்டுச் சுழற்சியில் பின்னர் parse செய்யப்படுவதால் மறைத்தல் தோல்வியடையக்கூடும். இத்தகைய சந்தர்ப்பங்களில் சூழல் மாறிகளை (environment variables) பயன்படுத்துவது மிகவும் பரிந்துரைக்கப்படுகிறது மற்றும் மிகவும் பாதுகாப்பானது.
:::

#### WDIO Loggers-ஐ முடக்குதல் {#disable-wdio-loggers}

முக்கியமான தரவின் பதிவைத் தடுப்பதற்கான மற்றொரு வழி, பதிவு நிலையைக் குறைப்பது அல்லது அமைதியாக்குவது அல்லது logger-ஐ முடக்குவது ஆகும்.
அதைப் பின்வருமாறு அடையலாம்:

```ts
import logger from '@wdio/logger';

/**
  * ஒரு promise-ஐ *இயக்குவதற்கு முன் WDIO logger-இன் logger நிலையை 'silent' என அமைக்கவும், இது பதிவுகளில் முக்கியமான தகவலை மறைக்க உதவுகிறது.
 */
export const withSilentLogger = async <T>(promise: () => Promise<T>): Promise<T> => {
  const webdriverLogLevel = driver.options.logLevel ?? 'error';

  try {
    logger.setLevel('webdriver', 'silent');
    return await promise();
  } finally {
    logger.setLevel('webdriver', webdriverLogLevel);
  }
};
```

### மூன்றாம் தரப்பு தீர்வுகள் {#thirds-party-solutions}

#### Appium {#appium}
Appium தனது சொந்த மறைத்தல் தீர்வை வழங்குகிறது; [Log filter](https://appium.io/docs/en/latest/guides/log-filters/) பார்க்கவும்
 - அவர்களின் தீர்வைப் பயன்படுத்துவது சிக்கலாக இருக்கலாம். முடிந்தால் ஒரு வழி, உங்கள் string-இல் `@mask@` போன்ற ஒரு டோக்கனை அனுப்பி, அதை regular expression-ஆகப் பயன்படுத்துவது
 - சில Appium பதிப்புகளில், மதிப்புகள் ஒவ்வொரு எழுத்தும் காற்புள்ளியால் பிரிக்கப்பட்டும் பதிவு செய்யப்படுகின்றன, எனவே நாம் கவனமாக இருக்க வேண்டும்.
 - துரதிர்ஷ்டவசமாக, BrowserStack இந்தத் தீர்வை ஆதரிக்கவில்லை, ஆனால் உள்ளூரில் (locally) இது இன்னும் பயனுள்ளதாக இருக்கும்

முன்பு குறிப்பிட்ட `@mask@` எடுத்துக்காட்டைப் பயன்படுத்தி, `appiumMaskLogFilters.json` என்ற பெயரிலான பின்வரும் JSON கோப்பைப் பயன்படுத்தலாம்
```json
[
  {
    "pattern": "@mask@(.*)",
    "flags": "s",
    "replacer": "**MASKED**"
  },
  {
    "pattern": "\\[(\\\"@\\\",\\\"m\\\",\\\"a\\\",\\\"s\\\",\\\"k\\\",\\\"@\\\",\\S+)\\]",
    "flags": "s",
    "replacer": "[*,*,M,A,S,K,E,D,*,*]"
  }
]
```

பின்னர் JSON கோப்பின் பெயரை appium service config-இல் உள்ள `logFilters` புலத்திற்கு அனுப்பவும்:
```ts
import { AppiumServerArguments, AppiumServiceConfig } from '@wdio/appium-service';
import { ServiceEntry } from '@wdio/types/build/Services';

const appium = [
  'appium',
  {
    args: {
      log: './logs/appium.log',
      logFilters: './appiumMaskLogFilters.json',
    } satisfies AppiumServerArguments,
  } satisfies AppiumServiceConfig,
] satisfies ServiceEntry;
```

#### BrowserStack {#browserstack}

BrowserStack-உம் சில தரவை மறைக்க ஓரளவு மறைத்தல் வசதியை வழங்குகிறது; [hide sensitive data](https://www.browserstack.com/docs/automate/selenium/hide-sensitive-data) பார்க்கவும்
 - துரதிர்ஷ்டவசமாக, இந்தத் தீர்வு அனைத்தும்-அல்லது-எதுவுமில்லை என்ற வகையிலானது, எனவே வழங்கப்பட்ட கட்டளைகளின் அனைத்து உரை மதிப்புகளும் மறைக்கப்படும்.