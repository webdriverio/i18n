---
id: methods
title: Μέθοδοι
description: "Χρησιμοποιήστε τις μεθόδους save και check της υπηρεσίας visual για να καταγράψετε στιγμιότυπα οθόνης και να συγκρίνετε οθόνες, στοιχεία και πλήρεις σελίδες με εικόνες αναφοράς."
---

Οι παρακάτω μέθοδοι προστίθενται στο καθολικό αντικείμενο [`browser`](/docs/api/browser) του WebdriverIO.

## Μέθοδοι Αποθήκευσης {#save-methods}

:::info ΣΥΜΒΟΥΛΗ
Χρησιμοποιήστε τις Μεθόδους Αποθήκευσης μόνο όταν **δεν** θέλετε να συγκρίνετε οθόνες, αλλά θέλετε μόνο να έχετε ένα στιγμιότυπο στοιχείου/οθόνης.
:::

### `saveElement` {#saveelement}

Αποθηκεύει μια εικόνα ενός στοιχείου.

#### Χρήση {#usage}

```ts
await browser.saveElement(
    // element
    await $('#element-selector'),
    // tag
    'your-reference',
    // saveElementOptions
    {
        // ...
    }
);
```

#### Υποστήριξη {#support}

- Desktop Browsers
- Mobile Browsers
- Mobile Hybrid Apps
- Mobile Native Apps

#### Παράμετροι {#parameters}

-   **`element`:**
    -   **Υποχρεωτικό:** Ναι
    -   **Τύπος:** WebdriverIO Element
-   **`tag`:**
    -   **Υποχρεωτικό:** Ναι
    -   **Τύπος:** string
