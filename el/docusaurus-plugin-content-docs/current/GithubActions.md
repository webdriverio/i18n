---
id: githubactions
title: Github Actions
description: "Εκτελέστε τα τεστ WebdriverIO στο GitHub Actions προσθέτοντας ένα αρχείο workflow στο αποθετήριό σας."
---

Αν το αποθετήριό σας φιλοξενείται στο Github, μπορείτε να χρησιμοποιήσετε τα [Github Actions](https://docs.github.com/en/actions) για να εκτελείτε τα τεστ σας στην υποδομή του Github.

1. κάθε φορά που κάνετε push αλλαγές
2. σε κάθε δημιουργία pull request
3. σε προγραμματισμένο χρόνο
4. με χειροκίνητη ενεργοποίηση

Στη ρίζα του αποθετηρίου σας, δημιουργήστε έναν κατάλογο `.github/workflows`. Προσθέστε ένα αρχείο Yaml, για παράδειγμα `.github/workflows/ci.yaml`. Σε αυτό θα ρυθμίσετε τον τρόπο εκτέλεσης των τεστ σας.

Δείτε το [jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml) ως υλοποίηση αναφοράς, καθώς και [δείγματα εκτελέσεων τεστ](https://github.com/webdriverio/jasmine-boilerplate/actions?query=workflow%3ACI).

```yaml reference
https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml
```

Βρείτε στα [Github Docs](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/manually-running-a-workflow?tool=cli) περισσότερες πληροφορίες σχετικά με τη δημιουργία αρχείων workflow.

## Firefox σε Windows runners {#firefox-on-windows-runners}

Από προεπιλογή, το Geckodriver δημιουργεί κάθε προσωρινό προφίλ Firefox στο `%TEMP%`, στον δίσκο συστήματος `C:`. Σε έναν Windows runner που φιλοξενείται από το GitHub, πολλές συνεδρίες Firefox που ξεκινούν ταυτόχρονα γεμίζουν την ουρά του δίσκου `C:`. Οι εκτελούμενες συνεδρίες Firefox τότε σταματούν να αποκρίνονται για 5 έως 20 δευτερόλεπτα και τα τεστ λήγουν λόγω χρονικού ορίου.

Όταν το WebdriverIO εκκινεί το Geckodriver σε Windows στο GitHub Actions (όταν έχει οριστεί το `RUNNER_TEMP`), δημιουργεί τα προφίλ Firefox στο `RUNNER_TEMP`, το οποίο βρίσκεται στον `D:` στους runners που φιλοξενούνται από το GitHub. Το Geckodriver εξακολουθεί να διαγράφει κάθε προφίλ όταν τελειώνει η συνεδρία. Ένα `profileRoot` που ορίζετε εσείς έχει πάντα προτεραιότητα. Για να διατηρήσετε τα προφίλ στο `%TEMP%`:

```ts title="wdio.conf.ts"
import os from 'node:os'

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'firefox',
        'wdio:geckodriverOptions': { profileRoot: os.tmpdir() }
    }]
}
```

Μετρήσεις σε `windows-latest` (Windows Server 2025, 2 πυρήνες, 4 λογικοί επεξεργαστές), με έως 4 ταυτόχρονες συνεδρίες Chrome και Firefox, 10 jobs για την καθεμία:

| Προφίλ στο | Παγώματα Firefox 5 s ή περισσότερο | Εκκίνηση συνεδρίας (`POST /session`), διάμεσος / μέγιστο |
|---|---|---|
| `%TEMP%` στον `C:` | 14, σε 7 από 10 jobs | 7.3 s / 36.0 s |
| `RUNNER_TEMP` στον `D:` | 0 | 2.3 s / 13.0 s |

Άλλα συστήματα CI δεν ορίζουν το `RUNNER_TEMP`, οπότε τα προφίλ παραμένουν στο `%TEMP%`. Αν παρατηρήσετε τα ίδια παγώματα εκεί, ορίστε το `profileRoot` σε έναν φάκελο σε δίσκο που δεν είναι ο δίσκος συστήματος:

| Σύστημα CI | Προεπιλογή στο WebdriverIO | Προσωρινός φάκελος του CI |
|---|---|---|
| GitHub Actions, φιλοξενούμενο από το GitHub | προφίλ στο `RUNNER_TEMP` (`D:`) | `RUNNER_TEMP` |
| GitHub Actions, self-hosted | προφίλ στο `RUNNER_TEMP` (ελέγξτε ότι δεν βρίσκεται στον δίσκο συστήματος) | `RUNNER_TEMP` |
| Azure Pipelines | `%TEMP%` (δεν μετρήθηκε) | `AGENT_TEMPDIRECTORY` |
| Jenkins | `%TEMP%` | `WORKSPACE_TMP` |
| Άλλα συστήματα CI | `%TEMP%` | — |