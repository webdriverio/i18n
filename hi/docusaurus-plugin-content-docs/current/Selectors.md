---
id: selectors
title: सेलेक्टर्स
description: "CSS, टेक्स्ट, XPath, accessibility name, ARIA role और अन्य सेलेक्टर रणनीतियों से एलिमेंट खोजें, और जानें कि इनमें से कौन-सी सबसे भरोसेमंद हैं।"
---

[WebDriver Protocol](https://w3c.github.io/webdriver/) किसी एलिमेंट को क्वेरी करने के लिए कई सेलेक्टर रणनीतियाँ प्रदान करता है। WebdriverIO एलिमेंट चुनने को आसान बनाए रखने के लिए इन्हें सरल बनाता है। कृपया ध्यान दें कि भले ही एलिमेंट्स को क्वेरी करने वाले कमांड का नाम `$` और `$$` है, इनका jQuery या [Sizzle Selector Engine](https://github.com/jquery/sizzle) से कोई लेना-देना नहीं है।

हालाँकि बहुत सारे अलग-अलग सेलेक्टर उपलब्ध हैं, उनमें से केवल कुछ ही सही एलिमेंट खोजने का भरोसेमंद तरीका प्रदान करते हैं। उदाहरण के लिए, निम्नलिखित बटन को लें:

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

हम निम्नलिखित सेलेक्टर्स की __सिफ़ारिश करते हैं__ और __सिफ़ारिश नहीं करते__:

| सेलेक्टर | सिफ़ारिश | टिप्पणी |
| -------- | ----------- | ----- |
| `$('button')` | 🚨 कभी नहीं | सबसे खराब - बहुत सामान्य, कोई संदर्भ नहीं। |
| `$('.btn.btn-large')` | 🚨 कभी नहीं | खराब। स्टाइलिंग से जुड़ा हुआ। बदलने की बहुत अधिक संभावना। |
| `$('#main')` | ⚠️ कम से कम | बेहतर। लेकिन फिर भी स्टाइलिंग या JS event listeners से जुड़ा हुआ। |
| `$(() => document.queryElement('button'))` | ⚠️ कम से कम | प्रभावी क्वेरी, लेकिन लिखने में जटिल। |
| `$('button[name="submission"]')` | ⚠️ कम से कम | `name` attribute से जुड़ा हुआ, जिसका HTML में अर्थ (semantics) होता है। |
| `$('button[data-testid="submit"]')` | ✅ अच्छा | अतिरिक्त attribute की आवश्यकता होती है, a11y से जुड़ा नहीं है। |
| `$('aria/Submit')` | ✅ अच्छा | अच्छा। यह उसी तरह है जैसे उपयोगकर्ता पेज के साथ इंटरैक्ट करता है। अनुवाद फ़ाइलों का उपयोग करने की सलाह दी जाती है ताकि अनुवाद अपडेट होने पर आपके टेस्ट न टूटें। WebDriver BiDi सेशन पर यह ब्राउज़र के accessibility tree का उपयोग करता है। Classic सेशन पर यह XPath पर वापस चला जाता है और बड़े पेजों पर धीमा हो सकता है। |
| `$('button=Submit')` | ✅ हमेशा | सबसे अच्छा। यह उसी तरह है जैसे उपयोगकर्ता पेज के साथ इंटरैक्ट करता है, और तेज़ है। अनुवाद फ़ाइलों का उपयोग करने की सलाह दी जाती है ताकि अनुवाद अपडेट होने पर आपके टेस्ट न टूटें। |

## स्ट्रिक्ट मोड {#strict-mode}

v10 से [`$`](/docs/api/browser/$) कमांड __स्ट्रिक्ट__ है: यह ठीक एक एलिमेंट को दर्शाता है। यदि सेलेक्टर एक से अधिक एलिमेंट से मेल खाता है, तो कमांड चुपचाप पहला मैच चुनने के बजाय `StrictSelectorError` फेंकता है:

```js
// पेज पर 12 बटन हैं
await $('button').click()
// StrictSelectorError: strict mode violation: `$("button")` resolved to 12 elements, expected 1.
```

यह व्यवहार [Playwright locators](https://playwright.dev/docs/locators#strictness) जैसा ही है। Cypress इससे अलग है: इसकी क्वेरीज़ कई एलिमेंट्स पर resolve हो सकती हैं, और [`.click()`](https://docs.cypress.io/api/commands/click#Click-all-elements-with-id-starting-with-btn) जैसे action कमांड ही डिफ़ॉल्ट रूप से एक से अधिक एलिमेंट वाले subject को अस्वीकार करते हैं। स्ट्रिक्ट मोड उन सेलेक्टर्स को सामने लाता है जो बहुत व्यापक हैं, और जो अन्यथा पेज के बढ़ते ही चुपचाप गलत एलिमेंट के साथ इंटरैक्ट करने लगते।

यह नियम किसी [चेन](#chain-selectors) के हर चरण पर और `$` द्वारा स्वीकार किए जाने वाले हर सेलेक्टर प्रकार पर लागू होता है — string सेलेक्टर्स (shadow DOM को भेदने वाले सेलेक्टर्स सहित), [JS फ़ंक्शन](#js-function), [मोबाइल सेलेक्टर्स](#mobile-selectors) और [कस्टम रणनीति](#custom-selector-strategies) संदर्भ।

### किस पर प्रभाव नहीं पड़ता {#what-is-not-affected}

- `$$` पहले की तरह शून्य या कई एलिमेंट्स को [`ElementArray`](/docs/api/browser/$$) के रूप में लौटाता रहता है। गिनती पढ़ने या `for...of` का उपयोग करने से पहले सूची (या उसकी `.length`) को await करें। `for await` सीधे सूची पर काम करता है।
- समर्पित helper कमांड `custom$`, `shadow$` और `react$` स्ट्रिक्ट नहीं हैं — वे अब भी अपना पहला मैच लौटाते हैं, और इनके `$$` समकक्ष भी ऐसा ही करते हैं।
- जो सेलेक्टर किसी भी चीज़ से मेल नहीं खाता, वह अब भी एक lazily-resolved एलिमेंट लौटाता है, इसलिए [`waitForExist`](/docs/api/element/waitForExist) और [auto-waiting](/docs/autowait) का व्यवहार अपरिवर्तित रहता है।
- एलिमेंट संदर्भ पास करना, जैसे `$(await browser.getActiveElement())`, हमेशा एक ही node को संदर्भित करता है और इसकी कभी जाँच नहीं की जाती।

:::info v10 पर माइग्रेट करना

अपने सूट में strict-mode उल्लंघनों की जाँच कैसे करें, अलग-अलग क्वेरीज़ को सीमित कैसे करें या उनसे opt out कैसे करें, और पूरे प्रोजेक्ट में स्ट्रिक्ट मोड को कैसे अक्षम करें, इसके लिए [v10 माइग्रेशन गाइड](/docs/v10-migration) देखें।

:::

## CSS क्वेरी सेलेक्टर {#css-query-selector}

यदि अन्यथा संकेत न दिया गया हो, तो WebdriverIO [CSS selector](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_Selectors) पैटर्न का उपयोग करके एलिमेंट्स को क्वेरी करेगा, जैसे:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L7-L8
```

## लिंक टेक्स्ट {#link-text}

किसी विशिष्ट टेक्स्ट वाला anchor एलिमेंट पाने के लिए, टेक्स्ट को बराबर (`=`) चिह्न से शुरू करके क्वेरी करें।

उदाहरण के लिए:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L3
```

आप इस एलिमेंट को इस तरह कॉल करके क्वेरी कर सकते हैं:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L16-L18
```

## आंशिक लिंक टेक्स्ट {#partial-link-text}

ऐसा anchor एलिमेंट खोजने के लिए जिसका दिखाई देने वाला टेक्स्ट आपके खोज मान से आंशिक रूप से मेल खाता हो,
क्वेरी स्ट्रिंग के आगे `*=` का उपयोग करके उसे क्वेरी करें (जैसे `*=driver`)।

आप ऊपर दिए गए उदाहरण के एलिमेंट को इस तरह कॉल करके भी क्वेरी कर सकते हैं:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L24-L26
```

__नोट:__ आप एक सेलेक्टर में कई सेलेक्टर रणनीतियों को मिला नहीं सकते। समान लक्ष्य तक पहुँचने के लिए कई चेन की गई एलिमेंट क्वेरीज़ का उपयोग करें, जैसे:

```js
const elem = await $('header h1*=Welcome') // काम नहीं करता!!!
// इसके बजाय इसका उपयोग करें
const elem = await $('header').$('*=driver')
```

## किसी निश्चित टेक्स्ट वाला एलिमेंट {#element-with-certain-text}

यही तकनीक एलिमेंट्स पर भी लागू की जा सकती है। इसके अतिरिक्त, क्वेरी में `.=` या `.*=` का उपयोग करके case-insensitive मिलान करना भी संभव है।

उदाहरण के लिए, यहाँ "Welcome to my Page" टेक्स्ट वाले level 1 heading के लिए एक क्वेरी है:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L2
```

आप इस एलिमेंट को इस तरह कॉल करके क्वेरी कर सकते हैं:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/13eddfac6f18a2a4812cc09ed7aa5e468f392060/selectors/example.js#L35C1-L38
```

या आंशिक टेक्स्ट क्वेरी का उपयोग करके:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/13eddfac6f18a2a4812cc09ed7aa5e468f392060/selectors/example.js#L44C9-L47
```

यही `id` और `class` नामों के लिए भी काम करता है:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L4
```

आप इस एलिमेंट को इस तरह कॉल करके क्वेरी कर सकते हैं:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/13eddfac6f18a2a4812cc09ed7aa5e468f392060/selectors/example.js#L49-L67
```

__नोट:__ आप एक सेलेक्टर में कई सेलेक्टर रणनीतियों को मिला नहीं सकते। समान लक्ष्य तक पहुँचने के लिए कई चेन की गई एलिमेंट क्वेरीज़ का उपयोग करें, जैसे:

```js
const elem = await $('header h1*=Welcome') // काम नहीं करता!!!
// इसके बजाय इसका उपयोग करें
const elem = await $('header').$('h1*=Welcome')
```

## टैग नाम {#tag-name}

किसी विशिष्ट टैग नाम वाले एलिमेंट को क्वेरी करने के लिए, `<tag>` या `<tag />` का उपयोग करें।

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L5
```

आप इस एलिमेंट को इस तरह कॉल करके क्वेरी कर सकते हैं:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L61-L62
```

## Name Attribute {#name-attribute}

किसी विशिष्ट name attribute वाले एलिमेंट्स को क्वेरी करने के लिए, `[name="some-name"]` जैसे CSS सेलेक्टर का उपयोग करें। मोबाइल सेशन पर वही shorthand Appium की `name` locator रणनीति के साथ भेजा जाता है:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.html#L6
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L68-L69
```

__नोट:__ `name` locator रणनीति एक Appium locator है। डेस्कटॉप सेशन `[name="some-name"]` को CSS रणनीति पर ही रखते हैं।

## xPath {#xpath}

किसी विशिष्ट [xPath](https://developer.mozilla.org/en-US/docs/Web/XPath) के माध्यम से भी एलिमेंट्स को क्वेरी करना संभव है।

xPath सेलेक्टर का फ़ॉर्मेट `//body/div[6]/div[1]/span[1]` जैसा होता है।

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/xpath.html
```

आप दूसरे paragraph को इस तरह कॉल करके क्वेरी कर सकते हैं:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L75-L76
```

आप DOM tree में ऊपर और नीचे जाने के लिए भी xPath का उपयोग कर सकते हैं:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L78-L79
```

## Accessibility Name सेलेक्टर {#accessibility-name-selector}

एलिमेंट्स को उनके accessible name द्वारा क्वेरी करें। accessible name वह है जिसे screen reader तब बोलता है जब उस एलिमेंट पर focus आता है। accessible name का मान दृश्य सामग्री या छिपे हुए टेक्स्ट विकल्प, दोनों हो सकता है।

[WebDriver BiDi](https://w3c.github.io/webdriver-bidi/) सेशन (Chrome, Edge, Firefox और अन्य BiDi-सक्षम ब्राउज़र) पर WebdriverIO पहले accessibility locator के साथ [`browsingContext.locateNodes`](https://w3c.github.io/webdriver-bidi/#command-browsingContext-locateNodes) का उपयोग करता है। यह सीधे ब्राउज़र के accessibility tree को क्वेरी करता है और आमतौर पर XPath अनुमान की तुलना में बहुत तेज़ होता है। यदि accessibility locator को कुछ नहीं मिलता, तो WebdriverIO Classic XPath heuristic पर वापस चला जाता है ताकि मौजूदा `aria/` क्वेरीज़ मेल खाती रहें।

:::info

आप इस सेलेक्टर के बारे में हमारे [release blog post](/blog/2022/09/05/accessibility-selector) में और पढ़ सकते हैं

:::

### `aria-label` द्वारा प्राप्त करें {#fetch-by-aria-label}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L1
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L86-L87
```

### `aria-labelledby` द्वारा प्राप्त करें {#fetch-by-aria-labelledby}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L2-L3
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L93-L94
```

### सामग्री द्वारा प्राप्त करें {#fetch-by-content}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L4
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L100-L101
```

### title द्वारा प्राप्त करें {#fetch-by-title}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L5
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L107-L108
```

### `alt` property द्वारा प्राप्त करें {#fetch-by-alt-property}

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L6
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L114-L115
```

## Role सेलेक्टर {#role-selector}

एलिमेंट्स को उनके ARIA role और accessible name द्वारा क्वेरी करें, उसी तरह जैसे screen reader उनका वर्णन करता है: "*Add to cart* बटन"। role और name का संयोजन class नाम, test ids या DOM संरचना बदलने पर भी मेल खाता रहता है।

```js
await $('role/button[name="Add to cart"]').click()
await expect($('role/heading[name="Order summary"]')).toBeDisplayed()

// केवल role
const rows = await $$('role/row')

// किसी parent एलिमेंट तक सीमित
const dialog = $('role/dialog[name="Checkout"]')
await dialog.$('role/button[name="Pay now"]').click()
```

सिंटैक्स `role/<role>` या `role/<role>[name="<accessible name>"]` है। Single quotes भी काम करते हैं, और name के अंदर के quote को backslash से escape किया जाता है: `role/button[name="Say \"hi\""]`।

- name को पूरे accessible name से मेल खाना चाहिए।
- role एक ARIA role होना चाहिए। टाइपो होने पर निकटतम मान्य role के साथ त्रुटि आती है, उदाहरण के लिए `"buton" is not an ARIA role. Did you mean "button"?`।
- `img` और इसका ARIA 1.3 नाम `image` एक ही role हैं।
- यह सेलेक्टर हर दूसरे सेलेक्टर की तरह `$` के [स्ट्रिक्ट मोड](#strict-mode) का पालन करता है।

[WebDriver BiDi](https://w3c.github.io/webdriver-bidi/) सेशन पर, WebdriverIO role और name को [`browsingContext.locateNodes`](https://w3c.github.io/webdriver-bidi/#command-browsingContext-locateNodes) को पास करता है। ब्राउज़र स्वयं दोनों की गणना करता है, उसी तरह जैसे assistive technology पेज को देखती है। open shadow roots के अंदर और frames के अंदर के एलिमेंट्स, जिनमें किसी अन्य origin के frames भी शामिल हैं, मिल जाते हैं। यदि ब्राउज़र को कोई एलिमेंट नहीं मिलता, तो किसी heuristic पर कोई fallback नहीं होता। ध्यान दें कि role ब्राउज़र तय करता है: उदाहरण के लिए, headers या caption के बिना `<table>` एक layout table हो सकती है, और तब इसकी rows का कोई `row` role नहीं होता।

WebDriver Classic सेशन पर, और जब कोई ब्राउज़र role locator को सपोर्ट नहीं करता, तब WebdriverIO पेज में [`dom-accessibility-api`](https://github.com/eps1lon/dom-accessibility-api) के साथ role और accessible name की गणना करता है, जो Testing Library द्वारा उपयोग किया जाने वाला implementation है। बिना label वाले text field का नाम उसके `placeholder` से लिया जाता है, जैसा ब्राउज़र करते हैं। role सेलेक्टर native mobile app context में उपलब्ध नहीं है। वहाँ [accessibility id](#accessibility-id) का उपयोग करें।

## ARIA - Role Attribute {#aria---role-attribute}

[ARIA roles](https://www.w3.org/TR/html-aria/#docconformance) के आधार पर एलिमेंट्स को क्वेरी करने के लिए, आप सेलेक्टर पैरामीटर के रूप में सीधे एलिमेंट का role जैसे `[role=button]` निर्दिष्ट कर सकते हैं। यह सेलेक्टर एलिमेंट के नाम और attributes से role का अनुमान लगाता है। [role सेलेक्टर](#role-selector) को प्राथमिकता दें, जो ब्राउज़र द्वारा गणना किए गए role का उपयोग करता है और accessible name से भी मेल कर सकता है:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/aria.html#L13
```

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L131-L132
```

## ID Attribute {#id-attribute}

Locator रणनीति "id" WebDriver protocol में सपोर्टेड नहीं है, ID का उपयोग करके एलिमेंट्स खोजने के लिए इसके बजाय CSS या xPath सेलेक्टर रणनीतियों का उपयोग करना चाहिए।

हालाँकि कुछ drivers (जैसे [Appium You.i Engine Driver](https://github.com/YOU-i-Labs/appium-youiengine-driver#selector-strategies)) अब भी इस सेलेक्टर को [सपोर्ट](https://github.com/YOU-i-Labs/appium-youiengine-driver#selector-strategies) कर सकते हैं।

ID के लिए वर्तमान में सपोर्टेड सेलेक्टर सिंटैक्स हैं:

```js
//css locator
const button = await $('#someid')
//xpath locator
const button = await $('//*[@id="someid"]')
//id रणनीति
// नोट: केवल Appium या समान frameworks में काम करता है जो locator रणनीति "ID" को सपोर्ट करते हैं
const button = await $('id=resource-id/iosname')
```

## JS फ़ंक्शन {#js-function}

आप web native APIs का उपयोग करके एलिमेंट्स प्राप्त करने के लिए JavaScript फ़ंक्शन का भी उपयोग कर सकते हैं। बेशक, आप ऐसा केवल web context के अंदर ही कर सकते हैं (जैसे `browser`, या मोबाइल में web context)।

निम्नलिखित HTML संरचना को देखते हुए:

```html reference
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/js.html
```

आप `#elem` के sibling एलिमेंट को इस प्रकार क्वेरी कर सकते हैं:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L139-L143
```

## Deep सेलेक्टर्स {#deep-selectors}

:::warning

WebdriverIO के `v9` से इस विशेष सेलेक्टर की कोई आवश्यकता नहीं है क्योंकि WebdriverIO आपके लिए स्वचालित रूप से Shadow DOM को भेद देता है। सलाह दी जाती है कि इसके आगे से `>>>` हटाकर इस सेलेक्टर से माइग्रेट करें।

:::

WebDriver BiDi सेशन पर, `$` और `$$` हर open shadow root में देखते हैं: `attachShadow()` से बनाए गए roots और declarative shadow roots (`<template shadowrootmode="open">`) जिन्हें पेज या `setHTMLUnsafe()` document में जोड़ता है। वे closed declarative shadow root में, या उस declarative shadow root में नहीं देखते जिसे `setHTMLUnsafe()` किसी ऐसे एलिमेंट में बनाता है जो अभी document में नहीं है। इनके लिए, host एलिमेंट पर [`shadow$`](https://webdriver.io/docs/api/element/shadow$) का उपयोग करें।

कई frontend एप्लिकेशन [shadow DOM](https://developer.mozilla.org/en-US/docs/Web/Web_Components/Using_shadow_DOM) वाले एलिमेंट्स पर बहुत अधिक निर्भर करते हैं। workarounds के बिना shadow DOM के अंदर एलिमेंट्स को क्वेरी करना तकनीकी रूप से असंभव है। [`shadow$`](https://webdriver.io/docs/api/element/shadow$) और [`shadow$$`](https://webdriver.io/docs/api/element/shadow$$) ऐसे ही workarounds रहे हैं जिनकी अपनी [सीमाएँ](https://github.com/Georgegriff/query-selector-shadow-dom#how-is-this-different-to-shadow) थीं। deep सेलेक्टर के साथ अब आप सामान्य query कमांड का उपयोग करके किसी भी shadow DOM के अंदर के सभी एलिमेंट्स को क्वेरी कर सकते हैं।

मान लीजिए हमारे पास निम्नलिखित संरचना वाला एक एप्लिकेशन है:

![Chrome Example](https://github.com/Georgegriff/query-selector-shadow-dom/raw/main/Chrome-example.png "Chrome Example")

इस सेलेक्टर के साथ आप `<button />` एलिमेंट को क्वेरी कर सकते हैं जो किसी अन्य shadow DOM के अंदर nested है, जैसे:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/selectors/example.js#L147-L149
```

## मोबाइल सेलेक्टर्स {#mobile-selectors}

hybrid मोबाइल टेस्टिंग के लिए, यह महत्वपूर्ण है कि कमांड चलाने से पहले automation server सही *context* में हो। gestures को automate करने के लिए, driver को आदर्श रूप से native context पर सेट होना चाहिए। लेकिन DOM से एलिमेंट्स चुनने के लिए, driver को प्लेटफ़ॉर्म के webview context पर सेट करना होगा। *केवल तभी* ऊपर बताए गए तरीकों का उपयोग किया जा सकता है।

native मोबाइल टेस्टिंग के लिए, contexts के बीच कोई switching नहीं होती, क्योंकि आपको मोबाइल रणनीतियों का उपयोग करना होता है और underlying device automation technology का सीधे उपयोग करना होता है। यह विशेष रूप से तब उपयोगी है जब किसी टेस्ट को एलिमेंट्स खोजने पर सूक्ष्म नियंत्रण की आवश्यकता होती है।

### Android UiAutomator {#android-uiautomator}

Android का UI Automator framework एलिमेंट्स खोजने के कई तरीके प्रदान करता है। एलिमेंट्स का पता लगाने के लिए आप [UI Automator API](https://developer.android.com/tools/testing-support-library/index.html#uia-apis), विशेष रूप से [UiSelector class](https://developer.android.com/reference/androidx/test/uiautomator/UiSelector) का उपयोग कर सकते हैं। Appium में आप Java code को string के रूप में server को भेजते हैं, जो इसे एप्लिकेशन के environment में चलाता है और एलिमेंट या एलिमेंट्स लौटाता है।

```js
const selector = 'new UiSelector().text("Cancel").className("android.widget.Button")'
const button = await $(`android=${selector}`)
await button.click()
```

### Android DataMatcher और ViewMatcher (केवल Espresso) {#android-datamatcher-and-viewmatcher-espresso-only}

Android की DataMatcher रणनीति [Data Matcher](https://developer.android.com/reference/android/support/test/espresso/DataInteraction) द्वारा एलिमेंट्स खोजने का तरीका प्रदान करती है

```js
const menuItem = await $({
  "name": "hasEntry",
  "args": ["title", "ViewTitle"]
})
await menuItem.click()
```

और इसी तरह [View Matcher](https://developer.android.com/reference/android/support/test/espresso/ViewInteraction)

```js
const menuItem = await $({
  "name": "hasEntry",
  "args": ["title", "ViewTitle"],
  "class": "androidx.test.espresso.matcher.ViewMatchers"
})
await menuItem.click()
```

### Android View Tag (केवल Espresso) {#android-view-tag-espresso-only}

view tag रणनीति एलिमेंट्स को उनके [tag](https://developer.android.com/reference/android/support/test/espresso/matcher/ViewMatchers.html#withTagValue%28org.hamcrest.Matcher%3Cjava.lang.Object%3E%29) द्वारा खोजने का सुविधाजनक तरीका प्रदान करती है।

```js
const elem = await $('-android viewtag:tag_identifier')
await elem.click()
```

### iOS UIAutomation {#ios-uiautomation}

iOS एप्लिकेशन को automate करते समय, एलिमेंट्स खोजने के लिए Apple के [UI Automation framework](https://developer.apple.com/library/prerelease/tvos/documentation/DeveloperTools/Conceptual/InstrumentsUserGuide/UIAutomation.html) का उपयोग किया जा सकता है।

इस JavaScript [API](https://developer.apple.com/library/ios/documentation/DeveloperTools/Reference/UIAutomationRef/index.html#//apple_ref/doc/uid/TP40009771) में view और उस पर मौजूद हर चीज़ तक पहुँचने के methods हैं।

```js
const selector = 'UIATarget.localTarget().frontMostApp().mainWindow().buttons()[0]'
const button = await $(`ios=${selector}`)
await button.click()
```

आप एलिमेंट चयन को और भी परिष्कृत करने के लिए Appium में iOS UI Automation के अंदर predicate searching का भी उपयोग कर सकते हैं। विवरण के लिए [यहाँ](https://github.com/appium/appium/blob/master/docs/en/writing-running-appium/ios/ios-predicate.md) देखें।

### iOS XCUITest predicate strings और class chains {#ios-xcuitest-predicate-strings-and-class-chains}

iOS 10 और उससे ऊपर के साथ (`XCUITest` driver का उपयोग करके), आप [predicate strings](https://github.com/facebook/WebDriverAgent/wiki/Predicate-Queries-Construction-Rules) का उपयोग कर सकते हैं:

```js
const selector = `type == 'XCUIElementTypeSwitch' && name CONTAINS 'Allow'`
const switch = await $(`-ios predicate string:${selector}`)
await switch.click()
```

और [class chains](https://github.com/facebook/WebDriverAgent/wiki/Class-Chain-Queries-Construction-Rules):

```js
const selector = '**/XCUIElementTypeCell[`name BEGINSWITH "D"`]/**/XCUIElementTypeButton'
const button = await $(`-ios class chain:${selector}`)
await button.click()
```

### Android UiAutomator2 predicate strings और class chains {#android-uiautomator2-predicate-strings-and-class-chains}

`appium-uiautomator2-driver` 10.2.0 और उससे ऊपर के साथ, आप `-android predicate string` locator रणनीति का उपयोग कर सकते हैं:

```js
const selector = "enabled == true AND text CONTAINS 'OK'"
const button = await $(`-android predicate string:${selector}`)
await button.click()
```

और `appium-uiautomator2-driver` 10.1.0 और उससे ऊपर के साथ, `-android class chain` locator रणनीति:

```js
const selector = "**/android.widget.Button[`text == 'OK'`]"
const button = await $(`-android class chain:${selector}`)
await button.click()
```

### Accessibility ID {#accessibility-id}

`accessibility id` locator रणनीति किसी UI एलिमेंट के लिए एक अद्वितीय पहचानकर्ता (unique identifier) पढ़ने के लिए बनाई गई है। इसका लाभ यह है कि यह localization या किसी अन्य प्रक्रिया के दौरान नहीं बदलता जो टेक्स्ट बदल सकती है। इसके अतिरिक्त, यदि कार्यात्मक रूप से समान एलिमेंट्स की accessibility id समान हो, तो यह cross-platform टेस्ट बनाने में सहायक हो सकता है।

- iOS के लिए यह Apple द्वारा [यहाँ](https://developer.apple.com/library/prerelease/ios/documentation/UIKit/Reference/UIAccessibilityIdentification_Protocol/index.html) बताया गया `accessibility identifier` है।
- Android के लिए `accessibility id` एलिमेंट के `content-description` से मैप होता है, जैसा कि [यहाँ](https://developer.android.com/training/accessibility/accessible-app.html) बताया गया है।

दोनों प्लेटफ़ॉर्म के लिए, किसी एलिमेंट (या कई एलिमेंट्स) को उनकी `accessibility id` द्वारा प्राप्त करना आमतौर पर सबसे अच्छा तरीका है। यह deprecated `name` रणनीति की तुलना में भी पसंदीदा तरीका है।

```js
const elem = await $('~my_accessibility_identifier')
await elem.click()
```

### Class Name {#class-name}

`class name` रणनीति एक `string` है जो वर्तमान view पर किसी UI एलिमेंट को दर्शाती है।

- iOS के लिए यह किसी [UIAutomation class](https://developer.apple.com/library/prerelease/tvos/documentation/DeveloperTools/Conceptual/InstrumentsUserGuide/UIAutomation.html) का पूरा नाम है, और `UIA-` से शुरू होगा, जैसे text field के लिए `UIATextField`। पूरा संदर्भ [यहाँ](https://developer.apple.com/library/ios/navigation/#section=Frameworks&topic=UIAutomation) मिल सकता है।
- Android के लिए यह किसी [UI Automator](https://developer.android.com/tools/testing-support-library/index.html#UIAutomator) [class](https://developer.android.com/reference/android/widget/package-summary.html) का fully qualified नाम है, जैसे text field के लिए `android.widget.EditText`। पूरा संदर्भ [यहाँ](https://developer.android.com/reference/android/widget/package-summary.html) मिल सकता है।
- Youi.tv के लिए यह किसी Youi.tv class का पूरा नाम है, और `CYI-` से शुरू होगा, जैसे push button एलिमेंट के लिए `CYIPushButtonView`। पूरा संदर्भ [You.i Engine Driver के GitHub पेज](https://github.com/YOU-i-Labs/appium-youiengine-driver) पर मिल सकता है।

```js
// iOS उदाहरण
await $('UIATextField').click()
// Android उदाहरण
await $('android.widget.DatePicker').click()
// Youi.tv उदाहरण
await $('CYIPushButtonView').click()
```

## चेन सेलेक्टर्स {#chain-selectors}

यदि आप अपनी क्वेरी में अधिक विशिष्ट होना चाहते हैं, तो आप सही एलिमेंट मिलने तक सेलेक्टर्स को चेन कर सकते हैं।
यदि आप अपने वास्तविक कमांड से पहले `element` को कॉल करते हैं, तो WebdriverIO उस एलिमेंट से क्वेरी शुरू करता है।

उदाहरण के लिए, यदि आपकी DOM संरचना इस तरह है:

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

और आप product B को cart में जोड़ना चाहते हैं, तो केवल CSS सेलेक्टर का उपयोग करके ऐसा करना कठिन होगा।

सेलेक्टर चेनिंग के साथ, यह कहीं अधिक आसान है। बस वांछित एलिमेंट को चरण-दर-चरण सीमित करें:

```js
await $('.row .entry:nth-child(2)').$('button*=Add').click()
```

### Appium Image सेलेक्टर {#appium-image-selector}

`-image` locator रणनीति का उपयोग करके, Appium को एक image फ़ाइल भेजना संभव है जो उस एलिमेंट को दर्शाती है जिसे आप एक्सेस करना चाहते हैं।

सपोर्टेड फ़ाइल फ़ॉर्मेट `jpg,png,gif,bmp,svg`

पूरा संदर्भ [यहाँ](https://github.com/appium/appium/blob/master/packages/images-plugin/docs/find-by-image.md) मिल सकता है

```js
const elem = await $('./file/path/of/image/test.jpg')
await elem.click()
```

**नोट**: Appium इस सेलेक्टर के साथ इस तरह काम करता है कि यह आंतरिक रूप से एक (app)screenshot लेगा और दिए गए image सेलेक्टर का उपयोग
यह सत्यापित करने के लिए करेगा कि क्या उस (app)screenshot में एलिमेंट मिल सकता है।

इस तथ्य से अवगत रहें कि Appium लिए गए (app)screenshot का आकार बदल सकता है ताकि यह आपकी (app)screen के CSS-size से मेल खाए (यह
iPhones पर होगा, और Retina display वाली Mac मशीनों पर भी, क्योंकि DPR 1 से बड़ा होता है)। इसके परिणामस्वरूप मैच नहीं मिलेगा क्योंकि
दिया गया image सेलेक्टर मूल screenshot से लिया गया हो सकता है।
आप Appium Server settings को अपडेट करके इसे ठीक कर सकते हैं, settings के लिए [Appium docs](https://github.com/appium/appium/blob/master/packages/images-plugin/docs/find-by-image.md#related-settings)
और विस्तृत व्याख्या के लिए [यह कमेंट](https://github.com/webdriverio/webdriverio/issues/6097#issuecomment-726675579) देखें।

## React सेलेक्टर्स {#react-selectors}

WebdriverIO component नाम के आधार पर React components चुनने का तरीका प्रदान करता है। ऐसा करने के लिए, आपके पास दो कमांड का विकल्प है: `react$` और `react$$`।

ये कमांड आपको [React VirtualDOM](https://reactjs.org/docs/faq-internals.html) से components चुनने देते हैं और या तो एक WebdriverIO Element या एलिमेंट्स की एक array लौटाते हैं (इस पर निर्भर करता है कि कौन-सा फ़ंक्शन उपयोग किया गया है)।

**नोट**: कमांड `react$` और `react$$` कार्यक्षमता में समान हैं, सिवाय इसके कि `react$$` *सभी* मेल खाने वाले instances को WebdriverIO एलिमेंट्स की array के रूप में लौटाएगा, और `react$` पहला मिला instance लौटाएगा।

ये कमांड React 16 से 19 तक के साथ काम करते हैं, ऐसे app के लिए जो `createRoot` या `ReactDOM.render` से शुरू होता है। ये वर्तमान render के components पढ़ते हैं, इसलिए ये उन components को भी ढूँढ लेते हैं जिन्हें किसी state परिवर्तन ने जोड़ा है। यदि React ने अभी तक पेज का कोई root render नहीं किया है, तो ये उसके लिए 5 सेकंड तक प्रतीक्षा करते हैं।

#### बुनियादी उदाहरण {#basic-example}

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

ऊपर के code में एप्लिकेशन के अंदर एक साधारण `MyComponent` instance है, जिसे React `id="root"` वाले HTML एलिमेंट के अंदर render कर रहा है।

`browser.react$` कमांड के साथ, आप `MyComponent` का एक instance चुन सकते हैं:

```js
const myCmp = await browser.react$('MyComponent')
```

अब जब आपके पास `myCmp` variable में WebdriverIO एलिमेंट संग्रहीत है, तो आप इसके विरुद्ध element कमांड चला सकते हैं।

#### Components को फ़िल्टर करना {#filtering-components}

आप component के props और/या state द्वारा अपने चयन को फ़िल्टर कर सकते हैं। ऐसा करने के लिए, कमांड के दूसरे argument में `props` और/या `state` पास करें।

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

यदि आप `MyComponent` का वह instance चुनना चाहते हैं जिसका prop `name` का मान `WebdriverIO` है, तो आप कमांड इस तरह चला सकते हैं:

```js
const myCmp = await browser.react$('MyComponent', {
    props: { name: 'WebdriverIO' }
})
```

यदि आप अपने चयन को state द्वारा फ़िल्टर करना चाहते हैं, तो `browser` कमांड कुछ इस तरह दिखेगा:

```js
const myCmp = await browser.react$('MyComponent', {
    state: { myState: 'some value' }
})
```

एक फ़िल्टर तब मेल खाता है जब उसकी हर वह key मेल खाती है जो component में भी है। जो key component में नहीं है, उसे अनदेखा किया जाता है। nested object भी इसी तरह मेल खाता है, और एक array तब मेल खाती है जब उसमें component की array के साथ कम से कम एक मान समान हो। `null`, `false` और `0` समान मान से मेल खाते हैं। hooks वाले function component के लिए, state पहले hook (`useState` या `useReducer`) की state है: यदि पहला hook कोई अन्य hook है, उदाहरण के लिए `useRef`, तो state फ़िल्टर मेल नहीं खाता। `props` और `state` दोनों होने पर, component को दोनों से मेल खाना चाहिए।

#### सेलेक्टर नियम {#selector-rules}

- `*` एक या अधिक characters से मेल खाता है: `browser.react$$('My*')` `MyComponent` और `MyOtherComponent` को ढूँढता है।
- spaces से अलग किए गए नाम किसी अन्य component के अंदर के component को ढूँढते हैं: `browser.react$$('List Item')` किसी `List` के अंदर हर `Item` को ढूँढता है।
- किसी component का नाम उसका `displayName` है, अन्यथा उसके function या class का नाम। `React.memo` के component का नाम उसके function का नाम होता है (React 17 का development build इसे memo object का `displayName` भी देता है)। `React.forwardRef` के component का कोई नाम नहीं होता, जब तक कि उसका `displayName` न हो।
- `withRouter(MyComponent)` जैसे नाम वाले higher-order component के लिए, कोष्ठक के अंदर का नाम उपयोग किया जाता है: `MyComponent`।
- element scope के बिना, कमांड पेज के सभी React roots को document के क्रम में खोजते हैं, जिनमें अन्य roots के अंदर के roots और open shadow roots में मौजूद roots भी शामिल हैं। `react$` पहला मैच देता है। केवल एक root में खोजने के लिए, कमांड को उसके container पर या उस root के किसी एलिमेंट पर कॉल करें: `$('#other-root').react$$('MyComponent')`।
- परिणाम एक root के बाद दूसरे root के क्रम में आते हैं। किसी root में, वे component tree के क्रम में, level दर level आते हैं, document के क्रम में नहीं। `react$$` हर DOM node को एक बार देता है।
- किसी frame में मौजूद app के लिए, कमांड को frame के browsing context पर, या frame के किसी एलिमेंट पर कॉल करें: `(await page.frame({ selector: 'iframe' })).react$$('MyComponent')`।

ज्ञात सीमाएँ:

- जो component केवल टेक्स्ट render करता है, वह एक text node देता है। WebDriver Classic के साथ, text node वापस नहीं भेजा जा सकता, और कमांड `javascript error: circular reference` के साथ विफल हो जाता है।
- जब React किसी server-rendered पेज की `Suspense` boundary को hydrate कर रहा होता है, तब उसके अंदर के components अभी मौजूद नहीं होते। पेज के hydrate होना पूरा होने तक प्रतीक्षा करें।

#### `React.Fragment` से निपटना {#dealing-with-reactfragment}

React [fragments](https://reactjs.org/docs/fragments.html) चुनने के लिए `react$` कमांड का उपयोग करते समय, WebdriverIO उस component के पहले child को component के node के रूप में लौटाएगा। यदि आप `react$$` का उपयोग करते हैं, तो आपको एक array मिलेगी जिसमें सेलेक्टर से मेल खाने वाले fragments के अंदर के सभी HTML nodes होंगे।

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

ऊपर के उदाहरण को देखते हुए, कमांड इस तरह काम करेंगे:

```js
await browser.react$('MyComponent') // पहले <div /> के लिए WebdriverIO Element लौटाता है
await browser.react$$('MyComponent') // array [<div />, <div />] के लिए WebdriverIO Elements लौटाता है
```

**नोट:** यदि आपके पास `MyComponent` के कई instances हैं और आप इन fragment components को चुनने के लिए `react$$` का उपयोग करते हैं, तो आपको सभी nodes की एक एक-आयामी array लौटाई जाएगी। दूसरे शब्दों में, यदि आपके पास 3 `<MyComponent />` instances हैं, तो आपको छह WebdriverIO एलिमेंट्स वाली array लौटाई जाएगी।

## कस्टम सेलेक्टर रणनीतियाँ {#custom-selector-strategies}


यदि आपके app को एलिमेंट्स प्राप्त करने के किसी विशिष्ट तरीके की आवश्यकता है, तो आप स्वयं एक कस्टम सेलेक्टर रणनीति परिभाषित कर सकते हैं जिसका उपयोग आप `custom$` और `custom$$` के साथ कर सकते हैं। इसके लिए अपनी रणनीति को टेस्ट की शुरुआत में एक बार register करें, जैसे किसी `before` hook में:

```js reference
https://github.com/webdriverio/example-recipes/blob/38f70a694d3b47d7f87d1d8ebda2b540809b0c04/queryElements/customStrategy.js#L3-L10
```

निम्नलिखित HTML snippet को देखते हुए:

```html reference
https://github.com/webdriverio/example-recipes/blob/38f70a694d3b47d7f87d1d8ebda2b540809b0c04/queryElements/example.html#L8-L12
```

फिर इसे इस तरह कॉल करके उपयोग करें:

```js reference
https://github.com/webdriverio/example-recipes/blob/38f70a694d3b47d7f87d1d8ebda2b540809b0c04/queryElements/customStrategy.js#L16-L19
```

**नोट:** यह केवल ऐसे web environment में काम करता है जिसमें [`execute`](/docs/api/browser/execute) कमांड चलाया जा सकता है।