---
id: globals
title: குளோபல்கள்
description: WebdriverIO உங்கள் டெஸ்ட் கோப்புகளில் குளோபல் சூழலில் வைக்கும் முறைகள் மற்றும் ஆப்ஜெக்ட்கள் பற்றிய விளக்கம்.
---

உங்கள் டெஸ்ட் கோப்புகளில், WebdriverIO இந்த ஒவ்வொரு முறைகளையும் ஆப்ஜெக்ட்களையும் குளோபல் சூழலில் வைக்கிறது. அவற்றைப் பயன்படுத்த நீங்கள் எதையும் import செய்ய வேண்டியதில்லை. இருப்பினும், நீங்கள் வெளிப்படையான imports-ஐ விரும்பினால், `import { browser, $, $$, expect } from '@wdio/globals'` என்று செய்து, உங்கள் WDIO கட்டமைப்பில் `injectGlobals: false` என அமைக்கலாம்.

வேறுவிதமாக கட்டமைக்கப்படாவிட்டால், பின்வரும் குளோபல் ஆப்ஜெக்ட்கள் அமைக்கப்படும்:

- `browser`: WebdriverIO [Browser object](https://webdriver.io/docs/api/browser)
- `driver`: `browser`-க்கான மாற்றுப்பெயர் (மொபைல் டெஸ்ட்களை இயக்கும்போது பயன்படுத்தப்படுகிறது)
- `multiRemoteBrowser`: `browser` அல்லது `driver`-க்கான மாற்றுப்பெயர், ஆனால் [multi-remote](/docs/multiremote) அமர்வுகளுக்கு மட்டுமே அமைக்கப்படும்
- `$`: ஒரு element-ஐப் பெறுவதற்கான கட்டளை (மேலும் அறிய [API docs](/docs/api/browser/$) பார்க்கவும்)
- `$$`: elements-ஐப் பெறுவதற்கான கட்டளை (மேலும் அறிய [API docs](/docs/api/browser/$$) பார்க்கவும்)
- `expect`: WebdriverIO-க்கான assertion framework ([API docs](/docs/api/expect-webdriverio) பார்க்கவும்)

__குறிப்பு:__ பயன்படுத்தப்படும் frameworks (எ.கா. Mocha அல்லது Jasmine) தங்கள் சூழலை bootstrap செய்யும்போது குளோபல் மாறிகளை அமைப்பதில் WebdriverIO-க்கு எந்தக் கட்டுப்பாடும் இல்லை.