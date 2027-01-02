---
id: githubactions
title: Github Actions
description: "உங்கள் repository-இல் ஒரு workflow கோப்பைச் சேர்ப்பதன் மூலம் உங்கள் WebdriverIO சோதனைகளை GitHub Actions-இல் இயக்குங்கள்."
---

உங்கள் repository Github-இல் host செய்யப்பட்டிருந்தால், Github-இன் உள்கட்டமைப்பில் உங்கள் சோதனைகளை இயக்க [Github Actions](https://docs.github.com/en/actions)-ஐப் பயன்படுத்தலாம். சோதனைகளை இயக்கக்கூடிய சந்தர்ப்பங்கள்:

1. ஒவ்வொரு முறையும் நீங்கள் மாற்றங்களை push செய்யும்போது
2. ஒவ்வொரு pull request உருவாக்கத்தின் போதும்
3. திட்டமிடப்பட்ட நேரத்தில்
4. கைமுறை trigger மூலம்

உங்கள் repository-இன் root-இல், ஒரு `.github/workflows` கோப்பகத்தை உருவாக்கவும். ஒரு Yaml கோப்பைச் சேர்க்கவும், எடுத்துக்காட்டாக `.github/workflows/ci.yaml`. அதில் உங்கள் சோதனைகளை எவ்வாறு இயக்குவது என்பதை நீங்கள் கட்டமைப்பீர்கள்.

மேற்கோள் செயல்படுத்தலுக்கு [jasmine-boilerplate](https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml)-ஐயும், [மாதிரி சோதனை ஓட்டங்களையும்](https://github.com/webdriverio/jasmine-boilerplate/actions?query=workflow%3ACI) பார்க்கவும்.

```yaml reference
https://github.com/webdriverio/jasmine-boilerplate/blob/master/.github/workflows/ci.yaml
```

workflow கோப்புகளை உருவாக்குவது பற்றிய கூடுதல் தகவல்களுக்கு [Github Docs](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/manually-running-a-workflow?tool=cli)-ஐப் பார்க்கவும்.

## Windows runners-இல் Firefox {#firefox-on-windows-runners}

இயல்பாக, Geckodriver ஒவ்வொரு தற்காலிக Firefox profile-ஐயும் `C:` system disk-இல் உள்ள `%TEMP%`-இல் உருவாக்குகிறது. GitHub-hosted Windows runner-இல், ஒரே நேரத்தில் தொடங்கும் பல Firefox sessions `C:`-இன் disk queue-ஐ நிரப்புகின்றன. அதன் பிறகு இயங்கிக்கொண்டிருக்கும் Firefox sessions 5 முதல் 20 வினாடிகள் வரை பதிலளிப்பதை நிறுத்துகின்றன, மேலும் சோதனைகள் time out ஆகின்றன.

GitHub Actions-இல் (`RUNNER_TEMP` அமைக்கப்பட்டிருக்கும்போது) Windows-இல் WebdriverIO Geckodriver-ஐத் தொடங்கும்போது, அது Firefox profiles-ஐ `RUNNER_TEMP`-இல் உருவாக்குகிறது, இது GitHub-hosted runners-இல் `D:`-இல் உள்ளது. session முடிவடையும்போது Geckodriver ஒவ்வொரு profile-ஐயும் இன்னும் நீக்குகிறது. நீங்கள் அமைக்கும் `profileRoot` எப்போதும் முன்னுரிமை பெறும். profiles-ஐ `%TEMP%`-இல் வைத்திருக்க:

```ts title="wdio.conf.ts"
import os from 'node:os'

export const config: WebdriverIO.Config = {
    // ...
    capabilities: [{
        browserName: 'firefox',
        'wdio:geckodriverOptions': { profileRoot: os.tmpdir() }
    }]
}
```

`windows-latest`-இல் (Windows Server 2025, 2 cores, 4 logical processors) அளவிடப்பட்டது, ஒரே நேரத்தில் அதிகபட்சம் 4 Chrome மற்றும் Firefox sessions உடன், ஒவ்வொன்றும் 10 jobs:

| Profiles இருக்கும் இடம் | 5 வினாடிகள் அல்லது அதற்கு மேற்பட்ட Firefox stalls | Session தொடக்கம் (`POST /session`), median / max |
|---|---|---|
| `C:`-இல் `%TEMP%` | 14, 10 jobs-இல் 7-இல் | 7.3 s / 36.0 s |
| `D:`-இல் `RUNNER_TEMP` | 0 | 2.3 s / 13.0 s |

பிற CI அமைப்புகள் `RUNNER_TEMP`-ஐ அமைப்பதில்லை, எனவே profiles `%TEMP%`-இலேயே இருக்கும். அங்கும் இதே stalls-ஐ நீங்கள் கண்டால், system disk அல்லாத ஒரு disk-இல் உள்ள ஒரு கோப்புறைக்கு `profileRoot`-ஐ அமைக்கவும்:

| CI அமைப்பு | WebdriverIO-இல் இயல்புநிலை | CI-இன் தற்காலிக கோப்புறை |
|---|---|---|
| GitHub Actions, GitHub-hosted | `RUNNER_TEMP`-இல் profiles (`D:`) | `RUNNER_TEMP` |
| GitHub Actions, self-hosted | `RUNNER_TEMP`-இல் profiles (அது system disk-இல் இல்லை என்பதைச் சரிபார்க்கவும்) | `RUNNER_TEMP` |
| Azure Pipelines | `%TEMP%` (அளவிடப்படவில்லை) | `AGENT_TEMPDIRECTORY` |
| Jenkins | `%TEMP%` | `WORKSPACE_TMP` |
| பிற CI அமைப்புகள் | `%TEMP%` | — |