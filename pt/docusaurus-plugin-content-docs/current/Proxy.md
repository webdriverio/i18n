---
id: proxy
title: Configuração de Proxy
description: "Encaminhe requisições por meio de um proxy, seja entre seus testes e o driver ou entre o navegador e a internet."
---

Você pode encaminhar dois tipos diferentes de requisição por meio de um proxy:

- conexão entre seu script de teste e o driver do navegador (ou endpoint WebDriver)
- conexão entre o navegador e a internet

## Proxy Entre Driver E Teste {#proxy-between-driver-and-test}

Se sua empresa possui um proxy corporativo (por exemplo, em `http://my.corp.proxy.com:9090`) para todas as requisições de saída, você tem duas opções para configurar o WebdriverIO para usar o proxy:

### Opção 1: Usando Variáveis de Ambiente (Recomendado) {#option-1-using-environment-variables-recommended}

A partir do WebdriverIO v9.12.0, você pode simplesmente definir as variáveis de ambiente de proxy padrão:

```bash
export HTTP_PROXY=http://my.corp.proxy.com:9090
export HTTPS_PROXY=http://my.corp.proxy.com:9090
# Opcional: ignorar o proxy para determinados hosts
export NO_PROXY=localhost,127.0.0.1,.internal.domain
```

Em seguida, execute seus testes normalmente. O WebdriverIO usará automaticamente essas variáveis de ambiente para a configuração do proxy.

### Opção 2: Usando o setGlobalDispatcher do undici {#option-2-using-undicis-setglobaldispatcher}

Para configurações de proxy mais avançadas ou se você precisar de controle programático, pode usar o método `setGlobalDispatcher` do undici:

#### Instale o undici {#install-undici}

```bash npm2yarn
npm install undici@8 --save-dev
```

Desde a v10, o WebdriverIO usa o `undici` 8. Ele não enxerga um dispatcher definido pelo `undici` 6, ou pelo `undici` 7 anterior à 7.27: nesse caso, suas requisições ignoram o proxy, sem nenhum erro.

#### Adicione o setGlobalDispatcher do undici ao seu arquivo de configuração {#add-undici-setglobaldispatcher-to-your-config-file}

Adicione a seguinte instrução de importação no topo do seu arquivo de configuração.

```js title="wdio.conf.js"
import { setGlobalDispatcher, ProxyAgent } from 'undici';

const dispatcher = new ProxyAgent({ uri: new URL(process.env.https_proxy || 'http://my.corp.proxy.com:9090').toString() });
setGlobalDispatcher(dispatcher);

export const config = {
    // ...
}
```

Informações adicionais sobre a configuração do proxy podem ser encontradas [aqui](https://github.com/nodejs/undici/blob/main/docs/docs/api/ProxyAgent.md).

### Qual Método Devo Usar? {#which-method-should-i-use}

- **Use variáveis de ambiente** se você quiser uma abordagem simples e padrão que funcione em diferentes ferramentas e não exija alterações no código.
- **Use setGlobalDispatcher** se você precisar de recursos avançados de proxy, como autenticação personalizada, configurações de proxy diferentes por ambiente, ou quiser controlar o comportamento do proxy programaticamente.

Ambos os métodos são totalmente suportados e o WebdriverIO verificará primeiro se existe um dispatcher global antes de recorrer às variáveis de ambiente.

### Sauce Connect Proxy {#sauce-connect-proxy}

Se você usa o [Sauce Connect Proxy](https://docs.saucelabs.com/secure-connections/sauce-connect-5), inicie-o via:

```sh
sc -u $SAUCE_USERNAME -k $SAUCE_ACCESS_KEY --no-autodetect -p http://my.corp.proxy.com:9090
```

## Proxy Para Downloads de Navegador e Driver {#proxy-for-browser-and-driver-downloads}

O WebdriverIO baixa o navegador e o driver de que precisa quando eles ainda não estão instalados.

- Os downloads do **Geckodriver e Edgedriver** usam `HTTPS_PROXY`, `HTTP_PROXY` e `NO_PROXY`. Um dispatcher definido com `setGlobalDispatcher` tem prioridade sobre essas variáveis.
- Os downloads do **Chrome, Chromium, Firefox e Chromedriver** usam `HTTPS_PROXY`, `HTTP_PROXY` e `NO_PROXY` somente quando uma das seguintes condições for verdadeira:
  - o pacote `proxy-agent` está instalado no seu projeto:

    ```bash
    npm install --save-dev proxy-agent
    ```

  - o Node.js é executado com seu suporte nativo a proxy:

    ```bash
    NODE_USE_ENV_PROXY=1 npx wdio run ./wdio.conf.ts
    ```

  O WebdriverIO não instala o `proxy-agent` para você, porque sua árvore de dependências possui alertas de segurança sem correção. Quando uma variável de proxy está definida e nenhuma das opções está ativa, o WebdriverIO registra um aviso antes do primeiro download.

## Proxy Entre Navegador E Internet {#proxy-between-browser-and-internet}

Para encaminhar a conexão entre o navegador e a internet, você pode configurar um proxy, o que pode ser útil para (por exemplo) capturar informações de rede e outros dados com ferramentas como o [BrowserMob Proxy](https://github.com/lightbody/browsermob-proxy).

Os parâmetros de `proxy` podem ser aplicados por meio das capabilities padrão da seguinte forma:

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

Para mais informações, consulte a [especificação WebDriver](https://w3c.github.io/webdriver/#proxy).