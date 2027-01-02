---
id: record
title: சோதனைகளைப் பதிவுசெய்தல்
description: "Chrome DevTools Recorder மூலம் பயனர் செயல்பாடுகளைப் பதிவுசெய்து, அவற்றை WebdriverIO சோதனைகளாக ஏற்றுமதி செய்யுங்கள்."
---

Chrome DevTools-இல் _Recorder_ பேனல் உள்ளது. இது பயனர்கள் Chrome-இல் தானியங்கு படிகளைப் பதிவுசெய்து மீண்டும் இயக்க அனுமதிக்கிறது. இந்தப் படிகளை [ஒரு நீட்டிப்பின் மூலம் WebdriverIO சோதனைகளாக ஏற்றுமதி செய்யலாம்](https://chrome.google.com/webstore/detail/webdriverio-chrome-record/pllimkccefnbmghgcikpjkmmcadeddfn?hl=en). இதனால் சோதனைகளை எழுதுவது மிகவும் எளிதாகிறது.

## Chrome DevTools Recorder என்றால் என்ன {#what-is-chrome-devtools-recorder}

[Chrome DevTools Recorder](https://developer.chrome.com/docs/devtools/recorder/) என்பது சோதனைச் செயல்களை நேரடியாக உலாவியில் பதிவுசெய்து மீண்டும் இயக்க அனுமதிக்கும் ஒரு கருவியாகும். இது அவற்றை JSON ஆக ஏற்றுமதி செய்யவும் (அல்லது e2e சோதனையாக ஏற்றுமதி செய்யவும்), சோதனையின் செயல்திறனை அளவிடவும் உதவுகிறது.

இந்தக் கருவி பயன்படுத்த எளிமையானது. இது உலாவியிலேயே இணைக்கப்பட்டுள்ளதால், வேறு சூழலுக்கு மாற வேண்டிய அவசியமோ அல்லது மூன்றாம் தரப்புக் கருவிகளைக் கையாள வேண்டிய அவசியமோ இல்லை.

## Chrome DevTools Recorder மூலம் ஒரு சோதனையைப் பதிவுசெய்வது எப்படி {#how-to-record-a-test-with-chrome-devtools-recorder}

உங்களிடம் சமீபத்திய Chrome இருந்தால், Recorder ஏற்கனவே நிறுவப்பட்டுப் பயன்பாட்டுக்குத் தயாராக இருக்கும். ஏதேனும் ஒரு இணையதளத்தைத் திறந்து, Right-Click செய்து _"Inspect"_ என்பதைத் தேர்ந்தெடுக்கவும். DevTools-க்குள் `CMD/Control` + `Shift` + `p` ஐ அழுத்தி _"Show Recorder"_ என உள்ளிடுவதன் மூலம் Recorder-ஐத் திறக்கலாம்.

![Chrome DevTools Recorder](/img/recorder/recorder.png)

ஒரு பயனர் பயணத்தைப் பதிவுசெய்யத் தொடங்க, _"Start new recording"_ என்பதைக் கிளிக் செய்து, உங்கள் சோதனைக்கு ஒரு பெயர் கொடுத்து, பின்னர் உலாவியைப் பயன்படுத்தி உங்கள் சோதனையைப் பதிவுசெய்யுங்கள்:

![Chrome DevTools Recorder](/img/recorder/demo.gif)

அடுத்த படியாக, பதிவு வெற்றிகரமாக நடந்ததா, நீங்கள் விரும்பியதைச் செய்கிறதா என்பதைச் சரிபார்க்க _"Replay"_ என்பதைக் கிளிக் செய்யுங்கள். எல்லாம் சரியாக இருந்தால், [export](https://developer.chrome.com/docs/devtools/recorder/reference/#recorder-extension) ஐகானைக் கிளிக் செய்து _"Export as a WebdriverIO Test Script"_ என்பதைத் தேர்ந்தெடுக்கவும்:

[WebdriverIO Chrome Recorder](https://chrome.google.com/webstore/detail/webdriverio-chrome-record/pllimkccefnbmghgcikpjkmmcadeddfn) நீட்டிப்பை நிறுவினால் மட்டுமே _"Export as a WebdriverIO Test Script"_ விருப்பம் கிடைக்கும்.


![Chrome DevTools Recorder](/img/recorder/export.gif)

அவ்வளவுதான்!

## பதிவை ஏற்றுமதி செய்தல் {#export-recording}

நீங்கள் செயல்பாட்டை WebdriverIO சோதனை ஸ்கிரிப்டாக ஏற்றுமதி செய்திருந்தால், உங்கள் சோதனைத் தொகுப்பில் நகலெடுத்து ஒட்டக்கூடிய ஒரு ஸ்கிரிப்ட் பதிவிறக்கம் செய்யப்படும். எடுத்துக்காட்டாக, மேலே உள்ள பதிவு பின்வருமாறு இருக்கும்:

```ts
describe("My WebdriverIO Test", function () {
  it("tests My WebdriverIO Test", function () {
    await browser.setWindowSize(1026, 688)
    await browser.url("https://webdriver.io/")
    await browser.$("#__docusaurus > div.main-wrapper > header > div").click()
    await browser.$("#__docusaurus > nav > div.navbar__inner > div:nth-child(1) > a:nth-child(3)").click()rec
    await browser.$("#__docusaurus > div.main-wrapper.docs-wrapper.docs-doc-page > div > aside > div > nav > ul > li:nth-child(4) > div > a").click()
    await browser.$("#__docusaurus > div.main-wrapper.docs-wrapper.docs-doc-page > div > aside > div > nav > ul > li:nth-child(4) > ul > li:nth-child(2) > a").click()
    await browser.$("#__docusaurus > nav > div.navbar__inner > div.navbar__items.navbar__items--right > div.searchBox_qEbK > button > span.DocSearch-Button-Container > span").click()
    await browser.$("#docsearch-input").setValue("click")
    await browser.$("#docsearch-item-0 > a > div > div.DocSearch-Hit-content-wrapper > span").click()
  });
});
```

சில லொகேட்டர்களை மீண்டும் சரிபார்த்து, தேவைப்பட்டால் அவற்றை மேலும் உறுதியான [selector வகைகளைக்](/docs/selectors) கொண்டு மாற்றுவதை உறுதிசெய்யுங்கள். நீங்கள் செயல்பாட்டை JSON கோப்பாக ஏற்றுமதி செய்து, [`@wdio/chrome-recorder`](https://github.com/webdriverio/chrome-recorder) தொகுப்பைப் பயன்படுத்தி அதை உண்மையான சோதனை ஸ்கிரிப்டாக மாற்றவும் முடியும்.

## அடுத்த படிகள் {#next-steps}

உங்கள் பயன்பாடுகளுக்கான சோதனைகளை எளிதாக உருவாக்க இந்தச் செயல்முறையைப் பயன்படுத்தலாம். Chrome DevTools Recorder-இல் பல கூடுதல் அம்சங்கள் உள்ளன, எ.கா.:

- [மெதுவான நெட்வொர்க்கை உருவகப்படுத்துதல்](https://developer.chrome.com/docs/devtools/recorder/#simulate-slow-network) அல்லது
- [உங்கள் சோதனைகளின் செயல்திறனை அளவிடுதல்](https://developer.chrome.com/docs/devtools/recorder/#measure)

அவர்களின் [ஆவணங்களைப்](https://developer.chrome.com/docs/devtools/recorder) பார்க்க மறக்காதீர்கள்.