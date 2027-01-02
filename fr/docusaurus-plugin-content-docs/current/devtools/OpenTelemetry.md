---
id: opentelemetry
title: OpenTelemetry
description: "Envoyez les résultats de tests DevTools vers un backend OpenTelemetry sous forme de spans, avec un lien de relecture vers le zip de trace de chaque tentative, grâce à @wdio/opentelemetry."
---

`@wdio/opentelemetry` envoie les résultats de tests vers un backend OpenTelemetry via OTLP, afin qu'ils se trouvent à côté de vos autres données de télémétrie. Chaque tentative de test devient un span. Avec les zips de trace, chaque action de la tentative finale devient un span enfant. Les zips restent dans votre propre bucket et s'ouvrent dans le [Trace Player](/docs/devtools/trace-player) depuis un lien de relecture présent sur le span.

Le package exporte en OTLP/HTTP standard, il fonctionne donc avec n'importe quel backend OTLP. La stack d'exemple utilise Grafana avec Tempo.

## Installation {#install}

```sh
npm i -D @wdio/opentelemetry
```

`@wdio/opentelemetry` est une dépendance peer optionnelle de `@wdio/devtools-service`, dans la plage `>=1.0.0 <2`. L'option `otel` nécessite `@wdio/devtools-service` 11.5.0 ou une version ultérieure. Sans `@wdio/opentelemetry`, définir `otel` affiche `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry` et l'exécution continue.

## WebdriverIO {#webdriverio}

Définissez l'option de service `otel`. Elle fonctionne en `mode: 'trace'` et en `mode: 'telemetry'`.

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

