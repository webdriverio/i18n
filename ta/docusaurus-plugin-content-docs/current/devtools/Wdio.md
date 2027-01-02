---
id: wdio
title: WebDriverIO DevTools
description: "DOM மறுஇயக்கம், திரைப்பிடிப்புகள், நெட்வொர்க் மற்றும் கன்சோல் பதிவு, ஸ்கிரீன்காஸ்ட்கள் மூலம் சோதனைகளை டீபக் செய்ய WebdriverIO DevTools சேவையை நிறுவி உள்ளமைக்கவும்."
---

WebdriverIO சோதனைகளை டீபக் செய்வதற்கான ஒரு WebdriverIO சேவை: நேரலை டாஷ்போர்டும், மீண்டும் இயக்கக்கூடிய trace கோப்புகளும் இதில் உள்ளன. அவை ஒவ்வொரு படியின் திரைப்பிடிப்பையும், உலாவிகளில் DOM, நெட்வொர்க் கோரிக்கைகள் மற்றும் கன்சோலையும், நேட்டிவ் Appium செயலிகளில் element tree-ஐயும் கொண்டிருக்கும். இது ஒவ்வொரு அமர்வின் ஸ்கிரீன்காஸ்டையும் பதிவு செய்கிறது, மேலும் டாஷ்போர்டிலிருந்து ஒரு தனிச் சோதனையை மீண்டும் இயக்க அனுமதிக்கிறது.

## நிறுவுதல் {#installation}

```sh
npm install @wdio/devtools-service --save-dev
```

Node.js 22.23.4+, 24.22.1+ அல்லது 26.15.1+ தேவை, மேலும் WebdriverIO v9-உம் தேவை.

## பயன்பாடு {#usage}

### Test Runner {#test-runner}

```ts
// wdio.conf.ts
export const config = {
  services: ['devtools'],
}
```

### Standalone {#standalone}

```ts
import { remote } from 'webdriverio'
import { setupForDevtools } from '@wdio/devtools-service'

const browser = await remote(setupForDevtools({
  capabilities: { browserName: 'chrome' }
}))
await browser.url('https://example.com')
await browser.deleteSession()
```

WebDriver BiDi கொண்ட உலாவி அமர்வு தேவை (Chrome 114+, Firefox 130+); இதை WebdriverIO தானாகவே இயக்குகிறது. Appium அமர்வுகள் அதைச் சார்ந்த பக்கப் பதிவைத் தவிர்க்கின்றன; Appium capability தொகுதியில் `'wdio:enforceWebDriverClassic': true` என அமைக்கவும் ([Mobile Testing](/docs/devtools/mobile) பார்க்கவும்).

## சேவை விருப்பங்கள் {#service-options}

```ts
services: [['devtools', options]]
```

