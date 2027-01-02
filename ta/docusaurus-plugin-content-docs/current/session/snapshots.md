---
id: snapshots
title: ஸ்னாப்ஷாட்களும் refகளும்
description: wdio session snapshot மூலம் பக்கத்தைப் படித்து, அது அச்சிடும் refகளின் மீது செயல்படுங்கள்.
---

கிளிக் செய்வதற்கு முன் ஒரு ஸ்னாப்ஷாட் எடுங்கள். நீங்கள் செயல்படக்கூடிய elementகளின் பட்டியலே ஸ்னாப்ஷாட் ஆகும். ஒவ்வொரு ஊடாடும் (interactive) வரியும் `[ref=e3]` போன்ற ஒரு ref உடன் முடிகிறது.

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session snapshot --interactive
```

ஒரு வரி `button "Add to cart" [ref=e3]` போலத் தோன்றும். அடுத்த கட்டளை அந்த ref-ஐப் பயன்படுத்துகிறது:

```sh
npx wdio session click e3
```

refகள் சமீபத்திய ஸ்னாப்ஷாட்டிலிருந்து வருகின்றன. navigation-க்குப் பிறகு மீண்டும் ஸ்னாப்ஷாட் எடுங்கள். பழைய ref `REF_STALE` உடன் தோல்வியடையும். அறியப்படாத ref `REF_NOT_FOUND` உடன் தோல்வியடையும்.

:::caution சோதனை நிலை

ஸ்னாப்ஷாட்டின் உரை அமைப்பும், அதற்காக `--json` அச்சிடும் வடிவமும் சோதனை நிலையில் உள்ளன: ஒரு minor release அவற்றை மாற்றலாம், எடுத்துக்காட்டாக [DevTools trace](/docs/devtools/wdio/trace-mode) உடன் ஒரே ஸ்னாப்ஷாட் engine-ஐப் பகிர்ந்துகொள்வதற்காக. ref தொடரியல் (`e3`, `@e3`), ref-ஐ ஏற்கும் actionகள் மற்றும் அவை பதிவு செய்யும் code ஆகியவை நிலையாக இருக்கும். ஸ்னாப்ஷாட்டிலிருந்து refகளை எடுத்துக்கொள்ளுங்கள், அதன் மீதமுள்ள வரிகளை parse செய்ய வேண்டாம்.

:::

## எதை இயக்க வேண்டும் {#what-to-run}

| கட்டளை | இதற்குப் பயன்படுத்துங்கள் |
| --- | --- |
| `snapshot --interactive` | நீங்கள் செயல்படக்கூடிய elementகள், ஒவ்வொன்றும் ஒரு ref உடன் |
| `find "Add to cart"` | ஒவ்வொரு பொருத்தமும் அதைச் சுற்றியுள்ள node உடன், எ.கா. ஒரு முழு list item, எனவே பொருத்தத்திற்கு அருகிலுள்ள மதிப்பும் உடன் வரும். `-A`, `-B` மற்றும் `-C` ஆகியவை grep போல வெற்று வரி context-ஐ அச்சிடுகின்றன |
| `diff`, `snapshot --diff` | முந்தைய ஸ்னாப்ஷாட்டிலிருந்து என்ன மாறியது. `snapshot --diff` உடன், 1-க்கு மேற்பட்ட `--offset` மற்றும் web `--viewport` ஆகியவை பயன்பாட்டுப் பிழைகள், மேலும் `--max-chars`-ஐ விட நீளமான diff ஒரு வரியில் வெட்டப்பட்டு ஸ்னாப்ஷாட் கோப்பின் பெயரைக் குறிப்பிடும் |
| `screenshot` | தளவமைப்பு (layout). ஒரு ஸ்னாப்ஷாட் கேள்விக்குப் பதிலளிக்கும்போது இதைத் தவிர்க்கவும் |
| `source` | பக்கத்தின் HTML அல்லது native XML |

`--interactive` இல்லாத `snapshot` tree-இன் அதிகப் பகுதியை உள்ளடக்குகிறது. நீங்கள் கிளிக் செய்யவோ தட்டச்சு செய்யவோ போகும்போது `--interactive`-ஐ விரும்புங்கள்.

## ஒரு action என்ன மாற்றியது {#what-an-action-changed}

ஒரு web session-இல், `open` அது திறந்த பக்கத்தின் interactive ஸ்னாப்ஷாட்டை அச்சிடுகிறது, மேலும் பக்கத்தை மாற்றக்கூடிய ஒவ்வொரு action-உம் (`click`, `fill`, `type`, `press`, `select`, `check`, `navigate`, `frame`, …) என்ன மாறியது என்பதைத் தெரிவிக்கிறது:

```text
Clicked e6 (button "Start subscription")
Changes:
+ - status "Subscription started. Confirmation code: 4F2A9C"
```

action ஒரு tab-ஐத் திறந்தால், அறிக்கை அதைக் கூறுகிறது (`Opened a new tab [1]: https://…`); நீங்கள் `tabs switch` இயக்கும் வரை session தற்போதைய tab-இலேயே இருக்கும். பக்கம் தளமாக இல்லாமல் ஒரு bot check (Cloudflare, DataDome, Akamai, …) ஆக இருக்கும்போது, அறிக்கை அதையும் ஒரு பக்கத்திற்கு ஒருமுறை கூறுகிறது. session அதைக் கடந்து செல்ல முயற்சிக்காது; headless browser-இல் `--headed` உடன் மீண்டும் திறக்க அது பரிந்துரைக்கிறது.

