---
id: screencast
title: அமர்வு திரைப்பதிவு (Session Screencast)
description: "DevTools screencast மூலம் உலாவி அமர்வுகளை .webm வீடியோக்களாகப் பதிவுசெய்யுங்கள், பிடிப்பு விருப்பங்களை உள்ளமைத்து வெளியீட்டுக் கோப்புகளைக் கண்டறியுங்கள்."
---

உலாவி அமர்வுகளை `.webm` வீடியோக்களாகப் பதிவுசெய்கிறது. வீடியோக்கள் DevTools UI-யில் snapshot மற்றும் DOM mutation காட்சிகளுடன் சேர்த்துக் காட்டப்படும்.

மூன்று adapter-களிலும் கிடைக்கிறது - **WebdriverIO**, **[Selenium WebDriver](/docs/devtools/selenium)**, மற்றும் **[Nightwatch.js](/docs/devtools/nightwatch#screencast)**. பிடிப்பு முறை ஒவ்வொரு framework-க்கும் மாறுபடும் (இயன்ற இடங்களில் CDP push, இல்லையெனில் polling - கீழே உள்ள [உலாவி ஆதரவு](#browser-support) பகுதியைப் பார்க்கவும்).

## டெமோ {#demo}

![Screencast Demo](/img/devtools/screencast.gif)

## அமைப்பு {#setup}

Screencast encoding-க்கு `PATH`-இல் **ffmpeg** binary தேவை. `fluent-ffmpeg` wrapper adapter-உடன் நிறுவப்படுவதால், வேறு எதையும் சேர்க்க வேண்டியதில்லை:

```sh
# ffmpeg-ஐ நிறுவவும் - https://ffmpeg.org/download.html
brew install ffmpeg        # macOS
sudo apt install ffmpeg    # Ubuntu/Debian
```

ffmpeg இல்லாமலும் recorder இயங்கும், ஆனால் encode படி ஒரு எச்சரிக்கையைப் பதிவுசெய்து எந்தக் கோப்பையும் எழுதாது.

## உள்ளமைவு {#configuration}

```ts
services: [
  [
    'devtools',
    {
      screencast: {
        enabled: true,
        captureFormat: 'jpeg',
        quality: 70,
        maxWidth: 1280,
        maxHeight: 720,
      }
    }
  ]
]
```

## விருப்பங்கள் {#options}

| விருப்பம் | வகை | இயல்புநிலை | விளக்கம் |
|---|---|---|---|
| `enabled` | `boolean` | `false` | அமர்வுப் பதிவை இயக்கு |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | Frame பட வடிவம். **Chrome/Chromium மட்டும்** - Chrome CDP வழியாக அனுப்பும் வடிவத்தைக் கட்டுப்படுத்துகிறது. Screenshot-கள் எப்போதும் PNG ஆக இருக்கும் polling முறையில் (Firefox, Safari) புறக்கணிக்கப்படும். வெளியீட்டு வீடியோ container-ஐப் பாதிக்காது, அது எப்போதும் `.webm` ஆகும் |
| `quality` | `number` | `70` | JPEG சுருக்கத் தரம் 0-100. `captureFormat: 'jpeg'` உடன் Chrome/Chromium CDP முறையில் மட்டுமே பொருந்தும் |
| `maxWidth` | `number` | `1280` | பிக்சல்களில் அதிகபட்ச frame அகலம். **Chrome/Chromium மட்டும்** - CDP வழியாக அனுப்புவதற்கு முன் Chrome frame-களை அளவிடுகிறது. Polling முறையில் புறக்கணிக்கப்படும் |
| `maxHeight` | `number` | `720` | பிக்சல்களில் அதிகபட்ச frame உயரம். **Chrome/Chromium மட்டும்** - மேலே உள்ளதைப் போலவே |
| `pollIntervalMs` | `number` | `200` | Chrome அல்லாத உலாவிகளுக்கான (polling முறை) மில்லிவினாடிகளில் screenshot இடைவெளி. குறைவான மதிப்பு = மென்மையான வீடியோ, ஆனால் சோதனை இயக்கத்தின்போது அதிக WebDriver round-trip-கள் |
| `maxBufferFrames` | `number` | `2000` | நினைவகத்தில் வைக்கப்படும் frame-களுக்கான வரம்பு. அதைத் தாண்டினால், முதல் மற்றும் கடைசி frame-களை வைத்துக்கொண்டு buffer அதே இடத்தில் மெலிதாக்கப்படும் |

## உலாவி ஆதரவு {#browser-support}

தானியங்கி முறைத் தேர்வைப் பயன்படுத்தி அனைத்து முக்கிய உலாவிகளிலும் பதிவு வேலை செய்கிறது:

| உலாவி | முறை | குறிப்புகள் |
|---|---|---|
| Chrome / Chromium / Edge | **CDP push** | Chrome, DevTools Protocol வழியாக frame-களை அனுப்புகிறது. திறமையானது - சோதனைக் கட்டளை நேரத்தில் எந்தத் தாக்கமும் இல்லை |
| Firefox / Safari / மற்றவை | **BiDi polling** | `pollIntervalMs` இடைவெளிகளில் `browser.takeScreenshot()`-ஐ அழைப்பதற்குத் திரும்புகிறது. WebDriver screenshot-கள் ஆதரிக்கப்படும் எல்லா இடங்களிலும் வேலை செய்யும்; இடைவெளிக்கு விகிதாசாரமான சிறிய கூடுதல் சுமையைச் சேர்க்கிறது |

முறைகளை மாற்ற எந்த உள்ளமைவு மாற்றமும் தேவையில்லை - service உலாவித் திறன்களைத் தானாகவே கண்டறிந்து எந்த முறை செயலில் உள்ளது என்பதைப் பதிவுசெய்கிறது.

## நடத்தை {#behaviour}

- உலாவி அமர்வு திறக்கப்படும்போது பதிவு தொடங்கி, அது மூடப்படும்போது நிறுத்தப்படும்.
- முதல் URL navigation-க்கு முன் பிடிக்கப்பட்ட தொடக்க வெற்று frame-கள் தானாகவே நீக்கப்படுவதால், வீடியோக்கள் முதல் அர்த்தமுள்ள பக்கச் செயலில் இருந்து தொடங்கும்.
- இயக்கத்தின் நடுவில் `browser.reloadSession()` அழைக்கப்பட்டால், service தற்போதைய பதிவை இறுதிசெய்து புதிய அமர்வுக்கு ஒரு புதிய பதிவைத் தொடங்கும். ஒவ்வொரு அமர்வும் அதன் சொந்த `.webm` கோப்பை உருவாக்கும்.
- பல பதிவுகள் இருக்கும்போது, அவற்றுக்கிடையே மாற DevTools UI ஒரு **Recording N** dropdown-ஐக் காட்டும்.

### வெளியீட்டுக் கோப்புகள் எங்கே சேமிக்கப்படுகின்றன {#where-output-files-land}

ஒவ்வொரு adapter-உம் ஒரு `test-results/` கோப்புறையில் எழுதுகிறது; அது அமைந்துள்ள அடிப்படை directory மாறுபடும், ஏனெனில் adapter-கள் ஒரே resolver-ஐப் பகிர்ந்துகொண்டாலும் அதற்கு வெவ்வேறு உள்ளீடுகளை வழங்குகின்றன:

| Adapter | வெளியீட்டு இருப்பிடம் |
|---|---|
| **WebdriverIO** | `wdio.conf.ts`-இல் `outputDir` வெளிப்படையாக அமைக்கப்பட்டிருந்தால் `<outputDir>/test-results/`, இல்லையெனில் `<rootDir>/test-results/` (`rootDir` என்பது config-ஐக் கொண்ட directory). வீடியோ பாதைகளைக் கட்டுப்படுத்துவதற்காக மட்டும் `outputDir`-ஐ அமைப்பதைத் தவிர்க்கவும் - WDIO worker log-களையும் அங்கே திருப்பிவிடும். |
| **Selenium** | இப்போது இயங்கிய சோதனைக் கோப்பின் directory-இல் `test-results/`, இல்லையெனில் `process.cwd()`. |
| **Nightwatch** | சோதனைக் கோப்பின் directory-இல் `test-results/`, இல்லையெனில் `nightwatch.conf.*`-ஐக் கொண்ட directory, பின்னர் `process.cwd()`. |

Symlink செய்யப்பட்ட workspace-கள் dependency கோப்புறையில் வீடியோக்களைக் கொட்டாமல் இருக்க, Selenium/Nightwatch பாதையில் `node_modules/` கீழுள்ள directory-கள் தவிர்க்கப்படுகின்றன, மேலும் எழுத முடியாத directory அடுத்த வேட்பாளருக்குத் தள்ளப்படும்.

## வெளியீட்டுக் கோப்புகள் {#output-files}

Live முறை பிடிக்கப்பட்ட தரவை WebSocket வழியாக dashboard-க்கு stream செய்கிறது மற்றும் **வட்டில் எந்த trace கோப்பையும் எழுதாது** — எடுத்துச்செல்லக்கூடிய artifact-க்கு, [trace mode](/docs/devtools/wdio/trace-mode) (`trace.zip`)-ஐப் பயன்படுத்தவும். Live முறை எழுதும் ஒரே கோப்பு screencast வீடியோ மட்டுமே, அதுவும் `screencast.enabled: true` ஆக இருக்கும்போது மட்டுமே. கோப்புப் பெயர்கள் adapter-க்கு ஏற்ப மாறுபடும் (framework பெயர் முன்னொட்டில் தோன்றும்):

| Adapter | Screencast வீடியோ |
|---|---|
| WebdriverIO | `wdio-video-{sessionId}.webm` |
| Selenium | `selenium-video-{sessionId}.webm` |
| Nightwatch | `nightwatch-video-{sessionId}.webm` |