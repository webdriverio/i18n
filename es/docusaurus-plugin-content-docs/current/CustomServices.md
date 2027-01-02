---
id: customservices
title: Servicios personalizados
description: "Escribe un servicio launcher o worker personalizado para el testrunner de WDIO usando los hooks del testrunner, gestiona los errores del servicio y publícalo en NPM."
---

Puedes escribir tu propio servicio personalizado para el test runner de WDIO y adaptarlo a tus necesidades.

Los servicios son complementos creados para lógica reutilizable que simplifican las pruebas, gestionan tu conjunto de pruebas e integran resultados. Los servicios tienen acceso a los mismos [hooks](/docs/configurationfile) disponibles en el `wdio.conf.js`.

Hay dos tipos de servicios que se pueden definir: un servicio launcher que solo tiene acceso a los hooks `onPrepare`, `onWorkerStart`, `onWorkerEnd` y `onComplete`, los cuales solo se ejecutan una vez por ejecución de pruebas, y un servicio worker que tiene acceso a todos los demás hooks y se ejecuta para cada worker. Ten en cuenta que no puedes compartir variables (globales) entre ambos tipos de servicios, ya que los servicios worker se ejecutan en un proceso (worker) diferente.

Un servicio launcher se puede definir de la siguiente manera:

```js
export default class CustomLauncherService {
    // Si un hook devuelve una promesa, WebdriverIO esperará hasta que esa promesa se resuelva para continuar.
    async onPrepare(config, capabilities) {
        // TODO: algo antes de que se lancen todos los workers
    }

    onComplete(exitCode, config, capabilities) {
        // TODO: algo después de que los workers se apaguen
    }

    // métodos personalizados del servicio ...
}
```

Mientras que un servicio worker debería verse así:

```js
export default class CustomWorkerService {
    /**
     * `serviceOptions` contiene todas las opciones específicas del servicio
     * p. ej., si se define de la siguiente manera:
     *
     * ```
     * services: [['custom', { foo: 'bar' }]]
     * ```
     *
     * el parámetro `serviceOptions` será: `{ foo: 'bar' }`
     */
    constructor (serviceOptions, capabilities, config) {
        this.options = serviceOptions
    }

    /**
     * el objeto browser se pasa aquí por primera vez
     */
    async before(config, capabilities, browser) {
        this.browser = browser

        // TODO: algo antes de que se ejecuten todas las pruebas, p. ej.:
        await this.browser.setWindowSize(1024, 768)
    }

    after(exitCode, config, capabilities) {
        // TODO: algo después de que se ejecuten todas las pruebas
    }

    beforeTest(test, context) {
        // TODO: algo antes de cada ejecución de prueba de Mocha/Jasmine
    }

    beforeScenario(test, context) {
        // TODO: algo antes de cada ejecución de escenario de Cucumber
    }

    // otros hooks o métodos personalizados del servicio ...
}
```

Se recomienda almacenar el objeto browser a través del parámetro pasado en el constructor. Por último, expón ambos tipos de workers de la siguiente manera:

```js
import CustomLauncherService from './launcher'
import CustomWorkerService from './service'

export default CustomWorkerService
export const launcher = CustomLauncherService
```

Si estás usando TypeScript y quieres asegurarte de que los parámetros de los métodos hook tengan seguridad de tipos, puedes definir tu clase de servicio de la siguiente manera:

```ts
import type { Capabilities, Options, Services } from '@wdio/types'

export default class CustomWorkerService implements Services.ServiceInstance {
    constructor (
        private _options: MyServiceOptions,
        private _capabilities: Capabilities.RemoteCapability,
        private _config: WebdriverIO.Config,
    ) {
        // ...
    }

    // ...
}
```

## Servicios worker condicionales {#conditional-worker-services}

Un servicio puede decidir si su código worker es necesario para una ejecución de pruebas o para un worker en particular. Hay dos comprobaciones opcionales:

| Comprobación | Dónde se ejecuta | Argumentos | Efecto de devolver `false` |
| --- | --- | --- | --- |
| Exportación con nombre del módulo `shouldLoad` | Proceso launcher, después de importar el módulo del servicio | Configuración, todas las capabilities configuradas | El módulo del servicio no se importa en ningún worker. Su servicio launcher sigue ejecutándose. |
| Método estático del servicio worker `shouldRun` | Proceso worker, antes de construir el servicio | Opciones del servicio, capabilities de ese worker, configuración | El servicio worker no se construye, por lo que ninguno de sus hooks se ejecuta en ese worker. |

Usa `shouldLoad(config, capabilities)` para módulos de servicio configurados por nombre o ruta. Esta es una decisión a nivel de todo el paquete: si el mismo servicio aparece más de una vez con opciones diferentes, el resultado se aplica a todas esas entradas. Por ejemplo, un servicio personalizado que requiere credenciales remotas podría exportar:

