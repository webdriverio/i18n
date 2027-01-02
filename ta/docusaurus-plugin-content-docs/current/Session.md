---
id: session
title: wdio session
description: சிறிய wdio session கட்டளைகள் மூலம் shell-இலிருந்து ஒரு browser, மொபைல் app அல்லது desktop app-ஐ இயக்கி, பின்னர் அந்தப் படிகளை ஒரு test-ஆக export செய்யுங்கள்.
---

`wdio session` பல சிறிய shell கட்டளைகளுக்கு இடையே ஒரு WebdriverIO session-ஐ உயிர்ப்புடன் வைத்திருக்கிறது. ஒரு UI-ஐ ஆராயவும், ஒரு மாற்றத்தைச் சரிபார்க்கவும், வேலை செய்த படிகளை ஒரு test-ஆக மாற்றவும் இதைப் பயன்படுத்துங்கள். இது `@wdio/cli` (WebdriverIO v10)-இன் ஒரு பகுதியாகும்.

```sh
npx wdio session open chrome http://localhost:3000
npx wdio session snapshot --interactive
npx wdio session click e3
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio session close
```

Session-இன் பெயர் `default`. ஒரே நேரத்தில் இரண்டு session-கள் தேவைப்படும்போது மட்டும் `-s <name>`-ஐக் கொடுங்கள். [targets](/docs/session/targets) பக்கம் ஒரு Expo guinea pig app-ஐ headed Chrome window-இலும் Electron window-இலும், இரண்டையும் desktop அளவில் இயக்குகிறது. அதே app-க்கான Android மற்றும் iOS கட்டளைகள் அந்தப் பக்கத்தில் உள்ளன.

## நிறுவுதல் {#install}

