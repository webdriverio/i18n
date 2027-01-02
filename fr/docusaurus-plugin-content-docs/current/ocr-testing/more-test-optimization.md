---
id: more-test-optimization
title: Temps d'exécution des tests
description: "Accélérez les tests basés sur l'OCR en recadrant la zone de recherche de l'écran et en utilisant une installation locale de Tesseract."
---

Par défaut, ce module vérifiera si vous disposez d'une installation locale de Tesseract sur votre machine/dans votre pipeline. Si vous n'avez pas d'installation locale, il utilisera automatiquement une version [NodeJS](https://github.com/naptha/tesseract.js). Cela peut entraîner une certaine lenteur, car le traitement des images sera effectué par Node.js. NodeJS n'est pas le meilleur système pour effectuer
des traitements lourds.

**MAIS....**, il existe des moyens d'optimiser le temps d'exécution. Prenons le script de test suivant

```ts
import { browser } from "@wdio/globals";

describe("Search", () => {
    it("be able to search for a value", async () => {
        await browser.url("https://webbrowser.io");
        await browser.ocrClickOnText({
            text: "Search",
        });
        await browser.ocrSetValue({
            text: "docs",
            value: "specfileretries",
        });
        await browser.ocrWaitForTextDisplayed({
            text: "specFileRetries",
        });
    });
});
```

Lorsque vous l'exécutez pour la première fois, vous pourriez obtenir les résultats suivants, où le test a mis 5,9 secondes à se terminer.

```log
npm run wdio -- --logLevel=silent

> ocr-demo@1.0.0 wdio
> wdio run ./wdio.conf.ts --logLevel=silent


Execution of 1 workers started at 2024-05-26T04:52:53.405Z

[0-0] RUNNING in chrome - file:///test/specs/test.e2e.ts
[0-0] Estimating resolution as 182
[0-0] Estimating resolution as 124
[0-0] Estimating resolution as 126
[0-0] PASSED in chrome - file:///test/specs/test.e2e.ts

 "spec" Reporter:
------------------------------------------------------------------
[chrome 125.0.6422.78 mac #0-0] Running: chrome (v125.0.6422.78) on mac
[chrome 125.0.6422.78 mac #0-0] Session ID: d281dcdc43962b95835aea8f64cab6c7
[chrome 125.0.6422.78 mac #0-0]
[chrome 125.0.6422.78 mac #0-0] » /test/specs/test.e2e.ts
[chrome 125.0.6422.78 mac #0-0] Search
[chrome 125.0.6422.78 mac #0-0]    ✓ be able to search for a value
[chrome 125.0.6422.78 mac #0-0]
[chrome 125.0.6422.78 mac #0-0] 1 passing (5.9s)


Spec Files:      1 passed, 1 total (100% completed) in 00:00:08
```

## Recadrer la zone de recherche d'un écran {#cropping-the-search-area-of-a-screen}

Vous pouvez optimiser le temps d'exécution en fournissant une zone recadrée sur laquelle exécuter l'OCR.

Si vous modifiez alors le script ainsi :

```ts
import { browser } from "@wdio/globals";

describe("Search", () => {
    it("be able to search for a value", async () => {
        await browser.url("https://webdriver.io");
        await driver.ocrClickOnText({
            haystack: $(".DocSearch"),
            text: "Search",
        });
        await driver.ocrSetValue({
            haystack: $(".DocSearch-Form"),
            text: "docs",
            value: "specfileretries",
        });
        await driver.ocrWaitForTextDisplayed({
            haystack: $(".DocSearch-Dropdown"),
            text: "specFileRetries",
        });
    });
});
```

Vous constaterez alors un temps d'exécution différent.

```log
npm run wdio -- --logLevel=silent

> ocr-demo@1.0.0 wdio
> wdio run ./wdio.conf.ts --logLevel=silent


Execution of 1 workers started at 2024-05-26T04:56:55.326Z

[0-0] RUNNING in chrome - file:///test/specs/test.e2e.ts
[0-0] Estimating resolution as 182
[0-0] Estimating resolution as 124
[0-0] Estimating resolution as 124
[0-0] PASSED in chrome - file:///test/specs/test.e2e.ts

 "spec" Reporter:
------------------------------------------------------------------
[chrome 125.0.6422.78 mac #0-0] Running: chrome (v125.0.6422.78) on mac
[chrome 125.0.6422.78 mac #0-0] Session ID: c6cb1843535bda3ee3af07920ce232b8
[chrome 125.0.6422.78 mac #0-0]
[chrome 125.0.6422.78 mac #0-0] » /test/specs/test.e2e.ts
[chrome 125.0.6422.78 mac #0-0] Search
[chrome 125.0.6422.78 mac #0-0]    ✓ be able to search for a value
[chrome 125.0.6422.78 mac #0-0]
[chrome 125.0.6422.78 mac #0-0] 1 passing (4.8s)


Spec Files:      1 passed, 1 total (100% completed) in 00:00:08
```

:::tip Recadrage des images
Cela a réduit le temps d'exécution local de **5,9** à **4,8 secondes**. Il s'agit d'une réduction de près de **19 %**. Imaginez ce que cela peut apporter pour un script plus volumineux contenant davantage de données.
:::

## Utiliser une installation locale de Tesseract {#using-a-local-installation-of-tesseract}

Vous pouvez réduire votre temps d'exécution à moins d'une minute si vous disposez d'une installation locale de Tesseract sur votre machine locale et/ou dans votre pipeline (vous trouverez plus d'informations sur l'installation de Tesseract sur votre système local [ici](https://tesseract-ocr.github.io/tessdoc/Installation.html)). Vous trouverez ci-dessous le temps d'exécution du même script avec une installation locale de Tesseract.

```log
npm run wdio -- --logLevel=silent

> ocr-demo@1.0.0 wdio
> wdio run ./wdio.conf.ts --logLevel=silent


Execution of 1 workers started at 2024-05-26T04:59:11.620Z

[0-0] RUNNING in chrome - file:///test/specs/test.e2e.ts
[0-0] PASSED in chrome - file:///test/specs/test.e2e.ts

 "spec" Reporter:
------------------------------------------------------------------
[chrome 125.0.6422.78 mac #0-0] Running: chrome (v125.0.6422.78) on mac
[chrome 125.0.6422.78 mac #0-0] Session ID: 87f8c1e949e15a383b902e4d59b1f738
[chrome 125.0.6422.78 mac #0-0]
[chrome 125.0.6422.78 mac #0-0] » /test/specs/test.e2e.ts
[chrome 125.0.6422.78 mac #0-0] Search
[chrome 125.0.6422.78 mac #0-0]    ✓ be able to search for a value
[chrome 125.0.6422.78 mac #0-0]
[chrome 125.0.6422.78 mac #0-0] 1 passing (3.9s)


Spec Files:      1 passed, 1 total (100% completed) in 00:00:06
```

:::tip Installation locale
Cela a réduit le temps d'exécution local de **5,9** à **3,9 secondes**. Il s'agit d'une réduction de près de **34 %**. Imaginez ce que cela peut apporter pour un script plus volumineux contenant davantage de données.
:::