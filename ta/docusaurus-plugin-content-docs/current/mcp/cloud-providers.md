---
id: cloud-providers
title: கிளவுட் வழங்குநர்கள்
description: "கிளவுட் சாதனப் பண்ணைகளில் WebdriverIO MCP உலாவி மற்றும் மொபைல் அமர்வுகளை இயக்குதல், சான்றுகள், ஆப் பதிவேற்றங்கள், டன்னல்கள் மற்றும் அறிக்கையிடல் உட்பட."
---

WebdriverIO MCP சேவையகம் கிளவுட் சாதனப் பண்ணைகளில் உலாவி மற்றும் மொபைல் தானியங்கு அமர்வுகளை இயக்குவதற்கான இயல்பான ஆதரவைக் கொண்டுள்ளது. உள்ளூர் டிரைவர்கள், எமுலேட்டர்கள் அல்லது சிமுலேட்டர்கள் தேவையில்லை. ஐந்து கிளவுட் வழங்குநர்கள் ஆதரிக்கப்படுகின்றன:

- **BrowserStack** — [Automate](https://www.browserstack.com/automate) (உலாவிகள்) மற்றும் [App Automate](https://www.browserstack.com/app-automate) (மொபைல் ஆப்கள்)
- **Sauce Labs** — [Sauce Labs](https://saucelabs.com) உண்மையான சாதன கிளவுட் மற்றும் மெய்நிகர் உலாவிகள்
- **TestMu AI (முன்பு LambdaTest)** — [TestMu AI](https://www.testmuai.com) உண்மையான சாதன மற்றும் உலாவி கிளவுட்
- **TestingBot** — [TestingBot](https://testingbot.com) உண்மையான சாதன கிளவுட் மற்றும் உலாவி கிரிட்
- **Digital.ai Testing** — உங்கள் சொந்த Digital.ai கிளவுட் ஹோஸ்டில் உலாவி மற்றும் மொபைல் அமர்வுகள்

ஐந்து வழங்குநர்களும் ஒரே பணிப்பாய்வைப் பகிர்ந்து கொள்கின்றன: சான்றுகளை அமைக்கவும், விருப்பமாக ஒரு மொபைல் ஆப்பைப் பதிவேற்றவும், பின்னர் வழங்குநர் பெயருடன் `start_session` ஐ அழைக்கவும். டன்னல் ஆதரவு மற்றும் அறிக்கையிடல் லேபிள்கள் போன்ற வேறுபாடுகள் வழங்குநர்-சார்ந்த குறிப்புகள் பகுதியில் பட்டியலிடப்பட்டுள்ளன. வேறு எந்த W3C WebDriver எண்ட்பாயிண்ட்டுக்கும், [External Provider](#external-provider) ஐப் பார்க்கவும்.

## முன்நிபந்தனைகள் {#prerequisites}

MCP சேவையகத்தைத் தொடங்குவதற்கு முன் உங்கள் சான்றுகளை சூழல் மாறிகளாக அமைக்கவும்:

```bash
# BrowserStack
export BROWSERSTACK_USERNAME="your_username"
export BROWSERSTACK_ACCESS_KEY="your_access_key"

# Sauce Labs
export SAUCE_USERNAME="your_username"
export SAUCE_ACCESS_KEY="your_access_key"

# TestMu
export TESTMU_USERNAME="your_username"
export TESTMU_ACCESS_KEY="your_access_key"

# TestingBot
export TESTINGBOT_KEY="your_key"
export TESTINGBOT_SECRET="your_secret"

# Digital.ai
export DIGITALAI_CLOUD_URL="https://cloud.example.com"
export DIGITALAI_ACCESS_KEY="your_access_key"
```

| வழங்குநர்     | பயனர்பெயர் மாறி            | அணுகல் விசை மாறி       | எங்கே கண்டறிவது                                                      |
| ------------ | ---------------------------- | ------------------------- | ------------------------------------------------------------------ |
| BrowserStack | `BROWSERSTACK_USERNAME`      | `BROWSERSTACK_ACCESS_KEY` | [கணக்கு அமைப்புகள்](https://www.browserstack.com/accounts/settings) |
| Sauce Labs   | `SAUCE_USERNAME`             | `SAUCE_ACCESS_KEY`        | [பயனர் அமைப்புகள்](https://app.saucelabs.com/user-settings)           |
| TestMu       | `TESTMU_USERNAME`            | `TESTMU_ACCESS_KEY`       | [கணக்கு அமைப்புகள்](https://accounts.lambdatest.com/detail/profile) |
| TestingBot   | `TESTINGBOT_KEY`             | `TESTINGBOT_SECRET`       | [கணக்கு அமைப்புகள்](https://testingbot.com/membership)              |
| Digital.ai   | `DIGITALAI_CLOUD_URL` (ஹோஸ்ட்) | `DIGITALAI_ACCESS_KEY`    | உங்கள் Digital.ai Testing கணக்கு                                    |

## உலாவி தானியங்குமயமாக்கல் {#browser-automation}

`start_session` இல் `provider` ஐ அமைப்பதன் மூலம் எந்தவொரு கிளவுட் வழங்குநரிலும் உலாவி அமர்வை இயக்கவும்:

```js
// BrowserStack — Windows + Chrome
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})

// Sauce Labs — macOS + Safari
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "safari",
  browserVersion: "latest",
  os: "macOS",
  osVersion: "15"
})

// TestMu — Linux + Firefox
start_session({
  provider: "testmu",
  platform: "browser",
  browser: "firefox",
  browserVersion: "latest",
  os: "Linux"
})

// TestingBot — Windows + Chrome
start_session({
  provider: "testingbot",
  platform: "browser",
  browser: "chrome",
  browserVersion: "latest",
  os: "Windows",
  osVersion: "11"
})
```

அனைத்து வழங்குநர்களும் `browser`: `"chrome"`, `"firefox"`, `"edge"`, `"safari"` ஆகியவற்றை ஆதரிக்கின்றன. நீங்கள் `os` / `osVersion` ஐத் தவிர்த்தால், வழங்குநர் பொருத்தமான இயல்புநிலைகளைப் பயன்படுத்துகிறது (பொதுவாக உலாவி அமர்வுகளுக்கு சமீபத்திய Linux).

### இயக்க முறைமை மதிப்புகள் {#operating-system-values}

`os` மற்றும் `osVersion` மாற்றமின்றி வழங்குநருக்கு அனுப்பப்படுகின்றன, எனவே அந்த வழங்குநரின் API மற்றும் ஆவணங்கள் பயன்படுத்தும் பெயர்களைப் பயன்படுத்தவும். மதிப்புகள் வழங்குநருக்குச் சொந்தமானவை மற்றும் வழங்குநர்களிடையே ஒருங்கிணைக்கப்படவில்லை:

| வழங்குநர்     | macOS                                     | Windows                            |
| ------------ | ----------------------------------------- | ---------------------------------- |
| BrowserStack | `os: "OS X"`, `osVersion: "Sequoia"`      | `os: "Windows"`, `osVersion: "11"` |
| Sauce Labs   | `os: "macOS"`, `osVersion: "15"`          | `os: "Windows"`, `osVersion: "11"` |
| TestMu       | `os: "macOS"`, `osVersion: "Sequoia"`     | `os: "Windows"`, `osVersion: "11"` |
| TestingBot   | `os: "SEQUOIA"`                           | `os: "WIN11"`                      |
| Digital.ai   | உங்கள் Digital.ai கிளவுட் பட்டியலிடும் பெயர்களைப் பயன்படுத்தவும் | `os: "Windows"`, `osVersion: "11"` |

BrowserStack `os` மற்றும் `osVersion` ஐ தனித்தனி capabilities ஆக அனுப்புகிறது. Sauce Labs, TestMu, TestingBot மற்றும் Digital.ai அவற்றை ஒரு இடைவெளியுடன் இணைத்து ஒரே தளப் பெயராக்குகின்றன, எனவே `macOS` மற்றும் `15` என்பவை `macOS 15` ஆகின்றன. வெற்று `osVersion` நீக்கப்படுகிறது.

### Sauce Labs பிராந்தியங்கள் {#sauce-labs-regions}

Sauce Labs பல தரவு மைய பிராந்தியங்களை ஆதரிக்கிறது. `start_session` இல் `region` அளவுருவை அமைக்கவும்:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  region: "us-west-1"
})
```

ஆதரிக்கப்படும் மதிப்புகள்: `"us-west-1"`, `"eu-central-1"` (இயல்புநிலை), `"apac-southeast-1"`.

## மொபைல் ஆப் தானியங்குமயமாக்கல் {#mobile-app-automation}

மொபைல் பணிப்பாய்வு மூன்று படிகளைக் கொண்டுள்ளது, அனைத்து வழங்குநர்களிலும் ஒரே மாதிரியானது:

### படி 1: உங்கள் ஆப்பைப் பதிவேற்றவும் {#step-1-upload-your-app}

```js
upload_app({ provider: "browserstack", path: "/absolute/path/to/app.apk" })
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa" })
upload_app({ provider: "testmu", path: "/path/to/app.apk" })
upload_app({ provider: "testingbot", path: "/path/to/app.apk" })
upload_app({ provider: "digitalai", path: "/path/to/app.apk" })
```

ஒவ்வொன்றும் `start_session` இல் நீங்கள் பயன்படுத்தும் ஒரு ஆப் குறிப்பை வழங்குகிறது:
- BrowserStack: `bs://abc123...`
- Sauce Labs: `storage:filename=MyApp.ipa`
- TestMu: `lt://abc123...`
- TestingBot: பதிவேற்றத்தால் வழங்கப்படும் `tb://…` `app_url`, அப்படியே பயன்படுத்தப்படுகிறது
- Digital.ai: `cloud:<name>`

பதிவேற்றங்களுக்கிடையே நிலையான குறிப்புகளுக்கு நீங்கள் விருப்பமாக ஒரு `customId` ஐ அமைக்கலாம்:

```js
upload_app({ provider: "saucelabs", path: "/path/to/app.ipa", customId: "MyApp-v2.1" })
```

Sauce Labs க்கு, உங்கள் சேமிப்பக பிராந்தியத்துடன் பொருந்த `region` ஐச் சேர்க்கவும் (இயல்புநிலை `"eu-central-1"`).

### படி 2: கிடைக்கும் ஆப்களைப் பட்டியலிடவும் {#step-2-list-available-apps}

```js
list_apps({ provider: "browserstack" })
list_apps({ provider: "saucelabs" })
list_apps({ provider: "testmu" })
list_apps({ provider: "testingbot" })
list_apps({ provider: "digitalai" })
```

அனைத்து வழங்குநர்களுக்குமான விருப்ப அளவுருக்கள்:
- `sortBy`: `"app_name"` அல்லது `"uploaded_at"` (இயல்புநிலை)
- `limit`: அதிகபட்ச முடிவுகள் (இயல்புநிலை 20)

அனைத்து நிறுவனப் பதிவேற்றங்களையும் பட்டியலிட BrowserStack `organizationWide: true` ஐயும் ஆதரிக்கிறது. Sauce Labs `region` ஐ ஏற்றுக்கொள்கிறது.

### படி 3: அமர்வைத் தொடங்கவும் {#step-3-start-the-session}

`upload_app` இலிருந்து பெற்ற ஆப் குறிப்பையோ அல்லது ஒரு `customId` ஐயோ பயன்படுத்தவும்:

```js
// BrowserStack — Android
start_session({
  provider: "browserstack",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "bs://abc123..."
})

// Sauce Labs — iOS
start_session({
  provider: "saucelabs",
  platform: "ios",
  deviceName: "iPhone 15",
  platformVersion: "17.0",
  app: "storage:filename=MyApp.ipa"
})

// TestMu — Android
start_session({
  provider: "testmu",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "lt://abc123..."
})

// TestingBot — Android
start_session({
  provider: "testingbot",
  platform: "android",
  deviceName: "Samsung Galaxy S24",
  platformVersion: "14.0",
  app: "<app_url from upload_app>"
})
```

## உள்ளூர் டன்னல் {#local-tunnel}

BrowserStack, Sauce Labs, TestMu மற்றும் TestingBot ஒரு உள்ளூர் டன்னலை ஆதரிக்கின்றன, இதனால் கிளவுட் அமர்வுகள் உங்கள் கணினியில் உள்ள சேவையகங்களை (localhost, staging சூழல்கள், உள் சேவைகள்) அணுக முடியும். Digital.ai க்கு டன்னல் ஆதரவு இல்லை, மேலும் `provider: "digitalai"` அல்லது `provider: "external"` உடன் `tunnel` எந்த விளைவையும் ஏற்படுத்தாது.

MCP சேவையகம் அனைத்து வழங்குநர்களிலும் ஒரே மாதிரியாகச் செயல்படும் ஒரு **ஒருங்கிணைந்த `tunnel` அளவுருவைப்** பயன்படுத்துகிறது:

### தானாக நிர்வகிக்கப்படும் டன்னல் (பரிந்துரைக்கப்படுகிறது) {#auto-managed-tunnel-recommended}

MCP சேவையகம் டன்னலைத் தானாகவே தொடங்கி நிறுத்துகிறது:

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  tunnel: true
})
```

`tunnel: true` உடனான உங்கள் முதல் அமர்வுக்கு முன், MCP சேவையகம் டன்னல் பைனரியைப் பதிவிறக்கம் செய்து தொடங்குவதைக் கையாள்கிறது. அமைப்பை நீங்களே சரிபார்க்க விரும்பினால், வழங்குநரின் local-binary ஆதாரத்தைப் படிக்கவும்:

- `wdio://browserstack/local-binary`
- `wdio://saucelabs/local-binary`
- `wdio://testmu/local-binary`
- `wdio://testingbot/local-binary`

நீங்கள் அமர்வை மூடும்போது டன்னல் தானாகவே நின்றுவிடும்.

### வெளிப்புற டன்னல் {#external-tunnel}

நீங்கள் ஏற்கனவே ஒரு தனி செயல்முறையில் டன்னலை இயக்கிக் கொண்டிருந்தால்:

```js
start_session({
  provider: "saucelabs",
  platform: "browser",
  browser: "chrome",
  tunnel: "external",
  tunnelName: "my-sauce-tunnel"
})
```

`"external"` என்பது ஒரு டன்னல் ஏற்கனவே இயங்கிக் கொண்டிருக்கிறது என்று MCP சேவையகத்திடம் தெரிவிக்கிறது; அது பொருத்தமான capability கொடிகளை அமைக்கிறது, ஆனால் எந்த செயல்முறையையும் தொடங்கவோ நிறுத்தவோ செய்யாது. இயங்கும் டன்னலுடன் பொருந்தும்படி `tunnelName` ஐ அமைக்கவும்.

### கைமுறை டன்னல் அமைப்பு {#manual-tunnel-setup}

டன்னலைக் கைமுறையாக இயக்க விரும்பினால், உங்கள் வழங்குநர் மற்றும் தளத்திற்கான MCP ஆதாரத்திலிருந்து அமைப்பு வழிமுறைகளைப் படிக்கவும். எடுத்துக்காட்டாக:

```text
// அமைப்பு வழிமுறைகளைப் படிக்கவும் (உங்கள் AI கிளையண்டிலிருந்து)
wdio://saucelabs/local-binary
wdio://testingbot/local-binary
```

ஒவ்வொரு ஆதாரமும் பதிவிறக்க URL, தளம் சார்ந்த கட்டளைகள் மற்றும் daemon வழிமுறைகளை வழங்குகிறது.

## அறிக்கையிடல் {#reporting}

வழங்குநரின் டாஷ்போர்டுக்காக அமர்வுகளை project, build மற்றும் session லேபிள்களுடன் குறியிடவும். இது BrowserStack, Sauce Labs, TestMu மற்றும் TestingBot முழுவதும் ஒரே மாதிரியாகச் செயல்படுகிறது. Digital.ai session லேபிளை, அல்லது அது அமைக்கப்படாதபோது project லேபிளை, அதன் சோதனைப் பெயராகப் பயன்படுத்துகிறது; `build` அனுப்பப்படுவதில்லை.

```js
start_session({
  provider: "browserstack",
  platform: "browser",
  browser: "chrome",
  reporting: {
    project: "My Project",
    build: "v2.1.0",
    session: "Login flow test"
  }
})
```

குறிப்பிட்ட project மற்றும் build இன் கீழ் வழங்குநரின் டாஷ்போர்டில் அமர்வுகள் தோன்றும்:
- BrowserStack: [Automate டாஷ்போர்டு](https://automate.browserstack.com)
- Sauce Labs: [சோதனை முடிவுகள்](https://app.saucelabs.com/dashboard/builds)
- TestMu: [Automation டாஷ்போர்டு](https://automation.lambdatest.com)
- TestingBot: [சோதனை முடிவுகள்](https://testingbot.com/members)

## வழங்குநர்-சார்ந்த குறிப்புகள் {#provider-specific-notes}

### BrowserStack {#browserstack}

- உலாவி அமர்வுகள்: `os` ஆனது `"Windows"` அல்லது `"OS X"` ஐ ஏற்றுக்கொள்கிறது. Windows பதிப்புகள்: `"10"`, `"11"`. macOS பதிப்புகள்: `"Ventura"`, `"Sonoma"`, `"Sequoia"`.
- ஆப் மேலாண்மை API: `list_apps` இல் `organizationWide: true` அனைத்து குழுப் பதிவேற்றங்களையும் பட்டியலிடுகிறது.

### Sauce Labs {#sauce-labs}

- **பிராந்தியங்கள் முக்கியம்.** இயல்புநிலை பிராந்தியம் `eu-central-1`. உங்கள் கணக்கு வேறு பிராந்தியத்தில் இருந்தால், பொருந்தும்படி `start_session`, `list_apps` மற்றும் `upload_app` இல் `region` ஐ அமைக்கவும்.
- மொபைல் அமர்வுகள் `automationName` (`"XCUITest"` அல்லது `"UiAutomator2"`) ஐ ஆதரிக்கின்றன; ஒவ்வொரு தளத்திற்கும் இயல்புநிலைகள் பொருத்தமானவை.
- `SAUCE_REGION` என்பது `wdio://saucelabs/local-binary` வழங்கும் தொடக்கக் கட்டளையில் உள்ள பிராந்தியத்தை மட்டுமே மாற்றுகிறது (இயல்புநிலை `eu-central-1`). இது `start_session` க்கான பிராந்தியத்தை அமைக்காது; அதற்கு `region` ஐ அனுப்பவும்.
- Sauce Connect டன்னல் `saucelabs` npm தொகுப்பு வழியாகத் தானாக நிர்வகிக்கப்படுகிறது. `tunnel: true` க்கு வெளிப்புற பைனரி தேவையில்லை.

### TestMu {#testmu}

- `start_session`, `list_apps` மற்றும் `upload_app` இல் வழங்குநர் பெயர் `"testmu"` ஆகும்.
- உலாவி அமர்வுகள் `hub.lambdatest.com` உடன் இணைகின்றன; மொபைல் அமர்வுகள் `mobile-hub.lambdatest.com` உடன் இணைகின்றன; இது தானாகவே கையாளப்படுகிறது.
- டன்னல் `@lambdatest/node-tunnel` npm தொகுப்பு வழியாகத் தானாக நிர்வகிக்கப்படுகிறது.
- மொபைல் ஆப் மேலாண்மை Android மற்றும் iOS ஆப்கள் இரண்டையும் தனித்தனி API அழைப்புகள் மூலம் பெற்று, பின்னர் முடிவுகளை இணைக்கிறது.

### TestingBot {#testingbot}

- `start_session`, `list_apps` மற்றும் `upload_app` இல் வழங்குநர் பெயர் `"testingbot"` ஆகும்.
- உலாவி மற்றும் மொபைல் அமர்வுகள் இரண்டும் போர்ட் 443 இல் `hub.testingbot.com` உடன் இணைகின்றன (தானாகவே கையாளப்படுகிறது).
- சான்றுகள் `TESTINGBOT_KEY` மற்றும் `TESTINGBOT_SECRET` ஐப் பயன்படுத்துகின்றன (மற்ற வழங்குநர்களைப் போல username/access-key ஜோடி அல்ல).
- டன்னல் `testingbot-tunnel-launcher` npm தொகுப்பு வழியாகத் தானாக நிர்வகிக்கப்படுகிறது (Java 11+ தேவை).
- region அளவுரு இல்லை — TestingBot இன் hub உலகளாவியது.
- மொபைல் உலாவி/எமுலேட்டர் பயன்முறை ஆதரிக்கப்படுகிறது: `app` க்குப் பதிலாக ஒரு `browser` பெயருடன் (எ.கா., `"chrome"`) `platform: "android"` அல்லது `"ios"` ஐ அமைக்கவும்.

### Digital.ai {#digitalai}

- **ஹோஸ்ட்.** `DIGITALAI_CLOUD_URL` என்பது உங்கள் கிளவுட் ஹோஸ்ட் ஆகும். scheme, இறுதியில் உள்ள `/wd/hub` மற்றும் இறுதி சாய்வுக்கோடுகள் நீக்கப்படுகின்றன, எனவே `https://cloud.example.com` மற்றும் `cloud.example.com` இரண்டும் வேலை செய்யும். அமர்வுகள் போர்ட் 443 இல் `https://<host>/wd/hub` உடன் இணைகின்றன.
- **சான்றுகள்.** அமர்வுகள் `DIGITALAI_ACCESS_KEY` ஐ access key capability ஆக அனுப்புகின்றன. `list_apps` மற்றும் `upload_app` அதை Bearer டோக்கனாக அனுப்புகின்றன.
- **உலாவி அமர்வுகள்.** Capabilities தட்டையானவை: `digitalai:accessKey`, `browserName` மற்றும் `digitalai:osName`. `edge` ஆனது `MicrosoftEdge` ஆக அனுப்பப்படுகிறது. `digitalai:osName` ஆனது `os` மற்றும் `osVersion` ஐ இணைக்கிறது, எனவே `osVersion: "11"` உடன் `os: "Windows"` என்பது `Windows 11` ஆகிறது. `digitalai:testName` ஆனது `reporting.session` இலிருந்து வருகிறது, இல்லையெனில் `reporting.project` ஐப் பயன்படுத்துகிறது.
- **மொபைல் அமர்வுகள்.** Digital.ai capabilities `digitalai:options` (`accessKey`, `testName`, `deviceQuery`) இன் கீழ் உள்ளமைக்கப்பட்டுள்ளன. வழங்குநர் `platformName`, `appium:automationName` (நீங்கள் `automationName` ஐ அனுப்பாவிட்டால், iOS க்கு `XCUITest`, Android க்கு `UiAutomator2`) மற்றும் `appium:newCommandTimeout` (இயல்பாக 300) ஆகியவற்றை அமைக்கிறது. Appium பதிப்பு `start_session` இல் அல்ல, Digital.ai project இல் அமைக்கப்படுகிறது.
- **சாதனங்கள்.** ஒரு சாதனத்தை இலக்காகக் கொள்ள `deviceQuery` ஐ அனுப்பவும். அது இல்லாமல், வழங்குநர் `platformVersion` மற்றும் `deviceName` இலிருந்து ஒரு query ஐ உருவாக்குகிறது, எடுத்துக்காட்டாக `@os='android' and @version='14' and @name='Pixel 7'`. இரண்டும் இல்லையெனில், query எதுவும் அனுப்பப்படாது. இயல்பாக உண்மையான சாதனங்கள் பொருந்துகின்றன; `deviceQuery: "@emulator='true'"` ஒரு எமுலேட்டரைத் தேர்ந்தெடுக்கிறது.
- **ஆப்கள்.** `upload_app` அல்லது `list_apps` இலிருந்து `app: "cloud:<name>"` ஐ அனுப்பவும். மொபைல் தளத்தில் `browser` அமைக்கப்பட்டிருந்தால், அமர்வு மொபைல் உலாவி பயன்முறையில் இயங்கும், ஆப் எதுவும் தேவையில்லை.
- **ஆப்கள் மற்றும் பட்டியலிடல்.** `list_apps` மற்றும் `upload_app` ஆகியவை `provider: "digitalai"` ஐ ஆதரிக்கின்றன. `organizationWide` மற்றும் `region` பொருந்தாது.
- **டன்னல் இல்லை.** Digital.ai உடன் `tunnel` எந்த விளைவையும் ஏற்படுத்தாது.
- **அறிக்கையிடல்.** மூடும்போது, வழங்குநர் கிளவுடில் சோதனையை Passed அல்லது Failed எனக் குறிக்கிறது. Digital.ai ஒரு அறிக்கை URL ஐ வழங்கினால், `start_session` அதை `Report: <url>` ஆகக் காட்டுகிறது.
- **மூடுதல்.** அமர்வுகள் ஒருபோதும் தானாகப் பிரிக்கப்படுவதில்லை; `close_session` அவற்றை முடிக்கிறது.

```js
start_session({
  provider: "digitalai",
  platform: "browser",
  browser: "edge",
  os: "Windows",
  osVersion: "11",
  reporting: { project: "Checkout", session: "Login flow" }
})

start_session({
  provider: "digitalai",
  platform: "android",
  deviceName: "Pixel 7",
  platformVersion: "14",
  app: "cloud:com.example.app"
})
```

## External Provider {#external-provider}

`provider: "external"` ஆனது Selenium Grid அல்லது தனித்த டிரைவர் போன்ற எந்தவொரு W3C WebDriver எண்ட்பாயிண்ட்டிலும் உலாவி அமர்வை இயக்குகிறது. சேவையகம் எண்ட்பாயிண்ட்டுடன் இணைந்து உங்கள் `capabilities` ஐ அனுப்புகிறது. அது எதையும் தொடங்கவோ, நிறுத்தவோ, டன்னல் செய்யவோ செய்யாது.

```js
start_session({
  provider: "external",
  platform: "browser",
  browser: "firefox",
  webdriverConfig: { hostname: "grid.internal", port: 4444, path: "/wd/hub" }
})
```

- **எண்ட்பாயிண்ட்.** இயல்புநிலை `http://127.0.0.1:4445/`. ஒவ்வொரு `webdriverConfig` புலமும் அதன் சொந்த இயல்புநிலைக்குத் திரும்புகிறது: `protocol` `http`, `hostname` `127.0.0.1`, `port` `4445`, `path` `/`.
- **உலாவி.** `browser` இயல்பாக `chrome`, `browserName` ஆக அனுப்பப்படுகிறது.
- **Capabilities.** `capabilities` இயல்புநிலைகளின் மேல் இணைக்கப்படுகின்றன, எனவே உங்கள் மதிப்புகளே முன்னுரிமை பெறும்.
- **தளம்.** உலாவி மட்டும். மொபைல் மற்றும் Electron கோரிக்கைகள் பிழையை வழங்கும்.
- **மூடுதல்.** `close_session` இயல்பாகப் பிரிக்கிறது, எனவே தொலைநிலை அமர்வு தொடர்ந்து இயங்கும். அதை முடிக்க `detach: false` ஐ அனுப்பவும்.