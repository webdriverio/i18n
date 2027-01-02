---
id: methods
title: Metoder
description: "Använd save- och check-metoderna i den visuella tjänsten för att ta skärmdumpar och jämföra skärmar, element och helsidor mot baslinjer."
---

Följande metoder läggs till i det globala WebdriverIO-objektet [`browser`](/docs/api/browser).

## Save-metoder {#save-methods}

:::info TIPS
Använd endast Save-metoderna när du **inte** vill jämföra skärmar, utan bara vill ha en element-/skärmdump.
:::

### `saveElement` {#saveelement}

Sparar en bild av ett element.

#### Användning {#usage}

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

#### Stöd {#support}

- Webbläsare för dator
- Mobila webbläsare
- Mobila hybridappar
- Mobila native-appar

#### Parametrar {#parameters}

-   **`element`:**
    -   **Obligatorisk:** Ja
    -   **Typ:** WebdriverIO Element
-   **`tag`:**
    -   **Obligatorisk:** Ja
    -   **Typ:** string
-   **`saveElementOptions`:**
    -   **Obligatorisk:** Nej
    -   **Typ:** ett objekt med alternativ, se [Save-alternativ](./method-options#save-options)

#### Utdata: {#output}

Se sidan [Testutdata](./test-output#savescreenelementfullpagescreen).

### `saveScreen` {#savescreen}

Sparar en bild av en viewport.

#### Användning {#usage-1}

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

#### Stöd {#support-1}

- Webbläsare för dator
- Mobila webbläsare
- Mobila hybridappar
- Mobila native-appar

#### Parametrar {#parameters-1}
-   **`tag`:**
    -   **Obligatorisk:** Ja
    -   **Typ:** string
-   **`saveScreenOptions`:**
    -   **Obligatorisk:** Nej
    -   **Typ:** ett objekt med alternativ, se [Save-alternativ](./method-options#save-options)

#### Utdata: {#output-1}

Se sidan [Testutdata](./test-output#savescreenelementfullpagescreen).

### `saveFullPageScreen` {#savefullpagescreen}

#### Användning {#usage-2}

Sparar en bild av hela skärmen.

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

#### Stöd {#support-2}

- Webbläsare för dator
- Mobila webbläsare

#### Parametrar {#parameters-2}
-   **`tag`:**
    -   **Obligatorisk:** Ja
    -   **Typ:** string
-   **`saveFullPageScreenOptions`:**
    -   **Obligatorisk:** Nej
    -   **Typ:** ett objekt med alternativ, se [Save-alternativ](./method-options#save-options)

#### Utdata: {#output-2}

Se sidan [Testutdata](./test-output#savescreenelementfullpagescreen).

### `saveTabbablePage` {#savetabbablepage}

Sparar en bild av hela skärmen med tabbningslinjerna och punkterna.

#### Användning {#usage-3}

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

#### Stöd {#support-3}

- Webbläsare för dator

#### Parametrar {#parameters-3}
-   **`tag`:**
    -   **Obligatorisk:** Ja
    -   **Typ:** string
-   **`saveTabbableOptions`:**
    -   **Obligatorisk:** Nej
    -   **Typ:** ett objekt med alternativ, se [Save-alternativ](./method-options#save-options)

#### Utdata: {#output-3}

Se sidan [Testutdata](./test-output#savescreenelementfullpagescreen).

## Check-metoder {#check-methods}

:::info TIPS
När `check`-metoderna används för första gången kommer du att se varningen nedan i loggarna. Det innebär att du inte behöver kombinera `save`- och `check`-metoderna om du vill skapa din baslinje.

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

Jämför en bild av ett element mot en baslinjebild.

#### Användning {#usage-4}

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

#### Stöd {#support-4}

- Webbläsare för dator
- Mobila webbläsare
- Mobila hybridappar
- Mobila native-appar

#### Parametrar {#parameters-4}
-   **`element`:**
    -   **Obligatorisk:** Ja
    -   **Typ:** WebdriverIO Element
-   **`tag`:**
    -   **Obligatorisk:** Ja
    -   **Typ:** string
-   **`checkElementOptions`:**
    -   **Obligatorisk:** Nej
    -   **Typ:** ett objekt med alternativ, se [Compare/Check-alternativ](./method-options#compare-check-options)

#### Utdata: {#output-4}

Se sidan [Testutdata](./test-output#checkscreenelementfullpagescreen).

### `checkScreen` {#checkscreen}

Jämför en bild av en viewport mot en baslinjebild.

#### Användning {#usage-5}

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

#### Stöd {#support-5}

- Webbläsare för dator
- Mobila webbläsare
- Mobila hybridappar
- Mobila native-appar

#### Parametrar {#parameters-5}
-   **`tag`:**
    -   **Obligatorisk:** Ja
    -   **Typ:** string
-   **`checkScreenOptions`:**
    -   **Obligatorisk:** Nej
    -   **Typ:** ett objekt med alternativ, se [Compare/Check-alternativ](./method-options#compare-check-options)

#### Utdata: {#output-5}

Se sidan [Testutdata](./test-output#checkscreenelementfullpagescreen).

### `checkFullPageScreen` {#checkfullpagescreen}

Jämför en bild av hela skärmen mot en baslinjebild.

#### Användning {#usage-6}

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

#### Stöd {#support-6}

- Webbläsare för dator
- Mobila webbläsare

#### Parametrar {#parameters-6}
-   **`tag`:**
    -   **Obligatorisk:** Ja
    -   **Typ:** string
-   **`checkFullPageOptions`:**
    -   **Obligatorisk:** Nej
    -   **Typ:** ett objekt med alternativ, se [Compare/Check-alternativ](./method-options#compare-check-options)

#### Utdata: {#output-6}

Se sidan [Testutdata](./test-output#checkscreenelementfullpagescreen).

### `checkTabbablePage` {#checktabbablepage}

Jämför en bild av hela skärmen med tabbningslinjerna och punkterna mot en baslinjebild.

#### Användning {#usage-7}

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

#### Stöd {#support-7}

- Webbläsare för dator

#### Parametrar {#parameters-7}
-   **`tag`:**
    -   **Obligatorisk:** Ja
    -   **Typ:** string
-   **`checkTabbableOptions`:**
    -   **Obligatorisk:** Nej
    -   **Typ:** ett objekt med alternativ, se [Compare/Check-alternativ](./method-options#compare-check-options)

#### Utdata: {#output-7}

Se sidan [Testutdata](./test-output#checkscreenelementfullpagescreen).