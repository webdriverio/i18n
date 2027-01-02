---
id: ocr-wait-for-text-displayed
title: ocrWaitForTextDisplayed
description: "OCR சேவையின் ocrWaitForTextDisplayed மூலம் திரையில் ஒரு குறிப்பிட்ட உரை காட்டப்படும் வரை காத்திருக்கவும்."
---

திரையில் ஒரு குறிப்பிட்ட உரை காட்டப்படும் வரை காத்திருக்கவும்.

## பயன்பாடு {#usage}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
});
```

## வெளியீடு {#output}

### பதிவுகள் {#logs}

```log
[0-0] 2024-05-26T04:32:52.005Z INFO webdriver: COMMAND ocrWaitForTextDisplayed(<object>)
......................
# ocrWaitForTextDisplayed உள்ளே ocrGetElementPositionByText ஐப் பயன்படுத்துகிறது, அதனால்தான் பதிவுகளில் ocrGetElementPositionByText கட்டளையைக் காண்கிறீர்கள்
[0-0] 2024-05-26T04:32:52.735Z INFO @wdio/ocr-service:ocrGetElementPositionByText: Multiple matches were found based on the word "specFileRetries". The match "specFileRetries" with score "100%" will be used.
```

## விருப்பங்கள் {#options}

### `text` {#text}

<Option type="string" required="yes">

கிளிக் செய்ய நீங்கள் தேட விரும்பும் உரை.

</Option>
#### எடுத்துக்காட்டு {#example}

```js
await browser.ocrWaitForTextDisplayed({ text: "specFileRetries" });
```

### `timeout` {#timeout}

<Option type="number" default="18000 (18 seconds)" required="no">

மில்லிவினாடிகளில் நேரம். OCR செயல்முறைக்கு சிறிது நேரம் ஆகலாம் என்பதை கவனத்தில் கொள்ளுங்கள், எனவே இதை மிகக் குறைவாக அமைக்க வேண்டாம்.

</Option>
#### எடுத்துக்காட்டு {#example-1}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries"
    timeout: 25000 // 25 வினாடிகள் காத்திருக்கவும்
});
```

### `timeoutMsg` {#timeoutmsg}

<Option type="string" default={`Could not find the text "{selector}" within the requested time.`} required="no">

இது இயல்புநிலை பிழைச் செய்தியை மேலெழுதுகிறது.

</Option>
#### எடுத்துக்காட்டு {#example-2}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries"
    timeoutMsg: "My new timeout message."
});
```

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

கான்ட்ராஸ்ட் அதிகமாக இருந்தால், படம் அதிக இருண்டதாக இருக்கும், மற்றும் நேர்மாறாகவும். இது படத்தில் உரையைக் கண்டறிய உதவும். இது `-1` மற்றும் `1` இடையிலான மதிப்புகளை ஏற்கிறது.

</Option>
#### எடுத்துக்காட்டு {#example-3}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    contrast: 0.5,
});
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

இது OCR உரையைத் தேட வேண்டிய திரையிலுள்ள தேடல் பகுதியாகும். இது ஒரு element ஆகவோ அல்லது `x`, `y`, `width` மற்றும் `height` கொண்ட ஒரு செவ்வகமாகவோ இருக்கலாம்

</Option>
#### எடுத்துக்காட்டு {#example-4}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    haystack: $("elementSelector"),
});

// அல்லது
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    haystack: await $("elementSelector"),
});

// அல்லது
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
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

Tesseract அடையாளம் காணும் மொழி. மேலும் தகவல்களை [இங்கே](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions) காணலாம் மற்றும் ஆதரிக்கப்படும் மொழிகளை [இங்கே](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts) காணலாம்.

</Option>
#### எடுத்துக்காட்டு {#example-5}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    // டச்சு மொழியைப் பயன்படுத்தவும்
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```

### `fuzzyFindOptions` {#fuzzyfindoptions}

பின்வரும் விருப்பங்களைப் பயன்படுத்தி உரையைக் கண்டறியும் fuzzy logic-ஐ நீங்கள் மாற்றலாம். இது சிறந்த பொருத்தத்தைக் கண்டறிய உதவக்கூடும்

