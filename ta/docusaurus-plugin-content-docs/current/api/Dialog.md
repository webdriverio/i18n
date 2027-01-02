---
id: dialog
title: டயலாக் ஆப்ஜெக்ட்
description: browser.on('dialog') நிகழ்வின் மூலம் அனுப்பப்படும் டயலாக் ஆப்ஜெக்ட்டைப் பயன்படுத்தி உலாவி டயலாக்குகளைக் கையாளுவது எப்படி என்பதை அறிக.
---

டயலாக் ஆப்ஜெக்ட்கள் [`browser`](/docs/api/browser) மூலம் `browser.on('dialog')` நிகழ்வின் வழியாக அனுப்பப்படுகின்றன.

டயலாக் ஆப்ஜெக்ட்டைப் பயன்படுத்துவதற்கான ஒரு எடுத்துக்காட்டு:

```ts
import { browser } from '@wdio/globals'

await browser.url('https://webdriver.io')
browser.on('dialog', async (dialog) => {
    console.log(dialog.message()) // வெளியீடு: "Hello Dialog"
    await dialog.dismiss()
})

await browser.execute(() => alert('Hello Dialog'))
```

:::note

குறைந்தபட்சம் ஒரு `browser.on('dialog')` அல்லது `browser.once('dialog')` listener இல்லையெனில், டயலாக்குகள் தானாகவே நிராகரிக்கப்படும். ஒரு listener இருக்கும்போது, அது டயலாக்கை [`dialog.accept()`](/docs/api/dialog/accept) அல்லது [`dialog.dismiss()`](/docs/api/dialog/dismiss) செய்ய வேண்டும் - இல்லையெனில் பக்கம் டயலாக்கிற்காகக் காத்திருந்து உறைந்துவிடும், மேலும் click போன்ற செயல்கள் ஒருபோதும் முடிவடையாது.

:::

:::info மொபைல் நேட்டிவ் டயலாக்குகள்

நேட்டிவ் iOS/Android அனுமதி டயலாக்குகளுக்கு உலாவி டயலாக் நிகழ்வுகள் வெளியிடப்படுவதில்லை. அவற்றைக் கையாள அதற்குப் பதிலாக [`browser.acceptDialog`](/docs/api/mobile/acceptDialog) மற்றும் [`browser.dismissDialog`](/docs/api/mobile/dismissDialog) ஆகியவற்றைப் பயன்படுத்தவும்.

:::