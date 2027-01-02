---
id: export
title: सेशन को टेस्ट के रूप में एक्सपोर्ट करें
description: wdio session में चलाए गए स्टेप्स को एक spec, पेज ऑब्जेक्ट्स और कस्टम कमांड्स में बदलें।
---

`export` रिकॉर्ड किए गए स्टेप्स से एक spec लिखता है। Refs को स्थिर सेलेक्टर्स से बदल दिया जाता है। किसी वेब पेज के लिए, इनमें से जो पहला सेलेक्टर ठीक एक एलिमेंट से मेल खाता है, उसका उपयोग किया जाता है: एक test id (`data-testid`, `data-test`, `data-qa`), एक [role selector](/docs/selectors#role-selector) जैसे `role/button[name="Add to cart"]`, एक accessible name (`aria/Add to cart`), एक id, किसी बटन या लिंक का टेक्स्ट, किसी फ़ॉर्म फ़ील्ड का नाम, और अंत में एक CSS path।

जब snapshot द्वारा गणना किया गया नाम ड्राइवर द्वारा गणना किए गए नाम से अलग हो सकता है, तो role selector या accessible name को छोड़ दिया जाता है। उदाहरण के लिए, किसी आइकन के बगल में मौजूद नाम, non-breaking space वाला नाम, या block elements में फैला हुआ नाम। यह WebDriver BiDi और classic सेशन्स दोनों में होता है, और इसके बजाय टेक्स्ट या CSS path का उपयोग किया जाता है। जब एलिमेंट के पास कोई सेलेक्टर ही नहीं होता, जैसे shadow roots के अंदर कई बिना नाम वाले बटनों में से कोई एक, तब भी एक्शन ref पर चलता है। स्टेप को एक कमेंट के साथ `ref('e12')` के रूप में रिकॉर्ड किया जाता है: यह सेशन में दोबारा चलता है, लेकिन `export` तब तक `Step N still contains ref()` के साथ रुक जाता है जब तक उस स्टेप को हटाया न जाए या किसी सेलेक्टर के साथ फिर से न लिखा जाए।

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

`history` एक्सपोर्ट करने से पहले स्टेप्स को प्रिंट करता है। `history clear` उन्हें हटा देता है।

## पेज ऑब्जेक्ट्स {#page-objects}

`--page-objects` spec के बगल में एक पेज ऑब्जेक्ट लिखता है। सेलेक्टर्स को उस path के अनुसार समूहित किया जाता है जिस पर वे चले थे। किसी रिकॉर्ड किए गए स्टेप में मौजूद literal `$('…')` एक getter बन जाता है। `$$`, ऐसी strings जिनमें संयोग से `$('…')` मौजूद हो, और dynamic `$(selector)` जैसे हैं वैसे ही रहते हैं।

```sh
npx wdio session export --page-objects --out test/specs/cart.e2e.ts
```

यह कमांड आउटपुट डायरेक्टरी में पहले से मौजूद किसी पेज ऑब्जेक्ट को ओवरराइट करने से इनकार करती है। पहले `--out` को बदलें या उस फ़ाइल को हटा दें। spec फ़ाइल स्वयं फिर से लिखी जाती है।

किसी `exec` स्टेप के शीर्ष पर मौजूद `import` को spec के शीर्ष पर, टेस्ट फ़ंक्शन के बाहर, ले जाया (hoist किया) जाता है।

## हेल्पर्स {#helpers}

जब कोई स्टेप `exec` के लिए बहुत लंबा हो, तो `.wdio/helpers/` के अंतर्गत एक फ़ाइल जोड़ें। हर फ़ाइल एक फ़ंक्शन को default-export करती है जो browser को प्राप्त करता है और `addCommand` के साथ कमांड्स रजिस्टर करता है। Relative imports उस फ़ाइल के सापेक्ष ही रहते हैं। Bare package imports प्रोजेक्ट से resolve होते हैं।

```js title=".wdio/helpers/login.js"
import { mark } from './util.js'

export default function login (browser) {
    browser.addCommand('fillLogin', async (email) => {
        await browser.$('#email').setValue(email + mark)
    })
}
```

हेल्पर्स तब लोड होते हैं जब सेशन खुलता है, और फिर से `npx wdio session helpers --reload` के साथ। यदि `.wdio/helpers` अभी मौजूद नहीं है, तो सेशन उस पर नज़र रखता है। एक्सपोर्ट किए गए टेस्ट में हेल्पर्स कस्टम कमांड्स बन जाते हैं।

## अगले चरण {#next-steps}

- [कोड चलाएँ](/docs/session/exec) — वे स्टेप्स जिन्हें `export` रिकॉर्ड करता है
- [कमांड्स](/docs/session-commands) — `export`, `history` और `helpers` फ़्लैग्स