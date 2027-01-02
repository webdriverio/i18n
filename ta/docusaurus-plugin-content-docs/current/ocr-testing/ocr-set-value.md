---
id: ocr-set-value
title: ocrSetValue
description: "ocrSetValue மூலம் ஒரு உள்ளீட்டுப் புலத்தை அதன் தெரியும் உரையைக் கொண்டு கண்டறிந்து தட்டச்சு செய்யுங்கள்; இது OCR மற்றும் fuzzy matching மூலம் புலத்தைக் கண்டறிகிறது."
---

ஒரு element-க்கு விசை அழுத்தங்களின் வரிசையை அனுப்புகிறது. இது:

-   element-ஐ தானாகவே கண்டறியும்
-   புலத்தின் மீது கிளிக் செய்வதன் மூலம் அதில் focus வைக்கும்
-   புலத்தில் மதிப்பை அமைக்கும்

இந்தக் கட்டளை வழங்கப்பட்ட உரையைத் தேடி, [Fuse.js](https://fusejs.io/)-இன் Fuzzy Logic அடிப்படையில் பொருத்தத்தைக் கண்டறிய முயற்சிக்கும். அதாவது, நீங்கள் எழுத்துப் பிழையுடன் ஒரு selector-ஐ வழங்கினாலும், அல்லது கண்டறியப்பட்ட உரை 100% பொருந்தாவிட்டாலும், அது இன்னும் உங்களுக்கு ஒரு element-ஐத் திருப்பித் தர முயற்சிக்கும். கீழே உள்ள [logs](#logs)-ஐப் பார்க்கவும்.

## பயன்பாடு {#usage}

```js
await brower.ocrSetValue({
    text: "docs",
    value: "specfileretries",
});
```

## வெளியீடு {#output}

### Logs {#logs}

```log
[0-0] 2024-05-26T04:17:51.355Z INFO webdriver: COMMAND ocrSetValue(<object>)
......................
[0-0] 2024-05-26T04:17:52.356Z INFO @wdio/ocr-service:ocrGetElementPositionByText: We searched for the word "docs" and found one match "docs" with score "100%"
```

## விருப்பங்கள் {#options}

### `text` {#text}

<Option type="string" required="yes">

கிளிக் செய்வதற்காக நீங்கள் தேட விரும்பும் உரை.

</Option>
#### எடுத்துக்காட்டு {#example}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
});
```

### `value` {#value}

<Option type="string" required="yes">

சேர்க்கப்பட வேண்டிய மதிப்பு.

</Option>
#### எடுத்துக்காட்டு {#example-1}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
});
```

### `submitValue` {#submitvalue}

<Option type="boolean" default="false" required="no">

மதிப்பை உள்ளீட்டுப் புலத்தில் submit செய்யவும் வேண்டுமா என்பது. இதன் பொருள், string-இன் இறுதியில் ஒரு "ENTER" அனுப்பப்படும்.

</Option>
#### எடுத்துக்காட்டு {#example-2}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    submitValue: true,
});
```

### `clickDuration` {#clickduration}

<Option type="number" default="500 milliseconds" required="no">

இது கிளிக்கின் கால அளவு. நீங்கள் விரும்பினால், நேரத்தை அதிகரிப்பதன் மூலம் ஒரு "long click"-ஐயும் உருவாக்கலாம்.

</Option>
#### எடுத்துக்காட்டு {#example-3}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    clickDuration: 3000, // இது 3 வினாடிகள்
});
```

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

contrast அதிகமாக இருந்தால் படம் இருண்டதாக இருக்கும், குறைவாக இருந்தால் நேர்மாறாக இருக்கும். இது ஒரு படத்தில் உரையைக் கண்டறிய உதவும். இது `-1` மற்றும் `1` இடையிலான மதிப்புகளை ஏற்றுக்கொள்கிறது.

</Option>
#### எடுத்துக்காட்டு {#example-4}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    contrast: 0.5,
});
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

இது OCR உரையைத் தேட வேண்டிய திரையிலுள்ள தேடல் பகுதி. இது ஒரு element ஆகவோ அல்லது `x`, `y`, `width` மற்றும் `height` கொண்ட ஒரு rectangle ஆகவோ இருக்கலாம்

</Option>
#### எடுத்துக்காட்டு {#example-5}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    haystack: $("elementSelector"),
});

// அல்லது
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    haystack: await $("elementSelector"),
});

// அல்லது
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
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
#### எடுத்துக்காட்டு {#example-6}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    // டச்சு மொழியைப் பயன்படுத்தவும்
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```

### `relativePosition` {#relativeposition}

<Option type="object" required="no">

பொருந்தும் element-உடன் ஒப்பிட்டு திரையில் கிளிக் செய்யலாம். இது பொருந்தும் element-இலிருந்து `above`, `right`, `below` அல்லது `left` திசையில் உள்ள relative pixels அடிப்படையில் செய்யப்படலாம்

:::note

பின்வரும் சேர்க்கைகள் அனுமதிக்கப்படுகின்றன

-   தனிப் பண்புகள்
-   `above` + `left` அல்லது `above` + `right`
-   `below` + `left` அல்லது `below` + `right`

பின்வரும் சேர்க்கைகள் அனுமதிக்கப்படுவது **இல்லை**

-   `above` உடன் `below`
-   `left` உடன் `right`

:::

</Option>
#### `relativePosition.above` {#relativepositionabove}

<Option type="number" required="no">

பொருந்தும் element-க்கு x pixels `above` கிளிக் செய்யவும்.

</Option>
##### எடுத்துக்காட்டு {#example-7}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    relativePosition: {
        above: 100,
    },
});
```

