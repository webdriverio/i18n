---
id: dialog
title: Το αντικείμενο Dialog
description: Τα αντικείμενα Dialog αποστέλλονται από το browser μέσω του συμβάντος browser.on('dialog') και επιτρέπουν τον χειρισμό των διαλόγων του προγράμματος περιήγησης.
---

Τα αντικείμενα Dialog αποστέλλονται από το [`browser`](/docs/api/browser) μέσω του συμβάντος `browser.on('dialog')`.

Ένα παράδειγμα χρήσης του αντικειμένου Dialog:

```ts
import { browser } from '@wdio/globals'

await browser.url('https://webdriver.io')
browser.on('dialog', async (dialog) => {
    console.log(dialog.message()) // εμφανίζει: "Hello Dialog"
    await dialog.dismiss()
})

await browser.execute(() => alert('Hello Dialog'))
```

:::note

Οι διάλογοι απορρίπτονται αυτόματα, εκτός εάν υπάρχει τουλάχιστον ένας listener `browser.on('dialog')` ή `browser.once('dialog')`. Όταν υπάρχει listener, πρέπει είτε να αποδεχτεί τον διάλογο με [`dialog.accept()`](/docs/api/dialog/accept) είτε να τον απορρίψει με [`dialog.dismiss()`](/docs/api/dialog/dismiss) - διαφορετικά η σελίδα θα παγώσει περιμένοντας τον διάλογο και ενέργειες όπως το click δεν θα ολοκληρωθούν ποτέ.

:::

:::info Εγγενείς διάλογοι σε κινητές συσκευές

Τα συμβάντα διαλόγων του προγράμματος περιήγησης δεν εκπέμπονται για τους εγγενείς διαλόγους αδειών του iOS/Android. Χειριστείτε τους με τις [`browser.acceptDialog`](/docs/api/mobile/acceptDialog) και [`browser.dismissDialog`](/docs/api/mobile/dismissDialog).

:::