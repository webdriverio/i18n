---
id: faq
title: Συχνές Ερωτήσεις
description: "Βρείτε απαντήσεις σε συχνές ερωτήσεις σχετικά με τον οπτικό έλεγχο, όπως η ενημέρωση των baselines, η διόρθωση σφαλμάτων εγκατάστασης του canvas και η αναβάθμιση στην v10."
---

### Χρειάζεται να χρησιμοποιήσω τις μεθόδους `save(Screen/Element/FullPageScreen)` όταν θέλω να εκτελέσω το `check(Screen/Element/FullPageScreen)`; {#do-i-need-to-use-a-savescreenelementfullpagescreen-methods-when-i-want-to-run-checkscreenelementfullpagescreen}

Όχι, δεν χρειάζεται να το κάνετε αυτό. Το `check(Screen/Element/FullPageScreen)` θα το κάνει αυτόματα για εσάς.

### Τα οπτικά μου τεστ αποτυγχάνουν λόγω διαφοράς, πώς μπορώ να ενημερώσω το baseline μου; {#my-visual-tests-fail-with-a-difference-how-can-i-update-my-baseline}

Μπορείτε να ενημερώσετε τις εικόνες baseline μέσω της γραμμής εντολών προσθέτοντας το όρισμα `--update-visual-baseline`. Αυτό θα

-   αντιγράψει αυτόματα το πραγματικό στιγμιότυπο οθόνης που λήφθηκε και θα το τοποθετήσει στον φάκελο baseline
-   αν υπάρχουν διαφορές, θα αφήσει το τεστ να περάσει επειδή το baseline έχει ενημερωθεί

**Χρήση:**

```sh
npm run test.local.desktop  --update-visual-baseline
```

Όταν εκτελείτε με logs σε λειτουργία info/debug, θα δείτε να προστίθενται τα ακόλουθα logs

```logs
[0-0] ..............
[0-0] #####################################################################################
[0-0]  INFO:
[0-0]  Updated the actual image to
[0-0]  /Users/wswebcreation/Git/wdio/visual-testing/localBaseline/chromel/demo-chrome-1366x768.png
[0-0] #####################################################################################
[0-0] ..........
```

### Width and height cannot be negative {#width-and-height-cannot-be-negative}

Είναι πιθανό να εμφανιστεί το σφάλμα `Width and height cannot be negative`. Στις 9 από τις 10 περιπτώσεις αυτό σχετίζεται με τη δημιουργία εικόνας ενός στοιχείου που δεν βρίσκεται στο ορατό πεδίο. Βεβαιωθείτε πάντα ότι το στοιχείο βρίσκεται στο ορατό πεδίο πριν προσπαθήσετε να δημιουργήσετε εικόνα του στοιχείου.

### Η εγκατάσταση του Canvas στα Windows απέτυχε με logs του Node-Gyp {#installation-of-canvas-on-windows-failed-with-node-gyp-logs}

Αν αντιμετωπίσετε προβλήματα με την εγκατάσταση του Canvas στα Windows λόγω σφαλμάτων του Node-Gyp, σημειώστε ότι αυτό ισχύει μόνο για την Έκδοση 4 και παλαιότερες. Για να αποφύγετε αυτά τα προβλήματα, εξετάστε το ενδεχόμενο αναβάθμισης στην Έκδοση 5 ή νεότερη, η οποία δεν έχει αυτές τις εξαρτήσεις. Οι Εκδόσεις 5 έως 9 χρησιμοποιούσαν το [Jimp](https://github.com/jimp-dev/jimp) για την επεξεργασία εικόνων· η Έκδοση 10 και νεότερες χρησιμοποιούν τα [fast-png](https://github.com/image-js/fast-png) και [Pixelmatch](https://github.com/mapbox/pixelmatch) χωρίς native εξαρτήσεις.

Αν εξακολουθείτε να χρειάζεται να επιλύσετε τα προβλήματα με την Έκδοση 4, ελέγξτε:

-   την ενότητα Node Canvas στον οδηγό [Ξεκινώντας](/docs/visual-testing#system-requirements)
-   [αυτή την ανάρτηση](https://spin.atomicobject.com/2019/03/27/node-gyp-windows/) για την Επίλυση Προβλημάτων του Node-Gyp στα Windows. (Ευχαριστούμε τον [IgorSasovets](https://github.com/IgorSasovets))

### Αναβάθμισα στην v11, γιατί άλλαξε ένα ποσοστό αναντιστοιχίας; {#i-upgraded-to-v11-why-did-a-mismatch-percentage-change}

Στην v11 η μηχανή σύγκρισης είναι το pixelmatch 8, το οποίο μετρά τις διαφορές χρώματος στον χρωματικό χώρο OKLab με την απόσταση HyAB αντί για YIQ. Η κλίμακα του threshold (`0` έως `1`) και τα presets `ignore*` δεν άλλαξαν, αλλά ο αριθμός των διαφορετικών pixels μπορεί να αλλάξει ελαφρώς για τις ίδιες εικόνες (περίπου −3 % έως +3 % σε πραγματικά στιγμιότυπα οθόνης). Αν ένας έλεγχος εξαρτάται από ένα ακριβές ποσοστό αναντιστοιχίας ή από μια αυστηρή ανοχή, ελέγξτε τον ξανά και ενημερώστε το baseline με `--update-visual-baseline` μόνο όταν το νέο αποτέλεσμα είναι σωστό. Ορισμένες διορθώσεις μπορούν επίσης να αλλάξουν ένα baseline μία φορά, για παράδειγμα τα στιγμιότυπα οθόνης στοιχείων σε iOS για στοιχεία μεγαλύτερα από το viewport, τα οποία πλέον δεν έχουν μαύρη περιοχή. Δείτε τον [οδηγό μετάβασης στην v11](https://github.com/webdriverio/visual-testing/blob/main/docs/v11-migration.md).

### Αναβάθμισα στην v10, γιατί αποτυγχάνουν τα οπτικά μου τεστ; {#i-upgraded-to-v10-why-are-my-visual-tests-failing}

Η μηχανή σύγκρισης άλλαξε από το ResembleJS στο [Pixelmatch](https://github.com/mapbox/pixelmatch) στην v10. Το Pixelmatch χρησιμοποιεί ένα αντιληπτικό (YIQ) χρωματικό μοντέλο αντί για raw RGB, οπότε τα ποσοστά αναντιστοιχίας διαφέρουν από την v9. Τα τεστ σας δεν έχουν χαλάσει· απλώς τα baselines πρέπει να αναδημιουργηθούν μία φορά. Εκτελέστε τα τεστ σας με `--update-visual-baseline` για να αποδεχτείτε τις νέες τιμές, ή διαγράψτε τον φάκελο baseline και αφήστε το `autoSaveBaseline` να τον δημιουργήσει ξανά.