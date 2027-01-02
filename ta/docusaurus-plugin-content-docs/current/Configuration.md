---
id: configuration
title: கட்டமைப்பு
description: "WebDriver, standalone WebdriverIO மற்றும் WDIO testrunner-க்கான அனைத்து கட்டமைப்பு விருப்பங்களையும், அனைத்து testrunner ஹூக்குகள் உட்பட, இங்கே பார்க்கலாம்."
---

[அமைப்பு வகையைப்](/docs/setuptypes) பொறுத்து (எ.கா. raw protocol bindings, standalone தொகுப்பாக WebdriverIO அல்லது WDIO testrunner-ஐப் பயன்படுத்துதல்) சூழலைக் கட்டுப்படுத்த வெவ்வேறு விருப்பங்கள் கிடைக்கின்றன.

## WebDriver விருப்பங்கள் {#webdriver-options}

[`webdriver`](https://www.npmjs.com/package/webdriver) protocol தொகுப்பைப் பயன்படுத்தும்போது பின்வரும் விருப்பங்கள் வரையறுக்கப்படுகின்றன:

### protocol {#protocol}

<Option type="String" default="http">

driver சேவையகத்துடன் தொடர்புகொள்ளும்போது பயன்படுத்த வேண்டிய protocol.

</Option>

### hostname {#hostname}

<Option type="String" default="0.0.0.0">

உங்கள் driver சேவையகத்தின் host.

</Option>

### port {#port}

<Option type="Number" default="undefined">

உங்கள் driver சேவையகம் இயங்கும் port.

</Option>

### path {#path}

<Option type="String" default="/">

driver சேவையக endpoint-க்கான பாதை.

</Option>

### queryParams {#queryparams}

<Option type="Object" default="undefined">

driver சேவையகத்திற்கு அனுப்பப்படும் query அளவுருக்கள்.

</Option>

### user {#user}

<Option type="String" default="undefined">

உங்கள் cloud சேவை பயனர்பெயர் ([Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) அல்லது [TestMu AI](https://www.testmuai.com/) கணக்குகளுக்கு மட்டுமே செயல்படும்). இது அமைக்கப்பட்டால், WebdriverIO உங்களுக்காக இணைப்பு விருப்பங்களைத் தானாக அமைக்கும். நீங்கள் cloud வழங்குநரைப் பயன்படுத்தவில்லை என்றால், வேறு எந்த WebDriver backend-ஐயும் அங்கீகரிக்க இதைப் பயன்படுத்தலாம்.

</Option>

### key {#key}

<Option type="String" default="undefined">

உங்கள் cloud சேவை access key அல்லது secret key ([Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) அல்லது [TestMu AI](https://www.testmuai.com/) கணக்குகளுக்கு மட்டுமே செயல்படும்). இது அமைக்கப்பட்டால், WebdriverIO உங்களுக்காக இணைப்பு விருப்பங்களைத் தானாக அமைக்கும். நீங்கள் cloud வழங்குநரைப் பயன்படுத்தவில்லை என்றால், வேறு எந்த WebDriver backend-ஐயும் அங்கீகரிக்க இதைப் பயன்படுத்தலாம்.

</Option>

### capabilities {#capabilities}

<Option type="Object" default="null">

உங்கள் WebDriver session-இல் இயக்க விரும்பும் capabilities-ஐ வரையறுக்கிறது. மேலும் விவரங்களுக்கு [WebDriver Protocol](https://w3c.github.io/webdriver/#capabilities)-ஐப் பார்க்கவும்.

WebDriver அடிப்படையிலான capabilities-உடன், remote உலாவி அல்லது சாதனத்தை ஆழமாகக் கட்டமைக்க அனுமதிக்கும் உலாவி மற்றும் vendor சார்ந்த விருப்பங்களையும் நீங்கள் பயன்படுத்தலாம். இவை தொடர்புடைய vendor ஆவணங்களில் விவரிக்கப்பட்டுள்ளன, எ.கா.:

- `goog:chromeOptions`: [Google Chrome](https://chromedriver.chromium.org/capabilities#h.p_ID_106)-க்கு
- `moz:firefoxOptions`: [Mozilla Firefox](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html)-க்கு
- `ms:edgeOptions`: [Microsoft Edge](https://docs.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options#using-the-edgeoptions-class)-க்கு
- `sauce:options`: [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#desktop-and-mobile-capabilities-sauce-specific--optional)-க்கு
- `bstack:options`: [BrowserStack](https://www.browserstack.com/automate/capabilities?tag=selenium-4#)-க்கு
- `selenoid:options`: [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)-க்கு

மேலும், Sauce Labs [Automated Test Configurator](https://docs.saucelabs.com/basics/platform-configurator/) ஒரு பயனுள்ள கருவியாகும்; நீங்கள் விரும்பும் capabilities-ஐக் கிளிக் செய்து தேர்ந்தெடுப்பதன் மூலம் இந்த object-ஐ உருவாக்க இது உதவுகிறது.

</Option>
**எடுத்துக்காட்டு:**

```js
{
    browserName: 'chrome', // விருப்பங்கள்: `chrome`, `edge`, `firefox`, `safari`
    browserVersion: '27.0', // உலாவி பதிப்பு
    platformName: 'Windows 10' // OS தளம்
}
```

நீங்கள் மொபைல் சாதனங்களில் web அல்லது native சோதனைகளை இயக்கினால், `capabilities` WebDriver protocol-இலிருந்து வேறுபடும். மேலும் விவரங்களுக்கு [Appium Docs](https://appium.io/docs/en/latest/guides/caps/)-ஐப் பார்க்கவும்.

### logLevel {#loglevel}

<Option type="String" default="info" values="trace | debug | info | warn | error | silent">

logging விரிவின் நிலை.

</Option>

### outputDir {#outputdir}

<Option type="String" default="null">

அனைத்து testrunner log கோப்புகளையும் (reporter logs மற்றும் `wdio` logs உட்பட) சேமிக்கும் கோப்பகம். இது அமைக்கப்படவில்லை என்றால், அனைத்து logs-உம் `stdout`-க்கு stream செய்யப்படும். பெரும்பாலான reporters `stdout`-க்கு log செய்யும்படி உருவாக்கப்பட்டுள்ளதால், அறிக்கையை ஒரு கோப்பில் சேமிப்பது அதிக அர்த்தமுள்ள குறிப்பிட்ட reporters-க்கு மட்டுமே (எடுத்துக்காட்டாக `junit` reporter) இந்த விருப்பத்தைப் பயன்படுத்துமாறு பரிந்துரைக்கப்படுகிறது.

standalone முறையில் இயங்கும்போது, WebdriverIO உருவாக்கும் ஒரே log `wdio` log மட்டுமே.

</Option>

### connectionRetryTimeout {#connectionretrytimeout}

<Option type="Number" default="120000">

driver அல்லது grid-க்கான எந்த WebDriver கோரிக்கைக்குமான timeout.

</Option>

### connectionRetryCount {#connectionretrycount}

<Option type="Number" default="3">

WebDriver சேவையகத்திற்கான கோரிக்கை மறுமுயற்சிகளின் அதிகபட்ச எண்ணிக்கை. நெட்வொர்க் தோல்விகள், மறுமுயற்சி செய்யக்கூடிய HTTP status codes மற்றும் `unknown error` ஆகியவை மறுமுயற்சி செய்யப்படும். `session not created` அல்லது `timeout` போன்ற பெரும்பாலான சரியான வடிவிலான W3C பிழைகள் மறுமுயற்சி செய்யப்படாது.

</Option>

### bidiResponseTimeout {#bidiresponsetimeout}

<Option type="Number" default="180000">

ஒரு WebDriver Bidi கட்டளை உலாவியிடமிருந்து பதிலைப் பெறுவதற்கான timeout (ms-இல்). இயல்புநிலையை விட முடிவடைய நியாயமாக அதிக நேரம் எடுக்கும் கட்டளைகளை, எ.கா. [`execute`](/docs/api/browser/execute), நீங்கள் இயக்கினால் இதை அதிகரிக்கவும்; இல்லையெனில் உலாவி முடிப்பதற்கு முன்பே WebdriverIO காத்திருப்பதைக் கைவிடும்.

`execute` session-இன் `script` timeout-இலும் (இயல்பாக 30 வினாடிகள், [`setTimeout`](/docs/api/browser/setTimeout)-ஐப் பார்க்கவும்) நின்றுவிடும். `bidiResponseTimeout`-ஐ விட நீளமான `script` timeout-க்கு, இரண்டையும் அதிகரிக்கவும்.

</Option>

### bidiConnectTimeout {#bidiconnecttimeout}

<Option type="Number" default="10000">

உலாவி WebDriver Bidi இணைப்பை ஏற்றுக்கொள்வதற்கான timeout (ms-இல்). அதன் பிறகு, session WebDriver Classic உடன் தொடரும், மேலும் [`mock`](/docs/api/browser/mock) போன்ற Bidi-மட்டும் கட்டளைகள் தோல்வியடையும். தொடக்கத்தில் பரபரப்பாக இருக்கும் ஒரு உலாவி, எ.கா. CI runner-இல் ஒரே நேரத்தில் தொடங்கும் பல உலாவிகள், இணைப்பைத் தாமதமாக ஏற்றுக்கொண்டால் இதை அதிகரிக்கவும். இதே timeout, Appium உலாவி session-இல் WebDriver Bidi சேவையகத்தின் சரிபார்ப்பையும் கட்டுப்படுத்துகிறது: சேவையகம் பதில் அளிக்காதபோது, session WebDriver Classic உடன் தொடர்ந்து ஒரு எச்சரிக்கையை log செய்யும்.

இந்த விருப்பம் Node.js-இல் உள்ள sessions-க்குப் பொருந்தும். உலாவியில், எடுத்துக்காட்டாக [browser runner](/docs/runner#browser-runner) உடன், இணைப்பு திறக்கும் வரை அல்லது தோல்வியடையும் வரை காத்திருக்கும்.

</Option>

### agent {#agent}

<Option type="Object" default={`{
    http: new http.Agent({ keepAlive: true }),
    https: new https.Agent({ keepAlive: true })
}`}>

கோரிக்கைகளை அனுப்ப தனிப்பயன்` http`/`https`/`http2` [agent](https://www.npmjs.com/package/got#agent)-ஐப் பயன்படுத்த உங்களை அனுமதிக்கிறது.

</Option>

### headers {#headers}

<Option type="Object" default={`{}`}>

ஒவ்வொரு WebDriver கோரிக்கையிலும் அனுப்ப வேண்டிய தனிப்பயன் `headers`-ஐக் குறிப்பிடவும். உங்கள் Selenium Grid-க்கு Basic Authentification தேவைப்பட்டால், உங்கள் WebDriver கோரிக்கைகளை அங்கீகரிக்க இந்த விருப்பத்தின் மூலம் `Authorization` header-ஐ அனுப்புமாறு பரிந்துரைக்கிறோம், எ.கா.:

```ts wdio.conf.ts
import { Buffer } from 'buffer';
// சூழல் மாறிகளிலிருந்து பயனர்பெயர் மற்றும் கடவுச்சொல்லைப் படிக்கவும்
const username = process.env.SELENIUM_GRID_USERNAME;
const password = process.env.SELENIUM_GRID_PASSWORD;

// பயனர்பெயர் மற்றும் கடவுச்சொல்லை colon பிரிப்பானுடன் இணைக்கவும்
const credentials = `${username}:${password}`;
// Base64 பயன்படுத்தி credentials-ஐ encode செய்யவும்
const encodedCredentials = Buffer.from(credentials).toString('base64');

export const config: WebdriverIO.Config = {
    // ...
    headers: {
        Authorization: `Basic ${encodedCredentials}`
    }
    // ...
}
```

</Option>

### transformRequest {#transformrequest}

<Option type="(RequestOptions) => RequestOptions" default="none">

WebDriver கோரிக்கை அனுப்பப்படுவதற்கு முன் [HTTP request options](https://github.com/sindresorhus/got#options)-ஐ இடைமறிக்கும் function

</Option>

### transformResponse {#transformresponse}

<Option type="(Response, RequestOptions) => Response" default="none">

WebDriver பதில் வந்த பிறகு HTTP response objects-ஐ இடைமறிக்கும் function. இந்த function-க்கு அசல் response object முதல் argument ஆகவும், தொடர்புடைய `RequestOptions` இரண்டாவது argument ஆகவும் அனுப்பப்படும்.

</Option>

### strictSSL {#strictssl}

<Option type="Boolean" default="true">

SSL சான்றிதழ் செல்லுபடியானதாக இருக்க வேண்டியதில்லையா என்பது.

</Option>

### enableDirectConnect {#enabledirectconnect}

<Option type="Boolean" default="true">

[Appium direct connection அம்சத்தை](https://appiumpro.com/editions/86-connecting-directly-to-appium-hosts-in-distributed-environments) இயக்க வேண்டுமா என்பது.
flag இயக்கப்பட்டிருக்கும்போது பதிலில் சரியான keys இல்லையென்றால் இது எதுவும் செய்யாது.

</Option>

### cacheDir {#cachedir}

<Option type="String" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

cache கோப்பகத்தின் root-க்கான பாதை. session-ஐத் தொடங்க முயற்சிக்கும்போது பதிவிறக்கப்படும் அனைத்து drivers-ஐயும் சேமிக்க இந்தக் கோப்பகம் பயன்படுத்தப்படுகிறது.

</Option>

### maskingPatterns {#maskingpatterns}

<Option type="String" default="undefined">

மிகவும் பாதுகாப்பான logging-க்கு, `maskingPatterns` மூலம் அமைக்கப்படும் regular expressions log-இலிருந்து முக்கியமான தகவல்களை மறைக்கலாம்.
 - string வடிவம் என்பது flags உடன் அல்லது இல்லாமல் (எ.கா. `/.../i`) ஒரு regular expression ஆகும், பல regular expressions-க்கு comma-வால் பிரிக்கப்பட வேண்டும்.
 - masking patterns பற்றிய மேலும் விவரங்களுக்கு, [WDIO Logger README-இல் உள்ள Masking Patterns பகுதியைப்](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns) பார்க்கவும்.

</Option>
**எடுத்துக்காட்டு:**

```js
{
    maskingPatterns: '/--key=([^ ]*)/i,/RESULT (.*)/'
}
```

## WebdriverIO {#webdriverio}

பின்வரும் விருப்பங்களை (மேலே பட்டியலிடப்பட்டவை உட்பட) standalone-இல் WebdriverIO உடன் பயன்படுத்தலாம்:

### automationProtocol {#automationprotocol}

<Option type="String" default="webdriver">

உங்கள் உலாவி automation-க்குப் பயன்படுத்த விரும்பும் protocol-ஐ வரையறுக்கவும். தற்போது [`webdriver`](https://www.npmjs.com/package/webdriver) மட்டுமே ஆதரிக்கப்படுகிறது, ஏனெனில் இதுவே WebdriverIO பயன்படுத்தும் முக்கிய உலாவி automation தொழில்நுட்பம்.

வேறொரு automation தொழில்நுட்பத்தைப் பயன்படுத்தி உலாவியை automate செய்ய விரும்பினால், பின்வரும் interface-ஐப் பின்பற்றும் ஒரு module-க்குத் தீர்வாகும் பாதைக்கு இந்தப் பண்பை அமைக்கவும்:

```ts
import type { Capabilities } from '@wdio/types';
import type { Client, AttachOptions } from 'webdriver';

export default class YourAutomationLibrary {
    /**
     * ஒரு automation session-ஐத் தொடங்கி, தொடர்புடைய automation கட்டளைகளுடன் ஒரு WebdriverIO [monad](https://github.com/webdriverio/webdriverio/blob/940cd30939864bdbdacb2e94ee6e8ada9b1cc74c/packages/wdio-utils/src/monad.ts)-ஐத்
     * திருப்பி அனுப்பவும். குறிப்பு implementation-ஆக [webdriver](https://www.npmjs.com/package/webdriver) தொகுப்பைப்
     * பார்க்கவும்
     *
     * @param {Capabilities.RemoteConfig} options WebdriverIO விருப்பங்கள்
     * @param {Function} hook function-இலிருந்து வெளியிடப்படுவதற்கு முன் client-ஐ மாற்ற அனுமதிக்கிறது
     * @param {PropertyDescriptorMap} userPrototype பயனர் தனிப்பயன் protocol கட்டளைகளைச் சேர்க்க அனுமதிக்கிறது
     * @param {Function} customCommandWrapper கட்டளை செயல்பாட்டை மாற்ற அனுமதிக்கிறது
     * @returns WebdriverIO உடன் இணக்கமான client instance
     */
    static newSession(
        options: Capabilities.RemoteConfig,
        modifier?: (...args: any[]) => any,
        userPrototype?: PropertyDescriptorMap,
        customCommandWrapper?: (...args: any[]) => any
    ): Promise<Client>;

    /**
     * ஏற்கனவே உள்ள sessions-உடன் இணைய பயனரை அனுமதிக்கிறது
     * @optional
     */
    static attachToSession(
        options?: AttachOptions,
        modifier?: (...args: any[]) => any, userPrototype?: {},
        commandWrapper?: (...args: any[]) => any
    ): Client;

    /**
     * புதிய session-க்கான instance session id மற்றும் உலாவி capabilities-ஐ
     * அனுப்பப்பட்ட browser object-இல் நேரடியாக மாற்றுகிறது
     *
     * @optional
     * @param   {object} instance  புதிய உலாவி session-இலிருந்து நாம் பெறும் object.
     * @returns {string}           உலாவியின் புதிய session id
     */
    static reloadSession(
        instance: Client,
        newCapabilities?: WebdriverIO.Capabilitie
    ): Promise<string>;
}
```

</Option>

### baseUrl {#baseurl}

<Option type="String" default="null">

ஒரு base URL-ஐ அமைப்பதன் மூலம் `url` கட்டளை அழைப்புகளைச் சுருக்கவும்.
- உங்கள் `url` அளவுரு `/` உடன் தொடங்கினால், `baseUrl` முன்னால் சேர்க்கப்படும் (`baseUrl` பாதை இருந்தால் அதைத் தவிர).
- உங்கள் `url` அளவுரு scheme அல்லது `/` இல்லாமல் தொடங்கினால் (`some/path` போல), முழு `baseUrl` நேரடியாக முன்னால் சேர்க்கப்படும்.

</Option>

### waitforTimeout {#waitfortimeout}

<Option type="Number" default="5000">

அனைத்து `waitFor*` கட்டளைகளுக்குமான இயல்புநிலை timeout. (விருப்பப் பெயரில் சிறிய எழுத்து `f` என்பதைக் கவனிக்கவும்.) இந்த timeout `waitFor*` உடன் தொடங்கும் கட்டளைகளையும் அவற்றின் இயல்புநிலை காத்திருப்பு நேரத்தையும் __மட்டுமே__ பாதிக்கிறது.

ஒரு _சோதனைக்கான_ timeout-ஐ அதிகரிக்க, framework ஆவணங்களைப் பார்க்கவும்.

</Option>

### waitforInterval {#waitforinterval}

<Option type="Number" default="100">

எதிர்பார்க்கப்படும் நிலை (எ.கா., தெரிவுநிலை) மாறியுள்ளதா என்பதைச் சரிபார்க்க அனைத்து `waitFor*` கட்டளைகளுக்குமான இயல்புநிலை இடைவெளி.

</Option>

### strictSelectors {#strictselectors}

<Option type="Boolean" default="true">

கொடுக்கப்பட்ட selector ஒன்றுக்கு மேற்பட்ட elements-க்குத் தீர்வாகும்போது, முதல் பொருத்தத்தை அமைதியாகப் பயன்படுத்துவதற்குப் பதிலாக [`$`](/docs/api/browser/$) கட்டளை `StrictSelectorError`-ஐ throw செய்யும்படி செய்கிறது. `$$` பாதிக்கப்படாது.

இரண்டாவது argument-ஆக `{ strict: false }`-ஐ அனுப்புவதன் மூலம் ஒரு தனி query-க்கு இதிலிருந்து விலகலாம், எ.கா. `$('button', { strict: false })`.

விவரங்களுக்கு [Selectors](/docs/selectors#strict-mode) வழிகாட்டியைப் பார்க்கவும்.

</Option>

### maxSpyCollectedBodySize {#maxspycollectedbodysize}

<Option type="Number" default="10485760 (10MB)">

[`mock`](/docs/api/browser/mock) கட்டளையைப் பயன்படுத்தும்போது திருப்பி அனுப்பக்கூடிய response body-இன் அதிகபட்ச அளவு (bytes-இல்). spy செய்யப்பட்ட payload-இன் தரவுச் சேகரிப்பை முடக்க `0`-ஐப் பயன்படுத்தவும்.

</Option>

### region {#region}

<Option type="String" default="us" values="us | eu | us-west-1 | eu-central-1 | us-east-4 | asia-south-2 | staging">

Sauce Labs-இல் இயக்கினால், வெவ்வேறு தரவு மையங்களுக்கு இடையே சோதனைகளை இயக்கத் தேர்வு செய்யலாம்.
குறுகிய region handles `us` (இயல்புநிலை, `us-west-1`-க்கு map ஆகும்) அல்லது `eu` (`eu-central-1`-க்கு map ஆகும்) அல்லது முழு region பெயர்களை நேரடியாகப் பயன்படுத்தவும்.

__குறிப்பு:__ உங்கள் Sauce Labs கணக்குடன் இணைக்கப்பட்ட `user` மற்றும் `key` விருப்பங்களை வழங்கினால் மட்டுமே இது விளைவை ஏற்படுத்தும்.

</Option>
*(vm மற்றும் அல்லது em/simulators-க்கு மட்டும்; உண்மையான சாதனங்களை மட்டுமே host செய்யும் `us-east-4` மற்றும் `asia-south-2` தவிர)*

## Testrunner விருப்பங்கள் {#testrunner-options}

பின்வரும் விருப்பங்கள் (மேலே பட்டியலிடப்பட்டவை உட்பட) WDIO testrunner உடன் WebdriverIO-ஐ இயக்குவதற்கு மட்டுமே வரையறுக்கப்பட்டுள்ளன:

### specs {#specs}

<Option type="(String | String[])[]" default="[]">

சோதனை இயக்கத்திற்கான specs-ஐ வரையறுக்கவும். பல கோப்புகளை ஒரே நேரத்தில் பொருத்த glob pattern-ஐக் குறிப்பிடலாம், அல்லது ஒரு glob அல்லது பாதைகளின் தொகுப்பை ஒரே worker process-இல் இயக்க அவற்றை ஒரு array-க்குள் வைக்கலாம். அனைத்து பாதைகளும் config கோப்புப் பாதையிலிருந்து சார்பானவையாகக் கருதப்படும்.

</Option>

### exclude {#exclude}

<Option type="String[]" default="[]">

சோதனை இயக்கத்திலிருந்து specs-ஐ விலக்கவும். அனைத்து பாதைகளும் config கோப்புப் பாதையிலிருந்து சார்பானவையாகக் கருதப்படும்.

</Option>

### suites {#suites}

<Option type="Object" default={`{}`}>

பல்வேறு suites-ஐ விவரிக்கும் ஒரு object; அவற்றை `wdio` CLI-இல் `--suite` விருப்பத்துடன் குறிப்பிடலாம்.

</Option>

### capabilities {#capabilities-1}

<Option type="Object|Object[]" default={`[{ 'wdio:maxInstances': 5, browserName: 'firefox' }]`}>

மேலே விவரிக்கப்பட்ட `capabilities` பகுதியைப் போன்றதே, ஆனால் [multi-remote](/docs/multiremote) object-ஐயோ அல்லது இணையான இயக்கத்திற்காக ஒரு array-இல் பல WebDriver sessions-ஐயோ குறிப்பிடும் வசதியுடன்.

[மேலே](/docs/configuration#capabilities) வரையறுக்கப்பட்ட அதே vendor மற்றும் உலாவி சார்ந்த capabilities-ஐப் பயன்படுத்தலாம்.

</Option>

### maxInstances {#maxinstances}

<Option type="Number" default="100">

இணையாக இயங்கும் மொத்த workers-இன் அதிகபட்ச எண்ணிக்கை.

__குறிப்பு:__ Sauce Labs-இன் இயந்திரங்கள் போன்ற சில வெளிப்புற vendors-இல் சோதனைகள் செய்யப்படும்போது இது `100` அளவுக்கு அதிகமான எண்ணாக இருக்கலாம். அங்கு, சோதனைகள் ஒரே இயந்திரத்தில் அல்ல, பல VMs-இல் சோதிக்கப்படுகின்றன. சோதனைகள் உள்ளூர் development இயந்திரத்தில் இயக்கப்பட வேண்டுமெனில், `3`, `4` அல்லது `5` போன்ற நியாயமான எண்ணைப் பயன்படுத்தவும். அடிப்படையில், இது ஒரே நேரத்தில் தொடங்கப்பட்டு உங்கள் சோதனைகளை இயக்கும் உலாவிகளின் எண்ணிக்கையாகும், எனவே இது உங்கள் இயந்திரத்தில் எவ்வளவு RAM உள்ளது, மற்றும் உங்கள் இயந்திரத்தில் வேறு எத்தனை apps இயங்குகின்றன என்பதைப் பொறுத்தது.

`wdio:maxInstances` capability-ஐப் பயன்படுத்தி உங்கள் capability objects-க்குள்ளும் `maxInstances`-ஐப் பயன்படுத்தலாம். இது அந்தக் குறிப்பிட்ட capability-க்கான இணையான sessions-இன் எண்ணிக்கையைக் கட்டுப்படுத்தும்.

</Option>

### maxInstancesPerCapability {#maxinstancespercapability}

<Option type="Number" default="100">

ஒவ்வொரு capability-க்கும் இணையாக இயங்கும் மொத்த workers-இன் அதிகபட்ச எண்ணிக்கை.

</Option>

### injectGlobals {#injectglobals}

<Option type="Boolean" default="true">

WebdriverIO-இன் globals-ஐ (எ.கா. `browser`, `$` மற்றும் `$$`) global சூழலில் சேர்க்கிறது.
நீங்கள் `false` என அமைத்தால், `@wdio/globals`-இலிருந்து import செய்ய வேண்டும், எ.கா.:

```ts
import { browser, $, $$, expect } from '@wdio/globals'
```

குறிப்பு: சோதனை framework சார்ந்த globals-இன் injection-ஐ WebdriverIO கையாளாது.

</Option>

### bail {#bail}

<Option type="Number" default="0 (don't bail; run all tests)">

குறிப்பிட்ட எண்ணிக்கையிலான சோதனைத் தோல்விகளுக்குப் பிறகு உங்கள் சோதனை இயக்கம் நிற்க வேண்டுமெனில், `bail`-ஐப் பயன்படுத்தவும்.
(இதன் இயல்புநிலை `0`, இது எதுவாக இருந்தாலும் அனைத்து சோதனைகளையும் இயக்கும்.) **குறிப்பு:** இந்தச் சூழலில் ஒரு சோதனை என்பது ஒரு spec கோப்பிலுள்ள அனைத்து சோதனைகள் (Mocha அல்லது Jasmine பயன்படுத்தும்போது) அல்லது ஒரு feature கோப்பிலுள்ள அனைத்து steps (Cucumber பயன்படுத்தும்போது) ஆகும். ஒரு சோதனைக் கோப்பின் சோதனைகளுக்குள் bail நடத்தையைக் கட்டுப்படுத்த விரும்பினால், கிடைக்கும் [framework](frameworks) விருப்பங்களைப் பார்க்கவும்.

</Option>

### globalTimeout {#globaltimeout}

<Option type="Number" default="0 (no limit)">

சோதனை இயக்கம் எடுக்கக்கூடிய அதிகபட்ச நேரம் (மில்லிவினாடிகளில்). முதல் spec கோப்பு தொடங்கும் தருணத்திலிருந்து நேரம் கணக்கிடப்படும், எனவே `onPrepare` மற்றும் driver அமைப்பு இதில் கணக்கில் கொள்ளப்படாது.

நேரம் முடிந்ததும், WebdriverIO மேலும் எந்த spec கோப்புகளையும் தொடங்காது, இயங்கிக்கொண்டிருப்பவற்றின் WebDriver sessions-ஐ முடிக்கும், அவற்றின் workers-ஐ நிறுத்தும், `onComplete` ஹூக்குகளை இயக்கும், மற்றும் code `1` உடன் வெளியேறும். நிறுத்தப்பட்ட spec கோப்புகள் தோல்வியடைந்தவையாக அறிவிக்கப்படும், அவை மறுமுயற்சி செய்யப்படாது. உங்கள் CI job-இன் timeout-ஐ விட சில நிமிடங்கள் குறைவாக இதை அமைக்கவும், அதனால் `onComplete`-இல் தங்கள் அறிக்கையை உருவாக்கும் reporters, எ.கா. Allure reporter, CI job கொல்லப்படுவதற்கு முன் அதை எழுத முடியும். watch முறையில் இது புறக்கணிக்கப்படும்.

நிறுத்தப்படும் ஒரு worker தனது ஹூக்குகள் மற்றும் reporters-ஐ முடிக்க 5 வினாடிகள் பெறும். உலாவிக்காகக் காத்திருக்கும் ஒரு spec கோப்பு அதன் அடுத்த கட்டளையில் தோல்வியடைந்து அந்தத் தோல்வியை அறிவிக்கும். உலாவிக்காகக் காத்திருக்காத ஒரு spec கோப்பு, எ.கா. நீண்ட `browser.pause()`-இன் போது, `Ctrl+C` போலவே குறுக்கிடப்படும், மேலும் அதன் reporters அதற்கான அறிக்கையை எழுதாமல் இருக்கலாம். இயக்கத்தை நிறுத்த 15 வினாடிகள் வரை ஆகலாம், எனவே அதற்கும் இடம் விடவும்.

spec கோப்புகளைத் தானே இயக்கும் framework, எ.கா. `vitest`, உடன், நேரம் முடிந்ததும் WebdriverIO அந்த framework-இன் இயக்கத்தை ரத்து செய்யும். முடிவடையாத சோதனைகள் தோல்வியடைந்தவையாக அறிவிக்கப்படாது, ஆனால் இயக்கம் இன்னும் code `1` உடன் வெளியேறும்.

```ts
export const config: WebdriverIO.Config = {
    // ...
    // CI job 60 நிமிடங்களுக்குப் பிறகு கொல்லப்படும், அறிக்கையிடலுக்கு 5 நிமிடங்கள் விடவும்
    globalTimeout: 55 * 60 * 1000,
}
```

இதை command line-இலும் அனுப்பலாம்: `npx wdio run wdio.conf.ts --globalTimeout 3300000`.

</Option>

### specFileRetries {#specfileretries}

<Option type="Number" default="0">

ஒரு முழு specfile ஒட்டுமொத்தமாகத் தோல்வியடையும்போது அதை மறுமுயற்சி செய்ய வேண்டிய எண்ணிக்கை.

</Option>

### specFileRetriesDelay {#specfileretriesdelay}

<Option type="Number" default="0">

spec கோப்பு மறுமுயற்சிகளுக்கு இடையேயான தாமதம் (வினாடிகளில்)

</Option>

### specFileRetriesDeferred {#specfileretriesdeferred}

<Option type="Boolean" default="true">

மறுமுயற்சி செய்யப்படும் spec கோப்புகள் உடனடியாக மறுமுயற்சி செய்யப்பட வேண்டுமா அல்லது வரிசையின் இறுதிக்குத் தள்ளிவைக்கப்பட வேண்டுமா என்பது.

</Option>

### groupLogsByTestSpec {#grouplogsbytestspec}

<Option type="Boolean" default="false">

log வெளியீட்டுக் காட்சியைத் தேர்வு செய்யவும்.

`false` என அமைக்கப்பட்டால், வெவ்வேறு சோதனைக் கோப்புகளின் logs நிகழ்நேரத்தில் அச்சிடப்படும். இணையாக இயங்கும்போது இது வெவ்வேறு கோப்புகளின் log வெளியீடுகள் கலப்பதற்கு வழிவகுக்கலாம் என்பதைக் கவனிக்கவும்.

`true` என அமைக்கப்பட்டால், log வெளியீடுகள் Test Spec வாரியாகக் குழுவாக்கப்பட்டு, Test Spec முடிந்த பிறகு மட்டுமே அச்சிடப்படும்.

இயல்பாக, இது `false` என அமைக்கப்பட்டுள்ளதால் logs நிகழ்நேரத்தில் அச்சிடப்படும்.

</Option>

### autoAssertOnTestEnd {#autoassertontestend}

<Option type="Boolean" default="true">

ஒவ்வொரு சோதனையின் முடிவிலும் WebdriverIO அனைத்து soft assertions-ஐயும் தானாக assert செய்ய வேண்டுமா என்பதைக் கட்டுப்படுத்துகிறது. `true` என அமைக்கப்பட்டால், சேர்ந்த soft assertions தானாகச் சரிபார்க்கப்படும், ஏதேனும் assertions தோல்வியடைந்தால் சோதனை தோல்வியடையும். `false` என அமைக்கப்பட்டால், soft assertions-ஐச் சரிபார்க்க நீங்கள் `expect.assertSoftFailures()`-ஐ அழைக்க வேண்டும்.

</Option>

### services {#services}

<Option type="String[]|Object[]" default="[]">

நீங்கள் கவனிக்க விரும்பாத ஒரு குறிப்பிட்ட வேலையை services ஏற்றுக்கொள்கின்றன. அவை கிட்டத்தட்ட எந்த முயற்சியும் இல்லாமல் உங்கள் சோதனை அமைப்பை மேம்படுத்துகின்றன.

</Option>

### snapshots {#snapshots}

<Option type="(String | [String, Object] | Object)[]" default="[]">

element selectors-ஐ உருவாக்க `wdio session` பயன்படுத்தும் selector providers. test runner இந்த விருப்பத்தைப் படிக்காது. Provider candidates உள்ளமைந்தவற்றுக்கு முன் தரவரிசைப்படுத்தப்படும். ஒரு entry பின்வருவனவற்றில் ஒன்றாக இருக்கும்:

- config கோப்பிலிருந்து சார்பான ஒரு கோப்புப் பாதை, எ.கா. `'./selectors/e2e.mjs'`;
- ஒரு தொகுப்புப் பெயர், இது `<package>/selector-provider`-ஐ ஏற்றும், அல்லது அத்தகைய export இல்லாதபோது தொகுப்பின் default export-ஐ ஏற்றும். `'e2e-tools'` போன்ற எளிய பெயர் முதலில் `@wdio/e2e-tools-service/selector-provider` மற்றும் `wdio-e2e-tools-service/selector-provider`-ஐ முயற்சிக்கும்;
- ஒரு `[path, options]` tuple, எ.கா. `['./selectors/e2e.mjs', { attribute: 'data-e2e' }]`. function ஆக இருக்கும் default export, options உடன் அழைக்கப்பட்டு ஒரு provider அல்லது providers-இன் array-ஐத் திருப்பி அனுப்பும்;
- ஒரு inline provider object, `{ name, attributes?, candidates?, locator? }`.

[`services`](#services)-உம் `<package>/selector-provider` export-க்காகச் சரிபார்க்கப்படும், அது இல்லாதபோது தவிர்க்கப்படும்.

`candidates` மற்றும் `locator` பக்கத்தில் இயங்குவதால், அவை சுயமாக முழுமையானவையாக இருக்க வேண்டும்: வெளிப்புற மாறிகள் மீது closures இருக்கக்கூடாது, imports இருக்கக்கூடாது. session திறக்கும்போது generator methods மற்றும் computed பெயர்களுடன் கூடிய methods நிராகரிக்கப்படும். ஒரு `candidates` function ஒரு promise-ஐத் திருப்பி அனுப்பலாம்; 2 வினாடிகளுக்கு மேல் எடுக்கும் ஒன்று எந்த candidates-ஐயும் வழங்காது.

ஒரு `name:arg` selector, `custom$` வழியாக provider-இன் `locator` மூலம் தீர்வாகும், எனவே `locator` உள்ள provider மட்டுமே அந்த வடிவத்தை ஏற்றுக்கொள்ளும். ஒரு `candidates` function திருப்பி அனுப்பும் மற்ற ஒவ்வொரு selector-உம் சரியாக ஒரே ஒரு element-உடன் பொருந்தும் CSS ஆக இருக்க வேண்டும்; பக்கம் அதை `querySelectorAll` மூலம் சரிபார்க்கிறது, எனவே `aria/Save` அல்லது XPath போன்ற WebdriverIO selectors கைவிடப்படும். அவற்றுக்குப் பதிலாக `name:arg` மற்றும் ஒரு `locator` மூலம் அவற்றைத் திருப்பி அனுப்பவும். Provider பெயர்கள் `snapshots`, `services` மற்றும் `--selector-provider` முழுவதும் தனித்துவமானவையாக இருக்க வேண்டும்.

```js
snapshots: [
    'e2e-tools',
    ['./selectors/ui5.mjs', { attribute: 'data-ui5' }],
    { name: 'e2e', attributes: ['data-e2e'] }
]
```

</Option>

### framework {#framework}

<Option type="String" default="mocha" values="mocha | jasmine | cucumber | vitest">

WDIO testrunner பயன்படுத்த வேண்டிய சோதனை framework-ஐ வரையறுக்கிறது.

</Option>

### mochaOpts, jasmineOpts and cucumberOpts {#mochaopts-jasmineopts-and-cucumberopts}

<Option type="Object" default={`{ timeout: 10000 }`}>

குறிப்பிட்ட framework தொடர்பான விருப்பங்கள். எந்த விருப்பங்கள் கிடைக்கின்றன என்பதற்கு framework adapter ஆவணங்களைப் பார்க்கவும். இதைப் பற்றி மேலும் [Frameworks](frameworks)-இல் படிக்கவும். Vitest உடன், key [`vitestOpts`](./VitestFramework.md#configuration) ஆகும்.

</Option>

### cucumberFeaturesWithLineNumbers {#cucumberfeatureswithlinenumbers}

<Option type="String[]" default="[]">

வரி எண்களுடன் கூடிய cucumber features-இன் பட்டியல் ([cucumber framework-ஐப் பயன்படுத்தும்போது](./Frameworks.md#using-cucumber)).

</Option>

### reporters {#reporters}

<Option type="String[]|Object[]" default="[]">

பயன்படுத்த வேண்டிய reporters-இன் பட்டியல். ஒரு reporter ஒரு string ஆகவோ, அல்லது
`['reporterName', { /* reporter options */}]` என்ற array ஆகவோ இருக்கலாம்; இதில் முதல் element reporter பெயருடன் கூடிய string, இரண்டாவது element reporter விருப்பங்களுடன் கூடிய object.

</Option>
எடுத்துக்காட்டு:

```js
reporters: [
    'dot',
    'spec'
    ['junit', {
        outputDir: `${__dirname}/reports`,
        otherOption: 'foobar'
    }]
]
```

### reporterSyncInterval {#reportersyncinterval}

<Option type="Number" default="100 (ms)">

reporters தங்கள் logs-ஐ asynchronous-ஆக அறிவித்தால் (எ.கா. logs மூன்றாம் தரப்பு vendor-க்கு stream செய்யப்பட்டால்), அவை ஒத்திசைக்கப்பட்டுள்ளனவா என்பதை எந்த இடைவெளியில் சரிபார்க்க வேண்டும் என்பதைத் தீர்மானிக்கிறது.

</Option>

### reporterSyncTimeout {#reportersynctimeout}

<Option type="Number" default="5000 (ms)">

testrunner பிழையை throw செய்வதற்கு முன், reporters தங்கள் அனைத்து logs-ஐயும் பதிவேற்றி முடிக்க வேண்டிய அதிகபட்ச நேரத்தைத் தீர்மானிக்கிறது.

</Option>

### execArgv {#execargv}

<Option type="String[]" default="null">

child processes-ஐத் தொடங்கும்போது குறிப்பிட வேண்டிய Node arguments.

</Option>

### cpuProf {#cpuprof}

<Option type="Boolean" default="false">

worker process-க்கு CPU profiling-ஐ இயக்கவும். worker process வெளியேறும்போது profile தானாக உருவாக்கப்படும்.

</Option>

### heapProf {#heapprof}

<Option type="Boolean" default="false">

worker process-க்கு Heap profiling-ஐ இயக்கவும். worker process வெளியேறும்போது snapshot தானாக உருவாக்கப்படும் (sampling heap profiler-ஐப் பயன்படுத்துகிறது).

</Option>

### profileOutputDir {#profileoutputdir}

<Option type="String" default="./profiles">

CPU profiles (`.cpuprofile`) மற்றும் Heap profiles (`.heapprofile`) சேமிக்கப்படும் கோப்பகம்.

</Option>

### filesToWatch {#filestowatch}

<Option type="String[]" default="[]">

`--watch` flag உடன் இயக்கும்போது, கூடுதலாக மற்ற கோப்புகளையும், எ.கா. application கோப்புகள், கண்காணிக்கும்படி testrunner-க்குச் சொல்லும் glob ஆதரவுள்ள string patterns-இன் பட்டியல். இயல்பாக testrunner ஏற்கனவே அனைத்து spec கோப்புகளையும் கண்காணிக்கிறது.

</Option>

### updateSnapshots {#updatesnapshots}

<Option type="'new' | 'all' | 'none'" default="'none' when the CI environment variable is nonempty, otherwise 'new'">

inline snapshots உட்பட, காணாமல் போன அல்லது மாறிய snapshots-ஐ assertions எவ்வாறு கையாள வேண்டும் என்பதை இந்த விருப்பம் கட்டுப்படுத்துகிறது.

- `'new'` காணாமல் போன snapshots-ஐச் சேர்க்கிறது. ஏற்கனவே உள்ள snapshot-உடன் பொருந்தாமை assertion-ஐத் தோல்வியடையச் செய்யும்.
- `'all'` காணாமல் போன snapshots-ஐச் சேர்த்து, பொருந்தாமைகளைப் புதுப்பிக்கிறது.
- `'none'` snapshots-ஐ மாற்றாமல் விடுகிறது. காணாமல் போன அல்லது பொருந்தாத snapshot assertion-ஐத் தோல்வியடையச் செய்யும்.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    updateSnapshots: 'none'
}
```

snapshots-ஐ வேண்டுமென்றே புதுப்பிக்க, `wdio run wdio.conf.ts --updateSnapshots all` (அல்லது `-s all`)-ஐ இயக்கவும். மதிப்பு இல்லாமல் `-s`-ஐ அனுப்பினால் `'all'` தேர்ந்தெடுக்கப்படும்.

</Option>

### resolveSnapshotPath {#resolvesnapshotpath}

<Option type="(testPath: string, snapExtension: string) => string" default="stores snapshot files in __snapshots__ directory next to test file">

இயல்புநிலை snapshot பாதையை மேலெழுதுகிறது. எடுத்துக்காட்டாக, சோதனைக் கோப்புகளுக்கு அருகில் snapshots-ஐச் சேமிக்க.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    resolveSnapshotPath: (testPath, snapExtension) => testPath + snapExtension,
}
```

</Option>

### tsConfigPath {#tsconfigpath}

<Option type="String" default="null">

TypeScript கோப்புகளை compile செய்ய WDIO `tsx`-ஐப் பயன்படுத்துகிறது. உங்கள் TSConfig தற்போதைய working directory-இலிருந்து தானாகக் கண்டறியப்படும், ஆனால் இங்கே அல்லது TSX_TSCONFIG_PATH சூழல் மாறியை அமைப்பதன் மூலம் தனிப்பயன் பாதையைக் குறிப்பிடலாம்.

`tsx` ஆவணங்களைப் பார்க்கவும்: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path

</Option>

### displayServerEnabled {#displayserverenabled}

<Option type="Boolean" default="true">

Linux-இல் `DISPLAY` அல்லது `WAYLAND_DISPLAY` எதுவும் அமைக்கப்படாதபோது இயக்கத்திற்காக ஒரு virtual display-ஐத் தொடங்கவும். headless-ஆக அல்லது cloud சேவை அல்லது remote grid-இல் மட்டுமே இயக்கும்போது `false` என அமைக்கவும். display server தொடங்குகிறதா என்பதை மட்டுமே இது கட்டுப்படுத்துகிறது: `WAYLAND_DISPLAY` மட்டும் அமைக்கப்பட்டிருந்தால், testrunner இயக்கத்திற்காக `XDG_SESSION_TYPE`, `GDK_BACKEND` மற்றும் `ELECTRON_OZONE_PLATFORM_HINT`-ஐ இன்னும் `wayland` என அமைக்கும். [Headless & Display Servers](/docs/headless-and-display-servers)-ஐப் பார்க்கவும்.

</Option>

### displayServer {#displayserver}

<Option type="String" default="auto" values="auto | wayland | xvfb">

எந்த display server-ஐத் தொடங்க வேண்டும். `auto` Weston-ஐ முயற்சிக்கும், Weston இல்லாதபோது அல்லது தொடங்கத் தவறினால் Xvfb-க்கு மாறும். `wayland` மற்றும் `xvfb` அந்த server-ஐ மட்டுமே முயற்சிக்கும்.

</Option>

### displayServerAutoInstall {#displayserverautoinstall}

<Option type="Boolean" default="false">

நிறுவப்பட்ட எதுவும் தொடங்காதபோது, காணாமல் போன display server-ஐ system package manager மூலம் நிறுவவும்.

</Option>

### displayServerAutoInstallMode {#displayserverautoinstallmode}

<Option type="String" default="sudo" values="root | sudo">

உள்ளமைந்த நிறுவல் எவ்வாறு இயங்கும்: `root` root-ஆக இயங்கும்போது மட்டுமே நிறுவும், `sudo` root அல்லாதபோது non-interactive `sudo -n`-ஐப் பயன்படுத்தும், அல்லது `sudo` நிறுவப்படவில்லை என்றால் அது இல்லாமல் நிறுவும்.

</Option>

### displayServerAutoInstallCommand {#displayserverautoinstallcommand}

<Option type="String | String[]">

உள்ளமைந்த நிறுவலுக்குப் பதிலாக, அப்படியே மற்றும் `sudo` இல்லாமல் இயக்க வேண்டிய ஒரு கட்டளை. இது `displayServerAutoInstall: true` உடன் மட்டுமே இயங்கும். ஒரு string ஒரு shell-இல் இயங்கும், ஒரு array shell இல்லாமல் இயங்கும். `auto` உடன், இது முதலில் Weston-க்காக இயங்கும், மேலும் Weston இன்னும் கிடைக்கவில்லை அல்லது தொடங்கத் தவறினால், மற்றும் Xvfb இன்னும் இல்லையென்றால் மட்டுமே Xvfb-க்காக மீண்டும் இயங்கும். மற்ற server-இன் முயற்சியைத் தவிர்க்க, இது நிறுவும் server-க்கு `displayServer`-ஐ அமைக்கவும்.

</Option>

### displayServerWidth {#displayserverwidth}

<Option type="Number" default="1920">

virtual display-இன் திரை அகலம் (pixels-இல்).

</Option>

### displayServerHeight {#displayserverheight}

<Option type="Number" default="1080">

virtual display-இன் திரை உயரம் (pixels-இல்).

</Option>

### displayServerDepth {#displayserverdepth}

<Option type="Number" default="24">

virtual display-இன் வண்ண ஆழம். Xvfb மட்டும்.

</Option>

## ஹூக்குகள் {#hooks}

சோதனை வாழ்க்கைச் சுழற்சியின் குறிப்பிட்ட நேரங்களில் தூண்டப்படும் ஹூக்குகளை அமைக்க WDIO testrunner உங்களை அனுமதிக்கிறது. இது தனிப்பயன் செயல்களை அனுமதிக்கிறது (எ.கா. ஒரு சோதனை தோல்வியடைந்தால் screenshot எடுத்தல்).

ஒவ்வொரு ஹூக்கும் வாழ்க்கைச் சுழற்சி பற்றிய குறிப்பிட்ட தகவல்களை (எ.கா. test suite அல்லது சோதனை பற்றிய தகவல்) அளவுருவாகக் கொண்டுள்ளது. அனைத்து ஹூக் பண்புகளைப் பற்றியும் மேலும் [எங்கள் எடுத்துக்காட்டு config](https://github.com/webdriverio/webdriverio/blob/master/examples/wdio.conf.js#L183-L326)-இல் படிக்கவும்.

**குறிப்பு:** சில ஹூக்குகள் (`onPrepare`, `onWorkerStart`, `onWorkerEnd` மற்றும் `onComplete`) வேறொரு process-இல் இயக்கப்படுவதால், worker process-இல் உள்ள மற்ற ஹூக்குகளுடன் எந்த global தரவையும் பகிர முடியாது.

**எந்தச் சோதனையும் அறிவிக்காத பிழைகள்:** Jasmine மற்றும் Cucumber உடன், எந்தச் சோதனையும் அல்லது step-உம் இயங்காதபோது, worker முடிவதற்கு முன் reject ஆகும் ஒரு promise (எடுத்துக்காட்டாக கடைசி `afterEach` ஹூக்கில் அல்லது `after` ஹூக்கில் `await` இல்லாத கட்டளை) இயக்கத்தைத் தோல்வியடையச் செய்யும், மேலும் worker அதை `Unhandled promise rejection that no test reports` என log செய்யும். worker தொடர்ந்து இயங்கும், எனவே reporters இன்னும் தங்கள் அறிக்கைகளை எழுதும். ஒரு ஹூக் அந்த promise-க்காகக் காத்திருந்தால், worker அதன் கடைசி செயல்பாட்டிலிருந்து 60 வினாடிகளுக்குப் பிறகு, அதன் அறிக்கைகளுடன் முடிவடையும். சோதனைகள் தொடங்கிய பிறகு, எந்தச் சோதனையும் அல்லது step-உம் இயங்காதபோது (எடுத்துக்காட்டாக ஒரு timer-இல்) throw செய்யப்படும் பிழை, worker-ஐ உடனடியாக, அதன் அறிக்கைகளுடன் முடிக்கும். worker இவ்வாறு முடிவடையும்போது, இன்னும் இயங்காத ஹூக்குகள் (எடுத்துக்காட்டாக `after` அல்லது `afterSession`) இயங்காது. சோதனைகள் தொடங்குவதற்கு முன் (`beforeSession` மற்றும் `before` ஹூக்குகளில், அல்லது session தொடங்கும்போது), throw செய்யப்படும் பிழை அறிக்கைகள் இல்லாமல் worker-ஐ உடனடியாக முடிக்கும், ஏனெனில் இன்னும் எந்தச் சோதனையும் இயங்கவில்லை; reject ஆகும் promise மேலே உள்ள விதிகளைப் பின்பற்றும். Mocha சோதனைகள் இயங்கும்போது, Mocha இந்தப் பிழைகளைத் தானே கையாளுகிறது: அது unhandled rejection-ஐப் புறக்கணிக்கிறது, மேலும் இயக்கத்திற்குப் பிறகு throw செய்யப்படும் பிழை worker-ஐ முடிக்கும். browser runner (`runner: 'browser'`) இந்த விதிகளைப் பயன்படுத்தாது.

### onPrepare {#onprepare}

அனைத்து workers-உம் தொடங்கப்படுவதற்கு முன் ஒருமுறை இயக்கப்படும்.

அளவுருக்கள்:

- `config` (`object`): WebdriverIO கட்டமைப்பு object
- `param` (`object[]`): capabilities விவரங்களின் பட்டியல்

### onWorkerStart {#onworkerstart}

ஒரு worker process உருவாக்கப்படுவதற்கு முன் இயக்கப்படும்; அந்த worker-க்கான குறிப்பிட்ட service-ஐத் தொடங்கவும், runtime சூழல்களை async முறையில் மாற்றவும் இதைப் பயன்படுத்தலாம்.

அளவுருக்கள்:

- `cid` (`string`): capability id (எ.கா 0-0)
- `caps` (`object`): worker-இல் உருவாக்கப்படும் session-க்கான capabilities-ஐக் கொண்டுள்ளது
- `specs` (`string[]`): worker process-இல் இயக்கப்பட வேண்டிய specs
- `args` (`object`): worker தொடங்கப்பட்டதும் முதன்மை கட்டமைப்புடன் இணைக்கப்படும் object
- `execArgv` (`string[]`): worker process-க்கு அனுப்பப்படும் string arguments-இன் பட்டியல்

### onWorkerEnd {#onworkerend}

ஒரு worker process வெளியேறிய உடனே இயக்கப்படும்.

அளவுருக்கள்:

- `cid` (`string`): capability id (எ.கா 0-0)
- `exitCode` (`number`): 0 - வெற்றி, 1 - தோல்வி. ஒரு signal மூலம் நிறுத்தப்பட்ட worker அதற்குப் பதிலாக `128` + signal எண்ணை அறிவிக்கும், எ.கா. `SIGSEGV`-க்கு `139`
- `specs` (`string[]`): worker process-இல் இயக்கப்பட வேண்டிய specs
- `retries` (`number`): [_"Add retries on a per-specfile basis"_](./Retry.md#add-retries-on-a-per-specfile-basis)-இல் வரையறுக்கப்பட்டபடி பயன்படுத்தப்பட்ட spec நிலை மறுமுயற்சிகளின் எண்ணிக்கை
- `signal` (`string`): worker-ஐ நிறுத்திய signal, எ.கா. `SIGSEGV`, அல்லது அது தானாக வெளியேறியிருந்தால் `null`

### beforeSession {#beforesession}

webdriver session மற்றும் சோதனை framework-ஐத் தொடங்குவதற்குச் சற்று முன் இயக்கப்படும். capability அல்லது spec-ஐப் பொறுத்து கட்டமைப்புகளை மாற்ற இது உங்களை அனுமதிக்கிறது.

அளவுருக்கள்:

- `config` (`object`): WebdriverIO கட்டமைப்பு object
- `caps` (`object`): worker-இல் உருவாக்கப்படும் session-க்கான capabilities-ஐக் கொண்டுள்ளது
- `specs` (`string[]`): worker process-இல் இயக்கப்பட வேண்டிய specs

### before {#before}

சோதனை இயக்கம் தொடங்குவதற்கு முன் இயக்கப்படும். இந்த நிலையில் `browser` போன்ற அனைத்து global மாறிகளையும் அணுகலாம். தனிப்பயன் கட்டளைகளை வரையறுக்க இது சிறந்த இடம்.

அளவுருக்கள்:

- `caps` (`object`): worker-இல் உருவாக்கப்படும் session-க்கான capabilities-ஐக் கொண்டுள்ளது
- `specs` (`string[]`): worker process-இல் இயக்கப்பட வேண்டிய specs
- `browser` (`object`): உருவாக்கப்பட்ட browser/device session-இன் instance

### beforeSuite {#beforesuite}

suite தொடங்குவதற்கு முன் இயக்கப்படும் ஹூக் (Mocha/Jasmine-இல் மட்டும்)

அளவுருக்கள்:

- `suite` (`object`): suite விவரங்கள்

### beforeHook {#beforehook}

suite-க்குள் ஒரு ஹூக் தொடங்குவதற்கு *முன்* இயக்கப்படும் ஹூக் (எ.கா. Mocha-வில் beforeEach-ஐ அழைப்பதற்கு முன் இயங்கும்)

அளவுருக்கள்:

- `test` (`object`): சோதனை விவரங்கள்
- `context` (`object`): சோதனை context (Cucumber-இல் World object-ஐக் குறிக்கிறது)

### afterHook {#afterhook}

suite-க்குள் ஒரு ஹூக் முடிந்த *பிறகு* இயக்கப்படும் ஹூக் (எ.கா. Mocha-வில் afterEach-ஐ அழைத்த பிறகு இயங்கும்)

அளவுருக்கள்:

- `test` (`object`): சோதனை விவரங்கள்
- `context` (`object`): சோதனை context (Cucumber-இல் World object-ஐக் குறிக்கிறது)
- `result` (`object`): ஹூக் முடிவு (`error`, `result`, `duration`, `passed`, `retries` பண்புகளைக் கொண்டுள்ளது)

### beforeTest {#beforetest}

ஒரு சோதனைக்கு முன் இயக்கப்பட வேண்டிய function (Mocha, Jasmine மற்றும் Vitest-இல் மட்டும்).

அளவுருக்கள்:

- `test` (`object`): சோதனை விவரங்கள்
- `context` (`object`): சோதனை இயக்கப்பட்ட scope object

Mocha மற்றும் Jasmine-இல், இந்த ஹூக்கில் [`SevereServiceError`](./CustomServices.md#service-error-handling)-ஐ throw செய்வது சோதனையைத் தோல்வியடையச் செய்யும்: அதன் body இயக்கப்படாது, அதே நேரத்தில் `afterTest` இன்னும் அந்தப் பிழையுடன் அழைக்கப்படும்.

### beforeCommand {#beforecommand}

ஒரு WebdriverIO கட்டளை இயக்கப்படுவதற்கு முன் இயங்கும். ஒரு element கட்டளைக்கு, WebdriverIO element-க்காகக் காத்திருப்பதற்கு முன் இது இயங்கும் ([Auto-waiting](./AutoWait.md)-ஐப் பார்க்கவும்).

அளவுருக்கள்:

- `commandName` (`string`): கட்டளைப் பெயர்
- `args` (`*`): கட்டளை பெறும் arguments

### afterCommand {#aftercommand}

ஒரு WebdriverIO கட்டளை இயக்கப்பட்ட பிறகு இயங்கும். ஒரு element கட்டளைக்கு, element-க்கான காத்திருப்புக்குப் பிறகு இது இயங்கும். WebdriverIO ஒரு element கட்டளையை மறுமுயற்சி செய்யும்போது (எடுத்துக்காட்டாக stale element-க்குப் பிறகு), ஹூக் கடைசி முயற்சியின் முடிவையோ பிழையையோ பெறும்.

அளவுருக்கள்:

- `commandName` (`string`): கட்டளைப் பெயர்
- `args` (`*`): கட்டளை பெறும் arguments
- `result` (`*`): கட்டளையின் முடிவு
- `error` (`Error`): பிழை இருந்தால் பிழை object

### afterTest {#aftertest}

ஒரு சோதனை (Mocha, Jasmine மற்றும் Vitest-இல்) முடிந்த பிறகு இயக்கப்பட வேண்டிய function. ஒரு சோதனை time out ஆன பிறகும் இது இயங்கும். Mocha உடன், இந்த ஹூக் முடிந்த பிறகு அடுத்த சோதனை தொடங்கும் (Mocha சோதனையின் இன்னொரு timeout வரை இதற்காகக் காத்திருக்கும், [Timeouts](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)-ஐப் பார்க்கவும்).

அளவுருக்கள்:

- `test` (`object`): சோதனை விவரங்கள்
- `context` (`object`): சோதனை இயக்கப்பட்ட scope object
- `result.error` (`Error`): சோதனை தோல்வியடைந்தால் பிழை object, இல்லையெனில் `undefined`
- `result.result` (`Any`): சோதனை function-இன் return object
- `result.duration` (`Number`): சோதனையின் கால அளவு
- `result.passed` (`Boolean`): சோதனை வெற்றிபெற்றால் true, இல்லையெனில் false
- `result.retries` (`Object`): [Mocha மற்றும் Jasmine](./Retry.md#rerun-single-tests-in-jasmine-or-mocha) மற்றும் [Cucumber](./Retry.md#rerunning-in-cucumber)-க்கு வரையறுக்கப்பட்டபடி ஒற்றைச் சோதனை தொடர்பான மறுமுயற்சிகள் பற்றிய தகவல், எ.கா. `{ attempts: 0, limit: 0 }`, பார்க்கவும்
- `result` (`object`): ஹூக் முடிவு (`error`, `result`, `duration`, `passed`, `retries` பண்புகளைக் கொண்டுள்ளது)

Mocha மற்றும் Jasmine-இல், இந்த ஹூக்கில் [`SevereServiceError`](./CustomServices.md#service-error-handling)-ஐ throw செய்வது வெற்றிபெற்ற ஒரு சோதனையைத் தோல்வியடையச் செய்யும், எ.கா. சோதனையின் போது உலாவி பிழைகளை log செய்திருந்தால். ஏற்கனவே தோல்வியடைந்த சோதனை தனது சொந்தப் பிழையை வைத்திருக்கும், தவிர்க்கப்பட்ட சோதனை தவிர்க்கப்பட்டதாகவே இருக்கும். சோதனை தோல்வியடையச் செய்யப்படுவதற்கு முன் அனைத்து `afterTest` ஹூக்குகளும் அழைக்கப்படுவதால், அவை இன்னும் `result.passed`-ஐ `true` ஆகப் பெறும்.

### afterSuite {#aftersuite}

suite முடிந்த பிறகு இயக்கப்படும் ஹூக் (Mocha/Jasmine-இல் மட்டும்)

அளவுருக்கள்:

- `suite` (`object`): suite விவரங்கள்

### after {#after}

அனைத்து சோதனைகளும் முடிந்த பிறகு இயக்கப்படும். சோதனையிலிருந்து அனைத்து global மாறிகளையும் இன்னும் அணுகலாம்.

அளவுருக்கள்:

- `result` (`number`): 0 - சோதனை வெற்றி, 1 - சோதனை தோல்வி
- `caps` (`object`): worker-இல் உருவாக்கப்படும் session-க்கான capabilities-ஐக் கொண்டுள்ளது
- `specs` (`string[]`): worker process-இல் இயக்கப்பட வேண்டிய specs

### afterSession {#aftersession}

webdriver session-ஐ முடித்த உடனே இயக்கப்படும்.

அளவுருக்கள்:

- `config` (`object`): WebdriverIO கட்டமைப்பு object
- `caps` (`object`): worker-இல் உருவாக்கப்படும் session-க்கான capabilities-ஐக் கொண்டுள்ளது
- `specs` (`string[]`): worker process-இல் இயக்கப்பட வேண்டிய specs

### onComplete {#oncomplete}

அனைத்து workers-உம் மூடப்பட்டு process வெளியேறவிருக்கும்போது இயக்கப்படும். onComplete ஹூக்கில் throw செய்யப்படும் பிழை சோதனை இயக்கத்தைத் தோல்வியடையச் செய்யும்.

அளவுருக்கள்:

- `exitCode` (`number`): 0 - வெற்றி, 1 - தோல்வி
- `config` (`object`): WebdriverIO கட்டமைப்பு object
- `caps` (`object`): worker-இல் உருவாக்கப்படும் session-க்கான capabilities-ஐக் கொண்டுள்ளது
- `result` (`object`): சோதனை முடிவுகளைக் கொண்ட results object

### onReload {#onreload}

ஒரு refresh நிகழும்போது இயக்கப்படும்.

அளவுருக்கள்:

- `oldSessionId` (`string`): பழைய session-இன் session ID
- `newSessionId` (`string`): புதிய session-இன் session ID

### beforeFeature {#beforefeature}

ஒரு Cucumber Feature-க்கு முன் இயங்கும்.

அளவுருக்கள்:

- `uri` (`string`): feature கோப்புக்கான பாதை
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): Cucumber feature object

### afterFeature {#afterfeature}

ஒரு Cucumber Feature-க்குப் பிறகு இயங்கும்.

அளவுருக்கள்:

- `uri` (`string`): feature கோப்புக்கான பாதை
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): Cucumber feature object

### beforeScenario {#beforescenario}

ஒரு Cucumber Scenario-க்கு முன் இயங்கும்.

அளவுருக்கள்:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): pickle மற்றும் test step பற்றிய தகவல்களைக் கொண்ட world object
- `context` (`object`): Cucumber World object

### afterScenario {#afterscenario}

ஒரு Cucumber Scenario-க்குப் பிறகு இயங்கும்.

அளவுருக்கள்:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): pickle மற்றும் test step பற்றிய தகவல்களைக் கொண்ட world object
- `result` (`object`): scenario முடிவுகளைக் கொண்ட results object
- `result.passed` (`boolean`): scenario வெற்றிபெற்றால் true
- `result.error` (`string`): scenario தோல்வியடைந்தால் error stack
- `result.duration` (`number`): scenario-இன் கால அளவு (மில்லிவினாடிகளில்)
- `context` (`object`): Cucumber World object

### beforeStep {#beforestep}

ஒரு Cucumber Step-க்கு முன் இயங்கும்.

அளவுருக்கள்:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): Cucumber step object
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): Cucumber scenario object
- `context` (`object`): Cucumber World object

### afterStep {#afterstep}

ஒரு Cucumber Step-க்குப் பிறகு இயங்கும்.

அளவுருக்கள்:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): Cucumber step object
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): Cucumber scenario object
- `result`: (`object`): step முடிவுகளைக் கொண்ட results object
- `result.passed` (`boolean`): scenario வெற்றிபெற்றால் true
- `result.error` (`string`): scenario தோல்வியடைந்தால் error stack
- `result.duration` (`number`): scenario-இன் கால அளவு (மில்லிவினாடிகளில்)
- `context` (`object`): Cucumber World object

### beforeAssertion {#beforeassertion}

ஒரு WebdriverIO assertion நிகழ்வதற்கு முன் இயக்கப்படும் ஹூக்.

அளவுருக்கள்:

- `params`: assertion தகவல்
- `params.matcherName` (`string`): சோதனை அழைத்த matcher-இன் பெயர் (எ.கா. `toHaveTitle`). ஒரு alias-க்கு, இது alias-இன் பெயர் (எ.கா. `toBeExisting`, `toExist` அல்ல).
- `params.expectedValue`: matcher-க்கு அனுப்பப்படும் மதிப்பு
- `params.options`: assertion விருப்பங்கள்

### afterAssertion {#afterassertion}

ஒரு WebdriverIO assertion நிகழ்ந்த பிறகு இயக்கப்படும் ஹூக்.

அளவுருக்கள்:

- `params`: assertion தகவல்
- `params.matcherName` (`string`): சோதனை அழைத்த matcher-இன் பெயர் (எ.கா. `toHaveTitle`). ஒரு alias-க்கு, இது alias-இன் பெயர் (எ.கா. `toBeExisting`, `toExist` அல்ல).
- `params.expectedValue`: matcher-க்கு அனுப்பப்படும் மதிப்பு
- `params.options`: assertion விருப்பங்கள்
- `params.result` (`object`): `pass` (`boolean`) மற்றும் `message()` உடன் கூடிய matcher-இன் முடிவு. மதிப்பு எதிர்பார்க்கப்படும் மதிப்புடன் பொருந்தும்போது `pass` என்பது `true` ஆகும், `.not` உடனும் அப்படியே: `.not` உடன், `pass` என்பது `false` ஆக இருக்கும்போது assertion வெற்றிபெறும்.