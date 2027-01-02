---
id: trace-mode
title: டிரேஸ் பயன்முறை
description: "DevTools டிரேஸ் பயன்முறை மூலம் headless டிரேஸ் கலைப்பொருட்களைப் பதிவுசெய்து, format, granularity, retention, screenshots, video மற்றும் assertions ஆகியவற்றை உள்ளமைக்கவும்."
---

இது headless முறையில் பதிவுசெய்யும் வழி. இதில் DevTools UI சாளரம் எதுவும் திறக்காது. session முடிவில் adapter டிரேஸ் கலைப்பொருட்களை ஒரு `test-results/` கோப்புறையில் எழுதுகிறது. WebdriverIO-வில் இது `outputDir` (அல்லது `rootDir`) கீழ் உருவாகும். Selenium மற்றும் Nightwatch-இல் இது சோதனைக் கோப்பின் அருகில் உருவாகும். அது இயலாவிட்டால் config கோப்பகத்திலும், அதுவும் இயலாவிட்டால் தற்போதைய கோப்பகத்திலும் உருவாகும். `session` / `spec` granularity-க்கு இது ஒரு `trace-<sessionId>.zip` (அல்லது ஒரு `trace-<sessionId>/` கோப்பகம்) ஆகும். `test` granularity-இல் ஒவ்வொரு சோதனைக்கும் தனி துணைக்கோப்புறை கிடைக்கும் ([டிரேஸ் granularity](#trace-granularity--tracegranularity) பார்க்கவும்). இந்தக் கலைப்பொருளை எங்கும் எடுத்துச் செல்லலாம். offline replay, AI-agent diffing, அல்லது live UI-க்குப் பதிலாகக் கோப்பை விரும்பும் எந்தப் பயன்பாட்டுக்கும் தேவையான அனைத்தும் இதில் அடங்கியுள்ளன.

டிரேஸ் பயன்முறையும் **live பயன்முறையும் ஒன்றையொன்று விலக்குபவை**. ஒவ்வொரு session-க்கும் ஒன்றை மட்டும் தேர்வுசெய்யுங்கள். ஊடாடும் முறையில் debug செய்யும் மனிதர்களுக்கு live பொருத்தமானது. ஓட்டங்களை ஒப்பிடும் agents அல்லது கலைப்பொருட்களைச் சேகரிக்கும் CI bots-க்கு trace பொருத்தமானது.

## இயக்குதல் {#enable}

```ts
// wdio.conf.ts
services: [
  [
    'devtools',
    {
      mode: 'trace',
      traceFormat: 'zip' // optional; 'zip' (default) | 'ndjson-directory'
    }
  ]
]
```

டிரேஸ் பயன்முறைக்கு WebDriver BiDi (Chrome 114+, Firefox 130+) தேவை. WebdriverIO இதைத் தானாகவே இயக்குகிறது.

ஒரு worker முடியும்போது, `logLevel` எதுவாக இருந்தாலும், WebdriverIO service தான் வைத்திருக்கும் ஒவ்வொரு டிரேஸின் பாதையையும் அச்சிடுகிறது:

```text
DevTools trace saved to /path/to/project/test-results/trace-<sessionId>.zip
```

ஒரு [`tracePolicy`](#retention--tracepolicy) வைத்திருக்க வேண்டாம் என்று முடிவெடுத்த டிரேஸ் எழுதப்படுவதும் இல்லை, அச்சிடப்படுவதும் இல்லை.

முயற்சித்துப் பார்க்க, mocha உதாரணத்தை `DEVTOOLS_MODE=trace pnpm demo:wdio:mocha` மூலம் டிரேஸ் பயன்முறையில் இயக்குங்கள். ஒவ்வொரு சோதனைக்குமான retention-க்கு `DEVTOOLS_TRACE_GRANULARITY=test DEVTOOLS_TRACE_POLICY=retain-on-failure` சேர்க்கவும். config கோப்பு [`examples/wdio/mocha/wdio.conf.ts`](https://github.com/webdriverio/devtools/blob/main/examples/wdio/mocha/wdio.conf.ts).

Selenium மற்றும் Nightwatch-உம் இதே டிரேஸ் pipeline-ஐக் கொண்டுள்ளன. framework-க்குரிய இயக்கும் தொடரியலுக்கு அவற்றின் adapter பக்கங்களைப் பார்க்கவும்: [Selenium](/docs/devtools/selenium#trace-mode) · [Nightwatch](/docs/devtools/nightwatch#trace-mode).

## கலைப்பொருளுக்குள் என்ன உள்ளது {#whats-inside-the-artifact}

| கோப்பு | உள்ளடக்கம் |
|---|---|
| `trace.trace` | NDJSON `context-options` மற்றும் `before` / `after` action நிகழ்வுகள், ஒவ்வொரு பதிவுக்கும் ஒரு வரி. ஒவ்வொரு action-க்கும் ஒரு பக்கத்தைக் காட்டும் viewers-க்காக ஒவ்வொரு action-க்கும் ஒரு `frame-snapshot` நிகழ்வும் உண்டு. அது அந்த action-இன் screenshot-ஐக் கொண்ட ஒரு பக்கம். படத்தை இரண்டாவது முறை சேமிப்பதற்குப் பதிலாக, அதன் `resourceOverrides` அதை `resources/` கீழ் உள்ள கோப்புடன் இணைக்கிறது |
| `trace.network` | HAR-பாணி network பதிவுகள், ஒவ்வொரு வரிக்கும் ஒன்று. பக்கத்தின் Resource Timing buffer-இலிருந்து படிக்கப்பட்ட பதிவில் (BiDi இல்லாதபோது, எ.கா. Safari அல்லது Appium) `_source: "resource-timing"` மற்றும் `_resourceType` இருக்கும் |
| `trace.mutations` | DOM time-travel-க்குப் பின்னால் உள்ள NDJSON DOM mutation stream. எதுவும் பதிவாகாவிட்டால் இந்தக் கோப்பு இருக்காது |
| `transcript.md` | மனிதர்களும் LLM-களும் படிக்கக்கூடிய Markdown சுருக்கம். இதில் நேரம், selectors, மதிப்புக் குறிப்புகள் இருக்கும் |
| `resources/page@<id>-<ts>.png` (அல்லது `.jpeg`) | பயனர் பார்க்கும் ஒவ்வொரு action-இலும் எடுக்கப்பட்ட screenshot. அதன் உண்மையான பட வடிவத்தின்படி பெயரிடப்படும் |
| `resources/page@<id>-<ts>-elements.json` | அந்த action-இல் ஊடாடக்கூடிய elements-இன் தட்டையான பட்டியல் |
| `resources/page@<id>-<ts>-snapshot.txt` | ஆழத்தின்படி உள்தள்ளப்பட்ட accessibility-tree snapshot (AI-க்கு ஏற்றது) |
| `resources/<sha1>.png` (அல்லது `.jpeg`) | அடர்த்தியான filmstrip frames. உள்ளடக்கத்தின் அடிப்படையில் முகவரியிடப்பட்டு, அவற்றின் உண்மையான பட வடிவத்தின்படி பெயரிடப்படும் |
| `resources/src@<sha1>.txt` | Source tab-க்காகப் பதிவுசெய்யப்பட்ட சோதனை மூலக்குறியீடு |
| `resources/<sha1>` | Network response bodies, மற்றும் பக்கங்கள் பயன்படுத்திய stylesheets, fonts ([`traceResources`](#stylesheets-and-fonts-traceresources) பார்க்கவும்). உள்ளடக்கத்தின் அடிப்படையில் முகவரியிடப்படும் |
| `page-resources.ndjson` | சேமிக்கப்பட்ட stylesheets மற்றும் fonts-இன் அட்டவணை, ஒவ்வொரு URL-க்கும் ஒரு வரி. எதுவும் சேமிக்கப்படாவிட்டால் இந்தக் கோப்பு இருக்காது |

### எது "action" ஆகக் கணக்கிடப்படுகிறது {#what-counts-as-an-action}

Commands டிரேஸ் பதிவுகளை உருவாக்கும் முன் ஒரு allow-list மூலம் வடிகட்டப்படுகின்றன. டிரேஸில் இடம்பெறும் உதாரணங்கள்:

- `url` / `get` → `Page.navigate`
- `click` → `Element.click`
- `setValue` / `sendKeys` → `Element.fill`
- `submit`, `clear`, `selectByVisibleText`, …

சில commands வேண்டுமென்றே விலக்கப்படுகின்றன: Locator resolution (`$`, `$$`, `findElement(s)`), Selenium-இன் `executeScript` polling, மற்றும் `setValue` உள்ளுக்குள் இயக்கும் `clearValue`. இவை பயனர் நோக்கத்தைப் பிரதிபலிப்பதில்லை, மேலும் timeline-இல் தேவையற்ற இரைச்சலைச் சேர்க்கும். பின்வருபவை டிரேஸில் தோன்றும்: வெளிப்படையான waits (`waitFor*`, `waitUntil`, Nightwatch `waitForElement*`, Selenium `driver.wait`, Python `WebDriverWait`; [Waits](#waits) பார்க்கவும்), element reads (`getText`, `isDisplayed`, …), `getTitle` போன்ற page reads, மற்றும் `execute`. allow-list என்பது [`packages/shared/src/trace-actions.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/trace-actions.ts)-இல் உள்ள `ACTION_MAP` ஆகும்.

### எந்த actions பக்கத்தைப் பதிவுசெய்கின்றன {#which-actions-capture-the-page}

டிரேஸ் பயன்முறையில் ஒரு action வரிசை பக்கத்தின் ஒரு பதிவைக் கொண்டிருக்கும். அதில் screenshot, accessibility tree, element பட்டியல் ஆகியவை இருக்கும். native app-இல் page source-உம் சேரும். ஒவ்வொரு பதிவும் driver வழியாகப் பக்கத்தைப் படிக்க வேண்டியிருப்பதால் நேரம் செலவாகிறது. எனவே ஒவ்வொரு adapter-உம் பக்கத்தை மாற்றக்கூடிய commands-க்கு மட்டுமே பதிவை எடுக்கிறது. Reads, waits (`getText`, `isDisplayed`, `waitForDisplayed`, …) மற்றும் assertions பதிவு எதையும் எடுப்பதில்லை. அவற்றின் வரிசைகள் டிரேஸில் தோன்றும், ஆனால் கடைசியாகப் பதிவு எடுத்த command-இன் பதிவையே காட்டும். ஒவ்வொரு சோதனையின் முதல் டிரேஸ் செய்யப்பட்ட command, அது ஒரு read ஆக இருந்தாலும், பதிவுசெய்யப்படுகிறது. இதனால் read உடன் தொடங்கும் சோதனைக்கும் காட்ட ஒரு frame இருக்கும் (Nightwatch-இன் `describe`/`it` interface-இல், ஒவ்வொரு module-இன் முதல் command).

Selenium, Nightwatch மற்றும் Python மற்ற எல்லா commands-ஐயும் பதிவுசெய்கின்றன. allow-list-இல் இல்லாமலேயே navigate செய்யக்கூடியவையும் (`executeScript`, `actions`, Nightwatch `submitForm`) இதில் அடங்கும். ஒரு சோதனையின் கடைசிப் பதிவுக்குப் பின் reads இருந்தால், சோதனையின் முடிவில் இன்னும் ஒரு பதிவையும் எடுக்கின்றன. இதனால் navigate செய்யும் ஒரு click-க்குப் பின் வரும் reads, அந்த click அழைத்துச் சென்ற பக்கத்தைக் காட்டும்.

### Waits {#waits}

சோதனையில் எழுதப்பட்ட ஒரு wait ஒரே வரிசையாகத் தோன்றும். அது எதற்காகக் காத்திருந்ததோ அதன் பெயரைப் பெறும்: element locator மீதான wait-க்கு அதன் selector உடன் `Element.waitForExist`, ஒரு element-இன் தெரிநிலை மீதான wait-க்கு `Element.waitForDisplayed`, வேறு எந்த நிபந்தனை மீதான wait-க்கும் `Browser.waitForFunction`. wait தொடங்கியவுடனே வரிசை தோன்றி, அது முடியும்போது புதுப்பிக்கப்படுகிறது. எனவே live dashboard ஒரு நீண்ட wait-ஐ அது முடிந்த பிறகு மட்டும் பட்டியலிடாமல், இயங்கிக்கொண்டிருப்பதாகக் காட்டுகிறது. timeout ஆகும் wait, timeout விவரத்துடன் தோல்வியடைந்த வரிசையாக Actions பட்டியல், Errors tab மற்றும் டிரேஸில் தோன்றும்.

wait-இன் நிபந்தனை இயக்கிய commands அதன் வரிசையின் கீழ் அடுக்கப்படுகின்றன. ஒவ்வொரு poll-க்கும் ஒரு வரிசை அல்ல, ஒவ்வொரு தனித்துவமான அழைப்புக்கும் ஒரு வரிசை. live dashboard மற்றும் trace player இரண்டிலும் இது ஒரே மாதிரி நடக்கும். இயல்பாக இவை மடக்கப்பட்டிருக்கும். wait தோல்வியடைந்தாலோ, தேர்ந்தெடுக்கப்பட்ட வரிசை அதற்குள் இருந்தாலோ தாமாகவே திறக்கும். ஒரு wait-இன் அருகிலுள்ள chevron ஒரு தனி button ஆகும். எனவே keyboard அதை அடையலாம் (`Enter` அல்லது `Space` அதை விரிக்கும் அல்லது மடக்கும்). அதே நேரம் வரிசையின் மீது `Enter` அழுத்தினால் wait தேர்ந்தெடுக்கப்படும். மற்றொரு wait-இன் நிபந்தனைக்குள் தொடங்கப்பட்ட wait, அந்த wait-இன் கீழ் அடுக்கப்படும்.

wait வெற்றி பெறுவதற்கு முன் தோல்வியடைந்த ஒரு command, எடுத்துக்காட்டாகச் சிறிது நேரம் கழித்துத் தோன்றும் ஒரு element மீதான `getText`, தோல்வியாகக் கருதப்படாது. அது wait மீண்டும் முயன்று கடந்துபோன ஒரு poll மட்டுமே. அது நடுநிலையாகக் காட்டப்படும், அதன் பிழை ஒரு tooltip-இல் இருக்கும். அது wait-ஐத் திறக்காது. Errors tab, நகலெடுக்கப்பட்ட தோல்விகள், டிரேஸின் errors ஆகியவற்றிலிருந்தும் விலக்கப்படும். timeout ஆன wait-இன் கீழ் இதே commands தங்கள் பிழைகளை வைத்திருக்கும், ஏனெனில் timeout-ஐ விளக்குவது கடைசி poll தான்.

ஒவ்வொரு adapter-உம் காட்டுவது:

| Adapter | Waits | wait-இன் கீழ் அடுக்கப்படுபவை |
|---|---|---|
| WebdriverIO | `waitUntil` மற்றும் `waitFor*` குடும்பம் | ஒரு `waitUntil` நிபந்தனை இயக்கிய commands, மற்றும் ஒரு element wait-இன் polls (எ.கா. `isExisting`). |
| Nightwatch | `waitUntil` மற்றும் `waitForElement*` குடும்பம் | ஒரு `waitUntil` நிபந்தனை இயக்கிய commands. `waitForElement*` வரிசைக்குக் குழந்தை வரிசைகள் இல்லை. Nightwatch தன் சொந்த transport மூலம் element-க்காக poll செய்கிறது, அதை plugin பார்ப்பதில்லை. |
| Selenium (JavaScript) | `driver.wait(...)`. `until.elementLocated` என்பது அதன் locator மீதான `waitForElementLocated` (`Element.waitForExist`). `until.elementIsVisible` என்பது `waitForElementVisible` (`Element.waitForDisplayed`). வேறு எந்த நிபந்தனையும் `wait` (`Browser.waitForFunction`), நிபந்தனையின் விளக்கத்துடன் குறிக்கப்படும். | நிபந்தனை இயக்கிய commands. ஒரு element wait-இன் `findElement(s)` polls live dashboard-இல் அடுக்கப்படும், ஆனால் மற்ற எல்லா locator lookups போலவே டிரேஸிலிருந்து விலக்கப்படும். |
| Selenium (Python) | `WebDriverWait(...).until(...)` மற்றும் `until_not(...)`. `EC.presence_of_element_located` என்பது `waitForElementLocated` (`Element.waitForExist`). `EC.visibility_of_element_located` என்பது `waitForElementVisible` (`Element.waitForDisplayed`). ஒவ்வொரு `until_not` உட்பட வேறு எந்த நிபந்தனையும் `wait` (`Browser.waitForFunction`), நிபந்தனையுடன் குறிக்கப்படும் (ஒரு `expected_conditions` நிபந்தனை அதன் பெயர் மற்றும் arguments மூலம் குறிக்கப்படும்). | JavaScript-இல் உள்ளது போலவே. |

## வெளியீட்டு வடிவம் — `traceFormat` {#output-format--traceformat}

```ts
{
  mode: 'trace',
  traceFormat: 'zip' | 'ndjson-directory'  // default: 'zip'
}
```

- **`zip`** (இயல்புநிலை) — `test-results/trace-<sessionId>.zip`-இல் ஒரே archive.
- **`ndjson-directory`** — அதே கோப்புகள் `test-results/trace-<sessionId>/`-க்குள் பிரித்தெடுக்கப்பட்ட நிலையில் இருக்கும். NDJSON-ஐ நேரடியாக grep / stream செய்ய விரும்பும் scripts அல்லது agents-க்கு unzip படி ஒன்று குறைகிறது.

`zip` கோப்பு first-party [`show-trace` player](/docs/devtools/trace-player) அல்லது trace.webdriver.io-இல் உள்ள [hosted player](/docs/devtools/trace-player#hosted-player)-இல் திறக்கும். `ndjson-directory` டிரேஸ் மற்ற இணக்கமான trace viewers-இல் திறக்கும். அதை `show-trace`-இல் திறக்க முதலில் zip செய்யவும்.

## டிரேஸ் granularity — `traceGranularity` {#trace-granularity--tracegranularity}

ஒரு ஓட்டம் எத்தனை டிரேஸ் கலைப்பொருட்களை உருவாக்குகிறது என்பதை இது தீர்மானிக்கிறது:

```ts
{
  mode: 'trace',
  traceGranularity: 'session' | 'spec' | 'test' // default: 'session'
}
```

| மதிப்பு | வெளியீடு |
|---|---|
| `session` (இயல்புநிலை) | ஒவ்வொரு worker/session-க்கும் ஒரு டிரேஸ் — `test-results/trace-<sessionId>.zip`. |
| `spec` | ஒவ்வொரு spec கோப்புக்கும் ஒரு டிரேஸ், `test-results/trace-<spec>-<hash>-<sessionId8>.zip`-இல். அளவில் சிறியது, வழிசெலுத்த எளிதானது. |
| `test` | **ஒவ்வொரு சோதனைக்கும்** ஒரு டிரேஸ், ஒவ்வொன்றும் தனிக் கோப்புறையில்: `test-results/<spec>-<title>-<browser>[-retry<N>]/trace.zip`. |

`test` granularity-க்கு கோப்புறைப் பெயர் spec basename, சோதனைத் தலைப்பின் slug, browser, மற்றும் மீண்டும் முயற்சிக்கப்பட்ட attempts-க்கு ஒரு `-retry<N>` பின்னொட்டு ஆகியவற்றிலிருந்து உருவாக்கப்படுகிறது. எ.கா. `test-results/login_e2e-logs-in-chrome/trace.zip`, முதல் retry `test-results/login_e2e-logs-in-chrome-retry1/trace.zip`-இல் இருக்கும். ஒவ்வொரு சோதனைக்குமான டிரேஸ்கள் வழிசெலுத்த மிகவும் எளிதானவை. நீங்கள் கவனிக்க வேண்டிய டிரேஸ்கள் மட்டும் எழுதப்பட, இவற்றை ஒரு retention policy உடன் இணைப்பது சிறந்தது.

`npx show-trace test-results/` மூலம் முழு ஓட்டத்தையும் ஒரே நேரத்தில் திறக்கலாம். player ஒவ்வொரு சோதனையையும் அதன் முடிவுடன் பட்டியலிடும், தோல்விகள் முதலில் வரும் ([முழு ஓட்டத்தைத் திறத்தல்](/docs/devtools/trace-player#opening-a-whole-run) பார்க்கவும்).

## Retention — `tracePolicy` {#retention--tracepolicy}

இயல்பாக ஒவ்வொரு டிரேஸும் வைக்கப்படுகிறது (`'on'`). முக்கியமானவற்றை மட்டும் வைக்க இதைப் பயன்படுத்துங்கள். இது `traceGranularity: 'test'` உடன் மிகவும் பொருத்தமானது:

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure' // default: 'on'
}
```

| Policy | டிரேஸ் எப்போது வைக்கப்படுகிறது… |
|---|---|
| `'on'` (இயல்புநிலை) | எப்போதும் — ஒவ்வொரு டிரேஸும் எழுதப்படும். |
| `'retain-on-failure'` | சோதனையின் **இறுதி** attempt தோல்வியடைந்தபோது. fail-then-pass retry வரிசை `passed` என முடிவதால் அது வைக்கப்படாது. இறுதியில் வெற்றியடைந்த ஒரு flake-ஐ தேவைக்கு அதிகமாகச் சேமிக்க வேண்டியதில்லை. |
| `'retain-on-first-failure'` | பின்னர் வந்த retry வெற்றியடைந்தாலும் இல்லாவிட்டாலும், **Attempt 0** தோல்வியடைந்தபோது. |
| `'on-first-retry'` | சோதனை குறைந்தது ஒருமுறை மீண்டும் முயற்சிக்கப்பட்டபோது (attempt 1 இருக்கும்போது). |
| `'on-all-retries'` | மீண்டும் முயற்சிக்கப்பட்ட ஏதேனும் attempt (attempt ≥ 1) இருக்கும்போது. |
| `'retain-on-failure-and-retries'` | இறுதி attempt தோல்வியடைந்தபோது **அல்லது** சோதனை மீண்டும் முயற்சிக்கப்பட்டபோது. |

வைக்கப்படாத ஒரு பகுதி நிராகரிக்கப்பட்டு, disk-இல் ஒருபோதும் எழுதப்படாது. retry-ஐக் கணக்கில் கொள்ளும் policies, adapter ஒவ்வொரு retry-நிலையான test id-க்கும் பராமரிக்கும் ஒரு attempt-வாரியான **outcome ledger**-ஐ அடிப்படையாகக் கொண்டவை. இதனால் `retain-on-failure` மற்றும் `retain-on-first-failure` சரியான attempt-ஐ மதிப்பிடுகின்றன. ஒரு runner attempt-வாரியான retry தகவலை வழங்காதபோது, `retain-on-failure` தவிர மற்ற எல்லா policies-உம் `retain-on-failure` ஆகக் குறைகின்றன. எந்த முடிவும் கவனிக்கப்படாத ஒரு ஓட்டம் (எ.கா. ஒரு சாதாரண standalone script) **திறந்த நிலையில்** தோல்வியடைகிறது. அதாவது உங்களுக்குத் தேவையான ஒன்றை இழக்கும் அபாயத்தைத் தவிர்க்க, அது டிரேஸை வைத்துக்கொள்கிறது.

> retry-ஐக் கணக்கில் கொள்ளும் retention, **WebdriverIO** (mocha / cucumber) மற்றும் **Selenium** (mocha) ஆகியவற்றுக்கு முழுமையாகச் சரிபார்க்கப்பட்டுள்ளது. **Nightwatch**-இல் `retain-on-failure` வேலை செய்கிறது. ஆனால் மற்ற retry-ஐக் கணக்கில் கொள்ளும் policies அதற்குக் குறைகின்றன. காரணம், Nightwatch-இன் `--retries` ஒரு testcase-ஐ உள்ளுக்குள் மீண்டும் இயக்குகிறது, ஒவ்வொரு சோதனைக்குமான hooks-ஐ மீண்டும் இயக்குவதில்லை. WDIO-வின் process-களுக்கு இடையிலான `specFileRetries`-உம் (worker-வாரியான) ledger-க்கு வெளியே உள்ளது. விவரங்களுக்கு [Nightwatch adapter பக்கம்](/docs/devtools/nightwatch#trace-mode) பார்க்கவும்.

## அடர்த்தியான filmstrip — `filmstrip` {#dense-filmstrip--filmstrip}

**இயல்பாக** டிரேஸ் ஒரு **அடர்த்தியான, தொடர்ச்சியான** screencast-ஐப் பதிவுசெய்கிறது. இதனால் player ஒரு frame-இலிருந்து அடுத்த frame-க்குத் தாவாமல், மென்மையான playback-ஐ scrub செய்கிறது. அடர்த்தியான frames, action-வாரியான frames-உடன் (DOM snapshots கொண்டவை) சேர்ந்து இருக்கும். ஒவ்வொரு action-க்கும் ஒரு frame மட்டும் பதிவுசெய்ய `filmstrip: false` அமைக்கவும். இது தொடர்ச்சியான recorder இல்லாத சிறிய டிரேஸை உருவாக்கும்:

```ts
{
  mode: 'trace',
  filmstrip: false // opt out — one frame per action (default is true)
}
```

- அடர்த்தியான frames, action-வாரியான frames-க்கு (DOM snapshots கொண்டவை) **கூடுதலாக** சேர்க்கப்படுகின்றன. எனவே DOM தரவு எதுவும் இழக்கப்படுவதில்லை. அடர்த்தியான frames இருக்கும்போது, scrubbing-க்கு அவை குறைவான action-வாரியான filmstrip-க்குப் பதிலாகப் பயன்படுகின்றன.
- ஏற்றுமதியின்போது frames குறைக்கப்படுகின்றன (≥100 ms இடைவெளி). அவை உள்ளடக்கத்தின் அடிப்படையில் முகவரியிடப்படுவதால், ஒரே மாதிரியான frames (ஒரு நிலையான wait) ஒரே resource ஆகச் சுருங்குகின்றன. live session buffer `screencast.maxBufferFrames` மூலம் வரம்பிடப்படுகிறது (இயல்புநிலை 2000).
- பதிவுசெய்ய screencast recorder பயன்படுகிறது. Chrome/Chromium-இல் CDP push, மற்ற இடங்களில் screenshot polling. Chrome அல்லாத browsers-இல் polling பல `takeScreenshot` commands-ஐ இயக்குகிறது. இதை உங்கள் reporter-இன் step-silencing option உடன் இணைக்கவும் ([Allure ஒருங்கிணைப்பு](/docs/devtools/allure) பார்க்கவும்).
- ஒரு command அல்லது action-வாரியான பதிவு driver-ஐப் பயன்படுத்திக்கொண்டிருக்கும்போது polling recorder ஒரு tick-ஐத் தவிர்க்கிறது. இதனால் அதன் polls சோதனைக்கு முன்னால் வரிசையில் நிற்பதில்லை. புதிய frame மூன்று இடைவெளிகள் பழையதானால், எப்படியும் poll செய்கிறது. எனவே அதிகபட்ச இடைவெளி சுமார் மூன்று இடைவெளிகளும் ஒரு screenshot நேரமும் ஆகும். ஆனால் click, typing அல்லது ஒரு பதிவின்போது ஒருபோதும் poll செய்யாது. ஒவ்வொரு action-வாரியான பதிவின் screenshot-உம் ஒரு frame ஆக வைக்கப்படுகிறது.
- Python adapter-இல் polling recorder இல்லை. push செய்யப்படும் screencast இல்லாதபோது (native app, Safari, Firefox), அதன் filmstrip பின்வருவனவற்றிலிருந்து உருவாக்கப்படுகிறது: பதிவுசெய்யப்பட்ட commands-இன் screenshots, ஒரு `WebDriverWait` இயக்கி return ஆகும் ஒவ்வொரு command-க்கும் ஒரு frame, வேறு எந்த read-க்கும் அதிகபட்சம் 200 ms-க்கு ஒருமுறை ஒரு frame, மற்றும் கடைசி frame ஆக சோதனை முடிவுப் பதிவு.

`filmstrip` மூன்று adapters-இலும் (WebdriverIO / Selenium / Nightwatch) கிடைக்கிறது.

## Stylesheets மற்றும் fonts: `traceResources` {#stylesheets-and-fonts-traceresources}

இயல்பாக ஒரு டிரேஸ் அதன் பக்கங்கள் பயன்படுத்திய stylesheets மற்றும் fonts-ஐச் சேமிக்கிறது. player அவற்றைச் சோதிக்கப்படும் தளத்திலிருந்து ஏற்றாமல், archive-இலிருந்தே பயன்படுத்திப் பக்கத்தை replay செய்கிறது. எனவே தளம் மாறிய பிறகும், தளத்தை அணுக முடியாத ஒருவருக்கும் replay செய்யப்பட்ட பக்கம் ஒரே மாதிரியாகத் தோன்றும். படங்கள் இன்னும் தளத்திலிருந்தே ஏற்றப்படும்.

```ts
{
  mode: 'trace',
  traceResources: 'none' // 'styles' (default) | 'none'
}
```

- **`'styles'`** (இயல்புநிலை) ஒவ்வொரு archive-இன் பக்கங்களும் குறிப்பிடும் stylesheets மற்றும் fonts-ஐச் சேமிக்கிறது. ஒவ்வொன்றும் content hash மூலம் ஒருமுறை மட்டும் சேமிக்கப்படும். வரம்பு ஒவ்வொரு resource-க்கும் 1 MiB, ஒவ்வொரு archive-க்கும் 8 MiB. வரம்பைத் தாண்டிய resource தளத்திலிருந்து replay ஆகும்.
- **`'none'`** எதையும் சேமிக்காது. replay செய்யப்படும் பக்கம் இயங்கும்போது தன் stylesheets மற்றும் fonts-ஐத் தளத்திலிருந்து ஏற்றும்.

page collector ஒவ்வொரு resource-ஐயும் browser-இன் HTTP cache-இலிருந்து மீண்டும் படிக்கிறது. cross-origin resources-ஐ தளம் CORS-ஐ அனுமதிக்கும்போது மட்டுமே படிக்கிறது (மீண்டும் படிக்க முடியாத same-origin stylesheet அதன் parse செய்யப்பட்ட rules-க்குத் திரும்புகிறது). அந்த reads-ஐ டிரேஸ் தன் network வரிசைகளில் சேர்ப்பதில்லை. Live பயன்முறை எதையும் மீண்டும் படிப்பதில்லை.

Python adapter-உம் இவற்றைச் சேமிக்கிறது. இதை முடக்க `--devtools-trace-resources none`, ini key `devtools_trace_resources = none`, `DEVTOOLS_TRACE_RESOURCES=none`, அல்லது `enable(trace_resources="none")` பயன்படுத்தவும். இதற்கு adapter-இன் pinned version அளவுக்காவது புதிய backend தேவை. பழைய backend எதையும் சேமிக்காது.

இது உள்ளடக்காதவை:

- படங்கள், media, மற்றும் tracking hosts-இலிருந்து வரும் stylesheets அல்லது fonts எப்போதும் தளத்திலிருந்தே replay ஆகும். அளவு வரம்புகளைத் தாண்டியவையும், CORS headers அனுப்பாத server-இலிருந்து வரும் cross-origin stylesheet-உம் அப்படியே.
- collector-இன் reads சோதிக்கப்படும் பக்கத்திலேயே நடப்பதால், பக்கத்தால் அவற்றைப் பார்க்க முடியும். அவை பக்கத்தின் சொந்த `PerformanceObserver` மற்றும் Resource Timing buffer-இல் தோன்றும். எனவே ஒரு real-user-monitoring script அவற்றைப் புகாரளிக்கலாம். ஒரு service worker அவற்றை மற்ற எந்த fetch போலவும் கையாளும்.
- server CORS காரணமாக மறுக்கும் cross-origin read, பக்க console-இல் browser ஒரு CORS பிழையைப் பதிவுசெய்யக் காரணமாகிறது. அதை டிரேஸ் பதிவுசெய்கிறது.
- ஒரு network வரிசை உறுதியாக ஒரு read எனத் தெரிந்தால் மட்டுமே நீக்கப்படுகிறது. browser-இன் சொந்தத் தொடக்க நேரம் இல்லாத வரிசை, அல்லது browser ஒரு stylesheet அல்லது font ஏற்றமாகக் குறித்த வரிசை நீக்கப்படாது. எனவே ஒரு read எப்போதாவது இரண்டாவது வரிசையாகத் தோன்றலாம்.
- native app-இல் document இல்லாததால் எதுவும் சேமிக்கப்படாது.

## ஒவ்வொரு சோதனைக்குமான screenshot மற்றும் video — `screenshot` / `video` {#per-test-screenshot--video--screenshot--video}

`traceGranularity: 'test'`-இல் ஒவ்வொரு சோதனையும் ஒரு தனி screenshot மற்றும்/அல்லது அந்தச் சோதனைக்கான video பகுதியையும் உருவாக்கலாம். இது பழக்கமான screenshot/video-on-failure முறையைப் போலவே செயல்படுகிறது:

```ts
{
  mode: 'trace',
  traceGranularity: 'test',
  screenshot: 'only-on-failure', // 'off' (default) | 'on' | 'only-on-failure'
  video: 'retain-on-failure'     // 'off' (default) | any tracePolicy value
}
```

| Option | மதிப்புகள் | நடத்தை |
|---|---|---|
| `screenshot` | `'off'` (இயல்புநிலை) · `'on'` · `'only-on-failure'` | `'on'` ஒவ்வொரு சோதனைக்குப் பிறகும் பதிவுசெய்கிறது. `'only-on-failure'` தோல்வியடைந்த சோதனைக்குப் பிறகு மட்டும். PNG. |
| `video` | `'off'` (இயல்புநிலை) · எந்த `tracePolicy` மதிப்பும் | screencast-ஐத் தொடர்ச்சியாகப் பதிவுசெய்து, `tracePolicy`-இன் அதே retention விதிகளின்படி ஒவ்வொரு சோதனையின் பகுதியையும் வைக்கிறது. WebM. encoding செய்ய `PATH`-இல் `ffmpeg` தேவை. `off` அல்லாத மதிப்பை அமைத்தாலே recorder தானாகத் தொடங்கும். `filmstrip` அல்லது `screencast.enabled` கூடுதலாகத் தேவையில்லை. |

இரண்டும் டிரேஸ் பயன்முறை + `traceGranularity: 'test'`-இல் மட்டுமே செயல்படும் (இவை இணைக்கப்படும் சோதனை-வாரியான வரம்பு இதுதான்). பெரிய granularities-இல் இவை எதுவும் செய்யாது.

- **WebdriverIO** — `screenshot` / `video` ஆகியவை service options. `@wdio/allure-reporter` இருக்கும்போது Allure-இல் inline ஆக இணைக்கப்படுகின்றன.
- **Selenium** — அதன் `DevToolsOptions`-இல் அதே options. ஒரு Allure runner adapter செயலில் இருக்கும்போது `allure-js-commons` வழியாக Allure-இல் inline ஆக இணைக்கப்படுகின்றன.
- **Nightwatch** — **உருவாக்க மட்டும்**: கோப்புகள் டிரேஸ் வெளியீட்டுக் கோப்பகத்தில் எழுதப்படுகின்றன (manifest-இலும் பட்டியலிடப்படுகின்றன). ஆனால் Allure-இல் inline ஆக இணைக்கப்படுவதில்லை, ஏனெனில் Nightwatch-இல் live Allure attach API இல்லை. [டிரேஸ் பயன்முறை வரம்புகள்](/docs/devtools/limitations) பார்க்கவும்.

> `screencast.enabled` என்பது தனியான **live-mode** தொடர்ச்சியான `.webm` பதிவு. டிரேஸ் பயன்முறையில் அது புறக்கணிக்கப்படுகிறது. டிரேஸ் பயன்முறையில் `filmstrip` (டிரேஸுக்குள் அடர்த்தியான frames) அல்லது சோதனை-வாரியான `video` பயன்படுத்தவும். screencast tuning fields (`quality`, `maxWidth`, `pollIntervalMs`, …) எந்த recorder இயங்கினாலும் அதற்குப் பொருந்தும்.

## கலைப்பொருட்கள் manifest — `emitArtifactsManifest` {#artifacts-manifest--emitartifactsmanifest}

டிரேஸின் அருகில் ஒரு `devtools-artifacts-<sessionId>.json` கோப்பை எழுதுகிறது. இது ஒரு பொதுவான அட்டவணை. reporters மற்றும் CI இதைப் பயன்படுத்தி உருவாக்கப்பட்ட கலைப்பொருட்களைக் கண்டறிகின்றன (ஒவ்வொரு trace / screenshot / video, மற்றும் ஒவ்வொரு சோதனையின் நிலை):

```ts
{
  mode: 'trace',
  emitArtifactsManifest: true // default: off; auto-on when Allure is detected
}
```

- **இயல்பாக முடக்கப்பட்டுள்ளது.** ஒரு Allure reporter கண்டறியப்படும்போது இது **தானாக இயங்குகிறது**. அதாவது config-இல் WebdriverIO-வின் `@wdio/allure-reporter` இருக்கும்போது, அல்லது செயலில் உள்ள Selenium `allure-js-commons` runtime இருக்கும்போது.
- **Nightwatch-இல் இது விருப்பத் தேர்வு மட்டுமே**: தானாகக் கண்டறிய அதற்கு live Allure signal எதுவும் இல்லை (`nightwatch-allure` நிகழ்வுக்குப் பிறகே செயல்படுகிறது). எனவே இது ஒருபோதும் தானாக இயங்காது. manifest வேண்டுமென்றால் இதை வெளிப்படையாக அமைக்கவும்.

manifest வடிவப் பதிப்பு 2 (`manifestVersion: 2`). கலைப்பொருள் பாதைகள் manifest-இன் கோப்பகத்தைச் சார்ந்தவை. எனவே கோப்பகத்தை நகர்த்தலாம். வேறொரு Windows drive-இல் உள்ள பாதை absolute ஆகவே இருக்கும். ஒரு சோதனையின் முடிவைத் தீர்மானித்த attempt `final: true` கொண்டிருக்கும். ஓட்டத்தின் working directory-க்குக் கீழ் உள்ள `specFile` அதைச் சார்ந்து சேமிக்கப்படுகிறது. அதற்கு வெளியே உள்ளது adapter புகாரளித்தபடியே இருக்கும், எனவே அது இன்னும் absolute ஆக இருக்கலாம். `TRACEPARENT` இல்லாதபோது, ஒரு சோதனையின் ஒவ்வொரு attempt-உம் `DEVTOOLS_RUN_ID` மற்றும் சோதனையின் uid-இலிருந்து பெறப்பட்ட ஒரே trace id-ஐப் பகிர்கிறது. Field வாரியான குறிப்பு: [`artifacts-manifest.ts`](https://github.com/webdriverio/devtools/blob/main/packages/shared/src/artifacts-manifest.ts).

## Assertions — `captureAssertions` {#assertions--captureassertions}

Assertions டிரேஸில் முதன்மை action வரிசைகளாகத் தோன்றுகின்றன (இயல்பாக இயக்கப்பட்டுள்ளது; விலக `captureAssertions: false` அமைக்கவும்):

- **`node:assert`** — மூன்று JavaScript adapters-இலும் `assert.<method>` வரிசைகளாகப் பதிவுசெய்யப்படுகிறது. Python adapter, Python-இன் சொந்த `assert` statement-ஐயும் இதே முறையில் பதிவுசெய்கிறது. [Selenium → Assertions](/docs/devtools/selenium#assertions)-இன் Python tab-ஐப் பார்க்கவும்.
- **WebdriverIO `expect`** — வெற்றியடையும் *மற்றும்* தோல்வியடையும் `expect(...)` matchers (`expect($el).toHaveText(...)`, `toBeExisting()`, …) `expect.<matcher>` வரிசைகளாகத் தோன்றுகின்றன. அவை எதிர்பார்க்கப்பட்ட மதிப்பு, element-இன் மூல இருப்பிடம், மற்றும் ஒரு snapshot ஆகியவற்றைக் கொண்டிருக்கும். assertion மட்டும் தெரியும்படி matcher-இன் உள் polling commands மறைக்கப்படுகின்றன. ஒரு சாதாரண மதிப்பு மீதான `expect` (`expect(text).toContain('x')`) Jest-இலிருந்து தொகுக்கப்பட்ட matcher-ஐ இயக்குகிறது. அது WebdriverIO-வின் assertion hooks எதையும் இயக்குவதில்லை. ஆனாலும் அது வெற்றியோ தோல்வியோ, `expect` அழைப்பின் இடத்தில் ஒரு `expect.<matcher>` வரிசையாகவே தோன்றும். தோல்வியடைந்தால் matcher-இன் செய்தியைக் கொண்டிருக்கும். இது global `expect` மற்றும் `import { expect } from '@wdio/globals'` இரண்டையும் உள்ளடக்குகிறது. ஒரு `waitUntil` நிபந்தனைக்குள் உள்ள `expect`, wait-இன் வரிசையின் கீழ் அடுக்கப்படும். அது ஒரே வரிசை, ஒவ்வொரு poll-உம் அதை மாற்றும். expect-webdriverio 8.1.0 வரை, `toHaveText('x', { wait: 0 })` போன்ற சொந்த options கொடுக்கப்பட்ட element அல்லது browser matcher-உம் எந்த hook-ஐயும் இயக்குவதில்லை. ஆனாலும் அது தான் செய்த read-உடன் இணைந்து, ஒரே `expect.<matcher>` வரிசையாகத் தோன்றும்.
- **Nightwatch `browser.assert.*` / `browser.verify.*`** — native assertions `assert.<m>` / `verify.<m>` வரிசைகளாகத் தோன்றுகின்றன.

வெற்றியடைந்த assertions பச்சை நிறத்தில் காட்டப்படும். தோல்வியடைந்தவை பிழைச் செய்தியுடன் சிவப்பு நிறத்தில் காட்டப்படும்.

ஒரு assertion வரிசை அது எந்த element பற்றியது என்பதைக் குறிப்பிடுகிறது. எனவே அதைத் தேர்ந்தெடுத்தால் snapshot-இல் அந்த element-ஐச் சுற்றி ஒரு பெட்டி தோன்றும். ஒரு `node:assert` அழைப்பு (அல்லது ஒரு Python `assert`) elements-ஐ அல்லாமல் மதிப்புகளை எடுக்கிறது. எனவே அதன் element, assert செய்யப்பட்ட மதிப்பு எங்கிருந்து படிக்கப்பட்டதோ அங்கிருந்து பெறப்படுகிறது. `assert.equal(await heading.getText(), 'Secure Area')` என்பது `heading`-இன் selector-ஐக் குறிப்பிடுகிறது. `getHTML` மற்றும் `getComputedRole` உட்பட வேறு எந்த element read-இலிருந்து வரும் மதிப்புக்கும் இது பொருந்தும். அதே சோதனையில் (அல்லது Cucumber scenario-வில்) முன்பு செய்யப்பட்ட read மட்டுமே கணக்கில் கொள்ளப்படும். title அல்லது URL போல, ஒரு element-இலிருந்து அல்லாமல் பக்கத்திலிருந்தே படிக்கப்பட்ட மதிப்பு எந்த element-ஐயும் குறிப்பிடாது, ஏதாவது ஒரு element-இன் உரை அதே மாதிரி இருந்தாலும் கூட. `assert.notEqual(await browser.getTitle(), 'Secure Area')` எதையும் பெட்டியிடாது. WebdriverIO-வின் `browser.getTitle()` தனியான ஒரு `Page.getTitle` வரிசை. `expect(browser).toHaveTitle(...)` அந்த read-உடன் இணைந்து ஒரே `expect.toHaveTitle` வரிசையாகத் தோன்றும்.

## பதிவுச் செலவை அளவிடுதல் {#measuring-capture-cost}

டிரேஸ் பயன்முறை ஓட்டம் live ஓட்டத்தை விட மெதுவானது. காரணம், பதிவுசெய்யப்படும் ஒவ்வொரு action-க்கும் adapter driver வழியாகப் பக்கத்தைப் படிக்கிறது: url, title, accessibility tree, element பட்டியல் மற்றும் ஒரு screenshot. native app-இல் இந்த page reads எதுவும் இல்லை. அதன் பதிவு ஒரு screenshot-உம் page source-உம் ஆகும். element பட்டியலும் accessibility tree-உம் page source-இலிருந்து உருவாக்கப்படுகின்றன. page source தான் அதிகச் செலவான பாதி (Android பதிவில் சுமார் பாதி, iOS பதிவில் பெரும்பகுதி). அந்த நேரம் எங்கே செல்கிறது என்று பார்க்க, டிரேஸ் பயன்முறை ஓட்டத்தில் `DEVTOOLS_CAPTURE_TIMING=1` அமைக்கவும்:

```sh
DEVTOOLS_CAPTURE_TIMING=1 npx wdio run wdio.conf.ts
```

டிரேஸ் எழுதப்படும்போது, ஓட்டம் stderr-இல் ஒரு அட்டவணையை அச்சிடுகிறது. அதில் ஒவ்வொரு read-இன் எண்ணிக்கை, மொத்தம், median, p95 மற்றும் max, மற்றும் ஓட்டத்தின் wall time-இல் எவ்வளவு பதிவுசெய்வதற்குச் சென்றது என்பவை இருக்கும். மூலப் பதிவுகளை, ஒவ்வொரு பதிவுக்கும் ஒரு வரியாக, டிரேஸின் அருகில் உள்ள `capture-timing-<pid>.ndjson`-இல் சேர்க்கிறது (ஒவ்வொரு worker process-க்கும் ஒரு கோப்பு). ஒவ்வொரு பதிவும் command-ஐயும் பதிவைத் தூண்டியதையும் குறிப்பிடுகிறது: பயனர் command-க்கு `action`, ஒரு wait இயக்கிய command-க்கு `wait-poll`, WebdriverIO `expect` matcher poll செய்துகொண்டிருந்தபோது எடுக்கப்பட்ட பதிவுக்கு `matcher-poll`, கடைசி action-இன் முடிவுக்கான WebdriverIO பதிவுக்கு `final`.

- JavaScript adapters ஒரு பதிவின் எல்லா reads-ஐயும் ஒரே நேரத்தில் இயக்குகின்றன. driver அவற்றை வரிசையாகச் சேவை செய்கிறது. எனவே ஒரு read இயக்கப்பட்டதிலிருந்து முடியும் வரையிலான நேரத்தில், அதற்கு முந்தைய reads-க்குப் பின்னால் காத்திருந்த நேரமும் அடங்கும். `svc` columns அந்தக் காத்திருப்பைக் கழித்து, read-இன் சொந்தச் செலவைத் தருகின்றன. `process` என்பது reads-ஐ snapshot ஆக மாற்றும் in-process படி. `capture` என்பது முழுப் பதிவு.
- CDP screencast இல்லாதபோது (Safari, Appium), [`filmstrip`](#dense-filmstrip--filmstrip) recorder ஒவ்வொரு 200 ms-க்கும் ஒரு screenshot-ஐ poll செய்கிறது. அது driver-ஐப் பதிவுகளுடன் பகிர்ந்துகொள்கிறது. கடைசியில் வரும் `filmstrip recorder:` வரி பின்வருவனவற்றைக் கணக்கிடுகிறது: அது எடுத்த screenshots மற்றும் அவை இயக்கப்பட்டதிலிருந்து முடியும் வரையிலான நேரம், அது தவிர்த்த ticks மற்றும் அதற்கான காரணம் (`driver busy`: ஒரு command அல்லது பதிவு driver-ஐப் பயன்படுத்திக்கொண்டிருந்தது; `fresh frame`: ஒரு இடைவெளிக்கும் குறைவான நேரத்துக்கு முன் எடுக்கப்பட்ட பதிவின் screenshot ஏற்கனவே frame ஆக உள்ளது; `shot in flight`: அதன் முந்தைய screenshot இன்னும் பதிலளிக்கவில்லை), மற்றும் action-வாரியான பதிவு screenshots-இல் எத்தனையை frames ஆக வைத்தது. CDP push பயன்முறை screenshots எதையும் எடுப்பதில்லை, எந்த வரியையும் அச்சிடுவதில்லை.
- Python adapter ஒரு நேரத்தில் ஒன்றை மட்டுமே படிக்கிறது. screenshot மற்றும் இரண்டு page reads-இன் நேரத்தை, அதே பதிவு வடிவத்தில் அளவிடுகிறது. பதிவு எடுக்கும் commands-இன் நேரத்தை மட்டுமே அளவிடுகிறது. native app-இல் screenshot மற்றும் page source-ஐப் படிக்கிறது. filmstrip-க்கு மட்டுமான frame-இன் நேரம் அளவிடப்படுவதில்லை.

இந்த மாறி அளவிட மட்டுமே செய்கிறது. எதுவும் வேறுவிதமாகப் பதிவுசெய்யப்படுவதில்லை. அது அமைக்கப்படாவிட்டால் எதுவும் அளவிடப்படுவதும் இல்லை, எழுதப்படுவதும் இல்லை. எல்லா adapters-இலும் இது ஒரே மாதிரி செயல்படுகிறது.

## மொபைல் சோதனை {#mobile-testing}

Appium sessions live மற்றும் டிரேஸ் பயன்முறைகளில் பதிவுசெய்யப்படுகின்றன. வேறுபடுத்துவது சாதனம் அல்ல, capabilities-இல் உள்ள **browser name** தான்:

- **Mobile web** (Android-இல் Chrome, iOS-இல் Safari): desktop-இல் உள்ள அதே DOM அடிப்படையிலான snapshot pipeline.
- **Native app** (`browserName` இல்லை): பக்கத்தில் செலுத்தப்படும் DOM scripts முடக்கப்படுகின்றன. அதற்குப் பதிலாக Appium XML tree snapshot serializer-க்கு உள்ளீடாகிறது.
- **Hybrid app**: WebdriverIO மட்டுமே session-ஐ அதன் webview-க்குள் பின்தொடர்கிறது. மற்ற adapters தொடக்க capabilities-இலிருந்து முடிவெடுக்கின்றன.

viewer frames-ஐச் சரியாகக் குறிக்க, டிரேஸின் `context-options` platform, model மற்றும் OS பதிப்பைப் பதிவுசெய்கிறது. உதாரணங்களை `pnpm demo:wdio:mobile` மூலம் இயக்கவும் (`:selenium:mobile`, `:nightwatch:mobile`, `:python:mobile`-உம் உள்ளன). முழுக் குறிப்புக்கு **[மொபைல் சோதனை](/docs/devtools/mobile)** பார்க்கவும்.

## கலைப்பொருளைப் பார்த்தல் {#viewing-the-artifact}

ஒரு டிரேஸை first-party **[Trace Player](/docs/devtools/trace-player)**-இல் திறக்கவும். இது ஒரு பிரத்யேக read-only player பயன்முறையில் இயங்கும் WebdriverIO DevTools UI:

```sh
show-trace trace-<sessionId>.zip          # bin on PATH after install
npx show-trace trace-<sessionId>.zip      # or via npx
npx show-trace test-results/              # every zip under a folder, listed by test
```

player பின்வருவனவற்றை வழங்குகிறது: DOM time-travel, A11y tab மற்றும் pick-locator overlay, Copy-for-LLM உடன் Transcript tab, Errors / Console / Network / Source dock tabs, மற்றும் scrub செய்யக்கூடிய timeline. அதே portable `.zip` மற்ற standalone trace viewers-இலும், Allure report-இன் உள்ளமைக்கப்பட்ட viewer-இலும் திறக்கும். முழு வழிகாட்டல், அம்சங்கள் மற்றும் keyboard shortcuts-க்கு **[Trace Player](/docs/devtools/trace-player)** பக்கத்தைப் பார்க்கவும்.

எதையும் நிறுவாமல் ஒரு டிரேஸைத் திறக்க, அல்லது அதற்கான link-ஐப் பகிர, [trace.webdriver.io](https://trace.webdriver.io)-இல் உள்ள [hosted player](/docs/devtools/trace-player#hosted-player)-ஐப் பயன்படுத்தவும். அது zip-ஐ உங்கள் browser tab-இலேயே parse செய்கிறது, எதையும் upload செய்வதில்லை. `?trace=<url>` மூலம் ஒரு URL-இலிருந்து zip-ஐத் திறக்கிறது. ஒரு [link](/docs/devtools/trace-player#links) திறக்க வேண்டிய action மற்றும் tab-ஐயும் குறிப்பிடலாம்.

## A11y tab-இல் உள்ள locators {#locators-in-the-a11y-tab}

ஒவ்வொரு adapter-உடனும் வரும் `show-trace` bin அதே archive-ஐ DevTools player-இல் திறக்கிறது. அது கூடுதலாக ஒரு **A11y tab**-ஐ வழங்குகிறது. அதில் ஒவ்வொரு action-க்கும் பதிவுசெய்யப்பட்ட accessibility tree இருக்கும். ஒரு வரிசையைக் click செய்தால் அந்த element-இன் locator நகலெடுக்கப்படும்.

அந்த locators பதிவுசெய்த runner-இன் சொந்த மொழிநடையில் எழுதப்படுகின்றன. எனவே டிரேஸை உருவாக்கிய framework-இல் அவற்றை நேரடியாக ஒட்டலாம். அதன் உரையால் மட்டுமே அடையாளம் காணப்படும் ஒரு element, WebdriverIO-வில் `a*=Logout` ஆகவும், Selenium-இல் `//a[contains(., "Logout")]` ஆகவும் இருக்கும். Selenium-இல் அதைத் தீர்க்கும் அழைப்பான `By.xpath()` தலைப்பாகக் காட்டப்படும். Nightwatch, `button[type="submit"]` போன்ற native CSS locator-ஐ விரும்புகிறது. காரணம், இயல்புநிலை CSS strategy-இன் கீழ் வெறும் selector string-ஐப் படிக்கும் ஒரே runner அதுதான். தனித்துவமான CSS locator இல்லாதபோது மட்டுமே அது XPath-க்குத் திரும்புகிறது (`useXpath()` / `locateStrategy: 'xpath'` என்ற தலைப்புடன்). மற்ற எல்லா locators-உம் portable CSS ஆகும்.

LLM / agent பயன்பாட்டுக்கு `transcript.md`-ஐ நேரடியாகப் படிக்கவும். அது selectors மற்றும் மதிப்புகளுடன் actions-ஐ சுருக்கமாக வழங்கும் Markdown வடிவம்.

## மேலும் அறிய {#learn-more}

- **[Trace Player](/docs/devtools/trace-player)** — `show-trace` player-இன் முழு வழிகாட்டல், அம்சங்கள் மற்றும் keyboard shortcuts.
- **[Allure ஒருங்கிணைப்பு](/docs/devtools/allure)** — trace / screenshot / video கலைப்பொருட்கள் ஒரு Allure report-இல் எப்படி இணைக்கப்படுகின்றன.
- **[Cross-Framework ஆதரவு](/docs/devtools/cross-framework)** — adapter-வாரியான திறன் அட்டவணை (WebdriverIO / Selenium / Nightwatch).
- **[டிரேஸ் பயன்முறை வரம்புகள்](/docs/devtools/limitations)** — டிரேஸ் பயன்முறை தவிர்ப்பவை மற்றும் adapter-வாரியாக அறியப்பட்ட குறைபாடுகள்.
- **[உள்ளமைவுக் குறிப்பு](/docs/devtools/reference)** — அனைத்து options-உம் ஒரே பார்வையில்.