அதே பக்கத்தில், மேலே உள்ள status போன்ற interactive அல்லாத உரை உட்பட, புதிய அல்லது மாறிய வரிகளை அவற்றின் refகளுடன் பெறுவீர்கள். ஒரு navigation-க்குப் பிறகு புதிய பக்கத்தின் interactive elementகளைப் பெறுவீர்கள், அல்லது பெரிய பக்கத்திற்கு `find`-ஐச் சுட்டிக்காட்டும் ஒரு வரி சுருக்கத்தைப் பெறுவீர்கள். எனவே ஒரு action-க்குப் பிறகு தனியாக `snapshot` தேவைப்படுவது அரிது. அறிக்கையை முடக்க `WDIO_SESSION_CHANGES=0` அமைக்கவும், `open`-க்குப் பிறகு ஸ்னாப்ஷாட்டைத் தவிர்க்க `open --no-snapshot` அனுப்பவும்.

## Frameகள் {#frames}

WebDriver BiDi session-இல், ஸ்னாப்ஷாட் பக்கத்தின் iframeகளின் உள்ளடக்கத்தை, cross-origin iframeகள் உட்பட, அவை இருக்கும் iframe-இன் கீழ் காட்டுகிறது:

```text
- iframe "Payment" [ref=e4]
  - textbox "Card number" [ref=e5]
  - button "Pay" [ref=e6]
```

இந்த refகள் மீதான actionகள் frame-க்குள் நுழைந்து, செயல்பட்டு, பக்கத்திற்குத் திரும்புகின்றன, அச்சிடப்படும் code-உம் அதையே செய்கிறது. அதிகபட்சம் ஐந்து iframeகள் காட்டப்படுகின்றன, ஒவ்வொன்றும் 300 elementகளில் வெட்டப்படுகிறது; `frame e4` மற்றும் `snapshot` ஆகியவை வெட்டப்பட்ட frame-இன் அனைத்தையும் காட்டுகின்றன. tracking pixelகள் போன்ற 100 சதுர pixelகளை விடச் சிறிய iframeகள் விடுபடுகின்றன.

## Shadow DOM மற்றும் role இல்லாத கிளிக் செய்யக்கூடிய elementகள் {#shadow-dom-and-clickable-elements-without-a-role}

