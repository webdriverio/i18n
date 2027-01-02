---
id: metadata
title: Metadata
description: "Granska funktioner, miljö och tidsåtgång för varje webbläsarsession på fliken Metadata i DevTools för att diagnostisera miljöspecifika fel."
---

Granska hela kontexten för varje webbläsarsession som ditt test öppnar. Fliken Metadata visar de capabilities, den miljö och den tidsåtgång som ligger bakom varje körning, så att du kan bekräfta exakt vad som testades utan att behöva gräva i loggar.

**Vad som registreras:**
- **Sessionens capabilities** - Webbläsarens namn och version, plattform och de förhandlade WebDriver-capabilities
- **Sessionsdetaljer** - Sessions-ID, bas-URL och viewport-storlek
- **Körningstider** - Testets varaktighet, status samt tidsstämplar för start och slut
- **Vy per session** - Varje webbläsarsession (inklusive sessioner som skapats av `browser.reloadSession()`) bevaras separat och kan väljas från en rullgardinsmeny

Detta är ovärderligt för att diagnostisera miljöspecifika fel, verifiera att rätt capabilities tillämpades och förstå hur tester med flera sessioner betedde sig.

## Demo {#demo}

### 📋 Metadata {#-metadata}
![Metadata Demo](/img/devtools/metadata.gif)