-   **`saveElementOptions`:**
    -   **Υποχρεωτικό:** Όχι
    -   **Τύπος:** ένα αντικείμενο επιλογών, δείτε [Επιλογές Αποθήκευσης](./method-options#save-options)

#### Έξοδος: {#output}

Δείτε τη σελίδα [Έξοδος Δοκιμών](./test-output#savescreenelementfullpagescreen).

### `saveScreen` {#savescreen}

Αποθηκεύει μια εικόνα του viewport.

#### Χρήση {#usage-1}

```ts
await browser.saveScreen(
    // tag
    'your-reference',
    // saveScreenOptions
    {
        // ...
    }
);
```

#### Υποστήριξη {#support-1}

- Desktop Browsers
- Mobile Browsers
- Mobile Hybrid Apps
- Mobile Native Apps

#### Παράμετροι {#parameters-1}
-   **`tag`:**
    -   **Υποχρεωτικό:** Ναι
    -   **Τύπος:** string
-   **`saveScreenOptions`:**
    -   **Υποχρεωτικό:** Όχι
    -   **Τύπος:** ένα αντικείμενο επιλογών, δείτε [Επιλογές Αποθήκευσης](./method-options#save-options)

#### Έξοδος: {#output-1}

Δείτε τη σελίδα [Έξοδος Δοκιμών](./test-output#savescreenelementfullpagescreen).

### `saveFullPageScreen` {#savefullpagescreen}

#### Χρήση {#usage-2}

Αποθηκεύει μια εικόνα ολόκληρης της οθόνης.

```ts
await browser.saveFullPageScreen(
    // tag
    'your-reference',
    // saveFullPageScreenOptions
    {
        // ...
    }
);
```

#### Υποστήριξη {#support-2}

- Desktop Browsers
- Mobile Browsers

#### Παράμετροι {#parameters-2}
-   **`tag`:**
    -   **Υποχρεωτικό:** Ναι
    -   **Τύπος:** string
-   **`saveFullPageScreenOptions`:**
    -   **Υποχρεωτικό:** Όχι
    -   **Τύπος:** ένα αντικείμενο επιλογών, δείτε [Επιλογές Αποθήκευσης](./method-options#save-options)

#### Έξοδος: {#output-2}

Δείτε τη σελίδα [Έξοδος Δοκιμών](./test-output#savescreenelementfullpagescreen).

### `saveTabbablePage` {#savetabbablepage}

Αποθηκεύει μια εικόνα ολόκληρης της οθόνης με τις γραμμές και τις κουκκίδες πλοήγησης με Tab (tabbable).

#### Χρήση {#usage-3}

```ts
await browser.saveTabbablePage(
    // tag
    'your-reference',
    // saveTabbableOptions
    {
        // ...
    }
);
```

#### Υποστήριξη {#support-3}

- Desktop Browsers

#### Παράμετροι {#parameters-3}
-   **`tag`:**
    -   **Υποχρεωτικό:** Ναι
    -   **Τύπος:** string
-   **`saveTabbableOptions`:**
    -   **Υποχρεωτικό:** Όχι
    -   **Τύπος:** ένα αντικείμενο επιλογών, δείτε [Επιλογές Αποθήκευσης](./method-options#save-options)

#### Έξοδος: {#output-3}

Δείτε τη σελίδα [Έξοδος Δοκιμών](./test-output#savescreenelementfullpagescreen).

## Μέθοδοι Ελέγχου {#check-methods}

:::info ΣΥΜΒΟΥΛΗ
Όταν οι μέθοδοι `check` χρησιμοποιούνται για πρώτη φορά, θα δείτε την παρακάτω προειδοποίηση στα logs. Αυτό σημαίνει ότι δεν χρειάζεται να συνδυάσετε τις μεθόδους `save` και `check` αν θέλετε να δημιουργήσετε την εικόνα αναφοράς (baseline) σας.

```shell
#####################################################################################
 Baseline image not found, save the actual image manually to the baseline.
 The image can be found here:
 /Users/wswebcreation/project/.tmp/actual/desktop_chrome/examplePage-chrome-latest-1366x768.png
 If you want the module to auto save a non existing image to the baseline you
 can provide 'autoSaveBaseline: true' to the options.
#####################################################################################
```

:::

### `checkElement` {#checkelement}

Συγκρίνει μια εικόνα ενός στοιχείου με μια εικόνα αναφοράς.

#### Χρήση {#usage-4}

```ts
await browser.checkElement(
    // element
    '#element-selector',
    // tag
    'your-reference',
    // checkElementOptions
    {
        // ...
    }
);
```

#### Υποστήριξη {#support-4}

- Desktop Browsers
- Mobile Browsers
- Mobile Hybrid Apps
- Mobile Native Apps

#### Παράμετροι {#parameters-4}
-   **`element`:**
    -   **Υποχρεωτικό:** Ναι
    -   **Τύπος:** WebdriverIO Element
-   **`tag`:**
    -   **Υποχρεωτικό:** Ναι
    -   **Τύπος:** string
-   **`checkElementOptions`:**
    -   **Υποχρεωτικό:** Όχι
    -   **Τύπος:** ένα αντικείμενο επιλογών, δείτε [Επιλογές Σύγκρισης/Ελέγχου](./method-options#compare-check-options)

#### Έξοδος: {#output-4}

Δείτε τη σελίδα [Έξοδος Δοκιμών](./test-output#checkscreenelementfullpagescreen).

### `checkScreen` {#checkscreen}

Συγκρίνει μια εικόνα του viewport με μια εικόνα αναφοράς.

#### Χρήση {#usage-5}

```ts
await browser.checkScreen(
    // tag
    'your-reference',
    // checkScreenOptions
    {
        // ...
    }
);
```

#### Υποστήριξη {#support-5}

- Desktop Browsers
- Mobile Browsers
- Mobile Hybrid Apps
- Mobile Native Apps

#### Παράμετροι {#parameters-5}
-   **`tag`:**
    -   **Υποχρεωτικό:** Ναι
    -   **Τύπος:** string
-   **`checkScreenOptions`:**
    -   **Υποχρεωτικό:** Όχι
    -   **Τύπος:** ένα αντικείμενο επιλογών, δείτε [Επιλογές Σύγκρισης/Ελέγχου](./method-options#compare-check-options)

#### Έξοδος: {#output-5}

Δείτε τη σελίδα [Έξοδος Δοκιμών](./test-output#checkscreenelementfullpagescreen).

### `checkFullPageScreen` {#checkfullpagescreen}

Συγκρίνει μια εικόνα ολόκληρης της οθόνης με μια εικόνα αναφοράς.

#### Χρήση {#usage-6}

```ts
await browser.checkFullPageScreen(
    // tag
    'your-reference',
    // checkFullPageOptions
    {
        // ...
    }
);
```

#### Υποστήριξη {#support-6}

- Desktop Browsers
- Mobile Browsers

#### Παράμετροι {#parameters-6}
-   **`tag`:**
    -   **Υποχρεωτικό:** Ναι
    -   **Τύπος:** string
-   **`checkFullPageOptions`:**
    -   **Υποχρεωτικό:** Όχι
    -   **Τύπος:** ένα αντικείμενο επιλογών, δείτε [Επιλογές Σύγκρισης/Ελέγχου](./method-options#compare-check-options)

#### Έξοδος: {#output-6}

Δείτε τη σελίδα [Έξοδος Δοκιμών](./test-output#checkscreenelementfullpagescreen).

### `checkTabbablePage` {#checktabbablepage}

Συγκρίνει μια εικόνα ολόκληρης της οθόνης με τις γραμμές και τις κουκκίδες πλοήγησης με Tab (tabbable) με μια εικόνα αναφοράς.

#### Χρήση {#usage-7}

```ts
await browser.checkTabbablePage(
    // tag
    'your-reference',
    // checkTabbableOptions
    {
        // ...
    }
);
```

#### Υποστήριξη {#support-7}

- Desktop Browsers

#### Παράμετροι {#parameters-7}
-   **`tag`:**
    -   **Υποχρεωτικό:** Ναι
    -   **Τύπος:** string
-   **`checkTabbableOptions`:**
    -   **Υποχρεωτικό:** Όχι
    -   **Τύπος:** ένα αντικείμενο επιλογών, δείτε [Επιλογές Σύγκρισης/Ελέγχου](./method-options#compare-check-options)

#### Έξοδος: {#output-7}

Δείτε τη σελίδα [Έξοδος Δοκιμών](./test-output#checkscreenelementfullpagescreen).