| விருப்பம் | வகை | இயல்புநிலை | விளக்கம் |
|---|---|---|---|
| `port` | `number` | `3000` (அது பயன்பாட்டில் இருந்தால் காலியான port பயன்படுத்தப்படும்) | DevTools UI சர்வர் கேட்கும் port |
| `hostname` | `string` | `'localhost'` | DevTools UI சர்வர் இணையும் hostname |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600x1200 | DevTools UI சாளரத்தைத் திறக்கப் பயன்படும் capabilities |
| `warmReruns` | `boolean` | `true` | டாஷ்போர்டின் மறுஇயக்கங்களை ஒவ்வொரு spec கோப்புக்கும் திறந்த நிலையில் வைக்கப்பட்ட உலாவி அமர்வில் இயக்கும் ([Interactive Test Rerunning பார்க்கவும்](/docs/devtools/wdio/interactive-test-rerunning)) |
| `screencast` | `ScreencastOptions` | - | அமர்வு வீடியோ பதிவு ([Screencast பார்க்கவும்](/docs/devtools/wdio/screencast)) |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` DevTools UI-ஐத் திறக்கும்; `trace` அதைத் தவிர்த்து, அதற்குப் பதிலாக எடுத்துச் செல்லக்கூடிய artifact-ஐ எழுதும்; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) OpenTelemetry push-க்காக artifacts manifest-ஐ மட்டும் எழுதும் ([Trace Mode பார்க்கவும்](/docs/devtools/wdio/trace-mode)) |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Trace artifact அமைப்பு — ஒற்றை archive அல்லது பிரிக்கப்பட்ட directory. `mode: 'trace'` இருக்கும்போது மட்டுமே பொருந்தும் |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | ஒவ்வொரு session / spec கோப்பு / test-க்கும் ஒரு trace. `'test'` ஒவ்வொன்றையும் `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`-இல் எழுதும். `mode: 'trace'` இருக்கும்போது மட்டுமே பொருந்தும் ([Trace Mode பார்க்கவும்](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity)) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | எந்த trace-களை வைத்திருக்க வேண்டும். `traceGranularity: 'test'` உடன் இணைந்து செயல்படும். `mode: 'trace'` இருக்கும்போது மட்டுமே பொருந்தும் |
| `filmstrip` | `boolean` | `true` | Player-இல் மென்மையாக நகர்த்திப் பார்க்கக்கூடிய playback-க்காக, அடர்த்தியான, தொடர்ச்சியான screencast filmstrip-ஐ trace-*இனுள்* பதிவு செய்கிறது: ஒவ்வொரு action-க்கான frames-உடன் அடர்த்தியான frames, export-இன் போது குறைக்கப்பட்டு content-addressed செய்யப்படுகின்றன. Screencast recorder-ஐ இயக்குகிறது (Chrome-இல் CDP push, மற்ற இடங்களில் polling). ஒரு command அல்லது per-action capture driver-ஐப் பிடித்திருக்கும்போது polling recorder ஒரு tick-ஐத் தவிர்க்கிறது (மிகப் புதிய frame மூன்று இடைவெளிகள் பழமையானதும் எப்படியும் poll செய்யும், எனவே அதிகபட்ச இடைவெளி சுமார் மூன்று இடைவெளிகளும் ஒரு திரைப்பிடிப்பும்; click, typing அல்லது capture நடக்கும்போது ஒருபோதும் இல்லை), மேலும் ஒவ்வொரு per-action capture-இன் திரைப்பிடிப்பையும் ஒரு frame-ஆக வைத்துக்கொள்கிறது, எனவே அதன் polls சோதனைக்கு முன் வரிசையில் நிற்பதில்லை. `mode: 'trace'` இருக்கும்போது மட்டுமே பொருந்தும் |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | பக்கங்கள் பயன்படுத்திய stylesheets மற்றும் fonts-ஐச் சேமிக்கிறது, இதனால் player அவற்றை தளத்திலிருந்து அல்லாமல் archive-இலிருந்து மீண்டும் இயக்குகிறது; `'none'` எதையும் சேமிக்காது. படங்கள் எப்போதும் தளத்திலிருந்தே மீண்டும் இயக்கப்படும். `mode: 'trace'` இருக்கும்போது மட்டுமே பொருந்தும் ([Trace Mode பார்க்கவும்](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources)) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | ஒவ்வொரு test-க்குமான திரைப்பிடிப்பு, Allure-இல் inline-ஆக இணைக்கப்படும் (`image/png`). `mode: 'trace'` + `traceGranularity: 'test'` தேவை |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | ஒவ்வொரு test-க்குமான screencast வீடியோ, கொடுக்கப்பட்ட policy-ன்படி வைக்கப்பட்டு Allure-இல் inline-ஆக இணைக்கப்படும் (`video/webm`). `mode: 'trace'` + `traceGranularity: 'test'` தேவை |
| `emitArtifactsManifest` | `boolean` | `false` | `devtools-artifacts-<sessionId>.json`-ஐ எழுதுகிறது — உருவாக்கப்பட்ட ஒவ்வொரு artifact-இன் பொதுவான index மற்றும் ஒவ்வொரு test-இன் நிலை, reporters/CI-க்காக. Config-இல் `@wdio/allure-reporter` இருந்தால் தானாக இயக்கப்படும், `otel` மூலம் கட்டாயமாக இயக்கப்படும். Live mode-இல் புறக்கணிக்கப்படும்; telemetry mode எப்போதும் இதை எழுதும் |
| `captureAssertions` | `boolean` | `true` | Assertions-ஐ trace action வரிகளாகப் பதிவு செய்யும் — `node:assert` மற்றும் வெற்றிபெறும்/தோல்வியடையும் `expect(...)` matchers. விலக `false` என அமைக்கவும் |
| `recordOrder` | `boolean` | `false` | ஒவ்வொரு பக்கமும் தனது `fetch`/XHR பதில்கள், timers, animation frames மற்றும் input events-ஐ எந்த வரிசையில் பெற்றது என்பதையும், ஒவ்வொரு command அதில் எங்கே வந்தது என்பதையும் பதிவு செய்யும் (ஒவ்வொரு command-க்கும் ஒரு கூடுதல் page call); இது பாதுகாக்கப்பட்ட test-உடனும் trace கோப்புகளிலும் வைக்கப்படும்; பின்னர் Replay network அந்த வரிசையில் மீண்டும் இயக்கும் ([பக்க நிகழ்வுகளின் வரிசையைப் பதிவு செய்தல் பார்க்கவும்](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events)) |
| `maskInputs` | `boolean` | `true` | மீண்டும் இயக்கப்படும் பக்கத்தில் password fields-இன் மதிப்பை `••••` என மாற்றுகிறது, மேலும் அவற்றில் தட்டச்சு செய்யப்பட்டவற்றையும் `Authorization`, `Proxy-Authorization`, `Cookie` மற்றும் `Set-Cookie` headers-இன் மதிப்புகளையும் command வரிகள், network, console மற்றும் trace-இலிருந்து மறைக்கிறது — live மற்றும் trace mode இரண்டிலும். `false` இரண்டையும் அணைக்கும் ([Password masking](/docs/devtools/dashboard#password-masking) மற்றும் [Secret redaction](/docs/devtools/dashboard#secret-redaction) பார்க்கவும்) |
| `maskSelectors` | `string[]` | `[]` | மீண்டும் இயக்கப்படும் பக்கத்தில், இந்த CSS selectors பொருந்தும் ஒவ்வொரு element-இன் text மற்றும் value-ஐயும், அதனுள் உள்ள அனைத்தையும் மறைக்கும் |
| `secrets` | `Array<string \| { env: string }>` | `[]` | `maskInputs` மறைக்கும் தட்டச்சு செய்யப்பட்ட passwords-உடன் கூடுதலாக, டாஷ்போர்டும் trace-உம் பெறும் அனைத்திலும் `••••` ஆல் மாற்றப்படும் மதிப்புகள்: command வரிகள், console, network, DOM, sources. `{ env: 'NAME' }` தொடக்கத்தில் அந்த variable-இலிருந்து மதிப்பைப் படிக்கும்; 4 எழுத்துகளுக்குக் குறைவான மதிப்பு எச்சரிக்கையுடன் புறக்கணிக்கப்படும் ([Secret redaction பார்க்கவும்](/docs/devtools/dashboard#secret-redaction)) |
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Trace மற்றும் telemetry modes; live mode-இல் எச்சரிக்கையுடன் புறக்கணிக்கப்படும். இந்த run-இன் manifests-ஐ run முடிவில், விருப்பத்தேர்வு peer ஆன `@wdio/opentelemetry` மூலம் OpenTelemetry-க்கு அனுப்பும். `pushTimeoutMs` என்பது push-க்காக run எவ்வளவு நேரம் காத்திருக்கும் என்பது (இயல்புநிலை `30000`). [OpenTelemetry](/docs/devtools/opentelemetry) பார்க்கவும். |

## Test tree {#test-tree}

பக்கப்பட்டி ஒவ்வொரு spec-இன் suites மற்றும் tests-ஐ (ஒவ்வொரு Cucumber feature-இன் scenarios மற்றும் steps-ஐ) அவை இயங்கும்போதே பட்டியலிடுகிறது; இது WebdriverIO 9 மற்றும் 10 இரண்டிலும் ஒரே மாதிரி இருக்கும்.

- **மறுமுயற்சிகள்.** மறுமுயற்சி செய்யப்பட்ட test ஒரே வரியாக இருக்கும். அதன் அடுத்த முயற்சி தோல்வியடைந்ததை அதே இடத்தில் மாற்றுகிறது, மேலும் அந்த வரி இறுதி முயற்சியின் முடிவை அதன் retry எண்ணிக்கையுடன் காட்டுகிறது; `cucumberOpts.retry` மூலம் மறுமுயற்சி செய்யப்பட்ட Cucumber scenario-க்கு, எண்ணிக்கை scenario-வில் இருக்கும். தோல்வியடைந்த முயற்சி இன்னும் பதிவு செய்யப்படுகிறது, எனவே retry-aware `tracePolicy` மதிப்புகள் அதைக் காண்கின்றன.
- **தோல்வியடைந்த Cucumber hooks.** ஒரு hook எந்த step-ஐயும் தோல்வியடையச் செய்வதில்லை, எனவே தோல்வியடைந்த `BeforeAll` அல்லது `AfterAll` அதன் feature-இன் தோல்வியடைந்த வரியாகவும் (`AfterAll` scenarios-க்குக் கீழே), தோல்வியடைந்த `Before` அல்லது `After` அதன் scenario-வின் தோல்வியடைந்த வரியாகவும், hook-இன் பிழையுடன் காட்டப்படும். ஒவ்வொரு தோல்வியடைந்த hook-உம் தனி வரியாக இருக்கும்; அதே feature அல்லது scenario-வில் உள்ள அதே வகை hooks-இடையே அதன் நிலையைக் கொண்டு தலைப்பிடப்படும், அவை வெற்றிபெற்றிருந்தாலும் தோல்வியடைந்திருந்தாலும்: முதலாவது வெற்றிபெற்றாலும் இரண்டாவது `After` hook `After #2` ஆகவே இருக்கும். மறுமுயற்சி செய்யப்பட்ட scenario மீண்டும் இயங்கும்போது, முந்தைய முயற்சியின் தோல்வியடைந்த hooks அந்த முயற்சியின் மற்றவற்றுடன் tree-இலிருந்து நீங்கும். Mocha மற்றும் Jasmine hooks, framework-இன் சொந்த அறிக்கையிடலுக்கு விடப்படுகின்றன.

