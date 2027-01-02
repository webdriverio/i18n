---
id: allure
title: Allure ஒருங்கிணைப்பு
description: "trace zip-கள், screenshot-கள் மற்றும் வீடியோக்கள் போன்ற DevTools trace-mode கலைப்பொருட்களை உங்கள் Allure அறிக்கையுடன் தானாக இணைக்கவும்."
---

Trace-mode கலைப்பொருட்கள் — trace zip மற்றும் ஒவ்வொரு சோதனைக்குமான screenshot மற்றும் வீடியோ — Allure அறிக்கையுடன் தானாக இணைக்கப்படுகின்றன, எனவே அவற்றை அறிக்கையிலிருந்து நேரடியாகத் திறக்கலாம். trace mode-ஐ எவ்வாறு இயக்குவது மற்றும் இந்தக் கலைப்பொருட்களை எவ்வாறு உருவாக்குவது என்பதற்கு [Trace Mode](/docs/devtools/wdio/trace-mode) பக்கத்தைப் பார்க்கவும்.

Allure reporter இருக்கும்போது, trace-mode கலைப்பொருட்கள் Allure அறிக்கையுடன் தானாக இணைக்கப்படுகின்றன — கூடுதல் இணைப்பு அமைப்பு எதுவும் தேவையில்லை:

- **`traceGranularity: 'test'`** — ஒவ்வொரு சோதனையின் `trace.zip` (`application/zip`, `show-trace`-இல் திறக்கும் ஒரு பதிவிறக்கம்), `screenshot` (`image/png`, inline) மற்றும் `video` (`video/webm`, inline) ஆகியவை அந்தச் சோதனையின் card-உடன் இணைக்கப்படுகின்றன. சோதனை வாரியான Allure அறிக்கைக்குப் பயன்படுத்த வேண்டிய granularity இதுவே. சோதனை வாரியான `video`-வை encode செய்ய `PATH`-இல் `ffmpeg` இருக்க வேண்டும்.
- **`traceGranularity: 'session'` / `'spec'`** — session/spec முழுவதையும் உள்ளடக்கிய trace வட்டில் எழுதப்பட்டு [artifacts manifest](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest)-இல் பட்டியலிடப்படுகிறது, ஆனால் தனிப்பட்ட சோதனை card-களுடன் **இணைக்கப்படுவதில்லை**: ஒரு session/spec trace அதன் அனைத்துச் சோதனைகளும் இயங்கி முடிந்த பிறகே இறுதி செய்யப்படுகிறது, அந்த நேரத்தில் அவற்றின் Allure card-கள் மூடப்பட்டிருக்கும், இணைப்பதற்கு திறந்த சோதனை எதுவும் இருக்காது. இருப்பினும் அதைக் காட்ட, உங்கள் சொந்த `onComplete` hook-இல் manifest-ஐ post-process செய்யவும்.

Adapter வாரியான ஆதரவு:

| Adapter | இணைக்கும் முறை |
|---|---|
| **WebdriverIO** | `@wdio/allure-reporter`-இன் `addAttachment` மூலம் முழுமையான ஆதரவு. |
| **Selenium** | `allure-js-commons`-இன் `attachment()` மூலம் — runtime-சாராதது, எந்த Allure runner adapter-இன் கீழும் இணைக்கிறது, செயலில் உள்ள `allure-js-commons` runtime இருந்தால் மட்டுமே. |
| **Nightwatch** | **உருவாக்க மட்டும்** — கோப்புகள் + manifest எழுதப்படுகின்றன, ஆனால் inline-ஆக இணைக்கப்படுவதில்லை (live Allure attach API இல்லை). |

**உட்பொதிக்கப்பட்ட trace viewer.** archive ஒரு portable, நிலையான trace-viewer on-disk வடிவத்தைப் பயன்படுத்துவதால், Allure அறிக்கையின் சொந்த **உட்பொதிக்கப்பட்ட trace viewer** (Allure ≥ 2.35) இணைக்கப்பட்ட `trace.zip`-ஐ அறிக்கைக்குள்ளேயே நேரடியாகத் திறக்க முடியும்.

**அறிக்கை இரைச்சல்.** trace mode-இல், timeline-ஐ உருவாக்க capture ஒவ்வொரு செயலுக்கும் ஒரு `takeScreenshot` எடுக்கிறது; Allure ஒவ்வொரு WebDriver கட்டளையையும் ஒரு step ஆகவும், ஒவ்வொரு `takeScreenshot`-க்கும் ஒரு screenshot-ஆகவும் பதிவு செய்கிறது. reporter-இன் சொந்த options மூலம் அந்த வெள்ளத்தை அமைதிப்படுத்தவும் — trace / screenshot / video இணைப்புகள் பாதிக்கப்படுவதில்லை:

```ts
reporters: [
  ['allure', {
    outputDir: 'allure-results',
    disableWebdriverStepsReporting: true,
    disableWebdriverScreenshotsReporting: true
  }]
]
```