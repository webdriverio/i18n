---
id: emulation
title: எமுலேஷன்
description: "emulate கட்டளையைப் பயன்படுத்தி geolocation, media அம்சங்கள், user agent, நெட்வொர்க், locale, timezone, திரை மற்றும் சாதனங்களை எமுலேட் செய்யுங்கள்."
---

WebdriverIO மூலம் [`emulate`](/docs/api/browser/emulate) கட்டளையைப் பயன்படுத்தி உலாவியின் நடத்தையை எமுலேட் செய்யலாம். இந்தக் கட்டளை தற்போதைய top-level browsing context-க்கான [WebDriver BiDi emulation module](https://w3c.github.io/webdriver-bidi/#module-emulation)-ஐ இயக்குகிறது. மேலெழுதல் (override) உடனடியாகப் பொருந்தும். நீங்கள் பக்கத்தை மீண்டும் ஏற்ற வேண்டியதில்லை. `clock` மட்டும் விதிவிலக்கு: BiDi-யில் clock கட்டளை இல்லை, எனவே அந்த scope இன்னும் fake timers-ஐ நிறுவுகிறது.

<LiteYouTubeEmbed
    id="2bQXzIB_97M"
    title="WebdriverIO Tutorials: The Emulate Command - Emulate Web APIs at Runtime with WebdriverIO"
/>

:::info

இந்த அம்சத்திற்கு உலாவியில் WebDriver Bidi ஆதரவு தேவை. Chrome, Edge மற்றும் Firefox-இன் சமீபத்திய பதிப்புகளில் இந்த ஆதரவு இருந்தாலும், Safari-யில் __இல்லை__. புதுப்பிப்புகளுக்கு [wpt.fyi](https://wpt.fyi/results/webdriver/tests/bidi/emulation?label=experimental&label=master&aligned)-ஐப் பின்தொடருங்கள். மேலும், உலாவிகளைத் தொடங்க நீங்கள் ஒரு cloud vendor-ஐப் பயன்படுத்தினால், உங்கள் vendor-உம் WebDriver Bidi-ஐ ஆதரிக்கிறதா என்பதை உறுதிசெய்யுங்கள்.

உங்கள் சோதனைக்கு WebDriver Bidi-ஐ இயக்க, உங்கள் capabilities-இல் `webSocketUrl: true` அமைக்கப்பட்டிருப்பதை உறுதிசெய்யுங்கள்.

ஒரு கட்டளையைச் செயல்படுத்தாத உலாவி, அந்த அழைப்பை அதன் சொந்தப் பிழையான `unknown command` அல்லது `unsupported operation` மூலம் நிராகரிக்கும். WebdriverIO அந்தப் பிழையைத் திருப்பி அளிக்கும். அது preload script அல்லது CDP-க்கு மாற்றுவழியாகச் செல்லாது.

:::

`emulate` அந்த scope-ஐ அழிக்கும் ஒரு function-ஐத் திருப்பி அளிக்கிறது. [`browser.restore()`](/docs/api/browser/restore) செயலில் உள்ள அனைத்து scope-களையும், அல்லது நீங்கள் பட்டியலிடும் scope-களையும் அழிக்கிறது.

## Geolocation {#geolocation}

உலாவியின் geolocation-ஐ ஒரு குறிப்பிட்ட பகுதிக்கு மாற்றுங்கள், எ.கா.:

```ts
await browser.emulate('geolocation', {
    latitude: 52.52,
    longitude: 13.39,
    accuracy: 100
})
await browser.setPermissions({ name: 'geolocation' }, 'granted')
await browser.url('https://www.google.com/maps')
await browser.$('aria/Show Your Location').click()
await browser.pause(5000)
console.log(await browser.getUrl()) // outputs: "https://www.google.com/maps/@52.52,13.39,16z?entry=ttu"
```

இது `getCurrentPosition` மற்றும் `watchPosition` உட்பட உலாவியின் geolocation stack-ஐப் பயன்படுத்துகிறது. எடுத்துக்காட்டில் உள்ளது போல, ஒரு பக்கத்திற்கு இன்னும் geolocation அனுமதி வழங்கப்பட வேண்டியிருக்கலாம். விருப்பத் தேர்வுப் புலங்கள்: `accuracy`, `altitude`, `altitudeAccuracy`, `heading` மற்றும் `speed`.

பக்கம் ஒரு நிலையைப் படிக்கத் தவறச் செய்ய:

```ts
await browser.emulate('geolocation', { error: 'positionUnavailable' })
```

## Color Scheme மற்றும் பிற media அம்சங்கள் {#color-scheme-and-other-media-features}

`prefers-color-scheme` media அம்சத்தை மாற்றுங்கள்:

```ts
await browser.emulate('colorScheme', 'light')
await browser.url('https://webdriver.io')
const backgroundColor = await browser.$('nav').getCSSProperty('background-color')
console.log(backgroundColor.parsed.hex) // outputs: "#efefef"

await browser.emulate('colorScheme', 'dark')
const backgroundColorDark = await browser.$('nav').getCSSProperty('background-color')
console.log(backgroundColorDark.parsed.hex) // outputs: "#000000"
```

இது CSS `@media (prefers-color-scheme)` மற்றும் [`window.matchMedia`](https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia) இரண்டையும் புதுப்பிக்கிறது. மீண்டும் ஏற்றுதல் தேவையில்லை.

`media` மீதமுள்ள media-feature map-ஐ அமைக்கிறது, எடுத்துக்காட்டாக reduced motion:

```ts
await browser.emulate('media', { prefersReducedMotion: 'reduce', hover: 'none' })
```

`colorScheme` மற்றும் `media` ஒரே map-ஐப் பகிர்ந்துகொள்கின்றன. BiDi கட்டளை முழு map-ஐயும் மாற்றுகிறது, எனவே பிந்தைய அழைப்பே செல்லுபடியாகும். எந்த scope-ஐ restore செய்தாலும் map அழிக்கப்படும்.

`forcedColors` ஒரு வேறுபட்ட கட்டளை. இது forced-colors theme-ஐ (`'light'` அல்லது `'dark'`) அமைக்கிறது, `forced-colors` media அம்சத்தை அல்ல. அந்த media அம்சம் `media`-இல் `forcedColors: 'none' | 'active'` ஆகவே இருக்கும்.

## User Agent {#user-agent}

உலாவியின் user agent-ஐ இவ்வாறு மாற்றுங்கள்:

```ts
await browser.emulate('userAgent', 'Chrome/1.2.3.4 Safari/537.36')
```

இது உலாவியின் user-agent override ஆகும். இது patch செய்யப்பட்ட `navigator.userAgent` property அல்ல. உலாவி vendor-கள் User Agent-ஐப் படிப்படியாக deprecate செய்து வருகின்றனர்.

## Online நிலை {#online-state}

browsing context-ஐ offline ஆக்குங்கள்:

```ts
await browser.emulate('onLine', false)
```

`false` என்பது `{ type: 'offline' }` உடன் `emulation.setNetworkConditions`-ஐ அனுப்புகிறது. Fetch, WebSocket மற்றும் WebTransport தோல்வியடையும், [`navigator.onLine`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine) அதைப் பின்பற்றும். `true`, மற்றும் scope-ஐ restore செய்வது, அந்த நிபந்தனையை அழிக்கிறது. Throughput மற்றும் latency [`throttleNetwork`](/docs/api/browser/throttleNetwork)-இலேயே இருக்கும். BiDi network conditions offline-ஐ மட்டுமே ஆதரிக்கின்றன.

## Locale, timezone மற்றும் touch {#locale-timezone-and-touch}

```ts
await browser.emulate('locale', 'fr-FR')
await browser.emulate('timezone', 'Pacific/Honolulu')
await browser.emulate('touch', 1)
```

`locale` என்பது ஒரு BCP 47 tag. `timezone` என்பது ஒரு IANA பெயர் அல்லது `+02:00` போன்ற offset. `touch` என்பது `maxTouchPoints` ஆகும், மேலும் அது `>= 1` என்ற முழு எண்ணாக இருக்க வேண்டும். `touch`-ஐ restore செய்வது override-ஐ அழிக்கிறது. அதனால் `0`-ஐ அமைக்க முடியாது.

## திரை, orientation மற்றும் layout {#screen-orientation-and-layout}

```ts
await browser.emulate('screen', { width: 390, height: 844 })
await browser.emulate('orientation', { natural: 'portrait', type: 'portrait-primary' })
await browser.emulate('viewportMeta', true)
await browser.emulate('textLayout', 'mobile')
await browser.emulate('scrollbar', 'overlay')
await browser.emulate('scripting', false)
```

`screen` என்பது web-க்கு வெளிப்படுத்தப்படும் திரைப் பகுதி, viewport அல்ல. `orientation.natural` என்பது `'portrait'` அல்லது `'landscape'`. `orientation.type` என்பது `'portrait-primary'`, `'portrait-secondary'`, `'landscape-primary'` அல்லது `'landscape-secondary'`.

`viewportMeta` `true`-ஐ மட்டுமே ஏற்கிறது. spec மதிப்பு `true | null` ஆகும், எனவே `false` இல்லை. Restore அதை அழிக்கிறது. `textLayout` `'mobile'`-ஐ மட்டுமே ஏற்கிறது. `scripting`-ஐ முடக்க மட்டுமே முடியும். spec-ஆல் scripting-ஐ கட்டாயமாக இயக்க முடியாது. `scrollbar` என்பது `'classic'` அல்லது `'overlay'`.

## Clock {#clock}

[`emulate`](/docs/emulation) கட்டளையைப் பயன்படுத்தி உலாவியின் system clock-ஐ மாற்றலாம். இது நேரம் தொடர்பான native global functions-ஐ மேலெழுதி, அவற்றை `clock.tick()` அல்லது வழங்கப்படும் clock object மூலம் synchronous-ஆகக் கட்டுப்படுத்த அனுமதிக்கிறது. இதில் பின்வருவனவற்றைக் கட்டுப்படுத்துவது அடங்கும்:

- `setTimeout`
- `clearTimeout`
- `setInterval`
- `clearInterval`
- `Date Objects`

clock unix epoch-இல் (timestamp 0) தொடங்குகிறது. அதாவது, `emulate` கட்டளைக்கு வேறு எந்த விருப்பங்களையும் நீங்கள் அனுப்பவில்லை என்றால், உங்கள் பயன்பாட்டில் new Date-ஐ உருவாக்கும்போது அதன் நேரம் ஜனவரி 1, 1970 ஆக இருக்கும்.

##### எடுத்துக்காட்டு {#example}

`browser.emulate('clock', { ... })`-ஐ அழைக்கும்போது, அது தற்போதைய பக்கத்திற்கும் அதைத் தொடர்ந்து வரும் அனைத்துப் பக்கங்களுக்கும் global functions-ஐ உடனடியாக மேலெழுதும், எ.கா.:

```ts
const clock = await browser.emulate('clock', { now: new Date(1989, 7, 4) })

console.log(await browser.execute(() => (new Date()).toString()))
// returns "Fri Aug 04 1989 00:00:00 GMT-0700 (Pacific Daylight Time)"

await browser.url('https://webdriverio')
console.log(await browser.execute(() => (new Date()).toString()))
// returns "Fri Aug 04 1989 00:00:00 GMT-0700 (Pacific Daylight Time)"

await clock.restore()

console.log(await browser.execute(() => (new Date()).toString()))
// returns "Thu Aug 01 2024 17:59:59 GMT-0700 (Pacific Daylight Time)"

await browser.url('https://guinea-pig.webdriver.io/pointer.html')
console.log(await browser.execute(() => (new Date()).toString()))
// returns "Thu Aug 01 2024 17:59:59 GMT-0700 (Pacific Daylight Time)"
```

[`setSystemTime`](/docs/api/clock/setSystemTime) அல்லது [`tick`](/docs/api/clock/tick)-ஐ அழைப்பதன் மூலம் system நேரத்தை மாற்றலாம்.

`FakeTimerInstallOpts` object பின்வரும் properties-ஐக் கொண்டிருக்கலாம்:

 ```ts
interface FakeTimerInstallOpts {
    // குறிப்பிட்ட unix epoch உடன் fake timers-ஐ நிறுவுகிறது
    // @default: 0
    now?: number | Date | undefined;

    // fake செய்ய வேண்டிய global methods மற்றும் APIs-இன் பெயர்களைக் கொண்ட array. இயல்பாக, WebdriverIO
    // `nextTick()` மற்றும் `queueMicrotask()`-ஐ மாற்றாது. எடுத்துக்காட்டாக,
    // `browser.emulate('clock', { toFake: ['setTimeout', 'nextTick'] })` என்பது
    // `setTimeout()` மற்றும் `nextTick()`-ஐ மட்டுமே fake செய்யும்
    toFake?: FakeMethod[] | undefined;

    // runAll()-ஐ அழைக்கும்போது இயக்கப்படும் அதிகபட்ச timers எண்ணிக்கை (default: 1000)
    loopLimit?: number | undefined;

    // உண்மையான system நேர மாற்றத்தின் அடிப்படையில் mocked நேரத்தைத் தானாக அதிகரிக்க WebdriverIO-க்குக்
    // கூறுகிறது (எ.கா. உண்மையான system நேரத்தில் ஒவ்வொரு 20ms மாற்றத்திற்கும் mocked நேரம்
    // 20ms அதிகரிக்கப்படும்)
    // @default false
    shouldAdvanceTime?: boolean | undefined;

    // shouldAdvanceTime: true உடன் பயன்படுத்தும்போது மட்டுமே பொருந்தும். உண்மையான system நேரத்தில்
    // ஒவ்வொரு advanceTimeDelta ms மாற்றத்திற்கும் mocked நேரத்தை advanceTimeDelta ms அதிகரிக்கும்
    // @default: 20
    advanceTimeDelta?: number | undefined;

    // 'native' (அதாவது fake அல்லாத) timers-ஐ அவற்றின் சொந்த handlers-க்கு ஒப்படைப்பதன் மூலம்
    // அழிக்க FakeTimers-க்குக் கூறுகிறது. இவை இயல்பாக அழிக்கப்படுவதில்லை, FakeTimers-ஐ நிறுவுவதற்கு
    // முன்பே timers இருந்தால் எதிர்பாராத நடத்தைக்கு வழிவகுக்கக்கூடும்.
    // @default: false
    shouldClearNativeTimers?: boolean | undefined;
}
```

## சாதனம் {#device}

`emulate` கட்டளை ஒரு குறிப்பிட்ட mobile அல்லது desktop சாதனத்தை எமுலேட் செய்வதையும் ஆதரிக்கிறது. desktop உலாவி engines mobile engines-இலிருந்து வேறுபடுவதால், இதை mobile சோதனைக்கு எந்த வகையிலும் பயன்படுத்தக்கூடாது. உங்கள் பயன்பாடு சிறிய viewport அளவுகளுக்குக் குறிப்பிட்ட நடத்தையை வழங்கினால் மட்டுமே இதைப் பயன்படுத்த வேண்டும்.

ஒரு சாதனத்திற்கு, WebdriverIO:

- descriptor-இலிருந்து user agent-ஐ அமைக்கிறது
- viewport மற்றும் device scale factor-ஐ அமைக்கிறது
- descriptor-இல் touch இருந்தால் `maxTouchPoints`-ஐ `1` ஆக அமைக்கிறது, இல்லையெனில் touch-ஐ அழிக்கிறது
- descriptor mobile ஆக இருந்தால் mobile text layout மற்றும் viewport meta tag-ஐ அமைக்கிறது, இல்லையெனில் அவற்றை அழிக்கிறது

Chrome மற்றும் Edge-இல் ஒரு mobile சாதனம் viewport meta tag-ஐ அமைக்காது. அந்த override உடன் Chromium, `position: fixed` elements-ஐ viewport-ஐ விட நான்கு மடங்கு பெரிய box-இல் அமைக்கிறது. உங்கள் பக்கத்திற்கு அதன் viewport meta tag தேவைப்பட்டால், எடுத்துக்காட்டாக `width=1024`, `browser.emulate('viewportMeta', true)`-ஐயும் அழையுங்கள். அப்போது fixed elements மீண்டும் மிகப் பெரியதாகிவிடும்.

இது சாதனப் பெயரிலிருந்து திரை அளவையோ orientation-ஐயோ உருவாக்காது. Viewport என்பது `screen.width` அல்ல. அவற்றுக்கு `screen` மற்றும் `orientation` scope-களைப் பயன்படுத்துங்கள்.

viewport மாற்றம், `emulate` அழைக்கப்பட்டபோது தற்போதையதாக இருந்த top-level context-க்கு அனுப்பப்படுகிறது. சாதனத்தை restore செய்வது, வேறொரு window-க்கு மாறிய பிறகும் கூட, அந்த context-இன் அளவை மாற்றுகிறது.

உலாவி அந்தக் கட்டளைகளில் ஒன்றை நிராகரித்தால், முந்தைய user agent, viewport, touch, text layout மற்றும் viewport meta மீண்டும் அமைக்கப்பட்டு, பிழை திருப்பி அளிக்கப்படும். தனிப்பயன் user agent அல்லது `setViewport` அளவு இயல்புநிலை மதிப்பால் மாற்றப்படாது.

```ts
const restore = await browser.emulate('device', 'iPhone 15')
// உங்கள் பயன்பாட்டைச் சோதியுங்கள் ...

// user agent, viewport, touch, text layout மற்றும் viewport meta-வை மீட்டமைக்கவும்
await restore()
```

WebdriverIO [வரையறுக்கப்பட்ட அனைத்துச் சாதனங்களின்](https://github.com/webdriverio/webdriverio/blob/main/packages/webdriverio/src/deviceDescriptorsSource.ts) நிலையான பட்டியலைப் பராமரிக்கிறது.