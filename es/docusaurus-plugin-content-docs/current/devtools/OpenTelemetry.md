---
id: opentelemetry
title: OpenTelemetry
description: "Envía los resultados de las pruebas de DevTools a un backend de OpenTelemetry como spans, con un enlace de reproducción al zip de traza de cada intento, usando @wdio/opentelemetry."
---

`@wdio/opentelemetry` envía los resultados de las pruebas a un backend de OpenTelemetry mediante OTLP, para que se ubiquen junto al resto de tu telemetría. Cada intento de prueba se convierte en un span. Con los zips de traza, cada acción del intento final se convierte en un span hijo. Los zips permanecen en tu propio bucket y se abren en el [Trace Player](/docs/devtools/trace-player) desde un enlace de reproducción en el span.

El paquete exporta OTLP/HTTP estándar, por lo que funciona con cualquier backend OTLP. El stack de ejemplo usa Grafana con Tempo.

## Instalación {#install}

```sh
npm i -D @wdio/opentelemetry
```

`@wdio/opentelemetry` es un peer opcional de `@wdio/devtools-service`, con rango `>=1.0.0 <2`. La opción `otel` requiere `@wdio/devtools-service` 11.5.0 o posterior. Sin `@wdio/opentelemetry`, configurar `otel` registra `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry` y la ejecución continúa.

## WebdriverIO {#webdriverio}

Configura la opción de servicio `otel`. Funciona en `mode: 'trace'` y `mode: 'telemetry'`.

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

