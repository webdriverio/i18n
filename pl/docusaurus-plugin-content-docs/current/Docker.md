---
id: docker
title: Docker
description: "Uruchamiaj swój zestaw testów WebdriverIO w kontenerze Docker z preinstalowaną przeglądarką, aby uzyskać spójne wyniki na różnych maszynach."
---

Docker to potężna technologia konteneryzacji, która pozwala zamknąć zestaw testów w kontenerze działającym tak samo na każdym systemie. Pozwala to uniknąć niestabilności testów wynikającej z różnych wersji przeglądarek lub platform. Aby uruchomić testy w kontenerze, utwórz plik `Dockerfile` w katalogu projektu, np.:

```Dockerfile
FROM selenium/standalone-chrome:134.0-20250323 # Zmień przeglądarkę i wersję zgodnie ze swoimi potrzebami
WORKDIR /app
ADD . /app

RUN npm install

CMD npx wdio
```

Upewnij się, że nie dołączasz katalogu `node_modules` do obrazu Docker, a zależności są instalowane podczas budowania obrazu. W tym celu dodaj plik `.dockerignore` o następującej zawartości:

```
node_modules
```

:::info
Używamy tutaj obrazu Docker, który ma preinstalowane Selenium i Google Chrome. Dostępne są różne obrazy z różnymi konfiguracjami i wersjami przeglądarek. Sprawdź obrazy utrzymywane przez projekt Selenium [na Docker Hub](https://hub.docker.com/u/selenium).
:::

Ponieważ w naszym kontenerze Docker możemy uruchomić Google Chrome tylko w trybie headless, musimy zmodyfikować plik `wdio.conf.js`, aby to zapewnić:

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

Jak wspomniano w sekcji [Protokoły automatyzacji](/docs/automationProtocols), WebdriverIO można uruchamiać przy użyciu protokołu WebDriver lub WebDriver BiDi. Upewnij się, że wersja Chrome zainstalowana w obrazie odpowiada wersji [Chromedriver](https://www.npmjs.com/package/chromedriver) zdefiniowanej w pliku `package.json`.

Aby zbudować kontener Docker, możesz uruchomić:

```sh
docker build -t mytest -f Dockerfile .
```

Następnie, aby uruchomić testy, wykonaj:

```sh
docker run -it mytest
```

Więcej informacji na temat konfigurowania obrazu Docker znajdziesz w [dokumentacji Dockera](https://docs.docker.com/).

## Obrazy, w których WebdriverIO pobiera przeglądarkę {#images-where-webdriverio-downloads-the-browser}

Gdy obraz nie zawiera przeglądarki, WebdriverIO samodzielnie pobiera Chrome, Chromium, Firefox i Chromedriver. Chrome, Chromium i Chromedriver są dostarczane jako pliki zip, a WebdriverIO rozpakowuje je za pomocą polecenia `unzip` w systemach Linux i macOS (`tar.exe` lub PowerShell w systemie Windows). Obrazy w wersji slim, takie jak `node:24-slim`, oraz minimalne obrazy Alpine nie zawierają `unzip`, dlatego zainstaluj go w swoim pliku `Dockerfile`:

```Dockerfile
FROM node:24-slim
RUN apt-get update && apt-get install -y --no-install-recommends unzip && rm -rf /var/lib/apt/lists/*
```

W przypadku Alpine użyj `RUN apk add --no-cache unzip`. Bez tego pobieranie kończy się błędem `Extraction failed: no zip archiver is available`.