---
id: debugging
title: Depuração
description: "Depure testes WebdriverIO com browser.debug, replay de execuções com falha no DevTools, breakpoints no VS Code ou WebStorm, estratégias para testes instáveis e profiling de CPU e heap."
---

A depuração é significativamente mais difícil quando vários processos geram dezenas de testes em vários navegadores.

<iframe width="560" height="315" src="https://www.youtube.com/embed/_bw_VWn5IzU" frameborder="0" allowFullScreen></iframe>

Para começar, é extremamente útil limitar o paralelismo definindo `maxInstances` como `1` e direcionando apenas as specs e navegadores que precisam ser depurados.

Em `wdio.conf`:

```js
export const config = {
    // ...
    maxInstances: 1,
    specs: [
        '**/myspec.spec.js'
    ],
    capabilities: [{
        browserName: 'firefox'
    }],
    // ...
}
```

## O Comando Debug {#the-debug-command}

Em muitos casos, você pode usar [`browser.debug()`](/docs/api/browser/debug) para pausar seu teste e inspecionar o navegador.

Sua interface de linha de comando também mudará para o modo REPL. Esse modo permite que você experimente comandos e elementos na página. No modo REPL, você pode acessar o objeto `browser`&mdash;ou as funções `$` e `$$`&mdash;assim como faz nos seus testes.

Ao usar `browser.debug()`, você provavelmente precisará aumentar o timeout do test runner para evitar que ele reprove o teste por demorar demais. Por exemplo:

Em `wdio.conf`:

```js
jasmineOpts: {
    defaultTimeoutInterval: (24 * 60 * 60 * 1000)
}
```

Consulte [timeouts](timeouts) para mais informações sobre como fazer isso usando outros frameworks.

Para prosseguir com os testes após a depuração, no shell use o atalho `^C` ou o comando `.exit`.

### Pausar para um agente de codificação (`--debug=agent`) {#pause-for-a-coding-agent---debugagent}

`wdio run --debug=agent` aumenta o timeout do framework para 24 horas e pausa o worker quando uma spec chama `await browser.debug()` ou quando um teste falha. A execução imprime uma linha como:

```text
Paused in cart.e2e.ts › adds a blue t-shirt. Inspect with `wdio session -s debug-0-0 snapshot`, continue with `wdio session -s debug-0-0 resume`.
```

Inspecione o navegador pausado com [`wdio session`](/docs/session/debug) (`snapshot`, `exec`, …) e, em seguida, use `wdio session -s debug-0-0 resume` para continuar. `wdio session -s debug-0-0 close` reprova o teste pausado com `Session closed from wdio session`. O nome da sessão é `debug-<cid>` (`debug-0-0` para o primeiro worker). O restante desse fluxo de trabalho está na seção [WebdriverIO Session](/docs/session).

## Reproduzir um teste com falha com o DevTools {#replay-a-failed-test-with-devtools}

`browser.debug()` pausa um teste que ainda está em execução. Para descobrir por que um teste já falhou, incluindo um que falha apenas no CI, o [WebdriverIO DevTools](/docs/devtools) registra a página, o screenshot, as requisições de rede e a saída do console de cada comando, para que você possa percorrer a execução passo a passo depois. Instale `@wdio/devtools-service`, adicione `'devtools'` a `services` em `wdio.conf`, execute a spec com falha e selecione o comando que falhou no dashboard. No CI, o modo trace mantém um arquivo reproduzível de cada teste com falha.

O guia [Debug WebdriverIO Tests](/docs/devtools/debug-webdriverio-tests) aborda um teste que falha na sua máquina, um teste que falha apenas no CI e um teste instável. O mesmo funciona para testes [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript e Python) e [Nightwatch](/docs/devtools/debug-nightwatch-tests).

## Configuração dinâmica {#dynamic-configuration}

Observe que `wdio.conf.js` pode conter Javascript. Como você provavelmente não quer alterar permanentemente seu valor de timeout para 1 dia, muitas vezes pode ser útil alterar essas configurações pela linha de comando usando uma variável de ambiente.

Usando essa técnica, você pode alterar a configuração dinamicamente:

