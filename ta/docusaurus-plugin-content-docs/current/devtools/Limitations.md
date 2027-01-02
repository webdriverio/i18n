---
id: limitations
title: Trace Mode வரம்புகள்
description: "DevTools trace mode வேண்டுமென்றே பதிவு செய்யாதவற்றையும், WebdriverIO, Selenium மற்றும் Nightwatch adapters முழுவதும் உள்ள அறியப்பட்ட வரம்புகளையும் மதிப்பாய்வு செய்யுங்கள்."
---

[Trace Mode](/docs/devtools/wdio/trace-mode) வேண்டுமென்றே தவிர்ப்பவையும், adapters முழுவதும் அறியப்பட்ட குறைபாடுகளும்.

## Trace mode தவிர்ப்பவை {#what-trace-mode-skips}

- **DevTools UI சாளரம்**: dashboard-க்காக எந்த Chrome instance-உம் திறக்கப்படுவதில்லை.
- **Backend port-bind**: JavaScript adapters எந்த localhost port-ஐயும் ஒதுக்குவதில்லை. Python adapter இன்னும் backend-ஐத் தொடங்குகிறது (அல்லது ஏற்கனவே இயங்கும் backend-உடன் இணைகிறது), ஏனெனில் archive-ஐ உருவாக்குவது backend தான். ஆனால் அது எந்த சாளரத்தையும் திறப்பதில்லை.
- **`screencast.enabled`**: live mode-இன் தொடர்ச்சியான `.webm` பதிவு trace mode-இல் புறக்கணிக்கப்படுகிறது (ஒரு எச்சரிக்கை log செய்யப்படும்). அதற்குப் பதிலாக, trace mode **இயல்பாகவே** archive-இல் அடர்த்தியான [`filmstrip`](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip)-ஐப் பதிவு செய்கிறது (ஒவ்வொரு action-க்கும் ஒரு frame மட்டும் வேண்டுமெனில் `filmstrip: false` என அமைக்கவும்). இயக்கப்பட்டிருந்தால், ஒவ்வொரு test-க்குமான [`video`](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) slices-ஐயும் பதிவு செய்கிறது. Screencast **tuning** புலங்கள் (`quality`, `maxWidth`, `pollIntervalMs`, …) எந்த recorder இயங்கினாலும் அதற்குத் தொடர்ந்து பொருந்தும்.
- **`wdio-trace-<sessionId>.json` dump**: இது முழுவதுமாக நீக்கப்பட்டுவிட்டது. WDIO live mode முன்பு எழுதிவந்த legacy monolithic JSON இனி இல்லை. Live mode இப்போது dashboard-க்கு stream செய்கிறது, disk-இல் எதையும் எழுதுவதில்லை. `trace.zip` மட்டுமே ஒரே trace artifact.

## அறியப்பட்ட வரம்புகள் {#known-limitations}

