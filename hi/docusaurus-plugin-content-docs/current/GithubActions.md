---
id: githubactions
title: Github Actions
description: "अपनी रिपॉजिटरी में एक वर्कफ़्लो फ़ाइल जोड़कर GitHub Actions पर अपने WebdriverIO टेस्ट चलाएँ।"
---

यदि आपकी रिपॉजिटरी Github पर होस्ट की गई है, तो आप Github के इंफ्रास्ट्रक्चर पर अपने टेस्ट चलाने के लिए [Github Actions](https://docs.github.com/en/actions) का उपयोग कर सकते हैं।

1. हर बार जब आप बदलाव पुश करते हैं
2. हर पुल रिक्वेस्ट बनाए जाने पर
3. निर्धारित समय पर
4. मैन्युअल ट्रिगर द्वारा

अपनी रिपॉजिटरी के रूट में, एक `.github/workflows` डायरेक्टरी बनाएँ। एक Yaml फ़ाइल जोड़ें, उदाहरण के लिए `.github/workflows/ci.yaml`। उसमें आप कॉन्फ़िगर करेंगे कि आपके टेस्ट कैसे चलाए जाएँ।

संदर्भ कार्यान्वयन के लिए [jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml) और [नमूना टेस्ट रन](https://github.com/webdriverio/jasmine-boilerplate/actions?query=workflow%3ACI) देखें।

```yaml reference
https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml
```

वर्कफ़्लो फ़ाइलें बनाने के बारे में अधिक जानकारी के लिए [Github Docs](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/manually-running-a-workflow?tool=cli) देखें।

## Windows रनर पर Firefox {#firefox-on-windows-runners}

डिफ़ॉल्ट रूप से, Geckodriver प्रत्येक अस्थायी Firefox प्रोफ़ाइल को `%TEMP%` में, `C:` सिस्टम डिस्क पर बनाता है। GitHub-होस्टेड Windows रनर पर, एक ही समय में शुरू होने वाले कई Firefox सेशन `C:` की डिस्क क्यू को भर देते हैं। इसके बाद चल रहे Firefox सेशन 5 से 20 सेकंड तक जवाब देना बंद कर देते हैं, और टेस्ट टाइम आउट हो जाते हैं।

जब WebdriverIO GitHub Actions में Windows पर Geckodriver शुरू करता है (`RUNNER_TEMP` सेट होता है), तो यह Firefox प्रोफ़ाइल `RUNNER_TEMP` में बनाता है, जो GitHub-होस्टेड रनर पर `D:` पर होता है। Geckodriver अभी भी सेशन समाप्त होने पर प्रत्येक प्रोफ़ाइल को हटा देता है। आपके द्वारा सेट किया गया `profileRoot` हमेशा प्राथमिकता पाता है। प्रोफ़ाइल को `%TEMP%` में रखने के लिए:

```ts title="wdio.conf.ts"
import os from 'node:os'

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'firefox',
        'wdio:geckodriverOptions': { profileRoot: os.tmpdir() }
    }]
}
```

`windows-latest` (Windows Server 2025, 2 कोर, 4 लॉजिकल प्रोसेसर) पर मापा गया, एक ही समय में अधिकतम 4 Chrome और Firefox सेशन के साथ, प्रत्येक में 10 जॉब:

| प्रोफ़ाइल का स्थान | 5 s या अधिक के Firefox स्टॉल | सेशन शुरुआत (`POST /session`), माध्यिका / अधिकतम |
|---|---|---|
| `C:` पर `%TEMP%` | 14, 10 में से 7 जॉब में | 7.3 s / 36.0 s |
| `D:` पर `RUNNER_TEMP` | 0 | 2.3 s / 13.0 s |

अन्य CI सिस्टम `RUNNER_TEMP` सेट नहीं करते, इसलिए प्रोफ़ाइल `%TEMP%` में ही रहती हैं। यदि आपको वहाँ भी यही स्टॉल दिखाई देते हैं, तो `profileRoot` को किसी ऐसी डिस्क के फ़ोल्डर पर सेट करें जो सिस्टम डिस्क नहीं है:

| CI सिस्टम | WebdriverIO में डिफ़ॉल्ट | CI का अस्थायी फ़ोल्डर |
|---|---|---|
| GitHub Actions, GitHub-होस्टेड | `RUNNER_TEMP` (`D:`) में प्रोफ़ाइल | `RUNNER_TEMP` |
| GitHub Actions, सेल्फ़-होस्टेड | `RUNNER_TEMP` में प्रोफ़ाइल (जाँचें कि यह सिस्टम डिस्क पर नहीं है) | `RUNNER_TEMP` |
| Azure Pipelines | `%TEMP%` (मापा नहीं गया) | `AGENT_TEMPDIRECTORY` |
| Jenkins | `%TEMP%` | `WORKSPACE_TMP` |
| अन्य CI सिस्टम | `%TEMP%` | — |