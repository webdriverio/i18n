---
id: macos
title: MacOS
description: "Appium மற்றும் Mac2 driver-ஐப் பயன்படுத்தி WebdriverIO மூலம் native macOS பயன்பாடுகளைத் தானியக்கமாக்குங்கள், project setup wizard-இலிருந்து தொடங்கி."
---

WebdriverIO, [Appium](https://appium.io/) பயன்படுத்தி எந்தவொரு MacOS பயன்பாட்டையும் தானியக்கமாக்க முடியும். உங்களுக்குத் தேவையானது, உங்கள் கணினியில் நிறுவப்பட்ட [XCode](https://developer.apple.com/xcode/), dependency-ஆக நிறுவப்பட்ட Appium மற்றும் [Mac2 Driver](https://appium.github.io/appium-mac2-driver/), மற்றும் சரியாக அமைக்கப்பட்ட capabilities மட்டுமே.

## தொடங்குதல் {#getting-started}

புதிய WebdriverIO project-ஐத் தொடங்க, இதை இயக்கவும்:

```sh
npm create wdio@latest ./
```

ஒரு installation wizard இந்தச் செயல்முறையில் உங்களுக்கு வழிகாட்டும். நீங்கள் எந்த வகையான testing செய்ய விரும்புகிறீர்கள் என்று அது கேட்கும்போது _"Desktop Testing - of MacOS Applications"_ என்பதைத் தேர்ந்தெடுப்பதை உறுதிசெய்யவும். அதன் பிறகு, default மதிப்புகளையே வைத்திருக்கலாம் அல்லது உங்கள் விருப்பப்படி மாற்றலாம்.

Configuration wizard தேவையான அனைத்து Appium packages-ஐயும் நிறுவி, MacOS-இல் test செய்யத் தேவையான configuration உடன் ஒரு `wdio.conf.js` அல்லது `wdio.conf.ts` கோப்பை உருவாக்கும். சில test கோப்புகளைத் தானாக உருவாக்க நீங்கள் ஒப்புக்கொண்டிருந்தால், `npm run wdio` மூலம் உங்கள் முதல் test-ஐ இயக்கலாம்.

<CreateMacOSProjectAnimation />

அவ்வளவுதான் 🎉

## எடுத்துக்காட்டு {#example}

Calculator பயன்பாட்டைத் திறந்து, ஒரு கணக்கீட்டைச் செய்து, அதன் முடிவைச் சரிபார்க்கும் ஒரு எளிய test இப்படி இருக்கலாம்:

```js
describe('My Login application', () => {
    it('should set a text to a text view', async function () {
        await $('//XCUIElementTypeButton[@label="seven"]').click()
        await $('//XCUIElementTypeButton[@label="multiply"]').click()
        await $('//XCUIElementTypeButton[@label="six"]').click()
        await $('//XCUIElementTypeButton[@title="="]').click()
        await expect($('//XCUIElementTypeStaticText[@label="main display"]')).toHaveText('42')
    });
})
```

__குறிப்பு:__ `'appium:bundleId': 'com.apple.calculator'` என்பது capability option-ஆக வரையறுக்கப்பட்டிருந்ததால், session-இன் தொடக்கத்திலேயே calculator app தானாகத் திறக்கப்பட்டது. Session-இன் போது எப்போது வேண்டுமானாலும் நீங்கள் apps-க்கு இடையே மாறலாம்.

## மேலும் தகவல் {#more-information}

MacOS-இல் testing செய்வது தொடர்பான குறிப்பிட்ட விவரங்களுக்கு, [Appium Mac2 Driver](https://appium.github.io/appium-mac2-driver/) project-ஐப் பார்க்குமாறு பரிந்துரைக்கிறோம்.