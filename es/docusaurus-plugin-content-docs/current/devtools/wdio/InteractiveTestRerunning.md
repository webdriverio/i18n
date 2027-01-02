---
id: interactive-test-rerunning
title: Reejecución interactiva de pruebas y visualización
description: "Observa la ejecución de las pruebas con vistas previas del navegador en vivo y capturas de pantalla por comando, y luego vuelve a ejecutar pruebas individuales o suites desde la interfaz de DevTools."
---

Observa cómo se ejecutan tus pruebas en tiempo real con vistas previas del navegador en vivo y capturas de pantalla automáticas tomadas después de cada comando de WebDriver. La interfaz muestra una línea de tiempo visual completa de la ejecución de tus pruebas, mostrando el estado exacto del navegador en cada paso.

Una vez que finaliza la ejecución inicial de las pruebas, haz clic en cualquier caso de prueba o suite en la interfaz de DevTools para volver a ejecutarlo al instante. Esto elimina la necesidad de reiniciar todo el test runner o de modificar tu código, lo que acelera drásticamente los ciclos de depuración.

**Características principales:**
- **Visualización en tiempo real** - Captura automática de pantalla después de cada comando (click, toBeExisting, etc.)
- **Vista previa del navegador en vivo** - Observa el estado actual de tu aplicación durante la ejecución de las pruebas
- **Línea de tiempo de comandos** - Consulta registros detallados con marcas de tiempo para cada acción
- **Reejecución interactiva** - Haz clic en cualquier prueba o suite para volver a ejecutarla al instante
- **Misma ventana del dashboard** - Las reejecuciones se transmiten a la ventana del dashboard existente, sin abrir nuevas pestañas
- **Las reejecuciones reutilizan un navegador** - La primera reejecución de un archivo spec inicia un navegador y lo mantiene abierto; cada reejecución posterior de ese archivo se conecta a él, por lo que no inicia ningún launcher, driver ni navegador y carga las páginas desde la caché del navegador. El navegador se restablece antes de cada una de estas reejecuciones (se cierran las ventanas adicionales, se eliminan las cookies, se borra el almacenamiento del último origen y la página queda en `about:blank`). Ejecutar todo, Cucumber, varias capabilities y otros runners inician un proceso de pruebas nuevo como antes; desactívalo con `warmReruns: false`. Detener finaliza la sesión conservada, y cerrar el dashboard las finaliza todas. El driver detrás de una sesión conservada se detiene junto con ella cuando WebdriverIO inició ese driver; un driver al que se conecta tu configuración (un `port`, un host o ruta remotos, o credenciales de la nube) se deja en ejecución. Una reejecución que termina antes de llegar a la sesión conservada, como una cuya configuración editada no se puede cargar, finaliza esa sesión, por lo que la siguiente reejecución del archivo inicia un navegador nuevo. Lo mismo ocurre con una reejecución que se interrumpe o falla antes de terminar la limpieza, ya que la sesión aún podría contener lo que esa ejecución configuró
- **Historial desplazable** - Revisa cualquier punto de la ejecución de las pruebas
- **Modo watch** - Con `wdio run wdio.conf.ts --watch`, cada ejecución tras un cambio en un archivo spec informa al mismo dashboard: la reejecución se conecta a la sesión del navegador que la última ejecución dejó abierta y se muestra como una ejecución nueva

## Demo {#demo}

### ▶️ Test Runner {#️-test-runner}
![Test Runner Demo](/img/devtools/test-runner.gif)

### 🛠️ Test Rerunner {#️-test-rerunner}
![Test Rerunner Demo](/img/devtools/test-rerunner.gif)

### 🛑 Detener el Test Runner {#-stop-test-runner}
![Stop Test Runner Demo](/img/devtools/stop-runner.gif)

### ⚡ Acciones, instantáneas y registros de comandos {#-actions-snapshot--command-logs}
![Actions, Snapshot & Command Logs Demo](/img/devtools/actions-command-logs.gif)