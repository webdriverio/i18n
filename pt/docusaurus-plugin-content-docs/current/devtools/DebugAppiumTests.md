---
id: debug-appium-tests
title: Depurar testes Appium
description: "Grave a execução de um teste Appium passo a passo, com uma captura de tela e a árvore de elementos do app após cada passo que altera a tela, e reproduza-a depois de uma falha, no Android e no iOS, na sua máquina e no CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Um teste Appium que falha informa um erro, como um `NoSuchElementError` ou uma espera que expirou, mas não o que a tela mostrava nem quais elementos estavam nela naquele momento. O [WebdriverIO DevTools](/docs/devtools) grava a execução de um teste Appium passo a passo: cada comando com seus argumentos e resultado e, após cada comando que pode alterar a tela (um toque, uma digitação, um deslize), uma captura de tela e, em um app nativo, a árvore de elementos que o app tinha naquele ponto. Você reproduz a gravação após a execução, assim pode ver por que um teste falhou sem executá-lo novamente. Funciona com WebdriverIO, Selenium (JavaScript), Nightwatch e Python com o cliente Appium, no Android e no iOS, para apps nativos, apps híbridos e navegadores móveis. Ele roda na sua máquina e no seu CI, e a gravação é um arquivo que você guarda.

## O que uma gravação contém {#what-a-recording-contains}

| Sessão | Cada passo tem |
| --- | --- |
| **App nativo** | o comando, sua captura de tela e a árvore de elementos e a árvore de acessibilidade lidas a partir do page source do app |
| **Navegador móvel** (Chrome no Android, Safari no iOS) | o comando, sua captura de tela, o DOM da página, o console e as requisições de rede |
| **App híbrido** | passos nativos como um app. No WebdriverIO, passos de webview como uma página, sem dados de elementos por passo; os outros adaptadores gravam os passos de webview como nativos |

