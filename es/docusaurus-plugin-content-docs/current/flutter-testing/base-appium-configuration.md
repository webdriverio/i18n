---
id: base-appium-configuration
title: Configuración base de Appium
description: "Instala el servicio de Appium y el paquete Flutter finder, y configura la base de Appium para probar aplicaciones Flutter con WebdriverIO."
---

WebdriverIO utiliza Appium para ejecutar pruebas en emuladores móviles, simuladores y dispositivos reales. El `@wdio/appium-service` gestiona automáticamente el ciclo de vida del servidor de Appium durante la ejecución de las pruebas.

Para la configuración general de Appium y las opciones de capabilities, consulta la [Documentación del servicio de Appium](https://webdriver.io/docs/appium-service/).

## Instalación de dependencias {#installing-dependencies}

Para probar aplicaciones Flutter, instala el servicio de Appium y el paquete Flutter finder:

```bash
npm install --save-dev @wdio/appium-service appium appium-flutter-finder
```

### Instalación del Appium Flutter Driver {#installing-the-appium-flutter-driver}

Puedes instalar el Appium Flutter Driver (`appium-flutter-driver`) de una de estas dos maneras:

#### Opción 1: Como dependencia de desarrollo (recomendado para CI/CD) {#option-1-as-a-dev-dependency-recommended-for-cicd}

Añadir el driver directamente a tus `devDependencies` garantiza que todos los miembros del equipo y los pipelines de CI/CD tengan el driver instalado automáticamente sin necesidad de pasos de configuración adicionales:

```bash
npm install --save-dev appium-flutter-driver
```

> También puedes instalar todos los paquetes necesarios juntos en un solo comando:
> ```bash
> npm install --save-dev @wdio/appium-service appium appium-flutter-finder appium-flutter-driver
> ```

#### Opción 2: Mediante la CLI de Appium (configuración local) {#option-2-via-appium-cli-local-setup}

Como alternativa, puedes instalar el driver localmente en tu entorno de Appium usando la CLI de Appium:

```bash
npx appium driver install flutter
```

### Descripción general de los paquetes {#package-overview}

Estos paquetes proporcionan:
- **`@wdio/appium-service` y `appium`**: inician y gestionan el servidor de Appium durante la ejecución de las pruebas.
- **`appium-flutter-driver`**: el driver de Appium responsable de comunicarse con la extensión de pruebas de Flutter.
- **`appium-flutter-finder`**: biblioteca auxiliar que proporciona estrategias de localización específicas de Flutter (`byValueKey`, `byText`, `byTooltip`).