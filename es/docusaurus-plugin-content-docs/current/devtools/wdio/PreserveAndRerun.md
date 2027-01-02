---
id: preserve-and-rerun
title: Preservar y volver a ejecutar (Comparar)
description: "Captura una instantánea de una ejecución fallida y vuelve a ejecutar la prueba con un solo clic mediante Preservar y volver a ejecutar; luego compara ambas ejecuciones para descubrir qué cambió."
---

Cuando una prueba falla, el ciclo de depuración habitual es: volver a ejecutarla y luego comparar dos montones de logs para averiguar qué cambió. Preservar y volver a ejecutar reduce eso a un solo clic. **Captura una instantánea de la ejecución fallida y vuelve a ejecutar la prueba en una sola acción**, y después muestra ambas ejecuciones una junto a otra en una vista **Compare** alineada comando por comando, para que veas exactamente dónde divergieron sin tener que releer nada.

Esta es la forma más rápida de diagnosticar una prueba inestable (flaky): el comando que se comportó de forma distinta entre la ejecución exitosa y la fallida se resalta automáticamente, junto con la aserción que falló.

Disponible en todos los adaptadores: **WebdriverIO**, **[Selenium WebDriver](/docs/devtools/selenium)** (JavaScript y Python) y **[Nightwatch.js](/docs/devtools/nightwatch)**. El filtro de re-ejecución difiere según el framework (WebdriverIO `--spec` más un grep, Selenium `--grep` / `--testNamePattern`, Nightwatch `DEVTOOLS_RERUN_LABEL`, node ids de pytest); el panel es idéntico.

## Demo {#demo}

![Preserve & Rerun Demo](/img/devtools/preserve-rerun.gif)

## Cómo funciona {#how-it-works}

