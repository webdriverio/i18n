---
id: configuration
title: Configuración
description: "Consulta todas las opciones de configuración de WebDriver, WebdriverIO standalone y el testrunner de WDIO, incluidos todos los hooks del testrunner."
---

Según el [tipo de configuración](/docs/setuptypes) (p. ej., usando los bindings de protocolo sin procesar, WebdriverIO como paquete standalone o el testrunner de WDIO) hay un conjunto diferente de opciones disponibles para controlar el entorno.

## Opciones de WebDriver {#webdriver-options}

Las siguientes opciones se definen al usar el paquete de protocolo [`webdriver`](https://www.npmjs.com/package/webdriver):

### protocol {#protocol}

<Option type="String" default="http">

Protocolo que se usa al comunicarse con el servidor del driver.

</Option>

### hostname {#hostname}

<Option type="String" default="0.0.0.0">

Host de tu servidor del driver.

</Option>

### port {#port}

<Option type="Number" default="undefined">

Puerto en el que está tu servidor del driver.

</Option>

### path {#path}

<Option type="String" default="/">

Ruta al endpoint del servidor del driver.

</Option>

### queryParams {#queryparams}

<Option type="Object" default="undefined">

Parámetros de consulta que se propagan al servidor del driver.

</Option>

### user {#user}

<Option type="String" default="undefined">

Tu nombre de usuario del servicio en la nube (solo funciona para cuentas de [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) o [TestMu AI](https://www.testmuai.com/)). Si se establece, WebdriverIO configurará automáticamente las opciones de conexión por ti. Si no usas un proveedor en la nube, esto se puede usar para autenticar cualquier otro backend de WebDriver.

</Option>

### key {#key}

<Option type="String" default="undefined">

Tu clave de acceso o clave secreta del servicio en la nube (solo funciona para cuentas de [Sauce Labs](https://saucelabs.com), [Browserstack](https://www.browserstack.com), [TestingBot](https://testingbot.com) o [TestMu AI](https://www.testmuai.com/)). Si se establece, WebdriverIO configurará automáticamente las opciones de conexión por ti. Si no usas un proveedor en la nube, esto se puede usar para autenticar cualquier otro backend de WebDriver.

</Option>

### capabilities {#capabilities}

<Option type="Object" default="null">

Define las capabilities que quieres ejecutar en tu sesión de WebDriver. Consulta el [Protocolo WebDriver](https://w3c.github.io/webdriver/#capabilities) para más detalles.

Además de las capabilities basadas en WebDriver, puedes aplicar opciones específicas del navegador y del proveedor que permiten una configuración más profunda del navegador o dispositivo remoto. Estas están documentadas en la documentación del proveedor correspondiente, p. ej.:

- `goog:chromeOptions`: para [Google Chrome](https://chromedriver.chromium.org/capabilities#h.p_ID_106)
- `moz:firefoxOptions`: para [Mozilla Firefox](https://firefox-source-docs.mozilla.org/testing/geckodriver/Capabilities.html)
- `ms:edgeOptions`: para [Microsoft Edge](https://docs.microsoft.com/en-us/microsoft-edge/webdriver-chromium/capabilities-edge-options#using-the-edgeoptions-class)
- `sauce:options`: para [Sauce Labs](https://docs.saucelabs.com/dev/test-configuration-options/#desktop-and-mobile-capabilities-sauce-specific--optional)
- `bstack:options`: para [BrowserStack](https://www.browserstack.com/automate/capabilities?tag=selenium-4#)
- `selenoid:options`: para [Selenoid](https://github.com/aerokube/selenoid/blob/master/docs/special-capabilities.adoc)

Además, una utilidad útil es el [Automated Test Configurator](https://docs.saucelabs.com/basics/platform-configurator/) de Sauce Labs, que te ayuda a crear este objeto seleccionando con clics las capabilities que deseas.

</Option>
**Ejemplo:**

```js
{
    browserName: 'chrome', // opciones: `chrome`, `edge`, `firefox`, `safari`
    browserVersion: '27.0', // versión del navegador
    platformName: 'Windows 10' // plataforma del SO
}
```

Si ejecutas pruebas web o nativas en dispositivos móviles, `capabilities` difiere del protocolo WebDriver. Consulta la [documentación de Appium](https://appium.io/docs/en/latest/guides/caps/) para más detalles.

### logLevel {#loglevel}

<Option type="String" default="info" values="trace | debug | info | warn | error | silent">

Nivel de detalle del registro.

</Option>

### outputDir {#outputdir}

<Option type="String" default="null">

Directorio donde almacenar todos los archivos de log del testrunner (incluidos los logs de reporters y los logs de `wdio`). Si no se establece, todos los logs se transmiten a `stdout`. Como la mayoría de los reporters están hechos para registrar en `stdout`, se recomienda usar esta opción solo para reporters específicos donde tenga más sentido enviar el informe a un archivo (como el reporter `junit`, por ejemplo).

Al ejecutar en modo standalone, el único log generado por WebdriverIO será el log de `wdio`.

</Option>

### connectionRetryTimeout {#connectionretrytimeout}

<Option type="Number" default="120000">

Timeout para cualquier solicitud de WebDriver a un driver o grid.

</Option>

### connectionRetryCount {#connectionretrycount}

<Option type="Number" default="3">

Número máximo de reintentos de solicitudes al servidor de WebDriver. Se reintentan los fallos de red, los códigos de estado HTTP reintentables y `unknown error`. La mayoría de los errores W3C bien formados, como `session not created` o `timeout`, no se reintentan.

</Option>

### bidiResponseTimeout {#bidiresponsetimeout}

<Option type="Number" default="180000">

Timeout (en ms) para que un comando de WebDriver Bidi reciba una respuesta del navegador. Auméntalo si ejecutas comandos, p. ej. [`execute`](/docs/api/browser/execute), que legítimamente tardan más que el valor predeterminado en resolverse; de lo contrario, WebdriverIO deja de esperar antes de que el navegador termine.

`execute` también se detiene en el timeout `script` de la sesión (30 segundos por defecto, consulta [`setTimeout`](/docs/api/browser/setTimeout)). Para un timeout `script` mayor que `bidiResponseTimeout`, aumenta ambos.

</Option>

### bidiConnectTimeout {#bidiconnecttimeout}

<Option type="Number" default="10000">

Timeout (en ms) para que el navegador acepte la conexión de WebDriver Bidi. Después de él, la sesión continúa con WebDriver Classic, y los comandos exclusivos de Bidi como [`mock`](/docs/api/browser/mock) fallan. Auméntalo si un navegador que está ocupado al iniciarse, p. ej. varios navegadores que se inician al mismo tiempo en un runner de CI, acepta la conexión tarde. El mismo timeout limita la comprobación del servidor de WebDriver Bidi en una sesión de navegador de Appium: cuando el servidor no responde, la sesión continúa con WebDriver Classic y registra una advertencia.

Esta opción se aplica a sesiones en Node.js. En un navegador, por ejemplo con el [browser runner](/docs/runner#browser-runner), la conexión espera hasta que se abre o falla.

</Option>

### agent {#agent}

<Option type="Object" default={`{
    http: new http.Agent({ keepAlive: true }),
    https: new https.Agent({ keepAlive: true })
}`}>

Te permite usar un [agent](https://www.npmjs.com/package/got#agent)` http`/`https`/`http2` personalizado para realizar solicitudes.

</Option>

### headers {#headers}

<Option type="Object" default={`{}`}>

Especifica `headers` personalizados para pasar en cada solicitud de WebDriver. Si tu Selenium Grid requiere autenticación básica, recomendamos pasar un header `Authorization` a través de esta opción para autenticar tus solicitudes de WebDriver, p. ej.:

```ts wdio.conf.ts
import { Buffer } from 'buffer';
// Lee el nombre de usuario y la contraseña desde variables de entorno
const username = process.env.SELENIUM_GRID_USERNAME;
const password = process.env.SELENIUM_GRID_PASSWORD;

// Combina el nombre de usuario y la contraseña con dos puntos como separador
const credentials = `${username}:${password}`;
// Codifica las credenciales usando Base64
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

Función que intercepta las [opciones de solicitud HTTP](https://github.com/sindresorhus/got#options) antes de que se realice una solicitud de WebDriver

</Option>

### transformResponse {#transformresponse}

<Option type="(Response, RequestOptions) => Response" default="none">

Función que intercepta los objetos de respuesta HTTP después de que ha llegado una respuesta de WebDriver. A la función se le pasa el objeto de respuesta original como primer argumento y las `RequestOptions` correspondientes como segundo.

</Option>

### strictSSL {#strictssl}

<Option type="Boolean" default="true">

Si se requiere o no que el certificado SSL sea válido.

</Option>

### enableDirectConnect {#enabledirectconnect}

<Option type="Boolean" default="true">

Si se habilita la [función de conexión directa de Appium](https://appiumpro.com/editions/86-connecting-directly-to-appium-hosts-in-distributed-environments).
No hace nada si la respuesta no tenía las claves adecuadas mientras el flag está habilitado.

</Option>

### cacheDir {#cachedir}

<Option type="String" default="process.env.WEBDRIVER_CACHE_DIR || os.tmpdir()">

La ruta a la raíz del directorio de caché. Este directorio se usa para almacenar todos los drivers que se descargan al intentar iniciar una sesión.

</Option>

### maskingPatterns {#maskingpatterns}

<Option type="String" default="undefined">

Para un registro más seguro, las expresiones regulares establecidas con `maskingPatterns` pueden ocultar información sensible del log.
 - El formato de la cadena es una expresión regular con o sin flags (p. ej. `/.../i`) y separada por comas para múltiples expresiones regulares.
 - Para más detalles sobre los patrones de enmascaramiento, consulta la [sección Masking Patterns en el README de WDIO Logger](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-logger/README.md#masking-patterns).

</Option>
**Ejemplo:**

```js
{
    maskingPatterns: '/--key=([^ ]*)/i,/RESULT (.*)/'
}
```

## WebdriverIO {#webdriverio}

Las siguientes opciones (incluidas las enumeradas arriba) se pueden usar con WebdriverIO en modo standalone:

### automationProtocol {#automationprotocol}

<Option type="String" default="webdriver">

Define el protocolo que quieres usar para la automatización de tu navegador. Actualmente solo se admite [`webdriver`](https://www.npmjs.com/package/webdriver), ya que es la principal tecnología de automatización de navegadores que usa WebdriverIO.

Si quieres automatizar el navegador usando una tecnología de automatización diferente, asegúrate de establecer esta propiedad en una ruta que se resuelva a un módulo que cumpla con la siguiente interfaz:

```ts
import type { Capabilities } from '@wdio/types';
import type { Client, AttachOptions } from 'webdriver';

export default class YourAutomationLibrary {
    /**
     * Inicia una sesión de automatización y devuelve un [monad](https://github.com/webdriverio/webdriverio/blob/940cd30939864bdbdacb2e94ee6e8ada9b1cc74c/packages/wdio-utils/src/monad.ts) de WebdriverIO
     * con los respectivos comandos de automatización. Consulta el paquete [webdriver](https://www.npmjs.com/package/webdriver)
     * como implementación de referencia
     *
     * @param {Capabilities.RemoteConfig} options opciones de WebdriverIO
     * @param {Function} hook que permite modificar el cliente antes de que sea liberado por la función
     * @param {PropertyDescriptorMap} userPrototype permite al usuario añadir comandos de protocolo personalizados
     * @param {Function} customCommandWrapper permite modificar la ejecución del comando
     * @returns una instancia de cliente compatible con WebdriverIO
     */
    static newSession(
        options: Capabilities.RemoteConfig,
        modifier?: (...args: any[]) => any,
        userPrototype?: PropertyDescriptorMap,
        customCommandWrapper?: (...args: any[]) => any
    ): Promise<Client>;

    /**
     * permite al usuario conectarse a sesiones existentes
     * @optional
     */
    static attachToSession(
        options?: AttachOptions,
        modifier?: (...args: any[]) => any, userPrototype?: {},
        commandWrapper?: (...args: any[]) => any
    ): Client;

    /**
     * Cambia el id de sesión de la instancia y las capabilities del navegador para la nueva sesión
     * directamente en el objeto browser pasado
     *
     * @optional
     * @param   {object} instance  el objeto que obtenemos de una nueva sesión de navegador.
     * @returns {string}           el nuevo id de sesión del navegador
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

Acorta las llamadas al comando `url` estableciendo una URL base.
- Si tu parámetro `url` comienza con `/`, entonces se antepone `baseUrl` (excepto la ruta de `baseUrl`, si tiene una).
- Si tu parámetro `url` comienza sin un esquema ni `/` (como `some/path`), entonces se antepone directamente la `baseUrl` completa.

</Option>

### waitforTimeout {#waitfortimeout}

<Option type="Number" default="5000">

Timeout predeterminado para todos los comandos `waitFor*`. (Observa la `f` minúscula en el nombre de la opción). Este timeout __solo__ afecta a los comandos que comienzan con `waitFor*` y a su tiempo de espera predeterminado.

Para aumentar el timeout de un _test_, consulta la documentación del framework.

</Option>

### waitforInterval {#waitforinterval}

<Option type="Number" default="100">

Intervalo predeterminado para que todos los comandos `waitFor*` comprueben si un estado esperado (p. ej., visibilidad) ha cambiado.

</Option>

### strictSelectors {#strictselectors}

<Option type="Boolean" default="true">

Hace que el comando [`$`](/docs/api/browser/$) lance un `StrictSelectorError` cuando el selector dado se resuelve a más de un elemento, en lugar de usar silenciosamente la primera coincidencia. `$$` no se ve afectado.

Puedes desactivarlo para una sola consulta pasando `{ strict: false }` como segundo argumento, p. ej. `$('button', { strict: false })`.

Consulta la guía de [Selectores](/docs/selectors#strict-mode) para más detalles.

</Option>

### maxSpyCollectedBodySize {#maxspycollectedbodysize}

<Option type="Number" default="10485760 (10MB)">

Tamaño máximo del cuerpo de la respuesta (en bytes) que se puede devolver al usar el comando [`mock`](/docs/api/browser/mock). Usa `0` para deshabilitar la recopilación de datos del payload espiado.

</Option>

### region {#region}

<Option type="String" default="us" values="us | eu | us-west-1 | eu-central-1 | us-east-4 | asia-south-2 | staging">

Si ejecutas en Sauce Labs, puedes elegir ejecutar las pruebas en diferentes centros de datos.
Usa los identificadores cortos de región `us` (predeterminado, corresponde a `us-west-1`) o `eu` (corresponde a `eu-central-1`), o directamente los nombres completos de las regiones.

__Nota:__ Esto solo tiene efecto si proporcionas las opciones `user` y `key` que están conectadas a tu cuenta de Sauce Labs.

</Option>
*(solo para vm y/o em/simuladores, excepto `us-east-4` y `asia-south-2`, que solo alojan dispositivos reales)*

## Opciones del Testrunner {#testrunner-options}

Las siguientes opciones (incluidas las enumeradas arriba) se definen solo para ejecutar WebdriverIO con el testrunner de WDIO:

### specs {#specs}

<Option type="(String | String[])[]" default="[]">

Define los specs para la ejecución de pruebas. Puedes especificar un patrón glob para hacer coincidir varios archivos a la vez o envolver un glob o un conjunto de rutas en un array para ejecutarlos dentro de un único proceso worker. Todas las rutas se consideran relativas a la ruta del archivo de configuración.

</Option>

### exclude {#exclude}

<Option type="String[]" default="[]">

Excluye specs de la ejecución de pruebas. Todas las rutas se consideran relativas a la ruta del archivo de configuración.

</Option>

### suites {#suites}

<Option type="Object" default={`{}`}>

Un objeto que describe varias suites, que luego puedes especificar con la opción `--suite` en la CLI de `wdio`.

</Option>

### capabilities {#capabilities-1}

<Option type="Object|Object[]" default={`[{ 'wdio:maxInstances': 5, browserName: 'firefox' }]`}>

Igual que la sección `capabilities` descrita arriba, excepto con la opción de especificar un objeto [multi-remote](/docs/multiremote) o múltiples sesiones de WebDriver en un array para ejecución en paralelo.

Puedes aplicar las mismas capabilities específicas del proveedor y del navegador definidas [arriba](/docs/configuration#capabilities).

</Option>

### maxInstances {#maxinstances}

<Option type="Number" default="100">

Número máximo total de workers ejecutándose en paralelo.

__Nota:__ puede ser un número tan alto como `100` cuando las pruebas se realizan en algunos proveedores externos, como las máquinas de Sauce Labs. Allí, las pruebas no se ejecutan en una sola máquina, sino en múltiples VMs. Si las pruebas se van a ejecutar en una máquina de desarrollo local, usa un número más razonable, como `3`, `4` o `5`. Esencialmente, este es el número de navegadores que se iniciarán simultáneamente y ejecutarán tus pruebas al mismo tiempo, por lo que depende de cuánta RAM tenga tu máquina y de cuántas otras aplicaciones se estén ejecutando en ella.

También puedes aplicar `maxInstances` dentro de tus objetos de capabilities usando la capability `wdio:maxInstances`. Esto limitará la cantidad de sesiones en paralelo para esa capability en particular.

</Option>

### maxInstancesPerCapability {#maxinstancespercapability}

<Option type="Number" default="100">

Número máximo total de workers ejecutándose en paralelo por capability.

</Option>

### injectGlobals {#injectglobals}

<Option type="Boolean" default="true">

Inserta los globales de WebdriverIO (p. ej. `browser`, `$` y `$$`) en el entorno global.
Si lo estableces en `false`, deberías importar desde `@wdio/globals`, p. ej.:

```ts
import { browser, $, $$, expect } from '@wdio/globals'
```

Nota: WebdriverIO no gestiona la inyección de globales específicos del framework de pruebas.

</Option>

### bail {#bail}

<Option type="Number" default="0 (don't bail; run all tests)">

Si quieres que tu ejecución de pruebas se detenga después de un número específico de fallos, usa `bail`.
(Por defecto es `0`, lo que ejecuta todas las pruebas pase lo que pase). **Nota:** Una prueba en este contexto son todas las pruebas dentro de un único archivo spec (al usar Mocha o Jasmine) o todos los pasos dentro de un archivo feature (al usar Cucumber). Si quieres controlar el comportamiento de bail dentro de las pruebas de un único archivo, echa un vistazo a las opciones de [framework](frameworks) disponibles.

</Option>

### globalTimeout {#globaltimeout}

<Option type="Number" default="0 (no limit)">

Tiempo máximo en milisegundos que puede durar la ejecución de pruebas. El tiempo se cuenta desde el momento en que comienza el primer archivo spec, por lo que `onPrepare` y la configuración del driver no cuentan.

Cuando se agota el tiempo, WebdriverIO no inicia más archivos spec, finaliza las sesiones de WebDriver de los que están en ejecución, detiene sus workers, ejecuta los hooks `onComplete` y sale con el código `1`. Los archivos spec que se detuvieron se reportan como fallidos y no se reintentan. Establécelo unos minutos por debajo del timeout de tu job de CI, para que los reporters que generan su informe en `onComplete`, p. ej. el reporter de Allure, todavía puedan escribirlo antes de que se mate el job de CI. Se ignora en modo watch.

Un worker que se detiene tiene 5 segundos para terminar sus hooks y reporters. Un archivo spec que está esperando al navegador falla en su siguiente comando y reporta ese fallo. Un archivo spec que no está esperando al navegador, p. ej. durante un `browser.pause()` largo, se interrumpe como con `Ctrl+C`, y es posible que sus reporters no hayan escrito un informe para él. Detener la ejecución puede tardar hasta 15 segundos, así que deja margen también para eso.

Con un framework que ejecuta los archivos spec por sí mismo, p. ej. `vitest`, WebdriverIO cancela la ejecución del framework cuando se agota el tiempo. Las pruebas que no han terminado no se reportan como fallidas, pero la ejecución sigue saliendo con el código `1`.

```ts
export const config: WebdriverIO.Config = {
    // ...
    // el job de CI se mata después de 60 minutos, deja 5 minutos para los informes
    globalTimeout: 55 * 60 * 1000,
}
```

También puedes pasarlo en la línea de comandos: `npx wdio run wdio.conf.ts --globalTimeout 3300000`.

</Option>

### specFileRetries {#specfileretries}

<Option type="Number" default="0">

El número de veces que se reintenta un archivo spec completo cuando falla en su totalidad.

</Option>

### specFileRetriesDelay {#specfileretriesdelay}

<Option type="Number" default="0">

Retraso en segundos entre los intentos de reintento del archivo spec

</Option>

### specFileRetriesDeferred {#specfileretriesdeferred}

<Option type="Boolean" default="true">

Si los archivos spec reintentados deben reintentarse inmediatamente o aplazarse al final de la cola.

</Option>

### groupLogsByTestSpec {#grouplogsbytestspec}

<Option type="Boolean" default="false">

Elige la vista de salida de logs.

Si se establece en `false`, los logs de diferentes archivos de prueba se imprimirán en tiempo real. Ten en cuenta que esto puede provocar que se mezclen las salidas de logs de diferentes archivos al ejecutar en paralelo.

Si se establece en `true`, las salidas de logs se agruparán por Test Spec y se imprimirán solo cuando el Test Spec se complete.

Por defecto, está establecido en `false`, por lo que los logs se imprimen en tiempo real.

</Option>

### autoAssertOnTestEnd {#autoassertontestend}

<Option type="Boolean" default="true">

Controla si WebdriverIO verifica automáticamente todas las soft assertions al final de cada prueba. Cuando se establece en `true`, todas las soft assertions acumuladas se comprobarán automáticamente y harán que la prueba falle si alguna aserción falló. Cuando se establece en `false`, debes llamar a `expect.assertSoftFailures()` para comprobar las soft assertions.

</Option>

### services {#services}

<Option type="String[]|Object[]" default="[]">

Los servicios se encargan de una tarea específica de la que no quieres ocuparte. Mejoran tu configuración de pruebas casi sin esfuerzo.

</Option>

### snapshots {#snapshots}

<Option type="(String | [String, Object] | Object)[]" default="[]">

Proveedores de selectores que `wdio session` usa para construir selectores de elementos. El test runner no lee esta opción. Los candidatos de los proveedores se clasifican antes que los integrados. Una entrada es una de las siguientes:

- una ruta de archivo, relativa al archivo de configuración, p. ej. `'./selectors/e2e.mjs'`;
- un nombre de paquete, que carga `<package>/selector-provider`, o el export por defecto del paquete cuando no tiene dicho export. Un nombre simple como `'e2e-tools'` primero intenta `@wdio/e2e-tools-service/selector-provider` y `wdio-e2e-tools-service/selector-provider`;
- una tupla `[path, options]`, p. ej. `['./selectors/e2e.mjs', { attribute: 'data-e2e' }]`. Un export por defecto que es una función se llama con las opciones y devuelve un proveedor o un array de proveedores;
- un objeto proveedor en línea, `{ name, attributes?, candidates?, locator? }`.

También se comprueba si los [`services`](#services) tienen un export `<package>/selector-provider`, y se omiten cuando no lo tienen.

`candidates` y `locator` se ejecutan en la página, por lo que deben ser autocontenidos: sin closures sobre variables externas y sin imports. Los métodos generadores y los métodos con nombres calculados se rechazan cuando se abre la sesión. Una función `candidates` puede devolver una promesa; una que tarde más de 2 segundos no aporta candidatos.

Un selector `name:arg` se resuelve mediante el `locator` del proveedor a través de `custom$`, por lo que solo un proveedor con un `locator` acepta esa forma. Cualquier otro selector que devuelva una función `candidates` debe ser CSS que coincida exactamente con un elemento; la página lo comprueba con `querySelectorAll`, por lo que se descartan selectores de WebdriverIO como `aria/Save` o XPath. Devuélvelos en su lugar mediante `name:arg` y un `locator`. Los nombres de los proveedores deben ser únicos entre `snapshots`, `services` y `--selector-provider`.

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

Define el framework de pruebas que usará el testrunner de WDIO.

</Option>

### mochaOpts, jasmineOpts y cucumberOpts {#mochaopts-jasmineopts-and-cucumberopts}

<Option type="Object" default={`{ timeout: 10000 }`}>

Opciones específicas relacionadas con el framework. Consulta la documentación del adaptador del framework para ver qué opciones están disponibles. Lee más sobre esto en [Frameworks](frameworks). Con Vitest, la clave es [`vitestOpts`](./VitestFramework.md#configuration).

</Option>

### cucumberFeaturesWithLineNumbers {#cucumberfeatureswithlinenumbers}

<Option type="String[]" default="[]">

Lista de features de cucumber con números de línea (cuando [se usa el framework cucumber](./Frameworks.md#using-cucumber)).

</Option>

### reporters {#reporters}

<Option type="String[]|Object[]" default="[]">

Lista de reporters a usar. Un reporter puede ser una cadena o un array de
`['reporterName', { /* reporter options */}]` donde el primer elemento es una cadena con el nombre del reporter y el segundo elemento un objeto con las opciones del reporter.

</Option>
Ejemplo:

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

Determina con qué intervalo los reporters deben comprobar si están sincronizados cuando reportan sus logs de forma asíncrona (p. ej. si los logs se transmiten a un proveedor externo).

</Option>

### reporterSyncTimeout {#reportersynctimeout}

<Option type="Number" default="5000 (ms)">

Determina el tiempo máximo que tienen los reporters para terminar de subir todos sus logs antes de que el testrunner lance un error.

</Option>

### execArgv {#execargv}

<Option type="String[]" default="null">

Argumentos de Node que se especifican al lanzar procesos hijos.

</Option>

### cpuProf {#cpuprof}

<Option type="Boolean" default="false">

Habilita el perfilado de CPU para el proceso worker. El perfil se generará automáticamente cuando el proceso worker termine.

</Option>

### heapProf {#heapprof}

<Option type="Boolean" default="false">

Habilita el perfilado de Heap para el proceso worker. El snapshot se generará automáticamente cuando el proceso worker termine (usa el sampling heap profiler).

</Option>

### profileOutputDir {#profileoutputdir}

<Option type="String" default="./profiles">

Directorio donde se guardarán los perfiles de CPU (`.cpuprofile`) y los perfiles de Heap (`.heapprofile`).

</Option>

### filesToWatch {#filestowatch}

<Option type="String[]" default="[]">

Una lista de patrones de cadena compatibles con glob que indican al testrunner que vigile adicionalmente otros archivos, p. ej. archivos de la aplicación, al ejecutarlo con el flag `--watch`. Por defecto, el testrunner ya vigila todos los archivos spec.

</Option>

### updateSnapshots {#updatesnapshots}

<Option type="'new' | 'all' | 'none'" default="'none' when the CI environment variable is nonempty, otherwise 'new'">

Esta opción controla cómo gestionan las aserciones los snapshots faltantes o modificados, incluidos los snapshots en línea.

- `'new'` añade los snapshots faltantes. Una discrepancia con un snapshot existente hace fallar la aserción.
- `'all'` añade los snapshots faltantes y actualiza las discrepancias.
- `'none'` deja los snapshots sin cambios. Un snapshot faltante o con discrepancias hace fallar la aserción.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    updateSnapshots: 'none'
}
```

Para actualizar snapshots intencionadamente, ejecuta `wdio run wdio.conf.ts --updateSnapshots all` (o `-s all`). Pasar `-s` sin valor selecciona `'all'`.

</Option>

### resolveSnapshotPath {#resolvesnapshotpath}

<Option type="(testPath: string, snapExtension: string) => string" default="stores snapshot files in __snapshots__ directory next to test file">

Sobrescribe la ruta predeterminada de los snapshots. Por ejemplo, para almacenar los snapshots junto a los archivos de prueba.

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    resolveSnapshotPath: (testPath, snapExtension) => testPath + snapExtension,
}
```

</Option>

### tsConfigPath {#tsconfigpath}

<Option type="String" default="null">

WDIO usa `tsx` para compilar archivos TypeScript. Tu TSConfig se detecta automáticamente desde el directorio de trabajo actual, pero puedes especificar una ruta personalizada aquí o estableciendo la variable de entorno TSX_TSCONFIG_PATH.

Consulta la documentación de `tsx`: https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path

</Option>

### displayServerEnabled {#displayserverenabled}

<Option type="Boolean" default="true">

Inicia una pantalla virtual para la ejecución en Linux cuando no está establecido ni `DISPLAY` ni `WAYLAND_DISPLAY`. Establécelo en `false` cuando ejecutes en modo headless o solo en un servicio en la nube o grid remoto. Solo controla si se inicia un servidor de pantalla: con solo `WAYLAND_DISPLAY` establecido, el testrunner sigue estableciendo `XDG_SESSION_TYPE`, `GDK_BACKEND` y `ELECTRON_OZONE_PLATFORM_HINT` en `wayland` para la ejecución. Consulta [Headless y servidores de pantalla](/docs/headless-and-display-servers).

</Option>

### displayServer {#displayserver}

<Option type="String" default="auto" values="auto | wayland | xvfb">

Qué servidor de pantalla iniciar. `auto` intenta Weston y recurre a Xvfb cuando Weston no está instalado o no se inicia. `wayland` y `xvfb` solo intentan ese servidor.

</Option>

### displayServerAutoInstall {#displayserverautoinstall}

<Option type="Boolean" default="false">

Instala un servidor de pantalla faltante con el gestor de paquetes del sistema cuando ninguno de los instalados se inicia.

</Option>

### displayServerAutoInstallMode {#displayserverautoinstallmode}

<Option type="String" default="sudo" values="root | sudo">

Cómo se ejecuta la instalación integrada: `root` instala solo cuando se ejecuta como root, `sudo` usa `sudo -n` no interactivo cuando no se es root, o instala sin él cuando `sudo` no está instalado.

</Option>

### displayServerAutoInstallCommand {#displayserverautoinstallcommand}

<Option type="String | String[]">

Un comando que se ejecuta en lugar de la instalación integrada, tal cual y sin `sudo`. Solo se ejecuta con `displayServerAutoInstall: true`. Una cadena se ejecuta en un shell, un array se ejecuta sin él. Con `auto`, se ejecuta primero para Weston, y de nuevo para Xvfb solo si Weston sigue sin estar disponible o no se inicia, y Xvfb sigue faltando. Establece `displayServer` en el servidor que instala para omitir el intento con el otro servidor.

</Option>

### displayServerWidth {#displayserverwidth}

<Option type="Number" default="1920">

Ancho de pantalla de la pantalla virtual en píxeles.

</Option>

### displayServerHeight {#displayserverheight}

<Option type="Number" default="1080">

Alto de pantalla de la pantalla virtual en píxeles.

</Option>

### displayServerDepth {#displayserverdepth}

<Option type="Number" default="24">

Profundidad de color de la pantalla virtual. Solo Xvfb.

</Option>

## Hooks {#hooks}

El testrunner de WDIO te permite establecer hooks que se activan en momentos específicos del ciclo de vida de las pruebas. Esto permite acciones personalizadas (p. ej. tomar una captura de pantalla si una prueba falla).

Cada hook recibe como parámetro información específica sobre el ciclo de vida (p. ej. información sobre la suite de pruebas o la prueba). Lee más sobre todas las propiedades de los hooks en [nuestra configuración de ejemplo](https://github.com/webdriverio/webdriverio/blob/master/examples/wdio.conf.js#L183-L326).

**Nota:** Algunos hooks (`onPrepare`, `onWorkerStart`, `onWorkerEnd` y `onComplete`) se ejecutan en un proceso diferente y, por lo tanto, no pueden compartir datos globales con los otros hooks que viven en el proceso worker.

**Errores que ninguna prueba reporta:** con Jasmine y Cucumber, una promesa que se rechaza cuando no se está ejecutando ninguna prueba ni paso, antes de que termine el worker (por ejemplo, un comando sin `await` en el último hook `afterEach`, o en el hook `after`), hace fallar la ejecución, y el worker lo registra como `Unhandled promise rejection that no test reports`. El worker continúa, por lo que los reporters siguen escribiendo sus informes. Si un hook espera esa promesa, el worker termina 60 segundos después de su última actividad, también con sus informes. Un error que se lanza cuando no se está ejecutando ninguna prueba ni paso (por ejemplo, en un temporizador) después de que las pruebas comenzaron termina el worker de inmediato, con sus informes. Cuando el worker termina de esta forma, los hooks que aún no se han ejecutado (por ejemplo `after` o `afterSession`) no se ejecutan. Antes de que comiencen las pruebas (en los hooks `beforeSession` y `before`, o mientras se inicia la sesión), un error lanzado termina el worker de inmediato sin informes, porque aún no se ha ejecutado ninguna prueba, y una promesa que se rechaza sigue las reglas anteriores. Mientras se ejecutan las pruebas de Mocha, Mocha gestiona estos errores por sí mismo: ignora un rechazo no gestionado, y un error lanzado después de la ejecución termina el worker. El browser runner (`runner: 'browser'`) no usa estas reglas.

### onPrepare {#onprepare}

Se ejecuta una vez antes de que se lancen todos los workers.

Parámetros:

- `config` (`object`): objeto de configuración de WebdriverIO
- `param` (`object[]`): lista de detalles de las capabilities

### onWorkerStart {#onworkerstart}

Se ejecuta antes de que se genere un proceso worker y se puede usar para inicializar un servicio específico para ese worker, así como para modificar entornos de ejecución de forma asíncrona.

Parámetros:

- `cid` (`string`): id de capability (p. ej. 0-0)
- `caps` (`object`): contiene las capabilities de la sesión que se generará en el worker
- `specs` (`string[]`): specs que se ejecutarán en el proceso worker
- `args` (`object`): objeto que se fusionará con la configuración principal una vez que se inicialice el worker
- `execArgv` (`string[]`): lista de argumentos de cadena pasados al proceso worker

### onWorkerEnd {#onworkerend}

Se ejecuta justo después de que un proceso worker haya terminado.

Parámetros:

- `cid` (`string`): id de capability (p. ej. 0-0)
- `exitCode` (`number`): 0 - éxito, 1 - fallo. Un worker que fue terminado por una señal reporta en su lugar `128` + el número de la señal, p. ej. `139` para un `SIGSEGV`
- `specs` (`string[]`): specs que se ejecutarán en el proceso worker
- `retries` (`number`): número de reintentos a nivel de spec usados según lo definido en [_"Añadir reintentos por archivo spec"_](./Retry.md#add-retries-on-a-per-specfile-basis)
- `signal` (`string`): señal que terminó el worker, p. ej. `SIGSEGV`, o `null` si terminó por sí mismo

### beforeSession {#beforesession}

Se ejecuta justo antes de inicializar la sesión de webdriver y el framework de pruebas. Te permite manipular configuraciones según la capability o el spec.

Parámetros:

- `config` (`object`): objeto de configuración de WebdriverIO
- `caps` (`object`): contiene las capabilities de la sesión que se generará en el worker
- `specs` (`string[]`): specs que se ejecutarán en el proceso worker

### before {#before}

Se ejecuta antes de que comience la ejecución de las pruebas. En este punto puedes acceder a todas las variables globales como `browser`. Es el lugar perfecto para definir comandos personalizados.

Parámetros:

- `caps` (`object`): contiene las capabilities de la sesión que se generará en el worker
- `specs` (`string[]`): specs que se ejecutarán en el proceso worker
- `browser` (`object`): instancia de la sesión de navegador/dispositivo creada

### beforeSuite {#beforesuite}

Hook que se ejecuta antes de que comience la suite (solo en Mocha/Jasmine)

Parámetros:

- `suite` (`object`): detalles de la suite

### beforeHook {#beforehook}

Hook que se ejecuta *antes* de que comience un hook dentro de la suite (p. ej. se ejecuta antes de llamar a beforeEach en Mocha)

Parámetros:

- `test` (`object`): detalles de la prueba
- `context` (`object`): contexto de la prueba (representa el objeto World en Cucumber)

### afterHook {#afterhook}

Hook que se ejecuta *después* de que termine un hook dentro de la suite (p. ej. se ejecuta después de llamar a afterEach en Mocha)

Parámetros:

- `test` (`object`): detalles de la prueba
- `context` (`object`): contexto de la prueba (representa el objeto World en Cucumber)
- `result` (`object`): resultado del hook (contiene las propiedades `error`, `result`, `duration`, `passed`, `retries`)

### beforeTest {#beforetest}

Función que se ejecuta antes de una prueba (solo en Mocha, Jasmine y Vitest).

Parámetros:

- `test` (`object`): detalles de la prueba
- `context` (`object`): objeto de ámbito con el que se ejecutó la prueba

En Mocha y Jasmine, lanzar un [`SevereServiceError`](./CustomServices.md#service-error-handling) en este hook hace fallar la prueba: su cuerpo no se ejecuta, mientras que `afterTest` se sigue llamando con el error.

### beforeCommand {#beforecommand}

Se ejecuta antes de que se ejecute un comando de WebdriverIO. Para un comando de elemento, se ejecuta antes de que WebdriverIO espere al elemento (consulta [Espera automática](./AutoWait.md)).

Parámetros:

- `commandName` (`string`): nombre del comando
- `args` (`*`): argumentos que recibiría el comando

### afterCommand {#aftercommand}

Se ejecuta después de que se ejecute un comando de WebdriverIO. Para un comando de elemento, se ejecuta después de la espera del elemento. Cuando WebdriverIO reintenta un comando de elemento (por ejemplo, después de un elemento obsoleto), el hook recibe el resultado o el error del último intento.

Parámetros:

- `commandName` (`string`): nombre del comando
- `args` (`*`): argumentos que recibiría el comando
- `result` (`*`): resultado del comando
- `error` (`Error`): objeto de error, si lo hay

### afterTest {#aftertest}

Función que se ejecuta después de que termine una prueba (en Mocha, Jasmine y Vitest). También se ejecuta después de que una prueba exceda su timeout. Con Mocha, la siguiente prueba comienza después de que termine este hook (Mocha lo espera hasta un timeout adicional de la prueba, consulta [Timeouts](./Timeouts.md#mocha-timeouts-and-the-webdriverio-hooks)).

Parámetros:

- `test` (`object`): detalles de la prueba
- `context` (`object`): objeto de ámbito con el que se ejecutó la prueba
- `result.error` (`Error`): objeto de error en caso de que la prueba falle, de lo contrario `undefined`
- `result.result` (`Any`): objeto devuelto por la función de la prueba
- `result.duration` (`Number`): duración de la prueba
- `result.passed` (`Boolean`): true si la prueba ha pasado, de lo contrario false
- `result.retries` (`Object`): información sobre los reintentos de una prueba individual según lo definido para [Mocha y Jasmine](./Retry.md#rerun-single-tests-in-jasmine-or-mocha) así como para [Cucumber](./Retry.md#rerunning-in-cucumber), p. ej. `{ attempts: 0, limit: 0 }`, consulta
- `result` (`object`): resultado del hook (contiene las propiedades `error`, `result`, `duration`, `passed`, `retries`)

En Mocha y Jasmine, lanzar un [`SevereServiceError`](./CustomServices.md#service-error-handling) en este hook hace fallar una prueba que ha pasado, p. ej. si el navegador registró errores durante la prueba. Una prueba que ya ha fallado conserva su propio error, y una prueba omitida sigue omitida. Todos los hooks `afterTest` se llaman antes de que la prueba se marque como fallida, por lo que siguen recibiendo `result.passed` como `true`.

### afterSuite {#aftersuite}

Hook que se ejecuta después de que la suite haya terminado (solo en Mocha/Jasmine)

Parámetros:

- `suite` (`object`): detalles de la suite

### after {#after}

Se ejecuta después de que todas las pruebas hayan terminado. Todavía tienes acceso a todas las variables globales de la prueba.

Parámetros:

- `result` (`number`): 0 - la prueba pasa, 1 - la prueba falla
- `caps` (`object`): contiene las capabilities de la sesión que se generará en el worker
- `specs` (`string[]`): specs que se ejecutarán en el proceso worker

### afterSession {#aftersession}

Se ejecuta justo después de terminar la sesión de webdriver.

Parámetros:

- `config` (`object`): objeto de configuración de WebdriverIO
- `caps` (`object`): contiene las capabilities de la sesión que se generará en el worker
- `specs` (`string[]`): specs que se ejecutarán en el proceso worker

### onComplete {#oncomplete}

Se ejecuta después de que todos los workers se hayan cerrado y el proceso esté a punto de terminar. Un error lanzado en el hook onComplete hará que la ejecución de pruebas falle.

Parámetros:

- `exitCode` (`number`): 0 - éxito, 1 - fallo
- `config` (`object`): objeto de configuración de WebdriverIO
- `caps` (`object`): contiene las capabilities de la sesión que se generará en el worker
- `result` (`object`): objeto de resultados que contiene los resultados de las pruebas

### onReload {#onreload}

Se ejecuta cuando ocurre una recarga.

Parámetros:

- `oldSessionId` (`string`): ID de sesión de la sesión antigua
- `newSessionId` (`string`): ID de sesión de la nueva sesión

### beforeFeature {#beforefeature}

Se ejecuta antes de una Feature de Cucumber.

Parámetros:

- `uri` (`string`): ruta al archivo feature
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): objeto feature de Cucumber

### afterFeature {#afterfeature}

Se ejecuta después de una Feature de Cucumber.

Parámetros:

- `uri` (`string`): ruta al archivo feature
- `feature` ([`GherkinDocument.IFeature`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/json-to-messages/javascript/src/cucumber-generic/JSONSchema.ts#L8-L17)): objeto feature de Cucumber

### beforeScenario {#beforescenario}

Se ejecuta antes de un Scenario de Cucumber.

Parámetros:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): objeto world que contiene información sobre el pickle y el paso de prueba
- `context` (`object`): objeto World de Cucumber

### afterScenario {#afterscenario}

Se ejecuta después de un Scenario de Cucumber.

Parámetros:

- `world` ([`ITestCaseHookParameter`](https://github.com/cucumber/cucumber-js/blob/ac124f7b2be5fa54d904c7feac077a2657b19440/src/support_code_library_builder/types.ts#L10-L15)): objeto world que contiene información sobre el pickle y el paso de prueba
- `result` (`object`): objeto de resultados que contiene los resultados del escenario
- `result.passed` (`boolean`): true si el escenario ha pasado
- `result.error` (`string`): stack del error si el escenario falló
- `result.duration` (`number`): duración del escenario en milisegundos
- `context` (`object`): objeto World de Cucumber

### beforeStep {#beforestep}

Se ejecuta antes de un Step de Cucumber.

Parámetros:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): objeto step de Cucumber
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): objeto scenario de Cucumber
- `context` (`object`): objeto World de Cucumber

### afterStep {#afterstep}

Se ejecuta después de un Step de Cucumber.

Parámetros:

- `step` ([`Pickle.IPickleStep`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L20-L49)): objeto step de Cucumber
- `scenario` ([`IPickle`](https://github.com/cucumber/common/blob/b94ce625967581de78d0fc32d84c35b46aa5a075/messages/jsonschema/Pickle.json#L137-L175)): objeto scenario de Cucumber
- `result`: (`object`): objeto de resultados que contiene los resultados del paso
- `result.passed` (`boolean`): true si el escenario ha pasado
- `result.error` (`string`): stack del error si el escenario falló
- `result.duration` (`number`): duración del escenario en milisegundos
- `context` (`object`): objeto World de Cucumber

### beforeAssertion {#beforeassertion}

Hook que se ejecuta antes de que ocurra una aserción de WebdriverIO.

Parámetros:

- `params`: información de la aserción
- `params.matcherName` (`string`): nombre del matcher que llamó la prueba (p. ej. `toHaveTitle`). Para un alias, es el nombre del alias (p. ej. `toBeExisting`, no `toExist`).
- `params.expectedValue`: valor que se pasa al matcher
- `params.options`: opciones de la aserción

### afterAssertion {#afterassertion}

Hook que se ejecuta después de que haya ocurrido una aserción de WebdriverIO.

Parámetros:

- `params`: información de la aserción
- `params.matcherName` (`string`): nombre del matcher que llamó la prueba (p. ej. `toHaveTitle`). Para un alias, es el nombre del alias (p. ej. `toBeExisting`, no `toExist`).
- `params.expectedValue`: valor que se pasa al matcher
- `params.options`: opciones de la aserción
- `params.result` (`object`): resultado del matcher, con `pass` (`boolean`) y `message()`. `pass` es `true` cuando el valor coincide con el valor esperado, también con `.not`: con `.not`, la aserción pasa cuando `pass` es `false`.