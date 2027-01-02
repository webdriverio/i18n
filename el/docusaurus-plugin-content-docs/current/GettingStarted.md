---
id: gettingstarted
title: Ξεκινώντας
description: Δημιουργήστε ένα έργο WebdriverIO με το npm init wdio@latest, εκτελέστε το πρώτο σας τεστ και βρείτε τον επόμενο οδηγό για την πλατφόρμα σας.
---

Ρυθμίστε το WebdriverIO σε ένα υπάρχον ή νέο έργο με μία εντολή και, στη συνέχεια, εκτελέστε το πρώτο σας τεστ. Ο οδηγός διαμόρφωσης σας ρωτά τι θέλετε να ελέγξετε (web, mobile, desktop ή επεκτάσεις VS Code), ποιο framework και ποιους reporters θα χρησιμοποιήσετε, και εγκαθιστά τα πάντα για εσάς.

:::info
Αυτή είναι η τεκμηρίωση για το WebdriverIO __v10__. Χρησιμοποιείτε ακόμα την v9; Χρησιμοποιήστε την [τεκμηρίωση της v9](https://v9.webdriver.io) ή ακολουθήστε τον [οδηγό μετάβασης στην v10](/docs/v10-migration).
:::

:::tip Χρησιμοποιείτε coding agent;
Κατευθύνετέ τον στο [`https://webdriver.io/llms.txt`](https://webdriver.io/llms.txt) ή συνδέστε τον MCP server της τεκμηρίωσης στο `https://webdriver.io/mcp`. Δείτε το [WebdriverIO για Coding Agents](/docs/ai-agents).
:::

## Έναρξη μιας εγκατάστασης WebdriverIO {#initiate-a-webdriverio-setup}

Το [WebdriverIO Starter Toolkit](https://www.npmjs.com/package/create-wdio) προσθέτει μια πλήρη εγκατάσταση WebdriverIO σε ένα υπάρχον ή νέο έργο. Στον ριζικό κατάλογο ενός υπάρχοντος έργου, εκτελέστε:

<Tabs
  defaultValue="npm"
  values={[
    {label: 'NPM', value: 'npm'},
    {label: 'Yarn', value: 'yarn'},
    {label: 'pnpm', value: 'pnpm'},
    {label: 'bun', value: 'bun'},
  ]
}>
<TabItem value="npm">

```sh
npm init wdio@latest .
```

ή αν θέλετε να δημιουργήσετε ένα νέο έργο:

```sh
npm init wdio@latest ./path/to/new/project
```

</TabItem>
<TabItem value="yarn">

:::note

Με το Yarn 2 ή νεότερο, το Plug'n'Play δεν υποστηρίζεται. Πριν εκτελέσετε τον οδηγό, προσθέστε το `nodeLinker: node-modules` στο αρχείο `.yarnrc.yml` του έργου:

```sh
echo 'nodeLinker: node-modules' >> .yarnrc.yml
```

Το Yarn 1 δεν υποστηρίζεται.

:::

```sh
yarn create wdio .
```

ή αν θέλετε να δημιουργήσετε ένα νέο έργο:

```sh
yarn create wdio ./path/to/new/project
```

</TabItem>
<TabItem value="pnpm">

```sh
pnpm create wdio@latest .
```

ή αν θέλετε να δημιουργήσετε ένα νέο έργο:

```sh
pnpm create wdio@latest ./path/to/new/project
```

Με το pnpm 11 ή νεότερο, ο οδηγός αποθηκεύει το `strictDepBuilds: false` στο αρχείο `pnpm-workspace.yaml` του έργου: το pnpm τότε παραλείπει τα build scripts των εγκατεστημένων πακέτων αντί να αποτυγχάνει εξαιτίας τους. Το WebdriverIO δεν χρειάζεται αυτά τα scripts. Όταν μόνο ένας γονικός φάκελος διαθέτει αρχείο `pnpm-workspace.yaml`, ο οδηγός δεν αλλάζει κανένα αρχείο και σας ενημερώνει πού να προσθέσετε τη ρύθμιση.

</TabItem>
<TabItem value="bun">

```sh
bun create wdio@latest .
```

ή αν θέλετε να δημιουργήσετε ένα νέο έργο:

```sh
bun create wdio@latest ./path/to/new/project
```

</TabItem>
</Tabs>

Αυτή η μοναδική εντολή κατεβάζει το εργαλείο CLI του WebdriverIO και εκτελεί έναν οδηγό διαμόρφωσης που σας βοηθά να διαμορφώσετε τη σουίτα τεστ σας.

<CreateProjectAnimation />

Ο οδηγός θα σας θέσει μια σειρά ερωτήσεων που σας καθοδηγούν στην εγκατάσταση. Μπορείτε να περάσετε την παράμετρο `--yes` για να επιλέξετε μια προεπιλεγμένη εγκατάσταση, η οποία θα χρησιμοποιεί Mocha με Chrome και το μοτίβο [Page Object](https://martinfowler.com/bliki/PageObject.html).

<Tabs
  defaultValue="npm"
  values={[
    {label: 'NPM', value: 'npm'},
    {label: 'Yarn', value: 'yarn'},
    {label: 'pnpm', value: 'pnpm'},
    {label: 'bun', value: 'bun'},
  ]
}>
<TabItem value="npm">

```sh
npm init wdio@latest . -- --yes
```

</TabItem>
<TabItem value="yarn">

Με το Yarn 2 ή νεότερο, προσθέστε πρώτα το `nodeLinker: node-modules` στο αρχείο `.yarnrc.yml` του έργου: το Plug'n'Play δεν υποστηρίζεται.

```sh
yarn create wdio . --yes
```

</TabItem>
<TabItem value="pnpm">

```sh
pnpm create wdio@latest . --yes
```

</TabItem>
<TabItem value="bun">

```sh
bun create wdio@latest . --yes
```

</TabItem>
</Tabs>

### Απαντήστε στον οδηγό με flags {#answer-the-wizard-with-flags}

Κάθε ερώτηση του οδηγού έχει ένα αντίστοιχο flag γραμμής εντολών. Ένα flag απαντά στην ερώτησή του και ο οδηγός ρωτά μόνο τις υπόλοιπες. Σε συνδυασμό με το `--yes`, ο οδηγός χρησιμοποιεί τις προεπιλογές για τις υπόλοιπες και δεν εμφανίζει ποτέ ερωτήσεις, κάτι που χρειάζεται ένας coding agent ή ένα CI job:

```sh
# Cucumber σε JavaScript, με τους reporters spec και JUnit
npm init wdio@latest . -- --yes --framework cucumber --no-typescript --reporters spec,junit

# Firefox και Edge αντί για Chrome
npm init wdio@latest . -- --yes --browsers firefox,edge

# Μια εφαρμογή Android με Appium
npm init wdio@latest . -- --yes --mobile-environment android

# Τεστ React components
npm init wdio@latest . -- --yes --runner component --preset react

# Γράψτε το config, αλλά εγκαταστήστε τις εξαρτήσεις μόνοι σας
npm init wdio@latest . -- --yes --no-npm-install
```

Με Yarn, pnpm και bun, περάστε τα flags χωρίς τον διαχωριστή `--`, π.χ. `pnpm create wdio@latest . --yes --framework cucumber`.

Τα πιο συνηθισμένα flags:

| Flag | Τιμές |
| --- | --- |
| `--runner` | `e2e` (προεπιλογή), `component`, `desktop`, `vscode`, `roku` |
| `--framework` | `mocha` (προεπιλογή), `jasmine`, `cucumber`, `vitest`, `serenity-mocha`, `serenity-jasmine`, `serenity-cucumber` |
| `--typescript` / `--no-typescript` | Το TypeScript είναι η προεπιλογή όταν το έργο διαθέτει `tsconfig.json` |
| `--browsers` | Λίστα διαχωρισμένη με κόμματα από `chrome` (προεπιλογή), `firefox`, `safari`, `edge` |
| `--mobile-environment` | `android`, `ios` |
| `--backend` | `local` (προεπιλογή), `saucelabs`, `browserstack`, `experitest`, `grid`, `other` |
| `--preset` | `lit`, `vue`, `svelte`, `solid`, `stencil`, `react`, `preact`, `other`, με `--runner component` |
| `--desktop-framework` | `electron`, `tauri`, `dioxus`, `macos`, με `--runner desktop` |
| `--reporters`, `--services`, `--plugins` | Σύντομα ονόματα διαχωρισμένα με κόμματα, π.χ. `--reporters spec,junit --services visual` |
| `--agent-support` / `--no-agent-support` | Εγγραφή της ενότητας `AGENTS.md` και του skill `wdio-session` (ενεργό από προεπιλογή) |
| `--npm-install` / `--no-npm-install` | Εγκατάσταση των εξαρτήσεων (ενεργό από προεπιλογή) |

Το `npm init wdio@latest -- --help` εμφανίζει κάθε flag, τις τιμές που δέχεται και την ερώτηση στην οποία απαντά. Τα boolean flags δέχονται το πρόθεμα `--no-`. Τα ίδια flags λειτουργούν και με το `npx wdio config`.

Ο οδηγός ελέγχει κάθε flag σε σχέση με την εγκατάστασή σας. Μια άγνωστη τιμή, ένα flag για ερώτηση που δεν θα έθετε ή μια τιμή που δεν θα πρόσφερε για την εγκατάστασή σας τον σταματά με exit code 2 πριν γράψει οποιοδήποτε αρχείο:

```
Error: --preset does not apply to this setup. UI framework of your components (with --runner component).
```

## Χειροκίνητη εγκατάσταση του CLI {#install-cli-manually}

Μπορείτε επίσης να προσθέσετε το πακέτο CLI στο έργο σας χειροκίνητα μέσω:

```sh
npm i --save-dev @wdio/cli
npx wdio --version # εμφανίζει π.χ. `8.13.10`

# εκτέλεση του οδηγού διαμόρφωσης
npx wdio config
```

Το pnpm 11 διακόπτει την εγκατάσταση με `ERR_PNPM_IGNORED_BUILDS` για τα install scripts των `edgedriver` και `geckodriver`. Αυτά τα scripts απλώς προ-κατεβάζουν τους drivers, και το WebdriverIO κατεβάζει έναν driver που λείπει όταν ξεκινά ένα session. Για να τα παραλείψετε, προσθέστε τα στο `allowBuilds` στο `pnpm-workspace.yaml` σας. Ορίστε μια καταχώρηση σε `true` αν θέλετε να διατηρήσετε το προ-κατέβασμα:

```yaml
allowBuilds:
  edgedriver: false
  geckodriver: false
```

## Εκτέλεση τεστ {#run-test}

Μπορείτε να ξεκινήσετε τη σουίτα τεστ σας χρησιμοποιώντας την εντολή `run` και δείχνοντας στο config του WebdriverIO που μόλις δημιουργήσατε:

```sh
npx wdio run ./wdio.conf.js
```

Αν θέλετε να εκτελέσετε συγκεκριμένα αρχεία τεστ, μπορείτε να προσθέσετε την παράμετρο `--spec`:

```sh
npx wdio run ./wdio.conf.js --spec example.e2e.js
```

ή να ορίσετε suites στο αρχείο config σας και να εκτελέσετε μόνο τα αρχεία τεστ που ορίζονται σε μια suite:

```sh
npx wdio run ./wdio.conf.js --suite exampleSuiteName
```

## Εκτέλεση σε script {#run-in-a-script}

Αν θέλετε να χρησιμοποιήσετε το WebdriverIO ως μηχανή αυτοματοποίησης σε [Standalone Mode](/docs/setuptypes#standalone-mode) μέσα σε ένα script Node.JS, μπορείτε επίσης να εγκαταστήσετε απευθείας το WebdriverIO και να το χρησιμοποιήσετε ως πακέτο, π.χ. για να δημιουργήσετε ένα στιγμιότυπο οθόνης ενός ιστότοπου:

```js reference useHTTPS
https://github.com/webdriverio/example-recipes/blob/fc362f2f8dd823d294b9bb5f92bd5991339d4591/getting-started/run-in-script.js#L2-L19
```

__Σημείωση:__ όλες οι εντολές του WebdriverIO είναι ασύγχρονες και πρέπει να χειρίζονται σωστά με χρήση [`async/await`](https://javascript.info/async-await).

## Καταγραφή τεστ {#record-tests}

Το WebdriverIO παρέχει εργαλεία που σας βοηθούν να ξεκινήσετε καταγράφοντας τις ενέργειες των τεστ σας στην οθόνη και δημιουργώντας αυτόματα scripts τεστ WebdriverIO. Δείτε το [Καταγραφή τεστ με το Chrome DevTools Recorder](/docs/record) για περισσότερες πληροφορίες.

## Απαιτήσεις συστήματος {#system-requirements}

Θα χρειαστείτε εγκατεστημένο το [Node.js](http://nodejs.org).

- Εγκαταστήστε τουλάχιστον την v22.23.4, v24.22.1 ή v26.12.1 (ή μια μεταγενέστερη έκδοση αυτών των γραμμών). Αυτές είναι οι πρώτες εκδόσεις με το [ενημερωμένο CA store](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases) για την παραβίαση του ενδιάμεσου CA της eMudhra
- Επίσημα υποστηρίζονται μόνο οι εκδόσεις που είναι ή θα γίνουν εκδόσεις LTS

Αν το Node δεν είναι εγκατεστημένο στο σύστημά σας, προτείνουμε να χρησιμοποιήσετε ένα εργαλείο όπως το [NVM](https://github.com/creationix/nvm) ή το [Volta](https://volta.sh/) για τη διαχείριση πολλαπλών ενεργών εκδόσεων του Node.js. Το NVM είναι μια δημοφιλής επιλογή, ενώ το Volta αποτελεί επίσης μια καλή εναλλακτική.

## Παρακολουθήστε την εισαγωγή {#watch-the-introduction}

<LiteYouTubeEmbed
    id="rA4IFNyW54c"
    title="Getting Started with WebdriverIO"
/>

Περισσότερα βίντεο υπάρχουν στο [επίσημο κανάλι YouTube](https://youtube.com/@webdriverio).

## Επόμενα βήματα {#next-steps}

- Επιλέξτε την πλατφόρμα σας: [Web Browsers](/docs/platforms/web), [Mobile Apps](/docs/platforms/mobile), [Desktop Apps](/docs/platforms/desktop) ή [Extensions & Editors](/docs/platforms/apps-and-extensions)
- Μάθετε πώς να [επιλέγετε στοιχεία](/docs/selectors) και να γράφετε [assertions](/docs/assertion)
- Διαμορφώστε τον test runner στο [`wdio.conf.ts`](/docs/configurationfile)
- Λάβετε βοήθεια στο [Discord](https://discord.webdriver.io)