## Runtime snapshot {#runtime-snapshot}

இந்தச் சேவை `browser.getSnapshot()` என்ற command-ஐச் சேர்க்கிறது; இது தற்போதைய பக்கத்தின் AI படிக்கக்கூடிய accessibility tree-ஐயும் (`text`), குறுகிய refs (`e1`, `e2`, …) இலிருந்து selectors-க்கான `elements` map-ஐயும் திருப்பித் தரும்:

```ts
const { text, elements } = await browser.getSnapshot({ inViewportOnly: true })
```

இது trace-mode கூடுதல் சுமை இல்லாமல் நேரலைப் பக்கத்தை நேரடியாகப் படிக்கிறது. இதன் locators எப்போதும் portable CSS / XPath-ஐப் பயன்படுத்துகின்றன, எனவே ஒரு text locator, trace player-இன் A11y tab காட்டும் WebdriverIO-dialect locator-இலிருந்து வேறுபடலாம்.

## தொடங்குதல் {#getting-started}

1. உங்கள் WebdriverIO சோதனைகளை இயக்கவும்
2. DevTools UI தானாகவே ஒரு வெளிப்புற உலாவி சாளரத்தில் திறக்கும்
3. நிகழ்நேரக் காட்சிப்படுத்தலுடன் சோதனைகள் உடனடியாக இயங்கத் தொடங்கும்
4. நேரலை உலாவி முன்னோட்டம், சோதனை முன்னேற்றம் மற்றும் command செயல்பாட்டைப் பார்க்கவும்
5. ஆரம்ப இயக்கம் முடிந்த பிறகு, தனிப்பட்ட tests அல்லது suites-ஐ மீண்டும் இயக்க play பொத்தான்களைப் பயன்படுத்தவும்
6. இயங்கும் சோதனைகளை நிறுத்த எப்போது வேண்டுமானாலும் stop பொத்தானைக் கிளிக் செய்யவும்
7. Workbench tabs-இல் actions, metadata, console logs மற்றும் source code-ஐ ஆராயவும்

