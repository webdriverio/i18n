---
id: setuptypes
title: அமைப்பு வகைகள்
description: "மூல protocol bindings முதல் standalone mode மற்றும் WDIO testrunner வரை WebdriverIO-வைப் பயன்படுத்தும் வழிகளை ஒப்பிட்டு, சரியான ஒன்றைத் தேர்ந்தெடுக்கவும்."
---

WebdriverIO-வைப் பல்வேறு நோக்கங்களுக்காகப் பயன்படுத்தலாம். இது WebDriver protocol API-ஐச் செயல்படுத்துகிறது மற்றும் ஒரு உலாவியைத் தானியங்கு முறையில் இயக்க முடியும். இந்த framework எந்தவொரு சூழலிலும், எந்த வகையான பணிக்கும் வேலை செய்யும்படி வடிவமைக்கப்பட்டுள்ளது. இது எந்த மூன்றாம் தரப்பு frameworks-ஐயும் சார்ந்திருக்கவில்லை, இயங்குவதற்கு Node.js மட்டுமே தேவை.

## Protocol Bindings {#protocol-bindings}

WebDriver protocol உடனான அடிப்படை தொடர்புகளுக்கு, WebdriverIO [`webdriver`](https://www.npmjs.com/package/webdriver) NPM package-ஐ அடிப்படையாகக் கொண்ட தனது சொந்த protocol bindings-ஐப் பயன்படுத்துகிறது:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/setup/webdriver.js#L5-L20
```

அனைத்து [protocol commands](api/webdriver)-உம் automation driver-இலிருந்து வரும் மூல response-ஐத் திருப்பி அளிக்கின்றன. இந்த package மிகவும் இலகுவானது, மேலும் protocol பயன்பாட்டுடனான தொடர்பை எளிதாக்க auto-waits போன்ற smart logic எதுவும் __இல்லை__.

Instance-க்குப் பயன்படுத்தப்படும் protocol commands, driver-இன் ஆரம்ப session response-ஐப் பொறுத்தது. எடுத்துக்காட்டாக, ஒரு mobile session தொடங்கப்பட்டதாக response குறிப்பிட்டால், package ஆனது Appium commands-ஐ instance prototype-க்குப் பயன்படுத்துகிறது.

`webdriver` package interface பற்றிய கூடுதல் தகவலுக்கு, [Modules API](/docs/api/modules)-ஐப் பார்க்கவும்.

[WebdriverIO DevTools](/docs/devtools) ஒரு automation protocol அல்ல. இது ஒரு run-ஐ நேரலையில் பார்ப்பதற்கும், பின்னர் traces-ஐ மீண்டும் இயக்கிப் பார்ப்பதற்குமான debugging UI ஆகும்.

## Standalone Mode {#standalone-mode}

WebDriver protocol உடனான தொடர்பை எளிதாக்க, `webdriverio` package ஆனது protocol-இன் மேல் பல்வேறு commands-ஐயும் (எ.கா. [`dragAndDrop`](api/element/dragAndDrop) command), [smart selectors](selectors) அல்லது [auto-waits](autowait) போன்ற முக்கிய கருத்துகளையும் செயல்படுத்துகிறது. மேலே உள்ள எடுத்துக்காட்டை இவ்வாறு எளிமைப்படுத்தலாம்:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/setup/standalone.js#L2-L19
```

Standalone mode-இல் WebdriverIO-வைப் பயன்படுத்துவது அனைத்து protocol commands-ஐயும் அணுக உங்களை அனுமதிக்கிறது, அதே நேரத்தில் உலாவியுடன் உயர் மட்டத் தொடர்பை வழங்கும் கூடுதல் commands-இன் ஒரு super set-ஐயும் வழங்குகிறது. புதிய automation library-ஐ உருவாக்க, இந்த automation கருவியை உங்கள் சொந்த (test) project-இல் ஒருங்கிணைக்க இது அனுமதிக்கிறது. பிரபலமான எடுத்துக்காட்டுகளில் [Oxygen](https://github.com/oxygenhq/oxygen) அல்லது [CodeceptJS](http://codecept.io) அடங்கும். இணையத்திலிருந்து உள்ளடக்கத்தை scrape செய்ய (அல்லது இயங்கும் உலாவி தேவைப்படும் வேறு எதற்கும்) நீங்கள் சாதாரண Node scripts-ஐயும் எழுதலாம்.

குறிப்பிட்ட options எதுவும் அமைக்கப்படவில்லை என்றால், உங்கள் capabilities-இல் உள்ள `browserName` property-க்குப் பொருந்தும் browser driver-ஐப் பதிவிறக்கி அமைக்க WebdriverIO எப்போதும் முயற்சிக்கும். Chrome மற்றும் Firefox விஷயத்தில், கணினியில் தொடர்புடைய உலாவியைக் கண்டறிய முடிகிறதா என்பதைப் பொறுத்து அவற்றையும் நிறுவக்கூடும்.

`webdriverio` package interfaces பற்றிய கூடுதல் தகவலுக்கு, [Modules API](/docs/api/modules)-ஐப் பார்க்கவும்.

## WDIO Testrunner {#the-wdio-testrunner}

இருப்பினும், WebdriverIO-வின் முக்கிய நோக்கம் பெரிய அளவிலான end-to-end testing ஆகும். எனவே, படிக்கவும் பராமரிக்கவும் எளிதான நம்பகமான test suite-ஐ உருவாக்க உதவும் ஒரு test runner-ஐ நாங்கள் செயல்படுத்தியுள்ளோம்.

சாதாரண automation libraries-உடன் பணிபுரியும்போது பொதுவாக ஏற்படும் பல சிக்கல்களை test runner கவனித்துக்கொள்கிறது. முதலாவதாக, இது உங்கள் test runs-ஐ ஒழுங்கமைத்து, test specs-ஐப் பிரிக்கிறது, இதனால் உங்கள் tests அதிகபட்ச concurrency-உடன் இயக்கப்படலாம். இது session management-ஐயும் கையாளுகிறது, மேலும் சிக்கல்களை debug செய்யவும் உங்கள் tests-இல் உள்ள பிழைகளைக் கண்டறியவும் உதவும் பல அம்சங்களை வழங்குகிறது.

மேலே உள்ள அதே எடுத்துக்காட்டு, ஒரு test spec ஆக எழுதப்பட்டு WDIO மூலம் இயக்கப்படுவது இதோ:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/e8b147e88e7a38351b0918b4f7efbd9ae292201d/setup/testrunner.js
```

Test runner என்பது Mocha, Jasmine அல்லது Cucumber போன்ற பிரபலமான test frameworks-இன் ஒரு abstraction ஆகும். WDIO test runner-ஐப் பயன்படுத்தி உங்கள் tests-ஐ இயக்க, கூடுதல் தகவலுக்கு [Getting Started](gettingstarted) பகுதியைப் பார்க்கவும்.

`@wdio/cli` testrunner package interface பற்றிய கூடுதல் தகவலுக்கு, [Modules API](/docs/api/modules)-ஐப் பார்க்கவும்.