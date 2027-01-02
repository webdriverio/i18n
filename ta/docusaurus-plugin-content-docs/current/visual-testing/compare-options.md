---
id: compare-options
title: ஒப்பீட்டு விருப்பங்கள்
description: "விஷுவல் சேவைக்கான காட்சி உணர்திறன், pixelmatch, மொபைல் block-out மற்றும் அறிக்கையிடல் விருப்பங்களைக் கொண்டு ஸ்கிரீன்ஷாட்கள் எவ்வாறு ஒப்பிடப்படுகின்றன என்பதைச் சரிசெய்யவும்."
---

ஒப்பீட்டு விருப்பங்கள் என்பவை ஒப்பீடு செயல்படுத்தப்படும் விதத்தைப் பாதிக்கும் விருப்பங்கள் ஆகும்.

:::info குறிப்பு
அனைத்து ஒப்பீட்டு விருப்பங்களையும் சேவை உருவாக்கத்தின்போதோ அல்லது ஒவ்வொரு தனிப்பட்ட `checkElement`,`checkScreen` மற்றும் `checkFullPageScreen`-க்கோ பயன்படுத்தலாம். சேவை உருவாக்கத்தின்போது அமைக்கப்பட்ட ஒரு விருப்பத்தின் அதே key-ஐ ஒரு method விருப்பம் கொண்டிருந்தால், method ஒப்பீட்டு விருப்பம் சேவை ஒப்பீட்டு விருப்பத்தின் மதிப்பை மேலெழுதும்.
:::

## காட்சி உணர்திறன் {#visual-sensitivity}

---

:::info `ignore*` விருப்பங்களுக்கான பதிப்பு வரலாறு
ஒப்பீட்டு இயந்திரம் ResembleJS-இலிருந்து Pixelmatch-க்கு மாறியபோது, `ignore*` presets-இன் நடத்தை ஒருமுறை, breaking change ஆக மாறியது:

| பதிப்பு | இயந்திரம் | குறிப்புகள் |
| --- | --- | --- |
| v9 மற்றும் அதற்குக் கீழ் | ResembleJS | அசல் `ignore*` பொருள்விளக்கம் (RGB/ஒளிர்வு அடிப்படையிலானது, resemble-இன் சொந்த preset வரிசை). |
| v10 மற்றும் அதற்கு மேல் | Pixelmatch | `ignore*` presets, pixelmatch threshold/AA அமைப்புகளுடன் பொருத்தப்படுகின்றன. தற்போதைய இயல்புநிலைகளும் நடத்தையும் கீழே ஒவ்வொரு விருப்பத்திற்கும் ஆவணப்படுத்தப்பட்டுள்ளன; இதன் மேல் வரும் புதிய அம்சங்கள்/திருத்தங்கள் தொடர்புடைய விருப்பத்தில் "Since" குறிப்புடன் சுட்டிக்காட்டப்படுகின்றன. |
| v11 மற்றும் அதற்கு மேல் | Pixelmatch 8 | நிறங்கள் HyAB தூரத்துடன் OKLab நிற வெளியில் ஒப்பிடப்படுகின்றன (முன்பு: YIQ). Threshold அளவுகோலும் `ignore*` presets-உம் மாறவில்லை, ஆனால் பொருந்தாமை சதவீதங்கள் v10-இலிருந்து சற்று வேறுபடலாம். |

:::

**கடைசியானது வெல்லும் வரிசை:** ஒன்றுக்கு மேற்பட்ட `ignore*` கொடிகள் ஒரே நேரத்தில் இயக்கப்பட்டிருக்கும்போது, ஒரே ஒரு preset மட்டுமே உண்மையில் பயன்படுத்தப்படுகிறது, இந்த வரிசையைப் பின்பற்றி (பிந்தையது வெல்லும்): `ignoreAlpha` → `ignoreAntialiasing` → `ignoreColors` → `ignoreLess` → `ignoreNothing`. எந்த preset வென்றது என்பதைக் குறிப்பிட்டு ஒரு எச்சரிக்கை பதிவு செய்யப்படுகிறது.

