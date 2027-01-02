---
id: exec
title: ஒரு session-இல் code-ஐ இயக்குதல்
description: exec மூலம் நேரடி wdio session-இல் WebdriverIO code மற்றும் assertions-ஐ இயக்குங்கள்.
---

`exec` திறந்திருக்கும் session-இல் WebdriverIO code-ஐ இயக்குகிறது. ஒரு படி ஒற்றை `click` அல்லது `fill`-ஐ விட அதிகமாக இருக்கும்போதும், ஒவ்வொரு assertion-க்கும் இதைப் பயன்படுத்துங்கள்.

```sh
npx wdio session exec -e "await browser.getTitle()"
npx wdio session <<'JS'
await $('aria/Cart (1)').waitForDisplayed()
JS
```

Commands-ஐ எப்போதும் `await` செய்யுங்கள். `$` ஒரு element-ஐத் திருப்பித் தரும், அது இல்லாதபோது error-ஐ throw செய்யும். `$$` ஒரு பட்டியலைத் திருப்பித் தரும். Sync mode இல்லை, `browser.element`-உம் இல்லை.

நீங்கள் declare செய்யும் பெயர்கள் அடுத்த `exec`-இலும் கிடைக்கும். Top-level `import` ஒன்று project directory-இலிருந்து load செய்யப்படும்.

## Arguments {#arguments}

`--args` ஒரு JSON array-ஐ அனுப்புகிறது, அதை code `args` ஆகப் படிக்கிறது. பதிவுசெய்யப்பட்ட மற்றும் export செய்யப்பட்ட code-இல் மதிப்புகள் நேரடியாக எழுதப்பட்டிருக்கும், எனவே ஒவ்வொரு படியும் அவை இல்லாமலே இயங்கும்:

```sh
npx wdio session exec --args '["Cart"]' -e 'await expect($("h1")).toHaveText(args[0])'
```

Args அனுப்பப்படும்போது `args`-ஐ declare செய்யும் அல்லது assign செய்யும் code நிராகரிக்கப்படும். `args`-இன் ஒவ்வொரு பயன்பாடும் ஒரு புதிய மதிப்பாக inline செய்யப்படுகிறது, எனவே identity comparison மற்றும் `args.push(1)` போன்ற method மூலம் செய்யப்படும் mutation ஆகியவை பதிவுசெய்யப்பட்ட மற்றும் export செய்யப்பட்ட code-இல் பாதுகாக்கப்படாது.

## Assertions {#assertions}

`expect-webdriverio` உடன் assertions-ஐ `exec`-இல் வையுங்கள். அதை உங்கள் project-இல் install செய்யுங்கள். அது இல்லாவிட்டால், `expect(...)` ஒரு install குறிப்புடன் தோல்வியடையும்.

```sh
npx wdio session exec -e "await expect($('h1')).toHaveText('Cart')"
```

திரை எப்படித் தோற்றமளிக்கிறது என்பதே கேள்வியாக இருக்கும்போது `visual check <tag>`-ஐப் பயன்படுத்துங்கள். அந்த command-க்கு `@wdio/visual-service` தேவை:

```sh
npx wdio session visual check cart
```

`visual accept cart` அந்த tag-க்கான சமீபத்திய actual image-ஐ baseline மீது நகலெடுக்கிறது. அதே tag prefix-ஐப் பகிரும் பழைய images-ஐ அது நகலெடுக்காது.

## எப்போது shortcut-ஐப் பயன்படுத்த வேண்டும் {#when-to-use-a-shortcut-instead}

ஒரு interaction-க்கு `click`, `fill`, `type`, `press` மற்றும் `tap` ஆகியவை `exec`-ஐ விடச் சுருக்கமானவை, மேலும் அவை இயக்கிய WebdriverIO வரியை அச்சிடுகின்றன. சமீபத்திய [snapshot](/docs/session/snapshots)-இலிருந்து ஒரு ref உடன் அவற்றையே முன்னுரிமையாகப் பயன்படுத்துங்கள். Waits, assertions மற்றும் ஒன்றுக்கு மேற்பட்ட command தேவைப்படும் எதற்கும் `exec`-ஐப் பயன்படுத்துங்கள்.

## அடுத்த படிகள் {#next-steps}

- [ஒரு test-ஐ export செய்தல்](/docs/session/export) — `exec` உட்பட படிகளைச் சேமியுங்கள்
- [Commands](/docs/session-commands) — `exec` மற்றும் `visual` flags