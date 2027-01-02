---
id: opentelemetry
title: OpenTelemetry
description: "Envie os resultados de testes do DevTools para um backend OpenTelemetry como spans, com um link de replay para o zip de trace de cada tentativa, usando @wdio/opentelemetry."
---

O `@wdio/opentelemetry` envia os resultados de testes para um backend OpenTelemetry via OTLP, para que fiquem junto com o restante da sua telemetria. Cada tentativa de teste se torna um span. Com os zips de trace, cada ação da tentativa final se torna um span filho. Os zips permanecem no seu próprio bucket e abrem no [Trace Player](/docs/devtools/trace-player) a partir de um link de replay no span.

O pacote exporta OTLP/HTTP padrão, então funciona com qualquer backend OTLP. A stack de exemplo usa Grafana com Tempo.

## Instalação {#install}

```sh
npm i -D @wdio/opentelemetry
```

O `@wdio/opentelemetry` é um peer opcional do `@wdio/devtools-service`, no intervalo `>=1.0.0 <2`. A opção `otel` requer o `@wdio/devtools-service` 11.5.0 ou posterior. Sem o `@wdio/opentelemetry`, definir `otel` registra `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry` e a execução continua.

## WebdriverIO {#webdriverio}

Defina a opção de serviço `otel`. Ela funciona em `mode: 'trace'` e `mode: 'telemetry'`.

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

