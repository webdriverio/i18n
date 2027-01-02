---
id: opentelemetry
title: OpenTelemetry
description: "Αποστολή των αποτελεσμάτων δοκιμών του DevTools σε ένα backend OpenTelemetry ως spans, με σύνδεσμο αναπαραγωγής προς το trace zip κάθε προσπάθειας, χρησιμοποιώντας το @wdio/opentelemetry."
---

Το `@wdio/opentelemetry` αποστέλλει τα αποτελέσματα των δοκιμών σε ένα backend OpenTelemetry μέσω OTLP, ώστε να βρίσκονται δίπλα στην υπόλοιπη τηλεμετρία σας. Κάθε προσπάθεια δοκιμής γίνεται ένα span. Με τα trace zips, κάθε ενέργεια της τελικής προσπάθειας γίνεται ένα θυγατρικό span. Τα zips παραμένουν στο δικό σας bucket και ανοίγουν στο [Trace Player](/docs/devtools/trace-player) από έναν σύνδεσμο αναπαραγωγής στο span.

Το πακέτο εξάγει τυπικό OTLP/HTTP, οπότε λειτουργεί με οποιοδήποτε backend OTLP. Η στοίβα του παραδείγματος χρησιμοποιεί Grafana με Tempo.

## Εγκατάσταση {#install}

```sh
npm i -D @wdio/opentelemetry
```

Το `@wdio/opentelemetry` είναι προαιρετικό peer του `@wdio/devtools-service`, με εύρος `>=1.0.0 <2`. Η επιλογή `otel` απαιτεί `@wdio/devtools-service` 11.5.0 ή νεότερο. Χωρίς το `@wdio/opentelemetry`, ο ορισμός του `otel` καταγράφει `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry` και η εκτέλεση συνεχίζεται.

## WebdriverIO {#webdriverio}

Ορίστε την επιλογή υπηρεσίας `otel`. Λειτουργεί σε `mode: 'trace'` και `mode: 'telemetry'`.

```ts title="wdio.conf.ts"
process.env.DEVTOOLS_RUN_ID ??= `local-${Date.now()}`

export const config = {
    // ... your existing config ...
    services: [['devtools', {
        mode: 'trace',
        traceGranularity: 'test',
        otel: {
            artifactBaseUrl: `https://bucket.example/traces/${process.env.DEVTOOLS_RUN_ID}`,
            traceZips: true
        }
    }]]
}
```

| Επιλογή | Τύπος | Προεπιλογή | Σημειώσεις |
|---|---|---|---|
| `artifactBaseUrl` | `string` | - | Βασικό URL από το οποίο σερβίρονται τα trace zips. Δείτε [Σύνδεσμοι αναπαραγωγής](#replay-links). |
| `traceZips` | `boolean` | `false` | Ανάγνωση του trace zip κάθε δοκιμής και αποστολή των ενεργειών του ως θυγατρικά spans. Μόνο τα zips ανά δοκιμή (`traceGranularity: 'test'`) έχουν ενέργειες προς ανάγνωση. |
| `pushTimeoutMs` | `number` | `30000` | Πόσο χρόνο περιμένει η εκτέλεση για την αποστολή. |

- Η αποστολή εκτελείται στον launcher του `wdio` στο τέλος της εκτέλεσης. Ορίστε τις μεταβλητές `OTEL_*` στη διεργασία που εκτελεί το `wdio`, όχι σε έναν worker.
- Ο ορισμός του `otel` ενεργοποιεί υποχρεωτικά το manifest των artifacts. Με `emitArtifactsManifest: false`, η υπηρεσία εμφανίζει την προειδοποίηση `emitArtifactsManifest: false is ignored because otel is set` και το γράφει ούτως ή άλλως.
- Όταν ολοκληρωθεί η αποστολή, η εκτέλεση εκτυπώνει μία γραμμή: `[devtools] pushed N test(s) from M manifest(s) across K run(s)`.
- Μια αποτυχημένη αποστολή ή αποστολή που έληξε λόγω χρονικού ορίου καταγράφει μόνο μια προειδοποίηση. Ο κωδικός εξόδου της εκτέλεσης δεν αλλάζει.
- Σε `mode: 'live'` η επιλογή αγνοείται με την προειδοποίηση `otel is ignored in live mode; use trace or telemetry`.

### Λειτουργία telemetry {#telemetry-mode}

Το `mode: 'telemetry'` γράφει το manifest των artifacts και κανένα zip. Λαμβάνετε ένα root span ανά προσπάθεια, χωρίς spans ενεργειών και χωρίς `devtools.failed_action`. Χρησιμοποιήστε το όταν χρειάζεστε μόνο τα αποτελέσματα. Το `traceZips` δεν έχει καμία επίδραση εκεί, και η υπηρεσία εμφανίζει την προειδοποίηση `telemetry mode writes no zips, so otel.traceZips has no effect`.

## Διαμόρφωση του collector {#configure-the-collector}

Ο collector ορίζεται με τις τυπικές μεταβλητές του OpenTelemetry, οι οποίες διαβάζονται από το `process.env`:

| Μεταβλητή | Σημασία |
|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | Βασικό URL. Τα spans αποστέλλονται στο `/v1/traces` κάτω από αυτό. |
| `OTEL_EXPORTER_OTLP_HEADERS` | Κεφαλίδες ταυτοποίησης, όπως ένα token. Διατηρήστε το στα secrets του CI. |
| `OTEL_SERVICE_NAME` | Όνομα υπηρεσίας. Προεπιλογή `devtools-tests`. |
| `OTEL_RESOURCE_ATTRIBUTES` | Ζεύγη `key=value` χωρισμένα με κόμμα, όπως `deployment.environment.name=staging`. |

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
npx wdio run wdio.conf.ts
```

