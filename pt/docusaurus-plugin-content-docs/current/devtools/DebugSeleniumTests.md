---
id: debug-selenium-tests
title: Depurar Testes Selenium
description: "Depure testes Selenium WebDriver em JavaScript ou Python com pytest reproduzindo a página, a captura de tela, as requisições de rede e a saída do console de cada comando, na sua máquina e no CI."
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Um teste Selenium que falha fornece um stack trace, como uma `NoSuchElementException` ou uma espera que excedeu o tempo limite, mas não mostra como a página estava, qual requisição falhou ou o que o console do navegador dizia naquele momento. O [WebdriverIO DevTools](/docs/devtools) registra tudo isso para cada comando WebDriver de um teste Selenium, em JavaScript (Mocha, Jest, Cucumber ou um script simples) e Python (pytest ou um script simples). Use o **modo ao vivo** para observar um teste com falha, inspecionar cada etapa e executá-lo novamente na sua máquina, e o **modo trace** para manter um arquivo reproduzível de cada falha no CI. Você não precisa reescrever seus testes nem migrar para o WebdriverIO.

## Depurar um teste Selenium com falha em Python com pytest {#debug-a-failing-selenium-test-in-python-with-pytest}

Usuários de Python instalam o `selenium-devtools-py` a partir do PyPI, e não o pacote npm `@wdio/selenium-devtools`. O ciclo completo tem três comandos, e seus arquivos de teste permanecem como estão:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
pytest --devtools tests/test_login.py
```

`--devtools` abre o painel enquanto os testes são executados. No CI, adicione `--devtools-trace-granularity test --devtools-trace-policy retain-on-failure` em vez disso para manter um trace reproduzível de cada teste com falha. Escolha **Python** nas abas abaixo para ver os detalhes de cada etapa.

## Configurar o DevTools {#set-up-devtools}

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Instale o adaptador:

```sh
npm install @wdio/selenium-devtools --save-dev
```

Importe-o no topo do seu arquivo de teste. Com Mocha, Jest e Cucumber, essa única linha é toda a configuração necessária; o adaptador encontra o runner e seus testes por conta própria.

```js title="test/login.test.js"
import '@wdio/selenium-devtools'
import { strict as assert } from 'node:assert'
import { Builder, By, until } from 'selenium-webdriver'

describe('login', function () {
    let driver

    before(async function () {
        driver = await new Builder().forBrowser('chrome').build()
    })

    after(async function () {
        await driver?.quit()
    })

    it('logs in with valid credentials', async function () {
        await driver.get('https://the-internet.herokuapp.com/login')
        await driver.findElement(By.id('username')).sendKeys('tomsmith')
        await driver.findElement(By.id('password')).sendKeys('SuperSecretPassword!')
        await driver.findElement(By.css('button[type="submit"]')).click()
        const flash = await driver.wait(until.elementLocated(By.id('flash')), 10000)
        assert.match(await flash.getText(), /You logged into a secure area/)
    })
})
```

O adaptador requer Node.js 22.23.4+, 24.22.1+ ou 26.15.1+ e `selenium-webdriver` 4.8 ou posterior. As configurações para Jest, Cucumber e script simples estão na página [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
<TabItem value="python" label="Python">

Instale o adaptador e, depois, o backend do painel uma única vez:

```sh
pip install selenium-devtools-py
selenium-devtools install-backend
```

Com pytest, nada precisa ser adicionado aos seus arquivos de teste. Este é um teste Selenium comum:

```python title="tests/test_login.py"
import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


@pytest.fixture
def driver():
    driver = webdriver.Chrome()
    yield driver
    driver.quit()


def test_login(driver):
    driver.get("https://the-internet.herokuapp.com/login")
    driver.find_element(By.ID, "username").send_keys("tomsmith")
    driver.find_element(By.ID, "password").send_keys("SuperSecretPassword!")
    driver.find_element(By.CSS_SELECTOR, 'button[type="submit"]').click()
    flash = WebDriverWait(driver, 10).until(EC.visibility_of_element_located((By.ID, "flash")))
    assert "You logged into a secure area" in flash.text