| Opción | Tipo | Valor por defecto | Notas |
|---|---|---|---|
| `artifactBaseUrl` | `string` | - | URL base desde la que se sirven los zips de traza. Consulta [Enlaces de reproducción](#replay-links). |
| `traceZips` | `boolean` | `false` | Lee el zip de traza de cada prueba y envía sus acciones como spans hijos. Solo los zips por prueba (`traceGranularity: 'test'`) tienen acciones que leer. |
| `pushTimeoutMs` | `number` | `30000` | Cuánto tiempo espera la ejecución al envío. |

- El envío se ejecuta en el launcher de `wdio` al final de la ejecución. Configura las variables `OTEL_*` en el proceso que ejecuta `wdio`, no en un worker.
- Configurar `otel` fuerza la activación del manifiesto de artefactos. Con `emitArtifactsManifest: false`, el servicio advierte `emitArtifactsManifest: false is ignored because otel is set` y lo escribe de todos modos.
- Cuando el envío termina, la ejecución imprime una línea: `[devtools] pushed N test(s) from M manifest(s) across K run(s)`.
- Un envío fallido o que excede el tiempo de espera solo registra una advertencia. El código de salida de la ejecución no cambia.
- En `mode: 'live'` la opción se ignora con la advertencia `otel is ignored in live mode; use trace or telemetry`.

### Modo telemetry {#telemetry-mode}

`mode: 'telemetry'` escribe el manifiesto de artefactos y ningún zip. Obtienes un span raíz por intento, sin spans de acciones y sin `devtools.failed_action`. Úsalo cuando solo necesites los resultados. `traceZips` no tiene efecto allí, y el servicio advierte `telemetry mode writes no zips, so otel.traceZips has no effect`.

## Configurar el collector {#configure-the-collector}

El collector se configura con las variables estándar de OpenTelemetry, leídas desde `process.env`:

| Variable | Significado |
|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | URL base. Los spans se envían a `/v1/traces` bajo ella. |
| `OTEL_EXPORTER_OTLP_HEADERS` | Encabezados de autenticación, como un token. Guárdalo en los secretos de CI. |
| `OTEL_SERVICE_NAME` | Nombre del servicio. Por defecto `devtools-tests`. |
| `OTEL_RESOURCE_ATTRIBUTES` | Pares `key=value` separados por comas, como `deployment.environment.name=staging`. |

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
npx wdio run wdio.conf.ts
```

En GitHub Actions y GitLab CI, el pipeline y la rama se añaden automáticamente como atributos de recurso.

`DEVTOOLS_RUN_ID` agrupa una ejecución: cada span de una ejecución lleva el mismo `devtools.run.id`. Configúralo con el ID de ejecución de tu CI para obtener un valor estable. El fragmento anterior lo rellena solo cuando no está definido.

Si el proceso que inicia la ejecución tiene una variable `TRACEPARENT`, como puede configurar un job de CI, cada intento se une a esa traza como hijo del span de CI, de modo que todo el job es una sola traza. Un `TRACEPARENT` inválido se registra y se ignora.

## Nightwatch y Selenium {#nightwatch-and-selenium}

Ninguno tiene una opción `otel`. Graba un manifiesto durante la ejecución y luego envíalo con la CLI.

1. Configura el modo. `telemetry` escribe solo el manifiesto. `trace` escribe los zips y el manifiesto.
   - Nightwatch: `globals: nightwatchDevtools({ mode: 'telemetry' })`. En modo trace, configura `emitArtifactsManifest: true`; allí el manifiesto es opcional. Para obtener spans de acciones, Cucumber también necesita `traceGranularity: 'test'`. Mantén las pruebas `describe`/`it` y las de objeto exports con la granularidad por defecto; esas pruebas obtienen entonces solo spans raíz. Nightwatch ejecuta sus hooks por prueba una vez por módulo, por lo que `'test'` escribe un único fragmento asociado a la primera prueba.
   - Selenium: `DevTools.configure({ mode: 'telemetry' })`, desde `@wdio/selenium-devtools`. En modo trace, configura `traceGranularity: 'test'` y `emitArtifactsManifest: true`, a menos que un runtime de Allure habilite el manifiesto.
2. Envía después de la ejecución. Deja el glob sin comillas para que el shell lo expanda:

```sh
npx --package=@wdio/opentelemetry wdio-otel push test-results/devtools-artifacts-*.json \
  --artifact-base-url https://bucket.example/traces/run-1 \
  --run-id run-1 \
  --trace-zips
```

El glob también recoge los manifiestos que ejecuciones anteriores dejaron en `test-results/`, y `--run-id` los reetiqueta como de esta ejecución. Vacía `test-results/` antes de la ejecución.

| Flag | Significado |
|---|---|
| `--artifact-base-url <url>` | URL base desde la que se sirven los zips. Consulta [Enlaces de reproducción](#replay-links). |
| `--run-id <id>` | Identidad de ejecución para cada span. Por defecto: el `runId` de cada manifiesto o, en su defecto, su `sessionId`, con una advertencia. |
| `--trace-zips` | Lee el zip del intento final de cada prueba y envía sus acciones como spans hijos. |
| `--console-messages` | Envía las advertencias y errores de consola como eventos de span. Requiere `--trace-zips`. |
| `--ignore-parent-sampling` | Envía de todos modos los manifiestos grabados bajo un `TRACEPARENT` no muestreado. |
| `--dry-run` | Imprime los spans en stdout en lugar de exportarlos. No necesita collector. |

Un manifiesto ilegible o inválido detiene todo el envío antes de exportar nada, y la CLI termina con un código distinto de cero.

## Enlaces de reproducción {#replay-links}

Sube `test-results/` al bucket manteniendo intacta su estructura de carpetas. El `devtools.artifact.url` de un zip es la URL base con la ruta del zip, relativa a la carpeta del manifiesto, añadida al final. Una query en la base, como un token SAS para todo el contenedor, se mantiene en cada enlace. Solo el intento final obtiene `devtools.artifact.url`.

El envío lee los zips desde el disco, así que no espera a la subida. La reproducción abre el zip en el reproductor alojado: `https://trace.webdriver.io/?trace=<zip URL>`. El reproductor solo abre zips `https:`, y el bucket debe permitir `GET` anónimo y CORS desde el origen del reproductor. Para un bucket `http` local, descarga el zip y suéltalo en el [Trace Player](/docs/devtools/trace-player).

:::warning
La query de la URL base se exporta en cada atributo `devtools.artifact.url`. Usa un token con alcance de contenedor, nunca una URL prefirmada por objeto, que no puede servir como base. El envío no añade ninguna redacción propia: el texto de los spans solo se redacta donde `maskInputs` y `secrets` ya lo cubrieron en el manifiesto y los zips. Se exportan: los mensajes de pruebas y acciones fallidas, el título y el selector de cada acción (con `traceZips` / `--trace-zips`), las rutas de las peticiones fallidas y el texto de consola (con `--console-messages`). Cualquiera que pueda acceder al bucket puede descargar sus zips sin credenciales. Los zips contienen lo que la ejecución escribió y mostró, y `maskInputs` y `secrets` solo redactan lo que cubren ([Redacción de secretos](/docs/devtools/dashboard#secret-redaction)).
:::

## Pruébalo localmente {#try-it-locally}

El [ejemplo o11y](https://github.com/webdriverio/devtools/tree/main/examples/o11y) del repositorio de devtools ejecuta todo el stack. Desde su carpeta:

```sh
docker compose up -d
```

Usa `127.0.0.1`, no `localhost`. Los puertos son:

- Grafana: `127.0.0.1:3001`
- OTLP: `127.0.0.1:4317` (gRPC), `127.0.0.1:4318` (HTTP)
- API S3 del bucket: `127.0.0.1:9000` (`devtools` / `devtools-secret`, solo para uso local)

Abre el dashboard "WebdriverIO DevTools - Test Results". Sus paneles son Results by status, Test executions, Failures, Flaky (solo reintentos dentro del proceso), Executions by status, p95 test duration, Top failing actions, Failing test traces (Tempo) y Test results. La columna Replay abre los zips en la variable `player_base`, que por defecto es `https://trace.webdriver.io`. El panel Flaky cuenta cada prueba que pasó tras un reintento, incluidas las re-ejecuciones de `specFileRetries`, aunque su título y descripción digan que solo dentro del proceso. Ajusta el rango de tiempo del dashboard al momento en que se ejecutaron las pruebas; por defecto son las últimas 6 horas.

## Solución de problemas {#troubleshooting}

- `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`: instala el paquete. Consulta [Instalación](#install).
- `OpenTelemetry push timed out after <ms> ms; it may be partial or incomplete`: aumenta `pushTimeoutMs` o revisa el collector. Volver a ejecutar el envío manda de nuevo el conjunto completo.
- `[devtools] OpenTelemetry push failed: ...`: el envío con la opción `otel` lanzó un error. Corrige la causa y vuelve a ejecutar las pruebas.
- `wdio-otel: export failed: ...`: la CLI no pudo exportar los spans, por lo que el collector no aceptó un lote. Corrige el collector y vuelve a ejecutar el envío.
- `Could not open the trace URL: Only https URLs can be opened`: el zip está en un bucket `http`. Usa un bucket `https` o descarga el zip localmente.

## Referencia {#reference}

La tabla de atributos está en el [README del paquete](https://github.com/webdriverio/devtools/tree/main/packages/otel#stable-attributes). Estas claves son las más útiles cuando consultas ejecuciones:

- `devtools.run.id`: la ejecución. Un valor por ejecución.
- `test.case.result.status`: `pass`, `fail`, `skipped` o el estado del intento.
- `devtools.failed_action`: clave de la primera acción fallida en el intento final. Requiere `--trace-zips`.
- `devtools.artifact.url`: enlace al zip de reproducción. Solo en el intento final.

Una prueba reintentada tiene un span raíz por intento. Filtra por `devtools.test.final_attempt=true` para contarla una sola vez.

Para el contenido de las trazas, consulta [Trace Mode](/docs/devtools/wdio/trace-mode). Para todas las opciones, consulta [Referencia](/docs/devtools/reference).