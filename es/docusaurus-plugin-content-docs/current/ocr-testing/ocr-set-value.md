---
id: ocr-set-value
title: ocrSetValue
description: "Escribe en un campo de entrada localizado por su texto visible con ocrSetValue, que encuentra el campo mediante OCR y coincidencia difusa."
---

Envía una secuencia de pulsaciones de teclas a un elemento. Este comando:

-   detectará automáticamente el elemento
-   pondrá el foco en el campo haciendo clic en él
-   establecerá el valor en el campo

El comando buscará el texto proporcionado e intentará encontrar una coincidencia basada en la lógica difusa de [Fuse.js](https://fusejs.io/). Esto significa que, si proporcionas un selector con un error tipográfico o si el texto encontrado no coincide al 100%, aun así intentará devolverte un elemento. Consulta los [logs](#logs) a continuación.

## Uso {#usage}

```js
await brower.ocrSetValue({
    text: "docs",
    value: "specfileretries",
});
```

## Salida {#output}

### Logs {#logs}

```log
[0-0] 2024-05-26T04:17:51.355Z INFO webdriver: COMMAND ocrSetValue(<object>)
......................
[0-0] 2024-05-26T04:17:52.356Z INFO @wdio/ocr-service:ocrGetElementPositionByText: We searched for the word "docs" and found one match "docs" with score "100%"
```

## Opciones {#options}

### `text` {#text}

<Option type="string" required="yes">

El texto que quieres buscar para hacer clic en él.

</Option>
#### Ejemplo {#example}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
});
```

### `value` {#value}

<Option type="string" required="yes">

Valor que se va a añadir.

</Option>
#### Ejemplo {#example-1}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
});
```

### `submitValue` {#submitvalue}

<Option type="boolean" default="false" required="no">

Si el valor también debe enviarse en el campo de entrada. Esto significa que se enviará un "ENTER" al final de la cadena.

</Option>
#### Ejemplo {#example-2}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    submitValue: true,
});
```

### `clickDuration` {#clickduration}

<Option type="number" default="500 milliseconds" required="no">

Esta es la duración del clic. Si lo deseas, también puedes crear un "clic largo" aumentando el tiempo.

</Option>
#### Ejemplo {#example-3}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    clickDuration: 3000, // Esto son 3 segundos
});
```

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

Cuanto mayor sea el contraste, más oscura será la imagen y viceversa. Esto puede ayudar a encontrar texto en una imagen. Acepta valores entre `-1` y `1`.

</Option>
#### Ejemplo {#example-4}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    contrast: 0.5,
});
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

Esta es el área de búsqueda en la pantalla donde el OCR debe buscar texto. Puede ser un elemento o un rectángulo que contenga `x`, `y`, `width` y `height`

</Option>
#### Ejemplo {#example-5}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    haystack: $("elementSelector"),
});

// O
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    haystack: await $("elementSelector"),
});

// O
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    haystack: {
        x: 10,
        y: 50,
        width: 300,
        height: 75,
    },
});
```

### `language` {#language}

<Option type="string" default="eng" required="No">

El idioma que reconocerá Tesseract. Puedes encontrar más información [aquí](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions) y los idiomas compatibles [aquí](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts).

</Option>
#### Ejemplo {#example-6}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    // Usar neerlandés como idioma
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```

### `relativePosition` {#relativeposition}

<Option type="object" required="no">

Puedes hacer clic en la pantalla de forma relativa al elemento coincidente. Esto se puede hacer en base a píxeles relativos `above` (arriba), `right` (a la derecha), `below` (debajo) o `left` (a la izquierda) del elemento coincidente

:::note

Se permiten las siguientes combinaciones

-   propiedades individuales
-   `above` + `left` o `above` + `right`
-   `below` + `left` o `below` + `right`

Las siguientes combinaciones **NO** están permitidas

-   `above` más `below`
-   `left` más `right`

:::

</Option>
#### `relativePosition.above` {#relativepositionabove}

