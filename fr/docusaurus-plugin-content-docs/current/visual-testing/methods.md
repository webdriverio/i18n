---
id: methods
title: Méthodes
description: "Utilisez les méthodes save et check du service visuel pour capturer des captures d'écran et comparer des écrans, des éléments et des pages complètes à des images de référence."
---

Les méthodes suivantes sont ajoutées à l'objet global WebdriverIO [`browser`](/docs/api/browser).

## Méthodes de sauvegarde {#save-methods}

:::info ASTUCE
N'utilisez les méthodes de sauvegarde que lorsque vous **ne** souhaitez **pas** comparer des écrans, mais seulement obtenir une capture d'écran ou une image d'un élément.
:::

### `saveElement` {#saveelement}

Enregistre une image d'un élément.

#### Utilisation {#usage}

```ts
await browser.saveElement(
    // élément
    await $('#element-selector'),
    // tag
    'your-reference',
    // saveElementOptions
    {
        // ...
    }
);
```

#### Support {#support}

- Navigateurs de bureau
- Navigateurs mobiles
- Applications mobiles hybrides
- Applications mobiles natives

#### Paramètres {#parameters}

-   **`element` :**
    -   **Obligatoire :** Oui
    -   **Type :** Élément WebdriverIO
-   **`tag` :**
    -   **Obligatoire :** Oui
    -   **Type :** string
-   **`saveElementOptions` :**
    -   **Obligatoire :** Non
    -   **Type :** un objet d'options, voir [Options de sauvegarde](./method-options#save-options)

#### Sortie : {#output}

Consultez la page [Sortie des tests](./test-output#savescreenelementfullpagescreen).

### `saveScreen` {#savescreen}

Enregistre une image d'une zone d'affichage (viewport).

#### Utilisation {#usage-1}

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

#### Support {#support-1}

- Navigateurs de bureau
- Navigateurs mobiles
- Applications mobiles hybrides
- Applications mobiles natives

#### Paramètres {#parameters-1}
-   **`tag` :**
    -   **Obligatoire :** Oui
    -   **Type :** string
-   **`saveScreenOptions` :**
    -   **Obligatoire :** Non
    -   **Type :** un objet d'options, voir [Options de sauvegarde](./method-options#save-options)

#### Sortie : {#output-1}

Consultez la page [Sortie des tests](./test-output#savescreenelementfullpagescreen).

### `saveFullPageScreen` {#savefullpagescreen}

#### Utilisation {#usage-2}

Enregistre une image de l'écran complet.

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

#### Support {#support-2}

- Navigateurs de bureau
- Navigateurs mobiles

#### Paramètres {#parameters-2}
-   **`tag` :**
    -   **Obligatoire :** Oui
    -   **Type :** string
-   **`saveFullPageScreenOptions` :**
    -   **Obligatoire :** Non
    -   **Type :** un objet d'options, voir [Options de sauvegarde](./method-options#save-options)

#### Sortie : {#output-2}

Consultez la page [Sortie des tests](./test-output#savescreenelementfullpagescreen).

### `saveTabbablePage` {#savetabbablepage}

Enregistre une image de l'écran complet avec les lignes et les points de tabulation.

#### Utilisation {#usage-3}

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

#### Support {#support-3}

- Navigateurs de bureau

#### Paramètres {#parameters-3}
-   **`tag` :**
    -   **Obligatoire :** Oui
    -   **Type :** string
-   **`saveTabbableOptions` :**
    -   **Obligatoire :** Non
    -   **Type :** un objet d'options, voir [Options de sauvegarde](./method-options#save-options)

#### Sortie : {#output-3}

Consultez la page [Sortie des tests](./test-output#savescreenelementfullpagescreen).

## Méthodes de vérification {#check-methods}

:::info ASTUCE
Lorsque les méthodes `check` sont utilisées pour la première fois, vous verrez l'avertissement ci-dessous dans les logs. Cela signifie que vous n'avez pas besoin de combiner les méthodes `save` et `check` si vous souhaitez créer votre image de référence.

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

Compare une image d'un élément à une image de référence.

#### Utilisation {#usage-4}

```ts
await browser.checkElement(
    // élément
    '#element-selector',
    // tag
    'your-reference',
    // checkElementOptions
    {
        // ...
    }
);
```

#### Support {#support-4}

- Navigateurs de bureau
- Navigateurs mobiles
- Applications mobiles hybrides
- Applications mobiles natives

#### Paramètres {#parameters-4}
-   **`element` :**
    -   **Obligatoire :** Oui
    -   **Type :** Élément WebdriverIO
-   **`tag` :**
    -   **Obligatoire :** Oui
    -   **Type :** string
-   **`checkElementOptions` :**
    -   **Obligatoire :** Non
    -   **Type :** un objet d'options, voir [Options de comparaison/vérification](./method-options#compare-check-options)

#### Sortie : {#output-4}

Consultez la page [Sortie des tests](./test-output#checkscreenelementfullpagescreen).

### `checkScreen` {#checkscreen}

Compare une image d'une zone d'affichage (viewport) à une image de référence.

#### Utilisation {#usage-5}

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

#### Support {#support-5}

- Navigateurs de bureau
- Navigateurs mobiles
- Applications mobiles hybrides
- Applications mobiles natives

#### Paramètres {#parameters-5}
-   **`tag` :**
    -   **Obligatoire :** Oui
    -   **Type :** string
-   **`checkScreenOptions` :**
    -   **Obligatoire :** Non
    -   **Type :** un objet d'options, voir [Options de comparaison/vérification](./method-options#compare-check-options)

#### Sortie : {#output-5}

Consultez la page [Sortie des tests](./test-output#checkscreenelementfullpagescreen).

### `checkFullPageScreen` {#checkfullpagescreen}

Compare une image de l'écran complet à une image de référence.

#### Utilisation {#usage-6}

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

#### Support {#support-6}

- Navigateurs de bureau
- Navigateurs mobiles

#### Paramètres {#parameters-6}
-   **`tag` :**
    -   **Obligatoire :** Oui
    -   **Type :** string
-   **`checkFullPageOptions` :**
    -   **Obligatoire :** Non
    -   **Type :** un objet d'options, voir [Options de comparaison/vérification](./method-options#compare-check-options)

#### Sortie : {#output-6}

Consultez la page [Sortie des tests](./test-output#checkscreenelementfullpagescreen).

### `checkTabbablePage` {#checktabbablepage}

Compare une image de l'écran complet avec les lignes et les points de tabulation à une image de référence.

#### Utilisation {#usage-7}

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

#### Support {#support-7}

- Navigateurs de bureau

#### Paramètres {#parameters-7}
-   **`tag` :**
    -   **Obligatoire :** Oui
    -   **Type :** string
-   **`checkTabbableOptions` :**
    -   **Obligatoire :** Non
    -   **Type :** un objet d'options, voir [Options de comparaison/vérification](./method-options#compare-check-options)

#### Sortie : {#output-7}

Consultez la page [Sortie des tests](./test-output#checkscreenelementfullpagescreen).