```js
const debug = process.env.DEBUG
const defaultCapabilities = ...
const defaultTimeoutInterval = ...
const defaultSpecs = ...

export const config = {
    // ...
    maxInstances: debug ? 1 : 100,
    capabilities: debug ? [{ browserName: 'chrome' }] : defaultCapabilities,
    execArgv: debug ? ['--inspect'] : [],
    jasmineOpts: {
      defaultTimeoutInterval: debug ? (24 * 60 * 60 * 1000) : defaultTimeoutInterval
    }
    // ...
}
```

Você pode então prefixar o comando `wdio` com a flag `debug`:

```
$ DEBUG=true npx wdio wdio.conf.js --spec ./tests/e2e/myspec.test.js
```

...e depurar seu arquivo de spec com o DevTools!

## Depuração com Visual Studio Code (VSCode) {#debugging-with-visual-studio-code-vscode}

Se você quiser depurar seus testes com breakpoints na versão mais recente do VSCode, há duas opções para iniciar o depurador, sendo a opção 1 o método mais fácil:
 1. anexar o depurador automaticamente
 2. anexar o depurador usando um arquivo de configuração

### VSCode Toggle Auto Attach {#vscode-toggle-auto-attach}

Você pode anexar o depurador automaticamente seguindo estes passos no VSCode:
 - Pressione CMD + Shift + P (Linux e Macos) ou CTRL + Shift + P (Windows)
 - Digite "attach" no campo de entrada
 - Selecione "Debug: Toggle Auto Attach"
 - Selecione "Only With Flag"

 É isso! Agora, quando você executar seus testes (lembre-se de que você precisará da flag --inspect definida na sua configuração, como mostrado anteriormente), o depurador será iniciado automaticamente e parará no primeiro breakpoint que alcançar.

### Arquivo de configuração do VSCode {#vscode-configuration-file}

É possível executar todos ou apenas os arquivos de spec selecionados. As configurações de depuração devem ser adicionadas a `.vscode/launch.json`; para depurar a spec selecionada, adicione a seguinte configuração:
```
{
    "name": "run select spec",
    "type": "node",
    "request": "launch",
    "args": ["wdio.conf.js", "--spec", "${file}"],
    "cwd": "${workspaceFolder}",
    "autoAttachChildProcesses": true,
    "program": "${workspaceRoot}/node_modules/@wdio/cli/bin/wdio.js",
    "console": "integratedTerminal",
    "skipFiles": [
        "${workspaceFolder}/node_modules/**/*.js",
        "${workspaceFolder}/lib/**/*.js",
        "<node_internals>/**/*.js"
    ]
},
```

Para executar todos os arquivos de spec, remova `"--spec", "${file}"` de `"args"`