### `ignoreColors` {#ignorecolors}

<Option type="boolean" default="false" required="no">

-   **குறிப்பு:** _`checkElement`, `checkScreen()` மற்றும் `checkFullPageScreen()`-க்கும் பயன்படுத்தலாம். இது plugin அமைப்பை மேலெழுதும்_
-   **Since:** `v10.1.0`: resemble luma எடைகளைப் (`0.3/0.59/0.11`) பயன்படுத்தி ஒளிர்வை மட்டும் ஒப்பிடுதல்.

சாயல்/நிற வேறுபாடுகளைப் புறக்கணித்து, ஒளிர்வை மட்டும் ஒப்பிடுகிறது. Preset: கடுமையான threshold (~16/255), anti-aliasing மன்னிக்கப்படுவதில்லை.

**இதைப் பயன்படுத்தவும்** நிறமே மாறுபடும் என எதிர்பார்க்கப்படும்போது (எ.கா. theme மாற்றக்கூடிய UI, சூழலுக்கு ஏற்ப நிறம் மாறும் படங்கள்), ஆனால் layout அல்லது ஒளிர்வு மாற்றங்களை இன்னும் கண்டறிய விரும்பும்போது.

</Option>
### `ignoreAlpha` {#ignorealpha}

<Option type="boolean" default="false" required="no">

-   **குறிப்பு:** _`checkElement`, `checkScreen()` மற்றும் `checkFullPageScreen()`-க்கும் பயன்படுத்தலாம். இது plugin அமைப்பை மேலெழுதும்_
-   **Since:** `v10.1.0`: மற்ற `ignore*` கொடிகளிலிருந்து சுயாதீனமாக அதன் சொந்த threshold/AA விதியைப் பயன்படுத்துகிறது.

படங்களை ஒப்பிட்டு, alpha-channel வேறுபாடுகளை நிராகரிக்கிறது. Preset: கடுமையான threshold (~16/255), anti-aliasing மன்னிக்கப்படுவதில்லை.

**இதைப் பயன்படுத்தவும்** வெளிப்படைத்தன்மை/ஒளிபுகாமை rendering நிலையற்றதாக இருக்கும்போது (எ.கா. overlays, பகுதி-வெளிப்படையான கூறுகள்), ஆனால் அடியிலுள்ள உண்மையான pixel நிறங்கள் முக்கியமானவையாக இருக்கும்போது.

</Option>
### `ignoreAntialiasing` {#ignoreantialiasing}

<Option type="boolean" default="true" required="no">

-   **குறிப்பு:** _`checkElement`, `checkScreen()` மற்றும் `checkFullPageScreen()`-க்கும் பயன்படுத்தலாம். இது plugin அமைப்பை மேலெழுதும்_
-   **Since:** `v10`: இயல்புநிலை `true` ஆக மாற்றப்பட்டது (v9 மற்றும் அதற்குக் கீழ் `false` ஆக இருந்தது).

ஒப்பீட்டின்போது anti-aliased pixels-ஐ மன்னிக்கிறது (தளர்த்தப்பட்ட threshold ~32/255). Anti-aliasing-ஐ மன்னிக்கும் ஒரே preset இதுவே, மேலும் sub-pixel rendering இரைச்சல் தொடக்கத்திலிருந்தே ஒப்பீடுகளைத் தோல்வியடையச் செய்யாமல் இருக்க இது இயல்பாக இயக்கப்பட்டுள்ளது. Anti-aliased pixels பொருந்தாமைகளாகக் கணக்கிடப்பட வேண்டிய கடுமையான ஒப்பீட்டிற்கு `false` என அமைக்கவும்.

**இதைப் பயன்படுத்தவும்** காட்சி-சோதனை நிலையற்றதன்மையின் மிகப் பொதுவான மூலத்தைத் தீர்க்க: உண்மையில் எதுவும் மாறாவிட்டாலும், இயந்திரங்கள்/உலாவிகளுக்கு இடையே சற்று வேறுபட்ட anti-aliasing உடன் render ஆகும் உரை மற்றும் வடிவ ஓரங்கள்.

