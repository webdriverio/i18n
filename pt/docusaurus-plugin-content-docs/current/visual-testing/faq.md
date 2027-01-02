---
id: faq
title: Perguntas Frequentes
description: "Encontre respostas para perguntas comuns sobre testes visuais, como atualizar baselines, corrigir erros de instalação do canvas e atualizar para a v10."
---

### Preciso usar os métodos `save(Screen/Element/FullPageScreen)` quando quero executar `check(Screen/Element/FullPageScreen)`? {#do-i-need-to-use-a-savescreenelementfullpagescreen-methods-when-i-want-to-run-checkscreenelementfullpagescreen}

Não, você não precisa fazer isso. O `check(Screen/Element/FullPageScreen)` fará isso automaticamente para você.

### Meus testes visuais falham com uma diferença, como posso atualizar minha baseline? {#my-visual-tests-fail-with-a-difference-how-can-i-update-my-baseline}

Você pode atualizar as imagens de baseline pela linha de comando adicionando o argumento `--update-visual-baseline`. Isso irá

-   copiar automaticamente a captura de tela real obtida e colocá-la na pasta de baseline
-   se houver diferenças, permitirá que o teste passe porque a baseline foi atualizada

**Uso:**

```sh
npm run test.local.desktop  --update-visual-baseline
```

Ao executar os logs no modo info/debug, você verá os seguintes logs adicionados

```logs
[0-0] ..............
[0-0] #####################################################################################
[0-0]  INFO:
[0-0]  Updated the actual image to
[0-0]  /Users/wswebcreation/Git/wdio/visual-testing/localBaseline/chromel/demo-chrome-1366x768.png
[0-0] #####################################################################################
[0-0] ..........
```

### Width and height cannot be negative {#width-and-height-cannot-be-negative}

Pode acontecer de o erro `Width and height cannot be negative` ser lançado. Em 9 de cada 10 vezes, isso está relacionado à criação de uma imagem de um elemento que não está visível na tela. Certifique-se sempre de que o elemento esteja visível na tela antes de tentar criar uma imagem dele.

### A instalação do Canvas no Windows falhou com logs do Node-Gyp {#installation-of-canvas-on-windows-failed-with-node-gyp-logs}

Se você encontrar problemas com a instalação do Canvas no Windows devido a erros do Node-Gyp, observe que isso se aplica apenas à Versão 4 e anteriores. Para evitar esses problemas, considere atualizar para a Versão 5 ou superior, que não possui essas dependências. As Versões 5 a 9 usavam o [Jimp](https://github.com/jimp-dev/jimp) para processamento de imagens; a Versão 10 em diante usa o [fast-png](https://github.com/image-js/fast-png) e o [Pixelmatch](https://github.com/mapbox/pixelmatch), sem dependências nativas.

Se ainda precisar resolver os problemas com a Versão 4, verifique:

-   a seção Node Canvas no guia [Primeiros Passos](/docs/visual-testing#system-requirements)
-   [este post](https://spin.atomicobject.com/2019/03/27/node-gyp-windows/) sobre como corrigir problemas do Node-Gyp no Windows. (Agradecimentos a [IgorSasovets](https://github.com/IgorSasovets))

### Atualizei para a v11, por que uma porcentagem de divergência mudou? {#i-upgraded-to-v11-why-did-a-mismatch-percentage-change}

Na v11, o mecanismo de comparação é o pixelmatch 8, que mede as diferenças de cor no espaço de cores OKLab com a distância HyAB em vez de YIQ. A escala do limite (`0` a `1`) e as predefinições `ignore*` não mudaram, mas o número de pixels diferentes pode mudar um pouco para as mesmas imagens (cerca de −3 % a +3 % em capturas de tela reais). Se uma verificação depender de uma porcentagem de divergência exata ou de uma tolerância apertada, verifique-a novamente e atualize a baseline com `--update-visual-baseline` somente quando o novo resultado estiver correto. Algumas correções também podem alterar uma baseline uma única vez, por exemplo, capturas de tela de elementos no iOS maiores que a viewport, que não têm mais uma área preta. Consulte o [guia de migração para a v11](https://github.com/webdriverio/visual-testing/blob/main/docs/v11-migration.md).

### Atualizei para a v10, por que meus testes visuais estão falhando? {#i-upgraded-to-v10-why-are-my-visual-tests-failing}

O mecanismo de comparação mudou do ResembleJS para o [Pixelmatch](https://github.com/mapbox/pixelmatch) na v10. O Pixelmatch usa um modelo de cores perceptual (YIQ) em vez de RGB bruto, portanto as porcentagens de divergência diferem das da v9. Seus testes não quebraram; as baselines só precisam ser regeneradas uma vez. Execute seus testes com `--update-visual-baseline` para aceitar os novos valores, ou exclua sua pasta de baseline e deixe que o `autoSaveBaseline` a recrie.