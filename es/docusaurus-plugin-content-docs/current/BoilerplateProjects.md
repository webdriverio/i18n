---
id: boilerplates
title: Proyectos Boilerplate
description: "Explora los proyectos boilerplate de la comunidad para WebdriverIO con Mocha, Jasmine, Cucumber, Electron y configuraciones móviles para iniciar tu propia suite de pruebas."
---

Con el tiempo, nuestra comunidad ha desarrollado varios proyectos que puedes usar como inspiración para configurar tu propia suite de pruebas.

# Proyectos Boilerplate v9

## [webdriverio/cucumber-boilerplate](https://github.com/webdriverio/cucumber-boilerplate) {#webdriveriocucumber-boilerplate}

Nuestro propio boilerplate para suites de pruebas con Cucumber. Hemos creado más de 150 definiciones de pasos predefinidas para ti, para que puedas empezar a escribir archivos de características en tu proyecto de inmediato.

- Framework:
    - Cucumber
    - WebdriverIO
- Características:
    - Más de 150 pasos predefinidos que cubren casi todo lo que necesitas
    - Integra la funcionalidad multi-remote de WebdriverIO
    - Aplicación de demostración propia

## [webdriverio/jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate) {#webdriveriojasmine-boilerplate}
Proyecto boilerplate para ejecutar pruebas de WebdriverIO con Jasmine usando características de Babel y el patrón de page objects.

- Frameworks
    - WebdriverIO
    - Jasmine
- Características
    - Patrón Page Object
    - Integración con Sauce Labs

## [webdriverio/electron-boilerplate](https://github.com/webdriverio/electron-boilerplate) {#webdriverioelectron-boilerplate}
Proyecto boilerplate para ejecutar pruebas de WebdriverIO en una aplicación Electron mínima.

- Frameworks
    - WebdriverIO
    - Mocha
- Características
    - Simulación (mocking) de la API de Electron

## [syamphaneendra/webdriverio9-boilerplate](https://github.com/syamphaneendra/webdriverio9-boilerplate) {#syamphaneendrawebdriverio9-boilerplate}

Este proyecto boilerplate contiene pruebas móviles con WebdriverIO 9 usando Cucumber, TypeScript y Appium para las plataformas Android e iOS, siguiendo el patrón Page Object Model. Incluye registro completo, generación de informes, gestos móviles, navegación de aplicación a web e integración CI/CD.

- Frameworks:
    - WebdriverIO v9
    - Cucumber v9
    - Appium v2.5
    - TypeScript v5

- Características:
    - Soporte multiplataforma
      - Android (UiAutomator2)
      - iOS (XCUITest)
    - Gestos móviles
      - Desplazamiento (scroll)
      - Deslizamiento (swipe)
      - Pulsación larga
      - Ocultar teclado
    - Navegación de aplicación a web
      - Cambio de contexto
      - Soporte de WebView
      - Automatización del navegador (Chrome/Safari)
    - Estado de aplicación limpio
      - Reinicio automático de la aplicación entre escenarios
      - Comportamiento de reinicio configurable (noReset, fullReset)
    - Configuración de dispositivos
      - Gestión centralizada de dispositivos
      - Cambio sencillo de plataforma
    - Ejemplo de estructura de directorios para JavaScript / TypeScript. A continuación se muestra la versión JS; la versión TS tiene la misma estructura.

## [amiya-pattnaik/wdio-testgen-from-gherkin-js](https://github.com/amiya-pattnaik/wdio-testgen-from-gherkin-js) {#amiya-pattnaikwdio-testgen-from-gherkin-js}
## [amiya-pattnaik/wdio-testgen-from-gherkin-ts](https://github.com/amiya-pattnaik/wdio-testgen-from-gherkin-ts) {#amiya-pattnaikwdio-testgen-from-gherkin-ts}
Genera automáticamente clases Page Object de WebdriverIO y especificaciones de prueba de Mocha a partir de archivos .feature de Gherkin, reduciendo el esfuerzo manual, mejorando la coherencia y acelerando la automatización de QA. Este proyecto no solo produce código compatible con webdriver.io, sino que también mejora todas las funcionalidades de webdriver.io. Hemos creado dos versiones: una para usuarios de JavaScript y otra para usuarios de TypeScript. Ambos proyectos funcionan de la misma manera.

