---
id: methods
title: Métodos
description: "Use os métodos save e check do serviço visual para capturar screenshots e comparar telas, elementos e páginas inteiras com imagens de referência (baselines)."
---

Os seguintes métodos são adicionados ao objeto global [`browser`](/docs/api/browser) do WebdriverIO.

## Métodos de Salvamento {#save-methods}

:::info DICA
Use os Métodos de Salvamento apenas quando você **não** quiser comparar telas, mas apenas quiser ter uma captura de elemento/tela.
:::

### `saveElement` {#saveelement}

Salva uma imagem de um elemento.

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

#### Suporte {#support}

- Navegadores Desktop
- Navegadores Mobile
- Aplicativos Mobile Híbridos
- Aplicativos Mobile Nativos

#### Parâmetros {#parameters}

-   **`element`:**
    -   **Obrigatório:** Sim
    -   **Tipo:** Elemento WebdriverIO
-   **`tag`:**
    -   **Obrigatório:** Sim
    -   **Tipo:** string
-   **`saveElementOptions`:**
    -   **Obrigatório:** Não
    -   **Tipo:** um objeto de opções, veja [Opções de Salvamento](./method-options#save-options)

#### Saída: {#output}

Veja a página [Saída de Teste](./test-output#savescreenelementfullpagescreen).

### `saveScreen` {#savescreen}

Salva uma imagem de uma viewport.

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

#### Suporte {#support-1}

- Navegadores Desktop
- Navegadores Mobile
- Aplicativos Mobile Híbridos
- Aplicativos Mobile Nativos

#### Parâmetros {#parameters-1}
-   **`tag`:**
    -   **Obrigatório:** Sim
    -   **Tipo:** string
-   **`saveScreenOptions`:**
    -   **Obrigatório:** Não
    -   **Tipo:** um objeto de opções, veja [Opções de Salvamento](./method-options#save-options)

#### Saída: {#output-1}

Veja a página [Saída de Teste](./test-output#savescreenelementfullpagescreen).

### `saveFullPageScreen` {#savefullpagescreen}

#### Uso {#usage-2}

Salva uma imagem da tela completa.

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

#### Suporte {#support-2}

- Navegadores Desktop
- Navegadores Mobile

#### Parâmetros {#parameters-2}
-   **`tag`:**
    -   **Obrigatório:** Sim
    -   **Tipo:** string
-   **`saveFullPageScreenOptions`:**
    -   **Obrigatório:** Não
    -   **Tipo:** um objeto de opções, veja [Opções de Salvamento](./method-options#save-options)

#### Saída: {#output-2}

Veja a página [Saída de Teste](./test-output#savescreenelementfullpagescreen).

### `saveTabbablePage` {#savetabbablepage}

Salva uma imagem da tela completa com as linhas e pontos de tabulação.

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

#### Suporte {#support-3}

- Navegadores Desktop

#### Parâmetros {#parameters-3}
-   **`tag`:**
    -   **Obrigatório:** Sim
    -   **Tipo:** string
-   **`saveTabbableOptions`:**
    -   **Obrigatório:** Não
    -   **Tipo:** um objeto de opções, veja [Opções de Salvamento](./method-options#save-options)

#### Saída: {#output-3}

Veja a página [Saída de Teste](./test-output#savescreenelementfullpagescreen).

## Métodos de Verificação {#check-methods}

:::info DICA
Quando os métodos `check` forem usados pela primeira vez, você verá o aviso abaixo nos logs. Isso significa que você não precisa combinar os métodos `save` e `check` se quiser criar sua baseline.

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

Compara uma imagem de um elemento com uma imagem de baseline.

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

#### Suporte {#support-4}

- Navegadores Desktop
- Navegadores Mobile
- Aplicativos Mobile Híbridos
- Aplicativos Mobile Nativos

#### Parâmetros {#parameters-4}
-   **`element`:**
    -   **Obrigatório:** Sim
    -   **Tipo:** Elemento WebdriverIO
-   **`tag`:**
    -   **Obrigatório:** Sim
    -   **Tipo:** string
-   **`checkElementOptions`:**
    -   **Obrigatório:** Não
    -   **Tipo:** um objeto de opções, veja [Opções de Comparação/Verificação](./method-options#compare-check-options)

#### Saída: {#output-4}

Veja a página [Saída de Teste](./test-output#checkscreenelementfullpagescreen).

### `checkScreen` {#checkscreen}

Compara uma imagem de uma viewport com uma imagem de baseline.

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

#### Suporte {#support-5}

- Navegadores Desktop
- Navegadores Mobile
- Aplicativos Mobile Híbridos
- Aplicativos Mobile Nativos

#### Parâmetros {#parameters-5}
-   **`tag`:**
    -   **Obrigatório:** Sim
    -   **Tipo:** string
-   **`checkScreenOptions`:**
    -   **Obrigatório:** Não
    -   **Tipo:** um objeto de opções, veja [Opções de Comparação/Verificação](./method-options#compare-check-options)

#### Saída: {#output-5}

Veja a página [Saída de Teste](./test-output#checkscreenelementfullpagescreen).

### `checkFullPageScreen` {#checkfullpagescreen}

Compara uma imagem da tela completa com uma imagem de baseline.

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

#### Suporte {#support-6}

- Navegadores Desktop
- Navegadores Mobile

#### Parâmetros {#parameters-6}
-   **`tag`:**
    -   **Obrigatório:** Sim
    -   **Tipo:** string
-   **`checkFullPageOptions`:**
    -   **Obrigatório:** Não
    -   **Tipo:** um objeto de opções, veja [Opções de Comparação/Verificação](./method-options#compare-check-options)

#### Saída: {#output-6}

Veja a página [Saída de Teste](./test-output#checkscreenelementfullpagescreen).

### `checkTabbablePage` {#checktabbablepage}

Compara uma imagem da tela completa com as linhas e pontos de tabulação com uma imagem de baseline.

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

#### Suporte {#support-7}

- Navegadores Desktop

#### Parâmetros {#parameters-7}
-   **`tag`:**
    -   **Obrigatório:** Sim
    -   **Tipo:** string
-   **`checkTabbableOptions`:**
    -   **Obrigatório:** Não
    -   **Tipo:** um objeto de opções, veja [Opções de Comparação/Verificação](./method-options#compare-check-options)

#### Saída: {#output-7}

Veja a página [Saída de Teste](./test-output#checkscreenelementfullpagescreen).