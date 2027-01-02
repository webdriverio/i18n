---
id: resources
title: ரிசோர்ஸ்கள்
description: "WebdriverIO MCP சர்வரின் படிக்க மட்டுமேயான wdio:// ரிசோர்ஸ்கள் மூலம் நேரடி செஷன் நிலை, செஷன் வரலாறு மற்றும் கிளவுட் வழங்குநர் அமைப்பு விவரங்களைப் படிக்கவும்."
---

MCP ரிசோர்ஸ்கள் நேரடி செஷன் நிலைக்கு படிக்க மட்டுமேயான அணுகலை வழங்குகின்றன. டூல்களைப் போலன்றி, ரிசோர்ஸ்களை AI மாடல் தனக்குத் தேவையானபோது பெற்றுக்கொள்கிறது; அவை எந்தச் செயல்களையும் இயக்குவதில்லை. அனைத்து ரிசோர்ஸ்களும் `wdio://` URI ஸ்கீமைப் பயன்படுத்துகின்றன.

## ரிசோர்ஸ்கள் மற்றும் டூல்களை எப்போது பயன்படுத்துவது {#when-to-use-resources-vs-tools}

- **ரிசோர்ஸ்கள்** — நீங்கள் தொடர்புகொள்ளும்போது மாறும் சூழல் நிலை: தற்போதைய எலிமென்ட்கள், ஸ்கிரீன்ஷாட், குக்கீகள், அணுகல்தன்மை மரம் (accessibility tree). திரையில் என்ன உள்ளது என்பதைப் புரிந்துகொள்ள செயல்படுவதற்கு முன் அவற்றைப் படிக்கவும்.
- **டூல்கள்** — நிலையை மாற்றும் செயல்கள்: கிளிக் செய்தல், நேவிகேட் செய்தல், மதிப்பை அமைத்தல்.

எலிமென்ட்களைக் கண்டறிய `get_screenshot`-ஐ விட `wdio://session/current/elements`-ஐ விரும்புங்கள்; இது உடனே பயன்படுத்தக்கூடிய செலக்டர்களைத் தருகிறது மற்றும் மிகக் குறைவான டோக்கன்களையே செலவழிக்கிறது.

## செஷன் வரலாறு {#session-history}

### `wdio://sessions` {#wdiosessions}

மெட்டாடேட்டா மற்றும் படி எண்ணிக்கைகளுடன் கூடிய அனைத்து பிரவுசர் மற்றும் ஆப் செஷன்களின் குறியீட்டுப் பட்டியல்.

```json
{
  "sessions": [
    {
      "sessionId": "abc-123",
      "type": "browser",
      "startedAt": "2024-01-15T10:00:00.000Z",
      "endedAt": "2024-01-15T10:05:00.000Z",
      "stepCount": 12,
      "isCurrent": false
    }
  ]
}
```

---

### `wdio://session/current/steps` {#wdiosessioncurrentsteps}

தற்போது செயலில் உள்ள செஷனுக்கான JSON படி பதிவு. டூல் பெயர்கள், அளவுருக்கள் மற்றும் நேர முத்திரைகளுடன் பதிவுசெய்யப்பட்ட அனைத்து ஆட்டோமேஷன் படிகளையும் இது கொண்டுள்ளது.

---

### `wdio://session/current/code` {#wdiosessioncurrentcode}

தற்போது செயலில் உள்ள செஷனுக்காக உருவாக்கப்பட்ட WebdriverIO JavaScript. பதிவுசெய்யப்பட்ட படிகளிலிருந்து தானாக உருவாக்கப்படுகிறது. செஷனை மீண்டும் இயக்க இதை ஒரு WebdriverIO டெஸ்ட் கோப்பில் ஒட்டவும்.

---

### `wdio://session/{sessionId}/steps` {#wdiosessionsessionidsteps}

ID மூலம் ஒரு குறிப்பிட்ட செஷனுக்கான படி பதிவு. URI டெம்ப்ளேட் — `{sessionId}`-ஐ `wdio://sessions`-இலிருந்து பெறும் ID-ஆல் மாற்றவும்.

---

### `wdio://session/{sessionId}/code` {#wdiosessionsessionidcode}

ID மூலம் ஒரு குறிப்பிட்ட செஷனுக்காக உருவாக்கப்பட்ட WebdriverIO JavaScript. URI டெம்ப்ளேட் — `{sessionId}`-ஐ `wdio://sessions`-இலிருந்து பெறும் ID-ஆல் மாற்றவும்.