***¿Cómo funciona?***
- El proceso sigue una automatización en dos pasos:
- Paso 1: De Gherkin a stepMap (generar archivos stepMap.json)
  - Generar archivos stepMap.json:
    - Analiza archivos .feature escritos con sintaxis Gherkin.
    - Extrae escenarios y pasos.
    - Produce un archivo .stepMap.json estructurado que contiene:
      - action a realizar (p. ej., click, setText, assertVisible)
      - selectorName para el mapeo lógico
      - selector para el elemento del DOM
      - note para valores o aserciones
- Paso 2: De stepMap a código (generar código de WebdriverIO).
  Usa stepMap.json para generar:
  - Una clase base page.js con métodos compartidos y la configuración de browser.url().
  - Clases Page Object Model (POM) compatibles con WebdriverIO por cada característica dentro de test/pageobjects/.
  - Especificaciones de prueba basadas en Mocha.
- Ejemplo de estructura de directorios para JavaScript / TypeScript. A continuación se muestra la versión JS; la versión TS tiene la misma estructura.
```
project-root/
├── features/                   # Archivos .feature de Gherkin (entrada del usuario / archivo fuente)
├── stepMaps/                   # Archivos .stepMap.json generados automáticamente
├── test/
│   ├── pageobjects/            # Clases Page Object Model de pruebas WebdriverIO generadas automáticamente
│   └── specs/                  # Especificaciones de prueba de Mocha generadas automáticamente
├── src/
│   ├── cli.js                  # Lógica principal de la CLI
│   ├── generateStepsMap.js     # Generador de feature a stepMap
│   ├── generateTestsFromMap.js # Generador de stepMap a page/spec
│   ├── utils.js                # Métodos auxiliares
│   └── config.js               # Rutas, selectores de respaldo, alias
│   └── __tests__/              # Pruebas unitarias (Vitest)
├── testgen.js                  # Punto de entrada de la CLI
│── wdio.config.js              # Configuración de WebdriverIO
├── package.json                # Scripts y dependencias
├── selector-aliases.json       # Sobrescrituras opcionales definidas por el usuario del selector principal
```
---
# Proyectos Boilerplate v8

## [amiya-pattnaik/webdriverIO-with-cucumberBDD](https://github.com/amiya-pattnaik/webdriverIO-with-cucumberBDD) {#amiya-pattnaikwebdriverio-with-cucumberbdd}

- Framework: WDIO-V8 con Cucumber (V8x).
- Características:
    - Page Objects Model con un enfoque basado en clases al estilo ES6 / ES7 y soporte para TypeScript
    - Ejemplos de la opción de múltiples selectores para consultar un elemento con más de un selector a la vez
    - Ejemplos de ejecución en múltiples navegadores y en navegador headless usando Chrome y Firefox
    - Integración de pruebas en la nube con BrowserStack, Sauce Labs, TestMu AI (anteriormente LambdaTest)
    - Ejemplos de lectura/escritura de datos desde MS-Excel para una gestión sencilla de datos de prueba desde fuentes externas
    - Soporte de bases de datos para cualquier RDBMS (Oracle, MySql, TeraData, Vertica, etc.), ejecución de consultas / obtención de conjuntos de resultados, etc., con ejemplos para pruebas E2E
    - Múltiples informes (Spec, Xunit/Junit, Allure, JSON) y alojamiento de informes Allure y Xunit/Junit en un servidor web.
    - Ejemplos con las aplicaciones de demostración https://search.yahoo.com/  y http://the-internet.herokuapp.com.
    - Archivo `.config` específico para BrowserStack, Sauce Labs, TestMu AI (anteriormente LambdaTest) y Appium (para reproducción en dispositivos móviles). Para configurar Appium con un solo clic en una máquina local para iOS y Android, consulta [appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX).

## [amiya-pattnaik/webdriverIO-with-mochaBDD](https://github.com/amiya-pattnaik/webdriverIO-with-mochaBDD) {#amiya-pattnaikwebdriverio-with-mochabdd}