Στα GitHub Actions και GitLab CI, το pipeline και το branch προστίθενται αυτόματα ως resource attributes.

Το `DEVTOOLS_RUN_ID` ομαδοποιεί μια εκτέλεση: κάθε span μιας εκτέλεσης φέρει το ίδιο `devtools.run.id`. Ορίστε το στο ID εκτέλεσης του CI σας για μια σταθερή τιμή. Το παραπάνω απόσπασμα το συμπληρώνει μόνο όταν δεν έχει οριστεί.

Αν η διεργασία που ξεκινά την εκτέλεση έχει μια μεταβλητή `TRACEPARENT`, όπως μπορεί να ορίσει μια εργασία CI, κάθε προσπάθεια εντάσσεται σε αυτό το trace ως θυγατρικό του span του CI, ώστε ολόκληρη η εργασία να είναι ένα trace. Ένα μη έγκυρο `TRACEPARENT` καταγράφεται και αγνοείται.

## Nightwatch και Selenium {#nightwatch-and-selenium}

Κανένα από τα δύο δεν έχει επιλογή `otel`. Καταγράψτε ένα manifest κατά την εκτέλεση και, στη συνέχεια, αποστείλτε το με το CLI.

1. Ορίστε τη λειτουργία. Το `telemetry` γράφει μόνο το manifest. Το `trace` γράφει zips και το manifest.
   - Nightwatch: `globals: nightwatchDevtools({ mode: 'telemetry' })`. Σε λειτουργία trace, ορίστε `emitArtifactsManifest: true`· εκεί το manifest ενεργοποιείται προαιρετικά. Για spans ενεργειών, το Cucumber χρειάζεται επίσης `traceGranularity: 'test'`. Διατηρήστε τις δοκιμές `describe`/`it` και τις δοκιμές exports-object στην προεπιλεγμένη granularity· αυτές οι δοκιμές λαμβάνουν τότε μόνο root spans. Το Nightwatch εκτελεί τα hooks ανά δοκιμή μία φορά ανά module, οπότε το `'test'` γράφει ένα τμήμα αντιστοιχισμένο στην πρώτη δοκιμή.
   - Selenium: `DevTools.configure({ mode: 'telemetry' })`, από το `@wdio/selenium-devtools`. Σε λειτουργία trace, ορίστε `traceGranularity: 'test'` και `emitArtifactsManifest: true`, εκτός αν ένα runtime του Allure ενεργοποιεί το manifest.
2. Κάντε την αποστολή μετά την εκτέλεση. Αφήστε το glob χωρίς εισαγωγικά, ώστε να το αναπτύξει το shell:

