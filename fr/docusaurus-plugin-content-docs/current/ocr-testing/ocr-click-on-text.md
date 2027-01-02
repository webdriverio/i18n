---
id: ocr-click-on-text
title: ocrClickOnText
description: "Cliquez sur un élément grâce à son texte visible avec ocrClickOnText, qui trouve le texte à l'écran à l'aide de l'OCR et de la correspondance approximative."
---

Cliquez sur un élément en fonction des textes fournis. La commande recherchera le texte fourni et essaiera de trouver une correspondance basée sur la logique floue (Fuzzy Logic) de [Fuse.js](https://fusejs.io/). Cela signifie que si vous fournissez un sélecteur avec une faute de frappe, ou si le texte trouvé ne correspond pas à 100 %, elle essaiera tout de même de vous renvoyer un élément. Consultez les [logs](#logs) ci-dessous.

## Utilisation {#usage}

```js
await browser.ocrClickOnText({ text: "Start3d" });
```

## Sortie {#output}

### Logs {#logs}

```log
# Trouve toujours une correspondance même si nous avons recherché "Start3d" et que le texte trouvé était "Started"
[0-0] 2024-05-25T05:05:20.096Z INFO webdriver: COMMAND ocrClickOnText(<object>)
......................
[0-0] 2024-05-25T05:05:21.022Z INFO @wdio/ocr-service:ocrGetElementPositionByText: Multiple matches were found based on the word "Start3d". The match "Started" with score "85.71%" will be used.
```

### Image {#image}

Vous trouverez une image dans votre [`imagesFolder`](./getting-started#imagesfolder) (par défaut) avec une cible vous montrant où le module a cliqué.

![Process steps](/img/ocr/ocr-click-on-text-target.jpg)

## Options {#options}

### `text` {#text}

<Option type="string" required="yes">

Le texte que vous souhaitez rechercher pour cliquer dessus.

</Option>
#### Exemple {#example}

```js
await browser.ocrClickOnText({ text: "WebdriverIO" });
```

### `clickDuration` {#clickduration}

<Option type="number" default="500 milliseconds" required="no">

Il s'agit de la durée du clic. Si vous le souhaitez, vous pouvez également créer un « clic long » en augmentant la durée.

</Option>
#### Exemple {#example-1}

```js
await browser.ocrClickOnText({
    text: "WebdriverIO",
    clickDuration: 3000, // Cela correspond à 3 secondes
});
```

### `contrast` {#contrast}

<Option type="number" default="0.25" required="no">

Plus le contraste est élevé, plus l'image est sombre, et inversement. Cela peut aider à trouver du texte dans une image. Les valeurs acceptées sont comprises entre `-1` et `1`.

</Option>
#### Exemple {#example-2}

```js
await browser.ocrClickOnText({
    text: "WebdriverIO",
    contrast: 0.5,
});
```

### `haystack` {#haystack}

<Option type="number" required="WebdriverIO.Element | ChainablePromiseElement | Rectangle">

Il s'agit de la zone de recherche à l'écran dans laquelle l'OCR doit chercher du texte. Cela peut être un élément ou un rectangle contenant `x`, `y`, `width` et `height`

</Option>
#### Exemple {#example-3}

```js
await browser.ocrClickOnText({
    text: "WebdriverIO",
    haystack: $("elementSelector"),
});

// OU
await browser.ocrClickOnText({
    text: "WebdriverIO",
    haystack: await $("elementSelector"),
});

// OU
await browser.ocrClickOnText({
    text: "WebdriverIO",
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

La langue que Tesseract reconnaîtra. Plus d'informations sont disponibles [ici](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions) et les langues prises en charge sont disponibles [ici](https://github.com/webdriverio/visual-testing/blob/main/packages/ocr-service/src/utils/constants.ts).

</Option>
#### Exemple {#example-4}

```js
import { SUPPORTED_OCR_LANGUAGES } from "@wdio/ocr-service";
await browser.ocrClickOnText({
    text: "WebdriverIO",
    // Utiliser le néerlandais comme langue
    language: SUPPORTED_OCR_LANGUAGES.DUTCH,
});
```

### `relativePosition` {#relativeposition}

<Option type="object" required="no">

Vous pouvez cliquer sur l'écran par rapport à l'élément correspondant. Cela peut se faire en pixels relatifs `above` (au-dessus), `right` (à droite), `below` (en dessous) ou `left` (à gauche) de l'élément correspondant

:::note

Les combinaisons suivantes sont autorisées

-   propriétés uniques
-   `above` + `left` ou `above` + `right`
-   `below` + `left` ou `below` + `right`

Les combinaisons suivantes ne sont **PAS** autorisées

-   `above` avec `below`
-   `left` avec `right`

:::

</Option>
#### `relativePosition.above` {#relativepositionabove}

<Option type="number" required="no">

Cliquer x pixels `above` (au-dessus de) l'élément correspondant.

</Option>
##### Exemple {#example-5}

```js
await browser.ocrClickOnText({
    text: "WebdriverIO",
    relativePosition: {
        above: 100,
    },
});
```

#### `relativePosition.right` {#relativepositionright}

<Option type="number" required="no">

Cliquer x pixels `right` (à droite de) l'élément correspondant.

</Option>
##### Exemple {#example-6}

```js
await browser.ocrClickOnText({
    text: "WebdriverIO",
    relativePosition: {
        right: 100,
    },
});
```

#### `relativePosition.below` {#relativepositionbelow}

<Option type="number" required="no">

Cliquer x pixels `below` (en dessous de) l'élément correspondant.

</Option>
##### Exemple {#example-7}

```js
await browser.ocrClickOnText({
    text: "WebdriverIO",
    relativePosition: {
        below: 100,
    },
});
```

#### `relativePosition.left` {#relativepositionleft}

<Option type="number" required="no">

Cliquer x pixels `left` (à gauche de) l'élément correspondant.

</Option>
##### Exemple {#example-8}

```js
await browser.ocrClickOnText({
    text: "WebdriverIO",
    relativePosition: {
        left: 100,
    },
});
```

### `fuzzyFindOptions` {#fuzzyfindoptions}

Vous pouvez modifier la logique floue utilisée pour trouver du texte avec les options suivantes. Cela peut aider à trouver une meilleure correspondance

#### `fuzzyFindOptions.distance` {#fuzzyfindoptionsdistance}

<Option type="number" default="100" required="no">

Détermine à quel point la correspondance doit être proche de l'emplacement approximatif (spécifié par location). Une correspondance exacte de lettre située à distance caractères de l'emplacement approximatif serait considérée comme une non-correspondance totale. Une distance de 0 exige que la correspondance se trouve exactement à l'emplacement spécifié. Une distance de 1000 exigerait qu'une correspondance parfaite se trouve à moins de 800 caractères de l'emplacement pour être trouvée avec un seuil (threshold) de 0.8.

</Option>
##### Exemple {#example-9}

```js
await browser.ocrClickOnText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        distance: 20,
    },
});
```

#### `fuzzyFindOptions.location` {#fuzzyfindoptionslocation}

<Option type="number" default="0" required="no">

Détermine approximativement à quel endroit du texte le motif est censé être trouvé.

</Option>
##### Exemple {#example-10}

```js
await browser.ocrClickOnText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        location: 20,
    },
});
```

#### `fuzzyFindOptions.threshold` {#fuzzyfindoptionsthreshold}

<Option type="number" default="0.6" required="no">

À partir de quel moment l'algorithme de correspondance abandonne. Un seuil de 0 exige une correspondance parfaite (à la fois des lettres et de l'emplacement), un seuil de 1.0 correspondrait à n'importe quoi.

</Option>
##### Exemple {#example-11}

```js
await browser.ocrClickOnText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        threshold: 0.8,
    },
});
```

#### `fuzzyFindOptions.isCaseSensitive` {#fuzzyfindoptionsiscasesensitive}

<Option type="boolean" default="false" required="no">

Indique si la recherche doit être sensible à la casse.

</Option>
##### Exemple {#example-12}

```js
await browser.ocrClickOnText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        isCaseSensitive: true,
    },
});
```

#### `fuzzyFindOptions.minMatchCharLength` {#fuzzyfindoptionsminmatchcharlength}

<Option type="number" default="2" required="no">

Seules les correspondances dont la longueur dépasse cette valeur seront renvoyées. (Par exemple, si vous souhaitez ignorer les correspondances d'un seul caractère dans le résultat, définissez-la à 2)

</Option>
##### Exemple {#example-13}

```js
await browser.ocrClickOnText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        minMatchCharLength: 5,
    },
});
```

#### `fuzzyFindOptions.findAllMatches` {#fuzzyfindoptionsfindallmatches}

<Option type="number" default="false" required="no">

Lorsque `true`, la fonction de correspondance continuera jusqu'à la fin d'un motif de recherche même si une correspondance parfaite a déjà été trouvée dans la chaîne.

</Option>
##### Exemple {#example-14}

```js
await browser.ocrClickOnText({
    text: "WebdriverIO",
    fuzzyFindOptions: {
        findAllMatches: 100,
    },
});
```