`wdio session` என்பது WebdriverIO CLI-இன் ஒரு பகுதியாகும். `npx wdio` unscoped [`wdio`](https://www.npmjs.com/package/wdio) package-ஐ நிறுவி அந்த CLI-ஐ இயக்குகிறது. `@wdio/session`-ஐ நீங்களே நிறுவ வேண்டியதில்லை.

```sh
npx wdio session --help
npx wdio session click --help
```

`--help` workflow, குழுவாகப் பிரிக்கப்பட்ட actions, global flags மற்றும் exit codes ஆகியவற்றை அச்சிடுகிறது. `<action> --help` அந்த action-இன் arguments, flags, platforms, எடுத்துக்காட்டுகள் மற்றும் தொடர்புடைய actions ஆகியவற்றை அச்சிடுகிறது. இதே உரை [commands](/docs/session-commands) பக்கத்திலும் உள்ளது. Agent skill முக்கிய loop-ஐ மட்டுமே வைத்திருந்து, மீதமுள்ளவற்றுக்கு agents-ஐ `--help`-க்கு அனுப்புகிறது; இதனால் CLI மாறும்போது அது காலாவதியாவதில்லை.

ஒரு project-ஐ இவ்வாறு scaffold செய்யுங்கள்:

```sh
npm init wdio@latest
```

`.agents/skills/wdio-session/SKILL.md`, ஒரு `AGENTS.md` பகுதி மற்றும் ஒரு `.wdio/session/` gitignore பதிவு ஆகியவற்றை எழுத "Set up coding agent support"-ஐ ஏற்றுக்கொள்ளுங்கள். பின்னர் skill-ஐ இவ்வாறு நிறுவலாம்:

```sh
npx wdio session skill --install .
```

`npx wdio session doctor` Node.js, browser, Appium, SDKs மற்றும் cloud credentials ஆகியவற்றைச் சரிபார்க்கிறது. `doctor <target>` அந்த target-க்குத் தேவையானவற்றை மட்டுமே சரிபார்க்கிறது. ஏதேனும் ஒரு சரிபார்ப்பு தோல்வியடைந்தால் process 1 உடன் வெளியேறுகிறது.

## ஒரு பக்கத்தைத் திறந்து அதில் செயல்படுதல் {#open-a-page-and-act-on-it}

Headless Chrome-ஐத் திறக்கவும் (window-ஐக் காட்ட `--headed`-ஐச் சேர்க்கவும்). `open` பக்கத்தின் interactive elements-ஐ அச்சிடுகிறது:

```sh
npx wdio session open chrome http://localhost:3000
```

ஒரு element `button "Add to cart" [ref=e3]` போலத் தோன்றும். அந்த ref-ஐப் பயன்படுத்துங்கள். ஒவ்வொரு action-உம் பக்கத்தில் என்ன மாற்றியது என்பதைப் புதிய elements-க்கான refs உடன் தெரிவிக்கிறது; எனவே தனியாக ஒரு `snapshot` தேவைப்படுவது அரிது:

```sh
npx wdio session click e3
npx wdio session exec -e "await expect($('aria/Cart (1)')).toBeDisplayed()"
```

`open firefox`, `open edge` மற்றும் `open safari` அதே URL-ஐ ஏற்கின்றன. Chrome, Firefox மற்றும் Edge நிறுவப்படாதபோது, முதல் பயன்பாட்டில் பதிவிறக்கம் செய்யப்படுகின்றன. Local Safari-க்கு macOS தேவை. Cloud அல்லது remote Safari எந்த host-இலிருந்தும் வேலை செய்யும்.

### Android {#android}

Android மற்றும் iOS Appium 3 மூலம் இயங்குகின்றன. `doctor android` விடுபட்ட server அல்லது driver-ஐ நிறுவுதல் கட்டளையுடன் தெரிவிக்கிறது.

```sh
npx wdio session doctor android
npx wdio session open android --app ./shop.apk
npx wdio session snapshot --interactive
npx wdio session tap e3
```

iOS: `open ios --bundle-id com.example.shop`. Native desktop: `open macos --bundle-id com.example.shop` மற்றும் `open windows --app Root`.

### Electron {#electron}

```sh
npx wdio session open electron ./main.js
npx wdio session snapshot --interactive
npx wdio session click e2
```

`open tauri ./my-app` மற்றும் `open dioxus ./my-app` ஆகியவற்றுக்கு அவற்றின் driver `PATH`-இல் இருக்க வேண்டும். `DISPLAY` அல்லது `WAYLAND_DISPLAY` இல்லாத Linux-இல், Xvfb அல்லது weston-ஐ நிறுவுங்கள்.

## கவனிப்பு மற்றும் refs {#observation-and-refs}

| கட்டளை | இதற்குப் பயன்படுத்துங்கள் |
| --- | --- |
| `snapshot --interactive` | நீங்கள் செயல்படக்கூடிய elements, ஒவ்வொன்றும் ஒரு ref உடன் |
| `snapshot --compact` | பெயரில்லாத வெற்று wrappers நீக்கப்பட்ட அதே tree |
| `snapshot --urls` | ஒவ்வொரு link-இலும் உள்ள link முகவரிகள் |
| `find "Add to cart"` | ஒரு புதிய snapshot-இலிருந்து ஒரு வரி |
| `diff`, `snapshot --diff` | முந்தைய snapshot-க்குப் பிறகு என்ன மாறியது |
| `screenshot` | Layout. ஒரு snapshot கேள்விக்குப் பதிலளிக்கும்போது இதைத் தவிர்க்கவும் |
| `pdf` | தற்போதைய பக்கத்தின் ஒரு PDF (`pdf report.pdf`). BiDi sessions headed மற்றும் headless இரண்டிலும் அச்சிடுகின்றன |
| `source` | பக்கத்தின் HTML அல்லது native XML |

Refs சமீபத்திய snapshot-இலிருந்து வருகின்றன. Navigation-க்குப் பிறகு, மீண்டும் snapshot எடுக்கவும். பழைய ref `REF_STALE` உடன் தோல்வியடையும். தெரியாத ref `REF_NOT_FOUND` உடன் தோல்வியடையும்.

## `exec` {#exec}

`exec` WebdriverIO code-ஐ இயக்குகிறது. கட்டளைகளை எப்போதும் `await` செய்யுங்கள். `$` ஒரு element-ஐத் திருப்பித் தருகிறது, அது இல்லாதபோது பிழையை எறிகிறது. Sync mode இல்லை, `browser.element`-உம் இல்லை.

```sh
npx wdio session exec -e "await browser.getTitle()"
npx wdio session <<'JS'
await $('aria/Cart (1)').waitForDisplayed()
JS
```

`expect-webdriverio` உடன் assertions-ஐ `exec`-இல் வையுங்கள். திரை எப்படித் தோன்றுகிறது என்பதே கேள்வியாக இருக்கும்போது `visual check <tag>`-ஐப் பயன்படுத்துங்கள் (`@wdio/visual-service` தேவை).

## Export {#export}

`export` பதிவுசெய்யப்பட்ட படிகளிலிருந்து ஒரு spec-ஐ எழுதுகிறது. Refs நிலையான selectors-ஆல் மாற்றப்படுகின்றன.

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
npx wdio session close
```

`open firefox`, `open edge` மற்றும் `open safari` அதே URL-ஐ ஏற்கின்றன. பிற targets, snapshots, `exec`, export மற்றும் இடைநிறுத்தப்பட்ட test run ஆகியவை இந்தப் பிரிவில் தனிப் பக்கங்களாக உள்ளன.

## இந்தப் பிரிவு {#this-section}

| பக்கம் | இதற்குப் பயன்படுத்துங்கள் |
| --- | --- |
| [Targets](/docs/session/targets) | Browsers, Android, iOS, desktop, Electron, Tauri, Dioxus மற்றும் cloud devices, Chrome, Android மற்றும் Electron-இல் உள்ள demo app உட்பட |
| [Snapshots and refs](/docs/session/snapshots) | திரையில் என்ன உள்ளது, மற்றும் நீங்கள் click செய்யும் refs |
| [Run code](/docs/session/exec) | `exec`, assertions மற்றும் visual checks |
| [Export a test](/docs/session/export) | Specs, page objects மற்றும் `.wdio/helpers` |
| [Debug a test](/docs/session/debug) | `wdio run --debug=agent` மற்றும் `wdio repl --session` |
| [Commands](/docs/session-commands) | ஒவ்வொரு action மற்றும் flag |

## சிக்கல் தீர்த்தல் {#troubleshooting}

| செய்தி | என்ன செய்ய வேண்டும் |
| --- | --- |
| `SESSION_EXISTS` | அந்தப் பெயர் ஏற்கனவே இயங்கிக்கொண்டிருக்கிறது. `-s` மூலம் வேறொரு பெயரைப் பயன்படுத்துங்கள், அல்லது `open --replace`. |
| `REF_STALE` / `REF_NOT_FOUND` | `snapshot`-ஐ மீண்டும் இயக்கி, அந்த output-இலிருந்து ஒரு ref-ஐப் பயன்படுத்துங்கள். |
| `NOT_EDITABLE` | `fill` target திருத்தக்கூடிய field அல்ல, அதற்குள் (அல்லது `aria-controls`/`aria-owns`/label-க்குப் பின்னால்) ஒற்றைத் திருத்தக்கூடிய field-உம் இல்லை. `snapshot --scope <target>`-ஐ இயக்கி field ref-ஐ fill செய்யுங்கள். |
| `MISSING_DEPENDENCY` | பிழையில் குறிப்பிடப்பட்ட package-ஐ நிறுவுங்கள், அல்லது `wdio session doctor <target>`-ஐ இயக்குங்கள். |
| `MISSING_APPIUM_DRIVER` | பிழையில் உள்ள `npx appium driver install …` வரியை இயக்குங்கள். |
| `MISSING_CREDENTIALS` | குறிப்பிடப்பட்ட variables-ஐ export செய்யுங்கள். Doctor அவற்றின் மதிப்புகளை ஒருபோதும் அச்சிடாது. |
| `Session closed from wdio session` | Debug session மூடப்பட்டது. Test தொடர வேண்டுமெனில் close செய்வதற்குப் பதிலாக resume செய்யுங்கள். |

Exit codes: 0 வெற்றி, 1 action தோல்வியடைந்தது, 2 பயன்பாட்டுப் பிழை, 3 விடுபட்ட dependency அல்லது credentials, 4 அந்தப் பெயரில் session இல்லை.

## அடுத்த படிகள் {#next-steps}

- [Targets](/docs/session/targets) — ஒரு browser, ஒரு Android அல்லது iOS app, அல்லது ஒரு Electron window-ஐத் திறக்கவும்
- [WebdriverIO for Coding Agents](/docs/ai-agents) — skill, docs மற்றும் project விதிகள்
- [wdio session commands](/docs/session-commands) — ஒவ்வொரு action மற்றும் flag