## நேரடி பக்க நிலை (தற்போதைய செஷன்) {#live-page-state-current-session}

### `wdio://session/current/elements` {#wdiosessioncurrentelements}

தற்போதைய பக்கத்தில் தொடர்புகொள்ளக்கூடிய எலிமென்ட்கள். உடனே பயன்படுத்தக்கூடிய செலக்டர்கள், எலிமென்ட் உரை மற்றும் தெரிவுநிலைத் தகவலைத் தருகிறது.

**திரையில் என்ன உள்ளது என்பதைப் புரிந்துகொள்வதற்கான முதன்மை ரிசோர்ஸ் இதுவே.** கிளிக் செய்வதற்கு அல்லது டைப் செய்வதற்கு முன் இதைப் படிக்கவும். ஸ்கிரீன்ஷாட்டை விட மிக வேகமானது மற்றும் குறைந்த செலவுடையது.

மேம்பட்ட வடிகட்டலுக்கு (viewport-only, கன்டெய்னர்கள், bounding boxes, pagination), இதற்குப் பதிலாக `get_elements` டூலைப் பயன்படுத்தவும்.

---

### `wdio://session/current/accessibility` {#wdiosessioncurrentaccessibility}

தற்போதைய பக்கத்திற்கான அணுகல்தன்மை மரம். இயல்பாக role, name, selector மற்றும் நிலை பண்புகளுடன் அனைத்து நோட்களையும் தருகிறது. பிரவுசருக்கு மட்டும். மொபைலில், `wdio://session/current/elements`-ஐப் பயன்படுத்தவும்.

```json
{
  "total": 84,
  "showing": 84,
  "hasMore": false,
  "nodes": [
    {
      "role": "button",
      "name": "Submit",
      "selector": "button.submit-btn",
      "disabled": false
    }
  ]
}
```

வடிகட்டப்பட்ட முடிவுகளுக்கு (role மூலம், pagination உடன்), `get_accessibility_tree` டூலைப் பயன்படுத்தவும். இது Electron செஷன்களுக்கு மட்டுமே பட்டியலிடப்படுகிறது; பிரவுசர்களில், `snapshot`-ஐப் பயன்படுத்தவும்.

---

### `wdio://session/current/screenshot` {#wdiosessioncurrentscreenshot}

தற்போதைய பக்கம் அல்லது திரையின் ஸ்கிரீன்ஷாட், base64-குறியாக்கப்பட்ட படமாக. தானாக அளவு மாற்றப்பட்டு (அதிகபட்சம் 2000px) சுருக்கப்படுகிறது (அதிகபட்சம் 1 MB).

காட்சி சரிபார்ப்பு அல்லது லேஅவுட் பிழைத்திருத்தத்திற்குப் பயன்படுத்தவும். எலிமென்ட்களைக் கண்டறிய, `wdio://session/current/elements`-ஐ விரும்புங்கள்.

---

### `wdio://session/current/cookies` {#wdiosessioncurrentcookies}

தற்போதைய பிரவுசர் செஷனுக்கான அனைத்து குக்கீகளும்.

```json
[
  {
    "name": "session_token",
    "value": "abc123",
    "domain": "example.com",
    "path": "/",
    "httpOnly": true,
    "secure": true
  }
]
```

---

### `wdio://session/current/tabs` {#wdiosessioncurrenttabs}

தற்போதைய செஷனில் திறந்துள்ள அனைத்து பிரவுசர் டேப்களும். பிரவுசருக்கு மட்டும்.

```json
[
  {
    "handle": "CDwindow-ABC",
    "title": "My App",
    "url": "https://example.com/dashboard",
    "isActive": true
  }
]
```

இலக்கு handle அல்லது index-ஐக் கண்டறிய `switch_tab`-க்கு முன் பயன்படுத்தவும்.

---

### `wdio://session/current/contexts` {#wdiosessioncurrentcontexts}

கிடைக்கக்கூடிய ஆட்டோமேஷன் கான்டெக்ஸ்ட்கள் (NATIVE_APP, WEBVIEW). மொபைலுக்கு மட்டும்.

```json
["NATIVE_APP", "WEBVIEW_com.example.app"]
```

---

### `wdio://session/current/context` {#wdiosessioncurrentcontext}

தற்போது செயலில் உள்ள ஆட்டோமேஷன் கான்டெக்ஸ்ட். மொபைலுக்கு மட்டும்.

```json
"NATIVE_APP"
```

---

### `wdio://session/current/app-state/{bundleId}` {#wdiosessioncurrentapp-statebundleid}

