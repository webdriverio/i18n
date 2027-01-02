---
id: ocr-testing
title: OCR சோதனை
description: "வழக்கமான selectors போதுமானதாக இல்லாதபோது, OCR service மூலம் web மற்றும் mobile apps-இல் உள்ள elements-ஐ அவற்றின் காணக்கூடிய உரையின் அடிப்படையில் கண்டறிந்து அவற்றுடன் தொடர்புகொள்ளுங்கள்."
---

தனித்துவமான அடையாளங்காட்டிகள் இல்லாத elements-ஐக் கையாளும்போது, mobile native apps மற்றும் desktop sites-இல் தானியங்கு சோதனை செய்வது குறிப்பாகச் சவாலானதாக இருக்கலாம். நிலையான [WebdriverIO selectors](https://webdriver.io/docs/selectors) எப்போதும் உங்களுக்கு உதவாமல் போகலாம். இங்குதான் `@wdio/ocr-service` உதவுகிறது. இது ஒரு சக்திவாய்ந்த service. இது OCR ([Optical Character Recognition](https://en.wikipedia.org/wiki/Optical_character_recognition))-ஐப் பயன்படுத்தி, திரையில் உள்ள elements-ஐ அவற்றின் **காணக்கூடிய உரையின்** அடிப்படையில் தேடவும், அவற்றுக்காகக் காத்திருக்கவும், அவற்றுடன் தொடர்புகொள்ளவும் உதவுகிறது.

பின்வரும் custom commands வழங்கப்பட்டு `browser/driver` object-இல் சேர்க்கப்படும். இதனால் உங்கள் வேலையைச் செய்வதற்குத் தேவையான சரியான கருவிகள் உங்களுக்குக் கிடைக்கும்.

-   [`await browser.ocrGetText`](./ocr-get-text.md)
-   [`await browser.ocrGetElementPositionByText`](./ocr-get-element-position-by-text.md)
-   [`await browser.ocrWaitForTextDisplayed`](./ocr-wait-for-text-displayed.md)
-   [`await browser.ocrClickOnText`](./ocr-click-on-text.md)
-   [`await browser.ocrSetValue`](./ocr-set-value.md)

### இது எவ்வாறு செயல்படுகிறது {#how-does-it-work}

இந்த service பின்வருவனவற்றைச் செய்யும்:

1. உங்கள் திரை/சாதனத்தின் screenshot ஒன்றை உருவாக்கும். (தேவைப்பட்டால், ஒரு குறிப்பிட்ட பகுதியைத் துல்லியமாகக் குறிப்பிட haystack ஒன்றை வழங்கலாம். அது ஒரு element ஆகவோ அல்லது rectangle object ஆகவோ இருக்கலாம். ஒவ்வொரு command-க்குமான ஆவணங்களைப் பார்க்கவும்.)
1. screenshot-ஐ அதிக contrast கொண்ட கருப்பு/வெள்ளை screenshot ஆக மாற்றி, OCR-க்கு ஏற்றவாறு முடிவை மேம்படுத்தும். (படத்தின் பின்னணியில் உள்ள இரைச்சலை (noise) பெருமளவில் தவிர்க்க அதிக contrast தேவைப்படுகிறது. இதை ஒவ்வொரு command-க்கும் தனிப்பயனாக்கலாம்.)
1. [Tesseract.js](https://github.com/naptha/tesseract.js)/[Tesseract](https://github.com/tesseract-ocr/tesseract)-இன் [Optical Character Recognition](https://en.wikipedia.org/wiki/Optical_character_recognition)-ஐப் பயன்படுத்தி திரையிலிருந்து அனைத்து உரையையும் பெற்று, கண்டறியப்பட்ட அனைத்து உரையையும் ஒரு படத்தில் முன்னிலைப்படுத்தும். இது பல மொழிகளை ஆதரிக்கும். அவற்றை [இங்கே](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions.html) காணலாம்.
1. கொடுக்கப்பட்ட pattern-க்குத் துல்லியமாக அல்லாமல் _தோராயமாகச் சமமான_ strings-ஐக் கண்டறிய [Fuse.js](https://fusejs.io/)-இன் Fuzzy Logic-ஐப் பயன்படுத்தும். எடுத்துக்காட்டாக, `Username` என்ற தேடல் மதிப்பு `Usename` என்ற உரையையும் கண்டறியும், அதேபோல் அதற்கு நேர்மாறாகவும் செயல்படும்.
1. உங்கள் படங்களைச் சரிபார்க்கவும், உங்கள் terminal வழியாக உரையைப் பெறவும் ஒரு cli wizard-ஐ (`npx ocr-service`) வழங்கும்.

படிகள் 1, 2 மற்றும் 3-க்கான ஒரு எடுத்துக்காட்டை இந்தப் படத்தில் காணலாம்:

![Process steps](/img/ocr/processing-steps.jpg)

இது **பூஜ்ஜிய** system dependencies உடன் செயல்படுகிறது (WebdriverIO பயன்படுத்துவதைத் தவிர). ஆனால் தேவைப்பட்டால், [Tesseract](https://tesseract-ocr.github.io/tessdoc/)-இன் local installation உடனும் இது செயல்படும். இது execution நேரத்தைப் பெருமளவில் குறைக்கும்! (உங்கள் சோதனைகளை எவ்வாறு வேகப்படுத்துவது என்பதை அறிய [Test Execution Optimization](#test-execution-optimization) பகுதியையும் பார்க்கவும்.)

ஆர்வமாக உள்ளீர்களா? [Getting Started](./getting-started) வழிகாட்டியைப் பின்பற்றி இன்றே இதைப் பயன்படுத்தத் தொடங்குங்கள்.

:::caution முக்கியம்
Tesseract-இலிருந்து நல்ல தரமான output கிடைக்காமல் போவதற்குப் பல காரணங்கள் இருக்கலாம். உங்கள் app மற்றும் இந்த module தொடர்பான மிகப்பெரிய காரணங்களில் ஒன்று, கண்டறியப்பட வேண்டிய உரைக்கும் பின்னணிக்கும் இடையே சரியான வண்ண வேறுபாடு இல்லாதது. எடுத்துக்காட்டாக, இருண்ட பின்னணியில் உள்ள வெள்ளை உரையை _எளிதாகக்_ கண்டறியலாம். ஆனால் வெள்ளைப் பின்னணியில் உள்ள வெளிர் உரையையோ, இருண்ட பின்னணியில் உள்ள இருண்ட உரையையோ கண்டறிவது மிகவும் கடினம்.

Tesseract வழங்கும் கூடுதல் தகவல்களுக்கு [இந்தப் பக்கத்தையும்](https://tesseract-ocr.github.io/tessdoc/ImproveQuality) பார்க்கவும்.

மேலும் [FAQ](./ocr-faq)-ஐப் படிக்க மறக்காதீர்கள்.
:::