Um app nativo não tem DOM nem console, e o Appium não fornece eventos de rede. Para listar as requisições de um app Android nativo, adicione o plugin appium-interceptor conforme descrito em [Native app network](/docs/devtools/mobile#native-app-network). A página [Mobile Testing](/docs/devtools/mobile) tem a lista completa do que cada adaptador captura.

## Configurar o DevTools {#set-up-devtools}

A configuração abaixo grava em **modo trace**: ela gera um trace reproduzível por teste e mantém apenas os testes que falharam (o Nightwatch gera um por sessão e mantém todos). É no modo trace que os passos nativos obtêm sua árvore de elementos. Inicie o Appium como de costume; os exemplos assumem que ele escuta em `127.0.0.1:4723`.

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npm install @wdio/devtools-service --save-dev
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    hostname: '127.0.0.1',
    port: 4723,
    capabilities: [{
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:app': '/path/to/app.apk',
        'wdio:enforceWebDriverClassic': true
    }],
    services: [
        ['devtools', { mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure' }]
    ]
}
```

`'wdio:enforceWebDriverClassic': true` é necessário porque o suporte a BiDi do Appium não implementa todos os comandos que o DevTools usa. Todas as opções estão na página [WebdriverIO DevTools](/docs/devtools/wdio).

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npm install @wdio/selenium-devtools --save-dev
```

Configure o adaptador em um módulo que seus arquivos de teste importam antes de criar um driver:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

DevTools.configure({
    mode: 'trace',
    traceGranularity: 'test',
    tracePolicy: 'retain-on-failure'
})
```

```js title="test/app.test.js"
import './devtools.js'
import { Builder, By } from 'selenium-webdriver'

describe('app', function () {
    let driver

    before(async function () {
        driver = await new Builder()
            .usingServer('http://127.0.0.1:4723')
            .withCapabilities({
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            })
            .build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('opens the login screen', async function () {
        await driver.findElement(By.xpath('//*[@content-desc="Login"]')).click()
    })
})
```

Mocha, Jest e Cucumber funcionam sem configuração adicional. Todas as opções estão na página [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npm install @wdio/nightwatch-devtools --save-dev
```

```js title="nightwatch.conf.cjs"
const nightwatchDevtools = require('@wdio/nightwatch-devtools').default

module.exports = {
    selenium: {
        start_process: false,
        use_appium: true,
        host: '127.0.0.1',
        port: 4723,
        default_path_prefix: ''
    },
    test_settings: {
        default: {
            desiredCapabilities: {
                browserName: null,
                platformName: 'Android',
                'appium:automationName': 'UiAutomator2',
                'appium:app': '/path/to/app.apk'
            },
            globals: nightwatchDevtools({ mode: 'trace', bidi: false })
        }
    }
}
```

Defina `browserName: null` para um app nativo; caso contrário, o Nightwatch preenche com Firefox. Isso gera um trace por sessão; traces por teste e retenção são descritos em [Debug Nightwatch Tests](/docs/devtools/debug-nightwatch-tests). Todas as opções estão na página [Nightwatch DevTools](/docs/devtools/nightwatch).

</TabItem>
<TabItem value="python" label="Python">

```sh
pip install selenium-devtools-py Appium-Python-Client
selenium-devtools install-backend
```

Com o pytest, nada precisa ser adicionado aos seus arquivos de teste. Um teste Appium comum:

```python title="tests/test_app.py"
import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy


@pytest.fixture
def driver():
    options = UiAutomator2Options()
    options.app = "/path/to/app.apk"
    driver = webdriver.Remote("http://127.0.0.1:4723", options=options)
    yield driver
    driver.quit()


def test_open_login(driver):
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Login").click()
```

As opções de trace vão na linha de comando, na próxima seção. O adaptador requer Python 3.10+ e Node.js no `PATH` para o gravador de traces. Todas as opções estão na página [Selenium DevTools](/docs/devtools/selenium).

</TabItem>
</Tabs>

Para iOS, use `'appium:automationName': 'XCUITest'` e o `.app` ou o bundle id do seu app. A configuração do dispositivo, as versões dos drivers e o Appium 3 ou 4 são abordados em [Prerequisites](/docs/devtools/mobile#prerequisites).

## Reproduzir passo a passo um teste Appium que falhou {#replay-a-failed-appium-test-step-by-step}

Execute o teste que falha:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx wdio run wdio.conf.ts --spec test/specs/app.e2e.ts
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx mocha --timeout 120000 test/app.test.js
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx nightwatch tests/app.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/test_app.py
```

</TabItem>
</Tabs>

O trace de cada teste que falhou é gravado em uma pasta `test-results/`: ao lado da sua configuração do WebdriverIO (ou dentro de `outputDir`, se você definir um), e ao lado dos arquivos de teste para os outros adaptadores. Com os exemplos acima, abra-o no trace player a partir da raiz do projeto:

<Tabs groupId="devtools-appium">
<TabItem value="wdio" label="WebdriverIO" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="selenium" label="Selenium (JavaScript)">

```sh
npx show-trace test/test-results/
```

</TabItem>
<TabItem value="nightwatch" label="Nightwatch">

```sh
npx show-trace tests/test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace tests/test-results/
```

</TabItem>
</Tabs>

O player enquadra a gravação no dispositivo em que ela foi executada:

![A test of Android's Clock app in the trace player: the test's Appium commands on the left, the phone's screen in the middle, and the test code beside it](/img/devtools/mobile-tests.gif)

Em seguida:

1. Selecione o teste que falhou. Seus comandos Appium são listados abaixo dele na ordem em que foram executados, e aquele que falhou é marcado.
2. Avance pelos comandos, ou arraste ao longo da linha do tempo abaixo da tela. A tela mostra a captura feita após o comando selecionado. Leituras, esperas e buscas de elementos não fazem captura própria: elas mostram a do último comando que poderia alterar a tela. Portanto, uma espera que expirou mostra o app como estava quando a espera começou, não quando ela desistiu.
3. Use os painéis na borda direita para encontrar a causa:

| Você quer saber | Consulte |
| --- | --- |
| O erro e a linha que o lançou | **Errors**, depois **Source** para ver o código do teste |
| Se o elemento que você procurava estava na tela, e com qual id ou label | **A11y**, a árvore de elementos do app no comando selecionado |
| Com quais argumentos o comando foi chamado e o que retornou | **Log** |
| Quais requisições o app fez (navegador móvel, ou um app Android nativo com appium-interceptor) | **Network** |

Um seletor que falha com "element not found" enquanto a captura de tela mostra o elemento geralmente significa que o id, o label ou o texto do elemento difere do seletor; a aba **A11y** mostra o que o app realmente expõe. Os locators ali aparecem no formato do Appium, como `android=new UiSelector()…` ou `-ios predicate string:…`.

Para abrir um trace sem instalar nada, arraste a pasta para [trace.webdriver.io](https://trace.webdriver.io); o arquivo é lido na aba do seu navegador e não é enviado a lugar algum.

## Reproduzir um teste que falha apenas no CI {#replay-a-test-that-fails-only-in-ci}

A mesma configuração funciona no CI, onde nenhuma janela pode ser aberta. Envie as pastas `test-results/` como um artefato de build e abra-o como acima; com `retain-on-failure`, uma execução bem-sucedida não deixa nada para enviar. No GitHub Actions:

```yaml title=".github/workflows/test.yml"
      - name: Upload DevTools traces
        if: ${{ !cancelled() }}
        uses: actions/upload-artifact@v4
        with:
          name: devtools-traces
          path: |
            **/test-results/
            !**/node_modules/**
          if-no-files-found: ignore
```

Adicione [secrets](/docs/devtools/dashboard#secret-redaction) para senhas, tokens de API e outros valores antes de compartilhar um trace.

## Depurar um teste Appium instável {#debug-a-flaky-appium-test}

Um teste instável (flaky) falha em uma execução e passa na seguinte, muitas vezes porque um elemento ainda não estava na tela, uma animação ainda estava em andamento ou o teclado cobria o alvo. Mantenha a tentativa que falhou ao lado de uma que passou e compare seus passos.

Com WebdriverIO ou Selenium no Mocha, repita os testes que falharam uma vez e altere a política para manter todo teste que precisou de uma nova tentativa:

```ts
{ mode: 'trace', traceGranularity: 'test', tracePolicy: 'retain-on-failure-and-retries' }
```

Cada tentativa gera sua própria pasta, com o sufixo `-retry1` na nova tentativa. Abra as duas e encontre o primeiro passo em que as capturas de tela ou a árvore de elementos diferem. Os adaptadores de Python e Nightwatch não sabem qual tentativa estão gravando, então mantenha todos os traces nas execuções em que você investiga a instabilidade: `--devtools-trace-policy on` no pytest. A configuração do Nightwatch acima já mantém todos os traces.

## Acompanhar uma execução ao vivo {#watch-a-run-live}

Omita `mode: 'trace'` (ou as opções `--devtools-trace-*` no pytest, passando `--devtools` em seu lugar) para abrir o painel do DevTools enquanto o teste é executado. Ele mostra cada comando e sua captura de tela à medida que acontecem. A árvore de elementos por passo é gravada apenas no modo trace.

## Entregar uma falha a um agente de código {#hand-a-failure-to-a-coding-agent}

Todo trace contém `transcript.md`, um resumo em Markdown dos comandos do teste com seus seletores, valores e erros. Aponte seu agente para o trace do teste que falhou e peça que ele leia `transcript.md` primeiro, ou clique em **Copy** na aba **Transcript** do player. [AI Agents](/docs/ai-agents) aborda o restante dessa configuração.

## Próximos passos {#next-steps}

- [Mobile Testing](/docs/devtools/mobile): o que cada adaptador captura no Android e no iOS, rede de apps nativos e os exemplos móveis executáveis.
- [Trace Mode](/docs/devtools/wdio/trace-mode): todas as opções de trace, incluindo granularidade e retenção.
- [Trace Player](/docs/devtools/trace-player): as abas do player, os atalhos de teclado e os links compartilháveis.