1. Ejecuta tus pruebas como de costumbre. Cuando una prueba termine en estado **fallido**, pasa el cursor sobre su fila en la barra lateral.
2. Aparece un icono de bug-play (🐞▶) junto al botón ▶ de re-ejecución habitual. Solo se muestra en filas de pruebas/suites fallidas, allí donde ya se admite una re-ejecución simple (p. ej., escenarios de Cucumber en la fila del escenario, pruebas de Mocha/Jasmine en la fila de la prueba o de la suite).
3. Haz clic en él. DevTools captura una instantánea de la ejecución fallida y luego vuelve a lanzar solo esa prueba con las respuestas de red que registró la ejecución fallida (consulta [Reproducir la red grabada o volver a ejecutar en vivo](#replay-the-recorded-network-or-rerun-live)).
4. Se abre la pestaña **Compare** con las dos ejecuciones alineadas por comando. Se destacan el punto de divergencia y el error de aserción (**Expected vs Received**).

## Reproducir la red grabada o volver a ejecutar en vivo {#replay-the-recorded-network-or-rerun-live}

Preservar y volver a ejecutar repite el fallo tal como ocurrió: con las respuestas de red que grabó la ejecución fallida. Una vez que hayas elegido **Rerun live** en Compare, Preservar y volver a ejecutar en esa prueba también se re-ejecuta en vivo, hasta que vuelvas a elegir **Replay network**. La pestaña **Compare** vuelve entonces a ejecutar la prueba contra esa misma línea base, tantas veces como quieras, de dos maneras:

- **Replay network** la vuelve a ejecutar respondiendo cada llamada `fetch` / `XMLHttpRequest` desde la grabación de la línea base en lugar del servidor. Una llamada se empareja por método y URL, y por cuántas veces la prueba la había realizado, de modo que la tercera llamada a un endpoint recibe la tercera respuesta grabada. El conteo empieza cuando comienza la prueba, por lo que las peticiones realizadas por la configuración de la sesión y los hooks `before` no se tocan. En Firefox, las cargas de página y los envíos de formularios también se reproducen.
- **Rerun live** vuelve a ejecutar la prueba contra el servidor real.

Compare resalta el botón del que provino la última ejecución. Ejecuta ambas y léelas juntas:

| Rerun live | Replay network | Qué te indica |
|---|---|---|
| pasa | falla | Los datos que envió el servidor esa vez causaron el fallo, y la reproducción lo reproduce a demanda |
| falla | pasa | No son los datos: revisa la temporización, el orden o la aplicación |
| pasa | pasa | Una condición de carrera de temporización que los datos grabados no reproducen |
| falla | falla | No es inestable: la prueba o la aplicación están rotas |

Compare interpreta el par por ti: una vez que tanto la última re-ejecución reproducida como la última en vivo han terminado, la interpretación aparece bajo **Latest run**, por ejemplo "Failed when replayed, passed live: the recorded data caused it." Tras solo una de ellas, indica qué re-ejecución probar a continuación. Solo cuentan las re-ejecuciones iniciadas desde el panel: una ejecución iniciada desde una terminal no registra nada, y tampoco una re-ejecución iniciada mientras esa prueba todavía se está ejecutando.

En una re-ejecución reproducida, la sección de red de Compare marca cada petición respondida desde la grabación como **replayed**, y los detalles de la petición en la pestaña Network indican que se sirvió desde la grabación de la línea base. Una petición sin marcar llegó al servidor. Nightwatch solo las marca con su opción `bidi: true`, ya que sin ella sus filas de red no provienen de WebDriver BiDi.

La reproducción requiere WebDriver BiDi, que proporcionan Chrome, Edge y Firefox. En Chrome y Edge, las cargas de página, los scripts y las imágenes siempre llegan al servidor: ChromeDriver no puede responder a una carga de página retenida mientras un clic u otro comando de WebDriver la espera. Si la línea base no grabó nada que este navegador pueda servir (una página renderizada en el servidor en Chrome, o una sesión de Safari o Appium), Preservar y volver a ejecutar se re-ejecuta en vivo y **Replay network** no re-ejecuta, y un aviso en el panel explica el motivo. Un navegador de re-ejecución sin BiDi registra una advertencia y deja que sus peticiones lleguen al servidor.

## Características principales {#key-features}

- **Instantánea + re-ejecución con un clic**: preserva la ejecución fallida y vuelve a ejecutarla con su red grabada en una sola acción, sin cambios de código ni reinicio de toda la suite.
- **Alineación comando por comando**: ambas ejecuciones se muestran una junto a otra y alineadas por comando, de modo que las diferencias destacan al instante.
- **Punto de fallo resaltado**: te lleva directamente al comando donde divergieron las dos ejecuciones.
- **Diff de aserciones**: muestra la aserción que falló con Expected vs Received uno junto al otro.
- **Diferencias de red**: debajo de los comandos, Compare lista las peticiones de ambas ejecuciones y marca cada una cuyo orden, estado, cuerpo de respuesta o presencia difiere entre ellas; con **Differences only** activado, lista solo esas. Cada petición muestra el comando antes del cual terminó, de modo que una respuesta que llegó antes de un clic en una ejecución y después en la otra se marca como `order`; haz clic en su posición para abrir ese comando. Las peticiones se emparejan por método, ruta y número de llamada, por lo que los cambios de hosts, puertos y query strings no cuentan como diferencias. Cada petición muestra su host, y las peticiones a sitios distintos del de la página (anuncios, analíticas, fuentes) se agrupan bajo **Other sites** con su propio contador, ya que difieren en cada ejecución.
- **Orden de respuesta**: un `fetch` o XHR respondido antes que otro en una ejecución y después en la otra se marca como `answer order`, y la celda de cada ejecución muestra su lugar entre las respuestas de esa ejecución ("answered 1st", "answered 2nd"). Una prueba que falla cuando las mismas respuestas llegan en un orden distinto muestra aquí la condición de carrera: por ejemplo, un saludo dibujado antes de que haya respondido el usuario que necesita. Las peticiones a otros sitios y las fallidas se excluyen. Una reproducción sin orden grabado responde a cada petición grabada en cuanto la página la solicita, por lo que las peticiones que respondió no llevan ni marca ni posición; sus peticiones en vivo sí se comparan.
- **Cuerpos de respuesta lado a lado**: haz clic en una petición para abrir los cuerpos de respuesta de ambas ejecuciones uno junto al otro, con las líneas diferentes marcadas. El JSON se indenta con un campo por línea, y cada valor se mantiene tal como lo envió el servidor.
- **La respuesta detrás del fallo**: cuando la ejecución preservada falló con un valor recibido, como `Received string: "playa"`, la respuesta que contiene ese valor se marca como `has "playa"` y se lista primero, incluso con **Differences only** activado, y sus líneas coincidentes se resaltan con un contorno. Un valor solo cuenta por sí mismo, así que `100` no se encuentra en `1000`.
- **Ventana emergente**: abre la comparación en una ventana separada y con tema para una vista más amplia.
- **Triaje de pruebas inestables**: ve qué comando difirió entre una ejecución exitosa y una fallida sin releer logs.
- **Reproducir o re-ejecutar en vivo**: re-ejecuta contra la misma línea base con respuestas de API grabadas o en vivo, para distinguir una causa de datos de una de temporización o de código.

## Limitaciones {#limitations}

- **Replay** solo sirve las llamadas que la página realizó con `fetch` o `XMLHttpRequest` (y, en Firefox, las cargas de página cuyo HTML se grabó). Una redirección no se reproduce en sí misma; sí la petición a la que conduce.
- **Orden de red y desfase de reloj**: la posición de una petición se calcula a partir del reloj del navegador y la de cada comando a partir del del ejecutor de pruebas. En un grid remoto cuyos relojes difieren, una petición puede quedar en el lado equivocado de un comando y mostrar una diferencia `order` que no ocurrió.
- **Cucumber**: la re-ejecución por paso está deshabilitada porque el filtro `--name` de Cucumber apunta a escenarios, no a pasos individuales de Gherkin. Preservar y volver a ejecutar a nivel de escenario sigue funcionando.

## Grabar el orden de los eventos de la página {#recording-the-order-of-page-events}

Una re-ejecución reproducida responde a cada petición con el cuerpo que tuvo en la ejecución preservada. Una prueba que falla solo cuando las mismas respuestas llegan en un orden distinto, una inestabilidad de temporización, seguiría pasando o fallando al azar si la reproducción ignorara ese orden. `recordOrder: true` lo graba, y Replay network lo repite.

Con la opción activada, cada página numera los eventos que le llegan desde fuera, en el orden en que los vio:

- un `fetch` o `XMLHttpRequest` respondido o fallido;
- un callback de `setTimeout` o `setInterval`, y un animation frame;
- un clic, pulsación de tecla, input, change o envío de formulario despachado por el navegador (se excluyen los eventos que crea un script de la propia página).

Cada comando de prueba también se sitúa en ese orden: antes de ejecutarse, el adaptador lee la posición de la página, lo que cuesta una llamada a la página por comando. Todos los adaptadores lo graban: WebdriverIO, Selenium (JavaScript) y Nightwatch con `recordOrder: true`, y el adaptador de Python con `record_order` (consulta [Selenium](/docs/devtools/selenium)). El orden se guarda con la prueba que preserva Preservar y volver a ejecutar, y los archivos de traza lo incluyen como `trace.order`. Con la opción desactivada, el valor por defecto, no se graba nada y no se realizan llamadas adicionales.

### Reproducir en el orden grabado {#replaying-in-the-recorded-order}

Cuando la ejecución preservada grabó su orden, Replay network reproduce ese orden además de los cuerpos. Cada respuesta de `fetch` o `XMLHttpRequest`, temporizador y animation frame se retiene y luego se libera uno a uno en el orden en que lo vio la página de la ejecución preservada, antes del comando de prueba que vino después en esa ejecución. El reloj de la página avanza solo hasta el tiempo grabado de cada evento liberado, y `Math.random` recibe una semilla. Un fallo causado por el orden en que ocurrieron las cosas, como que una respuesta llegue antes que otra o después de un clic, falla entonces en cada reproducción.

Lo que la reproducción no puede seguir (una petición que la página nunca hace, un temporizador que nunca establece) se omite y se registra en el log, y las propias aserciones de la prueba deciden el resultado. Solo se ordena el frame superior, y un temporizador retenido que la reproducción no ha liberado 5 segundos después de su vencimiento se ejecuta por sí solo, para que un script que lo espera no se quede colgado.

### Marcas de orden en Compare {#order-marks-in-compare}

La sección de red de Compare marca una petición como `order` cuando su respuesta llegó antes de un comando en una ejecución y después en la otra, y como `answer order` cuando fue respondida antes que otra petición en una ejecución y después en la otra. Cada `fetch` o XHR respondido en ambas ejecuciones muestra su lugar entre las respuestas de esa ejecución ("answered 1st"), en rojo donde se movió. Con `recordOrder`, la línea bajo el veredicto también indica el orden en que la página de la ejecución fallida vio sus respuestas, temporizadores e inputs, por ejemplo "Failed run's page saw: answer /settings › timer › answer /user › click", de modo que una reproducción que mantuvo ese orden, y por tanto coincide con él en cada fila, lo sigue indicando.

Una reproducción sin orden grabado responde a cada petición grabada en cuanto la página la solicita, por lo que las peticiones que respondió no llevan ni marca ni posición; sus peticiones en vivo sí se comparan.

### Si una reproducción siguió la grabación {#whether-a-replay-followed-the-recording}

Cada reproducción se verifica a sí misma contra la grabación, y la interpretación de Compare bajo **Latest run** comienza con el resultado. No hay un modo separado que elegir.

- "Replay followed the recording: 4 recorded events released in order, the page matched at every check" significa que la reproducción representó a la ejecución grabada, por lo que su éxito o fallo refleja la línea base.
- "Replay left the recording: ..." indica el primer punto en el que no lo hizo, y entonces no ofrece interpretación, ya que ese éxito o fallo no corresponde a la línea base. Esos puntos incluyen peticiones que la reproducción no pudo interceptar (sin WebDriver BiDi), un evento grabado que no pudo liberar, un comando grabado antes del cual terminó la prueba, una llamada a una URL grabada que llegó al servidor (la grabación no tiene respuesta para ella, o el navegador rechazó la grabada), o que la página se vea distinta de la página grabada.
- Una reproducción sin orden grabado indica cuántas respuestas grabadas sirvió.

WebdriverIO, Selenium (JavaScript) y Nightwatch comparan la página con la grabación cuando la ejecución grabó su orden. El adaptador de Python informa de los eventos y las llamadas, sin la comparación de la página.

### Peticiones que la grabación no tiene {#requests-the-recording-does-not-have}

Un `fetch` o `XMLHttpRequest` que la grabación no tiene nunca llega al servidor durante una reproducción. La página rechaza aquella cuyo método y ruta la ejecución preservada nunca solicitó antes de que salga, como haría un error de red, y una llamada que excede las que la grabación hizo a una URL se hace fallar en la intercepción. Una petición cuya URL cambia en cada ejecución, como una query de cache-busting o de sesión, sigue coincidiendo: cuando su URL exacta no coincide, toma la siguiente llamada grabada con el mismo método y ruta.

Una llamada a la que la ejecución grabada nunca obtuvo respuesta, como un long poll todavía abierto cuando terminó, permanece abierta en la reproducción hasta que termina la ejecución, momento en que se hace fallar para que ninguna sobreviva a la ejecución; la reproducción no la cuenta ni como servida ni como llegada al servidor. Una respuesta grabada sin contenido (un beacon 204) se sirve desde la grabación.

Una reproducción que bloqueó peticiones sigue habiendo seguido la grabación, y la interpretación de Compare añade lo que bloqueó, por ejemplo "1 request the recording does not have was blocked (first: GET http://127.0.0.1:4570/extra)". Las cargas de página, scripts, hojas de estilo, fuentes e imágenes siguen llegando al servidor, y solo el frame superior está protegido.