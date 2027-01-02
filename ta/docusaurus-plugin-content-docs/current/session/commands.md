---
id: session-commands
title: wdio session கட்டளைகள்
description: open முதல் doctor மற்றும் skill வரை, ஒவ்வொரு wdio session செயலும் ஃபிளாக்கும்.
slug: /session-commands
---

<!-- Generated from packages/wdio-session/src/actions/specs.ts by `pnpm run docs:session-commands`. Do not edit by hand. -->

ஒவ்வொரு `wdio session` செயலும் இங்கே உள்ளது. உலகளாவிய ஃபிளாக்குகள் அவை அனைத்திற்கும் பொருந்தும். இதே உரையை `npx wdio session <action> --help` அச்சிடுகிறது. [WebdriverIO Session](/docs/session) பிரிவின் மற்ற பக்கங்கள் [இலக்குகள்](/docs/session/targets), [ஸ்னாப்ஷாட்கள்](/docs/session/snapshots), [`exec`](/docs/session/exec), [ஏற்றுமதி](/docs/session/export) மற்றும் [பிழைத்திருத்தம்](/docs/session/debug) ஆகியவற்றை விளக்குகின்றன.

```sh
npx wdio session <action> [arguments] [flags]
```

## உலகளாவிய ஃபிளாக்குகள்

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `-s, --session` | அமர்வின் பெயர் (env WDIO_SESSION, இயல்புநிலை "default") |
| `--json` | ஒரே ஒரு JSON பொருளை அச்சிடு (env WDIO_SESSION_JSON=1) |
| `--timeout` | கோரிக்கை காலாவதி நேரம், ms-இல் (wait தவிர மற்றவற்றுக்கு அதிகபட்சம் 60000) |
| `-q, --quiet` | வெற்றியின்போது கோரப்பட்ட தரவைத் தவிர வேறு எதையும் அச்சிடாதே |
| `--color` | வண்ணங்களை முடக்க --no-color பயன்படுத்தவும் |

வெளியேறும் குறியீடுகள் (exit codes): 0 வெற்றி, 1 செயல் அல்லது உங்கள் குறியீடு தோல்வியடைந்தது, 2 பயன்பாட்டுப் பிழை, 3 சார்பு (dependency) அல்லது அனுமதிச்சான்றுகள் இல்லை, 4 அந்தப் பெயரில் அமர்வு இல்லை.

## `open`

ஒரு அமர்வைத் தொடங்கு: browser, android, ios, macos, windows, electron, tauri, dioxus அல்லது ஒரு wdio config கோப்பு.

`close` வரை, அல்லது --idle-timeout (இயல்புநிலை 30m) அளவுக்குச் செயலற்று இருக்கும் வரை அமர்வை உயிர்ப்புடன் வைத்திருக்கும் ஒரு பின்னணி daemon-ஐத் தொடங்குகிறது. நீங்கள் --headed அனுப்பாவிட்டால் உலாவிகள் headless முறையில் இயங்கும். அமர்வின் பெயர், இலக்கு, ஸ்னாப்ஷாட்கள், ஸ்கிரீன்ஷாட்கள் மற்றும் ஏற்றுமதிகள் சேமிக்கப்படும் artifacts கோப்பகம், மேலும் ஒரு URL-இல் திறக்கப்பட்ட உலாவிக்கு அந்தப் பக்கத்தின் interactive ஸ்னாப்ஷாட் ஆகியவற்றை அச்சிடுகிறது.

ஒரு பெயருக்கு ஒரு அமர்வு மட்டுமே. ஏற்கனவே இயங்கிக்கொண்டிருக்கும் பெயரைத் திறப்பது தோல்வியடையும்; அதையே பயன்படுத்தவும், அதை மூடவும், அல்லது --replace அனுப்பவும். ஒரே நேரத்தில் இரண்டு அமர்வுகள் தேவைப்படும்போது மட்டும் `-s <name>` அனுப்பவும்.

```sh
npx wdio session open <target> [url]
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | chrome \| firefox \| edge \| safari \| android \| ios \| macos \| windows \| electron `<app>` \| tauri `<app>` \| dioxus `<app>` \| `<wdio.conf>` |
| `url` | இல்லை | திறக்க வேண்டிய URL (உலாவிகள்), செயலியின் பாதை (டெஸ்க்டாப் செயலிகள்) அல்லது capability (config) |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--replace` | அதே பெயரில் இயங்கும் அமர்வை முதலில் மூடு |
| `--launch-timeout <n>` | அமர்வு தயாராகும் வரை காத்திருக்க வேண்டிய மில்லிவினாடிகள் |
| `--idle-timeout <value>` | கோரிக்கைகள் இல்லாமல் இவ்வளவு நேரம் கழிந்ததும் நிறுத்து (எ.கா. 30m, 0 முடக்கும்) |
| `--capabilities <value>` | கூடுதல் capabilities, JSON ஆக அல்லது ஒரு JSON கோப்பின் பாதையாக |
| `--hostname <value>` | தொலைநிலை WebDriver ஹோஸ்ட் |
| `--port <n>` | தொலைநிலை WebDriver போர்ட் |
| `--path <value>` | தொலைநிலை WebDriver பாதை |
| `--protocol <value>` | தொலைநிலை WebDriver நெறிமுறை |
| `--log-level <value>` | daemon.log-இல் எழுதப்படும் WebdriverIO பதிவு நிலை |
| `--bidi` | WebDriver BiDi-ஐக் கோரு (முடக்க --no-bidi பயன்படுத்தவும்) |
| `--headed` | உலாவி சாளரத்தைக் காட்டு |
| `--headless` | சாளரம் இல்லாமல் இயக்கு (உலாவிகளுக்கான இயல்புநிலை; --headed-ஐ மேலெழுதும்) |
| `--snapshot` | திறக்கப்பட்ட பக்கத்தின் interactive ஸ்னாப்ஷாட்டை அச்சிடு (தவிர்க்க --no-snapshot பயன்படுத்தவும்) |
| `--selector-provider <value>` | ஸ்னாப்ஷாட் selector provider-ஐ export செய்யும் module (பலமுறை பயன்படுத்தலாம்) |
| `--viewport <value>` | தொடக்க viewport, எ.கா. 1280x720 |
| `--browser-version <value>` | உலாவிப் பதிப்பு |
| `--binary <value>` | உலாவி binary |
| `--arg <value>` | கூடுதல் உலாவி ஆர்குமெண்ட். `-` உடன் தொடங்கும் மதிப்புக்கு `=` தேவை, எ.கா. `--arg=--disable-gpu` (பலமுறை பயன்படுத்தலாம்) |
| `--profile <value>` | நிலையான profile கோப்பகம் |
| `--attach <value>` | இயங்கிக்கொண்டிருக்கும் Chrome/Edge உடன் இணை (debugging போர்ட் அல்லது URL) |
| `--app <value>` | செயலிக் கோப்பு அல்லது கிளவுட் செயலி URL |
| `--package <value>` | Android செயலி package |
| `--activity <value>` | Android செயலி activity |
| `--bundle-id <value>` | iOS/macOS bundle id |
| `--browser <value>` | மொபைல் வலை உலாவி (chrome, safari) |
| `--device <value>` | சாதனத்தின் பெயர் |
| `--platform-version <value>` | தளப் பதிப்பு |
| `--udid <value>` | சாதன UDID |
| `--reset` | செயலியின் நிலையை வைத்திருக்க --no-reset பயன்படுத்தவும் (appium:noReset) |
| `--full-reset` | appium:fullReset |
| `--orientation <portrait\|landscape>` | தொடக்கத் திசையமைவு |
| `--appium-url <value>` | இயங்கிக்கொண்டிருக்கும் Appium சேவையகத்தைப் பயன்படுத்து |
| `--app-arg <value>` | டெஸ்க்டாப் செயலிக்கு அனுப்பப்படும் ஆர்குமெண்ட். `-` உடன் தொடங்கும் மதிப்புக்கு `=` தேவை, எ.கா. `--app-arg=--no-sandbox` (பலமுறை பயன்படுத்தலாம்) |
| `--chromedriver <value>` | Electron: Chromedriver binary |
| `--electron-version <value>` | Electron: பதிப்புக் கண்டறிதலை மேலெழுது |
| `--provider <browserstack\|saucelabs\|testingbot\|testmu>` | கிளவுட் வழங்குநர் |
| `--os <value>` | Cloud: டெஸ்க்டாப் OS |
| `--os-version <value>` | Cloud: டெஸ்க்டாப் OS பதிப்பு |
| `--region <value>` | Cloud: Sauce Labs பகுதி |
| `--tunnel <value>` | Cloud: வழங்குநரின் tunnel-ஐத் தொடங்கு (அல்லது "external") |
| `--tunnel-name <value>` | Cloud: tunnel அடையாளங்காட்டி |
| `--project <value>` | Cloud: திட்ட லேபிள் |
| `--build <value>` | Cloud: build லேபிள் |
| `--name <value>` | Cloud: அமர்வுப் பெயர் லேபிள் |

**எடுத்துக்காட்டுகள்**

```sh
# உள்ளூர் செயலியில் headless Chrome-ஐத் திற
npx wdio session open chrome http://localhost:3000

# காணக்கூடிய சாளரத்துடன் Firefox-ஐத் திற
npx wdio session open firefox http://localhost:3000 --headed

# Appium மூலம் ஒரு Android செயலியைத் திற
npx wdio session open android --app ./app.apk

# நிறுவப்பட்ட iOS செயலியைத் திற
npx wdio session open ios --bundle-id com.example.shop

# ஒரு Electron செயலியைத் திற
npx wdio session open electron ./main.js

# ஒரு config-இன் முதல் capability-ஐத் திற
npx wdio session open ./wdio.conf.ts 0

# கிளவுட் grid-இல் Chrome-ஐத் திற
npx wdio session open chrome https://example.com --provider browserstack
```

