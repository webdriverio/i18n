---
id: integrate-with-percy
title: வலை பயன்பாட்டிற்கு
description: "காட்சி சோதனைக்காக வலை பயன்பாடுகளுக்கான WebdriverIO சோதனைகளை BrowserStack Percy உடன் ஒருங்கிணைக்கவும்: ப்ராஜெக்ட் உருவாக்குவது முதல் பில்டுகளை இயக்குவது வரை."
---

## உங்கள் WebdriverIO சோதனைகளை Percy உடன் ஒருங்கிணைக்கவும் {#integrate-your-webdriverio-tests-with-percy}

ஒருங்கிணைப்பதற்கு முன், நீங்கள் [WebdriverIO-க்கான Percy-இன் மாதிரி பில்ட் பயிற்சியை](https://www.browserstack.com/docs/percy/sample-build/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation) ஆராயலாம்.
உங்கள் WebdriverIO தானியங்கு சோதனைகளை BrowserStack Percy உடன் ஒருங்கிணைக்கவும். ஒருங்கிணைப்பு படிகளின் கண்ணோட்டம் இதோ:

### படி 1: ஒரு Percy ப்ராஜெக்டை உருவாக்கவும் {#step-1-create-a-percy-project}
Percy-இல் [உள்நுழையவும்](https://percy.io/signup/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation). Percy-இல், Web வகையிலான ஒரு ப்ராஜெக்டை உருவாக்கி, அதற்குப் பெயரிடவும். ப்ராஜெக்ட் உருவாக்கப்பட்ட பிறகு, Percy ஒரு டோக்கனை உருவாக்குகிறது. அதைக் குறித்து வைத்துக்கொள்ளவும். அடுத்த படியில் உங்கள் சூழல் மாறியை அமைக்க அதைப் பயன்படுத்த வேண்டும்.

ப்ராஜெக்டை உருவாக்குவது பற்றிய விவரங்களுக்கு, [Percy ப்ராஜெக்டை உருவாக்குதல்](https://www.browserstack.com/docs/percy/get-started/create-project/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation) என்பதைப் பார்க்கவும்.

### படி 2: ப்ராஜெக்ட் டோக்கனை சூழல் மாறியாக அமைக்கவும் {#step-2-set-the-project-token-as-an-environment-variable}

PERCY_TOKEN-ஐ சூழல் மாறியாக அமைக்க, கொடுக்கப்பட்ட கட்டளையை இயக்கவும்:

```sh
export PERCY_TOKEN="<your token here>"   // macOS அல்லது Linux
$Env:PERCY_TOKEN="<your token here>"   // Windows PowerShell
set PERCY_TOKEN="<your token here>"    // Windows CMD
```

### படி 3: Percy சார்புகளை நிறுவவும் {#step-3-install-percy-dependencies}

உங்கள் சோதனைத் தொகுப்பிற்கான ஒருங்கிணைப்புச் சூழலை நிறுவத் தேவையான கூறுகளை நிறுவவும்.

சார்புகளை நிறுவ, பின்வரும் கட்டளையை இயக்கவும்:

```sh
npm install --save-dev @percy/cli @percy/webdriverio
```

### படி 4: உங்கள் சோதனை ஸ்கிரிப்டைப் புதுப்பிக்கவும் {#step-4-update-your-test-script}

ஸ்கிரீன்ஷாட்களை எடுக்கத் தேவையான மெத்தட் மற்றும் பண்புகளைப் பயன்படுத்த Percy லைப்ரரியை இம்போர்ட் செய்யவும்.
பின்வரும் எடுத்துக்காட்டு percySnapshot() செயல்பாட்டை async பயன்முறையில் பயன்படுத்துகிறது:

```sh
import percySnapshot from '@percy/webdriverio';
describe('webdriver.io page', () => {
  it('should have the right title', async () => {
    await browser.url('https://webdriver.io');
    await expect(browser).toHaveTitle('WebdriverIO · Next-gen browser and mobile automation test framework for Node.js');
    await percySnapshot('webdriver.io page');
  });
});
```

WebdriverIO-ஐ [standalone பயன்முறையில்](https://webdriver.io/docs/setuptypes.html/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation) பயன்படுத்தும்போது, `percySnapshot` செயல்பாட்டிற்கு browser ஆப்ஜெக்டை முதல் ஆர்க்யுமென்டாக வழங்கவும்:

```sh
import { remote } from 'webdriverio'

import percySnapshot from '@percy/webdriverio';

const browser = await remote({
  logLevel: 'trace',
  capabilities: {
    browserName: 'chrome'
  }
});

await browser.url('https://duckduckgo.com');
const inputElem = await browser.$('#search_form_input_homepage');
await inputElem.setValue('WebdriverIO');
const submitBtn = await browser.$('#search_button_homepage');
await submitBtn.click();
// standalone பயன்முறையில் browser ஆப்ஜெக்ட் அவசியம்
percySnapshot(browser, 'WebdriverIO at DuckDuckGo');
await browser.deleteSession();
```
ஸ்னாப்ஷாட் மெத்தட் ஆர்க்யுமென்டுகள்:

```sh
percySnapshot(name[, options])
```
### Standalone பயன்முறை {#standalone-mode}

```sh
percySnapshot(browser, name[, options])
```

- browser (அவசியம்) - WebdriverIO browser ஆப்ஜெக்ட்
- name (அவசியம்) - ஸ்னாப்ஷாட் பெயர்; ஒவ்வொரு ஸ்னாப்ஷாட்டிற்கும் தனித்துவமாக இருக்க வேண்டும்
- options - ஒவ்வொரு ஸ்னாப்ஷாட்டிற்குமான கட்டமைப்பு விருப்பங்களைப் பார்க்கவும்

மேலும் அறிய, [Percy ஸ்னாப்ஷாட்](https://www.browserstack.com/docs/percy/take-percy-snapshots/overview/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation) என்பதைப் பார்க்கவும்.

### படி 5: Percy-ஐ இயக்கவும் {#step-5-run-percy}
கீழே காட்டப்பட்டுள்ளபடி `percy exec` கட்டளையைப் பயன்படுத்தி உங்கள் சோதனைகளை இயக்கவும்:

நீங்கள் `percy:exec` கட்டளையைப் பயன்படுத்த முடியவில்லை என்றால் அல்லது IDE இயக்க விருப்பங்களைப் பயன்படுத்தி உங்கள் சோதனைகளை இயக்க விரும்பினால், `percy:exec:start` மற்றும் `percy:exec:stop` கட்டளைகளைப் பயன்படுத்தலாம். மேலும் அறிய, [Percy-ஐ இயக்குதல்](https://www.browserstack.com/docs/percy/integrate/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation) பக்கத்தைப் பார்வையிடவும்.

```sh
percy exec -- wdio wdio.conf.js
```

```sh
[percy] Percy has started!
[percy] Created build #1: https://percy.io/[your-project]
[percy] Running "wdio wdio.conf.js"
...
[...] webdriver.io page
[percy] Snapshot taken "webdriver.io page"
[...]    ✓ should have the right title
...
[percy] Stopping percy...
[percy] Finalized build #1: https://percy.io/[your-project]
[percy] Done!

```

## மேலும் விவரங்களுக்கு பின்வரும் பக்கங்களைப் பார்வையிடவும்: {#visit-the-following-pages-for-more-details}
- [உங்கள் WebdriverIO சோதனைகளை Percy உடன் ஒருங்கிணைக்கவும்](https://www.browserstack.com/docs/percy/integrate/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)
- [சூழல் மாறி பக்கம்](https://www.browserstack.com/docs/percy/get-started/set-env-var/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)
- நீங்கள் BrowserStack Automate-ஐப் பயன்படுத்துகிறீர்கள் என்றால், [BrowserStack SDK-ஐப் பயன்படுத்தி ஒருங்கிணைக்கவும்](https://www.browserstack.com/docs/percy/integrate-bstack-sdk/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation).


| வளம்                                                                                                                                                                | விளக்கம்                          |
|---------------------------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------|
| [அதிகாரப்பூர்வ ஆவணங்கள்](https://www.browserstack.com/docs/percy/integrate/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)             | Percy-இன் WebdriverIO ஆவணங்கள் |
| [மாதிரி பில்ட் - பயிற்சி](https://www.browserstack.com/docs/percy/sample-build/webdriverio/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation) | Percy-இன் WebdriverIO பயிற்சி      |
| [அதிகாரப்பூர்வ வீடியோ](https://youtu.be/1Sr_h9_3MI0/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)                                              | Percy உடன் காட்சி சோதனை         |
| [வலைப்பதிவு](https://www.browserstack.com/blog/introducing-visual-reviews-2-0/?utm_source=webdriverio&utm_medium=partnered&utm_campaign=documentation)                    | Visual Reviews 2.0 அறிமுகம்    |