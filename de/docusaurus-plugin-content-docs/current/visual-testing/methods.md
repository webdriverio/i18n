---
id: methods
title: Methoden
description: "Verwenden Sie die Save- und Check-Methoden des Visual Service, um Screenshots zu erstellen und Bildschirme, Elemente und ganze Seiten mit Baselines zu vergleichen."
---

Die folgenden Methoden werden dem globalen WebdriverIO [`browser`](/docs/api/browser)-Objekt hinzugefügt.

## Save-Methoden {#save-methods}

:::info TIPP
Verwenden Sie die Save-Methoden nur, wenn Sie Bildschirme **nicht** vergleichen, sondern lediglich einen Element-Screenshot bzw. Screenshot erhalten möchten.
:::

### `saveElement` {#saveelement}

Speichert ein Bild eines Elements.

#### Verwendung {#usage}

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

#### Unterstützung {#support}

- Desktop-Browser
- Mobile Browser
- Mobile Hybrid-Apps
- Mobile Native Apps

#### Parameter {#parameters}

-   **`element`:**
    -   **Erforderlich:** Ja
    -   **Typ:** WebdriverIO Element
-   **`tag`:**
    -   **Erforderlich:** Ja
    -   **Typ:** string
-   **`saveElementOptions`:**
    -   **Erforderlich:** Nein
    -   **Typ:** ein Objekt mit Optionen, siehe [Save-Optionen](./method-options#save-options)

#### Ausgabe: {#output}

Siehe die Seite [Testausgabe](./test-output#savescreenelementfullpagescreen).

### `saveScreen` {#savescreen}

Speichert ein Bild des Viewports.

#### Verwendung {#usage-1}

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

#### Unterstützung {#support-1}

- Desktop-Browser
- Mobile Browser
- Mobile Hybrid-Apps
- Mobile Native Apps

#### Parameter {#parameters-1}
-   **`tag`:**
    -   **Erforderlich:** Ja
    -   **Typ:** string
-   **`saveScreenOptions`:**
    -   **Erforderlich:** Nein
    -   **Typ:** ein Objekt mit Optionen, siehe [Save-Optionen](./method-options#save-options)

#### Ausgabe: {#output-1}

Siehe die Seite [Testausgabe](./test-output#savescreenelementfullpagescreen).

### `saveFullPageScreen` {#savefullpagescreen}

#### Verwendung {#usage-2}

Speichert ein Bild des vollständigen Bildschirms.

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

#### Unterstützung {#support-2}

- Desktop-Browser
- Mobile Browser

#### Parameter {#parameters-2}
-   **`tag`:**
    -   **Erforderlich:** Ja
    -   **Typ:** string
-   **`saveFullPageScreenOptions`:**
    -   **Erforderlich:** Nein
    -   **Typ:** ein Objekt mit Optionen, siehe [Save-Optionen](./method-options#save-options)

#### Ausgabe: {#output-2}

Siehe die Seite [Testausgabe](./test-output#savescreenelementfullpagescreen).

### `saveTabbablePage` {#savetabbablepage}

Speichert ein Bild des vollständigen Bildschirms mit den Tabbable-Linien und -Punkten.

#### Verwendung {#usage-3}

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

#### Unterstützung {#support-3}

- Desktop-Browser

#### Parameter {#parameters-3}
-   **`tag`:**
    -   **Erforderlich:** Ja
    -   **Typ:** string
-   **`saveTabbableOptions`:**
    -   **Erforderlich:** Nein
    -   **Typ:** ein Objekt mit Optionen, siehe [Save-Optionen](./method-options#save-options)

#### Ausgabe: {#output-3}

Siehe die Seite [Testausgabe](./test-output#savescreenelementfullpagescreen).

## Check-Methoden {#check-methods}

:::info TIPP
Wenn die `check`-Methoden zum ersten Mal verwendet werden, sehen Sie die folgende Warnung in den Logs. Das bedeutet, dass Sie die `save`- und `check`-Methoden nicht kombinieren müssen, wenn Sie Ihre Baseline erstellen möchten.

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

Vergleicht ein Bild eines Elements mit einem Baseline-Bild.

#### Verwendung {#usage-4}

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

#### Unterstützung {#support-4}

- Desktop-Browser
- Mobile Browser
- Mobile Hybrid-Apps
- Mobile Native Apps

#### Parameter {#parameters-4}
-   **`element`:**
    -   **Erforderlich:** Ja
    -   **Typ:** WebdriverIO Element
-   **`tag`:**
    -   **Erforderlich:** Ja
    -   **Typ:** string
-   **`checkElementOptions`:**
    -   **Erforderlich:** Nein
    -   **Typ:** ein Objekt mit Optionen, siehe [Compare/Check-Optionen](./method-options#compare-check-options)

#### Ausgabe: {#output-4}

Siehe die Seite [Testausgabe](./test-output#checkscreenelementfullpagescreen).

### `checkScreen` {#checkscreen}

Vergleicht ein Bild des Viewports mit einem Baseline-Bild.

#### Verwendung {#usage-5}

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

#### Unterstützung {#support-5}

- Desktop-Browser
- Mobile Browser
- Mobile Hybrid-Apps
- Mobile Native Apps

#### Parameter {#parameters-5}
-   **`tag`:**
    -   **Erforderlich:** Ja
    -   **Typ:** string
-   **`checkScreenOptions`:**
    -   **Erforderlich:** Nein
    -   **Typ:** ein Objekt mit Optionen, siehe [Compare/Check-Optionen](./method-options#compare-check-options)

#### Ausgabe: {#output-5}

Siehe die Seite [Testausgabe](./test-output#checkscreenelementfullpagescreen).

### `checkFullPageScreen` {#checkfullpagescreen}

Vergleicht ein Bild des vollständigen Bildschirms mit einem Baseline-Bild.

#### Verwendung {#usage-6}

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

#### Unterstützung {#support-6}

- Desktop-Browser
- Mobile Browser

#### Parameter {#parameters-6}
-   **`tag`:**
    -   **Erforderlich:** Ja
    -   **Typ:** string
-   **`checkFullPageOptions`:**
    -   **Erforderlich:** Nein
    -   **Typ:** ein Objekt mit Optionen, siehe [Compare/Check-Optionen](./method-options#compare-check-options)

#### Ausgabe: {#output-6}

Siehe die Seite [Testausgabe](./test-output#checkscreenelementfullpagescreen).

### `checkTabbablePage` {#checktabbablepage}

Vergleicht ein Bild des vollständigen Bildschirms mit den Tabbable-Linien und -Punkten mit einem Baseline-Bild.

#### Verwendung {#usage-7}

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

#### Unterstützung {#support-7}

- Desktop-Browser

#### Parameter {#parameters-7}
-   **`tag`:**
    -   **Erforderlich:** Ja
    -   **Typ:** string
-   **`checkTabbableOptions`:**
    -   **Erforderlich:** Nein
    -   **Typ:** ein Objekt mit Optionen, siehe [Compare/Check-Optionen](./method-options#compare-check-options)

#### Ausgabe: {#output-7}

Siehe die Seite [Testausgabe](./test-output#checkscreenelementfullpagescreen).