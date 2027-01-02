---
id: ocr-get-element-position-by-text
title: ocrGetElementPositionByText
description: "OCR மற்றும் Fuzzy பொருத்தத்தைப் பயன்படுத்தி, ocrGetElementPositionByText மூலம் திரையில் ஒரு உரையின் நிலையைப் பெறுங்கள்."
---

திரையில் ஒரு உரையின் நிலையைப் பெறுங்கள். இந்த கட்டளை வழங்கப்பட்ட உரையைத் தேடி, [Fuse.js](https://fusejs.io/) இலிருந்து வரும் Fuzzy Logic அடிப்படையில் ஒரு பொருத்தத்தைக் கண்டறிய முயற்சிக்கும். இதன் பொருள், நீங்கள் எழுத்துப்பிழையுடன் ஒரு selector-ஐ வழங்கினாலும், அல்லது கண்டறியப்பட்ட உரை 100% பொருந்தாவிட்டாலும், அது உங்களுக்கு ஒரு element-ஐத் திருப்பித் தர முயற்சிக்கும். கீழே உள்ள [logs](#logs)-ஐப் பார்க்கவும்.

## பயன்பாடு {#usage}

```js
const result = await browser.ocrGetElementPositionByText("Username");

console.log("result = ", JSON.stringify(result, null, 2));
```

## வெளியீடு {#output}

### முடிவு {#result}

```logs
result = {
  "dprPosition": {
    "left": 373,
    "top": 606,
    "right": 439,
    "bottom": 620
  },
  "filePath": ".tmp/ocr/desktop-1716658199410.png",
  "matchedString": "Started",
  "originalPosition": {
    "left": 373,
    "top": 606,
    "right": 439,
    "bottom": 620
  },
  "score": 85.71,
  "searchValue": "Start3d"
}
```

### Logs {#logs}

```log
# நாம் "Start3d" என்று தேடினாலும், கண்டறியப்பட்ட உரை "Started" ஆக இருந்தாலும் இன்னும் ஒரு பொருத்தத்தைக் கண்டறிகிறது
[0-0] 2024-05-25T17:29:59.179Z INFO webdriver: COMMAND ocrGetElementPositionByText(<object>)
......................
[0-0] 2024-05-25T17:29:59.993Z INFO @wdio/ocr-service:ocrGetElementPositionByText: Multiple matches were found based on the word "Start3d". The match "Started" with score "85.71%" will be used.
```

## விருப்பங்கள் {#options}

### `text` {#text}

<Option type="string" required="yes">

கிளிக் செய்வதற்காக நீங்கள் தேட விரும்பும் உரை.

</Option>
#### எடுத்துக்காட்டு {#example}

```js
await browser.ocrGetElementPositionByText({ text: "WebdriverIO" });
```

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

contrast அதிகமாக இருந்தால், படம் அதிக இருண்டதாக இருக்கும், மற்றும் நேர்மாறாகவும். இது ஒரு படத்தில் உரையைக் கண்டறிய உதவும். இது `-1` மற்றும் `1` இடையேயான மதிப்புகளை ஏற்கிறது.

</Option>
#### எடுத்துக்காட்டு {#example-1}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    contrast: 0.5,
});
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

இது OCR உரையைத் தேட வேண்டிய திரையிலுள்ள தேடல் பகுதியாகும். இது ஒரு element ஆகவோ அல்லது `x`, `y`, `width` மற்றும் `height` கொண்ட ஒரு rectangle ஆகவோ இருக்கலாம்

</Option>
#### எடுத்துக்காட்டு {#example-2}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    haystack: $("elementSelector"),
});

// OR
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    haystack: await $("elementSelector"),
});

// OR
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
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

Tesseract அடையாளம் காணும் மொழி. மேலும் தகவல்களை [இங்கே](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions) காணலாம், மேலும் ஆதரிக்கப்படும் மொழிகளை [இங்கே](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts) காணலாம்.

