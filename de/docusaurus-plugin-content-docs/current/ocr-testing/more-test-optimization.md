---
id: more-test-optimization
title: Testausführungszeit
description: "Beschleunigen Sie OCR-basierte Tests, indem Sie den Suchbereich des Bildschirms zuschneiden und eine lokale Tesseract-Installation verwenden."
---

Standardmäßig prüft dieses Modul, ob Sie eine lokale Installation von Tesseract auf Ihrem Rechner bzw. in Ihrer Pipeline haben. Wenn Sie keine lokale Installation haben, wird automatisch eine [NodeJS](https://github.com/naptha/tesseract.js)-Version verwendet. Dies kann zu einer gewissen Verlangsamung führen, da die Bildverarbeitung von Node.js durchgeführt wird. NodeJS ist nicht das beste System für
rechenintensive Verarbeitung.

**ABER....**, es gibt Möglichkeiten, die Ausführungszeit zu optimieren. Nehmen wir das folgende Testskript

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

Wenn Sie dies zum ersten Mal ausführen, sehen Sie möglicherweise die folgenden Ergebnisse, bei denen der Test 5,9 Sekunden bis zum Abschluss benötigte.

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

## Zuschneiden des Suchbereichs eines Bildschirms {#cropping-the-search-area-of-a-screen}

Sie können die Ausführungszeit optimieren, indem Sie einen zugeschnittenen Bereich angeben, auf dem die OCR ausgeführt werden soll.

Wenn Sie das Skript dann wie folgt ändern:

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

Dann sehen Sie eine andere Ausführungszeit.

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

:::tip Zuschneiden von Bildern
Dies hat die lokale Ausführungszeit von **5,9** auf **4,8 Sekunden** reduziert. Das ist eine Reduzierung um fast **19 %**. Stellen Sie sich vor, was dies bei einem größeren Skript mit mehr Daten bewirken kann.
:::

## Verwendung einer lokalen Installation von Tesseract {#using-a-local-installation-of-tesseract}

Sie können Ihre Ausführungszeit sogar auf weniger als eine Minute verkürzen, wenn Sie eine lokale Installation von Tesseract auf Ihrem lokalen Rechner und/oder in Ihrer Pipeline haben (weitere Informationen zur Installation von Tesseract auf Ihrem lokalen System finden Sie [hier](https://tesseract-ocr.github.io/tessdoc/Installation.html)). Nachfolgend finden Sie die Ausführungszeit desselben Skripts unter Verwendung einer lokalen Installation von Tesseract.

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

:::tip Lokale Installation
Dies hat die lokale Ausführungszeit von **5,9** auf **3,9 Sekunden** reduziert. Das ist eine Reduzierung um fast **34 %**. Stellen Sie sich vor, was dies bei einem größeren Skript mit mehr Daten bewirken kann.
:::