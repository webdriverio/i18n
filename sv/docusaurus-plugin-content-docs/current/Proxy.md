---
id: proxy
title: Proxykonfiguration
description: "Dirigera förfrågningar genom en proxy, antingen mellan dina tester och drivrutinen eller mellan webbläsaren och internet."
---

Du kan tunnla två olika typer av förfrågningar genom en proxy:

- anslutningen mellan ditt testskript och webbläsardrivrutinen (eller WebDriver-endpointen)
- anslutningen mellan webbläsaren och internet

## Proxy mellan drivrutin och test {#proxy-between-driver-and-test}

Om ditt företag har en företagsproxy (t.ex. på `http://my.corp.proxy.com:9090`) för alla utgående förfrågningar har du två alternativ för att konfigurera WebdriverIO att använda proxyn:

### Alternativ 1: Använda miljövariabler (rekommenderas) {#option-1-using-environment-variables-recommended}

Från och med WebdriverIO v9.12.0 kan du helt enkelt ställa in de vanliga proxymiljövariablerna:

```bash
export HTTP_PROXY=http://my.corp.proxy.com:9090
export HTTPS_PROXY=http://my.corp.proxy.com:9090
# Optional: bypass proxy for certain hosts
export NO_PROXY=localhost,127.0.0.1,.internal.domain
```

Kör sedan dina tester som vanligt. WebdriverIO använder automatiskt dessa miljövariabler för proxykonfigurationen.

### Alternativ 2: Använda undicis setGlobalDispatcher {#option-2-using-undicis-setglobaldispatcher}

För mer avancerade proxykonfigurationer, eller om du behöver programmatisk kontroll, kan du använda undicis metod `setGlobalDispatcher`:

#### Installera undici {#install-undici}

```bash npm2yarn
npm install undici@8 --save-dev
```

Sedan v10 använder WebdriverIO `undici` 8. Den ser inte en dispatcher som ställts in av `undici` 6, eller av `undici` 7 äldre än 7.27: dess förfrågningar går då förbi proxyn, utan något fel.

#### Lägg till undici setGlobalDispatcher i din konfigurationsfil {#add-undici-setglobaldispatcher-to-your-config-file}

Lägg till följande require-sats högst upp i din konfigurationsfil.

```js title="wdio.conf.js"
import { setGlobalDispatcher, ProxyAgent } from 'undici';

const dispatcher = new ProxyAgent({ uri: new URL(process.env.https_proxy || 'http://my.corp.proxy.com:9090').toString() });
setGlobalDispatcher(dispatcher);

export const config = {
    // ...
}
```

Ytterligare information om hur du konfigurerar proxyn finns [här](https://github.com/nodejs/undici/blob/main/docs/docs/api/ProxyAgent.md).

### Vilken metod ska jag använda? {#which-method-should-i-use}

- **Använd miljövariabler** om du vill ha en enkel, standardiserad metod som fungerar med olika verktyg och inte kräver kodändringar.
- **Använd setGlobalDispatcher** om du behöver avancerade proxyfunktioner som anpassad autentisering, olika proxykonfigurationer per miljö, eller vill styra proxybeteendet programmatiskt.

Båda metoderna stöds fullt ut, och WebdriverIO kontrollerar först om det finns en global dispatcher innan det faller tillbaka på miljövariabler.

### Sauce Connect Proxy {#sauce-connect-proxy}

Om du använder [Sauce Connect Proxy](https://docs.saucelabs.com/secure-connections/sauce-connect-5), starta den via:

```sh
sc -u $SAUCE_USERNAME -k $SAUCE_ACCESS_KEY --no-autodetect -p http://my.corp.proxy.com:9090
```

## Proxy för nedladdning av webbläsare och drivrutiner {#proxy-for-browser-and-driver-downloads}

WebdriverIO laddar ner den webbläsare och drivrutin som behövs när de inte redan är installerade.

- **Geckodriver- och Edgedriver**-nedladdningar använder `HTTPS_PROXY`, `HTTP_PROXY` och `NO_PROXY`. En dispatcher som ställts in med `setGlobalDispatcher` har företräde framför dessa variabler.
- **Chrome-, Chromium-, Firefox- och Chromedriver**-nedladdningar använder `HTTPS_PROXY`, `HTTP_PROXY` och `NO_PROXY` endast när något av följande gäller:
  - paketet `proxy-agent` är installerat i ditt projekt:

    ```bash
    npm install --save-dev proxy-agent
    ```

  - Node.js körs med sitt inbyggda proxystöd:

    ```bash
    NODE_USE_ENV_PROXY=1 npx wdio run ./wdio.conf.ts
    ```

  WebdriverIO installerar inte `proxy-agent` åt dig, eftersom dess beroendeträd har säkerhetsvarningar utan någon åtgärd. När en proxyvariabel är satt och inget av alternativen är aktivt loggar WebdriverIO en varning före den första nedladdningen.

## Proxy mellan webbläsare och internet {#proxy-between-browser-and-internet}

För att tunnla anslutningen mellan webbläsaren och internet kan du konfigurera en proxy, vilket kan vara användbart för att (till exempel) fånga nätverksinformation och annan data med verktyg som [BrowserMob Proxy](https://github.com/lightbody/browsermob-proxy).

Parametrarna för `proxy` kan anges via standard-capabilities på följande sätt:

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

För mer information, se [WebDriver-specifikationen](https://w3c.github.io/webdriver/#proxy).