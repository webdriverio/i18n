---
id: methods
title: मेथड्स
description: "स्क्रीनशॉट कैप्चर करने और स्क्रीन, एलिमेंट्स और फुल पेजों की बेसलाइन से तुलना करने के लिए विज़ुअल सर्विस के save और check मेथड्स का उपयोग करें।"
---

निम्नलिखित मेथड्स ग्लोबल WebdriverIO [`browser`](/docs/api/browser)-ऑब्जेक्ट में जोड़े जाते हैं।

## Save मेथड्स {#save-methods}

:::info TIP
Save मेथड्स का उपयोग केवल तभी करें जब आप स्क्रीन की तुलना **नहीं** करना चाहते, बल्कि केवल एक एलिमेंट-/स्क्रीनशॉट चाहते हैं।
:::

### `saveElement` {#saveelement}

किसी एलिमेंट की इमेज सेव करता है।

#### उपयोग {#usage}

```ts
await browser.saveElement(
    // element
    await $('#element-selector'),
    // tag
    'your-reference',
    // saveElementOptions
    {
        // ...
    }
);
```

#### सपोर्ट {#support}

- डेस्कटॉप ब्राउज़र
- मोबाइल ब्राउज़र
- मोबाइल हाइब्रिड ऐप्स
- मोबाइल नेटिव ऐप्स

#### पैरामीटर्स {#parameters}

-   **`element`:**
    -   **अनिवार्य:** हाँ
    -   **टाइप:** WebdriverIO Element
-   **`tag`:**
    -   **अनिवार्य:** हाँ
    -   **टाइप:** string