```sh
npx --package=@wdio/opentelemetry wdio-otel push test-results/devtools-artifacts-*.json \
  --artifact-base-url https://bucket.example/traces/run-1 \
  --run-id run-1 \
  --trace-zips
```

Το glob επιλέγει επίσης manifests που άφησαν προηγούμενες εκτελέσεις στο `test-results/`, και το `--run-id` τα επισημαίνει εκ νέου ως αυτή την εκτέλεση. Καθαρίστε το `test-results/` πριν από την εκτέλεση.

| Σημαία | Σημασία |
|---|---|
| `--artifact-base-url <url>` | Βασικό URL από το οποίο σερβίρονται τα zips. Δείτε [Σύνδεσμοι αναπαραγωγής](#replay-links). |
| `--run-id <id>` | Ταυτότητα εκτέλεσης για κάθε span. Προεπιλογή: το `runId` κάθε manifest, διαφορετικά το `sessionId` του, με προειδοποίηση. |
| `--trace-zips` | Ανάγνωση του zip της τελικής προσπάθειας κάθε δοκιμής και αποστολή των ενεργειών του ως θυγατρικά spans. |
| `--console-messages` | Αποστολή προειδοποιήσεων και σφαλμάτων της κονσόλας ως span events. Απαιτεί `--trace-zips`. |
| `--ignore-parent-sampling` | Αποστολή manifests που καταγράφηκαν υπό ένα μη δειγματοληπτημένο `TRACEPARENT` παρ' όλα αυτά. |
| `--dry-run` | Εκτύπωση των spans στο stdout αντί για εξαγωγή. Δεν απαιτεί collector. |

Ένα μη αναγνώσιμο ή μη έγκυρο manifest σταματά ολόκληρη την αποστολή πριν εξαχθεί οτιδήποτε, και το CLI τερματίζει με μη μηδενικό κωδικό.

## Σύνδεσμοι αναπαραγωγής {#replay-links}

Ανεβάστε το `test-results/` στο bucket διατηρώντας ανέπαφη τη δομή των φακέλων του. Το `devtools.artifact.url` ενός zip είναι το βασικό URL με προσαρτημένη τη διαδρομή του zip, σχετική με τον φάκελο του manifest. Ένα query στη βάση, όπως ένα SAS token για ολόκληρο το container, παραμένει σε κάθε σύνδεσμο. Μόνο η τελική προσπάθεια λαμβάνει `devtools.artifact.url`.

Η αποστολή διαβάζει τα zips από τον δίσκο, οπότε δεν περιμένει το ανέβασμα. Η αναπαραγωγή ανοίγει το zip στον φιλοξενούμενο player: `https://trace.webdriver.io/?trace=<zip URL>`. Ο player ανοίγει μόνο zips `https:`, και το bucket πρέπει να επιτρέπει ανώνυμο `GET` και CORS από το origin του player. Για ένα τοπικό bucket `http`, κατεβάστε το zip και σύρετέ το στο [Trace Player](/docs/devtools/trace-player).

:::warning
Το query του βασικού URL εξάγεται σε κάθε attribute `devtools.artifact.url`. Χρησιμοποιήστε ένα token με εμβέλεια container, ποτέ ένα pre-signed URL ανά αντικείμενο, το οποίο δεν μπορεί να αποτελέσει βάση. Η αποστολή δεν προσθέτει δική της απόκρυψη: το κείμενο των spans αποκρύπτεται μόνο όπου τα `maskInputs` και `secrets` το είχαν ήδη καλύψει στο manifest και στα zips. Εξάγονται τα εξής: μηνύματα αποτυχημένων δοκιμών και αποτυχημένων ενεργειών, ο τίτλος και ο selector κάθε ενέργειας (με `traceZips` / `--trace-zips`), οι διαδρομές αποτυχημένων αιτημάτων και το κείμενο της κονσόλας (με `--console-messages`). Οποιοσδήποτε έχει πρόσβαση στο bucket μπορεί να κατεβάσει τα zips του χωρίς διαπιστευτήρια. Τα zips περιέχουν ό,τι πληκτρολόγησε και εμφάνισε η εκτέλεση, και τα `maskInputs` και `secrets` αποκρύπτουν μόνο ό,τι καλύπτουν ([Απόκρυψη μυστικών](/docs/devtools/dashboard#secret-redaction)).
:::

## Δοκιμάστε το τοπικά {#try-it-locally}

Το [παράδειγμα o11y](https://github.com/webdriverio/devtools/tree/main/examples/o11y) στο αποθετήριο devtools εκτελεί ολόκληρη τη στοίβα. Από τον φάκελό του:

```sh
docker compose up -d
```

Χρησιμοποιήστε `127.0.0.1`, όχι `localhost`. Οι θύρες είναι:

- Grafana: `127.0.0.1:3001`
- OTLP: `127.0.0.1:4317` (gRPC), `127.0.0.1:4318` (HTTP)
- Bucket S3 API: `127.0.0.1:9000` (`devtools` / `devtools-secret`, μόνο για τοπική χρήση)

Ανοίξτε το dashboard "WebdriverIO DevTools - Test Results". Τα panels του είναι τα Results by status, Test executions, Failures, Flaky (μόνο επαναλήψεις εντός διεργασίας), Executions by status, p95 test duration, Top failing actions, Failing test traces (Tempo) και Test results. Η στήλη Replay ανοίγει τα zips στη μεταβλητή `player_base`, η οποία έχει προεπιλογή `https://trace.webdriver.io`. Το panel Flaky μετρά κάθε δοκιμή που πέρασε μετά από επανάληψη, συμπεριλαμβανομένων των επανεκτελέσεων `specFileRetries`, παρά το ότι ο τίτλος και η περιγραφή του αναφέρουν μόνο εντός διεργασίας. Ορίστε το χρονικό εύρος του dashboard στο διάστημα που εκτελέστηκαν οι δοκιμές· η προεπιλογή είναι οι τελευταίες 6 ώρες.

## Αντιμετώπιση προβλημάτων {#troubleshooting}

- `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`: εγκαταστήστε το πακέτο. Δείτε [Εγκατάσταση](#install).
- `OpenTelemetry push timed out after <ms> ms; it may be partial or incomplete`: αυξήστε το `pushTimeoutMs` ή ελέγξτε τον collector. Η επανεκτέλεση της αποστολής στέλνει ξανά ολόκληρο το σύνολο.
- `[devtools] OpenTelemetry push failed: ...`: η αποστολή με την επιλογή `otel` προκάλεσε σφάλμα. Διορθώστε την αιτία και επανεκτελέστε τις δοκιμές.
- `wdio-otel: export failed: ...`: το CLI δεν μπόρεσε να εξαγάγει spans, οπότε ο collector δεν αποδέχθηκε μια παρτίδα. Διορθώστε τον collector και επανεκτελέστε την αποστολή.
- `Could not open the trace URL: Only https URLs can be opened`: το zip βρίσκεται σε bucket `http`. Χρησιμοποιήστε ένα bucket `https` ή κατεβάστε το zip τοπικά.

## Αναφορά {#reference}

Ο πίνακας των attributes βρίσκεται στο [README του πακέτου](https://github.com/webdriverio/devtools/tree/main/packages/otel#stable-attributes). Αυτά τα κλειδιά είναι τα πιο χρήσιμα όταν κάνετε ερωτήματα σε εκτελέσεις:

- `devtools.run.id`: η εκτέλεση. Μία τιμή ανά εκτέλεση.
- `test.case.result.status`: `pass`, `fail`, `skipped` ή η κατάσταση της προσπάθειας.
- `devtools.failed_action`: κλειδί της πρώτης αποτυχημένης ενέργειας στην τελική προσπάθεια. Απαιτεί `--trace-zips`.
- `devtools.artifact.url`: σύνδεσμος προς το zip αναπαραγωγής. Μόνο για την τελική προσπάθεια.

Μια δοκιμή που επαναλήφθηκε έχει ένα root span ανά προσπάθεια. Φιλτράρετε με `devtools.test.final_attempt=true` για να τη μετρήσετε μία φορά.

Για τα περιεχόμενα του trace, δείτε [Λειτουργία Trace](/docs/devtools/wdio/trace-mode). Για κάθε επιλογή, δείτε [Αναφορά](/docs/devtools/reference).