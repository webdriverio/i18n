---
id: nightwatch
title: Nightwatch DevTools
description: "சோதனைகளை மாற்றாமலேயே Nightwatch சோதனைத் தொகுப்பில் DevTools debugging UI-ஐச் சேர்த்து, screencasts, BiDi capture மற்றும் trace mode-ஐ உள்ளமைக்கவும்."
---

[WebdriverIO DevTools](https://github.com/webdriverio/devtools)-க்கான Nightwatch adapter, Nightwatch.js சோதனைகளை மாற்றாமலேயே debug செய்ய உதவுகிறது. இது ஒரு நேரடி dashboard-ஐ வழங்குகிறது. மேலும், ஒவ்வொரு படியின் screenshot கொண்ட, மீண்டும் இயக்கக்கூடிய trace கோப்புகளையும் உருவாக்குகிறது. Browser-களில் DOM, network requests மற்றும் console-ஐயும், native Appium apps-இல் element tree-ஐயும் இது பதிவு செய்கிறது.

ஒரு சோதனை ஏன் தோல்வியடைகிறது என்பதைக் கண்டறிய [Debug Nightwatch Tests](/docs/devtools/debug-nightwatch-tests)-ஐப் பின்பற்றவும். தோல்வி உங்கள் கணினியில் நடந்தாலும் CI-இல் மட்டும் நடந்தாலும் இது பொருந்தும். ஒவ்வொரு setup மற்றும் option-க்குமான குறிப்பு ஆவணம் இந்தப் பக்கம்.

## நிறுவல் {#installation}

```bash
npm install @wdio/nightwatch-devtools
```

Node.js 22.23.4+, 24.22.1+ அல்லது 26.15.1+ மற்றும் Nightwatch 3 அல்லது அதற்குப் பிந்தைய பதிப்பு தேவை. Cucumber-க்கு, `@cucumber/cucumber` உங்கள் project-இல் நிறுவப்பட்டிருக்க வேண்டும். Adapter தனக்கென ஒரு நகலைத் தொகுக்காமல், உங்கள் நகலையே பயன்படுத்துகிறது.

## அமைப்பு {#setup}

### நிலையான Nightwatch (mocha-style) {#standard-nightwatch-mocha-style}

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  src_folders: ['tests'],

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        // network request capture-க்கு தேவை
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

உங்கள் சோதனைகளை வழக்கம் போல் இயக்கவும் - DevTools UI ஒரு புதிய browser சாளரத்தில் தானாகவே திறக்கும்:

```bash
nightwatch
```

> உங்கள் சோதனைக் கோப்புகளில் எந்த மாற்றமும் தேவையில்லை.

Live mode-இல், சோதனைகள் முடிந்த பிறகும் run திறந்தே இருக்கும். இதனால் நீங்கள் முடிவுகளை மதிப்பாய்வு செய்யலாம். Run-ஐ முடிக்க DevTools சாளரத்தை மூடவும். அல்லது Ctrl+C-ஐ அழுத்தி வெளியேறலாம்; அப்போது சாளரம் திறந்தே இருக்கும்.

### Cucumber / BDD {#cucumber--bdd}

Main export உடன் `cucumberHooksPath`-ஐயும் import செய்து, அதை Cucumber `require` option-க்கு அனுப்பவும். இது `Before` / `After` scenario hooks மற்றும் `BeforeStep` / `AfterStep` step hooks-ஐப் பதிவு செய்கிறது. இவை WebdriverIO service-இன் `beforeScenario` / `afterScenario` நடத்தையைப் பிரதிபலிக்கின்றன. ஒரு pre-quit `After` hook, ஒவ்வொரு scenario-வின் browser session இன்னும் உயிருடன் இருக்கும்போதே அதன் trace-ஐ flush செய்கிறது.

```js
// nightwatch.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default
const { cucumberHooksPath } = require('@wdio/nightwatch-devtools')

module.exports = {
  src_folders: ['features/step_definitions'],

  test_runner: {
    type: 'cucumber',
    options: {
      feature_path: 'features',
      require: [cucumberHooksPath] // <-- DevTools Cucumber hooks-ஐப் பதிவு செய்யவும்
    }
  },

  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: 'chrome',
        'goog:loggingPrefs': { performance: 'ALL' }
      },
      globals: nightwatchDevtools({ port: 3000 })
    }
  }
}
```

## உள்ளமைவு விருப்பங்கள் {#configuration-options}

| விருப்பம் | வகை | இயல்புநிலை | விளக்கம் |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | DevTools backend server-க்கான port. ஏற்கனவே பயன்பாட்டில் இருந்தால் தானாக அதிகரிக்கப்படும். |
| `hostname` | `string` | `'localhost'` | Backend server இணைக்கப்படும் hostname. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | ஒவ்வொரு session-க்குமான `.webm` வீடியோ பதிவு; live mode-இல் மட்டும். Trace mode-இல் `filmstrip` / `video`-ஐப் பயன்படுத்தவும். கீழே உள்ள [Screencast](#screencast)-ஐப் பார்க்கவும். |
| `bidi` | `boolean` | `false` | Browser console, JS exceptions மற்றும் network-க்கான WebDriver BiDi capture-ஐ இயக்குகிறது. உங்கள் capabilities-இல் `webSocketUrl: true` மற்றும் BiDi திறன் கொண்ட chromedriver தேவை. BiDi இணைக்கப்பட்டதும், ஒவ்வொரு command-க்குமான Chrome perf-log network பாதை முடக்கப்படும். இதனால் requests இருமுறை பதிவாகாது. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` DevTools UI-ஐத் திறக்கிறது. `trace` UI-ஐத் தவிர்த்து, அதற்குப் பதிலாக ஒரு portable artifact-ஐ எழுதுகிறது. [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) trace இல்லாமல் artifacts manifest-ஐ மட்டுமே எழுதுகிறது. [Trace Mode](/docs/devtools/wdio/trace-mode)-ஐப் பார்க்கவும். |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Trace artifact-இன் அமைப்பு. `mode: 'trace'` ஆக இருக்கும்போது மட்டுமே பொருந்தும். |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | ஒவ்வொரு session / spec கோப்பு / test-க்கும் ஒரு trace. `'test'` ஒவ்வொன்றையும் `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`-இல் எழுதுகிறது. `mode: 'trace'` ஆக இருக்கும்போது மட்டுமே பொருந்தும். [Trace Mode](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)-ஐப் பார்க்கவும். **எச்சரிக்கை:** BDD `describe/it` interface-இல் இது ஒரே session-scoped slice ஆகச் சுருங்குகிறது ([Per-test slicing](#per-test-slicing--the-bdd-describeit-caveat)-ஐப் பார்க்கவும்). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | எந்த traces-ஐ வைத்திருக்க வேண்டும் என்பதைத் தீர்மானிக்கிறது. `traceGranularity: 'test'` உடன் இணைந்து பயன்படும். `mode: 'trace'` ஆக இருக்கும்போது மட்டுமே பொருந்தும்; trace mode-க்கு வெளியே அமைத்தால் ஒரு எச்சரிக்கை பதிவாகும். **எச்சரிக்கை:** Nightwatch-இல் `'retain-on-failure'` மட்டுமே நம்பகமானது. `--retries` ஒரு testcase-ஐ உள்ளுக்குள் மீண்டும் இயக்கும்போது plugin-இன் per-test hooks மீண்டும் தூண்டப்படுவதில்லை. எனவே retry சார்ந்த மற்ற policies அனைத்தும் `'retain-on-failure'` போலவே செயல்படுகின்றன. |
| `filmstrip` | `boolean` | `true` | ஒவ்வொரு action-க்கும் ஒரு frame மட்டுமல்லாமல், அடர்த்தியான, தொடர்ச்சியான screencast filmstrip-ஐ trace-இல் பதிவு செய்கிறது. இதனால் trace player-இல் playback-ஐ scrub செய்ய முடியும். Session முழுவதும் screencast recorder-ஐ (Nightwatch-இல் polling mode) இயக்குகிறது. ஒரு command அல்லது per-action capture driver-ஐப் பயன்படுத்திக்கொண்டிருக்கும்போது, polling recorder அந்த tick-ஐத் தவிர்க்கிறது. புதிய frame மூன்று இடைவெளிகள் பழையதாகிவிட்டால் எப்படியும் poll செய்கிறது. எனவே அதிகபட்ச இடைவெளி சுமார் மூன்று இடைவெளிகள் மற்றும் ஒரு screenshot நேரம் ஆகும்; click, typing அல்லது capture நடக்கும்போது இது ஒருபோதும் poll செய்வதில்லை. மேலும், ஒவ்வொரு per-action capture-இன் screenshot-ஐயும் ஒரு frame ஆகச் சேர்த்துக்கொள்கிறது. எனவே அதன் polls சோதனையின் commands-க்கு முன்னால் வரிசையில் நிற்பதில்லை. `mode: 'trace'` ஆக இருக்கும்போது மட்டுமே பொருந்தும். |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Pages பயன்படுத்திய stylesheets மற்றும் fonts-ஐச் சேமிக்கிறது. இதனால் player அவற்றை site-இலிருந்து அல்லாமல் archive-இலிருந்து மீண்டும் இயக்கும். `'none'` எதையும் சேமிக்காது. படங்கள் எப்போதும் site-இலிருந்தே மீண்டும் இயக்கப்படும். `mode: 'trace'` ஆக இருக்கும்போது மட்டுமே பொருந்தும். [Trace Mode](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)-ஐப் பார்க்கவும். |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | ஒவ்வொரு test-க்குமான screenshot. Trace mode மற்றும் `traceGranularity: 'test'` இரண்டும் இருக்கும்போது மட்டும். **உருவாக்க மட்டும்** — PNG கோப்பு trace output dir-இல் எழுதப்படுகிறது (`emitArtifactsManifest: true` ஆக இருந்தால் manifest-இலும்). இது Allure-உடன் inline ஆக இணைக்கப்படுவதில்லை (கீழே உள்ள குறிப்பைப் பார்க்கவும்). |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | ஒவ்வொரு test-க்குமான video slice; கொடுக்கப்பட்ட policy-இன்படி வைத்திருக்கப்படும் (எ.கா. `'retain-on-failure'`). Trace mode மற்றும் `traceGranularity: 'test'` இரண்டும் இருக்கும்போது மட்டும். `off` அல்லாத மதிப்பு screencast recorder-ஐத் தானே தொடங்குகிறது — `filmstrip` அல்லது `screencast.enabled`-ஐத் தனியாக அமைக்கத் **தேவையில்லை**. **உருவாக்க மட்டும்** — `.webm` கோப்பு trace output dir-இல் எழுதப்படுகிறது (`emitArtifactsManifest: true` ஆக இருந்தால் manifest-இலும்). இது Allure-உடன் inline ஆக இணைக்கப்படுவதில்லை. |
| `emitArtifactsManifest` | `boolean` | `false` | `devtools-artifacts-<sessionId>.json` manifest-ஐ trace-க்கு அருகில் எழுதுகிறது. இது உருவாக்கப்பட்ட artifacts-ஐக் கண்டறிய reporters/CI பயன்படுத்தும் பொதுவான index ஆகும். **Nightwatch-இல் இதை நீங்களே இயக்க வேண்டும்** — தானாகக் கண்டறிய Nightwatch-இல் live Allure signal எதுவும் இல்லை. எனவே WDIO/Selenium போலல்லாமல், இது ஒருபோதும் தானாக இயக்கப்படாது. `mode: 'trace'` ஆக இருக்கும்போது மட்டுமே பொருந்தும். |
| `captureAssertions` | `boolean` | `true` | Assertions-ஐ trace action rows ஆகப் பதிவு செய்கிறது. இதில் `node:assert`, native `browser.assert`/`browser.verify`, negated `.not.*` matchers ஆகியவை அடங்கும். இதை முடக்க `false` என அமைக்கவும். |
| `recordOrder` | `boolean` | `false` | ஒவ்வொரு page-உம் தனது `fetch`/XHR பதில்கள், timers, animation frames மற்றும் input events-ஐ எந்த வரிசையில் பெற்றது என்பதைப் பதிவு செய்கிறது. அந்த வரிசையில் ஒவ்வொரு command எங்கே நிகழ்ந்தது என்பதையும் பதிவு செய்கிறது (இதற்கு ஒவ்வொரு command-க்கும் ஒரு கூடுதல் page call தேவை). இந்தத் தகவல் preserved test உடனும் trace கோப்புகளிலும் சேமிக்கப்படுகிறது. பின்னர் Replay network அதே வரிசையில் மீண்டும் இயக்கும். [Recording the order of page events](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)-ஐப் பார்க்கவும். |
| `maskInputs` | `boolean` | `true` | மீண்டும் இயக்கப்படும் page-இல் password fields-இன் மதிப்பை `••••` கொண்டு மாற்றுகிறது. மேலும், அவற்றில் type செய்யப்பட்டதையும், `Authorization`, `Proxy-Authorization`, `Cookie` மற்றும் `Set-Cookie` headers-இன் மதிப்புகளையும் command rows, network, console மற்றும் trace-இலிருந்து மறைக்கிறது. இது live மற்றும் trace mode இரண்டிலும் பொருந்தும். `false` இந்த இரண்டையும் முடக்குகிறது ([Password masking](/docs/devtools/dashboard#password-masking) மற்றும் [Secret redaction](/docs/devtools/dashboard#secret-redaction)-ஐப் பார்க்கவும்) |
| `maskSelectors` | `string[]` | `[]` | மீண்டும் இயக்கப்படும் page-இல், இந்த CSS selectors பொருந்தும் ஒவ்வொரு element-இன் text மற்றும் value-ஐயும், அதனுள் உள்ள அனைத்தையும் மறைக்கிறது. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Dashboard மற்றும் trace பெறும் அனைத்திலும் `••••` கொண்டு மாற்றப்படும் மதிப்புகள்: command rows, console, network, DOM, sources. இது `maskInputs` மறைக்கும் type செய்யப்பட்ட passwords-க்குக் கூடுதலானது. `{ env: 'NAME' }` தொடக்கத்தில் அந்த variable-இலிருந்து மதிப்பைப் படிக்கிறது. 4 எழுத்துகளுக்குக் குறைவான மதிப்பு ஒரு எச்சரிக்கையுடன் புறக்கணிக்கப்படும் ([Secret redaction](/docs/devtools/dashboard#secret-redaction)-ஐப் பார்க்கவும்) |

> **Nightwatch-இல் inline Allure attachment ஆதரிக்கப்படவில்லை.** அதன் அதிகாரப்பூர்வ `nightwatch-allure` reporter, run முடிந்த பிறகே (post-hoc) செயல்படுகிறது; அதில் live attach API இல்லை. மேலும், Nightwatch run-இல் `allure-js-commons`-இன் `attachment()` எதுவும் செய்வதில்லை. எனவே `screenshot` / `video` artifacts trace output dir-இல் *உருவாக்கப்படுகின்றன* (கோப்புகள், மற்றும் `emitArtifactsManifest: true` ஆக இருந்தால் artifacts manifest). ஆனால் அவை Allure test-உடன் இணைக்கப்படுவதில்லை. Per-test slicing — எனவே இந்த artifacts — Cucumber மற்றும் exports-object interfaces-இல் மட்டுமே பயனுள்ளவை. BDD `describe/it` interface-இல் இது session granularity-க்குச் சுருங்குகிறது. எனவே அங்கு per-test gate எதுவும் செய்வதில்லை.

```js
globals: nightwatchDevtools({
  port: 3000,
  hostname: 'localhost',
  screencast: { enabled: true },
  bidi: true
})
```

## Screencast {#screencast}

Browser session-இன் தொடர்ச்சியான `.webm` வீடியோவைப் பதிவு செய்யவும். ஒவ்வொரு WebDriver session-க்கும் தனிப் பதிவு உருவாகிறது. Run-இன் நடுவில் `browser.end()` அழைக்கப்படும்போதோ, Cucumber-இல் ஒவ்வொரு scenario-வுக்குப் பிறகு browser மூடப்படும்போதோ, தற்போதைய வீடியோ இறுதி செய்யப்பட்டு அடுத்த session-க்காகப் புதிய பதிவு தொடங்குகிறது. கடைசிப் பதிவு Nightwatch-இன் `after()` hook-இல் இறுதி செய்யப்படுகிறது. ஒவ்வொரு பதிவையும் Screencast tab-இன் dropdown-இலிருந்து தேர்ந்தெடுக்கலாம்.

**Polling mode மட்டும்.** WebdriverIO (`browser.getPuppeteer()`) மற்றும் Selenium (`driver.createCDPConnection`) போல, Nightwatch ஒரு நிலையான CDP escape hatch-ஐ வழங்குவதில்லை. எனவே screencast, ஒரு நிலையான இடைவெளியில் WebDriver screenshot-ஐக் கோருவதன் மூலம் frames-ஐப் பிடிக்கிறது. இந்தக் கோரிக்கை Nightwatch-இன் command queue-ஐத் தவிர்த்து, நேரடியாக WebDriver HTTP transport வழியாகச் செல்கிறது. எனவே அது ஒருபோதும் உங்கள் சோதனையின் commands-க்காகக் காத்திருப்பதில்லை. Nightwatch ஆதரிக்கும் அனைத்து browser-களிலும் இது வேலை செய்கிறது.

```js
globals: nightwatchDevtools({
  port: 3000,
  screencast: { enabled: true, pollIntervalMs: 200 }
})
```

| விருப்பம் | வகை | இயல்புநிலை | குறிப்புகள் |
|--------|------|---------|-------|
| `enabled` | `boolean` | `false` | முதன்மை switch. |
| `pollIntervalMs` | `number` | `200` | Screenshot இடைவெளி (ms). குறைந்த மதிப்பு மென்மையான வீடியோவைத் தரும், ஆனால் அதிக WebDriver round-trips தேவைப்படும். 200 ms ≈ 5 fps. |
| `captureFormat` | `'jpeg' \| 'png'` | `'jpeg'` | இறுதி `.webm` mux-க்கு முன், ffmpeg encoder-க்கு ஒவ்வொரு frame-உம் அனுப்பப்படும் pixel format. Polling mode-இல் மூல screenshots எப்போதும் PNG ஆகவே பிடிக்கப்படுகின்றன. எனவே இது capture-ஐ மாற்றுவது **இல்லை** - encoder ஒவ்வொரு frame-க்கும் பெறும் format-ஐ மட்டுமே மாற்றுகிறது. |
| `maxBufferFrames` | `number` | `2000` | நினைவகத்தில் வைக்கப்படும் frames-இன் அதிகபட்ச எண்ணிக்கை. இந்த வரம்பைத் தாண்டினால், முதல் மற்றும் கடைசி frames-ஐ வைத்துக்கொண்டு, இடையிலுள்ள frames குறைக்கப்படுகின்றன. |
| `maxWidth` / `maxHeight` / `quality` | - | - | CDP-க்கு மட்டுமான options; polling mode-இல் புறக்கணிக்கப்படும். WDIO/Selenium adapters-இன் options அமைப்புடன் ஒத்துப்போவதற்காக மட்டுமே இவை பட்டியலிடப்பட்டுள்ளன. |

**முன்தேவைகள்:** `fluent-ffmpeg` (இது ஏற்கனவே package-இன் runtime dependency) மற்றும் PATH-இல் `ffmpeg` binary. macOS: `brew install ffmpeg`. Linux: `apt install ffmpeg`. ffmpeg இல்லாவிட்டாலும் recorder இயங்கும். ஆனால் encode படி ஒரு எச்சரிக்கையைப் பதிவுசெய்து, கோப்பை எழுதாமல் தவிர்க்கும்.

**வெளியீடு:** `nightwatch-video-<sessionId>.webm` கோப்பு, இப்போது இயங்கிய test கோப்புக்கு அருகில் உள்ள `test-results/` folder-இல் எழுதப்படுகிறது. அது முடியாவிட்டால் `nightwatch.conf.*` directory-இலும், பின்னர் `process.cwd()`-இலும் எழுதப்படும். `node_modules/`-இன் கீழ் உள்ள directories தவிர்க்கப்படுகின்றன. தேர்ந்தெடுக்கப்பட்ட directory-இல் எழுத முடியாவிட்டால், கோப்பு OS temp directory-க்குச் செல்கிறது. முழுப் பாதை Nightwatch log-இல் `📹 Screencast video: <path>` என்ற வரியில் தோன்றும். வீடியோ dashboard-இன் Screencast tab-க்கும் stream செய்யப்படுகிறது.

முழு screencast அம்சக் குறிப்புக்கு (browser ஆதரவு, மூன்று adapters-இன் output பாதைகள்), [Screencast page](/docs/devtools/wdio/screencast)-ஐப் பார்க்கவும்.

## BiDi capture (விருப்பத்தேர்வு) {#bidi-capture-opt-in}

Browser console messages, JS exceptions மற்றும் network requests-க்கு WebDriver BiDi capture-ஐ இயக்கவும். இது selenium-devtools பயன்படுத்தும் அதே வழிமுறை - இரண்டு adapters-உம் `@wdio/devtools-core`-இல் உள்ள ஒரே attach logic-ஐப் பகிர்ந்துகொள்கின்றன.

```js
globals: nightwatchDevtools({
  port: 3000,
  bidi: true
})
```

Chromedriver உண்மையில் BiDi channel-ஐ வெளிப்படுத்த, உங்கள் capabilities-இல் `webSocketUrl: true`-உம் தேவை:

```js
desiredCapabilities: {
  browserName: 'chrome',
  webSocketUrl: true,                           // ← BiDi-ஐ இயக்குகிறது
  'goog:chromeOptions': { /* ... */ }
}
```

BiDi இணைக்கப்பட்டிருக்கும்போது, ஒவ்வொரு command-க்குமான Chrome performance-log network capture பாதை முடக்கப்படுகிறது. இதனால் requests dashboard-இல் இருமுறை தோன்றாது. Page செய்யும் ஒவ்வொரு `fetch` / `XMLHttpRequest` call-உம் ஒருமுறை மட்டுமே பட்டியலிடப்படுகிறது. அதன் BiDi row-இல் driver வழங்கும் timing மற்றும் headers இருக்கும். அதோடு, page-இன் சொந்த patch படித்த request மற்றும் response bodies-உம் அதே row-இல் இருக்கும்; இவற்றை BiDi தெரிவிப்பதில்லை. Redirect செய்யப்பட்ட call-இல், request body அது அனுப்பப்பட்ட row-இலும், response body அது சென்றடைந்த page-இன் row-இலும் இருக்கும். ஒரு page load அல்லது form submit-இன் row, பதிலாக வந்த HTML-ஐயும் கொண்டிருக்கும். இந்த HTML, WebDriver BiDi data collector மூலம் browser-இலிருந்து படிக்கப்படுகிறது. `webSocketUrl` இல்லையென்றாலோ, chromedriver பதிப்பு BiDi-ஐ வெளிப்படுத்தாவிட்டாலோ, attach ஒரு எச்சரிக்கையைப் பதிவு செய்கிறது; perf-log fallback தொடர்ந்து வேலை செய்கிறது. Inject செய்யப்பட்ட collector-உம் ஒவ்வொரு request-ஐயும் பட்டியலிடுகிறது. இதற்கு அது page-இன் சொந்த இரண்டு மூலங்களைப் பயன்படுத்துகிறது:

- `fetch` / `XMLHttpRequest` calls அதன் patch வழியாகப் பதிவாகின்றன. இவற்றில் method, headers, status மற்றும் body இருக்கும்.
- மற்ற அனைத்து loads-உம் page-இன் Resource Timing buffer-இலிருந்து வருகின்றன. இவற்றில் timing மற்றும் size இருக்கும்.

Chrome-இல், performance log பின்னர் அந்த Resource Timing rows-இல் headers மற்றும் status-ஐச் சேர்க்கிறது. Safari-இலும், Appium வழங்கும் எந்த session-இலும், இந்த rows page பார்த்தபடியே headers, bodies இல்லாமல் இருக்கும்; Safari-இல் status-உம் இருக்காது. [Network Logs](/docs/devtools/wdio/network-logs#without-webdriver-bidi)-ஐப் பார்க்கவும்.

**`bidi: true` இல்லாவிட்டாலும் `webSocketUrl: true`-ஐ அமைக்கவும்.** இது அமைக்கப்பட்டிருந்தால், adapter ஒவ்வொரு page-இலும் document தொடங்கும்போதே தனது page collector-ஐப் பதிவு செய்கிறது. இதனால் navigations முழுவதும் DOM time-travel துல்லியமாக இருக்கும். இது இல்லாவிட்டால், adapter ஒவ்வொரு navigation-க்குப் பிறகே collector-ஐ inject செய்கிறது. அப்போது புதிய page-இன் முதல் சில தருணங்கள் தவறவிடப்படலாம்.

## நேரடி WebDriver reads மற்றும் remote grids {#direct-webdriver-reads-and-remote-grids}

Plugin செய்யும் சில reads, Nightwatch-இன் command queue வழியாகச் செல்லாமல், WebDriver HTTP transport மூலம் நேரடியாக driver-க்குச் செல்கின்றன. அவை: page collector-இன் probes மற்றும் drains, per-action snapshot probes மற்றும் screenshots, screencast-இன் screenshots, மற்றும் BiDi இல்லாத session-இல் Chrome-இன் performance log. ஒரு test command இயங்கிக்கொண்டிருக்கும்போது queue வழியாக வேறொரு command அனுப்பப்பட்டால், அது அந்த test command-இன் ஒரு பகுதியாகிவிடும். அப்போது test command முடிவதற்கு முன்பே அதன் `await` திரும்பிவிடும். இதைத் தவிர்க்கவே இந்த reads queue-இல் சேர்வதில்லை; எனவே அவை எந்த test command-ஐயும் இடையில் துண்டிப்பதில்லை.

இவை Nightwatch-க்கு உள்ளமைக்கப்பட்ட அதே connection-ஐப் பயன்படுத்துகின்றன. `webdriver.ssl` அமைக்கப்பட்டிருந்தால், அல்லது அது அமைக்கப்படாமல் port 443 ஆக இருந்தால், https பயன்படுத்தப்படும். `webdriver.username` மற்றும் `webdriver.access_key` இருந்தால், அவற்றிலிருந்து basic authentication பயன்படுத்தப்படும். எனவே https-இல் இயங்கும் அல்லது credentials தேவைப்படும் remote grid-க்கு, plugin-க்காகக் கூடுதல் உள்ளமைவு எதுவும் தேவையில்லை.

## Trace mode {#trace-mode}

இது headless capture முறை — DevTools UI சாளரம் எதுவும் திறக்காது. Session முடிவில், adapter ஒரு portable `trace-<sessionId>.zip`-ஐ (அல்லது directory-ஐ) `test-results/` folder-இல் எழுதுகிறது. இந்த folder, தீர்மானிக்கப்பட்ட test / config directory-க்கு அருகில் இருக்கும். இதன் வடிவம் WebdriverIO trace artifact-இன் வடிவத்தைப் போன்றதே.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // விருப்பத்தேர்வு; இயல்புநிலை 'zip'
})
```

### Granularity மற்றும் Cucumber {#granularity-and-cucumber}

ஒரு artifact எதை உள்ளடக்குகிறது என்பதை `traceGranularity` தீர்மானிக்கிறது — `'session'` (இயல்புநிலை), `'spec'`, அல்லது `'test'`.

Nightwatch ஒவ்வொரு Cucumber scenario-வுக்குப் பிறகும் browser-ஐ மூடுகிறது. `'session'` trace இவை அனைத்தையும் உள்ளடக்குகிறது: முழு run-க்கும் ஒரே zip, அதில் ஒவ்வொரு scenario-வும் அதன் feature-இன் கீழ் nest செய்யப்பட்டிருக்கும். `'test'` ஒவ்வொரு scenario-வுக்கும் ஒரு zip-ஐ அதற்கான தனி folder-இல் எழுதுகிறது. Cucumber-க்கு இதுவே பரிந்துரைக்கப்படுகிறது: artifacts சிறியதாக இருக்கும், மேலும் `tracePolicy` retention இந்த granularity-ஐயே அடிப்படையாகக் கொண்டது.

```js
globals: nightwatchDevtools({
  mode: 'trace',
  traceGranularity: 'test'  // ஒவ்வொரு Cucumber scenario-க்கும் ஒரு trace
})
```

BDD `describe/it` interface-இல், `'test'` ஒரே session-scoped slice ஆகச் சுருங்குகிறது. காரணம்: Nightwatch ஒவ்வொரு `it()`-ஐயும் உள்ளுக்குள் இயக்குகிறது, ஆனால் plugin-இன் per-test hook-ஐ ஒரு module-க்கு ஒருமுறை மட்டுமே தூண்டுகிறது. இருந்தாலும், action tree ஒவ்வொரு `it`-ஐயும் தனி group ஆகவே காட்டுகிறது.

Trace mode-இல் backend port-bind மற்றும் UI சாளரம் தவிர்க்கப்படுகின்றன. `screencast.enabled` புறக்கணிக்கப்படுகிறது; வேறு எதற்கும் recorder தேவைப்படாவிட்டால் ஒரு எச்சரிக்கை பதிவாகும். அதற்குப் பதிலாக, trace mode இயல்பாக அடர்த்தியான `filmstrip`-ஐப் பதிவு செய்கிறது. Screencast tuning fields (`pollIntervalMs`, `captureFormat`, `maxBufferFrames`) அந்த recorder-க்கும் பொருந்தும். முழு அம்சக் குறிப்புக்கு (artifact உள்ளடக்கம், viewer, mobile testing, `zip` அல்லது `ndjson-directory`-ஐ எப்போது தேர்வு செய்வது), [Trace Mode page](/docs/devtools/wdio/trace-mode)-ஐப் பார்க்கவும்.

Trace-mode run-இல் `DEVTOOLS_CAPTURE_TIMING=1` அமைத்தால், ஒவ்வொரு per-action capture-க்கும் ஆகும் நேரம் அளக்கப்படும். Trace எழுதப்படும்போது, run ஒவ்வொரு probe-க்குமான அட்டவணையை stderr-இல் அச்சிடுகிறது. மூல records-ஐ trace-க்கு அருகில் உள்ள `capture-timing-<pid>.ndjson` கோப்பில் சேர்க்கிறது. இது நேரத்தை அளவிட மட்டுமே செய்கிறது; [Measuring capture cost](/docs/devtools/wdio/trace-mode#measuring-capture-cost)-ஐப் பார்க்கவும்.

Nightwatch, WebdriverIO மற்றும் Selenium adapters பயன்படுத்தும் அதே trace pipeline-ஐப் பகிர்ந்துகொள்கிறது. எனவே எந்த adapter உருவாக்கியிருந்தாலும் artifact வடிவம் ஒன்றாகவே இருக்கும். ஒரு Nightwatch trace, ஒவ்வொரு action-க்குமான முழு capture-ஐக் கொண்டுள்ளது: ஒரு screenshot, depth-indented accessibility-tree snapshot, interactable-element பட்டியல், மற்றும் Markdown transcript. எனவே `show-trace` player-இல் திறக்கும்போது பின்வருபவை கிடைக்கும்:

- DOM/snapshot time-travel
- **A11y**, **Transcript** மற்றும் **Errors** tabs (தோல்விகளிலிருந்து நேரடியாக source-க்குச் செல்லும் வசதியுடன்)
- pick-locator element overlay
- Cucumber-க்கு, **Feature → Scenario** nesting

Steps live dashboard-இல் கண்காணிக்கப்படுகின்றன. ஆனால் trace-இல் அவை இன்னும் தனி groups ஆக nest செய்யப்படவில்லை. நகலெடுக்கப்படும் locators, Nightwatch இயல்பாகப் படிக்கும் plain CSS-க்கே முன்னுரிமை தருகின்றன. தனித்துவமான CSS selector இல்லாதபோது மட்டுமே player XPath-ஐ வழங்குகிறது; அப்போது அதனுடன் `useXpath()` / `locateStrategy: 'xpath'` என்ற குறிப்பும் இருக்கும்.

`@wdio/nightwatch-devtools` உடன் வரும் `show-trace` bin மூலம் ஒரு trace-ஐத் திறக்கவும் (கூடுதல் dependency தேவையில்லை):

```sh
npx show-trace test-results/trace-<sessionId>.zip   # adapter நிறுவப்பட்ட ஒரு project-இல்
npx show-trace test-results/                        # per-test zips கொண்ட ஒரு folder, test வாரியாகப் பட்டியலிடப்படும்
pnpm show-trace test-results/trace-<sessionId>.zip  # devtools monorepo-இலிருந்து
```

முழு விளக்கம் மற்றும் keyboard shortcuts-க்கு [Trace Player](/docs/devtools/trace-player) பக்கத்தைப் பார்க்கவும்.

எதையும் நிறுவாமல் ஒரு trace-ஐத் திறக்க, அல்லது அதற்கான link-ஐப் பகிர, [trace.webdriver.io](https://trace.webdriver.io)-இல் உள்ள [hosted player](/docs/devtools/trace-player#hosted-player)-ஐப் பயன்படுத்தவும். அது உங்கள் browser tab-இலேயே zip-ஐ parse செய்கிறது; எதையும் upload செய்வதில்லை. `?trace=<url>` மூலம் ஒரு URL-இலிருந்து zip-ஐத் திறக்கலாம். ஒரு [link](/docs/devtools/trace-player#links), திறக்க வேண்டிய action மற்றும் tab-ஐயும் குறிப்பிடலாம்.

### Per-test slicing & BDD `describe/it` எச்சரிக்கை {#per-test-slicing--the-bdd-describeit-caveat}

Per-test options — `traceGranularity: 'test'`, மற்றும் அதனுடன் இணைந்து பயன்படும் `tracePolicy`, `screenshot`, `video` — ஒவ்வொரு test-இன் slice-ஐயும் பிரிக்க ஒரு per-test hook தேவைப்படுகிறது. **exports-object (mocha-style)** interface-உம் **Cucumber**-உம் (per-scenario hooks) அத்தகைய hook-ஐ வழங்குகின்றன. எனவே அவற்றில் உண்மையான per-test slicing கிடைக்கிறது. **BDD `describe/it`** interface இதற்கு விதிவிலக்கு. Nightwatch ஒவ்வொரு `it()`-ஐயும் உள்ளுக்குள் இயக்கினாலும், plugin-இன் per-test hook-ஐ ஒரு module-க்கு ஒருமுறை மட்டுமே தூண்டுகிறது. எனவே `traceGranularity: 'test'` ஒரே **session-scoped** slice ஆகச் சுருங்குகிறது; அது முதல் test-இன் பெயரில் பதிவாகிறது. Artifacts manifest ஒவ்வொரு testcase-ஐயும் அதன் சரியான நிலையுடன் பட்டியலிடுகிறது; per-test slice/artifact பிரிப்பு மட்டுமே சுருங்குகிறது. Session- மற்றும் spec-granularity traces இதனால் பாதிக்கப்படுவதில்லை.

## எடுத்துக்காட்டுகள் {#examples}

செயல்படும் எடுத்துக்காட்டுகள் repo-இன் top-level `examples/` directory-இல் உள்ளன. முதலில் workspace-ஐ ஒருமுறை build செய்யவும் (`pnpm install && pnpm build`). பின்னர் repo root-இலிருந்து இயக்கவும்:

| Directory | Runner | கட்டளை |
|-----------|--------|---------|
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) | Nightwatch BDD `describe/it` (இயல்பாக trace mode; UI-க்கு `DEVTOOLS_MODE=live`) | `pnpm demo:nightwatch` (`pnpm demo:nightwatch:retry` கூடுதலாக `--retries 1`-ஐச் சேர்க்கிறது) |
| [`examples/nightwatch/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch/cucumber) | Nightwatch + Cucumber | `pnpm --filter @wdio/nightwatch-devtools example:cucumber` |
| [`examples/nightwatch/`](https://github.com/webdriverio/devtools/tree/main/examples/nightwatch) (`nightwatch.mobile.conf.cjs`) | Appium (Android Clock app; `DEVTOOLS_MOBILE_PLATFORM=ios` உடன் iOS Settings) | `pnpm demo:nightwatch:mobile` |

## Mobile (Appium) {#mobile-appium}

Appium sessions live மற்றும் trace mode இரண்டிலும் பதிவு செய்யப்படுகின்றன. `selenium`-இன் கீழ் Appium-ஐ `use_appium: true`, `start_process: false` மற்றும் `default_path_prefix: ''` உடன் அறிவிக்கவும். Native app-க்கு `browserName: null` என அமைக்கவும். இல்லாவிட்டால் Nightwatch தானாக Firefox-ஐ நிரப்பிவிடும்; அப்போது adapter அந்த session-இல் ஒரு web page இருப்பதாகக் கருதும். Appium BiDi-ஐ வழங்காததால் `bidi`-ஐ முடக்கியே வைக்கவும். Native app-இன் network-ஐப் பதிவு செய்ய, `desiredCapabilities`-இல் `'appium:intercept': true` என அமைத்து, Appium-இல் appium-interceptor plugin-ஐ இயக்கவும். [Native app network](/docs/devtools/mobile#native-app-network)-ஐப் பார்க்கவும்.

```js
// nightwatch.mobile.conf.cjs
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
  selenium: {
    start_process: false,
    use_appium: true,
    host: '127.0.0.1',
    port: 4723,
    default_path_prefix: ''
  },
  test_settings: {
    default: {
      desiredCapabilities: {
        browserName: null,
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2'
      },
      globals: nightwatchDevtools({ mode: 'trace', bidi: false })
    }
  }
}
```

Native sessions-இல் DOM இல்லை. அவை commands, screenshots மற்றும் element data-வை platform-இன் XML tree-இலிருந்து பதிவு செய்கின்றன. Trace mode-இல், ஒவ்வொரு action-இன் element பட்டியலும் accessibility tree-உம் app-இன் page source-இலிருந்து உருவாக்கப்படுகின்றன. இந்த page source, screenshot எடுக்கப்படும் அதே நேரத்தில் படிக்கப்படுகிறது. iOS-இல் capture நேரத்தின் பெரும்பகுதி இதற்கே செலவாகிறது. Hybrid app-இன் webview-உம் native ஆகவே பதிவு செய்யப்படுகிறது. இதை `pnpm demo:nightwatch:mobile` மூலம் முயற்சிக்கலாம். இந்தக் கட்டளையை devtools repo-இன் build செய்யப்பட்ட checkout-இன் root-இலிருந்து இயக்கவும் (setup படிகள் [Running an example](/docs/devtools/mobile#running-an-example)-இல் உள்ளன). முழு mobile குறிப்புக்கு [Mobile Testing page](/docs/devtools/mobile)-ஐப் பார்க்கவும்.

## அம்சங்கள் {#features}

Nightwatch adapter, WebdriverIO வழங்கும் அதே DevTools UI அனுபவத்தை வழங்குகிறது. கீழே உள்ள ஒவ்வொரு அம்சமும் அடிப்படை `globals: nightwatchDevtools({ port: 3000 })` setup உடனேயே தானாகப் பதிவு செய்யப்படுகிறது; ஒவ்வொரு அம்சத்துக்கும் தனி config தேவையில்லை. Network logs-க்கு மட்டும் கூடுதலாக `'goog:loggingPrefs': { performance: 'ALL' }` தேவை; இது [Setup](#setup)-இல் காட்டப்பட்டுள்ளது. ஒவ்வொரு link-உம் அந்த அம்சத்தின் முழுக் குறிப்புக்குச் செல்கிறது.

- **[Interactive Test Rerunning & Visualization](/docs/devtools/wdio/interactive-test-rerunning)** - நேரடி browser previews, ஒவ்வொரு command-க்குமான screenshots, மற்றும் ஒரே click-இல் test/suite-ஐ மீண்டும் இயக்கும் வசதி
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** - தோல்வியடையும் test-ஐ snapshot எடுத்து, மீண்டும் இயக்கி, இரண்டு runs-ஐயும் அருகருகே diff செய்யவும். Nightwatch-இல் rerun செய்யும்போது, `DEVTOOLS_RERUN_LABEL` அமைக்கப்பட்டு உங்கள் config மீண்டும் தொடங்கப்படுகிறது; அந்த test மட்டும் வடிகட்டி இயக்கப்படுகிறது. இதற்கு, கண்டறியக்கூடிய `nightwatch.conf.*` தேவை. அது இல்லாவிட்டால் plugin எச்சரிக்கை காட்டும்; rerun கிடைக்காது
- **[Multi-Framework Support](/docs/devtools/wdio/multi-framework-support)** - Standard (mocha-style) மற்றும் Cucumber/BDD runners
- **[Console Logs](/docs/devtools/wdio/console-logs)** - Browser console output-ஐப் பதிவு செய்து ஆய்வு செய்யவும் (`bidi: true` உடன் நிகழ்நேரத்தில்)
- **[Network Logs](/docs/devtools/wdio/network-logs)** - API calls மற்றும் network செயல்பாட்டைக் கண்காணிக்கவும்
- **[Metadata](/docs/devtools/wdio/metadata)** - ஒவ்வொரு browser session-க்குமான session capabilities, சூழல், மற்றும் timing
- **[TestLens](/docs/devtools/wdio/testlens)** - எந்த command-இலிருந்தும், அதைத் தூண்டிய source வரிக்கு நேரடியாகச் செல்லவும்
- **[Session Screencast](/docs/devtools/wdio/screencast)** - Browser session-இன் தொடர்ச்சியான `.webm` பதிவு
- **[Trace Mode](/docs/devtools/wdio/trace-mode)** - Portable `trace.zip`-ஐ உருவாக்கும் headless capture (UI சாளரம் இல்லை)

தனக்கென options கொண்ட ஒரே அம்சம் Screencast மட்டுமே (முழுப் பட்டியல் [Screencast](#screencast)-இன் கீழ் உள்ளது):

```js
globals: nightwatchDevtools({ port: 3000, screencast: { enabled: true, pollIntervalMs: 200 } })
```

## வரம்புகள் {#limitations}

Nightwatch, WebdriverIO அளவுக்கு ஆழமான framework hooks-ஐ வழங்குவதில்லை. எனவே WDIO DevTools service-இலிருந்து சில வேறுபாடுகள் உள்ளன:

| வரம்பு | விவரம் |
|-----------|--------|
| Native command hooks இல்லை | Nightwatch-இல் `beforeCommand` / `afterCommand` hook இல்லை. அதற்குப் பதிலாக, commands ஒரு browser proxy wrapper மூலம் இடைமறிக்கப்படுகின்றன. |
| வரையறுக்கப்பட்ட test context | `browser.currentTest`, WDIO runner context-ஐ விடக் குறைவான metadata-வையே வழங்குகிறது. Test பெயர்கள் மற்றும் கோப்புப் பாதைகளைக் கண்டறியக் கூடுதல் heuristics தேவைப்படுகின்றன. |
| தட்டையான suite nesting | Nightwatch பல அடுக்கு nested `describe` blocks-ஐ இயல்பாக ஆதரிப்பதில்லை. Plugin அதிகபட்சம் இரண்டு நிலைகளை மட்டுமே காட்டுகிறது. |
| முடிவுகள் தாமதமாகக் கிடைக்கும் | Test முடிவுகள் `afterEach`-இல் மட்டுமே இறுதி செய்யப்படுகின்றன; test நடந்துகொண்டிருக்கும்போது அவை கிடைக்காது. |
| Screencast polling mode-இல் மட்டும் | WDIO (`browser.getPuppeteer()` வழியாக CDP push) மற்றும் Selenium (`driver.createCDPConnection` வழியாக CDP push) போலல்லாமல், Nightwatch-இல் நிலையான CDP escape hatch இல்லை. எனவே WebDriver screenshot endpoint-ஐ poll செய்வதன் மூலம் frames பிடிக்கப்படுகின்றன. Nightwatch ஆதரிக்கும் அனைத்து browser-களிலும் இது வேலை செய்கிறது. ஒவ்வொரு frame-க்கும் ஒரு சிறிய செலவு உண்டு; அது polling இடைவெளிக்கு ஏற்ப மாறும். |
| Per-test trace slicing (BDD `describe/it`) | BDD interface, plugin-இன் per-test hook-ஐ ஒரு module-க்கு ஒருமுறை மட்டுமே தூண்டுகிறது. எனவே `traceGranularity: 'test'` ஒரே session-scoped slice ஆகச் சுருங்குகிறது. exports-object (mocha-style) மற்றும் Cucumber interfaces-இல் உண்மையான per-test slicing கிடைக்கிறது. [Per-test slicing](#per-test-slicing--the-bdd-describeit-caveat)-ஐப் பார்க்கவும். |
| Retry சார்ந்த retention | `tracePolicy: 'retain-on-failure'` மட்டுமே நம்பகமானது. Retry சார்ந்த மற்ற policies அனைத்தும் `'retain-on-failure'` போலவே செயல்படுகின்றன. |
| Element waits-இல் polls தெரிவதில்லை | ஒரு `waitForElement*` wait, அதன் கீழ் எதுவும் nest செய்யப்படாத ஒரே row ஆகத் தோன்றும். காரணம்: Nightwatch தனது சொந்த transport வழியாக element-க்காக poll செய்கிறது; அதை plugin பார்ப்பதில்லை. ஆனால் ஒரு `waitUntil` row, அதன் condition அனுப்பிய commands-ஐத் தன் கீழ் nest செய்கிறது. [Waits](/docs/devtools/wdio/trace-mode#waits)-ஐப் பார்க்கவும். |
| இயங்காத wait தோல்வியடைந்த row ஆகக் காட்டப்படும் | Nightwatch அனைத்து commands-ஐயும் முன்கூட்டியே queue செய்கிறது. எனவே தோல்வியடையும் `assert`-க்குப் பின்னால் queue செய்யப்பட்ட wait ஒருபோதும் இயங்காது. அத்தகைய row, வெற்றிபெற்றது போலத் தோற்றமளிக்காமல் இருக்க, test முடிவில் "did not run" எனத் தோல்வியடைந்ததாக மூடப்படுகிறது. |
| உருவாக்க மட்டுமே செய்யப்படும் trace artifacts | Per-test `screenshot` / `video` கோப்புகள் trace output dir-இல் எழுதப்படுகின்றன (`emitArtifactsManifest: true` ஆக இருந்தால் manifest-இலும்). ஆனால் அவை Allure-உடன் inline ஆக இணைக்கப்படுவதில்லை — Nightwatch-இல் live Allure attach API இல்லை. |

ஒட்டுமொத்தமாக, WebdriverIO DevTools service-உடனான அம்ச இணைநிலை தோராயமாக **80-90%** ஆகும்.