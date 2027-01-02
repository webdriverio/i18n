---
id: ai-agents
title: கோடிங் ஏஜென்ட்களுக்கான WebdriverIO
description: இயந்திரம் படிக்கக்கூடிய ஆவணங்கள், WebdriverIO MCP சர்வர் மற்றும் DevTools traces-ஐப் பயன்படுத்தி WebdriverIO டெஸ்ட்களை எழுத, இயக்க மற்றும் debug செய்ய Cursor, Claude Code, Copilot அல்லது வேறு எந்த கோடிங் ஏஜென்ட்டையும் அமைக்கவும்.
---

இன்று பெரும்பாலான WebdriverIO டெஸ்ட்கள் ஒரு கோடிங் ஏஜென்ட்டுடன் சேர்ந்தே எழுதப்படுகின்றன. ஒரு ஏஜென்ட் இதைச் சிறப்பாகச் செய்யத் தேவையான மூன்று விஷயங்களை அதற்கு எவ்வாறு வழங்குவது என்பதை இந்தப் பக்கம் காட்டுகிறது: **தற்போதைய ஆவணங்கள்** (ஊகிப்பதற்குப் பதிலாக அது v10 code-ஐ எழுதும்படி), **டெஸ்ட் செய்யப்படும் app-ஐ இயக்க ஒரு வழி** (அது UI-ஐ ஆராய்ந்து selectors-ஐ சரிபார்க்கும்படி), மற்றும் **debug செய்யக்கூடிய டெஸ்ட் இயக்கங்கள்** (தோல்வியடையும் டெஸ்ட்களை அது தானாகவே சரிசெய்யும்படி).

## 1. உங்கள் ஏஜென்ட்டுக்கு ஆவணங்களை வழங்குங்கள் {#1-give-your-agent-the-documentation}

இந்தத் தளத்தின் ஒவ்வொரு பக்கமும் navigation, scripts அல்லது styling இல்லாத சுத்தமான Markdown ஆகக் கிடைக்கிறது:

