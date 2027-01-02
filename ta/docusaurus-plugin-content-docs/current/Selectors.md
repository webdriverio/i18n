---
id: selectors
title: செலக்டர்கள்
description: "CSS, உரை, XPath, அணுகல்தன்மைப் பெயர், ARIA role மற்றும் பிற செலக்டர் உத்திகள் மூலம் எலிமென்ட்களைக் கண்டறியுங்கள். இவற்றில் எவை மிக நிலையானவை என்பதையும் அறிந்துகொள்ளுங்கள்."
---

[WebDriver Protocol](https://w3c.github.io/webdriver/) ஒரு எலிமென்டைத் தேட பல செலக்டர் உத்திகளை வழங்குகிறது. எலிமென்ட்களைத் தேர்ந்தெடுப்பதை எளிமையாக வைத்திருக்க WebdriverIO அவற்றை எளிமைப்படுத்துகிறது. எலிமென்ட்களைத் தேடும் கட்டளைகள் `$` மற்றும் `$$` என்று அழைக்கப்பட்டாலும், அவற்றுக்கும் jQuery அல்லது [Sizzle Selector Engine](https://github.com/jquery/sizzle)-க்கும் எந்தத் தொடர்பும் இல்லை என்பதைக் கவனத்தில் கொள்ளவும்.

பல்வேறு செலக்டர்கள் கிடைத்தாலும், அவற்றில் சில மட்டுமே சரியான எலிமென்டை நிலையான முறையில் கண்டறிய உதவுகின்றன. எடுத்துக்காட்டாக, பின்வரும் பொத்தானை எடுத்துக்கொள்வோம்:

```html
<button
  id="main"
  class="btn btn-large"
  name="submission"
  role="button"
  data-testid="submit"
>
  Submit
</button>
```

பின்வரும் செலக்டர்களில் எவற்றை நாங்கள் __பரிந்துரைக்கிறோம்__, எவற்றை __பரிந்துரைக்கவில்லை__ என்பது கீழே:

| செலக்டர் | பரிந்துரை | குறிப்புகள் |
| -------- | ----------- | ----- |
| `$('button')` | 🚨 ஒருபோதும் வேண்டாம் | மிக மோசமானது - மிகவும் பொதுவானது, சூழல் இல்லை. |
| `$('.btn.btn-large')` | 🚨 ஒருபோதும் வேண்டாம் | மோசமானது. ஸ்டைலிங்குடன் பிணைக்கப்பட்டுள்ளது. அடிக்கடி மாறக்கூடியது. |
| `$('#main')` | ⚠️ குறைவாக மட்டும் | சற்று சிறந்தது. ஆனால் இன்னும் ஸ்டைலிங் அல்லது JS event listener-களுடன் பிணைக்கப்பட்டுள்ளது. |
| `$(() => document.queryElement('button'))` | ⚠️ குறைவாக மட்டும் | பயனுள்ள தேடல், ஆனால் எழுதுவது சிக்கலானது. |
| `$('button[name="submission"]')` | ⚠️ குறைவாக மட்டும் | HTML பொருள்கொண்ட `name` பண்புடன் பிணைக்கப்பட்டுள்ளது. |
| `$('button[data-testid="submit"]')` | ✅ நல்லது | கூடுதல் பண்பு தேவை, a11y உடன் தொடர்பில்லை. |
| `$('aria/Submit')` | ✅ நல்லது | நல்லது. பயனர் பக்கத்துடன் தொடர்புகொள்ளும் விதத்தை ஒத்திருக்கிறது. மொழிபெயர்ப்புகள் புதுப்பிக்கப்படும்போது உங்கள் சோதனைகள் உடையாமல் இருக்க மொழிபெயர்ப்புக் கோப்புகளைப் பயன்படுத்த பரிந்துரைக்கப்படுகிறது. WebDriver BiDi அமர்வுகளில் இது உலாவியின் accessibility tree-ஐப் பயன்படுத்துகிறது. Classic அமர்வுகளில் இது XPath-க்குத் திரும்புகிறது, பெரிய பக்கங்களில் மெதுவாக இருக்கலாம். |
| `$('button=Submit')` | ✅ எப்போதும் | மிகச் சிறந்தது. பயனர் பக்கத்துடன் தொடர்புகொள்ளும் விதத்தை ஒத்திருக்கிறது, வேகமானதும் கூட. மொழிபெயர்ப்புகள் புதுப்பிக்கப்படும்போது உங்கள் சோதனைகள் உடையாமல் இருக்க மொழிபெயர்ப்புக் கோப்புகளைப் பயன்படுத்த பரிந்துரைக்கப்படுகிறது. |

## கண்டிப்பான பயன்முறை (Strict Mode) {#strict-mode}

v10 முதல் [`$`](/docs/api/browser/$) கட்டளை __கண்டிப்பானது__: அது சரியாக ஒரே ஒரு எலிமென்டைக் குறிக்கிறது. செலக்டர் ஒன்றுக்கு மேற்பட்ட எலிமென்ட்களுடன் பொருந்தினால், முதல் பொருத்தத்தை அமைதியாகத் தேர்ந்தெடுப்பதற்குப் பதிலாக கட்டளை `StrictSelectorError`-ஐ வீசுகிறது:

```js
// பக்கத்தில் 12 பொத்தான்கள் உள்ளன
await $('button').click()
// StrictSelectorError: strict mode violation: `$("button")` resolved to 12 elements, expected 1.
```

இது [Playwright locators](https://playwright.dev/docs/locators#strictness)-இன் நடத்தையைப் போன்றதே. Cypress வேறுபடுகிறது: அதன் தேடல்கள் பல எலிமென்ட்களைத் தரலாம், மேலும் [`.click()`](https://docs.cypress.io/api/commands/click#Click-all-elements-with-id-starting-with-btn) போன்ற செயல் கட்டளைகளே இயல்பாக பல-எலிமென்ட் பொருளை நிராகரிக்கின்றன. கண்டிப்பான பயன்முறை மிகவும் பரந்த செலக்டர்களை வெளிப்படுத்துகிறது; இல்லையெனில் பக்கம் வளரும்போது அவை அமைதியாக தவறான எலிமென்டுடன் தொடர்புகொள்ளும்.

இந்த விதி ஒரு [சங்கிலியின்](#chain-selectors) ஒவ்வொரு படிக்கும், `$` ஏற்கும் ஒவ்வொரு செலக்டர் வகைக்கும் பொருந்தும் — string செலக்டர்கள் (shadow DOM-ஐ ஊடுருவுபவை உட்பட), [JS functions](#js-function), [மொபைல் செலக்டர்கள்](#mobile-selectors) மற்றும் [தனிப்பயன் உத்தி](#custom-selector-strategies) குறிப்புகள்.

### எவை பாதிக்கப்படுவதில்லை {#what-is-not-affected}

- `$$` தொடர்ந்து பூஜ்ஜியம் அல்லது பல எலிமென்ட்களை ஒரு [`ElementArray`](/docs/api/browser/$$) ஆகத் திருப்பித் தருகிறது. எண்ணிக்கையைப் படிப்பதற்கு முன் அல்லது `for...of` பயன்படுத்துவதற்கு முன் பட்டியலை (அல்லது அதன் `.length`-ஐ) await செய்யவும். `for await` பட்டியலில் நேரடியாகவே வேலை செய்யும்.
- பிரத்யேக உதவிக் கட்டளைகளான `custom$`, `shadow$` மற்றும் `react$` கண்டிப்பானவை அல்ல — அவை, அவற்றின் `$$` இணைகளைப் போலவே, இன்னும் முதல் பொருத்தத்தையே திருப்பித் தருகின்றன.
- எதனுடனும் பொருந்தாத செலக்டர் இன்னும் தாமதமாக-தீர்க்கப்படும் (lazily-resolved) எலிமென்டைத் தருகிறது, எனவே [`waitForExist`](/docs/api/element/waitForExist) மற்றும் [auto-waiting](/docs/autowait) நடத்தை மாறவில்லை.
- ஒரு எலிமென்ட் குறிப்பைக் கொடுப்பது, எ.கா. `$(await browser.getActiveElement())`, எப்போதும் ஒரே ஒரு node-ஐக் குறிக்கும், அது ஒருபோதும் சரிபார்க்கப்படுவதில்லை.

:::info v10-க்கு இடம்பெயர்தல்

கண்டிப்பான பயன்முறை மீறல்களுக்காக உங்கள் சோதனைத் தொகுப்பை எவ்வாறு தணிக்கை செய்வது, தனிப்பட்ட தேடல்களைக் குறுக்குவது அல்லது விலக்குவது, திட்டம் முழுவதும் கண்டிப்பான பயன்முறையை முடக்குவது ஆகியவற்றுக்கு [v10 இடம்பெயர்வு வழிகாட்டியைப்](/docs/v10-migration) பார்க்கவும்.

:::

## CSS Query Selector {#css-query-selector}

வேறுவிதமாகக் குறிப்பிடப்படாவிட்டால், WebdriverIO [CSS selector](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Selectors) முறையைப் பயன்படுத்தி எலிமென்ட்களைத் தேடும், எ.கா.:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L7-L8
```

## இணைப்பு உரை (Link Text) {#link-text}

குறிப்பிட்ட உரையைக் கொண்ட ஒரு anchor எலிமென்டைப் பெற, சமக்குறி (`=`) உடன் தொடங்கும் உரையைக் கொண்டு தேடவும்.

எடுத்துக்காட்டாக:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L3
```

இந்த எலிமென்டை நீங்கள் இவ்வாறு அழைத்துத் தேடலாம்:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L16-L18
```

## பகுதி இணைப்பு உரை (Partial Link Text) {#partial-link-text}

காணக்கூடிய உரை உங்கள் தேடல் மதிப்புடன் பகுதியளவு பொருந்தும் anchor எலிமென்டைக் கண்டறிய,
தேடல் string-க்கு முன்னால் `*=` பயன்படுத்தித் தேடவும் (எ.கா. `*=driver`).

மேலே உள்ள எடுத்துக்காட்டிலிருந்து எலிமென்டை இவ்வாறும் அழைத்துத் தேடலாம்:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L24-L26
```

__குறிப்பு:__ ஒரே செலக்டரில் பல செலக்டர் உத்திகளைக் கலக்க முடியாது. அதே இலக்கை அடைய பல சங்கிலித் தொடர் எலிமென்ட் தேடல்களைப் பயன்படுத்தவும், எ.கா.:

```js
const elem = await $('header h1*=Welcome') // இது வேலை செய்யாது!!!
// இதற்குப் பதிலாக இதைப் பயன்படுத்தவும்
const elem = await $('header').$('*=driver')
```

## குறிப்பிட்ட உரையுடன் கூடிய எலிமென்ட் {#element-with-certain-text}

இதே நுட்பத்தை எலிமென்ட்களுக்கும் பயன்படுத்தலாம். கூடுதலாக, தேடலில் `.=` அல்லது `.*=` பயன்படுத்தி எழுத்து வடிவ வேறுபாடற்ற (case-insensitive) பொருத்தத்தையும் செய்யலாம்.

எடுத்துக்காட்டாக, "Welcome to my Page" என்ற உரையுடன் கூடிய நிலை 1 தலைப்புக்கான தேடல் இதோ:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L2
```

இந்த எலிமென்டை நீங்கள் இவ்வாறு அழைத்துத் தேடலாம்:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/13eddfac6f18a2a4812cc09ed7aa5e468f392060/selectors/example.js#L35C1-L38
```

அல்லது பகுதி உரைத் தேடலைப் பயன்படுத்தி:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/13eddfac6f18a2a4812cc09ed7aa5e468f392060/selectors/example.js#L44C9-L47
```

இதே முறை `id` மற்றும் `class` பெயர்களுக்கும் வேலை செய்யும்:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L4
```

இந்த எலிமென்டை நீங்கள் இவ்வாறு அழைத்துத் தேடலாம்:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/13eddfac6f18a2a4812cc09ed7aa5e468f392060/selectors/example.js#L49-L67
```

__குறிப்பு:__ ஒரே செலக்டரில் பல செலக்டர் உத்திகளைக் கலக்க முடியாது. அதே இலக்கை அடைய பல சங்கிலித் தொடர் எலிமென்ட் தேடல்களைப் பயன்படுத்தவும், எ.கா.:

```js
const elem = await $('header h1*=Welcome') // இது வேலை செய்யாது!!!
// இதற்குப் பதிலாக இதைப் பயன்படுத்தவும்
const elem = await $('header').$('h1*=Welcome')
```

## Tag பெயர் {#tag-name}

குறிப்பிட்ட tag பெயருடன் கூடிய எலிமென்டைத் தேட, `<tag>` அல்லது `<tag />` பயன்படுத்தவும்.

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L5
```

இந்த எலிமென்டை நீங்கள் இவ்வாறு அழைத்துத் தேடலாம்:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L61-L62
```

## Name பண்பு {#name-attribute}

குறிப்பிட்ட name பண்புடன் கூடிய எலிமென்ட்களைத் தேட, `[name="some-name"]` போன்ற CSS செலக்டரைப் பயன்படுத்தவும். மொபைல் அமர்வில் அதே சுருக்கம் Appium-இன் `name` locator உத்தியுடன் அனுப்பப்படுகிறது:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L6
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L68-L69
```

__குறிப்பு:__ `name` locator உத்தி ஒரு Appium locator ஆகும். டெஸ்க்டாப் அமர்வுகள் `[name="some-name"]`-ஐ CSS உத்தியிலேயே வைத்திருக்கின்றன.

## xPath {#xpath}

குறிப்பிட்ட [xPath](https://developer.mozilla.org/en-US/docs/Web/XPath) மூலமும் எலிமென்ட்களைத் தேட முடியும்.

ஒரு xPath செலக்டர் `//body/div[6]/div[1]/span[1]` போன்ற வடிவத்தைக் கொண்டிருக்கும்.

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/xpath.html
```

இரண்டாவது பத்தியை நீங்கள் இவ்வாறு அழைத்துத் தேடலாம்:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L75-L76
```

DOM tree-இல் மேலும் கீழும் பயணிக்கவும் xPath-ஐப் பயன்படுத்தலாம்:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L78-L79
```

## அணுகல்தன்மைப் பெயர் செலக்டர் (Accessibility Name Selector) {#accessibility-name-selector}

எலிமென்ட்களை அவற்றின் அணுகல்தன்மைப் பெயரால் (accessible name) தேடவும். ஒரு எலிமென்ட் focus பெறும்போது screen reader அறிவிப்பதே அணுகல்தன்மைப் பெயர் ஆகும். அணுகல்தன்மைப் பெயரின் மதிப்பு காட்சி உள்ளடக்கமாகவோ அல்லது மறைக்கப்பட்ட மாற்று உரையாகவோ இருக்கலாம்.

[WebDriver BiDi](https://w3c.github.io/webdriver-bidi/) அமர்வுகளில் (Chrome, Edge, Firefox மற்றும் BiDi திறன் கொண்ட பிற உலாவிகள்) WebdriverIO முதலில் accessibility locator உடன் [`browsingContext.locateNodes`](https://w3c.github.io/webdriver-bidi/#command-browsingContext-locateNodes)-ஐப் பயன்படுத்துகிறது. இது உலாவியின் accessibility tree-ஐ நேரடியாகத் தேடுகிறது, பொதுவாக XPath தோராயத்தை விட மிக வேகமானது. accessibility locator எதையும் கண்டறியவில்லை என்றால், ஏற்கனவே உள்ள `aria/` தேடல்கள் தொடர்ந்து பொருந்தும் வகையில் WebdriverIO Classic XPath heuristic-க்குத் திரும்புகிறது.

:::info

இந்த செலக்டர் பற்றி மேலும் எங்கள் [வெளியீட்டு வலைப்பதிவு இடுகையில்](/blog/2022/09/05/accessibility-selector) படிக்கலாம்

:::

### `aria-label` மூலம் பெறுதல் {#fetch-by-aria-label}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L1
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L86-L87
```

### `aria-labelledby` மூலம் பெறுதல் {#fetch-by-aria-labelledby}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L2-L3
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L93-L94
```

### உள்ளடக்கம் மூலம் பெறுதல் {#fetch-by-content}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L4
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L100-L101
```

### தலைப்பு (title) மூலம் பெறுதல் {#fetch-by-title}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L5
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L107-L108
```

### `alt` பண்பு மூலம் பெறுதல் {#fetch-by-alt-property}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L6
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L114-L115
```

## Role செலக்டர் {#role-selector}

ஒரு screen reader விவரிக்கும் விதத்தில், எலிமென்ட்களை அவற்றின் ARIA role மற்றும் அணுகல்தன்மைப் பெயரால் தேடவும்: "*Add to cart* பொத்தான்". class பெயர்கள், test id-கள் அல்லது DOM அமைப்பு மாறினாலும் ஒரு role மற்றும் பெயர் தொடர்ந்து பொருந்தும்.

```js
await $('role/button[name="Add to cart"]').click()
await expect($('role/heading[name="Order summary"]')).toBeDisplayed()

// role மட்டும்
const rows = await $$('role/row')

// ஒரு பெற்றோர் எலிமென்டுக்குள் வரம்பிடப்பட்டது
const dialog = $('role/dialog[name="Checkout"]')
await dialog.$('role/button[name="Pay now"]').click()
```

தொடரியல் `role/<role>` அல்லது `role/<role>[name="<accessible name>"]` ஆகும். ஒற்றை மேற்கோள்களும் வேலை செய்யும், பெயருக்குள் உள்ள மேற்கோள் backslash மூலம் escape செய்யப்படுகிறது: `role/button[name="Say \"hi\""]`.

- பெயர் முழு அணுகல்தன்மைப் பெயருடன் பொருந்த வேண்டும்.
- role ஒரு ARIA role ஆக இருக்க வேண்டும். எழுத்துப்பிழை இருந்தால் மிக நெருக்கமான சரியான role-உடன் தோல்வியடையும், எடுத்துக்காட்டாக `"buton" is not an ARIA role. Did you mean "button"?`.
- `img` மற்றும் அதன் ARIA 1.3 பெயரான `image` ஒரே role ஆகும்.
- மற்ற எல்லா செலக்டர்களைப் போலவே இந்த செலக்டரும் `$`-இன் [கண்டிப்பான பயன்முறையைப்](#strict-mode) பின்பற்றுகிறது.

ஒரு [WebDriver BiDi](https://w3c.github.io/webdriver-bidi/) அமர்வில், WebdriverIO role மற்றும் பெயரை [`browsingContext.locateNodes`](https://w3c.github.io/webdriver-bidi/#command-browsingContext-locateNodes)-க்கு அனுப்புகிறது. உதவித் தொழில்நுட்பம் பக்கத்தைப் பார்க்கும் அதே விதத்தில் உலாவியே இரண்டையும் கணக்கிடுகிறது. திறந்த shadow root-களுக்குள்ளும், வேறு origin-இலிருந்து வரும் frame-கள் உட்பட frame-களுக்குள்ளும் உள்ள எலிமென்ட்கள் கண்டறியப்படுகின்றன. உலாவி எந்த எலிமென்டையும் கண்டறியவில்லை என்றால், heuristic-க்குத் திரும்புதல் இல்லை. role-ஐ உலாவியே தீர்மானிக்கிறது என்பதைக் கவனிக்கவும்: எடுத்துக்காட்டாக, headers அல்லது caption இல்லாத ஒரு `<table>` ஒரு layout table ஆக இருக்கலாம், அப்போது அதன் வரிசைகளுக்கு `row` role இருக்காது.

WebDriver Classic அமர்வில், மற்றும் ஒரு உலாவி role locator-ஐ ஆதரிக்காதபோது, Testing Library பயன்படுத்தும் செயலாக்கமான [`dom-accessibility-api`](https://github.com/eps1lon/dom-accessibility-api) மூலம் WebdriverIO பக்கத்தில் role மற்றும் அணுகல்தன்மைப் பெயரைக் கணக்கிடுகிறது. label இல்லாத ஒரு உரைப் புலம், உலாவிகள் செய்வது போலவே, அதன் `placeholder` மூலம் பெயரிடப்படுகிறது. native மொபைல் app சூழலில் role செலக்டர் கிடைக்காது. அங்கு ஒரு [accessibility id](#accessibility-id)-ஐப் பயன்படுத்தவும்.

## ARIA - Role பண்பு {#aria---role-attribute}

[ARIA roles](https://www.w3.org/TR/html-aria/#docconformance) அடிப்படையில் எலிமென்ட்களைத் தேட, செலக்டர் அளவுருவாக `[role=button]` போல எலிமென்டின் role-ஐ நேரடியாகக் குறிப்பிடலாம். இந்த செலக்டர் எலிமென்ட் பெயர் மற்றும் பண்புகளிலிருந்து role-ஐத் தோராயமாகக் கணிக்கிறது. உலாவி கணக்கிடும் role-ஐப் பயன்படுத்தும், அணுகல்தன்மைப் பெயருடனும் பொருந்தக்கூடிய [role செலக்டரை](#role-selector) முன்னுரிமையாகப் பயன்படுத்தவும்:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L13
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L131-L132
```

## ID பண்பு {#id-attribute}

"id" locator உத்தி WebDriver protocol-இல் ஆதரிக்கப்படவில்லை; ID பயன்படுத்தி எலிமென்ட்களைக் கண்டறிய CSS அல்லது xPath செலக்டர் உத்திகளில் ஒன்றைப் பயன்படுத்த வேண்டும்.

இருப்பினும் சில drivers (எ.கா. [Appium You.i Engine Driver](https://github.com/YOU-i-Labs/appium-youiengine-driver#selector-strategies)) இந்த செலக்டரை இன்னும் [ஆதரிக்கலாம்](https://github.com/YOU-i-Labs/appium-youiengine-driver#selector-strategies).

ID-க்குத் தற்போது ஆதரிக்கப்படும் செலக்டர் தொடரியல்கள்:

```js
//css locator
const button = await $('#someid')
//xpath locator
const button = await $('//*[@id="someid"]')
//id உத்தி
// குறிப்பு: "ID" locator உத்தியை ஆதரிக்கும் Appium அல்லது அதுபோன்ற frameworks-இல் மட்டுமே வேலை செய்யும்
const button = await $('id=resource-id/iosname')
```

## JS Function {#js-function}

web native API-களைப் பயன்படுத்தி எலிமென்ட்களைப் பெற JavaScript functions-ஐயும் பயன்படுத்தலாம். நிச்சயமாக, இதை web சூழலுக்குள் மட்டுமே செய்ய முடியும் (எ.கா., `browser`, அல்லது மொபைலில் web சூழல்).

பின்வரும் HTML அமைப்பைக் கொண்டு:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/js.html
```

`#elem`-இன் உடன்பிறப்பு எலிமென்டை நீங்கள் பின்வருமாறு தேடலாம்:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L139-L143
```

## ஆழமான செலக்டர்கள் (Deep Selectors) {#deep-selectors}

:::warning

WebdriverIO-இன் `v9` முதல் இந்தச் சிறப்பு செலக்டர் தேவையில்லை, ஏனெனில் WebdriverIO தானாகவே உங்களுக்காக Shadow DOM-ஐ ஊடுருவுகிறது. இதற்கு முன்னால் உள்ள `>>>`-ஐ நீக்குவதன் மூலம் இந்த செலக்டரிலிருந்து இடம்பெயர பரிந்துரைக்கப்படுகிறது.

:::

ஒரு WebDriver BiDi அமர்வில், `$` மற்றும் `$$` ஒவ்வொரு திறந்த shadow root-க்குள்ளும் பார்க்கின்றன: `attachShadow()` மூலம் உருவாக்கப்பட்ட root-கள் மற்றும் பக்கம் அல்லது `setHTMLUnsafe()` ஆவணத்தில் சேர்க்கும் declarative shadow root-கள் (`<template shadowrootmode="open">`). மூடிய declarative shadow root-க்குள்ளோ, அல்லது இன்னும் ஆவணத்தில் இல்லாத ஒரு எலிமென்டில் `setHTMLUnsafe()` உருவாக்கும் declarative shadow root-க்குள்ளோ அவை பார்ப்பதில்லை. இவற்றுக்கு, host எலிமென்டில் [`shadow$`](https://webdriver.io/docs/api/element/shadow$)-ஐப் பயன்படுத்தவும்.

பல frontend பயன்பாடுகள் [shadow DOM](https://developer.mozilla.org/en-US/docs/Web/Web_Components/Using_shadow_DOM) கொண்ட எலிமென்ட்களைப் பெரிதும் சார்ந்துள்ளன. மாற்றுவழிகள் இல்லாமல் shadow DOM-க்குள் உள்ள எலிமென்ட்களைத் தேடுவது தொழில்நுட்ப ரீதியாக சாத்தியமற்றது. [`shadow$`](https://webdriver.io/docs/api/element/shadow$) மற்றும் [`shadow$$`](https://webdriver.io/docs/api/element/shadow$$) அத்தகைய மாற்றுவழிகளாக இருந்தன, அவற்றுக்கு [வரம்புகள்](https://github.com/Georgegriff/query-selector-shadow-dom#how-is-this-different-to-shadow) இருந்தன. deep selector மூலம் இப்போது பொதுவான தேடல் கட்டளையைப் பயன்படுத்தி எந்த shadow DOM-க்குள்ளும் உள்ள அனைத்து எலிமென்ட்களையும் தேடலாம்.

பின்வரும் அமைப்புடன் ஒரு பயன்பாடு நம்மிடம் உள்ளது என்று கொள்வோம்:

![Chrome Example](https://github.com/Georgegriff/query-selector-shadow-dom/raw/main/Chrome-example.png "Chrome Example")

இந்த செலக்டர் மூலம் மற்றொரு shadow DOM-க்குள் உள்ளமைந்திருக்கும் `<button />` எலிமென்டைத் தேடலாம், எ.கா.:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L147-L149
```

## மொபைல் செலக்டர்கள் {#mobile-selectors}

hybrid மொபைல் சோதனையில், கட்டளைகளை இயக்குவதற்கு முன் automation server சரியான *சூழலில்* (context) இருப்பது முக்கியம். சைகைகளை (gestures) தானியக்கமாக்க, driver சிறப்பாக native சூழலுக்கு அமைக்கப்பட வேண்டும். ஆனால் DOM-இலிருந்து எலிமென்ட்களைத் தேர்ந்தெடுக்க, driver தளத்தின் webview சூழலுக்கு அமைக்கப்பட வேண்டும். *அதன் பிறகுதான்* மேலே குறிப்பிட்ட முறைகளைப் பயன்படுத்த முடியும்.

native மொபைல் சோதனையில், சூழல்களுக்கு இடையே மாறுதல் இல்லை, ஏனெனில் நீங்கள் மொபைல் உத்திகளைப் பயன்படுத்தி அடிப்படை சாதன automation தொழில்நுட்பத்தை நேரடியாகப் பயன்படுத்த வேண்டும். எலிமென்ட்களைக் கண்டறிவதில் ஒரு சோதனைக்கு நுணுக்கமான கட்டுப்பாடு தேவைப்படும்போது இது குறிப்பாகப் பயனுள்ளதாக இருக்கும்.

### Android UiAutomator {#android-uiautomator}

Android-இன் UI Automator framework எலிமென்ட்களைக் கண்டறிய பல வழிகளை வழங்குகிறது. எலிமென்ட்களைக் கண்டறிய [UI Automator API](https://developer.android.com/tools/testing-support-library/index.html#uia-apis), குறிப்பாக [UiSelector class](https://developer.android.com/reference/androidx/test/uiautomator/UiSelector)-ஐப் பயன்படுத்தலாம். Appium-இல் நீங்கள் Java குறியீட்டை string ஆக server-க்கு அனுப்புகிறீர்கள், அது அதைப் பயன்பாட்டின் சூழலில் இயக்கி, எலிமென்ட் அல்லது எலிமென்ட்களைத் திருப்பித் தருகிறது.

```js
const selector = 'new UiSelector().text("Cancel").className("android.widget.Button")'
const button = await $(`android=${selector}`)
await button.click()
```

### Android DataMatcher மற்றும் ViewMatcher (Espresso மட்டும்) {#android-datamatcher-and-viewmatcher-espresso-only}

Android-இன் DataMatcher உத்தி [Data Matcher](https://developer.android.com/reference/android/support/test/espresso/DataInteraction) மூலம் எலிமென்ட்களைக் கண்டறிய ஒரு வழியை வழங்குகிறது

```js
const menuItem = await $({
  "name": "hasEntry",
  "args": ["title", "ViewTitle"]
})
await menuItem.click()
```

அதேபோல [View Matcher](https://developer.android.com/reference/android/support/test/espresso/ViewInteraction)

```js
const menuItem = await $({
  "name": "hasEntry",
  "args": ["title", "ViewTitle"],
  "class": "androidx.test.espresso.matcher.ViewMatchers"
})
await menuItem.click()
```

### Android View Tag (Espresso மட்டும்) {#android-view-tag-espresso-only}

view tag உத்தி எலிமென்ட்களை அவற்றின் [tag](https://developer.android.com/reference/android/support/test/espresso/matcher/ViewMatchers.html#withTagValue%28org.hamcrest.Matcher%3Cjava.lang.Object%3E%29) மூலம் கண்டறிய வசதியான வழியை வழங்குகிறது.

```js
const elem = await $('-android viewtag:tag_identifier')
await elem.click()
```

### iOS UIAutomation {#ios-uiautomation}

ஒரு iOS பயன்பாட்டைத் தானியக்கமாக்கும்போது, எலிமென்ட்களைக் கண்டறிய Apple-இன் [UI Automation framework](https://developer.apple.com/library/prerelease/tvos/documentation/DeveloperTools/Conceptual/InstrumentsUserGuide/UIAutomation.html)-ஐப் பயன்படுத்தலாம்.

இந்த JavaScript [API](https://developer.apple.com/library/ios/documentation/DeveloperTools/Reference/UIAutomationRef/index.html#//apple_ref/doc/uid/TP40009771) view மற்றும் அதிலுள்ள அனைத்தையும் அணுகுவதற்கான முறைகளைக் கொண்டுள்ளது.

```js
const selector = 'UIATarget.localTarget().frontMostApp().mainWindow().buttons()[0]'
const button = await $(`ios=${selector}`)
await button.click()
```

எலிமென்ட் தேர்வை மேலும் நுணுக்கமாக்க Appium-இல் iOS UI Automation-க்குள் predicate தேடலையும் பயன்படுத்தலாம். விவரங்களுக்கு [இங்கே](https://github.com/appium/appium/blob/master/docs/en/writing-running-appium/ios/ios-predicate.md) பார்க்கவும்.

### iOS XCUITest predicate strings மற்றும் class chains {#ios-xcuitest-predicate-strings-and-class-chains}

iOS 10 மற்றும் அதற்கு மேல் (`XCUITest` driver பயன்படுத்தி), நீங்கள் [predicate strings](https://github.com/facebook/WebDriverAgent/wiki/Predicate-Queries-Construction-Rules)-ஐப் பயன்படுத்தலாம்:

```js
const selector = `type == 'XCUIElementTypeSwitch' && name CONTAINS 'Allow'`
const switch = await $(`-ios predicate string:${selector}`)
await switch.click()
```

மற்றும் [class chains](https://github.com/facebook/WebDriverAgent/wiki/Class-Chain-Queries-Construction-Rules):

```js
const selector = '**/XCUIElementTypeCell[`name BEGINSWITH "D"`]/**/XCUIElementTypeButton'
const button = await $(`-ios class chain:${selector}`)
await button.click()
```

### Android UiAutomator2 predicate strings மற்றும் class chains {#android-uiautomator2-predicate-strings-and-class-chains}

`appium-uiautomator2-driver` 10.2.0 மற்றும் அதற்கு மேல், நீங்கள் `-android predicate string` locator உத்தியைப் பயன்படுத்தலாம்:

```js
const selector = "enabled == true AND text CONTAINS 'OK'"
const button = await $(`-android predicate string:${selector}`)
await button.click()
```

மேலும் `appium-uiautomator2-driver` 10.1.0 மற்றும் அதற்கு மேல், `-android class chain` locator உத்தியை:

```js
const selector = "**/android.widget.Button[`text == 'OK'`]"
const button = await $(`-android class chain:${selector}`)
await button.click()
```

### Accessibility ID {#accessibility-id}

`accessibility id` locator உத்தி ஒரு UI எலிமென்டுக்கான தனித்துவமான அடையாளங்காட்டியைப் படிக்க வடிவமைக்கப்பட்டுள்ளது. மொழியாக்கம் (localization) அல்லது உரையை மாற்றக்கூடிய வேறு எந்தச் செயல்முறையின் போதும் இது மாறாது என்பது இதன் நன்மை. கூடுதலாக, செயல்பாட்டில் ஒரே மாதிரியான எலிமென்ட்களுக்கு ஒரே accessibility id இருந்தால், cross-platform சோதனைகளை உருவாக்க இது உதவியாக இருக்கும்.

- iOS-க்கு இது Apple [இங்கே](https://developer.apple.com/library/prerelease/ios/documentation/UIKit/Reference/UIAccessibilityIdentification_Protocol/index.html) விவரித்துள்ள `accessibility identifier` ஆகும்.
- Android-க்கு `accessibility id` என்பது எலிமென்டின் `content-description`-க்கு இணையாகிறது, [இங்கே](https://developer.android.com/training/accessibility/accessible-app.html) விவரிக்கப்பட்டுள்ளபடி.

இரண்டு தளங்களுக்கும், ஒரு எலிமென்டை (அல்லது பல எலிமென்ட்களை) அவற்றின் `accessibility id` மூலம் பெறுவதே பொதுவாகச் சிறந்த முறையாகும். காலாவதியான `name` உத்தியை விட இதுவே விரும்பத்தக்க வழியும் ஆகும்.

```js
const elem = await $('~my_accessibility_identifier')
await elem.click()
```

### Class பெயர் {#class-name}

`class name` உத்தி என்பது தற்போதைய view-இல் உள்ள ஒரு UI எலிமென்டைக் குறிக்கும் ஒரு `string` ஆகும்.

- iOS-க்கு இது ஒரு [UIAutomation class](https://developer.apple.com/library/prerelease/tvos/documentation/DeveloperTools/Conceptual/InstrumentsUserGuide/UIAutomation.html)-இன் முழுப் பெயர், இது `UIA-` உடன் தொடங்கும், உரைப் புலத்துக்கு `UIATextField` போல. முழுக் குறிப்பை [இங்கே](https://developer.apple.com/library/ios/navigation/#section=Frameworks&topic=UIAutomation) காணலாம்.
- Android-க்கு இது ஒரு [UI Automator](https://developer.android.com/tools/testing-support-library/index.html#UIAutomator) [class](https://developer.android.com/reference/android/widget/package-summary.html)-இன் முழுத் தகுதிப் பெயர், உரைப் புலத்துக்கு `android.widget.EditText` போல. முழுக் குறிப்பை [இங்கே](https://developer.android.com/reference/android/widget/package-summary.html) காணலாம்.
- Youi.tv-க்கு இது ஒரு Youi.tv class-இன் முழுப் பெயர், இது `CYI-` உடன் தொடங்கும், push button எலிமென்டுக்கு `CYIPushButtonView` போல. முழுக் குறிப்பை [You.i Engine Driver-இன் GitHub பக்கத்தில்](https://github.com/YOU-i-Labs/appium-youiengine-driver) காணலாம்

```js
// iOS எடுத்துக்காட்டு
await $('UIATextField').click()
// Android எடுத்துக்காட்டு
await $('android.widget.DatePicker').click()
// Youi.tv எடுத்துக்காட்டு
await $('CYIPushButtonView').click()
```

## சங்கிலி செலக்டர்கள் (Chain Selectors) {#chain-selectors}

உங்கள் தேடலில் மேலும் குறிப்பாக இருக்க விரும்பினால், சரியான எலிமென்டைக் கண்டறியும் வரை செலக்டர்களைச் சங்கிலியாக இணைக்கலாம்.
உங்கள் உண்மையான கட்டளைக்கு முன் `element`-ஐ அழைத்தால், WebdriverIO அந்த எலிமென்டிலிருந்து தேடலைத் தொடங்கும்.

எடுத்துக்காட்டாக, உங்களிடம் இது போன்ற DOM அமைப்பு இருந்தால்:

```html
<div class="row">
  <div class="entry">
    <label>Product A</label>
    <button>Add to cart</button>
    <button>More Information</button>
  </div>
  <div class="entry">
    <label>Product B</label>
    <button>Add to cart</button>
    <button>More Information</button>
  </div>
  <div class="entry">
    <label>Product C</label>
    <button>Add to cart</button>
    <button>More Information</button>
  </div>
</div>
```

நீங்கள் product B-ஐ cart-இல் சேர்க்க விரும்பினால், CSS செலக்டரை மட்டும் பயன்படுத்தி அதைச் செய்வது கடினம்.

செலக்டர் சங்கிலி மூலம் இது மிகவும் எளிதாகிறது. விரும்பிய எலிமென்டைப் படிப்படியாகக் குறுக்குங்கள்:

```js
await $('.row .entry:nth-child(2)').$('button*=Add').click()
```

### Appium Image Selector {#appium-image-selector}

`-image` locator உத்தியைப் பயன்படுத்தி, நீங்கள் அணுக விரும்பும் எலிமென்டைக் குறிக்கும் ஒரு படக் கோப்பை Appium-க்கு அனுப்ப முடியும்.

ஆதரிக்கப்படும் கோப்பு வடிவங்கள் `jpg,png,gif,bmp,svg`

முழுக் குறிப்பை [இங்கே](https://github.com/appium/appium/blob/master/packages/images-plugin/docs/find-by-image.md) காணலாம்

```js
const elem = await $('./file/path/of/image/test.jpg')
await elem.click()
```

**குறிப்பு**: இந்த செலக்டருடன் Appium வேலை செய்யும் விதம் என்னவென்றால், அது உள்ளகமாக ஒரு (app)screenshot எடுத்து, வழங்கப்பட்ட image selector-ஐப் பயன்படுத்தி
அந்த (app)screenshot-இல் எலிமென்டைக் கண்டறிய முடியுமா என்று சரிபார்க்கும்.

எடுக்கப்பட்ட (app)screenshot-ஐ உங்கள் (app)screen-இன் CSS-அளவுக்குப் பொருந்தும்படி Appium மறுஅளவாக்கலாம் என்பதை நினைவில் கொள்ளுங்கள் (இது iPhone-களிலும்,
DPR 1-ஐ விடப் பெரியதாக இருப்பதால் Retina display கொண்ட Mac கணினிகளிலும் நிகழும்). இதனால் பொருத்தம் கிடைக்காமல் போகும், ஏனெனில்
வழங்கப்பட்ட image selector அசல் screenshot-இலிருந்து எடுக்கப்பட்டிருக்கலாம்.
Appium Server அமைப்புகளைப் புதுப்பிப்பதன் மூலம் இதைச் சரிசெய்யலாம்; அமைப்புகளுக்கு [Appium ஆவணங்களையும்](https://github.com/appium/appium/blob/master/packages/images-plugin/docs/find-by-image.md#related-settings)
விரிவான விளக்கத்துக்கு [இந்தக் கருத்தையும்](https://github.com/webdriverio/webdriverio/issues/6097#issuecomment-726675579) பார்க்கவும்.

## React செலக்டர்கள் {#react-selectors}

component பெயரின் அடிப்படையில் React components-ஐத் தேர்ந்தெடுக்க WebdriverIO ஒரு வழியை வழங்குகிறது. இதற்கு, `react$` மற்றும் `react$$` என்ற இரண்டு கட்டளைகளில் ஒன்றைத் தேர்வு செய்யலாம்.

இந்தக் கட்டளைகள் [React VirtualDOM](https://reactjs.org/docs/faq-internals.html)-இலிருந்து components-ஐத் தேர்ந்தெடுத்து, (எந்த function பயன்படுத்தப்படுகிறது என்பதைப் பொறுத்து) ஒரு WebdriverIO Element அல்லது எலிமென்ட்களின் array-ஐத் திருப்பித் தர உதவுகின்றன.

**குறிப்பு**: `react$` மற்றும் `react$$` கட்டளைகள் செயல்பாட்டில் ஒத்தவை, ஆனால் `react$$` பொருந்தும் *அனைத்து* instances-ஐயும் WebdriverIO எலிமென்ட்களின் array ஆகத் திருப்பித் தரும், `react$` முதலில் கண்டறியப்பட்ட instance-ஐத் திருப்பித் தரும்.

இந்தக் கட்டளைகள் `createRoot` அல்லது `ReactDOM.render` மூலம் தொடங்கும் பயன்பாட்டுக்கு React 16 முதல் 19 வரை வேலை செய்கின்றன. அவை தற்போதைய render-இன் components-ஐப் படிக்கின்றன, எனவே state மாற்றம் சேர்த்த components-ஐயும் கண்டறிகின்றன. React இன்னும் பக்கத்தின் root-ஐ render செய்யவில்லை என்றால், அவை அதற்காக 5 வினாடிகள் வரை காத்திருக்கும்.

#### அடிப்படை எடுத்துக்காட்டு {#basic-example}

```jsx
// index.jsx
import React from 'react'
import { createRoot } from 'react-dom/client'

function MyComponent() {
    return (
        <div>
            MyComponent
        </div>
    )
}

function App() {
    return (<MyComponent />)
}

createRoot(document.querySelector('#root')).render(<App />)
```

மேலே உள்ள குறியீட்டில் பயன்பாட்டுக்குள் ஒரு எளிய `MyComponent` instance உள்ளது, அதை React `id="root"` கொண்ட ஒரு HTML எலிமென்டுக்குள் render செய்கிறது.

`browser.react$` கட்டளை மூலம், நீங்கள் `MyComponent`-இன் ஒரு instance-ஐத் தேர்ந்தெடுக்கலாம்:

```js
const myCmp = await browser.react$('MyComponent')
```

இப்போது WebdriverIO எலிமென்ட் `myCmp` மாறியில் சேமிக்கப்பட்டுள்ளதால், அதன் மீது எலிமென்ட் கட்டளைகளை இயக்கலாம்.

#### Components-ஐ வடிகட்டுதல் {#filtering-components}

component-இன் props மற்றும்/அல்லது state மூலம் உங்கள் தேர்வை வடிகட்டலாம். அதற்கு, கட்டளையின் இரண்டாவது argument-இல் `props` மற்றும்/அல்லது `state`-ஐக் கொடுக்கவும்.

```jsx
// index.jsx
import React from 'react'
import ReactDOM from 'react-dom'

function MyComponent(props) {
    return (
        <div>
            Hello { props.name || 'World' }!
        </div>
    )
}

function App() {
    return (
        <div>
            <MyComponent name="WebdriverIO" />
            <MyComponent />
        </div>
    )
}

ReactDOM.render(<App />, document.querySelector('#root'))
```

`name` prop-ஆக `WebdriverIO` கொண்ட `MyComponent` instance-ஐத் தேர்ந்தெடுக்க விரும்பினால், கட்டளையை இவ்வாறு இயக்கலாம்:

```js
const myCmp = await browser.react$('MyComponent', {
    props: { name: 'WebdriverIO' }
})
```

state மூலம் தேர்வை வடிகட்ட விரும்பினால், `browser` கட்டளை இதுபோல் இருக்கும்:

```js
const myCmp = await browser.react$('MyComponent', {
    state: { myState: 'some value' }
})
```

component-இலும் உள்ள வடிகட்டியின் ஒவ்வொரு key-யும் பொருந்தும்போது வடிகட்டி பொருந்துகிறது. component-இல் இல்லாத key புறக்கணிக்கப்படுகிறது. உள்ளமைந்த object அதே விதத்தில் பொருந்துகிறது, ஒரு array component-இன் array-உடன் ஒரு பொதுவான மதிப்பைக் கொண்டிருக்கும்போது பொருந்துகிறது. `null`, `false` மற்றும் `0` அதே மதிப்புடன் பொருந்துகின்றன. hooks கொண்ட function component-க்கு, state என்பது முதல் hook-இன் (`useState` அல்லது `useReducer`) state ஆகும்: முதல் hook வேறொரு hook ஆக இருந்தால், எடுத்துக்காட்டாக `useRef`, state வடிகட்டி பொருந்தாது. `props` மற்றும் `state` இரண்டும் இருந்தால், component இரண்டுடனும் பொருந்த வேண்டும்.

#### செலக்டர் விதிகள் {#selector-rules}

- `*` ஒன்று அல்லது அதற்கு மேற்பட்ட எழுத்துகளுடன் பொருந்தும்: `browser.react$$('My*')` `MyComponent` மற்றும் `MyOtherComponent`-ஐக் கண்டறியும்.
- இடைவெளிகளால் பிரிக்கப்பட்ட பெயர்கள் மற்றொன்றுக்குள் உள்ள component-ஐக் கண்டறியும்: `browser.react$$('List Item')` ஒரு `List`-க்குள் உள்ள ஒவ்வொரு `Item`-ஐயும் கண்டறியும்.
- ஒரு component-இன் பெயர் அதன் `displayName`, இல்லையெனில் அதன் function அல்லது class-இன் பெயர். `React.memo` component-க்கு அதன் function-இன் பெயர் இருக்கும் (React 17-இன் development build அதற்கு memo object-இன் `displayName`-ஐயும் கொடுக்கும்). `React.forwardRef` component-க்கு `displayName` இல்லாவிட்டால் பெயர் இருக்காது.
- `withRouter(MyComponent)` போன்ற பெயருடன் கூடிய higher-order component-க்கு, அடைப்புக்குறிகளுக்குள் உள்ள பெயர் பயன்படுத்தப்படுகிறது: `MyComponent`.
- எலிமென்ட் வரம்பு இல்லாமல், கட்டளைகள் பக்கத்தின் அனைத்து React root-களையும் ஆவண வரிசையில் தேடுகின்றன, மற்ற root-களுக்குள் உள்ள root-களையும், திறந்த shadow root-களில் உள்ள root-களையும் சேர்த்து. `react$` முதல் பொருத்தத்தைத் தரும். ஒரே ஒரு root-இல் மட்டும் தேட, அதன் container அல்லது அந்த root-இன் எலிமென்டில் கட்டளையை அழைக்கவும்: `$('#other-root').react$$('MyComponent')`.
- முடிவுகள் ஒரு root-க்குப் பின் மற்றொரு root ஆக வருகின்றன. ஒரு root-இல், அவை ஆவண வரிசையில் அல்லாமல், component tree-இன் வரிசையில், நிலை நிலையாக வருகின்றன. `react$$` ஒவ்வொரு DOM node-ஐயும் ஒருமுறை தரும்.
- frame-இல் உள்ள பயன்பாட்டுக்கு, frame-இன் browsing context-இல் அல்லது frame-இன் எலிமென்டில் கட்டளையை அழைக்கவும்: `(await page.frame({ selector: 'iframe' })).react$$('MyComponent')`.

அறியப்பட்ட வரம்புகள்:

- உரையை மட்டும் render செய்யும் component ஒரு text node-ஐத் தரும். WebDriver Classic-இல், text node-ஐத் திருப்பி அனுப்ப முடியாது, கட்டளை `javascript error: circular reference` உடன் தோல்வியடையும்.
- server-rendered பக்கத்தின் `Suspense` எல்லையை React hydrate செய்யும்போது, அதற்குள் உள்ள components இன்னும் இருப்பதில்லை. பக்கம் hydrate செய்து முடிக்கும் வரை காத்திருக்கவும்.

#### `React.Fragment`-ஐக் கையாளுதல் {#dealing-with-reactfragment}

React [fragments](https://reactjs.org/docs/fragments.html)-ஐத் தேர்ந்தெடுக்க `react$` கட்டளையைப் பயன்படுத்தும்போது, WebdriverIO அந்த component-இன் முதல் child-ஐ component-இன் node ஆகத் திருப்பித் தரும். நீங்கள் `react$$` பயன்படுத்தினால், செலக்டருடன் பொருந்தும் fragments-க்குள் உள்ள அனைத்து HTML nodes-ஐயும் கொண்ட array-ஐப் பெறுவீர்கள்.

```jsx
// index.jsx
import React from 'react'
import ReactDOM from 'react-dom'

function MyComponent() {
    return (
        <React.Fragment>
            <div>
                MyComponent
            </div>
            <div>
                MyComponent
            </div>
        </React.Fragment>
    )
}

function App() {
    return (<MyComponent />)
}

ReactDOM.render(<App />, document.querySelector('#root'))
```

மேலே உள்ள எடுத்துக்காட்டின்படி, கட்டளைகள் இவ்வாறு வேலை செய்யும்:

```js
await browser.react$('MyComponent') // முதல் <div />-க்கான WebdriverIO Element-ஐத் தருகிறது
await browser.react$$('MyComponent') // [<div />, <div />] array-க்கான WebdriverIO Elements-ஐத் தருகிறது
```

**குறிப்பு:** உங்களிடம் `MyComponent`-இன் பல instances இருந்து, இந்த fragment components-ஐத் தேர்ந்தெடுக்க `react$$` பயன்படுத்தினால், அனைத்து nodes-இன் ஒற்றைப் பரிமாண array உங்களுக்குத் திருப்பித் தரப்படும். வேறுவிதமாகச் சொன்னால், உங்களிடம் 3 `<MyComponent />` instances இருந்தால், ஆறு WebdriverIO எலிமென்ட்களைக் கொண்ட array உங்களுக்குத் திருப்பித் தரப்படும்.

## தனிப்பயன் செலக்டர் உத்திகள் (Custom Selector Strategies) {#custom-selector-strategies}


உங்கள் பயன்பாட்டுக்கு எலிமென்ட்களைப் பெற ஒரு குறிப்பிட்ட வழி தேவைப்பட்டால், `custom$` மற்றும் `custom$$` உடன் பயன்படுத்தக்கூடிய தனிப்பயன் செலக்டர் உத்தியை நீங்களே வரையறுக்கலாம். அதற்கு, சோதனையின் தொடக்கத்தில் ஒருமுறை உங்கள் உத்தியைப் பதிவு செய்யவும், எ.கா. ஒரு `before` hook-இல்:

```js reference
https://github.com/webdriverio/example-recipes/blob/38f70a694d3b47d7f87d1d8ebda2b540809b0c04/queryElements/customStrategy.js#L3-L10
```

பின்வரும் HTML துணுக்கைக் கொண்டு:

```html reference
https://github.com/webdriverio/example-recipes/blob/38f70a694d3b47d7f87d1d8ebda2b540809b0c04/queryElements/example.html#L8-L12
```

பின்னர் இவ்வாறு அழைத்துப் பயன்படுத்தவும்:

```js reference
https://github.com/webdriverio/example-recipes/blob/38f70a694d3b47d7f87d1d8ebda2b540809b0c04/queryElements/customStrategy.js#L16-L19
```

**குறிப்பு:** [`execute`](/docs/api/browser/execute) கட்டளையை இயக்கக்கூடிய web சூழலில் மட்டுமே இது வேலை செய்யும்.