| Opção | Tipo | Padrão | Observações |
|---|---|---|---|
| `artifactBaseUrl` | `string` | - | URL base a partir da qual os zips de trace são servidos. Veja [Links de replay](#replay-links). |
| `traceZips` | `boolean` | `false` | Lê o zip de trace de cada teste e envia suas ações como spans filhos. Apenas zips por teste (`traceGranularity: 'test'`) têm ações para ler. |
| `pushTimeoutMs` | `number` | `30000` | Quanto tempo a execução aguarda pelo envio. |

- O envio é executado no launcher do `wdio` ao final da execução. Defina as variáveis `OTEL_*` no processo que executa o `wdio`, não em um worker.
- Definir `otel` força a ativação do manifesto de artefatos. Com `emitArtifactsManifest: false`, o serviço emite o aviso `emitArtifactsManifest: false is ignored because otel is set` e o grava mesmo assim.
- Quando o envio termina, a execução imprime uma linha: `[devtools] pushed N test(s) from M manifest(s) across K run(s)`.
- Um envio que falha ou excede o tempo limite apenas registra um aviso. O código de saída da execução não muda.
- Em `mode: 'live'` a opção é ignorada com o aviso `otel is ignored in live mode; use trace or telemetry`.

### Modo telemetry {#telemetry-mode}

O `mode: 'telemetry'` grava o manifesto de artefatos e nenhum zip. Você obtém um span raiz por tentativa, sem spans de ação e sem `devtools.failed_action`. Use-o quando tudo o que você precisa são os resultados. O `traceZips` não tem efeito nesse modo, e o serviço emite o aviso `telemetry mode writes no zips, so otel.traceZips has no effect`.

## Configurar o collector {#configure-the-collector}

O collector é configurado com as variáveis padrão do OpenTelemetry, lidas de `process.env`:

| Variável | Significado |
|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | URL base. Os spans são enviados para `/v1/traces` sob ela. |
| `OTEL_EXPORTER_OTLP_HEADERS` | Cabeçalhos de autenticação, como um token. Mantenha-os nos secrets do CI. |
| `OTEL_SERVICE_NAME` | Nome do serviço. Padrão `devtools-tests`. |
| `OTEL_RESOURCE_ATTRIBUTES` | Pares `key=value` separados por vírgula, como `deployment.environment.name=staging`. |

```sh
export OTEL_EXPORTER_OTLP_ENDPOINT=http://127.0.0.1:4318
npx wdio run wdio.conf.ts
```

No GitHub Actions e no GitLab CI, o pipeline e a branch são adicionados automaticamente como atributos de recurso.

O `DEVTOOLS_RUN_ID` agrupa uma execução: todos os spans de uma execução carregam o mesmo `devtools.run.id`. Defina-o como o ID da execução do seu CI para obter um valor estável. O trecho acima o preenche apenas quando não está definido.

Se o processo que inicia a execução tiver uma variável `TRACEPARENT`, como um job de CI pode definir, cada tentativa se junta a esse trace como filha do span do CI, de modo que o job inteiro seja um único trace. Um `TRACEPARENT` inválido é registrado e ignorado.

## Nightwatch e Selenium {#nightwatch-and-selenium}

Nenhum dos dois tem a opção `otel`. Grave um manifesto durante a execução e depois envie-o com a CLI.

1. Defina o modo. `telemetry` grava apenas o manifesto. `trace` grava os zips e o manifesto.
   - Nightwatch: `globals: nightwatchDevtools({ mode: 'telemetry' })`. No modo trace, defina `emitArtifactsManifest: true`; lá o manifesto é opcional (opt-in). Para spans de ação, o Cucumber também precisa de `traceGranularity: 'test'`. Mantenha os testes `describe`/`it` e os testes no formato de objeto exports na granularidade padrão; esses testes então recebem apenas spans raiz. O Nightwatch executa seus hooks por teste uma vez por módulo, então `'test'` grava uma única fatia associada ao primeiro teste.
   - Selenium: `DevTools.configure({ mode: 'telemetry' })`, de `@wdio/selenium-devtools`. No modo trace, defina `traceGranularity: 'test'` e `emitArtifactsManifest: true`, a menos que um runtime do Allure habilite o manifesto.
2. Envie após a execução. Deixe o glob sem aspas, para que o shell o expanda:

```sh
npx --package=@wdio/opentelemetry wdio-otel push test-results/devtools-artifacts-*.json \
  --artifact-base-url https://bucket.example/traces/run-1 \
  --run-id run-1 \
  --trace-zips
```

O glob também captura manifestos que execuções anteriores deixaram em `test-results/`, e o `--run-id` os rotula novamente como pertencentes a esta execução. Limpe `test-results/` antes da execução.

| Flag | Significado |
|---|---|
| `--artifact-base-url <url>` | URL base a partir da qual os zips são servidos. Veja [Links de replay](#replay-links). |
| `--run-id <id>` | Identidade da execução para todos os spans. Padrão: o `runId` de cada manifesto, ou então seu `sessionId`, com um aviso. |
| `--trace-zips` | Lê o zip da tentativa final de cada teste e envia suas ações como spans filhos. |
| `--console-messages` | Envia avisos e erros do console como eventos de span. Requer `--trace-zips`. |
| `--ignore-parent-sampling` | Envia mesmo assim os manifestos gravados sob um `TRACEPARENT` não amostrado. |
| `--dry-run` | Imprime os spans no stdout em vez de exportá-los. Não requer collector. |

Um manifesto ilegível ou inválido interrompe todo o envio antes que qualquer coisa seja exportada, e a CLI sai com código diferente de zero.

## Links de replay {#replay-links}

Faça upload de `test-results/` para o bucket mantendo sua estrutura de pastas intacta. O `devtools.artifact.url` de um zip é a URL base com o caminho do zip, relativo à pasta do manifesto, anexado. Uma query na base, como um token SAS de todo o container, permanece em todos os links. Apenas a tentativa final recebe `devtools.artifact.url`.

O envio lê os zips do disco, então não espera pelo upload. O replay abre o zip no player hospedado: `https://trace.webdriver.io/?trace=<zip URL>`. O player só abre zips `https:`, e o bucket deve permitir `GET` anônimo e CORS a partir da origem do player. Para um bucket `http` local, baixe o zip e arraste-o para o [Trace Player](/docs/devtools/trace-player).

:::warning
A query da URL base é exportada em todos os atributos `devtools.artifact.url`. Use um token com escopo de container, nunca uma URL pré-assinada por objeto, que não pode servir como base. O envio não adiciona nenhuma redação própria: o texto dos spans é redigido apenas onde `maskInputs` e `secrets` já o cobriram no manifesto e nos zips. Os seguintes itens são exportados: mensagens de testes e ações com falha, o título e o seletor de cada ação (com `traceZips` / `--trace-zips`), caminhos de requisições com falha e texto do console (com `--console-messages`). Qualquer pessoa que consiga acessar o bucket pode baixar seus zips sem credenciais. Os zips contêm o que a execução digitou e exibiu, e `maskInputs` e `secrets` redigem apenas o que cobrem ([Redação de segredos](/docs/devtools/dashboard#secret-redaction)).
:::

## Experimente localmente {#try-it-locally}

O [exemplo o11y](https://github.com/webdriverio/devtools/tree/main/examples/o11y) no repositório do devtools executa a stack completa. A partir da pasta dele:

```sh
docker compose up -d
```

Use `127.0.0.1`, não `localhost`. As portas são:

- Grafana: `127.0.0.1:3001`
- OTLP: `127.0.0.1:4317` (gRPC), `127.0.0.1:4318` (HTTP)
- API S3 do bucket: `127.0.0.1:9000` (`devtools` / `devtools-secret`, apenas para uso local)

Abra o dashboard "WebdriverIO DevTools - Test Results". Seus painéis são Results by status, Test executions, Failures, Flaky (apenas retries no mesmo processo), Executions by status, p95 test duration, Top failing actions, Failing test traces (Tempo) e Test results. A coluna Replay abre os zips na variável `player_base`, cujo padrão é `https://trace.webdriver.io`. O painel Flaky conta todo teste que passou após um retry, incluindo reexecuções de `specFileRetries`, apesar de seu título e descrição dizerem apenas no mesmo processo. Ajuste o intervalo de tempo do dashboard para quando os testes foram executados; o padrão são as últimas 6 horas.

## Solução de problemas {#troubleshooting}

- `otel is set but @wdio/opentelemetry is not installed: npm i -D @wdio/opentelemetry`: instale o pacote. Veja [Instalação](#install).
- `OpenTelemetry push timed out after <ms> ms; it may be partial or incomplete`: aumente `pushTimeoutMs` ou verifique o collector. Executar o envio novamente envia o conjunto inteiro outra vez.
- `[devtools] OpenTelemetry push failed: ...`: o envio com a opção `otel` lançou um erro. Corrija a causa e execute os testes novamente.
- `wdio-otel: export failed: ...`: a CLI não conseguiu exportar os spans, então o collector não aceitou um lote. Corrija o collector e execute o envio novamente.
- `Could not open the trace URL: Only https URLs can be opened`: o zip está em um bucket `http`. Use um bucket `https` ou baixe o zip localmente.

## Referência {#reference}

A tabela de atributos está no [README do pacote](https://github.com/webdriverio/devtools/tree/main/packages/otel#stable-attributes). Estas chaves são as mais úteis ao consultar execuções:

- `devtools.run.id`: a execução. Um valor por execução.
- `test.case.result.status`: `pass`, `fail`, `skipped` ou o estado da tentativa.
- `devtools.failed_action`: chave da primeira ação com falha na tentativa final. Requer `--trace-zips`.
- `devtools.artifact.url`: link do zip de replay. Apenas na tentativa final.

Um teste com retry tem um span raiz por tentativa. Filtre por `devtools.test.final_attempt=true` para contá-lo uma única vez.

Para o conteúdo do trace, veja [Modo Trace](/docs/devtools/wdio/trace-mode). Para todas as opções, veja [Referência](/docs/devtools/reference).