| வளம் | URL | இதற்குப் பயன்படுத்துங்கள் |
| --- | --- | --- |
| ஆவண அட்டவணை | [`https://webdriver.io/llms.txt`](https://webdriver.io/llms.txt) | ஒரு வரி சுருக்கங்களுடன் அனைத்துப் பக்கங்களின் தேர்ந்தெடுக்கப்பட்ட வரைபடம். இங்கிருந்து தொடங்குங்கள். |
| முழு ஆவணங்கள் | [`https://webdriver.io/llms-full.txt`](https://webdriver.io/llms-full.txt) | பெரிய context windows கொண்ட ஏஜென்ட்களுக்காக, முழு ஆவணங்களும் ஒரே கோப்பில். |
| ஏதேனும் ஒரு தனிப் பக்கம் | URL-உடன் `.md` சேர்க்கவும், எ.கா. [`/docs/api/browser/url.md`](https://webdriver.io/docs/api/browser/url.md) | ஏஜென்ட்டுக்குத் தேவையான பக்கத்தை மட்டும் துல்லியமாக ஏற்றுவதற்கு. |
| Content negotiation | ஏதேனும் ஒரு `/docs/*` URL-ஐ `Accept: text/markdown` உடன் கோருங்கள் | URLs-ஐ அப்படியே fetch செய்யும் ஏஜென்ட்கள் மற்றும் கருவிகளுக்கு. |

ஒவ்வொரு ஆவணப் பக்கத்திலும் ஒரு **Copy page** மெனு உள்ளது; அதில் பக்கத்தை Markdown ஆக நகலெடுக்க அல்லது அதை நேரடியாக ChatGPT, Claude அல்லது Cursor-இல் திறப்பதற்கான விருப்பங்கள் உள்ளன.

### Docs MCP சர்வர் {#docs-mcp-server}

ஆவணங்கள் `https://webdriver.io/mcp` என்ற முகவரியில் ஒரு remote MCP சர்வராகவும் கிடைக்கின்றன. இது ஒரு ஏஜென்ட்டுக்கு மூன்று கருவிகளை வழங்குகிறது: சரியான பக்கத்தைக் கண்டறிய `search_docs`, அதை Markdown ஆகப் படிக்க `get_page`, மற்றும் ஒரு முழுப் பகுதியையும் ஒரே நேரத்தில் ஏற்ற `list_sections`. கீழே விவரிக்கப்பட்டுள்ள WebdriverIO MCP சர்வருக்கு அருகில் இதைச் சேர்க்கவும்:

```json title=".mcp.json"
{
    "mcpServers": {
        "webdriverio-docs": {
            "url": "https://webdriver.io/mcp"
        }
    }
}
```

Claude Code-க்கு, `claude mcp add --transport http webdriverio-docs https://webdriver.io/mcp` என்பதை இயக்கவும்.

## உங்கள் ஏஜென்ட் `wdio session`-ஐப் பயன்படுத்தட்டும் {#let-your-agent-use-wdio-session}

[`wdio session`](/docs/session) ஆனது shell கட்டளைகளுக்கு இடையே ஒரு WebdriverIO session-ஐ உயிர்ப்புடன் வைத்திருக்கிறது. ஒரு ஏஜென்ட் ஒரு browser, phone அல்லது desktop app-ஐத் திறக்கலாம், திரையில் உள்ளதை snapshot எடுக்கலாம், refs மீது செயல்படலாம், மேலும் வேலை செய்த படிகளை ஒரு டெஸ்ட்டாக export செய்யலாம். ஒரு கோடிங் ஏஜென்ட்டிலிருந்து app-ஐ இயக்குவதற்கான இயல்புநிலை வழி இதுவே. ஏஜென்ட் shell-க்குப் பதிலாக கருவிகளை அழைக்க வேண்டியிருக்கும்போது, அடுத்த பகுதியில் உள்ள [MCP சர்வர்](/docs/mcp) மாற்று வழியாகும்.

ப்ராஜெக்ட்டில் skill-ஐ நிறுவவும்:

```sh
npx wdio session skill --install .
```

இது `.agents/skills/wdio-session/SKILL.md` கோப்பை எழுதுகிறது. நீங்கள் கோடிங் ஏஜென்ட் ஆதரவை ஏற்றுக்கொள்ளும்போது `npm init wdio` அதே கோப்பை எழுதுகிறது, மேலும் கீழே உள்ள ப்ராஜெக்ட் விதிகளையும் சேர்க்கிறது.

ஒரு ஏஜென்ட் ப்ராஜெக்ட்டைத் தானாகவே உருவாக்க முடியும். Wizard ஒவ்வொரு கேள்விக்கும் ஒரு flag-ஐ ஏற்கிறது, மீதமுள்ளவற்றுக்கு `--yes` இயல்புநிலை மதிப்புகளை நிரப்புகிறது, எனவே அது ஒருபோதும் உள்ளீட்டுக்காகக் காத்திருக்காது:

```sh
npm init wdio@latest . -- --yes --typescript --framework mocha --browsers chrome --reporters spec
```

`npm init wdio@latest -- --help` ஒவ்வொரு flag-ஐயும் அதன் மதிப்புகளையும் பட்டியலிடுகிறது. [Flags மூலம் wizard-க்கு பதிலளிக்கவும்](/docs/gettingstarted#answer-the-wizard-with-flags) என்பதைப் பார்க்கவும். [WebdriverIO Session](/docs/session) பகுதி targets, snapshots, `exec`, export மற்றும் debugging ஆகியவற்றை உள்ளடக்குகிறது. கட்டளைக் குறிப்பு: [wdio session கட்டளைகள்](/docs/session-commands).

### உங்கள் ஏஜென்ட்டில் ஆவணங்களைச் சேர்க்கவும் {#add-the-docs-to-your-agent}

ஒவ்வொரு chat-இலும் ஆவணங்கள் கிடைக்கும்படி செய்ய, அட்டவணையை உங்கள் ஏஜென்ட்டில் சேர்க்கவும்:

- **Cursor**: Cursor அமைப்புகளில் (_Indexing & Docs_) `https://webdriver.io/llms.txt`-ஐ ஒரு custom doc ஆகச் சேர்க்கவும், பின்னர் chat-இல் `@` மற்றும் நீங்கள் அதற்குக் கொடுத்த பெயரைக் கொண்டு அதைக் குறிப்பிடவும்.
- **Claude Code / Codex / பிற CLI ஏஜென்ட்கள்**: உங்கள் ப்ராஜெக்ட்டின் `AGENTS.md` அல்லது `CLAUDE.md`-இல் இணைப்பைச் சேர்க்கவும் (கீழே உள்ள [ப்ராஜெக்ட் விதிகள்](#3-add-project-rules) என்பதைப் பார்க்கவும்). ஏஜென்ட்கள் தங்களுக்குத் தேவையான பக்கங்களைத் தேவைக்கேற்ப fetch செய்கின்றன.

## 2. உங்கள் ஏஜென்ட் browser அல்லது app-ஐ இயக்கட்டும் {#2-let-your-agent-drive-the-browser-or-app}

[WebdriverIO MCP சர்வர்](/docs/mcp) (`@wdio/mcp`) ஒரு ஏஜென்ட்டை browsers (Chrome, Firefox, Edge, Safari), native மற்றும் hybrid mobile apps (Appium வழியாக) மற்றும் cloud devices ஆகியவற்றைத் திறக்கவும், accessibility tree-ஐ ஆய்வு செய்யவும், click செய்யவும், type செய்யவும், screenshots எடுக்கவும் அனுமதிக்கிறது. ஒரு டெஸ்ட்டை எழுதுவதற்கு முன் ஒரு பக்கத்தை ஆராயவும், வலுவான selectors-ஐக் கண்டறியவும், ஒரு தோல்வியைப் படிப்படியாக மீண்டும் உருவாக்கவும் ஏஜென்ட்கள் இதைப் பயன்படுத்துகின்றன.

உங்கள் MCP client configuration-இல் இதைச் சேர்க்கவும் (உதாரணமாக உங்கள் ப்ராஜெக்ட்டில் உள்ள `.mcp.json` அல்லது `.cursor/mcp.json`):

```json title=".mcp.json"
{
    "mcpServers": {
        "wdio-mcp": {
            "command": "npx",
            "args": ["-y", "@wdio/mcp"]
        }
    }
}
```

Claude Code-க்கு, command line-இலிருந்து இதைப் பதிவு செய்யவும்:

```sh
claude mcp add --transport stdio wdio-mcp -- npx -y @wdio/mcp
```

Session விருப்பங்களுக்கு [MCP configuration](/docs/mcp/configuration)-ஐயும், BrowserStack, Sauce Labs, TestMu AI அல்லது TestingBot-இல் இயக்க [Cloud Providers](/docs/mcp/cloud-providers)-ஐயும் பார்க்கவும்.

## 3. ப்ராஜெக்ட் விதிகளைச் சேர்க்கவும் {#3-add-project-rules}

ஒரு ப்ராஜெக்ட்டின் மரபுகள் எழுதி வைக்கப்பட்டிருக்கும்போது ஏஜென்ட்கள் அவற்றை மிகவும் நம்பகத்தன்மையுடன் பின்பற்றுகின்றன. உங்கள் டெஸ்ட் ப்ராஜெக்ட்டின் `AGENTS.md` (அல்லது `CLAUDE.md`, `.cursor/rules`) கோப்பில் பின்வருவது போன்ற ஒரு பகுதியைச் சேர்த்து, paths மற்றும் கட்டளைகளைச் சரிசெய்யவும்:

````md title="AGENTS.md"
## End-to-end tests (WebdriverIO v10)

- Docs: https://webdriver.io/llms.txt - fetch the relevant page as Markdown (append `.md`) before using an API you are not sure about. Do not use APIs from WebdriverIO v8 or older.
- Config: `wdio.conf.ts`. Specs: `test/specs/**/*.e2e.ts`. Page objects: `test/pageobjects/`.
- Run all tests: `npx wdio run wdio.conf.ts`
- Run a single spec: `npx wdio run wdio.conf.ts --spec test/specs/login.e2e.ts`
- Tests are async: always `await` commands, e.g. `await $('button').click()`. Never use the removed sync mode.
- Prefer user-facing selectors: accessibility name or text (`$('aria/Submit')`, `$('button=Submit')`), then `data-testid`. Avoid XPath and generated CSS classes.
- Rely on auto-waiting and `expect-webdriverio` matchers (`await expect($('h1')).toHaveText('Welcome')`) instead of `browser.pause()`.
- To explore the app or verify a selector, use the `wdio-mcp` MCP server.
- To drive the app from the shell, follow `.agents/skills/wdio-session/SKILL.md` (`npx wdio session`).
- When a test fails, read the DevTools trace in `test-results/` (see `transcript.md`) before changing code.
````

மேலே உள்ள விதிகள் [Best Practices](/docs/bestpractices), [Selectors](/docs/selectors) மற்றும் [Auto-waiting](/docs/autowait) ஆகியவற்றில் உள்ள பரிந்துரைகளைப் பிரதிபலிக்கின்றன.

## 4. தோல்வியடையும் டெஸ்ட்களை ஏஜென்ட் debug செய்யட்டும் {#4-let-the-agent-debug-failing-tests}

[WebdriverIO DevTools](/docs/devtools) service ஒவ்வொரு இயக்கத்தின் **trace**-ஐயும் பதிவு செய்ய முடியும்: இது ஒவ்வொரு செயலுக்குமான படிப்படியான Markdown transcript, screenshots, accessibility-tree snapshots மற்றும் network logs ஆகியவற்றைக் கொண்ட ஒரு portable artifact ஆகும். ஒரு browser window தேவையில்லாமலேயே, டெஸ்ட்டைப் பார்ப்பதன் மூலம் ஒரு மனிதர் பெறும் அதே தகவலை இது ஏஜென்ட்டுக்கு வழங்குகிறது.

Service-ஐ நிறுவி trace mode-ஐ இயக்கவும்:

```sh
npm install @wdio/devtools-service --save-dev
```

```ts title="wdio.conf.ts"
export const config: WebdriverIO.Config = {
    // ...
    services: [
        ['devtools', {
            mode: 'trace',
            // ஒரு டெஸ்ட்டுக்கு ஒரு trace இருப்பதால், ஒரு தனித் தோல்வியை ஏஜென்ட்டிடம் ஒப்படைப்பது எளிதாகிறது
            traceGranularity: 'test',
            // zip-க்குப் பதிலாக சாதாரண கோப்புகள், எனவே ஏஜென்ட்கள் அவற்றை நேரடியாகப் படிக்க முடியும்
            traceFormat: 'ndjson-directory'
        }]
    ]
}
```

ஒரு இயக்கத்திற்குப் பிறகு, traces `test-results/`-இல் எழுதப்படுகின்றன. தோல்வியடைந்த டெஸ்ட்டின் folder-ஐ உங்கள் ஏஜென்ட்டுக்குச் சுட்டிக்காட்டி, முதலில் `transcript.md`-ஐப் படிக்கச் சொல்லுங்கள். granularity மற்றும் retention உட்பட அனைத்து விருப்பங்களுக்கும் [Trace Mode](/docs/devtools/wdio/trace-mode)-ஐப் பார்க்கவும்.

## பரிந்துரைக்கப்பட்ட பணிமுறை {#recommended-workflow}

1. டெஸ்ட் செய்யப்படும் feature-ஐ MCP சர்வர் மூலம் ஆராய்ந்து selectors-ஐ முன்மொழியுமாறு ஏஜென்ட்டிடம் கேளுங்கள்.
2. தேவைக்கேற்ப WebdriverIO ஆவணப் பக்கங்களை fetch செய்து, உங்கள் ப்ராஜெக்ட் விதிகளைப் பின்பற்றி spec மற்றும் page object-ஐ அது எழுதட்டும்.
3. `--spec` மூலம் அந்த ஒற்றை spec-ஐ இயக்கி, அது தேர்ச்சி பெறும் வரை மீண்டும் மீண்டும் முயற்சிக்கச் செய்யுங்கள்.
4. CI-இல் ஒரு டெஸ்ட் தோல்வியடைந்தால், அந்த டெஸ்ட்டின் trace-ஐ ஏஜென்ட்டிடம் கொடுத்து, டெஸ்ட்டைச் சரிசெய்யவோ அல்லது bug-ஐப் புகாரளிக்கவோ அனுமதியுங்கள்.

## அடுத்த படிகள் {#next-steps}

- [Getting Started](/docs/gettingstarted) - `npm init wdio@latest` மூலம் ஒரு ப்ராஜெக்ட்டை உருவாக்கவும்
- [WebdriverIO MCP](/docs/mcp) - MCP சர்வர் வழங்கும் அனைத்துக் கருவிகளும்
- [DevTools](/docs/devtools) - live mode மற்றும் trace mode
- [Best Practices](/docs/bestpractices) - நல்ல WebdriverIO டெஸ்ட்கள் எப்படி இருக்கும்
- [v9-இலிருந்து v10-க்கு](/docs/v10-migration#migrate-with-a-coding-agent) - ஏற்கனவே உள்ள suite-க்கான migration skill