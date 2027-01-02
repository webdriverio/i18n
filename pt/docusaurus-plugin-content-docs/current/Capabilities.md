---
id: capabilities
title: Capacidades
description: "Defina capacidades para escolher o navegador ou ambiente móvel em que seus testes são executados, incluindo capacidades personalizadas de fornecedores e casos de uso especiais."
---

Uma capacidade (capability) é uma definição para uma interface remota. Ela ajuda o WebdriverIO a entender em qual navegador ou ambiente móvel você deseja executar seus testes. As capacidades são menos cruciais ao desenvolver testes localmente, pois na maioria das vezes você os executa em uma única interface remota, mas se tornam mais importantes ao executar um grande conjunto de testes de integração em CI/CD.

:::info

O formato de um objeto de capacidade é bem definido pela [especificação WebDriver](https://w3c.github.io/webdriver/#capabilities). O testrunner do WebdriverIO falhará antecipadamente se as capacidades definidas pelo usuário não estiverem de acordo com essa especificação.

:::

## Capacidades Personalizadas {#custom-capabilities}

Embora a quantidade de capacidades com definição fixa seja muito pequena, qualquer um pode fornecer e aceitar capacidades personalizadas que são específicas do driver de automação ou da interface remota:

### Extensões de Capacidades Específicas de Navegadores {#browser-specific-capability-extensions}

- `goog:chromeOptions`: extensões do [Chromedriver](https://chromedriver.chromium.org/capabilities), aplicáveis apenas para testes no Chrome
- `moz:firefoxOptions`: extensões do [Geckodriver](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html), aplicáveis apenas para testes no Firefox
- `ms:edgeOptions`: [EdgeOptions](https://learn.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options) para especificar o ambiente ao usar o EdgeDriver para testar o Chromium Edge

### Extensões de Capacidades de Fornecedores de Nuvem {#cloud-vendor-capability-extensions}

- `sauce:options`: [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#w3c-webdriver-browser-capabilities--optional)
- `bstack:options`: [BrowserStack](https://www.browserstack.com/docs/automate/selenium/organize-tests)
- `tb:options`: [TestingBot](https://testingbot.com/support/other/test-options)
- `LT:Options`: [TestMu AI (Anteriormente LambdaTest)](https://www.testmuai.com/support/docs/javascript-with-selenium-running-javascript-automation-scripts-on-testmu-selenium-grid/?framework=webdriverio)
- e muitos outros...

### Extensões de Capacidades de Motores de Automação {#automation-engine-capability-extensions}

- `appium:xxx`: [Appium](https://appium.io/docs/en/latest/guides/caps/)
- `selenoid:xxx`: [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)
- e muitos outros...

### Capacidades do WebdriverIO para gerenciar opções do driver do navegador {#webdriverio-capabilities-to-manage-browser-driver-options}

O WebdriverIO gerencia a instalação e a execução do driver do navegador para você. O WebdriverIO usa uma capacidade personalizada que permite passar parâmetros para o driver.

#### `wdio:chromedriverOptions` {#wdiochromedriveroptions}

Opções específicas passadas para o Chromedriver ao iniciá-lo.

#### `wdio:geckodriverOptions` {#wdiogeckodriveroptions}

Opções específicas passadas para o Geckodriver ao iniciá-lo. Por exemplo, `profileRoot` é a pasta na qual o Geckodriver cria o perfil temporário do Firefox. No Windows, no GitHub Actions, o WebdriverIO o define como `RUNNER_TEMP`; veja [Firefox em runners Windows](githubactions#firefox-on-windows-runners).

#### `wdio:edgedriverOptions` {#wdioedgedriveroptions}

Opções específicas passadas para o Edgedriver ao iniciá-lo.

#### `wdio:safaridriverOptions` {#wdiosafaridriveroptions}

Opções específicas passadas para o Safari ao iniciá-lo.

#### `wdio:maxInstances` {#wdiomaxinstances}

<Option type="number">

Número máximo total de workers executando em paralelo para o navegador/capacidade específico. Tem precedência sobre [maxInstances](configuration/#maxinstances) e [maxInstancesPerCapability](configuration/#maxinstancespercapability).

</Option>

#### `wdio:specs` {#wdiospecs}

<Option type="(String | String[])[]">

Define specs para execução de testes para aquele navegador/capacidade. Igual à [opção de configuração regular `specs`](configuration#specs), mas específica para o navegador/capacidade. Tem precedência sobre `specs`.

</Option>

#### `wdio:exclude` {#wdioexclude}

<Option type="String[]">

Exclui specs da execução de testes para aquele navegador/capacidade. Igual à [opção de configuração regular `exclude`](configuration#exclude), mas específica para o navegador/capacidade. A exclusão ocorre após a aplicação da opção de configuração global `exclude`.

</Option>

#### `wdio:enforceWebDriverClassic` {#wdioenforcewebdriverclassic}

<Option type="boolean">

Por padrão, o WebdriverIO tenta estabelecer uma sessão WebDriver Bidi. Se você não preferir isso, pode definir esta flag para desativar esse comportamento.

Para o Chrome no Android através do Appium (driver UiAutomator2), o WebdriverIO também define `appium:chromedriverForwardBiDi: true`, para que o Appium encaminhe o WebDriver Bidi ao Chromedriver. Isso requer o Appium 3.9.0 ou posterior e o UiAutomator2 8.7.3 ou posterior. Quando o servidor WebDriver Bidi de uma sessão de navegador do Appium não consegue executar comandos do navegador (por exemplo, com versões mais antigas), o WebdriverIO continua a sessão com o WebDriver Classic e registra um aviso.

</Option>

#### `wdio:experimentalBiDiCommands` {#wdioexperimentalbidicommands}

<Option type="boolean" default="false">

Em uma sessão WebDriver BiDi, executa comandos de elemento e comandos do navegador como `getTitle`, `getUrl`, `refresh` e `takeScreenshot` via WebDriver BiDi em vez de WebDriver Classic. Necessário para [testes paralelos em um arquivo spec](./ParallelTests.md). Experimental: altera o comportamento de alguns comandos em todos os testes, por exemplo, `addValue` e `clearValue` disparam eventos DOM sintéticos e `click` é enviado pela Actions API. Veja [Mudanças de comportamento dos comandos de elemento BiDi](./ParallelTests.md#behavior-changes-of-the-bidi-element-commands).

```ts
{
    browserName: 'chrome',
    'wdio:experimentalBiDiCommands': true
}
```

O Chrome e o Edge das versões 137 a 156 ficam mais lentos após cada mensagem BiDi grande, por exemplo, uma captura de tela ([crbug.com/577213792](https://issues.chromium.org/issues/577213792)). Use o Chrome 157 ou o Edge 158 e posteriores.

</Option>

#### `wdio:electronVersion` {#wdioelectronversion}

<Option type="string">

Baixa o Chromedriver incluído nesta versão do Electron em vez daquele do Chrome for Testing, para testar um aplicativo Electron definido como `goog:chromeOptions.binary`. Se `browserVersion` também estiver definido, o WebdriverIO usa o Chromedriver dessa versão quando a versão do Electron não puder ser baixada ou quando `CHROMEDRIVER_CDNURL` estiver definido. As versões nightly vêm de [electron/nightlies](https://github.com/electron/nightlies/releases). O serviço Electron define isso para você a partir da versão do Electron do aplicativo.

```ts
{
    browserName: 'chrome',
    'wdio:electronVersion': '33.2.1',
    // a BiDi session replaces the app's window with `data:,`
    'wdio:enforceWebDriverClassic': true,
    'goog:chromeOptions': {
        binary: './out/my-app-darwin-arm64/my-app.app/Contents/MacOS/my-app'
    }
}
```

</Option>

#### Usar o Chromium do Playwright {#use-playwrights-chromium}

Com o `playwright-core` instalado e seu navegador baixado (`npx playwright-core install chromium`), aponte o binário do Chrome para o Chromium que o Playwright instalou:

```ts
import { chromium } from 'playwright-core'

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'goog:chromeOptions': { binary: chromium.executablePath() }
    }]
}
```

Isso se aplica apenas quando o WebdriverIO inicia o driver do navegador localmente.

No Windows, o WebdriverIO não consegue ler a versão desse binário, então ele escolhe o Chromedriver do Chrome instalado, se houver, caso contrário o stable mais recente. Defina `browserVersion` com a versão que `npx playwright-core install --dry-run chromium` exibe, por exemplo `browserVersion: '160.0.8195.19'`, para obter o Chromedriver correspondente.

#### Opções Comuns de Driver {#common-driver-options}

Embora todos os drivers ofereçam parâmetros diferentes para configuração, existem alguns comuns que o WebdriverIO entende e usa para configurar seu driver ou navegador:

##### `cacheDir` {#cachedir}

<Option type="string" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

O caminho para a raiz do diretório de cache. Este diretório é usado para armazenar todos os drivers baixados ao tentar iniciar uma sessão.

</Option>

##### `binary` {#binary}

<Option type="string">

Caminho para um binário de driver personalizado. Se definido, o WebdriverIO não tentará baixar um driver, mas usará aquele fornecido por este caminho. Certifique-se de que o driver seja compatível com o navegador que você está usando.

Você pode fornecer esse caminho através das variáveis de ambiente `CHROMEDRIVER_PATH`, `GECKODRIVER_PATH` ou `EDGEDRIVER_PATH`.

</Option>
:::caution

Se o `binary` do driver estiver definido, o WebdriverIO não tentará baixar um driver, mas usará aquele fornecido por este caminho. Certifique-se de que o driver seja compatível com o navegador que você está usando.

:::

#### Host Personalizado para Download do Driver {#custom-driver-download-host}

Se as CDNs públicas de drivers não forem acessíveis a partir do seu ambiente, por exemplo, porque você executa seus testes atrás de um proxy corporativo ou espelha os drivers em um registro interno de artefatos, você pode apontar o download para um host personalizado usando as seguintes variáveis de ambiente:

- Chrome: `CHROMEDRIVER_CDNURL`, padrão `https://storage.googleapis.com/chrome-for-testing-public`
- Microsoft Edge: `EDGEDRIVER_CDNURL`, padrão `https://msedgedriver.microsoft.com`

Espera-se que o espelho disponibilize os arquivos do driver nos mesmos caminhos da CDN original, por exemplo, para o Chrome:

```sh
CHROMEDRIVER_CDNURL=https://artifactory.company.com/chrome-for-testing npx wdio run wdio.conf.js
```

o que resolve o driver para `https://artifactory.company.com/chrome-for-testing/<buildId>/<platform>/chromedriver-<platform>.zip`, onde `<platform>` é um de `linux64`, `linux-arm64`, `mac-x64`, `mac-arm64`, `win32` ou `win64`, por exemplo `.../140.0.7339.207/mac-arm64/chromedriver-mac-arm64.zip`.

:::info Ambientes totalmente offline

Essas variáveis redirecionam apenas o download do driver. Para impedir que o WebdriverIO acesse a internet pública por completo, mais quatro condições precisam ser atendidas:

- **Um navegador precisa estar disponível localmente.** Se o WebdriverIO não encontrar um Chrome ou Firefox instalado, ele também baixa o navegador, e esse download não respeita essas variáveis. Instale o navegador na máquina ou aponte o WebdriverIO para ele via `goog:chromeOptions.binary` / `moz:firefoxOptions.binary`.
- **Use um número de versão completo.** Se `browserVersion` for omitido, o WebdriverIO lê a versão exata do navegador local e nenhuma consulta de versão é necessária. Se você o definir, use a versão completa de quatro partes, por exemplo `140.0.7339.207`. Um canal de lançamento (`stable`), um milestone (`140`) ou uma versão parcial (`140.0.7339`) exige uma consulta de versão a um endpoint público do Google que não pode ser redirecionado.
- **O Chromedriver precisa vir do Chrome for Testing.** Para o Chrome anterior a `153.0.8001.0` no Linux ARM64, e com `wdio:electronVersion` mas sem `browserVersion`, o Chromedriver é baixado dos releases do Electron no GitHub, que essas variáveis não redirecionam.
- **Certifique-se de que o espelho realmente tenha a versão de que você precisa.** Se o driver não puder ser obtido do seu host — porque a versão não está espelhada, mas também porque a URL está errada ou as credenciais foram rejeitadas — o WebdriverIO registra um aviso e então procura a versão válida conhecida mais próxima, o que novamente consulta o endpoint público. Verifique no aviso o host que ele tentou caso uma execução acesse inesperadamente a internet ou escolha uma versão que você não solicitou.

:::

#### Opções de Driver Específicas do Navegador {#browser-specific-driver-options}

Para propagar opções para o driver, você pode usar as seguintes capacidades personalizadas:

- Chrome ou Chromium: `wdio:chromedriverOptions`
- Firefox: `wdio:geckodriverOptions`
- Microsoft Egde: `wdio:edgedriverOptions`
- Safari: `wdio:safaridriverOptions`

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'wdio:chromedriverOptions', value: 'chrome'},
    {label: 'wdio:geckodriverOptions', value: 'firefox'},
    {label: 'wdio:edgedriverOptions', value: 'msedge'},
    {label: 'wdio:safaridriverOptions', value: 'safari'},
  ]
}>
<TabItem value="chrome">

##### adbPort {#adbport}

<Option type="number">

A porta na qual o driver ADB deve ser executado.

Exemplo: `9515`

</Option>

##### urlBase {#urlbase}

<Option type="string">

Prefixo do caminho da URL base para comandos, por exemplo `wd/url`.

Exemplo: `/`

</Option>

##### logPath {#logpath}

<Option type="string">

Grava o log do servidor em arquivo em vez de stderr, aumenta o nível de log para `INFO`

</Option>

##### logLevel {#loglevel}

<Option type="string">

Define o nível de log. Opções possíveis: `ALL`, `DEBUG`, `INFO`, `WARNING`, `SEVERE`, `OFF`.

</Option>

##### verbose {#verbose}

<Option type="boolean">

Log detalhado (equivalente a `--log-level=ALL`)

</Option>

##### silent {#silent}

<Option type="boolean">

Não registra nada (equivalente a `--log-level=OFF`)

</Option>

##### appendLog {#appendlog}

<Option type="boolean">

Acrescenta ao arquivo de log em vez de sobrescrevê-lo.

</Option>

##### replayable {#replayable}

<Option type="boolean">

Log detalhado sem truncar strings longas, para que o log possa ser reproduzido (experimental).

</Option>

##### readableTimestamp {#readabletimestamp}

<Option type="boolean">

Adiciona timestamps legíveis ao log.

</Option>

##### enableChromeLogs {#enablechromelogs}

<Option type="boolean">

Mostra logs do navegador (sobrescreve outras opções de log).

</Option>

##### bidiMapperPath {#bidimapperpath}

<Option type="string">

Caminho personalizado do bidi mapper.

</Option>

##### allowedIps {#allowedips}

<Option type="string[]" default="['']">

Lista de permissões, separada por vírgulas, de endereços IP remotos que têm permissão para se conectar ao EdgeDriver.

</Option>

##### allowedOrigins {#allowedorigins}

<Option type="string[]" default="['*']">

Lista de permissões, separada por vírgulas, de origens de requisição que têm permissão para se conectar ao EdgeDriver. Usar `*` para permitir qualquer origem de host é perigoso!

</Option>

##### spawnOpts {#spawnopts}

<Option type="SpawnOptionsWithoutStdio | SpawnOptionsWithStdioTuple<StdioOption, StdioOption, StdioOption>" default="undefined">

Opções a serem passadas para o processo do driver.

</Option>
</TabItem>
<TabItem value="firefox">

Veja todas as opções do Geckodriver no [pacote oficial do driver](https://github.com/webdriverio-community/node-geckodriver#options).

</TabItem>
<TabItem value="msedge">

Veja todas as opções do Edgedriver no [pacote oficial do driver](https://github.com/webdriverio-community/node-edgedriver#options).

</TabItem>
<TabItem value="safari">

Veja todas as opções do Safaridriver no [pacote oficial do driver](https://github.com/webdriverio-community/node-safaridriver#options).

</TabItem>
</Tabs>

## Capacidades Especiais para Casos de Uso Específicos {#special-capabilities-for-specific-use-cases}

Esta é uma lista de exemplos mostrando quais capacidades precisam ser aplicadas para alcançar determinado caso de uso.

### Executar o Navegador em Modo Headless {#run-browser-headless}

Executar um navegador headless significa executar uma instância do navegador sem janela ou interface. Isso é usado principalmente em ambientes de CI/CD onde nenhum display é utilizado. Para executar um navegador em modo headless, aplique as seguintes capacidades:

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'Chrome', value: 'chrome'},
    {label: 'Firefox', value: 'firefox'},
    {label: 'Microsoft Edge', value: 'msedge'},
    {label: 'Safari', value: 'safari'},
  ]
}>
<TabItem value="chrome">

```ts
{
    browserName: 'chrome',   // or 'chromium'
    'goog:chromeOptions': {
        args: ['headless', 'disable-gpu']
    }
}
```

</TabItem>
<TabItem value="firefox">

```ts
    browserName: 'firefox',
    'moz:firefoxOptions': {
        args: ['-headless']
    }
```

</TabItem>
<TabItem value="msedge">

```ts
    browserName: 'msedge',
    'ms:edgeOptions': {
        args: ['--headless']
    }
```

</TabItem>
<TabItem value="safari">

Parece que o Safari [não suporta](https://discussions.apple.com/thread/251837694) execução em modo headless.

</TabItem>
</Tabs>

### Automatizar Diferentes Canais de Navegador {#automate-different-browser-channels}

Se você deseja testar uma versão do navegador que ainda não foi lançada como estável, por exemplo o Chrome Canary, pode fazê-lo definindo capacidades e apontando para o navegador que deseja iniciar, por exemplo:

<Tabs
  defaultValue="chrome"
  values={[
    {label: 'Chrome', value: 'chrome'},
    {label: 'Firefox', value: 'firefox'},
    {label: 'Microsoft Edge', value: 'msedge'},
    {label: 'Safari', value: 'safari'},
  ]
}>
<TabItem value="chrome">

Ao testar no Chrome, o WebdriverIO baixará automaticamente a versão desejada do navegador e do driver para você com base no `browserVersion` definido, por exemplo:

```ts
{
    browserName: 'chrome', // or 'chromium'
    browserVersion: '116' // or '116.0.5845.96', 'stable', 'dev', 'canary', 'beta' or 'latest' (same as 'canary')
}
```

Se você deseja testar um navegador baixado manualmente, pode fornecer um caminho para o binário do navegador via:

```ts
{
    browserName: 'chrome',  // or 'chromium'
    'goog:chromeOptions': {
        binary: '/Applications/Google\ Chrome\ Canary.app/Contents/MacOS/Google\ Chrome\ Canary'
    }
}
```

Além disso, se você deseja usar um driver baixado manualmente, pode fornecer um caminho para o binário do driver via:

```ts
{
    browserName: 'chrome', // or 'chromium'
    'wdio:chromedriverOptions': {
        binary: '/path/to/chromdriver'
    }
}
```

</TabItem>
<TabItem value="firefox">

Ao testar no Firefox, o WebdriverIO baixará automaticamente a versão desejada do navegador e do driver para você com base no `browserVersion` definido, por exemplo:

```ts
{
    browserName: 'firefox',
    browserVersion: '119.0a1' // or 'latest'
}
```

Se você deseja testar uma versão baixada manualmente, pode fornecer um caminho para o binário do navegador via:

```ts
{
    browserName: 'firefox',
    'moz:firefoxOptions': {
        binary: '/Applications/Firefox\ Nightly.app/Contents/MacOS/firefox'
    }
}
```

Além disso, se você deseja usar um driver baixado manualmente, pode fornecer um caminho para o binário do driver via:

```ts
{
    browserName: 'firefox',
    'wdio:geckodriverOptions': {
        binary: '/path/to/geckodriver'
    }
}
```

</TabItem>
<TabItem value="msedge">

Ao testar no Microsoft Edge, certifique-se de ter a versão desejada do navegador instalada em sua máquina. Você pode apontar o WebdriverIO para o navegador a ser executado via:

```ts
{
    browserName: 'msedge',
    'ms:edgeOptions': {
        binary: '/Applications/Microsoft\ Edge\ Canary.app/Contents/MacOS/Microsoft\ Edge\ Canary'
    }
}
```

O WebdriverIO baixará automaticamente a versão desejada do driver para você com base no `browserVersion` definido, por exemplo:

```ts
{
    browserName: 'msedge',
    browserVersion: '109' // or '109.0.1467.0', 'stable', 'dev', 'canary', 'beta'
}
```

Além disso, se você deseja usar um driver baixado manualmente, pode fornecer um caminho para o binário do driver via:

```ts
{
    browserName: 'msedge',
    'wdio:edgedriverOptions': {
        binary: '/path/to/msedgedriver'
    }
}
```

</TabItem>
<TabItem value="safari">

Ao testar no Safari, certifique-se de ter o [Safari Technology Preview](https://developer.apple.com/safari/technology-preview/) instalado em sua máquina. Você pode apontar o WebdriverIO para essa versão via:

```ts
{
    browserName: 'safari technology preview'
}
```

</TabItem>
</Tabs>

## Estender Capacidades Personalizadas {#extend-custom-capabilities}

Se você deseja definir seu próprio conjunto de capacidades para, por exemplo, armazenar dados arbitrários a serem usados nos testes para aquela capacidade específica, pode fazê-lo, por exemplo, definindo:

```js title=wdio.conf.ts
export const config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        'custom:caps': {
            // configurações personalizadas
        }
    }]
}
```

É recomendado seguir o [protocolo W3C](https://w3c.github.io/webdriver/#dfn-extension-capability) no que diz respeito à nomenclatura de capacidades, que exige um caractere `:` (dois-pontos), indicando um namespace específico da implementação. Em seus testes, você pode acessar sua capacidade personalizada, por exemplo, através de:

```ts
browser.capabilities['custom:caps']
```

Para garantir a segurança de tipos, você pode estender a interface de capacidades do WebdriverIO via:

```ts
declare global {
    namespace WebdriverIO {
        interface Capabilities {
            'custom:caps': {
                // ...
            }
        }
    }
}
```