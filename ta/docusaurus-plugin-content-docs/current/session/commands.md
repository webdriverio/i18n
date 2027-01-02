---
id: session-commands
title: wdio session கட்டளைகள்
description: open முதல் doctor மற்றும் skill வரை, ஒவ்வொரு wdio session செயலும் ஃப்ளாக்கும்.
slug: /session-commands
---

<!-- Generated from packages/wdio-session/src/actions/specs.ts by `pnpm run docs:session-commands`. Do not edit by hand. -->

இங்கே ஒவ்வொரு `wdio session` செயலும் உள்ளது. உலகளாவிய ஃப்ளாக்குகள் அனைத்துக்கும் பொருந்தும். இதே உரையை `npx wdio session <action> --help` அச்சிடுகிறது. [WebdriverIO Session](/docs/session) பகுதியின் மற்றப் பக்கங்கள் [இலக்குகள்](/docs/session/targets), [ஸ்னாப்ஷாட்கள்](/docs/session/snapshots), [`exec`](/docs/session/exec), [ஏற்றுமதி](/docs/session/export) மற்றும் [பிழைத்திருத்தம்](/docs/session/debug) ஆகியவற்றை விளக்குகின்றன.

```sh
npx wdio session <action> [arguments] [flags]
```

## உலகளாவிய ஃப்ளாக்குகள் {#global-flags}

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `-s, --session` | அமர்வின் பெயர் (env WDIO_SESSION, இயல்புநிலை "default") |
| `--json` | ஒரு JSON object ஐ அச்சிடும் (env WDIO_SESSION_JSON=1) |
| `--timeout` | கோரிக்கை timeout, ms இல் (wait தவிரப் பிறவற்றுக்கு அதிகபட்சம் 60000) |
| `-q, --quiet` | வெற்றியின்போது கோரப்பட்ட தரவைத் தவிர வேறு எதையும் அச்சிடாது |
| `--color` | வண்ணங்களை முடக்க --no-color ஐப் பயன்படுத்தவும் |

வெளியேறும் குறியீடுகள்: 0 வெற்றி, 1 செயல் அல்லது உங்கள் குறியீடு தோல்வியடைந்தது, 2 பயன்பாட்டுப் பிழை, 3 சார்பு அல்லது சான்றுகள் இல்லை, 4 அந்தப் பெயரில் அமர்வு இல்லை.

## `open` {#open}

ஒரு அமர்வைத் தொடங்கும்: browser, android, ios, macos, windows, electron, tauri, dioxus அல்லது ஒரு wdio config கோப்பு.

ஒரு பின்னணி டீமனைத் தொடங்குகிறது. `close` செய்யும் வரை, அல்லது --idle-timeout (இயல்புநிலை 30m) நேரம் செயலற்று இருக்கும் வரை அது அமர்வை இயக்கத்தில் வைத்திருக்கும். --headed கொடுக்காவிட்டால் உலாவிகள் headless ஆக இயங்கும். அமர்வின் பெயர், இலக்கு, ஸ்னாப்ஷாட்கள், ஸ்கிரீன்ஷாட்கள் மற்றும் ஏற்றுமதிகள் சேமிக்கப்படும் artifacts அடைவு ஆகியவற்றை அச்சிடுகிறது. ஒரு URL உடன் உலாவியைத் திறந்தால், அந்தப் பக்கத்தின் ஊடாடும் ஸ்னாப்ஷாட்டையும் அச்சிடுகிறது.

ஒரு பெயருக்கு ஒரு அமர்வு மட்டுமே. ஏற்கனவே இயங்கும் பெயரைத் திறக்க முயன்றால் தோல்வியடையும்; அதைப் பயன்படுத்தவும், மூடவும், அல்லது --replace கொடுக்கவும். ஒரே நேரத்தில் இரண்டு அமர்வுகள் தேவைப்படும்போது மட்டும் `-s <name>` கொடுக்கவும்.

```sh
npx wdio session open <target> [url]
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | chrome \| firefox \| edge \| safari \| android \| ios \| macos \| windows \| electron [app\|dir] \| tauri `<app>` \| dioxus `<app>` \| `<wdio.conf>` |
| `url` | இல்லை | திறக்க வேண்டிய URL (உலாவிகளுக்கு), app பாதை அல்லது திட்ட அடைவு (டெஸ்க்டாப் apps) அல்லது capability (config) |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--replace` | அதே பெயரில் இயங்கும் அமர்வை முதலில் மூடும் |
| `--launch-timeout <n>` | அமர்வு தயாராகும் வரை காத்திருக்க வேண்டிய மில்லிவினாடிகள் |
| `--idle-timeout <value>` | கோரிக்கைகள் இல்லாமல் இவ்வளவு நேரம் கழிந்ததும் நிறுத்தும் (எ.கா. 30m; 0 இதை முடக்கும்) |
| `--capabilities <value>` | கூடுதல் capabilities, JSON ஆக அல்லது JSON கோப்பின் பாதையாக |
| `--hostname <value>` | தொலை WebDriver host |
| `--port <n>` | தொலை WebDriver port |
| `--path <value>` | தொலை WebDriver பாதை |
| `--protocol <value>` | தொலை WebDriver protocol |
| `--log-level <value>` | daemon.log இல் எழுதப்படும் WebdriverIO log நிலை |
| `--bidi` | WebDriver BiDi ஐக் கோரும் (முடக்க --no-bidi ஐப் பயன்படுத்தவும்) |
| `--headed` | உலாவி சாளரத்தைக் காட்டும் |
| `--headless` | சாளரம் இல்லாமல் இயக்கும் (உலாவிகளுக்கான இயல்புநிலை; --headed ஐ மேலெழுதும்) |
| `--snapshot` | திறக்கப்பட்ட பக்கத்தின் ஊடாடும் ஸ்னாப்ஷாட்டை அச்சிடும் (தவிர்க்க --no-snapshot ஐப் பயன்படுத்தவும்) |
| `--selector-provider <value>` | ஸ்னாப்ஷாட் selector provider ஐ export செய்யும் module (மீண்டும் கொடுக்கலாம்) |
| `--viewport <value>` | தொடக்க viewport, எ.கா. 1280x720 |
| `--browser-version <value>` | உலாவியின் பதிப்பு |
| `--binary <value>` | உலாவி binary |
| `--arg <value>` | கூடுதல் உலாவி ஆர்குமென்ட். `-` இல் தொடங்கும் மதிப்புக்கு `=` தேவை, எ.கா. `--arg=--disable-gpu` (மீண்டும் கொடுக்கலாம்) |
| `--profile <value>` | நிலையான profile அடைவு |
| `--attach <value>` | இயங்கும் Chrome/Edge உடன் இணைக்கும் (debugging port அல்லது URL) |
| `--app <value>` | App கோப்பு அல்லது cloud app URL |
| `--package <value>` | Android app package |
| `--activity <value>` | Android app activity |
| `--bundle-id <value>` | iOS/macOS bundle id |
| `--browser <value>` | மொபைல் வலை உலாவி (chrome, safari) |
| `--device <value>` | சாதனத்தின் பெயர் |
| `--platform-version <value>` | தளத்தின் பதிப்பு |
| `--udid <value>` | சாதன UDID |
| `--reset` | app நிலையை வைத்திருக்க --no-reset ஐப் பயன்படுத்தவும் (appium:noReset) |
| `--full-reset` | appium:fullReset |
| `--orientation <portrait\|landscape>` | தொடக்க திசையமைவு |
| `--appium-url <value>` | ஏற்கனவே இயங்கும் Appium server ஐப் பயன்படுத்தும் |
| `--app-arg <value>` | டெஸ்க்டாப் app க்கு அனுப்பப்படும் ஆர்குமென்ட். `-` இல் தொடங்கும் மதிப்புக்கு `=` தேவை, எ.கா. `--app-arg=--no-sandbox` (மீண்டும் கொடுக்கலாம்) |
| `--chromedriver <value>` | Electron: Chromedriver binary |
| `--electron-version <value>` | Electron: பதிப்பு கண்டறிதலை மேலெழுதும் |
| `--root-dir <value>` | Electron: @wdio/electron-service, package.json மற்றும் Forge அல்லது electron-builder config ஐப் படிக்கும் திட்ட root (இயல்புநிலை: தற்போதைய பணி அடைவு) |
| `--provider <browserstack\|saucelabs\|testingbot\|testmu>` | Cloud வழங்குநர் |
| `--os <value>` | Cloud: டெஸ்க்டாப் OS |
| `--os-version <value>` | Cloud: டெஸ்க்டாப் OS பதிப்பு |
| `--region <value>` | Cloud: Sauce Labs region |
| `--tunnel <value>` | Cloud: வழங்குநரின் tunnel ஐத் தொடங்கும் (அல்லது "external") |
| `--tunnel-name <value>` | Cloud: tunnel அடையாளங்காட்டி |
| `--project <value>` | Cloud: project லேபிள் |
| `--build <value>` | Cloud: build லேபிள் |
| `--name <value>` | Cloud: அமர்வுப் பெயர் லேபிள் |

**எடுத்துக்காட்டுகள்**

```sh
# உள்ளூர் app இல் headless Chrome ஐத் திறக்கவும்
npx wdio session open chrome http://localhost:3000

# காணக்கூடிய சாளரத்துடன் Firefox ஐத் திறக்கவும்
npx wdio session open firefox http://localhost:3000 --headed

# Appium மூலம் ஒரு Android app ஐத் திறக்கவும்
npx wdio session open android --app ./app.apk

# நிறுவப்பட்ட iOS app ஐத் திறக்கவும்
npx wdio session open ios --bundle-id com.example.shop

# ஒரு Electron app ஐத் திறக்கவும்
npx wdio session open electron ./main.js

# இந்தத் திட்டத்திலிருந்து build செய்யப்பட்ட Forge அல்லது electron-builder app ஐத் திறக்கவும்
npx wdio session open electron .

# ஒரு config இன் முதல் capability ஐத் திறக்கவும்
npx wdio session open ./wdio.conf.ts 0

# cloud grid இல் Chrome ஐத் திறக்கவும்
npx wdio session open chrome https://example.com --provider browserstack
```

