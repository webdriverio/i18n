---
id: debugging
title: Depuración
description: "Depura pruebas de WebdriverIO con browser.debug, la reproducción en DevTools de ejecuciones fallidas, puntos de interrupción en VS Code o WebStorm, estrategias para pruebas inestables y perfilado de CPU y heap."
---

La depuración es considerablemente más difícil cuando varios procesos generan decenas de pruebas en múltiples navegadores.

<iframe width="560" height="315" src="https://www.youtube.com/embed/_bw_VWn5IzU" frameborder="0" allowFullScreen></iframe>

Para empezar, es extremadamente útil limitar el paralelismo estableciendo `maxInstances` en `1` y seleccionando solo aquellos specs y navegadores que necesitan ser depurados.

En `wdio.conf`:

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

## El comando Debug {#the-debug-command}

En muchos casos, puedes usar [`browser.debug()`](/docs/api/browser/debug) para pausar tu prueba e inspeccionar el navegador.

Tu interfaz de línea de comandos también cambiará al modo REPL. Este modo te permite experimentar con comandos y elementos de la página. En el modo REPL, puedes acceder al objeto `browser`&mdash;o a las funciones `$` y `$$`&mdash;igual que en tus pruebas.

Al usar `browser.debug()`, probablemente necesitarás aumentar el tiempo de espera del ejecutor de pruebas para evitar que este marque la prueba como fallida por tardar demasiado. Por ejemplo:

En `wdio.conf`:

```js
jasmineOpts: {
    defaultTimeoutInterval: (24 * 60 * 60 * 1000)
}
```

Consulta [timeouts](timeouts) para obtener más información sobre cómo hacerlo con otros frameworks.

Para continuar con las pruebas después de depurar, usa en la terminal el atajo `^C` o el comando `.exit`.

### Pausar para un agente de programación (`--debug=agent`) {#pause-for-a-coding-agent---debugagent}

`wdio run --debug=agent` aumenta el tiempo de espera del framework a 24 horas y pausa el worker cuando un spec llama a `await browser.debug()` o cuando una prueba falla. La ejecución imprime una línea como esta:

```text
Paused in cart.e2e.ts › adds a blue t-shirt. Inspect with `wdio session -s debug-0-0 snapshot`, continue with `wdio session -s debug-0-0 resume`.
```

Inspecciona el navegador pausado con [`wdio session`](/docs/session/debug) (`snapshot`, `exec`, …) y luego usa `wdio session -s debug-0-0 resume` para continuar. `wdio session -s debug-0-0 close` hace fallar la prueba pausada con `Session closed from wdio session`. El nombre de la sesión es `debug-<cid>` (`debug-0-0` para el primer worker). El resto de ese flujo de trabajo se encuentra en la sección [WebdriverIO Session](/docs/session).

## Reproducir una prueba fallida con DevTools {#replay-a-failed-test-with-devtools}

`browser.debug()` pausa una prueba que todavía se está ejecutando. Para averiguar por qué una prueba ya ha fallado, incluida una que solo falla en CI, [WebdriverIO DevTools](/docs/devtools) registra la página, la captura de pantalla, las solicitudes de red y la salida de consola de cada comando, para que puedas recorrer la ejecución paso a paso después. Instala `@wdio/devtools-service`, añade `'devtools'` a `services` en `wdio.conf`, ejecuta el spec que falla y selecciona el comando fallido en el panel. En CI, el modo trace conserva un archivo reproducible de cada prueba fallida.

La guía [Debug WebdriverIO Tests](/docs/devtools/debug-webdriverio-tests) explica paso a paso una prueba que falla en tu máquina, una prueba que solo falla en CI y una prueba inestable. Lo mismo funciona para pruebas de [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript y Python) y [Nightwatch](/docs/devtools/debug-nightwatch-tests).

## Configuración dinámica {#dynamic-configuration}

