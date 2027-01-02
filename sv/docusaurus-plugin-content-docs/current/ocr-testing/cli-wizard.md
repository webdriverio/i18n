---
id: cli-wizard
title: CLI-guide
description: "Kontrollera vilken text OCR-tjänsten kan hitta i en bild utan att köra ett test genom att använda OCR CLI-guiden."
---

Du kan validera vilken text som kan hittas i en bild utan att köra ett test genom att använda OCR CLI-guiden. Det enda som behövs är:

-   att du har installerat `@wdio/ocr-service` som ett beroende, se [Kom igång](./getting-started)
-   en bild som du vill bearbeta

Kör sedan följande kommando för att starta guiden

```sh
npx ocr-service
```

Detta startar en guide som leder dig genom stegen för att välja en bild och använda en haystack samt avancerat läge. Följande frågor ställs

## How would you like to specify the file? {#how-would-you-like-to-specify-the-file}

Följande alternativ kan väljas

-   Use a "file explorer"
-   Type the file path manually

### Use a "file explorer" {#use-a-file-explorer}

CLI-guiden erbjuder ett alternativ för att använda en "filutforskare" för att söka efter filer på ditt system. Den utgår från mappen där du anropar kommandot. Efter att du har valt en bild (använd piltangenterna och ENTER-tangenten) går du vidare till nästa fråga

### Type the file path manually {#type-the-file-path-manually}

Detta är en direkt sökväg till en fil någonstans på din lokala dator

### Would you like to use a haystack? {#would-you-like-to-use-a-haystack}

Här har du möjlighet att välja ett område som ska bearbetas. Detta kan snabba upp processen eller minska/begränsa mängden text som OCR-motorn kan hitta. Du behöver ange data för `x`, `y`, `width` och `height` baserat på följande frågor:

-   Enter the x coordinate:
-   Enter the y coordinate:
-   Enter the width:
-   Enter the height:

## Do you want to use the advanced mode? {#do-you-want-to-use-the-advanced-mode}

Avancerat läge innehåller extra funktioner som:

-   att ställa in kontrasten
-   fler kommer i framtiden

## Demo {#demo}

Här är en demo

<video controls width="100%">
  <source src="/img/ocr/ocr-service-cli.mp4" />
</video>