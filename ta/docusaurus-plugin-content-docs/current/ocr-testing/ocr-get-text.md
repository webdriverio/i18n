---
id: ocr-get-text
title: ocrGetText
description: "OCR சேவையிலிருந்து ocrGetText மூலம் திரையில் அல்லது ஒரு குறிப்பிட்ட பகுதியில் காட்டப்படும் உரையைப் படிக்கவும்."
---

ஒரு படத்தில் உள்ள உரையைப் பெறவும்.

### பயன்பாடு {#usage}

```js
const result = await browser.ocrGetText();

console.log("result = ", JSON.stringify(result, null, 2));
```

## வெளியீடு {#output}

### முடிவு {#result}

```logs
result = "VS docs API Blog Contribute Community Sponsor v8 *Engishy CV} Q OQ G asearch Next-gen browser and mobile automation Welcome! How can | help? i test framework for Node.js Get Started Why WebdriverI0? View on GitHub Watch on YouTube"
```

### பதிவுகள் {#logs}

```log
[0-0] 2024-05-25T17:38:25.970Z INFO webdriver: COMMAND ocrGetText()
......................
[0-0] 2024-05-25T17:38:26.738Z INFO webdriver: RESULT VS docs API Blog Contribute Community Sponsor v8 *Engishy CV} Q OQ G asearch Next-gen browser and mobile automation Welcome! How can | help? i test framework for Node.js Get Started Why WebdriverI0? View on GitHub Watch on YouTube
```

## விருப்பங்கள் {#options}

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

contrast அதிகமாக இருந்தால், படம் அதிக இருண்டதாக இருக்கும், குறைவாக இருந்தால் நேர்மாறாக இருக்கும். இது ஒரு படத்தில் உரையைக் கண்டறிய உதவும். இது `-1` மற்றும் `1` இடையிலான மதிப்புகளை ஏற்றுக்கொள்கிறது.

</Option>
#### எடுத்துக்காட்டு {#example}

```js
await browser.ocrGetText({ contrast: 0.5 });
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

இது OCR உரையைத் தேட வேண்டிய திரையில் உள்ள தேடல் பகுதியாகும். இது ஒரு element ஆகவோ அல்லது `x`, `y`, `width` மற்றும் `height` ஆகியவற்றைக் கொண்ட ஒரு செவ்வகமாகவோ இருக்கலாம்

</Option>
#### எடுத்துக்காட்டு {#example-1}

```js
await browser.ocrGetText({ haystack: $("elementSelector") });

// அல்லது
await browser.ocrGetText({ haystack: await $("elementSelector") });

// அல்லது
await browser.ocrGetText({
    haystack: {
        x: 10,
        y: 50,
        width: 300,
        height: 75,
    },
});
```

### `language` {#language}

<Option type="string" default="eng" required="No">

Tesseract அடையாளம் காணும் மொழி. மேலும் தகவல்களை [இங்கே](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions) காணலாம், ஆதரிக்கப்படும் மொழிகளை [இங்கே](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts) காணலாம்.

</Option>
#### எடுத்துக்காட்டு {#example-2}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrGetText({
    // டச்சு மொழியைப் பயன்படுத்தவும்
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```