```js
// wdio-custom-service/index.js
import CustomLauncherService from './launcher.js'
import CustomWorkerService from './service.js'

export function shouldLoad(config, capabilities) {
    return Boolean(config.user && config.key)
}

export default CustomWorkerService
export const launcher = CustomLauncherService
```

Usa `static shouldRun(options, capabilities, config)` para decidir por separado para cada entrada de servicio y cada worker. También funciona con clases de servicio personalizadas pasadas directamente en `services`. Por ejemplo, este servicio puede restringir sus hooks a un navegador configurado:

```js
// wdio-custom-service/service.js
export default class CustomWorkerService {
    static shouldRun(options, capabilities, config) {
        return !options.browserName || options.browserName === capabilities.browserName
    }

    before(capabilities, specs, browser) {
        // Se ejecuta solo en los workers que pasaron shouldRun.
    }
}
```

Con `services: [['custom', { browserName: 'chrome' }]]`, este servicio worker se construye solo para capabilities de Chrome, siempre que la comprobación `shouldLoad` del paquete también lo permita. El worker debe importar el módulo del servicio para llamar a `shouldRun`; devolver `false` desde este método no impide esa importación ni afecta al servicio launcher.

Ambas comprobaciones pueden devolver un booleano o una promesa de un booleano. WebdriverIO espera cada resultado, y solo `false` deshabilita la carga o la construcción. Los servicios sin estas comprobaciones mantienen su comportamiento actual. Los objetos de servicio ya construidos que contienen hooks no se modifican.

Si alguna de las comprobaciones lanza un error o se rechaza, la inicialización del servicio falla con un error que identifica el servicio. Esto difiere de los errores lanzados por los hooks del servicio, descritos a continuación.

## Manejo de errores del servicio {#service-error-handling}

Un Error lanzado durante un hook del servicio se registrará mientras el runner continúa. Si un hook de tu servicio es crítico para la configuración o el cierre del test runner, se puede usar el `SevereServiceError` expuesto desde el paquete `webdriverio` para detener el runner.

```js
import { SevereServiceError } from 'webdriverio'

export default class CustomServiceLauncher {
    async onPrepare(config, capabilities) {
        // TODO: algo crítico para la configuración antes de que se lancen todos los workers

        throw new SevereServiceError('Something went wrong.')
    }

    // métodos personalizados del servicio ...
}
```

En los hooks `beforeTest` y `afterTest`, un `SevereServiceError` hace fallar la prueba actual en lugar del runner, que continúa con la siguiente prueba. Esto se aplica a las pruebas de Mocha y Jasmine ejecutadas en Node.js; con el [browser runner](./Runner.md#browser-runner) el error solo se registra.

## Importar el servicio desde un módulo {#import-service-from-module}

Lo único que queda por hacer para usar este servicio es asignarlo a la propiedad `services`.

Modifica tu archivo `wdio.conf.js` para que se vea así:

```js
import CustomService from './service/my.custom.service'

export const config = {
    // ...
    services: [
        /**
         * usar la clase de servicio importada
         */
        [CustomService, {
            someOption: true
        }],
        /**
         * usar la ruta absoluta al servicio
         */
        ['/path/to/service.js', {
            someOption: true
        }]
    ],
    // ...
}
```

## Publicar el servicio en NPM {#publish-service-on-npm}

Para que los servicios sean más fáciles de usar y descubrir por la comunidad de WebdriverIO, sigue estas recomendaciones:

* Los servicios deben usar esta convención de nombres: `wdio-*-service`
* Usa las palabras clave de NPM: `wdio-plugin`, `wdio-service`
* La entrada `main` debe hacer `export` de una instancia del servicio
* Servicios de ejemplo: [`@wdio/sauce-service`](https://github.com/webdriverio/webdriverio/tree/main/packages/wdio-sauce-service)

Seguir el patrón de nombres recomendado permite añadir servicios por nombre:

```js
// Añadir wdio-custom-service
export const config = {
    // ...
    services: ['custom'],
    // ...
}
```

### Añadir el servicio publicado a la CLI y la documentación de WDIO {#add-published-service-to-wdio-cli-and-docs}

¡Agradecemos mucho cada nuevo plugin que pueda ayudar a otras personas a ejecutar mejores pruebas! Si has creado un plugin así, considera añadirlo a nuestra CLI y a la documentación para que sea más fácil de encontrar.

Abre un pull request con los siguientes cambios:

- añade tu servicio a la lista de [servicios compatibles](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-cli/src/constants.ts#L92-L128)) en el módulo de la CLI
- amplía la [lista de servicios](https://github.com/webdriverio/webdriverio/blob/main/infra/docs/src/3rd-party/services.json) para añadir tu documentación a la página oficial de Webdriver.io