---
id: browser-logs
title: Αρχεία καταγραφής του προγράμματος περιήγησης
description: "Καταγράψτε τα μηνύματα κονσόλας του προγράμματος περιήγησης κατά τη διάρκεια ενός τεστ με τα συμβάντα καταγραφής του WebDriver Bidi και κάντε ελέγχους επί των μηνυμάτων που συλλέχθηκαν."
---

Κατά την εκτέλεση τεστ, το πρόγραμμα περιήγησης μπορεί να καταγράφει σημαντικές πληροφορίες που σας ενδιαφέρουν ή στις οποίες θέλετε να κάνετε ελέγχους (assertions).

<Tabs
defaultValue="bidi"
values={[
    {label: 'Bidi', value: 'bidi'},
    {label: 'Classic (Deprecated)', value: 'classic'
}]
}>

<TabItem value='bidi'>

Όταν χρησιμοποιείτε το WebDriver Bidi, που είναι ο προεπιλεγμένος τρόπος με τον οποίο το WebdriverIO αυτοματοποιεί το πρόγραμμα περιήγησης, μπορείτε να εγγραφείτε σε συμβάντα που προέρχονται από το πρόγραμμα περιήγησης. Για συμβάντα καταγραφής πρέπει να ακούτε το `log.entryAdded'`, π.χ.:

```ts
await browser.sessionSubscribe({ events: ['log.entryAdded'] })

/**
 * επιστρέφει: {"type":"console","method":"log","realm":null,"args":[{"type":"string","value":"Hello Bidi"}],"level":"info","text":"Hello Bidi","timestamp":1657282076037}
 */
browser.on('log.entryAdded', (entryAdded) => console.log('received %s', entryAdded))
```

Σε ένα τεστ μπορείτε απλώς να προσθέτετε τα συμβάντα καταγραφής σε έναν πίνακα και να κάνετε ελέγχους σε αυτόν τον πίνακα μόλις ολοκληρωθεί η ενέργειά σας, π.χ.:

```ts
import type { local } from 'webdriver'

describe('should log when doing a certain action', () => {
    const logs: string[] = []

    function logEvents (event: local.LogEntry) {
        logs.push(event.text) // προσθήκη του μηνύματος καταγραφής στον πίνακα
    }

    before(async () => {
        await browser.sessionSubscribe({ events: ['log.entryAdded'] })
        browser.on('log.entryAdded', logEvents)
    })

    it('should trigger the console event', () => {
        // προκαλέστε το πρόγραμμα περιήγησης να στείλει ένα μήνυμα στην κονσόλα
        ...

        // έλεγχος αν καταγράφηκε το μήνυμα
        expect(logs).toContain('Hello Bidi')
    })

    // καθαρισμός του listener στο τέλος
    after(() => {
        browser.off('log.entryAdded', logEvents)
    })
})
```

</TabItem>

<TabItem value='classic'>

Αν το Bidi είναι απενεργοποιημένο με τη δυνατότητα (capability) `'wdio:enforceWebDriverClassic': true`, οι συνεδρίες Chromium μπορούν ακόμα να διαβάσουν την προσωρινή μνήμη καταγραφής του προγράμματος περιήγησης με το `getLogs`:

```ts
const logs = await browser.getLogs('browser')
const logMessage = logs.find((log) => log.message.includes('Hello Bidi'))
expect(logMessage).toBeTruthy()
```

Σημείωση: η εντολή `getLogs` μπορεί να ανακτήσει μόνο τα πιο πρόσφατα αρχεία καταγραφής από το πρόγραμμα περιήγησης. Ενδέχεται να διαγράψει τελικά μηνύματα καταγραφής αν γίνουν πολύ παλιά.
</TabItem>

</Tabs>

Λάβετε υπόψη ότι μπορείτε να χρησιμοποιήσετε αυτή τη μέθοδο για να ανακτήσετε μηνύματα σφάλματος και να επαληθεύσετε αν η εφαρμογή σας αντιμετώπισε κάποιο σφάλμα.