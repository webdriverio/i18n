---
id: customreporter
title: Reporter personalizado
description: "Crea un reporter personalizado para el testrunner de WDIO sobre @wdio/reporter, gestiona los eventos del runner y publícalo en NPM."
---

Puedes escribir tu propio reporter personalizado para el test runner de WDIO, adaptado a tus necesidades. ¡Y es fácil!

Todo lo que necesitas hacer es crear un módulo de node que herede del paquete `@wdio/reporter`, para que pueda recibir mensajes de la prueba.

La configuración básica debería verse así:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    constructor(options) {
        /*
         * hacer que el reporter escriba en el flujo de salida por defecto
         */
        options = Object.assign(options, { stdout: true })
        super(options)
    }

    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

Para usar este reporter, todo lo que necesitas hacer es asignarlo a la propiedad `reporter` en tu configuración.


Tu archivo `wdio.conf.js` debería verse así:

```js
import CustomReporter from './reporter/my.custom.reporter'

export const config = {
    // ...
    reporters: [
        /**
         * usar la clase de reporter importada
         */
        [CustomReporter, {
            someOption: 'foobar'
        }],
        /**
         * usar la ruta absoluta al reporter
         */
        ['/path/to/reporter.js', {
            someOption: 'foobar'
        }]
    ],
    // ...
}
```

También puedes publicar el reporter en NPM para que todos puedan usarlo. Nombra el paquete como otros reporters, `wdio-<reportername>-reporter`, y etiquétalo con palabras clave como `wdio` o `wdio-reporter`.

## Manejador de eventos {#event-handler}

Puedes registrar un manejador de eventos para varios eventos que se disparan durante las pruebas. Todos los siguientes manejadores recibirán payloads con información útil sobre el estado y el progreso actuales.

La estructura de estos objetos payload depende del evento y está unificada entre los frameworks (Mocha, Jasmine, Cucumber y Vitest). Una vez que implementes un reporter personalizado, debería funcionar con todos los frameworks.

La siguiente lista contiene todos los métodos posibles que puedes añadir a tu clase de reporter:

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onRunnerStart() {}
    onBeforeCommand() {}
    onAfterCommand() {}
    onSuiteStart() {}
    onHookStart() {}
    onHookEnd() {}
    onTestStart() {}
    onTestPass() {}
    onTestFail() {}
    onTestRetry() {}
    onTestSkip() {}
    onTestPending() {}
    onTestEnd() {}
    onContextEnd() {} // experimental, ver "Reporters y pruebas en paralelo"
    onSuiteRetry() {}
    onUnitStart() {} // experimental, ver la API de unidades
    onUnitRetry() {} // experimental, ver la API de unidades
    onUnitEnd() {} // experimental, ver la API de unidades
    onSuiteEnd() {}
    onRunnerEnd() {}
}
```

Los nombres de los métodos se explican por sí mismos.

Después de `onTestPass`, `onTestFail`, `onTestSkip` u `onTestPending`, cada framework llama a `onTestEnd` para la misma prueba: Cucumber también, para cada paso (o cada escenario con `scenarioLevelReporter`). Cuando una prueba se reintenta, su intento fallido termina con `onTestRetry` y no recibe `onTestEnd`. Con Cucumber a nivel de paso, se reintenta el escenario: el paso que falla recibe `onTestRetry` en lugar de `onTestFail`, cada paso del intento fallido termina con `onTestEnd` como de costumbre, y `onSuiteRetry` inicia el siguiente intento y elimina los pasos del intento fallido de `this.counts` (`this.counts.hooks` conserva los hooks de cada intento, como en un reintento de Mocha). `onSuiteRetry` ve el nuevo `suite.retries` y las pruebas y hooks del intento fallido; la clase base los borra después. Termina tu trabajo para una prueba en `onTestEnd`, no en los métodos de resultado. Un `BeforeAll` o `AfterAll` de Cucumber se ejecuta una vez, fuera de cualquier escenario: llega como `onHookStart` cuando comienza y `onHookEnd` cuando termina (con `error` cuando falla), bajo la suite de la feature, con `hookKind` `beforeAll` / `afterAll` y `hookSuiteUid` establecido al uid de la feature. Uno que pasa también llega, de modo que los comandos y logs de su cuerpo le pertenecen. Los propios hooks `beforeFeature` / `afterFeature` de WebdriverIO no envían ningún evento de hook.

Para imprimir algo en un evento determinado, usa el método `this.write(...)`, que proporciona la clase padre `WDIOReporter`. Este envía el contenido a `stdout` o a un archivo de log (según las opciones del reporter).

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestPass(test) {
        this.write(`Congratulations! Your test "${test.title}" passed 👏`)
    }
}
```

