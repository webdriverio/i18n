---
id: export
title: Exportera en session som ett test
description: Gör om stegen du körde i wdio session till en spec, page objects och anpassade kommandon.
---

`export` skriver en spec utifrån de inspelade stegen. Refs ersätts med stabila selektorer. För en webbsida används den första av dessa som matchar exakt ett element: ett test-id (`data-testid`, `data-test`, `data-qa`), en [role selector](/docs/selectors#role-selector) som `role/button[name="Add to cart"]`, ett tillgängligt namn (`aria/Add to cart`), ett id, texten på en knapp eller länk, ett formulärfälts namn och slutligen en CSS-sökväg.

En role selector eller ett tillgängligt namn hoppas över när namnet som snapshoten beräknade kanske inte är detsamma som det drivrutinen beräknar, till exempel ett namn bredvid en ikon, med ett hårt blanksteg eller utspritt över blockelement. Detta sker i WebDriver BiDi och i klassiska sessioner, och texten eller CSS-sökvägen används i stället. När elementet inte har någon selektor alls, som en av flera namnlösa knappar inuti shadow roots, körs åtgärden ändå på ref:en. Steget spelas in som `ref('e12')` med en kommentar: det spelas upp i sessionen, men `export` avbryts med `Step N still contains ref()` tills steget tas bort eller skrivs om med en selektor.

```sh
npx wdio session export --out test/specs/cart.e2e.ts
npx wdio run wdio.conf.ts --spec test/specs/cart.e2e.ts
```

`history` skriver ut stegen innan du exporterar. `history clear` tar bort dem.

## Page objects {#page-objects}

`--page-objects` skriver ett page object bredvid spec-filen. Selektorer grupperas efter sökvägen de kördes på. En literal `$('…')` i ett inspelat steg blir en getter. `$$`, strängar som råkar innehålla `$('…')` och en dynamisk `$(selector)` lämnas som de är.

```sh
npx wdio session export --page-objects --out test/specs/cart.e2e.ts
```

Kommandot vägrar att skriva över ett page object som redan finns i utdatakatalogen. Flytta `--out` eller ta bort den filen först. Själva spec-filen skrivs om.

En `import` högst upp i ett `exec`-steg lyfts upp till toppen av spec-filen, utanför testfunktionen.

## Hjälpare {#helpers}

Lägg till en fil under `.wdio/helpers/` när ett steg är för långt för `exec`. Varje fil default-exporterar en funktion som tar emot browsern och registrerar kommandon med `addCommand`. Relativa importer förblir relativa till den filen. Rena paketimporter löses från projektet.

```js title=".wdio/helpers/login.js"
import { mark } from './util.js'

export default function login (browser) {
    browser.addCommand('fillLogin', async (email) => {
        await browser.$('#email').setValue(email + mark)
    })
}
```

Hjälpare laddas när sessionen öppnas och igen med `npx wdio session helpers --reload`. Om `.wdio/helpers` inte finns ännu bevakar sessionen katalogen tills den skapas. Hjälpare blir anpassade kommandon i det exporterade testet.

## Nästa steg {#next-steps}

- [Kör kod](/docs/session/exec) — stegen som `export` spelar in
- [Kommandon](/docs/session-commands) — flaggor för `export`, `history` och `helpers`