- Framework: WDIO-V8 con Mocha (V10x).
- Características:
    -  Page Objects Model con un enfoque basado en clases al estilo ES6 / ES7 y soporte para TypeScript
    -  Ejemplos con las aplicaciones de demostración https://search.yahoo.com  y http://the-internet.herokuapp.com
    -  Ejemplos de ejecución en múltiples navegadores y en navegador headless usando Chrome y Firefox
    -  Integración de pruebas en la nube con BrowserStack, Sauce Labs, TestMu AI (anteriormente LambdaTest)
    -  Múltiples informes (Spec, Xunit/Junit, Allure, JSON) y alojamiento de informes Allure y Xunit/Junit en un servidor web.
    -  Ejemplos de lectura/escritura de datos desde MS-Excel para una gestión sencilla de datos de prueba desde fuentes externas
    -  Ejemplos de conexión a cualquier RDBMS (Oracle, MySql, TeraData, Vertica, etc.), ejecución de consultas / obtención de conjuntos de resultados, etc., con ejemplos para pruebas E2E
    -  Archivo `.config` específico para BrowserStack, Sauce Labs, TestMu AI (anteriormente LambdaTest) y Appium (para reproducción en dispositivos móviles). Para configurar Appium con un solo clic en una máquina local para iOS y Android, consulta [appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX).

## [amiya-pattnaik/webdriverIO-with-jasmineBDD](https://github.com/amiya-pattnaik/webdriverIO-with-jasmineBDD) {#amiya-pattnaikwebdriverio-with-jasminebdd}