Ten en cuenta que `wdio.conf.js` puede contener Javascript. Como probablemente no quieras cambiar permanentemente tu valor de tiempo de espera a 1 día, a menudo puede ser útil cambiar estos ajustes desde la línea de comandos usando una variable de entorno.

Usando esta técnica, puedes cambiar la configuración dinámicamente:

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

Luego puedes anteponer la variable `debug` al comando `wdio`:

```
$ DEBUG=true npx wdio wdio.conf.js --spec ./tests/e2e/myspec.test.js
```

...¡y depurar tu archivo de spec con DevTools!

## Depuración con Visual Studio Code (VSCode) {#debugging-with-visual-studio-code-vscode}

Si quieres depurar tus pruebas con puntos de interrupción en la última versión de VSCode, tienes dos opciones para iniciar el depurador, de las cuales la opción 1 es el método más sencillo:
 1. adjuntar el depurador automáticamente
 2. adjuntar el depurador usando un archivo de configuración

### VSCode Toggle Auto Attach {#vscode-toggle-auto-attach}

Puedes adjuntar el depurador automáticamente siguiendo estos pasos en VSCode:
 - Pulsa CMD + Shift + P (Linux y Macos) o CTRL + Shift + P (Windows)
 - Escribe "attach" en el campo de entrada
 - Selecciona "Debug: Toggle Auto Attach"
 - Selecciona "Only With Flag"

 ¡Eso es todo! Ahora, cuando ejecutes tus pruebas (recuerda que necesitarás tener el flag --inspect configurado en tu config como se mostró antes), se iniciará automáticamente el depurador y se detendrá en el primer punto de interrupción que alcance.

### Archivo de configuración de VSCode {#vscode-configuration-file}

Es posible ejecutar todos los archivos de spec o solo los seleccionados. Las configuraciones de depuración deben añadirse a `.vscode/launch.json`; para depurar el spec seleccionado, añade la siguiente configuración:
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

Para ejecutar todos los archivos de spec, elimina `"--spec", "${file}"` de `"args"`

