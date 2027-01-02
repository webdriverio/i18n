---
id: typescript
title: Configuração do TypeScript
description: "Escreva testes WebdriverIO em TypeScript com tsx, configure o tsconfig.json e adicione definições de tipos para frameworks, serviços e comandos personalizados."
---

Você pode escrever testes usando [TypeScript](http://www.typescriptlang.org) para obter preenchimento automático e segurança de tipos.

Você precisará ter o [`tsx`](https://github.com/privatenumber/tsx) instalado em `devDependencies`, via:

```bash npm2yarn
$ npm install tsx --save-dev
```

O WebdriverIO detectará automaticamente se essas dependências estão instaladas e compilará sua configuração e seus testes para você. Certifique-se de ter um `tsconfig.json` no mesmo diretório que sua configuração do WDIO.

#### TSConfig Personalizado {#custom-tsconfig}

Se você precisar definir um caminho diferente para o `tsconfig.json`, defina a variável de ambiente TSCONFIG_PATH com o caminho desejado ou use a [configuração tsConfigPath](/docs/configurationfile) do arquivo de configuração do wdio.

Alternativamente, você pode usar a [variável de ambiente](https://tsx.is/dev-api/node-cli#custom-tsconfig-json-path) do `tsx`.

#### Condições de Exportação Personalizadas {#custom-export-conditions}

Se um pacote usa uma condição personalizada em `exports` ou `imports` do seu `package.json`, por exemplo, um monorepo que usa uma condição `development` para carregar o código-fonte TypeScript em vez do JavaScript compilado, você precisa habilitar essa condição no Node.js ao iniciar o WebdriverIO. Definir `compilerOptions.customConditions` no seu `tsconfig.json` não é suficiente: isso configura apenas a resolução de tipos do TypeScript, e o [`tsx` não o considera](https://github.com/privatenumber/tsx/issues/574) em tempo de execução.

Em vez disso, passe a condição por meio de `NODE_OPTIONS`:

```bash
NODE_OPTIONS="--conditions=development" npx wdio run ./wdio.conf.ts
```

No Windows, defina a variável com `$env:NODE_OPTIONS = "--conditions=development"` no PowerShell antes de executar o comando, ou use uma ferramenta como [`cross-env`](https://www.npmjs.com/package/cross-env). Para habilitar mais de uma condição, repita a flag, por exemplo, `--conditions=development --conditions=custom`. Se você já define `NODE_OPTIONS`, acrescente a flag ao valor existente em vez de substituí-lo.

Definir a variável no ambiente aplica a condição ao arquivo `wdio.conf.ts`, a tudo o que ele importa e a todos os processos de worker. Se apenas seus arquivos de teste precisarem da condição e você usar Mocha, Jasmine ou Cucumber, pode defini-la por meio de `runnerEnv` na sua configuração:

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    runnerEnv: {
        NODE_OPTIONS: '--conditions=development'
    }
}
```

Observe que `runnerEnv` afeta apenas os processos de worker. Ele não tem efeito sobre o arquivo de configuração ou suas importações, já que o WebdriverIO precisa carregar a configuração antes de poder ler `runnerEnv`. Ele também não funciona com o [framework Vitest](vitest-framework): o Vitest inicia seus próprios workers e só recebe `runnerEnv` depois que eles já estão em execução, o que é tarde demais para o Node.js aplicar a flag. Em ambos os casos, defina `NODE_OPTIONS` ao iniciar o `wdio`, como mostrado acima.

Consulte a documentação do Node.js sobre [resolução de condições de usuário](https://nodejs.org/api/packages.html#resolving-user-conditions) para entender como as condições selecionam as exportações de pacotes.

#### Verificação de Tipos {#type-checking}

Observe que o `tsx` não suporta verificação de tipos - se você quiser verificar seus tipos, precisará fazer isso em uma etapa separada com o `tsc`.

## Configuração do Framework {#framework-setup}

Seu `tsconfig.json` precisa do seguinte:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types"]
    }
}
```

Evite importar `webdriverio` ou `@wdio/sync` explicitamente.
Os tipos `WebdriverIO` e `WebDriver` ficam acessíveis de qualquer lugar depois de adicionados a `types` no `tsconfig.json`. Se você usa serviços adicionais do WebdriverIO, plugins ou o pacote de automação `devtools`, adicione-os também à lista `types`, pois muitos fornecem tipagens adicionais.

## Tipos do Framework {#framework-types}

Dependendo do framework que você usa, precisará adicionar os tipos desse framework à propriedade types do seu `tsconfig.json`, além de instalar suas definições de tipos. Isso é especialmente importante se você quiser ter suporte de tipos para a biblioteca de asserções integrada [`expect-webdriverio`](https://www.npmjs.com/package/expect-webdriverio).

Por exemplo, se você decidir usar o framework Mocha, precisará instalar `@types/mocha` e adicioná-lo assim para ter todos os tipos disponíveis globalmente:

<Tabs
  defaultValue="mocha"
  values={[
    {label: 'Mocha', value: 'mocha'},
    {label: 'Jasmine', value: 'jasmine'},
    {label: 'Cucumber', value: 'cucumber'},
    {label: 'Vitest', value: 'vitest'},
  ]
}>
<TabItem value="mocha">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/mocha-framework"]
    }
}
```

</TabItem>
<TabItem value="jasmine">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "jasmine", "@wdio/globals/types", "@wdio/jasmine-framework"]
    }
}
```

`jasmine` carrega `@types/jasmine`, que fornece `jasmine`, `spyOn` e `expectAsync`. Com `@wdio/jasmine-framework`, o `expect` global retorna `void` para matchers síncronos do Jasmine e uma `Promise` para matchers do WebdriverIO e matchers assíncronos do Jasmine. `expectAsync` também possui os matchers do WebdriverIO. A exportação `expect` de `expect-webdriverio` mantém seus matchers do Jest.

</TabItem>
<TabItem value="cucumber">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/cucumber-framework"]
    }
}
```

</TabItem>
<TabItem value="vitest">

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": ["node", "@wdio/globals/types", "@wdio/vitest-framework"]
    }
}
```

</TabItem>
</Tabs>

## Serviços {#services}

Se você usa serviços que adicionam comandos ao escopo do navegador, também precisa incluí-los no seu `tsconfig.json`. Por exemplo, se você usa o `@wdio/lighthouse-service`, certifique-se de adicioná-lo também a `types`, por exemplo:

```json title="tsconfig.json"
{
    "compilerOptions": {
        "types": [
            "node",
            "@wdio/globals/types",
            "@wdio/mocha-framework",
            "@wdio/lighthouse-service"
        ]
    }
}
```

Adicionar serviços e reporters à sua configuração do TypeScript também reforça a segurança de tipos do seu arquivo de configuração do WebdriverIO.

## Definições de Tipos {#type-definitions}

Ao executar comandos do WebdriverIO, todas as propriedades geralmente são tipadas, de modo que você não precisa lidar com a importação de tipos adicionais. No entanto, há casos em que você deseja definir variáveis antecipadamente. Para garantir que elas tenham segurança de tipos, você pode usar todos os tipos definidos no pacote [`@wdio/types`](https://www.npmjs.com/package/@wdio/types). Por exemplo, se você quiser definir a opção remota para o `webdriverio`, pode fazer:

```ts
import type { Options } from '@wdio/types'

// Aqui está um exemplo em que você pode querer importar os tipos diretamente
const remoteConfig: Options.WebdriverIO = {
    hostname: 'http://localhost',
    port: '4444' // Error: Type 'string' is not assignable to type 'number'.ts(2322)
    capabilities: {
        browserName: 'chrome'
    }
}

// Para outros casos, você pode usar o namespace `WebdriverIO`
export const config: WebdriverIO.Config = {
  ...remoteConfig
  // Outras opções de configuração
}
```

## Dicas e Sugestões {#tips-and-hints}

### Compilar e Verificar com Lint {#compile--lint}

Para estar totalmente seguro, você pode considerar seguir as boas práticas: compile seu código com o compilador TypeScript (execute `tsc` ou `npx tsc`) e tenha o [eslint](https://www.npmjs.com/package/@typescript-eslint/eslint-plugin) sendo executado em um [hook de pre-commit](https://github.com/typicode/husky).