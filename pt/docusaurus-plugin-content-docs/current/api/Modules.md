---
id: modules
title: Módulos
description: Conheça os módulos que o WebdriverIO publica no NPM e em outros registros para construir seu próprio framework de automação.
---

O WebdriverIO publica vários módulos no NPM e em outros registros que você pode usar para construir seu próprio framework de automação. Veja mais documentação sobre os tipos de configuração do WebdriverIO [aqui](/docs/setuptypes).

## `webdriver` e `devtools` {#webdriver-and-devtools}

Os pacotes de protocolo ([`webdriver`](https://www.npmjs.com/package/webdriver) e [`devtools`](https://www.npmjs.com/package/devtools)) expõem uma classe com as seguintes funções estáticas anexadas que permitem iniciar sessões:

#### `newSession(options, modifier, userPrototype, customCommandWrapper)` {#newsessionoptions-modifier-userprototype-customcommandwrapper}

Inicia uma nova sessão com capacidades específicas. Com base na resposta da sessão, serão fornecidos comandos de diferentes protocolos.

##### Parâmetros {#paramaters}

- `options`: [Opções do WebDriver](/docs/configuration#webdriver-options)
- `modifier`: função que permite modificar a instância do cliente antes de ela ser retornada
- `userPrototype`: objeto de propriedades que permite estender o protótipo da instância
- `customCommandWrapper`: função que permite envolver funcionalidades em torno de chamadas de função

##### Retorna {#returns}

- Objeto [Browser](/docs/api/browser)

##### Exemplo {#example}

```js
const client = await WebDriver.newSession({
    capabilities: { browserName: 'chrome' }
})
```

#### `attachToSession(attachInstance, modifier, userPrototype, customCommandWrapper)` {#attachtosessionattachinstance-modifier-userprototype-customcommandwrapper}

Conecta-se a uma sessão WebDriver ou DevTools em execução.

##### Parâmetros {#paramaters-1}

- `attachInstance`: instância à qual anexar uma sessão ou pelo menos um objeto com uma propriedade `sessionId` (ex.: `{ sessionId: 'xxx' }`)
- `modifier`: função que permite modificar a instância do cliente antes de ela ser retornada
- `userPrototype`: objeto de propriedades que permite estender o protótipo da instância
- `customCommandWrapper`: função que permite envolver funcionalidades em torno de chamadas de função

##### Retorna {#returns-1}

- Objeto [Browser](/docs/api/browser)

##### Exemplo {#example-1}

```js
const client = await WebDriver.newSession({...})
const clonedClient = await WebDriver.attachToSession(client)
```

#### `reloadSession(instance)` {#reloadsessioninstance}

Recarrega uma sessão a partir da instância fornecida.

##### Parâmetros {#paramaters-2}

- `instance`: instância do pacote a ser recarregada

##### Exemplo {#example-2}

```js
const client = await WebDriver.newSession({...})
await WebDriver.reloadSession(client)
```

## `webdriverio` {#webdriverio}

Assim como nos pacotes de protocolo (`webdriver` e `devtools`), você também pode usar as APIs do pacote WebdriverIO para gerenciar sessões. As APIs podem ser importadas usando `import { remote, attach, multiRemote, attachMultiRemote } from 'webdriverio` e contêm as seguintes funcionalidades:

#### `remote(options, modifier)` {#remoteoptions-modifier}

Inicia uma sessão do WebdriverIO. A instância contém todos os comandos do pacote de protocolo, mas com funções adicionais de ordem superior; veja a [documentação da API](/docs/api).

##### Parâmetros {#paramaters-3}

- `options`: [Opções do WebdriverIO](/docs/configuration#webdriverio)
- `modifier`: função que permite modificar a instância do cliente antes de ela ser retornada

##### Retorna {#returns-2}

- Objeto [Browser](/docs/api/browser)

##### Exemplo {#example-3}

```js
import { remote } from 'webdriverio'

const browser = await remote({
    capabilities: { browserName: 'chrome' }
})
```

#### `attach(attachOptions)` {#attachattachoptions}

Conecta-se a uma sessão do WebdriverIO em execução.

##### Parâmetros {#paramaters-4}

- `attachOptions`: instância à qual anexar uma sessão ou pelo menos um objeto com uma propriedade `sessionId` (ex.: `{ sessionId: 'xxx' }`)

##### Retorna {#returns-3}

- Objeto [Browser](/docs/api/browser)

##### Exemplo {#example-4}

```js
import { remote, attach } from 'webdriverio'

const browser = await remote({...})
const newBrowser = await attach(browser)
```

#### `multiRemote(multiRemoteOptions)` {#multiremotemultiremoteoptions}

Inicia uma instância multi-remote que permite controlar várias sessões dentro de uma única instância. Confira nossos [exemplos de multi-remote](https://github.com/webdriverio/webdriverio/tree/main/examples/multiremote) para casos de uso concretos.

##### Parâmetros {#paramaters-5}

- `multiRemoteOptions`: um objeto com chaves representando o nome do navegador e suas [Opções do WebdriverIO](/docs/configuration#webdriverio).

##### Retorna {#returns-4}

- Objeto [Browser](/docs/api/browser)

##### Exemplo {#example-5}

```js
import { multiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: {
        capabilities: { browserName: 'chrome' }
    },
    myFirefoxBrowser: {
        capabilities: { browserName: 'firefox' }
    }
})
await matrix.url('http://json.org')
await matrix.getInstance('browserA').url('https://google.com')

console.log(await matrix.getTitle())
// retorna ['Google', 'JSON']
```

#### `attachMultiRemote(attachOptions, { automationProtocol })` {#attachmultiremoteattachoptions--automationprotocol-}

Conecta uma instância multi-remote a sessões que já estão em execução, por exemplo, para reutilizar as sessões de uma chamada anterior de `multiRemote`. Se uma instância falhar ao se conectar, a função é rejeitada com esse erro e as sessões permanecem abertas: elas pertencem a quem fez a chamada. As instâncias que conseguiram se conectar fecham sua conexão WebDriver Bidi.

##### Parâmetros {#paramaters-6}

- `attachOptions`: um objeto com chaves representando o nome do navegador e as opções de [`attach`](#attachattachoptions) de sua sessão (pelo menos `sessionId`)
- `automationProtocol` (opcional): protocolo de automação da instância multi-remote, como em `multiRemote`

##### Retorna {#returns-5}

- Objeto [Browser](/docs/api/browser) com as instâncias conectadas, na ordem de `attachOptions`

##### Exemplo {#example-6}

```js
import { multiRemote, attachMultiRemote } from 'webdriverio'

const matrix = await multiRemote({
    myChromeBrowser: { capabilities: { browserName: 'chrome' } },
    myFirefoxBrowser: { capabilities: { browserName: 'firefox' } }
})

const attachOptions = Object.fromEntries(matrix.instances.map((name) => {
    const { sessionId, capabilities, options } = matrix.getInstance(name)
    return [name, { sessionId, capabilities, options }]
}))
const sameMatrix = await attachMultiRemote(attachOptions)
```

#### `Key` {#key}

Um objeto contendo constantes de caracteres especiais para uso com o comando [`browser.keys`](/docs/api/browser/keys). Essas constantes representam teclas especiais que podem ser enviadas ao navegador, como `Enter`, `Tab`, `Escape`, teclas de seta, teclas de função e mais.

##### Exemplo {#example-7}

```js
import { Key } from 'webdriverio'

// Pressionar a tecla Enter
await browser.keys(Key.Enter)

// Usar Ctrl+A para selecionar tudo (funciona em várias plataformas)
await browser.keys([Key.Ctrl, 'a'])

// Navegar com as teclas de seta
await browser.keys([Key.ArrowDown, Key.ArrowDown, Key.Enter])
```

##### Teclas Disponíveis {#available-keys}

As seguintes teclas especiais estão disponíveis através do objeto `Key`:

**Teclas Modificadoras:**

| Constante | Descrição |
|----------|-------------|
| `Key.Ctrl` | Tecla de controle multiplataforma (Command no Mac, Control no Windows/Linux) |
| `Key.Control` | Tecla Control |
| `Key.Shift` | Tecla Shift |
| `Key.Alt` | Tecla Alt |
| `Key.Command` | Tecla Command (Mac) |
| `Key.NULL` | Tecla Null/liberação — libera todas as teclas modificadoras atualmente pressionadas |

**Teclas de Navegação:**

| Constante | Descrição |
|----------|-------------|
| `Key.Cancel` | Tecla Cancel |
| `Key.Help` | Tecla Help |
| `Key.Backspace` | Tecla Backspace |
| `Key.Tab` | Tecla Tab |
| `Key.Clear` | Tecla Clear |
| `Key.Return` | Tecla Return |
| `Key.Enter` | Tecla Enter |
| `Key.Pause` | Tecla Pause |
| `Key.Escape` | Tecla Escape |
| `Key.Space` | Tecla de espaço |
| `Key.PageUp` | Tecla Page Up |
| `Key.PageDown` | Tecla Page Down |
| `Key.End` | Tecla End |
| `Key.Home` | Tecla Home |
| `Key.ArrowLeft` | Tecla de seta para a esquerda |
| `Key.ArrowUp` | Tecla de seta para cima |
| `Key.ArrowRight` | Tecla de seta para a direita |
| `Key.ArrowDown` | Tecla de seta para baixo |
| `Key.Insert` | Tecla Insert |
| `Key.Delete` | Tecla Delete |

**Teclas de Caracteres:**

| Constante | Descrição |
|----------|-------------|
| `Key.Semicolon` | Tecla de ponto e vírgula |
| `Key.Equals` | Tecla de igual |

**Teclas do Teclado Numérico:**

| Constante | Descrição |
|----------|-------------|
| `Key.Numpad0` - `Key.Numpad9` | Teclado numérico 0-9 |
| `Key.Multiply` | Multiplicação do teclado numérico |
| `Key.Add` | Adição do teclado numérico |
| `Key.Separator` | Separador do teclado numérico |
| `Key.Subtract` | Subtração do teclado numérico |
| `Key.Decimal` | Decimal do teclado numérico |
| `Key.Divide` | Divisão do teclado numérico |

**Teclas de Função:**

| Constante | Descrição |
|----------|-------------|
| `Key.F1` - `Key.F12` | Teclas de função F1 a F12 |

**Outras Teclas:**

| Constante | Descrição |
|----------|-------------|
| `Key.ZenkakuHankaku` | Tecla Zenkaku/Hankaku (japonês) |

:::info Teclas Modificadoras Multiplataforma

A constante `Key.Ctrl` oferece uma forma conveniente de usar o modificador "control" em diferentes sistemas operacionais. No macOS, ela corresponde à tecla `Command`, enquanto no Windows e no Linux corresponde à tecla `Control`. Isso é útil ao escrever testes que precisam funcionar em várias plataformas, por exemplo, para operações de selecionar tudo (`Ctrl+A`), copiar (`Ctrl+C`) ou colar (`Ctrl+V`).

:::

## `@wdio/cli` {#wdiocli}

Em vez de chamar o comando `wdio`, você também pode incluir o test runner como módulo e executá-lo em um ambiente arbitrário. Para isso, você precisará importar o pacote `@wdio/cli` como módulo, assim:

<Tabs
  defaultValue="esm"
  values={[
    {label: 'EcmaScript Modules', value: 'esm'},
    {label: 'CommonJS', value: 'cjs'}
  ]
}>
<TabItem value="esm">

```js
import Launcher from '@wdio/cli'
```

</TabItem>
<TabItem value="cjs">

```js
const Launcher = require('@wdio/cli').default
```

</TabItem>
</Tabs>

Depois disso, crie uma instância do launcher e execute o teste.

#### `Launcher(configPath, opts)` {#launcherconfigpath-opts}

O construtor da classe `Launcher` espera a URL do arquivo de configuração e um objeto `opts` com configurações que sobrescreverão as do arquivo de configuração.

##### Parâmetros {#paramaters-7}

- `configPath`: caminho para o `wdio.conf.js` a ser executado
- `opts`: argumentos ([`<RunCommandArguments>`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/types.ts#L51-L77)) para sobrescrever valores do arquivo de configuração

##### Exemplo {#example-8}

```js
const wdio = new Launcher(
    '/path/to/my/wdio.conf.js',
    { spec: '/path/to/a/single/spec.e2e.js' }
)

wdio.run().then((exitCode) => {
    process.exit(exitCode)
}, (error) => {
    console.error('Launcher failed to start the test', error.stacktrace)
    process.exit(1)
})
```

O comando `run` retorna uma [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise). Ela é resolvida se os testes foram executados com sucesso ou falharam, e é rejeitada se o launcher não conseguiu iniciar a execução dos testes.

## `@wdio/browser-runner` {#wdiobrowser-runner}

Ao executar testes unitários ou de componentes usando o [browser runner](/docs/runner#browser-runner) do WebdriverIO, você pode importar utilitários de mock para seus testes, por exemplo:

```ts
import { fn, spyOn, mock, unmock } from '@wdio/browser-runner'
```

Os seguintes exports nomeados estão disponíveis:

#### `fn` {#fn}

Função mock, veja mais na [documentação oficial do Vitest](https://vitest.dev/api/mock.html#mock-functions).

#### `spyOn` {#spyon}

Função spy, veja mais na [documentação oficial do Vitest](https://vitest.dev/api/mock.html#mock-functions).

#### `mock` {#mock}

Método para fazer mock de um arquivo ou módulo de dependência.

##### Parâmetros {#paramaters-8}

- `moduleName`: um caminho relativo para o arquivo a ser mockado ou um nome de módulo.
- `factory`: função que retorna o valor mockado (opcional)

##### Exemplo {#example-9}

```js
mock('../src/constants.ts', () => ({
    SOME_DEFAULT: 'mocked out'
}))

mock('lodash', (origModuleFactory) => {
    const origModule = await origModuleFactory()
    return {
        ...origModule,
        pick: fn()
    }
})
```

#### `unmock` {#unmock}

Remove o mock de uma dependência definida no diretório de mocks manuais (`__mocks__`).

##### Parâmetros {#paramaters-9}

- `moduleName`: nome do módulo cujo mock deve ser removido.

##### Exemplo {#example-10}

```js
unmock('lodash')
```