| Option | Type | Défaut | Remarques |
|---|---|---|---|
| `artifactBaseUrl` | `string` | - | URL de base depuis laquelle les zips de trace sont servis. Voir [Liens de relecture](#replay-links). |
| `traceZips` | `boolean` | `false` | Lit le zip de trace de chaque test et envoie ses actions sous forme de spans enfants. Seuls les zips par test (`traceGranularity: 'test'`) contiennent des actions à lire. |
| `pushTimeoutMs` | `number` | `30000` | Durée pendant laquelle l'exécution attend l'envoi. |

- L'envoi s'exécute dans le launcher `wdio` à la fin de l'exécution. Définissez les variables `OTEL_*` sur le processus qui lance `wdio`, pas dans un worker.
- Définir `otel` force l'activation du manifeste d'artefacts. Avec `emitArtifactsManifest: false`, le service affiche l'avertissement `emitArtifactsManifest: false is ignored because otel is set` et l'écrit quand même.
- Une fois l'envoi terminé, l'exécution affiche une ligne : `[devtools] pushed N test(s) from M manifest(s) across K run(s)`.
- Un envoi en échec ou ayant expiré n'affiche qu'un avertissement. Le code de sortie de l'exécution ne change pas.
- En `mode: 'live'`, l'option est ignorée avec l'avertissement `otel is ignored in live mode; use trace or telemetry`.

### Mode télémétrie {#telemetry-mode}

`mode: 'telemetry'` écrit le manifeste d'artefacts et aucun zip. Vous obtenez un span racine par tentative, sans spans d'action ni `devtools.failed_action`. Utilisez-le lorsque seuls les résultats vous intéressent. `traceZips` n'a alors aucun effet, et le service affiche l'avertissement `telemetry mode writes no zips, so otel.traceZips has no effect`.

## Configurer le collecteur {#configure-the-collector}

Le collecteur se configure avec les variables OpenTelemetry standard, lues depuis `process.env` :

| Variable | Signification |
|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | URL de base. Les spans sont envoyés vers `/v1/traces` sous celle-ci. |
| `OTEL_EXPORTER_OTLP_HEADERS` | En-têtes d'authentification, comme un jeton. Conservez-la dans les secrets de la CI. |
| `OTEL_SERVICE_NAME` | Nom du service. Par défaut `devtools-tests`. |
| `OTEL_RESOURCE_ATTRIBUTES` | Paires `key=value` séparées par des virgules, comme `deployment.environment.name=staging`. |

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
npx wdio run wdio.conf.ts
```

Sous GitHub Actions et GitLab CI, le pipeline et la branche sont ajoutés automatiquement comme attributs de ressource.

`DEVTOOLS_RUN_ID` regroupe une exécution : chaque span d'une exécution porte le même `devtools.run.id`. Définissez-le sur l'ID d'exécution de votre CI pour obtenir une valeur stable. L'extrait ci-dessus ne le renseigne que s'il n'est pas défini.

Si le processus qui démarre l'exécution possède une variable `TRACEPARENT`, comme peut en définir un job CI, chaque tentative rejoint cette trace en tant qu'enfant du span CI, de sorte que tout le job forme une seule trace. Un `TRACEPARENT` invalide est journalisé et ignoré.

## Nightwatch et Selenium {#nightwatch-and-selenium}

Aucun des deux ne dispose d'une option `otel`. Enregistrez un manifeste pendant l'exécution, puis envoyez-le avec la CLI.

1. Définissez le mode. `telemetry` écrit uniquement le manifeste. `trace` écrit les zips et le manifeste.
   - Nightwatch : `globals: nightwatchDevtools({ mode: 'telemetry' })`. En mode trace, définissez `emitArtifactsManifest: true` ; le manifeste y est facultatif. Pour les spans d'action, Cucumber nécessite aussi `traceGranularity: 'test'`. Conservez la granularité par défaut pour les tests `describe`/`it` et les tests de type exports-object ; ces tests n'obtiennent alors que des spans racines. Nightwatch exécute leurs hooks par test une fois par module, donc `'test'` écrit une seule tranche associée au premier test.
   - Selenium : `DevTools.configure({ mode: 'telemetry' })`, depuis `@wdio/selenium-devtools`. En mode trace, définissez `traceGranularity: 'test'` et `emitArtifactsManifest: true`, sauf si un runtime Allure active le manifeste.
2. Envoyez après l'exécution. Laissez le glob sans guillemets pour que le shell le développe :

```sh
npx --package=@wdio/opentelemetry wdio-otel push test-results/devtools-artifacts-*.json \
  --artifact-base-url https://bucket.example/traces/run-1 \
  --run-id run-1 \
  --trace-zips
```

Le glob récupère aussi les manifestes laissés dans `test-results/` par des exécutions précédentes, et `--run-id` les réétiquette comme appartenant à cette exécution. Videz `test-results/` avant l'exécution.

| Option | Signification |
|---|---|
| `--artifact-base-url <url>` | URL de base depuis laquelle les zips sont servis. Voir [Liens de relecture](#replay-links). |
| `--run-id <id>` | Identité d'exécution pour chaque span. Par défaut : le `runId` de chaque manifeste, sinon son `sessionId`, avec un avertissement. |
| `--trace-zips` | Lit le zip de la tentative finale de chaque test et envoie ses actions sous forme de spans enfants. |
| `--console-messages` | Envoie les avertissements et erreurs de la console sous forme d'événements de span. Nécessite `--trace-zips`. |
| `--ignore-parent-sampling` | Envoie quand même les manifestes enregistrés sous un `TRACEPARENT` non échantillonné. |
| `--dry-run` | Affiche les spans sur stdout au lieu de les exporter. Ne nécessite aucun collecteur. |

Un manifeste illisible ou invalide interrompt tout l'envoi avant que quoi que ce soit ne soit exporté, et la CLI se termine avec un code non nul.

## Liens de relecture {#replay-links}

Téléversez `test-results/` dans le bucket en conservant sa structure de dossiers. Le `devtools.artifact.url` d'un zip correspond à l'URL de base à laquelle est ajouté le chemin du zip, relatif au dossier du manifeste. Une query sur la base, comme un jeton SAS valable pour tout le conteneur, est conservée sur chaque lien. Seule la tentative finale reçoit `devtools.artifact.url`.

L'envoi lit les zips depuis le disque, il n'attend donc pas le téléversement. La relecture ouvre le zip dans le player hébergé : `https://trace.webdriver.io/?trace=<zip URL>`. Le player n'ouvre que les zips `https:`, et le bucket doit autoriser les `GET` anonymes ainsi que le CORS depuis l'origine du player. Pour un bucket `http` local, téléchargez le zip et déposez-le dans le [Trace Player](/docs/devtools/trace-player).

:::warning
La query de l'URL de base est exportée dans chaque attribut `devtools.artifact.url`. Utilisez un jeton limité au conteneur, jamais une URL pré-signée par objet, qui ne peut pas servir de base. L'envoi n'ajoute aucun masquage propre : le texte des spans n'est masqué que là où `maskInputs` et `secrets` l'ont déjà couvert dans le manifeste et les zips. Sont exportés : les messages des tests et actions en échec, le titre et le sélecteur de chaque action (avec `traceZips` / `--trace-zips`), les chemins des requêtes en échec et le texte de la console (avec `--console-messages`). Toute personne pouvant accéder au bucket peut télécharger ses zips sans identifiants. Les zips contiennent ce que l'exécution a saisi et affiché, et `maskInputs` et `secrets` ne masquent que ce qu'ils couvrent ([Masquage des secrets](/docs/devtools/dashboard#secret-redaction)).
:::

## Essayer en local {#try-it-locally}

L'[exemple o11y](https://github.com/webdriverio/devtools/tree/main/examples/o11y) du dépôt devtools exécute toute la stack. Depuis son dossier :

```sh
docker compose up -d
```

Utilisez `127.0.0.1`, pas `localhost`. Les ports sont :

- Grafana : `127.0.0.1:3001`
- OTLP : `127.0.0.1:4317` (gRPC), `127.0.0.1:4318` (HTTP)
- API S3 du bucket : `127.0.0.1:9000` (`devtools` / `devtools-secret`, usage local uniquement)

Ouvrez le tableau de bord « WebdriverIO DevTools - Test Results ». Ses panneaux sont Results by status, Test executions, Failures, Flaky (relances en cours de processus uniquement), Executions by status, p95 test duration, Top failing actions, Failing test traces (Tempo) et Test results. La colonne Replay ouvre les zips à l'adresse de la variable `player_base`, qui vaut par défaut `https://trace.webdriver.io`. Le panneau Flaky compte tous les tests ayant réussi après une relance, y compris les réexécutions `specFileRetries`, bien que son titre et sa description indiquent uniquement les relances en cours de processus. Réglez la plage temporelle du tableau de bord sur la période d'exécution des tests ; elle correspond par défaut aux 6 dernières heures.

## Dépannage {#troubleshooting}

- `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry` : installez le package. Voir [Installation](#install).
- `OpenTelemetry push timed out after <ms> ms; it may be partial or incomplete` : augmentez `pushTimeoutMs`, ou vérifiez le collecteur. Relancer l'envoi renvoie l'ensemble complet.
- `[devtools] OpenTelemetry push failed: ...` : l'envoi via l'option `otel` a levé une erreur. Corrigez la cause et relancez l'exécution des tests.
- `wdio-otel: export failed: ...` : la CLI n'a pas pu exporter les spans, le collecteur n'a donc pas accepté un lot. Corrigez le collecteur et relancez l'envoi.
- `Could not open the trace URL: Only https URLs can be opened` : le zip se trouve sur un bucket `http`. Utilisez un bucket `https`, ou téléchargez le zip en local.

## Référence {#reference}

La table des attributs se trouve dans le [README du package](https://github.com/webdriverio/devtools/tree/main/packages/otel#stable-attributes). Ces clés sont les plus utiles pour interroger les exécutions :

- `devtools.run.id` : l'exécution. Une valeur par exécution.
- `test.case.result.status` : `pass`, `fail`, `skipped`, ou l'état de la tentative.
- `devtools.failed_action` : clé de la première action en échec dans la tentative finale. Nécessite `--trace-zips`.
- `devtools.artifact.url` : lien vers le zip de relecture. Tentative finale uniquement.

Un test relancé possède un span racine par tentative. Filtrez sur `devtools.test.final_attempt=true` pour ne le compter qu'une fois.

Pour le contenu des traces, voir [Mode Trace](/docs/devtools/wdio/trace-mode). Pour toutes les options, voir [Référence](/docs/devtools/reference).