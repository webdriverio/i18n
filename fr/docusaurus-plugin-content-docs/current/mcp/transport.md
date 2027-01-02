---
id: transport
title: Transport
description: "Exécutez le serveur MCP WebdriverIO via le transport stdio par défaut ou via Streamable HTTP, et choisissez le mode adapté à votre client."
---

Le serveur MCP WebdriverIO prend en charge deux modes de transport : **stdio** (par défaut) et **HTTP**.

## stdio (par défaut) {#stdio-default}

stdio est le transport MCP standard. Le client IA lance le serveur en tant que processus enfant et communique via stdin/stdout.

```json
{
  "mcpServers": {
    "webdriverio": {
      "command": "npx",
      "args": ["-y", "@wdio/mcp"]
    }
  }
}
```

Utilisez stdio pour les configurations locales avec Claude Desktop, Claude Code, Cursor et les clients similaires qui gèrent eux-mêmes le cycle de vie du serveur.

## HTTP (Streamable HTTP) {#http-streamable-http}

Le mode HTTP exécute le serveur en tant que processus autonome qui écoute sur un port. Les clients s'y connectent via HTTP au lieu de le lancer en tant que sous-processus. Utilisez ce mode lorsque :

- Votre client ne prend pas en charge le MCP basé sur des sous-processus (par ex. l'interface web de llama.cpp)
- Vous souhaitez partager une seule instance du serveur entre plusieurs clients
- Vous utilisez Codex en mode sécurisé, où l'exécution de sous-processus est restreinte
- Vous souhaitez maintenir le serveur en fonctionnement entre plusieurs sessions client

### Démarrer en mode HTTP {#starting-in-http-mode}

```bash
npx @wdio/mcp --http --port 3000
```

Le serveur expose un seul endpoint : `http://localhost:<port>/mcp`

### Options complètes {#full-options}

```bash
npx @wdio/mcp --http \
  --port 3000 \
  --allowedHosts "localhost,127.0.0.1,::1" \
  --allowedOrigins "http://localhost:5173,https://myapp.example.com"
```

| Option             | Valeur par défaut                      | Description                                                                                          |
| ------------------ | -------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `--http`           | —                                      | Active le mode de transport HTTP                                                                     |
| `--port`           | `3000`                                 | Port d'écoute                                                                                        |
| `--allowedHosts`   | `localhost,127.0.0.1,::1`              | Valeurs autorisées de l'en-tête `Host`, séparées par des virgules (protection contre le DNS rebinding) |
| `--allowedOrigins` | _(aucune — navigateurs bloqués)_       | Valeurs `Origin` autorisées pour CORS, séparées par des virgules. Utilisez `*` pour autoriser toutes les origines. |

### Sécurité {#security}

**`--allowedHosts`** — Protège contre les attaques par DNS rebinding. Seules les requêtes dont l'en-tête `Host` correspond à cette liste sont acceptées. La valeur par défaut (`localhost,127.0.0.1,::1`) est sûre pour une utilisation locale. Si vous exposez le serveur sur une interface publique, ajoutez-y votre nom d'hôte.

**`--allowedOrigins`** — Contrôle quelles origines de navigateur peuvent effectuer des requêtes cross-origin (CORS). Par défaut, aucune origine de navigateur n'est autorisée. Cela bloque l'accès depuis des sites web arbitraires tout en autorisant les clients non navigateur (outils CLI, clients API). Définissez `*` pour autoriser toutes les origines, ou listez des origines spécifiques.

Les requêtes provenant de clients non navigateur (sans en-tête `Origin`) ne sont pas soumises à la vérification CORS ; seul `--allowedHosts` s'applique.

### Taille des requêtes {#request-size}

Les requêtes HTTP dont le corps dépasse 1 MiB (1 048 576 octets) sont rejetées avec `413 Payload too large` avant d'atteindre le gestionnaire MCP.

## Cas d'utilisation {#use-cases}

### Interface web de llama.cpp {#llamacpp-web-ui}

L'interface web de llama.cpp s'exécute dans le navigateur et envoie un en-tête `Origin` à chaque requête. Démarrez le serveur avec `--allowedOrigins` correspondant à l'origine de l'interface :

```bash
# llama.cpp web UI runs at http://localhost:8080
npx @wdio/mcp --http --port 3000 --allowedOrigins "http://localhost:8080"

# Or allow all local origins
npx @wdio/mcp --http --port 3000 --allowedOrigins "*"
```

Dans les paramètres de llama.cpp, ajoutez un serveur MCP pointant vers `http://localhost:3000/mcp`.

---

### Mode sécurisé de Codex {#codex-secure-mode}

OpenAI Codex s'exécute dans un environnement isolé (sandbox) sans prise en charge des sous-processus. Utilisez le transport HTTP pour que Codex puisse atteindre le serveur MCP exécuté sur votre machine hôte :

```bash
# Démarrer sur votre hôte
npx @wdio/mcp --http --port 3000
```

Dans votre configuration MCP de Codex, définissez l'URL du serveur sur `http://localhost:3000/mcp` (ou l'adresse IP de votre hôte si Codex s'exécute dans une VM).

---

### Architecture par requête {#per-request-architecture}

Chaque requête HTTP crée une nouvelle instance du serveur MCP. Cela signifie que :

- Les clients peuvent se reconnecter après une perte de connexion sans erreur.
- Plusieurs clients peuvent se connecter simultanément (chacun obtient une session MCP indépendante).
- L'état de session (le navigateur/l'application actif) est partagé via un état global, et non via l'état du transport.

Il n'y a pas de mutex ; les requêtes sont traitées de manière concurrente. Le caractère stateful du protocole MCP (initialize → appels d'outils) est géré par requête.