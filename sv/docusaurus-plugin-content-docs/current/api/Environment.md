---
id: environment
title: Miljövariabler
---

WebdriverIO sätter följande miljövariabler inom varje arbetare:

## `NODE_ENV` {#node_env}

Satt till `'test'` om den inte redan är satt till något annat.

## `WDIO_LOG_LEVEL` {#wdio_log_level}

Kan sättas till värden `trace`, `debug`, `info`, `warn`, `error`, `silent` för att skriva loggar med motsvarande detaljer. Har prioritet över det skickade `logLevel`-värdet.

## `WDIO_WORKER_ID` {#wdio_worker_id}

Ett unikt id som hjälper till att identifiera arbetarprocessen. Det har formatet `{number}-{number}` där det första numret identifierar kapabiliteten och det andra specifikationsfilen som kapabiliteten kör, t.ex. `0-5` indikerar en arbetare som kör den 6:e specifikationsfilen för den första kapabiliteten.