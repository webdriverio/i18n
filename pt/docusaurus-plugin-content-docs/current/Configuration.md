---
id: configuration
title: Configuração
description: "Consulte todas as opções de configuração do WebDriver, do WebdriverIO standalone e do testrunner WDIO, incluindo todos os hooks do testrunner."
---

Dependendo do [tipo de configuração](/docs/setuptypes) (por exemplo, usando os bindings de protocolo brutos, o WebdriverIO como pacote standalone ou o testrunner WDIO), há um conjunto diferente de opções disponíveis para controlar o ambiente.

## Opções do WebDriver {#webdriver-options}

As seguintes opções são definidas ao usar o pacote de protocolo [`webdriver`](https://www.npmjs.com/package/webdriver):

### protocol {#protocol}

<Option type="String" default="http">

Protocolo a ser usado na comunicação com o servidor do driver.

</Option>

### hostname {#hostname}

<Option type="String" default="0.0.0.0">

Host do seu servidor do driver.

</Option>

### port {#port}

<Option type="Number" default="undefined">

Porta em que seu servidor do driver está.

</Option>

### path {#path}

<Option type="String" default="/">

Caminho para o endpoint do servidor do driver.

</Option>

### queryParams {#queryparams}

<Option type="Object" default="undefined">

Parâmetros de consulta que são propagados para o servidor do driver.

</Option>

### user {#user}

<Option type="String" default="undefined">

Seu nome de usuário do serviço em nuvem (funciona apenas para contas [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) ou [TestMu AI](https://www.testmuai.com/)). Se definido, o WebdriverIO configurará automaticamente as opções de conexão para você. Se você não usa um provedor de nuvem, isso pode ser usado para autenticar qualquer outro backend WebDriver.

</Option>

### key {#key}

<Option type="String" default="undefined">

Sua chave de acesso ou chave secreta do serviço em nuvem (funciona apenas para contas [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) ou [TestMu AI](https://www.testmuai.com/)). Se definida, o WebdriverIO configurará automaticamente as opções de conexão para você. Se você não usa um provedor de nuvem, isso pode ser usado para autenticar qualquer outro backend WebDriver.

</Option>

### capabilities {#capabilities}

<Option type="Object" default="null">

Define as capabilities que você deseja executar na sua sessão WebDriver. Consulte o [Protocolo WebDriver](https://w3c.github.io/webdriver/#capabilities) para mais detalhes.

Além das capabilities baseadas no WebDriver, você pode aplicar opções específicas do navegador e do fornecedor que permitem uma configuração mais aprofundada do navegador ou dispositivo remoto. Elas estão documentadas na documentação do respectivo fornecedor, por exemplo:

- `goog:chromeOptions`: para o [Google Chrome](https://chromedriver.chromium.org/capabilities#h.p_ID_106)
- `moz:firefoxOptions`: para o [Mozilla Firefox](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html)
- `ms:edgeOptions`: para o [Microsoft Edge](https://docs.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options#using-the-edgeoptions-class)
- `sauce:options`: para o [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#desktop-and-mobile-capabilities-sauce-specific--optional)
- `bstack:options`: para o [BrowserStack](https://www.browserstack.com/automate/capabilities?tag=selenium-4#)
- `selenoid:options`: para o [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)

Além disso, uma ferramenta útil é o [Automated Test Configurator](https://docs.saucelabs.com/basics/platform-configurator/) do Sauce Labs, que ajuda você a criar esse objeto selecionando as capabilities desejadas com alguns cliques.

</Option>
**Exemplo:**

```js
{
    browserName: 'chrome', // opções: `chrome`, `edge`, `firefox`, `safari`
    browserVersion: '27.0', // versão do navegador
    platformName: 'Windows 10' // plataforma do SO
}
```

Se você estiver executando testes web ou nativos em dispositivos móveis, as `capabilities` diferem do protocolo WebDriver. Consulte a [documentação do Appium](https://appium.io/docs/en/latest/guides/caps/) para mais detalhes.

### logLevel {#loglevel}

<Option type="String" default="info" values="trace | debug | info | warn | error | silent">

Nível de verbosidade dos logs.

</Option>

### outputDir {#outputdir}

<Option type="String" default="null">

Diretório para armazenar todos os arquivos de log do testrunner (incluindo logs de reporters e logs do `wdio`). Se não for definido, todos os logs são transmitidos para o `stdout`. Como a maioria dos reporters é feita para registrar no `stdout`, recomenda-se usar esta opção apenas para reporters específicos em que faça mais sentido enviar o relatório para um arquivo (como o reporter `junit`, por exemplo).

Ao executar no modo standalone, o único log gerado pelo WebdriverIO será o log do `wdio`.

</Option>

### connectionRetryTimeout {#connectionretrytimeout}

<Option type="Number" default="120000">

Timeout para qualquer requisição WebDriver a um driver ou grid.

</Option>

### connectionRetryCount {#connectionretrycount}

<Option type="Number" default="3">

Número máximo de novas tentativas de requisição ao servidor WebDriver. Falhas de rede, códigos de status HTTP passíveis de nova tentativa e `unknown error` são repetidos. A maioria dos erros W3C bem formados, como `session not created` ou `timeout`, não são.

</Option>

### bidiResponseTimeout {#bidiresponsetimeout}

<Option type="Number" default="180000">

Timeout (em ms) para que um comando WebDriver Bidi receba uma resposta do navegador. Aumente-o se você executa comandos, por exemplo [`execute`](/docs/api/browser/execute), que legitimamente levam mais tempo que o padrão para serem resolvidos; caso contrário, o WebdriverIO desiste de esperar antes que o navegador termine.

O `execute` também para no timeout de `script` da sessão (30 segundos por padrão, veja [`setTimeout`](/docs/api/browser/setTimeout)). Para um timeout de `script` maior que o `bidiResponseTimeout`, aumente ambos.

</Option>

### bidiConnectTimeout {#bidiconnecttimeout}

<Option type="Number" default="10000">

Timeout (em ms) para que o navegador aceite a conexão WebDriver Bidi. Depois disso, a sessão continua com o WebDriver Classic, e comandos exclusivos do Bidi, como [`mock`](/docs/api/browser/mock), falham. Aumente-o se um navegador ocupado na inicialização, por exemplo vários navegadores que iniciam ao mesmo tempo em um runner de CI, aceitar a conexão com atraso. O mesmo timeout limita a verificação do servidor WebDriver Bidi em uma sessão de navegador do Appium: quando o servidor não responde, a sessão continua com o WebDriver Classic e registra um aviso.

Esta opção se aplica a sessões no Node.js. Em um navegador, por exemplo com o [browser runner](/docs/runner#browser-runner), a conexão espera até ser aberta ou falhar.

</Option>

### agent {#agent}

<Option type="Object" default={`{
    http: new http.Agent({ keepAlive: true }),
    https: new https.Agent({ keepAlive: true })
}`}>

Permite usar um [agent](https://www.npmjs.com/package/got#agent) ` http`/`https`/`http2` personalizado para fazer requisições.

</Option>

### headers {#headers}

<Option type="Object" default={`{}`}>

Especifique `headers` personalizados para enviar em cada requisição WebDriver. Se o seu Selenium Grid exigir Basic Authentication, recomendamos passar um header `Authorization` por meio desta opção para autenticar suas requisições WebDriver, por exemplo:

```ts wdio.conf.ts
import { Buffer } from 'buffer';
// Lê o nome de usuário e a senha das variáveis de ambiente
const username = process.env.SELENIUM_GRID_USERNAME;
const password = process.env.SELENIUM_GRID_PASSWORD;

// Combina o nome de usuário e a senha com dois-pontos como separador
const credentials = `${username}:${password}`;
// Codifica as credenciais usando Base64
const encodedCredentials = Buffer.from(credentials).toString('base64');

export const config: WebdriverIO.Config = {
    // ...
    headers: {
        Authorization: `Basic ${encodedCredentials}`
    }
    // ...
}
```

</Option>

### transformRequest {#transformrequest}

<Option type="(RequestOptions) => RequestOptions" default="none">

Função que intercepta as [opções de requisição HTTP](https://github.com/sindresorhus/got#options) antes que uma requisição WebDriver seja feita

</Option>

### transformResponse {#transformresponse}

<Option type="(Response, RequestOptions) => Response" default="none">

Função que intercepta objetos de resposta HTTP após a chegada de uma resposta WebDriver. A função recebe o objeto de resposta original como primeiro argumento e as `RequestOptions` correspondentes como segundo argumento.

</Option>

### strictSSL {#strictssl}

<Option type="Boolean" default="true">

Define se é exigido que o certificado SSL seja válido.

</Option>

### enableDirectConnect {#enabledirectconnect}

<Option type="Boolean" default="true">

Define se o [recurso de conexão direta do Appium](https://appiumpro.com/editions/86-connecting-directly-to-appium-hosts-in-distributed-environments) deve ser habilitado.
Não faz nada se a resposta não tiver as chaves adequadas enquanto a flag estiver habilitada.

</Option>

### cacheDir {#cachedir}

<Option type="String" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

O caminho para a raiz do diretório de cache. Este diretório é usado para armazenar todos os drivers baixados ao tentar iniciar uma sessão.

</Option>

### maskingPatterns {#maskingpatterns}

<Option type="String" default="undefined">

Para um registro de logs mais seguro, expressões regulares definidas com `maskingPatterns` podem ocultar informações sensíveis do log.
 - O formato da string é uma expressão regular com ou sem flags (por exemplo, `/.../i`), separadas por vírgula para múltiplas expressões regulares.
 - Para mais detalhes sobre padrões de mascaramento, consulte a [seção Masking Patterns no README do WDIO Logger](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns).

</Option>
**Exemplo:**

```js
{
    maskingPatterns: '/--key=([^ ]*)/i,/RESULT (.*)/'
}
```

## WebdriverIO {#webdriverio}

As seguintes opções (incluindo as listadas acima) podem ser usadas com o WebdriverIO no modo standalone:

### automationProtocol {#automationprotocol}

<Option type="String" default="webdriver">

Define o protocolo que você deseja usar para a automação do navegador. Atualmente, apenas o [`webdriver`](https://www.npmjs.com/package/webdriver) é suportado, pois é a principal tecnologia de automação de navegador que o WebdriverIO usa.

Se você quiser automatizar o navegador usando uma tecnologia de automação diferente, defina esta propriedade com um caminho que resolva para um módulo que siga a seguinte interface:

```ts
import type { Capabilities } from '@wdio/types';
import type { Client, AttachOptions } from 'webdriver';

export default class YourAutomationLibrary {
    /**
     * Inicia uma sessão de automação e retorna uma [monad](https://github.com/webdriverio/webdriverio/blob/940cd30939864bdbdacb2e94ee6e8ada9b1cc74c/packages/wdio-utils/src/monad.ts) do WebdriverIO
     * com os respectivos comandos de automação. Veja o pacote [webdriver](https://www.npmjs.com/package/webdriver)
     * como implementação de referência
     *
     * @param {Capabilities.RemoteConfig} options opções do WebdriverIO
     * @param {Function} hook que permite modificar o cliente antes de ele ser liberado pela função
     * @param {PropertyDescriptorMap} userPrototype permite ao usuário adicionar comandos de protocolo personalizados
     * @param {Function} customCommandWrapper permite modificar a execução do comando
     * @returns uma instância de cliente compatível com o WebdriverIO
     */
    static newSession(
        options: Capabilities.RemoteConfig,
        modifier?: (...args: any[]) => any,
        userPrototype?: PropertyDescriptorMap,
        customCommandWrapper?: (...args: any[]) => any
    ): Promise<Client>;

    /**
     * permite ao usuário se conectar a sessões existentes
     * @optional
     */
    static attachToSession(
        options?: AttachOptions,
        modifier?: (...args: any[]) => any, userPrototype?: {},
        commandWrapper?: (...args: any[]) => any
    ): Client;

    /**
     * Altera o id da sessão da instância e as capabilities do navegador para a nova sessão
     * diretamente no objeto browser passado
     *
     * @optional
     * @param   {object} instance  o objeto que obtemos de uma nova sessão do navegador.
     * @returns {string}           o novo id de sessão do navegador
     */
    static reloadSession(
        instance: Client,
        newCapabilities?: WebdriverIO.Capabilitie
    ): Promise<string>;
}
```

</Option>

### baseUrl {#baseurl}

<Option type="String" default="null">

Encurte as chamadas do comando `url` definindo uma URL base.
- Se o seu parâmetro `url` começar com `/`, a `baseUrl` é adicionada no início (exceto o caminho da `baseUrl`, se houver).
- Se o seu parâmetro `url` começar sem um esquema ou `/` (como `some/path`), a `baseUrl` completa é adicionada diretamente no início.

</Option>

### waitforTimeout {#waitfortimeout}

<Option type="Number" default="5000">

Timeout padrão para todos os comandos `waitFor*`. (Observe o `f` minúsculo no nome da opção.) Este timeout afeta __apenas__ comandos que começam com `waitFor*` e seu tempo de espera padrão.

Para aumentar o timeout de um _teste_, consulte a documentação do framework.

</Option>

### waitforInterval {#waitforinterval}

<Option type="Number" default="100">

Intervalo padrão para todos os comandos `waitFor*` verificarem se um estado esperado (por exemplo, visibilidade) foi alterado.

</Option>

### strictSelectors {#strictselectors}

<Option type="Boolean" default="true">

Faz com que o comando [`$`](/docs/api/browser/$) lance um `StrictSelectorError` quando o seletor fornecido corresponder a mais de um elemento, em vez de usar silenciosamente a primeira correspondência. O `$$` não é afetado.

Você pode desativar isso para uma única consulta passando `{ strict: false }` como segundo argumento, por exemplo `$('button', { strict: false })`.

Consulte o guia de [Seletores](/docs/selectors#strict-mode) para mais detalhes.

</Option>

### maxSpyCollectedBodySize {#maxspycollectedbodysize}

<Option type="Number" default="10485760 (10MB)">

Tamanho máximo do corpo da resposta (em bytes) que pode ser retornado ao usar o comando [`mock`](/docs/api/browser/mock). Use `0` para desabilitar a coleta de dados do payload espionado.

</Option>

### region {#region}

<Option type="String" default="us" values="us | eu | us-west-1 | eu-central-1 | us-east-4 | asia-south-2 | staging">

Se estiver executando no Sauce Labs, você pode escolher executar os testes em diferentes data centers.
Use os identificadores curtos de região `us` (padrão, mapeia para `us-west-1`) ou `eu` (mapeia para `eu-central-1`), ou os nomes completos das regiões diretamente.

__Nota:__ Isso só tem efeito se você fornecer as opções `user` e `key` vinculadas à sua conta do Sauce Labs.

</Option>
*(apenas para vm e/ou em/simuladores, exceto `us-east-4` e `asia-south-2`, que hospedam apenas dispositivos reais)*

## Opções do Testrunner {#testrunner-options}

As seguintes opções (incluindo as listadas acima) são definidas apenas para executar o WebdriverIO com o testrunner WDIO:

### specs {#specs}

<Option type="(String | String[])[]" default="[]">

Define os specs para a execução dos testes. Você pode especificar um padrão glob para corresponder a vários arquivos de uma vez ou envolver um glob ou conjunto de caminhos em um array para executá-los em um único processo worker. Todos os caminhos são considerados relativos ao caminho do arquivo de configuração.

</Option>

### exclude {#exclude}

<Option type="String[]" default="[]">

Exclui specs da execução dos testes. Todos os caminhos são considerados relativos ao caminho do arquivo de configuração.

</Option>

### suites {#suites}

<Option type="Object" default={`{}`}>

Um objeto que descreve várias suítes, que você pode então especificar com a opção `--suite` na CLI do `wdio`.

</Option>

### capabilities {#capabilities-1}

<Option type="Object|Object[]" default={`[{ 'wdio:maxInstances': 5, browserName: 'firefox' }]`}>

O mesmo que a seção `capabilities` descrita acima, exceto pela opção de especificar um objeto [multi-remote](/docs/multiremote) ou várias sessões WebDriver em um array para execução paralela.

Você pode aplicar as mesmas capabilities específicas de fornecedor e navegador definidas [acima](/docs/configuration#capabilities).

</Option>

### maxInstances {#maxinstances}

<Option type="Number" default="100">

Número máximo total de workers executando em paralelo.

__Nota:__ pode ser um número tão alto quanto `100` quando os testes estão sendo executados em fornecedores externos, como as máquinas do Sauce Labs. Lá, os testes não são executados em uma única máquina, mas sim em várias VMs. Se os testes forem executados em uma máquina de desenvolvimento local, use um número mais razoável, como `3`, `4` ou `5`. Essencialmente, este é o número de navegadores que serão iniciados simultaneamente e executarão seus testes ao mesmo tempo, então depende de quanta RAM há na sua máquina e de quantos outros aplicativos estão sendo executados nela.

Você também pode aplicar `maxInstances` dentro dos seus objetos de capability usando a capability `wdio:maxInstances`. Isso limitará a quantidade de sessões paralelas para aquela capability específica.

</Option>

### maxInstancesPerCapability {#maxinstancespercapability}

<Option type="Number" default="100">

Número máximo total de workers executando em paralelo por capability.

</Option>

### injectGlobals {#injectglobals}

<Option type="Boolean" default="true">

Insere as variáveis globais do WebdriverIO (por exemplo, `browser`, `$` e `$$`) no ambiente global.
Se você definir como `false`, deverá importar de `@wdio/globals`, por exemplo:

```ts
import { browser, $, $$, expect } from '@wdio/globals'
```

Nota: o WebdriverIO não cuida da injeção de variáveis globais específicas do framework de testes.

</Option>

### bail {#bail}

<Option type="Number" default="0 (don't bail; run all tests)">

Se você quiser que a execução dos testes pare após um número específico de falhas, use `bail`.
(O padrão é `0`, que executa todos os testes independentemente do resultado.) **Nota:** Um teste, neste contexto, são todos os testes dentro de um único arquivo spec (ao usar Mocha ou Jasmine) ou todos os steps dentro de um arquivo feature (ao usar Cucumber). Se você quiser controlar o comportamento de bail dentro dos testes de um único arquivo de teste, veja as opções de [framework](frameworks) disponíveis.

</Option>

### globalTimeout {#globaltimeout}

<Option type="Number" default="0 (no limit)">

Tempo máximo, em milissegundos, que a execução dos testes pode levar. O tempo é contado a partir do momento em que o primeiro arquivo spec começa, portanto o `onPrepare` e a configuração do driver não contam.

Quando o tempo se esgota, o WebdriverIO não inicia mais nenhum arquivo spec, encerra as sessões WebDriver dos que estão em execução, para seus workers, executa os hooks `onComplete` e sai com o código `1`. Os arquivos spec que foram interrompidos são reportados como falhos e não são executados novamente. Defina-o alguns minutos abaixo do timeout do seu job de CI, para que reporters que geram seu relatório no `onComplete`, por exemplo o reporter Allure, ainda consigam escrevê-lo antes que o job de CI seja encerrado. Ele é ignorado no modo watch.

Um worker que é interrompido tem 5 segundos para finalizar seus hooks e reporters. Um arquivo spec que está aguardando o navegador falha no próximo comando e reporta essa falha. Um arquivo spec que não está aguardando o navegador, por exemplo durante um longo `browser.pause()`, é interrompido como com `Ctrl+C`, e seus reporters podem não ter escrito um relatório para ele. Interromper a execução pode levar até 15 segundos, então reserve tempo para isso também.

Com um framework que executa os próprios arquivos spec, por exemplo o `vitest`, o WebdriverIO cancela a execução do framework quando o tempo se esgota. Os testes que não terminaram não são reportados como falhos, mas a execução ainda sai com o código `1`.

```ts
export const config: WebdriverIO.Config = {
    // ...
    // o job de CI é encerrado após 60 minutos, deixe 5 minutos para os relatórios
    globalTimeout: 55 * 60 * 1000,
}
```

Você também pode passá-lo na linha de comando: `npx wdio run wdio.conf.ts --globalTimeout 3300000`.

</Option>

### specFileRetries {#specfileretries}

<Option type="Number" default="0">

O número de vezes que um arquivo spec inteiro deve ser executado novamente quando falha como um todo.

</Option>

### specFileRetriesDelay {#specfileretriesdelay}

<Option type="Number" default="0">

Atraso, em segundos, entre as novas tentativas de execução do arquivo spec

</Option>

### specFileRetriesDeferred {#specfileretriesdeferred}

<Option type="Boolean" default="true">

Define se os arquivos spec a serem executados novamente devem ser repetidos imediatamente ou adiados para o final da fila.

</Option>

### groupLogsByTestSpec {#grouplogsbytestspec}

<Option type="Boolean" default="false">

Escolha a visualização da saída de logs.

Se definido como `false`, os logs de diferentes arquivos de teste serão impressos em tempo real. Observe que isso pode resultar na mistura das saídas de log de diferentes arquivos ao executar em paralelo.

Se definido como `true`, as saídas de log serão agrupadas por Test Spec e impressas apenas quando o Test Spec for concluído.

Por padrão, é definido como `false`, portanto os logs são impressos em tempo real.

</Option>

### autoAssertOnTestEnd {#autoassertontestend}

<Option type="Boolean" default="true">

Controla se o WebdriverIO verifica automaticamente todas as soft assertions ao final de cada teste. Quando definido como `true`, todas as soft assertions acumuladas serão verificadas automaticamente e farão o teste falhar se alguma assertion tiver falhado. Quando definido como `false`, você deve chamar `expect.assertSoftFailures()` para verificar as soft assertions.

</Option>

### services {#services}

<Option type="String[]|Object[]" default="[]">

Os services assumem uma tarefa específica da qual você não quer cuidar. Eles aprimoram sua configuração de testes quase sem esforço.

</Option>

### snapshots {#snapshots}

<Option type="(String | [String, Object] | Object)[]" default="[]">

Provedores de seletores que o `wdio session` usa para construir seletores de elementos. O test runner não lê esta opção. Os candidatos dos provedores têm prioridade sobre os nativos. Uma entrada pode ser:

- um caminho de arquivo, relativo ao arquivo de configuração, por exemplo `'./selectors/e2e.mjs'`;
- um nome de pacote, que carrega `<package>/selector-provider`, ou o export padrão do pacote quando ele não possui esse export. Um nome simples como `'e2e-tools'` tenta primeiro `@wdio/e2e-tools-service/selector-provider` e `wdio-e2e-tools-service/selector-provider`;
- uma tupla `[path, options]`, por exemplo `['./selectors/e2e.mjs', { attribute: 'data-e2e' }]`. Um export padrão que seja uma função é chamado com as opções e retorna um provedor ou um array de provedores;
- um objeto de provedor inline, `{ name, attributes?, candidates?, locator? }`.

Os [`services`](#services) também são verificados quanto a um export `<package>/selector-provider` e são ignorados quando não o possuem.

`candidates` e `locator` são executados na página, portanto devem ser autocontidos: sem closures sobre variáveis externas e sem imports. Métodos geradores e métodos com nomes computados são rejeitados quando a sessão é aberta. Uma função `candidates` pode retornar uma promise; uma que demore mais de 2 segundos não contribui com nenhum candidato.

Um seletor `name:arg` é resolvido por meio do `locator` do provedor via `custom$`, portanto apenas um provedor com `locator` aceita essa forma. Todo outro seletor que uma função `candidates` retorna deve ser CSS que corresponda exatamente a um elemento; a página o verifica com `querySelectorAll`, então seletores do WebdriverIO como `aria/Save` ou XPath são descartados. Retorne-os por meio de `name:arg` e de um `locator`. Os nomes dos provedores devem ser únicos entre `snapshots`, `services` e `--selector-provider`.

```js
snapshots: [
    'e2e-tools',
    ['./selectors/ui5.mjs', { attribute: 'data-ui5' }],
    { name: 'e2e', attributes: ['data-e2e'] }
]
```

</Option>

### framework {#framework}

<Option type="String" default="mocha" values="mocha | jasmine | cucumber | vitest">

Define o framework de testes a ser usado pelo testrunner WDIO.

</Option>

### mochaOpts, jasmineOpts and cucumberOpts {#mochaopts-jasmineopts-and-cucumberopts}

<Option type="Object" default={`{ timeout: 10000 }`}>

Opções específicas relacionadas ao framework. Consulte a documentação do adaptador do framework para ver quais opções estão disponíveis. Leia mais sobre isso em [Frameworks](frameworks). Com o Vitest, a chave é [`vitestOpts`](./VitestFramework.md#configuration).

</Option>

### cucumberFeaturesWithLineNumbers {#cucumberfeatureswithlinenumbers}

<Option type="String[]" default="[]">

Lista de features do cucumber com números de linha (ao [usar o framework cucumber](./Frameworks.md#using-cucumber)).

</Option>

### reporters {#reporters}

<Option type="String[]|Object[]" default="[]">

Lista de reporters a serem usados. Um reporter pode ser uma string ou um array no formato
`['reporterName', { /* reporter options */}]`, em que o primeiro elemento é uma string com o nome do reporter e o segundo elemento é um objeto com as opções do reporter.

</Option>
Exemplo:

```js
reporters: [
    'dot',
    'spec'
    ['junit', {
        outputDir: `${__dirname}/reports`,
        otherOption: 'foobar'
    }]
]
```

### reporterSyncInterval {#reportersyncinterval}

<Option type="Number" default="100 (ms)">

Determina em qual intervalo o reporter deve verificar se está sincronizado, caso reporte seus logs de forma assíncrona (por exemplo, se os logs forem transmitidos para um fornecedor terceiro).

</Option>

### reporterSyncTimeout {#reportersynctimeout}

<Option type="Number" default="5000 (ms)">

Determina o tempo máximo que os reporters têm para terminar de enviar todos os seus logs até que um erro seja lançado pelo testrunner.

</Option>

### execArgv {#execargv}

<Option type="String[]" default="null">

Argumentos do Node a serem especificados ao iniciar processos filhos.

</Option>

### cpuProf {#cpuprof}

<Option type="Boolean" default="false">

Habilita o profiling de CPU para o processo worker. O perfil será gerado automaticamente quando o processo worker for encerrado.

</Option>

### heapProf {#heapprof}

<Option type="Boolean" default="false">

Habilita o profiling de Heap para o processo worker. O snapshot será gerado automaticamente quando o processo worker for encerrado (usa o sampling heap profiler).

</Option>

### profileOutputDir {#profileoutputdir}

<Option type="String" default="./profiles">

Diretório onde os perfis de CPU (`.cpuprofile`) e os perfis de Heap (`.heapprofile`) serão salvos.

</Option>

### filesToWatch {#filestowatch}

<Option type="String[]" default="[]">

Uma lista de padrões de string com suporte a glob que indicam ao testrunner para observar adicionalmente outros arquivos, por exemplo arquivos da aplicação, ao executá-lo com a flag `--watch`. Por padrão, o testrunner já observa todos os arquivos spec.

</Option>

### updateSnapshots {#updatesnapshots}

<Option type="'new' | 'all' | 'none'" default="'none' when the CI environment variable is nonempty, otherwise 'new'">

Esta opção controla como as assertions lidam com snapshots ausentes ou alterados, incluindo snapshots inline.

- `'new'` adiciona snapshots ausentes. Uma divergência com um snapshot existente faz a assertion falhar.
- `'all'` adiciona snapshots ausentes e atualiza as divergências.
- `'none'` mantém os snapshots inalterados. Um snapshot ausente ou divergente faz a assertion falhar.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    updateSnapshots: 'none'
}
```

Para atualizar snapshots intencionalmente, execute `wdio run wdio.conf.ts --updateSnapshots all` (ou `-s all`). Passar `-s` sem um valor seleciona `'all'`.

</Option>

### resolveSnapshotPath {#resolvesnapshotpath}

<Option type="(testPath: string, snapExtension: string) => string" default="stores snapshot files in __snapshots__ directory next to test file">

Sobrescreve o caminho padrão dos snapshots. Por exemplo, para armazenar snapshots ao lado dos arquivos de teste.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    resolveSnapshotPath: (testPath, snapExtension) => testPath + snapExtension,
}
```

</Option>

### tsConfigPath {#tsconfigpath}

<Option type="String" default="null">

O WDIO usa o `tsx` para compilar arquivos TypeScript. Seu TSConfig é detectado automaticamente a partir do diretório de trabalho atual, mas você pode especificar um caminho personalizado aqui ou definindo a variável de ambiente TSX_TSCONFIG_PATH.

Consulte a documentação do `tsx`: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path

</Option>

### displayServerEnabled {#displayserverenabled}

<Option type="Boolean" default="true">

Inicia um display virtual para a execução no Linux quando nem `DISPLAY` nem `WAYLAND_DISPLAY` estão definidos. Defina como `false` quando executar em modo headless ou apenas em um serviço em nuvem ou grid remoto. Ele controla apenas se um servidor de display é iniciado: com apenas `WAYLAND_DISPLAY` definido, o testrunner ainda define `XDG_SESSION_TYPE`, `GDK_BACKEND` e `ELECTRON_OZONE_PLATFORM_HINT` como `wayland` para a execução. Consulte [Headless & Display Servers](/docs/headless-and-display-servers).

</Option>

### displayServer {#displayserver}

<Option type="String" default="auto" values="auto | wayland | xvfb">

Qual servidor de display iniciar. `auto` tenta o Weston e recorre ao Xvfb quando o Weston não está instalado ou falha ao iniciar. `wayland` e `xvfb` tentam apenas aquele servidor.

</Option>

### displayServerAutoInstall {#displayserverautoinstall}

<Option type="Boolean" default="false">

Instala um servidor de display ausente com o gerenciador de pacotes do sistema quando nenhum servidor instalado consegue iniciar.

</Option>

### displayServerAutoInstallMode {#displayserverautoinstallmode}

<Option type="String" default="sudo" values="root | sudo">

Como a instalação nativa é executada: `root` instala apenas ao executar como root; `sudo` usa `sudo -n` não interativo quando não é root, ou instala sem ele quando o `sudo` não está instalado.

</Option>

### displayServerAutoInstallCommand {#displayserverautoinstallcommand}

<Option type="String | String[]">

Um comando a ser executado em vez da instalação nativa, como está e sem `sudo`. Ele só é executado com `displayServerAutoInstall: true`. Uma string é executada em um shell; um array é executado sem shell. Com `auto`, ele é executado primeiro para o Weston, e novamente para o Xvfb apenas se o Weston ainda não estiver disponível ou falhar ao iniciar, e o Xvfb ainda estiver ausente. Defina `displayServer` como o servidor que ele instala para pular a tentativa do outro servidor.

</Option>

### displayServerWidth {#displayserverwidth}

<Option type="Number" default="1920">

Largura da tela do display virtual em pixels.

</Option>

### displayServerHeight {#displayserverheight}

<Option type="Number" default="1080">

Altura da tela do display virtual em pixels.

</Option>

### displayServerDepth {#displayserverdepth}

<Option type="Number" default="24">

Profundidade de cor do display virtual. Apenas Xvfb.

</Option>

## Hooks {#hooks}

O testrunner WDIO permite definir hooks que são acionados em momentos específicos do ciclo de vida dos testes. Isso permite ações personalizadas (por exemplo, tirar uma captura de tela se um teste falhar).

Cada hook recebe como parâmetro informações específicas sobre o ciclo de vida (por exemplo, informações sobre a suíte de testes ou o teste). Leia mais sobre todas as propriedades dos hooks em [nossa configuração de exemplo](https://github.com/webdriverio/webdriverio/blob/master/examples/wdio.conf.js#L183-L326).

**Nota:** Alguns hooks (`onPrepare`, `onWorkerStart`, `onWorkerEnd` e `onComplete`) são executados em um processo diferente e, portanto, não podem compartilhar dados globais com os outros hooks que vivem no processo worker.

**Erros que nenhum teste reporta:** com Jasmine e Cucumber, uma promise que é rejeitada quando nenhum teste ou step está em execução, antes de o worker terminar (por exemplo, um comando sem `await` no último hook `afterEach`, ou no hook `after`), faz a execução falhar, e o worker a registra como `Unhandled promise rejection that no test reports`. O worker continua, então os reporters ainda escrevem seus relatórios. Se um hook aguardar essa promise, o worker termina 60 segundos após sua última atividade, também com seus relatórios. Um erro lançado quando nenhum teste ou step está em execução (por exemplo, em um timer) após o início dos testes encerra o worker imediatamente, com seus relatórios. Quando o worker termina dessa forma, os hooks que ainda não foram executados (por exemplo `after` ou `afterSession`) não são executados. Antes de os testes começarem (nos hooks `beforeSession` e `before`, ou enquanto a sessão é iniciada), um erro lançado encerra o worker imediatamente sem relatórios, porque nenhum teste foi executado ainda, e uma promise rejeitada segue as regras acima. Enquanto os testes do Mocha estão em execução, o próprio Mocha trata esses erros: ele ignora uma rejeição não tratada, e um erro lançado após a execução encerra o worker. O browser runner (`runner: 'browser'`) não usa essas regras.

### onPrepare {#onprepare}

É executado uma vez antes de todos os workers serem iniciados.

Parâmetros:

- `config` (`object`): objeto de configuração do WebdriverIO
- `param` (`object[]`): lista de detalhes das capabilities

### onWorkerStart {#onworkerstart}

É executado antes de um processo worker ser criado e pode ser usado para inicializar um service específico para esse worker, bem como modificar ambientes de execução de forma assíncrona.

Parâmetros:

- `cid` (`string`): id da capability (por exemplo, 0-0)
- `caps` (`object`): contém as capabilities da sessão que será criada no worker
- `specs` (`string[]`): specs a serem executados no processo worker
- `args` (`object`): objeto que será mesclado com a configuração principal quando o worker for inicializado
- `execArgv` (`string[]`): lista de argumentos em string passados para o processo worker

### onWorkerEnd {#onworkerend}

É executado logo após um processo worker ser encerrado.

Parâmetros:

- `cid` (`string`): id da capability (por exemplo, 0-0)
- `exitCode` (`number`): 0 - sucesso, 1 - falha. Um worker que foi encerrado por um sinal reporta `128` + o número do sinal, por exemplo `139` para um `SIGSEGV`
- `specs` (`string[]`): specs a serem executados no processo worker
- `retries` (`number`): número de novas tentativas no nível do spec usadas, conforme definido em [_"Add retries on a per-specfile basis"_](./Retry.md#add-retries-on-a-per-specfile-basis)
- `signal` (`string`): sinal que encerrou o worker, por exemplo `SIGSEGV`, ou `null` se ele terminou por conta própria

### beforeSession {#beforesession}

É executado logo antes de inicializar a sessão webdriver e o framework de testes. Permite manipular configurações dependendo da capability ou do spec.

Parâmetros:

- `config` (`object`): objeto de configuração do WebdriverIO
- `caps` (`object`): contém as capabilities da sessão que será criada no worker
- `specs` (`string[]`): specs a serem executados no processo worker

### before {#before}

É executado antes do início da execução dos testes. Neste ponto, você pode acessar todas as variáveis globais, como `browser`. É o lugar perfeito para definir comandos personalizados.

Parâmetros:

- `caps` (`object`): contém as capabilities da sessão que será criada no worker
- `specs` (`string[]`): specs a serem executados no processo worker
- `browser` (`object`): instância da sessão de navegador/dispositivo criada

### beforeSuite {#beforesuite}

Hook executado antes do início da suíte (apenas no Mocha/Jasmine)

Parâmetros:

- `suite` (`object`): detalhes da suíte

### beforeHook {#beforehook}

Hook executado *antes* do início de um hook dentro da suíte (por exemplo, executa antes de chamar o beforeEach no Mocha)

Parâmetros:

- `test` (`object`): detalhes do teste
- `context` (`object`): contexto do teste (representa o objeto World no Cucumber)

### afterHook {#afterhook}

Hook executado *após* o término de um hook dentro da suíte (por exemplo, executa após chamar o afterEach no Mocha)

Parâmetros:

- `test` (`object`): detalhes do teste
- `context` (`object`): contexto do teste (representa o objeto World no Cucumber)
- `result` (`object`): resultado do hook (contém as propriedades `error`, `result`, `duration`, `passed`, `retries`)

### beforeTest {#beforetest}

Função a ser executada antes de um teste (apenas no Mocha, Jasmine e Vitest).

Parâmetros:

- `test` (`object`): detalhes do teste
- `context` (`object`): objeto de escopo com o qual o teste foi executado

No Mocha e no Jasmine, lançar um [`SevereServiceError`](./CustomServices.md#service-error-handling) neste hook faz o teste falhar: seu corpo não é executado, enquanto o `afterTest` ainda é chamado com o erro.

### beforeCommand {#beforecommand}

É executado antes de um comando do WebdriverIO ser executado. Para um comando de elemento, é executado antes de o WebdriverIO aguardar o elemento (veja [Auto-waiting](./AutoWait.md)).

Parâmetros:

- `commandName` (`string`): nome do comando
- `args` (`*`): argumentos que o comando receberia

### afterCommand {#aftercommand}

É executado após um comando do WebdriverIO ser executado. Para um comando de elemento, é executado após a espera pelo elemento. Quando o WebdriverIO tenta novamente um comando de elemento (por exemplo, após um elemento obsoleto), o hook recebe o resultado ou o erro da última tentativa.

Parâmetros:

- `commandName` (`string`): nome do comando
- `args` (`*`): argumentos que o comando receberia
- `result` (`*`): resultado do comando
- `error` (`Error`): objeto de erro, se houver

### afterTest {#aftertest}

Função a ser executada após o término de um teste (no Mocha, Jasmine e Vitest). Também é executada após um teste exceder o tempo limite. Com o Mocha, o próximo teste começa após o término deste hook (o Mocha aguarda por ele até mais um timeout do teste, veja [Timeouts](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)).

Parâmetros:

- `test` (`object`): detalhes do teste
- `context` (`object`): objeto de escopo com o qual o teste foi executado
- `result.error` (`Error`): objeto de erro caso o teste falhe, caso contrário `undefined`
- `result.result` (`Any`): objeto de retorno da função de teste
- `result.duration` (`Number`): duração do teste
- `result.passed` (`Boolean`): true se o teste passou, caso contrário false
- `result.retries` (`Object`): informações sobre novas tentativas de testes individuais, conforme definido para [Mocha e Jasmine](./Retry.md#rerun-single-tests-in-jasmine-or-mocha) e também para o [Cucumber](./Retry.md#rerunning-in-cucumber), por exemplo `{ attempts: 0, limit: 0 }`, veja
- `result` (`object`): resultado do hook (contém as propriedades `error`, `result`, `duration`, `passed`, `retries`)

No Mocha e no Jasmine, lançar um [`SevereServiceError`](./CustomServices.md#service-error-handling) neste hook faz falhar um teste que passou, por exemplo se o navegador registrou erros durante o teste. Um teste que já falhou mantém seu próprio erro, e um teste ignorado continua ignorado. Todos os hooks `afterTest` são chamados antes de o teste ser marcado como falho, portanto ainda recebem `result.passed` como `true`.

### afterSuite {#aftersuite}

Hook executado após o término da suíte (apenas no Mocha/Jasmine)

Parâmetros:

- `suite` (`object`): detalhes da suíte

### after {#after}

É executado após todos os testes terminarem. Você ainda tem acesso a todas as variáveis globais do teste.

Parâmetros:

- `result` (`number`): 0 - teste passou, 1 - teste falhou
- `caps` (`object`): contém as capabilities da sessão que será criada no worker
- `specs` (`string[]`): specs a serem executados no processo worker

### afterSession {#aftersession}

É executado logo após o encerramento da sessão webdriver.

Parâmetros:

- `config` (`object`): objeto de configuração do WebdriverIO
- `caps` (`object`): contém as capabilities da sessão que será criada no worker
- `specs` (`string[]`): specs a serem executados no processo worker

### onComplete {#oncomplete}

É executado após todos os workers serem encerrados e o processo estar prestes a terminar. Um erro lançado no hook onComplete fará com que a execução dos testes falhe.

Parâmetros:

- `exitCode` (`number`): 0 - sucesso, 1 - falha
- `config` (`object`): objeto de configuração do WebdriverIO
- `caps` (`object`): contém as capabilities da sessão que será criada no worker
- `result` (`object`): objeto de resultados contendo os resultados dos testes

### onReload {#onreload}

É executado quando ocorre uma atualização.

Parâmetros:

- `oldSessionId` (`string`): ID da sessão antiga
- `newSessionId` (`string`): ID da nova sessão

### beforeFeature {#beforefeature}

É executado antes de uma Feature do Cucumber.

Parâmetros:

- `uri` (`string`): caminho para o arquivo feature
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): objeto de feature do Cucumber

### afterFeature {#afterfeature}

É executado após uma Feature do Cucumber.

Parâmetros:

- `uri` (`string`): caminho para o arquivo feature
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): objeto de feature do Cucumber

### beforeScenario {#beforescenario}

É executado antes de um Scenario do Cucumber.

Parâmetros:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): objeto world contendo informações sobre o pickle e o step de teste
- `context` (`object`): objeto World do Cucumber

### afterScenario {#afterscenario}

É executado após um Scenario do Cucumber.

Parâmetros:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): objeto world contendo informações sobre o pickle e o step de teste
- `result` (`object`): objeto de resultados contendo os resultados do cenário
- `result.passed` (`boolean`): true se o cenário passou
- `result.error` (`string`): stack do erro se o cenário falhou
- `result.duration` (`number`): duração do cenário em milissegundos
- `context` (`object`): objeto World do Cucumber

### beforeStep {#beforestep}

É executado antes de um Step do Cucumber.

Parâmetros:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): objeto de step do Cucumber
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): objeto de cenário do Cucumber
- `context` (`object`): objeto World do Cucumber

### afterStep {#afterstep}

É executado após um Step do Cucumber.

Parâmetros:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): objeto de step do Cucumber
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): objeto de cenário do Cucumber
- `result`: (`object`): objeto de resultados contendo os resultados do step
- `result.passed` (`boolean`): true se o cenário passou
- `result.error` (`string`): stack do erro se o cenário falhou
- `result.duration` (`number`): duração do cenário em milissegundos
- `context` (`object`): objeto World do Cucumber

### beforeAssertion {#beforeassertion}

Hook executado antes de uma assertion do WebdriverIO acontecer.

Parâmetros:

- `params`: informações da assertion
- `params.matcherName` (`string`): nome do matcher que o teste chamou (por exemplo, `toHaveTitle`). Para um alias, é o nome do alias (por exemplo, `toBeExisting`, não `toExist`).
- `params.expectedValue`: valor que é passado para o matcher
- `params.options`: opções da assertion

### afterAssertion {#afterassertion}

Hook executado após uma assertion do WebdriverIO acontecer.

Parâmetros:

- `params`: informações da assertion
- `params.matcherName` (`string`): nome do matcher que o teste chamou (por exemplo, `toHaveTitle`). Para um alias, é o nome do alias (por exemplo, `toBeExisting`, não `toExist`).
- `params.expectedValue`: valor que é passado para o matcher
- `params.options`: opções da assertion
- `params.result` (`object`): resultado do matcher, com `pass` (`boolean`) e `message()`. `pass` é `true` quando o valor corresponde ao valor esperado, também com `.not`: com `.not`, a assertion passa quando `pass` é `false`.