## அம்சங்கள் {#features}

WebDriverIO DevTools அம்சங்களை விரிவாக ஆராயுங்கள்:

- **[Interactive Test Rerunning & Visualization](/docs/devtools/wdio/interactive-test-rerunning)** - சோதனை மறுஇயக்கத்துடன் நிகழ்நேர உலாவி முன்னோட்டங்கள்
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** - தோல்வியடையும் சோதனையின் snapshot எடுத்து, அதை மீண்டும் இயக்கி, இரண்டு இயக்கங்களையும் பக்கவாட்டில் ஒப்பிடவும்
- **[Multi-Framework Support](/docs/devtools/wdio/multi-framework-support)** - Mocha, Jasmine மற்றும் Cucumber உடன் செயல்படுகிறது
- **[Console Logs](/docs/devtools/wdio/console-logs)** - உலாவி console வெளியீட்டைப் பதிவு செய்து ஆய்வு செய்யவும்
- **[Network Logs](/docs/devtools/wdio/network-logs)** - API அழைப்புகள் மற்றும் நெட்வொர்க் செயல்பாட்டைக் கண்காணிக்கவும்
- **[Metadata](/docs/devtools/wdio/metadata)** - ஒவ்வொரு உலாவி அமர்வுக்குமான session capabilities, சூழல் மற்றும் நேர விவரங்கள்
- **[TestLens](/docs/devtools/wdio/testlens)** - அறிவார்ந்த code navigation மூலம் source code-க்குச் செல்லவும்
- **[Session Screencast](/docs/devtools/wdio/screencast)** - உலாவி அமர்வுகளின் தானியங்கி வீடியோ பதிவு
- **[Trace Mode](/docs/devtools/wdio/trace-mode)** - எடுத்துச் செல்லக்கூடிய `trace.zip` artifact-ஐ உருவாக்கும் headless capture வழி (UI சாளரம் இல்லை); `zip` மற்றும் `ndjson-directory` வெளியீட்டு வடிவங்கள், per-session/spec/test granularity, retry-aware retention policies, விருப்பத்தேர்வான அடர்த்தியான `filmstrip` ஆகியவற்றை ஆதரிக்கிறது; இவை அனைத்தையும் first-party `show-trace` player-இல் பார்க்கலாம். `DEVTOOLS_CAPTURE_TIMING=1` capture நேரம் எங்கே செலவாகிறது என்பதைத் தெரிவிக்கும்; [Measuring capture cost](/docs/devtools/wdio/trace-mode#measuring-capture-cost) பார்க்கவும்

## Trace Player {#trace-player}

`mode: 'trace'` மூலம் பதிவு செய்யப்பட்ட trace, first-party `show-trace` player-இல் திறக்கும் (`npx show-trace path/to/trace.zip`) — DOM time-travel, A11y tab மற்றும் pick-locator element overlay, Copy-for-LLM உடன் கூடிய Transcript tab, Errors / Console / Network / Source tabs, மற்றும் நகர்த்திப் பார்க்கக்கூடிய timeline (அடர்த்தியான filmstrip, Cucumber Scenario → Step nesting).

முழு வழிகாட்டுதலுக்கும் பிற இணக்கமான viewers-க்கும் **[Trace Player](/docs/devtools/trace-player)** பக்கத்தைப் பார்க்கவும்.

## Allure அறிக்கையிடல் {#allure-reporting}

Config-இல் `@wdio/allure-reporter` இருந்தால், trace-mode artifacts (trace zip, மேலும் `traceGranularity: 'test'`-இல் ஒவ்வொரு test-க்குமான திரைப்பிடிப்பு மற்றும் வீடியோ) தானாகவே Allure அறிக்கையில் இணைக்கப்படும், மேலும் `emitArtifactsManifest` தானாக இயக்கப்படும்.

இணைப்பு விவரங்கள் மற்றும் reporter step-silencing விருப்பங்களுக்கு **[Allure Integration](/docs/devtools/allure)** பார்க்கவும்.

## OpenTelemetry {#opentelemetry}

Run முடியும்போது ஒவ்வொரு test முயற்சியையும் ஒரு span-ஆக OpenTelemetry backend-க்கு அனுப்ப `otel`-ஐ அமைக்கவும். இதற்கு `@wdio/opentelemetry` நிறுவப்பட்டிருக்க வேண்டும் (ஒரு விருப்பத்தேர்வு peer), மேலும் இது trace மற்றும் telemetry modes-இல் செயல்படும்.

```ts title="wdio.conf.ts"
services: [['devtools', {
    mode: 'trace',
    traceGranularity: 'test',
    otel: { artifactBaseUrl: 'https://bucket.example/traces/run-1', traceZips: true }
}]]
```

Collector அமைப்புகள், replay இணைப்புகள் மற்றும் CLI ஆகியவை [OpenTelemetry](/docs/devtools/opentelemetry) பக்கத்தில் உள்ளன.