- Framework: WDIO-V8 con Jasmine (V4x).
- Características:
    -  Page Objects Model con un enfoque basado en clases al estilo ES6 / ES7 y soporte para TypeScript
    -  Ejemplos con las aplicaciones de demostración https://search.yahoo.com  y http://the-internet.herokuapp.com
    -  Ejemplos de ejecución en múltiples navegadores y en navegador headless usando Chrome y Firefox
    -  Integración de pruebas en la nube con BrowserStack, Sauce Labs, TestMu AI (anteriormente LambdaTest)
    -  Múltiples informes (Spec, Xunit/Junit, Allure, JSON) y alojamiento de informes Allure y Xunit/Junit en un servidor web.
    -  Ejemplos de lectura/escritura de datos desde MS-Excel para una gestión sencilla de datos de prueba desde fuentes externas
    -  Ejemplos de conexión a cualquier RDBMS (Oracle, MySql, TeraData, Vertica, etc.), ejecución de consultas / obtención de conjuntos de resultados, etc., con ejemplos para pruebas E2E
    -  Archivo `.config` específico para BrowserStack, Sauce Labs, TestMu AI (anteriormente LambdaTest) y Appium (para reproducción en dispositivos móviles). Para configurar Appium con un solo clic en una máquina local para iOS y Android, consulta [appium-setup-made-easy-OSX](https://github.com/amiya-pattnaik/appium-setup-made-easy-OSX).

## [syamphaneendra/webdriverio-web-mobile-boilerplate](https://github.com/syamphaneendra/webdriverio-web-mobile-boilerplate) {#syamphaneendrawebdriverio-web-mobile-boilerplate}

Este proyecto boilerplate contiene pruebas con WebdriverIO 8 usando cucumber y typescript, siguiendo el patrón de page objects.

- Frameworks:
    - WebdriverIO v8
    - Cucumber v8

- Características:
    - Typescript v5
    - Patrón Page Object
    - Prettier
    - Soporte para múltiples navegadores
      - Chrome
      - Firefox
      - Edge
      - Safari
      - Standalone
    - Ejecución paralela en distintos navegadores
    - Appium
    - Integración de pruebas en la nube con BrowserStack y Sauce Labs
    - Servicio de Docker
    - Servicio de datos compartidos
    - Archivos de configuración separados para cada servicio
    - Gestión de datos de prueba y lectura por tipo de usuario
    - Informes
      - Dot
      - Spec
      - Informe HTML múltiple de cucumber con capturas de pantalla de los fallos
    - Pipelines de Gitlab para repositorios de Gitlab
    - Github Actions para repositorios de Github
    - Docker compose para configurar el docker hub
    - Pruebas de accesibilidad usando AXE
    - Pruebas visuales usando Applitools
    - Mecanismo de registro (logs)


## [klassijs/klassi-js (cucumber-template)](https://github.com/klassijs/klassi-example-test-suite.git) {#klassijsklassi-js-cucumber-template}

- Frameworks
    - WebdriverIO (v8)
    - Cucumber (v8)

- Características
    - Contiene un escenario de prueba de ejemplo en cucumber
    - Informes HTML de cucumber integrados con vídeos incrustados en caso de fallo
    - Servicios integrados de TestMu AI (anteriormente LambdaTest) y CircleCI
    - Pruebas visuales, de accesibilidad y de API integradas
    - Funcionalidad de correo electrónico integrada
    - Bucket de s3 integrado para el almacenamiento y la recuperación de informes de prueba

## [serenity-js/serenity-js-mocha-webdriverio-template/](https://github.com/serenity-js/serenity-js-mocha-webdriverio-template/) {#serenity-jsserenity-js-mocha-webdriverio-template}

Proyecto plantilla de [Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) para ayudarte a empezar con las pruebas de aceptación de tus aplicaciones web usando las versiones más recientes de WebdriverIO, Mocha y Serenity/JS.

- Frameworks
    - WebdriverIO (v8)
    - Mocha (v10)
    - Serenity/JS (v3)
    - Informes de Serenity BDD

- Características
    - [Patrón Screenplay](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
    - Capturas de pantalla automáticas en caso de fallo de las pruebas, incrustadas en los informes
    - Configuración de integración continua (CI) usando [GitHub Actions](https://github.com/serenity-js/serenity-js-mocha-webdriverio-template/blob/main/.github/workflows/main.yml)
    - [Informes de demostración de Serenity BDD](https://serenity-js.github.io/serenity-js-mocha-webdriverio-template/) publicados en GitHub Pages
    - TypeScript
    - ESLint

## [serenity-js/serenity-js-cucumber-webdriverio-template/](https://github.com/serenity-js/serenity-js-cucumber-webdriverio-template/) {#serenity-jsserenity-js-cucumber-webdriverio-template}

Proyecto plantilla de [Serenity/JS](https://serenity-js.org?pk_campaign=wdio8&pk_source=webdriver.io) para ayudarte a empezar con las pruebas de aceptación de tus aplicaciones web usando las versiones más recientes de WebdriverIO, Cucumber y Serenity/JS.

- Frameworks
    - WebdriverIO (v8)
    - Cucumber (v9)
    - Serenity/JS (v3)
    - Informes de Serenity BDD

- Características
    - [Patrón Screenplay](https://serenity-js.org/handbook/design/screenplay-pattern/?pk_campaign=wdio8&pk_source=webdriver.io)
    - Capturas de pantalla automáticas en caso de fallo de las pruebas, incrustadas en los informes
    - Configuración de integración continua (CI) usando [GitHub Actions](https://github.com/serenity-js/serenity-js-cucumber-webdriverio-template/blob/main/.github/workflows/main.yml)
    - [Informes de demostración de Serenity BDD](https://serenity-js.github.io/serenity-js-mocha-webdriverio-template/) publicados en GitHub Pages
    - TypeScript
    - ESLint

## [Muralijc/wdio-headspin-boilerplate](https://github.com/Muralijc/Wdio-Headspin-boilerplate/) {#muralijcwdio-headspin-boilerplate}
Proyecto boilerplate para ejecutar pruebas de WebdriverIO en Headspin Cloud (https://www.headspin.io/) usando características de Cucumber y el patrón de page objects.
- Frameworks
    - WebdriverIO (v8)
    - Cucumber (v8)

- Características
    - Integración en la nube con [Headspin](https://www.headspin.io/)
    - Soporta Page Object Model
    - Contiene escenarios de ejemplo escritos en estilo declarativo de BDD
    - Informes HTML de cucumber integrados

# Proyectos Boilerplate v7
---

## [webdriverio/appium-boilerplate](https://github.com/webdriverio/appium-boilerplate/) {#webdriverioappium-boilerplate}

Proyecto boilerplate para ejecutar pruebas de Appium con WebdriverIO para:

- Aplicaciones nativas de iOS/Android
- Aplicaciones híbridas de iOS/Android
- Navegadores Chrome de Android y Safari de iOS

Este boilerplate incluye lo siguiente:

- Framework: Mocha
- Características:
    - Configuraciones para:
        - Aplicaciones de iOS y Android
        - Navegadores de iOS y Android
    - Utilidades para:
        - WebView
        - Gestos
        - Alertas nativas
        - Selectores (pickers)
     - Ejemplos de pruebas para:
        - WebView
        - Inicio de sesión
        - Formularios
        - Deslizamiento (swipe)
        - Navegadores

## [serhatbolsu/webdriverio-mocha-uiautomation-boiler](https://github.com/serhatbolsu/webdriverio-mocha-uiautomation-boiler) {#serhatbolsuwebdriverio-mocha-uiautomation-boiler}
Pruebas WEB ATDD con Mocha, WebdriverIO v6 con PageObject

- Frameworks
  - WebdriverIO (v7)
  - Mocha
- Características
  - Modelo [Page Object](pageobjects)
  - Integración con Sauce Labs mediante [Sauce Service](https://github.com/webdriverio/webdriverio/blob/main/packages/wdio-sauce-service/README.md)
  - Informe de Allure
  - Captura automática de pantallas para pruebas fallidas
  - Ejemplo de CircleCI
  - ESLint

## [WarleyGabriel/demo-webdriverio-mocha](https://github.com/WarleyGabriel/demo-webdriverio-mocha) {#warleygabrieldemo-webdriverio-mocha}

Proyecto boilerplate para ejecutar pruebas E2E con Mocha.

- Frameworks:
    - WebdriverIO (v7)
    - Mocha
- Características:
    -   TypeScript
    -   [Expect-webdriverio](https://github.com/webdriverio/expect-webdriverio)
    -   [Pruebas de regresión visual](https://github.com/wswebcreation/wdio-image-comparison-service)
    -   Patrón Page Object
    -   [Commit lint](https://github.com/conventional-changelog/commitlint) y [Commitizen](https://github.com/commitizen/cz-cli#making-your-repo-commitizen-friendly)
    -   ESlint
    -   Prettier
    -   Husky
    -   Ejemplo de Github Actions
    -   Informe de Allure (capturas de pantalla en caso de fallo)

## [17thSep/WebdriverIO_Master](https://github.com/17thSep/WebdriverIO_Master) {#17thsepwebdriverio_master}

Proyecto boilerplate para ejecutar pruebas con **WebdriverIO v7** para lo siguiente:

[Scripts de WDIO 7 con TypeScript en el framework Cucumber](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Cucumber)
[Scripts de WDIO 7 con TypeScript en el framework Mocha](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Mocha)
[Ejecutar scripts de WDIO 7 en Docker](https://github.com/17thSep/WebdriverIO_Master/tree/master/TypeScript/Docker)
[Registros de red](https://github.com/17thSep/MonitorNetworkLogs/)

Proyecto boilerplate para:

- Capturar registros de red
- Capturar todas las llamadas GET/POST o una API REST específica
- Verificar los parámetros de la solicitud
- Verificar los parámetros de la respuesta
- Almacenar todas las respuestas en un archivo separado

## [Arjun-Ar91/Wdio7-appium-cucumber](https://github.com/Arjun-Ar91/Wdio7-appium-cucumber.git) {#arjun-ar91wdio7-appium-cucumber}

Proyecto boilerplate para ejecutar pruebas de appium para aplicaciones nativas y navegadores móviles usando cucumber v7 y wdio v7 con el patrón de page objects.

- Frameworks
    - WebdriverIO v7
    - Cucumber v7
    - Appium

- Características
    - Aplicaciones nativas de Android e iOS
    - Navegador Chrome de Android
    - Navegador Safari de iOS
    - Page Object Model
    - Contiene escenarios de prueba de ejemplo en cucumber
    - Integrado con múltiples informes HTML de cucumber

## [praveendvd/webdriverIODockerBoilerplate/](https://github.com/praveendvd/webdriverIODockerBoilerplate) {#praveendvdwebdriveriodockerboilerplate}

Este es un proyecto plantilla para mostrarte cómo puedes ejecutar pruebas de webdriverio en aplicaciones web usando las versiones más recientes de WebdriverIO y el framework Cucumber. Este proyecto pretende servir como imagen base que puedes usar para entender cómo ejecutar pruebas de WebdriverIO en docker

Este proyecto incluye:

- DockerFile
- Proyecto de cucumber

Lee más en: [Blog de Medium](https://praveendavidmathew.medium.com/running-webdriverio-in-wsl2-windows-91d3a0dc7746)

## [praveendvd/WebdriverIO_electronAppAutomation_boilerplate/](https://github.com/praveendvd/WebdriverIO_electronAppAutomation_boilerplate) {#praveendvdwebdriverio_electronappautomation_boilerplate}

Este es un proyecto plantilla para mostrarte cómo puedes ejecutar pruebas de electronJS usando WebdriverIO. Este proyecto pretende servir como imagen base que puedes usar para entender cómo ejecutar pruebas de electronJS con WebdriverIO.

Este proyecto incluye:

- Aplicación electronjs de ejemplo
- Scripts de prueba de cucumber de ejemplo

Lee más en: [Blog de Medium](https://praveendavidmathew.medium.com/first-step-into-automation-of-electronjs-applications-ef89b7423ddd)

## [praveendvd/webdriverIO_winappdriver_boilerplate/](https://github.com/praveendvd/webdriverIO_winappdriver_boilerplate) {#praveendvdwebdriverio_winappdriver_boilerplate}

Este es un proyecto plantilla para mostrarte cómo puedes automatizar aplicaciones de Windows usando winappdriver y WebdriverIO. Este proyecto pretende servir como imagen base que puedes usar para entender cómo ejecutar pruebas con winappdriver y WebdriverIO.

Lee más en: [Blog de Medium](https://praveendavidmathew.medium.com/winappdriver-first-step-into-windows-app-test-automation-using-webdriverio-and-winappdriver-46320d89570b)

## [praveendvd/appium-chromedriver-multiremote-wdio-boilerplate/](https://github.com/praveendvd/appium-chromedriver-multiremote-wdio-boilerplate) {#praveendvdappium-chromedriver-multiremote-wdio-boilerplate}


Este es un proyecto plantilla para mostrarte cómo puedes ejecutar la capacidad multi-remote de webdriverio con las versiones más recientes de WebdriverIO y el framework Jasmine. Este proyecto pretende servir como imagen base que puedes usar para entender cómo ejecutar pruebas de WebdriverIO en docker

Este proyecto utiliza:
     - chromedriver
     - jasmine
     - appium

## [webdriverio-roku-appium-boilerplate](https://github.com/AntonKostenko/webdriverIO-roku-appium) {#webdriverio-roku-appium-boilerplate}

Proyecto plantilla para ejecutar pruebas de appium en dispositivos Roku reales usando mocha con el patrón de page objects.

- Frameworks
    - WebdriverIO Async v7
    - Appium 3.0
    - Mocha v7
    - Informes de Allure

- Características
    - Page Object Model
    - Typescript
    - Captura de pantalla en caso de fallo
    - Pruebas de ejemplo usando un canal de Roku de muestra

## [krishnapollu/wdio-cucumber-poc](https://github.com/krishnapollu/wdio-cucumber-poc) {#krishnapolluwdio-cucumber-poc}

Proyecto PoC para pruebas E2E multi-remote con Cucumber, así como pruebas basadas en datos con Mocha

- Framework:
    - Cucumber (v8)
    - WebdriverIO (v8)
    - Mocha (v8)

- Características:
    - Pruebas E2E basadas en Cucumber
    - Pruebas basadas en datos con Mocha
    - Pruebas solo web: en local y en plataformas en la nube
    - Pruebas solo móviles: emuladores (o dispositivos) locales y en la nube remota
    - Pruebas web + móviles: multi-remote, en local y en plataformas en la nube
    - Múltiples informes integrados, incluido Allure
    - Datos de prueba (JSON / XLSX) gestionados globalmente para escribir los datos (creados sobre la marcha) en un archivo tras la ejecución de las pruebas
    - Flujo de trabajo de Github para ejecutar las pruebas y subir el informe de allure

## [Rondleysg/wdio-multiremote-appium-chromedriver-boilerplate](https://github.com/Rondleysg/wdio-multiremote-appium-chromedriver-boilerplate) {#rondleysgwdio-multiremote-appium-chromedriver-boilerplate}

Este es un proyecto boilerplate para mostrar cómo ejecutar webdriverio multi-remote usando appium y el servicio chromedriver con la versión más reciente de WebdriverIO.

- Frameworks
  - WebdriverIO (v9)
  - Appium (v2)
  - Mocha

- Características
  - Modelo [Page Object](pageobjects)
  - Typescript
  - Pruebas web + móviles: multi-remote
  - Aplicaciones nativas de Android e iOS
  - Appium
  - Chromedriver
  - ESLint
  - Ejemplos de pruebas de inicio de sesión en http://the-internet.herokuapp.com y en la [aplicación de demostración nativa de WebdriverIO](https://github.com/webdriverio/native-demo-app)