<Option type="number" required="no">

Hace clic x píxeles por encima (`above`) del elemento coincidente.

</Option>
##### Ejemplo {#example-7}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    relativePosition: {
        above: 100,
    },
});
```

#### `relativePosition.right` {#relativepositionright}

<Option type="number" required="no">

Hace clic x píxeles a la derecha (`right`) del elemento coincidente.

</Option>
##### Ejemplo {#example-8}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    relativePosition: {
        right: 100,
    },
});
```

#### `relativePosition.below` {#relativepositionbelow}

<Option type="number" required="no">

Hace clic x píxeles por debajo (`below`) del elemento coincidente.

</Option>
##### Ejemplo {#example-9}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    relativePosition: {
        below: 100,
    },
});
```

#### `relativePosition.left` {#relativepositionleft}

<Option type="number" required="no">

Hace clic x píxeles a la izquierda (`left`) del elemento coincidente.

</Option>
##### Ejemplo {#example-10}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    relativePosition: {
        left: 100,
    },
});
```

### `fuzzyFindOptions` {#fuzzyfindoptions}

Puedes modificar la lógica difusa para encontrar texto con las siguientes opciones. Esto podría ayudar a encontrar una mejor coincidencia

#### `fuzzyFindOptions.distance` {#fuzzyfindoptionsdistance}

<Option type="number" default="100" required="no">

Determina qué tan cerca debe estar la coincidencia de la ubicación difusa (especificada por location). Una coincidencia exacta de letras que esté a distance caracteres de distancia de la ubicación difusa se puntuaría como una falta total de coincidencia. Una distance de 0 requiere que la coincidencia esté en la ubicación exacta especificada. Una distance de 1000 requeriría que una coincidencia perfecta estuviera dentro de 800 caracteres de la ubicación para ser encontrada usando un threshold de 0.8.

</Option>
##### Ejemplo {#example-11}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        distance: 20,
    },
});
```

#### `fuzzyFindOptions.location` {#fuzzyfindoptionslocation}

<Option type="number" default="0" required="no">

Determina aproximadamente en qué parte del texto se espera encontrar el patrón.

</Option>
##### Ejemplo {#example-12}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        location: 20,
    },
});
```

#### `fuzzyFindOptions.threshold` {#fuzzyfindoptionsthreshold}

<Option type="number" default="0.6" required="no">

En qué punto se rinde el algoritmo de coincidencia. Un threshold de 0 requiere una coincidencia perfecta (tanto de letras como de ubicación), un threshold de 1.0 coincidiría con cualquier cosa.

</Option>
##### Ejemplo {#example-13}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        threshold: 0.8,
    },
});
```

#### `fuzzyFindOptions.isCaseSensitive` {#fuzzyfindoptionsiscasesensitive}

<Option type="boolean" default="false" required="no">

Si la búsqueda debe distinguir entre mayúsculas y minúsculas.

</Option>
##### Ejemplo {#example-14}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        isCaseSensitive: true,
    },
});
```

#### `fuzzyFindOptions.minMatchCharLength` {#fuzzyfindoptionsminmatchcharlength}

<Option type="number" default="2" required="no">

Solo se devolverán las coincidencias cuya longitud supere este valor. (Por ejemplo, si quieres ignorar las coincidencias de un solo carácter en el resultado, establécelo en 2)

</Option>
##### Ejemplo {#example-15}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        minMatchCharLength: 5,
    },
});
```

#### `fuzzyFindOptions.findAllMatches` {#fuzzyfindoptionsfindallmatches}

<Option type="number" default="false" required="no">

Cuando es `true`, la función de coincidencia continuará hasta el final de un patrón de búsqueda incluso si ya se ha encontrado una coincidencia perfecta en la cadena.

</Option>
##### Ejemplo {#example-16}

```js
await browser.ocrSetValue({
    text: "WebdriverIO",
    value: "The Value",
    fuzzyFindOptions: {
        findAllMatches: 100,
    },
});
```