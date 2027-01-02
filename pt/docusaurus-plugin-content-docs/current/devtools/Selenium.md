---
id: selenium
title: Selenium DevTools
description: "Adicione a interface de depuração do DevTools aos testes do Selenium WebDriver em JavaScript ou Python com qualquer test runner e ative o modo trace."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Adaptador Selenium WebDriver para o [WebdriverIO DevTools](https://github.com/webdriverio/devtools), para depurar testes Selenium em **JavaScript** ou **Python** com qualquer test runner: um dashboard ao vivo e arquivos de trace reproduzíveis com a captura de tela, a página, as requisições de rede e o console de cada passo.

JavaScript funciona com **Mocha**, **Jest**, **Cucumber** ou um script simples - o plugin detecta automaticamente o runner e conecta os limites dos testes de acordo. Python funciona com **pytest** ou um script simples e, no pytest, não exige nenhuma alteração nos seus arquivos de teste.

Para descobrir por que um teste falha, na sua máquina ou apenas no CI, siga [Depurar testes Selenium](/docs/devtools/debug-selenium-tests). Esta página é a referência para todas as configurações e opções.

Escolha sua linguagem nas abas abaixo; a escolha acompanha você ao longo da página.

## Instalação {#installation}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```bash
npm install @wdio/selenium-devtools
```

Requer Node.js 22.23.4+, 24.22.1+ ou 26.15.1+ e `selenium-webdriver` 4.8 ou posterior. Codificar um screencast `.webm` requer `ffmpeg` no `PATH`.

</TabItem>
<TabItem value="python" label="Python">

```bash
pip install selenium-devtools-py
```

**Requer Python 3.10+ e `selenium>=4.44`.** Ambos estão declarados nos metadados do pacote, então o pip os impõe em vez de deixar você descobrir uma aba Network vazia em tempo de execução. A captura de rede se inscreve pela API pública de eventos BiDi que o selenium regenerou na 4.44; a conexão privada que ela substituiu foi removida na mesma versão, e é a 4.44 que define o mínimo para Python.

Em seguida, instale o backend, uma vez:

```bash
selenium-devtools install-backend
```

O pip não pode fazer isso por você: um wheel não tem hook de instalação, e o backend é um pacote Node. Se você pular esta etapa, as execuções ainda funcionam, recorrendo a buscar `@wdio/devtools-backend` com `npx` no primeiro uso. Esse fallback custa uma ida e volta ao registry em cada execução e falha no meio da sessão se um proxy recusar o pacote. `selenium-devtools backend-path` informa se o backend está instalado, `install-backend --force` reinstala um backend corrompido e `uninstall-backend` o remove. A instalação vai para `$XDG_CACHE_HOME` (padrão `~/.cache`).

Um `chromedriver` no `PATH` que não corresponda ao seu Chrome quebra todas as execuções do Selenium; sem nenhum no `PATH`, o Selenium Manager resolve um compatível.

</TabItem>
</Tabs>

## Configuração {#setup}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

O mínimo é um import, `import '@wdio/selenium-devtools'`, no seu arquivo de teste. No Mocha, Jest e Cucumber, nada mais é necessário; `DevTools.configure(...)` é opcional e apenas altera os padrões.

Cada bloco abaixo é um **exemplo completo, pronto para copiar e colar**, incluindo a chamada `DevTools.configure(...)`. Escolha o runner que você usa, coloque o trecho no seu projeto e execute.

### Mocha {#mocha}

```js
// tests/example.test.js
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('smoke test', function () {
  let driver

  before(async function () {
    driver = await new Builder().forBrowser('chrome').build()
  })

  after(async function () {
    if (driver) {
      await driver.quit()
    }
  })

  it('loads the login page and reads the heading', async function () {
    await driver.get('https://the-internet.herokuapp.com/login')
    const heading = await driver.wait(until.elementLocated(By.css('h2')), 10000)
    assert.equal(await heading.getText(), 'Login Page')
  })
})
```

Execute:

```bash
mocha --timeout 60000 tests/example.test.js
```

> Alternativa: dispense o import por arquivo e use `mocha --require @wdio/selenium-devtools` para carregar o plugin uma vez para toda a execução. Você ainda precisa de uma chamada única de `DevTools.configure(...)` em algum lugar se quiser opções diferentes do padrão.

### Jest {#jest}

```js
// test/example.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})

describe('login flow', () => {
  let driver

  beforeEach(async () => {
    driver = await new Builder().forBrowser('chrome').build()
  }, 60000)

  afterEach(async () => {
    if (driver) {
      await driver.quit()
    }
  })

  test('logs in with valid credentials', async () => {
    await driver.get('https://the-internet.herokuapp.com/login')
    await driver.findElement(By.id('username')).sendKeys('tomsmith')
    await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
    await driver.findElement(By.css('button[type="submit"]')).click()

    await driver.wait(until.urlContains('/secure'), 10000)
    const flash = await driver.findElement(By.id('flash'))
    expect(await flash.getText()).toMatch(/You logged into a secure area/i)
  }, 60000)
})
```

`jest.config.json`:

```json
{
  "testEnvironment": "node",
  "testMatch": ["<rootDir>/test/example.js"],
  "testTimeout": 60000,
  "transform": {}
}
```

Execute (ESM requer a flag experimental):

```bash
NODE_OPTIONS=--experimental-vm-modules jest --config jest.config.json
```

### Cucumber {#cucumber}

A estrutura dividida do Cucumber significa três arquivos pequenos - um para carregar o plugin, um para World/hooks e um para as definições de passos.

`features/support/setup.js` - carrega o plugin e configura uma vez:

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 }
})
```

`features/support/world.js` - ciclo de vida do driver:

```js
import {
  setWorldConstructor,
  World,
  Before,
  After,
  setDefaultTimeout
} from '@cucumber/cucumber'
import { Builder } from 'selenium-webdriver'

setDefaultTimeout(60000)

class CustomWorld extends World {
  constructor (options) {
    super(options)
    this.driver = null
  }
}

setWorldConstructor(CustomWorld)

Before(async function () {
  this.driver = await new Builder().forBrowser('chrome').build()
})

After(async function () {
  if (this.driver) {
    await this.driver.quit()
    this.driver = null
  }
})
```

`cucumber.json` - conecte o arquivo de setup **primeiro** para que o plugin modifique o Selenium antes que qualquer passo seja executado:

```json
{
  "default": {
    "import": [
      "features/support/setup.js",
      "features/support/world.js",
      "features/support/steps.js"
    ],
    "paths": ["features/*.feature"],
    "format": ["progress"]
  }
}
```

Execute:

```bash
cucumber-js --config cucumber.json
```

### Script Node simples (sem test runner) {#plain-node-script-no-test-runner}

Se você executa `node tests/google.test.js` diretamente, não há runner para o plugin se conectar automaticamente. Por padrão, você obtém um único teste "Selenium Session" no dashboard, representando o script inteiro: quando o script termina, ele é fechado como aprovado (ou mantém o estado que já tinha) e sua suíte é finalizada, então o dashboard mostra a execução como concluída. Um script que encerra seu driver e cria outro ainda é esse mesmo teste. Para obter um limite de teste nomeado, chame `DevTools.startTest` / `endTest` em torno do seu trabalho; um teste aberto com `startTest` é fechado pelo seu próprio `endTest`, não no fim do script:

```js
// tests/google.test.js
import { DevTools } from '@wdio/selenium-devtools'
import { Builder, By, until, Key } from 'selenium-webdriver'

DevTools.configure({
  screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 },
  headless: false
})

async function run () {
  DevTools.startTest('search Google for Selenium')   // opcional - dá nome à linha do teste

  const driver = await new Builder().forBrowser('chrome').build()
  try {
    await driver.get('https://www.google.com')
    const searchBox = await driver.findElement(By.name('q'))
    await searchBox.sendKeys('Selenium WebDriver JavaScript', Key.ENTER)
    await driver.wait(until.titleContains('Selenium'), 10000)
    DevTools.endTest('passed')
  } catch (err) {
    DevTools.endTest('failed')
    throw err
  } finally {
    await driver.quit()
  }
}

run()
```

```bash
node tests/google.test.js
```

> Use `startTest` / `endTest` apenas para scripts Node simples. No Mocha / Jest / Cucumber, o plugin já sabe quando cada teste começa e termina - chamá-los manualmente criaria linhas duplicadas.

</TabItem>
<TabItem value="python" label="Python">

### pytest {#pytest}

Nada vai nos seus arquivos de teste - o plugin é descoberto automaticamente, e uma flag o ativa para a execução:

```bash
pytest --devtools tests/              # dashboard ao vivo
pytest --devtools-trace tests/        # grava um arquivo de trace em vez disso (implica --devtools)
```

Ou faça commit da escolha, para que ninguém precise lembrar da flag:

```toml title="pyproject.toml"
[tool.pytest.ini_options]
devtools = true
# devtools_trace = true                          # arquivo de trace em vez de um dashboard
# devtools_trace_granularity = "test"            # ... um arquivo por teste
# devtools_trace_policy = "retain-on-failure"    # ... mantendo apenas o que falhou
```

Um `pytest.ini` com uma seção `[pytest]` aceita as mesmas chaves. As duas configurações de trace são abordadas em [Quantos arquivos, e quais manter](#how-many-archives-and-which-ones-to-keep).

A captura é sempre opcional (opt-in) - instalar o pacote nunca deve mudar o comportamento de uma suíte existente. A única diferença é *como* você diz sim:

| Como você ativa | Escopo |
|---|---|
| `--devtools` / `--devtools-trace` | esta execução |
| `devtools` / `devtools_trace` em `[tool.pytest.ini_options]` | este projeto |
| `DEVTOOLS_ENABLE=1` (ou `DEVTOOLS_PORT=<n>`, que também se conecta a um dashboard já em execução) | este shell - para CI |

O de maior prioridade vence: CLI, depois ini, depois ambiente. `pytest -o devtools=false` desativa um padrão do projeto para uma única execução, e é por isso que não existe `--no-devtools`. `DEVTOOLS_TRACE=1` escolhe o modo trace, mas **não** ativa a captura por si só, então exportá-la para seus próprios scripts nunca captura uma execução do pytest que você não pediu.

No modo ao vivo, o dashboard abre em uma janela de navegador dedicada e **permanece aberto após a execução** para que você possa inspecionar o que aconteceu; feche-o (ou use `Ctrl-C`) para finalizar. Dois tipos de execução permanecem sem captura mesmo quando você ativa: `--collect-only`, em que nada é executado, e uma execução que não coletou nenhum teste - caso contrário, um caminho digitado errado deixaria seu terminal parado em um dashboard vazio.

### Script Python simples (sem test runner) {#plain-python-script-no-test-runner}

Duas linhas ao redor do seu código Selenium existente:

```python title="login.py"
import selenium_devtools as devtools
from selenium import webdriver

devtools.enable()                     # abre o dashboard, captura todos os comandos
# devtools.enable(trace=True)         # ou: grava um trace.zip e não abre janela

driver = webdriver.Chrome()
driver.get('https://the-internet.herokuapp.com/login')
driver.find_element('id', 'username').send_keys('tomsmith')
driver.quit()

devtools.wait_for_dashboard_close()   # mantém a UI aberta para inspeção (no-op quando nenhuma janela está aberta)
devtools.disable()
```

Se o backend não puder ser iniciado ou alcançado, `enable()` registra um aviso e retorna `None`. A captura é ignorada e seus testes continuam rodando - um dashboard ausente nunca faz uma suíte falhar.

### Execuções paralelas (`pytest -n`) {#parallel-runs-pytest--n}

**O pytest-xdist funciona sem configuração extra.** Todo processo que reporta para uma mesma execução precisa concordar com um run id, caso contrário o backend trata cada conexão como uma nova execução e apaga o que a anterior capturou. Com o xdist eles concordam: o plugin também é carregado no **controller**, e ativar a captura ali resolve o id antes que o xdist crie qualquer worker - os workers são processos filhos, então eles o herdam.

O que realmente aparece como execuções separadas: duas invocações independentes do `pytest`, ou um worker iniciado sem o ambiente. Exporte `DEVTOOLS_RUN_ID` você mesmo para juntar esses processos em uma única execução.

### Controles de execução (Run, Rerun, Run-all) {#run-controls-run-rerun-run-all}

Os três funcionam no pytest e para um script simples. Um rerun não é uma mensagem para o processo em execução: o backend cria um novo processo a partir de um comando que o adaptador publica na inicialização, e um controle que ele não consegue atender permanece desativado com um motivo.

- No pytest, cada controle seleciona sua linha pelo **nodeid** (`file.py`, `file.py::Class`, `file.py::Class::test`), usando o interpretador que executou seus testes. Para um script simples, os três reiniciam o script.
- Opções que restringem uma execução são removidas de um rerun direcionado: `-k`, `-m`, `--deselect`, `--lf`/`--ff`/`--sw` e `-n`/`--dist`. Um filtro remanescente só poderia restringir o teste nomeado a nada, o que o pytest reporta como uma saída limpa.
- O rerun é iniciado no **rootdir** do pytest, e os caminhos posicionais no comando Run-all são tornados absolutos. Uma opção que carrega um caminho *relativo* (`-c`, `--junitxml`) é resolvida em relação ao rootdir em um rerun.
- Um rerun reporta para **o dashboard em que você clicou no botão** e não abre uma segunda janela. O Run-all mantém sua invocação original mesmo após um rerun direcionado.

Dois limites: um dashboard que já estava em execução quando você se conectou mantém o diretório em que foi iniciado, e com `pytest -n` o estado do dashboard pertence ao worker que se conectou por último.

### Preserve & Rerun {#preserve--rerun}

Uma linha com falha traz um segundo botão ao lado de Rerun. Ele tira um snapshot da tentativa, executa o teste novamente, e a aba **Compare** mostra as diferenças entre as duas: comandos, console e rede lado a lado. O snapshot é tirado antes que o rerun comece; preservar depois que uma nova execução se conectou é recusado (HTTP 409). Um Rerun simples descarta todas as referências, então a aba Compare desaparece após um rerun comum.

</TabItem>
</Tabs>

## Opções de configuração {#configuration-options}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| Opção | Tipo | Padrão | Descrição |
|--------|------|---------|-------------|
| `port` | `number` | `3000` | Porta do servidor backend do DevTools. Incrementada automaticamente se já estiver em uso. |
| `hostname` | `string` | `'localhost'` | Hostname ao qual o servidor backend se vincula. |
| `openUi` | `boolean` | `true` | Abre automaticamente a UI do DevTools em uma nova janela do Chrome. Defina `false` para CI. |
| `captureScreenshots` | `boolean` | `true` | Captura uma tela após cada comando WebDriver bem-sucedido. |
| `headless` | `boolean` | `false` | Executa o navegador de **teste** em modo headless (injeta `--headless=old`). A janela da UI do DevTools não é afetada. |
| `screencast` | `ScreencastOptions` | `{ enabled: false }` | Gravação de vídeo `.webm` por sessão. As opções correspondem à página [WebdriverIO Screencast](/docs/devtools/wdio/screencast). |
| `rerunCommand` | `string` | auto | Template de comando para rerun por teste. `{{testName}}` é substituído. Derivado automaticamente do argv do runner se omitido. |
| `mode` | `'live' \| 'trace' \| 'telemetry'` | `'live'` | `live` abre a UI do DevTools; `trace` a dispensa e grava um artefato portátil; [`telemetry`](/docs/devtools/opentelemetry#telemetry-mode) grava apenas o manifesto de artefatos, sem trace. Veja [Trace Mode](/docs/devtools/wdio/trace-mode). Sobrescreve `openUi`. |
| `traceFormat` | `'zip' \| 'ndjson-directory'` | `'zip'` | Layout do artefato de trace. Aplica-se apenas quando `mode: 'trace'`. |
| `traceGranularity` | `'session' \| 'spec' \| 'test'` | `'session'` | Um trace por sessão / arquivo spec / teste. `'test'` grava cada um em `test-results/<spec>-<title>-<browser>[-retryN]/trace.zip`. Aplica-se apenas quando `mode: 'trace'`. Veja [Trace Mode](/docs/devtools/wdio/trace-mode#trace-granularity--tracegranularity). |
| `tracePolicy` | `'on' \| 'retain-on-failure' \| 'retain-on-first-failure' \| 'on-first-retry' \| 'on-all-retries' \| 'retain-on-failure-and-retries'` | `'on'` | Quais traces manter. Combina com `traceGranularity: 'test'`. Aplica-se apenas quando `mode: 'trace'`. |
| `filmstrip` | `boolean` | `true` | Grava um screencast denso e contínuo no trace para navegação quadro a quadro no player. Aplica-se apenas quando `mode: 'trace'`. O gravador por polling pula um ciclo enquanto um comando ou uma captura por ação ocupa o driver (quando o quadro mais recente tem três intervalos de idade, ele faz o polling mesmo assim, então o maior intervalo é de cerca de três intervalos mais uma captura de tela; nunca durante um clique, digitação ou captura), e mantém a captura de tela de cada captura por ação como um quadro, para que seus pollings não fiquem enfileirados na frente do teste. |
| `traceResources` | `'styles' \| 'none'` | `'styles'` | Armazena as folhas de estilo e fontes que as páginas usaram, para que o player as reproduza a partir do arquivo em vez do site; `'none'` não armazena nada. Imagens sempre são reproduzidas a partir do site. Aplica-se apenas quando `mode: 'trace'`. Veja [Trace Mode](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `screenshot` | `'off' \| 'on' \| 'only-on-failure'` | `'off'` | Modo trace + `traceGranularity: 'test'`. Captura de tela por teste, anexada inline ao Allure (`image/png`) via `allure-js-commons` quando um adaptador de runner do Allure está ativo. |
| `video` | `'off' \| TraceRetentionPolicy` | `'off'` | Modo trace + `traceGranularity: 'test'`. Vídeo de screencast por teste, mantido conforme a política informada, anexado inline ao Allure (`video/webm`) via `allure-js-commons` quando um adaptador de runner do Allure está ativo. |
| `emitArtifactsManifest` | `boolean` | auto | Grava o manifesto `devtools-artifacts-<sessionId>.json` — o índice genérico que reporters/CI consomem para descobrir os artefatos produzidos — ao lado do trace. Desativado por padrão; **ativado automaticamente** quando um runtime do `allure-js-commons` está ativo. Apenas modo trace. |
| `captureAssertions` | `boolean` | `true` | Captura asserções de `node:assert`, `expect` do jest e chai (aprovadas e com falha) como linhas de ação do trace. Veja [Asserções](#assertions). Defina `false` para desativar. |
| `recordOrder` | `boolean` | `false` | Grava a ordem em que cada página viu suas respostas de `fetch`/XHR, timers, frames de animação e eventos de entrada, e onde cada comando caiu nela (uma chamada extra à página por comando), mantida com um teste preservado e nos arquivos de trace. O Replay network então reproduz nessa ordem. Veja [Gravando a ordem dos eventos da página](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `maskInputs` | `boolean` | `true` | Substitui o valor de campos de senha por `••••` na página reproduzida, e oculta o que foi digitado neles e os valores dos cabeçalhos `Authorization`, `Proxy-Authorization`, `Cookie` e `Set-Cookie` das linhas de comando, rede, console e do trace, tanto no modo ao vivo quanto no modo trace. `false` desativa ambos ([veja Mascaramento de senhas](/docs/devtools/dashboard#password-masking) e [Ocultação de segredos](/docs/devtools/dashboard#secret-redaction)) |
| `maskSelectors` | `string[]` | `[]` | Também mascara o texto e o valor de cada elemento que esses seletores CSS encontram, e tudo dentro dele, na página reproduzida. |
| `secrets` | `Array<string \| { env: string }>` | `[]` | Valores substituídos por `••••` em tudo o que o dashboard e o trace recebem, além das senhas digitadas que `maskInputs` oculta: linhas de comando, console, rede, DOM, fontes. `{ env: 'NAME' }` lê o valor dessa variável no início; um valor com menos de 4 caracteres é ignorado com um aviso ([veja Ocultação de segredos](/docs/devtools/dashboard#secret-redaction)) |

```js
DevTools.configure({
  port: 3000,
  hostname: 'localhost',
  headless: false,
  openUi: true
})
```

> `port` e `hostname` só têm efeito antes que o backend inicie, o que acontece quando o primeiro driver é criado, então chame `DevTools.configure(...)` antes disso; uma chamada posterior os ignora com um aviso. Um rerun mantém o backend do processo pai, independentemente do que eles digam.

> **Para CI**, defina tanto `headless: true` (oculta o navegador de teste) quanto `openUi: false` (não tenta abrir a janela do dashboard - ambientes de CI não têm display). O backend continua rodando na porta configurada, então você ainda pode abrir a UI depois, se necessário.

### Asserções {#assertions}

Asserções aprovadas e com falha aparecem como linhas na lista Actions e no trace, e as falhas chegam à aba Errors:

- **`node:assert`:** `assert.equal(actual, expected)` é uma linha `assert.equal` contendo **expected** e **actual**.
- **`expect` global do jest:** cada chamada de matcher é uma linha nomeada conforme a chamada, como `expect.toBe`, `expect.not.toBe` ou `expect.resolves.toEqual`. Uma linha com falha traz a mensagem do jest e os valores que o matcher comparou. Um `expect` que um spec importa (`import { expect } from '@jest/globals'`) é próprio dele e não é capturado.
- **chai:** `expect(x).to.equal(y)` e `x.should.equal(y)` são linhas `expect.equal` (`expect.not.equal` quando negadas), e `assert.equal(a, b)` é uma linha `assert.equal`. A cópia do chai que seus specs resolvem é capturada; um plugin do chai registrado depois que o adaptador é carregado não é.

Uma asserção sobre um valor lido da página nomeia o elemento de onde ele foi lido, então selecionar a linha destaca esse elemento: `expect(await heading.getText()).toBe('Secure Area')` carrega o localizador pelo qual `heading` foi encontrado. Os próprios erros e saídas do jest e do chai permanecem inalterados.

</TabItem>
<TabItem value="python" label="Python">

Não há objeto de opções - nada específico do devtools precisa aparecer no seu código de teste. No pytest, você configura o adaptador da mesma forma que configura o pytest; um script passa argumentos nomeados para `enable()`; tudo o que não tem flag é uma variável de ambiente.

| Flag do pytest | `[tool.pytest.ini_options]` | Efeito |
|---|---|---|
| `--devtools` | `devtools = true` | Captura esta execução e abre o dashboard. |
| `--devtools-trace` | `devtools_trace = true` | Captura esta execução e grava um arquivo de trace em vez de abrir um dashboard. Implica `--devtools`. |
| `--devtools-trace-resources <styles\|none>` | `devtools_trace_resources = none` | Modo trace: armazena as folhas de estilo e fontes que as páginas usaram (`styles`, o padrão) ou nada (`none`). Veja [Folhas de estilo e fontes](/docs/devtools/wdio/trace-mode#stylesheets-and-fonts-traceresources). |
| `--devtools-trace-granularity <session\|test>` | `devtools_trace_granularity = test` | Um arquivo para toda a execução (`session`, o padrão) ou um por teste. Implica `--devtools-trace`, a menos que um valor explícito de `devtools_trace` tenha precedência (veja [a tabela de precedência](#how-many-archives-and-which-ones-to-keep)). |
| `--devtools-trace-policy <policy>` | `devtools_trace_policy = "retain-on-failure"` | Quais arquivos vale a pena manter. Implica `--devtools-trace` da mesma forma. Veja [Quantos arquivos, e quais manter](#how-many-archives-and-which-ones-to-keep). |
| `--devtools-no-mask-inputs` | `devtools_mask_inputs = false` | Grava campos de senha como digitados na página reproduzida, e para de ocultar senhas digitadas e cabeçalhos de credenciais do que o adaptador envia. Veja [Mascaramento de senhas](/docs/devtools/dashboard#password-masking). |
| `--devtools-mask-selector <css>` (repetível) | `devtools_mask_selectors` (um por linha) | Também mascara o texto e o valor de cada elemento que o seletor encontra na página reproduzida. |
| `--devtools-record-order` | `devtools_record_order = true` | Grava a ordem das respostas, timers, frames e eventos de entrada de cada página e posiciona cada comando nela, para que o Replay network reproduza nessa ordem. Também `record_order=True` em `enable()` e `DEVTOOLS_RECORD_ORDER=1`. Veja [Gravando a ordem dos eventos da página](/docs/devtools/wdio/preserve-and-rerun#recording-the-order-of-page-events). |
| `--devtools-secret <value>` (repetível) | | Oculta este valor de tudo o que o adaptador envia, desde o início da execução. Ele é removido dos comandos Run-all e rerun que o dashboard mantém, então um rerun pelo dashboard não o oculta; prefira `--devtools-secret-env`. Veja [Ocultação de segredos](/docs/devtools/dashboard#secret-redaction). |
| `--devtools-secret-env <NAME>` (repetível) | `devtools_secret_envs` (nomes de variáveis, um por linha) | Oculta o valor desta variável de ambiente, lida no início; um rerun a herda. `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` faz o mesmo. |

O de maior prioridade vence: CLI, depois ini, depois o ambiente abaixo. `pytest -o devtools=false` desativa um padrão do projeto para uma execução, e `pytest -o devtools_trace_policy=on` faz o mesmo para qualquer uma das outras.

| Variável | Efeito |
|---|---|
| `DEVTOOLS_ENABLE=1` | Ativa a captura, quando nenhuma flag ou opção ini já o fez. |
| `DEVTOOLS_PORT=<n>` | Conecta a um dashboard que já escuta nesta porta; também ativa a captura. |
| `DEVTOOLS_HOST=<host>` | Host pelo qual o dashboard é acessado (padrão `localhost`). |
| `DEVTOOLS_TRACE=1` | Grava um arquivo de trace em vez de abrir um dashboard. Seleciona o modo para um script simples; no pytest, não ativa a execução por si só. |
| `DEVTOOLS_TRACE_GRANULARITY=<session\|test>` | Modo trace: um arquivo para toda a execução, ou um por teste. Ambiental, então nunca seleciona o modo trace por si só - combine com `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_TRACE_RESOURCES=none` | Modo trace: não armazena folhas de estilo nem fontes no arquivo. |
| `DEVTOOLS_TRACE_POLICY=<policy>` | Modo trace: quais arquivos vale a pena manter. Ambiental, então nunca seleciona o modo trace por si só - combine com `DEVTOOLS_TRACE=1`. |
| `DEVTOOLS_FILMSTRIP=0` | Modo trace: deixa o filmstrip denso fora do arquivo. |
| `DEVTOOLS_A11Y=0` | Modo trace: pula a árvore A11y e os retângulos de elementos por ação. |
| `DEVTOOLS_MASK_INPUTS=0` | Grava campos de senha como digitados na página reproduzida, e para de ocultar senhas digitadas e cabeçalhos de credenciais do que o adaptador envia. |
| `DEVTOOLS_SECRET_ENVS=NAME1,NAME2` | Oculta os valores dessas variáveis de ambiente, lidas no início, de tudo o que o adaptador envia. |
| `DEVTOOLS_MASK_SELECTORS=.a,.b` | Seletores CSS separados por vírgula cujas correspondências também são mascaradas na página reproduzida. |
| `DEVTOOLS_OPEN=0` | Não abre a janela do dashboard (CI). |
| `DEVTOOLS_BIDI=0` | Desativa o BiDi e, com ele, a captura de console e rede. |
| `DEVTOOLS_RUN_ID=<id>` | Junta vários processos em uma única execução. |
| `DEVTOOLS_BACKEND_CMD=<cmd>` | Inicia o backend com um comando explícito em vez do resolvido. |

Definidas para você, e não por você (listadas para que um valor inesperado seja reconhecível): `DEVTOOLS_RUNNER_CWD`, `DEVTOOLS_APP_REUSE` / `DEVTOOLS_APP_HOST` / `DEVTOOLS_APP_PORT` e `DEVTOOLS_RERUN_LAUNCH_COMMAND`.

O backend é uma aplicação Node, então **Node.js 22.23.4+, 24.22.1+ ou 26.15.1+ precisa estar disponível em todos os modos** (as primeiras versões com a correção do armazenamento de CAs para o comprometimento da CA intermediária eMudhra e, na 26, a primeira com a correção de `JSON.parse` para o CVE-2026-143945; as linhas ímpares 23 e 25 são recusadas) - mesmo no modo trace, em que nenhuma janela de dashboard é aberta. Não é só a UI: o coletor da página é servido pelo backend, todo o fluxo de eventos trafega pelo seu WebSocket e, no modo trace, é também ele que constrói o arquivo. `enable()` verifica o Node logo de início e informa o que está faltando em vez de falhar mais tarde com um timeout de spawn. O adaptador encontra ou inicia o backend para você, nesta ordem: um backend que criou esta execução como um rerun, depois `DEVTOOLS_PORT` (conexão), depois `DEVTOOLS_BACKEND_CMD`, depois o backend instalado por `selenium-devtools install-backend`, depois `npx @wdio/devtools-backend@<pinned version>`. A versão fixada é definida por release do adaptador, para que o backend sempre fale o contrato de comunicação do adaptador. O backend também serve os scripts de página que o adaptador executa após cada comando (a verificação de prontidão do coletor, sua injeção e drenagem, e a leitura dos tempos de navegação), então os scripts são os mesmos que os adaptadores JavaScript executam. Um backend que você inicia por conta própria ou ao qual se conecta com `DEVTOOLS_PORT` ou `DEVTOOLS_BACKEND_CMD` precisa ser pelo menos tão novo quanto a versão fixada do adaptador: com um mais antigo, a execução registra um aviso e continua com o replay do DOM e os tempos de navegação desativados. Veja [executando o backend separadamente](/docs/devtools/dashboard#running-the-backend-on-its-own) se preferir gerenciá-lo você mesmo, ou aponte `DEVTOOLS_PORT` para um que você já esteja executando, caso em que nenhum Node local é necessário.

### Asserções {#assertions-1}

Instruções `assert` aprovadas e com falha aparecem como linhas contendo **expected** e **actual**, e as falhas chegam à aba Errors. O `assert` do Python é uma instrução, não uma chamada, então, diferentemente do patch de `node:assert` do adaptador Node, não há nada para envolver - o resultado vem do runner.

Uma linha de asserção também nomeia o elemento de onde seu valor foi lido, então selecionar a linha destaca esse elemento: `assert heading.text == "Secure Area"` carrega o localizador pelo qual `heading` foi encontrado, e o mesmo vale para um valor de `get_attribute`, `is_displayed` ou qualquer outra leitura de elemento. Apenas uma leitura feita anteriormente no mesmo teste conta. Um valor lido da própria página, como `driver.title` ou `driver.current_url`, não nomeia nenhum elemento, mesmo quando o texto de algum elemento é igual.

**No pytest**, os valores vêm do reescritor de asserções, então toda linha carrega operandos reais. Capturar asserções *aprovadas* requer o `enable_assertion_pass_hook` do pytest, que o plugin ativa por conta própria. Uma ressalva: o pytest decide por módulo, *enquanto o reescreve*, se deve emitir esse hook, então um módulo cujo bytecode reescrito foi armazenado em cache antes da instalação do plugin continua reportando apenas falhas. O adaptador avisa isso uma vez na coleta e indica o cache a ser apagado - que **nem sempre** é o `__pycache__` ao lado dos seus testes, já que `sys.pycache_prefix` (definido por padrão no Python do sistema do macOS) envia todo módulo reescrito para uma árvore central.

**Em um script simples** não há reescritor, então os resultados vêm dos eventos de linha do interpretador e os valores são lidos do frame prestes a executar o assert. Apenas leituras que não podem executar seu código são resolvidas: um literal ou uma variável local é resolvido, um atributo ou uma chamada não, porque avaliar `driver.current_url` uma segunda vez emitiria outro comando WebDriver. Uma asserção cujo valor observado não pôde ser lido dessa forma não nomeia nenhum elemento, já que adivinhar apenas a partir do valor esperado poderia destacar um elemento que já teve o mesmo texto.

</TabItem>
</Tabs>

## Modo trace {#trace-mode}

Caminho de captura headless, em **ambas as linguagens** - nenhuma janela da UI do DevTools é aberta, e a execução grava um arquivo de trace portátil em uma pasta `test-results/`, com o mesmo formato do artefato de trace do WebdriverIO. As duas diferem apenas em quanto do artefato você pode ajustar e em quem o constrói.

`DEVTOOLS_CAPTURE_TIMING=1` em uma execução no modo trace, em qualquer linguagem, mede o tempo de cada captura por ação. Quando o trace é gravado, a execução imprime uma tabela por sonda no stderr e acrescenta os registros brutos a `capture-timing-<pid>.ndjson` ao lado do trace. Ela apenas mede; veja [Medindo o custo da captura](/docs/devtools/wdio/trace-mode#measuring-capture-cost).

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Ao fim da sessão, o próprio adaptador grava `trace-<sessionId>.zip` (ou um diretório) em `test-results/`, ao lado do diretório de teste / configuração resolvido.

```js
DevTools.configure({
  mode: 'trace',
  traceFormat: 'ndjson-directory'  // opcional; padrão 'zip'
})
```

O bind de porta do backend, a janela da UI e a opção `screencast` são todos ignorados no modo trace. Para a referência completa de recursos (conteúdo do artefato, visualizador, testes mobile, quando escolher `zip` ou `ndjson-directory`), veja a [página Trace Mode](/docs/devtools/wdio/trace-mode).

### Artefatos por teste e retenção {#per-test-artifacts-and-retention}

Com `traceGranularity: 'test'`, cada teste recebe sua própria pasta de artefatos, e `tracePolicy` decide quais são mantidos (por exemplo, `retain-on-failure`). Nesse modo, você também pode capturar um `screenshot` (PNG) e um `video` (`.webm`) por teste, e ativar um `filmstrip` denso gravado no trace para navegação quadro a quadro. Quando um adaptador de runner `allure-js-commons` está ativo, traces / capturas de tela / vídeos por teste são anexados inline ao relatório do Allure (e `emitArtifactsManifest` é ativado automaticamente); caso contrário, são gravados em `test-results/` e registrados no manifesto.

```js
DevTools.configure({
  mode: 'trace',
  traceGranularity: 'test',
  tracePolicy: 'retain-on-failure',
  filmstrip: true,
  screenshot: 'only-on-failure',
  video: 'retain-on-failure'
})
```

</TabItem>
<TabItem value="python" label="Python">

Não há objeto de opções para definir - uma flag no pytest, um argumento nomeado em um script:

```bash
pytest --devtools-trace tests/        # implica --devtools
DEVTOOLS_TRACE=1 python3 login.py     # script simples; o mesmo que devtools.enable(trace=True)
```

```python title="login.py"
devtools.enable(trace=True)           # grava um trace.zip em vez de abrir um dashboard
```

O arquivo vai para `test-results/` ao lado do arquivo de teste de onde veio o primeiro comando capturado - o mesmo diretório em que os vídeos de screencast já são gravados - com o nome `trace-<sessionId>.zip`, ou com o nome de cada teste quando você pede [um arquivo por teste](#how-many-archives-and-which-ones-to-keep). Quando nenhum comando carrega uma localização de código-fonte sua, ele recorre a `test-results/` no diretório atual.

**Nenhuma janela de dashboard é aberta.** O artefato é a saída, e uma execução ao vivo fica bloqueada na janela até você fechá-la - uma janela transformaria a gravação de um arquivo em uma sessão interativa. O backend ainda é iniciado, porque é ele que *constrói* o arquivo: as transformações do trace são em TypeScript, então uma execução Python as solicita ao backend em vez de distribuir uma segunda cópia delas. Essa é a única diferença em relação ao modo trace sem backend do adaptador JavaScript, e o motivo pelo qual [Node.js 22.23.4+, 24.22.1+ ou 26.15.1+ é necessário em todos os modos](#configuration-options).

O modo trace captura a página (uma captura de tela, mais a árvore A11y em uma página) apenas após um comando que possa alterá-la, como faz o adaptador JavaScript. Uma leitura, espera ou busca (`find_element`, `.text`, `is_displayed()`, `is_enabled()`, `current_url`, `title`, `get_attribute`, ...) não tira captura de tela, e sua linha mostra a captura do último comando que tirou uma. Um comando que o adaptador não sabe ser uma leitura é capturado, então um script ou uma cadeia de `actions` que move a página é capturado. O primeiro comando de cada teste com uma linha no trace é capturado mesmo quando é uma leitura, então um teste que começa com leituras tem um quadro, e quando leituras vêm após a última captura de um teste, o fim do teste tira mais uma, marcada no momento dessa captura e substituindo-a. Em um app nativo, a captura é a captura de tela e o page source.

Sem um screencast enviado (um app nativo, Safari, Firefox), o filmstrip é construído a partir dessas capturas de tela, então um comando que não faz captura ainda pode fazer uma apenas para o filmstrip, sem captura de tela na linha e sem árvore A11y: cada comando emitido por um `WebDriverWait` que retorna (um polling que lança exceção, como `NoSuchElementException`, não faz nenhuma), e qualquer outra leitura depois que 200 ms (o intervalo de polling do adaptador JavaScript) tenham se passado desde o último quadro. A captura de fim de teste também é um quadro, então o filmstrip termina onde o teste terminou.

Além das linhas de comando, capturas de tela e seletores, console e rede descritos acima, o arquivo contém:

| No arquivo | Padrão | Desativar |
|---|---|---|
| DOM time-travel - o fluxo de mutações que o player reproduz passo a passo | ativado | - |
| Filmstrip denso - os quadros do screencast, levados para o trace em vez de um `.webm` | ativado | `DEVTOOLS_FILMSTRIP=0` |
| Árvore A11y e sobreposição de elementos - lidas ao lado de cada comando capturado, ao custo de duas idas e voltas extras cada | ativado | `DEVTOOLS_A11Y=0` |

O modo trace não codifica `.webm`, então não precisa de `ffmpeg` - os quadros *são* o filmstrip.

**A exportação é solicitada quando a execução termina, não quando o processo encerra** - o pytest a solicita em `sessionfinish` e o `disable()` de um script exporta antes de fechar o transporte, então o CI obtém o artefato, tenha ou não havido uma janela envolvida.

### Quantos arquivos, e quais manter {#how-many-archives-and-which-ones-to-keep}

Duas configurações decidem isso, e nenhuma delas tem significado fora do modo trace.

**Granularidade** - quantos arquivos a execução grava:

| `--devtools-trace-granularity` | Resultado |
|---|---|
| `session` (padrão) | Um arquivo para toda a execução. |
| `test` | Um arquivo por teste, cada um contendo apenas os próprios comandos, console, rede, mutações do DOM, árvores a11y e quadros de screencast daquele teste. |

Não há deliberadamente um valor `spec` aqui. O spec deste adaptador *é* o seu arquivo de teste, então um terceiro nome só poderia significar silenciosamente um dos dois acima.

**Política** - quais desses arquivos são mantidos:

| `--devtools-trace-policy` | Resultado |
|---|---|
| `on` (padrão) | Mantém tudo. |
| `retain-on-failure` | Mantém apenas o que falhou. |
| `retain-on-first-failure`, `on-first-retry`, `on-all-retries`, `retain-on-failure-and-retries` | Aceitos, mas hoje se comportam **exatamente como `retain-on-failure`**. |

Esses quatro últimos ainda não consideram retentativas, e vale a pena dizer isso claramente em vez de você descobrir por um arquivo que esperava: nada do que este adaptador envia carrega um número de tentativa, então um teste repetido sobrescreve seu próprio resultado anterior e a pergunta sobre retentativas simplesmente não pode ser feita. O backend registra essa degradação em vez de fingir o contrário. Escolha um deles apenas se quiser `retain-on-failure` sob um nome que terá mais significado no futuro.

As duas se combinam:

| Granularidade | Política | O que você obtém |
|---|---|---|
| `test` | `retain-on-failure` | Apenas os testes que falharam. |
| `session` | `retain-on-failure` | O arquivo da execução inteira, se algo nele falhou. |
| qualquer | `on` | Tudo. |

Cada arquivo mantido com granularidade `test` recebe o nome do seu teste (`trace-<test>-<hash>.zip`, com o hash tirado do nodeid do teste, para que dois casos parametrizados com o mesmo título não se sobrescrevam). Uma execução que não mantém nada não grava absolutamente nada, e essa é a ideia - os arquivos que restam são os que valem a pena abrir, e uma exportação recusada é a política funcionando, não uma falha.

Defina-as para uma execução:

```bash
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

Ou faça commit delas, para que um colaborador que clona o projeto capture da mesma forma sem precisar ser avisado:

```ini title="pytest.ini"
[pytest]
devtools_trace = true
devtools_trace_granularity = test
devtools_trace_policy = retain-on-failure
```

`[tool.pytest.ini_options]` no `pyproject.toml` aceita as mesmas chaves, e `pytest -o devtools_trace_policy=on tests/` sobrescreve uma delas para uma única execução sem editar o arquivo. Uma versão totalmente comentada - todas as configurações e todas as variáveis de ambiente, com a finalidade de cada uma - está no repositório em [`examples/selenium-py/pytest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py/pytest).

Um script simples passa as mesmas duas como argumentos nomeados:

```python title="login.py"
devtools.enable(trace_granularity='test', trace_policy='retain-on-failure')
```

**Nomear qualquer uma delas explicitamente seleciona o modo trace.** A flag de CLI, a opção ini e o argumento de `enable()` todos o implicam, já que uma política ou uma granularidade não significa nada no modo ao vivo, e respeitar uma sem o modo descartaria silenciosamente o que você pediu. `DEVTOOLS_TRACE_POLICY` e `DEVTOOLS_TRACE_GRANULARITY` deliberadamente **não** o fazem: uma variável exportada é ambiental e pode ter sido definida para outro script no mesmo shell, então mudar uma execução ao vivo para o modo trace com base nisso tiraria o dashboard que ninguém pediu para perder - combine-as com `DEVTOOLS_TRACE=1`. Uma execução que acaba ignorando uma configuração de trace exportada registra um aviso, em vez de deixar você perceber um arquivo que nunca apareceu.

No pytest, um valor explícito de `devtools_trace` tem precedência sobre essa implicação no seu próprio nível e abaixo, então `pytest -o devtools_trace=false` obtém uma execução ao vivo de um projeto cujo arquivo ini faz commit de uma política ou granularidade. A linha de comando (as flags `--devtools-trace*` e `-o`) é um nível, o arquivo ini é o próximo, e a primeira linha abaixo que se aplica decide:

| O modo trace é decidido por | Resultado |
|---|---|
| `--devtools-trace` | ativado |
| `-o devtools_trace=<bool>` | esse valor |
| `--devtools-trace-policy` / `--devtools-trace-granularity`, ou `-o` para qualquer um | ativado |
| `devtools_trace` no arquivo ini | esse valor |
| uma política ou granularidade no arquivo ini | ativado |
| `DEVTOOLS_TRACE` | lido por `enable()` quando nenhum dos anteriores decidiu |

Não existe flag para "trace desativado", então `-o devtools_trace=false` é como a linha de comando expressa isso. Uma política ou granularidade deixada sem o modo trace não tem efeito, não ativa a captura por si só, e a execução registra um aviso mencionando-a.

</TabItem>
</Tabs>

### Visualizando o trace {#viewing-the-trace}

Abra qualquer `.zip` de trace no player oficial — a mesma UI do DevTools em um modo **player** dedicado:

```bash
npx show-trace path/to/trace.zip      # em um projeto que instala o adaptador
npx show-trace test-results/          # uma pasta de zips por teste, listados por teste
pnpm show-trace path/to/trace.zip     # a partir do monorepo do devtools
```

O binário `show-trace` vem com `@wdio/selenium-devtools`, então está disponível em qualquer projeto que o instale — sem dependência extra. Um projeto Python não instala nenhum adaptador JavaScript, mas o mesmo player vem com o backend que o adaptador já busca para você: `npx -p @wdio/devtools-backend show-trace path/to/trace.zip`.

Como o adaptador Selenium captura o **fluxo de mutações do DOM** da página e um snapshot de elementos / acessibilidade por comando junto com cada captura de tela, um trace do Selenium aproveita todos os recursos do player — DOM time-travel, a aba A11y e a sobreposição de seleção de localizador, a aba Transcript com Copy-for-LLM, o aninhamento Cucumber Feature → Scenario → Step e a linha do tempo navegável. Um trace Python carrega o mesmo fluxo de mutações e o snapshot por ação (a leitura de elementos / a11y lá é exclusiva do modo trace, e ativada por padrão); o aninhamento Gherkin é o único item que não tem equivalente no pytest.

O trace usa um schema NDJSON portátil, então o mesmo `.zip` (ou diretório) também abre em outros visualizadores de trace compatíveis. Veja a página **[Trace Player](/docs/devtools/trace-player)** para o passo a passo completo.

Para abrir um trace sem instalar nada, ou para compartilhar um link para ele, use o [player hospedado](/docs/devtools/trace-player#hosted-player) em [trace.webdriver.io](https://trace.webdriver.io): ele processa o zip na aba do seu navegador e não envia nada, abre um zip a partir de uma URL com `?trace=<url>`, e um [link](/docs/devtools/trace-player#links) pode indicar a ação e a aba em que abrir.

## API pública {#public-api}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```js
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure(opts)             // define opções de runtime (veja acima)
DevTools.startTest(name, meta?)      // marca um limite de teste nomeado (apenas scripts Node simples)
DevTools.endTest('passed'|'failed'|'skipped'|'pending')
```

No Mocha / Jest / Cucumber, o plugin se conecta automaticamente ao ciclo de vida do runner, então você não precisa de `startTest` / `endTest` manualmente - chamá-los criaria linhas duplicadas.

</TabItem>
<TabItem value="python" label="Python">

```python
import selenium_devtools as devtools

devtools.enable()                     # conecta e instrumenta; idempotente
devtools.disable()                    # encerra; seguro chamar duas vezes
devtools.wait_for_dashboard_close()   # bloqueia até a janela ser fechada
devtools.get_capturer()               # o SessionCapturer ativo, ou None
devtools.dashboard_url()              # a URL em que o dashboard é servido
devtools.export_trace()               # grava o arquivo de trace agora (apenas modo trace)
```

`enable()` aceita `host` e `port` opcionais, além de argumentos nomeados:

```python
devtools.enable(trace=True)                            # grava um trace.zip; não abre janela
devtools.enable(trace=True, filmstrip=False)           # ... sem o filmstrip denso
devtools.enable(trace=True, a11y=False)                # ... sem a leitura de elementos / a11y por ação
devtools.enable(trace_granularity='test')              # ... um arquivo por teste (implica trace=True)
devtools.enable(trace_policy='retain-on-failure')      # ... mantém apenas o que falhou (implica trace=True)
```

`filmstrip` e `a11y` se aplicam apenas ao modo trace, e cada um é ativado por padrão (`DEVTOOLS_FILMSTRIP` / `DEVTOOLS_A11Y` definem o mesmo pelo ambiente). `trace` recorre a `DEVTOOLS_TRACE`. `trace_granularity` e `trace_policy` recorrem a `DEVTOOLS_TRACE_GRANULARITY` / `DEVTOOLS_TRACE_POLICY`, e passar qualquer um deles ativa o modo trace por si só - veja [Quantos arquivos, e quais manter](#how-many-archives-and-which-ones-to-keep). Um valor fora do conjunto aceito gera um aviso e recorre ao padrão, em vez de ser descoberto mais tarde como um arquivo ausente.

No pytest, o plugin controla tudo isso a partir de `--devtools` / `--devtools-trace` (ou da opção ini correspondente, ou `DEVTOOLS_ENABLE=1`), e os limites dos testes vêm dos próprios hooks do pytest - não há equivalente de `startTest` / `endTest` para chamar.

</TabItem>
</Tabs>

## Exemplos {#examples}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Exemplos funcionais ficam no diretório `examples/` no nível superior do repositório. Faça o build do workspace uma vez (`pnpm install && pnpm build`) e então execute a partir da raiz do repositório. `pnpm demo:selenium` executa o exemplo padrão (Cucumber); as variantes por runner são:

| Diretório | Runner | Comando |
|-----------|--------|---------|
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha | `pnpm --filter @wdio/selenium-devtools example:mocha` |
| [`examples/selenium-js/mocha/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mocha) | Mocha + allure-mocha | `pnpm --filter @wdio/selenium-devtools example:mocha:allure` |
| [`examples/selenium-js/jest/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/jest) | Jest | `pnpm --filter @wdio/selenium-devtools example:jest` |
| [`examples/selenium-js/cucumber/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/cucumber) | Cucumber | `pnpm demo:selenium` |
| [`examples/selenium-js/mobile/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-js/mobile) | Mocha no Appium | `pnpm demo:selenium:mobile` |

</TabItem>
<TabItem value="python" label="Python">

Os exemplos Python ficam em [`examples/selenium-py/`](https://github.com/webdriverio/devtools/tree/main/examples/selenium-py). Instale o adaptador e faça o build do workspace uma vez (`pnpm install && pnpm build`, para que o backend exista) e então execute a partir da raiz do repositório. As demos executam `python3` puro, então o adaptador precisa estar instalado nesse interpretador: `python3 -m venv .venv && source .venv/bin/activate && pip install -e packages/selenium-devtools-py`.

| Exemplo | O que mostra | Comando |
|---|---|---|
| `scripts/web_form.py` | A configuração de script simples com três linhas | `pnpm demo:python` |
| `scripts/login.py` | Um script mais longo: navegação, preenchimento de formulário, asserções | `pnpm demo:python:login` |
| `mobile/android/`, `mobile/ios/` | Appium: o app Relógio do Android, ou os Ajustes do iOS com `DEVTOOLS_MOBILE_PLATFORM=ios` (execute `pip install -r examples/selenium-py/requirements-mobile.txt` antes) | `pnpm demo:python:mobile` |
| `pytest/` | pytest com uma classe e um teste no nível do módulo, além de um `pytest.ini` que faz commit de `devtools = true` e comenta todas as outras configurações com o que fazem. Executa ao vivo; `DEVTOOLS_MODE=trace` o muda para um arquivo por teste com falha por meio do próprio `conftest.py` do exemplo (o adaptador em si não lê `DEVTOOLS_MODE`) | `pnpm demo:python:pytest` |

</TabItem>
</Tabs>

## Recursos {#features}

O adaptador Selenium oferece a mesma experiência de UI do DevTools que o WebdriverIO, em ambas as linguagens. Todos os recursos abaixo são capturados automaticamente, sem configuração por recurso — o `DevTools.configure({})` básico em JavaScript, ou `pytest --devtools` em Python. Console e rede são transmitidos pelos handlers BiDi do Selenium, com um fallback de coletor injetado em JavaScript. Os links levam à referência completa de cada recurso.

- **[Reexecução e visualização interativa de testes](/docs/devtools/wdio/interactive-test-rerunning)** - Pré-visualizações ao vivo do navegador, capturas de tela por comando e reexecução de testes/suítes com um clique
- **[Preserve & Rerun (Compare)](/docs/devtools/wdio/preserve-and-rerun)** - Tire um snapshot de um teste com falha, execute-o novamente e compare as duas execuções lado a lado
- **[Suporte a múltiplos frameworks](/docs/devtools/wdio/multi-framework-support)** - Detecta automaticamente Mocha, Jest, Cucumber ou um script simples em JavaScript; pytest ou um script simples em Python
- **[Logs do console](/docs/devtools/wdio/console-logs)** - Capture e inspecione a saída do console do navegador
- **[Logs de rede](/docs/devtools/wdio/network-logs)** - Monitore chamadas de API e atividade de rede
- **[Metadados](/docs/devtools/wdio/metadata)** - Capabilities da sessão, ambiente e tempos por sessão do navegador
- **[TestLens](/docs/devtools/wdio/testlens)** - Vá de qualquer comando para a linha do código-fonte que o disparou
- **[Screencast da sessão](/docs/devtools/wdio/screencast)** - Gravação automática de vídeo das sessões do navegador
- **Tempos de navegação** - Após cada comando de navegação, os tempos de load / DOM-ready / resposta, contagens de recursos, cookies e informações do documento são anexados à linha desse comando. O resumo da linha mostra o tempo de carregamento em milissegundos com duas casas decimais, como `246.40 ms`; os tempos com precisão total ficam nos dados de desempenho da linha
- **[Trace Mode](/docs/devtools/wdio/trace-mode)** - Captura headless que produz um `trace.zip` portátil (sem janela de UI), em ambas as linguagens, com divisão e retenção por teste em ambas (`traceGranularity` / `tracePolicy` em JavaScript; `--devtools-trace-granularity` / `--devtools-trace-policy` em Python). `screenshot` / `video` por teste e o anexo inline no Allure continuam exclusivos do JavaScript; veja [Modo trace](#trace-mode)

Em JavaScript, o screencast é o único recurso com opções próprias (veja [Opções de configuração](#configuration-options)):

```js
DevTools.configure({ screencast: { enabled: true, quality: 70, maxWidth: 1280, maxHeight: 720 } })
```

Em Python, a própria saída da execução também chega à aba Console: registros do `logging` do Python (do selenium e do adaptador) e a saída de `print()` do teste, que é duplicada para que seu terminal continue a exibi-la.

Em Python, o screencast não precisa de configuração: o Chrome transmite quadros via CDP, outros navegadores recorrem à captura de tela de cada comando, e codificar o `.webm` requer `ffmpeg` no `PATH`. No modo trace, os mesmos quadros se tornam o filmstrip denso do arquivo em vez de um `.webm`, então nada é codificado e o `ffmpeg` não é necessário; sem um fluxo enviado, esse filmstrip é construído a partir das capturas de tela dos comandos capturados, mais pollings de espera e leituras no máximo a cada 200 ms (veja [Modo trace](#trace-mode)).

## Como funciona {#how-it-works}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

O plugin modifica os protótipos `Builder`, `WebDriver` e `WebElement` do `selenium-webdriver` no momento do import:

- **`Builder.build()`** - após a construção, o driver é registrado no capturador de sessão e o backend do DevTools é iniciado em um processo filho desanexado.
- **Todo método público de `WebDriver` / `WebElement`** - envolvido com captura de comandos (args + resultado + captura de tela + origem da chamada).
- **`WebDriver.quit()`** - um hook de limpeza aguardado finaliza a codificação do screencast, o buffer do WebSocket e os metadados finais antes que o quit original seja executado.

Quando o BiDi está disponível (Chrome ≥114), logs do console, exceções JavaScript e eventos de rede são transmitidos diretamente pelos handlers BiDi do Selenium. Caso contrário, o plugin recorre a um script coletor injetado no lado do navegador, então uma sessão do Safari ou do Appium ainda lista todas as requisições, a partir de duas fontes da própria página. Uma chamada `fetch` / `XMLHttpRequest` passa pelo patch do coletor e carrega seu método, cabeçalhos, status e corpo. Todo outro carregamento (o documento, scripts, estilos, imagens, fontes) vem do buffer de Resource Timing da página com seu tempo e tamanho, mas sem cabeçalhos ou corpo e, no Safari, sem status; a aba Network indica isso em cada linha desse tipo.

Um `driver.wait()` é uma única linha nomeada conforme o que aguardou, com os comandos emitidos por sua condição aninhados abaixo dela, em vez de uma linha por polling; veja [Esperas](/docs/devtools/wdio/trace-mode#waits).

O coletor do lado da página é registrado no início do documento via BiDi (`script.addPreloadScript`), então toda página se instrumenta antes que qualquer script próprio seja executado; sem BiDi, ele recorre a injetar um `<script>` após cada navegação. Ele grava o **fluxo de mutações do DOM** da página e um snapshot de elementos / acessibilidade por comando, então um trace contém o suficiente para reconstruir o DOM ao vivo em cada passo (mapeamento por navegação) — é isso que alimenta o DOM time-travel e a aba A11y do player, em vez de um replay apenas com capturas de tela.

</TabItem>
<TabItem value="python" label="Python">

Não há protótipos para modificar, então o adaptador Python envolve o único método pelo qual todo comando passa, além do loop de espera do selenium:

- **`WebDriver.execute()`** - o único ponto de passagem de todos os comandos. Os métodos de elemento também delegam a ele (`self._parent.execute`), então `click`, `send_keys` e `text` são capturados pelo mesmo wrapper sem tocar nas classes de elemento.
- **`WebDriverWait.until()` / `until_not()`** - uma espera é um loop do lado do cliente que o `execute` vê apenas como seus pollings, então ela também é modificada: torna-se uma única linha nomeada conforme o que aguardou, com os comandos emitidos por sua condição aninhados abaixo dela, e uma espera que expira é uma linha com falha contendo a `TimeoutException`. Veja [Esperas](/docs/devtools/wdio/trace-mode#waits).
- **Configuração da sessão** - no primeiro comando real, o driver é registrado, os metadados são enviados, e o BiDi, o coletor e o screencast são preparados.
- **`quit()`** - interceptado antes que a sessão seja encerrada, para que o screencast seja codificado e os quadros finais descarregados enquanto o driver ainda existe.

Console, exceções JavaScript e rede são transmitidos pela camada BiDi do selenium (4.44+), que o adaptador ativa para você injetando a capability `webSocketUrl` na requisição `newSession`. Onde o driver não expõe BiDi algum (Safari, e toda sessão servida pelo Appium), o coletor injetado na página preenche a aba Network, a partir de duas fontes da própria página. Uma chamada `fetch` / `XMLHttpRequest` passa pelo seu patch e carrega método, cabeçalhos, status e corpo. Todo outro carregamento vem do buffer de Resource Timing do documento com seu tempo e tamanho, mas sem cabeçalhos ou corpo e, no Safari, sem status.

O **fluxo de mutações do DOM** vem do mesmo coletor do lado do navegador que o JavaScript, registrado no início do documento via BiDi, para que uma página se instrumente antes que qualquer script próprio seja executado. Com o BiDi desativado (`DEVTOOLS_BIDI=0`), o coletor é injetado por documento com um `<script>`. No Chrome, o screencast é enviado pelo navegador por um websocket CDP próprio — separado do canal de comandos da sessão, o que torna seguro um fluxo real de quadros quando uma sessão do Selenium não é thread-safe.

</TabItem>
</Tabs>

## Mobile (Appium) {#mobile-appium}

Sessões do Appium são capturadas no modo ao vivo e no modo trace, em ambas as linguagens. Uma sessão de navegador mobile é capturada como uma de desktop; um app nativo obtém comandos, capturas de tela e dados de elementos a partir da árvore XML da plataforma, sem DOM: no modo trace, a lista de elementos e a árvore de acessibilidade de cada ação são construídas a partir do page source do app, lido ao lado de sua captura de tela, o que no iOS é a maior parte do custo da captura. O adaptador Python envia o page source para o backend do dashboard, que os constrói quando grava o trace. Este adaptador decide a partir das capabilities de inicialização, então a parte webview de um app híbrido é capturada como se ainda fosse nativa (apenas o serviço do WebdriverIO acompanha as trocas de contexto).

Experimente com `pnpm demo:selenium:mobile` (JavaScript) ou `pnpm demo:python:mobile` (Python), executados a partir da raiz de um checkout com build do repositório devtools (passos de configuração em [Executando um exemplo](/docs/devtools/mobile#running-an-example)). `DEVTOOLS_MOBILE_PLATFORM=ios` executa o spec de iOS, e `DEVTOOLS_MOBILE=web` controla o próprio navegador do dispositivo. Os pré-requisitos estão em [`examples/MOBILE.md`](https://github.com/webdriverio/devtools/blob/main/examples/MOBILE.md); veja a [página Mobile Testing](/docs/devtools/mobile) para a referência mobile completa. A rede de um app nativo é capturada quando a sessão define `appium:intercept: true` e o Appium executa o plugin appium-interceptor; veja [Rede de app nativo](/docs/devtools/mobile#native-app-network).

## Limitações {#limitations}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

| Limitação | Detalhe |
|-----------|--------|
| Rerun de passo folha no Cucumber | O filtro `--name` do Cucumber tem como alvo cenários, não passos Gherkin individuais. O rerun por passo do dashboard fica desativado no Cucumber. |
| Ressalva do modo headless | `headless: true` injeta `--headless=old`; `--headless=new` produz quadros CDP totalmente pretos no screencast. |
| Viewport inicial | O iframe de snapshot do dashboard usa 1280×800 até que a primeira navegação seja concluída e o coletor do lado do navegador informe o viewport real. |
| Workers paralelos | Os processos worker do Jest/Vitest carregam o plugin individualmente e reportam como execuções separadas, então o dashboard mantém apenas o estado do worker mais recente. Execute em série (`--runInBand`) para ter uma única execução no dashboard. |
| Safari no modo ao vivo | O Safari entrega entradas sintetizadas apenas à sua janela em primeiro plano e ainda reporta sucesso, então uma entrada emitida enquanto outra janela está na frente não chega a lugar nenhum. No Safari, o plugin abre o dashboard atrás do navegador e traz a janela da própria sessão para a frente antes de cada clique em elemento, entrada de teclas, clear ou submit. O modo trace não abre janela e não é afetado. |

</TabItem>
<TabItem value="python" label="Python">

| Limitação | Detalhe |
|-----------|--------|
| Sem captura de tela, vídeo ou anexo no Allure por teste | **Arquivos de trace** por teste são suportados (`--devtools-trace-granularity test`), mas as opções `screenshot` e `video` por teste do adaptador JavaScript e seu anexo inline via `allure-js-commons` não têm equivalente em Python - os arquivos são os artefatos. |
| Retenção com retentativas é degradada | `retain-on-first-failure`, `on-first-retry`, `on-all-retries` e `retain-on-failure-and-retries` são aceitos, mas se comportam exatamente como `retain-on-failure`: nada do que é enviado carrega um número de tentativa, então um teste repetido sobrescreve seu próprio resultado anterior. O backend registra a degradação. |
| Node é necessário em todos os modos | O backend é uma aplicação Node - ele serve o coletor da página, transporta o fluxo de eventos e constrói o arquivo de trace - então Node.js 22.23.4+, 24.22.1+ ou 26.15.1+ precisa estar presente mesmo no modo trace, em que nenhuma janela é aberta. O adaptador o encontra ou inicia para você. |
| As opções do navegador são suas | Não há opção `headless`; configure o Chrome pelo próprio objeto `Options` do selenium, como faria normalmente. |
| Vídeo no modo ao vivo requer ffmpeg | Sem `ffmpeg` no `PATH`, a codificação do `.webm` é ignorada com um aviso em vez de um erro. O modo trace não codifica nenhum - seus quadros vão para o filmstrip - então nunca precisa de ffmpeg. |

</TabItem>
</Tabs>