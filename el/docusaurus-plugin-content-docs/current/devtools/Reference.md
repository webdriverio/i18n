---
id: reference
title: Αναφορά ρυθμίσεων
description: "Αναζητήστε κάθε επιλογή του DevTools για τη λειτουργία live και τη λειτουργία trace στους προσαρμογείς WebdriverIO, Selenium και Nightwatch, μαζί με τις προεπιλεγμένες τιμές."
---

Όλες οι επιλογές του DevTools με μια ματιά, και για τους τρεις προσαρμογείς. Οι κοινές επιλογές έχουν τα ίδια **ονόματα, τύπους και προεπιλογές** σε κάθε προσαρμογέα· όπου η συμπεριφορά ή η διαθεσιμότητα διαφέρει, αυτό σημειώνεται, και οι επιλογές που αφορούν μόνο έναν προσαρμογέα παρατίθενται χωριστά. Ο προσαρμογέας Python δεν δέχεται αντικείμενο επιλογών· δείτε τις καρτέλες Python στη σελίδα [Selenium](/docs/devtools/selenium#configuration-options). Για την πλήρη εξήγηση κάθε επιλογής trace, δείτε την αντίστοιχη ενότητα στη σελίδα [Trace Mode](/docs/devtools/wdio/trace-mode).

Περάστε τις επιλογές με τον τρόπο που τις δέχεται κάθε προσαρμογέας:

- **WebdriverIO** — `services: [['devtools', { … }]]`
- **Selenium** — `DevTools.configure({ … })`
- **Nightwatch** — `globals: nightwatchDevtools({ … })`

## Επιλογές λειτουργίας & λειτουργίας live {#mode--live-mode-options}

| Επιλογή | Τύπος / τιμές | Προεπιλογή | Σημειώσεις |
|---|---|---|---|
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | Το `'live'` ανοίγει τον πίνακα ελέγχου του DevTools UI· το `'trace'` τον παραλείπει και γράφει ένα φορητό αρχείο· το `'telemetry'` γράφει μόνο το manifest των artifacts, για την αποστολή στο OpenTelemetry. Οι λειτουργίες είναι αμοιβαία αποκλειόμενες. |
| `port` | `number` | `3000` (χρησιμοποιείται μια ελεύθερη θύρα αν είναι κατειλημμένη) | Η θύρα στην οποία δεσμεύεται το DevTools UI / backend. Μόνο σε λειτουργία live. |
| `hostname` | `string` | `'localhost'` | Το hostname στο οποίο δεσμεύεται ο διακομιστής. Μόνο σε λειτουργία live. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Συνεχές βίντεο της συνεδρίας (`.webm`). Μόνο σε λειτουργία live — για τη λειτουργία trace χρησιμοποιήστε το `video`. Περιλαμβάνει το `maxBufferFrames` (προεπιλογή `2000`), το όριο καρέ που διατηρούνται στη μνήμη. Δείτε [Screencast](/docs/devtools/wdio/screencast). |
| `devtoolsCapabilities` | `Capabilities` | Chrome 1600×1200 | Capabilities που χρησιμοποιούνται για το άνοιγμα του παραθύρου του DevTools UI. WebdriverIO, μόνο σε λειτουργία live. |
| `warmReruns` | `boolean` | `true` | Εκτελεί τις επανεκτελέσεις του πίνακα ελέγχου σε μια συνεδρία browser που παραμένει ανοιχτή για κάθε αρχείο spec. WebdriverIO, μόνο σε λειτουργία live: Mocha και Jasmine με ένα capability στον τοπικό runner. Δείτε [Interactive Test Rerunning](/docs/devtools/wdio/interactive-test-rerunning). |
| `recordOrder` | `boolean` | `false` | Καταγράφει τη σειρά με την οποία κάθε σελίδα έλαβε τις απαντήσεις `fetch`/XHR, τους timers, τα animation frames και τα συμβάντα εισόδου, καθώς και τη θέση κάθε εντολής του test μέσα σε αυτή (μία επιπλέον κλήση στη σελίδα ανά εντολή), και τη διατηρεί μαζί με ένα διατηρημένο test και στα αρχεία trace. Η αναπαραγωγή δικτύου τότε αναπαράγει με αυτή τη σειρά. Ο προσαρμογέας Python τη δέχεται ως `record_order`. [Καταγραφή της σειράς των συμβάντων της σελίδας](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events) |

## Επιλογές απόκρυψης {#masking-options}

Ισχύουν εξίσου σε λειτουργία live και trace. Δείτε [Απόκρυψη κωδικών πρόσβασης](/docs/devtools/dashboard#password-masking) για το τι καλύπτεται και τι όχι.

| Επιλογή | Τύπος / τιμές | Προεπιλογή | Σημειώσεις |
|---|---|---|---|
| `maskInputs` | `boolean` | `true` | Αντικαθιστά την τιμή των πεδίων κωδικού πρόσβασης με `••••` στην αναπαραγόμενη σελίδα και αφαιρεί ό,τι πληκτρολογήθηκε σε αυτά, καθώς και τις τιμές των κεφαλίδων `Authorization`, `Proxy-Authorization`, `Cookie` και `Set-Cookie`, από τις γραμμές εντολών, το δίκτυο, την κονσόλα και το trace, εξίσου σε λειτουργία live και trace. Το `false` απενεργοποιεί και τα δύο ([δείτε Απόκρυψη κωδικών πρόσβασης](/docs/devtools/dashboard#password-masking) και [Απόκρυψη μυστικών](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Αποκρύπτει επίσης το κείμενο, την τιμή και τα attributes που περιέχουν κείμενο κάθε στοιχείου που ταιριάζει με αυτούς τους CSS selectors, καθώς και οτιδήποτε περιέχεται σε αυτό, στην αναπαραγόμενη σελίδα. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Τιμές που αντικαθίστανται με `••••` σε οτιδήποτε λαμβάνουν ο πίνακας ελέγχου και το trace, επιπλέον των πληκτρολογημένων κωδικών που αποκρύπτει το `maskInputs`: γραμμές εντολών, κονσόλα, δίκτυο, DOM, πηγές. Το `{ env: 'NAME' }` διαβάζει την τιμή από αυτή τη μεταβλητή κατά την εκκίνηση· μια τιμή με λιγότερους από 4 χαρακτήρες αγνοείται με προειδοποίηση ([δείτε Απόκρυψη μυστικών](/docs/devtools/dashboard#secret-redaction)) |

## Επιλογές λειτουργίας trace {#trace-mode-options}

Ισχύουν μόνο όταν `mode: 'trace'`.

| Επιλογή | Τύπος / τιμές | Προεπιλογή | Λεπτομέρειες |
|---|---|---|---|
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Ένα ενιαίο αρχείο έναντι ενός αποσυμπιεσμένου καταλόγου. [Μορφή εξόδου](/docs/devtools/wdio/trace-mode#output-format--traceformat) |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Ένα trace ανά συνεδρία / αρχείο spec / test. Το `'test'` απαιτείται για στιγμιότυπο οθόνης/βίντεο ανά test και για ενσωματωμένη επισύναψη στο Allure. [Λεπτομέρεια trace](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity) |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Ποια traces διατηρούνται. Συνδυάζεται με `traceGranularity: 'test'`. [Διατήρηση](/docs/devtools/wdio/trace-mode#retention--tracepolicy) |
| `filmstrip` | `boolean` | `true` | Πυκνό, συνεχές screencast μέσα στο trace για ομαλή πλοήγηση· το `false` καταγράφει ένα καρέ ανά ενέργεια. Κατά την εξαγωγή αραιώνεται σε καρέ με απόσταση τουλάχιστον 100 ms μεταξύ τους, το πολύ περίπου 600. Χωρίς CDP, ο καταγραφέας λαμβάνει περιοδικά στιγμιότυπα οθόνης, παραλείποντας έναν κύκλο όσο ο driver είναι απασχολημένος. [Πυκνό filmstrip](/docs/devtools/wdio/trace-mode#dense-filmstrip--filmstrip) |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Αποθηκεύει τα stylesheets και τις γραμματοσειρές που χρησιμοποίησαν οι σελίδες, ώστε η αναπαραγωγή να μην τα φορτώνει από τον ιστότοπο· οι εικόνες φορτώνονται πάντα από αυτόν. Όριο 1 MiB ανά πόρο και 8 MiB ανά αρχείο. [Stylesheets και γραμματοσειρές](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources) |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Στιγμιότυπο οθόνης ανά test (απαιτεί `traceGranularity: 'test'`). Επισυνάπτεται ενσωματωμένα στο Allure σε WebdriverIO και Selenium· στο Nightwatch μόνο παράγεται. [Στιγμιότυπο οθόνης & βίντεο ανά test](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `video` | `'off' \| <tracePolicy value>` | `'off'` | Τμήμα βίντεο ανά test (απαιτεί `traceGranularity: 'test'`· η κωδικοποίηση απαιτεί το `ffmpeg` στο `PATH`). Επισυνάπτεται ενσωματωμένα στο Allure σε WebdriverIO και Selenium· στο Nightwatch μόνο παράγεται. [Στιγμιότυπο οθόνης & βίντεο ανά test](/docs/devtools/wdio/trace-mode#per-test-screenshot--video--screenshot--video) |
| `emitArtifactsManifest` | `boolean` | `false` | Γράφει το `devtools-artifacts-<sessionId>.json`. Ενεργοποιείται αυτόματα όταν ανιχνεύεται reporter του Allure (προαιρετικά στο Nightwatch). Η λειτουργία telemetry το γράφει πάντα· στο WebdriverIO, το `otel` το ενεργοποιεί υποχρεωτικά. [Manifest των artifacts](/docs/devtools/wdio/trace-mode#artifacts-manifest--emitartifactsmanifest) |
| `captureAssertions` | `boolean` | `true` | Καταγράφει το `node:assert` (και τους matchers `expect` του framework όπου υποστηρίζεται) ως ενέργειες του trace. [Assertions](/docs/devtools/wdio/trace-mode#assertions--captureassertions) |

## Μόνο για WebdriverIO {#webdriverio-only}

| Επιλογή | Τύπος / τιμές | Προεπιλογή | Σημειώσεις |
|---|---|---|---|
| `otel` | `{ artifactBaseUrl?: string; traceZips?: boolean; pushTimeoutMs?: number }` | - | Λειτουργίες trace και telemetry· αγνοείται με προειδοποίηση σε λειτουργία live. Ενεργοποιεί υποχρεωτικά το manifest των artifacts. Στέλνει τα manifests της εκτέλεσης στο OpenTelemetry στο τέλος της εκτέλεσης, μέσω του προαιρετικού peer `@wdio/opentelemetry`. Το `pushTimeoutMs` (προεπιλογή `30000`) οριοθετεί την αναμονή. [OpenTelemetry](/docs/devtools/opentelemetry) |

## Μόνο για Selenium (JavaScript) {#selenium-only-javascript}

| Επιλογή | Τύπος / τιμές | Προεπιλογή | Σημειώσεις |
|---|---|---|---|
| `openUi` | `boolean` | `true` | Ανοίγει αυτόματα το παράθυρο του πίνακα ελέγχου. Ορίστε `false` για CI. |
| `headless` | `boolean` | `false` | Εκτελεί τον browser του test σε headless λειτουργία (`--headless=old`). Το παράθυρο του πίνακα ελέγχου δεν επηρεάζεται. |
| `rerunCommand` | `string` | αυτόματα | Πρότυπο εντολής για επανεκτέλεση ανά test· το `{{testName}}` αντικαθίσταται. Προκύπτει από το argv του runner όταν παραλείπεται. |

## Μόνο για Nightwatch {#nightwatch-only}

| Επιλογή | Τύπος / τιμές | Προεπιλογή | Σημειώσεις |
|---|---|---|---|
| `bidi` | `boolean` | `false` | Ενεργοποιεί προαιρετικά την καταγραφή μέσω WebDriver BiDi (κονσόλα + εξαιρέσεις JS + δίκτυο). Απαιτεί `webSocketUrl: true` στα capabilities. Σε WebdriverIO και Selenium, το BiDi συνδέεται αυτόματα. Δείτε [Nightwatch → BiDi capture](/docs/devtools/nightwatch#bidi-capture-opt-in). |

## Διαφορές ανά προσαρμογέα {#per-adapter-differences}

Ορισμένες δυνατότητες του trace είναι περιορισμένες σε συγκεκριμένους προσαρμογείς — δείτε τον [πίνακα υποστήριξης μεταξύ frameworks](/docs/devtools/cross-framework) για την πλήρη εικόνα. Οι πιο σημαντικές:

- **Διατήρηση με επίγνωση των επαναλήψεων στο Nightwatch** — μόνο το `retain-on-failure` είναι αξιόπιστο· οι υπόλοιπες τιμές του `tracePolicy` υποβαθμίζονται σε αυτό.
- **BDD `describe/it` στο Nightwatch** — το `traceGranularity: 'test'` συμπτύσσεται σε ένα ενιαίο τμήμα σε επίπεδο συνεδρίας.
- **Επισύναψη στο Allure στο Nightwatch** — τα `screenshot`/`video` ανά test μόνο παράγονται (αρχεία + manifest) και δεν επισυνάπτονται ενσωματωμένα.