WebDriver BiDi உடன், ஸ்னாப்ஷாட் மூடிய shadow rootகளையும் உள்ளடக்குகிறது, மேலும் click listener மட்டுமே உள்ள elementகள் (`addEventListener` மூலம் இணைக்கப்பட்ட ஒரு icon) ஒரு ref-ஐப் பெறுகின்றன. அத்தகைய element-க்கு accessible name இல்லை, எனவே ஸ்னாப்ஷாட் அதற்குப் பதிலாக அதை விவரிக்கிறது:

```text
- generic [ref=e8] (icon 3 of 3 in "Invoice #1002 · Contoso Ltd · $860.00")
```

Android, iOS, macOS மற்றும் Windows-இல் ஸ்னாப்ஷாட் Appium page source-இலிருந்து வருகிறது. ஒரே accessibility id-ஐப் பகிரும் இரண்டு controlகள், அவற்றின் மீதமுள்ள selectorகள் வேறுபடும்போது தனித்தனி refகளாக இருக்கும். `snapshot --scope e3` tree-ஐ அந்த ref-க்கு மட்டுப்படுத்துகிறது.

## மீண்டும் வரும் controlகள் {#repeated-controls}

பல controlகள் ஒரு role மற்றும் பெயரைப் பகிரும்போது, எடுத்துக்காட்டாக ஒரு product table-இன் ஒவ்வொரு row-இலும் உள்ள "Add to cart" button, ref வரி `∈ "<text>"` உடன் முடிகிறது; இது அந்த control-ஐயும், அதே பெயருள்ள வேறு எதையும் கொண்டிராத row, card அல்லது list item-இன் உரையாகும்:

```text
- button "Add to cart" [ref=e9] ∈ "Desk lamp · Brass · In stock · $49.00"
```

உரை 80 எழுத்துகளில் வெட்டப்படுகிறது. item ஒரு page landmark ஆக இருக்கும் control (header மற்றும் footer இரண்டிலும் உள்ள "Sign in" link) எதையும் பெறாது. தெரியும் form control-இன் label பட்டியலிடப்படவில்லை: control அந்தப் பெயரைக் கொண்டுள்ளது.

## Native tapகள் {#native-taps}

Web sessionகள் `click`-ஐப் பயன்படுத்துகின்றன. Mobile மற்றும் native desktop sessionகள் அதே ref மீது `tap`-ஐப் பயன்படுத்துகின்றன:

```sh
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

## சிக்கல் தீர்த்தல் {#troubleshooting}

| செய்தி | என்ன செய்ய வேண்டும் |
| --- | --- |
| `REF_STALE` | கடைசி ஸ்னாப்ஷாட்டில் இருந்த element இப்போது இல்லை. `snapshot` இயக்கி புதிய ref-ஐப் பயன்படுத்துங்கள். |
| `REF_NOT_FOUND` | அந்த id இந்த session-இல் ஒருபோதும் இருந்ததில்லை. உங்கள் கட்டளையில் உள்ள ref சமீபத்திய ஸ்னாப்ஷாட்டுடன் பொருந்தவில்லை. |
| `NO_MATCH` | `find` அந்த உரையைக் காணவில்லை. ஸ்னாப்ஷாட் எடுத்து உண்மையில் அங்குள்ள பெயர்களைப் படியுங்கள். |
| `NOT_EDITABLE` | `fill` இலக்கு திருத்தக்கூடிய field அல்ல, அதற்குள் (அல்லது `aria-controls`/`aria-owns`/label-க்குப் பின்னால்) ஒற்றைத் திருத்தக்கூடிய field-உம் இல்லை. `snapshot --scope <target>` இயக்கி field ref-ஐ நிரப்புங்கள். |

## அடுத்த படிகள் {#next-steps}

- [Code இயக்குதல்](/docs/session/exec) — ஒரு கட்டளையை விட அதிகமான assertionகள் மற்றும் படிகள்
- [கட்டளைகள்](/docs/session-commands) — `snapshot`, `find`, `diff`, `screenshot` மற்றும் `source` flagகள்