</Option>
### `ignoreLess` {#ignoreless}

<Option type="boolean" default="false" required="no">

-   **குறிப்பு:** _`checkElement`, `checkScreen()` மற்றும் `checkFullPageScreen()`-க்கும் பயன்படுத்தலாம். இது plugin அமைப்பை மேலெழுதும்_
-   **Since:** `v10.1.0`: மற்ற `ignore*` கொடிகளிலிருந்து சுயாதீனமாக அதன் சொந்த threshold/AA விதியைப் பயன்படுத்துகிறது.

தளர்த்தப்பட்ட RGB சகிப்புத்தன்மையைப் (YIQ வெளியில் ஒரு channel-க்கு ~16/255) பயன்படுத்திப் படங்களை ஒப்பிடுகிறது. Preset: கடுமையான threshold, anti-aliasing மன்னிக்கப்படுவதில்லை.

**இதைப் பயன்படுத்தவும்** anti-aliasing-ஐ மன்னிக்காமல், சிறிய rendering இரைச்சலுக்கு (JPEG-பாணி சுருக்க artifacts, சிறிய நிற முழுமையாக்கல்) சிறிது இடம் கொடுக்க விரும்பும்போது.

</Option>
### `ignoreNothing` {#ignorenothing}

<Option type="boolean" default="false" required="no">

-   **குறிப்பு:** _`checkElement`, `checkScreen()` மற்றும் `checkFullPageScreen()`-க்கும் பயன்படுத்தலாம். இது plugin அமைப்பை மேலெழுதும்_
-   **Since:** `v10.1.0`: மற்ற `ignore*` கொடிகளிலிருந்து சுயாதீனமாக அதன் சொந்த threshold/AA விதியைப் பயன்படுத்துகிறது.

பூஜ்ஜிய சகிப்புத்தன்மையைப் பயன்படுத்தவும்: anti-aliasing உட்பட எந்த pixel வேறுபாடும் பொருந்தாமையாகக் கணக்கிடப்படும்.

**இதைப் பயன்படுத்தவும்** எதுவுமே மாறவில்லை என்பதற்கு pixel-துல்லியமான சான்று தேவைப்படும்போது, எ.கா. ஒரு திருத்தம் எவ்வளவு சிறியதாக இருந்தாலும் எந்த regression-ஐயும் அறிமுகப்படுத்தவில்லை என்பதைச் சரிபார்க்க.

</Option>
### `scaleImagesToSameSize` {#scaleimagestosamesize}

<Option type="boolean" default="false" required="no">

-   **குறிப்பு:** _`checkElement`, `checkScreen()` மற்றும் `checkFullPageScreen()`-க்கும் பயன்படுத்தலாம். இது plugin அமைப்பை மேலெழுதும்_

ஒப்பீட்டைச் செயல்படுத்துவதற்கு முன் 2 படங்களை ஒரே அளவுக்கு மாற்றுகிறது. `ignoreAntialiasing` மற்றும் `ignoreAlpha`-ஐ இயக்குவது மிகவும் பரிந்துரைக்கப்படுகிறது

</Option>
## நேரடி pixelmatch கட்டுப்பாடு {#direct-pixelmatch-control}

---

:::info v10.1.0-இல் சேர்க்கப்பட்டது
`compareOptions.pixelmatch`-க்கு v9-இல் (ResembleJS) இணையானது இல்லை. இது ஒரு `ignore*` preset-ஐப் பயன்படுத்துவதற்குப் பதிலாக, ஒப்பீட்டு இயந்திரத்தை நேரடியாகக் கட்டுப்படுத்தும் முற்றிலும் புதிய வழியாகும்.
:::

### `compareOptions.pixelmatch` {#compareoptionspixelmatch}

<Option type="object" default="undefined" required="no">