இதையும் காண்க: [`snapshot`](#snapshot), [`close`](#close), [`doctor`](#doctor).

## `close`

அமர்வை முடித்து அதன் daemon-ஐ நிறுத்து.

`wdio run --debug=agent` மூலம் திறக்கப்பட்ட அமர்வில் இது இடைநிறுத்தப்பட்ட சோதனையைத் தோல்வியடையச் செய்யும்; அதைத் தொடர அனுமதிக்க `resume` பயன்படுத்தவும்.

```sh
npx wdio session close
```

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--all` | ஒவ்வொரு அமர்வையும் மூடு |
| `--clean` | artifacts கோப்பகத்தையும் நீக்கு |

**எடுத்துக்காட்டுகள்**

```sh
# இயல்புநிலை அமர்வை மூடு
npx wdio session close

# ஒவ்வொரு அமர்வையும் மூடி அவற்றின் artifacts-ஐ நீக்கு
npx wdio session close --all --clean
```

இதையும் காண்க: [`open`](#open), [`list`](#list).

## `list`

இயங்கிக்கொண்டிருக்கும் அமர்வுகளைப் பட்டியலிடு.

ஒவ்வொரு அமர்வுக்கும் ஒரு வரியை அச்சிடுகிறது: பெயர், இலக்கு, URL மற்றும் வயது. செயலிழந்த அமர்வுகள் விட்டுச்சென்ற நிலையை நீக்குகிறது.

```sh
npx wdio session list
```

**எடுத்துக்காட்டுகள்**

```sh
# இயங்கும் ஒவ்வொரு அமர்வையும் காட்டு
npx wdio session list
```

இதையும் காண்க: [`info`](#info), [`status`](#status).

## `info`

அமர்வின் விவரங்களைக் காட்டு.

இலக்கு, உலாவி மற்றும் பதிப்பு, BiDi ஆதரவு, artifacts கோப்பகம், மேலும் தற்போதைய URL, தலைப்பு, சாளர அளவு மற்றும் frame (வலை) அல்லது context மற்றும் activity (மொபைல்) ஆகியவற்றை அச்சிடுகிறது.

```sh
npx wdio session info
```

**எடுத்துக்காட்டுகள்**

```sh
# அமர்வு எங்கே உள்ளது, எதை இயக்குகிறது என்பதைக் காட்டு
npx wdio session info
```

இதையும் காண்க: [`list`](#list), [`get`](#get).

## `restart`

அதே இலக்கு மற்றும் ஃபிளாக்குகளுடன் மூடி மீண்டும் திற.

பதிவுசெய்யப்பட்ட வரலாற்றை வைத்திருக்கிறது, எனவே மறுதொடக்கத்திற்கு முந்தைய படிகளையும் `export` உள்ளடக்கும்.

```sh
npx wdio session restart
```

**எடுத்துக்காட்டுகள்**

```sh
# புதிய உலாவியுடன் மீண்டும் தொடங்கு
npx wdio session restart
```

இதையும் காண்க: [`open`](#open), [`close`](#close).

## `status`

அமர்வு இயங்கினால் 0, இல்லையெனில் 4 உடன் வெளியேறு.

```sh
npx wdio session status
```

**எடுத்துக்காட்டுகள்**

```sh
# எந்த அமர்வும் இயங்காதபோது மட்டும் ஒரு அமர்வைத் திற
npx wdio session status || npx wdio session open chrome http://localhost:3000
```

இதையும் காண்க: [`list`](#list), [`open`](#open).

## `exec`

stdin, -e அல்லது ஒரு கோப்பிலிருந்து WebdriverIO குறியீட்டை இயக்கு.

`browser`, `$`, `$$`, `expect` மற்றும் `ref('e3')` ஆகியவை scope-இல் உள்ள ஒரு async செயல்பாடாக இயங்குகிறது. மேல்நிலை மாறிகள் அழைப்புகளுக்கு இடையே நிலைத்திருக்கும். stdin-இல் குறியீடு pipe செய்யப்படும்போது, செயல் எதுவும் இல்லாத `wdio session` கட்டளை `exec`-ஐ இயக்கும்.

கட்டளைகளை எப்போதும் `await` செய்யவும். `$` சரியாக ஒரு உறுப்பை மட்டுமே திருப்பும்; ஒன்றுக்கு மேற்பட்டவை பொருந்தினால் StrictSelectorError-ஐ வீசும். ஒரு தனிச் செயல் (click, fill, …) வேலையைச் செய்யுமானால் அதையே விரும்பவும்; loops, நிபந்தனைகள் மற்றும் assertions-க்கு `exec` பயன்படுத்தவும்.

args உடன், `args` என்பது JSON மதிப்புகளின் array; பதிவுசெய்யப்பட்ட குறியீட்டில் மதிப்புகள் நேரடியாக உள்ளிடப்படும்.

```sh
npx wdio session exec [file]
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `file` | இல்லை | ஸ்கிரிப்ட் கோப்பு (.js, .ts, .mjs) |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `-e, --eval <value>` | இயக்க வேண்டிய குறியீடு |
| `--history` | குறியீட்டை வரலாற்றில் பதிவுசெய் (தவிர்க்க --no-history பயன்படுத்தவும்) |
| `--args <value>` | குறியீடு args ஆகப் படிக்கும் JSON array, எ.கா. --args '["a@b.c", 3]' |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு வரிக் குறியீட்டை இயக்கு
npx wdio session exec -e "await browser.getTitle()"

# பக்கத்தின் மீது assert செய் (ஒற்றை மேற்கோள்கள் shell-ஐ $-இலிருந்து விலக்கி வைக்கின்றன)
npx wdio session exec -e 'await expect($("h1")).toHaveText("Cart")'

# stdin-இல் பல படிகளை pipe செய்
npx wdio session <<'JS'
await $('aria/Sign in').click()
await expect(browser).toHaveUrl(expect.stringContaining('/dashboard'))
JS

# args-இல் மதிப்புகளை அனுப்பு
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'

# ஒரு ஸ்கிரிப்ட் கோப்பை இயக்கு
npx wdio session exec ./scripts/login.ts
```

இதையும் காண்க: [`helpers`](#helpers), [`history`](#history), [`export`](#export).

## `helpers`

.wdio/helpers-இலிருந்து திட்ட helpers-ஐப் பட்டியலிடு.

.wdio/helpers-இன் கீழுள்ள ஒவ்வொரு கோப்பும் browser-ஐப் பெற்று addCommand மூலம் தனிப்பயன் கட்டளைகளைப் பதிவுசெய்யும் ஒரு செயல்பாட்டை default-export செய்கிறது. அமர்வு திறக்கும்போது helpers ஏற்றப்படுகின்றன, மேலும் ஏற்றுமதி செய்யப்பட்ட சோதனையில் அவை தனிப்பயன் கட்டளைகளாக மாறுகின்றன.

```sh
npx wdio session helpers
```

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--reload` | helpers-ஐ மீண்டும் import செய் |

**எடுத்துக்காட்டுகள்**

```sh
# helpers மற்றும் அவை சேர்க்கும் கட்டளைகளைப் பட்டியலிடு
npx wdio session helpers

# ஒரு helper-இல் செய்த மாற்றங்களை ஏற்றிக்கொள்
npx wdio session helpers --reload
```

இதையும் காண்க: [`exec`](#exec), [`export`](#export).

## `snapshot`

refs உடன் கூடிய அணுகல்தன்மை (accessibility) ஸ்னாப்ஷாட். வலை, நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

அணுகல்தன்மை மரத்தை, ஒரு வரிக்கு ஒரு node என அச்சிடுகிறது, எ.கா. `button "Add to cart" [ref=e3]`. click, fill, get மற்றும் பிற செயல்களுக்கு ஒரு ref-ஐ அனுப்பவும். உறுப்பு இருக்கும் வரை refs செல்லுபடியாகும்; நீக்கப்பட்ட உறுப்பின் மீதான செயல் REF_STALE உடன் தோல்வியடையும்.

ஒவ்வொரு ஸ்னாப்ஷாட்டும் artifacts கோப்பகத்தில் எழுதப்படுகிறது. --max-chars-ஐ விட நீளமான வெளியீடு பகுதிகளாக அச்சிடப்படுகிறது: முதல் பகுதி, பிறகு அடுத்த பகுதிக்கான `--offset <line>`. `find` அனைத்தையும் தேடுகிறது.

உரை அமைப்பும் --json வடிவமும் சோதனை நிலையில் உள்ளன, ஒரு minor வெளியீட்டில் மாறலாம். ref தொடரியலும் ref-ஐ ஏற்கும் செயல்களும் நிலையாக இருக்கும்.

`--diff` முழு மரத்திற்குப் பதிலாக, முந்தைய ஸ்னாப்ஷாட்டுக்கு (`diff` பயன்படுத்தும் baseline) எதிரான ஒரு unified diff-ஐ அச்சிடுகிறது. அதற்கு அந்த ஸ்னாப்ஷாட்டின் அதே --scope, -i, --all மற்றும் --urls தேவை, இல்லையெனில் முழு மரம் அச்சிடப்படும். 1-க்கு மேற்பட்ட --offset மற்றும் வலை --viewport பயன்பாட்டுப் பிழைகள் ஆகும். --max-chars-ஐ விட நீளமான diff ஒரு வரியில் வெட்டப்பட்டு ஸ்னாப்ஷாட் கோப்பின் பெயரைக் குறிப்பிடும். முந்தைய ஸ்னாப்ஷாட் இல்லாவிட்டால் முழு மரம் அச்சிடப்படும். கோப்பில் எப்போதும் முழு ஸ்னாப்ஷாட் எழுதப்படும்.

```sh
npx wdio session snapshot
```

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--depth <n>` | அதிகபட்ச ஆழம் |
| `--scope <value>` | இந்த ref அல்லது selector-க்குக் கீழே உள்ளதை மட்டும் ஸ்னாப்ஷாட் எடு |
| `-i, --interactive` | interactive உறுப்புகள் மட்டும் |
| `--all` | மறைந்த உறுப்புகளையும் சேர் |
| `--boxes` | bounding boxes-ஐ இணை |
| `--viewport` | viewport-இல் உள்ளது மட்டும் (வலை: diff baseline-ஐப் புதுப்பிக்காது) |
| `--selectors` | ஒவ்வொரு ref வரியையும் அதன் சிறந்த selector உடன் முடி |
| `--diff` | முந்தைய ஸ்னாப்ஷாட்டிலிருந்து மாறியதை மட்டும் unified diff ஆக அச்சிடு |
| `--compact` | உள்ளடக்கம் இல்லாத பெயரற்ற nodes-ஐ நீக்கு |
| `-u, --urls` | இணைப்பு hrefs-ஐச் சேர் |
| `--file-only` | கோப்பை மட்டும் எழுது |
| `--max-chars <n>` | ஒரு நேரத்தில் இத்தனை எழுத்துகள் வரை அச்சிடு (இயல்புநிலை 8000) |
| `--offset <n>` | நீண்ட ஸ்னாப்ஷாட்டின் அடுத்த பகுதிக்காக, இந்த வரியிலிருந்து அச்சிடு |

**எடுத்துக்காட்டுகள்**

```sh
# interactive உறுப்புகள் மட்டும், வழக்கமான முதல் பார்வை
npx wdio session snapshot -i

# இணைப்பு இலக்குகளுடன் முழுப் பக்கம்
npx wdio session snapshot --compact --urls

# பக்கத்தின் ஒரு பகுதி மட்டும்
npx wdio session snapshot --scope "#checkout" --depth 4

# இப்போது திரையில் உள்ளது
npx wdio session snapshot --viewport -i

# சோதனையில் வைக்க ஒவ்வொரு ref-உடனும் ஒரு selector
npx wdio session snapshot --selectors -i

# செயல்படு, பிறகு மீண்டும் பார்
npx wdio session click e3 && npx wdio session snapshot -i

# செயல்படு, பிறகு மாறியதை மட்டும் பார்
npx wdio session click e3 && npx wdio session snapshot -i --diff
```

இதையும் காண்க: [`find`](#find), [`diff`](#diff), [`screenshot`](#screenshot).

## `read`

பக்கத்தின் உரையை Markdown ஆகப் படி. வலைக்குப் பொருந்தும்.

தலைப்புகள், பத்திகள், பட்டியல் உருப்படிகள், அட்டவணை வரிசைகள் மற்றும் அவற்றின் URL உடன் இணைப்புகள் — பக்கம் முதன்மை உள்ளடக்கத்தைக் குறித்திருந்தால் (main, article) அதிலிருந்து, இல்லையெனில் முழுப் பக்கத்திலிருந்து; வழிசெலுத்தல், அடிக்குறிப்புகள் மற்றும் மறைந்த உரை விடப்படும். --max-chars-இல் (இயல்புநிலை 6000) வெட்டப்படும்; அடுத்த பகுதியை எந்த --offset படிக்கும் என்பதை வெட்டு குறிப்பிடும். --scope உடன், அந்தப் பகுதி பார்வைக்கு scroll செய்யப்படும். "பக்கம் என்ன சொல்கிறது" என்பதற்குப் பதிலளிக்க இதைப் பயன்படுத்தவும்; செயல்படுவதற்கான refs-க்கு snapshot அல்லது find பயன்படுத்தவும்.

```sh
npx wdio session read
```

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--scope <value>` | இந்த ref அல்லது selector-க்குக் கீழே உள்ளதை மட்டும் படி |
| `--max-chars <n>` | இத்தனை எழுத்துகள் வரை அச்சிடு (இயல்புநிலை 6000) |
| `--offset <n>` | நீண்ட பக்கத்தின் அடுத்த பகுதிக்காக, உரையின் இந்த எழுத்திலிருந்து தொடங்கு |

**எடுத்துக்காட்டுகள்**

```sh
# முதன்மை உள்ளடக்கத்தைப் படி
npx wdio session read

# ஒரு பகுதியைப் படி
npx wdio session read --scope e12
```

இதையும் காண்க: [`find`](#find), [`snapshot`](#snapshot), [`get`](#get).

## `find`

புதிய ஸ்னாப்ஷாட்டில் உரையைத் தேடு. வலை, நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

புதிய ஸ்னாப்ஷாட்டை எடுத்து, ஒவ்வொரு பொருத்தத்தையும் அதைச் சுற்றியுள்ள node உடன் (எ.கா. முழுப் பட்டியல் உருப்படி, எனவே பொருத்தத்திற்கு அருகிலுள்ள மதிப்பும் சேர்க்கப்படும்), வரி எண்கள் மற்றும் refs உடன் அச்சிட்டு, முதல் பொருத்தத்தைப் பார்வைக்கு scroll செய்கிறது. பொருத்துதல் எழுத்து வடிவத்தைப் (case) புறக்கணிக்கிறது, பிறகு இடைவெளிகளைப் புறக்கணிக்கிறது ("SO2" என்பது "SO 2"-ஐக் கண்டறியும்), பிறகு அனைத்துச் சொற்களையும் அவற்றை ஒத்த சொற்களையும் தேடுகிறது. பக்கத்தின் மறைந்த பகுதிகளில் மட்டும் உள்ள உரை (மூடிய மெனுக்கள், tabs, "Show more") அவ்வாறே பட்டியலிடப்படும். பெரிய பக்கத்தின் முழு ஸ்னாப்ஷாட்டைப் படிப்பதை விடச் செலவு குறைவு. -A/-B/-C ஆகியவை grep போல, அதற்குப் பதிலாக சாதாரண வரிச் சூழலை அச்சிடுகின்றன.

```sh
npx wdio session find <text>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `text` | ஆம் | தேட வேண்டிய உரை |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--regex` | உரையை ஒரு regular expression ஆகக் கருது |
| `--scope <value>` | இந்த ref அல்லது selector-க்குக் கீழே மட்டும் தேடு |
| `-C, --context <n>` | சுற்றியுள்ள node-க்குப் பதிலாக முன்னும் பின்னும் உள்ள சூழல் வரிகள் |
| `-A, --after-context <n>` | ஒவ்வொரு பொருத்தத்திற்கும் பிறகான சூழல் வரிகள் |
| `-B, --before-context <n>` | ஒவ்வொரு பொருத்தத்திற்கும் முந்தைய சூழல் வரிகள் |
| `--offset <n>` | வெளியீடு வெட்டப்படும்போது அடுத்தவற்றுக்காக, இத்தனை பொருத்தங்களைத் தவிர் |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு பொத்தானின் ref-ஐக் கண்டறி
npx wdio session find "Add to cart"

# ஒவ்வொரு இணைப்பையும் பட்டியலிடு
npx wdio session find "^\s*link" --regex --context 0
```

இதையும் காண்க: [`snapshot`](#snapshot), [`wait`](#wait).

## `diff`

புதிய ஸ்னாப்ஷாட்டை முந்தையதுடன் ஒப்பிடு (diff). வலை, நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

கடைசி ஸ்னாப்ஷாட்டிலிருந்து மாறியவற்றின் unified diff-ஐ, அல்லது "No changes" என்பதை அச்சிடுகிறது. முதல் அழைப்பு ஒரு baseline-ஐச் சேமிக்கிறது. முழுப் பக்கத்தையும் மீண்டும் படிக்காமல் ஒரு செயல் என்ன செய்தது என்பதைப் பார்க்க, அந்தச் செயலுக்குப் பிறகு இதைப் பயன்படுத்தவும். வலையில், `--viewport` இல்லாமல் எடுக்கப்பட்ட கடைசி ஸ்னாப்ஷாட்டே baseline ஆகும்.

```sh
npx wdio session diff
```

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--baseline <value>` | ஒப்பிட வேண்டிய ஸ்னாப்ஷாட் கோப்பு |
| `--scope <value>` | `snapshot --scope` போல, இந்த ref அல்லது selector-க்குள் மட்டும் ஸ்னாப்ஷாட் எடு |
| `--interactive` | `snapshot -i` போல, interactive உறுப்புகள் மட்டும் |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு click எதை மாற்றியது என்று பார்
npx wdio session click e7 && npx wdio session diff

# சேமிக்கப்பட்ட ஸ்னாப்ஷாட்டுடன் ஒப்பிடு
npx wdio session diff --baseline before.yml
```

இதையும் காண்க: [`snapshot`](#snapshot), [`find`](#find).

## `screenshot`

viewport, ஒரு உறுப்பு அல்லது முழுப் பக்கத்தின் PNG-ஐச் சேமி. வலை, நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

கோப்புப் பாதையையும் படத்தின் அளவையும் அச்சிடுகிறது. கேள்வி தளவமைப்பு அல்லது தோற்றம் பற்றியதாக இருக்கும்போது ஸ்கிரீன்ஷாட் எடுக்கவும்; உரை மற்றும் நிலையை `snapshot` மற்றும் `get` மூலம் படிக்கவும்.

```sh
npx wdio session screenshot [target]
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `target` | இல்லை | படம்பிடிக்க வேண்டிய உறுப்பின் ref அல்லது selector |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--full` | முழுப் பக்கம் (வலை) |
| `--path <value>` | வெளியீட்டுக் கோப்பு |

**எடுத்துக்காட்டுகள்**

```sh
# viewport-ஐப் படம்பிடி
npx wdio session screenshot

# ஒரு உறுப்பைப் படம்பிடி
npx wdio session screenshot e5 --path card.png

# முழுப் பக்கத்தையும் படம்பிடி
npx wdio session screenshot --full
```

இதையும் காண்க: [`visual`](#visual), [`pdf`](#pdf), [`snapshot`](#snapshot).

## `pdf`

தற்போதைய பக்கத்தை PDF ஆகச் சேமி. வலைக்குப் பொருந்தும்.

`browser.savePDF`-ஐ அழைக்கிறது. BiDi அமர்வு Chrome, Edge மற்றும் Firefox-இல், headed அல்லது headless நிலையில், `browsingContext.print` மூலம் அச்சிடுகிறது. Classic அமர்வு `printPage`-ஐப் பயன்படுத்துகிறது; பழைய Chrome இதை headless நிலையில் மட்டுமே ஆதரிக்கிறது.

```sh
npx wdio session pdf [file]
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `file` | இல்லை | வெளியீட்டுக் கோப்பு (.pdf-இல் முடிய வேண்டும்) |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--path <value>` | வெளியீட்டுக் கோப்பு (.pdf-இல் முடிய வேண்டும்) |

**எடுத்துக்காட்டுகள்**

```sh
# தற்போதைய கோப்பகத்தில் report.pdf-ஐ எழுது
npx wdio session pdf report.pdf
```

இதையும் காண்க: [`screenshot`](#screenshot).

## `source`

பக்கத்தின் HTML அல்லது செயலியின் XML-ஐச் சேமி. வலை, நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

கோப்பை எழுதி அதன் பாதையையும் அளவையும் அச்சிடுகிறது. ஒரு selector-க்கான attributes போன்ற உங்களுக்குத் தேவையானதை ஸ்னாப்ஷாட் மறைக்கும்போது இதைப் பயன்படுத்தவும்.

```sh
npx wdio session source
```

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--path <value>` | வெளியீட்டுக் கோப்பு |

**எடுத்துக்காட்டுகள்**

```sh
# HTML-ஐ உங்கள் அருகிலேயே சேமி
npx wdio session source --path page.html
```

இதையும் காண்க: [`snapshot`](#snapshot), [`get`](#get).

## `get`

text, html, value, ஒரு attribute, தலைப்பு, URL, எண்ணிக்கை அல்லது box-ஐப் படி. வலைக்குப் பொருந்தும்.

மதிப்பை அச்சிட்டு, பிறகு அது இயக்கிய WebdriverIO குறியீட்டை (`→ …`) அச்சிடுகிறது. மதிப்பை மட்டும் அச்சிட -q அனுப்பவும், எ.கா. அதை ஒரு shell மாறியில் பிடிக்க. ஒரு மதிப்புக்கு assertion எழுதும் முன் அதைப் படிக்கவும்.

```sh
npx wdio session get <sub> [target] [name]
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `sub` | ஆம் | text \| html \| value \| attr \| title \| url \| count \| box |
| `target` | இல்லை | ref அல்லது selector (title மற்றும் url-க்குப் பயன்படுத்தப்படாது) |
| `name` | இல்லை | attribute பெயர் (attr-க்கு மட்டும்) |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு ref-இன் உரை
npx wdio session get text e1

# தற்போதைய URL
npx wdio session get url

# shell மாறிக்காக, மதிப்பு மட்டும்
url=$(npx wdio session get url -q)

# ஒரு இணைப்பின் href
npx wdio session get attr e3 href

# எத்தனை உறுப்புகள் பொருந்துகின்றன
npx wdio session get count "aria/Remove"
```

இதையும் காண்க: [`is`](#is), [`wait`](#wait), [`exec`](#exec).

## `is`

ஒரு உறுப்பு தெரிகிறதா, இயக்கத்தில் உள்ளதா அல்லது தேர்வு செய்யப்பட்டுள்ளதா என்று சரிபார். வலைக்குப் பொருந்தும்.

true அல்லது false-ஐ அச்சிட்டு, பிறகு அது இயக்கிய WebdriverIO குறியீட்டை அச்சிடுகிறது; மதிப்பை மட்டும் அச்சிட -q அனுப்பவும். இரண்டு நிலையிலும் வெளியேறும் குறியீடு 0 ஆகும்.

```sh
npx wdio session is <sub> <target>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `sub` | ஆம் | visible \| enabled \| checked |
| `target` | ஆம் | ref அல்லது selector |

**எடுத்துக்காட்டுகள்**

```sh
# true அல்லது false-ஐ அச்சிடு
npx wdio session is visible e1

# ஒரு பொத்தானை அதன் லேபிள் மூலம் சரிபார்
npx wdio session is enabled "aria/Place order"
```

இதையும் காண்க: [`get`](#get), [`wait`](#wait).

## `logs`

கடைசி அழைப்பிலிருந்து console, பக்கப் பிழை, நெட்வொர்க் மற்றும் சாதனப் பதிவுகளை அச்சிடு. வலை, நேட்டிவ் மொபைல் ஆகியவற்றுக்குப் பொருந்தும்.

ஒவ்வொரு அழைப்பும் ஒரு read cursor-ஐ முன்னகர்த்துகிறது, எனவே அடுத்த அழைப்பு புதிய பதிவுகளை மட்டுமே காட்டும். ஒரு செயல் ஏற்படுத்திய பிழைகளைப் பார்க்க அந்தச் செயலுக்குப் பிறகு இதை இயக்கவும்.

```sh
npx wdio session logs
```

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--errors` | பிழைகள் மட்டும் |
| `--network` | நெட்வொர்க் பதிவுகள் மட்டும் |
| `--since <value>` | இந்தக் காலத்தை விடப் புதிய பதிவுகள் மட்டும் (எ.கா. 30s) |
| `--peek` | read cursor-ஐ முன்னகர்த்தாதே |
| `--source <browser\|driver\|logcat\|syslog\|main>` | பதிவு மூலம் |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு click ஏற்படுத்திய பிழைகள்
npx wdio session click e4 && npx wdio session logs --errors

# சமீபத்திய பதிவுகள், அடுத்த அழைப்புக்காக அவற்றை வைத்திரு
npx wdio session logs --since 30s --peek
```

இதையும் காண்க: [`requests`](#requests).

## `navigate`

ஒரு URL-ஐத் திற. வலைக்குப் பொருந்தும்.

`example.com`, முழு URLகள் மற்றும் baseUrl-ஐச் சார்ந்த பாதைகளை ஏற்கிறது. முதலில் எந்த frame-இலிருந்தும் வெளியேறுகிறது. புதிய URL மற்றும் தலைப்பை அச்சிடுகிறது.

```sh
npx wdio session navigate <url>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `url` | ஆம் | URL (சார்பு URLகள் baseUrl-ஐப் பயன்படுத்துகின்றன) |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு பக்கத்திற்குச் சென்று அதைப் பார்
npx wdio session navigate /cart && npx wdio session snapshot -i

# மற்றொரு தளத்தைத் திற
npx wdio session navigate example.com
```

இதையும் காண்க: [`back`](#back), [`reload`](#reload), [`wait`](#wait).

## `back`

பின்னே செல். வலைக்குப் பொருந்தும்.

```sh
npx wdio session back
```

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு பக்கம் பின்னே செல்
npx wdio session back
```

இதையும் காண்க: [`forward`](#forward), [`navigate`](#navigate).

## `forward`

முன்னே செல். வலைக்குப் பொருந்தும்.

```sh
npx wdio session forward
```

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு பக்கம் முன்னே செல்
npx wdio session forward
```

இதையும் காண்க: [`back`](#back), [`navigate`](#navigate).

## `reload`

பக்கத்தை மீண்டும் ஏற்று. வலைக்குப் பொருந்தும்.

```sh
npx wdio session reload
```

**எடுத்துக்காட்டுகள்**

```sh
# மீண்டும் ஏற்றி, நெட்வொர்க் அமைதியாகும் வரை காத்திரு
npx wdio session reload && npx wdio session wait --load networkidle
```

இதையும் காண்க: [`navigate`](#navigate), [`wait`](#wait).

## `wait`

ஒரு உறுப்பு, உரை, URL, ஏற்ற நிலை, நிபந்தனை அல்லது சில மில்லிவினாடிகளுக்காகக் காத்திரு. வலைக்குப் பொருந்தும்.

இவற்றில் சரியாக ஒன்றை அனுப்பவும்: ஒரு ref அல்லது selector, --text, --url, --load, --fn, அல்லது மில்லிவினாடிகள். --limit-க்குப் பிறகு வெளியேறும் குறியீடு 1 உடன் தோல்வியடையும்.

இங்கும், ஒரு சங்கிலியில் `sleep`-க்குப் பதிலாகவும், இடைநிறுத்தத்தை விட ஒரு நிபந்தனையை விரும்பவும். 30 வினாடிகளுக்கு மேற்பட்ட இடைநிறுத்தம் மறுக்கப்படும்.

```sh
npx wdio session wait [target]
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `target` | இல்லை | ref, selector அல்லது மில்லிவினாடிகள் |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--text <value>` | பக்கத்தில் இந்த உரை இருக்கும் வரை காத்திரு |
| `--url <value>` | URL பொருந்தும் வரை காத்திரு (substring, அல்லது * மற்றும் ** globs) |
| `--load <value>` | domcontentloaded, load அல்லது networkidle |
| `--fn <value>` | இந்த JavaScript வெளிப்பாடு true ஆகும் வரை காத்திரு |
| `--state <value>` | இலக்குடன்: visible (இயல்புநிலை), hidden, enabled அல்லது disabled |
| `--limit <n>` | காத்திருக்க வேண்டிய மில்லிவினாடிகள் (இயல்புநிலை 10000) |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு ref தெரியும் வரை காத்திரு
npx wdio session wait e1

# ஒரு spinner மறையும் வரை காத்திரு
npx wdio session wait "aria/Loading" --state hidden

# செயல்படு, முடிவுக்காகக் காத்திரு, மீண்டும் பார்
npx wdio session click e3 && npx wdio session wait --text "Cart (1)" && npx wdio session snapshot -i

# ஒரு URL-க்காகக் காத்திரு
npx wdio session wait --url "**/dashboard"

# எந்தக் கோரிக்கையும் நடைபெறாத வரை காத்திரு
npx wdio session wait --load networkidle

# 500ms இடைநிறுத்து
npx wdio session wait 500
```

இதையும் காண்க: [`find`](#find), [`is`](#is), [`get`](#get).

## `click`

ஒரு உறுப்பை click செய். வலை, நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

எது click செய்யப்பட்டது என்பதையும், click வழிசெலுத்தியிருந்தால் புதிய URL-ஐயும் அச்சிடுகிறது. அடுத்த பக்கத்தில் refs-ஐப் பயன்படுத்தும் முன் புதிய ஸ்னாப்ஷாட்டை எடுக்கவும். மறைந்த அல்லது மூடப்பட்ட உறுப்பு, எது வழியில் உள்ளது என்பதைக் குறிப்பிட்டு உடனே தோல்வியடையும். ref இல்லாதவற்றுக்கு, canvas அல்லது map போன்றவற்றுக்கு, `x,y` viewport-இன் ஒரு புள்ளியை (ஸ்கிரீன்ஷாட்டில் உள்ளது போல மேல் இடதிலிருந்து பிக்சல்கள்) click செய்கிறது.

```sh
npx wdio session click <target>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | ref (e12), WebdriverIO selector, அல்லது x,y viewport ஆயத்தொலைவுகள் |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--double` | இரட்டை click |
| `--right` | வலது click |
| `--new-tab` | இணைப்பை புதிய tab-இல் திறந்து அதற்கு மாறு |

**எடுத்துக்காட்டுகள்**

```sh
# சமீபத்திய ஸ்னாப்ஷாட்டிலிருந்து ஒரு ref-ஐ click செய்
npx wdio session click e3

# accessible பெயர் மூலம் click செய்
npx wdio session click "aria/Add to cart"

# click செய், காத்திரு, மீண்டும் பார்
npx wdio session click e3 && npx wdio session wait --load networkidle && npx wdio session snapshot -i

# ஒரு இணைப்பை புதிய tab-இல் திற
npx wdio session click e8 --new-tab

# viewport-இன் ஒரு புள்ளியை click செய், எ.கா. ஒரு map-இல்
npx wdio session click 320,480
```

இதையும் காண்க: [`tap`](#tap), [`fill`](#fill), [`wait`](#wait), [`snapshot`](#snapshot).

## `tap`

ஒரு உறுப்பை tap செய் (மொபைல்). நேட்டிவ் மொபைலுக்குப் பொருந்தும்.

```sh
npx wdio session tap <target>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | ref (e12) அல்லது WebdriverIO selector |

**எடுத்துக்காட்டுகள்**

```sh
# சமீபத்திய ஸ்னாப்ஷாட்டிலிருந்து ஒரு ref-ஐ tap செய்
npx wdio session tap e2
```

இதையும் காண்க: [`click`](#click), [`long-press`](#long-press), [`swipe`](#swipe).

## `fill`

ஒரு input-இன் மதிப்பை மாற்று. வலை, நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

முதலில் புலத்தை அழிக்கிறது. focus உள்ள எதிலும் தட்டச்சு செய்ய `type` பயன்படுத்தவும்; Enter போன்ற விசைகளை அனுப்ப `press` பயன்படுத்தவும்.

```sh
npx wdio session fill <target> <text..>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | ref (e12) அல்லது WebdriverIO selector |
| `text` | ஆம் | உரை (இலக்குக்குப் பின் உள்ள சொற்கள் இடைவெளிகளுடன் இணைக்கப்படுகின்றன) |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு புலத்தை நிரப்பு
npx wdio session fill e2 ada@example.com

# ஒரு படிவத்தை நிரப்பிச் சமர்ப்பி
npx wdio session fill e2 ada@example.com && npx wdio session fill e4 secret && npx wdio session press Enter
```

இதையும் காண்க: [`type`](#type), [`press`](#press), [`select`](#select), [`check`](#check).

## `type`

ஒரு உறுப்பில் அல்லது focus உள்ள உறுப்பில் தட்டச்சு செய். வலை, நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

எதையும் அழிக்காமல் உரையை விசை அழுத்தங்களாக அனுப்புகிறது: `type e2 Ada` e2-இல் தட்டச்சு செய்கிறது, `type Ada` focus உள்ள எதிலும் தட்டச்சு செய்கிறது. ஒரு மதிப்பை மாற்ற `fill` பயன்படுத்தவும்.

```sh
npx wdio session type <text..>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `text` | ஆம் | உரை (சொற்கள் இடைவெளிகளுடன் இணைக்கப்படுகின்றன). focus உள்ள உறுப்புக்குப் பதிலாக ஒரு குறிப்பிட்ட உறுப்பில் தட்டச்சு செய்ய ஒரு ref உடன் தொடங்கவும், எ.கா. `type e2 Ada` |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு புலத்தில் தட்டச்சு செய்
npx wdio session type e5 hello

# focus உள்ள எதிலும் தட்டச்சு செய்
npx wdio session focus e5 && npx wdio session type "hello"
```

இதையும் காண்க: [`fill`](#fill), [`press`](#press), [`focus`](#focus).

## `press`

விசைகளை அழுத்து, எ.கா. Enter, Control+a. வலை, நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

விசைகளை + மூலம் இணைக்கவும். பெயர்கள் எழுத்து வடிவத்தைப் (case) புறக்கணிக்கின்றன; ctrl, cmd, esc, up, down, left மற்றும் right ஆகியவை குறுகிய வடிவங்களாக ஏற்கப்படுகின்றன.

```sh
npx wdio session press <keys>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `keys` | ஆம் | விசைச் சேர்க்கை |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--times <n>` | இத்தனை முறை அழுத்து (100 வரை), எ.கா. ஒரு slider-ஐ நகர்த்த |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு படிவத்தைச் சமர்ப்பி
npx wdio session press Enter

# focus உள்ள slider-ஐ ஐந்து படிகள் நகர்த்து
npx wdio session press ArrowRight --times 5

# அனைத்தையும் தேர்ந்தெடு
npx wdio session press Control+a

# focus-ஐப் பின்னோக்கி நகர்த்து
npx wdio session press Shift+Tab
```

இதையும் காண்க: [`type`](#type), [`fill`](#fill).

## `select`

ஒரு `<select>`-இன் விருப்பத்தைத் தேர்ந்தெடு. வலைக்குப் பொருந்தும்.

```sh
npx wdio session select <target> <value>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | ref (e12) அல்லது WebdriverIO selector |
| `value` | ஆம் | விருப்பத்தின் உரை, மதிப்பு அல்லது index |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--by <text\|value\|index>` | விருப்பத்தை எவ்வாறு பொருத்துவது (இயல்புநிலை text) |

**எடுத்துக்காட்டுகள்**

```sh
# தெரியும் உரை மூலம் தேர்ந்தெடு
npx wdio session select e6 Germany

# மதிப்பு மூலம் தேர்ந்தெடு
npx wdio session select e6 de --by value
```

இதையும் காண்க: [`fill`](#fill), [`check`](#check).

## `upload`

ஒரு file input-ஐ அமை. வலைக்குப் பொருந்தும்.

பாதை உங்கள் பணிக் கோப்பகத்தைச் சார்ந்தது. picker-ஐத் திறக்கும் பொத்தானை அல்ல, `<input type="file">`-ஐயே இலக்காகக் கொள்ளவும்.

```sh
npx wdio session upload <target> <file>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | ref (e12) அல்லது WebdriverIO selector |
| `file` | ஆம் | பதிவேற்ற வேண்டிய கோப்பு |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு கோப்பை இணை
npx wdio session upload e9 ./fixtures/avatar.png
```

இதையும் காண்க: [`fill`](#fill).

## `hover`

pointer-ஐ ஒரு உறுப்பின் மேல் நகர்த்து. வலை, நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

```sh
npx wdio session hover <target>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | ref (e12) அல்லது WebdriverIO selector |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு hover மெனுவைத் திறந்து அதைப் பார்
npx wdio session hover e4 && npx wdio session snapshot -i
```

இதையும் காண்க: [`click`](#click).

## `focus`

ஒரு உறுப்புக்கு focus கொடு. வலைக்குப் பொருந்தும்.

```sh
npx wdio session focus <target>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | ref (e12) அல்லது WebdriverIO selector |

**எடுத்துக்காட்டுகள்**

```sh
# `type`-க்கு முன் ஒரு புலத்திற்கு focus கொடு
npx wdio session focus e5
```

இதையும் காண்க: [`type`](#type), [`press`](#press).

## `check`

ஒரு checkbox அல்லது radio-வைத் தேர்வு செய். வலைக்குப் பொருந்தும்.

ஏற்கனவே தேர்வு செய்யப்பட்டிருந்தால் எதுவும் செய்யாது; இறுதியில் தேர்வு செய்யப்பட்ட நிலையில் இல்லாவிட்டால் தோல்வியடையும்.

```sh
npx wdio session check <target>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | ref (e12) அல்லது WebdriverIO selector |

**எடுத்துக்காட்டுகள்**

```sh
# விதிமுறைகளை ஏற்றுக்கொள்
npx wdio session check e7
```

இதையும் காண்க: [`uncheck`](#uncheck), [`is`](#is).

## `uncheck`

ஒரு checkbox-இன் தேர்வை நீக்கு. வலைக்குப் பொருந்தும்.

ஏற்கனவே தேர்வு நீக்கப்பட்டிருந்தால் எதுவும் செய்யாது. தேர்ந்தெடுக்கப்பட்ட radio பொத்தானின் தேர்வை நீக்க முடியாது.

```sh
npx wdio session uncheck <target>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | ref (e12) அல்லது WebdriverIO selector |

**எடுத்துக்காட்டுகள்**

```sh
# செய்திமடலிலிருந்து விலகு
npx wdio session uncheck e7
```

இதையும் காண்க: [`check`](#check), [`is`](#is).

## `drag`

ஒரு உறுப்பை மற்றொன்றின் மீது இழு. வலை, நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

```sh
npx wdio session drag <from> <to>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `from` | ஆம் | இழுக்க வேண்டிய ref அல்லது selector |
| `to` | ஆம் | விட வேண்டிய இடத்தின் ref அல்லது selector |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு அட்டையை மற்றொரு நெடுவரிசைக்கு நகர்த்து
npx wdio session drag e3 e9
```

இதையும் காண்க: [`scroll`](#scroll).

## `scroll`

ஒரு உறுப்பைப் பார்வைக்குக் கொண்டுவர அல்லது பக்கத்தை scroll செய். வலைக்குப் பொருந்தும்.

இலக்கு இல்லாமல், 600px கீழே scroll செய்கிறது. தாமதமாக ஏற்றப்படும் (lazy-loaded) உள்ளடக்கம் அடுத்த ஸ்னாப்ஷாட்டில் தோன்றும்.

```sh
npx wdio session scroll [target]
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `target` | இல்லை | ref, selector, up, down, top அல்லது bottom |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--px <n>` | up/down-க்கான பிக்சல்கள் (இயல்புநிலை 600) |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு உறுப்பைப் பார்வைக்குக் கொண்டுவா
npx wdio session scroll e40

# மேலும் முடிவுகளை ஏற்றி அவற்றைப் பார்
npx wdio session scroll bottom && npx wdio session snapshot -i

# இரண்டு திரைகள் scroll செய்
npx wdio session scroll down --px 1200
```

இதையும் காண்க: [`swipe`](#swipe), [`snapshot`](#snapshot).

## `swipe`

திரையை swipe செய் (மொபைல்). நேட்டிவ் மொபைலுக்குப் பொருந்தும்.

```sh
npx wdio session swipe <direction>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `direction` | ஆம் | up \| down \| left \| right |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--percent <n>` | swipe நீளம் 0..1 |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு பட்டியலை scroll செய்து அதைப் பார்
npx wdio session swipe up && npx wdio session snapshot
```

இதையும் காண்க: [`scroll`](#scroll), [`tap`](#tap).

## `long-press`

ஒரு உறுப்பை நீண்ட நேரம் அழுத்து (மொபைல்). நேட்டிவ் மொபைலுக்குப் பொருந்தும்.

```sh
npx wdio session long-press <target>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | ref (e12) அல்லது WebdriverIO selector |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--duration <n>` | மில்லிவினாடிகள் |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு context மெனுவைத் திற
npx wdio session long-press e4 --duration 1500
```

இதையும் காண்க: [`tap`](#tap).

## `tabs`

tabs-ஐப் பட்டியலிடு, திற, மாறு அல்லது மூடு. வலைக்குப் பொருந்தும்.

துணைக்கட்டளை இல்லாமல், tabs-ஐ அவற்றின் index உடன் பட்டியலிடுகிறது; தற்போதையது குறிக்கப்படும். `new` ஒரு tab-ஐத் திறந்து அதற்கு மாறுகிறது. `switch` மற்றும் `close` ஒரு index அல்லது handle-ஐ ஏற்கின்றன.

```sh
npx wdio session tabs [sub] [arg]
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `sub` | இல்லை | switch \| new \| close |
| `arg` | இல்லை | index, handle அல்லது URL |

**எடுத்துக்காட்டுகள்**

```sh
# tabs-ஐப் பட்டியலிடு
npx wdio session tabs

# ஒரு tab-ஐத் திற
npx wdio session tabs new http://localhost:3000/help

# முதல் tab-க்குத் திரும்பு
npx wdio session tabs switch 0

# இரண்டாவது tab-ஐ மூடு
npx wdio session tabs close 1
```

இதையும் காண்க: [`windows`](#windows), [`frame`](#frame).

## `windows`

சாளரங்களைப் பட்டியலிடு அல்லது மாறு. வலை, நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

```sh
npx wdio session windows [sub] [arg]
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `sub` | இல்லை | switch |
| `arg` | இல்லை | index அல்லது handle |

**எடுத்துக்காட்டுகள்**

```sh
# சாளரங்களைப் பட்டியலிடு
npx wdio session windows

# இரண்டாவது சாளரத்திற்கு மாறு
npx wdio session windows switch 1
```

இதையும் காண்க: [`tabs`](#tabs).

## `frame`

ஒரு iframe-க்குள், parent-க்கு அல்லது top-க்கு மாறு. வலைக்குப் பொருந்தும்.

பக்க ஸ்னாப்ஷாட் ஏற்கனவே அதன் iframes-இன் உள்ளடக்கத்தை, செயல்கள் நேரடியாகப் பயன்படுத்தும் refs உடன் காட்டுகிறது; எனவே ஒரு frame-க்குள் சிறிது நேரம் வேலை செய்ய அல்லது ஸ்னாப்ஷாட் சுருக்கிய ஒரு frame-ஐப் பார்க்க மட்டுமே `frame` தேவை. நீங்கள் திரும்ப மாறும் வரை ஸ்னாப்ஷாட்களும் செயல்களும் தற்போதைய frame-க்குப் பொருந்தும். `navigate` மேல்நிலை ஆவணத்திற்குத் திரும்புகிறது.

```sh
npx wdio session frame <target>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | ref, selector, parent அல்லது top |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு iframe-க்குள் நுழைந்து உள்ளே பார்
npx wdio session frame e12 && npx wdio session snapshot -i

# பக்கத்திற்குத் திரும்பு
npx wdio session frame top
```

இதையும் காண்க: [`tabs`](#tabs), [`snapshot`](#snapshot).

## `contexts`

native/webview contexts-ஐப் பட்டியலிடு அல்லது மாறு. நேட்டிவ் மொபைலுக்குப் பொருந்தும்.

```sh
npx wdio session contexts [sub] [name]
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `sub` | இல்லை | switch |
| `name` | இல்லை | context பெயர் |

**எடுத்துக்காட்டுகள்**

```sh
# NATIVE_APP மற்றும் WEBVIEW contexts-ஐப் பட்டியலிடு
npx wdio session contexts

# webview-ஐ இயக்கு
npx wdio session contexts switch WEBVIEW_com.example.shop
```

இதையும் காண்க: [`snapshot`](#snapshot).

## `dialog`

திறந்திருக்கும் dialog-ஐ ஏற்றுக்கொள், நிராகரி அல்லது அதன் நிலையைத் தெரிவி. வலை, நேட்டிவ் மொபைல் ஆகியவற்றுக்குப் பொருந்தும்.

திறந்திருக்கும் alert, confirm அல்லது prompt மற்ற செயல்களைத் தடுக்கிறது; அவை இதை இயக்கும்படி ஒரு குறிப்புடன் தோல்வியடையும்.

```sh
npx wdio session dialog <sub>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `sub` | ஆம் | accept \| dismiss \| status |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--text <value>` | prompt உரை (accept-க்கு மட்டும்) |

**எடுத்துக்காட்டுகள்**

```sh
# திறந்திருக்கும் dialog-ஐக் காட்டு
npx wdio session dialog status

# உறுதிப்படுத்து
npx wdio session dialog accept

# ஒரு prompt-க்குப் பதிலளி
npx wdio session dialog accept --text "Ada"
```

இதையும் காண்க: [`click`](#click).

## `app`

ஒரு செயலியைத் தொடங்கு, நிறுத்து, நிறுவு அல்லது வினவு. நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

```sh
npx wdio session app <sub> <id>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `sub` | ஆம் | launch \| terminate \| install \| state |
| `id` | ஆம் | app id, bundle id அல்லது கோப்பு |

**எடுத்துக்காட்டுகள்**

```sh
# செயலியை மறுதொடக்கம் செய்
npx wdio session app terminate com.example.shop && npx wdio session app launch com.example.shop

# இது இயங்குகிறதா?
npx wdio session app state com.example.shop
```

இதையும் காண்க: [`deeplink`](#deeplink), [`background`](#background).

## `deeplink`

ஒரு deep link-ஐத் திற. நேட்டிவ் மொபைலுக்குப் பொருந்தும்.

```sh
npx wdio session deeplink <url>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `url` | ஆம் | URL |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--package <value>` | Android package அல்லது iOS bundle id |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு தயாரிப்புத் திரையைத் திற
npx wdio session deeplink shop://product/42 --package com.example.shop
```

இதையும் காண்க: [`app`](#app).

## `rotate`

சாதனத்தைச் சுழற்று. நேட்டிவ் மொபைலுக்குப் பொருந்தும்.

```sh
npx wdio session rotate <orientation>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `orientation` | ஆம் | portrait \| landscape |

**எடுத்துக்காட்டுகள்**

```sh
# சாதனத்தைப் பக்கவாட்டில் திருப்பு
npx wdio session rotate landscape
```

## `keyboard`

திரை விசைப்பலகையை மறை. நேட்டிவ் மொபைலுக்குப் பொருந்தும்.

```sh
npx wdio session keyboard <sub>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `sub` | ஆம் | hide |

**எடுத்துக்காட்டுகள்**

```sh
# விசைப்பலகைக்குக் கீழுள்ள உறுப்புகளை வெளிப்படுத்து
npx wdio session keyboard hide
```

## `background`

செயலியைப் பின்னணிக்கு அனுப்பு. நேட்டிவ் மொபைலுக்குப் பொருந்தும்.

```sh
npx wdio session background <seconds>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `seconds` | ஆம் | வினாடிகள் (-1 அதை அங்கேயே வைத்திருக்கும்) |

**எடுத்துக்காட்டுகள்**

```sh
# செயலியை 3 வினாடிகளுக்குப் பின்னணிக்கு அனுப்பு
npx wdio session background 3
```

இதையும் காண்க: [`app`](#app).

## `lock`

சாதனத்தைப் பூட்டு. நேட்டிவ் மொபைலுக்குப் பொருந்தும்.

```sh
npx wdio session lock
```

**எடுத்துக்காட்டுகள்**

```sh
# திரையைப் பூட்டு
npx wdio session lock
```

இதையும் காண்க: [`unlock`](#unlock).

## `unlock`

சாதனத்தின் பூட்டைத் திற. நேட்டிவ் மொபைலுக்குப் பொருந்தும்.

```sh
npx wdio session unlock
```

**எடுத்துக்காட்டுகள்**

```sh
# திரையின் பூட்டைத் திற
npx wdio session unlock
```

இதையும் காண்க: [`lock`](#lock).

## `geolocation`

புவியிருப்பிடத்தை அமை. வலை, நேட்டிவ் மொபைல் ஆகியவற்றுக்குப் பொருந்தும்.

```sh
npx wdio session geolocation <lat> <lon>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `lat` | ஆம் | அட்சரேகை |
| `lon` | ஆம் | தீர்க்கரேகை |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--accuracy <n>` | மீட்டரில் துல்லியம் |

**எடுத்துக்காட்டுகள்**

```sh
# பெர்லினில் இருப்பது போல் நடி
npx wdio session geolocation 52.52 13.405
```

இதையும் காண்க: [`emulate`](#emulate).

## `emulate`

ஒரு சாதனம், viewport, நெட்வொர்க், cpu, கடிகாரம் அல்லது ஒரு BiDi emulation scope-ஐ emulate செய். வலைக்குப் பொருந்தும்.

ஒரு emulation `emulate reset` வரை அல்லது அமர்வு முடியும் வரை நீடிக்கும்; அதே வகையை மீண்டும் அமைத்தால் அது மாற்றப்படும். மதிப்பு இல்லாத `emulate device` சாதனப் பெயர்களைப் பட்டியலிடுகிறது. நெட்வொர்க் presets மற்றும் cpu throttling-க்கு Chromium உலாவி தேவை.

```sh
npx wdio session emulate <sub> [value]
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `sub` | ஆம் | device \| viewport \| network \| cpu \| clock \| color-scheme \| user-agent \| media \| locale \| timezone \| touch \| orientation \| screen \| viewport-meta \| text-layout \| scripting \| scrollbar \| forced-colors \| reset |
| `value` | இல்லை | emulation-க்கான மதிப்பு |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--dpr <n>` | சாதன பிக்சல் விகிதம் (viewport) |
| `--tick <n>` | emulate செய்யப்பட்ட கடிகாரத்தை ms அளவு முன்னகர்த்து (clock) |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு தொலைபேசியை emulate செய்
npx wdio session emulate device "iPhone 15"

# ஒரு viewport-ஐ அமை
npx wdio session emulate viewport 375x812 --dpr 3

# ஆஃப்லைனுக்குச் செல்
npx wdio session emulate network offline

# இருண்ட பயன்முறை
npx wdio session emulate color-scheme dark

# தேதியை உறைய வை
npx wdio session emulate clock 2030-01-01T00:00:00Z

# இயக்கத்தைக் குறை
npx wdio session emulate media prefersReducedMotion=reduce

# ஒவ்வொரு emulation-ஐயும் செயல்தவிர்
npx wdio session emulate reset
```

இதையும் காண்க: [`geolocation`](#geolocation), [`screenshot`](#screenshot).

## `requests`

பிடிக்கப்பட்ட நெட்வொர்க் கோரிக்கைகளைப் பட்டியலிடு (BiDi). வலைக்குப் பொருந்தும்.

```sh
npx wdio session requests
```

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--filter <value>` | substring அல்லது glob |
| `--failed` | தோல்வியடைந்த கோரிக்கைகள் மட்டும் |
| `--since <value>` | இந்தக் காலத்தை விடப் புதிய கோரிக்கைகள் மட்டும் |
| `--limit <n>` | அதிகபட்ச வரிகள் (இயல்புநிலை 50) |

**எடுத்துக்காட்டுகள்**

```sh
# API அழைப்புகள் மட்டும்
npx wdio session requests --filter "**/api/**"

# ஒரு click உடைத்த கோரிக்கைகள்
npx wdio session click e3 && npx wdio session requests --failed --since 10s
```

இதையும் காண்க: [`mock`](#mock), [`logs`](#logs).

## `mock`

ஒரு URL pattern-க்கான பதில்களை mock செய் (BiDi). வலைக்குப் பொருந்தும்.

mock id-ஐ (m1, m2, …) அச்சிடுகிறது. அதே pattern-ஐ மீண்டும் mock செய்தால் முந்தைய mock மாற்றப்படும்.

```sh
npx wdio session mock <pattern>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `pattern` | ஆம் | URL pattern |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--status <n>` | நிலைக் குறியீடு |
| `--body <value>` | JSON/உரையாக body அல்லது ஒரு கோப்புப் பாதை |
| `--header <value>` | header k:v (பலமுறை பயன்படுத்தலாம்) |
| `--abort` | பொருந்தும் கோரிக்கைகளை நிறுத்து |
| `--method <value>` | இந்த method மட்டும் |
| `--once` | அடுத்த கோரிக்கை மட்டும் |

**எடுத்துக்காட்டுகள்**

```sh
# நிலையான JSON-ஐத் திருப்பு
npx wdio session mock "**/api/user" --body '{"name":"Mocked"}'

# அடுத்த கோரிக்கையைத் தோல்வியடையச் செய்
npx wdio session mock "**/api/cart" --status 500 --once

# படங்களைத் தடு
npx wdio session mock "**/*.png" --abort
```

இதையும் காண்க: [`unmock`](#unmock), [`requests`](#requests).

## `unmock`

mocks-ஐ நீக்கு. வலைக்குப் பொருந்தும்.

```sh
npx wdio session unmock [pattern]
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `pattern` | இல்லை | pattern அல்லது mock id |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--all` | அனைத்து mocks-ஐயும் நீக்கு |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு mock-ஐ நீக்கு
npx wdio session unmock m1

# ஒவ்வொரு mock-ஐயும் நீக்கு
npx wdio session unmock --all
```

இதையும் காண்க: [`mock`](#mock).

## `cookies`

cookies-ஐப் பெறு, அமை அல்லது அழி. வலைக்குப் பொருந்தும்.

துணைக்கட்டளை இல்லாமல், ஒவ்வொரு cookie-ஐயும் name=value ஆக அச்சிடுகிறது. பெயர் இல்லாத `clear` அனைத்து cookies-ஐயும் நீக்குகிறது.

```sh
npx wdio session cookies [sub] [name] [value]
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `sub` | இல்லை | get \| set \| clear |
| `name` | இல்லை | cookie பெயர் |
| `value` | இல்லை | cookie மதிப்பு |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--domain <value>` | cookie domain (set) |
| `--path <value>` | cookie பாதை (set) |
| `--http-only` | HttpOnly cookie (set) |
| `--secure` | Secure cookie (set) |
| `--same-site <value>` | lax, strict, none அல்லது default (set) |
| `--expiry <n>` | வினாடிகளில் Unix timestamp ஆகக் காலாவதி (set) |

**எடுத்துக்காட்டுகள்**

```sh
# cookies-ஐப் பட்டியலிடு
npx wdio session cookies

# ஒரு cookie-இன் மதிப்பு
npx wdio session cookies get session

# ஒரு cookie-ஐ அமைத்து மீண்டும் ஏற்று
npx wdio session cookies set session abc && npx wdio session reload

# அனைத்து cookies-ஐயும் நீக்கு
npx wdio session cookies clear
```

இதையும் காண்க: [`storage`](#storage), [`state`](#state).

## `storage`

localStorage (அல்லது sessionStorage)-ஐப் பெறு, அமை அல்லது அழி. வலைக்குப் பொருந்தும்.

துணைக்கட்டளை இல்லாமல், ஒவ்வொரு பதிவையும் அச்சிடுகிறது. key இல்லாத `clear` store-ஐக் காலியாக்குகிறது.

```sh
npx wdio session storage [sub] [key] [value]
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `sub` | இல்லை | get \| set \| clear |
| `key` | இல்லை | key |
| `value` | இல்லை | மதிப்பு |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--session-storage` | sessionStorage-ஐப் பயன்படுத்து |

**எடுத்துக்காட்டுகள்**

```sh
# localStorage-ஐப் பட்டியலிடு
npx wdio session storage

# ஒரு key-ஐ அமை
npx wdio session storage set token abc

# sessionStorage-ஐக் காலியாக்கு
npx wdio session storage clear --session-storage
```

இதையும் காண்க: [`cookies`](#cookies), [`state`](#state).

## `state`

cookies மற்றும் storage-ஐச் சேமி அல்லது ஏற்று. வலைக்குப் பொருந்தும்.

`save` தற்போதைய origin-இன் cookies, localStorage மற்றும் sessionStorage-ஐ ஒரு JSON கோப்பில் எழுதுகிறது. `load` அந்த origin-ஐத் திறந்து அவற்றை மீட்டமைக்கிறது, எ.கா. உள்நுழைவைத் தவிர்க்க.

```sh
npx wdio session state <sub> <file>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `sub` | ஆம் | save \| load |
| `file` | ஆம் | நிலைக் கோப்பு |

**எடுத்துக்காட்டுகள்**

```sh
# உள்நுழைந்த நிலையைச் சேமி
npx wdio session state save .wdio/logged-in.json

# உள்நுழைந்த நிலையில் தொடங்கு
npx wdio session state load .wdio/logged-in.json && npx wdio session reload
```

இதையும் காண்க: [`cookies`](#cookies), [`storage`](#storage).

## `visual`

@wdio/visual-service மூலம் காட்சி ஸ்னாப்ஷாட்கள். வலை, நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

`save` ஒரு baseline-ஐ .wdio/visual/baseline-இன் கீழ் சேமிக்கிறது, `check` அதனுடன் ஒப்பிட்டு பொருத்தமின்மையை அச்சிடுகிறது, `accept` கடைசி உண்மைப் படத்தை baseline ஆக மாற்றுகிறது, `list` tags-ஐக் காட்டுகிறது. திட்டத்தில் @wdio/visual-service தேவை.

```sh
npx wdio session visual <sub> [tag]
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `sub` | ஆம் | save \| check \| accept \| list |
| `tag` | இல்லை | பட tag |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--element <value>` | இந்த உறுப்பு மட்டும் |
| `--full` | முழுப் பக்கம் |
| `--tabbable` | Tabbable பக்கம் |
| `--threshold <n>` | சதவீதத்தில் அனுமதிக்கப்பட்ட பொருத்தமின்மை (இயல்புநிலை 0) |
| `--all` | accept: ஒவ்வொரு tag-உம் |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு baseline-ஐச் சேமி
npx wdio session visual save cart

# அதனுடன் ஒப்பிடு
npx wdio session visual check cart --threshold 0.5

# திட்டமிட்ட மாற்றத்தை ஏற்றுக்கொள்
npx wdio session visual accept cart
```

இதையும் காண்க: [`screenshot`](#screenshot).

## `trace`

ஒவ்வொரு படியையும் ஸ்கிரீன்ஷாட்கள் மற்றும் ஸ்னாப்ஷாட்களுடன் பதிவுசெய்.

`stop` trace கோப்பகத்தையும் படிகளின் எழுத்துப்படியையும் அச்சிடுகிறது.

```sh
npx wdio session trace <sub>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `sub` | ஆம் | start \| stop |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--screenshots` | ஒவ்வொரு படிக்கும் பிறகு ஸ்கிரீன்ஷாட் (தவிர்க்க --no-screenshots பயன்படுத்தவும்) |
| `--snapshots` | ஒவ்வொரு படிக்கும் பிறகு ஸ்னாப்ஷாட் (தவிர்க்க --no-snapshots பயன்படுத்தவும்) |

**எடுத்துக்காட்டுகள்**

```sh
# tracing-ஐத் தொடங்கு
npx wdio session trace start

# நிறுத்தி எழுத்துப்படியை அச்சிடு
npx wdio session trace stop
```

இதையும் காண்க: [`record`](#record), [`history`](#history).

## `record`

ஒரு வீடியோவைப் பதிவுசெய். வலை, நேட்டிவ் மொபைல் ஆகியவற்றுக்குப் பொருந்தும்.

```sh
npx wdio session record <sub>
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `sub` | ஆம் | start \| stop |

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--fps <n>` | வினாடிக்கு frames (இயல்புநிலை 5) |
| `--path <value>` | வெளியீட்டுக் கோப்பு |

**எடுத்துக்காட்டுகள்**

```sh
# பதிவைத் தொடங்கு
npx wdio session record start

# நிறுத்தி வீடியோவைச் சேமி
npx wdio session record stop --path checkout.mp4
```

இதையும் காண்க: [`trace`](#trace), [`screenshot`](#screenshot).

## `history`

பதிவுசெய்யப்பட்ட படிகளை அச்சிடு.

பக்கத்தை மாற்றும் ஒவ்வொரு செயலும் அது இயக்கிய WebdriverIO குறியீட்டைப் பதிவுசெய்கிறது. `export` இந்த வரலாற்றை ஒரு spec ஆக மாற்றுகிறது.

```sh
npx wdio session history
```

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--clear` | வரலாற்றை அழி |

**எடுத்துக்காட்டுகள்**

```sh
# இதுவரையிலான படிகளைக் காட்டு
npx wdio session history

# நீங்கள் வைத்திருக்க விரும்பும் படிகளுக்கு முன் பதிவை மீண்டும் தொடங்கு
npx wdio session history --clear
```

இதையும் காண்க: [`export`](#export), [`exec`](#exec).

## `export`

வரலாற்றிலிருந்து ஒரு spec-ஐ உருவாக்கு.

பதிவுசெய்யப்பட்ட படிகளுடன் ஒரு describe/it spec-ஐ எழுதுகிறது. refs நிலையான selectors ஆகவும், helpers தனிப்பயன் கட்டளைகளாகவும் மாறுகின்றன. --out இல்லாமல், கோப்பு artifacts கோப்பகத்திற்குச் செல்லும். அது தேர்ச்சி பெறுகிறதா என்பதை உறுதிப்படுத்த `wdio run` மூலம் இயக்கவும்.

```sh
npx wdio session export
```

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--out <value>` | வெளியீட்டுக் கோப்பு |
| `--title <value>` | suite தலைப்பு |
| `--page-objects` | page objects-ஐ உருவாக்கு |
| `--framework <mocha\|jasmine>` | Framework (இயல்புநிலை mocha) |

**எடுத்துக்காட்டுகள்**

```sh
# spec-ஐ எழுது
npx wdio session export --out test/specs/cart.e2e.ts

# spec-ஐ எழுதி அதை இயக்கு
npx wdio session export --out test/specs/cart.e2e.ts && npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

இதையும் காண்க: [`history`](#history), [`helpers`](#helpers).

## `resume`

wdio run --debug=agent மூலம் இடைநிறுத்தப்பட்ட சோதனையைத் தொடர்.

`wdio run --debug=agent` தோல்வியடையும் சோதனையை இடைநிறுத்தி அதை debug-`<worker>` அமர்வாக வெளிப்படுத்துகிறது. எந்தச் செயலைக் கொண்டும் அதை ஆய்வு செய்து, பிறகு resume செய்யவும். அந்த அமர்வில் `close` செய்தால் அதற்குப் பதிலாகச் சோதனை தோல்வியடையும்.

```sh
npx wdio session resume
```

**எடுத்துக்காட்டுகள்**

```sh
# இடைநிறுத்தப்பட்ட சோதனையைப் பார், பிறகு அதைத் தொடர அனுமதி
npx wdio session -s debug-0-0 snapshot -i && npx wdio session -s debug-0-0 resume
```

இதையும் காண்க: [`close`](#close), [`list`](#list).

## `doctor`

உங்கள் சூழலைச் சரிபார்.

ஒவ்வொரு சோதனைக்கும் ஒரு வரியையும், ஒவ்வொரு தோல்விக்கும் ஒரு தீர்வையும் அச்சிடுகிறது. ஏதேனும் சோதனை தோல்வியடைந்தால் 1 உடன் வெளியேறும்.

```sh
npx wdio session doctor [target]
```

**ஆர்குமெண்ட்கள்**

| பெயர் | தேவையானது | விளக்கம் |
| --- | --- | --- |
| `target` | இல்லை | இந்த இலக்குக்குத் தேவையானதை மட்டும் சரிபார் |

**எடுத்துக்காட்டுகள்**

```sh
# அனைத்தையும் சரிபார்
npx wdio session doctor

# Android அமர்வுக்குத் தேவையானதைச் சரிபார்
npx wdio session doctor android
```

இதையும் காண்க: [`open`](#open).

## `skill`

agent skill-ஐ அச்சிடு.

```sh
npx wdio session skill
```

**ஃபிளாக்குகள்**

| ஃபிளாக் | விளக்கம் |
| --- | --- |
| `--install <value>` | அதை .agents/skills/wdio-session/SKILL.md-இல் (அல்லது இந்தக் கோப்பகத்தில்) எழுது |

**எடுத்துக்காட்டுகள்**

```sh
# skill-ஐ அச்சிடு
npx wdio session skill

# இதை இந்தத் திட்டத்தில் சேர்
npx wdio session skill --install .
```