```

O adaptador requer Python 3.10+, `selenium>=4.44` e Node.js 22.23.4+, 24.22.1+ ou 26.15.1+ no `PATH`, porque o backend do painel é uma aplicação Node. A configuração para script simples está na página [Selenium DevTools](/docs/devtools/selenium#setup).

</TabItem>
</Tabs>

## Depurar um teste com falha na sua máquina {#debug-a-failing-test-on-your-machine}

Execute o teste que falha:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx mocha --timeout 60000 test/login.test.js
```

</TabItem>
<TabItem value="python" label="Python">

```sh
pytest --devtools tests/test_login.py
```

</TabItem>
</Tabs>

O painel do DevTools abre em uma nova janela do navegador e é preenchido à medida que o teste é executado. Quando a execução termina:

1. Selecione o teste com falha na barra lateral. A lista **Actions** mostra seus comandos WebDriver na ordem em que foram executados, e o que falhou fica marcado.
2. Selecione um comando. O painel do navegador mostra a página como estava após aquele comando, para que você possa ver se o elemento que estava aguardando estava lá, oculto ou coberto.
3. Use as abas inferiores para encontrar a causa:

| Você quer saber | Veja em |
| --- | --- |
| O erro e a linha que o gerou | **Errors**, depois **Source** para ver o código do teste |
| Com quais argumentos o comando selecionado foi chamado e o que ele retornou | **Log** |
| Se uma chamada de API falhou ou retornou algo inesperado | **Network**, depois selecione uma requisição para ver seus cabeçalhos, status e tempos |
| Se a aplicação registrou um erro ou lançou uma exceção | **Console** |

4. Corrija o teste ou a aplicação e clique em ▶ na linha do teste para executar novamente apenas esse teste. A nova execução inicia um processo novo, então executa seu código editado, e reporta na mesma janela.

As asserções, de `node:assert` em JavaScript e `assert` simples com pytest, são linhas próprias que trazem os valores esperado e real, de modo que um valor incorreto aparece na lista ao lado dos comandos que o leram.

## Depurar um teste que passa localmente, mas falha no CI {#debug-a-test-that-passes-locally-but-fails-in-ci}

O CI não tem uma tela para abrir um painel, então grave um trace em vez disso e mantenha apenas os testes que falharam.

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Configure o adaptador uma vez em um módulo que seus arquivos de teste importam, e mude para o modo trace apenas no CI:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure'
    })
}
```

Em cada arquivo de teste, importe esse módulo no lugar de `@wdio/selenium-devtools`:

```js title="test/login.test.js"
import './devtools.js'
import { Builder, By, until } from 'selenium-webdriver'
// ... the rest of the test as above
```

O módulo é executado uma única vez, independentemente de quantos arquivos de teste o importem, e antes de o primeiro driver ser criado, que é quando o adaptador lê suas opções.

</TabItem>
<TabItem value="python" label="Python">

Passe as opções de trace na linha de comando do CI. Especificar uma granularidade ou uma política ativa o modo trace por si só:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy retain-on-failure tests/
```

</TabItem>
</Tabs>

Os traces são gravados em uma pasta `test-results/` ao lado dos arquivos de teste. Um teste que passa não grava nada, então uma execução bem-sucedida não deixa nada para enviar. Envie as pastas como um artefato de build. No GitHub Actions:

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

Para abrir os traces, baixe o artefato, descompacte-o e execute:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

```sh
npx show-trace test-results/
```

</TabItem>
<TabItem value="python" label="Python">

```sh
npx -p @wdio/devtools-backend show-trace test-results/
```

</TabItem>
</Tabs>

