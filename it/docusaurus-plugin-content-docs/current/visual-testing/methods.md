---
id: methods
title: Metodi
description: "Usa i metodi save e check del servizio visivo per acquisire screenshot e confrontare schermate, elementi e pagine intere con le baseline."
---

I seguenti metodi vengono aggiunti all'oggetto globale WebdriverIO [`browser`](/docs/api/browser).

## Metodi di salvataggio {#save-methods}

:::info SUGGERIMENTO
Usa i metodi di salvataggio solo quando **non** vuoi confrontare le schermate, ma desideri solo ottenere uno screenshot di un elemento o della schermata.
:::

### `saveElement` {#saveelement}

Salva un'immagine di un elemento.

#### Utilizzo {#usage}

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

#### Supporto {#support}

- Browser desktop
- Browser mobile
- App ibride mobile
- App native mobile

#### Parametri {#parameters}

-   **`element`:**
    -   **Obbligatorio:** Sì
    -   **Tipo:** WebdriverIO Element
-   **`tag`:**
    -   **Obbligatorio:** Sì
    -   **Tipo:** string
-   **`saveElementOptions`:**
    -   **Obbligatorio:** No
    -   **Tipo:** un oggetto di opzioni, vedi [Opzioni di salvataggio](./method-options#save-options)

#### Output: {#output}

Vedi la pagina [Output dei test](./test-output#savescreenelementfullpagescreen).

### `saveScreen` {#savescreen}

Salva un'immagine del viewport.

#### Utilizzo {#usage-1}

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

#### Supporto {#support-1}

- Browser desktop
- Browser mobile
- App ibride mobile
- App native mobile

#### Parametri {#parameters-1}
-   **`tag`:**
    -   **Obbligatorio:** Sì
    -   **Tipo:** string
-   **`saveScreenOptions`:**
    -   **Obbligatorio:** No
    -   **Tipo:** un oggetto di opzioni, vedi [Opzioni di salvataggio](./method-options#save-options)

#### Output: {#output-1}

Vedi la pagina [Output dei test](./test-output#savescreenelementfullpagescreen).

### `saveFullPageScreen` {#savefullpagescreen}

#### Utilizzo {#usage-2}

Salva un'immagine della schermata completa.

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

#### Supporto {#support-2}

- Browser desktop
- Browser mobile

#### Parametri {#parameters-2}
-   **`tag`:**
    -   **Obbligatorio:** Sì
    -   **Tipo:** string
-   **`saveFullPageScreenOptions`:**
    -   **Obbligatorio:** No
    -   **Tipo:** un oggetto di opzioni, vedi [Opzioni di salvataggio](./method-options#save-options)

#### Output: {#output-2}

Vedi la pagina [Output dei test](./test-output#savescreenelementfullpagescreen).

### `saveTabbablePage` {#savetabbablepage}

Salva un'immagine della schermata completa con le linee e i punti degli elementi raggiungibili tramite tabulazione.

#### Utilizzo {#usage-3}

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

#### Supporto {#support-3}

- Browser desktop

#### Parametri {#parameters-3}
-   **`tag`:**
    -   **Obbligatorio:** Sì
    -   **Tipo:** string
-   **`saveTabbableOptions`:**
    -   **Obbligatorio:** No
    -   **Tipo:** un oggetto di opzioni, vedi [Opzioni di salvataggio](./method-options#save-options)

#### Output: {#output-3}

Vedi la pagina [Output dei test](./test-output#savescreenelementfullpagescreen).

## Metodi di verifica {#check-methods}

:::info SUGGERIMENTO
Quando i metodi `check` vengono utilizzati per la prima volta, vedrai il seguente avviso nei log. Ciò significa che non è necessario combinare i metodi `save` e `check` se vuoi creare la tua baseline.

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

Confronta un'immagine di un elemento con un'immagine baseline.

#### Utilizzo {#usage-4}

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

#### Supporto {#support-4}

- Browser desktop
- Browser mobile
- App ibride mobile
- App native mobile

#### Parametri {#parameters-4}
-   **`element`:**
    -   **Obbligatorio:** Sì
    -   **Tipo:** WebdriverIO Element
-   **`tag`:**
    -   **Obbligatorio:** Sì
    -   **Tipo:** string
-   **`checkElementOptions`:**
    -   **Obbligatorio:** No
    -   **Tipo:** un oggetto di opzioni, vedi [Opzioni di confronto/verifica](./method-options#compare-check-options)

#### Output: {#output-4}

Vedi la pagina [Output dei test](./test-output#checkscreenelementfullpagescreen).

### `checkScreen` {#checkscreen}

Confronta un'immagine del viewport con un'immagine baseline.

#### Utilizzo {#usage-5}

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

#### Supporto {#support-5}

- Browser desktop
- Browser mobile
- App ibride mobile
- App native mobile

#### Parametri {#parameters-5}
-   **`tag`:**
    -   **Obbligatorio:** Sì
    -   **Tipo:** string
-   **`checkScreenOptions`:**
    -   **Obbligatorio:** No
    -   **Tipo:** un oggetto di opzioni, vedi [Opzioni di confronto/verifica](./method-options#compare-check-options)

#### Output: {#output-5}

Vedi la pagina [Output dei test](./test-output#checkscreenelementfullpagescreen).

### `checkFullPageScreen` {#checkfullpagescreen}

Confronta un'immagine della schermata completa con un'immagine baseline.

#### Utilizzo {#usage-6}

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

#### Supporto {#support-6}

- Browser desktop
- Browser mobile

#### Parametri {#parameters-6}
-   **`tag`:**
    -   **Obbligatorio:** Sì
    -   **Tipo:** string
-   **`checkFullPageOptions`:**
    -   **Obbligatorio:** No
    -   **Tipo:** un oggetto di opzioni, vedi [Opzioni di confronto/verifica](./method-options#compare-check-options)

#### Output: {#output-6}

Vedi la pagina [Output dei test](./test-output#checkscreenelementfullpagescreen).

### `checkTabbablePage` {#checktabbablepage}

Confronta un'immagine della schermata completa, con le linee e i punti degli elementi raggiungibili tramite tabulazione, con un'immagine baseline.

#### Utilizzo {#usage-7}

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

#### Supporto {#support-7}

- Browser desktop

#### Parametri {#parameters-7}
-   **`tag`:**
    -   **Obbligatorio:** Sì
    -   **Tipo:** string
-   **`checkTabbableOptions`:**
    -   **Obbligatorio:** No
    -   **Tipo:** un oggetto di opzioni, vedi [Opzioni di confronto/verifica](./method-options#compare-check-options)

#### Output: {#output-7}

Vedi la pagina [Output dei test](./test-output#checkscreenelementfullpagescreen).