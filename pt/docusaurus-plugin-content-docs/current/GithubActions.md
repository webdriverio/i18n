---
id: githubactions
title: Github Actions
description: "Execute seus testes do WebdriverIO no GitHub Actions adicionando um arquivo de workflow ao seu repositório."
---

Se o seu repositório estiver hospedado no Github, você pode usar o [Github Actions](https://docs.github.com/en/actions) para executar seus testes na infraestrutura do Github.

1. toda vez que você fizer push de alterações
2. a cada criação de pull request
3. em horários agendados
4. por acionamento manual

Na raiz do seu repositório, crie um diretório `.github/workflows`. Adicione um arquivo Yaml, por exemplo `.github/workflows/ci.yaml`. Nele você configurará como executar seus testes.

Veja o [jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml) como implementação de referência, e [exemplos de execuções de testes](https://github.com/webdriverio/jasmine-boilerplate/actions?query=workflow%3ACI).

```yaml reference
https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml
```

Consulte a [documentação do Github](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/manually-running-a-workflow?tool=cli) para mais informações sobre a criação de arquivos de workflow.

## Firefox em runners Windows {#firefox-on-windows-runners}

Por padrão, o Geckodriver cria cada perfil temporário do Firefox em `%TEMP%`, no disco do sistema `C:`. Em um runner Windows hospedado pelo GitHub, várias sessões do Firefox que iniciam ao mesmo tempo enchem a fila de disco de `C:`. As sessões do Firefox em execução então param de responder por 5 a 20 segundos, e os testes excedem o tempo limite.

Quando o WebdriverIO inicia o Geckodriver no Windows no GitHub Actions (`RUNNER_TEMP` está definido), ele cria os perfis do Firefox em `RUNNER_TEMP`, que fica em `D:` nos runners hospedados pelo GitHub. O Geckodriver ainda exclui cada perfil quando a sessão termina. Um `profileRoot` definido por você sempre tem prioridade. Para manter os perfis em `%TEMP%`:

```ts title="wdio.conf.ts"
import os from 'node:os'

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'firefox',
        'wdio:geckodriverOptions': { profileRoot: os.tmpdir() }
    }]
}
```

Medido em `windows-latest` (Windows Server 2025, 2 núcleos, 4 processadores lógicos), com até 4 sessões de Chrome e Firefox ao mesmo tempo, 10 jobs cada:

| Perfis em | Travamentos do Firefox de 5 s ou mais | Início da sessão (`POST /session`), mediana / máx. |
|---|---|---|
| `%TEMP%` em `C:` | 14, em 7 de 10 jobs | 7,3 s / 36,0 s |
| `RUNNER_TEMP` em `D:` | 0 | 2,3 s / 13,0 s |

Outros sistemas de CI não definem `RUNNER_TEMP`, então os perfis permanecem em `%TEMP%`. Se você observar os mesmos travamentos neles, defina `profileRoot` para uma pasta em um disco que não seja o disco do sistema:

| Sistema de CI | Padrão no WebdriverIO | Pasta temporária do CI |
|---|---|---|
| GitHub Actions, hospedado pelo GitHub | perfis em `RUNNER_TEMP` (`D:`) | `RUNNER_TEMP` |
| GitHub Actions, auto-hospedado | perfis em `RUNNER_TEMP` (verifique se não está no disco do sistema) | `RUNNER_TEMP` |
| Azure Pipelines | `%TEMP%` (não medido) | `AGENT_TEMPDIRECTORY` |
| Jenkins | `%TEMP%` | `WORKSPACE_TMP` |
| Outros sistemas de CI | `%TEMP%` | — |