#### `fuzzyFindOptions.distance` {#fuzzyfindoptionsdistance}

<Option type="number" default="100" required="no">

பொருத்தம் fuzzy இருப்பிடத்திற்கு (location மூலம் குறிப்பிடப்பட்டது) எவ்வளவு அருகில் இருக்க வேண்டும் என்பதைத் தீர்மானிக்கிறது. fuzzy இருப்பிடத்திலிருந்து distance எழுத்துகள் தொலைவில் உள்ள ஒரு துல்லியமான எழுத்துப் பொருத்தம் முழுமையான பொருத்தமின்மையாக மதிப்பிடப்படும். 0 என்ற distance, பொருத்தம் குறிப்பிடப்பட்ட துல்லியமான இருப்பிடத்தில் இருக்க வேண்டும் எனக் கோருகிறது. 0.8 என்ற threshold பயன்படுத்தி கண்டறியப்பட, 1000 என்ற distance ஒரு சரியான பொருத்தம் இருப்பிடத்திலிருந்து 800 எழுத்துகளுக்குள் இருக்க வேண்டும் எனக் கோரும்.

</Option>
##### எடுத்துக்காட்டு {#example-6}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        distance: 20,
    },
});
```

#### `fuzzyFindOptions.location` {#fuzzyfindoptionslocation}

<Option type="number" default="0" required="no">

உரையில் தோராயமாக எங்கு pattern கண்டறியப்பட எதிர்பார்க்கப்படுகிறது என்பதைத் தீர்மானிக்கிறது.

</Option>
##### எடுத்துக்காட்டு {#example-7}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        location: 20,
    },
});
```

#### `fuzzyFindOptions.threshold` {#fuzzyfindoptionsthreshold}

<Option type="number" default="0.6" required="no">

பொருத்தும் algorithm எந்த நிலையில் கைவிடுகிறது என்பதைக் குறிக்கிறது. 0 என்ற threshold ஒரு சரியான பொருத்தத்தை (எழுத்துகள் மற்றும் இருப்பிடம் இரண்டிலும்) கோருகிறது, 1.0 என்ற threshold எதையும் பொருத்திவிடும்.

</Option>
##### எடுத்துக்காட்டு {#example-8}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        threshold: 0.8,
    },
});
```

#### `fuzzyFindOptions.isCaseSensitive` {#fuzzyfindoptionsiscasesensitive}

<Option type="boolean" default="false" required="no">

தேடல் பெரிய/சிறிய எழுத்து வேறுபாட்டைக் கருத்தில் கொள்ள வேண்டுமா என்பதைக் குறிக்கிறது.

</Option>
##### எடுத்துக்காட்டு {#example-9}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        isCaseSensitive: true,
    },
});
```

#### `fuzzyFindOptions.minMatchCharLength` {#fuzzyfindoptionsminmatchcharlength}

<Option type="number" default="2" required="no">

இந்த மதிப்பை விட நீளம் அதிகமாக உள்ள பொருத்தங்கள் மட்டுமே திருப்பி அனுப்பப்படும். (உதாரணமாக, முடிவில் ஒற்றை எழுத்துப் பொருத்தங்களைப் புறக்கணிக்க விரும்பினால், இதை 2 ஆக அமைக்கவும்)

</Option>
##### எடுத்துக்காட்டு {#example-10}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        minMatchCharLength: 5,
    },
});
```

#### `fuzzyFindOptions.findAllMatches` {#fuzzyfindoptionsfindallmatches}

<Option type="number" default="false" required="no">

`true` ஆக இருக்கும்போது, string-இல் ஏற்கனவே ஒரு சரியான பொருத்தம் கண்டறியப்பட்டிருந்தாலும், பொருத்தும் function தேடல் pattern-இன் இறுதி வரை தொடரும்.

</Option>
##### எடுத்துக்காட்டு {#example-11}

```js
await browser.ocrWaitForTextDisplayed({
    text: "specFileRetries",
    fuzzyFindOptions: {
        findAllMatches: 100,
    },
});
```