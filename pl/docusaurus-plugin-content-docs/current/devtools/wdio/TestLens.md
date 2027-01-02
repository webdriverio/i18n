---
id: testlens
title: TestLens
description: "Przejdź z testu lub komendy w interfejsie DevTools bezpośrednio do odpowiadającej im linii kodu źródłowego, w zakładce Source lub w VS Code, dzięki TestLens."
---

TestLens zapewnia inteligentną nawigację po kodzie pomiędzy interfejsem DevTools a plikami źródłowymi Twoich testów. Kliknij dowolny test lub komendę w interfejsie, aby otworzyć jej kod źródłowy dokładnie w odpowiedniej linii w zakładce **Source** panelu, a stamtąd otworzyć plik w VS Code.

**Jak to działa:**
- **Wizualna hierarchia testów** - Zobacz strukturę swoich testów (zestawy, testy, scenariusze) w widoku drzewa
- **Mapowanie źródeł** - Każdy test prowadzi do swojej dokładnej lokalizacji w plikach źródłowych
- **Nawigacja jednym kliknięciem** - Kliknij dowolny test lub komendę, aby wyświetlić odpowiadającą jej linię kodu w zakładce **Source**
- **Link do edytora** - Link **Open in editor** w zakładce Source otwiera plik w tej linii w VS Code (`vscode://file/...`)

To płynne połączenie między interfejsem a kodem przyspiesza debugowanie, eliminując konieczność ręcznego przeszukiwania kodu podczas analizowania nieudanych testów.

## Demo {#demo}

### 🔍︎ TestLens {#︎-testlens}
![TestLens Demo](/img/devtools/testlens.gif)