கொடுக்கப்பட்ட bundle ID-க்கான ஆப் வாழ்க்கைச் சுழற்சி நிலை. மொபைலுக்கு மட்டும். URI டெம்ப்ளேட் — `{bundleId}`-ஐ ஒரு iOS bundle ID அல்லது Android package பெயரால் மாற்றவும்.

பின்வருவனவற்றில் ஒன்றைத் தருகிறது:
- `0` — நிறுவப்படவில்லை
- `1` — இயங்கவில்லை
- `2` — பின்னணியில் இயங்குகிறது (இடைநிறுத்தப்பட்டது)
- `3` — பின்னணியில் இயங்குகிறது
- `4` — முன்புலத்தில் இயங்குகிறது

பெயரிடப்பட்ட வெளியீட்டிற்கு, இதற்குப் பதிலாக `get_app_state` டூலைப் பயன்படுத்தவும்.

---

### `wdio://session/current/geolocation` {#wdiosessioncurrentgeolocation}

`set_geolocation` மூலம் அமைக்கப்பட்ட தற்போதைய சாதன புவிஇருப்பிட மேலெழுதல்.

```json
{
  "latitude": 51.5074,
  "longitude": -0.1278,
  "altitude": 0
}
```

---

### `wdio://session/current/logs` {#wdiosessioncurrentlogs}

தற்போதைய செஷனுக்கான செஷன் பதிவுகள். பிரவுசர் கன்சோல் செய்திகள் மற்றும் JavaScript விதிவிலக்குகள் (Chromium செஷன்கள்), logcat வெளியீடு (Android), அல்லது crash/syslog (iOS) ஆகியவற்றைத் தருகிறது.

```json
{
  "type": "browser",
  "logs": [
    { "level": "SEVERE", "message": "Uncaught TypeError: ...", "source": "javascript" },
    { "level": "INFO", "message": "Page loaded", "source": "console" }
  ]
}
```

---

### `wdio://session/current/capabilities` {#wdiosessioncurrentcapabilities}

தற்போதைய செஷனுக்காக WebDriver அல்லது Appium சர்வரால் திருப்பியளிக்கப்பட்ட மூல capabilities. பிழைத்திருத்தத்திற்குப் பயன்படுத்தவும்; கிளவுட் வழங்குநர் அல்லது Appium பயன்படுத்திய இயல்புநிலைகள் உட்பட, டிரைவர் ஏற்றுக்கொண்ட உண்மையான மதிப்புகளைக் காட்டுகிறது.

## கிளவுட் வழங்குநர்கள் {#cloud-providers}

### `wdio://browserstack/local-binary` {#wdiobrowserstacklocal-binary}

BrowserStack Local பைனரிக்கான தளம் சார்ந்த பதிவிறக்க URL மற்றும் daemon அமைப்பு வழிமுறைகள். `provider: "browserstack"` உடன் `tunnel: true` அல்லது `tunnel: "external"`-ஐப் பயன்படுத்துவதற்கு முன் இதைப் படிக்கவும்; இது உங்கள் OS மற்றும் கட்டமைப்பிற்கான சரியான கட்டளைகளைக் கொண்டுள்ளது.

```json
{
  "platform": "macOS",
  "arch": "arm64",
  "downloadUrl": "https://...",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./BrowserStackLocal --key YOUR_KEY",
    "stop": "...",
    "status": "..."
  }
}
```

---

### `wdio://saucelabs/local-binary` {#wdiosaucelabslocal-binary}

Sauce Connect Proxy-க்கான தளம் சார்ந்த பதிவிறக்க URL மற்றும் daemon அமைப்பு வழிமுறைகள். `provider: "saucelabs"` உடன் `tunnel: "external"`-ஐப் பயன்படுத்துவதற்கு முன் இதைப் படிக்கவும்; `tunnel: true`-க்கு SDK தானாகவே Sauce Connect-ஐ நிர்வகிக்கிறது.

```json
{
  "platform": "Linux",
  "arch": "x64",
  "downloadUrl": "https://saucelabs.com/downloads/sc-4.9.2-linux.tar.gz",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./sc -u YOUR_USERNAME -k YOUR_ACCESS_KEY --region eu-central-1",
    "stop": "./sc --stop",
    "status": "./sc --status"
  }
}
```

---

### `wdio://testmu/local-binary` {#wdiotestmulocal-binary}

