---
id: docker
title: Docker
description: "Kör din WebdriverIO-testsvit i en Docker-container med en förinstallerad webbläsare för konsekventa resultat på alla maskiner."
---

Docker är en kraftfull containeriseringsteknik som gör det möjligt att kapsla in din testsvit i en container som beter sig likadant på alla system. Detta kan förhindra instabila tester som beror på olika webbläsar- eller plattformsversioner. För att köra dina tester i en container, skapa en `Dockerfile` i din projektkatalog, t.ex.:

```Dockerfile
FROM selenium/standalone-chrome:134.0-20250323 # Ändra webbläsare och version efter dina behov
WORKDIR /app
ADD . /app

RUN npm install

CMD npx wdio
```

Se till att du inte inkluderar dina `node_modules` i din Docker-image och att de i stället installeras när imagen byggs. Lägg för detta till en `.dockerignore`-fil med följande innehåll:

```
node_modules
```

:::info
Vi använder här en Docker-image som levereras med Selenium och Google Chrome förinstallerade. Det finns olika images tillgängliga med olika webbläsaruppsättningar och webbläsarversioner. Kolla in de images som underhålls av Selenium-projektet [på Docker Hub](https://hub.docker.com/u/selenium).
:::

Eftersom vi bara kan köra Google Chrome i headless-läge i vår Docker-container måste vi ändra vår `wdio.conf.js` för att säkerställa att vi gör det:

```js title="wdio.conf.js"
export const config = {
    // ...
    capabilities: [{
        maxInstances: 1,
        browserName: 'chrome',
        'goog:chromeOptions': {
            args: [
                '--no-sandbox',
                '--disable-infobars',
                '--headless',
                '--disable-gpu',
                '--window-size=1440,735'
            ],
        }
    }],
    // ...
}
```

Som nämnts i [Automationsprotokoll](/docs/automationProtocols) kan du köra WebdriverIO med WebDriver-protokollet eller WebDriver BiDi-protokollet. Se till att Chrome-versionen som är installerad i din image matchar den [Chromedriver](https://www.npmjs.com/package/chromedriver)-version du har definierat i din `package.json`.

För att bygga Docker-containern kan du köra:

```sh
docker build -t mytest -f Dockerfile .
```

För att sedan köra testerna, kör:

```sh
docker run -it mytest
```

För mer information om hur du konfigurerar Docker-imagen, se [Docker-dokumentationen](https://docs.docker.com/).

## Images där WebdriverIO laddar ner webbläsaren {#images-where-webdriverio-downloads-the-browser}

När imagen saknar webbläsare laddar WebdriverIO själv ner Chrome, Chromium, Firefox och Chromedriver. Chrome, Chromium och Chromedriver levereras som zip-filer, och WebdriverIO packar upp dem med kommandot `unzip` på Linux och macOS (`tar.exe` eller PowerShell på Windows). Slimmade images, såsom `node:24-slim`, och minimala Alpine-images har inte `unzip`, så installera det i din `Dockerfile`:

```Dockerfile
FROM node:24-slim
RUN apt-get update && apt-get install -y --no-install-recommends unzip && rm -rf /var/lib/apt/lists/*
```

På Alpine, använd `RUN apk add --no-cache unzip`. Utan det misslyckas nedladdningen med `Extraction failed: no zip archiver is available`.