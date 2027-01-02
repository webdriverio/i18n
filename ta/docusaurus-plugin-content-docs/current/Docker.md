---
id: docker
title: Docker
description: "இயந்திரங்கள் முழுவதும் சீரான முடிவுகளைப் பெற, முன்பே நிறுவப்பட்ட உலாவியுடன் கூடிய Docker கண்டெய்னருக்குள் உங்கள் WebdriverIO சோதனைத் தொகுப்பை இயக்கவும்."
---

Docker என்பது ஒரு சக்திவாய்ந்த கண்டெய்னரைசேஷன் தொழில்நுட்பமாகும், இது உங்கள் சோதனைத் தொகுப்பை ஒவ்வொரு கணினியிலும் ஒரே மாதிரியாகச் செயல்படும் ஒரு கண்டெய்னருக்குள் அடைக்க உதவுகிறது. இது வெவ்வேறு உலாவி அல்லது தளப் பதிப்புகளால் ஏற்படும் நிலையற்ற தன்மையை (flakiness) தவிர்க்கலாம். உங்கள் சோதனைகளை ஒரு கண்டெய்னருக்குள் இயக்க, உங்கள் திட்ட அடைவில் ஒரு `Dockerfile` ஐ உருவாக்கவும், எ.கா.:

```Dockerfile
FROM selenium/standalone-chrome:134.0-20250323 # உங்கள் தேவைகளுக்கு ஏற்ப உலாவி மற்றும் பதிப்பை மாற்றவும்
WORKDIR /app
ADD . /app

RUN npm install

CMD npx wdio
```

உங்கள் `node_modules` ஐ உங்கள் Docker இமேஜில் சேர்க்காமல், இமேஜை உருவாக்கும்போது அவற்றை நிறுவுவதை உறுதிசெய்யவும். அதற்காக பின்வரும் உள்ளடக்கத்துடன் ஒரு `.dockerignore` கோப்பைச் சேர்க்கவும்:

```
node_modules
```

:::info
இங்கே Selenium மற்றும் Google Chrome முன்பே நிறுவப்பட்ட ஒரு Docker இமேஜைப் பயன்படுத்துகிறோம். வெவ்வேறு உலாவி அமைப்புகள் மற்றும் உலாவி பதிப்புகளுடன் பல்வேறு இமேஜ்கள் கிடைக்கின்றன. Selenium திட்டத்தால் பராமரிக்கப்படும் இமேஜ்களை [Docker Hub இல்](https://hub.docker.com/u/selenium) பார்க்கவும்.
:::

நமது Docker கண்டெய்னரில் Google Chrome ஐ headless பயன்முறையில் மட்டுமே இயக்க முடியும் என்பதால், அதை உறுதிசெய்ய நமது `wdio.conf.js` ஐ மாற்ற வேண்டும்:

```js title="wdio.conf.js"
export const config = {
    // ...
    capabilities: [{
        maxInstances: 1,
        browserName: 'chrome',
        'goog:chromeOptions': {
            args: [
                '--no-sandbox',
                '--disable-infobars',
                '--headless',
                '--disable-gpu',
                '--window-size=1440,735'
            ],
        }
    }],
    // ...
}
```

[ஆட்டோமேஷன் நெறிமுறைகள்](/docs/automationProtocols) இல் குறிப்பிட்டுள்ளபடி, WebDriver நெறிமுறை அல்லது WebDriver BiDi நெறிமுறையைப் பயன்படுத்தி WebdriverIO ஐ இயக்கலாம். உங்கள் இமேஜில் நிறுவப்பட்ட Chrome பதிப்பு, உங்கள் `package.json` இல் நீங்கள் வரையறுத்துள்ள [Chromedriver](https://www.npmjs.com/package/chromedriver) பதிப்புடன் பொருந்துவதை உறுதிசெய்யவும்.

Docker கண்டெய்னரை உருவாக்க நீங்கள் இயக்கலாம்:

```sh
docker build -t mytest -f Dockerfile .
```

பின்னர் சோதனைகளை இயக்க, செயல்படுத்தவும்:

```sh
docker run -it mytest
```

Docker இமேஜை எவ்வாறு கட்டமைப்பது என்பது பற்றிய கூடுதல் தகவலுக்கு, [Docker ஆவணங்களைப்](https://docs.docker.com/) பார்க்கவும்.

## WebdriverIO உலாவியைப் பதிவிறக்கும் இமேஜ்கள் {#images-where-webdriverio-downloads-the-browser}

இமேஜில் உலாவி இல்லாதபோது, WebdriverIO தானே Chrome, Chromium, Firefox மற்றும் Chromedriver ஐப் பதிவிறக்குகிறது. Chrome, Chromium மற்றும் Chromedriver ஆகியவை zip கோப்புகளாக வருகின்றன, மேலும் WebdriverIO அவற்றை Linux மற்றும் macOS இல் `unzip` கட்டளையுடன் (Windows இல் `tar.exe` அல்லது PowerShell) பிரித்தெடுக்கிறது. `node:24-slim` போன்ற slim இமேஜ்கள் மற்றும் குறைந்தபட்ச Alpine இமேஜ்களில் `unzip` இல்லை, எனவே அதை உங்கள் `Dockerfile` இல் நிறுவவும்:

```Dockerfile
FROM node:24-slim
RUN apt-get update && apt-get install -y --no-install-recommends unzip && rm -rf /var/lib/apt/lists/*
```

Alpine இல், `RUN apk add --no-cache unzip` ஐப் பயன்படுத்தவும். அது இல்லாமல், பதிவிறக்கம் `Extraction failed: no zip archiver is available` என்ற பிழையுடன் தோல்வியடையும்.