---
id: methods
title: Metody
description: "Używaj metod save i check usługi wizualnej, aby przechwytywać zrzuty ekranu oraz porównywać ekrany, elementy i pełne strony z obrazami bazowymi."
---

Poniższe metody są dodawane do globalnego obiektu WebdriverIO [`browser`](/docs/api/browser).

## Metody zapisu {#save-methods}

:::info WSKAZÓWKA
Używaj metod zapisu tylko wtedy, gdy **nie** chcesz porównywać ekranów, a jedynie chcesz uzyskać zrzut elementu/ekranu.
:::

### `saveElement` {#saveelement}

Zapisuje obraz elementu.

#### Użycie {#usage}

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

#### Obsługa {#support}

- Przeglądarki desktopowe
- Przeglądarki mobilne
- Mobilne aplikacje hybrydowe
- Mobilne aplikacje natywne

#### Parametry {#parameters}

-   **`element`:**
    -   **Wymagany:** Tak
    -   **Typ:** WebdriverIO Element
-   **`tag`:**
    -   **Wymagany:** Tak
    -   **Typ:** string
-   **`saveElementOptions`:**
    -   **Wymagany:** Nie
    -   **Typ:** obiekt opcji, zobacz [Opcje zapisu](./method-options#save-options)

#### Wynik: {#output}

Zobacz stronę [Wynik testu](./test-output#savescreenelementfullpagescreen).

### `saveScreen` {#savescreen}

Zapisuje obraz obszaru widoku (viewport).

#### Użycie {#usage-1}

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

#### Obsługa {#support-1}

- Przeglądarki desktopowe
- Przeglądarki mobilne
- Mobilne aplikacje hybrydowe
- Mobilne aplikacje natywne

#### Parametry {#parameters-1}
-   **`tag`:**
    -   **Wymagany:** Tak
    -   **Typ:** string
-   **`saveScreenOptions`:**
    -   **Wymagany:** Nie
    -   **Typ:** obiekt opcji, zobacz [Opcje zapisu](./method-options#save-options)

#### Wynik: {#output-1}

Zobacz stronę [Wynik testu](./test-output#savescreenelementfullpagescreen).

### `saveFullPageScreen` {#savefullpagescreen}

#### Użycie {#usage-2}

Zapisuje obraz całego ekranu.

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

#### Obsługa {#support-2}

- Przeglądarki desktopowe
- Przeglądarki mobilne

#### Parametry {#parameters-2}
-   **`tag`:**
    -   **Wymagany:** Tak
    -   **Typ:** string
-   **`saveFullPageScreenOptions`:**
    -   **Wymagany:** Nie
    -   **Typ:** obiekt opcji, zobacz [Opcje zapisu](./method-options#save-options)

#### Wynik: {#output-2}

Zobacz stronę [Wynik testu](./test-output#savescreenelementfullpagescreen).

### `saveTabbablePage` {#savetabbablepage}

Zapisuje obraz całego ekranu z liniami i punktami oznaczającymi elementy dostępne za pomocą klawisza Tab.

#### Użycie {#usage-3}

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

#### Obsługa {#support-3}

- Przeglądarki desktopowe

#### Parametry {#parameters-3}
-   **`tag`:**
    -   **Wymagany:** Tak
    -   **Typ:** string
-   **`saveTabbableOptions`:**
    -   **Wymagany:** Nie
    -   **Typ:** obiekt opcji, zobacz [Opcje zapisu](./method-options#save-options)

#### Wynik: {#output-3}

Zobacz stronę [Wynik testu](./test-output#savescreenelementfullpagescreen).

## Metody sprawdzania {#check-methods}

:::info WSKAZÓWKA
Przy pierwszym użyciu metod `check` w logach pojawi się poniższe ostrzeżenie. Oznacza to, że nie musisz łączyć metod `save` i `check`, jeśli chcesz utworzyć obraz bazowy.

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

Porównuje obraz elementu z obrazem bazowym.

#### Użycie {#usage-4}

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

#### Obsługa {#support-4}

- Przeglądarki desktopowe
- Przeglądarki mobilne
- Mobilne aplikacje hybrydowe
- Mobilne aplikacje natywne

#### Parametry {#parameters-4}
-   **`element`:**
    -   **Wymagany:** Tak
    -   **Typ:** WebdriverIO Element
-   **`tag`:**
    -   **Wymagany:** Tak
    -   **Typ:** string
-   **`checkElementOptions`:**
    -   **Wymagany:** Nie
    -   **Typ:** obiekt opcji, zobacz [Opcje porównania/sprawdzania](./method-options#compare-check-options)

#### Wynik: {#output-4}

Zobacz stronę [Wynik testu](./test-output#checkscreenelementfullpagescreen).

### `checkScreen` {#checkscreen}

Porównuje obraz obszaru widoku (viewport) z obrazem bazowym.

#### Użycie {#usage-5}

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

#### Obsługa {#support-5}

- Przeglądarki desktopowe
- Przeglądarki mobilne
- Mobilne aplikacje hybrydowe
- Mobilne aplikacje natywne

#### Parametry {#parameters-5}
-   **`tag`:**
    -   **Wymagany:** Tak
    -   **Typ:** string
-   **`checkScreenOptions`:**
    -   **Wymagany:** Nie
    -   **Typ:** obiekt opcji, zobacz [Opcje porównania/sprawdzania](./method-options#compare-check-options)

#### Wynik: {#output-5}

Zobacz stronę [Wynik testu](./test-output#checkscreenelementfullpagescreen).

### `checkFullPageScreen` {#checkfullpagescreen}

Porównuje obraz całego ekranu z obrazem bazowym.

#### Użycie {#usage-6}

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

#### Obsługa {#support-6}

- Przeglądarki desktopowe
- Przeglądarki mobilne

#### Parametry {#parameters-6}
-   **`tag`:**
    -   **Wymagany:** Tak
    -   **Typ:** string
-   **`checkFullPageOptions`:**
    -   **Wymagany:** Nie
    -   **Typ:** obiekt opcji, zobacz [Opcje porównania/sprawdzania](./method-options#compare-check-options)

#### Wynik: {#output-6}

Zobacz stronę [Wynik testu](./test-output#checkscreenelementfullpagescreen).

### `checkTabbablePage` {#checktabbablepage}

Porównuje obraz całego ekranu z liniami i punktami oznaczającymi elementy dostępne za pomocą klawisza Tab z obrazem bazowym.

#### Użycie {#usage-7}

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

#### Obsługa {#support-7}

- Przeglądarki desktopowe

#### Parametry {#parameters-7}
-   **`tag`:**
    -   **Wymagany:** Tak
    -   **Typ:** string
-   **`checkTabbableOptions`:**
    -   **Wymagany:** Nie
    -   **Typ:** obiekt opcji, zobacz [Opcje porównania/sprawdzania](./method-options#compare-check-options)

#### Wynik: {#output-7}

Zobacz stronę [Wynik testu](./test-output#checkscreenelementfullpagescreen).