- **Nightwatch BDD `describe/it`**: `traceGranularity: 'test'` ஒரே ஒரு **session-scoped slice**-ஆகச் சுருங்கிவிடுகிறது. காரணம், Nightwatch தனித்தனி `it`-களை உள்ளுக்குள்ளேயே இயக்குகிறது, plugin காணக்கூடிய per-test hook எதுவும் இல்லை. எனவே slice முதல் test-உடன் இணைக்கப்படுகிறது. Metadata பதிவு (manifest-இல் உள்ள ஒவ்வொரு testcase-இன் நிலை) பாதிக்கப்படுவதில்லை. ஆனால் இந்த interface-இல், ஒவ்வொரு `it`-க்குமான trace/screenshot/video keying மற்றும் retry-aware retention ஆகியவை session அளவுக்குக் குறைகின்றன. Nightwatch-இன் **exports-object** மற்றும் **Cucumber** interfaces ஒவ்வொரு scenario/test-க்குமான hooks-ஐ வழங்குவதால், அவற்றில் உண்மையான per-test slicing கிடைக்கும். (WebdriverIO mocha/cucumber மற்றும் Selenium mocha பாதிக்கப்படுவதில்லை.)
- **Nightwatch retry-aware retention**: `retain-on-failure` மட்டுமே வேலை செய்கிறது. `--retries` பயன்படுத்தும்போது Nightwatch ஒரு testcase-ஐ per-test hooks-ஐ மீண்டும் இயக்காமல் உள்ளுக்குள்ளேயே மீண்டும் இயக்குகிறது. அதனால் மற்ற retry-aware policies முழுமையாகச் செயல்படுவதில்லை. [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy)-ஐப் பார்க்கவும்.
- **Nightwatch Allure attach**: ஒவ்வொரு test-க்குமான `screenshot`/`video` கோப்புகளும் manifest பதிவும் உருவாக்கப்படுகின்றன, ஆனால் அவை report-இல் inline-ஆக இணைக்கப்படுவதில்லை. [Allure integration](/docs/devtools/allure)-ஐப் பார்க்கவும்.
- **Popup flows-க்கு Chrome 155 அல்லது 158+ தேவை.** `window.open()` மூலம் திறக்கப்பட்ட tab-க்கு அனுப்பப்படும் WebDriver BiDi command-க்கு Chrome 156 மற்றும் 157 ஒருபோதும் பதிலளிப்பதில்லை ([crbug 571161446](https://issues.chromium.org/issues/571161446), 158.0.8106.0-இல் சரிசெய்யப்பட்டது). இந்த இரண்டு பதிப்புகளிலும், Appium அல்லாத sessions-இல், DevTools காத்திருக்கும் capture calls ஒரு உச்ச நேர வரம்புக்குப் பிறகு கைவிடப்படுகின்றன, அதனால் test தொடர்ந்து இயங்குகிறது. அந்த வரம்புகள்:
  - BiDi preload registration, console மற்றும் network subscriptions-க்கு 10 s (எல்லா adapters-இலும்). அதன் பிறகு session per-document injection-க்கும், page-இன் சொந்த console மற்றும் network-க்கும் மாறிவிடுகிறது.
  - WebdriverIO மற்றும் Selenium adapters-இல், collector drain அல்லது injection-க்கு 5 s.
  - WebdriverIO மற்றும் Selenium adapters-இல், screenshot, url அல்லது performance read-க்கு 4 s.

  ஒரு session-இல் முதல் timeout ஏற்படும்போது, இந்த bug-ஐக் குறிப்பிடும் எச்சரிக்கை log செய்யப்படும். Test, பதிலளிக்காமல் hang ஆன popup-இல் இருக்கும் வரை, அதை நோக்கிய ஒவ்வொரு capture call-உம் தன் முழு நேர வரம்பு வரை காத்திருக்கும். DevTools இல்லாவிட்டாலும் நடப்பதைப் போலவே, popup-க்கு test அனுப்பும் சொந்த commands-உம் hang ஆகலாம். மற்ற எல்லா browsers-உம், எல்லா Appium sessions-உம் இதனால் பாதிக்கப்படுவதில்லை.
- **Page capture-க்கு WebdriverIO-க்கு WebDriver BiDi தேவை** (Chrome 114+, Firefox 130+; தானாகவே இயக்கப்படும்). Appium sessions இதைத் தவிர்க்கின்றன; அங்கு `'wdio:enforceWebDriverClassic': true` என அமைக்கவும்.
- **Live mode-இல் Safari முன்னணி சாளரமாகவே இருக்க வேண்டும்**: Safari, synthesized clicks மற்றும் keys-ஐத் தன் முன்னணி (frontmost) சாளரத்துக்கு மட்டுமே வழங்குகிறது. இருந்தாலும் எல்லா நேரத்திலும் வெற்றி என்றே தெரிவிக்கிறது. எனவே dashboard அல்லது வேறு ஏதேனும் சாளரம் முன்னால் இருக்கும்போது அனுப்பப்படும் input எங்கும் சென்றடைவதில்லை.
  - Selenium (JavaScript) adapter தன் dashboard-ஐ Safari-க்குப் பின்னால் திறக்கிறது, ஒவ்வொரு input-க்கும் முன் session-இன் சாளரத்தை முன்னுக்குக் கொண்டுவருகிறது.
  - WebdriverIO service, Nightwatch மற்றும் Python ஆகியவை session தொடங்கிய பிறகு Safari-ஐ ஒருமுறை முன்னுக்குக் கொண்டுவருகின்றன (macOS, local Safari மட்டும்).

  Live Safari run நடந்துகொண்டிருக்கும்போது, dashboard உட்பட வேறு எந்த சாளரத்திலும் click செய்ய வேண்டாம். Trace mode எந்தச் சாளரத்தையும் திறக்காததால் இதனால் பாதிக்கப்படுவதில்லை.
- **BiDi இல்லாத Network**: Safari மற்றும் Appium sessions-இல், Network tab-இன் தரவு page-இன் சொந்த `fetch` / `XMLHttpRequest` patch மற்றும் Resource Timing buffer-இலிருந்து வருகிறது. எனவே `fetch` / XHR மூலம் page செய்யாத loads-க்கு headers அல்லது body இருக்காது; Safari-இல் status-உம் இருக்காது. Native app session, appium-interceptor plugin மூலம் மட்டுமே network-ஐப் பதிவு செய்கிறது (`appium:intercept: true`, Android). [Native app network](/docs/devtools/mobile#native-app-network) மற்றும் [Network Logs](/docs/devtools/wdio/network-logs#without-webdriver-bidi)-ஐப் பார்க்கவும்.
- **Hybrid apps**: Hybrid app-ஐ அதன் webview-க்குள் பின்தொடர்வது WebdriverIO மட்டுமே. மேலும், hybrid app-இன் webview actions-இல் ஒவ்வொரு action-க்குமான element data, A11y tree அல்லது settle screenshot எதுவும் இருக்காது. [Mobile Testing](/docs/devtools/mobile)-ஐப் பார்க்கவும்.
- **Redaction, அது அறிந்தவற்றையும் அதற்குச் சொல்லப்பட்டவற்றையும் மட்டுமே மறைக்கிறது; காட்டப்படும் அனைத்தையும் அல்ல**: பின்வருபவை `••••` ஆக மாற்றப்படுகின்றன:
  - `<input type="password">`-இல் தட்டச்சு செய்யப்பட்ட password
  - credential header மற்றும் cookie மதிப்புகள்
  - `secrets`-இல் பட்டியலிடப்பட்ட எந்த மதிப்பும்

  இந்த மாற்றம் command rows, `transcript.md`, test source, console வரிகள், request bodies மற்றும் replay செய்யப்பட்ட page ஆகியவற்றில் நடக்கிறது. ஆனால் screenshots மற்றும் screencast, மற்ற புலங்களில் தட்டச்சு செய்யப்பட்ட உரை, password தட்டச்சு செய்யப்படுவதற்கு முன்பே live dashboard பெற்ற எதுவும், run-இல் காட்டப்பட்டதை அப்படியே வைத்திருக்கும். ஒரு trace archive-ஐ, அதை உருவாக்கிய run எவ்வளவு sensitive-ஆனதோ அதே அளவு sensitive-ஆனதாகக் கருதுங்கள். [Secret redaction](/docs/devtools/dashboard#secret-redaction)-ஐப் பார்க்கவும்.
- **Chrome அல்லாத browsers-இல் video/filmstrip**: CDP push path இல்லாத browsers-இல் recorder `takeScreenshot`-ஐ poll செய்கிறது. இது கூடுதல் WebDriver round-trips-ஐச் சேர்க்கிறது, (Allure-இன் கீழ்) step log-ஐ நிரப்பிவிடுகிறது. இதற்கு reporter-இன் step-silencing options-ஐ உடன் பயன்படுத்துங்கள். ஒரு command அல்லது per-action capture driver-ஐப் பிடித்திருக்கும்போது recorder அந்த tick-ஐத் தவிர்க்கிறது. அதனால் அதன் polls test-க்கு முன்னால் வரிசையில் காத்திருப்பதில்லை.