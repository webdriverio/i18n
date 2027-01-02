---
id: proxy
title: Configuración de proxy
description: "Enruta las solicitudes a través de un proxy, ya sea entre tus pruebas y el driver o entre el navegador e internet."
---

Puedes canalizar dos tipos diferentes de solicitudes a través de un proxy:

- la conexión entre tu script de prueba y el driver del navegador (o el endpoint de WebDriver)
- la conexión entre el navegador e internet

## Proxy entre el driver y la prueba {#proxy-between-driver-and-test}

Si tu empresa tiene un proxy corporativo (p. ej., en `http://my.corp.proxy.com:9090`) para todas las solicitudes salientes, tienes dos opciones para configurar WebdriverIO para que use el proxy:

### Opción 1: Usar variables de entorno (recomendado) {#option-1-using-environment-variables-recommended}

A partir de WebdriverIO v9.12.0, simplemente puedes establecer las variables de entorno estándar de proxy:

```bash
export HTTP_PROXY=http://my.corp.proxy.com:9090
export HTTPS_PROXY=http://my.corp.proxy.com:9090
# Opcional: omitir el proxy para ciertos hosts
export NO_PROXY=localhost,127.0.0.1,.internal.domain
```

Luego ejecuta tus pruebas como de costumbre. WebdriverIO usará automáticamente estas variables de entorno para la configuración del proxy.

### Opción 2: Usar setGlobalDispatcher de undici {#option-2-using-undicis-setglobaldispatcher}

Para configuraciones de proxy más avanzadas o si necesitas control programático, puedes usar el método `setGlobalDispatcher` de undici:

#### Instalar undici {#install-undici}

```bash npm2yarn
npm install undici@8 --save-dev
```

Desde la v10, WebdriverIO usa `undici` 8. No detecta un dispatcher establecido por `undici` 6, o por `undici` 7 anterior a 7.27: en ese caso, sus solicitudes omiten el proxy, sin ningún error.

#### Añadir setGlobalDispatcher de undici a tu archivo de configuración {#add-undici-setglobaldispatcher-to-your-config-file}

Añade la siguiente sentencia require al principio de tu archivo de configuración.

```js title="wdio.conf.js"
import { setGlobalDispatcher, ProxyAgent } from 'undici';

const dispatcher = new ProxyAgent({ uri: new URL(process.env.https_proxy || 'http://my.corp.proxy.com:9090').toString() });
setGlobalDispatcher(dispatcher);

export const config = {
    // ...
}
```

Puedes encontrar información adicional sobre la configuración del proxy [aquí](https://github.com/nodejs/undici/blob/main/docs/docs/api/ProxyAgent.md).

### ¿Qué método debo usar? {#which-method-should-i-use}

- **Usa variables de entorno** si quieres un enfoque simple y estándar que funcione con diferentes herramientas y no requiera cambios en el código.
- **Usa setGlobalDispatcher** si necesitas funciones avanzadas de proxy, como autenticación personalizada, diferentes configuraciones de proxy por entorno, o si quieres controlar el comportamiento del proxy de forma programática.

Ambos métodos son totalmente compatibles y WebdriverIO comprobará primero si existe un dispatcher global antes de recurrir a las variables de entorno.

### Sauce Connect Proxy {#sauce-connect-proxy}

Si usas [Sauce Connect Proxy](https://docs.saucelabs.com/secure-connections/sauce-connect-5), inícialo mediante:

```sh
sc -u $SAUCE_USERNAME -k $SAUCE_ACCESS_KEY --no-autodetect -p http://my.corp.proxy.com:9090
```

## Proxy para descargas del navegador y del driver {#proxy-for-browser-and-driver-downloads}

WebdriverIO descarga el navegador y el driver que necesita cuando aún no están instalados.

- Las descargas de **Geckodriver y Edgedriver** usan `HTTPS_PROXY`, `HTTP_PROXY` y `NO_PROXY`. Un dispatcher establecido con `setGlobalDispatcher` tiene prioridad sobre estas variables.
- Las descargas de **Chrome, Chromium, Firefox y Chromedriver** usan `HTTPS_PROXY`, `HTTP_PROXY` y `NO_PROXY` solo cuando se cumple una de estas condiciones:
  - el paquete `proxy-agent` está instalado en tu proyecto:

    ```bash
    npm install --save-dev proxy-agent
    ```

  - Node.js se ejecuta con su soporte de proxy integrado:

    ```bash
    NODE_USE_ENV_PROXY=1 npx wdio run ./wdio.conf.ts
    ```

  WebdriverIO no instala `proxy-agent` por ti, porque su árbol de dependencias tiene avisos de seguridad sin corrección. Cuando se establece una variable de proxy y ninguna de las opciones está activa, WebdriverIO registra una advertencia antes de la primera descarga.

## Proxy entre el navegador e internet {#proxy-between-browser-and-internet}

Para canalizar la conexión entre el navegador e internet, puedes configurar un proxy, lo cual puede ser útil (por ejemplo) para capturar información de red y otros datos con herramientas como [BrowserMob Proxy](https://github.com/lightbody/browsermob-proxy).

Los parámetros de `proxy` se pueden aplicar mediante las capabilities estándar de la siguiente manera:

```js title="wdio.conf.js"
export const config = {
    // ...
    capabilities: [{
        browserName: 'chrome',
        // ...
        proxy: {
            proxyType: "manual",
            httpProxy: "corporate.proxy:8080",
            socksUsername: "codeceptjs",
            socksPassword: "secret",
            noProxy: "127.0.0.1,localhost"
        },
        // ...
    }],
    // ...
}
```

Para más información, consulta la [especificación de WebDriver](https://w3c.github.io/webdriver/#proxy).