-   **`saveElementOptions`:**
    -   **अनिवार्य:** नहीं
    -   **टाइप:** ऑप्शन्स का एक ऑब्जेक्ट, देखें [Save Options](./method-options#save-options)

#### आउटपुट: {#output}

[Test Output](./test-output#savescreenelementfullpagescreen) पेज देखें।

### `saveScreen` {#savescreen}

किसी व्यूपोर्ट की इमेज सेव करता है।

#### उपयोग {#usage-1}

```ts
await browser.saveScreen(
    // tag
    'your-reference',
    // saveScreenOptions
    {
        // ...
    }
);
```

#### सपोर्ट {#support-1}

- डेस्कटॉप ब्राउज़र
- मोबाइल ब्राउज़र
- मोबाइल हाइब्रिड ऐप्स
- मोबाइल नेटिव ऐप्स

#### पैरामीटर्स {#parameters-1}
-   **`tag`:**
    -   **अनिवार्य:** हाँ
    -   **टाइप:** string
-   **`saveScreenOptions`:**
    -   **अनिवार्य:** नहीं
    -   **टाइप:** ऑप्शन्स का एक ऑब्जेक्ट, देखें [Save Options](./method-options#save-options)

#### आउटपुट: {#output-1}

[Test Output](./test-output#savescreenelementfullpagescreen) पेज देखें।

### `saveFullPageScreen` {#savefullpagescreen}

#### उपयोग {#usage-2}

पूरी स्क्रीन की इमेज सेव करता है।

```ts
await browser.saveFullPageScreen(
    // tag
    'your-reference',
    // saveFullPageScreenOptions
    {
        // ...
    }
);
```

#### सपोर्ट {#support-2}

- डेस्कटॉप ब्राउज़र
- मोबाइल ब्राउज़र

#### पैरामीटर्स {#parameters-2}
-   **`tag`:**
    -   **अनिवार्य:** हाँ
    -   **टाइप:** string
-   **`saveFullPageScreenOptions`:**
    -   **अनिवार्य:** नहीं
    -   **टाइप:** ऑप्शन्स का एक ऑब्जेक्ट, देखें [Save Options](./method-options#save-options)

#### आउटपुट: {#output-2}

[Test Output](./test-output#savescreenelementfullpagescreen) पेज देखें।

### `saveTabbablePage` {#savetabbablepage}

टैब करने योग्य (tabbable) लाइनों और डॉट्स के साथ पूरी स्क्रीन की इमेज सेव करता है।

#### उपयोग {#usage-3}

```ts
await browser.saveTabbablePage(
    // tag
    'your-reference',
    // saveTabbableOptions
    {
        // ...
    }
);
```

#### सपोर्ट {#support-3}

- डेस्कटॉप ब्राउज़र

#### पैरामीटर्स {#parameters-3}
-   **`tag`:**
    -   **अनिवार्य:** हाँ
    -   **टाइप:** string
-   **`saveTabbableOptions`:**
    -   **अनिवार्य:** नहीं
    -   **टाइप:** ऑप्शन्स का एक ऑब्जेक्ट, देखें [Save Options](./method-options#save-options)

#### आउटपुट: {#output-3}

[Test Output](./test-output#savescreenelementfullpagescreen) पेज देखें।

## Check मेथड्स {#check-methods}

:::info TIP
जब `check`-मेथड्स का पहली बार उपयोग किया जाता है, तो आपको लॉग्स में नीचे दी गई चेतावनी दिखाई देगी। इसका मतलब है कि यदि आप अपनी बेसलाइन बनाना चाहते हैं तो आपको `save`- और `check`-मेथड्स को एक साथ उपयोग करने की आवश्यकता नहीं है।

```shell
#####################################################################################
 Baseline image not found, save the actual image manually to the baseline.
 The image can be found here:
 /Users/wswebcreation/project/.tmp/actual/desktop_chrome/examplePage-chrome-latest-1366x768.png
 If you want the module to auto save a non existing image to the baseline you
 can provide 'autoSaveBaseline: true' to the options.
#####################################################################################
```

:::

### `checkElement` {#checkelement}

किसी एलिमेंट की इमेज की तुलना बेसलाइन इमेज से करता है।

#### उपयोग {#usage-4}

```ts
await browser.checkElement(
    // element
    '#element-selector',
    // tag
    'your-reference',
    // checkElementOptions
    {
        // ...
    }
);
```

#### सपोर्ट {#support-4}

- डेस्कटॉप ब्राउज़र
- मोबाइल ब्राउज़र
- मोबाइल हाइब्रिड ऐप्स
- मोबाइल नेटिव ऐप्स

#### पैरामीटर्स {#parameters-4}
-   **`element`:**
    -   **अनिवार्य:** हाँ
    -   **टाइप:** WebdriverIO Element
-   **`tag`:**
    -   **अनिवार्य:** हाँ
    -   **टाइप:** string
-   **`checkElementOptions`:**
    -   **अनिवार्य:** नहीं
    -   **टाइप:** ऑप्शन्स का एक ऑब्जेक्ट, देखें [Compare/Check Options](./method-options#compare-check-options)

#### आउटपुट: {#output-4}

[Test Output](./test-output#checkscreenelementfullpagescreen) पेज देखें।

### `checkScreen` {#checkscreen}

किसी व्यूपोर्ट की इमेज की तुलना बेसलाइन इमेज से करता है।

#### उपयोग {#usage-5}

```ts
await browser.checkScreen(
    // tag
    'your-reference',
    // checkScreenOptions
    {
        // ...
    }
);
```

#### सपोर्ट {#support-5}

- डेस्कटॉप ब्राउज़र
- मोबाइल ब्राउज़र
- मोबाइल हाइब्रिड ऐप्स
- मोबाइल नेटिव ऐप्स

#### पैरामीटर्स {#parameters-5}
-   **`tag`:**
    -   **अनिवार्य:** हाँ
    -   **टाइप:** string
-   **`checkScreenOptions`:**
    -   **अनिवार्य:** नहीं
    -   **टाइप:** ऑप्शन्स का एक ऑब्जेक्ट, देखें [Compare/Check Options](./method-options#compare-check-options)

#### आउटपुट: {#output-5}

[Test Output](./test-output#checkscreenelementfullpagescreen) पेज देखें।

### `checkFullPageScreen` {#checkfullpagescreen}

पूरी स्क्रीन की इमेज की तुलना बेसलाइन इमेज से करता है।

#### उपयोग {#usage-6}

```ts
await browser.checkFullPageScreen(
    // tag
    'your-reference',
    // checkFullPageOptions
    {
        // ...
    }
);
```

#### सपोर्ट {#support-6}

- डेस्कटॉप ब्राउज़र
- मोबाइल ब्राउज़र

#### पैरामीटर्स {#parameters-6}
-   **`tag`:**
    -   **अनिवार्य:** हाँ
    -   **टाइप:** string
-   **`checkFullPageOptions`:**
    -   **अनिवार्य:** नहीं
    -   **टाइप:** ऑप्शन्स का एक ऑब्जेक्ट, देखें [Compare/Check Options](./method-options#compare-check-options)

#### आउटपुट: {#output-6}

[Test Output](./test-output#checkscreenelementfullpagescreen) पेज देखें।

### `checkTabbablePage` {#checktabbablepage}

टैब करने योग्य (tabbable) लाइनों और डॉट्स के साथ पूरी स्क्रीन की इमेज की तुलना बेसलाइन इमेज से करता है।

#### उपयोग {#usage-7}

```ts
await browser.checkTabbablePage(
    // tag
    'your-reference',
    // checkTabbableOptions
    {
        // ...
    }
);
```

#### सपोर्ट {#support-7}

- डेस्कटॉप ब्राउज़र

#### पैरामीटर्स {#parameters-7}
-   **`tag`:**
    -   **अनिवार्य:** हाँ
    -   **टाइप:** string
-   **`checkTabbableOptions`:**
    -   **अनिवार्य:** नहीं
    -   **टाइप:** ऑप्शन्स का एक ऑब्जेक्ट, देखें [Compare/Check Options](./method-options#compare-check-options)

#### आउटपुट: {#output-7}

[Test Output](./test-output#checkscreenelementfullpagescreen) पेज देखें।