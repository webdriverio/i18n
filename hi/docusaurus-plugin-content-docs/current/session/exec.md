---
id: exec
title: सेशन में कोड चलाएँ
description: exec के साथ एक लाइव wdio सेशन में WebdriverIO कोड और assertions चलाएँ।
---

`exec` खुले हुए सेशन में WebdriverIO कोड चलाता है। इसका उपयोग तब करें जब कोई स्टेप एक अकेले `click` या `fill` से अधिक हो, और हर assertion के लिए।

```sh
npx wdio session exec -e "await browser.getTitle()"
npx wdio session <<'JS'
await $('aria/Cart (1)').waitForDisplayed()
JS
```

कमांड्स को हमेशा `await` करें। `$` एक एलिमेंट लौटाता है और उसके न मिलने पर error थ्रो करता है। `$$` एक सूची लौटाता है। कोई sync मोड नहीं है और कोई `browser.element` नहीं है।

आपके द्वारा घोषित नाम अगले `exec` में उपलब्ध रहते हैं। टॉप-लेवल `import` प्रोजेक्ट डायरेक्टरी से लोड किया जाता है।

## आर्ग्युमेंट्स {#arguments}

`--args` एक JSON array पास करता है जिसे कोड `args` के रूप में पढ़ता है। रिकॉर्ड और एक्सपोर्ट किए गए कोड में वैल्यूज़ सीधे लिखी होती हैं, इसलिए हर स्टेप उनके बिना चलता है:

```sh
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'
```

जब args पास किए जाते हैं, तब `args` को घोषित या असाइन करने वाला कोड अस्वीकार कर दिया जाता है। `args` के हर उपयोग को एक नई वैल्यू के रूप में inline किया जाता है, इसलिए identity comparison और किसी मेथड के माध्यम से किया गया mutation, जैसे `args.push(1)`, रिकॉर्ड और एक्सपोर्ट किए गए कोड में सुरक्षित नहीं रहते।

## Assertions {#assertions}

`expect-webdriverio` के साथ assertions को `exec` में रखें। इसे अपने प्रोजेक्ट में इंस्टॉल करें। इसके बिना, `expect(...)` एक इंस्टॉल संकेत के साथ विफल हो जाता है।

```sh
npx wdio session exec -e "await expect($('h1')).toHaveText('Cart')"
```

जब सवाल यह हो कि स्क्रीन कैसी दिखती है, तब `visual check <tag>` का उपयोग करें। उस कमांड को `@wdio/visual-service` की आवश्यकता होती है:

```sh
npx wdio session visual check cart
```

`visual accept cart` उस टैग की नवीनतम actual इमेज को baseline के ऊपर कॉपी करता है। यह उन पुरानी इमेजों को कॉपी नहीं करता जो समान टैग प्रीफ़िक्स साझा करती हैं।

## इसके बजाय शॉर्टकट का उपयोग कब करें {#when-to-use-a-shortcut-instead}

एक इंटरैक्शन के लिए `click`, `fill`, `type`, `press` और `tap`, `exec` से छोटे हैं, और वे चलाई गई WebdriverIO लाइन को प्रिंट करते हैं। नवीनतम [snapshot](/docs/session/snapshots) के ref के साथ इन्हें प्राथमिकता दें। waits, assertions और ऐसी किसी भी चीज़ के लिए `exec` का उपयोग करें जिसमें एक से अधिक कमांड की आवश्यकता हो।

## अगले चरण {#next-steps}

- [टेस्ट एक्सपोर्ट करें](/docs/session/export) — `exec` सहित स्टेप्स को सेव करें
- [कमांड्स](/docs/session-commands) — `exec` और `visual` फ़्लैग्स