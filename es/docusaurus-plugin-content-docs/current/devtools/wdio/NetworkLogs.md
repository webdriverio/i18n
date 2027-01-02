---
id: network-logs
title: Registros de red
description: "Inspecciona cada solicitud y respuesta HTTP capturada por DevTools durante una prueba para depurar llamadas a la API, payloads y solicitudes lentas."
---

Supervisa e inspecciona toda la actividad de red durante tus pruebas. DevTools captura cada solicitud y respuesta HTTP, lo que te da visibilidad completa de las llamadas a la API, la carga de recursos y los tiempos de red, igual que las DevTools del navegador.

**Qué se captura:**
- **Detalles de la solicitud**: URL, método, encabezados, parámetros de consulta, cuerpo de la solicitud
- **Datos de la respuesta**: código de estado, encabezados de la respuesta, cuerpo de la respuesta, tiempos
- **Tipos de recursos**: solicitudes XHR/Fetch, scripts, hojas de estilo, imágenes y más
- **Métricas de rendimiento**: tiempos de solicitud, duración y cascada de red

Esto es muy valioso para depurar problemas de la API, identificar solicitudes lentas, validar payloads de datos y comprender el comportamiento de red de tu aplicación durante las pruebas.

## Solicitudes aún en espera {#requests-still-waiting}

Una solicitud se lista cuando el navegador la envía, y su fila se completa cuando llega la respuesta. Una solicitud que sigue en espera cuando termina la prueba, como una API lenta en la que la prueba agotó el tiempo de espera, permanece en la lista sin estado, tanto en el panel como en una traza reabierta, de modo que la traza muestra que se envió. Una solicitud que el navegador abandonó se lista como fallida con su error, algo que una solicitud aún en espera nunca tiene.

En Nightwatch sin su opción `bidi`, el registro de rendimiento de Chrome lista una solicitud en cuanto una lectura del registro muestra que ha comenzado, y completa su fila en la lectura que muestra que ha terminado. Cuando solo el propio Resource Timing de la página llena la pestaña (ver más abajo), una solicitud aparece una vez que termina.

## Con WebDriver BiDi {#with-webdriver-bidi}

Las sesiones de Chrome y Firefox informan de cada solicitud a través de WebDriver BiDi, con los tiempos, el estado y los encabezados del driver. BiDi no informa de los cuerpos, por lo que una llamada `fetch` / `XMLHttpRequest` que hace la página también se registra mediante el parche del recolector inyectado, y su fila de BiDi lleva los cuerpos de la solicitud y la respuesta que leyó ese parche. La solicitud se sigue listando una sola vez, en todos los adaptadores. Una llamada redirigida es una sola solicitud para la página, pero una fila por salto: su cuerpo de solicitud está en la fila con la que se envió (y en la siguiente cuando la redirección lo reenvía: un 307 o 308, o un 301 o 302 para cualquier cosa que no sea un `POST`), y su cuerpo de respuesta en la fila de la página a la que llegó.

La fila de una carga de página o del envío de un formulario también lleva el HTML con el que se respondió. Los eventos de BiDi nunca incluyen un cuerpo, así que cada adaptador registra un recolector de datos de WebDriver BiDi cuando se conecta (WebdriverIO de nuevo después de `reloadSession`) y lee la respuesta de cada página desde el navegador, hasta 10 MiB por página. Solo se leen las páginas HTML servidas como UTF-8; una redirección que siguió el navegador, un PDF abierto directamente, los scripts, las hojas de estilo y las imágenes se listan sin su contenido. Un navegador o cliente sin recolectores de datos (WebdriverIO anterior a la 10) lista las cargas de página como antes.

## Sin WebDriver BiDi {#without-webdriver-bidi}

Safari y todas las sesiones que sirve Appium (Safari en iOS, Chrome en Android) no exponen WebDriver BiDi, por lo que allí la pestaña Network la llena la propia página, a través del mismo recolector inyectado que registra el DOM. Utiliza dos fuentes propias de la página:

- **Parche de `fetch` / `XMLHttpRequest`**: cada llamada que hace la página lleva su método, encabezados, estado y cuerpo.
- **Búfer de Resource Timing**: cada carga que hizo el navegador (el documento, scripts, estilos, imágenes, fuentes) con sus fases de tiempo y tamaño, además de un estado en Chromium. El búfer se lee cuando se instala el recolector, por lo que se incluyen las cargas realizadas antes de que existiera.

Resource Timing no puede ver encabezados ni cuerpos, y en Safari no informa de ningún estado. Cada una de estas filas lo indica en su tarjeta de detalles, una fila sin estado se colorea como desconocida en lugar de como fallida o aún en curso, y la columna de método muestra un guion cuando el navegador no indica ninguno. En una traza, la entrada `trace.network` de la fila lleva `_source: "resource-timing"` y el `_resourceType` capturado, de modo que una traza reabierta muestra la misma fila. Una solicitud que vieron ambas fuentes se lista una sola vez.

Cuando BiDi está sirviendo la sesión, es decir, cuando ha entregado un evento de red y no simplemente aceptado una suscripción, las filas de Resource Timing se descartan para que cada solicitud se liste una sola vez. En Nightwatch, el registro de rendimiento de Chrome actualiza esas filas en su lugar con los encabezados y el estado de los que dispone.

Una sesión de app nativa no tiene documento, por lo que ninguna de las dos fuentes aplica. En su lugar, su red puede leerse desde el plugin appium-interceptor cuando la sesión establece `appium:intercept: true` en un servidor Appium 3; consulta [Red de apps nativas](/docs/devtools/mobile#native-app-network).

## Demo {#demo}

### 🌐 Registros de red {#-network-logs}
![Network Logs](/img/devtools/network-logs.gif)