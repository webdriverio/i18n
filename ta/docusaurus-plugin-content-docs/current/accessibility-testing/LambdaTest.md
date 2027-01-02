---
id: testmuai
title: TestMu AI (முன்னர் LambdaTest) அணுகல்தன்மை சோதனை
description: "உங்கள் WebdriverIO சோதனைத் தொகுப்பில் TestMu AI (முன்னர் LambdaTest) அணுகல்தன்மை சோதனையை இயக்கி, ஸ்கேன் விருப்பங்களை உள்ளமைத்து, அணுகல்தன்மை அறிக்கைகளைப் பாருங்கள்."
---

# TestMu AI அணுகல்தன்மை சோதனை

[TestMu AI அணுகல்தன்மை சோதனை](https://www.testmuai.com/support/docs/accessibility-automation-settings/) மூலம் உங்கள் WebdriverIO சோதனைத் தொகுப்புகளில் அணுகல்தன்மை சோதனைகளை எளிதாக ஒருங்கிணைக்கலாம்.

## TestMu AI அணுகல்தன்மை சோதனையின் நன்மைகள் {#advantages-of-testmu-ai-accessibility-testing}

TestMu AI அணுகல்தன்மை சோதனை உங்கள் வலைப் பயன்பாடுகளில் உள்ள அணுகல்தன்மை சிக்கல்களைக் கண்டறிந்து சரிசெய்ய உதவுகிறது. முக்கிய நன்மைகள் பின்வருமாறு:

* உங்கள் தற்போதைய WebdriverIO சோதனை தானியங்கியாக்கத்துடன் தடையின்றி ஒருங்கிணைகிறது.
* சோதனை இயக்கத்தின்போது தானியங்கி அணுகல்தன்மை ஸ்கேனிங்.
* விரிவான WCAG இணக்க அறிக்கையிடல்.
* சரிசெய்தல் வழிகாட்டுதலுடன் விரிவான சிக்கல் கண்காணிப்பு.
* பல WCAG தரநிலைகளுக்கான ஆதரவு (WCAG 2.0, WCAG 2.1, WCAG 2.2).
* TestMu AI டாஷ்போர்டில் நிகழ்நேர அணுகல்தன்மை நுண்ணறிவுகள்.

## TestMu AI அணுகல்தன்மை சோதனையுடன் தொடங்குங்கள் {#get-started-with-testmu-ai-accessibility-testing}

உங்கள் WebdriverIO சோதனைத் தொகுப்புகளை TestMu AI-இன் அணுகல்தன்மை சோதனையுடன் ஒருங்கிணைக்க இந்தப் படிகளைப் பின்பற்றவும்:

1. TestMu AI WebdriverIO service தொகுப்பை நிறுவவும்.

```bash npm2yarn
npm install --save-dev @lambdatest/wdio-lambdatest-service
```

2. உங்கள் `wdio.conf.js` உள்ளமைவுக் கோப்பைப் புதுப்பிக்கவும்.

```javascript
exports.config = {
    //...
    user: process.env.LT_USERNAME || '<lambdatest_username>',
    key: process.env.LT_ACCESS_KEY || '<lambdatest_access_key>',

    capabilities: [{
        browserName: 'chrome',
        'LT:Options': {
            platform: 'Windows 10',
            version: 'latest',
            accessibility: true, // அணுகல்தன்மை சோதனையை இயக்கவும்
            accessibilityOptions: {
                wcagVersion: 'wcag21a', // WCAG பதிப்பு (wcag20, wcag21a, wcag21aa, wcag22aa)
                bestPractice: false,
                needsReview: true
            }
        }
    }],

    services: [
        ['lambdatest', {
            tunnel: false
        }]
    ],
    //...
};
```

3. வழக்கம்போல் உங்கள் சோதனைகளை இயக்கவும். சோதனை இயக்கத்தின்போது TestMu AI அணுகல்தன்மை சிக்கல்களைத் தானாகவே ஸ்கேன் செய்யும்.

```bash
npx wdio run wdio.conf.js
```

## உள்ளமைவு விருப்பங்கள் {#configuration-options}

`accessibilityOptions` object பின்வரும் அளவுருக்களை ஆதரிக்கிறது:

* **wcagVersion**: சோதிக்க வேண்டிய WCAG தரநிலைப் பதிப்பைக் குறிப்பிடவும்
  - `wcag20` - WCAG 2.0 Level A
  - `wcag21a` - WCAG 2.1 Level A
  - `wcag21aa` - WCAG 2.1 Level AA (இயல்புநிலை)
  - `wcag22aa` - WCAG 2.2 Level AA

* **bestPractice**: சிறந்த நடைமுறைப் பரிந்துரைகளைச் சேர்க்கவும் (இயல்புநிலை: `false`)

* **needsReview**: கைமுறை மதிப்பாய்வு தேவைப்படும் சிக்கல்களைச் சேர்க்கவும் (இயல்புநிலை: `true`)

## அணுகல்தன்மை அறிக்கைகளைப் பார்த்தல் {#viewing-accessibility-reports}

உங்கள் சோதனைகள் முடிந்த பிறகு, [TestMu AI டாஷ்போர்டில்](https://automation.lambdatest.com/) விரிவான அணுகல்தன்மை அறிக்கைகளைப் பார்க்கலாம்:

1. உங்கள் சோதனை இயக்கத்திற்குச் செல்லவும்
2. "Accessibility" தாவலைக் கிளிக் செய்யவும்
3. கண்டறியப்பட்ட சிக்கல்களை அவற்றின் தீவிர நிலைகளுடன் மதிப்பாய்வு செய்யவும்
4. ஒவ்வொரு சிக்கலுக்கும் சரிசெய்தல் வழிகாட்டுதலைப் பெறவும்

மேலும் விரிவான தகவலுக்கு, [TestMu AI அணுகல்தன்மை தானியங்கியாக்க ஆவணங்களைப்](https://www.testmuai.com/support/docs/accessibility-automation-settings/) பார்வையிடவும்.