Ejemplo: [.vscode/launch.json](https://github.com/mgrybyk/webdriverio-devtools/blob/master/.vscode/launch.json)

Información adicional: https://code.visualstudio.com/docs/nodejs/nodejs-debugging

## Repl dinámico con Atom {#dynamic-repl-with-atom}

Si eres un hacker de [Atom](https://atom.io/), puedes probar [`wdio-repl`](https://github.com/kurtharriger/wdio-repl) de [@kurtharriger](https://github.com/kurtharriger), que es un repl dinámico que te permite ejecutar líneas de código individuales en Atom. Mira [este](https://www.youtube.com/watch?v=kdM05ChhLQE) vídeo de YouTube para ver una demostración.

## Depuración con WebStorm / Intellij {#debugging-with-webstorm--intellij}
Puedes crear una configuración de depuración de node.js como esta:
![Screenshot from 2021-05-29 17-33-33](https://user-images.githubusercontent.com/18728354/120088460-81844c00-c0a5-11eb-916b-50f21c8472a8.png)
Mira este [vídeo de YouTube](https://www.youtube.com/watch?v=Qcqnmle6Wu8) para obtener más información sobre cómo crear una configuración.

## Depuración de pruebas inestables {#debugging-flaky-tests}

Las pruebas inestables pueden ser muy difíciles de depurar, así que aquí tienes algunos consejos sobre cómo intentar reproducir localmente ese resultado inestable que obtuviste en tu CI.

### Comparar una ejecución fallida con una exitosa {#compare-a-failed-run-with-a-passing-one}
[Preserve & Rerun](/docs/devtools/wdio/preserve-and-rerun) de DevTools conserva la ejecución fallida, vuelve a ejecutar la prueba y alinea ambas ejecuciones comando por comando, con su red y su consola, de modo que se resalta el primer punto en el que difieren. Consulta [Debug a flaky test](/docs/devtools/debug-webdriverio-tests#debug-a-flaky-test).

### Red {#network}
Para depurar la inestabilidad relacionada con la red, usa el comando [throttleNetwork](https://webdriver.io/docs/api/browser/throttleNetwork).
```js
await browser.throttleNetwork('Regular3G')
```

### Velocidad de renderizado {#rendering-speed}
Para depurar la inestabilidad relacionada con la velocidad del dispositivo, usa el comando [throttleCPU](https://webdriver.io/docs/api/browser/throttleCPU).
Esto hará que tus páginas se rendericen más lentamente, algo que puede deberse a muchas cosas, como ejecutar múltiples procesos en tu CI que podrían estar ralentizando tus pruebas.
```js
await browser.throttleCPU(4)
```

### Velocidad de ejecución de las pruebas {#test-execution-speed}

Si tus pruebas no parecen verse afectadas, es posible que WebdriverIO sea más rápido que la actualización del framework frontend / navegador. Esto ocurre al usar aserciones síncronas, ya que WebdriverIO ya no tiene la oportunidad de reintentar esas aserciones. Algunos ejemplos de código que pueden fallar por este motivo:
```js
expect(elementList.length).toEqual(7) // es posible que la lista no esté poblada en el momento de la aserción
expect(await elem.getText()).toEqual('this button was clicked 3 times') // es posible que el texto aún no se haya actualizado en el momento de la aserción, lo que provoca un error ("this button was clicked 2 times" no coincide con el esperado "this button was clicked 3 times")
expect(await elem.isDisplayed()).toBe(true) // es posible que aún no se muestre
```
Para resolver este problema, se deben usar aserciones asíncronas en su lugar. Los ejemplos anteriores quedarían así:
```js
await expect(elementList).toBeElementsArrayOfSize(7)
await expect(elem).toHaveText('this button was clicked 3 times')
await expect(elem).toBeDisplayed()
```
Con estas aserciones, WebdriverIO esperará automáticamente hasta que se cumpla la condición. Al comprobar texto, esto significa que el elemento debe existir y que el texto debe ser igual al valor esperado.
Hablamos más sobre esto en nuestra [Guía de buenas prácticas](https://webdriver.io/docs/bestpractices#use-the-built-in-assertions).

## Perfilado de rendimiento {#performance-profiling}

WebdriverIO te permite capturar perfiles de rendimiento de tus pruebas para identificar cuellos de botella en su ejecución o fugas de memoria. Para ello utiliza las capacidades nativas de perfilado de Node.js.

### Perfilado de CPU {#cpu-profiling}

Para capturar un perfil de CPU, puedes usar el flag de CLI `--cpu-prof` o establecer `cpuProf: true` en tu configuración.

```bash
npx wdio run wdio.conf.js --cpu-prof
```

Esto generará un archivo `.cpuprofile` en el directorio `./profiles` (por defecto) para cada proceso worker. Puedes cargar este archivo en **Chrome DevTools > Performance > Load Profile** para analizar la ejecución.

### Perfilado de heap {#heap-profiling}

Para capturar un perfil de heap, usa el flag de CLI `--heap-prof` o establece `heapProf: true` en tu configuración.

```bash
npx wdio run wdio.conf.js --heap-prof
```

Esto genera un archivo `.heapprofile` en el directorio `./profiles` (utiliza el perfilador de heap por muestreo). Puedes cargarlo en **Chrome DevTools > Memory > Load** para analizar el uso de memoria.

### Métricas de tiempo {#timing-metrics}

Cuando el perfilado está habilitado, WebdriverIO también registra automáticamente métricas de tiempo para las fases de preparación, ejecución y finalización de tu prueba, lo que te ayuda a entender en qué se está invirtiendo el tiempo.

```
📊 Performance Metrics:
────────────────────────────────────────
  Setup:     1.25s
  Execution: 3.42s
  Teardown:  0.15s
```