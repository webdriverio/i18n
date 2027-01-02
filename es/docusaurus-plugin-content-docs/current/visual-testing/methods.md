---
id: methods
title: Métodos
description: "Usa los métodos save y check del servicio visual para capturar pantallas y comparar pantallas, elementos y páginas completas con imágenes de referencia."
---

Los siguientes métodos se añaden al objeto global [`browser`](/docs/api/browser) de WebdriverIO.

## Métodos de guardado {#save-methods}

:::info CONSEJO
Usa los métodos de guardado solo cuando **no** quieras comparar pantallas y únicamente quieras obtener una captura de un elemento o de la pantalla.
:::

### `saveElement` {#saveelement}

Guarda una imagen de un elemento.

#### Uso {#usage}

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

#### Compatibilidad {#support}

- Navegadores de escritorio
- Navegadores móviles
- Aplicaciones móviles híbridas
- Aplicaciones móviles nativas

#### Parámetros {#parameters}

-   **`element`:**
    -   **Obligatorio:** Sí
    -   **Tipo:** WebdriverIO Element
-   **`tag`:**
    -   **Obligatorio:** Sí
    -   **Tipo:** string
-   **`saveElementOptions`:**
    -   **Obligatorio:** No
    -   **Tipo:** un objeto de opciones, consulta [Opciones de guardado](./method-options#save-options)

#### Salida: {#output}

Consulta la página [Salida de las pruebas](./test-output#savescreenelementfullpagescreen).

### `saveScreen` {#savescreen}

Guarda una imagen del viewport.

#### Uso {#usage-1}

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

#### Compatibilidad {#support-1}

- Navegadores de escritorio
- Navegadores móviles
- Aplicaciones móviles híbridas
- Aplicaciones móviles nativas

#### Parámetros {#parameters-1}
-   **`tag`:**
    -   **Obligatorio:** Sí
    -   **Tipo:** string
-   **`saveScreenOptions`:**
    -   **Obligatorio:** No
    -   **Tipo:** un objeto de opciones, consulta [Opciones de guardado](./method-options#save-options)

#### Salida: {#output-1}

Consulta la página [Salida de las pruebas](./test-output#savescreenelementfullpagescreen).

### `saveFullPageScreen` {#savefullpagescreen}

#### Uso {#usage-2}

Guarda una imagen de la pantalla completa.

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

#### Compatibilidad {#support-2}

- Navegadores de escritorio
- Navegadores móviles

#### Parámetros {#parameters-2}
-   **`tag`:**
    -   **Obligatorio:** Sí
    -   **Tipo:** string
-   **`saveFullPageScreenOptions`:**
    -   **Obligatorio:** No
    -   **Tipo:** un objeto de opciones, consulta [Opciones de guardado](./method-options#save-options)

#### Salida: {#output-2}

Consulta la página [Salida de las pruebas](./test-output#savescreenelementfullpagescreen).

### `saveTabbablePage` {#savetabbablepage}

Guarda una imagen de la pantalla completa con las líneas y puntos de los elementos tabulables.

#### Uso {#usage-3}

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

#### Compatibilidad {#support-3}

- Navegadores de escritorio

#### Parámetros {#parameters-3}
-   **`tag`:**
    -   **Obligatorio:** Sí
    -   **Tipo:** string
-   **`saveTabbableOptions`:**
    -   **Obligatorio:** No
    -   **Tipo:** un objeto de opciones, consulta [Opciones de guardado](./method-options#save-options)

#### Salida: {#output-3}

Consulta la página [Salida de las pruebas](./test-output#savescreenelementfullpagescreen).

## Métodos de comprobación {#check-methods}

:::info CONSEJO
Cuando uses los métodos `check` por primera vez, verás la siguiente advertencia en los logs. Esto significa que no necesitas combinar los métodos `save` y `check` si quieres crear tu imagen de referencia (baseline).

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

Compara una imagen de un elemento con una imagen de referencia.

#### Uso {#usage-4}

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

#### Compatibilidad {#support-4}

- Navegadores de escritorio
- Navegadores móviles
- Aplicaciones móviles híbridas
- Aplicaciones móviles nativas

#### Parámetros {#parameters-4}
-   **`element`:**
    -   **Obligatorio:** Sí
    -   **Tipo:** WebdriverIO Element
-   **`tag`:**
    -   **Obligatorio:** Sí
    -   **Tipo:** string
-   **`checkElementOptions`:**
    -   **Obligatorio:** No
    -   **Tipo:** un objeto de opciones, consulta [Opciones de comparación/comprobación](./method-options#compare-check-options)

#### Salida: {#output-4}

Consulta la página [Salida de las pruebas](./test-output#checkscreenelementfullpagescreen).

### `checkScreen` {#checkscreen}

Compara una imagen del viewport con una imagen de referencia.

#### Uso {#usage-5}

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

#### Compatibilidad {#support-5}

- Navegadores de escritorio
- Navegadores móviles
- Aplicaciones móviles híbridas
- Aplicaciones móviles nativas

#### Parámetros {#parameters-5}
-   **`tag`:**
    -   **Obligatorio:** Sí
    -   **Tipo:** string
-   **`checkScreenOptions`:**
    -   **Obligatorio:** No
    -   **Tipo:** un objeto de opciones, consulta [Opciones de comparación/comprobación](./method-options#compare-check-options)

#### Salida: {#output-5}

Consulta la página [Salida de las pruebas](./test-output#checkscreenelementfullpagescreen).

### `checkFullPageScreen` {#checkfullpagescreen}

Compara una imagen de la pantalla completa con una imagen de referencia.

#### Uso {#usage-6}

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

#### Compatibilidad {#support-6}

- Navegadores de escritorio
- Navegadores móviles

#### Parámetros {#parameters-6}
-   **`tag`:**
    -   **Obligatorio:** Sí
    -   **Tipo:** string
-   **`checkFullPageOptions`:**
    -   **Obligatorio:** No
    -   **Tipo:** un objeto de opciones, consulta [Opciones de comparación/comprobación](./method-options#compare-check-options)

#### Salida: {#output-6}

Consulta la página [Salida de las pruebas](./test-output#checkscreenelementfullpagescreen).

### `checkTabbablePage` {#checktabbablepage}

Compara una imagen de la pantalla completa con las líneas y puntos de los elementos tabulables con una imagen de referencia.

#### Uso {#usage-7}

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

#### Compatibilidad {#support-7}

- Navegadores de escritorio

#### Parámetros {#parameters-7}
-   **`tag`:**
    -   **Obligatorio:** Sí
    -   **Tipo:** string
-   **`checkTabbableOptions`:**
    -   **Obligatorio:** No
    -   **Tipo:** un objeto de opciones, consulta [Opciones de comparación/comprobación](./method-options#compare-check-options)

#### Salida: {#output-7}

Consulta la página [Salida de las pruebas](./test-output#checkscreenelementfullpagescreen).