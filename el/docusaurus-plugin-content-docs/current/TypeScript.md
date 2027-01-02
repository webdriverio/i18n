---
id: typescript
title: Ρύθμιση TypeScript
description: "Γράψτε τεστ WebdriverIO σε TypeScript με το tsx, ρυθμίστε το tsconfig.json και προσθέστε ορισμούς τύπων για frameworks, services και προσαρμοσμένες εντολές."
---

Μπορείτε να γράψετε τεστ χρησιμοποιώντας [TypeScript](http://www.typescriptlang.org) για να έχετε αυτόματη συμπλήρωση και ασφάλεια τύπων.

Θα χρειαστεί να έχετε εγκατεστημένο το [`tsx`](https://github.com/privatenumber/tsx) στα `devDependencies`, μέσω:

```bash npm2yarn
$ npm install tsx --save-dev
```

Το WebdriverIO θα εντοπίσει αυτόματα αν αυτές οι εξαρτήσεις είναι εγκατεστημένες και θα μεταγλωττίσει τη διαμόρφωση και τα τεστ σας. Βεβαιωθείτε ότι έχετε ένα `tsconfig.json` στον ίδιο κατάλογο με τη διαμόρφωση WDIO σας.

#### Προσαρμοσμένο TSConfig {#custom-tsconfig}

Αν χρειάζεται να ορίσετε διαφορετική διαδρομή για το `tsconfig.json`, ορίστε τη μεταβλητή περιβάλλοντος TSCONFIG_PATH με την επιθυμητή διαδρομή ή χρησιμοποιήστε τη [ρύθμιση tsConfigPath](/docs/configurationfile) της διαμόρφωσης wdio.

Εναλλακτικά, μπορείτε να χρησιμοποιήσετε τη [μεταβλητή περιβάλλοντος](https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path) για το `tsx`.

#### Προσαρμοσμένες συνθήκες εξαγωγής {#custom-export-conditions}

Αν ένα πακέτο χρησιμοποιεί μια προσαρμοσμένη συνθήκη στα `exports` ή `imports` του `package.json` του, για παράδειγμα ένα monorepo που χρησιμοποιεί τη συνθήκη `development` για να φορτώνει τον πηγαίο κώδικα TypeScript αντί για τη μεταγλωττισμένη JavaScript, πρέπει να ενεργοποιήσετε αυτή τη συνθήκη στο Node.js κατά την εκκίνηση του WebdriverIO. Ο ορισμός του `compilerOptions.customConditions` στο `tsconfig.json` σας δεν αρκεί: διαμορφώνει μόνο την επίλυση τύπων του TypeScript και [το `tsx` δεν το λαμβάνει υπόψη](https://github.com/privatenumber/tsx/issues/574) κατά την εκτέλεση.

Αντίθετα, περάστε τη συνθήκη μέσω του `NODE_OPTIONS`:

```bash
NODE_OPTIONS="--conditions=development" npx wdio run ./wdio.conf.ts
```

Στα Windows, ορίστε τη μεταβλητή με `$env:NODE_OPTIONS = "--conditions=development"` στο PowerShell πριν εκτελέσετε την εντολή ή χρησιμοποιήστε ένα εργαλείο όπως το [`cross-env`](https://www.npmjs.com/package/cross-env). Για να ενεργοποιήσετε περισσότερες από μία συνθήκες, επαναλάβετε τη σημαία, π.χ. `--conditions=development --conditions=custom`. Αν έχετε ήδη ορίσει το `NODE_OPTIONS`, προσθέστε τη σημαία στην υπάρχουσα τιμή αντί να την αντικαταστήσετε.

Ο ορισμός της μεταβλητής στο περιβάλλον εφαρμόζει τη συνθήκη στο αρχείο `wdio.conf.ts`, σε ό,τι εισάγει και σε όλες τις διεργασίες worker. Αν μόνο τα αρχεία τεστ σας χρειάζονται τη συνθήκη και χρησιμοποιείτε Mocha, Jasmine ή Cucumber, μπορείτε αντί αυτού να την ορίσετε μέσω του `runnerEnv` στη διαμόρφωσή σας:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    runnerEnv: {
        NODE_OPTIONS: '--conditions=development'
    }
}
```

Σημειώστε ότι το `runnerEnv` επηρεάζει μόνο τις διεργασίες worker. Δεν έχει καμία επίδραση στο αρχείο διαμόρφωσης ή στις εισαγωγές του, καθώς το WebdriverIO πρέπει να φορτώσει τη διαμόρφωση πριν μπορέσει να διαβάσει το `runnerEnv`. Επίσης δεν λειτουργεί με το [framework Vitest](vitest-framework): το Vitest εκκινεί τους δικούς του workers και λαμβάνει το `runnerEnv` μόνο αφού αυτοί εκτελούνται, κάτι που είναι πολύ αργά για να εφαρμόσει το Node.js τη σημαία. Και στις δύο περιπτώσεις ορίστε το `NODE_OPTIONS` κατά την εκκίνηση του `wdio` όπως φαίνεται παραπάνω.

Δείτε την τεκμηρίωση του Node.js σχετικά με την [επίλυση συνθηκών χρήστη](https://nodejs.org/api/packages.html#resolving-user-conditions) για το πώς οι συνθήκες επιλέγουν τις εξαγωγές πακέτων.

#### Έλεγχος τύπων {#type-checking}

Σημειώστε ότι το `tsx` δεν υποστηρίζει έλεγχο τύπων - αν επιθυμείτε να ελέγξετε τους τύπους σας, θα πρέπει να το κάνετε σε ξεχωριστό βήμα με το `tsc`.

## Ρύθμιση Framework {#framework-setup}

Το `tsconfig.json` σας χρειάζεται τα εξής:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types"]
    }
}
```

Αποφύγετε την ρητή εισαγωγή του `webdriverio` ή του `@wdio/sync`.
Οι τύποι `WebdriverIO` και `WebDriver` είναι προσβάσιμοι από οπουδήποτε μόλις προστεθούν στα `types` του `tsconfig.json`. Αν χρησιμοποιείτε επιπλέον services, plugins του WebdriverIO ή το πακέτο αυτοματοποίησης `devtools`, προσθέστε τα επίσης στη λίστα `types`, καθώς πολλά παρέχουν πρόσθετους τύπους.

## Τύποι Framework {#framework-types}

Ανάλογα με το framework που χρησιμοποιείτε, θα χρειαστεί να προσθέσετε τους τύπους για αυτό το framework στην ιδιότητα types του `tsconfig.json` σας, καθώς και να εγκαταστήσετε τους ορισμούς τύπων του. Αυτό είναι ιδιαίτερα σημαντικό αν θέλετε να έχετε υποστήριξη τύπων για την ενσωματωμένη βιβλιοθήκη assertion [`expect-webdriverio`](https://www.npmjs.com/package/expect-webdriverio).

Για παράδειγμα, αν αποφασίσετε να χρησιμοποιήσετε το framework Mocha, πρέπει να εγκαταστήσετε το `@types/mocha` και να το προσθέσετε ως εξής ώστε όλοι οι τύποι να είναι διαθέσιμοι καθολικά:

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
    {label: 'Cucumber', value: 'cucumber'},
    {label: 'Vitest', value: 'vitest'},
  ]
}>
<TabItem value="mocha">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

</TabItem>
<TabItem value="jasmine">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
    }
}
```

Το `jasmine` φορτώνει το `@types/jasmine`, το οποίο παρέχει τα `jasmine`, `spyOn` και `expectAsync`. Με το `@wdio/jasmine-framework`, το καθολικό `expect` επιστρέφει `void` για τους σύγχρονους matchers του Jasmine και ένα `Promise` για τους matchers του WebdriverIO και τους ασύγχρονους matchers του Jasmine. Το `expectAsync` διαθέτει επίσης τους matchers του WebdriverIO. Η εξαγωγή `expect` του `expect-webdriverio` διατηρεί τους matchers του Jest.

</TabItem>
<TabItem value="cucumber">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/cucumber-framework"]
    }
}
```

