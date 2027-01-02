---
id: devtools
title: DevTools
description: "Visualiza, controla e inspecciona ejecuciones de pruebas en una interfaz de depuración basada en el navegador que funciona con WebdriverIO, Nightwatch.js y Selenium WebDriver."
---

DevTools te ayuda a descubrir por qué falla una prueba end-to-end. Muestra la captura de pantalla, la página, las solicitudes de red y la salida de consola de cada paso en un panel en vivo mientras se ejecutan tus pruebas, y guarda lo mismo en archivos de traza reproducibles para los fallos en CI. Funciona con **WebdriverIO**, **Nightwatch.js**, **Selenium WebDriver** (cualquier runner) y **Python Selenium**, en navegadores y en aplicaciones de Appium.

## Qué ofrece {#what-it-provides}

- **Vuelve a ejecutar pruebas de forma selectiva** - Haz clic en cualquier caso de prueba o suite para volver a ejecutarlo al instante ([detalles](/docs/devtools/wdio/interactive-test-rerunning))
- **Preservar y volver a ejecutar (Comparar)** - Toma una instantánea de una prueba fallida, vuelve a ejecutarla y compara las dos ejecuciones lado a lado, alineadas por comando ([detalles](/docs/devtools/wdio/preserve-and-rerun))
- **Depura visualmente** - Ve vistas previas del navegador en vivo con capturas de pantalla automáticas después de cada comando
- **Sigue la ejecución** - Consulta registros detallados de comandos con marcas de tiempo y resultados
- **Supervisa la red y la consola** - Inspecciona llamadas a API y registros de JavaScript ([red](/docs/devtools/wdio/network-logs) · [consola](/docs/devtools/wdio/console-logs))
- **Navega al código** - Salta directamente a los archivos fuente de las pruebas con TestLens ([detalles](/docs/devtools/wdio/testlens))
- **Graba sesiones** - Video `.webm` continuo del navegador, por sesión ([detalles](/docs/devtools/wdio/screencast))
- **Móvil** - Sesiones de Appium (navegador móvil, aplicaciones nativas e híbridas) en modo en vivo y en modo traza ([detalles](/docs/devtools/mobile))
- **Modo traza** - Ruta de captura headless que produce un artefacto portátil `trace.zip` para reproducción sin conexión o para su consumo por agentes ([detalles](/docs/devtools/wdio/trace-mode))

## Cómo funciona {#how-it-works}

1. Inicia tus pruebas como de costumbre
2. DevTools abre automáticamente una ventana del navegador en `http://localhost:3000`
3. La interfaz muestra la jerarquía de pruebas, la vista previa del navegador, la línea de tiempo de comandos y los registros en tiempo real
4. Cuando las pruebas terminan, haz clic en cualquier prueba para volver a ejecutarla; la nueva ejecución se realiza en un proceso de prueba nuevo y se transmite a la misma ventana del panel

## Elige tu framework {#choose-your-framework}

- **[WebdriverIO](/docs/devtools/wdio)**: `@wdio/devtools-service` depura pruebas de WebdriverIO ejecutadas con Mocha, Jasmine o Cucumber, en navegadores y aplicaciones de Appium.
- **[Nightwatch](/docs/devtools/nightwatch)**: `@wdio/nightwatch-devtools` depura pruebas de Nightwatch.js, en navegadores y aplicaciones de Appium, sin ningún cambio en tus pruebas.
- **[Selenium](/docs/devtools/selenium)**: `@wdio/selenium-devtools` depura pruebas de Selenium WebDriver en JavaScript ejecutadas con Mocha, Jest, Cucumber o un script simple.
- **[Python Selenium](/docs/devtools/selenium)**: `selenium-devtools-py` depura pruebas de Python Selenium ejecutadas con pytest o un script simple (consulta las pestañas de Python).

Para abrir un archivo de traza, ejecuta `show-trace`. Se incluye con cada adaptador y con `@wdio/devtools-backend`, el servidor detrás del panel ([Trace Player](/docs/devtools/trace-player)).

## Depura una prueba fallida {#debug-a-failing-test}

Guías paso a paso para descubrir por qué falla una prueba, ya sea en tu máquina, como prueba inestable (flaky) o solo en CI: [WebdriverIO](/docs/devtools/debug-webdriverio-tests), [Selenium](/docs/devtools/debug-selenium-tests) (JavaScript y Python) y [Nightwatch](/docs/devtools/debug-nightwatch-tests).