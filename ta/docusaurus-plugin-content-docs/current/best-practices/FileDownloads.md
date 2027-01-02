---
id: file-download
title: கோப்பு பதிவிறக்கம்
description: "Chrome, Firefox மற்றும் Edge-க்கான பதிவிறக்க கோப்பகங்களை உள்ளமைத்தல், பதிவிறக்கங்கள் முடியும் வரை காத்திருத்தல் மற்றும் உலாவிகள் முழுவதும் பதிவிறக்கப்பட்ட கோப்புகளைச் சரிபார்த்தல்."
---

வலை சோதனையில் கோப்பு பதிவிறக்கங்களைத் தானியக்கமாக்கும்போது, நம்பகமான சோதனை இயக்கத்தை உறுதிசெய்ய, வெவ்வேறு உலாவிகளில் அவற்றை ஒரே சீராகக் கையாள்வது அவசியம்.

இங்கே, கோப்பு பதிவிறக்கங்களுக்கான சிறந்த நடைமுறைகளை வழங்குகிறோம், மேலும் **Google Chrome**, **Mozilla Firefox** மற்றும் **Microsoft Edge** ஆகியவற்றுக்கான பதிவிறக்க கோப்பகங்களை எவ்வாறு உள்ளமைப்பது என்பதைக் காட்டுகிறோம்.

## பதிவிறக்க பாதைகள் {#download-paths}

சோதனை ஸ்கிரிப்ட்களில் பதிவிறக்க பாதைகளை **நிலையாகக் குறியிடுவது (hardcoding)** பராமரிப்பு சிக்கல்களுக்கும் பெயர்வுத்திறன் (portability) சிக்கல்களுக்கும் வழிவகுக்கும். வெவ்வேறு சூழல்களில் பெயர்வுத்திறனையும் இணக்கத்தன்மையையும் உறுதிசெய்ய, பதிவிறக்க கோப்பகங்களுக்கு **சார்பு பாதைகளை (relative paths)** பயன்படுத்துங்கள்.

```javascript
// 👎
// நிலையாகக் குறியிடப்பட்ட பதிவிறக்க பாதை
const downloadPath = '/path/to/downloads';

// 👍
// சார்பு பதிவிறக்க பாதை
const downloadPath = path.join(__dirname, 'downloads');
```

## காத்திருப்பு உத்திகள் {#wait-strategies}

சரியான காத்திருப்பு உத்திகளைச் செயல்படுத்தத் தவறினால், குறிப்பாக பதிவிறக்கம் நிறைவடைவதில், race conditions அல்லது நம்பகமற்ற சோதனைகள் ஏற்படலாம். சோதனைப் படிகளுக்கு இடையே ஒத்திசைவை உறுதிசெய்ய, கோப்பு பதிவிறக்கங்கள் நிறைவடையும் வரை காத்திருக்க **வெளிப்படையான (explicit)** காத்திருப்பு உத்திகளைச் செயல்படுத்துங்கள்.

```javascript
// 👎
// பதிவிறக்கம் நிறைவடைவதற்கு வெளிப்படையான காத்திருப்பு இல்லை
await browser.pause(5000);

// 👍
// கோப்பு பதிவிறக்கம் நிறைவடையும் வரை காத்திருக்கவும்
await waitUntil(async ()=> await fs.existsSync(downloadPath), 5000);
```

## பதிவிறக்க கோப்பகங்களை உள்ளமைத்தல் {#configuring-download-directories}

**Google Chrome**, **Mozilla Firefox** மற்றும் **Microsoft Edge** ஆகியவற்றுக்கான கோப்பு பதிவிறக்க நடத்தையை மேலெழுத, WebDriverIO capabilities-இல் பதிவிறக்க கோப்பகத்தை வழங்கவும்:

<Tabs
defaultValue="chrome"
values={[
{label: 'Chrome', value: 'chrome'},
{label: 'Firefox', value: 'firefox'},
{label: 'Microsoft Edge', value: 'edge'},
]
}>

<TabItem value='chrome'>

```javascript reference title="wdio.conf.js"

https://github.com/webdriverio/example-recipes/blob/84dda93011234d0b2a34ee0cfb3cdfa2a06136a5/testDownloadBehavior/wdio.conf.js#L8-L16

```

</TabItem>

<TabItem value='firefox'>

```javascript reference title="wdio.conf.js"

https://github.com/webdriverio/example-recipes/blob/84dda93011234d0b2a34ee0cfb3cdfa2a06136a5/testDownloadBehavior/wdio.conf.js#L20-L32

```

</TabItem>

<TabItem value='edge'>