Exemplo: [.vscode/launch.json](https://github.com/mgrybyk/webdriverio-devtools/blob/master/.vscode/launch.json)

Informações adicionais: https://code.visualstudio.com/docs/nodejs/nodejs-debugging

## Repl dinâmico com Atom {#dynamic-repl-with-atom}

Se você é um hacker do [Atom](https://atom.io/), pode experimentar o [`wdio-repl`](https://github.com/kurtharriger/wdio-repl) de [@kurtharriger](https://github.com/kurtharriger), que é um repl dinâmico que permite executar linhas de código individuais no Atom. Assista a [este](https://www.youtube.com/watch?v=kdM05ChhLQE) vídeo no YouTube para ver uma demonstração.

## Depuração com WebStorm / Intellij {#debugging-with-webstorm--intellij}
Você pode criar uma configuração de depuração node.js assim:
![Screenshot from 2021-05-29 17-33-33](https://user-images.githubusercontent.com/18728354/120088460-81844c00-c0a5-11eb-916b-50f21c8472a8.png)
Assista a este [vídeo no YouTube](https://www.youtube.com/watch?v=Qcqnmle6Wu8) para mais informações sobre como criar uma configuração.

## Depuração de testes instáveis {#debugging-flaky-tests}

Testes instáveis (flaky) podem ser muito difíceis de depurar, então aqui estão algumas dicas de como você pode tentar reproduzir localmente aquele resultado instável que obteve no seu CI.

### Comparar uma execução com falha com uma aprovada {#compare-a-failed-run-with-a-passing-one}
O [Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) do DevTools mantém a execução com falha, executa o teste novamente e alinha as duas execuções comando por comando, com sua rede e console, de modo que o primeiro ponto em que elas diferem seja destacado. Consulte [Debug a flaky test](/docs/devtools/debug-webdriverio-tests#debug-a-flaky-test).

### Rede {#network}
Para depurar instabilidades relacionadas à rede, use o comando [throttleNetwork](https://webdriver.io/docs/api/browser/throttleNetwork).
```js
await browser.throttleNetwork('Regular3G')
```

### Velocidade de renderização {#rendering-speed}
Para depurar instabilidades relacionadas à velocidade do dispositivo, use o comando [throttleCPU](https://webdriver.io/docs/api/browser/throttleCPU).
Isso fará com que suas páginas sejam renderizadas mais lentamente, o que pode ser causado por muitos fatores, como a execução de múltiplos processos no seu CI, que podem estar deixando seus testes mais lentos.
```js
await browser.throttleCPU(4)
```

### Velocidade de execução dos testes {#test-execution-speed}

Se seus testes não parecerem afetados, é possível que o WebdriverIO seja mais rápido do que a atualização do framework frontend / navegador. Isso acontece ao usar asserções síncronas, já que o WebdriverIO não tem mais a chance de tentar novamente essas asserções. Alguns exemplos de código que podem quebrar por causa disso:
```js
expect(elementList.length).toEqual(7) // list might not be populated at the time of the assertion
expect(await elem.getText()).toEqual('this button was clicked 3 times') // text might not be updated yet at the time of assertion resulting in an error ("this button was clicked 2 times" does not match the expected "this button was clicked 3 times")
expect(await elem.isDisplayed()).toBe(true) // might not be displayed yet
```
Para resolver esse problema, devem ser usadas asserções assíncronas. Os exemplos acima ficariam assim:
```js
await expect(elementList).toBeElementsArrayOfSize(7)
await expect(elem).toHaveText('this button was clicked 3 times')
await expect(elem).toBeDisplayed()
```
Usando essas asserções, o WebdriverIO aguardará automaticamente até que a condição seja satisfeita. Ao verificar texto, isso significa que o elemento precisa existir e o texto precisa ser igual ao valor esperado.
Falamos mais sobre isso no nosso [Guia de Boas Práticas](https://webdriver.io/docs/bestpractices#use-the-built-in-assertions).

## Profiling de desempenho {#performance-profiling}

O WebdriverIO permite capturar perfis de desempenho dos seus testes para identificar gargalos na execução ou vazamentos de memória. Isso usa os recursos nativos de profiling do Node.js.

### Profiling de CPU {#cpu-profiling}

Para capturar um perfil de CPU, você pode usar a flag de CLI `--cpu-prof` ou definir `cpuProf: true` na sua configuração.

```bash
npx wdio run wdio.conf.js --cpu-prof
```

Isso gerará um arquivo `.cpuprofile` no diretório `./profiles` (padrão) para cada processo worker. Você pode carregar esse arquivo em **Chrome DevTools > Performance > Load Profile** para analisar a execução.

### Profiling de Heap {#heap-profiling}

Para capturar um perfil de Heap, use a flag de CLI `--heap-prof` ou defina `heapProf: true` na sua configuração.

```bash
npx wdio run wdio.conf.js --heap-prof
```

Isso gera um arquivo `.heapprofile` no diretório `./profiles` (usa o sampling heap profiler). Você pode carregá-lo em **Chrome DevTools > Memory > Load** para analisar o uso de memória.

### Métricas de tempo {#timing-metrics}

Quando o profiling está ativado, o WebdriverIO também registra automaticamente métricas de tempo para as fases de setup, execução e teardown do seu teste, ajudando você a entender onde o tempo está sendo gasto.

```
📊 Performance Metrics:
────────────────────────────────────────
  Setup:     1.25s
  Execution: 3.42s
  Teardown:  0.15s
```