---
id: browserstack
title: BrowserStack அணுகல்தன்மை சோதனை
description: "BrowserStack Automate-இல் இயங்கும் WebdriverIO சோதனைகளில் தானியங்கு அணுகல்தன்மை ஸ்கேன்களைச் சேர்த்து, கண்டறியப்பட்ட சிக்கல்களை BrowserStack அறிக்கைகளில் பார்வையிடுங்கள்."
---

# BrowserStack அணுகல்தன்மை சோதனை

[BrowserStack அணுகல்தன்மை சோதனையின் தானியங்கு சோதனைகள் அம்சத்தைப்](https://www.browserstack.com/docs/accessibility/automated-tests?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation) பயன்படுத்தி, உங்கள் WebdriverIO சோதனைத் தொகுப்புகளில் அணுகல்தன்மை சோதனைகளை எளிதாக ஒருங்கிணைக்கலாம்.

## BrowserStack அணுகல்தன்மை சோதனையில் தானியங்கு சோதனைகளின் நன்மைகள் {#advantages-of-automated-tests-in-browserstack-accessibility-testing}

BrowserStack அணுகல்தன்மை சோதனையில் தானியங்கு சோதனைகளைப் பயன்படுத்த, உங்கள் சோதனைகள் BrowserStack Automate-இல் இயங்க வேண்டும்.

தானியங்கு சோதனைகளின் நன்மைகள் பின்வருமாறு:

* ஏற்கனவே உள்ள உங்கள் தானியங்கு சோதனைத் தொகுப்பில் தடையின்றி ஒருங்கிணைகிறது.
* சோதனை நிகழ்வுகளில் எந்தக் குறியீட்டு மாற்றங்களும் தேவையில்லை.
* அணுகல்தன்மை சோதனைக்குக் கூடுதல் பராமரிப்பு எதுவும் தேவையில்லை.
* வரலாற்றுப் போக்குகளைப் புரிந்துகொண்டு, சோதனை நிகழ்வுகள் குறித்த நுண்ணறிவுகளைப் பெறலாம்.

## BrowserStack அணுகல்தன்மை சோதனையுடன் தொடங்குங்கள் {#get-started-with-browserstack-accessibility-testing}

உங்கள் WebdriverIO சோதனைத் தொகுப்புகளை BrowserStack-இன் அணுகல்தன்மை சோதனையுடன் ஒருங்கிணைக்க இந்தப் படிகளைப் பின்பற்றவும்:

1. `@wdio/browserstack-service` npm தொகுப்பை நிறுவவும்.

```bash npm2yarn
npm install --save-dev @wdio/browserstack-service
```

2. `wdio.conf.js` கட்டமைப்புக் கோப்பைப் புதுப்பிக்கவும்.

```javascript
exports.config = {
    //...
    user: '<browserstack_username>' || process.env.BROWSERSTACK_USERNAME,
    key: '<browserstack_access_key>' || process.env.BROWSERSTACK_ACCESS_KEY,
    commonCapabilities: {
      'bstack:options': {
        projectName: "Your static project name goes here",
        buildName: "Your static build/job name goes here"
      }
    },
    services: [
      ['browserstack', {
        accessibility: true,
        // விருப்பத்தேர்வு கட்டமைப்பு விருப்பங்கள்
        accessibilityOptions: {
          'wcagVersion': 'wcag21a',
          'includeIssueType': {
            'bestPractice': false,
            'needsReview': true
          },
          'includeTagsInTestingScope': ['Specify tags of test cases to be included'],
          'excludeTagsInTestingScope': ['Specify tags of test cases to be excluded']
        },
      }]
    ],
    //...
  };
```

விரிவான வழிமுறைகளை [இங்கே](https://www.browserstack.com/docs/accessibility/automated-tests/get-started/webdriverio?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation) காணலாம்.