</TabItem>
<TabItem value="vitest">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

</TabItem>
</Tabs>

## Services {#services}

Αν χρησιμοποιείτε services που προσθέτουν εντολές στο εύρος του browser, πρέπει επίσης να τα συμπεριλάβετε στο `tsconfig.json` σας. Για παράδειγμα, αν χρησιμοποιείτε το `@wdio/lighthouse-service`, βεβαιωθείτε ότι το προσθέτετε και αυτό στα `types`, π.χ.:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": [
            "node",
            "@wdio/globals/types",
            "@wdio/mocha-framework",
            "@wdio/lighthouse-service"
        ]
    }
}
```

Η προσθήκη services και reporters στη διαμόρφωση TypeScript σας ενισχύει επίσης την ασφάλεια τύπων του αρχείου διαμόρφωσης WebdriverIO σας.

## Ορισμοί τύπων {#type-definitions}

Κατά την εκτέλεση εντολών WebdriverIO, όλες οι ιδιότητες συνήθως έχουν τύπους, ώστε να μη χρειάζεται να ασχοληθείτε με την εισαγωγή πρόσθετων τύπων. Ωστόσο, υπάρχουν περιπτώσεις όπου θέλετε να ορίσετε μεταβλητές εκ των προτέρων. Για να διασφαλίσετε ότι αυτές είναι ασφαλείς ως προς τους τύπους, μπορείτε να χρησιμοποιήσετε όλους τους τύπους που ορίζονται στο πακέτο [`@wdio/types`](https://www.npmjs.com/package/@wdio/types). Για παράδειγμα, αν θέλετε να ορίσετε την απομακρυσμένη επιλογή για το `webdriverio`, μπορείτε να κάνετε:

```ts
import type { Options } from '@wdio/types'

// Ακολουθεί ένα παράδειγμα όπου ίσως θέλετε να εισαγάγετε τους τύπους απευθείας
const remoteConfig: Options.WebdriverIO = {
    hostname: 'http://localhost',
    port: '4444' // Error: Type 'string' is not assignable to type 'number'.ts(2322)
    capabilities: {
        browserName: 'chrome'
    }
}

// Για άλλες περιπτώσεις, μπορείτε να χρησιμοποιήσετε το namespace `WebdriverIO`
export const config: WebdriverIO.Config = {
  ...remoteConfig
  // Άλλες επιλογές διαμόρφωσης
}
```

## Συμβουλές και υποδείξεις {#tips-and-hints}

### Μεταγλώττιση & Lint {#compile--lint}

Για να είστε εντελώς ασφαλείς, μπορείτε να εξετάσετε το ενδεχόμενο να ακολουθήσετε τις βέλτιστες πρακτικές: μεταγλωττίστε τον κώδικά σας με τον μεταγλωττιστή TypeScript (εκτελέστε `tsc` ή `npx tsc`) και έχετε το [eslint](https://www.npmjs.com/package/@typescript-eslint/eslint-plugin) να εκτελείται σε [pre-commit hook](https://github.com/typicode/husky).