</Option>
#### எடுத்துக்காட்டு {#example-3}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    // டச்சு மொழியைப் பயன்படுத்தவும்
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```

### `fuzzyFindOptions` {#fuzzyfindoptions}

பின்வரும் விருப்பங்களைப் பயன்படுத்தி உரையைக் கண்டறியும் fuzzy logic-ஐ நீங்கள் மாற்றலாம். இது சிறந்த பொருத்தத்தைக் கண்டறிய உதவக்கூடும்

#### `fuzzyFindOptions.distance` {#fuzzyfindoptionsdistance}

<Option type="number" default="100" required="no">

பொருத்தம் fuzzy இருப்பிடத்திற்கு (location மூலம் குறிப்பிடப்பட்டது) எவ்வளவு அருகில் இருக்க வேண்டும் என்பதைத் தீர்மானிக்கிறது. fuzzy இருப்பிடத்திலிருந்து distance எழுத்துகள் தொலைவில் உள்ள ஒரு சரியான எழுத்துப் பொருத்தம் முற்றிலும் பொருந்தாததாக மதிப்பிடப்படும். distance 0 என்றால், பொருத்தம் குறிப்பிட்ட சரியான இருப்பிடத்திலேயே இருக்க வேண்டும். distance 1000 என்றால், 0.8 threshold பயன்படுத்தி கண்டறியப்பட, ஒரு சரியான பொருத்தம் இருப்பிடத்திலிருந்து 800 எழுத்துகளுக்குள் இருக்க வேண்டும்.

</Option>
##### எடுத்துக்காட்டு {#example-4}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        distance: 20,
    },
});
```

#### `fuzzyFindOptions.location` {#fuzzyfindoptionslocation}

<Option type="number" default="0" required="no">

உரையில் pattern தோராயமாக எங்கே கண்டறியப்படும் என எதிர்பார்க்கப்படுகிறது என்பதைத் தீர்மானிக்கிறது.

</Option>
##### எடுத்துக்காட்டு {#example-5}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        location: 20,
    },
});
```

#### `fuzzyFindOptions.threshold` {#fuzzyfindoptionsthreshold}

<Option type="number" default="0.6" required="no">

பொருத்துதல் algorithm எந்தக் கட்டத்தில் கைவிடுகிறது என்பதைத் தீர்மானிக்கிறது. threshold 0 என்றால் (எழுத்துகள் மற்றும் இருப்பிடம் இரண்டிலும்) சரியான பொருத்தம் தேவை, threshold 1.0 என்றால் எதுவும் பொருந்தும்.

</Option>
##### எடுத்துக்காட்டு {#example-6}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        threshold: 0.8,
    },
});
```

#### `fuzzyFindOptions.isCaseSensitive` {#fuzzyfindoptionsiscasesensitive}

<Option type="boolean" default="false" required="no">

தேடல் case sensitive ஆக இருக்க வேண்டுமா என்பதைக் குறிக்கிறது.

</Option>
##### எடுத்துக்காட்டு {#example-7}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        isCaseSensitive: true,
    },
});
```

#### `fuzzyFindOptions.minMatchCharLength` {#fuzzyfindoptionsminmatchcharlength}

<Option type="number" default="2" required="no">

இந்த மதிப்பை விட அதிக நீளம் கொண்ட பொருத்தங்கள் மட்டுமே திருப்பி அனுப்பப்படும். (எடுத்துக்காட்டாக, முடிவில் ஒற்றை எழுத்துப் பொருத்தங்களைப் புறக்கணிக்க விரும்பினால், இதை 2 ஆக அமைக்கவும்)

</Option>
##### எடுத்துக்காட்டு {#example-8}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        minMatchCharLength: 5,
    },
});
```

#### `fuzzyFindOptions.findAllMatches` {#fuzzyfindoptionsfindallmatches}

<Option type="number" default="false" required="no">

`true` ஆக இருக்கும்போது, string-இல் ஏற்கனவே ஒரு சரியான பொருத்தம் கண்டறியப்பட்டிருந்தாலும், பொருத்துதல் function தேடல் pattern-இன் இறுதி வரை தொடரும்.

</Option>
##### எடுத்துக்காட்டு {#example-9}

```js
await browser.ocrGetElementPositionByText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        findAllMatches: 100,
    },
});
```