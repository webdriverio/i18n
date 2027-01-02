---
id: proxy
title: Konfiguracja proxy
description: "Kieruj żądania przez proxy, zarówno między testami a sterownikiem, jak i między przeglądarką a internetem."
---

Przez proxy możesz tunelować dwa różne rodzaje żądań:

- połączenie między Twoim skryptem testowym a sterownikiem przeglądarki (lub punktem końcowym WebDriver)
- połączenie między przeglądarką a internetem

## Proxy między sterownikiem a testem {#proxy-between-driver-and-test}

Jeśli Twoja firma korzysta z firmowego proxy (np. pod adresem `http://my.corp.proxy.com:9090`) dla wszystkich żądań wychodzących, masz dwie opcje skonfigurowania WebdriverIO do korzystania z proxy:

### Opcja 1: Użycie zmiennych środowiskowych (zalecane) {#option-1-using-environment-variables-recommended}

Począwszy od WebdriverIO v9.12.0, możesz po prostu ustawić standardowe zmienne środowiskowe proxy:

```bash
export HTTP_PROXY=http://my.corp.proxy.com:9090
export HTTPS_PROXY=http://my.corp.proxy.com:9090
# Opcjonalnie: pomiń proxy dla określonych hostów
export NO_PROXY=localhost,127.0.0.1,.internal.domain
```

Następnie uruchom testy jak zwykle. WebdriverIO automatycznie użyje tych zmiennych środowiskowych do konfiguracji proxy.

### Opcja 2: Użycie setGlobalDispatcher z undici {#option-2-using-undicis-setglobaldispatcher}

W przypadku bardziej zaawansowanych konfiguracji proxy lub gdy potrzebujesz kontroli programowej, możesz użyć metody `setGlobalDispatcher` z undici:

#### Zainstaluj undici {#install-undici}

```bash npm2yarn
npm install undici@8 --save-dev
```

Od wersji v10 WebdriverIO używa `undici` 8. Nie widzi on dispatchera ustawionego przez `undici` 6 ani `undici` 7 w wersji starszej niż 7.27: jego żądania omijają wtedy proxy, bez żadnego błędu.

#### Dodaj setGlobalDispatcher z undici do pliku konfiguracyjnego {#add-undici-setglobaldispatcher-to-your-config-file}

Dodaj następującą instrukcję require na początku pliku konfiguracyjnego.

```js title="wdio.conf.js"
import { setGlobalDispatcher, ProxyAgent } from 'undici';

const dispatcher = new ProxyAgent({ uri: new URL(process.env.https_proxy || 'http://my.corp.proxy.com:9090').toString() });
setGlobalDispatcher(dispatcher);

export const config = {
    // ...
}
```

Dodatkowe informacje na temat konfiguracji proxy znajdziesz [tutaj](https://github.com/nodejs/undici/blob/main/docs/docs/api/ProxyAgent.md).

### Której metody powinienem użyć? {#which-method-should-i-use}

- **Użyj zmiennych środowiskowych**, jeśli chcesz prostego, standardowego podejścia, które działa w różnych narzędziach i nie wymaga zmian w kodzie.
- **Użyj setGlobalDispatcher**, jeśli potrzebujesz zaawansowanych funkcji proxy, takich jak niestandardowe uwierzytelnianie, różne konfiguracje proxy dla poszczególnych środowisk, lub chcesz programowo kontrolować zachowanie proxy.

Obie metody są w pełni obsługiwane, a WebdriverIO najpierw sprawdzi, czy istnieje globalny dispatcher, zanim skorzysta ze zmiennych środowiskowych.

### Sauce Connect Proxy {#sauce-connect-proxy}

Jeśli używasz [Sauce Connect Proxy](https://docs.saucelabs.com/secure-connections/sauce-connect-5), uruchom je za pomocą:

```sh
sc -u $SAUCE_USERNAME -k $SAUCE_ACCESS_KEY --no-autodetect -p http://my.corp.proxy.com:9090
```

## Proxy dla pobierania przeglądarki i sterownika {#proxy-for-browser-and-driver-downloads}

WebdriverIO pobiera potrzebną przeglądarkę i sterownik, jeśli nie są jeszcze zainstalowane.

- **Pobieranie Geckodriver i Edgedriver** korzysta z `HTTPS_PROXY`, `HTTP_PROXY` i `NO_PROXY`. Dispatcher ustawiony za pomocą `setGlobalDispatcher` ma pierwszeństwo przed tymi zmiennymi.
- **Pobieranie Chrome, Chromium, Firefox i Chromedriver** korzysta z `HTTPS_PROXY`, `HTTP_PROXY` i `NO_PROXY` tylko wtedy, gdy spełniony jest jeden z poniższych warunków:
  - pakiet `proxy-agent` jest zainstalowany w Twoim projekcie:

    ```bash
    npm install --save-dev proxy-agent
    ```

  - Node.js działa z wbudowaną obsługą proxy:

    ```bash
    NODE_USE_ENV_PROXY=1 npx wdio run ./wdio.conf.ts
    ```

  WebdriverIO nie instaluje za Ciebie `proxy-agent`, ponieważ jego drzewo zależności zawiera zgłoszenia bezpieczeństwa bez dostępnej poprawki. Gdy ustawiona jest zmienna proxy, a żadna z opcji nie jest aktywna, WebdriverIO zapisuje ostrzeżenie w logach przed pierwszym pobraniem.

## Proxy między przeglądarką a internetem {#proxy-between-browser-and-internet}

Aby tunelować połączenie między przeglądarką a internetem, możesz skonfigurować proxy, co może być przydatne (na przykład) do przechwytywania informacji o ruchu sieciowym i innych danych za pomocą narzędzi takich jak [BrowserMob Proxy](https://github.com/lightbody/browsermob-proxy).

Parametry `proxy` można zastosować za pomocą standardowych capabilities w następujący sposób:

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

Więcej informacji znajdziesz w [specyfikacji WebDriver](https://w3c.github.io/webdriver/#proxy).