#### `relativePosition.right` {#relativepositionright}

<Option type="number" required="no">

பொருந்தும் element-இலிருந்து x pixels `right` கிளிக் செய்யவும்.

</Option>
##### எடுத்துக்காட்டு {#example-8}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    relativePosition: {
        right: 100,
    },
});
```

#### `relativePosition.below` {#relativepositionbelow}

<Option type="number" required="no">

பொருந்தும் element-க்கு x pixels `below` கிளிக் செய்யவும்.

</Option>
##### எடுத்துக்காட்டு {#example-9}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    relativePosition: {
        below: 100,
    },
});
```

#### `relativePosition.left` {#relativepositionleft}

<Option type="number" required="no">

பொருந்தும் element-இலிருந்து x pixels `left` கிளிக் செய்யவும்.

</Option>
##### எடுத்துக்காட்டு {#example-10}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    relativePosition: {
        left: 100,
    },
});
```

### `fuzzyFindOptions` {#fuzzyfindoptions}

பின்வரும் விருப்பங்களுடன் உரையைக் கண்டறிவதற்கான fuzzy logic-ஐ நீங்கள் மாற்றலாம். இது சிறந்த பொருத்தத்தைக் கண்டறிய உதவக்கூடும்

#### `fuzzyFindOptions.distance` {#fuzzyfindoptionsdistance}

<Option type="number" default="100" required="no">

பொருத்தம் fuzzy இருப்பிடத்திற்கு (location மூலம் குறிப்பிடப்பட்டது) எவ்வளவு அருகில் இருக்க வேண்டும் என்பதைத் தீர்மானிக்கிறது. fuzzy இருப்பிடத்திலிருந்து distance எழுத்துகள் தொலைவில் உள்ள ஒரு துல்லியமான எழுத்துப் பொருத்தம் முழுமையான பொருத்தமின்மையாக மதிப்பிடப்படும். distance 0 என்றால், பொருத்தம் குறிப்பிடப்பட்ட துல்லியமான இருப்பிடத்திலேயே இருக்க வேண்டும். distance 1000 என்றால், 0.8 threshold-ஐப் பயன்படுத்தி கண்டறியப்பட, ஒரு சரியான பொருத்தம் இருப்பிடத்திலிருந்து 800 எழுத்துகளுக்குள் இருக்க வேண்டும்.

</Option>
##### எடுத்துக்காட்டு {#example-11}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        distance: 20,
    },
});
```

#### `fuzzyFindOptions.location` {#fuzzyfindoptionslocation}

<Option type="number" default="0" required="no">

உரையில் pattern தோராயமாக எங்கு கண்டறியப்படும் என்று எதிர்பார்க்கப்படுகிறது என்பதைத் தீர்மானிக்கிறது.

</Option>
##### எடுத்துக்காட்டு {#example-12}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        location: 20,
    },
});
```

#### `fuzzyFindOptions.threshold` {#fuzzyfindoptionsthreshold}

<Option type="number" default="0.6" required="no">

பொருத்தும் algorithm எந்த நிலையில் கைவிடுகிறது என்பது. threshold 0 என்றால் (எழுத்துகள் மற்றும் இருப்பிடம் இரண்டிலும்) சரியான பொருத்தம் தேவை, threshold 1.0 என்றால் எதுவும் பொருந்தும்.

</Option>
##### எடுத்துக்காட்டு {#example-13}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        threshold: 0.8,
    },
});
```

#### `fuzzyFindOptions.isCaseSensitive` {#fuzzyfindoptionsiscasesensitive}

<Option type="boolean" default="false" required="no">

தேடல் case sensitive ஆக இருக்க வேண்டுமா என்பது.

</Option>
##### எடுத்துக்காட்டு {#example-14}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        isCaseSensitive: true,
    },
});
```

#### `fuzzyFindOptions.minMatchCharLength` {#fuzzyfindoptionsminmatchcharlength}

<Option type="number" default="2" required="no">

இந்த மதிப்பை விட நீளம் அதிகமாக உள்ள பொருத்தங்கள் மட்டுமே திருப்பி அனுப்பப்படும். (உதாரணமாக, முடிவில் ஒற்றை எழுத்துப் பொருத்தங்களைப் புறக்கணிக்க விரும்பினால், இதை 2 என அமைக்கவும்)

</Option>
##### எடுத்துக்காட்டு {#example-15}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        minMatchCharLength: 5,
    },
});
```

#### `fuzzyFindOptions.findAllMatches` {#fuzzyfindoptionsfindallmatches}

<Option type="number" default="false" required="no">

`true` எனில், string-இல் ஏற்கனவே ஒரு சரியான பொருத்தம் கண்டறியப்பட்டிருந்தாலும், பொருத்தும் function தேடல் pattern-இன் இறுதி வரை தொடரும்.

</Option>
##### எடுத்துக்காட்டு {#example-16}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        findAllMatches: 100,
    },
});
```