O [trace player](/docs/devtools/trace-player) lista cada teste com seu resultado, com as falhas primeiro. Ele tem as mesmas abas do painel, além de viagem no tempo pelo DOM, a aba **A11y** e a sobreposição de elementos, que copiam um localizador funcional para qualquer elemento que o teste tocou, e uma filmstrip navegável da execução. Para abrir um trace sem instalar nada, arraste a pasta para [trace.webdriver.io](https://trace.webdriver.io); o arquivo é lido na aba do seu navegador e não é enviado para lugar nenhum.

Por padrão, os traces mascaram campos de senha e os cabeçalhos `Authorization`, `Cookie` e `Set-Cookie`. Adicione [secrets](/docs/devtools/dashboard#secret-redaction) para outros valores, como tokens de API, antes de compartilhar um trace: a opção `secrets` em JavaScript, `--devtools-secret-env <NAME>` com pytest.

## Depurar um teste instável {#debug-a-flaky-test}

Um teste instável (flaky) falha em uma execução e passa na seguinte. Compare as duas execuções em vez de ler dois logs lado a lado.

Na sua máquina, passe o mouse sobre a linha do teste com falha e clique no ícone de inseto com play ao lado de ▶. O [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) mantém a execução com falha, executa o teste novamente e abre a aba **Compare** com as duas execuções alinhadas comando por comando, incluindo seu console e rede. O primeiro comando em que elas diferem é destacado. Isso funciona tanto para JavaScript quanto para Python.

No CI, repita os testes com falha e mantenha o trace de cada teste que precisou de uma nova tentativa:

<Tabs groupId="devtools-language">
<TabItem value="node" label="JavaScript" default>

Altere a política em `test/devtools.js` da seção anterior:

```js title="test/devtools.js"
import { DevTools } from '@wdio/selenium-devtools'

if (process.env.CI) {
    DevTools.configure({
        mode: 'trace',
        traceGranularity: 'test',
        tracePolicy: 'retain-on-failure-and-retries'
    })
}
```

Em seguida, execute o Mocha com novas tentativas:

```sh
npx mocha --retries 1 --timeout 60000 test/
```

Cada tentativa grava sua própria pasta, com o sufixo `-retry1` na nova tentativa, para que você possa abrir a tentativa com falha ao lado da que passou. A retenção com reconhecimento de novas tentativas é verificada com o Mocha; as outras políticas estão listadas em [Retention](/docs/devtools/wdio/trace-mode#retention--tracepolicy).

</TabItem>
<TabItem value="python" label="Python">

O adaptador Python não sabe qual tentativa de um teste está gravando, então as políticas com reconhecimento de novas tentativas se comportam como `retain-on-failure`: um teste que falhou e depois passou em uma nova tentativa não é mantido. Para capturar uma instabilidade no CI, mantenha o trace de todos os testes nas execuções em que você a está investigando:

```sh
pytest --devtools-trace-granularity test --devtools-trace-policy on tests/
```

</TabItem>
</Tabs>

## Repassar uma falha para um agente de programação {#hand-a-failure-to-a-coding-agent}

Todo trace contém `transcript.md`, um resumo em Markdown dos comandos do teste com seus seletores, valores e erros. Indique ao seu agente o trace do teste com falha e peça que ele leia `transcript.md` primeiro, ou clique em **Copy** na aba **Transcript** do player para colar a transcrição e os erros da falha em um chat.

## Solução de problemas {#troubleshooting}

**`Chrome binary not found. Open manually: <url>`** (JavaScript). O adaptador não conseguiu encontrar o Chrome para abrir a janela do painel. A execução continua; abra a URL exibida em qualquer navegador.

**A janela do painel tenta abrir no CI.** Use o modo trace no CI, como mostrado acima. Para manter o modo ao vivo sem uma janela, defina `openUi: false` em `DevTools.configure()` (JavaScript) ou `DEVTOOLS_OPEN=0` (Python).

**Uma execução em Python não captura nada.** A captura é opcional: passe `--devtools` ou `--devtools-trace`, ou defina `devtools = true` na sua configuração do pytest. Verifique se o Node.js está no `PATH`, já que o backend também é necessário no modo trace, e execute `selenium-devtools backend-path` para ver se o backend está instalado.

**Aparecem duas linhas para um único teste.** `DevTools.startTest()` e `DevTools.endTest()` são apenas para scripts simples. Com Mocha, Jest ou Cucumber, o adaptador já sabe onde cada teste começa e termina; remova as chamadas.

## Próximos passos {#next-steps}

- [Selenium DevTools](/docs/devtools/selenium): todas as opções para JavaScript e Python, e as configurações para Jest, Cucumber e script simples.
- [Trace Mode](/docs/devtools/wdio/trace-mode): o que um trace contém e como a granularidade e a retenção funcionam.
- [Trace Player](/docs/devtools/trace-player): as abas do player, atalhos de teclado e links compartilháveis.
- [Mobile Testing](/docs/devtools/mobile): depure testes Appium no Android e iOS.
- [Allure Integration](/docs/devtools/allure): anexe traces a um relatório Allure.