Ten en cuenta que no puedes aplazar la ejecución de las pruebas de ninguna manera.

Todos los manejadores de eventos deben ejecutar rutinas síncronas (o te encontrarás con condiciones de carrera).

Asegúrate de consultar la [sección de ejemplos](https://github.com/webdriverio/webdriverio/tree/main/examples/wdio), donde puedes encontrar un ejemplo de reporter personalizado que imprime el nombre de cada evento.

Si has implementado un reporter personalizado que podría ser útil para la comunidad, ¡no dudes en hacer un Pull Request para que podamos poner el reporter a disposición del público!

Además, si ejecutas el testrunner de WDIO mediante la interfaz `Launcher`, no puedes aplicar un reporter personalizado como función de la siguiente manera:

```js
import Launcher from '@wdio/cli'

import CustomReporter from './reporter/my.custom.reporter'

const launcher = new Launcher('/path/to/config.file.js', {
    // esto NO funcionará, porque CustomReporter no es serializable
    reporters: ['dot', CustomReporter]
})
```

## Reporters y pruebas en paralelo {#reporters-and-parallel-tests}

Con [pruebas en paralelo en un archivo spec](./ParallelTests.md), las pruebas de un archivo spec se solapan: el `onTestStart` de una prueba puede llegar antes del `onTestEnd` de otra, y los comandos de distintas pruebas se intercalan. `WDIOReporter` se encarga de esto por ti. En modo paralelo, los eventos del framework llevan dos campos adicionales:

- `parentUid` en `suite:start`, `hook:start` y `test:start`: el uid de la suite propietaria (`null` para una suite de nivel superior). El reporter añade la suite, el hook o la prueba a esa suite, no a la suite que comenzó en último lugar.
- `contextId` en los eventos de prueba y de comando: el contexto de navegación de la prueba. El reporter añade la salida del comando a la prueba que se ejecutó en ese contexto. Con Vitest, todas las pruebas de un archivo spec que tenga una prueba concurrente (`test.concurrent`, `describe.concurrent`) tienen un `contextId`: el id de la prueba de Vitest, no un contexto de navegación.

Las estadísticas de prueba, hook y suite conservan estos campos cuando el evento los tiene: en `onTestEnd(test)`, `test.contextId` es el contexto de navegación de la prueba y `test.parentUid` el uid de su suite. Sin modo paralelo, las estadísticas no tienen tales propiedades.

Por lo tanto, los árboles `suites`, `tests` y `hooks` del reporter son correctos. Si tu reporter mantiene su propio estado, indéxalo por el `uid` de la prueba o suite en lugar de rastrear una única prueba actual.

La salida que llega sin un evento, como la salida de consola o un evento personalizado de `process.emit`, no tiene `uid`. Llama a `this.getContextTest()` para obtener la prueba cuyo contexto de navegación la escribió. En modo paralelo devuelve la prueba que comenzó en último lugar en ese contexto, también después de su `test:end`, cuando se ejecutan sus hooks `afterEach` y `after`, y `undefined` cuando ninguna prueba comenzó en ese contexto o después de su `context:end`; sin modo paralelo devuelve la prueba que comenzó en último lugar. Los hooks `before()` de una prueba en paralelo se ejecutan antes de su `test:start`, por lo que ninguna prueba es aún propietaria del contexto; `this.getContextId()` devuelve el id de contexto sin procesar, que permanece igual durante toda la prueba.

```js
import WDIOReporter from '@wdio/reporter'

export default class CustomReporter extends WDIOReporter {
    onTestStart(test) {
        this.write(`start ${test.uid} ${test.title}\n`)
    }
    onTestEnd(test) {
        this.write(`end   ${test.uid} ${test.state}\n`)
    }
}
```

Algunos frameworks cuentan el error de un hook fallido una sola vez, como el fallo de una prueba. Vitest hace esto para `beforeEach` y `afterEach`: la prueba falla con el error del hook. Dicho hook tiene `hook.failedTestUid`, el uid de esa prueba, y la prueba también tiene el error (en `test.errors`, junto a su propio error, cuando el cuerpo de la prueba también falló). Muestra el hook como fallido, pero no lo cuentes como un fallo más. Los hooks de un intento que Vitest vuelve a ejecutar (`retry`) también tienen `hook.retried === true`; el error de ese intento está en su `test:retry` (`onTestRetry`), y sus estadísticas de prueba tienen `test.retried === true` (con todos los frameworks). Para contar fallos, usa el helper `hookCountsAsFailure(hook)` de `@wdio/reporter` y omite las pruebas con `test.retried`, de modo que tu reporter siga la misma regla que los reporters de WebdriverIO:

```js
import WDIOReporter, { hookCountsAsFailure } from '@wdio/reporter'

export default class CountingReporter extends WDIOReporter {
    failures = 0
    onHookEnd(hook) {
        if (hookCountsAsFailure(hook)) {
            this.failures++
        }
    }
    onTestFail(test) {
        this.failures++
    }
    onTestRetry() {
        // un intento reintentado no cuenta: su test:retry llega en lugar de test:fail
    }
}
```

`failedTestUid`, `retried` y `hookCountsAsFailure` son experimentales.

Los hooks `afterEach` y `after` de una prueba en paralelo se ejecutan después de su `test:end`. Para saber cuándo ha terminado un contexto, usa `onContextEnd(payload)`. Se llama después del último hook de la prueba (con Cucumber: después de los hooks `After` del último intento del escenario), y el contexto no envía más eventos después. El payload tiene `cid`, `specs`, `uid` (la última prueba del contexto; para un escenario de Cucumber sin pasos, el escenario) y `contextId`. Cierra o escribe ahí lo que tu reporter guarda para ese contexto.

:::warning Experimental

`context:end` y `onContextEnd` son experimentales: por ahora solo los envían el `parallelMode` de Mocha y Cucumber y las pruebas concurrentes de Vitest, y el nombre y el payload pueden cambiar.

:::

### Unidades {#units}

Una unidad es una prueba o escenario con todos sus intentos. En modo paralelo, una unidad es un contexto de navegación, desde su primer evento hasta `context:end`. En una ejecución secuencial, una unidad es una prueba, o un escenario de Cucumber (a nivel de paso, la suite del escenario). La unidad es la clave que se debe usar para el estado por prueba de un reporter, en ambos modos.

Un `ReporterUnit` tiene estos campos:

| Campo | Descripción |
|-------|-------------|
| `contextId` | El contexto de navegación de una unidad en paralelo. `undefined` en una ejecución secuencial. |
| `stats` | El escenario (nivel de paso de Cucumber) o la prueba. `undefined` antes de que comience, por ejemplo en un hook `before all` de `parallelMode` de Mocha (su unidad se abre en `hook:start`). |
| `test` | La prueba o paso que comenzó en último lugar en la unidad. |
| `attempt` | `0` para el primer intento. Cambia al inicio del siguiente intento: en el siguiente `test:start`, o en `suite:retry` para un escenario de Cucumber a nivel de paso. |
| `ended` | `true` a partir de `onUnitEnd`. |

El reporter llama a estos métodos. En ellos, `getContextUnit()`, `unitState()` y `attemptState()` usan la unidad del evento:

- `onUnitStart(unit)`: en el primer evento de un contexto paralelo (un `test:start`, un `test:pending` o un `suite:start` de escenario en un contexto que terminó inicia una nueva unidad), o en una prueba o escenario secuencial.
- `onUnitRetry(unit)`: un intento falló y se ejecuta de nuevo (`test:retry`, `suite:retry`). Llega antes de que la clase base borre las estadísticas del intento.
- `onUnitEnd(unit)`: en `context:end`. En una ejecución secuencial, después de los hooks `afterEach` de la prueba (en el siguiente evento de hook, prueba o suite), o en el `suite:end` del escenario. Una prueba sin `test:end` termina cuando comienza la siguiente unidad o al final de su suite. En otro caso, la unidad termina en `runner:end`. `onUnitEnd` llega después de `onContextEnd` y después del `onSuiteEnd` del escenario, por lo que estos métodos todavía ven la unidad abierta. En cualquier otro evento que termine la unidad (el siguiente hook, prueba o suite, `runner:end`), llega antes del método `on*` de ese evento.

Usa estos métodos para encontrar la unidad y mantener su estado:

- `this.getContextUnit(contextId?)`: la unidad del llamador. En un método `on*`, es la unidad del evento. En otro caso, es la unidad del contexto paralelo del llamador, o la unidad secuencial. Con `contextId`, es la última unidad de ese contexto. Las unidades y su estado permanecen durante toda la vida del reporter, también después de `runner:end`. Devuelve `undefined` para eventos del runner, eventos de suite (excepto un escenario de Cucumber), un hook `beforeAll` / `afterAll` que tiene un `hookKind` y ningún contexto, y para código fuera de todo contexto después del primer contexto paralelo.
- `this.unitOf(stats)`: la unidad de las estadísticas de una suite, hook o prueba.
- `this.unitState(key, init, target?)`: estado de tu reporter para la unidad. `init(unit)` se ejecuta en la primera llamada, y después se devuelve el mismo valor. Devuelve `undefined` cuando no hay unidad. `target` es un id de contexto o una unidad.
- `this.attemptState(key, init, target?)`: como `unitState`, pero nuevo para cada intento de la unidad.

En un método `on*` asíncrono, la unidad del evento solo se conoce antes del primer `await`. Guárdala (`const unit = this.unitOf(test)`) y pásala a `unitState()` / `attemptState()` después del `await`:

```ts
async onTestEnd(test: TestStats) {
    const unit = this.unitOf(test)
    await this.upload(test)
    this.unitState('uploads', () => [] as string[], unit)?.push(test.title)
}
```

Este reporter guarda las líneas de cada prueba en `unitState` y las imprime en `onUnitEnd`, también cuando las pruebas se ejecutan al mismo tiempo:

```ts
import WDIOReporter, { type ReporterUnit, type TestStats } from '@wdio/reporter'

export default class PerTestReporter extends WDIOReporter {
    #lines = (unit: ReporterUnit) => this.unitState('lines', () => [] as string[], unit)!

    onTestEnd(test: TestStats) {
        const unit = this.unitOf(test)
        if (unit) {
            this.#lines(unit).push(`${test.state} ${test.title}`)
        }
    }

    onUnitEnd(unit: ReporterUnit) {
        const lines = this.#lines(unit)
        this.write(`${unit.stats?.title} (attempt ${unit.attempt})\n  ${lines.join('\n  ')}\n`)
    }
}
```

### Helpers del árbol {#tree-helpers}

El reporter guarda la suite de cada objeto de estadísticas. Usa estos métodos para leer el árbol sin tu propia contabilidad:

- `this.parentOf(stats)`: la suite que contiene las estadísticas de la suite, hook o prueba. `undefined` para un objeto de estadísticas bajo la suite raíz.
- `this.pathOf(stats)`: las suites por encima de las estadísticas, de la más externa a la más interna, sin la suite raíz.
- `this.depthOf(stats)`: el número de estas suites.

### Propietario de un log y de un comando {#owner-of-a-log-and-a-command}

Para un log que no tiene evento, `getContextTest()` no siempre devuelve su propietario. En un hook, puede devolver `undefined` o la prueba que comenzó en último lugar. Llama a `this.getContextOwner()` para obtener las estadísticas propietarias de la salida del llamador: la prueba de su contexto paralelo; si no, el hook abierto de ese contexto (antes de su prueba, y después de un `suite:retry` hasta que el siguiente intento inicia un paso); si no, el hook `beforeAll` / `afterAll` abierto que tiene un `hookKind` y ningún contexto; si no, en un escenario secuencial de Cucumber antes de su primer paso, el hook abierto (con un `hookKind`) de ese escenario. Si no hay contexto en una ejecución paralela y no se está ejecutando ninguna prueba en paralelo, el propietario es la última prueba de la unidad que se abrió en último lugar, no la prueba que comenzó en último lugar. En todos los demás casos, es lo mismo que `getContextTest()`. El comportamiento de `getContextTest()` y `getContextId()` no cambia.

### Hooks {#hooks}

Los frameworks pueden enviar estos campos en un hook. Un framework que no envía `hookKind` mantiene las antiguas reglas de propietario del reporter, que usan el título del hook. Si escribes un adaptador para un framework, envía `hookKind` para obtener las nuevas reglas.

- `hook.hookKind`: `'beforeAll'`, `'beforeEach'`, `'afterEach'`, `'afterAll'`, `'beforeStep'` o `'afterStep'`.
- `hook.hookSuiteUid`: el uid de la suite que declara un hook `beforeAll` / `afterAll`.
- `this.hookOwner(hook)`: el propietario de un hook (`ReporterUnit | SuiteStats | undefined`). Es su unidad, o `undefined` cuando el hook no tiene unidad. Para un hook `beforeAll` / `afterAll` que tiene un `hookKind` y ningún contexto, es la suite (`hookSuiteUid`, si no `parentOf(hook)`). Cuando ese hook es un hook de la suite raíz (por ejemplo, un `before` raíz de Mocha), también es `undefined`.
- `isContextlessAllHook(hook)` (una exportación de `@wdio/reporter`): `true` para un hook `beforeAll` / `afterAll` que tiene un `hookKind` y ningún contexto. Dicho hook pertenece a su suite, no a una unidad.
- `this.isFeatureHook(hook)`: `true` para un hook de una feature de Cucumber (`BeforeAll` / `AfterAll`): la suite del hook es una `feature`.
- `hook.output`: los comandos de un hook `beforeAll` / `afterAll` que tiene un `hookKind` y ningún contexto, de un hook de un contexto paralelo que se ejecuta antes de su prueba, y de un hook con un `hookKind` de un escenario secuencial de Cucumber antes de su primer paso (un `Before`). El array existe después del primer comando.
- `suite.isRoot`: `true` solo para la suite raíz del reporter (`this.currentSuites[0]`). Contiene las pruebas y hooks que no están en ninguna suite, por ejemplo un `it()` o `before()` de Mocha sin `describe()`. No recibe `suite:start`. Usa este campo, no el título `(root)`, para encontrarla.
- `test.file`: la ruta del archivo spec de la prueba (el archivo de feature para Cucumber), cuando el framework la envía (Mocha, Jasmine, Cucumber y Vitest lo hacen). Con archivos spec agrupados, cada prueba de Mocha fuera de todo `describe()` tiene su propio archivo spec. Una prueba de Jasmine fuera de todo `describe()` no tiene archivo.
- `hookStats.state`: el reporter base establece `'failed'` cuando el hook falló, o `'skipped'` cuando el framework omitió el hook (`this.skip()` de Mocha, resultado de hook `SKIPPED` de Cucumber). Un hook que pasa mantiene `undefined`. Un reporter puede establecer `'passed'` en sus propias estadísticas (`AllureReporter` lo hace). Cada reporter tiene su propio `HookStats`.

### Nombre del navegador {#browser-name}

`runner.capabilities` son las capabilities de la sesión (en una ejecución multi-remote, un mapa de los nombres de instancia a sus capabilities). Para mostrar el navegador que se ejecutó, usa `getBrowserNames(runner.capabilities, runner.isMultiRemote)` (una exportación de `@wdio/reporter`). Devuelve un nombre por cada sesión, en el orden de las instancias multi-remote: el resultado de `getBrowserName(caps)` (el navegador, si no la app de Appium), si no el nombre del dispositivo de Appium. Una sesión sin ninguno de estos no tiene entrada. Si tu reporter tiene una opción para el nombre del navegador, muestra esa opción cuando el usuario la establezca; si no, estos nombres. Para poner las capabilities en un nombre de archivo o de paquete, usa `sanitizeCaps(caps)`: devuelve una cadena de capabilities. Para obtener las capabilities de cada sesión con el nombre de su instancia multi-remote, usa `getSessions(runner.capabilities, runner.isMultiRemote)`: devuelve `{ name?, capabilities }[]` (`name` solo se establece en una ejecución multi-remote), desenvuelve `alwaysMatch` y conserva una instancia multi-remote sin capabilities con su nombre y capabilities vacías. Para mostrar una sesión móvil con su dispositivo y plataforma, usa `getSessionNames(runner.capabilities, runner.isMultiRemote)`: añade ` on <device> (<platform> <version>)` al nombre, por ejemplo `MyApp.app on iPhone 17 (iOS 18.2)`, y deja un navegador de escritorio tal como está.

`runner.specFileAttempt` es el intento del archivo spec con `specFileRetries`: `0` para el primero. Un reporter que escucha en `process` debe usar el método protegido `this.onProcess(event, handler)`: un proceso puede crear un reporter por job, por ejemplo con Vitest, y el listener se elimina cuando termina el runner del reporter. `@wdio/reporter` también exporta `knownFramework(name)` (el framework de una configuración del runner), `specFilePath(file)` (la ruta de un archivo spec, sin `file://`) y `relativeSpecFile(file)` (su ruta desde la carpeta de trabajo).

:::warning Experimental

La API de unidades, `getBrowserNames`, `getSessionNames`, `getSessions`, `sanitizeCaps`, `specFileAttempt`, `onProcess`, `knownFramework`, `specFilePath` y `relativeSpecFile` son experimentales: `ReporterUnit`, `onUnitStart`, `onUnitRetry`, `onUnitEnd`, `getContextUnit`, `unitOf`, `unitState`, `attemptState`, `parentOf`, `pathOf`, `depthOf`, `getContextOwner`, `hookOwner`, `isContextlessAllHook`, `isFeatureHook`, `HookKind`, `hookKind`, `hookSuiteUid`, `hook.output`, `suite.isRoot`, `test.file`, `SuiteStats.clearAttempt()` y el estado `'skipped'` de un hook. Los nombres y los resultados pueden cambiar.

:::

## Esperar hasta `isSynchronised` {#wait-until-issynchronised}

Si tu reporter tiene que ejecutar operaciones asíncronas para reportar los datos (p. ej., subir archivos de log u otros recursos), puedes sobrescribir el método `isSynchronised` en tu reporter personalizado para que el runner de WebdriverIO espere hasta que hayas calculado todo. Puedes ver un ejemplo de esto en [`@wdio/sumologic-reporter`](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sumologic-reporter/src/index.ts):

```js
export default class SumoLogicReporter extends WDIOReporter {
    constructor (options) {
        // ...
        this.unsynced = []
        this.interval = setInterval(::this.sync, this.options.syncInterval)
        // ...
    }

    /**
     * sobrescribir el método isSynchronised
     */
    get isSynchronised () {
        return this.unsynced.length === 0
    }

    /**
     * sincronizar archivos de log
     */
    sync () {
        // ...
        request({
            method: 'POST',
            uri: this.options.sourceAddress,
            body: logLines
        }, (err, resp) => {
            // ...
            /**
             * eliminar los logs transferidos del contenedor de logs
             */
            this.unsynced.splice(0, MAX_LINES)
            // ...
        }
    }
}
```

De esta forma, el runner esperará hasta que se haya subido toda la información de log.

## Publicar el reporter en NPM {#publish-reporter-on-npm}

Para que el reporter sea más fácil de usar y de descubrir por la comunidad de WebdriverIO, sigue estas recomendaciones:

* Los servicios deben usar esta convención de nombres: `wdio-*-reporter`
* Usa las palabras clave de NPM: `wdio-plugin`, `wdio-reporter`
* La entrada `main` debe hacer `export` de una instancia del reporter
* Reporter de ejemplo: [`@wdio/dot-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-dot-reporter)

Seguir el patrón de nombres recomendado permite añadir los servicios por su nombre:

```js
// Añadir wdio-custom-reporter
export const config = {
    // ...
    reporter: ['custom'],
    // ...
}
```

### Añadir el servicio publicado a la CLI y la documentación de WDIO {#add-published-service-to-wdio-cli-and-docs}

¡Apreciamos mucho cada nuevo plugin que pueda ayudar a otras personas a ejecutar mejores pruebas! Si has creado un plugin así, considera añadirlo a nuestra CLI y a la documentación para que sea más fácil de encontrar.

Abre un pull request con los siguientes cambios:

- añade tu servicio a la lista de [reporters compatibles](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L74-L91)) en el módulo de la CLI
- amplía la [lista de reporters](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/reporters.json) para añadir tu documentación a la página oficial de Webdriver.io