இதையும் பார்க்கவும்: [`snapshot`](#snapshot), [`close`](#close), [`doctor`](#doctor).

## `close` {#close}

அமர்வை முடித்து அதன் டீமனை நிறுத்தும்.

`wdio run --debug=agent` மூலம் திறக்கப்பட்ட அமர்வில் இது இடைநிறுத்தப்பட்ட சோதனையைத் தோல்வியடையச் செய்யும்; அதைத் தொடர விட `resume` ஐப் பயன்படுத்தவும்.

```sh
npx wdio session close
```

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--all` | எல்லா அமர்வுகளையும் மூடும் |
| `--clean` | artifacts அடைவையும் நீக்கும் |

**எடுத்துக்காட்டுகள்**

```sh
# இயல்புநிலை அமர்வை மூடவும்
npx wdio session close

# எல்லா அமர்வுகளையும் மூடி அவற்றின் artifacts ஐ நீக்கவும்
npx wdio session close --all --clean
```

இதையும் பார்க்கவும்: [`open`](#open), [`list`](#list).

## `list` {#list}

இயங்கும் அமர்வுகளைப் பட்டியலிடும்.

ஒவ்வொரு அமர்வுக்கும் ஒரு வரியில் பெயர், இலக்கு, URL மற்றும் வயது ஆகியவற்றை அச்சிடுகிறது. செயலிழந்த அமர்வுகள் விட்டுச் சென்ற நிலையை நீக்குகிறது.

```sh
npx wdio session list
```

**எடுத்துக்காட்டுகள்**

```sh
# இயங்கும் எல்லா அமர்வுகளையும் காட்டவும்
npx wdio session list
```

இதையும் பார்க்கவும்: [`info`](#info), [`status`](#status).

## `info` {#info}

அமர்வின் விவரங்களைக் காட்டும்.

இலக்கு, உலாவி மற்றும் பதிப்பு, BiDi ஆதரவு, artifacts அடைவு ஆகியவற்றுடன், தற்போதைய URL, தலைப்பு, சாளர அளவு மற்றும் frame (வலை) அல்லது context மற்றும் activity (மொபைல்) ஆகியவற்றை அச்சிடுகிறது.

```sh
npx wdio session info
```

**எடுத்துக்காட்டுகள்**

```sh
# அமர்வு எங்கே உள்ளது, எதை இயக்குகிறது என்பதைக் காட்டவும்
npx wdio session info
```

இதையும் பார்க்கவும்: [`list`](#list), [`get`](#get).

## `restart` {#restart}

அதே இலக்கு மற்றும் ஃப்ளாக்குகளுடன் மூடி மீண்டும் திறக்கும்.

பதிவுசெய்யப்பட்ட வரலாறு தக்கவைக்கப்படுகிறது, எனவே restart க்கு முந்தைய படிகளும் `export` இல் இடம்பெறும்.

```sh
npx wdio session restart
```

**எடுத்துக்காட்டுகள்**

```sh
# புதிய உலாவியுடன் மீண்டும் தொடங்கவும்
npx wdio session restart
```

இதையும் பார்க்கவும்: [`open`](#open), [`close`](#close).

## `status` {#status}

அமர்வு இயங்கினால் 0 உடனும், இயங்காவிட்டால் 4 உடனும் வெளியேறும்.

```sh
npx wdio session status
```

**எடுத்துக்காட்டுகள்**

```sh
# எந்த அமர்வும் இயங்காதபோது மட்டும் ஒரு அமர்வைத் திறக்கவும்
npx wdio session status || npx wdio session open chrome http://localhost:3000
```

இதையும் பார்க்கவும்: [`list`](#list), [`open`](#open).

## `exec` {#exec}

stdin, -e அல்லது ஒரு கோப்பிலிருந்து WebdriverIO குறியீட்டை இயக்கும்.

`browser`, `$`, `$$`, `expect` மற்றும் `ref('e3')` ஆகியவை scope இல் உள்ள ஒரு async function ஆக இயங்குகிறது. மேல்நிலை மாறிகள் அழைப்புகளுக்கு இடையே தக்கவைக்கப்படும். stdin வழியாகக் குறியீடு pipe செய்யப்பட்டால், செயல் இல்லாத `wdio session` கட்டளை `exec` ஐ இயக்கும்.

கட்டளைகளை எப்போதும் `await` செய்யவும். `$` சரியாக ஒரு element ஐ மட்டுமே திருப்பும்; ஒன்றுக்கு மேற்பட்டவை பொருந்தினால் StrictSelectorError ஐ எறியும். ஒரு தனிச் செயல் (click, fill, …) வேலையைச் செய்ய முடிந்தால் அதையே விரும்பவும்; சுழற்சிகள், நிபந்தனைகள் மற்றும் assertions க்கு `exec` ஐப் பயன்படுத்தவும்.

args கொடுக்கப்பட்டால், `args` என்பது JSON மதிப்புகளின் array ஆகும்; பதிவுசெய்யப்பட்ட குறியீட்டில் அந்த மதிப்புகள் நேரடியாகச் சேர்க்கப்படும்.

```sh
npx wdio session exec [file]
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `file` | இல்லை | Script கோப்பு (.js, .ts, .mjs) |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `-e, --eval <value>` | இயக்க வேண்டிய குறியீடு |
| `--history` | குறியீட்டை வரலாற்றில் பதிவுசெய்யும் (தவிர்க்க --no-history ஐப் பயன்படுத்தவும்) |
| `--args <value>` | குறியீடு args ஆகப் படிக்கும் JSON array, எ.கா. --args '["a@b.c", 3]' |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு வரிக் குறியீட்டை இயக்கவும்
npx wdio session exec -e "await browser.getTitle()"

# பக்கத்தில் assert செய்யவும் (ஒற்றை மேற்கோள்கள் $ ஐ shell இலிருந்து காக்கின்றன)
npx wdio session exec -e 'await expect($("h1")).toHaveText("Cart")'

# பல படிகளை stdin வழியாக pipe செய்யவும்
npx wdio session <<'JS'
await $('aria/Sign in').click()
await expect(browser).toHaveUrl(expect.stringContaining('/dashboard'))
JS

# மதிப்புகளை args இல் அனுப்பவும்
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'

# ஒரு script கோப்பை இயக்கவும்
npx wdio session exec ./scripts/login.ts
```

இதையும் பார்க்கவும்: [`helpers`](#helpers), [`history`](#history), [`export`](#export).

## `helpers` {#helpers}

.wdio/helpers இலிருந்து திட்ட helpers ஐப் பட்டியலிடும்.

.wdio/helpers இன் கீழுள்ள ஒவ்வொரு கோப்பும் ஒரு function ஐ default-export செய்கிறது. அது browser ஐப் பெற்று, addCommand மூலம் custom commands ஐப் பதிவுசெய்கிறது. அமர்வு திறக்கப்படும்போது helpers ஏற்றப்படுகின்றன; ஏற்றுமதி செய்யப்பட்ட சோதனையில் அவை custom commands ஆக மாறுகின்றன.

```sh
npx wdio session helpers
```

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--reload` | helpers ஐ மீண்டும் import செய்யும் |

**எடுத்துக்காட்டுகள்**

```sh
# helpers மற்றும் அவை சேர்க்கும் கட்டளைகளைப் பட்டியலிடவும்
npx wdio session helpers

# ஒரு helper இல் செய்த மாற்றங்களை ஏற்றவும்
npx wdio session helpers --reload
```

இதையும் பார்க்கவும்: [`exec`](#exec), [`export`](#export).

## `snapshot` {#snapshot}

refs உடன் கூடிய accessibility ஸ்னாப்ஷாட். வலை, நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

accessibility tree ஐ ஒரு வரிக்கு ஒரு node ஆக அச்சிடுகிறது, எ.கா. `button "Add to cart" [ref=e3]`. click, fill, get மற்றும் பிற செயல்களுக்கு ஒரு ref ஐக் கொடுக்கவும். element இருக்கும் வரை refs செல்லுபடியாகும்; நீக்கப்பட்ட element மீதான செயல் REF_STALE உடன் தோல்வியடையும்.

ஒவ்வொரு ஸ்னாப்ஷாட்டும் artifacts அடைவில் எழுதப்படுகிறது. --max-chars ஐ விட நீளமான வெளியீடு பகுதிகளாக அச்சிடப்படும்: முதலில் முதல் பகுதி, பின்னர் அடுத்த பகுதிக்கான `--offset <line>`. `find` முழு ஸ்னாப்ஷாட்டிலும் தேடும்.

உரை அமைப்பும் --json வடிவமும் சோதனை நிலையில் உள்ளன; minor release இல் மாறலாம். ref தொடரியலும், ref எடுக்கும் செயல்களும் நிலையாக இருக்கும்.

`--diff` முழு tree க்குப் பதிலாக, முந்தைய ஸ்னாப்ஷாட்டுடன் (`diff` பயன்படுத்தும் அதே baseline) ஒப்பிட்டு unified diff ஐ அச்சிடுகிறது. அதற்கு அந்த ஸ்னாப்ஷாட்டின் அதே --scope, -i, --all மற்றும் --urls தேவை; இல்லையெனில் முழு tree அச்சிடப்படும். 1 க்கு மேற்பட்ட --offset மற்றும் வலையில் --viewport ஆகியவை பயன்பாட்டுப் பிழைகள். --max-chars ஐ விட நீளமான diff ஒரு வரியில் வெட்டப்பட்டு, ஸ்னாப்ஷாட் கோப்பின் பெயரைக் குறிப்பிடும். முந்தைய ஸ்னாப்ஷாட் இல்லையெனில் முழு tree அச்சிடப்படும். கோப்பில் எப்போதும் முழு ஸ்னாப்ஷாட்டே எழுதப்படும்.

```sh
npx wdio session snapshot
```

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--depth <n>` | அதிகபட்ச ஆழம் |
| `--scope <value>` | இந்த ref அல்லது selector க்குக் கீழே உள்ளதை மட்டும் ஸ்னாப்ஷாட் எடுக்கும் |
| `-i, --interactive` | ஊடாடும் elements மட்டும் |
| `--all` | மறைக்கப்பட்ட elements ஐயும் சேர்க்கும் |
| `--boxes` | bounding boxes ஐச் சேர்க்கும் |
| `--viewport` | viewport இல் உள்ளவை மட்டும் (வலை: diff baseline ஐப் புதுப்பிக்காது) |
| `--selectors` | ஒவ்வொரு ref வரியையும் அதன் சிறந்த selector உடன் முடிக்கும் |
| `--diff` | முந்தைய ஸ்னாப்ஷாட்டிலிருந்து மாறியவற்றை மட்டும் unified diff ஆக அச்சிடும் |
| `--compact` | உள்ளடக்கம் இல்லாத பெயரற்ற nodes ஐ நீக்கும் |
| `-u, --urls` | link hrefs ஐச் சேர்க்கும் |
| `--file-only` | கோப்பை மட்டும் எழுதும் |
| `--max-chars <n>` | ஒரு முறைக்கு இத்தனை எழுத்துகள் வரை அச்சிடும் (இயல்புநிலை 8000) |
| `--offset <n>` | நீண்ட ஸ்னாப்ஷாட்டின் அடுத்த பகுதிக்காக, இந்த வரியிலிருந்து அச்சிடும் |

**எடுத்துக்காட்டுகள்**

```sh
# ஊடாடும் elements மட்டும் — வழக்கமான முதல் பார்வை
npx wdio session snapshot -i

# link இலக்குகளுடன் முழுப் பக்கம்
npx wdio session snapshot --compact --urls

# பக்கத்தின் ஒரு பகுதி மட்டும்
npx wdio session snapshot --scope "#checkout" --depth 4

# இப்போது திரையில் உள்ளவை
npx wdio session snapshot --viewport -i

# சோதனையில் பயன்படுத்த, ஒவ்வொரு ref உடனும் ஒரு selector
npx wdio session snapshot --selectors -i

# செயல்படுத்தி, மீண்டும் பார்க்கவும்
npx wdio session click e3 && npx wdio session snapshot -i

# செயல்படுத்தி, மாறியவற்றை மட்டும் பார்க்கவும்
npx wdio session click e3 && npx wdio session snapshot -i --diff
```

இதையும் பார்க்கவும்: [`find`](#find), [`diff`](#diff), [`screenshot`](#screenshot).

## `read` {#read}

பக்கத்தின் உரையை Markdown ஆகப் படிக்கும். வலைக்குப் பொருந்தும்.

தலைப்புகள், பத்திகள், பட்டியல் உருப்படிகள், அட்டவணை வரிகள் மற்றும் URL உடன் கூடிய links ஆகியவற்றை வெளியிடுகிறது. பக்கம் முதன்மை உள்ளடக்கத்தைக் குறித்திருந்தால் (main, article) அதிலிருந்தும், இல்லையெனில் முழுப் பக்கத்திலிருந்தும் எடுக்கிறது; navigation, footers மற்றும் மறைக்கப்பட்ட உரை விடப்படுகின்றன. --max-chars (இயல்புநிலை 6000) இல் வெட்டப்படும்; அடுத்த பகுதியை எந்த --offset படிக்கும் என்பதை வெட்டுப் புள்ளி குறிப்பிடும். --scope கொடுத்தால், அந்தப் பகுதி பார்வைக்கு scroll செய்யப்படும். "பக்கம் என்ன சொல்கிறது" என்ற கேள்விக்கு இதைப் பயன்படுத்தவும்; செயல்படுத்துவதற்கான refs க்கு snapshot அல்லது find ஐப் பயன்படுத்தவும்.

```sh
npx wdio session read
```

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--scope <value>` | இந்த ref அல்லது selector க்குக் கீழே உள்ளதை மட்டும் படிக்கும் |
| `--max-chars <n>` | இத்தனை எழுத்துகள் வரை அச்சிடும் (இயல்புநிலை 6000) |
| `--offset <n>` | நீண்ட பக்கத்தின் அடுத்த பகுதிக்காக, உரையின் இந்த எழுத்திலிருந்து தொடங்கும் |

**எடுத்துக்காட்டுகள்**

```sh
# முதன்மை உள்ளடக்கத்தைப் படிக்கவும்
npx wdio session read

# ஒரு பகுதியைப் படிக்கவும்
npx wdio session read --scope e12
```

இதையும் பார்க்கவும்: [`find`](#find), [`snapshot`](#snapshot), [`get`](#get).

## `find` {#find}

புதிய ஸ்னாப்ஷாட்டில் உரையைத் தேடும். வலை, நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

புதிய ஸ்னாப்ஷாட் ஒன்றை எடுத்து, ஒவ்வொரு பொருத்தத்தையும் அதைச் சுற்றியுள்ள node உடன் (எ.கா. முழுப் பட்டியல் உருப்படி; இதனால் பொருத்தத்தின் அருகிலுள்ள மதிப்பும் சேர்க்கப்படும்) வரி எண்கள் மற்றும் refs உடன் அச்சிடுகிறது; முதல் பொருத்தத்தைப் பார்வைக்கு scroll செய்கிறது. பொருத்தம் முதலில் எழுத்து வடிவ வேறுபாட்டையும், பின்னர் இடைவெளிகளையும் புறக்கணிக்கும் ("SO2" என்பது "SO 2" ஐக் கண்டுபிடிக்கும்); பின்னர் எல்லாச் சொற்களையும், அவற்றை ஒத்த சொற்களையும் தேடும். பக்கத்தின் மறைக்கப்பட்ட பகுதிகளில் மட்டும் உள்ள உரை (மூடிய menus, tabs, "Show more") அவ்வாறே குறிக்கப்படும். பெரிய பக்கத்தின் முழு ஸ்னாப்ஷாட்டைப் படிப்பதை விடக் குறைவான செலவு கொண்டது. -A/-B/-C ஆகியவை grep போல, வெறும் வரிச் சூழலை அச்சிடும்.

```sh
npx wdio session find <text>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `text` | ஆம் | தேட வேண்டிய உரை |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--regex` | உரையை regular expression ஆகக் கருதும் |
| `--scope <value>` | இந்த ref அல்லது selector க்குக் கீழே மட்டும் தேடும் |
| `-C, --context <n>` | சுற்றியுள்ள node க்குப் பதிலாக, முன்னும் பின்னும் உள்ள சூழல் வரிகள் |
| `-A, --after-context <n>` | ஒவ்வொரு பொருத்தத்துக்கும் பின் உள்ள சூழல் வரிகள் |
| `-B, --before-context <n>` | ஒவ்வொரு பொருத்தத்துக்கும் முன் உள்ள சூழல் வரிகள் |
| `--offset <n>` | வெளியீடு வெட்டப்படும்போது அடுத்தவற்றைக் காண, இத்தனை பொருத்தங்களைத் தவிர்க்கும் |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு பொத்தானின் ref ஐக் கண்டறியவும்
npx wdio session find "Add to cart"

# எல்லா links ஐயும் பட்டியலிடவும்
npx wdio session find "^\s*link" --regex --context 0
```

இதையும் பார்க்கவும்: [`snapshot`](#snapshot), [`wait`](#wait).

## `diff` {#diff}

புதிய ஸ்னாப்ஷாட்டை முந்தையதுடன் ஒப்பிடும். வலை, நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

கடைசி ஸ்னாப்ஷாட்டிலிருந்து மாறியவற்றின் unified diff ஐ அச்சிடுகிறது; எதுவும் மாறாவிட்டால் "No changes" என அச்சிடுகிறது. முதல் அழைப்பு ஒரு baseline ஐச் சேமிக்கும். முழுப் பக்கத்தையும் மீண்டும் படிக்காமல், ஒரு செயல் என்ன செய்தது என்பதைப் பார்க்க அந்தச் செயலுக்குப் பின் இதைப் பயன்படுத்தவும். வலையில், `--viewport` இல்லாமல் எடுக்கப்பட்ட கடைசி ஸ்னாப்ஷாட்டே baseline ஆகும்.

```sh
npx wdio session diff
```

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--baseline <value>` | ஒப்பிட வேண்டிய ஸ்னாப்ஷாட் கோப்பு |
| `--scope <value>` | `snapshot --scope` போல, இந்த ref அல்லது selector க்குள் மட்டும் ஸ்னாப்ஷாட் எடுக்கும் |
| `--interactive` | `snapshot -i` போல, ஊடாடும் elements மட்டும் |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு click என்ன மாற்றியது என்பதைப் பார்க்கவும்
npx wdio session click e7 && npx wdio session diff

# சேமிக்கப்பட்ட ஸ்னாப்ஷாட்டுடன் ஒப்பிடவும்
npx wdio session diff --baseline before.yml
```

இதையும் பார்க்கவும்: [`snapshot`](#snapshot), [`find`](#find).

## `screenshot` {#screenshot}

viewport, ஒரு element அல்லது முழுப் பக்கத்தின் PNG ஐச் சேமிக்கும். வலை, நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

கோப்புப் பாதையையும் படத்தின் அளவையும் அச்சிடுகிறது. கேள்வி layout அல்லது தோற்றம் பற்றியதாக இருக்கும்போது screenshot எடுக்கவும்; உரையையும் நிலையையும் `snapshot` மற்றும் `get` மூலம் படிக்கவும்.

```sh
npx wdio session screenshot [target]
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `target` | இல்லை | படம் பிடிக்க வேண்டிய element இன் ref அல்லது selector |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--full` | முழுப் பக்கம் (வலை) |
| `--path <value>` | வெளியீட்டுக் கோப்பு |

**எடுத்துக்காட்டுகள்**

```sh
# viewport ஐப் படம் பிடிக்கவும்
npx wdio session screenshot

# ஒரு element ஐப் படம் பிடிக்கவும்
npx wdio session screenshot e5 --path card.png

# முழுப் பக்கத்தையும் படம் பிடிக்கவும்
npx wdio session screenshot --full
```

இதையும் பார்க்கவும்: [`visual`](#visual), [`pdf`](#pdf), [`snapshot`](#snapshot).

## `pdf` {#pdf}

தற்போதைய பக்கத்தை PDF ஆகச் சேமிக்கும். வலைக்குப் பொருந்தும்.

`browser.savePDF` ஐ அழைக்கிறது. BiDi அமர்வு, Chrome, Edge மற்றும் Firefox இல், headed அல்லது headless நிலையில், `browsingContext.print` மூலம் அச்சிடுகிறது. Classic அமர்வு `printPage` ஐப் பயன்படுத்துகிறது; பழைய Chrome இதை headless நிலையில் மட்டுமே ஆதரிக்கிறது.

```sh
npx wdio session pdf [file]
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `file` | இல்லை | வெளியீட்டுக் கோப்பு (.pdf இல் முடிய வேண்டும்) |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--path <value>` | வெளியீட்டுக் கோப்பு (.pdf இல் முடிய வேண்டும்) |

**எடுத்துக்காட்டுகள்**

```sh
# தற்போதைய அடைவில் report.pdf ஐ எழுதவும்
npx wdio session pdf report.pdf
```

இதையும் பார்க்கவும்: [`screenshot`](#screenshot).

## `source` {#source}

பக்கத்தின் HTML அல்லது app XML ஐச் சேமிக்கும். வலை, நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

கோப்பை எழுதி, அதன் பாதையையும் அளவையும் அச்சிடுகிறது. selector க்கான attributes போன்று, உங்களுக்குத் தேவையானதை ஸ்னாப்ஷாட் மறைக்கும்போது இதைப் பயன்படுத்தவும்.

```sh
npx wdio session source
```

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--path <value>` | வெளியீட்டுக் கோப்பு |

**எடுத்துக்காட்டுகள்**

```sh
# HTML ஐ தற்போதைய அடைவில் சேமிக்கவும்
npx wdio session source --path page.html
```

இதையும் பார்க்கவும்: [`snapshot`](#snapshot), [`get`](#get).

## `get` {#get}

text, html, value, ஒரு attribute, தலைப்பு, URL, எண்ணிக்கை அல்லது box ஐப் படிக்கும். வலைக்குப் பொருந்தும்.

மதிப்பை அச்சிட்டு, பின்னர் அது இயக்கிய WebdriverIO குறியீட்டை (`→ …`) அச்சிடுகிறது. மதிப்பை மட்டும் அச்சிட -q கொடுக்கவும், எ.கா. அதை ஒரு shell மாறியில் பிடிக்க. ஒரு மதிப்புக்கு assertion எழுதும் முன் அதைப் படித்துப் பார்க்கவும்.

```sh
npx wdio session get <sub> [target] [name]
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `sub` | ஆம் | text \| html \| value \| attr \| title \| url \| count \| box |
| `target` | இல்லை | Ref அல்லது selector (title மற்றும் url க்குப் பயன்படுத்தப்படாது) |
| `name` | இல்லை | Attribute பெயர் (attr க்கு மட்டும்) |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு ref இன் உரை
npx wdio session get text e1

# தற்போதைய URL
npx wdio session get url

# shell மாறிக்காக, மதிப்பு மட்டும்
url=$(npx wdio session get url -q)

# ஒரு link இன் href
npx wdio session get attr e3 href

# எத்தனை elements பொருந்துகின்றன
npx wdio session get count "aria/Remove"
```

இதையும் பார்க்கவும்: [`is`](#is), [`wait`](#wait), [`exec`](#exec).

## `is` {#is}

ஒரு element காணக்கூடியதா, இயக்கப்பட்டதா அல்லது தேர்வுசெய்யப்பட்டதா என்பதைச் சரிபார்க்கும். வலைக்குப் பொருந்தும்.

true அல்லது false ஐ அச்சிட்டு, பின்னர் அது இயக்கிய WebdriverIO குறியீட்டை அச்சிடுகிறது; மதிப்பை மட்டும் அச்சிட -q கொடுக்கவும். எப்படியிருந்தாலும் வெளியேறும் குறியீடு 0 ஆகும்.

```sh
npx wdio session is <sub> <target>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `sub` | ஆம் | visible \| enabled \| checked |
| `target` | ஆம் | Ref அல்லது selector |

**எடுத்துக்காட்டுகள்**

```sh
# true அல்லது false ஐ அச்சிடவும்
npx wdio session is visible e1

# ஒரு பொத்தானை அதன் லேபிள் மூலம் சரிபார்க்கவும்
npx wdio session is enabled "aria/Place order"
```

இதையும் பார்க்கவும்: [`get`](#get), [`wait`](#wait).

## `logs` {#logs}

கடைசி அழைப்புக்குப் பிறகான console, page error, network மற்றும் device logs ஐ அச்சிடும். வலை, நேட்டிவ் மொபைல் ஆகியவற்றுக்குப் பொருந்தும்.

ஒவ்வொரு அழைப்பும் வாசிப்பு cursor ஐ முன்னகர்த்துகிறது, எனவே அடுத்த அழைப்பு புதிய பதிவுகளை மட்டுமே காட்டும். ஒரு செயல் ஏற்படுத்திய பிழைகளைப் பார்க்க அந்தச் செயலுக்குப் பின் இதை இயக்கவும்.

```sh
npx wdio session logs
```

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--errors` | பிழைகள் மட்டும் |
| `--network` | network பதிவுகள் மட்டும் |
| `--since <value>` | இந்தக் கால அளவுக்குள் வந்த பதிவுகள் மட்டும் (எ.கா. 30s) |
| `--peek` | வாசிப்பு cursor ஐ முன்னகர்த்தாது |
| `--source <browser\|driver\|logcat\|syslog\|main>` | Log மூலம் |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு click ஏற்படுத்திய பிழைகள்
npx wdio session click e4 && npx wdio session logs --errors

# சமீபத்திய பதிவுகள், அடுத்த அழைப்புக்கும் அவற்றை வைத்திருக்கவும்
npx wdio session logs --since 30s --peek
```

இதையும் பார்க்கவும்: [`requests`](#requests).

## `navigate` {#navigate}

ஒரு URL ஐத் திறக்கும். வலைக்குப் பொருந்தும்.

`example.com`, முழு URLகள் மற்றும் baseUrl ஐச் சார்ந்த பாதைகளை ஏற்கிறது. முதலில் எந்த frame இலிருந்தும் வெளியேறும். புதிய URL மற்றும் தலைப்பை அச்சிடுகிறது.

```sh
npx wdio session navigate <url>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `url` | ஆம் | URL (சார்பு URLகள் baseUrl ஐப் பயன்படுத்தும்) |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு பக்கத்துக்குச் சென்று அதைப் பார்க்கவும்
npx wdio session navigate /cart && npx wdio session snapshot -i

# மற்றொரு தளத்தைத் திறக்கவும்
npx wdio session navigate example.com
```

இதையும் பார்க்கவும்: [`back`](#back), [`reload`](#reload), [`wait`](#wait).

## `back` {#back}

பின்னோக்கிச் செல்லும். வலைக்குப் பொருந்தும்.

```sh
npx wdio session back
```

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு பக்கம் பின்னோக்கிச் செல்லவும்
npx wdio session back
```

இதையும் பார்க்கவும்: [`forward`](#forward), [`navigate`](#navigate).

## `forward` {#forward}

முன்னோக்கிச் செல்லும். வலைக்குப் பொருந்தும்.

```sh
npx wdio session forward
```

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு பக்கம் முன்னோக்கிச் செல்லவும்
npx wdio session forward
```

இதையும் பார்க்கவும்: [`back`](#back), [`navigate`](#navigate).

## `reload` {#reload}

பக்கத்தை மீண்டும் ஏற்றும். வலைக்குப் பொருந்தும்.

```sh
npx wdio session reload
```

**எடுத்துக்காட்டுகள்**

```sh
# மீண்டும் ஏற்றி, network அமைதியாகும் வரை காத்திருக்கவும்
npx wdio session reload && npx wdio session wait --load networkidle
```

இதையும் பார்க்கவும்: [`navigate`](#navigate), [`wait`](#wait).

## `wait` {#wait}

ஒரு element, உரை, URL, load நிலை, நிபந்தனை அல்லது சில மில்லிவினாடிகளுக்குக் காத்திருக்கும். வலைக்குப் பொருந்தும்.

இவற்றில் சரியாக ஒன்றை மட்டும் கொடுக்கவும்: ஒரு ref அல்லது selector, --text, --url, --load, --fn, அல்லது மில்லிவினாடிகள். --limit க்குப் பிறகு வெளியேறும் குறியீடு 1 உடன் தோல்வியடையும்.

இங்கும், ஒரு சங்கிலியில் `sleep` க்குப் பதிலாகவும், இடைநிறுத்தத்தை விட நிபந்தனையையே விரும்பவும். 30 வினாடிகளுக்கு மேற்பட்ட இடைநிறுத்தம் மறுக்கப்படும்.

```sh
npx wdio session wait [target]
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `target` | இல்லை | Ref, selector அல்லது மில்லிவினாடிகள் |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--text <value>` | பக்கத்தில் இந்த உரை இடம்பெறும் வரை காத்திருக்கும் |
| `--url <value>` | URL பொருந்தும் வரை காத்திருக்கும் (substring, அல்லது * மற்றும் ** globs) |
| `--load <value>` | domcontentloaded, load அல்லது networkidle |
| `--fn <value>` | இந்த JavaScript expression true ஆகும் வரை காத்திருக்கும் |
| `--state <value>` | target உடன்: visible (இயல்புநிலை), hidden, enabled அல்லது disabled |
| `--limit <n>` | காத்திருக்க வேண்டிய மில்லிவினாடிகள் (இயல்புநிலை 10000) |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு ref காணக்கூடியதாகும் வரை காத்திருக்கவும்
npx wdio session wait e1

# spinner மறையும் வரை காத்திருக்கவும்
npx wdio session wait "aria/Loading" --state hidden

# செயல்படுத்தி, முடிவுக்குக் காத்திருந்து, மீண்டும் பார்க்கவும்
npx wdio session click e3 && npx wdio session wait --text "Cart (1)" && npx wdio session snapshot -i

# ஒரு URL க்குக் காத்திருக்கவும்
npx wdio session wait --url "**/dashboard"

# எந்தக் கோரிக்கையும் நிலுவையில் இல்லாத வரை காத்திருக்கவும்
npx wdio session wait --load networkidle

# 500ms இடைநிறுத்தவும்
npx wdio session wait 500
```

இதையும் பார்க்கவும்: [`find`](#find), [`is`](#is), [`get`](#get).

## `click` {#click}

ஒரு element ஐ click செய்யும். வலை, நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

எது click செய்யப்பட்டது என்பதையும், click ஒரு புதிய பக்கத்துக்குச் சென்றால் புதிய URL ஐயும் அச்சிடுகிறது. அடுத்த பக்கத்தில் refs ஐப் பயன்படுத்தும் முன் புதிய ஸ்னாப்ஷாட் எடுக்கவும். மறைக்கப்பட்ட அல்லது மூடப்பட்ட element உடனே தோல்வியடைந்து, எது தடையாக உள்ளது என்பதைக் காட்டும். canvas அல்லது map போன்ற ref இல்லாதவற்றுக்கு, `x,y` viewport இன் ஒரு புள்ளியை (screenshot இல் உள்ளது போல, மேல் இடது மூலையிலிருந்து pixels) click செய்யும்.

```sh
npx wdio session click <target>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | Ref (e12), WebdriverIO selector, அல்லது x,y viewport ஆயத்தொலைவுகள் |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--double` | இரட்டை click |
| `--right` | வலது click |
| `--new-tab` | link ஐப் புதிய tab இல் திறந்து அதற்கு மாறும் |

**எடுத்துக்காட்டுகள்**

```sh
# சமீபத்திய ஸ்னாப்ஷாட்டிலிருந்து ஒரு ref ஐ click செய்யவும்
npx wdio session click e3

# accessible name மூலம் click செய்யவும்
npx wdio session click "aria/Add to cart"

# click செய்து, காத்திருந்து, மீண்டும் பார்க்கவும்
npx wdio session click e3 && npx wdio session wait --load networkidle && npx wdio session snapshot -i

# ஒரு link ஐப் புதிய tab இல் திறக்கவும்
npx wdio session click e8 --new-tab

# viewport இன் ஒரு புள்ளியை click செய்யவும், எ.கா. map இல்
npx wdio session click 320,480
```

இதையும் பார்க்கவும்: [`tap`](#tap), [`fill`](#fill), [`wait`](#wait), [`snapshot`](#snapshot).

## `tap` {#tap}

ஒரு element ஐ tap செய்யும் (மொபைல்). நேட்டிவ் மொபைலுக்குப் பொருந்தும்.

```sh
npx wdio session tap <target>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | Ref (e12) அல்லது WebdriverIO selector |

**எடுத்துக்காட்டுகள்**

```sh
# சமீபத்திய ஸ்னாப்ஷாட்டிலிருந்து ஒரு ref ஐ tap செய்யவும்
npx wdio session tap e2
```

இதையும் பார்க்கவும்: [`click`](#click), [`long-press`](#long-press), [`swipe`](#swipe).

## `fill` {#fill}

ஒரு input இன் மதிப்பை மாற்றும். வலை, நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

முதலில் புலத்தை அழிக்கிறது. focus உள்ள இடத்தில் தட்டச்சு செய்ய `type` ஐயும், Enter போன்ற விசைகளை அனுப்ப `press` ஐயும் பயன்படுத்தவும்.

```sh
npx wdio session fill <target> <text..>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | Ref (e12) அல்லது WebdriverIO selector |
| `text` | ஆம் | உரை (target க்குப் பிறகான சொற்கள் இடைவெளிகளுடன் இணைக்கப்படும்) |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு புலத்தை நிரப்பவும்
npx wdio session fill e2 ada@example.com

# ஒரு படிவத்தை நிரப்பிச் சமர்ப்பிக்கவும்
npx wdio session fill e2 ada@example.com && npx wdio session fill e4 secret && npx wdio session press Enter
```

இதையும் பார்க்கவும்: [`type`](#type), [`press`](#press), [`select`](#select), [`check`](#check).

## `type` {#type}

ஒரு element இல் அல்லது focus உள்ள element இல் தட்டச்சு செய்யும். வலை, நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

எதையும் அழிக்காமல் உரையை விசை அழுத்தங்களாக அனுப்புகிறது: `type e2 Ada` என்பது e2 இல் தட்டச்சு செய்யும், `type Ada` என்பது focus உள்ள இடத்தில் தட்டச்சு செய்யும். மதிப்பை மாற்ற `fill` ஐப் பயன்படுத்தவும்.

```sh
npx wdio session type <text..>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `text` | ஆம் | உரை (சொற்கள் இடைவெளிகளுடன் இணைக்கப்படும்). focus உள்ள element க்குப் பதிலாக ஒரு குறிப்பிட்ட element இல் தட்டச்சு செய்ய, ஒரு ref உடன் தொடங்கவும், எ.கா. `type e2 Ada` |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு புலத்தில் தட்டச்சு செய்யவும்
npx wdio session type e5 hello

# focus உள்ள இடத்தில் தட்டச்சு செய்யவும்
npx wdio session focus e5 && npx wdio session type "hello"
```

இதையும் பார்க்கவும்: [`fill`](#fill), [`press`](#press), [`focus`](#focus).

## `press` {#press}

விசைகளை அழுத்தும், எ.கா. Enter, Control+a. வலை, நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

விசைகளை + மூலம் இணைக்கவும். பெயர்களில் எழுத்து வடிவ வேறுபாடு பொருட்டல்ல; ctrl, cmd, esc, up, down, left மற்றும் right ஆகியவை சுருக்க வடிவங்களாக ஏற்கப்படும்.

```sh
npx wdio session press <keys>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `keys` | ஆம் | விசைச் சேர்க்கை |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--times <n>` | இத்தனை முறை அழுத்தும் (100 வரை), எ.கா. ஒரு slider ஐ நகர்த்த |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு படிவத்தைச் சமர்ப்பிக்கவும்
npx wdio session press Enter

# focus உள்ள slider ஐ ஐந்து படிகள் நகர்த்தவும்
npx wdio session press ArrowRight --times 5

# அனைத்தையும் தேர்ந்தெடுக்கவும்
npx wdio session press Control+a

# focus ஐப் பின்னோக்கி நகர்த்தவும்
npx wdio session press Shift+Tab
```

இதையும் பார்க்கவும்: [`type`](#type), [`fill`](#fill).

## `select` {#select}

ஒரு `<select>` இன் option ஐத் தேர்ந்தெடுக்கும். வலைக்குப் பொருந்தும்.

```sh
npx wdio session select <target> <value>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | Ref (e12) அல்லது WebdriverIO selector |
| `value` | ஆம் | Option இன் உரை, மதிப்பு அல்லது index |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--by <text\|value\|index>` | option ஐ எப்படிப் பொருத்துவது (இயல்புநிலை text) |

**எடுத்துக்காட்டுகள்**

```sh
# காணக்கூடிய உரை மூலம் தேர்ந்தெடுக்கவும்
npx wdio session select e6 Germany

# மதிப்பு மூலம் தேர்ந்தெடுக்கவும்
npx wdio session select e6 de --by value
```

இதையும் பார்க்கவும்: [`fill`](#fill), [`check`](#check).

## `upload` {#upload}

ஒரு file input ஐ அமைக்கும். வலைக்குப் பொருந்தும்.

பாதை உங்கள் பணி அடைவைச் சார்ந்தது. picker ஐத் திறக்கும் பொத்தானை அல்ல, `<input type="file">` ஐயே இலக்காகக் கொள்ளவும்.

```sh
npx wdio session upload <target> <file>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | Ref (e12) அல்லது WebdriverIO selector |
| `file` | ஆம் | பதிவேற்ற வேண்டிய கோப்பு |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு கோப்பை இணைக்கவும்
npx wdio session upload e9 ./fixtures/avatar.png
```

இதையும் பார்க்கவும்: [`fill`](#fill).

## `hover` {#hover}

pointer ஐ ஒரு element மீது நகர்த்தும். வலை, நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

```sh
npx wdio session hover <target>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | Ref (e12) அல்லது WebdriverIO selector |

**எடுத்துக்காட்டுகள்**

```sh
# hover menu ஐத் திறந்து அதைப் பார்க்கவும்
npx wdio session hover e4 && npx wdio session snapshot -i
```

இதையும் பார்க்கவும்: [`click`](#click).

## `focus` {#focus}

ஒரு element மீது focus செய்யும். வலைக்குப் பொருந்தும்.

```sh
npx wdio session focus <target>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | Ref (e12) அல்லது WebdriverIO selector |

**எடுத்துக்காட்டுகள்**

```sh
# `type` க்கு முன் ஒரு புலத்தின் மீது focus செய்யவும்
npx wdio session focus e5
```

இதையும் பார்க்கவும்: [`type`](#type), [`press`](#press).

## `check` {#check}

ஒரு checkbox அல்லது radio ஐத் தேர்வுசெய்யும். வலைக்குப் பொருந்தும்.

ஏற்கனவே தேர்வுசெய்யப்பட்டிருந்தால் எதுவும் செய்யாது; இறுதியில் தேர்வுசெய்யப்படாவிட்டால் தோல்வியடையும்.

```sh
npx wdio session check <target>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | Ref (e12) அல்லது WebdriverIO selector |

**எடுத்துக்காட்டுகள்**

```sh
# நிபந்தனைகளை ஏற்கவும்
npx wdio session check e7
```

இதையும் பார்க்கவும்: [`uncheck`](#uncheck), [`is`](#is).

## `uncheck` {#uncheck}

ஒரு checkbox இன் தேர்வை நீக்கும். வலைக்குப் பொருந்தும்.

ஏற்கனவே தேர்வுநீக்கப்பட்டிருந்தால் எதுவும் செய்யாது. தேர்ந்தெடுக்கப்பட்ட radio பொத்தானின் தேர்வை நீக்க முடியாது.

```sh
npx wdio session uncheck <target>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | Ref (e12) அல்லது WebdriverIO selector |

**எடுத்துக்காட்டுகள்**

```sh
# செய்திமடலிலிருந்து விலகவும்
npx wdio session uncheck e7
```

இதையும் பார்க்கவும்: [`check`](#check), [`is`](#is).

## `drag` {#drag}

ஒரு element ஐ இழுத்து மற்றொன்றின் மீது விடும். வலை, நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

```sh
npx wdio session drag <from> <to>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `from` | ஆம் | இழுக்க வேண்டிய ref அல்லது selector |
| `to` | ஆம் | விட வேண்டிய இடத்தின் ref அல்லது selector |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு அட்டையை மற்றொரு நெடுவரிசைக்கு நகர்த்தவும்
npx wdio session drag e3 e9
```

இதையும் பார்க்கவும்: [`scroll`](#scroll).

## `scroll` {#scroll}

ஒரு element ஐப் பார்வைக்குக் கொண்டுவர அல்லது பக்கத்தை scroll செய்யும். வலைக்குப் பொருந்தும்.

target இல்லாமல் 600px கீழே scroll செய்யும். Lazy-load செய்யப்படும் உள்ளடக்கம் அடுத்த ஸ்னாப்ஷாட்டில் தோன்றும்.

```sh
npx wdio session scroll [target]
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `target` | இல்லை | Ref, selector, up, down, top அல்லது bottom |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--px <n>` | up/down க்கான pixels (இயல்புநிலை 600) |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு element ஐப் பார்வைக்குக் கொண்டுவரவும்
npx wdio session scroll e40

# மேலும் முடிவுகளை ஏற்றி அவற்றைப் பார்க்கவும்
npx wdio session scroll bottom && npx wdio session snapshot -i

# இரண்டு திரைகள் scroll செய்யவும்
npx wdio session scroll down --px 1200
```

இதையும் பார்க்கவும்: [`swipe`](#swipe), [`snapshot`](#snapshot).

## `swipe` {#swipe}

திரையை swipe செய்யும் (மொபைல்). நேட்டிவ் மொபைலுக்குப் பொருந்தும்.

```sh
npx wdio session swipe <direction>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `direction` | ஆம் | up \| down \| left \| right |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--percent <n>` | Swipe நீளம் 0..1 |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு பட்டியலை scroll செய்து அதைப் பார்க்கவும்
npx wdio session swipe up && npx wdio session snapshot
```

இதையும் பார்க்கவும்: [`scroll`](#scroll), [`tap`](#tap).

## `long-press` {#long-press}

ஒரு element ஐ நீண்ட நேரம் அழுத்தும் (மொபைல்). நேட்டிவ் மொபைலுக்குப் பொருந்தும்.

```sh
npx wdio session long-press <target>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | Ref (e12) அல்லது WebdriverIO selector |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--duration <n>` | மில்லிவினாடிகள் |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு context menu ஐத் திறக்கவும்
npx wdio session long-press e4 --duration 1500
```

இதையும் பார்க்கவும்: [`tap`](#tap).

## `tabs` {#tabs}

tabs ஐப் பட்டியலிடும், திறக்கும், மாற்றும் அல்லது மூடும். வலைக்குப் பொருந்தும்.

துணைக் கட்டளை இல்லாமல், tabs ஐ அவற்றின் index உடன் பட்டியலிடும்; தற்போதையது குறிக்கப்படும். `new` ஒரு tab ஐத் திறந்து அதற்கு மாறும். `switch` மற்றும் `close` ஒரு index அல்லது handle ஐ எடுக்கும்.

```sh
npx wdio session tabs [sub] [arg]
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `sub` | இல்லை | switch \| new \| close |
| `arg` | இல்லை | Index, handle அல்லது URL |

**எடுத்துக்காட்டுகள்**

```sh
# tabs ஐப் பட்டியலிடவும்
npx wdio session tabs

# ஒரு tab ஐத் திறக்கவும்
npx wdio session tabs new http://localhost:3000/help

# முதல் tab க்குத் திரும்பவும்
npx wdio session tabs switch 0

# இரண்டாவது tab ஐ மூடவும்
npx wdio session tabs close 1
```

இதையும் பார்க்கவும்: [`windows`](#windows), [`frame`](#frame).

## `windows` {#windows}

சாளரங்களைப் பட்டியலிடும் அல்லது மாற்றும். வலை, நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

```sh
npx wdio session windows [sub] [arg]
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `sub` | இல்லை | switch |
| `arg` | இல்லை | Index அல்லது handle |

**எடுத்துக்காட்டுகள்**

```sh
# சாளரங்களைப் பட்டியலிடவும்
npx wdio session windows

# இரண்டாவது சாளரத்துக்கு மாறவும்
npx wdio session windows switch 1
```

இதையும் பார்க்கவும்: [`tabs`](#tabs).

## `frame` {#frame}

ஒரு iframe க்குள், parent க்கு அல்லது top க்கு மாறும். வலைக்குப் பொருந்தும்.

பக்க ஸ்னாப்ஷாட் ஏற்கனவே அதன் iframes இன் உள்ளடக்கத்தை, செயல்கள் நேரடியாகப் பயன்படுத்தும் refs உடன் காட்டுகிறது. எனவே ஒரு frame க்குள் சிறிது நேரம் வேலை செய்ய அல்லது ஸ்னாப்ஷாட் சுருக்கிய frame ஐப் பார்க்க மட்டுமே `frame` தேவை. நீங்கள் மீண்டும் மாறும் வரை ஸ்னாப்ஷாட்களும் செயல்களும் தற்போதைய frame க்கே பொருந்தும். `navigate` top document க்குத் திரும்பும்.

```sh
npx wdio session frame <target>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `target` | ஆம் | Ref, selector, parent அல்லது top |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு iframe க்குள் நுழைந்து உள்ளே பார்க்கவும்
npx wdio session frame e12 && npx wdio session snapshot -i

# பக்கத்துக்குத் திரும்பவும்
npx wdio session frame top
```

இதையும் பார்க்கவும்: [`tabs`](#tabs), [`snapshot`](#snapshot).

## `contexts` {#contexts}

native/webview contexts ஐப் பட்டியலிடும் அல்லது மாற்றும். நேட்டிவ் மொபைலுக்குப் பொருந்தும்.

```sh
npx wdio session contexts [sub] [name]
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `sub` | இல்லை | switch |
| `name` | இல்லை | Context பெயர் |

**எடுத்துக்காட்டுகள்**

```sh
# NATIVE_APP மற்றும் WEBVIEW contexts ஐப் பட்டியலிடவும்
npx wdio session contexts

# webview ஐ இயக்கவும்
npx wdio session contexts switch WEBVIEW_com.example.shop
```

இதையும் பார்க்கவும்: [`snapshot`](#snapshot).

## `dialog` {#dialog}

திறந்திருக்கும் dialog ஐ ஏற்கும், நிராகரிக்கும் அல்லது அதன் நிலையைக் காட்டும். வலை, நேட்டிவ் மொபைல் ஆகியவற்றுக்குப் பொருந்தும்.

திறந்திருக்கும் alert, confirm அல்லது prompt பிற செயல்களைத் தடுக்கிறது; அவை இந்தக் கட்டளையை இயக்கும்படி குறிப்புடன் தோல்வியடையும்.

```sh
npx wdio session dialog <sub>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `sub` | ஆம் | accept \| dismiss \| status |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--text <value>` | Prompt உரை (accept க்கு மட்டும்) |

**எடுத்துக்காட்டுகள்**

```sh
# திறந்திருக்கும் dialog ஐக் காட்டவும்
npx wdio session dialog status

# உறுதிப்படுத்தவும்
npx wdio session dialog accept

# ஒரு prompt க்குப் பதிலளிக்கவும்
npx wdio session dialog accept --text "Ada"
```

இதையும் பார்க்கவும்: [`click`](#click).

## `app` {#app}

ஒரு app ஐத் தொடங்கும், நிறுத்தும், நிறுவும் அல்லது அதன் நிலையை வினவும். நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

```sh
npx wdio session app <sub> <id>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `sub` | ஆம் | launch \| terminate \| install \| state |
| `id` | ஆம் | App id, bundle id அல்லது கோப்பு |

**எடுத்துக்காட்டுகள்**

```sh
# app ஐ மறுதொடக்கம் செய்யவும்
npx wdio session app terminate com.example.shop && npx wdio session app launch com.example.shop

# இது இயங்குகிறதா?
npx wdio session app state com.example.shop
```

இதையும் பார்க்கவும்: [`deeplink`](#deeplink), [`background`](#background).

## `deeplink` {#deeplink}

ஒரு deep link ஐத் திறக்கும். நேட்டிவ் மொபைலுக்குப் பொருந்தும்.

```sh
npx wdio session deeplink <url>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `url` | ஆம் | URL |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--package <value>` | Android package அல்லது iOS bundle id |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு தயாரிப்புத் திரையைத் திறக்கவும்
npx wdio session deeplink shop://product/42 --package com.example.shop
```

இதையும் பார்க்கவும்: [`app`](#app).

## `rotate` {#rotate}

சாதனத்தைச் சுழற்றும். நேட்டிவ் மொபைலுக்குப் பொருந்தும்.

```sh
npx wdio session rotate <orientation>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `orientation` | ஆம் | portrait \| landscape |

**எடுத்துக்காட்டுகள்**

```sh
# சாதனத்தைப் பக்கவாட்டில் திருப்பவும்
npx wdio session rotate landscape
```

## `keyboard` {#keyboard}

திரை விசைப்பலகையை மறைக்கும். நேட்டிவ் மொபைலுக்குப் பொருந்தும்.

```sh
npx wdio session keyboard <sub>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `sub` | ஆம் | hide |

**எடுத்துக்காட்டுகள்**

```sh
# விசைப்பலகைக்குக் கீழுள்ள elements ஐ வெளிப்படுத்தவும்
npx wdio session keyboard hide
```

## `background` {#background}

app ஐப் பின்னணிக்கு அனுப்பும். நேட்டிவ் மொபைலுக்குப் பொருந்தும்.

```sh
npx wdio session background <seconds>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `seconds` | ஆம் | வினாடிகள் (-1 அதைப் பின்னணியிலேயே வைத்திருக்கும்) |

**எடுத்துக்காட்டுகள்**

```sh
# app ஐ 3 வினாடிகளுக்குப் பின்னணிக்கு அனுப்பவும்
npx wdio session background 3
```

இதையும் பார்க்கவும்: [`app`](#app).

## `lock` {#lock}

சாதனத்தைப் பூட்டும். நேட்டிவ் மொபைலுக்குப் பொருந்தும்.

```sh
npx wdio session lock
```

**எடுத்துக்காட்டுகள்**

```sh
# திரையைப் பூட்டவும்
npx wdio session lock
```

இதையும் பார்க்கவும்: [`unlock`](#unlock).

## `unlock` {#unlock}

சாதனத்தின் பூட்டைத் திறக்கும். நேட்டிவ் மொபைலுக்குப் பொருந்தும்.

```sh
npx wdio session unlock
```

**எடுத்துக்காட்டுகள்**

```sh
# திரையின் பூட்டைத் திறக்கவும்
npx wdio session unlock
```

இதையும் பார்க்கவும்: [`lock`](#lock).

## `geolocation` {#geolocation}

புவியிருப்பிடத்தை அமைக்கும். வலை, நேட்டிவ் மொபைல் ஆகியவற்றுக்குப் பொருந்தும்.

```sh
npx wdio session geolocation <lat> <lon>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `lat` | ஆம் | அட்சரேகை |
| `lon` | ஆம் | தீர்க்கரேகை |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--accuracy <n>` | மீட்டர்களில் துல்லியம் |

**எடுத்துக்காட்டுகள்**

```sh
# பெர்லினில் இருப்பதாகக் காட்டவும்
npx wdio session geolocation 52.52 13.405
```

இதையும் பார்க்கவும்: [`emulate`](#emulate).

## `emulate` {#emulate}

ஒரு சாதனம், viewport, network, cpu, clock அல்லது BiDi emulation scope ஐ emulate செய்யும். வலைக்குப் பொருந்தும்.

`emulate reset` செய்யும் வரை அல்லது அமர்வு முடியும் வரை emulation நீடிக்கும்; அதே வகையை மீண்டும் அமைத்தால் பழையது மாற்றப்படும். மதிப்பு இல்லாத `emulate device` சாதனப் பெயர்களைப் பட்டியலிடும். Network presets மற்றும் cpu throttling க்கு Chromium உலாவி தேவை.

```sh
npx wdio session emulate <sub> [value]
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `sub` | ஆம் | device \| viewport \| network \| cpu \| clock \| color-scheme \| user-agent \| media \| locale \| timezone \| touch \| orientation \| screen \| viewport-meta \| text-layout \| scripting \| scrollbar \| forced-colors \| reset |
| `value` | இல்லை | emulation க்கான மதிப்பு |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--dpr <n>` | Device pixel ratio (viewport) |
| `--tick <n>` | emulate செய்யப்பட்ட clock ஐ ms அளவுக்கு முன்னகர்த்தும் (clock) |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு தொலைபேசியை emulate செய்யவும்
npx wdio session emulate device "iPhone 15"

# ஒரு viewport ஐ அமைக்கவும்
npx wdio session emulate viewport 375x812 --dpr 3

# offline ஆகவும்
npx wdio session emulate network offline

# Dark mode
npx wdio session emulate color-scheme dark

# தேதியை நிலைநிறுத்தவும்
npx wdio session emulate clock 2030-01-01T00:00:00Z

# இயக்கத்தைக் குறைக்கவும்
npx wdio session emulate media prefersReducedMotion=reduce

# எல்லா emulation களையும் நீக்கவும்
npx wdio session emulate reset
```

இதையும் பார்க்கவும்: [`geolocation`](#geolocation), [`screenshot`](#screenshot).

## `requests` {#requests}

பிடிக்கப்பட்ட network கோரிக்கைகளைப் பட்டியலிடும் (BiDi). வலைக்குப் பொருந்தும்.

```sh
npx wdio session requests
```

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--filter <value>` | Substring அல்லது glob |
| `--failed` | தோல்வியடைந்த கோரிக்கைகள் மட்டும் |
| `--since <value>` | இந்தக் கால அளவுக்குள் வந்த கோரிக்கைகள் மட்டும் |
| `--limit <n>` | அதிகபட்ச வரிகள் (இயல்புநிலை 50) |

**எடுத்துக்காட்டுகள்**

```sh
# API அழைப்புகள் மட்டும்
npx wdio session requests --filter "**/api/**"

# ஒரு click உடைத்த கோரிக்கைகள்
npx wdio session click e3 && npx wdio session requests --failed --since 10s
```

இதையும் பார்க்கவும்: [`mock`](#mock), [`logs`](#logs).

## `mock` {#mock}

ஒரு URL pattern க்கான responses ஐ mock செய்யும் (BiDi). வலைக்குப் பொருந்தும்.

mock id (m1, m2, …) ஐ அச்சிடுகிறது. அதே pattern ஐ மீண்டும் mock செய்தால் முந்தைய mock மாற்றப்படும்.

```sh
npx wdio session mock <pattern>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `pattern` | ஆம் | URL pattern |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--status <n>` | Status code |
| `--body <value>` | JSON/உரையாக body அல்லது ஒரு கோப்புப் பாதை |
| `--header <value>` | Header k:v (மீண்டும் கொடுக்கலாம்) |
| `--abort` | பொருந்தும் கோரிக்கைகளை ரத்துசெய்யும் |
| `--method <value>` | இந்த method மட்டும் |
| `--once` | அடுத்த கோரிக்கை மட்டும் |

**எடுத்துக்காட்டுகள்**

```sh
# நிலையான JSON ஐத் திருப்பவும்
npx wdio session mock "**/api/user" --body '{"name":"Mocked"}'

# அடுத்த கோரிக்கையைத் தோல்வியடையச் செய்யவும்
npx wdio session mock "**/api/cart" --status 500 --once

# படங்களைத் தடுக்கவும்
npx wdio session mock "**/*.png" --abort
```

இதையும் பார்க்கவும்: [`unmock`](#unmock), [`requests`](#requests).

## `unmock` {#unmock}

mocks ஐ நீக்கும். வலைக்குப் பொருந்தும்.

```sh
npx wdio session unmock [pattern]
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `pattern` | இல்லை | Pattern அல்லது mock id |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--all` | எல்லா mocks ஐயும் நீக்கும் |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு mock ஐ நீக்கவும்
npx wdio session unmock m1

# எல்லா mocks ஐயும் நீக்கவும்
npx wdio session unmock --all
```

இதையும் பார்க்கவும்: [`mock`](#mock).

## `cookies` {#cookies}

cookies ஐப் பெறும், அமைக்கும் அல்லது அழிக்கும். வலைக்குப் பொருந்தும்.

துணைக் கட்டளை இல்லாமல், ஒவ்வொரு cookie ஐயும் name=value ஆக அச்சிடும். பெயர் இல்லாத `clear` எல்லா cookies ஐயும் நீக்கும்.

```sh
npx wdio session cookies [sub] [name] [value]
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `sub` | இல்லை | get \| set \| clear |
| `name` | இல்லை | Cookie பெயர் |
| `value` | இல்லை | Cookie மதிப்பு |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--domain <value>` | Cookie domain (set) |
| `--path <value>` | Cookie பாதை (set) |
| `--http-only` | HttpOnly cookie (set) |
| `--secure` | Secure cookie (set) |
| `--same-site <value>` | lax, strict, none அல்லது default (set) |
| `--expiry <n>` | வினாடிகளில் Unix timestamp ஆகக் காலாவதி (set) |

**எடுத்துக்காட்டுகள்**

```sh
# cookies ஐப் பட்டியலிடவும்
npx wdio session cookies

# ஒரு cookie இன் மதிப்பு
npx wdio session cookies get session

# ஒரு cookie ஐ அமைத்து மீண்டும் ஏற்றவும்
npx wdio session cookies set session abc && npx wdio session reload

# எல்லா cookies ஐயும் நீக்கவும்
npx wdio session cookies clear
```

இதையும் பார்க்கவும்: [`storage`](#storage), [`state`](#state).

## `storage` {#storage}

localStorage (அல்லது sessionStorage) ஐப் பெறும், அமைக்கும் அல்லது அழிக்கும். வலைக்குப் பொருந்தும்.

துணைக் கட்டளை இல்லாமல், ஒவ்வொரு பதிவையும் அச்சிடும். key இல்லாத `clear` store ஐக் காலியாக்கும்.

```sh
npx wdio session storage [sub] [key] [value]
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `sub` | இல்லை | get \| set \| clear |
| `key` | இல்லை | Key |
| `value` | இல்லை | மதிப்பு |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--session-storage` | sessionStorage ஐப் பயன்படுத்தும் |

**எடுத்துக்காட்டுகள்**

```sh
# localStorage ஐப் பட்டியலிடவும்
npx wdio session storage

# ஒரு key ஐ அமைக்கவும்
npx wdio session storage set token abc

# sessionStorage ஐக் காலியாக்கவும்
npx wdio session storage clear --session-storage
```

இதையும் பார்க்கவும்: [`cookies`](#cookies), [`state`](#state).

## `state` {#state}

cookies மற்றும் storage ஐச் சேமிக்கும் அல்லது ஏற்றும். வலைக்குப் பொருந்தும்.

`save` தற்போதைய origin இன் cookies, localStorage மற்றும் sessionStorage ஐ ஒரு JSON கோப்பில் எழுதும். `load` அந்த origin ஐத் திறந்து அவற்றை மீட்டமைக்கும், எ.கா. login ஐத் தவிர்க்க.

```sh
npx wdio session state <sub> <file>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `sub` | ஆம் | save \| load |
| `file` | ஆம் | State கோப்பு |

**எடுத்துக்காட்டுகள்**

```sh
# login செய்யப்பட்ட நிலையைச் சேமிக்கவும்
npx wdio session state save .wdio/logged-in.json

# login செய்யப்பட்ட நிலையில் தொடங்கவும்
npx wdio session state load .wdio/logged-in.json && npx wdio session reload
```

இதையும் பார்க்கவும்: [`cookies`](#cookies), [`storage`](#storage).

## `visual` {#visual}

@wdio/visual-service மூலம் visual ஸ்னாப்ஷாட்கள். வலை, நேட்டிவ் மொபைல், நேட்டிவ் டெஸ்க்டாப் ஆகியவற்றுக்குப் பொருந்தும்.

`save` ஒரு baseline ஐ .wdio/visual/baseline இன் கீழ் சேமிக்கும், `check` அதனுடன் ஒப்பிட்டு வேறுபாட்டை அச்சிடும், `accept` கடைசி உண்மையான படத்தை baseline ஆக மாற்றும், `list` tags ஐக் காட்டும். திட்டத்தில் @wdio/visual-service தேவை.

```sh
npx wdio session visual <sub> [tag]
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `sub` | ஆம் | save \| check \| accept \| list |
| `tag` | இல்லை | படத்தின் tag |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--element <value>` | இந்த element மட்டும் |
| `--full` | முழுப் பக்கம் |
| `--tabbable` | Tabbable பக்கம் |
| `--threshold <n>` | சதவீதத்தில் அனுமதிக்கப்பட்ட வேறுபாடு (இயல்புநிலை 0) |
| `--all` | accept: எல்லா tags உம் |

**எடுத்துக்காட்டுகள்**

```sh
# ஒரு baseline ஐச் சேமிக்கவும்
npx wdio session visual save cart

# அதனுடன் ஒப்பிடவும்
npx wdio session visual check cart --threshold 0.5

# நோக்கமுள்ள மாற்றத்தை ஏற்கவும்
npx wdio session visual accept cart
```

இதையும் பார்க்கவும்: [`screenshot`](#screenshot).

## `trace` {#trace}

ஒவ்வொரு படியையும் screenshots மற்றும் ஸ்னாப்ஷாட்களுடன் பதிவுசெய்யும்.

`stop` trace அடைவையும் படிகளின் transcript ஐயும் அச்சிடும்.

```sh
npx wdio session trace <sub>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `sub` | ஆம் | start \| stop |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--screenshots` | ஒவ்வொரு படிக்குப் பின்னும் screenshot (தவிர்க்க --no-screenshots ஐப் பயன்படுத்தவும்) |
| `--snapshots` | ஒவ்வொரு படிக்குப் பின்னும் ஸ்னாப்ஷாட் (தவிர்க்க --no-snapshots ஐப் பயன்படுத்தவும்) |

**எடுத்துக்காட்டுகள்**

```sh
# tracing ஐத் தொடங்கவும்
npx wdio session trace start

# நிறுத்தி transcript ஐ அச்சிடவும்
npx wdio session trace stop
```

இதையும் பார்க்கவும்: [`record`](#record), [`history`](#history).

## `record` {#record}

ஒரு வீடியோவைப் பதிவுசெய்யும். வலை, நேட்டிவ் மொபைல் ஆகியவற்றுக்குப் பொருந்தும்.

```sh
npx wdio session record <sub>
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `sub` | ஆம் | start \| stop |

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--fps <n>` | வினாடிக்கு frames (இயல்புநிலை 5) |
| `--path <value>` | வெளியீட்டுக் கோப்பு |

**எடுத்துக்காட்டுகள்**

```sh
# பதிவைத் தொடங்கவும்
npx wdio session record start

# நிறுத்தி வீடியோவைச் சேமிக்கவும்
npx wdio session record stop --path checkout.mp4
```

இதையும் பார்க்கவும்: [`trace`](#trace), [`screenshot`](#screenshot).

## `history` {#history}

பதிவுசெய்யப்பட்ட படிகளை அச்சிடும்.

பக்கத்தை மாற்றும் ஒவ்வொரு செயலும், அது இயக்கிய WebdriverIO குறியீட்டைப் பதிவுசெய்கிறது. `export` இந்த வரலாற்றை ஒரு spec ஆக மாற்றுகிறது.

```sh
npx wdio session history
```

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--clear` | வரலாற்றை அழிக்கும் |

**எடுத்துக்காட்டுகள்**

```sh
# இதுவரையிலான படிகளைக் காட்டவும்
npx wdio session history

# வைத்திருக்க விரும்பும் படிகளுக்கு முன் பதிவை மீண்டும் தொடங்கவும்
npx wdio session history --clear
```

இதையும் பார்க்கவும்: [`export`](#export), [`exec`](#exec).

## `export` {#export}

வரலாற்றிலிருந்து ஒரு spec ஐ உருவாக்கும்.

பதிவுசெய்யப்பட்ட படிகளுடன் ஒரு describe/it spec ஐ எழுதும். Refs நிலையான selectors ஆகவும், helpers custom commands ஆகவும் மாறும். --out இல்லாவிட்டால் கோப்பு artifacts அடைவுக்குச் செல்லும். அது தேர்ச்சி பெறுகிறதா என உறுதிசெய்ய `wdio run` மூலம் இயக்கவும்.

```sh
npx wdio session export
```

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--out <value>` | வெளியீட்டுக் கோப்பு |
| `--title <value>` | Suite தலைப்பு |
| `--page-objects` | page objects ஐ உருவாக்கும் |
| `--framework <mocha\|jasmine>` | Framework (இயல்புநிலை mocha) |

**எடுத்துக்காட்டுகள்**

```sh
# spec ஐ எழுதவும்
npx wdio session export --out test/specs/cart.e2e.ts

# spec ஐ எழுதி அதை இயக்கவும்
npx wdio session export --out test/specs/cart.e2e.ts && npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

இதையும் பார்க்கவும்: [`history`](#history), [`helpers`](#helpers).

## `resume` {#resume}

wdio run --debug=agent மூலம் இடைநிறுத்தப்பட்ட சோதனையைத் தொடரும்.

`wdio run --debug=agent` தோல்வியடையும் சோதனையை இடைநிறுத்தி, அதை debug-`<worker>` அமர்வாக வெளிப்படுத்துகிறது. எந்தச் செயலைக் கொண்டும் அதை ஆய்வுசெய்து, பின்னர் resume செய்யவும். அந்த அமர்வில் `close` செய்தால், அதற்குப் பதிலாகச் சோதனை தோல்வியடையும்.

```sh
npx wdio session resume
```

**எடுத்துக்காட்டுகள்**

```sh
# இடைநிறுத்தப்பட்ட சோதனையைப் பார்த்து, பின்னர் தொடர விடவும்
npx wdio session -s debug-0-0 snapshot -i && npx wdio session -s debug-0-0 resume
```

இதையும் பார்க்கவும்: [`close`](#close), [`list`](#list).

## `doctor` {#doctor}

உங்கள் சூழலைச் சரிபார்க்கும்.

ஒவ்வொரு சோதனைக்கும் ஒரு வரியை அச்சிடுகிறது; ஒவ்வொரு தோல்விக்கும் ஒரு தீர்வையும் தருகிறது. ஏதேனும் ஒரு சோதனை தோல்வியடைந்தால் 1 உடன் வெளியேறும்.

```sh
npx wdio session doctor [target]
```

**ஆர்குமென்ட்கள்**

| பெயர் | கட்டாயம் | விளக்கம் |
| --- | --- | --- |
| `target` | இல்லை | இந்த இலக்குக்குத் தேவையானவற்றை மட்டும் சரிபார்க்கும் |

**எடுத்துக்காட்டுகள்**

```sh
# அனைத்தையும் சரிபார்க்கவும்
npx wdio session doctor

# ஒரு Android அமர்வுக்குத் தேவையானவற்றைச் சரிபார்க்கவும்
npx wdio session doctor android
```

இதையும் பார்க்கவும்: [`open`](#open).

## `skill` {#skill}

agent skill ஐ அச்சிடும்.

```sh
npx wdio session skill
```

**ஃப்ளாக்குகள்**

| ஃப்ளாக் | விளக்கம் |
| --- | --- |
| `--install <value>` | அதை .agents/skills/wdio-session/SKILL.md இல் (அல்லது இந்த அடைவில்) எழுதும் |

**எடுத்துக்காட்டுகள்**

```sh
# skill ஐ அச்சிடவும்
npx wdio session skill

# இதை இந்தத் திட்டத்தில் சேர்க்கவும்
npx wdio session skill --install .
```