TestMu Tunnel-க்கான தளம் சார்ந்த பதிவிறக்க URL மற்றும் daemon அமைப்பு வழிமுறைகள். `provider: "testmu"` உடன் `tunnel: "external"`-க்கு மட்டுமே தேவை — `tunnel: true`-க்கு SDK தானாகவே `@lambdatest/node-tunnel` வழியாக டனலை நிர்வகிக்கிறது.

```json
{
  "platform": "Linux",
  "arch": "x64",
  "downloadUrl": "https://downloads.lambdatest.com/tunnel/v4/linux/64bit/LT_Linux.zip",
  "setup": ["step 1", "step 2", "step 3", "step 4"],
  "commands": {
    "start": "./LT --user YOUR_USERNAME --key YOUR_ACCESS_KEY",
    "stop": "./LT --user YOUR_USERNAME --key YOUR_ACCESS_KEY --stop",
    "status": "./LT --status"
  }
}
```

---

### `wdio://testingbot/local-binary` {#wdiotestingbotlocal-binary}

TestingBot Tunnel-க்கான பதிவிறக்க URL மற்றும் daemon அமைப்பு வழிமுறைகள். இந்த டனல் ஒரு cross-platform Java JAR ஆகும் (Java 11+ தேவை). `provider: "testingbot"` உடன் `tunnel: "external"`-க்கு மட்டுமே தேவை — `tunnel: true`-க்கு SDK தானாகவே `testingbot-tunnel-launcher` வழியாக டனலை நிர்வகிக்கிறது.

```json
{
  "requirement": "MUST start the TestingBot Tunnel BEFORE calling start_session with tunnel: \"external\".",
  "runtime": "Java 11+ (17 LTS recommended)",
  "downloadUrl": "https://testingbot.com/downloads/testingbot-tunnel.zip",
  "setup": [
    "1. Download: curl -O https://testingbot.com/downloads/testingbot-tunnel.zip",
    "2. Unzip: unzip testingbot-tunnel.zip",
    "3. Start: java -jar testingbot-tunnel.jar YOUR_KEY YOUR_SECRET"
  ],
  "commands": {
    "start": "java -jar testingbot-tunnel.jar YOUR_KEY YOUR_SECRET",
    "stop": "Press Ctrl+C in the tunnel terminal, or kill the java process."
  }
}
```

## WebdriverIO ஆவணங்கள் {#webdriverio-documentation}

docs ரிசோர்ஸ்கள் அதிகாரப்பூர்வ WebdriverIO ஆவணங்களை வழங்குகின்றன. இந்தத் தொகுப்பு `https://webdriver.io/llms-full.txt`-இலிருந்து பெறப்பட்டு உள்ளூரில் கேஷ் செய்யப்படுகிறது; `WDIO_MCP_CACHE_DIR` கேஷின் இருப்பிடத்தை மாற்றுகிறது. `query_docs`-இலிருந்து கிடைக்கும் பகுதி போதுமானதாக இல்லாதபோது இந்த ரிசோர்ஸ்களைப் பயன்படுத்தவும்.

### `wdio://docs/index` {#wdiodocsindex}

ஒவ்வொரு docs பக்கமும் tab-ஆல் பிரிக்கப்பட்ட வரிகளாக: தலைப்பு, மூலப் பாதை மற்றும் slug. `query_docs` மூலம் தேடுவதற்கு முன் சரியான தலைப்பை இங்கே கண்டறியவும், பின்னர் `wdio://docs/page/{slug}` மூலம் பக்கத்தைப் படிக்கவும். docs-தளப் பாதை இல்லாத பக்கங்கள் தவிர்க்கப்படுகின்றன, ஏனெனில் அவை மூன்றாம் தரப்பு package பக்கங்களின் பகுதிகளாகும், மேலும் அவற்றுக்கு slug இல்லை.

---

### `wdio://docs/page/{slug}` {#wdiodocspageslug}

URI டெம்ப்ளேட்: `{slug}`-ஐ `wdio://docs/index`-இலிருந்து பெறும் ஒரு slug-ஆல் மாற்றவும். பக்கத்தை markdown ஆகத் தருகிறது, 40,000 எழுத்துகளில் ஒரு குறிப்புடன் துண்டிக்கப்படுகிறது. slug என்பது தொடக்க `/` இல்லாத பக்கப் பாதையாகும், மீதமுள்ள ஒவ்வொரு `/`-உம் `~`-ஆல் மாற்றப்படுகிறது. எடுத்துக்காட்டாக, `/docs/appium.md` என்பது `docs~appium.md` ஆகிறது. அறியப்படாத slug ஒரு எளிய உரைச் செய்தியைத் தருகிறது.