```javascript reference title="wdio.conf.js"

https://github.com/webdriverio/example-recipes/blob/84dda93011234d0b2a34ee0cfb3cdfa2a06136a5/testDownloadBehavior/wdio.conf.js#L36-L44

```

</TabItem>

</Tabs>

ஒரு எடுத்துக்காட்டு செயலாக்கத்திற்கு, [WebdriverIO Test Download Behavior Recipe](https://github.com/webdriverio/example-recipes/tree/main/testDownloadBehavior)-ஐப் பார்க்கவும்.

## Chromium உலாவி பதிவிறக்கங்களை உள்ளமைத்தல் {#configuring-chromium-browser-downloads}

__Chromium அடிப்படையிலான__ உலாவிகளுக்கு (Chrome, Edge, Brave போன்றவை) பதிவிறக்க பாதையை மாற்ற, Chrome DevTools-ஐ அணுகுவதற்கான WebDriverIO-வின் `getPuppeteer` முறையைப் பயன்படுத்தவும்.

```javascript
const page = await browser.getPuppeteer();
// ஒரு CDP அமர்வைத் தொடங்கவும்:
const cdpSession = await page.target().createCDPSession();
// பதிவிறக்க பாதையை அமைக்கவும்:
await cdpSession.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadPath });
```

## பல கோப்பு பதிவிறக்கங்களைக் கையாளுதல் {#handling-multiple-file-downloads}

பல கோப்பு பதிவிறக்கங்கள் சம்பந்தப்பட்ட சூழ்நிலைகளைக் கையாளும்போது, ஒவ்வொரு பதிவிறக்கத்தையும் திறம்பட நிர்வகிக்கவும் சரிபார்க்கவும் உத்திகளைச் செயல்படுத்துவது அவசியம். பின்வரும் அணுகுமுறைகளைக் கருத்தில் கொள்ளுங்கள்:

__வரிசைமுறை பதிவிறக்கக் கையாளுதல்:__ ஒழுங்கான இயக்கத்தையும் துல்லியமான சரிபார்ப்பையும் உறுதிசெய்ய, கோப்புகளை ஒவ்வொன்றாகப் பதிவிறக்கி, அடுத்ததைத் தொடங்குவதற்கு முன் ஒவ்வொரு பதிவிறக்கத்தையும் சரிபார்க்கவும்.

__இணை பதிவிறக்கக் கையாளுதல்:__ சோதனை இயக்க நேரத்தை மேம்படுத்த, ஒத்திசைவற்ற (asynchronous) நிரலாக்க நுட்பங்களைப் பயன்படுத்தி பல கோப்பு பதிவிறக்கங்களை ஒரே நேரத்தில் தொடங்கவும். நிறைவடைந்ததும் அனைத்து பதிவிறக்கங்களையும் சரிபார்க்க உறுதியான சரிபார்ப்பு வழிமுறைகளைச் செயல்படுத்தவும்.

## பல உலாவி இணக்கத்தன்மை பரிசீலனைகள் {#cross-browser-compatibility-considerations}

WebDriverIO உலாவி தானியக்கத்திற்கு ஒருங்கிணைந்த இடைமுகத்தை வழங்கினாலும், உலாவி நடத்தை மற்றும் திறன்களில் உள்ள வேறுபாடுகளைக் கணக்கில் கொள்வது அவசியம். இணக்கத்தன்மையையும் சீரான தன்மையையும் உறுதிசெய்ய, உங்கள் கோப்பு பதிவிறக்க செயல்பாட்டை வெவ்வேறு உலாவிகளில் சோதிப்பதைக் கருத்தில் கொள்ளுங்கள்.

__உலாவி சார்ந்த உள்ளமைவுகள்:__ Chrome, Firefox, Edge மற்றும் பிற ஆதரிக்கப்படும் உலாவிகளில் உள்ள நடத்தை மற்றும் விருப்பத்தேர்வுகளின் வேறுபாடுகளுக்கு ஏற்ப, பதிவிறக்க பாதை அமைப்புகளையும் காத்திருப்பு உத்திகளையும் சரிசெய்யவும்.

__உலாவி பதிப்பு இணக்கத்தன்மை:__ உங்கள் தற்போதைய சோதனைத் தொகுப்புடன் இணக்கத்தன்மையை உறுதிசெய்யும் அதே வேளையில், சமீபத்திய அம்சங்களையும் மேம்பாடுகளையும் பயன்படுத்திக்கொள்ள உங்கள் WebDriverIO மற்றும் உலாவி பதிப்புகளைத் தொடர்ந்து புதுப்பிக்கவும்.