---
id: transport
title: Transport
description: "Betreibe den WebdriverIO MCP-Server über den standardmäßigen stdio-Transport oder über Streamable HTTP und wähle den passenden Modus für deinen Client."
---

Der WebdriverIO MCP-Server unterstützt zwei Transportmodi: **stdio** (Standard) und **HTTP**.

## stdio (Standard) {#stdio-default}

stdio ist der Standard-MCP-Transport. Der KI-Client startet den Server als Kindprozess und kommuniziert über stdin/stdout.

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

Verwende stdio für lokale Setups mit Claude Desktop, Claude Code, Cursor und ähnlichen Clients, die den Lebenszyklus des Servers selbst verwalten.

## HTTP (Streamable HTTP) {#http-streamable-http}

Im HTTP-Modus läuft der Server als eigenständiger Prozess, der auf einem Port lauscht. Clients verbinden sich über HTTP mit ihm, anstatt ihn als Unterprozess zu starten. Verwende diesen Modus, wenn:

- Dein Client kein unterprozessbasiertes MCP unterstützt (z. B. die Web-UI von llama.cpp)
- Du eine Serverinstanz mit mehreren Clients teilen möchtest
- Du im Codex Secure Mode arbeitest, in dem die Ausführung von Unterprozessen eingeschränkt ist
- Du den Server über mehrere Client-Sitzungen hinweg laufen lassen möchtest

### Start im HTTP-Modus {#starting-in-http-mode}

```bash
npx @wdio/mcp --http --port 3000
```

Der Server stellt einen einzigen Endpunkt bereit: `http://localhost:<port>/mcp`

### Alle Optionen {#full-options}

```bash
npx @wdio/mcp --http \
  --port 3000 \
  --allowedHosts "localhost,127.0.0.1,::1" \
  --allowedOrigins "http://localhost:5173,https://myapp.example.com"
```

| Flag               | Standard                        | Beschreibung                                                                                  |
| ------------------ | ------------------------------- | --------------------------------------------------------------------------------------------- |
| `--http`           | —                               | Aktiviert den HTTP-Transportmodus                                                             |
| `--port`           | `3000`                          | Port, auf dem gelauscht wird                                                                  |
| `--allowedHosts`   | `localhost,127.0.0.1,::1`       | Kommagetrennte erlaubte Werte für den `Host`-Header (Schutz vor DNS-Rebinding)                |
| `--allowedOrigins` | _(keine — Browser blockiert)_   | Kommagetrennte erlaubte `Origin`-Werte für CORS. Verwende `*`, um alle Origins zu erlauben.   |

### Sicherheit {#security}

**`--allowedHosts`** — Schützt vor DNS-Rebinding-Angriffen. Es werden nur Anfragen akzeptiert, deren `Host`-Header mit einem Eintrag dieser Liste übereinstimmt. Der Standardwert (`localhost,127.0.0.1,::1`) ist für die lokale Nutzung sicher. Wenn du den Server auf einer öffentlichen Schnittstelle bereitstellst, füge hier deinen Hostnamen hinzu.

**`--allowedOrigins`** — Legt fest, welche Browser-Origins Cross-Origin-Anfragen (CORS) stellen dürfen. Standardmäßig sind keine Browser-Origins erlaubt. Dadurch wird der Zugriff von beliebigen Websites blockiert, während Nicht-Browser-Clients (CLI-Tools, API-Clients) weiterhin zugreifen können. Setze den Wert auf `*`, um alle Origins zu erlauben, oder liste bestimmte Origins auf.

Anfragen von Nicht-Browser-Clients (ohne `Origin`-Header) unterliegen nicht der CORS-Prüfung; für sie gilt nur `--allowedHosts`.

### Anfragegröße {#request-size}

HTTP-Anfragen mit einem Body von mehr als 1 MiB (1.048.576 Bytes) werden mit `413 Payload too large` abgelehnt, bevor sie den MCP-Handler erreichen.

## Anwendungsfälle {#use-cases}

### llama.cpp Web-UI {#llamacpp-web-ui}

Die Web-UI von llama.cpp läuft im Browser und sendet bei jeder Anfrage einen `Origin`-Header. Starte den Server mit einem `--allowedOrigins`-Wert, der dem Origin der UI entspricht:

```bash
# llama.cpp web UI runs at http://localhost:8080
npx @wdio/mcp --http --port 3000 --allowedOrigins "http://localhost:8080"

# Or allow all local origins
npx @wdio/mcp --http --port 3000 --allowedOrigins "*"
```

Füge in den Einstellungen von llama.cpp einen MCP-Server hinzu, der auf `http://localhost:3000/mcp` zeigt.

---

### Codex Secure Mode {#codex-secure-mode}

OpenAI Codex läuft in einer Sandbox-Umgebung ohne Unterstützung für Unterprozesse. Verwende den HTTP-Transport, damit Codex den MCP-Server erreichen kann, der auf deinem Host-Rechner läuft:

```bash
# Start on your host
npx @wdio/mcp --http --port 3000
```

Setze in deiner Codex-MCP-Konfiguration die Server-URL auf `http://localhost:3000/mcp` (oder auf die IP deines Hosts, falls Codex in einer VM läuft).

---

### Architektur pro Anfrage {#per-request-architecture}

Jede HTTP-Anfrage erzeugt eine neue MCP-Serverinstanz. Das bedeutet:

- Clients können sich nach einem Verbindungsabbruch ohne Fehler erneut verbinden.
- Mehrere Clients können sich gleichzeitig verbinden (jeder erhält eine unabhängige MCP-Sitzung).
- Der Sitzungszustand (der aktive Browser bzw. die aktive App) wird über globalen Zustand geteilt, nicht über den Transportzustand.

Es gibt keinen Mutex; Anfragen werden nebenläufig verarbeitet. Die Zustandsbehaftung des MCP-Protokolls (initialize → Tool-Aufrufe) wird pro Anfrage behandelt.