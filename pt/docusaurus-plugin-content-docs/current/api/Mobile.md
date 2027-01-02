---
id: mobile
title: Comandos Mobile
description: Conheça os comandos mobile personalizados e aprimorados do WebdriverIO, que simplificam a automação de apps nativos, híbridos e web mobile em Android e iOS.
---

# Introdução aos Comandos Mobile personalizados e aprimorados no WebdriverIO

Testar aplicativos mobile e aplicações web mobile traz seus próprios desafios, especialmente ao lidar com diferenças específicas de plataforma entre Android e iOS. Embora o Appium ofereça flexibilidade para lidar com essas diferenças, muitas vezes ele exige que você se aprofunde em documentações complexas e dependentes de plataforma ([Android](https://appium.github.io/appium-uiautomator2-driver/latest/reference/execute-methods/#gestures), [iOS](https://appium.github.io/appium-xcuitest-driver/latest/reference/execute-methods/)) e comandos. Isso pode tornar a escrita de scripts de teste mais demorada, propensa a erros e difícil de manter.

Para simplificar o processo, o WebdriverIO introduz **comandos mobile personalizados e aprimorados** projetados especificamente para testes de web mobile e apps nativos. Esses comandos abstraem as complexidades das APIs subjacentes do Appium, permitindo que você escreva scripts de teste concisos, intuitivos e independentes de plataforma. Com foco na facilidade de uso, nosso objetivo é reduzir a carga extra durante o desenvolvimento de scripts Appium e capacitar você a automatizar apps mobile sem esforço.

<LiteYouTubeEmbed
    id="tN0LmKgWjPw"
    title="WebdriverIO Tutorials - Enhanced Mobile Commands"
/>

## Por que Comandos Mobile Personalizados? {#why-custom-mobile-commands}

### 1. **Simplificando APIs Complexas** {#1-simplifying-complex-apis}
Alguns comandos do Appium, como gestos ou interações com elementos, envolvem uma sintaxe verbosa e complexa. Por exemplo, executar uma ação de pressionar e segurar (long press) com a API nativa do Appium requer a construção manual de uma cadeia de `action`:

```ts
const element = $('~Contacts')

await browser
    .action( 'pointer', { parameters: { pointerType: 'touch' } })
    .move({ origin: element })
    .down()
    .pause(1500)
    .up()
    .perform()
```

Com os comandos personalizados do WebdriverIO, a mesma ação pode ser realizada com uma única linha de código expressiva:

```ts
await $('~Contacts').longPress();
```

Isso reduz drasticamente o código boilerplate, tornando seus scripts mais limpos e fáceis de entender.

### 2. **Abstração Multiplataforma** {#2-cross-platform-abstraction}
Apps mobile frequentemente exigem tratamento específico de plataforma. Por exemplo, a rolagem em apps nativos difere significativamente entre [Android](https://appium.github.io/appium-uiautomator2-driver/latest/reference/execute-methods/#mobile-scrollgesture) e [iOS](https://appium.github.io/appium-xcuitest-driver/latest/reference/execute-methods/#mobile-scroll). O WebdriverIO preenche essa lacuna fornecendo comandos unificados como `scrollIntoView()` que funcionam perfeitamente em todas as plataformas, independentemente da implementação subjacente.

```ts
await $('~element').scrollIntoView();
```

Essa abstração garante que seus testes sejam portáveis e não exijam ramificações constantes ou lógica condicional para lidar com as diferenças entre sistemas operacionais.

### 3. **Aumento de Produtividade** {#3-increased-productivity}
Ao reduzir a necessidade de entender e implementar comandos de baixo nível do Appium, os comandos mobile do WebdriverIO permitem que você se concentre em testar a funcionalidade do seu app, em vez de lutar com nuances específicas de plataforma. Isso é especialmente benéfico para equipes com experiência limitada em automação mobile ou que buscam acelerar seu ciclo de desenvolvimento.

### 4. **Consistência e Manutenibilidade** {#4-consistency-and-maintainability}
Comandos personalizados trazem uniformidade aos seus scripts de teste. Em vez de ter implementações variadas para ações semelhantes, sua equipe pode contar com comandos padronizados e reutilizáveis. Isso não só torna a base de código mais fácil de manter, como também reduz a barreira para a integração de novos membros da equipe.

## Por que aprimorar certos comandos mobile? {#why-enhance-certain-mobile-commands}

### 1. Adicionando Flexibilidade {#1-adding-flexibility}
Certos comandos mobile são aprimorados para fornecer opções e parâmetros adicionais que não estão disponíveis nas APIs padrão do Appium. Por exemplo, o WebdriverIO adiciona lógica de novas tentativas (retry), timeouts e a capacidade de filtrar webviews por critérios específicos, permitindo mais controle sobre cenários complexos.

```ts
// Example: Customizing retry intervals and timeouts for webview detection
await driver.getContexts({
  returnDetailedContexts: true,
  androidWebviewConnectionRetryTime: 1000, // Retry every 1 second
  androidWebviewConnectTimeout: 10000,    // Timeout after 10 seconds
});
```

Essas opções ajudam a adaptar scripts de automação ao comportamento dinâmico do app sem código boilerplate adicional.

### 2. Melhorando a Usabilidade {#2-improving-usability}
Comandos aprimorados abstraem complexidades e padrões repetitivos encontrados nas APIs nativas. Eles permitem que você execute mais ações com menos linhas de código, reduzindo a curva de aprendizado para novos usuários e tornando os scripts mais fáceis de ler e manter.

```ts
// Example: Enhanced command for switching context by title
await driver.switchContext({
  title: 'My Webview Title',
});
```

Em comparação com os métodos padrão do Appium, os comandos aprimorados eliminam a necessidade de etapas adicionais, como recuperar manualmente os contextos disponíveis e filtrá-los.

### 3. Padronizando o Comportamento {#3-standardizing-behavior}
O WebdriverIO garante que os comandos aprimorados se comportem de forma consistente em plataformas como Android e iOS. Essa abstração multiplataforma minimiza a necessidade de lógica condicional baseada no sistema operacional, resultando em scripts de teste mais fáceis de manter.

```ts
// Example: Unified scroll command for both platforms
await $('~element').scrollIntoView();
```

Essa padronização simplifica as bases de código, especialmente para equipes que automatizam testes em várias plataformas.

### 4. Aumentando a Confiabilidade {#4-increasing-reliability}
Ao incorporar mecanismos de novas tentativas, padrões inteligentes e mensagens de erro detalhadas, os comandos aprimorados reduzem a probabilidade de testes instáveis (flaky). Essas melhorias garantem que seus testes sejam resilientes a problemas como atrasos na inicialização de webviews ou estados transitórios do app.

```ts
// Example: Enhanced webview switching with robust matching logic
await driver.switchContext({
  url: /.*my-app\/dashboard/,
  androidWebviewConnectionRetryTime: 500,
  androidWebviewConnectTimeout: 7000,
});
```

Isso torna a execução dos testes mais previsível e menos propensa a falhas causadas por fatores ambientais.

### 5. Aprimorando as Capacidades de Depuração {#5-enhancing-debugging-capabilities}
Comandos aprimorados frequentemente retornam metadados mais ricos, facilitando a depuração de cenários complexos, particularmente em apps híbridos. Por exemplo, comandos como getContext e getContexts podem retornar informações detalhadas sobre webviews, incluindo título, url e status de visibilidade.

```ts
// Example: Retrieving detailed metadata for debugging
const contexts = await driver.getContexts({ returnDetailedContexts: true });
console.log(contexts);
```

Esses metadados ajudam a identificar e resolver problemas mais rapidamente, melhorando a experiência geral de depuração.


Ao aprimorar os comandos mobile, o WebdriverIO não apenas torna a automação mais fácil, mas também se alinha à sua missão de fornecer aos desenvolvedores ferramentas poderosas, confiáveis e intuitivas de usar.

## Apps Híbridos {#hybrid-apps}

Apps híbridos combinam conteúdo web com funcionalidades nativas e exigem tratamento especializado durante a automação. Esses apps usam webviews para renderizar conteúdo web dentro de uma aplicação nativa. O WebdriverIO fornece métodos aprimorados para trabalhar com apps híbridos de forma eficaz.

### Entendendo Webviews {#understanding-webviews}
Uma webview é um componente semelhante a um navegador incorporado em um app nativo:

- **Android:** Webviews são baseadas no Chrome/System Webview e podem conter várias páginas (semelhantes a abas do navegador). Essas webviews requerem o ChromeDriver para automatizar interações. O Appium pode determinar automaticamente a versão necessária do ChromeDriver com base na versão do System WebView ou do Chrome instalado no dispositivo e baixá-la automaticamente, caso ainda não esteja disponível. Essa abordagem garante compatibilidade perfeita e minimiza a configuração manual. Consulte a [documentação do Appium UIAutomator2](https://appium.github.io/appium-uiautomator2-driver/latest/guides/hybrid/#automatic-discovery) para saber como o Appium baixa automaticamente a versão correta do ChromeDriver.
- **iOS:** Webviews são alimentadas pelo Safari (WebKit) e identificadas por IDs genéricos como `WEBVIEW_{id}`.

### Desafios com Apps Híbridos {#challenges-with-hybrid-apps}
1. Identificar a webview correta entre várias opções.
2. Recuperar metadados adicionais, como título, URL ou nome do pacote, para um melhor contexto.
3. Lidar com diferenças específicas de plataforma entre Android e iOS.
4. Alternar para o contexto correto em um app híbrido de forma confiável.

### Comandos Principais para Apps Híbridos {#key-commands-for-hybrid-apps}

#### 1. `getContext` {#1-getcontext}
Recupera o contexto atual da sessão. Por padrão, comporta-se como o método getContext do Appium, mas pode fornecer informações detalhadas do contexto quando `returnDetailedContext` está habilitado. Para mais informações, consulte [`getContext`](/docs/api/mobile/getContext)

#### 2. `getContexts` {#2-getcontexts}
Retorna uma lista detalhada dos contextos disponíveis, aprimorando o método contexts do Appium. Isso facilita a identificação da webview correta para interação sem a necessidade de chamar comandos extras para determinar título, url ou o `bundleId|packageName` ativo. Para mais informações, consulte [`getContexts`](/docs/api/mobile/getContexts)

#### 3. `switchContext` {#3-switchcontext}
Alterna para uma webview específica com base no nome, título ou url. Oferece flexibilidade adicional, como o uso de expressões regulares para correspondência. Para mais informações, consulte [`switchContext`](/docs/api/mobile/switchContext)

### Principais Recursos para Apps Híbridos {#key-features-for-hybrid-apps}
1. Metadados Detalhados: Recupere detalhes abrangentes para depuração e alternância de contexto confiável.
2. Consistência Multiplataforma: Comportamento unificado para Android e iOS, lidando perfeitamente com peculiaridades específicas de cada plataforma.
3. Lógica de Novas Tentativas Personalizada (Android): Ajuste intervalos de novas tentativas e timeouts para detecção de webviews.


:::info Notas e Limitações
- O Android fornece metadados adicionais, como `packageName` e `webviewPageId`, enquanto o iOS foca no `bundleId`.
- A lógica de novas tentativas é personalizável para Android, mas não se aplica ao iOS.
- Há vários casos em que o iOS não consegue encontrar a Webview. O Appium fornece diferentes capabilities extras para o `appium-xcuitest-driver` encontrar a Webview. Se você acredita que a Webview não está sendo encontrada, pode tentar definir uma das seguintes capabilities:
    - `appium:includeSafariInWebviews`: Adiciona os contextos web do Safari à lista de contextos disponíveis durante um teste de app nativo/webview. Isso é útil se o teste abre o Safari e precisa interagir com ele. O padrão é `false`.
    - `appium:webviewConnectRetries`: O número máximo de novas tentativas antes de desistir da detecção de páginas de web view. O intervalo entre cada tentativa é de 500ms, o padrão é `10` tentativas.
    - `appium:webviewConnectTimeout`: O tempo máximo em milissegundos para aguardar a detecção de uma página de web view. O padrão é `5000` ms.

Para exemplos avançados e detalhes, consulte a documentação da API Mobile do WebdriverIO.
:::


---

Nosso conjunto crescente de comandos reflete nosso compromisso em tornar a automação mobile acessível e elegante. Seja realizando gestos complexos ou trabalhando com elementos de apps nativos, esses comandos estão alinhados com a filosofia do WebdriverIO de criar uma experiência de automação fluida. E não vamos parar por aqui — se houver um recurso que você gostaria de ver, seu feedback é bem-vindo. Sinta-se à vontade para enviar suas solicitações através [deste link](https://github.com/webdriverio/webdriverio/issues/new/choose).