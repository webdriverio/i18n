---
id: export
title: ஒரு அமர்வை சோதனையாக ஏற்றுமதி செய்தல்
description: wdio session-இல் நீங்கள் இயக்கிய படிகளை ஒரு spec, page objects மற்றும் custom commands ஆக மாற்றுங்கள்.
---

`export` பதிவுசெய்யப்பட்ட படிகளிலிருந்து ஒரு spec-ஐ எழுதுகிறது. Refs நிலையான selectors-ஆல் மாற்றப்படுகின்றன. ஒரு வலைப்பக்கத்திற்கு, பின்வருவனவற்றில் சரியாக ஒரே ஒரு element-உடன் பொருந்தும் முதலாவது பயன்படுத்தப்படுகிறது: ஒரு test id (`data-testid`, `data-test`, `data-qa`), `role/button[name="Add to cart"]` போன்ற ஒரு [role selector](/docs/selectors#role-selector), ஒரு accessible name (`aria/Add to cart`), ஒரு id, ஒரு button அல்லது link-இன் உரை, ஒரு form field பெயர், இறுதியாக ஒரு CSS path.

Snapshot கணக்கிட்ட பெயர், driver கணக்கிடும் பெயராக இல்லாமல் இருக்கக்கூடும் போது role selector அல்லது accessible name தவிர்க்கப்படுகிறது; எடுத்துக்காட்டாக, ஒரு icon-க்கு அருகிலுள்ள பெயர், non-breaking space கொண்ட பெயர் அல்லது block elements முழுவதும் பரவியுள்ள பெயர். இது WebDriver BiDi-இலும் classic sessions-இலும் நிகழ்கிறது, அப்போது அதற்குப் பதிலாக உரை அல்லது CSS path பயன்படுத்தப்படுகிறது. Shadow roots-க்குள் உள்ள பல பெயரற்ற buttons-இல் ஒன்று போன்று, element-க்கு எந்த selector-உம் இல்லாதபோது, action இன்னும் ref-இலேயே இயங்குகிறது. அந்தப் படி ஒரு comment-உடன் `ref('e12')` ஆகப் பதிவுசெய்யப்படுகிறது: இது session-இல் மீண்டும் இயங்கும், ஆனால் அந்தப் படி நீக்கப்படும் வரை அல்லது ஒரு selector-உடன் மீண்டும் எழுதப்படும் வரை `export` `Step N still contains ref()` என்று கூறி நின்றுவிடும்.

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

நீங்கள் ஏற்றுமதி செய்வதற்கு முன் `history` படிகளை அச்சிடுகிறது. `history clear` அவற்றை நீக்குகிறது.

## Page objects {#page-objects}

`--page-objects` spec-க்கு அருகில் ஒரு page object-ஐ எழுதுகிறது. Selectors அவை இயங்கிய path-இன் அடிப்படையில் குழுவாக்கப்படுகின்றன. பதிவுசெய்யப்பட்ட படியில் உள்ள ஒரு literal `$('…')` ஒரு getter ஆக மாறுகிறது. `$$`, தற்செயலாக `$('…')`-ஐக் கொண்டிருக்கும் strings, மற்றும் ஒரு dynamic `$(selector)` ஆகியவை உள்ளபடியே இருக்கும்.

```sh
npx wdio session export --page-objects --out test/specs/cart.e2e.ts
```

Output directory-இல் ஏற்கனவே உள்ள ஒரு page object-ஐ மேலெழுத இந்த command மறுக்கிறது. முதலில் `--out`-ஐ மாற்றுங்கள் அல்லது அந்தக் கோப்பை நீக்குங்கள். Spec கோப்பு மட்டும் மீண்டும் எழுதப்படுகிறது.

ஒரு `exec` படியின் மேற்பகுதியில் உள்ள `import`, test function-க்கு வெளியே spec-இன் மேற்பகுதிக்கு நகர்த்தப்படுகிறது.

## Helpers {#helpers}

ஒரு படி `exec`-க்கு மிக நீளமாக இருக்கும்போது `.wdio/helpers/`-இன் கீழ் ஒரு கோப்பைச் சேர்க்கவும். ஒவ்வொரு கோப்பும் browser-ஐப் பெற்று `addCommand` மூலம் commands-ஐப் பதிவுசெய்யும் ஒரு function-ஐ default-export செய்கிறது. Relative imports அந்தக் கோப்பைப் பொறுத்தே relative ஆக இருக்கும். Bare package imports project-இலிருந்து resolve செய்யப்படுகின்றன.

```js title=".wdio/helpers/login.js"
import { mark } from './util.js'

export default function login (browser) {
    browser.addCommand('fillLogin', async (email) => {
        await browser.$('#email').setValue(email + mark)
    })
}
```

Session திறக்கும்போதும், மீண்டும் `npx wdio session helpers --reload` மூலமும் helpers ஏற்றப்படுகின்றன. `.wdio/helpers` இன்னும் இல்லையெனில், session அதற்காகக் கண்காணிக்கிறது. ஏற்றுமதி செய்யப்பட்ட சோதனையில் helpers custom commands ஆக மாறுகின்றன.

## அடுத்த படிகள் {#next-steps}

- [Code-ஐ இயக்குதல்](/docs/session/exec) — `export` பதிவுசெய்யும் படிகள்
- [Commands](/docs/session-commands) — `export`, `history` மற்றும் `helpers` flags