-   **குறிப்பு:** _`checkElement`, `checkScreen()` மற்றும் `checkFullPageScreen()`-க்கும் பயன்படுத்தலாம். பயன்படுத்தப்படும் அந்தக் குறிப்பிட்ட method-க்கு இது plugin அமைப்பை மேலெழுதும்_
-   **சேர்க்கப்பட்டது:** `v10.1.0`

ஒரு `ignore*` preset-ஐப் பயன்படுத்துவதற்குப் பதிலாக, அமைப்புகளை நேரடியாக [pixelmatch](https://github.com/mapbox/pixelmatch)-க்கு அனுப்புகிறது. **ஐந்து `ignore*` presets மிகவும் தோராயமானவையாக இருக்கும்போது இதைப் பயன்படுத்தவும்:** presets வழங்காத ஒரு குறிப்பிட்ட threshold மதிப்பு உங்களுக்குத் தேவைப்படும்போது, அல்லது இயல்புநிலை magenta முன்னிலைப்படுத்தலுக்குப் பதிலாக உங்கள் அறிக்கைகள்/CI வெளியீட்டில் உண்மையில் படிக்கக்கூடிய diff படம் தேவைப்படும்போது.

:::warning ஒரே options object-க்குள் பரஸ்பரம் பிரத்தியேகமானவை
எந்தவொரு `ignore*` key-ஐயும் `pixelmatch`-ஐயும் **ஒரே** options object-இல் வைப்பது, `ignore*` மதிப்பு `false` ஆக இருந்தாலும் கூட, `CompareOptionsConflictError`-ஐ எறிகிறது (கீழே உள்ள தவறான உதாரணத்தைப் பார்க்கவும்). ஒரு object-க்கு ஒரு mode-ஐத் தேர்ந்தெடுக்கவும்: `ignore*` presets அல்லது `pixelmatch`, ஒருபோதும் இரண்டும் அல்ல.

இது ஒரு object-க்குள் மட்டுமே பொருந்தும். சேவை config-உம் ஒரு method அழைப்பின் options-உம் தனித்தனி objects ஆகும், எனவே ஒரு `check*` அழைப்பு சேவை config-இலிருந்து வேறுபட்ட mode-ஐப் பயன்படுத்த **அனுமதிக்கப்படுகிறது**, உதாரணமாக சேவை `ignore*` presets-ஐப் பயன்படுத்துகிறது, ஆனால் ஒரு அழைப்பு அதற்குப் பதிலாக `pixelmatch`-ஐ அனுப்புகிறது (அல்லது நேர்மாறாக). அந்த நிலையில் பிழை இல்லை, ஒப்பீட்டு mode மாற்றத்தைக் குறிப்பிடும் ஒரு எச்சரிக்கை மட்டுமே பதிவு செய்யப்படுகிறது.
:::

| புலம் | வகை | இயல்புநிலை | இது எதற்காக |
| --- | --- | --- | --- |
| `threshold` | `number` | `0.1` | 0 (எந்த pixel வேறுபாடும் தோல்வியடையும்) முதல் 1 (கிட்டத்தட்ட எதுவும் தோல்வியடையாது) வரையிலான உணர்திறன். மிக நெருக்கமான `ignore*` preset-ஐத் தேர்ந்தெடுப்பதற்குப் பதிலாக ஒரு துல்லியமான உணர்திறன் மதிப்பை அமைக்க இதைப் பயன்படுத்தவும். |
| `includeAA` | `boolean` | `false` | `true` anti-aliased ஓர pixels-ஐப் பொருந்தாமைகளாகக் கணக்கிடுகிறது; `false` அவற்றை மன்னிக்கிறது. எழுத்துரு/வடிவ ஓர rendering வேறுபாடுகள் நிலையற்ற தோல்விகளை ஏற்படுத்தினால் இதை அணைக்கவும். |
| `diffColor` | `[number, number, number]` | `[255, 0, 255]` (magenta) | diff படத்தில் பொருந்தாத pixels-க்கான RGB நிறம். Magenta உங்கள் UI-உடன் கலந்து (எ.கா. ஒரு இளஞ்சிவப்பு/ஊதா theme) பொருந்தாமைகளைக் கண்டறிவது கடினமாக இருந்தால் இதை மாற்றவும். |
| `aaColor` | `[number, number, number]` | `[255, 0, 255]` (magenta) | Anti-aliased pixels-க்கான RGB நிறம், உண்மையான பொருந்தாமைகளிலிருந்து பார்வைக்குத் தனியாக வைக்கப்படுகிறது, இதனால் "rendering இரைச்சல்" மற்றும் "உண்மையான bug" ஆகியவற்றை ஒரே பார்வையில் வேறுபடுத்தி அறியலாம். |
| `diffColorAlt` | `[number, number, number]` | `[255, 0, 255]` (magenta) | சேர்க்கப்பட்ட அல்லது அகற்றப்பட்ட (வெறுமனே நிறம் மாற்றப்படாத) pixels-க்கான RGB நிறம், layout மாற்றங்களையும் நிற மாற்றங்களையும் வேறுபடுத்திக் கண்டறிய பயனுள்ளது. |
| `alpha` | `number` | `0.1` | உண்மையான ஸ்கிரீன்ஷாட்டின் மேல் உள்ள diff overlay-இன் ஒளிபுகாமை. அறிக்கைகளில் diffs மேலும் தனித்துத் தெரிய இதை அதிகரிக்கவும்; அடியிலுள்ள UI-ஐ இன்னும் தெளிவாகப் பார்க்க இதைக் குறைக்கவும். `ignoreAlpha` preset-உடன் தொடர்பில்லாதது. |
| `diffMask` | `boolean` | `false` | உங்கள் ஸ்கிரீன்ஷாட்டின் மேல் வரையப்பட்ட diff-க்குப் பதிலாக, வெறும் raw diff-ஐ (வெளிப்படையான பின்னணி) வெளியிட `true` என அமைக்கவும், உங்கள் சொந்த தனிப்பயன் diff viewer/அறிக்கையை உருவாக்கப் பயனுள்ளது. |
| `checkerboard` | `boolean` | `true` | Diff-இல் பகுதி-வெளிப்படையான pixels எவ்வாறு render செய்யப்படுகின்றன என்பதைக் கட்டுப்படுத்துகிறது. உங்கள் ஸ்கிரீன்ஷாட்களில் checkerboard வடிவத்தை உண்மையான உள்ளடக்கத்துடன் எளிதில் குழப்பிக்கொள்ள முடிந்தால் இதை அணைக்கவும். |

**சேவை config:**

```js
// wdio.conf.js
export const config = {
    // ...
    services: [
        ['visual', {
            compareOptions: {
                pixelmatch: {
                    threshold: 0.063,
                    includeAA: true,
                },
            },
        }],
    ],
}
```

**சேவை `ignore*` presets-ஐப் பயன்படுத்தும்போது method மேலெழுதல்:**

```js
await browser.checkScreen('homepage', {
    pixelmatch: { threshold: 0.05 },
})
```

**சேவை `pixelmatch`-ஐப் பயன்படுத்தும்போது method மேலெழுதல்:**

```js
await browser.checkScreen('homepage', {
    ignoreLess: true,
})
```

**தவறானது: `CompareOptionsConflictError`-ஐ எறிகிறது**

```js
compareOptions: {
    ignoreLess: false,
    pixelmatch: { threshold: 0.063 },
}
```

முழுமையான விருப்பப் பொருள்விளக்கத்திற்கு [pixelmatch ஆவணத்தைப்](https://github.com/mapbox/pixelmatch) பார்க்கவும்.

</Option>
## மொபைல் block-outs {#mobile-block-outs}

---

### `blockOutStatusBar` {#blockoutstatusbar}

<Option type="boolean" default="true" required="no">

-   **குறிப்பு:** _`checkElement`, `checkScreen()` மற்றும் `checkFullPageScreen()`-க்கும் பயன்படுத்தலாம். இது plugin அமைப்பை மேலெழுதும். இது **மொபைலுக்கு மட்டும்**_

ஒப்பீடுகளின்போது status bar மற்றும் address bar-ஐத் தானாகவே மறைக்கிறது. இது நேரம், wifi அல்லது பேட்டரி நிலை காரணமான தோல்விகளைத் தடுக்கிறது.

</Option>
### `blockOutToolBar` {#blockouttoolbar}

<Option type="boolean" default="true" required="no">

-   **குறிப்பு:** _`checkElement`, `checkScreen()` மற்றும் `checkFullPageScreen()`-க்கும் பயன்படுத்தலாம். இது plugin அமைப்பை மேலெழுதும். இது **மொபைலுக்கு மட்டும்**_

Toolbar-ஐத் தானாகவே மறைக்கிறது.

</Option>
### `blockOutSideBar` {#blockoutsidebar}

<Option type="boolean" default="true" required="no">

-   **குறிப்பு:** _`checkScreen()`-க்கு மட்டுமே பயன்படுத்த முடியும். இது plugin அமைப்பை மேலெழுதும். இது **iPad-க்கு மட்டும்**_

ஒப்பீடுகளின்போது landscape mode-இல் உள்ள iPads-க்கான sidebar-ஐத் தானாகவே மறைக்கிறது. இது tab/private/bookmark native component காரணமான தோல்விகளைத் தடுக்கிறது.

</Option>
## முடிவுகள் & அறிக்கையிடல் {#results--reporting}

---

### `rawMisMatchPercentage` {#rawmismatchpercentage}

<Option type="boolean" default="false" required="no">

-   **குறிப்பு:** _`checkElement`, `checkScreen()` மற்றும் `checkFullPageScreen()`-க்கும் பயன்படுத்தலாம். இது plugin அமைப்பை மேலெழுதும்_

true எனில், திருப்பி அனுப்பப்படும் சதவீதம் `0.12345678` போல இருக்கும், இயல்புநிலை `0.12`

</Option>
### `returnAllCompareData` {#returnallcomparedata}

<Option type="boolean" default="false" required="no">

-   **குறிப்பு:** _`checkElement`, `checkScreen()` மற்றும் `checkFullPageScreen()`-க்கும் பயன்படுத்தலாம். இது plugin அமைப்பை மேலெழுதும்_

இது பொருந்தாமை சதவீதத்தை மட்டுமல்லாமல், அனைத்து ஒப்பீட்டுத் தரவையும் திருப்பி அனுப்பும்

</Option>
### `saveAboveTolerance` {#saveabovetolerance}

<Option type="number" default="0" required="no">

-   **குறிப்பு:** _`checkElement`, `checkScreen()` மற்றும் `checkFullPageScreen()`-க்கும் பயன்படுத்தலாம். இது plugin அமைப்பை மேலெழுதும்_

வேறுபாடுகள் உள்ள படங்களைச் சேமிப்பதைத் தடுக்கும் `misMatchPercentage`-இன் அனுமதிக்கப்பட்ட மதிப்பு

</Option>
### `diffPixelBoundingBoxProximity` {#diffpixelboundingboxproximity}

<Option type="number" default="5" required="no">

-   **குறிப்பு:** _`checkElement`, `checkScreen()` மற்றும் `checkFullPageScreen()`-க்கும் பயன்படுத்தலாம். [`createJsonReportFiles`](/docs/visual-testing/service-options#createjsonreportfiles) இயக்கப்பட்டிருக்கும்போது மட்டுமே பொருத்தமானது._

JSON அறிக்கைகளில் diff pixels-ஐ ஒன்றாகக் குழுவாக்கப் பயன்படுத்தப்படும் pixel அருகாமை. அதிக மதிப்புகள் அதிக pixels-ஐக் குறைவான bounding boxes-இல் குழுவாக்குகின்றன; குறைந்த மதிப்புகள் மிகவும் துல்லியமான, ஆனால் எண்ணிக்கையில் அதிகமான boxes-ஐ உருவாக்குகின்றன.

</Option>