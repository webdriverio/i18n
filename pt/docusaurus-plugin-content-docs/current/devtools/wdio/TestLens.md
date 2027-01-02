---
id: testlens
title: TestLens
description: "Vá diretamente de um teste ou comando na interface do DevTools para a linha correspondente no código-fonte, na aba Source ou no VS Code, com o TestLens."
---

O TestLens oferece navegação inteligente de código entre a interface do DevTools e os arquivos-fonte dos seus testes. Clique em qualquer teste ou comando na interface para abrir o código-fonte na linha exata, na aba **Source** do painel, e a partir dali abrir o arquivo no VS Code.

**Como funciona:**
- **Hierarquia visual de testes** - Veja a estrutura dos seus testes (suítes, testes, cenários) em uma visualização em árvore
- **Mapeamento de código-fonte** - Cada teste aponta para sua localização exata nos seus arquivos-fonte
- **Navegação com um clique** - Clique em qualquer teste ou comando para exibir a linha correspondente do código-fonte na aba **Source**
- **Link para o editor** - O link **Open in editor** da aba Source abre o arquivo nessa linha no VS Code (`vscode://file/...`)

Essa conexão integrada entre a interface e o código acelera a depuração, eliminando a busca manual no código ao investigar falhas nos testes.

## Demonstração {#demo}

### 🔍︎ TestLens {#︎-testlens}
![TestLens Demo](/img/devtools/testlens.gif)