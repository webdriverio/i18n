---
id: base-appium-configuration
title: Configurazione di base di Appium
description: "Installa il servizio Appium e il pacchetto Flutter finder e configura la configurazione di base di Appium per testare app Flutter con WebdriverIO."
---

WebdriverIO utilizza Appium per eseguire test su emulatori mobili, simulatori e dispositivi reali. Il `@wdio/appium-service` gestisce automaticamente il ciclo di vita del server Appium durante l'esecuzione dei test.

Per la configurazione generale di Appium e le opzioni delle capability, consulta la [documentazione del servizio Appium](https://webdriver.io/docs/appium-service/).

## Installazione delle dipendenze {#installing-dependencies}

Per testare le applicazioni Flutter, installa il servizio Appium e il pacchetto Flutter finder:

```bash
npm install --save-dev @wdio/appium-service appium appium-flutter-finder
```

### Installazione dell'Appium Flutter Driver {#installing-the-appium-flutter-driver}

Puoi installare l'Appium Flutter Driver (`appium-flutter-driver`) in uno dei due modi seguenti:

#### Opzione 1: come dipendenza di sviluppo (consigliato per CI/CD) {#option-1-as-a-dev-dependency-recommended-for-cicd}

Aggiungere il driver direttamente alle tue `devDependencies` garantisce che tutti i membri del team e le pipeline CI/CD abbiano il driver installato automaticamente, senza richiedere passaggi di configurazione aggiuntivi:

```bash
npm install --save-dev appium-flutter-driver
```

> Puoi anche installare tutti i pacchetti necessari insieme con un unico comando:
> ```bash
> npm install --save-dev @wdio/appium-service appium appium-flutter-finder appium-flutter-driver
> ```

#### Opzione 2: tramite Appium CLI (configurazione locale) {#option-2-via-appium-cli-local-setup}

In alternativa, puoi installare il driver localmente nel tuo ambiente Appium utilizzando l'Appium CLI:

```bash
npx appium driver install flutter
```

### Panoramica dei pacchetti {#package-overview}

Questi pacchetti forniscono:
- **`@wdio/appium-service` & `appium`**: avvia e gestisce il server Appium durante l'esecuzione dei test.
- **`appium-flutter-driver`**: il driver Appium responsabile della comunicazione con l'estensione di test di Flutter.
- **`appium-flutter-finder`**: libreria di supporto che fornisce strategie di localizzazione specifiche per Flutter (`byValueKey`, `byText`, `byTooltip`).